p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
a = s.index("      for (let t = -R; t < R - 0.01; t += 2.5) {")
b = s.index("  scene.add(pm, rm, glowPoints(capList, { size: 1, twinkle: 0.25 }));")
b = b + len("  scene.add(pm, rm, glowPoints(capList, { size: 1, twinkle: 0.25 }));")
new = r"""      for (let t = -R; t < R - 0.01; t += 5) {
        if (Math.abs(t) < 3.5 || nearThrone(dx * R + tx * t, dz * R + tz * t) || (Math.abs(dx * R + tx * t) < 58 && dz * R + tz * t < -27 && dz * R + tz * t > -120) || nearGradePool(dx * R + tx * t, dz * R + tz * t, 3) || toBuddha(dx * R + tx * t, dz * R + tz * t, 6)) { prev = null; continue; }
        const pt = { x: dx * R + tx * t, z: dz * R + tz * t, ri, j: (ri + Math.round(t / 5)) & 3 };
        posts.push(pt);
        if (prev) rails.push({ a: prev, b: pt, ri });
        prev = pt;
      }
    }
  });
  // 欄楯 (阿彌陀經: 七重欄楯…皆是四寶周匝圍繞): golden octagonal posts with a lotus-bud jewel on each,
  // golden top and foot rails, and between them a thin panel of clear jewel, so one looks through it
  const postG = new THREE.CylinderGeometry(0.1, 0.13, 0.95, 8); postG.translate(0, 0.475, 0);
  const pm = new THREE.InstancedMesh(postG, glowMat({ color: '#ffc85a', k: 1.05, opacity: 0.86, rim: 1.1, core: 0.75 }), posts.length);
  posts.forEach((pt, i) => { m.makeTranslation(pt.x, 0, pt.z); pm.setMatrixAt(i, m); pm.setColorAt(i, C('#ffffff', 1)); });
  const budG = new THREE.SphereGeometry(0.15, 12, 8); { const pa = budG.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); pa.setY(i, y > 0 ? y * 1.7 : y * 0.8); } budG.computeVertexNormals(); }
  const baseG = new THREE.CylinderGeometry(0.17, 0.12, 0.07, 8);
  const bm = new THREE.InstancedMesh(budG, glowMat({ opacity: 0.8, rim: 1.4, core: 0.9 }), posts.length);
  const cm = new THREE.InstancedMesh(baseG, glowMat({ color: '#ffd27a', k: 1.05, opacity: 0.9, rim: 1.0, core: 0.8 }), posts.length);
  posts.forEach((pt, i) => {
    m.makeTranslation(pt.x, 1.12, pt.z); bm.setMatrixAt(i, m); bm.setColorAt(i, C(SI[pt.j], 1.05));
    m.makeTranslation(pt.x, 0.97, pt.z); cm.setMatrixAt(i, m);
  });
  const railG = new THREE.CylinderGeometry(1, 1, 1, 8); railG.rotateZ(Math.PI / 2);
  const rm = new THREE.InstancedMesh(railG, glowMat({ color: '#ffc65a', k: 1.05, opacity: 0.85, rim: 1.1, core: 0.8 }), rails.length * 2);
  const panG = new THREE.PlaneGeometry(1, 1);
  const panM = glowMat({ opacity: 0.16, rim: 0.9, core: 0.6, depthWrite: false });
  const pn = new THREE.InstancedMesh(panG, panM, rails.length);
  let k = 0;
  rails.forEach((r, ii) => {
    const len = Math.hypot(r.b.x - r.a.x, r.b.z - r.a.z), ang = Math.atan2(-(r.b.z - r.a.z), r.b.x - r.a.x);
    q.setFromAxisAngle(UP, ang);
    for (const [y, rad] of [[0.9, 0.05], [0.28, 0.035]]) {
      sc.set(len, rad, rad); p.set((r.a.x + r.b.x) / 2, y, (r.a.z + r.b.z) / 2);
      m.compose(p, q, sc); rm.setMatrixAt(k++, m);
    }
    sc.set(len - 0.24, 0.56, 1); p.set((r.a.x + r.b.x) / 2, 0.59, (r.a.z + r.b.z) / 2);
    m.compose(p, q, sc); pn.setMatrixAt(ii, m); pn.setColorAt(ii, C(SI[(r.ri + 2) & 3], 1));
  });
  pn.renderOrder = 2;
  scene.add(pm, bm, cm, rm, pn);"""
s = s[:a] + new + s[b:]
open(p,'w',encoding='utf-8').write(s); print('ok')
