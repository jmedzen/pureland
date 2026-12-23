"""Author a local whole-quad exchange pair. Does not contact external services."""
import bpy, numpy as np, json
from pathlib import Path
from collections import Counter
import runpy
base=Path(__file__).resolve().parent/'gen'
out=base/'stem'
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def export(mesh,name):
    if mesh.validate(): raise ValueError(name+' topology changed')
    for f in mesh.polygons:f.use_smooth=True
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active=ob
    ob.select_set(True)
    bpy.context.view_layer.update()
    bpy.ops.export_scene.fbx(filepath=str(out/(name+'.fbx')),use_selection=True,object_types={'MESH'},use_mesh_modifiers=False,use_triangles=False,bake_anim=False,add_leaf_bones=False,mesh_smooth_type='FACE',axis_forward='-Z',axis_up='Y')
def readback(name,faces,vertices):
    reset()
    f=str(out/name)
    if name.endswith('.glb'):bpy.ops.import_scene.gltf(filepath=f)
    else:bpy.ops.import_scene.fbx(filepath=f)
    model=[obj for obj in bpy.data.objects if obj.type=='MESH']
    assert len(model)==1
    ob=model[0];m=ob.data
    poly=Counter(len(q.vertices) for q in m.polygons)
    assert poly==faces,(name,poly)
    assert len(m.vertices)==vertices
    x=np.array([tuple(ob.matrix_world@v.co) for v in m.vertices])
    print('REOPEN',name,poly,len(m.vertices),x.min(axis=0).round(5),x.max(axis=0).round(5))
    return x,[tuple(p.vertices) for p in m.polygons]
reset()
p=np.fromfile(out/'reference.xyz',np.float32).reshape((-1,3))[:,(0,2,1)]
p[:,1]*=-1
q=np.fromfile(out/'reference.quads',np.uint32).reshape((-1,4))
mesh=bpy.data.meshes.new('Original')
mesh.from_pydata(p.tolist(),[],q.tolist())
export(mesh,'Stem-Original-203904Q')
reset()
part=json.loads((base/'ctrl.model.json').read_text())[0]
assert part['name']=='stem'
mesh=bpy.data.meshes.new('Compact')
mesh.from_pydata([(v[0],-v[2],v[1]) for v in part['vertices']],[],part['quads'])
export(mesh,'Stem-Local-5888Q')
a,qa=readback('Stem-Original-203904Q.fbx',{4:203904},203906)
b,qb=readback('Stem-Local-5888Q.fbx',{4:5888},5890)
c,_=readback('Stem-Original.glb',{3:407808},203906)
assert np.max(np.abs(a.min(axis=0)-c.min(axis=0)))<.0001
assert np.max(np.abs(a.max(axis=0)-c.max(axis=0)))<.0001
# Keep metrics consistent with the portable FBX comparison tool.
tools=runpy.run_path(str(base.parent/'compare_fbx.py'))
scores=tools['compare'](out/'Stem-Original-203904Q.fbx',out/'Stem-Local-5888Q.fbx')
print('SAMPLED ERROR',scores)
candidate=scores['candidate']
assert candidate['budget_match']
assert not sum(candidate[k] for k in ('boundary_edges','oversubscribed_edges','winding_conflicts'))
for key in ('from_reference','from_low'):
    assert scores[key]['p95_mm']<22.0, scores[key]
(out/'deviation.json').write_text(json.dumps(scores,indent=2)+'\n')
runpy.run_path(str(base.parent/'package_study.py'))['export_kit']()
