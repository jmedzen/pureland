import sys, re
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (old[:80], n)
    s = s.replace(old, new)

# --- 1. trees: the trunk and boughs as cut jewel stems: more faces, a slow spiral to the cuts, tapering upward
i = s.index('  const CRYSTAL_PARTS = {')
j = s.index('\n', i)
stem = r'''
  { // a stem cut as a jewel: N faces turning a little at each ring (so the cuts run in a slow spiral), each ring narrower than the last
    const cutStem = (N, rings, twist) => { const p = [], n = [];
      const at = (i, k) => { const [y, r] = rings[i], a = (k / N + i * twist / N) * 6.283185; return [r * Math.cos(a), y, r * Math.sin(a)]; };
      const tri = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = u[1] * w[2] - u[2] * w[1], ny = u[2] * w[0] - u[0] * w[2], nz = u[0] * w[1] - u[1] * w[0];
        const mx = (a[0] + b[0] + c[0]) / 3, mz = (a[2] + b[2] + c[2]) / 3;
        if (nx * mx + nz * mz < 0) { [b, c] = [c, b]; nx = -nx; ny = -ny; nz = -nz; }
        const l = Math.hypot(nx, ny, nz) || 1; p.push(...a, ...b, ...c); for (let q = 0; q < 3; q++) n.push(nx / l, ny / l, nz / l); };
      for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < N; k++) {
        const a = at(i, k), b = at(i, k + 1), c = at(i + 1, k + 1), d = at(i + 1, k);
        tri(a, b, c); tri(a, c, d); }
      return { p, n }; };
    CRYSTAL_PARTS.trunk = cutStem(12, [[0, 0.98], [0.22, 0.91], [0.5, 0.85], [0.78, 0.8], [1, 0.77]], 0);
    CRYSTAL_PARTS.rod = cutStem(10, [[0, 1.0], [0.3, 0.88], [0.66, 0.75], [1, 0.66]], 0);
  }'''
s = s[:j] + stem + s[j:]

# --- 2. the Buddha's inner robe: soft jade silk without the bars; a few soft gathers only low down, toward the sash
rep("vec3 jade = mix(vec3(0.6, 0.92, 0.8), vec3(0.82, 0.97, 0.9), smoothstep(0.36, 0.5, Q.y)) * (0.88 + 0.12 * pow(0.5 + 0.5 * sin(Q.x * 160.0), 3.0));",
    "vec3 jade = mix(vec3(0.7, 0.93, 0.84), vec3(0.88, 0.98, 0.92), smoothstep(0.36, 0.5, Q.y));")
rep("{ float pl = pow(0.5 + 0.5 * sin(Q.x * 310.0 * (1.0 + 2.2 * max(0.462 - Q.y, 0.0)) + 1.6 * sin(Q.y * 38.0)), 2.0);",
    "{ float pl = mix(0.55, pow(0.5 + 0.5 * sin(Q.x * 120.0 * (1.0 + 1.6 * max(0.462 - Q.y, 0.0)) + 1.6 * sin(Q.y * 38.0)), 1.5), smoothstep(0.5, 0.43, Q.y));")
rep("shade *= mix(1.0, (0.86 + 0.14 * pl)", "shade *= mix(1.0, (0.92 + 0.08 * pl)")
rep("glint += inner * pl * 0.22; base += inner * vec3(0.05, 0.08, 0.07) * pl; }", "glint += inner * pl * 0.12; base += inner * vec3(0.03, 0.05, 0.04) * pl; }")

# --- 1b. gold set along every vertical edge of the cut stem, as a crystal held in a fine gold mount; a little less candy in the colour
rep("        col += vec3(1.0, 0.97, 0.88) * edge * 0.45;\n",
    "        col += vec3(1.0, 0.97, 0.88) * edge * 0.45;\n"
    "        if (part < 3.5 || part > 8.5) { float NF = part < 1.5 ? 12.0 : 10.0, fx = fract(vUv.x * NF), ex = min(fx, 1.0 - fx), aw2 = fwidth(vUv.x * NF) * 0.9;\n"
    "          float seam = (1.0 - smoothstep(0.035 - aw2, 0.035 + aw2, ex)) * smoothstep(0.0, 0.05, sy) * near;\n"
    "          vec3 gs = bGoldEnv(R) * vec3(1.0, 0.82, 0.5) * (0.85 + 0.3 * pow(sp, 8.0));\n"
    "          col = mix(col, gs, seam * 0.9); }\n")
rep("vec3 gem = clamp(mix(vec3(lum), base, 1.12), 0.0, 1.3);", "vec3 gem = clamp(mix(vec3(lum), base, 1.0), 0.0, 1.3);")
rep("vec3 clear = mix(gem, vec3(1.0), 0.55);", "vec3 clear = mix(gem, vec3(1.0), 0.62);")

# --- 1c. finer leaves on the near trees, more of them, so the crown reads as a close-clipped surface and not a shaggy ball
rep("const cardLen = (tr.lvl === 0 ? 0.3 : tr.lvl === 1 ? 0.52 : 0.78) * s", "const cardLen = (tr.lvl === 0 ? 0.245 : tr.lvl === 1 ? 0.46 : 0.78) * s")

open(dst, 'w').write(s)
print('patch8 ok')
