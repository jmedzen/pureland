// node src/r404/check-fruitcanopy.cjs — exercise the in-game scheduler,
// transforms and three GPU batches, including the compact tree LOD order.
'use strict';
const assert=require('node:assert/strict');
module.exports=w=>{
  const {THREE:T,sanctuary403:s,roam,LOW,visits402,closeups403,realm402}=w;
  const tree=w.window.__pureLand.fruitCanopy404;
  const {groups}=s.orchard,[cap,light,realm]=tree.meshes;
  const camera=new T.PerspectiveCamera(64,1.6,.06,1600);
  const here=new T.Vector3(),expected=here.clone(),upper=here.clone(),Y=new T.Vector3(0,1,0);
  const m=new T.Matrix4(),tint=new T.Color(),tones=new Set();
  const stops=[...roam.stops,...visits402.destinations,...closeups403];
  const data=groups.map(({group},i)=>{
    const g=group.find(m=>m.userData.lod404===1).geometry;
    const {sockets,leaves}=g.userData.fruit404;
    assert.equal(sockets.length,33);
    assert.equal(leaves.length,g.userData.jewels*10);
    assert(leaves.every(Number.isFinite));
    for(const [id,p] of sockets.entries()){
      assert(p.size>0&&Number.isFinite(p.a));
      assert(p.center.distanceToSquared(realm402.top.children[i].userData.fruit[id])<1e-12);
    }
    return sockets;
  });
  assert.equal(tree.meshes.length,3);
  let triangles=0;
  for(const a of tree.meshes){
    const {geometry:g,material:mat}=a;
    assert.equal(a.layers.mask,2);
    assert(mat.transparent&&mat.depthTest&&mat.forceSinglePass&&a.isInstancedMesh);
    assert.equal(g.attributes.arrival.count,2);assert.equal(g.attributes.vessel.count,2);
    assert(g.index.array.every(i=>i<g.attributes.position.count));
    for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite));
    triangles+=g.index.count/3;
  }
  assert(triangles<(LOW?16500:22000));
  assert(cap.material.depthWrite&&!light.material.depthWrite);
  assert(!realm.material.depthWrite&&realm.renderOrder>light.renderOrder);
  assert.equal(realm.geometry.attributes.vista.count,2);
  assert.equal(realm.material.uniforms.colours404.value.length,10);
  assert.equal(light.material.blending,T.AdditiveBlending);
  assert.equal(cap.material.uniforms.quiet.value,light.material.uniforms.quiet.value);
  assert(!tree.bless(NaN)&&!tree.bless(0,{}));
  const lamps=w.daylight403.crown.uniforms.uFruitLight404.value;
  const ordinary=new Map(),pose=new T.Matrix4();
  const at=t=>{
    s.update(camera.position);tree.update(t,camera);
    const events=tree.state();
    let k=0;
    for(const e of events){
      ordinary.set(e.serial,e.hasLand);
      assert(!e.held);
      if(!e.hasLand){
        assert.equal(e.direction,null);assert.equal(e.lens,null);
        assert(!tree.advance(e.serial,t));
      }
      if(e.hasLand&&e.age>1.87&&e.age<e.life-.91){
        // A plain first flower must not displace the second flower's city.
        realm.getMatrixAt(k,pose);
        assert(here.setFromMatrixPosition(pose).distanceTo(e.at)<.001);
        assert.equal(realm.geometry.attributes.vista.getY(k),e.direction);
        assert(Math.abs(realm.geometry.attributes.arrival.getX(k)-e.age)<.001);
        k++;
      }
    }
    assert.equal(realm.count,k);assert.equal(realm.visible,k>0);
    if(!k)assert.equal(tree.pick(()=>.2,15),null);
    return events;
  };
  function view(key,t){
    const d=stops.find(o=>o.key===key);assert(d,key);
    camera.position.set(d.x,(d.y??d.floor??0)+1.6,d.z);
    camera.rotation.set(d.pitch,d.yaw,0,'YXZ');camera.updateMatrixWorld();
    at(t);return at(t+.38);
  }
  const checked=new Set();
  function verify(slot,index){
    const {at:p,site:[i,j],radius:r,slot:id,crown:c}=slot;
    const {center,size}=data[i][id],[x,y,z,scale,yaw,row=0]=groups[i].places[j];
    assert.notEqual(groups[i].last[j],-1);
    const code=(w.schemes404[i?row%7:1]+6)%7;assert.equal(slot.colour,code);
    expected.copy(center);expected.y+=.423*size;
    expected.applyAxisAngle(Y,yaw).multiplyScalar(scale).add(here.set(x,y,z));
    assert(expected.distanceToSquared(p)<1e-11,'Ray did not start at a real pearl');
    assert(p.distanceTo(camera.position)<=24&&c.y>p.y&&r>0&&r<=1.56);
    assert(c.distanceTo(camera.position)>2*r);
    here.copy(p).project(camera);upper.copy(c);upper.y+=.969*r;upper.project(camera);
    assert(Math.abs(here.x)<1&&Math.abs(here.y)<1&&Math.abs(upper.y)<1);
    checked.add(slot.serial);
    light.getMatrixAt(index,m);here.setFromMatrixPosition(m);
    assert(here.distanceToSquared(p)<1e-8);
    const a=light.geometry.attributes.arrival;
    here.set(0,a.getZ(index),a.getW(index)).applyMatrix4(m);
    assert(here.distanceToSquared(c)<1e-8);
    light.getColorAt(index,tint);tones.add(tint.getHex());
  }
  w.start();assert(roam.ready());
  for(const [j,k] of ['crown','fruit','candana'].entries()){
    const t=32*j;
    const [e]=view(k,t);
    assert(e&&e.idle&&e.age===0,k+' missing source');
    assert(e.at.distanceTo(camera.position)<2.2);
    assert(light.visible&&!cap.visible);assert.equal(tree.iris(),1);
    verify(e,0);
    const mid=at(t+3.68);
    assert.equal(mid[0].serial,e.serial);mid.forEach(verify);
    assert(lamps[0].w>.45&&tree.iris()<.4&&cap.visible&&light.visible);
    const origin=new T.Vector3().fromArray(groups[e.site[0]].places[e.site[1]]);
    assert(tree.bless(t+4,origin,e.at));
    const lit=at(t+4);assert(!lit[0].idle);assert.equal(lit[0].serial,e.serial);
    assert.equal(e.hold,18);
    assert(Math.abs(e.life-e.unfold-e.release-e.hold)<1e-6);
    for(const dt of [8,15,e.unfold+e.hold-.01]){
      const present=at(t+.38+dt);
      assert(present.some(a=>a.serial===e.serial),'Early disappearance');
      assert(cap.visible&&light.visible&&lamps[0].w>.45);
    }
    at(t+.38+e.life+.02);
    assert(!tree.state().some(q=>q.serial===e.serial));
    // A second tree may still be showing its own longer-lived canopy.
    const others=tree.state();
    if(!others.length)assert(!cap.visible&&!light.visible&&lamps.every(v=>v.w===0)&&tree.iris()===1);
    else{assert(light.visible&&others.length===1);others.forEach(verify);}
    assert(tree.bless(t+27,origin,e.at));
    const answer=at(t+27).find(q=>q.slot===e.slot);
    assert(answer&&!answer.idle&&answer.serial!==e.serial);
  }
  assert.equal(view('crystal',94).length,0,'Sheltered fruit should stay dark');
  let peak=0;
  const locations=new Set();
  for(const [index,k] of ['tree','avenue'].entries()){
    const t=100+index*112;
    view(k,t);
    let n=0;
    for(let i=0;i<277;i++){
      const all=at(t+.42+i*.349);
      peak=Math.max(peak,all.length);
      assert(all.length<=(LOW||cap.material.uniforms.quiet.value?1:2));
      for(const [j,e] of all.entries()){
        if(!checked.has(e.serial)){verify(e,j);n++;}
        locations.add(e.site.join('/')+'/'+e.slot);
        if(j)assert(e.crown.distanceTo(all[0].crown)>e.radius+all[0].radius);
      }
    }
    assert(n>2,'No repeated visible events at '+k);
  }
  assert(locations.size>3&&tones.size>=3);
  // Other checks in the shared simulation may have drawn from a deck
  // before this walk began. Align by event number, skipping partial decks.
  const results=Array.from(ordinary.values(),Number);
  let decks=0;
  for(const id of ordinary.keys()){
    if((id-1)%5||!ordinary.has(id+4))continue;
    const five=Array.from({length:5},(_,j)=>Number(ordinary.get(id+j)));
    assert.equal(five.reduce((a,b)=>a+b),2,results.join(''));
    decks++;
  }
  assert(decks>=2);
  camera.aspect=.467;camera.fov=95;camera.updateProjectionMatrix();
  const [small]=view('crown',329);
  assert(small&&small.slot===0);verify(small,0);
  const serial=small.serial;
  camera.rotation.y+=.18;camera.updateMatrixWorld();
  assert.equal(at(331)[0].serial,serial,'Following the eye detached the canopy');
  camera.rotation.y+=Math.PI;camera.updateMatrixWorld();
  assert(!at(332).some(e=>e.serial===serial),'Hidden event kept drawing');
  camera.position.set(0,120,0);camera.lookAt(0,172,-8);camera.updateMatrixWorld();
  for(const t of [350,351,360]){
    assert.equal(at(t).length,0);assert.equal(light.count,0);
    assert(!cap.visible&&!light.visible&&tree.iris()===1);
  }
  // Revisit inside the normal cooldown, including the telephoto transition
  // and a direct move from the same vessel's neighbouring macro view.
  const step=w.clock.getDelta,aspect=w.camera.aspect;
  const go=key=>visits402.travel(stops.find(q=>q.key===key));
  try{
    w.clock.getDelta=()=>.1;
    let previous=0;
    for(const [ratio,from] of [[1.6,'shaftPanel'],[.462,'shaftPanel'],[1.6,'crown']]){
      w.camera.aspect=ratio;w.camera.updateProjectionMatrix();
      go(from);for(let i=0;i<8;i++)w.tick();
      go('fruitLight');
      for(let i=1;i<=40;i++){
        w.tick();if(i<4)continue;
        const events=tree.state();
        assert.equal(events.length,1);
        const e=events[0];assert.equal(e.slot,0);assert(!e.idle);
        assert(!e.hasLand&&!e.held&&!realm.visible&&realm.count===0);
        assert.equal(tree.pick(()=>.2,15),null);
        if(i===4){assert(e.serial>previous);previous=e.serial;}
        assert.equal(e.serial,previous,'The guided bloom changed vessels');
        if(i<30)continue;
        here.copy(e.crown).project(w.camera);
        upper.copy(e.crown);upper.y+=.969*e.radius;upper.project(w.camera);
        assert(cap.visible&&Math.abs(here.x)<.16&&upper.y<.9);
        assert(e.at.distanceTo(w.camera.position)<3);
      }
      const start=tree.state()[0];
      const result=tree.update;
      const now=w.window.__pureLand.view404().now;
      result(now+17,w.camera);
      assert.equal(tree.state()[0]?.serial,previous,'Guided view did not hold');
      assert(cap.visible&&tree.state()[0].age>20&&start.hold===18);
      result(now+start.life,w.camera);
      assert(!tree.state().some(q=>q.serial===previous));
    }
    // Let a viewer stay without any input. The camera zooms past the
    // vessel but four successive blooms should disclose all ten lands.
    go('tenLands');for(let i=0;i<49;i++)w.tick();
    const start=w.window.__pureLand.view404().now,first=tree.state()[0];
    assert(first.hasLand&&!first.held);assert.equal(first.direction,0);assert.equal(first.name,'東方');
    const lands=new Set(),blossoms=new Set();
    for(let i=0;i<340;i++){
      tree.update(start+i*.25,w.camera);
      const events=tree.state();
      assert.equal(events.length,1);
      const e=events[0];
      assert(e.hasLand&&!e.held);assert.equal(e.slot,first.slot);assert(e.at.distanceTo(first.at)<1e-6);
      blossoms.add(e.serial);
      if(e.age<e.unfold||e.age>=e.life-e.release)continue;
      assert.equal(realm.count,1);assert(realm.visible&&cap.visible);
      const view=realm.geometry.attributes.vista;
      assert.equal(view.getY(0),e.direction);
      assert(view.getZ(0)>=0&&view.getZ(0)<=1);
      lands.add(e.name);
    }
    assert.equal(blossoms.size,4);
    assert.equal(lands.size,cap.material.uniforms.quiet.value?4:10);
  }finally{w.clock.getDelta=step;w.camera.aspect=aspect;w.camera.updateProjectionMatrix();}
  console.log(LOW?'compact':'desktop',triangles,'triangles per canopy,',locations.size,'distinct sockets,',peak,'simultaneous, ordinary land draws',results.join(''));
};
if(require.main===module)(async()=>{
  const run=require('./simulation.cjs');
  for(const compact of [false,true])module.exports(await run(compact));
})().catch(e=>{console.error(e);process.exitCode=1;});
