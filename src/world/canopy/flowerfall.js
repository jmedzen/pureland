// 《佛說阿彌陀經》T0366「晝夜六時，天雨曼陀羅華」
// 《佛說無量壽經》T0360 卷上「隨色次第而不雜亂」「以次化沒清淨無遺」
// Six watches share the 140 s departure / return clock of the offering party.
// Time compression, the palette, forms and metre dimensions are artistic choices.
function blossomShelter404(){
  // Index eaves at construction time. Open courts, both oculi and the water
  // below them admit the wind. Thin out the fall at each sheltered edge.
  const {floor,max,min,abs,hypot,cos,atan2}=Math;
  const bins=new Map(),tile=v=>floor(v/12),key=(a,b)=>a*2048+b;
  function shell(x,z,w,d,top,shape){
    for(let i=tile(x-w-2);i<=tile(x+w+2);i++)
      for(let j=tile(z-d-2);j<=tile(z+d+2);j++){
        const k=key(i,j);
        if(!bins.has(k))bins.set(k,[]);
        bins.get(k).push({x,z,w,d,top,shape});
      }
  }
  const {x,z}=court.centre;
  if(typeof poolTower404!=='undefined')for(const q of poolTower404.sites)shell(q.x,q.z,14.2,18.6,26);
  shell(x,z+20.4,21.46,5.688,9.63);
  shell(x,z-20.4,21.68,6.457,15.86);
  for(const sign of [-1,1]){
    shell(x+19.3*sign,z,5.381,15.286,8.6);
    const [hx,hz]=window.__HALLS;
    const r=typeof lecture404==='undefined'?12:lecture404.unit*3.3;
    shell(hx*sign,hz,r,r,r*2);
  }
  for(const h of houses404.sites){
    shell(h.x,h.z,h.s*17,h.s*17,0,(x,z,y)=>{
      const u=abs(x*h.c-z*h.n)/h.s,v=(x*h.n+z*h.c)/h.s;
      const r=hypot(u,v),H=(y-h.y)/h.s;
      if(h.kind===0){
        const dome=10.462+8.94*Math.sqrt(max(0,1-(r/10.46)**2));
        return min(max(2.48-r,r-10.65,H-dome),max(u-6.85,abs(v-11.4)-3.93,H-9.26));
      }
      if(h.kind===1)return max(-max(u-5.2,abs(v)-3.46),u-13.5,abs(v)-8,H-13.4);
      const lobe=cos(4*atan2(u,v))**2;
      const t=min(1,max(0,(r-1.144)/(8.61+2.895*lobe)));
      return max(r-9.82-2.895*lobe,H-(5.34+8.524*(1-t*t)+4.497*lobe*t**4));
    });
  }
  for(const [x,y,z,s] of realm402.extras)shell(x,z,5.71*s,5.71*s,y+10.1*s);
  if(typeof classic404!=='undefined')for(const o of classic404.ground){
    const r=o.kind==='tower'?o.width*o.s*1.52:3.2;
    shell(o.x,o.z,r,r,o.kind==='tower'?r*3:6.58);
  }
  for(const o of plinths404.stands){
    const s=o.scale.x;
    shell(o.position.x,o.position.z,19*s,19*s,0,(x,z,y)=>{
      const r=hypot(x,z);
      return min(max(r-18.6*s,y-11*s),max(r-8.5*s,y-42*s));
    });
  }
  function clear(x,y,z){
    const list=bins.get(key(tile(x),tile(z)));
    if(!list)return 2;
    let distance=2;
    for(const e of list){
      const a=x-e.x,b=z-e.z;
      if(abs(a)>e.w+2||abs(b)>e.d+2||(!e.shape&&y>e.top+2))continue;
      distance=min(distance,e.shape?e.shape(a,b,y):max(abs(a)-e.w,abs(b)-e.d,y-e.top));
      if(distance<=0)return 0;
    }
    return distance;
  }
  function surface(x,z){
    const floor=court.floor(x,z);
    if(floor!=null)return floor==='water'?WATER_Y:floor;
    for(const p of ponds402)if(abs(x-p.x)<P&&abs(z-p.z)<P)return WATER_Y;
    if(houses404.well(x,z))return WATER_Y;
    return houses404.floor(x,z,0)??realm402.floor(x,z);
  }
  return {clear,surface};
}

