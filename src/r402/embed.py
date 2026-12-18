"""Inline the editable world modules in the self-contained Safari build."""
from pathlib import Path
here=Path(__file__).resolve().parent
page=here.parents[1]/'index.html'
s=page.read_text()
for name in ('world','visit'):
    start=f'// BEGIN r402 {name}\n'
    end=f'// END r402 {name}'
    assert s.count(start)==s.count(end)==1
    src=(here/(name+'.js')).read_text()
    assert '</script' not in src.lower()
    s=s[:s.index(start)+len(start)]+src+s[s.index(end):]
if s!=page.read_text(): page.write_text(s)
