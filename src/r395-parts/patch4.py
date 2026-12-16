# r394 on top of patch3's output: the Buddha's face (eye tails lifted, a higher forehead), the trunk's water spiral taken off,
# a truly clear 琉璃地 with real 金剛七寶金幢 modelled in Blender standing beneath it, and the golden roads kept clear.
import sys
src, dst = sys.argv[1], sys.argv[2]
h = open(src).read()
def rep(old, new, n=1):
    global h
    assert h.count(old) == n, (h.count(old), old[:90]); h = h.replace(old, new)

# ---- 1. the face: the outer corners of the eyes lifted (the long eyes of the images, rising toward the temples), a higher forehead
rep("""      fp.setXYZ(i, x, y, z); }
    if (nrm) { const n1 = geomN()""", """      if (!bodhi) {   // the Buddha: the long eyes rise toward the temples at their outer ends (眼尾上挑), the brows above them a little too
        const ex = ax - 0.033, outer = sm(0.004, 0.03, ex) * (1 - sm(0.062, 0.074, ax));
        y += EYE_LIFT * outer * Math.exp(-(((y - 0.774) / 0.013) ** 2)) * fz;
        y += EYE_LIFT * 0.45 * outer * Math.exp(-(((y - 0.792) / 0.01) ** 2)) * fz;
      }
      fp.setXYZ(i, x, y, z); }
    if (nrm) { const n1 = geomN()""")
rep("  const SOFT_FACE = {};", "  const SOFT_FACE = {}, EYE_LIFT = 0.0078;")
rep("const HLT = [[0, 0.808], [0.45, 0.804], [0.85, 0.794], [1.15, 0.79], [1.45, 0.806],", "const HLT = [[0, 0.851], [0.45, 0.846], [0.85, 0.828], [1.15, 0.81], [1.45, 0.809],")

# ---- 2. no water spiral round the trunks
rep("  const flowTrees = trees.filter(t => t.row < (LOW ? 2 : 4));", "  const flowTrees = [];")
rep("  const flowTrees = trees.filter(t => t.flow); window.__flowTrees = flowTrees;", "  const flowTrees = []; window.__flowTrees = flowTrees;")

# ---- 3. the ground made truly clear, the painted pillars in it taken out (real ones stand below)
rep("        for (int k = 0; k < ${LOW ? 7 : 14}; k++) {\n          vec2 c = cell * SP;", "        for (int k = 0; k < 0; k++) {\n          vec2 c = cell * SP;")
old = "        col += vec3(1.0, 0.8, 0.45) * 0.1 * (1.0 - smoothstep(rwid, rwid + 1.6, rd)) * (1.0 - road);"
i = h.index(old); j = h.index("gl_FragColor = vec4(applyFog(col), 1.0);", i)
h = h[:j] + """// 琉璃地, 內外映徹: looking down, one sees through the clear jewel to the golden pillars far beneath; the gold roads and cords stay solid
        float see = SEE_MAX * smoothstep(0.12, 0.7, V.y) * (1.0 - smoothstep(45.0, 95.0, vDepth)) * (1.0 - road) * (1.0 - 0.85 * cord) * (1.0 - 0.75 * (1.0 - smoothstep(22.0, 34.0, sq)));
        gl_FragColor = vec4(applyFog(col), 1.0 - see);""".replace("SEE_MAX", "0.55") + h[j + len("gl_FragColor = vec4(applyFog(col), 1.0);"):]
rep("  MIRROR.ground = new THREE.Mesh(g, m); MIRROR.px = m.uniforms.uReflPx.value;",
    "  m.transparent = true; m.depthWrite = true;\n  MIRROR.ground = new THREE.Mesh(g, m); MIRROR.px = m.uniforms.uReflPx.value; MIRROR.ground.renderOrder = -1;")
