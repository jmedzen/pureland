// Run with node tests/scene/check-classic.cjs, or call from the shared simulator.
const assert=require('node:assert/strict');
function checkClassic404(a){
  const {THREE:T,LOW:compact,walk404,classic404:c}=a;
  // Other tests may have stopped mid-manifestation with the sky stairs
  // still folded away. Inspect the finished buildings, as on arrival.
  const game=a.window.__pureLand,city=game.skyCourt405;
  if(city.flow.active>=0){
    city.reveal(city.viewpoints().find(q=>q.key==='skyInner'));
    city.update(game.view404().now,0,a.camera);
    assert.equal(city.flow.active,-1);
  }
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const down=V(0,-1,0),eye=new T.Raycaster(),matrix=new T.Matrix4();
  const near=(x,y,message)=>assert.ok(Math.abs(x-y)<.0001,message+' '+x+' '+y);
  assert.equal(c.ground.length,compact?4:9);
  assert.equal(c.sites.length-c.ground.length,compact?28:42);
  assert.equal(c.ground.filter(s=>s.kind==='pavilion').length,0);
  assert.equal(c.floor(0,43),undefined);
  assert.equal(c.floor(0,0),undefined);
  for(const {mesh,at} of c.batches){
    const g=mesh.geometry,count=g.attributes.position.count;
    assert.equal(mesh.instanceMatrix.count,at.length);
    assert.ok(g.index.array.every(i=>i<count));
    for(const attr of Object.values(g.attributes)){
      assert.equal(attr.count,count);
      assert.ok(attr.array.every(Number.isFinite));
    }
    assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
    assert.ok(a.daylight403.pair.some(([o])=>o===mesh));
  }
  // Prove that each tread exists at the exact height honoured by the
  // player. Use the original meshes, including instance scale and yaw.
  let n=0;
  for(const site of c.sites){
    const {name,steps,rise,tread,extent,n:sn,c:cs,s,x,y,z}=site;
    const row=c.batches.find(b=>b.at.some(p=>p[0]===x&&p[2]===z));
    assert.ok(row,name);
    const id=row.at.findIndex(p=>p[0]===x&&p[2]===z);
    row.mesh.getMatrixAt(id,matrix);
    const solid=new T.Mesh(row.mesh.geometry,row.mesh.material);
    solid.matrixAutoUpdate=false;solid.matrixWorld.copy(matrix);
    for(let j=0;j<steps;j++){
      const d=(extent-(j+.5)*tread)*s;
      // Sample the walking stone beside the central inlaid lozenge.
      const X=x+sn*d+cs*.68*s,Z=z+cs*d-sn*.68*s,Y=y+rise*(j+1)*s;
      eye.set(V(X,Y+.25,Z),down);
      const hit=eye.intersectObject(solid,false)[0];
      assert.ok(hit,name+' geometry missing at step '+(j+1));
      near(hit.point.y,Y,name+' wrong height');
      if(!y){
        near(c.floor(X,Z),Y,name+' wrong player support');
        const body={x:X,z:Z,feet:Y};
        walk404.resolve(body);
        near(body.x,X,name+' obstructed X');near(body.z,Z,name+' obstructed Z');
      }
      n++;
    }
  }
  // Verify eight players in each gallery, their lotus seats and the three classes of
  // instruments against their own placement records rather than mesh IDs.
  const musicians=a.window.__MUSIC.players;
  assert.equal(musicians.length,16);
  for(let i=0;i<8;i++){
    const p=musicians[i],q=musicians[i+8];
    near(p.x,-q.x,'paired seat');near(p.z,q.z,'paired seat');near(p.yaw,-q.yaw,'paired bearing');
    assert.equal(p.ins,q.ins);
  }
  const hall=a.poolGallery404,ensemble=hall.ensemble;
  const sockets=hall.batches.find(b=>b.mesh.name.endsWith('天樂蓮座金剛承盤')).mesh;
  const {sites,deck}=a.poolTower404;
  assert.deepEqual(Array.from(ensemble.frame,f=>f.key).sort(),['konghou','pipa','yaogu']);
  hall.update(V(0,deck,sites[0].z));
  assert.equal(sockets.count,16);
  const seen=(q,u,h,v)=>{const [x,z]=q.point(u,v);return V(x,deck+h,z);};
  for(const eye of sites.flatMap(q=>[seen(q,0,1.6,-7),seen(q,0,1.6,0),seen(q,4,1.64,-3.44)])){
    ensemble.update(eye);
    for(const player of musicians){
      near(a.poolTower404.floor(player.x,player.z),deck,'musician seat support');
      let figures=0,seats=0,instruments=0;
      function inspect(mesh,kind,name){
        if(!mesh.visible&&kind!=='seat')return;
        for(let i=0;i<mesh.count;i++){
          mesh.getMatrixAt(i,matrix);
          const e=matrix.elements;
          if(Math.hypot(e[12]-player.x,e[14]-player.z)>.0001)continue;
          near(e[13],kind==='seat'?deck:ensemble.seatY,'dais, figure or instrument height');
          near(e[8]/e[5],Math.sin(player.yaw),'aisle bearing');
          near(e[10]/e[5],Math.cos(player.yaw),'aisle bearing');
          if(kind==='figure')figures++;
          else if(kind==='seat')seats++;
          else{instruments++;assert.equal(name,player.ins);}
        }
      }
      inspect(sockets,'seat');
      for(const level of ensemble.levels)if(level){
        inspect(level.body,'figure');
        for(const [j,instrument] of level.instruments.entries())
          inspect(instrument,'instrument',ensemble.frame[j].key);
      }
      // From a phone's draw distance the band across the way may rest. The
      // one around the visitor is always complete.
      const drawn=Math.sign(player.x)===Math.sign(eye.x)||figures?1:0;
      assert.deepEqual([figures,seats,instruments],[drawn,1,drawn]);
    }
  }
  for(const [i,level] of ensemble.levels.entries())if(level){
    const {geometry:g}=level.body;
    const src=a.flight404.tiers[i].m.geometry;
    assert.equal(g.attributes.position,src.attributes.position,'share the portrait vertex buffer');
    const organ=g.attributes.organ404.array;
    assert(g.index.array.every(j=>organ[j]!==13&&organ[j]!==16),'no held flower or halo in the music room');
    assert(g.index.array.some(j=>organ[j]===15),'lotus must remain under musician');
    for(const mesh of level.meshes){
      assert(mesh.layers.isEnabled(hall.layer));
      assert(mesh.geometry.index.array.every(j=>j<mesh.geometry.attributes.position.count));
    }
  }
  ensemble.update(V(350,4,350));
  for(const l of ensemble.levels)if(l)assert(l.meshes.every(m=>!m.visible&&!m.count));
  ensemble.update(a.camera.position);
  for(const lane of [-.95,-.475,0,.475,.95]){
    const p=c.procession(lane,0,{}),end=p.per;
    for(let i=0;i<end;i+=.12){
      c.procession(lane,i,p);
      near(Math.hypot(p.tx,p.tz),1,'invalid procession tangent');
      assert.equal(c.floor(p.x,p.z),undefined,'footfall on a raised deck');
      const body={x:p.x,z:p.z,feet:0};
      walk404.resolve(body);
      near(body.x,p.x,'path obstructed X');near(body.z,p.z,'path obstructed Z');
    }
  }
  console.log(compact?'touch':'desktop',c.ground.length,'ground sites,',n,'physical stair levels, 16 musicians, 5 walking lanes');
}
module.exports=checkClassic404;
if(require.main===module)(async()=>{
  const simulate=require('./simulation.cjs');
  for(const compact of [false,true])checkClassic404(await simulate(compact));
})().catch(error=>{console.error(error);process.exitCode=1;});
