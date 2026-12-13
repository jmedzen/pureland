p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)

# ---- 1. the nine pools: the great pool where one is born is 上品上生; eight more of the same size, far apart.
# Only the three of the upper grade lie near the Buddha; the six of the middle and lower grades are scattered across the land.
rep("""const GRADE_ROWS = [-76.5, -56.5, -36.5];
const GRADE_POOLS = ['上品上生', '上品中生', '上品下生', '中品上生', '中品中生', '中品下生', '下品上生', '下品中生', '下品下生']
  .map((name, k) => ({ name, x: [0, -36, 36][k % 3], z: GRADE_ROWS[Math.floor(k / 3)], hx: 16, hz: 6.2 }));""",
"""const GRADE_AT = [[-78, -24], [78, -24], [-152, 64], [152, 64], [62, 178], [-222, 182], [222, 182], [-64, 276]];
const GRADE_POOLS = ['上品中生', '上品下生', '中品上生', '中品中生', '中品下生', '下品上生', '下品中生', '下品下生']
  .map((name, i) => ({ name, g: i + 1, x: GRADE_AT[i][0], z: GRADE_AT[i][1], hx: 24, hz: 24 }));
const nearGradePool = (x, z, m) => GRADE_POOLS.some(q => Math.abs(x - q.x) < q.hx + m && Math.abs(z - q.z) < q.hz + m);
// from the two other pools of the upper grade one looks straight to the Buddha
const toBuddha = (x, z, w) => GRADE_POOLS.slice(0, 2).some(q => { const ax = -q.x, az = -106 - q.z, L = ax * ax + az * az, t = Math.max(0, Math.min(1, ((x - q.x) * ax + (z - q.z) * az) / L)); return Math.hypot(x - q.x - ax * t, z - q.z - az * t) < w; });""")

# lotuses: the great pool keeps its own; the eight others get theirs
rep("""      const q = GRADE_POOLS[k], S = SZ[k], list = [{ x: q.x, z: q.z, S, main: true }];""",
"""      if (!k) return;
      const q = GRADE_POOLS[k - 1], S = SZ[k], list = [{ x: q.x, z: q.z, S: S * 1.35, main: true }];""")
rep("""        && list.every(o => Math.hypot(o.x - x, o.z - z) > (1.2 * o.S + r) * 0.96);""",
"""        && list.every(o => Math.hypot(o.x - x, o.z - z) > (1.55 * o.S + r) * 0.96);""")
rep("""      for (const [x, z] of cand) { const ss = s2 * (0.84 + 0.3 * rl()); if (free(x, z, 1.2 * ss)) list.push({ x, z, S: ss }); }""",
"""      for (const [x, z] of cand) { if (list.length >= 80) break; const ss = s2 * (0.84 + 0.3 * rl()); if (free(x, z, 1.2 * ss)) list.push({ x, z, S: ss }); }""")
rep("""  const nineSet = lotusSet(all.length, { mat: refPetalMat({ opacity: 0.74, depthWrite: true }),""",
"""  const nineSet = lotusSet(all.length, { mat: refPetalMat({ opacity: 0.46, depthWrite: false, glow: 1.3 }),""")
rep("""    const pool = GRADE_POOLS[k], o = all.find(a => a.k === k && a.main);""",
"""    if (!k) {   // the great pool, where one is born, is itself the pool of 上品上生
      const lab = labelSprite(gr.name + '蓮池', gr.sub); lab.position.set(0, 3.4, P + 2.6); lab.scale.multiplyScalar(1.25); scene.add(lab); S6.greatLab = lab; return;
    }
    const pool = GRADE_POOLS[k - 1], o = all.find(a => a.k === k && a.main);""")
rep("""    for (const n of nine) {
      const op = n.o.open;""",
"""    if (S6.greatLab) { const d = Math.hypot(player.x, player.z - (P + 7)) - (player.feet > 8 ? player.feet : 0); S6.greatLab.material.opacity = Math.max(0, Math.min(1, (46 - d) / 14)); }
    for (const n of nine) {
      const op = n.o.open;""")
rep("""GRADE_POOLS[n.k].hx + 3 && Math.abs(player.z - n.z) < GRADE_POOLS[n.k].hz + 3""",
"""GRADE_POOLS[n.k - 1].hx + 3 && Math.abs(player.z - n.z) < GRADE_POOLS[n.k - 1].hz + 3""")
# rails clear of the pools
rep("""(Math.abs(dx * R + tx * t) < 58 && dz * R + tz * t < -27 && dz * R + tz * t > -120)) { prev = null; continue; }""",
"""(Math.abs(dx * R + tx * t) < 58 && dz * R + tz * t < -27 && dz * R + tz * t > -120) || nearGradePool(dx * R + tx * t, dz * R + tz * t, 3) || toBuddha(dx * R + tx * t, dz * R + tz * t, 6)) { prev = null; continue; }""")

# ---- 2. trees: fewer and finer. Seven rows still (七重行樹), but twice as far apart along each row, every tree fully grown
rep("""  const DETAIL = LOW ? 1 : 2;                          // inner rows fully detailed, outer rows lighter
  const spacing = 10;
  const ts = []; for (let t = 7; t <= 110; t += spacing) ts.push(t, -t);""",
"""  const DETAIL = LOW ? 2 : 7;                          // every tree fully grown (LOW: the inner rows)
  const spacing = 20;
  const ts = []; for (let t = 10; t <= 110; t += spacing) ts.push(t, -t);""")
rep("""if (Z < -38 && Z > -118 && Math.abs(X) < 56) continue; }""",
"""if (Z < -38 && Z > -118 && Math.abs(X) < 56) continue; if (nearGradePool(X, Z, 7) || toBuddha(X, Z, 9)) continue; }""")
rep("""s: 1.35 + rnd() * 0.25, j:""", """s: 1.5 + rnd() * 0.3, j:""")
rep("""  const cardsOf = tr => tr.lvl === 0 ? (LOW ? 36 : 54) : tr.lvl === 1 ? 17 : 10;""",
"""  const cardsOf = tr => tr.lvl === 0 ? (LOW ? 40 : 64) : tr.lvl === 1 ? 17 : 10;""")
rep("""      const len = (0.95 + rnd() * 0.4) * tr.s * 0.86 * far;""",
"""      const len = (0.95 + rnd() * 0.4) * tr.s * 0.74 * far;""")
rep("""if (d > 12) continue;   // leave the paths open""", """if (d > 22) continue;   // leave the paths open""")

# ---- 3. halls: fewer, farther apart, clear of the pools
rep("""  const NEAR = LOW ? 24 : 40;""", """  const NEAR = LOW ? 12 : 20;""")
rep("""    if (spots.some(o => Math.hypot(o.x - x, o.z - z) < rr + (o.home !== undefined ? o.rr : 5.2 * o.s))) continue;""",
"""    if (nearGradePool(x, z, rr + 6)) continue;
    if (spots.some(o => Math.hypot(o.x - x, o.z - z) < rr + (o.home !== undefined ? o.rr : 5.2 * o.s) + 14)) continue;""")
rep("""  const FAR = LOW ? 34 : 64;""", """  const FAR = LOW ? 20 : 30;""")
rep("""    if (Math.abs(x) < 60 && z < 0) continue;
    if (i % 2)""", """    if (Math.abs(x) < 60 && z < 0) continue;
    if (nearGradePool(x, z, 30)) continue;
    if (i % 2)""")

open(p,'w',encoding='utf-8').write(s); print('ok')
