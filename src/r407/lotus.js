// 《無量壽經》卷上, T0360. The flower gives its own light first.
// One near figure at a time, then light returns to the neighbouring cups.
// All positions come from the existing planted beds, never a second layout.
const lotusLight407=(()=>{
  const T=THREE,smooth=T.MathUtils.smoothstep;
  const beds=ponds402.map((_,i)=>lilies404.sites.filter(f=>f.lake===i));
  const central=holy.find(h=>h.key==='buddha'),sculpture=central.body;
  const pond=water.material.uniforms;
  const pool=pond.uBloomPool407.value,colour=pond.uBloomLight407.value;
  const palette=LOTUS_KINDS.map(k=>new T.Color(k.light));
  const beam=new T.Vector3(),trial=new T.Vector3(),eye=new T.Vector3();
  const seed=site=>WATER_Y+.05+.673*site.r;
  const height=site=>1.183*site.r;
  const centre=site=>seed(site)+.352*height(site);
  const visible=f=>!f.birth||!waterPlants404.born();
  // The south bank's rose flower is away from the central sight line,
  // clear of stairs, lanterns and the Mani jewel's shaft.
  const bloom=lilies404.at(-13.85,33.86);
  const bearing=.709,range=2.851*bloom.r;
  const pivot=[bloom.x,centre(bloom),bloom.z];
  const tilt=-.181;
  const stop={key:'lotusLight',name:'寶蓮放光',desc:'光中現佛',sel:'lotus407',
    bloom,pivot,x:bloom.x+range*Math.sin(bearing),z:bloom.z+range*Math.cos(bearing),
    y:pivot[1]-EYE-range*Math.tan(tilt),yaw:bearing,pitch:tilt,
    focus:range/Math.cos(tilt)-.078*bloom.r,aperture:.033};
  const state={site:null,mode:'',age:0,lit:0,formed:0,returned:0,held:false,yaw:0,scale:1};
  let model=null,last=null,next=0,watch=null,at=0,release=0,sequence=0,settle=0,queue=null;
  const near=[],recent=[];
  // Only a handful of nearby cups can receive the second wave. Keep these
  // independent of the fourteen currents excited by the Mani jewel.
  function clearLamps(){
    for(const f of recent)f.glow407=f.gold407=0;
    recent.length=0;
  }
  function illuminate(f,v,gold=0){
    if(!(v>.0001))return;
    if(!f.glow407)recent.push(f);
    f.glow407=Math.max(f.glow407||0,v);
    f.gold407=Math.max(f.gold407||0,gold);
  }
  function clear(){
    if(model)model.root.visible=false;
    clearLamps();near.length=0;
    pool.w=0;watch=null;
    Object.assign(state,{site:null,mode:'',lit:0,formed:0,age:0,returned:0,held:false});
  }
  function begin(f,mode,t,yaw,scale=1){
    clear();
    const a=camera.position;
    at=t;release=t+16.5;settle=0;
    state.site=f;state.mode=mode;state.scale=scale;state.yaw=yaw??Math.atan2(a.x-f.x,a.z-f.z);
    for(const q of beds[f.lake]){
      if(q===f)continue;
      const d=Math.hypot(q.x-f.x,q.z-f.z);
      if(d<10.8)near.push({q,d});
    }
    last=f;
  }
  function arrive(d,t){
    clear();queue=null;next=t+1.74;
    if(d?.bloom)begin(d.bloom,'guide',t,d.yaw);
  }
  const canReplay=()=>!reduceMotion&&state.age>8.74;
  function request(f,t){
    if(!f||!beds[f.lake]||!visible(f))return;
    // A new cup frees the camera from an earlier guided orbit.
    if(roam.review.stop?.bloom&&roam.review.stop.bloom!==f)roam.review.reset(null);
    if(f===state.site){
      queue=null;settle=0;release=t+15;
      // An early touch lets the unfolding finish. A later touch replays it.
      if(canReplay()){settle=t+.694;queue=f;}
    }else if(!state.site||state.lit<.015||reduceMotion){
      queue=null;begin(f,'touch',t);
    }else{
      if(!queue)settle=t+.694;
      queue=f;
    }
  }
  // Test a cup in space, not its projection at the waterline several
  // metres behind it. The animated body shares its flower's focus target.
  function pick(ell,origin,limit){
    if(origin.y>limit+6||origin.y<WATER_Y-.1)return null;
    let chosen=null,t=limit;
    const f=state.site;
    if(f&&(state.lit>.001||state.mode==='guide')){
      const h=height(f)*state.scale,hit=ell(f.x,seed(f)+h*.46,f.z,h*.462,h*.607,h*.415,t);
      if(hit<t){t=hit;chosen=f;}
    }
    for(const [i,{x,z}] of ponds402.entries()){
      if(Math.abs(origin.x-x)>P+t+3||Math.abs(origin.z-z)>P+t+3)continue;
      for(const q of beds[i]){
        if(!visible(q))continue;
        const r=q.r;
        const hit=ell(q.x,WATER_Y+.05+.413*r,q.z,r*.954,r*.382,r*.954,t);
        if(hit<t){t=hit;chosen=q;}
      }
    }
    return chosen?{site:chosen,t}:null;
  }
  function focus(f){watch=f;}
  function opportunity(a){
    if(a.y<.03||a.y>11.6)return null;
    let best=null,scale=1,score=Infinity;
    const maxDist=budget404.quick?14:19;
    const tx=central.x-a.x,tz=central.z-a.z,toShrine=tx*tx+tz*tz;
    for(const [i,p] of ponds402.entries()){
      if(Math.max(Math.abs(a.x-p.x),Math.abs(a.z-p.z))>P+maxDist)continue;
      for(const f of beds[i]){
        if(f.birth||(!p.x&&Math.abs(f.x)<3.11+f.r))continue;
        const y=centre(f),r2=(f.x-a.x)**2+(f.z-a.z)**2+(y-a.y)**2;
        if(r2>maxDist**2||r2<(1.83*f.r)**2)continue;
        trial.set(f.x,y,f.z).project(camera);
        if(trial.z<0||trial.z>=1||Math.abs(trial.x)>.84||Math.abs(trial.y)>.78)continue;
        // Project the lower edge of the distant face onto the flower's
        // depth. A portrait viewport can contain very few complete cups.
        // Prefer a wide berth and also allow light below the line of sight.
        const dx=f.x-a.x,dz=f.z-a.z,along=(dx*tx+dz*tz)/toShrine;
        let penalty=0,fit=1;
        if(along>0&&along<1){
          const offset=Math.abs(dx*tz-dz*tx)/Math.sqrt(toShrine);
          if(offset<f.r+1.1){
            const chin=a.y+along*(central.y+.668*central.H-a.y);
            // Keep the entire luminous silhouette below the chin or to
            // one side of the face. Fix this scale at the moment of birth.
            fit=Math.min(1,Math.max((chin-seed(f)-.036)/(1.312*height(f)),
              (offset-along*central.H*.129)/(.837*height(f))));
            if(fit<.744)continue;
            penalty=4;
          }
        }
        const rank=Math.sqrt(r2)/(fit*f.r)+4*trial.x**2+5*trial.y**2+(last===f?6:0)+penalty;
        if(rank<score){score=rank;best=f;scale=fit;}
      }
    }
    return best?{site:best,scale}:null;
  }
  // Far pools only breathe through existing petals and their reflected
  // instances. One staggered pulse per pond with no additional draw calls.
  function distant(t,a){
    if(reduceMotion)return;
    let count=0;
    for(const [i,p] of ponds402.entries()){
      if(i===state.site?.lake)continue;
      const d=(p.x-a.x)**2+(p.z-a.z)**2;
      if(d>169**2||d<47**2)continue;
      const offset=t+i*6.346,age=offset%22.7;
      if(age>7.46)continue;
      const list=beds[i],f=list[(i*37+41*Math.floor(offset/22.7))%list.length];
      if(f.birth)continue;
      const s=smooth(age,0,2.34)*(1.-smooth(age,3.77,7.46));
      illuminate(f,.617*s);
      if(++count>=(budget404.quick?1:3))break;
    }
  }
  function update(t){
    const a=camera.position;
    clearLamps();
    // This particular orbit passes through the bank's floating name.
    // S6 restores its distance-based opacity on the next ordinary frame.
    if(roam.review.stop?.bloom&&S6.greatLab)S6.greatLab.material.opacity=0;
    if(!started||ritualOn||S6.pg?.lock||ceremony404.active||roam.review.tracking){
      if(state.site)clear();
      queue=null;next=t+1.7;return;
    }
    if(queue&&t>=settle){
      const q=queue;queue=null;
      if(q===state.site)begin(q,'touch',t,state.yaw,state.scale);
      else begin(q,'touch',t);
    }
    if(!state.site&&t>=next&&!(typeof greatbody458==='object'&&greatbody458.show)&&roam.ready()&&!roam.review.stop&&!reduceMotion){
      const f=opportunity(a);
      if(f)begin(f.site,'natural',t,undefined,f.scale);
      next=t+.51;
    }
    distant(t,a);
    const f=state.site;
    if(!f)return;
    const h=height(f)*state.scale,y=seed(f);
    const distance=eye.set(f.x,y+.43*h,f.z).distanceTo(a);
    if(!visible(f)||distance>38){
      clear();queue=null;next=t+1.23;return;
    }
    // Extend the stay for a steady cursor, the centre reticle and a
    // guided orbit, including when the side guide is still open.
    const aimed=watch===f||(roam.review.stop?.bloom===f&&(roam.review.active||!roam.ready()));
    state.held=aimed;
    if(aimed)release=Math.max(release,t+4.65);
    const age=reduceMotion?9.1:Math.max(0,t-at);
    state.age=age;
    const dim=queue?smooth(t,settle-.694,settle):smooth(t,release,release+3.38);
    if(dim===1&&!queue){
      clear();next=t+5.6+(++sequence*3.71)%6;return;
    }
    const fade=(1.-dim)*(1.-smooth(distance,24,37.8));
    const lit=smooth(age,0,1.933)*fade,up=smooth(age,.42,3.196);
    const formed=smooth(age,2.58,5.83),out=smooth(age,5.41,7.94);
    state.lit=lit;state.formed=formed*fade;state.returned=out*fade;
    const shine=.896+.104*Math.cos(1.364*age);
    illuminate(f,lit*(1.04-.625*formed)*shine,lit*out*(.284+.084*shine));
    if(out>0){
      for(const {q,d} of near){
        const u=age-5.625-d*.384;
        const pass=smooth(u,-.69,.665)*(1.-smooth(u,.748,3.014));
        const gift=(.22*pass+.139*smooth(u,.14,1.6))*out*fade*(1.-smooth(d,5.6,10.8));
        illuminate(q,gift*1.58,gift);
      }
    }
    pool.set(f.x,f.z,1/f.r,lit*shine);
    const c=palette[f.tone];
    colour.set(c.r,c.g,c.b,age);
    if(!model)model=lotusRadiance407(T,sculpture);
    model.draw(f,state.yaw,y,h,age,lit,up,formed,out);
  }
  function passage(){
    const f=state.site;
    if(!f||state.lit<.23)return null;
    beam.set(f.x,centre(f),f.z).project(camera);
    if(beam.z<0||beam.z>=1||Math.abs(beam.x)>.7||Math.abs(beam.y)>.75)return null;
    return ['lotus407',LOTUS_KINDS[f.tone].name+'蓮放光 · 光中現佛'];
  }
  return {stop,arrive,pick,focus,request,canReplay,update,passage,state,syncGolden(){model?.syncGolden?.();},get model(){return model;}};
})();
