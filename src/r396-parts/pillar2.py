# Blender: 金剛七寶金幢 v2 (觀經第三觀: 其幢八方，八楞具足，一一方面百寶所成，一一寶珠有千光明).
# The shaft is a chamfered octagon: its eight cut edges (八楞) are gold, and every face between them is a panel of jewel
# (百寶所成) inlaid in a raised gold frame. Rings of gold every few metres carry a row of pearls above and below and a cut
# jewel in a gold bezel on every face. The capital is a lotus of sixteen petals holding a stepped slab, a great cut jewel on top.
# Written as flat triangles with a kind per triangle (0 jewel panel, 1 gold, 2 cut jewel, 3 pearls, 4 lotus petal) and a
# second number (the face, or the jewel's colour slot).
import bpy, bmesh, json, math, sys
out = sys.argv[sys.argv.index('--') + 1]
P, K, B = [], [], []
def tri(a, b, c, kind, band):
    for v in (a, b, c): P.extend([round(v[0] * 100), round(v[2] * 100), round(-v[1] * 100)])
    K.append(kind); B.append(band)
def quad(a, b, c, d, kind, band): tri(a, b, c, kind, band); tri(a, c, d, kind, band)
def clear():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
def dump_ob(ob, kindf, band):
    me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles()
    for t in me.loop_triangles:
        vs = [tuple(me.vertices[me.loops[li].vertex_index].co) for li in t.loops]
        k = kindf(vs) if callable(kindf) else kindf
        tri(vs[0], vs[1], vs[2], k, band)
R = 1.9; A = R * math.cos(math.pi / 8); HS = R * math.sin(math.pi / 8); CH = 0.2
TOP, BOT = 0.0, -46.0
def face_axes(k):
    a = (k + 0.5) / 8 * 2 * math.pi          # face k's outward normal (faces between lathe8's corners at ROT + k*45deg)
    a = math.pi / 8 + k / 8 * 2 * math.pi + math.pi / 8
    n = (math.cos(a), math.sin(a)); t = (-math.sin(a), math.cos(a)); return n, t
def sect(s):
    """the chamfered octagon's 16 corners at scale s, counter-clockwise"""
    pts = []
    for k in range(8):
        n, t = face_axes(k); e = (HS - CH) * s
        pts.append((n[0] * A * s - t[0] * e, n[1] * A * s - t[1] * e)); pts.append((n[0] * A * s + t[0] * e, n[1] * A * s + t[1] * e))
    return pts
def lathe(prof, kindf, band=0, cap1=False):
    """profile of (scale, z) rings of the chamfered octagon; kindf(z0, z1) gives the kind of each band"""
    rings = [[(x, y, z) for (x, y) in sect(s)] for (s, z) in prof]
    for i in range(len(rings) - 1):
        kd = kindf(prof[i][1], prof[i + 1][1])
        for j in range(16):
            a, b = rings[i][j], rings[i][(j + 1) % 16]; c, d = rings[i + 1][(j + 1) % 16], rings[i + 1][j]
            quad(a, b, c, d, kd, band)
    if cap1:
        r = rings[-1]; cz = r[0][2]
        for j in range(16): tri((0, 0, cz), r[j], r[(j + 1) % 16], 1, band)
gold = lambda z0, z1: 1
# ---- the shaft, in lengths between the rings: gold edges, and on every face a jewel panel in a raised gold frame
ringYs = [TOP - 4.2 - 6.5 * i for i in range(6)]
spans = [(ringYs[0] + 0.62, TOP - 1.62)] + [(ringYs[i + 1] + 0.62, ringYs[i] - 0.62) for i in range(5)] + [(BOT, ringYs[5] - 0.62)]
FR, DEEP = 0.15, 0.06     # the frame's width and how deep the jewel lies in it
for (y0, y1) in spans:
    for k in range(8):
        n, t = face_axes(k); e = HS - CH
        P3 = lambda u, v, d=0.0: (n[0] * (A - d) + t[0] * u, n[1] * (A - d) + t[1] * u, v)
        # the cut edge (楞) to the next face: a gold strip
        n2, t2 = face_axes((k + 1) % 8)
        a = P3(e, y0); b = (n2[0] * A - t2[0] * e, n2[1] * A - t2[1] * e, y0)
        quad(a, b, (b[0], b[1], y1), (a[0], a[1], y1), 1, k)
        # the frame round the panel, standing a little proud, then a bevel down to the jewel
        ui, vi0, vi1 = e - FR, y0 + 0.28, y1 - 0.28
        ui2, vj0, vj1 = ui - 0.05, vi0 + 0.05, vi1 - 0.05
        o = [P3(-e, y0), P3(e, y0), P3(e, y1), P3(-e, y1)]
        i_ = [P3(-ui, vi0), P3(ui, vi0), P3(ui, vi1), P3(-ui, vi1)]
        j_ = [P3(-ui2, vj0, DEEP), P3(ui2, vj0, DEEP), P3(ui2, vj1, DEEP), P3(-ui2, vj1, DEEP)]
        for q in range(4):
            quad(o[q], o[(q + 1) % 4], i_[(q + 1) % 4], i_[q], 1, k)
            quad(i_[q], i_[(q + 1) % 4], j_[(q + 1) % 4], j_[q], 1, k)
        # the jewel panel itself, in a few rows so the light can be shaded down its length
        rows = max(2, int((vj1 - vj0) / 1.2))
        for r in range(rows):
            va, vb = vj0 + (vj1 - vj0) * r / rows, vj0 + (vj1 - vj0) * (r + 1) / rows
            quad(P3(-ui2, va, DEEP), P3(ui2, va, DEEP), P3(ui2, vb, DEEP), P3(-ui2, vb, DEEP), 0, k)
