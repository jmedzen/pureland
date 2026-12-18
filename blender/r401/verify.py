"""Reopen in a clean Blender process and compare the saved data to Three.js."""
from collections import Counter
from pathlib import Path
import json
import sys

import bpy
import numpy as np

folder=Path(sys.argv[sys.argv.index('--')+1])
data=json.loads((folder/'scene.json').read_text())
raw=np.memmap(folder/'arrays.bin',mode='r',dtype='u1')
scene=bpy.context.scene
assert Path(bpy.data.filepath).resolve()==(folder/'Pureland-r401.blend').resolve()
assert scene['source_sha256']==data['source'] and not bpy.data.libraries
assert not bpy.utils.blend_paths(absolute=True)
assert scene.camera and len(bpy.data.cameras)==4 and bpy.data.texts.get('使用說明')
assert all(o.data is not None for o in scene.objects if o.type=='MESH')
objs={o['r401_id']:o for o in scene.objects if 'r401_id' in o}
geos={m['r401_geometry']:m for m in bpy.data.meshes if 'r401_geometry' in m}
assert len(objs)==len(data['objects'])==684 and len(geos)==len(data['geometries'])==219
assert all(objs[k].visible_get() for k in (396,401,407,467,474))
assert all(not objs[k].visible_get() for k in (300,397,402,408,556,681))
assert sum(objs[k]['instances'] for k in range(467,473))==93
# Enable every layer for validation only. Do not save these changes.
for col in scene.collection.children:
    if col.name.startswith(('06','07')):
        col.hide_viewport=False
bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get()
C=np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1]],dtype='f4')

def read(ref):
    return np.ndarray((ref['n'],ref['width']),dtype=ref['dtype'],buffer=raw,offset=ref['offset'])

def check(src,field,want,label):
    got=np.empty(want.shape,dtype=want.dtype)
    src.foreach_get(field,got.ravel())
    assert np.array_equal(got,want),label

def check_attrs(mesh,refs):
    for k,ref in refs.items():
        if k=='position' or not ref['n']: continue
        a=read(ref)
        if k=='normal':
            a=a @ C[:3,:3].T
            k='r401_normal'
        check(mesh.attributes[k].data,{1:'value',2:'vector',3:'vector',4:'color'}[ref['width']],a,(mesh.name,k))

checked=0
for r in data['objects']:
    o=objs[r['id']]
    want=C @ np.array(r['world']).reshape(4,4).T @ C.T
    assert np.allclose(o.matrix_world,want,atol=1e-4),o.name
    if 'matrices' not in r:
        if 'geo' in r: assert o.data==geos[r['geo']]
        continue
    n=r['matrices']['n']
    assert len(o.data.vertices)==n
    if not n: continue
    ev=o.evaluated_get(dg)
    assert not list(ev.modifiers[0].node_warnings),o.name
    g=ev.evaluated_geometry()
    refs=g.instance_references()
    assert len(refs)==1 and len(refs[0].mesh.vertices)==len(geos[r['geo']].vertices),o.name
    pts=g.instances_pointcloud()
    assert len(pts.points)==n
    want=C @ read(r['matrices']).reshape(-1,4,4) @ C.T
    check(pts.attributes['instance_transform'].data,'value',want,o.name)
    check_attrs(o.data,r['extra'])
    checked+=n

kinds={r['geo']:r['type'] for r in data['objects'] if 'geo' in r}
for gid,g in enumerate(data['geometries']):
    mesh=geos[gid]
    coords=read(g['attrs']['position'])
    assert len(coords)==len(mesh.vertices)
    if not len(coords): continue
    check(mesh.vertices,'co',coords @ C[:3,:3].T,mesh.name)
    check_attrs(mesh,g['attrs'])
    if kinds[gid] in ('Points','LineSegments'): continue
    idx=read(g['index']).ravel() if g['index'] else np.arange(len(coords),dtype='i4')
    if gid==152:
        faces=idx.reshape(-1,3)
        _,first=np.unique(np.sort(faces,axis=1),axis=0,return_index=True)
        assert len(first)==len(faces)-2
        idx=faces[np.sort(first)].ravel()
    assert len(mesh.loops)==len(idx)
    check(mesh.loops,'vertex_index',idx,mesh.name)
    if 'uv' in g['attrs']:
        check(mesh.uv_layers['UVMap'].uv,'vector',read(g['attrs']['uv'])[idx],mesh.name)
assert checked==496691
print('Verified',len(objs),'objects',len(geos),'geometries',checked,'instance transforms')
print('Source types',dict(Counter(o['type'] for o in data['objects'])))
print('Unique vertices',sum(len(g.vertices) for g in geos.values()),'triangles',sum(len(g.polygons) for g in geos.values()))
for key in (396,401,407):
    o=objs[key]
    print(o.name,len(o.data.vertices),len(o.data.polygons))
