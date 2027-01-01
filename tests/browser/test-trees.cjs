// NODE_PATH=src/world/trees/quad/node_modules node tests/browser/test-trees.cjs [HTML path or Pages URL]
'use strict'
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const entry=process.argv[2]||path.resolve(__dirname,'../../index.html')
const version=Number(fs.readFileSync(path.resolve(__dirname,'../../src/release.txt'),'utf8'))
const poses=require('../../src/world/trees/quad/views.json')
const detail=require('../../src/world/trees/quad/data/near.meta.json')
const control=require('../../src/world/trees/quad/data/ctrl.meta.json')
async function verify(browser,compact){
 const page=await browser.newPage({viewport:compact?{width:390,height:844}:{width:1250,height:780},hasTouch:compact,isMobile:compact,deviceScaleFactor:1})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message.slice(0,270)))
 page.on('console',m=>{if(m.type()==='error'||/INVALID_OPERATION|CONTEXT_LOST|FRAMEBUFFER_INCOMPLETE/i.test(m.text()))errors.push(m.text().slice(0,270))})
 try{
  const url=new URL(/^https?:/.test(entry)?entry:pathToFileURL(entry))
  url.searchParams.set('quality',compact?'eco':'high')
  if(compact)url.searchParams.set('lite','1')
  url.hash='view=petalSide'
  if(url.protocol==='file:')await page.route(/^https?:/,r=>r.abort())
  await page.addInitScript(()=>{
    const raf=requestAnimationFrame
    let time=0
    performance.now=()=>time
    window.requestAnimationFrame=fn=>fn.name==='tick'?(window.step408=()=>{time+=50;fn(time)},1):raf(fn)
  })
  const response=await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000})
  if(response)assert(response.ok())
  await page.waitForFunction(()=>window.step408&&window.__pureLand?.view404().started,null,{timeout:95000})
  const info=await page.evaluate(()=>{
   window.scene408=__pureLand
   const w=scene408
   const active=w.sanctuary403.orchard.groups[1].group
   window.read408=()=>{
     for(let i=0;i<8;i++)step408()
     const [near,mid]=active
     const g=near.geometry,h=mid.geometry,gl=__RT.renderer.getContext()
     const {x,y,z,yaw,pitch}=w.view404()
     return {key:g.userData.study,quads:g.userData.quadFaces.length/4,triangles:g.index.count/3,
       optical:Array.isArray(near.material)&&near.material[1]?.defines?.VESSEL408===1,
       mid:h.index.count/3,shared:g.index===h.index&&g.attributes.position===h.attributes.position,
       anchors:g.userData.fruit404===h.userData.fruit404,frame:g.userData.framework,sites:h.userData.fruit404.sockets.length,
       leaves:h.userData.jewels,cam:[x,y,z,yaw,pitch],gl:gl.getError(),lost:gl.isContextLost(),mode:w.graphics().mode}
   }
   window.travel408=key=>{
     const d=w.roam.stops.find(item=>item.key===key)
     if(!d)throw Error('Missing destination '+key)
     w.visits402.travel(d)
   }
   return {initial:read408(),release:w.version,guide:!!document.querySelector('#treeStudy408'),
     model:w.maitreya404.tiers[0].geometry.index.count/3}
  })
  assert.equal(info.release,version);assert.equal(info.guide,false);assert.equal(info.model,52196)
  function check(s,lens){
    const m=lens?detail:control
    assert.equal(s.key,lens?'near':'ctrl');assert.equal(s.quads,m.quads)
    assert.equal(s.optical,lens);assert.equal(s.shared,!lens);assert.equal(s.mid,control.quads*2)
    assert.equal(s.triangles,m.quads*2);assert.equal(s.frame.joins,108)
    assert.equal(s.sites,33);assert.equal(s.leaves,1708);assert(s.anchors)
    assert.equal(s.gl,0);assert.equal(s.lost,false)
  }
  check(info.initial,!compact)
  const cam=poses[0]
  assert.equal(cam.key,'petalSide')
  assert(Math.hypot(...info.initial.cam.map((x,i)=>x-[cam.x,cam.y+1.6,cam.z,cam.yaw,cam.pitch][i]))<.05)
  for(const mode of ['high','balanced','eco','high']){
    await page.evaluate(mode=>scene408.roam.scale(mode),mode)
    await page.waitForFunction(k=>scene408.sanctuary403.orchard.groups[1].group[0].geometry.userData.study===k,mode==='high'?'near':'ctrl')
    const shown=await page.evaluate(()=>read408())
    check(shown,mode==='high')
    assert.equal(shown.mode,mode)
    if(mode==='high')await page.evaluate(()=>{
      window.nearReleased=false
      scene408.sanctuary403.orchard.groups[1].group[0].geometry.addEventListener('dispose',()=>{window.nearReleased=true})
    })
    if(mode==='eco')assert.equal(await page.evaluate(()=>window.nearReleased),true)
  }
  // Two rapid changes must not install the first request after the second.
  await page.evaluate(()=>{for(const mode of ['fast','high','balanced','high'])scene408.roam.scale(mode)})
  for(const {key} of poses){
    const shot=await page.evaluate(key=>{travel408(key);return read408()},key)
    check(shot,true)
  }
  const landmarks=await page.evaluate(()=>{
    const w=scene408,canopy=w.fruitCanopy404
    travel408('fruitLight')
    for(let i=0;i<108;i++)step408()
    const hasPlain=canopy.state().some(s=>!s.hasLand&&s.age>s.unfold)
    travel408('tenLands')
    for(let i=0;i<115;i++)step408()
    const land=canopy.state().find(s=>s.hasLand)
    const advanced=land&&canopy.advance(land.serial,w.view404().now)
    return {hasPlain,advanced}
  })
  assert(landmarks.hasPlain&&landmarks.advanced,JSON.stringify(landmarks))
  assert.deepEqual(errors,[])
  console.log(compact?'compact':'desktop','R'+version,info.initial.key,'→ preset switches, 4 new cameras, 108 joins, both fruit interactions, smiling Maitreya OK')
 }catch(error){console.error(errors.slice(0,4));throw error}finally{await page.close()}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
 try{for(const compact of [false,true])await verify(b,compact)}finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,850));process.exitCode=1})
