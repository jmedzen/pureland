p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""  const prof = [[0.001, -0.2], [0.7, 0], [0.75, 0.6], [0.42, 0.9]];
  for (let y = 1.6; y < PH - 1; y += 2.6) prof.push([0.36, y], [0.62, y + 0.3], [0.66, y + 0.55], [0.36, y + 0.85]);
  prof.push([0.4, PH - 0.6], [0.85, PH - 0.2], [0.9, PH], [0.001, PH]);
  const pillarG = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 16);
  const pillars = new THREE.InstancedMesh(pillarG, glowMat({ color: '#ffffff', opacity: 0.55, rim: 1.6, core: 0.85 }), 4);""",
"""  // 其幢八方，八楞具足: an eight-sided shaft rising from a lotus base with a gentle swell, two jewelled bands, a lotus capital
  const BANDS = [PH * 0.36, PH * 0.68];
  const prof = [[0.001, -0.2], [0.98, -0.2], [0.98, 0.12], [0.86, 0.26], [0.9, 0.5], [0.74, 0.78], [0.52, 1.05], [0.44, 1.35]];
  const shaftR = y => 0.44 - 0.08 * (y / PH) + 0.025 * Math.sin(Math.PI * y / PH);
  for (let y = 1.6; y < PH - 2.6; y += 0.8) {
    const b = BANDS.find(b => Math.abs(b - y) < 0.45);
    if (b !== undefined) { if (Math.abs(b - y) < 0.41 && y <= b) { const r = shaftR(b); prof.push([r, b - 0.38], [r + 0.06, b - 0.3], [r + 0.13, b - 0.16], [r + 0.15, b], [r + 0.13, b + 0.16], [r + 0.06, b + 0.3], [r, b + 0.38]); } continue; }
    prof.push([shaftR(y), y]);
  }
  prof.push([0.37, PH - 2.5], [0.42, PH - 2.0], [0.6, PH - 1.4], [0.8, PH - 0.85], [0.92, PH - 0.4], [0.9, PH - 0.1], [0.001, PH]);
  const pillarG = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 8);
  const pillars = new THREE.InstancedMesh(pillarG, glowMat({ color: '#ffffff', opacity: 0.66, rim: 1.25, core: 0.85 }), 4);""")
rep("""pillars.setColorAt(k, C(['#ffc24a', '#f0e6d2', '#ffc24a', '#f0e6d2'][k], 1));
    for (let y = 1.6; y < PH - 1; y += 2.6) lights.push({ p: new THREE.Vector3(px, DAIS_Y + 2.4 + y + 0.45, pz), c: C(HUNDRED[(k + Math.round(y)) % 8], 0.4), s: 0.9, w: 0 });""",
"""pillars.setColorAt(k, C('#ffbf48', 1.05));
    for (const y of BANDS) for (let j = 0; j < 8; j++) { const aa = j * Math.PI / 4; lights.push({ p: new THREE.Vector3(px + Math.sin(aa) * (shaftR(y) + 0.15) * 1.7, DAIS_Y + 2.4 + y, pz + Math.cos(aa) * (shaftR(y) + 0.15) * 1.7), c: C(HUNDRED[(k + j) % 8], 0.45), s: 0.5, w: 0 }); }""")
# lavender robe of the bodhisattvas carries more gold (紫金)
rep("robe: '#c98ee8', face: '#ffc46e'", "robe: '#d0a0d8', face: '#ffc46e'")
open(p,'w',encoding='utf-8').write(s); print('ok')
