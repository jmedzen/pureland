"""Add the live world's generated geometry to a copy of the r401 editing baseline."""
from pathlib import Path
import bpy
import numpy as np
import json,sys,hashlib,math
from mathutils import Vector

args=sys.argv[sys.argv.index('--')+1:]
work=Path(args[0]).resolve()
source=Path(__file__).resolve().parent
scene=bpy.context.scene
live=json.loads((work/'extra.json').read_text())
data=bpy.data
objs={o['r401_id']:o for o in scene.objects if 'r401_id' in o}
assert len(objs)==684 and bpy.app.background
def fingerprint():
    h=hashlib.sha256()
    for i in range(354,420):
        o=objs[i]
        h.update(np.array(o.matrix_basis,dtype='f4').tobytes())
        if o.type!='MESH': continue
        for prop,field,width,ty in [(o.data.vertices,'co',3,'f4'),(o.data.loops,'vertex_index',1,'i4'),(o.data.polygons,'material_index',1,'i4')]:
            a=np.empty(len(prop)*width,dtype=ty)
            prop.foreach_get(field,a)
            h.update(a.tobytes())
        for slot in o.material_slots:
            h.update(slot.name.encode())
            h.update(np.array(slot.material.diffuse_color,dtype='f4').tobytes())
    return h.hexdigest()

def placements(rows):
    mats=[]
    for x,y,z,k,a in rows:
        c,s=k*math.cos(a),k*math.sin(a)
        mats.append([[c,s,0,0],[-s,c,0,0],[0,0,k,0],[x,-z,y,1]])
    return np.array(mats,dtype='f4')

if '--check' in args:
    assert fingerprint()==(work/'protected.txt').read_text()
    assert scene.name.endswith('r402') and not data.libraries and not bpy.utils.blend_paths(absolute=True)
    assert len(data.objects['外園盂池 · 水面'].data.polygons)==len(live['basins'])*32
    assert data.texts['r402 國土莊嚴'].as_string()==(source/'README.md').read_text()
    graph=bpy.context.evaluated_depsgraph_get()
    for item in live['objects']:
        ob=data.objects[item['name']]
        result=ob.evaluated_get(graph)
        assert not list(result.modifiers[0].node_warnings)
        geo=result.evaluated_geometry()
        refs=geo.instance_references()
        assert len(refs)==1
        expected=placements(item['placements'])
        actual=np.empty_like(expected)
        cloud=geo.instances_pointcloud()
        assert len(cloud.points)==len(expected)
        cloud.attributes['instance_transform'].data.foreach_get('value',actual.ravel())
        assert np.allclose(actual,expected,atol=1e-5)
        mesh=refs[0].mesh
        assert len(mesh.polygons)*3==len(item['faces'])
        assert 'jewel' in mesh.attributes
        actual_xyz=np.empty(len(mesh.vertices)*3,dtype='f4')
        mesh.vertices.foreach_get('co',actual_xyz)
        expected_xyz=np.array(item['vertices']).reshape(-1,3)[:,[0,2,1]]*[1,-1,1]
        assert np.allclose(actual_xyz.reshape(-1,3),expected_xyz)
        actual_col=np.empty(len(mesh.vertices)*4,dtype='f4')
        mesh.color_attributes['jewel'].data.foreach_get('color',actual_col)
        assert np.allclose(actual_col.reshape(-1,4)[:,:3].ravel(),item['colors'])
        print(item['name'],len(expected),len(mesh.polygons))
    print('Verified r402 world and protected r401 throne / triad',fingerprint())
