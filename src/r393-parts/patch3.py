import sys, json
src, dst = sys.argv[1], sys.argv[2]
h = open(src).read()
gen = open('/root/pl/p3/gen.js').read()
parts = json.load(open('/root/pl/bl/parts.json'))
def rep(old, new, cnt=1):
    global h
    n = h.count(old)
    assert n == cnt, (n, old[:80])
    h = h.replace(old, new)
# 1. the tree generator
a = h.index("  // 寶樹 (無量壽經): 或有金樹銀葉華果")
b = h.index("  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler(), tmp = new THREE.Vector3();")
h = h[:a] + gen + "\n" + h[b:]
# 2. Blender-cut crystal parts
def arr(v): return '[' + ','.join(('%g' % x) for x in v) + ']'
pj = 'const CRYSTAL_PARTS = {' + ','.join('%s:{p:%s,n:%s}' % (k, arr(v['p']), arr(v['n'])) for k, v in parts.items()) + '};\n'
pj += r'''  // cut in Blender: every long edge of a rod is chamfered so it catches a thin line of light, like a cut stone
  const partGeo = (k, uvY = 1) => { const P = CRYSTAL_PARTS[k], g = new THREE.BufferGeometry(), uv = [];
    for (let i = 0; i < P.p.length; i += 3) uv.push((Math.atan2(P.p[i + 2], P.p[i]) / 6.2832 + 1) % 1, P.p[i + 1] * uvY);
    g.setAttribute('position', new THREE.Float32BufferAttribute(P.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; };
'''
rep("  // 樹莖：translucent amber-gold with light flowing upward inside\n", "  // 樹莖：translucent amber-gold with light flowing upward inside\n  " + pj)
rep("const branchG = new THREE.CylinderGeometry(0.775, 1, 1, 6, 1, true); branchG.translate(0, 0.5, 0);", "const branchG = partGeo('rod');")
# trunk geometry: replace the procedural fluted trunk with the Blender eight-sided cut stem
a = h.index("  const trunkG = (() => {\n    const RY = 2, RA = 8")
b = h.index("  const trunkSegs = segs.filter(sg => sg.depth === 0)")
h = h[:a] + "  const trunkG = partGeo('trunk');\n" + h[b:]
# root flare -> the Blender cut foot
a = h.index("    const flare = (() => {\n      const curve = new THREE.SplineCurve")
b = h.index("    const rootM = new THREE.InstancedMesh(flare, trunkM.material, roots.length);")
h = h[:a] + "    const flare = partGeo('foot');\n" + h[b:]
# jewels at the hubs and crystal points on top, in the stem's own stone, lighter
rep("    knots.renderOrder = rootM.renderOrder = 2; scene.add(knots, rootM);",
"""    knots.renderOrder = rootM.renderOrder = 2; scene.add(knots, rootM);
    // a cut jewel where the ribs part from the stem, and a clear crystal point on top of the crown
    const jw = new THREE.InstancedMesh(partGeo('jewel', 0.5), trunkM.material, Math.max(1, jewelNodes.length)); jw.count = jewelNodes.length;
    jewelNodes.forEach((J, i) => { m.compose(J.p, q.setFromAxisAngle(UP, J.tr.j * 0.5), sc.set(J.r, J.r * 0.82, J.r)); jw.setMatrixAt(i, m); jw.setColorAt(i, segC.set(J.tr.trunkC.c).lerp(WHITE_ROD, 0.3)); });
    const fn = new THREE.InstancedMesh(partGeo('point'), trunkM.material, Math.max(1, finials.length)); fn.count = finials.length;
    finials.forEach((F, i) => { m.compose(F.p, q.setFromAxisAngle(UP, F.tr.j * 0.5), sc.set(F.r, F.h, F.r)); fn.setMatrixAt(i, m); fn.setColorAt(i, segC.set(F.tr.trunkC.c).lerp(WHITE_ROD, 0.45)); });
    jw.renderOrder = fn.renderOrder = 2; scene.add(jw, fn);""")
