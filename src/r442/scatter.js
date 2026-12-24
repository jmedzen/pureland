// T0360, 273c06: 隨心所念，華香、伎樂、繒蓋、幢幡，無數無量供養之具自然化生，應念即至…
// 轉以奉散諸佛、菩薩、聲聞大眾，在虛空中化成華蓋…其華周圓四百里者，如是轉倍，乃覆三千大千世界，隨其前後以次化沒。
// Flowers gather at the visitor's hands, rise, and become a canopy. Every new
// offering doubles it. With no new offering the rings leave in the order they came.
TEXT.scatter442={t:'轉以奉散諸佛、菩薩、聲聞大眾，在虛空中化成華蓋，光色晃耀，香氣普熏。其華周圓四百里者，如是轉倍…隨其前後以次化沒。',s:'《佛說無量壽經》卷下',place:'散花成蓋'};
const scatter442=wish442.add((()=>{
  const {T,flowers,motes,chime,smooth,pool,tones,GLSL}=mind441,MAX=LOW?4:5,R0=6,STAY=46;
  const near=flowers(26,{pod:.42,glass:.88,order:6.4,name:'手中寶華'}),high=flowers(24+40*(MAX-1),{glass:.9,low:true,pod:.42,order:6.3,name:'虛空華蓋'});
  const centre=new T.Vector3(),start=new T.Vector3(),mid=new T.Vector3(),end=new T.Vector3(),p=new T.Vector3(),n=new T.Vector3(),radial=new T.Vector3();
  const q=new T.Quaternion(),q0=new T.Quaternion(),fwd=new T.Vector3(),side=new T.Vector3();
  let levels=[],base=0,size=0,height=0,last=-1e3,drift=0,serial=0;
  const drop=r=>.045*Math.pow(r,1.35);
  // Silk of light between the flowers. The drawing repeats with every doubling.
  const veilGeo=(()=>{
    const seg=LOW?64:112,rows=LOW?22:34,pos=[],ix=[];
    for(let i=0;i<=rows;i++)for(let j=0;j<=seg;j++){const r=Math.pow(2,-(1-i/rows)*(MAX+1.2)),a=j/seg*2*Math.PI;pos.push(Math.sin(a)*r,0,Math.cos(a)*r);}
    for(let i=0;i<rows;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;ix.push(a,b,a+1,b,b+1,a+1);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);return g;
  })();
  const veil=new T.Mesh(veilGeo,new T.ShaderMaterial({uniforms:{...shared,uSize:{value:0},uShow:{value:0},uPulse:{value:9}},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`uniform float uSize,uTime;varying vec3 w,nn;varying vec2 g;
      void main(){float r=length(position.xz)*uSize;vec3 p=vec3(position.x*uSize,-.045*pow(max(r,.001),1.35),position.z*uSize);
        float a=atan(position.x,position.z);p.y+=.012*r*cos(a*16.)+.006*r*sin(uTime*.7+a*3.+r*.2);
        g=vec2(a,r);nn=normalize(vec3(p.x/max(r,.01)*.24,1.,p.z/max(r,.01)*.24));vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:`uniform float uSize,uShow,uTime,uPulse;varying vec3 w,nn;varying vec2 g;
      vec3 jewel(float k){return .5+.5*cos(6.2832*(k+vec3(.02,.36,.63)));}
      void main(){
        float r=g.y,l=log2(max(r,.02)/6.)+3.,o=fract(l),band=floor(l),a=g.x*8./3.14159+band*.5;
        float f=fract(a)-.5,wd=fwidth(a),w2=fwidth(l);
        // one petal per half turn of the wave, standing on the ring before it
        float tip=.96-1.5*f*f-.28*smoothstep(.3,.5,abs(f)),inside=smoothstep(tip+.02+w2,tip-w2,o);
        float edge=exp(-pow((o-tip)/(.022+w2),2.)),ring=exp(-pow((o-.012)/(.02+w2),2.));
        float vein=pow(abs(cos(f*3.1416*7.)),18.)*(1.-smoothstep(.1,.5,wd*7.))*inside*smoothstep(.0,.35,o);
        float rib=exp(-pow(f/(.02+wd),2.))*inside;
        vec3 hue=mix(jewel(.93+band*.21+.09*f),vec3(1.,.96,.9),.16);hue=pow(hue,vec3(1.35))*1.25;
        vec3 v=normalize(cameraPosition-w);float nv=abs(dot(normalize(nn),v)),rim=pow(1.-nv,2.);
        vec3 c=hue*(.72+.5*o)+hue*rim*.5;vec3 gold=vec3(1.45,.93,.3);
        float metal=max(edge*.95,max(ring*.9,.55*rib));
        c=mix(c,gold*(1.+.5*rim),clamp(metal,0.,1.));c+=gold*vein*.35;
        float wave=exp(-pow((r/uSize-uPulse)/.07,2.));c+=(hue+vec3(1.,.86,.6))*wave*.7;
        float rimFade=1.-smoothstep(uSize*.985,uSize,r);
        float alpha=(.34*inside+.17)*(.8+.4*rim)+.62*metal+.2*wave;
        gl_FragColor=vec4(c,clamp(alpha,0.,.93)*uShow*rimFade);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));
  veil.name='虛空華蓋 · 光縵';veil.frustumCulled=false;veil.renderOrder=6.1;veil.visible=false;scene.add(veil);
  // Pearls on the lip.
  const strands=LOW?28:48,beads=LOW?6:9,pearl=pool(strands*beads,new T.SphereGeometry(1,LOW?6:9,LOW?5:7),new T.ShaderMaterial({uniforms:{...shared,uSize:veil.material.uniforms.uSize,uShow:veil.material.uniforms.uShow},transparent:true,
    vertexShader:`uniform float uSize,uTime;attribute vec3 hang441;varying vec3 nn,vv;varying float k;
      void main(){float a=hang441.x,i=hang441.y;k=hang441.z;float r=uSize*.985,s=uSize*(i==0.?.0066:mix(.0044,.0062,fract(i*.37+k)))*(i>7.5?1.7:1.);
        vec3 p=vec3(sin(a)*r,-.045*pow(max(r,.001),1.35)-uSize*(.013+.0125*i),cos(a)*r);
        p.xz+=vec2(cos(a),-sin(a))*uSize*.0045*i*sin(uTime*.9+a*5.)*.4;
        nn=normal;vec4 w=modelMatrix*vec4(p+position*s,1.);vv=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float uShow;varying vec3 nn,vv;varying float k;
      void main(){vec3 n=normalize(nn),v=normalize(vv);float nv=clamp(dot(n,v),0.,.99999),f=pow(1.-nv,2.4);
        vec3 tone=k<.5?vec3(1.,.95,.9):k<1.5?vec3(1.2,.72,.2):vec3(.2,.75,1.1);
        vec3 c=tone*(.72+.3*n.y)+.35*f*(.6+.4*cos(6.28*(f+vec3(0.,.33,.67))))+vec3(1.)*pow(max(0.,dot(n,normalize(v+vec3(.3,1.,.4)))),40.)*.8;
        gl_FragColor=vec4(c,uShow*.96);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['hang441',3]],6.35,'虛空華蓋 · 垂珠');
  for(let i=0;i<strands;i++)for(let j=0;j<beads;j++)pearl.data.hang441.setXYZ(i*beads+j,i/strands*2*Math.PI,j,j===beads-1?2:j%4===0?1:0);
  pearl.g.instanceCount=strands*beads;
  /* R480. What the flowers become is a true canopy of blossoms: the corollas, sprays and pearls of the canopy
     over the Buddha, set out again as one whole, opening from its heart outward. */
  let bower=null;
  function weave(){
    if(bower)return;bower=new T.Group();bower.name='虛空華蓋 · 眾華';bower.visible=false;scene.add(bower);
    const light=canopyRadiance404(T,daylight403),u=light.uniforms;u.uShow442={value:0};u.uGrow442={value:0};u.lightBudget.value=LOW?.4:.7;
    light.fragmentShader=light.fragmentShader.replace('uniform float pulseAge','uniform float uShow442,uGrow442,pulseAge')
      .replace('gl_FragColor=vec4(c,min(1.,alpha));','float grown=1.-smoothstep(uGrow442-2.6,uGrow442,rho);if(grown*uShow442<.01)discard;c=mix(vec3(1.4,1.05,.55),c,smoothstep(0.,.75,grown));gl_FragColor=vec4(c,min(1.,alpha)*grown*uShow442);');
    for(const {levels,sites,label} of floralRoof404.batches){
      const g=levels[LOW?2:/珠華|寶華|散蕊|摩尼/.test(label)&&!/七瓣/.test(label)?1:2].geometry,m=new T.InstancedMesh(g,light,sites.length);m.name='虛空華蓋 · '+label;m.frustumCulled=false;m.renderOrder=6.2;
      m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*sites.length),3);sites.forEach((p,i)=>{m.setMatrixAt(i,p.matrix);m.setColorAt(i,p.tint);});bower.add(m);}
    bower.light=light;
  }
  function ringsOf(k){
    const out=[];
    if(!k){out.push([0,0,2.9]);for(const [r,c,s] of [[3.05,7,1.7],[5.35,14,1.22]])for(let i=0;i<c;i++)out.push([r,(i+(c%2)*.5)/c*2*Math.PI,s]);}
    else{const R=R0*2**k;for(const [f,c,s,o] of [[.665,16,.2,0],[.9,24,.142,.5]])for(let i=0;i<c;i++)out.push([R*f,(i+o)/c*2*Math.PI,R*s]);}
    return out;
  }
  function offer(t){
    if(levels.length&&levels.every(l=>l.gone!=null))levels=levels.filter(l=>t-l.gone<3);
    const active=levels.filter(l=>l.gone==null);
    if(active.length&&t-last<1.15)return false;
    fwd.set(-Math.sin(player.yaw),0,-Math.cos(player.yaw));side.set(-fwd.z,0,fwd.x);
    if(!active.length){
      levels=[];serial++;centre.copy(camera.position).addScaledVector(fwd,8.5);base=Math.max(0,player.feet);size=0;height=base+21;drift=t;
    }
    last=t;weave();bower.at=t;
    if(active.length>=MAX){veil.material.uniforms.uPulse.value=0;chime(9,.5);
      motes.burst(t,camera.position.x+fwd.x*1.4,camera.position.y-.4,camera.position.z+fwd.z*1.4,60,.5,7,.07,4.5,8);return true;}
    const k=active.length,hands=camera.position.clone().addScaledVector(fwd,1.45).add(new T.Vector3(0,-.27,0));
    levels.push({k,at:t,gone:null,hands,side:side.clone(),fwd:fwd.clone(),list:ringsOf(k).map(([r,a,s],i)=>({r,a,s,tone:k?[8,2,0,7,3,4][(i+k)%6]:i?[8,0,3,4,7][i%5]:0,
      wait:1.35+.9*((i*.618)%1),long:2.9+.8*((i*.37)%1),turn:(i*1.7)%6.28}))});
    motes.gather(t,hands.x,hands.y+.05,hands.z,70,2.2,.045,1.5,[0,8,2,7,3][k%5]);
    [2,4,5,7].forEach((s,i)=>chime(s+k,.42,hands.x,hands.z,.2*i));
    return true;
  }
  function update(t,dt){
    near.begin();high.begin();
    const u=veil.material.uniforms;
    if(!levels.length){near.end();high.end();veil.visible=pearl.m.visible=false;if(bower)bower.visible=false;return;}
    const active=levels.filter(l=>l.gone==null);
    // In the order they came, a few breaths apart.
    if(active.length&&t-last>STAY){active[0].gone=t;last=t-STAY+2.6;chime(6-active.length,.3,centre.x,centre.z);}
    const formed=levels.reduce((m,l)=>Math.max(m,l.gone==null&&t-l.at>2.6?l.k:-1),-1);
    const want=formed<0?0:R0*2**formed;
    const all=levels[levels.length-1],leaving=!active.length;
    size+=((leaving?size:want)-size)*(1-Math.exp(-(want>size?1.25:.6)*dt));
    height+=(base+21+size*.78-height)*(1-Math.exp(-1.1*dt));centre.y=height;
    let alive=false;
    for(const l of levels){
      const gone=l.gone==null?0:t-l.gone;if(gone>3.4)continue;alive=true;
      for(const [i,f] of l.list.entries()){
        const age=t-l.at-(l.k?0:0),born=smooth(age,.05+.35*(f.turn%1),.75+.35*(f.turn%1)),go=smooth(age,f.wait,f.wait+f.long);
        const out=gone?smooth(gone,.9*(i/l.list.length),.9*(i/l.list.length)+2.1):0;if(born*(1-out)<=0)continue;
        // Held before the eyes first, as a bouquet, then sent up along a wide arc.
        const b=i*2.39996,h=.05+.5*Math.sqrt(i/l.list.length);
        start.copy(l.hands).addScaledVector(l.side,Math.cos(b)*h*1.25).addScaledVector(l.fwd,.12*Math.sin(b*2.));start.y+=Math.sin(b)*h*.6+.03*Math.sin(t*1.6+b);
        radial.set(Math.sin(f.a),0,Math.cos(f.a));
        end.copy(centre).addScaledVector(radial,f.r);end.y-=drop(f.r)+.06*f.s+.02*f.r*Math.sin(t*.7+f.a*3.)*.3;
        mid.copy(start).lerp(end,.42).addScaledVector(l.side,(5+.22*f.r)*Math.cos(b)).add(p.set(0,3.5+.2*f.r,0));
        const e=go,ie=1-e;p.set(0,0,0).addScaledVector(start,ie*ie).addScaledVector(mid,2*ie*e).addScaledVector(end,e*e);
        const slope=.061*Math.pow(Math.max(f.r,.01),.35);n.set(-radial.x*slope,-1,-radial.z*slope).normalize();
        // Face the visitor in the hand, and look down from the sky.
        q0.setFromUnitVectors(mind441.up,n.clone().set(-l.fwd.x*.55,.84,-l.fwd.z*.55).normalize());n.set(-radial.x*slope,-1,-radial.z*slope).normalize();
        q.setFromUnitVectors(mind441.up,n);if(Math.abs(n.y+1)<1e-4)q.set(1,0,0,0);
        q0.slerp(q,smooth(e,.15,.95));
        const s=(.15+.09*((f.turn*3)%1))*(1-smooth(e,.05,1))+f.s*smooth(e,.05,1),open=.32+.18*born+.5*smooth(e,.55,1);
        p.y-=out*f.s*.7;
        (e<.6&&near.count>i?near:high).put(p.x,p.y,p.z,s*(1-.25*out),open*(1-.3*out),born*(1-out)*(1-smooth(e,.84,1)),f.turn+t*.05,f.tone,q0,t*.8+f.turn);
        if(gone&&!f.done&&out>.35){f.done=true;motes.burst(t,p.x,p.y,p.z,l.k?3:7,f.s*.6,-.5*Math.sqrt(f.s),.05+.03*f.s,3.2,f.tone);}
      }
    }
    near.end();high.end();
    if(!alive){levels=[];return;}
    u.uPulse.value+=dt*.42;u.uSize.value=Math.max(.01,size);
    const show=leaving?1-smooth(t,all.gone+.2,all.gone+2.4):smooth(size,.6,4.4);u.uShow.value=show;
    if(bower){bower.visible=size>.4&&show>.004;bower.position.copy(centre);bower.scale.setScalar(Math.max(.01,size/16.4));bower.rotation.y=t*.012;const b=bower.light.uniforms;b.uShow442.value=show;
      b.uGrow442.value=reduceMotion?22:22*smooth(t,levels[0].at+2.4,levels[0].at+6.2);const a=t-bower.at-2.6;b.pulseAge.value=a>=0&&a<8?a:-1;}
    veil.position.copy(centre);veil.position.y+=.02*size;pearl.m.position.copy(centre);veil.visible=pearl.m.visible=size>.4&&show>.004;
    // The fragrance of the canopy, as slow gold light around the visitor.
    if(size>3&&t>drift&&!leaving){drift=t+(LOW?.5:.2);const a=Math.random()*6.283,r=Math.min(size,18)*Math.sqrt(Math.random());
      const x=centre.x+Math.sin(a)*r,z=centre.z+Math.cos(a)*r;motes.one(t,x,height-drop(r)-.6,z,0,-.95,0,.075,9,[0,8,3,7][serial++%4]);}
  }
  return {key:'scatter',char:'花',name:'散花',colour:'#e2558f',code:'KeyR',text:'scatter442',make(){weave();return true;},parts:()=>[bower],call:offer,update,get levels(){return levels;},get size(){return size;},
    clear(){levels=[];},
    stop:{key:'mindScatter',name:'散花成蓋',desc:'再散一次，華蓋倍增',x:9,z:-58,floor:0,yaw:.14,pitch:.06,rise:[1.02,2.2,5.2]}};
})());
mind441.add(scatter442);
