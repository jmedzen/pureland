"""Build the r401 editable geometry baseline with Blender 5.3 in background mode."""
import bpy
import json
import math
import numpy as np
from mathutils import Matrix, Vector
from pathlib import Path
import sys

folder = Path(sys.argv[sys.argv.index('--')+1])
meta = json.loads((folder/'scene.json').read_text())
raw = np.memmap(folder/'arrays.bin', mode='r', dtype='u1')
rows = meta['objects']
assert bpy.app.background and bpy.app.version >= (5, 3, 0)
assert len(rows) == 684 and len(meta['geometries']) == 219
assert [r['name'] for r in rows if r['name']][:3] == ['buddha','guanyin','shizhi']
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = '極樂世界 · r401'
scene.unit_settings.system = 'METRIC'
scene['source_sha256'] = meta['source']
scene['seed'] = meta['seed']
scene['snapshot'] = '桌面版 0 秒，化生蓮花另設盛開。材質為編輯用近似色。'
# Change of basis, preserving orientation: Three.js (x,y,z) -> Blender (x,-z,y).
C = np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1]],dtype='f4')
axis = Matrix(C)

def read(ref):
    return np.ndarray((ref['n'],ref['width']),dtype=ref['dtype'],buffer=raw,offset=ref['offset'])

def xyz(a):
    b = a[:,[0,2,1]].copy()
    b[:,1] *= -1
    return b

def put(attr, key, a):
    attr.foreach_set(key, np.ascontiguousarray(a).ravel())

def attribute(mesh,name,data):
    typ,field = {1:('FLOAT','value'),2:('FLOAT2','vector'),3:('FLOAT_VECTOR','vector'),
                 4:('FLOAT_COLOR','color'),16:('FLOAT4X4','value')}[data.shape[1]]
    attr = mesh.attributes.new(name,typ,'POINT')
    if len(data):
        put(attr.data, field,data)

def collection(name,parent=None,off=False):
    col=bpy.data.collections.new(name)
    (parent or scene.collection).children.link(col)
    col.hide_viewport=col.hide_render=off
    return col

def link(col,name,data=None):
    o=bpy.data.objects.new(name,data)
    col.objects.link(o)
    if data is None:
        o.empty_display_size=.025
    return o

# Keep expensive layers independently switchable. Prototypes remain usable by Object Info.
main=collection('01  西方三聖與華座')
pond=collection('02  七寶池與蓮花')
land=collection('03  琉璃地與樓閣')
garden=collection('04  寶樹與眾鳥')
people=collection('05  聖眾與天樂')
dense=collection('06  高密度細節 · 按需開啟',off=True)
effects=collection('07  光效與動態參考 · 預設隱藏',off=True)
protos=collection('08  實例原型 · 共用網格',off=True)
rig=collection('09  鏡頭與工作燈')
birth=collection('化生蓮花 · 盛開',pond)
fx=collection('光暈與粒子定位',effects)
inactive=collection('未啟動與著色器效果',effects)
depth=collection('深度遮罩 · 勿疊加渲染',effects)
heavy={300:'寶樹細部',435:'九品蓮子',**{i:'九品花瓣' for i in range(427,433)}}
cols={}
for s,label in meta['sections'].items():
    n=int(s)
    parent=(main if n in (4270,4946) else pond if n in (911,1009,1097,1125,1165,1244,2677,6737,7572)
            else land if n in (290,755,1572,3387) else garden if n in (1828,2778)
            else effects if n in (251,6137,6319) else dense if n==7522 else people)
    if any(o['section']==n for o in rows):
        cols[n]=collection(label,parent)
hcols={k:collection(k,dense) for k in sorted(set(heavy.values()))}

def destination(r):
    if r.get('material',{}).get('depthOnly'): return depth
    if r['type'] in ('Sprite','Points') or r['id'] in (360,361,362,386,398,403,409,556,681): return fx
    if r.get('geo') == 28 or r['section']==8240 and r['type']=='Mesh': return fx
    if not r['visible'] or r.get('matrices',{}).get('n') == 0: return inactive
    if r['id'] in heavy: return hcols[heavy[r['id']]]
    if r['section']==6737 and r['name']: return birth
    return cols[r['section']]

