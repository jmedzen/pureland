// NODE_PATH=... node src/r404/test-journey.cjs [screenshots] [other-html]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const directory=process.argv[2],url=pathToFileURL(path.resolve(process.argv[3]||path.resolve(__dirname,'../../index.html'))).href;
if(directory)fs.mkdirSync(directory,{recursive:true});
async function run(browser,width,height,touch,drag=false){
  const id=width+'x'+height+(drag?'-drag':''),errors=[];
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
  try{
    page.on('pageerror',e=>errors.push(String(e).slice(0,200)));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,130));});
    await page.addInitScript(d=>{
      if(d)localStorage.setItem('pureland.mouse.v1','drag');
      window.history404=[];
      new MutationObserver(records=>{for(const m of records)if(m.target.id==='loading404'){
        history404.push([+m.target.getAttribute('aria-valuenow'),m.target.getAttribute('aria-valuetext')]);
      }}).observe(document,{subtree:true,attributes:true,attributeFilter:['aria-valuenow']});
    },drag);
    const go=async sel=>touch?page.locator(sel).tap():page.locator(sel).click();
    const wait=(fn)=>page.waitForFunction(fn,null,{timeout:8000});
    const waitFrame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    const key=k=>page.keyboard.press(k);
    const screenshot=async suffix=>{if(directory)await page.screenshot({path:path.join(directory,id+'-'+suffix+'.png')});};
    const state=()=>page.evaluate(()=>__pureLand.view404());
    const open=()=>page.evaluate(()=>document.getElementById('journey').open);
    const dismiss=async()=>{if(touch)await page.touchscreen.tap(width*.45,height*.41);else await page.mouse.click(width/2,height*.5);};
    await page.goto(url+'?quality='+(touch?'eco':'high')+'#view=tree');
    if(directory){await wait(()=>window.history404?.some(([p])=>p>=19));await screenshot('load');}
    await page.waitForFunction(()=>window.__pureLand?.roam.ready()&&document.getElementById('arrival404').hidden);
    const stages=await page.evaluate(()=>history404);
    assert(stages.length>10&&stages.at(-1)[0]===100);
    for(const [i,[n,msg]] of stages.entries()){assert(msg.includes(n+'%'));if(i)assert(n>stages[i-1][0]);}
    if(touch)await go('#journeyBtn');else await key('m');
    await waitFrame();
    const ui=await page.evaluate(()=>{
      const panel=document.querySelector('#journey'),s=getComputedStyle(panel,'::backdrop'),r=panel.getBoundingClientRect();
      return {left:r.left,top:r.top,bg:s.backgroundColor,blur:s.backdropFilter,filter:s.filter,
       ids:Array.from(panel.querySelectorAll('[data-view]'),e=>e.dataset.view),
       w:panel.scrollWidth-panel.clientWidth,h:panel.scrollHeight-panel.clientHeight};
    });
    assert(await open());assert.equal(ui.blur,'none');assert.equal(ui.filter,'none');assert.equal(ui.bg,'rgba(0, 0, 0, 0)');
    assert(ui.ids.length>=120&&ui.ids.length===new Set(ui.ids).size);
    assert(ui.w<3&&ui.h<3,JSON.stringify([id,ui.w,ui.h]));
    assert(ui.left>width*.51||ui.top>height*.51,'centre covered by drawer');
    await screenshot('guide');
    const scene=k=>'#journey button[data-view="'+k+'"]';
    const choose=async k=>{
      await go(scene(k));await waitFrame();
      assert(await open(),k);
      assert.equal(await page.locator('#journey [aria-current=location]').getAttribute('data-view'),k);
      assert.equal(await page.evaluate(()=>!!document.pointerLockElement),false);
    };
    const before=await state();
    await choose('gallery');
    assert(Math.abs((await state()).x-(width<height?-3:0))<.05);await screenshot('loft');
    await choose('balcony');assert((await state()).y>14);
    await choose('panorama');assert(Math.abs((await state()).z-32)<.1);
    await screenshot('survey');
    if(!touch){
      await page.locator('#journeyPeek404').hover();await page.mouse.down();
      assert(await page.locator('#journey').evaluate(el=>getComputedStyle(el).opacity==='0'));
      await page.mouse.up();
      assert(await page.locator('#journey').evaluate(el=>el.open&&getComputedStyle(el).opacity==='1'));
    }
    await page.selectOption('#journeyGroup404','lotusStops');
    assert.equal(await page.locator('#journey [data-view]:visible').count(),9);await choose('pool3');
    await page.selectOption('#journeyGroup404','');
    await page.fill('#journeyFind404','不存在景點');
    assert(await page.isVisible('#journeyEmpty404'));await go('#journeyAll404');
    await page.fill('#journeyFind404','黄金柱');
    assert.equal(await page.locator('#journey [data-view]:visible').count(),3);
    await choose('shaftCrown');await choose('goldShaft');await choose('shaftPanel');
    await page.fill('#journeyFind404','两位行走菩萨');await choose('padmaPair');
    await page.fill('#journeyFind404','树上花果');await choose('tenLands');
    await page.fill('#journeyFind404','十方佛國土');await choose('tenLands');
    await page.fill('#journeyFind404','十方佛国土');await choose('tenLands');
    await page.fill('#journeyFind404','小花盖');await choose('fruitLight');
    await page.fill('#journeyFind404','八楞');await choose('shaftCrown');
    await page.fill('#journeyFind404','宋式观世音');await choose('songGuanyin');
    await page.fill('#journeyFind404','彌勒');await choose('maitreya');
    assert(Math.abs((await state()).x-173.5)<2);await screenshot('search');
    await page.fill('#journeyFind404','');await choose('net');await choose('tree');
    assert.equal((await state()).x,248);
    await dismiss();assert(!(await open()));
    await wait(()=>__pureLand.roam.ready());
    assert.equal((await state()).interactions,before.interactions);
    if(!touch&&!drag){
      await wait(()=>!!document.pointerLockElement);
      const yaw=(await state()).yaw;
      await page.mouse.move(width*.6,height*.48,{steps:5});await waitFrame();
      assert(Math.abs((await state()).yaw-yaw)>.001);
      await key('Escape');await wait(()=>!document.pointerLockElement);
      assert(!(await page.isVisible('#settings404')));
      await page.waitForTimeout(220);await page.mouse.click(width*.51,height*.43);
      await wait(()=>!!document.pointerLockElement);
      await key('m');await wait(()=>!document.pointerLockElement&&document.querySelector('#journey').open);
    }else{
      assert.equal(await page.evaluate(()=>!!document.pointerLockElement),false);
      await go('#journeyBtn');
    }
    await choose('maitreyaFace');await choose('streamers');
    if(touch)await go('#journeyClose404');else await key('Escape');
    await wait(()=>!document.querySelector('#journey').open);
    assert.equal(await page.evaluate(()=>!!document.pointerLockElement),false);
    await go('#journeyBtn');await choose('homage');await choose('approach');
    assert(!(await page.evaluate(()=>__pureLand.ceremony404.active)));
    await go('#journeyClose404');assert(!(await open()));
    assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>history404.length),stages.length);
    console.log(id,'all',ui.ids.length,'destinations indexed, persistent previews, search, click to play and release OK');
  }catch(e){
    console.error(id,errors.slice(0,4));await page.screenshot({path:path.join(directory||'/tmp',id+'-failure.png')}).catch(()=>{});throw e;
  }finally{await page.close();}
}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{for(const p of [[1420,868,false],[393,852,true],[844,390,true],[1056,742,false,true]])await run(b,...p);}
  finally{await b.close();}
})().catch(e=>{console.error(e.stack?.slice(0,865));process.exitCode=1;});
