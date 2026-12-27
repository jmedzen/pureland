'use strict'
const assert=require('node:assert/strict')
const {s,cage,V,T,part,dir,names,patchSample,vertex,put,set,flowers,ringSurface,smoothTube,groups}=require('./tree-quad.cjs')
const {catmull,audit,normal,smoothNormals,pos}=require('./surface.cjs')
const {emerald404,long404}=s
const planes=emerald404.map(([x,y],i)=>{
 const [a,b]=emerald404[(i+1)%8],d=x*b-y*a
 return [(b-y)/d,(x-a)/d]
})
function fair(p){
 for(let k=0;k<7;k++){
   const {twist}=audit(p)
   if(!twist.length)break
   const q=catmull(p).out
   for(const i of new Set(twist.flatMap(j=>p.q[j])))p.v[i].position=pos(p,i).lerp(pos(q,i),.6).toArray()
 }
 assert.equal(audit(p).twist.length,0)
}
// Recover the tightly polished crown/table rather than rounding off the gems.
// Each target is projected in the local attachment frame, including the UV and
// depth fields used by the light transport shader.
function projectGem(p,{out,n,edgeId}){
 for(const {off,N,first,make,shape}of p.stones){
  const at=i=>off+(i%N),u=off+N,d=u+1
  function align(id,x,y,z,r){
    const s=Math.max(...planes.map(([a,b])=>a*x+b*y))
    const nearest=shape.start+1+8*(z>0?5:2)+(Math.round(Math.atan2(y,x)*4/Math.PI)+8)%8
    out.v[id]=make(x*r/s,y*r/s,z,nearest)
  }
  out.v[u]=make(0,0,.526,shape.end-1);out.v[d]=make(0,0,-.526,shape.start)
  for(let i=0;i<N;i++){
   const [x,y]=p.v[at(i)].uv.map(v=>v*2-1),[xx,yy]=p.v[at(i+1)].uv.map(v=>v*2-1)
   const sign=i%2?-1:1
   align(at(i),x,y,.051*sign,.997)
   align(edgeId(at(i),at(i+1)),x+xx,y+yy,0,1.)
   align(edgeId(at(i),sign===1?u:d),x,y,sign*.478,.524)
   const apex=at(i+1)
   const [qx,qy]=p.v[apex].uv.map(v=>v*2-1)
   align(n+first+i,qx,qy,sign*.409,.708)
  }
 }
}
function projectGrid(p,{out,n,edgeId}){
 for(const {off,first,m,n:h,wrap,sample} of p.patches){
   const w=wrap?m:m+1,id=(i,j)=>off+j*w+i%w
   for(let j=0;j<=h*2;j++)for(let i=0;i<2*m+(wrap?0:1);i++){
     const a=i>>1,b=j>>1
     let to
     if(i%2&&j%2)to=n+first+m*b+a
     else if(i%2)to=edgeId(id(a,b),id(a+1,b))
     else if(j%2)to=edgeId(id(a,b),id(a,b+1))
     else to=id(a,b)
     assert(Number.isInteger(to))
     out.v[to]=sample(i/(2*m),j/(2*h))
   }
 }
}
function projectBead(p,{out}){
 for(const {first,center,r,h}of p.beads){
   const verts=new Set(out.q.slice(first*4,(first+6)*4).flat())
   for(const i of verts){
    const d=pos(out,i).sub(center).divide(V(r,h,r)).normalize()
    set(out.v[i],d.clone().multiply(V(r,h,r)).add(center),d.divide(V(r,h,r)).normalize())
   }
 }
}
function levels(){
 const raw=cage()
 fair(raw.stem)
 smoothNormals(raw.stem)
 const ctrl={},high={}
 for(const key of names){
   const p=raw[key],q=catmull(p),out=high[key]=q.out
   if(key==='gem')projectGem(p,q)
   if(key==='pearl')projectBead(p,q)
   if(key!=='peak')projectGrid(p,q)
   if(key==='stem'){
     // Sample the second refinement at shared vertex IDs before fitting.
     const r=catmull(out).out
     smoothNormals(r)
     for(let i=0;i<out.v.length;i++)out.v[i]=r.v[i]
     require("./resample.cjs").transfer(out);fair(out)
   }
   if(['stalk','swag','fruit','drop','peak'].includes(key))smoothNormals(out)
   ctrl[key]={key,v:p.v.map((v,i)=>{
    if(key==="stem")return {...out.v[i]}
    if(key==='gem')return out.v[i]
    if(key==='pearl')return set({...v},pos(p,i),normal(out,i))
    return {...v,normal:out.v[i].normal}
   }),q:p.q}
 }
 for(let k=0;k<32;k++){const bad=audit(ctrl.stem).twist;if(!bad.length)break;for(const i of new Set(bad.flatMap(j=>ctrl.stem.q[j])))ctrl.stem.v[i].position=pos(ctrl.stem,i).lerp(pos(raw.stem,i),.36).toArray()}
 if(!process.env.SEED_ONLY&&require('fs').existsSync(dir+'/positions-fit.json')){
   const fit=JSON.parse(require('fs').readFileSync(dir+'/positions-fit.json','utf8'))
   assert.equal(fit.length,ctrl.stem.v.length)
   for(let i=0;i<fit.length;i++)ctrl.stem.v[i].position=fit[i]
   smoothNormals(ctrl.stem)
   const {transfer}=require('./resample.cjs')
   transfer(ctrl.stem,true)
   // Generate the branch close-up tier from the fitted quad cage.
   const ref=catmull(ctrl.stem).out
   smoothNormals(ref)
   transfer(ref);fair(ref)
   high.stem=ref
 }
 const near={...ctrl}
 if(!process.env.SEED_ONLY){
   near.stem=require('./branch-surface.cjs').refineStem(ctrl.stem,raw.stem)
   near.spray=part('spray')
   const sprayRows=[0,.055,.13,.22,.32,.42,.52,.62,.72,.82,.91,1]
   for(const p of groups(7,9,3))smoothTube(near.spray,p,8,sprayRows,1.10)
   near.stalk=part('stalk')
   for(const p of groups(4,1,3))smoothTube(near.stalk,p,5,[0,1],1.02)
   near.chain=part('chain')
   const shell=groups(3,10,-1)[0][0]
   for(const p of groups(3,4,-1).filter(p=>p[0]>shell))smoothTube(near.chain,p,6,[0,.25,.5,.75,1],1.36)
   for(const p of groups(5,8,-1))smoothTube(near.chain,p,6,[0,.2,.4,.6,.8,1],1.16)
   for(const p of groups(4,1,-1))smoothTube(near.chain,p,6,[0,1],1.16)
   for(const p of groups(4,8,-1))smoothTube(near.chain,p,6,[0,.2,.4,.6,.8,1],1.18)
   near.petal=part('petal')
   flowers(near.petal,null,true)
   for(const p of [near.spray,near.stalk,near.chain,near.petal])audit(p,true)
 }
 return {raw,ctrl,high,near}
}
if(require.main===module){
 const a=levels()
 for(const k of ['raw','ctrl','high']){console.log(k);for(const p of Object.values(a[k]))audit(p,true)}
}
module.exports={levels,fair,projectGrid,projectGem,projectBead}
