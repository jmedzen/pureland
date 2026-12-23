'use strict'
// One continuous saddle at every fork. A second, directional refinement
// follows the opposite edge of each quad until it reaches its starting edge.
// Splitting a complete strip prevents T junctions and never creates triangles.
const assert=require('node:assert/strict')
const {part}=require('./tree-quad.cjs')
const {audit,catmull,smoothNormals,pos}=require('./surface.cjs')
function refineStem(control,rest){
 const src={...control,v:control.v.map((v,id)=>{
   const t=pos(control,id),height=t.y
   const ratio=.16+.30*Math.min(1,Math.hypot(t.x,t.z)/1.1)*Math.min(1,Math.max(0,height-1.2))
   return {...v,position:t.lerp(pos(rest,id),ratio).toArray()}
 })}
 const a=catmull(src).out
 const {out:b,edgeId,n}=catmull(a)
 const links=new Map()
 const pair=(u,v)=>{
   if(!links.has(u))links.set(u,[])
   if(!links.has(v))links.set(v,[])
   links.get(u).push(v);links.get(v).push(u)
 }
 function edges([x,y,z,w]){return [edgeId(x,y),edgeId(y,z),edgeId(z,w),edgeId(w,x)]}
 const score=new Map()
 for(const face of a.q){
   const e=edges(face)
   pair(e[0],e[2]);pair(e[1],e[3])
   for(let j=0;j<4;j++){
     const id=e[j]
     if(score.has(id))continue
     const x=pos(b,face[j]),y=pos(b,face[(j+1)%4])
     const m=x.clone().lerp(y,.5),err=pos(b,id).distanceTo(m)
     const r=Math.hypot(m.x,m.z)
     const len=x.distanceTo(y)
     // Keep more longitudinal samples on long bent arms and radial
     // samples on the broad, fluted lower trunk.
     const root=m.y<2.4&&r<.72
     score.set(id,Math.max(len/(root?.085:.319),err/(root?.0022:.0104)))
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
   const cost=quality[Math.floor(.68*ring.length)]
   if(cost>=1)for(const x of ring)extra.add(x)
   rings.push([ring.length,cost])
 }
 smoothNormals(b)
 const result=part('stem'),indices=new Map()
 function remap(i){
   if(!indices.has(i)){
     indices.set(i,result.v.length)
     result.v.push(b.v[i])
   }
   return indices.get(i)
 }
 const face=(...ids)=>result.q.push(ids.map(remap))
 for(const [i,q] of a.q.entries()){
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
 const {result:r}=audit(result,true)
 console.log('Near stem strips',rings.length,'edges split',extra.size,'quads',r.quads)
 assert.equal(r.euler,2)
 assert.equal(r.open+r.nonmanifold+r.degenerate+r.twist+r.opposed,0)
 return result
}
module.exports={refineStem}