# 3. leaves set over the crown's surface like a clipped hedge
rep("const leafCount = groups.reduce((n, G) => n + cardsOf(G.tree), 0);", "const leafCount = groups.reduce((n, G) => n + (G.sp ? G.sp.length : cardsOf(G.tree)), 0);")
rep("""  groups.forEach((G, gi) => {
    const tr = G.tree, NC = cardsOf(tr), far = tr.lvl ? 1.55 : 1;""",
"""  const xax = new THREE.Vector3(), zax = new THREE.Vector3(), basis = new THREE.Matrix4(), cR = new THREE.Color();
  groups.forEach((G, gi) => {
    const tr = G.tree, NC = cardsOf(tr), far = tr.lvl ? 1.55 : 1;
    if (G.sp) {
      const LK = LEAF_KINDS[tr.leafK], gg = new THREE.Color(LK.g), len = G.cardLen;
      G.sp.forEach((o, k) => {
        // 七寶琉璃: on the tiers each tier is one jewel; on the other forms the colours pass softly from the foot of the crown to its top
        if (LK.c) cA.set(LK.c);
        else if (tr.shape === 'tiers') cA.set(RAINBOW[(G.pad + tr.j) % 6]);
        else { const x = o.h * 5 + tr.j * 0.7, i0 = Math.floor(x); cA.set(RAINBOW[((i0 % 6) + 6) % 6]).lerp(cR.set(RAINBOW[(((i0 + 1) % 6) + 6) % 6]), x - i0); }
        if (!LK.c) cA.lerp(WHITE, 0.08);
        cA.multiplyScalar(0.95 + 0.1 * (((k * 7) % 5) / 4));
        // each spray lies along the surface, its tip turned outward and up a little, overlapping the next like scales
        // turned every which way along the surface (a little more often upward), as the leaves of a well-kept hedge
        const hk = ((k * 0.618034 + G.gid * 0.137) % 1), tw = (o.n.y < -0.35 ? hk * 2 - 1 : (hk - 0.5) * 1.6) * Math.PI * (o.n.y < -0.35 ? 1 : 0.62);
        yax.copy(o.t).applyAxisAngle(o.n, tw).multiplyScalar(0.95).addScaledVector(o.n, 0.24).normalize();
        zax.copy(o.n).negate().addScaledVector(yax, yax.dot(o.n)).normalize();
        xax.crossVectors(yax, zax).normalize();
        basis.makeBasis(xax, yax, zax); q.setFromRotationMatrix(basis);
        p.copy(o.p).addScaledVector(yax, -len * 0.45).addScaledVector(o.n, -len * 0.05);
        sc.set(len * 0.95, len, len); m.compose(p, q, sc); leaves.setMatrixAt(li, m);
        outAttr.set([o.n.x, o.n.y, o.n.z], li * 3);
        occAttr[li] = o.inner ? 0.32 : Math.max(0, -o.n.y) * 0.16;
        leaves.setColorAt(li, cA); glowAttr.set([gg.r, gg.g, gg.b], li * 3); cellAttr[li] = k % 4; li++;
      });
      return;
    }""")
# 4. blossoms and fruits sit on the crown's surface
rep("      p.copy(G.c).add(tmp.set(ss * Math.cos(ph), u, ss * Math.sin(ph)).multiplyScalar(G.r * 0.8));",
    "      p.copy(G.c).add(tmp.set(ss * Math.cos(ph), u, ss * Math.sin(ph)).multiplyScalar(G.r * 0.8));\n      if (G.sp && G.sp.length) { const o = G.sp[Math.floor(ph / 6.2832 * G.sp.length * 0.76) % G.sp.length]; p.copy(o.p).addScaledVector(o.n, 0.05 * tr.s); }")
