{
  // 觀經第五觀：八池水…其寶柔軟，從如意珠王生，分為十四支，一一支作七寶妙色…其摩尼水流注華間，尋樹上下
  // each stream is a thin rope of clear water in its own soft jewel colour: it winds up the trunk, spills over the crown,
  // falls back to the ground and runs on a little way among the flowers
  const flowTrees = trees.filter(t => t.flow);
  const STREAMS = LOW ? 3 : 4, N = LOW ? 44 : 84, RAD = LOW ? 5 : 7;
  const JEWEL = ['#ffd27a', '#e9f2ff', '#7fb6ff', '#bff0ff', '#ff9aa8', '#ffc2d6', '#b8ffe0'];   // 金、銀、琉璃、玻璃、赤珠、瑪瑙、硨磲
  const pos = [], nor = [], aF = [], idx = [];
  const P0 = new THREE.Vector3(), T = new THREE.Vector3(), Nn = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  let base = 0;
  flowTrees.forEach((tr, ti) => {
    const H = Math.max(2.4, tr.cy - 0.6), R = tr.rad * 0.72;
    for (let st = 0; st < STREAMS; st++) {
      const ph = (st + 0.5) / STREAMS * 6.2832 + ti * 0.7, turns = 1.6 + 0.3 * ((ti + st) % 3);
      const top = ph + turns * 6.2832, Rf = R + 0.45, Rg = Rf + 1.3 + 0.4 * (st % 2);
      const path = u => {   // u 0..1 along the whole stream: 0..0.5 up the trunk, 0.5..0.85 over and down, 0.85..1 on the ground
        if (u < 0.5) { const v = u / 0.5, r = 0.36 - 0.1 * v, a = ph + v * turns * 6.2832; return [Math.cos(a) * r, 0.04 + v * H, Math.sin(a) * r, 0.032]; }
        if (u < 0.85) { const v = (u - 0.5) / 0.35, r = 0.26 + (Rf - 0.26) * (1 - (1 - v) * (1 - v)), a = top + v * 0.7; return [Math.cos(a) * r, H * (1 - v * v * v) + 0.9 * Math.sin(v * 2.4) * (1 - v), Math.sin(a) * r, 0.03 + 0.008 * v]; }
        const v = (u - 0.85) / 0.15, r = Rf + (Rg - Rf) * v, a = top + 0.7 + v * 0.5; return [Math.cos(a) * r, 0.035, Math.sin(a) * r, 0.04 + 0.05 * v];
      };
      const jw = C(JEWEL[(ti * 3 + st) % JEWEL.length], 1);
      for (let i = 0; i <= N; i++) {
        const u = i / N, p = path(u), q = path(Math.min(1, u + 0.5 / N)), o = path(Math.max(0, u - 0.5 / N));
        P0.set(tr.x + p[0], p[1], tr.z + p[2]); T.set(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize();
        Nn.crossVectors(T, Math.abs(T.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : up).normalize(); B.crossVectors(T, Nn).normalize();
        const flat = u > 0.85 ? 0.35 : 1;   // on the ground the water spreads into a flat runnel
        for (let j = 0; j < RAD; j++) {
          const a = j / RAD * 6.2832, cx = Math.cos(a), sy = Math.sin(a);
          const nx = Nn.x * cx + B.x * sy, ny = Nn.y * cx + B.y * sy, nz = Nn.z * cx + B.z * sy;
          const yScale = (u > 0.85) ? flat : 1;
          pos.push(P0.x + nx * p[3], P0.y + ny * p[3] * yScale, P0.z + nz * p[3]); nor.push(nx, ny, nz);
          aF.push(u, ph, jw.r, jw.g, jw.b);
        }
        if (i < N) for (let j = 0; j < RAD; j++) { const a0 = base + i * RAD + j, a1 = base + i * RAD + (j + 1) % RAD, b0 = a0 + RAD, b1 = a1 + RAD; idx.push(a0, b0, a1, a1, b0, b1); }
      }
      base += (N + 1) * RAD;
    }
  });
  if (flowTrees.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    const f = new Float32Array(aF), ib = new THREE.InterleavedBuffer(f, 5);
    g.setAttribute('aU', new THREE.InterleavedBufferAttribute(ib, 2, 0)); g.setAttribute('aJewel', new THREE.InterleavedBufferAttribute(ib, 3, 2));
    g.setIndex(idx);
    const m = new THREE.ShaderMaterial({
      uniforms: { ...shared },
      vertexShader: /* glsl */`
        attribute vec2 aU; attribute vec3 aJewel; varying vec3 vN; varying vec3 vV; varying float vDepth; varying vec2 vU; varying vec3 vJ; varying vec3 vW;
        void main(){
          vU = aU; vJ = aJewel; vN = normalize(normal);
          vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vV = normalize(cameraPosition - wp.xyz);
          vec4 mv = viewMatrix * wp; vDepth = -mv.z; gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform float uTime; uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar;
        varying vec3 vN; varying vec3 vV; varying float vDepth; varying vec2 vU; varying vec3 vJ; varying vec3 vW;
        void main(){
          vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 v = normalize(vV);
          float nv = abs(dot(n, v)), f = pow(1.0 - nv, 2.5);
          float s = vU.x * 46.0 - uTime * 1.6 + vU.y;                  // the water runs along the stream
          float ripple = 0.5 + 0.5 * sin(s * 6.2832 + sin(s * 2.1) * 1.3);
          float pulse = smoothstep(0.82, 1.0, fract(vU.x * 7.0 - uTime * 0.23 + vU.y * 0.3));   // a brighter swell passes along now and then
          vec3 r = reflect(-v, n);
          float sky = 0.5 + 0.5 * r.y, spec = pow(max(dot(r, normalize(vec3(0.35, 0.85, 0.4))), 0.0), 48.0);
          vec3 water = mix(vec3(0.86, 0.95, 1.0), vJ, 0.55);           // clear water carrying its jewel colour
          vec3 col = water * (0.42 + 0.28 * nv) + mix(vec3(0.75, 0.88, 1.0), vJ, 0.3) * sky * f * 1.1;
          col += vec3(1.0, 0.98, 0.92) * (spec * 1.4 + ripple * ripple * 0.12 * (1.0 - nv * 0.5) + pulse * 0.35);
          float ends = smoothstep(0.0, 0.02, vU.x) * (1.0 - smoothstep(0.93, 1.0, vU.x));
          float a = (0.22 + 0.55 * f + 0.18 * ripple + 0.25 * pulse + spec) * ends;
          float fog = smoothstep(uFogNear, uFogFar, vDepth);
          gl_FragColor = vec4(mix(col, uFogColor, fog), clamp(a, 0.0, 0.92) * (1.0 - fog * 0.8));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const rope = new THREE.Mesh(g, m); rope.renderOrder = 6; rope.frustumCulled = false; scene.add(rope);
  }
}
