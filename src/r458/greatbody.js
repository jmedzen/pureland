// T0365, 344b25: 若欲至心生西方者，先當觀於一丈六像在池水上…阿彌陀佛神通如意，於十方國變現自在。
// 或現大身滿虛空中；或現小身丈六八尺。所現之形皆真金色，圓光化佛及寶蓮花，如上所說。
// An image sixteen feet high stands upon the water. While the visitor keeps their eyes on it,
// it grows, and goes on growing until the golden body fills the sky. Looking away it waits.
TEXT.great458={t:'若欲至心生西方者，先當觀於一丈六像在池水上…阿彌陀佛神通如意，於十方國變現自在。或現大身滿虛空中；或現小身丈六八尺。所現之形皆真金色，圓光化佛及寶蓮花，如上所說。',s:'《佛說觀無量壽佛經》第十三觀',place:'丈六像在池水上'};
const mix458=(a,b,k)=>a+(b-a)*k;
const greatbody458=wish442.add((()=>{
  const {T,flowers,motes,chime,smooth,tones}=mind441,uni={...shared,uShow:{value:0},uGrow:{value:0},uCall:{value:0},uMap:{value:null},tall0:{value:1},foot0:{value:0}};
  const root=new T.Group();root.name='丈六像 · 大身滿虛空';root.visible=false;scene.add(root);
  const SMALL=4.85,GREAT=520,NEAR=17,FAR=340;
  const vertex=painted=>`${painted?'':'attribute vec3 tint;'}varying vec3 n0,e0,t0,o0;varying vec2 st;
    void main(){vec4 w=modelMatrix*vec4(position,1.);o0=position;n0=normalize(mat3(modelMatrix)*normal);e0=cameraPosition-w.xyz;${painted?'st=uv;t0=vec3(1.);':'st=vec2(0.);t0=tint*tint;'}gl_Position=projectionMatrix*viewMatrix*w;}`;
  const light=painted=>new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,depthFunc:T.LessEqualDepth,vertexShader:vertex(painted),
    fragmentShader:`uniform sampler2D uMap;uniform float uShow,uGrow,uTime,tall0,foot0;varying vec3 n0,e0,t0,o0;varying vec2 st;
      void main(){
        vec3 c=${painted?'texture2D(uMap,st).rgb':'t0'},n=normalize(n0),v=normalize(e0);if(dot(n,v)<0.)n=-n;
        float l=dot(c,vec3(.3,.55,.15)),nv=max(0.,dot(n,v)),rim=pow(1.-nv,2.4);
        // true gold throughout: the carving is kept, the colours become light
        vec3 L=normalize(vec3(-.45,.75,.3)+v*.55),r=reflect(-v,n);
        float d=.5+.5*dot(n,L),low=.5+.5*dot(n,normalize(vec3(.6,-.35,.2)+v*.3)),tone=smoothstep(.22,1.,d)*(.62+.5*smoothstep(.1,.8,l));
        vec3 gold=mix(vec3(.9,.3,.018),mix(vec3(1.,.47,.03),vec3(1.34,.92,.2),smoothstep(.5,1.,tone)),smoothstep(.08,.62,tone));
        vec3 col=gold*(.7+.36*d)+vec3(1.1,.34,.2)*pow(low,5.)*.2;
        // burnished light on every fold, and the soft light that comes from within
        float sun=max(0.,dot(r,L));col+=vec3(1.5,1.2,.65)*(pow(sun,9.)*.16+pow(sun,46.)*.6)+vec3(1.4,.85,.25)*rim*.7;
        vec2 heart=vec2(o0.x/tall0,(o0.y-foot0)/tall0-.47);col+=vec3(1.3,.95,.42)*exp(-dot(heart,heart)*26.)*(.2+.05*sin(uTime*.7));
        // 身諸毛孔演出光明: a point of light in every pore, each with its own breath
        vec3 g0=(o0-vec3(0.,foot0,0.))/tall0*mix(46.,170.,uGrow),cell=floor(g0),at=fract(g0)-.5;
        float h0=fract(sin(dot(cell,vec3(12.99,78.23,37.72)))*43758.55),wide=fwidth(g0.x)+fwidth(g0.y)+fwidth(g0.z);
        at-=(vec3(h0,fract(h0*17.3),fract(h0*91.7))-.5)*.6;
        float pore=exp(-dot(at,at)*42.)*pow(.5+.5*sin(uTime*(.5+h0)+h0*40.),3.)*(1.-smoothstep(.5,1.6,wide))*step(.35,h0);
        col+=vec3(1.7,1.4,.8)*pore*.75;
        // light rises through the body, breath after breath
        float wave=pow(.5+.5*sin((o0.y-foot0)/tall0*9.4-uTime*.55),8.);col+=vec3(.9,.62,.25)*wave*.2;
        float born=1.-smoothstep(0.,.9,uShow);col=mix(col,vec3(1.7,1.35,.75),born);
        gl_FragColor=vec4(col,uShow*mix(.95,.88,uGrow));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const mask=painted=>new T.ShaderMaterial({uniforms:uni,colorWrite:false,vertexShader:vertex(painted),fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
  // the round light behind, with its rays and turning rings
  const halo=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uShow,uTime,uGrow;varying vec2 q;
      void main(){float r=length(q),a=atan(q.y,q.x);if(r>1.)discard;float w=max(fwidth(r),.0015);
        #define ring(R,T) exp(-pow((r-(R))/((T)+w),2.))
        vec3 seven=.5+.5*cos(6.2832*(r*2.1-uTime*.03+vec3(.02,.36,.68)));
        float petals=ring(.74+.035*abs(cos(a*16.)),.004)+ring(.69+.028*abs(cos(a*16.+1.5708)),.003);
        float rays=pow(.5+.5*cos(a*48.),7.)*.6+pow(.5+.5*cos(a*24.+uTime*.12),14.);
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
  const seat=flowers(3,{glass:.88,order:-3.05,name:'大身寶蓮'});let bud=null;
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
    if(!show){root.visible=false;seat.begin();seat.end();return;}
    const f=show,age=t-f.at,out=f.end?smooth(t,f.end,f.end+6.5):0;
    if(f.end&&t>f.end+8||Math.hypot(player.x-f.ox,player.z-f.oz)>90){show=null;root.visible=false;seat.begin();seat.end();return;}
    // Contemplation: the eyes rest on the image and it grows of itself.
    camera.getWorldDirection(dir);v.set(Math.sin(f.a),.12+.3*f.g,Math.cos(f.a)).normalize();const held=Math.hypot(dir.x,dir.z)>.05&&(dir.x*v.x+dir.z*v.z)/Math.hypot(dir.x,dir.z)/Math.hypot(v.x,v.z)>.9;
    if(age>4.2&&!f.end&&(held||f.k>.55))f.k=Math.min(1,f.k+dt/11);
    if(!f.end&&f.k>=1){f.full??=t;if(t-f.full>34)f.end=t;}
    if(f.k*5>f.toll+.5&&f.toll<5){chime([0,2,4,7,9][f.toll],.6,player.x+v.x*9,player.z+v.z*9);f.toll++;}
    const u=smooth(f.k,0,1),g=u*(1-smooth(out,.1,1));f.g=g;
    const d=f.d*Math.pow(FAR/f.d,g),h=SMALL*Math.pow(GREAT/SMALL,g),ex=camera.position.x,ez=camera.position.z,w=1-g;
    // near at hand it stays where it stands on the water; far off it keeps before the visitor
    const x=(f.x*w+(ex+Math.sin(f.a)*d)*g),z=(f.z*w+(ez+Math.cos(f.a)*d)*g),y=WATER_Y+.34*h*.3*(1-g)+g*14+.04*Math.sin(t*.8)*w;
    const face=Math.atan2(ex-x,ez-z),in0=reduceMotion?1:smooth(age,.6,3.4),vis=in0*(1-smooth(out,.82,1));
    uni.uShow.value=vis;uni.uGrow.value=g;root.visible=vis>.003;
    const s=h/body.userData.h;for(const o of [body,depth]){o.scale.setScalar(s);o.position.set(x,y-body.userData.y*s,z);o.rotation.y=face;}
    halo.position.set(x-Math.sin(face)*.26*h,y+.62*h,z-Math.cos(face)*.26*h);halo.rotation.y=face;halo.scale.setScalar(h*(.66+.06*g)*(.4+.6*in0));
    if(bud){q.setFromEuler(new T.Euler(0,face,0));const n=bud.count,c=Math.cos(face),e=Math.sin(face),R=h*(.66+.06*g)*(.4+.6*in0)*.735;
      for(let i=0;i<n;i++){const a=i/n*6.2832+t*.02,sz=h*.062*vis;v.set(Math.sin(a)*R,y+.62*h+Math.cos(a)*R-.5*sz,-.25*h);bud.setMatrixAt(i,m.compose(new T.Vector3(x+v.x*c+v.z*e,v.y,z-v.x*e+v.z*c),q,scale.setScalar(sz)));}
      bud.instanceMatrix.needsUpdate=true;bud.visible=vis>.2;}
    seat.begin();seat.put(x,y-mix458(.13,.1,g)*h,z,h*mix458(.8,.47,g),smooth(age,.4,3),vis,.02*t,4,null,t*.4);seat.put(x,y-.09*h,z,h*mix458(.62,.4,g),smooth(age,.9,3.6),vis,.4-.02*t,2,null,t*.4+1);seat.end();
    if(g>.9&&!f.end&&Math.random()<dt*14){const a=Math.random()*6.283,r=3+9*Math.random();motes.one(t,player.x+Math.sin(a)*r,player.feet+7+4*Math.random(),player.z+Math.cos(a)*r,0,-1.1,0,.07,5,2);}
  }
  return {key:'great',char:'佛',name:'丈六金身',colour:'#e8a317',text:'great458',call,update,root,get show(){return show;},clear(){show=null;},
    stop:{key:'mindGreat',name:'丈六金身',desc:'像在池水上，注視即滿虛空',x:-11,z:-40.6,floor:0,yaw:Math.PI,pitch:.1,rise:[.52,4,15]}};
})());
mind441.add(greatbody458);
