"""Author or validate the two independent, editable Cycles studies."""

import sys
from pathlib import Path
import math
import hashlib
import json
import argparse
import bpy
import numpy as np
from mathutils import Vector

BASE = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE))
sys.dont_write_bytecode = True
import materials

assert bpy.app.background
parser = argparse.ArgumentParser()
parser.add_argument('folder', type=Path)
parser.add_argument('key', choices=['padma', 'padmablue'])
parser.add_argument('--check', action='store_true')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
folder = args.folder.resolve()
meta = next(m for m in json.loads((folder/'models.json').read_text()) if m['key'] == args.key)
blue = meta['blue']
title = '白衣觀音' if blue else '紅衣觀音'
filename = 'Pureland-r404-' + args.key + '.blend'
notes = '經行 · 使用說明'
data = bpy.data
parts = {
    1: '頭頰與頸身', 2: '眉眼、唇與白毫', 3: '耳垂與珠飾', 4: '髻與鬢髮', 41: '寶冠與髮飾',
    5: '前臂', 6: '上衣與披肩', 7: '裳襬與垂帶', 8: '雙袖與腰間寶帶', 10: '瓔珞',
    11: '天衣與披帛', 12: '抬手', 121: '抬手金釧', 122: '持花手', 123: '持花金釧',
    13: '含苞蓮華' if blue else '盛開蓮華', 24: '右足', 25: '左足',
}
views = {
    'front': ('正面', 0.), 'quarter': ('四分之三面', 35.), 'profile': ('側面', 90.),
    'rear': ('背面', 180.), 'other': ('反側', -90.),
}
N = meta['n']
raw = (folder/(args.key+'.mesh')).read_bytes()
assert hashlib.sha256(raw).hexdigest() == meta['digest']
pos = 0


def field(width, kind='<f4', n=N):
    global pos
    a = np.frombuffer(raw, dtype=kind, count=width*n, offset=pos)
    pos += a.nbytes
    return a.reshape(n, width) if width > 1 else a


def frame(a):
    return np.ascontiguousarray(a[:, [0, 2, 1]] * np.array([1, -1, 1], dtype='f4'))


xyz, normals = frame(field(3)), frame(field(3))
rgb = np.column_stack([field(3), np.ones(N, dtype='f4')])
uv, flex = field(2), field(1)
kind = field(1).astype('i4')
organ = field(1).astype('i4')
iris = field(2)
light = field(4, 'u1').astype('f4') / 255
faces = field(3, '<i4', meta['faces'])
assert pos == len(raw)
r, b = (light[:, :2]**2 * 2.953).T
attributes = {
    '原始頂點': ('INT', np.arange(N, dtype='i4')),
    '造形部位': ('INT', organ), '表面編號': ('INT', kind),
    '原始法線': ('FLOAT_VECTOR', normals), 'flex': ('FLOAT', flex),
    '間接光': ('FLOAT_VECTOR', np.column_stack([r, r*.483 + b*.517, b])),
    '窗光可見度': ('FLOAT', light[:, 2]), '環境可見度': ('FLOAT', light[:, 3]),
}
ids = organ.copy()
ids[(organ == 4) & (kind != 14)] = 41
ra = (organ == 12) & (xyz[:, 0] > -.029)
ids[ra] = 122
ids[(organ == 12) & ~ra & (kind == 0)] = 121
ids[ra & (kind == 0)] = 123
surface = kind.copy()
surface[(organ == 11) & (kind == 16)] = 116
surface[(organ == 13) & (kind == 6)] = 106
surface[(organ == 13) & (kind == 21)] = 121
assert set(ids) == set(parts)
assert np.all(ids[faces] == ids[faces[:, :1]])
assert np.all(surface[faces] == surface[faces[:, :1]])
assert np.all(np.isfinite(xyz)) and np.all(np.isfinite(normals))


def read(values, key, width, dtype='f4'):
    buf = np.empty(len(values) * width, dtype=dtype)
    values.foreach_get(key, buf)
    return buf if width == 1 else buf.reshape(-1, width)


