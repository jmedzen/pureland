// Trace the installed step tops and the free space above the flights, then
// take the four-stair route on foot without moving the game camera.
'use strict';
const assert=require('node:assert/strict');
module.exports=function checkLoft(a){
  const {THREE:T,poolTower404:p,poolGallery404:g,walk404:walk,keys}=a;
  const {x:X,z:Z,deck,storey,steps,run,rise,flight,flights,width,floors}=p;
  const near=(u,v,e=.001)=>assert(Math.abs(u-v)<e,u+' != '+v);
  assert.equal(steps,32);assert.equal(flights.length,4);assert.equal(floors.length,3);
  near(steps*rise,storey);near(steps*run,2*flight);
  // A bevel wider than half a thin collar folds the middle strip back
  // inside the column. Check orientation on each master before instancing.
  for(const {mesh} of g.batches){
    const {attributes:v,index}=mesh.geometry;
    const p=v.position.array,n=v.normal.array,id=index.array;
    for(let j=0;j<id.length;j+=3){
      const a=3*id[j],b=3*id[j+1],c=3*id[j+2];
      const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];
      const u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2];
      if(!((y*w-z*v)*n[a]+(z*u-x*w)*n[a+1]+(x*v-y*u)*n[a+2]>0))
        assert.fail(mesh.name+' inverted face '+j/3);
    }
  }
  const ray=new T.Raycaster(),origin=new T.Vector3(),up=new T.Vector3(0,1,0),down=up.clone().negate();
  const material=new T.MeshBasicMaterial({side:T.DoubleSide});
  // A single mesh in the instance's actual frame lets us test a flight even
  // if it was culled on the last frame. Exclude the lanterns and musicians.
  function mounted(suffix){
    const b=g.batches.find(b=>b.mesh.name.endsWith(suffix));assert(b,suffix);
    return b.at.map((q,i)=>{
      const m=new T.Mesh(b.mesh.geometry,material);
      b.mesh.getMatrixAt(i,m.matrixWorld);
      const e=m.matrixWorld.elements;near(e[12],q[0]);near(e[13],q[1]);near(e[14],q[2]);
      return m;
    });
  }
  const [floor]=mounted('七寶基壇與五階'),stairs=mounted('雙折長階');
  const beams=[floor,...mounted('樓梯口與兩廊次梁'),...mounted('懸燈八角疊枋')];
  const test=(mesh,x,z,y)=>{
    ray.far=.16;ray.set(origin.set(x,y+.07,z),down);
    const hit=ray.intersectObject(mesh,false)[0];
    assert(hit,'missing stair at '+x+','+z);
    near(hit.point.y,y);
    near(p.floor(x,z,y-.12),y);
    ray.far=2.16;ray.set(origin.set(x,y+.02,z),up);
    assert.equal(ray.intersectObjects(beams,false).length,0,'obstruction over stair '+x+','+z);
  };
  for(let i=0;i<5;i++)for(const x of [-4.1,0,4.1])
    test(floor,X+x,Z-p.apron+(i+.5)*p.tread,(i+1)*deck/5);
  for(const [k,f] of flights.entries()){
    for(let i=0;i<steps;i++)for(const delta of [-.7,0,.7]){
      const x=X+f.u+delta*width,z=Z+f.side*((i+.5)*run-flight);
      test(stairs[k],x,z,f.y+(i+1)*rise);
    }
    test(floor,X+f.u,Z+f.side*(flight+.54),f.y+storey);
  }
  material.dispose();

  const ascent=Array.from({length:6},(_,i)=>deck*i/5);
  for(let i=1;i<=steps*2;i++)ascent.push(deck+i*rise);
  const expected=ascent.concat(ascent.slice(0,-1).reverse());
  const old=[...keys];keys.clear();keys.add('KeyW');
  try{
    for(const sign of [-1,1]){
      const [lower,upper]=flights.filter(f=>f.s===sign);
      const entry=-p.apron-1,landing=flight+1.05;
      const path=[[0,entry],[0,-8.78],[lower.u,-8.78],[lower.u,landing],
        [upper.u,landing],[upper.u,-landing]];
      const actor={x:X,z:Z+entry,feet:0,yaw:0,flying:false},heights=[0];
      walk.stop();
      for(const [u,v] of path.slice(1).concat(path.slice(0,-1).reverse())){
        const x=X+u,z=Z+v,d=()=>Math.hypot(x-actor.x,z-actor.z);
        const limit=30+Math.ceil(d()/.12);
        for(let i=0;d()>.12;i++){
          if(i>limit)assert.fail('blocked stair at '+actor.x+','+actor.z);
          actor.yaw=Math.atan2(actor.x-x,actor.z-z);
          walk.move(1/30,actor);
          const y=p.floor(actor.x,actor.z,actor.feet)??a.realm402.floor(actor.x,actor.z);
          if(Math.abs(y-heights.at(-1))>.01)heights.push(y);
          actor.feet+=(y-actor.feet)*(1-Math.exp(-14/30));
        }
      }
      assert.equal(heights.length,expected.length);
      for(const [i,h] of heights.entries())near(h,expected[i]);
      near(actor.feet,0,.03);
    }
  }finally{walk.stop();keys.clear();for(const key of old)keys.add(key);}
  console.log(a.LOW?'touch':'desktop','gallery: five entry steps, four flights, both round trips to',floors[2].toFixed(2),'m');
};
if(require.main===module)(async()=>{
  for(const low of [false,true])module.exports(await require('./simulation.cjs')(low));
})().catch(e=>{console.error(e);process.exitCode=1;});
