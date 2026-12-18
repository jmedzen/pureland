// Capture the actual placement matrices before any camera-specific culling.
// The walkers and musicians retain their r401 masters. Only their positions
// and the gallery surrounding the ensemble depend on the current layout.
const assert=require('node:assert/strict');
module.exports=function architecture(p,put){
  const {THREE:T,scene,lecture404:{core},classic404,realm402,sanctuary403}=p;
  const all=[];scene.traverse(o=>all.push(o));
  function only(find,label){
    const list=all.filter(find);
    assert.equal(list.length,1,label+' occurrences '+list.length);return list[0];
  }
  const unique=(n,count)=>only(o=>o.isInstancedMesh&&o.count===count&&o.geometry.attributes.position.count===n,
    'Mesh with '+n+' vertices × '+count);
  const attrs=(g,key,values,d)=>g.setAttribute(key,new T.BufferAttribute(values,d));
  function rows(m){
    const result=[],a=m.instanceMatrix.array;
    for(let j=0;j<16*m.count;j+=16){
      const scale=a[j+5];
      assert(scale>0&&Math.abs(Math.hypot(a[j],a[j+2])-scale)<.00001,'Uniform upright instance');
      result.push([a[j+12],a[j+13],a[j+14],scale,Math.atan2(a[j+8],a[j])]);
    }
    return result;
  }
  function shell(mesh,kind,dye){
    const geo=mesh.geometry.clone(), {position,aPart,normal}=geo.attributes,n=position.count;
    const rgb=new Float32Array(3*n), finish=new Float32Array(n).fill(kind);
    for(let i=0;i<n;i++){
      const colour=dye.slice();
      if(aPart){
        // Reproduce the seven tint variations and the gilded balcony
        // mouldings of pagodaMat. Use the current topology with open doors.
        let level=0;
        mesh.geometry.userData.halls.forEach(({y},j)=>{if(position.getY(i)>=y-.05)level=j;});
        const part=aPart.getX(i);
        for(let j=0;j<3;j++){
          const tint=.72+.28*Math.cos(6.2832*(level*.05+[0,.33,.67][j]));
          colour[j]*=.7+.345*tint;
          if(part>.5)colour[j]=.2*colour[j]+.8*[1,.632,.222][j];
        }
        finish[i]=part>1.5?0:part>.5?11:Math.abs(normal.getY(i))<.3?2:1;
      }
      rgb.set(colour,3*i);
    }
    attrs(geo,'jewel',rgb,3);attrs(geo,'finish',finish,1);
    attrs(geo,'flex',new Float32Array(n),1);
    return geo;
  }
  for(const {mesh,at} of classic404.batches)put('classic',mesh.name,mesh.geometry,at);
  let towers=0;
  for(const [id,g] of p.window.__HOMEGEOS.slice(5).entries()){
    const m=only(o=>o.isInstancedMesh&&o.geometry===g,'Pagoda '+id);
    const colours=new Map();
    rows(m).forEach((loc,j)=>{
      const dye=Array.from(m.instanceColor.array.slice(j*3,j*3+3)), key=dye.join(',');
      if(!colours.has(key))colours.set(key,{dye,where:[]});
      colours.get(key).where.push(loc);
    });
    const tier=['三','五','七'][id]+'層寶樓';
    let i=0;
    for(const {dye,where} of colours.values()){
      put('classic',tier+' · 金欄重簷 '+(++i),shell(m,1,dye),where);
      towers+=where.length;
    }
  }
  const deck=p.poolTower404||p.window.__pureLand.poolTower404;
  const gallery=p.poolGallery404||p.window.__pureLand.poolGallery404;
  const music=deck?{x:deck.x,z:deck.z,floors:deck.floors,
    players:deck.players.map(({x,z,yaw,ins})=>[x,z,yaw,ins])}:null;
  assert.equal(towers+(deck?0:4),classic404.sites.length);
  if(deck){
    assert(gallery?.batches?.length,'Missing pool gallery meshes');
    assert.equal(music.players.length,8);
    assert(!classic404.sites.some(o=>o.kind==='pavilion'));
    for(const {mesh,at,far} of gallery.batches){
      if(far)continue;
      assert(mesh.name.startsWith('觀池寶樓 · '));
      let g=mesh.geometry;
      if(mesh.material===p.daylight403.enamel){
        g=g.clone();
        // Preserve golden settings while giving the enamel body a clear BSDF.
        const k=g.attributes.finish;
        for(let i=0;i<k.count;i++)if(k.getX(i)===2)k.setX(i,26);
      }
      put('gallery',mesh.name,g,at);
    }
  }
  for(const [key,label] of [['base','琉璃臺與五階'],['columns','珊瑚楹柱'],['bands','黃金壓邊']])
    put('lecture','講堂 · '+label,core[key].geometry,rows(core[key]));
  for(const [key,label,k,dye] of [['frame','金樑與斗栱',0,[1,.558,.146]],['lattice','金窗櫺',0,[1,.61,.194]],['windows','珠光窗',26,[1,.838,.676]]])
    put('lecture','講堂 · '+label,shell(core[key],k,dye),rows(core[key]));
  rows(core.roof).forEach((loc,i)=>{
    const dye=Array.from(core.roof.instanceColor.array.slice(i*3,i*3+3));
    put('lecture',i?'西堂 · 翠玉重簷':'東堂 · 琉璃重簷',shell(core.roof,1,dye),[loc]);
  });
  for(const {mesh,at,far} of p.lectureCraft404.batches)
    if(!far)put('lecture',mesh.name,mesh.geometry,at);
  for(const [group,name] of [['lecture','七寶講堂 · 真珠交絡'],['classic','外園 · 八角重簷寶閣'],
    ['classic','光明臺 · 華光垂瓔']]){
    const m=realm402.top.getObjectByName(name);
    put(group,name,m.geometry,m.userData.placements);
  }
  for(const {item,places} of sanctuary403.batches){
    if(item.name.startsWith('講堂 · '))put('lecture',item.name,item.geometry,places);
    if(item.name.startsWith('重簷閣 · '))put('classic',item.name,item.geometry,places);
  }
  const matrices={},points={},sprites={};
  const colours={};
  // The terraces and their pendant garlands moved with the airborne
  // towers. Their railings, two petal whorls and both ranks of banners
  // have independent transforms and per-instance tint.
  for(const [id,n,count] of [[330,99,6],[331,91,216],[332,8064,6],[346,342,60]]){
    const m=unique(n,count);
    matrices[id]=Array.from(m.instanceMatrix.array.slice(0,16*count));
    colours[id]=Array.from(m.instanceColor.array.slice(0,3*count));
  }
  const fringes=realm402.top.getObjectByName('光明臺 · 華光垂瓔').userData.placements;
  for(const [i,[x,y,z]] of fringes.entries()){
    for(const id of [330,332]){
      const pos=matrices[id].slice(i*16+12,i*16+15);
      assert(Math.hypot(pos[0]-x,pos[1]-y,pos[2]-z)<.0001,'Terrace and garland share a socket');
    }
  }
  const pavilions=deck?[]:[[336,2522,4],[337,126,16],[338,53712,4]];
  for(const [id,n,count] of [...pavilions,
    [556,42,57],[615,7354,8],[616,6048,8],[617,3252,2],[618,4320,4],[619,3456,2]]){
    matrices[id]=Array.from(unique(n,count).instanceMatrix.array.slice(0,16*count));
  }
  if(deck){
    const kinds={pipa:617,konghou:618,yaogu:619},counts=[0,0,0];
    for(const [i,[x,z,,ins]] of music.players.entries()){
      const id=kinds[ins],j=counts[id-617]++;
      for(const [part,index] of [[615,i],[616,i],[id,j]]){
        const [a,b,c]=matrices[part].slice(index*16+12,index*16+15);
        const y=deck.deck+(part===616?0:.12*1.55);
        assert(Math.hypot(x-a,z-c,y-b)<.0001,'Gallery performer '+i+' part '+part);
      }
    }
  }
  if(!p.window.__pureLand.guanyin404){
    matrices[418]=Array.from(core.seat.instanceMatrix.array.slice(0,16*core.seat.count));
    assert.equal(matrices[418].length,16,'Retain only the original figure in the left lecture hall');
    assert(matrices[418][12]<0);
  }
  // The instrument positions depend on the current tower layout. Freeze the
  // first displayed tilt and retain the suspended fittings with each body.
  for(const [kind,n] of [13656,9336,8592,13728,9756,6264].entries()){
    const m=only(o=>o.isInstancedMesh&&o.geometry.attributes.ic&&o.geometry.attributes.position.count===n,'Instrument '+kind);
    matrices[347+kind]=Array.from(m.instanceMatrix.array.slice(0,m.count*16));
    colours[347+kind]=Array.from(m.instanceColor.array.slice(0,m.count*3));
  }
  for(const [j,key] of ['monk','bodhi','bodhi2'].entries()){
    const m=p.window.__WALK.meshes[key];
    matrices[550+2*j]=matrices[551+2*j]=Array.from(m.instanceMatrix.array.slice(0,16*m.count));
  }
  // Trees kept clear of the new doorways no longer carry their old three
  // figures. Take every seat, its six petal whorls and light as a unit.
  const kits=[135,135,135,135,135,135,3867,7076,7354];
  const triadLights=only((o,i)=>o.isPoints&&o.geometry.attributes.aCol&&i>=kits.length&&
    kits.every((n,j)=>all[i-kits.length+j].geometry?.attributes.position.count===n),'Tree triads');
  const triads=all.indexOf(triadLights);
  const heads=triadLights.geometry.attributes.position.count;
  assert(heads>0&&heads%3===0);
  for(let j=0;j<9;j++){
    const m=all[triads-9+j],id=481+j,count=j<6?[22,19,16,14,12,10][j]*heads:heads/3;
    assert(m.isInstancedMesh&&m.instanceMatrix.count>=count,id);
    matrices[id]=Array.from(m.instanceMatrix.array.slice(0,16*count));
    if(m.instanceColor)colours[id]=Array.from(m.instanceColor.array.slice(0,3*count));
  }
  // Seated assemblies follow the changing tree and tower reserve. Each
  // group has a teacher, the three kinds of seats, and a common light set.
  const assemblies=p.window.__ASM;
  const seated=assemblies.reduce((sum,a)=>sum+1+a.n,0);
  const ranks=[135,135,135,135,135,135,null,7354,3867,30];
  const assemblyLights=only((o,i)=>o.isPoints&&o.geometry.attributes.aCol&&
    o.geometry.attributes.position.count===seated&&i>=10&&
    ranks.every((n,j)=>n===null||all[i-10+j].geometry?.attributes.position.count===n),'Seated assemblies');
  const start=all.indexOf(assemblyLights)-10;
  for(let j=0;j<10;j++){
    const m=all[start+j],id=492+j;
    assert(m.isInstancedMesh&&m.count>0);
    matrices[id]=Array.from(m.instanceMatrix.array.slice(0,16*m.count));
    if(m.instanceColor)colours[id]=Array.from(m.instanceColor.array.slice(0,3*m.count));
    if(deck&&j>=6&&j<=8){
      for(let k=0;k<m.count;k++){
        const x=matrices[id][16*k+12],z=matrices[id][16*k+14];
        assert(!deck.clear(x,z,2),'Seated assembly on the gallery site at '+x+', '+z);
      }
    }
  }
  assert.equal(all[start+6].count,assemblies.length);
  assert.equal(all[start+6].count+all[start+7].count+all[start+8].count,seated);
  // Figures bearing flowers in a fold of their robe are a second,
  // independent procession. Keep each robe, its nine flowers, the pair
  // of streamers and all the illumination sockets together.
  const offer=p.window.__OFFER;
  offer.update(2.1);
  const first=all.indexOf(offer.figs);
  for(const [k,n] of [[0,18],[1,18],[2,162],[21,36],[22,18]]){
    const m=all[first+k],id=503+k;
    assert(m.isInstancedMesh&&m.count===n);
    matrices[id]=Array.from(m.instanceMatrix.array.slice(0,16*n));
    if(m.instanceColor)colours[id]=Array.from(m.instanceColor.array.slice(0,3*n));
  }
  for(let k=3;k<21;k++){
    const sprite=all[first+k];
    assert(sprite.isSprite);
    sprites[503+k]=sprite.position.toArray();
  }
  const stars=only(o=>o.isPoints&&o.geometry.attributes.aCol&&o.geometry.attributes.position.count>3000,'Eaves');
  for(const [id,o] of [[353,stars],[490,triadLights],[502,assemblyLights],...[124,96].map((n,i)=>[i?628:614,only(o=>o.isPoints&&o.geometry.attributes.aD&&o.geometry.attributes.position.count===n,'Notes')])]){
    const {position,aCol,aSize,aPh,aSw}=o.geometry.attributes;
    points[id]={position:Array.from(position.array)};
    if(id===353||id===490||id===502)for(const [k,a] of Object.entries({aCol,aSize,aPh,aSw}))points[id][k]=Array.from(a.array);
    if(id===614||id===628){
      const n=id===614?57:8, cursor=all.indexOf(o);
      const sources=all.slice(cursor-n,cursor);
      sources.forEach((sp,i)=>{
        assert(sp.isSprite,'Missing walker or musician halo');
        sprites[(id===614?557:620)+i]=sp.position.toArray();
      });
    }
  }
  return {matrices,colours,points,sprites,music};
};
