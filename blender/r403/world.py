"""Layer the r403 environment on a verified r402 snapshot. Never resave the input."""
import bpy
import math, json, hashlib, sys
import numpy as np
from mathutils import Vector
from pathlib import Path

args=sys.argv[sys.argv.index('--')+1:]
work=Path(args[0]).resolve()
data,scene=bpy.data,bpy.context.scene
root=Path(__file__).parent
info=json.loads((work/'craft.json').read_text())
base={o['r401_id']:o for o in scene.objects if 'r401_id' in o}
assert len(base)==684 and bpy.app.background

def transforms(rows):
    out=[]
    for x,y,z,k,a in rows:
        c,s=k*math.cos(a),k*math.sin(a)
        out.append([[c,s,0,0],[-s,c,0,0],[0,0,k,0],[x,-z,y,1]])
    return np.array(out,dtype='f4')

def readbuf(group,key,n,dtype='f4'):
    a=np.empty(n*len(group),dtype=dtype)
    group.foreach_get(key,a)
    return a

def digest():
    # Cover all imported objects, including instanced people and their prototype meshes.
    h=hashlib.sha256()
    visited=set()
    def record(o):
        if o in visited:return
        visited.add(o)
        h.update(o.name.encode())
        h.update(np.asarray(o.matrix_basis,dtype='f4').tobytes())
        if o.type!='MESH':return
        g=o.data
        for group,key,n,dtype in [(g.vertices,'co',3,'f4'),(g.loops,'vertex_index',1,'i4'),(g.polygons,'material_index',1,'i4')]:
            h.update(readbuf(group,key,n,dtype).tobytes())
        if 'r401_basis' in g.attributes:
            h.update(readbuf(g.attributes['r401_basis'].data,'value',16).tobytes())
        for slot in o.material_slots:
            if not slot.material:continue
            h.update(slot.name.encode())
            h.update(np.asarray(slot.material.diffuse_color,dtype='f4').tobytes())
        if o.modifiers and o.modifiers[0].type=='NODES':
            record(o.modifiers[0].properties.inputs.Socket_1.value)
    for i in sorted(base):
        if i not in (1,*range(2,11),*range(32,41)):record(base[i])
    return h.hexdigest()

def coords(it):
    p=np.asarray(it['vertices'],dtype='f4').reshape(-1,3)[:,[0,2,1]]
    p[:,1]*=-1
    return p

def verify():
    assert scene.name.endswith('r403')
    assert digest()==(work/'protected.sha').read_text()
    assert not data.libraries and not bpy.utils.blend_paths(absolute=True)
    assert data.texts['r403 · 環境與光影'].as_string()==(root/'README.md').read_text()
    graph=bpy.context.evaluated_depsgraph_get()
    for it in info['objects']:
        o=data.objects[it['name']].evaluated_get(graph)
        assert not list(o.modifiers[0].node_warnings)
        geo=o.evaluated_geometry()
        cloud=geo.instances_pointcloud()
        a=readbuf(cloud.attributes['instance_transform'].data,'value',16)
        assert np.allclose(a,transforms(it['placements']).ravel(),atol=1e-5)
        refs=geo.instance_references()
        m=refs[0].mesh
        assert np.allclose(readbuf(m.vertices,'co',3),coords(it).ravel())
        assert np.array_equal(readbuf(m.loops,'vertex_index',1,'i4'),it['faces'])
        assert np.allclose(readbuf(m.color_attributes['jewel'].data,'color',4).reshape(-1,4)[:,:3].ravel(),it['colors'])
        fi=np.array(it['faces']).reshape(-1,3)
        assert np.array_equal(readbuf(m.polygons,'material_index',1,'i4'),np.array(it['finish'])[fi[:,0]])
        assert len(m.uv_layers)==1
        print('OK',o.name,len(cloud.points),len(m.polygons))
    print('Verified geometry, colours, material groups, placements and protection hash',digest())

def group(name,hide=False):
    g=data.collections.new(name)
    scene.collection.children.link(g)
    g.hide_viewport=g.hide_render=hide
    return g

