'use strict'
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),fs=require('node:fs'),assert=require('node:assert/strict')
const file=pathToFileURL(process.env.TRIAL||'gen/trial.html').href
const mobile=process.argv.includes('mobile'),phone=mobile||process.argv.includes('eco')
const out=process.env.OUT||(phone?'gen/eco':'gen/bench')
const N=Number(process.env.FR||20),rounds=Number(process.env.ROUNDS||8)
const keys=(process.env.VIEWS||(phone?'tree,branch,crystal,crown':'tree,branch,crystal,crown,spire,panorama')).split(',')
const modes=(process.env.MODES||(phone?'base,polish':'base,lens,polish,high')).split(',')
const median=a=>{const b=a.slice().sort((a,b)=>a-b),n=b.length;return (b[(n-1)>>1]+b[n>>1])*.5}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-gpu','--mute-audio']})
 const errors=[]
 try{
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1250,height:780},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1})
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,270))})
 p.on('console',m=>{if(m.type()==='error'||/INVALID_OPERATION|CONTEXT_LOST/i.test(m.text())){errors.push(m.text().slice(0,330));console.log(errors.at(-1))}})
 await p.route(/^https?:/,r=>r.abort())
 await p.addInitScript(()=>{
  const rf=requestAnimationFrame
  window.realNow=performance.now.bind(performance);let tm=0,s=408
  Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
  performance.now=()=>tm;window.requestAnimationFrame=f=>f.name==='tick'?(window.advance=()=>{tm+=1000/30;f(tm)},1):rf(f)
 })
 await p.goto(file+(phone?'?quality=eco&lite=1':'?quality=high&rt=on')+'&tree=base#view=tree',{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.advance&&window.__pureLand&&window.__quad408,null,{timeout:90000})
 const info=await p.evaluate(async modes=>{
   document.body.classList.add('silent404')
   window.w=__pureLand;window.q=__quad408;window.r=__RT.renderer
   const gl=r.getContext(),arr=new Uint8Array(4)
   r.info.autoReset=false
   window.sample=()=>{
    r.info.reset();const t=realNow();advance()
    const cpu=realNow()-t;gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,arr)
    const d=realNow()-t
    if(gl.getError()||gl.isContextLost())throw Error('WebGL failed')
    return [d,cpu,r.info.render.triangles,r.info.render.calls]
   }
   for(let j=0;j<36;j++)sample()
   for(const k of modes){await q.choose(k);for(let j=0;j<15;j++)sample()}
   const dbg=gl.getExtension('WEBGL_debug_renderer_info')
   return {renderer:dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):null,v:w.version,gl:r.domElement.width+'x'+r.domElement.height,eco:w.view404().low,rt:w.view404().rt,ua:navigator.userAgent}
 },modes)
 console.log('environment',JSON.stringify(info))
 const result={info,rounds,N,modes,blocks:[],summary:{}}
 for(const key of keys){
   const reference=await p.evaluate(key=>{
    w.paused=false
    if(!q.go(key))throw Error(key)
    for(let i=0;i<22;i++)sample()
    w.paused=true
    for(let i=0;i<3;i++)sample()
    const {x,y,z,yaw,pitch,fov,now}=w.view404()
    return [x,y,z,yaw,pitch,fov,now]
   },key)
   for(let block=0;block<rounds;block++){
    const order=modes.map((_,j)=>modes[(j+block)%modes.length])
    if(Math.floor(block/modes.length)%2)order.reverse()
    for(const mode of order){
      const data=await p.evaluate(async({mode,N})=>{
       await q.choose(mode)
       for(let i=0;i<7;i++)sample()
       const samples=Array.from({length:N},()=>sample())
       const {x,y,z,yaw,pitch,fov,now}=w.view404()
       return {samples,cam:[x,y,z,yaw,pitch,fov,now],mode:q.active}
      },{mode,N})
      assert.deepEqual(data.cam,reference)
      assert.equal(data.mode,mode);assert.equal(errors.length,0)
      const med=data.samples[0].map((_,j)=>median(data.samples.map(d=>d[j])))
      result.blocks.push({key,block,order,...data,med})
    }
   }
   const ag=result.summary[key]={}
   for(const mode of modes){
    const rows=result.blocks.filter(r=>r.mode===mode&&r.key===key)
    const t=rows.map(r=>r.med[0]),all=rows.flatMap(r=>r.samples.map(v=>v[0])).sort((a,b)=>a-b)
    ag[mode]={ms:+median(t).toFixed(3),all:+median(all).toFixed(3),p90:+all[Math.floor(all.length*.9)].toFixed(3),tri:median(rows.map(r=>r.med[2])),calls:median(rows.map(r=>r.med[3])),blocks:t.map(n=>+n.toFixed(2))}
   }
   console.log(key,JSON.stringify(ag))
   fs.writeFileSync(out+'.json',JSON.stringify(result))
 }
 }finally{await b.close()}
})().catch(e=>{console.log(String(e.stack).slice(0,570));process.exitCode=1})
