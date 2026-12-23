'use strict'
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('assert/strict')
const url=pathToFileURL(process.env.TRIAL||'gen/trial.html').href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-gpu','--mute-audio']})
 const errs=[]
 try{
 for(const [width,height,mobile] of [[1440,900,false],[390,844,true],[320,658,true]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1})
 p.on('pageerror',e=>{errs.push(e.message);console.log('err',e.message.slice(0,225))})
 p.on('console',e=>{if(e.type()==='error'||/lost|INVALID_OPERATION|INVALID_VALUE/i.test(e.text())){errs.push(e.text());console.log(e.text().slice(0,500))}})
 await p.route(/^https?:/,r=>r.abort())
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:75000})
 await p.waitForFunction(()=>window.__pureLand&&window.__quad408&&window.__pureLand.view404().started,null,{timeout:55000})
 await p.evaluate(()=>new Promise(r=>{let i=25;const tick=()=>--i?requestAnimationFrame(tick):r();tick()}))
 console.log('init',width,await p.evaluate(()=>[__pureLand.view404().x,__pureLand.view404().started,__pureLand.view404().low,__quad408.active,__quad408.proxies.map(x=>x.length),document.body.scrollWidth,innerWidth]))
 assert.equal(await p.evaluate(()=>__quad408.active),mobile?'polish':'lens')
 await p.screenshot({path:'gen/live-'+width+'.png'})
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 const ctl=p.locator('#treeStudy408')
 if(width!==320){
 for(const [mode,view]of [['base','branch'],['ctrl','crystal'],['polish','crystal'],['lens','crystal'],['high','crown'],['raw','spire'],['base','tree'],['polish','tree']]){
   await ctl.locator('[data-qmode="'+mode+'"]').click({timeout:8000})
   await p.waitForFunction(k=>__quad408.active===k,mode,{timeout:5500})
   await ctl.locator('select').selectOption(view)
   const report=await p.evaluate(async()=>{
    const x=window.__quad408;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    return [x.active,__pureLand.view404().x,...x.meshes.map((o,i)=>[o.geometry.index.count/3,o.geometry.userData.quadFaces?.length/4||0,x.proxies[i].every(p=>p.geometry===o.geometry)])]
   })
   console.log('controls',width,JSON.stringify(report))
   assert(report[2][2]&&report[3][2])
   const count=mode==='lens'?require('./gen/near.meta.json').quads:mode==='high'?100000:25000
   assert.equal(report[2][0],mode==='base'?1016336:count*2)
   assert.equal(report[3][0],mode==='base'?244264:50000)
   if(mode!=='base')assert.equal(report[2][1],count)
   if(mode==='high')await p.screenshot({path:'gen/live-fruit-'+width+'.png'})
 }
 }
 await ctl.locator('[data-fold]').click()
 await p.screenshot({path:'gen/live-small-'+width+'.png'})
 await ctl.locator('[data-fold]').click()
 assert(!errs.length)
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.log('TEST FAILED',e.stack.slice(0,580));process.exitCode=1})
