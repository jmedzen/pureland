import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
# the folded wing never rises above the back: it lies along the flank and only just meets the spine
rep("float fy = 0.06 + br * 0.55 - clamp(0.14 - pos.z, 0.0, 0.7) * 0.22 * (1.0 - uu * 0.6);",
    "float fy = min(0.06 + br * 0.55 - clamp(0.14 - pos.z, 0.0, 0.7) * 0.22 * (1.0 - uu * 0.6), 0.025 + br * 0.5);")
# contour feathers finer and softer, not fish scales
rep("vec2 q = vec2(atan(vLoc.x, vLoc.y + 0.02) * 4.4, vLoc.z * 26.0);", "vec2 q = vec2(atan(vLoc.x, vLoc.y + 0.02) * 7.0, vLoc.z * 40.0);")
rep("base *= 1.0 - pole * (0.1 - 0.13 * sc);\n          base = mix(base, vec3(1.0, 0.98, 0.94), edge * 0.07 * pole);",
    "base *= 1.0 - pole * (0.06 - 0.08 * sc);\n          base = mix(base, vec3(1.0, 0.98, 0.94), edge * 0.035 * pole);")
open(p, 'w', encoding='utf-8').write(s); print('ok')
