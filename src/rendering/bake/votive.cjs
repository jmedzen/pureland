// The exact miniature in the browser, in local hall coordinates. Baking at
// each tessellation avoids light leaks from the high-resolution silhouette.
'use strict';
const {readFileSync:read,writeFileSync:write,mkdirSync}=require('node:fs');
const path=require('node:path'),zlib=require('node:zlib');
const file=n=>path.resolve(__dirname,n),out=path.resolve(process.argv[2]);
mkdirSync(out,{recursive:true});
const counts=[],pilgrim=process.env.PURELAND_FLIGHT==='1';
const guanyin=process.env.PURELAND_GUANYIN==='1';
const padma=process.env.PURELAND_PADMA;
const standing=padma==='red'||padma==='blue';
const seated=standing||guanyin||process.env.PURELAND_MAITREYA==='1';
const config=standing?(padma==='red'?'padma':'padmablue'):guanyin?'guanyin':seated?'maitreya':pilgrim?'pilgrim':'votive';
const source=name=>read(file('../../'+name+'.js'),'utf8');
const shapes=['rendering/materials/forms','world/trees/arbor','figures/celestials/devakit'];
const limbs=['devaface','devavestments','devahands'].map(k=>'figures/celestials/'+k);
const target=pilgrim?'pilgrims':seated?'sculpture':'celestials';
function exportScene(){
  const code=read(file('../../../index.html'),'utf8').split('<script>')[1];
  const T=Function(code.slice(code.indexOf('/*! three.js'),code.indexOf('// BEGIN src/rendering/field.js'))+'\nreturn THREE;')();
  const factory=Function([...shapes,...limbs,'figures/celestials/devagarland','figures/celestials/devaseat','figures/celestials/devapavilion']
    .map(source).join('\n')+'\nreturn throneDetail404;')();
  function meshScene(i,items){
    const base=out+'/mini'+i;
    const vertices=items.reduce((a,[o,s,b])=>a+(b?o.attributes.position.count:0),0);
    const n=items.reduce((a,[o])=>a+o.index.count,0),p=new Float32Array(3*n),c=new Float32Array(4*n/3),q=new Float32Array(8*vertices);

    let a=0,b=0,d=0;
    for(const [o,s,record,x,y,z,angle=1] of items){
      const {position:v,jewel,finish,normal,organ404}=o.attributes,indices=o.index.array;
      function place(buffer,i,j){
        buffer[j]=v.getX(i)*s*angle+x;buffer[j+1]=v.getY(i)*s+y;
        buffer[j+2]=v.getZ(i)*s*angle+z;
      }
      if(record){
        counts.push(v.count);
        for(let j=0;j<v.count;j++){
          place(q,j,d);q[d+3]=s;
          q[d+4]=normal.getX(j);q[d+5]=normal.getY(j);q[d+6]=normal.getZ(j);
          q[d+7]=organ404?.getX(j)||0;d+=8;
        }
      }
      for(let j=0;j<indices.length;j+=3){
        // The warm lid line, lips and brows are inset finishes over a
        // continuous face. Trace the facial relief itself here. At this
        // scale an extra layer casts stair-steps inside the folded lid.
        const first=indices[j],kind=finish.getX(first);
        if(seated&&organ404.getX(first)===2&&kind!==6&&kind!==0)continue;
        for(let k=j;k<j+3;k++){place(p,indices[k],a);a+=3;}
        for(let k=0;k<3;k++)c[b++]=(jewel.array[3*indices[j]+k]+jewel.array[3*indices[j+1]+k]+jewel.array[3*indices[j+2]+k])/3;
        c[b++]=finish.getX(indices[j]);
      }
    }
    for(const [k,x] of [['samples',q],['triangles',p.subarray(0,a)],['colours',c.subarray(0,b)]]){
      if(!x.every(Number.isFinite))throw Error('Invalid '+k+' LOD '+i);
      write(base+'.'+k,x);
    }
    console.log('LOD',i,'triangles',a/9,'samples',vertices);
  }
  if(seated){
    const family=standing?['padmaface','padmacrown','padmarobe','padmahands','padmamodel']
      :guanyin?['guanyinface','guanyincrown','guanyinbody','guanyinhands','guanyinrobe','guanyinjewels','guanyinmodel']
      :['maitreyaface','maitreyacrown','maitreyahands','maitreyarobe','maitreyabody','maitreyamodel'];
    const folder=guanyin||standing?'figures/sculpture/':'figures/maitreya/';
    const sitter=Function([...shapes,...family.map(name=>folder+name)].map(source)
      .join('\n')+'\nreturn '+config+'Model404;')();
    for(let i=0;i<3;i++)meshScene(i,[[sitter(T,i),1,true,0,0,0]]);
    write(out+'/'+config+'.json',JSON.stringify(counts));
    return;
  }
  if(pilgrim){
    const adult=Function([...shapes,...limbs,'figures/pilgrims/skyface','figures/pilgrims/skyrobe',
      'figures/pilgrims/skyseat','figures/pilgrims/skymodel']
      .map(source).join('\n')+'\nreturn pilgrimModel404;')();
    for(let i=0;i<3;i++)meshScene(i,[[adult(T,i),1,true,0,0,0]]);
    write(out+'/pilgrim.json',JSON.stringify(counts));
    return;
  }
  for(let i=0;i<3;i++){
    const m=factory(T,i,false),h=factory(T,i,true);
    meshScene(i,[[m,.42,true,0,.02,.5],[h,1,true,0,0,0],[m,.42,false,0,.02,-.5,-1]]);
  }
  const rails=Function('T','LOW',['rendering/materials/forms','figures/celestials/devakit','world/architecture/gates']
    .map(source).join('\n')+
    '\nconst estates404={canals:[],back:0}; return balustrades404(T,false,{cast:()=>{},material:new T.MeshBasicMaterial()},{posts:[],rails:[]},[{x:0,z:0}]).batches;')(T,false);
  for(const i of [0,1]){
    const post=rails[i].o.geometry,bar=rails[i+3].o.geometry;
    meshScene(3+i,[[post,1,true,-1.25,0,0],[bar,1,true,0,0,0],[post,1,false,1.25,0,0],[bar,1,false,-2.5,0,0]]);
  }
  meshScene(5,[[rails.at(-1).o.geometry,1,true,0,0,0]]);
  write(out+'/votive.json',JSON.stringify(counts));
}
function pack(){
  const dims=JSON.parse(read(out+'/'+config+'.json','utf8')),buffers=[Buffer.from(new Uint32Array(dims).buffer)];
  for(let j=0;j<(pilgrim||seated?3:6);j++){
    const r=read(out+'/mini'+j+'.float'),p=new Float32Array(r.buffer,r.byteOffset,r.byteLength/4),bits=Buffer.alloc(p.length/2);
    for(let i=0;i<r.length/32;i++){
      for(let k=0;k<4;k++){
        const v=p[i*8+k],levels=seated?(k<2?63:127):k<3?31:63;
        const n=Math.max(0,Math.min(1,k===3||seated&&k===2?v:Math.sqrt(v/1.41)));
        bits[i*4+k]=Math.round(255*Math.round(n*levels)/levels);
      }
    }
    buffers.push(bits);
  }
  const raw=read(out+'/shine.float');
  if(raw.length!==512*256*3*32)throw Error('Incomplete palace light maps');
  const p=new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4),rgb=Buffer.alloc(512*256*3*4);
  for(let i=0;i<rgb.length/4;i++){
    for(let c=0;c<3;c++)rgb[i*4+c]=Math.round(255*Math.sqrt(Math.min(1,Math.max(0,p[8*i+c]/9))));
    rgb[i*4+3]=255;
  }
  buffers.push(rgb);
  const compressed=zlib.deflateSync(Buffer.concat(buffers),{level:9});
  write(process.argv[4]||file('../../figures/'+target+'/'+config+'.bin'),compressed);
  console.log('Saved',dims.join(' '),'→',compressed.length);
}
if(process.argv[3]==='pack')pack();else exportScene();
