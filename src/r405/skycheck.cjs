// Run from the installed standalone page with node src/r405/skycheck.cjs.
// Exercises real Three geometry, survey positions and a whole timed cycle.
'use strict';
const assert=require('node:assert/strict');
const simulate=require('../r404/simulation.cjs');
function testCourt(a){
  const {THREE:T,LOW:low,window,realm402,camera,classic404,ponds402}=a;
  const city=window.__pureLand.skyCourt405;
  const {decks,batches,instruments,banners,flow}=city;
  assert.equal(decks.length,low?4:6);
  assert.equal(banners.length,decks.length*(low?6:10));
  assert.equal(batches.filter(b=>b.moving).length,6);
  assert.equal(batches.filter(b=>!b.moving).length,5);
  const near=(a,b,msg,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,msg+' '+a+' '+b);
  const dry=([x,z])=>ponds402.every(p=>Math.max(Math.abs(x-p.x),Math.abs(z-p.z))>36);
  const xz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  // Ground shader uses one flower per 1.08 m, centred 276 mm inside
  // the actual gold border. Do not silently move the lights into a pond.
  const distance=c=>{
    const n=Math.round(c/48),width=Math.abs(n)%2?3.2:1.4;
    return width-Math.abs(c-48*n);
  };
  for(const [id,t] of decks.entries()){
    assert.equal(t.wells.length,4);
    assert.equal(t.chorus.length,low?3:4);
    assert.equal(classic404.sites.filter(p=>p.y>0&&xz(t,p)<8).length,7);
    for(const {x,y,z} of t.wells){
      assert.ok(y>0&&y<.04&&dry([x,z]),'dry gold border');
      const u=distance(x),v=distance(z),along=u>v?z:x;
      near(Math.max(u,v),.276,'gold fillet');
      near(along/1.08,Math.round(along/1.08),'eight-lobed inlay');
    }
    for(const it of t.chorus){
      assert.equal(it.court,id);
      near(xz(it.base,t),18.68,'orbital placement');
      for(const b of banners)assert.ok(xz(it.base,b)>3.34,'standing flower and instrument overlap');
    }
  }
  let meshes=0,count=0;
  for(const batch of batches){
    batch.detail?.();
    const list=batch.levels.filter(Boolean);
    assert.equal(list.length,low&&!batch.moving?3:4);
    let prior=Infinity;
    for(const m of list){
      const g=m.geometry,n=g.attributes.position.count;
      const triangles=g.index.count/3;
      assert.ok(triangles<prior&&triangles>50,'ordered detail '+batch.name);
      prior=triangles;
      assert.ok(g.index.array.every(i=>i<n));
      for(const [attr,v] of Object.entries(g.attributes)){
        assert.equal(v.count,attr==='skyState'?batch.sites.length:n,attr);
        assert.ok(v.array.every(Number.isFinite),attr+' '+batch.name);
      }
      g.computeBoundingBox();g.computeBoundingSphere();
      const box=g.boundingBox;
      assert.ok(box.min.y<.11&&box.max.y>.9&&g.boundingSphere.radius>1.1);
      for(const q of batch.sites){
        assert.ok(q.init.elements.every(Number.isFinite));
        if(q.court<0)continue;
        const t=decks[q.court];
        assert.ok(box.max.y*q.s+q.y-t.y<24&&box.min.y*q.s+q.y-t.y> -7,'flight envelope');
        const x=Math.max(-box.min.x,box.max.x),z=Math.max(-box.min.z,box.max.z);
        assert.ok(xz(t,q)+q.s*Math.hypot(x,z)<22,'radial clearance');
      }
      if(batch.moving&&triangles>2000){
        const role=g.attributes.organ404.array,k=batch.sites[0].it.k;
        if(k===1||k===2)assert.ok(role.includes(10),'plucked string');
        if(!k)assert.ok(role.includes(9),'drum membrane');
        assert.ok(role.includes(11),'pendant movement');
      }
      meshes++;count+=triangles;
    }
  }
  const views=city.viewpoints(),[rise,music,inside,well]=views;
  assert.deepEqual(Array.from(views,d=>d.key),['lightRise','skyMusic','skyInner','skyWell']);
  for(const view of views)assert.ok(a.roam.stops.some(d=>d.key===view.key));
  const t=decks[rise.skyCourt],pearl=realm402.top.getObjectByName('光明臺 · 華光垂瓔');
  const stairs=classic404.batches.find(q=>q.at.some(([x,y,z])=>x===t.x&&z===t.z));
  const index=stairs.at.findIndex(([x,y,z])=>x===t.x&&z===t.z);
  const shaft=()=>stairs.mesh.instanceMatrix.array[index*16+5];
  const chain=()=>pearl.instanceMatrix.array[rise.skyCourt*16+5];
  const eye=d=>{
    camera.position.set(d.x,(d.y??0)+1.6,d.z);camera.rotation.set(d.pitch,d.yaw,0,'YXZ');camera.updateMatrixWorld();
  };
  eye(rise);
  const start=flow.uniforms.uSkyTime405.value;
  const play=dt=>city.update(start+dt,1/30,camera);
  const waves=[];
  city.reveal({...rise,skyAge:0});
  play(.03);near(shaft(),0,'no bare steps');near(chain(),0,'no detached pearls');
  assert.equal(flow.uniforms.uManifest405.value.w,1);
  let peak=0;
  for(let frame=2;frame<=604;frame++){
    const now=frame/30;
    play(now);
    assert.ok(flow.rays.geometry.instanceCount>0&&flow.rays.geometry.instanceCount<=decks.length*12);
    const tally=city.stats();
    peak=Math.max(peak,tally.tris);
    if(frame===145)assert.ok(chain()>.02&&chain()<1);
    if(frame===171){near(shaft(),.8,'central stairs');near(chain(),1,'restored skirt');}
    if(frame===584)assert.equal(flow.uniforms.uManifest405.value.w,0,'regular cycle keeps structure');
    for(const it of t.chorus)if(it.pulse>.945)waves.push([now,it]);
  }
  assert.equal(waves.length,8,'eight breaths per cycle');
  waves.forEach(([at,it],i)=>{
    near(at,8.765+.146*i,'note time',.034);
    assert.equal(it,t.chorus[i%t.chorus.length]);
  });
  city.reveal(rise);play(20.28);near(shaft(),0,'repeat');
  camera.position.set(t.x,t.y+3,t.z);camera.updateMatrixWorld();
  play(20.32);near(shaft(),.8,'no disappearance on arrival');near(chain(),1,'landing');
  assert.equal(flow.uniforms.uManifest405.value.w,0);
  city.reveal(music);eye(music);play(20.37);
  const harp=instruments.find(it=>it.k===1&&it.court===music.skyCourt);
  assert.ok(harp&&harp.base.distanceTo(camera.position)<6);
  const centre=harp.base.clone().project(camera);
  assert.ok(Math.abs(centre.x)<.02&&Math.abs(centre.y)<.28);
  const rows=flow.rays.geometry.attributes;
  for(const v of Object.values(rows))assert.ok(v.array.every(Number.isFinite));
  // Inspect the glass material itself. Every near-field flower must use
  // exactly the same clock, point of origin and delay as its upward ray.
  const {uWells405:wells,uWellCount405:active}=window.__ground.material.uniforms;
  let time=20.37;
  const next=()=>play(time+=1/30);
  eye(well);city.reveal(well);next();
  const locate=p=>wells.value.slice(0,active.value).find(v=>Math.hypot(p.x-v.x,p.z-v.y)<1e-5);
  near(locate(t.wells[0]).z,well.skyAge+1/30,'initial ground light');
  eye(inside);city.reveal(inside);next();
  assert.equal(active.value,0,'do not shade the floor from the upper tower');
  assert.ok(camera.position.distanceTo(new T.Vector3(t.x,t.y,t.z))<4);
  for(const [id,d] of decks.entries()){
    for(const [j,p] of d.wells.entries()){
      camera.position.set(p.x,1.6,p.z);
      camera.updateMatrixWorld();
      for(let sample=0;sample<2;sample++){
        next();
        assert.ok(active.value>0&&active.value<=4);
        const hit=locate(p);
        assert.ok(hit,'missing source on court '+id+' flower '+j);
        near(hit.z,d.age-.149*j,'ground and sky timing');
        near(hit.w,1,'emitter at walking height');
      }
    }
    const fittings=[];
    for(const mesh of [...classic404.batches.map(b=>b.mesh),pearl]){
      mesh.userData.placements.forEach(([x,y,z],i)=>{
        if(Math.hypot(x-d.x,z-d.z)>=9||Math.abs(y-d.y)>=1.75)return;
        const data=mesh.instanceMatrix.array.subarray(i*16,i*16+16);
        fittings.push({data,normal:data.slice()});
      });
    }
    assert.equal(fittings.length,8,'seven towers and one chain');
    assert.ok(fittings.every(({normal})=>normal[5]>0));
    camera.position.set(d.x+4,d.y-12,d.z-64);camera.updateMatrixWorld();
    city.reveal({...rise,skyCourt:id,skyAge:0});next();
    for(const {data} of fittings)near(data[5],0,'no steps floating in space');
    const signal=flow.uniforms.uManifest405.value;
    near(signal.x,d.x,'selected court');near(signal.y,d.y,'height');near(signal.z,d.z,'depth');
    camera.position.set(d.x,d.y+2,d.z);camera.updateMatrixWorld();next();
    assert.equal(signal.w,0);
    for(const {data,normal} of fittings)assert.deepEqual(data,normal,'arrival restores each fitting');
  }
  console.log(low?'touch':'desktop',decks.length+' courts, '+decks.length*4+' dry sources, '+
    instruments.length+' instruments, '+meshes+' LOD meshes, '+count+' triangles in all assets, '+
    peak+' peak in rise view, eight timed voices. OK');
}
module.exports=testCourt;
if(require.main===module)(async()=>{
  for(const compact of [false,true])testCourt(await simulate(compact));
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
