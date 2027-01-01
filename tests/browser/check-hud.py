"""No two prompts of the interface may overlap, at any window size.
python3 tests/browser/check-hud.py [project folder]. Needs: pip install weasyprint, and a Chinese serif font.
The real markup and style sheets are laid out by WeasyPrint, media queries are resolved here. No browser."""
import re,sys,html as H,warnings,logging
warnings.filterwarnings('ignore');logging.getLogger('weasyprint').setLevel(logging.ERROR)
import weasyprint
import functools
from pathlib import Path
@functools.lru_cache
def load(root):
    root=Path(root)
    page=(root/'index.html').read_text()
    release=(root/'src/release.txt').read_text().strip()
    def sources(content,base,ext):
        # The world and the E menu share an embedded block in both builds.
        name='src/interface/'+base+'.'+ext
        marker=r'/\* {} \*/' if ext=='css' else '<!-- {} -->'
        first,last=(marker.format(tag+' '+re.escape(name)) for tag in ('BEGIN','END'))
        main=(root/name).read_text().replace('{{release}}',release)
        panel=(root/'src/hearing'/('panel.'+ext)).read_text()
        content,n=re.subn(first+'.*?'+last,lambda m:main+'\n'+panel,content,flags=re.S)
        assert n==1,'Missing or repeated interface block '+name
        return content
    css=sources(''.join(re.findall(r'<style>(.*?)</style>',page[:page.index('<script')],re.S)),'style','css')
    body=sources(page[page.index('<body'):page.index('<script',page.index('<body'))],'intro','html')
    for tag in ('arrival404','intro','homage404'):
        i=body.find('id="'+tag+'"');i=body.rfind('<',0,i);t=re.match(r'<(\w+)',body[i:])[1]
        d=0
        for m in re.finditer(r'<(/?)'+t+r'\b[^>]*>',body[i:]):
            d+=-1 if m[1] else 1
            if not d:break
        body=body[:i]+body[i+m.end():]
    body=re.sub(r'<dialog.*?</dialog>','',body,flags=re.S)
    return css,body
def media(css,w,h,touch):
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S)
    def feat(q):
        q=q.strip()
        if q in('screen','all'):return True
        m=re.match(r'\((min|max)-(width|height|aspect-ratio):\s*([\d./]+)(px)?\)$',q)
        if m:
            v=eval(m[3]);x={'width':w,'height':h,'aspect-ratio':w/h}[m[2]];return x>=v if m[1]=='min' else x<=v
        if q.startswith('(orientation'):return ('landscape' in q)==(w>h)
        if 'prefers' in q:return False
        raise Exception(q)
    out='';i=0
    while True:
        j=css.find('@media',i)
        if j<0:return out+css[i:]
        out+=css[i:j];k=css.index('{',j);q=css[j+6:k];d=1;e=k+1
        while d:d+={'{':1,'}':-1}.get(css[e],0);e+=1
        if any(all(feat(f) for f in re.split(r'\band\b',p)) for p in q.split(',')):out+=media(css[k+1:e-1],w,h,touch)
        i=e
