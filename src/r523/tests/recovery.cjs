// Slow delivery, invalid responses, and leaving while a talk is loading.
'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const {fixture}=require('./harness.cjs');
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:{width:960,height:660},reducedMotion:'reduce'});
    p.setDefaultTimeout(12000);
    let release,attempts=0;
    const delay=new Promise(r=>{release=r;});
    const log=await fixture(p,'?lite=1',{web:true,intercept:async(route,path)=>{
      if(path.includes('voice-wenshu'))await delay;
      if(path.includes('voice-puxian')&&++attempts===1){
        await route.fulfill({body:'__put496("voice-puxian","AQIDBA==");',contentType:'text/javascript'});
        return true;
      }
      return false;
    }});
    const scene=()=>p.evaluate(()=>__pureLand.hearing523.snapshot());
    const wait=state=>p.waitForFunction(state=>__pureLand.hearing523.snapshot().state===state,state);
    const press=()=>p.keyboard.press('e');
    const action=async id=>{await press();await p.click('[data-action="'+id+'"]');};
    await action('enter');
    await p.waitForFunction(()=>document.getElementById('h-status').textContent.includes('載入'));
    await wait('playing');
    await p.waitForFunction(()=>__pureLand.hearing523.snapshot().elapsed>.74);
    const before=await scene();
    assert.ok(before.missing&&before.subtitles&&!before.active&&before.speaker==='wenshu');
    release();
    await p.waitForFunction(()=>__pureLand.hearing523.snapshot().active);
    let s=await scene();assert.ok(!s.missing&&s.elapsed>=before.elapsed&&s.elapsed-before.elapsed<2);
    await action('swap');await wait('playing');
    s=await scene();assert.ok(s.speaker==='puxian'&&s.missing&&!s.decoded&&s.subtitles&&!s.active);
    await action('exit');await wait('idle');
    await action('enter');await wait('playing');
    s=await scene();assert.ok(s.active&&s.speaker==='puxian'&&s.decoded&&!s.missing&&attempts===2);
    assert.deepEqual(log,{external:[],errors:[]});
    await p.close();

    const q=await browser.newPage({viewport:{width:900,height:620},reducedMotion:'reduce'});
    let finish;
    const late=new Promise(r=>{finish=r;});
    const events=await fixture(q,'?lite=1',{web:true,intercept:async(route,path)=>{
      if(path.includes('voice-wenshu'))await late;
      return false;
    }});
    const choose=async id=>{await q.keyboard.press('e');await q.click('[data-action="'+id+'"]');};
    await choose('enter');await q.waitForFunction(()=>__pureLand.hearing523.snapshot().state==='ready');
    await q.keyboard.press('e');await q.waitForFunction(()=>__pureLand.hearing523.snapshot().state==='idle');
    await choose('swap');await choose('enter');
    await q.waitForFunction(()=>__pureLand.hearing523.snapshot().active);
    const start=await q.evaluate(()=>__pureLand.hearing523.snapshot());
    finish();
    await q.waitForTimeout(1300);
    const end=await q.evaluate(()=>__pureLand.hearing523.snapshot());
    assert.equal(end.speaker,'puxian');assert.ok(end.active&&end.elapsed>start.elapsed+.6&&end.stats.plays===1);
    assert.deepEqual(events,{external:[],errors:[]});
    console.log('Late delivery rejoined the correct phrase. Bad data fell back to captions and retried. Cancelled speaker stayed silent.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
