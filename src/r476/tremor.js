// T0365, 344b01: 此菩薩行時，十方世界一切震動，當地動處各有五百億寶花。一一寶花莊嚴高顯，如極樂世界。
// The ground answers a step as water does: a swell of beryl goes out from the visitor's feet, and where it
// has passed a jewelled lotus rises on its stem, opens, and holds a small pure land with a Buddha in it.
// The swell, the stems and the small pavilions are ours.
TEXT.tremor476={t:'此菩薩行時，十方世界一切震動，當地動處各有五百億寶花。一一寶花莊嚴高顯，如極樂世界。',s:'《佛說觀無量壽佛經》第十一觀',place:'地動寶花'};
const tremor476=wish442.add((()=>{
  const {T,pool,flowers,glows,motes,chime,smooth,tones,lapis}=mind441,N=LOW?18:46,NEAR=LOW?0:10,STAY=44,PACE=13,REACH=LOW?58:84;
  const near=flowers(Math.max(1,NEAR),{pod:.62,rings:6,wide:.32,glass:.86,order:6.3,name:'地動寶花 · 近'}),far=flowers(N,{low:true,pod:.62,rings:6,wide:.32,glass:.9,order:6.28,name:'地動寶花'}),glow=glows(N,5.7);
  const stem=(()=>{const g=new T.BufferGeometry(),p=[],n=[],ix=[],A=LOW?7:12,R=LOW?14:26;
    for(let i=0;i<=R;i++)for(let j=0;j<=A;j++){const a=j/A*6.28319;p.push(Math.sin(a),i/R,Math.cos(a));n.push(Math.sin(a),0,Math.cos(a));}
    for(let i=0;i<R;i++)for(let j=0;j<A;j++){const a=i*(A+1)+j,b=a+A+1;ix.push(a,a+1,b,a+1,b+1,b);}
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);return g;})();
  const stems=pool(N,stem,new T.ShaderMaterial({uniforms:{...shared},transparent:true,side:T.DoubleSide,
    vertexShader:`attribute vec4 at476,to476;attribute vec3 hue476;varying vec3 w,nn,hue;varying vec2 g;varying float show;
      void main(){float y=position.y,r=to476.w*(1.+.9*exp(-y*9.)+.5*exp(-(1.-y)*14.)+.16*exp(-pow((fract(y*4.)-.5)*9.,2.)));
        vec2 c=mix(at476.xz,to476.xz,y)+vec2(sin(at476.w),cos(at476.w))*sin(y*3.1416)*.07*to476.y;
        vec3 p=vec3(c.x,mix(at476.y,to476.y,y),c.y)+position*vec3(r,0.,r);w=p;nn=normal;hue=hue476;g=vec2(atan(position.x,position.z),y*to476.y/max(to476.w,.001));show=y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec3 w,nn,hue;varying vec2 g;varying float show;
      void main(){vec3 v=normalize(cameraPosition-w),n=normalize(nn);if(dot(n,v)<0.)n=-n;float nv=clamp(dot(n,v),0.,.99999),rim=pow(1.-nv,2.2);
        vec3 L=normalize(vec3(.4,.8,.45)),beryl=mix(vec3(.12,.78,.62),hue,.3);
        float px=fwidth(g.y)*.1,wind=abs(fract(g.x/6.28319*2.+g.y*.05)-.5),thread=(1.-smoothstep(.04,.07+px,wind)),knot=exp(-pow((fract(show*4.)-.5)*11.,2.));
        vec3 col=mix(beryl*.9,mix(beryl,vec3(1.1,1.12,1.05),.6),.35*pow(nv,3.)+.5*rim)*(.72+.35*(.5+.5*dot(n,L)));
        col=mix(col,vec3(1.35,.86,.24)*(.7+.5*nv),max(thread*.85,knot*.75));col+=vec3(1.3)*pow(max(0.,dot(reflect(-v,n),L)),26.)*.6;
        gl_FragColor=vec4(col,clamp(.66+.3*rim+.3*max(thread,knot),0.,.96));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['at476',4],['to476',4],['hue476',3]],6.2,'地動寶花 · 莖');
  // the small land that stands on each: the pavilion of R475 and the seated Buddha
  const house=pool(N,pavilion475.model.geometry,pavilion475.model.material,[['at475',4],['pose475',2],['hue475',3]],7.1,'地動寶花 · 樓閣');
  let buddhas=null;const m4=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),pos=new T.Vector3(),size=new T.Vector3();
  function people(){const L=emanation408.levels;if(buddhas||!L.length)return;buddhas=new T.InstancedMesh(L[LOW?L.length-1:Math.min(1,L.length-1)],emanation408.ring([],0).material,N);buddhas.name='地動寶花 · 佛';buddhas.frustumCulled=false;buddhas.visible=false;buddhas.renderOrder=7;scene.add(buddhas);}
  // the swell itself, a sheet of beryl drawn only where it is raised
  const sea=(()=>{const g=new T.BufferGeometry(),p=[],ix=[],A=LOW?64:128,R=LOW?56:130;
    for(let i=0;i<=R;i++)for(let j=0;j<=A;j++){const a=j/A*6.28319,r=i/R;p.push(Math.sin(a)*r,0,Math.cos(a)*r);}
    for(let i=0;i<R;i++)for(let j=0;j<A;j++){const a=i*(A+1)+j,b=a+A+1;ix.push(a,b,a+1,b,b+1,a+1);}
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
    const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...shared,uAge:{value:0},uAt:{value:new T.Vector3()}},transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:`uniform float uAge;uniform vec3 uAt;varying vec3 w,nn;varying float h,rr;
        // six quakings, in three pairs, each softer than the last
        float swell(float r){float s=0.;for(int i=0;i<6;i++){float f=(uAge-float(i)*.62)*${PACE.toFixed(1)},k=1.-.13*float(i);if(f>0.)s+=k*exp(-pow((r-f)/2.1,2.))*smoothstep(0.,2.5,f)*(1.-smoothstep(${(REACH*.55).toFixed(1)},${REACH.toFixed(1)},r));}return s*1.05;}
        void main(){float r=length(position.xz)*${REACH.toFixed(1)};vec2 d=position.xz/max(length(position.xz),1e-4);h=swell(r);float s=(swell(r+.12)-swell(max(0.,r-.12)))/.24;
          rr=r;vec3 p=uAt+vec3(d.x*r,.012+h,d.y*r);w=p;nn=vec3(-d.x*s,1.,-d.y*s);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`uniform float uTime;varying vec3 w,nn;varying float h,rr;
        void main(){if(h<.012)discard;vec3 e=cameraPosition-w,v=normalize(e),n=normalize(nn);float dist=length(e),nv=clamp(abs(dot(n,v)),0.,.99999),rim=pow(1.-nv,2.);
          vec3 L=normalize(vec3(.35,.8,.45)),r=reflect(-v,n);float crest=smoothstep(.45,1.,h);
          vec3 jewel=.55+.45*cos(6.2832*(rr*.018+vec3(.62,.45,.2)));
          vec3 col=mix(vec3(.1,.5,1.25),jewel*vec3(.7,1.1,1.3),.45)+mix(vec3(.3,.75,1.2),vec3(1.2,1.1,.85),smoothstep(.2,1.,r.y))*rim*.6;
          float line=exp(-pow((h-.93)/.05,2.));col=mix(col,vec3(1.45,1.02,.4),line*.8);col+=vec3(1.4,1.25,1.)*pow(max(0.,dot(r,L)),40.);
          float a=(smoothstep(.012,.4,h)*(.42+.4*rim)+.2*crest+.4*line)*smoothstep(1.2,5.,dist);
          gl_FragColor=vec4(col,clamp(a,0.,.9));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}));m.name='六種震動';m.frustumCulled=false;m.renderOrder=5.9;m.visible=false;scene.add(m);return m;})();
  let show=null;
  // Clear of the gold roads, of water, of one another, and of the three holy ones as seen from here.
  function plant(X,Z,yaw){
    const out=[];for(let i=0;i<420&&out.length<N;i++){
      const u=(i+1)/420,r=7.5+(REACH*.86-7.5)*Math.pow(u,.8),a=yaw+Math.PI+(i*2.39996%6.28319),x=X+Math.sin(a)*r,z=Z+Math.cos(a)*r,s=2.+2.7*Math.min(1,r/50)+.4*Math.sin(i*1.7),h=(.5+.022*r+(r>34?3.4*((i*.618)%1):0))*(.8+.4*((i*.382)%1)),top=h+1.1*s;
      if(!lapis(x,z,s*.8)||!lapis(x+s*.6,z,.3)||!lapis(x-s*.6,z,.3))continue;if(out.some(f=>Math.hypot(f.x-x,f.z-z)<(f.s+s)*.95))continue;
      if((top-1.6)/r>.07&&holy.some(h=>{const A=Math.atan2(h.x-X,h.z-Z)-Math.atan2(x-X,z-Z),D=Math.hypot(h.x-X,h.z-Z),d=Math.abs(Math.atan2(Math.sin(A),Math.cos(A)));return D>r&&d<Math.atan(h.H*.42/D)+Math.atan(s*.8/r);}))continue;
      const i0=out.length;out.push({x,z,r,s,h,wait:.25+r/PACE,a:i*1.9,tone:[4,2,6,0,8,3,7,5][i0%8],roof:[2,8,6,4,7,3][i0%6],rung:false});}
    return out.sort((a,b)=>a.r-b.r);
  }
  function call(t){
    if(show){if(!show.end&&t-show.at>3)show.end=t;return true;}
    if(player.y>30){tip('回到地面，舉足大地震動',2400);return false;}
    people();show={at:t,end:null,x:player.x,z:player.z,y:player.feet,list:plant(player.x,player.z,player.yaw)};
    for(let i=0;i<6;i++)chime([0,0,4,2,5,7][i],.75-.09*i,show.x,show.z,.62*i);return true;
  }
  function hide(){show=null;sea.visible=house.m.visible=stems.m.visible=false;if(buddhas)buddhas.visible=false;}
  function update(t){
    near.begin();far.begin();glow.begin();const f=show;
    if(f&&!f.end&&(t-f.at>STAY||Math.hypot(player.x-f.x,player.z-f.z)>REACH))f.end=t;
    if(!f||f.end&&t>f.end+5.5){if(f)hide();near.end();far.end();glow.end();return;}
    const age=t-f.at,U=sea.material.uniforms;U.uAge.value=age;U.uAt.value.set(f.x,f.y,f.z);sea.visible=!reduceMotion&&age<REACH/PACE+4;
    let n=0,b=0;const {at476:A,to476:B,hue476:H}=stems.data,{at475:P,pose475:O,hue475:C}=house.data;
    f.list.forEach((l,i)=>{
      const a=reduceMotion?9:age-l.wait;if(a<=0)return;
      const gone=f.end?smooth(t-f.end,.03*i,.03*i+3.6):0,rise=(1-Math.pow(1-Math.min(1,a/2.6),3))*(1-gone),open=smooth(a,1.1,3.7)*(1-.8*gone),land=smooth(a,2.7,5)*(1-smooth(gone,0,.45)),vis=Math.min(1,a*3)*(1-smooth(gone,.86,1));
      if(!l.rung&&a>1){l.rung=true;motes.burst(t,l.x,f.y+.1,l.z,i<NEAR?26:9,l.s*.6,2.2,.07,2.4,l.tone);if(i<12)chime((i*3)%10,.32,l.x,l.z);}
      const s=l.s*(.3+.7*smooth(a,.3,3)),sway=.05*l.h*Math.sin(t*.55+l.a)+.16*Math.exp(-a*.55)*Math.sin(a*5.)*l.h*.35,x=l.x+sway,z=l.z+.6*sway*Math.cos(l.a),y=f.y-s*.25+(l.h+s*.25)*rise,c=tones[l.tone];
      (i<NEAR?near:far).put(x,y,z,s,.14+.8*open,vis,l.a+.02*t,c);
      glow.put(l.x,f.y+.03,l.z,l.s*1.5,Math.min(1,a*.5),.55*vis*(1-gone),l.a,c);
      A.setXYZW(n,l.x,f.y-.05,l.z,l.a);B.setXYZW(n,x,y+s*.05,z,.032*l.s*(.4+.6*rise)*vis);H.setXYZ(n,c.r,c.g,c.b);n++;
      if(land>.01){
        const R=s*.4*land,top=y+.376*s,g=tones[l.roof],turn=Math.atan2(f.x-l.x,f.z-l.z)+Math.PI/8;
        P.setXYZW(b,x,top+R*.2,z,R);O.setXY(b,turn,Math.min(1,land*2));C.setXYZ(b,g.r,g.g,g.b);
        if(buddhas){const h=R*.56;q.setFromAxisAngle(up,Math.atan2(player.x-x,player.z-z));buddhas.setMatrixAt(b,m4.compose(pos.set(x,top+R*.21,z),q,size.setScalar(h)));}
        b++;}
    });
    near.end();far.end();glow.end();for(const k of [A,B,H,P,O,C])k.needsUpdate=true;
    stems.g.instanceCount=n;stems.m.visible=n>0;house.g.instanceCount=b;house.m.visible=b>0;if(buddhas){buddhas.count=b;buddhas.visible=b>0;buddhas.instanceMatrix.needsUpdate=true;}
  }
  return {key:'tremor',char:'動',name:'地動寶花',colour:'#2fae94',text:'tremor476',call,update,get show(){return show;},clear:hide,
    stop:{key:'mindTremor',name:'地動寶花',desc:'舉足震動，寶花高顯',x:-24,z:-58,floor:0,yaw:-.9,pitch:-.04,rise:[.03,3,8]}};
})());
mind441.add(tremor476);
