// Run with node src/r404/check-classic.cjs, or call from the shared simulator.
const assert=require('node:assert/strict');
function checkClassic404(a){
  const {THREE:T,LOW:compact,walk404,classic404:c}=a;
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
  // Verify the eight players, their lotus seats and the three classes of
  // instruments against their own placement records rather than mesh IDs.
  const musicians=a.window.__MUSIC.players;
  assert.equal(musicians.length,8);
  const small=a.scene.children.filter(o=>o.isInstancedMesh&&o.count<=8&&o.count>1);
  for(const p of musicians){
    near(a.poolTower404.floor(p.x,p.z),a.poolTower404.deck,'musician seat support');
    let figures=0,seats=0,instruments=0;
    for(const o of small){
      const attrs=o.geometry.attributes;
      if(!attrs.aPart&&!attrs.aM)continue;
      for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,matrix);
        const e=matrix.elements;
        if(Math.hypot(e[12]-p.x,e[14]-p.z)>.0001)continue;
        if(attrs.aPart){figures++;near(e[13],a.poolTower404.deck+.12*1.55,'musician height');}
        else if(o.count===8){seats++;near(e[13],a.poolTower404.deck,'lotus datum');}
        else{instruments++;near(e[13],a.poolTower404.deck+.12*1.55,'instrument height');}
      }
    }
    assert.deepEqual([figures,seats,instruments],[1,1,1]);
  }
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
  console.log(compact?'touch':'desktop',c.ground.length,'ground sites,',n,'physical stair levels, 8 musicians, 5 walking lanes');
}
module.exports=checkClassic404;
if(require.main===module)(async()=>{
  const simulate=require('./simulation.cjs');
  for(const compact of [false,true])checkClassic404(await simulate(compact));
})().catch(error=>{console.error(error);process.exitCode=1;});
