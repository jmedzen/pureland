'use strict'
// Keep the live scene and its camera fixed while swapping the study layer.
// Re-render the original at the end of each series to detect frame drift.
const {chromium}=require('playwright-core')
const fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const game=!!process.env.GAME
const url=pathToFileURL(process.env.GAME||process.env.TRIAL||'gen/trial.html').href
const out=process.env.OUT||'gen/shots'
const modes=game?['lens']:(process.env.MODES||'base,lens,polish,high,ctrl,raw,base').split(',')
const keys=(process.env.VIEWS||'tree,branch,crystal,crown,spire,panorama').split(',')
const views=require('./views.json')
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-gpu','--mute-audio']})
 const log=[],errors=[]
 try{
  const page=await b.newPage({viewport:{width:1250,height:780},deviceScaleFactor:1})
  const fail=x=>{errors.push(String(x).slice(0,800));console.error(errors.at(-1))}
  page.on('pageerror',e=>fail(e.message))
  page.on('console',m=>{if(m.type()==='error'||/INVALID_OPERATION|context lost/i.test(m.text()))fail(m.text())})
  await page.route(/^https?:/,r=>r.abort())
  await page.addInitScript(()=>{
   const rf=requestAnimationFrame
   let tm=0,s=408
   Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
   performance.now=()=>tm
   window.requestAnimationFrame=fn=>fn.name==='tick'?(window.advance=()=>{if(!window.__pureLand?.paused)tm+=1000/30;fn(tm)},1):rf(fn)
  })
  await page.goto(url+'?tree=base&quality=high&rt=on#view=tree',{waitUntil:'domcontentloaded',timeout:80000})
  await page.waitForFunction(game=>window.advance&&window.__pureLand&&(game||window.__quad408),game,{timeout:80000})
  const baseInfo=await page.evaluate(()=>{
    document.body.classList.add('silent404')
    window.w=__pureLand
    window.q=window.__quad408
    window.r=__RT.renderer
    const gl=r.getContext(),arr=new Uint8Array(4)
    r.info.autoReset=false
    window.renderShot=()=>{
      r.info.reset();advance()
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,arr)
      if(gl.getError()||gl.isContextLost())throw Error('WebGL lost')
      return r.info.render.triangles
    }
    for(let j=0;j<13;j++)renderShot()
    const dbg=gl.getExtension('WEBGL_debug_renderer_info')
    return {width:r.domElement.width,height:r.domElement.height,renderer:dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):null,game:w.version,rt:w.view404().rt,eco:w.view404().low}
  })
  console.log(baseInfo)
  for(const key of keys){
   await page.evaluate(async ({key,pose})=>{
     if(q)await q.choose('base')
     w.paused=false
     if(!q){
       const dest=[...w.roam.stops,...w.closeups403,...w.visits402.destinations].find(d=>d.key===key)
       if(!dest)throw Error('Missing game route '+key)
       w.visits402.travel(dest)
     }else if(pose)w.visits402.travel(pose)
     else if(!q.go(key))throw Error(key)
     for(let i=0;i<40;i++)renderShot()
     w.paused=true
   },{key,pose:views.find(d=>d.key===key)})
   let ref
   for(const [pass,mode] of modes.entries()){
    const result=await page.evaluate(async mode=>{
      if(q&&(!await q.choose(mode)||q.active!==mode))throw Error('Mode selection')
      // Replay the same temporal sampling sequence for every model.
      __RT.reset=true;__RT.pass.frame=0;__RT.pass.cur=null
      const lens=__RT.composer.passes.find(v=>v.aim&&v.resolve&&v.targets)
      if(!lens)throw Error('Missing temporal pass')
      lens.reset();lens.i=0
      for(let i=0;i<13;i++)renderShot()
      const calls=Array.from({length:7},renderShot).sort((a,b)=>a-b)
      const meshes=q?q.meshes:w.sanctuary403.orchard.groups[1].group.slice(0,2)
      if(!q&&(!Array.isArray(meshes[0].material)||meshes[0].geometry.userData.study!=='near'))throw Error('Missing crystal curves')
      const v=w.view404(),report=meshes.map((m,i)=>{
        const g=m.geometry
        return [i,g.index.count/3,g.attributes.position.count,g.index.array.byteLength+Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0)]
      })
      return {cam:[v.x,v.y,v.z,v.yaw,v.pitch,v.fov,v.exposure,v.now,v.gi,v.rt],tri:calls[3],report,png:r.domElement.toDataURL('image/png').split(',')[1]}
    },mode)
    const {cam,tri,report,png}=result
    ref=ref||cam
    assert.deepEqual(cam,ref)
    const label=mode==='base'&&pass?'base-repeat':mode
    fs.writeFileSync(out+'/'+key+'-'+label+'.png',Buffer.from(png,'base64'))
    console.log(key,label,tri,report[0][1])
    log.push({pass,mode,key,info:{...baseInfo,report},tri,cam})
    fs.writeFileSync(out+'/stats.json',JSON.stringify(log))
    assert.equal(errors.length,0)
   }
  }
 }finally{await b.close()}
})().catch(e=>{console.log(e.stack.slice(0,650));process.exitCode=1})
