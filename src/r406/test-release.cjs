// NODE_PATH=... node src/r406/test-release.cjs [HTML path or Pages URL] [optional screenshots]
'use strict';
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs');
const assert=require('node:assert/strict');
const file=process.argv[2]||path.resolve(__dirname,'../../index.html'),out=process.argv[3];
const expected=Number(fs.readFileSync(path.resolve(__dirname,'../release.txt'),'utf8'));
const url=new URL(/^https?:/.test(file)?file:pathToFileURL(path.resolve(file)));
if(out)fs.mkdirSync(out,{recursive:true});
async function check(browser,touch){
  const width=touch?390:1366,height=touch?844:768,label=touch?'phone':'desktop';
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch,isMobile:touch});
  const errors=[],click=selector=>touch?page.tap(selector):page.click(selector);
  const snap=name=>out?page.screenshot({path:path.join(out,label+'-'+name+'.png')}):Promise.resolve();
  const scene=()=>page.evaluate(()=>{const w=__pureLand,city=w.skyCourt405;
    return {q:w.graphics(),view:w.view404(),perf:w.performance406(),lean:{...w.lean481.stats},pulse:city.bells[0].pulse,
      guided:city.flow.guided,lost:__RT.renderer.getContext().isContextLost(),error:__RT.renderer.getContext().getError()};
  });
  async function visit(key){
    await page.evaluate(key=>{
      const w=__pureLand,d=[...w.roam.stops,...w.visits402.destinations,...w.closeups403].find(o=>o.key===key);
      if(!d)throw Error('Missing '+key);
      w.visits402.travel(d);advance(6);
    },key);
    const state=await scene();
    assert(!state.lost&&!state.error,'WebGL failure at '+key);
    return state;
  }
  page.on('pageerror',e=>errors.push(e.message.slice(0,320)));
  page.on('console',m=>{if(m.type()==='error'||/WebGL.*(?:problem|error)|INVALID_|遠景索引無法|光照.*不符/i.test(m.text()))errors.push(m.text().slice(0,200));});
  try{
    await page.addInitScript(touch=>{
      for(const [field,value] of Object.entries({hardwareConcurrency:touch?4:12,deviceMemory:touch?2:8}))
        Object.defineProperty(navigator,field,{get:()=>value});
      // Exercise the older decoder on all the same light and index data.
      if(touch)Object.defineProperty(Uint8Array,'fromBase64',{value:undefined});
      localStorage.setItem('pureland.mouse.v1','drag');
      const raf=requestAnimationFrame;let sim=0;
      performance.now=()=>sim;
      window.requestAnimationFrame=fn=>fn.name==='tick'?(window.renderFrame=fn,1):raf(fn);
      window.advance=n=>{for(let i=0;i<n;i++){sim+=1000/30;window.renderFrame(sim)}};
      window.stages=[];
      new MutationObserver(records=>{for(const r of records){
        const x=r.target;if(x.id!=='loading404')continue;
        const badge=document.querySelector('#arrival404 [data-release]');
        stages.push([Number(x.getAttribute('aria-valuenow')),badge?.textContent,badge?.offsetWidth||0]);
      }}).observe(document,{subtree:true,attributes:true,attributeFilter:['aria-valuenow']});
    },touch);
    await page.goto(url.href,{waitUntil:'commit',timeout:105000});
    await page.waitForSelector('#arrival404 [data-release]');
    await snap('loading');
    await page.waitForFunction(()=>window.__pureLand&&window.renderFrame,null,{timeout:120000});
    await page.evaluate(()=>advance(2));
    await page.waitForSelector('#arrival404',{state:'hidden'});
    const load=await page.evaluate(()=>({stages,v:__pureLand.version,entry:document.querySelector('#intro [data-release]').textContent}));
    assert.equal(load.v,expected);assert.equal(load.entry,'R'+expected);
    assert(load.stages.length>12&&load.stages.at(-1)[0]===100);
    assert(load.stages.filter(([n])=>n>0&&n<100).every(([,v,w])=>v==='R'+expected&&w>0));
    const start=await scene();
    assert.equal(start.q.quality,'auto');assert.equal(start.q.mode,touch?'eco':'auto');
    // The R408 tree reuses the middle mesh on compact devices, leaving
    // just the two separate celestial detail buffers to defer.
    assert.equal(start.perf.reserved,touch?2:0);assert.equal(start.perf.loaded,0);
    // The rebuilt desktop octagonal pavilion and corridor ceiling no longer
    // match their R406 indices. The compact versions still use both lists.
    assert.equal(start.perf.models,touch?15:13);assert(start.perf.bytesSaved>50000000);
    assert(start.lean.models>0&&start.lean.meshes>0);
    await snap('intro');
    await click('#guide404');
    for(const [x,y] of touch?[[320,568],[568,320],[844,390],[width,height]]:[[width,height]]){
      await page.setViewportSize({width:x,height:y});
      await page.evaluate(()=>advance(2));
      for(const tab of ['statue','input','image']){
        await click('#'+tab+'Page404');
        const ok=await page.evaluate(expected=>{
          const el=document.querySelector('#settings404 [data-release]'),b=el.getBoundingClientRect();
          const next=document.querySelector('#peek404').getBoundingClientRect();
          const tabs=document.querySelector('.tabset404').getBoundingClientRect();
          return el.textContent==='R'+expected&&b.width>16&&b.height>7&&b.left>=tabs.right-.5&&b.right<=next.left+.5&&
            b.top>=0&&b.bottom<=innerHeight&&b.right<=innerWidth;
        },expected);
        assert(ok,label+' '+x+' '+tab+' release label overlaps controls');
      }
      await page.evaluate(()=>advance(2));
      await snap('settings-'+x);
    }
    await click('#dismiss404');await click('#roam404');
    await page.evaluate(()=>advance(20));
    const road=await visit('skyWalk');assert(!road.guided&&road.view.y<3);
    await snap('road');
    const bell=await visit('skyBell');
    assert.equal(bell.view.target,'skyBell');
    await snap('bell');
    await click('#h-interact');
    const hit=await scene();
    assert.equal(hit.view.interactions,bell.view.interactions+1);
    assert.equal(hit.view.last,'skyBell');assert.equal(hit.pulse,1);
    await page.evaluate(()=>advance(5));
    const strike=await scene();assert(strike.pulse>0&&strike.pulse<1);
    await page.evaluate(()=>advance(21));
    assert.equal((await scene()).pulse,0);
    const pond=await visit('panorama');
    // distance406 skips every surface handled by lean481. These are disjoint.
    if(touch)assert(pond.perf.trianglesSaved+pond.lean.saved>800000);
    for(const key of ['wenshu','puxian']){
      const teacher=await visit(key);
      assert.equal(teacher.view.target,'hearBodhi');
      const levels=await page.evaluate(key=>__pureLand.assembly404.meshes.meshOf[key].levels.map(m=>
        [m.count,m.material.uniforms.uSong.value.image?.width>0]),key);
      assert.deepEqual(levels,[[1,true],[1,true]],key+' close and distant seats');
      await visit(key+'Face');
      await page.evaluate(()=>advance(20));
      const before=(await scene()).view.fov;
      assert(before>9&&before<21&&await page.isVisible('#orbit404'),key+' portrait');
      await snap(key+'Face');
      // Zoom out one step. A tall screen must keep the same horizontal fit.
      await page.keyboard.press('-');
      await page.evaluate(()=>advance(16));
      const wider=(await scene()).view.fov;
      assert(wider>before&&wider<before*1.15,key+' continuous zoom');
    }
    await page.evaluate(()=>__pureLand.roam.scale('high'));
    for(const k of ['branch','child','shrine','padmaFace','padmaBlueFace','skyBell']){
      const hi=await visit(k);
      assert.equal(hi.q.mode,'high');assert.equal(hi.perf.last,0,'full manual quality '+k);
      if(k.includes('Face'))await snap(k);
    }
    const final=await scene();
    assert.equal(final.perf.loaded,start.perf.reserved,'all deferred detail reached');
    await page.evaluate(()=>__pureLand.roam.scale('eco'));
    await visit('panorama');
    await page.evaluate(()=>__pureLand.roam.scale('high'));
    assert.equal((await visit('child')).perf.loaded,start.perf.reserved,'no duplicate model');
    if(!touch){
      // Emulate a desktop whose reported memory/CPU hid the need for a
      // reduced layout. A shared link must not overwrite the owner's preset.
      const lite=new URL(url);lite.searchParams.set('lite','1');lite.hash='view=skyWalk';
      const getPref=()=>page.evaluate(()=>localStorage.getItem('pureland.graphics.v1'));
      const saved=await getPref();
      assert.equal(JSON.parse(saved).mode,'high');
      await page.goto(lite.href,{waitUntil:'commit',timeout:105000});
      await page.waitForFunction(()=>window.__pureLand&&window.renderFrame,null,{timeout:120000});
      const road=await page.evaluate(()=>{
        advance(4);
        const w=__pureLand,s=w.skyCourt405;
        const q=w.graphics(),r=w.view404(),perf=w.performance406();
        advance(58);
        return {q,r,perf,decks:s.decks.length,east:s.decks[s.flow.active]?.x,
          guided:s.flow.guided,link:document.getElementById('lighter406').hidden};
      });
      assert(road.r.low&&road.r.started&&road.link&&!road.guided);
      assert.equal(road.q.mode,'eco');assert(!road.q.trace&&!road.q.mirror);
      assert.equal(road.perf.reserved,2);assert.equal(road.perf.loaded,0);
      assert.equal(road.decks,4);assert.equal(road.east,152);
      assert.equal(await getPref(),saved);
      console.log('Compact cold start, autonomous eastern court and saved quality OK');
    }
    assert.deepEqual(errors,[]);
    console.log(label,'R'+load.v,load.stages.length,'stages, bell, road, settings and detail swaps OK',JSON.stringify(final.perf));
  }catch(e){
    console.error(label,errors.slice(0,3));
    await snap('error').catch(()=>{});throw e;
  }finally{await page.close();}
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--mute-audio']});
  try{for(const touch of [true,false])await check(browser,touch);}
  finally{await browser.close();}
})().catch(e=>{console.error(e.stack?.slice(0,720));process.exitCode=1;});
