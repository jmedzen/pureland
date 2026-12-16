import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:60], s.count(a)); s = s.replace(a, b)
# 佛像比例: the head in the measure of the great seated images, the shoulders no longer a broad slab
rep("const t = smooth(0.66, 0.715, y), k = 1 + 0.085 * t;", "const t = smooth(0.66, 0.715, y), k = 1 + 0.22 * t;   // r400: head larger on the shoulders, neck short and strong")
rep("window.__TORSO || [0.085, 0.06, 0.05]", "window.__TORSO || [-0.06, 0.06, 0.05]")
# the lights at the white curl and the jewel of the knot follow the larger head
rep("lights.push({ p: W(0, 0.787, 0.1),", "lights.push({ p: W(0, 0.799, 0.115),")
rep("lights.push({ p: W(0, 0.85, 0.06),", "lights.push({ p: W(0, 0.87, 0.069),")
open(dst, 'w').write(s); print('patch11 ok')
s = open(dst).read()
# 袈裟: the paint in the folds a little gentler, so the robe reads as one even 黃赤 cloth, not blotched
a = "mix(uRobe * vec3(0.9, 0.68, 0.72), uRobe * vec3(1.07, 1.0, 0.9), folds)"
assert s.count(a) == 1; s = s.replace(a, "uKasaya > 0.5 ? mix(uRobe * vec3(0.96, 0.84, 0.84), uRobe * vec3(1.05, 1.0, 0.92), folds) : " + a)
a = "uKasaya > 0.5 ? 0.76 + 0.24 * folds : 0.56"
assert s.count(a) == 1; s = s.replace(a, "uKasaya > 0.5 ? 0.88 + 0.12 * folds : 0.56")
open(dst, 'w').write(s); print('patch11 robe ok')
