// R417. Bakes three light figures for the listening assembly from the sculpted
// models already chosen for this world: a bodhisattva with joined palms, a
// teacher with a raised hand and a shaven disciple in meditation.
// The song-guanyin and buddha-A1 files are first given their smile with
// python3 src/figures/smile.py --source song|buddha IN OUT. The Maitreya has his own.
// node bake.mjs <dir with the .glb files> <out.bin> [tools dir with node_modules]
import fs from 'node:fs';import zlib from 'node:zlib';import path from 'node:path';
import {createRequire} from 'node:module';
const [dir,out,tools='.']=process.argv.slice(2),need=createRequire(path.resolve(tools,'x.js'));
const sharp=need('sharp'),T=need('three'),{MeshBVH}=need('three-mesh-bvh');
const {MeshoptSimplifier:S,MeshoptEncoder:E}=await import(need.resolve('meshoptimizer').replace(/index\.\w+$/,'index.js'));
const {play,poses,child}=await import(new URL('./pose.mjs',import.meta.url));
await S.ready;await E.ready;
async function read(file){
  const b=fs.readFileSync(file),n=b.readUInt32LE(12),d=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n);
  const get=(i,s)=>{const a=d.accessors[i],v=d.bufferViews[a.bufferView],o=bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0);
    return new (a.componentType===5125?Uint32Array:Float32Array)(bin.buffer.slice(o,o+a.count*s*4));};
  const p=d.meshes[0].primitives[0],v=d.bufferViews[d.images[0].bufferView],o=v.byteOffset||0;
  const N=2048,tex=await sharp(bin.subarray(o,o+v.byteLength)).resize(N,N).removeAlpha().raw().toBuffer();
  return {pos:get(p.attributes.POSITION,3),nor:get(p.attributes.NORMAL,3),uv:get(p.attributes.TEXCOORD_0,2),idx:get(p.indices,1),
    colour(u,w){const x=Math.min(N-1,Math.max(0,Math.floor(u*N))),y=Math.min(N-1,Math.max(0,Math.floor(w*N))),k=(y*N+x)*3;return [tex[k]/255,tex[k+1]/255,tex[k+2]/255];}};
}
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
function weld(m){
  const map=new Map(),id=new Uint32Array(m.pos.length/3),P=[],C=[],N=[],W=[];
  // The colour of a corner is read a little inside its triangle, clear of the
  // gutters of the atlas, and averaged over every triangle that meets there.
  for(let i=0;i<id.length;i++){
    const k=[0,1,2].map(j=>Math.round(m.pos[i*3+j]*50000)).join();
    let v=map.get(k);if(v===undefined){v=P.length/3;map.set(k,v);P.push(...m.pos.subarray(i*3,i*3+3));C.push(0,0,0);N.push(0,0,0);W.push(0);}
    id[i]=v;for(let j=0;j<3;j++)N[v*3+j]+=m.nor[i*3+j];
  }
  const idx=[];
  for(let t=0;t<m.idx.length;t+=3){
    const a=[m.idx[t],m.idx[t+1],m.idx[t+2]],cu=(m.uv[a[0]*2]+m.uv[a[1]*2]+m.uv[a[2]*2])/3,cv=(m.uv[a[0]*2+1]+m.uv[a[1]*2+1]+m.uv[a[2]*2+1])/3;
    for(const i of a)for(const f of [.12,.3,.55]){
      const c=m.colour(m.uv[i*2]*(1-f)+cu*f,m.uv[i*2+1]*(1-f)+cv*f),v=id[i],w=f<.2?1.4:f<.4?1:.4;
      for(let j=0;j<3;j++)C[v*3+j]+=c[j]*w;W[v]+=w;
    }
    const w=a.map(i=>id[i]);if(w[0]!==w[1]&&w[1]!==w[2]&&w[0]!==w[2])idx.push(...w);
  }
  for(let v=0;v<W.length;v++){for(let j=0;j<3;j++)C[v*3+j]/=W[v]||1;const l=Math.hypot(...N.slice(v*3,v*3+3))||1;for(let j=0;j<3;j++)N[v*3+j]/=l;}
  return {P:new Float32Array(P),C:new Float32Array(C),N:new Float32Array(N),I:new Uint32Array(idx)};
}
// The crown of curls becomes the smooth head of a disciple.
function shave(g){
  const n=g.P.length/3,hair=new Float32Array(n),near=Array.from({length:n},()=>new Set());
  for(let t=0;t<g.I.length;t+=3)for(let k=0;k<3;k++){near[g.I[t+k]].add(g.I[t+(k+1)%3]);near[g.I[t+(k+1)%3]].add(g.I[t+k]);}
  for(let i=0;i<n;i++){const [r,,b]=g.C.subarray(i*3,i*3+3),y=g.P[i*3+1];hair[i]=y>.7&&(r-b<.2||y>.95)?1:0;}
  for(let k=0;k<2;k++){const h=hair.slice();for(let i=0;i<n;i++)if(!h[i]&&g.P[i*3+1]>.88)for(const j of near[i])if(h[j]&&[...near[i]].filter(q=>h[q]).length>1)hair[i]=1;}
  const skin=[.93,.70,.55],q=globalThis.SKULL;
  for(let i=0;i<n;i++)if(hair[i]){
    const x=g.P[i*3],y=g.P[i*3+1]-q.y,z=g.P[i*3+2]-q.z;
    const r=Math.hypot(x/q.rx,y/(y>0?q.ry:q.rd),z/(z>0?q.rf:q.rz))||1;
    g.P[i*3]=x/r;g.P[i*3+1]=q.y+y/r;g.P[i*3+2]=q.z+z/r;
    const s=smooth(-.02,.05,y);for(let j=0;j<3;j++)g.C[i*3+j]=skin[j]*(1-.0*s);
  }
  for(let k=0;k<10;k++){const P=g.P.slice();for(let i=0;i<n;i++)if(hair[i]&&near[i].size){for(let j=0;j<3;j++){let s=0;for(const v of near[i])s+=P[v*3+j];g.P[i*3+j]=P[i*3+j]*.5+.5*s/near[i].size;}}}
  // The curls leave several shells on one another. All take the light of a
  // single smooth skull instead of shading each other.
  g.bare=hair;
  for(let i=0;i<n;i++)if(hair[i]){const y=g.P[i*3+1]-q.y,z=g.P[i*3+2]-q.z,v=[g.P[i*3]/q.rx**2,y/(y>0?q.ry:q.rd)**2,z/(z>0?q.rf:q.rz)**2],l=Math.hypot(...v)||1;for(let j=0;j<3;j++)g.N[i*3+j]=v[j]/l;}
}
function occlusion(g){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(g.P,3));geo.setIndex(new T.BufferAttribute(g.I.slice(),1));
  const bvh=new MeshBVH(geo),n=g.P.length/3,A=new Float32Array(n),ray=new T.Ray(),N=new T.Vector3(),K=72;
  for(let i=0;i<n;i++){N.fromArray(g.N,i*3);let open=0;
    for(let k=0;k<K;k++){const z=1-2*(k+.5)/K,a=k*2.39996+i*.7,r=Math.sqrt(1-z*z);ray.direction.set(r*Math.cos(a)+N.x,z+N.y,r*Math.sin(a)+N.z).normalize();
      ray.origin.fromArray(g.P,i*3).addScaledVector(N,.0025);const h=bvh.raycastFirst(ray,T.DoubleSide);open+=h&&h.distance<.4?smooth(.0,.4,h.distance)*.8:1;}
    A[i]=g.bare?.[i]?.97-.3*smooth(.8,.7,g.P[i*3+1]):open/K;}
  return A;
}
// Cloth is the part that takes the colour of each guest's own robe.
const cloth={
  listener:(r,g,b,x,y,z)=>{const hi=Math.max(r,g,b),lo=Math.min(r,g,b);return y<.72?smooth(.6,.72,lo)*(1-smooth(.035,.085,r-g))*(1-smooth(.06,.13,hi-lo)):0;},
  teacher:(r,g,b,x,y,z)=>{const hi=Math.max(r,g,b),lo=Math.min(r,g,b);return y<.74?smooth(.5,.64,lo)*(1-smooth(.06,.1,r-g))*(1-smooth(.14,.22,hi-lo)):0;},
  disciple:(r,g,b,x,y,z)=>y<.69?smooth(.6,.72,1-b/Math.max(r,.01)):0,
  child:(r,g,b,x,y,z)=>y<.73?smooth(.6,.72,1-b/Math.max(r,.01)):0
};
for(const k in poses)cloth[k]=cloth.listener;
const oct=n=>{const s=Math.abs(n[0])+Math.abs(n[1])+Math.abs(n[2])||1;let x=n[0]/s,y=n[2]/s;if(n[1]<0){const t=x;x=(1-Math.abs(y))*Math.sign(x||1);y=(1-Math.abs(t))*Math.sign(y||1);}return [x,y].map(v=>Math.round(127.5+127.5*Math.min(1,Math.max(-1,v))));};
globalThis.SKULL={y:.866,z:-.113,rx:.093,ry:.098,rd:.26,rf:.097,rz:.098};
// The mouth: centre, height and half width. A smile is a small thing, and the
// simplifier must not spend its triangles.
const mouth={listener:[0,.7035,.0262],teacher:[.0065,.6915,.0215],disciple:[0,.7435,.03],child:[0,.788,.0262]};
const list=[['listener','maitreya-smile-web.glb',17000],['teacher','song-guanyin.glb',22000],['disciple','buddha-A1.glb',13000],
  ['drum','maitreya-smile-web.glb',12000],['harp','maitreya-smile-web.glb',12000],['lute','maitreya-smile-web.glb',12000],['child','buddha-A1.glb',14000]],parts=[],head=[];
