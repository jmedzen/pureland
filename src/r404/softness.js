// The ground keeps its original optical depth. A footfall displaces only a
// local patch of the top interface. Two successive soles and a deliberate
// touch can coexist. All positions are metres, independent of screen size.
function yieldingGlass404(T){
  const steps=[0,1,2].map(()=>new T.Vector4(0,0,-100,0));
  const tangents=steps.map(()=>new T.Vector2(0,-1));
  const active={value:0};
  const uniforms={uFeet404:{value:steps},uStride404:{value:tangents},uYield404:active};
  let x=0,z=0,last=-1,progress=0,next=0,planted=false,airborne=false,count=0;
  let start=-100,depth=0,expires=-1;
  function reset(){
    last=-1;progress=0;planted=airborne=false;next=0;start=-100;expires=-1;
    active.value=0;
    for(const v of steps){v.z=-100;v.w=0;}
  }
  function press(i,t,a,b,dx,dz,force){
    const h=Math.hypot(dx,dz);
    const strength=reduceMotion?.38*force:force;
    steps[i].set(a,b,t,strength);
    tangents[i].set(h?dx/h:0,h?dz/h:-1);
    active.value=1;expires=t+1.57;
  }
  function glassAt(a,b){
    // Test the visible edge. The swimming boundary is inset a little to
    // make leaving a pool easy, including the wells and side canals.
    if(Math.max(Math.abs(a),Math.abs(b))<P||inGradePool(a,b))return false;
    for(const [x,z,r] of estates404.wells)if((a-x)**2+(b-z)**2<r*r)return false;
    for(const [x,z,w,h] of estates404.canals)if(Math.abs(a-x)<w&&Math.abs(b-z)<h)return false;
    const v=poolTower404.floor(a,b,0)??court.floor(a,b)??houses404.floor(a,b,0)??classic404.floor(a,b)??realm402.floor(a,b);
    return v===0&&!realm402.basins.some(([bx,,bz,r])=>(a-bx)**2+(b-bz)**2<r*r);
  }
  function bare(a,b){
    return player.onGround&&!player.flying&&Math.abs(player.feet)<=.055&&
      glassAt(player.x,player.z)&&glassAt(a,b);
  }
  function touch(point,t){
    // The touch button can still hold the previous frame's target.
    if(!bare(point.x,point.z))return;
    press(2,t,point.x,point.z,point.x-player.x,point.z-player.z,1.21);
  }
  function begin(d){
    reset();
    if(d?.key==='softness'){
      const k=.67;press(2,simT,d.x-Math.sin(d.yaw)*k,d.z-Math.cos(d.yaw)*k,-Math.sin(d.yaw),-Math.cos(d.yaw),1.15);
    }
  }
  function step(t,p,floor,pool,enabled){
    const elapsed=t-last,dx=p.x-x,dz=p.z-z,distance=Math.hypot(dx,dz);
    if(t>expires)active.value=0;
    if(!enabled||p.flying||pool||Math.abs(floor)>.005||distance>1.22||elapsed>.18||t<last){
      // Preserve a touch initiated by the initial tour view.
      if(last>=0||!enabled||p.flying||pool||floor!==0)reset();
      last=t;x=p.x;z=p.z;
      return 0;
    }
    last=t;x=p.x;z=p.z;
    if(!p.onGround||Math.abs(p.feet)>.051){
      // Stair and bank transitions ease the eye down while still grounded.
      if(!p.onGround&&p.feet>.171)airborne=true;
      progress=0;planted=false;return 0;
    }
    if(airborne){
      airborne=false;
      if(!glassAt(p.x,p.z))return 0;
      press(0,t,p.x,p.z,-Math.sin(p.yaw),-Math.cos(p.yaw),1.42);
      audio.step518?.('glass',{heavy:true,speed:5,x:p.x,y:0,z:p.z});
      start=t;depth=.019;progress=0;planted=true;count++;
    }else if(distance>.00002&&elapsed>.00001){
      const vx=dx/distance,vz=dz/distance;
      const speed=Math.min(8,distance/elapsed),stride=.546+.221*speed;
      progress+=distance;
      if(progress>=(planted?stride:.153)){
        // The foot reaches ahead of the body's centre before taking weight.
        progress=planted?progress%stride:0;
        const side=(next?1:-1)*.106,forward=Math.min(.59,.216+.085*speed);
        const a=p.x+vx*forward-vz*side,b=p.z+vz*forward+vx*side;
        // The leading sole may already be over a stair or the waterline.
        if(glassAt(p.x,p.z)&&glassAt(a,b)){
          press(next,t,a,b,vx,vz,.843+.035*speed);
          audio.step518?.('glass',{speed,x:a,y:0,z:b});
          planted=true;next^=1;count++;
          start=t;depth=.0051+.00068*speed;
        }
      }
    }else if(t-start>.32){planted=false;progress=0;}
    // A single overdamped compression and release. The physical capsule,
    // jump apex, stair heights and heading are never moved by this offset.
    const age=(t-start)*13.4;
    return reduceMotion||age<0||age>8?0:-depth*age*Math.exp(1-age);
  }
  return {uniforms,step,touch,begin,bare,glassAt,steps,active,get count(){return count;}};
}
const glassStrain404=`
  uniform vec4 uFeet404[3];
  uniform vec2 uStride404[3];
  uniform float uYield404;
  // A smooth anisotropic dimple and its spatial derivative. The normal is
  // evaluated at the same surface as the ray's parallax displacement.
  vec4 contact404(vec2 p){
    vec4 total=vec4(0.);
    for(int i=0;i<3;++i){
      vec4 a=uFeet404[i];
      float age=uTime-a.z;
      if(age<0.||age>1.57||a.w<=.0)continue;
      vec2 v=uStride404[i],u=vec2(-v.y,v.x),d=p-a.xy;
      float radial=dot(d,d);
      if(radial>1.48)continue;
      float release=smoothstep(.026,.69,age);
      vec2 width=vec2(.224,.337)+release*.192;
      vec2 q=vec2(dot(d,u),dot(d,v))/width;
      float r2=dot(q,q);
      float stress=a.w*smoothstep(0.,.125,age)*(1.-smoothstep(.141,1.49,age));
      float h=-.038*stress*exp(-r2*1.04);
      vec2 slope=2.08*h*(q.x*u/width.x+q.y*v/width.y);
      // A soft caustic grazes the rim and opens into petals in the last
      // light. No mark is left on the glass when the pressure is released.
      float r=sqrt(r2+.00001);
      float a4=q.x*q.x*q.y*q.y;
      float petal=1.-8.*a4/(r2*r2+.0001);
      float fold=.58+.42*(2.*petal*petal-1.);
      float rim=r-.733-.273*release-.196*fold*release;
      float beam=stress*exp(-rim*rim*(16.+15.*release))*(.43+.57*fold);
      total+=vec4(slope,h,beam);
    }
    return total;
  }
`;
