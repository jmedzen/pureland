  // 樂器懸處虛空，如天寶幢，不鼓自鳴 (觀經第六觀): six kinds of instrument made of the seven jewels, each hung like a jewelled banner
  // from its own little canopy, gold fittings polished, jewel bodies clear and glowing; each kind one instanced draw
  const IC = (g, hex, met = 0) => {
    if (g.index) g = g.toNonIndexed();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { a[i * 4] = c.r; a[i * 4 + 1] = c.g; a[i * 4 + 2] = c.b; a[i * 4 + 3] = met; }
    g.setAttribute('ic', new THREE.BufferAttribute(a, 4)); return g;
  };
  const GOLD = '#ffc65a', SILV = '#eef4ff';
  // the canopy it hangs from: a small 寶蓋 with a gold rim and tassels, and a fine gold cord down to the instrument
  const hang = (parts, top, jewel) => {
    const cy = top + 0.95;
    const cap = new THREE.LatheGeometry([[0.001, 0.3], [0.08, 0.29], [0.3, 0.2], [0.52, 0.06], [0.6, -0.02], [0.58, -0.07], [0.001, -0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
    parts.push(IC(T(cap, 0, cy, 0), jewel));
    parts.push(IC(T(new THREE.TorusGeometry(0.6, 0.022, 5, 32), 0, cy - 0.03, 0, Math.PI / 2), GOLD, 1));
    parts.push(IC(T(new THREE.SphereGeometry(0.06, 10, 6), 0, cy + 0.34, 0), GOLD, 1));
    parts.push(IC(T(new THREE.CylinderGeometry(0.009, 0.009, cy - top, 5), 0, (cy + top) / 2, 0), GOLD, 1));
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * 6.2832, x = Math.cos(a) * 0.58, z = Math.sin(a) * 0.58;
      parts.push(IC(T(new THREE.CylinderGeometry(0.006, 0.006, 0.34, 4), x, cy - 0.22, z), GOLD, 1));
      parts.push(IC(T(new THREE.SphereGeometry(0.03, 6, 4), x, cy - 0.4, z), SEVEN[k % 7]));
    }
    return mergeGeometries(parts);
  };
  // 鼓: a barrel of 赤珠 with gold hoops and studs, heads of pale jewel with a painted lotus ring
  const dp = [IC(new THREE.LatheGeometry([[0.62, -0.3], [0.7, -0.15], [0.73, 0], [0.7, 0.15], [0.62, 0.3]].map(([x, y]) => new THREE.Vector2(x, y)), 32), '#e2483e')];
  for (const s of [-1, 1]) {
    dp.push(IC(T(new THREE.CircleGeometry(0.62, 32), 0, s * 0.3, 0, -s * Math.PI / 2), '#fff1d8'));
    dp.push(IC(T(new THREE.RingGeometry(0.3, 0.38, 32), 0, s * 0.302, 0, -s * Math.PI / 2), '#ff8fa8'));
    dp.push(IC(T(new THREE.CircleGeometry(0.1, 16), 0, s * 0.303, 0, -s * Math.PI / 2), GOLD, 1));
    dp.push(IC(T(new THREE.TorusGeometry(0.63, 0.03, 6, 32), 0, s * 0.29, 0, Math.PI / 2), GOLD, 1));
    for (let k = 0; k < 20; k++) { const a = k / 20 * 6.2832; dp.push(IC(T(new THREE.SphereGeometry(0.03, 6, 4), Math.cos(a) * 0.65, s * 0.22, Math.sin(a) * 0.65), GOLD, 1)); }
  }
  dp.push(IC(T(new THREE.TorusGeometry(0.735, 0.025, 6, 32), 0, 0, 0, Math.PI / 2), GOLD, 1));
  for (const s of [-1, 1]) dp.push(IC(T(new THREE.TorusGeometry(0.09, 0.018, 5, 12), s * 0.74, 0.05, 0, 0, Math.PI / 2), GOLD, 1));
  const drum = hang(dp, 0.35, '#ff8fa8'); drum.translate(0, -0.3, 0);
  // 箜篌: a bow of 琉璃 rising to a phoenix head, a sound bar of gold, sixteen fine strings of light
  const bow = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.1, 0.7, 0), new THREE.Vector3(0.38, 1.35, 0), new THREE.Vector3(0.92, 1.8, 0), new THREE.Vector3(1.25, 1.86, 0)]);
  const hp = [IC(new THREE.TubeGeometry(bow, 48, 0.055, 10, false), '#4a86ff'),
    IC(T(new THREE.CylinderGeometry(0.05, 0.05, 1.32, 10), 0.66, 0, 0, 0, 0, Math.PI / 2), GOLD, 1),
    IC(T(new THREE.SphereGeometry(0.11, 12, 8), 1.3, 1.88, 0), GOLD, 1), IC(T(new THREE.ConeGeometry(0.05, 0.2, 8), 1.45, 1.86, 0, 0, 0, -Math.PI / 2), '#ff8f6a'),
    IC(T(new THREE.ConeGeometry(0.09, 0.35, 8), 1.18, 2.03, 0, 0, 0, 0.6), '#ffb3cf')];
  for (const u of [0.0, 0.35, 0.7, 1.0]) { const pt = bow.getPoint(u); hp.push(IC(T(new THREE.TorusGeometry(0.065, 0.016, 5, 12), pt.x, pt.y, 0, Math.PI / 2), GOLD, 1)); }
  for (let k = 0; k < 16; k++) {
    const x = 0.14 + k * 0.066; let best = 0, bd = 9;
    for (let s = 0; s <= 120; s++) { const d = Math.abs(bow.getPoint(s / 120).x - x); if (d < bd) { bd = d; best = s; } }
    const top = bow.getPoint(best / 120).y; hp.push(IC(T(new THREE.CylinderGeometry(0.0045, 0.0045, top, 3), x, top / 2, 0), SILV, 0.7));
  }
  const konghou = hang(hp, 1.95, '#7fb6ff'); konghou.translate(-0.62, -0.95, 0);
  // 琵琶: a pear-shaped body of jade with a gold rim, the neck of gold with frets, red pegs and four strings
  const pbody = new THREE.SphereGeometry(0.5, 28, 18); pbody.scale(1, 1.3, 0.28); pbody.translate(0, 0.65, 0);
  const pp = [IC(pbody, '#3fc7a0'),
    IC(T(new THREE.TorusGeometry(0.5, 0.018, 5, 40), 0, 0.65, 0), GOLD, 1),
    IC(T(new THREE.BoxGeometry(0.13, 0.95, 0.08), 0, 1.55, 0.03), GOLD, 1), IC(T(new THREE.BoxGeometry(0.16, 0.32, 0.09), 0, 2.12, -0.05, -0.5), '#e2483e'),
    IC(T(new THREE.CircleGeometry(0.12, 20), 0, 0.85, 0.142), '#ffe6a0'), IC(T(new THREE.BoxGeometry(0.34, 0.05, 0.04), 0, 0.3, 0.15), GOLD, 1)];
  for (let k = 0; k < 4; k++) pp.push(IC(T(new THREE.CylinderGeometry(0.018, 0.022, 0.2, 6), (k < 2 ? -1 : 1) * 0.12, 2.0 + (k % 2) * 0.14, -0.02, 0, 0, Math.PI / 2), '#ff8fa8'));
  for (let k = 0; k < 6; k++) pp.push(IC(T(new THREE.BoxGeometry(0.15, 0.018, 0.025), 0, 1.25 + k * 0.13, 0.08), '#fff6e0', 0.5));
  for (const x of [-0.045, -0.015, 0.015, 0.045]) pp.push(IC(T(new THREE.CylinderGeometry(0.0035, 0.0035, 1.75, 3), x, 1.15, 0.12), SILV, 0.7));
  const pipa = hang(pp, 2.25, '#b8ffe0'); pipa.translate(0, -1.15, 0);
  // 笙: a gourd bowl of gold, seventeen pipes of clear 琉璃 each banded with gold, a curved mouthpiece
  const sp = [IC(new THREE.SphereGeometry(0.34, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), GOLD, 1), IC(T(new THREE.CircleGeometry(0.34, 24), 0, 0, 0, -Math.PI / 2), '#ffe6a0', 0.6),
    IC(T(new THREE.CylinderGeometry(0.045, 0.06, 0.55, 10), 0.45, -0.18, 0, 0, 0, 1.2), GOLD, 1)];
  for (let k = 0; k < 17; k++) {
    const a = k / 17 * 6.2832, h = 0.75 + 0.65 * Math.abs(Math.sin(k * 1.7)), x = Math.cos(a) * 0.23, z = Math.sin(a) * 0.23;
    sp.push(IC(T(new THREE.CylinderGeometry(0.028, 0.028, h, 8), x, h / 2, z), '#8fd8ff'));
    sp.push(IC(T(new THREE.TorusGeometry(0.031, 0.008, 4, 8), x, h * 0.55, z, Math.PI / 2), GOLD, 1));
    sp.push(IC(T(new THREE.TorusGeometry(0.031, 0.008, 4, 8), x, h - 0.04, z, Math.PI / 2), GOLD, 1));
  }
  const sheng = hang(sp, 1.45, '#bff0ff'); sheng.translate(0, -0.6, 0);
  // 寶鈴: a bell of polished gold with a jewel band and lotus rings, a clapper of 赤珠
  const bellG = [IC(new THREE.LatheGeometry([[0.001, 1.0], [0.12, 1.0], [0.16, 0.95], [0.2, 0.85], [0.24, 0.6], [0.3, 0.35], [0.4, 0.12], [0.46, 0], [0.44, -0.03], [0.38, -0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 32), GOLD, 1),
    IC(T(new THREE.TorusGeometry(0.08, 0.025, 6, 12), 0, 1.06, 0), GOLD, 1), IC(T(new THREE.SphereGeometry(0.08, 10, 8), 0, 0.08, 0), '#e2483e'),
    IC(T(new THREE.TorusGeometry(0.262, 0.03, 6, 32), 0, 0.52, 0, Math.PI / 2), '#ff7fa0'), IC(T(new THREE.TorusGeometry(0.335, 0.02, 6, 32), 0, 0.28, 0, Math.PI / 2), '#7fb6ff'),
    IC(T(new THREE.TorusGeometry(0.45, 0.02, 6, 32), 0, 0.02, 0, Math.PI / 2), GOLD, 1)];
  const bell = hang(bellG, 1.1, '#ffe6a0'); bell.scale(1.35, 1.35, 1.35); bell.translate(0, -0.9, 0);
  // 簫: a flute of pale jade with gold bands, finger holes, and a red silk tassel hanging from its foot
  const fp = [IC(new THREE.CylinderGeometry(0.045, 0.05, 1.9, 16), '#9fe6c8'), IC(T(new THREE.SphereGeometry(0.07, 10, 8), 0, -1.0, 0), GOLD, 1)];
  for (const y of [-0.75, -0.3, 0.55, 0.92]) fp.push(IC(T(new THREE.TorusGeometry(0.052, 0.012, 5, 14), 0, y, 0, Math.PI / 2), GOLD, 1));
  for (let k = 0; k < 6; k++) fp.push(IC(T(new THREE.CircleGeometry(0.014, 8), 0, -0.2 + k * 0.12, 0.049), '#24413a'));
  fp.push(IC(T(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 4), 0, -1.2, 0), '#e2483e'), IC(T(new THREE.ConeGeometry(0.05, 0.28, 10), 0, -1.45, 0), '#e2483e'));
  const flute = hang(fp, 0.95, '#b8ffe0');
  const GEOS = [drum, konghou, pipa, sheng, bell, flute];
  const instrMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: VS_COMMON.replace('void main(){', 'attribute vec4 ic; varying vec4 vIc;\n  void main(){ vIc = ic;'),
    fragmentShader: FS_HEAD + /* glsl */`
      varying vec4 vIc;
      void main(){
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        vec3 V = normalize(vViewDir), R = reflect(-V, n);
        vec3 L = normalize(vec3(0.0, 0.55, -1.0));                     // the Buddha's light from the west
        float ndv = max(dot(n, V), 0.0), fr = pow(1.0 - ndv, 3.0), met = vIc.a;
        vec3 base = vIc.rgb;
        // what a polished surface up in the air mirrors: the bright gold land below, the clear blue above
        vec3 env = mix(vec3(1.35, 1.08, 0.72), vec3(0.42, 0.66, 1.25), smoothstep(-0.25, 0.45, R.y));
        float hl = pow(max(dot(R, L), 0.0), 48.0), hl2 = pow(max(dot(R, normalize(vec3(0.6, 0.8, 0.3))), 0.0), 24.0);
        float dif = 0.6 + 0.4 * max(dot(n, L), 0.0);
        // jewel: lit through from within, brighter at its rim, a crisp highlight on its polish
        vec3 jewel = base * (0.38 + 0.42 * dif) + mix(base, vec3(1.0), 0.45) * fr * 0.55 + env * fr * 0.18 + vec3(1.0, 0.96, 0.88) * (hl * 0.9 + hl2 * 0.25);
        // gold: its colour is what it mirrors, deep where it mirrors little, pale where the light strikes
        vec3 metal = base * env * (0.55 + 0.35 * dif) + mix(base, vec3(1.0), 0.6) * (hl * 2.2 + hl2 * 0.6);
        vec3 col = mix(jewel, metal, met) * vCol;
        float a = mix(0.7 + 0.28 * fr, 0.97, met);
        gl_FragColor = vec4(applyFog(col), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, side: THREE.DoubleSide,
  });
