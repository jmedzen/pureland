// White nephrite, celadon and gold. Keep the original carving including
// its eyelids, pigment, fiducials and hand lotus. Reuse each vertex buffer
// but give the three statues a separate optical finish and mandorla.
function jadeTriad405(T,anchors,original){
  const result={},mats=new Set(),instances=[];
  const pale='#fff1d7',blue='#366675';
  const inlay=(central,side)=>new T.ShaderMaterial({
    name:'白玉三聖 · 碧琉璃蓮瓣輪光',
    uniforms:{uTime:shared.uTime,bud:{value:+central},tint:{value:new T.Color(central?'#50cca4':side?'#b5b1ff':'#5cd2de')}},
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`varying vec2 xy;
      void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 xy;
      uniform float uTime,bud;
      uniform vec3 tint;
      const float tau=6.2831853;
      float band(float d,float w){float aa=max(fwidth(d)*.62,.0002);return (1.-smoothstep(w,w+aa,abs(d)))*min(1.,w*2./aa);}
      float bell(float d,float w){return exp(-d*d/(w*w));}
      // Fold the radiance into two alternating ranks of rhombic petals.
      // Feather all engraved lines against the projected width of a pixel.
      vec2 petals(vec2 p,float count,float turn){
        float r=length(p);
        float a=fract(atan(p.x,p.y+.00001)*count/tau+.5+turn)-.5;
        float t=(r-.82)/.31;
        float u=clamp(t,0.,1.);
        float width=pow(max(0.,4.*u*(1.-u)),.83)*(.49-.16*u);
        float d=(abs(a)-width)*tau/count;
        float mask=smoothstep(-.015,.02,t)*(1.-smoothstep(.97,1.015,t));
        float lip=band(d,.0031)+.47*band(d+.023,.0018);
        float field=(1.-smoothstep(-.007,.008,d))*(.52+.42*cos(3.9*a)+.28*u);
        return vec2(lip,field)*mask;
      }
      void main(){
        vec2 p=(xy-vec2(0.,.472))/vec2(.45,.531);
        vec2 h=(xy-vec2(0.,.777))/.192;
        float r=length(p),k=length(h);
        float a=atan(p.x,p.y+.00001),b=atan(h.x,h.y+.00001);
        float light=.74+.24*cos(3.*a+uTime*.21)+.12*cos(11.*a-uTime*.31);
        vec2 edge=petals(p,24.,0.)+.63*petals(p*1.11,24.,.5);
        vec2 head=petals(h*.952,16.,0.);
        float wire=band(r-.775,.004)+.68*band(r-.801,.0025)+.6*band(r-.966,.0022)
          +band(k-.75,.011)+band(k-.835,.006)+.9*band(k-1.026,.006);
        float drops=bell(r-.868,.024)*pow(.5+.5*cos(24.*a),12.)+
          bell(k-.944,.036)*pow(.5+.5*cos(16.*b),7.);
        float aura=.53*bell(r,.89)+.18*bell(r-.9,.16)+.42*bell(k,.91)+.29*bell(k-.79,.19);
        float silk=.5+.5*cos(a*72.+1.76*sin(a*12.)+.38*sin(.57*uTime));
        float rays=(.04+.07*bud)*silk*silk*bell(r-1.13,.42);
        vec3 base=mix(tint,vec3(.99,.86,.52),bell(k,.83));
        float gold=min(1.,wire+.86*edge.x+.76*head.x);
        vec3 gem=vec3(1.75,1.13,.41)*light+vec3(.34,.19,.085);
        vec3 col=mix(base*(.83+.23*light),gem,gold)+drops*vec3(1.1,1.2,.93);
        float alpha=(.55+.14*bud)*aura+rays+.24*edge.y+.23*head.y+.74*gold+.5*drops;
        alpha*=smoothstep(-.055,.076,xy.y)*(1.-smoothstep(1.34,1.66,r));
        gl_FragColor=vec4(col,min(.92,alpha));
      }`
  });
  for(const {key,H,x,y,z} of anchors){
    const origin=original.figures.find(f=>f.key===key);
    const central=key==='buddha',left=key==='guanyin';
    const material=HOLY_KIT.holyMat({
      ...central?HOLY_KIT.BUDDHA_COL:HOLY_KIT.BODHI_COL,
      face:pale,skin:'#f9e5cf',robe:central?'#a1dcce':left?'#e5ddff':'#abdeef',
      hair:blue,orn:'#ffd791',scarf:left?'#acd9e5':'#fff1db',opacity:.943,spark:.46
    });
    // Insert only at the last colour conversion, before face shading
    // and aerial perspective. The golden shader stays byte-identical.
    const finalShade='          col *= pfS;';
    if(!material.fragmentShader.includes(finalShade))throw Error('無法套用白玉材質');
    material.fragmentShader=material.fragmentShader.replace(finalShade,`
          // Resolve the details in luminance before tinting the carving.
          // The blue-green depth colour is strongest in the thick folds.
          float carving = dot(max(col, vec3(0.)), vec3(.255,.652,.093));
          float silkJ = is(p,6.) ? 1.-skinW : (is(p,0.)||is(p,7.)||is(p,8.) ? 1.:0.);
          float rimJ = pow(1.-abs(dot(nf,Vv)),2.);
          vec3 jade = mix(vec3(.54,.75,.67),vec3(1.05,1.01,.89),smoothstep(.09,.94,carving));
          vec3 clothJ = mix(uRobe*vec3(.62,.88,.84), uRobe*1.18+vec3(.11,.098,.042),smoothstep(.04,.87,carving));
          vec3 bodyJ = mix(jade,clothJ,silkJ)*(.048+1.12*carving);
          bodyJ += rimJ*vec3(.106,.143,.122)*smoothstep(.12,.5,carving);
          bodyJ += .21*pow(max(dot(normalize(Lk+Vv),nf),0.),36.)*vec3(.99,.91,.73);
          float ivory = 1.-max(max(trim*.98,urna),max(eyeM,mark)*.56);
          if (is(p,2.)) col=col*vec3(.64,.89,.83);
          else if(!is(p,3.)&&!is(p,5.)) col=mix(col,bodyJ,.95*clamp(ivory,0.,1.));
`+finalShade);
    material.name='白玉三聖 · 羊脂白玉';
    mats.add(material);
    const body=new T.Mesh(origin.body.geometry,material);
    body.renderOrder=origin.body.renderOrder;
    const halo=new T.Mesh(origin.halo.geometry,inlay(central,left));
    mats.add(halo.material);
    halo.position.copy(origin.halo.position);halo.renderOrder=origin.halo.renderOrder;
    // Depth shell and hand-held lotus share immutable original buffers.
    for(const child of origin.grp.children){
      if(child===origin.body||child===origin.halo||!child.isMesh)continue;
      body.add(child.clone());
    }
    // Re-seat the ring of emanations locally on each new nimbus. Use
    // an inexpensive view into the original mesh, not another figure bake.
    const src=statueSource404.minis,local=new T.Matrix4().makeScale(1/H,1/H,1/H);
    local.setPosition(-x/H,-y/H,-z/H);
    const fitted=[],m=new T.Matrix4();
    for(let i=0;i<src.count;i++){
      src.getMatrixAt(i,m);m.premultiply(local);
      if(Math.abs(m.elements[12])<.55&&Math.abs(m.elements[14])<.26)fitted.push(m.clone());
    }
    if(fitted.length){
      const ring=new T.InstancedMesh(src.geometry,src.material,fitted.length);
      fitted.forEach((pose,i)=>ring.setMatrixAt(i,pose));
      ring.renderOrder=src.renderOrder;halo.add(ring);
      ring.position.copy(halo.position).multiplyScalar(-1);instances.push(ring);
    }
    result[key]={body,halo};
  }
  result.animate=t=>{for(const {key,x} of anchors)result[key].body.material.uniforms.uGlow.value=1+.039*Math.sin(.6*t+x);};
  result.dispose=()=>{for(const m of mats)m.dispose();for(const inst of instances)inst.dispose();};
  return result;
}
