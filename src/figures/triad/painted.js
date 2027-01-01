// One painted triad. Load the complete set before attaching any body to its seat.
// These are the same three meshes used by the world and by the close-up views.
const statues404=await(async()=>{
  const T=THREE,id='painted',title='彩塑三聖';
  // Fractions of each seat's own height H. A standing figure is taller than
  // the seated one it follows, so its crown meets Amitabha's shoulder line.
  // face: centre and radius of the head, halo: nimbus scale, lift and depth.
  const fit={
    buddha:{size:1,z:.035,face:[.842,-.105,.168],halo:[1,.062,-.292]},
    guanyin:{size:1.4,z:.02,face:[.88,.005,.105],halo:[1.22,.28,-.285]},
    shizhi:{size:1.4,z:.02,face:[.88,.015,.105],halo:[1.22,.28,-.285]}
  };
  // All poses are in nimbus space. Each ring follows its own face as it turns.
  function emanations(central){
    const poses=[];
    function arc(n,sweep,start,rx,ry,y,z,size){
      for(let k=0;k<n;k++){
        const a=Math.PI*((k+.5)*sweep/n+start);
        poses.push(new T.Matrix4().makeScale(size,size,size)
          .setPosition(Math.cos(a)*rx,y+Math.sin(a)*ry,z));
      }
    }
    if(central){
      arc(LOW?14:20,1.7,-.35,.47*.92,.52*.92,.44,.03,.07);
      arc(LOW?9:14,1.6,-.3,.47*.78,.52*.78,.44,.025,.05);
      arc(LOW?9:13,1,0,.178,.178,.78,.035,.032);
    }else{
      arc(LOW?8:11,1,0,.178,.178,.78,.035,.034);
      arc(LOW?18:28,1.6,-.3,.43,.48,.44,.03,.055);
    }
    return emanation408.ring(poses,7);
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
  const assets=await Promise.all(holy.map(async({key})=>{
    const mesh=await packed408.parse(paintedGLB408[key]);
    return {...mesh,image:await packed408.decode(mesh.blob)};
  }));
  for(const [i,seat] of holy.entries()){
    const {key,x,y,z,H,halo}=seat;
    const {position,normal,uv,relief,index,image,blob}=assets[i];
    const {size,z:forward,face,halo:[wide,lift,depth]}=fit[key];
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
    halo.scale.set(wide,wide,1);halo.position.set(0,lift,depth);
    halo.add(emanations(central));
    const grp=new T.Group();
    grp.name=body.name;grp.position.set(x,y,z);grp.scale.setScalar(H);
    grp.add(body,halo);scene.add(grp);
    Object.assign(seat,{grp,body,face:{y:face[0]*size,z:forward+face[1]*size,r:face[2]*size}});
  }
  function update(t){
    facing408.update(t);
    for(const {body,x} of holy)body.material.uniforms.uGlow.value=1+.06*Math.sin(t*.7+x);
  }
  // The inspection hook is read-only. A previously saved style cannot replace a figure.
  return Object.freeze({selected:id,choices:Object.freeze([Object.freeze({id,title})]),update});
})();
