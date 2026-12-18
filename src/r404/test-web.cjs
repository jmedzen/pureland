// NODE_PATH=/path/to/node_modules node src/r404/test-web.cjs [directory-for-screenshots]
// Needs playwright-core and Chrome. The game itself has no external dependencies.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const url=pathToFileURL(path.resolve(__dirname,'../../index.html')).href;
const output=process.argv[2];if(output)fs.mkdirSync(output,{recursive:true});
const glErrors=[],requests=[];
function logError(e){glErrors.push(e);console.error(String(e).slice(0,301));}
async function test(browser,mobile){
  const width=mobile?393:1440,height=mobile?852:900;
  const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1});
  await page.route('**/*',r=>{
    if(r.request().url().startsWith('file:'))return r.continue();
    requests.push(r.request().url());return r.abort();
  });
  page.on('pageerror',logError);
  page.on('console',msg=>{
    if(msg.type()==='error'||/webgl.*error|framebuffer|invalid_operation|context lost/i.test(msg.text()))logError(msg.text());
  });
  const id=mobile?'touch':'desktop';
  const state=()=>page.evaluate(()=>__pureLand.view404());
  const hit=selector=>mobile?page.locator(selector).tap():page.locator(selector).click();
  const click=async selector=>{
    await hit(selector);
    if(selector.includes('Stops button')){
      assert(await page.locator('#journey').isVisible());
      await hit('#journeyClose404');
    }
  };
  const key=code=>page.keyboard.press(code);
  const wait=ms=>page.waitForTimeout(ms);
  const shot=async name=>{
    if(output)await page.screenshot({path:path.join(output,id+'-'+name+'.png'),timeout:22000});
  };
  await page.goto(url);
  await page.waitForFunction(()=>window.__pureLand?.version);
  const version=Number(require('node:fs').readFileSync(path.join(__dirname,'../release.txt'),'utf8'));
  assert.equal(await page.evaluate(()=>__pureLand.version),version);
  assert.equal(await page.title(),'極樂世界 · 寶樹光庭 r'+version);
  assert.deepEqual(await page.locator('[data-release]').allTextContents(),Array(3).fill('R'+version));
  await wait(1400);await shot('start');
  const st=await state();
  assert.equal(st.low,mobile);assert.equal(st.started,false);assert.equal(st.baked,1);
  await click('#guide404');await shot('setup');
  await click('#fast404');assert.equal(await page.evaluate(()=>__pureLand.roam.quality),'fast');
  await click('#auto404');await click('#gi404');assert.equal((await state()).gi,0);
  await click('#gi404');await click('#dismiss404');
  if(!mobile){await click('#guide404');await click('#inputPage404');await click('#dragLook404');await click('#dismiss404');}
  await click('#roam404');
  await wait(1450);await shot('entry');
  const initial=await state();
  assert.equal(initial.started,true);assert.equal(initial.locked,false);
  assert.equal(initial.target,'tree');assert(Math.abs(initial.x-248)<.01);
  // Actual canvas pointer events, independent of the reticle's E shortcut.
  async function tap(type){
    const xy=await page.evaluate(type=>{
      const r=__pureLand.roam;
      for(let k=0;k<45;k++)for(let j=0;j<61;j++){
        const u=k%2?1:-1,v=j%2?1:-1;
        const x=.5+v*Math.ceil(j/2)*.015,y=.5+u*Math.ceil(k/2)*.018;
        const sx=x*innerWidth,sy=y*innerHeight;
        if(document.elementFromPoint(sx,sy)?.tagName!=='CANVAS')continue;
        if(r.touch.query(2*x-1,1-2*y)?.type===type)return [sx,sy];
      }
      return null;
    },type);
    assert(xy,'target not available '+type);
    const count=(await state()).interactions;
    await wait(245);
    if(mobile)await page.touchscreen.tap(...xy);else await page.mouse.click(...xy);
    await wait(280);
    const s=await state();
    assert.equal(s.last,type);assert.equal(s.interactions,count+1);
    if(type==='water')assert(s.water.some(v=>v[2]>0));
    console.log(id,'activated',type,xy.map(Math.round));
  }
  await tap('tree');await shot('ring');
  if(!mobile)await tap('lamp');
  await tap('water');
  await click('#journeyBtn');await shot('map');
  await click('#treeStops button[data-view="window"]');await wait(490);
  await tap('window');
  await click('#journeyBtn');await click('#treeStops button[data-view="crown"]');
  await wait(1350);await shot('crown');
  assert.equal((await state()).target,'tree');
  const geo=await page.evaluate(()=>__pureLand.sanctuary403.orchard.groups[1].group[0].count);
  assert(geo>0);
  await click('#journeyBtn');await click('#treeStops button[data-view="tree"]');await wait(470);
  if(!mobile){
    const before=await state();await key('e');await wait(200);assert.equal((await state()).interactions,before.interactions+1);
    await page.mouse.move(700,442);await page.mouse.down();await page.mouse.move(820,447,{steps:8});await page.mouse.up();
    assert(Math.abs((await state()).yaw)>.193);assert.equal((await state()).interactions,before.interactions+1);
    await page.mouse.wheel(0,-281);await wait(420);assert((await state()).fov<61);
    await key('0');await page.keyboard.down('q');await wait(460);assert((await state()).fov<32);
    await page.keyboard.up('q');await wait(450);assert((await state()).fov>61);
    await key('g');assert.equal((await state()).gi,0);await key('g');
    await key('l');assert(!(await state()).rt);await wait(260);await key('l');assert((await state()).rt);
    await key('h');assert(await page.locator('#hud').isHidden());await key('h');
    await key('Escape');assert(await page.locator('#settings404').isVisible());
    await page.locator('#exposure404').focus();await key('ArrowRight');assert.equal((await state()).exposure,.1);
    await key('Escape');assert(await page.locator('#settings404').isHidden());
    await key('m');await click('#treeStops button[data-view="bridge"]');await wait(540);
    await page.keyboard.down('w');await wait(899);await page.keyboard.up('w');
    const bridge=await state();assert(bridge.x>240&&bridge.y>2.02);
    await key('f');await page.keyboard.down('Space');await wait(510);await page.keyboard.up('Space');
    assert((await state()).y>3.61);await key('f');
  }else{
    await click('#tuneButton404');await click('#inputPage404');await click('#hide404');assert(await page.locator('#hud').isHidden());
    await page.touchscreen.tap(318,432);await page.touchscreen.tap(318,432);
    assert(await page.locator('#hud').isVisible());
    await click('#btnFly');assert(await page.evaluate(()=>__pureLand.state().flying));await click('#btnFly');
    const initialZ=(await state()).z;
    const handle=await page.context().newCDPSession(page);
    const t=(type,points)=>handle.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],i)=>({x,y,id:i+1}))});
    await t('touchStart',[[73,757]]);await t('touchMove',[[73,693]]);await wait(526);await t('touchEnd',[]);
    assert((await state()).z<initialZ-.52);
    await t('touchStart',[[126,416],[254,416]]);await t('touchMove',[[64,416],[319,416]]);
    await wait(460);await t('touchEnd',[]);assert((await state()).fov<65);
  }
  async function stop(group,view,ms=540){
    await click('#journeyBtn');
    await click('#'+group+'Stops button[data-view="'+view+'"]');await wait(ms);
    const live=await state();
    assert(Number.isFinite(live.y)&&!live.locked&&live.started);
    return live;
  }
  await stop('tree','branch');await shot('branch');await tap('tree');
  await stop('tree','crystal');await shot('crystal');
  await stop('tree','beryl');await shot('beryl');
  await stop('palace','rotunda');await shot('rotunda');
  await stop('palace','oculus');await shot('oculus');
  await stop('palace','pearl');await tap('chime');await shot('pearl');
  await stop('palace','loggia');await shot('loggia');
  await stop('palace','alcove');await shot('alcove');
  const upper=await stop('palace','upper');
  assert(Math.abs(upper.y-(.656+5.34+1.6))<.02);assert(!(await page.evaluate(()=>__pureLand.state().flying)));await shot('upper');
  await stop('palace','petal');await shot('petal');
  await stop('palace','harp');await tap('harp');
  const keys=await page.evaluate(()=>{
    const notes={};
    for(let j=0;j<=12;j++){
      const y=innerHeight*(.32+j*.026);
      for(let i=0;i<innerWidth;i+=2){
        if(document.elementFromPoint(i,y)?.tagName!=='CANVAS')continue;
        const q=__pureLand.roam.touch.query(i*2/innerWidth-1,1-2*y/innerHeight);
        if(q?.type==='harp')notes[q.note]=[i,y];
      }
    }
    return Object.values(notes);
  });
  assert(keys.length>6);
  const beforeHarp=await state();
  if(mobile){
    const session=await page.context().newCDPSession(page);
    const t=(type,k)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:k?[{x:k[0],y:k[1],id:1}]:[]});
    await t('touchStart',keys[0]);for(const k of keys.slice(1))await t('touchMove',k);await t('touchEnd');
  }else{
    await page.mouse.move(...keys[0]);await page.mouse.down();
    for(const k of keys.slice(1))await page.mouse.move(...k);await page.mouse.up();
  }
  const afterHarp=await state();
  assert.equal(afterHarp.yaw,beforeHarp.yaw);
  assert.equal(afterHarp.last,'harp');
  assert(afterHarp.interactions>beforeHarp.interactions+4);
  console.log(id,'harp strings',keys.length,'pointer events',afterHarp.interactions-beforeHarp.interactions);
  await shot('harp');await stop('palace','vault');await shot('vault');
  // Exercise the real installed miniature, including the two different
  // viewing scales, the capillary light response and the keyboard shortcut.
  await stop('canopy','shrine');await shot('shrine');await tap('bell');
  await stop('canopy','child');await shot('child');await tap('mani');
  const active=()=>page.evaluate(()=>__pureLand.roam.review.active);
  await click('#orbit404');await wait(270);
  const home=await state();assert(await active());
  if(mobile){
    const session=await page.context().newCDPSession(page);
    const drag=(type,x)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:342,id:1}]:[]});
    await drag('touchStart',343);
    for(let j=1;j<=7;j++)await drag('touchMove',343-21*j);
    await drag('touchEnd');
  }else{
    await page.mouse.move(1011,407);await page.mouse.down();
    await page.mouse.move(790,416,{steps:7});await page.mouse.up();
  }
  await wait(421);await shot('orbit');
  const side=await state();
  assert(await active());assert.equal(home.interactions,side.interactions);
  assert(Math.hypot(side.x-home.x,side.z-home.z)>.2);
  if(!mobile){
    await key('0');await wait(232);const reset=await state();
    for(const k of ['x','y','z','yaw','pitch'])assert(Math.abs(reset[k]-home[k])<.01);
    await page.keyboard.down('w');await wait(181);await page.keyboard.up('w');
    assert(await page.locator('#orbit404').isHidden());
  }else await click('#orbit404');
  assert(!await active());
  await stop('canopy','face');await shot('face');
  await stop('canopy','mani');await tap('mani');await shot('mani');
  await stop('canopy','hands');await shot('hands');
  if(!mobile){
    const before=await state();assert.equal(before.target,'mani');
    await key('e');await wait(435);
    const after=await state();assert.equal(after.last,'mani');
    assert.equal(after.interactions,before.interactions+1);
  }
  await stop('shrine','thrones');await shot('thrones');
  await stop('water','rails');await shot('rails');
  await stop('water','channels');await shot('channels');
  await stop('water','plan');await shot('plan');
  await click('#journeyBtn');await click('#lotusStops button[data-view="pool1"]');await wait(500);
  await page.evaluate(()=>__pureLand.shower());
  await wait(1660);await shot('shower');
  await page.goto(url+'?check=route#view=tree');await page.waitForFunction(()=>window.__pureLand?.view404().started);
  assert.equal((await state()).x,248);
  assert.equal(await page.evaluate(()=>document.querySelector('#stage canvas').getContext('webgl2').getError()),0);
  console.log('Passed',id,initial.audio,initial.target);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  try{
    if(!process.env.ONLY_TOUCH)await test(browser,false);await test(browser,true);
    assert.deepEqual(requests,[]);assert.deepEqual(glErrors,[]);
    console.log('Browser checks passed offline');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
