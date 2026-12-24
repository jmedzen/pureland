// Exercise the real scene and controls in the offline game on both profiles.
'use strict';
const assert=require('node:assert/strict');
module.exports=function checkWater(a){
  const {THREE:T,RUYI:r,visits402:v,lilies404:flowers,lakePlans404:plans,player,roam}=a;
  const {jewel,flow,pools,JY,state}=r;
  const close=(x,y,t=2e-5)=>assert(Math.abs(x-y)<t,x+' != '+y);
  const at=(x,y,z)=>new T.Vector3(x,y,z);
  assert.equal(pools.length,9);assert.equal(flow.mouths.length,9);
  assert.equal(jewel.centers.length,9);assert.equal(r.jewels.count,9);
  const {geo,planes,rows,axes}=jewel.cut;
  assert.equal(planes.length,224);assert.equal(rows.length,16);assert.equal(axes.length,28);
  geo.computeBoundingBox();
  const span=geo.boundingBox.getSize(at(0,0,0));
  assert(span.x>4.18&&span.y>4.66&&span.z>4.18);
  assert(JY+geo.boundingBox.min.y>2.4);
  const p=at(0,0,0),q=at(0,0,0),s=at(0,0,0),ray=new T.Raycaster();
  // The two rings of facet normals used in GLSL must produce the exact
  // same convex hull as the vertices used in the depth and colour passes.
  for(const [i,row] of rows.entries())for(let j=i<8?0:1;j<28;j+=2){
    const dir=axes[j];
    p.set(dir.x*row.x,row.y,dir.y*row.x);
    assert(planes.some(v=>v.normal.dot(p)>.9999999&&Math.abs(v.constant+row.z)<1e-6));
  }
  for(let i=0;i<geo.attributes.position.count;i++){
    p.fromBufferAttribute(geo.attributes.position,i);
    assert(planes.every(v=>v.distanceToPoint(p)<2e-6));
    close(planes[Math.floor(i/3)].distanceToPoint(p),0);
  }
  const unit=new T.Mesh(geo,r.jewels.material);
  let channels=0,triangles=0;
  for(const [i,pool] of pools.entries()){
    const center=jewel.centers[i];
    unit.position.copy(center);unit.updateMatrixWorld();
    for(let j=0;j<20;j++){
      const phi=.151+j*Math.PI/10;
      p.set(pool.x+37.6*Math.cos(phi),1.58,pool.z+37.6*Math.sin(phi));
      q.copy(center).sub(p).add(s.set(.761*Math.cos(j),1.336*Math.sin(j*4.1),.983*Math.sin(j))).normalize();
      ray.set(p,q);
      const screen=ray.intersectObject(unit,false)[0],hit=r.hit(ray.ray,54);
      assert(screen&&hit&&hit.pool===i,'shore picking failed');
      close(hit.t,screen.distance,.00004);assert.equal(r.hit(ray.ray,hit.t-.015),null);
    }
    const all=flowers.sites.filter(f=>f.lake===i),counts=[0,0,0,0];
    assert.equal(all.length,152);
    for(const [k,f] of all.entries()){
      const src=plans[i].flowers[k];
      close(f.x-pool.x,src.x);close(f.z-pool.z,src.z);
      assert.equal(f.tone,src.tone);counts[f.tone]++;
    }
    assert.deepEqual(counts,[38,38,38,38]);
    const {mesh,at:placements}=flow.batches[i],g=mesh.geometry,m=flow.mouths[i];
    assert.equal(m.length,14);assert(mesh.layers.isEnabled(1));
    close(placements[0][1],-.3);
    for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite),mesh.name);
    assert(g.index.array.every(index=>index<g.attributes.position.count));triangles+=g.index.count/3;
    for(const item of m){
      const {pool:k,index:j,mouth,from,run}=item;
      assert.equal(k,i);channels++;
      r.along(i,j,run,p);
      close(p.x-pool.x,mouth.x);close(p.z-pool.z,mouth.z);
      assert(mouth.y>.027&&mouth.y<.147);
      q.copy(from);q.y-=JY+.3;
      assert(planes.every(v=>v.distanceToPoint(q)<.001),'detached jet');
      const target=plans[i].branches[j].length*.361;
      r.along(i,j,target,s);
      const projected=r.nearest(i,s.x,s.z);
      close(projected.run,target);assert.equal(projected.index,j);
      close(projected.distance,0);
    }
  }
  assert.equal(channels,126);
  const active=all=>all.filter(f=>f.echo>.02);
  const go=key=>{
    const d=roam.stops.find(s=>s.key===key);assert(d,key);
    v.travel(d);a.tick();a.camera.updateMatrixWorld();return roam.touch.query();
  };
  a.start();
  const gem=go('jewelBird');
  assert.equal(gem?.type,'ruyi');
  assert.equal(go('spring')?.type,'ruyi');
  assert(r.touch('ruyi',gem.center,0,1));r.update(2.19);
  assert.equal(state.branch,-1);assert.equal(state.pool,0);
  assert(state.run>4&&state.lit>1&&state.lit<30);
  assert(active(flowers.sites).every(f=>f.lake===0));
  assert(state.birds>0);
  const bird=r.birdsOfLight.mesh;
  assert.equal(bird.geometry.attributes.aWing.count,bird.geometry.attributes.position.count);
  assert(bird.instanceMatrix.array.every(Number.isFinite));
  const phase=bird.geometry.attributes.flight404.getX(0);
  r.update(2.364);assert.notEqual(phase,bird.geometry.attributes.flight404.getX(0));
  r.update(11.75);
  assert.equal(state.active,false);assert.equal(active(flowers.sites).length,0);
  const water=go('waterPulse');assert.equal(water?.type,'water');
  assert(r.touch('water',water.center,0,12));
  const branches=new Set(),tones=new Set();
  for(let i=0;i<29;i++){
    r.update(12.1+i*.104);flowers.update(a.camera.position);
    branches.add(state.branch);
    const touched=active(flowers.sites);
    assert(touched.length<5);
    for(const f of touched){
      const d=Math.hypot(f.x-state.wave.x,f.z-state.wave.z);
      assert(d<f.r*1.24+1.779&&f.lake===0);
      tones.add(f.tone);
    }
  }
  assert.equal(branches.size,1);assert(!branches.has(-1));assert(tones.size>=2);
  r.update(21);flowers.update(a.camera.position);
  assert.equal(active(flowers.sites).length,0);
  assert.equal(r.touch('water',at(192,-.3,-96)),false);
  // The original three levels keep their original depths and order. Feet
  // remain above the new jewel bed. The camera never crosses the waterline.
  const levels=a.window.document.getElementById('depthStops').children;
  assert.equal(levels.length,4);
  assert.equal(levels[3].textContent,'至頸');
  v.travel({x:9,z:21,yaw:0,pitch:0,name:'入池',desc:'',sel:'wave402'});
  for(const [i,d] of [.09,.45,.86,1.34].entries()){
    levels[i].click();
    assert.equal(levels[i]['aria-pressed'],'true');
    for(const {x,z} of pools)close(v.waterFloor(x+12,z+17),-.3-d);
    for(let k=0;k<12;k++)a.tick();
    close(player.feet,-.3-d,.003);assert(player.y>-.17);
  }
  levels[0].click();for(let k=0;k<12;k++)a.tick();
  close(player.feet,-.39,.003);
  console.log(a.LOW?'touch':'desktop',channels,'jets',triangles,'flow triangles,',tones.size,'flower colours on a single current, four water levels');
};
if(require.main===module)(async()=>{
  for(const low of [false,true])module.exports(await require('./simulation.cjs')(low));
})().catch(e=>{console.error(e);process.exitCode=1;});
