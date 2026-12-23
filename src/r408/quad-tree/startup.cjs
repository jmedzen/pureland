'use strict'
// Compare a normal R408 launch with the two-tier build. The switchable
// comparison keeps source geometry resident, so it cannot represent this case.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const files={base:path.join(__dirname,'gen/reference.html'),lean:path.join(__dirname,'gen/lean.html')}
const rounds=Number(process.env.PAIRS||4)
const median=x=>{const y=x.slice().sort((a,b)=>a-b);return (y[(y.length-1)>>1]+y[y.length>>1])*.5}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-gpu','--mute-audio']})
 const results={runs:[],summary:{}}
 try{
  for(let n=-1;n<rounds;n++){
    for(const tag of n>0&&n%2?['lean','base']:['base','lean']){
      const page=await b.newPage({viewport:{width:1250,height:780},deviceScaleFactor:1})
      const errors=[]
      page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,300))})
      await page.route(/^https?:/,r=>r.abort())
      await page.addInitScript(()=>{
        const raf=window.requestAnimationFrame.bind(window)
        let measuring=false
        window.requestAnimationFrame=fn=>{
          if(measuring||fn.name!=='tick')return raf(fn)
          measuring=true
          return raf(ts=>{
            fn(ts)
            const gl=window.__RT.renderer.getContext()
            gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
            window.arrived408=performance.now()
          })
        }
      })
      const file=files[tag]
      await page.goto(pathToFileURL(file).href+'?quality=high&rt=on#view=tree',{waitUntil:'domcontentloaded',timeout:90000})
      await page.waitForFunction(()=>window.arrived408&&window.__pureLand?.view404().started,null,{timeout:80000})
      const info=await page.evaluate(()=>{
        const v=__pureLand.view404(),r=__RT.renderer
        const meshes=__pureLand.sanctuary403.orchard.groups[1].group.filter(m=>m.userData.lod404<2)
        const seen=new Set()
        let bytes=0
        const triangles=meshes.map(({geometry:g})=>{
          for(const a of [g.index,...Object.values(g.attributes)]){
            if(!seen.has(a.array)){seen.add(a.array);bytes+=a.array.byteLength}
          }
          return g.index.count/3
        })
        return {ms:Math.round(window.arrived408),bytes,triangles,location:[v.x,v.z],rt:v.rt,gl:r.domElement.width+'x'+r.domElement.height}
      })
      assert.deepEqual(errors,[])
      assert.deepEqual(info.triangles,tag==='lean'?[require('./gen/near.meta.json').quads*2,50000]:[1016336,244264])
      assert.equal(info.rt,true)
      assert.equal(info.gl,'1600x998')
      const result={n,tag,fileBytes:fs.statSync(file).size,...info}
      console.log(JSON.stringify(result))
      if(n>=0)results.runs.push(result)
      await page.close()
    }
  }
  for(const tag of Object.keys(files)){
    const a=results.runs.filter(r=>r.tag===tag)
    assert(a.every(x=>x.bytes===a[0].bytes&&x.location.join()===results.runs[0].location.join()))
    results.summary[tag]={ms:median(a.map(x=>x.ms)),geometryBytes:a[0].bytes,fileBytes:a[0].fileBytes}
  }
  console.log('Summary',JSON.stringify(results.summary))
  fs.writeFileSync(path.join(__dirname,'gen/startup.json'),JSON.stringify(results,null,2)+'\n')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1})
