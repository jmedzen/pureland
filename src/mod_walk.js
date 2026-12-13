/* ---------- 經行: 諸上善人俱會一處. Round each pool the people of that land walk slowly, the pool on their right hand
   (右繞), in twos and threes: monks in the 袈裟 and bodhisattvas crowned and hung with light, all of them 真金色 bodies of light ---------- */
// a lighter head on the same body: everything above the neck drawn in toward it, so the figure is not top-heavy
function slimHead(g, k = 0.86) {
  const p = g.attributes.position, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const w = ss(0.58, 0.64, y) * (1 - ss(0.12, 0.17, Math.abs(x)) * (1 - ss(0.66, 0.72, y)));
    if (w <= 0) continue; const s = 1 + (k - 1) * w;
    p.setXYZ(i, x * s, 0.6 + (y - 0.6) * s, z * s);
  }
  p.needsUpdate = true; g.computeBoundingSphere(); return g;
}
const WALK = (() => {
  let seed = 7171; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // every vertex carries its part: 0 robe, 1 golden skin, 2 hair, 3 gold ornament, 4 inner robe
  const tag = (g, part) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k);
    g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(part), 1));
    if (!g.attributes.aAO) g.setAttribute('aAO', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); return g; };
  // a tube whose radius changes along its length (scaled about the curve's own centre ring by ring)
  function tubeR(pts, rf, tseg, rseg, squash = 1) {
    const cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal');
    const g = new THREE.TubeGeometry(cu, tseg, 1, rseg, false), pp = g.attributes.position, c = new THREE.Vector3();
    for (let i = 0; i <= tseg; i++) { cu.getPointAt(i / tseg, c); const r = rf(i / tseg);
      for (let j = 0; j <= rseg; j++) { const k = i * (rseg + 1) + j; pp.setXYZ(k, c.x + (pp.getX(k) - c.x) * r, c.y + (pp.getY(k) - c.y) * r * squash, c.z + (pp.getZ(k) - c.z) * r); } }
    g.computeVertexNormals(); return g;
  }
  const ellG = (rx, ry, rz, x, y, z, ws = 20, hs = 14) => { const g = new THREE.SphereGeometry(1, ws, hs); g.scale(rx, ry, rz); g.translate(x, y, z); return g; };
  // the walkers are the same bodies of light as the 三聖 and the 菩薩 on their lotuses, only standing: the seated form is
  // taken from HOLY_KIT, its crossed legs and seat-cloth set aside, raised to its full height, and a long robe hung from the waist
  function standing(kind) {
    const monk = kind === 'monk';
    const src = HOLY_KIT.figureGeo('shizhi', false);   // the monks too: the same standing body, hands joined, but shaven and unadorned
    const g0 = slimHead(src.index ? src.toNonIndexed() : src.clone(), 0.76);
    { // a standing body is slighter through the shoulders than a seated image: draw the chest and shoulders in a little
      const q = g0.attributes.position, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
      for (let i = 0; i < q.count; i++) { const y = q.getY(i); const w = ss(0.3, 0.46, y) * (1 - ss(0.6, 0.66, y)); if (w > 0) q.setX(i, q.getX(i) * (1 - 0.13 * w)); }
    }
    const pos = g0.attributes.position, part = g0.attributes.aPart, nv = pos.count;
    const keep = [];
    for (let t = 0; t < nv; t += 3) {
      let ymin = 9, ymax = -9, zmax = -9, cx = 0, cy = 0; const pt = part.getX(t);
      for (let k = 0; k < 3; k++) { const y = pos.getY(t + k); ymin = Math.min(ymin, y); ymax = Math.max(ymax, y); zmax = Math.max(zmax, pos.getZ(t + k)); cx += pos.getX(t + k) / 3; cy += y / 3; }
      let drop = false;
      if (pt === 0 && cy < 0.3) drop = true;                 // the crossed legs
      if (pt === 7 && ymin < 0.12) drop = true;              // the cloth over the seat
      if (pt === 4 && ymin < 0.3) drop = true;               // the soles
      if (monk && (pt === 3 || pt === 5)) drop = true;       // a monk wears no crown, no 瓔珞 and no 天衣
      if (monk && pt > 1.9 && pt < 2.6 && (cy < 0.76 || pt > 2.1)) drop = true;        // nor the long hair falling over the shoulders
      if (pt === 6 && ymin < 0.2) drop = true;
      if (pt === 5 && cy < 0.16) drop = true;                // the scarf where it lay on the seat
      if (!drop) keep.push(t);
    }
    const names = Object.keys(g0.attributes);
    const out = new THREE.BufferGeometry();
    for (const nm of names) {
      const a = g0.attributes[nm], is = a.itemSize, arr = new Float32Array(keep.length * 3 * is);
      keep.forEach((t, j) => { for (let k = 0; k < 3 * is; k++) arr[j * 3 * is + k] = a.array[t * is + k]; });
      out.setAttribute(nm, new THREE.BufferAttribute(arr, is));
    }
    const LIFT = 0.8, TOPY = 0.32;
    const op = out.attributes.position, opart = out.attributes.aPart, n = op.count;
    // the torso's girth at the waist, where the robe will hang from
    let x0 = 9, x1 = -9, z0 = 9, z1 = -9;
    for (let i = 0; i < n; i++) { const y = op.getY(i), pp = opart.getX(i); if ((pp === 6 || pp === 0) && y > TOPY - 0.04 && y < TOPY + 0.04) { x0 = Math.min(x0, op.getX(i)); x1 = Math.max(x1, op.getX(i)); z0 = Math.min(z0, op.getZ(i)); z1 = Math.max(z1, op.getZ(i)); } }
    if (x0 > x1) { x0 = -0.2; x1 = 0.2; z0 = -0.14; z1 = 0.14; }
    const rx = (x1 - x0) / 2 * 1.03, rz = (z1 - z0) / 2 * 1.05, cxw = (x0 + x1) / 2, czw = (z0 + z1) / 2;
    const loc = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      let y = op.getY(i);
      loc[i * 4] = op.getX(i); loc[i * 4 + 1] = y; loc[i * 4 + 2] = op.getZ(i); loc[i * 4 + 3] = 0;
      if (monk && opart.getX(i) === 2 && y > 0.84) y = 0.84 + (y - 0.84) * 0.3;   // the shaven head: no topknot
      op.setY(i, y + LIFT);
    }
    out.setAttribute('aLoc', new THREE.BufferAttribute(loc, 4));
    if (!out.attributes.uv) out.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    if (!out.attributes.aAO) out.setAttribute('aAO', new THREE.BufferAttribute(new Float32Array(n * 2).fill(1), 2));
    // the robe: from the waist to the ground, widening a little and falling in long soft folds, a gold border at the hem
    const SEGA = LOW ? 36 : 64, SEGY = LOW ? 10 : 18, H0 = TOPY + LIFT;
    const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const prof = y => { const u = 1 - y / H0; return 1 + 0.1 * ss(0, 0.18, u) + 0.3 * u * u + 0.22 * ss(0.82, 1, u); };   // over the hips, then falling straight, the hem spreading on the ground
    const sk = [], add = (a, y) => {
      const u = 1 - y / H0, fold = (0.02 + 0.06 * Math.pow(u, 0.9)) * Math.sin(a * 11 + Math.sin(a * 3) * 1.2 + u * 0.8) + 0.018 * Math.sin(a * 27 + 1.7) * u;
      const r = prof(y) * (1 + fold), fr = monk ? 1 : 1.04;
      return [cxw + Math.sin(a) * rx * r * fr, y + 0.02, czw + Math.cos(a) * rz * r * (1 + 0.15 * u * Math.max(0, Math.cos(a)))];
    };
    const P = [], U = [], idx = [];
    for (let j = 0; j <= SEGY; j++) { const y = H0 * (1 - j / SEGY); for (let i = 0; i <= SEGA; i++) { const a = i / SEGA * Math.PI * 2; P.push(...add(a, y)); U.push(i / SEGA * 2.6, j / SEGY); } }
    for (let j = 0; j < SEGY; j++) for (let i = 0; i < SEGA; i++) { const a = j * (SEGA + 1) + i, b = a + SEGA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    let skirt = new THREE.BufferGeometry(); skirt.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); skirt.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); skirt.setIndex(idx); skirt.computeVertexNormals();
    const extra = [skirt];
    // a long panel hanging down the front from the girdle (蔽膝), and for the bodhisattvas two ribbons at the hips: they break the line of the robe and move in the step
    const strip = (x, w, len, zOff, ang) => { const NS = 14, Pp = [], Uu = [], Ii = [];
      for (let j = 0; j <= NS; j++) { const y = H0 - 0.03 - len * j / NS, s0 = prof(y);
        for (let i = 0; i <= 1; i++) { const lx = x + (i - 0.5) * w * (1 + 0.25 * j / NS), aa = ang + (lx - x) / (rx * s0);
          Pp.push(cxw + Math.sin(aa) * rx * s0 * 1.08 + (lx - x) * Math.cos(ang) * 0, y, czw + Math.cos(aa) * rz * s0 * 1.12 + zOff); Uu.push(j / NS, i); } }
      for (let j = 0; j < NS; j++) { const a0 = j * 2; Ii.push(a0, a0 + 2, a0 + 1, a0 + 1, a0 + 2, a0 + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Pp, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Uu, 2)); g.setIndex(Ii); g.computeVertexNormals(); return g; };
    const panels = [strip(0, monk ? 0.0 : 0.16, H0 * 0.86, 0.012, 0)];
    if (!monk) panels.push(strip(0, 0.06, H0 * 0.62, 0.0, 1.45), strip(0, 0.06, H0 * 0.62, 0.0, -1.45));
    if (!monk) {   // a girdle of gold at the waist, set with small jewels
      const belt = new THREE.TorusGeometry(1, 0.016, 6, SEGA); belt.rotateX(Math.PI / 2); belt.scale(rx * 1.02, 1, rz * 1.06); belt.translate(cxw, H0 - 0.005, czw);
      extra.push(belt);
    }
    if (!monk) extra.push(...panels);
    const parts = [out];
    extra.forEach((g, gi) => {
      g = g.index ? g.toNonIndexed() : g; const c = g.attributes.position.count, pp = g.attributes.position;
      const pt = gi === 0 ? 7 : (!monk && gi === 1) ? 3 : 5;
      g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(c).fill(pt), 1));
      const lo = new Float32Array(c * 4); for (let i = 0; i < c; i++) { lo[i * 4] = pp.getX(i); lo[i * 4 + 1] = gi === 0 ? 0.05 : TOPY; lo[i * 4 + 2] = pp.getZ(i); }
      g.setAttribute('aLoc', new THREE.BufferAttribute(lo, 4));
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(c * 2), 2));
      for (const nm of Object.keys(out.attributes)) if (!g.attributes[nm]) { const s = out.attributes[nm].itemSize; g.setAttribute(nm, new THREE.BufferAttribute(new Float32Array(c * s).fill(1), s)); }
      for (const nm of Object.keys(g.attributes)) if (!out.attributes[nm]) g.deleteAttribute(nm);
      parts.push(g);
    });
    const mg = mergeGeometries(parts);
    // where the head is, for the 圓光
    let fy = 0, fz = 9, fn = 0; const mp = mg.attributes.position, ma = mg.attributes.aPart;
    for (let i = 0; i < mp.count; i++) if (ma.getX(i) === 1) { fy += mp.getY(i); fz = Math.min(fz, mp.getZ(i)); fn++; }
    mg.userData.head = { y: fn ? fy / fn : 1.55, z: fn ? fz : 0 };
    return mg;
  }
  const geo = { monk: standing('monk'), bodhi: standing('bodhi') }; geo.bodhi2 = geo.bodhi;
  const MONK_COL = { robe: '#ffb347', face: '#ffd08a', hair: '#f6c98c', orn: '#fff0c4', skin: '#ffc98e', scarf: '#ffd68a', kasaya: 1, opacity: 0.84, spark: 0.5 };
  const COLS = {
    monk: { ...MONK_COL, hair: MONK_COL.face, lumen: 1 },
    bodhi: { ...HOLY_KIT.BODHI_COL, robe: '#ff9fd2', hair: '#6f8ff0', face: '#ffd6a0', skin: '#ffc8a4', opacity: 0.84, lumen: 1 },
    bodhi2: { ...HOLY_KIT.BODHI_COL, robe: '#ffc890', scarf: '#ffc0d8', orn: '#ffe2a0', hair: '#6f8ff0', face: '#ffd6a0', skin: '#ffc8a4', opacity: 0.84, lumen: 1 },
  };
  // the same light and cloth as the figures on the lotuses, with the step put into the hem and the 天衣
  const SWAY = /* glsl */`
          {
            float ph = uTime * aW.x + aW.y;
            float lo = pow(max(0.0, 1.0 - lp.y / 1.1), 1.4);
            float side = clamp((lp.x) / 0.2, -1.0, 1.0);
            lp.z += lo * (0.06 * sin(ph) * side - 0.035);
            lp.x += lo * 0.01 * cos(ph);
            lp.y += 0.012 * cos(2.0 * ph);
            if (aPart > 4.5 && aPart < 5.5) { float l2 = smoothstep(1.7, 0.9, lp.y); lp.x += 0.03 * l2 * sin(ph * 0.5 + lp.y * 3.0) * sign(lp.x); lp.z -= 0.05 * l2 * l2; }
          }`;
  const patch = m => {
    const anchor = 'vec4 lp = vec4(position, 1.0); vec3 n = normal;';
    if (!m.vertexShader.includes(anchor)) console.warn('walk: holyMat anchor missing');
    m.vertexShader = 'attribute vec4 aW; uniform float uTime;\n' + m.vertexShader.replace(anchor, anchor + SWAY);
    const fa = 'glint = fold * 0.3; shade = 0.68 + 0.32 * fold;';
    if (m.fragmentShader.includes(fa)) m.fragmentShader = m.fragmentShader.replace(fa, 'glint = fold * 0.34; shade = 0.86 + 0.24 * fold; base *= mix(1.25, 1.02, vUv.y);');
    m.needsUpdate = true; return m;
  };
  const mats = {}, depthMats = {};
  for (const k of Object.keys(COLS)) {
    mats[k] = patch(HOLY_KIT.holyMat(COLS[k]));
    mats[k].side = THREE.DoubleSide;
    depthMats[k] = new THREE.ShaderMaterial({ uniforms: mats[k].uniforms, vertexShader: mats[k].vertexShader,
      fragmentShader: 'void main(){ gl_FragColor = vec4(0.0); }', colorWrite: false, depthWrite: true, side: THREE.DoubleSide, transparent: true });
  }
  // who walks where: round the great pool and round each of the eight, a little outside the railing
  const POOLS = [{ x: 0, z: 0, h: P, far: 0 }, ...GRADE_POOLS.map(q => ({ x: q.x, z: q.z, h: q.hx, far: Math.hypot(q.x, q.z) > 200 }))];
  const walkers = [];
  POOLS.forEach((pl, pi) => {
    if (LOW && pl.far) return;
    const groups = pi === 0 ? 4 : (pl.far ? 2 : 3);
    for (let g = 0; g < groups; g++) {
      const size = 2 + (rnd() < 0.35 ? 1 : 0), s0 = (g + rnd() * 0.5) / groups;
      for (let k = 0; k < size; k++) {
        const bodhi = rnd() < 0.55;
        walkers.push({ pl, s0, lane: (k - (size - 1) / 2) * 0.95, lag: k === 1 ? 0.35 : 0, bodhi, kind: bodhi ? (rnd() < 0.5 ? 'bodhi' : 'bodhi2') : 'monk', hue: rnd(), H: 0.98 + rnd() * 0.08, stride: 0.52 + rnd() * 0.08, ph: rnd() * 6.28 });
      }
    }
  });
  const meshes = {};
  for (const kind of ['monk', 'bodhi', 'bodhi2']) {
    const list = walkers.filter(w => w.kind === kind); if (!list.length) continue;
    const aW = new Float32Array(list.length * 4);
    const SPEED = 0.42;   // slow: the walking of those who are thinking of the Buddha
    list.forEach((w, i) => { w.mi = i; aW.set([SPEED / w.stride * Math.PI, w.ph, w.bodhi ? 1 : 0, w.hue], i * 4); });
    const g = geo[kind].clone(); g.setAttribute('aW', new THREE.InstancedBufferAttribute(aW, 4));
    const m = new THREE.InstancedMesh(g, mats[kind], list.length); m.frustumCulled = false; m.renderOrder = 6; scene.add(m);
    const dm = new THREE.InstancedMesh(g, depthMats[kind], list.length); dm.frustumCulled = false; dm.renderOrder = 5.9; dm.instanceMatrix = m.instanceMatrix; scene.add(dm);
    meshes[kind] = m; list.forEach(w => w.mesh = m);
  }
  // the 圓光 behind each head, faint for the monks, a clear ring for the bodhisattvas
  const halo = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 40), new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: /* glsl */`attribute float aB; varying vec2 vP; varying float vB; varying float vDepth;
      void main(){ vP = position.xy; vB = aB; vec4 mv = viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform float uFogNear; uniform float uFogFar; varying vec2 vP; varying float vB; varying float vDepth;
      void main(){
        float r = length(vP), a = atan(vP.y, vP.x);
        vec3 seven = 0.5 + 0.5 * cos(6.2832 * (a / 6.2832 + uTime * 0.03 + vec3(0.0, 0.33, 0.67)));
        float ring = exp(-pow((r - 0.86) / 0.05, 2.0)) * (0.35 + 0.65 * vB);
        float fill = (1.0 - smoothstep(0.15, 1.0, r)) * 0.36;
        vec3 c = vec3(1.0, 0.9, 0.68) * fill + mix(vec3(1.0, 0.86, 0.55), seven, 0.45) * ring;
        float al = clamp(fill + ring * 0.9, 0.0, 1.0) * (1.0 - smoothstep(0.95, 1.0, r)) * (1.0 - 0.7 * smoothstep(uFogNear, uFogFar, vDepth));
        gl_FragColor = vec4(c * al, al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  }), walkers.length);
  halo.geometry.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(walkers.map(w => w.bodhi ? 1 : 0)), 1));
  halo.frustumCulled = false; halo.renderOrder = 7; scene.add(halo);
  walkers.forEach((w, i) => w.hi = i);
  const auras = walkers.map(w => { const sp = glowSprite(w.bodhi ? '#fff0d8' : '#ffe6c0', 1.0, 3.2, 0.2); sp.renderOrder = 5; scene.add(sp); return sp; });
  // the path: a square with round corners a few paces outside the pool's railing, walked by arc length
  const R0 = 3.6, RC = 5.5;
  function onPath(pl, lane, s, out) {
    const H = pl.h + R0 + lane, a = H - RC, side = 2 * a, arc = Math.PI / 2 * RC, per = 4 * (side + arc);
    let d = ((s % per) + per) % per, x, z, tx, tz;
    // start at the middle of the near (south) side and walk so that the pool is on the right: toward -x on the south side
    const seg = Math.floor(d / (side + arc)), r = d - seg * (side + arc);
    let lx, lz, ltx, ltz;
    if (r < side) { lx = a - r; lz = H; ltx = -1; ltz = 0; }
    else { const th = (r - side) / RC; lx = -a - Math.sin(th) * RC; lz = a + Math.cos(th) * RC; ltx = -Math.cos(th); ltz = -Math.sin(th); }
    // rotate the south side's frame to the others (south → west → north → east)
    const ang = seg * Math.PI / 2, c = Math.cos(ang), sn = Math.sin(ang);
    x = lx * c - lz * sn; z = lx * sn + lz * c; tx = ltx * c - ltz * sn; tz = ltx * sn + ltz * c;
    out.x = pl.x + x; out.z = pl.z + z; out.tx = tx; out.tz = tz; out.per = per; return out;
  }
  // 下足時，有金剛摩尼花，布散一切: where a bodhisattva sets down a foot, a flower of light opens on the ground and slowly fades
  const BW = walkers.filter(w => w.bodhi), KS = 4;
  const fg = new THREE.BufferGeometry(), fpos = new Float32Array(BW.length * KS * 3), fdat = new Float32Array(BW.length * KS * 2);
  fg.setAttribute('position', new THREE.BufferAttribute(fpos, 3)); fg.setAttribute('aD', new THREE.BufferAttribute(fdat, 2));
  const fmat = new THREE.ShaderMaterial({
    uniforms: { ...shared, uScale: { value: innerHeight * 0.5 } },
    vertexShader: /* glsl */`uniform float uScale; attribute vec2 aD; varying vec2 vD; varying float vDepth;
      void main(){ vD = aD; vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.0); vDepth = -mv.z;
        float grow = smoothstep(0.0, 0.5, aD.x), fade = 1.0 - smoothstep(1.8, 4.6, aD.x);
        gl_PointSize = clamp(0.42 * (0.5 + 0.5 * grow) * uScale / max(vDepth, 0.5), 0.0, 140.0) * step(0.001, fade);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`uniform float uFogNear; uniform float uFogFar; varying vec2 vD; varying float vDepth;
      void main(){
        // a flat open flower seen from above and aslant: eight petals of light round a gold heart
        vec2 p = (gl_PointCoord - 0.5) * 2.0; p.y *= 1.7;
        float r = length(p), a = atan(p.y, p.x);
        float pet = smoothstep(0.08, 0.0, r - (0.55 + 0.35 * pow(abs(cos(a * 4.0)), 0.6)));
        vec3 jw = 0.5 + 0.5 * cos(6.2832 * (vD.y + vec3(0.0, 0.33, 0.67)));
        vec3 c = mix(mix(jw, vec3(1.0), 0.45), vec3(1.0, 0.85, 0.5), smoothstep(0.3, 0.1, r));
        float fade = (1.0 - smoothstep(1.8, 4.6, vD.x)) * smoothstep(0.0, 0.3, vD.x) * (1.0 - 0.8 * smoothstep(uFogNear, uFogFar, vDepth));
        float al = pet * (0.35 + 0.4 * smoothstep(0.9, 0.2, r)) * fade;
        if (al < 0.01) discard;
        gl_FragColor = vec4(c * al, al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  glowPointMats.push(fmat);
  const flowers = new THREE.Points(fg, fmat); flowers.frustumCulled = false; flowers.renderOrder = 5; scene.add(flowers);
  const o = new THREE.Object3D(), q = new THREE.Object3D(), m4 = new THREE.Matrix4(), pt = {}, pf = {};
  const SPD = 0.42;
  function update(t) {
    for (const w of walkers) {
      // walkers of the same group keep together: the outer one a step behind the inner
      const sNow = (w.s0 * 4 * (2 * (w.pl.h + R0 - RC) + Math.PI / 2 * RC)) + t * SPD - w.lag;
      onPath(w.pl, w.lane, sNow, pt);
      if (w.bodhi) {
        const bi = BW.indexOf(w), k0 = Math.floor(sNow / w.stride);
        for (let k = 0; k < KS; k++) {
          const sk = (k0 - k) * w.stride, side = ((k0 - k) & 1) ? 0.1 : -0.1;
          onPath(w.pl, w.lane, sk, pf);
          const j = bi * KS + k, rx = -pf.tz, rz = pf.tx;   // the walker's right, to put each foot to its side
          fpos[j * 3] = pf.x + rx * side; fpos[j * 3 + 1] = 0.03; fpos[j * 3 + 2] = pf.z + rz * side;
          fdat[j * 2] = (sNow - sk) / SPD; fdat[j * 2 + 1] = w.hue + k0 * 0.0;
        }
      }
      let tx = pt.tx, tz = pt.tz;
      // keep the pool on the right hand: (-tz, tx) is the right of one facing (tx, tz)
      if ((w.pl.x - pt.x) * -tz + (w.pl.z - pt.z) * tx < 0) { tx = -tx; tz = -tz; }
      o.position.set(pt.x, 0.0, pt.z); o.rotation.set(0, Math.atan2(tx, tz), 0); o.scale.setScalar(w.H); o.updateMatrix();
      w.mesh.setMatrixAt(w.mi, o.matrix); w.x = pt.x; w.z = pt.z; w.yaw = Math.atan2(tx, tz);
      const hd = geo[w.kind].userData.head; q.position.set(0, hd.y + 0.03, hd.z - 0.1); q.scale.setScalar(w.bodhi ? 0.27 : 0.22); q.updateMatrix();
      halo.setMatrixAt(w.hi, m4.multiplyMatrices(o.matrix, q.matrix));
      auras[w.hi].position.set(pt.x, 1.05 * w.H, pt.z);
    }
    fg.attributes.position.needsUpdate = true; fg.attributes.aD.needsUpdate = true;
    for (const k in meshes) meshes[k].instanceMatrix.needsUpdate = true; halo.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { walkers, update, meshes };
})();
window.__WALK = WALK;

