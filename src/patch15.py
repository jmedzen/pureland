import re
p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:90],n); s=s.replace(a,b)
blk=open('stage7.js',encoding='utf-8').read()
rep("/* ---------- player & controls ---------- */", blk+"\n/* ---------- player & controls ---------- */")
src=re.sub(r'\s','',open('/tmp/cbeta/t365.txt',encoding='utf-8').read())
T={
 'treeLotus':("一一樹下亦有三蓮華，諸蓮華上各有一佛二菩薩像，遍滿彼國。此想成時，行者當聞水流、光明及諸寶樹、鳧鴈、鴛鴦皆說妙法。","GUAN + '　第八觀・像想'","樹下三蓮華"),
 'maniFlow':("其摩尼水流注華間，尋樹上下。其聲微妙，演說苦、空、無常、無我、諸波羅蜜，復有讚歎諸佛相好者。","GUAN + '　第五觀・寶池觀'","摩尼水尋樹上下"),
}
lines=[]
for k,(t,so,pl) in T.items():
    assert re.sub(r'\s','',t).rstrip('。') in src, k
    lines.append(f"  {k}: {{ t: '{t}', s: {so}, place: '{pl}' }},")
rep("  sky: { t: '從是西方過十萬億佛土", "\n".join(lines)+"\n  sky: { t: '從是西方過十萬億佛土")
rep("  if (sqd > 93) return [Math.floor(", """  { let nt = null, nd = 3.2; for (const q of treeTriads) { const d = Math.hypot(x - q.x, z - q.z); if (d < nd) { nd = d; nt = q; } }
    if (nt) return ['treeLotus', '一佛二菩薩，坐樹下蓮華'];
    if (best && best.flow && Math.hypot(x - best.x, z - best.z) < 3.4) return ['maniFlow', '摩尼水尋樹上下，其聲演法']; }
  if (sqd > 93) return [Math.floor(""")
rep("初入時於七寶池蓮華中化生，華開後下蓮華臺。","初入時於七寶池蓮華中化生，華開後下蓮華臺。行樹之下各有三蓮華，一佛二菩薩坐其上；摩尼水尋樹上下。")
open(p,'w',encoding='utf-8').write(s); print('patch15 ok')
