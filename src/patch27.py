p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
a = s.index("  // 幢上寶縵如夜摩天宮")
end_mark = "    bg.setAttribute('aBan', new THREE.InstancedBufferAttribute(banCol, 3)); banners.count = nb; scene.add(banners);\n  }\n"
b = s.index(end_mark) + len(end_mark)
new = r"""  // 幢上寶縵如夜摩天宮，復有五百億微妙寶珠，以為映飾:
  // a great 寶蓋 of three tiers like the roofs of a heavenly palace. Each roof is an inverted lotus of gold,
  // hung with a scalloped valance of silk; beneath the lowest hangs a net of pearls, and from the net
  // strands of jewels, tassels and small bells. Its ceiling, seen from below, is a lotus of the seven jewels.
  const CT = [
    { r: 17.6, y: 0.0, top: 12.4, h: 2.6, vd: 2.7, n: 24 },
    { r: 12.9, y: 4.2, top: 8.2, h: 2.2, vd: 1.0, n: 16 },
    { r: 8.7, y: 7.8, top: 3.0, h: 2.4, vd: 1.0, n: 12 },
  ];
  {
    const parts = [];
    const tagC = (g, part, n = 0) => { const c = g.attributes.position.count; g.setAttribute('aPart', new THREE.Float32BufferAttribute(new Float32Array(c).fill(part), 1)); g.setAttribute('aN', new THREE.Float32BufferAttribute(new Float32Array(c).fill(n), 1)); if (g.index) g = g.toNonIndexed(); return g; };
    const V2 = a => a.map(([x, y]) => new THREE.Vector2(x, y));
    // the ceiling under the lowest tier
    { const g = new THREE.CircleGeometry(CT[0].r - 0.3, 96); g.rotateX(Math.PI / 2); g.translate(0, -0.06, 0); parts.push(tagC(g, 2)); }
    CT.forEach((t, i) => {
      // the roof: a lotus turned downward, its eave lifted at the rim
      const roof = new THREE.LatheGeometry(V2([[t.top, t.y + t.h], [(t.top * 0.55 + t.r * 0.45), t.y + t.h * 0.62], [t.r - 0.5, t.y + 0.3], [t.r + 0.45, t.y + 0.42], [t.r + 0.38, t.y + 0.08], [t.r, t.y - 0.05]]), 96);
      parts.push(tagC(roof, 0));
      // the valance of silk hanging from the eave
      const val = new THREE.CylinderGeometry(t.r - 0.15, t.r - 0.15, t.vd, 120, 1, true); val.translate(0, t.y - t.vd / 2, 0); parts.push(tagC(val, 1, t.n));
      // a drum of lapis between this roof and the next
      if (i < CT.length - 1) { const d = new THREE.CylinderGeometry(CT[i + 1].top * 0.0 + t.top * 0.93, t.top * 0.93, CT[i + 1].y - (t.y + t.h) + 0.1, 64, 1, true); d.translate(0, (t.y + t.h + CT[i + 1].y) / 2, 0); parts.push(tagC(d, 4)); }
    });
    // the crown: a lotus holding a great 寶珠, with a spire of light
    const ty = CT[2].y + CT[2].h;
    parts.push(tagC(new THREE.LatheGeometry(V2([[3.0, ty], [3.4, ty + 0.5], [2.6, ty + 1.2], [1.4, ty + 1.5], [0.9, ty + 1.4]]), 48), 0));
    { const g = new THREE.SphereGeometry(1.5, 32, 20); g.translate(0, ty + 2.9, 0); parts.push(tagC(g, 3)); }
    parts.push(tagC(new THREE.LatheGeometry(V2([[0.6, ty + 4.2], [0.9, ty + 4.5], [0.35, ty + 5.0], [0.5, ty + 5.4], [0.2, ty + 6.4], [0.001, ty + 7.6]]), 24), 0));
    const geo = mergeGeometries(parts);
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...shared },
      vertexShader: /* glsl */`
        attribute float aPart; attribute float aN; varying float vPart; varying float vN2; varying vec3 vL; varying vec2 vUv; varying vec3 vNrm; varying vec3 vView; varying float vDepth;
        void main(){
          vPart = aPart; vN2 = aN; vL = position; vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNrm = normalize(mat3(modelMatrix) * normal); vView = normalize(cameraPosition - wp.xyz);
          vec4 mv = viewMatrix * wp; vDepth = -mv.z; gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform float uTime; uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar;
        varying float vPart; varying float vN2; varying vec3 vL; varying vec2 vUv; varying vec3 vNrm; varying vec3 vView; varying float vDepth;
        vec3 jewel(float k){ k = mod(k, 7.0);
          return k < 1.0 ? vec3(1.0, 0.78, 0.36) : k < 2.0 ? vec3(0.55, 0.75, 1.0) : k < 3.0 ? vec3(1.0, 0.56, 0.68) : k < 4.0 ? vec3(0.5, 0.92, 0.82) : k < 5.0 ? vec3(0.78, 0.62, 1.0) : k < 6.0 ? vec3(0.62, 0.9, 1.0) : vec3(1.0, 0.7, 0.5); }
        void main(){
          float ang = atan(vL.x, vL.z), A = ang / 6.2832 + 0.5;
          float ndv = abs(dot(normalize(vNrm), vView)), rim = pow(1.0 - ndv, 2.0);
          vec3 gold = vec3(1.0, 0.76, 0.36);
          vec3 col; float a;
          if (vPart < 0.5) {
            // gold lotus petals laid over the roof, their tips toward the eave, a band of jewels at the rim
            float v = vUv.y, u = fract(A * 32.0) - 0.5;
            float petal = abs(u) - 0.46 * sqrt(clamp(v * 1.4, 0.0, 1.0));
            float edge = 1.0 - smoothstep(0.0, 0.05, abs(petal));
            float inPet = 1.0 - smoothstep(-0.02, 0.02, petal);
            float rib = pow(1.0 - abs(u) * 2.0, 8.0) * inPet * 0.18;
            vec3 pt = mix(gold, jewel(floor(A * 32.0) * 3.0), 0.32);
            col = pt * (0.78 + 0.22 * inPet) + vec3(1.0, 0.55, 0.65) * smoothstep(0.55, 0.95, v) * inPet * 0.22;
            col += vec3(1.0, 0.9, 0.65) * (edge * 0.2 + rib);
            float band = smoothstep(0.78, 0.82, v) * (1.0 - smoothstep(0.9, 0.94, v));
            col = mix(col, jewel(floor(A * 48.0)) * 1.15, band * 0.7);
            a = 0.42 + 0.1 * edge + rim * 0.25;
          } else if (vPart < 1.5) {
            // silk valance: each scallop its own jewel colour, soft folds, a gold hem following the scallop
            float n = vN2, sc = fract(A * n), k = floor(A * n);
            float cut = 0.38 * (1.0 - sin(3.14159 * sc));
            if (vUv.y < cut) discard;
            float fold = pow(0.5 + 0.5 * cos(sc * 6.2832 * 3.0), 2.0);
            col = mix(jewel(k), vec3(1.0), 0.18) * (0.78 + 0.22 * fold);
            float hem = 1.0 - smoothstep(0.05, 0.09, vUv.y - cut);
            float top = smoothstep(0.86, 0.9, vUv.y);
            vec2 q = vec2((sc - 0.5) * 2.4, (vUv.y - 0.55) * 2.0); float lot = 1.0 - smoothstep(0.16, 0.2, length(q));
            col = mix(col, gold * 1.3, max(hem, top) * 0.85);
            col = mix(col, vec3(1.3, 1.22, 1.08), lot * 0.6);
            a = 0.62 + 0.15 * max(hem, top) + rim * 0.2;
          } else if (vPart < 2.5) {
            // the ceiling: a great lotus at the centre, rings of the seven jewels, a ring of small lotuses
            float r = length(vL.xz) / ${(17.3).toFixed(1)};
            float pet = pow(0.5 + 0.5 * cos(ang * 16.0), 1.5);
            float lotus = (1.0 - smoothstep(0.08 + 0.16 * pet, 0.1 + 0.16 * pet, r));
            float lotus2 = (1.0 - smoothstep(0.05 + 0.1 * pow(0.5 + 0.5 * cos(ang * 16.0 + 3.14159), 1.5), 0.07 + 0.1 * pow(0.5 + 0.5 * cos(ang * 16.0 + 3.14159), 1.5), r));
            float ring = floor(r * 9.0);
            col = jewel(ring + 2.0) * 0.85;
            float div = 1.0 - smoothstep(0.0, 0.05, abs(fract(r * 9.0) - 0.5) - 0.42);
            col = mix(col, gold * 1.2, div * 0.8);
            float sm = 0.0; { float aa = fract(A * 24.0) - 0.5; vec2 q = vec2(aa * 6.2832 * r * 24.0 / 6.2832, (r - 0.62) * 9.0); float d = length(q * vec2(1.0, 1.0)); sm = 1.0 - smoothstep(0.32, 0.4, d); }
            col = mix(col, vec3(1.0, 0.72, 0.82) * 1.2, sm * 0.8);
            col = mix(col, vec3(1.0, 0.78, 0.86) * 1.15, lotus * 0.85);
            col = mix(col, vec3(1.25, 1.12, 0.8), lotus2);
            col *= 0.85 + 0.15 * sin(r * 40.0 - uTime * 0.4);
            a = 0.6 + 0.2 * lotus;
          } else if (vPart < 3.5) {
            // 寶珠 at the crown, its colours turning slowly
            col = (0.75 + 0.35 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + vL.y * 0.15 + uTime * 0.05 + ang * 0.16))) * 1.15 + vec3(0.5) * rim;
            a = 0.75;
          } else {
            // the drum: lapis set with gold
            float dot2 = 1.0 - smoothstep(0.18, 0.3, length(vec2(fract(A * 48.0) - 0.5, (fract(vUv.y * 2.0) - 0.5) * 0.8)));
            col = mix(vec3(0.45, 0.62, 1.0), gold * 1.3, dot2 * 0.8);
            a = 0.55;
          }
          col += vec3(1.0, 0.95, 0.85) * rim * 0.25;
          col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, vDepth) * 0.5);
          gl_FragColor = vec4(col, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const canopy = new THREE.Mesh(geo, mat); canopy.position.set(TX, ptop, TZ); canopy.renderOrder = 6; scene.add(canopy);
  }
  const RIM = CT[0].r;
  const hang = () => ptop - CT[0].vd;
  // 妙真珠網: a net of pearls in diamonds below the lowest valance, linked with fine threads of gold
  {
    const net = [], P = (r, a, y) => new THREE.Vector3(TX + Math.sin(a) * r, ptop + y, TZ + Math.cos(a) * r);
    const bells = [];
    CT.forEach((t, ti) => {
      const n = t.n, rr = t.r - 0.2, rows = ti === 0 ? 3 : 1, dy = ti === 0 ? 1.35 : 1.0;
      const node = (row, k) => P(rr, ((k + (row % 2 ? 0 : 0.5)) / n) * 6.2832 + Math.PI, t.y - t.vd - row * dy);
      for (let k = 0; k < n; k++) {
        for (let row = 0; row < rows; row++) {
          const p0 = node(row, k);
          lights.push({ p: p0, c: C(row % 2 ? '#fffaf0' : HUNDRED[(k + row) % 8], 0.55), s: 0.42, w: 0.3 });
          if (row + 1 < rows) {
            const q1 = node(row + 1, k), q2 = node(row + 1, row % 2 ? k - 1 : k + 1);
            net.push(p0, q1, p0, q2);
            for (const q of [q1, q2]) for (const u of [0.33, 0.66]) lights.push({ p: p0.clone().lerp(q, u), c: C('#fffaf0', 0.4), s: 0.22, w: 0.3 });
          }
        }
        // a strand of jewels ending in a tassel of light and a small bell
        if (ti === 2) continue;
        const last = node(rows - 1, k), NJ = ti === 0 ? 4 : 0;
        for (let j = 1; j <= NJ; j++) lights.push({ p: last.clone().add(new THREE.Vector3(0, -j * 0.55, 0)), c: C(HUNDRED[(k * 3 + j) % 8], 0.5), s: 0.36, w: 0.5 });
        const bp = last.clone().add(new THREE.Vector3(0, -NJ * 0.55 - 0.55, 0));
        net.push(last, bp.clone().add(new THREE.Vector3(0, 0.35, 0)));
        bells.push(bp);
        lights.push({ p: bp.clone().add(new THREE.Vector3(0, -0.45, 0)), c: C('#fff6e0', 0.7), s: 0.5, w: 0.5 });
      }
    });
    CT.forEach((t) => {
      // rings of jewels along each eave
      for (let k = 0; k < t.n * 3; k++) { const a = k / (t.n * 3) * 6.2832; lights.push({ p: P(t.r + 0.4, a, t.y + 0.45), c: C(HUNDRED[k % 8], 0.6), s: 0.5, w: 0.2 }); }
    });
    const lg = new THREE.BufferGeometry().setFromPoints(net);
    const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: C('#ffe6b0', 1.0), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    lines.renderOrder = 7; scene.add(lines);
    // 寶鈴: small bells of gold, each the size of a hand
    const bellG = new THREE.LatheGeometry([[0.001, 0.36], [0.08, 0.36], [0.13, 0.3], [0.17, 0.12], [0.23, -0.06], [0.27, -0.14], [0.25, -0.17], [0.001, -0.12]].map(([x, y]) => new THREE.Vector2(x, y)), 12);
    const bellM = new THREE.InstancedMesh(bellG, glowMat({ color: '#ffd98a', opacity: 0.75, rim: 1.6, core: 0.9 }), bells.length);
    bells.forEach((p, i) => { o.position.copy(p); o.rotation.set(0, 0, 0); o.scale.setScalar(1.3); o.updateMatrix(); bellM.setMatrixAt(i, o.matrix); });
    bellM.renderOrder = 7; scene.add(bellM);
  }
  // 幡: long banners of soft silk, each with a pointed head, a body of panels and a skirt of streamers,
  // hanging from the eave all round and stirring in the air like cloth
  {
    const NB = LOW ? 10 : 14, BL = 19, BW = 2.6;
    const bg = new THREE.PlaneGeometry(BW, BL, LOW ? 6 : 10, LOW ? 40 : 64); bg.translate(0, -BL / 2, 0);
    const bm = new THREE.ShaderMaterial({
      uniforms: { ...shared },
      vertexShader: /* glsl */`
        uniform float uTime; attribute vec3 aBan; varying vec2 vUv; varying vec3 vC; varying float vDepth; varying vec3 vW;
        void main(){
          vUv = uv; vC = aBan;
          vec3 p = position;
          float h = 1.0 - uv.y, xu = uv.x;                          // h: 0 at the top, 1 at the foot
          float ph = vC.r * 11.0 + vC.g * 7.0 + vC.b * 3.0;
          float tail = smoothstep(0.66, 0.72, h), strip = floor(xu * 4.0 - 0.001);
          // the whole banner swings slowly; a ripple runs down it and across it like silk in a breeze
          p.z += (sin(uTime * 0.55 + ph + h * 2.2) * 1.2 + sin(uTime * 1.2 + ph * 2.0 + h * 5.5) * 0.4) * pow(h, 1.3);
          p.z += sin(uTime * 1.8 + ph + h * 9.0 + xu * 3.5) * 0.28 * h;
          p.x += sin(uTime * 0.4 + ph + h * 1.6) * 0.4 * h;
          // the streamers part a little and flutter each on its own
          p.z += sin(uTime * 2.1 + strip * 1.9 + h * 8.0 + ph) * 0.6 * tail * (h - 0.66);
          p.x += (strip - 1.5) * 0.5 * tail * (h - 0.66);
          // a soft taper: the silk gathers a little at the top under the head
          p.x *= 0.82 + 0.18 * smoothstep(0.04, 0.14, h);
          vec4 w = vec4(p, 1.0);
          #ifdef USE_INSTANCING
            w = instanceMatrix * w;
          #endif
          vec4 wp = modelMatrix * w; vW = wp.xyz;
          vec4 mv = viewMatrix * wp; vDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform float uTime; uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar;
        varying vec2 vUv; varying vec3 vC; varying float vDepth; varying vec3 vW;
        void main(){
          float x = abs(vUv.x - 0.5) * 2.0, h = 1.0 - vUv.y;
          float border = 0.0, band = 0.0, lot = 0.0;
          if (h < 0.08) {                                            // 幡首: a triangle of gold-edged silk
            float w = h / 0.08; if (x > w) discard;
            border = smoothstep(w - 0.14, w - 0.04, x);
            lot = 1.0 - smoothstep(0.1, 0.16, length(vec2((vUv.x - 0.5) * 1.3, h - 0.05) * vec2(1.0, 3.0)));
          } else if (h < 0.68) {                                     // 幡身: panels with gold bands, a lotus jewel in each
            float ph2 = (h - 0.08) / 0.15, f = fract(ph2);
            band = 1.0 - smoothstep(0.03, 0.06, min(f, 1.0 - f));
            border = smoothstep(0.8, 0.88, x);
            vec2 q = vec2((vUv.x - 0.5) * 2.2, (f - 0.5) * 1.2); float rq = length(q), aq = atan(q.y, q.x);
            lot = 1.0 - smoothstep(0.2 + 0.07 * pow(0.5 + 0.5 * cos(aq * 8.0), 2.0), 0.24 + 0.07 * pow(0.5 + 0.5 * cos(aq * 8.0), 2.0), rq);
          } else {                                                   // 幡足: four streamers, pointed at the end
            float sx = fract(vUv.x * 4.0 - 0.001), si = floor(vUv.x * 4.0 - 0.001);
            float endH = 0.985 - 0.05 * abs(si - 1.5);
            float t = clamp((h - 0.7) / (endH - 0.7), 0.0, 1.0);
            float hw = 0.38 * (1.0 - smoothstep(0.82, 1.0, t));
            if (abs(sx - 0.5) > hw || h > endH) discard;
            border = smoothstep(hw - 0.1, hw - 0.03, abs(sx - 0.5));
            band = 1.0 - smoothstep(0.0, 0.02, h - 0.69);
          }
          vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
          float lam = 0.68 + 0.32 * abs(dot(n, normalize(vec3(0.3, 0.8, 0.5))));
          vec3 base = mix(vC, vec3(1.0), 0.14) * lam;
          base *= 0.92 + 0.08 * sin(h * 70.0 + x * 4.0);             // the weave catching the light
          vec3 col = mix(base, vec3(1.3, 1.06, 0.62), max(border, band) * 0.8);
          col = mix(col, vec3(1.3, 1.22, 1.06), lot * 0.65);
          float a = 0.66 + 0.18 * max(border, band) + 0.16 * lot;
          col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, vDepth) * 0.6);
          gl_FragColor = vec4(col, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const banners = new THREE.InstancedMesh(bg, bm, NB); banners.renderOrder = 6; banners.frustumCulled = false;
    const BAN = ['#ff6f9c', '#4a8bff', '#ffbc3a', '#3fc8ff', '#a87cff', '#2fd69a', '#ff8a5c', '#ffd27a'];
    let nb = 0; const banCol = new Float32Array(NB * 3);
    for (let k = 0; k < NB; k++) {
      const phi = (k + 0.5) / NB * 6.2832, r = RIM + 0.9;
      if (Math.cos(phi) > 0.72) continue;                       // leave the front open, so the Buddha is seen
      o.position.set(TX + Math.sin(phi) * r, ptop + 0.2, TZ + Math.cos(phi) * r); o.rotation.set(0, phi, 0); o.scale.set(1, 1, 1); o.updateMatrix();
      banners.setMatrixAt(nb, o.matrix); C(BAN[k % 8], 1).toArray(banCol, nb * 3); nb++;
    }
    bg.setAttribute('aBan', new THREE.InstancedBufferAttribute(banCol, 3)); banners.count = nb; scene.add(banners);
  }
"""
new = new.replace("${(17.3).toFixed(1)}", "17.3")
s = s[:a] + new + s[b:]
rep("lights.push({ p: new THREE.Vector3(TX, ptop + 7.8 * 1.7 + 0.8, TZ), c: C('#fff6e0', 1.0), s: 3.6, w: 0 });",
    "lights.push({ p: new THREE.Vector3(TX, ptop + 10.2 + 2.9, TZ), c: C('#fff6e0', 1.0), s: 4.2, w: 0 }, { p: new THREE.Vector3(TX, ptop + 10.2 + 7.6, TZ), c: C('#ffe6b0', 0.8), s: 1.6, w: 0 });")
# the instruments that float in the air keep clear of the open court before the Buddha
rep("  const byKind = INSTR.map(() => []);", "  for (let i = places.length - 1; i >= 0; i--) if (places[i].z < -34 && Math.abs(places[i].x) < 64) places.splice(i, 1);\n  const byKind = INSTR.map(() => []);")
open(p,'w',encoding='utf-8').write(s); print('patch27 ok')
