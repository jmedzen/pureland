// Verify both physical levels and clearances. Run with the offline game
// simulator so the player's capsule, bridge, lamps and tree positions agree.
const assert=require('node:assert/strict');
const checkRoofs=require('./check-roofs.cjs');
function checkCourt404(a){
  const {THREE:T,court,realm402,walk404}=a;
  const near=(a,b,e=.00008)=>assert.ok(Math.abs(a-b)<e,String(a)+' != '+b);
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
  const material=new T.MeshBasicMaterial({side:T.DoubleSide});
  checkRoofs(court);
  assert.equal(court.decks.length,4);assert.equal(court.flights.length,12);
  const {x:cx,z:cz}=court.centre,steps=[];
  for(const {mesh,at} of court.batches){
    if(!/四寶階道|透光玉臺|廊下 · 透光琉璃/.test(mesh.name))continue;
    const g=mesh.geometry;
    for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
    assert.ok(g.index.array.every(v=>v<g.attributes.position.count));
    for(let i=0;i<at.length;i++){
      const part=new T.Mesh(g,material);
      mesh.getMatrixAt(i,part.matrixWorld);
      part.matrixAutoUpdate=false;
      if(mesh.name.includes('透光玉臺')){
        g.computeBoundingBox();
        // A doubled translation leaves a slit beneath the upper step.
        near(g.boundingBox.min.y+part.matrixWorld.elements[13],0);
        const h=mesh.name.startsWith('北殿')?.86:.54;
        near(g.boundingBox.max.y+part.matrixWorld.elements[13],h,.015);
      }
      steps.push(part);
    }
  }
  let hits=0;
  for(const f of court.flights){
    assert.equal(f.steps,f.name==='北殿'?5:3);
    const point=(d,u)=>[f.x+f.n*d+f.c*u,f.z+f.c*d-f.n*u];
    // Every ramp is open across its width. Aim past the inlaid metalwork.
    for(const u of [-.79,0,.79])for(let i=0;i<=f.steps;i++){
      const [x,z]=point((f.steps-.5-i)*f.run,u*f.width);
      const y=f.rise*i;
      if(i){
        ray.set(origin.set(x,1.1,z),down);
        const hit=ray.intersectObjects(steps,false)[0];
        assert.ok(hit,f.name+' missing tread '+i);
        near(hit.point.y,y,.012);
        hits++;
      }
      near(court.floor(x+cx,z+cz),y);
      const foot={x:x+cx,z:z+cz,feet:y};
      walk404.resolve(foot);
      near(foot.x,x+cx);near(foot.z,z+cz);
      for(const p of court.lamps){
        if(Math.hypot(foot.x-p.x,foot.z-p.z)<.71)assert.ok(p.y-1.195>y+1.7);
      }
      // No stair occupies a bridge, the octagonal tree stand or a pond wall.
      assert.ok(Math.max(Math.abs(x),Math.abs(z))>12.89);
    }
  }
  for(const [x,y,z] of court.windows)near(y,court.floor(cx+x,cz+z));
  for(const [x,z,,h] of court.pillars)near(h,court.floor(cx+x,cz+z));
  assert.equal(court.floor(cx,cz+10),'water');
  near(court.floor(cx-9,cz),court.floor(cx+9,cz));
  // Exercise the four cardinal openings of every old octagonal pavilion.
  // The entrance uses the apothem, with the half-sector rotation applied.
  const outer=realm402.top.getObjectByName('外園 · 八角重簷寶閣');
  const solid=new T.Mesh(outer.geometry,material);solid.matrixAutoUpdate=false;
  let outside=0;
  for(const [i,[x,y,z,s]] of realm402.extras.entries()){
    outer.getMatrixAt(i,solid.matrixWorld);
    for(const k of [0,1,2,3])for(const d of [5.68,5.56,5.41,5.37,5.322,5.27,5.18,5.14,5.05,4.16]){
      const u=x+Math.sin(k*Math.PI/2)*d*s*Math.cos(Math.PI/8);
      const v=z+Math.cos(k*Math.PI/2)*d*s*Math.cos(Math.PI/8);
      ray.set(origin.set(u,y+s*.59,v),down);
      const hit=ray.intersectObject(solid,false)[0];
      assert.ok(hit,'Missing outer pavilion stair');
      near(realm402.floor(u,v),hit.point.y,.016);outside++;
    }
  }
  // Walk the actual approaches. Settle on the landing before returning.
  a.start();
  for(const f of court.flights){
    const d=(f.steps-1)*f.run+.27,x=cx+f.x+f.n*d,z=cz+f.z+f.c*d;
    a.visits402.travel({x,z,yaw:f.a,pitch:0,name:'試階',sel:'tree404'});
    for(const ascend of [true,false]){
      const p=a.player;
      a.keys.add(ascend?'KeyW':'KeyS');
      let crossed=false;
      for(let i=0;i<24;i++){
        a.tick();
        const r=(p.x-cx-f.x)*f.n+(p.z-cz-f.z)*f.c;
        if(ascend?r<-.37:r>d-.14){crossed=true;break;}
      }
      assert.ok(crossed,'Blocked '+f.name+' at '+x+','+z);
      a.keys.clear();for(let i=0;i<10;i++)a.tick();
      assert.ok(p.onGround&&!p.flying);
      near(p.feet,ascend?f.h:0,.008);
    }
  }
  console.log(a.LOW?'touch':'desktop',hits,'court step samples,',outside,'outer samples, 12 ascents and descents');
}
module.exports=checkCourt404;
if(require.main===module)(async()=>{
  const run=require('./simulation.cjs');
  for(const compact of [false,true])checkCourt404(await run(compact));
})().catch(error=>{console.error(error);process.exitCode=1;});
