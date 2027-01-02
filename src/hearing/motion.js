// Bind the two seated figures once. Local units are one model height.
// Neither the GLB arrays nor the material shared with the hall are modified.
const dharmaMotion = (() => {
  const T=THREE, {sin,cos,abs,hypot}=Math;
  const sat=v=>Math.min(1,Math.max(0,v));
  const smooth=(lo,hi,x)=>{const k=sat((x-lo)/(hi-lo));return k*k*(3-2*k);};
  const pulse=(x,a,b,c,d)=>smooth(a,b,x)*(1-smooth(c,d,x));
  const rig={}, listeners={value:new T.Vector4()}, court={value:new T.Vector4()};
  const common=`
    mat2 hearingRot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
    float hearingOval(vec2 q){float r=clamp(1.-dot(q,q),0.,1.);return r*r*(3.-2.*r);}
  `;
  function bind(key,g,far) {
    const lion=key==='wenshu',p=g.attributes.position,n=p.count;
    // Normalised signed shorts retain sub-pixel precision, including the
    // negative ear weights. Both detail levels share the same storage.
    const skin=new Int16Array(n*4),silk=new Int16Array(n*4);
    const weights=new Float32Array(4),cloth=new Float32Array(4);
    for(let i=0;i<n;i++){
      const x=p.getX(i)*1000,y=p.getY(i)*1000,z=p.getZ(i)*1000;
      const oval=(cx,cy,cz,rx,ry,rz)=>1-smooth(.39,1,hypot((x-cx)/rx,(y-cy)/ry,(z-cz)/rz));
      // x is the neck hinge, y the chest, z the mount's head or trunk and w the ear.
      weights[0]=smooth(lion?771:792,lion?816:835,y);
      weights[1]=smooth(lion?567:591,lion?719:747,y)*(1-smooth(824,905,y))*(1-smooth(85,183,abs(x)));
      if(lion){
        // The raised book and supporting lotus must stay steady above the mane.
        weights[2]=(1-smooth(-126,-45,x))*smooth(260,391,y)*(1-smooth(532,574,y))
          *smooth(38,146,z);
        weights[3]=oval(-322,467,141,47,43,79)-oval(-123,542,145,36,26,62);
      }else{
        // The curl doubles back toward the foreleg. Only the soft trunk
        // between the two pairs of tusks flexes. Keep the ivory and base fixed.
        const root=smooth(-350,-317,x)*(1-smooth(-252,-213,x))*smooth(48,117,z)
                    *(1-smooth(186,224,z))*(1-smooth(247,350,y))*smooth(132,174,y);
        const curl=oval(-245,193,116,81,60,91);
        const tip=oval(-202,231,94,38,64,47);
        weights[2]=Math.max(root*.84,curl*.91,tip)*smooth(130,164,y);
        weights[3]=oval(-115,381,28,84,120,79)*smooth(-39,36,z);
      }
      // Hair beside the cheeks, pendant, loose stole, and overlapping robe hems.
      const side=x-(lion?-7:10), level=y-(lion?0:26);
      cloth[0]=pulse(abs(side),41,53,72,91)*pulse(level,672,729,795,823)*smooth(-20,6,z);
      cloth[1]=oval(lion?0:10,lion?717:750,50,49,41,47);
      cloth[2]=pulse(abs(side),33,58,86,144)*pulse(level,562,627,719,785)*smooth(8,50,z);
      cloth[3]=lion ? oval(63,318,147,94,203,124) : oval(79,391,149,119,164,131);
      for(let j=0;j<4;j++){
        skin[i*4+j]=Math.round(weights[j]*32767);
        silk[i*4+j]=Math.round(cloth[j]*32767);
      }
    }
    for(const [name,values] of [['hearingSkin',skin],['hearingSilk',silk]]){
      const a=new T.BufferAttribute(values,4,true);g.setAttribute(name,a);far.setAttribute(name,a);
    }
  }
  function teacher(key,mat,g,far) {
    bind(key,g,far);
    const lion=key==='wenshu';
    const r=rig[key]={life:new T.Vector4(),face:new T.Vector4(),animal:new T.Vector4(),robe:new T.Vector4()};
    for(const k in r)mat.uniforms['uH_'+k]={value:r[k]};
    const features=lion?
      `const vec4 eyeInfo=vec4(1224.,1560.,78.,77.);
       const vec4 lipInfo=vec4(1896.,78.,77.,54.);
       const float eyeV=39.;`:
      `const vec4 eyeInfo=vec4(3384.,3608.,96.,48.);
       const vec4 lipInfo=vec4(3832.,96.,48.,72.);
       const float eyeV=51.;`;
    const local=`
      uniform vec4 uH_face;
      ${features}
      vec2 hearingEye(vec2 st,float side) {
        return vec2((st.x-(side<0.?eyeInfo.x:eyeInfo.y))/eyeInfo.w,(eyeInfo.z-st.y)/eyeV);
      }
      float hearingLip(float x) {
        float a=(sqrt(x*x+.0324)-.18)/.836;
        return a*(.281-.026*smoothstep(.35,.65,a)+.033*smoothstep(.7,1.,a));
      }
    `;
    const animal=lion?`
      if(hearingSkin.z>0. || abs(hearingSkin.w)>0.) {
        vec3 ear=hearingSkin.w>0.?vec3(-.299,.469,.144):vec3(-.14,.527,.148);
        mat2 flick=hearingRot(-uH_animal.z*hearingSkin.w);
        p.xy=ear.xy+flick*(p.xy-ear.xy);N.xy=flick*N.xy;
        vec3 hinge=vec3(-.209,.426,.123);
        mat2 turn=hearingRot(-uH_animal.x*hearingSkin.z);
        mat2 tip=hearingRot(uH_animal.y*hearingSkin.z);
        p.xz=hinge.xz+turn*(p.xz-hinge.xz);N.xz=turn*N.xz;
        p.yz=hinge.yz+tip*(p.yz-hinge.yz);N.yz=tip*N.yz;
      }
    `:`
      if(hearingSkin.z>0.){
        float curl=smoothstep(-.287,-.201,p.x);
        float bend=hearingSkin.z;
        vec3 swing=vec3(uH_animal.x*(1.-curl*.25),uH_animal.y*(.43+curl),uH_animal.w);
        p+=swing*bend;
        mat2 tip=hearingRot(bend*(uH_animal.x+uH_animal.y*curl)*6.);
        N.xy=tip*N.xy;
      }
      if(hearingSkin.w>0.){
        vec2 pivot=vec2(-.166,.055);
        mat2 fan=hearingRot(hearingSkin.w*uH_animal.z);
        p.xz=pivot+fan*(p.xz-pivot);N.xz=fan*N.xz;
      }
    `;
    mat.vertexShader=common+local+`
      attribute vec4 hearingSkin,hearingSilk;
      uniform vec4 uH_life,uH_animal,uH_robe;
    `+mat.vertexShader.replace('vec4 wp=world*vec4(position,1.);',`
      vec3 p=position,N=normal;
      ${animal}
      float head=hearingSkin.x,breath=hearingSkin.y;
      if(head>0.){
        vec2 px=uv*4096.;
        vec2 lip=(px-lipInfo.xy)/vec2(lipInfo.z,-lipInfo.w);
        vec2 lid=hearingEye(px,px.x<.5*(eyeInfo.x+eyeInfo.y)?-1.:1.);
        float close=hearingOval(vec2(lid.x,.15-lid.y)*vec2(.95,2.27));
        p.y-=uH_face.x*close*${lion?'.00072':'.00063'};
        float gap=lip.y-hearingLip(lip.x);
        float jaw=hearingOval(vec2(lip.x*1.04,(gap+.18)*2.04));
        p.y+=uH_face.y*jaw*(.00032-.00138*(1.-smoothstep(-.13,.09,gap)));
        p.z+=uH_face.y*jaw*.00043;
        vec3 neck=${lion?'vec3(-.008,.782,-.016)':'vec3(.010,.806,-.014)'};
        vec3 chin=(position-${lion?'vec3(-.007,.811,.048)':'vec3(.01,.833,.045)'})/vec3(.039,.022,.032);
        p.y-=uH_face.y*max(0.,1.-dot(chin,chin))*.00114;
        mat2 look=hearingRot(-uH_life.x*head),nod=hearingRot(uH_life.y*head);
        p.yz=neck.yz+nod*(p.yz-neck.yz);N.yz=nod*N.yz;
        p.xz=neck.xz+look*(p.xz-neck.xz);N.xz=look*N.xz;
        p.y+=uH_life.z*head*.49;
      }
      p.y+=uH_life.z*breath*(1.-head*.65);
      p.z+=uH_life.z*breath*1.23*(1.-head);
      p.x+=hearingSilk.x*uH_robe.x+hearingSilk.y*uH_robe.y+hearingSilk.z*uH_robe.z;
      p.z+=hearingSilk.z*uH_robe.z*.55+hearingSilk.w*uH_robe.w;
      p.y+=hearingSilk.y*uH_robe.y*.47+hearingSilk.w*uH_robe.w*.57;
      vec4 wp=world*vec4(p,1.);
    `).replace('mat3(world)*normal','mat3(world)*N');
    // Eyelids use the original UV islands. Slide the upper lid toward the
    // lower lid, taper the lash at both corners and retain the baked skin.
    mat.fragmentShader=local+mat.fragmentShader.replace('vec3 paint=texture2D(uSong,stS).rgb;',`
      vec3 paint=texture2D(uSong,stS).rgb;
      vec2 px=stS*4096.;
      if(px.y<190. && px.x>eyeInfo.x-125. && px.x<lipInfo.x+126.){
        float side=px.x<.5*(eyeInfo.x+eyeInfo.y)?-1.:1.;
        vec2 q=hearingEye(px,side);
        float x=q.x,y=q.y,a=abs(x);
        if(a<1.22 && abs(y)<.68){
          float edge=1.-smoothstep(.80,1.09,a);
          float corner=(x+.88)/.14;
          float upper=.069+.066*x+.051*x*x-.017*exp(-corner*corner);
          float width=.255*pow(max(0.,1.-x*x),.76)*(1.-.23*x);
          float lower=upper-width;
          float aperture=smoothstep(lower-.017,lower+.041,y)*(1.-smoothstep(upper-.050,upper+.014,y))*edge;
          vec2 drift=vec2(-uH_face.z*side*eyeInfo.w,uH_face.w*eyeV);
          vec3 iris=texture2D(uSong,stS+drift*aperture/4096.).rgb;
          paint=mix(paint,iris,aperture);
          float b=uH_face.x;
          float line=upper-width*b*.83;
          float cover=smoothstep(line-.062,line+.005,y)*(1.-smoothstep(upper+.059,upper+.254,y))*edge;
          vec3 skin=texture2D(uSong,stS+vec2(0.,(y-upper-.241)*eyeV)/4096.).rgb;
          skin*=mix(vec3(1.,.86,.79),vec3(1.),smoothstep(line-.04,line+.35,y));
          float blend=smoothstep(.0,.21,b);
          float shut=smoothstep(.74,.98,b)*smoothstep(lower-.105,lower-.027,y)*(1.-smoothstep(upper+.02,upper+.217,y))*edge;
          paint=mix(paint,skin,max(blend*cover,shut));
          float stroke=1.-smoothstep(.015,.067,abs(line-y-.006));
          paint=mix(paint,vec3(.054,.025,.021),stroke*edge*blend*.91);
        }
        vec2 lip=(px-lipInfo.xy)/vec2(lipInfo.z,-lipInfo.w);
        if(abs(lip.x)<1.03 && abs(lip.y)<.63){
          float d=lip.y-hearingLip(lip.x);
          float oval=max(0.,1.-lip.x*lip.x*1.50);
          float open=uH_face.y*oval;
          float mask=1.-smoothstep(.006+open*.032,.034+open*.065,abs(d+open*.024));
          paint=mix(paint,vec3(.129,.029,.031),mask*smoothstep(0.,.30,open)*.72);
        }
      }
    `);
  }
  function guest(original) {
    const shader=common+`uniform vec4 uH_court,uH_guests;`+
      original.vertexShader.replace('vec4 w=world*vec4(position,1.);','vec3 p=position;')
      .replace('pGuest=w.xyz;',`
        vec3 at=world[3].xyz;
        vec2 dv=at.xz-uH_court.xy;
        float dist=length(dv);
        if(dot(uH_court.zw,uH_court.zw)>.5 && dist<18.){
          float lateral=dot(dv,vec2(uH_court.w,-uH_court.z));
          float seed=dot(at.xz,vec2(1.97,3.14));
          float phase=sin(seed)*3.14, delay=fract(abs(seed*1.45));
          float tempo=uH_guests.x,amount=uH_guests.y;
          float idleAmt=max(amount,.28);
          float h=smoothstep(.68,.843,p.y),chest=smoothstep(.30,.74,p.y);
          float breathe=sin(tempo*(1.12+.18*sin(phase))+phase);
          float moment=mod(tempo+13.9*delay,15.5+delay*3.);
          float agree=smoothstep(.0,.91,moment)*(1.-smoothstep(1.17,2.66,moment));
          float visit=uH_guests.z-delay*.63;
          float welcome=smoothstep(.0,.98,visit)*(1.-smoothstep(1.59,3.28,visit));
          float front=1.-smoothstep(3.72,7.,abs(lateral));
          float gazeUp=-.065*(1.-smoothstep(2.8,12.5,dist));
          float idleTurn=clamp(lateral*.012,-.055,.055)+.012*sin(tempo*.42+phase);
          float bow=(agree*.079+welcome*.148+uH_guests.w*.092)*amount;
          float turn=(front*sign(lateral)*welcome*.33+.031*sin(.67*tempo+phase))*amount+idleTurn;
          mat2 nod=hearingRot(bow*(h*.74+chest*.36)+gazeUp*h),look=hearingRot(-turn*h);
          p.yz=vec2(.667,0.)+nod*(p.yz-vec2(.667,0.));n.yz=nod*n.yz;
          p.xz=look*p.xz;n.xz=look*n.xz;
          p.y+=breathe*.0021*chest*idleAmt;
          p.z+=breathe*.0034*chest*(1.-h)*idleAmt;
          // Raise the paired hands a little during a bow.
          float palms=hearingOval((position.xy-vec2(0.,.58))/vec2(.13,.2))*smoothstep(.072,.18,position.z);
          p.y+=palms*bow*.109;
        }
        vec4 w=world*vec4(p,1.);
        pGuest=w.xyz;`);
    return new T.ShaderMaterial({uniforms:{...original.uniforms,uH_court:court,uH_guests:listeners},
      vertexShader:shader,fragmentShader:original.fragmentShader,defines:{...original.defines},side:original.side});
  }
  function update(t,g,amount,visit,salute,voice,wind,follow){
    const greet=pulse(visit,.21,1.17,1.43,3.0),reply=pulse(salute,.22,1.14,1.58,2.91);
    court.value.set(g.x,g.z,sin(g.rot),cos(g.rot));listeners.value.set(t,amount,visit,reply);
    for(const [key,r] of Object.entries(rig)){
      const w=key==='wenshu',now=t+(w?0:3.6),selected=g.speaker===key,k=amount;
      const hello=selected?(greet*.65+reply):0;
      const s=now%(w?18.9:20.7);
      const blink=x=>pulse(x,0,.137,.217,.435);
      const lid=Math.max(blink(s-2.6),blink(s-9.13),blink(s-14.30),selected?blink(salute-.43):0);
      const yaw=.027*sin(now*.57)+.018*sin(now*.233)+follow*(selected?.093:0);
      const nod=.008+.018*sin(now*.76)+.004*sin(now*1.87)+.074*hello;
      const breath=sin(now*(w?1.11:.94))+.13*sin(now*2.22);
      r.life.set(yaw*k,nod*k,breath*.00245*k,0);
      r.face.set(k*lid,selected?k*voice:0,k*(.058*sin(now*.71)+.04*sin(.26*now)+.06*follow),k*(.012*cos(.56*now)-.018*hello));
      const wave=wind*.86+.33+.2*sin(now*.73);
      r.robe.set(.0022*wave*sin(now*1.86),.0017*wave*sin(now*2.33-.42),.0038*wave*sin(now*1.42-.7),.0052*wave*cos(now*1.14-.71)).multiplyScalar(k);
      const f=now%(w?10.6:13.2);
      if(w){
        const twitch=pulse(f,1.68,1.87,1.96,2.34)+.62*pulse(f,7.88,8.06,8.21,8.58);
        r.animal.set(.068*sin(.52*now)-.038*cos(.77*now),.026*sin(.85*now)+.042*hello,.208*twitch,0);
      }else{
        r.animal.set(.012*sin(.821*now),.009*sin(1.12*now+.84)+.004*hello,
          .105*sin(.648*now)+.1*pulse(f,5,5.87,6.03,6.94),.014*cos(.83*now));
      }
      r.animal.multiplyScalar(k);
    }
  }
  return {teacher,guest,update,rig};
})();
