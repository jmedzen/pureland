  // 寶樓觀：一一寶樓，百寶合成 — pillars, doors and lattice windows, tiled roofs with golden hips,
  // up-turned eave corners hung with 寶鈴, railings on every balcony (欄楯). Near halls only; far ones stay simple.
  function pagodaDetail(g0) {
    const halls = g0.userData.halls, parts = [], UPV = new THREE.Vector3(0, 1, 0);
    const add = (g, part) => { g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(part), 1)); parts.push(g); };
    add(g0.clone(), 0);
    const at = (r, phi, y) => new THREE.Vector3(Math.sin(phi) * r, y, Math.cos(phi) * r);
    const rod = (a, b, r0, r1, sides, part) => {
      const d = b.clone().sub(a), L = d.length(); if (L < 1e-4) return;
      const c = new THREE.CylinderGeometry(r1, r0, L, sides, 1, true); c.translate(0, L / 2, 0);
      c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UPV, d.normalize())); c.translate(a.x, a.y, a.z); add(c, part);
    };
    const bellProfile = [[0.001, -0.22], [0.1, -0.21], [0.085, -0.13], [0.06, -0.05], [0.035, 0], [0.001, 0.012]].map(([x, y]) => new THREE.Vector2(x, y));
    const railing = (rb, y, ht, n, w) => {
      for (let k = 0; k < n; k++) {
        const p0 = k / n * 6.2832 + Math.PI / 8, p1 = (k + 1) / n * 6.2832 + Math.PI / 8;
        rod(at(rb, p0, y), at(rb, p0, y + ht), 0.035 * w, 0.03 * w, 4, 1);
        rod(at(rb, p0, y + ht), at(rb, p1, y + ht), 0.028 * w, 0.028 * w, 4, 1);
        if (!LOW) rod(at(rb, (p0 + p1) / 2, y), at(rb, (p0 + p1) / 2, y + ht * 0.85), 0.022 * w, 0.02 * w, 4, 1);
      }
    };
    halls.forEach((h, s) => {
      const hh = (h.top - h.y) * 2, y0 = h.top - hh, w = h.w;
      for (let k = 0; k < 8; k++) {
        const phi = Math.PI / 8 + k * Math.PI / 4;
        rod(at(w * 1.015, phi, y0), at(w * 1.015, phi, h.top), 0.05 * w, 0.045 * w, 6, 1);           // 柱
        // 翹角: the eave corner sweeps up and out, and a 寶鈴 hangs beneath it
        const c0 = at(w * 1.58, phi, h.top + 0.2), c1 = at(w * 1.74, phi, h.top + 0.32), c2 = at(w * 1.83, phi, h.top + 0.5);
        rod(c0, c1, 0.075 * w, 0.05 * w, 5, 2); rod(c1, c2, 0.05 * w, 0.028 * w, 5, 2);
        if (!LOW) {
          const hang = at(w * 1.74, phi, h.top + 0.26), bell = at(w * 1.74, phi, h.top - 0.02);
          rod(bell, hang, 0.008, 0.008, 3, 2);
          const b = new THREE.LatheGeometry(bellProfile, 7); b.scale(0.9 + w * 0.12, 0.9 + w * 0.12, 0.9 + w * 0.12); b.translate(bell.x, bell.y, bell.z); add(b, 2);
        }
      }
      // 欄楯 on the balcony: on the base platform for the first hall, on the roof below for the others
      if (s === 0) railing(w * 1.22, 0.4, 0.38, 8, w);
      else { const pw = halls[s - 1].w; railing(pw * 0.94, halls[s - 1].top + 0.56, 0.3, 8, w); }
    });
    const g = mergeGeometries(parts);
    g.userData = g0.userData;
    return g;
  }
  function pagodaMat(halls) {
    const H = halls.map(h => new THREE.Vector3(h.top - (h.top - h.y) * 2, h.top, h.w));
    while (H.length < 7) H.push(new THREE.Vector3(-99, -99, 1));
    return new THREE.ShaderMaterial({
      uniforms: { ...shared, uHalls: { value: H } },
      vertexShader: VS_COMMON.replace('varying vec3 vN;', 'attribute float aPart; varying float vPart; varying vec3 vL; varying vec3 vN;').replace('vUv = uv;', 'vUv = uv; vL = position; vPart = aPart;'),
      fragmentShader: FS_HEAD + /* glsl */`
        uniform vec3 uHalls[7]; varying float vPart; varying vec3 vL;
        void main(){
          vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
          float f = pow(1.0 - abs(dot(n, normalize(vViewDir))), 2.2);
          vec3 base = vCol, gold = vec3(1.0, 0.8, 0.46), warmL = vec3(1.0, 0.86, 0.62);
          vec3 col = base * 0.84 + mix(base, vec3(1.0), 0.55) * f * 1.5 + base * 0.22 * max(n.y, 0.0);
          float a = 0.44 + f * 0.25;
          if (vPart > 1.5) {                       // gilded eave corners and bells
            col = mix(gold, base, 0.2) * 1.0 + vec3(1.0, 0.95, 0.85) * f * 0.8; a = 0.82 + f * 0.15;
          } else if (vPart > 0.5) {                // pillars and railings: clear jewel, brighter than the walls
            col = mix(base, vec3(1.0, 0.96, 0.9), 0.45) * 0.95 + vec3(f * 0.6); a = 0.7 + f * 0.2;
          } else {
            float u = fract((atan(vL.x, vL.z) - 0.3927) / 0.7854) - 0.5;     // across each of the eight faces
            float ay = abs(n.y);
            if (ay < 0.3) {
              float t = -1.0;
              for (int i = 0; i < 7; i++) { vec3 H = uHalls[i]; if (vL.y >= H.x && vL.y <= H.y) t = (vL.y - H.x) / (H.y - H.x); }
              if (t >= 0.0) {
                float au = abs(u);
                // arched door, with the light of 諸天伎樂 inside
                float du = au / 0.16, dv = (t - 0.5) / 0.2, rr = sqrt(du * du + dv * dv);
                float e = t < 0.5 ? 0.16 - au : (1.0 - rr) * 0.16;            // distance inside the door outline
                float door = step(0.03, t) * smoothstep(-0.004, 0.004, e);
                float frame = step(0.0, t) * (1.0 - smoothstep(-0.004, 0.004, e)) * smoothstep(-0.034, -0.026, e);
                // lattice windows either side
                float win = step(0.25, au) * step(au, 0.42) * step(0.3, t) * step(t, 0.74);
                float gu = abs(fract((au - 0.25) * 36.0) - 0.5), gv = abs(fract((t - 0.3) * 18.0) - 0.5);
                float lat = 1.0 - smoothstep(0.1, 0.2, min(gu, gv));
                float wedge = step(0.23, au) * step(au, 0.44) * step(0.28, t) * step(t, 0.76) * (1.0 - win);
                // lintel with a row of jewels, and a plinth
                float lin = step(0.86, t);
                vec2 jq = vec2(fract(u * 7.0 + 0.5) - 0.5, (t - 0.93) * 6.0);
                float jewel = lin * (1.0 - smoothstep(0.18, 0.3, length(jq)));
                vec3 jc = 0.75 + 0.25 * cos(6.2832 * (floor(u * 7.0 + 0.5) * 0.37 + vec3(0.0, 0.33, 0.67)));
                float plinth = 1.0 - step(0.05, t);
                vec3 inner = warmL * (0.9 + 0.2 * sin(uTime * 1.3 + vL.y * 2.0));
                col = mix(col, inner * 1.05, door); a = mix(a, 0.3, door);
                col = mix(col, mix(inner, gold, lat), win); a = mix(a, mix(0.3, 0.85, lat), win);
                col = mix(col, gold * 1.05, max(max(frame, wedge), plinth)); a = mix(a, 0.85, max(max(frame, wedge), plinth));
                col = mix(col, gold * 0.95, lin * (1.0 - jewel)); a = mix(a, 0.8, lin);
                col = mix(col, jc * 1.1, jewel);
              }
            } else if (n.y > 0.0) {               // roof: tile rows and golden hips
              float tiles = pow(abs(sin(u * 3.1416 * 14.0)), 6.0);
              float hip = smoothstep(0.455, 0.49, abs(u));
              col += vec3(0.12) * tiles; col = mix(col, gold * 1.05, hip); a = mix(a + tiles * 0.08, 0.86, hip);
            } else {                              // under the eaves: rafters
              float raf = pow(abs(sin(u * 3.1416 * 10.0)), 10.0);
              col = mix(col, gold * 0.9, raf * 0.7); a += raf * 0.25;
            }
          }
          gl_FragColor = vec4(applyFog(col), clamp(a, 0.0, 1.0));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
  }
  const PAGD = PAG.map(pagodaDetail);
