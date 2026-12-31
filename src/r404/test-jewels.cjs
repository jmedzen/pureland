// Chrome/WebGL check. Pass an optional path to a staged standalone build.
'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../../index.html'))).href;

// Read the actual framebuffer with the clock held still. Isolate the
// footprint received by the glass from emission in the cuts and from E.
// Substitute local uniforms only. Time in the rest of the world stays put.
function illumination(pulse){
  const g=__RT.renderer.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight;
  const floor=__ground.material.uniforms;
  const parts=[...new Set([__ground,__bed,...__pillars.tiers.flat()].map(m=>m.material.uniforms))];
  const {uShaftFlux404:flux,uTime:clock,uShaftGlow404:event}=floor;
  const off={value:flux.value.clone()},silent={value:event.value.clone()},time={value:clock.value};
  off.value.x=0;silent.value.w=-1;
  function frame(){
    // Each capture gets the same jitter sequence. The glass reflection
    // and the lens both accumulate history across frames, even at dt=0.
    const lens=__RT.composer.passes.find(pass=>pass.copy?.uniforms?.diameter);
    lens?.reset();__RT.pass.frame=0;__RT.reset=true;
    for(let i=0;i<4;i++)drawGold();
    const image=new Uint8Array(w*h*4);
    g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,image);return image;
  }
  function delta(a,b){
    let sum=0,n=0,lit=0,white=0;
    for(let i=0;i<a.length;i+=52){
      const r=a[i],g=a[i+1],b0=a[i+2];
      const diff=Math.max(0,r-b[i],g-b[i+1],b0-b[i+2]);
      sum+=diff;lit+=Number(diff>=7);white+=Number(Math.min(r,g,b0)>220);n++;
    }
    return {change:sum/n,lit:lit/n,white:white/n};
  }
  try{
    for(const u of parts)u.uTime=time;
    const full=frame(),still=delta(full,frame());
    if(pulse){
      for(const u of parts)u.uShaftGlow404=silent;
      return {still,pulse:delta(full,frame())};
    }
    floor.uShaftFlux404=off;
    const noPlate=frame();
    for(const u of parts)u.uShaftFlux404=off;
    const dark=frame();
    for(const u of parts)u.uShaftFlux404=flux;
    time.value+=3.28;
    return {still,flux:flux.value.toArray(),floor:delta(full,noPlate),gems:delta(noPlate,dark),
      motion:delta(full,frame())};
  }finally{
    for(const u of parts){u.uShaftFlux404=flux;u.uTime=clock;u.uShaftGlow404=event;}
    drawGold();
  }
}

