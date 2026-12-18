// node src/r404/test-portraits.cjs [draft.html]. No GPU, npm packages or server needed.
// Test the actual Blob, including transfer/detachment, against a separate
// synchronous copy of the builders used by Blender and the lighting bake.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../index.html'),'utf8');
const inline=html.split('<script>')[1].split('</script>')[0];
function block(name){return inline.split('// BEGIN r404 '+name+'\n')[1].split('// END r404 '+name)[0];}
const make=Function('THREE','LOW','budget404','navigator','document','window','URL','Worker','setTimeout','clearTimeout','lecture404','player',
  '"use strict";\n'+block('portraits')+'\nreturn portraits404;');
const source=inline.slice(inline.indexOf('/*! three.js'),inline.indexOf('// BEGIN r404 field'));
const models=['forms','arbor','devakit','devaface','devavestments','devahands','skyface','skyrobe','skyseat','skymodel',
  'maitreyaface','maitreyacrown','maitreyahands','maitreyarobe','maitreyabody','maitreyamodel',
  'guanyinface','guanyincrown','guanyinbody','guanyinhands','guanyinrobe','guanyinjewels','guanyinmodel'];
const walking=['padmaface','padmacrown','padmarobe','padmahands','padmamodel'];
const {THREE,maitreya,pilgrim,guanyin,padma,padmablue}=Function('"use strict";\n'+source+[...models,...walking].map(block).join('\n')+
  '\nreturn {THREE,maitreya:maitreyaModel404,pilgrim:pilgrimModel404,guanyin:guanyinModel404,padma:padmaModel404,padmablue:padmablueModel404}')();
