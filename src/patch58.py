# 第8輪: 四邊階道上樓閣 rebuilt as real halls: glazed hip roofs with lifting eaves, bracket sets, painted rafters, a jewel finial
p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(x,y,c=1):
    global s
    assert s.count(x)==c,(s.count(x),x[:80]); s=s.replace(x,y)
lib=open('roof_lib.js',encoding='utf-8').read()
rep("/* ---------- 寶樹（觀經第四觀）", lib + "\n/* ---------- 寶樹（觀經第四觀）")
a=s.index("    const roof = new THREE.LatheGeometry([[0.001, 0], [3.4, 0], [3.65, 0.22]")
b=s.index("    const pm = new THREE.InstancedMesh(pillar,")
s=s[:a]+"""    // two eaves (重檐): a skirt roof over the columns, a short upper storey, and the upper roof to its jewel point
    const roof = mergeGeometries([hipRoof({ wE: 3.35, wT: 1.75, y0: 3.62, H: 0.8, lift: 0.5, flare: 0.14 }), hipRoof({ wE: 2.55, wT: 0.1, y0: 4.9, H: 1.45, lift: 0.45, flare: 0.12 })]);
    const frame = mergeGeometries([hallFrame({ w: 2, colH: 3.4, upper: { w: 1.62, y: 4.28, h: 0.66 } }), (() => { const f = finialGeo(6.3, 0.8); f.deleteAttribute('uv'); f.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(f.attributes.position.count * 2), 2)); return f.index ? f.toNonIndexed() : f; })()]);
    const pillar = new THREE.CylinderGeometry(0.13, 0.15, 3.4, 12); pillar.translate(0, 1.7, 0);
    const rm = new THREE.InstancedMesh(roof, roofMat({ opacity: 0.84 }), 4);
    const fm = new THREE.InstancedMesh(frame, glowMat({ color: '#ffd68a', opacity: 0.92, rim: 0.9, core: 0.75 }), 4);
"""+s[b:]
rep("      m.compose(p.set(cx, 3.4, cz), q, sc.setScalar(1)); rm.setMatrixAt(i, m); rm.setColorAt(i, col);",
    "      m.compose(p.set(cx, 0, cz), q, sc.setScalar(1)); rm.setMatrixAt(i, m); rm.setColorAt(i, col); fm.setMatrixAt(i, m); fm.setColorAt(i, C('#ffcf6a', 1));")
rep("        for (let j = 0; j < 5; j++) lights.push({ p: new THREE.Vector3(ex, 3.55 - j * 0.32, ez),","        for (let j = 0; j < 5; j++) lights.push({ p: new THREE.Vector3(ex * 1.0 + (ex - cx) * 0.38, 4.0 - j * 0.32, ez + (ez - cz) * 0.38),")
rep("      lights.push({ p: new THREE.Vector3(cx, 6.2, cz), c: C('#fff6e0', 0.7), s: 0.9, w: 0 });","      lights.push({ p: new THREE.Vector3(cx, 7.5, cz), c: C('#fff6e0', 0.7), s: 0.9, w: 0 });")
rep("    scene.add(rm, pm);\n  }\n\n  // 花幢","    rm.renderOrder = 4; scene.add(rm, pm, fm);\n  }\n\n  // 花幢")
open(p,'w',encoding='utf-8').write(s); print('ok')

# 網間妙華宮殿, 如梵王宮: the little palaces in the jewel nets of the trees, now true palaces with glazed hip roofs
s=open(p,encoding='utf-8').read()
a=s.index("  const baseG = new THREE.CylinderGeometry(0.42, 0.46, 0.4, 8); baseG.translate(0, 0.2, 0);")
b=s.index("  palaces.forEach((pl, i) => {")
s=s[:a]+"""  const RA = LOW ? 16 : 32, RT = LOW ? 3 : 5;
  const palRoofG = mergeGeometries([hipRoof({ wE: 0.66, wT: 0.33, y0: 0.42, H: 0.15, lift: 0.08, flare: 0.1, segA: RA, segT: RT }), hipRoof({ wE: 0.46, wT: 0.02, y0: 0.7, H: 0.32, lift: 0.07, flare: 0.08, segA: RA, segT: RT })]);
  const pb = [new THREE.CylinderGeometry(0.45 * 1.414, 0.47 * 1.414, 0.42, 4, 1), new THREE.CylinderGeometry(0.3 * 1.414, 0.3 * 1.414, 0.16, 4, 1), finialGeo(1.0, 0.16)];
  pb[0].rotateY(Math.PI / 4); pb[0].translate(0, 0.21, 0); pb[1].rotateY(Math.PI / 4); pb[1].translate(0, 0.62, 0);
  const palBodyG = mergeGeometries(pb.map(g => { g = g.index ? g.toNonIndexed() : g; return g; }));
  const palMesh = new THREE.InstancedMesh(palRoofG, roofMat({ opacity: 0.86, tile: 0.045 }), palaces.length);
  const palBody = new THREE.InstancedMesh(palBodyG, glowMat({ color: '#fff4dc', opacity: 0.8, rim: 1.2, core: 0.85 }), palaces.length);
  scene.add(palBody);
"""+s[b:]
s=s.replace("    palMesh.setMatrixAt(i, m); palMesh.setColorAt(i, C(pl.c, 1.05));","    palMesh.setMatrixAt(i, m); palMesh.setColorAt(i, C(pl.c, 1.05)); palBody.setMatrixAt(i, m); palBody.setColorAt(i, C('#ffe2a8', 1));",1)
open(p,'w',encoding='utf-8').write(s); print('ok2')
