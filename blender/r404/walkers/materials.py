"""Editable Cycles materials. All inputs come from the figure or shader nodes."""

import bpy
from math import pi

KINDS = {
    0: '鎏金', 6: '真珠', 13: '暖玉肌膚', 14: '髮絲', 15: '胭脂與指甲',
    16: '織綾', 17: '盤金繡', 20: '眉黛與睫毛', 21: '琉璃珠玉', 23: '慈眼',
    106: '重瓣蓮華與花梗', 116: '天衣 · 雙波織金', 121: '蓮房金實',
}


class Nodes:
    def __init__(self, data):
        self.tree = data.node_tree
        self.tree.nodes.clear()

    def node(self, kind, x, y, name=None):
        n = self.tree.nodes.new('ShaderNode' + kind)
        n.location = (x, y)
        if name:
            n.label = n.name = name
        return n

    def connect(self, value, socket):
        if isinstance(value, bpy.types.NodeSocket):
            self.tree.links.new(value, socket)
        else:
            socket.default_value = value

    def math(self, op, a, b, x, y, name=''):
        n = self.node('Math', x, y, name)
        n.operation = op
        self.connect(a, n.inputs[0])
        if b is not None:
            self.connect(b, n.inputs[1])
        return n.outputs[0]

    def ramp(self, value, colors, x, y, name):
        n = self.node('ValToRGB', x, y, name)
        ramp = n.color_ramp
        ramp.interpolation = 'EASE'
        for i, (pos, color) in enumerate(colors):
            element = ramp.elements[i] if i < 2 else ramp.elements.new(pos)
            element.position = pos
            element.color = (*color, 1.)
        self.connect(value, n.inputs[0])
        return n.outputs['Color']

    def mix(self, a, b, fac, x, y, name):
        n = self.node('MixRGB', x, y, name)
        self.connect(fac, n.inputs[0])
        self.connect(a, n.inputs[1])
        self.connect(b, n.inputs[2])
        return n.outputs['Color']


def selvedge(g, uv):
    # Follow the two sine waves traced by devalight along either selvedge.
    axes = g.node('SeparateXYZ', -3030, 1060)
    g.connect(uv.outputs[0], axes.inputs[0])
    d = g.math('SUBTRACT', axes.outputs[0], .5, -2780, 1300)
    water = g.math('ABSOLUTE', d, None, -2560, 1300, '絹幅')
    y = g.math('MULTIPLY', axes.outputs[1], 2*pi, -2790, 890)
    small = g.math('MULTIPLY', y, 6., -2580, 850)
    twist = g.math('SINE', small, None, -2370, 850)
    long = g.math('MULTIPLY', y, 13., -2580, 1090)
    a = g.math('ADD', long, twist, -2140, 1030)
    b = g.math('MULTIPLY', y, 26., -2150, 710)
    first = g.math('SINE', a, None, -1920, 1020, '主波')
    second = g.math('COSINE', b, None, -1920, 710, '副波')
    def strip(wave, size, offset, line):
        v = g.math('MULTIPLY', wave, size, -1710, line)
        v = g.math('ADD', v, offset, -1500, line)
        v = g.math('SUBTRACT', water, v, -1290, line)
        return g.math('ABSOLUTE', v, None, -1080, line)
    band = g.math('MINIMUM', strip(first, .038, .343, 1030),
                  strip(second, .018, .273, 720), -860, 960)
    mask = g.node('MapRange', -640, 920, '盤繡線寬')
    mask.interpolation_type = 'SMOOTHERSTEP'
    g.connect(band, mask.inputs['Value'])
    for key, v in [('From Min', .004), ('From Max', .016), ('To Min', 1), ('To Max', 0)]:
        mask.inputs[key].default_value = v
    return mask.outputs[0]


