p='pure-land/index.html'; s=open(p).read()
a="  if (upper) { const wall = new THREE.CylinderGeometry(upper.w * 1.414, upper.w * 1.414, upper.h, 4, 1, true); wall.rotateY(Math.PI / 4); wall.translate(0, upper.y + upper.h / 2, 0); parts.push(wall); }"
assert s.count(a)==1
b='''  const box = (sx, sy, sz, x, y, z) => { const g = new THREE.BoxGeometry(sx, sy, sz); g.translate(x, y, z); parts.push(g); };
  if (upper) {
    // the upper storey: a gallery (平座) with a low balustrade, then posts and lattice doors (隔扇) on every side, a lintel above
    const W = upper.w, y0 = upper.y, h = upper.h, BAYS = 3;
    for (const [sx, sz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const along = (u, y, t, sw, sh, sd) => sz ? box(sw, sh, sd, u, y, sz * (W + t)) : box(sd, sh, sw, sx * (W + t), y, u);
      // balustrade on the edge of the gallery, a little outside the wall
      along(0, y0 - 0.02, 0.34, 2 * W + 0.8, 0.06, 0.16);                   // the gallery floor's edge
      along(0, y0 + 0.24, 0.36, 2 * W + 0.76, 0.035, 0.05);                 // hand rail
      along(0, y0 + 0.1, 0.36, 2 * W + 0.76, 0.025, 0.035);                 // mid rail
      const nb = 14; for (let k = 0; k <= nb; k++) along(-W - 0.38 + k * (2 * W + 0.76) / nb, y0 + 0.12, 0.36, 0.03, 0.24, 0.03);
      // posts, sill and lintel
      for (let k = 0; k <= BAYS; k++) along(-W + k * 2 * W / BAYS, y0 + h / 2, 0, 0.09, h, 0.09);
      along(0, y0 + 0.03, 0, 2 * W, 0.06, 0.1); along(0, y0 + h - 0.04, 0, 2 * W, 0.08, 0.11); along(0, y0 + h * 0.36, 0, 2 * W, 0.035, 0.06);
      // the lattice of each door: a fine grid of thin bars over the upper part, a plain panel below
      for (let k = 0; k < BAYS; k++) {
        const c = -W + (k + 0.5) * 2 * W / BAYS, bw = 2 * W / BAYS - 0.12, top = y0 + h - 0.1, bot = y0 + h * 0.38, nv = 6, nh = 4;
        for (let i = 1; i < nv; i++) along(c - bw / 2 + i * bw / nv, (top + bot) / 2, 0, 0.018, top - bot, 0.025);
        for (let i = 1; i < nh; i++) along(c, bot + i * (top - bot) / nh, 0, bw, 0.018, 0.025);
        along(c, y0 + h * 0.2, -0.01, bw, h * 0.26, 0.02);                    // the solid panel at the foot
      }
    }
  }
  if (cols) for (const [cx, cz] of cols) {
    // 柱礎: a round stone base carved as a lotus; a band of gold under the capital; a carved brace (雀替) under the beam
    const base = new THREE.LatheGeometry([[0.001, 0], [0.32, 0], [0.33, 0.06], [0.27, 0.1], [0.3, 0.16], [0.22, 0.24], [0.17, 0.27], [0.001, 0.27]].map(([x, y]) => new THREE.Vector2(x, y)), 16);
    base.translate(cx, 0, cz); parts.push(base);
    const band = new THREE.CylinderGeometry(0.155, 0.155, 0.1, 14, 1, true); band.translate(cx, colH - 0.62, cz); parts.push(band);
    const band2 = new THREE.CylinderGeometry(0.165, 0.165, 0.05, 14, 1, true); band2.translate(cx, 0.4, cz); parts.push(band2);
    for (const [ax, az] of [[Math.sign(cx), 0], [0, Math.sign(cz)]]) {
      const br = new THREE.BoxGeometry(ax ? 0.5 : 0.07, 0.14, az ? 0.5 : 0.07); br.translate(cx - ax * 0.3, colH - 0.32, cz - az * 0.3); parts.push(br);
      const br2 = new THREE.BoxGeometry(ax ? 0.3 : 0.06, 0.1, az ? 0.3 : 0.06); br2.translate(cx - ax * 0.2, colH - 0.44, cz - az * 0.2); parts.push(br2);
    }
  }'''
s=s.replace(a,b)
s=s.replace("function hallFrame({ w, colH, eaveY, upper = null }) {","function hallFrame({ w, colH, eaveY, upper = null, cols = null }) {")
s=s.replace("hallFrame({ w: 2, colH: 3.4, upper: { w: 1.62, y: 4.28, h: 0.66 } })","hallFrame({ w: 2, colH: 3.4, upper: { w: 1.62, y: 4.28, h: 0.66 }, cols: [[-2, -2], [-2, 2], [2, -2], [2, 2]] })")
# columns: lathe with slight entasis instead of a plain cylinder
a2="const pillar = new THREE.CylinderGeometry(0.13, 0.15, 3.4, 12); pillar.translate(0, 1.7, 0);"
assert s.count(a2)==1
s=s.replace(a2,"const pillar = new THREE.LatheGeometry([[0.15, 0], [0.152, 0.6], [0.15, 1.5], [0.142, 2.5], [0.13, 3.2], [0.12, 3.4]].map(([x, y]) => new THREE.Vector2(x, y)), 20);   // a slight swell (卷殺) toward the top")
open(p,'w').write(s); print('ok')
