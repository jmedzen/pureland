# Blender: bake per-vertex ambient occlusion and thickness for a figure dumped from the page.
# usage: blender -b -P bake_ao.py -- in.json out.bin [samples]
import bpy, json, sys, struct, time
argv = sys.argv[sys.argv.index('--') + 1:]
src, dst = argv[0], argv[1]; samples = int(argv[2]) if len(argv) > 2 else 64
d = json.load(open(src)); n = d['n']; P = d['pos']
verts = [(P[3*i], -P[3*i+2], P[3*i+1]) for i in range(n)]          # three.js y-up -> Blender z-up
I = d['idx'] or list(range(n))
faces = [(I[k], I[k+1], I[k+2]) for k in range(0, len(I), 3)]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples
me = bpy.data.meshes.new('fig'); me.from_pydata(verts, [], faces); me.update()
ob = bpy.data.objects.new('fig', me); sc.collection.objects.link(ob)
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
mat = bpy.data.materials.new('m'); mat.use_nodes = True; me.materials.append(mat)
w = bpy.data.worlds.new('w'); sc.world = w
def bake(name, dist, flip):
    if flip:
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.flip_normals(); bpy.ops.object.mode_set(mode='OBJECT')
    ca = me.color_attributes.new(name, 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = ca
    w.light_settings.distance = dist
    t = time.time()
    me.attributes.active_color = ca; me.attributes.render_color_index = me.color_attributes.find(name)
    r = bpy.ops.object.bake(type='AO', target='VERTEX_COLORS', margin=0); print('bake result', r, flush=True)
    print('baked', name, round(time.time() - t, 1), 's', flush=True)
    vals = [0.0] * (n * 4); ca.data.foreach_get('color', vals)
    if flip:
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.flip_normals(); bpy.ops.object.mode_set(mode='OBJECT')
    return [vals[4*i] for i in range(n)]
ao = bake('ao', 0.06, False)        # occlusion in the creases: the folds of the robe, under the arms, between the hands
th = bake('th', 0.05, True)         # looking inward: how much body lies behind each point (thin parts glow through)
out = bytearray(n * 2)
for i in range(n):
    out[2*i] = max(0, min(255, round((1 - ao[i]) * 255)))      # stored inverted so a missing attribute (0) means no occlusion
    out[2*i+1] = max(0, min(255, round((1 - th[i]) * 255)))
open(dst, 'wb').write(out)
import statistics
print('ao mean', statistics.mean(ao), 'th mean', statistics.mean(th))
