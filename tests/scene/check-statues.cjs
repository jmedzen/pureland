// Run the real seats and models in simulation.cjs. Browser tests cover both
// entry points and saved preferences left by previous versions.
'use strict';
const assert=require('node:assert/strict');
// The three supplied GLB figures: Shizhi to the left and Guanyin to the
// right of a visitor facing Amitabha, feet on the original dais.
function painted({holy,scene,LOW,window:w}){
  const api=w.__pureLand.statues404,by=k=>holy.find(h=>h.key===k),triangles={buddha:57854,guanyin:49632,shizhi:51693};
  assert(by('shizhi').x<by('buddha').x&&by('buddha').x<by('guanyin').x);
  let rings=0;
  for(const h of holy){
    const g=h.body.geometry,b=g.boundingBox;
    assert(h.grp.parent===scene&&h.grp.visible&&h.body.visible);
    assert.equal(h.body.name,'彩塑三聖 · '+h.key);
    assert(h.body.material.uniforms.uMap.value.isTexture);
    assert.equal(h.grp.children.length,2);
    assert(h.halo.parent===h.grp&&h.body.parent===h.grp);
    assert.equal(g.index.count/3,triangles[h.key]);
    for(const a of Object.values(g.attributes)){assert.equal(a.count,g.attributes.position.count);assert(a.array.every(Number.isFinite));}
    assert(g.index.array.every(i=>i<g.attributes.position.count));
    assert(Math.abs(b.min.y)<1e-6&&Math.abs(b.max.y-1)<1e-4,'Feet on the dais');
    // Nothing of the figure passes behind its nimbus or over the dais edge.
    assert(h.body.position.z+h.body.scale.z*b.min.z>h.halo.position.z,'Nimbus cuts '+h.key);
    assert(h.body.scale.x*b.max.x*h.H<(h.key==='buddha'?18.72*1.25:12.6),'Wider than the dais');
    // The head stays in the middle of the head halo.
    const centre=.78*h.halo.scale.y+h.halo.position.y;
    assert(Math.abs(centre-h.face.y)<.06,'Nimbus is off the head of '+h.key);
    assert.equal(h.halo.children.filter(o=>o.isSprite).length,1);
    assert.equal(h.halo.children.filter(o=>o.isInstancedMesh).length,1);
    const ring=h.halo.children.find(o=>o.isInstancedMesh);rings+=ring.count;
    assert.equal(ring.count,h.key==='buddha'?(LOW?32:47):(LOW?26:39));
    assert(ring.instanceMatrix.array.every(Number.isFinite));
    assert(ring.geometry.index.count/3<=9000&&ring.geometry.attributes.tint);
  }
  assert.equal(rings,LOW?84:125,'Every emanation is kept');
  // From the ground, with all three in view, Amitabha is plainly tallest.
  const top=h=>h.y+h.H*h.body.scale.y;
  assert(top(by('buddha'))-Math.max(top(by('guanyin')),top(by('shizhi')))>20);
  api.update(1);
}
// Turn on the upright axis toward the eye: no tilt, no drift, no wobble.
function facing({holy,camera,window:w}){
  const api=w.__pureLand.statues404,wrap=a=>a-2*Math.PI*Math.round(a/2/Math.PI),saved=camera.position.clone();
  const poses=holy.map(h=>[h.grp,...h.grp.position.toArray(),...h.grp.scale.toArray()]);
  const off=h=>Math.abs(wrap(Math.atan2(camera.position.x-h.x,camera.position.z-h.z)-h.grp.rotation.y));
  let t=5000,fastest=0;
  const run=(n,move)=>{for(let i=0;i<n;i++){
    const before=holy.map(h=>h.grp.rotation.y);move?.(i);api.update(t+=1/30);
    holy.forEach((h,k)=>{fastest=Math.max(fastest,Math.abs(wrap(h.grp.rotation.y-before[k])));});
  }};
  for(const [x,y,z] of [[0,1.6,-60],[170,60,-212],[-170,1.6,-230],[4,40,-380]]){
    camera.position.set(x,y,z);api.update(t+=1/30);
    for(const h of holy)assert(off(h)<1e-6,'Arrival already faced');
  }
  camera.position.set(120,60,-212);api.update(t+=1/30);fastest=0;
  run(420,i=>{const a=Math.PI/2+i/300;camera.position.set(120*Math.sin(a),60,-212+120*Math.cos(a));for(const h of holy)if(i>60)assert(off(h)<.35);});
  run(150);for(const h of holy)assert(off(h)<.002,'Comes to rest facing the visitor');
  const rest=holy.map(h=>h.grp.rotation.y);run(60);holy.forEach((h,i)=>assert(Math.abs(h.grp.rotation.y-rest[i])<1e-4));
  const follow=fastest;camera.position.set(.2,112,-240);api.update(t+=1/30);fastest=0;
  run(240,i=>camera.position.set(.2,112,-240+i*.25));fastest=Math.max(fastest,follow);
  assert(fastest<=1.4/30+1e-6,'Turned too fast '+fastest);
  holy.forEach((h,i)=>{
    assert.deepEqual([h.grp,...h.grp.position.toArray(),...h.grp.scale.toArray()],poses[i]);
    assert.equal(h.grp.rotation.x,0);assert.equal(h.grp.rotation.z,0);
  });
  camera.position.copy(saved);api.update(t+=1/30);
  console.log('Three figures face the visitor, at most',(fastest*30*180/Math.PI).toFixed(0),'degrees a second');
}
module.exports=function checkStatues(a){
  const {holy,scene,plinths404,statueSource404:source,minimap404,player,window:w}=a;
  const api=w.__pureLand.statues404;
  assert.deepEqual(Array.from(api.choices,c=>c.id),['painted']);
  assert.equal(api.selected,'painted');
  assert.equal(holy.length,3);
  assert(!api.golden&&!api.select&&!api.register&&!w.__HOLY);
  assert.equal(scene.children.filter(o=>o.isGroup&&o.name.startsWith('彩塑三聖 · ')).length,3);
  const {points,seats}=source,attrs=points.geometry.attributes;
  const saved=holy.map(h=>({...h})),count=scene.children.length,near=(x,y)=>assert(Math.abs(x-y)<.0001,x+' != '+y);
  const roots=[...plinths404.stands,...seats.meshes];
  assert.equal(plinths404.stands.length,3);assert.equal(seats.meshes.length,6);
  const mounts=roots.map(m=>[m,...m.position.toArray(),...m.scale.toArray(),...m.children]);
  const petals=seats.meshes.map(m=>[m.instanceMatrix.array.slice(),m.instanceColor.array.slice()]);
  const phases=attrs.aPh.array.slice(),positions=attrs.position.array.slice();
  assert.equal(attrs.position.count,39);
  assert(!points.geometry.index,'All 39 fixed lights are used directly');
  // Check physical ownership, not just an index count. The first three
  // are on the ground and each subsequent ring contains twelve lights.
  function lamp(i,x,y,z){
    const j=i,p=attrs.position;
    near(p.getX(j),x);near(p.getY(j),y);near(p.getZ(j),z);
  }
  for(const [i,{x,y,z,H}] of saved.entries()){
    lamp(i,x,1.2,z+.9*H);
    for(let j=0;j<12;j++){
      const angle=j*6.2832/12;
      lamp(3+i*12+j,x+Math.sin(angle)*.55*H,y+.02*H,z+Math.cos(angle)*.55*H);
    }
  }
  painted(a);facing(a);
  assert.equal(scene.children.length,count);
  for(const [i,h] of holy.entries()){
    const old=saved[i];
    for(const k of ['grp','body','halo'])assert(h[k]===old[k]);
    for(const k of ['x','y','z']){near(h.grp.position[k],old[k]);near(h.grp.scale[k],old.H);}
  }
  assert(points.visible&&points.parent===scene);
  assert.deepEqual(attrs.aPh.array,phases);assert.deepEqual(attrs.position.array,positions);
  for(const [i,m] of roots.entries()){
    assert(m.visible&&m.parent===scene);
    const values=[m,...m.position.toArray(),...m.scale.toArray(),...m.children];
    assert.equal(values.length,mounts[i].length);
    assert(values.every((v,j)=>v===mounts[i][j]),'A permanent mount changed');
  }
  for(const [i,m] of seats.meshes.entries()){
    assert.deepEqual(m.instanceMatrix.array,petals[i][0]);assert.deepEqual(m.instanceColor.array,petals[i][1]);
  }
  const {skyBud,skyBod,fade}=w.__pureLand.S6.host;
  for(const m of [skyBud,skyBod]){
    assert(m.geometry.index.count>0&&m.material.uniforms.uFade435===fade,'Sky figure is ready');
  }
  // The chart turns about the visitor. Whatever is ahead is drawn upward,
  // and the lotus of the Buddha stays inside the sheet at every bearing.
  const savedView={x:player.x,z:player.z,yaw:player.yaw},home=a.sanctuarySite404;
  const numbers=id=>w.document.getElementById(id+'404').transform.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number);
  a.start();
  const {side,ahead,behind}=minimap404.EDGE;
  for(const [dx,dz,yaw] of [[0,0,0],[21,-37,-Math.PI/2],[-220,347,Math.PI],[114,-335,1.243],[3,61,5.9],[-400,12,-2.2]]){
    player.x=home.x+dx;player.z=home.z+dz;player.yaw=yaw;minimap404.tick();
    const [angle,x,z]=numbers('chart'),[u,v]=numbers('lotusPin');
    near(x,-player.x);near(z,-player.z);near(angle,yaw*180/Math.PI);
    // Metres to the right of the visitor, and metres ahead.
    const right=-dx*Math.cos(yaw)+dz*Math.sin(yaw),forth=dx*Math.sin(yaw)+dz*Math.cos(yaw);
    const k=Math.min(1,side/Math.abs(right),(forth>0?ahead:behind)/Math.abs(forth));
    near(u,k*right);near(v,-k*forth);
    assert(Math.abs(u)<side+1e-6&&v<behind+1e-6&&v>-ahead-1e-6);
  }
  Object.assign(player,savedView);minimap404.tick();
  console.log('Painted triad, mounts, 36 + 3 lights and minimap passed');
};
