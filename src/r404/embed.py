"""Rebuild the editable blocks in the offline game. No server or bundler required."""
from pathlib import Path
import re,base64,argparse,os,json,subprocess,sys
here = Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent/'r494'))
from glbpack import pack as pack494
root = here.parents[1]
page = root / 'index.html'
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', type=Path, help="Preview the rebuilt document at another path")
parser.add_argument('--tree-reference', action='store_true', help="Build the dense source for the R408 quad tools")
args=parser.parse_args()
dest=args.output or page
if args.tree_reference and dest.resolve() in (page,root/'docs/index.html'):
    parser.error('Tree reference builds require a separate --output')
source = page.read_text()
release = (here.parent / 'release.txt').read_text().strip()
assert re.fullmatch(r'[1-9][0-9]{2,}',release), 'Expected a numeric release'
blocks = re.compile(r'^// BEGIN (r\d{3,}) (\w+)\n.*?^// END \1 \2$', re.M | re.S)
def module(m):
    rev, name = m.groups()
    body = (here.parent / rev / (name+'.js')).read_text().rstrip('\n')+'\n'
    assert '</script' not in body.lower()
    return f'// BEGIN {rev} {name}\n{body}// END {rev} {name}'
result, count = blocks.subn(module, source)
assert count == len(re.findall(r'^// BEGIN r\d+ ',source,re.M)) and count >= 8
# Stamp the loader before the first script runs. The JS version, title and
# all visible labels come from one file, independently of module names.
for pattern in (r'(<title>極樂世界 · 寶樹光庭 r)\d+(?=</title>)',
                r'^(window\.__pureLand\s*=\s*\{[^\n}]*?\bversion:)\d+\b'):
    result,n = re.subn(pattern,lambda m: m[1]+release,result,flags=re.M)
    assert n == 1, 'Missing release field'
for ext, tag in [('css','style'),('html','intro')]:
    start,end=(f'/* r404 {tag} */',f'/* end r404 {tag} */') if ext=='css' else (f'<!-- r404 {tag} -->',f'<!-- end r404 {tag} -->')
    if start not in result:continue
    assert result.count(start)==result.count(end)==1
    value=(here/f'{tag}.{ext}').read_text().replace('{{release}}',release)
    value+='\n'+(here.parent/'r523'/f'panel.{ext}').read_text()
    result=result[:result.index(start)+len(start)]+'\n'+value+result[result.index(end):]
assert '{{release}}' not in result
# Keep both talks playable from disk. The web build extracts these markers
# into two independent lazy parts, requested only on taking a seat.
for key in ('wenshu','puxian'):
    tag=f'{key.upper()} VOICE 523'
    a,b=f'// {tag}\n',f'\n// END {tag}'
    assert result.count(a)==result.count(b)==1
    data=base64.b64encode((here.parent/'r523'/'audio'/f'{key}.mp3').read_bytes()).decode()
    result=result[:result.index(a)+len(a)]+"'"+data+"'"+result[result.index(b):]
trees=here.parent/'r408'/'quad-tree'
bundle=None
if not args.tree_reference:
    bundle=json.loads(subprocess.check_output(['node',str(trees/'bundle.cjs')]))
def insert_scene(name,anchor,body):
    global result
    start,end=f'// {name} 408\n',f'\n// END {name} 408'
    assert result.count(anchor)==1
    if start in result:
        assert result.count(start)==result.count(end)==1
        result=result[:result.index(start)]+result[result.index(end)+len(end)+1:]
    result=result.replace(anchor,start+body.rstrip() + end+'\n'+anchor)
inspection='const inspection408='+(trees/'views.json').read_text().strip()+';\n'
insert_scene('GROVE','// BEGIN r403 views',inspection+(bundle['source'] if bundle else 'const grove408=null;'))
insert_scene('JEWELS',"await arrival404.stage(96,'繪製光影');",
             'if(grove408)await mountGrove408(grove408);' if bundle else '')
if '// LIGHTFIELD 404' in result:
    raw=bundle['compact'] if bundle else base64.b64encode((here/'lightfield.bin').read_bytes()).decode()
    a,b='// LIGHTFIELD 404\n','\n// END LIGHTFIELD 404'
    result=result[:result.index(a)+len(a)]+"'"+raw+"'"+result[result.index(b):]
