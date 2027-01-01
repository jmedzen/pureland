// Run the installed game. The visibility code temporarily compacts
// instanceMatrix; validate the compacted and restored lists separately.
'use strict';
const assert=require('node:assert/strict');
const run=require('./simulation.cjs');
const close=(a,b)=>assert(Math.abs(a-b)<.00001,a+' ≠ '+b);
function topology(T,m){
  const {geometry:g}=m,{position,normal,aCut,uv}=g.attributes;
  const indices=g.index.array;
  assert([normal,aCut,uv].every(a=>a.count===position.count));
  for(const a of [position,normal,aCut,uv])assert(a.array.every(Number.isFinite));
  const A=new T.Vector3(),B=A.clone(),C=A.clone();
  for(let i=0;i<normal.count;i++)close(A.fromBufferAttribute(normal,i).length(),1);
  for(let i=0;i<indices.length;i+=3){
    const p=indices[i],q=indices[i+1],r=indices[i+2];
    assert(p<position.count&&q<position.count&&r<position.count);
    A.fromBufferAttribute(position,p);
    B.fromBufferAttribute(position,q).sub(A);C.fromBufferAttribute(position,r).sub(A);
    assert(B.cross(C).lengthSq()>1.e-15,'Degenerate face '+i/3+' in '+m.name);
    assert(aCut.getX(p)===aCut.getX(q)&&aCut.getX(p)===aCut.getX(r));
  }
  if(!m.material.transparent){
    close(g.boundingBox.max.y,.85);close(g.boundingBox.min.y,-79.15);
    assert(g.boundingBox.max.x<3.03&&g.boundingBox.max.z<3.03);
  }else{
    assert(!m.material.depthWrite&&m.material.side===T.DoubleSide);
    assert(aCut.array.every((v,i)=>i%4!==0||v===5));
  }
  return indices.length/3;
}
// Recover the actual cuts from the render buffers. A total count alone
// could pass with a missing face, an empty lower span or overlapping stones.
function panels(T,g,levels,order,tier){
  const {position:p,aCut:cut}=g.attributes;
  // Even the middle distance retains seven raised crowns per window.
  const slots=[0,1,2,3,4,5,6];
  const frames=Array.from({length:8*(levels.length-1)},()=>new Map());
  const sides=Array.from({length:8},(_,i)=>new T.Vector3(Math.sin(i*Math.PI/4),0,Math.cos(i*Math.PI/4)));
  for(let i=0;i<p.count;i++){
    const face=cut.getZ(i),level=cut.getW(i),y=p.getY(i),kind=cut.getX(i);
    if(level>=levels.length-1||y> -3.5)continue;
    const high=levels[level]-.419,low=levels[level+1]+.314;
    const frame=frames[level*8+face];
    if(tier===3){
      if(kind===4)frame.set(y<(high+low)/2?'low':'high',y);
      continue;
    }
    if(kind!==2||y>high||y<low)continue;
    const pitch=(high-low)/7,row=Math.floor((high-y)/pitch);
    assert.equal(row,cut.getY(i),'Incorrect colour sequence on '+face+'/'+level);
    const tint=order[(row+face+2*level)%7],normal=sides[face];
    const r=p.getX(i)*normal.x+p.getZ(i)*normal.z;
    const width=Math.abs(p.getX(i)*normal.z-p.getZ(i)*normal.x);
    if(!frame.has(row))frame.set(row,{tint,normal,min:Infinity,max:-Infinity,lo:Infinity,hi:-Infinity,width:0});
    const stone=frame.get(row);
    stone.min=Math.min(stone.min,r);stone.max=Math.max(stone.max,r);
    stone.lo=Math.min(stone.lo,y);stone.hi=Math.max(stone.hi,y);
    stone.width=Math.max(stone.width,width);
  }
  const upper=[];
  for(const [index,frame] of frames.entries()){
    const level=index>>3,high=levels[level]-.419,low=levels[level+1]+.314;
    if(tier===3){
      // The last tier carries the seven filtered stones on each octagonal
      // window. Its exact top and bottom must match the near geometry.
      close(frame.get('low'),low);close(frame.get('high'),high);continue;
    }
    assert.deepEqual([...frame.keys()].sort(),slots);
    assert.equal(new Set([...frame.values()].map(s=>s.tint)).size,slots.length);
    let above=high;
    for(const row of slots){
      const s=frame.get(row),height=(s.hi+s.lo)/2;
      close(height,high-(high-low)*(row+.5)/7);
      assert(s.hi<above&&s.lo>low&&s.width>.11&&s.width<.35);
      assert(s.max-s.min>.19,'No pavilion or raised crown');
      if(row!==3)assert(s.width<frame.get(3).width);
      above=s.lo;
      if(!tier&&!level){
        const depth=(s.max-s.min)/1.88;
        upper.push([s.normal.clone().multiplyScalar(s.max-depth).setY(height),s.normal,depth]);
      }
    }
  }
  return upper;
}
function positions(m){
  const xyz=[];
  for(let j=0;j<m.count;j++){
    const p=j*16+12,x=m.instanceMatrix.array[p],y=m.instanceMatrix.array[p+1],z=m.instanceMatrix.array[p+2];
    assert(Number.isInteger(x/14)&&Number.isInteger(z/14));close(y,-2.6);
    xyz.push([x,y,z]);
  }
  return xyz;
}
// Recover the centres of the small cuts from the actual triangle fans.
// A petal at the top or foot of the lotus must light the same centre as
// the nearer gold grains, even when another stone is close behind it.
function mountedCuts(a,geometry){
  const {THREE:T,camera:cam,roam}=a;
  const {position:p,aCut:cut,uv}=geometry.attributes;
  cam.aspect=1.6;
  for(const [key,depth,beads] of [['shaftArch',1.642,32],['shaftJewel',7.282,36]]){
    const faces=Array.from({length:8},()=>new Map());
    for(let i=0;i<p.count;i++){
      if(cut.getX(i)!==8||uv.getX(i)!==0||uv.getY(i)!==0||Math.abs(p.getY(i)+depth)>1.1)continue;
      const face=faces[cut.getZ(i)],v=new T.Vector3().fromBufferAttribute(p,i),id=v.toArray().join(',');
      if(!face.has(id))face.set(id,{v,facets:0});
      face.get(id).facets++;
    }
    for(const face of faces){
      const ring=[...face.values()].filter(s=>s.facets===8);
      assert.equal(ring.length,beads,key+' incomplete setting');
      for(const [j,s] of ring.entries())for(let i=0;i<j;i++)
        assert(s.v.distanceTo(ring[i].v)>.025,key+' overlapping accents');
    }
    const stop=roam.stops.find(s=>s.key===key);
    cam.fov=2*Math.atan(stop.shaftFrame.height*Math.tan(32*Math.PI/180))*180/Math.PI;
    cam.position.set(stop.x,1.6,stop.z);
    cam.rotation.set(stop.pitch,stop.yaw,0,'YXZ');
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    const centre=new T.Vector3(-14,-2.6,-84);
    for(const {v} of faces[2].values()){
      const ndc=v.clone().add(centre).project(cam);
      assert(Math.abs(ndc.x)<1&&Math.abs(ndc.y)<1,key+' cropped setting');
      const match=roam.touch.query(ndc.x,ndc.y)?.shaft;
      assert(match&&match.centre.equals(centre),key+' missed mount');
      close(match.stone.p.y,-depth);close(match.stone.p.z,0);
      assert(match.stone.p.x>1,key+' selected the far face');
    }
  }
}
// Use a full mesh raycast here as an independent reference for the inexpensive
// game picker. The rim stones and two courses of cabochons project beyond
// the continuous octagonal envelope, especially when seen obliquely.
function checkSettings(a,body,levels,upper){
  const {THREE:T,camera:cam,roam}=a;
  const model=new T.Mesh(body.geometry,body.material),cast=new T.Raycaster();
  const direction=theta=>new T.Vector3(Math.sin(theta),0,Math.cos(theta));
  const up=new T.Vector3(0,1,0),counts=[];
  cam.aspect=1.6;cam.fov=68;cam.updateProjectionMatrix();
  for(const [key,x,z] of [['shaftCrown',42,-14],['goldShaft',-14,-84]]){
    const stop=roam.stops.find(d=>d.key===key);
    cam.position.set(stop.x,1.6+(stop.y||0),stop.z);
    cam.rotation.set(stop.pitch,stop.yaw,0,'YXZ');cam.updateMatrixWorld(true);
    model.position.set(x,-2.6,z);model.updateMatrixWorld(true);
    let seen=0,nearHits=0;
    function sample(p,normal,depth,collar=false){
      const facet=p.clone().addScaledVector(normal,depth).add(model.position);
      const point=facet.clone().project(cam);
      if(Math.abs(point.x)>.99||Math.abs(point.y)>.99)return;
      cast.setFromCamera(point,cam);
      if(cast.ray.direction.dot(normal)>-.02)return;
      const first=cast.intersectObject(model,false)[0];
      if(!first||first.point.distanceTo(facet)>.0003)return;
      const picked=roam.touch.query(point.x,point.y)?.shaft;
      const message=key+' missed setting '+p.toArray().join(', ');
      assert(picked&&picked.centre.equals(model.position),message);
      assert(picked.stone.p.distanceTo(p)<1e-5,message);
      close(picked.t,first.distance);
      // Tiny collar jewels remain selectable after a four-pixel shift in
      // the refracted image (1120 by 700). Test all eight directions.
      if(collar)for(let i=0;i<8;i++){
        const angle=i*Math.PI/4;
        const offset=roam.touch.query(point.x+8*Math.cos(angle)/1120,point.y+8*Math.sin(angle)/700);
        if(offset?.shaft?.stone===picked.stone)nearHits++;
      }
      seen++;
    }
    sample(new T.Vector3(0,.237,0),up,.613);
    for(let i=0;i<8;i++){
      const face=i*Math.PI/4,corner=face+Math.PI/8;
      const side=direction(face),edge=direction(corner);
      const at=(axis,r,h)=>axis.clone().multiplyScalar(r).setY(h);
      sample(at(side,1.626,.048),up,.169);
      sample(at(edge,2.189,.036),up,.155);
      sample(at(edge,2.782,.066),up,.136);
      if(key==='goldShaft')for(let j=0;j<2;j++){
        const s=1+.012*j;
        sample(at(side,1.776*s,levels[j]-.081),side,.134,true);
        sample(at(edge,1.79*s,levels[j]+.161),edge,.117,true);
      }
    }
    assert(seen>=(key==='shaftCrown'?25:35),key+' framing lost visible jewels');
    if(key==='goldShaft')assert(nearHits>=(seen-25)*7,'Too many small collar stones missed '+nearHits);
    counts.push(seen);
    if(key==='goldShaft'){
      const before=seen;
      for(const args of upper)sample(...args);
      assert(seen-before>=10,'Too few gems face the viewer in the first course');
      counts.push(seen-before);
    }
  }
  console.log('Visible crown, collar and panel centres matched full raycasts',counts);
}
function check(a){
  const {THREE:T,camera,visibility,window:w,LOW:low}=a;
  const {body,outer,tiers,place,palette,n,levels,depth,succession}=w.__pillars;
  assert.equal(tiers[0][0],body);assert.equal(tiers[3][0],outer);
  assert.equal(w.__ground,a.MIRROR.ground);assert.equal(palette.length,7);
  assert.equal(n,low?253:709);assert.equal(depth,80);
  close(w.__bed.position.y,-81.37);
  const pieces=tiers.map(set=>set.reduce((s,m)=>s+topology(T,m),0));
  assert(pieces[0]<100000&&pieces[1]<24000&&pieces[2]<3300&&pieces[3]<600);
  assert(pieces.every((t,i)=>!i||t<pieces[i-1]));
  const hero=body.geometry;
  assert(hero.userData.stones>=8*7*7+8*7*2+41);
  // Keep both rows of eight interstitial jewels at the middle distance.
  const mid=tiers[2][0].geometry,{position:cap,aCut:tag}=mid.attributes;
  for(const [height,radius] of [[.191,2.189],[.202,2.782]]){
    const sides=new Set();
    for(let i=0;i<cap.count;i++){
      if(tag.getX(i)!==2||Math.abs(cap.getY(i)-height)>.0001)continue;
      if(Math.abs(Math.hypot(cap.getX(i),cap.getZ(i))-radius)<.0001)sides.add(tag.getZ(i));
    }
    assert.equal(sides.size,8,'Missing jewels on the crown at '+radius);
  }
  assert(mid.userData.stones>=8*7*7+41);
  assert.deepEqual([...succession].sort(),[0,1,2,3,4,5,6]);
  const flux=w.__ground.material.uniforms.uShaftFlux404;
  assert.equal(flux.value.x,1);
  for(const m of [...tiers.flat(),w.__bed])assert.equal(m.material.uniforms.uShaftFlux404,flux);
  const [upper]=tiers.map(([mesh],tier)=>panels(T,mesh.geometry,levels,succession,tier));
  const cuts=hero.attributes.aCut,point=hero.attributes.position;
  const gems=Array.from({length:8},()=>new Set());
  for(let i=0;i<point.count;i++){
    const x=point.getX(i),y=point.getY(i),z=point.getZ(i);
    if(y<-3)assert(Math.hypot(x,z)>1.19,'Obstruction in the central opening');
    if(cuts.getX(i)===2){
      const face=cuts.getZ(i),level=cuts.getW(i);
      assert(Number.isInteger(face)&&face>=0&&face<8);
      gems[face].add(level);
    }
  }
  assert(gems.every(set=>set.size===levels.length));
  const aspect=camera.aspect;
  mountedCuts(a,hero);
  checkSettings(a,body,levels,upper);
  camera.aspect=aspect;
  const frustum=new T.Frustum(),mat=new T.Matrix4(),off=new T.Vector3(),box=new T.Box3();
  const visible=[];
  for(const [x,y,z,yaw,pitch,fov] of [
    [42.32,2.57,-14.78,2.756,-1.417,68],[20.1198,1.6,-80.7608,-1.180796,-.914,68],
    [-13.8,1.6,39.55,.066,-.747,68],[-21,1.6,-91,Math.PI/4,-1.46,64],[6.999,1.6,-6.999,1.01,-.84,68],
    [7.001,1.6,-7.001,1.01,-.84,68],[62,104,-29,0,-1.561,68],[1,1.6,-8,.81,-.611,21]
  ]){
    camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,0,'YXZ');camera.fov=fov;
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);place();
    const cells=new Map();
    for(const [m,sheet] of tiers){
      const coords=positions(m);
      coords.forEach((row,j)=>{
        const key=row.join(','),weight=m.instanceColor.getX(j);
        assert(weight!==0&&Math.abs(weight)<=1);
        cells.set(key,(cells.get(key)||0)+(weight<0?1+weight:weight));
      });
      if(sheet){
        assert.deepEqual(coords,positions(sheet));
        assert.deepEqual(m.instanceColor.array,sheet.instanceColor.array);
      }
    }
    assert.equal(cells.size,n);
    for(const coverage of cells.values())close(coverage,1);
    frustum.setFromProjectionMatrix(mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const all=new Map(tiers.flat().map(m=>[m,positions(m)]));
    let count=0;
    try{
      visibility.begin('below',camera);
      for(const [m,full] of all){
        const drawn=new Set(m.visible?positions(m).map(r=>r.join(',')):[]);
        for(const row of full){
          box.copy(m.geometry.boundingBox).translate(off.fromArray(row));
          if(frustum.intersectsBox(box))assert(drawn.has(row.join(',')),'A visible column was culled');
        }
        count+=drawn.size*m.geometry.index.count/3;
      }
    }finally{visibility.end();}
    for(const [m,full] of all)assert.deepEqual(positions(m),full);
    assert(count>0);visible.push(count);
  }
  console.log(low?'Compact':'Desktop',n,'shafts,',hero.userData.stones,'cut stones per master,',
    'triangles per level',pieces,'submitted across',visible.length,'views',visible);
}
module.exports=function checkGoldShaft(a){
  const {camera,window:w}=a,old=camera.clone();
  try{check(a);}
  finally{
    camera.copy(old);camera.updateMatrixWorld(true);
    w.__pillars.place();
  }
};
if(require.main===module){
  (async()=>{for(const low of [false,true])module.exports(await run(low));})()
    .catch(e=>{console.error(e);process.exitCode=1;});
}