const flowerfall404=(()=>{
  const T=THREE,{PI,sin,cos,abs,max,min,sqrt,round}=Math,tau=PI*2;
  const group=new T.Group(),shelter=blossomShelter404();
  const material=flowerLight404(T,daylight403),pose=new T.Object3D();
  const smooth=v=>{const a=max(0,min(v,1));return a*a*(3-2*a);};
  const tints=['fff2d2','ffb00f','ff6023','ec0a3d','ed2683','9d31f9','1851ff','00bce5','00c392'].map(c=>new T.Color('#'+c));
  const weight=new Float32Array(tints.length);
  const batches=[],caps=[48,240,768];
  for(let lod=0;lod<3;lod++)for(const kind of [0,1]){
    const n=caps[lod],geometry=corolla404(T,kind,lod);
    const stream=()=>new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
    const settling=stream();
    geometry.setAttribute('settling',settling);
    const m=new T.InstancedMesh(geometry,material,n);
    m.name=(kind?'重瓣天華':'曼陀羅華')+' · '+['珠蕊','華冠','遠華'][lod];
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.instanceColor=stream();m.frustumCulled=false;m.renderOrder=7;m.count=0;
    group.add(m);batches.push({m,settling});
  }
  group.name='六時天雨寶華';scene.add(group);window.__flowers=group;

  // Stable strata in world space, never screen coordinates. The nearest
  // periodic copy is picked outside the visible range in all three axes.
  // The fall therefore continues naturally even in flight above the towers.
  let seed=571389;
  const random=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const field=[],blessing=[],span=88,band=72;
  function floret(x,h,z,near=false){
    const p=random();
    const r=p<(near ? .23 : .42) ? .104+.087*random() :
      p<(near ? .68 : .80) ? .237+.123*random() : .436+.184*random();
    return {x,h,z,r,kind:random()<.5?0:1,rank:random(),tone:Math.floor(random()*tints.length),
      speed:(.867+random()*.423)*(1.066-.383*r),
      azimuth:random()*tau,spin:(random()-.5)*.95,phase:random()*tau,
      lean:.34+random()*.63,eddy:random()*.32+.813};
  }
  for(let j=0;j<16;j++)for(let i=0;i<18;i++)for(let k=0;k<18;k++)
    field.push(floret((i+random())*span/18,(j+random())*band/16,(k+random())*span/18));
  field.sort((a,b)=>a.rank-b.rank);
  // An offering sends two currents down the sides of the approach, leaving
  // the giver, the offering and the three seated figures in the clear.
  for(const s of [-1,1])for(let i=0;i<9;i++)for(let k=0;k<7;k++){
    const h=(i+random())*24/9,z=(k+random())*24/7-10;
    const x=s*(2.6+8.62*random()+1.12*sin(h*.33+z*.14));
    blessing.push(floret(x,h,z,true));
  }
  // A cross-draught at the courtyard mouth carries flowers through the
  // opening between the glazed eaves and the pool. The path is anchored
  // to the court, so looking back from the bridge reveals the same fall.
  const welcome=[];
  for(const side of [-1,1])for(let i=0;i<18;i++){
    const h=(i+random())*30/18;
    const q=floret(court.centre.x+side*(2.4+4.57*random()),h,court.centre.z+6.5+5.75*random(),true);
    q.tone=(i+3*(side+1))%tints.length;
    q.r=.236+random()*.261;
    welcome.push(q);
  }
  // Near approach. A few larger corollas open to the aisle in alternating
  // colours. Keep the petals to either side of the vertical line of sight.
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const k=i*2+(side>0?1:0);
    const q=floret(side*(1.72+.37*random()),2.63+4.93*i+(side<0?0:1.78),8.7+random()*1.614,true);
    Object.assign(q,{r:.364+random()*.124,kind:k%2,tone:[3,7,1,5,8,4,2,6,3,0][k],
      azimuth:side*.214,spin:side*.049,lean:1.221,speed:.763,phase:2.57,rank:.05,glide:.246});
    blessing.push(q);
  }
  // Reuse a short list of view cones. The nearer limit of each cone is
  // the eye, the far limit the subject. Rain behind it is unaffected.
  const cones=Array.from({length:10},()=>({axis:new T.Vector3(),d:0,radius:0}));
  let event=null;
  // t and duration are simulation seconds. Centre is the foot of the shower
  // as a Vector3 or [x,y,z]. Snapshot it because the actor may keep moving.
  function bless(t,centre,duration=14){
    const x=centre?.x??centre?.[0],y=centre?.y??centre?.[1],z=centre?.z??centre?.[2];
    if(![x,y,z,t,duration].every(Number.isFinite)||duration<=0)return;
    const current={x,y,z,t,end:t+duration,fade:min(duration*.31,1.97)};
    event=current;
    return ()=>{current.end=min(current.end,simT+current.fade);};
  }
  // Tokens under one subpixel and the smallest distant blooms go first on
  // compact devices. All budgets retain the full, curved near geometry.
  let hour=0,phase=95;
  const frame={count:0,reflections:0,local:0,contact:0,lecture:0};
  function update(t,dt){
    if(window.__pureLand?.paused)dt=0;
    if(started)rain.t+=dt;
    const clock=rain.t+95;
    hour=Math.floor(clock/140)%6;phase=clock%140;
    const pouring=phase<28;
    if(pouring&&!rain.on&&started){
      rain.on=true;rain.start=t;tip('晝夜六時，天雨曼陀羅華',5000);
      if(audio.rainChime)audio.rainChime();
    }
    if(!pouring)rain.on=false;
    rain.v+=((pouring?1:0)-rain.v)*(1-Math.exp(-.4*dt));
    const time=t*(reduceMotion?.228:1);
    material.uniforms.airTime.value=time;
    const {quick,economy,balanced,mirror}=budget404;
    const range=economy?24:quick?29:LOW?32:balanced?35:39;
    const density=(economy?.63:quick?.758:LOW?.87:1)*(reduceMotion?.701:1);
    const crest=.504+.455*rain.v+.127*(1-smooth((rain.t-9)/14));
    let last=0;
    for(let i=0;i<weight.length;i++){
      // Each watch favours the next group of colours. The other colours
      // continue to fall between the showers.
      weight[i]=density*(crest+.121*cos(tau*(clock/840-i/weight.length)));
      last=max(last,weight[i]);
    }
    const eye=camera.position,v=camera.matrixWorldInverse.elements,p=camera.projectionMatrix.elements;
    const sx=1/p[0],sy=1/p[5],reflect=mirror&&eye.y<29&&eye.y>.045;
    const wind=reduceMotion?.18:shared.uWind.value;
    const area=range*range;
    let nCones=0;
    function reserve(x,y,z,radius){
      if(nCones===cones.length)return;
      const a=cones[nCones],axis=a.axis.set(x-eye.x,y-eye.y,z-eye.z);
      if(axis.x*v[2]+axis.y*v[6]+axis.z*v[10]>radius)return;
      const d=axis.length();
      if(radius<.001||d<=radius||d>max(64,62*radius))return;
      a.radius=radius;a.d=d;axis.multiplyScalar(1/d);nCones++;
    }
    for(const h of holy){
      const {y,z,r}=h.face||{y:.781,z:.043,r:.157};
      const a=h.grp.rotation.y;
      reserve(h.x+sin(a)*z*h.H,h.y+y*h.H,h.z+cos(a)*z*h.H,r*h.H);
    }
    // The land under an opened canopy. Three overlapping cones cover its
    // width, so that no flower crosses the Buddha or the light round it.
    const land=fruitCanopy404.apparition;
    if(land.r){
      const {x,y,z}=land.at,f=1.05*land.r;
      reserve(x,y,z,1.42*land.r);
      for(const s of [-f,f])reserve(x+s*v[0],y+s*v[4],z+s*v[8],1.12*land.r);
    }
    const lecture=hallWind404.state.site;
    if(lecture)reserve(lecture.x,lecture.hall?9.97:4.37,lecture.z,lecture.hall?1.64:.84);
    // The tracking camera flies close to the face and hands. Reserve
    // their actual view cone so an approaching bloom cannot cover the eyes.
    const track=typeof flight404!=='undefined'&&roam.review.tracking&&roam.review.stop;
    const ritual=typeof ceremony404!=='undefined'&&ceremony404.state;
    function face({p,s,a}){
      reserve(p.x+.074*s*sin(a),p.y+.768*s,p.z+.074*s*cos(a),.154*s);
    }
    if(ritual?.stage){
      const {stage,age,chosen}=ritual;
      for(const {tr} of ceremony404.actors)face(tr);
      const {tr,flower,flowerScale:s}=ceremony404.actors[stage==='invite'?0:chosen];
      if(stage==='invite'||stage==='giving'&&age<3.12)
        reserve(tr.p.x,tr.p.y+.616*tr.s,tr.p.z,.396*tr.s);
      if(stage==='giving')reserve(flower.x,flower.y+.0365*s,flower.z,.095*s);
    }else if(track){
      const actor=track.key==='contemplation'?flight404.pensive:flight404.hero;
      const forward=actor.s*track.cz;
      face(actor);
      reserve(actor.p.x+forward*sin(actor.a),actor.p.y+actor.s*track.cy,
        actor.p.z+forward*cos(actor.a),actor.s*(track.key==='offering'?.14:.307));
    }else if(eye.y<55){
      // Keep a wellspring and the single lotus under the reticle clear.
      // This is the same water-plane intersection as the interaction ray.
      const pad=(x,z)=>{
        const f=lilies404.at(x,z);
        if(f)reserve(f.x,f.at[1]+.29*f.r,f.z,.944*f.r);
      };
      for(const c of RUYI.jewel.centers)
        if(eye.distanceToSquared(c)<58*58)reserve(c.x,c.y,c.z,2.42);
      const t=v[6]>.003?(eye.y-WATER_Y)/v[6]:0;
      if(t>0&&t<34)pad(eye.x-t*v[2],eye.z-t*v[10]);
      const hit=RUYI.state;
      if(hit.active&&hit.type==='lotus')pad(hit.site.x,hit.site.z);
    }
    const sharp=(economy?.12:quick?.094:.077)*sy,medium=(economy?.034:quick?.026:.018)*sy;
    const local=event&&t>=event.t&&t<event.end?event:null;
    const stage=local?smooth((t-local.t)/min(.872,local.fade))*smooth((local.end-t)/local.fade):0;
    if(event&&t>=event.end)event=null;
    frame.count=frame.local=frame.contact=frame.reflections=frame.lecture=0;
    for(const {m} of batches)m.count=0;
    function sight(dx,dy,dz,r){
      const d=-(dx*v[2]+dy*v[6]+dz*v[10]);
      return d>0&&abs(dx*v[0]+dy*v[4]+dz*v[8])<d*sx+r*(1+sx)&&
        abs(dx*v[1]+dy*v[5]+dz*v[9])<d*sy+r*(1+sy);
    }
    function emit(q,dx,h,dz,alpha,special,lectureFloor){
      const r=q.r;
      if(h< -2.39||abs(h-eye.y)>34||dx*dx+dz*dz>(range+3)**2)return;
      const beat=special?(t-local.t)*(reduceMotion?.228:1):time;
      const phi=q.phase+.775*beat*q.eddy;
      const lightness=1.11-.423*r;
      const drift=smooth((h+.17)*.46)*lightness*(q.glide??1);
      const gust=sin(.332*time+q.x*.091+q.h*.077+q.z*.033);
      dx+=drift*(gust*(1.63+.515*wind)+.46*sin(phi));
      dz+=drift*(1.24*cos(.258*time+q.z*.097+gust)+.413*cos(phi));
      const dy=h-eye.y,d2=dx*dx+dy*dy+dz*dz;
      if(d2>area||d2<1.3)return;
      const eyeView=sight(dx,dy,dz,r*1.37+1.17);
      if(!eyeView&&!(reflect&&sight(dx,-h-eye.y,dz,r*1.4+1.31)))return;
      const x=eye.x+dx,z=eye.z+dz;
      // Only the two bounded streams inside a hall originate below its
      // eaves. Ambient sky flowers must still stop at the roof.
      const clearance=lectureFloor>0?2:shelter.clear(x,h,z);
      if(clearance<=0)return;
      const distance=sqrt(d2);
      alpha*=smooth((range-distance)/(range*.208))*smooth((34-abs(dy))*.212);
      alpha*=smooth((distance-1.2-r*3.79)/(1.21+r*2))*smooth(clearance/(.858+r));
      const projected=r/distance;
      if(projected>.034*sy){
        // Soften any large bloom about to pass in front of the reticle.
        const lateral=dx*v[0]+dy*v[4]+dz*v[8],vertical=dx*v[1]+dy*v[5]+dz*v[9];
        const axis=sqrt(lateral*lateral+vertical*vertical)/(distance*sy);
        alpha*=1-.863*smooth((.31-axis)*4.7)*smooth((projected/sy-.034)*19);
      }
      if(alpha<.022)return;
      const plane=lectureFloor??(h<2.44?shelter.surface(x,z):0);
      const height=h-plane,touchdown=max(0,-height)/q.speed;
      const rest=touchdown/(reduceMotion?.306:1);
      if(rest>=1.158)return;
      const afloat=smooth(height/.876),melt=smooth((rest-.183)/.974);
      const scale=r*(1-.403*melt);
      const y=plane+max(0,height)*smooth(height*2.05)+.118*scale;
      // Use the final centre, including the rise of a corolla touching
      // water. The unreduced fall height can already be below the surface.
      const actualY=y-eye.y,dd=dx*dx+actualY*actualY+dz*dz;
      let margin=Infinity;
      for(let i=0;i<nCones;i++){
        const a=cones[i];
        const along=dx*a.axis.x+actualY*a.axis.y+dz*a.axis.z;
        if(along<=0||along>a.d)continue;
        margin=min(margin,sqrt(max(0,dd-along*along))-1.12*scale-a.radius*along/a.d);
      }
      alpha*=smooth(margin/(.6+r));
      if(alpha<.022)return;
      const tier=projected>sharp?0:projected>medium?1:2;
      const {m,settling}=batches[tier*2+q.kind];
      if(m.count>=caps[tier])return;
      const i=m.count++;
      pose.position.set(x,y,z);
      pose.rotation.set(afloat*(q.lean+.395*sin(phi)),q.azimuth+q.spin*(beat-touchdown),
        afloat*.396*cos(phi*.745),'YXZ');
      pose.scale.setScalar(scale);pose.updateMatrix();
      m.setMatrixAt(i,pose.matrix);m.setColorAt(i,q.tint??tints[q.tone]);
      settling.setXYZ(i,alpha,melt,q.phase);
      frame.count++;if(!eyeView)frame.reflections++;
      if(lectureFloor!==undefined)frame.lecture++;
      if(special)frame.local++;if(height<0)frame.contact++;
    }
    for(const q of field){
      if(q.rank>last)break;
      const amount=weight[q.tone]-q.rank;
      if(amount<=0)continue;
      let y=q.h-time*q.speed;
      y-=band*round((y-eye.y)/band);
      let dx=q.x-eye.x,dz=q.z-eye.z;
      dx-=span*round(dx/span);dz-=span*round(dz/span);
      emit(q,dx,y,dz,smooth(amount/.123),false);
    }
    if(abs(eye.x-court.centre.x)<range+10&&abs(eye.z-court.centre.z)<range+14)
      for(const q of welcome){
        if(q.rank>density)continue;
        let h=q.h-time*q.speed;
        h-=30*Math.floor((h+2.51)/30);
        emit(q,q.x-eye.x,h,q.z-eye.z,smooth((27.45-h)*.181),false);
      }
    if(stage>0)for(const q of blessing){
      if(q.rank>density)continue;
      let h=q.h-(t-local.t)*q.speed*(reduceMotion?.228:1);
      h-=27*Math.floor((h+2.51)/27);
      emit(q,q.x+local.x-eye.x,h+local.y,q.z+local.z-eye.z,stage*smooth((24.47-h)*.29),true);
    }
    if(lecture)hallWind404.rain(eye,density,emit);
    for(const {m,settling} of batches){
      m.visible=m.count>0;if(!m.visible)continue;
      for(const a of [m.instanceMatrix,m.instanceColor,settling]){
        a.clearUpdateRanges();a.addUpdateRange(0,m.count*a.itemSize);a.needsUpdate=true;
      }
    }
  }
  function state(){return {...frame,hour,phase:phase,crest:rain.v,pouring:rain.on};}
  return {bless,state,update};
})();

