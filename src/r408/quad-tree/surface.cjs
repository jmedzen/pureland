// Subdivide shared quad edges exactly once. The boundary stencil is cubic.
// The final step optionally fits the new samples to the measured parent surface.
'use strict'
const assert=require('node:assert/strict')
const {cage,V,T,part,s,dir,names,patchSample,vertex,put,set}=require('./tree-quad.cjs')
const pos=(p,i)=>V(...p.v[i].position)
const normal=(p,i)=>V(...p.v[i].normal)
const edge=(a,b)=>a<b?a*1000000+b:b*1000000+a
function audit(p,detail=false){
 const edges=new Map(),used=new Set(),deg=[],fold=[],split=[],twist=[]
 let min=Infinity,mis=0,open=0,closed=0,multi=0,dup=0
 const fset=new Set(),cn=new Map()
 for(const v of p.v)for(const k in v)assert(v[k].every(Number.isFinite),'bad '+p.key+' '+k)
 for(const [idx,q] of p.q.entries()){
   assert.equal(q.length,4);assert.equal(new Set(q).size,4)
   const key=q.slice().sort((a,b)=>a-b).join(',')
   if(fset.has(key))dup++
   fset.add(key)
   const n=V()
   for(let j=0;j<4;j++){
    const a=q[j],b=q[(j+1)%4]
    used.add(a);n.add(normal(p,a))
    const id=edge(a,b)
    if(!edges.has(id))edges.set(id,[])
    edges.get(id).push(a<b?1:-1)
   }
   const [a,b,c,d]=q.map(i=>pos(p,i))
   const v1=b.clone().sub(a).cross(c.clone().sub(a)),v2=c.clone().sub(a).cross(d.clone().sub(a))
   const v3=c.clone().sub(b).cross(d.clone().sub(b)),v4=d.clone().sub(b).cross(a.clone().sub(b))
   const A=v1.length(),B=v2.length(),C=v3.length(),D=v4.length()
   const ar=(A+B)*.5
   min=Math.min(ar,min)
   if(Math.min(A,B,C,D)<1.e-12)deg.push(idx)
   const t1=v1.clone().normalize().dot(v2.clone().normalize()),t2=v3.clone().normalize().dot(v4.clone().normalize())
   if(Math.max(t1,t2)<=0)fold.push(idx)
   if(t1<0||t2<0)twist.push(idx)
   if(v1.clone().add(v2).dot(n)<-1.e-8)mis++
   split.push(t1>=t2?0:1)
 }
 for(const e of edges.values()){
   if(e.length===1)open++
   else if(e.length===2&&e[0]+e[1]===0)closed++
   else multi++
 }
 assert.equal(used.size,p.v.length)
 const r={vertices:p.v.length,quads:p.q.length,edges:edges.size,open,nonmanifold:multi,degenerate:deg.length,folded:fold.length,twist:twist.length,dup,opposed:mis,areaMin:min,euler:p.v.length+p.q.length-edges.size}
 if(detail)console.log(p.key,p.q.length,'open',open,'bad',multi,deg.length,fold.length,twist.length,'rev',mis,'Eul',r.euler,deg.slice(0,2),fold.slice(0,3))
 return {result:r,split,twist,fold}
}
function mix(vs,w){
 const a={}
 for(const key in vs[0]){
   const k=vs[0][key].length,arr=Array(k).fill(0)
   for(let j=0;j<vs.length;j++)for(let i=0;i<k;i++)arr[i]+=vs[j][key][i]*(w?w[j]:1/vs.length)
   a[key]=arr
 }
 a.finish[0]=Math.round(a.finish[0])
 a.normal=V(...a.normal).normalize().toArray()
 return a
}
function topology(p){
 const n=p.v.length,F=p.q.length,e=new Map(),adj=p.v.map(()=>({f:[],x:[],b:[]}))
 for(const [i,q] of p.q.entries())for(let j=0;j<4;j++){
   const a=q[j],b=q[(j+1)%4],k=edge(a,b)
   if(!e.has(k)){
    e.set(k,{id:n+F+e.size,a,b,faces:[]})
    adj[a].x.push(b);adj[b].x.push(a)
   }
   e.get(k).faces.push(i)
   adj[a].f.push(i)
 }
 for(const {a,b,faces} of e.values())if(faces.length===1){adj[a].b.push(b);adj[b].b.push(a)}
 const edgeId=(a,b)=>e.get(edge(a,b)).id
 return {adj,e,edgeId,n}
}
function catmull(p){
 const {adj,e,edgeId,n}=topology(p)
 const out=part(p.key),q=out.q,v=out.v
 for(const [i,f] of p.q.entries()){
  v[n+i]=mix(f.map(id=>p.v[id]))
  for(let j=0;j<4;j++)q.push([f[j],edgeId(f[j],f[(j+1)%4]),n+i,edgeId(f[j],f[(j+3)%4])])
 }
 for(const {id,a,b,faces} of e.values()){
  assert(faces.length<=2)
  v[id]=faces.length===1?mix([p.v[a],p.v[b]]):mix([p.v[a],p.v[b],v[n+faces[0]],v[n+faces[1]]])
 }
 for(const [i,{f,x,b}] of adj.entries()){
  if(b.length){
    assert.equal(b.length,2)
    v[i]=mix([p.v[i],p.v[b[0]],p.v[b[1]]],[.75,.125,.125])
  }else{
    const k=x.length
    assert.equal(f.length,k)
    const a=[p.v[i],...x.map(i=>p.v[i]),...f.map(i=>v[n+i])]
    v[i]=mix(a,[1-2/k,...Array(k*2).fill(1/(k*k))])
  }
 }
 return {out,edgeId,n}
}
function smoothNormals(p){
 // Angle-weighted corner normals avoid a diagonal bias on irregular quads.
 const normals=p.v.map(()=>V())
 for(const f of p.q){
  const xyz=f.map(i=>pos(p,i))
  for(let j=0;j<4;j++){
   const a=xyz[(j+1)%4].clone().sub(xyz[j]).normalize(),b=xyz[(j+3)%4].clone().sub(xyz[j]).normalize()
   const angle=Math.acos(Math.max(-1,Math.min(1,a.dot(b))))
   normals[f[j]].addScaledVector(a.cross(b).normalize(),angle)
  }
 }
 for(const [i,v]of p.v.entries())if(normals[i].lengthSq()>1.e-15)v.normal=normals[i].normalize().toArray()
}
if(require.main===module){
 const seed=cage()
 for(const p of Object.values(seed))audit(p,true)
 for(const p of Object.values(seed))audit(catmull(p).out,true)
}
module.exports={audit,catmull,smoothNormals,topology,mix,normal,edge,pos}
