// Gold channels after T0365. A continuous curved section rises from a bed
// of jewel sand, with the crown of the lip just above the moving water.
// Coordinates along the walls are arc lengths in metres, not the parameter
// of the curve. Gold flutes and flowing caustics keep their real-world scale.
// Channel walls, submerged grains and the free surface share the same
// cross-sections. The very last section dips back into the common water.
function streamFrames404(T,c,low){
  const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
  const scale=low?2:1,a=c.points,n=Math.ceil((a.length-1)/scale);
  const frames=[];
  for(let j=0;j<=n;j++){
    const i=Math.min(j*scale,a.length-1),[x,z,r,d]=a[i];
    const p=a[Math.max(i-1,0)],q=a[Math.min(i+1,a.length-1)];
    const nx=q[1]-p[1],nz=p[0]-q[0],l=Math.hypot(nx,nz);
    const t=d/c.length,f=smooth(.906,.993,t);
    const tail=smooth(.961,1,t);
    const depth=.092*(1-smooth(0,.123,t))-.511*tail;
    const w=r*(1+.251*f+.086*Math.sin(3.2*d)-.673*tail);
    const place=(u,h,side=1)=>new T.Vector3(x+side*u*nx/l,h+depth,z+side*u*nz/l);
    frames.push({d,w,place});
  }
  return frames;
}
function streamForm404(T,plan,low){
  const {grid,V,P,tau,PI,cos,sin,ring,au,silver,crystal,jade,nacre,geometry,lathe,sweep,ellipsoid}=atelier404(T);
  const tones=['ffae1c','ffe4bd','1ca5fa','7efbe7','ff4657','ff6478','20dab6'];
  const champagne='ffd682',bronze='d16b0d',gold='f7a126',pearl='fff9ce',teal='0ebba0';
  const profile=low?
    [[-.074,-.254,bronze],[-.06,-.063,gold],[-.028,.005,champagne],[.009,.023,gold],[.066,-.056,gold],[.137,-.449,bronze]]:
    [[-.088,-.429,bronze],[-.065,-.185,gold],[-.054,-.126,bronze],[-.073,-.089,gold],
     [-.064,-.067,champagne],[-.044,-.056,gold],[-.043,-.021,bronze],[-.066,.005,champagne],
     [-.046,.029,gold],[-.019,.033,champagne],[-.004,.019,bronze],[.012,.018,bronze],
     [.022,.031,champagne],[.064,.018,gold],[.092,-.019,champagne],[.095,-.054,bronze],
     [.072,-.092,gold],[.081,-.154,champagne],[.153,-.481,bronze]];
  for(const c of plan.branches){
    const frames=streamFrames404(T,c,low);
    const n=frames.length-1;
    for(const side of [-1,1]){
      grid(n,profile.length-1,(u,v,i,j)=>{
        const {d,w,place}=frames[i],[a,y,col]=profile[j];
        const f=.886+.204*cos(d*1.416)**4;
        return [place(w+a*f,y*f,side),col,au,0,d,v];
      });
    }
    // Recessed, coloured sand. The last part drops below the surface and
    // returns to the common pool. The two walls flare like a lotus calyx.
    grid(n,6,(u,v,i)=>{
      const {w,d,place}=frames[i],q=2*v-1;
      return [place(q*(w-.048),-.263+.127*q*q),tones[c.tone],jade,0,d,v];
    });
  }
  // Fourteen spouts meet a low lotus-shaped bowl around the mani jewel.
  lathe(V(),[[.04,-.688],[1.513,-.641],[1.936,-.414],[2.134,-.197],[2.174,.053],
     [2.153,.122],[2.125,.142],[2.094,.132],[2.082,.059],[2.034,-.164],[1.963,-.231],[.01,-.294]],au,112,gold,.008,14);
  for(const [r,h,w] of [[2.121,.121,.034],[2.143,.044,.017],[1.956,-.173,.011]])
    ring(V(0,h),r,w,champagne,au,112,6);
  for(const {angle,index} of plan.branches){
    const a=angle+PI/14;
    const flower=(u,t)=>V(cos(a+u)*t,0,sin(a+u)*t);
    grid(9,10,(u,t)=>{
      const v=2*u-1,b=Math.sin(PI*t),r=1.56+1.079*t;
      const p=flower(v*.134*(b**.72+.001),r);
      p.y=-.085+.287*b-.068*t+.088*v*v*b;
      return [p,u>.96||u<.04?champagne:index%2?pearl:'ffa639',index%2?nacre:au];
    });
    for(const sign of [-1,1]){
      sweep(t=>{
        const b=sin(PI*t),v=flower(sign*.134*b**.72,1.56+1.079*t);
        v.y=-.086+.375*b-.068*t;return v;
      },.017,champagne,au,14,5);
    }
    const boss=flower(0,2.129);boss.y=.204;
    ellipsoid(boss,.083,.096,index%2?teal:'fb4840',crystal,10,6);
  }
  return geometry();
}
function goldStreams404(T,low,daylight){
  const g=new T.Group(),batches=[];
  g.name='如意珠王 · 黃金十四渠';
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...daylight.material.uniforms,uMoving404:{value:reduceMotion?0:1}},
    defines:{...daylight.material.defines,CHANNEL404:1},vertexShader:atelierVertex404,fragmentShader:atelierFragment404});
  mat.defaultAttributeValues.pathLight=[0,0,0,-1];
  for(const [index,{x,z,name}] of ponds402.entries()){
    const m=new T.Mesh(streamForm404(T,lakePlans404[index],low),mat);
    m.position.set(x,WATER_Y,z);m.name=name+' · 黃金為渠';
    g.add(m);batches.push({m,at:[x,WATER_Y,z,1,0]});
  }
  function update(eye){
    for(const {m} of batches)m.visible=m.position.distanceToSquared(eye)<(low?112:159)**2;
  }
  return {g,batches,update};
}
const streams404=goldStreams404(THREE,LOW,daylight403);
scene.add(streams404.g);