DEFAULT=dict(E='輕觸如意珠',orbit=False,sutra=True,full=False,tip='',fly=False,pray=False,mirror=False,tour='',meters=False,notch=False,place='上品上生 寶蓮華池',sound=True)
TEXT='池中蓮華大如車輪，青色青光、黃色黃光、赤色赤光、白色白光，微妙香潔。極樂國土成就如是功德莊嚴。'
FULL=TEXT*4
def build(src,w,h,touch,st,chart='',bg=''):
    s={**DEFAULT,**st};css,b=src;css=media(css,w,h,touch)
    inset=(dict(left=47,right=47,bottom=21) if w>h else dict(top=47,bottom=34)) if s.get('notch') else {}
    css=re.sub(r'env\(safe-area-inset-(\w+)(?:,\s*0px)?\)',lambda m:'%dpx'%inset.get(m[1],0),css)
    css=css.replace('-webkit-line-clamp:2;','max-height:3.2em;')
    css=re.sub(r'color-mix\(in srgb,var\(--c\) (\d+)%,#\w+(?: \d+%)?\)','var(--c)',css);css=re.sub(r'color-mix\([^;]*?transparent\)','#0000',css)
    css=re.sub(r'(?<![-\w])(\d+)dvh',r'\1vh',css)
    def sub(a,c,n=1):
        nonlocal b
        assert a in b,a
        b=b.replace(a,c,n)
    def show(id,on=True):
        nonlocal b
        m=re.search(r'<[^>]*id="'+id+r'"[^>]*>',b);t=m[0]
        t=re.sub(r' hidden(?=[ >])','',t)
        if not on:t=t[:-1]+' hidden>'
        b=b[:m.start()]+t+b[m.end():]
    # The E prompt lives in the shared interaction panel. Its menu is covered
    # in tests/hearing/interaction.cjs. Measure the in-game prompt here.
    show('hearing',not s['tour'])
    sub('id="hearing"','id="hearing" data-court="no"')
    sub('id="h-interact"','id="h-interact" data-direct="'+('yes' if s.get('direct') else 'no')+'"')
    sub('id="h-action-name">應念','id="h-action-name">'+H.escape(s['E'] or '應念'))
    show('action404',s['orbit']);show('orbit404',s['orbit'])
    show('btnPg',s['pray']);show('btnDown',s['fly']);show('mirror405',s['mirror']);show('map404',True)
    show('tour404',bool(s['tour']));show('meters404',s['meters']);sub('id="meters404" class="glass">','id="meters404" class="glass">58 幀/秒　1.0×') if s['meters'] else None
    if s['tour']:sub('id="tourName404">','id="tourName404">'+s['tour']);sub('id="tourCount404">','id="tourCount404">3 / 12')
    if s['fly']:sub('>跳躍<','>上升<');sub('>飛行<','>落地<')
    if s['mirror']:sub('id="compass405" role="group" aria-label="選擇方位">','id="compass405" role="group" aria-label="選擇方位">'+''.join('<button>%s</button>'%d for d in ['東方','南方','西方','北方','東南方','西南方','西北方','東北方','上方','下方']));sub('id="bearingName405" role="status">','id="bearingName405" role="status">東南方')
    sub('aria-label="看此處經文">七寶池','aria-label="看此處經文">'+s['place'])
    sub('<div id="tip" class="glass"','<div id="tip" class="glass%s"'%(' show' if s['tip'] else ''));b=re.sub(r'(id="tip"[^>]*>)',lambda m:m[1]+s['tip'],b)
    sub('<div id="sutra" class="glass"','<div id="sutra" class="glass%s%s"'%(' show' if s['sutra'] else '',' full' if s['full'] else ''))
    sub('<div class="text"></div><div class="note"></div><div class="src"></div>','<div class="text">%s</div><div class="note"></div><div class="src">%s</div>'%(FULL if s['full'] else s.get('text',TEXT),s.get('src','《佛說阿彌陀經》')))
    if chart:b=re.sub(r'<div id="map404".*?</svg>\s*</div>',lambda m:chart,b,flags=re.S)
    b=re.sub(r'<body[^>]*>','<body class="%s">'%' '.join(['hearing',*(['touch'] if touch else []),*(['motion404'] if s['fly'] else []),*(['touring404'] if s['tour'] else [])]),b)
    extra=f'''@page{{size:{w}px {h}px;margin:0}}html,body{{margin:0;width:{w}px;height:{h}px;overflow:visible;background:transparent!important}}[hidden]{{display:none!important}}
    :root{{--font-sutra:"Noto Serif TC";--font-ui:"Noto Serif TC"}}button{{font-family:"Noto Serif TC";line-height:1.25;text-align:center}}
    #stage,#veil,#tourVeil404,#restore404,.sr404{{display:none!important}}
    .hud-btn,.act{{border-style:solid}}svg{{overflow:hidden}}#hud button svg{{width:20px;height:20px}}
    .act{{line-height:56px}}body.motion404 .act{{line-height:49px}}
    #orbit404{{display:block;width:auto;height:42px;line-height:20px;flex:none}}
    body.touch #orbit404{{height:26px;line-height:15px}}
    #place{{white-space:nowrap}}#orbit404 span{{margin-left:.42rem}}#orbit404[hidden]{{display:none}}
    {f"#stage404bg{{position:absolute;left:0;top:0;width:{w}px;height:{h}px}}" if bg else ""}'''
    if bg:b=re.sub(r'(<body[^>]*>)',lambda m:m[1]+f'<img id="stage404bg" src="file://{bg}">',b)
    return f'<html><head><style>{css}</style><style>{extra}</style></head>{b}</body></html>'
