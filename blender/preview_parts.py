# Blender: render a dumped figure in plain polished gold, front, three-quarter back and side, to judge its form
import bpy, json, sys, math
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
src, outp = argv[0], argv[1]
d = json.load(open(src)); n = d['n']; P = d['pos']; I = d['idx'] or list(range(n))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
mm = bpy.data.meshes.new('f'); mm.from_pydata([(P[3*i], -P[3*i+2], P[3*i+1]) for i in range(n)], [], [(I[k], I[k+1], I[k+2]) for k in range(0, len(I), 3)]); mm.update()
for poly in mm.polygons: poly.use_smooth = True
PT = d['part']; COLS = [(1,0.3,0.1),(1,0.9,0.5),(0.2,0.3,1),(1,1,1),(0.9,0.6,0.2),(0.4,0.9,1),(0.2,0.9,0.3),(0.9,0.2,0.9),(0.6,0.2,0.1)]
ca = mm.color_attributes.new('pc', 'FLOAT_COLOR', 'POINT'); vals = []
for i in range(n): c = COLS[int(round(PT[i])) % 9]; vals += [c[0], c[1], c[2], 1]
ca.data.foreach_set('color', vals)
mat = bpy.data.materials.new('g'); mat.use_nodes = True; bsdf = mat.node_tree.nodes['Principled BSDF']
bsdf.inputs['Base Color'].default_value = (0.9, 0.62, 0.25, 1); bsdf.inputs['Metallic'].default_value = 0.5; bsdf.inputs['Roughness'].default_value = 0.4
at = mat.node_tree.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'pc'; mat.node_tree.links.new(at.outputs['Color'], bsdf.inputs['Base Color']); bsdf.inputs['Metallic'].default_value = 0.0
mm.materials.append(mat)
ob = bpy.data.objects.new('f', mm); sc.collection.objects.link(ob)
sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.6, 0.7, 0.9, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.8
ld = bpy.data.lights.new('k', 'SUN'); ld.energy = 3.5; lo = bpy.data.objects.new('k', ld); sc.collection.objects.link(lo); lo.rotation_euler = (0.7, 0.2, 0.6)
sc.render.resolution_x = 600; sc.render.resolution_y = 640
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 1.1
co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
for nm, ang in (('a', 0.0), ('b', 2.6), ('c', 1.57)):
    co.location = (3 * math.sin(ang), -3 * math.cos(ang), 0.5); co.rotation_euler = (math.pi / 2, 0, ang)
    sc.render.filepath = outp + '-' + nm + '.png'; bpy.ops.render.render(write_still=True)
