// T0360, 272a18: 風吹散華遍滿佛土，隨色次第而不雜亂，柔軟光澤馨香芬烈，足履其上陷下四寸，
// 隨舉足已還復如故。華用已訖地輒開裂，以次化沒清淨無遺，隨其時節風吹散華，如是六反。
// A wind brings the flowers in, colour after colour, and lays them in one of six patterns.
// They give under each step and rise again. When they are done with, seams of light open
// in the ground and the flowers go down through them in the order in which they came.
TEXT.wind451={t:'風吹散華，遍滿佛土，隨色次第，而不雜亂，柔軟光澤，馨香芬烈，足履其上，陷下四寸，隨舉足已，還復如故。華用已訖，地輒開裂，以次化沒，清淨無遺。隨其時節，風吹散華，如是六反。',s:'《佛說無量壽經》卷上',place:'風吹散華'};
const windflowers451=wish442.add((()=>{
  const {T,motes,chime,smooth,lapis,tones}=mind441,N=LOW?1500:4000,R=LOW?11.5:17,STEPS=10,STAY=70,ORDER=8;
  const uni={...shared,uAge:{value:0},uOut:{value:-1},uAt:{value:new T.Vector3()},uWind:{value:new T.Vector2(1,0)},uStep:{value:Array.from({length:STEPS},()=>new T.Vector4(0,0,-99,0))},uBody:{value:new T.Vector4()}};
  // ten petals in two whorls about a small heart
  const geo=(()=>{const p=[],m=[],ix=[];
    for(const [n,L,W,y0,rise,off] of [[6,.5,.215,.0,.13,0],[6,.37,.165,.05,.25,.5]])for(let k=0;k<n;k++){const a=(k+off)/n*6.2832,s=Math.sin(a),c=Math.cos(a),b=p.length/3;
      for(const [u,w,h] of [[.05,.34,0],[.4,1,.26],[.74,1,.66],[1.02,.86,1.04]])for(const e of [-1,0,1]){const r=u*L,x=e*w*W,y=y0+rise*Math.pow(h,1.3)+Math.abs(e)*w*(.05+.05*Math.sin(u*9+k*2.4+e*1.3));p.push(s*r+c*x,y,c*r-s*x);m.push(u,e*w);}
      for(let i=0;i<3;i++)for(let j=0;j<2;j++){const q=b+i*3+j;ix.push(q,q+1,q+3,q+1,q+4,q+3);}}
    // the heart: a dome, and about it a crown of stamens whose outline the shader cuts
    const b=p.length/3;p.push(0,.15,0);m.push(-1,0);for(let j=0;j<8;j++){const a=j/8*6.2832,s=Math.sin(a),c=Math.cos(a);p.push(s*.075,.135,c*.075,s*.17,.15,c*.17);m.push(-1,.44,-1,1);const n=(j+1)%8;ix.push(b,b+1+2*j,b+1+2*n,b+1+2*j,b+2+2*j,b+1+2*n,b+1+2*n,b+2+2*j,b+2+2*n);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('leaf451',new T.Float32BufferAttribute(m,2));g.setIndex(ix);g.computeVertexNormals();return g;})();
  const field=mind441.pool(N,geo,new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.DoubleSide,
    vertexShader:mind441.GLSL+`uniform float uAge,uOut,uTime;uniform vec3 uAt;uniform vec2 uWind;uniform vec4 uStep[${STEPS}],uBody;
      attribute vec2 leaf451;attribute vec4 at451,hue451;varying vec3 nn,w,tint;varying vec2 leaf,hp;varying float land,sink,press,own;
      void main(){
        hp=position.xz;own=hue451.w;float d=hue451.w,order=at451.w,s=at451.z;tint=hue451.rgb;leaf=leaf451;
        float fly=clamp((uAge-order*.95-d*1.3)/3.6,0.,1.);land=ease441(fly);
        sink=uOut<0.?0.:ease441((uOut-order*.62-d*.4)/1.9);
        vec2 q=uAt.xz+at451.xy;
        // the weight of a step, and the ring it sends out through the flowers
        press=0.;float wave=0.;
        for(int i=0;i<${STEPS};i++){float a=uTime-uStep[i].z;if(a<0.||a>3.2)continue;float r=distance(q,uStep[i].xy);
          press+=exp(-r*r*5.)*exp(-a*1.7)*cos(a*3.1)*uStep[i].w;
          float f=(r-a*2.6)/.55;wave+=exp(-f*f)*exp(-a*1.15)*uStep[i].w*smoothstep(.2,.9,r);}
        float body=distance(q,uBody.xy);press=clamp(press+exp(-body*body*4.)*uBody.z,-.35,1.);
        vec3 p=position;
        // where the foot comes down they spread flat; around it they lean away
        p.xz*=1.+.3*max(press,0.);p.y*=1.-.72*max(press,0.);
        float t=d*60.+(1.-land)*(5.+4.*d),c=cos(t),e=sin(t);p.xz=mat2(c,-e,e,c)*p.xz;vec3 n=normal;n.xz=mat2(c,-e,e,c)*n.xz;
        float roll=(1.-land)*(3.5+3.*fract(d*7.))+.16*sin(uTime*1.3+dot(q,vec2(.5,.33)))*land*(1.-max(press,0.)),cr=cos(roll),sr=sin(roll);
        vec2 ax=normalize(uWind);vec3 along=vec3(ax.x,0.,ax.y);
        p=p*cr+cross(vec3(-along.z,0.,along.x),p)*sr+vec3(-along.z,0.,along.x)*dot(vec3(-along.z,0.,along.x),p)*(1.-cr);
        n=n*cr+cross(vec3(-along.z,0.,along.x),n)*sr;
        p*=s*(.55+.45*land)*(1.-.75*sink);
        vec3 g=vec3(q.x,uAt.y+.04+.13*fract(d*13.)-.11*press+.13*wave,q.y);
        float f=1.-land;g+=along*(-24.*f*f-3.*f)+vec3(0.,(9.+7.*fract(d*5.))*f*f+1.6*f*sin(land*3.14),0.)+vec3(along.z,0.,-along.x)*sin(land*6.+d*20.)*2.6*f;
        g.y-=sink*.55;
        w=g+p;nn=n;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
        if(fly<=0.||sink>=1.)gl_Position=vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:mind441.PETAL+`varying vec3 nn,w,tint;varying vec2 leaf,hp;varying float land,sink,press,own;
      void main(){
        vec3 n=normalize(nn),v=normalize(cameraPosition-w);if(dot(n,v)<0.)n=-n;
        // the outline is cut here, so it stays a smooth curve however near the eye comes
        // Each flower has its own petal: round, notched, or drawn to a point, and a lip that is never quite straight.
        float u=clamp(leaf.x,.02,1.),sort472=fract(own*3.7),point=sort472>.66?1.55:sort472>.33?.8:.62;
        float ruffle=.035*sin(u*17.+own*40.+leaf.y*3.)+.02*sin(u*41.+own*90.);
        float wide=pow(max(0.,1.-pow(abs(u-.62)/(u<.62?.72:.385),2.3)),point)*(1.+ruffle)-(sort472>.33&&sort472<.66?.16*exp(-pow(leaf.y/.16,2.))*smoothstep(.86,1.,u):0.);
        if(sort472>.33&&sort472<.66&&u>.9+.09*smoothstep(0.,.22,abs(leaf.y)))discard;
        float e=leaf.y/max(wide,.02),aa=max(fwidth(leaf.y)/max(wide,.05),.01),cut=leaf.x<-.5?1.:1.-smoothstep(1.-aa,1.+aa*.5,abs(e));if(cut<.02)discard;
        // the petal is not a plate: it rolls along its length and is folded by its veins
        vec3 side=normalize(cross(vec3(0.,1.,0.),v)+1e-4);n=normalize(n+side*(.34*e+.13*sin(e*9.+u*5.+own*20.))*smoothstep(.05,.4,u)+vec3(0.,.22*sin(u*7.+own*30.),0.));
        float pale=1.-smoothstep(.12,.4,max(tint.r,max(tint.g,tint.b))-min(tint.r,min(tint.g,tint.b)));
        // a pale flower keeps a blush in its throat, rose or spring green or gold, and pearl in its shade
        vec3 throat=own<.4?vec3(1.05,.42,.6):own<.7?vec3(.62,.95,.42):vec3(1.12,.78,.28),hue=mix(tint,mix(throat,vec3(1.04,.99,1.),smoothstep(.02,.78+.12*sin(own*50.),u)),pale*.92);
        vec4 q=petal441(hue,u,clamp(e,-1.,1.),n,v);vec3 col=q.rgb;
        float fine=1.-smoothstep(.02,.09,fwidth(e)),fan=pow(.50001+.5*cos(e*(2.+1.6*u)*9.),9.)*smoothstep(.08,.3,u)*(1.-smoothstep(.8,.99,u))*fine;
        vec3 pure=pow(max(hue,vec3(.02)),vec3(1.7));col=mix(col,pure*1.02+vec3(.05,.02,.06),fan*.3+.42*exp(-u*u*26.));
        float key=dot(n,normalize(vec3(.35,1.,.45)));col*=.8+.3*smoothstep(-.3,1.,key);col=mix(col,vec3(.74,.8,1.16)*(.86+.2*key),pale*.62*(1.-smoothstep(-.05,.85,key)));
        col+=vec3(1.,.97,.94)*pow(max(0.,dot(reflect(-v,n),normalize(vec3(.35,1.,.45)))),22.)*.26;
        if(leaf.x<-.5){float r=length(hp)/.17,a=atan(hp.x,hp.y+1e-6),k=a*3.501+own*6.,f=abs(fract(k)-.5)*2.,reach=.72+.26*fract(sin(floor(k)*12.9+own*78.)*437.);
          float stem=step(r,.44)+(1.-smoothstep(.12,.3,f))*step(r,reach)+(1.-smoothstep(.0,.13,length(vec2((r-reach+.06)*1.5,(1.-f-1.)*r*.5))));if(stem<.4)discard;
          float dots=pow(.50001+.5*cos(r*60.)*cos(a*14.),3.);
          col=r<.44?mix(vec3(.95,.62,.1),vec3(1.35,1.05,.42),dots)*(.72+.5*max(0.,key)):mix(vec3(1.3,1.02,.6),vec3(1.32,.8,.16),smoothstep(reach-.16,reach-.1,r));q.a=1.;}
        // they arrive with light on them, and the light shows again as they go
        col=mix(col,vec3(1.5,1.1,.55),clamp((1.-land)*.35+sink*1.1,0.,.85));
        gl_FragColor=vec4(col,min(1.,q.a+.1)*cut*smoothstep(0.,.12,land)*(1.-smoothstep(.55,1.,sink)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['at451',4],['hue451',4]],6.05,'風吹散華');
  // seams of light, one to each colour's edge
  const seam=new T.Mesh(new T.PlaneGeometry(2*R+3,2*R+3).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
    vertexShader:'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uOut;varying vec2 q;void main(){float r=length(q)/${R.toFixed(1)},k=r*${ORDER}.;if(r>1.02||uOut<0.)discard;
      float a=atan(q.x,q.y),i=floor(k+.5),d=abs(k-i)*${(R/ORDER).toFixed(3)},t=uOut-i*.62,open=smoothstep(0.,.8,t)*(1.-smoothstep(2.,3.4,t));
      float jag=.03*sin(a*24.+i*2.)+.02*sin(a*57.);float l=exp(-pow((d+jag)/(.05+.16*open),2.));
      float ray=exp(-pow(abs(sin(a*8.+i*.4))*r*${R.toFixed(1)}/.16,2.))*step(.4,k);
      gl_FragColor=vec4((vec3(1.4,1.,.42)*l+vec3(.6,1.,1.1)*ray*.55)*open,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));seam.visible=false;seam.frustumCulled=false;seam.renderOrder=5.7;scene.add(seam);
  // Six patterns. Each gives an ordered colour, 0 at the middle, for a place in the field.
  const TAU=6.2832,wrap=x=>Math.abs(((x%1)+1)%1-.5)*2;
  const patterns=[
    (r,a)=>r*ORDER,                                                     // rings
    (r,a)=>Math.min(ORDER-1,r/(.42+.58*Math.pow(Math.abs(Math.cos(a*4)),.55))*5.2), // a lotus of eight petals
    (r,a)=>(((r*5+a/TAU*3)%1)+1)%1*4+(r>.62?4:0),                     // a turning wheel
    (r,a)=>r<.2?0:1+wrap(a/TAU*8+(r>.6?.5:0))*3+(r>.6?3.6:0),         // rays
    (r,a)=>{const x=r*Math.sin(a)*3.6,z=r*Math.cos(a)*3.6;return Math.floor(wrap(x)*2)+2*Math.floor(wrap(z)*2)+(r>.72?4:0);}, // jewel squares
    (r,a)=>Math.min(ORDER-1,(r+.13*Math.cos(a*8)*r+.05*Math.cos(a*16))*7.4),  // waves of petals
  ];
  const colours=[[0,1,8,2,3,4,5,6],[2,1,0,8,7,6,5,4],[8,2,4,6,0,3,5,1],[2,8,1,7,5,3,4,6],[0,3,2,5,6,1,4,8],[7,8,2,1,0,6,5,3]];
  let show=null,turn=0,again=false,last=null,slot=0,near=0;
  function lay(t){
    const a=player.yaw,cx=player.x-Math.sin(a)*5.5,cz=player.z-Math.cos(a)*5.5,fits=(x,z)=>lapis(x,z,.45);
    const which=turn++%6,tone=patterns[which],hue=colours[which],D=field.data;let n=0;
    for(let i=0;i<N;i++){
      const r=Math.sqrt((i+.5)/N),b=i*2.399963,x=Math.sin(b)*r*R,z=Math.cos(b)*r*R;
      if(!fits(cx+x,cz+z))continue;
      const k=Math.max(0,Math.min(ORDER-1,Math.floor(tone(r,b%TAU)))),c=tones[hue[k]%tones.length],j=((i*7919)%1000)/1000,g=.94+.12*((i*31)%17)/17;
      D.at451.setXYZW(n,x,z,(LOW?.7:.66)*(.82+.36*j),k);D.hue451.setXYZW(n,c.r*g,c.g*g,c.b*g,j);n++;
    }
    if(n<N*.12)return false;
    field.g.instanceCount=n;D.at451.needsUpdate=D.hue451.needsUpdate=true;
    uni.uAt.value.set(cx,Math.max(0,player.feet>.5?0:player.feet),cz);seam.position.copy(uni.uAt.value);seam.position.y+=.02;
    const wind=a+1.15;uni.uWind.value.set(-Math.sin(wind),-Math.cos(wind));
    show={at:t,end:null,rung:0,n};again=false;return true;
  }
  function call(t){
    if(show&&!show.end){show.end=t;again=true;return true;}
    if(show){again=true;return true;}
    if(!lay(t)){tip('到開闊的琉璃地上，風就會把花吹來',2600);return false;}
    return true;
  }
  function update(t,dt){
    if(!show){field.m.visible=seam.visible=false;return;}
    const f=show,age=t-f.at,far=Math.hypot(player.x-uni.uAt.value.x,player.z-uni.uAt.value.z);
    if(!f.end&&(age>STAY||far>R+38))f.end=t;
    const out=f.end?t-f.end:-1;if(out>ORDER*.62+3.4){show=null;field.m.visible=seam.visible=false;if(again)lay(t);return;}
    field.m.visible=true;seam.visible=out>=0;uni.uAge.value=reduceMotion?99:age;uni.uOut.value=out;
    while(f.rung<ORDER&&age>f.rung*.95+2.6){chime(f.rung,.4,uni.uAt.value.x,uni.uAt.value.z);f.rung++;}
    // steps
    const on=player.onGround&&!player.flying&&Math.abs(player.feet)<.2&&far<R+1;
    near+=((on?1:0)-near)*Math.min(1,dt*6);uni.uBody.value.set(player.x,player.z,near*.85,0);
    if(on&&(!last||Math.hypot(player.x-last.x,player.z-last.z)>.72)){
      const dx=last?player.x-last.x:0,dz=last?player.z-last.z:0,l=Math.hypot(dx,dz)||1,side=slot%2?.16:-.16;
      uni.uStep.value[slot%STEPS].set(player.x-dz/l*side,player.z+dx/l*side,t,1);slot++;last={x:player.x,z:player.z};
      if(age>4)motes.burst(t,player.x,.2,player.z,5,.5,.5,.035,1.6,slot);
    }else if(!on)last=null;
  }
  return {key:'wind',char:'風',name:'風吹散華',colour:'#e86b9a',text:'wind451',call,update,get show(){return show;},set turn(v){turn=v;},clear(){show=null;again=false;},
    stop:{key:'mindWind',name:'風吹散華',desc:'踏下即陷，舉足還復，如是六反',x:20,z:-59,floor:0,yaw:.35,pitch:-.3}};
})());
mind441.add(windflowers451);
