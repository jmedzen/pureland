/* ---------- 天伎樂: 其樓閣中有無量諸天，作天伎樂 (觀經第六觀). In each pavilion at the head of the steps two 天人 sit facing one
   another on small lotus seats of light and play: the 琵琶, the 箜篌 and the 腰鼓, bodies of light like the 菩薩, the instruments
   of the seven jewels; from the strings small notes of light rise and fade ---------- */
const MUSIC = (() => {
  const tube = (pts, r0, r1, ts, rs) => { const cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    const g = new THREE.TubeGeometry(cu, ts, 1, rs, false), pp = g.attributes.position, c = new THREE.Vector3();
    for (let i = 0; i <= ts; i++) { cu.getPointAt(i / ts, c); const r = r0 + (r1 - r0) * i / ts; for (let j = 0; j <= rs; j++) { const k = i * (rs + 1) + j; pp.setXYZ(k, c.x + (pp.getX(k) - c.x) * r, c.y + (pp.getY(k) - c.y) * r, c.z + (pp.getZ(k) - c.z) * r); } }
    g.computeVertexNormals(); return g; };
  // every piece carries what it is made of: 0 the jewel body, 1 gold, 2 a string of light
  const tag = (g, m, col = '#ffffff') => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const c = g.attributes.position.count, cc = C(col), a = new Float32Array(c * 4); for (let i = 0; i < c; i++) a.set([cc.r, cc.g, cc.b, m], i * 4);
    g.setAttribute('aM', new THREE.BufferAttribute(a, 4)); return g; };
  const str = (a, b, w = 0.0028) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length();
    const g = new THREE.BoxGeometry(w, L, w); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...a); return g; };
  // 琵琶: a pear of red 赤珠 with a gold rim and face, four strings of light, the neck bent back at the pegs; held slanting on the lap
  function pipa() {
    const parts = [];
    const body = new THREE.LatheGeometry([[0.001, 0], [0.07, 0.015], [0.105, 0.06], [0.112, 0.12], [0.095, 0.2], [0.06, 0.27], [0.03, 0.31], [0.022, 0.33]].map(([x, y]) => new THREE.Vector2(x, y)), 28);
    body.scale(1, 1, 0.32); parts.push(tag(body, 0, '#ff6070'));
    const face = new THREE.LatheGeometry([[0.001, 0.01], [0.1, 0.06], [0.105, 0.12], [0.088, 0.2], [0.055, 0.27], [0.025, 0.31]].map(([x, y]) => new THREE.Vector2(x, y)), 28, -Math.PI / 2, Math.PI);
    face.scale(1, 1, 0.05); face.translate(0, 0, 0.032); parts.push(tag(face, 1, '#ffd890'));
    parts.push(tag(tube([[0, 0.32, 0.01], [0, 0.45, 0.012], [0, 0.55, 0.0]], 0.018, 0.014, 10, 8), 1, '#ffcf70'));
    parts.push(tag(tube([[0, 0.55, 0.0], [0, 0.6, -0.03], [0, 0.63, -0.07]], 0.016, 0.012, 6, 8), 0, '#ff7080'));
    for (const s of [-1, 1]) for (const k of [0, 1]) { const pg = new THREE.CylinderGeometry(0.006, 0.006, 0.06, 6); pg.rotateZ(Math.PI / 2); pg.translate(s * 0.03, 0.57 + k * 0.03, -0.02 - k * 0.02); parts.push(tag(pg, 1, '#ffe0a0')); }
    for (let k = 0; k < 4; k++) { const x = (k - 1.5) * 0.012; parts.push(tag(str([x * 1.6, 0.07, 0.04], [x, 0.55, 0.02]), 2, '#fff4d0')); }
    const bridge = new THREE.BoxGeometry(0.07, 0.01, 0.01); bridge.translate(0, 0.07, 0.04); parts.push(tag(bridge, 1, '#ffd890'));
    const g = mergeGeometries(parts);
    g.rotateZ(0.62); g.rotateY(-0.15); g.translate(0.16, 0.2, 0.25);   // across the lap, the pegs up by the left shoulder
    return g;
  }
  // 箜篌: the upright harp of the 天人, its sounding column curving up from the floor beside the right knee, the strings to a low arm
  function konghou() {
    const parts = [];
    const S = [[0, 0.06, -0.04], [0, 0.4, -0.02], [0, 0.75, 0.04], [0, 1.02, 0.16]], B = [[0, 0.06, -0.04], [0, 0.1, 0.18], [0, 0.22, 0.38]];
    parts.push(tag(tube(S, 0.034, 0.022, 24, 10), 0, '#5aa0ff'));
    parts.push(tag(tube(B, 0.018, 0.012, 12, 8), 1, '#ffcf70'));
    const top = new THREE.SphereGeometry(0.03, 10, 8); top.translate(0, 1.04, 0.17); parts.push(tag(top, 1, '#ffe0a0'));
    const cS = new THREE.CatmullRomCurve3(S.map(p => new THREE.Vector3(...p))), cB = new THREE.CatmullRomCurve3(B.map(p => new THREE.Vector3(...p)));
    for (let k = 0; k < 14; k++) { const a = cS.getPointAt(0.25 + 0.7 * k / 13), b = cB.getPointAt(0.18 + 0.8 * k / 13);
      parts.push(tag(str([a.x, a.y, a.z + 0.02], [b.x, b.y, b.z]), 2, '#fff4d0')); }
    // a phoenix head of gold at the tip of the arm, and a tassel of pearls under it
    const hd = new THREE.SphereGeometry(0.03, 10, 8); hd.scale(1, 0.8, 1.5); hd.translate(0, 0.24, 0.41); parts.push(tag(hd, 1, '#ffd070'));
    for (let k = 0; k < 4; k++) { const pe = new THREE.SphereGeometry(0.011, 8, 6); pe.translate(0, 0.19 - k * 0.028, 0.41); parts.push(tag(pe, 0, SEVEN[k % 7])); }
    const g = mergeGeometries(parts);
    g.rotateY(-0.5); g.translate(0.3, 0, 0.16);
    return g;
  }
  // 腰鼓: the slender waisted drum lying across the knees, its heads hung with gold, a jewel band round its waist
  function yaogu() {
    const parts = [];
    const b = new THREE.LatheGeometry([[0.07, -0.2], [0.075, -0.18], [0.05, -0.1], [0.032, 0], [0.05, 0.1], [0.075, 0.18], [0.07, 0.2]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
    parts.push(tag(b, 0, '#38d0a0'));
    for (const s of [-1, 1]) { const h = new THREE.TorusGeometry(0.073, 0.009, 6, 24); h.rotateX(Math.PI / 2); h.translate(0, s * 0.19, 0); parts.push(tag(h, 1, '#ffd070'));
      const sk = new THREE.CircleGeometry(0.07, 24); sk.rotateX(-s * Math.PI / 2); sk.translate(0, s * 0.2, 0); parts.push(tag(sk, 0, '#fff0e0')); }
    const w = new THREE.TorusGeometry(0.034, 0.008, 6, 20); w.rotateX(Math.PI / 2); parts.push(tag(w, 1, '#ffe0a0'));
    const g = mergeGeometries(parts);
    g.rotateZ(Math.PI / 2); g.rotateY(0.1); g.translate(0, 0.3, 0.27);
    return g;
  }
  // a small lotus of light to sit on
  function seat() {
    const parts = [];
    const pad = new THREE.LatheGeometry([[0.001, 0], [0.4, 0.02], [0.46, 0.08], [0.42, 0.12], [0.001, 0.12]].map(([x, y]) => new THREE.Vector2(x, y)), 32); pad.scale(1, 1, 0.85);
    parts.push(tag(pad, 0, '#ffc8d8'));
    for (let k = 0; k < 16; k++) { const pe = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); pe.scale(0.09, 0.12, 0.2); pe.rotateX(-0.9); const a = k / 16 * Math.PI * 2;
      pe.translate(0, 0.02, 0.4); pe.rotateY(a); pe.scale(1, 1, 0.85); parts.push(tag(pe, 0, k % 2 ? '#ffb0c8' : '#ffd4e0')); }
    const g = mergeGeometries(parts); return g;
  }
  const INS = { pipa: pipa(), konghou: konghou(), yaogu: yaogu() };
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: /* glsl */`
      attribute vec4 aM; varying vec4 vM; varying vec3 vN; varying vec3 vViewDir; varying float vDepth; varying vec3 vLP;
      void main(){ vM = aM; vLP = position;
        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); vViewDir = normalize(cameraPosition - wp.xyz);
        vec4 mv = viewMatrix * wp; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar;
      varying vec4 vM; varying vec3 vN; varying vec3 vViewDir; varying float vDepth; varying vec3 vLP;
      void main(){
        vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(vViewDir);
        float ndv = abs(dot(N, V)), f = pow(1.0 - ndv, 2.0);
        vec3 R = reflect(-V, N), L = normalize(vec3(0.3, 0.85, 0.4));
        vec3 base = vM.rgb, c; float al;
        if (vM.w < 0.5) {         // a jewel: clear, coloured from within, bright at its rim, a sky glint on top
          c = base * (0.55 + 0.45 * max(dot(N, L), 0.0)) + mix(base, vec3(1.0), 0.5) * f * 0.9 + vec3(1.0) * pow(max(dot(R, L), 0.0), 40.0) * 0.8;
          al = 0.78 + 0.2 * f;
        } else if (vM.w < 1.5) {  // gold: warm, with a sharp highlight that moves as one walks
          float sp = pow(max(dot(R, L), 0.0), 26.0);
          c = base * (0.45 + 0.4 * max(dot(N, L), 0.0) + 0.25 * smoothstep(-0.2, 0.8, R.y)) + vec3(1.0, 0.9, 0.7) * sp * 1.6;
          al = 0.95;
        } else {                  // a string, trembling with light as it sounds
          c = base * (1.2 + 0.8 * pow(0.5 + 0.5 * sin(uTime * 9.0 + vLP.y * 40.0 + vLP.x * 90.0), 4.0)); al = 0.9;
        }
        gl_FragColor = vec4(mix(c, uFogColor, smoothstep(uFogNear, uFogFar, vDepth)), al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, side: THREE.DoubleSide,
  });
  // where they sit: the six pavilions round the great pool, one either side of each, turned toward each other and a little toward the pool
  const PLACE = [[0, -6.2], [0, 6.2], [1, 0], [2, -6.2], [2, 6.2], [3, 0]];
  const players = [];
  PLACE.forEach(([i, off], pi) => {
    const a = i * Math.PI / 2, dx = Math.sin(a), dz = Math.cos(a), tx = Math.cos(a), tz = -Math.sin(a);
    const cx = dx * (P + 2.6) + tx * off, cz = dz * (P + 2.6) + tz * off;
    const pair = pi % 2 ? ['konghou', 'yaogu'] : ['pipa', 'konghou'];
    [-1, 1].forEach((sd, k) => {
      const x = cx + tx * sd * 1.15 - dx * 0.3, z = cz + tz * sd * 1.15 - dz * 0.3;
      // face across the pavilion, toward its partner, half turned to the pool
      const fx = -tx * sd * 0.8 - dx * 0.6, fz = -tz * sd * 0.8 - dz * 0.6;
      players.push({ x, z, yaw: Math.atan2(fx, fz), ins: pair[k], hue: (pi * 2 + k) / 12 });
    });
  });
  const ON = 0.12, S = 1.05;   // sitting on the lotus, a little larger than life
  const o = new THREE.Object3D();
  const setM = (mesh, list, y = 0) => { list.forEach((p, j) => { o.position.set(p.x, y, p.z); o.rotation.set(0, p.yaw, 0); o.scale.setScalar(S); o.updateMatrix(); mesh.setMatrixAt(j, o.matrix); }); mesh.instanceMatrix.needsUpdate = true; };
  const DEVA = { ...HOLY_KIT.BODHI_COL, robe: '#ffb8d0', scarf: '#9fe0ff', orn: '#ffe4a0', hair: '#6f8ff0', face: '#ffd6a0', skin: '#ffc8a4', opacity: 0.86, lumen: 1 };
  const figs = new THREE.InstancedMesh(slimHead(HOLY_KIT.figureGeo('shizhi', false).clone(), 0.8), HOLY_KIT.holyMat(DEVA), players.length);
  figs.renderOrder = 7; figs.frustumCulled = false; setM(figs, players, ON * S); scene.add(figs);
  const seats = new THREE.InstancedMesh(seat(), mat, players.length); seats.renderOrder = 6; seats.frustumCulled = false; setM(seats, players, 0); scene.add(seats);
  for (const k of Object.keys(INS)) {
    const list = players.filter(p => p.ins === k); if (!list.length) continue;
    const m = new THREE.InstancedMesh(INS[k], mat, list.length); m.renderOrder = 7.5; m.frustumCulled = false; setM(m, list, ON * S); scene.add(m);
  }
  players.forEach(p => { const sp = glowSprite('#ffe6c8', 1, 2.4, 0.16); sp.position.set(p.x, 0.75, p.z); sp.renderOrder = 5; scene.add(sp); });
  // notes of light rising from the instruments, drifting and fading: computed on the card, nothing to update
  const NPER = LOW ? 6 : 12, ng = new THREE.BufferGeometry(), np = new Float32Array(players.length * NPER * 3), nd = new Float32Array(players.length * NPER * 2);
  players.forEach((p, j) => { const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    for (let k = 0; k < NPER; k++) { const i = j * NPER + k; np.set([p.x + fx * 0.3 + Math.cos(p.yaw) * 0.12, 0.7, p.z + fz * 0.3 - Math.sin(p.yaw) * 0.12], i * 3); nd.set([k / NPER + j * 0.137, p.hue], i * 2); } });
  ng.setAttribute('position', new THREE.BufferAttribute(np, 3)); ng.setAttribute('aD', new THREE.BufferAttribute(nd, 2));
  const nmat = new THREE.ShaderMaterial({
    uniforms: { ...shared, uScale: { value: innerHeight * 0.5 } },
    vertexShader: /* glsl */`uniform float uTime; uniform float uScale; attribute vec2 aD; varying float vA; varying float vH; varying float vDepth;
      void main(){ float t = fract(uTime * 0.09 + aD.x); vH = aD.y + floor(uTime * 0.09 + aD.x) * 0.31;
        vec3 p = position + vec3(0.35 * sin(t * 5.0 + aD.x * 30.0), t * 2.4, 0.35 * cos(t * 4.0 + aD.x * 21.0));
        vA = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.55, 1.0, t));
        vec4 mv = viewMatrix * vec4(p, 1.0); vDepth = -mv.z;
        gl_PointSize = clamp(0.1 * uScale / max(vDepth, 0.5), 0.0, 40.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`uniform float uFogNear; uniform float uFogFar; varying float vA; varying float vH; varying float vDepth;
      void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q);
        float s = exp(-r * r * 40.0) + 0.5 * exp(-abs(q.x) * 60.0 - r * 6.0) + 0.5 * exp(-abs(q.y) * 60.0 - r * 6.0);   // a small four-rayed star
        vec3 c = mix(vec3(1.0, 0.92, 0.7), 0.6 + 0.4 * cos(6.2832 * (vH + vec3(0.0, 0.33, 0.67))), 0.45);
        float al = s * vA * (1.0 - smoothstep(uFogNear, uFogFar, vDepth)); if (al < 0.01) discard;
        gl_FragColor = vec4(c * al, al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  glowPointMats.push(nmat);
  const notes = new THREE.Points(ng, nmat); notes.frustumCulled = false; notes.renderOrder = 8; scene.add(notes);
  return { players };
})();
window.__MUSIC = MUSIC;
