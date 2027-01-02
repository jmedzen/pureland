// Chrome/WebGL check. Pass an optional path to a staged standalone build.
'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../../index.html'))).href;

// Read the actual framebuffer with the clock held still. Isolate the
// footprint received by the glass from emission in the cuts and from E.
// Substitute local uniforms only. Time in the rest of the world stays put.
function illumination(mode){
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
    if(mode==='pulse'){
      for(const u of parts)u.uShaftGlow404=silent;
      return {still,pulse:delta(full,frame())};
    }
    floor.uShaftFlux404=off;
    const noPlate=frame();
    if(mode==='plate')return {still,floor:delta(full,noPlate)};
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

// Check the composited frame. A column can be in the draw list yet lose
// its gold entirely to depth attenuation or the glow above the glass.
function depthCoverage(){
  const {berylCycle519:cycle}=__pureLand;
  cycle.at(0);advanceGold(10);
  const {x,y,z,pitch,yaw,fov}=__pureLand.view404();
  const g=__RT.renderer.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight;
  const rgb=new Uint8Array(4*w*h);
  g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,rgb);
  cycle.at(null);
  const focal=.5*h/Math.tan(fov*Math.PI/360);
  const c=Math.cos(yaw),s=Math.sin(yaw),up=Math.cos(pitch),down=-Math.sin(pitch);
  const samples=[];
  // Project squares inside each of the four nearest shafts. readPixels
  // measures from the bottom left. A surface cord can cross one sample,
  // so check the minimum, rather than averaging over all four columns.
  for(const depth of [32,44,53,64,72]){
    for(const X of [-28,-14])for(const Z of [-98,-84]){
      const dx=X-x,dz=Z-z,along=dx*s+dz*c;
      const scale=focal/((depth+y)*down-along*up);
      const u=Math.round(w/2+(dx*c-dz*s)*scale);
      const v=Math.round(h/2-((depth+y)*up+along*down)*scale);
      const r=Math.round(1.13*scale);
      let n=0,gold=0;
      for(let j=v-r;j<=v+r;j++)for(let i=u-r;i<=u+r;i++){
        if(i<0||j<0||i>=w||j>=h)continue;
        const k=4*(j*w+i);
        if(rgb[k]>rgb[k+2]+7&&rgb[k+1]>75)gold++;
        n++;
      }
      samples.push({X,Z,depth,n,gold:gold/n});
    }
  }
  return samples;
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
    for(const [key,cx,cz,verse] of [['shaftCrown',42,-14,'八楞具足'],['goldShaft',-14,-84,'映琉璃地'],
      ['shaftArch',-14,-84,'映琉璃地'],['shaftPanel',-14,-84,'映琉璃地'],['shaftJewel',-14,-84,'映琉璃地']]){
      const arch=key==='shaftArch',detail=key==='shaftJewel',side=arch||detail||key==='shaftPanel';
      // Also cover a direct link before the guide or API has been opened.
      if(key==='shaftCrown')await page.evaluate(()=>advanceGold(18));
      else await go(key);
      const a=await read(1,true);
      assert.equal(a.target,'shaft');assert.equal(a.age,-1);
      if(arch)assert(a.colours>=1,'Missing arch jewel');
      else if(detail)assert(a.colours>=3,'Macro lost the flanking stones');
      else assert.equal(a.colours,7);
      const image=await page.evaluate(illumination,'all');
      assert.deepEqual(image.flux,[1,reduced?0:1]);
      const noise=image.still.lit;
      assert(image.gems.lit>noise+.003,key+' unlit cuts');
      assert(image.still.white<.02,key+' white veil');
      if(!side)assert(image.floor.lit>noise+.006,key+' no light on the glass');
      if(reduced)assert(image.motion.lit<=noise+.001,key+' animated in reduced motion');
      else assert(image.motion.lit>noise+.02,key+' no shimmer');
      if(side){
        if(arch||detail)assert.equal(a.label,arch?'如意寶窗':'金幢寶飾');
        const angle=arch?(phone?22.4:9.2):detail?(phone?15.3:9.5):(phone?40:27);
        assert(Math.abs(a.fov-angle)<1,key+' framing '+a.fov);
        assert(Math.abs(a.cut[1]+(arch?1.642:7.282))<.001,'Missed first central jewel');
        // The selected column must not dither between filigree and
        // simplified glass at the mobile LOD boundary.
        const full=await page.evaluate(([x,z])=>{
          const m=__pillars.body,a=m.instanceMatrix.array;
          for(let i=0;i<m.count;i++)if(a[16*i+12]===x&&a[16*i+14]===z)return m.instanceColor.getX(i);
        },[cx,cz]);
        assert.equal(full,1,'First pendant must use the complete mount');
      }
      if(phone){
        if(!side)assert(a.fov>(key==='shaftCrown'?100:78),key);
        assert(a.width*a.height<=139000&&a.width>=240);
        await page.touchscreen.tap(viewport.width/2,viewport.height/2);
      }else await page.keyboard.press('e');
      const b=await read(10);
      assert.equal(b.count,a.count+1);assert.equal(b.last,'shaft');
      assert.deepEqual(b.centre.slice(0,3),[cx,cz,reduced?0:1]);
      assert.deepEqual(b.stone.slice(0,3),a.cut);
      if(side)assert.equal((b.stone[3]%7+7)%7,4,'Warm red central jewel');
      assert(b.age>=.45&&b.age<=.55);
      const response=await page.evaluate(illumination,'pulse');
      assert(response.pulse.lit>response.still.lit+.005,key+' missing extra pulse');
      assert(response.pulse.white<.05,key+' pulse washed out the frame');
      const c=await read(73);
      assert.equal(c.age,-1,'extra pulse still active');
      assert.equal(c.label,a.label,'inspection passage was replaced');
      assert.equal(c.error,0);assert(!c.lost);
      await page.locator('#place').click();
      assert((await read(1)).text.includes(verse));
      await page.locator('#sutra').click();
      console.log(phone?'portrait':'desktop',reduced?'reduced':'normal',key,a.width,a.height,a.colours,'colours, return and passage OK');
    }
    // Walk into the close view and stay long enough for the lotus under
    // the visitor's feet to open. The mount stays clear until we look up.
    const seat=await page.evaluate(()=>{
      const {roam,visits402}=__pureLand;
      const stop=roam.stops.find(d=>d.key==='shaftJewel');
      const flower=__flowers.parent.getObjectByName('足下寶蓮 · 立處');
      for(let i=0;i<=40;i++){
        visits402.travel({...stop,z:stop.z+(40-i)*.084},'glide');
        advanceGold(1);
      }
      advanceGold(72);
      const inspecting=flower.visible;
      visits402.travel({...stop,shaftFrame:null,pitch:0},'glide');
      advanceGold(3);
      const up=flower.visible;
      const walk={...stop,key:'beryl',shaftFrame:null};
      visits402.travel({...walk,pitch:-1.46},'glide');advanceGold(5);
      const down=flower.visible;
      visits402.travel({...walk,pitch:-.25},'glide');advanceGold(5);
      return [inspecting,up,down,flower.visible];
    });
    assert.deepEqual(seat,[false,true,false,true],'Standing lotus must clear the view, then return');
    await go('shaftDepth');
    const depth=await read(4);
    assert.equal(depth.label,'俯看金幢');
    assert.equal(depth.error,0);
    if(phone)assert(depth.width>=170&&depth.width*depth.height<=88000);
    const samples=await page.evaluate(depthCoverage);
    for(const p of samples)assert(p.n>100&&p.gold>.2,'Lost gold in the lower windows '+JSON.stringify(p));
    console.log('Lower shafts',samples.length,'regions, minimum gold fraction',Math.min(...samples.map(p=>p.gold)).toFixed(2));
    // This is the gap between four crowns. A valid palette alone does
    // not prove that any rays reach the glass at standing height.
    const coverage=[];
    for(let i=0;i<7;i++){
      const motif=await page.evaluate(i=>{
        const b=__pureLand.berylCycle519;
        b.setEnabled(false,i);advanceGold(2);return b.state().motif;
      },i);
      const {floor,still}=await page.evaluate(illumination,'plate');
      assert(floor.lit>still.lit+.14&&floor.change>still.change+5,motif+' missing between pillars');
      assert(floor.white<.02,motif+' washed out the settings');
      coverage.push(floor.lit-still.lit);
    }
    await page.evaluate(()=>__pureLand.berylCycle519.setEnabled(true));
    console.log('Seven glass motifs between pillars, minimum coverage',Math.min(...coverage).toFixed(2));
    await go('shaftJewel');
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
    await go('berylLight');
    const light=await read(2);
    assert.equal(light.target,'shaft','Can reach the centre from above the light');
    const colours=await page.evaluate(()=>{
      const b=__pureLand.berylCycle519,ground=__ground.material.uniforms;
      const weights=()=>[...ground.uBerylForm527.value.toArray(),...ground.uBerylFringe527.value.toArray()];
      const control=document.getElementById('berylMotif527'),samples=[];
      const select=n=>{
        control.value=String(n);
        control.dispatchEvent(new Event('change',{bubbles:true}));
        advanceGold(2);
      };
      for(let i=0;i<7;i++){
        select(-1);
        b.at(i*b.STEP+b.HOLD+b.FADE*.5);
        const mix=weights();
        b.at(null);select(i);
        samples.push({mix,fixed:weights(),state:b.state()});
      }
      select(-1);
      return {samples,auto:b.state(),count:control.options.length,cycle:__pureLand.roam.berylCycle};
    });
    assert.equal(colours.count,8);
    assert.equal(new Set(colours.samples.map(s=>s.state.motif)).size,7);
    for(const [i,s] of colours.samples.entries()){
      assert.equal(s.mix[i],.5);assert.equal(s.mix[(i+1)%7],.5);
      assert.equal(s.fixed[i],1);assert.equal(s.fixed.reduce((a,b)=>a+b),1);
      assert.equal(s.state.index,i);assert.equal(s.state.enabled,false);
    }
    assert(colours.auto.enabled&&colours.cycle);
    if(reduced)assert.equal(colours.auto.index,0);
    // Hold the same palette and location, then remove the special lens.
    // Ordinary free flight must retain the light after leaving the tour.
    await page.evaluate(()=>{__pureLand.berylCycle519.at(0);advanceGold(3);});
    const framed=await page.evaluate(illumination,'plate');
    const inspection=await page.evaluate(()=>{
      const {roam,visits402}=__pureLand;
      const stop=roam.stops.find(d=>d.key==='berylLight');
      visits402.travel({...stop,key:'beryl'});advanceGold(15);
      return __ground.material.uniforms.uShaftInspect527.value;
    });
    assert.equal(inspection,0);
    const free=await page.evaluate(illumination,'plate');
    assert(free.floor.lit>free.still.lit+.23,'Missing light in free flight');
    assert(free.floor.change>framed.floor.change*.6,'Light collapsed outside the tour');
    await page.evaluate(()=>__pureLand.berylCycle519.at(null));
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
