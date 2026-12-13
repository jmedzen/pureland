# Blender: unite the Buddha's body (torso, neck, shoulders, bare right arm, sleeved left arm, crossed legs) into one sculpted form.
# voxel remesh -> volume-preserving Laplacian smooth (soft fillets where forms meet) -> decimate -> write the new mesh (y-up)
# usage: blender -b -P fuse2.py -- in.json comps.json out.json vox iters ratio [render_prefix]
import bpy, bmesh, json, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
src, cfile, dst = a[0], a[1], a[2]; VOX = float(a[3]); IT = int(a[4]); RAT = float(a[5]); RP = a[6] if len(a) > 6 else None
d = json.load(open(src)); P = d['pos']; I = d['idx']
keep = set(json.load(open(cfile)))          # vertex indices of the body pieces
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
tris = [(I[k], I[k+1], I[k+2]) for k in range(0, len(I), 3)]
tris = [t for t in tris if t[0] in keep]
used = sorted({i for t in tris for i in t}); rem = {v: k for k, v in enumerate(used)}
me = bpy.data.meshes.new('b'); me.from_pydata([(P[3*i], -P[3*i+2], P[3*i+1]) for i in used], [], [(rem[x], rem[y], rem[z]) for x, y, z in tris]); me.update()
ob = bpy.data.objects.new('b', me); sc.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
def apply(m): bpy.ops.object.modifier_apply(modifier=m.name)
m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = VOX; apply(m)
print('remeshed', len(me.vertices), flush=True)
m = ob.modifiers.new('s', 'LAPLACIANSMOOTH'); m.lambda_factor = 1.0; m.iterations = IT; m.use_volume_preserve = True; m.use_normalized = True; apply(m)
m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = RAT; apply(m)
me = ob.data; me.calc_loop_triangles()
print('final', len(me.vertices), len(me.loop_triangles), flush=True)
out = {'pos': [c for v in me.vertices for c in (v.co.x, v.co.z, -v.co.y)], 'idx': [i for t in me.loop_triangles for i in t.vertices]}
json.dump(out, open(dst, 'w'))
if RP:
    for poly in me.polygons: poly.use_smooth = True
    mat = bpy.data.materials.new('g'); mat.use_nodes = True; b = mat.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.9, 0.62, 0.25, 1); b.inputs['Metallic'].default_value = 0.5; b.inputs['Roughness'].default_value = 0.4; me.materials.append(mat)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.6, 0.7, 0.9, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.8
    ld = bpy.data.lights.new('k', 'SUN'); ld.energy = 3.5; lo = bpy.data.objects.new('k', ld); sc.collection.objects.link(lo); lo.rotation_euler = (0.7, 0.2, 0.6)
    sc.render.resolution_x = 600; sc.render.resolution_y = 560
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 0.95
    co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    for nm, ang in (('a', 0.0), ('b', 2.6), ('c', 1.57)):
        co.location = (3 * math.sin(ang), -3 * math.cos(ang), 0.36); co.rotation_euler = (math.pi / 2, 0, ang)
        sc.render.filepath = RP + '-' + nm + '.png'; bpy.ops.render.render(write_still=True)
