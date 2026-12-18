"""Update only the marked source regions in the standalone Safari game."""
from pathlib import Path
here=Path(__file__).resolve().parent
page=here.parents[1]/'index.html'
text=page.read_text()
for name in ('lighting','craft','views'):
    head=f'// BEGIN r403 {name}\n'
    tail=f'// END r403 {name}'
    assert text.count(head)==text.count(tail)==1
    body=(here/(name+'.js')).read_text()
    assert '</script' not in body.lower()
    text=text[:text.index(head)+len(head)]+body+text[text.index(tail):]
if text!=page.read_text():page.write_text(text)
