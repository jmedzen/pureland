"""R496. The same game in parts, for the web.

index.html keeps the program and asks for its data in files beside it. What the
first picture needs is fetched while the title shows. The rest follows once the
visitor is inside (see src/rendering/parts.js). Every name carries a fingerprint of its
content, so a returning visitor fetches only what has changed.
"""
import base64, hashlib, json, re
from pathlib import Path

figures = Path(__file__).resolve().parents[1] / 'figures'
STATUES = {  # marker: (name, file, arrives late)
    'MAITREYA GLB': ('maitreya', 'maitreya/maitreya-smile-web', True), 'SONG GLB': ('song', 'guanyin/song-guanyin', True),
    'WENSHU GLB': ('wenshu', 'teachers/wenshu', False), 'PUXIAN GLB': ('puxian', 'teachers/puxian', False),
    'WALKER WHITE': ('white', 'walkers/white', True), 'WALKER ROSE': ('rose', 'walkers/rose', True),
    'PAINTED BUDDHA': ('buddha', 'triad/buddha', False), 'PAINTED GUANYIN': ('guanyin', 'triad/guanyin', False),
    'PAINTED SHIZHI': ('shizhi', 'triad/shizhi', False)}
HEAD = r'''<script>
// The parts of the world beside this page. Early ones are read by the tags
// below, late ones when the world asks for them.
// R512. A part that fails on the way is asked for again, each time after a
// longer pause. The world begins once every early part is here. If one will
// not come, the title says so and offers to load the page again.
(()=>{
  const got={},landed=new Set(),wait={},tries={},early=__SIZES__,late=__FILES__,total=__TOTAL__;let sum=0,here=0,timer;
  const base=new URL('data/',document.baseURI).href,PAUSE=[700,1800,4000,8000],STALL=90000;
  const el=id=>document.getElementById(id),count=Object.keys(early).length,lost=new Set();
  const say=text=>{const p=el('loadingStep404');if(p)p.textContent=text;};
  const progress=()=>say('正在下載場景資料 '+Math.round(100*sum/total)+'%');
  function trouble(on){const box=el('missing496');if(box)box.hidden=!on;if(on)say('場景資料尚未到齊');}
  // Nothing at all for a long while is trouble too, though it may still come.
  function watch(){clearTimeout(timer);if(here<count)timer=setTimeout(()=>trouble(true),STALL);}
  let open;window.__ready496=new Promise(ok=>{open=ok;});
  window.__put496=(name,text)=>{
    if(landed.has(name))return;
    got[name]=text;landed.add(name);wait[name]?.(text);
    if(!early[name])return;
    sum+=early[name][1];here++;lost.delete(name);watch();
    if(!lost.size)trouble(false);
    progress();
    if(here===count)open();
  };
  function ask(name,file,fail){
    const s=document.createElement('script');s.async=true;
    // Another address, so that a failure kept by a cache is not handed back.
    s.src=base+file+(tries[name]?'?again='+tries[name]:'');
    s.onload=()=>{s.remove();if(!landed.has(name))fail();};
    s.onerror=()=>{s.remove();fail();};
    document.head.appendChild(s);
  }
  // After a failure: ask again later, or give up.
  function again(name,file,give){
    const n=tries[name]=(tries[name]||0)+1,fail=()=>again(name,file,give);
    if(n>PAUSE.length)return give();
    setTimeout(()=>ask(name,file,fail),PAUSE[n-1]);
  }
  window.__miss496=name=>{
    if(landed.has(name))return;
    say('連線不穩，正在重新下載');
    again(name,early[name][0],()=>{lost.add(name);trouble(true);});
  };
  window.__land496=name=>{if(!landed.has(name))window.__miss496(name);};
  // The line is back: whatever was given up is asked for once more.
  addEventListener('online',()=>{for(const name of lost){tries[name]=0;lost.delete(name);trouble(false);window.__miss496(name);}});
  // An early text is handed over once and then let go.
  window.__early496=name=>{const t=got[name];if(t===undefined)throw Error('場景資料未到齊：'+name);delete got[name];return t;};
  window.__late496=name=>{
    let job=null;
    return ()=>job??=new Promise((ok,no)=>{
      // Asked for afresh each time, as nothing here keeps the text.
      landed.delete(name);tries[name]=0;
      wait[name]=text=>{delete got[name];delete wait[name];ok(text);};
      const fail=()=>again(name,late[name],()=>{delete wait[name];no(Error('無法取得 '+name));});
      ask(name,late[name],fail);
    }).finally(()=>{job=null;});
  };
  el('missing496')?.querySelector('button').addEventListener('click',()=>location.reload());
  watch();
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
        raw = (figures / (file + '.glb')).read_bytes()
        head = json.loads(raw[20:20 + int.from_bytes(raw[12:16], 'little')])
        view = head['bufferViews'][head['images'][0]['bufferView']]
        start = 28 + int.from_bytes(raw[12:16], 'little') + view.get('byteOffset', 0)
        full = base64.b64encode(raw[start:start + view['byteLength']]).decode()
        rows = [('glb', part(name, base64.b64encode(pack(raw, False)).decode(), when)),
                ('half', part(name + '-2048', b64(figures / 'textures' / f'{name}-2048.webp'), True)),
                ('full', part(name + '-4096', full, True))]
        small = figures / 'textures' / f'{name}-1024.webp'
        if small.exists():
            rows.append(('first', part(name + '-1024', b64(small), False)))
        html = html[:html.index(a) + len(a)] + '{' + ','.join(f'{k}:{v}' for k, v in rows) + '}' + html[html.index(b):]
    for tag, name, when in (('LEAN 481', 'lean', False), ('LEAN REST 481', 'lean-rest', True)):
        a, b = f'// {tag}\n', f'\n// END {tag}'
        i, j = html.index(a) + len(a), html.index(b)
        html = html[:i] + part(name, html[i:j].strip("'"), when) + html[j:]
    for key in ('wenshu', 'puxian'):
        tag = key.upper() + ' VOICE 523'
        a, b = f'// {tag}\n', f'\n// END {tag}'
        if a in html:
            i, j = html.index(a) + len(a), html.index(b)
            html = html[:i] + part('voice-' + key, html[i:j].strip("'"), True) + html[j:]
    # The finest cut of the jewel trees, inside the package of the grove.
    m = re.search(r'"near":\{"data":"([A-Za-z0-9+/=]{100000,})"', html)
    html = html[:m.start(1) - 1] + part('grove', m[1], True) + html[m.end(1) + 1:]
    # Everything else of some size is needed for the first picture.
    # Keep existing cache keys for the grove, halls, guests and emanations.
    # The removed sculptures occupied 2–9 and the picker thumbnails 17–19.
    names = (i for i in range(1, 99) if not (2 <= i <= 9 or 17 <= i <= 19))
    html = re.sub(r"""(['"])([A-Za-z0-9+/=]{60000,})\1""", lambda m: part(f'scene{next(names)}', m[2], False), html)
    total = sum(n for _, n in early)
    dump = lambda o: json.dumps(o, separators=(',', ':'))
    head = (HEAD.replace('__TOTAL__', str(total)).replace('__SIZES__', dump({n: [files[n], size] for n, size in early}))
            .replace('__FILES__', dump({n: files[n] for n, _ in late})))
    # They arrive in any order and hold nothing up.
    head += ''.join(f'<script async src="data/{files[n]}" onload="__land496(\'{n}\')" onerror="__miss496(\'{n}\')"></script>\n' for n, _ in early)
    start = '(async () => {\n"use strict";\n'
    assert html.count(start) == 1
    html = html.replace(start, start + 'await window.__ready496;\n')
    i = html.index('<script>\n')
    html = html[:i] + head + html[i:]
    (out / 'index.html').write_text(html, encoding='utf-8')
    for f in (out / 'data').iterdir():
        if f.name not in files.values() and re.fullmatch(r'[\w-]+\.[0-9a-f]{10}\.js', f.name):
            f.unlink()
    return {'early': early, 'late': late, 'files': files}
