/* ---------- the lotus: six rings of cupped petals curling inward, gold at the base, cream, then a rose tip; light from within ---------- */
// (count, base radius, length, half-width, start tilt°, inward bend°, tone) — outer rings many, short and flat; inner rings fewer, longer, upright
const REF_RINGS = [[22, 100, 46, 14, 4, 26, 0], [19, 95, 62, 18, 12, 32, 0.2], [16, 90, 80, 24, 20, 38, 0.4], [14, 85, 100, 30, 28, 50, 0.6], [12, 81, 120, 36, 34, 58, 0.8], [10, 78, 138, 42, 40, 64, 1]]
  .map(([n, r0, L, hw, t0, bend, tone], ri) => ({ n, r0: r0 / 146, L: L / 146, hw: hw / 146, tilt: t0 * Math.PI / 180, bend: bend * Math.PI / 180, tone, ri }));
const REF_PETALS = REF_RINGS.reduce((a, r) => a + r.n, 0);
// one petal in its own frame: grows along +z from the origin and bends up (+y) by r.bend; uv.y = ring index + s, so one material knows the ring's tone
function cupPetalGeometry(r, sx = 6, sy = 10) {
  let fmax = 0; for (let k = 0; k <= 50; k++) { const s = k / 50; fmax = Math.max(fmax, Math.pow(0.06 + s, 0.85) * Math.pow(1 - s, 0.55)); }
  const pos = [], uv = [], idx = [];
  let y = 0, z = 0; const ds = r.L / sy;
  for (let i = 0; i <= sy; i++) {
    const s = i / sy, ph = r.bend * Math.pow(s, 1.3);
    const w = r.hw * 1.08 * Math.pow(0.06 + s, 0.85) * Math.pow(Math.max(1 - s, 0), 0.55) / fmax;   // broad and rounded, coming to a soft point
    const nY = Math.cos(ph), nZ = -Math.sin(ph);           // the inner side of the petal
    for (let j = 0; j <= sx; j++) {
      const u = j / sx * 2 - 1, cup = 0.62 * w * u * u * (1 - 0.25 * s);
      pos.push(u * w, y + nY * cup, z + nZ * cup);
      uv.push((u + 1) / 2, r.ri + Math.min(s, 0.999));
    }
    y += Math.sin(ph) * ds; z += Math.cos(ph) * ds;
  }
  for (let i = 0; i < sy; i++) for (let j = 0; j < sx; j++) { const a = i * (sx + 1) + j, b = a + sx + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals(); return g;
}
const REF_GEOS = REF_RINGS.map(r => cupPetalGeometry(r, LOW ? 6 : 8, LOW ? 10 : 14));
// where each petal sits, opened (o = 1) or closed into a bud (o = 0); a little jitter so no two petals are alike
const _pm = new THREE.Matrix4(), _pq = new THREE.Matrix4();
const REF_JIT = REF_RINGS.map(r => Array.from({ length: r.n }, (_, i) => { const h = Math.sin((i + 1) * 12.9898 + r.ri * 78.233) * 43758.5453; const f = h - Math.floor(h); return [(f - 0.5) * 0.1, (f * 7 % 1 - 0.5) * 0.24, 0.95 + (f * 13 % 1) * 0.1]; }));
function refPetalMatrix(base, r, i, o, spin = 0) {
  const a = (i + (r.ri % 2) * 0.5) / r.n * Math.PI * 2 + spin, [jt, tw, js] = REF_JIT[r.ri][i];
  const shut = Math.PI / 2 - r.bend * 0.5 + 0.12;
  const tilt = (shut + (r.tilt - shut) * o) + jt;
  _pm.makeRotationY(a); _pq.makeTranslation(0, 0, r.r0 * (0.82 + 0.18 * o)); _pm.multiply(_pq);
  _pq.makeRotationX(-tilt); _pm.multiply(_pq); _pq.makeRotationZ(tw); _pm.multiply(_pq);
  _pq.makeScale(js, js, js); _pm.multiply(_pq);
  return _pm.premultiply(base);
}
function refPetalMat({ tip = '#e8849c', opacity = 0.62, depthWrite = false, glow = 1 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uTip: { value: C(tip, 1) }, uOpacity: { value: opacity }, uFade: { value: 1 }, uGlow: { value: glow }, uPhase: { value: Math.random() * 6.28 } },
    vertexShader: VS_COMMON,
    fragmentShader: FS_HEAD + /* glsl */`
      uniform vec3 uTip; uniform float uOpacity; uniform float uFade; uniform float uGlow; uniform float uPhase;
      void main(){
        vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
        float f = pow(1.0 - abs(dot(n, normalize(vViewDir))), 2.0);
        float tone = floor(vUv.y) / 5.0, s = fract(vUv.y), x = vUv.x - 0.5;
        vec3 tipC = uTip * vCol;
        // gold at the very base, a glowing cream-yellow over the lower part, then rose rising to the tip (inner rings warmer)
        vec3 pk = mix(mix(tipC, vec3(1.0, 0.6, 0.48), 0.3 * (1.0 - tone)), tipC, 0.5);
        vec3 c0 = vec3(0.96, 0.7, 0.28), c1 = vec3(1.0, 0.93, 0.66), c2 = mix(vec3(1.0, 0.95, 0.86), pk, 0.3);
        vec3 col = s < 0.12 ? mix(c0, c1, s / 0.12) : s < 0.36 ? mix(c1, c2, (s - 0.12) / 0.24) : s < 0.7 ? mix(c2, pk, smoothstep(0.36, 0.7, s)) : pk * (1.0 - 0.1 * (s - 0.7) / 0.3);
        // deeper rose along each petal's edges and its tip, so the petals read one from another
        col = mix(col, pk * 0.82, smoothstep(0.28, 0.5, abs(x)) * smoothstep(0.3, 0.85, s) * 0.6);
        // soft light from above, and the cup's inside a little shaded
        vec3 L = normalize(vec3(0.35, 1.0, 0.45));
        float dif = max(dot(n, L), 0.0), wrap = 0.5 + 0.5 * dot(n, L);
        col *= 0.72 + 0.22 * wrap + 0.14 * dif;
        // faint lengthwise veins
        col *= 1.0 - 0.05 * pow(abs(sin(x * 3.14159 * 9.0 / (0.3 + 0.7 * s))), 6.0);
        // the warm light from within: strongest at the base of each petal
        col += vec3(1.0, 0.86, 0.5) * uGlow * 0.55 * pow(1.0 - s, 1.7);
        col += mix(pk, vec3(1.0), 0.6) * f * 0.2;
        col += vec3(1.0, 0.92, 0.78) * 0.035 * (0.5 + 0.5 * sin(uTime * 0.7 + uPhase + vWPos.x * 0.3));
        float a = clamp(uOpacity + 0.2 * f + 0.08 * (1.0 - s), 0.0, 1.0) * uFade;
        gl_FragColor = vec4(applyFog(col), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, side: THREE.DoubleSide, depthWrite,
  });
}
// a set of lotuses drawn as six instanced rings (one draw per ring for all of them); set() places one lotus, opened by o
function lotusSet(count, { mat, tips = null, renderOrder = 3, rings = REF_RINGS } = {}) {
  if (tips) mat.uniforms.uTip.value.set(1, 1, 1); // each petal's tip colour comes from its instance colour
  const meshes = rings.map(r => {
    const m = new THREE.InstancedMesh(REF_GEOS[r.ri], mat, count * r.n); m.renderOrder = renderOrder; m.frustumCulled = false;
    for (let k = 0; k < count * r.n; k++) m.setColorAt(k, C(tips ? tips(Math.floor(k / r.n), r, k % r.n) : '#ffffff', 1));
    m.instanceColor.needsUpdate = true; scene.add(m); return m;
  });
  return {
    meshes,
    set(li, base, o = 1, spin = 0) { rings.forEach((r, k) => { const m = meshes[k]; for (let i = 0; i < r.n; i++) m.setMatrixAt(li * r.n + i, refPetalMatrix(base, r, i, o, spin)); m.instanceMatrix.needsUpdate = true; }); },
    tint(li, fn) { rings.forEach((r, k) => { for (let i = 0; i < r.n; i++) meshes[k].setColorAt(li * r.n + i, fn(r, i)); meshes[k].instanceColor.needsUpdate = true; }); },
    set visible(v) { meshes.forEach(m => { m.visible = v; }); },
  };
}
// the broad flat seed pod with its nineteen seeds, height and radius for a lotus of radius 1
function refPodGeometry() {
  const R = 0.56, top = 0.47;
  const pod = new THREE.LatheGeometry([[0.001, top - 0.15], [R * 0.55, top - 0.145], [R * 0.86, top - 0.11], [R, top - 0.05], [R * 0.995, top - 0.015], [R * 0.95, top], [R * 0.5, top + 0.012], [0.001, top + 0.016]].map(([x, y]) => new THREE.Vector2(x, y)), LOW ? 24 : 36);
  pod.computeVertexNormals();
  const seeds = [[0, 0]]; for (let k = 0; k < 6; k++) seeds.push([Math.cos(k / 6 * 6.2832) * R * 0.36, Math.sin(k / 6 * 6.2832) * R * 0.36]);
  for (let k = 0; k < 12; k++) seeds.push([Math.cos((k + 0.5) / 12 * 6.2832) * R * 0.7, Math.sin((k + 0.5) / 12 * 6.2832) * R * 0.7]);
  const sg = seeds.map(([x, z]) => { const s = new THREE.SphereGeometry(R * 0.085, 10, 6); s.scale(1, 0.42, 1); s.translate(x, top + 0.008 + 0.012 * (1 - Math.hypot(x, z) / R), z); return s; });
  return { pod, seeds: mergeGeometries(sg) };
}
const REF_POD = refPodGeometry();
function refGoldMat(col, opacity, rim) {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uColor: { value: C(col, 1) }, uOpacity: { value: opacity }, uRim: { value: rim } },
    vertexShader: VS_COMMON,
    fragmentShader: FS_HEAD + /* glsl */`
      uniform vec3 uColor; uniform float uOpacity; uniform float uRim;
      void main(){
        vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
        float f = pow(1.0 - abs(dot(n, normalize(vViewDir))), 2.5);
        float up = max(n.y, 0.0);
        vec3 col = uColor * (0.7 + 0.35 * up) + vec3(1.0, 0.9, 0.6) * 0.12 * up + vec3(1.0, 0.85, 0.55) * f * uRim;
        gl_FragColor = vec4(applyFog(col), clamp(uOpacity + 0.15 * f, 0.0, 1.0));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, side: THREE.DoubleSide, depthWrite: true,
  });
}
const refPodMat = refGoldMat('#f4bb52', 0.95, 0.35);
const refSeedMat = refGoldMat('#b77a2e', 0.98, 0.25);
// one whole open lotus as a single geometry, radius R
function refLotusMerged(R = 1.7, yScale = 1) {
  const parts = [], base = new THREE.Matrix4().makeScale(R, R * yScale, R);
  REF_RINGS.forEach(r => { for (let i = 0; i < r.n; i++) { const g = REF_GEOS[r.ri].clone(); g.applyMatrix4(refPetalMatrix(base, r, i, 1)); parts.push(g); } });
  return mergeGeometries(parts);
}
