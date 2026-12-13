/* ---------- 十方菩薩來覲: 十方佛國，諸菩薩眾，往覲無量壽佛，恭敬供養 (無量壽經). From the ten directions, far out over the rim of the
   world and from above and below, clear paths of light run in long arcs to the Buddha, and along each one small bodhisattvas come
   seated on lotuses, each with its own light, growing as they come near and vanishing into the Buddha's light ---------- */
const LAIJIN = (() => {
  const target = V7(THRONE.x, MAIN_SEAT_Y + 13, THRONE.z + 6);
  const paths = [];
  for (let k = 0; k < 10; k++) {
    let a, b, c;
    if (k < 8) {          // the eight quarters: from beyond the horizon, high up, sweeping down in a long curve
      const az = k * Math.PI / 4 + 0.2, R = 430, h = 120 + 40 * (k % 3);
      a = V7(THRONE.x + Math.sin(az) * R, h, THRONE.z + Math.cos(az) * R);
      b = V7(THRONE.x + Math.sin(az + 0.35) * R * 0.45, h * 0.95 + 30, THRONE.z + Math.cos(az + 0.35) * R * 0.45);
    } else if (k === 8) { // 上方: straight down out of the deep sky
      a = V7(THRONE.x + 40, 520, THRONE.z - 60); b = V7(THRONE.x + 20, 260, THRONE.z - 10);
    } else {              // 下方: up from below the world, through the glass ground far off
      a = V7(THRONE.x - 160, -140, THRONE.z + 260); b = V7(THRONE.x - 90, 40, THRONE.z + 140);
    }
    c = target.clone().add(V7(Math.sin(k * 0.63) * 6, Math.cos(k * 0.9) * 3, 0));
    const cu = new THREE.CatmullRomCurve3([a, b, c.clone().lerp(b, 0.35).add(V7(0, 14, 0)), c], false, 'centripetal');
    paths.push({ cu, len: cu.getLength(), k });
  }
  // the paths: thin tubes of clear light with pulses running toward the Buddha, faint where they begin far off
  const pmat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: /* glsl */`varying vec2 vUv; varying float vF; varying float vDepth;
      void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vec3 N = normalize(mat3(modelMatrix) * normal);
        vF = abs(dot(N, normalize(cameraPosition - wp.xyz))); vec4 mv = viewMatrix * wp; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`uniform float uTime; varying vec2 vUv; varying float vF; varying float vDepth;
      void main(){
        float u = vUv.x;
        float core = pow(vF, 2.5);
        float pulse = pow(fract(u * 9.0 - uTime * 0.12), 10.0) + 0.6 * pow(fract(u * 23.0 - uTime * 0.2 + 0.3), 16.0);
        vec3 seven = 0.6 + 0.4 * cos(6.2832 * (u * 2.0 - uTime * 0.03 + vec3(0.0, 0.33, 0.67)));
        vec3 c = mix(vec3(1.0, 0.93, 0.78), seven, 0.35);
        float ends = smoothstep(0.0, 0.25, u) * (1.0 - smoothstep(0.62, 0.95, u));   // the path melts into the Buddha's light before it reaches him
        float al = core * ends * (0.25 + 0.9 * pulse);
        gl_FragColor = vec4(c * al, al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
  });
  for (const pa of paths) { const g = new THREE.TubeGeometry(pa.cu, 200, LOW ? 0.7 : 0.5, 8, false); const m = new THREE.Mesh(g, pmat); m.renderOrder = 3; m.frustumCulled = false; scene.add(m); }
  // the bodhisattvas who come: each seated on a small lotus, its own light about it
  const PER = LOW ? 2 : 4, N = paths.length * PER;
  const travellers = [];
  paths.forEach((pa, i) => { for (let j = 0; j < PER; j++) travellers.push({ pa, ph: j / PER + i * 0.071, sp: 1 / (150 + 30 * ((i * 7 + j) % 4)) }); });
  const figGeo = HOLY_KIT.figureGeo(travellers.length > 30 ? 'shizhi' : 'guanyin', false);
  const fig = new THREE.InstancedMesh(figGeo, HOLY_KIT.holyMat({ ...HOLY_KIT.BODHI_COL, robe: '#e8d0ff', opacity: 0.8 }), N);
  fig.renderOrder = 7; fig.frustumCulled = false; scene.add(fig);
  const lotus = (() => { const parts = [];
    for (let r = 0; r < 2; r++) for (let k = 0; k < 10; k++) { const pe = new THREE.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2);
      pe.scale(0.1, 0.16 + r * 0.06, 0.26 - r * 0.06); pe.rotateX(-1.0 + r * 0.45); pe.translate(0, 0.0, 0.33 - r * 0.1); pe.rotateY(k / 10 * Math.PI * 2 + r * 0.31); parts.push(pe); }
    const g = mergeGeometries(parts.map(p => { p.deleteAttribute('uv'); return p; })); g.translate(0, -0.06, 0); return g; })();
  const lm = new THREE.InstancedMesh(lotus, glowMat({ color: '#ffd0e0', opacity: 0.72, rim: 1.4, core: 0.85 }), N); lm.renderOrder = 6.5; lm.frustumCulled = false; scene.add(lm);
  const auras = travellers.map(() => { const s = glowSprite('#fff0d8', 1.2, 1, 0.6); s.renderOrder = 6; scene.add(s); return s; });
  const o = new THREE.Object3D(), p = V7(0, 0, 0), tg = V7(0, 0, 0);
  function update(t) {
    travellers.forEach((tr, i) => {
      const u = (t * tr.sp + tr.ph) % 1;
      tr.pa.cu.getPointAt(u, p); tr.pa.cu.getTangentAt(u, tg);
      // they come in small from far off and grow toward the Buddha, and at the last melt into his light
      const s = (2.2 + 4.2 * u * u) * Math.min(1, u / 0.06) * (1 - Math.pow(Math.max(0, (u - 0.9) / 0.1), 2));
      o.position.copy(p); o.rotation.set(0, Math.atan2(tg.x, tg.z), 0); o.scale.setScalar(Math.max(s, 1e-4)); o.updateMatrix();
      fig.setMatrixAt(i, o.matrix); lm.setMatrixAt(i, o.matrix);
      auras[i].position.copy(p).add(V7(0, 0.5 * s, 0)); auras[i].scale.setScalar(3.2 * s); auras[i].material.opacity = 0.5 * Math.min(1, s);
    });
    fig.instanceMatrix.needsUpdate = true; lm.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { update, paths, travellers };
})();
window.__LAIJIN = LAIJIN;
