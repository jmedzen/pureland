import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
rep("""    const rm = new THREE.InstancedMesh(roof, roofMat({ opacity: 0.84 }), 4);
    const fm = new THREE.InstancedMesh(frame, glowMat({ color: '#ffd68a', opacity: 0.92, rim: 0.9, core: 0.75 }), 4);
    const pm = new THREE.InstancedMesh(pillar, glowMat({ color: '#ffffff', opacity: 0.7, rim: 1.2, core: 0.8 }), 16);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, dx = Math.sin(a), dz = Math.cos(a), tx = Math.cos(a), tz = -Math.sin(a);
      const cx = dx * (P + 2.6), cz = dz * (P + 2.6), col = C(STEP_SIDES[i].color, STEP_SIDES[i].k);""",
"""    // on the side that faces the Buddha the stair head keeps its view open: a pair of pavilions (雙闕) stands either side of the
    // steps, so from the pool one looks straight between them to 阿彌陀佛
    const PLACE = [[0, 0], [1, 0], [2, -6.2], [2, 6.2], [3, 0]];
    const rm = new THREE.InstancedMesh(roof, roofMat({ opacity: 0.84 }), PLACE.length);
    const fm = new THREE.InstancedMesh(frame, glowMat({ color: '#ffd68a', opacity: 0.92, rim: 0.9, core: 0.75 }), PLACE.length);
    const pm = new THREE.InstancedMesh(pillar, glowMat({ color: '#ffffff', opacity: 0.7, rim: 1.2, core: 0.8 }), PLACE.length * 4);
    for (let pi = 0; pi < PLACE.length; pi++) {
      const [i, off] = PLACE[pi];
      const a = i * Math.PI / 2, dx = Math.sin(a), dz = Math.cos(a), tx = Math.cos(a), tz = -Math.sin(a);
      const cx = dx * (P + 2.6) + tx * off, cz = dz * (P + 2.6) + tz * off, col = C(STEP_SIDES[i].color, STEP_SIDES[i].k);""")
rep("m.compose(p.set(cx, 0, cz), q, sc.setScalar(1)); rm.setMatrixAt(i, m); rm.setColorAt(i, col); fm.setMatrixAt(i, m); fm.setColorAt(i, C('#ffcf6a', 1));",
    "m.compose(p.set(cx, 0, cz), q, sc.setScalar(1)); rm.setMatrixAt(pi, m); rm.setColorAt(pi, col); fm.setMatrixAt(pi, m); fm.setColorAt(pi, C('#ffcf6a', 1));")
rep("m.makeTranslation(cx + dx * u + tx * v, 0, cz + dz * u + tz * v); pm.setMatrixAt(i * 4 + k, m); pm.setColorAt(i * 4 + k, C('#f0644a', 1)); k++;",
    "m.makeTranslation(cx + dx * u + tx * v, 0, cz + dz * u + tz * v); pm.setMatrixAt(pi * 4 + k, m); pm.setColorAt(pi * 4 + k, C('#f0644a', 1)); k++;")
open(p, 'w', encoding='utf-8').write(s); print('ok')