figures={395:'阿彌陀佛',400:'觀世音菩薩',406:'大勢至菩薩'}
special={396:'阿彌陀佛 · 本體',401:'觀世音菩薩 · 本體',407:'大勢至菩薩 · 本體',405:'觀音手中蓮花',
         417:'身光化佛',418:'講堂化佛',682:'地下金幢',683:'地下金地',300:'寶樹細部',
         433:'九品荷葉',434:'九品蓮臺',435:'九品蓮子'}
lotus={25:'荷葉',26:'花冠',27:'蓮臺',28:'光柱',29:'蓮子'}
def title(r):
    i=r['id']
    label=figures.get(i) or special.get(i) or r['name'] or meta['sections'][str(r['section'])]
    if r['section']==1244 and 'geo' in r: label=lotus.get(r['geo'],label)
    if r.get('geo') in range(118,124):
        label+=' · 花瓣 %d'%(r['geo']-117)
    if r['type']=='Sprite': label+=' · 光暈'
    if r['type']=='Points': label+=' · 光點'
    if r.get('material',{}).get('depthOnly'): label+=' · 遮罩'
    return '%03d  %s'%(i,label)

# Named basis is passed from points to instances. Translation comes from editable point positions.
def instancer():
    tree=bpy.data.node_groups.new('r401 · 定位點與原型','GeometryNodeTree')
    tree.is_modifier=True
    iface=tree.interface
    iface.new_socket(name='Geometry',in_out='INPUT',socket_type='NodeSocketGeometry')
    sock=iface.new_socket(name='原型',in_out='INPUT',socket_type='NodeSocketObject')
    color=iface.new_socket(name='單色材質',in_out='INPUT',socket_type='NodeSocketMaterial')
    use=iface.new_socket(name='指定單色',in_out='INPUT',socket_type='NodeSocketBool')
    iface.new_socket(name='Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry')
    def node(kind,x,y):
        n=tree.nodes.new(kind)
        n.location=(x,y)
        return n
    inp=node('NodeGroupInput',-680,240)
    inp.location.x=-1020
    info=node('GeometryNodeObjectInfo',-780,80)
    paint=node('GeometryNodeSetMaterial',-510,80)
    inst=node('GeometryNodeInstanceOnPoints',-180,240)
    basis=node('GeometryNodeInputNamedAttribute',-180,-320)
    basis.data_type='FLOAT4X4'
    basis.inputs['Name'].default_value='r401_basis'
    transform=node('GeometryNodeInstanceTransform',-180,-160)
    mul=node('FunctionNodeMatrixMultiply',80,-160)
    setmat=node('GeometryNodeSetInstanceTransform',320,240)
    out=node('NodeGroupOutput',560,240)
    wire=tree.links.new
    wire(inp.outputs[0],inst.inputs['Points'])
    wire(inp.outputs[1],info.inputs['Object'])
    wire(info.outputs['Geometry'],paint.inputs['Geometry'])
    wire(inp.outputs[2],paint.inputs['Material'])
    wire(inp.outputs[3],paint.inputs['Selection'])
    wire(paint.outputs['Geometry'],inst.inputs['Instance'])
    wire(inst.outputs[0],setmat.inputs['Instances'])
    wire(transform.outputs[0],mul.inputs[0])
    wire(basis.outputs[0],mul.inputs[1])
    wire(mul.outputs[0],setmat.inputs['Transform'])
    wire(setmat.outputs[0],out.inputs[0])
    return tree,sock.identifier,color.identifier,use.identifier

tree,proto_key,mat_key,use_key=instancer()
meshes={}
materials={}
palette={290:(.76,.61,.32),755:(.92,.65,.24),911:(.92,.71,.3),1009:(.22,.7,.71),
         1165:(.2,.69,.78),1828:(.12,.58,.37),3387:(.83,.43,.16),7572:(.88,.64,.25)}

def material(name,rgb):
    key=tuple(round(max(0,min(1,c)),4) for c in rgb[:3])
    if key not in materials:
        m=bpy.data.materials.new(name)
        m.diffuse_color=(*key,1)
        m.roughness=.39
        m.metallic=.23 if key[0]>key[2]*1.6 else .05
        bsdf=m.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value=(*key,1)
        bsdf.inputs['Roughness'].default_value=m.roughness
        bsdf.inputs['Metallic'].default_value=m.metallic
        materials[key]=m
    return materials[key]

