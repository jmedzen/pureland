p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:90],n); s=s.replace(a,b)
# --- 七重行樹 set wider apart: rows 10 apart, trees 10 apart, the same places in every row (行行相當), a wider path on each axis
rep("""  const rows = [26, 33, 40, 47, 54, 61, 68];          // 七重行樹
  const DETAIL = LOW ? 1 : 2;                          // inner rows fully detailed, outer rows lighter
  const spacing = 7;
  rows.forEach((R, ri) => {
    for (let side = 0; side < 4; side++) {
      for (let t = -R; t < R; t += spacing) {
        if (Math.abs(t) < 5) continue;                 // keep paths open on the four axes; rows line up (行行相當)
        const a = side * Math.PI / 2, dx = Math.sin(a), dz = Math.cos(a), tx = Math.cos(a), tz = -Math.sin(a);""",
"""  const rows = TREE_ROWS;                               // 七重行樹, wide apart so the land stays open
  const DETAIL = LOW ? 1 : 2;                          // inner rows fully detailed, outer rows lighter
  const spacing = 10;
  const ts = []; for (let t = 7; t <= 90; t += spacing) ts.push(t, -t); ts.sort((a, b) => a - b);   // the same places in every row (行行相當); the four paths stay wide
  rows.forEach((R, ri) => {
    for (let side = 0; side < 4; side++) {
      for (const t of ts) {
        if (t > R || t <= -R) continue;               // each corner tree belongs to one side only
        const a = side * Math.PI / 2, dx = Math.sin(a), dz = Math.cos(a), tx = Math.cos(a), tz = -Math.sin(a);
        if (nearThrone(dx * R + tx * t, dz * R + tz * t)) continue;""")
rep("const TREE_ROWS = [26, 33, 40, 47, 54, 61, 68];\n","")
rep("const trees = [];","const trees = [];\n// the great lotus thrones in the west stand in an open space of their own\nconst nearThrone = (x, z) => Math.hypot(x, z + 106) < 31 || Math.hypot(Math.abs(x) - 36, z + 106) < 22;\nconst TREE_ROWS = [27, 37, 47, 57, 67, 77, 87];      // 七重行樹: seven rows, ten paces apart")
rep("const d = Math.hypot(B.c.x - A.c.x, B.c.z - A.c.z); if (d > 9) continue;","const d = Math.hypot(B.c.x - A.c.x, B.c.z - A.c.z); if (d > 12) continue;")
rep("        if (Math.abs(t) < 3.5) { prev = null; continue; }\n        const pt = { x: dx * R + tx * t, z: dz * R + tz * t, c: SI[(ri + Math.round(t / 2.5)) & 3] };",
    "        if (Math.abs(t) < 3.5 || nearThrone(dx * R + tx * t, dz * R + tz * t)) { prev = null; continue; }\n        const pt = { x: dx * R + tx * t, z: dz * R + tz * t, c: SI[(ri + Math.round(t / 2.5)) & 3] };")
# towers stand beyond the seventh row
rep("if (d < 84 || Math.min(Math.abs(x), Math.abs(z)) < 8 || westGap(x, z)) continue;","if (d < 96 || Math.min(Math.abs(x), Math.abs(z)) < 8 || westGap(x, z)) continue;")
rep("const x = (rnd() * 2 - 1) * 124, z = (rnd() * 2 - 1) * 124, d","const x = (rnd() * 2 - 1) * 136, z = (rnd() * 2 - 1) * 136, d")
rep("if (sqd > 74) return","if (sqd > 93) return")
rep("Math.max(Math.abs(x), Math.abs(z)) > 72 || player.feet > 16","Math.max(Math.abs(x), Math.abs(z)) > 92 || player.feet > 16")
open(p,'w',encoding='utf-8').write(s)
print('patch13 ok')
