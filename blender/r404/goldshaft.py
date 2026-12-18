"""Eight-sided settings and the caustic field at their feet."""
import bpy
import numpy as np


def engraving():
    y,x=np.mgrid[:192,:1024].astype('f4')
    q=abs(np.mod(8*(x+.5)/1024+.5,1)-.5)
    d=abs(q+.877*abs((y+.5)/192-.5)-.334)
    line=np.exp(-np.square(d/.032))
    rise=np.exp(-np.square((d-.072)/.025))
    h=.52-.461*line+.129*rise
    return np.stack([h,h,h],-1)


def reflected_light(texture):
    """Reflect the same amber ribs and broad sky windows as the game.
    This field is only used at a cut surface, never as a sky background."""
    y,x=np.mgrid[:512,:1024].astype('f4')
    a=((x+.5)/1024-.5)*(2*np.pi)
    h=np.sin(((y+.5)/512-.5)*np.pi)
    bay=abs(np.mod(a*(4/np.pi)+.077*h+.5,1)-.5)
    peak=lambda t:1/(1+t*t)
    frame=peak((bay-.356)*97)
    window=np.clip((np.cos(3*a+h*3.47)+.36)*.9,0,1)
    gold=peak((h-.267)*15.6)+.39*peak((h+.291)*23)
    energy=.029+.336*window+.413*gold+.923*frame
    flash=peak((h-.67)*21)*peak((bay-.24)*50)
    return texture('金幢 · 八方光窗',np.stack([energy,flash,frame],-1))


def reflection(mat,pic,base,span):
    tree=mat.node_tree
    bsdf=tree.nodes['Principled BSDF']
    source=tree.nodes.new('ShaderNodeTexCoord')
    source.location=(-1335,-632)
    env=tree.nodes.new('ShaderNodeTexEnvironment')
    env.image,env.location=pic,(-1107,-634)
    tree.links.new(source.outputs['Reflection'],env.inputs[0])
    field=tree.nodes.new('ShaderNodeSeparateColor')
    field.location=(-801,-618)
    tree.links.new(env.outputs[0],field.inputs[0])
    power=tree.nodes.new('ShaderNodeMath')
    power.operation='MULTIPLY_ADD'
    power.location=(-495,-552)
    power.inputs[1].default_value=span
    power.inputs[2].default_value=base
    tree.links.new(field.outputs[0],power.inputs[0])
    tree.links.new(power.outputs[0],bsdf.inputs['Emission Strength'])
    white=tree.nodes.new('ShaderNodeMixRGB')
    white.location=(-205,-696)
    white.blend_type='ADD'
    white.inputs[2].default_value=(1.,.818,.552,1)
    tree.links.new(field.outputs[1],white.inputs[0])
    tree.links.new(bsdf.inputs['Base Color'].links[0].from_socket,white.inputs[1])
    tree.links.new(white.outputs[0],bsdf.inputs['Emission Color'])



def pavilion():
    """Add a steady pool of light within each stone, beneath its table.
    Radius is measured in the individual cut's UV frame, not on the shaft.
    Keep the window reflections and the transmitted scene independent."""
    tree=bpy.data.node_groups.new('金幢 · 寶珠內光','ShaderNodeTree')
    tree.interface.new_socket(name='映光',in_out='INPUT',socket_type='NodeSocketFloat')
    tree.interface.new_socket(name='珠光',in_out='OUTPUT',socket_type='NodeSocketFloat')
    def node(kind,x,y):
        n=tree.nodes.new(kind if kind.startswith('NodeGroup') else 'ShaderNode'+kind)
        n.location=(x,y)
        return n
    def math(op,x,y,*args):
        n=node('Math',x,y)
        n.operation=op
        for v,sock in zip(args,n.inputs):
            if isinstance(v,bpy.types.NodeSocket):tree.links.new(v,sock)
            else:sock.default_value=v
        return n.outputs[0]
    src=node('NodeGroupInput',-485,489)
    out=node('NodeGroupOutput',958,188)
    uv=node('UVMap',-1444,264)
    uv.uv_map='經緯'
    dot=node('VectorMath',-1254,273)
    dot.operation='DOT_PRODUCT'
    for i in (0,1):tree.links.new(uv.outputs[0],dot.inputs[i])
    r2=dot.outputs['Value']
    sq=math('MULTIPLY',-1059,318,r2,r2)
    width=math('MULTIPLY_ADD',-866,340,sq,38.19,1.)
    table=math('DIVIDE',-663,331,1.,width)
    glow=math('MULTIPLY_ADD',-448,294,table,.46,.191)
    focus=math('MULTIPLY_ADD',-866,110,r2,83.,1.)
    centre=math('DIVIDE',-663,103,1.932,focus)
    weight=node('Attribute',-877,-187)
    weight.attribute_name='寶珠內光'
    floor=math('MINIMUM',-417,-116,weight.outputs['Fac'],1.)
    crest=math('MAXIMUM',-418,-361,math('SUBTRACT',-645,-369,weight.outputs['Fac'],1.),0.)
    core=math('MULTIPLY',-231,12,centre,crest)
    energy=math('MULTIPLY_ADD',12,156,glow,floor,core)
    result=math('MULTIPLY_ADD',283,208,src.outputs[0],.811,energy)
    tree.links.new(result,out.inputs[0])
    return tree


