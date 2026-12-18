"""Fit the game's emissive halo and gem settings to the original r401 parts.
No figure or pedestal vertices, sockets or prototype links are regenerated."""
import bpy
import math
import numpy as np

data = bpy.data


def texture(name,values):
    h,w = values.shape[:2]
    pic = data.images.new(name,width=w,height=h,alpha=False)
    pic.colorspace_settings.name = 'Non-Color'
    rgb = np.ones((h,w,4),dtype='f4')
    rgb[:,:,:3] = np.clip(values,0,1)
    pic.pixels.foreach_set(rgb.ravel())
    pic.update()
    pic.pack()
    return pic


def smooth(a,b,t):
    w = np.clip((t-a)/(b-a),0,1)
    return w*w*(3-2*w)


def coords(n):
    y,x = np.mgrid[:n,:n].astype('f4')
    return (x+.5)/n-.5,(y+.5)/n-.5


def glow(name,values,power):
    # The radial plane contributes colour without casting a rectangular
    # shadow onto the ground or tinting the light shining through it.
    mat = data.materials.new('光庭 · '+name)
    mat.use_nodes = True
    mat.cycles.emission_sampling = 'NONE'
    nodes,link = mat.node_tree.nodes,mat.node_tree.links.new
    nodes.remove(nodes['Principled BSDF'])
    tex = nodes.new('ShaderNodeTexImage')
    tex.image,tex.location = texture(name,values),(-782,-103)
    tex.extension = 'EXTEND'
    clear = nodes.new('ShaderNodeBsdfTransparent')
    clear.location = (-262,234)
    light = nodes.new('ShaderNodeEmission')
    light.location = (-262,13)
    link(tex.outputs['Color'],light.inputs['Color'])
    light.inputs['Strength'].default_value = power
    add = nodes.new('ShaderNodeAddShader')
    add.location = (31,118)
    link(clear.outputs[0],add.inputs[0])
    link(light.outputs[0],add.inputs[1])
    link(add.outputs[0],nodes['Material Output'].inputs['Surface'])
    return mat


def halos(central):
    # The 3.4-unit UV plane was translated 0.4 in model space. Retain the
    # same head and body centres as the two rings of miniature figures.
    x,y = coords(1536)
    x,y = x*3.4,y*3.4+.4
    hr = np.hypot(x,y-.78)
    br = np.hypot(x/.47,(y-.44)/.52)
    ha = np.arctan2(y-.78,x)
    ba = np.arctan2((y-.44)/.52,x/.47)
    def bell(t,w):
        return np.exp(-(t/w)**2)
    head = .34*(1-smooth(0,.215,hr))+.22*bell(hr-.2,.03)+.12*bell(hr-.15,.012)
    head += .2*(.5+.5*np.cos(ha*16))**3*smooth(.11,.13,hr)*(1-smooth(.19,.2,hr))
    body = .22*(1-smooth(.2,1.05,br))+.12*bell(br-.9,.09)
    body += (.5+.5*np.sin(23*ba+1.5*np.sin(9*ba)))*bell(br-.97,.06)*.1
    rr,ra = np.hypot(x,y-.5),np.arctan2(y-.5,x)
    rays = (.5+.5*np.sin(ra*36))**14+.6*(.5+.5*np.sin(15*ra+1.3))**10
    rays *= smooth(.45,.65,rr)*(1-smooth(.9,1.55,rr))*.28*(.55 if central else .3)
    amber = np.array([1,.759,.381] if central else [1,.687,.528],dtype='f4')
    light = np.maximum(head,body)+rays
    jewel = .5+.5*np.cos(math.tau*(np.array([0,.33,.67],dtype='f4')+1.7*br[...,None]))
    rgb = light[...,None]*amber+jewel*(.12*(.5*bell(br-.85,.12)+bell(hr-.18,.04)))[...,None]
    return glow('彌陀 · 身光與圓光' if central else '二菩薩 · 身光與圓光',rgb,1.54)


