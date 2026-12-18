"""Rebuild the r404 environment from the same buffers that feed Three.js."""
from pathlib import Path
import hashlib
import json
import math
import runpy
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

root = Path(__file__).resolve().parent
work = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
info = json.loads((work / 'scene.json').read_text())
banner_tools = runpy.run_path(str(root / 'banners.py'))
light_tools = runpy.run_path(str(root / 'shaftlight.py'))
shaft_tools = runpy.run_path(str(root / 'goldshaft.py'))
data, scene = bpy.data, bpy.context.scene
base = {o['r401_id']: o for o in scene.objects if 'r401_id' in o}
# Keep the original pond floors and water, the actual opening lotus
# and the three seated figures. Rebuild only the
# structures and flower placements replaced by this edition.
replaced = {1, *range(11, 32), *range(41, 322), *range(420, 426), *range(427, 437),
            *range(333, 336), *range(339, 346), 389, 392, *range(526, 550),
            *range(639, 681), 682, 683}
if info['heritage'].get('music'):
    replaced.update((336,337,338))
if info.get('guanyin'):
    replaced.add(418)
notes = 'r404 · 寶樹光庭'
filename = 'Pureland-r404.blend'
assert bpy.app.background


def readbuf(group, key, n, dtype='f4'):
    a = np.empty(n * len(group), dtype=dtype)
    group.foreach_get(key, a)
    return a


def placements(check=False):
    """Move each complete assembly before hashing the retained meshes.
    Keep full matrices, including the old nonuniform scales and their yaws."""
    convert = np.array([[1, 0, 0, 0], [0, 0, -1, 0], [0, 1, 0, 0], [0, 0, 0, 1]], dtype='f4')
    heritage = info['heritage']

    def write_points(i, xyz, fields):
        o = base[int(i)]
        m = o.data
        assert not m.polygons and (not m.edges or (int(i)==390 and len(m.edges)*2==len(m.vertices)))
        n = len(xyz)
        if not check and n != len(m.vertices):
            # The active tower layout determines how many instruments and
            # tree triads exist. Their linked master meshes remain unchanged.
            assert int(i) in [*range(347, 354), 394, 418, 419, *range(481, 491), *range(492,503)] and n>0, (i,n)
            assert m.users == 1
            m.clear_geometry()
            m.from_pydata(xyz.tolist(), [], [])
            if 'instances' in o:
                o['instances'] = n
        assert len(m.vertices) == n, i
        if not check:
            m.vertices.foreach_set('co', xyz.ravel())
        assert np.array_equal(readbuf(m.vertices, 'co', 3), xyz.ravel()), i
        for name, values in fields.items():
            values = np.asarray(values, dtype='f4').ravel()
            width = len(values) // n
            kind, key = {16: ('FLOAT4X4', 'value'), 3: ('FLOAT_VECTOR', 'vector'),
                         1: ('FLOAT', 'value')}[width]
            if not check:
                attr = m.attributes.get(name) or m.attributes.new(name, kind, 'POINT')
                attr.data.foreach_set(key, values)
            assert np.array_equal(readbuf(m.attributes[name].data, key, width), values), (i, name)
        if not check:
            m.update()
    for i, values in heritage['matrices'].items():
        rows = np.asarray(values, dtype='f4').reshape(-1, 4, 4)
        basis = convert @ rows @ convert.T
        assert np.all(np.isfinite(basis)) and np.all(basis[:, 3, 3] == 1)
        xyz = basis[:, 3, :3].copy()
        basis[:, 3, :3] = 0
        fields = {'r401_basis': basis}
        if i in heritage['colours']:
            fields['instanceColor'] = heritage['colours'][i]
        write_points(i, xyz, fields)
    for i, source in heritage['points'].items():
        fields = source.copy()
        xyz = np.asarray(fields.pop('position'), dtype='f4').reshape(-1, 3)
        write_points(i, xyz @ convert[:3, :3].T, fields)
    for i, xyz in heritage['sprites'].items():
        o = base[int(i)]
        assert o.type == 'EMPTY'
        point = convert[:3, :3] @ np.asarray(xyz, dtype='f4')
        if not check:
            o.location = point
        assert np.array_equal(o.location, point)


def mount_stands():
    """Place the original linked parts in the site's actual coordinate frames.
    Keep the suspended canopy net in its parent frame. Figure meshes and
    child transforms remain untouched even when the whole group is scaled."""
    setting = info['mounting']
    for ident, values in setting['roots'].items():
        base[int(ident)].matrix_basis = Matrix(transforms([values])[0].T)
    layer = group('27  左右紅摩尼華臺')
    master = base[366]
    assert {q.get('r401_id') for q in master.children} == set(range(367, 387))
    for side, label in ((1, '觀世音'), (-1, '大勢至')):
        def copy_node(o, parent=None):
            other = o.copy()
            ident = other['r401_id']
            del other['r401_id']
            other['r404_stand'] = side * ident
            other.name = label + ' · 摩尼華臺 · ' + str(ident)
            other.parent = parent
            layer.objects.link(other)
            return other
        place = copy_node(master)
        place.matrix_basis = Matrix(transforms([setting['sides'][str(side)]])[0].T)
        for old in master.children:
            copy_node(old, place)


def check_mounting():
    setting = info['mounting']
    site, ratio = setting['site'], setting['ratio']
    scale, offset = site['scale'], site['side']
    assert math.isclose(ratio, 7.2/11)
    installed = {o['r404_stand']: o for o in scene.objects if 'r404_stand' in o}
    assert len(installed) == 42
    for ident, values in setting['roots'].items():
        obj = base[int(ident)]
        assert np.allclose(np.asarray(obj.matrix_basis),transforms([values])[0].T,atol=1.e-5),obj.name
    for side in [1,-1]:
        stand = installed[side*366]
        assert np.allclose(np.asarray(stand.matrix_basis),transforms([setting['sides'][str(side)]])[0].T,atol=1.e-5)
        assert np.isclose(stand.location.x, site['x'] + side*offset)
        assert np.allclose(stand.scale, ratio*scale)
        for ident in range(367,387):
            old, child = base[ident], installed[side * ident]
            assert child.parent == stand and old.data == child.data
            assert np.allclose(np.asarray(old.matrix_basis), np.asarray(child.matrix_basis))
    # The seated figure meets the top face of the small blue upper dais.
    for direction, figure, dais in [(0,395,363),(1,400,364),(-1,406,365)]:
        a, b = base[figure], base[dais]
        assert np.allclose(tuple(a.location[:2]),(site['x']+direction*offset,-site['z']))
        assert np.allclose(tuple(a.location[:2]),tuple(b.location[:2]))
        assert np.isclose(a.location.z,b.location.z+1.7*b.scale.z,atol=.0002)
        assert np.allclose(a.scale,(17.5 if direction else 24)*scale)
    assert np.allclose(base[366].scale,scale)
    assert np.allclose(base[387].scale,2*scale)
    assert np.allclose(base[387].location[:2],(site['x'],-site['z']))
    assert np.allclose(data.objects['道場寶樹'].location[:2],(site['x'],-site['bodhiZ']))
    for label, sign in [('東堂 · 琉璃重簷',1),('西堂 · 翠玉重簷',-1)]:
        assert np.allclose(data.objects[label].location[:2], (sign*site['hallX'],-site['z']))
    for ident,figure in [(398,395),(403,400),(409,406)]:
        assert np.allclose(base[ident].matrix_world.to_scale(),base[figure].matrix_world.to_scale())
    for ident in (360,361,362,398,403,409):
        assert base[ident].visible_get() and not base[ident].hide_render
        assert base[ident].display_type == 'WIRE'
    assert all(base[i].hide_render and base[i].hide_viewport for i in (397,402,408))
    if info.get('guanyin'):
        assert 418 not in base and not setting['seatLights']
        assert len(base[419].data.vertices) == 231
        return
    assert len(base[418].data.vertices) == 1
    sizes = readbuf(base[419].data.attributes['aSize'].data,'value',1)
    active = base[418].data.vertices[0].co
    for j,size in setting['seatLights']:
        point = base[419].matrix_world @ base[419].data.vertices[j].co
        assert sizes[j] == size and ((point.x > 0) == (size==0))
        if size>0:
            assert np.allclose(tuple(active[:2]),tuple(point[:2]))