for(const [name,file,goal] of list){
  let g=weld(await read(path.join(dir,file)));if(name==='disciple')shave(g);
  if(poses[name])g=play(g,poses[name]);if(name==='child')g=child(g,weld(await read(path.join(dir,'maitreya-smile-web.glb'))));
  const A=occlusion(g),n=g.P.length/3,M=new Float32Array(n),attr=new Float32Array(n*7);
  for(let i=0;i<n;i++){M[i]=g.bare?.[i]?0:cloth[name](...g.C.subarray(i*3,i*3+3),...g.P.subarray(i*3,i*3+3));
    // Features of the face hold their triangles, the broad robe gives them up.
    const y=g.P[i*3+1],[mx,my,mw]=mouth[name]||mouth.listener,face=Math.hypot((g.P[i*3]-mx)/1.5,g.P[i*3+1]-my)<mw&&g.P[i*3+2]>-.07?5:y>.74&&g.P[i*3+2]>.0?2.2:1;for(let j=0;j<3;j++){attr[i*7+j]=g.C[i*3+j]*face;attr[i*7+3+j]=g.N[i*3+j]*face;}attr[i*7+6]=M[i];}
  let [near,e1]=S.simplifyWithAttributes(g.I,g.P,3,attr,7,[.35,.35,.35,.16,.16,.16,.7],null,goal*3,1,[]);
  let [far,e2]=S.simplifyWithAttributes(near,g.P,3,attr,7,[.2,.2,.2,.12,.12,.12,.4],null,2600*3,1,['Permissive']);
  // Order for the vertex cache, then number vertices in the order of use.
  const [remap,count]=E.reorderMesh(near,true,true),order=new Uint32Array(count);
  remap.forEach((v,i)=>{if(v!==0xffffffff)order[v]=i;});
  far=far.map(v=>remap[v]);E.reorderMesh;
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const v of order)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],g.P[v*3+j]);hi[j]=Math.max(hi[j],g.P[v*3+j]);}
  const pos=new Uint16Array(count*4),nor=new Uint8Array(count*4),col=new Uint8Array(count*4);
  order.forEach((v,i)=>{for(let j=0;j<3;j++)pos[i*4+j]=Math.round((g.P[v*3+j]-lo[j])/(hi[j]-lo[j])*65535);
    const o=oct(g.N.subarray(v*3,v*3+3));nor.set([o[0],o[1],Math.round(A[v]*255),Math.round(M[v]*255)],i*4);
    for(let j=0;j<3;j++)col[i*4+j]=Math.round(Math.min(1,g.C[v*3+j])*255);});
  const blocks=[Buffer.from(pos.buffer),Buffer.from(nor.buffer),Buffer.from(col.buffer),Buffer.from(new Uint16Array(near).buffer),Buffer.from(new Uint16Array(far).buffer)];
  // Byte planes with differences squeeze far better than interleaved values.
  const plane=(b,s)=>{const o=Buffer.alloc(b.length),n=b.length/s;for(let k=0;k<s;k++){let p=0;for(let i=0;i<n;i++){const v=b[i*s+k];o[k*n+i]=(v-p)&255;p=v;}}return o;};
  const d16=(b)=>{const a=new Uint16Array(b.buffer,b.byteOffset,b.length/2),o=new Uint16Array(a.length),s=3;for(let i=0;i<a.length;i++)o[i]=a[i]-(i>=s?a[i-s]:0);return plane(Buffer.from(o.buffer),2);};
  parts.push(plane(blocks[0],8),plane(blocks[1],4),plane(blocks[2],4),d16(blocks[3]),d16(blocks[4]));
  head.push({name,count,near:near.length,far:far.length,lo,hi});console.log(name,n,'->',count,near.length/3,far.length/3,e1,e2,'cloth',M.reduce((a,b)=>a+b)/n);
}
const h=Buffer.from(JSON.stringify(head)),len=Buffer.alloc(4);len.writeUInt32LE(h.length);
const z=zlib.deflateSync(Buffer.concat([len,h,...parts]),{level:9});fs.writeFileSync(out,z);console.log('bytes',z.length);
