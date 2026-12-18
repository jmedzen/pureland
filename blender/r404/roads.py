"""Reconstruct the inlaid gold avenues in the glass, without an opaque mesh."""
import bpy
import numpy as np

# Store a local signed distance, not a raster of the fine gold tracery.
# Bilinear filtering then preserves the two 36 mm cords on each long edge.
SIZE, EXTENT = 4096, 1536.
ORIGIN, RANGE = .64, 2.


def distances(x, z, site):
    x, z = np.broadcast_arrays(x, z)
    block = np.zeros_like(x, dtype=bool)
    for cx, cz in site['blocks']:
        block |= (abs(x-cx) < 48) & (abs(z-cz) < 48)
    def edge(axis):
        centre = np.round(axis / 48)
        width = np.where(centre % 2, 3.2, np.where(block, -7., 1.4))
        return width - abs(axis - centre*48)
    a, b = edge(x), edge(z)
    garden = (x > 231.4) & (x < 264.42) & (z > -248.) & (z < 144.)
    a = np.where(garden, 3.2-abs(x-248.), a)
    # Only the two 6.4 m aisles continue beyond the 9.6 m transverse road.
    front = site['front']
    b = np.where(z < front+24, site['half']-abs(z-front), b)
    a = np.where(z < front, site['branch']-abs(abs(x)-site['axis']), a)
    distance, direction = np.maximum(a,b), a>b
    border = np.maximum(abs(x-248.)-26.6, abs(z+64.)-27.87)
    rim = (border<0) & (border>-.83)
    distance = np.where(border<0, np.minimum(border,distance), distance)
    distance = np.where(rim, .342-abs(border+.399), distance)
    direction = np.where(rim,abs(x-248.)>abs(z+64.),direction)
    # Preserve the three different thresholds, including the portico.
    for cx, cz, cosine, sine, scale, kind in site['homes']:
        half = (20.8,17.,15.4)[kind]*scale
        if cz+half < z.min() or cz-half > z.max():
            continue
        inside = (abs(x-cx)<half) & (abs(z-cz)<half)
        dx, dz = (x[inside]-cx)/scale, (z[inside]-cz)/scale
        u, v = dx*cosine - dz*sine, dx*sine + dz*cosine
        if kind == 0:
            steps = np.maximum(abs(u)-9.647, abs(v-12.271)-6.193)
            band = np.minimum(np.hypot(u,v)-13.364, steps)
        elif kind == 1:
            band = np.maximum(abs(u)-14.537, abs(v)-9.789)
        else:
            band = np.hypot(u,v)-13.228
        distance[inside] = np.minimum(distance[inside],band-.46)
    return distance,direction


def avenues(site):
    # World coordinates, in strips to bound the working set when generating
    # the packed map. The nearest encoded step is just under 8 millimetres.
    grid = ((np.arange(SIZE,dtype='f4')+.5)/SIZE-.5)*EXTENT
    field = np.empty((SIZE,SIZE,4),dtype='f4')
    for i in range(0,SIZE,96):
        buf = field[i:i+96]
        d, along = distances(grid[None,:], grid[i:i+96,None], site)
        buf[:,:,0] = np.clip((d+ORIGIN)/RANGE,.004,.996)
        buf[:,:,1] = along
        buf[:,:,2] = 0
        buf[:,:,3] = 1
    image = bpy.data.images.new('黃金為道 · 距離與走向',width=SIZE,height=SIZE,alpha=False)
    image.colorspace_settings.name = 'Non-Color'
    image.pixels.foreach_set(field.ravel())
    image.update()
    image.pack()
    return image


def verify(site, mounting):
    """Check the actual packed map at boundaries and sanctuary sockets."""
    image = bpy.data.images['黃金為道 · 距離與走向']
    assert image.packed_file and tuple(image.size) == (SIZE,SIZE)
    field = np.empty(SIZE*SIZE*4,dtype='f4')
    image.pixels.foreach_get(field)
    field = field.reshape(SIZE,SIZE,4)
    def sample(x,z):
        u,v = (x/EXTENT+.5)*SIZE-.5, (z/EXTENT+.5)*SIZE-.5
        i,j = int(u),int(v)
        p,q = u-i,v-j
        return RANGE*np.array([1-q,q])@field[j:j+2,i:i+2,0]@np.array([1-p,p])-ORIGIN
    z, front = mounting['z'], site['front']
    for x in (0.,-mounting['side'],mounting['side'],-mounting['hallX'],mounting['hallX']):
        assert sample(x,z)<0
        assert sample(x,front)>1
        for sign in (-1,1):
            assert abs(sample(x,front+sign*site['half']))<.01
    for x in (-site['axis'],site['axis']):
        assert sample(x,z)>1
        for sign in (-1,1):
            assert abs(sample(x+sign*site['branch'],z))<.01
    for x,sz,*_ in site['homes']:
        assert sample(x,sz)<0


