p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:100],n); s=s.replace(a,b)
# 經文: a small hint at the edge that shows once per place and hides by itself; a tap opens the whole passage; a button turns hints off
rep("body.touch #sutra{bottom:calc(env(safe-area-inset-bottom,0px) + 172px)}",
"""body.touch #sutra{bottom:calc(env(safe-area-inset-bottom,0px) + 172px)}
#sutra.show{pointer-events:auto;cursor:pointer}
#sutra:not(.full){width:min(26rem,calc(100% - 32px));padding:.55rem .9rem .6rem;border-radius:12px}
#sutra:not(.full) .text{font-size:.95rem;line-height:1.6;letter-spacing:.04em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#sutra:not(.full) .note{display:none}
#sutra:not(.full) .src{margin-top:.2rem;font-size:.72rem}
#sutra:not(.full) .src::after{content:'　· 點看全文';color:var(--ink-soft)}
#sutra.full{max-height:min(70vh,34rem);overflow:auto}
#sutra.full .src::after{content:'　· 點一下收起';color:var(--ink-soft)}
body.touch #sutra:not(.full){left:calc(env(safe-area-inset-left,0px) + 10px);top:calc(env(safe-area-inset-top,0px) + 40px);bottom:auto;transform:translate(0,-6px);width:min(15.5rem,calc(100% - 150px));padding:.4rem .65rem .45rem}
body.touch #sutra:not(.full).show{transform:translate(0,0)}
body.touch #sutra:not(.full) .text{font-size:.8rem;line-height:1.5}
body.touch #sutra:not(.full) .src{font-size:.64rem;letter-spacing:.06em}
body.touch #sutra.full{top:calc(env(safe-area-inset-top,0px) + 56px);bottom:auto}
body.touch #sutra.full .text{font-size:.98rem;line-height:1.8}
#place{cursor:pointer;pointer-events:auto}
#place::after{content:' ›';opacity:.6}""")
rep('<div id="place" aria-hidden="true">七寶池</div>', '<div id="place" role="button" tabindex="0" aria-label="看此處經文">七寶池</div>')
rep('  <button class="hud-btn glass" id="sound" type="button" aria-pressed="true">聲音：開</button>',
    '  <button class="hud-btn glass" id="btnSutra" type="button" aria-pressed="true">經文：開</button>\n  <button class="hud-btn glass" id="sound" type="button" aria-pressed="true">聲音：開</button>')
i=s.index("function showPassage(sel) {"); j=s.index("\n}\n", i)+3
s=s[:i]+"""// each place shows its hint only the first time one comes there; the hint is short and hides by itself
const seenPlace = new Set(); let curSel = null, hideT = 0;
let sutraOn = true; try { sutraOn = localStorage.getItem('pureland-sutra') !== 'off'; } catch (e) {}
const btnSutra = document.getElementById('btnSutra');
function setSutraBtn() { btnSutra.textContent = '經文：' + (sutraOn ? '開' : '關'); btnSutra.setAttribute('aria-pressed', String(sutraOn)); }
setSutraBtn();
btnSutra.addEventListener('click', e => { e.stopPropagation(); sutraOn = !sutraOn; setSutraBtn(); try { localStorage.setItem('pureland-sutra', sutraOn ? 'on' : 'off'); } catch (err) {} if (!sutraOn && !card.classList.contains('full')) card.classList.remove('show'); });
function openCard(sel, full) {
  if (!sel) return;
  const p = TEXT[sel[0]];
  const fill = () => {
    cardText.textContent = p.t; cardSrc.textContent = p.s; cardNote.textContent = sel[1] || '';
    card.classList.toggle('full', full); card.classList.add('show');
    clearTimeout(hideT); hideT = setTimeout(() => card.classList.remove('show'), full ? 40000 : isTouch ? 4500 : 7000);
  };
  if (card.classList.contains('show') && !full) { card.classList.remove('show'); setTimeout(fill, 350); } else fill();
}
function showPassage(sel) {
  const key = sel ? sel.join('|') : null;
  if (key === currentKey) return; currentKey = key;
  if (!sel) return;
  curSel = sel; placeEl.textContent = TEXT[sel[0]].place;
  if (!sutraOn || card.classList.contains('full')) return;
  const scripted = S6.override && simT < S6.override.until;   // the steps of 普觀 and of birth, which one chose to begin
  if (!scripted && seenPlace.has(sel[0])) return;
  seenPlace.add(sel[0]);
  openCard(sel, false);
}
card.addEventListener('click', e => { e.stopPropagation(); if (card.classList.contains('full')) card.classList.remove('show'); else openCard(curSel, true); });
const openHere = e => { if (e) e.stopPropagation(); if (card.classList.contains('show') && card.classList.contains('full')) card.classList.remove('show'); else openCard(curSel, true); };
placeEl.addEventListener('click', openHere);
placeEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openHere(e); } });
addEventListener('keydown', e => { if (e.code === 'KeyT' && started) openHere(); });
"""+s[j:]
open(p,'w',encoding='utf-8').write(s); print('patch21 ok')
s=open(p,encoding='utf-8').read()
s=s.replace("'左下圓盤行走；右下按鈕跳躍、飛行；「念佛」持名' : 'WASD 行走，滑鼠轉頭；空白鍵跳躍，連按兩下或按 F 飛行；N 念佛'",
            "'左下圓盤行走；右下按鈕跳躍、飛行；「念佛」持名；點左上地名看經文' : 'WASD 行走，滑鼠轉頭；空白鍵跳躍，連按兩下或按 F 飛行；N 念佛；T 看此處經文'")
open(p,'w',encoding='utf-8').write(s); print('tips ok')
