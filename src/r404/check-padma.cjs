// Check every pair on all nine ponds. Sample both lanes through every bend,
// fixed stance points, warm/cold geometry and a full orbit of both faces.
'use strict';
const assert=require('node:assert/strict');
const {hypot,cos,sin,abs,min,max,PI}=Math;
module.exports=function checkPadma(w){
  const game=w.window.__pureLand,{actors,leaders,centre,batches,draw,sample,shade,halo,aura,petals}=game.padma404;
  assert.equal(halo.material.uniforms.radiance.value,1.50);
  assert.equal(aura.material.uniforms.radiance,halo.material.uniforms.radiance);
  assert.equal(aura.material.uniforms.diameter.value,3.2*1.30);
  const {walkers,lap,update,speed}=w.window.__WALK;
  const label=w.LOW?'touch':'desktop';
  assert.equal(actors.length,80);assert.equal(walkers.length,actors.length);
  assert.equal(w.ponds402.length,9);
  assert(!w.scene.children.some(m=>m.geometry?.attributes.aW),'legacy procession');
  assert.equal(leaders[0],actors[0]);assert.equal(leaders[1],actors[1]);
  for(const [i,actor] of actors.entries()){
    assert.equal(actor.w,walkers[i]);assert.equal(actor.blue,i%2===0);
    assert.equal(actor.w.padma,actor.blue?'blue':'red');
    assert.equal(actor.tiers,leaders[i%2].tiers);
    assert.equal(actor.material,leaders[i%2].material);
    assert.equal(actor.key,i%2?'padma':'padmablue');
  }
  for(const [index,pl] of w.ponds402.entries()){
    const group=actors.filter(a=>a.w.pl===pl);
    assert.equal(group.length,index===0?16:8);
    assert.equal(group.filter(a=>a.blue).length,group.length/2);
  }
  const now=game.view404().now;
  const profile=[];
  for(const actor of leaders){
    const {material,key}=actor;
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
  const anchors=[],N=8192;
  let gap=Infinity,rail=Infinity,locked=0,bends=0,slip=0;
  for(let i=0;i<=N;i++){
    update(i*lap/speed/N);sample();
    if(abs(sin(2*leaders[0].a))>.04)bends++;
    for(let j=0;j<actors.length;j++){
      const actor=actors[j],{w:a,p,steps,s,gait}=actor,theta=actor.a,tx=sin(theta),tz=cos(theta);
      assert(hypot(p.x-a.x,p.z-a.z)<.000001);
      if(!(j%2)){
        const separation=p.distanceTo(actors[j+1].p);
        assert(separation>1.438&&separation<1.455);
        gap=min(gap,separation);
      }
      rail=min(rail,max(abs(p.x-a.pl.x),abs(p.z-a.pl.z))-36.75);
      if(i%32===0){
        for(const edge of [-.35,0,.35]){
          const x=p.x+tz*edge,z=p.z-tx*edge,body={x,z,feet:0};
          w.walk404.resolve(body);
          assert(hypot(body.x-x,body.z-z)<.00001,'Route overlap '+x+' '+z);
          assert(w.classic404.floor(x,z)==null&&w.poolTower404.floor(x,z,0)==null&&
            w.houses404.floor(x,z)==null&&w.court.floor(x,z)==null);
        }
      }
      const contact=Math.floor(a.travel/a.stride+.5),side=contact&1;
      const step=steps[side],x=(step.x+(side?-1:1)*68.5/1246)*s,z=step.z*s;
      assert(step.y===0&&step.w===0&&steps[1-side].y>=0&&steps[1-side].y<=.04101);
      const d=theta+gait.getComponent(side),X=p.x+tz*x+tx*z,Z=p.z-tx*x+tz*z;
      if(anchors[j]?.[0]!==contact)anchors[j]=[contact,X,Z,d];
      else{
        const [,x0,z0,angle]=anchors[j];locked++;
        slip=max(slip,hypot(X-x0,Z-z0),abs(sin(angle-d)));
      }
    }
  }
  assert(gap>1.43&&rail>.65&&locked>600000&&slip<1e-7&&bends>500,[gap,rail,locked,slip,bends].join(','));
  update(now);sample();
  draw(new w.THREE.Vector3(640,20,640));
  assert(!shade.visible&&!halo.visible&&!petals.visible&&actors.every(a=>a.lod===4));
  assert.equal(batches.length,8);
  for(const a of actors){
    draw(a.p);
    assert(shade.visible&&petals.visible&&a.lod<3);
    assert.equal(halo.count,actors.filter(q=>q.lod<4).length);
    actors.filter(q=>q.lod<4).forEach((person,i)=>{
      const m=halo.instanceMatrix.array;
      assert(abs(hypot(m[16*i],m[16*i+2])-.157*1.30*person.s)<1e-6,'head light radius');
    });
    assert.equal(batches.reduce((n,m)=>n+m.count,0),halo.count);
    for(const person of actors){
      if(person.lod===4){assert.equal(person.slot,-1);continue;}
      const mesh=person.tiers[person.lod],i=person.slot;
      assert(mesh.visible&&i>=0&&i<mesh.count);
      assert(abs(mesh.instanceMatrix.getX(i)-cos(person.a)*person.s)<.00001);
      for(const [k,q] of [['footA405',person.steps[0]],['footB405',person.steps[1]],['gait405',person.gait]]){
        const b=mesh.geometry.attributes[k];
        assert(b.isInstancedBufferAttribute);
        for(let j=0;j<4;j++)assert(abs(b.array[i*4+j]-q.getComponent(j))<1e-6);
      }
    }
  }
  const routes=w.roam.stops.filter(d=>d.walker);
  assert.equal(routes.length,11);
  w.start();
  for(const d of routes){
    const actor=d.walker==='pair'?centre:actors[d.walker==='blue'?0:1];
    w.visits402.travel(d);w.tick();w.tick();
    assert(w.roam.review.tracking&&w.roam.review.stop===d,d.key);
    assert(!w.roam.touch.query());
    if(d.walker==='pair'){
      for(const l of leaders)assert(l.lod<2);
      assert(centre.p.distanceTo(leaders[0].p)<.73);
    }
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
