// Run against the real, embedded geometry. The procession uses a 5.5 m
// rounded square about each pond. Testing the signed-distance field gives a
// conservative clearance around both the outer apron and the curved corners.
'use strict';
const assert=require('node:assert/strict');
module.exports=function checkRails405(a){
  const {gates404:g,ponds402:ponds,walk404:walk}=a;
  const {abs,hypot,max,min,sin,cos}=Math;
  const lamps=g.batches.at(-1).where;
  assert.equal(ponds.length,9);
  assert.equal(lamps.length,4*ponds.length+12);
  const ids=new Set(lamps.map(([x,,z])=>[x,z].join(',')));
  assert.equal(ids.size,lamps.length);
  const counts={},clearance={};
  for(const [name,at,top] of [['post',g.posts,1.382],['span',g.panels,.963],['lamp',lamps,4.439]]){
    const sets=g.batches.filter(b=>b.where===at).sort((p,q)=>p.lo-q.lo);
    assert.equal(sets.length,3);
    let previous=0,peak=Infinity,radius=0,half=0;
    counts[name]=[];
    for(const [k,{o,lo,cut}] of sets.entries()){
      assert.equal(lo,previous);assert(cut>lo);previous=cut;
      assert.equal(o.userData.rail405,name);
      assert.equal(o.layers.mask,2);
      const geo=o.geometry,{position:p,pathLight,cut405,depth405,finish}=geo.attributes;
      for(const field of Object.values(geo.attributes)){
        assert.equal(field.count,p.count);assert(field.array.every(Number.isFinite));
      }
      assert(geo.index.array.every(i=>i<p.count));
      const triangles=geo.index.count/3;
      assert(triangles<peak);peak=triangles;counts[name].push(triangles);
      if(k===0||k===1&&name!=='lamp'){
        assert.equal(pathLight.count,p.count);assert(pathLight.normalized);
      }
      if(!k){
        assert(geo.userData.cuts405>=(name==='span'?10:8));
        assert(cut405.normalized&&depth405.normalized);
        assert(cut405.array.some(v=>v>0)&&depth405.array.some(v=>v<0));
        for(const id of [0,2,6,10])assert(finish.array.includes(id));
        if(name==='lamp')assert(finish.array.includes(7));
      }
      let y=-Infinity;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i);
        y=max(y,p.getY(i));
        radius=max(radius,name==='span'?abs(z):hypot(x,z));
        half=max(half,abs(x));
      }
      assert(y<=top+.0001&&y>=top-.022,name+' level '+k+' height '+y);
    }
    assert(radius<(name==='span'?.1:name==='lamp'?.613:.195));
    let gap=Infinity;
    // The true radius of the model, including the upper tassels even
    // where they hang above the eye. Bound the span between tests using
    // 1-Lipschitz distance and half the longitudinal sample interval.
    const steps=name==='span'?32:0;
    for(const {x:cx,z:cz} of ponds)for(const [x,,z,s,a] of at){
      if(max(abs(x-cx),abs(z-cz))>50)continue;
      for(let i=0;i<=steps;i++){
        const t=steps?s*half*(2*i/steps-1):0;
        const u=abs(x-cx+t*cos(a))-35.8,v=abs(z-cz-t*sin(a))-35.8;
        const d=hypot(max(0,u),max(0,v))+min(max(u,v),0)-5.5;
        gap=min(gap,abs(d)-.72-radius*s-(steps?s*half/steps:0));
      }
    }
    clearance[name]=+gap.toFixed(3);
    assert(gap>.65,name+' procession clearance '+gap);
  }
  // A player can still cross the same post and the narrowest interstice
  // over the handrail. A walk through either at ground level is blocked.
  for(const [x,h] of [[14.25,1.382],[13,.963]]){
    const p={x,z:36.731,feet:h-.01};walk.resolve(p);assert(abs(p.z-36.731)>.23);
    p.feet=h+.01;p.z=36.731;walk.resolve(p);assert.equal(p.z,36.731);
  }
  console.log('Balustrade triangles',counts,'minimum procession centre clearance (m)',clearance);
};
