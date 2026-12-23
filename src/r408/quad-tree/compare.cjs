'use strict'
// Store RGB differences from each baseline losslessly. An unmodified WebP
// baseline plus five deltas shares the identical background across variants.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp'),assert=require('node:assert/strict')
const dir=path.join(__dirname,'gen')
const root=path.resolve(process.env.SHOTS||path.join(dir,'shots'))
const bench=path.resolve(process.env.BENCH||path.join(dir,'bench.json'))
const dest=path.resolve(process.env.COMPARE||path.join(dir,'compare.html'))
const metrics=JSON.parse(fs.readFileSync(path.join(root,'metrics.json')))
const raw={width:1600,height:998,channels:3}
const read=k=>sharp(path.join(root,k+'.png')).removeAlpha().raw().toBuffer()
async function compose(){
 const shots={}
 for(const k of Object.keys(metrics)){
   const base=await read(k+'-base')
   assert.equal(base.length,raw.width*raw.height*3)
   assert.ok(base.equals(await read(k+'-base-repeat')),k+' repeated capture changed')
   const list=shots[k]={}
   const modes=['base','lens','polish','high','ctrl','raw']
   for(const m of modes){
    const d=m==='base'?base:await read(k+'-'+m)
    assert.equal(d.length,base.length)
    if(m!=='base')for(let i=0;i<base.length;i++)d[i]=(d[i]-base[i])&255
    list[m]=(await sharp(d,{raw}).webp({lossless:true,effort:2}).toBuffer()).toString('base64')
   }
   console.log(k,'lossless WebP encoded')
 }
 const {summary,info,N,rounds}=JSON.parse(fs.readFileSync(bench))
 for(const k of Object.keys(metrics)){
   for(const m of ['base','lens','polish','high'])assert.ok(summary[k][m].ms>0)
 }
 const html=fs.readFileSync(path.join(__dirname,'compare.html'),'utf8')
 const mark=fs.readFileSync(path.join(__dirname,'mark.html'),'utf8').trim()
 const json=JSON.stringify({shots,metrics,bench:summary,info,N,rounds}).replaceAll('<','\\u003c')
 fs.writeFileSync(dest,html.replace('__MARK__',()=>mark).replace('__DATA__',()=>json))
 console.log(dest,fs.statSync(dest).size)
}
compose().catch(e=>{console.error(e.message);process.exitCode=1})
