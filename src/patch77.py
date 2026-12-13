import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)

# tube with an optional radius profile along its length (muscle and bone under the skin, a sleeve that opens)
rep("""  function tube(part, pts, r0, r1, ts = 14, rs = 10) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p)));
    const g = new THREE.TubeGeometry(curve, ts, 1, rs, false), pos = g.attributes.position;
    for (let i = 0; i <= ts; i++) {
      const c = curve.getPointAt(i / ts), r = r0 + (r1 - r0) * (i / ts);""",
"""  function tube(part, pts, r0, r1, ts = 14, rs = 10, prof = null) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p)));
    const g = new THREE.TubeGeometry(curve, ts, 1, rs, false), pos = g.attributes.position;
    for (let i = 0; i <= ts; i++) {
      const c = curve.getPointAt(i / ts), r = (r0 + (r1 - r0) * (i / ts)) * (prof ? prof(i / ts) : 1);""")
rep("""    const e0 = ell(part, r0, r0, r0, ...pts[0], 10, 6), e1 = ell(part, r1, r1, r1, ...pts[pts.length - 1], 10, 6);""",
    """    const q0 = prof ? prof(0) : 1, q1 = prof ? prof(1) : 1;
    const e0 = ell(part, r0 * q0, r0 * q0, r0 * q0, ...pts[0], 10, 6), e1 = ell(part, r1 * q1, r1 * q1, r1 * q1, ...pts[pts.length - 1], 10, 6);""")

# arm and sleeve profiles
rep("""  const mirror = (fn) => [fn(1), fn(-1)].flat();
""", """  const mirror = (fn) => [fn(1), fn(-1)].flat();
  const gs = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
  // a living arm: the round of the shoulder, a soft upper arm, the slimmer elbow, the full forearm, a fine wrist
  const ARM = t => 1 + 0.17 * gs(t, 0.06, 0.09) + 0.07 * gs(t, 0.3, 0.1) - 0.1 * gs(t, 0.5, 0.055) + 0.11 * gs(t, 0.64, 0.1) - 0.08 * gs(t, 0.93, 0.05);
  // the 袈裟 sleeve: close at the shoulder, falling open toward the wrist, gathered a little at the elbow
  const SLEEVE = t => 1 + 0.08 * gs(t, 0.08, 0.1) - 0.04 * gs(t, 0.48, 0.07) + 0.32 * Math.pow(Math.max(0, (t - 0.55) / 0.45), 1.5);
""")
rep("""      parts.push(...tube(PART.skin, arms(-1), 0.057, 0.031, seg(18), seg(14)));
      parts.push(...tube(PART.sleeve, arms(1), 0.066, 0.042, seg(18), seg(14)));""",
    """      parts.push(...tube(PART.skin, arms(-1), 0.057, 0.031, seg(30), seg(16), ARM));
      parts.push(...tube(PART.sleeve, arms(1), 0.066, 0.042, seg(30), seg(16), SLEEVE));""")
rep("""      parts.push(...mirror(s => tube(PART.skin, arms(s), 0.052, 0.028, seg(18), seg(14))));""",
    """      parts.push(...mirror(s => tube(PART.skin, arms(s), 0.052, 0.028, seg(30), seg(16), ARM)));""")

# the lap: knees higher than the hollow where the hands rest, the robe drawn over them in soft radiating folds
rep("""    parts.push(ell(PART.robe, 0.37, 0.105, 0.235, 0, 0.1, 0.05, seg(28), seg(14)));""",
    """    { const lg = ell(PART.robe, 0.37, 0.105, 0.235, 0, 0.1, 0.05, seg(48), seg(22)), lp = lg.attributes.position;
      for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), y = lp.getY(i), z = lp.getZ(i), up = Math.max(0, (y - 0.1) / 0.105), ax = Math.abs(x);
        const knee = 0.034 * smooth(0.12, 0.3, ax) * smooth(-0.05, 0.12, z) - 0.014 * (1 - smooth(0.04, 0.16, ax)) * smooth(0.0, 0.15, z);
        const ang = Math.atan2(x, z - 0.42), fold = Math.pow(0.5 + 0.5 * Math.sin(ang * 15 + Math.sin(ang * 4) * 0.7), 2) * smooth(0.02, 0.22, z);
        lp.setY(i, y + (knee + 0.007 * fold) * up + 0.004 * fold * (1 - up) * smooth(0.1, 0.25, z));
        lp.setZ(i, z + 0.006 * fold * smooth(0.12, 0.28, z) * (1 - up * 0.5)); }
      lg.computeVertexNormals(); parts.push(lg); }""")
rep("""    parts.push(...mirror(s => tube(PART.robe, [[-0.33 * s, 0.12, 0.13], [-0.12 * s, 0.17, 0.23], [0.14 * s, 0.205, 0.13]], 0.072, 0.05, seg(12), seg(10))));""",
    """    parts.push(...mirror(s => tube(PART.robe, [[-0.33 * s, 0.13, 0.13], [-0.12 * s, 0.175, 0.23], [0.14 * s, 0.205, 0.13]], 0.072, 0.05, seg(22), seg(14), t => 1 + 0.12 * gs(t, 0.02, 0.12) - 0.08 * gs(t, 0.85, 0.12))));""")

