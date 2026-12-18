"""Six suspended jewel networks and their individual transparent silk drapes."""
import bpy
import math
import numpy as np

data = bpy.data


def threads(source):
    """Baked across the same five fabric panels as the game. Their edges
    stay registered as the pleats turn. Only the central panel is pierced."""
    h0 = source['height']
    cloth = np.asarray(source['cloth'],dtype='f4')[:,None]
    height = 23*(1-(np.arange(h0,dtype='f4')[:,None]+.5)/h0)
    samples = []
    for k,span in enumerate(source['widths']):
        u = np.linspace(0.,1.,span,dtype='f4')[None,:]
        wing = float(k>0)
        phase = height*4.04+1.031*np.sin(height*1.41)+.22*k
        fold = (1-np.abs(u-.5)*2)/(1+wing*.996)
        def thread(x,w):
            delta = np.clip((w-np.abs(x))*span*.77*(1+wing)+.5,0,1)
            return delta*delta*(3-2*delta)
        piping = thread(fold-.014,.011)+.61*thread(fold-.082,.0039)
        scroll = thread(fold-.049-.019*np.sin(phase),.0033)+.63*thread(fold-.048+.022*np.sin(phase),.0028)
        border = np.minimum(1,piping+.858*scroll)
        weave = np.cos(math.tau*(196-138*wing)*u)+np.cos(123*height)
        turn = .5-.5*np.cos(.743*height+.37*np.sin(8.63*u)+k*1.328)
        loom = .5+.5*np.sin(19.7*u+height*.644+.431*np.sin(.537*height))
        alpha = .603-.078*wing+.061*turn+.036*weave+.031*loom+.241*border
        if not k:
            gap = np.full_like(alpha,8)
            for centre,r in source['clasps']:
                distance = np.hypot((2*u-1)*cloth/(r*1.386), (height-centre)/(r*2.158))
                gap = np.minimum(gap,distance)
            edge = np.clip((gap-.788)/(1.165-.788),0,1)
            alpha *= .053+.947*edge*edge*(3-2*edge)
        samples.append(np.stack([border*.86, np.minimum(.915,alpha),.5+.25*weave,np.ones_like(weave)],-1))
    return np.concatenate(samples,axis=1)


def gauze(surface,source):
    """One physical silk surface behind the gold and pearl openwork."""
    mat = surface('寶幔 · 六色織紗',.051,.28,.207,.214,.082,1.465)
    grid = threads(source)
    height,w = grid.shape[:2]
    pic = data.images.new('寶幔 · 金邊與鏤空',width=w,height=height,alpha=False)
    pic.colorspace_settings.name = 'Non-Color'
    pic.pixels.foreach_set(grid.astype('f4').ravel())
    pic.update()
    pic.pack()
    nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
    tex = nodes.new('ShaderNodeTexImage')
    tex.image, tex.extension, tex.location = pic,'EXTEND',(-1110,-50)
    channels = nodes.new('ShaderNodeSeparateColor')
    channels.location = (-770,-40)
    link(tex.outputs['Color'],channels.inputs['Color'])
    tint = next(n for n in nodes if n.type=='VERTEX_COLOR')
    tint.location = (-733,205)
    gold = nodes.new('ShaderNodeMixRGB')
    gold.location = (-403,223)
    gold.inputs[2].default_value = (1.45,.818,.229,1)
    link(channels.outputs[0],gold.inputs[0])
    link(tint.outputs['Color'],gold.inputs[1])
    thread = nodes.new('ShaderNodeBump')
    thread.location = (-409,-164)
    thread.inputs['Strength'].default_value = .229
    thread.inputs['Distance'].default_value = .0038
    link(channels.outputs[2],thread.inputs['Height'])
    bsdf = nodes['Principled BSDF']
    bsdf.inputs['Sheen Weight'].default_value = .351
    # The aperture remains clear from the back. A viewer studying the
    # reverse of a setting looks through fewer apparent silk filaments.
    facing=nodes.new('ShaderNodeNewGeometry')
    facing.location=(-1012,-452)
    back=nodes.new('ShaderNodeMath')
    back.operation='MULTIPLY_ADD'
    back.location=(-759,-394)
    back.inputs[1].default_value=-.431
    back.inputs[2].default_value=1.
    link(facing.outputs['Backfacing'],back.inputs[0])
    coverage=nodes.new('ShaderNodeMath')
    coverage.operation='MULTIPLY'
    coverage.location=(-396,-421)
    link(back.outputs[0],coverage.inputs[0])
    link(channels.outputs[1],coverage.inputs[1])
    link(coverage.outputs[0],bsdf.inputs['Alpha'])
    link(thread.outputs['Normal'],bsdf.inputs['Normal'])
    for target in ('Base Color','Emission Color'):
        link(gold.outputs['Color'],bsdf.inputs[target])
    return mat


