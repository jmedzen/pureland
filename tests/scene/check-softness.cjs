// Run directly or after check-water.cjs on the same live scene. Use the
// registered key handlers, the actual collision map and the rendered uniforms.
'use strict';
const assert=require('node:assert/strict');
module.exports=function checkSoftness(a){
  const {player:p,window:w,visits402:v,roam,tick,keys,houses404:h,estates404,lecture404:L}=a;
  const g=a.ground404.yieldGlass,{steps,active}=g,{material}=a.MIRROR.ground;
  const now=()=>w.__pureLand.view404().now;
  const close=(x,y,e=1e-5)=>assert(Math.abs(x-y)<e,x+' != '+y);
  const frames=n=>{for(let i=0;i<n;i++)tick();};
  function down(code,extra={}){
    const ev={code,target:w.document.body,repeat:false,metaKey:false,ctrlKey:false,altKey:false,
      preventDefault(){this.defaultPrevented=true;},stopImmediatePropagation(){this.stop=true;},...extra};
    for(const fn of w.testKeys){fn(ev);if(ev.stop)break;}
  }
  const waterMarks=()=>a.ripples402.value.some(s=>s.z>=0);
  const quiet=()=>{assert.equal(active.value,0);assert(steps.every(s=>s.w===0));};
  function go(x,z,yaw=0){
    v.travel({x,z,yaw,pitch:-1.179,sel:'softness404',name:'試步',desc:''});tick();quiet();
  }
  a.start();
  const stop=roam.stops.find(d=>d.key==='softness');
  assert(stop);assert.equal(stop.sel,'softness404');
  assert.equal(material.uniforms.uFeet404.value,steps);
  assert.equal(material.uniforms.uYield404,active);
  assert.match(material.fragmentShader,/contact404\(p\)/);
  v.travel(stop);frames(5);
  const hit=roam.touch.query(),hand=steps[2],state=roam.touch.state;
  assert.equal(hit?.type,'silken');assert.equal(active.value,1);
  close(hand.w,1.15);close(Math.hypot(hand.x-p.x,hand.y-p.z),.67);
  const before=state.count;
  down('KeyE',{repeat:true});down('KeyE',{ctrlKey:true});
  assert.equal(state.count,before);
  down('KeyE');assert.equal(state.type,'silken');assert.equal(state.count,before+1);
  close(hand.z,now());close(hand.x,hit.center.x);close(hand.y,hit.center.z);close(hand.w,1.21);
  frames(5);w.document.getElementById('act404').click();
  assert.equal(state.count,before+2);close(hand.z,now());assert(!waterMarks());
  // Test the entire openings, even the narrow dry-foot margin at the edge.
  for(const {x,z} of a.ponds402)assert(!g.bare(x,z));
  for(const [x,z,r] of estates404.wells)assert(!g.bare(x,z+r-.08));
  for(const [x,z,r] of estates404.canals)assert(!g.bare(x+r-.08,z));
  for(const [x,,z] of a.realm402.basins)assert(!g.bare(x,z));

  // Remove the ordinary idle bob to measure the separate vertical impulse.
  const pressure=()=>a.camera.position.y-p.y-.015*Math.sin(now()*1.2);
  const first=g.count;
  down('KeyW');let dip=0;
  for(let i=0;i<14;i++){
    tick();close(p.feet,0);close(p.z,stop.z);dip=Math.min(dip,pressure());
  }
  keys.delete('KeyW');assert.equal(g.count,first+2);
  assert(dip<-.005&&dip>-.011);assert(steps[0].x>steps[1].x);
  assert(steps[0].y>p.z&&steps[1].y<p.z&&steps[0].z<steps[1].z);
  for(let i=0;i<2;i++){
    const t=material.uniforms.uStride404.value[i];
    close(t.x,-1);close(t.y,0);assert(steps[i].w>.85&&steps[i].w<1.1);
  }
  frames(36);assert.equal(active.value,0);close(pressure(),0);assert(!waterMarks());

  const count=g.count;
  down('Space');keys.delete('Space');let peak=0;
  for(let i=0;i<30&&g.count===count;i++){
    tick();peak=Math.max(peak,p.feet);
    if(!p.onGround){assert(!g.bare(p.x,p.z));assert.equal(active.value,0);}
  }
  close(peak,2.25,.009);assert(!p.flying&&p.onGround);
  assert.equal(g.count,count+1);close(steps[0].w,1.42);close(steps[0].z,now());
  close(steps[0].x,p.x);close(steps[0].y,p.z);
  tick();assert(pressure()<-.015&&pressure()>-.020);
  frames(13);close(pressure(),0);assert.equal(g.count,count+1);assert(!waterMarks());
  a.setFlying(true);tick();quiet();assert(!g.bare(p.x,p.z));a.setFlying(false);

  // At 20 Hz the leading sole reaches 61 cm from rest in two frames,
  // before the body reaches the step. No transient contact is permitted.
  function approach(x,z,yaw){
    go(x,z,yaw);const n=g.count;
    down('KeyW');
    for(let i=0;i<10;i++){tick();quiet();assert.equal(g.count,n);}
    keys.delete('KeyW');
    assert.notEqual(roam.touch.query()?.type,'silken');down('KeyE');quiet();
  }
  function jumpWithoutGlassContact(){
    const n=g.count;
    frames(6);down('Space');keys.delete('Space');assert(!p.onGround);
    for(let i=0;i<32;i++){tick();quiet();}
    assert(p.onGround);assert.equal(g.count,n);
  }
  const home=h.sites.find(d=>d.kind===0);
  let inside=10,outside=20;
  for(let i=0;i<18;i++){
    const m=(inside+outside)*.5;
    if(h.floor(...home.point(0,m),0)>0)inside=m;else outside=m;
  }
  approach(...home.point(0,outside+.54/home.s),home.a);
  assert(p.feet>.15&&!waterMarks());
  approach(L.site[0]-(2.65+L.steps*L.run)*L.unit-.54,L.site[1],-Math.PI/2);
  assert(p.feet>.2&&!waterMarks());jumpWithoutGlassContact();assert(!waterMarks());
  // A grounded descent off the courtyard deck must not mimic a jump.
  go(a.court.centre.x+14.97,a.court.centre.z,Math.PI/2);
  assert(p.feet>.17);down('KeyW');frames(6);keys.delete('KeyW');
  assert(p.onGround&&p.feet<.05);assert(steps[0].w>.8&&steps[0].w<1.1);
  go(0,35.98,Math.PI);assert.notEqual(roam.touch.query()?.type,'silken');down('KeyE');quiet();
  g.touch(hit.center,now());quiet();jumpWithoutGlassContact();
  approach(0,36.56,0);assert(p.feet<-.15);
  const [cx,cz,r]=estates404.canals[0];
  approach(cx+r+.53,cz,Math.PI/2);assert(p.feet<-.1);
  go(9,21);frames(6);down('KeyE');quiet();
  assert(p.feet<-.3&&waterMarks());assert.equal(state.type,'water');jumpWithoutGlassContact();
  console.log(a.LOW?'touch':'desktop','glass contact, E, left/right steps, landing, flight, stairs and water boundaries passed');
};
if(require.main===module)(async()=>{
  for(const compact of [false,true])module.exports(await require('./simulation.cjs')(compact));
})().catch(e=>{console.error(e);process.exitCode=1;});
