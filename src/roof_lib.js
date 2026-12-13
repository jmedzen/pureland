/* ---------- 宮殿屋頂: glazed hip roofs with curving eaves, tiles, ridges and painted rafters (shared by the halls) ---------- */
// a hip roof: square in plan, its slope concave, its four corners lifting at the eaves like wings (觀經: 樓閣千萬，百寶合成)
function hipRoof({ wE, wT, y0, H, lift = 0.5, flare = 0.12, segA = 96, segT = 12 }) {
  const P = [], R = [], idx = [];
  for (let i = 0; i <= segT; i++) {
    const t = i / segT;
    for (let j = 0; j <= segA; j++) {
      const th = j / segA * Math.PI * 2, c = Math.cos(th), s = Math.sin(th), mx = Math.max(Math.abs(c), Math.abs(s));
      const corner = Math.pow(Math.min(Math.abs(c), Math.abs(s)) / mx, 6);
      const r = (wE + (wT - wE) * t) * (1 + flare * corner * (1 - t) * (1 - t));
      const y = y0 + H * Math.pow(t, 1.7) + lift * corner * Math.pow(1 - t, 3);
      P.push(c / mx * r, y, s / mx * r); R.push(t, corner);
    }
  }
  for (let i = 0; i < segT; i++) for (let j = 0; j < segA; j++) { const a = i * (segA + 1) + j, b = a + segA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aRoof', new THREE.Float32BufferAttribute(R, 2));
  g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2));
  return g;
}
const ROOF_VS = VS_COMMON.replace('void main(){', 'attribute vec2 aRoof; varying vec2 vRoof; varying vec3 vLoc;\n  void main(){ vRoof = aRoof; vLoc = position;');
// 琉璃瓦: rows of round tiles of coloured glaze, golden hip ridges and tile-ends, and under the eaves the painted rafters
function roofMat({ opacity = 0.86, tile = 0.24 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uTile: { value: tile }, uOpacity: { value: opacity } },
    vertexShader: ROOF_VS,
    fragmentShader: FS_HEAD + /* glsl */`
      uniform float uTile; uniform float uOpacity; varying vec2 vRoof; varying vec3 vLoc;
      void main(){
        vec3 n = normalize(vN), V = normalize(vViewDir);
        bool under = !gl_FrontFacing; if (under) n = -n;
        vec3 L = normalize(vec3(0.3, 0.85, 0.5));
        float ax = abs(vLoc.x), az = abs(vLoc.z);
        float along = ax > az ? vLoc.z : vLoc.x;                 // along the eave of this face
        vec3 e = ax > az ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
        float hipD = abs(ax - az);                                 // distance to the hip ridge
        float t = vRoof.x, cor = vRoof.y;
        vec3 base = vCol;
        float a = uOpacity;
        vec3 col;
        if (!under) {
          // round tiles in rows down the slope: each a little cylinder of glaze
          float f = fract(along / uTile) - 0.5, prof = cos(f * 3.1416);
          vec3 nt = normalize(n + e * (-sin(f * 3.1416) * 0.9));
          float gap = smoothstep(0.38, 0.5, abs(f));
          // the courses where one tile laps over the next
          float course = smoothstep(0.82, 1.0, fract(t * 14.0 + 0.5 * step(0.0, f)));
          float dl = max(dot(nt, L), 0.0);
          col = base * (0.42 + 0.6 * dl) * (1.0 - 0.35 * gap) * (1.0 - 0.18 * course);
          // the glaze: a sharp sheen and the sky in it
          vec3 Rv = reflect(-V, nt);
          float fr = 0.04 + 0.96 * pow(1.0 - max(dot(nt, V), 0.0), 5.0);
          vec3 sky = mix(vec3(1.0, 0.95, 0.86), vec3(0.5, 0.7, 1.2), smoothstep(-0.1, 0.6, Rv.y));
          col = mix(col, sky * mix(vec3(1.0), base, 0.35), fr * 0.55);
          col += vec3(1.0, 0.97, 0.9) * pow(max(dot(Rv, L), 0.0), 90.0) * 1.4 * (1.0 - gap);
          // light within the jewel glaze
          col += base * 0.12 * prof;
          // golden hip ridges and the row of tile-ends along the eaves
          float hip = 1.0 - smoothstep(0.05, 0.16, hipD);
          float ends = 1.0 - smoothstep(0.02, 0.05, t);
          vec3 gold = vec3(1.0, 0.72, 0.3) * (0.6 + 0.8 * pow(max(dot(reflect(-V, n), L), 0.0), 12.0)) + vec3(0.18, 0.12, 0.04);
          col = mix(col, gold, max(hip, ends * 0.9));
          a = mix(a, 0.97, max(hip, ends));
        } else {
          // under the eaves: rafters close together, their ends painted, warm with the light inside the hall
          float f = fract(along / (uTile * 0.9)) - 0.5;
          float raf = smoothstep(0.32, 0.22, abs(f));
          col = mix(base * 0.45 + vec3(0.12, 0.08, 0.06), mix(base, vec3(1.0, 0.85, 0.55), 0.5) * 0.85, raf);
          float paint = (1.0 - smoothstep(0.03, 0.09, t)) * raf;
          col = mix(col, vec3(0.25, 0.55, 1.0), paint * 0.7);
          col += vec3(1.0, 0.85, 0.6) * 0.15;
          a = 0.95;
        }
        gl_FragColor = vec4(applyFog(col), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, side: THREE.DoubleSide, depthWrite: true,
  });
}
// the timber of a hall: beams with painted bands, a row of bracket sets under the eaves (斗栱), and the jewel finial on top
function hallFrame({ w, colH, eaveY, upper = null }) {
  const parts = [];
  for (const [sx, sz, len] of [[0, 1, 2 * w], [0, -1, 2 * w], [1, 0, 2 * w], [-1, 0, 2 * w]]) {
    for (const [hy, hh, hd] of [[colH - 0.12, 0.26, 0.16], [colH - 0.46, 0.14, 0.12]]) {
      const b = new THREE.BoxGeometry(sz ? len + 0.2 : hd, hh, sz ? hd : len + 0.2); b.translate(sx * w, hy, sz * w); parts.push(b);
    }
    // bracket sets: a block, an arm across, a block on the arm
    const n = Math.round(2 * w / 0.5);
    for (let k = 0; k <= n; k++) {
      const u = -w + k * 2 * w / n, x = sz ? u : sx * w, z = sz ? sz * w : u;
      const b1 = new THREE.BoxGeometry(0.16, 0.12, 0.16); b1.translate(x, colH + 0.06, z); parts.push(b1);
      const arm = new THREE.BoxGeometry(sz ? 0.34 : 0.08, 0.08, sz ? 0.08 : 0.34); arm.translate(x, colH + 0.16, z); parts.push(arm);
      const out = new THREE.BoxGeometry(sz ? 0.08 : 0.4, 0.08, sz ? 0.4 : 0.08); out.translate(x + sx * 0.1, colH + 0.24, z + sz * 0.1); parts.push(out);
      const b2 = new THREE.BoxGeometry(0.12, 0.08, 0.12); b2.translate(x + sx * 0.2, colH + 0.32, z + sz * 0.2); parts.push(b2);
    }
  }
  if (upper) { const wall = new THREE.CylinderGeometry(upper.w * 1.414, upper.w * 1.414, upper.h, 4, 1, true); wall.rotateY(Math.PI / 4); wall.translate(0, upper.y + upper.h / 2, 0); parts.push(wall); }
  return mergeGeometries(parts.map(g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }));
}
function finialGeo(y, k = 1) {
  return new THREE.LatheGeometry([[0.001, 0], [0.32, 0.05], [0.36, 0.16], [0.22, 0.26], [0.3, 0.42], [0.34, 0.6], [0.2, 0.82], [0.08, 0.95], [0.14, 1.08], [0.06, 1.22], [0.001, 1.4]].map(([x, yy]) => new THREE.Vector2(x * k, y + yy * k)), 16);
}
