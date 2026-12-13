# Blender: watertight union of the body pieces (voxel remesh), then an inside/outside grid by ray parity along +Y (page coords)
# usage: blender -b -P occ.py -- in.json comps.json out.npy vox
import bpy, json, sys, math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
a = sys.argv[sys.argv.index('--') + 1:]
src, cfile, dst, VOX = a[0], a[1], a[2], float(a[3])
d = json.load(open(src)); P = d['pos']; I = d['idx']; keep = set(json.load(open(cfile)))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
tris = [(I[k], I[k+1], I[k+2]) for k in range(0, len(I), 3) if I[k] in keep]
used = sorted({i for t in tris for i in t}); rem = {v: k for k, v in enumerate(used)}
me = bpy.data.meshes.new('b'); me.from_pydata([(P[3*i], P[3*i+1], P[3*i+2]) for i in used], [], [(rem[x], rem[y], rem[z]) for x, y, z in tris]); me.update()
ob = bpy.data.objects.new('b', me); sc.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = VOX * 0.6; bpy.ops.object.modifier_apply(modifier='r')
me = ob.data; V = [v.co.copy() for v in me.vertices]; F = [tuple(p.vertices) for p in me.polygons]
bvh = BVHTree.FromPolygons(V, F)
lo = [-0.43, -0.03, -0.22]; hi = [0.43, 0.74, 0.33]
nx, ny, nz = [int(round((hi[q] - lo[q]) / VOX)) for q in range(3)]
occ = bytearray(nx * ny * nz)
for i in range(nx):
    x = lo[0] + (i + 0.5) * VOX
    for k in range(nz):
        z = lo[2] + (k + 0.5) * VOX
        o = Vector((x, lo[1] - 0.01, z)); hits = []
        while True:
            h = bvh.ray_cast(o, Vector((0, 1, 0)))
            if h[0] is None: break
            hits.append(h[0].y); o = h[0] + Vector((0, 1e-5, 0))
        for j in range(0, len(hits) - 1, 2):
            j0 = int(math.ceil((hits[j] - lo[1]) / VOX - 0.5)); j1 = int(math.floor((hits[j + 1] - lo[1]) / VOX - 0.5))
            for jj in range(max(j0, 0), min(j1 + 1, ny)): occ[(i * ny + jj) * nz + k] = 1
open(dst, 'wb').write(bytes(occ)); json.dump([nx, ny, nz, lo, VOX], open(dst + '.json', 'w')); print('occ', nx, ny, nz, sum(occ), flush=True)
