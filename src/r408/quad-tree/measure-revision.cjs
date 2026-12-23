'use strict'
// Compare two crystal renderers in the same Chrome process. Each page
// renders only on command, so a timed block never overlaps the other page.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const old=process.argv[2],current=process.argv[3]||'gen/trial.html'
if(!old)throw Error('Provide the previous trial.html')
const N=20,rounds=8
const median=a=>{const v=a.toSorted((x,y)=>x-y);return (v[(v.length-1)>>1]+v[v.length>>1])/2}
const result={N,rounds,summary:{},blocks:[]}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-gpu','--mute-audio']})
 try{
  const errors=[],tabs=[]
  for(const file of [old,current]){
   const page=await browser.newPage({viewport:{width:1250,height:780},deviceScaleFactor:1})
   page.on('pageerror',e=>errors.push(e.message.slice(0,160)))
   page.on('console',m=>{if(m.type()==='error'||/INVALID_OPERATION|context lost/i.test(m.text()))errors.push(m.text().slice(0,160))})
   await page.route(/^https?:/,r=>r.abort())
   await page.addInitScript(()=>{
    const raf=requestAnimationFrame;let time=0,seed=408
    window.readTime=performance.now.bind(performance)
    performance.now=()=>time
    Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
    window.requestAnimationFrame=fn=>fn.name==='tick'?(window.step=()=>{if(!window.__pureLand?.paused)time+=1000/30;fn(time)},1):raf(fn)
   })
   await page.goto(pathToFileURL(path.resolve(file)).href+'?quality=high&rt=on&tree=lens#view=tree',{waitUntil:'domcontentloaded',timeout:85000})
   await page.waitForFunction(()=>window.step&&window.__quad408?.active==='lens',null,{timeout:90000})
   const info=await page.evaluate(()=>{
    document.body.classList.add('silent404')
    const r=__RT.renderer,gl=r.getContext(),buf=new Uint8Array(4)
    r.info.autoReset=false
    window.measure=()=>{
      r.info.reset()
      const started=readTime()
      step()
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
      const duration=readTime()-started
      if(gl.getError()||gl.isContextLost())throw Error('WebGL')
      return [duration,r.info.render.triangles,r.info.render.calls]
    }
    window.pose=()=>{
      const {x,y,z,yaw,pitch,fov,now,rt}=__pureLand.view404()
      return [x,y,z,yaw,pitch,fov,now,rt]
    }
    for(let k=0;k<34;k++)measure()
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    return {renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),version:__pureLand.version,gl:[r.domElement.width,r.domElement.height],rt:__pureLand.view404().rt,triangles:__quad408.meshes[0].geometry.index.count/3}
   })
   assert.equal(info.triangles,tabs.length?require('./gen/near.meta.json').quads*2:50000)
   assert.equal(info.rt,true);assert.deepEqual(info.gl,[1600,998])
   tabs.push(page)
   if(!result.info)result.info={renderer:info.renderer,gl:info.gl,rt:info.rt}
   assert.equal(info.renderer,result.info.renderer)
   console.log(file,info.triangles)
  }
  for(const key of ['tree','branch','crown','petalSide','branchSide']){
   const pose=require('./views.json').find(v=>v.key===key)
   let ref
   for(const page of tabs){
    const began=await page.evaluate(({key,pose})=>{
     __pureLand.paused=false
     if(pose)__pureLand.visits402.travel(pose)
     else if(!__quad408.go(key))throw Error('Unavailable view '+key)
     for(let i=0;i<34;i++)measure()
     __pureLand.paused=true
     for(let i=0;i<12;i++)measure()
     return window.pose()
    },{key,pose})
    if(!ref)ref=began
    assert.deepEqual(began,ref)
   }
   const summary=result.summary[key]={}
   for(let round=0;round<rounds;round++){
    for(const idx of round%2?[1,0]:[0,1]){
     const row=await tabs[idx].evaluate(n=>{
      for(let j=0;j<6;j++)measure()
      const samples=Array.from({length:n},()=>measure())
      return {samples,pose:pose()}
     },N)
     assert.deepEqual(row.pose,ref)
     assert.deepEqual(errors,[])
     result.blocks.push({key,idx,round,...row})
    }
   }
   for(const [idx,label]of ['previous','current'].entries()){
    const rows=result.blocks.filter(r=>r.key===key&&r.idx===idx)
    const blocks=rows.map(r=>median(r.samples.map(v=>v[0])))
    const times=rows.flatMap(r=>r.samples.map(v=>v[0])).sort((a,b)=>a-b)
    summary[label]={ms:+median(blocks).toFixed(3),p90:+times[Math.floor(times.length*.9)].toFixed(3),blocks:blocks.map(n=>+n.toFixed(2))}
   }
   console.log(key,JSON.stringify(summary))
   fs.writeFileSync(path.join(__dirname,'gen/revision.json'),JSON.stringify(result))
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,670));process.exitCode=1})
