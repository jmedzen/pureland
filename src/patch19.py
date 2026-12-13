p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:100],n); s=s.replace(a,b)

# 七寶之色鮮明而不刺眼: a tone curve that keeps the hue and richness of each jewel instead of bleaching bright colours to white
rep("renderer.toneMapping = THREE.ACESFilmicToneMapping;\nrenderer.toneMappingExposure = 0.8;",
    "renderer.toneMapping = THREE.NeutralToneMapping;   // keeps each jewel's hue and richness; ACES bleached bright colours toward white\nrenderer.toneMappingExposure = 0.92;")
# a gentler bloom that only touches the true highlights, so colours stay saturated instead of washing out
rep("new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.3, 0.35, 1.05)",
    "new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.2, 0.3, 1.25)")

# the pastel jewel colours used everywhere, made rich and clear (金、銀、琉璃、頗梨、硨磲、赤珠、馬腦; 珊瑚、琥珀、綠真珠)
REMAP = {
 "'#ffd27a'": "'#ffbc3a'",   # 金
 "'#eef2ff'": "'#d9e3f8'",   # 銀
 "'#e9eeff'": "'#d6e0f6'",
 "'#86b9ff'": "'#3f7fff'",   # 琉璃
 "'#9ec8ff'": "'#4a8bff'",
 "'#7fb6ff'": "'#3a7bff'",
 "'#6fa6ff'": "'#2f6dff'",
 "'#e8fbff'": "'#9fe6ff'",   # 頗梨
 "'#dff8ff'": "'#a6ebff'",
 "'#ffe9cc'": "'#ffe0b8'",   # 硨磲
 "'#fff1e2'": "'#ffe6c8'",
 "'#ff9a8a'": "'#ff5560'",   # 赤珠
 "'#ff8a8a'": "'#ff4a5c'",
 "'#ff9ab0'": "'#ff5c88'",
 "'#e6a6ff'": "'#c46cff'",   # 馬腦
 "'#c8a8ff'": "'#a86bff'",
 "'#f2a9de'": "'#de55a0'",
 "'#8fe6c8'": "'#2fd69a'",   # 綠真珠
 "'#ffb38a'": "'#ff8a45'",   # 珊瑚
 "'#ffcf63'": "'#ffb52e'",
 "'#ffb0c8'": "'#ff6f9c'",
}
for a,b in REMAP.items(): s=s.replace(a,b)

# 寶樹: six jewel kinds, one to each tree, so neighbours differ while the rows still answer one another (行行相值，色色相當)
i=s.index("const LEAF_PAIRS = ["); j=s.index("const ACCENTS", i); k=s.index("\n", j)
s=s[:i]+"""const LEAF_PAIRS = [
  { name: '琉璃', c: '#2f6bff', g: '#ffc23a' },
  { name: '頗梨', c: '#8fe2ff', g: '#ff4f5e' },
  { name: '馬腦', c: '#d9479b', g: '#fff0dc' },
  { name: '硨磲', c: '#ffe7c8', g: '#26d38c' },
  { name: '珊瑚', c: '#ff5848', g: '#ffd27a' },
  { name: '琥珀', c: '#ff9c1c', g: '#ffefc0' },
];
const ACCENTS = [{ c: '#2fd69a', g: '#fff3c4' }, { c: '#ffbc3a', g: '#ff6f9c' }];   // 綠真珠、金"""+s[k:]
rep("s: 1.35 + rnd() * 0.25, j: (trees.length * 3 + ri) % 4 });",
    "s: 1.35 + rnd() * 0.25, j: (ts.indexOf(t) + side * 3) % 6 });")
rep("const pr = rnd(), pair = pr < 0.72 ? LEAF_PAIRS[tr.j] : pr < 0.94 ? LEAF_PAIRS[(tr.j + 1 + Math.floor(rnd() * 3)) % 4] : ACCENTS[gi % 2];",
    "const pr = rnd(), pair = pr < 0.8 ? LEAF_PAIRS[tr.j] : pr < 0.95 ? LEAF_PAIRS[(tr.j + 1 + Math.floor(rnd() * 5)) % 6] : ACCENTS[gi % 2];")