else:
    assert Path(data.filepath).name=='Pureland-r401.blend'
    (work/'protected.txt').write_text(fingerprint())
    scene.name='極樂世界 · r402'
    scene['snapshot']='r402 國土莊嚴 · 原始西方三聖與華座保持 r401'
    def group(name,off=False):
        g=data.collections.new(name)
        scene.collection.children.link(g)
        g.hide_viewport=g.hide_render=off
        return g
    world=group('10  國土莊嚴 · r402')
    base=group('11  國土原型 · 共用網格',True)
    cams=group('12  遊境 · r402 鏡頭')
    def obj(g,name,d):
        o=data.objects.new(name,d);g.objects.link(o)
        return o

    def mat(name,rgb,metal=.1,rough=.36,glow=.09):
        m=data.materials.new(name)
        m.diffuse_color=(*rgb,1)
        b=m.node_tree.nodes.get('Principled BSDF')
        b.inputs['Base Color'].default_value=(*rgb,1)
        b.inputs['Metallic'].default_value=metal
        b.inputs['Roughness'].default_value=rough
        b.inputs['Emission Color'].default_value=(*rgb,1)
        b.inputs['Emission Strength'].default_value=glow
        return m,b

    def node(m,kind,x,y):
        n=m.node_tree.nodes.new('ShaderNode'+kind);n.location=(x,y)
        return n
    def linear(code):
        rgb=np.array(list(bytes.fromhex(code[1:])))/255
        return ((rgb+.055)/1.055)**2.4

    tree=objs[265].modifiers[0].node_group
    for item in live['objects']:
        name=item['name']
        xyz=np.array(item['vertices']).reshape(-1,3)[:,[0,2,1]]
        xyz[:,1]*=-1
        g=data.meshes.new(name)
        g.from_pydata(xyz.tolist(),[],np.array(item['faces']).reshape(-1,3).tolist())
        g.update()
        assert not g.validate()
        cols=np.array(item['colors'],dtype='f4').reshape(-1,3)
        colors=g.color_attributes.new(name='jewel',type='FLOAT_COLOR',domain='POINT')
        colors.data.foreach_set('color',np.column_stack([cols,np.ones(len(cols),dtype='f4')]).ravel())
        g.attributes.new('flex','FLOAT','POINT').data.foreach_set('value',np.array(item['flex'],dtype='f4'))
        m,b=mat(name,cols.mean(axis=0),.19,.29,.22)
        c=node(m,'VertexColor',-430,250);c.layer_name='jewel'
        for k in ['Base Color','Emission Color']:
            m.node_tree.links.new(c.outputs['Color'],b.inputs[k])
        # Gold catches a warmer, sharper reflection than the plant and glazed faces.
        sep=node(m,'SeparateColor',-240,-230)
        metallic=node(m,'Math',-50,-225)
        metallic.operation='SUBTRACT'
        metallic.use_clamp=True
        link=m.node_tree.links.new
        link(c.outputs['Color'],sep.inputs[0])
        link(sep.outputs[0],metallic.inputs[0]);link(sep.outputs[2],metallic.inputs[1])
        link(metallic.outputs[0],b.inputs['Metallic'])
        b.inputs['Coat Weight'].default_value=.3
        b.inputs['Coat Roughness'].default_value=.19
        b.inputs['Thin Film IOR'].default_value=1.23
        b.inputs['Thin Film Thickness'].default_value=375
        b.location=(260,340);m.node_tree.nodes.get('Material Output').location=(600,340)
        g.materials.append(m)
        master=obj(base,'原型 · '+name,g)
        a=placements(item['placements'])
        pts=data.meshes.new('位置 · '+name)
        pts.from_pydata(a[:,3,:3].tolist(),[],[])
        a[:,3,:3]=0
        pts.attributes.new('r401_basis','FLOAT4X4','POINT').data.foreach_set('value',a.ravel())
        pts.update()
        o=obj(world,name,pts)
        mod=o.modifiers.new('排列 · 編輯定位點','NODES')
        mod.node_group=tree
        mod.properties.inputs.Socket_1.value=master
        mod.properties.inputs.Socket_3.value=False
        o['instances']=len(a)
    # Keep each material local to the environment. Do not change shared r401 slots in place.
    def grains(m,b,scale,dist,hues):
        link=m.node_tree.links.new
        geo=node(m,'NewGeometry',-1060,100)
        noise=node(m,'TexNoise',-840,100)
        noise.inputs['Scale'].default_value=scale
        noise.inputs['Detail'].default_value=3
        noise.inputs['Roughness'].default_value=.54
        link(geo.outputs['Position'],noise.inputs['Vector'])
        bump=node(m,'Bump',-350,-170)
        bump.inputs['Strength'].default_value=.38
        bump.inputs['Distance'].default_value=dist
        link(noise.outputs['Fac'],bump.inputs['Height'])
        link(bump.outputs['Normal'],b.inputs['Normal'])
        ramp=node(m,'ValToRGB',-490,340)
        els=ramp.color_ramp.elements
        els[0].position=.22;els[1].position=.8
        els[0].color=(*hues[0],1);els[1].color=(*hues[1],1)
        link(noise.outputs['Fac'],ramp.inputs[0])
        link(ramp.outputs[0],b.inputs['Base Color'])

    for i,(label,wall,sand) in enumerate(live['stones']):
        col=linear(sand)
        m,b=mat('底沙 · '+label,col,.45,.29,.17)
        grains(m,b,15,.017,[col*.54,col*1.24])
        objs[2+i].material_slots[0].material=m
        objs[2+i].name='%03d  '%(2+i)+label
        m,b=mat('微瀾 · '+label,(.12,.61,.64),.06,.105,.035)
        b.inputs['IOR'].default_value=1.333
        b.inputs['Transmission Weight'].default_value=.58
        b.inputs['Alpha'].default_value=.67
        grains(m,b,1.18,.065,[(.045,.42,.47),(.34,.89,.79)])
        objs[32+i].material_slots[0].material=m

    # Water levels and radii come from the exact same layout as the interactive page.
    verts=[];faces=[]
    for x,y,z,r,_ in live['basins']:
        k=len(verts)
        verts.append((x,-z,y))
        for j in range(32):
            a=j*math.tau/32
            verts.append((x+r*math.cos(a),-z+r*math.sin(a),y))
            faces.append((k,k+j+1,k+(j+1)%32+1))
    surface=data.meshes.new('盂池微瀾')
    surface.from_pydata(verts,[],faces)
    surface.update()
    surface.materials.append(objs[32].material_slots[0].material)
    obj(world,'外園盂池 · 水面',surface)

    # Alternating pool walls, all four stair materials, gold and pearl details use instance colours.
    def instance_material(i,label,values=None):
        o=objs[i]
        if 'instanceColor' not in o.data.attributes: return
        if values is not None:
            o.data.attributes['instanceColor'].data.foreach_set('vector',np.array(values,dtype='f4').ravel())
        m,b=mat(label,(.9,.69,.33),.32,.24,.16)
        c=node(m,'Attribute',-390,260)
        c.attribute_name='instanceColor';c.attribute_type='INSTANCER'
        for key in ['Base Color','Emission Color']:m.node_tree.links.new(c.outputs['Color'],b.inputs[key])
        inp=o.modifiers[0].properties.inputs
        inp.Socket_2.value=m;inp.Socket_3.value=True

    instance_material(11,'九池寶壁',[linear(s[1]) for s in live['stones'] for j in range(4)])
    for i in (13,14,15,265,267,268,269,299,301,302,303,304,305,309,310,311,312,313,314,315,330,333,334,335,337,341,342):
        instance_material(i,'寶色 · '+objs[i].name)

    # The original stairs climbed away from the hall. Keep the six treads and align the highest with the landing.
    stairs=objs[339].modifiers[0].properties.inputs.Socket_1.value.data
    assert len(stairs.vertices)==324 and stairs.users==1
    for k in range(6):
        tread=[stairs.vertices[i] for i in range(108+36*k,144+36*k)]
        center=sum(v.co.y for v in tread)/len(tread)
        for v in tread:
            v.co.y+=-2.65-(k+.5)*.36-center
    stairs.update()
    for name in ['九品花瓣','九品蓮子']:
        layer=data.collections[name]
        world.children.link(layer)
        data.collections['06  高密度細節 · 按需開啟'].children.unlink(layer)
    for i in [*range(270,299),*range(427,433)]:
        instance_material(i,'寶色 · '+objs[i].name)

    # Road network in the edit scene. Restrict to the existing ground geometry so pool holes stay open.
    m,b=mat('琉璃地 · 金繩與七寶界',(.57,.82,.83),.23,.18,.13)
    grains(m,b,.082,.008,[(.39,.7,.77),(.89,.94,.82)])
    link=m.node_tree.links.new
    geo=node(m,'NewGeometry',-1550,950)
    xy=node(m,'SeparateXYZ',-1320,950);link(geo.outputs['Position'],xy.inputs[0])
    def mathnode(op,left,right,x,y):
        u=node(m,'Math',x,y);u.operation=op
        for k,inp in enumerate([left,right]):
            if isinstance(inp,(int,float)):u.inputs[k].default_value=inp
            else:link(inp,u.inputs[k])
        return u.outputs[0]
    def lane(k):
        t=mathnode('PINGPONG',xy.outputs[k],24,-1100,970-200*k)
        return t
    edge=mathnode('MINIMUM',lane(0),lane(1),-900,970)
    road=mathnode('LESS_THAN',edge,2.35,-675,970)
    ribbon=mathnode('LESS_THAN',mathnode('ABSOLUTE',mathnode('SUBTRACT',edge,2.55,-675,740),0,-480,740),.085,-290,740)
    band=mathnode('MAXIMUM',road,ribbon,-70,900)
    tint=node(m,'MixRGB',160,730);tint.inputs[2].default_value=(1,.58,.14,1)
    link(band,tint.inputs[0]);link(b.inputs['Base Color'].links[0].from_socket,tint.inputs[1])
    b.location=(430,410);m.node_tree.nodes.get('Material Output').location=(775,360)
    link(tint.outputs[0],b.inputs['Base Color'])
    objs[1].material_slots[0].material=m
    # A clear sky fading toward a warm horizon, without volume fog or a visible sun disc.
    w=scene.world
    sky_link=w.node_tree.links.new
    uv=node(w,'TexCoord',-1180,230)
    sep=node(w,'SeparateXYZ',-960,230)
    sky_link(uv.outputs['Generated'],sep.inputs[0])
    ramp=node(w,'ValToRGB',-700,230)
    sky_link(sep.outputs['Z'],ramp.inputs[0])
    horizon,zenith=ramp.color_ramp.elements
    horizon.color=(1.06,1.20,1.37,1)
    zenith.position=.38;zenith.color=(.075,.37,.96,1)
    ramp.color_ramp.elements.new(.115).color=(.29,.74,1.28,1)
    sky_link(ramp.outputs[0],w.node_tree.nodes.get('Background').inputs[0])
    w.node_tree.nodes.get('Background').inputs['Strength'].default_value=.83
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=.25
    data.objects['朝光'].rotation_euler=(.70,-.71,-.38)
    data.objects['朝光'].data.energy=3.25
    data.objects['朝光'].data.angle=.18
    # Heights and views in Blender coordinates (x, -z, y).
    def camera(name,eye,aim,lens):
        c=obj(cams,name,data.cameras.new(name));c.location=eye
        c.rotation_euler=(Vector(aim)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
        c.data.clip_end=1600;c.data.lens=lens
        return c
    x,y,z,k,ang=live['objects'][5]['placements'][11]
    camera('05 · 旃檀與四色華',(-2,-31,1.32),(-10,-36,1.05),29)
    camera('06 · 七寶講堂',(75,104,13.7),(112,104,12.9),21)
    scene.camera=camera('07 · 重簷寶閣',(x+8,-z-34,6.8),(x,-z,4.0*k),33)
    camera('08 · 左右旋草',(-15.55,-39.03,.79),(-13.8,-37.78,.25),38)
    camera('09 · 珠網與寶鈴',(94,105,14.9),(100,108,15.2),34)
    camera('10 · 外園遠眺',(85,-305,88),(0,-388,0),32)
    bx,by,bz,r,_=live['basins'][8]
    camera('11 · 硨磲與瑪瑙',(bx+3,-bz-4,3.35),(bx,-bz,by+.16),34)
    for screen in data.screens:
        for area in screen.areas:
            if area.type!='VIEW_3D':continue
            sp=area.spaces.active
            sp.region_3d.view_location=(x,-z,5*k)
            sp.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
            sp.region_3d.view_distance=28
            sp.region_3d.view_perspective='CAMERA'
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=data.objects[live['objects'][5]['name']]
    bpy.context.view_layer.objects.active.select_set(True)
    data.texts.new('r402 國土莊嚴').write((source/'README.md').read_text())
    bpy.context.view_layer.update()
    assert fingerprint()==(work/'protected.txt').read_text()
    out=work/'Pureland-r402.blend'
    assert not out.exists()
    bpy.ops.wm.save_as_mainfile(filepath=str(out),compress=True)
