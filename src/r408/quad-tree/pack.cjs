'use strict'
const fs=require('node:fs'),z=require('node:zlib'),assert=require('node:assert/strict')
const {names,dir}=require('./tree-quad.cjs')
const {levels}=require('./evaluate.cjs')
const {audit}=require('./surface.cjs')
const formats={position:[Float32Array,3,1],jewel:[Uint16Array,3,65535],finish:[Int8Array,1,1],uv:[Float32Array,2,1],flex:[Float32Array,1,1],organ404:[Float32Array,1,1],gemAxisX:[Int16Array,4,32767],gemAxisY:[Int16Array,4,32767],normal:[Int16Array,3,32767],pathLight:[Uint8Array,4,255]}
const pack=(set,key)=>{
 const order=names.slice(),V=[],Q=[],groups={},faces={},objects=[]
 for(const k of order){
   const p=set[k],{result:r,split}=audit(p)
   assert.equal(r.nonmanifold+r.degenerate+r.folded+r.twist+r.dup+r.opposed,0,k+' '+JSON.stringify(r))
   groups[k]={first:Q.length,count:p.q.length,off:V.length,n:p.v.length,stats:r};faces[k]=r.quads
   // A rotation leaves the quad intact and chooses its better diagonal
   // for the final on-device WebGL conversion.
   const qs=p.q.map(([a,b,c,d],i)=>split[i]?[b,c,d,a]:[a,b,c,d])
   for(const q of qs)Q.push(q.map(i=>i+V.length))
   for(const v of p.v)V.push(v)
   if(key==='ctrl'||key==='raw'){
    const round=x=>Math.round(1e7*x)/1e7
    objects.push({name:k,vertices:p.v.map(v=>v.position.map(round)),normals:p.v.map(v=>v.normal.map(round)),quads:qs,
      uv:p.v.map(v=>v.uv.map(round)),axis:k==='gem'?p.v.map(v=>[...v.gemAxisX,...v.gemAxisY].map(round)):[],
      color:p.v.map(v=>[...v.jewel.map(round),v.organ404[0],v.finish[0]])})
   }
 }
 const blocks=[],attr={},n=V.length
 let offset=0
 function add(name,arr,dim,norm){
   const buf=Buffer.from(arr.buffer),pad=Buffer.alloc((4-buf.length%4)%4)
   attr[name]=[arr.constructor.name,dim,norm,offset,arr.length]
   blocks.push(buf,pad)
   offset+=buf.length+pad.length
 }
 for(const [name,[Type,dim,mult]] of Object.entries(formats)){
   const a=new Type(n*dim)
   for(let i=0;i<n;i++){
    const v=V[i][name]
    assert.equal(v.length,dim)
    for(let j=0;j<dim;j++)a[i*dim+j]=mult===1?v[j]:Math.round(mult*Math.max(-1,Math.min(v[j],1)))
   }
   add(name,a,dim,mult!==1)
 }
 const type=n<65536?Uint16Array:Uint32Array
 add('quads',type.from(Q.flat()),4,false)
 const bin=Buffer.concat(blocks),compressed=z.deflateSync(bin,{level:8})
 const meta={key,v:n,quads:Q.length,groups,attr,bytes:bin.length,compressed:compressed.length}
 fs.writeFileSync(dir+'/'+key+'.qz',compressed)
 fs.writeFileSync(dir+'/'+key+'.meta.json',JSON.stringify(meta))
 if(objects.length)fs.writeFileSync(dir+'/'+key+'.model.json',JSON.stringify(objects))
 console.log(key,n,Q.length,bin.length,compressed.length,JSON.stringify(faces))
 return meta
}
if(require.main===module){
 const {raw,ctrl,high,near}=levels()
 for(const [k,set]of Object.entries({raw,ctrl,high})){
  const m=pack(set,k)
  assert.equal(m.quads,k==='high'?100000:25000)
 }
 if(!process.env.SEED_ONLY){
   const m=pack(near,'near')
   assert(m.quads>25000&&m.quads<100000)
 }
}
module.exports={pack}
