// Transfer the pre-lit reference surface to the lower-resolution cage.
// Use the nearest oriented triangle and its barycentric weights at each sample.
'use strict'
const {s,V,T}=require('./tree-quad.cjs')
const {normal,pos}=require('./surface.cjs')
const source=s.hi.g,A=source.attributes,idx=source.index.array
const cell=.081
const cellId=(x,y,z)=>x+y*256+z*65536
const bins=new Map()
const tr=new T.Triangle(),v=V(),pt=V(),uv=V(),best=V()
function build(){
 for(let i=0;i<source.userData.framework.triangles*3;i+=3){
   const a=tr.a.fromBufferAttribute(A.position,idx[i]),b=tr.b.fromBufferAttribute(A.position,idx[i+1]),c=tr.c.fromBufferAttribute(A.position,idx[i+2])
   const ix=Math.floor(Math.min(a.x,b.x,c.x)/cell),iy=Math.floor(Math.min(a.y,b.y,c.y)/cell),iz=Math.floor(Math.min(a.z,b.z,c.z)/cell)
   const X=Math.floor(Math.max(a.x,b.x,c.x)/cell),Y=Math.floor(Math.max(a.y,b.y,c.y)/cell),Z=Math.floor(Math.max(a.z,b.z,c.z)/cell)
   for(let x=ix;x<=X;x++)for(let y=iy;y<=Y;y++)for(let z=iz;z<=Z;z++){
    const k=cellId(x,y,z)
    if(!bins.has(k))bins.set(k,[])
    bins.get(k).push(i)
   }
 }
}
function find(p,ref){
 if(!bins.size)build()
 let cost=Infinity,id=-1
 const ix=Math.floor(p.x/cell),iy=Math.floor(p.y/cell),iz=Math.floor(p.z/cell)
 function scan(x,y,z){
   const a=bins.get(cellId(x,y,z));if(!a)return
   for(const i of a){
    tr.a.fromBufferAttribute(A.position,idx[i]);tr.b.fromBufferAttribute(A.position,idx[i+1]);tr.c.fromBufferAttribute(A.position,idx[i+2])
    tr.closestPointToPoint(p,pt)
    const d=pt.distanceToSquared(p)
    if(d>=cost)continue
    const dot=tr.getNormal(v).dot(ref)
    if(dot< -.14)continue
    const k=d+.00039*(1-dot)**2
    if(k<cost){cost=k;best.copy(pt);id=i}
   }
 }
 scan(ix,iy,iz)
 const bound=Math.min(cell,Math.sqrt(cost))
 for(let x=ix-1;x<=ix+1;x++)for(let y=iy-1;y<=iy+1;y++)for(let z=iz-1;z<=iz+1;z++){
   if(x===ix&&y===iy&&z===iz)continue
   if(x*cell-p.x>bound||p.x-(x+1)*cell>bound||y*cell-p.y>bound||p.y-(y+1)*cell>bound||z*cell-p.z>bound||p.z-(z+1)*cell>bound)continue
   scan(x,y,z)
 }
 if(id<0)return
 tr.a.fromBufferAttribute(A.position,idx[id]);tr.b.fromBufferAttribute(A.position,idx[id+1]);tr.c.fromBufferAttribute(A.position,idx[id+2])
 tr.getBarycoord(best,uv)
 const a=idx[id],b=idx[id+1],c=idx[id+2],sample=(key,j)=>{
  const {array:r,itemSize:w}=A[key];return uv.x*r[a*w+j]+uv.y*r[b*w+j]+uv.z*r[c*w+j]
 }
 return {p:best.clone(),cost,sample}
}
function transfer(part,fix=false){
 for(const [i,a] of part.v.entries()){
   const pt=pos(part,i),n=normal(part,i),near=find(pt,n)
   if(!near)continue
   const {p,sample,cost}=near,top=Math.min(1,Math.max(0,(pt.y-.93)/2))
   const confidence=1/(1+cost*1174)
   const shaded=V(...a.normal.map((_,j)=>sample('normal',j))).normalize()
   const blend=confidence*(1-.51*top)
   if(!fix)a.position=pt.lerp(p,(.83-.59*top)*confidence).toArray()
   a.normal=n.lerp(shaded,.96*blend).normalize().toArray()
   a.uv=a.uv.map((x,j)=>x*(1-blend)+sample('uv',j)*blend)
   a.organ404=a.organ404.map((x,j)=>x*(1-blend)+sample('organ404',j)*blend)
   a.jewel=a.jewel.map((x,j)=>x*(1-blend)+sample('jewel',j)*blend)
   a.pathLight=a.pathLight.map((x,j)=>sample('pathLight',j)/255)
 }
}
module.exports={transfer}
