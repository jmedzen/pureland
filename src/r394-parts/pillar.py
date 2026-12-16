# Blender: 金剛七寶金幢 under the 琉璃地 (觀經第三觀: 其幢八方，八楞具足，一一方面百寶所成，一一寶珠有千光明).
# An eight-sided shaft with all eight edges chamfered, rings of gold every few metres, each face set with a jewel
# in every ring and small jewels between, a stepped capital holding the ground and one great jewel on top.
# Written as flat-shaded triangles with a kind (0 gold shaft, 1 gold trim, 2 jewel) and a ring number per vertex.
import bpy, bmesh, json, math, sys, mathutils
out = sys.argv[sys.argv.index('--') + 1]
P, N, K, B = [], [], [], []
def clear():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
def link(bm):
    me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(ob); return ob
def dump(ob, kind, band):
    me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles()
    for t in me.loop_triangles:
        fn = t.normal
        for li in t.loops:
            v = me.vertices[me.loops[li].vertex_index].co
            P.extend([round(v.x, 3), round(v.z, 3), round(-v.y, 3)]); N.extend([round(fn.x, 3), round(fn.z, 3), round(-fn.y, 3)]); K.append(kind); B.append(band)
def bevel(ob, w, seg=1, ang=30):
    m = ob.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(ang)
ROT = math.pi / 8
def lathe8(prof, cap0=False, cap1=False):
    bm = bmesh.new(); rings = []
    for (r, z) in prof: rings.append([bm.verts.new((r * math.cos(ROT + k / 8 * 2 * math.pi), r * math.sin(ROT + k / 8 * 2 * math.pi), z)) for k in range(8)])
    for i in range(len(rings) - 1):
        for k in range(8): bm.faces.new((rings[i][k], rings[i][(k + 1) % 8], rings[i + 1][(k + 1) % 8], rings[i + 1][k]))
    if cap0: bm.faces.new(list(reversed(rings[0])))
    if cap1: bm.faces.new(rings[-1])
    return link(bm)
def gem(x, y, z, rx, ry, depth, sides=8):   # a cabochon jewel on a face, its flat back against the stone, (x,y) on the face plane, z out
    bm = bmesh.new(); top = bm.verts.new((0, 0, depth)); ring = [bm.verts.new((rx * math.cos(k / sides * 2 * math.pi), ry * math.sin(k / sides * 2 * math.pi), depth * 0.45)) for k in range(sides)]
    base = [bm.verts.new((rx * 1.08 * math.cos(k / sides * 2 * math.pi), ry * 1.08 * math.sin(k / sides * 2 * math.pi), 0)) for k in range(sides)]
    for k in range(sides):
        n = (k + 1) % sides; bm.faces.new((ring[k], ring[n], top)); bm.faces.new((base[k], base[n], ring[n], ring[k]))
    return bm
TOP, BOT, R = 0.0, -46.0, 1.9
clear()
# the shaft: eight faces with all eight edges cut (八楞具足)
ob = lathe8([(R, BOT), (R, TOP - 1.6)]); bevel(ob, 0.2, 2, 30); dump(ob, 0, 0); clear()
# the capital: steps out from the shaft to a broad slab under the ground, a lotus-like flare between
ob = lathe8([(R, TOP - 1.62), (R * 1.08, TOP - 1.3), (R * 1.32, TOP - 0.98), (R * 1.36, TOP - 0.76), (R * 1.58, TOP - 0.7), (R * 1.58, TOP - 0.38), (R * 1.32, TOP - 0.32), (R * 1.32, TOP)], cap1=True); bevel(ob, 0.06, 1, 25); dump(ob, 1, 0); clear()
# the great jewel on the capital, a double octagonal cone set in the slab, half risen above it
bm = bmesh.new(); t = bm.verts.new((0, 0, TOP + 0.75)); b = bm.verts.new((0, 0, TOP - 0.3))
g = [bm.verts.new((0.95 * math.cos(ROT + k / 8 * 2 * math.pi), 0.95 * math.sin(ROT + k / 8 * 2 * math.pi), TOP + 0.12)) for k in range(8)]
for k in range(8): n = (k + 1) % 8; bm.faces.new((g[k], g[n], t)); bm.faces.new((g[n], g[k], b))
ob = link(bm); dump(ob, 2, 0); clear()
# rings of gold down the shaft; in each ring every face holds a jewel, and between rings small jewels run down each face
apo = R * math.cos(math.pi / 8)            # from the axis to the middle of a face
ringYs = [TOP - 4.2 - 6.5 * i for i in range(6)]
for bi, y in enumerate(ringYs):
    ob = lathe8([(R * 0.99, y - 0.5), (R * 1.12, y - 0.42), (R * 1.12, y + 0.42), (R * 0.99, y + 0.5)]); bevel(ob, 0.04, 1, 25); dump(ob, 1, bi + 1); clear()
# the jewels on the faces are set in the page, one template placed many times
bm = gem(0, 0, 0, 1.0, 1.0, 0.62, 8); ob = link(bm); dump(ob, 2, 99); clear()
json.dump({'p': P, 'n': N, 'k': K, 'b': B}, open(out, 'w'))
print('pillar tris', len(K) // 3)
