import re
p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:90],n); s=s.replace(a,b)

# --- the pool's scattered blossoms move aside for the nine lotuses in the north of the pool
rep("const extra = [[-14, -6], [14, 7], [-6, 14.5], [7, -14.5], [-13.5, 11], [12.5, -12]];",
    "const extra = [[-14, -6], [14, 7], [-6, 14.5], [15, -4], [-13.5, 11], [8, 15.5]];")

# --- stage 6 block, after the stage 5 figures and before the controls
blk=open('stage6.js',encoding='utf-8').read()
rep("/* ---------- player & controls ---------- */", blk+"\n/* ---------- player & controls ---------- */")

# --- movement waits while seated in the lotus; the eye rests at the seat
rep("  if (started && !ritualOn) {\n    let mx = 0, mz = 0;","  if (started && !ritualOn && !(S6.pg && S6.pg.lock)) {\n    let mx = 0, mz = 0;")
rep("  player.y = player.feet + EYE;\n  const bob","  player.y = player.feet + EYE;\n  { const se = S6.seatEye(); if (se !== null) { player.feet = se - EYE; player.y = se; player.vy = 0; } }\n  const bob")
rep("  updateStage3(t, dt); updateStage5(t);","  updateStage3(t, dt); updateStage5(t); S6.update(t, dt);")
rep("function pickPassage() {\n  const { x, z } = player;","function pickPassage() {\n  { const o = S6.passage(); if (o) return o; }\n  const { x, z } = player;")

# --- sutra passages (each checked against CBETA T0365 / T0366 below)
GUAN_T = {
 'nianfo': ("若有善男子、善女人，聞說阿彌陀佛，執持名號，若一日、若二日、若三日、若四日、若五日、若六日、若七日，一心不亂。其人臨命終時，阿彌陀佛與諸聖眾，現在其前。是人終時，心不顛倒，即得往生阿彌陀佛極樂國土。", "AMI", "念佛", 366),
 'tenNian': ("如是至心令聲不絕，具足十念，稱南無阿彌陀佛。稱佛名故，於念念中，除八十億劫生死之罪。命終之時見金蓮花，猶如日輪，住其人前，如一念頃，即得往生極樂世界。", "GUAN + '　第十六觀・下品下生'", "金蓮花猶如日輪", 365),
 'pg1': ("見此事時當起想作心，自見生於西方極樂世界，於蓮華中結跏趺坐，作蓮華合想，作蓮華開想。", "GUAN + '　第十二觀・普觀想'", "蓮華合想", 365),
 'pg2': ("蓮華開時，有五百色光來照身想；眼目開想，見佛菩薩滿虛空中，水、鳥、樹林及與諸佛，所出音聲，皆演妙法，與十二部經合。", "GUAN + '　第十二觀・普觀想'", "蓮華開想", 365),
 'pg3': ("若出定時憶持不失。見此事已，名見無量壽佛極樂世界。是為普觀想，名第十二觀。無量壽佛化身無數，與觀世音及大勢至，常來至此行人之所。", "GUAN + '　第十二觀・普觀想'", "普觀", 365),
 'g1': ("自見其身乘金剛臺，隨從佛後，如彈指頃，往生彼國。生彼國已，見佛色身眾相具足，見諸菩薩色相具足。光明寶林，演說妙法。聞已即悟無生法忍。", "GUAN + '　第十四觀・上品上生'", "上品上生", 365),
 'g2': ("行者自見坐紫金臺，合掌叉手，讚歎諸佛，如一念頃，即生彼國七寶池中。此紫金臺如大寶花，經宿即開。行者身作紫磨金色，足下亦有七寶蓮華。", "GUAN + '　第十四觀・上品中生'", "上品中生", 365),
 'g3': ("見此事時，即自見身坐金蓮花。坐已華合，隨世尊後，即得往生七寶池中。一日一夜蓮花乃開，七日之中乃得見佛。", "GUAN + '　第十四觀・上品下生'", "上品下生", 365),
 'g4': ("自見己身坐蓮花臺，長跪合掌為佛作禮。未舉頭頃即得往生極樂世界，蓮花尋開。當華敷時，聞眾音聲讚歎四諦。", "GUAN + '　第十五觀・中品上生'", "中品上生", 365),
 'g5': ("行者自見坐蓮花上，蓮花即合，生於西方極樂世界。在寶池中，經於七日蓮花乃敷。花既敷已，開目合掌，讚歎世尊。", "GUAN + '　第十五觀・中品中生'", "中品中生", 365),
 'g6': ("聞此事已，尋即命終。譬如壯士屈伸臂頃，即生西方極樂世界。生經七日，遇觀世音及大勢至，聞法歡喜得須陀洹。", "GUAN + '　第十五觀・中品下生'", "中品下生", 365),
 'g7': ("乘寶蓮花，隨化佛後，生寶池中，經七七日蓮花乃敷。當花敷時，大悲觀世音菩薩，及大勢至菩薩，放大光明，住其人前，為說甚深十二部經。", "GUAN + '　第十六觀・下品上生'", "下品上生", 365),
 'g8': ("如一念頃，即得往生七寶池中蓮花之內，經於六劫，蓮花乃敷。當華敷時，觀世音、大勢至，以梵音聲安慰彼人，為說大乘甚深經典。", "GUAN + '　第十六觀・下品中生'", "下品中生", 365),
 'g9': ("命終之時見金蓮花，猶如日輪，住其人前，如一念頃，即得往生極樂世界。於蓮花中滿十二大劫，蓮花方開。當花敷時，觀世音、大勢至以大悲音聲，即為其人廣說實相，除滅罪法。", "GUAN + '　第十六觀・下品下生'", "下品下生", 365),
}
src={n: re.sub(r'\s','',open(f'/tmp/cbeta/t{n}.txt',encoding='utf-8').read()) for n in (365,366)}
lines=[]
for k,(t,so,place,n) in GUAN_T.items():
    assert re.sub(r'\s','',t).rstrip('。') in src[n], ('not in CBETA', k)  # a closing full stop may stand for the source's comma
    lines.append(f"  {k}: {{ t: '{t}', s: {so}, place: '{place}' }},")