def obj(group,name,mesh):
    o=data.objects.new(name,mesh)
    group.objects.link(o)
    return o

def node(m,name,x,y):
    n=m.node_tree.nodes.new('ShaderNode'+name)
    n.location=(x,y)
    return n

def pigment(name,metal,rough,coat,emission,subsurface,film):
    m=data.materials.new(name)
    m.diffuse_color=(.67,.37,.12,1) if metal else (.32,.63,.55,1)
    link=m.node_tree.links.new
    b=m.node_tree.nodes.get('Principled BSDF')
    b.location=(180,260)
    m.node_tree.nodes.get('Material Output').location=(535,260)
    for param,val in [('Metallic',metal),('Roughness',rough),('Coat Weight',coat),('Coat Roughness',.116),
                      ('Emission Strength',emission),('Thin Film Thickness',film),('Thin Film IOR',1.33),
                      ('Subsurface Weight',subsurface),('Subsurface Scale',.009)]:
        b.inputs[param].default_value=val
    c=node(m,'VertexColor',-790,500)
    c.layer_name='jewel'
    attr=c.outputs['Color']
    pos=node(m,'NewGeometry',-1130,-35)
    noise=node(m,'TexNoise',-830,-38)
    noise.inputs['Scale'].default_value=134 if metal else 29
    noise.inputs['Detail'].default_value=4
    noise.inputs['Roughness'].default_value=.64
    link(pos.outputs['Position'],noise.inputs['Vector'])
    texture=noise.outputs['Fac']
    if '葉' in name or '華瓣' in name:
        uv=node(m,'TexCoord',-1280,-505)
        wave=node(m,'TexWave',-810,-514)
        wave.inputs['Scale'].default_value=7.3
        wave.inputs['Distortion'].default_value=1.22
        wave.inputs['Detail'].default_value=3
        link(uv.outputs['UV'],wave.inputs['Vector'])
        blend=node(m,'MixRGB',-490,-90)
        blend.inputs[0].default_value=.38
        link(texture,blend.inputs[1]);link(wave.outputs['Fac'],blend.inputs[2])
        texture=blend.outputs[0]
    body=node(m,'MixRGB',-115,465)
    body.blend_type='MULTIPLY';body.inputs[0].default_value=.13 if metal else .24
    link(attr,body.inputs[1]);link(texture,body.inputs[2])
    link(body.outputs[0],b.inputs['Base Color'])
    link(attr,b.inputs['Emission Color'])
    bump=node(m,'Bump',-132,-120)
    bump.inputs['Distance'].default_value=.00076 if metal else .0018
    bump.inputs['Strength'].default_value=.19
    link(texture,bump.inputs['Height']);link(bump.outputs[0],b.inputs['Normal'])
    if '露珠' in name:
        b.inputs['Transmission Weight'].default_value=.32
        b.inputs['IOR'].default_value=1.415
    if '華瓣' in name or '葉' in name:
        trans=node(m,'BsdfTranslucent',310,-480);link(attr,trans.inputs[0])
        add=node(m,'MixShader',725,183);add.inputs[0].default_value=.235
        link(b.outputs[0],add.inputs[1]);link(trans.outputs[0],add.inputs[2])
        out=m.node_tree.nodes.get('Material Output');out.location=(975,191)
        link(add.outputs[0],out.inputs[0])
    return m

