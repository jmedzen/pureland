import sys, re
src = open(sys.argv[1], encoding='utf-8').read()
def rep(old, new, count=1):
    global src
    n = src.count(old)
    assert n == count, (n, old[:90])
    src = src.replace(old, new)
def span(start, end, new):
    global src
    i = src.index(start); j = src.index(end, i)
    assert src.count(start) == 1, start[:60]
    src = src[:i] + new + src[j:]

# ---------- 寶樹: a 琉璃 trunk, leaves of gold, silver or seven-coloured 琉璃, boughs by one clear radial rule ----------
span("  trees.forEach(tr => {\n    const s = tr.s, maxDepth", "    tr.tip1 = tips.length;\n", r"""  // 寶樹 (無量壽經): 或有金樹銀葉華果，或有銀樹金葉華果，或琉璃樹頗梨為葉華果亦然…或有寶樹，紫金為本，白銀為莖，琉璃為枝…行行相值，莖莖相望，枝枝相準，葉葉相向。
  // The trees of that land do not grow as the trees of this world: each is laid out by one clear rule, like a jewel cut to a pattern.
  // A straight crystal trunk; a whorl of six boughs, a second whorl of six turned half a step above it, and a crown of four on the leader;
  // every bough ends in a fan of three that repeats the same rule, so from any side the tree reads as one ordered figure.
  const TRUNK_JEWELS = [
    { name: '綠琉璃', c: '#27d49c' }, { name: '黃琉璃', c: '#ffbe2e' }, { name: '赤琉璃', c: '#ff5470' },
    { name: '碧琉璃', c: '#3a86ff' }, { name: '紫琉璃', c: '#b46cff' }, { name: '青琉璃', c: '#2fd0f0' },
  ];
  const LEAF_KINDS = [{ name: '黃金', c: '#ffc23c', g: '#fff1b0' }, { name: '白銀', c: '#e4ecfb', g: '#b8d4ff' }, { name: '七寶琉璃', c: null, g: '#ffffff' }];
  const RAINBOW = ['#ff6c8c', '#ffae42', '#ffe25c', '#43e0a0', '#4aa8ff', '#b88cff'];
  window.__TREEKIT = { TRUNK_JEWELS, LEAF_KINDS, RAINBOW };
  trees.forEach(tr => {
    const s = tr.s, deep = tr.lvl === 0 ? (LOW ? 2 : 3) : tr.lvl === 1 ? 2 : 1;   // how many times the fan of three repeats
    // 各各異色: each tree its own pairing of trunk and leaf, the rows still answering one another
    const ti = tr.bodhi ? 4 : (tr.j + 2 * (tr.row % 7) + tr.side) % 6;
    let lk = tr.bodhi ? 2 : (tr.j + tr.row + tr.side) % 3;
    if (ti === 1 && lk === 0) lk = 1;   // gold leaves on a yellow trunk would lose each other
    tr.trunkC = TRUNK_JEWELS[ti]; tr.leafK = lk;
    tr.combo = tr.trunkC.name + '為本，' + LEAF_KINDS[lk].name + '為葉';
    tr.tip0 = tips.length;
    const rot0 = tr.j * 0.37 + tr.side * 0.52 + tr.row * 0.19;   // each tree turned its own way; the rule is the same
    const H = 2.7 * s, r0 = 0.16 * s, base = v(tr.x, 0, tr.z), top = v(tr.x, H, tr.z);
    segs.push({ a: base, d: UP.clone(), r: r0, len: H * 0.5, depth: 0, tr }, { a: v(tr.x, H * 0.5, tr.z), d: UP.clone(), r: r0 * 0.775, len: H * 0.5, depth: 0, half: 1, tr });
    tr.tA = base.clone(); tr.tMid = v(tr.x, H * 0.5, tr.z); tr.tEnd = top.clone(); tr.tR = r0;
    const bough = (from, d, len, r, depth, g, slot) => {
      const mid = from.clone().addScaledVector(d, len * 0.5), end = from.clone().addScaledVector(d, len);
      segs.push({ a: from, d, r, len: len * 0.5, depth, tr }, { a: mid, d, r: r * 0.775, len: len * 0.5, depth, half: 1, tr });
      if (depth < deep) {
        // the fan of three: one straight on, two turned out to either side in the bough's own level plane, each lifting a little
        const side = new THREE.Vector3().crossVectors(d, UP); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize();
        const nrm = new THREE.Vector3().crossVectors(side, d).normalize();
        for (const k of [-1, 0, 1]) {
          const dd = d.clone().applyAxisAngle(nrm, k * 0.56); dd.y += 0.16; dd.normalize();
          bough(end.clone(), dd, len * 0.62, r * 0.6, depth + 1, g, slot);
        }
      } else tips.push({ p: end, d, tree: tr, g, slot });
    };
    const whorl = (at, n, elev, az0, len, r, slot0) => {
      for (let k = 0; k < n; k++) { const az = az0 + k / n * Math.PI * 2;
        bough(at.clone(), v(Math.cos(elev) * Math.cos(az), Math.sin(elev), Math.cos(elev) * Math.sin(az)), len, r, 1, gid++, slot0 + k); }
    };
    whorl(v(tr.x, H * 0.62, tr.z), 6, 0.4, rot0, 2.25 * s, r0 * 0.4, 0);
    whorl(top, 6, 0.8, rot0 + Math.PI / 6, 1.8 * s, r0 * 0.36, 0);
    // the leader rises straight on and opens in a crown of four, crowned by one bud of leaves
    const lt = top.clone().addScaledVector(UP, 1.25 * s);
    segs.push({ a: top, d: UP.clone(), r: r0 * 0.6, len: 0.625 * s, depth: 1, tr }, { a: v(tr.x, H + 0.625 * s, tr.z), d: UP.clone(), r: r0 * 0.6 * 0.775, len: 0.625 * s, depth: 1, half: 1, tr });
    whorl(lt, 4, 1.0, rot0 + Math.PI / 4, 1.25 * s, r0 * 0.28, 0);
    tips.push({ p: lt.clone().addScaledVector(UP, 0.35 * s), d: UP.clone(), tree: tr, g: gid++, slot: 0 });
""")
rep("let G = gm.get(tp.g); if (!G) { G = { c: new THREE.Vector3(), n: 0, pts: [], tree: tr }; ",
    "let G = gm.get(tp.g); if (!G) { G = { c: new THREE.Vector3(), n: 0, pts: [], tree: tr, slot: tp.slot || 0 }; ")