# 5. vases hang under the crown; wheels stay close to it
rep("      const a = k / VPT * 6.28 + rnd() * 0.5, rr = tr.rad * (0.45 + rnd() * 0.35);\n      p.set(tr.c.x + Math.cos(a) * rr, tr.c.y - 1.2 * tr.s - rnd() * 0.6, tr.c.z + Math.sin(a) * rr);",
    "      const a = k / VPT * 6.28 + rnd() * 0.5, rr = tr.hangR != null ? tr.hangR * (0.96 + rnd() * 0.08) : tr.rad * (0.45 + rnd() * 0.35);\n      p.set(tr.c.x + Math.cos(a) * rr, (tr.hangY != null ? tr.hangY : tr.c.y - 1.2 * tr.s) - rnd() * 0.6, tr.c.z + Math.sin(a) * rr);")
rep("      q.identity(); sc.setScalar(0.35 * tr.s);\n      m.compose(p, q, sc); vases", "      q.identity(); sc.setScalar((tr.hangY != null ? 0.15 : 0.35) * tr.s);\n      m.compose(p, q, sc); vases")
rep("p.copy(tp.p).add(tmp.set(rnd() - 0.5, rnd() * 0.5, rnd() - 0.5).multiplyScalar(1.6 * tr.s));", "p.copy(tp.p).add(tmp.set(rnd() - 0.5, rnd() * 0.5, rnd() - 0.5).multiplyScalar((tr.shape ? 0.45 : 1.6) * tr.s));")
# 6. the seven nets follow the crown's form
rep("    tr.netTop = tr.c.y + 0.6 + tr.rad * 0.62 * (0.98 + (LAYERS - 1) * 0.06);", "    const nsy = tr.netSy || 0.62, ndy = tr.netDy != null ? tr.netDy : 0.6;\n    tr.netTop = tr.c.y + ndy + tr.rad * nsy * (0.98 + (LAYERS - 1) * 0.06);")
rep("      const R = tr.rad * (0.98 + L * 0.06), sy = 0.62, rot", "      const R = tr.rad * (0.98 + L * 0.06), sy = nsy, rot")
rep("out.set(tr.c.x + (vv.x * cr - vv.z * sr) * R, tr.c.y + 0.6 + vv.y * R * sy,", "out.set(tr.c.x + (vv.x * cr - vv.z * sr) * R, tr.c.y + ndy + vv.y * R * sy,")
open(dst, 'w').write(h)
print('ok', len(h))
# ---- 7. jewel leaves: each leaf painted with its across-the-leaf position, so the shader can cut it into two faces along the midrib
h = open(dst).read()
def rep2(old, new):
    global h
    assert h.count(old) == 1, old[:70]
    h = h.replace(old, new)
rep2("""      const sh = Math.round(shade * 255);
      x.fillStyle = `rgb(${sh},0,0)`; x.fill(path);
      x.save(); x.clip(path);
      x.strokeStyle = `rgb(${sh},0,255)`; x.lineWidth = 9; x.stroke(path);                 // a bright rim just inside the edge
      x.strokeStyle = `rgb(${Math.min(255, sh + 20)},255,0)`; x.lineWidth = 3.2;             // the midrib""",
"""      // red runs across the leaf from one edge (1) to the other (0): the shader folds the leaf along its midrib into two cut faces;
      // blue carries which leaf this is (a little) and its rim (full); green its veins
      const id = Math.round(20 + shade * 130), grad = (g, b) => { const G = x.createLinearGradient(0, -W, 0, W); G.addColorStop(0, `rgb(255,${g},${b})`); G.addColorStop(1, `rgb(0,${g},${b})`); return G; };
      x.fillStyle = grad(0, id); x.fill(path);
      x.save(); x.clip(path);
      x.strokeStyle = grad(0, 255); x.lineWidth = 7; x.stroke(path);                      // a bright rim just inside the edge
      x.strokeStyle = grad(255, id); x.lineWidth = 2.4;                                     // the midrib""")
