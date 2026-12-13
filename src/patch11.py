p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:80],n); s=s.replace(a,b)
det=open('pagoda-detail.js',encoding='utf-8').read()
rep("""  PAG.forEach((g, v) => {
    const list = spots.filter(o => o.v === v);
    const mesh = new THREE.InstancedMesh(g, glowMat({ color: '#ffffff', opacity: 0.46, rim: 1.5, core: 0.65, depthWrite: false }), list.length);""",
det + """  [...PAG.map((g, v) => [g, v, false]), ...PAGD.map((g, v) => [g, v, true])].forEach(([g, v, lit]) => {
    const list = spots.filter(o => o.v === v && !!o.lit === lit);
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(g, lit ? pagodaMat(g.userData.halls) : glowMat({ color: '#ffffff', opacity: 0.46, rim: 1.5, core: 0.65, depthWrite: false }), list.length);""")
open(p,'w',encoding='utf-8').write(s); print('ok')
s=open(p,encoding='utf-8').read()
# 光明臺：其光如花 — each terrace rests in a ring of light-petals, with a jewelled railing round its rim
rep("  terMesh.renderOrder = 4; scene.add(terMesh);", """  terMesh.renderOrder = 4; scene.add(terMesh);
  {
    const PG = petalGeometry(8.2, 2.5, 0.1), NP = LOW ? 12 : 18;
    const pm = new THREE.InstancedMesh(PG, glowMat({ color: '#ffffff', opacity: 0.34, rim: 1.8, core: 0.9, depthWrite: false }), terraces.length * NP * 2);
    const rail = [];
    const RR = 12.3, RN = 24, ry = 0.36, rh = 0.95;   // on the outer ledge of the terrace (lathe scaled 1.55 x 1.3)
    for (let k = 0; k < RN; k++) {
      const a0 = k / RN * 6.2832, a1 = (k + 1) / RN * 6.2832;
      const post = new THREE.CylinderGeometry(0.07, 0.09, rh, 6, 1, true); post.translate(Math.cos(a0) * RR, ry + rh / 2, Math.sin(a0) * RR); rail.push(post);
      const knob = new THREE.SphereGeometry(0.13, 8, 6); knob.translate(Math.cos(a0) * RR, ry + rh + 0.08, Math.sin(a0) * RR); rail.push(knob);
      const L = 2 * RR * Math.sin(Math.PI / RN);
      for (const yy of [ry + rh * 0.92, ry + rh * 0.45]) {
        const bar = new THREE.CylinderGeometry(0.045, 0.045, L, 5, 1, true); bar.rotateZ(Math.PI / 2); bar.rotateY(-(a0 + a1) / 2 + Math.PI / 2);
        const mid = RR * Math.cos(Math.PI / RN); bar.translate(Math.cos((a0 + a1) / 2) * mid, yy, Math.sin((a0 + a1) / 2) * mid); rail.push(bar);
      }
    }
    const railG = mergeGeometries(rail.map(g => g.index ? g.toNonIndexed() : g));
    const rm = new THREE.InstancedMesh(railG, glowMat({ color: '#ffffff', opacity: 0.62, rim: 1.4, core: 0.85, depthWrite: false }), terraces.length);
    const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), XA = new THREE.Vector3(1, 0, 0);
    let j = 0;
    terraces.forEach((t, i) => {
      m.compose(p.set(t.x, t.y, t.z), q.identity(), sc.setScalar(1)); rm.setMatrixAt(i, m); rm.setColorAt(i, C(SEVEN[(i + 3) % 7], 1));
      for (const ring of [0, 1]) for (let k = 0; k < NP; k++) {
        const b = (k + ring * 0.5) / NP * 6.2832, r0 = ring ? 3.6 : 5.4, tilt = ring ? 0.2 : 0.12;
        qa.setFromAxisAngle(UP, b); qb.setFromAxisAngle(XA, -tilt); qa.multiply(qb);
        m.compose(p.set(t.x + Math.sin(b) * r0, t.y - (ring ? 2.9 : 2.3), t.z + Math.cos(b) * r0), qa, sc.setScalar(ring ? 0.85 : 1.0));
        pm.setMatrixAt(j, m); pm.setColorAt(j, C(['#fff4de', '#ffe9cc', '#f4f0ff', '#fff8ea'][(k + ring) % 4], ring ? 0.85 : 0.95)); j++;   // pale light-petals: no coloured blob from afar
      }
    });
    pm.renderOrder = 3; rm.renderOrder = 4; scene.add(pm, rm);
  }""")
# 寶樹：rounder translucent limbs with fine golden veins, smooth joints, a flared root
rep("const branchG = new THREE.CylinderGeometry(0.6, 1, 1, LOW ? 5 : 7, 1, true);", "const branchG = new THREE.CylinderGeometry(0.6, 1, 1, LOW ? 6 : 10, 1, true);")
rep("""        vec3 col = uColor * (0.3 + 0.85 * f) + uGlow * (flow * 0.3 + f * 0.25);
        gl_FragColor = vec4(applyFog(col), clamp(0.32 + 0.6 * f + flow * 0.1, 0.0, 1.0));""",
"""        float lam = 0.6 + 0.5 * max(dot(n, normalize(vec3(0.3, 0.8, 0.5))), 0.0);
        float vein = pow(abs(sin(vUv.x * 3.1416 * 7.0 + vUv.y * 0.6)), 14.0);
        vec3 col = (uColor * (0.3 + 0.85 * f)) * lam + uGlow * (flow * 0.3 + f * 0.25 + vein * 0.14);
        gl_FragColor = vec4(applyFog(col), clamp(0.36 + 0.58 * f + flow * 0.1 + vein * 0.08, 0.0, 1.0));""")
rep("  branches.renderOrder = 2;", """  branches.renderOrder = 2;
  {
    const big = segs.filter(sg => sg.depth <= 2);
    const knots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, LOW ? 7 : 10, LOW ? 5 : 7), branches.material, big.length);
    big.forEach((sg, i) => { m.compose(sg.a.clone().addScaledVector(sg.d, sg.len), q.identity(), sc.setScalar(sg.r * 0.6)); knots.setMatrixAt(i, m); });
    const roots = segs.filter(sg => sg.depth === 0);
    const flare = new THREE.LatheGeometry([[2.5, 0], [1.75, 0.18], [1.3, 0.55], [1.08, 1.2], [1.0, 2.0]].map(([x, y]) => new THREE.Vector2(x, y)), 14);
    const rootM = new THREE.InstancedMesh(flare, branches.material, roots.length);
    roots.forEach((sg, i) => { m.compose(sg.a, q.setFromAxisAngle(UP, i), sc.setScalar(sg.r)); rootM.setMatrixAt(i, m); });
    knots.renderOrder = rootM.renderOrder = 2; scene.add(knots, rootM);
  }""")
open(p,'w',encoding='utf-8').write(s); print('ok2')
