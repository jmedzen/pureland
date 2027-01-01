'use strict'
// Export only the original continuous high-resolution trunk. This is a local
// exchange artifact with no API access, credentials, scripts, or external URIs.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {source,dir}=require('./capture.cjs')
const out=path.join(dir,'stem')
fs.mkdirSync(out,{recursive:true})
const s=source(),g=s.hi.g,{vertices:n,triangles:t}=g.userData.framework
const positions=g.attributes.position.array.slice(0,n*3)
const normals=g.attributes.normal.array.slice(0,n*3)
const indices=Uint32Array.from(g.index.array.subarray(0,3*t))
const chunks=[],views=[],accessors=[]
let size=0
function put(a,type,componentType,target,min,max){
 const data=Buffer.from(a.buffer,a.byteOffset,a.byteLength),offset=size
 const stride=type==='SCALAR'?1:3
 const i=accessors.length
 assert.equal(size%4,0)
 views.push({buffer:0,byteOffset:size,byteLength:data.length,target})
 accessors.push({bufferView:i,componentType,type,count:a.length/stride,min,max})
 chunks.push(data);size+=data.length
 return i
}
let min=[Infinity,Infinity,Infinity],max=min.map(x=>-x)
for(let i=0;i<positions.length;i++){
 min[i%3]=Math.min(min[i%3],positions[i]);max[i%3]=Math.max(max[i%3],positions[i])
}
const P=put(positions,'VEC3',5126,34962,min,max),N=put(normals,'VEC3',5126,34962)
const I=put(indices,'SCALAR',5125,34963,[0],[n-1])
let high=[]
for(let i=0;i<indices.length;i+=6){
 const [a,b,c,d,e,f]=indices.subarray(i,i+6)
 assert.equal(a,d);assert.equal(c,e);assert(new Set([a,b,c,f]).size===4)
 high.push(a,b,c,f)
}
assert.equal(high.length/4,203904)
assert.equal(t,407808)
fs.writeFileSync(out+'/reference.quads',Buffer.from(Uint32Array.from(high).buffer))
fs.writeFileSync(out+'/reference.xyz',Buffer.from(positions.buffer))
const meta={asset:{version:'2.0',generator:'Pureland R408 local geometry study'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'Bodhi trunk high',mesh:0}],meshes:[{name:'Bodhi trunk high',primitives:[{attributes:{POSITION:P,NORMAL:N},indices:I,mode:4}]}],buffers:[{byteLength:size}],bufferViews:views,accessors}
let json=JSON.stringify(meta);json+=' '.repeat((4-json.length%4)%4)
const b=Buffer.alloc(20)
b.writeUInt32LE(0x46546c67,0);b.writeUInt32LE(2,4);b.writeUInt32LE(28+json.length+size,8)
b.writeUInt32LE(json.length,12);b.writeUInt32LE(0x4e4f534a,16)
const payload=Buffer.alloc(8);payload.writeUInt32LE(size);payload.writeUInt32LE(0x004e4942,4)
fs.writeFileSync(out+'/Stem-Original.glb',Buffer.concat([b,Buffer.from(json),payload,...chunks]))
console.log('Reference trunk',n,t,min,max)
