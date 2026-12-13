p='pure-land/index.html'; s=open(p).read()
def R(a,b):
    global s
    assert s.count(a)==1, a[:70]; s=s.replace(a,b)
R("""  function grid(part, A, B, nv) {
    const nu = A.length - 1, pos = [], uv = [], idx = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const v = j / nv, a = A[i], b = B[i];
      pos.push(a.x + (b.x - a.x) * v, a.y + (b.y - a.y) * v, a.z + (b.z - a.z) * v); uv.push(i / nu, v);""",
"""  function grid(part, A, B, nv, disp = null) {
    const nu = A.length - 1, pos = [], uv = [], idx = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const v = j / nv, a = A[i], b = B[i], d = disp ? disp(i / nu, v) : null;
      pos.push(a.x + (b.x - a.x) * v + (d ? d[0] : 0), a.y + (b.y - a.y) * v + (d ? d[1] : 0), a.z + (b.z - a.z) * v + (d ? d[2] : 0)); uv.push(i / nu, v);""")
R("""  function sheet(part, A, B, nu, nv) {
    const ca = new THREE.CatmullRomCurve3(A.map(p => V(...p))), cb = new THREE.CatmullRomCurve3(B.map(p => V(...p)));
    const PA = [], PB = []; for (let i = 0; i <= nu; i++) { PA.push(ca.getPoint(i / nu)); PB.push(cb.getPoint(i / nu)); }
    return grid(part, PA, PB, nv);""",
"""  function sheet(part, A, B, nu, nv, disp = null) {
    const ca = new THREE.CatmullRomCurve3(A.map(p => V(...p))), cb = new THREE.CatmullRomCurve3(B.map(p => V(...p)));
    const PA = [], PB = []; for (let i = 0; i <= nu; i++) { PA.push(ca.getPoint(i / nu)); PB.push(cb.getPoint(i / nu)); }
    return grid(part, PA, PB, nv, disp);""")
R("""[[0.25, 0.52, -0.06], [0.325, 0.36, -0.01], [0.345, 0.23, 0.07], [0.31, 0.16, 0.17], [0.2, 0.165, 0.215]], seg(16), seg(5)));""",
"""[[0.25, 0.52, -0.06], [0.325, 0.36, -0.01], [0.345, 0.23, 0.07], [0.31, 0.16, 0.17], [0.2, 0.165, 0.215]], seg(28), seg(12),
        // the cloth is not a board: it rounds over the arm, and hangs in soft folds that open toward the hem
        (u, v) => { const bow = 0.022 * Math.sin(Math.PI * v), open = smooth(0.15, 0.7, u) * (1 - smooth(0.8, 1.0, u)), fold = (0.006 + 0.011 * v) * Math.sin(v * Math.PI * 4.2 + u * 2.4) * open;
          const w = bow + fold; return [w * 0.9, -0.004 * Math.sin(v * Math.PI * 5 + 1) * v * open, w * 0.35]; }));""")
open(p,'w').write(s)