# the face: carved, not drawn. Brow ridge and soft hollows of the eyes, half-closed lids, full lips, a rounded chin
rep("""      for (let i = 0; i < hp.count; i++) { const y = hp.getY(i), k = Math.exp(-Math.pow((y - 0.737) / 0.03, 2)), kz = hp.getZ(i) > 0 ? 1 : 0.3; hp.setX(i, hp.getX(i) * (1 + 0.1 * k)); hp.setZ(i, hp.getZ(i) * (1 + 0.04 * k * kz)); }""",
"""      for (let i = 0; i < hp.count; i++) { const y = hp.getY(i), k = Math.exp(-Math.pow((y - 0.737) / 0.03, 2)), kz = hp.getZ(i) > 0 ? 1 : 0.3; hp.setX(i, hp.getX(i) * (1 + 0.1 * k)); hp.setZ(i, hp.getZ(i) * (1 + 0.04 * k * kz));
        const x = hp.getX(i), z = hp.getZ(i);
        if (z > 0.03) { const ax = Math.abs(x), fz = smooth(0.03, 0.07, z);
          const sock = -0.0055 * Math.exp(-Math.pow((ax - 0.036) / 0.017, 2) - Math.pow((y - 0.776) / 0.011, 2));   // the soft hollow of the eye
          const brow = 0.0035 * Math.exp(-Math.pow((y - (0.796 - 3 * (ax - 0.035) * (ax - 0.035))) / 0.007, 2)) * (1 - smooth(0.06, 0.08, ax));   // the long brow ridge
          const cheek = 0.003 * Math.exp(-Math.pow((ax - 0.045) / 0.02, 2) - Math.pow((y - 0.748) / 0.014, 2));
          const philtrum = -0.0018 * Math.exp(-Math.pow(ax / 0.006, 2) - Math.pow((y - 0.737) / 0.004, 2));
          hp.setZ(i, z + (sock + brow + cheek + philtrum) * fz); } }""")
rep("""    parts.push(ell(PART.face, 0.0105, 0.027, 0.015, 0, 0.759, 0.087, seg(10), seg(10), -0.2));             // the nose""",
    """    parts.push(ell(PART.face, 0.0105, 0.027, 0.015, 0, 0.759, 0.087, seg(14), seg(14), -0.2));             // the nose
    if (hi) {
      // half-closed upper lids, gazing down, carved over the eyes
      parts.push(...mirror(s => { const g = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55); g.scale(0.0175, 0.0062, 0.0058); g.rotateZ(-0.12 * s); g.translate(0.037 * s, 0.7745, 0.0835); return [tag(g, PART.face)]; }));
      // full lips with the faintest smile, and a rounded chin
      parts.push(ell(PART.face, 0.0165, 0.0042, 0.0062, 0, 0.7312, 0.0868, 16, 8));
      parts.push(ell(PART.face, 0.0128, 0.0048, 0.0062, 0, 0.7246, 0.0856, 16, 8));
      parts.push(ell(PART.face, 0.022, 0.014, 0.011, 0, 0.7075, 0.0765, 16, 10));
    }""")
# soften the drawn features so they read as carved lines in gold, not a drawing; a quieter mouth, gentler eyes
rep("float lip = ln(L.y - (0.7292 + 1.5 * xm * xm + 0.0012 * smoothstep(0.009, 0.015, ax)), 0.0023) * (1.0 - smoothstep(0.0155, 0.019, ax)) * 0.72;",
    "float lip = ln(L.y - (0.728 + 0.5 * xm * xm + 0.0006 * smoothstep(0.009, 0.015, ax)), 0.0016) * (1.0 - smoothstep(0.0135, 0.017, ax)) * 0.55;")
rep("lip += ln(L.y - (0.7232 - 4.0 * xm * xm), 0.002) * (1.0 - smoothstep(0.006, 0.01, ax)) * 0.22;",
    "lip += ln(L.y - (0.7212 - 4.0 * xm * xm), 0.0016) * (1.0 - smoothstep(0.006, 0.01, ax)) * 0.12;")
rep("col = mix(col, vec3(0.34, 0.15, 0.04), mark * 0.8);          // features in deep gold, softly legible",
    "col = mix(col, vec3(0.4, 0.2, 0.06), mark * 0.55);          // features in deep gold, softly legible, like lines cut in metal")
rep("col = mix(col, vec3(0.06, 0.12, 0.42), eyeM * 0.85);         // 眼如四大海水，青白分明",
    "col = mix(col, vec3(0.08, 0.14, 0.4), eyeM * 0.6);          // 眼如四大海水，青白分明")
open(p, 'w', encoding='utf-8').write(s); print('ok')