def strength(mesh,xyz):
    # Distinguish the central table, the crown and the lower, smaller cuts.
    # Coordinate data here has already been transformed to Blender's Z-up.
    scale=np.where(xyz[:,2]>-.23,1.,.427)
    scale[(xyz[:,2]>-.32)&(np.sum(xyz[:,:2]**2,axis=1)<.54)]=2.
    field=mesh.attributes.new('寶珠內光','FLOAT','POINT')
    field.data.foreach_set('value',scale.astype('f4'))


def perspective():
    """One blue return for all eight storeys of a distant shaft.
    Measure horizontal distance to the instance centre, then add the
    immersion of each surface. Secondary rays still see the original BSDF.
    """
    tree=bpy.data.node_groups.new('金幢 · 深處琉璃映光','ShaderNodeTree')
    tree.interface.new_socket(name='光材',in_out='INPUT',socket_type='NodeSocketShader')
    tree.interface.new_socket(name='映光',in_out='OUTPUT',socket_type='NodeSocketShader')
    def node(kind,x,y,op=None):
        n=tree.nodes.new(kind)
        n.location=(x,y)
        if op:
            n.operation=op
        return n
    def connect(n,*values):
        for i,v in enumerate(values):
            if isinstance(v,bpy.types.NodeSocket):
                tree.links.new(v,n.inputs[i])
            else:
                n.inputs[i].default_value=v
        return n.outputs[0]
    def ramp(x,y,value,start,end,high):
        n=node('ShaderNodeMapRange',x,y)
        n.interpolation_type='SMOOTHSTEP'
        return connect(n,value,start,end,0,high)
    inp=node('NodeGroupInput',45,238)
    out=node('NodeGroupOutput',687,202)
    obj=node('ShaderNodeObjectInfo',-1040,109)
    geom=node('ShaderNodeNewGeometry',-1297,-210)
    cam=node('ShaderNodeCameraData',-1297,16)
    path=node('ShaderNodeLightPath',-214,-806)
    eye=connect(node('ShaderNodeVectorMath',-1040,-223,'MULTIPLY_ADD'),
                geom.outputs['Incoming'],cam.outputs['View Distance'],geom.outputs['Position'])
    axis=connect(node('ShaderNodeVectorMath',-815,46,'SUBTRACT'),eye,obj.outputs['Location'])
    flat=connect(node('ShaderNodeVectorMath',-606,73,'MULTIPLY'),axis,(1,1,0))
    lens=node('ShaderNodeVectorMath',-400,85,'LENGTH')
    connect(lens,flat)
    across=ramp(-211,95,lens.outputs['Value'],5,59,.489)
    separate=node('ShaderNodeSeparateXYZ',-817,-467)
    connect(separate,geom.outputs['Position'])
    depth=ramp(-582,-405,separate.outputs['Z'],-4,-81,.246)
    weight=connect(node('ShaderNodeMath',5,-301,'ADD'),depth,across)
    amount=connect(node('ShaderNodeMath',219,-323,'MULTIPLY'),path.outputs['Is Camera Ray'],weight)
    light=connect(node('ShaderNodeEmission',229,64),(.017,.256,.964,1))
    mix=connect(node('ShaderNodeMixShader',466,184),amount,inp.outputs[0],light)
    tree.links.new(mix,out.inputs[0])
    return tree


