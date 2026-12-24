// T0365, 344b25: 若欲至心生西方者，先當觀於一丈六像在池水上…阿彌陀佛神通如意，於十方國變現自在。
// 或現大身滿虛空中；或現小身丈六八尺。所現之形皆真金色，圓光化佛及寶蓮花，如上所說。
// An image sixteen feet high stands upon the water. While the visitor keeps their eyes on it,
// it grows, and goes on growing until the golden body fills the sky. Looking away it waits.
TEXT.great458={t:'若欲至心生西方者，先當觀於一丈六像在池水上…阿彌陀佛神通如意，於十方國變現自在。或現大身滿虛空中；或現小身丈六八尺。所現之形皆真金色，圓光化佛及寶蓮花，如上所說。',s:'《佛說觀無量壽佛經》第十三觀',place:'丈六像在池水上'};
const greatbody458=wish442.add((()=>{
  const {T,flowers,motes,chime,smooth,tones}=mind441,uni={...shared,uShow:{value:0},uGrow:{value:0},uCall:{value:0},uMap:{value:null},tall0:{value:1},foot0:{value:0}};
  const root=new T.Group();root.name='丈六像 · 大身滿虛空';root.visible=false;scene.add(root);
  const SMALL=4.85,GREAT=94,NEAR=17,FAR=70;
  const vertex=painted=>`invariant gl_Position;${painted?'':'attribute vec3 tint;'}varying vec3 n0,e0,t0,o0;varying vec2 st;
    void main(){vec4 w=modelMatrix*vec4(position,1.);o0=position;n0=normalize(mat3(modelMatrix)*normal);e0=cameraPosition-w.xyz;${painted?'st=uv;t0=vec3(1.);':'st=vec2(0.);t0=tint*tint;'}gl_Position=projectionMatrix*viewMatrix*w;}`;
  // R463. The body is drawn twice, first its depth and then its light, and the second must agree with the
  // first to the last bit. Two different programs may round differently on a graphics card, and the body
  // then falls to pieces. So both passes are now one program, and the first is set back by a little as well.
  const light=(painted,first=false)=>new T.ShaderMaterial({uniforms:{...uni,uFirst:{value:first?1:0}},transparent:!first,colorWrite:!first,depthWrite:true,depthFunc:T.LessEqualDepth,
    polygonOffset:first,polygonOffsetFactor:2,polygonOffsetUnits:32,vertexShader:vertex(painted),
    fragmentShader:`uniform sampler2D uMap;uniform float uFirst,uShow,uGrow,uTime,tall0,foot0;varying vec3 n0,e0,t0,o0;varying vec2 st;
      void main(){
        if(uFirst>.5){gl_FragColor=vec4(1.);return;}
        vec3 c=${painted?'texture2D(uMap,st).rgb':'t0'},n=normalize(n0),v=normalize(e0);if(dot(n,v)<0.)n=-n;
        float l=dot(c,vec3(.3,.55,.15)),robe=${painted?"(1.-smoothstep(.1,.26,c.b/max(c.r,.01)))*(1.-smoothstep(.66,.72,(o0.y-foot0)/tall0))":"0."},hair=${painted?"smoothstep(1.,1.5,c.b/max(c.r,.01))":"0."};
        // R462. The painted folds are cut into the gold as well: their own light and shade bend the surface.
        ${painted?`vec2 px=dFdx(st),py=dFdy(st);float lx=dot(texture2D(uMap,st+px*1.5).rgb-texture2D(uMap,st-px*1.5).rgb,vec3(.4,.5,.1)),ly=dot(texture2D(uMap,st+py*1.5).rgb-texture2D(uMap,st-py*1.5).rgb,vec3(.4,.5,.1));\n        vec3 tx=dFdx(e0),ty=dFdy(e0);tx/=max(length(tx),1e-6);ty/=max(length(ty),1e-6);// where the painting is cut into sheets a sample can fall outside its sheet: no fold is that steep, so leave it out\n        lx*=1.-smoothstep(.03,.07,abs(lx));ly*=1.-smoothstep(.03,.07,abs(ly));float near0=1.-smoothstep(.0005,.0013,max(length(px),length(py)));n=normalize(n+(tx*lx+ty*ly)*(1.6+9.*robe)*near0);`:""}
        float nv=clamp(dot(n,v),0.,.99999),rim=pow(1.-nv,2.4);
        vec3 L=normalize(vec3(-.45,.75,.3)+v*.55),r=reflect(-v,n);
        float d=.5+.5*dot(n,L),low=.5+.5*dot(n,normalize(vec3(.6,-.35,.2)+v*.3));
        // skin of pale gold, robe of red gold, and light that lives under both
        float tone=smoothstep(.2,1.,d)*(.7+.45*smoothstep(.12,.62,l));
        vec3 skin=mix(vec3(.94,.42,.04),mix(vec3(1.06,.6,.08),vec3(1.36,.98,.3),smoothstep(.45,1.,tone)),smoothstep(.05,.55,tone));
        vec3 cloth=mix(vec3(.72,.17,.004),mix(vec3(.92,.33,.006),vec3(1.2,.66,.04),smoothstep(.5,1.,tone)),smoothstep(.1,.7,tone));
        vec3 gold=mix(mix(skin,cloth,robe),vec3(.95,.5,.06)+.35*skin,hair*.8);
        vec3 col=gold*(.7+.38*d)+vec3(1.1,.34,.2)*pow(max(0.,low),5.)*.22;
        float sun=max(0.,dot(r,L));col+=vec3(1.5,1.2,.65)*(pow(sun,9.)*.15+pow(sun,40.)*.62)+vec3(1.45,.95,.35)*rim*.8;
        // 截金: hair-fine leaf laid on the robe, a lattice of six-sided jewels within a ring
        vec3 P=(o0-vec3(0.,foot0,0.))/tall0;vec2 h=vec2(P.x*.92+P.z*.4,P.y+P.z*.62)*mix(12.,62.,uGrow);
        vec2 s3=vec2(1.,1.7320508),h1=mod(h,s3)-s3*.5,h2=mod(h-s3*.5,s3)-s3*.5,hx=dot(h1,h1)<dot(h2,h2)?h1:h2;
        float side=.5-max(abs(hx.x),dot(abs(hx),vec2(.5,.8660254))),wh=max(fwidth(h.x),fwidth(h.y)),show=1.-smoothstep(.1,.34,wh);
        float leaf=1.-smoothstep(.012,.022+wh,side);leaf=max(leaf,.8*(1.-smoothstep(.01,.018+wh,abs(length(hx)-.27))));
        float an=atan(hx.y,hx.x);leaf=max(leaf,.8*(1.-smoothstep(.012,.02+wh,abs(length(hx)-.17*(.72+.28*abs(cos(an*3.)))))));
        col+=vec3(1.5,1.15,.45)*leaf*robe*show*(.13+.6*pow(max(0.,dot(r,L)),3.));
        vec2 heart=vec2(P.x,P.y-.47);col+=vec3(1.3,.95,.42)*exp(-dot(heart,heart)*26.)*(.13+.05*sin(uTime*.7));
        // 身諸毛孔演出光明: a point of light in every pore, each with its own breath
        vec3 g0=(o0-vec3(0.,foot0,0.))/tall0*mix(46.,170.,uGrow),cell=floor(g0),at=fract(g0)-.5;
        float h0=fract(sin(dot(cell,vec3(12.99,78.23,37.72)))*43758.55),wide=fwidth(g0.x)+fwidth(g0.y)+fwidth(g0.z);
        at-=(vec3(h0,fract(h0*17.3),fract(h0*91.7))-.5)*.6;
        float pore=exp(-dot(at,at)*42.)*pow(.50001+.5*sin(uTime*(.5+h0)+h0*40.),3.)*(1.-smoothstep(.5,1.6,wide))*step(.35,h0);
        col+=vec3(1.7,1.4,.8)*pore*.75;
        // light rises through the body, breath after breath
        float wave=pow(.50001+.5*sin((o0.y-foot0)/tall0*9.4-uTime*.55),8.);col+=vec3(.9,.62,.25)*wave*.2;
        float born=1.-smoothstep(0.,.9,uShow);col=mix(col,vec3(1.7,1.35,.75),born);
        gl_FragColor=vec4(col,uShow*mix(.95,.89,uGrow)*mix(1.,.93+.07*rim,uGrow));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const mask=painted=>light(painted,true);
  // the round light behind, with its rays and turning rings
  const halo=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uShow,uTime,uGrow;varying vec2 q;
      void main(){float r=length(q),a=atan(q.y,q.x);if(r>1.)discard;float w=max(fwidth(r),.0015);
        #define ring(R,T) exp(-pow((r-(R))/((T)+w),2.))
        vec3 seven=.5+.5*cos(6.2832*(r*2.1-uTime*.03+vec3(.02,.36,.68)));
        float petals=ring(.74+.035*abs(cos(a*16.)),.004)+ring(.69+.028*abs(cos(a*16.+1.5708)),.003);
        float rays=pow(.50001+.5*cos(a*48.),7.)*.6+pow(.50001+.5*cos(a*24.+uTime*.12),14.);
        float body=(1.-smoothstep(.2,.8,r)),lines=ring(.62,.004)+ring(.645,.0025)+ring(.835,.005)+ring(.86,.003);
        vec3 col=vec3(1.25,.88,.4)*body*.75+mix(vec3(1.3,1.,.55),seven,.55)*(.16+.3*smoothstep(.62,.84,r)*(1.-smoothstep(.84,.86,r)))*step(r,.86);
        col+=vec3(1.5,1.1,.5)*(lines+petals*.8);
        float ray=rays*smoothstep(.84,.9,r)*(1.-smoothstep(.88,1.,r));col+=mix(vec3(1.4,1.1,.6),seven,.4)*ray;
        float al=clamp(.5*body+.34*step(r,.86)+lines+petals*.8+ray*.7,0.,.9);
        gl_FragColor=vec4(col/max(al,.35)*al*1.05,al*uShow);
        gl_FragColor.rgb=col;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));
  halo.renderOrder=-3.3;root.add(halo);
  // 寶蓮花: a seat of three rows. The petals open below the knees and never cover the body.
  const seat=(()=>{
    const p=[],ix=[],U=LOW?4:8,V=LOW?6:14,ROWS=[[15,1.02,.0],[18,.98,.5],[21,.9,0]],n=ROWS.reduce((a,r)=>a+r[0],0);
    for(let j=0;j<=V;j++)for(let i=0;i<=U;i++)p.push(i/U*2-1,j/V,0);
    for(let j=0;j<V;j++)for(let i=0;i<U;i++){const b=j*(U+1)+i;ix.push(b,b+1,b+U+1,b+1,b+U+2,b+U+1);}
    const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
    const leaf=[],hue=[];ROWS.forEach(([c,size,half],k)=>{for(let i=0;i<c;i++){leaf.push((i+half)/c*6.28319,k,size,c);const h=tones[[[8,4],[7,8],[5,8]][k][i%2]];hue.push(h.r,h.g,h.b);}});
    g.setAttribute('leaf462',new T.InstancedBufferAttribute(new Float32Array(leaf),4));g.setAttribute('hue462',new T.InstancedBufferAttribute(new Float32Array(hue),3));g.instanceCount=n;
    const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...uni,uOpen:{value:0}},transparent:true,side:T.DoubleSide,forceSinglePass:true,
      vertexShader:`attribute vec4 leaf462;attribute vec3 hue462;uniform float uOpen,uTime;varying vec2 q;varying vec3 w,c,nn;varying float row;
        // a petal is a curved spoon: out from the heart, then up, with the point turned a little outward
        vec3 petal(float u,float v){float k=leaf462.y,open=mix(1.25,.34-.27*k,uOpen)+.012*sin(uTime*.6+leaf462.x*3.+k);
          float len=(.27+.035*k)*leaf462.z,s=v*len,bend=open+1.15*v-.75*v*v;
          float r=.27+.02*k+s*cos(bend),y=-.115-.012*k+s*sin(bend)*.6;
          float half0=3.14159/leaf462.w*1.34*(r+.03),wide=half0*pow(sin(3.14159*pow(min(1.,v*.93+.07),.72)),.62)*(1.-.0*v);
          float x=u*wide;y+=u*u*wide*.42;r-=u*u*wide*.12;
          return vec3(sin(leaf462.x)*r+cos(leaf462.x)*x,y,cos(leaf462.x)*r-sin(leaf462.x)*x);}
        void main(){q=position.xy;row=leaf462.y;c=hue462;vec3 p=petal(q.x,q.y),a=petal(q.x+.02,q.y)-petal(q.x-.02,q.y),b=petal(q.x,q.y+.02)-petal(q.x,max(0.,q.y-.02));
          nn=normalize(mat3(modelMatrix)*cross(a,b));vec4 z=modelMatrix*vec4(p,1.);w=z.xyz;gl_Position=projectionMatrix*viewMatrix*z;}`,
      fragmentShader:`uniform float uShow,uTime;varying vec2 q;varying vec3 w,c,nn;varying float row;
        void main(){vec3 n=normalize(nn),v=normalize(cameraPosition-w);if(dot(n,v)<0.)n=-n;
          float edge=1.-abs(q.x),fw=fwidth(q.x)+.004,nv=clamp(dot(n,v),0.,.99999),rim=pow(1.-nv,2.);vec3 L=normalize(vec3(-.45,.75,.3)+v*.4),r=reflect(-v,n);
          float d=.5+.5*dot(n,L),vein=pow(.50001+.5*cos(q.x*26.*(1.15-.45*q.y)),7.)*smoothstep(1.,.2,q.y);
          vec3 col=mix(c*1.12,mix(c,vec3(1.35,.98,.86),.62),smoothstep(.15,1.,1.-q.y)*.8)*(.66+.46*d);
          col+=c*vein*.22+vec3(1.3,1.05,.9)*rim*.28+vec3(1.4,1.25,1.05)*pow(max(0.,dot(r,L)),26.)*.55;
          // gold laid along the edge, brightest at the point
          float gild=1.-smoothstep(.045,.06+fw,edge);col=mix(col,vec3(1.38,.92,.22)*(.8+.35*d),gild*.9);
          col+=vec3(1.3,.85,.3)*pow(q.y,6.)*.45;
          gl_FragColor=vec4(col,uShow*mix(.8,.96,max(gild,rim)));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}));
    m.frustumCulled=false;m.renderOrder=-3.05;m.name='大身寶蓮';root.add(m);return m;})();
  let bud=null;
  let body=null,depth=null,show=null;const m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),dir=new T.Vector3(),scale=new T.Vector3();
  function dress(){
    if(!bud){const L=emanation408.levels;bud=new T.InstancedMesh(L[LOW?L.length-1:Math.min(1,L.length-1)],emanation408.ring([],0).material,LOW?28:56);
      bud.frustumCulled=false;bud.renderOrder=-3.2;bud.name='圓光化佛 · 大身';root.add(bud);}
    let source=null;holy.find(h=>h.key==='buddha').grp.traverse(o=>{if(o.isMesh&&o.name==='彩塑三聖 · buddha')source=o;});
    const g=source?source.geometry:emanation408.levels[0];if(body&&body.geometry===g)return true;if(!g)return false;
    if(body){root.remove(body,depth);body.material.dispose();depth.material.dispose();}
    uni.uMap.value=source?source.material.uniforms.uMap.value:null;
    body=new T.Mesh(g,light(!!source));depth=new T.Mesh(g,mask(!!source));depth.renderOrder=-3.12;body.renderOrder=-3.1;body.frustumCulled=depth.frustumCulled=false;body.name='丈六金身';
    g.computeBoundingBox();const b=g.boundingBox;body.userData={y:b.min.y,h:b.max.y-b.min.y};uni.tall0.value=body.userData.h;uni.foot0.value=b.min.y;root.add(depth,body);return true;
  }
  function call(t){
    if(show){if(!show.end)show.end=t;return true;}
    const x=player.x,z=player.z,pool=ponds402.reduce((a,b)=>Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)?b:a);
    const clamp=(p,c)=>c+Math.max(-P+5,Math.min(P-5,p-c));
    if(Math.hypot(clamp(x,pool.x)-x,clamp(z,pool.z)-z)>30){tip('到寶池邊，像在池水上',2600);return false;}
    // Across the water from the visitor, and never in front of the three holy ones.
    let a=Math.atan2(-Math.sin(player.yaw),-Math.cos(player.yaw)),best=null;
    const west=holy.map(h=>Math.atan2(h.x-x,h.z-z)),turn=(p,o)=>Math.atan2(Math.sin(p-o),Math.cos(p-o));
    for(let k=0;k<48;k++){const o=(k%2?-1:1)*Math.ceil(k/2)*.1309,b=a+o;if(z>-205&&west.some(w=>Math.abs(turn(b,w))<.85))continue;
      const px=clamp(x+Math.sin(b)*NEAR,pool.x),pz=clamp(z+Math.cos(b)*NEAR,pool.z),d=Math.hypot(px-x,pz-z);if(d<11||d>40)continue;best={x:px,z:pz,d,a:Math.atan2(px-x,pz-z)};break;}
    if(!best||!dress()){tip('到寶池邊，像在池水上',2600);return false;}
    show={at:t,end:null,k:0,g:0,...best,ox:x,oz:z,toll:0};
    motes.gather(t,best.x,WATER_Y+2.4,best.z,90,5,.09,2.6,2);[0,4,7,9].forEach((s,i)=>chime(s,.5,best.x,best.z,.4*i));
    return true;
  }
  function update(t,dt){
    if(!show){root.visible=false;return;}
    const f=show,age=t-f.at,out=f.end?smooth(t,f.end,f.end+6.5):0;
    if(f.end&&t>f.end+8||Math.hypot(player.x-f.ox,player.z-f.oz)>90){show=null;root.visible=false;return;}
    // Contemplation: the eyes rest on the image and it grows of itself.
    camera.getWorldDirection(dir);v.set(Math.sin(f.a),.12+.3*f.g,Math.cos(f.a)).normalize();const held=Math.hypot(dir.x,dir.z)>.05&&(dir.x*v.x+dir.z*v.z)/Math.hypot(dir.x,dir.z)/Math.hypot(v.x,v.z)>.9;
    if(age>4.2&&!f.end&&(held||f.k>.55))f.k=Math.min(1,f.k+dt/11);
    if(!f.end&&f.k>=1){f.full??=t;if(t-f.full>34)f.end=t;}
    if(f.k*5>f.toll+.5&&f.toll<5){chime([0,2,4,7,9][f.toll],.6,player.x+v.x*9,player.z+v.z*9);f.toll++;}
    const u=smooth(f.k,0,1),g=u*(1-smooth(out,.1,1));f.g=g;
    const d=f.d*Math.pow(FAR/f.d,g),h=SMALL*Math.pow(GREAT/SMALL,g),ex=camera.position.x,ez=camera.position.z,w=1-g;
    // near at hand it stays where it stands on the water; far off it keeps before the visitor
    const x=(f.x*w+(ex+Math.sin(f.a)*d)*g),z=(f.z*w+(ez+Math.cos(f.a)*d)*g),y=WATER_Y+.34*h*.3*(1-g)+g*(.13*h+5.5)+.04*Math.sin(t*.8)*w;
    const face=Math.atan2(ex-x,ez-z),in0=reduceMotion?1:smooth(age,.6,3.4),vis=in0*(1-smooth(out,.82,1));
    uni.uShow.value=vis;uni.uGrow.value=g;root.visible=vis>.003;
    const s=h/body.userData.h;for(const o of [body,depth]){o.scale.setScalar(s);o.position.set(x,y-body.userData.y*s,z);o.rotation.y=face;}
    halo.position.set(x-Math.sin(face)*.26*h,y+.62*h,z-Math.cos(face)*.26*h);halo.rotation.y=face;halo.scale.setScalar(h*(.66+.06*g)*(.4+.6*in0));
    if(bud){q.setFromEuler(new T.Euler(0,face,0));const n=bud.count,c=Math.cos(face),e=Math.sin(face),R=h*(.66+.06*g)*(.4+.6*in0)*.735;
      for(let i=0;i<n;i++){const a=i/n*6.2832+t*.02,sz=h*.062*vis;v.set(Math.sin(a)*R,y+.62*h+Math.cos(a)*R-.5*sz,-.25*h);bud.setMatrixAt(i,m.compose(new T.Vector3(x+v.x*c+v.z*e,v.y,z-v.x*e+v.z*c),q,scale.setScalar(sz)));}
      bud.instanceMatrix.needsUpdate=true;bud.visible=vis>.2;}
    seat.position.set(x,y,z);seat.rotation.y=face;seat.scale.set(h*1.06,h*1.06,h*(1.06-.62*g));seat.material.uniforms.uOpen.value=smooth(age,.4,3.4);
    if(g>.9&&!f.end&&Math.random()<dt*14){const a=Math.random()*6.283,r=3+9*Math.random();motes.one(t,player.x+Math.sin(a)*r,player.feet+7+4*Math.random(),player.z+Math.cos(a)*r,0,-1.1,0,.07,5,2);}
  }
  return {key:'great',char:'佛',name:'丈六金身',colour:'#e8a317',text:'great458',call,update,root,get show(){return show;},clear(){show=null;},
    stop:{key:'mindGreat',name:'丈六金身',desc:'像在池水上，注視即滿虛空',x:-11,z:-40.6,floor:0,yaw:Math.PI,pitch:.1,rise:[.52,4,15]}};
})());
mind441.add(greatbody458);
