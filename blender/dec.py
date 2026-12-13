# Blender: decimate the marching-cubes body and render it.  usage: blender -b -P dec.py -- in.json out.json ratio prefix
import bpy, json, sys, math
a = sys.argv[sys.argv.index('--') + 1:]; src, dst, RAT, RP = a[0], a[1], float(a[2]), a[3]
d = json.load(open(src)); P = d['pos']; I = d['idx']
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
me = bpy.data.meshes.new('b'); me.from_pydata([(P[3*i], -P[3*i+2], P[3*i+1]) for i in range(len(P)//3)], [], [(I[k], I[k+1], I[k+2]) for k in range(0, len(I), 3)]); me.update()
ob = bpy.data.objects.new('b', me); sc.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = RAT; bpy.ops.object.modifier_apply(modifier='d')
me = ob.data; me.calc_loop_triangles()
json.dump({'pos': [c for v in me.vertices for c in (v.co.x, v.co.z, -v.co.y)], 'idx': [i for t in me.loop_triangles for i in t.vertices]}, open(dst, 'w'))
print('dec', len(me.vertices), len(me.loop_triangles), flush=True)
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