parts = open('p3/pillar_parts.js').read()
pillars = parts + r"""
/* ---------- 金剛七寶金幢 (觀經第三觀): 下有金剛七寶金幢，擎琉璃地。其幢八方，八楞具足，一一方面百寶所成，一一寶珠有千光明 ----------
   Real pillars under the clear ground, modelled in Blender: eight faces, eight cut edges, rings of gold every few metres, every face
   set with jewels, a stepped capital holding up the ground with one great jewel. They stand on a grid round the walker and move with
   them a grid step at a time, so the field of pillars seems endless; far beneath, a calm golden light. */
(() => {
  const SP = 14, TOPY = -2.6, RAD = LOW ? 49 : 80;
  const bodyG = new THREE.BufferGeometry();
  const bp = new Float32Array(PILLAR_PARTS.p.length); for (let i = 0; i < bp.length; i++) bp[i] = PILLAR_PARTS.p[i] / 100;
  bodyG.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const kb = new Float32Array(bp.length / 3 * 2); for (let t = 0; t < PILLAR_PARTS.k.length; t++) for (let j = 0; j < 3; j++) { kb[(t * 3 + j) * 2] = PILLAR_PARTS.k[t]; kb[(t * 3 + j) * 2 + 1] = PILLAR_PARTS.b[t]; }
  bodyG.setAttribute('aKB', new THREE.BufferAttribute(kb, 2)); bodyG.computeVertexNormals();
  bodyG.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(bp.length / 3 * 2), 2));
  const gemG = new THREE.BufferGeometry(); const gp = new Float32Array(PILLAR_GEM.p.length); for (let i = 0; i < gp.length; i++) gp[i] = PILLAR_GEM.p[i] / 100;
  gemG.setAttribute('position', new THREE.BufferAttribute(gp, 3)); gemG.computeVertexNormals(); gemG.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(gp.length / 3 * 2), 2));
  const deepFrag = `
    // far beneath: no darkness, the pillars go down into a calm golden light
    vec3 deepLight(vec3 c){ float d = smoothstep(6.0, 44.0, -vWPos.y); return mix(c, vec3(1.0, 0.86, 0.6) * 1.05, d * 0.82); }`;
  const bodyMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: VS_COMMON.replace('void main(){', 'attribute vec2 aKB; varying vec2 vKB;\n  void main(){ vKB = aKB;'),
    fragmentShader: FS_HEAD + deepFrag + `
      varying vec2 vKB;
      vec3 jewelOf(float h){
        return h < 0.143 ? vec3(0.32, 0.56, 1.0) : h < 0.286 ? vec3(0.78, 0.9, 1.0) : h < 0.429 ? vec3(1.0, 0.5, 0.6)
             : h < 0.571 ? vec3(0.74, 0.52, 1.0) : h < 0.714 ? vec3(1.0, 0.74, 0.34) : h < 0.857 ? vec3(0.34, 0.9, 0.74) : vec3(1.0, 0.95, 0.88);
      }
      void main(){
        vec3 n = normalize(vN), V = normalize(vViewDir), R = reflect(-V, n);
        vec3 L = normalize(vec3(0.15, 0.5, -1.0));
        // polished gold: what it mirrors is the golden light below and the clear jewel above
        vec3 env = mix(vec3(1.0, 0.8, 0.5), vec3(1.0, 0.97, 0.88), smoothstep(-0.6, 0.6, R.y));
        vec3 gold = vec3(1.0, 0.76, 0.32);
        vec3 col = gold * env * (0.84 + 0.3 * max(dot(n, L), 0.0) + 0.14 * abs(n.y)) + vec3(1.0, 0.95, 0.78) * pow(max(dot(R, L), 0.0), 30.0) * 0.7;
        // light held within the gold: a soft glow at its turning edges and slow bands of light rising up the shaft
        col += vec3(1.0, 0.86, 0.52) * 0.42 * pow(1.0 - max(dot(n, V), 0.0), 2.0);
        col += gold * 0.1 * (0.5 + 0.5 * sin(vWPos.y * 0.7 + uTime * 0.5));
        if (vKB.x > 1.5) {   // the great jewel on the capital: deep and clear, a thousand lights in it
          vec3 jc = jewelOf(fract(sin(dot(floor(vWPos.xz / 14.0 + 0.5), vec2(12.9898, 78.233))) * 43758.5453));
          col = jc * (0.75 + 0.45 * pow(1.0 - abs(dot(n, V)), 1.5)) + vec3(1.0) * pow(max(dot(R, L), 0.0), 60.0) * 0.9 + jc * 0.35;
        } else if (vKB.x > 0.5) col = mix(col, col * 1.15 + vec3(0.08, 0.06, 0.02), 0.6);   // the rings and the capital, brighter gold
        gl_FragColor = vec4(applyFog(deepLight(col)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const gemMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: VS_COMMON,
    fragmentShader: FS_HEAD + deepFrag + `
      void main(){
        vec3 n = normalize(vN), V = normalize(vViewDir), R = reflect(-V, n), L = normalize(vec3(0.15, 0.5, -1.0));
        float f = pow(1.0 - abs(dot(n, V)), 1.4);
        // 一一寶珠有千光明: each jewel lit from within, clear at its edge, a bright point on its face
        vec3 col = vCol * (0.95 + 0.5 * f) + mix(vCol, vec3(1.0), 0.6) * pow(max(dot(R, L), 0.0), 40.0) * 0.9 + vCol * 0.25;
        gl_FragColor = vec4(applyFog(deepLight(col)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  // the grid of pillars that stays round the walker
  const cells = []; const NR = Math.ceil(RAD / SP);
  for (let i = -NR; i <= NR; i++) for (let j = -NR; j <= NR; j++) if (Math.hypot(i, j) * SP <= RAD) cells.push([i, j, Math.hypot(i, j) * SP <= RAD * 0.62]);
  const body = new THREE.InstancedMesh(bodyG, bodyMat, cells.length);
  // jewels: in every ring one on each face; between the rings small ones down each face (only on the nearer pillars of a phone)
  const apo = 1.9 * Math.cos(Math.PI / 8), RINGS = 6, GEMS = [];
  for (let r = 0; r < RINGS; r++) { const y = -4.2 - 6.5 * r;
    for (let k = 0; k < 8; k++) { GEMS.push({ y, k, rad: apo * 1.12 * 0.96 + 0.03, s: [0.36, 0.36, 0.3], c: r % 7, big: 1 });
      if (r < RINGS - 1) for (let jj = 0; jj < 3; jj++) GEMS.push({ y: y - 1.6 - jj * 1.65, k, rad: apo * 0.985 + 0.02, s: [0.17, 0.17, 0.24], c: (r * 3 + jj + k) % 7, big: 0 }); } }
  const nearCells = cells.filter(c => c[2]).length;
  const nGem = LOW ? cells.length * 48 + 0 : nearCells * GEMS.length + (cells.length - nearCells) * 48;
  const gems = new THREE.InstancedMesh(gemG, gemMat, nGem);
  const JC = ['#5a8cff', '#c6e4ff', '#ff7088', '#b58cff', '#ffbe55', '#55e6b8', '#fff2dc'].map(c => new THREE.Color(c));
  const m4 = new THREE.Matrix4(), xa = new THREE.Vector3(), ya = new THREE.Vector3(), za = new THREE.Vector3(0, 1, 0), pos = new THREE.Vector3(), sc3 = new THREE.Vector3(), qq = new THREE.Quaternion();
  let lastI = 1e9, lastJ = 1e9;
  const place = () => {
    const ci = Math.round(camera.position.x / SP), cj = Math.round(camera.position.z / SP);
    if (ci === lastI && cj === lastJ) return; lastI = ci; lastJ = cj;
    let g = 0;
    cells.forEach(([i, j, near], n) => {
      const X = (ci + i) * SP, Z = (cj + j) * SP;
      m4.makeTranslation(X, TOPY, Z); body.setMatrixAt(n, m4);
      const hsh = Math.abs(Math.sin((ci + i) * 12.9898 + (cj + j) * 78.233) * 43758.5453) % 1, c0 = Math.floor(hsh * 7);
      for (const G of GEMS) { if (!G.big && (LOW || !near)) continue;
        const a = G.k / 8 * Math.PI * 2; ya.set(Math.cos(a), 0, Math.sin(a)); xa.set(-Math.sin(a), 0, Math.cos(a));
        m4.makeBasis(xa, ya, za); qq.setFromRotationMatrix(m4);
        pos.set(X + ya.x * G.rad, TOPY + G.y, Z + ya.z * G.rad); sc3.set(G.s[0], G.s[1], G.s[2]);
        m4.compose(pos, qq, sc3); gems.setMatrixAt(g, m4); gems.setColorAt(g, JC[(G.c + c0) % 7]); g++; }
    });
    body.instanceMatrix.needsUpdate = true; gems.instanceMatrix.needsUpdate = true; if (gems.instanceColor) gems.instanceColor.needsUpdate = true;
    body.computeBoundingSphere(); gems.computeBoundingSphere();
  };
  body.frustumCulled = false; gems.frustumCulled = false;
  place(); scene.add(body); scene.add(gems); MIRROR.hide.push(body, gems);
  // far beneath the pillars, the golden light they stand in
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { ...shared }, vertexShader: VS_COMMON,
    fragmentShader: FS_HEAD + `void main(){ vec2 q = fract(vWPos.xz / 14.0 + 0.5) - 0.5; float g = exp(-dot(q, q) * 18.0);
      gl_FragColor = vec4(vec3(1.0, 0.86, 0.6) * 1.05 + vec3(0.06, 0.05, 0.02) * g, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
  bed.position.y = -47; scene.add(bed); MIRROR.hide.push(bed);
  window.__underTick = place; window.__ground = MIRROR.ground; window.__bed = bed;
  window.__pillars = { body, gems, n: cells.length, nGem };
})();
"""
# set it in just after the ground is made
anchor = "  scene.add(MIRROR.ground);\n"
k = h.index(anchor)
# find the end of the enclosing block: insert after the line that closes the ground's block
end = h.index("\n", h.index("}", k + len(anchor)))
h = h[:end + 1] + pillars + h[end + 1:]
rep("  MIRROR.render();\n  composer.render(dt);", "  if (window.__underTick) window.__underTick();\n  MIRROR.render();\n  composer.render(dt);")

