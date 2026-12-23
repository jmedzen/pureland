// 彩塑三聖. The visitor's own three Smart Mesh statues, a seated Amitabha
// with Guanyin and Shizhi standing. They replace the bodies only: plinth,
// colourful lotus, inner lotus and flower canopy stay where they were.
// The files are packed by src/r408/triad/pack.py.
const painted408=(()=>{
  const T=THREE,id='painted',title='彩塑三聖';
  // Fractions of each seat's own height H. A standing figure is taller than
  // the seated one it follows, so its crown meets Amitabha's shoulder line.
  // face: centre and radius of the head, halo: nimbus scale, lift and depth.
  const fit={
    buddha:{size:1,z:.035,face:[.842,-.105,.168],halo:[1,.062,-.292]},
    guanyin:{size:1.4,z:.02,face:[.88,.005,.105],halo:[1.22,.28,-.285]},
    shizhi:{size:1.4,z:.02,face:[.88,.015,.105],halo:[1.22,.28,-.285]}
  };
  let assets=null;
  function parse(payload){
    const data=bytes406(payload),view=new DataView(data.buffer,data.byteOffset,data.byteLength);
    const u32=i=>view.getUint32(i,true),bin=28+u32(12);
    if(u32(0)!==0x46546c67||u32(4)!==2||u32(8)!==data.length||bin+u32(bin-8)!==data.length)throw Error('三聖 GLB 檔案格式錯誤');
    const doc=JSON.parse(new TextDecoder().decode(data.subarray(20,bin-8)));
    const p=doc.meshes[0].primitives[0],node=doc.nodes[0];
    const kinds={5123:Uint16Array,5122:Int16Array,5125:Uint32Array};
    function values(index,size){
      const a=doc.accessors[index],v=doc.bufferViews[a.bufferView],Type=kinds[a.componentType];
      const step=(v.byteStride||size*Type.BYTES_PER_ELEMENT)/Type.BYTES_PER_ELEMENT;
      const at=data.byteOffset+bin+(v.byteOffset||0);
      // Copy out of the file, so the decoded archive can be released.
      const source=new Type(data.buffer.slice(at,at+a.count*step*Type.BYTES_PER_ELEMENT));
      if(step===size)return source;
      const out=new Type(a.count*size);
      for(let i=0;i<a.count;i++)for(let k=0;k<size;k++)out[i*size+k]=source[i*step+k];
      return out;
    }
    const q=values(p.attributes.POSITION,3),position=new Float32Array(q.length);
    for(let i=0;i<q.length;i++)position[i]=node.translation[i%3]+node.scale[0]*q[i]/65535;
    const image=doc.images[0],v=doc.bufferViews[image.bufferView],start=bin+(v.byteOffset||0);
    return {position,normal:values(p.attributes.NORMAL,3),uv:values(p.attributes.TEXCOORD_0,2),index:values(p.indices,1),
      blob:new Blob([data.slice(start,start+v.byteLength)],{type:image.mimeType})};
  }
  async function decode(blob){
    if(!document.defaultView)return null;
    let image;
    if(typeof createImageBitmap==='function')
      image=await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none',imageOrientation:'none'});
    else{
      const url=URL.createObjectURL(blob);
      try{image=new Image();image.src=url;await image.decode();}finally{URL.revokeObjectURL(url);}
    }
    if(!LOW)return image;
    // A phone keeps a quarter of the texels. Three full maps need 256 MB.
    const copy=document.createElement('canvas');
    copy.width=image.width/2;copy.height=image.height/2;
    const ctx=copy.getContext('2d');
    ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,copy.width,copy.height);
    image.close?.();return copy;
  }
  // Prepared before the set is chosen, so that the picker can keep the old
  // figures on screen until the new ones are complete.
  async function load(){
    if(assets)return;
    const next={};
    for(const key of Object.keys(fit)){
      const {blob,...mesh}=parse(paintedGLB408[key]);
      next[key]={...mesh,image:await decode(blob)};
    }
    assets=next;
  }
  function finish(map,glow,lift){
    return new T.ShaderMaterial({
      name:'彩塑三聖 · 柔光彩繪',
      uniforms:{...shared,uGlow:{value:1},uMap:{value:map},uAura:{value:new T.Color(glow)},uLift:{value:lift}},
      vertexShader:`
        varying vec2 stP;varying vec3 nP,eP;varying float vDepth,hP;
        void main(){
          vec4 w=modelMatrix*vec4(position,1.);
          stP=uv;hP=position.y;nP=normalize(mat3(modelMatrix)*normal);eP=cameraPosition-w.xyz;
          vec4 q=viewMatrix*w;vDepth=-q.z;gl_Position=projectionMatrix*q;
        }`,
      fragmentShader:`
        varying vec2 stP;varying vec3 nP,eP;varying float vDepth,hP;
        uniform sampler2D uMap;
        uniform vec3 uAura,uFogColor;
        uniform float uGlow,uLift,uFogNear,uFogFar;
        void main(){
          vec3 c=texture2D(uMap,stP).rgb;
          vec3 n=normalize(nP),v=normalize(eP);
          if(!gl_FrontFacing)n=-n;
          // The paint keeps its own hue. Light only opens it: a wide key from
          // the front, the clear sky above, the jewel floor below, and the
          // nimbus shining through from behind. No side ever falls to grey.
          float key=clamp((dot(n,normalize(vec3(-.36,.62,.71)))+.55)/1.55,0.,1.);
          float back=clamp((dot(n,normalize(vec3(.2,.18,-1.)))+.35)/1.35,0.,1.);
          float up=.5+.5*n.y,facing=max(0.,dot(n,v)),rim=pow(1.-facing,3.);
          vec3 light=mix(vec3(.83,.795,.80),vec3(.83,.865,.905),up)
            +vec3(.43,.42,.40)*key*key+uAura*.26*back;
          // Colour is richer, not darker, where the folds turn away.
          float open=smoothstep(.86,1.2,dot(light,vec3(.3,.5,.2)));
          vec3 deep=c*mix(vec3(1.),c/max(.001,max(c.r,max(c.g,c.b))),.3);
          vec3 col=mix(deep,c,open)*light*uLift;
          // The film grade warms and enriches the whole world. Undo that much
          // here, so the skin, robes and jewels stay the colours as painted.
          col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,.72)*vec3(.955,1.,1.05);
          // Light soaked into the surface returns at the thin edges.
          col+=c*uAura*(.04+.30*rim)*uGlow;
          col+=uAura*rim*.10*uGlow;
          vec3 h=normalize(normalize(vec3(-.36,.62,.71))+v);
          col+=vec3(1.,.97,.92)*(.05*pow(max(0.,dot(n,h)),22.)+.035*pow(max(0.,dot(n,h)),90.));
          col=mix(col,mix(col,uFogColor,smoothstep(uFogNear,uFogFar,vDepth)),.45);
          gl_FragColor=vec4(col,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      side:T.FrontSide
    });
  }
  function make(T,anchors,original){
    if(!assets)throw Error('彩塑三聖尚未載入');
    const result={},owned=[],src=statueSource404.minis;
    for(const {key,x,y,z,H} of anchors){
      const {position,normal,uv,index,image}=assets[key],{size,z:forward,face,halo:[wide,lift,depth]}=fit[key];
      const origin=original.figures.find(f=>f.key===key);
      const g=new T.BufferGeometry();
      g.setIndex(new T.BufferAttribute(index,1));
      g.setAttribute('position',new T.BufferAttribute(position,3));
      g.setAttribute('normal',new T.BufferAttribute(normal,3,true));
      g.setAttribute('uv',new T.BufferAttribute(uv,2,true));
      g.computeBoundingBox();g.computeBoundingSphere();
      const map=new T.Texture(image);
      map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=LOW?2:8;map.needsUpdate=!!image;
      const central=key==='buddha',body=new T.Mesh(g,finish(map,central?'#ffe0a4':'#ffe3cf',central?1.2:1.03));
      body.name=title+' · '+key;
      body.scale.setScalar(size);body.position.z=forward;
      // The same golden nimbus, its rays and its ring of emanations. Only
      // move them up to the new head and behind the deeper back.
      const halo=new T.Mesh(origin.halo.geometry,origin.halo.material);
      halo.renderOrder=origin.halo.renderOrder;
      halo.scale.set(wide,wide,1);halo.position.set(0,lift,depth);
      const local=new T.Matrix4().makeScale(1/H,1/H,1/H).setPosition(-x/H,-y/H,-z/H-origin.halo.position.z);
      const fitted=[],m=new T.Matrix4();
      for(let i=0;i<src.count;i++){
        src.getMatrixAt(i,m);m.premultiply(local);
        if(Math.abs(m.elements[12])<.55)fitted.push(m.clone());
      }
      const ring=new T.InstancedMesh(src.geometry,src.material,fitted.length);
      fitted.forEach((pose,i)=>ring.setMatrixAt(i,pose));
      ring.renderOrder=src.renderOrder;halo.add(ring);
      const glow=origin.grp.children.find(o=>o.isSprite)?.clone();
      if(glow){glow.position.set(0,.5,.12);halo.add(glow);}
      owned.push(g,map,body.material,ring);
      result[key]={body,halo,face:{y:face[0]*size,z:forward+face[1]*size,r:face[2]*size}};
    }
    result.animate=t=>{
      updateStage5(t);
      for(const {key,x} of anchors)result[key].body.material.uniforms.uGlow.value=1+.06*Math.sin(t*.7+x);
    };
    // The decoded maps go with the figures. Choosing them again decodes anew.
    result.dispose=()=>{for(const o of owned)o.dispose();assets=null;};
    return result;
  }
  return {id,title,fit,load,make,get ready(){return !!assets;}};
})();
