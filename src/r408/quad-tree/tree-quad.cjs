// R408 study. Construct an authored, indexed quad cage before any WebGL conversion.
'use strict'
const assert=require('node:assert/strict')
const {source}=require('./capture.cjs')
const s=source(),{T,hi,lo,record,f,dir,emerald404,long404}=s
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const P=(a,r,h)=>V(Math.sin(a)*r,h,Math.cos(a)*r)
const {PI,cos,sin}=Math,tau=2*PI
const hiG=hi.g,loG=lo.g
const {patches,shapes}=hiG.userData
const names=['stem','gem','spray','stalk','petal','fruit','swag','chain','pearl','drop','peak']
const groups=(m,n,organ)=>patches.filter(p=>p[1]===m&&p[2]===n&&p[4]===organ)
const pos=(id,g=hiG)=>V().fromBufferAttribute(g.attributes.position,id)
const nrm=(id,g=hiG)=>V().fromBufferAttribute(g.attributes.normal,id)
const vertex=(id,g=hiG)=>{
 const a=g.attributes
 return {position:pos(id,g).toArray(),normal:nrm(id,g).toArray(),
    jewel:Array.from(a.jewel.array.subarray(3*id,3*id+3)),finish:[a.finish.getX(id)],flex:[a.flex.getX(id)],
    organ404:[a.organ404.getX(id)],uv:[a.uv.getX(id),a.uv.getY(id)],
    gemAxisX:Array.from(a.gemAxisX.array.subarray(id*4,id*4+4),v=>v/32767),
    gemAxisY:Array.from(a.gemAxisY.array.subarray(id*4,id*4+4),v=>v/32767),
    pathLight:Array.from(a.pathLight.array.subarray(id*4,id*4+4),v=>v/255)}
}
function part(k){return {key:k,v:[],q:[],patches:[],stones:[],beads:[],span:[]}}
function put(a,v){return a.v.push(v)-1}
function set(v,p,n){
 v.position=p.toArray()
 if(n)v.normal=n.normalize().toArray()
 return v
}
function patch(a,m,n,wrap,sample,ev=sample){
 const off=a.v.length,first=a.q.length,w=wrap?m:m+1
 const id=(i,j)=>off+j*w+(i%w)
 for(let j=0;j<=n;j++)for(let i=0;i<w;i++)put(a,sample(i/m,j/n))
 for(let j=0;j<n;j++)for(let i=0;i<m;i++)a.q.push([id(i,j),id(i+1,j),id(i+1,j+1),id(i,j+1)])
 a.patches.push({off,first,m,n,wrap,sample:ev})
}
// Baked vertex light is retained from the corresponding dense patch. At a
// seam, spatial vertices are welded. Each path keeps its own optical frame.
function patchSample(p,u,t){
 const [off,m,n,wrap]=p
 u=Math.max(0,Math.min(1,u));t=Math.max(0,Math.min(1,t))
 const x=u*m,y=t*n,i=Math.min(m-1,x|0),j=Math.min(n-1,y|0),k=off+(m+1)*j+i
 const ids=[k,k+1,k+m+1,k+m+2],a=x-i,b=y-j
 if(!a&&!b)return vertex(k)
 const vv=ids.map(v=>vertex(v)),w=[(1-a)*(1-b),a*(1-b),(1-a)*b,a*b]
 const v={}
 for(const key in vv[0])v[key]=vv[0][key].map((_,i)=>w[0]*vv[0][key][i]+w[1]*vv[1][key][i]+w[2]*vv[2][key][i]+w[3]*vv[3][key][i])
 v.normal=V(...v.normal).normalize().toArray()
 return v
}
function ringSurface(a,p,m,rows,amp=1){
 const [off,M]=p
 const sampler=(u,t)=>{
   const v=Math.min(rows.length-2,Math.floor(t*(rows.length-1))),alpha=t*(rows.length-1)-v
   const h=rows[v]*(1-alpha)+rows[v+1]*alpha
   const z=patchSample(p,u,h)
   if(amp!==1){
    const c=V()
    for(let i=0;i<M;i++)c.add(V(...patchSample(p,i/M,h).position))
    const mid=c.multiplyScalar(1/M),delta=V(...z.position).sub(mid)
    set(z,mid.addScaledVector(delta,amp))
   }
   return z
 }
 patch(a,m,rows.length-1,true,sampler)
}
// Reconstruct the exact smooth analytic spine (cubic Bezier on 9-segment shoots,
// quadratic arch on hanging strands, or linear petiole) and parallel-transport a
// circular cross-section with exact analytic radial normals across the seam.
function smoothTube(a,p,m,rows,amp=1){
 const [off,M,N]=p,C=[],R=[]
 for(let k=0;k<=N;k++){
   const c=V()
   for(let i=0;i<M;i++)c.add(pos(off+k*(M+1)+i))
   c.multiplyScalar(1/M);C.push(c)
   let r=0
   for(let i=0;i<M;i++)r+=pos(off+k*(M+1)+i).distanceTo(c)
   R.push(r/M)
 }
 let curveAt,tangentAt
 if(N===9){
   const P0=C[0],P3=C[9]
   const P1=C[0].clone().multiplyScalar(-5).addScaledVector(C[3],18).addScaledVector(C[6],-9).addScaledVector(C[9],2).multiplyScalar(1/6)
   const P2=C[0].clone().multiplyScalar(2).addScaledVector(C[3],-9).addScaledVector(C[6],18).addScaledVector(C[9],-5).multiplyScalar(1/6)
   const T0=P1.clone().sub(P0).multiplyScalar(3)
   curveAt=t=>{
     if(t<0)return P0.clone().addScaledVector(T0,t)
     const s=Math.min(1,t),u=1-s
     return P0.clone().multiplyScalar(u*u*u).addScaledVector(P1,3*u*u*s).addScaledVector(P2,3*u*s*s).addScaledVector(P3,s*s*s)
   }
   tangentAt=t=>{
     const s=Math.max(0,Math.min(1,t)),u=1-s
     const d=P1.clone().sub(P0).multiplyScalar(3*u*u).addScaledVector(P2.clone().sub(P1),6*u*s).addScaledVector(P3.clone().sub(P2),3*s*s)
     return d.lengthSq()>1e-16?d.normalize():P3.clone().sub(P0).normalize()
   }
 }else if(N>=2&&N%2===0){
   const B0=C[0],B2=C[N],mid=C[N>>1]
   const B1=mid.clone().multiplyScalar(2).addScaledVector(B0,-.5).addScaledVector(B2,-.5)
   const T0=B1.clone().sub(B0).multiplyScalar(2)
   curveAt=t=>{
     if(t<0)return B0.clone().addScaledVector(T0,t)
     const s=Math.min(1,t),u=1-s
     return B0.clone().multiplyScalar(u*u).addScaledVector(B1,2*u*s).addScaledVector(B2,s*s)
   }
   tangentAt=t=>{
     const s=Math.max(0,Math.min(1,t))
     const d=B1.clone().sub(B0).multiplyScalar(2*(1-s)).addScaledVector(B2.clone().sub(B1),2*s)
     return d.lengthSq()>1e-16?d.normalize():B2.clone().sub(B0).normalize()
   }
 }else{
   const dir=C[N].clone().sub(C[0]),unit=dir.clone().normalize()
   curveAt=t=>C[0].clone().addScaledVector(dir,t)
   tangentAt=()=>unit.clone()
 }
 const radiusAt=t=>{
   const s=Math.max(0,Math.min(1,t))*N,k=Math.min(N-1,Math.floor(s)),f=s-k
   const socket=N===9?(.60+.40*Math.min(1,Math.max(0,t)/.065)):1
   return Math.max(.0022,(R[k]*(1-f)+R[k+1]*f)*amp*socket)
 }
 const frames=[]
 let prevX=pos(off).sub(C[0])
 for(let j=0;j<rows.length;j++){
   const h=rows[j],ctr=curveAt(h),tan=tangentAt(h),rad=radiusAt(h)
   let X=prevX.clone().addScaledVector(tan,-prevX.dot(tan))
   if(X.lengthSq()<1e-12){
     const ref=Math.abs(tan.y)<.9?V(0,1,0):V(1,0,0)
     X=ref.cross(tan)
   }
   X.normalize()
   const Y=tan.clone().cross(X).normalize()
   prevX=X
   const h0=Math.max(rows[0],h-.02),h1=Math.min(rows.at(-1),h+.02)
   const ds=Math.max(1e-5,curveAt(h1).distanceTo(curveAt(h0)))
   const slope=-(radiusAt(h1)-radiusAt(h0))/ds
   frames.push({h,ctr,tan,X,Y,rad,slope})
 }
 const evalAt=(u,t)=>{
   const f=t*(frames.length-1),j=Math.min(frames.length-2,Math.max(0,Math.floor(f))),alpha=f-j
   let ctr,tan,X,Y,rad,slope,h
   if(alpha<1e-7){
     ;({h,ctr,tan,X,Y,rad,slope}=frames[j])
   }else if(alpha>1-1e-7){
     ;({h,ctr,tan,X,Y,rad,slope}=frames[j+1])
   }else{
     const A=frames[j],B=frames[j+1]
     h=A.h*(1-alpha)+B.h*alpha
     ctr=curveAt(h);tan=tangentAt(h);rad=radiusAt(h)
     X=A.X.clone().lerp(B.X,alpha);X.addScaledVector(tan,-X.dot(tan)).normalize()
     Y=tan.clone().cross(X).normalize()
     slope=A.slope*(1-alpha)+B.slope*alpha
   }
   const z=patchSample(p,u,Math.max(0,Math.min(1,h)))
   const ang=u*tau,ca=cos(ang),sa=sin(ang)
   const radial=X.clone().multiplyScalar(ca).addScaledVector(Y,sa)
   const nrm=radial.clone().addScaledVector(tan,slope).normalize()
   return set(z,ctr.clone().addScaledVector(radial,rad),nrm)
 }
 patch(a,m,rows.length-1,true,evalAt)
}
// A single continuous trunk with 108 shared saddles. Pair adjacent segments of
// each end ring with a common centre to close it using quads, including the root.
function trunk(a){
 for(let i=0;i<record.points.length;i++)put(a,vertex(i,loG))
 for(const face of record.faces){
   if(face.length===4)a.q.push(face.slice())
   else{
    assert.equal(face.length%2,0)
    const center=put(a,vertex(a.v.length,loG))
    for(let i=0;i<face.length;i+=2)a.q.push([face[i],face[i+1],face[(i+2)%face.length],center])
   }
 }
 assert.equal(a.v.length,loG.userData.framework.vertices)
 assert.equal(a.q.length,5888)
}
// Each stone is a closed trapezohedron. The top and bottom poles connect
// to alternating girdle corners. No doubled planes, open fan or hidden n-gon.
function gems(a){
 const hex=[[1,.42],[0,1.047],[-1,.42],[-1,-.428],[0,-1.065],[1,-.428]]
 // Keep extra girdle corners on the largest terminal leaves. Small paired
 // stones share a six-corner profile, releasing faces for both flower whorls.
 const outer=new Set(shapes.map((v,i)=>[v.unit,i]).filter(([,i])=>i%7===6)
   .sort((a,b)=>b[0]-a[0]).slice(0,105).map(([,i])=>i))
 for(const [k,shape] of shapes.entries()){
   const big=outer.has(k),loop=big?emerald404:hex
   const {center,X,Y,Z,unit,start,end}=shape
   const N=loop.length,off=a.v.length
   const make=(x,y,z,id)=>{
    const p=center.clone().addScaledVector(X,x*unit).addScaledVector(Y,y*long404*unit).addScaledVector(Z,z*unit)
    const v=vertex(id)
    v.gemAxisX[3]=z;v.uv=[.5+.5*x,.5+.5*y]
    v.normal=X.clone().multiplyScalar(x).addScaledVector(Y,y/long404).addScaledVector(Z,z*3.6).normalize().toArray()
    return set(v,p)
   }
   for(let i=0;i<N;i++){
    const [x,y]=loop[i],z=(i%2?-1:1)*(big?.092:.115)
    put(a,make(x,y,z,start+1+8*(z>0?4:3)+Math.round(i*8/N)%8))
   }
   const up=put(a,make(0,0,.574,end-1)),down=put(a,make(0,0,-.574,start))
   const at=i=>off+(i%N),first=a.q.length
   for(let i=0;i<N;i+=2){
    a.q.push([up,at(i),at(i+1),at(i+2)])
    a.q.push([down,at(i+3),at(i+2),at(i+1)])
   }
   a.stones.push({shape,off,N,first,make})
 }
 assert.equal(a.stones.length,1708)
 assert.equal(a.q.length,10458)
}
// The narrow individual stems are curved two-sided blades. Their sockets
// are sampled at the same three stations as the paired leaves.
function shoots(branch,stalk){
 for(const p of groups(7,9,3))smoothTube(branch,p,4,[0,.48,1],1.14)
 for(const p of groups(4,1,3)){
   const [off]=p
   const d=pos(off+5).sub(pos(off)).normalize()
   const l=pos(off+2).sub(pos(off))
   const n=l.clone().cross(d).normalize()
   patch(stalk,1,1,false,(u,t)=>{
     const s=patchSample(p,u*.5,t)
     const c=V(...patchSample(p,0,t).position).add(V(...patchSample(p,.5,t).position)).multiplyScalar(.5)
     return set(s,c.addScaledVector(l,(u-.5)*1.1).addScaledVector(n,sin(u*PI)*.004),n.clone())
   })
 }
}
function flowers(petal,fruit,near=false){
 const petals=groups(8,10,5)
 const vessels=groups(20,10,6)
 assert.equal(petals.length,33*20)
 for(const [i,p] of petals.entries()){
   const k=Math.floor(i/20),center=hi.fruit[k],scale=(pos(vessels[k][0]+210).y-center.y)/.418
   const form=require('./corolla.cjs').corolla({p,i,center,scale,V,P,patchSample,pos,set})
   if(near)patch(petal,4,10,false,form.close)
   else patch(petal,2,1,false,form.control)
 }
 if(near)return
 assert.equal(hi.fruit.length,33)
 for(const [idx,p] of vessels.entries()){
   const mid=hi.fruit[idx],scale=(pos(p[0]+10*21).y-mid.y)/.418
   const radial=pos(petals[20*idx][0]+4).sub(mid);radial.y=0;radial.normalize()
   const profile=[[.003,-.094],[.162,-.026],[.079,.068],[.146,.171],[.119,.25],[.049,.342],[.067,.399],[.013,.469]]
   const sample=(u,t)=>{
     const j=Math.min(6,Math.floor(t*7)),a=t*7-j
     const [r,h]=profile[j].map((v,k)=>v*(1-a)+profile[j+1][k]*a)
     const v=patchSample(p,u,Math.min(1,Math.max(0,(t*7-1.4)/5.6))),phi=u*tau
     const n=P(phi,profile[j+1][1]-profile[j][1],profile[j][0]-profile[j+1][0]).normalize()
     v.gemAxisY=[radial.x,0,radial.z,r]
     v.uv=[u,h];v.gemAxisX=[Math.sin(phi),0,Math.cos(phi),scale*.5]
     return set(v,mid.clone().add(P(phi,r*scale,h*scale)),n)
   }
   patch(fruit,6,7,true,sample)
 }
}
// Cubic seed for round pearls. Project the first refinement back to the
// ellipsoid instead of letting the Catmull-Clark stencil shrink the ball.
function sphere(part,center,r,h,id){
 const off=part.v.length,first=part.q.length
 for(const i of [0,1,2,3,4,5,6,7]){
  const n=V(i&1?1:-1,i&2?1:-1,i&4?1:-1).normalize()
  put(part,set(vertex(id),center.clone().add(n.clone().multiply(V(r,h,r)).multiplyScalar(1.14)),n))
 }
 for(const face of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])
  part.q.push(face.map(v=>v+off))
 part.beads.push({off,first,center,r,h})
}
function network({swag,chain,pearl,drop,peak}){
 const shell=groups(3,10,-1)[0][0]
 for(const [idx,p]of groups(3,10,-1).entries()){
  const layer=idx%7,side=Math.floor(idx/7)
  const radius=[5.126,5.024,4.65,4.056,3.52,2.464,1.132][layer]
  const y=[3.864,4.979,6.248,7.196,8.035,8.906,9.623][layer]
  const angle=(side+1)*tau/16,X=P(angle+PI*.5,1,0),Z=P(angle,1,0),Y=V(0,1,0)
  const chord=2*radius*sin(PI/16),dip=.367-.037*layer,mid=Z.clone().multiplyScalar(radius*cos(PI/16)).addScaledVector(Y,y)
  patch(swag,3,2,true,(u,t)=>{
    const v=patchSample(p,u,t)
    const tangent=X.clone().multiplyScalar(chord).addScaledVector(Y,-4*dip*(1-2*t)).normalize()
    const normal=Z.clone().multiplyScalar(cos(u*tau)).addScaledVector(tangent.cross(Z),sin(u*tau))
    const path=mid.clone().addScaledVector(X,(t-.5)*chord).addScaledVector(Y,-4*dip*t*(1-t))
    v.uv=[u,t];v.gemAxisX=[...X.toArray(),-.8];v.gemAxisY=[...Z.toArray(),layer/7]
    v.organ404=[-1]
    return set(v,path.addScaledVector(normal,.0113),normal)
  })
  swag.span.push({side,layer,n:14-layer,radius,y})
 }
 for(const p of groups(3,4,-1).filter(p=>p[0]>shell))smoothTube(chain,p,4,[0,1],1.47)
 for(const p of groups(5,8,-1))smoothTube(chain,p,4,[0,1],1.2)
 for(const p of groups(4,1,-1))smoothTube(chain,p,4,[0,1],1.2)
 for(const p of groups(4,8,-1))smoothTube(chain,p,4,[0,1],1.22)
 for(const p of groups(12,7,-1)){
   const [off]=p
   const center=pos(off).add(pos(off+13*7+6)).multiplyScalar(.5)
   sphere(pearl,center,.054,.054,off)
 }
 for(const b of s.beads)if(b.r===.033)sphere(pearl,b.q,b.r,b.h,b.start)
 for(const p of groups(16,4,-1))ringSurface(drop,p,4,[.04,.5,.988],1.06)
 const p=groups(12,8,-1)[0],start=peak.v.length
 ringSurface(peak,p,6,[.09,.25,.415,.585,.75,.91])
 for(const top of [false,true]){
   const id=put(peak,vertex(p[0]+(top?13*8:0)))
   const o=start+(top?30:0)
   for(let i=0;i<6;i+=2)peak.q.push([id,o+i,o+i+1,o+(i+2)%6].slice()[top?'slice':'reverse']())
 }
}
function cage(){
 const a=Object.fromEntries(names.map(k=>[k,part(k)]))
 trunk(a.stem);gems(a.gem);shoots(a.spray,a.stalk);flowers(a.petal,a.fruit);network(a)
 const n=names.reduce((v,k)=>v+a[k].q.length,0)
 assert.equal(n,25000)
 return a
}
if(require.main===module)for(const [key,p] of Object.entries(cage()))console.log(key,p.v.length,p.q.length)
module.exports={s,dir,names,cage,V,T,P,put,set,patchSample,vertex,part,patch,pos,groups,sphere,flowers,ringSurface,smoothTube}
