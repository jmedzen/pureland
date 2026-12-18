// Run on the actual two slots in the game. Check every bend of the pond,
// fixed stance points, warm/cold geometry and a full orbit of both faces.
'use strict';
const assert=require('node:assert/strict');
const {hypot,cos,sin,abs,min,max,PI}=Math;
module.exports=function checkPadma(w){
  const game=w.window.__pureLand,{actors,draw,sample,shade}=game.padma404;
  const {walkers,meshes,update}=w.window.__WALK;
  const label=w.LOW?'touch':'desktop';
  assert.equal(actors.length,2);
  assert.equal(walkers.filter(a=>a.padma).length,2);
  assert.equal(Object.values(meshes).reduce((n,m)=>n+m.instanceMatrix.array.length/16,0),walkers.length-2);
  assert.equal(actors[0].w,walkers[0]);assert.equal(actors[1].w,walkers[2]);
  assert.equal(actors[0].blue,true);assert.equal(actors[1].blue,false);
  const now=game.view404().now,mid=walkers[1];
  const chord=w.classic404.procession(0,0,{}).per;
  const profile=[];
  for(const actor of actors){
    const {w:slot,material,key}=actor;
    assert(!slot.mesh&&slot.bodhi);
    assert.equal(material.defines.PADMA404,1);
    const stats=[];
    for(let i=0;i<4;i++){
      const mesh=actor.load(i),g=mesh.geometry;
      assert.equal(g.userData[key+'404'].lod,i);
      const {courtLight,finish,position,normal,organ404}=g.attributes;
      for(const a of [position,normal])assert(a.array.every(Number.isFinite));
      assert(i===3?!courtLight:courtLight.count===position.count);
      const parts=new Set(organ404.array),kinds=new Set(finish.array);
      for(const j of [1,2,3,4,5,6,7,8,10,11,12,13,24,25])assert(parts.has(j));
      for(const k of [0,13,14,15,16,20,21,23])assert(kinds.has(k));
      assert(abs(g.boundingBox.min.y)<.002&&abs(g.boundingBox.max.y-1)<(i===3?.004:.002));
      if(i===0){
        // Measure the silhouettes on the midsagittal section, in the
        // supplied elevations' drawing units. Count the upper lip finish.
        const peaks=Array(4).fill(-Infinity);
        for(let n=0;n<position.count;n++){
          if(abs(position.getX(n)*1246)>1.19)continue;
          const part=organ404.getX(n),kind=finish.getX(n);
          if(!(part===1||part===2&&kind===15))continue;
          const j=1418-position.getY(n)*(actor.blue?1229:1246),z=position.getZ(n)*1246;
          const b=j>334&&j<347?0:j>378&&j<396?1:j>404&&j<415?2:j>419&&j<433?3:-1;
          if(b>=0)peaks[b]=max(peaks[b],z);
        }
        const [brow,nose,mouth,chin]=peaks;
        assert(nose>brow+3&&nose<brow+13&&nose-mouth>7&&nose-mouth<17&&mouth>chin+3&&mouth<chin+13,peaks.join(','));
        profile.push(peaks.map(v=>+v.toFixed(1)));
      }
      stats.push(g.index.count/3);
    }
    assert(stats.every((c,i)=>!i||c<stats[i-1]*.49));
    assert(stats[0]>400000&&stats[0]<600000&&stats[3]<16000);
  }
  assert.notDeepEqual(profile[0],profile[1]);
  // Sample all four straights, all four corners, and the first seam on
  // the next lap. Plant points must remain fixed in world space.
  const anchors=new Map(),N=8192;
  let gap=Infinity,rail=Infinity,locked=0,bends=0,slip=0;
  for(let i=0;i<=N;i++){
    const t=i*chord/.42/N;
    update(t);sample(t);
    const [l,r]=actors;
    const width=l.p.distanceTo(r.p);assert(abs(width-1.9)<.00001);
    assert.equal(shade.count,4);
    if(abs(sin(2*l.a))>.04)bends++;
    for(const actor of actors){
      const {w:a,p,steps,s,gait}=actor,theta=actor.a,tx=sin(theta),tz=cos(theta);
      assert(hypot(p.x-a.x,p.z-a.z)<.000001);
      gap=min(gap,hypot(mid.x-p.x,mid.z-p.z));
      rail=min(rail,max(abs(p.x),abs(p.z))-36.75);
      if(i%16===0){
        const b={x:p.x,z:p.z,feet:0};
        w.walk404.resolve(b);assert(hypot(b.x-p.x,b.z-p.z)<.00001);
        assert(w.classic404.floor(p.x,p.z)==null&&w.poolTower404.floor(p.x,p.z,0)==null);
      }
      const contact=Math.floor(a.travel/a.stride+.5),side=contact&1;
      const step=steps[side],x=(step.x+(side?-1:1)*68.5/1246)*s,z=step.z*s;
      assert(step.y===0&&step.w===0&&steps[1-side].y>=0&&steps[1-side].y<=.04101);
      const d=theta+gait.getComponent(side),X=p.x+tz*x+tx*z,Z=p.z-tx*x+tz*z;
      const k=actor.key+contact;
      if(!anchors.has(k))anchors.set(k,[X,Z,d]);
      else{
        const [x0,z0,angle]=anchors.get(k);locked++;
        slip=max(slip,hypot(X-x0,Z-z0),abs(sin(angle-d)));
      }
    }
  }
  assert(gap>.98&&rail>.65&&locked>13000&&slip<1e-7&&bends>500,[gap,rail,locked,slip,bends].join(','));
  update(now);sample(now);
  const before=actors[0].p.clone();
  draw(new w.THREE.Vector3(440,4,440));
  assert(!shade.visible&&actors.every(a=>a.lod===4));
  draw(before);
  assert(shade.visible&&actors.every(a=>a.lod<3));
  for(const actor of actors)assert.equal(actor.tiers.filter(q=>q.visible).length,1);
  const routes=w.roam.stops.filter(d=>d.walker);
  assert.equal(routes.length,10);
  w.start();
  for(const d of routes){
    const actor=actors[d.walker==='blue'?0:1];
    w.visits402.travel(d);w.tick();w.tick();
    assert(w.roam.review.tracking&&w.roam.review.stop===d,d.key);
    assert(!w.roam.touch.query());
    if(d.key.endsWith('Side')){
      assert(abs(abs(d.angle)-PI/2)<1e-12);
      assert(abs(w.camera.position.y-(actor.p.y+actor.s*d.cy))<.02);
    }
  }
  w.player.x+=.1;w.tick();assert(!w.roam.review.tracking);
  w.visits402.travel(w.roam.stops[0]);w.tick();
  console.log(label,'walkers',walkers.length,profile,N,'lap samples, nearest companion',gap.toFixed(3),
    'rail',rail.toFixed(3),'fixed-foot error',slip.toExponential(2),'m');
};
