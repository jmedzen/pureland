"""Eight coloured pools of caustic light cast by each crown on the glass.
Only the receiver's fixed pattern is baked. Real glints, the stones' own
radiance and their reflections in the plate are evaluated by Cycles."""
import bpy
import numpy as np


NAME = '琉璃地 · 幢頂七色映光'
N = 640


def field(palette, time):
    # A 14 m square repeats at seven different phases. Use the crown
    # order, not the deeper stones' permutation. All RGB here is linear.
    palette = np.asarray(palette, dtype='f4')
    def smooth(a,b,x):
        q=np.clip((x-a)/(b-a),0,1)
        return q*q*(3-2*q)
    def stripe(x,w):
        return 1-smooth(w*.52,w+14/N,np.abs(x))

    y,x=np.mgrid[:N,:N].astype('f4')
    x,y=(x+.5)*14/N-7,(y+.5)*14/N-7
    r=np.hypot(x,y)
    a=np.arctan2(x,y+.00001)*(4/np.pi)
    face=np.floor(a+.5)
    u=(a-face)*2
    s=np.abs(u)
    order=np.array([0,1,2,3,0,4,5,6])
    front=order[face.astype('i4')%8]
    corner=order[np.floor(a).astype('i4')%8]
    at=r*np.cos(np.pi/8*s)
    inner=r-1.567-.32*s*s
    across=r*np.sin(np.pi/8*u)
    envelope=1-smooth(.65,.997,s)
    feather=smooth(.241,1.08,r)*(1-smooth(3.64,5.69,r))
    loop=np.abs(s-.977)*r
    edge=1/(1+6.8*loop*loop+2.24*(r-2.45)**2)
    necklace=feather*smooth(.441,.933,s)*(.171+.391*stripe(loop,.043))*edge
    # Caustic footprint of the central jewel. The real gem at -1.75 m
    # remains visible through the floor and supplies the off-axis glint.
    centre=.153/(1+1.85*r*r)+.073/(1+64*(r-.639)**2)+.273/(1+7.83*r*r)
    atlas=[]
    for key,lamp in enumerate(palette):
        t=.63*time+.898*key
        phase=t+.78539816*face
        wave=.5+.5*np.cos(phase)
        z=(at-2.586-.076*wave)*.784
        along=at-2.71-.202*wave+.762*s*s-.132*np.sin(u*np.pi+.44*np.sin(phase))
        aperture=np.maximum(0.,1.-z*z)
        fold=np.abs(across+.071*np.sin(3.18*z+phase))-(.317+.109*wave)*aperture
        split=np.stack([stripe(along+shift,.038) for shift in (-.048,0,.041)],axis=-1)
        waist=.557+.443*np.sin(phase+6.57*z-1.787*u)
        narrow=.063+.057*waist+14/N
        crest=aperture*(.33+.669*waist)/(1+fold*fold/(narrow*narrow))
        roll=.197/(1.+14.*along*along)+.14/(1.+51.*inner*inner)
        fire=crest+.261*stripe(inner,.037)
        stone=palette[(key+front)%7]
        jewel=stone*(.37+.81*stone)
        fade=feather*envelope*(.686+.517*wave)*(1-.694*np.min(stone,axis=2))
        light=fade[:,:,None]*((1.251*roll+.558*fire)[:,:,None]*jewel+
              .223*split*(.19+stone)*(.461+.539*waist)[:,:,None])
        light+=necklace[:,:,None]*palette[(key+corner+3)%7]
        light+=lamp*(.287+.889*lamp)*(.864+.247*np.cos(t))*centre[:,:,None]
        atlas.append(light*(1.-smooth(5.,6.1,r))[:,:,None])
    return np.concatenate(atlas,axis=1)


