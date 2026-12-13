p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)

# 1. where the halls stand: most are homes one would love to live in, some are the tall 寶樓 of old
rep("""    const s = 0.95 + rnd() * 0.5;
    if (spots.some(o => Math.hypot(o.x - x, o.z - z) < 10.5 * Math.max(s, o.s))) continue;
    spots.push({ x, y: 0, z, v: Math.floor(rnd() * 3), s, lit: true });""",
"""    const home = rnd() < 0.68, s = home ? 0.9 + rnd() * 0.3 : 0.95 + rnd() * 0.5, rr = (home ? 15.5 : 5.2) * s;
    if (home && Math.min(Math.abs(x), Math.abs(z)) < 8 + rr * 0.8) continue;
    if (spots.some(o => Math.hypot(o.x - x, o.z - z) < rr + (o.home !== undefined ? o.rr : 5.2 * o.s))) continue;
    spots.push(home ? { x, y: 0, z, v: 3 + Math.floor(rnd() * 2), s, lit: true, home: true, rr } : { x, y: 0, z, v: Math.floor(rnd() * 3), s, lit: true, rr });""")
rep("""    if (Math.abs(x) < 60 && z < 0) continue;
    spots.push({ x, y: 0, z, v: 1 + Math.floor(rnd() * 2), s: 1.6 + rnd() * 1.8 });""",
"""    if (Math.abs(x) < 60 && z < 0) continue;
    if (i % 2) spots.push({ x, y: 0, z, v: 3 + Math.floor(rnd() * 2), s: 1.3 + rnd() * 0.8, home: true, far: true });
    else spots.push({ x, y: 0, z, v: 1 + Math.floor(rnd() * 2), s: 1.6 + rnd() * 1.8 });""")

