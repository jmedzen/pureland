  // R520. High-craft anatomical & celestial avian sculpture for the six Pure Land species:
  // 白鵠、孔雀、鸚鵡、舍利、迦陵頻伽、共命之鳥 — sleek fusiform torsos, gull-arched 3D airfoil wings,
  // 5-tier staggered peacock ocellus fan, species facial markings, feathered thighs, and anisotropic barb sheen.
  const SPECIES = [
    { name: '白鵠', leg: '#3c3f4e', body: '#fcfdff', head: '#ffffff', wing: '#f7faff', tip: '#e4ecf8', tail: '#fbfdff', beak: '#ff8c1a', neck: 0.62, span: 1.5, size: 1.55, tailType: 'short', irid: 0.08, eye: '#161932' },
    { name: '孔雀', leg: '#b6a48c', body: '#0d5fa4', head: '#1476d0', wing: '#cca668', tip: '#487e60', tail: '#268a50', beak: '#dfd0b4', neck: 0.27, span: 1.05, size: 1.35, tailType: 'train', crest: '#28a4ff', irid: 0.84, eye: '#12182c' },
    { name: '鸚鵡', leg: '#9496a6', body: '#2bb450', head: '#f84328', wing: '#1884dc', tip: '#2042ca', tail: '#f63c30', tailTip: '#1e60de', beak: '#f4eedc', neck: 0.08, span: 0.85, size: 0.85, tailType: 'long', irid: 0.24, eye: '#1a1410', hook: 1 },
    { name: '舍利', leg: '#f6b028', body: '#3d4298', head: '#262b78', wing: '#5258b4', tip: '#ffffff', tail: '#343a8c', beak: '#ff9e1b', neck: 0.08, span: 0.75, size: 0.75, tailType: 'short', crest: '#3c4294', irid: 0.76, eye: '#ffd44e' },
    { name: '迦陵頻伽', leg: '#e6b288', body: '#f6aa3c', head: '#ffe8b8', wing: '#ffc668', tip: '#f46ca2', tail: '#f882c4', tailTip: '#ffe088', beak: '#f5a642', neck: 0.14, span: 1.2, size: 1.15, tailType: 'ribbon', crest: '#f878be', irid: 0.48, eye: '#1a1634' },
    { name: '共命之鳥', leg: '#dfa4b0', body: '#9e76f4', head: '#f8b4e2', head2: '#94ccff', wing: '#c4aaff', tip: '#6e4ec8', tail: '#b492fc', tailTip: '#7ebeff', beak: '#f2b25c', neck: 0.14, span: 1.0, size: 1.0, tailType: 'long', irid: 0.58, eye: '#181634' },
  ];
  const HEAD_PIVOT = [0, 0.1, 0.3];
  function birdGeometry(sp) {
    const parts = [];
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const mixC = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const sh = (i, k) => { const h = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return h - Math.floor(h); };

    // Attributes: aColor, aWing (0 body .. 1 tip), aFeat (across -1..1, along 0..1, kind), aMove (head, tail, leg)
    const add = (g, col, { wing = null, feat = null, head = 0, tail = 0, leg = 0, kind = 0 } = {}) => {
      const n = g.attributes.position.count, pos = g.attributes.position;
      if (!g.index) {
        const ix = n > 65535 ? new Uint32Array(n) : new Uint16Array(n);
        for (let i = 0; i < n; i++) ix[i] = i;
        g.setIndex(new THREE.BufferAttribute(ix, 1));
      }
      const isFn = typeof col === 'function';
      const cc = isFn ? null : (col.isColor ? col : new THREE.Color(col));
      const A = new Float32Array(n * 3), W = new Float32Array(n), F = new Float32Array(n * 3), M = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
        const f = feat ? feat(i, px, py, pz) : [0, 0.5];
        const c = isFn ? col(i, f[0], f[1], px, py, pz) : cc;
        A[i * 3] = c.r; A[i * 3 + 1] = c.g; A[i * 3 + 2] = c.b;
        W[i] = wing ? wing(px, py, pz) : 0;
        F[i * 3] = f[0]; F[i * 3 + 1] = f[1]; F[i * 3 + 2] = kind;
        M[i * 3] = typeof head === 'function' ? head(px, py, pz) : head;
        M[i * 3 + 1] = typeof tail === 'function' ? tail(px, py, pz) : tail;
        M[i * 3 + 2] = leg;
      }
      g.setAttribute('aColor', new THREE.BufferAttribute(A, 3));
      g.setAttribute('aWing', new THREE.BufferAttribute(W, 1));
      g.setAttribute('aFeat', new THREE.BufferAttribute(F, 3));
      g.setAttribute('aMove', new THREE.BufferAttribute(M, 3));
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'aColor', 'aWing', 'aFeat', 'aMove'].includes(k)) g.deleteAttribute(k);
      parts.push(g);
    };

    // 3D cambered airfoil feather blade with central rachis ridge, asymmetric vanes & aerodynamic pitch
    const feather = (root, dir, side, len, w, col, opt = {}, prof = null) => {
      const S = opt.seg ?? (prof ? (LOW ? 7 : 11) : (LOW ? 5 : 8));
      const d = dir.clone().normalize();
      let sd = side.clone().addScaledVector(d, -side.dot(d)).normalize();
      if (sd.lengthSq() < 0.1) sd.set(1, 0, 0);
      let up = new THREE.Vector3().crossVectors(sd, d).normalize();
      if (up.y < 0 && !opt.invertUp) up.negate();
      if (opt.tilt) {
        const ct = Math.cos(opt.tilt), st = Math.sin(opt.tilt);
        const sd2 = sd.clone().multiplyScalar(ct).addScaledVector(up, st).normalize();
        up = new THREE.Vector3().crossVectors(sd2, d).normalize();
        sd = sd2;
      }
      const arch = opt.arch ?? 0.03, drop = opt.drop ?? 0.024, camber = opt.camber ?? 0.2, asym = opt.asym ?? 0, sweep = opt.sweep ?? 0;
      const P = [], FE = [];
      for (let j = 0; j <= S; j++) {
        const v = j / S;
        const env = prof ? prof(v) : Math.sin(Math.PI * Math.min(0.14 + v * 0.92, 1.0)) * Math.sqrt(Math.max(0.02, 1 - Math.pow(Math.max(0, (v - 0.78) / 0.22), 2)));
        const ww = w * env;
        const wL = ww * (1 - 0.22 * asym), wR = ww * (1 + 0.18 * asym);
        const lift = Math.sin(v * Math.PI) * arch * len - drop * v * v * len;
        const ridge = ww * camber * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.88));
        const lat = sweep * v * v * len;
        const c = root.clone().addScaledVector(d, len * v).addScaledVector(up, lift).addScaledVector(sd, lat);
        const pL = c.clone().addScaledVector(sd, -wL).addScaledVector(up, -ridge * 0.35);
        const pM = c.clone().addScaledVector(up, ridge * 0.75);
        const pR = c.clone().addScaledVector(sd, wR).addScaledVector(up, -ridge * 0.35);
        P.push(pL.x, pL.y, pL.z, pM.x, pM.y, pM.z, pR.x, pR.y, pR.z);
        FE.push([-1, v], [0, v], [1, v]);
      }
      const idx = [];
      for (let j = 0; j < S; j++) {
        const a = j * 3, b = a + 3;
        idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      if (opt.nrm) {
        const na = g.attributes.normal, nb = opt.nrm.clone().normalize();
        for (let i = 0; i < na.count; i++) {
          const [u, tv] = FE[i];
          const q = nb.clone().addScaledVector(d, 0.14 * tv).addScaledVector(sd, u * 0.08).normalize();
          na.setXYZ(i, q.x, q.y, q.z);
        }
      }
      const { nrm: _nr, seg: _sg, tilt: _tl, arch: _ar, drop: _dr, camber: _cb, asym: _as, sweep: _sw, invertUp: _iu, ...o2 } = opt;
      add(g, col, { ...o2, feat: i => FE[i] });
    };

    const loftGrid = (rows, closedCol = true) => {
      const R = rows.length, C = rows[0].length, P = [], idx = [];
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) P.push(rows[r][c].x, rows[r][c].y, rows[r][c].z);
      const cols = closedCol ? C : C - 1;
      for (let r = 0; r < R - 1; r++) for (let c = 0; c < cols; c++) {
        const c1 = (c + 1) % C, a = r * C + c, b = r * C + c1, d = (r + 1) * C + c, e = (r + 1) * C + c1;
        idx.push(a, d, b, b, d, e);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };

    // 1. Sleek, streamlined fusiform avian torso (slender flanks, graceful chest keel, tapered rump)
    const bodyCurve = new THREE.CatmullRomCurve3([
      [0.001, -0.48], [0.042, -0.43], [0.084, -0.35], [0.136, -0.22], [0.178, -0.07],
      [0.196, 0.07], [0.184, 0.2], [0.144, 0.315], [0.086, 0.39], [0.001, 0.43]
    ].map(([r, y]) => V3(r, y, 0)), false, 'centripetal');
    const NLat = LOW ? 20 : 36, NA = LOW ? 24 : 44;
    const body = new THREE.LatheGeometry(bodyCurve.getPoints(NLat).map(q => new THREE.Vector2(Math.max(q.x, 0.001), q.y)), NA, 0, Math.PI * 2);
    body.rotateX(Math.PI / 2); body.scale(0.92, 0.88, 1.03); body.translate(0, -0.018, 0);
    {
      const pa = body.attributes.position;
      for (let i = 0; i < pa.count; i++) {
        let x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
        const yr = y + 0.018;
        if (yr > 0) {
          y = -0.018 + yr * (0.78 + 0.14 * sm(0.14, 0.4, z));
          y += 0.01 * sm(-0.08, 0.22, z) * (1 - sm(0.22, 0.38, z)) * Math.exp(-Math.pow((Math.abs(x) - 0.095) / 0.06, 2));
        } else {
          const keel = Math.exp(-Math.pow(x / 0.065, 2)) * sm(-0.22, 0.26, z) * (1 - sm(0.28, 0.43, z));
          y = -0.018 + yr * (1.02 + 0.1 * sm(0.0, 0.32, z)) - 0.014 * keel;
          z += 0.044 * sm(0.0, 0.32, z) * sm(0.0, -0.14, yr);
        }
        y += 0.074 * sm(0.18, 0.43, z) * sm(-0.05, 0.12, yr);
        y += 0.036 * sm(-0.2, -0.49, z);
        x *= 1 - 0.22 * sm(-0.14, -0.49, z) - 0.08 * sm(0.25, 0.43, z) * sm(0.0, 0.12, yr);
        if (sp.head2) x *= 1 + 0.1 * sm(0.14, 0.38, z); // subtle shoulder breadth for twin necks
        pa.setXYZ(i, x, y, z);
      }
      if (sp.tailType === 'train') body.scale(0.86, 0.95, 1.08);
      else if (sp.neck > 0.3) body.scale(0.96, 0.92, 1.06);
      body.computeVertexNormals();
    }
    add(body, sp.body, { kind: 1 });

    // Dense shingled contour & scapular plumage over torso
    {
      const bp = body.attributes.position, bn = body.attributes.normal, NPt = NLat + 1, stA = LOW ? 3 : 2;
      const _p = V3(), _n = V3(), back = V3(0, 0, -1);
      for (let a = 0; a < NA; a += stA) for (let j = 3; j < NPt - 3; j++) {
        if (((a / stA) + j) % 2) continue;
        const vi = a * NPt + j; _p.fromBufferAttribute(bp, vi); _n.fromBufferAttribute(bn, vi).normalize();
        if (_n.y < -0.62 || _p.z > 0.36) continue;
        const t = (j - 3) / (NPt - 6), r = sh(a, j);
        const d = back.clone().addScaledVector(_n, -_n.dot(back)).normalize().addScaledVector(_n, 0.16).normalize();
        const sd = new THREE.Vector3().crossVectors(d, _n).normalize();
        const len = (0.062 + 0.046 * Math.sin(Math.PI * Math.min(1, t * 1.08))) * (0.9 + 0.22 * r);
        const root = _p.clone().addScaledVector(_n, 0.0022).addScaledVector(d, -len * 0.34);
        const tint = mixC(sp.body, r > 0.45 ? '#ffffff' : sp.wing, 0.07 * r);
        feather(root, d, sd, len, len * 0.42, tint, { seg: LOW ? 4 : 6, camber: 0.14, arch: 0.02, kind: 12, nrm: _n.clone() },
          v => Math.sin(Math.PI * Math.min(1, 0.14 + v * 0.92)) * (0.72 + 0.28 * v));
      }
    }

    // Layered breast/shoulder hackle collar plumes on Kalavinka & Jīvaṃjīvaka
    if (sp.tailType === 'ribbon' || sp.head2) {
      const nH = LOW ? 10 : 16;
      const hCol0 = sp.head2 ? '#ffe6b8' : '#fff2c4', hCol1 = sp.head2 ? sp.wing : sp.tail;
      for (let k = 0; k < nH; k++) {
        const ang = (k / (nH - 1) - 0.5) * Math.PI * 1.35;
        const rx = Math.sin(ang) * 0.115, rz = 0.26 + Math.cos(ang) * 0.075, ry = 0.045 - Math.cos(ang) * 0.025;
        const nrm = V3(Math.sin(ang) * 0.7, 0.35, Math.cos(ang) * 0.6).normalize();
        const dir = V3(Math.sin(ang) * 0.38, -0.52, -0.45 - Math.max(0, -Math.cos(ang)) * 0.4).normalize();
        const side = new THREE.Vector3().crossVectors(dir, nrm).normalize();
        feather(V3(rx, ry, rz), dir, side, 0.095, 0.026,
          (_i, _fu, fv) => mixC(hCol0, hCol1, sm(0.2, 0.9, fv)),
          { seg: 5, camber: 0.18, arch: 0.03, kind: 12, nrm });
      }
    }

    // 2. Sculpted necks, almond-proportioned crania, lofted beaks, facial markings & crown crests
    const heads = sp.head2 ? [-0.088, 0.088] : [0];
    if (sp.head2) {
      const colG = new THREE.SphereGeometry(0.118, LOW ? 16 : 24, LOW ? 10 : 16);
      colG.scale(1.12, 0.7, 0.9); colG.translate(0, 0.068, 0.28);
      add(colG, mixC(sp.body, '#ffffff', 0.1), { kind: 1 });
    }
    heads.forEach((hx, hi) => {
      const L = sp.neck, swan = L > 0.3;
      const neckPts = swan
        ? [V3(0, 0.025, 0.29), V3(0, 0.125, 0.415), V3(0, 0.125 + L * 0.37, 0.426), V3(0, 0.14 + L * 0.68, 0.352), V3(0, 0.14 + L * 0.9, 0.318), V3(0, 0.14 + L * 1.0, 0.36 + L * 0.12)]
        : sp.head2
          ? [V3(hx * 0.22, 0.048, 0.275), V3(hx * 0.78, 0.105 + L * 0.42, 0.335 + L * 0.08), V3(hx * 1.04, 0.135 + L * 0.78, 0.348 + L * 0.2), V3(hx * 0.96, 0.148 + L * 1.0, 0.348 + L * 0.32)]
          : [V3(0, 0.046, 0.275), V3(0, 0.108 + L * 0.46, 0.34 + L * 0.06), V3(0, 0.134 + L * 0.78, 0.35 + L * 0.18), V3(0, 0.144 + L * 0.96, 0.346 + L * 0.3)];
      const curve = new THREE.CatmullRomCurve3(neckPts);
      const tSeg = swan ? (LOW ? 22 : 32) : (LOW ? 12 : 18), rSeg = LOW ? 12 : 20;
      const baseR = sp.head2 ? 0.05 : (0.062 - Math.min(L, 0.6) * 0.028);
      const nk = new THREE.TubeGeometry(curve, tSeg, baseR, rSeg, false);
      {
        const pa = nk.attributes.position, nseg = tSeg + 1, ring = rSeg + 1;
        for (let i = 0; i < pa.count; i++) {
          const j = Math.floor(i / ring), t = j / (nseg - 1), c0 = curve.getPointAt(t);
          const flare = (1 - sm(0.0, 0.32, t)) * (sp.head2 ? 0.28 : 0.38);
          const f = (swan ? 1.32 - 0.54 * t : 1.22 - 0.48 * t) + flare;
          pa.setXYZ(i, c0.x + (pa.getX(i) - c0.x) * f, c0.y + (pa.getY(i) - c0.y) * f, c0.z + (pa.getZ(i) - c0.z) * f);
        }
        nk.computeVertexNormals();
      }
      const headCol = sp.head2 && hi ? sp.head2 : sp.head;
      const neckCol = sp.head2 && hi ? mixC(sp.body, sp.head2, 0.65) : (swan ? sp.body : mixC(sp.body, sp.head, 0.55));
      const hw = (x, y, z) => Math.min(1, Math.max(0, (y - 0.075) / (0.06 + L * 0.9)));
      add(nk, neckCol, { head: hw, kind: 1 });

      if (!(LOW && swan)) {
        const np = nk.attributes.position, nn = nk.attributes.normal, rs = rSeg + 1, nseg = tSeg + 1;
        const nc = mixC(neckCol, '#ffffff', 0.05);
        for (let j = 2; j < nseg - 2; j += (LOW ? 2 : 1)) for (let r = 0; r < rs - 1; r += 2) {
          if ((j + r / 2) % 2) continue;
          const vi = j * rs + r, P0 = V3().fromBufferAttribute(np, vi), N0 = V3().fromBufferAttribute(nn, vi).normalize();
          const tg = curve.getTangentAt(j / (nseg - 1)).negate(), d = tg.addScaledVector(N0, -N0.dot(tg)).normalize().addScaledVector(N0, 0.07).normalize();
          const sd = new THREE.Vector3().crossVectors(d, N0).normalize(), len = 0.028 + 0.02 * (1 - j / nseg);
          feather(P0.addScaledVector(N0, 0.0016), d, sd, len, len * 0.44, nc, { seg: 4, camber: 0.12, head: hw, kind: 12, nrm: N0.clone() },
            v => Math.sin(Math.PI * Math.min(1, 0.14 + v * 0.92)));
        }
      }

      // Sleek almond-shaped cranium flowing seamlessly into nape & rostrum
      const top = curve.getPoint(1);
      const hr = swan ? 0.094 : (sp.head2 ? 0.074 : 0.081);
      const HS = swan ? [0.71, 0.77, 1.34] : [0.84, 0.84, 1.22];
      const hd = new THREE.SphereGeometry(hr, LOW ? 22 : 36, LOW ? 16 : 26); hd.scale(HS[0], HS[1], HS[2]);
      {
        const pa = hd.attributes.position;
        for (let i = 0; i < pa.count; i++) {
          let x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
          const zf = Math.min(1, Math.max(0, (z / (hr * HS[2]) - 0.03) / 0.97)), f = zf * zf * (3 - 2 * zf);
          const brow = Math.exp(-Math.pow((z - 0.026) / 0.034, 2)) * sm(0.008, 0.05, y);
          const lore = Math.exp(-Math.pow((z - 0.05) / 0.03, 2)) * Math.exp(-Math.pow((y - 0.006) / 0.026, 2));
          x *= (1 - 0.45 * f) * (1 + 0.05 * brow - 0.08 * lore);
          y = y * (1 - 0.31 * f) - 0.013 * f + 0.008 * brow;
          z += 0.02 * f;
          y *= 1 - 0.12 * Math.min(1, Math.max(0, -y / 0.03)) * Math.min(1, Math.max(0, -z / 0.03));
          pa.setXYZ(i, x, y, z);
        }
        hd.computeVertexNormals();
      }
      const headCx = top.x, headCy = top.y + 0.027, headCz = top.z + 0.038;
      // Swan dark velvety lore triangle painted seamlessly onto the front face of the cranium!
      if (swan) {
        const white = new THREE.Color(headCol), loreDark = new THREE.Color('#1e202b');
        add(hd.translate(headCx, headCy, headCz), (_i, _u, _v, px, py, pz) => {
          const dz = pz - headCz, dy = py - headCy, ax = Math.abs(px - headCx);
          const inLore = sm(0.036, 0.062, dz) * sm(-0.008, 0.008, dy) * (1 - sm(0.026, 0.042, dy)) * (1 - sm(0.038, 0.052, ax));
          return inLore > 0.02 ? white.clone().lerp(loreDark, inLore) : white;
        }, { head: 1, kind: 1 });
      } else {
        hd.translate(headCx, headCy, headCz);
        add(hd, headCol, { head: 1, kind: 1 });
      }

      // Species facial markings:
      // - Parrot: creamy-pearl cheek patch
      // - Peacock: crisp white sub-ocular crescent & supercilium stripe
      // - Śārikā (舍利): golden-amber post-ocular lappet wattle (金黃耳垂肉裾)
      if (sp.hook) {
        for (const s of [-1, 1]) {
          const chk = new THREE.SphereGeometry(0.033, 14, 10);
          chk.scale(0.3, 0.72, 1.06);
          chk.translate(headCx + s * 0.049, headCy - 0.005, headCz + 0.035);
          add(chk, '#fff6eb', { head: 1, kind: 1 });
        }
      } else if (sp.tailType === 'train') {
        for (const s of [-1, 1]) {
          const cres = new THREE.SphereGeometry(0.024, 14, 10);
          cres.scale(0.24, 0.42, 0.95);
          cres.translate(headCx + s * 0.051, headCy + 0.002, headCz + 0.04);
          add(cres, '#f7fbff', { head: 1, kind: 1 });
        }
      } else if (sp.name === '舍利') {
        for (const s of [-1, 1]) {
          const wat = new THREE.SphereGeometry(0.018, 12, 8);
          wat.scale(0.28, 0.65, 1.15);
          wat.translate(headCx + s * 0.052, headCy + 0.006, headCz + 0.012);
          add(wat, '#ffb422', { head: 1, kind: 10 });
        }
      }

      // Lofted anatomical upper maxilla & lower mandible with dark tomia gape shadow
      const bl = sp.hook ? 0.112 : (swan ? 0.192 : (sp.head2 ? 0.106 : 0.122));
      const bw0 = sp.hook ? 0.033 : (swan ? 0.04 : (sp.head2 ? 0.023 : 0.026));
      const bh0 = sp.hook ? 0.039 : (swan ? 0.029 : (sp.head2 ? 0.021 : 0.023));
      const bBaseZ = headCz + (swan ? 0.094 : (sp.head2 ? 0.068 : 0.076)), bBaseY = headCy + (sp.hook ? 0.004 : -0.004);
      const uRows = [], lRows = [], NB = LOW ? 8 : 12, NC = LOW ? 10 : 14;
      for (let i = 0; i <= NB; i++) {
        const t = i / NB;
        const w = swan
          ? bw0 * (1 - 0.12 * t + 0.15 * Math.sin(t * Math.PI * 0.85)) * Math.sqrt(Math.max(0.015, 1 - Math.pow(Math.max(0, (t - 0.75) / 0.25), 2)))
          : bw0 * Math.pow(1 - t * 0.96, sp.hook ? 0.72 : 0.84);
        const h = bh0 * Math.pow(1 - t * 0.95, sp.hook ? 0.62 : 0.8);
        const drop = sp.hook ? -0.064 * Math.pow(t, 2.15) : (swan ? -0.013 * t + 0.004 * Math.sin(t * Math.PI) : -0.016 * t * t);
        const z = bBaseZ + bl * (sp.hook ? t - 0.14 * Math.pow(t, 2.6) : t);
        const yTomia = bBaseY + drop * 0.45 - 0.0025 * Math.sin(t * Math.PI);
        const ring = [];
        for (let c = 0; c < NC; c++) {
          const a = (c / NC) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
          let py = sa > 0 ? yTomia + sa * h * (1 + 0.22 * Math.pow(sa, 2)) : yTomia + sa * h * 0.18;
          if (sp.hook && t > 0.55 && sa < 0) py += drop * 0.55 * ((t - 0.55) / 0.45);
          else py += drop * 0.55;
          const px = headCx + ca * w * (sa > 0 ? 1 - 0.15 * sa : 0.92);
          ring.push(V3(px, py, z));
        }
        uRows.push(ring);
      }
      const upperBill = loftGrid(uRows, true);
      if (swan) {
        const orange = new THREE.Color(sp.beak), dark = new THREE.Color('#1e202b');
        add(upperBill, (_i, _u, _v, _px, py, pz) => {
          const t = (pz - bBaseZ) / bl;
          if (t < 0.25 && py > bBaseY - 0.003) return dark;
          if (t > 0.85) return mixC(orange, dark, sm(0.85, 0.94, t) * 0.88);
          if (py < bBaseY - 0.008) return mixC(orange, dark, 0.45);
          return orange;
        }, { head: 1, kind: 10 });
        // Smooth mute-swan basal tubercle integrated into bill base & forehead
        const kn = new THREE.SphereGeometry(0.024, 16, 12);
        kn.scale(0.86, 0.76, 1.35); kn.translate(headCx, bBaseY + 0.022, bBaseZ + 0.006);
        add(kn, '#1e202b', { head: 1, kind: 10 });
      } else {
        const mainB = new THREE.Color(sp.beak), tipB = mixC(sp.beak, '#3a2218', 0.26);
        add(upperBill, (_i, _u, _v, _px, py, pz) => {
          const t = clamp((pz - bBaseZ) / bl, 0, 1);
          return py < bBaseY - 0.004 ? mixC(mainB, '#2c1c18', 0.35) : mainB.clone().lerp(tipB, sm(0.55, 1.0, t) * 0.6);
        }, { head: 1, kind: 10 });
      }

      const blLow = bl * (sp.hook ? 0.56 : 0.85);
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        const w = bw0 * 0.8 * Math.pow(1 - t * 0.95, 0.8);
        const h = bh0 * (sp.hook ? 0.56 : 0.4) * Math.pow(1 - t * 0.94, 0.76);
        const drop = sp.hook ? -0.017 * t * t : -0.012 * t;
        const z = bBaseZ + blLow * t, yTop = bBaseY - 0.003 + drop;
        const ring = [];
        for (let c = 0; c < 10; c++) {
          const a = (c / 10) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
          ring.push(V3(headCx + ca * w, sa < 0 ? yTop + sa * h : yTop + sa * h * 0.16, z));
        }
        lRows.push(ring);
      }
      add(loftGrid(lRows, true), mixC(sp.beak, '#261c20', sp.hook ? 0.34 : 0.22), { head: 1, kind: 10 });

      // Inset orbital lid ring + glossy jewel iris/cornea eyes
      const eyL = 0.041, eyY = 0.011, ezf = Math.min(1, Math.max(0, (eyL / (hr * HS[2]) - 0.03) / 0.97)), ef = ezf * ezf * (3 - 2 * ezf);
      const eyX = hr * HS[0] * Math.sqrt(Math.max(0.05, 1 - Math.pow(eyY / (hr * HS[1] * (1 - 0.31 * ef)), 2) - Math.pow(eyL / (hr * HS[2]), 2))) * (1 - 0.45 * ef);
      for (const s of [-1, 1]) {
        const ex = headCx + s * (eyX - 0.0015), ey = headCy + eyY, ez = headCz + eyL + 0.019 * ef;
        const eyeSphere = new THREE.SphereGeometry(sp.head2 ? 0.0102 : 0.0112, 18, 14);
        eyeSphere.scale(0.62, 1.0, 1.06); eyeSphere.translate(ex, ey, ez);
        add(eyeSphere, sp.eye, { head: 1, kind: 3 });
        const lid = new THREE.TorusGeometry(sp.head2 ? 0.011 : 0.012, 0.0023, 8, 20);
        lid.rotateY(Math.PI / 2 + s * 0.18); lid.translate(ex - s * 0.0012, ey, ez);
        const lidCol = sp.name === '舍利' ? '#ffb830' : (swan ? '#1e202b' : mixC(headCol, '#241a28', 0.5));
        add(lid, lidCol, { head: 1, kind: 10 });
      }

      // Species-specific sculptural crown crests (羽冠)
      if (sp.tailType === 'train') {
        for (let k = 0; k < 9; k++) {
          const u = (k - 4) / 4, a = u * 0.46, backTilt = -0.18 - Math.abs(u) * 0.08;
          feather(
            V3(headCx + Math.sin(a) * 0.008, headCy + 0.062, headCz + 0.006 - Math.abs(u) * 0.012),
            V3(Math.sin(a) * 0.44, 1, backTilt),
            V3(Math.cos(a), 0, -Math.sin(a)),
            0.15 - Math.abs(u) * 0.018, 0.021,
            (_i, _fu, fv) => fv > 0.66 ? new THREE.Color(sp.crest) : new THREE.Color('#f6edd8'),
            { seg: LOW ? 7 : 10, camber: 0.18, arch: -0.02, drop: 0.0, head: 1, kind: 4 },
            v => v < 0.66 ? 0.09 : 0.09 + 0.91 * Math.sin(Math.PI * ((v - 0.66) / 0.34))
          );
        }
      } else if (sp.tailType === 'ribbon') {
        for (let k = 0; k < 7; k++) {
          const u = (k - 3) / 3, a = u * 0.24, len = 0.165 - Math.abs(u) * 0.03;
          const c0 = new THREE.Color('#ffd87a'), c1 = new THREE.Color(sp.crest);
          feather(
            V3(headCx + u * 0.014, headCy + 0.058 - Math.abs(u) * 0.005, headCz + 0.006 - Math.abs(u) * 0.014),
            V3(Math.sin(a) * 0.26, 0.58 - Math.abs(u) * 0.08, -0.84),
            V3(Math.cos(a), 0, Math.sin(a)),
            len, 0.022,
            (_i, _fu, fv) => c0.clone().lerp(c1, sm(0.2, 0.88, fv)),
            { seg: LOW ? 7 : 10, camber: 0.22, arch: 0.09, head: 1, kind: 4 },
            v => Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.88)) * (0.55 + 0.45 * v)
          );
        }
      } else if (sp.crest || sp.head2) {
        const cnt = sp.head2 ? 5 : 5;
        for (let k = 0; k < cnt; k++) {
          const u = (k / (cnt - 1) - 0.5) * 2;
          const col = sp.crest || (hi ? '#6cbcff' : '#ff94d6');
          feather(
            V3(headCx + u * 0.012, headCy + 0.054, headCz + 0.004),
            V3(u * 0.22, 0.66, -0.76),
            V3(1, 0, 0),
            (sp.head2 ? 0.105 : 0.115) * (1 - Math.abs(u) * 0.16), 0.018, col,
            { seg: 6, camber: 0.2, arch: 0.07, head: 1, kind: 4 }
          );
        }
      }
    });

    // 3. Gull-arched 3D airfoil wings + 4 tiers of shingled flight & covert plumage
    const S = sp.span, wrist = 0.12 + (S - 0.12) * 0.5;
    const wingW = x => Math.min(1, Math.max(0, (Math.abs(x) - 0.095) / (S - 0.095)));
    const gullY = ax => 0.058 + 0.028 * Math.sin(clamp((ax - 0.08) / Math.max(0.1, wrist * 1.35), 0, 1) * Math.PI);
    const blunt = v => (0.56 + 0.44 * Math.sin(Math.PI * Math.min(1, 0.1 + v * 0.62))) * Math.sqrt(Math.max(0.025, 1 - Math.pow(Math.max(0, (v - 0.74) / 0.26), 2)));

    for (const s of [-1, 1]) {
      const opt = { wing: x => wingW(x) };

      // 3D cambered gull-wing arm & leading-edge propatagium loft
      {
        const NU = LOW ? 9 : 15, NV = LOW ? 10 : 16, armRows = [];
        const xEnd = wrist + (S - wrist) * 0.42;
        for (let i = 0; i <= NU; i++) {
          const u = i / NU, ax = 0.072 + u * (xEnd - 0.072), x = s * ax;
          const zLead = 0.165 + 0.055 * Math.sin(u * Math.PI * 0.76) - 0.095 * u * u;
          const zTrail = -0.052 + 0.032 * u + 0.042 * u * u;
          const chord = Math.max(0.035, zLead - zTrail);
          const thick = (0.034 * (1 - 0.68 * u) + 0.008) * Math.sqrt(Math.min(1, (1 - u) * 3.5 + 0.18));
          const yBase = gullY(ax);
          const ring = [];
          for (let j = 0; j < NV; j++) {
            const a = (j / NV) * Math.PI * 2;
            const c = 0.5 * (1 + Math.cos(a));
            const z = zTrail + chord * c;
            const camberY = 0.014 * Math.sin(c * Math.PI) * (1 - 0.45 * u);
            const halfT = thick * Math.sin(Math.PI * Math.pow(c, 0.62));
            const y = yBase + camberY + (Math.sin(a) >= 0 ? halfT : -halfT * 0.6);
            ring.push(V3(x, y, z));
          }
          armRows.push(ring);
        }
        const armGeo = loftGrid(armRows, true);
        if (s < 0) {
          const ix = armGeo.index.array;
          for (let i = 0; i < ix.length; i += 3) { const tmp = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = tmp; }
          armGeo.computeVertexNormals();
        }
        add(armGeo, sp.wing, { ...opt, kind: 6 });
      }

      // Secondaries & inner arched tertials along forearm
      const ns = LOW ? 12 : 20;
      for (let k = 0; k < ns; k++) {
        const u = k / (ns - 1), ax = 0.105 + u * (wrist - 0.1), x = s * ax;
        const tertialLift = (1 - sm(0.0, 0.34, u)) * (sp.neck > 0.3 ? 0.072 : 0.026);
        const secCol = sp.name === '舍利' && u > 0.45 && u < 0.82
          ? mixC(sp.wing, '#ffffff', 0.82)
          : mixC(sp.wing, sp.tip, 0.22 + 0.18 * u);
        feather(
          V3(x, gullY(ax) + tertialLift * 0.25 - 0.0015 * (k % 2), 0.118 - u * 0.034),
          V3(s * (0.05 + 0.11 * u), tertialLift * 0.38, -1),
          V3(1, 0, 0),
          S * 0.345 * (0.94 + 0.08 * Math.sin(u * 3.1)) + tertialLift * 0.5,
          0.058 * S, secCol,
          { ...opt, tilt: s * 0.15, asym: s * 0.45, camber: 0.22, arch: 0.038 + tertialLift * 0.38, kind: 5 },
          blunt
        );
      }

      // Primaries fanning from carpometacarpus out to gracefully swept wingtip
      const np = LOW ? 10 : 14;
      for (let k = 0; k < np; k++) {
        const u = k / (np - 1), a = 0.19 + u * 0.82;
        const ax = wrist + u * (S - wrist) * 0.4;
        const root = V3(s * ax, gullY(ax) - 0.0015 * (k % 2), 0.088 - u * 0.032);
        const cRoot = mixC(sp.wing, sp.tip, 0.36 + 0.26 * u), cTip = new THREE.Color(sp.tip);
        feather(
          root,
          V3(s * Math.sin(a), -0.02 * u, -Math.cos(a)),
          V3(Math.cos(a * 0.35), 0, s * Math.sin(a * 0.35)),
          S * (0.35 + 0.155 * Math.sin(Math.PI * Math.min(1, 0.22 + u * 0.72))),
          (0.068 - 0.017 * u) * S,
          (_i, _fu, fv) => cRoot.clone().lerp(cTip, sm(0.22, 0.92, fv)),
          { ...opt, tilt: s * 0.2, asym: s * 0.85, camber: 0.24, arch: 0.044, sweep: -s * 0.024 * u, kind: 5 },
          blunt
        );
      }

      // Greater upper wing coverts (大覆羽)
      const ngc = LOW ? 10 : 18;
      for (let k = 0; k < ngc; k++) {
        const u = k / (ngc - 1), ax = 0.105 + u * (wrist + (S - wrist) * 0.28 - 0.105), x = s * ax;
        const a = 0.08 + 0.54 * Math.max(0, u - 0.52) / 0.48;
        const covCol = sp.hook ? mixC('#34c256', sp.wing, sm(0.2, 0.85, u)) : mixC(sp.body, sp.wing, 0.72);
        feather(
          V3(x, gullY(ax) + 0.014, 0.14 - u * 0.044),
          V3(s * Math.sin(a), -0.03, -Math.cos(a)),
          V3(1, 0, 0),
          S * (0.178 - 0.025 * u), 0.052 * S, covCol,
          { ...opt, seg: LOW ? 5 : 8, tilt: s * 0.14, camber: 0.2, arch: 0.035, kind: 6 },
          blunt
        );
      }

      // Median coverts (中覆羽) + Alula (小翼羽) + Underwing coverts (翼下覆羽)
      const nmc = LOW ? 7 : 13;
      for (let k = 0; k < nmc; k++) {
        const u = k / (nmc - 1), ax = 0.098 + u * (wrist + (S - wrist) * 0.16 - 0.098), x = s * ax;
        const a = 0.06 + 0.4 * Math.max(0, u - 0.55) / 0.45;
        const mCol = sp.hook ? mixC('#40cc5c', '#ffd24a', u * 0.45) : mixC(sp.body, sp.wing, 0.42);
        feather(
          V3(x, gullY(ax) + 0.022, 0.164 - u * 0.04),
          V3(s * Math.sin(a), -0.04, -Math.cos(a)),
          V3(1, 0, 0),
          S * 0.116, 0.046 * S, mCol,
          { ...opt, seg: LOW ? 4 : 6, tilt: s * 0.12, camber: 0.18, arch: 0.03, kind: 6 },
          blunt
        );
      }
      for (let k = 0; k < 3; k++) {
        const u = k / 2, a = 0.42 + u * 0.22, ax = wrist + u * 0.04 * S;
        feather(
          V3(s * ax, gullY(ax) + 0.01, 0.135 - u * 0.015),
          V3(s * Math.sin(a), -0.02, -Math.cos(a)),
          V3(1, 0, 0),
          S * (0.11 + 0.03 * u), 0.026 * S, mixC(sp.wing, sp.tip, 0.55),
          { ...opt, seg: 5, tilt: s * 0.18, asym: s * 0.7, kind: 6 }, blunt
        );
      }
      const nuc = LOW ? 6 : 11, underCol = mixC(sp.wing, '#fffaf0', 0.38);
      for (let k = 0; k < nuc; k++) {
        const u = k / (nuc - 1), ax = 0.11 + u * (wrist + (S - wrist) * 0.22 - 0.11), x = s * ax;
        const a = 0.08 + 0.45 * Math.max(0, u - 0.5) / 0.5;
        feather(
          V3(x, gullY(ax) - 0.013, 0.132 - u * 0.038),
          V3(s * Math.sin(a), 0.01, -Math.cos(a)),
          V3(1, 0, 0),
          S * 0.155, 0.052 * S, underCol,
          { ...opt, seg: LOW ? 4 : 6, tilt: -s * 0.1, camber: -0.14, arch: -0.015, invertUp: true, kind: 6 },
          blunt
        );
      }
    }

    // 4. Layered upper/undertail coverts + graduated rectrices, 5-tier staggered peacock train & Kalavinka streamers
    for (let k = 0; k < 7; k++) {
      const u = (k - 3) / 3, a = u * 0.36;
      feather(
        V3(u * 0.034, 0.034 - Math.abs(u) * 0.006, -0.34),
        V3(Math.sin(a) * 0.6, -0.08, -Math.cos(a)),
        V3(Math.cos(a), 0, Math.sin(a)),
        0.16 * (1 - Math.abs(u) * 0.2), 0.03, mixC(sp.body, sp.tail, 0.45),
        { seg: 5, camber: 0.18, tail: 0.5, kind: 7 }
      );
    }
    for (let k = 0; k < 5; k++) {
      const u = (k - 2) / 2, a = u * 0.28;
      feather(
        V3(u * 0.028, -0.014, -0.34),
        V3(Math.sin(a) * 0.5, 0.04, -Math.cos(a)),
        V3(Math.cos(a), 0, Math.sin(a)),
        0.14 * (1 - Math.abs(u) * 0.18), 0.026, mixC(sp.body, '#fff8ee', 0.28),
        { seg: 4, camber: -0.12, invertUp: true, tail: 0.45, kind: 7 }
      );
    }

    if (sp.tailType === 'short' || sp.tailType === 'long') {
      const n = 12, len = sp.tailType === 'long' ? 0.9 : 0.35;
      const c0 = new THREE.Color(sp.tail), c1 = new THREE.Color(sp.tailTip || sp.tail);
      for (let k = 0; k < n; k++) {
        const u = k / (n - 1) - 0.5, au = Math.abs(u) * 2;
        const a = u * (sp.tailType === 'long' ? 0.38 : 0.92);
        const grad = sp.tailType === 'long' ? (1 - 0.48 * Math.pow(au, 1.35)) : (1 - 0.24 * au * au);
        feather(
          V3(u * 0.05, 0.024 - au * 0.01, -0.39),
          V3(Math.sin(a), -0.045 - au * 0.015, -Math.cos(a)),
          V3(Math.cos(a), 0, Math.sin(a)),
          len * grad, sp.tailType === 'long' ? 0.042 : 0.038,
          (_i, _fu, fv) => c0.clone().lerp(c1, sm(0.25, 0.92, fv)),
          { seg: sp.tailType === 'long' ? (LOW ? 7 : 11) : (LOW ? 5 : 8), tilt: -Math.sign(u) * 0.14, camber: 0.2, arch: 0.03, tail: 1, kind: 7 },
          blunt
        );
      }
    }

    if (sp.tailType === 'train') {
      // Structural rectrix support fan behind the peacock train
      for (let k = 0; k < 10; k++) {
        const u = k / 9 - 0.5, a = u * 0.85;
        feather(V3(u * 0.048, 0.008, -0.4), V3(Math.sin(a), -0.06, -Math.cos(a)), V3(Math.cos(a), 0, Math.sin(a)),
          0.44 * (1 - Math.abs(u) * 0.3), 0.042, '#48584c', { seg: 5, tail: 0.55, kind: 7 }, blunt);
      }
      // 5 concentric staggered tiers with arch:0 & drop:0 so EVERY inner ring of ocelli stands cleanly in front of outer rings!
      const trainProf = v => 0.16 + 0.84 * Math.pow(Math.sin(Math.PI * Math.min(v, 1.0) * 0.5), 2.3) * Math.sqrt(Math.max(0.04, 1 - Math.pow(Math.max(0, (v - 0.82) / 0.18), 2)));
      const tiers = LOW
        ? [[26, 1.0, 0.0, 0], [22, 0.8, 0.024, 1], [18, 0.61, 0.048, 0], [13, 0.43, 0.072, 1]]
        : [[36, 1.0, 0.0, 0], [31, 0.83, 0.022, 1], [26, 0.67, 0.044, 0], [21, 0.52, 0.066, 1], [15, 0.38, 0.088, 0]];
      for (const [n, lf, yo, odd] of tiers) for (let k = 0; k < n; k++) {
        const u = (k + (odd ? 0.5 : 0)) / (n - 1 + (odd ? 1 : 0));
        const a = (u - 0.5) * 1.16;
        const len = lf * (1.26 + 0.28 * Math.cos((u - 0.5) * 2.9));
        feather(V3(0, 0.02 + yo, -0.4), V3(Math.sin(a), -0.028, -Math.cos(a)), V3(Math.cos(a), 0, Math.sin(a)),
          len, 0.086 * (0.78 + 0.22 * lf), sp.tail,
          { seg: LOW ? 7 : 10, camber: 0.12, arch: 0.0, drop: 0.0, tail: 1, kind: 8 }, trainProf);
      }
    }

    if (sp.tailType === 'ribbon') {
      const cBase = new THREE.Color('#ffca68'), cMid = new THREE.Color(sp.tail), cTip = new THREE.Color(sp.tailTip || '#ffe8a4');
      for (let k = 0; k < 10; k++) {
        const u = k / 9 - 0.5, au = Math.abs(u) * 2, a = u * 0.68;
        feather(
          V3(u * 0.046, 0.022 - au * 0.008, -0.39),
          V3(Math.sin(a), -0.04, -Math.cos(a)),
          V3(Math.cos(a), 0, Math.sin(a)),
          0.48 * (1 - 0.35 * au), 0.042,
          (_i, _fu, fv) => cBase.clone().lerp(cMid, sm(0.15, 0.85, fv)),
          { seg: LOW ? 5 : 8, tilt: -Math.sign(u) * 0.14, camber: 0.2, tail: 1, kind: 7 }, blunt
        );
      }
      const streamers = [[-1, 1.56, 0.048, 0.046], [1, 1.56, 0.048, 0.046], [-1, 1.08, 0.108, 0.036], [1, 1.08, 0.108, 0.036]];
      for (const [sx, sLen, x0, w0] of streamers) {
        const NS = LOW ? 16 : 24, P = [], FE = [], idx = [];
        for (let j = 0; j <= NS; j++) {
          const v = j / NS;
          const ww = w0 * (0.52 + 0.36 * Math.sin(v * Math.PI * 0.82) + 0.38 * Math.exp(-Math.pow((v - 0.88) / 0.085, 2))) * Math.sqrt(Math.max(0.02, 1 - Math.pow(Math.max(0, (v - 0.94) / 0.06), 2)));
          const cx = sx * (x0 + 0.088 * Math.sin(v * Math.PI * 1.35) + 0.042 * v);
          const cy = 0.018 - 0.05 * v + 0.034 * Math.sin(v * Math.PI * 1.6);
          const cz = -0.4 - sLen * v;
          const ridge = ww * 0.22, bank = sx * 0.22 * Math.sin(v * Math.PI), cb = Math.cos(bank), sb = Math.sin(bank);
          P.push(cx - ww * cb, cy - ww * sb - ridge * 0.3, cz, cx, cy + ridge * 0.7, cz, cx + ww * cb, cy + ww * sb - ridge * 0.3, cz);
          FE.push([-1, v], [0, v], [1, v]);
        }
        for (let j = 0; j < NS; j++) {
          const a = j * 3, b = a + 3;
          idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.setIndex(idx); g.computeVertexNormals();
        add(g, (i) => {
          const v = FE[i][1];
          return v < 0.55 ? cBase.clone().lerp(cMid, v / 0.55) : cMid.clone().lerp(cTip, (v - 0.55) / 0.45);
        }, { tail: 1, kind: 9, feat: i => FE[i] });
      }
    }

    // 5. Feathered crural thighs (脛羽) + scuted tarsi, articulated toes & curved talons
    const LC = sp.leg || '#e0b090', clawCol = mixC(LC, '#1c1820', 0.58);
    const seg = (a, b, r0, r1, col, radSeg = 10) => {
      const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), radSeg, 3);
      g.translate(0, d.length() / 2, 0);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()));
      g.translate(a.x, a.y, a.z);
      add(g, col, { leg: 1, kind: 11 });
    };
    const ball = (c, r, col) => {
      const g = new THREE.SphereGeometry(r, 10, 8);
      g.translate(c.x, c.y, c.z);
      add(g, col, { leg: 1, kind: 11 });
    };
    for (const s of [-1, 1]) {
      const hip = V3(s * 0.055, -0.092, 0.045), knee = V3(s * 0.062, -0.195, 0.062), ankle = V3(s * 0.066, -0.372, 0.035);
      const thighLen = knee.clone().sub(hip).length();
      const thigh = new THREE.CylinderGeometry(0.018, 0.043, thighLen, LOW ? 10 : 14, 4);
      thigh.translate(0, thighLen / 2, 0);
      thigh.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), knee.clone().sub(hip).normalize()));
      thigh.translate(hip.x, hip.y, hip.z);
      add(thigh, mixC(sp.body, '#fff8f0', 0.14), { leg: 1, kind: 1 });

      seg(knee, ankle, 0.015, 0.0105, LC, 10);
      ball(knee, 0.017, LC);
      ball(ankle, 0.013, LC);

      const toes = sp.neck > 0.3 ? [-0.54, 0, 0.54] : [-0.43, 0, 0.43];
      const tips = [];
      for (const a of toes) {
        const sa = Math.sin(a), ca = Math.cos(a);
        const mid = ankle.clone().add(V3(sa * 0.044 + s * 0.003, -0.0085, ca * 0.044));
        const tip = ankle.clone().add(V3(sa * 0.086 + s * 0.003, -0.0125, ca * 0.086));
        const claw = tip.clone().add(V3(sa * 0.018, -0.0055, ca * 0.018));
        seg(ankle, mid, 0.0082, 0.0066, LC, 8);
        seg(mid, tip, 0.0066, 0.004, LC, 8);
        seg(tip, claw, 0.0038, 0.001, clawCol, 7);
        ball(mid, 0.0068, LC);
        ball(tip, 0.0042, LC);
        tips.push(tip);
      }
      const hMid = ankle.clone().add(V3(s * 0.005, -0.009, -0.044));
      const hClaw = hMid.clone().add(V3(s * 0.002, -0.005, -0.016));
      seg(ankle, hMid, 0.0072, 0.0038, LC, 8);
      seg(hMid, hClaw, 0.0036, 0.001, clawCol, 7);

      if (sp.neck > 0.3) {
        const g = new THREE.BufferGeometry(), A = ankle.clone().add(V3(0, -0.01, 0.01)), P = [];
        for (let k = 0; k < 2; k++) P.push(...A.toArray(), ...tips[k].clone().add(V3(0, 0.0018, 0)).toArray(), ...tips[k + 1].clone().add(V3(0, 0.0018, 0)).toArray());
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.computeVertexNormals();
        add(g, mixC(LC, '#141620', 0.24), { leg: 1, kind: 11 });
      }
    }
    const merged = mergeGeometries(parts);
    for (const p of parts) p.dispose();
    return typeof buffers406 !== 'undefined' ? buffers406.pack(merged) : merged;
  }

  const birdMatFor = (sp) => new THREE.ShaderMaterial({
    uniforms: { ...shared, uSpan: { value: sp.span }, uIrid: { value: sp.irid }, uBar: { value: sp.tailType === 'train' ? 1 : 0 } },
    vertexShader: /* glsl */`
      uniform float uTime; uniform float uSpan;
      attribute vec3 aColor; attribute float aWing; attribute vec3 aFeat; attribute vec3 aMove;
      attribute vec4 aAnim; attribute vec2 aLook;
      varying vec3 vN; varying vec3 vViewDir; varying float vDepth; varying vec3 vCol; varying vec3 vFeat; varying float vWing; varying vec3 vLoc; varying float vFold;
      vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
      void main(){
        vec3 pos = position, nrm = normal;
        float fold = aAnim.z, fan = aAnim.w;
        if (aWing > 0.0) {
          float s = sign(pos.x), ax = abs(pos.x);
          float uu = clamp((ax - 0.085) / max(uSpan - 0.085, 0.1), 0.0, 1.0);
          float cc = clamp((0.18 - pos.z) / max(uSpan * 0.5, 0.1), 0.0, 1.32);
          float fz = 0.21 - uu * 0.3 - cc * (0.22 + 0.24 * uu);
          float fy = 0.098 + uu * 0.022 - cc * 0.182 * (1.0 - uu * 0.72);
          float rz = 0.192 * sqrt(max(0.0, 1.0 - pow((fz - 0.03) / 0.48, 2.0)));
          float ry = fy > -0.02 ? rz * 0.76 : rz * 0.96;
          float layerOff = aFeat.z > 5.5 ? 0.014 : 0.004;
          float ex = max(rz * sqrt(max(0.05, 1.0 - pow((fy + 0.018) / max(ry, 0.01), 2.0))), 0.018) + 0.015 + uu * 0.008 + layerOff;
          vec3 fp = vec3(s * ex, fy, fz);
          nrm = normalize(mix(nrm, normalize(vec3(s * 0.88, 0.44 + 0.1 * cc, 0.06 - 0.12 * uu)), fold));
          pos = mix(pos, fp, fold);

          // Smooth dual-joint avian wingbeat with elastic wrist lag
          float amp = aAnim.y * (1.0 - fold), ph = aAnim.x;
          float a1 = amp * sin(ph) + 0.1 * (1.0 - fold);
          float a2 = amp * 0.68 * sin(ph - 0.75);
          float wr = 0.12 + (uSpan - 0.12) * 0.5;
          float curX = abs(pos.x);
          float handBlend = (1.0 - smoothstep(0.45, 0.75, fold)) * smoothstep(wr - 0.06, wr + 0.08, curX);
          vec2 q = vec2(curX - 0.1, pos.y - 0.062);
          vec2 qArm = rot(q, a1);
          vec2 w0 = rot(vec2(wr - 0.1, 0.0), a1);
          vec2 qHand = w0 + rot(q - vec2(wr - 0.1, 0.0), a1 + a2);
          q = mix(qArm, qHand, handBlend);
          pos.x = s * (q.x + 0.1); pos.y = q.y + 0.062;
          pos.z += 0.045 * amp * cos(ph) * uu * uu;
          float nAng = (a1 + a2 * handBlend) * s;
          nrm.xy = rot(nrm.xy, nAng);
        }
        if (aMove.x > 0.0) {
          vec3 pv = vec3(${HEAD_PIVOT.join(', ')});
          vec3 r = pos - pv;
          r.yz = rot(r.yz, aLook.y * aMove.x); r.xz = rot(r.xz, -aLook.x * aMove.x);
          nrm.yz = rot(nrm.yz, aLook.y * aMove.x); nrm.xz = rot(nrm.xz, -aLook.x * aMove.x);
          pos = pv + r;
        }
        if (aMove.y > 0.0) {
          vec3 r = pos - vec3(0.0, 0.02, -0.4);
          float along = length(r.xz);
          if (aFeat.z > 7.5 && aFeat.z < 8.5) {
            float a0 = atan(r.x, -r.z);
            vec3 d0 = vec3(sin(a0), 0.0, -cos(a0)), s0 = vec3(cos(a0), 0.0, sin(a0));
            float al = dot(r, d0), la = dot(r, s0), yo = r.y + 0.028 * al;
            float A = a0 * mix(1.0, 2.65, fan), tl = 0.3;
            vec3 D = vec3(sin(A), cos(A) * cos(tl), -cos(A) * sin(tl)), S = vec3(cos(A), -sin(A) * cos(tl), sin(A) * sin(tl)), Nf = vec3(0.0, sin(tl), cos(tl));
            vec3 rf = al * D + la * S + (yo + 0.002 * al) * Nf;
            float w = smoothstep(0.0, 1.0, fan) * aMove.y;
            r = mix(r, rf, w);
            float nd = dot(nrm, d0), ns = dot(nrm, s0), ny = nrm.y;
            nrm = normalize(mix(nrm, nd * D + ns * S + ny * Nf, w));
          } else {
            r.x *= 1.0 + fan * 0.85 * aMove.y;
            r.yz = rot(r.yz, fan * 1.35 * aMove.y * smoothstep(0.0, 0.25, along));
          }
          float wave = sin(uTime * 2.35 - along * 4.8 + aAnim.x * 0.12) * 0.048 * along * (aFeat.z > 8.5 ? 2.1 : 0.32);
          r.y += wave * aMove.y;
          if (aFeat.z > 8.5) r.x += cos(uTime * 1.85 - along * 3.9) * 0.028 * along * sign(position.x);
          pos = vec3(0.0, 0.02, -0.4) + r;
        }
        if (aMove.z > 0.0) {
          pos.y = mix(-0.145, pos.y, fold);
          pos.z = mix(pos.z - 0.12 * max(0.0, -position.y - 0.12), pos.z, fold);
        }
        vCol = aColor; vFeat = aFeat; vWing = aWing; vLoc = position; vFold = aWing > 0.0 ? fold : 0.0;
        vec4 wp = modelMatrix * instanceMatrix * vec4(pos, 1.0);
        vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * nrm);
        vViewDir = normalize(cameraPosition - wp.xyz);
        vec4 mv = viewMatrix * wp; vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar; uniform float uIrid; uniform float uBar;
      varying vec3 vN; varying vec3 vViewDir; varying float vDepth; varying vec3 vCol; varying vec3 vFeat; varying float vWing; varying vec3 vLoc; varying float vFold;
      void main(){
        float kind = vFeat.z, u = vFeat.x, al = vFeat.y;
        vec3 v = normalize(vViewDir), n = normalize(vN);
        if (!gl_FrontFacing && kind < 11.5) n = -n;
        vec3 base = vCol;
        float a = 0.96;
        float au = abs(u);

        // Flight feathers, coverts, crests & tail rectrices: raised ivory-gold rachis + antialiased herringbone barbs
        if ((kind > 3.5 && kind < 9.5)) {
          float fw = clamp(fwidth(u) * 1.4, 0.008, 0.25);
          float shaft = 1.0 - smoothstep(0.028, 0.075 + fw * 0.5, au);
          float shaftGroove = smoothstep(0.05, 0.11, au) * (1.0 - smoothstep(0.11, 0.2, au));
          float barbFreq = kind > 7.5 ? 82.0 : 128.0;
          float barbFade = 1.0 - smoothstep(0.015, 0.09, fwidth(al));
          float barb = sin(al * barbFreq - au * 26.0) * 0.5 + 0.5;
          base *= 0.9 + 0.11 * (1.0 - au * 0.75) - 0.075 * shaftGroove - 0.08 * (1.0 - smoothstep(0.0, 0.22, al));
          base *= 1.0 + (barb - 0.5) * 0.09 * barbFade * smoothstep(0.07, 0.2, au);
          vec3 quillCol = mix(base, vec3(1.0, 0.97, 0.88), 0.58);
          base = mix(base, quillCol, shaft * 0.72 * (1.0 - smoothstep(0.86, 1.0, al)));
          a = 0.97 - 0.28 * smoothstep(0.84, 1.0, au) * smoothstep(0.25, 1.0, al);
        }

        // Kalavinka celestial ribbon streamers: golden rachis filigree + lotus-pearl tip ocellus
        if (kind > 8.5 && kind < 9.5) {
          float filigree = exp(-au * au * 45.0) * 0.45 + 0.18 * pow(0.5 + 0.5 * cos(al * 52.0 - au * 10.0), 4.0);
          base += vec3(1.0, 0.86, 0.52) * filigree * (0.4 + 0.6 * al);
          vec2 tipUv = vec2(u * 1.15, (al - 0.89) * 11.0);
          float tr = length(tipUv);
          float pearl = smoothstep(0.88, 0.2, tr);
          vec3 lotusGem = mix(vec3(1.0, 0.58, 0.8), vec3(1.0, 0.94, 0.72), smoothstep(0.65, 0.15, tr));
          base = mix(base, lotusGem * 1.12, pearl * 0.8);
          a = mix(0.94 - 0.22 * smoothstep(0.78, 1.0, au), 0.98, pearl);
        }

        // Fine scalloped contour plumage across torso, neck & cranium
        if (kind > 0.5 && kind < 1.5) {
          vec2 q = vec2(atan(vLoc.x, vLoc.y + 0.02) * 9.0, vLoc.z * 48.0);
          q.x += floor(q.y) * 0.5;
          vec2 f = fract(q) - vec2(0.5, 0.0);
          float dd = length(vec2(f.x * 1.18, f.y - 0.08));
          float sc = smoothstep(0.56, 0.12, dd), edge = smoothstep(0.4, 0.5, dd) * smoothstep(0.62, 0.5, dd);
          float pole = smoothstep(0.025, 0.11, length(vLoc.xy - vec2(0.0, -0.02))) * (1.0 - smoothstep(0.11, 0.19, vLoc.y));
          float microFade = 1.0 - smoothstep(0.18, 0.75, fwidth(q.y));
          base *= 1.0 - pole * microFade * (0.075 - 0.095 * sc);
          base = mix(base, mix(base, vec3(1.0, 0.98, 0.94), 0.5), edge * 0.11 * pole * microFade);
          float ang = atan(vLoc.x, vLoc.y + 0.02);
          float barb = sin(ang * 108.0 + vLoc.z * 28.0 + sin(vLoc.z * 72.0 + ang * 7.0));
          base *= 1.0 + 0.026 * barb * pole * microFade;
          a = 0.99;
        }

        // Counter-shading & Peacock iridescent cobalt-emerald breast/mantle scale feathers
        if ((kind > 0.5 && kind < 1.5) || kind > 11.5) {
          float under = (1.0 - smoothstep(-0.13, 0.08, vLoc.y)) * step(vLoc.y, 0.45);
          if (uBar > 0.5) {
            float lumBase = dot(base, vec3(0.3, 0.59, 0.11));
            if (lumBase < 0.78) {
              float bk = smoothstep(-0.01, 0.08, vLoc.y) * smoothstep(0.25, 0.07, vLoc.z) * step(vLoc.y, 0.48);
              vec2 sq = vec2(vLoc.x * 38.0, vLoc.z * 34.0); sq.x += floor(sq.y) * 0.5;
              vec2 sf = fract(sq) - vec2(0.5, 0.0); float sdd = length(vec2(sf.x * 1.1, (sf.y - 0.1) * 1.28));
              float mFade = 1.0 - smoothstep(0.2, 0.85, fwidth(sq.y));
              vec3 bronze = mix(vec3(0.08, 0.52, 0.36), vec3(0.76, 0.66, 0.24), smoothstep(0.14, 0.44, sdd));
              bronze = mix(bronze, vec3(0.04, 0.22, 0.26), smoothstep(0.43, 0.52, sdd) * 0.7);
              // Crisp royal-cobalt breast/neck feather scallops with emerald-turquoise rim glint
              float fr0 = pow(1.0 - abs(dot(n, v)), 1.5);
              vec3 cobalt = mix(vec3(0.02, 0.16, 0.74), vec3(0.04, 0.62, 0.68), fr0 * 0.85);
              cobalt = mix(cobalt, vec3(0.02, 0.48, 0.54), smoothstep(0.34, 0.48, sdd) * (1.0 - smoothstep(0.48, 0.56, sdd)) * mFade * 0.8);
              cobalt *= 1.0 - 0.18 * smoothstep(0.44, 0.54, sdd) * mFade;
              base = mix(mix(base, cobalt, 0.76), bronze, bk * 0.92);
              base *= 1.0 - 0.18 * smoothstep(0.02, -0.14, vLoc.y) * step(vLoc.y, 0.1);
            }
          } else {
            base = mix(base * (0.92 + 0.08 * smoothstep(-0.02, 0.2, vLoc.y)), mix(base, vec3(1.0, 0.975, 0.93), 0.3 * (1.0 - 0.55 * uIrid)), under * 0.75);
          }
        }

        // Wing coverts: shingled feather scallops & peacock buff-umber barring
        if (kind > 5.5 && kind < 6.5) {
          vec2 q = vec2(abs(vLoc.x) * 28.0, (0.2 - vLoc.z) * 24.0);
          q.x += floor(q.y) * 0.5;
          vec2 f = fract(q) - vec2(0.5, 0.0);
          float dd = length(vec2(f.x * 1.1, (f.y - 0.05) * 1.25));
          float mFade = 1.0 - smoothstep(0.2, 0.8, fwidth(q.y));
          float edge = smoothstep(0.38, 0.5, dd) * smoothstep(0.6, 0.5, dd);
          base *= 0.93 + 0.08 * smoothstep(0.5, 0.1, dd) * mFade;
          base = mix(base, base * 0.76, edge * 0.44 * mFade);
          base = mix(base, vec3(1.0, 0.98, 0.95), smoothstep(0.43, 0.5, dd) * smoothstep(0.56, 0.5, dd) * 0.2 * mFade);
          float bar = smoothstep(0.34, 0.56, abs(fract(q.y + f.x * 0.28) - 0.5) * 2.0);
          base = mix(base, base * vec3(0.44, 0.35, 0.28), uBar * bar * 0.7);
          a = 0.98;
        }

        if (kind > 4.5 && kind < 6.5) base *= 1.0 - 0.09 * vFold;

        // Layered contour & scapular feathers: root overlap AO, barb sheen & scalloped rim
        if (kind > 11.5) {
          float barbFade = 1.0 - smoothstep(0.03, 0.15, fwidth(al));
          base *= 0.94 + 0.07 * smoothstep(0.0, 0.65, al) + 0.035 * (1.0 - au);
          base = mix(base, vec3(1.0, 0.985, 0.95), smoothstep(0.68, 1.0, al) * 0.14);
          base *= 1.0 - 0.09 * (1.0 - smoothstep(0.0, 0.34, al));
          base *= 1.0 + 0.038 * sin(u * 22.0 + al * 34.0) * barbFade;
          float rim = max(smoothstep(0.62, 0.88, au) * smoothstep(0.3, 0.72, al), smoothstep(0.76, 0.95, al));
          base *= 1.0 - 0.075 * rim * (1.0 - smoothstep(0.92, 1.0, max(au, al)));
          base = mix(base, vec3(1.0, 0.985, 0.95), 0.14 * smoothstep(0.92, 1.0, max(au, al)));
          a = 0.98 - 0.34 * smoothstep(0.84, 1.0, au) * smoothstep(0.55, 1.0, al);
        }

        // Peacock train ocellus: heart-notched deep sapphire core, turquoise halo, burnished copper-gold & emerald corona
        if (kind > 7.5 && kind < 8.5) {
          vec2 e = vec2(u * 1.05, (al - 0.855) * 10.8);
          vec2 eh = vec2(e.x, e.y + 0.09 * exp(-e.x * e.x * 18.0) * step(e.y, 0.06));
          float r = length(eh);
          vec3 pupil = vec3(0.012, 0.035, 0.3);
          vec3 cyanRing = vec3(0.02, 0.58, 0.9);
          vec3 goldRing = vec3(0.96, 0.64, 0.14);
          vec3 bronzeOuter = vec3(0.52, 0.44, 0.14);
          vec3 greenRing = vec3(0.08, 0.66, 0.34);
          vec3 ocellus = mix(pupil, cyanRing, smoothstep(0.21, 0.3, r));
          ocellus = mix(ocellus, goldRing, smoothstep(0.39, 0.48, r));
          ocellus = mix(ocellus, bronzeOuter, smoothstep(0.58, 0.65, r));
          ocellus = mix(ocellus, greenRing, smoothstep(0.68, 0.76, r));
          ocellus = mix(ocellus, base, smoothstep(0.86, 0.96, r));
          float barb = 0.76 + 0.24 * sin(u * 38.0 + al * 10.0);
          vec3 vane = base * barb * mix(vec3(0.72, 0.84, 0.42), vec3(1.0, 0.95, 0.78), smoothstep(0.25, 0.86, al));
          base = mix(vane, ocellus, smoothstep(0.97, 0.8, r));
          a = mix(0.92 - 0.48 * smoothstep(0.5, 1.0, au), 0.99, smoothstep(0.94, 0.76, r));
        }

        // Pure Land dual-hemisphere lighting + anisotropic feather barbule sheen + backlit vane translucency
        vec3 L = normalize(vec3(0.18, 0.82, -0.48));
        vec3 H = normalize(L + v);
        float ndl = dot(n, L);
        float wrap = clamp((ndl + 0.45) / 1.45, 0.0, 1.0);
        float skyUp = 0.5 + 0.5 * n.y;
        float groundBounce = max(-n.y, 0.0);
        vec3 col = base * (0.4 + 0.64 * wrap);
        col += base * vec3(0.82, 0.92, 1.12) * skyUp * 0.24;
        col += mix(base, vec3(1.0, 0.84, 0.52), 0.35) * groundBounce * 0.34;

        // Anisotropic Kajiya-Kay barbule sheen
        vec3 upRef = abs(n.y) < 0.94 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
        vec3 tangA = normalize(cross(upRef, n));
        vec3 tangB = cross(n, tangA);
        float barbAng = (kind > 3.5 && kind < 9.5) ? sign(u + 0.0001) * 0.58 : 0.32;
        vec3 barbT = normalize(tangA * cos(barbAng) + tangB * sin(barbAng));
        float th = dot(barbT, H);
        float sinTH = sqrt(max(0.0, 1.0 - th * th));
        float aniso = pow(sinTH, 24.0) * max(0.0, ndl + 0.25);
        if (kind < 2.5 || (kind > 3.5 && kind < 9.5) || kind > 11.5) {
          col += mix(base, vec3(1.0, 0.97, 0.9), 0.55) * aniso * 0.25;
        }

        // Warm subsurface light transmitted through backlit wings, crests & tail plumes
        float backLit = pow(max(dot(-v, L), 0.0), 2.4) * (0.45 + 0.55 * (1.0 - abs(dot(n, v))));
        float thinness = kind > 3.5 && kind < 9.5 ? (0.45 + 0.55 * max(au, al)) : (kind > 11.5 ? 0.28 : 0.1);
        col += mix(base, vec3(1.0, 0.92, 0.74), 0.35) * backLit * thinness * 0.72;

        // Structural iridescence (preserve crispness on white facial markings & peacock ocelli)
        float fr = 1.0 - abs(dot(n, v));
        float lum0 = dot(base, vec3(0.3, 0.59, 0.11));
        {
          const mat3 toY = mat3(0.299, 0.596, 0.211, 0.587, -0.274, -0.523, 0.114, -0.322, 0.312);
          const mat3 toR = mat3(1.0, 1.0, 1.0, 0.956, -0.272, -1.106, 0.621, -0.647, 1.703);
          vec3 yiq = toY * col;
          float ha = (fr - 0.34) * 1.6 + 0.22 * sin(vLoc.z * 9.0 + vLoc.x * 7.0);
          float c = cos(ha), s2 = sin(ha);
          yiq.yz = vec2(c * yiq.y - s2 * yiq.z, s2 * yiq.y + c * yiq.z) * (1.0 + 0.34 * fr);
          float iriMask = uIrid * (1.0 - smoothstep(0.78, 0.94, lum0)) * (kind > 7.5 && kind < 8.5 ? 0.22 : (uBar > 0.5 && kind < 2.0 ? 0.35 : 0.82));
          col = mix(col, max(toR * yiq, vec3(0.0)) * (1.0 + 0.22 * fr), iriMask);
        }

        // White plumage pearlescent sky-shade & warm sunlit satin
        {
          float wh = smoothstep(0.78, 0.95, lum0);
          col = mix(col, mix(col * vec3(0.82, 0.88, 0.98), col * vec3(1.02, 0.99, 0.95), wrap), wh * 0.85);
        }

        col += mix(base, vec3(1.0, 0.98, 0.92), 0.45) * pow(fr, 2.8) * 0.28;

        // Cornea-layered jewel eye
        if (kind > 2.5 && kind < 3.5) {
          float fe = abs(dot(n, v));
          vec3 iris = mix(base * 1.6 + vec3(0.06, 0.04, 0.02), base * 0.14, smoothstep(0.45, 0.86, fe));
          vec3 rf = reflect(-v, n);
          vec3 L2 = normalize(vec3(-0.35, 0.55, 0.65));
          col = iris * (0.45 + 0.7 * wrap);
          col += vec3(0.62, 0.8, 1.05) * 0.26 * smoothstep(-0.1, 0.65, rf.y);
          col += vec3(1.0, 0.99, 0.95) * (pow(max(dot(rf, L), 0.0), 72.0) * 2.6 + pow(max(dot(rf, L2), 0.0), 110.0) * 0.85);
          a = 1.0;
        }
        // Keratin bill & orbital ring
        if (kind > 9.5 && kind < 10.5) {
          vec3 rf = reflect(-v, n);
          col = base * (0.48 + 0.58 * wrap) + base * vec3(0.86, 0.92, 1.08) * 0.16 + mix(base, vec3(1.0, 0.88, 0.7), 0.3) * 0.24 * pow(fr, 2.0);
          col += vec3(1.0, 0.98, 0.93) * pow(max(dot(rf, L), 0.0), 46.0) * 0.62;
          a = 1.0;
        }
        // Scuted tarsi, phalanges & talons
        if (kind > 10.5 && kind < 11.5) {
          float scFade = 1.0 - smoothstep(0.3, 1.2, fwidth(vLoc.y * 260.0));
          float sc = 1.0 - 0.13 * scFade * smoothstep(0.2, 0.8, abs(sin(vLoc.y * 260.0 + vLoc.x * 42.0)));
          vec3 rf = reflect(-v, n);
          col = base * sc * (0.48 + 0.58 * wrap) + base * vec3(0.85, 0.92, 1.1) * 0.18;
          col += vec3(1.0, 0.97, 0.92) * pow(max(dot(rf, L), 0.0), 32.0) * 0.4;
          a = 1.0;
        }

        col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, vDepth));
        gl_FragColor = vec4(max(col, vec3(0.0)), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, side: THREE.DoubleSide, depthWrite: true,
  });
