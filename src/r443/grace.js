// T0365, 343b25: 一一光明遍照十方世界，念佛眾生攝取不捨。
// Every recitation brings one more band of light from between the brows of
// Amitabha to the one reciting. It winds about the visitor and goes wherever they go.
// At the tenth the golden lotus stands open before them, 猶如日輪 (346a21).
TEXT.grace443={t:'一一光明遍照十方世界，念佛眾生攝取不捨。',s:'《佛說觀無量壽佛經》第九觀',place:'光明攝取'};
const grace443=mind441.add((()=>{
  const {T,flowers,glows,motes,chime,smooth,pool,tones}=mind441,BEAMS=10,STRANDS=LOW?2:3,SEG=LOW?72:128;
  const strip=(()=>{const g=new T.BufferGeometry(),p=[],ix=[];
    for(let i=0;i<=SEG;i++)for(const v of [-1,1])p.push(i/SEG,v,0);
    for(let i=0;i<SEG;i++)ix.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2);
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g;})();
  const from=new T.Vector3(0,77,-204),to=new T.Vector3();
  const light=pool(BEAMS*STRANDS,strip,new T.ShaderMaterial({uniforms:{...shared,uFrom:{value:from},uTo:{value:to}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`uniform vec3 uFrom,uTo;uniform float uTime;attribute vec4 run443;attribute vec3 hue443;varying vec2 g;varying vec3 c;varying float head,tail,near;
      const float TURN=.74;
      // The band comes down outside arm's reach, then lies in a ring about the visitor,
      // rising a little as it closes. Nothing passes in front of the eyes.
      vec3 wind(float k){float a=run443.y+k*6.9,r=3.05+.42*sin(run443.y*1.7)+.1*sin(k*9.+uTime);return uTo+vec3(sin(a)*r,-1.52+.62*k+.05*sin(a*4.+uTime*1.3),cos(a)*r);}
      vec3 path(float u){
        if(u>=TURN)return wind((u-TURN)/(1.-TURN));
        float q=u/TURN,i=1.-q;vec3 e=wind(0.),d=e-uFrom,s=normalize(cross(d,vec3(0.,1.,0.)));
        float far=length(d),lean=sin(run443.y);
        vec3 m=mix(uFrom,e,.5)+vec3(0.,far*.1,0.)+s*far*.17*lean;
        vec3 p=uFrom*i*i+m*2.*q*i+e*q*q;float a=run443.w*6.283+q*7.-uTime*.6,r=.0075*far*sin(q*3.1416)*i+.05;
        return p+(s*cos(a)+vec3(0.,1.,0.)*sin(a))*r;}
      void main(){
        float u=position.x,age=uTime-run443.x;vec3 p=path(u),t=path(min(1.,u+.004))-path(max(0.,u-.004));
        vec3 v=cameraPosition-p;float d=length(v);vec3 side=normalize(cross(t,v));
        float w=u<TURN?mix(.5,.07,pow(u/TURN,.7)):.07;
        w=max(w,d*.0016);p+=side*position.y*w*(1.+.35*sin(uTime*1.7+u*30.+run443.y));
        g=vec2(u,position.y);c=hue443;head=age/3.3;tail=(uTime-run443.z)/2.6;near=smoothstep(.45,1.3,d);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float uTime;varying vec2 g;varying vec3 c;varying float head,tail,near;
      void main(){
        float lit=(1.-smoothstep(head-.05,head,g.x))*smoothstep(tail-.12,tail,g.x);if(lit<.003)discard;
        float v=g.y*g.y,body=exp(-v*5.)*(1.-smoothstep(.8,1.,abs(g.y))),core=exp(-v*46.);
        float run=.62+.38*sin(g.x*62.-uTime*5.2),front=exp(-pow((g.x-head+.03)/.018,2.));
        vec3 col=c*body*.3*run+mix(c,vec3(1.,.82,.45),.6)*core*.5+vec3(1.2,.95,.6)*front*body*1.1;
        gl_FragColor=vec4(col*lit*near*(1.-smoothstep(.93,1.,g.x))*mix(.34,1.,smoothstep(.0,.3,g.x)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['run443',4],['hue443',3]],10.5,'念佛光攝');
  const sun=flowers(1,{full:true,pod:.44,glass:.93,order:14.5,name:'金蓮華 · 猶如日輪'}),halo=glows(1,5.7),q=new T.Quaternion(),face=new T.Vector3(),gold=C('#ffa40d',1),turn=new T.Quaternion();
  let beams=[],opened=0,heard=0;
  function recite(t,ten){
    beams=beams.filter(b=>t<b.end+2.7);if(beams.length>=BEAMS)beams.shift();
    beams.push({at:t,end:t+15,tone:ten%2?0:[8,3,7,1,6][(ten/2|0)%5],phase:ten*2.4});
    // While the voice goes on, none of the earlier light lets go.
    for(const b of beams)b.end=Math.max(b.end,t+(ten>=10?30:13));
    heard=ten;
    motes.gather(t+2.5,player.x,player.y-.4,player.z,24+4*ten,2.6,.05,1.8,0);chime(ten%8,.35,0,-60,2.6);
  }
  function update(t,dt){
    to.set(player.x,player.y-.1,player.z);
    beams=beams.filter(b=>t<b.end+2.7);let n=0;
    const {run443:run,hue443:hue}=light.data;
    for(const b of beams)for(let k=0;k<STRANDS;k++){const c=k%2?tones[0]:tones[b.tone];run.setXYZW(n,b.at+k*.13,b.phase+.05*k,b.end+k*.2,k/STRANDS);hue.setXYZ(n,c.r,c.g,c.b);n++;}
    light.m.visible=n>0;light.g.instanceCount=n;if(n){run.needsUpdate=true;hue.needsUpdate=true;}
    halo.begin();
    if(n&&player.onGround&&!player.flying){const lit=beams.reduce((m,b)=>m+smooth(t,b.at+2.7,b.at+4.2)*(1-smooth(t,b.end,b.end+2)),0);
      halo.put(player.x,player.feet+.02,player.z,3.1+.1*lit,(t*.22)%1.4,Math.min(1,.4+.12*lit)*Math.min(1,lit),t*.3,0);}
    halo.end();
    const S=S6.sun;sun.begin();
    if(S?.group.visible){
      S.petals.visible=false;for(const o of S.veil)o.visible=false;const k=Math.min(1,S6.ten/10);opened+=(k-opened)*(1-Math.exp(-2.2*dt));
      face.copy(camera.position).sub(S.group.position).normalize();face.y+=.42;face.normalize();q.setFromUnitVectors(mind441.up,face);
      const p=S.group.position;
      sun.put(p.x,p.y,p.z,.3+.36*opened,.12+.88*opened,S.mat.uniforms.uFade.value*smooth(opened,0,.09),t*.35,gold,q,t*.7);
    }else opened=0;
    sun.end();
  }
  return {recite,update,get beams(){return beams;},clear(){beams=[];}};
})());
