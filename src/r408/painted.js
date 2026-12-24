// 彩塑三聖. The visitor's own three Smart Mesh statues, a seated Amitabha
// with Guanyin and Shizhi standing. They replace the bodies only: plinth,
// colourful lotus, inner lotus and flower canopy stay where they were.
// The files are packed by src/r408/triad/pack.py and read by packed.js.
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
  // Prepared before the set is chosen, so that the picker can keep the old
  // figures on screen until the new ones are complete.
  async function load(){
    if(assets)return;
    const next={};
    await Promise.all(Object.keys(fit).map(async key=>{
      const {blob,...mesh}=await packed408.parse(paintedGLB408[key]);
      next[key]={...mesh,blob,image:await packed408.decode(blob)};
    }));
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
    const result={},owned=[];
    for(const {key} of anchors){
      const {position,normal,uv,index,image,blob}=assets[key],{size,z:forward,face,halo:[wide,lift,depth]}=fit[key];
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
      body.name=title+' · '+key;texels490.watch(map,blob,g,[body]);
      body.scale.setScalar(size);body.position.z=forward;
      // The same golden nimbus, its rays and its ring of emanations. Only
      // move them up to the new head and behind the deeper back.
      const halo=new T.Mesh(origin.halo.geometry,origin.halo.material);
      halo.renderOrder=origin.halo.renderOrder;
      halo.scale.set(wide,wide,1);halo.position.set(0,lift,depth);
      const ring=statues404.emanations({key});
      halo.add(ring);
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
    result.dispose=()=>{for(const o of owned){if(o.isTexture)texels490.leave(o);o.dispose();}assets=null;};
    return result;
  }
  return {id,title,fit,load,make,get ready(){return !!assets;}};
})();
