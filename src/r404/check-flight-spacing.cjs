// Exercise the installed curves, their shared clock and both tracking seats.
// The ceremony check also uses this survey for the three bearers and flowers.
'use strict';
const assert=require('node:assert/strict');
const {sin,cos,min,max,abs,sqrt,hypot,round}=Math;

function survey(w){
  const {x:X,z:Z,scale:q}=w.sanctuarySite404;
  const {flight404:flight,holy,realm402,blossomBanners404:banners}=w;
  const {body}=w.window.__pillars;
  const {min:foot,max:capital}=body.geometry.boundingBox;
  const obstacles=[];
  // A swept sphere along the back of the mantle covers each installed
  // model, including lotus, halo mount and the full length of both scarves.
  let radius=0;
  for(const {m} of flight.batches){
    const a=m.geometry.attributes.position.array;
    for(let i=0;i<a.length;i+=3){
      const x=a[i],y=a[i+1]-.404,z=a[i+2];
      const dz=min(abs(z),abs(z+.393),abs(z+.786));
      radius=max(radius,x*x+y*y+dz*dz);
    }
  }
  radius=sqrt(radius)+.068;
  const cylinder=(x,z,r,low,high)=>obstacles.push({x,z,r,low,high});
  for(const [x,y,z,s] of realm402.treeSets.flat())cylinder(x,z,5.9*s,y,y+12*s);
  for(const {x,z,s} of w.trees)cylinder(x,z,5.9*s,0,12*s);
  for(const {x,z,s} of w.houses404.sites)cylinder(x,z,17*s,0,22*s);
  for(const [x,y,z,s] of realm402.extras)cylinder(x,z,6.5*s,y,y+10.6*s);
  for(const {x,y,z,s,width} of w.classic404.ground)cylinder(x,z,1.94*width*s,y,y+22*s);
  for(const q of w.poolTower404.sites)cylinder(q.x,q.z,23,0,26);
  // The terrace survey includes the flower standards at both edges and the
  // spire above each central palace. Their positions differ on compact.
  const decks=realm402.top.getObjectByName('光明臺 · 華光垂瓔').userData.placements;
  assert.equal(decks.length,w.LOW?4:6);
  for(const [x,y,z] of decks)cylinder(x,z,22,y-7,y+24);
  const [hx,hz]=w.window.__HALLS;
  for(const sign of [-1,1])cylinder(sign*hx,hz,30,0,50);
  for(const h of holy){
    cylinder(h.x,h.z,.45*h.H,h.y-.08*h.H,h.y+1.14*h.H);
    cylinder(h.x,h.z,.60*h.H,0,h.y+.15*h.H);
    // A standing figure reaches above the seated outline.
    if(h.face)cylinder(h.x,h.z,.30*h.H,h.y,h.y+(h.face.y+1.2*h.face.r)*h.H);
  }
  const veils=banners.at.map(([x,y,z,s])=>({x,y,z,s}));
  assert.equal(veils.length,6);
  const track={0:0,9:0};
  for(const d of w.roam.stops)if(d.sel==='pilgrim404'&&d.radius){
    const k=d.key==='contemplation'?0:9;
    track[k]=max(track[k],hypot(d.radius,d.cy-d.level)+hypot(d.cz,d.cy-.404));
  }
  assert(track[9]>3&&track[0]>1);
  function clearance(x,y,z,r){
    const dx=x-X,dz=z-Z,d=hypot(dx,dz);
    // The wide orbit reaches the rounded boundary below the last bell.
    // Measure its closest distance to the annulus in the radial section.
    let gap=min(
      hypot(max(0,d-38*q),max(0,57.2*q-y,y-103*q)),
      hypot(max(0,d-36.5*q,33.5*q-d),max(0,46.8*q-y,y-66*q))
    );
    for(const o of veils){
      const a=x-o.x,b=z-o.z;
      // This cylinder encloses the full wind sweep. The per-vertex
      // bound, including the flexible tails, is checked in check-banners.
      gap=min(gap,max(hypot(a,b)-banners.sweepRadius*o.s,
        o.y-25*o.s-y,y-o.y-1.5*o.s));
    }
    // The visitor ascending through the glass must also pass through an
    // open bay of the 14 m colonnade. Its grid stays fixed in the world.
    if(y<24)gap=min(gap,max(foot.y-2.6-y,y-capital.y+2.6,
      hypot(x-14*round(x/14),z-14*round(z/14))-capital.x));
    if(y<130)for(const p of obstacles){
      const h=max(p.low-y,y-p.high);
      if(h>=gap||abs(x-p.x)>=p.r+gap||abs(z-p.z)>=p.r+gap)continue;
      gap=min(gap,max(h,hypot(x-p.x,z-p.z)-p.r));
    }
    return gap-r;
  }
  function seat(p,s,a){
    let gap=Infinity;
    const x=.393*s*sin(a),z=.393*s*cos(a);
    for(let i=0;i<3;i++)gap=min(gap,clearance(p.x-i*x,p.y+.404*s,p.z-i*z,s*radius));
    return gap;
  }
  return {clearance,seat,radius,track};
}

