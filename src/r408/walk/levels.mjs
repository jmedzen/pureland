// Simplify one mesh with its attributes for pack.py: levels.mjs folder triangles
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
const require=createRequire(process.env.NODE_PATH?path.join(process.env.NODE_PATH,'x.js'):import.meta.url);
const {MeshoptSimplifier:M}=require('meshoptimizer');await M.ready;
const dir=process.argv[2],goal=+process.argv[3],get=(f,T)=>{const b=fs.readFileSync(path.join(dir,f));return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const p=get('p',Float32Array),a=get('a',Float32Array),i=get('i',Uint32Array),n=a.length/(p.length/3);
const [ix,error]=M.simplifyWithAttributes(i,p,3,a,n,Array(n).fill(1),null,goal*3,1,[]);
fs.writeFileSync(path.join(dir,'out'),Buffer.from(ix.buffer,ix.byteOffset,ix.byteLength));
console.log('  level',i.length/3,'->',ix.length/3,'triangles, error',error.toFixed(4));
