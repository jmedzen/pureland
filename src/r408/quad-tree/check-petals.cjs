'use strict'
// Use the same quad diagonals as the browser and check the complete 20-petal
// rosette at every socket. All stations share one local rest pose.
const T=require('three'),fs=require('node:fs'),z=require('node:zlib'),path=require('node:path')
const assert=require('node:assert/strict')
const gen=path.join(__dirname,'gen'),ray=new T.Ray(),hit=new T.Vector3()
function enters(a,b){
 for(let i=0;i<3;i++){
   const d=ray.direction.subVectors(a[(i+1)%3],a[i]),len=d.length()
   ray.origin.copy(a[i]);d.normalize()
   if(ray.intersectTriangle(b[0],b[1],b[2],false,hit)){
     const dist=ray.origin.distanceTo(hit)
     if(dist>1.e-7&&dist<len-1.e-7)return true
   }
 }
 return false
}
function check(key){
 const meta=JSON.parse(fs.readFileSync(path.join(gen,key+'.meta.json')))
 const raw=z.inflateSync(fs.readFileSync(path.join(gen,key+'.qz')))
 const attr=name=>{
   const [type,,,at,count]=meta.attr[name]
   return new globalThis[type](raw.buffer,raw.byteOffset+at,count)
 }
 const points=attr('position'),quads=attr('quads')
 const {first,count}=meta.groups.petal
 const faces=count/(33*20)
 assert(Number.isInteger(faces))
 const collisions=[]
 for(let flower=0;flower<33;flower++){
   const list=[]
   for(let j=0;j<20;j++){
     const triangles=[],box=new T.Box3()
     function append(p){
       const bbox=new T.Box3().setFromPoints(p)
       box.union(bbox)
       triangles.push({p,bbox})
     }
     for(let k=0;k<faces;k++){
       const index=4*(first+(flower*20+j)*faces+k)
       const [a,b,c,d]=[0,1,2,3].map(i=>new T.Vector3().fromArray(points,3*quads[index+i]))
       append([a,b,c]);append([a,c,d])
     }
     for(const other of list){
       if(!other.box.intersectsBox(box))continue
       const crossed=triangles.some(a=>other.triangles.some(b=>
         a.bbox.intersectsBox(b.bbox)&&(enters(a.p,b.p)||enters(b.p,a.p))))
       if(crossed)collisions.push([flower,other.j,j])
     }
     list.push({j,triangles,box})
   }
 }
 console.log(key,faces,'quads per petal, intersecting pairs',collisions.length,JSON.stringify(collisions.slice(0,15)))
 return collisions.length
}
assert.equal(['raw','ctrl','high','near'].map(check).reduce((a,b)=>a+b,0),0)