# 2. the homes themselves
rep("  const PAGD = PAG.map(pagodaDetail);", r"""  const PAGD = PAG.map(pagodaDetail);

  /* 樓閣 one would love to live in: a courtyard home (庭院) and a two-storey garden hall (水榭樓閣),
     of the seven jewels, light and clear. Halls with open verandas and lattice windows lit warm from within,
     sweeping roofs of coloured glaze, a pond and flowering trees in the court, steps of white jade. */
  function roofGeo(w, d, h, o, lift, M = 10, R = 7) {
    const pos = [], uv = [], idx = [], ex = w + o, ez = d + o, rx = Math.max(w - d, 0.1) + 0.12, rz = 0.05, NP = 4 * M;
    const per = (ax, az, t) => { const k = Math.floor(t) % 4, f = t - Math.floor(t);
      return k === 0 ? [-ax + 2 * ax * f, az] : k === 1 ? [ax, az - 2 * az * f] : k === 2 ? [ax - 2 * ax * f, -az] : [-ax, -az + 2 * az * f]; };
    for (let r = 0; r <= R; r++) {
      const t = r / R, ax = ex + (rx - ex) * t, az = ez + (rz - ez) * t, y = h * Math.pow(t, 1.5);
      for (let i = 0; i < NP; i++) {
        const tt = i / M, f = tt - Math.floor(tt), side = Math.floor(tt) % 2 ? 2 * ez : 2 * ex;
        const dc = Math.min(f, 1 - f) * side, corner = Math.pow(Math.max(0, 1 - dc / (2.6 + o)), 2);
        const [x, z] = per(ax, az, tt);
        pos.push(x, y + lift * corner * Math.pow(1 - t, 1.6), z); uv.push(i / NP, t);
      }
    }
    for (let r = 0; r < R; r++) for (let i = 0; i < NP; i++) { const a = r * NP + i, b = r * NP + (i + 1) % NP; idx.push(a, b, a + NP, b, b + NP, a + NP); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return g.toNonIndexed();
  }
  function homeGeo(kind) {
    const parts = [], halls = [];
    const add = (g, part, n = 0) => { if (g.index) g = g.toNonIndexed(); const c = g.attributes.position.count; g.setAttribute('aPart', new THREE.Float32BufferAttribute(new Float32Array(c).fill(part), 1)); g.setAttribute('aN', new THREE.Float32BufferAttribute(new Float32Array(c).fill(n), 1)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(c * 2), 2)); parts.push(g); };
    const box = (x, y, z, w, h, d, part) => add(new THREE.BoxGeometry(w, h, d).translate(x, y, z), part);
    const col = (x, z, y0, y1, r = 0.17) => add(new THREE.CylinderGeometry(r * 0.9, r, y1 - y0, 10, 1, true).translate(x, (y0 + y1) / 2, z), 1);
    // a wall panel between two points, with its bays of lattice windows and a door in the middle
    const wall = (x0, z0, x1, z1, y0, y1, bays) => { const L = Math.hypot(x1 - x0, z1 - z0); const g = new THREE.PlaneGeometry(L, y1 - y0); g.rotateY(-Math.atan2(z1 - z0, x1 - x0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); add(g, 0, bays); };
    const hall = (cx, cz, hw, hd, y0, y1, { porch = 1.3, rot = false, roofH = 2.6, over = 1.5, lift = 0.75, front = 'z' } = {}) => {
      const bw = Math.max(1, Math.round(hw * 2 / 2.4)), bd = Math.max(1, Math.round(hd * 2 / 2.4));
      // walls set back under the eaves; a veranda of pillars in front
      const fz = front === 'z' ? porch : 0, fx = front === 'x' ? porch : front === '-x' ? -porch : 0;
      const wx0 = cx - hw + Math.max(0, -fx), wx1 = cx + hw - Math.max(0, fx), wz0 = cz - hd, wz1 = cz + hd - fz;
      wall(wx0, wz1, wx1, wz1, y0, y1, front === 'z' ? bw : Math.max(1, bw - 1));
      wall(wx1, wz0, wx0, wz0, y0, y1, bw);
      wall(wx1, wz1, wx1, wz0, y0, y1, front === 'x' ? bd : Math.max(1, bd - 1));
      wall(wx0, wz0, wx0, wz1, y0, y1, front === '-x' ? bd : Math.max(1, bd - 1));
      box(cx, y1 + 0.08, cz, hw * 2 + 0.3, 0.16, hd * 2 + 0.3, 3);                    // the gilded beam under the eaves
      for (let i = 0; i <= bw; i++) { const x = cx - hw + i * hw * 2 / bw; col(x, cz + hd, y0, y1); col(x, cz - hd, y0, y1); }
      for (let i = 1; i < bd; i++) { const z = cz - hd + i * hd * 2 / bd; col(cx - hw, z, y0, y1); col(cx + hw, z, y0, y1); }
      const r = rot ? roofGeo(hd, hw, roofH, over, lift).rotateY(Math.PI / 2) : roofGeo(hw, hd, roofH, over, lift);
      add(r.translate(cx, y1 + 0.16, cz), 2);
      const rl = rot ? hd * 2 - hw * 2 : hw * 2 - hd * 2, ry = y1 + 0.16 + roofH;
      const ridge = new THREE.CylinderGeometry(0.1, 0.1, Math.max(0.5, rl + 0.4), 8, 1, true).rotateZ(Math.PI / 2); if (rot) ridge.rotateY(Math.PI / 2); add(ridge.translate(cx, ry + 0.06, cz), 3);
      for (const sg of [-1, 1]) { const e = Math.max(0.25, rl / 2 + 0.2); const k = new THREE.SphereGeometry(0.2, 10, 8).scale(0.8, 1.3, 0.8); add(k.translate(cx + (rot ? 0 : sg * e), ry + 0.2, cz + (rot ? sg * e : 0)), 3); }
      halls.push([cx, (y0 + y1) / 2, cz, Math.max(hw, hd)]);
    };
    const tree = (x, z, h, r) => { add(new THREE.CylinderGeometry(0.12, 0.2, h, 7, 1, true).translate(x, 0.6 + h / 2, z), 3); for (const [dx, dy, dz, k] of [[0, 0, 0, 0.62], [0.62, -0.3, 0.3, 0.5], [-0.6, -0.25, -0.3, 0.52], [0.1, 0.45, -0.2, 0.46], [-0.3, -0.1, 0.62, 0.44], [0.35, 0.1, -0.6, 0.42], [-0.55, 0.3, 0.3, 0.4]]) add(new THREE.IcosahedronGeometry(r * k, 1).translate(x + dx * r, 0.6 + h + dy * r, z + dz * r), 7); };
    const pond = (x, z, hx, hz) => { add(new THREE.PlaneGeometry(hx * 2, hz * 2).rotateX(-Math.PI / 2).translate(x, 0.63, z), 6); for (const [sx, sz, w, d] of [[0, 1, hx * 2 + 0.5, 0.25], [0, -1, hx * 2 + 0.5, 0.25], [1, 0, 0.25, hz * 2], [-1, 0, 0.25, hz * 2]]) box(x + sx * (hx + 0.12), 0.7, z + sz * (hz + 0.12), w, 0.16, d, 3); };
    const steps = (x, z, w, n, dir = 1) => { for (let k = 0; k < n; k++) { const top = 0.6 - (k + 1) * 0.6 / (n + 1); box(x, top / 2, z + dir * (k + 0.5) * 0.5, w, top, 0.5, 4); } };
    const rail = (x0, z0, x1, z1, y, n) => { for (let i = 0; i <= n; i++) col(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, y, y + 0.85, 0.06); const L = Math.hypot(x1 - x0, z1 - z0); const b = new THREE.BoxGeometry(L, 0.09, 0.09); b.rotateY(-Math.atan2(z1 - z0, x1 - x0)); add(b.translate((x0 + x1) / 2, y + 0.85, (z0 + z1) / 2), 3); };
    if (kind === 0) {
      // 庭院: a courtyard home. The main hall at the back with its veranda, two wings, a gate, a pond and flowering trees
      box(0, 0.3, 0, 24, 0.6, 22, 4);
      steps(0, 11, 4.2, 3);
      hall(0, -6, 6.4, 3.6, 0.6, 4.0, { roofH: 2.9, over: 1.7, lift: 0.9 });
      hall(-8.2, 2.6, 2.6, 4.2, 0.6, 3.3, { rot: true, front: 'x', porch: 1.0, roofH: 2.0, over: 1.2, lift: 0.6 });
      hall(8.2, 2.6, 2.6, 4.2, 0.6, 3.3, { rot: true, front: '-x', porch: 1.0, roofH: 2.0, over: 1.2, lift: 0.6 });
      // the gate: two pillars under a small roof
      col(-1.7, 10.2, 0.6, 3.4, 0.2); col(1.7, 10.2, 0.6, 3.4, 0.2); col(-1.7, 9.0, 0.6, 3.4, 0.2); col(1.7, 9.0, 0.6, 3.4, 0.2);
      add(roofGeo(1.9, 0.75, 1.3, 0.9, 0.45, 8, 5).translate(0, 3.5, 9.6), 2); box(0, 3.45, 9.6, 3.8, 0.14, 1.6, 3);
      // a low white wall all round, capped in gold
      for (const [x0, z0, x1, z1] of [[-11.6, 10.4, -2.0, 10.4], [2.0, 10.4, 11.6, 10.4], [-11.6, -10.4, -11.6, 10.4], [11.6, -10.4, 11.6, 10.4], [-11.6, -10.4, 11.6, -10.4]]) {
        wall(x0, z0, x1, z1, 0.6, 2.0, 0); const L = Math.hypot(x1 - x0, z1 - z0); const b = new THREE.BoxGeometry(L + 0.3, 0.22, 0.5); b.rotateY(-Math.atan2(z1 - z0, x1 - x0)); add(b.translate((x0 + x1) / 2, 2.1, (z0 + z1) / 2), 2);
      }
      add(new THREE.PlaneGeometry(1.6, 13).rotateX(-Math.PI / 2).translate(0, 0.62, 3.5), 3);   // the golden path through the court
      pond(-3.4, 3.2, 1.9, 2.2); pond(3.4, 3.2, 1.9, 2.2);
      tree(-4.8, 7.6, 1.8, 1.25); tree(4.8, 7.6, 1.8, 1.25); tree(-9.6, -8.6, 2.2, 1.4); tree(9.6, -8.6, 2.2, 1.4);
    } else {
      // 水榭樓閣: a two-storey hall with a balcony all round, looking over a pond and a garden
      box(0, 0.3, 0, 22, 0.6, 20, 4);
      steps(0, 10, 4.2, 3);
      // ground floor: walls set back, a veranda of pillars all round
      wall(-4.8, 1.4, 4.8, 1.4, 0.6, 3.8, 4); wall(4.8, -5.8, -4.8, -5.8, 0.6, 3.8, 4); wall(4.8, 1.4, 4.8, -5.8, 0.6, 3.8, 3); wall(-4.8, -5.8, -4.8, 1.4, 0.6, 3.8, 3);
      for (let i = 0; i <= 5; i++) { const x = -6.2 + i * 2.48; col(x, 2.8, 0.6, 3.8); col(x, -7.2, 0.6, 3.8); }
      for (let i = 1; i < 4; i++) { const z = 2.8 - i * 2.5; col(-6.2, z, 0.6, 3.8); col(6.2, z, 0.6, 3.8); }
      // the lower eave and balcony floor, its railing
      add(roofGeo(6.2, 5.0, 0.9, 1.3, 0.5, 10, 4).translate(0, 3.8, -2.2), 2);
      box(0, 4.62, -2.2, 12.8, 0.18, 10.4, 4);
      rail(-6.3, 3.0, 6.3, 3.0, 4.7, 9); rail(-6.3, -7.4, 6.3, -7.4, 4.7, 9); rail(-6.3, 3.0, -6.3, -7.4, 4.7, 7); rail(6.3, 3.0, 6.3, -7.4, 4.7, 7);
      hall(0, -2.2, 4.6, 3.4, 4.7, 7.5, { porch: 0, roofH: 2.8, over: 1.8, lift: 0.95 });
      // the garden: a broad pond with a little bridge, flowering trees, a small pavilion
      pond(0, 6.6, 5.0, 1.7);
      box(0, 0.95, 6.6, 1.6, 0.14, 4.2, 3); rail(-0.85, 4.6, -0.85, 8.6, 0.95, 4); rail(0.85, 4.6, 0.85, 8.6, 0.95, 4);
      for (const sx of [-1, 1]) { const x = sx * 8.6, z = 6.2; for (const [a, b] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) col(x + a, z + b, 0.6, 2.9, 0.12); add(roofGeo(1.25, 1.25, 1.5, 0.8, 0.5, 8, 5).translate(x, 3.0, z), 2); box(x, 2.95, z, 2.7, 0.12, 2.7, 3); }
      tree(-8.8, -7.6, 2.4, 1.5); tree(8.8, -7.6, 2.4, 1.5); tree(-8.8, 1.2, 1.8, 1.2); tree(8.8, 1.2, 1.8, 1.2);
      halls.push([0, 2.2, -2.2, 4.8]);
    }
    const g = mergeGeometries(parts);
    g.userData = { halls };
    return g;
  }
  const HOME = [homeGeo(0), homeGeo(1)];
  const homeMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: VS_COMMON.replace('varying vec3 vN;', 'attribute float aPart; attribute float aN; varying float vPart; varying float vBays; varying vec3 vN;').replace('vUv = uv;', 'vUv = uv; vPart = aPart; vBays = aN;'),
    fragmentShader: FS_HEAD + /* glsl */`
      varying float vPart; varying float vBays;
      void main(){
        vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
        float f = pow(1.0 - abs(dot(n, normalize(vViewDir))), 2.2);
        vec3 gold = vec3(1.0, 0.8, 0.46), pearl = vec3(1.0, 0.96, 0.9), coral = vec3(1.0, 0.58, 0.5), jade = vec3(1.0, 0.98, 0.95);
        vec3 warmL = vec3(1.0, 0.85, 0.6) * (0.95 + 0.08 * sin(uTime * 1.1 + vWPos.x * 0.3));
        vec3 col; float a;
        if (vPart < 0.5) {                                  // walls: pearl, faintly of the jewel, lit within
          col = mix(pearl, vCol, 0.22) * 0.88; a = 0.5;
          float t = vUv.y;
          if (vBays > 0.5) {
            float u = vUv.x * vBays, bi = floor(u), bu = fract(u) - 0.5;
            float mid = step(abs(bi - (vBays - 1.0) * 0.5), 0.6);
            float door = mid * step(abs(bu), 0.33) * step(t, 0.8);
            float win = (1.0 - mid) * step(abs(bu), 0.36) * step(0.3, t) * step(t, 0.8);
            float gu = abs(fract(bu * 9.0) - 0.5), gv = abs(fract(t * 11.0) - 0.5);
            float lat = 1.0 - smoothstep(0.09, 0.17, min(gu, gv));
            float dl = door * (1.0 - smoothstep(0.08, 0.15, min(abs(fract(bu * 4.0) - 0.5), abs(fract(t * 5.0) - 0.5))));
            col = mix(col, warmL, door); a = mix(a, 0.32, door);
            col = mix(col, gold, dl * 0.7); a = mix(a, 0.8, dl * 0.7);
            col = mix(col, mix(warmL * 0.95, gold, lat), win); a = mix(a, mix(0.34, 0.82, lat), win);
            float frame = step(0.46, abs(bu)) + step(0.9, t) + (1.0 - step(0.06, t));
            col = mix(col, gold, min(frame, 1.0)); a = mix(a, 0.82, min(frame, 1.0));
          } else { float cap = step(0.86, t); col = mix(col, gold, cap); a = mix(a + 0.12, 0.82, cap); }
        } else if (vPart < 1.5) { col = coral * 0.92; a = 0.74; }                      // pillars of red coral
        else if (vPart < 2.5) {                                                       // roofs of coloured glaze, golden hips and eaves
          float tiles = pow(abs(sin(vUv.x * 3.1416 * 150.0)), 5.0);
          float eave = 1.0 - smoothstep(0.0, 0.07, vUv.y);
          col = vCol * 0.82 + vec3(0.1) * tiles; a = 0.7 + tiles * 0.08;
          col = mix(col, gold * 1.05, eave); a = mix(a, 0.88, eave);
        }
        else if (vPart < 3.5) { col = gold; a = 0.86; }
        else if (vPart < 4.5) { col = jade * 0.92; a = 0.52; }                         // white jade platforms and steps
        else if (vPart < 6.5) { float sp = pow(0.5 + 0.5 * sin(vWPos.x * 3.0 + uTime * 1.2) * sin(vWPos.z * 2.6 - uTime), 8.0);
          col = vec3(0.4, 0.82, 0.88) * 0.8 + vec3(1.0, 0.96, 0.85) * sp; a = 0.72; }  // a pond of 八功德水
        else { float bl = pow(0.5 + 0.5 * sin(vWPos.x * 9.0) * sin(vWPos.y * 8.0 + 1.3) * sin(vWPos.z * 7.0), 6.0); col = mix(vec3(1.0, 0.72, 0.84), mix(vCol, vec3(1.0), 0.45), 0.35) + vec3(1.0, 0.95, 0.9) * bl * 0.5; a = 0.6; }   // flowering trees
        col += mix(col, vec3(1.0), 0.5) * f * 0.7 + col * 0.12 * max(n.y, 0.0);
        gl_FragColor = vec4(applyFog(col), clamp(a + f * 0.12, 0.0, 1.0));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  const ROOFC = ['#4f8dff', '#46c9a0', '#ffbc3a', '#b98cff', '#ff8fa8', '#5fd0ff', '#ffcf6a'];
  HOME.forEach((g, hv) => {
    const list = spots.filter(o => o.home && o.v === 3 + hv);
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(g, homeMat, list.length);
    list.forEach((o, i) => {
      const rot = Math.round(Math.atan2(-o.x, -o.z) / (Math.PI / 2)) * (Math.PI / 2);   // each home faces the great pool
      m.compose(p.set(o.x, o.y, o.z), q.setFromAxisAngle(UP, rot), sc.setScalar(o.s)); mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, C(ROOFC[Math.floor(rnd() * ROOFC.length)], 0.95));
      if (o.far) return;
      towers.push({ x: o.x, z: o.z, r: 11 * o.s });
      for (const [hx, hy, hz, hr] of g.userData.halls) {
        const c = Math.cos(rot), s2 = Math.sin(rot), wx = o.x + (hx * c + hz * s2) * o.s, wz = o.z + (-hx * s2 + hz * c) * o.s;
        lights.push({ p: new THREE.Vector3(wx, (hy + 0.6) * o.s, wz), c: warm.clone().multiplyScalar(0.4), s: hr * o.s * 1.5, w: 0 });
      }
    });
    mesh.renderOrder = 4; scene.add(mesh);
  });""")
# the 寶樓 variants must leave the homes alone
rep("    const list = spots.filter(o => o.v === v && !!o.lit === lit);", "    const list = spots.filter(o => !o.home && o.v === v && !!o.lit === lit);")
open(p,'w',encoding='utf-8').write(s)
print('ok')