function routes(w,space){
  const {flight404:f,LAIJIN:{paths},THREE:T}=w;
  const {x:X,z:Z,scale:q}=w.sanctuarySite404;
  assert.equal(paths.length,10);
  const main=w.holy.find(h=>h.key==='buddha');
  assert(f.target.distanceTo(new T.Vector3(main.x,main.y+.799*main.H,main.z+.115*main.H))<1.e-6);
  const p=new T.Vector3();
  let sky=Infinity,orbit=Infinity;
  for(const {cu,k} of w.LAIJIN.paths){
    for(let i=0;i<=3000;i++){
      const u=i/3000;cu.getPointAt(u,p);
      const s=f.size*(2.2+4.2*u*u)*min(1,u/.06)*(1-max(0,(u-.9)/.1)**2);
      const tr={p,s};f.aim(tr);
      const gap=space.seat(p,s,tr.a);
      assert(gap>.5,'Flight '+k+' at '+u+' clears structures by '+gap+' m');
      sky=min(sky,gap);
      if(i===3000)assert(p.z-Z>=15*q&&hypot(p.x-X,p.z-Z)<19*q);
      if(k!==9)assert(p.y-.28*s>0);
      if(k===0&&u>=.75&&u<=.8)
        assert(p.y>78*q&&p.y<110*q&&tr.incline>.42&&tr.incline<.65,'Gaze '+tr.incline+' '+p.y);
      // The flyer looks level at the brow of the taller Amitabha.
      if(k===9&&i===1917)assert(tr.incline>-.03&&tr.incline<.14,'Gaze '+tr.incline);
      if((k===9&&u>=.639||k===0&&u>=.75)&&u<=.912){
        const r=space.track[k]*s;
        orbit=min(orbit,space.clearance(p.x,p.y+.404*s,p.z,r));
        assert(p.y+.404*s+r<256);
      }
    }
  }
  assert(orbit>.5,'Tracking camera within '+orbit+' m of a building');
  return {sky,orbit};
}

module.exports=w=>{
  const {flight404:f}=w;
  const {travellers,hero,pensive}=f;
  assert.equal(travellers.length,w.LOW?20:40);
  assert.equal(hero.pa.k,9);assert.equal(pensive.pa.k,0);
  const interval=240;
  for(const tr of travellers)assert.equal(tr.sp,1/interval);
  const phases=travellers.map(tr=>tr.ph%1).sort((a,b)=>a-b);
  phases.push(phases[0]+1);
  for(let i=1;i<phases.length;i++)assert((phases[i]-phases[i-1])*interval>3);
  // Install the full-detail traveller before measuring the combined envelope.
  w.start();
  const focus=key=>{
    const d=w.roam.stops.find(q=>q.key===key);
    w.visits402.travel(d);w.tick();w.tick();
    assert(w.roam.review.tracking);
  };
  focus('contemplation');
  assert(abs(pensive.u-.75)<.002&&pensive.incline>.42&&pensive.incline<.65,'Gaze '+pensive.incline);
  focus('pilgrim');
  assert(abs(hero.u-.639)<.002&&hero.incline>-.03&&hero.incline<.14,'Gaze '+hero.incline);
  w.visits402.travel(w.roam.stops[0]);w.tick();
  assert(!w.roam.review.tracking);
  const space=survey(w),{sky,orbit}=routes(w,space),{radius}=space;
  const N=travellers.length,poses=new Float64Array(7*N);
  let gap=Infinity,free=Infinity;
  f.seek(0);
  for(let i=0;i<interval*10;i++){
    f.sample(i*.1);
    for(let j=0;j<N;j++){
      const {p,s,a,pa,u:phase}=travellers[j],at=j*7;
      const x=p.x,y=p.y+.404*s,z=p.z,r=radius*s;
      const u=-.393*s*sin(a),v=-.393*s*cos(a);
      const tour=phase<=.912&&((pa.k===9&&phase>=.638)||(pa.k===0&&phase>=.75))?space.track[pa.k]*s:0;
      for(let h=0;h<at;h+=7){
        const dx=poses[h]-x,dy=poses[h+1]-y,dz=poses[h+2]-z,d=poses[h+3]+r;
        if(abs(dx)>50||abs(dz)>50||abs(dy)>50)continue;
        for(let b=0;b<3;b++)for(let c=0;c<3;c++){
          const X=dx+b*poses[h+4]-c*u,Z=dz+b*poses[h+5]-c*v;
          const g=sqrt(X*X+dy*dy+Z*Z);
          gap=min(gap,g-d);
          if(tour&&!c)free=min(free,g-tour-poses[h+3]);
          if(poses[h+6]&&!b)free=min(free,g-r-poses[h+6]);
        }
      }
      poses[at]=x;poses[at+1]=y;poses[at+2]=z;poses[at+3]=r;poses[at+4]=u;poses[at+5]=v;poses[at+6]=tour;
    }
  }
  assert(gap>.5,'Traveller spacing '+gap+' m');
  assert(free>.5,'Tracking envelope '+free+' m');
  f.seek(0);
  // R509. No bodhisattva is ever under the ground, whichever side he comes from.
  for(const {cu,k} of w.LAIJIN.paths)for(let u=0;u<=1;u+=1/256)assert(cu.getPointAt(u).y>20,'path '+k+' keeps above the ground');
  console.log(N,'travellers, 2400 frames, 30010 route samples. Minimum clearances (m)',
    'between seats',gap.toFixed(2),'to scenery',sky.toFixed(2),'tracking',min(free,orbit).toFixed(2));
};
module.exports.survey=survey;
if(require.main===module)(async()=>{
  const run=require('./simulation.cjs');
  for(const compact of [false,true])module.exports(await run(compact));
})().catch(e=>{console.error(e);process.exitCode=1;});
