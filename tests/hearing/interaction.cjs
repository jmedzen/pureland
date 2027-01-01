// Unified E prompt, keyboard-only choices, taps, player controls and layout.
'use strict';
const {chromium}=require('playwright-core'),{fixture}=require('./harness.cjs');
const {resolve}=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const output=process.env.PROOF,mobile=!!process.env.TOUCH;
(async()=>{
  const b=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{
    const original=mobile?{width:390,height:844}:{width:1050,height:680};
    const p=await b.newPage({viewport:original,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,
      reducedMotion:mobile?'reduce':'no-preference'});
    p.setDefaultTimeout(9500);
    const seen=[];
    await p.addInitScript(()=>{
      const decode=AudioContext.prototype.decodeAudioData;
      window.decodedLectures=[];
      AudioContext.prototype.decodeAudioData=function(...args){
        const result=decode.apply(this,args);
        result?.then(buf=>{
          if([28.607,25.728].some(d=>Math.abs(d-buf.duration)<.1))
            decodedLectures.push({length:buf.duration,bytes:buf.length*buf.numberOfChannels*4});
        },()=>{});
        return result;
      };
    });
    const log=await fixture(p,'?lite=1#view=puxianSeat',{seen});
    const live=()=>p.evaluate(()=>__pureLand.hearing523.snapshot()),wait=n=>p.waitForTimeout(n);
    const tap=q=>mobile?p.tap(q):p.click(q),key=k=>p.keyboard.press(k);
    const phase=name=>p.waitForFunction(name=>__pureLand.hearing523.snapshot().state===name,name);
    const choose=id=>tap('[data-action="'+id+'"]');
    const prompt=()=>mobile?tap('#h-interact'):key('e');
    const visible=()=>p.evaluate(()=>[...document.querySelectorAll('#hearing button')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible').map(e=>e.id));
    const shot=async name=>{
      if(!output)return;
      fs.mkdirSync(output,{recursive:true});
      await p.screenshot({path:resolve(output,(mobile?'touch-':'desktop-')+name+'.jpg'),quality:93});
    };
    async function open(){
      await prompt();
      const s=await live();
      assert.equal(s.interaction.page,'root',JSON.stringify(s.interaction));
    }
    async function act(id){await open();await choose(id);}
    async function view(id){await act('views');await choose('view-'+id);}
    await wait(390);
    const first=await live();
    assert.equal(first.speaker,'puxian');assert.equal(first.motion,!mobile);
    assert.deepEqual(await visible(),['h-interact']);
    assert.equal(first.interaction.wishCount,13);
    const legacy=['x','1','2','b','t','n','r','z','[',']'];
    if(!mobile){
      for(const k of legacy)await key(k);
      const s=await live();
      assert.deepEqual([s.state,s.speaker,s.view,s.stats.events,s.muted,s.clean,s.subtitles,s.motion,s.interaction.actions,s.interaction.meditating],
        ['idle','puxian','court',0,false,false,true,true,0,false]);
      assert.equal(await p.evaluate(()=>__pureLand.wish442.open),false);
      await p.keyboard.down('e');await p.keyboard.down('e');await p.keyboard.up('e');
      assert.equal((await live()).interaction.presses,1);
      await key('e');assert.ok(!(await live()).interaction.open);
      // E can confirm a hovered option and return without another hotkey.
      await open();await p.locator('[data-action="views"]').hover();await key('e');
      assert.equal((await live()).interaction.page,'views');
      await key('e');assert.equal((await live()).interaction.page,'root');
      await p.locator('#h-back').hover();await key('e');assert.ok(!(await live()).interaction.open);
      for(const [direction,id] of [['w','enter'],['d','offer'],['s','read'],['a','wishes']]){
        await open();await wait(441);await key(direction);
        assert.equal(await p.evaluate(()=>document.activeElement.dataset.action),id);
        await p.locator('#h-back').click();
      }
      await open();await key('ArrowUp');await key('e');await phase('entering');
      await key('e');await phase('idle');
    }
    await act('settings');await tap('#h-volume');
    if(mobile)await tap('#h-animate');
    await tap('#h-options [data-close]');
    await act('read');await tap('[data-cue="4"]');await phase('playing');await wait(258);
    let s=await live();
    assert.equal(s.speaker,'puxian');assert.equal(s.step,4);
    assert.ok(s.elapsed>=5.12&&s.elapsed<6.09&&s.muted&&s.ambience<.002);
    await open();await tap('#h-play');await phase('paused');
    const at=(await live()).elapsed;
    await act('settings');await tap('#h-volume');await tap('#h-cc');
    assert.ok((await live()).motion&&!(await live()).subtitles);
    await tap('#h-cc');await shot('settings');await tap('#h-options [data-close]');
    await view('face');await wait(580);assert.equal((await live()).elapsed,at);
    await open();await tap('#h-play');await phase('playing');await view('mount');await wait(470);
    s=await live();assert.ok(s.view==='mount'&&s.active&&s.elapsed>at);
    await open();
    const box=await p.locator('#h-time').boundingBox(),x=box.x+.82*box.width,y=box.y+.5*box.height;
    if(mobile)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
    await wait(270);s=await live();assert.ok(s.elapsed>19&&s.elapsed<23.8&&s.notes===5&&s.active);
    await tap('#h-play');await phase('paused');await act('read');await tap('[data-cue="0"]');await phase('playing');
    assert.ok((await live()).elapsed<1.1);
    // R522 avoids duplicate models on constrained devices. Make sure the
    // new attributes and decoded speech are also shared across return visits.
    const swaps=mobile?13:3;
    await p.evaluate(()=>{
      window.initialTeachers=['wenshu','puxian'].map(k=>__pureLand.assembly404.meshes.meshOf[k].levels.map(m=>m.geometry));
    });
    for(let i=0;i<swaps;i++){
      await act('swap');await phase('playing');assert.equal((await live()).speaker,i%2?'puxian':'wenshu');
      assert(await p.evaluate(()=>!__RT.renderer.getContext().isContextLost()));
    }
    const usage=await p.evaluate(()=>{
      let bytes=0,shared=true;
      for(const [i,k] of ['wenshu','puxian'].entries()){
        const [near,far]=__pureLand.assembly404.meshes.meshOf[k].levels.map(m=>m.geometry);
        shared&&=near===initialTeachers[i][0]&&far===initialTeachers[i][1];
        for(const name of ['hearingSkin','hearingSilk']){
          const a=near.attributes[name];
          shared&&=a===far.attributes[name]&&a.normalized&&a.array instanceof Int16Array;
          bytes+=a.array.byteLength;
        }
      }
      return {shared,motionBytes:bytes,decoded:decodedLectures.length,speechBytes:decodedLectures.reduce((n,x)=>n+x.bytes,0)};
    });
    assert(usage.shared&&usage.motionBytes>0);
    assert.equal(usage.decoded,2);
    assert.equal(seen.filter(k=>k.includes('voice-')).length,process.env.WEB?2:0);
    console.log('resource reuse',JSON.stringify(usage));
    s=await live();assert.ok(s.view==='mount'&&s.decoded&&s.active);
    await act('offer');await wait(530);assert.equal((await live()).view,'whole');
    await act('salute');await act('settings');await tap('#h-clear');assert.ok((await live()).clean);
    await wait(400);assert.deepEqual(await visible(),[]);
    if(mobile)await p.touchscreen.tap(194,320);else await key('e');
    await wait(240);
    assert.ok(!(await live()).clean&&(await live()).interaction.open);
    if(mobile){
      // A single touch maps to one interaction, even directly over the
      // position where a button will appear in the new modal.
      await tap('#h-back');const previous=(await live()).interaction.actions;
      await p.touchscreen.tap(330,300);await wait(225);
      const ui=(await live()).interaction;
      assert.ok(ui.open);assert.equal(ui.actions,previous);
    }
    await choose('views');await choose('view-court');await wait(710);await shot('listening');
    await open();await tap('#h-play');await phase('paused');await open();await wait(530);await shot('menu');
    const dims=mobile?[[320,568],[360,740],[375,812],[390,844],[430,932],[568,320],[667,375],[844,390],[932,430],[768,1024]]:
      [[560,390],[640,480],[760,640],[768,640],[820,640],[940,600],[960,640],[1050,680],[1440,900]];
    const problems=[];
    for(const [width,height] of dims){
      await p.setViewportSize({width,height});await wait(210);
      const issues=await p.evaluate(()=>{
        const btns=[...document.querySelectorAll('#h-actions button, #h-time, #h-clock')];
        const bad=[];
        for(const e of btns){
          const r=e.getBoundingClientRect(),name=e.id||e.dataset.action;
          if(!r.width||!r.height||r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)bad.push(name+' outside');
          if(!e.matches('time')&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button,input')!==e)bad.push(name+' covered');
          if(e.matches('button')&&r.height<36)bad.push(name+' too small');
        }
        return bad;
      });
      if(issues.length){problems.push({width,height,issues});await shot('issue-'+width);}
      if(height===320||width===320){
        await shot('small-'+width);await choose('wishes');
        const last=p.locator('[data-action="wish-sit520"]');
        await last.scrollIntoViewIfNeeded();await wait(190);await shot('wishes-'+width);
        assert.ok(await last.evaluate(e=>{
          const r=e.getBoundingClientRect();
          return document.elementFromPoint(r.x+.5*r.width,r.y+.5*r.height)?.closest('button')===e;
        }));
        await tap('#h-back');await wait(235);
      }
    }
    console.log('layouts',JSON.stringify({touch:mobile,count:dims.length,problems}));
    await p.setViewportSize(original);await wait(260);await choose('exit');await phase('idle');await wait(310);
    s=await live();assert.ok(!s.lock&&!s.active);assert.deepEqual(await visible(),['h-interact']);
    // No menu between targeting the vacant lotus and taking the seat.
    if(mobile)await p.touchscreen.tap(...s.seatXY);
    else{
      await p.mouse.move(...s.seatXY);await wait(165);
      assert.equal((await live()).interaction.lastTarget,'hearLily');
      await key('e');assert.equal((await live()).state,'entering');await wait(420);
      await key('e');await phase('idle');await wait(360);
      await p.mouse.move(...(await live()).seatXY);await key('e');
    }
    await phase('playing');assert.equal((await live()).interaction.lastEvent,'hearLily');
    await act('exit');await phase('idle');await wait(350);
    if(mobile){
      await view('face');await wait(490);await act('enter');await phase('playing');
      assert.equal((await live()).view,'face');
    }else{
      s=await live();await p.keyboard.down('w');await wait(640);await p.keyboard.up('w');await wait(640);
      const after=await live();
      assert.ok(Math.hypot(s.position[0]-after.position[0],s.position[2]-after.position[2])>1);
      await open();await key('ArrowUp');await key('e');await phase('playing');await view('whole');await wait(540);
      await p.mouse.move(600,310);await p.mouse.down();await p.mouse.move(430,310,{steps:15});await p.mouse.up();
      s=await live();assert.ok(s.state==='playing'&&s.view==='whole');
      await p.mouse.wheel(0,-180);await wait(365);assert.ok((await live()).fov<s.fov);
      await act('settings');await tap('#h-graphics');
      await p.waitForFunction(()=>document.getElementById('settings404').open);await phase('paused');
      await shot('graphics');await key('Escape');await phase('playing');
      for(const k of legacy)await key(k);
      assert.equal((await live()).speaker,'wenshu');assert.equal((await live()).view,'whole');
      assert.equal((await live()).state,'playing');
    }
    await act('exit');await phase('idle');
    console.log('controls',JSON.stringify({touch:mobile,cue:true,seek:true,swaps,seat:true,exit:true,oldKeys:mobile?0:legacy.length,errors:log.errors,external:log.external}));
    assert.deepEqual(problems,[]);assert.deepEqual(log,{external:[],errors:[]});
  }finally{await b.close();}
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
