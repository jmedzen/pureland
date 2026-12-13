p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)

# 1. nine great pools, the higher the grade the nearer the Buddha: three rows of three
a = s.index("// 九品往生: three pools of their own")
b = s.index("const inGradePool")
rep(s[a:b], """// 九品往生: nine great pools of their own. The higher the grade, the nearer the Buddha:
// 上品 in the row before the 光明臺, 中品 behind it, 下品 nearest the great pool; in each row 上生 in the middle.
const GRADE_ROWS = [-76.5, -56.5, -36.5];
const GRADE_POOLS = ['上品上生', '上品中生', '上品下生', '中品上生', '中品中生', '中品下生', '下品上生', '下品中生', '下品下生']
  .map((name, k) => ({ name, x: [0, -36, 36][k % 3], z: GRADE_ROWS[Math.floor(k / 3)], hx: 16, hz: 6.2 }));
""")

# 2. each of the nine is a pool of the seven jewels: 四邊階道, 欄楯, a bank of jewels, 寶幢 at the corners
mark = "/* ---------- 第二階段：七重欄楯、七重羅網（與七重行樹同繞）、光明臺、眾鳥 ---------- */"
rep(mark, r"""/* ---------- 九品七寶池: 四邊階道（金銀琉璃頗梨）、欄楯、七寶池岸、四角寶幢 ---------- */
{
  const SI = ['#ffbc3a', '#d9e3f8', '#3f7fff', '#9fe6ff'];
  const BANK = ['#ffc24a', '#e4ecff', '#4f8dff', '#a8ecff', '#ff8fa8', '#c79bff', '#5fe6bc'];   // 金、銀、琉璃、頗梨、赤珠、碼碯、綠玉
  const box = new THREE.BoxGeometry(1, 1, 1);
  const N = 5, W = 5.2;
  const m = new THREE.Matrix4(), qq = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const steps = new THREE.InstancedMesh(box, glowMat({ color: '#ffffff', opacity: 0.74, rim: 1.3, core: 0.75 }), GRADE_POOLS.length * 4 * N);
  const posts = [], rails = [], tiles = [], lamps = [];
  let si = 0;
  GRADE_POOLS.forEach((q, qi) => {
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, dx = Math.sin(a), dz = Math.cos(a), tx = Math.cos(a), tz = -Math.sin(a);
      const across = i % 2 ? q.hx : q.hz, along = i % 2 ? q.hz : q.hx;
      for (let k = 0; k < N; k++) {
        const top = -(k + 1) * 0.2, h = top - FLOOR_Y, d = 0.55, dist = across - (k + 0.5) * d;
        p3.set(q.x + dx * dist, FLOOR_Y + h / 2, q.z + dz * dist); qq.setFromAxisAngle(UP, a); s3.set(W, h, d);
        m.compose(p3, qq, s3); steps.setMatrixAt(si, m); steps.setColorAt(si, C(STEP_SIDES[i].color, STEP_SIDES[i].k)); si++;
      }
      // 欄楯: posts of the four jewels, open where the steps come up
      const off = across + 0.75, L = along + 0.75, n = Math.round(L * 2 / 1.7);
      let prev = null;
      for (let j = 0; j <= n; j++) {
        const t = -L + j * (2 * L / n);
        if (Math.abs(t) < W / 2 + 0.5) { prev = null; continue; }
        const pt = { x: q.x + dx * off + tx * t, z: q.z + dz * off + tz * t, c: SI[(j + i) & 3] };
        posts.push(pt); if (prev) rails.push([prev, pt]); prev = pt;
      }
      // 七寶池岸: a bank paved with the seven jewels, framed in gold
      const b0 = across + 1.15, nb = Math.round((along + 2.5) * 2 / 1.6);
      for (let j = 0; j < nb; j++) {
        const t = -(along + 2.5) + (j + 0.5) * (2 * (along + 2.5) / nb);
        tiles.push({ x: q.x + dx * (b0 + 0.6) + tx * t, z: q.z + dz * (b0 + 0.6) + tz * t, a, w: 2 * (along + 2.5) / nb - 0.12, d: 1.04, c: BANK[(j + qi + i * 3) % 7] });
      }
      tiles.push({ x: q.x + dx * (b0 + 1.22), z: q.z + dz * (b0 + 1.22), a, w: 2 * (along + 2.7), d: 0.22, c: '#ffd27a', gold: 1 });
      tiles.push({ x: q.x + dx * (b0 - 0.08), z: q.z + dz * (b0 - 0.08), a, w: 2 * (along + 1.3), d: 0.16, c: '#ffd27a', gold: 1 });
    }
    // 寶幢 at the four corners, each crowned with a lamp of light
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lamps.push({ x: q.x + sx * (q.hx + 1.75), z: q.z + sz * (q.hz + 1.75), c: BANK[(qi + sx + 2 * sz + 7) % 7] });
  });
  steps.instanceColor.needsUpdate = true; scene.add(steps);
  const postG = new THREE.CylinderGeometry(0.075, 0.095, 1.05, 8); postG.translate(0, 0.525, 0);
  const pm = new THREE.InstancedMesh(postG, glowMat({ opacity: 0.85, rim: 1.2, core: 0.8 }), posts.length);
  posts.forEach((pt, i) => { m.makeTranslation(pt.x, 0, pt.z); pm.setMatrixAt(i, m); pm.setColorAt(i, C(pt.c, 1)); });
  const railG = new THREE.CylinderGeometry(0.038, 0.038, 1, 6); railG.rotateZ(Math.PI / 2);
  const rm = new THREE.InstancedMesh(railG, glowMat({ color: '#ffc65a', k: 1.05, opacity: 0.72, rim: 1.2, core: 0.7 }), rails.length * 3);
  let k = 0;
  for (const [A, B] of rails) {
    const len = Math.hypot(B.x - A.x, B.z - A.z), ang = Math.atan2(-(B.z - A.z), B.x - A.x);
    for (const y of [0.35, 0.68, 1.0]) { qq.setFromAxisAngle(UP, ang); s3.set(len, y === 1.0 ? 1.5 : 1, y === 1.0 ? 1.5 : 1); p3.set((A.x + B.x) / 2, y, (A.z + B.z) / 2); m.compose(p3, qq, s3); rm.setMatrixAt(k++, m); }
  }
  const tm = new THREE.InstancedMesh(box, glowMat({ opacity: 0.62, rim: 1.1, core: 0.7 }), tiles.length);
  tiles.forEach((t, i) => { qq.setFromAxisAngle(UP, t.a); s3.set(t.w, t.gold ? 0.09 : 0.06, t.d); p3.set(t.x, t.gold ? 0.045 : 0.03, t.z); m.compose(p3, qq, s3); tm.setMatrixAt(i, m); tm.setColorAt(i, C(t.c, t.gold ? 1.15 : 0.95)); });
  // the banner-poles: eight-sided shafts of jewel, a lotus cup and a light on top
  const shaftG = new THREE.CylinderGeometry(0.2, 0.26, 3.4, 8); shaftG.translate(0, 1.7, 0);
  const cupG = new THREE.LatheGeometry([[0.05, 0], [0.32, 0.06], [0.5, 0.26], [0.56, 0.42], [0.5, 0.44]].map(([x, y]) => new THREE.Vector2(x, y)), 16); cupG.translate(0, 3.38, 0);
  const sm = new THREE.InstancedMesh(shaftG, glowMat({ opacity: 0.66, rim: 1.4, core: 0.7 }), lamps.length);
  const cm = new THREE.InstancedMesh(cupG, glowMat({ color: '#ffd27a', k: 1.15, opacity: 0.8, rim: 1.1, core: 0.8 }), lamps.length);
  lamps.forEach((l, i) => { m.makeTranslation(l.x, 0, l.z); sm.setMatrixAt(i, m); sm.setColorAt(i, C(l.c, 1)); cm.setMatrixAt(i, m); });
  for (const x of [pm, rm, tm, sm, cm]) x.frustumCulled = false;
  scene.add(pm, rm, tm, sm, cm);
  scene.add(glowPoints([
    ...posts.map((pt, i) => ({ p: new THREE.Vector3(pt.x, 1.14, pt.z), c: C(SI[(i + 2) & 3], 0.6), s: 0.36 })),
    ...lamps.map(l => ({ p: new THREE.Vector3(l.x, 3.95, l.z), c: C('#fff2c8', 1.1), s: 2.6 })),
  ], { size: 1, twinkle: 0.2 }));
}

""" + mark)

