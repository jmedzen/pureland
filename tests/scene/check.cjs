// node tests/scene/check.cjs — no npm packages or GPU required.
// Run the real inline game and verify buffers before testing player motion.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const run=require('./simulation.cjs');
const root=path.resolve(__dirname,'../..');
const read=(f,encoding='utf8')=>fs.readFileSync(path.resolve(root,f),encoding);
const source=(name,encoding='utf8')=>read('src/'+name,encoding);
const page=read('index.html');
const release=source('release.txt').trim();
assert(page.includes('<title>極樂世界 · 寶樹光庭 r'+release+'</title>'));
assert.equal(page.split('data-release>R'+release+'</span>').length,4);
const eps=(x,y,t=1.e-5)=>assert(Math.abs(x-y)<t,x+' != '+y);
require('../build/check-layout.cjs')(page);
{ // R496. The public copy is the same document in parts, each named after its content.
  const docs=read('docs/index.html'),named=new Set(docs.match(/[\w-]+\.[0-9a-f]{10}\.js/g)),kept=require('node:fs').readdirSync(require('node:path').join(__dirname,'../../docs/data'));
  assert.deepEqual([...named].sort(),kept.sort(),'Pages build has missing or stale parts');
  for(const f of kept)assert.equal(require('node:crypto').createHash('sha256').update(read('docs/data/'+f)).digest('hex').slice(0,10),f.split('.')[1],f+' is damaged');
  for(const key of ['wenshu','puxian']){
    const audio=source('hearing/audio/'+key+'.mp3',null).toString('base64'),name='voice-'+key;
    const f=kept.find(f=>f.startsWith(name+'.'));
    assert.ok(page.includes("'"+audio+"'")&&docs.includes('__late496("'+name+'")'),key+' should be embedded offline and lazy on the web');
    assert.ok(f&&read('docs/data/'+f).includes('"'+audio+'"'),key+' differs from the approved recording');
  }
  const tail=s=>s.slice(s.lastIndexOf('// END LEAN REST 481'));
  assert.equal(tail(page),tail(docs),'Pages build differs from the offline game');
}
for(const f of ['panel.html','panel.css'])assert(page.includes(source('hearing/'+f)),'Re-embed '+f);
for(const f of ['intro.html','style.css'])assert(page.includes(source('interface/'+f).replaceAll('{{release}}',release)),'Re-embed '+f);
for(const f of ['world/realms/realms.webp','figures/celestials/votive.bin','figures/pilgrims/pilgrim.bin'])assert(page.includes(source(f,null).toString('base64')),f+' has changed');
// Old meshes and selectors must not be shipped in either distribution.
for(const file of [page,read('docs/index.html')]){
  for(const marker of ['statuePage404','statueOptions404','statueList404','pureland.triad.',
      '金身三聖','白玉三聖','TRIAD PREVIEW','JADE PREVIEW','PAINTED PREVIEW','jadeTriad405',
      'FUSED_BODY','FIG_AO_BEGIN','HAND_SCULPT','FACE_SCULPT','HOLY_KIT','deferredGolden']){
    assert(!file.includes(marker),'Obsolete triad data in game: '+marker);
  }
}
{ // R494. The statues are packed on the way in. What comes out must be the very file (with 2048 maps offline).
  const vm=require('node:vm'),box={Uint8Array,Uint16Array,Uint32Array,Int32Array,ArrayBuffer,DataView,TextDecoder,Array,Error,Math,Blob,Response,DecompressionStream,bytes406:b=>new Uint8Array(Buffer.from(b,'base64'))};
  vm.runInNewContext(source('figures/unpack.js')+'\nthis.unpack=unpack494;',box);
  const swapImage=(raw,img)=>{
    const jl=raw.readUInt32LE(12),doc=JSON.parse(raw.subarray(20,20+jl).toString('utf8')),base=28+jl,bin=raw.subarray(base);
    const im=doc.images[0],bv=doc.bufferViews[im.bufferView],off=bv.byteOffset||0;
    const after=doc.bufferViews.filter(v=>(v.byteOffset||0)>off);
    const end=after.length?Math.min(...after.map(v=>v.byteOffset)):bin.length;
    const pad=Buffer.alloc((4-img.length%4)%4),padded=Buffer.concat([img,pad]),delta=padded.length-(end-off);
    for(const v of after)v.byteOffset+=delta;
    bv.byteLength=img.length;im.mimeType='image/webp';
    let b=Buffer.concat([bin.subarray(0,off),padded,bin.subarray(end)]);
    if(b.length%4)b=Buffer.concat([b,Buffer.alloc(4-b.length%4)]);
    doc.buffers[0].byteLength=b.length;
    let j=Buffer.from(JSON.stringify(doc));
    if(j.length%4)j=Buffer.concat([j,Buffer.alloc(4-j.length%4,0x20)]);
    const h=Buffer.alloc(20);h.writeUInt32LE(0x46546c67,0);h.writeUInt32LE(2,4);h.writeUInt32LE(28+j.length+b.length,8);h.writeUInt32LE(j.length,12);h.writeUInt32LE(0x4e4f534a,16);
    const bh=Buffer.alloc(8);bh.writeUInt32LE(b.length,0);bh.writeUInt32LE(0x004e4942,4);
    return Buffer.concat([h,j,bh,b]);
  };
  const parseGLB=b=>{const jl=b.readUInt32LE(12);return [JSON.parse(b.subarray(20,20+jl).toString('utf8')),b.subarray(28+jl)];};
  globalThis.statues494=(async()=>{for(const [tag,name,f] of [['MAITREYA GLB','maitreya','maitreya/maitreya-smile-web'],['SONG GLB','song','guanyin/song-guanyin'],['WENSHU GLB','wenshu','teachers/wenshu'],['PUXIAN GLB','puxian','teachers/puxian'],['WALKER WHITE','white','walkers/white'],['WALKER ROSE','rose','walkers/rose'],['PAINTED BUDDHA','buddha','triad/buddha'],['PAINTED GUANYIN','guanyin','triad/guanyin'],['PAINTED SHIZHI','shizhi','triad/shizhi']]){
    const at=page.indexOf('// '+tag+' 408\n'),a=page.indexOf("'",at)+1,packed=Buffer.from(page.slice(a,page.indexOf("'",a)),'base64');
    const [expDoc,expBin]=parseGLB(swapImage(source('figures/'+f+'.glb',null),source('figures/textures/'+name+'-2048.webp',null)));
    const [gotDoc,gotBin]=parseGLB(Buffer.from(await box.unpack.open(packed.toString('base64'))));
    assert(at>0&&gotBin.equals(expBin),f+' binary has changed');
    assert.deepEqual(gotDoc,expDoc,f+' json has changed');
  }})();
}
{
  const {source,compact}=require('../../src/world/trees/quad/bundle.cjs').bundle();
  assert(page.includes(source.trimEnd()),'Re-embed R408 jewel tree');
  assert(page.includes(compact),'Tree light field has changed');
}
assert(!/softgrass|功德草|左右旋草|const CARPET/.test(page));
assert(!/\b(?:src|href)=["']https?:\/\//i.test(page),'Remote resource required');
function surface(n,ix){
  // Closed consistently oriented triangle manifold, with no duplicate faces
  // or boundaries. Euler characteristic 2 for each individual hand or stem.
  const edges=new Map();
  assert.equal(ix.length/3,2*n-4);
  for(let i=0;i<ix.length;i+=3){
    for(let j=0;j<3;j++){
      const a=ix[i+j],b=ix[i+(j+1)%3],k=Math.min(a,b)*n+Math.max(a,b);
      assert(a!==b&&a<n&&b<n);
      if(edges.has(k)){
        assert.equal(edges.get(k),b);
        edges.delete(k);
      }else edges.set(k,a);
    }
  }
  assert.equal(edges.size,0);
}
// Validate the offline bakes of the two hall figures. The checks of
// each seat inspect the Smart Mesh bodies that are installed today.
function checkSitters(T){
  for(const id of ['guanyin','maitreya']){
    const song=id==='guanyin';
    const head='figures/sculpture/';
    const modules=['rendering/materials/forms','world/trees/arbor','figures/celestials/devakit',
      ...['face','crown','hands','robe','body'].map(k=>head+id+k)];
    if(song)modules.push(head+'guanyinjewels');
    const build=Function('T','lod','test',modules.map(k=>source(k+'.js')).join('\n')+`
      const f=devaKit404(T,lod),sculpt=f.sculpt;
      f.sculpt=(mesh,mat)=>{test(mesh.count,mesh.indices);sculpt(mesh,mat);};
      ${id}Visage404(f);${id}Body404(f);
      return f.geometry();`);
    const bytes=require('node:zlib').inflateSync(source('figures/sculpture/'+id+'.bin',null));
    let length=12,previous=Infinity;
    for(let i=0;i<4;i++){
      let closed=0;
      const g=build(T,i,(n,ix)=>{surface(n,ix);closed++;});
      // Shared topology through shoulders, hands and the two upturned feet.
      assert.equal(closed,song?3:5);
      const {position:p,organ404:part,jewel}=g.attributes;
      assert(p.count<previous);previous=p.count;
      if(i<3){
        assert.equal(bytes.readUInt32LE(4*i),p.count,id+' light map '+i);
        length+=4*p.count;
      }
      for(const [k,attribute] of Object.entries(g.attributes)){
        assert.equal(attribute.count,p.count);
        assert(attribute.array.every(Number.isFinite),id+' invalid '+k);
      }
      assert(g.index.array.every(k=>k<p.count));
      let hair=0,green=0,red=0;
      for(let k=0;k<p.count;k++)if(part.getX(k)===4){
        green+=jewel.getY(k);red+=jewel.getX(k);hair++;
      }
      assert(hair>0&&green>red);
      assert(song?green/hair<.3:green/hair>.47,id+' hair colour '+i);
      g.dispose();
    }
    assert.equal(bytes.length-length,512*256*3*4);
    console.log(id,'all four tiers, closed anatomy, hair and three baked fields passed');
  }
}
function figure(a){
  const {TONGZI:t,plinths404:s,LOW,holy}=a;
  assert.equal(t.kids.length,t.halls.length*(LOW?1:2));
  if(!LOW)assert.equal(t.halls.length,1182);
  assert.equal(t.bells.points.length,8);
  const map=t.batches[0].m.material.uniforms.uShine404.value.image;
  assert.deepEqual([map.width,map.height,map.depth],[512,256,3]);
  for(const kid of t.kids){
    const hall=t.halls[kid.hall];
    eps(kid.sz,.42*hall.s);
    eps(kid.p.y-hall.p.y,.02*hall.s);
    eps(kid.mani.distanceTo(kid.p),Math.hypot(.329,.204)*kid.sz);
    eps(Math.hypot(kid.p.x-hall.p.x,kid.p.z-hall.p.z),.5*hall.s);
  }
  for(const {m,lod,palace} of t.batches){
    const {position,courtLight,finish,organ404}=m.geometry.attributes;
    if(lod<3){
      assert.equal(position.count,courtLight.count,m.name);
      assert(courtLight.normalized);
      if(palace){
        const tags=m.geometry.attributes.pendant404;
        assert.equal(new Set(tags.array).size,9);
        for(const [i,p] of m.geometry.userData.deva404.pendants.entries()){
          assert(tags.array.subarray(p.start,p.end).every(v=>v===i+1));
        }
      }
    }
    if(!lod){
      // R431. The bodies of the children are drawn by the sangha block. Here
      // stay the lotus seat, the aureole and the jewel.
      assert(m.geometry.index.count/3>(palace?500000:60000),m.name+' '+m.geometry.index.count/3);
      assert(position.array.every(Number.isFinite));
      if(!palace){
        const parts=new Set(organ404.array);
        for(const id of [13,15,16])assert(parts.has(id));
        assert(!parts.has(1));
        assert(finish.array.includes(22));
      }
    }
  }
  assert.equal(s.stands.length,3);assert(s.sparks>0);
  for(const [index,stand] of s.stands.entries()){
    eps(stand.scale.x,index?2*s.ratio:2);eps(stand.scale.y,stand.scale.x);eps(stand.scale.z,stand.scale.x);
    eps(stand.position.x,[0,a.sanctuarySite404.side,-a.sanctuarySite404.side][index]);
    const root=s.stands[0];assert.equal(root.children.length,stand.children.length);
    for(const [j,o] of stand.children.entries())if(o.isMesh){
      assert.equal(o.geometry,root.children[j].geometry);
      assert.equal(o.material,root.children[j].material);
    }
    if(index)eps(holy[index].y,2*(3.6+9*7.2/11+1.7*1.25)-1.8);
  }
  console.log('Installed',t.kids.length,'children,',t.halls.length,'halls,',s.sparks,'sparks per pedestal');
}
function bells(a){
  const {TONGZI:t,visits402,roam}=a;
  visits402.travel(roam.stops.find(q=>q.key==='tile'));a.tick();
  const id=t.kids.find(c=>c.sz>2).hall;
  const m=t.batches.find(b=>b.palace&&b.ids.slice(0,b.n).includes(id)).sites[id].matrix;
  const stand=t.halls[id];
  // A strike from open air reaches each clapper. The same sight line
  // from above the roof must be blocked. Neighbouring notes can overlap.
  for(const [slot,{top,height}] of t.bells.points.entries()){
    const p=top.clone();p.y-=height;p.applyMatrix4(m);
    const test=(x,y,z)=>Math.hypot(p.x-x,p.y-y,p.z-z)<.001?1:Infinity;
    const sky=p.clone();sky.y+=stand.s;
    assert.equal(t.bells.pick(sky,test,23),null);
    const outside=p.clone().lerp(stand.p,-.481);outside.y=p.y;
    const picked=t.bells.pick(outside,test,23);
    assert.equal(picked?.slot,slot);
    assert.equal(picked.hall,id);
    assert(roam.touch.perform(picked));assert(!roam.touch.perform(picked));
    const hit=t.bells.activation.value[slot];
    eps(hit.x,stand.p.x);eps(hit.y,stand.p.y);eps(hit.z,stand.p.z);
  }
}
function visibility(a){
  const {TONGZI,roam,visits402,visibility:v,daylight403:day,camera}=a;
  const directory=[...visits402.destinations,...a.closeups403,...roam.stops];
  assert.equal(directory.filter(d=>!d.mind).length,142);
  for(const pose of require('../../src/world/trees/quad/views.json')){
    const d=directory.find(item=>item.key===pose.key);
    assert(d,'Missing tree camera '+pose.key);
    for(const field of ['x','y','z','yaw','pitch'])eps(d[field],pose[field]);
  }
  assert(directory.some(d=>d.key==='lotusLight'&&d.bloom),'Missing lotus light');
  for(const key of ['skyWell','skyInner','skyMusic','skyBell','lights','lightRise','galleryInlay','treeMirror','shoreLamp','fruitLight','tenLands','listen','wenshu','puxian','shaftArch','shaftPanel','shaftJewel','shaftCrown','shaftDepth','goldShaft','berylLight','songGuanyin','songFace','songQuarter','songSide','songHand','songLotus'])
    assert(directory.some(d=>d.key===key),'Missing destination '+key);
  assert.equal(new Set(directory.map(d=>d.key).filter(Boolean)).size,directory.length);
  // One bell cannot disappear into another hall when the camera turns.
  // The source list must be restored for ray queries and the next pass.
  for(const key of ['padmaPair','padmaBlueSide','padmaSide','tile','beryl','tree','face','fruitLight','tenLands','listen','wenshu','puxian','wenshuFace','puxianFace','shaftArch','shaftPanel','shaftJewel','shaftCrown','shaftDepth','goldShaft','songGuanyin','songFace','maitreyaFace']){
    visits402.travel(directory.find(d=>d.key===key));a.tick();
    const head=TONGZI.kids.find(k=>k.sz>2);
    const active=TONGZI.batches.find(b=>b.palace&&!b.lod).m;
    for(const pass of ['eye','mirror','below','sun']){
      const meshes=v.passes[pass].flatMap(g=>g.items.map(o=>o.mesh));
      // Shadow proxies normally receive the complete source count just
      // before the light view is compacted.
      if(pass==='sun')for(const [o,p] of day.pair)if(o.isInstancedMesh)p.count=o.count;
      const originals=meshes.map(m=>[m.instanceMatrix,m.instanceColor,m.count,m.visible,m.frustumCulled]);
      let before=0,after=0;
      try{
        v.begin(pass,camera);
        if(pass==='eye'&&['listen','wenshu','puxian','wenshuFace','puxianFace'].includes(key)){
          const speaker=key==='listen'?'guanyin':key.replace(/Face$/,'');
          const [near,far]=a.assembly404.meshes.meshOf[speaker].levels;
          assert.equal(near.count,1,'Missing teacher at '+key);
          assert.equal(far.count,0,'Off-camera seat drawn at '+key);
        }
        for(let i=0;i<meshes.length;i++){
          const mesh=meshes[i];before+=originals[i][2];after+=mesh.count;
          assert(mesh.count>=0&&mesh.count<=originals[i][2]);
        }
        if(pass==='eye'&&(key==='tile'||key==='face')){
          let matched=false;
          const matrix=new a.THREE.Matrix4();
          for(let i=0;i<active.count;i++){
            active.getMatrixAt(i,matrix);
            const at=new a.THREE.Vector3().setFromMatrixPosition(matrix);
            if(at.distanceTo(TONGZI.halls[head.hall].p)<.001)matched=true;
          }
          assert(matched,'The installed pavilion was culled');
        }
        if(pass==='eye'&&(key.startsWith('song')||key==='maitreyaFace')){
          const sitter=key.startsWith('song')?a.guanyin404:a.maitreya404;
          const installed=sitter.tiers[sitter.lod];
          assert(installed.visible&&installed.count===1,'Figure was culled at '+key);
        }
        if(pass==='eye')assert(before>after,'No culling at '+key);
      }finally{v.end();}
      for(let i=0;i<meshes.length;i++){
        const m=meshes[i],o=originals[i];
        assert.equal(m.instanceMatrix,o[0]);assert.equal(m.instanceColor,o[1]);
        assert.equal(m.count,o[2]);assert.equal(m.visible,o[3]);assert.equal(m.frustumCulled,o[4]);
      }
    }
  }
  console.log(directory.length,'routes, eye, mirror, glass floor and light-view instance lists passed');
}
function landscaping(a){
  const {lakePlans404:plans,lilies404:lilies,streams404,gates404,field404,houses404,window:w}=a;
  assert.equal(plans.length,9);assert.equal(streams404.batches.length,9);
  for(const [id,{flowers,branches}] of plans.entries()){
    assert.equal(branches.length,14);
    for(const b of branches)assert(b.points.every((p,i)=>p.every(Number.isFinite)&&(!i||p[3]>b.points[i-1][3])));
    assert.equal(flowers.length,152);
    const band=[0,0,0,0];
    const pad=f=>f.birth?4.4:f.radius*2.1/1.7;
    for(let j=0;j<flowers.length;j++){
      const f=flowers[j];band[f.tone]++;
      assert(Math.max(Math.abs(f.x),Math.abs(f.z))+pad(f)<36.01);
      if(!f.birth)assert(f.radius>0&&f.bank>f.radius);
      assert(Math.hypot(f.x,f.z)>pad(f)+(id?1.15*(1.63+.041*(9-id)):2.1*.968));
      for(let k=0;k<j;k++){
        const g=flowers[k],d=Math.hypot(f.x-g.x,f.z-g.z);
        assert(d>pad(f)+pad(g)+.05,'Overlapping pads in pond '+id);
        if(f.tone===g.tone)assert(d>5.7,'Crowded color in pond '+id);
      }
    }
    assert.deepEqual(band,[38,38,38,38]);
    for(let j=120;j<152;j+=4)assert.equal(new Set(flowers.slice(j,j+4).map(f=>f.tone)).size,4);
    const placed=lilies.sites.filter(f=>f.lake===id);
    assert.equal(placed.length,flowers.length);
  }
  const lands=new Set(lilies.sites.map(f=>f.lake));
  for(const id of lands)assert.equal(new Set(lilies.sites.filter(f=>f.lake===id).map(f=>f.tone)).size,4);
  for(const {level,m} of lilies.batches)if(level===0){
    assert.equal(m.geometry.attributes.position.count,a.LOW?5022:12555);
    assert.equal(m.geometry.index.count,93*6*(a.LOW?5*8:8*14));
  }
  for(const i of [0,1,3,4,gates404.batches.length-1]){
    const g=gates404.batches[i].o.geometry;
    assert.equal(g.attributes.position.count,g.attributes.pathLight.count);
  }
  eps(w.__pillars.depth,80);
  const base=w.__pillars.body.geometry.boundingBox;
  eps(base.max.y-base.min.y,80);
  eps(w.__bed.position.y,-2.6+base.min.y+.38);
  assert(page.includes('see*.974*.70'));
  assert.equal(field404.uniforms.uBaked404.value,1);
  assert.equal(houses404.sites.length,14);
  const oak=a.sanctuary403.orchard.groups[1];
  assert.equal(oak.group.length,4);
  for(const m of oak.group){
    const g=m.geometry,frame=g.userData.framework;
    assert.equal(frame.joins,108);assert.equal(frame.forks,72);
    assert.equal(frame.triangles,frame.vertices*2-4);
    if(m.userData.lod404!==3)assert.equal(g.attributes.pathLight.count,g.attributes.position.count);
    if(!m.userData.lod404&&!a.LOW)surface(frame.vertices,g.index.array.subarray(0,frame.triangles*3));
  }
  for(let i=0;i<7;i++)assert.equal(new Set(a.sequence404(i)).size,7);
  console.log('Checked',lilies.sites.length,'lotus sites,',lands.size,'water surfaces,',oak.places.length,'trees,',gates404.posts.length,'posts');
}
function motion(a){
  const {visits402:v,player:p,keys,tick,jump,joy,houses404:h,roam}=a;
  a.start();
  const steps=n=>{for(let j=0;j<n;j++)tick();};
  const visit=(x,z,yaw)=>v.travel({x,z,yaw,pitch:0,name:'試步',desc:'步行',sel:'palace404'});
  // Both deep water egress and approach from the land side. A second
  // airborne press must never cancel the arc or start a flight.
  for(const [x,dist,run,inward,depth] of [[10.5,1.9,0,true,0],[11.75,2,0,true,0],
      [10.5,.3,0,true,0],[10.5,4.2,1,true,0],[11.75,2,0,false,2],[10.5,1.8,2,true,0]]){
    v.setDepth(depth);
    visit(x,36.75+(inward?dist:-dist),inward?0:Math.PI);
    steps(25);
    if(run===2)joy.y=-1;else keys.add('KeyW');
    if(run===1)keys.add('ShiftLeft');
    jump();let peak=-2,over=false;
    for(let j=0;j<32;j++){
      const z=p.z;
      if(j===2){const last=p.vy;jump();eps(p.vy,last);}
      tick();peak=Math.max(p.feet,peak);
      if((p.z-36.75)*(z-36.75)<0){over=true;assert(p.feet>1.38);}
    }
    assert(over&&p.onGround&&!p.flying);assert(inward?p.z<36:p.z>37.3);
    eps(peak,2.25,.009);keys.clear();joy.y=0;
  }
  for(const site of h.sites.filter(s=>s.kind===1)){
    const [x,z]=site.point(9.606,6.07);visit(x,z,site.a);
    for(const climb of [true,false]){
      keys.add(climb?'KeyW':'KeyS');
      for(let j=0;j<110;j++){
        tick();const u=site.local(p.x,p.z)[1];if(climb?u< -6:u>6)break;
      }
      keys.clear();steps(7);eps(p.feet,site.y+(climb?5.34*site.s:0),.015);
      assert(!p.flying);
    }
  }
  for(const key of ['child','face','mani','hands','shrine','tile']){
    const dest=roam.stops.find(d=>d.key===key);
    v.travel(dest);steps(2);assert(p.flying);
    const btn=a.window.document.getElementById('orbit404');
    btn.click();assert(roam.review.active);
    p.yaw+=.55;p.pitch-=.178;steps(4);
    assert(Math.hypot(p.x-dest.x,p.z-dest.z)>.18);
    roam.review.recenter();steps(1);eps(p.x,dest.x);eps(p.z,dest.z);
    keys.add('KeyW');steps(2);assert(!roam.review.active);keys.clear();
  }
  // Looking up from a lotus must never cause floor collision to drop
  // orbit. Check both pitch limits before recentring every portrait.
  const portraits=roam.stops.filter(s=>s.altar&&s.sel==='assembly');
  assert.deepEqual(Array.from(portraits,s=>s.key).sort(),['puxianFace','wenshuFace']);
  for(const d of portraits){
    v.travel(d);steps(2);
    a.window.document.getElementById('orbit404').click();
    for(const k of [-1,1]){
      p.pitch=k*1.55;p.yaw=d.bearing+k*2;steps(3);
      assert(roam.review.active,d.key+' orbit interrupted');
      const [x,y,z]=d.altar;
      eps(Math.hypot(p.x-x,p.y-y,p.z-z),d.focus);
      assert(p.feet>0&&Math.hypot(p.x-x,p.z-z)>3.18);
    }
    roam.review.recenter();steps(2);eps(p.x,d.x);eps(p.z,d.z);eps(p.feet,d.y);
    keys.add('KeyW');steps(2);keys.clear();assert(!roam.review.active);
  }
  const altars=roam.stops.filter(s=>s.altar&&s.sel!=='assembly');
  assert.equal(altars.length,12);
  const {site:[hx,hz],unit,columns,platform}=a.lecture404;
  let clearance=Infinity;
  for(const d of altars){
    v.travel(d);steps(2);
    a.window.document.getElementById('orbit404').click();
    // The doorway and the ends of the arc are clear even on a bad
    // camera path. Sweep the intermediate angles against each column.
    for(let i=-65;i<=65;i++)for(let j=0;j<=22;j++){
      p.yaw=d.bearing+d.arc*i/65;p.pitch=d.down+(d.up-d.down)*j/22;
      roam.review.tick();
      const x=p.z-hz,z=hx-Math.abs(p.x);
      const radius=(p.feet<platform+.205*unit?.296:.162)*unit+.211;
      for(const [u,w] of columns){
        const gap=Math.hypot(x-u*unit,z-w*unit)-radius;
        clearance=Math.min(clearance,gap);
        assert(gap>.28,d.key+' meets a column at '+p.yaw);
      }
      assert(Math.abs(x)<2*unit-1&&p.feet>platform+.035);
    }
    for(const k of [-1,1]){
      p.pitch=k*1.55;p.yaw=d.bearing+k*2;steps(3);
      assert(roam.review.active,d.key+' orbit interrupted');
      assert(p.feet>=a.lecture404.platform,d.key+' below platform');
    }
    roam.review.recenter();steps(2);eps(p.x,d.x);eps(p.z,d.z);eps(p.feet,d.y);
    keys.add('KeyW');steps(2);keys.clear();assert(!roam.review.active);
  }
  bells(a);
  console.log('Rail jumps, staircases and canopy controls passed. Minimum column clearance',clearance.toFixed(3),'m');
}
(async()=>{
  // Prove that the finger bases and the thumb branch are topologically
  // connected at each geometric resolution, without open ring seams.
  const a=await run(false);
  const hands=Function('T','verify',['rendering/materials/forms','world/trees/arbor','figures/celestials/devakit','figures/sculpture/devahands'].map(k=>source(k+'.js')).join('\n')+
    '\nfor(let i=0;i<4;i++){const kit=devaKit404(T,i);kit.sculpt=s=>verify(s.count,s.indices);for(const side of [-1,1])offeringHand404(kit,side);}');
  hands(a.THREE,surface);
  checkSitters(a.THREE);
  // node check.cjs [desktop|compact] : one half at a time
  for(const compact of process.argv[2]?[process.argv[2]==='compact']:[false,true]){
    const world=compact?await run(true):a;
    console.log(compact?'Compact':'Desktop');figure(world);landscaping(world);require('./check-court.cjs')(world);require('./check-terrace.cjs')(world);require('./check-lecture.cjs')(world);
    require('./check-maitreya-seat.cjs')(world);
    require('./check-guanyin-seat.cjs')(world);
    require('./check-assembly.cjs')(world);
    require('./check-hallwind.cjs')(world);
    require('./check-fruitcanopy.cjs')(world);
    require('./check-goldshaft.cjs')(world);
    require('./check-birdflight.cjs')(world);
    require('./check-sanctuary.cjs')(world);
    require('./check-loft.cjs')(world);
    require('./check-banners.cjs')(world);require('./check-floralroof.cjs')(world);require('./check-flight-spacing.cjs')(world);
    require('./check-homage.cjs')(world);
    require('./check-classic.cjs')(world);require('./check-water.cjs')(world);require('./check-softness.cjs')(world);motion(world);visibility(world);await require('./check-journey.cjs')(world);
    require('./check-rails.cjs')(world);
    require('./check-positions.cjs')(world);
    require('./check-padma.cjs')(world);
    require('./check-statues.cjs')(world);
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
