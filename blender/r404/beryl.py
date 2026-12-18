"""Match the game's 8.8 m beryl cells on the actual planar glass."""
import bpy
import numpy as np

SIDE=256
NAME='琉璃地 · 七寶晶格'
HUES=[(.029,.274,1.),(.219,.764,1.),(1.,.126,.247),(.432,.148,.961),
      (1.,.521,.054),(.022,.792,.619),(.933,.872,.747)]


def field():
    # Every site in the 1,700 m plate has a texel, addressed by its
    # integer cell. Boundaries and their thin gold cords remain analytic.
    def fract(a):
        return a-np.floor(a)
    def hash4(u,v):
        a,b,c=fract(.1031*u),fract(.103*v),fract(.0973*u)
        d=a*(b+33.33)+b*(c+33.33)+c*(a+33.33)
        return fract(((a+d)+(b+d))*(c+d))
    j,i=np.mgrid[:SIDE,:SIDE].astype('f4')-SIDE/2
    s=hash4(i,j)
    return np.stack([.15+.7*s,.15+.7*hash4(i+81.6,j+34.1),s],-1)


def cell_group(texture):
    group=bpy.data.node_groups.new(NAME,'ShaderNodeTree')
    for label,kind,typ in [('位置','INPUT','NodeSocketVector'),('色','OUTPUT','NodeSocketColor'),
                           ('金縷','OUTPUT','NodeSocketFloat')]:
        group.interface.new_socket(name=label,in_out=kind,socket_type=typ)
    def node(kind,x,y):
        n=group.nodes.new(kind)
        n.location=(x,y)
        return n
    def op(kind,x,y,*args,vector=False):
        n=node('ShaderNodeVectorMath' if vector else 'ShaderNodeMath',x,y)
        n.operation=kind
        for value,socket in zip(args,n.inputs):
            if isinstance(value,bpy.types.NodeSocket):
                group.links.new(value,socket)
            else:
                socket.default_value=value
        return n.outputs[1 if vector and kind=='DISTANCE' else 0]
    def vec(kind,x,y,*args):
        return op(kind,x,y,*args,vector=True)
    src=node('NodeGroupInput',-3200,160)
    dest=node('NodeGroupOutput',2910,172)
    actual=vec('MULTIPLY',-2990,176,src.outputs[0],(1/8.8,-1/8.8,0))
    origin=vec('FLOOR',-2780,180,actual)
    uv=vec('FRACTION',-2780,-75,actual)
    weights=texture(NAME,field())
    candidates=[(0,0),(-1,0),(0,-1),(1,0),(0,1),(-1,-1),(-1,1),(1,-1),(1,1)]
    # Choose the closest centre in the same three-by-three stencil as
    # stone.js. A single centre controls both the tint and the gold joint.
    for row,(i,j) in enumerate(candidates):
        y=1412-row*366
        address=vec('MULTIPLY_ADD',-2520,y,origin,(1/SIDE,1/SIDE,0),(.5+(i+.5)/SIDE,.5+(j+.5)/SIDE,0))
        seed=node('ShaderNodeTexImage',-2316,y)
        seed.image,seed.interpolation=weights,'Closest'
        group.links.new(address,seed.inputs['Vector'])
        centre=vec('MULTIPLY_ADD',-1999,y,seed.outputs[0],(1,1,0),(i,j,0))
        d=vec('DISTANCE',-1784,y,centre,uv)
        if not row:
            nearest,second,chosen=d,9.,seed.outputs['Color']
            continue
        x=-1670+382*row
        test=op('LESS_THAN',x,y+159,d,nearest)
        mix=node('ShaderNodeMixRGB',x+179,y+163)
        for k,t in enumerate((test,chosen,seed.outputs['Color'])):
            group.links.new(t,mix.inputs[k])
        chosen=mix.outputs[0]
        farther=op('MAXIMUM',x,y-189,nearest,d)
        second=op('MINIMUM',x+174,y-195,second,farther)
        nearest=op('MINIMUM',x,y-14,nearest,d)
    idx=node('ShaderNodeSeparateColor',1880,152)
    group.links.new(chosen,idx.inputs[0])
    colours=node('ShaderNodeValToRGB',2140,140)
    colours.color_ramp.interpolation='CONSTANT'
    colours.color_ramp.elements.remove(colours.color_ramp.elements[1])
    for i,col in enumerate(HUES):
        e=colours.color_ramp.elements.new(i*.143) if i else colours.color_ramp.elements[0]
        e.color=(*col,1.)
    group.links.new(idx.outputs[2],colours.inputs[0])
    group.links.new(colours.outputs[0],dest.inputs[0])
    gap=op('SUBTRACT',1901,-273,second,nearest)
    cord=op('LESS_THAN',2158,-271,gap,.00265)
    group.links.new(cord,dest.inputs[1])
    return group


