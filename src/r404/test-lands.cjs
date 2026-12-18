// node src/r404/test-lands.cjs [index.html or HTTPS URL] [optional screenshot directory]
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
    const sample=n=>page.evaluate(n=>{
      advance(n);
      const {fruitCanopy404:f,roam,visits402}=__pureLand,gl=__RT.renderer.getContext();
      if(gl.isContextLost()||gl.getError())throw Error('WebGL error');
      const e=f.state()[0];
      return {t:e?.age,key:e?.serial,dir:e?.direction,slot:e?.slot,life:e?.life,
        visible:f.meshes.map(o=>o.visible),hit:roam.touch.query()?.type,
        prompt:document.querySelector('#actText404').textContent,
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
    assert.equal(start.dir,0,JSON.stringify(start));
    assert.equal(start.slot,0);assert(start.t>3.3&&start.t<5.1);
    assert(start.visible.every(Boolean));assert.equal(start.hit,'realm',JSON.stringify(start));
    assert.equal(start.passage,'tenLands404');
    assert.match(start.prompt,/東方.*轉觀十方/);
    await capture(0);
    if(folder)await page.screenshot({path:path.join(folder,name+'-hud.png')});
    // Step without invoking any privileged gameplay or camera functions.
    const expected=['東方','南方','西方','北方','東南方','西南方','西北方','東北方','上方','下方'];
    for(let i=1;i<=10;i++){
      if(i===5)await page.locator('#act404')[touch?'tap':'click']();
      else if(touch)await page.touchscreen.tap(Math.round(width/2),Math.round(height/2));
      else await page.keyboard.press('e');
      const e=await sample(10);
      assert.equal(e.key,start.key);assert.equal(e.dir,i%10,JSON.stringify([name,i,e]));
      assert(e.prompt.includes(expected[i%10]));assert.equal(e.hit,'realm');
      if(i<10)await capture(i);
    }
    const end=await sample(60);
    assert(end.t>20&&end.t<21.3&&end.key===start.key);
    assert.equal(end.dir,quiet?0:1);
    const dissolve=await sample(14);
    assert.notEqual(dissolve.hit,'realm');
    const next=await sample(77);
    assert(next.key>start.key&&next.t>3.27&&next.visible.every(Boolean),JSON.stringify(next));
    assert.equal(next.dir,(end.dir+1)%10);
    // Selecting the macro view while the open journey panel holds focus
    // must also show the correct scene behind the non-blurred backdrop.
    const go=sel=>page.locator(sel)[touch?'tap':'click']();
    await go('#journeyBtn');
    for(const key of ['fruitLight','tenLands']){
      await go('#journey [data-view="'+key+'"]');
      const preview=await sample(50);
      assert(preview.menu&&preview.visible.every(Boolean),JSON.stringify(preview));
      assert.equal(preview.slot,0);assert.equal(preview.dir,0);
      assert.equal(preview.passage,key==='tenLands'?'tenLands404':'treesI');
    }
    await page.keyboard.press('m');
    const back=await sample(4);
    assert(!back.menu);assert.equal(back.hit,'realm');
    await page.evaluate(()=>{location.hash='view=panorama';});
    await page.waitForFunction(()=>__pureLand.visits402.passage()?.[0]!=='tenLands404');
    const clear=await sample(3);
    assert.notEqual(clear.hit,'realm');assert.notEqual(clear.key,back.key);
    assert.deepEqual(errors,[]);
    console.log(name,'10 directions, vase socket, full hold, next bloom, live guide and exit OK');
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
