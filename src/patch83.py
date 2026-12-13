p='pure-land/index.html'; s=open(p).read()
a="""      const ridge = new THREE.CylinderGeometry(0.1, 0.1, Math.max(0.5, rl + 0.4), 8, 1, true).rotateZ(Math.PI / 2); if (rot) ridge.rotateY(Math.PI / 2); add(ridge.translate(cx, ry + 0.06, cz), 3);
      for (const sg of [-1, 1]) { const e = Math.max(0.25, rl / 2 + 0.2); const k = new THREE.SphereGeometry(0.2, 10, 8).scale(0.8, 1.3, 0.8); add(k.translate(cx + (rot ? 0 : sg * e), ry + 0.2, cz + (rot ? sg * e : 0)), 3); }"""
b="""      // 正脊: a gilded ridge with a rounded crest; at each end a 鴟吻 whose tail curls up and inward; a flaming pearl at the middle
      const RL = Math.max(0.5, rl + 0.4), place = g => { if (rot) g.rotateY(Math.PI / 2); return g.translate(cx, ry, cz); };
      add(place(new THREE.BoxGeometry(RL, 0.2, 0.15).translate(0, 0.08, 0)), 3);
      add(place(new THREE.CylinderGeometry(0.075, 0.075, RL, 10, 1, false).rotateZ(Math.PI / 2).translate(0, 0.18, 0)), 3);
      add(place(new THREE.BoxGeometry(RL + 0.02, 0.035, 0.19).translate(0, -0.005, 0)), 3);
      for (const sg of [-1, 1]) {
        const e = RL / 2 - 0.05, pts = [];
        for (let k = 0; k <= 14; k++) { const t = k / 14, a = t * 3.4;   // up from the ridge end, over and curling back toward the middle
          pts.push(new THREE.Vector3(sg * (e - 0.06 - Math.sin(a) * 0.17 * (0.4 + 0.6 * t) + 0.12 * (1 - t)), 0.12 + (1 - Math.cos(a)) * 0.24 * (0.5 + 0.5 * t) + t * 0.12, 0)); }
        const cu = new THREE.CatmullRomCurve3(pts), tg = new THREE.TubeGeometry(cu, LOW ? 14 : 28, 1, LOW ? 6 : 10, false);
        { const pa = tg.attributes.position, nr = (LOW ? 6 : 10) + 1, ns = (LOW ? 14 : 28) + 1;
          for (let i = 0; i < pa.count; i++) { const j = Math.floor(i / nr), t = j / (ns - 1), c = cu.getPointAt(t), r = 0.11 * (1 - t * 0.72) * (1 + 0.12 * Math.sin(t * 40));
            pa.setXYZ(i, c.x + (pa.getX(i) - c.x) * r, c.y + (pa.getY(i) - c.y) * r, c.z + (pa.getZ(i) - c.z) * r * 0.75); } tg.computeVertexNormals(); }
        add(place(tg), 3);
        // the fin along its back, and the open jaw biting the ridge
        add(place(new THREE.ConeGeometry(0.05, 0.22, 6).rotateZ(sg * 0.9).translate(sg * (e - 0.17), 0.5, 0)), 3);
        add(place(new THREE.SphereGeometry(0.1, LOW ? 8 : 12, LOW ? 6 : 9).scale(1.2, 0.8, 0.85).translate(sg * (e - 0.02), 0.13, 0)), 3);
      }
      add(place(new THREE.CylinderGeometry(0.1, 0.06, 0.08, LOW ? 8 : 14).translate(0, 0.25, 0)), 3);
      add(place(new THREE.SphereGeometry(0.085, LOW ? 10 : 16, LOW ? 8 : 12).scale(1, 1.15, 1).translate(0, 0.36, 0)), 4);
      add(place(new THREE.ConeGeometry(0.045, 0.14, LOW ? 6 : 10).translate(0, 0.5, 0)), 4);"""
assert s.count(a)==1; s=s.replace(a,b); open(p,'w').write(s)
