// Shared by the game and local inspection tools. Keep native four-sided faces until the draw upload.
async function treeRenderer408(payload,prepared){
  const T=THREE
  const family=sanctuary403.orchard.groups[1]
  const meshes=family.group.filter(m=>m.userData.lod404<2)
  const source=meshes.map(m=>m.geometry)
  const proxies=meshes.map(m=>daylight403.pair.filter(([a])=>a===m).map(([,b])=>b))
  const baseMaterial=meshes[0].material
  let active='base',epoch=0
  const {cache,geometry,unpack,layer}=prepared?.decoder||quadDecoder408(payload,source[1].userData.fruit404)
  const layers=new Map()
  if(prepared)layers.set('ctrl',Promise.resolve(source[1]))
  const surface=await unpack(payload.atlas)
  const atlas=new T.DataTexture(new Uint8Array(surface),512,512,T.RGBAFormat,T.UnsignedByteType)
  atlas.colorSpace=T.NoColorSpace;atlas.magFilter=T.LinearFilter
  atlas.minFilter=T.LinearMipmapLinearFilter;atlas.generateMipmaps=true;atlas.needsUpdate=true
  const program=baseMaterial.fragmentShader
    .replace('float shaftWeight=',__STEM__+'\n    float shaftWeight=')
    .replace('float wave=vTex.x;', 'float wave=flute408;')
    .replace('float line=abs(vTex.y);','float line=abs(channel408);')
    .replace('float feather=min(fwidth(vTex.y),.025);','float feather=min(fwidth(channel408),.032);')
    .replace('abs(vTex.x-.379)','abs(flute408-.379)')
    .replace('r*6.+1.-closeup','r*6.+1.-closeup+.83*shaftWeight')
    .replace('shaft?0.:.113','shaft?0.:abs(organ-5.)<.45?.012:.113')
    .replace('c+=lamp.rgb*lamp.w*','c+=lamp.rgb*lamp.w*(organ>5.5?.46:organ>4.5?.73:1.)*')
    .replace('uniform vec4 uFruitAnchor404','uniform sampler2D uQFacet408;\n  uniform vec4 uFruitAnchor404')
    .replace('float closeup=1.-smoothstep(10.,42.,dist);',`
    float decor408=-1.,vaseHeight408=vTex.y;
    vec3 vaseAxis408=vGemX.xyz;
    vec3 bakedPoint408=vec3(2.*vTex-1.,vGemX.w);
    if(cut){
      mat3 local408=mat3(vGemX.xyz,vGemY.xyz,cross(vGemX.xyz,vGemY.xyz));
      vec3 eye408=transpose(local408)*V;
      vec2 here408=vTex;
      vec4 top408=texture2D(uQFacet408,here408);
      float sign408=dot(face,local408[2])<0.?-1.:1.;
      float diff408=sign408*top408.a*.54-vGemX.w;
      vec2 step408=clamp(eye408.xy*vec2(.5,.29189)*diff408*sign(eye408.z)/max(abs(eye408.z),.28),vec2(-.083),vec2(.083));
      vec2 uv408=clamp(here408+step408,vec2(.001),vec2(.999));
      vec4 sample408=texture2D(uQFacet408,uv408);
      vec3 detail408=sample408.rgb*2.-1.;
      detail408.z*=sign408;
      vec3 baked408=normalize(local408*detail408);
      float valid408=smoothstep(.01,.12,sample408.a)*smoothstep(-.036,.08,dot(baked408,V));
      face=normalize(mix(face,baked408,valid408));
      bakedPoint408=mix(bakedPoint408,vec3(uv408*2.-1.,sign408*sample408.a*.54),valid408);
    }
    float closeup=1.-smoothstep(10.,42.,dist);`)
    .replace('vec3 p=vec3(2.*vTex-1.,vGemX.w);','vec3 p=bakedPoint408;')
  if(!program.includes('vec3 p=bakedPoint408'))throw Error('找不到寶葉材質')
  const pVS=baseMaterial.vertexShader.replace('gl_Position=projectionMatrix*viewMatrix*w;',__VERT__+'\ngl_Position=projectionMatrix*viewMatrix*w;')
  const pFS=program.replace('if(!cut)c+=tint',__VASE__+'if(!cut)c+=tint').replace('if(vStone.x>-.5){',__FRAG__+'\nif(vStone.x>-.5){')
  if(!pVS.includes('Conservative convex hull')||!pFS.includes('Intersect the exact original'))throw Error('找不到瓔珞材質')
  const material=new T.ShaderMaterial({vertexShader:pVS,fragmentShader:pFS,uniforms:{...baseMaterial.uniforms,uQFacet408:{value:atlas}},defines:{...baseMaterial.defines},side:baseMaterial.side})
  material.defaultAttributeValues=baseMaterial.defaultAttributeValues

  const lensVS='varying vec2 vVase408;\nattribute float qUnit408;\n'+pVS.replace('gl_Position=projectionMatrix*viewMatrix*w;',__LENS_V__+'\ngl_Position=projectionMatrix*viewMatrix*w;')
  const lensFS='varying vec2 vVase408;\n'+pFS.replace('vec3 crystal404(',__PROBE__+'\nvec3 crystal404(').replace(/if\(cut\)\{\s*mat3 local408[\s\S]*?float closeup=1.-smoothstep/,__LENS_F__+'\n    float closeup=1.-smoothstep')
  if(!lensFS.includes('qPlanes408(surface'))throw Error('切面解析未完成')
  const lens=new T.ShaderMaterial({vertexShader:lensVS,fragmentShader:lensFS,uniforms:material.uniforms,defines:{...material.defines},side:material.side})
  // A separate range lets only the small curved vases write ray-correct
  // depth. Early depth rejection remains enabled on all crystal foliage.
  const vessel=new T.ShaderMaterial({vertexShader:lensVS,fragmentShader:lensFS,
    uniforms:material.uniforms,defines:{...lens.defines,VESSEL408:1},side:lens.side})
  const exact=[lens,vessel]
  let precise
  async function jewels(){
    if(precise)return precise
    const g=await layer('near'),v=g.attributes.position,uv=g.attributes.uv,unit=new Uint16Array(v.count)
    const {off,n}=payload.near.meta.groups.gem
    let start=off,count=0
    for(let j=off;j<off+n;j++){
      if(uv.getX(j)!==.5||uv.getY(j)!==.5)continue
      const d=Math.hypot(v.getX(j)-v.getX(j+1),v.getY(j)-v.getY(j+1),v.getZ(j)-v.getZ(j+1))/1.052
      if(d>.39||d<.01||![6,8].includes(j-start))throw Error('寶葉局部座標')
      unit.fill(Math.round(d*65535),start,j+2)
      count++;j++;start=j+1
    }
    if(count!==1708)throw Error('寶葉數量')
    g.attributes={...g.attributes,qUnit408:new T.BufferAttribute(unit,1,true)}
    const {first,count:faces}=payload.near.meta.groups.fruit
    const startAt=first*6,endAt=startAt+faces*6
    g.addGroup(0,startAt,0)
    g.addGroup(startAt,endAt-startAt,1)
    if(endAt<g.index.count)g.addGroup(endAt,g.index.count-endAt,0)
    if(typeof buffers406!=='undefined')buffers406.pack(g)
    precise=g
    return g
  }
  async function choose(k){
    const id=++epoch
    const tag=k==='polish'||k==='lens'?'ctrl':k
    const arr=k==='base'?source:await Promise.all([k==='lens'?jewels():geometry(tag),(async()=>{
      const m=tag==='high'?'ctrl':tag
      if(!layers.has(m))layers.set(m,layer(m))
      return await layers.get(m)
    })()])
    if(id!==epoch)return false
    const mat=k==='lens'||k==='polish'||k==='high'?material:baseMaterial
    for(let i=0;i<meshes.length;i++){
      const o=meshes[i],g=arr[i]
      if(k!=='base'&&typeof buffers406!=='undefined')buffers406.pack(g)
      if(o.geometry!==g){
        o.geometry=g
        for(const m of proxies[i])m.geometry=g
      }
      o.material=k==='lens'&&i===0?exact:mat
    }
    active=k
    // Discard reflections and temporal history from the preceding model.
    MIRROR.invalidate();RT.reset=true;lens404.reset()
    return true
  }
  function releaseNear(){
    if(active!=='polish'||!precise)return
    // Near owns its vertex data. Never dispose the shared control cage.
    precise.dispose();precise=undefined
    cache.delete('near')
    for(const m of exact)m.dispose()
  }
  return {choose,releaseNear,get active(){return active},meshes,source,atlas,material,proxies,cache}
}