def protected():
    """Hash the figures, sockets, linked originals and all other retained r401 meshes."""
    h = hashlib.sha256()
    visited = set()

    def record(o):
        if not o or o in visited:
            return
        visited.add(o)
        h.update(o.name.encode())
        h.update(np.asarray(o.matrix_basis, dtype='f4').tobytes())
        if o.type != 'MESH':
            return
        g = o.data
        for group, key, n, dtype in [(g.vertices, 'co', 3, 'f4'), (g.loops, 'vertex_index', 1, 'i4'),
                                     (g.polygons, 'material_index', 1, 'i4')]:
            h.update(readbuf(group, key, n, dtype).tobytes())
        if 'r401_basis' in g.attributes:
            h.update(readbuf(g.attributes['r401_basis'].data, 'value', 16).tobytes())
        for slot in o.material_slots:
            if slot.material:
                h.update(slot.name.encode())
                h.update(np.asarray(slot.material.diffuse_color, dtype='f4').tobytes())
        for mod in o.modifiers:
            if mod.type == 'NODES':
                record(mod.properties.inputs.Socket_1.value)

    for i in sorted(set(base) - replaced):
        record(base[i])
    return h.hexdigest()


def group(name, hidden=False):
    collection = data.collections.new(name)
    scene.collection.children.link(collection)
    collection.hide_viewport = collection.hide_render = hidden
    return collection


def obj(layer, name, mesh):
    o = data.objects.new(name, mesh)
    layer.objects.link(o)
    return o


def drop(o):
    """Unlink in this new copy only. Never touch any external library."""
    assert o.library is None
    mesh = o.data
    kind = o.type
    data.objects.remove(o, do_unlink=True)
    if mesh and mesh.users == 0:
        if kind == 'MESH':
            data.meshes.remove(mesh)
        elif kind == 'CAMERA':
            data.cameras.remove(mesh)


def clean():
    # Remove old placements and their local prototypes in this copy.
    for i in sorted(replaced):
        o = base.pop(i)
        masters = [m.properties.inputs.Socket_1.value for m in o.modifiers if m.type == 'NODES']
        drop(o)
        for master in masters:
            if master and master.users == 1:
                drop(master)
    for name in ('外園寶林 · 琉璃枝葉', '池岸旃檀 · 花葉垂布', '功德草 · 左右旋',
                 '光明臺 · 華光垂瓔', '垂華 · 旃檀細葉', '寶樹 · 琉璃枝與珊瑚葉', '階前 · 青黃赤白華',
                 '池畔 · 四色千瓣與蓮實', '七寶講堂 · 真珠交絡', '講堂 · 金縷與垂珠',
                 '外園 · 八角重簷寶閣', '重簷閣 · 藻井金縷與寶地嵌花'):
        drop(data.objects[name])
        drop(data.objects['原型 · ' + name])
    drop(data.objects['08 · 左右旋草'])
    drop(data.objects['外園盂池 · 水面'])
    # Retain still-relevant older camera views and modelling notes.
    data.texts.remove(data.texts['r402 國土莊嚴'])