rep2("""      x.strokeStyle = 'rgb(160,210,210)'; x.lineCap = 'round';
      x.lineWidth = 8; x.beginPath(); for (let i = 0; i <= 24; i++) { const [a, b] = P(i / 24); i ? x.lineTo(a, b) : x.moveTo(a, b); } x.stroke();""",
"""      x.lineCap = 'round';   // no twig is drawn: on a clipped crown only the leaves show""")
rep2("""        x.lineWidth = 3; x.strokeStyle = 'rgb(160,210,210)'; x.beginPath(); x.moveTo(px, py); x.lineTo(sx, sy); x.stroke();
        leaf(sx, sy, ang, L, W, 0.7 + 0.25 * t + r() * 0.05);""", """        leaf(sx, sy, ang, L, W, r());""")
# vertex: world position for the fold
rep2("""        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0); vY = wp.y;""", """        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0); vY = wp.y;""")
h = h.replace("varying vec3 vOut; varying float vOcc; varying float vY; varying float vSeed;", "varying vec3 vOut; varying float vOcc; varying float vY; varying float vSeed; varying vec3 vWP;")
rep2("""        vViewDir = normalize(cameraPosition - wp.xyz);
        vec4 mv = viewMatrix * wp; vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uTex;""", """        vViewDir = normalize(cameraPosition - wp.xyz); vWP = wp.xyz;
        vec4 mv = viewMatrix * wp; vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uTex;""")
