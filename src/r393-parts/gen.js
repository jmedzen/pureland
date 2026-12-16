  // 寶樹 (無量壽經): 或有金樹銀葉華果，或有銀樹金葉華果，或琉璃樹頗梨為葉華果亦然…行行相值，莖莖相望，枝枝相準，葉葉相向。
  // Each tree is shaped like the clipped trees people love in a fine garden: a clean crystal stem and a crown held to one clear form,
  // a vase, an upright egg or a jewel-drop, full above and gathered in below onto strong limbs, its leaves set close like a well-kept hedge.
  const TRUNK_JEWELS = [
    { name: '綠琉璃', c: '#27d49c' }, { name: '黃琉璃', c: '#ffbe2e' }, { name: '赤琉璃', c: '#ff5470' },
    { name: '碧琉璃', c: '#3a86ff' }, { name: '紫琉璃', c: '#b46cff' }, { name: '青琉璃', c: '#2fd0f0' },
  ];
  const LEAF_KINDS = [{ name: '黃金', c: '#ffcf45', g: '#fff3c0' }, { name: '白銀', c: '#e4ecfb', g: '#b8d4ff' }, { name: '七寶琉璃', c: null, g: '#ffffff' }];
  const RAINBOW = ['#ff6c8c', '#ffae42', '#ffe25c', '#43e0a0', '#4aa8ff', '#b88cff'];
  // crowns, as a profile turned round the stem: [radius, height] from the underside's centre to the top, in units of the tree's size.
  // Every crown is full above and gathered in below, so it rests on the strong limbs that rise out of the trunk and nothing hangs loose.
  const SHAPES = {
    vase:  { name: '寶瓶', pads: [{ prof: [[0, 2.02], [0.55, 1.97], [0.98, 2.2], [1.32, 2.7], [1.52, 3.3], [1.54, 3.82], [1.3, 4.3], [0.8, 4.62], [0, 4.74]] }] },
    egg:   { name: '寶卵', pads: [{ prof: [[0, 1.96], [0.6, 1.99], [1.04, 2.25], [1.3, 2.8], [1.38, 3.4], [1.26, 4.0], [0.92, 4.5], [0.42, 4.8], [0, 4.86]] }] },
    jewel: { name: '寶珠', pads: [{ prof: [[0, 2.0], [0.6, 2.02], [1.1, 2.34], [1.38, 2.9], [1.36, 3.45], [1.08, 4.05], [0.64, 4.6], [0.22, 5.06], [0, 5.2]] }] },
  };
  const SHAPE_ORDER = ['vase', 'egg', 'jewel'];
  window.__TREEKIT = { TRUNK_JEWELS, LEAF_KINDS, RAINBOW, SHAPES };
  const jewelNodes = [], finials = [], padList = [];
  // points spread evenly over a turned surface (by area), each with its outward normal and the way up along the surface
  function shell(prof, s, base, n, phase, az0 = 0, az1 = Math.PI * 2, inset = 0) {
    const L = [0]; for (let i = 1; i < prof.length; i++) { const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]; L.push(L[i - 1] + Math.hypot(r1 - r0, y1 - y0) * (r0 + r1) / 2); }
    const tot = L[L.length - 1], out = [];
    for (let k = 0; k < n; k++) {
      const w = (k + 0.5) / n * tot; let i = 1; while (i < prof.length - 1 && L[i] < w) i++;
      const t = (w - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
      const [r0, y0] = prof[i - 1], [r1, y1] = prof[i];
      const r = r0 + (r1 - r0) * t, y = y0 + (y1 - y0) * t;
      const az = az0 + ((k * 0.618034 + phase) % 1) * (az1 - az0);
      const tx = r1 - r0, ty = y1 - y0, tl = Math.hypot(tx, ty) || 1;   // the way along the profile, toward the top
      const nr = ty / tl, ny = -tx / tl;                                  // outward: the profile turned a quarter
      const ca = Math.cos(az), sa = Math.sin(az);
      const nrm = v(nr * ca, ny, nr * sa).normalize();
      const p = v(base.x + r * s * ca, y * s, base.z + r * s * sa).addScaledVector(nrm, -inset * s);
      out.push({ p, n: nrm, t: v(tx / tl * ca, ty / tl, tx / tl * sa), h: (y - prof[0][1]) / (prof[prof.length - 1][1] - prof[0][1]) });
    }
    return out;
  }
  trees.forEach(tr => {
    const s = tr.s;
    const ti = tr.bodhi ? 4 : (tr.j + 2 * (tr.row % 7) + tr.side) % 6;
    let lk = tr.bodhi ? 2 : (tr.j + tr.row + tr.side) % 3;
    if (ti === 1 && lk === 0) lk = 1;   // gold leaves on a yellow stem would lose each other
    tr.trunkC = TRUNK_JEWELS[ti]; tr.leafK = lk;
    const shp = tr.bodhi ? 'vase' : SHAPE_ORDER[(tr.j + tr.row) % 3], S = SHAPES[shp];
    tr.shape = shp;
    tr.combo = tr.trunkC.name + '為本，' + LEAF_KINDS[lk].name + '為葉，' + S.name + '之形';
    tr.tip0 = tips.length;
    const rot0 = tr.j * 0.37 + tr.side * 0.52 + tr.row * 0.19;
    // a massive crystal trunk on a broad stepped foot; it narrows a little as it rises to the fork
    const r0 = 0.38 * s, base = v(tr.x, 0, tr.z), Hf = 1.42 * s;
    segs.push({ a: base, d: UP.clone(), r: r0, len: Hf * 0.5, depth: 0, tr }, { a: v(tr.x, Hf * 0.5, tr.z), d: UP.clone(), r: r0 * 0.8, len: Hf * 0.5, depth: 0, half: 1, tr });
    tr.tA = base.clone(); tr.tMid = v(tr.x, Hf * 0.5, tr.z); tr.tEnd = v(tr.x, Hf, tr.z); tr.tR = r0;
    // at the fork a great cut jewel, and out of it five strong limbs climb into the crown and hold it up, with the leader in the middle
    const fork = v(tr.x, Hf, tr.z), rF = r0 * 0.62;
    jewelNodes.push({ p: fork.clone().add(v(0, 0.05 * s, 0)), r: rF * 1.55, tr });
    const limb = (d, len, r) => segs.push({ a: fork.clone(), d, r, len: len * 0.5, depth: 1, tr }, { a: fork.clone().addScaledVector(d, len * 0.5), d, r: r * 0.775, len: len * 0.5, depth: 1, half: 1, tr });
    for (let k = 0; k < 5; k++) { const az = rot0 + k / 5 * Math.PI * 2, el = 0.86; limb(v(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)), 1.5 * s, rF * 0.7); }
    limb(UP.clone(), 1.9 * s, rF * 0.78);
    const lvlN = tr.lvl === 0 ? 1 : tr.lvl === 1 ? 0.45 : 0.22;
    const cardLen = (tr.lvl === 0 ? 0.4 : tr.lvl === 1 ? 0.7 : 1.0) * s * (LOW && tr.lvl === 0 ? 1.18 : 1);
    let ci = 0;
    S.pads.forEach((pad, pi) => {
      const prof = pad.prof, yb = prof[0][1], yt = prof[prof.length - 1][1];
      let Rm = 0, Ym = yb; for (const [r, y] of prof) if (r > Rm) { Rm = r; Ym = y; }
      // area of the pad's surface, to set its leaves as close as a clipped hedge
      let A = 0; for (let i = 1; i < prof.length; i++) { const [a0, b0] = prof[i - 1], [a1, b1] = prof[i]; A += Math.PI * (a0 + a1) * Math.hypot(a1 - a0, b1 - b0); }
      A *= s * s;
      const nOut = Math.max(10, Math.round(A / (cardLen * cardLen * 0.3) * lvlN));
      const nIn = tr.lvl === 0 ? Math.round(nOut * 0.32) : 0;
      // the crown is gathered into sectors (each its own little light inside); a small topknot is one
      const NS = 6;
      for (let q6 = 0; q6 < NS; q6++) {
        const a0 = rot0 + q6 / NS * Math.PI * 2, a1 = rot0 + (q6 + 1) / NS * Math.PI * 2;
        const sp = shell(prof, s, base, Math.round(nOut / NS), q6 * 0.37 + pi * 0.21, a0, a1, 0).map(o => (o.inner = 0, o))
          .concat(shell(prof, s, base, Math.round(nIn / NS), q6 * 0.53 + 0.1, a0, a1, 0.22).map(o => (o.inner = 1, o)));
        const c = new THREE.Vector3(); sp.forEach(o => c.add(o.p)); c.divideScalar(Math.max(1, sp.length));
        const G = { c: c.clone().lerp(v(tr.x, (yb + yt) / 2 * s, tr.z), 0.45), n: sp.length, pts: [], tree: tr, slot: q6, sp, pad: pi, cardLen, gid: gid };
        let r = 0; for (const o of sp) r = Math.max(r, o.p.distanceTo(G.c)); G.r = Math.max(0.6 * s, r * 0.8);
        groups.push(G);
        if (q6 === 0) padList.push({ tr, shp, pi, y0: yb * s, y1: yt * s });
        // twig ends: where wheels hang and birds alight, spread over the upper part of the crown
        const nT = tr.lvl === 0 ? 3 : 1;
        const nO = Math.max(1, Math.round(nOut / NS)); for (let k = 0; k < nT; k++) { const o = sp[Math.floor((k + 0.5) / nT * nO * 0.45 + nO * 0.5) % nO]; if (o) tips.push({ p: o.p.clone().addScaledVector(o.n, 0.12 * s), d: o.n.clone(), tree: tr, g: gid, slot: G.slot }); }
        gid++; ci++;
      }
    });
    // a clear crystal point crowns the jewel-drop
    if (shp === 'jewel') { const yt = S.pads[0].prof.slice(-1)[0][1]; finials.push({ p: v(tr.x, (yt - 0.08) * s, tr.z), r: 0.15 * s, h: 0.6 * s, tr }); }
    tr.tip1 = tips.length;
    // the crown as a whole: centre, reach and height (the nets, the water and the canopy of light are hung by these)
    let Rx = 0, y0 = 1e9, y1 = -1e9; S.pads.forEach(pd => pd.prof.forEach(([r, y]) => { Rx = Math.max(Rx, r); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }));
    tr.c = v(tr.x, (y0 + y1) / 2 * s, tr.z); tr.rad = Rx * s + 0.35 * s; tr.cy = tr.c.y;
    tr.netSy = Math.min(1.1, ((y1 - y0) / 2 * s + 0.35 * s) / tr.rad); tr.netDy = 0;
    { const pr = S.pads[0].prof; let Rm = 0, Ym = 0; for (const [r, y] of pr) if (r > Rm) { Rm = r; Ym = y; }
      let yu = pr[0][1]; for (let i = 1; i < pr.length; i++) if (pr[i][0] >= 0.55 * Rm) { const t = (0.55 * Rm - pr[i - 1][0]) / Math.max(1e-6, pr[i][0] - pr[i - 1][0]); yu = pr[i - 1][1] + (pr[i][1] - pr[i - 1][1]) * t; break; }
      if (yu * s - 0.3 * s >= 2.4) { tr.hangY = yu * s - 0.3 * s; tr.hangR = 0.55 * Rm * s; }
      else { tr.hangY = Math.max(2.3, Ym * s - 0.3 * s); tr.hangR = Rm * s * 1.04; } }
    tr.perch = tips.slice(tr.tip0, tr.tip1).sort((a, b) => b.p.y - a.p.y).slice(0, 3).map(tp => tp.p.clone().add(new THREE.Vector3(0, 0.1, 0)));
  });
