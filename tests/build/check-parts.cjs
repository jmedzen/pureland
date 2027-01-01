// node tests/build/check-parts.cjs — what the public page does when a part of the world fails to arrive.
// Runs the page's own loader with a stand-in for the browser and a clock of its own. No packages needed.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const docs=path.join(__dirname,'../../docs'),page=fs.readFileSync(path.join(docs,'index.html'),'utf8');
const tags=[...page.matchAll(/<script async src="data\/([^"]+)" onload="([^"]+)" onerror="([^"]+)"><\/script>/g)];
const loader=page.match(/<script>\n(\/\/ The parts of the world[\s\S]*?)<\/script>/)[1];
assert.equal(tags.length,21,'Early parts');
assert.equal(page.split('await window.__ready496;').length,2,'The world must wait for its parts');
assert(page.indexOf('await window.__ready496;')<page.indexOf('__early496("scene1")'));
const early=tags.map(t=>t[1].split('.')[0]),file=n=>tags[early.indexOf(n)]?.[1]??fs.readdirSync(path.join(docs,'data')).find(f=>f.startsWith(n+'.'));
for(const n of [2,3,4,5,6,7,8,9,17,18,19])
  assert(!file('scene'+n),'Retired statue or selection thumbnail was shipped');
for(const key of ['buddha','guanyin','shizhi','wenshu','puxian']){
  assert(early.includes(key)&&early.includes(key+'-1024'));
  for(const side of [2048,4096])assert(file(key+'-'+side)&&!early.includes(key+'-'+side));
}

// serve(file, how often it was asked for before) answers 'ok', 'fail', 'empty' or 'hang'.
async function visit(serve){
  let now=0,seq=0;const jobs=[],asked={},urls=[],on={};
  const node=()=>({hidden:true,textContent:'',click:null,querySelector(){return this.button??=node();},addEventListener(k,f){this[k]=f;}});
  const els={loadingStep404:node(),missing496:node()},state={reloads:0};
  const later=(f,ms)=>{const id=++seq;jobs.push({at:now+ms,id,f});return id;};
  const get=(src,good,bad)=>{
    const f=src.split('/').pop().split('?')[0],n=asked[f]=(asked[f]??-1)+1,how=serve(f.split('.')[0],n);urls.push(src);
    if(how==='hang')return;
    later(()=>{if(how==='fail')return bad();if(how==='ok')vm.runInContext(fs.readFileSync(path.join(docs,'data',f),'utf8'),box);good();},40+f.length);
  };
  const box=vm.createContext({URL,Promise,Error,Math,Set,Object,setTimeout:later,clearTimeout:id=>{const i=jobs.findIndex(j=>j.id===id);if(i>=0)jobs.splice(i,1);},
    addEventListener:(k,f)=>{on[k]=f;},location:{reload(){state.reloads++;}},
    document:{baseURI:'https://example.test/pureland/',getElementById:id=>els[id],createElement:()=>({remove(){}}),head:{appendChild(s){get(s.src,s.onload,s.onerror);}}}});
  box.window=box;vm.runInContext(loader,box);
  let ready=false;box.__ready496.then(()=>{ready=true;});
  for(const [,f,good,bad] of tags)get('data/'+f,()=>vm.runInContext(good,box),()=>vm.runInContext(bad,box));
  const run=async ms=>{const end=now+ms;for(;;){for(let i=0;i<8;i++)await null;jobs.sort((a,b)=>a.at-b.at||a.id-b.id);if(!jobs.length||jobs[0].at>end)break;const j=jobs.shift();now=j.at;j.f();}now=end;};
  return {run,asked,urls,on,state,box,step:els.loadingStep404,notice:els.missing496,get ready(){return ready;}};
}
const whole=v=>{for(const n of early)assert(v.box.__early496(n).length>1000,n);};

(async()=>{
  { const v=await visit(()=>'ok');await v.run(1000);
    assert(v.ready&&v.notice.hidden);assert.equal(v.step.textContent,'正在下載場景資料 100%');whole(v);
    assert.throws(()=>v.box.__early496('scene1'),/未到齊/);assert.equal(v.urls.length,early.length); }
  { // scene11 fails, then succeeds.
    const v=await visit((n,k)=>n==='scene11'&&k<2?'fail':'ok');
    await v.run(500);assert(!v.ready,'The world must not start with a part missing');assert(v.notice.hidden);
    await v.run(4000);assert(v.ready&&v.notice.hidden);whole(v);
    assert.deepEqual(v.urls.slice(early.length),[1,2].map(k=>'https://example.test/pureland/data/'+file('scene11')+'?again='+k)); }
  { // It always fails: five attempts, then the words and the button.
    const v=await visit(n=>n==='scene11'?'fail':'ok');
    await v.run(60000);assert(!v.ready);assert.equal(v.asked[file('scene11')],4);
    assert(!v.notice.hidden,'The visitor must be told');assert.equal(v.step.textContent,'場景資料尚未到齊');
    v.notice.button.click();assert.equal(v.state.reloads,1); }
  { // The line drops for a minute and comes back.
    let down=true;const v=await visit(()=>down?'fail':'ok');
    await v.run(60000);assert(!v.ready&&!v.notice.hidden);
    down=false;v.on.online();await v.run(3000);assert(v.ready&&v.notice.hidden);whole(v); }
  { // An answer that holds nothing counts as a failure.
    const v=await visit((n,k)=>n==='scene11'&&!k?'empty':'ok');await v.run(3000);assert(v.ready);whole(v); }
  { // No answer at all.
    const v=await visit(n=>n==='scene11'?'hang':'ok');await v.run(80000);assert(v.notice.hidden);await v.run(20000);assert(!v.ready&&!v.notice.hidden); }
  { // Late parts: retried in the same way, refused in the end, and can be asked for again.
    let bad=3;const v=await visit(n=>n==='grove'&&bad-->0?'fail':'ok');await v.run(1000);
    const grove=v.box.__late496('grove');let text;grove().then(t=>{text=t;});await v.run(20000);assert(text.length>1e6);
    bad=99;let said;grove().catch(e=>{said=e.message;});await v.run(30000);assert.equal(said,'無法取得 grove');
    bad=0;text='';grove().then(t=>{text=t;});await v.run(1000);assert(text.length>1e6); }
  console.log('R512 場景資料：正常、先失敗後成功、一直失敗、斷線恢復、空白、無回應、後續資料，全部通過');
})().catch(e=>{console.error(e);process.exit(1);});
