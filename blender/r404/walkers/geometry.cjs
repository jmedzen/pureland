'use strict';
// Resolve Three from the bundled offline page, but always rebuild the two
// high-detail figures from their source modules, independent of any web LOD.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const assert=require('node:assert/strict'),hash=b=>require('node:crypto').createHash('sha256').update(b).digest('hex');
const root=path.resolve(__dirname,'../../..'),src=path.join(root,'src/r404');
const text=name=>fs.readFileSync(path.join(src,name+'.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const a=html.indexOf('/*! three.js'),b=html.indexOf('// BEGIN r404 field',a);
assert(a>=0&&b>a,'Missing offline Three.js bundle');
const T=Function(html.slice(a,b)+'\nreturn THREE;')();
const code=['forms','arbor','devakit','padmaface','padmacrown','padmarobe','padmahands','padmamodel'].map(text).join('\n');
const make=Function(code+'\nreturn padmaModel404;')();
const script=text('devalight').replace(/\s/g,'');
const gaze=/#ifdefined\(BLUE_PADMA404\)vTex=\(position\.xy\*vec2\(([\d.]+),([\d.]+)\)-vec2\(sign\(position\.x\)\*([\d.]+),([\d.]+)-([\d.]+)\)\)\/vec2\(([\d.]+),([\d.]+)\);#elifdefined\(PADMA404\)vTex=\(position\.xy\*([\d.]+)-vec2\(sign\(position\.x\)\*([\d.]+),([\d.]+)-([\d.]+)\)\)\/vec2\(([\d.]+),([\d.]+)\);/.exec(script);
assert(gaze,'No projections found for the two sets of eyelids');
const out=path.resolve(process.argv[2]);fs.mkdirSync(out,{recursive:true});
const raw=v=>Buffer.from(v.buffer,v.byteOffset,v.byteLength);
function figure(blue){
  const key=blue?'padmablue':'padma',geo=make(T,0,blue);
  const {position,normal,jewel,finish,uv,flex,organ404}=geo.attributes,n=position.count;
  const [sx,sy,cx,datum,row,rx,ry]=(blue?gaze.slice(1,8):[gaze[8],...gaze.slice(8)]).map(Number);
  const parts={},kinds={},eyes=new Set(),iris=new Float32Array(n*2);
  for(let i=0;i<n;i++){
    const p=organ404.getX(i),k=finish.getX(i);
    assert(Number.isInteger(p)&&p>0&&Number.isInteger(k)&&k>=0);
    parts[p]=(parts[p]||0)+1;kinds[k]=(kinds[k]||0)+1;
    if(k===23){
      const side=Math.sign(position.getX(i));
      const u=(sx*position.getX(i)-side*cx)/rx,v=(sy*position.getY(i)-datum+row)/ry;
      if(u*u+v*v<1)eyes.add(side);
      iris[2*i]=u;iris[2*i+1]=v;
    }
  }
  assert.deepEqual(eyes,new Set([-1,1]));
  const idx=Uint32Array.from(geo.index.array);
  for(let i=0;i<idx.length;i+=3){
    const [p,q,r]=[idx[i],idx[i+1],idx[i+2]];
    assert(p<n&&q<n&&r<n&&p!==q&&p!==r&&q!==r);
    for(const attr of [finish,organ404])assert(attr.getX(p)===attr.getX(q)&&attr.getX(q)===attr.getX(r));
  }
  const lights=zlib.inflateSync(fs.readFileSync(path.join(src,key+'.bin')));
  assert.equal(lights.readUInt32LE(0),n,key+' indirect light field is out of date');
  assert.equal(lights.length,12+4*(n+lights.readUInt32LE(4)+lights.readUInt32LE(8)+512*256*3));
  const data=Buffer.concat([position,normal,jewel,uv,flex,finish,organ404].map(attr=>raw(attr.array))
    .concat(raw(iris),lights.subarray(12,12+4*n),raw(idx)));
  assert.equal(data.length,68*n+4*idx.length);
  fs.writeFileSync(path.join(out,key+'.mesh'),data);
  const metadata={key,blue,n,faces:idx.length/3,parts,kinds,projection:[sx,sy,cx,datum,row,rx,ry],digest:hash(data)};
  console.log(key,n,metadata.faces,metadata.digest);
  console.log('  parts',JSON.stringify(parts),'materials',JSON.stringify(kinds));
  return metadata;
}
fs.writeFileSync(path.join(out,'models.json'),JSON.stringify([figure(false),figure(true)],null,2));
