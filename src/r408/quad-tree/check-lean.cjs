'use strict'
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const file=pathToFileURL(process.env.LEAN||'gen/lean.html').href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-gpu','--mute-audio']})
 try{
  for(const mobile of [false,true]){
   const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1250,height:780},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1})
   const errors=[]
   const fail=e=>{console.log(e.slice(0,480));errors.push(e)}
   p.on('pageerror',e=>fail(e.message))
   p.on('console',m=>{if(m.type()==='error'||/INVALID_OPERATION|context lost/i.test(m.text()))fail(m.text())})
   await p.route(/^https?:/,r=>r.abort())
   await p.addInitScript(()=>{
    const rf=requestAnimationFrame
    let t=0
    performance.now=()=>t
    window.requestAnimationFrame=f=>f.name==='tick'?(window.step=()=>{t+=100;f(t)},1):rf(f)
   })
   await p.goto(file+(mobile?'?quality=eco&lite=1':'?quality=high&rt=on')+'#view=tree',{waitUntil:'domcontentloaded'})
   await p.waitForFunction(()=>window.__quad408&&window.step,null,{timeout:60000})
   const info=await p.evaluate(async near=>{
     const w=window.__pureLand,q=window.__quad408
     for(let i=0;i<16;i++)step()
     const g=q.source[1],h=q.source[0],f=g.userData.fruit404
     const seed={lean:q.lean,active:q.active,shared:g.index===h.index&&g.attributes.position===h.attributes.position,
       tags:[g.userData.study,h.userData.study],faces:g.userData.quadFaces.length/4,
       keys:[...q.cache.keys()],sockets:f.sockets.length,leaves:f.leaves.length/10,
       controls:[...document.querySelectorAll('[data-qmode]')].map(b=>b.dataset.qmode)}
     for(const mode of ['polish','lens',q.active]){
       await q.choose(mode)
       for(const key of ['tree','branch','crown','crystal','root','branchSide','petalSide','petalBelow']){
         if(!q.go(key))throw Error(key)
         for(let i=0;i<6;i++)step()
         if(!q.meshes.every((m,i)=>m.geometry.index.count===6*(mode==='lens'&&!i?near:25000)&&q.proxies[i].every(proxy=>proxy.geometry===m.geometry)))throw Error('proxy mismatch')
       }
     }
     const select=document.querySelector('#treeStudy408 select')
     function travel(key){
       select.value=key
       if(select.value!==key)throw Error('Missing option '+key)
       select.dispatchEvent(new Event('change'))
     }
     travel('fruitLight')
     for(let i=0;i<52;i++)step()
     const ordinary=w.fruitCanopy404.state().find(x=>!x.hasLand&&x.age>x.unfold)
     if(!ordinary)throw Error('Flower-only interaction missing')
     travel('tenLands')
     for(let i=0;i<59;i++)step()
     const c=w.fruitCanopy404,land=c.state().find(x=>x.hasLand)
     const moved=land&&c.advance(land.serial,w.view404().now)
     for(let i=0;i<12;i++)step()
     const next=c.state().find(x=>x.serial===land?.serial)
     const gl=__RT.renderer.getContext()
     return {...seed,land:land?.direction,next:next?.direction,moved,gl:gl.getError(),lost:gl.isContextLost()}
   },require('./gen/near.meta.json').quads)
   console.log('lean',mobile?'eco':'high',JSON.stringify(info))
   assert.equal(info.lean,true);assert.equal(info.active,mobile?'polish':'lens')
   assert.equal(info.shared,true)
   assert.deepEqual(info.tags,['ctrl','ctrl']);assert.deepEqual(info.keys,mobile?['ctrl']:['ctrl','near'])
   assert.deepEqual(info.controls,['polish','lens'])
   assert.equal(info.faces,25000);assert.equal(info.sockets,33);assert.equal(info.leaves,1708)
   assert.equal(info.moved,true);assert.notEqual(info.land,info.next)
   assert.equal(info.gl,0);assert.equal(info.lost,false);assert.deepEqual(errors,[])
   await p.screenshot({path:'gen/realm-'+(mobile?'eco':'high')+'.png'})
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
