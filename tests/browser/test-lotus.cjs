// node tests/browser/test-lotus.cjs [local game or public URL] [optional screenshots]
// Run the shipped WebGL pipeline. Only the frame clock and random seed are
// fixed. The guide, keyboard, touch input and orbit are the player's controls.
'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const file=process.argv[2]||path.resolve(__dirname,'../../index.html');
const out=process.argv[3];
const release=Number(fs.readFileSync(path.resolve(__dirname,'../../src/release.txt'),'utf8'));
if(out)fs.mkdirSync(out,{recursive:true});
async function exercise(browser,mode){
  const phone=mode==='phone',reduced=mode==='reduced';
  const width=phone?390:1152,height=phone?844:720;
  const p=await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone,
    deviceScaleFactor:phone?2:1,reducedMotion:reduced?'reduce':'no-preference'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message.slice(0,600)));
  p.on('console',m=>{
    if(m.type()==='error'||/GL_INVALID|context lost|INVALID_|遠景索引無法/i.test(m.text()))
      errors.push(m.text().slice(0,600));
  });
  const click=async q=>{
    // A long still view fades the touch HUD. Tap the sky to reveal it.
    if(phone&&await p.evaluate(()=>__pureLand.roam.immersed)){
      await p.touchscreen.tap(width*.14,height*.19);await step(1);
    }
    return phone?p.tap(q):p.click(q);
  };
  const shot=name=>out?p.screenshot({path:path.join(out,mode+'-'+name+'.png')}):null;
  async function step(n){
    const s=await p.evaluate(n=>{
      advance(n);
      const a=__pureLand,q=a.lotusLight407,s=q.state,gl=__RT.renderer.getContext();
      const f=s.site;
      if(gl.getError()||gl.isContextLost())throw Error('Invalid WebGL state');
      return {version:a.version,mode:s.mode,age:s.age,visible:!!q.model?.root.visible,
        lit:s.lit,formed:s.formed,returned:s.returned,held:s.held,
        pond:f?.lake,x:f?.x,z:f?.z,yaw:q.model?.root.rotation.y,
        hero:f===q.stop.bloom,target:a.roam.touch.query()?.site===f,
        orbit:a.roam.review.active,view:a.view404(),faces:q.model?.body.geometry.index.count/3,
        shared:q.model?.body.geometry===a.holy.find(f=>f.key==='buddha').body.geometry&&q.model?.body.geometry===q.model?.depth.geometry,
        painted:a.statues404.selected==='painted',
        label:a.S6.greatLab.material.opacity,guide:document.querySelector('#journey').open};
    },n);
    assert.deepEqual(errors,[]);
    return s;
  }
  try{
    await p.addInitScript(()=>{
      const frame=requestAnimationFrame;
      let seed=407,time=0;
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      performance.now=()=>time;
      window.requestAnimationFrame=fn=>fn.name==='tick'?(window.render407=fn,1):frame(fn);
      window.advance=n=>{while(n--){time+=100;window.render407(time);}};
    });
    const url=/^https?:/.test(file)?new URL(file):pathToFileURL(path.resolve(file));
    url.hash='view=lotusLight';url.searchParams.set('quality',phone?'eco':'high');
    if(phone)url.searchParams.set('lite','1');
    await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:110000});
    await p.waitForFunction(()=>window.__pureLand&&window.render407,null,{timeout:80000});
    let s=await step(5);
    assert.equal(s.version,release);
    assert(s.hero&&s.target&&s.visible&&s.label===0,JSON.stringify(s));
    assert(s.view.started&&s.view.low===phone);
    if(reduced){
      assert(s.formed===1&&s.returned===1);
      const age=s.age;
      s=await step(12);assert.equal(s.age,age);
      await shot('still');
      await p.evaluate(()=>__pureLand.visits402.travel({key:'bank',x:-13.85,z:39,yaw:0,pitch:-.09,sel:'lotus',name:'池畔',desc:''}));
      s=await step(34);assert(!s.visible&&!s.mode);
      console.log(mode,'still guide, no automatic movement');return;
    }
    s=await step(14);assert(s.lit>.85&&!s.formed&&!s.returned);
    await shot('cup');
    s=await step(24);assert(s.formed>.12&&s.formed<.97&&!s.returned);
    s=await step(43);assert(s.held&&s.formed===1&&s.returned===1);
    // The painted option shares the enthroned Buddha's geometry in both
    // passes. Other options have their own compact 37k index stream.
    if(phone)assert(s.painted?s.shared:s.faces<50000);
    await shot('face');
    // On a real tap the previous glow and water sound must be preserved.
    const before=s.view.interactions;
    if(phone)await p.touchscreen.tap(width*.5,height*.5);
    else await p.keyboard.press('e');
    s=await step(2);
    assert.equal(s.view.interactions,before+1);
    assert.equal(s.view.last,'lotus');
    assert(s.view.water.some(v=>v[2]>0));
    await click('#orbit404');s=await step(2);assert(s.orbit);
    for(const [angle,pitch,label] of [[1.57,-.215,'side'],[Math.PI,-.352,'back'],[3.7,-1.37,'top']]){
      await p.evaluate(([angle,pitch])=>{
        const w=__pureLand,s=w.view404();
        w.go(s.x,s.z,w.lotusLight407.stop.yaw+angle,pitch,s.y-1.6);
      },[angle,pitch]);
      s=await step(5);
      assert(s.orbit&&s.held&&s.label===0&&s.visible);
      assert(Math.abs(s.view.pitch-pitch)<.01);
      await shot(label);
    }
    // Check that the light is still held beyond the normal fade deadline.
    s=await step(140);
    assert(s.held&&s.formed===1&&s.age>20);
    // Replaying from behind must not turn the figure to follow the camera.
    const bearing=s.yaw;
    await p.keyboard.press('e');s=await step(11);
    assert(s.age<1&&s.hero&&s.orbit&&s.yaw===bearing);
    s=await step(174);assert(s.formed===1&&s.yaw===bearing&&s.held&&s.age>17);
    await click('#orbit404');
    await p.evaluate(()=>{
      const q=__pureLand.view404();
      __pureLand.go(q.x,q.z,0,1.31,q.y-1.6);
    });
    s=await step(10);assert(!s.held);
    s=await step(54);assert(s.lit>0&&s.lit<1);
    s=await step(23);assert(!s.mode&&!s.visible);
    // Type the simplified name, start the tour at that flower, then go
    // to a normal bank without a bloom flag. The scene must trigger itself.
    await click('#journeyBtn');
    await p.fill('#journeyFind404','光中现佛');
    await click('#journey [data-sight="pond"]');
    // A guided cut commits at a microtask boundary between animation frames.
    await step(1);s=await step(7);assert(!s.guide&&s.hero&&s.age<1.5);
    await shot('guide');
    await p.evaluate(()=>__pureLand.visits402.travel({key:'bank',x:-13.85,z:39,yaw:0,pitch:-.09,sel:'lotus',name:'池畔',desc:''}));
    s=await step(21);assert(s.mode==='natural'&&s.pond===0&&s.label>0);
    s=await step(87);assert(s.formed===1&&s.returned===1);
    await shot('natural');
    // Pick another actual cup in screen space, including on a narrow phone.
    const target=await p.evaluate(()=>{
      const a=__pureLand,v=a.view404(),s=a.lotusLight407.state;
      for(let j=4;j<=14;j++)for(let i=4;i<=16;i++){
        const u=i/20,w=j/20,q=a.roam.touch.query(2*u-1,1-2*w),f=q?.site;
        if(f&&f!==s.site&&f.lake===0&&Math.hypot(f.x-v.x,f.z-v.z)<23)
          return {u,w,x:f.x,z:f.z,yaw:Math.atan2(v.x-f.x,v.z-f.z)};
      }
    });
    assert(target,'No other flower in view');
    if(phone)await p.touchscreen.tap(width*target.u,height*target.w);
    else await p.mouse.click(width*target.u,height*target.w);
    s=await step(11);
    assert(s.mode==='touch'&&s.x===target.x&&s.z===target.z&&s.age<1,JSON.stringify(s));
    s=await step(85);assert(s.formed===1&&Math.abs(s.yaw-target.yaw)<.01);
    await shot('switch');
    assert.deepEqual(errors,[]);
    console.log(mode,'entry, manifestation, interaction, orbit, replay, release, search, shoreline and switch passed');
  }finally{await p.close();}
}
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{for(const mode of ['desktop','phone','reduced'])await exercise(b,mode);}
  finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
