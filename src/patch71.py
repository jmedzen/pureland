p='pure-land/index.html'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
rep("""  const branches = new THREE.InstancedMesh(branchG, new THREE.ShaderMaterial({
    uniforms: { ...shared, uColor: { value: C('#ffffff', 1) }, uGlow: { value: C('#ffd98f', 0.75) } },""",
"""  const branchU = { ...shared, uColor: { value: C('#ffffff', 1) }, uGlow: { value: C('#ffd98f', 0.75) } };
  const mkBranchMat = (trunk) => new THREE.ShaderMaterial({
    uniforms: branchU, defines: trunk ? { TRUNK: 1 } : {},""")
rep("""    transparent: true, depthWrite: true, side: THREE.FrontSide,
  }), segs.length);
  const BARK""","""    transparent: true, depthWrite: true, side: THREE.FrontSide,
  });
  const branches = new THREE.InstancedMesh(branchG, mkBranchMat(false), segs.length);
  const BARK""")
rep("""        float bs = 0.2 * fade * aa;""","""        float bs = 0.2 * fade * aa;
        #ifdef TRUNK
          ridge = 0.5; h = g1 * 0.6 + g2 * 0.4; bs = 0.05 * fade;   // the flutes are in the shape itself; only the fine grain here
        #endif""")
# trunk mesh
rep("""  segs.forEach((sg, i) => { q.setFromUnitVectors(UP, sg.d); sc.set(sg.r, sg.len * 1.005, sg.r); m.compose(sg.a, q, sc); branches.setMatrixAt(i, m);""",
"""  // 紫金為本: the trunk itself is carved in five soft twisting flutes that rise out of the five buttress roots
  const TW = 1.1;
  const trunkG = (() => {
    const RY = LOW ? 6 : 18, RA = LOW ? 20 : 48, pos = [], uv = [], idx = [];
    for (let i = 0; i <= RY; i++) { const v = i / RY;
      for (let j = 0; j <= RA; j++) { const th = j / RA * Math.PI * 2;
        const lobe = Math.pow(0.5 + 0.5 * Math.cos(th * 5 + 0.4 * Math.sin(th * 3) - TW * v), 1.6);
        const fine = Math.cos(th * 15 - TW * 3 * v + Math.sin(v * 6.0 + th * 2) * 0.6);
        const r = (1 - 0.225 * v) * (0.95 + 0.085 * lobe + 0.014 * fine);
        pos.push(Math.sin(th) * r, v, Math.cos(th) * r); uv.push(j / RA, v); } }
    for (let i = 0; i < RY; i++) for (let j = 0; j < RA; j++) { const a0 = i * (RA + 1) + j, a1 = a0 + 1, b0 = a0 + RA + 1, b1 = b0 + 1; idx.push(a0, a1, b0, a1, b1, b0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    // the seam column shares its normals so no line shows down the trunk
    const N = g.attributes.normal; for (let i = 0; i <= RY; i++) { const a = i * (RA + 1), b = a + RA; const nx = (N.getX(a) + N.getX(b)) / 2, ny = (N.getY(a) + N.getY(b)) / 2, nz = (N.getZ(a) + N.getZ(b)) / 2; N.setXYZ(a, nx, ny, nz); N.setXYZ(b, nx, ny, nz); }
    return g;
  })();
  const trunkSegs = segs.filter(sg => sg.depth === 0), rootRoll = new Map();
  segs.filter(sg => sg.depth === 0 && !sg.half).forEach((sg, i) => rootRoll.set(sg.tr, i));
  const trunkM = new THREE.InstancedMesh(trunkG, mkBranchMat(true), trunkSegs.length);
  const qr = new THREE.Quaternion(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  trunkSegs.forEach((sg, i) => { q.setFromUnitVectors(UP, sg.d).multiply(qr.setFromAxisAngle(UP, (rootRoll.get(sg.tr) || 0) + (sg.half ? TW / 5 : 0)));
    sc.set(sg.r, sg.len * 1.005, sg.r); m.compose(sg.a, q, sc); trunkM.setMatrixAt(i, m); });
  segs.forEach((sg, i) => { q.setFromUnitVectors(UP, sg.d); sc.set(sg.r, sg.len * 1.005, sg.r); m.compose(sg.a, q, sc); branches.setMatrixAt(i, sg.depth === 0 ? ZERO : m);""")
rep("""branches.setColorAt(i, segC); });
  branches.renderOrder = 2;""","""branches.setColorAt(i, segC); if (sg.depth === 0) trunkM.setColorAt(trunkSegs.indexOf(sg), segC); });
  branches.renderOrder = trunkM.renderOrder = 2; scene.add(trunkM);""")
open(p,'w').write(s)
