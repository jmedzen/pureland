# Blender: per-vertex ambient occlusion for a group of meshes dumped from the page (bake/dumpgroup.js).
# usage: blender -b --factory-startup -P bake_ao.py -- in.json out.json rays dist maxinst
import bpy, json, sys, math, base64, zlib, time
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
a = sys.argv[sys.argv.index('--') + 1:]
src, dst, R, D, MAXI = a[0], a[1], int(a[2]), float(a[3]), int(a[4])
M = json.load(open(src))
def mat(e): return Matrix([[e[0], e[4], e[8], e[12]], [e[1], e[5], e[9], e[13]], [e[2], e[6], e[10], e[14]], [e[3], e[7], e[11], e[15]]])
verts, faces = [], []
for m in M:
    if m['add']: continue
    P, n, I = m['pos'], m['n'], m['idx'] or list(range(m['n']))
    loc = [Vector((P[3*i], P[3*i+1], P[3*i+2])) for i in range(n)]
    for e in m['inst']:
        W = mat(e); b = len(verts)
        verts.extend(W @ v for v in loc)
        faces.extend((b + I[k], b + I[k+1], b + I[k+2]) for k in range(0, len(I) - 2, 3))
print('tris', len(faces)); bvh = BVHTree.FromPolygons(verts, faces, epsilon=0.0)
dirs = []
for k in range(R):
    u1 = (k + 0.5) / R; u2 = (k * 0.618034) % 1.0; r = math.sqrt(u1); t = 2 * math.pi * u2
    dirs.append((r * math.cos(t), r * math.sin(t), math.sqrt(max(0.0, 1 - u1))))
out = {}; t0 = time.time()
for m in M:
    if m['add'] or len(m['inst']) > MAXI or not m['nrm']: continue
    W = mat(m['inst'][0]); Nm = W.to_3x3().inverted().transposed()
    P, N, n = m['pos'], m['nrm'], m['n']; ao = bytearray(n)
    for i in range(n):
        p = W @ Vector((P[3*i], P[3*i+1], P[3*i+2])); nv = (Nm @ Vector((N[3*i], N[3*i+1], N[3*i+2])))
        if nv.length < 1e-6: continue
        nv.normalize(); tt = Vector((1, 0, 0)) if abs(nv.x) < 0.9 else Vector((0, 1, 0)); b1 = nv.cross(tt).normalized(); b2 = nv.cross(b1)
        o = p + nv * 0.01; hit = 0.0
        for (x, y, z) in dirs:
            d = b1 * x + b2 * y + nv * z
            loc, _, _, dist = bvh.ray_cast(o, d, D)
            if loc is not None: hit += 1.0 - (dist / D) ** 2
        ao[i] = min(255, int(round(hit / R * 255)))
    out[str(m['id'])] = {'n': n, 'ao': base64.b64encode(zlib.compress(bytes(ao), 9)[2:-4]).decode(), 'mean': sum(ao) / max(1, n) / 255}
    print(m['id'], n, round(out[str(m['id'])]['mean'], 3), round(time.time() - t0, 1))
json.dump(out, open(dst, 'w'))
