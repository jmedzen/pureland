// A reserved lotus in each Wenshu and Puxian aisle. World coordinates
// come from the game assembly. We never hard-code the location of a grove.
function hearingCourt(){
  const T=THREE,{sin,cos,atan2,hypot,min,max,abs,PI}=Math;
  const flower=mind441.flowers(1,{full:true,pod:.78,glass:.88,name:'聞法蓮座',order:6.6});
  const gifts=mind441.flowers(22,{low:true,pod:.83,glass:.95,name:'散華供養',order:6.4});
  const light=mind441.glows(3,5.9);
  const petals=new T.Quaternion(),tilt=new T.Euler();
  const ivory=new T.Color(0xffda92),jade=new T.Color(0x5cfcdf),pink=new T.Color(0xffaecc);
  const seats=[],radius=14.84,entrance=20.18;
  const clamp=(x,lo,hi)=>min(hi,max(lo,x));
  const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
  for(const g of assembly404.groups){
    const key=g.speaker;
    if(!hearingText[key])continue;
    const slot=assembly404.slots[g.first];
    const site=hallWind404.sites.find(x=>x.group===g);
    const a=sin(g.rot),b=cos(g.rot);
    const point=(u,y,v)=>new T.Vector3(g.x+u*b+v*a,y,g.z+v*b-u*a);
    const local=(x,y,z)=>point(x*slot.H,slot.seatY+.02+slot.H*(.066+y),z*slot.H);
    const w=key==='wenshu';
    seats.push({key,g,site,point,local,a,b,seat:point(0,.16,radius),start:point(0,EYE,entrance),
      face:local(w?-.0078:.0096,w?.853:.869,w?.050:.041),whole:local(0,.492,.088),
      mount:w?local(-.193,.421,.162):local(-.213,.346,.146)});
  }
  const findSeat=(key,south)=>seats.find(q=>q.key===key&&(q.g.cz>0)===south);
  let s=findSeat('wenshu',true),view='court',sit=0,transition=null,zoom=1,goal=1,stored=null;
  let meet=-99,offer=-99,arrival=-99,now=0,wasNear=false;
  const focusTarget={yaw:0,pitch:0,distance:0,aperture:.016,track:false};
  const welcomePitch=()=>-.034+clamp(1-camera.aspect,0,.58)*.057;
  const seatPitch=()=>atan2(2.85-.98,radius);
  const assist=new T.Vector3(),raySphere=new T.Sphere(),guestSpot=new T.Vector3();
  // Aiming at a sitter must not reach through their body to the teacher.
  function rayDistance(ray,center,r){
    raySphere.center.copy(center);raySphere.radius=r;
    return ray.intersectSphere(raySphere,assist)?assist.distanceTo(ray.origin):Infinity;
  }
  function heading(p,q=s){return (p.x-q.g.x)*q.a+(p.z-q.g.z)*q.b;}
  function side(p,q=s){return (p.x-q.g.x)*q.b-(p.z-q.g.z)*q.a;}
  function nearby(q=s){
    return player.feet<8&&abs(side(player,q))<13&&abs(heading(player,q)-12)<16;
  }
  // The ground layout has two real gatherings per speaker. Keep the same
  // section of the world when changing seats, including the northern pair.
  function locate(){
    if(transition||sit||view!=='court'||nearby())return;
    const q=seats.find(nearby);
    if(!q)return;
    s=q;meet=offer=arrival=-99;wasNear=false;zoom=goal=1;
  }
  function dock(key,seated=false,next='court',south=s.g.cz>0){
    s=findSeat(key,south);view='court';sit=seated?1:0;goal=zoom=1;transition=null;
    const at=seated?s.seat:s.start;
    const d={key:'hearing-'+key,x:at.x,z:at.z,sel:'assembly',name:hearingText[key].name,
      desc:hearingText[key].chapter,yaw:s.g.rot,pitch:seated?seatPitch():welcomePitch(),focus:seated?radius:entrance};
    keys.clear();walk404.stop();looks.clear();
    visits402.travel(d,'cut');
    if(!window.__pureLand)roam.reset(d);
    meet=offer=arrival=-99;wasNear=false;
    stored=null;
    if(next!=='court')frame(next,true);
  }
  // A palm-world portal should lead directly to the chosen place. Release
  // the seated camera in place instead of respawning in the aisle first.
  function releaseSeat(){
    if(view!=='court')frame('court',true);
    transition=stored=null;sit=0;goal=zoom=1;
    meet=offer=arrival=-99;wasNear=false;
    roam.release();
  }
  function transit(down,instant){
    const p=player;
    if(view!=='court')frame('court',true);
    const ease=instant||reduceMotion;
    // Rejoin the aisle from the edge of the grove instead of passing through
    // a large lotus or a listener when the visitor has strayed off the path.
    if(down&&(abs(side(p))>1.09||heading(p)<12.55||heading(p)>24||p.flying||p.feet>.39)){
      dock(s.key);hearing523?.fade();
    }
    keys.clear();looks.clear();walk404.stop();goal=1;
    transition={down,at:simT,duration:ease?.025:down?2.08:1.46,from:sit,x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch};
    if(down){
      arrival=simT;wasNear=true;
      mind441.chime(s.key==='wenshu'?2:1,.32,s.seat.x,s.seat.z);
      if(!reduceMotion)mind441.motes.burst(simT,s.seat.x,.22,s.seat.z,26,.88,.44,.044,1.37,ivory);
    }
  }
  function frame(next,straight=false){
    if(transition&&!straight)return;
    const old=view;
    if(next!=='court'&&old==='court')stored={yaw:player.yaw,pitch:player.pitch,goal};
    if(next==='court'&&old==='court'&&!sit&&!straight){dock(s.key);return;}
    if(next==='court'){
      goal=stored?.goal??1;player.yaw=stored?.yaw??s.g.rot;
      player.pitch=stored?.pitch??(sit?seatPitch():welcomePitch());
      stored=null;
    }else{
      goal=1;
      const w=s.key==='wenshu';
      player.yaw=s.g.rot+(next==='whole'?(w?-.105:.095):next==='mount'?(w?.144:.354):0);
      player.pitch=next==='face'?.012:next==='whole'?-.125:-.064;
    }
    zoom=goal;view=next;keys.clear();looks.clear();walk404.stop();
    lens404.reset();MIRROR.invalidate();RT.reset=true;
  }
  function step(t,dt){
    now=t;locate();
    if(transition){
      const e=transition,d=e.down,r=clamp((t-e.at)/e.duration,0,1),q=smooth(r);
      const walk=smooth(d?r/.8:(r-.31)/.69);
      const settle=smooth(d?(r-.45)/.55:r/.72);
      const end=d?s.seat:s.start;
      player.x=e.x+(end.x-e.x)*walk;player.z=e.z+(end.z-e.z)*walk;
      player.yaw=e.yaw+atan2(sin(s.g.rot-e.yaw),cos(s.g.rot-e.yaw))*smooth(r*2);
      player.pitch=e.pitch+((d?seatPitch():welcomePitch())-e.pitch)*q;
      sit=e.from+((d?1:0)-e.from)*settle;
      if(r>=1){transition=null;return d?'seated':'stood';}
    }
    const approaching=nearby()&&heading(player)<18.3&&abs(side(player))<3.75&&heading(player)>11.4;
    if(approaching&&!wasNear&&sit===0&&t-arrival>5)arrival=t;
    wasNear=approaching;
    return null;
  }
  function pose(t,dt){
    zoom+=(goal-zoom)*(1-expEase(dt));
    const aspect=camera.aspect,far=heading(player),free=smooth((abs(side(player))-1)/4)+smooth((abs(far-17)-4)/4);
    let f,focus,offset=t-meet;
    const inclination=reduceMotion?0:.057*smooth(offset/.65)*(1-smooth((offset-.71)/.93));
    if(view==='court'){
      const stand=42.5+clamp(1.24-aspect,0,.93)*22;
      const angle=37.4+clamp(1.24-aspect,0,.93)*27;
      const base=stand+(angle-stand)*sit;
      f=base+(63-base)*min(1,free)*(1-sit);
      focus=clamp(hypot(player.x-s.g.x,player.z-s.g.z),1.2,26);
      if(transition||sit>.001)camera.position.set(player.x,EYE-(EYE-.98)*sit,player.z);
      camera.rotation.x-=inclination;camera.position.y-=inclination*.83;
    }else{
      const target=s[view],portrait=view==='face',mount=view==='mount';
      const range=portrait?3.65:mount?3.85:4.78;
      player.pitch=clamp(player.pitch,portrait?-.31:-.40,portrait?.29:.23);
      player.yaw=clamp(player.yaw,s.g.rot-(mount?1.16:.97),s.g.rot+(mount?.89:.97));
      const y=player.yaw,p=player.pitch;
      camera.position.set(target.x+sin(y)*cos(p)*range,target.y-sin(p)*range,target.z+cos(y)*cos(p)*range);
      camera.rotation.set(p,y,0,'YXZ');
      const height=portrait?.592:mount?(s.key==='wenshu'?2.06:2.26):4.92;
      const width=portrait?.577:mount?1.95:3.21;
      f=2*atan2(max(height,width/aspect)*.5,range)*180/PI;focus=range;
    }
    f=clamp(f*zoom,view==='face'?4.5:11,104);
    if(abs(f-camera.fov)>.0001){camera.fov=f;camera.updateProjectionMatrix();}
    // Lens404 uses a pose and a distance to resolve depth of field.
    // This camera orbits a face or mount independently of the player's feet.
    lens404.eye.copy(camera.position);
    focusTarget.distance=focus;focusTarget.yaw=player.yaw;focusTarget.pitch=player.pitch;
    lens404.subject=focusTarget;
  }
  const expEase=dt=>reduceMotion?0:Math.exp(-14*dt);
  function zoomBy(delta){goal=clamp(goal*Math.exp(delta*.018),view==='court'?.53:.61,view==='court'?1.78:1.65);}
  function hit(ray){
    if(transition)return null;
    if(view==='court'&&!sit&&camera.position.distanceTo(s.seat)<12){
      raySphere.center.copy(s.seat);raySphere.center.y=.39;raySphere.radius=.902;
      if(ray.intersectSphere(raySphere,assist)&&assist.y<1.01)return {type:'hearLily',center:s.seat};
      if(abs(ray.direction.y)>.006){
        const dist=(.21-ray.origin.y)/ray.direction.y;
        ray.at(dist,assist);
        if(dist>0&&dist<12&&assist.distanceTo(s.seat)<1.31)return {type:'hearLily',center:s.seat};
      }
    }
    if(view==='court'){
      for(let i=1;i<=s.g.n;i++){
        const slot=assembly404.slots[s.g.first+i];
        guestSpot.set(slot.x,1.53,slot.z);
        if(rayDistance(ray,guestSpot,1.06)<13.8||
           rayDistance(ray,guestSpot.setY(2.58),.69)<13.8)
          return {type:'hearGuest',center:guestSpot};
      }
    }
    if(view==='mount'&&rayDistance(ray,s.mount,2.1)<8)return {type:'hearBodhi',center:s.face};
    if(view!=='face'&&rayDistance(ray,s.mount,.706)<26)return {type:'hearMount',center:s.mount};
    if(rayDistance(ray,s.whole,1.92)<25||rayDistance(ray,s.face,.76)<26)
      return {type:'hearBodhi',center:s.face};
    // The golden pedestal in the middle of the aisle is part of the court.
    guestSpot.set(s.g.x,1.02,s.g.z);
    if(rayDistance(ray,guestSpot,1.27)<26)return {type:'hearBodhi',center:s.face};
    return null;
  }
  function acknowledge(){
    if(now-meet<1.9)return false;
    meet=now;
    const p=s.face;
    if(!reduceMotion)mind441.motes.gather(now,p.x,p.y-.57,p.z,18,.62,.032,.97,ivory);
    mind441.chime(4,.26,p.x,p.z,.5,p.y-.54);return true;
  }
  function give(){
    if(now-offer<2.3)return false;
    offer=now;
    const p=s.whole;
    mind441.chime(3,.31,p.x,p.z,.08,p.y);
    if(!reduceMotion)mind441.motes.burst(now,p.x,1.61,p.z,42,1.85,.97,.049,2.94,pink);
    return true;
  }
  function effects(t,dt,amount,level,active){
    const p=s.seat,w=s.key==='wenshu';
    const dist=camera.position.distanceTo(p),near=nearby()&&view==='court'&&dist<39;
    const appear=near?(1-smooth((dist-26)/12))*(1-smooth(sit/.89))*smooth((dist-1.17)/1.21):0;
    flower.begin();light.begin();gifts.begin();
    if(appear>.01){
      const wave=reduceMotion?0:sin(t*1.76);
      flower.put(p.x,.065,p.z,1.09,.935+wave*.021,appear,s.g.rot,w?jade:pink);
      light.put(p.x,.047,p.z,1.71,.62+wave*.09,appear*.78,0,ivory);
    }
    const given=t-offer;
    if(given>=0&&given<7.6){
      const N=reduceMotion?6:18;
      for(let i=0;i<N;i++){
        const a=given-.085*i,life=5.35+.6*sin(i*2.61);
        if(a<=0||a>life)continue;
        const u=a/life,e=smooth(u/.46),fall=smooth((u-.28)/.71);
        const r=2.14+.46*sin(1.21*i),theta=2*PI*i/N+.56*e;
        const v=r*cos(theta),side=r*sin(theta);
        // Open on alternating sides. Keep the speaker's face clear.
        const drift=sin(2.9*u+1.2*i), lift=(1.04+2.98*e-2.73*fall+.45*drift);
        const span=1.19+.85*abs(side)+.14*drift;
        const q=s.point((i%2?-1:1)*span*(.48+.52*e),reduceMotion?1.56:lift,v*e+(1-e)*6.51);
        tilt.set(.36*drift,s.g.rot+theta+.55*u,.55*sin(theta+4*u),'YXZ');
        petals.setFromEuler(tilt);
        const opacity=smooth(u/.12)*(1-smooth((u-.67)/.33));
        gifts.put(q.x,q.y,q.z,(.153+.067*e)*(1+.23*cos(theta)),.42+.57*e,opacity,theta+u,i%3===0?ivory:i%3===1?pink:jade,petals);
      }
    }
    flower.end();gifts.end();light.end();
    // The speaker attends to the visitor in the aisle, not the inspection camera.
    const look=clamp(side(player)/5,-1,1)*smooth(heading(player)/5);
    dharmaMotion.update(t,s.g,amount,t-arrival,t-meet,level,active?hallWind404.state.wind:.1,look);
  }
  function phrase(index,t){
    if(reduceMotion||view==='face'||view==='mount')return;
    const w=s.key==='wenshu';
    // Wisdom coalesces by the sutra book. The ten vows open into falling flowers.
    const p=w?s.local(-.159,.574,.165):s.local(.027,.613,.158);
    if(w)mind441.motes.gather(t,p.x,p.y+.08,p.z,24,.76,.057,1.54,ivory);
    else mind441.motes.burst(t,p.x,p.y,p.z,12,.36,.39,.031,1.54,index%2?ivory:pink);
  }
  function pan(){
    const a=atan2(s.face.x-camera.position.x,s.face.z-camera.position.z);
    return sin(a-player.yaw)*.55;
  }
  return {locate,dock,releaseSeat,frame,transit,step,pose,hit,zoomBy,acknowledge,give,effects,phrase,pan,
    get locked(){return !!transition||sit>0||view!=='court';},
    get moving(){return !!transition;},get seated(){return sit;},
    get nearby(){return nearby();},get speaker(){return s.key;},get group(){return s.g;},
    get aisle(){return abs(side(player))<5&&abs(heading(player)-17)<8;},
    get site(){return s.site;},get seat(){return s.seat;},get view(){return view;},
    get mount(){return s.mount;},get sinceGift(){return now-offer;},get sinceBow(){return now-meet;}};
}
