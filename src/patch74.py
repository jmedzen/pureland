import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80])
    s = s.replace(a, b)

# species leg colours (real birds' legs, softly luminous)
for name, col in [("'白鵠'", '#4c4c5c'), ("'孔雀'", '#bfae98'), ("'鸚鵡'", '#a7a6b4'), ("'舍利'", '#ffbe3a'), ("'迦陵頻伽'", '#f2c6a2'), ("'共命之鳥'", '#eab4bc')]:
    a = "{ name: " + name + ","
    rep(a, "{ name: " + name + ", leg: '" + col + "',")

# head: an egg that narrows forward into the beak, with a brow, not a ball
rep("""      const hd = new THREE.SphereGeometry(0.1, 16, 12); hd.scale(0.9, 0.88, 1.15); hd.translate(top.x, top.y + 0.03, top.z + 0.04);""",
"""      const hd = new THREE.SphereGeometry(0.1, 22, 16); hd.scale(0.9, 0.88, 1.15);
      { const pa = hd.attributes.position; for (let i = 0; i < pa.count; i++) { let x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
          const zf = Math.min(1, Math.max(0, (z / 0.115 - 0.05) / 0.95)), f = zf * zf * (3 - 2 * zf);
          x *= 1 - 0.42 * f; y = y * (1 - 0.3 * f) - 0.014 * f + 0.008 * Math.exp(-Math.pow((z - 0.02) / 0.04, 2)) * Math.max(0, y / 0.088); z += 0.018 * f;
          if (y < 0 && z < 0) y *= 0.9;   // the nape flows into the neck
          pa.setXYZ(i, x, y, z); } hd.computeVertexNormals(); }
      hd.translate(top.x, top.y + 0.03, top.z + 0.04);""")

# beak: an upper and a lower mandible, flatter and wider at the base; the swan's black knob
rep("""      const bk = new THREE.ConeGeometry(0.035, bl, 10); bk.rotateX(Math.PI / 2 + (sp.hook ? 0.5 : 0.08)); bk.translate(top.x, top.y + 0.01, top.z + 0.15 + bl * 0.4);
      add(bk, sp.beak, { head: 1, kind: 2 });""",
"""      const swan = L > 0.3;
      const bk = new THREE.ConeGeometry(sp.hook ? 0.036 : 0.032, bl, 16, 3); bk.scale(swan ? 1.35 : 1.05, sp.hook ? 1.0 : 0.62, 1);
      if (sp.hook) { const pa = bk.attributes.position; for (let i = 0; i < pa.count; i++) { const t = (pa.getY(i) / bl + 0.5); pa.setZ(i, pa.getZ(i) - 0.05 * t * t); } bk.computeVertexNormals(); }   // the parrot's hook curls down
      bk.rotateX(Math.PI / 2 + (sp.hook ? 0.35 : 0.1)); bk.translate(top.x, top.y + 0.012, top.z + 0.15 + bl * 0.4);
      add(bk, sp.beak, { head: 1, kind: 10 });
      const lw = new THREE.ConeGeometry(sp.hook ? 0.026 : 0.022, bl * (sp.hook ? 0.55 : 0.82), 12, 2); lw.scale(swan ? 1.3 : 1.0, 0.5, 1);
      lw.rotateX(Math.PI / 2 + (sp.hook ? -0.1 : 0.2)); lw.translate(top.x, top.y - 0.008, top.z + 0.15 + bl * (sp.hook ? 0.18 : 0.3));
      add(lw, mixC(sp.beak, '#3a2a2a', 0.12), { head: 1, kind: 10 });
      if (swan) { const kn = new THREE.SphereGeometry(0.03, 14, 10); kn.scale(0.9, 0.75, 1.1); kn.translate(top.x, top.y + 0.03, top.z + 0.15); add(kn, '#26262e', { head: 1, kind: 10 }); }""")

# eyes: a smaller glossy jewel set in a soft ring of the head's own colour
rep("""const ey = new THREE.SphereGeometry(0.014, 10, 8); ey.translate(top.x + s * 0.075, top.y + 0.055, top.z + 0.08);""",
    """const ey = new THREE.SphereGeometry(0.0115, 14, 10); ey.scale(0.7, 1, 1); ey.translate(top.x + s * 0.066, top.y + 0.05, top.z + 0.085);""")
rep("""const rg = new THREE.TorusGeometry(0.017, 0.004, 4, 14); rg.rotateY(Math.PI / 2); rg.translate(top.x + s * 0.071, top.y + 0.055, top.z + 0.08); add(rg, mixC(sp.head, '#ffffff', 0.6), { head: 1, kind: 2 }); }""",
    """const rg = new THREE.TorusGeometry(0.0135, 0.0028, 6, 18); rg.rotateY(Math.PI / 2); rg.translate(top.x + s * 0.064, top.y + 0.05, top.z + 0.085); add(rg, mixC(sp.head, '#2a2030', 0.35), { head: 1, kind: 10 }); }""")