def build_geometry():
    layers=group('13  國土細作 · 由定位點控制')
    protos=group('14  細作原型 · 修改網格時開啟',True)
    table=[('鏨金',.92,.214,.26,.045,0,0),('翡翠',.06,.253,.44,.077,.29,112),
           ('釉彩與露珠',.03,.14,.55,.069,.04,302),('珊瑚',.08,.28,.34,.05,.18,114),
           ('七寶樹葉',.04,.327,.21,.066,.045,214),('華瓣',0,.368,.05,.16,.17,0),
           ('母貝真珠',.16,.19,.56,.12,.09,482),('琥珀流光',.12,.22,.37,1.36,.07,230)]
    palette=[pigment(*t) for t in table]
    old=data.objects['階前 · 青黃赤白華']
    old.hide_render=old.hide_viewport=True
    tree=base[265].modifiers[0].node_group
    for it in info['objects']:
        name=it['name'];m=data.meshes.new(name);v=coords(it)
        f=np.asarray(it['faces'],dtype='i4').reshape(-1,3)
        m.from_pydata(v.tolist(),[],f.tolist())
        m.update()
        assert not m.validate(),name
        for mat in palette:m.materials.append(mat)
        idx=np.array(it['finish'],dtype='i4')[f[:,0]]
        m.polygons.foreach_set('material_index',idx)
        m.polygons.foreach_set('use_smooth',np.asarray((idx!=2)|(it['name'].startswith('池畔')),dtype='?'))
        col=np.asarray(it['colors'],dtype='f4').reshape(-1,3)
        color=m.color_attributes.new(name='jewel',type='FLOAT_COLOR',domain='POINT')
        color.data.foreach_set('color',np.column_stack([col,np.ones(len(v),dtype='f4')]).ravel())
        m.attributes.new('flex','FLOAT','POINT').data.foreach_set('value',np.asarray(it['flex'],dtype='f4'))
        tex=m.uv_layers.new(name='經緯')
        uv=np.asarray(it['uv'],dtype='f4').reshape(-1,2)
        tex.uv.foreach_set('vector',uv[f.ravel()].ravel())
        m.update()
        master=obj(protos,'原型 · '+name,m)
        a=transforms(it['placements'])
        pts=data.meshes.new('位置 · '+name)
        pts.from_pydata(a[:,3,:3].tolist(),[],[])
        a[:,3,:3]=0
        pts.attributes.new('r401_basis','FLOAT4X4','POINT').data.foreach_set('value',a.ravel())
        pts.update()
        o=obj(layers,name,pts)
        mod=o.modifiers.new('細作 · 編輯定位點','NODES')
        mod.node_group=tree
        mod.properties.inputs.Socket_1.value=master
        mod.properties.inputs.Socket_3.value=False
        o['instances']=len(a)
    # Assign the r402 environment's original surfaces local finishes, leaving every actor material intact.
    for name in ['外園 · 八角重簷寶閣','外園寶林 · 琉璃枝葉','池岸旃檀 · 花葉垂布','七寶講堂 · 真珠交絡','光明臺 · 華光垂瓔','功德草 · 左右旋']:
        source=data.objects[name].modifiers[0].properties.inputs.Socket_1.value
        m=source.data
        a=readbuf(m.color_attributes['jewel'].data,'color',4).reshape(-1,4)
        f=readbuf(m.loops,'vertex_index',1,'i4').reshape(-1,3)
        c=a[f].mean(axis=1)
        red,green,blue=c[:,0],c[:,1],c[:,2]
        mask=np.full(len(f),3,dtype='i4')
        mask[green>red]=1
        mask[(red>blue*1.7)&(green>.27)]=0
        mask[(green>.68)&(blue>.67)&(red>.54)]=6
        if '草' in name or '樹' in name or '池岸' in name:mask[green>red]=4
        if '寶林' in name:
            trunk=(a[:,0]>a[:,1]*1.2)&(a[:,1]<.38)&(a[:,2]<.18)
            a[trunk,:3]=[.34,.55,.71]
            m.color_attributes['jewel'].data.foreach_set('color',a.ravel())
            mask[trunk[f[:,0]]]=2
        m.materials.clear()
        for mat in palette:m.materials.append(mat)
        m.polygons.foreach_set('material_index',mask)
        m.polygons.foreach_set('use_smooth',np.asarray(mask!=6,dtype='?'))
        m.update()