async function inspect(browser,phone,reduced){
  const viewport=phone?{width:393,height:852}:{width:1120,height:700};
  const page=await browser.newPage({viewport,isMobile:phone,hasTouch:phone,deviceScaleFactor:1,
    reducedMotion:reduced?'reduce':'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|context lost/i.test(m.text()))errors.push(m.text().slice(0,300));});
  try{
    // Run the normal application loop. Frame counts below refer to simulation
    // time, including when the graphics driver compiles a shader for the first time.
    await page.addInitScript(()=>{
      let seed=221;
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      const raf=requestAnimationFrame;
      let t=250;
      performance.now=()=>t;
      window.requestAnimationFrame=fn=>fn.name==='tick'?(window.drawGold=fn,1):raf(fn);
      window.advanceGold=n=>{while(n--){t+=50;drawGold(t);}};
    });
    await page.goto(url+'?quality='+(phone?'eco':'high')+'#view=shaftCrown');
    await page.waitForFunction(()=>window.__pureLand&&window.drawGold,null,{timeout:60000});
    const go=key=>page.evaluate(k=>{
      const {roam,visits402}=__pureLand;
      visits402.travel(roam.stops.find(d=>d.key===k));
      advanceGold(14);
    },key);
    const read=(n,scan=false)=>page.evaluate(([n,scan])=>{
      advanceGold(n);
      const {roam,view404}=__pureLand,t=roam.touch,u=__ground.material.uniforms;
      const g=__RT.renderer.getContext();
      const hit=t.query(),colours=new Set();
      if(scan)for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
        const s=t.query(i*.118,j*.118)?.shaft;
        if(!s)continue;
        const hue=s.stone.tint+(3*s.centre.x+5*s.centre.z)/14,k=(hue%7+7)%7;
        colours.add(s.stone.p.y< -3.1?__pillars.succession[k]:k);
      }
      return {age:u.uShaftGlow404.value.w,centre:u.uShaftGlow404.value.toArray(),
        stone:u.uShaftSource404.value.toArray(),cut:hit?.shaft?.stone.p.toArray(),
        target:hit?.type,colours:colours.size,count:t.state.count,last:t.state.type,
        label:document.getElementById('place').textContent,
        width:__UNDER.rt.width,height:__UNDER.rt.height,
        text:document.querySelector('#sutra .text').textContent,
        fov:view404().fov,error:g.getError(),lost:g.isContextLost()};
    },[n,scan]);
    for(const [key,cx,cz,verse] of [['shaftCrown',42,-14,'八楞具足'],['goldShaft',-14,-84,'映琉璃地'],['shaftPanel',-14,-84,'映琉璃地']]){
      // Also cover a direct link before the guide or API has been opened.
      if(key==='shaftCrown')await page.evaluate(()=>advanceGold(18));
      else await go(key);
      const a=await read(1,true);
      assert.equal(a.target,'shaft');assert.equal(a.age,-1);assert.equal(a.colours,7);
      const image=await page.evaluate(illumination,false);
      assert.deepEqual(image.flux,[1,reduced?0:1]);
      const noise=image.still.lit;
      assert(image.gems.lit>noise+.003,key+' unlit cuts');
      assert(image.still.white<.02,key+' white veil');
      if(key!=='shaftPanel')assert(image.floor.lit>noise+.006,key+' no light on the glass');
      if(reduced)assert(image.motion.lit<=noise+.001,key+' animated in reduced motion');
      else assert(image.motion.lit>noise+.02,key+' no shimmer');
      if(key==='shaftPanel'){
        assert(Math.abs(a.fov-(phone?40:27))<1,key+' framing');
        assert(Math.abs(a.cut[1]+7.282)<.001,'Missed first central jewel');
      }
      if(phone){
        if(key!=='shaftPanel')assert(a.fov>(key==='shaftCrown'?100:78),key);
        assert(a.width*a.height<=139000&&a.width>=240);
        await page.touchscreen.tap(viewport.width/2,viewport.height/2);
      }else await page.keyboard.press('e');
      const b=await read(10);
      assert.equal(b.count,a.count+1);assert.equal(b.last,'shaft');
      assert.deepEqual(b.centre.slice(0,3),[cx,cz,reduced?0:1]);
      assert.deepEqual(b.stone.slice(0,3),a.cut);
      if(key==='shaftPanel')assert.equal(b.stone[3],4,'Warm red central jewel');
      assert(b.age>=.45&&b.age<=.55);
      const response=await page.evaluate(illumination,true);
      assert(response.pulse.lit>response.still.lit+.005,key+' missing extra pulse');
      assert(response.pulse.white<.05,key+' pulse washed out the frame');
      const c=await read(73);
      assert.equal(c.age,-1,'extra pulse still active');
      assert.equal(c.label,a.label,'inspection passage was replaced');
      assert.equal(c.error,0);assert(!c.lost);
      await page.locator('#place').click();
      assert((await read(1)).text.includes(verse));
      await page.locator('#sutra').click();
      console.log(phone?'portrait':'desktop',reduced?'reduced':'normal',key,a.width,a.height,'seven colours, return and passage OK');
    }
    const before=await page.evaluate(()=>__pureLand.view404());
    await page.keyboard.down('w');
    const after=await page.evaluate(()=>{advanceGold(19);return __pureLand.view404();});
    await page.keyboard.up('w');
    assert(Math.hypot(after.x-before.x,after.z-before.z)>2);
    const walk=await read(2);assert.equal(walk.age,-1);assert.equal(walk.error,0);
    await go('softness');
    const f=await read(3);
    assert.equal(f.target,'silken');
    if(phone){
      assert(f.width<200,'the close view increased the whole world budget');
      await page.setViewportSize({width:viewport.height,height:viewport.width});
      // The viewport changes before the resize event reaches the game.
      // Wait for the landscape canvas before advancing the frozen clock.
      await page.waitForFunction(()=>{
        const canvas=__RT.renderer.domElement;
        return innerWidth>innerHeight&&canvas.width>canvas.height;
      });
      await go('shaftPanel');
      const side=await read(4);
      assert.equal(side.target,'shaft');assert(Math.abs(side.fov-27)<1);
      assert(side.width>side.height&&side.width*side.height<=139000);
    }
    await go('spring');assert.notEqual((await read(2)).target,'shaft');
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{
    await inspect(browser,false,false);
    await inspect(browser,true,false);
    await inspect(browser,true,true);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
