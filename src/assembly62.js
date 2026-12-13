/* ---------- 阿彌陀經：眾生聞者，應當發願，願生彼國。所以者何？得與如是諸上善人俱會一處 ---------- */
// gatherings of the holy ones on the open 琉璃 ground: one bodhisattva teaching on a raised lotus,
// a ring of bodhisattvas and 聲聞 (彼佛有無量無邊聲聞弟子，皆阿羅漢) seated on lotuses around, listening
const ASSEMBLY = [];
{
  const rnd = (() => { let s = 7919; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const WANT = LOW ? 5 : 11;
  const ok = (x, z) => {
    if (Math.abs(x) < P + 9 && Math.abs(z) < P + 9) return false;           // the great pool and its stairs
    if (Math.abs(x) < 6 || Math.abs(z) < 6) return false;                   // the four golden paths
    if (Math.abs(x) < 45 && z < -40) return false;                          // before the 光明臺 and the Buddha
    if (nearGradePool(x, z, 10) || toBuddha(x, z, 8)) return false;
    if (Math.max(Math.abs(x), Math.abs(z)) > 140) return false;
    for (const t of trees) if (Math.hypot(x - t.x, z - t.z) < 6.5) return false;
    for (const tw of towers) if (Math.hypot(x - tw.x, z - tw.z) < tw.r + 7) return false;
    for (const a of ASSEMBLY) if (Math.hypot(x - a.x, z - a.z) < 26) return false;
    return true;
  };
  for (let tries = 0; tries < 4000 && ASSEMBLY.length < WANT; tries++) {
    const a = rnd() * 6.2832, d = 34 + rnd() * 100, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (ok(x, z)) ASSEMBLY.push({ x, z, n: (LOW ? 6 : 8) + Math.floor(rnd() * (LOW ? 2 : 5)), rot: rnd() * 6.28 });
  }
  const slots = [];
  ASSEMBLY.forEach((g, gi) => {
    slots.push({ x: g.x, z: g.z, H: 1.18, yaw: Math.atan2(-g.x, -g.z), kind: 'teach', seatY: 0.42 });   // the teacher faces back toward the centre of the land
    const R = 2.9 + g.n * 0.12;
    for (let k = 0; k < g.n; k++) {
      // an open horseshoe in front of the teacher, so the teacher's face is seen
      const off = Math.atan2(-g.x, -g.z), t = (k + 0.5) / g.n, a = off + Math.PI + (t - 0.5) * 4.4;
      const sx = g.x + Math.sin(a) * R, sz = g.z + Math.cos(a) * R;
      slots.push({ x: sx, z: sz, H: 0.9 + rnd() * 0.08, yaw: Math.atan2(g.x - sx, g.z - sz), kind: (k + gi) % 3 === 0 ? 'monk' : 'bodhi', seatY: 0 });
    }
  });
  if (slots.length) {
    const seats = lotusSet(slots.length, {
      mat: refPetalMat({ opacity: 0.72, depthWrite: true, glow: 1.05 }), renderOrder: 3,
      tips: (k, r) => slots[k].kind === 'teach' ? (r.ri % 2 ? '#e8849c' : '#f0a0b2') : (['#f6c0cc', '#ffd9a8', '#c8dcff', '#f3b2c4'][k % 4]),
    });
    const o = new THREE.Object3D(), lights = [];
    const MONK = { robe: '#ffb347', face: '#ffd08a', hair: '#ffd08a', orn: '#fff0c4', skin: '#ffc98e', scarf: '#ffd68a', kasaya: 1, opacity: 0.74 };   // 聲聞: the shaven head, the saffron robe
    const count = { teach: 0, bodhi: 0, monk: 0 }; slots.forEach(s => count[s.kind]++);
    const mk = (geo, col, n) => { const m = new THREE.InstancedMesh(geo, HOLY_KIT.holyMat({ ...col, opacity: col.opacity ?? 0.74 }), Math.max(1, n)); m.count = n; m.renderOrder = 7; m.frustumCulled = false; scene.add(m); return m; };
    const meshOf = {
      teach: mk(HOLY_KIT.figureGeo('guanyin', !LOW), { ...HOLY_KIT.BODHI_COL, opacity: 0.8 }, count.teach),
      bodhi: mk(HOLY_KIT.figureGeo('shizhi', false), HOLY_KIT.BODHI_COL, count.bodhi),
      monk: mk(HOLY_KIT.miniGeo, MONK, count.monk),
    };
    const at = { teach: 0, bodhi: 0, monk: 0 };
    slots.forEach((st, k) => {
      const fy = st.seatY + 0.02 + st.H * 0.09, R = st.H * 0.62;
      if (st.kind === 'teach') {   // the 師子座: a taller lotus on a short stem
        seats.set(k, new THREE.Matrix4().makeTranslation(st.x, fy - st.H * 0.07, st.z).multiply(new THREE.Matrix4().makeScale(R * 1.15, R * 0.6, R * 1.15)), 1, k * 0.37);
      } else seats.set(k, new THREE.Matrix4().makeTranslation(st.x, fy - st.H * 0.07, st.z).multiply(new THREE.Matrix4().makeScale(R, R * 0.46, R)), 1, k * 0.37);
      o.position.set(st.x, fy, st.z); o.rotation.set(0, st.yaw, 0); o.scale.setScalar(st.H); o.updateMatrix();
      meshOf[st.kind].setMatrixAt(at[st.kind]++, o.matrix);
      lights.push({ p: V7(st.x, fy + st.H * 0.8, st.z), c: C(st.kind === 'monk' ? '#ffe0a0' : '#ffe6d0', st.kind === 'teach' ? 0.6 : 0.38), s: st.H * (st.kind === 'teach' ? 1.9 : 1.3) });
    });
    Object.values(meshOf).forEach(m => { m.instanceMatrix.needsUpdate = true; });
    // the teacher's seat stands on a little stem of gold
    const stem = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.16, 0.44, 14, 1, true), glowMat({ color: '#ffd68a', k: 1.0, opacity: 0.78, rim: 1.2 }), ASSEMBLY.length);
    ASSEMBLY.forEach((g, i) => stem.setMatrixAt(i, new THREE.Matrix4().makeTranslation(g.x, 0.22, g.z)));
    stem.renderOrder = 3; scene.add(stem);
    scene.add(glowPoints(lights, { size: 1, twinkle: 0.12 }));
  }
}
window.__ASSEMBLY = ASSEMBLY;
