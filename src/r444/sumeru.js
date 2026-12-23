// T0360, 270a11: 又其國土無須彌山及金剛圍一切諸山，亦無大海、小海、溪渠、井谷。佛神力故，欲見則見。
// The land has no mountains. A visitor who wishes to see them does. Sumeru rises in four
// jewels, one to a side, inside its seven golden ranges, and leaves the plain level again.
TEXT.sumeru444={t:'又其國土無須彌山及金剛圍一切諸山，亦無大海、小海、溪渠、井谷。佛神力故，欲見則見。',s:'《佛說無量壽經》卷上',place:'欲見須彌'};
const sumeru444=wish442.add((()=>{
  const {T,motes,chime,smooth}=mind441,STAY=38,PEAK=132,HIGH=390;
  const uni={...shared,uRise:{value:0},uShow:{value:0},uSun:{value:new T.Vector3(.35,.72,.6).normalize()}};
  const root=new T.Group();root.name='須彌山 · 欲見則見';root.visible=false;scene.add(root);
  const hash=(a,b,c=0)=>{const s=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-Math.floor(s);};
  const plan=a=>{const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));return 1/Math.pow(c**5+s**5,1/5);};
  // Pointed prisms, wide as towers, stand in ranks on one another. Together they spread far
  // at the foot, draw in at the middle and open again under the summit.
  const profile=y=>y<.46?.47+1.2*Math.pow(1-y/.46,2.1):.47+.25*smooth(y,.46,.93);
  function flat(p,attrs,ix){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    for(const [k,v] of attrs)g.setAttribute(k,new T.Float32BufferAttribute(v,3));g.setIndex(ix);
    const n=g.toNonIndexed();n.computeVertexNormals();return n;
  }
  function prisms(){
    const p=[],body=[],ix=[],ranks=LOW?7:11;let id=1;
    function prism(a,y,r,len,w,lean,twist,side=a){
      const S=6,base=p.length/3,O=[Math.sin(a)*r,y,Math.cos(a)*r],out=[Math.sin(a),Math.cos(a)],along=[-Math.cos(a),Math.sin(a)];
      const at=(u,h,v,k)=>{const x=lean*h/len+u;p.push(O[0]+out[0]*x+along[0]*v,O[1]+h,O[2]+out[1]*x+along[1]*v);body.push(side,k,id);};
      for(const [h,k] of [[0,.8],[.56,1],[.64,.94]])for(let i=0;i<S;i++){const b=twist+i/S*6.2832,q=w*k*(.84+.32*hash(id,i));at(Math.sin(b)*q,h*len,Math.cos(b)*q,h);}
      const tip=.3*(hash(id,8)-.5)*w;at(tip,len,tip,1);
      for(let k=0;k<2;k++)for(let i=0;i<S;i++){const j=(i+1)%S,A=base+k*S+i,B=base+k*S+j;ix.push(A,B,A+S,B,B+S,A+S);}
      for(let i=0;i<S;i++)ix.push(base+2*S+i,base+2*S+(i+1)%S,base+3*S);id++;
    }
    for(let k=0;k<ranks;k++){
      const f=k/(ranks-1),y=HIGH*.82*f-16,q=profile(f*.88),n=Math.round((LOW?20:30)*Math.sqrt(q/.6));
      for(let i=0;i<n;i++){
        const h=hash(id,1),a=(i+.5*(k%2)+.4*(h-.5))/n*6.2832,r=PEAK*q*(.8+.16*hash(id,2))*Math.pow(plan(a),.8);
        prism(a,y+HIGH*.04*(hash(id,5)-.5),r,HIGH*(.15+.17*hash(id,4))*(f>.95?.55:1),PEAK*(.1+.09*hash(id,3))*(f<.3?1.35:1),(f<.45?-46*(.5-f):22*(f-.45))*(1+.5*hash(id,7)),h*6.28);
      }
    }
    // Seven golden ranges about it, each lower than the one inside.
    for(let k=0;k<7;k++){
      const R=258+k*22,H=58*Math.pow(.82,k),n=(LOW?36:64)+k*4;
      for(let i=0;i<n;i++){const h=hash(id,1),a=(i+.7*(h-.5))/n*6.2832;prism(a,-6,R*Math.pow(plan(a),.8)+9*(hash(id,2)-.5),H*(.5+.7*hash(id,4)),H*(.19+.14*hash(id,3)),4*(hash(id,6)-.5),h*6.28,4.712);}
    }
    return flat(p,[['body444',body]],ix);
  }
  const jewel=new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.FrontSide,
    vertexShader:`attribute vec3 body444;uniform float uRise;varying vec3 w,o,b,nn;varying float cut;
      void main(){b=body444;nn=normalize(mat3(modelMatrix)*normal);o=position/vec3(${PEAK}.,${HIGH}.,${PEAK}.);
        // Each prism grows out of the one below it, the outer ranges after the foot has formed.
        float mine=clamp(uRise*2.35-1.35*max(0.,o.y-b.y*.2)-.3*fract(floor(b.z+.5)*.618)-.5*step(1.86,length(o.xz)),0.,1.);mine=mine*mine*(3.-2.*mine);
        vec3 p=position;p.y-=b.y*${HIGH}.*.26*(1.-mine);cut=mine;
        vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:`uniform float uShow,uTime;uniform vec3 uSun;varying vec3 w,o,b,nn;varying float cut;
      float h(float n){return fract(sin(n*12.71)*4375.85);}
      vec3 sky(vec3 d){return mix(vec3(.7,1.12,1.55),vec3(.08,.34,1.),smoothstep(-.1,.75,d.y))+vec3(1.5,1.15,.7)*pow(max(0.,dot(d,uSun)),10.);}
      void main(){
        if(cut<.02)discard;
        vec3 n=normalize(nn),v=normalize(cameraPosition-w);if(dot(n,v)<0.)n=-n;
        // North gold, east silver, south beryl, west crystal.
        float a=b.x;vec4 k=pow(max(vec4(cos(a),sin(a),-cos(a),-sin(a)),0.),vec4(3.2));k/=dot(k,vec4(1.));
        float id=h(floor(b.z+.5));
        vec3 tint=k.x*mix(vec3(.74,.76,.98),vec3(.6,.74,1.05),id)+k.y*mix(vec3(.04,.16,1.),vec3(.02,.44,1.1),id)+k.z*mix(vec3(.03,.62,.82),vec3(.16,.84,.98),id)+k.w*mix(vec3(1.,.54,.03),vec3(1.12,.76,.1),id);
        float nv=max(0.,dot(n,v)),rim=pow(1.-nv,3.),key=.5+.5*dot(n,uSun);
        vec3 deep=pow(max(tint,vec3(.02)),vec3(1.5)),r=reflect(-v,n);
        // Light enters at the point and pools toward the foot of each prism.
        vec3 col=mix(deep*.9,tint*1.25,smoothstep(.2,.95,key))*(.56+.66*b.y);
        // Planes inside the stone, seen by parallax through the face.
        vec3 t=refract(-v,n,.66),q=w*.036+t*1.5+id*9.;
        float veil=.5+.5*sin(q.y*2.1+q.x*3.1+3.*sin(q.z*1.7)),flash=pow(.5+.5*sin(q.y*5.3-q.z*4.1+q.x*3.7),9.);
        col+=tint*(.22*veil+.5*flash)*(.5+.5*b.y);
        col+=sky(r)*(.07+.8*rim)*mix(vec3(1.),vec3(1.,.8,.4),k.w)+vec3(1.5,1.3,1.)*pow(max(0.,dot(r,uSun)),38.);
        float e=(b.y-.6)*20.;col+=mix(tint,vec3(1.,.95,.8),.6)*exp(-e*e)*.42;
        col+=(tint+vec3(1.,.8,.5))*pow(1.-cut,2.)*1.6;
        col+=tint*pow(max(0.,sin(o.y*9.-uTime*.55)),14.)*.45;
        gl_FragColor=vec4(col,(.86+.14*rim)*uShow*smoothstep(.02,.2,cut));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const metal=new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.DoubleSide,
    vertexShader:`attribute vec3 tint444;uniform float uRise;varying vec3 w,tint,nn;
      void main(){tint=tint444;nn=normalize(mat3(modelMatrix)*normal);vec3 p=position;float far=length(p.xz)/76.,k=clamp((uRise-.76-.1*far)*8.,0.,1.);k=k*k*(3.-2.*k);
        p.y=mix(${HIGH}.*.95,p.y,k);vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=k>0.?projectionMatrix*viewMatrix*q:vec4(2.,2.,2.,1.);}`,
    fragmentShader:`${aurum411}
      uniform float uShow;uniform vec3 uSun;varying vec3 w,tint,nn;
      void main(){
        vec3 n=normalize(nn),v=normalize(cameraPosition-w);if(dot(n,v)<0.)n=-n;
        float key=.5+.5*dot(n,uSun),rim=pow(1.-max(0.,dot(n,v)),3.);vec3 r=reflect(-v,n);
        vec3 col=tint*(.62+.62*key)+vec3(1.3,1.1,.8)*pow(max(0.,dot(r,uSun)),20.)*.5+vec3(.3,.6,1.)*rim*.25;
        if(tint.r>1.02)col=gold411(n,v,w*.02,vec3(.86,.34,.032),.26,.9,1.,.004)*1.12;
        gl_FragColor=vec4(col,uShow);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  // The city of the Thirty-three on the summit: tiered towers with upturned eaves about a great hall.
  function city(){
    const p=[],c=[],ix=[],crimson=[.9,.09,.12],teal=[.04,.62,.56],gold=[1.05,.56,.1],rose=[1,.4,.5],m=LOW?8:16;
    function put(rows,x,z,tint){ // square rings of half width, height and corner lift
      const base=p.length/3;
      rows.forEach(([w,y,up=0])=>{for(let j=0;j<=m;j++){const a=j/m*2*Math.PI+Math.PI/4,k=1/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),q=Math.pow((k-1)/.4142,2);
        p.push(x+Math.sin(a)*k*w,y+up*q,z+Math.cos(a)*k*w);c.push(...tint);}});
      for(let i=0;i<rows.length-1;i++)for(let j=0;j<m;j++){const a=base+i*(m+1)+j,b=a+m+1;ix.push(a,a+1,b,a+1,b+1,b);}
    }
    function tower(x,z,s,n,roof){
      let y=HIGH*.985,w=s;put([[w*1.32,y-9],[w*1.32,y],[w*1.2,y+s*.1],[0,y+s*.1]],x,z,gold);y+=s*.1;
      for(let i=0;i<n;i++){const h=s*.82*Math.pow(.93,i);
        put([[w*.8,y],[w*.8,y+h*.62]],x,z,crimson);put([[w*.86,y+h*.5],[w*.86,y+h*.6]],x,z,gold);
        put([[w*1.3,y+h*.58,h*.2],[w*1.27,y+h*.66,h*.2],[w*.98,y+h*.8,h*.05],[w*.62,y+h*1.02]],x,z,roof);
        put([[w*1.33,y+h*.56,h*.2],[w*1.33,y+h*.61,h*.2]],x,z,gold);y+=h;w*=.83;}
      put([[w*.5,y],[w*.16,y+s*.2],[w*.24,y+s*.34],[w*.02,y+s*1.05]],x,z,gold);
    }
    tower(0,0,24,6,teal);
    for(const [x,z] of [[1,1],[1,-1],[-1,1],[-1,-1]])tower(x*45,z*45,11.5,5,teal);
    for(const i of [-1,0,1])for(const q of [-1,1]){tower(i*21,q*54,9,i?3:5,i?rose:teal);tower(q*54,i*21,9,i?3:5,i?rose:teal);}
    return flat(p,[['tint444',c]],ix);
  }
  let ready=false,at=-1e3,end=-1e3,tolled=0,facing=0;
  function build(){
    ready=true;
    const add=(g,m,order,name)=>{const o=new T.Mesh(g,m);o.renderOrder=order;o.frustumCulled=false;o.name=name;root.add(o);return o;};
    add(prisms(),jewel,-4,'四寶所成');add(city(),metal,-3.9,'忉利天宮');
    const sea=add(new T.RingGeometry(200,440,LOW?64:128,1),new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,
      vertexShader:'varying vec3 w;varying vec2 p;void main(){p=position.xy;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader:`uniform float uTime,uShow,uRise;varying vec3 w;varying vec2 p;
        void main(){float r=length(p),v=clamp((cameraPosition.y-w.y)/length(cameraPosition-w),0.,1.);
          float s=sin(p.x*.55+uTime*.7)*sin(p.y*.61-uTime*.6)+sin((p.x+p.y)*.23+uTime*.4);
          vec3 c=mix(vec3(.55,1.05,1.5),vec3(.03,.42,1.05),smoothstep(0.,.3,v))+vec3(.9,.85,.6)*pow(max(0.,s*.5),6.);
          gl_FragColor=vec4(c,smoothstep(200.,215.,r)*(1.-smoothstep(405.,440.,r))*smoothstep(0.,.35,uRise)*uShow*.78);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}),-4.2,'香水海');
    sea.rotation.x=-Math.PI/2;sea.position.y=.6;
  }
  function call(t){
    if(!ready)build();
    if(t<end&&t>at){end=Math.max(end,t+STAY);return true;}
    // Where the visitor is looking, but never behind the three holy ones in the west.
    let a=Math.atan2(-Math.sin(player.yaw),-Math.cos(player.yaw));const west=Math.PI,off=((a-west+3*Math.PI)%(2*Math.PI))-Math.PI,limit=1.22;
    if(Math.abs(off)<limit)a=west+(off<0?-limit:limit);
    facing=a;root.position.set(player.x+Math.sin(a)*575,-2,player.z+Math.cos(a)*575);root.rotation.y=a-.3;
    at=t;end=t+12+STAY;tolled=0;
    return true;
  }
  function update(t){
    if(!ready||t>end+7){root.visible=false;return;}
    const age=t-at,leave=smooth(t,end,end+6.5);root.visible=age>0;
    uni.uRise.value=(reduceMotion?1:smooth(age,.2,10.5))*(1-leave);uni.uShow.value=smooth(age,0,1.6)*(1-smooth(t,end+4.6,end+6.8));
    if(age>tolled*1.55&&tolled<7){chime([0,2,4,5,7,8,9][tolled],.62,player.x+Math.sin(facing)*8,player.z+Math.cos(facing)*8);tolled++;
      for(let i=0;i<(LOW?6:16);i++){const b=Math.random()*6.283,r=210+Math.random()*180;motes.one(t+Math.random(),root.position.x+Math.sin(b)*r,2,root.position.z+Math.cos(b)*r,0,16+Math.random()*24,0,2.6,6.5,[0,2,3,1][i%4]);}}
  }
  return {key:'sumeru',char:'山',name:'欲見須彌',colour:'#2f7fd8',text:'sumeru444',call,update,root,get at(){return at;},
    clear(){end=-1e3;root.visible=false;},
    stop:{key:'mindSumeru',name:'欲見須彌',desc:'無山之國，欲見則見',x:58,z:-56,floor:0,yaw:-Math.PI/2-.12,pitch:.27}};
})());
mind441.add(sumeru444);
