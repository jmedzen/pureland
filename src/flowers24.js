/* ---------- 天雨曼陀羅華 (falling flowers) and light motes ----------
   晝夜六時，天雨曼陀羅華; and in the sutras the heavens rain 曼陀羅華、摩訶曼陀羅華、曼殊沙華、摩訶曼殊沙華.
   Each kind is drawn once into a small atlas: white 曼陀羅華 (適意華), the great double 摩訶曼陀羅華,
   the red 曼殊沙華 with its long curling petals and stamens, its great form, lotus petals of 青黃赤白,
   and little 天華 of many jewel colours. Every one is light, soft and translucent. */
const FLOWER_ATLAS = (() => {
  const N = 4, S = 256, cv = document.createElement('canvas'); cv.width = cv.height = N * S;
  const x = cv.getContext('2d');
  const rgba = (h, a) => { const c = new THREE.Color(h); return `rgba(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0},${a})`; };
  const cell = (i, f) => { x.save(); x.translate((i % N) * S + S / 2, Math.floor(i / N) * S + S / 2); f(); x.restore(); };
  const glow = (r, col, a) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 6.2832); x.fill(); };
  // one petal pointing up (-y): base colour at the heart, tip colour at the edge, fine veins of light
  function petal(len, wid, base, tip, a, opt = {}) {
    const { notch = 0, point = 0.5, bend = 0, veins = 3 } = opt;
    x.beginPath(); x.moveTo(0, 0);
    x.bezierCurveTo(wid * 0.9 + bend, -len * 0.25, wid * 1.05 + bend * 1.6, -len * point, bend * 2 + wid * 0.25 * (1 - notch), -len);
    if (notch) x.quadraticCurveTo(bend * 2, -len * (1 - notch), bend * 2 - wid * 0.25, -len);
    x.bezierCurveTo(-wid * 1.05 + bend * 1.6, -len * point, -wid * 0.9 + bend, -len * 0.25, 0, 0);
    const g = x.createLinearGradient(0, 0, bend, -len);
    g.addColorStop(0, rgba(base, a)); g.addColorStop(0.55, rgba(base, a * 0.85)); g.addColorStop(1, rgba(tip, a * 0.95));
    x.fillStyle = g; x.fill();
    x.lineWidth = 2.2; x.strokeStyle = rgba(tip, Math.min(1, a * 0.9)); x.stroke();
    x.lineWidth = 1.1; x.strokeStyle = 'rgba(255,255,250,0.55)';
    for (let v = 0; v < veins; v++) { const o = (v - (veins - 1) / 2) * wid * 0.32; x.beginPath(); x.moveTo(0, -len * 0.06); x.quadraticCurveTo(o * 1.3 + bend, -len * 0.5, o * 0.6 + bend * 1.8, -len * 0.9); x.stroke(); }
  }
  const ring = (n, f, off = 0) => { for (let k = 0; k < n; k++) { x.save(); x.rotate((k + off) / n * 6.2832); f(k); x.restore(); } };
  const heart = (r, c1, c2) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 6.2832); x.fill(); };
  const dots = (n, r, col, s) => ring(n, () => { x.fillStyle = col; x.beginPath(); x.arc(0, -r, s, 0, 6.2832); x.fill(); });
  // 0 曼陀羅華: white, six broad petals, a gold heart
  cell(0, () => { glow(124, '#fff6e0', 0.22); ring(6, () => petal(100, 42, '#fffaf0', '#ffd9e6', 0.8, { veins: 3 })); heart(20, '#fff2b0', 'rgba(255,196,80,0.9)'); dots(10, 15, 'rgba(255,240,170,1)', 3); });
  // 1 摩訶曼陀羅華: the great one, two rings of pearl and pale gold
  cell(1, () => { glow(126, '#ffe7b0', 0.26); ring(8, () => petal(112, 36, '#fff6e2', '#ffcf7a', 0.72, { veins: 3 })); ring(8, () => petal(76, 30, '#ffffff', '#ffe2ee', 0.85, { veins: 2 }), 0.5); heart(22, '#fffbe0', 'rgba(255,190,70,0.95)'); dots(14, 17, 'rgba(255,236,160,1)', 3.2); });
  // 2 曼殊沙華: red, six narrow petals curling back, long stamens
  cell(2, () => { glow(118, '#ff8fa8', 0.2);
    ring(6, k => petal(92, 15, '#ffd0da', '#ff4f74', 0.86, { bend: k % 2 ? 9 : -9, point: 0.6, veins: 1 }));
    x.lineCap = 'round';
    ring(7, k => { x.strokeStyle = 'rgba(255,150,170,0.85)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(14, -70, 4 + (k % 3) * 4, -116); x.stroke();
      x.fillStyle = 'rgba(255,224,140,1)'; x.beginPath(); x.ellipse(4 + (k % 3) * 4, -116, 4, 6, 0.3, 0, 6.2832); x.fill(); }, 0.25);
    heart(12, '#ffe8ee', 'rgba(255,110,140,0.9)'); });
  // 3 摩訶曼殊沙華: the great red, two rings of coral and rose
  cell(3, () => { glow(124, '#ff9a8a', 0.24);
    ring(8, k => petal(110, 17, '#ffd8cc', '#ff6a5a', 0.8, { bend: k % 2 ? 10 : -10, point: 0.6, veins: 1 }));
    ring(8, k => petal(72, 15, '#ffe6ee', '#ff5c88', 0.85, { bend: k % 2 ? -7 : 7, point: 0.6, veins: 1 }), 0.5);
    x.lineCap = 'round';
    ring(9, k => { x.strokeStyle = 'rgba(255,170,160,0.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-12, -80, -2 - (k % 3) * 4, -122); x.stroke();
      x.fillStyle = 'rgba(255,230,150,1)'; x.beginPath(); x.arc(-2 - (k % 3) * 4, -122, 4.5, 0, 6.2832); x.fill(); });
    heart(14, '#fff0e8', 'rgba(255,120,110,0.9)'); });
  // 4–7 single lotus petals: 青色青光、黃色黃光、赤色赤光、白色白光
  [['#e6f2ff', '#3f7fff'], ['#fff6dc', '#ffbc3a'], ['#ffe8ef', '#ff5c88'], ['#ffffff', '#f0dcff']].forEach(([b, t], i) => cell(4 + i, () => {
    x.translate(0, 100); glow(90, t, 0.18); x.translate(0, 0); petal(200, 62, b, t, 0.78, { point: 0.45, veins: 5 }); }));
  // 8–11 little 天華 of the jewel colours: five round petals, each with a soft notch
  [['#f6eaff', '#b48cff'], ['#e8f8ff', '#4fc8ff'], ['#fff8e0', '#ffb43a'], ['#e6fff4', '#2fd69a']].forEach(([b, t], i) => cell(8 + i, () => {
    glow(110, t, 0.2); ring(5, () => petal(96, 48, b, t, 0.82, { notch: 0.14, point: 0.55, veins: 3 })); heart(18, '#fffbe8', rgba(t, 0.9)); dots(8, 12, 'rgba(255,245,200,1)', 3); }));
  // 12–15 small lotus blossoms seen from above, pink, blue, gold, white
  [['#ffeef4', '#ff6f9c'], ['#eef6ff', '#4a8bff'], ['#fffbe8', '#ffbc3a'], ['#ffffff', '#ffc8dc']].forEach(([b, t], i) => cell(12 + i, () => {
    glow(122, t, 0.18); ring(8, () => petal(112, 30, b, t, 0.7, { point: 0.42, veins: 3 })); ring(8, () => petal(74, 26, b, t, 0.82, { point: 0.42, veins: 2 }), 0.5);
    heart(24, '#fff6c8', 'rgba(255,200,90,0.95)'); dots(12, 18, 'rgba(255,230,150,1)', 3); }));
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 2;
  window.__flowerAtlas = tex;
  return tex;
})();
function makeFlowers(count) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3), rnd = new Float32Array(count * 4), kind = new Float32Array(count * 2);
  // how often each kind falls, and its size: 曼陀羅華 most of all, the great kinds larger and fewer
  const KINDS = [[0, 0.24, 1.0], [1, 0.1, 1.45], [2, 0.14, 1.05], [3, 0.06, 1.5], [4, 0.04, 0.8], [5, 0.04, 0.8], [6, 0.04, 0.8], [7, 0.04, 0.8],
                 [8, 0.05, 0.7], [9, 0.05, 0.7], [10, 0.05, 0.7], [11, 0.05, 0.7], [12, 0.025, 1.1], [13, 0.025, 1.1], [14, 0.025, 1.1], [15, 0.025, 1.1]];
  const total = KINDS.reduce((a, k) => a + k[1], 0);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() * 2 - 1) * 60; pos[i * 3 + 1] = Math.random() * 26; pos[i * 3 + 2] = (Math.random() * 2 - 1) * 60;
    rnd[i * 4] = Math.random(); rnd[i * 4 + 1] = Math.random(); rnd[i * 4 + 2] = Math.random(); rnd[i * 4 + 3] = Math.random();
    let u = Math.random() * total, k = KINDS[0]; for (const kk of KINDS) { if ((u -= kk[1]) <= 0) { k = kk; break; } }
    kind[i * 2] = k[0]; kind[i * 2 + 1] = k[2];
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 4));
  g.setAttribute('aKind', new THREE.BufferAttribute(kind, 2));
  const m = new THREE.ShaderMaterial({
    uniforms: { ...shared, uScale: { value: innerHeight * 0.5 }, uSpeed: { value: reduceMotion ? 0.25 : 1 }, uShower: { value: 0 }, uAtlas: { value: FLOWER_ATLAS } },
    vertexShader: /* glsl */`
      uniform float uTime; uniform float uScale; uniform float uSpeed; uniform float uShower;
      attribute vec4 aRnd; attribute vec2 aKind; varying vec2 vCell; varying vec2 vRot; varying float vTilt; varying float vDepth; varying float vA;
      void main(){
        vec3 p = position;
        float t = uTime * uSpeed;
        float big = aKind.y;
        // the great flowers float down more slowly, turning as they come
        p.y = mod(p.y - t * (0.3 + aRnd.x * 0.35) / sqrt(big), 17.0);
        p.x += sin(t * 0.5 + aRnd.y * 6.28) * 1.2;
        p.z += cos(t * 0.4 + aRnd.z * 6.28) * 1.2;
        vec2 rel = mod(p.xz - cameraPosition.xz + 36.0, 72.0) - 36.0;   // the flowers fall wherever one goes
        p.xz = cameraPosition.xz + rel;
        vA = (1.0 - smoothstep(24.0, 35.0, length(rel))) * step(fract(aRnd.z * 7.31), 0.3 + 0.7 * uShower);
        vA *= smoothstep(0.0, 1.6, p.y) * (1.0 - smoothstep(15.0, 17.0, p.y));   // they fade softly as they touch the ground
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vDepth = -mv.z;
        vA *= smoothstep(0.6, 1.6, vDepth);
        float size = (0.55 + aRnd.w * 0.28) * big * (1.0 + 0.2 * uShower) * uScale / max(vDepth, 0.5);
        gl_PointSize = vA < 0.01 ? 0.0 : min(size, 180.0);
        float k = aKind.x; vCell = vec2(mod(k, 4.0), floor(k / 4.0));
        float a = t * (aRnd.x - 0.5) * 1.2 + aRnd.y * 6.28; vRot = vec2(cos(a), sin(a));
        vTilt = 0.3 + 0.7 * abs(cos(t * (0.35 + aRnd.z * 0.5) + aRnd.w * 6.28));   // a gentle turning, face to edge
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar; uniform sampler2D uAtlas;
      varying vec2 vCell; varying vec2 vRot; varying float vTilt; varying float vDepth; varying float vA;
      void main(){
        vec2 d = gl_PointCoord - 0.5;
        d = vec2(vRot.x * d.x - vRot.y * d.y, vRot.y * d.x + vRot.x * d.y);
        d.y /= vTilt;
        if (abs(d.x) > 0.49 || abs(d.y) > 0.49) discard;
        vec2 uv = vec2((vCell.x + d.x + 0.5) * 0.25, 1.0 - (vCell.y + d.y + 0.5) * 0.25);
        vec4 tx = texture2D(uAtlas, uv);
        float alpha = tx.a * vA;
        if (alpha < 0.02) discard;
        vec3 col = tx.rgb * (1.08 + 0.12 * vTilt);
        col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, vDepth) * 0.8);
        gl_FragColor = vec4(col, alpha * 0.92);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 7; return pts;
}
