'use strict'
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {fileURLToPath,pathToFileURL}=require('node:url')
const start=path.resolve(process.env.ENTRY||path.join(__dirname,'gen/index.html'))
const dest=path.resolve(process.env.OUT||path.join(__dirname,'gen/visual'))
const ready='[data-ready="yes"]'
fs.mkdirSync(dest,{recursive:true})
;(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-gpu','--mute-audio']})
  try{
    const p=await b.newPage({viewport:{width:1440,height:900}})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message.slice(0,200)))
    p.on('console',m=>{if(m.type()==='error'||/INVALID_OPERATION/i.test(m.text()))errors.push(m.text().slice(0,200))})
    await p.route(/^https?:/,r=>r.abort())
    await p.goto(pathToFileURL(start).href)
    await p.waitForSelector(ready)
    assert.equal(await p.textContent('#count'),require('./gen/near.meta.json').quads.toLocaleString('en-US'))
    const links=await p.locator('#labMenu a,.hub a').evaluateAll(nodes=>nodes.map(a=>a.href))
    for(const href of links){
      const f=fileURLToPath(href)
      assert.ok(f.startsWith(path.dirname(start)+path.sep))
      assert.ok(fs.statSync(f).size>100000,f)
    }
    assert.ok(new Set(links).size>=5)
    const snap=async name=>{
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
      await p.screenshot({path:path.join(dest,name+'.png')})
    }
    await snap('hubdesktop')
    await p.click('[data-style="wire"]')
    await p.check('#sub')
    await p.waitForFunction(()=>document.querySelector('#count').textContent==='100,000')
    await p.uncheck('#sub')
    await p.waitForFunction(()=>document.querySelector('#count').textContent==='25,000')
    await p.click('[data-style="color"]')
    await p.click('#destinations [data-open="timings"]')
    const first=p.locator('#timings tbody tr').first()
    assert.equal(await p.locator('#timings tbody tr').count(),6)
    const values=require('./measurements.json').desktop.summary.tree
    assert.equal(await first.locator('td').nth(1).textContent(),(Math.round(values.lens.ms*100)/100).toFixed(2))
    await p.click('[data-metric="p90"]')
    assert.deepEqual(await first.locator('td').allTextContents(),['base','lens','polish','high'].map(k=>values[k].p90.toFixed(1)))
    await snap('hubtimings')
    await p.keyboard.press('Escape')
    for(const w of [1080,986,850,800,768,390,320]){
      await p.setViewportSize({width:w,height:w===320?640:844})
      const fits=await p.evaluate(()=>{
        const rect=s=>document.querySelector(s).getBoundingClientRect()
        return rect('header').bottom<=rect('#actions').top&&rect('.mark').right<rect('#labMenu').left
          &&rect('.play408').right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth
      })
      assert.ok(fits,'Header overlaps at '+w)
      if(w===390)await snap('hubphone')
    }
    await p.click('#more408')
    await p.click('#links408 [data-open="timings"]')
    assert.equal(await p.locator('dialog[open]').count(),1)
    await p.click('[data-metric="ms"]')
    await snap('hubnarrow')
    await p.click('#timings .leave')
    await p.click('#more408')
    await p.click('#links408 [data-open="files408"]')
    assert.ok(await p.locator('#files408 a[download]').count()>=3)
    await snap('hubfiles')
    await p.click('#files408 .leave')
    await p.setViewportSize({width:1120,height:760})
    const target=await p.locator('.play408').evaluate(a=>a.href)
    await p.click('.play408')
    await p.waitForURL(target)
    await p.waitForFunction(()=>window.__quad408?.lean&&window.__pureLand?.view404().started,null,{timeout:60000})
    await p.waitForSelector('#arrival404',{state:'hidden'})
    await snap('hubgame')
    console.log('Entry checked',new Set(links).size,'destinations. Game mode',await p.evaluate(()=>window.__quad408.active))
    await p.goBack()
    await p.waitForSelector(ready)
    await p.click('#destinations [data-open="files408"]')
    await p.waitForSelector('#files408[open]')
    assert.deepEqual(errors,[])
    console.log('OK',start)
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
