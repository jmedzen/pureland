// NODE_PATH=/path/to/node_modules node src/r404/test-display.cjs [optional screenshot directory]
// Runs against the offline game using Chrome and playwright-core. No external assets.
'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const url=require('node:url').pathToFileURL(path.resolve(__dirname,'../../index.html')).href;
const out=process.argv[2];if(out)fs.mkdirSync(out,{recursive:true});
const errors=[],key='pureland.graphics.v1';
function governor(){
  // Simulate both a fast GPU compiling new materials and a consistently
  // overloaded GPU. This uses the exact governor in the shipped page.
  const source=fs.readFileSync(path.resolve(__dirname,'../../index.html'),'utf8')
    .split('// BEGIN r404 quality\n')[1].split('// END r404 quality')[0];
  const preferences=(saved,cores=12,memory,isTouch=false)=>vm.runInNewContext(source+'\n;({cadence404,graphics404})',
    {isTouch,navigator:{hardwareConcurrency:cores,deviceMemory:memory},innerWidth:6000,innerHeight:1200,
      window:{localStorage:{getItem:()=>saved},devicePixelRatio:2}});
  const {cadence404,graphics404:g}=preferences('{invalid');
  const meter=cadence404(),feed=(n,ms)=>Array.from({length:n},(_,i)=>meter.sample(typeof ms==='function'?ms(i):ms)).filter(Boolean).length;
  assert.equal(feed(12,280),0);
  assert.equal(feed(640,i=>i%27===0?470:16.7),0);
  assert.equal(feed(250,1000/30),0);
  meter.reset();assert.equal(feed(110,43),0);assert.equal(feed(65,43),1);
  meter.reset();assert.equal(feed(65,75),1);
  for(const expected of ['balanced','fast','eco']){
    assert(g.reduce());assert.equal(g.pref.mode,'auto');assert.equal(g.params.mode,expected);
  }
  const eco=g.ratio();
  for(const scale of [.84,.72]){
    assert(g.reduce());assert.equal(g.params.renderScale,scale);assert.equal(g.ratio(),eco*scale);
  }
  assert(!g.reduce());
  for(let i=0;i<5;i++)assert(g.recover());
  assert(!g.recover());assert.equal(g.params.mode,'auto');assert.equal(g.params.renderScale,1);
  g.change('high');assert(!g.reduce());assert(!g.recover());
  g.change('auto');assert.equal(g.params.mode,'auto');
  meter.reset();
  for(let i=0;i<850;i++)assert.equal(meter.sample(16.7,true),0);
  assert.equal(Array.from({length:230},()=>meter.sample(16.7,true)).filter(Boolean).join(','),'-1');
  for(const [cores,mem,start,ceiling] of [[2,8,'eco','fast'],[4,2,'eco','fast'],[4,4,'fast','balanced'],[8,4,'balanced','auto']]){
    const small=preferences(null,cores,mem).graphics404;
    assert.equal(small.params.mode,start);
    while(small.recover()){}
    assert.equal(small.params.mode,ceiling);
    small.change('balanced');assert.equal(small.params.mode,'balanced');assert(!small.reduce());
    small.restore();assert.equal(small.params.mode,start);
  }
  const mobile=preferences(null,6,undefined,true).graphics404;
  assert.equal(mobile.params.mode,'fast');
  assert(mobile.recover()&&mobile.recover());assert.equal(mobile.params.mode,'auto');
  mobile.change('high');assert.equal(mobile.params.mode,'high');
  // A damaged preference or an oversized viewport cannot request an
  // unsupported framebuffer. A small desktop can also use compact mode.
  const low=preferences(JSON.stringify({mode:'unknown',rt:'yes',exposure:8,
    occlusion:false,reflection:false,bounce:false}),4).graphics404;
  assert(low.compact&&!low.params.on&&low.pref.mode==='auto'&&low.pref.exposure===1.5);
  assert(low.pref.occlusion&&low.pref.reflection&&low.pref.bounce);
  low.probe({getContext:()=>({MAX_RENDERBUFFER_SIZE:1,MAX_TEXTURE_SIZE:2,
    getParameter:p=>p===1?1024:2048,getExtension:()=>true,getInternalformatParameter:()=>[2]})});
  low.change('high');
  assert(low.ratio()*6000<=1024&&low.params.atlas===1024&&low.params.samples===0);
  console.log('Governor passed warm-up, isolated stalls, sustained load and manual override');
}
async function run(browser,kind){
  const touch=kind==='touch',fallback=kind==='fallback',main=kind==='desktop';
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1272,height:804},
    hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?2:1});
  const id=k=>'#'+k+'404',locator=k=>page.locator(id(k));
  const click=k=>touch?locator(k).tap():locator(k).click();
  const button=k=>locator(k).getAttribute('aria-pressed');
  const press=k=>page.keyboard.press(k);
  const wait=fn=>page.waitForFunction(fn);
  const visible=k=>locator(k).isVisible();
  const ready=()=>wait(()=>window.__pureLand?.version&&__RT.renderer.info.render.frame>0);
  const shot=async label=>{if(out)await page.screenshot({path:path.join(out,kind+'-'+label+'.png'),scale:'css'});};
  const next=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const state=()=>page.evaluate(()=>{
    const {renderer:r,pass:p,composer:c}=__RT,a=__pureLand.graphics();
    const t=p.mTrace.uniforms,l=p.mLight.uniforms;
    return {...a,frame:r.info.render.frame,now:__pureLand.view404().now,low:__pureLand.view404().low,
      rays:t.uRays.value,steps:t.uRfSteps.value,ao:l.uAO.value,giGain:l.uGI.value,reflect:l.uRF.value,
      buffers:[p.trace,...p.hist[1],...p.hist[.5]].map(target=>[target.width,target.height]),
      passes:[c.renderTarget1,c.renderTarget2].map(rt=>[rt.samples,!!rt.depthTexture]),
      locked:!!document.pointerLockElement,gl:r.getContext().getError()};
  });
  page.on('pageerror',e=>errors.push(String(e).slice(0,351)));
  page.on('console',m=>{if(m.type()==='error'||/webgl.*error|framebuffer|invalid_operation|context lost/i.test(m.text()))errors.push(m.text().slice(0,266));});
  await page.addInitScript(({touch,fallback})=>{
    // Hold device class constant across hosts (the rendering context is real).
    for(const [property,value] of Object.entries({hardwareConcurrency:touch?4:12,deviceMemory:touch?4:8}))
      Object.defineProperty(navigator,property,{value});
    if(fallback){
      Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError');}});
      const gl=WebGL2RenderingContext.prototype,original=gl.getExtension;
      gl.getExtension=function(name){return /color_buffer.*float/i.test(name)?null:original.call(this,name);};
    }
  },{touch,fallback});
  async function panel(){
    await next();
    const data=await page.evaluate(()=>{
      const d=document.getElementById('settings404'),back=getComputedStyle(d,'::backdrop');
      const stage=getComputedStyle(document.querySelector('#stage canvas')),b=d.getBoundingClientRect();
      const stuck=d.querySelector('header').getBoundingClientRect();
      const ev=d.querySelector('label[for="exposure404"]');
      return {background:back.backgroundColor,filter:back.backdropFilter,stageFilter:stage.filter,opacity:stage.opacity,
        panelOpacity:getComputedStyle(d).opacity,open:d.open,fit:d.scrollWidth<=d.clientWidth+1,
        space:b.width*b.height/innerWidth/innerHeight,edge:b.left>=-1&&b.right<=innerWidth+1&&b.top>=-1&&b.bottom<=innerHeight+1,
        sticky:Math.abs(stuck.top-b.top)<3,evHeight:ev.offsetHeight,
        overlay:['intro','hud','tip'].some(k=>{const s=getComputedStyle(document.getElementById(k));return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>.01;})};
    });
    assert(data.open&&data.edge&&data.fit&&data.sticky&&data.space<.55,JSON.stringify(data));
    assert.equal(data.background,'rgba(0, 0, 0, 0)');assert.equal(data.filter,'none');
    assert.equal(data.panelOpacity,'1');assert.equal(data.stageFilter,'none');assert.equal(data.opacity,'1');
    assert(!data.overlay);assert(data.evHeight>0&&data.evHeight<29);
  }
  async function preset(mode){
    await click(mode);await next();
    const actual=mode==='auto'&&touch?'fast':mode;
    const a=await state(),full=['auto','high'].includes(actual),expensive=full||actual==='balanced';
    assert.equal(a.quality,mode);assert.equal(a.mode,actual);assert.equal(await button(mode),'true');
    assert.equal(a.low,touch);assert.equal(a.hdr,!fallback);assert.equal(a.gl,0);
    assert.equal(a.trace,main&&expensive);assert.equal(a.lens,main&&full);
    assert.equal(a.bloom,!fallback&&mode!=='eco');assert.equal(a.mirror,mode!=='eco');
    assert.equal(await visible('rayOptions'),a.trace);assert.equal(await button('rt'),String(a.trace));
    assert(a.width*a.height<=a.megapixels*1e6+1&&a.height>64);
    for(const [samples,depth] of a.passes){assert.equal(samples,a.samples);assert.equal(depth,a.trace||a.lens);}
    if(!a.trace){assert(!a.active);assert(a.buffers.every(([w,h])=>w===4&&h===4));}
    assert((await locator('renderStats').textContent()).includes(a.width+' × '+a.height));
    return a;
  }
  async function preview(){
    const peek=locator('peek'),b=await peek.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
    const check=async()=>{
      await next();
      assert.equal(await locator('settings').evaluate(d=>d.open&&getComputedStyle(d).opacity==='0'),true);
    };
    if(touch){
      const c=await page.context().newCDPSession(page);
      const input=(type,points=[])=>c.send('Input.dispatchTouchEvent',{type,touchPoints:points});
      for(const end of ['touchEnd','touchCancel']){
        await input('touchStart',[{x,y,id:1}]);await check();await input(end);await panel();
      }
      await c.detach();
    }else{
      await page.mouse.move(x,y);await page.mouse.down();await check();await page.mouse.move(25,94);
      await shot('preview');await page.mouse.up();await panel();
      await peek.focus();await page.keyboard.down('Space');await check();await page.keyboard.up('Space');await panel();
    }
  }
  async function luminance(k){
    await locator('exposure').focus();await press(k);await next();
    assert.equal((await state()).exposure,k==='Home'?-1.5:1.5);
    // Sample the composited area left of the panel. The browser decodes its
    // own small screenshot so this works even with preserveDrawingBuffer off.
    const data=await page.screenshot({clip:{x:113,y:162,width:416,height:320}});
    return page.evaluate(async encoded=>{
      const bitmap=await createImageBitmap(new Blob([Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0))],{type:'image/png'}));
      const ctx=new OffscreenCanvas(64,48).getContext('2d');ctx.drawImage(bitmap,0,0,64,48);bitmap.close();
      const p=ctx.getImageData(0,0,64,48).data;
      let total=0;for(let i=0;i<p.length;i+=4)total+=p[i]*.213+p[i+1]*.715+p[i+2]*.072;
      return total*4/p.length;
    },data.toString('base64'));
  }
  try{
    await page.goto(url);await ready();
    assert.equal((await state()).quality,'auto');
    if(main){
      await click('lite');assert.equal((await state()).quality,'eco');
      await click('lite');assert.equal((await state()).quality,'auto');
    }
    await click('guide');await panel();
    const start=await state(),list=[];
    for(const mode of ['eco','fast','balanced','auto','high'])list.push(await preset(mode));
    const fixed=list.filter(a=>a.quality!=='auto');
    for(let i=1;i<fixed.length;i++)assert(fixed[i-1].width<=fixed[i].width);
    assert.equal(list[3].width,touch?list[1].width:start.width);
    assert((await state()).now>start.now);
    await shot('settings');
    console.log(kind,'quality widths',list.map(a=>a.width),'MSAA',list.at(-1).samples);
    if(fallback){
      assert(await locator('rt').isDisabled());assert(await visible('storage'));
      assert.match(await locator('traceHint').textContent(),/無法啟用/);
      assert(await luminance('End')>40);
      await click('gi');assert(!(await state()).gi);await click('dismiss');await click('roam');
      await wait(()=>window.__pureLand.roam.ready());await press('l');
      assert(!(await state()).trace);await shot('no-hdr');return;
    }
    if(touch)await click('rt');
    await click('rtStill');
    await wait(()=>__RT.still&&__RT.pass.enabled&&__RT.frames>1);
    assert.equal((await state()).when,'still');
    await preview();
    if(touch){
      for(const [width,height] of [[320,568],[568,320],[667,375],[844,390],[390,844]]){
        await page.setViewportSize({width,height});await next();await panel();
        const a=await state();
        assert(Math.abs(a.width/a.height-width/height)<.01);
        assert((await locator('renderStats').textContent()).includes(a.width+' × '+a.height));
        await locator('exposure').scrollIntoViewIfNeeded();await panel();await shot('resize-'+width);
      }
      await click('rt');await next();assert(!(await state()).trace);
      await click('high');assert(!(await state()).trace);
      await click('dismiss');await click('roam');await wait(()=>__pureLand.roam.ready());
      assert(!(await state()).locked);await click('tuneButton');await panel();await preview();
      await click('inputPage');assert(!await visible('lock'));await click('imagePage');
      await click('resetDisplay');await click('dismiss');assert(!(await state()).trace);return;
    }
    await click('rtAuto');await next();assert.equal((await state()).when,'auto');
    await click('rtOn');await click('gi');await click('occlusion');await click('reflection');await next();
    const bounce=await state();
    assert(!bounce.gi&&bounce.giGain>0&&bounce.rays>0&&bounce.steps===0&&bounce.ao===0&&bounce.reflect===0);
    await click('reflection');await click('bounce');await next();
    const refl=await state();
    assert(refl.rays===0&&refl.steps>0&&refl.giGain===0&&refl.reflect>0);
    await click('reflection');await next();assert(!await visible('rayOptions'));
    const off=await state();assert(!off.trace&&!off.active&&off.buffers.every(pair=>pair.every(x=>x===4)));
    await click('rt');await next();
    const on=await state();assert(on.trace&&on.active&&on.buffers[0][0]>32&&on.occlusion&&on.reflection&&on.bounce);
    // A key binding awaiting input on the other tab must not consume the
    // Home, End or arrow keys on the exposure slider.
    await click('inputPage');await page.locator('#bind404 summary').click();
    await page.locator('#bind404KeyF').click();await click('imagePage');
    assert.equal(await page.textContent('#bind404KeyF kbd'),'F');
    const dark=await luminance('Home'),bright=await luminance('End');assert(bright>dark+15,[dark,bright].join(' / '));
    console.log('Live preview luminance',dark.toFixed(1),'→',bright.toFixed(1));
    await press('ArrowLeft');assert.equal((await state()).exposure,1.4);
    await click('mirror');await click('monitor');await click('dismiss');
    const saved=await page.evaluate(k=>localStorage.getItem(k),key);assert(saved);
    await page.reload();await ready();
    const nextRun=await state();
    assert(nextRun.monitor&&!nextRun.gi&&!nextRun.mirror&&nextRun.when==='on'&&nextRun.exposure===1.4);
    await page.goto(url+'?quality=eco&rt=off#view=tree');await ready();
    const link=await state();assert.equal(link.quality,'eco');assert(!link.trace);
    assert(await visible('meters'));
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),saved);
    await page.goto(url);await ready();await click('guide');await click('resetDisplay');await click('dismiss');
    await click('roam');await wait(()=>document.pointerLockElement&&__pureLand.roam.ready());
    const before=await page.evaluate(()=>__pureLand.view404().yaw);
    await page.mouse.move(644,374,{steps:5});await next();
    assert.notEqual(await page.evaluate(()=>__pureLand.view404().yaw),before);
    await press('Escape');await wait(()=>!document.pointerLockElement);
    assert(!await visible('settings'));await page.waitForTimeout(160);
    await press('Escape');await panel();await shot('live');
    await click('rt');await click('high');await next();assert(!(await state()).trace);
    await click('rt');
    const pose=()=>page.evaluate(()=>{const {x,z,yaw,pitch}=__pureLand.view404();return [x,z,yaw,pitch];});
    const eye=await pose();
    await click('rtStill');await press('w');await press('f');await press('p');await preview();
    assert.deepEqual(await pose(),eye);assert(!(await state()).locked);
    await press('Escape');await page.mouse.click(522,216);await wait(()=>document.pointerLockElement);
    // Unlocked is observable before pointerlockchange has cleared the
    // previously held keys. Wait for the handler before a new keystroke.
    await page.evaluate(()=>{window.unlocked=new Promise(resolve=>{
      document.addEventListener('pointerlockchange',()=>resolve(!document.pointerLockElement),{once:true});
    });});
    await press('p');assert(await page.evaluate(()=>window.unlocked));
    await page.keyboard.down('w');await wait(()=>!__RT.still&&!__RT.pass.enabled);await page.keyboard.up('w');
    await wait(()=>__RT.still&&__RT.pass.enabled);assert.equal((await state()).gl,0);
    console.log('Persistence, temporary link, click lock, Esc / Esc, P and still-only rays passed');
  }finally{await page.close();}
}
(async()=>{
  governor();
  const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  try{for(const k of ['desktop','touch','fallback'])await run(b,k);}
  finally{await b.close();for(const e of errors)console.error(e);}
  assert.deepEqual(errors,[]);console.log('Display checks passed offline');
})().catch(e=>{console.error(e);process.exitCode=1;});
