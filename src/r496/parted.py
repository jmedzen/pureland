"""R496. The same game in parts, for the web.

index.html keeps the program and asks for its data in files beside it. What the
first picture needs is fetched while the title shows. The rest follows once the
visitor is inside (see parts.js). Every name carries a fingerprint of its
content, so a returning visitor fetches only what has changed.
"""
import base64, hashlib, json, re
from pathlib import Path

here = Path(__file__).resolve().parent
STATUES = {  # marker: (name, file, arrives late)
    'MAITREYA GLB': ('maitreya', 'maitreya-smile-web', True), 'SONG GLB': ('song', 'song-guanyin', True),
    'WALKER WHITE': ('white', 'walk/white', True), 'WALKER ROSE': ('rose', 'walk/rose', True),
    'PAINTED BUDDHA': ('buddha', 'triad/buddha', False), 'PAINTED GUANYIN': ('guanyin', 'triad/guanyin', False),
    'PAINTED SHIZHI': ('shizhi', 'triad/shizhi', False)}
HEAD = r'''<script>
// The parts of the world beside this page. Early ones are read by the tags
// below, late ones when the world asks for them.
(()=>{
  const got={},wait={},total=__TOTAL__;let sum=0;
  const base=new URL('data/',document.baseURI).href;
  window.__put496=(name,text)=>{
    got[name]=text;wait[name]?.ok(text);
    const size=__SIZES__[name];
    if(size){sum+=size;const p=document.getElementById('loadingStep404');if(p)p.textContent='正在下載場景資料 '+Math.round(100*sum/total)+'%';}
  };
  // An early text is handed over once and then let go.
  window.__early496=name=>{const t=got[name];if(t===undefined)throw Error('場景資料未到齊：'+name);delete got[name];return t;};
  window.__late496=name=>{
    const fetch=again=>new Promise((ok,no)=>{
      wait[name]={ok};
      const s=document.createElement('script');s.src=base+__FILES__[name];s.async=true;
      s.onload=()=>{s.remove();if(got[name]===undefined)no(Error(name));else{delete got[name];delete wait[name];}};
      s.onerror=()=>{s.remove();if(again)setTimeout(()=>fetch(false).then(ok,no),1500);else no(Error('無法取得 '+name));};
      document.head.appendChild(s);
    });
    let job=null;
    return ()=>job??=fetch(true).finally(()=>{job=null;});
  };
})();
</script>
'''


def split(html, out, pack):
    out = Path(out)
    (out / 'data').mkdir(parents=True, exist_ok=True)
    files, early, late = {}, [], []

    def part(name, text, when):
        body = f'__put496({json.dumps(name)},"{text}");\n'
        files[name] = f'{name}.{hashlib.sha256(body.encode()).hexdigest()[:10]}.js'
        target = out / 'data' / files[name]
        if not target.exists():
            target.write_text(body)
        (late if when else early).append((name, len(body)))
        return f'__late496({json.dumps(name)})' if when else f'__early496({json.dumps(name)})'

    b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
    for tag, (name, file, when) in STATUES.items():
        a, b = f'// {tag} 408\n', f'\n// END {tag} 408'
        if a not in html:
            continue
        raw = (here.parent / 'r408' / (file + '.glb')).read_bytes()
        head = json.loads(raw[20:20 + int.from_bytes(raw[12:16], 'little')])
        view = head['bufferViews'][head['images'][0]['bufferView']]
        start = 28 + int.from_bytes(raw[12:16], 'little') + view.get('byteOffset', 0)
        full = base64.b64encode(raw[start:start + view['byteLength']]).decode()
        rows = [('glb', part(name, base64.b64encode(pack(raw, False)).decode(), when)),
                ('half', part(name + '-2048', b64(here / 'images' / f'{name}-2048.webp'), True)),
                ('full', part(name + '-4096', full, True))]
        small = here / 'images' / f'{name}-1024.webp'
        if small.exists():
            rows.append(('first', part(name + '-1024', b64(small), False)))
        html = html[:html.index(a) + len(a)] + '{' + ','.join(f'{k}:{v}' for k, v in rows) + '}' + html[html.index(b):]
    for tag, name, when in (('LEAN 481', 'lean', False), ('LEAN REST 481', 'lean-rest', True)):
        a, b = f'// {tag}\n', f'\n// END {tag}'
        i, j = html.index(a) + len(a), html.index(b)
        html = html[:i] + part(name, html[i:j].strip("'"), when) + html[j:]
    # The finest cut of the jewel trees, inside the package of the grove.
    m = re.search(r'"near":\{"data":"([A-Za-z0-9+/=]{100000,})"', html)
    html = html[:m.start(1) - 1] + part('grove', m[1], True) + html[m.end(1) + 1:]
    # Everything else of some size is needed for the first picture.
    names = iter(range(1, 99))
    html = re.sub(r"""(['"])([A-Za-z0-9+/=]{60000,})\1""", lambda m: part(f'scene{next(names)}', m[2], False), html)
    total = sum(n for _, n in early)
    head = (HEAD.replace('__TOTAL__', str(total)).replace('__SIZES__', json.dumps(dict(early), separators=(',', ':')))
            .replace('__FILES__', json.dumps({n: files[n] for n, _ in late}, separators=(',', ':'))))
    miss = "document.getElementById('loadingStep404').textContent='場景資料下載中斷，請重新整理'"
    head += ''.join(f'<script src="data/{files[n]}" onerror="{miss}"></script>\n' for n, _ in early)
    i = html.index('<script>\n')
    html = html[:i] + head + html[i:]
    (out / 'index.html').write_text(html, encoding='utf-8')
    for f in (out / 'data').iterdir():
        if f.name not in files.values() and re.fullmatch(r'[\w-]+\.[0-9a-f]{10}\.js', f.name):
            f.unlink()
    return {'early': early, 'late': late, 'files': files}
