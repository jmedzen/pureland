# Blender (mathutils BVH): per-vertex ambient occlusion and thickness for a figure dumped from the page.
# usage: blender -b -P ray_ao.py -- in.json out.bin [rays]
import bpy, json, sys, time, math, random
from mathutils import Vector
from mathutils.bvhtree import BVHTree
argv = sys.argv[sys.argv.index('--') + 1:]
src, dst = argv[0], argv[1]; R = int(argv[2]) if len(argv) > 2 else 32
d = json.load(open(src)); n = d['n']; P = d['pos']; N = d['nrm']
verts = [Vector((P[3*i], P[3*i+1], P[3*i+2])) for i in range(n)]
I = d['idx'] or list(range(n))
faces = [(I[k], I[k+1], I[k+2]) for k in range(0, len(I), 3)]
bvh = BVHTree.FromPolygons(verts, faces, epsilon=0.0)
# cosine-weighted hemisphere directions about +z, rotated per vertex
random.seed(7)
base = []
for k in range(R):
    u1 = (k + 0.5) / R; u2 = (k * 0.618034) % 1.0
    r = math.sqrt(u1); a = 2 * math.pi * u2
    base.append((r * math.cos(a), r * math.sin(a), math.sqrt(max(0.0, 1 - u1))))
def frame(nv):
    t = Vector((1, 0, 0)) if abs(nv.x) < 0.9 else Vector((0, 1, 0))
    b1 = nv.cross(t).normalized(); b2 = nv.cross(b1); return b1, b2
AOD = float(argv[3]) if len(argv) > 3 else 0.12; THD = 0.05
ao = [0.0] * n; th = [0.0] * n
t0 = time.time()
cache = {}
for i in range(n):
    nv = Vector((N[3*i], N[3*i+1], N[3*i+2]))
    if nv.length < 1e-6: continue
    nv.normalize()
    key = (round(verts[i].x, 5), round(verts[i].y, 5), round(verts[i].z, 5), round(nv.x, 2), round(nv.y, 2), round(nv.z, 2))
    if key in cache: ao[i], th[i] = cache[key]; continue
    b1, b2 = frame(nv); rot = random.random() * 6.2832; cr, sr = math.cos(rot), math.sin(rot)
    o_out = verts[i] + nv * 2e-4; o_in = verts[i] - nv * 2e-4
    occ = 0.0; thick = 0.0
    for (x, y, z) in base:
        xx, yy = x * cr - y * sr, x * sr + y * cr
        dv = b1 * xx + b2 * yy + nv * z
        hit = bvh.ray_cast(o_out, dv, AOD)
        if hit[0] is not None: occ += 1.0 - (hit[3] / AOD) ** 2 * 0.6
        hit = bvh.ray_cast(o_in, -dv, THD)
        thick += (hit[3] / THD) if hit[0] is not None else 1.0
    ao[i] = occ / R; th[i] = thick / R      # th: 0 = thin (light passes), 1 = thick (deep body behind)
    cache[key] = (ao[i], th[i])
    if i % 20000 == 0: print(i, round(time.time() - t0, 1), flush=True)
out = bytearray(n * 2)
for i in range(n):
    out[2*i] = max(0, min(255, round(ao[i] * 255)))          # 0 = open; a figure without this attribute reads as open
    out[2*i+1] = max(0, min(255, round((1 - th[i]) * 255)))  # 0 = thick; 255 = thin
open(dst, 'wb').write(out)
print('done', n, round(time.time() - t0, 1), 's  ao mean', sum(ao) / n, ' thin mean', 1 - sum(th) / n, flush=True)