def assign(o,r):
    colors=r['material']['colors']
    mesh=o.data
    if not len(mesh.polygons): return
    if 'uRobe' in colors and 'aPart' in mesh.attributes:
        slots=[material(label,colors[k]) for k,label in [('uRobe','法衣'),('uFace','面容'),('uHair','髮髻'),
               ('uOrn','瓔珞'),('uSkin','膚色'),('uScarf','披帛')]]
        if not mesh.materials:
            for m in slots: mesh.materials.append(m)
            g=meta['geometries'][r['geo']]
            p=read(g['attrs']['aPart'])[:,0]
            indices=np.empty(len(mesh.loops),dtype='i4')
            mesh.loops.foreach_get('vertex_index',indices)
            v=p[indices.reshape(-1,3)].mean(axis=1)
            idx=np.rint(v).astype('i4')
            idx[(idx==6)&(v<=6)]=1
            idx[(idx<0)|(idx>5)]=0
            put(mesh.polygons,'material_index',idx)
    else:
        rgb=next((colors[k] for k in ('uTip','uColor','uA','uTint','base') if k in colors),None)
        if 'instanceColor' in r.get('extra',{}) and r['matrices']['n']:
            tint=read(r['extra']['instanceColor']).mean(axis=0)
            rgb=tint if rgb is None else tint*rgb
        if 'aBan' in r.get('extra',{}):
            rgb=read(r['extra']['aBan']).mean(axis=0)
        if rgb is None:
            rgb=(.08,.56,.35) if r['geo']==25 else palette.get(r['section'],(.93,.74,.41))
        slots=[material(title(r),rgb)]
        if not mesh.materials: mesh.materials.append(slots[0])
    for slot,m in zip(o.material_slots,slots):
        slot.link='OBJECT'
        slot.material=m