rep("const gc = new THREE.Color(pair.c).lerp(WHITE, 0.3)", "const gc = new THREE.Color(pair.c).lerp(WHITE, 0.06)")
rep("        col += vec3(1.0, 0.96, 0.88) * 0.08;\n", "        col += vec3(1.0, 0.96, 0.88) * 0.025;\n")
rep("col += vGlow * (0.2 * vein + 0.16 * rim)", "col += vGlow * (0.3 * vein + 0.24 * rim)")
rep("lerp(cB.set('#fff6ea'), 0.6)", "lerp(cB.set('#fff6ea'), 0.25)")
# the passage card names the tree's jewel; 珊瑚、琥珀 are the jewels that adorn them all
rep("'第' + '一二三四五六七'[best.row] + '重行樹・華葉多作' + pr.name + '色，' + pr.name + '色中放' + ({ 琉璃: '金色', 頗梨: '紅色', 馬腦: '硨磲', 硨磲: '綠真珠' })[pr.name] + '光'",
    "'第' + '一二三四五六七'[best.row] + '重行樹・' + (({ 琉璃: '金色', 頗梨: '紅色', 馬腦: '硨磲', 硨磲: '綠真珠' })[pr.name] ? '華葉多作' + pr.name + '色，' + pr.name + '色中放' + ({ 琉璃: '金色', 頗梨: '紅色', 馬腦: '硨磲', 硨磲: '綠真珠' })[pr.name] + '光' : '華葉多作' + pr.name + '色，珊瑚琥珀一切眾寶以為映飾')")

# 樹莖: a deeper, calmer gold in a few tones (amber, 紫金, pale gold, silver-gold), no bright bands at the joints
rep("segs.push({ a: b.p, d: b.d, r: b.r, len: b.len * 0.5, depth: b.depth }, { a: mid, d: d2, r: b.r * 0.775, len: b.len * 0.5, depth: b.depth, half: 1 });",
    "segs.push({ a: b.p, d: b.d, r: b.r, len: b.len * 0.5, depth: b.depth, tr }, { a: mid, d: d2, r: b.r * 0.775, len: b.len * 0.5, depth: b.depth, half: 1, tr });")
rep("uniforms: { ...shared, uColor: { value: C('#e6ad55', 0.85) }, uGlow: { value: C('#fff2cc', 1.3) } },",
    "uniforms: { ...shared, uColor: { value: C('#ffffff', 1) }, uGlow: { value: C('#ffd98f', 0.75) } },")
rep("vec3 col = (uColor * (0.42 + 0.7 * f)) * lam * (0.8 + 0.24 * bark) + uGlow * (flow * 0.22 + f * 0.22 + vein * 0.08 + bark * 0.05);\n        gl_FragColor = vec4(applyFog(col), clamp(0.6 + 0.36 * f + flow * 0.06, 0.0, 1.0));",
    "vec3 col = (uColor * vCol * (0.5 + 0.45 * f)) * lam * (0.78 + 0.26 * bark) + uGlow * (flow * 0.16 + f * 0.16 + vein * 0.05);\n        gl_FragColor = vec4(applyFog(col), clamp(0.8 + 0.18 * f + flow * 0.04, 0.0, 1.0));")
rep("transparent: true, depthWrite: false, side: THREE.FrontSide,\n  }), segs.length);",
    "transparent: true, depthWrite: true, side: THREE.FrontSide,\n  }), segs.length);\n  const BARK = ['#c98a30', '#c0643c', '#d6a64a', '#aab2c8', '#c27a3a', '#d09040'].map(h => C(h, 1));")
rep("segs.forEach((sg, i) => { q.setFromUnitVectors(UP, sg.d); sc.set(sg.r, sg.len * 1.04, sg.r); m.compose(sg.a, q, sc); branches.setMatrixAt(i, m); });",
    "segs.forEach((sg, i) => { q.setFromUnitVectors(UP, sg.d); sc.set(sg.r, sg.len * 1.005, sg.r); m.compose(sg.a, q, sc); branches.setMatrixAt(i, m); branches.setColorAt(i, BARK[sg.tr.j]); });")
