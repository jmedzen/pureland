p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:100],n); s=s.replace(a,b)
# 華座 (第七觀): the hundred jewel colours in one warm harmony of gold and rose, not a rainbow
i=s.index("const HUNDRED = ["); j=s.index("\n", i)
s=s[:i]+"const HUNDRED = ['#ffc24a', '#ff8fa8', '#ffd9a0', '#ff9f7a', '#ffe7c2', '#f7a8c8', '#ffcf7a', '#d9b8ff'];   // 百寶色, warm and of one family"+s[j:]
# 四柱寶幢: gold and silver, smooth and round
rep("const pillarG = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 8);", "const pillarG = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 16);")
rep("pillars.setColorAt(k, C(['#ffbc3a', '#9fe6ff', '#4a8bff', '#ff6f9c'][k], 1));", "pillars.setColorAt(k, C(['#ffc24a', '#f0e6d2', '#ffc24a', '#f0e6d2'][k], 1));")
# 寶縵: a canopy of gold light, more transparent so the Buddha's halo shines through
rep("glowMat({ color: '#ffe8c0', k: 1.0, opacity: 0.42, rim: 1.8, core: 0.85, depthWrite: false })", "glowMat({ color: '#ffcf7a', k: 1.0, opacity: 0.26, rim: 1.6, core: 0.8, depthWrite: false })")
# the 臺 of 釋迦毘楞伽摩尼寶: a clear lapis dais
rep("glowMat({ color: '#a8d4ff', k: 1.05, opacity: 0.5, rim: 1.8, core: 0.85 })", "glowMat({ color: '#7fa8ff', k: 1.0, opacity: 0.5, rim: 1.6, core: 0.85 })")
open(p,'w',encoding='utf-8').write(s); print('patch22 ok')