def mesh_for(r):
    gid=r['geo']
    if gid in meshes: return meshes[gid]
    g=meta['geometries'][gid]
    a=g['attrs']
    v=xyz(read(a['position']))
    idx=read(g['index']).ravel() if g['index'] else np.arange(len(v),dtype='i4')
    assert not len(idx) or idx.min()>=0 and idx.max()<len(v)
    mesh=bpy.data.meshes.new('G%03d · '%gid+title(r))
    meshes[gid]=mesh
    mesh['r401_geometry']=gid
    if not len(v): return mesh
    mesh.vertices.add(len(v))
    put(mesh.vertices,'co',v)
    if r['type']=='LineSegments':
        mesh.edges.add(len(idx)//2)
        put(mesh.edges,'vertices',idx)
    elif r['type']!='Points':
        assert len(idx)%3==0
        mesh.loops.add(len(idx))
        put(mesh.loops,'vertex_index',idx)
        mesh.polygons.add(len(idx)//3)
        put(mesh.polygons,'loop_start',np.arange(0,len(idx),3,dtype='i4'))
        put(mesh.polygons,'use_smooth',np.full(len(idx)//3,'normal' in a,dtype=bool))
    mesh.update(calc_edges=True)
    if mesh.validate(verbose=False,clean_customdata=False):
        assert gid==152 and len(idx)//3-len(mesh.polygons)==2
        print('Removed two duplicate triangles from geometry 152')
        idx=np.empty(len(mesh.loops),dtype='i4')
        mesh.loops.foreach_get('vertex_index',idx)
    if 'uv' in a and len(mesh.loops):
        uv=mesh.uv_layers.new(name='UVMap',do_init=False)
        put(uv.uv,'vector',read(a['uv'])[idx])
    for k,ref in a.items():
        if k=='position': continue
        data=read(ref)
        if k=='normal':
            data=xyz(data)
            if len(mesh.polygons):
                mesh.normals_split_custom_set_from_vertices(data)
            k='r401_normal'
        attribute(mesh,k,data)
    return mesh

def instances(r):
    ref=r['matrices']
    count=ref['n']
    p=bpy.data.meshes.new('排列 · '+title(r))
    if count:
        a=read(ref).reshape(-1,4,4)
        b=C @ a @ C.T
        p.vertices.add(count)
        put(p.vertices,'co',b[:,3,:3])
        b[:,3,:3]=0
        attribute(p,'r401_basis',b.reshape(-1,16))
        for key,extra in r['extra'].items():
            attribute(p,key,read(extra))
    p.update()
    return p

objects=[]
for r in rows:
    col=destination(r)
    mesh=mesh_for(r) if 'geo' in r else None
    name=title(r)
    if 'matrices' in r:
        proto=link(protos,'原型 '+name,mesh)
        assign(proto,r)
        o=link(col,name,instances(r))
        mod=o.modifiers.new('排列 · 原型','NODES')
        mod.node_group=tree
        getattr(mod.properties.inputs,proto_key).value=proto
        if len(proto.material_slots)==1:
            getattr(mod.properties.inputs,mat_key).value=proto.material_slots[0].material
            getattr(mod.properties.inputs,use_key).value=True
        o['instances']=r['matrices']['n']
    else:
        o=link(col,name,mesh)
        if mesh and not r['material']['depthOnly']: assign(o,r)
    if r['parent'] is not None: o.parent=objects[r['parent']]
    o.matrix_basis=axis @ Matrix(np.array(r['local']).reshape(4,4).T) @ axis.transposed()
    o['r401_id']=r['id']
    o['source_section']=r['section']
    o['source_type']=r['type']
    if 'material' in r:
        o['source_material']=json.dumps(r['material'],separators=(',',':'))
    objects.append(o)

def camera(name,pos,target,lens):
    cam=link(rig,name,bpy.data.cameras.new(name))
    cam.location=pos
    cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=lens
    cam.data.clip_end=1500
    return cam

scene.camera=camera('01 · 三聖與華座',(0,19,28),(0,106,21),27)
camera('02 · 化生蓮花',(3,-24,8.8),(3,-13.6,.75),34)
camera('03 · 全境',(18,-165,160),(0,53,0),31)
cam=camera('04 · 網頁起點',(0,0,0),(0,1,0),36)
cam.matrix_world=axis @ Matrix(np.array(meta['camera']['world']).reshape(4,4).T)
cam.data.lens=18/(meta['camera']['aspect']*math.tan(math.radians(meta['camera']['fov'])/2))
sun=link(rig,'朝光',bpy.data.lights.new('朝光','SUN'))
sun.data.energy=2.1
sun.data.angle=.26
sun.rotation_euler=(.52,-.38,-.22)
sun.location=(0,40,55)
scene.world=bpy.data.worlds.new('晴空')
scene.world.color=(.52,.73,.95)
scene.world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.65,.81,1,1)
scene.render.resolution_x=1600
scene.render.resolution_y=900
scene.render.resolution_percentage=100
scene.render.engine='CYCLES'
scene.cycles.samples=24
scene.cycles.max_bounces=2
scene.cycles.use_denoising=True
scene.display.shading.color_type='MATERIAL'
scene.display.shading.show_cavity=True
scene.display.shading.cavity_type='WORLD'
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.clip_end=2000
            sp.overlay.show_overlays=False
            sp.shading.color_type='MATERIAL'
            sp.region_3d.view_location=(0,106,20)
            sp.region_3d.view_distance=112
            sp.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
            sp.region_3d.view_perspective='CAMERA'
            sp.region_3d.view_camera_zoom=11
bpy.context.view_layer.objects.active=objects[396]
objects[396].select_set(True)
bpy.context.view_layer.update()
def world(o):
    return world(o.parent) @ o.matrix_basis if o.parent else o.matrix_basis

for r,o in zip(rows,objects):
    want=C @ np.array(r['world']).reshape(4,4).T @ C.T
    assert np.allclose(want,world(o),atol=.0001),o.name
bpy.data.texts.new('使用說明').write((Path(__file__).parent/'README.md').read_text())
output=folder/'Pureland-r401.blend'
assert not output.exists()
bpy.ops.wm.save_as_mainfile(filepath=str(output),compress=True)
print('Saved',output.stat().st_size,'bytes',len(meshes),'meshes')