def surface(name, metallic, roughness, coat, light, transmission, ior, colour=None):
    """Standalone BSDF. No links to the materials of inherited figures."""
    mat = data.materials.new('光庭 · ' + name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    shader = nodes.get('Principled BSDF')
    for param, value in [('Metallic', metallic), ('Roughness', roughness),
                         ('Coat Weight', coat), ('Coat Roughness', .096),
                         ('Emission Strength', light), ('IOR', ior),
                         ('Transmission Weight', transmission)]:
        shader.inputs[param].default_value = value
    if colour is None:
        stone = nodes.new('ShaderNodeVertexColor')
        stone.location = (-330, 180)
        stone.layer_name = 'jewel'
        for socket in ('Base Color', 'Emission Color'):
            mat.node_tree.links.new(stone.outputs['Color'], shader.inputs[socket])
    else:
        mat.diffuse_color = (*colour, 1)
        for socket in ('Base Color', 'Emission Color'):
            shader.inputs[socket].default_value = (*colour, 1)
    return mat


def horizon(mat, sky):
    """End the ground in the colour of the lower sky beyond the palaces.
    Keep the playable glass intact throughout the central 528 m radius."""
    nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
    origin = nodes.new('ShaderNodeNewGeometry')
    origin.location = (-568, -409)
    radius = nodes.new('ShaderNodeVectorMath')
    radius.operation, radius.location = 'LENGTH', (-331, -413)
    link(origin.outputs['Position'], radius.inputs[0])
    outer = nodes.new('ShaderNodeMapRange')
    outer.location = (-115, -437)
    outer.interpolation_type = 'SMOOTHERSTEP'
    outer.inputs['From Min'].default_value = 528
    outer.inputs['From Max'].default_value = 835
    link(radius.outputs['Value'], outer.inputs['Value'])
    glow = nodes.new('ShaderNodeEmission')
    glow.location = (151, -398)
    ramp = next(n for n in sky.node_tree.nodes if n.type == 'VALTORGB')
    glow.inputs['Color'].default_value = ramp.color_ramp.elements[0].color
    glow.inputs['Strength'].default_value = sky.node_tree.nodes['Background'].inputs['Strength'].default_value
    mix = nodes.new('ShaderNodeMixShader')
    mix.location = (1043, 110)
    output = nodes['Material Output']
    output.location = (1281, 115)
    link(outer.outputs['Result'], mix.inputs[0])
    link(output.inputs['Surface'].links[0].from_socket, mix.inputs[1])
    link(glow.outputs[0], mix.inputs[2])
    link(mix.outputs[0], output.inputs['Surface'])


def embroidered(mat, label, pattern):
    """Tileable UV thread height and gold density from the same curves as
    the raster program. Store the mask inside the Blend, with no external
    file dependency. The weft runs with each pleat as the fabric turns."""
    size = 1024
    y, x = np.mgrid[0:size, 0:size].astype('f4')
    x, y = (x+.5)/size, (y+.5)/size
    def smooth(a,b,v):
        t = np.clip((v-a)/(b-a), 0, 1)
        return t*t*(3-2*t)
    if pattern == 'stole':
        u = math.tau*y
        a = np.abs(x-.5)
        d = np.abs(a-.343-.038*np.sin(13*u+np.sin(6*u)))
        k = np.abs(a-.273-.018*np.cos(u*26))
        thread = .69*(1-smooth(.004,.016,np.minimum(d,k)))
    elif pattern == 'lotus':
        dx, dy = (x-.5)*1.09, (y-.428)*1.36
        a, r = np.arctan2(dx, dy), np.hypot(dx, dy)
        lobe = np.cos(8*a)
        curve = np.minimum.reduce([np.abs(r-.087-.032*lobe),np.abs(r-.142+.059*lobe),
                                   np.abs(r-.232-.022*lobe),np.abs(r-.035),np.abs(r-.275-.013*np.cos(a*16))])
        side = np.abs(dx)
        curls = np.minimum(np.abs(side-.462-.027*np.cos(dy*31+.74)),np.abs(side-.405))
        curve = np.where((y>.117)&(y<.725),np.minimum(curls, curve),curve)
        thread = .937*(1-smooth(.00041,.00432,curve))
    else:
        trim = pattern == 'lace'
        u = math.tau*x*(12 if trim else 8)
        v = math.tau*y*(1 if trim else 4)
        edge = np.abs(np.cos(u)+np.cos(v))-.015
        petal = .88-np.abs(np.cos(2*u)*np.sin(2*v))
        thread = (1-smooth(-.047,.131,np.minimum(edge,petal)))*(.91 if trim else .29)
        if trim:
            thread = np.maximum(thread, 1-smooth(.037,.086,np.minimum(y,1-y)))
    pixels = np.ones((size,size,4), dtype='f4')
    pixels[:,:,:3] = thread[:,:,None]
    height = data.images.new('盤金刺繡 · '+label, width=size, height=size, alpha=False)
    height.colorspace_settings.name='Non-Color'
    height.pixels.foreach_set(pixels.ravel())
    height.update()
    height.pack()
    net = mat.node_tree
    link = net.links.new
    shader = net.nodes['Principled BSDF']
    stone = next(n for n in net.nodes if n.type=='VERTEX_COLOR')
    stone.location = (-690,343)
    texture = net.nodes.new('ShaderNodeTexImage')
    texture.location = (-785,-18)
    texture.image=height
    mix = net.nodes.new('ShaderNodeMixRGB')
    mix.location = (-335,323)
    mix.inputs[2].default_value=(1.,.615,.207,1.)
    link(texture.outputs['Color'],mix.inputs[0])
    link(stone.outputs['Color'],mix.inputs[1])
    link(mix.outputs['Color'],shader.inputs['Base Color'])
    link(mix.outputs['Color'],shader.inputs['Emission Color'])
    metallic = net.nodes.new('ShaderNodeMath')
    metallic.operation = 'MULTIPLY_ADD'
    metallic.location = (-312,-53)
    metallic.inputs[1].default_value = .694
    metallic.inputs[2].default_value = .078
    link(texture.outputs['Color'],metallic.inputs[0])
    link(metallic.outputs['Value'],shader.inputs['Metallic'])
    bump = net.nodes.new('ShaderNodeBump')
    bump.location = (-309,-314)
    bump.inputs['Distance'].default_value = .000882
    bump.inputs['Strength'].default_value = .439
    link(texture.outputs['Color'],bump.inputs['Height'])
    link(bump.outputs[0],shader.inputs['Normal'])


def gold_thread(palette):
    apron = palette[32].copy()
    apron.name = '光庭 · 童子 · 金線團華'
    palette.append(apron)
    for index,label,pattern in [(33,'織帶','lace'), (35,'錦緞','silk'), (39,'蓮華','lotus')]:
        embroidered(palette[index],label,pattern)


def iris():
    """The gaze is posed in eye UVs, never flattened onto the face.
    Bake the shader's radial fibres in a packed texture in linear light."""
    n = 1024
    y, x = np.mgrid[0:n, 0:n].astype('f4')
    x, y = ((x+.5)/n-.5)*8, ((y+.5)/n-.5)*8
    a, r = np.arctan2(y, x), np.hypot(x, y)
    def blend(start, end, value):
        w = np.clip((value-start)/(end-start), 0, 1)
        return w*w*(3-2*w)
    def mix(src, dst, w):
        w = w[..., None]
        return np.asarray(src)*(1-w) + np.asarray(dst)*w
    rings = .5+.5*np.sin(14*r+1.3*np.sin(7*a))
    thread = (.48*np.sin(47*a+.76*np.sin(17*a)+3*r)
              +.31*np.sin(83*a-.81*np.cos(18*a)-r)
              +.21*np.sin(117*a+2.7*np.sin(31*a+r)))
    pigment = mix([.032,.009,.006], [.158,.063,.023], np.clip(.61-.427*y+.49*thread+.109*rings,0,1))
    pigment = mix(pigment, [.020,.011,.016], blend(.756,.986,r))
    pigment = mix([.004,.003,.007], pigment, blend(.484,.576,r))
    sclera = mix([.646,.554,.498], [.482,.241,.166], .78*blend(1.05,2.21,r))
    pigment = mix(pigment, sclera, blend(.948,1.069,r))
    pigment *= (.843-.46*blend(-.05,.55,y))[...,None]
    qx, qy = x+.306, y-.243
    guard = 1-blend(.052,.133,np.hypot(qx*.904,qy*1.13))
    drop = 1-blend(.031,.064,np.hypot(qx-.158,qy+.086))
    pigment += (1.116*guard+.137*drop)[...,None]*[.949,1.01,1.08]
    mat = surface('菩薩 · 慈眼', .0, .239, .312, .153, .0, 1.376, (.19,.059,.029))
    pic = data.images.new('慈眼 · 虹膜與瞳孔', width=n, height=n, alpha=False)
    pic.colorspace_settings.name = 'Non-Color'
    pixels = np.ones((n,n,4), dtype='f4')
    pixels[:,:,:3] = pigment
    pic.pixels.foreach_set(pixels.ravel())
    pic.update()
    pic.pack()
    net = mat.node_tree
    texture = net.nodes.new('ShaderNodeTexImage')
    texture.location = (-448,154)
    texture.image = pic
    texture.extension = 'EXTEND'
    for target in ('Base Color','Emission Color'):
        net.links.new(texture.outputs['Color'],net.nodes['Principled BSDF'].inputs[target])
    return mat


def white_silk(mat):
    """A tile of plain satin at a fine pitch. The warp direction follows
    the garment's panel seams and the weft catches light over the folds."""
    n = 512
    y, x = np.mgrid[:n,:n].astype('f4')
    x, y = math.tau*(x+.5)/n, math.tau*(y+.5)/n
    warp = np.cos(27*x+.37*np.sin(y))
    weft = np.cos(83*y+.23*np.sin(3*x))
    weave = .5+.246*warp+.088*weft+.146*warp*weft
    pic = data.images.new('白綾 · 經緯紋',width=n,height=n,alpha=False)
    pic.colorspace_settings.name='Non-Color'
    pic.pixels.foreach_set(np.stack([weave,weave,weave,np.ones_like(x)],-1).astype('f4').ravel())
    pic.update()
    pic.pack()
    nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
    warp = nodes.new('ShaderNodeTangent')
    warp.direction_type = 'UV_MAP'
    warp.uv_map = '經緯'
    warp.location = (-322,-519)
    tex = nodes.new('ShaderNodeTexImage')
    tex.image, tex.location = pic, (-775,-62)
    thread = nodes.new('ShaderNodeBump')
    thread.location = (-367,-106)
    thread.inputs['Strength'].default_value = .327
    thread.inputs['Distance'].default_value = .00156
    link(tex.outputs['Color'],thread.inputs['Height'])
    link(thread.outputs['Normal'],nodes['Principled BSDF'].inputs['Normal'])
    link(warp.outputs['Tangent'],nodes['Principled BSDF'].inputs['Tangent'])


def materials():
    # Indices 0..11 follow the shared web modelling palette. The following
    # fourteen slots contain the seven organ materials and their polished cuts.
    base = [
        ('金箔', .882, .152, .306, .319, .089, 1.62),
        ('青琉璃', .122, .175, .526, .389, .299, 1.52),
        ('琉璃與露珠', .031, .091, .695, .389, .624, 1.49),
        ('珊瑚晶', .079, .117, .683, .336, .465, 1.545),
        ('蓮葉', .012, .242, .318, .261, .292, 1.396),
        ('蓮華瓣', .0, .248, .287, .479, .222, 1.398),
        ('真珠', .092, .146, .576, .325, .134, 1.571),
        ('琥珀燈心', .0, .213, .34, 5.18, .099, 1.481),
        ('白玉', .068, .161, .502, .243, .366, 1.518),
        ('朱玉', .036, .172, .486, .35, .36, 1.532),
        ('白銀', .876, .146, .48, .294, .136, 1.586),
        ('紫金', .839, .166, .45, .326, .156, 1.644),
    ]
    minerals = [
        ('紫金', .767, .127, .477, .356, .392, 1.68),
        ('白銀', .747, .125, .371, .297, .401, 1.617),
        ('琉璃', .023, .065, .525, .414, .823, 1.657),
        ('水精', .001, .062, .354, .298, .896, 1.527),
        ('珊瑚', .052, .105, .482, .384, .543, 1.512),
        ('瑪瑙', .024, .089, .514, .361, .694, 1.563),
        ('硨磲', .051, .135, .598, .263, .507, 1.54),
    ]
    table = base + [('樹身 · ' + name, *params) for name, *params in minerals]
    for name, metal, rough, coat, emit, transmit, ior in minerals:
        table.append(('切面寶葉 · ' + name, .732*metal, rough*.41, coat*.654,
                      emit*.566, min(.93, transmit+.091), ior))
    table.extend([
        ('廊下琉璃', .0, .032, .121, .078, .981 * .70, 1.078),
        ('寶窗彩光', .018, .079, .438, 1.09, .662, 1.531)
    ])
    palette = [surface(*row) for row in table]
    for index in [6, 18, 25]:
        bsdf = palette[index].node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Thin Film Thickness'].default_value = 196
    flowing = surface('枝幹 · 寶質相續', .12, .134, .527, .237, .531, 1.554)
    hub = flowing.node_tree.nodes.get('Principled BSDF')
    for i, key in enumerate(OPTICS):
        attr = flowing.node_tree.nodes.new('ShaderNodeAttribute')
        attr.attribute_name = key
        attr.label = '隨枝幹過渡 · ' + key
        attr.location = (-762 + (i % 2) * 275, -33 - (i // 2)*247)
        flowing.node_tree.links.new(attr.outputs['Fac'], hub.inputs[key])
    palette.append(flowing)
    # Independent materials for the devakumara, its textiles, the many
    # small stones of the necklace, the gold setting and the offering itself.
    for item in [
        ('童子 · 暖玉膚色', .0, .471, .038, .137, .0, 1.399),
        ('童子 · 紺青髮絲', .066, .283, .079, .059, .0, 1.49),
        ('童子 · 唇與甲', .003, .336, .155, .157, .023, 1.41),
        ('童子 · 綾羅', .116, .364, .12, .144, .022, 1.445),
        ('童子 · 金線綾邊', .315, .31, .14, .159, .021, 1.489),
        ('華宮 · 丹青', .164, .295, .471, .188, .031, 1.498),
        ('童子 · 紅錦', .053, .436, .114, .147, .0, 1.41),
        ('童子 · 眉目', .0, .593, .0, .061, .0, 1.39),
        ('童子 · 摩尼瓔珞', .143, .061, .629, .376, .621, 1.675),
        ('童子 · 手捧寶珠', .021, .038, .182, .161, .931, 1.633)
    ]:
        palette.append(surface(*item))
    for index in (29, 31):
        shader = palette[index].node_tree.nodes.get('Principled BSDF')
        shader.inputs['Subsurface Weight'].default_value = .267
        shader.inputs['Subsurface Scale'].default_value = .0115
    for index in (30, 32, 33, 35):
        shader = palette[index].node_tree.nodes.get('Principled BSDF')
        shader.inputs['Sheen Weight'].default_value = .087 if index == 30 else .311
        shader.inputs['Anisotropic'].default_value = .56
    gold_thread(palette)
    palette.append(iris())
    palette.append(surface('七寶色水脈', .006, .049, .374, .488, .707, 1.333))
    pearl = surface('如意珠王', .002, .029, .184, .036, .973, 1.514)
    pearl.node_tree.nodes.get('Principled BSDF').inputs['Thin Film Thickness'].default_value = 378
    palette.append(pearl)
    # Independent surface nodes, shared embedded brocade images.
    for j in range(29, 40):
        mat = palette[j].copy()
        mat.name = '光庭 · 飛行菩薩 · ' + palette[j].name.split(' · ')[-1]
        shader = mat.node_tree.nodes['Principled BSDF']
        if j in (29, 31):
            shader.inputs['Subsurface Scale'].default_value = .019
        palette.append(mat)
    stole = palette[46].copy()
    stole.name = '光庭 · 飛行菩薩 · 披帛流雲金線'
    embroidered(stole,'披帛','stole')
    palette.append(stole)
    palette.extend([surface('華蓋 · 重瓣天華',.033,.193,.467,.345,.389,1.507),
                    surface('華蓋 · 金葉',.077,.137,.496,.296,.481,1.566),
                    surface('華蓋 · 摩尼寶頂',.087,.065,.614,.518,.556,1.671),
                    surface('百寶色鳥 · 飛羽',.198,.238,.328,.274,.116,1.433),
                    surface('百寶色鳥 · 胸羽',.068,.321,.228,.197,.072,1.441)])
    banner_tools['petal_inlay'](palette,effects['texture'])
    for mat in palette[58:60]:
        bsdf = mat.node_tree.nodes['Principled BSDF']
        bsdf.inputs['Thin Film Thickness'].default_value = 361
        bsdf.inputs['Sheen Weight'].default_value = .223
    palette.extend([surface('天雨寶華 · 重瓣', .029, .177, .413, .286, .356, 1.483),
                    surface('天雨寶華 · 金萼', .218, .13, .516, .304, .213, 1.524)])
    palette.extend([banner_tools['gauze'](surface,info['hangings']),
                    surface('彌勒 · 粉晶仰蓮',.023,.129,.549,.198,.485,1.518),
                    surface('彌勒 · 真金圓光',.074,.191,.317,.79,.376,1.429),
                    surface('彌勒 · 琉璃背屏',.051,.17,.537,.353,.49,1.512),
                    surface('彌勒 · 白綾',.017,.434,.019,.081,.027,1.469),
                    surface('彌勒 · 暖玉膚色',.0,.471,.025,.101,.0,1.397),
                    surface('彌勒 · 髮絲與高髻',.023,.293,.077,.047,.0,1.49),
                    surface('彌勒 · 唇與甲',.0,.339,.136,.121,.013,1.407),
                    surface('彌勒 · 眉目',.0,.551,.01,.029,.0,1.398)])
    for i in (66,68):
        bsdf = palette[i].node_tree.nodes['Principled BSDF']
        bsdf.inputs['Sheen Weight'].default_value = .424 if i==66 else .089
        bsdf.inputs['Anisotropic'].default_value = .533
    white_silk(palette[66])
    for i in (67,69):
        bsdf = palette[i].node_tree.nodes['Principled BSDF']
        bsdf.inputs['Subsurface Weight'].default_value = .193
        bsdf.inputs['Subsurface Scale'].default_value = .024
        bsdf.inputs['Specular IOR Level'].default_value = .342
    gems = palette[37].copy()
    gems.name = '光庭 · 彌勒 · 摩尼瓔珞'
    palette.append(gems)
    assert len(palette)==72
    if info.get('guanyin'):
        # Share the packed weave tile but leave both figures' surface
        # parameters independent for editing in the full scene.
        for i,label in enumerate(('青瓷蓮瓣','項光','玉屏身光','披帛與衣裳','暖玉膚色',
                                  '紺青髮絲','唇與甲','眉目','寶冠與瓔珞')):
            material = palette[63+i].copy()
            material.name = '光庭 · 宋式觀世音 · '+label
            palette.append(material)
    shaft_tools['install'](palette,info['shafts'],surface,effects['texture'])
    assert len(palette)==info['hangings']['base']
    # Cut transparent stones and rounded nacre need separate responses.
    palette.extend(banner_tools['jewels'](surface,effects['texture']))
    for i,mat in enumerate(palette):
        mat['材質編號'] = i
    return palette


OPTICS = ('Metallic', 'Roughness', 'Transmission Weight', 'IOR')


def surface_fields(item):
    stem = item['stem']
    return np.fromfile(work / stem['file'], dtype='<f4').reshape(stem['vertices'], 4)


def hall_light(item):
    """Retain the gallery's real-time lighting as editable fields. Cycles
    traces those paths itself, so these never get added to its radiance."""
    field = np.fromfile(work/item['lightFile'],dtype='u1').reshape(item['n'],4).astype('f4')/255
    r,b = (field[:,:2]**2*2.953).T
    return [('間接光','FLOAT_VECTOR','vector',np.column_stack([r,r*.483+b*.517,b])),
            ('窗光可見度','FLOAT','value',field[:,2]),('環境可見度','FLOAT','value',field[:,3])]


def transforms(rows):
    if len(rows[0]) == 16:
        convert = np.array([[1, 0, 0, 0], [0, 0, -1, 0], [0, 1, 0, 0], [0, 0, 0, 1]], dtype='f4')
        a = np.asarray(rows,dtype='f4').reshape(-1,4,4)
        assert np.isfinite(a).all() and np.all(a[:,3,3] == 1)
        return convert @ a @ convert.T
    out = []
    for x, y, z, scale, angle, *_ in rows:
        c, s = scale * math.cos(angle), scale * math.sin(angle)
        out.append([[c, s, 0, 0], [-s, c, 0, 0], [0, 0, scale, 0], [x, -z, y, 1]])
    return np.array(out, dtype='f4')


def decode(item):
    n = item['n']

    def rotate(a):
        return np.ascontiguousarray(a[:, [0, 2, 1]] * np.array([1, -1, 1], dtype='f4'))

    def read(k, t='<f4'):
        return np.fromfile(f, dtype=t, count=k * n).reshape(n, k)

    with (work / item['file']).open('rb') as f:
        p, normals, uv = rotate(read(3)), rotate(read(3)), read(2)
        colors = weights = kind = None
        if item['group'] != 'land':
            colors, weights, kind = read(3), read(1).ravel(), read(1, 'u1').ravel()
        faces = np.fromfile(f, dtype='<i4', count=item['nIndices']).reshape(-1, 3)
        assert not f.read(1)
    assert faces.min() >= 0 and faces.max() < n and np.isfinite(p).all()
    if 'partFile' in item:
        part=np.fromfile(work/item['partFile'],dtype='u1')
        kind[(part==9)&(kind==32)]=39
        kind[(part==9)&(kind==46)]=53
        kind[(part==11)&(kind==46)]=54
    return p, normals, uv, colors, weights, kind, faces


def build_mesh(item, palette, floor):
    p, norm, uv, colors, weights, kind, faces = decode(item)
    m = data.meshes.new(item['name'])
    m.vertices.add(len(p))
    m.vertices.foreach_set('co', p.ravel())
    m.loops.add(faces.size)
    m.loops.foreach_set('vertex_index', faces.ravel())
    m.polygons.add(len(faces))
    m.polygons.foreach_set('loop_start', np.arange(0, faces.size, 3, dtype='i4'))
    m.update(calc_edges=True)
    if colors is None:
        m.materials.append(floor)
    else:
        # Editors only need the locally used materials. Preserve a stable
        # global ID on every shader for the post-save comparison.
        idx = kind[faces[:,0]]
        keys = np.unique(idx)
        remap = np.empty(len(palette),dtype='i4')
        for j,mat_id in enumerate(keys):
            m.materials.append(palette[mat_id])
            remap[mat_id] = j
        m.polygons.foreach_set('material_index', remap[idx])
        flat = ((kind >= 19) & (kind < 26)) | np.isin(kind, [37, 38, 42, 51, 52, 71, 80])
        if item['group']=='canopy':
            flat = (kind == info['hangings']['base']) | (kind == 2)
        if item['group']=='under':
            flat = kind >= info['shafts']['base'] + 6
            if np.any(flat):
                shaft_tools['strength'](m,p)
        m.polygons.foreach_set('use_smooth', ~flat[faces[:, 0]])
        # Let Blender retain the face normals on every table and bevel.
        cut_gems = item['group']=='canopy' and info['hangings']['base'] in keys
        if not cut_gems:
            norm[flat] = 0
        attr = m.color_attributes.new(name='jewel', type='FLOAT_COLOR', domain='POINT')
        attr.data.foreach_set('color', np.column_stack([colors, np.ones(len(p), dtype='f4')]).ravel())
        m.attributes.new('flex', 'FLOAT', 'POINT').data.foreach_set('value', weights)
        layer = m.uv_layers.new(name='經緯')
        layer.uv.foreach_set('vector', uv[faces.ravel()].ravel())
        if item.get('stem'):
            values = surface_fields(item)
            for j, key in enumerate(OPTICS):
                channel = np.zeros(len(p), dtype='f4')
                channel[:len(values)] = values[:, j]
                m.attributes.new(key, 'FLOAT', 'POINT').data.foreach_set('value', channel)
        if 'partFile' in item:
            parts = np.fromfile(work/item['partFile'], dtype='u1').astype('i4')
            assert len(parts) == len(p)
            m.attributes.new('造形部位', 'INT', 'POINT').data.foreach_set('value', parts)
        if 'lightFile' in item:
            for label, kind, key, values in hall_light(item):
                m.attributes.new(label,kind,'POINT').data.foreach_set(key, values.ravel())
        # Keep the connected rings' custom web normals across UV seams.
        if cut_gems:
            banner_tools['cuts'](m,norm,faces,flat)
        else:
            m.normals_split_custom_set_from_vertices(norm.tolist())
    m.update()
    return m


def pool_lining(source):
    """Keep the underwater wall luminous when seen through the glass.
    Only the inner backing of the nine pool rims uses this material.
    Elsewhere, steps, enamel and vertical bands keep the shared palette.
    """
    mat = source.copy()
    mat.name = '光庭 · 池岸青琉璃'
    tree = mat.node_tree
    bsdf = tree.nodes['Principled BSDF']
    glow = bsdf.inputs['Emission Color']
    tree.links.remove(glow.links[0])
    glow.default_value = (.064,.792,1.184,1)
    clear = tree.nodes.new('ShaderNodeBsdfTransparent')
    clear.location = (49,299)
    clear.inputs[0].default_value = (.91,.986,1,1)
    mix = tree.nodes.new('ShaderNodeMixShader')
    mix.location = (351,231)
    mix.inputs[0].default_value = .428
    tree.links.new(bsdf.outputs[0],mix.inputs[1])
    tree.links.new(clear.outputs[0],mix.inputs[2])
    output = tree.nodes['Material Output']
    output.location = (581,234)
    tree.links.new(mix.outputs[0],output.inputs[0])
    return mat


def geometry(nodes, floor):
    layers = {'land': group('16  琉璃地與澄水'), 'court': group('17  寶樹光庭'),
              'railing': group('18  七重欄楯'), 'tree': group('19  七寶行樹與旃檀')}
    layers['under'] = group('23  地下七寶金幢')
    layers['villa'] = group('24  七寶居舍')
    layers['waterGarden'] = group('25  宮苑水庭與七寶池')
    layers['deva'] = group('26  妙華宮殿與諸天童子')
    layers['classic'] = group('29  寶樓、外園寶閣與天樂臺階')
    layers['lecture'] = group('30  東西講堂、法座與珠網')
    layers['pilgrim'] = group('31  十方來覲 · 飛行菩薩')
    layers['canopy'] = group('32  天華寶蓋與六色珠幡')
    layers['assembly'] = group('38  聞法蓮座與樹下三蓮')
    layers['flowerRain'] = group('33  六時天雨寶華')
    layers['maitreya'] = layers['maitreyaSeat'] = group('34  彌勒菩薩、粉晶寶蓮與百寶圓光')
    if info.get('guanyin'):
        layers['guanyin'] = layers['guanyinSeat'] = group('37  宋式觀世音、寶蓮與背光')
    if info['heritage'].get('music'):
        layers['gallery'] = group('36  觀池寶樓與天伎樂')
        for i in range(615,620):
            performer = base[i]
            for layer in list(performer.users_collection):
                layer.objects.unlink(performer)
            layers['gallery'].objects.link(performer)
    masters = group('20  寶樹光庭原型 · 修改網格時開啟', True)
    palette = materials()
    for item in info['objects']:
        name = item['name']
        layer = layers[item['group']]
        mesh = build_mesh(item, palette, floor)
        if item['group'] == 'railing' and name == '金階':
            slot = next(i for i,m in enumerate(mesh.materials) if m['材質編號']==1)
            mesh.materials[slot] = pool_lining(mesh.materials[slot])
        a = transforms(item['loc'])
        if len(a) == 1:
            o = obj(layer, name, mesh)
            o.matrix_world = Matrix(a[0].T)
        else:
            master = obj(masters, '原型 · ' + name, mesh)
            points = data.meshes.new('位置 · ' + name)
            points.from_pydata(a[:, 3, :3].tolist(), [], [])
            a[:, 3, :3] = 0
            points.attributes.new('r401_basis', 'FLOAT4X4', 'POINT').data.foreach_set('value', a.ravel())
            points.update()
            o = obj(layer, name, points)
            mod = o.modifiers.new('編輯定位點', 'NODES')
            mod.node_group = nodes
            mod.properties.inputs.Socket_1.value = master
            mod.properties.inputs.Socket_3.value = False
        o['instances'] = len(a)
        if item['group'] == 'tree' and '旃檀' not in name:
            o['本莖枝條葉華實'] = '、'.join(info['tables'][int((item['loc'][0] + [0])[5]) % 7])
        print('Built', o.name, len(a), len(mesh.polygons), flush=True)

    deep = data.meshes.new('深處 · 碧光')
    deep.from_pydata([(-1500, -1500, 0), (1500, -1500, 0), (1500, 1500, 0), (-1500, 1500, 0)], [], [(0, 1, 2, 3)])
    deep.update()
    deep.materials.append(surface('碧光', .04, .19, .112, .986, .06, 1.41, (.034, .346, .79)))
    shaft_tools['bed'](deep.materials[0],info['shafts']['palette'],effects['texture'])
    obj(layers['under'], '金幢下 · 光明地', deep).location.z = info['deep']

    water = data.meshes.new('澄水')
    h = 24.75 * .5
    water.from_pydata([(-h, -h, 0), (h, -h, 0), (h, h, 0), (-h, h, 0)], [], [(0, 1, 2, 3)])
    water.update()
    mat = surface('八功德水', .0, .027, .134, .134, .914, 1.333, (.089, .676, .964))
    nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
    point = nodes.new('ShaderNodeNewGeometry')
    point.location = (-851, 163)
    waves = nodes.new('ShaderNodeTexNoise')
    waves.location = (-614, 163)
    waves.inputs['Scale'].default_value = 1.39
    waves.inputs['Detail'].default_value = 2
    link(point.outputs['Position'], waves.inputs['Vector'])
    slope = nodes.new('ShaderNodeBump')
    slope.location = (-325, 168)
    slope.inputs['Strength'].default_value = .252
    slope.inputs['Distance'].default_value = .045
    link(waves.outputs['Fac'], slope.inputs['Height'])
    link(slope.outputs[0], nodes.get('Principled BSDF').inputs['Normal'])
    water.materials.append(mat)
    obj(layers['land'], '水庭 · 八功德水', water).location = (248, 64, -.3)
    for i, (x, y, z, r, side) in enumerate(info['basins']):
        m = data.meshes.new(f'盂池澄水 {i+1:02}')
        points = [(r*math.cos(a), r*math.sin(a), 0) for a in np.arange(64)*math.tau/64]
        m.from_pydata(points, [], [tuple(range(len(points)))])
        m.update()
        m.materials.append(mat)
        obj(layers['waterGarden'], m.name, m).location = (x, -z, y)
    # Each water surface follows the actual hole in the translucent plate.
    for i, (x, z, *dims) in enumerate(info['wells'] + info['canals']):
        m = data.meshes.new(f'宮苑澄水 {i+1:02}')
        if len(dims) == 1:
            angles = np.arange(80)*math.tau/80
            points = [(dims[0]*math.cos(a), dims[0]*math.sin(a), 0) for a in angles]
        else:
            w, d = dims
            points = [(-w, -d, 0), (w, -d, 0), (w, d, 0), (-w, d, 0)]
        m.from_pydata(points, [], [tuple(range(len(points)))])
        m.update()
        m.materials.append(mat)
        obj(layers['waterGarden'], m.name, m).location = (x, -z, -.3)


def portrait_lighting():
    # In the six largest halls the eaves cut off the sun. Broad warm bounce
    # from the gold fascia and a narrower cool return from the net.
    lights = group('28  華宮簷下柔光')
    figures = next(item for item in info['objects'] if item['name'].startswith('諸天童子'))
    def soft(label, src, aim, width, energy, colour):
        light = data.lights.new(label, 'AREA')
        light.energy = energy
        light.color = colour
        light.shape, light.size = 'DISK', width
        node = obj(lights, label, light)
        node.location = src
        node.rotation_euler = (Vector(aim)-node.location).to_track_quat('-Z', 'Y').to_euler()
        return node
    for j, (x, y, z, scale, a) in enumerate(figures['loc']):
        if scale < 2:
            continue
        c, s = scale*math.cos(a), scale*math.sin(a)
        def local(u,v,w):
            return (x+c*u+s*w, -z+s*u-c*w, y+scale*v)
        soft('簷下金光 %02d'%j,local(-.463,1.015,.609),local(0,.609,.048),.637*scale,5.11*scale*scale,(1,.841,.689))
        soft('珠網天光 %02d'%j,local(.566,.866,-.011),local(0,.651,0),.398*scale,2.812*scale*scale,(.542,.774,1))
        soft('珠臺映光 %02d'%j,local(.237,.234,.62),local(0,.416,.124),.481*scale,.583*scale*scale,(1,.683,.431))
    site = info['mounting']['site']
    x,z,sz = site['x'],site['z'],site['scale']
    soft('華座映光', (x-22*sz,-z-40*sz,48*sz), (x,-z,13*sz), 36*sz, 17623*sz*sz, (1,.79,.54))
    for key,label in (('maitreya','東堂 · '),('guanyin','西堂 · ')):
        if not info.get(key):
            continue
        x,y,z,scale,a = info[key]['where']
        r = scale / 8.4
        def hall(u,v,w):
            s,c = r*math.sin(a),r*math.cos(a)
            return (x+c*u-s*v, -z+s*u+c*v, y+r*w)
        # Warm and cool returns from the two open bays, oriented in the
        # local frame of each sitter under the eaves.
        soft(label+'簷下金光',hall(-5.42,-6.83,8.64),hall(0,-.42,5.76),4.66*r,663*r*r,(1,.838,.699))
        soft(label+'廊下天光',hall(5.84,-5.26,4.98),hall(0,-.18,3.68),5.53*r,195*r*r,(.579,.812,1))
        soft(label+'寶冠映光',hall(3.46,.78,9.37),hall(0,0,6.41),2.81*r,218*r*r,(1,.721,.451))
        soft(label+'華臺映光',hall(-1.88,-6.83,.84),hall(0,-2.19,-.33),4.63*r,91*r*r,(1,.593,.499))
    for lamp in (item for item in info['objects'] if item['name']=='觀池寶樓 · 七寶懸燈'):
        for i, (x,y,z,s,a) in enumerate(lamp['loc']):
            # The crystal floor should reflect the actual pendant, not
            # the circular fill light under it.
            bounce = soft('觀池寶樓 · 懸燈映光 %d'%(i+1),(x,-z,y-1.02*s),(x,-z,y-4.1*s),
                          2.15*s,(216 if i==0 else 131)*s*s,(1,.685,.336))
            bounce.visible_glossy = False


def broad_reflectors():
    """Omit the light disk on continuous glass and water surfaces.
    The gems, crowns and columns keep their small specular highlights."""
    return [o for o in scene.objects if o.type == 'MESH' and (
        o.name in ('琉璃地', '金幢下 · 光明地', '水庭 · 八功德水', '講堂 · 珠光窗') or
        o.name == '原型 · 講堂 · 珠光窗' or
        o.name.startswith(('宮苑澄水 ', '盂池澄水 ')) or
        o.get('r401_id') in range(32,41))]


def illumination():
    portrait_lighting()
    sun = data.objects['朝光']
    dx, dy, dz = info['sun']
    sun.rotation_euler = Vector((-dx, dz, -dy)).to_track_quat('-Z', 'Y').to_euler()
    sun.data.color = (1, .805, .56)
    sun.data.energy = 5.31
    sun.data.angle = math.radians(4.66)
    sun.visible_camera = False
    gloss = sun.copy()
    gloss.name = '朝光 · 珠寶折光'
    sun.users_collection[0].objects.link(gloss)
    sun.visible_glossy = sun.visible_transmission = False
    gloss.visible_diffuse = gloss.visible_volume_scatter = False
    targets = data.collections.new('不映日輪 · 琉璃與澄水')
    gloss.light_linking.receiver_collection = targets
    for o in broad_reflectors():
        targets.objects.link(o)
    for entry in targets.collection_objects:
        entry.light_linking.link_state = 'EXCLUDE'
    sky = scene.world
    ramp = next(n for n in sky.node_tree.nodes if n.type == 'VALTORGB')
    for stop, col in zip(ramp.color_ramp.elements, [(.538, 1.108, 1.754, 1), (.152, .762, 1.789, 1), (.024, .274, 1.118, 1)]):
        stop.color = col
    sky.node_tree.nodes['Background'].inputs['Strength'].default_value = .731
    for name in ('琉璃地', '金幢下 · 光明地'):
        horizon(data.objects[name].material_slots[0].material, sky)
    lights = group('21  琥珀燈光')
    for i, (x, y, z) in enumerate(info['lamp'] + info['houseLamps']):
        label = f'寶燈 {i+1:02}'
        light = data.lights.new(label, 'POINT')
        light.energy = 115 if i < len(info['lamp']) else 204
        light.color = (1, .558, .238)
        light.shadow_soft_size = .395
        obj(lights, label, light).location = (x, -z, y - .18)
    scene.view_settings.view_transform = 'Khronos PBR Neutral'
    scene.view_settings.look = 'None'
    scene.view_settings.exposure = -.163
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 128
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 10
    scene.cycles.max_bounces = 14
    scene.cycles.sample_clamp_indirect = 7
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = .013
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = 2400, 1500
    scene.render.resolution_percentage = 100


def older_views():
    """Also refit the cameras kept from earlier editions."""
    site = info['mounting']['site']
    x, y, h = site['x'], -site['z'], site['hallX']
    shots = {int(o.name[:2]): o for o in scene.objects if o.type=='CAMERA' and 'view' not in o}
    def look(i, eye, aim, lens):
        c = shots[i]
        c.location = eye
        c.rotation_euler = (Vector(aim)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
        c.data.lens = lens
        c.data.dof.focus_distance = (Vector(aim)-Vector(eye)).length
    look(1,(x,y-162,43),(x,y,40),21.5)
    look(3,(32,-264,281),(4,0,64),19)
    shots[4].name = shots[4].data.name = '04 · 化生初望'
    look(6,(h-49,y,18.2),(h,y,17.1),18)
    look(9,(h-25.2,y+1.4,20.86),(h-16.8,y+5.6,21.28),34)
    fringe = next(o for o in info['objects'] if o['name']=='光明臺 · 華光垂瓔')
    tx, th, tz = fringe['loc'][0][:3]
    label = '08 · 光明臺'
    shots[8] = obj(shots[7].users_collection[0],label,data.cameras.new(label))
    look(8,(tx-23,-tz-47,th+19),(tx,-tz,th+3.8),26)
    for i,key in [(12,'lotus'),(13,'candana'),(14,'fruit'),(15,'net'),(16,'ceiling'),(17,'court')]:
        actual = next(o for o in scene.objects if o.get('view')==key)
        shots[i].location = actual.location
        shots[i].rotation_euler = actual.rotation_euler
    shots[15].data.dof.focus_distance = 9.52


def views():
    gallery = group('22  光庭、行樹與居舍 · 觀景')
    lenses = {'bridge': 16, 'window': 22, 'spire': 20, 'avenue': 22, 'oculus': 15,
              'shaftCrown':18.18, 'goldShaft':16.34, 'beryl':17,
              'shaftPanel':52, 'flowerBanners':16.4, 'flowerWeave':21.6, 'gemWeave':32,
              'songGuanyin':17.77, 'songQuarter':16.42, 'songFace':34.4,
              'songSide':20.5, 'songHand':35.2, 'songLotus':19.42,
              'upper': 16, 'harp': 18, 'alcove': 17, 'vault': 16,
              'gallery': 25, 'gallerySteps': 14, 'ensemble': 10.05,
              'galleryStairs': 16.1, 'galleryLamp': 18, 'balcony': 20,
              'tiara': 41, 'contemplation': 45, 'posture': 16, 'offering': 24,
              'stole': 18, 'underside': 19, 'procession': 25,
              'flowerCanopy': 18, 'heavenlyCrown': 22.25,
              'maitreya': 17.9, 'maitreyaQuarter':15.3, 'maitreyaFace':32.5, 'maitreyaSide':24,
              'maitreyaHands':36.7, 'lotusThrone':20,
              'child': 16, 'childFront': 16, 'face': 16, 'hands': 17, 'mani': 16, 'shrine': 18,
              'panorama': 18.45, 'approach': 13.17, 'thrones': 17,
              'goldWalk': 16.8, 'precinct': 15.9,
              'lotus': 17, 'finial': 16, 'plan': 17, 'ponds': 17}
    focus = {'shaftPanel':13.7, 'crown': 1.97, 'window': 3.76, 'crystal': 1.49, 'harp': 4.355,
             'pearl': 6.65, 'alcove': 4.28}
    for i, v in enumerate(info['views']):
        name = f"{18 + i:02d} · {v['name']}"
        eye = Vector((v['x'], -v['z'], v['y'] + 1.6))
        yaw, pitch = v['yaw'], v['pitch']
        # Keep the entire brow and crown in the 16:10 frame, with the
        # hands or folded knee still central in their own close studies.
        pitch += {'maitreyaFace':.052,'maitreyaSide':.048,'maitreyaQuarter':-.02,
                  'songFace':.036,'songSide':.047,'songQuarter':-.014,
                  'maitreyaHands':.026,'posture':.109,'heavenlyCrown':-.028,
                  'panorama':.061,'approach':-.017,'precinct':.205,
                  'goldWalk':.078,'beryl':-.039,'shaftPanel':.031,'flowerBanners':-.086}.get(v.get('key'),0)
        look = Vector((-math.sin(yaw)*math.cos(pitch), math.cos(yaw)*math.cos(pitch), math.sin(pitch)))
        c = obj(gallery, name, data.cameras.new(name))
        c.location = eye
        c.rotation_euler = look.to_track_quat('-Z', 'Y').to_euler()
        c.data.clip_start, c.data.clip_end = .032, 1700
        c['view'] = v.get('key', 'avenue')
        c.data.lens = lenses.get(c['view'], 18)
        if c['view'] == 'shaftCrown':
            # Retain the web camera axis and all eight points of the crown
            # while keeping the nearby gold avenue out of the bottom corner.
            c.data.shift_x, c.data.shift_y = .029, -.006
        if v.get('focus'):
            focus[c['view']] = v['focus']
        if c['view'] in focus:
            c.data.dof.use_dof = True
            c.data.dof.focus_distance = focus[c['view']]
            c.data.dof.aperture_fstop = 3.1 if c['view'] in {'hands', 'face', 'mani'} else 1.65
            c.data.dof.aperture_blades = 9
        if i == 0:
            scene.camera = c
    older_views()
    for screen in data.screens:
        for a in screen.areas:
            if a.type == 'VIEW_3D':
                v = a.spaces.active
                v.camera = scene.camera
                v.region_3d.view_perspective = 'CAMERA'
                v.region_3d.view_camera_zoom = 0
                v.clip_end = 1700
                v.overlay.show_overlays = False
            if a.type == 'TEXT_EDITOR':
                a.spaces.active.text = data.texts[notes]
    bpy.ops.object.select_all(action='DESELECT')
    target = data.objects['觀樹 · 七寶合成']
    target.select_set(True)
    bpy.context.view_layer.objects.active = target


def verify():
    assert scene.name.endswith('r404') and scene.camera['view'] == 'tree'
    assert set(base) == set(range(684)) - replaced
    assert {n.type for n in scene.world.node_tree.nodes} == {
        'BACKGROUND','OUTPUT_WORLD','TEX_COORD','SEPXYZ','VALTORGB'}
    diffuse,gloss = data.objects['朝光'],data.objects['朝光 · 珠寶折光']
    assert not (diffuse.visible_camera or gloss.visible_camera or diffuse.visible_glossy or gloss.visible_diffuse)
    assert diffuse.data == gloss.data and gloss.visible_glossy and diffuse.visible_diffuse
    targets = gloss.light_linking.receiver_collection
    assert set(targets.objects) == set(broad_reflectors())
    assert data.objects['講堂 · 珠光窗'].name in targets.objects
    assert all(not o.visible_glossy for o in scene.objects if o.name.startswith('觀池寶樓 · 懸燈映光'))
    assert all(entry.light_linking.link_state == 'EXCLUDE' for entry in targets.collection_objects)
    check_mounting()
    shaft_tools['verify'](info['shafts'])
    runpy.run_path(str(root / 'beryl.py'))['verify']()
    light_tools['verify']()
    runpy.run_path(str(root / 'roads.py'))['verify'](info['roads'],info['mounting']['site'])
    assert protected() == (work / 'protected.sha').read_text(), 'Retained scene data changed'
    placements(check=True)
    gallery = {o['view']: o for o in scene.objects if 'view' in o and o.type == 'CAMERA'}
    assert len(gallery) == len(info['views'])
    for v in info['views']:
        camera = gallery[v['key']]
        assert np.allclose(camera.location,(v['x'],-v['z'],v['y']+1.6))
        assert np.isfinite(np.asarray(camera.matrix_world)).all()
    assert len([o for o in scene.objects if o.name.startswith('宮苑澄水 ')]) == len(info['wells']) + len(info['canals'])
    assert len([o for o in scene.objects if o.name.startswith('盂池澄水 ')]) == len(info['basins'])
    assert data.materials['光庭 · 池岸青琉璃'].name in data.objects['原型 · 金階'].data.materials
    assert sum(o['group'] == 'pilgrim' for o in info['objects']) == info['flight']['count'] == 40
    assert data.objects[info['flight']['near']].type == 'MESH'
    assert data.objects[info['flight']['pensive']].type == 'MESH'
    assert data.objects[info['maitreya']['name']].type == 'MESH'
    assert [data.objects[n]['instances'] for n in info['maitreya']['seat']] == [1,16,1]
    if info.get('guanyin'):
        assert data.objects[info['guanyin']['name']].type == 'MESH'
        assert [data.objects[n]['instances'] for n in info['guanyin']['seat']] == [1,18,1]
    assert data.images['寶幔 · 金邊與鏤空'].packed_file
    assert data.images['寶幔 · 珠玉映光'].packed_file
    assert data.images['華蓋 · 天華金脈'].packed_file
    assert data.images['白綾 · 經緯紋'].packed_file
    for name in ['彌陀 · 身光與圓光','二菩薩 · 身光與圓光','華座 · 地面映光',
                 '花臺 · 赤光','華座 · 蓮瓣細脈','覆蓮 · 金緣','壺門 · 金鈿',
                 '黃金為道 · 距離與走向','黃金為道 · 雙縷八瓣紋']:
        assert data.images[name].packed_file
    gauze = info['hangings']
    assert tuple(data.images['寶幔 · 金邊與鏤空'].size)==(sum(gauze['widths']),gauze['height'])
    assert gauze['gems']==2752 and len(gauze['clasps'])==4
    for i in range(1,7):
        panel=data.objects['寶縵 · 六色流光 '+str(i)]
        chain=data.objects['垂幡 · 蓮紋金縷瓔珞 '+str(i)]
        assert panel.matrix_world==chain.matrix_world
        first=next(f for f in chain.data.polygons if f.material_index==1)
        assert all(chain.data.corner_normals[k].vector.dot(first.normal)>.986 for k in first.loop_indices)
        assert len(panel.data.polygons)==20416 and len(chain.data.polygons)==334624
        assert set(m['材質編號'] for m in chain.data.materials)=={0,gauze['base'],gauze['base']+1}
    assert data.objects['樹下三蓮與聽眾 · 金色蓮房']['instances']==90
    assert data.objects['說法蓮座 · 仰覆金蓮']['instances']==6
    assert len([o for o in info['objects'] if o['group'] == 'flowerRain']) == 18
    assert not data.libraries and not bpy.utils.blend_paths(absolute=True)
    assert sum(1 for img in data.images if img.name.startswith('盤金刺繡') and img.packed_file)==4
    assert data.texts[notes].as_string() == (root / 'README.md').read_text()
    assert not any('草' in o.name or '425  華毯' in o.name or '四色千瓣與蓮實' in o.name
                   for o in [*data.objects, *data.meshes])
    checked = set()
    graph = bpy.context.evaluated_depsgraph_get()
    for item in info['objects']:
        o = data.objects[item['name']].evaluated_get(graph)
        a = transforms(item['loc'])
        if len(a) == 1:
            assert np.allclose(np.asarray(o.matrix_world).T, a[0], atol=1e-5), o.name
            m = o.data
        else:
            assert not list(o.modifiers[0].node_warnings)
            geo = o.evaluated_geometry()
            cloud = geo.instances_pointcloud()
            matrices = readbuf(cloud.attributes['instance_transform'].data, 'value', 16)
            assert np.allclose(matrices, a.ravel(), atol=1e-5), o.name
            references = geo.instance_references()
            m = references[0].mesh
        p, norm, uv, colors, weights, kind, faces = decode(item)
        assert np.allclose(readbuf(m.vertices, 'co', 3), p.ravel())
        assert np.array_equal(readbuf(m.loops, 'vertex_index', 1, 'i4'), faces.ravel())
        if 'lightFile' in item:
            for label, attribute, key, values in hall_light(item):
                assert np.array_equal(readbuf(m.attributes[label].data,key,values.size//item['n']),values.ravel())
        if item.get('stem'):
            from mathutils.bvhtree import BVHTree
            stem = item['stem']
            v, t = stem['vertices'], stem['triangles']
            assert stem['joins'] == 108 and t == 2*v-4
            fields = surface_fields(item)
            for j, key in enumerate(OPTICS):
                assert np.allclose(readbuf(m.attributes[key].data, 'value', 1)[:v], fields[:, j])
            if v not in checked:
                bvh = BVHTree.FromPolygons(p[:v].tolist(), faces[:t].tolist(), all_triangles=True)
                assert not bvh.overlap(bvh), 'Folded branch in ' + item['name']
                checked.add(v)
        if colors is not None:
            c = readbuf(m.color_attributes['jewel'].data, 'color', 4).reshape(-1, 4)
            assert np.allclose(c[:, :3], colors) and len(m.uv_layers) == 1
            slot = readbuf(m.polygons, 'material_index', 1, 'i4')
            # An evaluated instancer can append an unused empty slot.
            # Assigning it to an actual face would fail this comparison.
            keys = np.array([mat['材質編號'] if mat else -1 for mat in m.materials])
            assert np.array_equal(keys[slot], kind[faces[:,0]]), item['name']
            assert np.allclose(readbuf(m.uv_layers[0].uv, 'vector', 2), uv[faces.ravel()].ravel())
    print('r404 verified', len(info['objects']), 'web meshes,', len(base), 'retained objects, no grass.', protected())


if '--check' in sys.argv:
    verify()
else:
    assert len(base) == 684 and scene.name.endswith('r403')
    scene.name = '極樂世界 · 寶樹光庭 r404'
    mount_stands()
    placements()
    effects = runpy.run_path(str(root / 'radiance.py'))
    effects['install'](base,surface)
    bpy.context.view_layer.update()
    (work / 'protected.sha').write_text(protected())
    nodes = base[265].modifiers[0].node_group
    floor = runpy.run_path(str(root / 'beryl.py'))['beryl'](surface,effects['texture'],light_tools['install'],
        info['shafts']['palette'],info['hangings']['time'])
    runpy.run_path(str(root / 'roads.py'))['install'](floor,info['roads'],effects['texture'],effects['smooth'])
    clean()
    geometry(nodes, floor)
    illumination()
    data.texts.new(notes).write((root / 'README.md').read_text())
    views()
    bpy.context.view_layer.update()
    verify()
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(work / filename), compress=True)