# ---- 4. the golden roads kept clear: every pool (and the place of the thrones) is a block of its own framed by a golden road,
#         the straight roads end at the frame; trees stand in true rows beside the roads; nothing stands on a road
rep("const WATER_Y = -0.3, FLOOR_Y = -1.2;", """const WATER_Y = -0.3, FLOOR_Y = -1.2;
// 黃金為道: roads every 48 paces, wider every 96, widest through the middle. Each pool, and the place of the thrones, is framed by
// a golden road FG paces out from its edge; inside a frame the straight roads give way. Nothing stands on a road.
const FG = 6, FW = 3.2;
const FRAMES = [{ x: 0, z: 0, hx: P, hz: P }, ...GRADE_POOLS, { x: 0, z: -136, hx: 60, hz: 60 }];
const frameD = (x, z, f) => { const qx = Math.abs(x - f.x) - f.hx, qz = Math.abs(z - f.z) - f.hz; return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0); };
const roadHW = c => c === 0 ? 4.6 : (Math.round(c / 48) % 2 === 0 ? 3.2 : 1.4);
const onRoad = (x, z, m = 0) => {
  let inside = false;
  for (const f of FRAMES) { const d = frameD(x, z, f); if (Math.abs(d - (FG + FW)) < FW + m) return true; if (d < FG) inside = true; }
  if (inside) return false;
  for (const c of [x, z]) { const L = Math.round(c / 48) * 48; if (Math.abs(c - L) < roadHW(L) + m) return true; }
  return false;
};
// within a frame (the pool, its steps and banners, and the road round it)
const inFrame = (x, z, m = 0) => FRAMES.some(f => frameD(x, z, f) < FG + 2 * FW + m);
window.__roads = { onRoad, inFrame, FRAMES };""")
rep("        float rdn = min(rr.x, rr.y), rwid = rr.x < rr.y ? wv.x : wv.y, rd = rdn * rwid;", """        float rdn = min(rr.x, rr.y), rwid = rr.x < rr.y ? wv.x : wv.y;
        // each pool, and the place of the thrones, is a block of its own framed by a golden road; the straight roads end at the frame
        float re = rdn * rwid - rwid;   // how far outside the nearest road's edge (negative: on it)
        float eG = re, eR = 99.0; bool onRing = false;
        for (int i = 0; i < ${FRAMES.length}; i++) {
          vec4 F = uFrames[i]; vec2 dq = abs(p - F.xy) - F.zw;
          float fd = length(max(dq, 0.0)) + min(max(dq.x, dq.y), 0.0);
          float er = abs(fd - ${(FG + FW).toFixed(2)}) - ${FW.toFixed(2)};
          eR = min(eR, er);
          if (fd < ${FG.toFixed(2)}) eG = 99.0;
          if (fd < ${FG.toFixed(2)} || er < re) { re = er; rwid = ${FW.toFixed(2)}; onRing = true; }
        }
        // where a straight road meets the road round a pool, the two run together into one plain golden square, with no lines across it
        float ovl = 1.0 - smoothstep(-0.6, 0.2, max(eG, eR));
        rdn = (re + rwid) / rwid;
        float rd = rdn * rwid;""")