# crystal rods: six faces to a bough, eight to the trunk, and the flared foot an octagon
rep("const branchG = new THREE.CylinderGeometry(0.775, 1, 1, LOW ? 6 : 10, 1, true);", "const branchG = new THREE.CylinderGeometry(0.775, 1, 1, 6, 1, true);")
rep("const RY = LOW ? 6 : 18, RA = LOW ? 20 : 48, pos = [], uv = [], idx = [];", "const RY = 2, RA = 8, pos = [], uv = [], idx = [];")
rep("const lobe = Math.pow(0.5 + 0.5 * Math.cos(th * 5 + 0.4 * Math.sin(th * 3) - TW * v), 1.6);", "const lobe = 0.5;")
rep("const fine = Math.cos(th * 15 - TW * 3 * v + Math.sin(v * 6.0 + th * 2) * 0.6);", "const fine = 0.0;")
rep("const RY = LOW ? 8 : 14, RA = LOW ? 20 : 44, pos = [], uv = [], idx = [];", "const RY = LOW ? 6 : 10, RA = 8, pos = [], uv = [], idx = [];")
rep("const th = j / RA * Math.PI * 2, bump = Math.pow(0.5 + 0.5 * Math.cos(th * 5 + 0.4 * Math.sin(th * 3)), 1.8);", "const th = j / RA * Math.PI * 2, bump = 0.0;")
# the crystal shader, for trunk and boughs alike
i = src.index("      void main(){\n        vec3 n0 = normalize(vN), V = normalize(vViewDir);\n        // 紫金為本")
j = src.index("    transparent: true, depthWrite: true, side: THREE.FrontSide,\n  });\n  const branches", i)
src = src[:i] + r"""      void main(){
        // 琉璃: a cut crystal of one jewel colour. Each flat face of the rod shows as its own plane of light; through the middle
        // of the rod one looks through more of the stone and sees its colour deeper, toward the edges it thins to a clear bright glass
        vec3 V = normalize(vViewDir), n0 = normalize(vN);
        vec3 nf = normalize(cross(dFdx(vWPos), dFdy(vWPos))); if (dot(nf, V) < 0.0) nf = -nf;
        float near = 1.0 - smoothstep(30.0, 70.0, vDepth);
        vec3 n = normalize(mix(n0, nf, 0.8 * near));
        vec3 base = uColor * vCol;
        float ndv = clamp(dot(n, V), 0.0, 1.0), f = pow(1.0 - ndv, 2.0);
        vec3 Lk = normalize(vec3(0.3, 0.8, 0.5));
        float dif = 0.6 + 0.4 * dot(n, Lk);
        float y = vWPos.y, a = vUv.x * 6.2832;
        // light lives inside the stone: soft bright bands rise slowly up through it
        float flow = pow(0.5 + 0.5 * sin(y * 1.25 - uTime * 1.0 + a), 5.0) * (1.0 - smoothstep(40.0, 90.0, vDepth));
        // what is seen through the stone: the golden land below, the clear sky above, bent by the crystal and coloured by it
        vec3 T = refract(-V, n, 0.66);
        vec3 seen = mix(vec3(1.08, 0.9, 0.62), vec3(0.86, 0.95, 1.08), smoothstep(-0.2, 0.3, T.y));
        seen += vec3(0.25) * exp(-pow(T.y * 5.0, 2.0));
        vec3 body = base * seen * (0.8 + 0.28 * dif);
        // through the middle of a rod one looks through more of the stone and sees its colour richer; the edges are clear glass
        body = mix(mix(body, vec3(1.0), 0.3), body * mix(vec3(1.0), base * 1.25, 0.22), smoothstep(0.2, 0.9, ndv));
        // fine threads of light caught inside the crystal, running the length of each rod
        float thread = pow(0.5 + 0.5 * sin(a * 3.0 + y * 0.15 + vUv.y * 2.0), 14.0) * (1.0 - smoothstep(20.0, 60.0, vDepth));
        vec3 col = body + mix(base, vec3(1.0), 0.6) * thread * 0.22;
        col += mix(base, vec3(1.0), 0.35) * (flow * 0.24 + 0.04) + uGlow * 0.04;
        col += mix(base, vec3(1.0), 0.65) * pow(ndv, 10.0) * 0.22;
        // the polished faces: a sharp white glint, a broad sheen in the stone's own colour, the clear sky in the upper faces
        vec3 R = reflect(-V, n);
        float sp = pow(max(dot(R, Lk), 0.0), 64.0);
        col += vec3(1.0, 0.98, 0.94) * sp * 0.85 + mix(base, vec3(1.0), 0.6) * pow(max(dot(R, Lk), 0.0), 7.0) * 0.16;
        col += vec3(0.78, 0.9, 1.1) * f * 0.32 * smoothstep(-0.2, 0.6, R.y);
        // the crystal is clear: through the middle of each rod the sky and the land behind show, coloured; the edges stand bright
        float alpha = mix(0.56, 0.94, f);
        #ifdef TRUNK
          alpha = mix(0.66, 0.96, f);
        #endif
        gl_FragColor = vec4(applyFog(col), alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
""" + src[j:]
# colours of the rods: the tree's own 琉璃, a touch clearer toward the twigs
i = src.index("    const k = Math.min(3, sg.depth + (sg.half ? 0.5 : 0));\n    const colAt")
j = src.index("branches.setColorAt(i, segC);", i)
src = src[:i] + "    const clr = sg.depth * 0.1 + (sg.half ? 0.05 : 0);\n    segC.set(sg.tr.trunkC.c).lerp(WHITE_ROD, clr);\n    " + src[j:]
rep("    colAt(k + 0.5, segC2); col2[i * 3]", "    segC2.set(sg.tr.trunkC.c).lerp(WHITE_ROD, clr + 0.05); col2[i * 3]")
rep("  const col2 = new Float32Array(segs.length * 3), segC2 = new THREE.Color();", "  const col2 = new Float32Array(segs.length * 3), segC2 = new THREE.Color(), WHITE_ROD = new THREE.Color('#ffffff');")
rep("rootM.setColorAt(i, segC.copy(STEM[0]).lerp(BARK[sg.tr.j], 0.35));", "rootM.setColorAt(i, segC.set(sg.tr.trunkC.c));")
# leaves: each tree's own kind; set in order, by the same rule as the boughs
i = src.index("    // one jewel colour for the whole bough, most often the tree's own")
j = src.index("      const len = (0.95 + rnd() * 0.4) * tr.s * 0.74 * far;", i)
src = src[:i] + r"""    // 葉葉相向: the leaves of one bough are all of one kind, gold, silver, or (for the seven-coloured trees) one colour of the seven
    // to each bough, so the six boughs of a whorl go round the colours in order
    const LK = LEAF_KINDS[tr.leafK];
    const gc = new THREE.Color(LK.c || RAINBOW[G.slot % 6]), gg = new THREE.Color(LK.g);
    if (!LK.c) gc.lerp(WHITE, 0.08);
    const pts = G.pts || [], nF = Math.ceil(NC / 2), ph0 = G.slot * 0.7;
    for (let k = 0; k < NC; k++) {
      const fi = k >> 1;
      if (k % 2 === 0 && pts.length) {
        // at the end of each twig, the cards set round it like the points of a star
        const ring = Math.floor(fi / pts.length), az = ring * 2.39996 + ph0;
        p.copy(pts[fi % pts.length]).add(tmp.set(Math.cos(az), 0.25, Math.sin(az)).multiplyScalar(0.32 * tr.s));
        dirs.copy(p).sub(G.c); dirs.y += 0.3 * G.r; dirs.normalize();
      } else {
        // filling the bough's crown evenly, point by point round a sphere
        const u = 1 - 1.7 * (fi + 0.5) / nF, ph = fi * 2.39996 + ph0, ss = Math.sqrt(Math.max(0, 1 - u * u));
        dirs.set(ss * Math.cos(ph), u, ss * Math.sin(ph)).normalize();
        p.copy(G.c).addScaledVector(dirs, G.r * 0.8);
      }
""" + src[j:]
rep("      const len = (0.95 + rnd() * 0.4) * tr.s * 0.74 * far;\n      yax.copy(dirs).addScaledVector(UP, 0.45).add(tmp.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.5)).normalize();\n      q.setFromUnitVectors(UP, yax); q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, rnd() * 6.28));",
    "      const len = 1.1 * tr.s * 0.74 * far;\n      yax.copy(dirs).addScaledVector(UP, 0.45).normalize();\n      q.setFromUnitVectors(UP, yax); q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, k * 2.39996));")
