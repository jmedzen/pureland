"""Rebuild the editable blocks in the offline game. No server or bundler required."""
from pathlib import Path
import re,base64,argparse,os
here = Path(__file__).resolve().parent
root = here.parents[1]
page = root / 'index.html'
source = page.read_text()
blocks = re.compile(r'^// BEGIN (r40[2345]) (\w+)\n.*?^// END \1 \2$', re.M | re.S)
def module(m):
    rev, name = m.groups()
    body = (here.parent / rev / (name+'.js')).read_text().rstrip('\n')+'\n'
    assert '</script' not in body.lower()
    return f'// BEGIN {rev} {name}\n{body}// END {rev} {name}'
result, count = blocks.subn(module, source)
assert count == source.count('// BEGIN r40') and count >= 8
for ext, tag in [('css','style'),('html','intro')]:
    start,end=(f'/* r404 {tag} */',f'/* end r404 {tag} */') if ext=='css' else (f'<!-- r404 {tag} -->',f'<!-- end r404 {tag} -->')
    if start not in result:continue
    assert result.count(start)==result.count(end)==1
    value=(here/f'{tag}.{ext}').read_text()
    result=result[:result.index(start)+len(start)]+'\n'+value+result[result.index(end):]
if '// LIGHTFIELD 404' in result:
    raw=base64.b64encode((here/'lightfield.bin').read_bytes()).decode()
    a,b='// LIGHTFIELD 404\n','\n// END LIGHTFIELD 404'
    result=result[:result.index(a)+len(a)]+"'"+raw+"'"+result[result.index(b):]
for field in ('votive','pilgrim','maitreya','guanyin','padma','padmablue'):
    tag=field.upper()+' 404'
    if '// '+tag in result:
        raw=base64.b64encode((here/(field+'.bin')).read_bytes()).decode()
        a,b='// '+tag+'\n','\n// END '+tag
        result=result[:result.index(a)+len(a)]+"'"+raw+"'"+result[result.index(b):]
for name,tag in [('triad','TRIAD PREVIEW 404'),('../r405/jade','JADE PREVIEW 405'),('realms','LANDS 404')]:
    if '// '+tag in result:
        raw=base64.b64encode((here/(name+'.webp')).read_bytes()).decode()
        a,b='// '+tag+'\n','\n// END '+tag
        result=result[:result.index(a)+len(a)]+"'"+raw+"'"+result[result.index(b):]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', type=Path, help="Preview the rebuilt document at another path")
dest=parser.parse_args().output or page
# Keep the public site restricted to the same offline document. Scratch
# previews must never update the public copy or the working game.
for target in (page,root/'docs/index.html') if dest.resolve()==page else (dest,):
    if target.exists() and target.read_bytes()==result.encode('utf-8'):
        continue
    target.parent.mkdir(parents=True,exist_ok=True)
    tmp=target.with_name(f'.{target.name}.{os.getpid()}.tmp')
    tmp.write_text(result,encoding='utf-8')
    tmp.replace(target)