# ---- the rings: mouldings of gold with a row of pearls above and below the broad band
def ringprof(y):
    pr = [(1.0, -0.62), (1.05, -0.58), (1.05, -0.52)]
    for i in range(7): th = i / 6 * math.pi; pr.append((1.05 + 0.07 * math.sin(th), -0.50 + 0.14 * i / 6))
    pr += [(1.11, -0.34), (1.17, -0.30), (1.17, 0.30), (1.11, 0.34)]
    for i in range(7): th = i / 6 * math.pi; pr.append((1.05 + 0.07 * math.sin(th), 0.36 + 0.14 * i / 6))
    pr += [(1.05, 0.52), (1.05, 0.58), (1.0, 0.62)]
    return [(s, y + z) for (s, z) in pr]
for bi, y in enumerate(ringYs):
    lathe(ringprof(y), lambda z0, z1, y=y: 3 if (0.355 < abs((z0 + z1) / 2 - y) < 0.505) else 1, bi + 1)
# ---- cut jewels in gold bezels, one on every face of every ring, and four on every face of the capital slab
def brilliant(cx, n, t, up, r, h, slot, N=10):
    """a round brilliant with its girdle on the band: a gold bezel, the crown's facets and a flat table"""
    def at(u, v, d): return (cx[0] + t[0] * u + n[0] * d, cx[1] + t[1] * u + n[1] * d, cx[2] + v)
    gird = [at(r * math.cos(2 * math.pi * i / N), r * math.sin(2 * math.pi * i / N) * up, h * 0.25) for i in range(N)]
    bez0 = [at(r * 1.22 * math.cos(2 * math.pi * i / N), r * 1.22 * math.sin(2 * math.pi * i / N) * up, 0.0) for i in range(N)]
    bez1 = [at(r * 1.12 * math.cos(2 * math.pi * i / N), r * 1.12 * math.sin(2 * math.pi * i / N) * up, h * 0.38) for i in range(N)]
    crown = [at(r * 0.78 * math.cos(2 * math.pi * (i + 0.5) / N), r * 0.78 * math.sin(2 * math.pi * (i + 0.5) / N) * up, h * 0.72) for i in range(N)]
    table = [at(r * 0.5 * math.cos(2 * math.pi * (i + 0.5) / N), r * 0.5 * math.sin(2 * math.pi * (i + 0.5) / N) * up, h) for i in range(N)]
    for i in range(N):
        j = (i + 1) % N
        quad(bez0[i], bez0[j], bez1[j], bez1[i], 1, 0)               # the bezel's side
        quad(bez1[i], bez1[j], gird[j], gird[i], 1, 0)               # its lip, turned over the stone
        tri(gird[i], gird[j], crown[i], 2, slot)                     # the crown's facets
        tri(crown[i], gird[j], crown[j], 2, slot)
        tri(crown[i], crown[j], table[i], 2, slot)
        tri(table[i], crown[j], table[j], 2, slot)
    for i in range(N):
        tri(table[i], table[(i + 1) % N], at(0, 0, h), 2, slot)
for bi, y in enumerate(ringYs):
    for k in range(8):
        n, t = face_axes(k)
        cx = (n[0] * A * 1.17, n[1] * A * 1.17, y)
        brilliant(cx, n, t, 1.0, 0.24, 0.17, (bi * 3 + k) % 7)
