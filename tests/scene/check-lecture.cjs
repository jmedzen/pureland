// Test both mounted halls on each profile. Uses the same inline game as the
// shared scene simulator. No browser or GPU is required.
'use strict';
const assert=require('node:assert/strict');
module.exports=function checkLecture(a){
  const {THREE:T,lecture404:L,lectureCraft404:decor,gates404:g,player,realm402:r,LOW}=a;
  const {core,scale,unit,platform,columns,steps,rise,run}=L,[hx,hz]=a.window.__HALLS;
  const eps=(x,y,t=.00002)=>assert(Math.abs(x-y)<t,x+' != '+y);
  assert.equal(steps,5);eps(platform,1.15);eps(unit*rise,.23);eps(unit*run,.54);eps(scale,1.4);
  assert.equal(columns.length,12);
  const mat=new T.Matrix4(),vec=new T.Vector3();
  const where=(mesh,i)=>{
    mesh.getMatrixAt(i,mat);vec.setFromMatrixPosition(mat);return vec;
  };
  const cast=new T.Raycaster(),down=new T.Vector3(0,-1,0);
  const surfaces=new T.Mesh(core.base.geometry,core.base.material);
  surfaces.updateMatrixWorld();
  const overhead=g.posts.filter(([x,,z])=>L.reserved(x,z));
  assert.equal(overhead.length,0,'old barrier inside a hall or stair');
  for(const [x,,z,s,rot] of g.panels){
    if(Math.abs(Math.abs(x)-hx)>21||Math.abs(z-hz)>21)continue;
    for(let i=-2;i<=2;i++){
      const t=i*.625*s;
      assert(!L.reserved(x+t*Math.cos(rot),z-t*Math.sin(rot)),'rail crosses side of plinth');
    }
  }
  const full=decor.batches.filter(b=>!b.far),remote=decor.batches.filter(b=>b.far);
  assert(full.length>=9&&remote.length===1);
  for(const b of decor.batches){
    const {mesh:m,at}=b,g=m.geometry,n=g.attributes.position.count;
    assert(at.length===m.instanceMatrix.count&&at.length%2===0);
    assert(g.index.array.every(k=>k<n));
    for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),m.name);
    for(let i=0;i<at.length/2;i++){
      const [x,y,z,s,a]=at[i],[u,v,w,t,h]=at[i+at.length/2];
      eps(x,-u);eps(y,v);eps(z-hz,hz-w);eps(s,t);eps(h-a,Math.PI);
    }
  }
  const tri=(b)=>b.mesh.geometry.index.count/3;
  const costs=full.reduce((sum,b)=>sum+tri(b)*b.at.length/2,0);
  assert(tri(remote[0])<costs*.25,'distant master failed to remove hidden detail');
  for(const [i,side] of [1,-1].entries()){
    const pos=(x,z)=>[side*(hx-z*unit),hz+side*x*unit];
    for(const key of ['roof','frame','base','windows','lattice','bands']){
      const p=where(core[key],i);
      eps(p.x,hx*side);eps(p.y,0);eps(p.z,hz);eps(mat.elements[5],unit);
    }
    for(const [j,[x,z]] of columns.entries()){
      const [X,Z]=pos(x,z),p=where(core.columns,i*columns.length+j);
      eps(p.x,X);eps(p.z,Z);eps(p.y,platform);
    }
    assert.equal(core.seat,undefined);
    const figure=(side===1?a.maitreya404:a.guanyin404).load(2);
    const p=where(figure,0);
    eps(p.x,side*(hx+2.16*scale));eps(p.z,hz);
    eps(p.y,platform+2.4);eps(mat.elements[5],8.4);
    // A vertical probe hits the same elevation that the walking code uses.
    for(let j=-1;j<=steps;j++)for(const lateral of [-.995,0,.995]){
      const forward=2.65+(j+.5)*run,[x,z]=pos(lateral,forward);
      const height=platform-Math.max(j,0)*.23;
      eps(r.floor(x,z),height);
      cast.set(new T.Vector3(lateral,3,forward),down);
      const hit=cast.intersectObject(surfaces)[0];
      if(j<steps){assert(hit);eps(hit.point.y*unit,height);}else assert(!hit);
    }
    decor.update(new T.Vector3(hx*side,3,hz));
    for(const {mesh:m,at} of full){
      assert.equal(m.count,at.length/2);
      eps(where(m,0).x,at[i*at.length/2][0]);
    }
    // Arrive on the wide aisle on foot, walk up, stop before the central
    // lotus and descend. No snapping through the stairs or throne.
    const d=a.visits402.destinations.find(v=>v.key==='lecture');
    a.start();a.visits402.travel({...d,x:d.x*side,yaw:side*d.yaw});
    a.keys.add('KeyW');
    const levels=new Set();
    for(let j=0;j<185;j++){
      a.tick();levels.add(Math.round(r.floor(player.x,player.z)*100));
    }
    assert.deepEqual(Array.from(levels),[0,23,46,69,92,115]);
    eps(player.feet,platform,.005);eps(player.z,hz);
    eps(Math.abs(player.x),hx+2.16*scale-(side===1?4.14+.42:4.14+.07)-.211,.012);
    a.keys.clear();a.keys.add('KeyS');
    for(let j=0;j<146;j++)a.tick();
    a.keys.clear();eps(player.feet,0,.005);
  }
  console.log(LOW?'compact':'desktop','two halls, five risers each, 24 columns, clear aisles,',
    costs,'detail triangles per hall,',tri(remote[0]),'distant');
};
if(require.main===module){
  const run=require('./simulation.cjs');
  (async()=>{for(const low of [false,true])module.exports(await run(low));})()
    .catch(e=>{console.error(e.stack.split('\n').map(l=>l.slice(0,200)).join('\n'));process.exitCode=1;});
}
