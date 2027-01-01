// node tests/browser/test-lands.cjs [index.html or HTTPS URL] [optional screenshot directory]
// Real WebGL, keyboard, touch, guide preview, passage and all ten directions.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const [source=path.join(__dirname,'../../index.html'),folder]=process.argv.slice(2);
const href=/^https?:/.test(source)?source:pathToFileURL(path.resolve(source)).href;
if(folder)fs.mkdirSync(folder,{recursive:true});
async function run(browser,name,width,height,touch,quiet){
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,
    reducedMotion:quiet?'reduce':'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message.slice(0,384)));
  page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|context lost/i.test(m.text()))errors.push(m.text().slice(0,320));});
  try{
    await page.addInitScript(()=>{
      let ms=0,seed=404;
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      const raf=requestAnimationFrame;
      performance.now=()=>ms;
      window.requestAnimationFrame=fn=>fn.name==='tick'?(window.frame=fn,1):raf(fn);
      window.advance=n=>{for(let i=0;i<n;i++){ms+=100;window.frame(ms);}};
    });
    const url=new URL(href);url.searchParams.set('quality',touch?'eco':'high');url.hash='view=tenLands';
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__pureLand?.roam.ready()&&window.frame,null,{timeout:60000});
    const sample=n=>page.evaluate(async n=>{
      // Keep the fixed simulation clock, but let the graphics driver present
      // the long dwell sequences instead of queuing hundreds of full frames.
      while(n>12){advance(12);n-=12;await new Promise(requestAnimationFrame);}
      advance(n);
      const {fruitCanopy404:f,roam,visits402}=__pureLand,gl=__RT.renderer.getContext();
      if(gl.isContextLost()||gl.getError())throw Error('WebGL error');
      const e=f.state()[0];
      return {held:e?.held,remaining:e?.remaining,hasLand:e?.hasLand,t:e?.age,key:e?.serial,dir:e?.direction,slot:e?.slot,life:e?.life,
        visible:[...f.meshes,f.realm].map(o=>o.visible),hit:roam.touch.query()?.type,
        prompt:document.querySelector('#h-action-name').textContent,
        passage:visits402.passage()?.[0],menu:document.querySelector('#journey').open};
    },n);
    const capture=async i=>{
      if(!folder)return;
      // The canvas discards its buffer after presentation. Read it in
      // the same task as the render, without advancing the game clock.
      const bytes=await page.evaluate(()=>{
        window.frame(performance.now());
        return __RT.renderer.domElement.toDataURL('image/png').split(',')[1];
      });
      fs.writeFileSync(path.join(folder,name+i+'.png'),Buffer.from(bytes,'base64'));
    };
    const start=await sample(45);
    assert(start.hasLand&&!start.held&&start.remaining<18);
    assert.equal(start.dir,0,JSON.stringify(start));
    assert.equal(start.slot,0);assert(start.t>3.3&&start.t<5.1);
    assert(start.visible.every(Boolean));assert.equal(start.hit,'realm',JSON.stringify(start));
    assert.equal(start.passage,'tenLands404');
    assert.match(start.prompt,/東方.*轉觀十方/);
    await capture(0);
    if(folder){
      await page.locator('#arrival404').waitFor({state:'hidden'});
      await page.screenshot({path:path.join(folder,name+'-hud.png')});
    }
    // Step without invoking any privileged gameplay or camera functions.
    const expected=['東方','南方','西方','北方','東南方','西南方','西北方','東北方','上方','下方'];
    for(let i=1;i<=10;i++){
      if(i===5)await page.locator('#h-interact')[touch?'tap':'click']();
      else if(touch)await page.touchscreen.tap(Math.round(width/2),Math.round(height/2));
      else await page.keyboard.press('e');
      const e=await sample(10);
      assert.equal(e.key,start.key);assert.equal(e.dir,i%10,JSON.stringify([name,i,e]));
      assert(e.prompt.includes(expected[i%10]));assert.equal(e.hit,'realm');
      if(i<10)await capture(i);
    }
    const end=await sample(60);
    assert(end.t>20&&end.t<21.3&&end.key===start.key);
    // Each manual turn restarts the 9.6 s timer. Only seven seconds
    // have elapsed since the final turn. Automatic turns are checked below.
    assert.equal(end.dir,0);
    // Touch directly renews the flower. Keyboard navigation alone need
    // not keep one alive in the absence of a real pointer or finger.
    assert(!end.held);
    assert(touch?end.remaining>11:end.remaining<1);
    const dissolve=await sample(Math.ceil(end.remaining*10)+5);
    assert.notEqual(dissolve.hit,'realm');
    const next=await sample(77);
    assert(next.key>start.key&&next.t>3.27&&next.visible.every(Boolean),JSON.stringify(next));
    assert.equal(next.dir,(dissolve.dir+1)%10);
    const mouse=async(x,y)=>{await page.mouse.move(width*x,height*y);return sample(1);};
    const held=(e,key)=>{
      assert(e.held&&e.key===key&&Math.abs(e.remaining-18)<.001,JSON.stringify(e));
    };
    if(!touch){
      // A real pointer is required. Stay beyond a full cycle, retain both
      // manual and automatic navigation, leave and return before expiry.
      held(await mouse(.5,.5),next.key);
      const watched=await sample(242);held(watched,next.key);assert.notEqual(watched.dir,next.dir);
      await sample(8);await page.keyboard.press('e');
      const turned=await sample(1);held(turned,next.key);assert.notEqual(turned.dir,watched.dir);
      const left=await mouse(.03,.7);assert(!left.held&&Math.abs(left.remaining-18)<.001);
      const waiting=await sample(118);assert(Math.abs(waiting.remaining-6.2)<.001);
      held(await mouse(.5,.23),next.key);
      // A dialog over the flower must stop the dwell. Locking the pointer
      // aims through the centre even though the last cursor was off target.
      await page.keyboard.press('m');const menu=await sample(2);assert(menu.menu&&!menu.held);
      await page.keyboard.press('m');await mouse(.03,.7);await page.keyboard.press('p');
      await page.waitForFunction(()=>document.pointerLockElement?.tagName==='CANVAS');
      held(await sample(2),next.key);
      await page.keyboard.down('ArrowRight');const away=await sample(19);
      await page.keyboard.up('ArrowRight');
      assert(away.key===next.key&&!away.held&&!away.visible.some(Boolean),JSON.stringify(away));
      await page.keyboard.down('ArrowLeft');const again=await sample(19);
      await page.keyboard.up('ArrowLeft');held(again,next.key);
      await page.evaluate(()=>document.exitPointerLock());
      await page.waitForFunction(()=>!document.pointerLockElement);
      const released=await sample(1);assert(!released.held&&Math.abs(released.remaining-18)<.001);
      const before=await sample(179);assert.equal(before.key,next.key);assert.equal(before.hit,'realm');
      const after=await sample(2);assert.equal(after.key,next.key);assert.notEqual(after.hit,'realm');
      assert.notEqual((await sample(28)).key,next.key);
    }else{
      // Keep a genuine finger down beyond a normal cycle, then lift it.
      const cdp=await page.context().newCDPSession(page);
      const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
      await send('touchStart',[{x:width*.5,y:height*.5}]);
      held(await sample(1),next.key);
      const longPress=await sample(236);held(longPress,next.key);
      assert.equal(longPress.dir===next.dir,quiet);
      await send('touchEnd',[]);await cdp.detach();
      const up=await sample(2);assert(!up.held&&Math.abs(up.remaining-18)<.001,JSON.stringify(up));
    }
    // Both views of the canopy, visited one at a time as a direct link does.
    const go=async sel=>{
      if(touch&&await page.evaluate(()=>__pureLand.roam.immersed)){
        // A stationary long press can leave the HUD resting. Wake it
        // without selecting the tree behind the hidden Journey control.
        const cdp=await page.context().newCDPSession(page);
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:width*.7,y:height*.3}]});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
        await cdp.detach();
        assert(!await page.evaluate(()=>__pureLand.roam.immersed));
      }
      return page.locator(sel)[touch?'tap':'click']();
    };
    for(const key of ['fruitLight','tenLands']){
      await page.evaluate(k=>__pureLand.visits402.travel(__pureLand.roam.directory.find(d=>d.key===k)),key);
      const land=key==='tenLands';
      if(!land){
        // Travel starts the flower opening. Its outer beads can be
        // targeted only when the full canopy has unfurled (3.27 s).
        const pure=await sample(36);
        assert(!pure.menu&&!pure.held);assert.notEqual(pure.hit,'realm');
        await capture('-pure');
        if(!touch){
          held(await mouse(.5,.25),pure.key);
          assert.equal(await page.textContent('#h-action-name'),'留觀花蓋');
          await page.keyboard.press('e');
          assert.equal(await page.evaluate(()=>__pureLand.roam.touch.state.type),'canopy');
          held(await sample(237),pure.key);
          held(await mouse(.603,.355),pure.key); // lone turquoise pendant
          const gap=await mouse(.48,.375);assert(!gap.held&&Math.abs(gap.remaining-18)<.001);
          assert.equal(await page.textContent('#h-action-name'),'寶樹');
          assert(!(await sample(13)).held);
        }else if(!quiet){
          await page.touchscreen.tap(Math.round(width*.5),Math.round(height*.269));
          held(await sample(1),pure.key);
          assert.equal(await page.evaluate(()=>__pureLand.roam.touch.state.type),'canopy');
          assert(!await page.isVisible('#h-actions'),'The canopy cannot open the tree wheel behind it');
          const lift=await sample(2);assert(!lift.held&&lift.remaining>17.8);
        }
      }
      // The open guide holds the focus and the scene behind it goes on.
      await go('#journeyBtn');
      const preview=await sample(50);
      assert(preview.menu&&!preview.held,JSON.stringify(preview));
      assert.deepEqual(preview.visible,[true,true,land]);assert.equal(preview.hasLand,land);
      assert.equal(preview.slot,0);assert.equal(preview.dir,land?0:null);
      assert.equal(preview.passage,land?'tenLands404':'treesI');
      if(!land)await page.keyboard.press('m');
    }
    await page.keyboard.press('m');
    const back=await sample(4);
    assert(!back.menu);assert.equal(back.hit,'realm');
    await page.evaluate(()=>{location.hash='view=panorama';});
    await page.waitForFunction(()=>__pureLand.visits402.passage()?.[0]!=='tenLands404');
    const clear=await sample(3);
    assert.notEqual(clear.hit,'realm');assert.notEqual(clear.key,back.key);
    assert.deepEqual(errors,[]);
    console.log(name,'ten directions, plain petals, dwell, renewal, release, guide and exit OK');
  }finally{
    await page.close();
    if(errors.length)console.error(name,errors.slice(0,3));
  }
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--no-first-run']});
  try{
    await run(browser,'desktop',1440,900,false,false);
    await run(browser,'phone',390,844,true,false);
    await run(browser,'quiet',844,390,true,true);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