def install(mat, texture, palette, time, geo, see, cam, base):
    """Attach only to the clear glass branch. Gold roads take precedence.
    Don't illuminate the whole scene a second time from this receiver."""
    tree=mat.node_tree
    group=bpy.data.node_groups.new(NAME,'ShaderNodeTree')
    group.interface.new_socket(name='位置',in_out='INPUT',socket_type='NodeSocketVector')
    group.interface.new_socket(name='視距',in_out='INPUT',socket_type='NodeSocketFloat')
    group.interface.new_socket(name='透度',in_out='INPUT',socket_type='NodeSocketFloat')
    group.interface.new_socket(name='映光',in_out='OUTPUT',socket_type='NodeSocketShader')
    def node(kind,x,y,*args,op=None):
        n=group.nodes.new('ShaderNode'+kind)
        n.location=(x,y)
        if op:n.operation=op
        for v,s in zip(args,n.inputs):
            if isinstance(v,bpy.types.NodeSocket):group.links.new(v,s)
            else:s.default_value=v
        return n
    src=group.nodes.new('NodeGroupInput')
    src.location=(-1475,224)
    cell=node('VectorMath',-1260,520,src.outputs[0],(1/14,-1/14,0),(.5,.5,0),op='MULTIPLY_ADD')
    row=node('VectorMath',-1043,535,cell.outputs[0],op='FLOOR')
    part=node('VectorMath',-1043,378,cell.outputs[0],op='FRACTION')
    hue=node('VectorMath',-835,614,row.outputs[0],(3.,5.,0),op='DOT_PRODUCT')
    cycle=node('Math',-623,584,hue.outputs['Value'],7.,op='FLOORED_MODULO')
    offset=node('CombineXYZ',-411,584,cycle.outputs[0])
    uv=node('VectorMath',-210,539,part.outputs[0],offset.outputs[0],op='ADD')
    coord=node('VectorMath',-15,539,uv.outputs[0],(1/7,1,0),op='MULTIPLY')
    tile=node('TexImage',195,527,coord.outputs[0])
    tile.image=texture(NAME,field(palette,time))
    ray=node('LightPath',-866,-102)
    seen=node('Math',-615,-50,ray.outputs['Is Camera Ray'],ray.outputs['Is Glossy Ray'],op='MAXIMUM')
    distance=node('MapRange',-655,266,src.outputs[1],15.,32.,.726,0.)
    distance.interpolation_type='SMOOTHSTEP'
    soft=node('Math',-412,140,src.outputs[2],distance.outputs[0],op='MULTIPLY')
    visible=node('Math',-194,67,seen.outputs[0],soft.outputs[0],op='MULTIPLY')
    light=node('Emission',553,293,tile.outputs[0],visible.outputs[0])
    out=group.nodes.new('NodeGroupOutput')
    out.location=(780,280)
    group.links.new(light.outputs[0],out.inputs[0])

    glow=tree.nodes.new('ShaderNodeGroup')
    glow.node_tree,glow.location=group,(19,1133)
    for i,plug in enumerate((geo.outputs['Position'],cam.outputs['View Distance'],see)):
        tree.links.new(plug,glow.inputs[i])
    plus=tree.nodes.new('ShaderNodeAddShader')
    plus.location=(292,951)
    tree.links.new(base,plus.inputs[0])
    tree.links.new(glow.outputs[0],plus.inputs[1])
    tree.links.new(plus.outputs[0],tree.nodes['Material Output'].inputs['Surface'])


def verify():
    image=bpy.data.images[NAME]
    assert image.packed_file and tuple(image.size)==(7*N,N)
    assert bpy.data.node_groups[NAME].users==1
    pixels=np.empty(7*N*N*4,dtype='f4')
    image.pixels.foreach_get(pixels)
    strips=pixels.reshape(N,7,N,4)[:,:,:,:3]
    assert np.max(strips[[0,-1]])<.005
    assert np.all(np.max(strips,axis=(0,2,3))>.3)
    assert len({tuple(s) for s in strips[N//2,:,N//2]})==7