rep("      sc.set(len * (0.85 + rnd() * 0.2), len, len); m.compose(p, q, sc); leaves.setMatrixAt(li, m);", "      sc.set(len * 0.95, len, len); m.compose(p, q, sc); leaves.setMatrixAt(li, m);")
rep("      leaves.setColorAt(li, cA.copy(gc).multiplyScalar(0.9 + rnd() * 0.18).lerp(gg, rnd() * 0.08));\n      glowAttr.set([gg.r, gg.g, gg.b], li * 3); cellAttr[li] = Math.floor(rnd() * 4); li++;",
    "      leaves.setColorAt(li, cA.copy(gc).multiplyScalar(0.94 + 0.1 * ((k * 3) % 4) / 3));\n      glowAttr.set([gg.r, gg.g, gg.b], li * 3); cellAttr[li] = k % 4; li++;")
rep("puffs.setColorAt(i, cA.set(LEAF_PAIRS[G.tree.j].c).lerp(cB.set('#fff6ea'), 0.25));",
    "puffs.setColorAt(i, cA.set(LEAF_KINDS[G.tree.leafK].c || RAINBOW[G.slot % 6]).lerp(cB.set('#fff6ea'), 0.3));")
# the words that rise near a tree name its own pairing
i = src.index("  if (best) { const pr = LEAF_PAIRS[best.j]; return [")
j = src.index("\n", i)
src = src[:i] + "  if (best) return [best.row % 2 && best.side === 0 ? 'treesB' : ['treesA', 'treesG', 'treesI', 'treesH'][best.side], '第' + '一二三四五六七'[best.row] + '重行樹・' + best.combo];" + src[j:]

