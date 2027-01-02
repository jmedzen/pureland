"""Refresh the inline game and its web distribution from paths under src/."""
import argparse
import base64
import json
import os
from pathlib import Path
import re
import subprocess
import sys

here = Path(__file__).resolve().parent
src = here.parent
root = src.parent
page = root / 'index.html'
trees = src / 'world/trees/quad'
# The offline baking tools may run Python with -P and from another directory.
sys.path.insert(0, str(here))
from glbpack import pack, replace_image
from parted import STATUES, split

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', type=Path, help='Preview the rebuilt document at another path')
parser.add_argument('--tree-reference', action='store_true', help='Build the full tree for the quad tools')
args = parser.parse_args()
dest = args.output or page
if dest.resolve() == root / 'docs/index.html':
    parser.error('Run without --output to rebuild the web distribution')
if args.tree_reference and dest.resolve() == page:
    parser.error('Tree reference builds require a separate --output')

source = page.read_text(encoding='utf-8')
release = (src / 'release.txt').read_text().strip()
assert re.fullmatch(r'[1-9][0-9]{2,}', release), 'Expected a numeric release'

# Each marker names the actual source file. Execution order stays in index.html.
blocks = re.compile(r'^// BEGIN (src/(?:[\w-]+/)*[\w.-]+\.js)\n.*?^// END \1$', re.M | re.S)
seen = set()


def module(match):
    path = match[1]
    if path in seen:
        raise ValueError(f'Duplicate inline module {path}')
    seen.add(path)
    body = (root / path).read_text(encoding='utf-8').rstrip('\n')
    if '</script' in body.lower():
        raise ValueError(f'Unexpected script terminator in {path}')
    return f'// BEGIN {path}\n{body}\n// END {path}'


result, count = blocks.subn(module, source)
for tag in ('BEGIN', 'END'):
    if not count or count != len(re.findall(r'^// ' + tag + r' src/', source, re.M)):
        raise ValueError(f'Unmatched {tag} module marker in {page}')

# One release number, independent of the module names and directories.
for pattern in (r'(<title>極樂世界 · 寶樹光庭 r)\d+(?=</title>)',
                r'^(window\.__pureLand\s*=\s*\{[^\n}]*?\bversion:)\d+\b'):
    result, n = re.subn(pattern, lambda m: m[1] + release, result, flags=re.M)
    assert n == 1, 'Missing release field'


def replace_block(start, end, body):
    global result
    if result.count(start) != 1 or result.count(end) != 1:
        raise ValueError(f'Missing or duplicate block {start.strip()}')
    i = result.index(start) + len(start)
    result = result[:i] + body + result[result.index(end, i):]


for ext, name in [('css', 'style'), ('html', 'intro')]:
    path = f'src/interface/{name}.{ext}'
    marker = '/* {} */' if ext == 'css' else '<!-- {} -->'
    main = (root / path).read_text(encoding='utf-8').replace('{{release}}', release)
    panel = (src / 'hearing' / f'panel.{ext}').read_text(encoding='utf-8')
    replace_block(marker.format('BEGIN ' + path), marker.format('END ' + path),
                  '\n' + main + '\n' + panel)
assert '{{release}}' not in result


def payload(tag, data):
    replace_block(f'// {tag}\n', f'\n// END {tag}', "'" + base64.b64encode(data).decode() + "'")


# The web splitter uses the same figure paths. The two talks load on demand
# on the web, but are always present in the standalone game.
for key in ('wenshu', 'puxian'):
    payload(f'{key.upper()} VOICE 523', (src / 'hearing/audio' / f'{key}.mp3').read_bytes())
for tag, (name, file, _) in STATUES.items():
    glb = (src / 'figures' / f'{file}.glb').read_bytes()
    tex = (src / 'figures/textures' / f'{name}-2048.webp').read_bytes()
    payload(f'{tag} 408', pack(replace_image(glb, tex)))

assets = {
    'VOTIVE 404': 'figures/celestials/votive.bin',
    'PILGRIM 404': 'figures/pilgrims/pilgrim.bin',
    'EMANATION 408': 'figures/triad/emanation.bin',
    'SANGHA 417': 'figures/sangha/sangha.bin',
    'DISTANCE 406': 'rendering/distance.bin',
    'LEAN 481': 'rendering/lean.bin',
    'LEAN REST 481': 'rendering/lean-rest.bin',
    'LANDS LOD 410': 'world/realms/lands.bin',
    'LANDS 404': 'world/realms/realms.webp',
}
for tag, file in assets.items():
    payload(tag, (src / file).read_bytes())


def insert_scene(name, anchor, body):
    global result
    start, end = f'// {name} 408\n', f'\n// END {name} 408'
    assert result.count(anchor) == 1, anchor
    if start in result:
        assert result.count(start) == result.count(end) == 1
        result = result[:result.index(start)] + result[result.index(end) + len(end) + 1:]
    result = result.replace(anchor, start + body.rstrip() + end + '\n' + anchor)


bundle = None if args.tree_reference else json.loads(
    subprocess.check_output(['node', str(trees / 'bundle.cjs')]))
inspection = 'const inspection408=' + (trees / 'views.json').read_text().strip() + ';\n'
insert_scene('GROVE', '// BEGIN src/player/navigation/views.js',
             inspection + (bundle['source'] if bundle else 'const grove408=null;'))
insert_scene('JEWELS', "await arrival404.stage(96,'繪製光影');",
             'if(grove408)await mountGrove408(grove408);' if bundle else '')
light = bundle['compact'] if bundle else base64.b64encode((src / 'rendering/lightfield.bin').read_bytes()).decode()
replace_block('// LIGHTFIELD 404\n', '\n// END LIGHTFIELD 404', "'" + light + "'")

if dest.resolve() == page:
    split(result, root / 'docs', pack)
if not dest.exists() or dest.read_bytes() != result.encode('utf-8'):
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_name(f'.{dest.name}.{os.getpid()}.tmp')
    tmp.write_text(result, encoding='utf-8')
    tmp.replace(dest)
