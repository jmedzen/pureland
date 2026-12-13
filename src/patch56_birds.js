  // 彼國常有種種奇妙雜色之鳥: each bird built feather by feather; it flies, glides, lands on a branch, a railing or a roof,
  // folds its wings, looks about, preens, and flies again. Sizes are those of real birds.
  const SPECIES = [
    { name: '白鵠', body: '#fbfcff', head: '#ffffff', wing: '#f6f9ff', tip: '#e9eef8', tail: '#ffffff', beak: '#ff9a2a', neck: 0.62, span: 1.5, size: 1.55, tailType: 'short', irid: 0.05, eye: '#1a1c3a' },
    { name: '孔雀', body: '#1f7fb8', head: '#2a8fd8', wing: '#c9a86a', tip: '#5a8a6a', tail: '#2fa882', beak: '#e8d8b0', neck: 0.22, span: 1.05, size: 1.35, tailType: 'train', crest: '#3fb0ff', irid: 0.75, eye: '#141a30' },
    { name: '鸚鵡', body: '#38c25a', head: '#ff5a3c', wing: '#1f8fe0', tip: '#2a4fd0', tail: '#ff4a40', beak: '#f4efe0', neck: 0.08, span: 0.85, size: 0.85, tailType: 'long', irid: 0.15, eye: '#1a1410', hook: 1 },
    { name: '舍利', body: '#3c2f4a', head: '#2a2238', wing: '#4a3a5c', tip: '#ffffff', tail: '#3a2c48', beak: '#ffb52e', neck: 0.08, span: 0.75, size: 0.75, tailType: 'short', crest: '#3a2c48', irid: 0.55, eye: '#ffcf4a' },
    { name: '迦陵頻伽', body: '#ffb848', head: '#fff0c8', wing: '#ffcf7a', tip: '#ff8fb8', tail: '#ff9ed8', beak: '#fff6e0', neck: 0.14, span: 1.2, size: 1.15, tailType: 'ribbon', crest: '#ff9ed8', irid: 0.35, eye: '#1d1a3a' },
    { name: '共命之鳥', body: '#b892ff', head: '#ffc8ec', head2: '#a8d8ff', wing: '#d2bcff', tip: '#8a6ad8', tail: '#c6a8ff', beak: '#fff0c8', neck: 0.14, span: 1.0, size: 1.0, tailType: 'long', irid: 0.5, eye: '#1a1838' },
  ];
  const HEAD_PIVOT = [0, 0.1, 0.3];
  function birdGeometry(sp) {
    const parts = [];
    // attributes: aColor, aWing (0 body .. 1 tip), aFeat (across -1..1, along 0..1, kind), aMove (head weight, tail weight, leg)
    const add = (g, col, { wing = null, feat = null, head = 0, tail = 0, leg = 0, kind = 0 } = {}) => {
      g = g.index ? g.toNonIndexed() : g;
      const n = g.attributes.position.count, pos = g.attributes.position;
      const cc = col.isColor ? col : new THREE.Color(col);
      const A = new Float32Array(n * 3), W = new Float32Array(n), F = new Float32Array(n * 3), M = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        A[i * 3] = cc.r; A[i * 3 + 1] = cc.g; A[i * 3 + 2] = cc.b;
        W[i] = wing ? wing(pos.getX(i), pos.getY(i), pos.getZ(i)) : 0;
        const f = feat ? feat(i) : [0, 0.5]; F[i * 3] = f[0]; F[i * 3 + 1] = f[1]; F[i * 3 + 2] = kind;
        M[i * 3] = typeof head === 'function' ? head(pos.getX(i), pos.getY(i), pos.getZ(i)) : head; M[i * 3 + 1] = tail; M[i * 3 + 2] = leg;
      }
      g.setAttribute('aColor', new THREE.BufferAttribute(A, 3)); g.setAttribute('aWing', new THREE.BufferAttribute(W, 1));
      g.setAttribute('aFeat', new THREE.BufferAttribute(F, 3)); g.setAttribute('aMove', new THREE.BufferAttribute(M, 3));
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'aColor', 'aWing', 'aFeat', 'aMove'].includes(k)) g.deleteAttribute(k);
      parts.push(g);
    };
    // a feather: a tapered blade from root along dir, with its own across/along coordinates for shading
    const feather = (root, dir, side, len, w, col, opt) => {
      const g = new THREE.BufferGeometry(), P = [], FE = [], S = 4;
      const d = dir.clone().normalize(), sd = side.clone().normalize();
      for (let j = 0; j <= S; j++) {
        const v = j / S, ww = w * Math.sin(Math.PI * Math.min(0.15 + v * 0.95, 1.0)) * (j === S ? 0.25 : 1);
        const c = root.clone().addScaledVector(d, len * v);
        c.y -= 0.02 * v * v * len;
        P.push(...c.clone().addScaledVector(sd, -ww).toArray(), ...c.clone().addScaledVector(sd, ww).toArray());
        FE.push([-1, v], [1, v]);
      }
      const idx = []; for (let j = 0; j < S; j++) { const a = j * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(idx); g.computeVertexNormals();
      const ng = g.toNonIndexed(); const map = idx.map(k => FE[k]);
      add(ng, col, { ...opt, feat: i => map[i] });
    };
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const mixC = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
    // body: full breast, slim toward the tail
    const body = new THREE.LatheGeometry([[0.001, -0.5], [0.05, -0.44], [0.12, -0.3], [0.19, -0.12], [0.225, 0.04], [0.215, 0.18], [0.17, 0.3], [0.1, 0.38], [0.001, 0.41]].map(([r, y]) => new THREE.Vector2(r, y)), 18, 0, Math.PI * 2);
    body.rotateX(Math.PI / 2); body.scale(1, 0.86, 1); body.translate(0, -0.02, 0); add(body, sp.body, { kind: 1 });
    // heads (共命之鳥 has two), on a neck that curves up; the swan's long S-neck
    const heads = sp.head2 ? [-0.1, 0.1] : [0];
    heads.forEach((hx, hi) => {
      const L = sp.neck;
      const neckPts = [V3(hx * 0.4, 0.06, 0.28), V3(hx * 0.8, 0.12 + L * 0.55, 0.36 + L * 0.05), V3(hx, 0.14 + L * 0.95, 0.34 + L * 0.3)];
      const curve = new THREE.CatmullRomCurve3(neckPts);
      const nk = new THREE.TubeGeometry(curve, 10, 0.07 - Math.min(L, 0.6) * 0.035, 10, false);
      const hw = (x, y, z) => Math.min(1, Math.max(0, (y - 0.08) / (0.06 + L * 0.9)));
      add(nk, sp.head2 && hi ? sp.head2 : (L > 0.3 ? sp.body : mixC(sp.body, sp.head, 0.5)), { head: hw, kind: 1 });
      const top = curve.getPoint(1);
      const hd = new THREE.SphereGeometry(0.1, 16, 12); hd.scale(0.9, 0.88, 1.15); hd.translate(top.x, top.y + 0.03, top.z + 0.04);
      add(hd, hi ? sp.head2 : sp.head, { head: 1, kind: 1 });
      // beak: tapered, the parrot's hooked
      const bl = sp.hook ? 0.12 : (L > 0.3 ? 0.2 : 0.13);
      const bk = new THREE.ConeGeometry(0.035, bl, 10); bk.rotateX(Math.PI / 2 + (sp.hook ? 0.5 : 0.08)); bk.translate(top.x, top.y + 0.01, top.z + 0.15 + bl * 0.4);
      add(bk, sp.beak, { head: 1, kind: 2 });
      // eyes: small dark jewels with a point of light
      for (const s of [-1, 1]) { const ey = new THREE.SphereGeometry(0.019, 8, 6); ey.translate(top.x + s * 0.075, top.y + 0.055, top.z + 0.08); add(ey, sp.eye, { head: 1, kind: 3 }); }
      if (sp.crest) for (let k = 0; k < (sp.tailType === 'train' ? 5 : 3); k++) {
        const a = (k - (sp.tailType === 'train' ? 2 : 1)) * 0.18;
        feather(V3(top.x + Math.sin(a) * 0.02, top.y + 0.1, top.z + 0.02), V3(Math.sin(a) * 0.4, 1, -0.35), V3(1, 0, 0), sp.tailType === 'train' ? 0.16 : 0.12, 0.012, sp.crest, { head: 1, kind: 4 });
      }
    });
    // wings: coverts over the arm, secondaries along it, primaries fanning from the hand
    const S = sp.span, wrist = 0.12 + (S - 0.12) * 0.5;
    const wingW = (x) => Math.min(1, Math.max(0, (Math.abs(x) - 0.1) / (S - 0.1)));
    for (const s of [-1, 1]) {
      const opt = { wing: (x) => wingW(x) };
      const ns = 9;
      for (let k = 0; k < ns; k++) {   // secondaries, pointing back
        const u = k / (ns - 1), x = s * (0.14 + u * (wrist - 0.14));
        feather(V3(x, 0.06, 0.12 - u * 0.03), V3(s * 0.12, 0, -1), V3(1, 0, 0), S * 0.3 * (0.9 + 0.1 * u), 0.045 * S, mixC(sp.wing, sp.tip, 0.35), { ...opt, kind: 5 });
      }
      const np = 8;
      for (let k = 0; k < np; k++) {   // primaries, from pointing back to pointing out at the tip
        const u = k / (np - 1), a = -Math.PI / 2 + u * (Math.PI / 2 - 0.25);
        const root = V3(s * (wrist + u * (S - wrist) * 0.35), 0.06, 0.09 - u * 0.02);
        feather(root, V3(s * Math.cos(a + Math.PI / 2 - 0.1) * -1 * -1, 0, Math.sin(a)), V3(1, 0, 0), S * (0.34 + 0.18 * u), 0.04 * S, mixC(sp.wing, sp.tip, 0.75), { ...opt, kind: 5 });
      }
      // coverts: a smooth leading part of the wing over the feather roots
      const sh = new THREE.Shape();
      sh.moveTo(0.08, 0.16); sh.quadraticCurveTo(wrist * 0.6, 0.22, wrist + (S - wrist) * 0.4, 0.1);
      sh.quadraticCurveTo(wrist * 0.9, -0.02, wrist * 0.5, -0.06); sh.quadraticCurveTo(0.2, -0.08, 0.08, -0.05); sh.lineTo(0.08, 0.16);
      const cg = new THREE.ShapeGeometry(sh, 10); cg.rotateX(Math.PI / 2); if (s < 0) cg.scale(-1, 1, 1); cg.translate(0, 0.075, 0.06);
      add(cg, sp.wing, { ...opt, kind: 6 });
    }
    // tails
    const tailRoot = V3(0, 0.02, -0.4);
    if (sp.tailType === 'short' || sp.tailType === 'long') {
      const n = 9, len = sp.tailType === 'long' ? 0.85 : 0.32;
      for (let k = 0; k < n; k++) { const a = (k / (n - 1) - 0.5) * (sp.tailType === 'long' ? 0.35 : 0.9);
        feather(tailRoot.clone(), V3(Math.sin(a), -0.05, -Math.cos(a)), V3(Math.cos(a), 0, Math.sin(a)), len * (1 - Math.abs(a) * 0.4), 0.035, sp.tail, { tail: 1, kind: 7 }); }
    }
    if (sp.tailType === 'train') {   // the peacock's train: long feathers each with an eye; raised and spread in display
      const n = 26;
      for (let k = 0; k < n; k++) { const u = k / (n - 1), a = (u - 0.5) * 1.1, len = 1.25 + 0.4 * Math.cos((u - 0.5) * 3.0);
        feather(tailRoot.clone(), V3(Math.sin(a), -0.03, -Math.cos(a)), V3(Math.cos(a), 0, Math.sin(a)), len, 0.06, sp.tail, { tail: 1, kind: 8 }); }
    }
    if (sp.tailType === 'ribbon') for (const sx of [-1, 1]) {
      const g = new THREE.PlaneGeometry(0.07, 1.5, 1, 12); g.rotateX(-Math.PI / 2); g.translate(sx * 0.06, 0.0, -0.4 - 0.75);
      const pa = g.attributes.position, fmap = []; for (let i = 0; i < pa.count; i++) fmap.push([pa.getX(i) > sx * 0.06 ? 1 : -1, (-0.4 - pa.getZ(i)) / 1.5]);
      const gi = g.index.array.slice(); add(g, sp.tail, { tail: 1, kind: 9, feat: i => fmap[gi[i]] });
    }
    // legs and feet, drawn in when flying
    for (const s of [-1, 1]) {
      const lg = new THREE.CylinderGeometry(0.012, 0.014, 0.26, 5); lg.translate(s * 0.06, -0.26, 0.04); add(lg, '#c89a5a', { leg: 1, kind: 2 });
      for (const a of [-0.5, 0, 0.5]) { const t = new THREE.CylinderGeometry(0.008, 0.008, 0.08, 4); t.rotateX(Math.PI / 2); t.rotateY(a); t.translate(s * 0.06 + Math.sin(a) * 0.035, -0.385, 0.04 + Math.cos(a) * 0.035); add(t, '#c89a5a', { leg: 1, kind: 2 }); }
    }
    return mergeGeometries(parts);
  }
  const birdMatFor = (sp) => new THREE.ShaderMaterial({
    uniforms: { ...shared, uSpan: { value: sp.span }, uIrid: { value: sp.irid } },
    vertexShader: /* glsl */`
      uniform float uTime; uniform float uSpan;
      attribute vec3 aColor; attribute float aWing; attribute vec3 aFeat; attribute vec3 aMove;
      attribute vec4 aAnim; attribute vec2 aLook;      // (flap phase, flap amount, fold, display) and (head turn, head dip)
      varying vec3 vN; varying vec3 vViewDir; varying float vDepth; varying vec3 vCol; varying vec3 vFeat; varying float vWing;
      vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
      void main(){
        vec3 pos = position, nrm = normal;
        float fold = aAnim.z, fan = aAnim.w;
        // folded: the wing swept back along the flank
        if (aWing > 0.0) {
          float s = sign(pos.x), ax = abs(pos.x);
          vec3 fp = vec3(s * (0.16 + (ax - 0.1) * 0.08), pos.y + 0.03 + (ax - 0.1) * 0.05, pos.z * 0.6 - (ax - 0.1) * 0.85 + 0.05);
          pos = mix(pos, fp, fold);
          // flapping with a bend at the wrist: the hand follows the arm a moment later
          float amp = aAnim.y * (1.0 - fold), ph = aAnim.x;
          float a1 = amp * sin(ph) + 0.12 * (1.0 - fold), a2 = amp * 0.7 * sin(ph - 0.7);
          float wr = 0.12 + (uSpan - 0.12) * 0.5;
          vec2 q = vec2(abs(pos.x) - 0.12, pos.y - 0.06);
          if (abs(pos.x) <= wr || fold > 0.5) q = rot(q, a1);
          else { vec2 w0 = rot(vec2(wr - 0.12, 0.0), a1); q = w0 + rot(q - vec2(wr - 0.12, 0.0), a1 + a2); }
          pos.x = s * (q.x + 0.12); pos.y = q.y + 0.06;
          nrm.xy = rot(vec2(abs(nrm.x) * s, nrm.y), a1 * s);
        }
        // the head turns and bows
        if (aMove.x > 0.0) {
          vec3 pv = vec3(${HEAD_PIVOT.join(', ')});
          vec3 r = pos - pv;
          r.yz = rot(r.yz, aLook.y * aMove.x); r.xz = rot(r.xz, -aLook.x * aMove.x);
          pos = pv + r;
        }
        // the tail: the peacock lifts and spreads its train; the ribbon tail ripples; every tail sways a little
        if (aMove.y > 0.0) {
          vec3 r = pos - vec3(0.0, 0.02, -0.4);
          float along = length(r.xz);
          r.x *= 1.0 + fan * 0.9;
          r.yz = rot(r.yz, -fan * 1.35 * smoothstep(0.0, 0.3, along));
          r.y += sin(uTime * 2.2 - along * 5.0 + aAnim.x * 0.1) * 0.05 * along * (aFeat.z > 8.5 ? 2.0 : 0.4);
          pos = vec3(0.0, 0.02, -0.4) + r;
        }
        // the legs come down when perched
        if (aMove.z > 0.0) pos.y = mix(-0.16, pos.y, fold);
        vCol = aColor; vFeat = aFeat; vWing = aWing;
        vec4 wp = modelMatrix * instanceMatrix * vec4(pos, 1.0);
        vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * nrm);
        vViewDir = normalize(cameraPosition - wp.xyz);
        vec4 mv = viewMatrix * wp; vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar; uniform float uIrid;
      varying vec3 vN; varying vec3 vViewDir; varying float vDepth; varying vec3 vCol; varying vec3 vFeat; varying float vWing;
      void main(){
        vec3 v = normalize(vViewDir), n = normalize(vN); if (!gl_FrontFacing) n = -n;
        float kind = vFeat.z, u = vFeat.x, al = vFeat.y;
        vec3 base = vCol;
        float a = 0.9;
        if (kind > 4.5 && kind < 8.5) {
          // a feather: the shaft down its middle, soft vanes, the edge a little deeper, the tip darker
          float shaft = 1.0 - smoothstep(0.04, 0.12, abs(u));
          base *= 0.86 + 0.14 * (1.0 - abs(u)) - 0.12 * smoothstep(0.75, 1.0, al);
          base = mix(base, vec3(1.0, 0.98, 0.92), shaft * 0.25);
          a = 0.9 - 0.25 * smoothstep(0.82, 1.0, abs(u));
        }
        if (kind > 7.5 && kind < 8.5) {
          // the eye on a peacock feather: deep blue heart, a bronze ring, a green ring
          vec2 e = vec2(u * 0.6, (al - 0.88) * 6.0); float r = length(e);
          vec3 eye = r < 0.22 ? vec3(0.05, 0.12, 0.55) : r < 0.38 ? vec3(0.1, 0.55, 0.75) : r < 0.55 ? vec3(0.75, 0.5, 0.18) : r < 0.75 ? vec3(0.25, 0.7, 0.35) : base;
          base = mix(base, eye, smoothstep(0.98, 0.9, r)); a = mix(a, 0.95, step(r, 0.8));
        }
        // light: the sun of that land from above and before, the sky, the golden ground below
        vec3 L = normalize(vec3(0.15, 0.8, -0.5));
        float wrap = clamp((dot(n, L) + 0.4) / 1.4, 0.0, 1.0);
        vec3 col = base * (0.28 + 0.8 * wrap) + base * vec3(0.8, 0.9, 1.1) * (0.5 + 0.5 * n.y) * 0.15 + base * vec3(1.0, 0.75, 0.4) * max(-n.y, 0.0) * 0.25;
        // light through the feathers when the bird is between you and the light
        col += base * vec3(1.2, 1.1, 0.9) * pow(max(dot(-v, L), 0.0), 3.0) * 0.6 * step(4.5, kind);
        // iridescence: the colour shifts with the angle of view
        float fr = 1.0 - abs(dot(n, v));
        vec3 hue = 0.5 + 0.5 * cos(6.2832 * (fr * 1.3 + vec3(0.0, 0.33, 0.67) + 0.55));
        col = mix(col, col * 0.6 + hue * dot(base, vec3(0.33)) * 1.2, uIrid * fr * 0.7);
        col += mix(base, vec3(1.0), 0.6) * pow(fr, 3.0) * 0.35;                 // a rim of light: the bird is light too
        if (kind > 2.5 && kind < 3.5) { col = base * 0.5 + vec3(1.0) * pow(max(dot(reflect(-v, n), L), 0.0), 30.0) * 2.0; a = 1.0; }
        col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, vDepth));
        gl_FragColor = vec4(max(col, vec3(0.0)), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, side: THREE.DoubleSide, depthWrite: true,
  });
  const PER = LOW ? 3 : 5;
  SPECIES.forEach((sp, si) => {
    const g = birdGeometry(sp);
    const mesh = new THREE.InstancedMesh(g, birdMatFor(sp), PER);
    const anim = new THREE.InstancedBufferAttribute(new Float32Array(PER * 4), 4), look = new THREE.InstancedBufferAttribute(new Float32Array(PER * 2), 2);
    anim.setUsage(THREE.DynamicDrawUsage); look.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aAnim', anim); g.setAttribute('aLook', look);
    for (let i = 0; i < PER; i++) {
      const pos = new THREE.Vector3((rnd() - 0.5) * 160, 8 + rnd() * 12, (rnd() - 0.5) * 160 + 10);
      birds.push({ sp, si, mesh, i, anim, look, pos, vel: new THREE.Vector3(rnd() - 0.5, 0, rnd() - 0.5).normalize().multiplyScalar(5),
        state: 'fly', t: 0, tState: 4 + rnd() * 10, ph: rnd() * 6.28, amp: 0.8, fold: 0, fan: 0, yaw: 0, dip: 0, look: [0, 0], lookT: 0, target: null, perch: null,
        bank: 0, pitch: 0, heading: rnd() * 6.28, speed: 4 + rnd() * 2, wp: null, alt: 8 + rnd() * 10 });
    }
    mesh.frustumCulled = false; mesh.renderOrder = 3;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(mesh);
  });
}
// places a bird may alight: the tops of tree crowns, the jewel finials of the railings, the ridges of halls (found once by looking down at them)
const PERCH = [];
let perchReady = false;
function buildPerches() {
  perchReady = true;
  for (const tr of trees) if (tr.perch && Math.hypot(tr.x, tr.z) < 170) for (const p of tr.perch) PERCH.push({ p, kind: 'tree', busy: null });
  for (const p of RAIL_PERCH) PERCH.push({ p, kind: 'rail', busy: null });
  const rc = new THREE.Raycaster(); rc.far = 400;
  for (const h of HALL_PERCH) {
    rc.set(new THREE.Vector3(h.x, 200, h.z), new THREE.Vector3(0, -1, 0));
    const hit = rc.intersectObject(h.mesh, false)[0];
    if (hit && hit.point.y > 2) PERCH.push({ p: hit.point.clone().add(new THREE.Vector3(0, 0.02, 0)), kind: 'roof', busy: null });
  }
}
const _bd = new THREE.Object3D(), _bv = new THREE.Vector3(), _bq = new THREE.Quaternion(), _be = new THREE.Euler(0, 0, 0, 'YXZ');
let _birdLast = 0;
function updateBirds(t) {
  if (!perchReady) buildPerches();
  const dt = Math.min(0.1, Math.max(0, t - _birdLast)); _birdLast = t;
  const R = (a, b) => a + Math.random() * (b - a);
  for (const b of birds) {
    b.t += dt; const S = b.sp.size, foot = 0.4 * S;
    if (b.state === 'fly') {
      // wander between waypoints on smooth curves; climb with strong beats, glide down with wings held
      if (!b.wp || b.pos.distanceTo(b.wp) < 6) b.wp = new THREE.Vector3(R(-150, 150), R(6, 24), R(-140, 160));
      const want = Math.atan2(b.wp.x - b.pos.x, b.wp.z - b.pos.z);
      let dh = want - b.heading; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      const turn = Math.max(-0.7, Math.min(0.7, dh * 1.2)); b.heading += turn * dt;
      const vy = Math.max(-2.5, Math.min(2.5, (b.wp.y - b.pos.y) * 0.4));
      b.speed += (R(4, 7) - b.speed) * dt * 0.2;
      b.pos.x += Math.sin(b.heading) * b.speed * dt; b.pos.z += Math.cos(b.heading) * b.speed * dt; b.pos.y += vy * dt;
      b.bank += (-turn * 0.9 - b.bank) * Math.min(1, dt * 3); b.pitch += (-vy * 0.12 - b.pitch) * Math.min(1, dt * 2);
      const glide = vy < -0.6 || (Math.sin(t * 0.37 + b.i * 2.1 + b.si) > 0.55 && vy < 0.5);
      b.amp += ((glide ? 0.08 : 0.75) - b.amp) * Math.min(1, dt * 2);
      b.ph += dt * (S > 1.3 ? 5.5 : 8.5) * (glide ? 0.5 : 1);
      b.fold += (0 - b.fold) * Math.min(1, dt * 4); b.fan += (0 - b.fan) * Math.min(1, dt * 3);
      if (b.t > b.tState && PERCH.length) {   // time to rest: pick a free perch not too far
        let best = null, bd = 1e9;
        for (let k = 0; k < 12; k++) { const c = PERCH[Math.floor(Math.random() * PERCH.length)]; if (c.busy) continue;
          if (b.sp.tailType === 'train' && c.kind === 'tree') continue;
          const d = c.p.distanceTo(b.pos); if (d < bd && d > 12) { bd = d; best = c; } }
        if (best) { best.busy = b; b.perch = best; b.state = 'land'; b.t = 0; } else b.tState += 5;
      }
    } else if (b.state === 'land') {
      // approach, slow, flare with wings spread and quick beats, settle
      const tgt = _bv.copy(b.perch.p); tgt.y += foot;
      const d = b.pos.distanceTo(tgt);
      const want = Math.atan2(tgt.x - b.pos.x, tgt.z - b.pos.z);
      let dh = want - b.heading; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      b.heading += Math.max(-1.5, Math.min(1.5, dh * 2.5)) * dt;
      const sp = Math.min(b.speed, 0.6 + d * 0.6); b.speed += (sp - b.speed) * Math.min(1, dt * 3);
      const step = Math.min(d, b.speed * dt * (Math.abs(dh) < 1.2 ? 1 : 0.4));
      b.pos.addScaledVector(tgt.clone().sub(b.pos).normalize(), step);
      b.bank *= 0.9; b.pitch += ((d < 4 ? 0.6 : 0) - b.pitch) * Math.min(1, dt * 3);
      b.amp += ((d < 4 ? 0.9 : 0.3) - b.amp) * Math.min(1, dt * 3); b.ph += dt * (d < 4 ? 12 : 7);
      if (d < 0.08 || b.t > 25) { b.pos.copy(tgt); b.state = 'perch'; b.t = 0; b.tState = R(8, 22); b.speed = 0; }
    } else if (b.state === 'perch') {
      // fold the wings, look about, preen now and then; the peacock sometimes spreads its train
      b.pitch *= 0.9; b.bank *= 0.9; b.amp = 0;
      b.fold += (1 - b.fold) * Math.min(1, dt * 3);
      b.lookT -= dt;
      if (b.lookT <= 0) { const r = Math.random(); b.look = r < 0.15 ? [R(-0.6, 0.6), 0.9] : [R(-1.1, 1.1), R(-0.2, 0.25)]; b.lookT = R(0.6, 2.5); if (Math.random() < 0.1) b.heading += R(-1, 1); }
      if (b.sp.tailType === 'train') b.fan += ((Math.sin(b.t * 0.3) > 0.2 ? 1 : 0) - b.fan) * Math.min(1, dt * 1.2);
      if (b.t > b.tState) { b.state = 'takeoff'; b.t = 0; b.perch.busy = null; b.perch = null; b.look = [0, 0]; b.wp = null; b.tState = R(10, 30); }
    } else if (b.state === 'takeoff') {
      b.fold += (0 - b.fold) * Math.min(1, dt * 6); b.fan += (0 - b.fan) * Math.min(1, dt * 4);
      b.amp = 1.0; b.ph += dt * 13; b.speed += (5 - b.speed) * dt * 1.5;
      b.pos.y += dt * 2.6; b.pos.x += Math.sin(b.heading) * b.speed * dt; b.pos.z += Math.cos(b.heading) * b.speed * dt;
      b.pitch += (-0.35 - b.pitch) * Math.min(1, dt * 3);
      if (b.t > 1.6) { b.state = 'fly'; b.t = 0; }
    }
    b.yaw += (b.look[0] - b.yaw) * Math.min(1, dt * 5); b.dip += (b.look[1] - b.dip) * Math.min(1, dt * 5);
    _be.set(b.pitch, b.heading, b.bank); _bd.position.copy(b.pos); _bd.quaternion.setFromEuler(_be); _bd.scale.setScalar(S);
    _bd.updateMatrix(); b.mesh.setMatrixAt(b.i, _bd.matrix);
    b.anim.setXYZW(b.i, b.ph, b.amp, b.fold, b.fan); b.look.setXY ? 0 : 0; b.mesh.geometry.attributes.aLook.setXY(b.i, b.yaw, b.dip);
  }
  for (const m of new Set(birds.map(b => b.mesh))) { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.aAnim.needsUpdate = true; m.geometry.attributes.aLook.needsUpdate = true; }
}