rep("      uniform sampler2D uRefl; uniform mat4 uReflMat; uniform float uReflOn; uniform vec2 uReflPx;\n      float hash(vec2 p)",
    "      uniform sampler2D uRefl; uniform mat4 uReflMat; uniform float uReflOn; uniform vec2 uReflPx; uniform vec4 uFrames[${FRAMES.length}];\n      float hash(vec2 p)")
rep("        rim *= 1.0 - smoothstep(0.04, 0.2, rf);", "        rim *= 1.0 - smoothstep(0.04, 0.2, rf);\n        rim *= 1.0 - ovl;")
rep("        vec2 crown = rr.x < rr.y ? vec2(sx.x / rwid, 0.0) : vec2(0.0, sx.y / rwid);", "        vec2 crown = onRing ? vec2(0.0) : (rr.x < rr.y ? vec2(sx.x / rwid, 0.0) : vec2(0.0, sx.y / rwid));")
rep("uReflOn: { value: MIRROR.rt ? 1 : 0 }, uReflPx: { value: new THREE.Vector2(1 / 640, 1 / 360) } },",
    "uReflOn: { value: MIRROR.rt ? 1 : 0 }, uReflPx: { value: new THREE.Vector2(1 / 640, 1 / 360) }, uFrames: { value: FRAMES.map(f => new THREE.Vector4(f.x, f.z, f.hx, f.hz)) } },")