def petals(surface):
    # For every ring, the fractional V coordinate runs from the gold foot
    # to the rose-coloured tip. Instance colour remains independently editable.
    x,t = coords(512)
    s = t+.5
    vx = math.pi*11*x/(.3+.7*s)
    veins = np.abs(np.cos(vx))**18*smooth(.04,.3,s)*(1-smooth(.78,.98,s))
    rib = np.exp(-(x/.022)**2)*smooth(.03,.2,s)*(1-smooth(.6,.9,s))
    border = smooth(.405,.50,np.abs(x))*smooth(.12,.4,s)
    edge = .166*veins+.212*rib+.216*border
    mask = np.stack([smooth(.08,.715,s),edge,.133*veins+.47*rib+.18*border],axis=-1)
    mat = surface('華座 · 百寶色蓮瓣',.021,.208,.442,.244,.257,1.439,(1,.317,.193))
    nodes,link = mat.node_tree.nodes,mat.node_tree.links.new
    bsdf = nodes['Principled BSDF']
    tex = nodes.new('ShaderNodeTexImage')
    tex.location,tex.image = (-1264,122),texture('華座 · 蓮瓣細脈',mask)
    split = nodes.new('ShaderNodeSeparateColor')
    split.location = (-945,104)
    link(tex.outputs['Color'],split.inputs['Color'])
    colour = nodes.new('ShaderNodeAttribute')
    colour.attribute_type = 'INSTANCER'
    colour.attribute_name = 'instanceColor'
    colour.location = (-1235,484)
    tip = nodes.new('ShaderNodeMixRGB')
    tip.name = '華瓣 · 末端色'
    tip.location = (-946,493)
    tip.inputs[0].default_value = .805
    tip.inputs[1].default_value = (1,.194,.231,1)
    link(colour.outputs['Color'],tip.inputs[2])
    gold = nodes.new('ShaderNodeMixRGB')
    gold.location = (-669,348)
    gold.inputs[1].default_value = (1,.758,.421,1)
    link(split.outputs[0],gold.inputs[0])
    link(tip.outputs[0],gold.inputs[2])
    edge = nodes.new('ShaderNodeMixRGB')
    edge.location = (-374,298)
    edge.inputs[2].default_value = (1,.93,.769,1)
    link(split.outputs[1],edge.inputs[0])
    link(gold.outputs[0],edge.inputs[1])
    for key in ('Base Color','Emission Color'):
        link(edge.outputs[0],bsdf.inputs[key])
    bump = nodes.new('ShaderNodeBump')
    bump.location = (-406,-103)
    bump.inputs['Strength'].default_value = .289
    bump.inputs['Distance'].default_value = .0184
    link(split.outputs[2],bump.inputs['Height'])
    link(bump.outputs[0],bsdf.inputs['Normal'])
    return mat


def goldwork(surface,waist,petal=False):
    # Transfer the web's engraved rings and pierced recess to the original
    # facets. The face has local extrusion UVs, the turned petals their own
    # normalized meridians. Both maps stay fixed to the cloned pedestals.
    if petal:
        u,y=coords(512)
        y+=.5
        e,limit = np.abs(u)*2,.84+.1*y
        edge = smooth(limit,limit+.05,e)
        inner = (1-smooth(.015,.04,np.abs(e-(.55-.25*y))))*smooth(.12,.2,y)*(1-smooth(.72,.8,y))
        rib = (1-smooth(0,.25,np.abs(u)))*smooth(.1,.5,y)*(1-smooth(.75,.95,y))
        mask = np.stack([.92*edge,.54*inner+.126*rib,.52*edge+.22*inner+.26*rib],axis=-1)
        mat=surface('花臺 · 赤晶覆蓮',.051,.168,.534,.148,.357,1.512,(.824,.013,.067))
    else:
        fw=14*math.sin(math.pi/8)
        g=waist.modifiers[0].properties.inputs.Socket_1.value.data
        co=np.empty(3*len(g.vertices),dtype='f4')
        g.vertices.foreach_get('co',co)
        co=co.reshape(-1,3)
        wh=np.round(co[:,2].min()+co[:,2].max(),4)
        uv=np.column_stack([.5+co[:,0]/(2*fw),co[:,2]/wh]).astype('f4')
        loops=np.empty(len(g.loops),dtype='i4')
        g.loops.foreach_get('vertex_index',loops)
        g.uv_layers.new(name='花臺金鈿').uv.foreach_set('vector',uv[loops].ravel())
        y,x=np.mgrid[:512,:1536].astype('f4')
        u,v=np.abs(((x+.5)/1536-.5)*(2*fw)),(y+.5)*wh/512
        frame=np.minimum(fw-.3-u,np.minimum(v,wh-v)-.28)
        cord=1-smooth(.025,.05,np.abs(frame))
        cx,cy=u-(fw-.95),np.minimum(v,wh-v)-.78
        r=np.hypot(cx,cy)
        pet=.34*(.62+.38*np.abs(np.cos(4*np.arctan2(cy,cx))))
        rose=(1-smooth(pet-.03,pet,r))*smooth(.08,.10,r)
        line=(1-smooth(.012,.03,np.abs(r-pet*.62)))*rose
        pearl=1-smooth(.07,.09,r)
        gold=np.maximum(cord,rose)*(1-.33*line)
        mask=np.stack([gold,pearl,.41*gold+.48*pearl],axis=-1)
        mat=surface('花臺 · 壺門金鈿',.155,.164,.474,.184,.168,1.545,(.717,.012,.066))
    nodes,link=mat.node_tree.nodes,mat.node_tree.links.new
    bsdf=nodes['Principled BSDF']
    coords_uv=nodes.new('ShaderNodeUVMap')
    coords_uv.uv_map='UVMap' if petal else '花臺金鈿'
    coords_uv.location=(-1487,95)
    tex=nodes.new('ShaderNodeTexImage')
    tex.image=texture('覆蓮 · 金緣' if petal else '壺門 · 金鈿',mask)
    tex.extension='EXTEND'
    tex.location=(-1242,101)
    link(coords_uv.outputs['UV'],tex.inputs['Vector'])
    split=nodes.new('ShaderNodeSeparateColor')
    split.location=(-907,95)
    link(tex.outputs['Color'],split.inputs['Color'])
    gold=nodes.new('ShaderNodeMixRGB')
    gold.location=(-642,305)
    gold.inputs[1].default_value=bsdf.inputs['Base Color'].default_value
    gold.inputs[2].default_value=(1,.667,.231,1)
    link(split.outputs[0],gold.inputs[0])
    nacre=nodes.new('ShaderNodeMixRGB')
    nacre.location=(-408,305)
    link(split.outputs[1],nacre.inputs[0])
    link(gold.outputs[0],nacre.inputs[1])
    nacre.inputs[2].default_value=(1,.921,.864,1)
    for k in ('Emission Color','Base Color'):
        link(nacre.outputs[0],bsdf.inputs[k])
    metal=nodes.new('ShaderNodeMath')
    metal.operation='MULTIPLY_ADD'
    metal.location=(-398,11)
    metal.inputs[1].default_value=.767
    metal.inputs[2].default_value=.091
    link(split.outputs[0],metal.inputs[0])
    link(metal.outputs[0],bsdf.inputs['Metallic'])
    bump=nodes.new('ShaderNodeBump')
    bump.location=(-376,-262)
    bump.inputs['Strength'].default_value=.433
    bump.inputs['Distance'].default_value=.015
    link(split.outputs[2],bump.inputs['Height'])
    link(bump.outputs[0],bsdf.inputs['Normal'])
    return mat