// R518. Near-field luminous motes ("寶光微塵") wrapping periodically around the
// visitor in world space so every courtyard, palace, orchard and flight altitude
// breathes with subtle jewel-light air depth at zero per-frame CPU cost.
const nearMotes518=(()=>{
  const T=THREE,count=LOW?96:168;
  let s=819241;
  const rnd=()=>(s=Math.imul(1664525,s)+1013904223>>>0)/4294967296;
  const g=new T.BufferGeometry();
  const pos=new Float32Array(count*3),seed=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    pos[i*3]=rnd()*18;pos[i*3+1]=rnd()*10;pos[i*3+2]=rnd()*18;
    seed[i*3]=rnd();seed[i*3+1]=rnd();seed[i*3+2]=rnd();
  }
  g.setAttribute('position',new T.BufferAttribute(pos,3));
  g.setAttribute('aSeed',new T.BufferAttribute(seed,3));
  const h0=typeof innerHeight==='number'&&innerHeight>0?innerHeight:900;
  const dpr0=typeof pixelRatio==='number'&&pixelRatio>0?Math.min(1.75,pixelRatio):1;
  const u={
    uTime:shared.uTime,uWind:shared.uWind,
    uEye:{value:new T.Vector3()},
    uFloor:{value:0},uWater:{value:0},uTree:{value:0},
    uGain:{value:1},uMotion:{value:reduceMotion?.22:1},
    uScale:{value:Math.max(300,h0*.5*dpr0)}
  };
  const m=new T.ShaderMaterial({
    uniforms:u,
    vertexShader:`
      uniform float uTime,uWind,uFloor,uWater,uTree,uGain,uMotion,uScale;
      uniform vec3 uEye;
      attribute vec3 aSeed;
      varying float vA;
      varying vec3 vCol;
      void main(){
        float mt=uTime*uMotion;
        vec3 p=position;
        p.x+=mt*(.22+.52*uWind)+sin(mt*.45+aSeed.x*6.28318)*.55;
        p.y+=mt*(.13+.15*aSeed.y)+cos(mt*.37+aSeed.x*9.42477)*.24;
        p.z+=mt*(.11+.32*uWind)+cos(mt*.41+aSeed.z*6.28318)*.55;
        vec3 d=p-uEye;
        d.x=mod(d.x+9.,18.)-9.;
        d.y=mod(d.y+3.,10.)-3.;
        d.z=mod(d.z+9.,18.)-9.;
        vec3 wp=uEye+d;
        float dist=length(d);
        float nearFade=smoothstep(1.35,3.0,dist);
        float farFade=1.-smoothstep(6.2,8.9,dist);
        float yFade=smoothstep(-3.,-1.6,d.y)*(1.-smoothstep(5.4,7.,d.y));
        float floorFade=smoothstep(.15,1.15,wp.y-uFloor);
        float tw=.54+.46*sin(mt*(1.1+aSeed.y*1.35)+aSeed.x*37.7);
        vA=nearFade*farFade*yFade*floorFade*tw*uGain;
        vec3 gold=vec3(1.,.91,.66);
        vec3 jade=vec3(.92,.99,.84);
        vec3 aqua=vec3(.68,.95,1.);
        vec3 baseCol=mix(gold,jade,uTree*.42*aSeed.z);
        vCol=mix(baseCol,aqua,uWater*(.34+.46*aSeed.z));
        vec4 mv=modelViewMatrix*vec4(wp,1.);
        gl_PointSize=clamp((.046+.046*aSeed.y)*uScale/max(-mv.z,.6),1.4,13.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying float vA;
      varying vec3 vCol;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        if(r>1.||vA<.005)discard;
        float core=exp(-r*r*5.4);
        float halo=(1.-smoothstep(0.,1.,r))*.38;
        gl_FragColor=vec4(vCol*(core+halo)*vA*.68,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending
  });
  const pts=new T.Points(g,m);
  pts.name='近場寶光微塵';pts.frustumCulled=false;pts.renderOrder=8;
  scene.add(pts);
  if(typeof MIRROR!=='undefined'&&MIRROR.hide)MIRROR.hide.push(pts);
  function update(eye,floorY,waterNear,treeNear,gain=1){
    u.uEye.value.copy(eye);
    u.uFloor.value=Number.isFinite(floorY)?floorY:0;
    u.uWater.value+=(Math.max(0,Math.min(1,waterNear))-u.uWater.value)*.08;
    u.uTree.value+=(Math.max(0,Math.min(1,treeNear))-u.uTree.value)*.08;
    u.uGain.value+=(Math.max(0,Math.min(1,gain))-u.uGain.value)*.08;
    const h=typeof innerHeight==='number'&&innerHeight>0?innerHeight:900;
    const dpr=typeof pixelRatio==='number'&&pixelRatio>0?Math.min(1.75,pixelRatio):1;
    u.uScale.value=Math.max(300,h*.5*dpr);
  }
  return {points:pts,uniforms:u,count,update};
})();