def collection(parent, name):
    c = data.collections.new(name)
    parent.children.link(c)
    return c


def place(c, name, obj=None):
    o = data.objects.new(name, obj)
    c.objects.link(o)
    return o


def part_name(i):
    return '%02d · %s' % (i, parts[i])


def arrays(i):
    mask = ids == i
    f = faces[mask[faces[:, 0]]]
    ix = np.cumsum(mask, dtype='i4') - 1
    return mask, f, ix[f]


def sheet_color(mask):
    # Darken the artist's narrow eye aperture in the solid editing mode.
    # The source colours and the actual UV-based Cycles iris remain separate.
    color = rgb[mask].copy()
    eye = kind[mask] == 23
    if np.any(eye):
        radius = np.linalg.norm(iris[mask][eye], axis=1)
        u = np.clip((radius - .931) * 8.21, 0, 1)[:, None]
        color[eye, :3] = (.026, .011, .008) + u * (.515, .451, .378)
    return color


def figure(scene):
    model = collection(scene.collection, '01  ' + title + ' · 立像')
    root = place(model, title)
    root.empty_display_type = 'CIRCLE'
    root.empty_display_size = .122
    root.scale = (2, 2, 2)
    root['幾何來源'] = 'padmaModel404 · L0'
    root['校對尺寸'] = '立像約二公尺，局部網格保留遊戲原尺寸'
    head = collection(model, '01  容貌、髮髻與寶冠')
    cloth = collection(model, '02  衣裳、披帛與瓔珞')
    hands = collection(model, '03  腕釧、手印與蓮華')
    feet = collection(model, '04  足部')
    mats = {int(k): materials.material(int(k)) for k in np.unique(surface)}
    for i in parts:
        target = head if i in (1, 2, 3, 4, 41) else cloth if i in (6, 7, 8, 10, 11) else feet if i in (24, 25) else hands
        name = part_name(i)
        mask, f, indices = arrays(i)
        geom = data.meshes.new(name)
        geom.vertices.add(int(mask.sum()))
        geom.vertices.foreach_set('co', xyz[mask].ravel())
        geom.loops.add(indices.size)
        geom.loops.foreach_set('vertex_index', indices.ravel())
        geom.polygons.add(len(f))
        geom.polygons.foreach_set('loop_start', np.arange(0, indices.size, 3, dtype='i4'))
        geom.update(calc_edges=True)
        slots, local = np.unique(surface[f[:, 0]], return_inverse=True)
        for k in slots:
            geom.materials.append(mats[k])
        geom.polygons.foreach_set('material_index', local.astype('i4'))
        # Facets retain hard edges on the gem cuts. Every other surface
        # uses the original per-vertex normals, including cylindrical seams.
        geom.polygons.foreach_set('use_smooth', kind[f[:, 0]] != 21)
        for attr, (t, values) in attributes.items():
            field_data = geom.attributes.new(attr, type=t, domain='POINT')
            field_data.data.foreach_set('vector' if values.ndim > 1 else 'value', values[mask].ravel())
        colors = geom.color_attributes
        colors.new(name='jewel', type='FLOAT_COLOR', domain='POINT').data.foreach_set('color', rgb[mask].ravel())
        if i == 2:
            colors.new(name='視窗色', type='FLOAT_COLOR', domain='POINT').data.foreach_set('color', sheet_color(mask).ravel())
            colors.active_color_index = 1
            geom.uv_layers.new(name='虹膜').uv.foreach_set('vector', iris[f].ravel())
        geom.uv_layers.new(name='經緯').uv.foreach_set('vector', uv[f].ravel())
        geom.uv_layers.active_index = len(geom.uv_layers) - 1
        geom.uv_layers['經緯'].active_render = True
        geom.normals_split_custom_set_from_vertices(normals[mask].tolist())
        geom.update()
        obj = place(target, name, geom)
        obj.parent = root
        obj['part'] = int(organ[mask][0])
        obj['section'] = i
    return model, root


