/* ---------- 觀經第八觀：一一樹下亦有三蓮華，諸蓮華上各有一佛二菩薩像，遍滿彼國 ---------- */
/* ---------- 觀經第五觀：其摩尼水流注華間，尋樹上下 ---------- */
const treeTriads = [];
const V7 = (x, y, z) => new THREE.Vector3(x, y, z);
{
  const ROWS = LOW ? 1 : 2;                              // the inner rows carry the three lotuses
  const host = trees.filter(t => t.row < ROWS);
  const HB = 1.25, HP = 1.02;                            // seated heights: the Buddha, the two bodhisattvas
  const slots = [];
  host.forEach(tr => {
    const a = tr.side * Math.PI / 2, nx = -Math.sin(a), nz = -Math.cos(a);   // facing inward, toward the path
    const lx = nz, lz = -nx;                             // the figures' own left
    const cx = tr.x + nx * 2.0, cz = tr.z + nz * 2.0, yaw = Math.atan2(nx, nz);
    treeTriads.push({ x: cx, z: cz });
    slots.push({ x: cx, z: cz, H: HB, yaw, kind: 'buddha' });
    slots.push({ x: cx + lx * 1.3, z: cz + lz * 1.3, H: HP, yaw, kind: 'guanyin' });   // 觀世音坐左華座
    slots.push({ x: cx - lx * 1.3, z: cz - lz * 1.3, H: HP, yaw, kind: 'shizhi' });    // 大勢至坐右華座
  });
  const seats = lotusSet(slots.length, {
    mat: refPetalMat({ opacity: 0.74, depthWrite: true, glow: 1.1 }), renderOrder: 3,
    tips: (k, r) => slots[k].kind === 'buddha' ? (r.ri % 2 ? '#e8849c' : '#f0a0b2') : (r.ri % 2 ? '#f3a6b8' : '#f8c4cf'),
  });
  const o = new THREE.Object3D(), lights = [];
  const mk = (geo, col, n) => { const m = new THREE.InstancedMesh(geo, HOLY_KIT.holyMat({ ...col, opacity: 0.72 }), n); m.renderOrder = 7; m.frustumCulled = false; scene.add(m); return m; };
  const nT = host.length;
  const buds = mk(HOLY_KIT.miniGeo, HOLY_KIT.BUDDHA_COL, nT), gy = mk(HOLY_KIT.figureGeo('guanyin', false), HOLY_KIT.BODHI_COL, nT), sz = mk(HOLY_KIT.figureGeo('shizhi', false), HOLY_KIT.BODHI_COL, nT);
  const idx = { buddha: 0, guanyin: 0, shizhi: 0 }, meshOf = { buddha: buds, guanyin: gy, shizhi: sz };
  slots.forEach((st, k) => {
    const fy = 0.02 + st.H * 0.09, R = st.H * 0.6;
    seats.set(k, new THREE.Matrix4().makeTranslation(st.x, fy - st.H * 0.07, st.z).multiply(new THREE.Matrix4().makeScale(R, R * 0.48, R)), 1, k * 0.37);
    o.position.set(st.x, fy, st.z); o.rotation.set(0, st.yaw, 0); o.scale.setScalar(st.H); o.updateMatrix();
    meshOf[st.kind].setMatrixAt(idx[st.kind]++, o.matrix);
    // 佛菩薩像皆放妙光；其光金色，照諸寶樹
    lights.push({ p: V7(st.x, fy + st.H * 0.78, st.z), c: C(st.kind === 'buddha' ? '#ffd890' : '#ffe2c8', 0.55), s: st.H * 1.6 });
  });
  [buds, gy, sz].forEach(m => { m.instanceMatrix.needsUpdate = true; });
  scene.add(glowPoints(lights, { size: 1, twinkle: 0.15 }));
}
{
  // the water of the 摩尼 jewel climbs each trunk in a slow spiral, spills over the crown and runs back down among the flowers
  const flowTrees = trees.filter(t => t.row < (LOW ? 2 : 4));
  const STREAMS = LOW ? 3 : 4, BEADS = LOW ? 8 : 12, PER = STREAMS * BEADS, n = flowTrees.length * PER;
  const base = new Float32Array(n * 3), dat = new Float32Array(n * 4);
  flowTrees.forEach((tr, ti) => {
    tr.flow = true;
    for (let i = 0; i < PER; i++) { const k = ti * PER + i, st = Math.floor(i / BEADS), j = i % BEADS, seed = (ti * 7 + st * 3) % 10 / 10; base.set([tr.x, 0, tr.z], k * 3); dat.set([st / STREAMS + seed * 0.1 - j * 0.0045, Math.max(2.4, tr.cy - 0.6), tr.rad * 0.72, ((st + 0.5) / STREAMS + seed * 0.05) * (j === 0 ? -1 : 1)], k * 4); }   // a negative mark: the head bead
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(base, 3)); g.setAttribute('aD', new THREE.BufferAttribute(dat, 4));
  const m = new THREE.ShaderMaterial({
    uniforms: { ...shared, uScale: { value: innerHeight * 0.5 } },
    vertexShader: /* glsl */`
      uniform float uTime; uniform float uScale; attribute vec4 aD; varying float vA; varying float vDepth; varying float vK;
      void main(){
        float t = fract(uTime * 0.045 + aD.x), H = aD.y, R = aD.z, ph = abs(aD.w) * 6.2832;
        vec3 p = position;
        if (t < 0.42) { float u = t / 0.42; float ang = u * 11.0 + ph * 1.0; float r = 0.34 - 0.08 * u; p += vec3(cos(ang) * r, 0.15 + u * H, sin(ang) * r); }
        else { float u = (t - 0.42) / 0.58; float ang = ph * 5.0 + u * 0.8; float r = R * sqrt(u) + 0.3; p += vec3(cos(ang) * r, H * (1.0 - u * u) + 1.1 * sin(u * 3.1416), sin(ang) * r); }
        vA = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.93, 1.0, t)); vK = aD.w < 0.0 ? 1.0 : 0.0;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vDepth = -mv.z;
        gl_PointSize = clamp(0.34 * uScale / max(vDepth, 0.5), 1.0, 48.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uFogNear; uniform float uFogFar; varying float vA; varying float vDepth; varying float vK;
      void main(){
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float a = 1.0 - smoothstep(0.55, 1.0, r), core = 1.0 - smoothstep(0.0, 0.35, r);
        vec3 c = mix(vec3(0.5, 0.86, 1.0), vec3(1.0, 0.8, 0.36), vK);   // clear 摩尼 water; the head of each stream glints gold
        vec3 col = mix(c, vec3(1.0), core * 0.55);
        float al = a * 0.92 * vA * (1.0 - smoothstep(uFogNear, uFogFar, vDepth));
        gl_FragColor = vec4(col, al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
  glowPointMats.push(m);
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts);
}
