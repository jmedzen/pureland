# 第7輪 寶樹: 一一華葉作異寶色 (觀經第四觀); 紫金為本，白銀為莖，琉璃為枝，水精為條 (無量壽經)
p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(x,y,c=1):
    global s
    assert s.count(x)==c,(s.count(x),x[:80]); s=s.replace(x,y)
# leaves: each leaf its own jewel, its own tilt and glint; quieter outlines
rep("varying vec3 vViewDir; varying float vDepth; varying vec2 vUvA; varying vec3 vCol; varying vec3 vGlow; varying vec3 vOut; varying float vOcc; varying float vY;\n      void main(){\n        vUvA",
    "varying vec3 vViewDir; varying float vDepth; varying vec2 vUvA; varying vec3 vCol; varying vec3 vGlow; varying vec3 vOut; varying float vOcc; varying float vY; varying float vSeed;\n      void main(){\n        vSeed = fract(instanceMatrix[3].x * 0.137 + instanceMatrix[3].z * 0.311 + instanceMatrix[3].y * 0.173);\n        vUvA")
rep("""      varying vec3 vViewDir; varying float vDepth; varying vec2 vUvA; varying vec3 vCol; varying vec3 vGlow; varying vec3 vOut; varying float vOcc; varying float vY;
      void main(){
        vec4 tx = texture2D(uTex, vUvA);""","""      varying vec3 vViewDir; varying float vDepth; varying vec2 vUvA; varying vec3 vCol; varying vec3 vGlow; varying vec3 vOut; varying float vOcc; varying float vY; varying float vSeed;
      float h1(float x){ return fract(sin(x * 127.1) * 43758.5453); }
      void main(){
        vec4 tx = texture2D(uTex, vUvA);""")
rep("""        vec3 n = normalize(vOut), L = normalize(vec3(0.35, 1.0, 0.45));
        float dl = max(dot(n, L), 0.0);
        // the crown's outside catches the light, its inside and underside rest in soft shade
        float lit = (0.66 + 0.4 * dl + 0.12 * n.y) * (1.0 - 0.4 * vOcc);
        vec3 col = vCol * tx.r * lit;
        // light passes through the leaves toward the eye (they are of jewel, not of earth)
        float back = pow(max(dot(-normalize(vViewDir), L), 0.0), 2.0);
        col += vCol * 0.28 * back * (1.0 - 0.5 * vOcc);
        // 各出他色光: each leaf's veins and edge glow with another jewel's colour
        col += vGlow * (0.3 * vein + 0.24 * rim) * (1.0 - 0.4 * vOcc);""","""        vec3 n = normalize(vOut), L = normalize(vec3(0.35, 1.0, 0.45)), V = normalize(vViewDir);
        // 一一華葉作異寶色: every leaf is its own jewel — the bough's colour, a deeper or lighter stone of it, or now and then the stone of its light
        float id = floor(tx.r * 255.0) + vSeed * 97.0, h = h1(id), h2 = h1(id + 7.3), h3 = h1(id + 3.1);
        vec3 leafC = vCol * (0.8 + 0.34 * h);
        leafC = mix(leafC, mix(vCol, vGlow, 0.55), step(0.8, h2) * 0.8);
        leafC = mix(leafC, vec3(dot(leafC, vec3(0.3, 0.55, 0.15))), -0.12);   // a touch more saturated, like cut stone
        // each leaf lies at its own angle, so each catches the light differently
        vec3 nl = normalize(n + (vec3(h, h2, h3) - 0.5) * 1.1);
        float dl = max(dot(nl, L), 0.0);
        float lit = (0.6 + 0.46 * dl + 0.12 * n.y) * (1.0 - 0.4 * vOcc);
        vec3 col = leafC * (0.55 + 0.45 * tx.r) * lit;
        // light passes through the leaves toward the eye (they are of jewel, not of earth), brightest in the leaf's middle
        float back = pow(max(dot(-V, L), 0.0), 2.0);
        col += leafC * 0.45 * back * (1.0 - 0.5 * vOcc) * (1.0 - 0.6 * rim);
        // a glint off the polished face of the stone
        col += mix(vec3(1.0, 0.96, 0.85), vGlow, 0.35) * pow(max(dot(reflect(-V, nl), L), 0.0), 36.0) * 0.55 * (1.0 - vOcc);
        // 各出他色光: each leaf's veins and edge glow softly with another jewel's colour
        col += vGlow * (0.16 * vein + 0.09 * rim) * (1.0 - 0.4 * vOcc);""")
# boughs: the jewels change from root to twig
rep("  segs.forEach((sg, i) => { q.setFromUnitVectors(UP, sg.d); sc.set(sg.r, sg.len * 1.005, sg.r); m.compose(sg.a, q, sc); branches.setMatrixAt(i, m); branches.setColorAt(i, BARK[sg.tr.j]); });",
"""  // 紫金為本，白銀為莖，琉璃為枝，水精為條 (無量壽經): the jewels change from the root to the twigs
  const STEM = [C('#c98a5a', 1), C('#e4e8f4', 1), C('#86a8ff', 1), C('#e8f6ff', 1)], segC = new THREE.Color();
  segs.forEach((sg, i) => { q.setFromUnitVectors(UP, sg.d); sc.set(sg.r, sg.len * 1.005, sg.r); m.compose(sg.a, q, sc); branches.setMatrixAt(i, m);
    const k = Math.min(3, sg.depth + (sg.half ? 0.5 : 0)), k0 = Math.floor(k);
    segC.copy(STEM[k0]).lerp(STEM[Math.min(3, k0 + 1)], k - k0).lerp(BARK[sg.tr.j], sg.depth === 0 ? 0.55 : 0.25); branches.setColorAt(i, segC); });""")
rep("""        vec3 col = (uColor * vCol * (0.5 + 0.45 * f)) * lam * (0.78 + 0.26 * bark) + uGlow * (flow * 0.16 + f * 0.16 + vein * 0.05);""",
"""        vec3 V = normalize(vViewDir), Lk = normalize(vec3(0.3, 0.8, 0.5));
        float spec = pow(max(dot(reflect(-V, n), Lk), 0.0), 40.0);
        vec3 col = (uColor * vCol * (0.5 + 0.45 * f)) * lam * (0.8 + 0.22 * bark) + uGlow * (flow * 0.14 + f * 0.14 + vein * 0.04) + mix(vCol, vec3(1.0), 0.6) * spec * 0.55;""")
open(p,'w',encoding='utf-8').write(s); print('ok')
