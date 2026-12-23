'use strict'
// Independent of the original high-poly comparison. Pair identical, timed
// crystal-mode captures, even when the previous game lacked the new bookmarks.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const sharp=require('sharp')
const inputs=[process.argv[2]||'gen/before',process.argv[3]||'gen/after']
const output=path.resolve(process.env.REVIEW||'gen/review.html')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const stats=inputs.map(dir=>JSON.parse(fs.readFileSync(path.join(dir,'stats.json'))))
const near=JSON.parse(read('gen/near.meta.json')).quads
const points=['crown','petalSide','petalBelow','branch','branchSide','root','tree']
async function build(){
  const data={}
  for(const key of points){
    const [prev,now]=stats.map(rows=>{
      const hits=rows.filter(x=>x.mode==='lens'&&x.key===key)
      assert.equal(hits.length,1,key)
      return hits[0]
    })
    assert.deepEqual(prev.cam,now.cam,'Camera/time mismatch at '+key)
    for(const prop of ['width','height','renderer','rt','eco','game'])assert.equal(prev.info[prop],now.info[prop],prop)
    assert.equal(now.info.rt,true)
    assert.equal(prev.info.report[0][1],50000)
    assert.equal(now.info.report[0][1],near*2)
    assert.equal(prev.info.report[1][1],now.info.report[1][1])
    data[key]=await Promise.all(inputs.map(async dir=>{
      const img=sharp(path.join(dir,key+'-lens.png')).removeAlpha()
      const result=await img.webp({lossless:true,effort:2}).toBuffer({resolveWithObject:true})
      assert.equal(result.info.width,1600)
      assert.equal(result.info.height,998)
      return result.data.toString('base64')
    }))
  }
  const body=read('review.html')
    .replace('__MARK__',()=>read('mark.html').trim())
    .replace('__PAIRS__',()=>JSON.stringify(data))
  fs.writeFileSync(output,body)
  console.log('Paired',points.length,'matched crystal captures',output,Buffer.byteLength(body))
}
build().catch(e=>{console.error(String(e.stack).slice(0,540));process.exitCode=1})