# ---------- the seated figures on the ground: life size beside the one who walks there ----------
rep("  const HB = 1.25, HP = 1.02;                            // seated heights: the Buddha, the two bodhisattvas",
    "  const HB = 1.85, HP = 1.6;                             // seated heights: the Buddha, the two bodhisattvas, as tall as one standing beside them")
rep("    const cx = tr.x + nx * 2.0, cz = tr.z + nz * 2.0, yaw = Math.atan2(nx, nz);", "    const cx = tr.x + nx * 2.9, cz = tr.z + nz * 2.9, yaw = Math.atan2(nx, nz);")
rep("    slots.push({ x: cx + lx * 1.3, z: cz + lz * 1.3, H: HP, yaw, kind: 'guanyin' });", "    slots.push({ x: cx + lx * 2.25 - nx * 0.5, z: cz + lz * 2.25 - nz * 0.5, H: HP, yaw, kind: 'guanyin' });")
rep("    slots.push({ x: cx - lx * 1.3, z: cz - lz * 1.3, H: HP, yaw, kind: 'shizhi' });", "    slots.push({ x: cx - lx * 2.25 - nx * 0.5, z: cz - lz * 2.25 - nz * 0.5, H: HP, yaw, kind: 'shizhi' });")
rep("    if (nt) return ['treeLotus'", "    if (nt) return ['treeLotus'")
rep("{ let nt = null, nd = 3.2; for (const q of treeTriads)", "{ let nt = null, nd = 4.6; for (const q of treeTriads)")
# the gatherings
rep("    if (Math.abs(x) < 6 || Math.abs(z) < 6) return false;                   // the four golden paths",
    "    if (Math.abs(x) < 12 || Math.abs(z) < 12) return false;                 // the four golden paths, kept clear of the ring")