def terrace(surface, name, colour, mix, light, transmission):
    """Retain the tint of each terrace, petal whorl and hanging banner."""
    mat=surface(name,.051,.166,.484,light,transmission,1.522,colour)
    nodes,link=mat.node_tree.nodes,mat.node_tree.links.new
    dyes=nodes.new('ShaderNodeAttribute')
    dyes.attribute_type='INSTANCER'
    dyes.attribute_name='instanceColor'
    dyes.location=(-684,258)
    tint=nodes.new('ShaderNodeMixRGB')
    tint.location=(-404,241)
    tint.inputs[0].default_value=mix
    tint.inputs[1].default_value=(*colour,1.)
    link(dyes.outputs['Color'],tint.inputs[2])
    for key in ('Base Color','Emission Color'):
        link(tint.outputs[0],nodes['Principled BSDF'].inputs[key])
    return mat


def ensemble(base, surface, assign):
    # The original players' face and robe tints are the game palette.
    # The local copies receive a little of the lamp's luminous return.
    for slot in base[615].modifiers[0].properties.inputs.Socket_1.value.material_slots:
        label=slot.name.split('.')[0]
        gold=label=='瓔珞'
        fabric=label in ('法衣','披帛')
        slot.material=surface('天伎樂 · '+label,.716 if gold else .055,
            .136 if gold else .274,.336,.304 if fabric else .239,
            .14 if fabric else .01,1.479,tuple(slot.material.diffuse_color[:3]))
    # aM.rgb contains the actual jade, ruby or pearl. Its fourth component
    # identifies settings and strings. The old sky placeholder lost both.
    for ids,name,transmission in [([616],'蓮座',.253),([617,618,619],'金弦寶器',.089)]:
        mat=surface('天伎樂 · '+name,.081,.158,.41,.347,transmission,1.501,(1,.77,.58))
        nodes,link=mat.node_tree.nodes,mat.node_tree.links.new
        colours=nodes.new('ShaderNodeVertexColor')
        colours.layer_name='aM'
        colours.location=(-663,238)
        metal=nodes.new('ShaderNodeMapRange')
        metal.location=(-354,-99)
        metal.inputs['To Min'].default_value=.081
        metal.inputs['To Max'].default_value=.795
        link(colours.outputs['Alpha'],metal.inputs['Value'])
        shader=nodes['Principled BSDF']
        link(metal.outputs['Result'],shader.inputs['Metallic'])
        for key in ('Base Color','Emission Color'):
            link(colours.outputs['Color'],shader.inputs[key])
        assign(ids,mat)


