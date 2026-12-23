// Every stop belongs to one main sight, and every tour reaches its stops.
'use strict';
const assert=require('node:assert/strict');
module.exports=function(world){
  const {roam,visits402,closeups403,player,keys,tour404:tour,gatherSights404:gather,sights404:lists,areas404:areas,rest404:rest,tourPaths404:paths,ceremony404,LOW,tick}=world;
  const all=[...roam.stops,...closeups403,...visits402.destinations],known=new Set(all.map(d=>d.key));
  assert.equal(roam.directory.map(d=>d.key).sort().join(),[...known].sort().join());
  const sights=gather(roam.directory),listed=lists.flatMap(s=>s.stops);
  assert.equal(new Set(listed).size,listed.length,'A stop is listed twice');
  assert.equal(listed.filter(k=>!known.has(k)).join(),'','A list names a stop that is gone');
  assert.equal(sights.reduce((n,s)=>n+s.stops.length,0),all.length);
  const loose=sights.filter(s=>s.area==='more').map(s=>s.key);
  if(loose.length)console.warn('Stops without a main sight, shown on their own:',loose.join(' '));
  const area=new Set(areas.map(([k])=>k));
  for(const s of sights)assert(area.has(s.area)&&s.name&&s.desc.length<=10,s.key+' needs an area and a short line');
  for(const k of Object.keys(rest))assert(known.has(k),'Unknown stop in rest404: '+k);
  // A checked flight joins two neighbours. After a change of order it would
  // never play. Run tour-paths.cjs again.
  const pairs=new Set(sights.flatMap(s=>s.stops.slice(1).map((d,i)=>s.stops[i].key+'>'+d.key)));
  assert.equal(Object.keys(paths).filter(k=>!pairs.has(k)).join(),'','Flights between stops that are not neighbours');
  assert.equal(gather([...roam.directory,{key:'new404',name:'新景',desc:'',sight:'tree'}]).find(s=>s.key==='tree').stops.at(-1).key,'new404');
  assert.equal(gather([...roam.directory,{key:'new404',name:'新景',desc:''}]).at(-1).key,'new404');
  let flown=0,cut=0,longest=0;
  // The queued dissolve is a microtask. Play whole tours in an async run.
  return (async()=>{
    world.start?.();
    const run=async n=>{for(let i=0;i<n;i++){tick();await null;}};
    visits402.travel(roam.stops[0]);await run(2);
    for(const s of sights){
      if(s.stops.length<2||LOW&&!['triad','walkers','gallery'].includes(s.key))continue;
      tour.begin(s);
      for(const [i,d] of s.stops.entries()){
        let n=0,last=null;const from=tour.state.phase;
        if(from==='move')flown++;else if(i)cut++;
        while(tour.state.phase!=='rest'){
          assert(n++<400,'Stuck before '+d.key);await run(1);
          const p=[player.x,player.y,player.z];assert(p.every(Number.isFinite));
          if(last&&tour.state.phase==='move')longest=Math.max(longest,Math.hypot(...p.map((v,j)=>v-last[j])));
          last=p;
        }
        assert.equal(tour.state.key,d.key);
        if(d.angle==null){
          assert(Math.hypot(player.x-d.x,player.z-d.z)<.03,d.key);
          assert(Math.abs(Math.sin((player.yaw-d.yaw)/2))<.01&&Math.abs(player.pitch-d.pitch)<.01,d.key);
        }
        await run(3);tour.go(i+1);
      }
      assert(!tour.active,'The tour of '+s.key+' does not end');
    }
    // Stop inside a flight. The visitor stays there and can move at once.
    tour.begin(sights.find(s=>s.key==='triad'));await run(3);tour.go(1);await run(40);
    assert.equal(tour.state.phase,'move');
    const at=[player.x,player.y,player.z];tour.leave();
    assert.deepEqual([player.x,player.y,player.z],at);assert(player.flying);
    keys.add('KeyW');await run(12);keys.clear();
    assert(Math.hypot(player.x-at[0],player.z-at[2])>.5);
    tour.begin(sights.find(s=>s.key==='homage'));assert(!tour.active&&ceremony404.active);
    visits402.travel(roam.stops[0]);assert(!ceremony404.active);await run(2);
    console.log(all.length,'stops in',sights.length,'sights.',flown,'flights,',cut,'dissolves, longest step',longest.toFixed(2),'m');
  })();
};