def install(palette, meta, surface, texture):
    assert len(palette)==meta['base'] and meta['depth']==80
    foil=surface('金幢 · 鏨花金骨',.891,.161,.184,.213,.022,1.562)
    nodes,link=foil.node_tree.nodes,foil.node_tree.links.new
    relief=nodes.new('ShaderNodeTexImage')
    relief.location=(-821,-228)
    relief.image=texture('金幢 · 鏨金雙菱紋',engraving())
    bump=nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.413
    bump.inputs['Distance'].default_value=.00184
    bump.location=(-367,-249)
    link(relief.outputs[0],bump.inputs['Height'])
    link(bump.outputs['Normal'],nodes['Principled BSDF'].inputs['Normal'])
    pearl=surface('金幢 · 真珠',.068,.152,.583,.371,.189,1.571)
    pearl.node_tree.nodes['Principled BSDF'].inputs['Thin Film Thickness'].default_value=226
    crystal=surface('金幢 · 八面淨琉璃',.0,.038,.417,.193,.881,1.481)
    # A thin pane preserves straight rays through the hollow. The reflected
    # lobe and the actual facets are still ray traced in Cycles.
    tree=crystal.node_tree
    clear=tree.nodes.new('ShaderNodeBsdfTransparent')
    clear.location=(142,-92)
    mix=tree.nodes.new('ShaderNodeMixShader')
    mix.location=(471,143)
    mix.inputs[0].default_value=.598
    tree.links.new(tree.nodes['Principled BSDF'].outputs[0],mix.inputs[1])
    tree.links.new(clear.outputs[0],mix.inputs[2])
    tree.links.new(mix.outputs[0],tree.nodes['Material Output'].inputs[0])
    palette.extend([foil,surface('金幢 · 金胎',.788,.193,.33,.168,.017,1.598),
                    surface('金幢 · 鎏金線',.859,.104,.472,.34,.01,1.607),pearl,
                    surface('金幢 · 琺瑯',.082,.101,.533,.223,.41,1.526),crystal])
    pic=reflected_light(texture)
    reflection(foil,pic,.123,1.287)
    reflection(palette[-4],pic,.311,1.453)
    types=[('金色',1.558),('真珠',1.581),('琉璃',1.647),('水精',1.541),
           ('珊瑚',1.512),('翡翠',1.663),('紫晶',1.547)]
    lamp=pavilion()
    for j,(name,ior) in enumerate(types):
        mat=surface('金幢 · '+name+'寶珠',.013,.034,.482,.627,.729,ior)
        bsdf=mat.node_tree.nodes['Principled BSDF']
        bsdf.inputs['Thin Film Thickness'].default_value=212+22*j
        bsdf.inputs['Coat Roughness'].default_value=.041
        reflection(mat,pic,.061,1.836)
        glow=mat.node_tree.nodes.new('ShaderNodeGroup')
        glow.node_tree,glow.location=lamp,(-149,-495)
        power=bsdf.inputs['Emission Strength']
        mat.node_tree.links.new(power.links[0].from_socket,glow.inputs[0])
        mat.node_tree.links.new(glow.outputs[0],power)
        palette.append(mat)
    group=perspective()
    for mat in palette[meta['base']:]:
        tree=mat.node_tree
        mix=tree.nodes.new('ShaderNodeGroup')
        mix.node_tree=group
        mix.location=(715,167)
        out=tree.nodes['Material Output']
        out.location=(935,167)
        tree.links.new(out.inputs[0].links[0].from_socket,mix.inputs[0])
        tree.links.new(mix.outputs[0],out.inputs[0])


