p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)

# brackets (斗拱) on every pillar, and lanterns at the veranda corners
rep("""      for (let i = 0; i <= bw; i++) { const x = cx - hw + i * hw * 2 / bw; col(x, cz + hd, y0, y1); col(x, cz - hd, y0, y1); }
      for (let i = 1; i < bd; i++) { const z = cz - hd + i * hd * 2 / bd; col(cx - hw, z, y0, y1); col(cx + hw, z, y0, y1); }""",
"""      const brk = (x, z) => { box(x, y1 - 0.1, z, 0.46, 0.2, 0.46, 3); box(x, y1 - 0.26, z, 0.3, 0.14, 0.3, 3); add(new THREE.CylinderGeometry(0.24, 0.2, 0.08, 10).translate(x, y0 + 0.04, z), 4); };
      for (let i = 0; i <= bw; i++) { const x = cx - hw + i * hw * 2 / bw; col(x, cz + hd, y0, y1); col(x, cz - hd, y0, y1); brk(x, cz + hd); brk(x, cz - hd); }
      for (let i = 1; i < bd; i++) { const z = cz - hd + i * hd * 2 / bd; col(cx - hw, z, y0, y1); col(cx + hw, z, y0, y1); brk(cx - hw, z); brk(cx + hw, z); }
      for (const [lx, lz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) lantern(cx + lx * (hw - 0.05), cz + lz * (hd - 0.05), y1 - 0.75);
      // a lattice frieze under the beam, between the pillars
      for (const sz of [-1, 1]) { const g = new THREE.PlaneGeometry(hw * 2, 0.36); g.translate(cx, y1 - 0.18, cz + sz * (hd + 0.01)); add(g, 9); }
      for (const sx of [-1, 1]) { const g = new THREE.PlaneGeometry(hd * 2, 0.36); g.rotateY(Math.PI / 2); g.translate(cx + sx * (hw + 0.01), y1 - 0.18, cz); add(g, 9); }""")
rep("""    const tree = (x, z, h, r) => { add(new THREE.CylinderGeometry(0.12, 0.2, h, 7, 1, true).translate(x, 0.6 + h / 2, z), 3); for (const [dx, dy, dz, k] of [[0, 0, 0, 0.62], [0.62, -0.3, 0.3, 0.5], [-0.6, -0.25, -0.3, 0.52], [0.1, 0.45, -0.2, 0.46], [-0.3, -0.1, 0.62, 0.44], [0.35, 0.1, -0.6, 0.42], [-0.55, 0.3, 0.3, 0.4]]) add(new THREE.IcosahedronGeometry(r * k, 1).translate(x + dx * r, 0.6 + h + dy * r, z + dz * r), 7); };""",
"""    let tsd = 3; const trn = () => (tsd = (tsd * 16807) % 2147483647) / 2147483647;
    // a flowering tree: a trunk that forks into boughs, each bough crowned with clusters of blossom
    const tree = (x, z, h, r) => {
      add(new THREE.CylinderGeometry(0.1, 0.2, h, 7, 1, true).translate(x, 0.6 + h / 2, z), 3);
      for (let b = 0; b < 5; b++) {
        const a = b / 5 * 6.2832 + trn(), L = r * (0.75 + 0.3 * trn()), tilt = 0.7 + 0.35 * trn();
        const ex = x + Math.cos(a) * Math.sin(tilt) * L, ez = z + Math.sin(a) * Math.sin(tilt) * L, ey = 0.6 + h * 0.8 + Math.cos(tilt) * L;
        const bg = new THREE.CylinderGeometry(0.04, 0.08, L, 5, 1, true); bg.translate(0, L / 2, 0);
        bg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ex - x, ey - (0.6 + h * 0.8), ez - z).normalize()));
        add(bg.translate(x, 0.6 + h * 0.8, z), 3);
        for (let c = 0; c < 4; c++) add(new THREE.IcosahedronGeometry(r * (0.22 + 0.1 * trn()), 1).translate(ex + (trn() - 0.5) * r * 0.55, ey + (trn() - 0.3) * r * 0.35, ez + (trn() - 0.5) * r * 0.55), 7);
      }
      add(new THREE.IcosahedronGeometry(r * 0.36, 1).translate(x, 0.6 + h + r * 0.35, z), 7);
    };
    const lantern = (x, z, y) => { add(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 4, 1, true).translate(x, y + 0.5, z), 3); add(new THREE.SphereGeometry(0.24, 12, 8).scale(1, 1.3, 1).translate(x, y, z), 8); add(new THREE.CylinderGeometry(0.12, 0.2, 0.08, 10).translate(x, y + 0.32, z), 3); add(new THREE.CylinderGeometry(0.2, 0.12, 0.08, 10).translate(x, y - 0.32, z), 3); };""")
