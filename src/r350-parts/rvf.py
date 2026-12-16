# preview hands up close: python3 rvh.py dec.json out.png
import bpy, json, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; src, out = a[0], a[1]
d = json.load(open(src)); P = d['pos']; I = d['idx']
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
me = bpy.data.meshes.new('b'); me.from_pydata([(P[3*i], -P[3*i+2], P[3*i+1]) for i in range(len(P)//3)], [], [(I[k], I[k+1], I[k+2]) for k in range(0, len(I), 3)]); me.update()
for poly in me.polygons: poly.use_smooth = True
ob = bpy.data.objects.new('b', me); sc.collection.objects.link(ob)
mat = bpy.data.materials.new('g'); mat.use_nodes = True; b = mat.node_tree.nodes['Principled BSDF']
b.inputs['Base Color'].default_value = (1.0, 0.66, 0.22, 1); b.inputs['Metallic'].default_value = 0.6; b.inputs['Roughness'].default_value = 0.35; me.materials.append(mat)
sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.device = 'CPU'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.55, 0.7, 1.0, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.0
ld = bpy.data.lights.new('k', 'SUN'); ld.energy = 3.0; lo = bpy.data.objects.new('k', ld); sc.collection.objects.link(lo); lo.rotation_euler = (0.6, 0.3, 0.5)
sc.render.resolution_x = 500; sc.render.resolution_y = 500
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 0.23
co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
tgt = Vector((0, 0.0, 0.775))
import os
ims = []
for nm, pos in (('f', (0, -2.0, 0.9)), ('q', (1.2, -1.6, 0.9))):
    co.location = pos; dvec = tgt - Vector(pos); co.rotation_euler = dvec.to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = out + '-' + nm + '.png'; bpy.ops.render.render(write_still=True)
