// Exercise one uninterrupted reading and direct re-entry from the other
// side. Check the five bearings against the actual trees and rendered flowers.
'use strict';
const assert=require('node:assert/strict');
module.exports=function checkHallWind(a){
  const {hallWind404:w,window:win,roam,visits402,clock,camera,flowerfall404:f}=a;
  const {state,sites}=w,wind=a.daylight403.crown.uniforms.uHallWind404.value;
  const {hypot,cos,sin,abs}=Math;
  const trees=a.realm402.treeSets.flat();
  for(const s of sites){
    assert.equal(new Set(s.voices.map(v=>v.x+','+v.z)).size,4);
    for(const p of s.voices){
      assert(trees.some(([x,,z])=>x===p.x&&z===p.z));
      const d=hypot(p.x-s.x,p.z-s.z);
      assert(d>5&&d<111);
      assert(abs(sin(p.angle)-(p.x-s.x)/d)<1e-6);
      assert(abs(cos(p.angle)-(p.z-s.z)/d)<1e-6);
    }
  }
  const go=d=>{
    visits402.travel(typeof d==='string'?roam.stops.find(x=>x.key===d):d);
    a.tick();
    return roam.touch.query();
  };
  const stand=s=>({x:s.x+s.fx*17.1,z:s.z+s.fz*17.1,yaw:Math.atan2(s.fx,s.fz),
    floor:s.hall?a.lecture404.platform:0,pitch:s.hall?.211:.138,
    name:'靜聽',desc:'',sel:s.hall?'netHall':'assembly'});
  // The exact same exclusion cone must apply to all six LOD meshes.
  function clearView(s){
    const eye=camera.position,x=s.x-eye.x,y=(s.hall?9.97:4.37)-eye.y,z=s.z-eye.z;
    const d=hypot(x,y,z);
    for(const m of win.__flowers.children){
      const a=m.instanceMatrix.array;
      for(let i=0;i<m.count*16;i+=16){
        const X=a[i+12]-eye.x,Y=a[i+13]-eye.y,Z=a[i+14]-eye.z;
        const t=(X*x+Y*y+Z*z)/d;
        if(t<=0||t>d)continue;
        const r=hypot(a[i],a[i+1],a[i+2]);
        assert(X*X+Y*Y+Z*Z-t*t>(r+(s.hall?1.64:.84)*t/d)**2,'flower obscures face');
      }
    }
  }
  let peak=0;
  const delta=clock.getDelta;
  try{
    a.start();clock.getDelta=()=>.1;
    go('tree');
    assert.equal(go('sanctum')?.type,'listening');
    const count=state.count;
    for(let i=0;i<12;i++)a.tick();
    assert.equal(state.count,count+1);assert(!state.manual);
    assert.equal(state.site,sites[1]);assert.equal(w.passage()[0],'gather404');
    const stages=new Set(),keys=new Set(),tones=[];
    for(let i=0;i<258;i++){
      const old=state.tones;
      a.tick();
      if(!state.site)continue;
      stages.add(state.stage);keys.add(a.pickPassage()[0]);
      if(state.tones>old){
        const v=state.site.voices[old%4];
        assert.equal(state.tones,old+1);tones.push(v);
        assert(wind.z*sin(v.angle)+wind.w*cos(v.angle)>.79);
      }
      if(i%5===0)clearView(state.site);
      peak=Math.max(peak,f.state().lecture);
    }
    assert.deepEqual([...stages],['teaching','wind','offering']);
    assert.deepEqual([...keys],['gather404','fourWinds404','offeringRain404']);
    assert.equal(tones.length,5);assert.equal(tones[0],tones[4]);
    assert(peak>12);assert.equal(f.state().lecture,0);assert.equal(wind.lengthSq(),0);
    assert.equal(state.count,count+1,'automatic retrigger while standing');
    const listener=go('listen');
    assert.equal(listener?.type,'listening');assert(listener.site.group);
    for(let i=0;i<13;i++)a.tick();
    assert.equal(state.site,listener.site);assert(!state.manual);
    assert.equal(a.pickPassage()[0],'assembly');
    assert.equal(listener.site.group.speaker,'guanyin');
    for(const key of ['wenshu','puxian']){
      const hit=go(key);
      assert.equal(hit?.type,'listening');
      assert.equal(hit.site.group.speaker,key);
      const [near,far]=a.assembly404.meshes.meshOf[key].levels;
      assert.equal(near.count,1);assert.equal(far.count,1);
      assert(abs(near.instanceMatrix.array[12]-hit.site.x)<.001);
      assert(abs(near.instanceMatrix.array[14]-hit.site.z)<.001);
    }
    go('tree');
    for(const s of sites){
      const hit=go(stand(s));
      assert.equal(hit?.site,s);assert.equal(hit.type,'listening');
      assert(roam.touch.perform(hit));assert(state.manual);
      assert(!roam.touch.perform(hit),'double click restarted the cycle');
      a.tick();assert.equal(state.site,s);
      if(s===sites[0]||s===sites[2]){
        const now=win.__pureLand.view404().now+12;
        w.update(now,.1);f.update(now,0);
        assert(f.state().lecture>7);clearView(s);
      }
      go('tree');assert(!state.site);assert.equal(f.state().lecture,0);
    }
    assert.equal(go('spring')?.type,'ruyi');
    assert.notEqual(go('maitreyaFace')?.type,'listening');
    assert.notEqual(go('songFace')?.type,'listening');
  }finally{clock.getDelta=delta;go('tree');}
  console.log(a.LOW?'touch':'desktop','hall wind,',sites.length,'sites, 4 quarters, 5 tones,',peak,'visible flowers');
};
if(require.main===module)(async()=>{
  for(const low of [false,true])module.exports(await require('./simulation.cjs')(low));
})().catch(e=>{console.error(e);process.exitCode=1;});
