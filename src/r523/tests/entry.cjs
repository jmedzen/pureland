// The original ceremonial entry points must still own their opening scenes.
'use strict';
const {chromium}=require('playwright-core'),{fixture}=require('./harness.cjs');
const assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{
    for(const button of ['enter','contemplate']){
      const p=await b.newPage({viewport:{width:1080,height:720},deviceScaleFactor:1});
      const seen=[],log=await fixture(p,'?lite=1',{intro:true,web:button==='contemplate',seen});
      const checkNoMenu=async()=>{
        await p.keyboard.press('e');
        assert(!await p.isVisible('#h-actions'));
        assert(!await p.isVisible('#h-interact'));
      };
      await p.click('#'+button);
      if(button==='contemplate'){
        await p.waitForSelector('#ritual:not([hidden])');
        await checkNoMenu();
        await p.click('#skip');
      }
      await p.waitForFunction(()=>__pureLand.S6.pg?.birth&&__pureLand.S6.pg.lock);
      await checkNoMenu();
      if(button==='contemplate')await p.keyboard.press('Escape');
      await p.waitForFunction(()=>__pureLand.roam.ready(),null,{timeout:45000});
      if(button==='enter'){
        await p.waitForFunction(()=>document.getElementById('tip').textContent.includes('E 互動'));
        assert.doesNotMatch(await p.textContent('#tip'),/[NT] (念佛|看經文)/);
      }
      assert(!await p.evaluate(()=>__pureLand.hearing523.snapshot().active));
      assert.deepEqual(seen.filter(f=>f.includes('voice-')),[]);
      // Follow local deep links while already playing and return to a regular stop.
      for(const key of ['puxian','wenshu']){
        await p.evaluate(k=>location.hash='view='+k+'Seat',key);
        await p.waitForFunction(k=>{
          const s=__pureLand.hearing523.snapshot();
          return s.lens&&s.speaker===k&&s.state==='idle';
        },key);
        await p.keyboard.press('e');
        await p.waitForSelector('#h-actions[open] [data-action="enter"]');
        await p.keyboard.press('e');
      }
      await p.evaluate(()=>location.hash='view=panorama');
      await p.waitForFunction(()=>!__pureLand.hearing523.snapshot().lens&&__pureLand.roam.ready());
      assert.deepEqual(seen.filter(f=>f.includes('voice-')),[]);
      assert.deepEqual(log,{external:[],errors:[]});
      console.log(button,'ceremony, in-world links to both seats, return without autoplay passed');
      await p.close();
    }
  }finally{await b.close();}
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
