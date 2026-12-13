# Blender: render a dumped figure coloured by its baked occlusion (ch 0) or thinness (ch 1), front and back
import bpy, json, sys, math
argv = sys.argv[sys.argv.index('--') + 1:]
src, binf, out, ch = argv[0], argv[1], argv[2], int(argv[3])
d = json.load(open(src)); n = d['n']; P = d['pos']; I = d['idx'] or list(range(n))
B = open(binf, 'rb').read()
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
me = bpy.data.meshes.new('f'); me.from_pydata([(P[3*i], -P[3*i+2], P[3*i+1]) for i in range(n)], [], [(I[k], I[k+1], I[k+2]) for k in range(0, len(I), 3)]); me.update()
ca = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT')
vals = []
for i in range(n):
    v = B[2*i+ch] / 255.0; g = 1 - v if ch == 0 else v
    vals += [g, g, g, 1]
ca.data.foreach_set('color', vals)
ob = bpy.data.objects.new('f', me); sc.collection.objects.link(ob)
sc.render.engine = 'CYCLES'; sc.cycles.samples = 2; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.view_settings.view_transform = 'Standard'
mat = bpy.data.materials.new('m'); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear()
at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'c'; em = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial')
nt.links.new(at.outputs['Color'], em.inputs['Color']); nt.links.new(em.outputs[0], o.inputs[0]); me.materials.append(mat)
sc.render.resolution_x = 900; sc.render.resolution_y = 900
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 1.05
co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
for name, ang in (('front', 0.0), ('back', math.pi)):
    co.location = (3 * math.sin(ang), -3 * math.cos(ang), 0.45); co.rotation_euler = (math.pi / 2, 0, ang)
    sc.render.filepath = out + '-' + name + '.png'; bpy.ops.render.render(write_still=True)