a = h.index("        float twig = step(0.55, min(tx.g, tx.b)), vein = tx.g * (1.0 - twig), rim = tx.b * (1.0 - twig);")
b = h.index("        col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, vDepth));\n        gl_FragColor = vec4(max(col, vec3(0.0)), 0.93);")
h = h[:a] + """        float vein = tx.g, rim = smoothstep(0.75, 0.95, tx.b), lid = clamp(tx.b / 0.6, 0.0, 1.0) * (1.0 - rim);
        float across = tx.r * 2.0 - 1.0;
        vec3 n = normalize(vOut), L = normalize(vec3(0.35, 1.0, 0.45)), V = normalize(vViewDir);
        float near = 1.0 - smoothstep(22.0, 70.0, vDepth);
        // 一一華葉作異寶色: each leaf its own stone, a deeper or lighter one of its kind
        float h = 0.5 + 0.5 * sin(lid * 43.0 + vSeed * 6.2832), h2 = 0.5 + 0.5 * sin(lid * 71.0 + vSeed * 17.0), h3 = 0.5 + 0.5 * sin(lid * 29.0 + vSeed * 31.0);
        vec3 leafC = vCol * (0.88 + 0.22 * h);
        leafC = mix(leafC, mix(vCol, vGlow, 0.5), smoothstep(0.75, 0.95, h2) * 0.6);
        // each leaf is cut like a gem: two faces meeting along the midrib, each a little rounded, so a bright line runs down its middle
        vec3 W = dFdx(tx.r) * dFdx(vWP) + dFdy(tx.r) * dFdy(vWP); W -= n * dot(W, n);
        float wl = length(W); vec3 Wd = wl > 1e-6 ? W / wl : vec3(0.0);
        vec3 nl = normalize(n + Wd * (sign(across) * 0.42 + across * 0.28) * near + (vec3(h, h2, h3) - 0.5) * 0.4);
        vec3 R = reflect(-V, nl);
        // polished metal and jewel: the clear sky in the faces that look up, the warm gold land in those that look down
        vec3 env = mix(vec3(1.0, 0.92, 0.76), vec3(0.97, 1.0, 1.06), smoothstep(-0.3, 0.6, R.y));
        float dl = max(dot(nl, L), 0.0);
        float lit = (0.66 + 0.4 * dl + 0.08 * n.y) * (1.0 - 0.32 * vOcc);
        vec3 col = leafC * env * lit;
        float back = pow(max(dot(-V, L), 0.0), 2.0);
        col += leafC * 0.35 * back * (1.0 - 0.5 * vOcc);
        float sp = max(dot(R, L), 0.0);
        col += mix(vec3(1.0, 0.97, 0.9), leafC, 0.3) * (pow(sp, 70.0) * 1.1 + pow(sp, 9.0) * 0.18) * (1.0 - 0.7 * vOcc) * mix(0.35, 1.0, near);
        // 各出他色光: the veins and the cut edge glow softly with another jewel's colour
        col += vGlow * (0.12 * vein + 0.14 * rim) * (1.0 - 0.4 * vOcc);
        col += vec3(1.0, 0.96, 0.88) * 0.02;
""" + h[b:]
# ---- 8. under the leaves, a smooth body of the leaves' own colour, so the clipped crown reads as one full form with no holes
rep2("  puffs.renderOrder = 0; scene.add(puffs);", """  puffs.renderOrder = 0; scene.add(puffs);
  {
    const coreMat = new THREE.ShaderMaterial({
      uniforms: { ...shared, uRain: { value: RAINBOW.map(c => new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.08)) } },
      vertexShader: VS_COMMON.replace('void main(){', 'attribute vec4 aRain; varying vec4 vRain;\\n  void main(){ vRain = aRain;'),
      fragmentShader: FS_HEAD + `
        uniform vec3 uRain[6]; varying vec4 vRain;
        void main(){
          vec3 base = vCol;
          if (vRain.x > 0.5) { float x = clamp((vWPos.y - vRain.z) / max(0.01, vRain.w - vRain.z), 0.0, 1.0) * 5.0 + vRain.y;
            float f = floor(x); base = mix(uRain[int(mod(f, 6.0))], uRain[int(mod(f + 1.0, 6.0))], x - f); }
          vec3 n = normalize(vN), V = normalize(vViewDir), L = normalize(vec3(0.35, 1.0, 0.45));
          // from afar the leaves merge into this body: give it their grain, many small faces each catching the light its own way
          vec3 ax = normalize(cross(n, abs(n.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), ay = cross(n, ax);
          vec2 cu = vec2(dot(vWPos, ax), dot(vWPos, ay)) / 0.3;
          vec2 ci = floor(cu), cf = fract(cu) - 0.5;
          float hh = fract(sin(dot(ci, vec2(127.1, 311.7))) * 43758.5453), hk = fract(sin(dot(ci, vec2(269.5, 183.3))) * 43758.5453);
          float grain = smoothstep(14.0, 40.0, vDepth) * (1.0 - smoothstep(70.0, 230.0, vDepth));
          n = normalize(n + (ax * (hh - 0.5) + ay * (hk - 0.5)) * 0.8 * grain);
          vec3 R = reflect(-V, n);
          vec3 env = mix(vec3(1.0, 0.92, 0.76), vec3(0.97, 1.0, 1.06), smoothstep(-0.3, 0.6, R.y));
          vec3 col = base * env * (0.76 + 0.3 * max(dot(n, L), 0.0) + 0.06 * n.y) + base * 0.06;
          col *= 0.92 + 0.16 * hh * grain;
          col += base * 0.25 * pow(1.0 - max(dot(n, V), 0.0), 2.0);
          col += mix(vec3(1.0, 0.97, 0.9), base, 0.3) * pow(max(dot(R, L), 0.0), 40.0) * 0.8 * grain;
          gl_FragColor = vec4(applyFog(col), 0.94);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: true,
    });
    const byKey = new Map();
    padList.forEach(P => { const k = P.shp + P.pi; if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(P); });
    byKey.forEach(list => {
      const prof = SHAPES[list[0].shp].pads[list[0].pi].prof;
      let Rm = 0; for (const [r] of prof) Rm = Math.max(Rm, r);
      const cy = (prof[0][1] + prof[prof.length - 1][1]) / 2, ins = Math.min(0.16, Rm * 0.3);
      const pts = prof.map(([r, y]) => new THREE.Vector2(Math.max(0, r - ins), y + (y < cy ? ins * 0.7 : -ins * 0.7)));
      const g = new THREE.LatheGeometry(pts, LOW ? 12 : 20);
      const mesh = new THREE.InstancedMesh(g, coreMat, list.length);
      const rain = new Float32Array(list.length * 4);
      list.forEach((P, i) => { const tr = P.tr, LK = LEAF_KINDS[tr.leafK];
        m.compose(v(tr.x, 0, tr.z), q.setFromAxisAngle(UP, 0), sc.setScalar(tr.s)); mesh.setMatrixAt(i, m);
        if (LK.c) mesh.setColorAt(i, cA.set(LK.c).multiplyScalar(0.96));
        else if (tr.shape === 'tiers') mesh.setColorAt(i, cA.set(RAINBOW[(P.pi + tr.j) % 6]).lerp(WHITE, 0.08));
        else { mesh.setColorAt(i, cA.set('#ffffff')); rain.set([1, tr.j * 0.7, P.y0, P.y1], i * 4); }
      });
      g.setAttribute('aRain', new THREE.InstancedBufferAttribute(rain, 4));
      mesh.renderOrder = 0; scene.add(mesh);
    });
  }""")
