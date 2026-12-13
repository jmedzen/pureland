/* ---------- 觀經第五觀：八池水，一一池水七寶所成，其寶柔軟，從如意珠王生，分為十四支；一一支作七寶妙色，黃金為渠，渠下皆以雜色金剛以為底沙 ----------
   如意珠王涌出金色微妙光明，其光化為百寶色鳥，和鳴哀雅，常讚念佛、念法、念僧.
   At the heart of each of the nine pools the 如意珠王 floats over a golden lotus, a great pearl of clear light; the water wells
   from it and runs out in fourteen streams, each its own soft jewel colour, between low banks of gold, over a bed of coloured
   diamond sand that glints under the moving water. From its golden light, now and again, a bird of a hundred jewel colours is
   born, circles up and flies away singing. */
const RUYI = (() => {
  const pools = [{ x: 0, z: 0, h: P }, ...GRADE_POOLS.map(q => ({ x: q.x, z: q.z, h: q.hx }))];
  const NCH = 14, JY = WATER_Y + 2.1;
  const JEWEL7 = ['#ffd36e', '#eef4ff', '#6fa8ff', '#aef0ff', '#ff8f9e', '#ffb3cf', '#9dffd8'];   // 金、銀、琉璃、玻璃、赤珠、瑪瑙、硨磲
  const chans = [];
  pools.forEach((q, pi) => {
    for (let k = 0; k < NCH; k++) {
      const a = (k + 0.5) / NCH * Math.PI * 2 + pi * 0.21, ca = Math.cos(a), sa = Math.sin(a);
      const r0 = 2.7, r1 = (q.h - 2.4) / Math.max(Math.abs(ca), Math.abs(sa));
      chans.push({ q, a, ca, sa, r0, r1, c: JEWEL7[(k + pi) % 7] });
    }
  });
  // the golden banks of the channels: two low rails of polished gold to each stream, rising just clear of the water
  const goldMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: VS_COMMON,
    fragmentShader: FS_HEAD + /* glsl */`
      void main(){
        vec3 n = normalize(vN), V = normalize(vViewDir);
        float ndv = max(dot(n, V), 0.0), f = pow(1.0 - ndv, 3.0);
        vec3 R = reflect(-V, n);
        float sky = smoothstep(-0.1, 0.6, R.y), sp = pow(max(dot(R, normalize(vec3(0.3, 0.9, -0.4))), 0.0), 60.0);
        vec3 gold = vec3(1.0, 0.76, 0.32);
        vec3 col = gold * mix(vec3(0.62, 0.5, 0.36), vec3(1.25, 1.12, 0.92), sky) * (0.75 + 0.25 * n.y) + vec3(1.0, 0.95, 0.8) * sp * 1.4 + gold * f * 0.35;
        col *= 0.96 + 0.08 * sin(vWPos.x * 3.1 + vWPos.z * 2.3 + uTime * 0.7);   // the moving water's light thrown on the gold
        gl_FragColor = vec4(applyFog(col), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const rail = new THREE.BoxGeometry(1, 1, 1);
  const rails = new THREE.InstancedMesh(rail, goldMat, chans.length * 2 + pools.length * 2);
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  let ri = 0;
  chans.forEach(ch => {
    const L = ch.r1 - ch.r0, rm = (ch.r0 + ch.r1) / 2;
    for (const sd of [-1, 1]) {
      const ox = -ch.sa * 0.5 * sd, oz = ch.ca * 0.5 * sd;
      p3.set(ch.q.x + ch.ca * rm + ox, WATER_Y + 0.02, ch.q.z + ch.sa * rm + oz);
      qq.setFromAxisAngle(UP, -ch.a); s3.set(L, 0.09, 0.085);
      rails.setMatrixAt(ri++, m4.compose(p3, qq, s3));
    }
  });
  // round each jewel's basin: two rings of gold, the fourteen streams leaving from between them
  const ringG = new THREE.TorusGeometry(1, 0.05, 6, 72).rotateX(Math.PI / 2);
  const rings = new THREE.InstancedMesh(ringG, goldMat, pools.length * 2);
  pools.forEach((q, pi) => { for (let j = 0; j < 2; j++) { const r = j ? 2.75 : 1.9; rings.setMatrixAt(pi * 2 + j, m4.compose(p3.set(q.x, WATER_Y + 0.03, q.z), qq.identity(), s3.set(r, 1.2, r))); } });
  rails.count = ri; scene.add(rails); scene.add(rings);
  // the streams themselves: clear water in its jewel colour running outward in soft pulses, over sparkling coloured sand
  const flowMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: /* glsl */`
      varying vec2 vUv; varying vec3 vCol; varying float vLen; varying float vDepth; varying vec3 vWPos; varying float vSeed;
      void main(){
        vUv = uv; vCol = instanceColor; vLen = length(instanceMatrix[0].xyz); vSeed = fract(instanceMatrix[3].x * 0.137 + instanceMatrix[3].z * 0.311);
        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0); vWPos = wp.xyz;
        vec4 mv = viewMatrix * wp; vDepth = -mv.z; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar;
      varying vec2 vUv; varying vec3 vCol; varying float vLen; varying float vDepth; varying vec3 vWPos; varying float vSeed;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
        float along = vUv.x * vLen, across = abs(vUv.y - 0.5) * 2.0;
        float s = fract(along / 3.2 - uTime * 0.42 + vSeed);
        float pulse = smoothstep(0.0, 0.18, s) * (1.0 - smoothstep(0.3, 1.0, s));
        float rip = 0.5 + 0.5 * sin(along * 7.0 - uTime * 3.4 + vUv.y * 5.0);
        vec2 g = floor(vWPos.xz * 9.0); float hs = h2(g), tw = 0.5 + 0.5 * sin(uTime * 2.2 + hs * 40.0);
        float sand = step(0.86, hs) * tw * (1.0 - smoothstep(0.15, 0.42, length(fract(vWPos.xz * 9.0) - 0.5)));
        vec3 sc = 0.6 + 0.4 * cos(6.2832 * (h2(g + 7.3) + vec3(0.0, 0.33, 0.67)));   // 雜色金剛: sand of every colour
        vec3 col = vCol * (0.72 + 0.4 * pulse + 0.12 * rip) + mix(vCol, vec3(1.0), 0.6) * pulse * 0.25 + sc * sand * 0.9;
        float edge = 1.0 - smoothstep(0.72, 1.0, across);
        float ends = smoothstep(0.0, 0.08, vUv.x) * (1.0 - smoothstep(0.9, 1.0, vUv.x));
        float a = (0.42 + 0.3 * pulse + 0.08 * rip + sand * 0.5) * edge * ends;
        col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, vDepth));
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
  const strip = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0);
  // uv.x runs along the stream (outward), uv.y across it
  const flows = new THREE.InstancedMesh(strip, flowMat, chans.length);
  chans.forEach((ch, i) => {
    const L = ch.r1 - ch.r0, rm = (ch.r0 + ch.r1) / 2;
    p3.set(ch.q.x + ch.ca * rm, WATER_Y + 0.012, ch.q.z + ch.sa * rm); qq.setFromAxisAngle(UP, -ch.a); s3.set(L, 1, 0.92);
    flows.setMatrixAt(i, m4.compose(p3, qq, s3)); flows.setColorAt(i, C(ch.c, 1));
  });
  flows.instanceColor.needsUpdate = true; flows.renderOrder = 2; flows.frustumCulled = false; scene.add(flows);
  // the 如意珠王: a great pearl of clear light, rainbow at its rim as a soap-film, gold at its heart, turning slowly
  const pearlMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: VS_COMMON,
    fragmentShader: FS_HEAD + /* glsl */`
      void main(){
        vec3 n = normalize(vN), V = normalize(vViewDir);
        float ndv = max(dot(n, V), 0.0), f = pow(1.0 - ndv, 2.0);
        vec3 film = 0.6 + 0.4 * cos(6.2832 * (f * 1.6 + n.y * 0.35 + uTime * 0.04 + vec3(0.0, 0.33, 0.67)));
        vec3 heart = vec3(1.0, 0.86, 0.52) * pow(ndv, 2.5) * 1.15;
        vec3 R = reflect(-V, n); float sp = pow(max(dot(R, normalize(vec3(0.3, 0.9, -0.4))), 0.0), 80.0);
        vec3 col = mix(vec3(1.0, 0.97, 0.9), film, 0.55 + 0.35 * f) * (0.7 + 0.3 * f) + heart + vec3(1.0) * sp * 1.6;
        gl_FragColor = vec4(applyFog(col), 0.62 + 0.3 * f);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
  const pearls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.85, 48, 32), pearlMat, pools.length);
  pearls.renderOrder = 8; pearls.frustumCulled = false; scene.add(pearls);
  const seat = lotusSet(pools.length, { mat: refPetalMat({ opacity: 0.8, depthWrite: true, glow: 1.2 }), renderOrder: 3, tips: (k, r) => r.ri % 2 ? '#ffc65a' : '#ffe09a' });
  pools.forEach((q, i) => { seat.set(i, new THREE.Matrix4().makeTranslation(q.x, WATER_Y + 0.05, q.z).multiply(new THREE.Matrix4().makeScale(1.25, 0.7, 1.25)), 1, i * 0.4); });
  scene.add(glowPoints(pools.map(q => ({ p: V(q.x, JY, q.z), c: C('#ffe2a0', 0.7), s: 7.5 })), { size: 1, twinkle: 0.12 }));
  scene.add(glowPoints(pools.map(q => ({ p: V(q.x, JY, q.z), c: C('#fff6e0', 0.8), s: 2.6 })), { size: 1, twinkle: 0.05 }));
  window.__RUYI = pools;
  return {
    pools, JY,
    update(t) {
      pools.forEach((q, i) => { pearls.setMatrixAt(i, m4.compose(p3.set(q.x, JY + 0.12 * Math.sin(t * 0.6 + i), q.z), qq.setFromAxisAngle(UP, t * 0.1 + i), s3.set(1, 1, 1))); });
      pearls.instanceMatrix.needsUpdate = true;
    },
  };
})();
