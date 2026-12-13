{
  // 其光化為百寶色鳥，和鳴哀雅: birds of light born from the jewel's gold, each its own jewel colour, rising round the pearl
  // in a widening spiral and flying off over the pool, wings beating, until they fade into the light of the land
  const PER = LOW ? 4 : 8, pools = RUYI.pools, n = pools.length * PER;
  const pos = new Float32Array(n * 3), dat = new Float32Array(n * 4);
  pools.forEach((q, pi) => { for (let i = 0; i < PER; i++) { const k = pi * PER + i; pos.set([q.x, RUYI.JY, q.z], k * 3); dat.set([i / PER + pi * 0.13, (i * 0.618 + pi * 0.37) % 1, (i * 2.399 + pi) % 6.2832, (i % 2) ? 1 : -1], k * 4); } });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aD', new THREE.BufferAttribute(dat, 4));
  const m = new THREE.ShaderMaterial({
    uniforms: { ...shared, uScale: { value: innerHeight * 0.5 } },
    vertexShader: /* glsl */`
      uniform float uTime; uniform float uScale; attribute vec4 aD;
      varying float vA; varying float vDepth; varying vec3 vC; varying float vFlap; varying float vRot;
      vec3 path(float t){
        float sp = aD.w, a0 = aD.z;
        if (t < 0.35) { float u = t / 0.35; float a = a0 + sp * u * 7.0; float r = 1.6 + 2.8 * u; return vec3(cos(a) * r, 0.2 + u * 4.5, sin(a) * r); }
        float u = (t - 0.35) / 0.65; float a = a0 + sp * 7.0 + sp * u * 1.2; float r = 4.4 + u * 38.0;
        return vec3(cos(a) * r, 4.7 + u * 9.0 + 1.2 * sin(u * 9.0), sin(a) * r);
      }
      void main(){
        float t = fract(uTime / 26.0 + aD.x);
        vec3 p = position + path(t), p2 = position + path(t + 0.004);
        vA = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.78, 1.0, t));
        vC = 0.62 + 0.38 * cos(6.2832 * (aD.y + vec3(0.0, 0.33, 0.67)));   // 百寶色
        vFlap = sin(uTime * (7.0 + aD.y * 3.0) + aD.z * 5.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0), mv2 = modelViewMatrix * vec4(p2, 1.0); vDepth = -mv.z;
        vec4 c1 = projectionMatrix * mv, c2 = projectionMatrix * mv2;
        vec2 d = c2.xy / c2.w - c1.xy / c1.w; vRot = atan(d.y, d.x);
        gl_PointSize = clamp(1.5 * uScale / max(vDepth, 0.5), 2.0, 90.0);
        gl_Position = c1;
      }`,
    fragmentShader: /* glsl */`
      uniform float uFogNear; uniform float uFogFar;
      varying float vA; varying float vDepth; varying vec3 vC; varying float vFlap; varying float vRot;
      void main(){
        vec2 c = (gl_PointCoord - 0.5) * 2.0; c.y = -c.y;
        float cs = cos(-vRot), sn = sin(-vRot); vec2 q = vec2(c.x * cs - c.y * sn, c.x * sn + c.y * cs);   // q.x along the flight
        float ax = abs(q.y);
        // two swept wings beating, a small round body, a forked tail of light
        float wy = vFlap * ax * 0.55 - 0.12 * ax * ax;
        float wing = (1.0 - smoothstep(0.0, 0.1 * (1.0 - ax) + 0.025, abs(q.x - wy * 0.2 + ax * 0.32 - 0.05))) * step(ax, 0.92) * (1.0 - smoothstep(0.7, 0.92, ax));
        float body = 1.0 - smoothstep(0.08, 0.16, length(vec2((q.x - 0.06) * 0.6, q.y)));
        float tail = (1.0 - smoothstep(0.02, 0.07, abs(abs(q.y) - (-q.x - 0.15) * 0.35))) * step(q.x, -0.12) * step(-0.5, q.x);
        float sh = max(max(wing, body), tail * 0.8);
        float glow = exp(-dot(c, c) * 3.5) * 0.25;
        vec3 col = mix(vC, vec3(1.0, 0.97, 0.88), body * 0.45 + 0.15);
        float a = (sh * 0.92 + glow) * vA * (1.0 - smoothstep(uFogNear, uFogFar, vDepth));
        if (a < 0.01) discard;
        gl_FragColor = vec4(col * (1.0 + glow), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
  glowPointMats.push(m);
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 9; scene.add(pts);
}