# legs: a tapering scaled shank at a slight slant, a joint, real toes with a hind toe; the swan's webbed feet
rep("""    for (const s of [-1, 1]) {
      const lg = new THREE.CylinderGeometry(0.012, 0.014, 0.26, 5); lg.translate(s * 0.06, -0.26, 0.04); add(lg, '#c89a5a', { leg: 1, kind: 2 });
      for (const a of [-0.5, 0, 0.5]) { const t = new THREE.CylinderGeometry(0.008, 0.008, 0.08, 4); t.rotateX(Math.PI / 2); t.rotateY(a); t.translate(s * 0.06 + Math.sin(a) * 0.035, -0.385, 0.04 + Math.cos(a) * 0.035); add(t, '#c89a5a', { leg: 1, kind: 2 }); }
    }""",
"""    const LC = sp.leg || '#e0b090';
    const seg = (a, b, r0, r1, col) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), 9, 4); g.translate(0, d.length() / 2, 0);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize())); g.translate(a.x, a.y, a.z); add(g, col, { leg: 1, kind: 11 }); };
    const ball = (c, r, col) => { const g = new THREE.SphereGeometry(r, 10, 8); g.translate(c.x, c.y, c.z); add(g, col, { leg: 1, kind: 11 }); };
    for (const s of [-1, 1]) {
      const knee = V3(s * 0.062, -0.15, 0.07), ankle = V3(s * 0.066, -0.372, 0.035);
      seg(knee, ankle, 0.017, 0.011, LC); ball(knee, 0.019, LC); ball(ankle, 0.0135, LC);
      const toes = sp.neck > 0.3 ? [-0.55, 0, 0.55] : [-0.42, 0, 0.42];
      const tips = [];
      for (const a of toes) { const mid = ankle.clone().add(V3(Math.sin(a) * 0.045 + s * 0.004, -0.009, Math.cos(a) * 0.045)), tip = ankle.clone().add(V3(Math.sin(a) * 0.088, -0.013, Math.cos(a) * 0.088));
        seg(ankle, mid, 0.0085, 0.007, LC); seg(mid, tip, 0.007, 0.0022, LC); ball(mid, 0.0072, LC); tips.push(tip); }
      seg(ankle, ankle.clone().add(V3(s * 0.006, -0.01, -0.05)), 0.0075, 0.0022, LC);   // the hind toe
      if (sp.neck > 0.3) {   // the swan's webbed feet
        const g = new THREE.BufferGeometry(), A = ankle.clone().add(V3(0, -0.01, 0.01)), P = [];
        for (let k = 0; k < 2; k++) P.push(...A.toArray(), ...tips[k].clone().add(V3(0, 0.002, 0)).toArray(), ...tips[k + 1].clone().add(V3(0, 0.002, 0)).toArray());
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); add(g, mixC(LC, '#000000', 0.2), { leg: 1, kind: 11 });
      }
    }""")

# shading: glossy beak with a paler cutting edge and tip; legs with fine scutes and a soft sheen; eye with a deep iris
rep("""        if (kind > 2.5 && kind < 3.5) { col = base * 0.5 + vec3(1.0) * pow(max(dot(reflect(-v, n), L), 0.0), 30.0) * 2.0; a = 1.0; }""",
"""        if (kind > 2.5 && kind < 3.5) {   // the eye: a deep glossy jewel, the iris lit from within, the sky and the sun in it
          float fe = abs(dot(n, v));
          col = base * (0.25 + 0.55 * smoothstep(0.2, 0.9, fe) * (1.0 - smoothstep(0.92, 1.0, fe) * 0.6));
          vec3 rf = reflect(-v, n);
          col += vec3(0.65, 0.78, 1.0) * 0.22 * smoothstep(-0.1, 0.6, rf.y) + vec3(1.0) * pow(max(dot(rf, L), 0.0), 60.0) * 2.4; a = 1.0; }
        if (kind > 9.5 && kind < 10.5) {   // beak: smooth keratin with a soft gloss, paler toward the edges
          col = base * (0.5 + 0.55 * wrap) + base * vec3(0.85, 0.92, 1.1) * 0.15 + base * 0.25 * pow(1.0 - abs(dot(n, v)), 2.0);
          col += vec3(1.0, 0.97, 0.92) * pow(max(dot(reflect(-v, n), L), 0.0), 40.0) * 0.55; a = 1.0; }
        if (kind > 10.5) {   // legs: fine scutes across the shank, a soft sheen
          float sc = 0.88 + 0.12 * smoothstep(0.2, 0.8, abs(sin(vLoc.y * 260.0 + vLoc.x * 40.0)));
          col = base * sc * (0.5 + 0.55 * wrap) + base * vec3(0.85, 0.92, 1.1) * 0.18;
          col += vec3(1.0, 0.96, 0.9) * pow(max(dot(reflect(-v, n), L), 0.0), 26.0) * 0.35; a = 1.0; }""")
open(p, 'w', encoding='utf-8').write(s); print('ok')
