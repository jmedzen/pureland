// T0360, 273a02: 應時無量尊，動容發欣笑，口出無數光，遍照十方國。迴光圍遶身，三匝從頂入。
// In the sutra the light answers an offering: flowers have been scattered and have become a
// canopy (272c). So it does here. Light leaves the smile for the ten directions, turns home,
// goes three times about the body and enters at the crown.
TEXT.smile459={t:'應時無量尊，動容發欣笑，口出無數光，遍照十方國。迴光圍遶身，三匝從頂入，一切天、人眾，踊躍皆歡喜。',s:'《佛說無量壽經》卷下',place:'佛微笑，口出無數光'};
const smile459=wish442.add((()=>{
  const {T,pool,motes,chime,smooth,tones}=mind441,SEG=LOW?84:150,PER=LOW?3:6,COUNT=10*PER,LIFE=21,SPREAD=2.6;
  const strip=(()=>{const g=new T.BufferGeometry(),p=[],ix=[];
    for(let i=0;i<=SEG;i++)for(const v of [-1,1])p.push(i/SEG,v,0);
    for(let i=0;i<SEG;i++)ix.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2);
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g;})();
  // uBody: the axis on the ground plane, the foot and the height of the body
  const uni={...shared,uBody:{value:new T.Vector4(0,0,0,1)},uTurn:{value:0},uAge:{value:0},uShow:{value:1},uAim:{value:new T.Vector3()}};
  const light=pool(COUNT,strip,new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`uniform vec4 uBody;uniform vec3 uAim;uniform float uTurn,uAge,uTime;attribute vec4 ray459;attribute vec3 hue459;varying vec2 g;varying vec3 c;varying float head,near;
      vec3 around(float a,float r,float y){return vec3(uBody.x+sin(a)*r,uBody.y+y,uBody.z+cos(a)*r);}
      vec3 path(float s){
        float H=uBody.w;vec3 lips=around(uTurn,.105*H,.73*H);
        // out to the ten directions
        float o=min(1.,s/.36),k=1.-(1.-o)*(1.-o);vec3 d=vec3(cos(ray459.y)*sin(ray459.x),sin(ray459.y),cos(ray459.y)*cos(ray459.x));
        vec3 far=ray459.w<.5?uAim:lips+d*H*(1.45+.5*fract(ray459.w*.618));
        vec3 bow=vec3(0.,H*.16*sin(k*3.1416),0.)+around(uTurn,.34*H*sin(k*3.1416)*(1.-k),0.)-uBody.xyz;
        vec3 p=mix(lips,far,k)+bow;
        // home again, three times about the body, always with the right side towards it
        float q=clamp((s-.3)/.63,0.,1.),a=ray459.x-q*18.85-.35*sin(q*6.28),e=q*q*(3.-2.*q);
        float r=H*(mix(1.42,.4,pow(e,.72))+.035*sin(ray459.w*2.4)),y=H*(mix(-.62,1.02,e)+.03*sin(ray459.w*1.7+q*9.));
        // up over the crown and in
        float z=smoothstep(.9,1.,s);r*=1.-z;y=mix(y,H*(1.+.16*(1.-z)),z);
        return mix(p,around(a,r,y),smoothstep(.19,.5,s));}
      void main(){
        float s=position.x,age=uAge-ray459.z;head=age/${(LIFE-SPREAD).toFixed(1)};
        // only the lighted stretch is drawn, so its points lie close together
        float u=head-.36+s*.36;u=clamp(u,0.,1.);
        vec3 p=path(u),t=path(min(1.,u+.003))-path(max(0.,u-.003)),v=cameraPosition-p;float dist=length(v);
        vec3 side=cross(t,v);side/=max(length(side),1e-4);
        float w=max(uBody.w*.034,dist*.006)*(.35+.65*smoothstep(0.,.8,s))*(1.-.7*smoothstep(.94,1.,u))*mix(.5,1.,smoothstep(0.,.1,u));
        p+=side*position.y*w;g=vec2(s,position.y);c=hue459;near=smoothstep(2.,14.,dist)*smoothstep(0.,.012,u)*(1.-smoothstep(.985,1.,u));
        // R480: light that passes before the body thins to a veil, so the Buddha is always seen through it
        vec2 toEye=normalize(cameraPosition.xz-uBody.xz+1e-4),off=p.xz-uBody.xz;float ahead=dot(off,toEye),beside=abs(dot(off,vec2(-toEye.y,toEye.x)))/uBody.w,tallness=(p.y-uBody.y)/uBody.w;
        near*=1.-.86*smoothstep(-.02,.1,ahead/uBody.w)*(1.-smoothstep(.34,.62,beside))*smoothstep(-.12,.06,tallness)*(1.-smoothstep(1.02,1.16,tallness));
        if(head<=0.||head>1.37)near=0.;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float uTime,uShow;varying vec2 g;varying vec3 c;varying float head,near;
      void main(){
        float v=g.y*g.y,trail=pow(g.x,1.25),body=exp(-v*4.6)*(1.-smoothstep(.75,1.,abs(g.y))),core=exp(-v*150.);
        float front=exp(-pow((g.x-.965)/.022,2.))*exp(-v*9.),run=.72+.28*sin(g.x*44.-uTime*4.);
        vec3 col=mix(c*1.3,vec3(1.35,1.06,.6),core*.8)+vec3(1.4,1.15,.75)*front;
        float a=(body*.6*run+core*.75)*trail*(1.-smoothstep(.975,1.,g.x))+front*.8;
        if(a*near<.004)discard;
        gl_FragColor=vec4(col,clamp(a,0.,.95)*near*uShow);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['ray459',4],['hue459',3]],10.6,'佛微笑 · 口出無數光');
  {const {ray459:ray,hue459:hue}=light.data;let n=0;
    // eight ways about, above and below: ten directions, a sheaf of light for each
    for(let d=0;d<10;d++)for(let k=0;k<PER;k++){const spread=(k+.5)/PER-.5,a=d<8?d*Math.PI/4+spread*.72:n*2.4,e=d<8?.12+.5*spread*(k%2?1:-1)+.16*(d%2):d===8?1.15-.5*(k/PER):-.16-.12*(k/PER);
      const c=tones[[0,4,2,6,7,3,5,8][(d+k*3)%8]];ray.setXYZW(n,a,e,SPREAD*((n*.618)%1)*(n?1:0)+(n?0:.2),n);hue.setXYZ(n,c.r,c.g,c.b);n++;}
    ray.needsUpdate=hue.needsUpdate=true;light.g.instanceCount=n;light.m.visible=false;}
  // The light at the lips and, at the end, at the crown.
  const orb=()=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{...shared,uPower:{value:0},uRays:{value:0}},transparent:true,depthWrite:false,
    vertexShader:'varying vec2 q;void main(){q=position.xy;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);v.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*v;}',
    fragmentShader:`uniform float uPower,uRays,uTime;varying vec2 q;
      void main(){float r=length(q),a=atan(q.y,q.x);if(r>1.)discard;
        float glow=exp(-r*r*16.)+.35*exp(-r*r*3.8),beam=(pow(.50001+.5*cos(a*9.+uTime*.21),12.)+.6*pow(.50001+.5*cos(a*14.-uTime*.17),16.))*exp(-r*2.4)*smoothstep(.03,.2,r)*uRays;
        vec3 seven=.5+.5*cos(6.2832*(r*1.3-uTime*.06+vec3(.02,.36,.68)));
        float ring=exp(-pow((r-.56)/.035,2.))*uRays*.4,f=1.-smoothstep(.6,1.,r);
        gl_FragColor=vec4(mix(vec3(1.5,1.16,.6),vec3(1.5,1.35,1.),glow)+seven*ring*.9,clamp((glow*.95+beam*.7+ring)*f*uPower,0.,.96));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));m.frustumCulled=false;m.visible=false;m.renderOrder=10.7;scene.add(m);return m;};
  const lips=orb(),crown=orb();lips.name='佛微笑 · 唇間光';crown.name='佛微笑 · 光從頂入';
  // 遍照十方國: one ring of light crosses the whole land.
  const field=new T.Mesh(new T.RingGeometry(1,2,LOW?72:128,1),new T.ShaderMaterial({uniforms:{...shared,uWave:{value:0},uPower:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'uniform float uWave;varying float k,a;void main(){float r=length(position.xy);k=r-1.;a=atan(position.y,position.x);vec3 p=vec3(position.xy/r*(uWave-34.+34.*k),0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:`uniform float uPower,uTime;varying float k,a;
      void main(){vec3 seven=.62+.42*cos(6.2832*(k*.9+vec3(.03,.36,.66)));float edge=exp(-pow((k-.93)/.035,2.)),wash=pow(k,2.6)*(1.-smoothstep(.95,1.,k))*(.75+.25*cos(a*48.));
        gl_FragColor=vec4(mix(seven,vec3(1.45,1.1,.55),.35+.5*edge),(edge*.62+wash*.42)*uPower);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));
  field.name='佛微笑 · 遍照十方';field.rotation.x=-Math.PI/2;field.frustumCulled=false;field.renderOrder=6.2;field.visible=false;scene.add(field);
  const box=new T.Box3(),at=new T.Vector3();let show=null,rest=-1e9,noted=null;
  const buddha=()=>holy.find(h=>h.key==='buddha');
  function stand(){const h=buddha(),m=h.body?.geometry?h.body:h.grp;m.updateWorldMatrix(true,true);box.setFromObject(m);
    uni.uBody.value.set(h.grp.position.x,box.min.y,h.grp.position.z,box.max.y-box.min.y);return h;}
  function call(t){
    if(show)return t-show.at>4;
    const h=buddha(),d=Math.hypot(player.x-h.x,player.z-h.z);
    if(d>330||d<30){tip('望見阿彌陀佛，佛便微笑放光',2600);return false;}
    stand();show={at:t,passed:false,toll:0};rest=t;
    [0,4,7].forEach((s,i)=>chime(s,.5,0,-140,.5*i));return true;
  }
  function update(t){
    // An offering is answered: a canopy that has formed within his sight.
    const offered=scatter442.levels.find(l=>l.gone==null&&t-l.at>6.4);
    if(offered&&noted!==offered){noted=offered;const h=buddha();if(!show&&t-rest>75&&Math.hypot(player.x-h.x,player.z-h.z)<330&&player.y<60)call(t);}
    const on=!!show;light.m.visible=on;if(!on){lips.visible=crown.visible=field.visible=false;return;}
    const age=t-show.at;if(age>LIFE+7){show=null;light.m.visible=lips.visible=crown.visible=field.visible=false;return;}
    const h=buddha(),B=uni.uBody.value,H=B.w,face=h.grp.rotation.y;
    uni.uTurn.value=face;uni.uAge.value=age-1.2;uni.uAim.value.set(player.x-Math.sin(player.yaw+1.1)*4,player.y+3.4,player.z-Math.cos(player.yaw+1.1)*4);
    const spoken=smooth(age,.1,1.6)*(1-smooth(age,5,8));
    lips.position.set(B.x+Math.sin(face)*.112*H,B.y+.73*H,B.z+Math.cos(face)*.112*H);lips.scale.setScalar(H*.075);lips.material.uniforms.uPower.value=spoken*.5;lips.material.uniforms.uRays.value=.4;lips.visible=spoken>.004;
    const full=smooth(age,LIFE-3.4,LIFE+.6)*(1-smooth(age,LIFE+3.4,LIFE+7));
    crown.position.set(B.x,B.y+1.005*H,B.z);crown.scale.setScalar(H*(.3+.22*full));crown.material.uniforms.uPower.value=full;crown.material.uniforms.uRays.value=full;crown.visible=full>.004;
    const wave=Math.max(0,age-3.1)*44,power=smooth(age,3.1,4.6)*(1-smooth(wave,300,430));
    field.position.set(B.x,.34,B.z);field.material.uniforms.uWave.value=Math.max(36,wave+20);field.material.uniforms.uPower.value=power;field.visible=power>.004;
    const away=Math.hypot(player.x-B.x,player.z-B.z);
    if(!show.passed&&wave+20>away){show.passed=true;motes.burst(t,player.x,player.feet+.3,player.z,LOW?40:80,2.6,1.6,.055,5.5,0);[4,7,9,12].forEach((s,i)=>chime(s,.5,player.x,player.z,.16*i));}
    // one bell for each time about the body, and the last at the crown
    for(const [i,k] of [[0,.47],[1,.66],[2,.85],[3,1]])if(show.toll===i&&age-1.2-SPREAD*.5>k*(LIFE-SPREAD)){show.toll++;chime([2,5,7,12][i],.55,at.x,-150);}
  }
  return {key:'smile',char:'笑',name:'微笑放光',colour:'#ef9a2e',text:'smile459',call,update,get show(){return show;},clear(){show=null;},
    stop:{key:'mindSmile',name:'微笑放光',desc:'光繞佛三匝，從頂而入',x:0,z:-92,floor:0,yaw:0,pitch:.34,rise:[.4,2,8]}};
})());
mind441.add(smile459);
