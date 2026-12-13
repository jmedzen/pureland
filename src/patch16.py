p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:100],n); s=s.replace(a,b)

# ---------- a larger 七寶池, and three pools for the three grades (上品・中品・下品) to its north ----------
rep("const P = 18;           // pool half-size","const P = 24;           // pool half-size\n// 九品往生: three pools of their own, one for each grade, north of the great pool\nconst GRADE_POOLS = [{ name: '上品', x: -15, z: -37, hx: 6, hz: 4.5 }, { name: '中品', x: 0, z: -37, hx: 6, hz: 4.5 }, { name: '下品', x: 15, z: -37, hx: 6, hz: 4.5 }];\nconst inGradePool = (x, z, m = 0) => GRADE_POOLS.some(q => Math.abs(x - q.x) < q.hx - m && Math.abs(z - q.z) < q.hz - m);")
rep("  outer.holes.push(hole);\n","  outer.holes.push(hole);\n  for (const q of GRADE_POOLS) { const h = new THREE.Path(); const zz = -q.z; h.moveTo(q.x - q.hx, zz - q.hz); h.lineTo(q.x - q.hx, zz + q.hz); h.lineTo(q.x + q.hx, zz + q.hz); h.lineTo(q.x + q.hx, zz - q.hz); h.lineTo(q.x - q.hx, zz - q.hz);   /* the shape's y becomes -z once laid flat */ outer.holes.push(h); }\n")
rep("""  scene.add(new THREE.Mesh(g, m));
}

/* ---------- pool walls""","""  scene.add(new THREE.Mesh(g, m));
  for (const q of GRADE_POOLS) { const gg = new THREE.PlaneGeometry(q.hx * 2, q.hz * 2, 1, 1); gg.rotateX(-Math.PI / 2); gg.translate(q.x, FLOOR_Y, q.z); scene.add(new THREE.Mesh(gg, m)); }
}

/* ---------- pool walls""")
rep("""    r.position.set(Math.sin(a) * (P + 0.3), 0.07, Math.cos(a) * (P + 0.3)); r.rotation.y = a;
    scene.add(r);
  }
""","""    r.position.set(Math.sin(a) * (P + 0.3), 0.07, Math.cos(a) * (P + 0.3)); r.rotation.y = a;
    scene.add(r);
  }
  for (const q of GRADE_POOLS) for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, along = i % 2 ? q.hz : q.hx, across = i % 2 ? q.hx : q.hz;
    const w = new THREE.Mesh(new THREE.PlaneGeometry(along * 2, h), wallMat);
    w.position.set(q.x + Math.sin(a) * across, FLOOR_Y / 2, q.z + Math.cos(a) * across); w.rotation.y = a + Math.PI; scene.add(w);
    const r = new THREE.Mesh(new THREE.BoxGeometry(along * 2 + 1.2, 0.14, 0.6), rimMat);
    r.position.set(q.x + Math.sin(a) * (across + 0.3), 0.07, q.z + Math.cos(a) * (across + 0.3)); r.rotation.y = a; scene.add(r);
  }
""")
i=s.index("const water = new THREE.Mesh(new THREE.PlaneGeometry(P * 2, P * 2, 1, 1)")
j=s.index("scene.add(water);", i)
s=s[:j]+"scene.add(water);\nfor (const q of GRADE_POOLS) scene.add(new THREE.Mesh(new THREE.PlaneGeometry(q.hx * 2, q.hz * 2, 1, 1).rotateX(-Math.PI / 2).translate(q.x, WATER_Y, q.z), water.material));"+s[j+len("scene.add(water);"):]
rep("  const inPool = Math.abs(player.x) < P - 0.3 && Math.abs(player.z) < P - 0.3;\n  const groundY","  const inPool = Math.abs(player.x) < P - 0.3 && Math.abs(player.z) < P - 0.3 || inGradePool(player.x, player.z, 0.3);\n  const groundY")
# more blossoms for the wider water
rep("""    extra.forEach(([x, z], i) => addLotus(x, z, (i + 1) % 4, 0.85));
  }""","""    extra.forEach(([x, z], i) => addLotus(x, z, (i + 1) % 4, 0.85));
  }
  const outer = LOW ? 8 : 14;
  for (let i = 0; i < outer; i++) {
    const a = (i + 0.5) / outer * Math.PI * 2 + 0.13, r = 18.2 + (i % 3) * 1.1, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x - 3, z - 13.6) < 5.5 || Math.min(Math.abs(x), Math.abs(z)) < 4.5) continue;   // clear of the birth lotus and the four stairways
    addLotus(x, z, (i + 2) % 4, 0.9 + (i % 2) * 0.12);
  }""")