# lanterns must be defined before hall() uses them: move them up by declaring hall after; hall is a closure so order of definition only matters at call time - fine.
# a white jade balustrade round the platform of the two-storey hall
rep("""      tree(-8.8, -7.6, 2.4, 1.5); tree(8.8, -7.6, 2.4, 1.5); tree(-8.8, 1.2, 1.8, 1.2); tree(8.8, 1.2, 1.8, 1.2);""",
"""      tree(-8.8, -7.6, 2.4, 1.5); tree(8.8, -7.6, 2.4, 1.5); tree(-8.8, 1.2, 1.8, 1.2); tree(8.8, 1.2, 1.8, 1.2);
      rail(-10.8, 9.8, -2.3, 9.8, 0.6, 6); rail(2.3, 9.8, 10.8, 9.8, 0.6, 6); rail(-10.8, -9.8, 10.8, -9.8, 0.6, 14); rail(-10.8, -9.8, -10.8, 9.8, 0.6, 14); rail(10.8, -9.8, 10.8, 9.8, 0.6, 14);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) lantern(sx * 6.2, 2.8 * (sz > 0 ? 1 : 0) + (sz < 0 ? -7.2 : 0), 7.0);""")
# shader: roof tile rows and golden hips, lanterns, lattice friezes
rep("""          float tiles = pow(abs(sin(vUv.x * 3.1416 * 150.0)), 5.0);
          float eave = 1.0 - smoothstep(0.0, 0.07, vUv.y);
          col = vCol * 0.82 + vec3(0.1) * tiles; a = 0.7 + tiles * 0.08;
          col = mix(col, gold * 1.05, eave); a = mix(a, 0.88, eave);""",
"""          float tiles = pow(abs(sin(vUv.x * 3.1416 * 150.0)), 5.0);
          float rowsT = smoothstep(0.82, 1.0, abs(sin(vUv.y * 3.1416 * 9.0)));
          float eave = 1.0 - smoothstep(0.0, 0.07, vUv.y);
          float cu = fract(vUv.x * 4.0), hip = 1.0 - smoothstep(0.004, 0.012, min(cu, 1.0 - cu));
          col = vCol * (0.84 - 0.08 * rowsT) + vec3(0.12) * tiles; a = 0.7 + tiles * 0.08;
          col = mix(col, gold * 1.05, max(eave, hip)); a = mix(a, 0.88, max(eave, hip));""")
rep("""        else { float bl = pow(0.5 + 0.5 * sin(vWPos.x * 9.0)""",
"""        else if (vPart > 8.5) { float u = abs(fract(vUv.x * 14.0) - 0.5), v = abs(fract(vUv.y * 2.0) - 0.5); float lat = 1.0 - smoothstep(0.08, 0.16, min(u, v)); col = mix(mix(pearl, vCol, 0.3) * 0.9, gold, lat); a = mix(0.45, 0.86, lat); }   // carved friezes
        else if (vPart > 7.5) { col = warmL * 1.25 + vec3(0.1, 0.02, 0.0); a = 0.82; }   // lanterns, lit within
        else { float bl = pow(0.5 + 0.5 * sin(vWPos.x * 9.0)""")
open(p,'w',encoding='utf-8').write(s); print('ok')