def illumination():
    sky=scene.world
    ramp=next(n for n in sky.node_tree.nodes if n.type=='VALTORGB')
    for stop,col in zip(ramp.color_ramp.elements,[(1.32,1.57,1.83,1),(.43,.99,1.8,1),(.16,.51,1.22,1)]):
        stop.color=col
    # Match the orientation of the game key in Blender's Z-up convention.
    sky.node_tree.nodes.get('Background').inputs['Strength'].default_value=.39
    sun=data.objects['朝光']
    sun.rotation_euler=Vector((.66,.52,-1)).to_track_quat('-Z','Y').to_euler()
    sun.data.color=(1,.843,.668)
    sun.data.energy=5.7
    sun.data.angle=math.radians(4.4)
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=.15
    scene.cycles.samples=48
    scene.cycles.max_bounces=6
    scene.cycles.glossy_bounces=3
    scene.cycles.transmission_bounces=4
    scene.cycles.diffuse_bounces=3
    scene.cycles.sample_clamp_indirect=6
    scene.cycles.use_denoising=True
    scene.cycles.use_adaptive_sampling=True
    scene.render.resolution_x=1920;scene.render.resolution_y=1080
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.render.compositor_device='CPU'
    scene.render.image_settings.color_mode='RGB'
    # Subtle diffraction from the brightest gold and pearl highlights only.
    cg=data.node_groups.new('國土 · 高光柔暈','CompositorNodeTree')
    cg.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
    inp=cg.nodes.new('CompositorNodeRLayers')
    glare=cg.nodes.new('CompositorNodeGlare')
    glare.inputs['Type'].default_value='Fog Glow'
    glare.inputs['Size'].default_value=.34
    glare.inputs['Threshold'].default_value=1.76
    glare.inputs['Strength'].default_value=.128
    out=cg.nodes.new('NodeGroupOutput')
    inp.location=(-375,155);glare.location=(-45,155);out.location=(356,155)
    cg.links.new(inp.outputs['Image'],glare.inputs['Image'])
    cg.links.new(glare.outputs['Image'],out.inputs[0])
    scene.compositing_node_group=cg

def paving():
    floor=base[1].material_slots[0].material
    b=floor.node_tree.nodes.get('Principled BSDF')
    link=floor.node_tree.links.new
    road=b.inputs['Base Color'].links[0].from_node
    mask=road.inputs[0].links[0].from_socket
    b.inputs['Emission Strength'].default_value=.037
    b.inputs['Coat Weight'].default_value=.36
    b.inputs['Coat Roughness'].default_value=.112
    b.inputs['Thin Film Thickness'].default_value=310
    b.inputs['Thin Film IOR'].default_value=1.18
    pos=node(floor,'NewGeometry',-1610,-590)
    cells=node(floor,'TexVoronoi',-1335,-632)
    cells.feature='DISTANCE_TO_EDGE'
    cells.inputs['Scale'].default_value=.162
    cells.inputs['Randomness'].default_value=.96
    link(pos.outputs['Position'],cells.inputs['Vector'])
    cord=node(floor,'ValToRGB',-1040,-642)
    band=cord.color_ramp.elements
    band[0].color=(1,1,1,1);band[0].position=.0014
    band[1].color=(0,0,0,1);band[1].position=.0041
    link(cells.outputs[0],cord.inputs[0])
    veins=node(floor,'MixRGB',-337,50)
    veins.inputs[2].default_value=(.85,.45,.066,1)
    link(cord.outputs[0],veins.inputs[0])
    link(road.inputs[1].links[0].from_socket,veins.inputs[1])
    link(veins.outputs[0],road.inputs[1])
    road.inputs[2].default_value=(.93,.515,.106,1)
    metal=node(floor,'Math',-65,-650);metal.operation='MAXIMUM'
    link(cord.outputs[0],metal.inputs[0]);link(mask,metal.inputs[1])
    link(metal.outputs[0],b.inputs['Metallic'])
    ramp=next(n for n in floor.node_tree.nodes if n.type=='VALTORGB' and n!=cord)
    ramp.color_ramp.elements[0].color=(.047,.215,.32,1)
    ramp.color_ramp.elements[1].color=(.66,.89,.84,1)
    for q,rgb in [(.403,(.068,.43,.425,1)),(.526,(.34,.63,.69,1)),(.623,(.395,.425,.739,1))]:
        ramp.color_ramp.elements.new(q).color=rgb
    b.inputs['Roughness'].default_value=.169
    for i in range(9):
        water=base[i+32].material_slots[0].material
        surface=water.node_tree.nodes.get('Principled BSDF')
        surface.inputs['Transmission Weight'].default_value=.81
        surface.inputs['Roughness'].default_value=.086
        surface.inputs['Alpha'].default_value=.74
        surface.inputs['Emission Strength'].default_value=.028
        # Cross ripples at two scales. Use world coordinates to avoid seams across the pool mesh.
        link=water.node_tree.links.new
        geo=next(n for n in water.node_tree.nodes if n.type=='NEW_GEOMETRY')
        broad=next(n for n in water.node_tree.nodes if n.type=='BUMP')
        wind=node(water,'VectorMath',-830,-300)
        wind.operation='MULTIPLY'
        wind.inputs[1].default_value=(.59,1.35,1)
        link(geo.outputs['Position'],wind.inputs[0])
        capillary=node(water,'TexNoise',-595,-360)
        capillary.inputs['Scale'].default_value=5.4
        capillary.inputs['Detail'].default_value=2.5
        link(wind.outputs[0],capillary.inputs['Vector'])
        micro=node(water,'Bump',-360,-435)
        micro.inputs['Strength'].default_value=.26
        micro.inputs['Distance'].default_value=.015
        link(capillary.outputs['Fac'],micro.inputs['Height'])
        link(micro.outputs['Normal'],broad.inputs['Normal'])
        sand=base[i+2].material_slots[0].material
        bs=sand.node_tree.nodes.get('Principled BSDF')
        bs.inputs['Roughness'].default_value=.31
        bs.inputs['Metallic'].default_value=.33

