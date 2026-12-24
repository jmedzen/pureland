// Offline step. node bake-lean.mjs dump/ [lean.bin]   (meshoptimizer 1.3 in NODE_PATH or beside the dump tools)
// dump/ holds every model the game draws (tools in perf-r481/tools). Each family below lists the errors, in the
// model's own units, at which a lighter index list is kept. Vertices are never moved or added.
import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import crypto from 'node:crypto';import {createRequire} from 'node:module';import {pathToFileURL,fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),D=path.resolve(process.argv[2]);
const need=createRequire(process.env.MESHOPT||path.join(D,'x.js'));
const {MeshoptSimplifier:m}=await import(pathToFileURL(need.resolve('meshoptimizer/simplifier')));await m.ready;
const families=JSON.parse(fs.readFileSync(path.join(here,'families.json'),'utf8'));
// ROUND=484 bakes lean.bin, needed for the first picture. FROM=485 bakes lean-rest.bin.
const upto=+(process.env.ROUND||999),from=+(process.env.FROM||0);
const span={Uint8Array:255,Uint16Array:65535,Int16Array:32767,Int8Array:127};
function load(key){
  const j=JSON.parse(fs.readFileSync(path.join(D,key+'.json'),'utf8')),b=fs.readFileSync(path.join(D,key+'.bin'));
  const get=([o,t,n])=>{const C=globalThis[t];return new C(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+n*C.BYTES_PER_ELEMENT));};
  const index=j.index?Uint32Array.from(get(j.index)):null,at={};
  for(const [k,[size,norm,...r]] of Object.entries(j.attrs)){const a=get(r);at[k]={size,a:Float32Array.from(a,v=>norm?v/span[r[1]]:v)};}
  return {...j,index,at};
}
// Models without an index: identical corners become one.
// `soft` joins the facets of a rounded surface as well, for things seen from afar.
function weld(at,n,soft){
  const seen=new Map(),out=new Uint32Array(n),all=Object.entries(at).filter(([k])=>!soft||k!=='uv').map(([k,v])=>({...v,q:soft&&k==='normal'?1.4:2e4}));
  for(let i=0;i<n;i++){let k='';for(const {size,a,q} of all)for(let c=0;c<size;c++)k+=Math.round(a[i*size+c]*q)+',';
    if(!seen.has(k))seen.set(k,i);out[i]=seen.get(k);}
  return out;
}
const recipe='w4';
const rows=[],body=[],log=[];
const uses=new Map();
for(const f of fs.readdirSync(D).filter(f=>/^use\..*jsonl$/.test(f)))for(const l of fs.readFileSync(path.join(D,f),'utf8').split('\n').filter(Boolean)){const u=JSON.parse(l);uses.set(u.key,(uses.get(u.key)||0)+u.share);}
for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.json')).sort()){
  const head=JSON.parse(fs.readFileSync(path.join(D,f),'utf8')),label=head.name+' | '+head.where;
  const fam=families.find(q=>new RegExp(q.match).test(label));
  if(!fam||fam.skip||fam.round>upto||fam.round<from||(uses.get(head.key)||0)<(fam.share??6000))continue;
  // Results are kept beside the dump, so only a changed family is computed again.
  const store=path.join(D,'cache',head.key+'-'+crypto.createHash('md5').update(JSON.stringify({...fam,round:0,match:0,share:0})+recipe).digest('hex').slice(0,10)+'.json');
  let list=null;
  if(fs.existsSync(store))list=JSON.parse(fs.readFileSync(store,'utf8')).map(([o,e,g])=>[Uint32Array.from(o),e,g||undefined]);
  let total=(j0=>j0?j0[2]:head.attrs.position[4]/3)(head.index)/3;
  if(!list){
  const j=load(head.key),P=j.at.position.a,n=P.length/3,index=j.index||weld(j.at,n,fam.soft),scale=m.getScale(P,3);
  if(index.length/3<(fam.min||60)||index.length%3){fs.mkdirSync(path.dirname(store),{recursive:true});fs.writeFileSync(store,'[]');continue;}
  const parts=[];let width=0;
  for(const [k,{size,a}] of Object.entries(j.at)){
    if(k==='position'||/^(pathLight|courtLight|axis455)/.test(k))continue;
    const w=fam.weights?.[k]??{normal:.28,color:.16,jewel:.16,aCol:.16,aColor:.16,dye:.12,uv:.03}[k]??.01;
    if(!w)continue;
    let lo=Infinity,hi=-Infinity;for(const v of a){if(v<lo)lo=v;if(v>hi)hi=v;}
    if(!(hi>lo))continue;
    parts.push([size,a,k==='normal'?w:w/(hi-lo)]);width+=size;if(width>=28)break;
  }
  const A=new Float32Array(n*Math.max(1,width)),W=[];let c=0;
  for(const [size,a,w] of parts){for(let s=0;s<size;s++){for(let i=0;i<n;i++)A[i*width+c+s]=a[i*size+s];W.push(w);}c+=size;}
  list=[];let last=index.length;
  // Without a list of its own, a family keeps the first error that leaves under two fifths of the faces, then a third of those.
  // Corners left out by the weld would still count as seams, so only the used ones go in.
  let back=null,ix=index,PP=P,AA=A;
  if(!j.index){
    const to=new Map();back=[];ix=index.map(v=>{let k=to.get(v);if(k===undefined){k=back.length;to.set(v,k);back.push(v);}return k;});
    const pick=(a,w)=>{const o=new Float32Array(back.length*w);back.forEach((v,i)=>{for(let c=0;c<w;c++)o[i*w+c]=a[v*w+c];});return o;};
    PP=pick(P,3);AA=pick(A,Math.max(1,width));
  }
  const errors=fam.errors?fam.errors:(fam.steps||[.0012,.002,.0033,.0055,.009,.015,.025,.04]).map(v=>v*scale);
  for(const e of errors){
    const flags=['ErrorAbsolute'].concat(fam.prune===false?[]:['Prune'],fam.folds===false?[]:['PreserveFolds']);
    let out=new Uint32Array(0),err=0;const counts=[];
    // Each material keeps its own run of faces.
    for(const [from,n] of j.groups?.length?j.groups:[[0,ix.length]]){
      const [part,er]=m.simplifyWithAttributes(ix.slice(from,from+n),PP,3,AA,Math.max(1,width),W.length?W:[0],null,fam.floor?fam.floor*3:0,e,j.groups?.length?[...flags,'Sparse']:flags);
      const both=new Uint32Array(out.length+part.length);both.set(out);both.set(part,out.length);out=both;err=Math.max(err,er);counts.push(part.length);
    }
    if(back)out=out.map(v=>back[v]);
    if(!out.length||out.length>last*(fam.keep||(list.length?.35:.42))||out.length/3>(fam.most||16000)||list.length>=(fam.levels||2))continue;
    list.push([out,Math.max(err,e*.6),j.groups?.length?counts:undefined]);last=out.length;
  }
  fs.mkdirSync(path.dirname(store),{recursive:true});fs.writeFileSync(store,JSON.stringify(list.map(([o,e,g])=>[[...o],e,g])));
  }
  if(!list.length)continue;
  rows.push([head.key,list.map(([o,e,g])=>[o.length,+(e*(fam.trust||1)).toPrecision(4),...(g?[g]:[])])]);
  for(const [o] of list){
    const code=new Uint32Array(o.length);let prev=0;
    for(let i=0;i<o.length;i++){const d=o[i]-prev;prev=o[i];code[i]=(d<<1)^(d>>31);}
    for(let k=0;k<3;k++){const p=Buffer.alloc(o.length);for(let i=0;i<o.length;i++)p[i]=code[i]>>>8*k&255;body.push(p);}
  }
  log.push([uses.get(head.key)||0,label.slice(0,64)+' '+total+' → '+list.map(([o,e])=>o.length/3+'@'+e.toPrecision(2)).join(' ')]);
}
const out=zlib.deflateSync(Buffer.concat([Buffer.from(JSON.stringify(rows)+'\n'),...body]),{level:9});
fs.writeFileSync(process.argv[3]||path.join(here,'lean.bin'),out);
log.sort((a,b)=>b[0]-a[0]);for(const [u,t] of log.slice(0,+(process.env.SHOW||40)))console.log((u/1e3).toFixed(0).padStart(7)+'k',t);
console.log(rows.length,'models',out.length,'bytes');
