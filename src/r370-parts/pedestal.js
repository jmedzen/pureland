
  /* ---------- 花台: the great lotus stands on a jewelled pedestal of red 摩尼 ----------
     觀經第七觀：「此蓮花臺，八萬金剛甄叔迦寶、梵摩尼寶、妙真珠網，以為交飾。」甄叔迦寶 is the red jewel (kiṃśuka, red as its flower).
     A 須彌座 carved from one red mani: a plinth, a band of downturned lotus petals (覆蓮), a waist (束腰) set with great mani jewels
     in gold and hung with nets of pearls, and a cornice on which the great lotus rests. All of it is gem: lit from within,
     clear red at its heart, rose and pale at its thin edges, with light moving inside it and the sky caught on its facets. */
  {
    const PH = MAIN_LIFT, G = new THREE.Group(); G.position.set(TX, 0, TZ); scene.add(G);
    const V2 = a => a.map(([x, y]) => new THREE.Vector2(x, y));
    const facet = g => { const h = g.toNonIndexed(); h.computeVertexNormals(); return h; };   // flat facets, as a cut gem
    // the gem: path length through the stone sets the colour (deep clear red where one looks straight in, rose at the thin edges),
    // an inner fire from a field of cleavage planes seen through refraction, a few stars of light deep inside, the sky caught on each facet
    const gemMat = ({ a = '#ff9aa6', b = '#f02a50', glow = 0.32, fire = 0.42, opacity = 0.9, side = THREE.FrontSide, stars = 1, core = 1 } = {}) => new THREE.ShaderMaterial({
      uniforms: { ...shared, uA: { value: C(a) }, uB: { value: C(b) }, uGlow: { value: glow }, uFire: { value: fire }, uOpacity: { value: opacity }, uStars: { value: stars }, uCore: { value: core }, uC: { value: new THREE.Vector3(TX, PH, TZ) } },
      vertexShader: VS_COMMON,
      fragmentShader: FS_HEAD + /* glsl */`
        uniform vec3 uA, uB, uC; uniform float uGlow, uFire, uOpacity, uStars, uCore;
        vec3 h3(vec3 p){ p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
        float cellEdge(vec3 p){ vec3 i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0;
          for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 o = vec3(float(x), float(y), float(z)); vec3 r = o + h3(i + o) - f; float d = dot(r, r);
            if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
          return sqrt(d2) - sqrt(d1); }
        void main(){
          vec3 n = normalize(vN), V = normalize(vViewDir); if (!gl_FrontFacing) n = -n;
          float ndv = clamp(dot(n, V), 0.0, 1.0);
          float fh = fract(sin(dot(floor(n * 6.0 + 0.5), vec3(12.9898, 78.233, 37.719))) * 43758.5453);   // each facet its own
          // colour by depth of stone: straight in = rich clear red, glancing = thin = rose
          vec3 rd0 = refract(-V, n, 0.57);
          vec3 body = mix(uA, uB, smoothstep(0.05, 0.85, ndv));
          // the stone is not one flat tone: deeper and paler zones lie at different depths and shift against each other as one moves
          vec3 dp = vWPos * 0.22 + rd0 * 3.0;
          float zone = 0.5 + 0.5 * sin(dp.x * 1.7 + sin(dp.y * 2.3 + dp.z * 1.1) * 1.6) * sin(dp.z * 1.3 + dp.y * 0.9);
          body = mix(body, uA, 0.3 * zone * uFire);
          body = mix(body, uB * vec3(0.72, 0.5, 0.6), 0.5 * (1.0 - zone) * uCore);   // deeper crimson pockets lie within the stone (deep, never dark)
          body *= 0.9 + 0.18 * fh;
          // the light within, slowly breathing
          float breath = 0.5 + 0.5 * sin(uTime * 0.55 + vWPos.y * 0.35 + vWPos.x * 0.07);
          vec3 col = body * (0.66 + uGlow * (0.62 + 0.38 * breath));
          // inner fire: cleavage planes inside the stone, seen bent through the facet
          vec3 rd = refract(-V, n, 0.57);
          vec3 q = vWPos * 0.3 + rd * 2.2 + vec3(0.0, uTime * 0.03, 0.0);
          float ce = cellEdge(q);
          // the heart of the stone: seen through the facet, a soft light gathered at the pedestal's axis, so each face glows deeper in its middle
          vec3 pin = vWPos + rd * 6.5;
          float rr = length(pin.xz - uC.xz) / 13.0;
          col += mix(uB, vec3(1.0, 0.42, 0.3), 0.16) * exp(-rr * rr * 2.2) * 0.5 * uCore;   // the heart glows red-gold, not white
          col *= 0.9 + 0.18 * smoothstep(0.0, uC.y, vWPos.y);   // nearer the lotus, more of its light
          float fire = (1.0 - smoothstep(0.0, 0.32, ce)) * (0.5 + 0.5 * fh); fire *= fire * fire;
          col += mix(uB, vec3(1.0, 0.55, 0.3), 0.3) * 1.3 * fire * uFire;   // the fire inside burns red-gold, soft-edged, not white cracks
          // a finer grain of light nearer the surface: tiny bright cleavages that wink as the eye moves
          float ce2 = cellEdge(vWPos * 0.95 + rd * 4.0);
          float fire2 = 1.0 - smoothstep(0.0, 0.06, ce2);
          fire2 *= pow(0.5 + 0.5 * sin(vWPos.x * 1.3 - vWPos.z * 1.1 + vWPos.y * 2.7 + rd.x * 7.0 + rd.y * 5.0 + uTime * 0.5), 10.0);   // only here and there, as the eye catches it
          col += vec3(1.0, 0.94, 0.92) * fire2 * uFire * 0.9;
          // stars deep inside
          vec3 sq = q * 1.7; vec3 sh = h3(floor(sq)); vec3 sf = fract(sq) - 0.5 - (sh - 0.5) * 0.6;
          float st = step(0.86, sh.x) * exp(-dot(sf, sf) * 90.0) * (0.45 + 0.55 * sin(uTime * 1.8 + sh.y * 40.0));
          col += vec3(1.0, 0.88, 0.92) * st * 1.3 * uStars;
          // the stone's own light was clipping to one flat red: keep it within range, so its depths and fires read as colour, not one tone
          col *= 0.6;
          // the clear sky and the light of the land caught on the facet
          vec3 R = reflect(-V, n);
          vec3 env = mix(vec3(1.0, 0.86, 0.66), vec3(0.72, 0.86, 1.0), smoothstep(-0.1, 0.6, R.y));
          env += vec3(1.0, 0.98, 0.95) * exp(-pow((R.y - 0.06) / 0.07, 2.0)) * 0.6;   // the bright line of the far horizon
          float F = 0.07 + 0.93 * pow(1.0 - ndv, 5.0);
          col = mix(col, env * mix(vec3(1.0), uA * 1.15, 0.45) * 1.1, F * 0.4);   // the sky on the facets takes the stone's own red
          vec3 L = normalize(vec3(0.35, 0.9, 0.5));
          col += vec3(1.0, 0.97, 0.94) * (pow(max(dot(R, L), 0.0), 90.0) * 1.1 + pow(max(dot(R, L), 0.0), 12.0) * 0.1);
          col += mix(uA, vec3(1.0, 0.7, 0.5), 0.3) * pow(1.0 - ndv, 3.0) * 0.26;   // light glowing through the thin edge
          float a = clamp(uOpacity + F * 0.3, 0.0, 1.0);
          gl_FragColor = vec4(applyFog(col), a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, side, depthWrite: true,
    });
    // gold of the settings: bright warm metal that mirrors the sky above and the warm ground below
    const goldM = new THREE.ShaderMaterial({
      uniforms: { ...shared },
      vertexShader: VS_COMMON,
      fragmentShader: FS_HEAD + /* glsl */`
        void main(){
          vec3 n = normalize(vN), V = normalize(vViewDir); if (!gl_FrontFacing) n = -n;
          vec3 R = reflect(-V, n), L = normalize(vec3(0.35, 0.9, 0.5));
          vec3 g = vec3(1.0, 0.76, 0.34);
          vec3 env = mix(vec3(1.0, 0.86, 0.6), vec3(1.0, 0.97, 0.9), smoothstep(-0.2, 0.5, R.y));
          float ndv = clamp(dot(n, V), 0.0, 1.0);
          vec3 col = g * env * (0.72 + 0.3 * max(n.y, 0.0));
          col += vec3(1.0, 0.95, 0.82) * pow(max(dot(R, L), 0.0), 40.0) * 0.9;
          col += g * pow(1.0 - ndv, 2.0) * 0.35;
          gl_FragColor = vec4(applyFog(col), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const pearlM = new THREE.ShaderMaterial({
      uniforms: { ...shared },
      vertexShader: VS_COMMON,
      fragmentShader: FS_HEAD + /* glsl */`
        void main(){
          vec3 n = normalize(vN), V = normalize(vViewDir);
          float ndv = clamp(dot(n, V), 0.0, 1.0);
          vec3 L = normalize(vec3(0.35, 0.9, 0.5)), R = reflect(-V, n);
          vec3 col = vec3(1.0, 0.94, 0.9) * (0.8 + 0.18 * max(dot(n, L), 0.0));
          col += vec3(0.85, 0.9, 1.0) * pow(1.0 - ndv, 2.0) * 0.25 + vec3(1.0, 0.82, 0.88) * pow(1.0 - ndv, 4.0) * 0.3;   // orient: a blush of rose and sky at the rim
          col += vec3(1.0) * pow(max(dot(R, L), 0.0), 50.0) * 0.8;
          gl_FragColor = vec4(applyFog(col), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const bodyM = gemMat({ a: '#ff5a70', b: '#d40a30', opacity: 0.9 });
    const deepM = gemMat({ a: '#ff5c72', b: '#cc0a30', glow: 0.28, fire: 0.36, opacity: 0.92 });
    const SEG = 16;
    // heights of the tiers: plinth, downturned lotus, step, waist, step, cornice
    const Y = { pl: 0.9, lo: 3.0, st: 3.4, w0: 3.55, w1: 6.45, wt: 6.6, ct: 6.9 };
    // the plinth, with a rounded lip
    const plinth = new THREE.Mesh(facet(new THREE.LatheGeometry(V2([[0.001, 0], [19.0, 0], [19.25, 0.24], [19.1, 0.6], [18.5, 0.82], [17.4, Y.pl], [0.001, Y.pl]]), SEG)), deepM);
    // the drum behind the downturned petals
    const drum = new THREE.Mesh(facet(new THREE.LatheGeometry(V2([[17.4, Y.pl], [17.2, 1.5], [16.9, 2.6], [16.3, Y.lo - 0.16], [16.1, Y.lo], [15.0, Y.lo + 0.2], [14.4, Y.st], [0.001, Y.st]]), SEG)), bodyM);
    // the waist (束腰), eight-sided; on each face a cusped 壺門 niche outlined in gold, a great jewel shining in it
    const waistM = gemMat({ a: '#ff6c80', b: '#de1238', glow: 0.42, fire: 0.55, opacity: 0.88, stars: 1.2 });
    // the recessed heart of the waist, lit from within by its jewels: what one sees through each niche
    const nicheM = gemMat({ a: '#ffe4bc', b: '#ff5c4c', glow: 0.95, fire: 0.45, opacity: 0.96, stars: 1.8 });
    const waist = new THREE.Mesh(facet(new THREE.LatheGeometry(V2([[14.4, Y.st], [13.55, Y.w0], [13.55, Y.w1], [14.4, Y.wt], [0.001, Y.wt]]), 8)), nicheM);
    waist.rotation.y = Math.PI / 8;
    // eight faces of red stone, each pierced by a cusped 壺門 and framed in gold, joined at the corners by gilt pilasters
    const FW = 14.0 * Math.sin(Math.PI / 8), FD = 14.0 * Math.cos(Math.PI / 8), WH = Y.w1 - Y.w0;
    const archPts = (grow) => {   // a cusped 壺門: three lobes a side rising to an ogee point, in face coordinates
      const hw = 3.45 + grow, J = 0.95, Hh = 1.2 + grow * 0.5, y0 = 0.3 - grow, pts = [];
      pts.push(new THREE.Vector2(-hw, y0));
      pts.push(new THREE.Vector2(hw, y0));
      for (let k = 0; k <= 72; k++) {
        const x = hw - 2 * hw * k / 72, au = Math.abs(x) / hw;
        const base = J + Hh * Math.pow(Math.max(1 - au, 0), 0.62);
        const t = au * 3.0, fr = t - Math.floor(t);        // three cusps between the springing and the point
        const cusp = 0.34 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * fr - 1, 2))) * (au > 0.04 ? 1 : 0);
        pts.push(new THREE.Vector2(x, base - 0.34 + cusp + 0.22 * Math.exp(-au * au * 400) + grow));
      }
      return pts;
    };
    const faceShape = new THREE.Shape([new THREE.Vector2(-FW, 0), new THREE.Vector2(FW, 0), new THREE.Vector2(FW, WH), new THREE.Vector2(-FW, WH)]);
    faceShape.holes.push(new THREE.Path(archPts(0)));
    const faceG = new THREE.ExtrudeGeometry(faceShape, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1, curveSegments: 4 });
    const frameShape = new THREE.Shape(archPts(0.16)); frameShape.holes.push(new THREE.Path(archPts(0)));
    const frameG = new THREE.ExtrudeGeometry(frameShape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2, curveSegments: 4 });
    // gold 卷草 scrolls inlaid in the red stone round each niche, each with a fine carved shadow under it, so the face is worked, not one plain slab
    waistM.fragmentShader = waistM.fragmentShader.replace('float a = clamp(uOpacity', `
          {
            vec2 d = vWPos.xz - vec2(${TX.toFixed(2)}, ${TZ.toFixed(2)});
            float ang = atan(d.x, d.y), t = ang - floor(ang / 0.785398 + 0.5) * 0.785398;
            float u = ${FD.toFixed(3)} * tan(t), v = vWPos.y - ${Y.w0.toFixed(2)};
            float front = smoothstep(0.6, 0.85, dot(normalize(vN), normalize(vec3(d.x, 0.0, d.y))));
            float au = abs(u);
            // an inset gold fillet round the face, and in each corner of the face a small gilt lotus rosette with a pearl at its heart
            float bx = ${(FW - 0.3).toFixed(2)} - au, by = min(v - 0.28, ${(WH - 0.28).toFixed(2)} - v);
            float bd = min(bx, by);
            float fil = (1.0 - smoothstep(0.025, 0.05, abs(bd))) ;
            float shd = (1.0 - smoothstep(0.0, 0.07, abs(bd + 0.06))) * (1.0 - fil);
            vec2 rc = vec2(au - ${(FW - 0.95).toFixed(2)}, v - (v > ${(WH / 2).toFixed(2)} ? ${(WH - 0.78).toFixed(2)} : 0.78));
            float rr = length(rc), th = atan(rc.y, rc.x);
            float pet = 0.34 * (0.62 + 0.38 * abs(cos(th * 4.0)));
            float ros = (1.0 - smoothstep(pet - 0.03, pet, rr)) * smoothstep(0.08, 0.1, rr);
            float rline = (1.0 - smoothstep(0.012, 0.03, abs(rr - pet * 0.62))) * ros;
            float pearl = 1.0 - smoothstep(0.07, 0.09, rr);
            col *= 1.0 - 0.25 * shd * front;
            col = mix(col, vec3(1.0, 0.76, 0.3) * (0.92 + 0.3 * pow(1.0 - ndv, 2.0)) * (1.0 - 0.25 * rline) * mix(1.0, 0.78 + 0.4 * (1.0 - rr / pet), ros), 0.85 * max(fil, ros) * front);
            col = mix(col, vec3(1.0, 0.96, 0.92), 0.9 * pearl * front);
          }
          float a = clamp(uOpacity`);
    const faces = new THREE.InstancedMesh(facet(faceG), waistM, 8), frames = new THREE.InstancedMesh(frameG, goldM, 8);
    const pil = new THREE.BoxGeometry(0.62, WH, 0.62); pil.translate(0, WH / 2, 0);
    const pils = new THREE.InstancedMesh(facet(pil), goldM, 8);
    {
      const o2 = new THREE.Object3D();
      for (let f = 0; f < 8; f++) {
        const a = f / 8 * Math.PI * 2;
        o2.position.set(Math.sin(a) * (FD - 0.42), Y.w0, Math.cos(a) * (FD - 0.42)); o2.rotation.set(0, a, 0); o2.updateMatrix(); faces.setMatrixAt(f, o2.matrix);
        o2.position.set(Math.sin(a) * (FD + 0.02), Y.w0, Math.cos(a) * (FD + 0.02)); o2.updateMatrix(); frames.setMatrixAt(f, o2.matrix);
        const ac = a + Math.PI / 8; o2.position.set(Math.sin(ac) * 13.85, Y.w0, Math.cos(ac) * 13.85); o2.rotation.set(0, ac + Math.PI / 4, 0); o2.updateMatrix(); pils.setMatrixAt(f, o2.matrix);
      }
    }
    for (const m of [faces, frames, pils]) { m.renderOrder = 4; G.add(m); }
    // the cornice on which the lotus rests, with a net of pearls drawn over its swelling moulding (妙真珠網，以為交飾)
    const cornM = gemMat({ a: '#ff5e74', b: '#d00c32', glow: 0.3, fire: 0.3, opacity: 0.92 });
    cornM.fragmentShader = cornM.fragmentShader.replace('float a = clamp(uOpacity', `
          {
            vec2 d = vWPos.xz - vec2(${TX.toFixed(2)}, ${TZ.toFixed(2)});
            float s = atan(d.x, d.y) * 16.6, y = vWPos.y, band = smoothstep(${(Y.ct + 0.15).toFixed(2)}, ${(Y.ct + 0.3).toFixed(2)}, y) * (1.0 - smoothstep(${(PH - 0.45).toFixed(2)}, ${(PH - 0.3).toFixed(2)}, y));
            float P = 0.62, a1 = fract((s + y * 1.0) / P), a2 = fract((s - y * 1.0) / P);
            float l = max(1.0 - smoothstep(0.0, 0.05, min(a1, 1.0 - a1)), 1.0 - smoothstep(0.0, 0.05, min(a2, 1.0 - a2)));
            vec2 nd = vec2(min(a1, 1.0 - a1), min(a2, 1.0 - a2));
            float node = 1.0 - smoothstep(0.06, 0.11, length(nd));
            col = mix(col, vec3(1.0, 0.95, 0.93), (l * 0.5 + node * 0.9) * band);
          }
          float a = clamp(uOpacity`);
    const corn = new THREE.Mesh(facet(new THREE.LatheGeometry(V2([[14.4, Y.wt], [14.6, Y.ct], [15.5, Y.ct + 0.12], [16.35, Y.ct + 0.45], [16.9, Y.ct + 0.9], [17.05, Y.ct + 1.3], [16.8, Y.ct + 1.7], [16.1, PH - 0.12], [15.4, PH], [0.001, PH]]), SEG * 2)), cornM);
    for (const m of [plinth, drum, waist, corn]) { m.renderOrder = 4; G.add(m); }
    // fillets of gold where one tier meets the next
    const fil = [[17.42, Y.pl, 0.09], [16.12, Y.lo, 0.07], [14.42, Y.st, 0.07], [14.42, Y.wt, 0.07], [14.62, Y.ct, 0.06], [15.42, PH - 0.02, 0.09]];
    for (const [r, y, t] of fil) { const tg = new THREE.TorusGeometry(r, t, 6, LOW ? 96 : 160); tg.rotateX(Math.PI / 2); tg.translate(0, y, 0); const m = new THREE.Mesh(tg, goldM); G.add(m); }

    // 覆蓮: downturned petals of the same red stone, each a swelling lens with a gold-edged rim, the tip lifting outward
    function reliefPetal(Lp, Wp, T, lift, sx, sy) {
      const pos = [], uv = [], idx = [];
      let fm = 0; for (let k = 0; k <= 40; k++) { const s = k / 40; fm = Math.max(fm, Math.pow(0.05 + s, 0.55) * Math.pow(1 - s, 0.75)); }
      for (let side = 0; side < 2; side++) {
        const base = pos.length / 3;
        for (let i = 0; i <= sy; i++) {
          const s = i / sy, w = Wp * Math.pow(0.05 + s, 0.55) * Math.pow(Math.max(1 - s, 0), 0.75) / fm;
          for (let j = 0; j <= sx; j++) {
            const u = j / sx * 2 - 1;
            const bulge = side ? 0 : T * (0.55 * Math.pow(Math.max(1 - Math.abs(u), 0), 1.1) + 0.45 * Math.pow(Math.max(1 - u * u, 0), 0.5)) * Math.pow(Math.sin(Math.PI * Math.min(0.04 + s * 0.96, 1)), 0.6);
            pos.push(u * w, -s * Lp, bulge + lift * Math.pow(s, 2.6) * Lp);
            uv.push((u + 1) / 2, s);
          }
        }
        for (let i = 0; i < sy; i++) for (let j = 0; j < sx; j++) { const a = base + i * (sx + 1) + j, b = a + sx + 1; if (side) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
      g.computeVertexNormals(); return g;
    }
    const petalGemM = gemMat({ a: '#ff6e80', b: '#da1038', core: 0.5, glow: 0.36, fire: 0.3, opacity: 0.92, side: THREE.DoubleSide });
    // gold rim on each petal: drawn in the petal's own shader from its uv
    petalGemM.fragmentShader = petalGemM.fragmentShader.replace('float a = clamp(uOpacity', `
          float e = abs(vUv.x - 0.5) * 2.0;
          float rimW = 0.84 + 0.1 * vUv.y;
          col = mix(col, vec3(1.0, 0.82, 0.45) * (0.9 + 0.3 * pow(1.0 - ndv, 2.0)), smoothstep(rimW, rimW + 0.05, e) * 0.85);
          float inner = abs(e - (0.55 - 0.25 * vUv.y)) ; col = mix(col, vec3(1.0, 0.88, 0.8), (1.0 - smoothstep(0.015, 0.04, inner)) * smoothstep(0.12, 0.2, vUv.y) * (1.0 - smoothstep(0.72, 0.8, vUv.y)) * 0.55);
          col += mix(uA, vec3(1.0), 0.4) * 0.18 * (1.0 - smoothstep(0.0, 0.25, abs(vUv.x - 0.5))) * smoothstep(0.1, 0.5, vUv.y) * (1.0 - smoothstep(0.75, 0.95, vUv.y));   // a soft ridge down the middle
          float a = clamp(uOpacity`);
    const NP = 32, pg = reliefPetal(2.3, 1.7, 0.3, 0.45, LOW ? 6 : 10, LOW ? 8 : 14);
    const petals = new THREE.InstancedMesh(pg, petalGemM, NP * 2);
    const o = new THREE.Object3D();
    for (let k = 0; k < NP * 2; k++) {
      const back = k >= NP, a = ((k % NP) + (back ? 0.5 : 0)) / NP * Math.PI * 2;
      const r = back ? 17.05 : 17.3, y0 = back ? 2.92 : 2.78, sc = back ? 0.86 : 1;
      o.position.set(Math.sin(a) * r, y0, Math.cos(a) * r); o.rotation.set(0, a, 0); o.rotateX(-0.42); o.scale.setScalar(sc); o.updateMatrix();
      petals.setMatrixAt(k, o.matrix);
    }
    petals.renderOrder = 4; G.add(petals);

    // the great jewels of the waist: on each of the eight faces a 摩尼寶珠 in a gold setting, flanked by two clear 梵摩尼
    const cut = (r, h, crown, n) => facet(new THREE.LatheGeometry(V2([[0.001, -h], [r * 0.98, -0.02 * r], [r, 0], [r * 0.6, crown * 0.8], [0.001, crown]]), n));
    const bigG = cut(1.0, 0.5, 0.62, 12), smallG = cut(0.26, 0.16, 0.18, 10);
    const jewelM = gemMat({ a: '#ffc4b0', b: '#ff3050', glow: 0.85, fire: 0.7, opacity: 0.97, stars: 1.8 });
    const clearM = gemMat({ a: '#ffffff', b: '#e9d8ff', glow: 0.4, fire: 0.65, opacity: 0.9, stars: 1.6 });
    const big = new THREE.InstancedMesh(bigG, jewelM, 8), small = new THREE.InstancedMesh(smallG, clearM, 16);
    const bezG = new THREE.TorusGeometry(1.08, 0.11, 8, 40), bezS = new THREE.TorusGeometry(0.47, 0.07, 6, 28);
    const bez = new THREE.InstancedMesh(bezG, goldM, 8), bezs = new THREE.InstancedMesh(bezS, goldM, 16);
    const yW = Y.w0 + 1.3, rW = 13.55 * Math.cos(Math.PI / 8) + 0.08;
    for (let f = 0; f < 8; f++) {
      const a = f / 8 * Math.PI * 2, nx = Math.sin(a), nz = Math.cos(a);
      o.position.set(nx * (rW + 0.05), yW, nz * (rW + 0.05)); o.rotation.set(0, a, 0); o.rotateX(Math.PI / 2); o.scale.setScalar(1); o.updateMatrix(); big.setMatrixAt(f, o.matrix);
      o.position.set(nx * (rW + 0.04), yW, nz * (rW + 0.04)); o.rotation.set(0, a, 0); o.updateMatrix(); bez.setMatrixAt(f, o.matrix);
      lights.push({ p: new THREE.Vector3(TX + nx * (rW + 0.9), yW, TZ + nz * (rW + 0.9)), c: C('#ff7088', 0.7), s: 2.6, w: 0.15 });
      // at each corner of the waist, two clear 梵摩尼 on the gilt pilaster
      for (const hy of [0, 1]) {
        const ac = a + Math.PI / 8, i = f * 2 + hy, yy = Y.w0 + (hy ? 0.74 : 0.3) * WH;
        o.position.set(Math.sin(ac) * 14.25, yy, Math.cos(ac) * 14.25); o.rotation.set(0, ac, 0); o.rotateX(Math.PI / 2); o.updateMatrix(); small.setMatrixAt(i, o.matrix);
        o.rotation.set(0, ac, 0); o.updateMatrix(); bezs.setMatrixAt(i, o.matrix);
        lights.push({ p: new THREE.Vector3(TX + Math.sin(ac) * 14.6, yy, TZ + Math.cos(ac) * 14.6), c: C('#fff4fa', 0.6), s: 1.1, w: 0.3 });
      }
    }
    for (const m of [big, small, bez, bezs]) { m.renderOrder = 5; G.add(m); }

    // 妙真珠網: festoons of pearls hung from the cornice across each face, and rows of pearls along the tiers
    const pearls = [];
    for (let f = 0; f < 8; f++) {
      const a0 = (f - 0.5) / 8 * Math.PI * 2, a1 = (f + 0.5) / 8 * Math.PI * 2;
      const P0 = new THREE.Vector3(Math.sin(a0) * 14.3, 6.36, Math.cos(a0) * 14.3), P1 = new THREE.Vector3(Math.sin(a1) * 14.3, 6.36, Math.cos(a1) * 14.3);
      for (const [sag, from, to] of [[0.18, 0, 0.5], [0.18, 0.5, 1]]) {
        const A = P0.clone().lerp(P1, from), B = P0.clone().lerp(P1, to), len = A.distanceTo(B), NPp = Math.round(len / 0.3);
        for (let k = 0; k <= NPp; k++) { const t = k / NPp, p = A.clone().lerp(B, t); p.y -= sag * 4 * t * (1 - t); const out = Math.hypot(p.x, p.z); p.multiplyScalar(1).setX(p.x * (out + 0.18) / out).setZ(p.z * (out + 0.18) / out); pearls.push([p, 0.11]); }
      }
      // a drop of pearls below each meeting point, ending in a small red jewel-light
      for (let k = 1; k <= 4; k++) pearls.push([new THREE.Vector3(Math.sin(a0) * 14.55, 6.36 - k * 0.24, Math.cos(a0) * 14.3), 0.1]);
      lights.push({ p: new THREE.Vector3(TX + Math.sin(a0) * 14.5, 5.3, TZ + Math.cos(a0) * 14.6), c: C('#ff6a84', 0.6), s: 0.7, w: 0.4 });
    }
    for (const [r, y, sp] of [[19.27, 0.34, 0.25], [16.2, Y.lo + 0.02, 0.22], [17.1, Y.ct + 1.3, 0.25]]) {
      const N = Math.round(2 * Math.PI * r / sp / (LOW ? 1.6 : 1));
      for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2; pearls.push([new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r), 0.09]); }
    }
    const pg2 = new THREE.IcosahedronGeometry(1, LOW ? 1 : 2);
    const pm = new THREE.InstancedMesh(pg2, pearlM, pearls.length);
    pearls.forEach(([p, s], k) => { o.position.copy(p); o.rotation.set(0, 0, 0); o.scale.setScalar(s); o.updateMatrix(); pm.setMatrixAt(k, o.matrix); });
    pm.renderOrder = 5; G.add(pm);
    // 八萬金剛: diamonds glinting all along the gold fillets
    for (const [r, y] of fil) { const N = LOW ? 40 : 72; for (let k = 0; k < N; k++) { const a = (k + 0.5) / N * Math.PI * 2; lights.push({ p: new THREE.Vector3(TX + Math.sin(a) * (r + 0.1), y + 0.02, TZ + Math.cos(a) * (r + 0.1)), c: C('#ffffff', 0.5), s: 0.32, w: 1.2 }); } }

    // the red light of the pedestal falling softly on the ground round it
    const rg = new THREE.Mesh(new THREE.RingGeometry(18.5, 30, 96, 1), new THREE.ShaderMaterial({
      uniforms: { ...shared },
      vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uTime; varying vec2 vP;
        void main(){ float r = (length(vP) - 18.5) / 11.5; float k = pow(max(1.0 - r, 0.0), 2.4) * 0.22 * (0.85 + 0.15 * sin(uTime * 0.55));
          gl_FragColor = vec4(vec3(1.0, 0.36, 0.48) * k, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    rg.rotation.x = -Math.PI / 2; rg.position.y = 0.07; rg.renderOrder = 2; G.add(rg);
    window.__PEDESTAL = { G, bodyM, deepM, waistM, cornM, nicheM, petalGemM, jewelM, clearM, goldM, pearlM };
  }
