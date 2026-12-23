'use strict'
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {fileURLToPath,pathToFileURL}=require('node:url')
const {createHash}=require('node:crypto'),sharp=require('sharp')
const file=path.resolve(process.env.REVIEW||path.join(__dirname,'gen/review.html'))
const out=path.resolve(process.env.OUT||path.join(__dirname,'gen/visual'))
const sources=[process.argv[2]||path.join(__dirname,'gen/before'),process.argv[3]||path.join(__dirname,'gen/after')]
fs.mkdirSync(out,{recursive:true})
;(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-gpu','--mute-audio']})
  try{
    const p=await b.newPage({viewport:{width:1440,height:930}})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message.slice(0,160)))
    p.on('console',m=>{if(m.type()==='error'||/INVALID_OPERATION|context lost/i.test(m.text()))errors.push(m.text().slice(0,160))})
    await p.route(/^https?:/,r=>r.abort())
    await p.goto(pathToFileURL(file).href)
    const wait=k=>p.waitForSelector('[data-ready="'+k+'"][aria-busy="false"]')
    await wait('crown')
    const snap=async name=>{
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
      await p.screenshot({path:path.join(out,'review-'+name+'.png'),fullPage:true})
    }
    await snap('desktop')
    const keys=await p.locator('[data-view]').evaluateAll(els=>els.map(el=>el.dataset.view))
    assert.equal(keys.length,7)
    for(const key of keys){
      await p.click('[data-view="'+key+'"]')
      await wait(key)
      const link=await p.locator('#play').evaluate(a=>a.href)
      assert.equal(new URL(link).hash,'#view='+key)
      assert.ok(fs.statSync(fileURLToPath(link)).size>1e6)
      const pixels=await p.locator('#pair img').evaluateAll(images=>Promise.all(images.map(async img=>{
        const c=document.createElement('canvas')
        c.width=img.naturalWidth;c.height=img.naturalHeight
        const ctx=c.getContext('2d');ctx.drawImage(img,0,0)
        const h=await crypto.subtle.digest('SHA-256',ctx.getImageData(0,0,c.width,c.height).data)
        return Array.from(new Uint8Array(h),n=>n.toString(16).padStart(2,'0')).join('')
      })))
      for(const [i,dir] of sources.entries()){
        const buf=await sharp(path.join(dir,key+'-lens.png')).ensureAlpha().raw().toBuffer()
        assert.equal(pixels[i],createHash('sha256').update(buf).digest('hex'),key+' '+i)
      }
      console.log(key,'both images exact')
    }
    await p.click('[data-view="petalSide"]');await wait('petalSide')
    await p.click('[data-cut="0"]')
    assert.equal(await p.locator('#drag').inputValue(),'0')
    assert.ok(!await p.locator('#left').isVisible())
    await p.click('[data-cut="100"]')
    assert.ok(!await p.locator('#right').isVisible())
    await p.click('[data-cut="50"]')
    await p.focus('#drag');await p.keyboard.press('ArrowLeft')
    assert.equal(await p.locator('#drag').inputValue(),'49.5')
    const f=await p.locator('#frame').boundingBox()
    await p.mouse.move(f.x+.49*f.width,f.y+.4*f.height)
    await p.mouse.down();await p.mouse.move(f.x+.72*f.width,f.y+.4*f.height);await p.mouse.up()
    assert.ok(Number(await p.locator('#drag').inputValue())>68)
    await p.dblclick('#drag')
    assert.equal(await p.getAttribute('#zoom','aria-pressed'),'true')
    await p.click('#zoom')
    for(const w of [985,841,740,610,390,320]){
      await p.setViewportSize({width:w,height:830})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('nav').getBoundingClientRect().bottom<document.querySelector('#frame').getBoundingClientRect().top),String(w))
      if([390,320].includes(w))await snap(String(w))
    }
    await p.setViewportSize({width:1250,height:780})
    const target=await p.locator('#play').evaluate(a=>a.href)
    await p.click('#play')
    await p.waitForURL(target)
    await p.waitForFunction(()=>window.__quad408?.lean&&window.__pureLand?.view404().started,null,{timeout:70000})
    const view=await p.evaluate(()=>{
      const {x,y,z,yaw,pitch}=__pureLand.view404()
      return {active:__quad408.active,key:document.querySelector('#treeStudy408 select').value,cam:[x,y,z,yaw,pitch]}
    })
    assert.equal(view.active,'lens')
    assert.equal(view.key,'petalSide')
    // Compare camera to camera. World bookmarks record foot height.
    const ref=JSON.parse(fs.readFileSync(path.join(sources[1],'stats.json'))).find(row=>row.key===view.key&&row.mode==='lens')
    assert.ok(Math.hypot(...view.cam.map((v,i)=>ref.cam[i]-v))<.01,JSON.stringify(view))
    assert.deepEqual(errors,[])
    console.log('OK',view)
  }finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,600));process.exitCode=1})
