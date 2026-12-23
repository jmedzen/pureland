// Optional offline build step. Run with meshoptimizer 1.3.0 in NODE_PATH.
// Keep the original vertices, shading and index order within each triangle.
// The browser only reads the resulting index streams, never a simplifier.
'use strict';
const {pathToFileURL}=require('node:url');
const zlib=require('node:zlib'),fs=require('node:fs'),path=require('node:path');
const simulate=require('../r404/simulation.cjs');
(async()=>{
  const {MeshoptSimplifier:m}=await import(pathToFileURL(require.resolve('meshoptimizer/simplifier')));
  await m.ready;
  const world=await simulate(true);
  const file=[],header=[];
  function add(name,g,limit,sculpture=false,layout){
    const a=g.attributes,n=a.position.count,index=Uint32Array.from(g.index.array);
    const attributes=new Float32Array(n*4),channel=sculpture?a.aPart:a.finish;
    for(let i=0;i<n;i++){
      attributes[4*i]=a.normal.getX(i);attributes[4*i+1]=a.normal.getY(i);
      attributes[4*i+2]=a.normal.getZ(i);attributes[4*i+3]=channel?.getX(i)||0;
    }
    const p=Float32Array.from(a.position.array);
    const weights=sculpture?[.008,.008,.008,.0035]:[.002,.002,.002,.0035];
    const [out,relative]=m.simplifyWithAttributes(index,p,3,attributes,4,weights,null,
      Math.floor(index.length/60)*3,limit,['PreserveFolds','RegularizeLight']);
    if(!out.length||out.length>=index.length||!Number.isFinite(relative))throw Error(name);
    const error=relative*m.getScale(p,3);
    const offset=file.length;
    let previous=0;
    for(const v of out){
      const diff=v-previous;previous=v;
      let code=(diff<<1)^(diff>>31);
      while(code>=128){file.push(128|(code&127));code>>>=7;}
      file.push(code);
    }
    header.push({name,vertices:n,source:index.length,count:out.length,offset,error,layout});
    console.log(name,index.length/3,'→',out.length/3,'object error',error.toPrecision(4));
  }
  for(const figure of world.statues404.golden)add(figure.key,figure.body.geometry,.0009,true);
  for(const [i,{group}] of world.sanctuary403.orchard.groups.entries()){
    for(const lod of [2,3]){
      const tree=group.find(o=>o.userData.lod404===lod);
      add('grove'+i+lod,tree.geometry,lod===2?.0034:.0054);
      add('grove'+i+lod,tree.geometry,lod===2?.0016:.0022);
    }
  }
  // One index list serves a complete instanced batch. Choose a level for
  // the closest visible copy, with separate exports for the two layouts.
  const shared=[
    ['廊柱 · 細金纏枝',.00245],['琉璃嵌金地衣',.00165],['圓光窗 · 十二瓣蓮紋',.0024]
  ];
  const specific=[
    ['外園 · 八角重簷寶閣',.00284],['廊柱 · 朱晶玉礎',.00172],['行廊 · 蓮華藻井',.0017],
    ['瓔珞水邸 · 遠景',.0020],['水精華館 · 遠景',.0020]
  ];
  const full=await simulate(false);
  for(const [name,limit] of shared){
    const a=world.scene.getObjectByName(name).geometry,b=full.scene.getObjectByName(name).geometry;
    for(const attr of ['position','normal','finish','jewel','index']){
      const raw=g=>Buffer.from((attr==='index'?g.index:g.attributes[attr]).array.buffer);
      if(!raw(a).equals(raw(b)))throw Error('Independent layouts required for '+name+' '+attr);
    }
    add(name,a,limit);
  }
  for(const [layout,w] of [[1,world],[0,full]])for(const [name,limit] of specific)
    add(name,w.scene.getObjectByName(name).geometry,limit,false,layout);
  const text=JSON.stringify(header).replace(/[^\x00-\x7F]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
  const records=Buffer.from(text+'\n');
  const result=zlib.deflateSync(Buffer.concat([records,Buffer.from(file)]),{level:9});
  fs.writeFileSync(process.argv[2]||path.join(__dirname,'distance.bin'),result);
  console.log(result.length,'bytes');
})().catch(e=>{console.error(e);process.exitCode=1;});
