// Measure the mounted sculpture and stairs. Glow planes, shadows, and the
// culled copies of the houses must not set the edge of a walking aisle.
'use strict';
const assert=require('node:assert/strict');
module.exports=function checkSanctuary(a){
  const {THREE:T,sanctuarySite404:site,lecture404:hall,plinths404:plinths,
    houses404:houses,walk404:walk,realm402,keys,holy}=a;
  const near=(x,y,e=.001)=>assert(Math.abs(x-y)<e,x+' != '+y);
  const {onRoad,avenues404:{front,axis,half,branch}}=a.window.__roads;
  const {scale,x,z,side,hallX}=site;
  near(scale,2);near(x,0);near(z,-212);near(side,94);
  near(a.THRONE.x,x);near(a.THRONE.z,z);
  near(hall.site[0],hallX);near(hall.site[1],z);
  near(front,-144);near(axis,144);near(half,4.8);near(branch,3.2);
  assert.equal(holy.length,3);assert.equal(plinths.stands.length,3);

  const mat=new T.Matrix4(),box=new T.Box3(),tmp=new T.Box3();
  function bounds(mesh){
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
    return mesh.geometry.boundingBox;
  }
  function instance(mesh,index){
    mesh.updateWorldMatrix(true,false);
    mesh.getMatrixAt(index,mat);
    return tmp.copy(bounds(mesh)).applyMatrix4(mat.premultiply(mesh.matrixWorld));
  }
  // An axis-aligned box around each rotated petal overestimates the red
  // plinth. Project the actual vertices on the axis leading to the stairs.
  function radius(root,s){
    root.updateWorldMatrix(true,true);
    let r=0;
    root.traverse(m=>{
      if(!m.isMesh||m.material.blending===T.AdditiveBlending)return;
      const v=m.geometry.attributes.position.array;
      for(let i=0;i<(m.isInstancedMesh?m.count:1);i++){
        if(m.isInstancedMesh){m.getMatrixAt(i,mat);mat.premultiply(m.matrixWorld);}
        else mat.copy(m.matrixWorld);
        const e=mat.elements,dx=s*(e[12]-root.position.x);
        for(let j=0;j<v.length;j+=3)r=Math.max(r,dx+s*(e[0]*v[j]+e[4]*v[j+1]+e[8]*v[j+2]));
      }
    });
    return r;
  }
  const forest=[];
  for(const g of a.sanctuary403.orchard.groups){
    const crown=bounds(g.group[0]);
    for(const [x,y,z,s,yaw] of g.places){
      if(z>-117||Math.abs(x)>235)continue;
      mat.makeRotationY(yaw).scale(new T.Vector3(s,s,s)).setPosition(x,y,z);
      forest.push(crown.clone().applyMatrix4(mat));
    }
  }
  assert(forest.length>30);
  const gap=(b,c)=>Math.hypot(...['x','y','z'].map(k=>Math.max(0,b.min[k]-c.max[k],c.min[k]-b.max[k])));
  let stairGap=Infinity,crownGap=Infinity;
  for(const [i,sign] of [0,1,-1].entries()){
    const h=holy[i],stand=plinths.stands[i],X=side*sign,H=i?35:60;
    near(h.x,X);near(h.z,z);near(h.H,H);near(h.y,i?2*a.SIDE_SEAT_Y-1.8:33.16);
    near(h.grp.position.x,X);near(h.grp.position.y,h.y);near(h.grp.position.z,z);
    near(stand.position.x,X);near(stand.position.z,z);
    for(const k of ['x','y','z']){
      near(h.grp.scale[k],H);near(stand.scale[k],i?2*7.2/11:2);
    }
    const rim=radius(stand,sign||1);
    near(rim,i?25.344:38.72,.006);
    if(!i)continue;
    const base=instance(hall.core.base,i-1);
    const space=(sign>0?base.min.x:-base.max.x)-side-rim;
    near(space,48.272,.006);stairGap=Math.min(stairGap,space);
    box.copy(base).union(instance(hall.core.roof,i-1));
    const treeGap=Math.min(...forest.map(t=>gap(t,box)));
    assert(treeGap>1.32,'hall eaves touch a crown');crownGap=Math.min(crownGap,treeGap);

    // These are the two relocated masters beside the back approaches.
    // Use the full instance table, even if the current camera faces away.
    const house=houses.sites.find(p=>p.x===sign*177&&p.z===z-70);
    assert(house);box.makeEmpty();
    for(const {m,houses:list,matrices,n,far} of houses.batches){
      const j=list.indexOf(house);
      if(far||j<0||m.material.blending===T.AdditiveBlending)continue;
      m.updateWorldMatrix(true,false);
      for(let k=j*n;k<(j+1)*n;k++){
        mat.fromArray(matrices,16*k).premultiply(m.matrixWorld);
        box.union(tmp.copy(bounds(m)).applyMatrix4(mat));
      }
    }
    assert(!box.isEmpty());
    assert(Math.min(...forest.map(t=>gap(t,box)))>3,'rear residence touches a crown');
  }

  for(let x=-288;x<=288;x+=.5){
    assert(onRoad(x,front-half+.01)&&onRoad(x,front+half-.01));
    for(const z of [-152,-212,-282,-352,-410])assert.equal(onRoad(x,z),Math.abs(Math.abs(x)-axis)<branch);
  }
  for(const s of [-1,1])for(const u of [-1,1]){
    assert(onRoad(s*axis+u*(branch-.01),z)&&!onRoad(s*axis+u*(branch+.01),z));
  }
  // Move a local walker through the actual collision solver. Restore input
  // so the next test can use its own camera, keys, and ground height.
  function cross(x,z,X,Z){
    const p={x,z,feet:realm402.floor(x,z),yaw:Math.atan2(x-X,z-Z),flying:false};
    const steps=[p.feet],limit=30+Math.ceil(Math.hypot(x-X,z-Z)/.12);
    walk.stop();
    for(let i=0;i<limit;i++){
      if(Math.hypot(X-p.x,Z-p.z)<.13)return steps;
      walk.move(1/30,p);
      const y=houses.floor(p.x,p.z,p.feet)??realm402.floor(p.x,p.z);
      if(Math.abs(y-steps.at(-1))>.01)steps.push(y);
      p.feet+=(y-p.feet)*(1-Math.exp(-14/30));
    }
    assert.fail('blocked passage at '+p.x+','+p.z);
  }
  const old=[...keys];keys.clear();keys.add('KeyW');
  try{
    cross(-282,front,282,front);
    for(const s of [-1,1]){
      cross(s*axis,front,s*axis,-410);
      const steps=cross(s*120.3,z,s*179,z);
      assert.equal(steps.length,6);
      for(const [i,h] of steps.entries())near(h,.23*i);
      cross(s*179,z,s*120.3,z);
    }
  }finally{walk.stop();keys.clear();for(const key of old)keys.add(key);}
  console.log(a.LOW?'touch':'desktop','sanctuary',stairGap.toFixed(3),'m to riser,',
    crownGap.toFixed(2),'m to nearest crown, avenue and both branches clear');
};
if(require.main===module)(async()=>{
  for(const low of [false,true])module.exports(await require('./simulation.cjs')(low));
})().catch(e=>{console.error(e);process.exitCode=1;});