# trees: seven rows that line the roads, the same places in every row
rep("const TREE_ROWS = [42, 54, 90, 102, 138, 150, 186];", "const TREE_ROWS = [42, 54, 88, 104, 138, 150, 184];")
rep("  const spacing = 32;\n  const ts = []; for (let t = 16; t <= 190; t += spacing) ts.push(t, -t);",
    "  const spacing = 24;\n  const ts = []; for (let t = 12; t <= 190; t += spacing) ts.push(t, -t);")
rep("if (nearGradePool(X, Z, 7) || toBuddha(X, Z, 9)) continue; }", "if (inFrame(X, Z, 3.6) || onRoad(X, Z, 3.6) || toBuddha(X, Z, 9)) continue; }")
# railings: on the side of each row away from its road, open wherever a road passes
rep("const RAIL_RINGS = TREE_ROWS.map(R => R - 3.5);", "const RAIL_RINGS = TREE_ROWS.map(R => { const L = Math.round(R / 48) * 48; return R + (R < L ? -3.5 : 3.5); });")
rep("|| nearGradePool(dx * R + tx * t, dz * R + tz * t, 3) || toBuddha(dx * R + tx * t, dz * R + tz * t, 6)) { prev = null; continue; }",
    "|| inFrame(dx * R + tx * t, dz * R + tz * t, 0.6) || onRoad(dx * R + tx * t, dz * R + tz * t, 0.8) || toBuddha(dx * R + tx * t, dz * R + tz * t, 6)) { prev = null; continue; }")