def install(base,surface):
    visible = data.collections.new('35  三聖圓光與華臺映光')
    bpy.context.scene.collection.children.link(visible)
    # These six source planes were kept in an excluded locator collection.
    # Link only the shaded planes to a visible layer, keeping particle locators
    # and the custom masks in their original collection.
    for i in (360,361,362,398,403,409):
        visible.objects.link(base[i])
    def assign(ids,material):
        for i in ids:
            # r401 links these slots per object. Changing the mesh slot
            # alone would leave the old sky material on the transparent discs.
            objects = [base[i]]
            if 367<=i<=386:
                objects.extend(o for o in data.objects if abs(o.get('r404_stand',0))==i)
            for obj in objects:
                if i in (360,361,362,386,398,403,409):
                    # Solid viewport shading cannot represent additive sheets.
                    obj.display_type = 'WIRE'
                if obj.modifiers:
                    inputs=obj.modifiers[0].properties.inputs
                    assert inputs.Socket_3.value
                    inputs.Socket_2.value=material
                    obj=inputs.Socket_1.value
                assert len(obj.material_slots)==1
                obj.material_slots[0].material = material
    ensemble(base,surface,assign)
    assign([330],terrace(surface,'光明臺 · 八稜水精',(.64,.821,1.),.575,.309,.658))
    assign([331],terrace(surface,'光明臺 · 垂華',(.991,.724,.52),.645,.393,.298))
    assign([332],surface('光明臺 · 黃金勾欄',.763,.16,.547,.288,.085,1.559,(1,.626,.167)))
    assign([346],terrace(surface,'光明臺 · 華幢',(1.,.742,.241),.792,.486,.305))
    assign([398],halos(True))
    assign([403,409],halos(False))
    x,y = coords(512)
    radius,angle = 2*np.hypot(x,y),np.arctan2(y,x)
    ray = (.6+.4*(.5+.5*np.sin(angle*24))**3)*np.maximum(0,1-radius)**2.2
    colour = ((1+np.sin(angle*7))*.5)[...,None]
    assign([360,361,362],glow('華座 · 地面映光',ray[...,None]*(
        [1,.85,.55]*(1-colour)+[.85,.75,1]*colour),.178))
    spill = np.clip((1-radius)*30/11.5,0,1)**2.4
    assign([386],glow('花臺 · 赤光',spill[...,None]*[1,.36,.48],.097))
    # The duplicate depth-only meshes in WebGL do not belong in a Cycles
    # beauty pass. Retain them as editable, hidden masks at the same socket.
    for j in (397,402,408):
        base[j].hide_render = base[j].hide_viewport = True
    bloom = petals(surface)
    assign([*range(354,360),*range(411,417),*range(481,487),*range(492,498)],bloom)
    # MY_TIPS is randomized at startup. Use its first rose (#e8849c)
    # consistently for this still. Keep all six original whorls and UVs.
    birth = bloom.copy()
    birth.name='光庭 · 化生蓮華'
    tip=birth.node_tree.nodes['華瓣 · 末端色']
    tip.inputs[0].default_value=.019
    tip.inputs[1].default_value=(.811,.231,.333,1)
    birth.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.347
    assign(range(467,473),birth)
    assign([473],surface('化生 · 琉璃蓮葉',.123,.224,.31,.227,.23,1.479,(.013,.463,.346)))
    assign([474],surface('化生 · 金色蓮臺',.164,.139,.53,.24,.179,1.491,(1,.472,.093)))
    assign([475],surface('化生 · 真珠蓮實',.318,.104,.54,.294,.17,1.548,(1,.784,.381)))
    assign([363,364,365],surface('華座 · 青玉臺',.102,.138,.533,.463,.354,1.518,(.291,.579,.984)))
    assign([368,369,*range(374,380),383,384,391],surface('花臺 · 金縷寶鈴',.904,.142,.374,.246,.012,1.595,(1,.536,.111)))
    assign([367],goldwork(surface,base[367]))
    assign([370,371,373],surface('花臺 · 摩尼朱玉',.116,.148,.514,.162,.272,1.565,(.718,.012,.059)))
    assign([372],surface('花臺 · 壺門映光',.113,.217,.318,.521,.176,1.51,(1,.361,.184)))
    assign([380],goldwork(surface,base[367],True))
    assign([381],surface('花臺 · 甄叔迦寶',.092,.071,.647,.143,.538,1.693,(.687,.004,.069)))
    assign([382],surface('花臺 · 金剛寶',.041,.049,.482,.161,.829,1.726,(.77,.899,1.)))
    assign([385],surface('花臺 · 真珠網',.105,.158,.613,.418,.166,1.587,(1.,.851,.674)))
