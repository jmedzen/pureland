# Blender: render a mesh json (three.js coords) from front-above, top and three-quarter. usage: blender -b -P rv.py -- in.json prefix cx cy cz scale
import bpy, json, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; src, RP = a[0], a[1]; C = Vector((float(a[2]), -float(a[4]), float(a[3]))); S = float(a[5])
d = json.load(open(src)); P = d['pos']; I = d['idx']
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
me = bpy.data.meshes.new('b'); me.from_pydata([(P[3*i], -P[3*i+2], P[3*i+1]) for i in range(len(P)//3)], [], [(I[k], I[k+1], I[k+2]) for k in range(0, len(I), 3)]); me.update()
for poly in me.polygons: poly.use_smooth = True
ob = bpy.data.objects.new('b', me); sc.collection.objects.link(ob)
mat = bpy.data.materials.new('g'); mat.use_nodes = True; b = mat.node_tree.nodes['Principled BSDF']
b.inputs['Base Color'].default_value = (0.9, 0.62, 0.25, 1); b.inputs['Metallic'].default_value = 0.5; b.inputs['Roughness'].default_value = 0.4; me.materials.append(mat)
sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.6, 0.7, 0.9, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.8
ld = bpy.data.lights.new('k', 'SUN'); ld.energy = 3.5; lo = bpy.data.objects.new('k', ld); sc.collection.objects.link(lo); lo.rotation_euler = (0.7, 0.2, 0.6)
sc.render.resolution_x = 600; sc.render.resolution_y = 450
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = S
co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
for nm, el, az in (('a', 0.45, 0.0), ('b', 1.45, 0.0), ('c', 0.6, 0.7)):
    dirv = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    co.location = C + dirv * 2.0
    co.rotation_euler = (-dirv).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = RP + '-' + nm + '.png'; bpy.ops.render.render(write_still=True)