# nets: not across a road
rep("      const d = Math.hypot(B.c.x - A.c.x, B.c.z - A.c.z); if (d > 34) continue;   // leave the paths open",
    "      const d = Math.hypot(B.c.x - A.c.x, B.c.z - A.c.z); if (d > 34) continue;   // leave the paths open\n      if ([0.25, 0.5, 0.75].some(u => onRoad(A.c.x + (B.c.x - A.c.x) * u, A.c.z + (B.c.z - A.c.z) * u, 0.5))) continue;   // and never across a road")
# the three lotuses under each tree: on the side away from the road
rep("    const a = tr.side * Math.PI / 2, nx = -Math.sin(a), nz = -Math.cos(a);   // facing inward, toward the path",
    "    const RR = TREE_ROWS[tr.row], LL = Math.round(RR / 48) * 48, fl = RR < LL ? 1 : -1;\n    const a = tr.side * Math.PI / 2, nx = -Math.sin(a) * fl, nz = -Math.cos(a) * fl;   // facing away from the tree, on the side away from the road")
rep("    const cx = tr.x + nx * 6.0, cz = tr.z + nz * 6.0, yaw = Math.atan2(nx, nz);\n    treeTriads.push({ x: cx, z: cz });",
    "    const cx = tr.x + nx * 6.0, cz = tr.z + nz * 6.0, yaw = Math.atan2(nx, nz);\n    if ([0, 1, -1].some(k => { const sx = cx + lx * 4.5 * k, sz = cz + lz * 4.5 * k; return onRoad(sx, sz, 2.4) || inFrame(sx, sz, 2.4); })) return;\n    treeTriads.push({ x: cx, z: cz });")
rep("    for (const t of trees) if (Math.hypot(x - t.x, z - t.z) < 17) return false;", "    for (const t of trees) if (Math.hypot(x - t.x, z - t.z) < 17) return false;\n    if (onRoad(x, z, 14.5) || inFrame(x, z, 14.5)) return false;")

rep("    m.instanceColor.needsUpdate = true; scene.add(m); return m;", "    if (m.instanceColor) m.instanceColor.needsUpdate = true; scene.add(m); return m;")
# ---- 5. 天雨曼陀羅華 in every size: many small and middling blossoms, fewer great ones
rep("      rnd.set([Math.random(), Math.random(), Math.random(), K.big * (0.9 + Math.random() * 0.2)], i * 4);",
    """      const sz = Math.random(), mix = sz < 0.5 ? 0.42 + sz * 0.3 : sz < 0.84 ? 0.7 + (sz - 0.5) * 0.6 : 1.0 + (sz - 0.84) * 1.6;   // half small, a third middling, a sixth great
      rnd.set([Math.random(), Math.random(), Math.random(), K.big * mix], i * 4);""")
rep("  const N = LOW ? 900 : 2600, TILE = 30;", "  const N = LOW ? 1150 : 3400, TILE = 30;")

# the ground is a few huge triangles: the direction to the eye has to be found at each point, not spread from the corners,
# or looking straight down still reads as a grazing look (all mirror, nothing seen through)
rep("        vec3 V = normalize(vViewDir);\n        float near = 1.0 - smoothstep(30.0, 120.0, vDepth);", "        vec3 V = normalize(cameraPosition - vWPos);\n        float near = 1.0 - smoothstep(30.0, 120.0, vDepth);")

rep("        float across = rd / rwid;", "        float across = mix(rd / rwid, 0.45, ovl);")

# the edge's softening is measured on the distance to the nearest edge, which runs on smoothly where two roads meet
rep("        float rf = fwidth(rd) * 1.2;", "        float rf = min(fwidth(re) * 1.2, 0.08 + vDepth * 0.03);")

# the towers beyond the seventh row stand clear of the roads too
rep("    if (nearGradePool(x, z, rr + 6)) continue;\n", "    if (nearGradePool(x, z, rr + 6) || onRoad(x, z, rr + 2) || inFrame(x, z, rr)) continue;\n")
rep("    if (nearGradePool(x, z, 30) || TREE_ROWS.some(", "    if (onRoad(x, z, 20) || nearGradePool(x, z, 30) || TREE_ROWS.some(")

open(dst, 'w').write(h)
print('patch4 ok')
