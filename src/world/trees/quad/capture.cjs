'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=path.join(__dirname,'gen')
fs.mkdirSync(dir,{recursive:true})
const project=path.resolve(process.env.PURELAND||path.join(__dirname,'../../../..'))
const root=path.join(project,'src')
if(require.main===module)(async()=>{
 process.env.PURELAND_REFERENCE=path.join(dir,'reference.html')
 const a=await require(path.join(project,'tests/scene/simulation.cjs'))(false)
 a.start()
 const {group,places}=a.sanctuary403.orchard.groups[1]
 const info={}
 for(const m of group){
   const l=m.userData.lod404,g=m.geometry
   const meta=info[l]={v:g.attributes.position.count,faces:g.index.count/3,attrs:{}}
   for(const k of ['position','pathLight']){
    const x=g.getAttribute(k);if(!x)continue;const buf=x.array
    const bin=Buffer.from(buf.buffer,buf.byteOffset,buf.byteLength)
    fs.writeFileSync(path.join(dir,'base'+l+'-'+k+'.bin'),bin)
    meta.attrs[k]=[buf.constructor.name,x.itemSize,buf.byteLength,x.normalized]
   }
   console.log(l,meta.v,meta.faces,places.length)
 }
 assert.equal(info[0].faces,1016336)
 fs.writeFileSync(path.join(dir,'reference.json'),JSON.stringify(info))
})().catch(e=>{console.error(e.message.slice(0,280),e.stack.slice(-460));process.exitCode=1})
function read(name){return fs.readFileSync(path.join(root,name+'.js'),'utf8')}
function source(){
 const T=require('three'),beads=[],record={}
 const forms=read('rendering/materials/forms')
 .replace('patches.push([off,m,n,wrap])','patches.push([off,m,n,wrap,role,used,sample])')
 .replace('g.userData.jewels=crystals.length;', 'g.userData.shapes=crystals.slice();g.userData.jewels=crystals.length;')
 .replaceAll('const a=vertex(V(q.x,q.y-h,q.z),c,k)','beads.push({q,r,h,c,k,start:count});const a=vertex(V(q.x,q.y-h,q.z),c,k)')
 const arbor=read('world/trees/arbor')
    .replace('compact?[-.078,.056,.29,.543,.754]', 'compact?[-.09,-.017,.046,.137,.263,.447,.547,.638,.714,.816,.931]')
    .replace('compact?[0,.4,.465,.553,.711,.88,1]', 'compact?(j===0?[0,.18,.4,.465,.553,.711,.88,1]:[0,.4,.465,.553,.711,.88,1])')
    .replace('compact?[.193,.462,.781,1]', 'compact?(j===2||j===3?[.206,.615,1]:[.193,.462,.781,1])')
    .replace('const result=refine404(pts,faces,level===0?2:level===1?1:0);',
 'if(level===2){record.points=pts.map(p=>p.slice());record.faces=faces.map(f=>f.slice());}const result=refine404(pts,faces,level===0?2:level===1?1:0);')
 const tree=read('world/trees/tree').replace('const f=atelier404(T);','const f=atelier404(T,true);')
 const buildApi=src=>Function('T','record','beads',[forms,src,tree,'return {get:i=>treeForm404(T,i,false),emerald404,long404,refine404,tintStone404,f:atelier404(T)}'].join('\n'))(T,record,beads)
 // Verify exact vertex correspondence with the pre-lit orchard before
 // evaluating the smooth, flute-free cylindrical branch surfaces.
 const rawApi=buildApi(arbor),rawHi=rawApi.get(0)
 assert(Buffer.from(rawHi.g.attributes.position.array.buffer).equals(fs.readFileSync(path.join(dir,'base0-position.bin'))),'game and authored vertex positions differ')
 beads.length=0
 const smoothArbor=arbor.replace('const flute=1+.041*ridge;','const flute=1;')
 assert.notEqual(smoothArbor,arbor,'expected branch fluting term in arbor.js')
 const api=buildApi(smoothArbor)
 const hi=api.get(0),count=beads.length,lo=api.get(2)
 for(const [l,{g}]of [[0,hi],[2,lo]]){
  const light=fs.readFileSync(path.join(dir,'base'+l+'-pathLight.bin'))
  assert.equal(light.length,g.attributes.position.count*4)
  g.setAttribute('pathLight',new T.BufferAttribute(Uint8Array.from(light),4,true))
 }
 return {T,hi,lo,beads:beads.slice(0,count),...api,rawGet:rawApi.get,record,dir}
}
module.exports={source,dir,project}
