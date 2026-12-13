p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:80],n); s=s.replace(a,b)
# three seats: the Buddha's big throne, two lotus seats for the bodhisattvas
rep("const THRONE = new THREE.Vector3(0, 0, -106);",
"const THRONE = new THREE.Vector3(0, 0, -106);\nconst MAIN_DAIS_Y = 6.0, SIDE_X = 36, SIDE_DAIS_Y = 3.6;\nconst MAIN_SEAT_Y = MAIN_DAIS_Y + 1.7 * 1.4, SIDE_SEAT_Y = SIDE_DAIS_Y + 1.7 * 1.25;")
rep("""    { n: 14, L: 1.05, W: 0.3, tilt: 0.8, r0: 0.24, h: 0.21, curl: 0.4 },
    { n: 11, L: 0.82, W: 0.27, tilt: 1.02, r0: 0.18, h: 0.28, curl: 0.4 },
  ];
  const total = rings.reduce((a, r) => a + r.n, 0);""",
"""    { n: 14, L: 1.05, W: 0.3, tilt: 0.8, r0: 0.24, h: 0.21, curl: 0.4 },
  ];
  // 復當更作一大蓮華在佛左邊，如前蓮華等無有異。復作一大蓮華在佛右邊
  const LOTI = [{ x: TX, z: TZ, S }, { x: TX + SIDE_X, z: TZ, S: 7.2 }, { x: TX - SIDE_X, z: TZ, S: 7.2 }];
  const total = rings.reduce((a, r) => a + r.n, 0) * LOTI.length;""")
rep("""  let idx = 0;
  rings.forEach((r, ri) => {
    for (let i = 0; i < r.n; i++) {""","""  let idx = 0;
  for (const { x: TX, z: TZ, S } of LOTI) rings.forEach((r, ri) => {
    for (let i = 0; i < r.n; i++) {""")
rep("""  groundGlow.rotation.x = -Math.PI / 2; groundGlow.position.set(TX, 0.06, TZ); groundGlow.renderOrder = 2; scene.add(groundGlow);""",
"""  groundGlow.rotation.x = -Math.PI / 2; groundGlow.position.set(TX, 0.06, TZ); groundGlow.renderOrder = 2; scene.add(groundGlow);
  for (const sx of [-1, 1]) { const g2 = groundGlow.clone(); g2.position.x = TX + sx * SIDE_X; g2.scale.setScalar(0.62); scene.add(g2); }""")
rep("""  const DAIS_Y = 4.2;""","""  const DAIS_Y = MAIN_DAIS_Y;""")
rep("""  dais.position.set(TX, DAIS_Y, TZ); dais.scale.setScalar(1.4); dais.rotation.y = Math.PI / 8; dais.renderOrder = 5; scene.add(dais);
  for (let k = 0; k < (LOW ? 48 : 80); k++) {
    const a = k / (LOW ? 48 : 80) * 6.2832, row = k % 3;
    lights.push({ p: new THREE.Vector3(TX + Math.sin(a) * 4.35, DAIS_Y + 1.0 + row * 0.35, TZ + Math.cos(a) * 4.35), c: C(['#ff7a8a', '#ffffff', '#fff1d0'][row], 0.55), s: row === 1 ? 0.5 : 0.36, w: 0 });
  }
  lights.push({ p: new THREE.Vector3(TX, DAIS_Y + 3, TZ), c: new THREE.Color(1, 0.9, 0.7).multiplyScalar(0.5), s: 9, w: 0 });""",
"""  dais.position.set(TX, DAIS_Y, TZ); dais.scale.set(2.6, 1.4, 2.6); dais.rotation.y = Math.PI / 8; dais.renderOrder = 5; scene.add(dais);
  for (const [dx, dy, ds, sy] of [[0, DAIS_Y, 2.6, 1.4], [SIDE_X, SIDE_DAIS_Y, 1.75, 1.25], [-SIDE_X, SIDE_DAIS_Y, 1.75, 1.25]]) {
    if (dx) { const d2 = dais.clone(); d2.position.set(TX + dx, dy, TZ); d2.scale.set(ds, sy, ds); scene.add(d2); }
    const NL = Math.round((LOW ? 60 : 96) * ds / 2.6);
    for (let k = 0; k < NL; k++) {
      const a = k / NL * 6.2832, row = k % 3, rr = 3.1 * ds;
      lights.push({ p: new THREE.Vector3(TX + dx + Math.sin(a) * rr, dy + (0.72 + row * 0.25) * sy, TZ + Math.cos(a) * rr), c: C(['#ff7a8a', '#ffffff', '#fff1d0'][row], 0.55), s: row === 1 ? 0.5 : 0.36, w: 0 });
    }
  }""")
rep("""const a = Math.PI / 4 + k * Math.PI / 2, px = TX + Math.sin(a) * 3.25, pz = TZ + Math.cos(a) * 3.25;""",
"""const a = Math.PI / 4 + k * Math.PI / 2, px = TX + Math.sin(a) * 8.2, pz = TZ + Math.cos(a) * 8.2;""")
# keep the land around the three seats clear of towers
rep("const westGap = (x, z) => z < -70 && Math.abs(x) < 34;","const westGap = (x, z) => z < -70 && Math.abs(x) < 58;")
# stage 5 block
blk=open('stage5.js',encoding='utf-8').read()
rep("/* ---------- 天雨曼陀羅華 (falling flowers) and light motes ---------- */", blk+"\n/* ---------- 天雨曼陀羅華 (falling flowers) and light motes ---------- */")
rep("  updateStage3(t, dt);","  updateStage3(t, dt); updateStage5(t);")
rep("window.__pureLand = { birds,","window.__pureLand = { holy, birds,")
open(p,'w',encoding='utf-8').write(s)
print('ok')