rep("    for (const t of trees) if (Math.hypot(x - t.x, z - t.z) < 6.5) return false;", "    for (const t of trees) if (Math.hypot(x - t.x, z - t.z) < 11) return false;")
rep("    for (const tw of towers) if (Math.hypot(x - tw.x, z - tw.z) < tw.r + 7) return false;", "    for (const tw of towers) if (Math.hypot(x - tw.x, z - tw.z) < tw.r + 11) return false;")
rep("    for (const a of ASSEMBLY) if (Math.hypot(x - a.x, z - a.z) < 22) return false;", "    for (const a of ASSEMBLY) if (Math.hypot(x - a.x, z - a.z) < 26) return false;")
rep("if (nearGradePool(x, z, 10) || toBuddha(x, z, 8)) return false;", "if (nearGradePool(x, z, 14) || toBuddha(x, z, 12)) return false;")
rep("    slots.push({ x: g.x, z: g.z, H: 1.18, yaw: Math.atan2(-g.x, -g.z), kind: 'teach', seatY: 0.42 });",
    "    slots.push({ x: g.x, z: g.z, H: 1.9, yaw: Math.atan2(-g.x, -g.z), kind: 'teach', seatY: 0.6 });")
rep("    const R = 2.9 + g.n * 0.12;", "    const R = 4.9 + g.n * 0.2;")
rep("      slots.push({ x: sx, z: sz, H: 0.9 + rnd() * 0.08, yaw:", "      slots.push({ x: sx, z: sz, H: 1.52 + rnd() * 0.1, yaw:")
rep("new THREE.CylinderGeometry(0.09, 0.16, 0.44, 14, 1, true)", "new THREE.CylinderGeometry(0.13, 0.23, 0.62, 14, 1, true)")
rep("ASSEMBLY.forEach((g, i) => stem.setMatrixAt(i, new THREE.Matrix4().makeTranslation(g.x, 0.22, g.z)));", "ASSEMBLY.forEach((g, i) => stem.setMatrixAt(i, new THREE.Matrix4().makeTranslation(g.x, 0.31, g.z)));")
rep("  for (const g of ASSEMBLY) if (Math.hypot(x - g.x, z - g.z) < 7) return ['assembly'", "  for (const g of ASSEMBLY) if (Math.hypot(x - g.x, z - g.z) < 10) return ['assembly'")
# the musicians by the great pool
rep("  const ON = 0.12, S = 1.05;   // sitting on the lotus, a little larger than life", "  const ON = 0.12, S = 1.55;   // sitting on the lotus, life size beside the one who walks there")
rep("      const x = cx + tx * sd * 1.15 - dx * 0.3, z = cz + tz * sd * 1.15 - dz * 0.3;", "      const x = cx + tx * sd * 1.6 - dx * 0.3, z = cz + tz * sd * 1.6 - dz * 0.3;")
rep("players.forEach(p => { const sp = glowSprite('#ffe6c8', 1, 2.4, 0.16); sp.position.set(p.x, 0.75, p.z);", "players.forEach(p => { const sp = glowSprite('#ffe6c8', 1, 3.4, 0.16); sp.position.set(p.x, 1.1, p.z);")

# ---------- 天雨曼陀羅華: bigger flowers, and more of them ----------
rep("          float sc = (0.85 + aRnd.w * 0.3) * big * (1.0 + 0.2 * uShower) * 1.15 * step(0.01, vA);", "          float sc = (0.85 + aRnd.w * 0.3) * big * (1.0 + 0.2 * uShower) * 2.1 * step(0.01, vA);")
rep("step(fract(aRnd.z * 7.31), 0.3 + 0.7 * uShower);", "step(fract(aRnd.z * 7.31), 0.45 + 0.55 * uShower);")
rep("const flowers = makeFlowers(LOW ? 420 : 1100);", "const flowers = makeFlowers(LOW ? 560 : 1500);")
open(sys.argv[2], 'w', encoding='utf-8').write(src)
print('ok')
