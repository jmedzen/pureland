// node tests/browser/test-portraits.cjs [draft.html]. No GPU, npm packages or server needed.
// Test the actual Blob, including transfer/detachment, against a separate
// synchronous copy of the builders used by Blender and the lighting bake.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../index.html'),'utf8');
const inline=html.split('<script>')[1].split('</script>')[0];
function block(name){
  const file='src/'+name+'.js';
  return inline.split('// BEGIN '+file+'\n')[1].split('// END '+file)[0];
}
const make=Function('THREE','LOW','budget404','navigator','document','window','URL','Worker','setTimeout','clearTimeout',
  '"use strict";\n'+block('figures/pilgrims/portraits')+'\nreturn portraits404;');
const source=inline.slice(inline.indexOf('/*! three.js'),inline.indexOf('// BEGIN src/rendering/field.js'));
const models=[
  'rendering/materials/forms','world/trees/arbor',
  'figures/celestials/devakit','figures/celestials/devaface','figures/celestials/devavestments','figures/celestials/devahands',
  'figures/pilgrims/skyface','figures/pilgrims/skyrobe','figures/pilgrims/skyseat','figures/pilgrims/skymodel'
];
const {THREE,pilgrim}=Function('"use strict";\n'+source+models.map(block).join('\n')+'\nreturn {THREE,pilgrim:pilgrimModel404}')();
function harness(test='normal'){
  const q={jobs:[],created:0,closed:0,opened:0,revoked:0},window=new EventTarget(),document=new EventTarget();
  const budget=q.budget={full:test!=='eco'},navigator={hardwareConcurrency:12,connection:{saveData:test==='saveData'}};
  document.hidden=test==='hidden';document.defaultView=test==='noDOM'?null:window;
  document.querySelector=()=>({text:test==='missing'?'':inline});
  window.requestIdleCallback=test==='timer'?null:fn=>{q.idle=fn;};
  const URL={
    createObjectURL(blob){q.created++;q.blob=blob;return 'blob:local';},
    revokeObjectURL(url){assert.equal(url,'blob:local');q.revoked++;}
  };
  class Worker{
    constructor(){if(test==='blocked')throw Error('CSP');q.opened++;q.instance=this;}
    postMessage(k){if(test==='send')throw Error('clone');q.jobs.push(k);}
    terminate(){q.closed++;}
  }
  function wait(fn,delay){if(delay>1000)q.timeout=fn;else q.idle=fn;return delay;}
  q.cache=make(THREE,test==='compact',budget,navigator,document,window,URL,test==='none'?undefined:Worker,wait,()=>{});
  q.pagehide=()=>window.dispatchEvent(new Event('pagehide'));
  q.hide=()=>{document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));};
  q.start=()=>{q.cache.update();q.cache.update();q.idle?.();};
  return q;
}
for(const test of ['compact','eco','noDOM','none','hidden','saveData','missing','blocked','send']){
  const q=harness(test);q.start();q.cache.update();
  assert.deepEqual(q.jobs,[],test);assert.equal(q.opened,q.closed,test);assert.equal(q.revoked,q.created,test);
  assert.equal(q.cache.take('pilgrim',0),undefined);
}
for(const test of ['error','messageerror','malformed','timeout','pagehide','hide','reduce']){
  const q=harness();q.start();assert.deepEqual(q.jobs,['pilgrim0']);
  if(test==='error'||test==='messageerror')q.instance['on'+test](new Event(test));
  else if(test==='malformed')q.instance.onmessage({data:{key:'pilgrim0'}});
  else if(test==='reduce'){q.budget.full=false;q.cache.update();}
  else q[test]();
  assert.equal(q.closed,1,test);assert.equal(q.revoked,1,test);
  q.cache.update();assert.deepEqual(q.jobs,['pilgrim0'],'A dropped job must not replay');
  assert.equal(q.cache.take('pilgrim',0),undefined);
}
const direct=harness('timer');
for(const [k,lod] of [['guanyin',0],['padma',1],['pilgrim',1]])assert.equal(direct.cache.take(k,lod),undefined);
direct.start();assert.deepEqual(direct.jobs,['pilgrim0']);
assert.equal(direct.cache.take('pilgrim',0),undefined);assert.equal(direct.closed,1);
const early=harness();early.cache.take('pilgrim',0);early.start();assert.deepEqual(early.jobs,[]);
(async()=>{
  // Run the worker's own script and compare it with the direct build.
  const q=harness();q.start();
  let packet;const scope={postMessage(d,moved){packet=structuredClone(d,{transfer:moved});}};
  Function('self',await q.blob.text())(scope);scope.onmessage({data:'pilgrim0'});
  q.instance.onmessage({data:packet});
  assert.equal(q.closed,1);assert.equal(q.revoked,1);
  const g=q.cache.take('pilgrim',0),h=pilgrim(THREE,0);
  assert(g,'The finished portrait was not kept');
  assert.deepEqual(Object.keys(g.attributes).sort(),Object.keys(h.attributes).sort());
  for(const [k,a] of [...Object.entries(h.attributes),['index',h.index]]){
    const b=k==='index'?g.index:g.attributes[k];
    assert.equal(b.count,a.count,k);assert(Buffer.from(b.array.buffer,b.array.byteOffset,b.array.byteLength).equals(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength)),k);
  }
  assert.equal(q.cache.take('pilgrim',0),undefined);
  console.log('Portrait worker: fallbacks, cancellation and',h.index.count/3,'identical triangles passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
