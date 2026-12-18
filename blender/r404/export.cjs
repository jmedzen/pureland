// Export typed buffers instead of rounding the web geometry to OBJ decimals.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
// This editor project reconstructs the archived r404 meshes by identity.
// A later game has another cast and other instrument buffers. Load the
// matching self-contained release, leaving the working tree untouched.
async function release404(){
  const root=path.resolve(__dirname,'../..');
  if(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('version:404,'))
    return require('../../src/r404/simulation.cjs')(false);
  const rev='8b4f628cd6217d360d4f51f13839e99f4a141419';
  const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pureland-r404-'));
  try{
    for(const file of ['index.html','src/index.r401.html','src/r402/check.cjs','src/r402/visit.js',
      'src/r402/world.js','src/r404/check-figures.cjs','src/r404/simulation.cjs']){
      const dest=path.join(tmp,file);
      fs.mkdirSync(path.dirname(dest),{recursive:true});
      const bytes=require('node:child_process').execFileSync('git',['show',rev+':'+file],
        {cwd:root,maxBuffer:48*1024*1024});
      fs.writeFileSync(dest,bytes);
    }
    return await require(path.join(tmp,'src/r404/simulation.cjs'))(false);
  }finally{fs.rmSync(tmp,{recursive:true,force:true});}
}
fs.mkdirSync(process.argv[2],{recursive:true});
const write=(name,blob)=>fs.writeFileSync(path.join(process.argv[2],name),blob);
(async()=>{
  const p=await release404();
  const objects=[],tables=[];
  const T=p.THREE;
  function put(group,name,g,loc,phase=-1){
    const {position,jewel,finish,uv,normal,flex,organ404}=g.attributes;
    const n=position.count,idx=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:n},(_,i)=>i);
    assert(idx.length%3===0&&loc.length>0,name);
    const teacher=group==='maitreya'||group==='guanyin';
    const parts=group==='deva'||group==='pilgrim'||teacher;
    const stem=g.userData.framework;
    const lightFile=teacher?'courtLight-'+objects.length+'.bin':undefined;
    if(lightFile){
      const a=g.attributes.courtLight;
      assert(a.normalized&&a.count===n&&a.itemSize===4&&a.array.BYTES_PER_ELEMENT===1);
      write(lightFile,Buffer.from(a.array));
    }
    const raw=[position.array,normal.array,uv?.array||new Float32Array(n*2)];
    if(group!=='land'){
      const color=jewel.array.slice(),kind=Uint8Array.from(finish?.array||new Uint8Array(n));
      if(phase>=0&&organ404){
        const axis=g.attributes.gemAxisY;
        for(let i=0;i<n;i++){
          const k=organ404.getX(i);if(k<0)continue;
          const t=p.tintStone404(color,3*i,k,p.schemes404[phase],axis);
          // Same seven stones, with a second set of polished cuts for the
          // paired jewels. All seven get physically different BSDFs.
          kind[i]=(k===4?19:12)+t;
        }
      }
      if(name==='廊下 · 透光琉璃')kind.fill(26);
      if(name.startsWith('圓光窗')){
        for(let i=0;i<n;i++)if(kind[i]===2){
          const x=position.getX(i),y=position.getY(i)-2.819;
          const r=Math.hypot(x,y),a=Math.atan2(x,y),q=Math.abs(Math.atan2(Math.sin(a*12),Math.cos(a*12)))/12;
          const petal=r>.42&&r<1.81&&q<.249*Math.sin(Math.PI*(r-.4)/1.405)**.77;
          const key=r<.421?[1.,.62,.096]:petal?[1.,.385,.039]:[.006,.514,.729];
          color.set(key,i*3);kind[i]=27;
        }
      }
      if(stem){
        const data=new Float32Array(4*stem.vertices);
        // Per-point BSDF coefficients interpolate across the exact same
        // welded loops as the luminous vertex colours.
        const optical=[
          [.748,.142,.339,1.661],[.747,.121,.43,1.617],[.019,.064,.74,1.663],
          [.006,.056,.853,1.523],[.043,.084,.53,1.509],[.028,.072,.718,1.583],[.052,.11,.663,1.54]];
        for(let i=0;i<stem.vertices;i++){
          const part=organ404.getX(i),start=Math.floor(part),code=(start+p.schemes404[phase])%7;
          const t=part-start,w=t*t*(3-2*t);
          for(let ch=0;ch<4;ch++)data[4*i+ch]=optical[code][ch]*(1-w)+optical[(code+1)%7][ch]*w;
        }
        write('surface-'+objects.length+'.bin',Buffer.from(data.buffer));
        kind.fill(28,0,stem.vertices);
      }
      if(parts){
        if(!teacher)for(let j=0;j<n;j++)if(kind[j]>=13)
          kind[j]=kind[j]===23?40:kind[j]+(group==='pilgrim'?30:16);
        write('part-'+objects.length+'.bin',Uint8Array.from(organ404.array));
      }
      raw.push(color,flex?.array||new Float32Array(n),kind);
    }
    raw.push(idx);
    const body=Buffer.concat(raw.map(v=>Buffer.from(v.buffer,v.byteOffset,v.byteLength)));
    const file=objects.length+'.bin';
    write(file,body);
    objects.push({group,name,n,loc,file,lightFile,partFile:parts?'part-'+objects.length+'.bin':undefined,nIndices:idx.length,
      stem:stem&&{...stem,file:'surface-'+objects.length+'.bin'}});
  }
  const {court:c,gates404:g,realm402:r,sanctuary403:s}=p;
  put('land','琉璃地',p.MIRROR.ground.geometry,[[0,0,0,1,0]]);
  // Use the same exclusions and measurements as the glass shader. All
  // fillets stay in the glass, including the ones crossing the main avenue.
  const {BLOCKS,avenues404}=p.window.__roads;
  const roads={...avenues404,blocks:BLOCKS.map(({x,z})=>[x,z]),
    homes:p.estates404.all.map(({x,z,c,n,s,kind})=>[x,z,c,n,s,kind])};
  assert.equal(roads.homes.length,14);
  assert(roads.front<0&&roads.axis>0&&roads.half>roads.branch);
  const shafts=require('./goldshaft.cjs')(p,put);
  for(const {mesh,at} of c.batches)put('court',mesh.name,mesh.geometry,at.map(([x,y,z,w,a])=>[x+248,y,z-64,w,a]));
  for(const {m,where,far} of p.houses404.batches)if(!far)put('villa',m.name,m.geometry,where);
  const heritage=require('./buildings.cjs')(p,put);
  const hangings=require('./canopy.cjs')(p,put,shafts.base+13);
  for(const {mesh,at} of p.assembly404.supports)put('assembly',mesh.name,mesh.geometry,at);
  const teacher=require('./maitreya.cjs');
  const maitreya=await teacher(p,put,'maitreya');
  const guanyin=p.window.__pureLand.guanyin404?await teacher(p,put,'guanyin'):undefined;
  if(guanyin){
    const [x,,z,,a]=guanyin.where;
    assert(Math.abs(x+maitreya.where[0])<.001&&z===maitreya.where[2]&&Math.abs(a-Math.PI/2)<.001);
  }
  const flight=require('./pilgrims.cjs')(p,put);
  require('./water.cjs')(p,put);
  // Realise every group of blossoms from one linked original, independent
  // of the visibility ranges used for the walk in the browser.
  const garden=new Map();
  for(const {mesh,where} of p.canals404.batches){
    if(!garden.has(mesh.geometry))garden.set(mesh.geometry,{name:mesh.name,loc:[]});
    garden.get(mesh.geometry).loc.push(...where);
  }
  for(const [geo,{name,loc}] of garden)put('waterGarden',name,geo,loc);
  const sand=s.batches.find(({item})=>item.name==='池畔 · 雜色金剛砂');
  put('waterGarden',sand.item.name,sand.item.geometry,sand.places);
  for(const {o,where,lo} of g.batches)if(!lo)put('railing',o.name,o.geometry,where);
  put('railing','樹下金繩',r.top.children[2].geometry,r.wells);
  // All installed halls share two editable full-detail masters. Preserve
  // the exact yaws of the two opposing offerings and all scale variations.
  put('deva','諸天童子 · 蓮華捧珠',p.TONGZI.batches.find(b=>!b.palace&&!b.lod).m.geometry,
    p.TONGZI.kids.map(k=>[...k.p.toArray(),k.sz,k.a]));
  put('deva','妙華宮殿 · 雙簷珠閣',p.TONGZI.batches.find(b=>b.palace&&!b.lod).m.geometry,
    p.TONGZI.halls.map(k=>[...k.p.toArray(),k.s,k.rot]));
  for(const {m,at} of p.streams404.batches)put('waterGarden',m.name,m.geometry,[at]);
  // Open-water snapshot. The large birth lotus is kept from the initial
  // model with its true nonuniform vertical scale. No duplicate underneath.
  const made=p.lilies404.batches.filter(b=>b.level<=0);
  for(const [i,{m,arr,level,cache}] of made.entries()){
    const geo=m.geometry.clone(),{position,uv}=geo.attributes,n=position.count;
    const color=new Float32Array(3*n),kind=new Float32Array(n);
    const petal=i<4,pad=i===4,pod=i===5;
    const tip=new T.Color(petal?p.LOTUS_KINDS[i].color:pad?'#7cdeb0':pod?'#ffcf53':'#dfa52d');
    const ivory=new T.Color(petal?'#ffe0ae':pad?'#0aa388':'#ffdf78');
    for(let j=0;j<n;j++){
      const t=petal?Math.min(1,.146+.669*uv.getY(j)+.258*position.getY(j)):
        pad?.243+.472*Math.hypot(position.getX(j),position.getZ(j)):.67;
      const c=ivory.clone().lerp(tip,t);c.toArray(color,3*j);
      kind[j]=petal?5:pad?4:pod?6:0;
    }
    function attach(name,a,size){geo.setAttribute(name,new T.BufferAttribute(a,size));}
    attach('jewel',color,3);attach('finish',kind,1);attach('flex',new Float32Array(n),1);
    if(!geo.index)geo.setIndex(new T.BufferAttribute(Uint32Array.from({length:n},(_,j)=>j),1));
    const loc=[];
    for(const [j,f] of arr.entries()){
      if(f.birth)continue;
      const k=j*16;
      loc.push([cache[k+12],cache[k+13],cache[k+14],cache[k+5],f.rot]);
    }
    put('waterGarden',m.name,geo,loc);
  }
  const mounting=require('./mounting.cjs')(p,heritage);
  const groups=s.orchard.groups;
  const all=r.treeSets[1];
  assert(all.some(([x,,z,,,row])=>row===99&&x===mounting.site.x&&z===mounting.site.bodhiZ),'Bodhi tree site');
  const hero=all.filter(([x,,z])=>x===248&&z===-64);
  assert.equal(hero.length,1);
  put('tree','觀樹 · 七寶合成',groups[1].group[0].geometry,hero,0);
  put('tree','池岸 · 垂華旃檀',groups[0].group[1].geometry,r.banks,1);
  for(let row=0;row<7;row++){
    const places=all.filter(b=>!hero.includes(b)&&(b[5]||0)%7===row);
    const list=places.filter(b=>b[5]!==99);
    if(list.length)put('tree',(row+1)+' · '+p.sequence404(row)[4]+'葉寶樹',groups[1].group[1].geometry,list,row);
    const main=places.filter(b=>b[5]===99);
    if(main.length)put('tree','道場寶樹',groups[1].group[1].geometry,main,row);
    tables.push(p.sequence404(row));
  }
  const camera=d=>({key:d.key,name:d.name,focus:d.focus,x:d.x,y:d.y??d.floor??c.floor(d.x,d.z)??0,z:d.z,pitch:d.pitch,yaw:d.yaw});
  const views=p.roam.stops.map(camera);
  views.push(camera(p.visits402.destinations[10]),...p.closeups403.map(camera));
  require('./rain.cjs')(p,put,views);
  views.push(hangings.cut);
  const data={objects,tables,views,mounting,heritage,flight,maitreya,guanyin,roads,shafts,hangings,basins:r.basins,sun:p.daylight403.uniforms.uSun403.value.toArray(),
    wells:p.estates404.wells,canals:p.estates404.canals,houseLamps:p.houses404.lights.map(v=>v.toArray()),
    deep:p.window.__bed.position.y,lamp:c.lamps.map(r=>r.toArray()),placeCount:all.length};
  const names=new Set();
  for(const ob of objects){
    assert(!names.has(ob.name),'Repeated master '+ob.name);names.add(ob.name);
  }
  write('scene.json',JSON.stringify(data));
  console.log('Exported',objects.length,'environment meshes,',all.length,'jewel trees,',r.banks.length,'sandalwood trees');
})().catch(e=>{console.error(e);process.exitCode=1;});
