"""Separate each full-resolution study into editable, named parts."""
from pathlib import Path
import bpy
from mathutils import Matrix, Vector
import hashlib
import json
import math
import numpy as np
import sys

assert bpy.app.background
folder = Path(sys.argv[sys.argv.index('--')+1]).resolve()
meta = json.loads((folder/'scene.json').read_text())
records = [o for o in meta['objects'] if o['group'] == 'deva']
kid, house = records
pos = next(i for i, p in enumerate(kid['loc']) if p[3] > 2)
assert not pos % 2
assert abs(kid['loc'][pos][3] - house['loc'][pos // 2][3]*.42) < 1e-6
data, scene = bpy.data, bpy.context.scene
filename = 'Pureland-r404-child.blend'
parts = {
    1: '頰額與鼻', 2: '眼眉與唇', 3: '耳與垂墜', 4: '紺青雙髻', 5: '寶冠與花鈿',
    6: '頸部', 7: '交領與衣身', 8: '盤坐雙腿', 9: '垂裳與盤金繡', 10: '雙袖與錦緣',
    11: '披帛與流蘇', 12: '捧持雙手與腕飾', 13: '蓮托與摩尼寶珠', 14: '摩尼瓔珞',
    15: '蓮華座', 16: '珠飾圓光', 21: '懸臺與金邊', 22: '柱礎與柱頭',
    23: '花窗與壁龕', 24: '雙簷與筒瓦', 25: '斗栱、金鈴與垂燈'
}
views = {'shrine', 'child', 'childFront', 'face', 'mani', 'hands', 'tile'}
front_origin = '諸天童子'
back_origin = '背面童子'
building_origin = '妙華宮殿'
notes = 'r404 · 寶樹光庭'
pilgrim = '--pilgrim' in sys.argv
teachers = [name for name in ('maitreya','guanyin') if '--'+name in sys.argv]
assert len(teachers)+int(pilgrim) <= 1
teacher = teachers[0] if teachers else None
song = teacher == 'guanyin'
digest_path = folder / ((teacher or ('pilgrim' if pilgrim else 'miniature')) + '.sha')
if pilgrim:
    filename = 'Pureland-r404-pilgrim.blend'
    near = next(i for i in meta['objects'] if i['name'] == meta['flight']['near'])
    front_origin = '飛行菩薩'
    parts = {i: label for i, label in parts.items() if i <= 16}
    parts.update({2: '慈眼、眉與唇', 4: '紺髮與高髻', 5: '寶冠與額飾', 11: '飛揚披帛與金緣',
                  13: '供養天妙華', 15: '仰覆寶蓮與蓮底', 16: '圓光與金輪'})
    views = {'pilgrim', 'tiara', 'offering', 'posture', 'stole', 'underside', 'procession'}
elif teacher:
    filename = f'Pureland-r404-{teacher}.blend'
    near = next(i for i in meta['objects'] if i['name']==meta[teacher]['name'])
    throne = [i for i in meta['objects'] if i['group']==teacher+'Seat']
    front_origin = '宋式觀世音' if song else '彌勒菩薩'
    parts = {1: '頭頰與鼻', 2: '眉眼、唇與白毫', 3: '耳與耳珠', 4: '髮絲與高髻', 5: '寶冠與繫帶',
             6: '身軀與雙臂', 7: '佩飾與腕釧', 8: '白衣與垂裳', 12: '合掌', 14: '雙足'}
    keys = {v['key'] for v in meta['views']}
    if song:
        parts.update({7:'瓔珞與珠飾',8:'垂裳',9:'天衣',10:'披帛',12:'手掌與指節'})
        gallery = {key for key in keys if key.startswith('song')}
    else:
        gallery = {key for key in keys if key.startswith('maitreya') or key=='lotusThrone'}
    views = gallery | {'rear','screen','face','hands','corolla'}


def coordinates(p):
    x,y,z,scale,yaw = p
    return Matrix.Translation((x,-z,y)) @ Matrix.Rotation(yaw,4,'Z') @ Matrix.Scale(scale,4)

def read(values, key, width, dtype='f4'):
    buf = np.empty(len(values)*width, dtype=dtype)
    values.foreach_get(key,buf)
    return buf if width == 1 else buf.reshape(-1,width)

def layer(name):
    c = data.collections.new(name)
    scene.collection.children.link(c)
    return c

def place(name, source, collection, parent=None):
    obj = data.objects.new(name, source)
    collection.objects.link(obj)
    obj.parent = parent
    return obj

def name_of(i):
    return '%02d · %s' % (i, parts[i])

def divide(o, layer_for, parent, rear=None, rear_collection=None):
    mesh = o.data
    # Pass the same original vertex normals through Blender's encoder once.
    # Re-encoding decoded loop normals skews the thinnest gilded edges.
    rec = near if pilgrim or teacher else kid if rear else house
    count = rec['n']
    buf = np.fromfile(folder/rec['file'],dtype='<f4',count=3*count,offset=12*count).reshape(-1,3)
    web_norm = np.ascontiguousarray(buf[:,[0,2,1]]*np.array([1,-1,1],dtype='f4'))
    kinds = np.fromfile(folder/rec['file'],dtype='u1',count=count,offset=48*count)
    web_norm[((kinds>=19)&(kinds<26)) | np.isin(kinds, [37, 38, 42, 51, 52, 71, 80])]=0
    coords = read(mesh.vertices,'co',3)
    parts_id = read(mesh.attributes['造形部位'].data,'value',1,'i4')
    flex = read(mesh.attributes['flex'].data,'value',1)
    rgb = read(mesh.color_attributes['jewel'].data,'color',4)
    light = {}
    if teacher:
        for key in ('間接光','窗光可見度','環境可見度'):
            field = mesh.attributes[key]
            typ, width = ('vector',3) if field.data_type=='FLOAT_VECTOR' else ('value',1)
            light[key] = (field.data_type,typ,read(field.data,typ,width))
    faces = read(mesh.loops,'vertex_index',1,'i4').reshape(-1,3)
    norm = read(mesh.corner_normals,'vector',3).reshape(-1,3,3)
    uv = read(mesh.uv_layers['經緯'].uv,'vector',2).reshape(-1,3,2)
    shader_id = read(mesh.polygons,'material_index',1,'i4')
    smooth = read(mesh.polygons,'use_smooth',1,'?')
    assert (parts_id[faces] == parts_id[faces[:, :1]]).all()
    for i in sorted(set(map(int, parts_id))):
        name = name_of(i)
        vertex = parts_id == i
        face = parts_id[faces[:,0]] == i
        sub = data.meshes.new(name)
        vertices = coords[vertex]
        remap = np.cumsum(vertex,dtype='i4') - 1
        polys = remap[faces[face]]
        sub.vertices.add(len(vertices))
        sub.vertices.foreach_set('co', vertices.ravel())
        sub.loops.add(polys.size)
        sub.loops.foreach_set('vertex_index', polys.ravel())
        sub.polygons.add(len(polys))
        sub.polygons.foreach_set('loop_start', np.arange(0,polys.size,3,dtype='i4'))
        sub.update(calc_edges=True)
        slots,ids = np.unique(shader_id[face], return_inverse=True)
        for j in slots:
            sub.materials.append(mesh.materials[j])
        sub.polygons.foreach_set('material_index',ids.astype('i4').ravel())
        sub.polygons.foreach_set('use_smooth',smooth[face].ravel())
        colour = sub.color_attributes.new(name='jewel',type='FLOAT_COLOR',domain='POINT')
        colour.data.foreach_set('color',rgb[vertex].ravel())
        sub.attributes.new('造形部位','INT','POINT').data.foreach_set('value',parts_id[vertex])
        sub.attributes.new('flex','FLOAT','POINT').data.foreach_set('value',flex[vertex])
        for label,(dtype,typ,vals) in light.items():
            field = sub.attributes.new(label,dtype,'POINT')
            field.data.foreach_set(typ,vals[vertex].ravel())
            assert np.array_equal(read(field.data,typ,vals.size//count),vals[vertex])
        sub.uv_layers.new(name='經緯').uv.foreach_set('vector',uv[face].ravel())
        sub.normals_split_custom_set_from_vertices(web_norm[vertex].tolist())
        sub.update()
        front = place(name,sub,layer_for(i),parent)
        front['part'] = i
        if rear:
            back = place('背面 · '+name,sub,rear_collection,rear)
            back['linked_part'] = i
        assert np.array_equal(read(sub.vertices,'co',3),vertices)
        assert np.array_equal(read(sub.loops,'vertex_index',1,'i4'),polys.ravel())
        assert np.array_equal(read(sub.uv_layers['經緯'].uv,'vector',2),uv[face].reshape(-1,2))
        assert np.array_equal(read(sub.color_attributes['jewel'].data,'color',4),rgb[vertex])
        assert np.array_equal(slots[read(sub.polygons,'material_index',1,'i4')],shader_id[face])
        result=read(sub.corner_normals,'vector',3)
        original=norm[face].reshape(-1,3)
        assert np.isfinite(result).all()
        assert np.array_equal(result,original), name

def build():
    assert scene.camera['view'] == 'tree'
    scene.name = '妙華宮殿與諸天童子 r404'
    scene['snapshot'] = '寶樹珠網內的雙簷華宮與正背兩位童子'
    centre = coordinates(kid['loc'][pos])
    shift = Matrix.Scale(kid['loc'][pos][3],4) @ centre.inverted()
    orig = list(data.objects)
    old_sets = list(data.collections)
    face, silk, gifts, hall, back, cameras, lights = map(layer, [
        '01  容貌與寶冠', '02  衣身與披帛', '03  雙手、珠飾與蓮座', '04  妙華宮殿',
        '05  背面童子 · 共用網格', '06  觀景鏡頭', '07  珠網與簷下照明'])
    root = place(front_origin,None,face)
    rear = place(back_origin,None,back)
    base = place(building_origin,None,hall)
    for obj, placement in [(root,kid['loc'][pos]), (rear,kid['loc'][pos+1]), (base,house['loc'][pos//2])]:
        obj.empty_display_type = 'CIRCLE'
        obj.empty_display_size = .153
        obj.matrix_world = shift @ coordinates(placement)
    def select(i):
        return face if i < 7 else silk if i < 12 else gifts
    divide(data.objects['原型 · '+kid['name']],select,root,rear,back)
    divide(data.objects['原型 · '+house['name']],lambda i:hall,base)
    sources = {f'{n} {i:02}' for n in ('簷下金光','珠網天光','珠臺映光') for i in (pos,pos+1)}
    for obj in orig:
        if obj.type == 'CAMERA' and obj.get('view') in views:
            dest = place(obj.name,obj.data,cameras)
            dest.matrix_world = shift @ obj.matrix_world
            dest['view'] = obj['view']
            if obj['view'] == 'child':
                scene.camera = dest
        if obj.type == 'LIGHT' and (obj.name in sources or obj.name == '朝光'):
            dest = place(obj.name,obj.data,lights)
            dest.matrix_world = shift @ obj.matrix_world
    for name in ('front','portrait','profile'):
        target = Vector((0,-.19,.939))
        eye = Vector({'front': (0,-6.66,1.66), 'portrait':(2.08,-6.19,1.99), 'profile':(4.3,-2.68,1.74)}[name])
        label = {'front':'01 · 端坐全身','portrait':'02 · 簷前捧珠','profile':'03 · 披帛側觀'}[name]
        c = place(label,data.cameras.new(label),cameras)
        c.location = eye
        c.rotation_euler = (target-eye).to_track_quat('-Z','Y').to_euler()
        c.data.lens = 51 if name != 'profile' else 39
        c.data.clip_start = .018
        c.data.dof.use_dof = True
        c.data.dof.focus_distance = (target-eye).length-.21
        c.data.dof.aperture_fstop = 5.6
        c.data.dof.aperture_blades = 9
        c['view'] = name
        if name == 'portrait':
            scene.camera = c
    finish(root, orig, old_sets)


def flight_study():
    assert scene.camera['view'] == 'tree'
    scene.name = '十方來覲 · 捧華供養 r404'
    scene['snapshot'] = '飛行菩薩 · 於十方來覲的隨行起點定格，視線朝向彌陀眉間'
    centre = near['loc'][0]
    scale = centre[3]
    shift = Matrix.Scale(scale,4) @ coordinates(centre).inverted()
    orig, old_sets = list(data.objects), list(data.collections)
    face, silk, gifts, seat, cameras, lights = map(layer, [
        '01  慈顏與寶冠', '02  衣身與飛揚披帛', '03  雙手、天妙華與瓔珞',
        '04  仰覆寶蓮與圓光', '05  隨行與近觀鏡頭', '06  天光、暖光與輪廓光'])
    root = place(front_origin,None,face)
    root.empty_display_type = 'CIRCLE'
    root.empty_display_size = .14
    root.matrix_world = Matrix.Scale(scale,4)
    aim = shift @ Vector((meta['flight']['target'][0],-meta['flight']['target'][2],meta['flight']['target'][1]))
    root['彌陀眉間'] = tuple(aim)
    root['原世界座標'] = tuple(centre[:3])
    def select(i):
        return face if i < 7 else silk if i < 12 else gifts if i < 15 else seat
    divide(data.objects[near['name']],select,root)
    for source in orig:
        if source.type == 'CAMERA' and source.get('view') in views:
            c = place(source.name,source.data,cameras)
            c.matrix_world = shift @ source.matrix_world
            c['view'] = source['view']
            if c['view'] == 'procession':
                c.data.lens = 32
        if source.type == 'LIGHT' and source.name == '朝光':
            node = place('朝光 · 天空',source.data,lights)
            node.matrix_world = shift @ source.matrix_world
            node.data.energy = 1.67
            node.data.angle = math.radians(9)
    # Long-lens studies supplement the original tracked views. Keep a
    # little air behind the free ends of the stole in the profile camera.
    studio(root, cameras, lights, [
        ('portrait','01 · 捧華全身',52,(6.38,-20.48,4.41),(0,-.22,2.34),(0,-.57,4.12)),
        ('front','02 · 正觀慈顏',51,(0,-8.1,4.36),(0,-.06,4.57),(0,-.53,4.14)),
        ('profile','03 · 飛行側身',54,(20.4,-7.54,4.87),(0,2.14,2.16),(0,-.39,3.95))], [
        ('慈顏 · 暖光',(-5.23,-3.84,6.24),(0,-.35,3.78),3.88,442,(1,.801,.562)),
        ('寶冠 · 輪廓光',(2.85,2.56,6.32),(0,0,4.29),2.57,756,(1,.689,.381)),
        ('天衣 · 天光',(5.12,-3.41,3.89),(0,0,2.25),4.42,116,(.574,.816,1)),
        ('蓮華 · 映光',(-1.5,-4.61,.24),(0,-1.,1.55),3.75,116,(1,.577,.365))])
    finish(root,orig,old_sets)


def lecture_study():
    assert scene.camera['view'] == 'tree'
    scene.name = meta[teacher]['name'] + ' r404'
    scene['snapshot'] = ('左講堂宋式觀世音。' if song else '右講堂彌勒菩薩。') + '背面衣褶鏡頭的近裁切面設在圓光與髮髻之間。'
    centre = near['loc'][0]
    scale = centre[3]
    shift = Matrix.Scale(scale,4) @ coordinates(centre).inverted()
    orig, old_sets = list(data.objects), list(data.collections)
    face, silk, hands, seat, screen, cameras, lights = map(layer, [
        '01  慈顏、髮髻與寶冠', '02  身軀、瓔珞與披帛' if song else '02  身軀、佩飾與白衣',
        '03  手勢與雙足' if song else '03  合掌與雙足', '04  青瓷蓮座與摩尼華' if song else '04  琉璃金輪與寶蓮',
        '05  玉屏身光與項光' if song else '05  百寶圓光與真珠網',
        '06  全身與細部鏡頭', '07  天光與簷下映光'])
    root = place(front_origin,None,face)
    root.empty_display_type = 'CIRCLE'
    root.empty_display_size = .127
    root.matrix_world = Matrix.Scale(scale,4)
    root['原世界座標'] = tuple(centre[:3])
    divide(data.objects[near['name']],lambda i:face if i<6 else silk if i<12 else hands,root)
    for source in orig:
        if source.type=='CAMERA' and source.get('view') in gallery:
            c = place(source.name,source.data,cameras)
            c.matrix_world = shift @ source.matrix_world
            c['view'] = source['view']
    stand = place('座與背屏',None,seat)
    stand.empty_display_type = 'CIRCLE'
    stand.empty_display_size = 2.41
    for j,group in enumerate(throne):
        loc, name = group['loc'], group['name']
        mesh = data.objects[('原型 · ' if len(loc)>1 else '')+name].data
        for k,row in enumerate(loc):
            label = ('青瓷蓮座' if song else '琉璃金輪與蓮心','蓮瓣 · %02d'%(k+1),
                     '玉屏身光與項光' if song else '百寶圓光與真珠網')[j]
            o = place(label,mesh,screen if j==2 else seat,stand)
            o.matrix_world = shift @ coordinates(row)
            o['seat'] = j
            o['sector'] = k
    sun = place('朝光 · 簷下',data.objects['朝光'].data,lights)
    sun.rotation_euler = Vector((.53,.85,-.83)).to_track_quat('-Z','Y').to_euler()
    sun.data.energy = 1.39
    sun.data.angle = math.radians(11)
    if song:
        portraits = [
            ('portrait','01 · 側觀寶冠與青瓷蓮座',50,(18.77,-25.52,5.87),(0,.18,3.36),(0,-.79,6.47)),
            ('front','02 · 正觀宋式觀世音',51,(0,-31.6,4.46),(0,.18,3.28),(0,-.83,6.44)),
            ('profile','03 · 左側手勢與披帛',54,(32.46,-.36,4.28),(0,.31,3.41),(0,-.74,5.84)),
            ('rear','04 · 髻後繫帶與垂裳',73,(0,30.24,7.38496),(0,0,4.24),(0,.82,5.38)),
            ('screen','05 · 玉屏與雙重圓光',54,(-13.27,31.27,6.27),(0,.81,3.73),(0,2.94,6.24)),
            ('face','06 · 眉眼、耳珠與寶冠',57,(-.84,-10.52,6.12),(0,-.25,6.91),(0,-.83,6.41)),
            ('hands','07 · 指節與腕釧',64,(3.42,-8.19,5.39),(1.22,-1.61,5.48),(1.22,-1.65,5.43)),
            ('corolla','08 · 垂裳與摩尼華',50,(-5.72,-13.14,1.41),(0,-1.72,-.46),(0,-2.86,-.531))]
    else:
        portraits = [
            ('portrait','01 · 寶蓮與白衣',48,(10.6,-30.4,6.81),(0,.31,3.23),(0,-.68,6.44)),
            ('front','02 · 白衣正觀',49,(0,-32.18,4.28),(0,.43,3.24),(0,-.87,6.44)),
            ('profile','03 · 右側衣紋',51,(30.61,-12.66,5.87),(0,.23,3.37),(0,-.96,4.86)),
            ('rear','04 · 背面衣褶',73,(0,27.4,4.465),(0,0,4.465),(0,.83,5.68)),
            ('screen','05 · 圓光背面',52,(-14.67,31.49,6.97),(0,.79,3.72),(0,2.09,6.18)),
            ('face','06 · 慈顏與寶冠',55,(-1.14,-9.61,6.12),(0,-.25,6.96),(0,-.72,6.41)),
            ('hands','07 · 合掌與腕釧',61,(2.24,-7.38,4.02),(0,-1.36,4.01),(0,-1.67,4.18)),
            ('corolla','08 · 玉足與仰覆蓮瓣',46,(-5.74,-13.47,2.02),(0,-1.51,-.29),(0,-2.79,.141))]
    studio(root, cameras, lights, portraits, [
        ('慈顏 · 暖光',(-5.37,-5.97,8.55),(0,-.31,5.67),4.84,582,(1,.814,.598)),
        ('寶冠 · 輪廓光',(3.64,.61,9.871),(0,0,6.41),2.58,787,(1,.69,.414)),
        ('白綾 · 天光',(5.44,-4.89,4.83),(0,-.49,3.36),5.78,265,(.582,.799,1)),
        ('仰蓮 · 映光',(-1.92,-6.11,.47),(0,-1.96,-.31),4.32,286,(1,.518,.35)),
        ('珠網 · 背光',(-3.64,8.34,8.21),(0,1.97,4.91),5.36,746,(1,.766,.413)),
        ('琉璃背屏 · 映光',(1.69,1.473,3.81),(0,.92,2.83),4.78,92,(1,.799,.636))])
    finish(root,orig,old_sets)


def studio(root, cameras, lights, portraits, lamps):
    for name, label, lens, src, target, focal in portraits:
        c = place(label,data.cameras.new(label),cameras)
        c.location = src
        c.rotation_euler = (Vector(target)-c.location).to_track_quat('-Z','Y').to_euler()
        c.data.lens = lens
        # Put the rear camera's near plane between the robe and the
        # luminous screen so all other cameras retain the complete seat.
        c.data.clip_start = .022
        if name=='rear':
            # The trailing folds of the Song mantle reach farther back at
            # the base than the disk near the hair. Tilt this plane by the
            # same amount as the camera to reveal the complete silhouette.
            slope=(src[2]-target[2])/src[1]
            c.data.clip_start=(src[1]+src[2]*slope-(2.349 if song else 1.483))/math.hypot(1,slope)
        c.data.dof.use_dof = True
        c.data.dof.focus_distance = (Vector(focal)-c.location).length
        c.data.dof.aperture_fstop = 5.6
        c.data.dof.aperture_blades = 9
        c['view'] = name
        if name == 'portrait':
            scene.camera = c
    for name, src, target, width, energy, rgb in lamps:
        lamp = data.lights.new(name, 'AREA')
        lamp.color, lamp.energy, lamp.shape, lamp.size = rgb, energy, 'DISK', width
        node = place(name,lamp,lights)
        node.location = src
        node.rotation_euler = (Vector(target)-node.location).to_track_quat('-Z','Y').to_euler()
    # Direct illumination remains independent of the backdrop. Keep the
    # front of the face luminous without clipping the contours of the lips.
    for mat in {m for child in root.children for m in child.data.materials}:
        bsdf = mat.node_tree.nodes['Principled BSDF']
        if '琥珀燈心' in mat.name:
            bsdf.inputs['Emission Strength'].default_value = .93
        elif '慈眼' not in mat.name:
            bsdf.inputs['Emission Strength'].default_value *= .34
        if '暖玉膚色' in mat.name:
            bsdf.inputs['Subsurface Weight'].default_value = .163
            bsdf.inputs['Specular IOR Level'].default_value = .335
            bsdf.inputs['Roughness'].default_value = .492
        if '真珠' in mat.name:
            bsdf.inputs['Roughness'].default_value = .245
            bsdf.inputs['Metallic'].default_value = .032
            bsdf.inputs['Transmission Weight'].default_value = .177
    net = scene.world.node_tree
    gate = net.nodes.new('ShaderNodeLightPath')
    gate.location = (-561,-423)
    mix = net.nodes.new('ShaderNodeMath')
    mix.location = (-328,-404)
    mix.operation = 'MULTIPLY_ADD'
    mix.inputs[1].default_value = .47
    mix.inputs[2].default_value = .16
    net.links.new(gate.outputs['Is Camera Ray'], mix.inputs[0])
    net.links.new(mix.outputs[0], net.nodes['Background'].inputs['Strength'])
    scene.view_settings.exposure = -.221


def finish(root, orig, old_sets):
    for light in scene.objects:
        if light.type == 'LIGHT' and light.data.type == 'SUN':
            light.visible_camera = False
    for screen in data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                v = area.spaces.active
                v.camera = scene.camera
                v.clip_start = .005
                v.clip_end = 300
                v.region_3d.view_location = (0,0,3.7 if teacher else 2.3 if pilgrim else 1)
                v.region_3d.view_distance = 21 if teacher else 14 if pilgrim else 5
                v.region_3d.view_perspective = 'CAMERA'
                v.region_3d.view_camera_zoom = 9
                v.shading.type = 'SOLID'
                v.shading.color_type = 'VERTEX'
                v.shading.show_cavity = True
                v.shading.cavity_type = 'WORLD'
                v.overlay.show_overlays = False
            if area.type == 'TEXT_EDITOR':
                area.spaces.active.text = data.texts[notes]
    data.batch_remove(ids=orig)
    data.batch_remove(ids=old_sets)
    data.batch_remove(ids=[x for x in data.texts if x.name != notes])
    data.orphans_purge(do_recursive=True)
    bpy.context.view_layer.update()
    for o in scene.objects:
        o.select_set(False)
    root.select_set(True)
    bpy.context.view_layer.objects.active = root
    scene.render.filepath = f'//Pureland-{teacher}.png' if teacher else '//Pureland-pilgrim.png' if pilgrim else '//Pureland-portrait.png'

def verify():
    digest = hashlib.sha256()
    assert scene.name.endswith('r404') and scene.camera['view'] == 'portrait'
    assert not data.libraries and not bpy.utils.blend_paths(absolute=True)
    assert not any(o.visible_camera for o in scene.objects if o.type=='LIGHT' and o.data.type=='SUN')
    assert len(data.meshes) == len(parts) + (len(throne) if teacher else 0)
    assert {o['view'] for o in scene.objects if o.type=='CAMERA'} == views | {'front','portrait','profile'}
    assert len([o for o in scene.objects if o.type=='LIGHT']) == (7 if teacher else 5 if pilgrim else 7)
    if pilgrim or teacher:
        assert data.images['慈眼 · 虹膜與瞳孔'].packed_file
    if pilgrim:
        assert len(data.objects[front_origin]['彌陀眉間']) == 3
    if teacher:
        assert data.images['白綾 · 經緯紋'].packed_file
        # The back view looks past the halo. Check every vertex on either side
        # of its near plane so that edits cannot clip the robe or show the halo.
        rear = next(o for o in scene.objects if o.get('view') == 'rear')
        def rear_margin(obj):
            row = np.asarray(rear.matrix_world.inverted() @ obj.matrix_world)[2]
            return -(read(obj.data.vertices,'co',3) @ row[:3] + row[3]) - rear.data.clip_start
        shift = Matrix.Scale(near['loc'][0][3],4) @ coordinates(near['loc'][0]).inverted()
        for j,group in enumerate(throne):
            items = sorted([o for o in scene.objects if o.get('seat')==j],key=lambda o:o['sector'])
            assert len(items)==len(group['loc'])
            assert all(o.data==items[0].data for o in items)
            if j == 2:
                assert all(np.max(rear_margin(item)) < -.001 for item in items), '背面被身光遮擋'
            mesh = items[0].data
            assert len(mesh.vertices)==group['n'] and len(mesh.loops)==group['nIndices']
            for o,row in zip(items,group['loc']):
                assert np.allclose(np.asarray(o.matrix_world), np.asarray(shift @ coordinates(row)),atol=1.e-5)
            for block in [read(mesh.vertices,'co',3),read(mesh.loops,'vertex_index',1,'i4'),
                          read(mesh.polygons,'material_index',1,'i4'),read(mesh.corner_normals,'vector',3)]:
                digest.update(block.tobytes())
    else:
        assert sum(1 for img in data.images if img.name.startswith('盤金刺繡') and img.packed_file)==(4 if pilgrim else 3)
    assert data.texts[notes].as_string()==(Path(__file__).resolve().parent/'README.md').read_text()
    for i in parts:
        o = data.objects[name_of(i)]
        m = o.data
        assert o['part'] == i and m.has_custom_normals
        assert np.all(read(m.attributes['造形部位'].data,'value',1,'i4') == i)
        assert o.parent.name == (front_origin if i<20 else building_origin)
        if teacher:
            assert np.min(rear_margin(o)) > .001, f'背面裁切到{o.name}'
            for key in ('間接光','窗光可見度','環境可見度'):
                field=m.attributes[key]
                digest.update((read(field.data,'vector',3) if key=='間接光' else read(field.data,'value',1)).tobytes())
        if i<20 and not (pilgrim or teacher):
            back = data.objects['背面 · '+name_of(i)]
            assert back.data == m and back.parent.name == back_origin
        for block in (read(m.vertices,'co',3),read(m.loops,'vertex_index',1,'i4'),read(m.corner_normals,'vector',3),
                      read(m.polygons,'material_index',1,'i4'),read(m.color_attributes['jewel'].data,'color',4),
                      read(m.uv_layers['經緯'].uv,'vector',2)):
            assert np.isfinite(block).all()
            digest.update(block.tobytes())
        for mat in m.materials:
            digest.update(mat.name.encode())
    originals = [(near,front_origin)] if pilgrim or teacher else [(kid,front_origin),(house,building_origin)]
    for source, item in originals:
        meshes = [o.data for o in scene.objects if o.type=='MESH' and o.parent.name==item]
        assert sum(len(m.vertices) for m in meshes)==source['n']
        assert sum(len(m.loops) for m in meshes)==source['nIndices']
    assert data.objects[front_origin].location.length<.0001
    transforms = [(front_origin,near['loc'][0])] if pilgrim or teacher else [
        (front_origin,kid['loc'][pos]),(back_origin,kid['loc'][pos+1]),(building_origin,house['loc'][pos//2])]
    for dest, item in transforms:
        m = data.objects[dest].matrix_world
        assert abs(m.to_scale().x-item[3])<.0001
    print('Verified', filename, len(parts), 'editable parts,', len(views)+3, 'cameras', digest.hexdigest())
    return digest.hexdigest()

if '--check' in sys.argv:
    assert verify() == digest_path.read_text()
else:
    if teacher:
        lecture_study()
    elif pilgrim:
        flight_study()
    else:
        build()
    digest_path.write_text(verify())
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/filename),compress=True)