WATCH={'place','hud','joy','acts','btnPg','tip','sutra','act404','wish405','orbit404','mirror405','tour404','map404','meters404','h-interact'}
def rects(doc,w,h):
    out={}
    def walk(b,dx,dy):
        b=getattr(b,'_box',b);e=b.element;st=b.style
        if st is None:return
        if st['visibility']!='visible':vis=False
        else:vis=True
        for t in (st['transform'] or ()) if st['transform']!='none' else ():
            if t[0]=='translate' and hasattr(b,'border_width'):
                f=lambda v,n:0 if v==0 else (v.value*n/100 if getattr(v,'unit',None)=='%' else getattr(v,'value',v))
                dx+=f(t[1][0],b.border_width());dy+=f(t[1][1],b.border_height())
        id=e.get('id') if hasattr(e,'get') else None
        name=id if id in WATCH else None
        if name and vis and name not in out and hasattr(b,'border_width') and float(st['opacity'])>.1:
            out[name]=(b.border_box_x()+dx,b.border_box_y()+dy,b.border_box_x()+dx+b.border_width(),b.border_box_y()+dy+b.border_height())
        for c in getattr(b,'children',()) or ():walk(c,dx,dy)
    walk(doc.pages[0]._page_box,0,0);return out
def clashes(r,w,h,tol=1):
    bad=[];k=sorted(r)
    for i,a in enumerate(k):
        A=r[a]
        if A[0]<-tol or A[1]<-tol or A[2]>w+tol or A[3]>h+tol:bad.append((a,'OUT'))
        for b in k[i+1:]:
            B=r[b];x=min(A[2],B[2])-max(A[0],B[0]);y=min(A[3],B[3])-max(A[1],B[1])
            if x>tol and y>tol:bad.append((a,b,round(x),round(y)))
    return bad
def run(src,w,h,touch,st,**k):
    doc=weasyprint.HTML(string=build(src,w,h,touch,st,**k)).render();return doc,rects(doc,w,h)
STATES={'base':{},'E':dict(E='寶珠映光',direct=True),'none':dict(E=''),'seat':dict(E='文殊菩薩'),'orbit':dict(orbit=True),'realm':dict(E='東南方 · 轉觀十方',direct=True),
 'pray':dict(pray=True),'tip':dict(tip='W A S D 移動　空白鍵 跳躍　F 起飛或落地'),'longtip':dict(tip='拖曳環看，滾輪縮放，0 回正。移動可退出。拖曳環看，滾輪'),'fly':dict(fly=True,pray=True,tip='飛行中　空白鍵 上升　C 下降　Shift 加速　F 落地'),
 'mirror':dict(mirror=True),'mirror+pray':dict(mirror=True,pray=True,fly=True),'wishes':dict(E='應念',pray=True,tip='按 E 開啟應念選單'),'tour':dict(tour='寶樹光庭 · 十方佛土'),'full':dict(full=True,pray=True),'meters':dict(meters=True,tip='按 E 開啟應念選單')}
DESK=[(2560,1300),(1920,1080),(1728,1000),(1440,900),(1440,700),(1280,720),(1180,800),(1100,700),(1024,768),(960,640),(901,600),(900,700),(820,600),(760,560),(700,520),(640,480)]
PHONE=[(430,932),(390,844),(375,667),(360,640),(320,568),(932,430),(844,390),(667,375),(568,320),(820,1180),(1180,820)]
def one(a):
    root,w,h,t,n=a;st=dict(STATES[n])
    if t==2:st['notch']=True
    return a[1:],clashes(run(load(root),w,h,bool(t),st)[1],w,h)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    root=sys.argv[1] if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
    jobs=[(root,w,h,0,n) for w,h in DESK for n in STATES]+[(root,w,h,1,n) for w,h in PHONE for n in STATES]+[(root,w,h,2,n) for w,h in PHONE[:2]+PHONE[5:7] for n in STATES]
    bad=0
    with ProcessPoolExecutor(4) as pool:
        for (w,h,t,n),c in pool.map(one,jobs,chunksize=8):
            if c:bad+=1;print(w,'x',h,['desktop','touch','notch'][t],n,c[:5])
    print(len(jobs),'layouts,',bad,'with overlapping prompts');sys.exit(bad>0)