def engraving(texture, smooth):
    # One period of the gold setting, with an eight-lobed flower, sinuous
    # paired stems and the same 1.08 m pitch as the web shader.
    y, x = np.mgrid[:768,:1024].astype('f4')
    d, y = (x+.5)*RANGE/1024-ORIGIN, ((y+.5)/768-.5)*1.08
    x = d-.276
    def stripe(t,width):
        return 1-smooth(.52*width, width+.0025, abs(t))
    flower = np.hypot(x,y)-.105-.04*np.cos(8*np.arctan2(y,x+.00001))
    stems = stripe(abs(x)-.106*np.sin(y*5.82),.008)*(abs(y)>.13)
    inset = stripe(x,.192)
    braid = stripe(np.minimum(abs(d-.107),abs(d-.446)),.018)
    cord = np.maximum(braid,(stems+stripe(flower,.0075))*inset)
    return texture('黃金為道 · 雙縷八瓣紋',np.stack([smooth(-.004,.004,d),inset,cord],axis=-1))


def install(mat, site, texture, smooth):
    nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
    def node(kind, xy):
        n = nodes.new('ShaderNode'+kind)
        n.location = xy
        return n
    geometry = node('NewGeometry',(-2281,-426))
    pos = geometry.outputs['Position']
    transform = node('VectorMath',(-2066,-414))
    transform.operation = 'MULTIPLY_ADD'
    transform.inputs[1].default_value = (1/EXTENT,-1/EXTENT,0)
    transform.inputs[2].default_value = (.5,.5,0)
    link(pos,transform.inputs[0])
    plan = node('TexImage',(-1827,-424))
    plan.image, plan.extension = avenues(site), 'EXTEND'
    link(transform.outputs[0],plan.inputs['Vector'])
    distance = node('SeparateColor',(-1514,-391))
    link(plan.outputs[0],distance.inputs[0])
    direction = node('Math',(-1326,-602))
    direction.operation='GREATER_THAN'
    direction.inputs[1].default_value=.5
    link(distance.outputs[1],direction.inputs[0])
    raw=node('SeparateXYZ',(-1922,-843))
    link(pos,raw.inputs[0])
    south=node('Math',(-1634,-934))
    south.operation='MULTIPLY'
    link(raw.outputs['Y'],south.inputs[0])
    south.inputs[1].default_value=-1
    along=node('MixRGB',(-1112,-792))
    link(direction.outputs[0],along.inputs[0])
    link(raw.outputs['X'],along.inputs[1])
    link(south.outputs[0],along.inputs[2])
    # Centre the UV period on zero, with a half-step wrap on both sides.
    period=node('Math',(-904,-778))
    period.operation='MULTIPLY_ADD'
    link(along.outputs[0],period.inputs[0])
    period.inputs[1].default_value=1/1.08
    period.inputs[2].default_value=.5
    uv=node('CombineXYZ',(-691,-842))
    link(distance.outputs[0],uv.inputs['X'])
    link(period.outputs[0],uv.inputs['Y'])
    mask=node('TexImage',(-479,-838))
    mask.image=engraving(texture,smooth)
    link(uv.outputs[0],mask.inputs['Vector'])
    parts=node('SeparateColor',(-161,-801))
    link(mask.outputs[0],parts.inputs[0])
    enamel=node('MixRGB',(57,-973))
    enamel.inputs[1].default_value=(1,.506,.068,1)
    enamel.inputs[2].default_value=(.011,.391,.413,1)
    link(parts.outputs[1],enamel.inputs[0])
    cord=node('MixRGB',(261,-953))
    cord.inputs[2].default_value=(1,.849,.394,1)
    link(parts.outputs[2],cord.inputs[0])
    link(enamel.outputs[0],cord.inputs[1])
    path=node('BsdfPrincipled',(484,-873))
    for key in ('Base Color','Emission Color'):
        link(cord.outputs[0],path.inputs[key])
    for k,v in [('Metallic',.512),('Roughness',.114),('Coat Weight',.486),
                ('Transmission Weight',.265),('Emission Strength',.392),('IOR',1.536)]:
        path.inputs[k].default_value=v
    mix=node('MixShader',(830,-317))
    link(parts.outputs[0],mix.inputs[0])
    link(nodes['Material Output'].inputs['Surface'].links[0].from_socket,mix.inputs[1])
    link(path.outputs[0],mix.inputs[2])
    link(mix.outputs[0],nodes['Material Output'].inputs['Surface'])
