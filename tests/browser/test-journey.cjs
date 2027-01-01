// NODE_PATH=... node tests/browser/test-journey.cjs [screenshots] [other-html]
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
      const roam=__pureLand.roam;
      return {left:r.left,top:r.top,bg:s.backgroundColor,blur:s.backdropFilter,filter:s.filter,
       ids:Array.from(panel.querySelectorAll('[data-sight]'),e=>e.dataset.sight),
       cut:Array.from(panel.querySelectorAll('[data-sight] small')).filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent),
       stops:roam.directory.map(d=>[d.key,d.name]),
       w:panel.scrollWidth-panel.clientWidth,h:panel.scrollHeight-panel.clientHeight};
    });
    assert(await open());assert.equal(ui.blur,'none');assert.equal(ui.filter,'none');assert.equal(ui.bg,'rgba(0, 0, 0, 0)');
    // One entry per main sight, and still every stop of the world.
    assert(ui.ids.length>=20&&ui.ids.length<=40&&ui.ids.length===new Set(ui.ids).size);assert(ui.stops.length>=130);
    assert(ui.w<3&&ui.h<3,JSON.stringify([id,ui.w,ui.h]));
    assert(ui.left>width*.51||ui.top>height*.51,'centre covered by drawer');
    if(width>380)assert.deepEqual(ui.cut,[],'a description is cut');
    await screenshot('guide');
    const entry=k=>'#journey button[data-sight="'+k+'"]';
    const search=q=>page.fill('#journeyFind404',q);
    const tour=()=>page.evaluate(()=>__pureLand.tour404.state);
    const visible=()=>page.locator('#journey [data-sight]:visible').count();
    if(!touch){
      await page.locator('#journeyPeek404').hover();await page.mouse.down();
      assert(await page.locator('#journey').evaluate(el=>getComputedStyle(el).opacity==='0'));
      await page.mouse.up();
      assert(await page.locator('#journey').evaluate(el=>el.open&&getComputedStyle(el).opacity==='1'));
    }
    await page.selectOption('#journeyGroup404','poolsSights');assert(await visible()<ui.ids.length);
    await page.selectOption('#journeyGroup404','');
    await search('不存在景點');assert(await page.isVisible('#journeyEmpty404'));await go('#journeyAll404');
    assert.equal(await visible(),ui.ids.length);
    for(const [q,k] of [['黄金柱','ground'],['两位行走菩萨','walkers'],['树上花果','visions'],['十方佛國土','visions'],
      ['小花盖','visions'],['八楞','ground'],['宋式观世音','westHall'],['彌勒','eastHall'],['光中现佛','pond'],
      ['菩萨闻法','listen'],['地面讲课','listen'],['观音菩萨','listen']]){
      await search(q);assert(await page.isVisible(entry(k)),q);
    }
    await search('琉璃光');assert((await page.innerText(entry('ground'))).includes('琉璃散彩'));
    await search('往下看');assert((await page.innerText(entry('ground'))).includes('俯看金幢'));
    await search('金幢寶窗');assert((await page.innerText(entry('ground'))).includes('如意寶窗'));
    for(const q of ['金幢寶飾','柱身寶石','黄金柱侧面宝石','宝石特写']){
      await search(q);assert((await page.innerText(entry('ground'))).includes('金幢寶飾'),q);
    }
    // Search goes to the speaker, not just to the first court of the tour.
    for(const [q,title] of [['文殊慈颜','文殊慈顏'],['普贤眼神','普賢慈顏'],['普賢慈顏','普賢慈顏'],
      ['淨行品','文殊菩薩'],['普賢行願品','普賢菩薩'],['普贤菩萨','普賢菩薩'],['白象','普賢菩薩'],['青狮','文殊菩薩'],['文殊','文殊菩薩']]){
      await search(q);assert((await page.innerText(entry('listen'))).includes(title),q);
    }
    await go(entry('listen'));
    await wait(()=>__pureLand.tour404.state?.phase==='rest'&&__pureLand.tour404.state.key==='wenshu');
    await wait(()=>__pureLand.roam.touch.query()?.site?.group?.speaker==='wenshu');
    await go('#tourNext404');
    await wait(()=>__pureLand.tour404.state?.phase==='rest'&&__pureLand.tour404.state.key==='puxian');
    await wait(()=>__pureLand.roam.touch.query()?.site?.group?.speaker==='puxian');
    await go('#tourStop404');await waitFrame();
    const interact=()=>touch?go('#h-interact'):key('e');
    await interact();await go('[data-action="enter"]');
    await wait(()=>__pureLand.hallWind404.state.manual&&__pureLand.hallWind404.state.site?.group?.speaker==='puxian');
    assert.equal((await state()).target,'hearBodhi');
    await interact();await go('[data-action="settings"]');await go('#h-journey');
    assert.equal(await page.evaluate(()=>__pureLand.hearing523.snapshot().state),'paused');
    // A detail starts the tour at that detail. The drawer makes way.
    await search('彌勒慈顏');await screenshot('search');await go(entry('eastHall'));
    await wait(()=>__pureLand.tour404.state?.phase==='rest');
    assert(!(await open()));assert.equal((await tour()).key,'maitreyaFace');assert(Math.abs((await state()).x-181)<1);
    const bar=await page.locator('#tour404').boundingBox();
    assert(bar.height<=48&&bar.x>=0&&bar.x+bar.width<=width&&bar.y+bar.height<=height,JSON.stringify(bar));
    assert(!(await page.isVisible('#sutra'))&&!(await page.isVisible('#tip')));await screenshot('tour');
    // Fly on, then take the world back in the middle of the flight.
    await go('#tourNext404');await wait(()=>__pureLand.tour404.state?.phase==='move');await page.waitForTimeout(700);
    await screenshot('flight');
    if(touch)await page.touchscreen.tap(width*.7,height*.4);else await key('ArrowUp');
    assert.equal(await tour(),null);assert(!(await page.isVisible('#tour404')));
    const held=await state();await page.waitForTimeout(300);const later=await state();
    assert(Math.hypot(held.x-later.x,held.y-later.y,held.z-later.z)<1.5);
    if(!touch)await key('Escape');
    if(await page.isVisible('#settings404'))await page.keyboard.press('Escape');
    await page.evaluate(()=>document.exitPointerLock?.());await wait(()=>!document.pointerLockElement);
    // Esc ends the tour and nothing else.
    await go('#journeyBtn');await go(entry('tree'));await wait(()=>__pureLand.tour404.state?.phase==='rest');
    if(!touch){await key('Escape');assert.equal(await tour(),null);assert(!(await page.isVisible('#settings404')));}
    else{await go('#tourStop404');assert.equal(await tour(),null);}
    assert.equal((await state()).x,192);
    // The offering opens its own ceremony instead of a tour.
    await go('#journeyBtn');await go(entry('homage'));await wait(()=>__pureLand.ceremony404.active);
    assert.equal(await tour(),null);await go('#exitVow404');await wait(()=>!__pureLand.ceremony404.active);
    // Direct links go to one stop, without a tour.
    await page.evaluate(()=>{location.hash='view=balcony';});await wait(()=>__pureLand.view404().y>14);assert.equal(await tour(),null);
    // Click the scene beside the open drawer to roam.
    await go('#journeyBtn');await dismiss();assert(!(await open()));
    if(!touch&&!drag){
      await wait(()=>!!document.pointerLockElement);
      const yaw=(await state()).yaw;
      await page.mouse.move(width*.6,height*.48,{steps:5});await waitFrame();
      assert(Math.abs((await state()).yaw-yaw)>.001);
      await key('m');await wait(()=>!document.pointerLockElement&&document.querySelector('#journey').open);
      await key('m');assert(!(await open()));
    }else assert.equal(await page.evaluate(()=>!!document.pointerLockElement),false);
    assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>history404.length),stages.length);
    console.log(id,ui.stops.length,'stops in',ui.ids.length,'sights, search, tour, stopping midway, links and release OK');
  }catch(e){
    console.error(id,errors.slice(0,4));await page.screenshot({path:path.join(directory||'/tmp',id+'-failure.png')}).catch(()=>{});throw e;
  }finally{await page.close();}
}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{for(const p of [[1420,868,false],[393,852,true],[844,390,true],[1056,742,false,true]])await run(b,...p);}
  finally{await b.close();}
})().catch(e=>{console.error(e.stack?.slice(0,865));process.exitCode=1;});
