// The same tests run against the installed desktop and compact scenes.
'use strict';
const assert=require('node:assert/strict');
const near=(a,b,e=.002)=>assert(Math.abs(a-b)<e,a+' != '+b);
// Flight paths and their envelope are tested by check-flight-spacing.
function wreaths(T,roof){
  const {Vector3}=T;
  const groups=roof.batches.filter(b=>b.band);
  const large=roof.batches.filter(b=>b.detail===1).flatMap(b=>b.sites);
  const branch=groups.find(b=>b.band==='middle'),star=groups.find(b=>b.band==='small');
  assert.equal(groups.length,2);
  assert.equal(large.length,69);
  assert.equal(branch.sites.length,336);
  assert.equal(star.sites.length,branch.sites.length*6);
  let budget=0;
  const p=new Vector3(),q=new Vector3(),r=new Vector3(),tints=new Set();
  for(const {levels,sites} of groups){
    budget+=levels[2].geometry.index.count*sites.length/3;
    for(const m of levels){
      const {index,attributes:{position}}=m.geometry;
      for(let j=0;j<index.count;j+=3){
        p.fromBufferAttribute(position,index.getX(j));
        q.fromBufferAttribute(position,index.getX(j+1)).sub(p);
        r.fromBufferAttribute(position,index.getX(j+2)).sub(p);
        assert(q.cross(r).lengthSq()>1e-19,'Collapsed petal in '+m.name);
      }
    }
    for(const b of sites){
      p.setFromMatrixPosition(b.matrix);
      assert(Math.hypot(p.x,p.z)<17.8&&p.y>-1.2&&p.y<11);
      tints.add(b.tint.getHex());
      // Keep the large flowers' jewels and inner stamens unobstructed.
      for(const a of large){
        q.setFromMatrixPosition(a.matrix);
        assert(p.distanceToSquared(q)>(.69*(a.size+b.size))**2,'Overlapping centres');
      }
    }
  }
  assert.equal(tints.size,12);
  // A C-shaped rim must never hide the centre of an adjacent blossom,
  // including the six tiny flowers of every interlocking spray.
  const blooms=branch.sites.concat(star.sites).map(f=>{
    const v=new Vector3().setFromMatrixPosition(f.matrix);
    return {v,size:f.size};
  }).sort((a,b)=>a.v.y-b.v.y);
  for(const [i,a] of blooms.entries()){
    for(let j=i+1;j<blooms.length;j++){
      const b=blooms[j];
      if(b.v.y-a.v.y>1.6)break;
      assert(a.v.distanceToSquared(b.v)>(.74*(a.size+b.size))**2,'Crowded floret');
    }
  }
  assert(budget<125000,'Distant filigree budget');
  let i=0;
  for(const b of branch.sites)for(const side of [-1,1])for(const t of [.55,.743,1]){
    p.set(side*(.101+1.861*t),-.117+.144*Math.sin(Math.PI*t)-.067*t,
      .613*Math.sin(1.589*Math.PI*t)-.146*t).applyMatrix4(b.matrix);
    q.setFromMatrixPosition(star.sites[i++].matrix);
    assert(q.distanceToSquared(p)<1e-10,'Detached floret');
  }
  console.log(branch.sites.length,'corollas,',i,'stars,',budget,'triangles at distance');
}
module.exports=w=>{
  const {THREE:T,visits402:visits,roam,camera,player}=w;
  const {canopyMount404:mount,floralRoof404:roof}=w.window.__pureLand;
  const {TX,TZ,canIn,canG,CAN_S}=mount;
  assert.equal(roof.root.parent,canIn);assert.equal(canIn.parent,canG);
  const vec=new T.Vector3(),colour=new T.Color(),tones=new Set();
  let blooms=0;
  for(const {levels,sites,detail,band} of roof.batches){
    assert.equal(levels.length,3);
    assert(levels[0].geometry.index.count>levels[2].geometry.index.count*2);
    for(const m of levels){
      const g=m.geometry;
      assert(m.isInstancedMesh&&m.material.transparent&&m.material.uniforms.uSun403);
      assert(g.attributes.position.count>(band?48:128));
      for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite));
      g.computeBoundingBox();g.boundingBox.getSize(vec);
      assert(Math.min(vec.x,vec.y,vec.z)>.17);
    }
    for(const p of sites){
      assert(p.matrix.determinant()>0);
      if(detail===1){
        blooms++;
        assert(Math.min(p.tint.r,p.tint.g,p.tint.b)>.15,'Dark petal on the suspended canopy');
        tones.add(colour.copy(p.tint).getHexString());
      }
    }
  }
  assert(blooms===69&&tones.size>=8);
  wreaths(T,roof);
  roof.root.updateWorldMatrix(true,false);
  assert(!('standards404' in w.window.__pureLand));
  assert(!('bearings' in roof));
  let uprights=0;
  w.scene.traverse(o=>{if(o.name.includes('四柱寶幢'))uprights++;});
  assert.equal(uprights,0);
  assert.equal(roam.stops.find(s=>s.key==='standards').sel,'floralCanopy404');
  const observer=new T.PerspectiveCamera(64,1.7,.06,1500);
  const mesh=roof.batches[0].levels[0],u=mesh.material.uniforms;
  function facing(x,y,z,a,b,c,t){
    observer.position.set(x,y,z);observer.lookAt(a,b,c);observer.updateMatrixWorld();
    roof.update(t,observer);
    return roof.batches.reduce((acc,q)=>acc+q.levels.reduce((s,m)=>s+(m.visible?m.count*m.geometry.index.count/3:0),0),0);
  }
  const Y=canG.position.y;
  roof.bless(14);
  const close=facing(TX,Y-23,TZ+2,TX,Y,TZ,15.25);
  near(u.pulseAge.value,1.25);
  const far=facing(TX+440,120,TZ+270,TX,Y,TZ,26);
  assert(close>far&&far>0&&u.pulseAge.value<0);
  assert.equal(facing(TX,9,TZ+103,TX,8,TZ+151,27),0);
  roof.bless(-20);roof.update(0,camera);
  w.start();
  for(const key of ['flowerCanopy','heavenlyCrown']){
    const d=roam.stops.find(q=>q.key===key);
    assert(w.TEXT[d.sel]);
    visits.travel(d);w.tick();w.tick();
    assert(player.flying&&roof.root.visible);
    near(player.feet,d.y);
  }
  console.log(blooms,'suspended corollas,',close,'near /',far,'far triangles');
};
if(require.main===module)(async()=>{
  const run=require('./simulation.cjs');
  for(const compact of [false,true])module.exports(await run(compact));
})().catch(e=>{console.error(e);process.exitCode=1;});