for field in ('votive','pilgrim'):
    tag=field.upper()+' 404'
    if '// '+tag in result:
        raw=base64.b64encode((here/(field+'.bin')).read_bytes()).decode()
        a,b='// '+tag+'\n','\n// END '+tag
        result=result[:result.index(a)+len(a)]+"'"+raw+"'"+result[result.index(b):]
# The hall figures, ground teachers and walkers.
for tag,name in [('MAITREYA GLB','maitreya-smile-web'),('SONG GLB','song-guanyin'),
                 ('WENSHU GLB','teachers/wenshu'),('PUXIAN GLB','teachers/puxian'),
                 ('WALKER WHITE','walk/white'),('WALKER ROSE','walk/rose')]:
    if f'// {tag} 408' in result:
        raw=base64.b64encode(pack494((here.parent/'r408'/(name+'.glb')).read_bytes())).decode()
        a,b=f'// {tag} 408\n',f'\n// END {tag} 408'
        result=result[:result.index(a)+len(a)]+"'"+raw+"'"+result[result.index(b):]
if '// EMANATION 408' in result:
    raw=base64.b64encode((here.parent/'r408'/'triad'/'emanation.bin').read_bytes()).decode()
    a,b='// EMANATION 408\n','\n// END EMANATION 408'
    result=result[:result.index(a)+len(a)]+"'"+raw+"'"+result[result.index(b):]
for key in ('buddha','guanyin','shizhi'):
    tag=f'PAINTED {key.upper()} 408'
    if '// '+tag in result:
        raw=base64.b64encode(pack494((here.parent/'r408'/'triad'/(key+'.glb')).read_bytes())).decode()
        a,b='// '+tag+'\n','\n// END '+tag
        result=result[:result.index(a)+len(a)]+"'"+raw+"'"+result[result.index(b):]
if '// SANGHA 417' in result:
    raw=base64.b64encode((here.parent/'r417'/'sangha.bin').read_bytes()).decode()
    a,b='// SANGHA 417\n','\n// END SANGHA 417'
    result=result[:result.index(a)+len(a)]+"'"+raw+"'"+result[result.index(b):]
if '// DISTANCE 406' in result:
    raw=base64.b64encode((here.parent/'r406'/'distance.bin').read_bytes()).decode()
    a,b='// DISTANCE 406\n','\n// END DISTANCE 406'
    result=result[:result.index(a)+len(a)]+"'"+raw+"'"+result[result.index(b):]
if '// LEAN 481' in result:
    for file,tag in (('lean.bin','LEAN 481'),('lean-rest.bin','LEAN REST 481')):
        raw=base64.b64encode((here.parent/'r481'/file).read_bytes()).decode()
        a,b=f'// {tag}\n',f'\n// END {tag}'
        result=result[:result.index(a)+len(a)]+"'"+raw+"'"+result[result.index(b):]
if '// LANDS LOD 410' in result:
    raw=base64.b64encode((here.parent/'r410'/'lands.bin').read_bytes()).decode()
    a,b='// LANDS LOD 410\n','\n// END LANDS LOD 410'
    result=result[:result.index(a)+len(a)]+"'"+raw+"'"+result[result.index(b):]
for name,tag in [('triad','TRIAD PREVIEW 404'),('../r405/jade','JADE PREVIEW 405'),('../r408/triad/preview','PAINTED PREVIEW 408'),('realms','LANDS 404')]:
    if '// '+tag in result:
        raw=base64.b64encode((here/(name+'.webp')).read_bytes()).decode()
        a,b='// '+tag+'\n','\n// END '+tag
        result=result[:result.index(a)+len(a)]+"'"+raw+"'"+result[result.index(b):]
# index.html stays one file which also opens from a disk. The public copy is the
# same document in parts. Scratch previews must never update either of them.
if dest.resolve()==page:
    sys.path.insert(0,str(here.parent/'r496'))
    from parted import split
    split(result,root/'docs',pack494)
for target in (dest,):
    if target.exists() and target.read_bytes()==result.encode('utf-8'):
        continue
    target.parent.mkdir(parents=True,exist_ok=True)
    tmp=target.with_name(f'.{target.name}.{os.getpid()}.tmp')
    tmp.write_text(result,encoding='utf-8')
    tmp.replace(target)