# 3. the 七重欄楯 rings leave the court before the Buddha open: the nine pools have their own
rep("if (Math.abs(t) < 3.5 || nearThrone(dx * R + tx * t, dz * R + tz * t)) { prev = null; continue; }",
    "if (Math.abs(t) < 3.5 || nearThrone(dx * R + tx * t, dz * R + tz * t) || (Math.abs(dx * R + tx * t) < 58 && dz * R + tz * t < -27 && dz * R + tz * t > -120)) { prev = null; continue; }")

# 4. the lotuses of the nine pools: many great flowers in each; the higher the grade, the larger and brighter,
#    and the sooner they open. In the lower pools most flowers are still closed at any moment.
a = s.index("  const nine = [];\n  const ringGeo")
b = s.index("  function setLotus(meshes, idx, base, o, spin = 0, scale = 1) {")
rep(s[a:b], r"""  const nine = [], all = [];
  const ringGeo = RINGS.map(r => petalGeometry(r.L, r.W, r.curl));
  const SZ = [2.9, 2.75, 2.6, 2.4, 2.28, 2.16, 2.0, 1.9, 1.8], GLK = [1.0, 0.9, 0.82, 0.68, 0.6, 0.54, 0.44, 0.38, 0.32];
  {
    let sd = 4242; const rl = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    GRADES.forEach((gr, k) => {
      const q = GRADE_POOLS[k], S = SZ[k], list = [{ x: q.x, z: q.z, S, main: true }];
      const s2 = S * (k < 3 ? 0.7 : 0.76);
      const free = (x, z, r) => Math.abs(x - q.x) < q.hx - r * 0.82 && Math.abs(z - q.z) < q.hz - r * 0.82
        && !(Math.abs(x - q.x) < 3.2 + r * 0.6 && Math.abs(z - q.z) > q.hz - 2.9 - r * 0.7)
        && !(Math.abs(z - q.z) < 3.2 + r * 0.6 && Math.abs(x - q.x) > q.hx - 2.9 - r * 0.7)
        && list.every(o => Math.hypot(o.x - x, o.z - z) > (1.2 * o.S + r) * 0.96);
      const cand = [];
      for (let x = -q.hx; x <= q.hx; x += 0.8) for (let z = -q.hz; z <= q.hz; z += 0.8) cand.push([q.x + x + (rl() - 0.5) * 0.6, q.z + z + (rl() - 0.5) * 0.6, rl()]);
      cand.sort((a, b) => a[2] - b[2]);
      for (const [x, z] of cand) { const ss = s2 * (0.84 + 0.3 * rl()); if (free(x, z, 1.2 * ss)) list.push({ x, z, S: ss }); }
      list.forEach((o, i) => all.push({ ...o, k, wait: gr.wait, ph: o.main ? 0 : rl() * CYCLE, open: gr.wait ? 0 : 1, last: -1, rot: rl() * 6.28 }));
    });
  }
  const nineSet = lotusSet(all.length, { mat: refPetalMat({ opacity: 0.74, depthWrite: true }), tips: (li, r) => { const g = GRADES[all[li].k]; return r.ri % 2 ? g.c : g.l === '#ffffff' ? '#f4e6dc' : g.c; } });
  const padI = new THREE.InstancedMesh(padGeo, padMat, all.length), podI = new THREE.InstancedMesh(REF_POD.pod, refPodMat, all.length), seedI = new THREE.InstancedMesh(REF_POD.seeds, refSeedMat, all.length);
  all.forEach((o, i) => {
    o.base = new THREE.Matrix4().compose(V(o.x, WATER_Y + 0.05, o.z), q.setFromAxisAngle(up, o.rot), sc.set(o.S, o.S, o.S));
    padI.setMatrixAt(i, new THREE.Matrix4().compose(V(o.x, WATER_Y, o.z), q.setFromAxisAngle(up, o.rot + 2), sc.setScalar(1.15 * o.S)));
    const pm = new THREE.Matrix4().compose(V(o.x, WATER_Y + 0.05, o.z), q.setFromAxisAngle(up, o.rot), sc.setScalar(o.S * 0.92));
    podI.setMatrixAt(i, pm); seedI.setMatrixAt(i, pm);
  });
  for (const m of [padI, podI, seedI]) { m.renderOrder = 2; m.frustumCulled = false; scene.add(m); }
  // the light of each flower, brighter for the higher grades
  scene.add(glowPoints(all.map(o => ({ p: V(o.x, WATER_Y + 0.9 * o.S, o.z), c: C(GRADES[o.k].l, 0.35 + 0.75 * GLK[o.k]), s: 3.2 * o.S * (0.6 + 0.6 * GLK[o.k]) })), { size: 1, twinkle: 0.15 }));
  GRADES.forEach((gr, k) => {
    const pool = GRADE_POOLS[k], o = all.find(a => a.k === k && a.main);
    const x = pool.x, z = pool.z, S = o.S;
    const soul = glowSprite(gr.l, 1.1, 2.6, 0.5); soul.position.set(x, WATER_Y + 0.85, z); scene.add(soul);   // the one born within, a small light
    const glow = glowSprite(gr.l, 1.0, 5.5 + 4 * GLK[k], 0.0); glow.position.set(x, WATER_Y + 1.2, z); scene.add(glow);
    const lab = labelSprite(gr.name + '蓮池', gr.sub); lab.position.set(x, 3.4, z + pool.hz + 2.2); lab.scale.multiplyScalar(1.25); scene.add(lab);
    nine.push({ ...gr, k, x, z, S, soul, glow, lab, o });
  });
""")

