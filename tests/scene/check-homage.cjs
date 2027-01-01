// Follow a complete offering in the installed scene, using the actual scene
// clock, controls, view matrices, flower instances and moving figures.
'use strict';
const assert=require('node:assert/strict');
const {survey}=require('./check-flight-spacing.cjs');
const {min,max,abs,hypot,sin,cos}=Math;
const close=(a,b,e=.0001)=>assert(abs(a-b)<e,a+' != '+b);
module.exports=function checkHomage(w){
  const {THREE:T,camera:cam,ceremony404:c,flight404:flight,roam,visits402,window:win}=w;
  const {actors,state,gifts}=c,el=id=>win.document.getElementById(id+'404');
  const now=()=>win.__pureLand.view404().now;
  const step=code=>{
    const e={code,target:win.document.body,preventDefault(){},stopImmediatePropagation(){this.stop=true;}};
    for(const fn of win.testKeys){fn(e);if(e.stop)break;}
  };
  const go=key=>{visits402.travel(roam.stops.find(d=>d.key===key));w.tick();};
  const stage=k=>assert.equal(state.stage,k);
  const clean=()=>{
    assert(!c.active&&!roam.review.tracking&&el('homage').hidden&&!gifts.mesh?.visible);
    assert(flight.travellers.every(a=>a.vow===0));
    assert(flight.tiers[1].m.material.uniforms.uVow404.value.every(v=>v.lengthSq()===0));
  };
  w.start();
  go('pilgrim');assert(roam.review.tracking);
  go('homage');stage('invite');assert(!roam.review.tracking&&!el('homage').hidden);
  step('KeyE');w.tick();stage('approach');
  const t0=now(),position=cam.position.clone();
  step('Space');w.tick();w.tick();assert(c.paused);close(now(),t0);close(cam.position.distanceTo(position),0);
  el('rest').click();w.tick();assert(!c.paused&&now()>t0);
  step('ArrowRight');w.tick();stage('offer');
  step('Digit1');stage('giving');assert.equal(state.chosen,2);
  el('skipVow').click();w.tick();stage('offer');assert.equal(gifts.mesh.count,1);
  assert(actors[2].done&&actors[2].button.disabled);
  step('Digit1');stage('offer');assert.equal(state.offered,1);
  actors[1].button.click();w.tick();stage('giving');assert.equal(state.chosen,1);
  step('Escape');w.tick();clean();

  go('homage');stage('invite');
  const space=survey(w),point=new T.Vector3(),forward=new T.Vector3(),matrix=new T.Matrix4(),ball=new T.Sphere();
  const pose=flight.tiers[1].m.material.uniforms.uVow404.value;
  const h=actors.map(a=>a.seat);
  assert.deepEqual(Array.from(h,d=>d.key),['buddha','guanyin','shizhi']);
  const stages=[],verses=new Set(),seen=new Set(),released=new Set();
  let people=Infinity,lens=Infinity,bloom=Infinity,peak=0,wind=0,n=0,open=0;
  // Reject a falling flower in front of an eye, within its cone. Read the
  // matrices sent to WebGL, after both the wind and the ground collision.
  function clearView(x,y,z,r){
    point.set(x,y,z).sub(cam.position);
    const d=point.length();if(d<=r||d>max(64,r*62))return;
    point.multiplyScalar(1/d);
    if(point.dot(cam.getWorldDirection(forward))<.05)return;
    for(const m of win.__flowers.children){
      const a=m.instanceMatrix.array;
      for(let i=0;i<m.count*16;i+=16){
        const x=a[i+12]-cam.position.x,y=a[i+13]-cam.position.y,z=a[i+14]-cam.position.z;
        const along=point.x*x+point.y*y+point.z*z;
        if(along<=0||along>=d)continue;
        const radius=hypot(a[i],a[i+1],a[i+2]);
        assert(x*x+y*y+z*z-along*along>(.96*radius+r*along/d)**2,'Rain in front of '+state.stage);
        open++;
      }
    }
  }
  function verify(){
    const {stage:k,chosen,age}=state;
    if(k!==stages.at(-1))stages.push(k);
    verses.add(el('chapter').textContent);
    assert.equal(el('dedicate').hidden,k!=='offer');
    assert(cam.projectionMatrix.elements.every(Number.isFinite));
    assert(cam.position.y>0&&cam.position.y<256);
    lens=min(lens,space.clearance(cam.position.x,cam.position.y,cam.position.z,.16));
    for(const tr of flight.travellers)if(!tr.vow&&tr.s>.02)
      assert(cam.position.distanceTo(tr.p)>1.48*tr.s,'A visitor crossed the lens');
    const images=n%10===0;
    for(const d of h){
      if(k==='offer'){
        point.set(d.x,d.y+d.H*.44,d.z).project(cam);
        assert(abs(point.x)<.91&&abs(point.y)<.68,'Unreachable recipient '+d.key);
      }
      const face=d.face||{y:.781,z:.043,r:.157};
      const turn=d.grp.rotation.y,out=face.z*d.H;
      if(images)clearView(d.x+Math.sin(turn)*out,d.y+face.y*d.H,d.z+Math.cos(turn)*out,.93*face.r*d.H);
    }
    let count=0;
    for(const [i,a] of actors.entries()){
      const {tr,flower}=a,{p,s}=tr;
      assert.equal(tr.vow,i+1);
      if(k==='complete')continue;
      if(images)clearView(p.x+.074*s*sin(tr.a),p.y+.768*s,p.z+.074*s*cos(tr.a),.15*s);
      people=min(people,space.seat(p,s,tr.a));
      for(const b of flight.travellers){
        if(b===tr||b.s<.02)continue;
        assert(p.distanceTo(b.p)>1.44*(s+b.s),'Visitor crossed an offering');
      }
      if(k==='giving'&&chosen===i){
        seen.add(i);
        if(age<2.84){
          assert(a.rise<0);gifts.palm(tr,a.bow,a.lift,point);close(point.distanceTo(flower),0);
        }else{
          if(!released.has(i)){
            gifts.palm(tr,1,1,point);close(point.distanceTo(a.origin),0);released.add(i);
          }
          if(age>3.12){
            point.copy(flower);point.y+=a.flowerScale*.0365;point.project(cam);
            assert(abs(point.x)<.93&&abs(point.y)<.86,'Offering out of frame '+[i,age,point.x,point.y]);
          }
          if(images)clearView(flower.x,flower.y+.0365*a.flowerScale,flower.z,.093*a.flowerScale);
        }
      }
      if(a.rise<0){assert.equal(pose[i].z,0);continue;}
      assert.equal(pose[i].z,1);
      gifts.mesh.getMatrixAt(count++,matrix);
      assert(matrix.elements.every(Number.isFinite));
      close(point.setFromMatrixPosition(matrix).distanceTo(flower),0);
      ball.copy(gifts.mesh.geometry.boundingSphere).applyMatrix4(matrix);
      const {x,y,z}=ball.center;
      bloom=min(bloom,space.clearance(x,y,z,ball.radius));
      if(a.done){
        const d=flower.distanceTo(point.set(a.seat.x,a.seat.y,a.seat.z));
        assert(d>a.seat.H*.62&&d<a.seat.H*.93);
      }
    }
    assert.equal(gifts.mesh.count,count);
    if(k==='blessing'){
      peak=max(peak,w.flowerfall404.state().local);
      wind=max(wind,c.wind);
    }
  }
  const delta=w.clock.getDelta;
  try{
    w.clock.getDelta=()=>.1;
    verify();el('follow').click();
    while(state.stage!=='complete'&&n<900){n++;w.tick();verify();}
  }finally{w.clock.getDelta=delta;}
  stage('complete');
  assert.deepEqual(stages,['invite','approach','offer','giving','offer','giving','offer','giving',
    'breath','blessing','farewell','return','complete']);
  assert.equal(verses.size,6);assert.equal(seen.size,3);assert.equal(released.size,3);
  assert(people>.5&&lens>.5&&bloom>.1,'Clearances '+[people,lens,bloom]);
  assert(peak>0&&wind>.99&&open>0);
  assert(!gifts.mesh.visible&&state.offered===3&&el('rest').hidden);
  el('repeat').click();w.tick();stage('invite');assert(!state.auto&&!state.offered);
  el('exitVow').click();w.tick();clean();
  const throne=roam.stops.find(d=>d.key==='thrones');
  close(w.player.x,throne.x);close(w.player.z,throne.z);
  // Back at the pond, the same rain must leave the real aim ray open.
  // Include flowers settling on the water, where their rendered height
  // differs from the unbounded descent of a petal through the air.
  const jewel=w.RUYI.jewel.centers[0];
  visits402.travel(visits402.destinations[0]);w.tick();
  for(let i=0;i<36;i++){
    w.flowerfall404.update(now()+i*.33,0);
    clearView(jewel.x,jewel.y,jewel.z,2.42);
  }
  const l=w.lilies404.sites.find(f=>f.lake===0&&f.z>12&&abs(f.x)<18);
  visits402.travel({name:'蓮華',sel:'rain',x:l.x,z:l.z+7.6,y:1.4,yaw:0,pitch:Math.atan2(l.at[1]-3,7.6)});
  w.tick();assert.equal(roam.touch.query()?.type,'lotus');
  for(let i=0;i<36;i++){
    w.flowerfall404.update(now()+i*.33,0);
    clearView(l.x,l.at[1]+.29*l.r,l.z,.94*l.r);
  }
  go('thrones');
  console.log(w.LOW?'touch':'desktop',n,'frames, six chapters, three offerings,',
    peak,'local flowers. Clearances (m) bearers, camera, gifts',people.toFixed(2),lens.toFixed(2),bloom.toFixed(2));
};
if(require.main===module)(async()=>{
  for(const compact of [false,true])module.exports(await require('./simulation.cjs')(compact));
})().catch(e=>{console.error(e);process.exitCode=1;});
