// Lose and restore the real WebGL context without refreshing the document.
'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const file=process.argv[2]||path.resolve(__dirname,'../../index.html');
async function check(browser,mode){
  const phone=mode==='auto';
  const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1120,height:700},
    isMobile:phone,hasTouch:phone,deviceScaleFactor:1});
  const failures=[];
  p.on('pageerror',e=>failures.push(e.message.slice(0,360)));
  p.on('console',m=>{if(m.type()==='error'||/INVALID_|FRAMEBUFFER_INCOMPLETE/.test(m.text()))
    failures.push(m.text().slice(0,360));});
  try{
    await p.addInitScript(phone=>{
      for(const [k,n] of Object.entries({hardwareConcurrency:phone?4:12,deviceMemory:phone?2:8}))
        Object.defineProperty(navigator,k,{get:()=>n});
      const raf=window.requestAnimationFrame;
      window.frames406=0;window.pending406=0;window.peak406=0;
      window.requestAnimationFrame=fn=>{
        if(fn.name!=='tick')return raf(fn);
        peak406=Math.max(peak406,++pending406);
        return raf(t=>{pending406--;fn(t);frames406++;});
      };
    },phone);
    const url=new URL(/^https?:/.test(file)?file:pathToFileURL(path.resolve(file)));
    url.searchParams.set('quality',mode);url.hash='view=panorama';
    await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:90000});
    await p.waitForFunction(()=>window.__pureLand&&frames406>=14,null,{timeout:90000});
    const state=()=>p.evaluate(()=>{
      const {x,y,z,yaw,pitch}=__pureLand.view404(),q=__pureLand.graphics(),gl=__RT.renderer.getContext();
      return {point:[x,y,z,yaw,pitch],mode:q.mode,selected:q.quality,scale:q.renderScale,
        frame:frames406,peak:peak406,gl:gl.getError(),lost:gl.isContextLost(),
        saved:localStorage.getItem('pureland.graphics.v1')};
    });
    const before=await state();
    assert.equal(before.mode,phone?'eco':'high');
    await p.waitForSelector('#arrival404',{state:'hidden'});
    if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],mode+'-before.png')});
    await p.evaluate(()=>{
      window.extension406=__RT.renderer.getContext().getExtension('WEBGL_lose_context');
      extension406.loseContext();
    });
    await p.waitForSelector('#restore406[open]');
    if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],mode+'-interrupted.png')});
    await p.waitForFunction(()=>pending406===0);
    await p.evaluate(()=>extension406.restoreContext());
    await p.waitForFunction(n=>!document.getElementById('restore406').open&&frames406>n+12,before.frame,{timeout:50000});
    if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],mode+'-after.png')});
    const after=await state();
    assert.equal(after.peak,1);assert(!after.lost&&!after.gl);
    assert.equal(after.mode,before.mode);assert.equal(after.selected,before.selected);
    assert.equal(after.scale,phone?.84:1);assert.equal(after.saved,before.saved);
    assert(after.point.every((x,i)=>Math.abs(x-before.point[i])<.05),'observer moved');
    assert.deepEqual(failures,[]);
    console.log(mode,'one frame loop, same view, recovered WebGL; scale',after.scale);
  }catch(e){
    console.error(mode,failures.slice(0,4));throw e;
  }finally{await p.close();}
}
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{for(const mode of ['auto','high'])await check(b,mode);}
  finally{await b.close();}
})().catch(e=>{console.error(e.stack?.slice(0,512));process.exitCode=1;});
