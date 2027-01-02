// The selected Smart Poly GLB has a single, untransformed primitive.
// Keep the original normals, UV seams, indices and sRGB base colour.
async function readMaitreya408(T,payload){
  const data=await unpack494.open(await part496.take(packed408.surface(payload))),view=new DataView(data.buffer,data.byteOffset,data.byteLength);
  const u32=i=>view.getUint32(i,true),bin=28+u32(12);
  if(u32(0)!==0x46546c67||u32(4)!==2||u32(8)!==data.length||u32(16)!==0x4e4f534a||
     u32(bin-4)!==0x004e4942||bin+u32(bin-8)!==data.length)throw Error('彌勒 GLB 檔案格式錯誤');
  const doc=JSON.parse(await new Blob([data.subarray(20,bin-8)]).text());
  const p=doc.meshes[0].primitives[0],pbr=doc.materials[p.material].pbrMetallicRoughness;
  if(doc.meshes.length!==1||doc.meshes[0].primitives.length!==1||p.mode!==4)throw Error('彌勒模型結構已變更');
  const g=new T.BufferGeometry();
  function attribute(index,size){
    const a=doc.accessors[index],v=doc.bufferViews[a.bufferView];
    if(v.byteStride||a.sparse||a.componentType!==(size===1?5125:5126)||
       a.type!==(size===1?'SCALAR':'VEC'+size))throw Error('彌勒頂點格式已變更');
    const Type=size===1?Uint32Array:Float32Array;
    const offset=data.byteOffset+bin+(v.byteOffset||0)+(a.byteOffset||0);
    const values=new Type(data.buffer,offset,a.count*size);
    // Detach the retained position and index streams from the large PNG.
    // buffers406 replaces the float normals and UVs with compact arrays.
    return new T.BufferAttribute(index===p.indices||index===p.attributes.POSITION?values.slice():values,size);
  }
  g.setIndex(attribute(p.indices,1));
  g.setAttribute('position',attribute(p.attributes.POSITION,3));
  g.setAttribute('normal',attribute(p.attributes.NORMAL,3));
  g.setAttribute('uv',attribute(p.attributes.TEXCOORD_0,2));
  if(p.attributes._RELIEF!==undefined){
    const ra=doc.accessors[p.attributes._RELIEF],rv=doc.bufferViews[ra.bufferView];
    const roff=data.byteOffset+bin+(rv.byteOffset||0)+(ra.byteOffset||0);
    g.setAttribute('relief408',new T.BufferAttribute(new Uint8Array(data.buffer,roff,ra.count*4).slice(),4,true));
  }
  buffers406.pack(g);
  const image=doc.images[doc.textures[pbr.baseColorTexture.index].source];
  const v=doc.bufferViews[image.bufferView],start=bin+(v.byteOffset||0);
  const base=new T.Texture();
  base.flipY=false;base.wrapS=base.wrapT=T.RepeatWrapping;
  base.colorSpace=T.SRGBColorSpace;
  const blob=payload.full?packed408.kit(payload):new Blob([data.slice(start,start+v.byteLength)],{type:image.mimeType});
  const read=async()=>LOW?packed408.decode(blob):blob.first?packed408.bitmap(await blob.first()):await texels490.half(blob)||packed408.bitmap(blob);
  if(document.defaultView)packed408.later(base,read);
  return {g,base,blob,rough:pbr.roughnessFactor??1,metal:pbr.metallicFactor??1};
}
function maitreyaMaterial408(T,day,asset){
  // The R407 day atlas, warm side window, cool sky return and floor light
  // remain in world space, enriched with Blender-baked raytraced AO, thin-silk
  // subsurface scattering and sculptural cavity relief.
  const mat=new T.ShaderMaterial({
    defines:LOW?{COMPACT403:1}:{},
    uniforms:{...day.uniforms,hAlbedo:{value:asset.base},
      hFactors:{value:new T.Vector2(asset.rough,asset.metal)}},
    vertexShader:`
      attribute vec4 relief408;
      varying vec2 stHall;
      varying vec3 pHall,nHall;
      varying vec4 rHall;
      varying float hHall;
      void main(){
        mat4 world=modelMatrix*instanceMatrix;
        vec4 wp=world*vec4(position,1.);
        pHall=wp.xyz;nHall=normalize(mat3(world)*normal);stHall=uv;rHall=relief408;hHall=position.y;
        gl_Position=projectionMatrix*viewMatrix*wp;
      }`,
    fragmentShader:sunlight404+`
      varying vec2 stHall;
      varying vec3 pHall,nHall;
      varying vec4 rHall;
      varying float hHall;
      uniform sampler2D hAlbedo;
      uniform vec2 hFactors;
      float specHall(vec3 n,vec3 v,vec3 l,float r){
        float k=mix(184.,5.,sqrt(r));
        return pow(max(0.,dot(n,normalize(l+v))),k)*(1.-.76*r);
      }
      void main(){
        vec3 albedo=texture2D(hAlbedo,stHall).rgb;
        float rough=clamp(hFactors.x,.055,1.),metal=hFactors.y;
        float ao=clamp(1.-rHall.x,.08,1.),thin=rHall.y,cav=rHall.z*2.-1.;
        float microAO=clamp(ao*(1.+.24*cav),.14,1.1);
        float aperture=smoothstep(.22,.86,ao);
        vec3 n=normalize(nHall),v=normalize(cameraPosition-pHall);
        vec3 l=normalize(vec3(-.608,.743,-.836)),back=normalize(vec3(.638,.374,1.));
        float shade=shade403(pHall,n);
        float nl=clamp((dot(n,l)+.18)/1.18,0.,1.);
        float rim=pow(max(0.,1.-max(0.,dot(n,v))),3.6);
        vec3 sky=mix(vec3(.34,.22,.16),vec3(.42,.56,.76),.5+.5*n.y)*(.42+.58*microAO);
        float lowH=1.-smoothstep(.02,.46,hHall);
        vec3 lotusBounce=mix(vec3(.30,.18,.12),vec3(.52,.25,.18),lowH)*clamp(.46-.52*n.y+.28*lowH,0.,1.)*(.35+.65*ao);
        vec3 key=vec3(1.32,1.18,1.03)*nl*(1.-.48*shade)*(.35+.65*aperture);
        vec3 kick=vec3(.42,.52,.68)*pow(max(0.,dot(n,back)),1.35)*(.45+.55*ao+.45*thin);
        vec3 diffuse=sky*(.44+.24*uGI404)+lotusBounce+key+kick+.04*microAO;
        vec3 deepAlbedo=pow(max(albedo,vec3(.002)),vec3(1.24))*vec3(1.06,.96,.92);
        vec3 bodyAlbedo=mix(deepAlbedo,albedo,smoothstep(.22,.88,microAO*(.4+.6*nl)));
        vec3 f0=mix(vec3(.042),albedo,metal);
        float ridge=.68+.55*max(0.,cav);
        vec3 spec=vec3(1.,.92,.78)*specHall(n,v,l,rough)*(1.-.5*shade)*aperture*ridge+
                  vec3(.72,.85,1.)*specHall(n,v,back,rough)*ao;
        vec3 env=mix(vec3(.53,.282,.147),vec3(.72,.922,1.18),reflect(-v,n).y*.5+.5)*(.45+.55*ao);
        vec3 c=bodyAlbedo*diffuse*(1.-metal)+f0*(spec*1.75+env*(.38+.58*metal));
        c+=albedo*vec3(1.,.86,.68)*(.19*thin*max(0.,dot(n,back))+.10*rim)*(.45+.55*ao);
        c+=rim*env*(.085+.075*metal)*ao+poolLight404(pHall,n,albedo);
        gl_FragColor=vec4(c,1.);
      }`
  });
  mat.defaultAttributeValues.relief408=[0,0,.5,1];
  return mat;
}
async function installSmilingMaitreya408(T,day,payload,model){
  const {x,y,z,H,yaw}=model,seat=maitreyaSeat404(T,day,model);
  // R496. The seat stands from the beginning. The figure takes it on arrival.
  const out={model,seat,heart:null,tiers:[],load:()=>out.tiers[0],update,get lod(){return out.tiers[0]?.visible?0:4;}};
  async function arrive(text){
  const asset=await readMaitreya408(T,packed408.given(payload,text));
  // Reproduce the trial's fitting in the existing seat frame. The crown
  // reaches y+H, the robe at 1.8% rests 5 cm above y and the body is
  // 55 cm forward of the backplate's axis. Use the same fit for the glow.
  const contact=.018,scale=(H-.05)/(1-contact);
  const fit=new T.Matrix4().makeScale(scale/H,scale/H,scale/H);
  fit.setPosition(0,(.05-contact*scale)/H,.55/H);
  asset.g.attributes.position.applyMatrix4(fit);
  asset.g.computeBoundingBox();asset.g.computeBoundingSphere();
  const m=new T.InstancedMesh(asset.g,maitreyaMaterial408(T,day,asset),1);
  const pose=new T.Object3D();
  pose.rotation.y=yaw;pose.position.set(x,y,z);pose.scale.setScalar(H);pose.updateMatrix();
  m.name='彌勒菩薩 · 微笑';m.setMatrixAt(0,pose.matrix);m.computeBoundingSphere();
  scene.add(m);day.cast(m);texels490.watch(asset.base,asset.blob,asset.g,[m]);
  const heart=glowSprite('#ffe194',1.17,2.08,.47);
  heart.position.set(0,.506,.11).applyMatrix4(fit).applyMatrix4(pose.matrix);
  scene.add(heart);out.heart=heart;out.tiers.push(m);day.invalidate?.();
  }
  function update(eye){
    seat.update(eye);
    const m=out.tiers[0];if(!m)return;
    const r=Math.hypot(eye.x-x,eye.z-z,Math.max(0,y-eye.y,eye.y-y-H));
    m.visible=r<=285;out.heart.visible=r<55;
  }
  await part496.when(packed408.surface(payload),4,arrive);
  return out;
}
