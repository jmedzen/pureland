// T0360, 272a08: 所居舍宅、宮殿、樓閣，稱其形色、高下、大小…隨意所欲，應念即至。
// T0362, 308a22: 中有欲令舍宅最高者，舍宅即高；中有欲令舍宅最大者，舍宅即大；
// 中有欲令舍宅在虛空中者，舍宅即在虛空中；皆自然隨意在所作為。
// First thought: a pavilion opens about the visitor. Second: it grows high and wide.
// Third: it rises into the clear sky with them. Fourth: it comes to rest and is light again.
TEXT.abode447={t:'中有欲令舍宅最高者，舍宅即高；中有欲令舍宅最大者，舍宅即大；中有欲令舍宅在虛空中者，舍宅即在虛空中；皆自然隨意在所作為。',s:'《佛說阿彌陀三耶三佛薩樓佛檀過度人道經》卷上',place:'隨念宮殿'};
const abode447=wish442.add((()=>{
  const {T,flowers,glows,motes,chime,smooth,pool}=mind441,POSTS=8,TIERS=3,LIFT=44;
  const petals=flowers(8,{full:true,pod:.3,rings:4,wide:.2,soft:.12,glass:.82,order:6.6,name:'隨念宮殿 · 蓮頂'}),plate=flowers(1,{full:true,pod:.8,rings:5,wide:.12,glass:.86,order:5.9,name:'隨念宮殿 · 蓮臺'}),light=glows(2,5.95);
  const shaft=(()=>{const q=[[.0,0],[.2,0],[.215,.02],[.2,.045],[.15,.07],[.165,.1],[.115,.15],[.098,.2],[.092,.5],[.098,.78],[.115,.83],[.17,.88],[.15,.905],[.205,.95],[.23,.985],[.0,1]].map(([x,y])=>new T.Vector2(Math.max(.0004,x),y));
    return new T.LatheGeometry(new T.CatmullRomCurve3(q.map(v=>new T.Vector3(v.x,v.y,0)),false,'catmullrom',.2).getPoints(LOW?28:60).map(v=>new T.Vector2(Math.max(.0004,v.x),v.y)),LOW?12:28);})();
  const posts=pool(POSTS*TIERS,shaft,new T.ShaderMaterial({uniforms:{...shared},transparent:true,
    vertexShader:`attribute vec4 at447,run447;attribute vec3 tint447;varying vec3 nn,vv,tint,p,w0,ax;varying vec2 st;varying float show,cut;
      void main(){tint=tint447;show=run447.x;st=uv;ax=vec3(at447.xz,.115*at447.w);p=position;float h=run447.y;vec3 q=vec3(position.x*at447.w,position.y*h,position.z*at447.w);cut=run447.z*1.08-position.y;
        nn=normalize(vec3(normal.x,normal.y*at447.w/h,normal.z));vec4 w=vec4(q+at447.xyz,1.);w0=w.xyz;vv=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:aurum411+mind441.LIULI+`uniform float uTime;varying vec3 nn,vv,tint,p,w0,ax;varying vec2 st;varying float show,cut;
      void main(){if(cut<0.||show<.01)discard;
        vec3 n=normalize(nn),v=normalize(vv),L=normalize(vec3(.4,.8,.5)),R=reflect(-v,n);float a=st.x*6.2832,h=p.y,nv=clamp(dot(n,v),0.,.99999),rim=pow(1.-nv,2.2);
        // clear beryl, with a wire of gold leaves climbing it and light running up inside the stone
        vec4 glass=liuli455(tint,n,v,w0,ax,uTime);vec3 col=glass.rgb+tint*.34*exp(-pow((h-fract(uTime*.16)*1.3)/.07,2.));
        float turn=a*2.-h*34.,s=sin(turn),vine=1.-smoothstep(.012,.05+fwidth(turn)*.5,abs(s)),leaf=smoothstep(.62,.7,sin(turn*3.+1.)*cos(h*61.))*(1.-smoothstep(.2,.5,abs(s)));
        float shaftArea=smoothstep(.16,.19,h)*(1.-smoothstep(.79,.82,h));
        float metal=max(1.-shaftArea,max(vine,leaf)*.95);col=mix(col,gold411(n,v,p*4.,vec3(.86,.34,.032),.22,.95,1.,.003)*1.08,metal);
        float front=exp(-cut*26.);col+=(tint+vec3(1.,.8,.5))*front*1.7;
        gl_FragColor=vec4(col,smoothstep(0.,.4,show)*mix(glass.a,1.,metal));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['at447',4],['run447',4],['tint447',3]],6.3,'隨念宮殿 · 寶柱');
  // Round beams, a low rail and the strings of pearl between the posts.
  const beam=pool(6,new T.TorusGeometry(1,.022,LOW?6:10,LOW?48:120).rotateX(Math.PI/2),new T.ShaderMaterial({uniforms:{...shared},transparent:true,
    vertexShader:`attribute vec4 at447,run447;varying vec3 nn,vv,p;varying float show;void main(){show=run447.x;p=position;vec2 d=normalize(position.xz);vec3 q=vec3(d.x,0.,d.y)*at447.w+(position-vec3(d.x,0.,d.y))*run447.y*45.;nn=normal;vec4 w=vec4(q+at447.xyz,1.);vv=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:aurum411+`varying vec3 nn,vv,p;varying float show;void main(){float a=atan(p.x,p.z)/6.2832+.5;if(show<.01||a>show*1.05)discard;vec3 n=normalize(nn),v=normalize(vv);
        float k=fract(a*96.)-.5;vec3 col=gold411(n,v,p*5.,vec3(.86,.34,.032),.2,.95,1.,.003)*(1.02+.16*cos(k*6.28));col+=vec3(1.3,.9,.5)*exp(-(show*1.05-a)*40.)*step(show,.99);gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['at447',4],['run447',4]],6.35,'隨念宮殿 · 金環');
  const S=LOW?16:32,B=LOW?7:13,pearls=pool(S*B,new T.SphereGeometry(1,LOW?6:10,LOW?5:8),new T.ShaderMaterial({uniforms:{...shared},transparent:true,
    vertexShader:`attribute vec4 at447;attribute vec3 tint447;attribute float show447;varying vec3 nn,vv,tint;varying float show;void main(){nn=normal;tint=tint447;show=show447;vec4 w=vec4(position*at447.w+at447.xyz,1.);vv=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`varying vec3 nn,vv,tint;varying float show;void main(){vec3 n=normalize(nn),v=normalize(vv),L=normalize(vec3(.4,.8,.5));float f=pow(1.-clamp(dot(n,v),0.,.99999),2.4);
        vec3 c=tint*(.74+.3*n.y)+.32*f*(.6+.4*cos(6.28*(f+vec3(0.,.33,.67))))+vec3(1.)*pow(max(0.,dot(reflect(-v,n),L)),50.);gl_FragColor=vec4(c,show);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['at447',4],['tint447',3],['show447',1]],6.4,'隨念宮殿 · 垂珠');
  // The floor itself: clear lapis with one great lotus let into it in gold and pearl.
  const slab=new T.Mesh(new T.CircleGeometry(1,LOW?48:96).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:{...shared,uShow:{value:0},uOpen:{value:0}},transparent:true,side:T.DoubleSide,
    vertexShader:`varying vec2 q;varying vec3 w;void main(){q=position.xz;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:aurum411+`uniform float uShow,uOpen,uTime;varying vec2 q;varying vec3 w;
      void main(){float r=length(q),a=atan(q.x,q.y),fw=length(fwidth(q))*.8+.0008;if(r>uOpen*1.02)discard;
        vec3 v=normalize(cameraPosition-w),n=vec3(0.,1.,0.);float nv=abs(v.y);
        float A=.30+.20*pow(abs(cos(a*4.)),.7),B=.60+.22*pow(abs(cos(a*8.+0.)),.65),d1=abs(r-A),d2=abs(r-B);
        float line=max(1.-smoothstep(.006,.006+fw,d1),1.-smoothstep(.006,.006+fw,d2));
        line=max(line,1.-smoothstep(.008,.008+fw,abs(r-.12)));line=max(line,smoothstep(.93-fw,.93,r));
        vec3 jewel=r<A?mix(vec3(1.05,.22,.4),vec3(1.1,.6,.7),r/A):r<B?mix(vec3(.05,.55,.95),vec3(.35,.95,1.02),(r-A)/(B-A)):vec3(.03,.16,.95);
        float vein=pow(abs(cos(a*(r<A?24.:40.))),22.)*(1.-smoothstep(.2,.8,fwidth(a)*24.))*.3;
        vec3 sky=mix(vec3(.72,1.12,1.5),vec3(.1,.42,1.1),nv);vec3 col=jewel*(.66+.3*sin(r*40.-uTime)*.12)+vec3(1.,.85,.5)*vein+sky*(.12+.5*pow(1.-nv,3.));
        float k=a*32./6.2832,pearl=length(vec2((fract(k)-.5)*6.2832/32.*r,r-.875))/.026,on=1.-smoothstep(.85,1.,pearl);
        col=mix(col,vec3(1.,.95,.92)*(.8+.3*(1.-pearl)),on);
        if(line>.01)col=mix(col,gold411(normalize(n+.25*vec3(sin(a*8.),0.,cos(a*8.))),v,w*2.,vec3(.86,.34,.032),.24,.95,1.,fw)*1.05,line);
        col+=vec3(1.3,1.,.6)*exp(-(uOpen*1.02-r)*22.)*(1.-smoothstep(.96,1.,uOpen));
        gl_FragColor=vec4(col,uShow*mix(.72+.2*(1.-nv),1.,max(line,on)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));
  slab.name='隨念宮殿 · 琉璃地';slab.renderOrder=6;slab.frustumCulled=false;slab.visible=false;scene.add(slab);
  const tones=mind441.tones,flip=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI);
  let home=null;
  const wide=h=>4.6+2.7*h.grow;
  function call(t){
    if(home&&home.end)return false;
    if(!home){
      if(player.flying||!player.onGround){tip('在平地上應念，宮殿即現',2400);return false;}
      let x=player.x,z=player.z;
      // Turned so that the middle of a bay, never a pillar, stands toward the Buddha.
      home={x,z,turn:Math.atan2(THRONE.x-x,THRONE.z-z),at:t,stage:0,since:t,grow:0,y:player.feet,base:player.feet,end:null,open:0};
      motes.gather(t,x,player.feet+2.4,z,110,7,.08,2.2,0);[0,2,4,5].forEach((s,i)=>chime(s,.5,x,z,.32*i));
      setTimeout(()=>home&&home.stage===0&&tip('再應一念，宮殿即高即大',3200),7600);
      return true;
    }
    if(t-home.since<3.4)return true;
    home.stage++;home.since=t;
    if(home.stage===1){[4,5,7,9].forEach((s,i)=>chime(s,.5,home.x,home.z,.3*i));setTimeout(()=>home&&home.stage===1&&tip('三念，升於虛空',3200),6200);}
    if(home.stage===2){[0,3,5,8].forEach((s,i)=>chime(s,.55,home.x,home.z,.4*i));setTimeout(()=>home&&home.stage===2&&tip('再念即還地面',3200),17000);}
    if(home.stage===3)chime(5,.4);
    return true;
  }
  const inside=(x,z)=>home&&Math.hypot(x-home.x,z-home.z)<wide(home)-.25;
  // The floor of the pavilion, wherever it is. Read by the walking code.
  function floor(x,z,feet){return home&&home.open>.3&&inside(x,z)&&feet>home.y-1.2?home.y:null;}
  let nx=0;
  function update(t,dt){
    petals.begin();plate.begin();light.begin();
    const h=home;
    if(!h){petals.end();plate.end();light.end();slab.visible=posts.m.visible=beam.m.visible=pearls.m.visible=false;return;}
    const age=t-h.at;h.open=smooth(age,.2,1.8);
    h.grow+=((h.stage>0?1:0)-h.grow)*(1-Math.exp(-.85*dt));
    const up=h.stage===2?LIFT*smooth(t-h.since,.6,15):h.stage===3?LIFT*(1-smooth(t-h.since,.4,13)):0,old=h.y;h.y=h.base+.12*h.open+up;
    if(inside(player.x,player.z)&&player.feet>old-1.1&&!player.flying){
      // Carry the visitor exactly with the floor, and keep the edge kind.
      if(player.onGround)player.feet+=h.y-old;
      if(up>1.2){const dx=player.x-h.x,dz=player.z-h.z,d=Math.hypot(dx,dz),m=wide(h)-.75;if(d>m){player.x=h.x+dx/d*m;player.z=h.z+dz/d*m;}}
    }
    const away=Math.hypot(player.x-h.x,player.z-h.z)>wide(h)+7||h.stage===3&&t-h.since>13.8||player.flying&&Math.hypot(player.x-h.x,player.feet-h.y,player.z-h.z)>16;
    if(away&&!h.end&&age>3){h.end=t;motes.burst(t,h.x,h.y+1.5,h.z,80,wide(h),1.6,.08,3.6,0);}
    const go=h.end?smooth(t,h.end,h.end+2.6):0;if(go>=1){home=null;petals.end();plate.end();light.end();slab.visible=posts.m.visible=beam.m.visible=pearls.m.visible=false;return;}
    const R=wide(h),show=1-go,tall=5.6+2.2*h.grow,breath=.02*Math.sin(t*.8);
    // The floor rests level on the 蓮蓬. On the ground the flower lies low and open like a lily on water; in the air it stands full.
    {const U=R*.99/.8,tallness=.17+.55*smooth(up,.4,9);plate.put(0,0,0,U/.78,.1+.9*smooth(age,0,2.4),smooth(age,0,.9)*show,t*.04,3,null,t*.3);plate.mesh.scale.set(1,tallness,1);plate.mesh.position.set(h.x,h.y-.03-.482*U*tallness,h.z);}
    slab.visible=true;slab.position.set(h.x,h.y,h.z);slab.rotation.y=h.turn;slab.scale.setScalar(R*.97);slab.material.uniforms.uShow.value=smooth(age,.1,.8)*show;slab.material.uniforms.uOpen.value=smooth(age,.4,2.8);
    light.put(h.x,h.y+.02,h.z,R*1.25,smooth(age,1,4)*.99,.55*show*(1-smooth(up,2,20)*.4),t*.1,0);
    // Roofs: lotuses turned over, closing down like eaves. Two more stand above when it grows.
    const roofs=[[tall,R*1.66,8,1],[tall+3.95,R*1.2,2,h.grow],[tall+7.1,R*.84,0,smooth(h.grow,.45,1)]];
    roofs.forEach(([y,s,tone,k],i)=>{if(k<=.01)return;const a=smooth(age,1.5+.5*i,4.2+.5*i)*k;
      petals.put(h.x,h.y+y+.215*s+(1-a)*2.4,h.z,s*(.5+.5*a),.4+.56*a+breath,smooth(a,.02,.5)*show,(i%2?-1:1)*t*.03+i*.3,tone,flip,t*.4+i);});
    // a small lotus finial, upright
    petals.put(h.x,h.y+(roofs[2][0]+.23*roofs[2][1])*h.grow+(tall+.23*roofs[0][1])*(1-h.grow),h.z,1.7,.75,smooth(age,3.4,4.8)*show,t*.1,0,null,t);
    let n=0;const D=posts.data;
    for(let k=0;k<TIERS;k++){
      const lift=k===1?tall+.55:k===2?tall+4.35:0,height=k===1?3.5:k===2?2.85:tall+.15,r=k===0?R*.83:k===1?R*.56:R*.36,K=k===0?1:k===1?h.grow:smooth(h.grow,.4,1);if(K<.02)continue;
      for(let i=0;i<POSTS;i++){const a=h.turn+(i+.5)/POSTS*6.2832,c=tones[[2,4,3,7][(i+k)%4]];
        D.at447.setXYZW(n,h.x+Math.sin(a)*r,h.y+lift,h.z+Math.cos(a)*r,(k?.72:1.18)+.22*h.grow);D.run447.setXYZW(n,show*K,height,smooth(age,.9+.13*i+.8*k,2.7+.13*i+.8*k)*K,0);D.tint447.setXYZ(n,c.r,c.g,c.b);n++;}
    }
    for(const k in D)D[k].needsUpdate=true;posts.g.instanceCount=n;posts.m.visible=n>0;
    const G=beam.data,ring=smooth(age,2.2,4.4)*show;let m=0;
    for(const [y,r,w,k] of [[tall-.05,R*.83,.14,1],[.86,R*.83,.055,1],[.16,R*.83,.08,1],[tall+3.95,R*.56,.1,h.grow],[tall+7.05,R*.36,.09,smooth(h.grow,.5,1)]]){if(k<.05)continue;G.at447.setXYZW(m,h.x,h.y+y,h.z,r);G.run447.setXYZW(m,ring*k,w,0,0);m++;}
    G.at447.needsUpdate=G.run447.needsUpdate=true;beam.g.instanceCount=m;beam.m.visible=ring>.01;
    const Z=pearls.data;let q=0;const hang=smooth(age,3.2,5.4);
    if(hang>0){for(let i=0;i<S;i++){const a=h.turn+i/S*6.2832,r=R*.83,long=i===0?3:i%4===0?B:i%2?B-5:B-3;for(let j=0;j<long;j++){
        const d=.17*(j+1)*hang,sway=.012*j*Math.sin(t*1.1+i*.9),c=j===long-1?tones[[4,2,6,0][i%4]]:j%5===4?tones[0]:null;
        Z.at447.setXYZW(q,h.x+Math.sin(a)*(r+sway),h.y+tall-.1-d,h.z+Math.cos(a)*(r+sway),j===long-1?.082:j%5===4?.055:.044);Z.tint447.setXYZ(q,...(c?[c.r,c.g,c.b]:[1,.94,.9]));Z.show447.setX(q,hang*show);q++;}}
      for(const k in Z)Z[k].needsUpdate=true;}
    pearls.g.instanceCount=q;pearls.m.visible=q>0;
    petals.end();plate.end();light.end();
  }
  return {key:'abode',char:'宮',name:'隨念宮殿',colour:'#c23b52',text:'abode447',call,update,floor,inside,get home(){return home;},clear(){home=null;},
    stop:{key:'mindAbode',name:'隨念宮殿',desc:'一念現，再念高，三念升空',x:62,z:-62,floor:0,yaw:.42,pitch:.16}};
})());
mind441.add(abode447);