open(dst, 'w').write(h)
print('leaves ok')

h = open(dst).read()
old_a = "        body = mix(mix(body, vec3(1.0), 0.3), body * mix(vec3(1.0), base * 1.25, 0.22), smoothstep(0.2, 0.9, ndv));"
new_a = """        // clear at its edges like glass, deep in its own jewel colour where one looks through the most stone
        vec3 clear = mix(seen, vec3(1.0), 0.35) * mix(vec3(1.0), base, 0.28);
        vec3 deep = base * seen * mix(vec3(1.0), base, 0.3) * 1.08;
        body = mix(clear, deep, smoothstep(0.35, 0.95, ndv));"""
assert h.count(old_a) == 1; h = h.replace(old_a, new_a)
old_b = "        col += vec3(1.0, 0.98, 0.94) * sp * 0.85 + mix(base, vec3(1.0), 0.6) * pow(max(dot(R, Lk), 0.0), 7.0) * 0.16;"
new_b = """        col += vec3(1.0, 0.98, 0.94) * (pow(max(dot(R, Lk), 0.0), 140.0) * 1.5 + sp * 0.5) + mix(base, vec3(1.0), 0.6) * pow(max(dot(R, Lk), 0.0), 7.0) * 0.14;
        // where the stone's faces turn away, light splits into a faint rainbow, as at the edge of a cut crystal
        col += (0.5 + 0.5 * cos(6.2832 * (f * 1.6 + vec3(0.0, 0.33, 0.67)))) * f * 0.16 * near;"""
