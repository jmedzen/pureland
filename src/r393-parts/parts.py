# Blender: crystal parts for the 寶樹. Each part is built at unit size, bevelled so every edge catches a thread of light,
# then written out as flat-shaded triangles (position, normal) for three.js.
import bpy, bmesh, json, math, sys
from mathutils import Vector, Matrix
out = sys.argv[sys.argv.index('--') + 1]
def clear():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
def dump(obj):
    me = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    me.calc_loop_triangles()
    P, N = [], []
    for t in me.loop_triangles:
        fn = t.normal
        for li in t.loops:
            v = me.vertices[me.loops[li].vertex_index].co
            # bevel faces keep their own flat normal; the big faces too: a cut stone
            P += [round(v.x, 5), round(v.z, 5), round(-v.y, 5)]   # Blender z-up -> three y-up
            N += [round(fn.x, 4), round(fn.z, 4), round(-fn.y, 4)]
    return {'p': P, 'n': N}
def bevel(obj, w, seg=1, angle=30):
    m = obj.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(angle)
def prism(sides, r0, r1, h, rot=0.0, cap0=False, cap1=False):
    bm = bmesh.new()
    rings = []
    for (r, z) in ((r0, 0.0), (r1, h)):
        rings.append([bm.verts.new((r * math.cos(rot + k / sides * 2 * math.pi), r * math.sin(rot + k / sides * 2 * math.pi), z)) for k in range(sides)])
    for k in range(sides):
        a, b = rings[0][k], rings[0][(k + 1) % sides]; c, d = rings[1][(k + 1) % sides], rings[1][k]
        bm.faces.new((a, b, c, d))
    if cap0: bm.faces.new(list(reversed(rings[0])))
    if cap1: bm.faces.new(rings[1])
    me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(ob); return ob
parts = {}
clear()
# a bough: a six-sided crystal rod, its long edges chamfered (open at both ends: the rods meet in jewels)
ob = prism(6, 1.0, 0.775, 1.0); bevel(ob, 0.09, 1, 25); parts['rod'] = dump(ob); clear()
# the trunk: eight faces, chamfered, standing on an octagonal foot that steps out twice, like a cut gem set in its mount
ob = prism(8, 1.0, 0.775, 1.0, math.pi / 8); bevel(ob, 0.07, 1, 25); parts['trunk'] = dump(ob); clear()
bm = bmesh.new(); prof = [(2.1, -0.06), (2.1, 0.14), (1.7, 0.3), (1.55, 0.52), (1.25, 0.66), (1.12, 1.1), (1.0, 1.9)]
rings = []
for (r, z) in prof:
    rings.append([bm.verts.new((r * math.cos(math.pi / 8 + k / 8 * 2 * math.pi), r * math.sin(math.pi / 8 + k / 8 * 2 * math.pi), z)) for k in range(8)])
for i in range(len(rings) - 1):
    for k in range(8):
        bm.faces.new((rings[i][k], rings[i][(k + 1) % 8], rings[i + 1][(k + 1) % 8], rings[i + 1][k]))
bm.faces.new(list(reversed(rings[0])))
me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(ob)
bevel(ob, 0.05, 1, 20); parts['foot'] = dump(ob); clear()
# where boughs part: a jewel cut as a double six-sided pyramid with a girdle (a small 摩尼 at every fork)
bm = bmesh.new(); top = bm.verts.new((0, 0, 1.0)); bot = bm.verts.new((0, 0, -1.0))
g0 = [bm.verts.new((0.92 * math.cos(k / 6 * 2 * math.pi), 0.92 * math.sin(k / 6 * 2 * math.pi), 0.18)) for k in range(6)]
g1 = [bm.verts.new((0.92 * math.cos(k / 6 * 2 * math.pi), 0.92 * math.sin(k / 6 * 2 * math.pi), -0.18)) for k in range(6)]
for k in range(6):
    n = (k + 1) % 6
    bm.faces.new((g0[k], g0[n], top)); bm.faces.new((g1[n], g1[k], bot)); bm.faces.new((g1[k], g1[n], g0[n], g0[k]))
me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(ob)
bevel(ob, 0.05, 1, 20); parts['jewel'] = dump(ob); clear()
# the end of every twig: a clear six-sided crystal point
bm = bmesh.new(); tip = bm.verts.new((0, 0, 1.0))
r0 = [bm.verts.new((math.cos(k / 6 * 2 * math.pi), math.sin(k / 6 * 2 * math.pi), 0.0)) for k in range(6)]
r1 = [bm.verts.new((math.cos(k / 6 * 2 * math.pi), math.sin(k / 6 * 2 * math.pi), 0.45)) for k in range(6)]
for k in range(6):
    n = (k + 1) % 6
    bm.faces.new((r0[k], r0[n], r1[n], r1[k])); bm.faces.new((r1[k], r1[n], tip))
me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(ob)
bevel(ob, 0.05, 1, 20); parts['point'] = dump(ob); clear()
json.dump(parts, open(out, 'w'))
print('parts', {k: len(v['p']) // 3 for k, v in parts.items()})
