// T0365, fifth contemplation and T0360, first scroll. One pool is the
// navigable entry. Its eight neighbours all use the same fourteen currents.
const RUYI=(()=>{
  const T=THREE,JY=WATER_Y+5.076;
  const pools=ponds402.map(({x,z})=>({x,z,h:P}));
  const uniforms={
    uWaterTime:{value:0},
    uPearlVoice:{value:new T.Vector4(0,0,-100,0)},
    uChannelWave:{value:new T.Vector4(-1,-1,-100,0)},
    uWet404:{value:new T.Vector4(0,0,0,0)}
  };
  const g=new T.Group();
  g.name='寶池觀 · 如意珠王';
  const jewel=waterJewel404(T,LOW,daylight403,pools,JY,uniforms);
  const jewels=jewel.mesh;
  g.add(jewels);
  const flow=waterFlow404(T,LOW,daylight403,pools,JY,uniforms);
  const birdsOfLight=waterBird404(T,LOW,pools,JY);
  g.add(flow.g,birdsOfLight.mesh);
  const batches=[{mesh:jewels,at:pools.map(p=>[p.x,JY,p.z,1,0]),far:false},...flow.batches];
  scene.add(g);
  water.material.uniforms.uWet404=uniforms.uWet404;
  window.__RUYI=pools;
  const state={type:'',pool:-1,branch:-1,start:0,run:0,direction:1,at:-100,join:0,age:-1,
    site:new T.Vector3(),wave:new T.Vector3(),lit:0,birds:0,active:false};
  const arrivals=Array.from({length:14},()=>new T.Vector3());
  const sites=pools.map((_,i)=>lilies404.sites.filter(f=>f.lake===i));
  const sat=t=>Math.max(0,Math.min(1,t));
  // Closest point on a real segment, rather than a radial approximation.
  function nearest(pool,x,z){
    const q=pools[pool];let dist=Infinity,index=0,run=0;
    x-=q.x;z-=q.z;
    for(const {points:a,index:i} of lakePlans404[pool].branches)for(let k=1;k<a.length;k++){
      const p=a[k-1],r=a[k],dx=r[0]-p[0],dz=r[1]-p[1];
      const u=sat(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz));
      const d=(x-p[0]-u*dx)**2+(z-p[1]-u*dz)**2;
      if(d<dist){dist=d;index=i;run=p[3]+u*(r[3]-p[3]);}
    }
    return {index,run,distance:Math.sqrt(dist)};
  }
  function along(pool,branch,d,out){
    const a=lakePlans404[pool].branches[branch].points;
    let lo=0,hi=a.length-1;
    while(hi-lo>1){
      const i=(lo+hi)>>1;
      if(a[i][3]<d)lo=i;else hi=i;
    }
    const p=a[lo],q=a[hi],u=sat((d-p[3])/(q[3]-p[3]));
    return out.set(pools[pool].x+p[0]+(q[0]-p[0])*u,WATER_Y,pools[pool].z+p[1]+(q[1]-p[1])*u);
  }
  let birdPool=-1,callAt=-100;
  function touch(type,point,id=-1,now=simT){
    if(id<0)id=pools.findIndex(p=>Math.max(Math.abs(p.x-point.x),Math.abs(p.z-point.z))<p.h);
    if(!pools[id]||!['ruyi','water','lotus'].includes(type))return false;
    if(state.pool>=0)for(const f of sites[state.pool])f.echo=0;
    const full=type==='ruyi';
    Object.assign(state,{type,pool:id,at:now,active:true,age:0,lit:0});
    state.site.copy(point);state.site.y=WATER_Y;
    if(full){
      state.branch=-1;state.direction=1;state.start=0;state.join=.529;
      callAt=now;birdPool=id;
      birdsOfLight.sing(id);
    }else{
      const q=nearest(id,point.x,point.z);
      state.branch=q.index;state.start=q.run;
      state.direction=q.run>lakePlans404[id].branches[q.index].length*.58?-1:1;
      state.join=Math.min(.782,q.distance*.138);
    }
    state.run=state.start;
    return true;
  }
  function updateWave(t){
    const {pool,branch,start,join,direction,at}=state;
    const full=branch<0,age=t-at,travel=age-join;
    const all=lakePlans404[pool].branches;
    const run=start+direction*Math.max(0,travel)*(full?7.47:4.21);
    const life=full?6.54:Math.min(6.32,(direction>0?all[branch].length-start:start)/4.21);
    const gain=sat((life+.497-travel)*1.87)*sat((travel+.22)*4.3);
    state.run=run;state.age=age;
    if(travel>life+.497||age<0){
      state.active=false;state.lit=0;
      uniforms.uChannelWave.value.w=uniforms.uWet404.value.w=0;
      for(const f of sites[pool])f.echo=0;
      return;
    }
    if(full){
      for(let i=0;i<14;i++)along(pool,i,run,arrivals[i]);
      state.wave.copy(arrivals[0]);
    }else{
      const blend=1-sat(age/Math.max(join,.0001));
      along(pool,branch,run,arrivals[0]).lerp(state.site,blend);
      state.wave.copy(arrivals[0]);
    }
    const moving=reduceMotion?.38:1;
    uniforms.uChannelWave.value.set(pool,branch,run,gain*moving);
    uniforms.uWet404.value.set(state.wave.x,state.wave.z,travel,full?0:gain*moving);
    state.lit=0;
    for(const f of sites[pool]){
      let light=0;
      for(let i=0;i<(full?14:1);i++){
        if(full&&run>all[i].length+.1)continue;
        const dx=arrivals[i].x-f.x,dz=arrivals[i].z-f.z;
        const r=f.r*1.24+1.779;
        light=Math.max(light,1-(dx*dx+dz*dz)/(r*r));
      }
      f.echo=light*sat(light*3.56)*gain*moving;
      if(f.echo>.02)state.lit++;
    }
  }
  function update(t){
    uniforms.uWaterTime.value=reduceMotion?0:t;
    if(state.active)updateWave(t);
    const age=t-callAt;
    if(birdPool>=0){
      const p=pools[birdPool];
      uniforms.uPearlVoice.value.set(p.x,p.z,age,sat(age*5.43)*sat((3.714-age)*.486));
    }
    flow.update(camera.position);
    state.birds=birdsOfLight.update(t,camera.position,birdPool,age);
  }
  return {pools,JY,jewels,jewel,batches,birdsOfLight,flow,uniforms,state,hit:jewel.hit,touch,
    nearest,along,update};
})();