assert h.count(old_b) == 1; h = h.replace(old_b, new_b)
open(dst, 'w').write(h)
print('crystal ok')
# ---- 9. the Buddhas, bodhisattvas and 聲聞 seated on the ground: twice the size (the figures in the sky are left as they are)
h = open(dst).read()
for old, new in [
  ("  const HB = 1.85, HP = 1.6;", "  const HB = 3.7, HP = 3.2;"),
  ("    const cx = tr.x + nx * 2.9, cz = tr.z + nz * 2.9, yaw = Math.atan2(nx, nz);", "    const cx = tr.x + nx * 6.0, cz = tr.z + nz * 6.0, yaw = Math.atan2(nx, nz);"),
  ("    slots.push({ x: cx + lx * 2.25 - nx * 0.5, z: cz + lz * 2.25 - nz * 0.5, H: HP, yaw, kind: 'guanyin' });", "    slots.push({ x: cx + lx * 4.5 - nx * 1.0, z: cz + lz * 4.5 - nz * 1.0, H: HP, yaw, kind: 'guanyin' });"),
  ("    slots.push({ x: cx - lx * 2.25 - nx * 0.5, z: cz - lz * 2.25 - nz * 0.5, H: HP, yaw, kind: 'shizhi' });", "    slots.push({ x: cx - lx * 4.5 - nx * 1.0, z: cz - lz * 4.5 - nz * 1.0, H: HP, yaw, kind: 'shizhi' });"),
  ("{ let nt = null, nd = 4.6; for (const q of treeTriads)", "{ let nt = null, nd = 8.5; for (const q of treeTriads)"),
  ("    if (Math.abs(x) < 12 || Math.abs(z) < 12) return false;                 // the four golden paths, kept clear of the ring", "    if (Math.abs(x) < 20 || Math.abs(z) < 20) return false;                 // the four golden paths, kept clear of the ring"),
  ("    for (const t of trees) if (Math.hypot(x - t.x, z - t.z) < 11) return false;", "    for (const t of trees) if (Math.hypot(x - t.x, z - t.z) < 17) return false;"),
  ("    for (const tw of towers) if (Math.hypot(x - tw.x, z - tw.z) < tw.r + 11) return false;", "    for (const tw of towers) if (Math.hypot(x - tw.x, z - tw.z) < tw.r + 17) return false;"),
  ("    for (const a of ASSEMBLY) if (Math.hypot(x - a.x, z - a.z) < 26) return false;", "    for (const a of ASSEMBLY) if (Math.hypot(x - a.x, z - a.z) < 42) return false;"),
  ("if (nearGradePool(x, z, 14) || toBuddha(x, z, 12)) return false;", "if (nearGradePool(x, z, 22) || toBuddha(x, z, 20)) return false;"),
  ("    slots.push({ x: g.x, z: g.z, H: 1.9, yaw: Math.atan2(-g.x, -g.z), kind: 'teach', seatY: 0.6 });", "    slots.push({ x: g.x, z: g.z, H: 3.8, yaw: Math.atan2(-g.x, -g.z), kind: 'teach', seatY: 1.2 });"),
  ("    const R = 4.9 + g.n * 0.2;", "    const R = 9.8 + g.n * 0.4;"),
  ("      slots.push({ x: sx, z: sz, H: 1.52 + rnd() * 0.1, yaw:", "      slots.push({ x: sx, z: sz, H: 3.04 + rnd() * 0.2, yaw:"),
  ("new THREE.CylinderGeometry(0.13, 0.23, 0.62, 14, 1, true)", "new THREE.CylinderGeometry(0.26, 0.46, 1.24, 14, 1, true)"),
  ("ASSEMBLY.forEach((g, i) => stem.setMatrixAt(i, new THREE.Matrix4().makeTranslation(g.x, 0.31, g.z)));", "ASSEMBLY.forEach((g, i) => stem.setMatrixAt(i, new THREE.Matrix4().makeTranslation(g.x, 0.62, g.z)));"),
  ("  for (const g of ASSEMBLY) if (Math.hypot(x - g.x, z - g.z) < 10) return ['assembly'", "  for (const g of ASSEMBLY) if (Math.hypot(x - g.x, z - g.z) < 18) return ['assembly'"),
  ("    if (ok(x, z)) ASSEMBLY.push(", "    if (ok(x, z)) ASSEMBLY.push("),
]:
    assert h.count(old) == 1, old[:70]
    h = h.replace(old, new)
h = h.replace("  window.__TREEKIT = { TRUNK_JEWELS", "  window.__ASM = () => ASSEMBLY.map(a => [Math.round(a.x), Math.round(a.z), a.n]);\n  window.__TREEKIT = { TRUNK_JEWELS", 1) if False else h
open(dst, 'w').write(h)
print('figures ok')