# ---- the capital: a neck with pearls, a lotus of sixteen petals, the stepped slab that holds up the ground
cap = [(1.0, -1.62), (1.06, -1.58)]
for i in range(7): th = i / 6 * math.pi; cap.append((1.06 + 0.06 * math.sin(th), -1.56 + 0.12 * i / 6))
cap += [(1.06, -1.42), (1.08, -1.40), (1.2, -0.95), (1.28, -0.78), (1.3, -0.76), (1.6, -0.72), (1.6, -0.42)]
for i in range(7): th = i / 6 * math.pi; cap.append((1.6 + 0.05 * math.sin(th), -0.42 + 0.1 * i / 6))
cap += [(1.6, -0.3), (1.52, -0.28), (1.4, -0.24), (1.4, 0.0)]
lathe(cap, lambda z0, z1: 3 if ((-1.565 < z0 < -1.43 and -1.565 < z1 < -1.43) or (-0.425 < z0 < -0.315 and -0.425 < z1 < -0.315)) else 1, 0, cap1=True)
# the petals (仰蓮), each a soft spoon of jewel with a raised gold midrib, curling out under the slab
NP = 16
for p in range(NP):
    a = (p + 0.5) / NP * 2 * math.pi
    c, s = math.cos(a), math.sin(a)
    U, V = 6, 7
    grid = []
    for iv in range(V + 1):
        v = iv / V
        z = -1.42 + 0.66 * v + 0.05 * math.sin(v * math.pi)
        rad = R * (1.04 + 0.28 * v * v + 0.06 * v)
        wid = 0.36 * math.sin(math.pi * (0.12 + 0.8 * v)) ** 0.8 * (1 - 0.85 * max(0, v - 0.82) / 0.18 if v > 0.82 else 1)
        row = []
        for iu in range(U + 1):
            u = (iu / U - 0.5) * 2
            bulge = 0.05 * (1 - u * u) + 0.03 * v
            rr = rad + bulge
            ox, oy = -s * u * wid, c * u * wid
            row.append((c * rr + ox, s * rr + oy, z + 0.03 * (1 - u * u) * v))
        grid.append(row)
    for iv in range(V):
        for iu in range(U):
            kd = 4 if abs(iu - U / 2 + 0.5) > 0.6 else 1           # the midrib is gold
            quad(grid[iv][iu], grid[iv][iu + 1], grid[iv + 1][iu + 1], grid[iv + 1][iu], kd, p % 7)
# jewels round the slab's face
for k in range(8):
    n, t = face_axes(k)
    for u in (-0.42, 0.42):
        cx = (n[0] * A * 1.6 + t[0] * u, n[1] * A * 1.6 + t[1] * u, -0.57)
        brilliant(cx, n, t, 1.0, 0.11, 0.08, (k * 2 + (u > 0)) % 7, 8)
# ---- the great jewel on the capital: a large brilliant standing up, half risen above the slab
N = 16; top = 0.85; gz = 0.18
g = [(0.92 * math.cos(2 * math.pi * i / N), 0.92 * math.sin(2 * math.pi * i / N), gz) for i in range(N)]
cr = [(0.66 * math.cos(2 * math.pi * (i + 0.5) / N), 0.66 * math.sin(2 * math.pi * (i + 0.5) / N), gz + 0.36) for i in range(N)]
tb = [(0.46 * math.cos(2 * math.pi * i / 8), 0.46 * math.sin(2 * math.pi * i / 8), top) for i in range(8)]
pv = [(0.5 * math.cos(2 * math.pi * (i + 0.5) / N), 0.5 * math.sin(2 * math.pi * (i + 0.5) / N), gz - 0.2) for i in range(N)]
for i in range(N):
    j = (i + 1) % N
    tri(g[i], g[j], cr[i], 2, 9); tri(cr[i], g[j], cr[j], 2, 9); tri(cr[i], cr[j], tb[(i + 1) // 2 % 8], 2, 9)
    tri(g[j], g[i], pv[i], 2, 9); tri(pv[i], (0, 0, gz - 0.35), pv[(i + 1) % N], 2, 9); tri(g[j], pv[i], pv[(i + 1) % N], 2, 9)
for i in range(8): tri(tb[i], tb[(i + 1) % 8], (0, 0, top), 2, 9)
json.dump({'p': P, 'k': K, 'b': B}, open(out, 'w'))
print('pillar2 tris', len(K))
