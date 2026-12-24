// T0360, 270b22: 又聲聞、菩薩其數難量不可稱說，神智洞達威力自在，能於掌中持一切世界。
// The whole land gathers on a lotus before the visitor's hands: the real pools, roads, groves
// and halls at one five-hundredth, with a point of light where the visitor stands.
// Look at a place in it, touch, and one is there.
TEXT.palm445={t:'神智洞達威力自在，能於掌中持一切世界。',s:'《佛說無量壽經》卷上',place:'掌中世界'};
const palm445=wish442.add((()=>{
  const {T,flowers,motes,chime,smooth,pool,tones}=mind441,K=1/480,HALF=310,STAY=48;
  const uni={...shared,uGrow:{value:0},uShow:{value:0},uSpin:{value:0},uHere:{value:new T.Vector3()},uPick:{value:new T.Vector4(0,0,0,0)}};
  const root=new T.Group();root.name='掌中世界';root.visible=false;scene.add(root);
  const seat=flowers(1,{full:true,pod:.76,rings:5,wide:.14,glass:.9,order:12.1,name:'掌中寶蓮'}),plinths=flowers(3,{glass:.95,low:true,pod:.72,rings:5,order:12.6,name:'掌中三聖華座'});
  const CENTRE=[0,95]; // the plan reaches from the holy ones in the west to the ninth pool
  const RISE=`uniform float uGrow,uSpin;
    vec3 unfold(vec3 p,vec2 at){float k=clamp(uGrow*2.1-length(at)*1.9,0.,1.);k=k*k*(3.-2.*k);return vec3(p.x,p.y*k,p.z);}`;
  const LIT=`vec3 lit(vec3 tint,vec3 n,vec3 v){vec3 L=normalize(vec3(.35,.8,.5));if(dot(n,v)<0.)n=-n;float key=.5+.5*dot(n,L),rim=pow(1.-clamp(dot(n,v),0.,.99999),3.);
    vec3 r=reflect(-v,n);return tint*(.5+.66*key)+mix(tint,vec3(1.,.95,.85),.5)*(rim*.35+.75*pow(max(0.,dot(r,L)),22.));}`;
  let ready=false,at=-1e3,end=-1e3,focus=null,named='',figures=null;
  const places=[];
  function* chart(){
    // The plan is sampled from the same functions that stop a foot at the water.
    const N=LOW?256:448,data=new Uint8Array(N*N*4);
    for(let j=0;j<N;j++){if(j%12===11)yield;for(let i=0;i<N;i++){
      const x=((i+.5)/N*2-1)*HALF+CENTRE[0],z=((j+.5)/N*2-1)*HALF+CENTRE[1],o=(j*N+i)*4;
      const water=Math.max(Math.abs(x),Math.abs(z))<P||inGradePool(x,z);
      data[o]=onRoad(x,z,1.1)?255:0;data[o+1]=water?255:0;data[o+2]=onRoad(x,z,3.4)&&!water?255:0;data[o+3]=255;
    }}
    const t=new T.DataTexture(data,N,N);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;
  }
  function* build(){
    const plan=yield* chart();yield;
    const mesh=(g,m,order,name)=>{const o=new T.Mesh(g,m);o.renderOrder=order;o.frustumCulled=false;o.name=name;root.add(o);return o;};
    const disc=new T.CircleGeometry(HALF,96);disc.rotateX(-Math.PI/2);
    mesh(disc,new T.ShaderMaterial({uniforms:{...uni,uChart:{value:plan}},transparent:true,side:T.DoubleSide,
      vertexShader:`varying vec2 p;varying vec3 w;void main(){p=position.xz;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
      fragmentShader:`uniform sampler2D uChart;uniform float uTime,uGrow,uShow;uniform vec3 uHere;uniform vec4 uPick;varying vec2 p;varying vec3 w;
        void main(){
          float r=length(p)/${HALF}.;vec3 m=texture2D(uChart,p/${2*HALF}.+.5).rgb,v=normalize(cameraPosition-w);
          vec2 c=fract((p+vec2(${CENTRE[0]}.,${CENTRE[1]}.))/24.)-.5;float a=atan(c.x,c.y),l=length(c),fw=length(fwidth(p))/24.;
          float petal=.27+.13*abs(cos(a*4.)),soft=1.-smoothstep(.05,.2,fw),line=(1.-smoothstep(.012,.02+fw*1.5,abs(l-petal)))*soft;
          vec3 glass=mix(vec3(.03,.2,.98),vec3(.04,.46,1.08),smoothstep(petal+.02,petal-.02,l)*soft+.3)+vec3(1.,.72,.3)*line*.6;
          vec3 sky=mix(vec3(.6,1.05,1.5),vec3(.1,.4,1.1),v.y);glass+=sky*.22*pow(1.-max(0.,v.y),2.);
          // the four colours of lotus on still water
          vec2 d=p/7.5,di=floor(d),df=fract(d)-.5;float h=fract(sin(dot(di,vec2(12.99,78.23)))*43758.5);df-=(vec2(h,fract(h*7.7))-.5)*.4;
          float fl=length(df),fa=atan(df.x,df.y),bloom=step(.5,fract(h*3.7))*(1.-smoothstep(.2,.24+fw*2.,fl/(.75+.25*abs(cos(fa*4.)))));
          vec3 lotus=h<.25?vec3(.25,.4,1.1):h<.5?vec3(1.2,.75,.15):h<.75?vec3(1.15,.2,.4):vec3(1.05,1.,1.08);
          vec3 water=mix(vec3(.01,.5,.66),vec3(.1,.86,.94),.5+.25*sin(p.x*.23+uTime*.7)+.25*sin(p.y*.19-uTime*.5))+sky*.2;
          water=mix(water,mix(lotus,vec3(1.3,1.,.4),smoothstep(.09,.02,fl)),bloom);
          vec3 gold=mix(vec3(.98,.55,.07),vec3(1.35,.95,.36),.5+.5*sin(dot(v.xz,vec2(3.,2.))*3.+p.x*.02));
          vec3 col=mix(glass,water,m.g);col=mix(col,vec3(1.1,.5,.62),m.b*(1.-m.r)*.35);col=mix(col,gold,m.r);
          float edge=smoothstep(.955,.975,r);col=mix(col,vec3(1.5,1.,.36),edge);
          float open=uGrow*2.1-r*1.9,front=exp(-pow(open/.09,2.));col+=vec3(1.3,.95,.5)*front*1.2;
          float here=length(p-uHere.xy);col+=vec3(1.5,1.2,.7)*(exp(-pow((here-7.-5.*fract(uTime*.5))/1.6,2.))*(1.-fract(uTime*.5))+exp(-here*here/16.));
          float pick=length(p-uPick.xy);col+=vec3(1.3,1.05,.55)*uPick.w*(exp(-pow((pick-uPick.z)/2.6,2.))+.22*exp(-pick*pick/(uPick.z*uPick.z)));
          gl_FragColor=vec4(col,smoothstep(0.,.05,open)*(1.-smoothstep(.985,1.,r))*mix(.8,.97,max(m.r,edge))*uShow);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}),12.2,'掌中地平');
    yield;
    // Trees, one small jewel crown for each real tree.
    const tree=(()=>{const g=[],add=(o,t)=>{const n=o.index?o.toNonIndexed():o;n.deleteAttribute('uv');n.computeVertexNormals();n.setAttribute('kind445',new T.Float32BufferAttribute(new Float32Array(n.attributes.position.count).fill(t),1));g.push(n);};
      const b=new T.CylinderGeometry(.22,.62,5.4,6,1,true);b.translate(0,2.7,0);add(b,0);
      for(let i=0;i<6;i++){const q=new T.CylinderGeometry(.07,.2,3.6,4,1,true);q.translate(0,1.8,0);q.rotateZ(-1.02);q.rotateY(i*1.047);q.translate(0,3.3+.5*(i%2),0);add(q,0);}
      // Leaves stand on three open tiers, each a cut jewel turned to the light.
      const leaves=LOW?18:46;
      for(let i=0;i<leaves;i++){const u=i/leaves,tier=i%3,a=i*2.39996,r=[3.7,2.7,1.5][tier]*Math.sqrt((Math.floor(i/3)+.6)/(leaves/3)),s=.62+.36*((i*.618)%1);
        const l=new T.OctahedronGeometry(1,0);l.scale(s*.95,s*.42,s*.6);l.rotateZ(-.35);l.rotateY(-a);l.translate(Math.cos(a)*r,[5.2,6.9,8.4][tier]-.12*r*r+.2*Math.sin(i*4.1),Math.sin(a)*r);add(l,1+.999*((i*.377)%1));}
      return mergeGeometries(g);})();
    yield;const sites=realm402.treeSets.flat().filter(([x,,z])=>Math.hypot(x-CENTRE[0],z-CENTRE[1])<HALF*.95),grove=pool(sites.length,tree,new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.DoubleSide,
      vertexShader:RISE+`attribute vec4 at445;attribute vec3 tint445;attribute float kind445;varying vec3 tint,nn,vv;
        void main(){vec3 p=unfold(position*at445.w*vec3(1.,1.25,1.),at445.xz/${HALF}.)+vec3(at445.x,at445.y,at445.z);float leaf=step(.5,kind445),v=fract(kind445);tint=mix(vec3(1.05,.6,.14),mix(tint445,mix(vec3(1.,.8,.4),vec3(.9,1.,1.1),step(.5,v)),.42*step(.72,fract(v*7.3)))*(.72+.62*v),leaf);
          nn=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(p,1.);vv=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:LIT+`uniform float uShow;varying vec3 tint,nn,vv;void main(){gl_FragColor=vec4(lit(tint,normalize(nn),normalize(vv)),.94*uShow);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['at445',4],['tint445',3]],12.3,'掌中寶林');
    sites.forEach(([x,,z,s],i)=>{grove.data.at445.setXYZW(i,x-CENTRE[0],0,z-CENTRE[1],s*1.5);const c=tones[[8,3,0,6,7,4,2][Math.round(Math.abs(x)+Math.abs(z)*.37)%7]];grove.data.tint445.setXYZ(i,c.r,c.g,c.b);});
    grove.g.instanceCount=sites.length;scene.remove(grove.m);root.add(grove.m);grove.m.visible=true;
    // Halls, galleries and the courts of light above.
    yield;const b=mind441.pagodas(0,8),teal=[.03,.56,.6],rose=[1,.36,.46],blue=[.12,.34,1];
    const house=(x,z,s,n,roof,y=0)=>b.tower(x-CENTRE[0],z-CENTRE[1],s,n,roof);
    for(const d of estates404.all)if(Math.hypot(d.x-CENTRE[0],d.z-CENTRE[1])<HALF*.94)house(d.x,d.z,11,2,[blue,teal,rose][d.kind]);
    for(const d of poolTower404.sites)house(d.x,d.z,10,3,teal);
    const [hx,hz]=lecture404.site;for(const s of [-1,1])if(Math.hypot(hx,hz-CENTRE[1])<HALF*1.05)house(s*hx,hz,17,2,s>0?blue:teal);
    house(court.centre.x,court.centre.z+34,8,2,rose);
    mesh(b.done('tint445'),new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.DoubleSide,
      vertexShader:RISE+`attribute vec3 tint445;varying vec3 tint,nn,vv;void main(){tint=tint445;vec3 p=unfold(position,position.xz/${HALF}.);nn=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(p,1.);vv=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:LIT+`uniform float uShow;varying vec3 tint,nn,vv;void main(){gl_FragColor=vec4(lit(tint,normalize(nn),normalize(vv)),uShow);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),12.35,'掌中樓閣');
    // The three holy ones, in light. Seat flowers are drawn with the other flowers.
    yield;figures=new T.InstancedMesh(HOLY_KIT.miniGeo,new T.ShaderMaterial({uniforms:uni,transparent:true,
      vertexShader:`varying vec3 nn,vv;varying float h;void main(){h=position.y;nn=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vv=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:aurum411+`uniform float uShow,uGrow;varying vec3 nn,vv;varying float h;void main(){vec3 n=normalize(nn),v=normalize(vv);vec3 c=gold411(n,v,nn,vec3(.86,.34,.032),.34,.85,1.,.004)*1.1+vec3(.3,.5,.9)*.2*pow(1.-clamp(dot(n,v),0.,.99999),3.);gl_FragColor=vec4(c,uShow*smoothstep(.62,.9,uGrow));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),3);
    figures.renderOrder=12.7;figures.frustumCulled=false;figures.name='掌中三聖';root.add(figures);
    // The air of that world, seen only at its edge.
    mesh(new T.SphereGeometry(HALF*1.02,48,18,0,Math.PI*2,0,Math.PI/2),new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`varying vec3 nn,vv;varying float h;void main(){h=position.y;nn=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vv=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:`uniform float uShow,uGrow;varying vec3 nn,vv;varying float h;void main(){float f=pow(1.-abs(dot(normalize(nn),normalize(vv))),3.4);
        vec3 c=mix(vec3(.45,.8,1.),vec3(1.,.8,.45),pow(f,2.));gl_FragColor=vec4(c*f*.7*uShow*smoothstep(.3,1.,uGrow),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),12.9,'掌中虛空');
    const go=key=>[...roam.stops,...visits402.destinations].find(d=>d.key===key);
    const add=(name,x,z,r,d)=>{if(d)places.push({name,x:x-CENTRE[0],z:z-CENTRE[1],r,d});};
    ponds402.forEach((p,i)=>add(p.name+'蓮池',p.x,p.z,30,go('pool'+(i+1))||{key:'pool'+i,name:p.name,desc:'',sel:'lotus',x:p.x,z:p.z+38.4,yaw:0,pitch:-.16}));
    add('西方三聖',0,-212,46,go('thrones'));add('左講堂',-hx,hz,30,go('songGuanyin'));add('右講堂',hx,hz,30,go('maitreya'));
    add('寶樹光庭',court.centre.x,court.centre.z,32,go('tree'));add('觀池寶樓',0,60,20,go('gallery'));
    for(const [k,n] of [['rotunda','明月圓殿'],['loggia','瓔珞水邸'],['petal','水精華館']]){const d=go(k);if(d)add(n,d.x,d.z,18,d);}
    ready=true;
  }
  let work=null;const make=()=>ready||(work??=build()).next().done;
  const V=new T.Vector3(),o=new T.Vector3(),d=new T.Vector3(),M=new T.Matrix4(),Q=new T.Quaternion(),S=new T.Vector3();
  function call(t){
    while(!make());
    if(t<end&&t>at+1){end=t;return true;}
    d.set(-Math.sin(player.yaw),0,-Math.cos(player.yaw));
    root.position.copy(camera.position).addScaledVector(d,1.32);root.position.y-=.56;root.rotation.y=player.yaw;root.scale.setScalar(K);
    at=t;end=t+3+STAY;named='';
    motes.gather(t,root.position.x,root.position.y,root.position.z,70,1.6,.03,1.6,3);[0,3,5,7].forEach((s,i)=>chime(s,.4,root.position.x,root.position.z,.18*i));
    return true;
  }
  const active=()=>ready&&simT>at+2.6&&simT<end&&roam.ready();
  // Where the line of sight, or the finger, meets the small ground.
  function probe(x=0,y=0){
    V.set(x,y,.5).unproject(camera);o.copy(camera.position);d.copy(V).sub(o).normalize();
    root.updateMatrixWorld();M.copy(root.matrixWorld).invert();o.applyMatrix4(M);d.transformDirection(M);
    if(d.y>-.02)return null;const k=-o.y/d.y,px=o.x+d.x*k,pz=o.z+d.z*k;
    if(Math.hypot(px,pz)>HALF)return null;let best=null,score=1.25;
    for(const p of places){const q=Math.hypot(px-p.x,pz-p.z)/p.r;if(q<score){score=q;best=p;}}
    return best;
  }
  function travel(p){
    if(!p)return false;const t=simT;end=t+.1;chime(9,.5);
    motes.burst(t,root.position.x,root.position.y+.1,root.position.z,60,.5,1.1,.03,1.8,0);
    setTimeout(()=>{if(roam.ready())visits402.travel(p.d);},720);return true;
  }
  addEventListener('keydown',e=>{if(controls404.action?.(e.code)!=='KeyE'&&e.code!=='KeyE'||e.repeat||!active())return;const p=probe();if(p){e.stopImmediatePropagation();e.preventDefault();travel(p);}},true);
  let down=null;
  canvas.addEventListener('pointerdown',e=>{down=active()?{x:e.clientX,y:e.clientY,t:performance.now()}:null;},true);
  canvas.addEventListener('pointerup',e=>{
    if(!down||!active()||Math.hypot(e.clientX-down.x,e.clientY-down.y)>9||performance.now()-down.t>420){down=null;return;}
    const lock=document.pointerLockElement===canvas,p=lock?probe():probe(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);down=null;if(p){e.stopImmediatePropagation();travel(p);}
  },true);
  function update(t,dt){
    seat.begin();plinths.begin();
    const go=smooth(t,end,end+1.6),age=t-at;
    if(!ready||go>=1||age<0){root.visible=false;seat.end();plinths.end();return;}
    if(t<end&&root.position.distanceTo(camera.position)>4.2)end=t;
    root.visible=age>.7;uni.uGrow.value=(reduceMotion?1:smooth(age,.9,4.6))*(1-.6*go);uni.uShow.value=smooth(age,.8,1.7)*(1-go);
    if(root.visible){
      root.position.y+=.00012*Math.sin(t*.9);
      uni.uHere.value.set(player.x-CENTRE[0],player.z-CENTRE[1],0);
      focus=active()?probe():null;const p=uni.uPick.value,k=1-Math.exp(-9*dt);
      if(focus){p.x+=(focus.x-p.x)*(p.w<.05?1:k);p.y+=(focus.z-p.y)*(p.w<.05?1:k);p.z+=(focus.r-p.z)*k;}
      p.w+=((focus?1:0)-p.w)*k;
      const n=focus?.name||'';if(n!==named){named=n;if(n){tip(n+(isTouch?'　輕點前往':'　點一下或按 E 前往'),2600);chime(6,.18);}}
      const grow=smooth(age,2.6,4.8)*(1-go),c=Math.cos(root.rotation.y),s=Math.sin(root.rotation.y);
      holy.forEach((h,i)=>{
        const x=h.x-CENTRE[0],z=h.z-CENTRE[1],big=h.key==='buddha',H=big?78:54,y=big?26:18;
        figures.setMatrixAt(i,M.compose(V.set(x,y,z),Q.identity(),S.setScalar(Math.max(.01,H*grow))));
        plinths.put(root.position.x+K*(x*c+z*s),root.position.y+K*4,root.position.z+K*(z*c-x*s),K*(big?80:56)*grow,.92,uni.uShow.value*grow,t*.1,i===0?8:i===1?5:4,null,t);
      });
      figures.instanceMatrix.needsUpdate=true;
    }
    seat.put(root.position.x,root.position.y-.376*1.12-.012,root.position.z,1.12,.25+.75*smooth(age,.3,2.2),smooth(age,0,1)*(1-go),.1*t,8,null,t*.6);
    seat.end();plinths.end();
  }
  return {key:'palm',char:'界',name:'掌中世界',colour:'#1f9fae',text:'palm445',make,call,update,root,places,probe,travel,get active(){return active();},
    clear(){end=-1e3;},
    stop:{key:'mindPalm',name:'掌中世界',desc:'看定一處，輕觸即至',x:13,z:-55,floor:0,yaw:.1,pitch:-.36}};
})());
mind441.add(palm445);
