// T0360, 271b28: 若欲食時，七寶應器自然在前，金、銀、琉璃、車𤦲、瑪瑙、珊瑚、虎珀、明月真珠如是眾鉢隨意而至，
// 百味飲食自然盈滿。雖有此食實無食者，但見色、聞香，意以為食，自然飽足，身心柔軟，無所味著。事已化去，時至復現。
// Seven bowls come before the visitor and fill. Resting the eyes on one is enough:
// its colour and fragrance come across as light. When all have been seen they are gone.
TEXT.feast446={t:'若欲食時，七寶應器自然在前…百味飲食自然盈滿。雖有此食實無食者，但見色、聞香，意以為食，自然飽足…事已化去，時至復現。',s:'《佛說無量壽經》卷上',place:'七寶應器'};
const feast446=wish442.add((()=>{
  const {T,flowers,motes,chime,smooth,pool}=mind441,N=7,PIECES=LOW?30:64,STAY=70;
  const jewels=[['#ffb01f','金鉢'],['#c9d6ff','銀鉢'],['#1d55ff','琉璃鉢'],['#ff8a2a','虎珀鉢'],['#ff3d55','珊瑚鉢'],['#3fcf9a','瑪瑙鉢'],['#f4e6ff','明月真珠鉢']].map(([c,name])=>({c:C(c,1),name}));
  const bowl=(()=>{const q=[[.0,.02],[.075,.012],[.092,0],[.1,.012],[.094,.03],[.13,.052],[.178,.1],[.2,.152],[.207,.186],[.203,.193],[.193,.188],[.187,.152],[.165,.104],[.12,.064],[.06,.05],[.0,.047]].map(([x,y])=>new T.Vector2(Math.max(x,.0005),y));
    return new T.LatheGeometry(new T.SplineCurve(q).getPoints(LOW?22:44),LOW?24:56);})();
  const ware=pool(N,bowl,new T.ShaderMaterial({uniforms:{...shared},transparent:true,side:T.DoubleSide,
    vertexShader:`attribute vec4 at446;attribute vec4 state446;attribute vec3 tint446;varying vec3 nn,vv,p,tint;varying vec4 state;
      void main(){tint=tint446;state=state446;p=position;float c=cos(state.z),s=sin(state.z);mat3 m=mat3(c,0.,-s,0.,1.,0.,s,0.,c);nn=m*normal;vec4 w=vec4(m*position*at446.w+at446.xyz,1.);vv=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:aurum411+`varying vec3 nn,vv,p,tint;varying vec4 state;
      void main(){
        vec3 n=normalize(nn),v=normalize(vv);if(!gl_FrontFacing)n=-n;if(dot(n,v)<0.)n=-n;
        float a=atan(p.x,p.z),h=p.y/.193,r=length(p.xz),nv=clamp(dot(n,v),0.,.99999),rim=pow(1.-nv,2.6);vec3 L=normalize(vec3(.4,.9,.35)),R=reflect(-v,n);
        // two rows of lotus petals in relief about the wall
        float f=fract(a*12./6.2832+.5*step(.52,h))-.5,g=h<.52?(h-.16)/.36:(h-.52)/.36,edge=.5*sqrt(max(0.,1.-g*g))-abs(f),fw=fwidth(f)+.01;
        float line=(1.-smoothstep(.02,.03+fw,abs(edge)))*step(.0,g)*step(g,1.),fill=smoothstep(0.,.12,edge)*step(0.,g);
        vec3 deep=pow(max(tint,vec3(.01)),vec3(1.5));float key=.5+.5*dot(n,L);
        vec3 col=mix(deep,tint*1.1,key)*(.72+.4*fill*(1.-g*.5));
        // light gathered in the thickness of the stone and at the foot
        col+=tint*(.5*pow(max(0.,dot(-n,L)),1.4)+.38*rim+.3*exp(-pow((h-.2)/.12,2.)));
        col+=vec3(1.)*(1.1*pow(max(0.,dot(R,L)),90.)+.24*pow(max(0.,dot(R,L)),12.))+mix(vec3(.2,.5,1.),vec3(.8,1.1,1.4),R.y*.5+.5)*(.05+.4*rim);
        float metal=max(line*.9,max(smoothstep(.93,.955,h),1.-smoothstep(.1,.14,h)));
        if(metal>.01)col=mix(col,gold411(n,v,p*6.,vec3(.86,.34,.032),.2,.95,1.,.002)*1.12,metal);
        col+=mix(tint,vec3(1.,.9,.7),.6)*state.y*.55;
        float born=1.-smoothstep(0.,.9,state.x);col=mix(col,mix(tint,vec3(1.,.95,.8),.5)*1.6,born);
        gl_FragColor=vec4(col,smoothstep(0.,.5,state.x)*mix(.8+.2*rim,1.,metal));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['at446',4],['state446',4],['tint446',3]],7.2,'七寶應器');
  // A hundred flavours, one kind to a bowl: rice of light, pomegranate, honey drops, grapes, jade
  // dumplings, lotus petals and peaches. Each is a clear body with light and a heart inside it.
  const morsel=(()=>{const g=new T.IcosahedronGeometry(1,LOW?2:3),p=g.attributes.position,m=new Map(),pos=[],ix=[];
    for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],k=v.map(x=>x.toFixed(4)).join();let j=m.get(k);if(j==null){j=pos.length/3;pos.push(...v);m.set(k,j);}ix.push(j);}
    const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(pos,3));o.setIndex(ix);return o;})();
  const food=pool(N*PIECES,morsel,new T.ShaderMaterial({uniforms:{...shared},transparent:true,
    vertexShader:mind441.GLSL+`attribute vec4 at446,pose446;attribute vec3 size446,tint446;attribute vec2 show446;varying vec3 nn,vv,tint,o,lv,ln;varying vec2 show;
      vec3 form(vec3 p,float k){
        float a=atan(p.x,p.z),r=length(p.xz),y=p.y;
        if(k>.5&&k<1.5){p.xz*=1.-.42*smoothstep(-.3,1.,y);p.y+=.22*smoothstep(.4,1.,y);}
        else if(k>3.5&&k<4.5){p.xz*=1.+.085*cos(a*10.+y*1.6)*smoothstep(-.4,.4,y)*(1.-smoothstep(.75,1.,y));p.y+=.32*exp(-r*r*22.)*step(0.,y);p.y*=.92;}
        else if(k>4.5&&k<5.5){p.x*=1.-.35*smoothstep(-.2,1.,p.z);p.y=y*.12+.42*p.x*p.x+.3*p.z*p.z;}
        else if(k>5.5){float c=exp(-pow(a/.3,2.))*r;p*=1.-.13*c;p.y+=.2*pow(max(0.,y),9.);p.xz*=1.+.05*(1.-y);}
        return p;}
      void main(){tint=tint446;show=show446;o=position;float k=show.y;vec3 q=normalize(position),t=normalize(cross(q,abs(q.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.))),b=cross(q,t);
        vec3 p=form(q,k),n=normalize(cross(form(normalize(q+t*.03),k)-p,form(normalize(q+b*.03),k)-p)+q*1e-5);if(dot(n,q)<0.&&k<4.5)n=-n;
        ln=normalize(n/size446);nn=turn441(pose446,ln);vec4 w=vec4(turn441(pose446,p*size446)*at446.w+at446.xyz,1.);vv=cameraPosition-w.xyz;lv=turn441(vec4(-pose446.xyz,pose446.w),vv);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float uTime;varying vec3 nn,vv,tint,o,lv,ln;varying vec2 show;
      vec3 sky(vec3 d){return mix(vec3(1.05,1.1,1.2),vec3(.25,.6,1.3),smoothstep(-.1,.8,d.y));}
      void main(){
        vec3 n=normalize(nn),v=normalize(vv);if(dot(n,v)<0.)n=-n;vec3 L=normalize(vec3(.4,.9,.35)),R=reflect(-v,n);float k=show.y,nv=clamp(dot(n,v),0.,.99999),rim=pow(1.-nv,2.4),wrap=.5+.5*dot(n,L);
        vec3 soft=mix(tint,vec3(1.,.99,.96),.3),deep=pow(max(tint,vec3(.02)),vec3(1.5));
        // light crosses the body and gathers on the far side from the sun
        vec3 lt=normalize(lv),ray=refract(-lt,normalize(ln),.74);float along=max(0.,-dot(ray,normalize(ln)));
        vec3 far=o+ray*along*1.7;float gather=pow(max(0.,dot(normalize(far),-normalize(ln+vec3(0.,.4,0.)))),2.);
        vec3 col=mix(deep,soft,.35+.5*wrap)+soft*(.34*gather+.22*(1.-along));
        // the heart, seen through the flesh
        float d=length(cross(ray,-o)),heart=1.-smoothstep(.2,.46,d);
        if(k<.5)col+=vec3(.9,.95,1.)*.24*heart;
        else if(k<1.5)col=mix(col,mix(tint,vec3(1.,.93,.86),.72)*1.15,heart*.75);
        else if(k<2.5)col+=vec3(1.4,.95,.35)*heart*.7;
        else if(k<3.5)col=mix(col,deep*1.35+vec3(.25,.1,.4),heart*.45)+soft*.18*(1.-smoothstep(.1,.5,abs(o.y-.5)));
        else if(k<4.5){float a=atan(o.x,o.z);col=mix(col,vec3(1.,.98,.88),.3+.3*pow(abs(cos(a*5.+o.y*.8)),6.)*smoothstep(-.3,.4,o.y));col+=vec3(.7,1.1,.5)*heart*.4;}
        else if(k<5.5){float x=o.x/max(.2,1.-.35*o.z);col=mix(mix(tint,vec3(1.,.97,.94),.6-.5*o.z),deep*1.1,.22*pow(abs(cos(x*11.)),8.))+soft*.2;}
        else{float blush=smoothstep(-.5,.9,o.y+.4*sin(atan(o.x,o.z)));col=mix(col,vec3(1.15,.32,.42),blush*.5)+vec3(1.,.8,.5)*heart*.25;}
        col+=sky(R)*(.05+.55*rim)+vec3(1.)*(1.1*pow(max(0.,dot(R,L)),110.)+.14*pow(max(0.,dot(R,L)),10.));
        float born=1.-smoothstep(0.,.9,show.x);col=mix(col,mix(tint,vec3(1.,.95,.8),.6)*1.7,born);gl_FragColor=vec4(col,smoothstep(0.,.5,show.x)*(.86+.12*rim));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['at446',4],['pose446',4],['size446',3],['tint446',3],['show446',2]],7.1,'百味飲食');
  const crown=flowers(N,{tiny:true,pod:.42,glass:.8,order:7.15,name:'百味頂華'});
  const seats=flowers(N,{glass:.9,order:7,name:'應器蓮座'});
  // colours, sizes and proportions of what fills each bowl
  const menu=[
    {c:['#f2efff','#ffffff','#ffeec8'],s:.0195,q:[.66,.66,1.25]},{c:['#ff2f55','#ff6278','#e81f52'],s:.025,q:[1,1,1]},{c:['#ffd04a','#ffb42e','#ffe48a'],s:.026,q:[1,.96,1]},
    {c:['#8f5cff','#7440f0','#b48cff'],s:.027,q:[1,1.12,1]},{c:['#a6ecb4','#7fdca0','#dcf7c4'],s:.036,q:[1,.86,1]},{c:['#ff9cc6','#ffb8d8','#ffe2ee'],s:.043,q:[.85,1,1.15]},{c:['#ffc46a','#ffb050','#ffd690'],s:.034,q:[1,.98,1]}
  ].map(m=>({...m,c:m.c.map(x=>C(x,1))}));
  const Q=new T.Quaternion(),E=new T.Euler(),v=new T.Vector3(),dir=new T.Vector3();
  const heap=Array.from({length:N},(_,k)=>Array.from({length:PIECES},(_,i)=>{
    const u=(i+.5)/PIECES,a=i*2.39996+k,r=.15*Math.sqrt(1-u),h=.13+.095*u*(2-u)*.62+(i%3)*.003,z=(i*.618+k*.31)%1;
    if(k===0)E.set(z*2-1,a+z*4,z*9);else if(k===5)E.set(-.75+.5*u,a,0,'YXZ');else E.set((1-u)*.7*Math.cos(a),a*(k===4?1:3),-(1-u)*.7*Math.sin(a));const q=new T.Quaternion().setFromEuler(E);E.order='XYZ';
    return {x:Math.sin(a)*r,y:h,z:Math.cos(a)*r,s:.86+.32*z,q,u};}));
  let set=null,looked=-1,since=0;
  function call(t){
    if(set&&!set.end){set.end=t;return true;}
    const f=v.set(-Math.sin(player.yaw),0,-Math.cos(player.yaw)).clone(),yaw=player.yaw,o=camera.position;
    set={at:t,end:null,yaw,x:o.x,y:o.y,z:o.z,done:0,list:Array.from({length:N},(_,i)=>{const thin=Math.max(0,Math.min(1,(1.15-camera.aspect)/.6)),a=(i-3)*(.31-.115*thin),r=(1.46-.05*Math.cos(a*2))*(1+.72*thin);
      return {x:o.x-Math.sin(yaw-a)*r,y:o.y-.62-.2*thin+(.035+.05*thin)*Math.abs(i-3),z:o.z-Math.cos(yaw-a)*r,tone:i,seen:0,taken:null,wait:.25+.17*[3,1,5,0,4,2,6].indexOf(i)};})};
    looked=-1;for(const b of set.list)motes.gather(t+b.wait,b.x,b.y+.1,b.z,12,.6,.026,1.3,jewels[b.tone].c);
    return true;
  }
  function update(t,dt){
    seats.begin();crown.begin();
    if(!set){ware.m.visible=food.m.visible=false;seats.end();crown.end();return;}
    if(!set.end&&(t-set.at>STAY||Math.hypot(camera.position.x-set.x,camera.position.z-set.z)>3.4||set.done===N&&set.list.every(b=>t-b.taken>2.6)))set.end=t;
    const out=set.end?smooth(t,set.end,set.end+1.7):0;if(out>=1){set=null;ware.m.visible=food.m.visible=false;seats.end();crown.end();return;}
    camera.getWorldDirection(dir);let near=-1,best=.982;
    for(const [i,b] of set.list.entries()){v.set(b.x,b.y+.12,b.z).sub(camera.position).normalize();const k=v.dot(dir);if(k>best&&t-set.at>3.2&&!set.end){best=k;near=i;}}
    if(near!==looked){looked=near;since=t;if(near>=0)chime(near,.2,set.list[near].x,set.list[near].z);}
    const W=ware.data,F=food.data;let n=0;
    for(const [i,b] of set.list.entries()){
      const age=t-set.at-b.wait,show=smooth(age,.2,1.15)*(1-smooth(out,.1*i*.6,.55+.1*i*.6)),J=jewels[b.tone],m=menu[i];
      b.seen+=((i===looked?1:0)-b.seen)*(1-Math.exp(-5*dt));
      // Colour seen and fragrance met: the food becomes light and comes to the visitor.
      if(i===looked&&b.taken==null&&t-since>.85){b.taken=t;set.done++;chime(i+3,.45,b.x,b.z);
        for(let k=0;k<(LOW?14:34);k++){const p=heap[i][(k*7)%PIECES],c=m.c[k%3],px=b.x+p.x,py=b.y+p.y,pz=b.z+p.z,L=1.7+.7*Math.random();
          motes.one(t+.02*k,px,py,pz,(camera.position.x-px)*.5/L*1.5+.12*(Math.random()-.5),(camera.position.y-.34-py)/L*1.45,(camera.position.z-pz)*.5/L*1.5+.12*(Math.random()-.5),.03,L,c);}}
      const bob=.008*Math.sin(t*1.1+i),y=b.y+bob+.05*(1-smooth(age,.2,1.5)),taken=b.taken==null?0:smooth(t,b.taken,b.taken+1.5);
      W.at446.setXYZW(i,b.x,y,b.z,.72+.28*smooth(age,.2,1.3));W.state446.setXYZW(i,show,b.seen,set.yaw+t*.08,0);W.tint446.setXYZ(i,J.c.r,J.c.g,J.c.b);
      seats.put(b.x,y-.045-.376*.35,b.z,.35,.3+.7*smooth(age,0,1.4),smooth(age,0,.7)*(1-out),i+t*.05,[0,8,3,7,6,4,2][i],null,t+i);
      crown.put(b.x,y+.205,b.z,.085,smooth(age,2,3.4),smooth(age,1.9,2.6)*(1-smooth(taken,.5,.9))*(1-out),i,[4,0,2,8,3,5,1][i],null,t+i*2);
      for(const [k,p] of heap[i].entries()){
        const s=smooth(age,1.25+.9*p.u,1.75+.9*p.u)*(1-smooth(taken,.75*p.u,.75*p.u+.25))*(1-out);if(s<=.004)continue;
        F.at446.setXYZW(n,b.x+p.x,y+p.y+.05*(1-s),b.z+p.z,m.s*p.s*(.5+.5*s));F.pose446.setXYZW(n,p.q.x,p.q.y,p.q.z,p.q.w);F.size446.setXYZ(n,...m.q);const c=m.c[k%3];F.tint446.setXYZ(n,c.r,c.g,c.b);F.show446.setXY(n,s,i);n++;
      }
    }
    for(const k in W)W[k].needsUpdate=true;ware.g.instanceCount=N;ware.m.visible=true;
    food.g.instanceCount=n;food.m.visible=n>0;if(n)for(const k in F)F[k].needsUpdate=true;
    seats.end();crown.end();
  }
  return {key:'feast',char:'食',name:'七寶應器',colour:'#e08a1e',text:'feast446',call,update,get set(){return set;},clear(){set=null;},
    stop:{key:'mindFeast',name:'七寶應器',desc:'見色聞香，自然飽足',x:-18,z:-58,floor:0,yaw:-.22,pitch:-.34}};
})());
mind441.add(feast446);
