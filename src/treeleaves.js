  // 樹葉：葉葉相次 — real leaves, many to a twig, gathered into sprays round each bough; each spray is one card drawn from a hand-painted atlas
  const LEAF_ATLAS = (() => {
    const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S * 2; const x = cv.getContext('2d');
    let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    // channels: red = the leaf's own shade, green = its veins, blue = its rim; a twig is marked with green and blue together
    function leaf(px, py, ang, L, W, shade) {
      x.save(); x.translate(px, py); x.rotate(ang);
      const path = new Path2D(); path.moveTo(0, 0);
      path.bezierCurveTo(L * 0.22, -W * 1.0, L * 0.68, -W * 0.72, L, 0); path.bezierCurveTo(L * 0.68, W * 0.72, L * 0.22, W * 1.0, 0, 0);
      const sh = Math.round(shade * 255);
      x.fillStyle = `rgb(${sh},0,0)`; x.fill(path);
      x.save(); x.clip(path);
      x.strokeStyle = `rgb(${sh},0,255)`; x.lineWidth = 9; x.stroke(path);                 // a bright rim just inside the edge
      x.strokeStyle = `rgb(${Math.min(255, sh + 20)},255,0)`; x.lineWidth = 3.2;             // the midrib
      x.beginPath(); x.moveTo(2, 0); x.quadraticCurveTo(L * 0.5, -W * 0.06, L * 0.97, 0); x.stroke();
      x.lineWidth = 1.5;                                                                     // side veins, sweeping toward the tip
      for (let k = 1; k <= 6; k++) { const t = k / 7.2, bx = L * t, w = W * 0.8 * Math.sin(Math.PI * Math.min(1, t * 1.05));
        for (const sgn of [-1, 1]) { x.beginPath(); x.moveTo(bx, 0); x.quadraticCurveTo(bx + L * 0.07, sgn * w * 0.5, bx + L * 0.16, sgn * w * 0.92); x.stroke(); } }
      x.restore(); x.restore();
    }
    for (let cell = 0; cell < 4; cell++) {
      const ox = (cell % 2) * S, oy = Math.floor(cell / 2) * S;
      x.save(); x.translate(ox, oy); x.beginPath(); x.rect(0, 0, S, S); x.clip();
      const bend = (r() - 0.5) * 140, P = t => [S / 2 + bend * t * t, S - 6 - t * (S - 96)];
      x.strokeStyle = 'rgb(160,210,210)'; x.lineCap = 'round';
      x.lineWidth = 8; x.beginPath(); for (let i = 0; i <= 24; i++) { const [a, b] = P(i / 24); i ? x.lineTo(a, b) : x.moveTo(a, b); } x.stroke();
      const nL = 10 + Math.floor(r() * 4);
      for (let i = 0; i < nL; i++) {
        const t = 0.1 + i / nL * 0.88, [px, py] = P(t), side = i % 2 ? 1 : -1, term = i === nL - 1;
        const ang = -Math.PI / 2 + bend * 0.0016 + (term ? 0 : side * (0.7 + r() * 0.5));
        const L = (term ? 160 : 112 + r() * 46) * (1.05 - 0.25 * t), W = L * (0.34 + r() * 0.08);
        // a short stalk, then the leaf; the leaves lower on the twig are a little deeper in shade
        const sx = px + Math.cos(ang) * 10, sy = py + Math.sin(ang) * 10;
        x.lineWidth = 3; x.strokeStyle = 'rgb(160,210,210)'; x.beginPath(); x.moveTo(px, py); x.lineTo(sx, sy); x.stroke();
        leaf(sx, sy, ang, L, W, 0.7 + 0.25 * t + r() * 0.05);
      }
      x.restore();
    }
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; tex.needsUpdate = true; return tex;
  })();
  // a card bent a little like a real spray (its tip droops forward), base at the twig
  const leafG = new THREE.PlaneGeometry(1, 1, 2, 4); leafG.translate(0, 0.5, 0);
  { const pa = leafG.attributes.position; for (let i = 0; i < pa.count; i++) { const X = pa.getX(i), Y = pa.getY(i); pa.setZ(i, Y * Y * 0.32 - X * X * 0.18); } leafG.computeVertexNormals(); }
  const cardsOf = tr => tr.lvl === 0 ? (LOW ? 36 : 54) : tr.lvl === 1 ? 17 : 10;
  const leafCount = groups.reduce((n, G) => n + cardsOf(G.tree), 0);
  const leafMat = new THREE.ShaderMaterial({
    uniforms: { ...shared, uTex: { value: LEAF_ATLAS } },
    vertexShader: /* glsl */`
      uniform float uTime; uniform float uWind;
      attribute vec3 aGlow; attribute vec3 aOut; attribute float aOcc; attribute float aCell;
      varying vec3 vViewDir; varying float vDepth; varying vec2 vUvA; varying vec3 vCol; varying vec3 vGlow; varying vec3 vOut; varying float vOcc; varying float vY;
      void main(){
        vUvA = (uv + vec2(mod(aCell, 2.0), 1.0 - floor(aCell / 2.0))) * 0.5;
        vCol = instanceColor; vGlow = aGlow; vOut = aOut; vOcc = aOcc;
        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0); vY = wp.y;
        // the spray sways from its twig; its tip moves most
        float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.5;
        float sw = sin(uTime * (1.2 + uWind) + ph) * (0.03 + 0.08 * uWind) * uv.y;
        wp.x += sw; wp.z += sw * 0.6; wp.y += cos(uTime * 1.7 + ph) * 0.02 * uv.y;
        vViewDir = normalize(cameraPosition - wp.xyz);
        vec4 mv = viewMatrix * wp; vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uTex; uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar;
      varying vec3 vViewDir; varying float vDepth; varying vec2 vUvA; varying vec3 vCol; varying vec3 vGlow; varying vec3 vOut; varying float vOcc; varying float vY;
      void main(){
        vec4 tx = texture2D(uTex, vUvA);
        if (tx.a < 0.5) discard;
        float twig = step(0.55, min(tx.g, tx.b)), vein = tx.g * (1.0 - twig), rim = tx.b * (1.0 - twig);
        vec3 n = normalize(vOut), L = normalize(vec3(0.35, 1.0, 0.45));
        float dl = max(dot(n, L), 0.0);
        // the crown's outside catches the light, its inside and underside rest in soft shade
        float lit = (0.66 + 0.4 * dl + 0.12 * n.y) * (1.0 - 0.4 * vOcc);
        vec3 col = vCol * tx.r * lit;
        // light passes through the leaves toward the eye (they are of jewel, not of earth)
        float back = pow(max(dot(-normalize(vViewDir), L), 0.0), 2.0);
        col += vCol * 0.28 * back * (1.0 - 0.5 * vOcc);
        // 各出他色光: each leaf's veins and edge glow with another jewel's colour
        col += vGlow * (0.2 * vein + 0.16 * rim) * (1.0 - 0.4 * vOcc);
        col += vec3(1.0, 0.96, 0.88) * 0.08;
        col = mix(col, vec3(0.93, 0.76, 0.45) * (0.6 + 0.4 * dl) + vec3(0.12, 0.08, 0.02), twig);
        col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, vDepth));
        gl_FragColor = vec4(max(col, vec3(0.0)), 0.93);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, side: THREE.DoubleSide, depthWrite: true,
  });
  const leaves = new THREE.InstancedMesh(leafG, leafMat, leafCount);
  const glowAttr = new Float32Array(leafCount * 3), outAttr = new Float32Array(leafCount * 3), occAttr = new Float32Array(leafCount), cellAttr = new Float32Array(leafCount);
  let li = 0;
  const cA = new THREE.Color(), cB = new THREE.Color(), WHITE = new THREE.Color('#ffffff');
  const dirs = new THREE.Vector3(), yax = new THREE.Vector3(), mid = new THREE.Vector3(), tOut = new THREE.Vector3();
  groups.forEach((G, gi) => {
    const tr = G.tree, NC = cardsOf(tr), far = tr.lvl ? 1.55 : 1;
    // one jewel colour for the whole bough, most often the tree's own (行行相值，葉葉相次，色色相當)
    const pr = rnd(), pair = pr < 0.72 ? LEAF_PAIRS[tr.j] : pr < 0.94 ? LEAF_PAIRS[(tr.j + 1 + Math.floor(rnd() * 3)) % 4] : ACCENTS[gi % 2];
    const gc = new THREE.Color(pair.c).lerp(WHITE, 0.3), gg = new THREE.Color(pair.g);
    const pts = G.pts || [];
    for (let k = 0; k < NC; k++) {
      if (k % 2 === 0 && pts.length) {
        // at the end of a twig, pointing on outward from the bough
        p.copy(pts[(k >> 1) % pts.length]).add(tmp.set(rnd() - 0.5, rnd() - 0.4, rnd() - 0.5).multiplyScalar(0.5 * tr.s));
        dirs.copy(p).sub(G.c); dirs.y += 0.3 * G.r; dirs.normalize();
      } else {
        // filling the bough's crown, thicker toward the outside and the top
        const u = rnd() * 1.7 - 0.7, ph = rnd() * 6.2832, ss = Math.sqrt(Math.max(0, 1 - u * u));
        dirs.set(ss * Math.cos(ph), u, ss * Math.sin(ph)).normalize();
        p.copy(G.c).addScaledVector(dirs, G.r * (0.3 + 0.72 * Math.sqrt(rnd())));
      }
      const len = (0.95 + rnd() * 0.4) * tr.s * 0.86 * far;
      yax.copy(dirs).addScaledVector(UP, 0.45).add(tmp.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.5)).normalize();
      q.setFromUnitVectors(UP, yax); q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, rnd() * 6.28));
      p.addScaledVector(yax, -len * 0.3);
      sc.set(len * (0.85 + rnd() * 0.2), len, len); m.compose(p, q, sc); leaves.setMatrixAt(li, m);
      mid.copy(p).addScaledVector(yax, len * 0.5);
      // shading: blend the bough's own roundness with the whole tree's
      tOut.copy(mid).sub(tr.c); tOut.y -= 0.2 * tr.rad; tOut.normalize();
      const gOut = tmp.copy(mid).sub(G.c).normalize();
      gOut.multiplyScalar(0.45).addScaledVector(tOut, 0.55).normalize(); outAttr.set([gOut.x, gOut.y, gOut.z], li * 3);
      const dG = mid.distanceTo(G.c) / G.r, dT = Math.hypot(mid.x - tr.c.x, (mid.y - tr.c.y) * 1.4, mid.z - tr.c.z) / (tr.rad * 0.9);
      occAttr[li] = Math.min(1, Math.max(0, 1 - 0.55 * dG - 0.45 * dT) * 1.6);
      leaves.setColorAt(li, cA.copy(gc).multiplyScalar(0.9 + rnd() * 0.18).lerp(gg, rnd() * 0.08));
      glowAttr.set([gg.r, gg.g, gg.b], li * 3); cellAttr[li] = Math.floor(rnd() * 4); li++;
    }
  });
  leafG.setAttribute('aGlow', new THREE.InstancedBufferAttribute(glowAttr, 3));
  leafG.setAttribute('aOut', new THREE.InstancedBufferAttribute(outAttr, 3));
  leafG.setAttribute('aOcc', new THREE.InstancedBufferAttribute(occAttr, 1));
  leafG.setAttribute('aCell', new THREE.InstancedBufferAttribute(cellAttr, 1));
  leaves.renderOrder = 1;
  // a soft warm light held inside each bough's crown
  const puffMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: VS_COMMON,
    fragmentShader: FS_HEAD + /* glsl */`
      void main(){
        vec3 n = normalize(vN);
        float f = pow(1.0 - abs(dot(n, normalize(vViewDir))), 1.2);
        vec3 col = vCol * 0.9 + vec3(1.0, 0.92, 0.72) * 0.22;
        gl_FragColor = vec4(applyFog(col), (1.0 - f) * 0.32);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.FrontSide,
  });
  const puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, LOW ? 1 : 2), puffMat, groups.length);
  groups.forEach((G, i) => {
    m.compose(G.c, q.identity(), sc.set(G.r * 0.62, G.r * 0.5, G.r * 0.62)); puffs.setMatrixAt(i, m);
    puffs.setColorAt(i, cA.set(LEAF_PAIRS[G.tree.j].c).lerp(cB.set('#fff6ea'), 0.6));
  });
  puffs.renderOrder = 0; scene.add(puffs);

