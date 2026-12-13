import re
p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:80],n); s=s.replace(a,b)
rep("const a = Math.PI / 4 + k * Math.PI / 2, px = TX + Math.sin(a) * 8.2, pz = TZ + Math.cos(a) * 8.2;",
    "const a = [1, 2, 4, 5][k] * Math.PI / 3, px = TX + Math.sin(a) * 8.6, pz = TZ + Math.cos(a) * 8.6;   // set wide so the Buddha is seen between them")
T={
 'buddha':("想彼佛者，先當想像。閉目開目，見一寶像，如閻浮檀金色，坐彼華上。像既坐已，心眼得開，了了分明，見極樂國七寶莊嚴，寶地、寶池、寶樹行列，諸天寶縵彌覆樹上，眾寶羅網滿虛空中。","第八觀・像想","阿彌陀佛"),
 'triad':("復當更作一大蓮華在佛左邊，如前蓮華等無有異。復作一大蓮華在佛右邊，想一觀世音菩薩像坐左華座，亦放金光如前無異。想一大勢至菩薩像坐右華座。此想成時，佛菩薩像皆放妙光；其光金色，照諸寶樹。","第八觀・像想","一佛二菩薩"),
 'buddha2':("無量壽佛身，如百千萬億夜摩天閻浮檀金色。佛身高六十萬億那由他恒河沙由旬；眉間白毫右旋宛轉，如五須彌山。佛眼清淨如四大海水，清白分明。身諸毛孔演出光明，如須彌山。","第九觀・真身觀","無量壽佛身"),
 'buddha3':("觀無量壽佛者，從一相好入，但觀眉間白毫，極令明了。見眉間白毫相者，八萬四千相好自然當見。","第九觀・真身觀","眉間白毫"),
 'halo':("彼佛圓光如百億三千大千世界；於圓光中，有百萬億那由他恒河沙化佛；一一化佛，亦有眾多無數化菩薩，以為侍者。","第九觀・真身觀","圓光化佛"),
 'guanyin':("此菩薩身長八十億那由他恒河沙由旬，身紫金色，頂有肉髻，項有圓光，面各百千由旬。其圓光中有五百化佛，如釋迦牟尼。","第十觀・觀世音菩薩","觀世音菩薩"),
 'guanyin2':("頂上毘楞伽摩尼妙寶，以為天冠。其天冠中有一立化佛，高二十五由旬。","第十觀・觀世音菩薩","天冠化佛"),
 'guanyin3':("臂如紅蓮花色，有八十億微妙光明，以為瓔珞；其瓔珞中，普現一切諸莊嚴事。手掌作五百億雜蓮華色；手十指端，一一指端有八萬四千畫，猶如印文。一一畫有八萬四千色；一一色有八萬四千光，其光柔軟普照一切，以此寶手接引眾生。","第十觀・觀世音菩薩","寶手"),
 'shizhi':("此菩薩身量大小亦如觀世音，圓光面各二百二十五由旬，照二百五十由旬。舉身光明照十方國，作紫金色。有緣眾生皆悉得見。","第十一觀・大勢至菩薩","大勢至菩薩"),
 'shizhi2':("此菩薩天冠有五百寶蓮華；一一寶華有五百寶臺。一一臺中，十方諸佛淨妙國土廣長之相，皆於中現。頂上肉髻如鉢頭摩花。於肉髻上有一寶瓶，盛諸光明，普現佛事。","第十一觀・大勢至菩薩","天冠寶瓶"),
}
src=re.sub(r'\s+','',open('/tmp/cbeta/t365.txt',encoding='utf-8').read())
for k,(t,_,_) in T.items(): assert t in src,(k,t[:20])
lines=''.join(f"  {k}: {{ t: '{t}', s: GUAN + '　{st}', place: '{pl}' }},\n" for k,(t,st,pl) in T.items())
rep("  throne: { t: '於七寶地上作蓮花想", lines+"  throne: { t: '於七寶地上作蓮花想")
rep("""  { const dh = Math.hypot(x - THRONE.x, z - THRONE.z);
    if (dh < 28 && player.feet > 22) return ['throne3'];
    if (dh < 9 || (dh < 20 && player.feet > 5)) return ['throne2'];
    if (dh < 36) return ['throne']; }""",
"""  { const dh = Math.hypot(x - THRONE.x, z - THRONE.z), f = player.feet;
    if (dh < 30 && f > 31) return ['throne3'];
    if (dh < 30 && f > 18) return Math.abs(x - THRONE.x) < 8 && z > THRONE.z ? ['buddha3'] : ['halo'];
    if (dh < 15 && f > 5) return ['buddha2'];
    if (dh < 15) return ['throne2'];
    if (dh < 26) return ['throne'];
    for (const sd of [1, -1]) {
      const ds = Math.hypot(x - THRONE.x - sd * SIDE_X, z - THRONE.z);
      if (ds < 24) { const g = sd > 0 ? 'guanyin' : 'shizhi'; return [f > 9 && ds < 18 ? g + '2' : g === 'guanyin' && ds < 13 ? 'guanyin3' : g, sd > 0 ? '坐佛左華座' : '坐佛右華座']; }
    }
    if (dh < 44) return ['buddha'];
    if (z < -72 && Math.abs(x - THRONE.x) < 62) return ['triad']; }""")
rep('<div class="stage-label">第四階段 · 日想水想、華座</div>','<div class="stage-label">第五階段 · 阿彌陀佛與觀音、勢至</div>')
rep('西方有大蓮華座。','西方大蓮華座上，阿彌陀佛與觀世音、大勢至二菩薩，以光明身安坐。')
open(p,'w',encoding='utf-8').write(s); print('ok')
