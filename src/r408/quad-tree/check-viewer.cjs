'use strict'
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),fs=require('node:fs'),assert=require('node:assert/strict')
const out=process.env.OUT||'gen/visual'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-gpu']})
 const err=[]
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 p.on('pageerror',e=>{console.log('error',e.message.slice(0,250));err.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|WebGL: INVALID_/.test(m.text())){console.log(m.text().slice(0,340));err.push(m.text())}})
 await p.route(/^https?:/,r=>r.abort())
 await p.goto(pathToFileURL(process.env.VIEWER||'gen/viewer.html').href)
 await p.waitForSelector('[data-ready="yes"]',{timeout:7500})
 async function shoot(name){
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))))
   await p.screenshot({path:out+'/'+name+'.png',fullPage:true})
 }
 await shoot('whole')
 await p.locator('[data-style="wire"]').click()
 await shoot('wires')
 for(const [i,what]of ['stem','gem','fruit','pearl'].entries()){
   await p.locator('[data-go="'+what+'"]').click()
   await p.locator('#isolate').check()
   await p.locator('[data-style="wire"]').click()
   const label=await p.locator('#count').textContent()
   assert.equal(label,['9,304','10,458','2,706','2,532'][i])
   console.log(what,label)
   await shoot('wire-'+what)
   await p.locator('#isolate').uncheck()
   await p.locator('[data-style="color"]').click()
   await shoot(what)
 }
 await p.locator('[data-go="whole"]').click()
 await p.locator('#sub').check()
 await p.waitForFunction(()=>document.querySelector('#count').textContent==='100,000')
 await shoot('sub')
 await p.locator('[data-style="clay"]').click()
 await shoot('clay')
 await p.locator('#note').click(); await p.locator('#dismiss').click()
 await p.locator('#sub').uncheck();await p.locator('[data-style="color"]').click()
 await p.locator('#near').check()
 await p.waitForFunction(n=>document.querySelector('#count').textContent===n,require('./gen/near.meta.json').quads.toLocaleString('en-US'))
 for(const what of ['stem','fruit']){
   await p.locator('[data-go="'+what+'"]').click()
   await p.locator('#isolate').check()
   await shoot('near-'+what)
   await p.locator('#isolate').uncheck()
 }
 await p.locator('[data-go="whole"]').click()
 await p.locator('#spin').click()
 await p.locator('#home').click()
 await p.mouse.move(740,435);await p.mouse.down();await p.mouse.move(930,523,{steps:6});await p.mouse.up()
 await p.mouse.wheel(0,-105)
 await shoot('drag')
 for(const [w,h]of [[960,625],[768,1024],[390,844],[320,645]]){
  await p.setViewportSize({width:w,height:h});await p.locator('[data-go="whole"]').click();await shoot('whole-'+w)
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 }
 assert.equal(err.length,0)
 console.log('All viewer checks passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
