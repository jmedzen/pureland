// Orthographic object-space bake of the real crown and pavilion, measured
// in the stone's frame. RGB holds the geometric normal. A holds local height.
'use strict'
const {s,dir,V}=require('./tree-quad.cjs'),fs=require('node:fs'),z=require('node:zlib')
const sharp=require('sharp'),assert=require('node:assert/strict')
async function bake(size=512){
 const g=s.hi.g,{start,end,X,Y,Z,center,unit}=g.userData.shapes[0]
 const projected=[]
 for(let i=start;i<end;i++){
   const p=V().fromBufferAttribute(g.attributes.position,i).sub(center).multiplyScalar(1/unit)
   projected.push(V(p.dot(X),p.dot(Y),p.dot(Z)))
 }
 const arr=new Uint8Array(size*size*4),hit=new Uint8Array(size*size)
 let count=0
 for(let i=0;i<g.index.count;i+=3){
   const a=g.index.array[i]
   if(a<start||a>=end)continue
   const [p,q,r]=[a,g.index.array[i+1],g.index.array[i+2]].map(j=>projected[j-start])
   const B=q.clone().sub(p),C=r.clone().sub(p),n=B.clone().cross(C)
   if(n.z<1e-6)continue
   const d=1/n.z;n.normalize();count++
   const coord=(v,k)=>(.5+.5*v[k]/(k==='y'?s.long404:1))*size-.5
   const bounds=k=>[Math.max(0,Math.floor(Math.min(...[p,q,r].map(v=>coord(v,k))))),Math.min(size-1,Math.ceil(Math.max(...[p,q,r].map(v=>coord(v,k)))))]
   const [x0,x1]=bounds('x'),[y0,y1]=bounds('y')
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
     const u=(x+.5)*2/size-1-p.x,v=((y+.5)*2/size-1)*s.long404-p.y
     const t=(u*C.y-v*C.x)*d,w=(v*B.x-u*B.y)*d
     if(t< -1e-6||w< -1e-6||t+w>1.000001)continue
     const h=p.z+t*B.z+w*C.z,j=y*size+x
     hit[j]=1
     arr.set([n.x*.5+.5,n.y*.5+.5,n.z*.5+.5,h/.54].map(t=>Math.max(0,Math.min(255,Math.round(t*255)))),4*j)
   }
 }
 const coverage=hit.reduce((a,b)=>a+b,0)/hit.length
 assert(coverage>.73&&coverage<.91)
 for(let pass=0;pass<12;pass++){
  const prev=hit.slice()
  for(let i=0;i<hit.length;i++)if(!prev[i]){
   for(const d of [-1,1,-size,size])if(prev[i+d]&&Math.abs(i%size-(i+d)%size)<=1){
    arr.copyWithin(i*4,(i+d)*4,(i+d)*4+4);hit[i]=1;break
   }
  }
 }
 for(let j=0;j<hit.length;j++)if(!hit[j])arr.set([128,128,255,0],j*4)
 fs.writeFileSync(dir+'/facet.z',z.deflateSync(arr,{level:9}))
 fs.writeFileSync(dir+'/facet.rgba',arr)
 await sharp(arr,{raw:{width:size,height:size,channels:4}}).flip().png().toFile(dir+'/facet.png')
 console.log('Baked',count,'crown planes',size,coverage)
}
if(require.main===module)bake().catch(e=>{console.error(e);process.exitCode=1})
module.exports={bake}