def reflected_dawn(texture):
    """A chromatic gloss map, registered to the same directional keys as
    the web shader. Cycles still computes all intervening transmissions."""
    y,x=np.mgrid[:384,:768].astype('f4')
    a=((x+.5)/768-.5)*math.tau
    b=((y+.5)/384-.5)*math.pi
    dx=np.cos(b)*np.cos(a)
    dy=np.sin(b)
    dz=np.cos(b)*np.sin(a)
    def key(x,y,z):
        length=math.sqrt(x*x+y*y+z*z)
        return np.maximum(0,(dx*x+dy*y+dz*z)/length)
    north=key(-.521,.437,.796)
    south=key(.336,.851,.636)
    warm=key(.291,-.346,-.713)
    light=key(.618,.672,-.511)

    h=dy+.063*dx-.036*dz
    wall=.5+.5*np.cos(5*dz+.3*dx+4*dx*dz)
    seam=.5+.5*np.cos(14*np.arctan2(dz,dx+.00001)+.611)
    ridge=np.exp(-((h-.132-.045*wall)/.026)**2)*(.184+.816*seam)
    aperture=np.exp(-((h+.063)/.079)**2)*wall**6
    sky=(1-np.exp(-np.maximum(0,h)*7))*(1-.55*dy)
    gleam=(.574*south**167+.284*north**131+.377*warm**81+
           .96*light**173+.16*light**26+.183*north**27)
    eave=.62*ridge+.412*aperture+.088*sky
    return texture('寶幔 · 珠玉映光',np.stack((eave,gleam,.69*warm**81),axis=-1))


def polish(mat,pic,gem):
    """Bright facets cut through the hue while the nacre remains soft."""
    tree=mat.node_tree
    bsdf=tree.nodes['Principled BSDF']
    link=tree.links.new
    def node(kind,x,y):
        n=tree.nodes.new('ShaderNode'+kind)
        n.location=(x,y)
        return n
    source=node('TexCoord',-1531,-450)
    env=node('TexEnvironment',-1324,-471)
    env.image=pic
    link(source.outputs['Reflection'],env.inputs[0])
    field=node('SeparateColor',-1021,-491)
    link(env.outputs[0],field.inputs[0])
    frame=node('MixRGB',-781,-347)
    frame.blend_type='ADD'
    frame.inputs[2].default_value=(.734,.526,.377,1.)
    link(field.outputs[0],frame.inputs[0])
    base=next(n for n in tree.nodes if n.type=='VERTEX_COLOR')
    base.location=(-1079,132)
    link(base.outputs[0],frame.inputs[1])
    fire=node('MixRGB',-524,-386)
    fire.blend_type='ADD'
    fire.inputs[2].default_value=(1.,.917,.761,1.)
    link(field.outputs[1],fire.inputs[0])
    link(frame.outputs[0],fire.inputs[1])
    link(fire.outputs[0],bsdf.inputs['Emission Color'])
    flux=node('Math',-545,-681)
    flux.operation='MULTIPLY_ADD'
    flux.inputs[1].default_value=2.17 if gem else 1.17
    flux.inputs[2].default_value=.278 if gem else .214
    link(field.outputs[1],flux.inputs[0])
    trace=node('Math',-253,-438)
    trace.operation='MULTIPLY_ADD'
    trace.inputs[1].default_value=.748 if gem else .352
    link(field.outputs[0],trace.inputs[0])
    link(flux.outputs[0],trace.inputs[2])
    link(trace.outputs[0],bsdf.inputs['Emission Strength'])


