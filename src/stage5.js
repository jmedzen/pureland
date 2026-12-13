/* ---------- 第五階段：第八觀・想像，第九觀・真身，第十觀・觀世音，第十一觀・大勢至 ----------
   Three seated figures of light on the three lotus seats: 阿彌陀佛 in the middle, 觀世音 on the Buddha's left (+x),
   大勢至 on the Buddha's right (−x). Every body is made of light: golden, soft and translucent, with a 圓光 behind it. */
let HOLY_KIT = null;   // shared with stage 6 (化佛 filling the sky)
const holy = [];   // { key, x, z, seat, H, r } for passages
{
  const PART = { robe: 0, face: 1, hair: 2, orn: 3, skin: 4, scarf: 5, torso: 6, cloth: 7, sleeve: 8 };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const tag = (g, part) => { g.setAttribute('aPart', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(part), 1)); return g; };
  const ell = (part, rx, ry, rz, x, y, z, ws = 22, hs = 14, rot) => { const g = new THREE.SphereGeometry(1, ws, hs); g.scale(rx, ry, rz); if (rot) g.rotateX(rot); g.translate(x, y, z); return tag(g, part); };
  const cap = (part, rx, ry, rz, x, y, z, th, ws = 24, hs = 10) => { const g = new THREE.SphereGeometry(1, ws, hs, 0, Math.PI * 2, 0, th); g.scale(rx, ry, rz); g.translate(x, y, z); return tag(g, part); };
  const lathe = (part, prof, segs, sx = 1, sz = 1, x = 0, y = 0, z = 0) => { const g = new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a, b)), segs); g.scale(sx, 1, sz); g.translate(x, y, z); return tag(g, part); };
  // a tube that tapers from r0 to r1 along a smooth curve through the given points
  function tube(part, pts, r0, r1, ts = 14, rs = 10) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p)));
    const g = new THREE.TubeGeometry(curve, ts, 1, rs, false), pos = g.attributes.position;
    for (let i = 0; i <= ts; i++) {
      const c = curve.getPointAt(i / ts), r = r0 + (r1 - r0) * (i / ts);
      for (let j = 0; j <= rs; j++) { const k = i * (rs + 1) + j; pos.setXYZ(k, c.x + (pos.getX(k) - c.x) * r, c.y + (pos.getY(k) - c.y) * r, c.z + (pos.getZ(k) - c.z) * r); }
    }
    g.computeVertexNormals();
    // close the ends with small caps so the arm reads as one soft form
    const e0 = ell(part, r0, r0, r0, ...pts[0], 10, 6), e1 = ell(part, r1, r1, r1, ...pts[pts.length - 1], 10, 6);
    return [tag(g, part), e0, e1];
  }
  const mirror = (fn) => [fn(1), fn(-1)].flat();

  // a surface between two rows of points, seen from both sides (cloth: robe falls, 天衣 ribbons)
  function grid(part, A, B, nv) {
    const nu = A.length - 1, pos = [], uv = [], idx = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const v = j / nv, a = A[i], b = B[i];
      pos.push(a.x + (b.x - a.x) * v, a.y + (b.y - a.y) * v, a.z + (b.z - a.z) * v); uv.push(i / nu, v);
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j, b = a + nv + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const mk = (flip) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      const ix = idx.slice(); if (flip) for (let k = 0; k < ix.length; k += 3) { const t = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = t; }
      g.setIndex(ix); g.computeVertexNormals(); return tag(g, part);
    };
    return [mk(false), mk(true)];
  }
  function sheet(part, A, B, nu, nv) {
    const ca = new THREE.CatmullRomCurve3(A.map(p => V(...p))), cb = new THREE.CatmullRomCurve3(B.map(p => V(...p)));
    const PA = [], PB = []; for (let i = 0; i <= nu; i++) { PA.push(ca.getPoint(i / nu)); PB.push(cb.getPoint(i / nu)); }
    return grid(part, PA, PB, nv);
  }
  // a flat band along a curve, lying along the body's surface (a sash, a scarf)
  const smooth = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
  const NFRONT = (k) => (p, rad) => rad.clone().multiplyScalar(1 - k).add(V(0, 0, k)).normalize();
  // the 天衣 lies on the shoulder, follows the arm, and where it falls free it turns its face to the front
  const NSCARF = (p, rad) => rad.clone().add(V(0, 1.4 * smooth(0.52, 0.62, p.y), 1.6 * (1 - smooth(0.22, 0.34, p.y)))).normalize();
  function ribbon(part, pts, w0, w1, nu, nrm) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), PA = [], PB = [];
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, p = c.getPointAt(u), t = c.getTangentAt(u);
      const rad = V(p.x, 0, p.z); if (rad.lengthSq() < 1e-6) rad.set(0, 0, 1); rad.normalize();
      const nn = nrm ? nrm(p, rad) : rad;
      const side = V().crossVectors(t, nn); if (side.lengthSq() < 1e-6) side.set(1, 0, 0); side.normalize();
      const w = (w0 + (w1 - w0) * u) * 0.5;
      PA.push(p.clone().addScaledVector(side, -w)); PB.push(p.clone().addScaledVector(side, w));
    }
    return grid(part, PA, PB, 1);
  }
  // a ring round a limb at a point of its curve (臂釧, 腕釧)
  function ringOn(part, pts, u, R, r) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), p = c.getPointAt(u), t = c.getTangentAt(u);
    const g = new THREE.TorusGeometry(R, r, 6, 16); g.lookAt(t); g.translate(p.x, p.y, p.z); return tag(g, part);
  }

  // the body's outline: radius of the torso at each height (a sculpted figure: broad shoulders, full chest, soft waist)
  const TORSO = {
    buddha: [[0.001, 0.13], [0.17, 0.14], [0.188, 0.2], [0.173, 0.27], [0.16, 0.33], [0.163, 0.4], [0.175, 0.47], [0.185, 0.53], [0.189, 0.565], [0.178, 0.6], [0.14, 0.628], [0.085, 0.645], [0.05, 0.652], [0.001, 0.655]],
    bodhi: [[0.001, 0.13], [0.165, 0.14], [0.182, 0.2], [0.165, 0.27], [0.148, 0.33], [0.15, 0.4], [0.165, 0.47], [0.178, 0.53], [0.182, 0.565], [0.172, 0.6], [0.135, 0.628], [0.082, 0.645], [0.05, 0.652], [0.001, 0.655]],
  };
  const radAt = (prof, y) => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0.001; };
  // the line where the 袈裟 crosses the breast: from the left shoulder down to below the right arm (偏袒右肩)
  const KA0 = [0.07, 0.645], KA1 = [-0.175, 0.37];

  // one seated figure in 結跏趺坐, height 1 from the seat to the top of the head, facing +z.
  // The figure's right hand is at −x, its left at +x.
  function figureGeo(kind, hi) {
    const W = hi ? 1 : 0.45, seg = n => Math.max(5, Math.round(n * W));
    const bodhi = kind !== 'buddha';
    const parts = [];
    const sx = bodhi ? 1.04 : 1.12, sz = 0.7, prof = bodhi ? TORSO.bodhi : TORSO.buddha;
    const front = (x, y, off = 0) => { const r = radAt(prof, y), X = r * sx; const q = Math.min(Math.abs(x) / X, 1); return r * sz * Math.sqrt(1 - q * q) + off; };
    // the crossed legs under the robe, the robe spread on the seat
    parts.push(ell(PART.robe, 0.37, 0.105, 0.235, 0, 0.1, 0.05, seg(28), seg(14)));
    parts.push(...mirror(s => tube(PART.robe, [[-0.33 * s, 0.12, 0.13], [-0.12 * s, 0.17, 0.23], [0.14 * s, 0.205, 0.13]], 0.072, 0.05, seg(12), seg(10))));
    parts.push(...mirror(s => [ell(PART.skin, 0.075, 0.03, 0.04, 0.17 * s, 0.215, 0.12 - (s > 0 ? 0 : 0.03), seg(14), seg(8), s * 0.2)]));   // the soles, turned up
    // the robe falling over the front of the seat in a fan of folds
    parts.push(...sheet(PART.cloth, [[-0.2, 0.09, 0.27], [0, 0.1, 0.29], [0.2, 0.09, 0.27]], [[-0.27, -0.03, 0.31], [0, -0.04, 0.35], [0.27, -0.03, 0.31]], seg(16), seg(4)));
    // torso, chest and shoulders
    parts.push(lathe(PART.torso, prof, seg(36), sx, sz));
    const shx = 0.189 * sx * (bodhi ? 0.97 : 1);
    parts.push(...mirror(s => [ell(PART.torso, 0.07, 0.05, 0.062, (shx - 0.022) * s, 0.572, 0.0, seg(14), seg(10))]));   // the round shoulders
    parts.push(lathe(PART.face, [[0.094, 0.608], [0.074, 0.628], [0.06, 0.646], [0.0545, 0.664], [0.052, 0.684], [0.05, 0.704], [0.001, 0.706]], seg(24), 1.06, 0.96));   // neck, flowing down into the shoulders

    // arms, from the shoulder through the elbow to the hands
    const arms = {
      buddha: s => [[shx * s, 0.56, 0.0], [(shx + 0.035) * s, 0.46, 0.015], [(shx + 0.048) * s, 0.37, 0.045], [(shx + 0.0) * s, 0.29, 0.115], [0.11 * s, 0.252, 0.165]],
      guanyin: s => [[shx * s, 0.56, 0.0], [(shx + 0.035) * s, 0.46, 0.02], [(shx + 0.045) * s, 0.38, 0.065], [(shx - 0.01) * s, 0.33, 0.15], [0.075 * s, 0.325, 0.205]],
      shizhi: s => [[shx * s, 0.56, 0.0], [(shx + 0.032) * s, 0.46, 0.03], [(shx + 0.028) * s, 0.38, 0.085], [0.12 * s, 0.4, 0.16], [0.03 * s, 0.445, 0.185]],
    }[kind];
    if (!bodhi) {
      // 偏袒右肩: the right arm bare and golden, the left arm in the sleeve of the 袈裟
      parts.push(...tube(PART.skin, arms(-1), 0.057, 0.031, seg(18), seg(14)));
      parts.push(...tube(PART.sleeve, arms(1), 0.066, 0.042, seg(18), seg(14)));
      // the 袈裟 hanging from the left arm down over the knee
      parts.push(...sheet(PART.cloth, [[0.22, 0.6, -0.04], [0.275, 0.47, -0.005], [0.29, 0.37, 0.04], [0.24, 0.285, 0.125], [0.15, 0.255, 0.172]],
        [[0.25, 0.52, -0.06], [0.325, 0.36, -0.01], [0.345, 0.23, 0.07], [0.31, 0.16, 0.17], [0.2, 0.165, 0.215]], seg(16), seg(5)));
      // its border, rolled softly over the breast and round under the right arm
      const edge = [[0.12, 0.632, -0.075], [0.098, 0.652, -0.01]];
      for (let k = 0; k <= 8; k++) { const t = k / 8, x = KA0[0] + (KA1[0] - KA0[0]) * t, y = KA0[1] + (KA1[1] - KA0[1]) * t; edge.push([x, y, front(x, y, 0.006)]); }
      edge.push([-0.19, 0.355, 0.0], [-0.15, 0.35, -0.085]);
      parts.push(...tube(PART.orn, edge, 0.0075, 0.0075, seg(30), 6));
      parts.push(...tube(PART.orn, [[0.25, 0.52, -0.06], [0.325, 0.36, -0.01], [0.345, 0.23, 0.07], [0.31, 0.16, 0.17], [0.2, 0.165, 0.215]], 0.006, 0.006, seg(18), 5));
    } else {
      parts.push(...mirror(s => tube(PART.skin, arms(s), 0.052, 0.028, seg(18), seg(14))));
      // 臂釧 and 腕釧: armlets and bracelets of gold
      for (const s of [1, -1]) { parts.push(ringOn(PART.orn, arms(s), 0.2, 0.05, 0.008), ringOn(PART.orn, arms(s), 0.93, 0.033, 0.006)); }
    }
    // hands and their 印
    if (kind === 'buddha') {
      // 定印: both hands in the lap, palms up, the right upon the left, the thumb tips meeting
      parts.push(ell(PART.skin, 0.052, 0.015, 0.04, 0.04, 0.243, 0.172, seg(14), seg(8)));
      parts.push(ell(PART.skin, 0.052, 0.015, 0.04, -0.04, 0.259, 0.175, seg(14), seg(8)));
      if (hi) for (const o of [-0.024, -0.008, 0.008, 0.024]) {
        parts.push(...tube(PART.skin, [[0.01, 0.244, 0.172 + o], [-0.03, 0.246, 0.173 + o * 1.05], [-0.064 + Math.abs(o) * 0.4, 0.247, 0.172 + o]], 0.0088, 0.0072, 6, 6));
        parts.push(...tube(PART.skin, [[-0.01, 0.26, 0.175 + o], [0.03, 0.262, 0.176 + o * 1.05], [0.062 - Math.abs(o) * 0.4, 0.263, 0.175 + o]], 0.0088, 0.0072, 6, 6));
      }
      parts.push(...tube(PART.skin, [[0.045, 0.252, 0.205], [0.022, 0.275, 0.212], [0.004, 0.288, 0.208]], 0.011, 0.0095, seg(8), 6));
      parts.push(...tube(PART.skin, [[-0.045, 0.266, 0.205], [-0.022, 0.282, 0.212], [-0.004, 0.288, 0.208]], 0.011, 0.0095, seg(8), 6));
    } else if (kind === 'guanyin') {
      // both hands cupped before the waist, holding up a lotus (to receive those who are born here)
      parts.push(...mirror(s => [ell(PART.skin, 0.042, 0.013, 0.036, 0.036 * s, 0.322, 0.21, seg(14), seg(8))]));
      if (hi) for (const s of [1, -1]) for (const o of [-0.02, -0.007, 0.007, 0.02]) parts.push(...tube(PART.skin, [[0.03 * s, 0.322, 0.236 + o * 0.3], [0.012 * s, 0.33, 0.246 + o], [0.004 * s, 0.345, 0.245 + o * 1.1]], 0.0075, 0.006, 6, 5));
      parts.push(...mirror(s => tube(PART.skin, [[0.07 * s, 0.33, 0.215], [0.06 * s, 0.35, 0.225], [0.05 * s, 0.365, 0.222]], 0.0095, 0.008, seg(6), 5)));
    } else {
      // 合掌: palms pressed together before the heart, fingers upright
      parts.push(...mirror(s => [ell(PART.skin, 0.0115, 0.064, 0.034, 0.0118 * s, 0.49, 0.19, seg(10), seg(12), -0.22)]));
      parts.push(...mirror(s => tube(PART.skin, [[0.018 * s, 0.452, 0.212], [0.014 * s, 0.472, 0.222], [0.01 * s, 0.49, 0.224]], 0.008, 0.007, seg(6), 5)));
    }
    if (bodhi) {
      // waist sash of the lower garment, with a golden girdle
      parts.push(lathe(PART.robe, [[radAt(prof, 0.27) + 0.012, 0.25], [radAt(prof, 0.3) + 0.014, 0.3], [radAt(prof, 0.33) + 0.008, 0.335]], seg(36), sx, sz));
      const gird = new THREE.TorusGeometry(1, 0.0075, 5, seg(40)); gird.rotateX(Math.PI / 2); gird.scale((radAt(prof, 0.3) + 0.016) * sx, 1, (radAt(prof, 0.3) + 0.016) * sz); gird.translate(0, 0.3, 0); parts.push(tag(gird, PART.orn));
      // 天衣: a long scarf over both shoulders, looped over the forearms and falling beside the knees to the seat
      for (const s of [1, -1]) {
        const a = arms(s), E = a[2];
        parts.push(...ribbon(PART.scarf, [[0.1 * s, 0.645, -0.07], [0.19 * s, 0.62, -0.035], [(shx + 0.05) * s, 0.565, 0.02], [(shx + 0.08) * s, 0.47, 0.045], [E[0] + 0.035 * s, E[1] - 0.025, E[2] + 0.045], [E[0] + 0.0 * s, E[1] - 0.07, E[2] + 0.09],
          [(shx + 0.08) * s, 0.24, 0.17], [(shx + 0.1) * s, 0.13, 0.2], [(shx + 0.12) * s, 0.03, 0.23]], 0.04, 0.07, seg(30), NSCARF));
      }
      // a fine sash across the breast, from the left shoulder to the right side
      { const pts = [[0.13, 0.62, -0.06], [0.1, 0.645, 0.0]]; for (let k = 0; k <= 6; k++) { const t = k / 6, x = 0.075 - 0.245 * t, y = 0.625 - 0.28 * t; pts.push([x, y, front(x, y, 0.009)]); } pts.push([-0.175, 0.33, -0.02]);
        parts.push(...ribbon(PART.scarf, pts, 0.026, 0.026, seg(24))); }
      // 瓔珞: a jewelled collar, a chain to the breast and a long chain to the waist
      const chain = (y0, depth, w, xs) => { const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8 * 2 - 1, x = u * w, y = y0 - depth * (1 - u * u); pts.push([x, y, front(x, y, 0.01)]); } parts.push(...tube(PART.orn, pts, xs, xs, seg(24), 5)); };
      chain(0.632, 0.035, 0.1, 0.012);
      chain(0.615, 0.13, 0.14, 0.007);
      chain(0.61, 0.25, 0.155, 0.0055);
      parts.push(ell(PART.orn, 0.018, 0.022, 0.01, 0, 0.485, front(0, 0.485, 0.012), seg(10), seg(8)));    // the pendant jewel
    }

    // head: a full, calm face with long-lobed ears; the features are drawn as fine lines of gold in the shader
    { const hd = ell(PART.face, 0.091, 0.106, 0.094, 0, 0.775, 0.005, seg(34), seg(26)), hp = hd.attributes.position;   // 面如滿月: full cheeks and a soft round jaw
      for (let i = 0; i < hp.count; i++) { const y = hp.getY(i), k = Math.exp(-Math.pow((y - 0.737) / 0.03, 2)), kz = hp.getZ(i) > 0 ? 1 : 0.3; hp.setX(i, hp.getX(i) * (1 + 0.1 * k)); hp.setZ(i, hp.getZ(i) * (1 + 0.04 * k * kz)); }
      hd.computeVertexNormals(); parts.push(hd); }
    parts.push(ell(PART.face, 0.0105, 0.027, 0.015, 0, 0.759, 0.087, seg(10), seg(10), -0.2));             // the nose
    parts.push(...mirror(s => [ell(PART.face, 0.006, 0.006, 0.006, 0.0085 * s, 0.745, 0.091, 6, 5)]));    // its wings
    parts.push(...mirror(s => [ell(PART.face, 0.013, 0.07, 0.029, 0.086 * s, 0.738, -0.012, seg(10), seg(10), 0.1)]));
    parts.push(cap(PART.hair, 0.093, 0.1, 0.098, 0, 0.787, -0.006, Math.PI * 0.43, seg(26), seg(10)));
    if (!bodhi) {
      parts.push(ell(PART.hair, 0.052, 0.05, 0.052, 0, 0.885, -0.01, seg(18), seg(12)));        // 肉髻
    } else {
      // 寶髻 like a lotus bud (勢至：頂上肉髻如鉢頭摩花), a jewelled 天冠 round the head
      parts.push(lathe(PART.hair, [[0.001, 0.85], [0.045, 0.86], [0.05, 0.9], [0.035, 0.94], [0.001, 0.965]], seg(18), 1, 1, 0, 0, -0.012));
      const band = new THREE.TorusGeometry(0.087, 0.0065, seg(8), seg(36)); band.rotateX(Math.PI / 2); band.scale(1, 1, 1.07); band.translate(0, 0.832, -0.003); parts.push(tag(band, PART.orn));
      for (const a of [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2]) {
        const g = new THREE.SphereGeometry(1, seg(14), seg(10)), pp = g.attributes.position;
        for (let i = 0; i < pp.count; i++) { const y = pp.getY(i); pp.setX(i, pp.getX(i) * (1 - 0.65 * Math.max(0, y))); }
        g.computeVertexNormals();
        const big = a === 0 ? 1 : Math.abs(a) < 0.5 ? 0.8 : Math.abs(a) < 0.9 ? 0.66 : 0.52;
        g.scale(0.04 * big, 0.064 * big, 0.007); g.translate(0, 0.862 + 0.03 * big, 0); g.rotateY(a); g.translate(Math.sin(a) * 0.089, 0, Math.cos(a) * 0.093 - 0.003); parts.push(tag(g, PART.orn));
      }
      // ribbons of the crown falling behind the ears to the shoulders
      parts.push(...mirror(s => ribbon(PART.scarf, [[0.085 * s, 0.84, -0.03], [0.1 * s, 0.78, -0.05], [0.12 * s, 0.7, -0.05], [0.15 * s, 0.63, -0.03]], 0.014, 0.022, seg(10), NFRONT(0.6))));
      if (kind === 'guanyin') {   // 其天冠中有一立化佛
        parts.push(lathe(PART.face, [[0.001, 0.86], [0.013, 0.862], [0.011, 0.89], [0.012, 0.91], [0.006, 0.918], [0.001, 0.92]], seg(10), 1, 0.5, 0, 0, 0.104), ell(PART.face, 0.008, 0.0095, 0.007, 0, 0.928, 0.104, 8, 6), ell(PART.hair, 0.0045, 0.0045, 0.0045, 0, 0.94, 0.103, 6, 4));
      } else {                    // 於肉髻上有一寶瓶，盛諸光明
        for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832 + 0.26;
          const b = lathe(PART.orn, [[0.001, 0], [0.011, 0.004], [0.013, 0.011], [0.008, 0.019], [0.001, 0.024]], seg(10)); b.translate(Math.sin(a) * 0.096, 0.838, Math.cos(a) * 0.1 - 0.003); parts.push(b); }
        parts.push(lathe(PART.orn, [[0.001, 0.962], [0.018, 0.966], [0.026, 0.984], [0.021, 1.0], [0.01, 1.008], [0.01, 1.02], [0.016, 1.026], [0.001, 1.03]], seg(16), 1, 1, 0, 0, -0.012));
      }
    }
    return mergeGeometries(parts.flat());
  }

  // the material of a body of light: 閻浮檀金色 for the Buddha, 紫金色 for the bodhisattvas
  function holyMat({ robe, face, hair, orn, skin, scarf = '#9fd6ff', kasaya = 0, opacity = 0.7, open = 1.15, spark = 0.7 }) {
    return new THREE.ShaderMaterial({
      uniforms: { ...shared, uRobe: { value: C(robe) }, uFace: { value: C(face) }, uHair: { value: C(hair) }, uOrn: { value: C(orn) }, uSkin: { value: C(skin) }, uScarf: { value: C(scarf) }, uKasaya: { value: kasaya }, uOpacity: { value: opacity }, uGlow: { value: 1 }, uFade: { value: 1 }, uOpen: { value: open }, uSpark: { value: spark } },
      vertexShader: /* glsl */`
        attribute float aPart; varying float vPart; varying vec3 vLocal;
        varying vec3 vN; varying vec3 vViewDir; varying float vDepth; varying vec2 vUv; varying vec3 vCol; varying vec3 vWPos;
        void main(){
          vPart = aPart; vLocal = position; vUv = uv; vCol = vec3(1.0);
          vec4 lp = vec4(position, 1.0); vec3 n = normal;
          #ifdef USE_INSTANCING
            lp = instanceMatrix * lp; n = mat3(instanceMatrix) * n;
          #endif
          vec4 wp = modelMatrix * lp; vWPos = wp.xyz;
          vN = normalize(mat3(modelMatrix) * n);
          vViewDir = normalize(cameraPosition - wp.xyz);
          vec4 mv = viewMatrix * wp; vDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: FS_HEAD + /* glsl */`
        uniform vec3 uRobe; uniform vec3 uFace; uniform vec3 uHair; uniform vec3 uOrn; uniform vec3 uSkin; uniform vec3 uScarf; uniform float uKasaya;
        uniform float uOpacity; uniform float uGlow; uniform float uFade; uniform float uOpen; uniform float uSpark;
        float hash3(vec3 q){ return fract(sin(dot(q, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        varying float vPart; varying vec3 vLocal;
        float ln(float d, float w){ return 1.0 - smoothstep(w * 0.45, w, abs(d)); }
        bool is(float p, float k){ return abs(p - k) < 0.5; }
        void main(){
          vec3 n = normalize(vN);
          float ndv = abs(dot(n, normalize(vViewDir)));
          float f = pow(1.0 - ndv, 2.0);
          float p = vPart; vec3 L = vLocal;
          vec3 base = uRobe;
          if (is(p, 1.0)) base = uFace; else if (is(p, 2.0)) base = uHair; else if (is(p, 3.0)) base = uOrn; else if (is(p, 4.0)) base = uSkin; else if (is(p, 5.0)) base = uScarf; else if (is(p, 6.0)) base = uFace;
          float mark = 0.0, glint = 0.0, urna = 0.0, trim = 0.0, shade = 1.0, eyeM = 0.0, eyeW = 0.0;
          if (is(p, 6.0)) {
            // the torso: for the Buddha the 袈裟 covers the left shoulder and breast, the right shoulder bare (偏袒右肩)
            vec2 e0 = vec2(0.07, 0.645), e1 = vec2(-0.175, 0.37);
            vec2 dir = normalize(e1 - e0), nr = vec2(-dir.y, dir.x);
            float d = dot(L.xy - e0, nr) * sign(dot(vec2(0.08, -0.14), nr));
            float cover = uKasaya * smoothstep(-0.003, 0.003, d);
            float folds = pow(0.5 + 0.5 * sin(d * 95.0 + sin(dot(L.xy, dir) * 14.0) * 0.8), 3.0) * smoothstep(0.01, 0.05, d);
            base = mix(uFace, uRobe, cover);
            glint = cover * folds * 0.3; shade = mix(1.0, 0.8 + 0.2 * folds, cover);
            float col5 = floor(L.x / 0.058), sx = abs(fract(L.x / 0.058) - 0.5), sy = abs(fract(L.y / 0.085 + 0.5 * mod(col5, 2.0)) - 0.5);
            trim = max(trim, cover * smoothstep(0.012, 0.022, d) * (1.0 - smoothstep(0.44, 0.475, max(sx, sy))) * 0.0 + cover * smoothstep(0.012, 0.022, d) * smoothstep(0.455, 0.485, max(sx, sy)) * 0.38);
          } else if (is(p, 0.0)) {
            // the robe over the legs: flowing folds round the knees
            float lap = 1.0 - smoothstep(0.2, 0.26, L.y);
            float fold = lap * pow(0.5 + 0.5 * sin(atan(L.x, L.z - 0.4) * 16.0), 3.0) * smoothstep(0.05, 0.2, L.z) + pow(0.5 + 0.5 * sin(L.y * 140.0 + L.x * 9.0), 4.0) * (1.0 - lap) * 0.6;
            glint = fold * 0.35; shade = 0.8 + 0.2 * fold;
            if (uKasaya > 0.5) { vec2 g = vec2(L.x / 0.062, (L.y + L.z) / 0.09); float gx = abs(fract(g.x) - 0.5), gy = abs(fract(g.y + 0.5 * mod(floor(g.x), 2.0)) - 0.5);
              trim = smoothstep(0.455, 0.485, max(gx, gy)) * 0.36; }
          } else if (is(p, 7.0) || is(p, 8.0)) {
            // falling cloth: folds that run down the drape, a gold border at its hem
            float fold = is(p, 7.0) ? pow(0.5 + 0.5 * sin(vUv.x * 34.0 + vUv.y * 2.5), 3.0) : pow(0.5 + 0.5 * sin(vUv.y * 6.2832 * 3.0 + vUv.x * 18.0), 3.0);
            glint = fold * 0.3; shade = 0.74 + 0.26 * fold;
            if (is(p, 7.0)) trim = smoothstep(0.86, 0.95, vUv.y) * 0.8;
            if (uKasaya > 0.5) { vec2 g = is(p, 7.0) ? vec2(vUv.x * 5.0, vUv.y * 3.0) : vec2(vUv.x * 3.0, vUv.y * 4.0); float gx = abs(fract(g.x) - 0.5), gy = abs(fract(g.y + 0.5 * mod(floor(g.x), 2.0)) - 0.5);
              trim = max(trim, smoothstep(0.45, 0.48, max(gx, gy)) * 0.36); }
          } else if (is(p, 5.0)) {
            // 天衣: soft silk with gold edges and a faint sheen moving along it
            float ex = abs(vUv.y - 0.5) * 2.0;
            trim = smoothstep(0.72, 0.86, ex) * 0.7;
            glint = 0.25 * pow(0.5 + 0.5 * sin(vUv.x * 40.0 - uTime * 0.6), 6.0);
          } else if (is(p, 1.0) && L.y > 0.7 && L.z > 0.045) {
            // a calm face: long brows, eyes half closed and gazing down, a quiet mouth
            float ax = abs(L.x);
            float bx = ax - 0.042;
            float brow = ln(L.y - (0.8045 - 7.0 * bx * bx), 0.0036) * smoothstep(0.005, 0.013, ax) * (1.0 - smoothstep(0.07, 0.08, ax));
            float ex = ax - 0.041, lift = 0.07 * ex;
            float yu = 0.7756 - 10.0 * ex * ex + lift, yl = 0.7716 + 3.0 * ex * ex + lift * 0.6;
            float inE = smoothstep(-0.0005, 0.0005, L.y - yl) * smoothstep(-0.0005, 0.0005, yu - L.y) * (1.0 - smoothstep(0.017, 0.02, abs(ex)));
            float upper = ln(L.y - yu, 0.003) * (1.0 - smoothstep(0.018, 0.023, abs(ex)));
            float lower = ln(L.y - yl, 0.0017) * (1.0 - smoothstep(0.012, 0.017, abs(ex))) * 0.35;
            float lid = ln(L.y - (0.7808 - 8.0 * ex * ex + lift), 0.002) * (1.0 - smoothstep(0.013, 0.018, abs(ex))) * 0.3;
            float iris = inE * (1.0 - smoothstep(0.0065, 0.0095, abs(ex + 0.002)));
            float nost = (1.0 - smoothstep(0.0015, 0.003, length(vec2(ax - 0.0085, L.y - 0.7445)))) * 0.4;
            float xm = L.x;
            float lip = ln(L.y - (0.7292 + 1.5 * xm * xm + 0.0012 * smoothstep(0.009, 0.015, ax)), 0.0023) * (1.0 - smoothstep(0.0155, 0.019, ax)) * 0.72;
            lip += ln(L.y - (0.7232 - 4.0 * xm * xm), 0.002) * (1.0 - smoothstep(0.006, 0.01, ax)) * 0.22;
            mark = max(max(max(brow, upper), max(lower, lid)), max(lip, nost)); eyeM = iris; eyeW = inE * (1.0 - iris);
            // 眉間白毫右旋宛轉: a bright jewel at the centre, its curl turning to the right
            vec2 uq = L.xy - vec2(0.0, 0.7895); float ur = length(uq);
            urna = 1.0 - smoothstep(0.0035, 0.0058, ur);
            float th = atan(uq.y, -uq.x);
            float sp = abs(fract(ur / 0.0026 - th / 6.2832) - 0.5);
            urna = max(urna, (1.0 - smoothstep(0.1, 0.24, sp)) * (1.0 - smoothstep(0.0095, 0.011, ur)) * step(0.004, ur) * 0.9);
          } else if (is(p, 1.0) && L.y > 0.632 && L.y < 0.69 && length(L.xz) < 0.07) {
            float ny = L.y - 0.012 * (1.0 - smoothstep(0.0, 0.06, L.z));
            mark = (ln(ny - 0.643, 0.0024) + ln(ny - 0.655, 0.0024) + ln(ny - 0.667, 0.0022)) * 0.26 * smoothstep(-0.02, 0.03, L.z);   // 頸有三道
          } else if (is(p, 2.0)) {
            // 螺髮: little curls of hair as points of light
            vec3 h = normalize(L - vec3(0.0, 0.78, 0.0));
            vec2 q = vec2(atan(h.x, h.z) * 7.0, acos(clamp(h.y, -1.0, 1.0)) * 22.0);
            float r = length(fract(q) - 0.5);
            glint = (1.0 - smoothstep(0.18, 0.42, r)) * 0.6;
          }
          float lam = 0.5 + 0.5 * max(dot(n, normalize(vec3(0.25, 0.75, 0.6))), 0.0);
          vec3 col = base * (0.3 + 0.78 * lam) * uGlow + mix(base, vec3(1.0, 0.92, 0.7), 0.3) * f * 0.7 + mix(base, vec3(1.0), 0.35) * glint * 0.7;
          col *= shade;
          col = mix(col, vec3(1.35, 1.12, 0.6), clamp(trim, 0.0, 1.0) * 0.75);
          // 八萬四千相好，一一好復有八萬四千光明: fine points of light that come and go over the body
          if (is(p, 6.0) || is(p, 4.0) || is(p, 0.0)) { vec3 q = L * 230.0; float hs = hash3(floor(q)); float dd = length(fract(q) - 0.5);
            col += vec3(1.0, 0.93, 0.72) * step(0.9, hs) * (1.0 - smoothstep(0.12, 0.3, dd)) * pow(0.5 + 0.5 * sin(uTime * 1.6 + hs * 40.0), 4.0) * 0.6 * uSpark; }
          col = mix(col, mix(col, vec3(1.25, 1.2, 1.1), 0.5), eyeW * 0.5);
          col = mix(col, vec3(0.34, 0.15, 0.04), mark * 0.8);          // features in deep gold, softly legible
          col = mix(col, vec3(0.06, 0.12, 0.42), eyeM * 0.85);         // 眼如四大海水，青白分明
          vec3 uc = uSpark > 0.9 ? vec3(1.7, 1.55, 1.3) : 1.2 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + uTime * 0.12));
          col = mix(col, uc, urna);
          float a = clamp(uOpacity + f * 0.22 + (mark + eyeM) * 0.25 + urna + (is(p, 1.0) ? 0.12 : 0.0) + (is(p, 3.0) ? 0.1 : 0.0), 0.0, 1.0);
          col = mix(col, applyFog(col), 0.45);     // the light of the bodies reaches far through the haze
          gl_FragColor = vec4(col, a * uFade);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, side: THREE.FrontSide, depthWrite: true,
    });
  }

  // 圓光: head halo and body halo with rays, all one additive plane
  function haloMat(tint, buddha) {
    return new THREE.ShaderMaterial({
      uniforms: { ...shared, uTint: { value: C(tint) }, uRays: { value: buddha ? 0.55 : 0.3 } },
      vertexShader: `varying vec2 vP; varying float vDepth; void main(){ vP = position.xy; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */`
        uniform float uTime; uniform vec3 uTint; uniform float uRays; uniform float uFogNear; uniform float uFogFar; varying vec2 vP; varying float vDepth;
        void main(){
          vec2 hq = vP - vec2(0.0, 0.78); float hr = length(hq);
          vec2 bq = (vP - vec2(0.0, 0.44)) / vec2(0.47, 0.52); float br = length(bq);
          float ha = atan(hq.y, hq.x), ba = atan(bq.y, bq.x);
          // head halo: a lotus of light with rings of the seven jewels
          float head = (1.0 - smoothstep(0.0, 0.215, hr)) * 0.34;
          head += exp(-pow((hr - 0.205) / 0.008, 2.0)) * 0.75 + exp(-pow((hr - 0.15) / 0.006, 2.0)) * 0.35;
          float petals = pow(0.5 + 0.5 * cos(ha * 16.0), 3.0) * smoothstep(0.11, 0.13, hr) * (1.0 - smoothstep(0.19, 0.2, hr));
          head += petals * 0.2;
          // body halo
          float body = (1.0 - smoothstep(0.55, 1.0, br)) * 0.17;
          body += exp(-pow((br - 0.98) / 0.014, 2.0)) * 0.7 + exp(-pow((br - 0.86) / 0.012, 2.0)) * 0.32 + exp(-pow((br - 0.72) / 0.01, 2.0)) * 0.18;
          body += pow(0.5 + 0.5 * cos(ba * 30.0 + uTime * 0.06), 8.0) * smoothstep(0.86, 0.9, br) * (1.0 - smoothstep(0.96, 0.98, br)) * 0.4;
          // 身諸毛孔演出光明: rays streaming outward, slowly turning
          float rr = length(vP - vec2(0.0, 0.5));
          float ra = atan(vP.y - 0.5, vP.x);
          float rays = pow(0.5 + 0.5 * sin(ra * 36.0 + uTime * 0.05), 14.0) + 0.6 * pow(0.5 + 0.5 * sin(ra * 15.0 - uTime * 0.08 + 1.3), 10.0);
          rays *= smoothstep(0.45, 0.65, rr) * (1.0 - smoothstep(0.9, 1.55, rr)) * 0.28 * uRays;
          float k = max(head, body) + rays;
          vec3 jewel = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + br * 1.7 + uTime * 0.02));
          vec3 col = uTint * k + jewel * (exp(-pow((br - 0.92) / 0.035, 2.0)) + exp(-pow((hr - 0.18) / 0.02, 2.0))) * 0.3;
          col *= 1.0 - 0.45 * smoothstep(uFogNear, uFogFar * 1.3, vDepth);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
  }

  const lights = [];
  const SEVEN7 = ['#ffd27a', '#9ec8ff', '#e8fbff', '#ff9ab0', '#c8a8ff', '#8fe6c8', '#ffb38a'];
  const miniGeo = figureGeo('buddha', false);
  const minis = [];   // 化佛 in the halos, all one instanced mesh
  const SEATS = [
    { key: 'buddha', x: THRONE.x, z: THRONE.z, y: MAIN_SEAT_Y, H: 24 },
    { key: 'guanyin', x: THRONE.x + SIDE_X, z: THRONE.z, y: SIDE_SEAT_Y, H: 17.5 },
    { key: 'shizhi', x: THRONE.x - SIDE_X, z: THRONE.z, y: SIDE_SEAT_Y, H: 17.5 },
  ];
  const BUDDHA_COL = { robe: '#ffab7c', face: '#ffc95e', hair: '#6c90ff', orn: '#fff0c8', skin: '#ffc95e', kasaya: 1, opacity: 0.82, spark: 1 };   // 閻浮檀金色 body, a 袈裟 of soft coral-red light
  const BODHI_COL = { robe: '#ffaccb', face: '#ffc48a', hair: '#92a8ff', orn: '#fff0c4', skin: '#ffb996', scarf: '#8fd2ff', opacity: 0.78 };   // 紫金色；觀音臂如紅蓮花色
  HOLY_KIT = { figureGeo, holyMat, miniGeo, BUDDHA_COL, BODHI_COL };
  for (const st of SEATS) {
    const buddha = st.key === 'buddha';
    const grp = new THREE.Group(); grp.position.set(st.x, st.y, st.z); grp.scale.setScalar(st.H); scene.add(grp);
    const body = new THREE.Mesh(figureGeo(st.key, true), holyMat(buddha ? BUDDHA_COL : BODHI_COL));
    body.renderOrder = 8; grp.add(body);
    const pre = new THREE.Mesh(body.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, depthWrite: true, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8 })); pre.renderOrder = 7.95; grp.add(pre);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4).translate(0, 0.4, 0), haloMat(buddha ? '#ffe2a6' : '#ffd8c0', buddha));
    halo.position.set(0, 0, -0.2); halo.renderOrder = 5; grp.add(halo);
    const glow = glowSprite(buddha ? '#ffc870' : '#ffc8a8', buddha ? 0.3 : 0.35, 1.5); glow.position.set(0, 0.5, -0.1); glow.renderOrder = 4; grp.add(glow);
    const W = (x, y, z) => V(st.x + x * st.H, st.y + y * st.H, st.z + z * st.H);
    // 眉間白毫: the white curl between the brows, the brightest light of all
    lights.push({ p: W(0, 0.787, 0.1), c: buddha ? C('#ffffff', 1.4) : C('#ffe6f0', 0.9), s: buddha ? 2.4 : 1.4, w: 0 });
    if (buddha) {
      lights.push({ p: W(0, 0.85, 0.06), c: C('#ff8a7a', 0.7), s: 1.0, w: 0 });          // 髻珠
      // 圓光中有化佛: small Buddhas round the edge of the body halo and the head halo
      const NB = LOW ? 22 : 36;
      for (let k = 0; k < NB; k++) {
        const a = (k + 0.5) / NB * Math.PI * 1.7 - Math.PI * 0.35;   // over the top and down both sides
        minis.push({ p: W(Math.cos(a) * 0.47 * 0.92, 0.44 + Math.sin(a) * 0.52 * 0.92, -0.17), s: st.H * 0.07 });
        // 一一化佛，亦有眾多無數化菩薩以為侍者
        const b = a + Math.PI * 0.85 / NB;
        if (k < NB - 1) lights.push({ p: W(Math.cos(b) * 0.47 * 0.86, 0.44 + Math.sin(b) * 0.52 * 0.86 + 0.02, -0.16), c: C('#ffc8dc', 0.5), s: 0.9, w: 0.2 });
      }
      const NI = LOW ? 14 : 26;
      for (let k = 0; k < NI; k++) {
        const a = (k + 0.5) / NI * Math.PI * 1.6 - Math.PI * 0.3;
        minis.push({ p: W(Math.cos(a) * 0.47 * 0.78, 0.44 + Math.sin(a) * 0.52 * 0.78, -0.175), s: st.H * 0.05 });
      }
      for (let k = 0; k < (LOW ? 9 : 13); k++) {
        const a = (k + 0.5) / (LOW ? 9 : 13) * Math.PI;
        minis.push({ p: W(Math.cos(a) * 0.178, 0.78 + Math.sin(a) * 0.178, -0.165), s: st.H * 0.032 });
      }
    } else {
      // the halo of each bodhisattva holds 五百化佛
      for (let k = 0; k < (LOW ? 8 : 11); k++) {
        const a = (k + 0.5) / (LOW ? 8 : 11) * Math.PI;
        minis.push({ p: W(Math.cos(a) * 0.178, 0.78 + Math.sin(a) * 0.178, -0.165), s: st.H * 0.034 });
      }
      // 圓光中有五百化佛，如釋迦牟尼: a ring of them round the body halo as well
      const NBb = LOW ? 18 : 28;
      for (let k = 0; k < NBb; k++) {
        const a = (k + 0.5) / NBb * Math.PI * 1.6 - Math.PI * 0.3;
        minis.push({ p: W(Math.cos(a) * 0.43, 0.44 + Math.sin(a) * 0.48, -0.17), s: st.H * 0.055 });
      }
      // crown jewels and 瓔珞 lights
      for (const a of [-1.0, -0.5, 0.5, 1.0]) lights.push({ p: W(Math.sin(a) * 0.094, 0.862, Math.cos(a) * 0.098), c: C(SEVEN7[(a * 2 + 3) % 7 | 0], 0.7), s: 0.4, w: 0 });
      for (let k = 0; k <= 8; k++) { const u = k / 8 * 2 - 1; lights.push({ p: W(u * 0.14, 0.615 - 0.13 * (1 - u * u), 0.128 - 0.05 * u * u), c: C(SEVEN7[k % 7], 0.6), s: 0.32, w: 0 }); }
      if (st.key === 'guanyin') {
        lights.push({ p: W(0, 0.876, 0.104), c: C('#ffe6a0', 0.7), s: 0.6, w: 0 });     // 天冠中的立化佛
        // 手掌作五百億雜蓮華色: a lotus held in the hands, and its light
        const lot = new THREE.Mesh(LOTUS_GEO, petalMat('#ffd6e4', '#fff0f6'));
        lot.position.set(0, 0.338, 0.222); lot.scale.setScalar(0.045); lot.renderOrder = 9; grp.add(lot);
        lights.push({ p: W(0, 0.37, 0.23), c: C('#ffb0c8', 0.8), s: 1.2, w: 0 });
      } else {
        lights.push({ p: W(0, 0.988, -0.012), c: C('#fff2d0', 1.1), s: 1.5, w: 0 });       // 寶瓶盛諸光明
        lights.push({ p: W(0, 0.53, 0.21), c: C('#ffe0b0', 0.6), s: 0.9, w: 0 });          // 合掌
        // 天冠有五百寶蓮華: small lotus lights all round the crown
        for (let k = 0; k < 14; k++) { const a = k / 14 * 6.2832; lights.push({ p: W(Math.sin(a) * 0.094, 0.84, Math.cos(a) * 0.1), c: C(SEVEN7[k % 7], 0.55), s: 0.3, w: 0 }); }
      }
    }
    // 佛菩薩像皆放妙光；其光金色，照諸寶樹: a pool of golden light on the ground before each seat
    lights.push({ p: V(st.x, 1.2, st.z + st.H * 0.9), c: C('#ffd890', 0.12), s: st.H * 1.6, w: 0 });
    holy.push({ key: st.key, x: st.x, z: st.z, y: st.y, H: st.H, grp, body, halo });
  }
  // 華座: each figure sits within its own lotus of six rings, gold at the base, rose at the tips
  const seatSet = lotusSet(SEATS.length, { mat: refPetalMat({ opacity: 0.62, depthWrite: false, glow: 1.2 }), renderOrder: 6, tips: (k, r) => SEATS[k].key === 'buddha' ? (r.ri % 2 ? '#e8849c' : '#f0a0b2') : (r.ri % 2 ? '#f3a6b8' : '#f8c4cf') });
  SEATS.forEach((st, k) => {
    const R = st.H * 0.6;
    seatSet.set(k, new THREE.Matrix4().makeTranslation(st.x, st.y - st.H * 0.07, st.z).multiply(new THREE.Matrix4().makeScale(R, R * 0.48, R)), 1, k * 0.3);
    for (let j = 0; j < 12; j++) { const a = j / 12 * 6.2832; lights.push({ p: V(st.x + Math.sin(a) * 0.55 * st.H, st.y + 0.02 * st.H, st.z + Math.cos(a) * 0.55 * st.H), c: C(SEVEN7[j % 7], 0.45), s: 0.5, w: 0.1 }); }
  });
  const miniMesh = new THREE.InstancedMesh(miniGeo, holyMat({ ...BUDDHA_COL, opacity: 0.6 }), minis.length);
  { const o = new THREE.Object3D(); minis.forEach((m, i) => { o.position.copy(m.p); o.scale.setScalar(m.s); o.updateMatrix(); miniMesh.setMatrixAt(i, o.matrix); }); }
  miniMesh.renderOrder = 7; scene.add(miniMesh);
  minis.forEach(m => lights.push({ p: m.p.clone().add(V(0, m.s * 0.5, 0.2)), c: C('#ffe2a0', 0.22), s: m.s * 1.4, w: 0 }));
  scene.add(glowPoints(lights, { size: 1, twinkle: 0.15 }));
}
function updateStage5(t) {
  for (const h of holy) h.body.material.uniforms.uGlow.value = 1 + 0.06 * Math.sin(t * 0.7 + h.x);
}
