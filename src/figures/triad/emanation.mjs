// NODE_PATH=... node src/figures/triad/emanation.mjs [buddha.glb]
// Simplify the seated Amitabha into the small emanations of the nimbus.
// Three levels share nothing but their proportions. Colour is sampled from
// the statue's own map into the vertices, so no level needs a texture.
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
const require=createRequire(process.env.NODE_PATH?path.join(process.env.NODE_PATH,'x.js'):import.meta.url);
const {MeshoptSimplifier:M}=require('meshoptimizer'),sharp=require('sharp');
const here=path.dirname(fileURLToPath(import.meta.url)),targets=[9000,2600,700];
await M.ready;
const raw=fs.readFileSync(process.argv[2]||path.join(here,'buddha.glb')),n=raw.readUInt32LE(12),bin=28+n;
const doc=JSON.parse(raw.subarray(20,20+n)),prim=doc.meshes[0].primitives[0],node=doc.nodes[0];
const kinds={5123:[Uint16Array,'readUInt16LE'],5122:[Int16Array,'readInt16LE'],5125:[Uint32Array,'readUInt32LE']};
function get(i,size){
  const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],[T,f]=kinds[a.componentType],b=T.BYTES_PER_ELEMENT,step=v.byteStride||size*b,out=new T(a.count*size);
  for(let k=0;k<a.count;k++)for(let c=0;c<size;c++)out[k*size+c]=raw[f](bin+v.byteOffset+k*step+c*b);
  return out;
}
const P=get(prim.attributes.POSITION,3),N=get(prim.attributes.NORMAL,3),U=get(prim.attributes.TEXCOORD_0,2),I=get(prim.indices,1);
const v=doc.bufferViews[doc.images[0].bufferView];
// Two sharpness levels of the map: fine for eyes and lips, soft elsewhere.
const {data:map,info}=await sharp(raw.subarray(bin+v.byteOffset,bin+v.byteOffset+v.byteLength)).resize(1024,1024,{kernel:'lanczos3'}).removeAlpha().raw().toBuffer({resolveWithObject:true});
const W=info.width,at=(u,w)=>{const x=Math.min(W-1,Math.round(u*W-.5)),y=Math.min(W-1,Math.round(w*W-.5)),k=3*(Math.max(0,y)*W+Math.max(0,x));return [map[k],map[k+1],map[k+2]];};
// Weld the UV seams: one vertex per place, with averaged normal and colour.
const ids=new Map(),remap=new Uint32Array(P.length/3),pos=[],nor=[],col=[],num=[];
for(let i=0;i<remap.length;i++){
  const key=P[3*i]+','+P[3*i+1]+','+P[3*i+2];let k=ids.get(key);
  if(k===undefined){ids.set(key,k=num.length);num.push(0);for(let c=0;c<3;c++){pos.push(node.translation[c]+node.scale[0]*P[3*i+c]/65535);nor.push(0);col.push(0);}}
  const q=at(U[2*i]/65535,U[2*i+1]/65535);num[k]++;remap[i]=k;
  for(let c=0;c<3;c++){nor[3*k+c]+=N[3*i+c];col[3*k+c]+=q[c]/255;}
}
for(let k=0;k<num.length;k++){const l=Math.hypot(nor[3*k],nor[3*k+1],nor[3*k+2])||1;for(let c=0;c<3;c++){nor[3*k+c]/=l;col[3*k+c]/=num[k];}}
const pf=new Float32Array(pos),count=num.length,full=I.map(i=>remap[i]).filter((_,i,a)=>{const t=i-i%3;return a[t]!==a[t+1]&&a[t+1]!==a[t+2]&&a[t]!==a[t+2];});
const attr=new Float32Array(count*6);
for(let k=0;k<count;k++){
  // The front of the face keeps its features longest.
  const face=pos[3*k+1]>.72&&pos[3*k+1]<.9&&pos[3*k+2]>-.09?3:1;
  for(let c=0;c<3;c++){attr[6*k+c]=nor[3*k+c]*face;attr[6*k+3+c]=col[3*k+c]*face;}
}
const chunks=[];let offset=0;const head={levels:[]};
for(const want of targets){
  let [ix,error]=M.simplifyWithAttributes(new Uint32Array(full),pf,3,attr,6,[.35,.35,.35,.8,.8,.8],null,want*3,1,['Prune']);
  if(ix.length>want*3*1.15)[ix,error]=M.simplifySloppy(new Uint32Array(ix),pf,3,null,want*3,1);
  const use=new Map(),order=[];const index=new Uint16Array(ix.length);
  ix.forEach((i,k)=>{if(!use.has(i)){use.set(i,order.length);order.push(i);}index[k]=use.get(i);});
  const p=new Uint16Array(order.length*3),nn=new Int8Array(order.length*3),cc=new Uint8Array(order.length*3);
  order.forEach((i,k)=>{for(let c=0;c<3;c++){p[3*k+c]=Math.round((pf[3*i+c]+.5*(c!==1))*65535);nn[3*k+c]=Math.round(nor[3*i+c]*127);cc[3*k+c]=Math.round(col[3*i+c]*255);}});
  head.levels.push({vertices:order.length,triangles:index.length/3});
  chunks.push(p,index,nn,cc);
  console.log(want,'->',index.length/3,'triangles',order.length,'vertices, error',error.toFixed(4));
}
// All 16-bit streams first, so every view stays aligned.
const wide=chunks.filter(c=>c.BYTES_PER_ELEMENT===2),slim=chunks.filter(c=>c.BYTES_PER_ELEMENT===1);
const h=Buffer.alloc(4+4*targets.length);h.writeUInt32LE(targets.length,0);head.levels.forEach((l,i)=>{h.writeUInt16LE(l.vertices,4+4*i);h.writeUInt16LE(l.triangles,6+4*i);});
const body=Buffer.concat([h,...[...wide,...slim].map(a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength))]);
fs.writeFileSync(path.join(here,'emanation.bin'),body);
console.log('emanation.bin',body.length,'bytes');
