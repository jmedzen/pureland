// Quantised square-root radiance. A separate unlit visibility channel keeps
// shadow contrast stable when the reflected-light comparison is toggled.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const dir=path.resolve(process.argv[2]||'/tmp/pureland-bake'),target=path.resolve(__dirname,'../lightfield.bin');
const parts=[];
function read(name){
  const raw=fs.readFileSync(path.join(dir,name+'.float'));
  return new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
}
const counts=JSON.parse(fs.readFileSync(path.join(dir,'vertices.json')));
function encode(data,base,steps,dir=false){
  const raw=Buffer.alloc(data.length/2);
  for(let i=0;i<raw.length;i+=4){
    for(let j=0;j<4;j++){
      const v=dir?.5+.5*data[i*2+4+j]:j<3?Math.sqrt(Math.max(0,data[i*2+j])/base):data[i*2+3];
      const n=dir&&j===3?1:steps;
      raw[i+j]=Math.round(255/n*Math.round(Math.min(1,Math.max(0,v))*n));
    }
  }
  parts.push(raw);
}
const header=new Uint32Array(counts.flat());
parts.push(Buffer.from(header.buffer));
const field=read('volume');
encode(field,1.66,63);encode(field,1,31,true);
encode(read('floor'),.90,63);
encode(read('reflection'),4.4,127);
for(const k of ['tree','sandal'])encode(read(k),1.20,31);
const rooms=[1,2,3].map(n=>'villa'+n);
for(const k of rooms)encode(read(k+'volume'),1.66,63);
for(const k of rooms)encode(read(k+'volume'),1,31,true);
for(const k of rooms)encode(read(k+'floor'),.90,63);
for(const k of rooms)encode(read(k+'reflection'),4.4,127);
const all=Buffer.concat(parts),zip=zlib.deflateSync(all,{level:9});
fs.writeFileSync(target,zip);
console.log('Raw bytes',all.length,'packed',zip.length);