rep("""    const u = t % CYCLE;
    for (const n of nine) {
      let target;
      if (!n.wait) target = 1;
      else if (u < 3) target = n.open > 0.5 ? 1 - ease(u / 3) : 0;
      else target = ease((u - 3 - n.wait) / 3.5);
      n.open += (target - n.open) * Math.min(1, dt * 3);
      nineSet.set(n.k, n.base, n.open, Math.sin(t * 0.2 + n.k) * 0.04);
      n.soul.material.opacity = 0.35 + 0.45 * n.open;
      n.glow.material.opacity = 0.32 * n.open;
      const d = Math.hypot(player.x - n.x, player.z - n.z);
      n.lab.material.opacity = Math.max(0, Math.min(1, (30 - d) / 10)) * (0.6 + 0.4 * n.open);
    }""", """    S6.fr = (S6.fr || 0) + 1;
    all.forEach((n, i) => {
      const u = (t + n.ph) % CYCLE;
      let target;
      if (!n.wait) target = 1;
      else if (u < 3) target = n.open > 0.5 ? 1 - ease(u / 3) : 0;
      else target = ease((u - 3 - n.wait) / 3.5);
      n.open += (target - n.open) * Math.min(1, dt * 3);
      if (n.main || Math.abs(n.open - n.last) > 0.004 || (S6.fr + i) % 12 === 0) { n.last = n.open; nineSet.set(i, n.base, n.open, Math.sin(t * 0.2 + i) * 0.04); }
    });
    for (const n of nine) {
      const op = n.o.open;
      n.soul.material.opacity = 0.35 + 0.45 * op;
      n.glow.material.opacity = 0.32 * op;
      const d = Math.hypot(player.x - n.x, player.z - (n.z + 7)) - (player.feet > 8 ? player.feet : 0);
      n.lab.material.opacity = Math.max(0, Math.min(1, (46 - d) / 14));
    }""")

rep("for (const n of nine) if (Math.hypot(player.x - n.x, player.z - n.z) < 2.6 && player.feet < 6)",
    "for (const n of nine) if (Math.abs(player.x - n.x) < GRADE_POOLS[n.k].hx + 3 && Math.abs(player.z - n.z) < GRADE_POOLS[n.k].hz + 3 && player.feet < 6)")

open(p,'w',encoding='utf-8').write(s)
print('ok')
