"""Run once in the repository root on a tree without R410: adds the empty
R410 blocks and the two exports to index.html. Then run src/build/embed.py."""
from pathlib import Path
page=Path('index.html');s=page.read_text(encoding='utf-8')
assert '// BEGIN src/world/realms/landkit.js' not in s,'R410 is already installed'
def before(mark,text):
    global s
    assert s.count(mark)==1,mark
    s=s.replace(mark,text+mark)
block=lambda n,body='':f'// BEGIN src/world/realms/{n}.js\n{body}// END src/world/realms/{n}.js\n'
before('// BEGIN src/world/realms/lands.js\n',''.join(block(n) for n in ('landkit','landscapes','landlight','landstage')))
before('// BEGIN src/world/canopy/fruitcanopy.js\n',block('landscenes'))
mark='window.__pureLand = { ';assert s.count(mark)==1
s=s.replace(mark,mark+'landKit410, landStage410, ')
page.write_text(s,encoding='utf-8')
