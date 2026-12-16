import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, count=1):
    global s
    n = s.count(old); assert n == count, (old[:90], n); s = s.replace(old, new)

# 黃金為道, straight: great avenues on every odd multiple of 48 paces, lesser roads on the even ones, no road bending round a pool.
# Each pool fills one whole block of the great avenues, at its centre; the lesser roads that would cross that block are left out.
rep("const P = 24;           // pool half-size", "const P = 36;           // pool half-size: each pool fills the block of the great avenues it stands in")
rep("const GRADE_AT = [[-78, -24], [78, -24], [-152, 64], [152, 64], [62, 178], [-222, 182], [222, 182], [-64, 276]];",
    "const GRADE_AT = [[-96, 0], [96, 0], [0, 192], [-192, 96], [192, 96], [0, 384], [-192, 288], [192, 288]];")
rep(".map((name, i) => ({ name, g: i + 1, x: GRADE_AT[i][0], z: GRADE_AT[i][1], hx: 24, hz: 24 }));",
    ".map((name, i) => ({ name, g: i + 1, x: GRADE_AT[i][0], z: GRADE_AT[i][1], hx: P, hz: P }));")
rep("const roadHW = c => c === 0 ? 4.6 : (Math.round(c / 48) % 2 === 0 ? 3.2 : 1.4);",
    "const roadHW = c => (Math.abs(Math.round(c / 48)) % 2 === 1 ? 3.2 : 1.4);\n"
    "// the blocks given whole to a pool, or to the thrones: no lesser road crosses them\n"
    "const BLOCKS = [{ x: 0, z: 0 }, ...GRADE_POOLS, { x: 0, z: -96 }];\n"
    "const inBlock = (x, z) => BLOCKS.some(b => Math.abs(x - b.x) < 48 && Math.abs(z - b.z) < 48);")
rep("""  let inside = false;
  for (const f of FRAMES) { const d = frameD(x, z, f); if (Math.abs(d - (FG + FW)) < FW + m) return true; if (d < FG) inside = true; }
  if (inside) return false;
  for (const c of [x, z]) { const L = Math.round(c / 48) * 48; if (Math.abs(c - L) < roadHW(L) + m) return true; }
  return false;""",
"""  const blk = inBlock(x, z);
  for (const c of [x, z]) { const L = Math.round(c / 48) * 48, hw = roadHW(L); if (blk && hw < 2) continue; if (Math.abs(c - L) < hw + m) return true; }
  return false;""")
rep("window.__roads = { onRoad, inFrame, FRAMES };", "window.__roads = { onRoad, inFrame, FRAMES, BLOCKS };")
# the ground shader
rep("uFrames: { value: FRAMES.map(f => new THREE.Vector4(f.x, f.z, f.hx, f.hz)) }", "uFrames: { value: BLOCKS.map(f => new THREE.Vector4(f.x, f.z, 48, 48)) }")
rep("uniform vec4 uFrames[${FRAMES.length}];", "uniform vec4 uFrames[${BLOCKS.length}];")
rep("vec2 rq = abs(mod(p + 24.0, 48.0) - 24.0), mq = abs(mod(p + 48.0, 96.0) - 48.0);",
    "vec2 rq = abs(mod(p + 24.0, 48.0) - 24.0), mq = abs(mod(p, 96.0) - 48.0);")
rep("vec2 wv = vec2(mq.x < 24.0 ? (abs(p.x) < 24.0 ? 4.6 : 3.2) : 1.4, mq.y < 24.0 ? (abs(p.y) < 24.0 ? 4.6 : 3.2) : 1.4);",
    "vec2 wv = vec2(mq.x < 24.0 ? 3.2 : 1.4, mq.y < 24.0 ? 3.2 : 1.4);\n"
    "        vec2 rq0 = rq; bool blk = false;\n"
    "        for (int i = 0; i < ${BLOCKS.length}; i++) { vec2 dq = abs(p - uFrames[i].xy); if (dq.x < 48.0 && dq.y < 48.0) blk = true; }\n"
    "        if (blk) { if (wv.x < 2.0) rq.x = 999.0; if (wv.y < 2.0) rq.y = 999.0; }")
i = s.index("        float eG = re, eR = 99.0; bool onRing = false;")
j = s.index("        float ovl = 1.0 - smoothstep(-0.6, 0.2, max(eG, eR));")
s = s[:i] + "        float eG = re, eR = 99.0; bool onRing = false;\n        // where two roads cross, one plain golden square\n" + s[j:]
rep("float ovl = 1.0 - smoothstep(-0.6, 0.2, max(eG, eR));", "float ovl = 1.0 - smoothstep(-0.6, 0.2, max(rq.x - wv.x, rq.y - wv.y));")
rep("vec2 sx = vec2(mod(p.x + 24.0, 48.0) - 24.0, mod(p.y + 24.0, 48.0) - 24.0);", "vec2 sx = vec2(mod(p.x + 24.0, 48.0) - 24.0, mod(p.y + 24.0, 48.0) - 24.0); sx = clamp(sx, -wv, wv);")
rep("jewel = mix(jewel, vec3(1.0, 0.72, 0.3), 0.4 * (1.0 - smoothstep(22.0, 34.0, sq)));", "jewel = mix(jewel, vec3(1.0, 0.72, 0.3), 0.4 * (1.0 - smoothstep(34.0, 45.0, sq)));")
# 七重行樹: seven rows round the great pool, each pair set a little back from the road between them
rep("const TREE_ROWS = [42, 54, 88, 104, 138, 150, 184];", "const TREE_ROWS = [56, 88, 104, 136, 152, 184, 200];")
rep("// 黃金為道: great avenues every 96 paces, lesser roads every 48 between them; the two through the great pool widest of all",
    "// 黃金為道: straight great avenues every 96 paces, lesser roads every 48 between them; inside a pool's block the lesser roads are left out")
rep("// each pool, and the place of the thrones, is a block of its own framed by a golden road; the straight roads end at the frame\n", "")
open(dst, 'w').write(s); print('patch9 ok')
