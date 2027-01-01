"""Generate an editable, texture-packed four-sided model. Run in Blender, offline."""
import bpy, math, json
from pathlib import Path
from mathutils import Vector
from collections import Counter

base = Path(__file__).resolve().parent / 'gen'
out = base / 'models'
out.mkdir(exist_ok=True)
ctrl = json.loads((base / 'ctrl.model.json').read_text())
source = json.loads((base / 'raw.model.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length=1
scene.world=bpy.data.worlds.new('Pureland')
scene.world.color=(.07,.108,.14)
scene.name='七寶樹 · R408'
coll=bpy.data.collections.new('七寶樹 · 25,000 四邊形')
scene.collection.children.link(coll)
# metres Y-up to Z-up with positive determinant
def coord(p):
    return (p[0], -p[2], p[1])
def rgba(rgb):
    return tuple(((int(rgb[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1.,)
def put(bsdf,name,val):
    socket=bsdf.inputs.get(name)
    if socket is not None:socket.default_value=val
names={'stem':'幹枝','gem':'琉璃葉','spray':'枝梢','stalk':'金葉柄','petal':'蓮華','fruit':'寶瓶果','swag':'七重珠網','chain':'結帶','pearl':'明珠','drop':'翠玉垂飾','peak':'頂珠'}
colors={
'stem':('e8b570',.51,.255,.06),'gem':('4199e7',.2,.139,.2),'spray':('f1bb6e',.58,.215,.025),
'stalk':('e3a948',.72,.21,.015),'petal':('ffd6c4',.11,.26,.09),'fruit':('e86a47',.19,.19,.15),
'swag':('f2c178',.68,.26,.03),'chain':('ecc178',.65,.22,.04),'pearl':('fff3de',.16,.24,.14),
'drop':('2fd0aa',.21,.16,.12),'peak':('fdf1da',.08,.16,.15)}
facet=bpy.data.images.load(str(base/'facet.png'))
facet.name='琉璃 · 切面與深度'
facet.colorspace_settings.name='Non-Color'
facet.alpha_mode='CHANNEL_PACKED'
facet.pack()
def material(k):
    rgb,metal,rough,glow=colors[k]
    m=bpy.data.materials.new(names[k])
    m.diffuse_color=rgba(rgb)
    m.use_nodes=True
    tree=m.node_tree
    bs=tree.nodes.get('Principled BSDF')
    bs.location=(170,80)
    tree.nodes.get('Material Output').location=(520,80)
    put(bs,'Base Color',rgba(rgb));put(bs,'Metallic',metal);put(bs,'Roughness',rough)
    put(bs,'Coat Weight',.4);put(bs,'Coat Roughness',rough*.68)
    put(bs,'IOR',1.53);put(bs,'Specular IOR Level',.5)
    put(bs,'Emission Color',rgba(rgb));put(bs,'Emission Strength',glow)
    put(bs,'Transmission Weight',.23 if k in ('gem','drop','fruit') else .04)
    if k in ('gem','stem','petal','fruit'):
        col=tree.nodes.new('ShaderNodeVertexColor');col.layer_name='Stone';col.location=(-190,300)
        tree.links.new(col.outputs['Color'],bs.inputs['Base Color'])
    if k=='gem':
        tex=tree.nodes.new('ShaderNodeTexImage');tex.location=(-650,-110);tex.image=facet;tex.extension='EXTEND'
        tex.label='原版琉璃切面 512²'
        nm=tree.nodes.new('ShaderNodeNormalMap');nm.location=(-208,-120);nm.space='TANGENT';nm.uv_map='UVMap'
        nm.inputs['Strength'].default_value=.59
        tree.links.new(tex.outputs['Color'],nm.inputs['Color']);tree.links.new(nm.outputs['Normal'],bs.inputs['Normal'])
    return m
objs=[]
for number,(p,r) in enumerate(zip(ctrl,source),1):
    k=p['name']
    name='%02d'%number+' · '+names[k]
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([coord(v) for v in p['vertices']], [], p['quads'])
    if mesh.validate(verbose=False,clean_customdata=False): raise ValueError('validated mesh changed '+k)
    mesh.update()
    assert all(len(f.vertices)==4 for f in mesh.polygons)
    ob=bpy.data.objects.new(name,mesh)
    coll.objects.link(ob)
    ob['部件']=names[k]
    ob['基礎四邊形']=len(mesh.polygons)
    ob['單位']='m'
    mesh.materials.append(material(k))
    color=mesh.color_attributes.new(name='Stone',type='FLOAT_COLOR',domain='POINT')
    for j,(x,y,z,organ,kind) in enumerate(p['color']):
        tint=rgba(colors[k][0])
        if k=='gem':
            u=p['axis'][j][7]
            tint=(.022+.055*u,.112+.429*u,.59+.395*u,1)
        if k=='stem':
            u=min(1.,max(0.,(organ-.12)/1.3))
            tint=(.42+.49*u,.72-.21*u,.69-.585*u,1)
        if k=='petal':tint=(1.,.489+.446*p['uv'][j][1],.368+.465*p['uv'][j][1],1)
        if k=='fruit':
            h=p['uv'][j][1]
            tint=rgba('ecc063' if h<.04 or .34<h<.36 else 'ffe6b1' if h>.403 else 'e96e47')
        color.data[j].color=tint
    uv=mesh.uv_layers.new(name='UVMap')
    for poly in mesh.polygons:
        poly.use_smooth=True
        U=[p['uv'][i][0] for i in poly.vertices]
        seam=k not in ('gem','stem','petal','pearl') and max(U)-min(U)>.55
        for li in poly.loop_indices:
            u,v=p['uv'][mesh.loops[li].vertex_index]
            uv.data[li].uv=(u+int(seam and u<.35),v)
    mesh.normals_split_custom_set_from_vertices([coord(v) for v in p['normals']])
    if k in ('gem','fruit','drop'):
        crease=mesh.attributes.new('crease_edge','FLOAT','EDGE')
        for t in crease.data:t.value=.49 if k=='gem' else .31
    mod=ob.modifiers.new('可選細分曲面 · 1 級','SUBSURF')
    mod.subdivision_type='CATMULL_CLARK'
    mod.levels=mod.render_levels=1
    mod.show_viewport=False;mod.show_render=False
    mod.show_only_control_edges=True
    if k in ('stem','gem','pearl'):
        ob.shape_key_add(name='Basis',from_mix=False)
        key=ob.shape_key_add(name='原始控制點',from_mix=False)
        for xyz,t in zip(r['vertices'],key.data):t.co=coord(xyz)
        key.value=0.
    objs.append(ob)
    ob.select_set(True)
bpy.context.view_layer.objects.active=objs[0]
bpy.context.view_layer.update()
scene['模型']='七寶樹 R408 · 本機四邊形曲面試驗'
scene['基礎網格']='25,000 quads · 1,708 葉 · 33 果 · 108 枝腋'
scene['操作']='選擇各部件的細分曲面修改器，可檢查曲率與布線。遊戲另以即時著色器呈現瓔珞細珠和光線。'
scene.render.engine='CYCLES'
scene.cycles.samples=32
scene.view_settings.view_transform='AgX'
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type!='VIEW_3D':continue
        space=area.spaces.active
        space.region_3d.view_location=Vector((0,0,5.2))
        space.region_3d.view_distance=16.5
        space.region_3d.view_rotation=Vector((.27,1,-.23)).to_track_quat('-Z','Y')
        space.region_3d.view_perspective='ORTHO'
        space.overlay.show_floor=False
        space.overlay.show_axis_x=False;space.overlay.show_axis_y=False
        space.overlay.show_stats=True
        space.overlay.show_outline_selected=False
        space.shading.type='SOLID';space.shading.color_type='VERTEX'
        space.shading.show_cavity=True
        space.shading.show_specular_highlight=True
        space.shading.background_type='WORLD'
def count():
    return Counter(len(p.vertices) for ob in bpy.data.objects if ob.type=='MESH' for p in ob.data.polygons)
assert count()=={4:25000},count()
scene.unit_settings.length_unit='METERS'
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.filepaths.file_preview_type="NONE"
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Pureland-R408-25k.blend'),compress=True)
bpy.ops.export_scene.fbx(filepath=str(out/'Pureland-R408-25k.fbx'),use_selection=True,object_types={'MESH'},use_mesh_modifiers=False,use_triangles=False,bake_anim=False,add_leaf_bones=False,path_mode='COPY',embed_textures=True,mesh_smooth_type='FACE',axis_forward='-Z',axis_up='Y')
bpy.ops.wm.obj_export(filepath=str(out/'Pureland-R408-25k.obj'),export_selected_objects=True,apply_modifiers=False,export_materials=False,export_uv=True,export_normals=True,export_triangulated_mesh=False)
print('SAVED:',count(),len(objs))
for ext in ('blend','obj','fbx'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    path=str(out/('Pureland-R408-25k.'+ext))
    if ext=='blend':bpy.ops.wm.open_mainfile(filepath=path)
    elif ext=='fbx':bpy.ops.import_scene.fbx(filepath=path)
    else:bpy.ops.wm.obj_import(filepath=path)
    report=count()
    print('REOPEN',ext,dict(report),len(list(bpy.data.objects)))
    assert report=={4:25000},report
    assert all(v.area>1e-13 for o in bpy.data.objects if o.type=='MESH' for v in o.data.polygons)