rep("  sky: { t: '從是西方過十萬億佛土", "\n".join(lines)+"\n  sky: { t: '從是西方過十萬億佛土")
# the grade names and short labels on the lotuses are quoted too
for frag in ['乘金剛臺','經宿即開','一日一夜蓮花乃開','蓮花尋開','經於七日蓮花乃敷','生經七日','經七七日蓮花乃敷','經於六劫蓮花乃敷','十二大劫蓮花方開','上品上生','下品下生','猶如日輪']:
    assert re.sub(r'[，、]','',frag) in re.sub(r'[，、；。：「」『』！？]','',src[365]), frag

# --- sounds: a bell and a low hum for each recitation; a slow chord of bells as the lotus opens
rep("  audio.rainChime = () =>", """  audio.nianfo = n => { const t0 = ac.currentTime + 0.02; synth.bell(t0, hz([62, 64, 66, 69, 71][n % 5] - 12), 0.9, bus);
    const o = ac.createOscillator(); o.frequency.value = hz(50); o.connect(env(t0, 0.05, 0.35, 2.6)).connect(bus); o.start(t0); o.stop(t0 + 3.2); };
  audio.puguan = () => { const t0 = ac.currentTime + 0.05; [62, 66, 69, 74, 78, 81, 86].forEach((n, i) => { synth.bell(t0 + i * 0.5, hz(n - 12), 0.8, bus); if (i % 2 === 0) synth.sheng(t0 + i * 0.9, hz(n - 12), 0.6, bus); }); };
  audio.rainChime = () =>""")

# --- DOM and styles
rep('<div id="tip" class="glass" role="status" aria-live="polite"></div>',
    '<div id="pray"><button class="glass" id="btnPg" type="button" aria-pressed="false" hidden>普觀</button><button class="glass" id="btnNf" type="button" aria-label="念佛">念佛<span class="n">0</span></button></div>\n'
    '<div id="veil" aria-hidden="true"></div><div id="rise" aria-hidden="true"></div>\n'
    '<div id="tip" class="glass" role="status" aria-live="polite"></div>')
rep("#tip.show{opacity:1}\n", """#tip.show{opacity:1}
#pray{position:fixed;right:calc(env(safe-area-inset-right,0px) + 16px);bottom:calc(env(safe-area-inset-bottom,0px) + 24px);display:flex;gap:10px;z-index:4}
body.touch #pray{bottom:calc(env(safe-area-inset-bottom,0px) + 112px)}
#pray button{font-family:var(--font-sutra);font-size:.95rem;letter-spacing:.12em;color:var(--ink);width:68px;height:68px;border-radius:50%;padding:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:manipulation}
#pray .n{font-size:.72rem;letter-spacing:0;color:var(--gold);margin-top:2px}
#pray button[hidden]{display:none}
#pray button[aria-pressed=true]{background:rgba(255,236,190,.85);box-shadow:0 0 22px rgba(255,200,110,.8)}
#pray button:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
#veil{position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;transition:opacity 1.4s ease;background:radial-gradient(circle at 50% 55%,#fffaf0,rgba(255,228,176,.97) 60%,rgba(255,214,156,.94))}
#veil.on{opacity:1}
#rise{position:fixed;left:50%;top:36%;width:0;height:0;pointer-events:none;z-index:4}
#rise .word{position:absolute;left:0;top:0;white-space:nowrap;font-family:var(--font-sutra);font-size:clamp(1.2rem,4vw,1.6rem);letter-spacing:.3em;color:#8a5a14;text-shadow:0 0 14px #fff6dc,0 0 28px rgba(255,210,130,.9);animation:nfrise 3.2s ease-out forwards}
@keyframes nfrise{0%{opacity:0;transform:translate(-50%,10px)}15%{opacity:1}100%{opacity:0;transform:translate(-50%,-70px)}}
@keyframes nffade{0%,70%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,0)}}
@media (prefers-reduced-motion:reduce){#rise .word{animation:nffade 3s ease forwards}#veil{transition:none}}
""")
rep('<div class="stage-label">第五階段 · 阿彌陀佛與觀音、勢至</div>','<div class="stage-label">第六階段 · 念佛・普觀・九品往生</div>')
rep("走近景物，經文自現。</p>","走近景物，經文自現。<br>按「念佛」持名，十念具足，金蓮花猶如日輪現前，可入蓮華作普觀；池北九品蓮華，開敷遲速各異。</p>")
rep("空白鍵跳躍；連按兩下空白鍵（或按 F）飛行</div>","空白鍵跳躍；連按兩下空白鍵（或按 F）飛行；N 鍵念佛</div>")
rep("'左下圓盤行走，右半邊螢幕滑動轉頭，右下按鈕跳躍與飛行'","'左下圓盤行走，右半邊螢幕滑動轉頭，右下按鈕跳躍與飛行，其上「念佛」'")

# --- test hooks
rep("window.__pureLand = { holy,","window.__pureLand = { S6, nianfo(n = 1) { for (let i = 0; i < n; i++) { S6.last = 0; document.getElementById('btnNf').click(); } }, puguanAt(T) { S6.test.startPuguan(T); }, holy,")
open(p,'w',encoding='utf-8').write(s)
print('patch12 ok')