def threads(g, bsdf, color, kind):
    uv = g.node('UVMap', -1530, -50, '經緯方向')
    uv.uv_map = '經緯'
    if kind == 116:
        amount = selvedge(g, uv)
        metal = g.math('MULTIPLY', amount, .48, -390, 870)
        g.connect(metal, bsdf.inputs['Metallic'])
        alpha = g.math('MULTIPLY', amount, .69, -390, 590)
        color = g.mix(color, (1., .708, .256, 1), alpha, -48, 368, '絲光')
    if kind == 17:
        axes = g.node('SeparateXYZ', -1310, 640)
        g.connect(uv.outputs['UV'], axes.inputs[0])
        x = g.math('MULTIPLY', axes.outputs[0], 24 * pi, -1100, 780, '連紋')
        y = g.math('MULTIPLY', axes.outputs[1], 2 * pi, -1100, 540, '回紋')
        a = g.math('COSINE', x, None, -890, 780)
        b = g.math('COSINE', y, None, -890, 540)
        wave = g.math('ADD', a, b, -680, 620)
        thread = g.math('ABSOLUTE', wave, None, -490, 620)
        amount = g.math('LESS_THAN', thread, .13, -290, 620, '盤金邊')
        metal = g.math('MULTIPLY', amount, .84, -90, 620)
        g.connect(metal, bsdf.inputs['Metallic'])
        color = g.mix(color, (1., .518, .109, 1), amount, -40, 320, '金線')
    hair = kind == 14
    stretch = g.node('VectorMath', -1250, -80, '絲理')
    stretch.operation = 'MULTIPLY'
    g.connect(uv.outputs[0], stretch.inputs[0])
    stretch.inputs[1].default_value = (89, 2.53, 1) if hair else (96, 132, 1)
    noise = g.node('TexNoise', -1000, -80, '微細紋理')
    g.connect(stretch.outputs[0], noise.inputs[0])
    noise.inputs['Scale'].default_value = 1.57
    noise.inputs['Detail'].default_value = 1.3
    bump = g.node('Bump', -685, -110)
    bump.inputs['Strength'].default_value = .317 if hair else .195
    bump.inputs['Distance'].default_value = .000447 if hair else .000169
    g.connect(noise.outputs[0], bump.inputs['Height'])
    g.connect(bump.outputs[0], bsdf.inputs['Normal'])
    return color


def eyes(g, bsdf):
    uv = g.node('UVMap', -1260, 220, '瞳孔投影')
    uv.uv_map = '虹膜'
    radius = g.node('VectorMath', -1020, 220, '虹膜半徑')
    radius.operation = 'LENGTH'
    g.connect(uv.outputs[0], radius.inputs[0])
    r = g.math('MULTIPLY', radius.outputs['Value'], .84, -800, 220)
    iris = g.ramp(r, [
        (0, (.004, .002, .004)), (.412, (.007, .003, .003)),
        (.49, (.092, .028, .008)), (.622, (.125, .039, .009)),
        (.728, (.041, .009, .004)), (.803, (.013, .006, .006)),
        (.893, (.49, .398, .343)),
    ], -590, 370, '垂眸 · 瞳仁與角膜')
    dist = g.node('VectorMath', -980, -170, '前方光窗')
    dist.operation = 'DISTANCE'
    dist.inputs[1].default_value = (-.306, .243, 0)
    g.connect(uv.outputs[0], dist.inputs[0])
    return g.mix(iris, (1, .956, .851, 1), g.math('LESS_THAN', dist.outputs['Value'], .087, -665, -130),
                 -250, 205, '眼中映光')


