// Exercise the installed flock, including the two seconds either side of a
// landing. A legal endpoint alone does not make a clear departure.
'use strict';
const assert=require('node:assert/strict');
module.exports=function checkBirdFlight(a){
  const {birds,PERCH,poolTower404:tower}=a;
  a.updateBirds(0);
  const widest=Math.max(...birds.map(b=>b.spread));
  const trees=Array.from(a.realm402.treeSets).flat().map(([x,y,z,s])=>({x,y,z,s}));
  const bins=new Map(),key=(x,z)=>Math.floor(x/12)*1024+Math.floor(z/12);
  for(const p of trees){
    const r=6*p.s+widest;
    for(let i=Math.floor((p.x-r)/12);i<=Math.floor((p.x+r)/12);i++){
      for(let j=Math.floor((p.z-r)/12);j<=Math.floor((p.z+r)/12);j++){
        const k=i*1024+j;
        if(!bins.has(k))bins.set(k,[]);
        bins.get(k).push(p);
      }
    }
  }
  let wide=0,knots=0;
  for(const {kind,crown,p,lines} of PERCH){
    if(crown){
      const dx=p.x-crown.x,dz=p.z-crown.z;
      assert(Math.abs(Math.hypot(dx,dz)/crown.s-1.132)<1e-6);
      assert(Math.abs(p.y/crown.s-9.677)<1e-6);
      assert(Math.cos(16*Math.atan2(dx,dz))<-.99999);
      knots++;
      continue;
    }
    if(kind==='rail'&&lines.some(l=>l.room>=widest))wide++;
    for(const {dx,dz,room} of lines){
      assert(Math.abs(dx*dx+dz*dz-1)<1e-6);
      for(const t of trees){
        const x=t.x-p.x,z=t.z-p.z,u=Math.max(0,Math.min(25,x*dx+z*dz));
        const r=t.s*5.97+Math.min(room,widest);
        if((x-u*dx)**2+(z-u*dz)**2<r*r)assert.fail('blocked departure at '+p.x+','+p.z);
      }
    }
  }
  assert(knots&&wide,'need both crown knots and full wingspan railing sites');
  // The walking tests can leave a bird midway through a launch. Its
  // perch is already open to others, but it still holds the inspected
  // departure line. Recover only that line's crown, never a nearby one.
  const last=birds.map(b=>{
    const from=b.state==='takeoff'?PERCH.find(p=>p.lines.includes(b.line)):b.perch;
    if(b.state==='takeoff')assert(from,'missing departure corridor');
    return {pos:b.pos.clone(),state:b.state,crown:from?.crown};
  });
  let land=0,launch=0;
  for(let i=1;i<=900;i++){
    a.updateBirds(i/10);
    const busy=new Set();
    for(let j=0;j<birds.length;j++){
      const b=birds[j],old=last[j],{x,y,z}=b.pos;
      assert(Number.isFinite(x+y+z+b.heading+b.pitch+b.fold));
      assert(old.pos.distanceTo(b.pos)<.76,'bird teleported at '+b.state);
      if(b.state==='perch'&&old.state!=='perch')land++;
      if(b.state==='takeoff'&&old.state!=='takeoff')launch++;
      if(b.state!=='takeoff')old.crown=b.perch?.crown;
      if(b.perch){
        assert(b.perch.busy===b&&b.line.room>=b.spread);
        const slot=b.perch.crown||b.perch;
        assert(!busy.has(slot));busy.add(slot);
      }
      if(tower){
        const [u,v]=tower.local(x,z);
        const dx=Math.max(0,Math.abs(u)-18.6),dz=Math.max(0,Math.abs(v)-16.3);
        assert(dx*dx+dz*dz>b.spread**2,'wing inside gallery');
      }
      const nearby=bins.get(key(x,z));
      if(nearby)for(const t of nearby){
        const d=Math.hypot(x-t.x,z-t.z),h=y-t.y;
        if(d>5.97*t.s+b.spread)continue;
        if(old.crown?.x===t.x&&old.crown.z===t.z&&!b.approach){
          assert(h>=9.623*t.s+.38*b.sp.size,'below assigned knot');
          continue;
        }
        // Upper envelope of the actual pearl net and outer branch tips.
        const top=9.99*t.s-.38*Math.max(0,d-1.75*t.s);
        if(h<top+b.spread-.01)assert.fail(b.sp.name+' '+b.state+' in crown '+t.x+','+t.z);
      }
      old.state=b.state;old.pos.copy(b.pos);
    }
  }
  assert(land&&launch);
  console.log(a.LOW?'touch':'desktop','birds',knots,'knots,',wide,'wide rails,',land,'landings,',launch,'departures');
};
if(require.main===module)(async()=>{
  for(const low of [false,true])module.exports(await require('./simulation.cjs')(low));
})().catch(e=>{console.error(e);process.exitCode=1;});
