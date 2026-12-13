# Blender: fuse the body of a figure into one clay-like form.
# The figure is built from many primitives (a turned torso, ball shoulders, tube arms, the legs); where they meet there are hard creases
# and visible joins. Here the body parts are united by a voxel remesh, smoothed so every join becomes a soft fillet, and each original body
# vertex is then moved along its own normal onto that fused surface. Output: one signed byte per vertex (offset along the normal).
# usage: blender -b -P fuse.py -- in.json ao.bin out.bin [voxel] [smooth_iters] [render_prefix]
import bpy, bmesh, json, sys, math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
argv = sys.argv[sys.argv.index('--') + 1:]
src, aof, dst = argv[0], argv[1], argv[2]
VOX = float(argv[3]) if len(argv) > 3 else 0.005; IT = int(argv[4]) if len(argv) > 4 else 12
RP = argv[5] if len(argv) > 5 else None
d = json.load(open(src)); n = d['n']; P = d['pos']; N = d['nrm']; PT = d['part']; I = d['idx'] or list(range(n))
AO = open(aof, 'rb').read()
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
def V(i): return Vector((P[3*i], -P[3*i+2], P[3*i+1]))      # y-up -> z-up
def Nv(i): return Vector((N[3*i], -N[3*i+2], N[3*i+1]))
# which vertices belong to the body that is fused (and may move)
def body(i, forMove):
    p = round(PT[i] * 10) / 10; y = P[3*i+1]; z = P[3*i+2]
    if p == 6: return True                                   # torso
    if p == 4: return (y > 0.33 and z < 0.15) if forMove else True   # arms, not the hands
    if p == 8: return True                                   # the sleeve
    if p == 0: return y < 0.36 or not forMove                # legs and lap under the robe
    if p == 1: return (y < 0.705) if forMove else (y < 0.72)  # the neck, not the face
    return False
tris = [(I[k], I[k+1], I[k+2]) for k in range(0, len(I), 3)]
# the solid body for the remesh: all triangles of body parts
src_tris = [t for t in tris if all(body(i, False) for i in t)]
used = sorted({i for t in src_tris for i in t}); rem = {v: k for k, v in enumerate(used)}
me = bpy.data.meshes.new('b'); me.from_pydata([V(i) for i in used], [], [(rem[a], rem[b], rem[c]) for a, b, c in src_tris]); me.update()
ob = bpy.data.objects.new('b', me); sc.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = VOX; m.use_smooth_shade = True
bpy.ops.object.modifier_apply(modifier='r')
print('remeshed', len(me.vertices), flush=True)
m = ob.modifiers.new('s', 'SMOOTH'); m.factor = 0.8; m.iterations = IT
bpy.ops.object.modifier_apply(modifier='s')
bm = bmesh.new(); bm.from_mesh(me); bm.transform(ob.matrix_world)
bvh = BVHTree.FromBMesh(bm)
STEP = 0.00025; MAXD = 0.03
out = bytearray(n); moved = 0
for i in range(n):
    if not body(i, True): continue
    if AO[2*i] > 235: continue                               # wholly hidden inside another form: leave it
    p = V(i); nv = Nv(i)
    if nv.length < 1e-6: continue
    nv.normalize()
    best = None
    for sgn in (1, -1):
        h = bvh.ray_cast(p, nv * sgn, MAXD)
        if h[0] is not None and (best is None or h[3] < abs(best)): best = h[3] * sgn
    if best is None: continue
    q = max(-127, min(127, round(best / STEP)))
    out[i] = q & 255; moved += 1
open(dst, 'wb').write(out)
print('moved', moved, 'of', n, flush=True)
if RP:
    # render the figure before and after, lit, from the front and the back, to see the joins
    for o in list(sc.objects): bpy.data.objects.remove(o)
    def build(name, off):
        vs = []
        for i in range(n):
            p = V(i)
            if off:
                b = out[i]; b = b - 256 if b > 127 else b
                if b: nv = Nv(i).normalized(); p = p + nv * b * STEP
            vs.append(p)
        mm = bpy.data.meshes.new(name); mm.from_pydata(vs, [], tris); mm.update()
        for poly in mm.polygons: poly.use_smooth = True
        oo = bpy.data.objects.new(name, mm); sc.collection.objects.link(oo)
        mat = bpy.data.materials.new('g'); mat.use_nodes = True; bsdf = mat.node_tree.nodes['Principled BSDF']
        bsdf.inputs['Base Color'].default_value = (0.9, 0.62, 0.25, 1); bsdf.inputs['Metallic'].default_value = 0.6; bsdf.inputs['Roughness'].default_value = 0.35
        mm.materials.append(mat); return oo
    a = build('before', False); b = build('after', True); b.location.x = 1.0
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.6, 0.7, 0.9, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.8
    ld = bpy.data.lights.new('k', 'SUN'); ld.energy = 3.5; lo = bpy.data.objects.new('k', ld); sc.collection.objects.link(lo); lo.rotation_euler = (0.7, 0.2, 0.6)
    sc.render.resolution_x = 1400; sc.render.resolution_y = 760
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 2.05
    co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    for nm, ang in (('front', 0.0), ('back', math.pi)):
        co.location = (0.5 + 3 * math.sin(ang), -3 * math.cos(ang), 0.5); co.rotation_euler = (math.pi / 2, 0, ang)
        sc.render.filepath = RP + '-' + nm + '.png'; bpy.ops.render.render(write_still=True)
