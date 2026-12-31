// Main-world bindings, recitation and narrow screen controls.
'use strict';
const {chromium}=require('playwright-core'),{fixture}=require('./harness.cjs');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:{width:1160,height:760},deviceScaleFactor:1});
    const log=await fixture(p,'?lite=1#view=thrones');
    const key=k=>p.keyboard.press(k),click=q=>p.click(q),action=id=>click('[data-action="'+id+'"]');
    const snap=()=>p.evaluate(()=>__pureLand.hearing523.snapshot());
    await key('Escape');await click('#inputPage404');await click('#bind404 summary');
    await click('#bind404KeyE');await key('k');await key('Escape');
    await p.waitForFunction(()=>document.querySelector('#h-interact kbd').textContent==='K');
    await key('e');assert.ok(!(await snap()).interaction.open);
    await key('k');assert.ok((await snap()).interaction.open);
    await key('k');assert.ok(!(await snap()).interaction.open);
    await p.reload();await p.waitForFunction(()=>window.__pureLand?.roam.ready()&&document.querySelector('#h-interact kbd').textContent==='K');
    await key('k');await action('sutra');
    await p.waitForSelector('#sutra.show.full');await key('k');
    await p.waitForSelector('#sutra.show.full',{state:'detached'});
    assert.ok(!(await snap()).interaction.open);
    await key('Escape');await click('#inputPage404');
    if(!(await p.isVisible('#resetKeys404')))await click('#bind404 summary');
    await click('#resetKeys404');await key('Escape');
    await p.waitForFunction(()=>document.querySelector('#h-interact kbd').textContent==='E');
    for(let i=0;i<10;i++){
      await p.waitForFunction(()=>!__pureLand.S6.last||performance.now()-__pureLand.S6.last>=460);
      await key('e');await action('recite');
      assert.equal(await p.evaluate(()=>__pureLand.S6.count),i+1);
    }
    await key('e');await action('puguan');
    assert.ok(await p.evaluate(()=>__pureLand.S6.pg.lock));
    await key('e');assert.ok(!await p.evaluate(()=>__pureLand.S6.pg.lock));
    assert.deepEqual(log,{external:[],errors:[]});await p.close();

    const q=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const touchLog=await fixture(q,'?lite=1',{intro:true});
    const dimensions=[[320,568],[360,740],[390,844],[430,932],[568,320],[667,375],[844,390],[768,1024]];
    const issues=[];
    async function check(ids){
      for(const [width,height] of dimensions){
        await q.setViewportSize({width,height});await q.waitForTimeout(180);
        const hidden=await q.evaluate(ids=>ids.flatMap(id=>{
          const el=document.getElementById(id),r=el.getBoundingClientRect();
          if(!r.width||r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)return [id+' clipped'];
          for(const fx of [.28,.5,.72])for(const fy of [.35,.5,.65]){
            const other=document.elementFromPoint(r.left+r.width*fx,r.top+r.height*fy);
            if(!el.contains(other))return [id+' covered by '+(other?.id||other?.tagName)];
          }
          return [];
        }),ids);
        if(hidden.length)issues.push({width,height,hidden});
      }
    }
    await check(['roam404','listen523','enter','contemplate']);
    await q.tap('#roam404');await q.waitForTimeout(1350);
    await check(['h-interact','btnFly','btnUp','journeyBtn','tuneButton404']);
    await q.tap('#btnFly');await check(['h-interact','btnFly','btnUp','btnDown']);
    console.log('bindings, reading, ten recitations, samadhi and exit, mobile controls',JSON.stringify({sizes:dimensions.length,issues}));
    assert.deepEqual(issues,[]);assert.deepEqual(touchLog,{external:[],errors:[]});
  }finally{await browser.close();}
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