rep("Math.hypot(x, z - 23.5) < 3.0) return ['ground'];","Math.hypot(x, z - P - 5.5) < 3.0) return ['ground'];")

# ---------- the seven rows of trees move outward to make room for the pools ----------
rep("const TREE_ROWS = [27, 37, 47, 57, 67, 77, 87];      // 七重行樹: seven rows, ten paces apart","const TREE_ROWS = [48, 58, 68, 78, 88, 98, 108];      // 七重行樹: seven rows, ten paces apart, round the pools")
rep("for (let t = 7; t <= 90; t += spacing)","for (let t = 7; t <= 110; t += spacing)")
rep("const x = (rnd() * 2 - 1) * 136, z = (rnd() * 2 - 1) * 136, d","const x = (rnd() * 2 - 1) * 160, z = (rnd() * 2 - 1) * 160, d")
rep("if (d < 96 || Math.min","if (d < 118 || Math.min")
rep("Math.max(Math.abs(x), Math.abs(z)) > 92 || player.feet > 16","Math.max(Math.abs(x), Math.abs(z)) > 112 || player.feet > 16")
rep("  if (sqd > 93) return [Math.floor(","  if (sqd > 113) return [Math.floor(")
rep("player.x = Math.max(-130, Math.min(130, player.x)); player.z = Math.max(-130, Math.min(130, player.z));","player.x = Math.max(-150, Math.min(150, player.x)); player.z = Math.max(-150, Math.min(150, player.z));")

# ---------- trees: finer twigs; leaves gathered into soft, layered crowns ----------
rep("  const segs = [], tips = [];\n","  const segs = [], tips = [], groups = []; let gid = 0;\n")
rep("const s = tr.s, maxDepth = tr.lvl === 0 ? (LOW ? 3 : 4) : tr.lvl === 1 ? 3 : 2;","const s = tr.s, maxDepth = tr.lvl === 0 ? (LOW ? 4 : 5) : tr.lvl === 1 ? (LOW ? 3 : 4) : 3;")
rep("len: 2.7 * s, r: 0.2 * s, depth: 0 }];","len: 2.7 * s, r: 0.2 * s, depth: 0, g: -1 }];")
rep("if (b.depth === 0) stack.push({ p: end, d: bend(b.d, 0.08, rnd() * 6.28), len: b.len * 0.6, r: b.r * 0.62, depth: 2 });","if (b.depth === 0) stack.push({ p: end, d: bend(b.d, 0.08, rnd() * 6.28), len: b.len * 0.6, r: b.r * 0.62, depth: 2, g: gid++ });")
rep("r: b.r * 0.6, depth: b.depth + 1 });","r: b.r * 0.6, depth: b.depth + 1, g: b.depth + 1 === 2 ? gid++ : b.g });")
rep("} else tips.push({ p: end, d: b.d, tree: tr });","} else tips.push({ p: end, d: b.d, tree: tr, g: b.g });")
rep("    tr.c = c; tr.rad = rad + 1.0; tr.cy = c.y;\n","""    tr.c = c; tr.rad = rad + 1.0; tr.cy = c.y;
    // each bough gathers its twigs into one crown of leaves
    const gm = new Map();
    for (let i = tr.tip0; i < tr.tip1; i++) { const tp = tips[i]; let G = gm.get(tp.g); if (!G) { G = { c: new THREE.Vector3(), n: 0, pts: [], tree: tr }; gm.set(tp.g, G); } G.c.add(tp.p); G.n++; G.pts.push(tp.p); }
    gm.forEach(G => { G.c.divideScalar(G.n); let r = 0; for (const pp of G.pts) r = Math.max(r, pp.distanceTo(G.c)); G.r = Math.max(r * 0.8 + 0.5 * s, 0.85 * s); G.c.y += 0.25 * s; delete G.pts; groups.push(G); });
""")
rep("const lptOf = tr => tr.lvl === 0 ? (LOW ? 8 : 15) : tr.lvl === 1 ? 9 : 5;\n  const leafCount = tips.reduce((n, tp) => n + lptOf(tp.tree), 0);",
    "const lptOf = tr => tr.lvl === 0 ? (LOW ? 34 : 62) : tr.lvl === 1 ? (LOW ? 20 : 34) : 14;\n  const leafCount = groups.reduce((n, G) => n + lptOf(G.tree), 0);")
