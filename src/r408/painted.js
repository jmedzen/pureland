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
    const mat=new T.ShaderMaterial({
      name:'彩塑三聖 · 柔光彩繪',
      uniforms:{...shared,uGlow:{value:1},uMap:{value:map},uAura:{value:new T.Color(glow)},uLift:{value:lift}},
      vertexShader:`
        attribute vec3 relief408;
        varying vec2 stP;varying vec3 nP,eP,rP;varying float vDepth,hP;
        void main(){
          vec4 w=modelMatrix*vec4(position,1.);
          stP=uv;hP=position.y;rP=relief408;nP=normalize(mat3(modelMatrix)*normal);eP=cameraPosition-w.xyz;
          vec4 q=viewMatrix*w;vDepth=-q.z;gl_Position=projectionMatrix*q;
        }`,
      fragmentShader:`
        varying vec2 stP;varying vec3 nP,eP,rP;varying float vDepth,hP;
        uniform sampler2D uMap;
        uniform vec3 uAura,uFogColor;
        uniform float uGlow,uLift,uFogNear,uFogFar;
        void main(){
          vec3 c=texture2D(uMap,stP).rgb;
          vec3 n=normalize(nP),v=normalize(eP);
          if(!gl_FrontFacing)n=-n;
          float ao=clamp(rP.x,.08,1.),thin=rP.y,cav=rP.z*2.-1.;
          float microAO=clamp(ao*(1.+.24*cav),.12,1.1);
          float aperture=smoothstep(.22,.86,ao);
          // Layered sculptural illumination: clear directional key, cool sky
          // vault, warm lotus-seat upward bounce, and nimbus backlighting.
          vec3 keyDir=normalize(vec3(-.38,.64,.69));
          float key=clamp((dot(n,keyDir)+.32)/1.32,0.,1.);
          float back=clamp((dot(n,normalize(vec3(.2,.18,-1.)))+.35)/1.35,0.,1.);
          float up=.5+.5*n.y,facing=max(0.,dot(n,v)),rim=pow(1.-facing,3.);
          float lotusBounce=clamp(.45-.55*n.y,0.,1.)*(1.-smoothstep(.04,.62,hP));
          vec3 skyFill=mix(vec3(.56,.51,.50),vec3(.76,.82,.90),up)*(.48+.52*microAO);
          vec3 warmBounce=vec3(.34,.22,.14)*lotusBounce*(.35+.65*ao);
          vec3 light=skyFill+warmBounce+vec3(.64,.60,.55)*key*key*(.38+.62*aperture)
            +uAura*(.22+.24*thin)*back*(.45+.55*ao);
          // Chromatic fold depth: recessed folds stay rich in hue, never grey.
          float peakC=max(.001,max(c.r,max(c.g,c.b)));
          vec3 deep=pow(max(c,vec3(.002)),vec3(1.28))*mix(vec3(1.),c/peakC,.32)*vec3(1.05,.96,.93);
          float open=smoothstep(.44,1.12,dot(light,vec3(.3,.5,.2))*microAO);
          vec3 col=mix(deep,c,open)*light*uLift;
          // Undo excess film-curve warming so painted skin, robes and gems stay true.
          col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,.76)*vec3(.955,1.,1.05);
          // Subsurface glow along thin scarves, earlobes, fingers and grazing rims.
          float sss=(.035+.28*rim+.16*thin*back)*(.45+.55*ao);
          col+=c*uAura*sss*uGlow+uAura*rim*.09*ao*uGlow;
          vec3 h=normalize(keyDir+v);
          float nh=max(0.,dot(n,h)),ridge=.65+.55*max(0.,cav);
          col+=vec3(1.,.97,.92)*(.055*pow(nh,20.)+.052*pow(nh,96.)*ridge)*aperture;
          col=mix(col,mix(col,uFogColor,smoothstep(uFogNear,uFogFar,vDepth)),.45);
          gl_FragColor=vec4(col,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      side:T.FrontSide
    });
    mat.defaultAttributeValues.relief408=[1,0,.5];
    return mat;
  }
  function make(T,anchors,original){
    if(!assets)throw Error('彩塑三聖尚未載入');
    const result={},owned=[];
    for(const {key} of anchors){
      const {position,normal,uv,relief,index,image,blob}=assets[key],{size,z:forward,face,halo:[wide,lift,depth]}=fit[key];
      const origin=original.figures.find(f=>f.key===key);
      const g=new T.BufferGeometry();
      g.setIndex(new T.BufferAttribute(index,1));
      g.setAttribute('position',new T.BufferAttribute(position,3));
      g.setAttribute('normal',new T.BufferAttribute(normal,3,true));
      g.setAttribute('uv',new T.BufferAttribute(uv,2,true));
      if(relief)g.setAttribute('relief408',new T.BufferAttribute(relief,3,true));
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
