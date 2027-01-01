const {chromium}=require("playwright-core"),sharp=require("sharp"),assert=require("assert/strict"),{pathToFileURL}=require('url'),{createHash}=require('crypto')
const url=pathToFileURL(process.env.COMPARE||'gen/compare.html').href;
const folder=process.env.SHOTS||'gen/shots',out=process.env.OUT||'gen';
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
 try{
 const p=await b.newPage({viewport:{width:1440,height:920}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,route=>route.abort())
 await p.goto(url,{waitUntil:'load'})
 await p.waitForSelector('[data-ready="tree-lens"]')
 await p.screenshot({path:out+'/look-desktop.png'})
 for(const k of ['tree','branch','crystal','crown','spire','panorama']){
   await p.locator('[data-view="'+k+'"]').click()
   for(const m of ['lens','polish','high','ctrl','raw']){
    await p.locator('[data-mode="'+m+'"]').click()
    await p.waitForSelector('[data-ready="'+k+'-'+m+'"]')
    const check=await p.evaluate(async()=>{const a=document.querySelector('#b').getContext('2d').getImageData(0,0,1600,998).data;return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),v=>v.toString(16).padStart(2,'0')).join('')})
    const data=await sharp(folder+'/'+k+'-'+m+'.png').ensureAlpha().raw().toBuffer()
    assert.equal(check,createHash('sha256').update(data).digest('hex'),k+'-'+m)
   }
   const left=await p.evaluate(async()=>{const a=document.querySelector('#a').getContext('2d').getImageData(0,0,1600,998).data;return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),v=>v.toString(16).padStart(2,'0')).join('')})
   const baseline=await sharp(folder+'/'+k+'-base.png').ensureAlpha().raw().toBuffer()
   assert.equal(left,createHash('sha256').update(baseline).digest('hex'),k+'-base')
   console.log(k,'pixel exact')
 }
 await p.locator('[data-view="crown"]').click()
 await p.locator('[data-mode="lens"]').click()
 await p.locator('#zoom').click()
 await p.locator('#toggle').click()
 await p.locator('#reset').click()
 assert.equal(await p.locator('#split').inputValue(),'50')
 assert.equal(await p.locator('#gain').textContent(),require('./gen/near.meta.json').quads.toLocaleString('en-US'))
 assert.equal(await p.locator('header').count(),1)
 for (const w of [960,768,414,375,320]){
  await p.setViewportSize({width:w,height:845})
  console.log('width',w,await p.evaluate(()=>document.body.scrollWidth))
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  if(w===375||w===960){
   await p.setViewportSize({width:w,height:await p.evaluate(()=>document.documentElement.scrollHeight)})
   await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))))
   await p.screenshot({path:out+'/look-'+w+'.png'})
  }
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.log(e.stack.slice(0,460));process.exitCode=1})