def jewels(surface,texture):
    gems=surface('寶幔 · 切面琉璃',.018,.044,.559,.267,.77,1.53)
    pearls=surface('寶幔 · 溫潤真珠',.079,.135,.524,.286,.116,1.56)
    light=reflected_dawn(texture)
    for mat,thickness in [(gems,223),(pearls,382)]:
        bsdf=mat.node_tree.nodes['Principled BSDF']
        bsdf.inputs['Thin Film Thickness'].default_value=thickness
        bsdf.inputs['Coat Roughness'].default_value=.063
        polish(mat,light,mat==gems)
    return gems,pearls



def cuts(mesh, point_normals, faces, flat):
    """Shared vertices near the poles must not round over the cuts.
    Use per-loop normals and the same .714 facet blend as the web shader."""
    choose=flat[faces[:,0]]
    lengths=len(mesh.polygons)
    planes=np.empty(3*lengths,'f4')
    mesh.polygons.foreach_get('normal',planes)
    desired=planes.reshape(-1,3)[choose,None,:]
    normals=point_normals[faces]
    normals[choose]=.286*normals[choose]+.714*desired
    normals[choose]/=np.maximum(1.e-7,np.linalg.norm(normals[choose],axis=2,keepdims=True))
    mesh.normals_split_custom_set(normals.reshape(-1,3).tolist())


def petal_inlay(palette,texture):
    """A mirrored engraving follows the open and closed petal profiles.
    R carries the rolled gold edge, G a pearl trace and B its relief."""
    n=512
    t,x=np.mgrid[:n,:n].astype('f4')
    t,x=(t+.5)/n,(x+.5)/n
    def fade(a,b,t):
        q=np.clip((t-a)/(b-a),0,1)
        return q*q*(3-2*q)
    line=1-fade(.0,.016,x)
    rim=fade(.869,.998,x)
    wave=(25.-5.*t)*x+2.19*t+.57*np.sin(x*5.)
    mark=(.5+.5*np.cos(wave))**6
    depth=1-fade(.081,.641,t)
    gold=rim*.486+line*(.21+.251*depth)
    pic=texture('華蓋 · 天華金脈',np.stack([gold,.137*mark,.31*mark+.49*gold+.17*line],axis=-1))
    for mat in palette[55:57]:
        tree=mat.node_tree
        link=tree.links.new
        def node(kind,x,y):
            n=tree.nodes.new('ShaderNode'+kind)
            n.location=(x,y)
            return n
        bsdf=tree.nodes['Principled BSDF']
        base=next(n for n in tree.nodes if n.type=='VERTEX_COLOR')
        base.location=(-733,401)
        tile=node('TexImage',-1134,-31)
        tile.image=pic
        tile.extension='MIRROR'
        bands=node('SeparateColor',-812,76)
        link(tile.outputs[0],bands.inputs[0])
        vein=node('MixRGB',-519,267)
        link(bands.outputs[1],vein.inputs[0])
        link(base.outputs[0],vein.inputs[1])
        vein.inputs[2].default_value=(1.,.899,.705,1.)
        foil=node('MixRGB',-290,215)
        link(bands.outputs[0],foil.inputs[0])
        link(vein.outputs[0],foil.inputs[1])
        foil.inputs[2].default_value=(1.17,.638,.177,1.)
        for key in ('Emission Color','Base Color'):
            link(foil.outputs[0],bsdf.inputs[key])
        relief=node('Bump',-440,-163)
        relief.inputs['Strength'].default_value=.187
        relief.inputs['Distance'].default_value=.016
        link(bands.outputs[2],relief.inputs['Height'])
        link(relief.outputs[0],bsdf.inputs['Normal'])