def views():
    gallery=group('15  六處近觀 · r403')
    def camera(name,eye,aim,lens,focus=0):
        c=obj(gallery,name,data.cameras.new(name))
        c.location=eye
        c.rotation_euler=(Vector(aim)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
        c.data.clip_end=1600;c.data.clip_start=.028;c.data.lens=lens
        if focus:
            c.data.dof.use_dof=True
            c.data.dof.focus_distance=focus
            c.data.dof.aperture_fstop=1.7 if lens>30 else 2.25
            c.data.dof.aperture_blades=9
        return c
    for i,v in enumerate(info['views']):
        eye=Vector((v['x'],-v['z'],v['y']+1.6))
        yaw,pitch=v['yaw'],v['pitch']
        d=Vector((-math.sin(yaw)*math.cos(pitch),math.cos(yaw)*math.cos(pitch),math.sin(pitch)))
        c=camera('%02d · '%(i+12)+v['name'],eye,eye+d,[22,40,44,32,19,27][i],[3.14,2.55,2.55,6.8,0,0][i])
        if not i:scene.camera=c
    for screen in data.screens:
        for a in screen.areas:
            if a.type=='VIEW_3D':
                v=a.spaces.active
                v.camera=scene.camera
                v.region_3d.view_perspective='CAMERA'
                v.region_3d.view_camera_zoom=0
    bpy.ops.object.select_all(action='DESELECT')
    target=data.objects[info['objects'][0]['name']]
    bpy.context.view_layer.objects.active=target
    target.select_set(True)

if '--check' in args:verify()
else:
    assert Path(data.filepath).name=='Pureland-r402.blend'
    out=work/'Pureland-r403.blend'
    assert not out.exists()
    (work/'protected.sha').write_text(digest())
    scene.name='極樂世界 · r403'
    scene['snapshot']='r403 國土細作 · 人物及三聖沿用既有版本'
    build_geometry()
    illumination()
    paving()
    views()
    data.texts.new('r403 · 環境與光影').write((root/'README.md').read_text())
    bpy.context.view_layer.update()
    assert digest()==(work/'protected.sha').read_text()
    bpy.ops.wm.save_as_mainfile(filepath=str(out),compress=True)
