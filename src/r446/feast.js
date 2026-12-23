// T0360, 271b28: 若欲食時，七寶應器自然在前，金、銀、琉璃、車𤦲、瑪瑙、珊瑚、虎珀、明月真珠如是眾鉢隨意而至，
// 百味飲食自然盈滿。雖有此食實無食者，但見色、聞香，意以為食，自然飽足，身心柔軟，無所味著。事已化去，時至復現。
// Seven bowls come before the visitor and fill. Resting the eyes on one is enough:
// its colour and fragrance come across as light. When all have been seen they are gone.
TEXT.feast446={t:'若欲食時，七寶應器自然在前…百味飲食自然盈滿。雖有此食實無食者，但見色、聞香，意以為食，自然飽足…事已化去，時至復現。',s:'《佛說無量壽經》卷上',place:'七寶應器'};
const feast446=wish442.add((()=>{
  const {T,flowers,motes,chime,smooth,pool}=mind441,N=7,PIECES=LOW?26:54,STAY=70;
  const jewels=[['#ffb01f','金鉢'],['#c9d6ff','銀鉢'],['#1d55ff','琉璃鉢'],['#ff8a2a','虎珀鉢'],['#ff3d55','珊瑚鉢'],['#3fcf9a','瑪瑙鉢'],['#f4e6ff','明月真珠鉢']].map(([c,name])=>({c:C(c,1),name}));
  const bowl=(()=>{const q=[[.0,.02],[.075,.012],[.092,0],[.1,.012],[.094,.03],[.13,.052],[.178,.1],[.2,.152],[.207,.186],[.203,.193],[.193,.188],[.187,.152],[.165,.104],[.12,.064],[.06,.05],[.0,.047]].map(([x,y])=>new T.Vector2(Math.max(x,.0005),y));
    return new T.LatheGeometry(new T.SplineCurve(q).getPoints(LOW?22:44),LOW?24:56);})();
  const ware=pool(N,bowl,new T.ShaderMaterial({uniforms:{...shared},transparent:true,side:T.DoubleSide,
    vertexShader:`attribute vec4 at446;attribute vec4 state446;attribute vec3 tint446;varying vec3 nn,vv,p,tint;varying vec4 state;
      void main(){tint=tint446;state=state446;p=position;float c=cos(state.z),s=sin(state.z);mat3 m=mat3(c,0.,-s,0.,1.,0.,s,0.,c);nn=m*normal;vec4 w=vec4(m*position*at446.w+at446.xyz,1.);vv=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:aurum411+`varying vec3 nn,vv,p,tint;varying vec4 state;
      void main(){
        vec3 n=normalize(nn),v=normalize(vv);if(!gl_FrontFacing)n=-n;if(dot(n,v)<0.)n=-n;
        float a=atan(p.x,p.z),h=p.y/.193,r=length(p.xz),nv=max(0.,dot(n,v)),rim=pow(1.-nv,2.6);vec3 L=normalize(vec3(.4,.9,.35)),R=reflect(-v,n);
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
  // A hundred flavours: grains, fruits and petals, each a small translucent body.
  const morsel=new T.IcosahedronGeometry(1,LOW?1:2);
  const food=pool(N*PIECES,morsel,new T.ShaderMaterial({uniforms:{...shared},transparent:true,
    vertexShader:mind441.GLSL+`attribute vec4 at446,pose446;attribute vec3 size446,tint446;attribute float show446;varying vec3 nn,vv,tint,o;varying float show;
      void main(){tint=tint446;show=show446;o=position;vec3 p=position*size446;nn=turn441(pose446,normalize(position/size446));vec4 w=vec4(turn441(pose446,p)*at446.w+at446.xyz,1.);vv=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`varying vec3 nn,vv,tint,o;varying float show;
      void main(){vec3 n=normalize(nn),v=normalize(vv),L=normalize(vec3(.4,.9,.35)),R=reflect(-v,n);float nv=max(0.,dot(n,v)),rim=pow(1.-nv,2.4),wrap=clamp((dot(n,L)+.55)/1.55,0.,1.);
        vec3 deep=pow(max(tint,vec3(.01)),vec3(1.55));vec3 col=mix(deep*.95,tint*1.12,wrap)+tint*(.34*rim+.3*pow(max(0.,dot(-n,L)),1.5));
        col+=tint*.25*(1.-smoothstep(0.,.2,abs(o.y-.75)));col+=vec3(1.)*(.9*pow(max(0.,dot(R,L)),70.)+.16*pow(max(0.,dot(R,L)),9.));
        float born=1.-smoothstep(0.,.9,show);col=mix(col,mix(tint,vec3(1.,.95,.8),.6)*1.7,born);gl_FragColor=vec4(col,smoothstep(0.,.5,show)*.96);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['at446',4],['pose446',4],['size446',3],['tint446',3],['show446',1]],7.1,'百味飲食');
  const seats=flowers(N,{glass:.9,low:true,order:7,name:'應器蓮座'});
  // colours, sizes and proportions of what fills each bowl
  const menu=[
    {c:['#fff4e2','#fffaf2','#ffe9c4'],s:.021,q:[.62,.62,1.25]},{c:['#ff2f4d','#ff5a6e','#d81648'],s:.034,q:[1,.92,1]},{c:['#ffd24a','#ffb52e','#fff0a8'],s:.033,q:[1,.8,1]},
    {c:['#8f4dff','#6a2fe0','#b98bff'],s:.032,q:[1,1.1,1]},{c:['#7be07a','#39c878','#d8f59a'],s:.036,q:[1,.86,1]},{c:['#ffb8d4','#ff7fb0','#fff0f6'],s:.038,q:[1.15,.34,.8]},{c:['#ff9a3a','#ffc36b','#ff7430'],s:.036,q:[1,.9,1]}
  ].map(m=>({...m,c:m.c.map(x=>C(x,1))}));
  const Q=new T.Quaternion(),E=new T.Euler(),v=new T.Vector3(),dir=new T.Vector3();
  const heap=Array.from({length:N},(_,k)=>Array.from({length:PIECES},(_,i)=>{
    const u=(i+.5)/PIECES,a=i*2.39996+k,r=.142*Math.sqrt(1-u),h=.128+.09*u+(i%3)*.004,z=(i*.618+k*.31)%1;
    E.set(z*6,a,z*9);const q=new T.Quaternion().setFromEuler(E);if(k===5)q.setFromEuler(E.set(-.5+.7*z,-a,0));
    return {x:Math.sin(a)*r,y:h,z:Math.cos(a)*r,s:.86+.32*z,q,u};}));
  let set=null,looked=-1,since=0;
  function call(t){
    if(set&&!set.end){set.end=t;return true;}
    const f=v.set(-Math.sin(player.yaw),0,-Math.cos(player.yaw)).clone(),yaw=player.yaw,o=camera.position;
    set={at:t,end:null,yaw,x:o.x,y:o.y,z:o.z,done:0,list:Array.from({length:N},(_,i)=>{const a=(i-3)*.31,r=1.46-.05*Math.cos(a*2);
      return {x:o.x-Math.sin(yaw-a)*r,y:o.y-.62+.035*Math.abs(i-3),z:o.z-Math.cos(yaw-a)*r,tone:i,seen:0,taken:null,wait:.25+.17*[3,1,5,0,4,2,6].indexOf(i)};})};
    looked=-1;for(const b of set.list)motes.gather(t+b.wait,b.x,b.y+.1,b.z,12,.6,.026,1.3,jewels[b.tone].c);
    return true;
  }
  function update(t,dt){
    seats.begin();
    if(!set){ware.m.visible=food.m.visible=false;seats.end();return;}
    if(!set.end&&(t-set.at>STAY||Math.hypot(camera.position.x-set.x,camera.position.z-set.z)>3.4||set.done===N&&set.list.every(b=>t-b.taken>2.6)))set.end=t;
    const out=set.end?smooth(t,set.end,set.end+1.7):0;if(out>=1){set=null;ware.m.visible=food.m.visible=false;seats.end();return;}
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
      seats.put(b.x,y-.055,b.z,.41,.3+.7*smooth(age,0,1.4),smooth(age,0,.7)*(1-out),i+t*.05,[0,8,3,7,6,4,2][i],null,t+i);
      for(const [k,p] of heap[i].entries()){
        const s=smooth(age,1.25+.9*p.u,1.75+.9*p.u)*(1-smooth(taken,.75*p.u,.75*p.u+.25))*(1-out);if(s<=.004)continue;
        F.at446.setXYZW(n,b.x+p.x,y+p.y+.05*(1-s),b.z+p.z,m.s*p.s*(.5+.5*s));F.pose446.setXYZW(n,p.q.x,p.q.y,p.q.z,p.q.w);F.size446.setXYZ(n,...m.q);const c=m.c[k%3];F.tint446.setXYZ(n,c.r,c.g,c.b);F.show446.setX(n,s);n++;
      }
    }
    for(const k in W)W[k].needsUpdate=true;ware.g.instanceCount=N;ware.m.visible=true;
    food.g.instanceCount=n;food.m.visible=n>0;if(n)for(const k in F)F[k].needsUpdate=true;
    seats.end();
  }
  return {key:'feast',char:'食',name:'七寶應器',colour:'#e08a1e',text:'feast446',call,update,get set(){return set;},clear(){set=null;},
    stop:{key:'mindFeast',name:'七寶應器',desc:'見色聞香，自然飽足',x:-18,z:-58,floor:0,yaw:-.22,pitch:-.34}};
})());
mind441.add(feast446);