rep("""  tips.forEach(tp => {
    const tr = tp.tree;
    const LPT = lptOf(tr), big = tr.lvl ? 1.35 : 1;
    for (let k = 0; k < LPT; k++) {
      const r = rnd();
      const pick = r < 0.5 ? LEAF_PAIRS[tr.j] : r < 0.88 ? LEAF_PAIRS[Math.floor(rnd() * 4)] : ACCENTS[Math.floor(rnd() * 2)];
      cA.set(pick.c); cB.set(pick.g);
      p.copy(tp.p).add(tmp.set(rnd() - 0.5, rnd() * 0.9 - 0.35, rnd() - 0.5).multiplyScalar(2.0 * tr.s));
      const out = tmp.copy(p).sub(tr.c).normalize(); out.y = out.y * 0.6 + 0.35; out.normalize();
      q.setFromUnitVectors(UP, out); q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, rnd() * 6.28));
      const sz = (0.3 + rnd() * 0.2) * tr.s * big; sc.set(sz * 0.6, sz, sz * 0.6);""","""  const dirs = new THREE.Vector3();
  groups.forEach(G => {
    const tr = G.tree;
    const LPT = lptOf(tr), big = tr.lvl ? 1.3 : 1;
    for (let k = 0; k < LPT; k++) {
      const r = rnd();
      const pick = r < 0.55 ? LEAF_PAIRS[tr.j] : r < 0.9 ? LEAF_PAIRS[Math.floor(rnd() * 4)] : ACCENTS[Math.floor(rnd() * 2)];
      cA.set(pick.c); cB.set(pick.g);
      // leaves lie like scales over the crown's surface, thickest on top, overlapping one another (葉葉相次)
      const u = rnd() * 2 - 1, ph = rnd() * 6.2832, ss = Math.sqrt(1 - u * u);
      dirs.set(ss * Math.cos(ph), u * 0.75 + 0.25, ss * Math.sin(ph)).normalize();
      p.copy(G.c).addScaledVector(dirs, G.r * (0.7 + rnd() * 0.32)); p.y -= (1 - dirs.y) * 0.12 * G.r;
      const out = tmp.copy(dirs); out.y = out.y * 0.7 + 0.32; out.normalize();
      q.setFromUnitVectors(UP, out); q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, rnd() * 6.28));
      const sz = (0.27 + rnd() * 0.15) * tr.s * big; sc.set(sz * 0.62, sz, sz * 0.62);""")
rep("  leaves.renderOrder = 1;\n","""  leaves.renderOrder = 1;
  // the crown's body: a soft translucent glow inside each cluster of leaves, so the tree reads as full rather than scattered
  const puffMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: VS_COMMON,
    fragmentShader: FS_HEAD + /* glsl */`
      void main(){
        vec3 n = normalize(vN);
        float f = pow(1.0 - abs(dot(n, normalize(vViewDir))), 1.3);
        vec3 col = vCol * (0.78 + 0.3 * max(n.y, 0.0)) + vec3(1.0, 0.96, 0.86) * 0.12;
        gl_FragColor = vec4(applyFog(col), (1.0 - f) * 0.68);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.FrontSide,
  });
  const puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, LOW ? 1 : 2), puffMat, groups.length);
  groups.forEach((G, i) => {
    m.compose(G.c, q.identity(), sc.set(G.r * 0.9, G.r * 0.7, G.r * 0.9)); puffs.setMatrixAt(i, m);
    puffs.setColorAt(i, cA.set(LEAF_PAIRS[G.tree.j].c).lerp(cB.set('#fff6ea'), 0.45));
  });
  puffs.renderOrder = 0; scene.add(puffs);
""")
# blossoms and fruits sit on the crowns
rep("const bptOf = tr => tr.lvl === 0 ? (LOW ? 1 : 2) : tr.lvl === 1 ? 1 : 0;\n  const nBlossom = tips.reduce((n, tp) => n + bptOf(tp.tree), 0);",
    "const bptOf = tr => tr.lvl === 0 ? (LOW ? 3 : 5) : tr.lvl === 1 ? 2 : 1;\n  const nBlossom = groups.reduce((n, G) => n + bptOf(G.tree), 0);")
rep("""  tips.forEach((tp, ti) => {
    const tr = tp.tree;
    for (let k = 0, BPT = bptOf(tr); k < BPT; k++) {
      p.copy(tp.p).add(tmp.set(rnd() - 0.5, rnd() * 0.6, rnd() - 0.5).multiplyScalar(1.4 * tr.s));""","""  groups.forEach((G, ti) => {
    const tr = G.tree;
    for (let k = 0, BPT = bptOf(tr); k < BPT; k++) {
      const u = rnd() * 1.4 - 0.4, ph = rnd() * 6.2832, ss = Math.sqrt(Math.max(0, 1 - u * u));
      p.copy(G.c).add(tmp.set(ss * Math.cos(ph), u, ss * Math.sin(ph)).multiplyScalar(G.r * 0.95));""")
open(p,'w',encoding='utf-8').write(s); print('patch16 ok')