function harness(test='normal'){
  const q={jobs:[],instances:[],created:0,closed:0,opened:0,revoked:0},window=new EventTarget(),document=new EventTarget();
  const budget=q.budget={full:test!=='eco'},navigator={hardwareConcurrency:test==='smaller'?6:12,connection:{saveData:test==='saveData'}};
  const site=[172,-243],player={x:0,z:0};
  q.west=()=>{player.x=-site[0]+28;player.z=site[1]-42;};
  q.focus=view=>{document.activeElement={dataset:{view}};};
  document.hidden=test==='hidden';document.defaultView=test==='noDOM'?null:window;
  document.querySelector=()=>({text:test==='missing'?'':inline});
  window.requestIdleCallback=test==='timer'?null:fn=>{q.idle=fn;};
  const URL={
    createObjectURL(blob){q.created++;q.blob=blob;return 'blob:local';},
    revokeObjectURL(url){assert.equal(url,'blob:local');q.revoked++;}
  };
  class Worker{
    constructor(){if(test==='blocked')throw Error('CSP');q.opened++;q.instance=this;q.instances.push(this);this.jobs=[];}
    postMessage(k){if(test==='send')throw Error('clone');this.jobs.push(k);q.jobs.push(k);}
    terminate(){q.closed++;}
  }
  function wait(fn,delay){if(delay>1000)q.timeout=fn;else q.idle=fn;return delay;}
  q.cache=make(THREE,test==='compact',budget,navigator,document,window,URL,test==='none'?undefined:Worker,wait,()=>{},{site},player);
  q.pagehide=()=>window.dispatchEvent(new Event('pagehide'));
  q.hide=()=>{document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));};
  q.show=()=>{document.hidden=false;document.dispatchEvent(new Event('visibilitychange'));};
  q.start=()=>{q.cache.update();q.cache.update();q.idle?.();};
  return q;
}
function checkFallbacks(){
  for(const test of ['compact','eco','noDOM','none','hidden','saveData','missing','blocked','send']){
    const q=harness(test);q.cache.warmPadma('padma',1);q.start();q.cache.update();
    q.cache.warmPadma('padmablue',0);
    assert.deepEqual(q.jobs,[],test);assert.equal(q.opened,q.closed,test);
    assert.equal(q.revoked,q.created,test);
    assert.equal(q.cache.take('maitreya',0),undefined);
    assert.equal(q.cache.take('padma',1),undefined);
    assert.equal(q.cache.take('guanyin',0),undefined);
  }
  for(const test of ['error','messageerror','malformed','timeout','pagehide','hide','reduce']){
    const q=harness();q.start();assert.deepEqual(q.jobs,['maitreya1']);
    if(test==='error'||test==='messageerror')q.instance['on'+test](new Event(test));
    else if(test==='malformed')q.instance.onmessage({data:{key:'maitreya1'}});
    else if(test==='reduce'){q.budget.full=false;q.cache.update();}
    else q[test]();
    assert.equal(q.closed,1,test);assert.equal(q.revoked,1,test);
    assert.equal(q.cache.take('maitreya',1),undefined);
  }
  const direct=harness('timer');
  assert.equal(direct.cache.take('pilgrim',0),undefined);
  assert.equal(direct.cache.take('maitreya',0),undefined);
  assert.equal(direct.cache.take('guanyin',0),undefined);
  assert.equal(direct.cache.take('guanyin',1),undefined);
  direct.start();assert.deepEqual(direct.jobs,['maitreya1']);
  assert.equal(direct.cache.take('maitreya',1),undefined);
  assert.equal(direct.closed,1);
  const race=harness();race.start();
  assert.equal(race.cache.take('maitreya',1),undefined);
  race.instance.onmessage({data:{key:'maitreya1'}});
  assert.deepEqual(race.jobs,['maitreya1','maitreya0']);
  assert.equal(race.cache.take('maitreya',1),undefined);
  race.pagehide();assert.equal(race.closed,1);
  const left=harness();left.west();left.start();
  assert.deepEqual(left.jobs,['guanyin1']);
  assert.equal(left.cache.take('guanyin',1),undefined);
  left.instance.onmessage({data:{key:'guanyin1'}});
  assert.deepEqual(left.jobs,['guanyin1','guanyin0']);
  left.pagehide();assert.equal(left.closed,1);
}
// Replay actual worker packets without running five large builders for
// every routing, cancellation and memory-pressure case.
function checkScheduling(packets){
  function run(q,transform=p=>p){
    q.start();
    for(const k of q.jobs){
      assert(q.jobs.length<=5,'Duplicate post');
      q.instance.onmessage({data:transform(packets[k])});
    }
    assert.equal(q.closed,1);assert.equal(q.revoked,1);
    return q.jobs;
  }
  const west=['guanyin1','guanyin0','pilgrim0','maitreya1','maitreya0'];
  const left=harness();left.west();
  assert.deepEqual(run(left),west);
  assert.equal(left.cache.take('guanyin',0,new Uint8Array(16)),undefined,'Wrong light field');
  left.pagehide();assert.equal(left.cache.take('guanyin',1),undefined);
  const jump=harness();
  assert.deepEqual(run(jump,p=>{jump.west();return p;}),['maitreya1','guanyin1','guanyin0','pilgrim0','maitreya0']);
  const direct=harness();direct.west();direct.cache.take('guanyin',0);
  assert.deepEqual(run(direct),west.filter(k=>k!=='guanyin0'));
  const small=harness('smaller');small.focus('westHall');
  assert.deepEqual(run(small),west.slice(0,4));
  assert.equal(small.cache.take('maitreya',0),undefined);
  assert.equal(small.cache.take('guanyin',0).userData.guanyin404.lod,0);
  const free=harness('smaller');free.focus('songFace');
  // Taking a cached geometry returns its whole reservation to the budget.
  assert.deepEqual(run(free,p=>{
    if(p.key==='pilgrim0')assert(free.cache.take('guanyin',0));
    return p;
  }),west);
  const over=harness('smaller');
  // Simulate a larger future attribute with a view into an oversized store.
  run(over,p=>{
    if(p.key!=='guanyin1')return p;
    const a=p.attributes.flex,array=new Float32Array(new ArrayBuffer(13*1024*1024),0,a.array.length);
    return {...p,attributes:{...p.attributes,flex:{...a,array}}};
  });
  assert.equal(over.cache.take('guanyin',1),undefined);
  assert(over.cache.take('maitreya',0));
  const reduced=harness();run(reduced);reduced.budget.full=false;reduced.cache.update();
  assert.equal(reduced.cache.take('guanyin',0),undefined);
}
const walkingJobs=[['padma',2,padma],['padmablue',2,padmablue],['padma',1,padma],['padmablue',1,padmablue],['padma',0,padma],['padmablue',0,padmablue]];
function queueWalkers(q){
  // Two approaches with changing distance. Reserve the 18 m and 8 m tiers
  // before building the 3 m detail, irrespective of duplicate requests.
  for(let frame=0;frame<8;frame++){
    q.cache.warmPadma('padma',2);q.cache.warmPadma('padmablue',2);
    q.cache.warmPadma('padma',1);q.cache.warmPadma('padma',0);
    q.cache.warmPadma('padmablue',1);q.cache.warmPadma('padmablue',0);
  }
}
function checkWalkers(packets){
  const medium='padma2',fine='padmablue0';
  const answer=(worker,key)=>worker.onmessage({data:packets[key]});
  const flush=worker=>{
    for(const key of worker.jobs){
      assert(worker.jobs.length<=6,'Duplicate job');
      answer(worker,key);
    }
  };
  const direct=harness();
  for(const args of [['padma',3],['padmablue',3],['padma',-1],['padma','1'],['pilgrim',1]])direct.cache.warmPadma(...args);
  direct.cache.take('padma',2);direct.cache.take('padmablue',2);
  direct.cache.warmPadma('padma',1);
  assert.equal(direct.cache.take('padma',1),undefined);
  assert.equal(direct.cache.take('padmablue',0),undefined);
  direct.cache.update();
  direct.cache.warmPadma('padma',1);direct.cache.warmPadma('padmablue',0);
  assert.deepEqual(direct.jobs,[],'A builder consumed before update must not be sent');
  direct.cache.warmPadma('padma',0);const old=direct.instance;
  assert.equal(direct.cache.take('padma',0),undefined);
  assert.equal(direct.closed,1);
  direct.cache.warmPadma('padmablue',1);
  old.onerror(new Event('error'));answer(old,'padma0');
  assert.equal(direct.closed,1,'A stale error must not cancel a new worker');
  flush(direct.instance);
  assert.equal(direct.cache.take('padmablue',1,new Uint8Array(8)),undefined,'Reject unrelated light field');
  queueWalkers(direct);
  assert.deepEqual(direct.jobs,['padma0','padmablue1']);
  const ongoing=harness();queueWalkers(ongoing);ongoing.cache.update();
  assert.equal(ongoing.cache.take('padma',2),undefined);
  flush(ongoing.instance);
  assert.equal(ongoing.cache.take('padma',2),undefined);
  assert(ongoing.cache.take('padma',1));assert(ongoing.cache.take('padmablue',2));
  assert(ongoing.cache.take('padma',0));
  assert(ongoing.cache.take('padmablue',1));
  assert(ongoing.cache.take('padmablue',0));
  // Simultaneous, completed, and never-started work must all be cancelled.
  for(const action of ['pagehide','hide','reduce']){
    const q=harness();queueWalkers(q);q.start();assert.equal(q.opened,2);
    answer(q.instances[0],medium);answer(q.instances[1],'maitreya1');
    if(action==='reduce'){q.budget.full=false;q.cache.update();}
    else q[action]();
    for(const w of q.instances)answer(w,w.jobs.at(-1));
    queueWalkers(q);q.idle();q.cache.update();
    assert.equal(q.opened,2);assert.equal(q.closed,2);assert.equal(q.revoked,2);
    assert.equal(q.cache.take('padma',2),undefined);assert.equal(q.cache.take('maitreya',1),undefined);
  }
  // Resuming the visible page, or choosing high again, allows a new
  // request but never replays five speculative jobs or replaces a mesh.
  for(const action of ['hide','reduce']){
    const q=harness();q.start();q.cache.take('padma',0);queueWalkers(q);
    if(action==='hide'){q.hide();q.show();}
    else{q.budget.full=false;q.cache.update();q.budget.full=true;}
    q.cache.warmPadma('padma',0);q.cache.warmPadma('padmablue',1);q.cache.update();
    assert.deepEqual(q.instance.jobs,['padmablue1']);
    flush(q.instance);
    assert.equal(q.opened,3);assert.equal(q.closed,3);
    assert(q.cache.take('padmablue',1));assert(!q.cache.take('padma',0));
  }
  // A bad worker, invalid result or timeout falls back to the page builder
  // without a retry storm or cancelling the other queue.
  for(const action of ['error','messageerror','invalid','malformed','timeout']){
    const q=harness();q.start();const hall=q.instance;queueWalkers(q);
    if(action==='timeout')q.timeout();
    else if(action==='invalid')answer(q.instance,fine);
    else if(action==='malformed')q.instance.onmessage({data:{key:medium}});
    else q.instance['on'+action](new Event(action));
    queueWalkers(q);
    assert.equal(q.opened,2);assert.equal(q.closed,1);assert.equal(q.revoked,1);
    assert.equal(q.cache.take('padma',1),undefined);
    flush(hall);assert.equal(hall.jobs.length,5);
    assert(q.cache.take('maitreya',1));
  }
  // Walking first, a concurrent first visit, and pressure after the initial
  // cache fills are subject to the same backing-store limit on both desktops.
  for(const memory of [92,120])for(const first of ['hall','walk','both']){
    const q=harness(memory===92?'smaller':'normal');
    q.west();q.start();const hall=q.instance;
    if(first==='hall')flush(hall);
    queueWalkers(q);const walk=q.instance;
    if(first==='both'){
      answer(hall,hall.jobs[0]);answer(walk,medium);
      for(let i=1;i<hall.jobs.length;i++)answer(hall,hall.jobs[i]);
      for(let i=1;i<walk.jobs.length;i++)answer(walk,walk.jobs[i]);
    }else flush(walk);
    if(first==='walk')flush(hall);
    const buffers=new Set();
    for(const key of Object.keys(packets)){
      const g=q.cache.take(key.slice(0,-1),+key.slice(-1));
      if(key.startsWith('padma'))assert(g,key+' must survive pressure');
      if(key==='guanyin1')assert(g,'Preserve the first hall on the chosen route');
      if(g)for(const a of [g.index,...Object.values(g.attributes)])buffers.add(a.array.buffer);
    }
    const bytes=[...buffers].reduce((n,b)=>n+b.byteLength,0);
    assert(bytes<=memory*1024*1024,'Both queues must share the backing-store cap');
    queueWalkers(q);
    assert.equal(q.opened,2);assert.equal(q.closed,2);assert.equal(q.revoked,2);
    assert.deepEqual(walk.jobs,walkingJobs.map(([name,lod])=>name+lod));
  }
}
async function checkBytes(walk,packets){
  const q=harness();
  if(walk){queueWalkers(q);q.cache.update();}
  else q.start();
  const src=await q.blob.text();
  assert(!/\/\/ (?:LIGHTFIELD|PILGRIM|MAITREYA|GUANYIN|VOTIVE) 404/.test(src));
  assert(q.blob.size<1200000);
  const expected=walk?[...models.slice(0,3),...walking]:models;
  assert.deepEqual([...src.matchAll(/^\/\/ BEGIN r404 (\w+)$/gm)].map(m=>m[1]),expected);
  for(const name of expected)assert(src.includes(block(name)),name+' must use the installed builder');
  let packet,bytes=0;
  const self={postMessage(message,transfer){
    const unique=new Set(transfer);
    for(const a of [message.index,...Object.values(message.attributes)])assert(unique.has(a.array.buffer));
    bytes+=transfer.reduce((n,b)=>n+b.byteLength,0);
    packet=structuredClone(message,{transfer});
    for(const b of transfer)assert.equal(b.byteLength,0,'Transferred buffer must detach');
  }};
  Function('self',src)(self);
  const jobs=walk?walkingJobs:[['maitreya',1,maitreya],['maitreya',0,maitreya],['pilgrim',0,pilgrim],['guanyin',1,guanyin],['guanyin',0,guanyin]];
  for(const [i,[name,lod]] of jobs.entries()){
    const key=name+lod;
    assert.equal(q.jobs[i],key);self.onmessage({data:key});assert.equal(packet.key,key);
    packets[key]=packet;
    q.instance.onmessage({data:packet});
  }
  assert(bytes<=(walk?56:120)*1024*1024);
  if(!walk)checkScheduling(packets);
  for(const [name,lod,model] of jobs){
    const key=name+lod,packet=packets[key],ref=model(THREE,lod);
    const g=q.cache.take(name,lod,{length:ref.attributes.position.count*4});
    assert(g?.isBufferGeometry);assert.equal(q.cache.take(name,lod),undefined);
    for(const prop of ['boundingBox','boundingSphere','groups','drawRange','userData'])assert.deepEqual(g[prop],ref[prop],key+' '+prop);
    assert.deepEqual(Object.keys(g.attributes),Object.keys(ref.attributes));
    for(const [k,b] of Object.entries({index:ref.index,...ref.attributes})){
      const a=k==='index'?g.index:g.attributes[k];
      assert.equal(a.array,(k==='index'?packet.index:packet.attributes[k]).array,'Three must retain original view');
      for(const prop of ['itemSize','normalized','count','usage','gpuType','name','version'])assert.equal(a[prop],b[prop],k+' '+prop);
      assert.equal(a.array.constructor,b.array.constructor);
      const raw=v=>Buffer.from(v.buffer,v.byteOffset,v.byteLength);
      assert.equal(Buffer.compare(raw(a.array),raw(b.array)),0,key+' '+k);
    }
    console.log(key,g.attributes.position.count,'vertices,',g.index.count/3,'triangles');
  }
  assert.equal(q.opened,1);assert.equal(q.closed,1);assert.equal(q.revoked,1);
  console.log(q.blob.size,'script bytes,',bytes,'mesh bytes transferred, all buffers identical');
}
checkFallbacks();
async function run(){
  const packets={};
  await checkBytes(false,packets);
  await checkBytes(true,packets);
  checkWalkers(packets);
  console.log('Five desktop jobs and six on-demand walking tiers verified');
}
run().catch(e=>{console.error(e.stack.slice(0,1300));process.exitCode=1;});
