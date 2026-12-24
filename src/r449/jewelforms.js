// T0365, 343a05: 一一寶珠有八萬四千光，一一光作八萬四千異種金色，一一金色遍其寶土，處處變化，
// 各作異相；或為金剛臺，或作真珠網，或作雜花雲，於十方面隨意變現，施作佛事。
// R465: made again from the beginning. One jewel shines first. Its light reaches out over the land and the
// forms gather out of that light one after another: a terrace of adamant, a net of pearls overhead, a sea of
// flowers. Each goes back into light before the next one comes. The jewel itself never leaves.
TEXT.forms449={t:'一一寶珠有八萬四千光，一一光作八萬四千異種金色，一一金色遍其寶土，處處變化，各作異相；或為金剛臺，或作真珠網，或作雜花雲，於十方面隨意變現，施作佛事。',s:'《佛說觀無量壽佛經》第七觀',place:'珠光變現'};
const forms449=wish442.add((()=>{
  const {T,chime,smooth}=mind441,uni={...shared,uJewel:{value:new T.Vector3()}},DIST=58;
  const root=new T.Group();root.name='珠光變現';root.visible=false;scene.add(root);
  let ready=false,show=null,forms=[],STEP=[],jewel,rays,field;
  const quad=(vertex,fragment,extra,order,name)=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{...uni,...extra},transparent:true,depthWrite:false,vertexShader:vertex,fragmentShader:fragment+`
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));m.frustumCulled=false;m.renderOrder=order;m.name=name;root.add(m);return m;};
  const face='uniform float uSize;varying vec2 q;varying vec3 w;void main(){q=position.xy;vec4 c=viewMatrix*vec4((modelMatrix*vec4(0.,0.,0.,1.)).xyz,1.);c.xy+=q*uSize;w=(vec4(c.xyz-viewMatrix[3].xyz,0.)*viewMatrix).xyz;gl_Position=projectionMatrix*c;}';
  function* build(){
    // 八萬四千光: beams of many golds, drawn as one fan, fine near the jewel and wide where they end.
    rays=quad(face,`uniform float uTime,uPower,uReach;varying vec2 q;varying vec3 w;
      float h1(float n){return fract(sin(n*91.7)*43758.5);}
      float beams(float a,float n,float turn,float r){float x=(a/6.28318+.5)*n+turn,i=floor(x),f=fract(x)-.5,h=h1(mod(i,n)+n);float len=.3+.7*h;return exp(-f*f*(14.+60.*h1(i+3.)))*(.25+.75*h)*(1.-smoothstep(len*.35,len,r))*(.7+.3*sin(uTime*(.3+h)+h*30.));}
      void main(){float r=length(q),a=atan(q.y,q.x);if(r>1.)discard;
        float out0=1.-smoothstep(uReach-.3,uReach,r);
        float b=beams(a,42.,uTime*.006,r)+.8*beams(a+.02,97.,-uTime*.009,r*1.1)+.55*beams(a,211.,uTime*.012,r*1.25);
        vec3 gold=mix(vec3(1.5,.98,.36),vec3(1.5,1.32,.92),h1(floor((a/6.28318+.5)*42.)));vec3 seven=.62+.4*cos(6.28318*(a*.9549+r*.6+vec3(0.,.33,.67)));
        float core=exp(-r*r*900.)*.0+exp(-r*20.)*1.1,al=(b*.34*exp(-r*1.7)*smoothstep(.0,.045,r)+core)*out0*(1.-smoothstep(.7,1.,r))*uPower;
        if(al<.003)discard;gl_FragColor=vec4(mix(gold,seven*1.35,.28*smoothstep(.1,.8,r)),clamp(al,0.,.9));`,{uSize:{value:58},uPower:{value:0},uReach:{value:0}},6.44,'寶珠 · 八萬四千光');
    // The jewel: a clear sphere with a flame of gold in it. It is worked out in the shader, so its edge is perfect.
    jewel=quad(face,jewel465.ENV+`uniform float uTime,uPower,uSize;varying vec2 q;varying vec3 w;
      void main(){float r2=dot(q,q),px=fwidth(q.x);if(r2>1.)discard;
        vec3 c=(viewMatrix*vec4(0.)).xyz;vec3 v=normalize(cameraPosition-w);vec3 X=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x),Y=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
        float z=sqrt(1.-r2);vec3 n=normalize(X*q.x+Y*q.y+v*z),sun=normalize(vec3(.35,.8,.5));float fr=.06+.94*pow(1.-clamp(z,0.,.9999),4.);
        vec3 t=refract(-v,n,.66),P=n+t*(-2.*dot(n,t));vec3 back=env465(refract(t,-normalize(P),1.52)==vec3(0.)?reflect(t,-P):refract(t,-normalize(P),1.52));
        // three-sided flame turning slowly inside
        vec3 C=n+t*(-dot(n,t));float m=length(C),ang=atan(C.x,C.z)+uTime*.25,up=C.y;float fl=exp(-pow(m/(.42*(1.-.55*smoothstep(-.4,.75,up))*(1.+.16*cos(ang*3.+up*4.))),2.)*1.6);
        vec3 seven=.6+.42*cos(6.2832*(dot(n,vec3(.5,.7,.3))+uTime*.04+vec3(0.,.33,.67)));
        vec3 col=back*mix(vec3(1.),seven,.35)*.85+mix(vec3(1.7,.95,.22),vec3(1.8,1.6,1.1),fl)*fl*2.1+vec3(1.4,.95,.4)*.22;
        col=mix(col,env465(reflect(-v,n)),fr)+vec3(2.)*pow(max(0.,dot(reflect(-v,n),sun)),220.)+vec3(1.3,1.1,.8)*pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.6,.5,-.3)))),60.)*.6;
        gl_FragColor=vec4(col,(1.-smoothstep(1.-px*3.,1.,sqrt(r2)))*uPower);`,{uSize:{value:2.7},uPower:{value:0}},6.62,'寶珠');
    // 遍其寶土: what the light does on the ground, different for every form.
    field=new T.Mesh(new T.CircleGeometry(1,LOW?48:96),new T.ShaderMaterial({uniforms:{...uni,uPower:{value:0},uKind:{value:new T.Vector3()},uWave:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:'varying vec3 w;varying vec2 q;void main(){q=position.xy;vec4 z=modelMatrix*vec4(position,1.);w=z.xyz;gl_Position=projectionMatrix*viewMatrix*z;}',
      fragmentShader:`uniform float uTime,uPower,uWave;uniform vec3 uKind;varying vec3 w;varying vec2 q;
        vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
        // the bright net that light makes when it comes through moving clear things
        float net(vec2 p,float t){float a=9.,b=9.;vec2 i=floor(p),f=fract(p);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=.5+.42*sin(t+6.2831*h2(i+g));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
        void main(){float r=length(q);if(r>1.)discard;vec2 p=w.xz;
          vec3 c1;for(int i=0;i<3;i++){float k=float(i);vec2 s=p*(.34)+.05*k*normalize(q+.001)*3.;float e=net(s+.13*vec2(sin(uTime*.2+p.y*.2),cos(uTime*.17+p.x*.2)),uTime*.35);float v=pow(1.-smoothstep(0.,.2,e),2.);if(i==0)c1.r=v;else if(i==1)c1.g=v;else c1.b=v;}
          vec3 terrace=c1*vec3(1.1,1.,1.1)*.55+vec3(.16,.12,.05);
          vec2 g=p*.42,i0=floor(g);vec2 o=.5+.34*sin(uTime*.4+6.28*h2(i0));float d=length(fract(g)-o);vec3 pearl=vec3(.95,.8,.88)*exp(-d*d*38.)*.7+vec3(.12,.1,.12);
          vec2 fp=p*.16+.3*vec2(sin(uTime*.13+p.y*.09),cos(uTime*.11+p.x*.08));float a1=sin(fp.x*3.)*sin(fp.y*3.4+1.)*.5+.5;vec3 petals=(.55+.45*cos(6.2832*(fp.x*.35+fp.y*.27+vec3(.95,.25,.6))))*mix(.2,.62,a1*a1);
          vec3 c=terrace*uKind.x+pearl*uKind.y+petals*uKind.z;float ring=exp(-pow((r-uWave)/.05,2.));c+=vec3(1.2,.8,.3)*ring*.6*(1.-smoothstep(.7,1.,uWave));
          gl_FragColor=vec4(c,(1.-smoothstep(.35,1.,r))*uPower);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}));
    field.rotation.x=-Math.PI/2;field.renderOrder=4.45;field.frustumCulled=false;field.name='寶珠 · 遍其寶土';root.add(field);
    const list=[typeof adamant465==='function'?[adamant465,15,0]:0,typeof pearlnet466==='function'?[pearlnet466,17,1]:0,typeof flowersea467==='function'?[flowersea467,20,2]:0].filter(Boolean);let at=3.2;
    for(const [make,stay,kind] of list){yield;const born={value:new T.Vector4(0,0,60,0)};let f=make(root,{...uni,uBorn:born});if(f.next)f=yield* f;f.mesh.visible=false;
      born.value.z=f.reach;forms.push({f,born,kind,from:at,to:at+stay});at+=stay-2.2;}
    STEP=forms.map(f=>f.from);ready=true;
  }
  let work=null;const make=()=>ready||(work??=build()).next().done;
  function call(t){
    while(!make());
    if(show){const age=t-show.at,next=forms.find(f=>f.from>age+.3);if(next&&age>4)show.at-=next.from-age;return true;} // the same thought again moves it on
    const fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw);let a=Math.atan2(fx,fz);
    // Keep the holy ones in clear view: if they are ahead, form to one side of them.
    const west=holy.map(h=>{let d=Math.atan2(h.x-player.x,h.z-player.z)-a;return Math.atan2(Math.sin(d),Math.cos(d));}).filter(()=>player.z>-200);
    if(west.length){const lo=Math.min(...west)-1.02,hi=Math.max(...west)+1.02;if(lo<0&&hi>0)a+=-lo<hi?lo:hi;}
    show={at:t,rung:-1,a};root.position.set(player.x+Math.sin(a)*DIST,Math.max(0,player.feet),player.z+Math.cos(a)*DIST);root.rotation.y=a+Math.PI;root.updateMatrixWorld(true);
    [0,4,7].forEach((s,i)=>chime(s,.5,root.position.x,root.position.z,.3*i));
    return true;
  }
  function update(t){
    if(!show){if(root.visible){root.visible=false;forms.forEach(f=>f.f.rest?.());}return;}
    const age=t-show.at,last=forms[forms.length-1].to;if(age>last+4||Math.hypot(player.x-root.position.x,player.z-root.position.z)>170){show=null;root.visible=false;forms.forEach(f=>f.f.rest?.());return;}
    root.visible=true;
    const on=smooth(age,0,1.8)*(1-smooth(age,last+1,last+3.6)),turn=forms.reduce((m,f)=>Math.max(m,Math.exp(-(((age-f.from-1.6)/2.1)**2))),0),top=forms[0].f.top||32;
    jewel.position.set(0,top+.25*Math.sin(t*.7),0);uni.uJewel.value.copy(jewel.position).applyMatrix4(root.matrixWorld);rays.position.copy(jewel.position);field.position.y=.12;
    jewel.material.uniforms.uPower.value=on;rays.material.uniforms.uPower.value=on*(.55+.9*turn);rays.material.uniforms.uReach.value=.15+1.2*smooth(age,.6,3.8);
    const k=field.material.uniforms.uKind.value.set(0,0,0);
    for(const f of forms){const b=f.born.value;b.x=reduceMotion?(age>f.from?1:0):smooth(age,f.from-.4,f.from+4.8)*.0+Math.max(0,Math.min(1,(age-f.from)/5.4));b.y=smooth(age,f.to-3,f.to+.4);
      const mesh=f.f.mesh;mesh.visible=b.x>0&&b.y<1;if(mesh.visible)f.f.update(t,age-f.from,b);else f.f.rest?.();k.setComponent(f.kind,smooth(age,f.from+.8,f.from+4)*(1-smooth(age,f.to-2.6,f.to)));}
    field.scale.setScalar(74);field.material.uniforms.uPower.value=on;field.material.uniforms.uWave.value=((age-1)*.16)%1.6;
    const r=STEP.findLastIndex(s=>age>s);if(r>show.rung){show.rung=r;[[2,5,8],[3,6,9],[7,4,0]][r%3].forEach((s,i)=>chime(s,.5,root.position.x,root.position.z,.28*i));}
  }
  return {key:'forms',char:'光',name:'珠光變現',colour:'#d9a520',text:'forms449',make,call,update,root,get show(){return show;},get forms(){return forms;},clear(){show=null;},
    stop:{key:'mindForms',name:'珠光變現',desc:'金剛臺、真珠網、雜花雲',x:-20,z:-58,floor:0,yaw:2.2,pitch:.2,rise:[.4,1,5]}};
})());
mind441.add(forms449);
