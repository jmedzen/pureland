// Try each original wish through E, including native deferred loading.
// Check the actual effect objects and both ways out of a travel prompt.
'use strict';
const {chromium}=require('playwright-core'),{fixture}=require('./harness.cjs');
const {resolve}=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const out=process.env.PROOF;
(async()=>{
  const b=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{
    const p=await b.newPage({viewport:{width:1120,height:712},deviceScaleFactor:1});
    p.setDefaultTimeout(12000);
    const log=await fixture(p,'?lite=1');
    const wait=n=>p.waitForTimeout(n),choose=id=>p.click('[data-action="'+id+'"]');
    const snap=()=>p.evaluate(()=>__pureLand.hearing523.snapshot()),press=()=>p.keyboard.press('e');
    const phase=name=>p.waitForFunction(name=>__pureLand.hearing523.snapshot().state===name,name);
    const shot=async name=>{
      if(!out)return;fs.mkdirSync(out,{recursive:true});
      await p.screenshot({path:resolve(out,name+'.jpg'),quality:91});
    };
    const select=async k=>{await press();await choose('wishes');await choose('wish-'+k);};
    const local=[],travelled=[];
    const keys=await p.evaluate(()=>__pureLand.wish442.items.map(w=>w.key));
    // Place the two context-specific scenes last so the other effects are
    // always attempted from the initial teaching court.
    const far=['great','smile'];
    await wait(390);
    for(const key of [...keys.filter(k=>!far.includes(k)),...far]){
      if(key==='great'){
        await press();await choose('enter');await phase('playing');
        await select(key);await p.waitForSelector('#h-destination[open]');await phase('paused');
        const then=await snap();await wait(420);await shot('destination');await p.click('#h-stay');
        await phase('playing');const now=await snap();
        assert.deepEqual(then.position,now.position);assert.ok(now.elapsed-then.elapsed<.24);
      }
      await select(key);
      if(far.includes(key)){
        await p.waitForSelector('#h-destination[open]');
        await p.locator('#h-depart').hover();await press();await phase('idle');
      }
      await p.waitForFunction(k=>{
        const g=__pureLand,w=g.wish442.items.find(item=>item.key===k);
        switch(k){
          case 'scatter':return w.levels.length>0;
          case 'sumeru':return w.at>=0&&w.root.visible;
          case 'palm':return w.active;
          case 'feast':return !!w.set;
          case 'abode':return !!w.home;
          case 'mani':return !!w.flow;
          case 'sit520':return g.immersion520.sit.active;
          default:return !!w.show;
        }
      },key,{timeout:18000});
      if(far.includes(key)){
        travelled.push(key);await wait(3850);await shot('world-'+key);
        assert.equal(await p.innerText('#h-which'),key==='great'?'丈六金身':'微笑放光');
        const target=await p.evaluate(()=>{
          const g=__pureLand;
          for(let y=.95;y>.2;y-=.1)for(let x=-.8;x<.85;x+=.1){
            if(!g.roam.touch.query(x,y))return [(1+x)*innerWidth/2,(1-y)*innerHeight/2];
          }
        });
        assert.ok(target,'No sky visible at '+key);
        await p.mouse.move(...target);await wait(190);await press();await choose('home');
        await wait(530);assert.equal((await snap()).interaction.prompt,'文殊菩薩');
      }else local.push(key);
      if(key==='sit520'){await press();await choose('stand');}
      // Isolate the next test. This only removes the previous visual effect.
      await p.evaluate(k=>__pureLand.wish442.items.find(w=>w.key===k).clear?.(),key);
    }
    assert.equal(keys.length,13);assert.equal(local.length+travelled.length,keys.length);
    console.log('wishes',JSON.stringify({local,travelled,stayResumes:true,errors:log.errors,external:log.external}));
    assert.deepEqual(log,{errors:[],external:[]});
  }finally{await b.close();}
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
