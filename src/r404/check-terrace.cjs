// Confirm that the model, landings, view heights and collision solver agree.
// This is also run in compact mode. No rendered image or GPU is required.
'use strict';
const assert=require('node:assert/strict');
module.exports=world=>{
  const {THREE:T,houses404:h,visits402,roam,player,keys,tick,gates404:g}=world;
  const near=(a,b,err=.002)=>assert(Math.abs(a-b)<err,a+' != '+b);
  const material=new T.MeshBasicMaterial({side:T.DoubleSide});
  const samples=h.plans.map(plan=>plan.batches.filter(b=>b.receiver).map(b=>{
    assert(b.geo.attributes.position.array.every(Number.isFinite));
    assert.equal(b.places.length,1);
    return new T.Mesh(b.geo,material);
  }));
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,2);
  let points=0,walks=0;
  world.start();
  for(const site of h.sites){
    const plan=h.plans[site.kind],d=plan.terrace;
    assert.equal(d.count,4);
    near(site.y,.656*site.s);
    const installed=h.batches.find(b=>b.houses.includes(site)&&b.m.name.endsWith('透光琉璃臺面'));
    const placement=installed.where[installed.houses.indexOf(site)];
    for(const [j,v] of [site.x,site.y,site.z,site.s,site.a].entries())near(placement[j],v);
    const edge=(a,j)=>{
      let r=0,b=20;
      for(let i=0;i<26;i++){
        const test=(r+b)*.5;
        if(d.inside(test*Math.sin(a),test*Math.cos(a),d.run*j))r=test;else b=test;
      }
      return r;
    };
    function check(u,v,y){
      const [x,z]=site.point(u,v);
      ray.ray.origin.set(u,.1,v);
      const hit=ray.intersectObjects(samples[site.kind],false)[0];
      assert(hit,'Missing tread in '+site.name);
      near(hit.point.y,y);
      near(h.floor(x,z,site.y),site.y+y*site.s);
      points++;
    }
    for(let n=0;n<16;n++){
      // Sample triangle interiors, avoiding a ray exactly on a radial seam.
      const a=(n+.0153)*Math.PI/8;
      for(let j=0;j<d.count;j++){
        const r=edge(a,j),m=j?(r+edge(a,j-1))*.5:r-.193;
        check(m*Math.sin(a),m*Math.cos(a),-j*d.rise);
      }
      if(d.well)for(let j=0;j<3;j++){
        const m=d.inner-d.innerRun*(j+.5);
        check(m*Math.sin(a),m*Math.cos(a),-(j+1)*d.rise);
      }
    }
    // Check both the posts and the spanned rails of the seven enclosures.
    function clear(x,z){
      if(Math.abs(site.x-x)>22||Math.abs(site.z-z)>22)return;
      const [u,v]=site.local(x,z);
      assert(!d.inside(u,v,3*d.run+.27/site.s),'Rail through '+site.name);
    }
    for(const [x,,z] of g.posts)clear(x,z);
    for(const [x,,z,s,a] of g.panels)for(let j=-4;j<=4;j++)
      clear(x+Math.cos(a)*s*j*.3125,z-Math.sin(a)*s*j*.3125);
    if(d.well){
      const sheet=h.pools.find(q=>q[0]===site.x&&q[1]===site.z);
      assert(sheet);near(sheet[2],d.well*site.s);
      const flowers=world.lilies404.sites.filter(f=>Math.hypot(f.x-site.x,f.z-site.z)<sheet[2]);
      assert.equal(flowers.length,4);
      for(const flower of flowers)near(flower.at[1],sheet[3].position.y);
    }
    const threshold=edge(0,d.count-1),[x,z]=site.point(0,threshold+1.19);
    visits402.travel({x,z,yaw:site.a,pitch:0,name:site.name,desc:'試階',sel:'palace404'});
    for(const key of ['KeyW','KeyS']){
      const up=key==='KeyW';
      keys.add(key);const levels=new Set();
      for(let i=0;i<40;i++){
        tick();
        const v=site.local(player.x,player.z)[1];
        const floor=h.floor(player.x,player.z,player.feet)||0;
        levels.add(Math.round(floor/(site.s*d.rise)));
        if(up?v<edge(0,0)-.68:v>threshold+.79)break;
      }
      keys.clear();for(let i=0;i<9;i++)tick();
      assert.equal(levels.size,5,site.name+' '+key);
      near(player.feet,up?site.y:0,.012);
      assert(player.onGround&&!player.flying);
      walks++;
    }
  }
  for(const key of ['oculus','pearl','alcove','upper','harp','vault']){
    const stop=roam.stops.find(d=>d.key===key);
    assert(stop.floor>0,key);
    near(stop.floor,h.floor(stop.x,stop.z,stop.floor));
    visits402.travel(stop);tick();tick();
    near(player.feet,stop.floor);assert(!player.flying);
    if(key==='harp')assert.equal(roam.touch.query(0,0)?.type,'harp');
    if(key==='pearl')assert.equal(roam.touch.query(0,0)?.type,'chime');
  }
  material.dispose();
  console.log('Residence terraces:',points,'ray checks,',walks,'entrances and exits,',h.pools.length,'wells');
};
