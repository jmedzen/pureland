'use strict'
// One continuous saddle at every fork. Directional strip refinement follows the
// opposite edge of each quad until it closes its topological loop, preventing
// T-junctions and never creating triangles across two adaptive Catmull-Clark passes.
const assert=require('node:assert/strict')
const {part}=require('./tree-quad.cjs')
const {audit,catmull,smoothNormals,normal,pos}=require('./surface.cjs')
function splitStrips(mesh,cfg){
 const {out:b,edgeId,n}=catmull(mesh)
 smoothNormals(b)
 const links=new Map()
 const pair=(u,v)=>{
   if(!links.has(u))links.set(u,[])
   if(!links.has(v))links.set(v,[])
   links.get(u).push(v);links.get(v).push(u)
 }
 function edges([x,y,z,w]){return [edgeId(x,y),edgeId(y,z),edgeId(z,w),edgeId(w,x)]}
 const score=new Map()
 for(const face of mesh.q){
   const e=edges(face)
   pair(e[0],e[2]);pair(e[1],e[3])
   for(let j=0;j<4;j++){
     const id=e[j]
     if(score.has(id))continue
     const ia=face[j],ib=face[(j+1)%4]
     const x=pos(b,ia),y=pos(b,ib)
     const m=x.clone().lerp(y,.5),err=pos(b,id).distanceTo(m)
     const r=Math.hypot(m.x,m.z),len=x.distanceTo(y)
     const root=m.y<2.4&&r<.72
     score.set(id,Math.max(
       len/(root?cfg.rootLen:cfg.branchLen),
       err/(root?cfg.rootErr:cfg.branchErr)
     ))
   }
 }
 const seen=new Set(),extra=new Set(),rings=[]
 for(const id of links.keys()){
   if(seen.has(id))continue
   let u=id
   const ring=[]
   while(!seen.has(u)){
     seen.add(u);ring.push(u)
     assert.equal(links.get(u).length,2)
     u=links.get(u).find(v=>!seen.has(v))??id
   }
   const quality=ring.map(k=>score.get(k)).sort((x,y)=>x-y)
   // Use high-quantile + peak sensitivity so a tight bend or terminal hook on
   // an otherwise straight strip is always refined cleanly.
   const pHi=quality[Math.min(ring.length-1,Math.floor(cfg.quantile*ring.length))]
   const cost=Math.max(pHi,quality.at(-1)*cfg.peakWeight)
   if(cost>=1)for(const x of ring)extra.add(x)
   rings.push([ring.length,cost])
 }
 const result=part('stem'),indices=new Map()
 function remap(i){
   if(!indices.has(i)){
     indices.set(i,result.v.length)
     result.v.push({...b.v[i]})
   }
   return indices.get(i)
 }
 const face=(...ids)=>result.q.push(ids.map(remap))
 for(const [i,q] of mesh.q.entries()){
   const [x,y,z,w]=q,[u,v,t,s]=edges(q)
   assert.ok(extra.has(u)===extra.has(t)&&extra.has(v)===extra.has(s))
   if(extra.has(u)&&extra.has(v)){
     const m=n+i
     face(x,u,m,s);face(u,y,v,m);face(m,v,z,t);face(s,m,t,w)
   }else if(extra.has(u)){
     face(x,u,t,w);face(u,y,z,t)
   }else if(extra.has(v)){
     face(x,y,v,s);face(s,v,z,w)
   }else face(x,y,z,w)
 }
 return {result,rings,extra}
}
function refineStem(control,rest){
 const src={...control,v:control.v.map((v,id)=>{
   const t=pos(control,id),height=t.y
   const ratio=.16+.30*Math.min(1,Math.hypot(t.x,t.z)/1.1)*Math.min(1,Math.max(0,height-1.2))
   return {...v,position:t.lerp(pos(rest,id),ratio).toArray()}
 })}
 const a=catmull(src).out
 // Refine all curved arms, fork saddles, lateral C-hooks, and fluted trunk to Level 2.
 const p1=splitStrips(a,{
   rootLen:.085,branchLen:.165,
   rootErr:.0020,branchErr:.0022,
   quantile:.80,peakWeight:.62
 })
 const result=p1.result
 // Evaluate limit-surface normals from one further Catmull-Clark step so
 // normals across every saddle and branch curve are C2-smooth.
 const limit=catmull(result).out
 smoothNormals(limit)
 for(let i=0;i<result.v.length;i++)result.v[i].normal=limit.v[i].normal
 const {result:r}=audit(result,true)
 console.log('Near stem strips',p1.rings.length,'edges split',p1.extra.size,'quads',r.quads)
 assert.equal(r.euler,2)
 assert.equal(r.open+r.nonmanifold+r.degenerate+r.twist+r.opposed,0)
 return result
}
module.exports={refineStem}
