p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
# taller 寶幢, set wider, so a far greater canopy rides high over the Buddha
rep("const PH = 26, ptop = DAIS_Y + 2.4 + PH;", "const PH = 33, ptop = DAIS_Y + 2.4 + PH;")
rep("px = TX + Math.sin(a) * 8.6, pz = TZ + Math.cos(a) * 8.6;", "px = TX + Math.sin(a) * 9.2, pz = TZ + Math.cos(a) * 9.2;")
rep("o.position.set(px, DAIS_Y + 2.4, pz); o.rotation.set(0, 0, 0); o.scale.set(1.35, 1, 1.35);", "o.position.set(px, DAIS_Y + 2.4, pz); o.rotation.set(0, 0, 0); o.scale.set(1.7, 1, 1.7);")
rep("canopy.position.set(TX, ptop, TZ); canopy.scale.set(1.45, 1.3, 1.45);", "canopy.position.set(TX, ptop, TZ); canopy.scale.set(2.25, 1.7, 2.25);")
rep("glowMat({ color: '#ffcf7a', k: 1.0, opacity: 0.26, rim: 1.6, core: 0.8, depthWrite: false })", "glowMat({ color: '#ffcf7a', k: 1.0, opacity: 0.3, rim: 1.8, core: 0.8, depthWrite: false })")
# 妙真珠網 and 流蘇: strands of jewels hang from the canopy's scalloped edge, linked by swags of pearl
old = s[s.index("  const NS = LOW ? 32 : 48;"):s.index("  lights.push({ p: new THREE.Vector3(TX, ptop + 10.9, TZ)")]
new = """  const NS = LOW ? 48 : 72, RIM = 7.75 * 2.25, CS = 1.7;
  const hang = phi => ptop - 1.7 * CS - 0.9 * CS * (0.5 + 0.5 * Math.cos(phi * 16));
  for (let k = 0; k < NS; k++) {
    const phi = (k + 0.5) / NS * 6.2832, x = TX + Math.sin(phi) * RIM * 0.98, z = TZ + Math.cos(phi) * RIM * 0.98, y0 = hang(phi);
    const NJ = LOW ? 5 : 8;
    for (let j = 0; j < NJ; j++) lights.push({ p: new THREE.Vector3(x, y0 - 0.2 - j * 0.62, z), c: C(j === NJ - 1 ? '#fff6e0' : HUNDRED[(k + j) % 8], j === NJ - 1 ? 0.9 : 0.5), s: j === NJ - 1 ? 0.75 : 0.42, w: 0.5 });   // a strand of jewels with a bell of light at its end
    // 真珠網: a swag of pearls to the next strand
    const phi2 = (k + 1.5) / NS * 6.2832, x2 = TX + Math.sin(phi2) * RIM * 0.98, z2 = TZ + Math.cos(phi2) * RIM * 0.98, y2 = hang(phi2);
    for (let j = 1; j < 6; j++) { const u = j / 6; lights.push({ p: new THREE.Vector3(x + (x2 - x) * u, y0 + (y2 - y0) * u - 1.4 - Math.sin(u * Math.PI) * 1.1, z + (z2 - z) * u), c: C('#fffaf0', 0.5), s: 0.3, w: 0.3 }); }
  }
  // 寶珠 crowning the canopy, and rings of jewels round each of its tiers
  for (const [r, y, n] of [[2.4, 6.1, 18], [3.65, 4.85, 28], [7.7, 0.2, 64]]) for (let k = 0; k < n; k++) { const a = k / n * 6.2832; lights.push({ p: new THREE.Vector3(TX + Math.sin(a) * r * 2.25, ptop + y * CS, TZ + Math.cos(a) * r * 2.25), c: C(HUNDRED[k % 8], 0.6), s: 0.55, w: 0.2 }); }
  // 幡: long banners of soft jewel-coloured silk hang all round the canopy and stir gently in the air
  {
    const NB = LOW ? 16 : 24, BL = 15, BW = 1.5;
    const bg = new THREE.PlaneGeometry(BW, BL, 1, 24); bg.translate(0, -BL / 2, 0);
    const bm = new THREE.ShaderMaterial({
      uniforms: { ...shared },
      vertexShader: /* glsl */`
        uniform float uTime; attribute vec3 aBan; varying vec2 vUv; varying vec3 vC; varying float vDepth;
        void main(){
          vUv = uv; vC = aBan;
          vec3 p = position;
          float hang = 1.0 - uv.y;                                  // 0 at the top, 1 at the foot
          float ph = vC.r * 11.0 + vC.g * 7.0;
          p.z += (sin(uTime * 0.7 + ph + hang * 2.4) * 0.9 + sin(uTime * 1.3 + ph * 2.0 + hang * 5.0) * 0.25) * pow(hang, 1.4);
          p.x += sin(uTime * 0.5 + ph + hang * 1.7) * 0.25 * hang;
          vec4 w = vec4(p, 1.0);
          #ifdef USE_INSTANCING
            w = instanceMatrix * w;
          #endif
          vec4 mv = modelViewMatrix * w; vDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform float uTime; uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar;
        varying vec2 vUv; varying vec3 vC; varying float vDepth;
        void main(){
          float x = abs(vUv.x - 0.5) * 2.0, h = 1.0 - vUv.y;
          // a pointed foot like a swallow's tail, with a tassel of light
          float foot = 0.94 - 0.06 * x;
          if (h > foot) discard;
          vec3 base = mix(vC, vec3(1.0), 0.06 + 0.12 * (1.0 - h));
          float border = smoothstep(0.78, 0.86, x);
          float band = smoothstep(0.44, 0.47, abs(fract(h * 6.0) - 0.5));      // gold bands across the silk
          vec2 q = vec2(vUv.x - 0.5, fract(h * 6.0) - 0.5); float lotus = 1.0 - smoothstep(0.12, 0.16, length(q * vec2(1.0, 1.6)));   // a lotus jewel in each panel
          vec3 col = base * (0.8 + 0.12 * sin(h * 30.0 + uTime));
          col = mix(col, vec3(1.25, 1.02, 0.6), max(border, band) * 0.8);
          col = mix(col, vec3(1.3, 1.2, 1.05), lotus * 0.6);
          float a = (0.6 + 0.2 * max(border, band) + 0.2 * lotus) * (1.0 - smoothstep(foot - 0.05, foot, h) * 0.6);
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
      const phi = (k + 0.5) / NB * 6.2832, r = RIM * 0.9;
      if (Math.cos(phi) > 0.8) continue;
      o.position.set(TX + Math.sin(phi) * r, hang(phi) - 0.4, TZ + Math.cos(phi) * r); o.rotation.set(0, phi, 0); o.scale.set(1, 1, 1); o.updateMatrix();
      banners.setMatrixAt(nb, o.matrix); C(BAN[k % 8], 1).toArray(banCol, nb * 3); nb++;
      lights.push({ p: new THREE.Vector3(TX + Math.sin(phi) * r, hang(phi) - 0.4 - BL * 0.95, TZ + Math.cos(phi) * r), c: C(BAN[k % 8], 0.7), s: 0.8, w: 0.6 });
    }
    bg.setAttribute('aBan', new THREE.InstancedBufferAttribute(banCol, 3)); banners.count = nb; scene.add(banners);
  }
"""
s=s.replace(old,new)
rep("lights.push({ p: new THREE.Vector3(TX, ptop + 10.9, TZ), c: C('#fff6e0', 0.9), s: 2.4, w: 0 });", "lights.push({ p: new THREE.Vector3(TX, ptop + 7.8 * 1.7 + 0.8, TZ), c: C('#fff6e0', 1.0), s: 3.6, w: 0 });")
rep("const a = rnd() * 6.2832, r = 13 + rnd() * 12;", "const a = rnd() * 6.2832, r = 19 + rnd() * 14;")
open(p,'w',encoding='utf-8').write(s); print('patch26 ok')