def bed(mat, palette, texture):
    # Seven-by-seven lattice with the same relative phase as the upper
    # stones. Use the entire 98 metre period on the deep plane.
    n=1536
    y,x=np.mgrid[:n,:n].astype('f4')
    x=7*(x+.5)/n
    z=-7*(y+.5)/n
    i,j=np.round(x),np.round(z)
    k=((3*i+5*j)%7).astype('i4')
    cols=np.asarray(palette,dtype='f4')[k]
    u,v=x-i,z-j
    r=np.hypot(u,v)
    cone=np.exp(-10.12*r*r)
    halo=np.exp(-abs(r-.287)*101)
    rays=(.5+.5*np.cos(8*np.arctan2(v,u)))**3*np.exp(-r*6.8)
    sky=.5+.5*np.cos(np.pi*2*(x-z)/7+1.286*np.sin(np.pi*2*(x+z)/7))
    a,b=np.array([.027,.131,.504],'f4'),np.array([.031,.483,.842],'f4')
    colour=a+sky[:,:,None]*(b-a)
    colour+=(.421*cone+.567*rays+.141*halo)[:,:,None]*np.array([1.88,1.019,.181],'f4')
    colour+=cols*((.233+.061*np.cos(.63*2.1+.898*k))*cone)[:,:,None]
    # Cycles includes reflected gold and direct lighting on the floor.
    # Compensate for that warm light in the packed caustic field.
    colour=np.minimum(colour,1)**np.array([1.974,1.393,1],'f4')*np.array([.893,1,1.322],'f4')
    nodes,link=mat.node_tree.nodes,mat.node_tree.links.new
    geom=nodes.new('ShaderNodeNewGeometry')
    geom.location=(-1100,127)
    mapping=nodes.new('ShaderNodeVectorMath')
    mapping.operation='SCALE'
    mapping.inputs['Scale'].default_value=1/98
    mapping.location=(-903,127)
    link(geom.outputs['Position'],mapping.inputs[0])
    tile=nodes.new('ShaderNodeTexImage')
    tile.image=texture('金幢 · 八面珠光',colour)
    tile.location=(-617,142)
    link(mapping.outputs[0],tile.inputs[0])
    for key in ('Base Color','Emission Color'):
        link(tile.outputs[0],nodes['Principled BSDF'].inputs[key])


def verify(meta):
    data=bpy.data
    assert data.node_groups['金幢 · 深處琉璃映光'].users==13
    assert data.node_groups['金幢 · 寶珠內光'].users==7
    assert meta['jewels']==569 and meta['succession']==[4,0,1,5,3,2,6]
    for name in ('金幢 · 八面珠光','金幢 · 鏨金雙菱紋','金幢 · 八方光窗'):
        assert data.images[name].packed_file
    frame=data.objects[meta['frame']]
    assert frame['instances']==meta['count']
    assert np.isclose(data.objects['金幢下 · 光明地'].location.z,-81.37)
    common=data.objects['原型 · '+meta['frame']].data
    assert np.isclose(min(v.co.z for v in common.vertices),-79.15)
    seen=set()
    order=np.asarray(meta['succession'])
    colours=np.asarray(meta['palette'],dtype='f4')
    for phase,name in enumerate(meta['stones']):
        mesh=data.objects['原型 · '+name].data
        assert np.isclose(max(v.co.z for v in mesh.vertices),.85)
        values=np.empty(len(mesh.vertices),'f4')
        mesh.attributes['寶珠內光'].data.foreach_get('value',values)
        assert np.allclose(np.unique(values),[.427,1.,2.])
        # Reconstruct the sequence from the saved polygon materials. The
        # windows and upper cuts keep their natural order, only the lower
        # 512 stones follow the permutation. Check the stored dye as well.
        assert len(mesh.polygons)+len(common.polygons)==meta['triangles']
        xyz=np.empty((len(mesh.vertices),3),'f4')
        mesh.vertices.foreach_get('co',xyz.ravel())
        dye=np.empty((len(mesh.vertices),4),'f4')
        mesh.color_attributes['jewel'].data.foreach_get('color',dye.ravel())
        face=np.empty(len(mesh.polygons),'i4')
        mesh.polygons.foreach_get('material_index',face)
        kind=np.array([m['材質編號'] for m in mesh.materials])[face]-meta['base']-6
        idx=np.empty(len(mesh.loops),'i4')
        mesh.loops.foreach_get('vertex_index',idx)
        points=idx.reshape(-1,3)[kind>=0,0]
        stones=kind[kind>=0]
        low=xyz[points,2] < -3.1
        assert np.any(low) and np.any(~low)
        assert np.allclose(dye[points,:3],colours[stones])
        if phase==0:
            source=np.where(low,np.argsort(order)[stones],stones)
        shifted=(source+phase)%7
        assert np.array_equal(stones,np.where(low,order[shifted],shifted))
        for v in data.objects[name].data.vertices:
            i,j=round(v.co.x/14),round(-v.co.y/14)
            assert (i,j) not in seen and (3*i+5*j)%7==phase
            seen.add((i,j))
    assert len(seen)==meta['count']