def camera(c, number, key, label, pos, target, scale, lens=None):
    name = '%02d · %s' % (number, label)
    cam = place(c, name, data.cameras.new(name))
    cam['view'] = key
    cam.location = pos
    cam.rotation_euler = (Vector(target) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    cam.data.clip_start = .013
    cam.data.clip_end = 50.
    cam.data.passepartout_alpha = 1
    if lens:
        cam.data.lens = lens
        cam.data.dof.use_dof = True
        cam.data.dof.focus_distance = (Vector(target)-Vector(pos)).length
        cam.data.dof.aperture_fstop = 10
        cam.data.dof.aperture_blades = 9
    else:
        cam.data.type = 'ORTHO'
        cam.data.ortho_scale = scale
    return cam


def studio(scene, proof):
    lights = collection(scene.collection, '06  四向展燈' if proof else '06  柔光與輪廓燈')
    cameras = collection(scene.collection, '05  對照鏡頭' if proof else '05  觀像鏡頭')
    if proof:
        scene.camera = camera(cameras, 10, 'elevations', '四向對照', (0, -7, 1.0), (0, 0, 1.0), 4.16)
        lamps = [
            ('前方柔光', (-3.7, -4.23, 4.45), 2.94, 614, (1, .841, .681)),
            ('天光', (4.41, -3.38, 2.41), 3.3, 147, (.68, .837, 1)),
            ('背面輪廓', (-2.21, 1.54, 3.13), 1.73, 174, (.681, .839, 1)),
            ('冠上暖光', (2.68, 1.28, 3.11), 1.8, 203, (1, .702, .452)),
            ('衣裳反光', (.2, -3.46, .31), 3.26, 32, (1, .755, .62)),
        ]
    else:
        scene.camera = camera(cameras, 1, 'portrait', '經行立像', (1.44, -4.94, 1.12),
                              (0, -.067, 1.), 0, 81)
        for n, (key, (name, angle)) in enumerate(views.items(), 2):
            a = math.radians(angle)
            camera(cameras, n, key, name, (5*math.sin(a), -5*math.cos(a), 1.), (0, 0, 1.), 2.161)
        camera(cameras, 7, 'face', '眉眼與寶冠', (.319, -1.56, 1.726), (0, -.118, 1.764), 0, 89)
        camera(cameras, 8, 'mudra', '指節與腕釧', (-.21, -1.307, 1.317), (0, -.285, 1.216), 0, 52)
        camera(cameras, 9, 'lotus', '持蓮近觀', (.483, -1.096, 1.285), (.112, -.281, 1.162), 0, 64)
        lamps = [
            ('慈顏柔光', (-2.25, -2.01, 3.06), 1.173, 157, (1, .836, .678)),
            ('天光', (2.57, -2.84, 1.92), 2.45, 48, (.657, .815, 1)),
            ('背面柔光', (1.53, 2.17, 3.03), 1.75, 127, (1, .731, .516)),
            ('衣紋輪廓', (-2.22, 1.86, 1.87), 1.58, 58, (.675, .844, 1)),
            ('掌心映光', (-.12, -1.96, .433), 2.17, 12, (1, .763, .593)),
            ('髮髻頂光', (.453, -.016, 3.37), 1.31, 12, (1, .848, .659)),
        ]
    for name, point, size, energy, tone in lamps:
        a = data.lights.new(name, 'AREA')
        a.color, a.energy, a.shape, a.size = tone, energy, 'DISK', size
        l = place(lights, name, a)
        l.location = point
        l.rotation_euler = (Vector((0, -.04, 1.183))-l.location).to_track_quat('-Z','Y').to_euler()


def set_scene(s, proof):
    s.world = materials.sky(blue, proof)
    s.render.engine = 'CYCLES'
    s.cycles.samples = 64
    s.cycles.max_bounces = 7
    s.cycles.diffuse_bounces = 3
    s.cycles.glossy_bounces = 4
    s.cycles.transmission_bounces = 5
    s.cycles.use_denoising = True
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = .011
    s.cycles.sample_clamp_indirect = 6
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    s.view_settings.exposure = .05
    s.render.resolution_x, s.render.resolution_y = (3520, 1880) if proof else (1536, 2304)
    s.render.resolution_percentage = 100
    s.render.use_stamp_filename = False
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGB'
    s.render.filepath = '//Pureland-r404-' + args.key + ('-elevations.png' if proof else '-portrait.png')
    s['source_hash'] = meta['digest']
    s['view_set'] = 'sheet' if proof else 'study'
    studio(s, proof)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    main = bpy.context.scene
    main.name = title + ' · 經行 r404'
    model, root = figure(main)
    set_scene(main, False)
    proof = data.scenes.new(title + ' · 四向對照 r404')
    instances = collection(proof.collection, '01  四向 · 共用立像')
    for n, (key, (name, angle)) in enumerate(list(views.items())[:4]):
        o = place(instances, '%02d  %s' % (n+1, name))
        o.instance_type = 'COLLECTION'
        o.instance_collection = model
        o.location = ((n - 1.5) * 1.025, 0, 0)
        o.rotation_euler.z = math.radians(-angle)
        o['orientation'] = key
    set_scene(proof, True)
    data.texts.new(notes).write((BASE/'README.md').read_text())
    main.view_layers[0].update()
    proof.view_layers[0].update()
    for screen in data.screens:
        for area in screen.areas:
            # The default Shading workspace remembers the machine's home path.
            for space in area.spaces:
                if space.type == 'FILE_BROWSER' and space.params:
                    # FileSelectParams' fixed-length field retains bytes after NUL.
                    space.params.directory = b'/' * 1023
                    space.params.directory = b'//'
            if area.type == 'VIEW_3D':
                v = area.spaces.active
                v.camera = main.camera
                v.clip_start, v.clip_end = .003, 80
                v.region_3d.view_location = (0, 0, 1)
                v.region_3d.view_distance = 5
                v.region_3d.view_perspective = 'CAMERA'
                v.region_3d.view_camera_zoom = -15
                v.shading.type = 'SOLID'
                v.shading.color_type = 'VERTEX'
                v.shading.show_cavity = True
                v.shading.cavity_type = 'WORLD'
                v.overlay.show_overlays = False
            if area.type == 'TEXT_EDITOR':
                area.spaces.active.text = data.texts[notes]
    root.select_set(True)
    bpy.context.view_layer.objects.active = root
    data.orphans_purge(do_recursive=True)


def verify():
    main = bpy.context.scene
    proof = next(s for s in data.scenes if s['view_set'] == 'sheet')
    proof.view_layers[0].update()
    main.view_layers[0].update()
    assert len(data.scenes) == 2 and main['view_set'] == 'study'
    assert main.camera['view'] == 'portrait' and proof.camera['view'] == 'elevations'
    assert len(data.meshes) == len(parts) and len(data.cameras) == 10 and len(data.lights) == 11
    assert set(o['view'] for o in main.objects if o.type == 'CAMERA') == set(views) | {'face','lotus','portrait','mudra'}
    for screen in data.screens:
        for area in screen.areas:
            for space in area.spaces:
                if space.type == 'FILE_BROWSER' and space.params:
                    assert space.params.directory == b'//', space.params.directory
    assert not any(s.render.use_stamp_filename for s in data.scenes)
    assert not data.libraries and not bpy.utils.blend_paths(absolute=True)
    assert data.texts[notes].as_string() == (BASE/'README.md').read_text()
    assert main['source_hash'] == meta['digest'] == proof['source_hash']
    root = data.objects[title]
    assert np.allclose(root.scale[:], (2,2,2))
    digest = hashlib.sha256()
    for i in parts:
        o = data.objects[part_name(i)]
        m = o.data
        mask, f, indices = arrays(i)
        assert o.parent == root and o['part'] == int(organ[mask][0]) and m.has_custom_normals
        assert np.array_equal(read(m.vertices,'co',3), xyz[mask])
        assert np.array_equal(read(m.loops,'vertex_index',1,'i4'), indices.ravel())
        assert np.array_equal(read(m.color_attributes['jewel'].data,'color',4),rgb[mask])
        assert np.array_equal(read(m.uv_layers['經緯'].uv,'vector',2),uv[f].reshape(-1,2))
        if i == 2:
            assert np.array_equal(read(m.uv_layers['虹膜'].uv,'vector',2),iris[f].reshape(-1,2))
        for key,(type_name,array) in attributes.items():
            vtype, width = ('vector',3) if array.ndim > 1 else ('value',1)
            assert np.array_equal(read(m.attributes[key].data,vtype,width,array.dtype),array[mask]), key
        slots = np.unique(surface[f[:, 0]])
        assert [m.name for m in m.materials] == [materials.KINDS[k] for k in slots]
        assert np.array_equal(slots[read(m.polygons,'material_index',1,'i4')],surface[f[:, 0]])
        cn = read(m.corner_normals,'vector',3)
        assert np.isfinite(cn).all()
        digest.update(cn.tobytes())
    # Camera-local NDC extents of the whole figure or the named detail.
    for cam in (o for o in main.objects if o.type == 'CAMERA'):
        key = cam['view']
        if key == 'face':
            # The locks extend below the portrait crop, past the shoulders.
            points = xyz[(organ == 2) | ((organ == 4) & (xyz[:, 2] > .804))]
        else:
            wanted = {'mudra': (12, 13), 'lotus': (13,)}.get(key)
            points = xyz[np.isin(organ, wanted)] if wanted else xyz
        transform = np.asarray(cam.matrix_world.inverted() @ root.matrix_world)
        co = points @ transform[:3, :3].T + transform[:3, 3]
        frame_box = np.max(np.abs(cam.data.view_frame(scene=main)), axis=0)
        if cam.data.type == 'PERSP':
            co[:, :2] *= frame_box[2] / -co[:, 2:3]
        extent = np.max(np.abs(co[:, :2]), axis=0) / frame_box[:2]
        assert np.all(extent < .997), (key, extent)
        assert np.all((-co[:, 2] > cam.data.clip_start) & (-co[:, 2] < cam.data.clip_end))
    # Check the four instances against the real plate frame, not just origins.
    wf = proof.camera.data.view_frame(scene=proof)
    w = max(abs(p.x) for p in wf)
    h = max(abs(p.y) for p in wf)
    edge = -w
    instances = sorted((o for o in proof.objects if o.instance_collection), key=lambda o:o.location.x)
    assert len(instances) == 4
    for obj in instances:
        assert obj.instance_collection == instances[0].instance_collection
        transform = np.asarray(proof.camera.matrix_world.inverted() @ obj.matrix_world @ root.matrix_world)
        co = xyz @ transform[:3, :3].T + transform[:3, 3]
        assert np.min(co[:, 0]) > edge + .022 and np.max(np.abs(co[:, 1])) < h - .025, (edge, co.min(axis=0), co.max(axis=0), w, h)
        edge = np.max(co[:, 0])
    assert edge < w - .022
    assert sum(len(m.vertices) for m in data.meshes) == N
    assert sum(len(m.polygons) for m in data.meshes) == meta['faces']
    print('Verified', title, N, 'vertices', meta['faces'], 'triangles', len(parts), 'editable meshes, 10 cameras', flush=True)
    return digest.hexdigest()


if not args.check:
    build()
    bpy.context.scene['normal_hash'] = verify()
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/filename), compress=True, relative_remap=False)
else:
    assert bpy.context.scene['normal_hash'] == verify()
    print('Reopened', filename, 'with all custom normals and attributes intact.', flush=True)
