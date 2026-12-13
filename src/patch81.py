p='pure-land/index.html'; s=open(p).read()
def R(a,b):
    global s
    assert s.count(a)==1, a[:70]; s=s.replace(a,b)
# smooth body silhouette, shorter rump
R("const body = new THREE.LatheGeometry([[0.001, -0.5], [0.05, -0.44], [0.12, -0.3], [0.19, -0.12], [0.225, 0.04], [0.215, 0.18], [0.17, 0.3], [0.1, 0.38], [0.001, 0.41]].map(([r, y]) => new THREE.Vector2(r, y)), 30, 0, Math.PI * 2);",
  "const bodyCurve = new THREE.CatmullRomCurve3([[0.001, -0.45], [0.06, -0.4], [0.13, -0.28], [0.195, -0.11], [0.225, 0.04], [0.215, 0.18], [0.17, 0.3], [0.1, 0.38], [0.001, 0.41]].map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'centripetal');\n    const body = new THREE.LatheGeometry(bodyCurve.getPoints(LOW ? 14 : 28).map(q => new THREE.Vector2(Math.max(q.x, 0.001), q.y)), LOW ? 22 : 40, 0, Math.PI * 2);")
# eyes sit on the head's surface
R("for (const s of [-1, 1]) { const ey = new THREE.SphereGeometry(0.0095, 14, 10); ey.scale(0.65, 1, 1.05); ey.translate(top.x + s * (hr * 0.66 - 0.0015), top.y + 0.045, top.z + 0.075); add(ey, sp.eye, { head: 1, kind: 3 });\n        const rg = new THREE.TorusGeometry(0.011, 0.0022, 6, 18); rg.rotateY(Math.PI / 2); rg.translate(top.x + s * (hr * 0.66 - 0.0035), top.y + 0.045, top.z + 0.075);",
  "const eyL = 0.045, eyY = 0.014, ezf = Math.min(1, Math.max(0, (eyL / (hr * 1.15) - 0.05) / 0.95)), ef = ezf * ezf * (3 - 2 * ezf);\n      const eyX = hr * 0.9 * Math.sqrt(Math.max(0.05, 1 - Math.pow(eyY / (hr * 0.88 * (1 - 0.3 * ef)), 2) - Math.pow(eyL / (hr * 1.15), 2))) * (1 - 0.42 * ef);\n      for (const s of [-1, 1]) { const ey = new THREE.SphereGeometry(0.0105, 16, 12); ey.scale(0.6, 1, 1.05); ey.translate(top.x + s * (eyX - 0.001), top.y + 0.03 + eyY, top.z + 0.04 + eyL + 0.018 * ef); add(ey, sp.eye, { head: 1, kind: 3 });\n        const rg = new THREE.TorusGeometry(0.0115, 0.0022, 6, 18); rg.rotateY(Math.PI / 2); rg.translate(top.x + s * (eyX - 0.0025), top.y + 0.03 + eyY, top.z + 0.04 + eyL + 0.018 * ef);")
# a folded wing reads a shade deeper than the flank, so its outline shows
R("varying float vWing; varying vec3 vLoc;\n      vec2 rot(", "varying float vWing; varying vec3 vLoc; varying float vFold;\n      vec2 rot(")
R("vCol = aColor; vFeat = aFeat; vWing = aWing; vLoc = position;", "vCol = aColor; vFeat = aFeat; vWing = aWing; vLoc = position; vFold = aWing > 0.0 ? fold : 0.0;")
R("varying vec3 vFeat; varying float vWing; varying vec3 vLoc;\n      void main(){\n        vec3 v = normalize(vViewDir)", "varying vec3 vFeat; varying float vWing; varying vec3 vLoc; varying float vFold;\n      void main(){\n        vec3 v = normalize(vViewDir)")
R("        if (kind > 7.5 && kind < 8.5) {\n          // the eye on a peacock", "        if (kind > 4.5 && kind < 6.5) base *= 1.0 - 0.13 * vFold;\n        if (kind > 7.5 && kind < 8.5) {\n          // the eye on a peacock")
open(p,'w').write(s)