def material(kind):
    title = KINDS[kind]
    mat = bpy.data.materials.new(title)
    mat.use_nodes = True
    g = Nodes(mat)
    target = g.node('OutputMaterial', 715, 245)
    bsdf = g.node('BsdfPrincipled', 315, 245, title)
    g.connect(bsdf.outputs['BSDF'], target.inputs['Surface'])
    pigment = g.node('VertexColor', -800 if kind == 17 else -380, 206, '造像原色')
    pigment.layer_name = 'jewel'
    color = pigment.outputs['Color']
    if kind in (13, 14, 16, 17, 21, 106, 116):
        pigment.location.x = -894
        tint = g.node('HueSaturation', -578, 274, '絲色')
        g.connect(color, tint.inputs['Color'])
        tint.inputs['Saturation'].default_value = (1.07 if kind == 13 else 1.19 if kind in (106, 116, 16) else 1.051)
        color = tint.outputs['Color']
    rough, metal, sheen, coat, through, glow = .42, 0, 0, 0, 0, .028
    spec = .369
    if kind == 0:
        rough, metal, coat, glow = .222, .926, .119, .058
    elif kind == 6:
        rough, metal, coat, glow = .241, .047, .273, .046
        bsdf.inputs['Thin Film IOR'].default_value = 1.236
        bsdf.inputs['Thin Film Thickness'].default_value = 301
    elif kind == 13:
        rough, spec, glow = .468, .321, .032
        bsdf.inputs['Subsurface Weight'].default_value = .135
        bsdf.inputs['Subsurface Radius'].default_value = (1, .498, .293)
        bsdf.inputs['Subsurface Scale'].default_value = .0032
    elif kind == 14:
        rough, sheen, coat, glow = .348, .092, .027, .018
    elif kind == 15:
        rough, coat = .359, .098
    elif kind in (16, 17, 116):
        rough, sheen = (.427, .198) if kind != 17 else (.31, .154)
    elif kind == 20:
        rough, spec, glow = .529, .173, .008
    elif kind in (21, 121):
        rough, through, coat, glow = .112, .262, .296, .145
    elif kind == 23:
        color = eyes(g, bsdf)
        rough, coat, glow = .219, .141, .091
    elif kind == 106:
        rough, sheen, coat, glow = .323, .193, .109, .085
        bsdf.inputs['Subsurface Weight'].default_value = .104
        bsdf.inputs['Subsurface Scale'].default_value = .00087
    if kind in (14, 16, 17, 116):
        color = threads(g, bsdf, color, kind)
    for key, value in [
        ('Roughness', rough), ('Sheen Weight', sheen), ('Coat Weight', coat), ('Coat Roughness', .146),
        ('IOR', 1.565 if through else 1.457), ('Transmission Weight', through), ('Specular IOR Level', spec),
        ('Emission Strength', glow), ('Base Color', color), ('Emission Color', color),
    ]:
        g.connect(value, bsdf.inputs[key])
    if kind not in (17, 116):
        g.connect(metal, bsdf.inputs['Metallic'])
    return mat


def sky(blue, proof):
    # Window coordinates affect the backdrop alone. Diffuse and glossy rays
    # see the same ambient light from either side of the sculpture.
    world = bpy.data.worlds.new('四向 · 絹底' if proof else '近觀 · 絹底')
    world.use_nodes = True
    g = Nodes(world)
    output = g.node('OutputWorld', 545, 215)
    coord = g.node('TexCoord', -1490, -80)
    window = g.node('SeparateXYZ', -1260, -120)
    g.connect(coord.outputs['Window'], window.inputs[0])
    palette = [(0, (.052, .067, .099)), (.29, (.154, .203, .241)),
               (.58, (.132, .183, .219)), (1, (.041, .068, .111))] if blue else [
        (0, (.052, .070, .079)), (.29, (.152, .213, .217)),
        (.58, (.128, .194, .218)), (1, (.033, .069, .101))]
    paper = g.ramp(window.outputs[1], palette, -1010, -119, '青黛漸層')
    visible = g.node('Background', -408, -152, '襯色')
    g.connect(paper, visible.inputs[0])
    visible.inputs[1].default_value = .627
    ambient = g.node('Background', -406, 95, '環境反射')
    ambient.inputs[0].default_value = (.798, .879, 1, 1)
    ambient.inputs[1].default_value = .112
    light_path = g.node('LightPath', -456, 537)
    mix = g.node('MixShader', 187, 201)
    g.connect(light_path.outputs['Is Camera Ray'], mix.inputs[0])
    g.connect(ambient.outputs[0], mix.inputs[1])
    g.connect(visible.outputs[0], mix.inputs[2])
    g.connect(mix.outputs[0], output.inputs['Surface'])
    return world