def beryl(surface,texture,shaftlight,palette,time):
    mat=surface('琉璃地 · 內外映徹',.015,.034,.336,.113,.0,1.31,(.22,.766,1.))
    nodes,link=mat.node_tree.nodes,mat.node_tree.links.new
    def node(kind,x,y):
        n=nodes.new('ShaderNode'+kind)
        n.location=(x,y)
        return n
    def level(plug,a,b,x,y):
        n=node('MapRange',x,y)
        n.interpolation_type='SMOOTHSTEP'
        n.inputs['From Min'].default_value=a
        n.inputs['From Max'].default_value=b
        link(plug,n.inputs[0])
        return n.outputs['Result']
    def math(kind,x,y,*args):
        n=node('Math',x,y)
        n.operation=kind
        for v,s in zip(args,n.inputs):
            if isinstance(v,bpy.types.NodeSocket):link(v,s)
            else:s.default_value=v
        return n.outputs[0]
    geo=node('NewGeometry',-2313,468)
    tile=node('Group',-1966,852)
    tile.node_tree=cell_group(texture)
    link(geo.outputs['Position'],tile.inputs[0])
    tint=node('MixRGB',-1582,807)
    tint.inputs[2].default_value=(1,.508,.082,1.)
    link(tile.outputs[1],tint.inputs[0])
    link(tile.outputs[0],tint.inputs[1])
    cam=node('CameraData',-2285,36)
    close=level(cam.outputs['View Distance'],88,32,-2007,68)
    inc=node('VectorMath',-2066,450)
    inc.operation='DOT_PRODUCT'
    link(geo.outputs['Incoming'],inc.inputs[0])
    link(geo.outputs['Normal'],inc.inputs[1])
    vertical=level(inc.outputs['Value'],.026,.428,-1812,443)
    clear=math('SUBTRACT',-1515,455,1.,tile.outputs[1])
    see=math('MULTIPLY',-1323,305,math('MULTIPLY',-1544,239,close,vertical),clear)
    # Keep the original relative transmission. The parallel faces of a
    # thin plate offset a ray slightly but do not change its exit angle.
    trans=math('MULTIPLY',-1084,218,see,.974*.7)
    attenuation=math('MULTIPLY_ADD',-1110,828,see,-.797,1.)
    pigment=node('VectorMath',-831,819)
    pigment.operation='SCALE'
    link(tint.outputs[0],pigment.inputs[0])
    link(attenuation,pigment.inputs['Scale'])
    bsdf=nodes['Principled BSDF']
    bsdf.location=(-304,673)
    for label in ('Base Color','Emission Color'):
        link(pigment.outputs[0],bsdf.inputs[label])
    link(math('MULTIPLY_ADD',-857,540,see,-.6251,.6251),bsdf.inputs['Transmission Weight'])
    absorb=node('MixRGB',-1128,1226)
    absorb.inputs[0].default_value=.341
    absorb.inputs[1].default_value=(1.,1.,1.,1.)
    link(tile.outputs[0],absorb.inputs[2])
    clear=node('BsdfTransparent',-606,1202)
    link(absorb.outputs[0],clear.inputs['Color'])
    join=node('MixShader',88,903)
    link(trans,join.inputs[0])
    link(bsdf.outputs[0],join.inputs[1])
    link(clear.outputs[0],join.inputs[2])
    shaftlight(mat,texture,palette,time,geo,see,cam,join.outputs[0])
    return mat


def verify():
    image=bpy.data.images[NAME]
    assert image.packed_file and tuple(image.size)==(SIDE,SIDE)
    colours=np.empty(SIDE*SIDE*4,dtype='f4')
    image.pixels.foreach_get(colours)
    assert np.allclose(colours.reshape(SIDE,SIDE,4)[:,:,:3],field(),atol=.0021)
