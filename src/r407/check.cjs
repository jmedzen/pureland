// node src/r407/check.cjs   Exercise all nine planted pools, without a GPU.
'use strict';
const assert=require('node:assert/strict');
const simulate=require('../r404/simulation.cjs');
function check(a){
  const {window:win,visits402:guide,ponds402:ponds,lilies404:lilies,camera,roam}=a;
  const world=win.__pureLand,light=world.lotusLight407;
  const {state:s,stop}=light,original=world.statues404.golden.find(q=>q.key==='buddha').body;
  const other=original.material,geo=original.geometry;
  const now=()=>world.view404().now;
  const near=(x,y)=>assert(Math.abs(x-y)<.00001,x+' != '+y);
  function travel(d){
    guide.travel(d);a.tick();camera.updateMatrixWorld();
    return now();
  }
  const colours=new Set(),seen=[];
  a.start();
  assert.equal(a.assembly404.groups.length,6);
  assert.equal(a.assembly404.supports[0].at.length,a.LOW?42:54);
  assert(!('treeLotus' in a.TEXT));
  assert(!a.scene.getObjectByName('樹下三蓮與聽眾 · 金色蓮房'));
  assert(stop.bloom&&roam.stops.includes(stop)&&a.TEXT[stop.sel]);
  const t=travel(stop);
  light.update(t+1.62);
  assert(s.site===stop.bloom&&s.lit>.6&&!s.formed&&!s.returned);
  assert(!light.model.body.visible&&light.model.root.visible);
  assert(a.pickPassage()[0]==='lotus407');
  light.update(t+4.15);assert(s.formed>.24&&s.formed<.83&&!s.returned);
  light.update(t+8.4);
  const model=light.model;
  assert(s.formed===1&&s.returned===1&&model.body.visible);
  assert(model.body.geometry===model.depth.geometry);
  // R435. The visitor's own Amitabha appears once he is enthroned; the golden
  // set keeps its own sculpture. Identity only: a diff of a mesh fills memory.
  const own=world.statues404.selected==='painted'?a.holy.find(q=>q.key==='buddha').body.geometry:geo;
  assert(model.body.geometry.attributes.position===own.attributes.position,'The enthroned Buddha appears in the flower');
  assert(model.body.material!==other);
  assert.equal(s.site,roam.touch.query()?.site);
  assert(lilies.sites.some(f=>f!==s.site&&f.lake===0&&f.gold407>0));
  light.focus(s.site);light.update(t+35);
  assert(s.held&&s.formed===1);
  light.focus(null);light.update(t+41);
  assert(s.lit>0&&s.lit<1);
  light.update(t+45);assert(!s.site&&!model.root.visible);
  // Leaving the authored cup for another releases the original pivot.
  const replay=travel(stop);
  light.update(replay+9);
  const otherCup=lilies.sites.find(f=>f!==stop.bloom&&!f.birth&&f.lake===0&&
    Math.hypot(f.x-stop.bloom.x,f.z-stop.bloom.z)<9);
  assert.equal(roam.review.stop,stop);
  light.request(otherCup,replay+9);
  assert(!roam.review.stop&&!roam.review.active);
  light.update(replay+9.32);assert(s.site===stop.bloom&&s.lit>0&&s.lit<1);
  light.update(replay+10);assert(s.site===otherCup&&s.mode==='touch');
  const main=ponds[0],bank=(p,x)=>({x:p.x+x,z:p.z+39,yaw:0,pitch:-.09,sel:'lotus',name:'池岸',desc:'四望'});
  // Keep the principal face clear even looking diagonally into the pond.
  if(!a.LOW){
    const start=travel(bank(main,0));light.update(start+2.23);
    assert(s.site&&Math.abs(s.site.x)>s.site.r+3.1,'Unobstructed central vista');
  }
  for(const [i,p] of ponds.entries()){
    const bed=lilies.sites.filter(f=>f.lake===i);
    assert.equal(bed.length,152);
    const q=bed.find(f=>!f.birth&&Math.abs(f.x-p.x)>9&&Math.abs(f.x-p.x)<26&&f.z-p.z>32);
    const start=travel(bank(p,q.x-p.x));
    assert.equal(s.site,null);
    light.update(start+2.22);
    assert.equal(s.site?.lake,i,'Natural reveal in pond '+i);
    assert.equal(s.mode,'natural');
    light.update(start+10.84);
    assert(s.formed===1&&s.returned===1);
    const f=s.site;
    seen.push(f.tone);
    const towardX=a.THRONE.x-camera.position.x,towardZ=a.THRONE.z-camera.position.z;
    const clearance=Math.abs((f.x-camera.position.x)*towardZ-(f.z-camera.position.z)*towardX)/Math.hypot(towardX,towardZ);
    const along=((f.x-camera.position.x)*towardX+(f.z-camera.position.z)*towardZ)/(towardX**2+towardZ**2);
    if(along>0){
      const chin=camera.position.y+along*(a.holy[0].y+.68*a.holy[0].H-camera.position.y);
      const crown=model.root.position.y+1.29*model.root.scale.y;
      assert(clearance>=model.root.scale.y*.826+along*a.holy[0].H*.109||chin>crown,'Automatic light covers central Buddha');
    }
    near(model.root.position.x,f.x);near(model.root.position.z,f.z);
    assert(s.scale>=.744&&s.scale<=1);
    near(model.root.scale.y,1.183*f.r*s.scale);
    // A manual activation changes direction only on the next flower.
    const old=s.yaw,otherFlower=bed.find(v=>v.tone!==f.tone&&!v.birth&&Math.hypot(v.x-f.x,v.z-f.z)<9);
    light.request(otherFlower,start+11);light.update(start+11.32);
    assert.equal(s.site,f);near(s.yaw,old);
    light.update(start+11.85);
    assert.equal(s.site,otherFlower);assert.equal(s.mode,'touch');
    for(let k=0;k<4;k++){
      const group=bed.filter(f=>f.tone===k);assert.equal(group.length,38);
      const v=group.find(v=>!v.birth&&Math.hypot(v.x-camera.position.x,v.z-camera.position.z)<18);
      assert(v);
      light.arrive(null,start);light.request(v,start);light.update(start+8.3);
      assert.strictEqual(s.site,v);assert(s.returned===1);
      colours.add(model.body.material.uniforms.uHue407.value.getHexString());
      assert.equal(v.echo,0,'Conflicting current on flower');
      assert(lilies.sites.every(g=>g.lake===i||g.gold407===0),'Light leaked to another pond');
    }
  }
  assert.equal(colours.size,4);
  assert(original.material===other);assert(original.geometry===geo);
  const far=travel(roam.stops.find(d=>d.key==='panorama'));
  light.update(far+24);
  assert(!s.site&&!model.root.visible&&model.body.parent===model.root);
  assert.equal(lilies.sites.filter(f=>f.gold407).length,0);
  console.log(a.LOW?'Compact':'Full','natural',seen.join(''),'four colours × nine pools, material and visibility passed');
}
(async()=>{for(const low of [false,true])check(await simulate(low));})()
  .catch(e=>{console.error(e);process.exitCode=1;});
