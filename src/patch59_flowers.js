// 天雨曼陀羅華 as real flowers: each a soft cup of translucent petals that turns over and over as it drifts down
function flowerGeo(rings) {
  const parts = [];
  for (const { n, len, wid, cup, curl = 0, off = 0, lift = 0, kind = 0 } of rings) {
    for (let k = 0; k < n; k++) {
      const az = (k + off) / n * Math.PI * 2, SU = 4, SV = 5, P = [], U = [], I = [];
      for (let j = 0; j <= SV; j++) for (let i = 0; i <= SU; i++) {
        const u = i / SU * 2 - 1, v = j / SV;
        const w = wid * Math.pow(Math.sin(Math.PI * Math.min(0.12 + v * 0.95, 1.0)), 0.7) * (j === SV ? 0.35 : 1);
        // the petal rises from the heart and opens outward; its edges cup a little; a lily's petals curl back
        const el = cup * (1 - v * 0.6) - curl * v * v;
        const r = len * v, x0 = Math.cos(el) * r, y0 = Math.sin(el) * r + lift + u * u * w * 0.35;
        const xs = u * w;
        P.push(Math.cos(az) * x0 - Math.sin(az) * xs, y0, Math.sin(az) * x0 + Math.cos(az) * xs); U.push(u, v, kind);
      }
      for (let j = 0; j < SV; j++) for (let i = 0; i < SU; i++) { const a = j * (SU + 1) + i, b = a + SU + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aPet', new THREE.Float32BufferAttribute(U, 3)); g.setIndex(I);
      g.computeVertexNormals(); parts.push(g.toNonIndexed());
    }
  }
  return mergeGeometries(parts);
}
function makeFlowers(count) {
  const U = { ...shared, uSpeed: { value: reduceMotion ? 0.25 : 1 }, uShower: { value: 0 }, uScale: { value: 1 } };
  const KINDS = [
    // 曼陀羅華 (適意華): white, six broad petals in a shallow cup, a golden heart
    { share: 0.4, big: 1.0, tip: '#fffaf2', base: '#ffe9b8', geo: flowerGeo([{ n: 6, len: 0.2, wid: 0.08, cup: 0.5 }, { n: 1, len: 0.03, wid: 0.04, cup: 1.2, kind: 1 }]) },
    // 摩訶曼陀羅華: the great one, two rings of pearl and pale gold
    { share: 0.16, big: 1.4, tip: '#fff3d6', base: '#ffd98a', geo: flowerGeo([{ n: 8, len: 0.22, wid: 0.07, cup: 0.35 }, { n: 8, len: 0.16, wid: 0.06, cup: 0.8, off: 0.5, lift: 0.01 }, { n: 1, len: 0.03, wid: 0.04, cup: 1.2, kind: 1 }]) },
    // 曼殊沙華: red, long narrow petals curling back, long stamens
    { share: 0.2, big: 1.1, tip: '#ff5a6a', base: '#ff9a8a', geo: flowerGeo([{ n: 6, len: 0.22, wid: 0.03, cup: 0.6, curl: 1.6 }, { n: 6, len: 0.3, wid: 0.004, cup: 1.0, curl: 0.4, off: 0.5, kind: 2 }]) },
    // 天華 of many jewel colours, five petals
    { share: 0.24, big: 0.8, tip: null, base: '#fff6e0', geo: flowerGeo([{ n: 5, len: 0.16, wid: 0.075, cup: 0.45 }, { n: 1, len: 0.025, wid: 0.035, cup: 1.2, kind: 1 }]) },
  ];
  const TIPS = ['#ffb3cf', '#c8b8ff', '#9fd8ff', '#ffe08a', '#a8f0d0', '#ffc8a0'];
  const meshes = [];
  for (const K of KINDS) {
    const n = Math.round(count * K.share);
    const mat = new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: /* glsl */`
        uniform float uTime; uniform float uSpeed; uniform float uShower;
        attribute vec4 aRnd; attribute vec3 aBase; attribute vec3 aPet; attribute vec3 aBaseC;
        varying vec3 vN; varying vec3 vViewDir; varying float vDepth; varying vec3 vPet; varying vec3 vTip; varying vec3 vHeart; varying float vA;
        mat3 rotA(vec3 ax, float a){ ax = normalize(ax); float c = cos(a), s = sin(a), C = 1.0 - c;
          return mat3(c + ax.x*ax.x*C, ax.y*ax.x*C + ax.z*s, ax.z*ax.x*C - ax.y*s,
                      ax.x*ax.y*C - ax.z*s, c + ax.y*ax.y*C, ax.z*ax.y*C + ax.x*s,
                      ax.x*ax.z*C + ax.y*s, ax.y*ax.z*C - ax.x*s, c + ax.z*ax.z*C); }
        void main(){
          vec3 p = aBase;
          float t = uTime * uSpeed, big = aRnd.w;
          // the great flowers float down more slowly; all drift a little on the air
          p.y = mod(p.y - t * (0.3 + aRnd.x * 0.35) / sqrt(big), 17.0);
          p.x += sin(t * 0.5 + aRnd.y * 6.28) * 1.2;
          p.z += cos(t * 0.4 + aRnd.z * 6.28) * 1.2;
          vec2 rel = mod(p.xz - cameraPosition.xz + 36.0, 72.0) - 36.0;   // the flowers fall wherever one goes
          p.xz = cameraPosition.xz + rel;
          vA = (1.0 - smoothstep(24.0, 35.0, length(rel))) * step(fract(aRnd.z * 7.31), 0.3 + 0.7 * uShower);
          vA *= smoothstep(0.0, 1.6, p.y) * (1.0 - smoothstep(15.0, 17.0, p.y));
          // mostly face up as they settle, with a slow sway and now and then a full turn
          float sway = sin(t * (0.6 + aRnd.x * 0.5) + aRnd.y * 6.28) * 0.7 + step(0.8, aRnd.z) * t * (0.8 + aRnd.x);
          mat3 R = rotA(vec3(aRnd.y - 0.5, 0.15, aRnd.x - 0.5), sway) * rotA(vec3(0.0, 1.0, 0.0), t * (aRnd.y - 0.5) * 0.8 + aRnd.z * 6.28);
          float sc = (0.85 + aRnd.w * 0.3) * big * (1.0 + 0.2 * uShower) * 1.6 * step(0.01, vA);
          vec3 lp = R * (position * sc);
          vN = normalize(R * normal);
          vec4 wp = vec4(p + lp, 1.0);
          vViewDir = normalize(cameraPosition - wp.xyz);
          vec4 mv = viewMatrix * wp; vDepth = -mv.z;
          vA *= smoothstep(0.4, 1.2, vDepth);
          vPet = aPet; vTip = instanceColor; vHeart = aBaseC;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar;
        varying vec3 vN; varying vec3 vViewDir; varying float vDepth; varying vec3 vPet; varying vec3 vTip; varying vec3 vHeart; varying float vA;
        void main(){
          vec3 n = normalize(vN), V = normalize(vViewDir); if (!gl_FrontFacing) n = -n;
          vec3 L = normalize(vec3(0.3, 0.9, 0.4));
          float u = vPet.x, v = vPet.y, kind = vPet.z;
          // from a warm heart to the colour of the petal's tip, with soft veins and a paler edge
          vec3 base = mix(vHeart, vTip, smoothstep(0.05, 0.7, v));
          base *= 0.92 + 0.08 * cos(u * 18.0) * (1.0 - v * 0.5);
          base = mix(base, vec3(1.0), 0.18 * smoothstep(0.6, 1.0, abs(u)));
          if (kind > 0.5 && kind < 1.5) base = vec3(1.0, 0.78, 0.3) + vec3(0.2) * fract(sin(dot(vPet.xy, vec2(12.9, 78.2))) * 43758.0);   // the golden heart
          if (kind > 1.5) base = mix(vec3(1.0, 0.45, 0.5), vec3(1.0, 0.9, 0.6), smoothstep(0.85, 1.0, v));   // stamens tipped with gold
          float wrap = clamp((dot(n, L) + 0.5) / 1.5, 0.0, 1.0);
          vec3 col = base * (0.45 + 0.65 * wrap);
          // light through the thin petal
          col += base * pow(max(dot(-V, L), 0.0), 2.0) * 0.6 + base * (1.0 - abs(dot(n, V))) * 0.25;
          col += vec3(1.0, 0.98, 0.94) * pow(max(dot(reflect(-V, n), L), 0.0), 24.0) * 0.25;
          col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, vDepth) * 0.8);
          float a = vA * (0.78 - 0.18 * smoothstep(0.7, 1.0, v));
          if (a < 0.02) discard;
          gl_FragColor = vec4(col, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const mesh = new THREE.InstancedMesh(K.geo, mat, n);
    const base = new Float32Array(n * 3), rnd = new Float32Array(n * 4), bc = new Float32Array(n * 3), cc = new THREE.Color();
    for (let i = 0; i < n; i++) {
      base[i * 3] = (Math.random() * 2 - 1) * 60; base[i * 3 + 1] = Math.random() * 26; base[i * 3 + 2] = (Math.random() * 2 - 1) * 60;
      rnd.set([Math.random(), Math.random(), Math.random(), K.big * (0.9 + Math.random() * 0.2)], i * 4);
      mesh.setColorAt(i, cc.set(K.tip || TIPS[i % TIPS.length]));
      cc.set(K.base); bc.set([cc.r, cc.g, cc.b], i * 3);
    }
    K.geo.setAttribute('aBase', new THREE.InstancedBufferAttribute(base, 3));
    K.geo.setAttribute('aRnd', new THREE.InstancedBufferAttribute(rnd, 4));
    K.geo.setAttribute('aBaseC', new THREE.InstancedBufferAttribute(bc, 3));
    mesh.frustumCulled = false; mesh.renderOrder = 7; meshes.push(mesh);
  }
  const grp = new THREE.Group(); meshes.forEach(m => grp.add(m));
  grp.material = { uniforms: U };   // the shower and the screen size reach every kind through one set of uniforms
  return grp;
}