# no round swellings at the joints (they read as bamboo knots)
rep("const big = segs.filter(sg => sg.depth <= 1 && sg.half);   // a gentle swelling only where boughs part",
    "const big = [];   // no swellings at the joints: they read as bamboo knots")
rep("roots.forEach((sg, i) => { m.compose(sg.a, q.setFromAxisAngle(UP, i), sc.setScalar(sg.r)); rootM.setMatrixAt(i, m); });",
    "roots.forEach((sg, i) => { m.compose(sg.a, q.setFromAxisAngle(UP, i), sc.setScalar(sg.r)); rootM.setMatrixAt(i, m); rootM.setColorAt(i, BARK[sg.tr.j]); });")

# 地: each jewel cell in its own clear colour
rep("""        return h < 0.143 ? vec3(1.0, 0.78, 0.42) : h < 0.286 ? vec3(0.9, 0.93, 1.0) : h < 0.429 ? vec3(0.52, 0.72, 1.0)
             : h < 0.571 ? vec3(0.82, 0.97, 1.0) : h < 0.714 ? vec3(1.0, 0.95, 0.88) : h < 0.857 ? vec3(1.0, 0.66, 0.64) : vec3(0.95, 0.72, 0.9);""",
    """        return h < 0.143 ? vec3(1.0, 0.66, 0.2) : h < 0.286 ? vec3(0.76, 0.83, 0.98) : h < 0.429 ? vec3(0.16, 0.4, 1.0)
             : h < 0.571 ? vec3(0.45, 0.88, 1.0) : h < 0.714 ? vec3(1.0, 0.9, 0.76) : h < 0.857 ? vec3(1.0, 0.28, 0.34) : vec3(0.84, 0.34, 0.76);""")
rep("jewel = mix(jewel, vec3(1.0, 0.84, 0.52), 0.4 * (1.0 - smoothstep(22.0, 34.0, sq)));",
    "jewel = mix(jewel, vec3(1.0, 0.7, 0.26), 0.4 * (1.0 - smoothstep(22.0, 34.0, sq)));")
rep("vec3 col = jewel * (0.46 + 0.22 * heart) + under * 0.75;", "vec3 col = jewel * (0.5 + 0.24 * heart) + under * 0.55;")
rep("col = mix(col, vec3(1.0, 0.95, 0.86) * 0.8, f * 0.3);", "col = mix(col, vec3(1.0, 0.95, 0.86) * 0.8, f * 0.18);")

# 八功德水: clear water with a jade-blue depth instead of a grey-white film
rep("vec3 tint = vec3(0.5, 0.9, 0.86);\n        vec3 col = mix(tint * 0.38, uFogColor * 0.95, fres);",
    "vec3 tint = vec3(0.1, 0.72, 0.8);\n        vec3 col = mix(tint * 0.5, uFogColor * 0.9, fres * 0.8);")

# 寶樓: walls keep their jewel colour, only the edges catch white light
rep("vec3 col = base * 0.84 + mix(base, vec3(1.0), 0.55) * f * 1.5 + base * 0.22 * max(n.y, 0.0);",
    "vec3 col = base * 0.8 + mix(base, vec3(1.0), 0.3) * f * 1.1 + base * 0.2 * max(n.y, 0.0);")
rep("col = mix(base, vec3(1.0, 0.96, 0.9), 0.45) * 0.95 + vec3(f * 0.6); a = 0.7 + f * 0.2;",
    "col = mix(base, vec3(1.0, 0.96, 0.9), 0.2) * 0.95 + vec3(f * 0.4); a = 0.7 + f * 0.2;")

# glowing jewel shapes: the rim light whitens less, so the jewel's own colour shows
rep("vec3 col = base * (0.55 + 0.45*uCore) + mix(base, vec3(1.0), 0.55) * f * uRim;", "vec3 col = base * (0.55 + 0.45*uCore) + mix(base, vec3(1.0), 0.32) * f * uRim;")
# 欄楯 rails of gold rather than pale cream
rep("color: '#fff0cc'", "color: '#ffc65a'", 2)

open(p,'w',encoding='utf-8').write(s); print('patch19 ok')
