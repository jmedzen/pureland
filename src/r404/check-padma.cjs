// Check every pair on all nine ponds. Sample both lanes through every bend,
// fixed stance points, the two packed figures and the layers of their skirts.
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
    assert.equal(actor.materials,leaders[i%2].materials);
    assert.equal(actor.key,i%2?'padma':'padmablue');
  }
  for(const [index,pl] of w.ponds402.entries()){
    const group=actors.filter(a=>a.w.pl===pl);
    assert.equal(group.length,index===0?16:8);
    assert.equal(group.filter(a=>a.blue).length,group.length/2);
  }
  const now=game.view404().now;
  const smooth=(x,a,b)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
  const profile=[];
  for(const actor of leaders){
    const {materials,blue}=actor,stats=[];
    assert.equal(materials.length,2);assert.equal(materials[1].defines.TINTED,1);
    assert.equal(materials[0].uniforms,materials[1].uniforms);
    const near=actor.load(0).geometry.attributes;
    for(let i=0;i<4;i++){
      const mesh=actor.load(i),g=mesh.geometry,{position:p,normal:n,limb,uv,color}=g.attributes;
      assert.equal(mesh.material,materials[i<2?0:1]);
      // The close levels share one vertex list, the far ones carry colour.
      if(i<2)assert(p===near.position&&limb===near.limb&&uv);
      else assert(!uv&&color.count===p.count&&p.count<9000);
      for(const a of [p,n,limb])assert(a.count===p.count&&a.array.every(Number.isFinite));
      assert(Array.from(g.index.array).every(k=>k<p.count));
      let low=Infinity,high=-Infinity;const feet=[0,0],side=[0,0];
      for(let k=0;k<p.count;k++){
        low=min(low,p.getY(k));high=max(high,p.getY(k));
        const L=limb.getX(k),R=limb.getY(k);
        assert((L===0||L===1)&&(R===0||R===1)&&L+R<2,'A foot must move as one rigid piece');
        if(L+R){
          assert(p.getY(k)<.1&&limb.getZ(k)===0&&limb.getW(k)===0);
          feet[R]++;side[R]+=p.getX(k);
        }else if(p.getY(k)>.84)assert(limb.getW(k)<.12,'The face and crown must stay still');
      }
      assert(low>-.002&&low<.004&&high>.99&&high<1.002,low+' '+high);
      assert(min(...feet)>(i<3?30:12)&&side[0]/feet[0]<-.045&&side[1]/feet[1]>.045,'feet '+[i,feet,side]);
      stats.push(g.index.count/3);
    }
    assert(stats.every((c,i)=>!i||c<stats[i-1]*.49));
    assert(stats[0]>50000&&stats[0]<70000&&stats[3]<4000);
    profile.push(stats.join('/'));
    // Repeat the cloth field of the shader over a full step. No point of a
    // skirt may pass another on the same line from front to back.
    for(const reach of [-.17,-.08,.08,.17])for(const x of [-.09,-.05,0,.05,.09]){
      let last=-Infinity;
      for(let z=-.2;z<=.12;z+=.002){
        const right=smooth(x,-.062,.062),lead=abs(reach),trail=-lead;
        const front=smooth(z,-.018,.062),back=smooth(-z,0,.085),inner=smooth(abs(x),.022,.105);
        let own=reach*(2*right-1);
        own+=(lead-own)*front*(1+(.30-1)*inner);own+=(trail*1.06-own)*back*(.80+(.42-.80)*inner);
        assert(z+own>last,'Folded cloth '+[reach,x,z]);last=z+own;
      }
    }
    for(const line of ['front*mix(1.,.30,inner)','trail*1.06,back*mix(.80,.42,inner)','smoothstep(-.062,.062,p.x)','smoothstep(-.018,.062,p.z)','smoothstep(.0,.085,-p.z)','smoothstep(.022,.105,abs(p.x))'])
      assert(materials[0].vertexShader.includes(line),'Update the cloth check: '+line);
    assert(blue===(actor===leaders[0]));
  }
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
    assert(shade.visible&&petals.visible&&a.lod<2);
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
