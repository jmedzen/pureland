// Exercise the installed jewelwork, its actual mount and both viewing stops.
'use strict';
const assert=require('node:assert/strict');
module.exports=function checkBanners(a){
  const {THREE:T,canopyMount404:mount,blossomBanners404:b,daylight403:day}=a;
  const {canG,canIn,CT,CAN_S,TX,TZ,ptop,CAN_LIFT}=mount;
  const {stones,threads,clasps,head,hem,width}=b.plan;
  const close=(x,y,t=2e-5)=>assert(Math.abs(x-y)<t,x+' != '+y);
  const at=(x,y,z)=>new T.Vector3(x,y,z);
  assert.equal(b.at.length,6);assert.equal(b.batches.length,3);
  assert.equal(clasps.length,4);
  assert(clasps[0].h<head&&clasps.at(-1).h+clasps.at(-1).y<hem);
  assert(width(3.86)-width(6.42)>.32,'The edge should narrow between the floral settings');
  const pearls=stones.filter(s=>s.k===6),gems=stones.filter(s=>s.k===2);
  assert(pearls.length>=1500&&gems.length>=640&&threads.length>=450);
  assert(new Set(gems.map(s=>s.c)).size>=7);
  assert(stones.every(s=>[0,2,6].includes(s.k)&&s.r>0&&s.y>0&&s.d>0));
  for(const [k,c] of clasps.entries()){
    if(k)assert(c.h-c.y>clasps[k-1].h+clasps[k-1].y);
    assert(gems.some(g=>!g.x&&g.h===c.h&&g.r===c.r&&g.cut===3&&g.detail===2));
  }
  assert(gems.filter(g=>g.h>hem&&g.cut===2).length>=11);
  // Metallic claws and end caps intentionally contact their stone. The
  // pearls and coloured stones must remain separate even at the joins.
  const sorted=stones.filter(s=>s.k).sort((p,q)=>p.h-p.y-q.h+q.y);
  for(const [i,p] of sorted.entries()){
    for(let j=i+1;j<sorted.length;j++){
      const q=sorted[j];if(q.h-q.y>=p.h+p.y)break;
      const d2=((p.x-q.x)/(p.r+q.r))**2+((p.h-q.h)/(p.y+q.y))**2+((p.z-q.z)/(p.d+q.d))**2;
      assert(d2>=.99999,'overlapping stones at '+[p.x,p.h,q.x,q.h]);
    }
  }
  const m=new T.Matrix4(),v=new T.Vector3();
  canIn.updateWorldMatrix(true,false);
  for(const [i,[x,y,z,s,yaw]] of b.at.entries()){
    const [X,Y,Z,S,A]=b.at[5-i];
    close(x+X,2*TX);close(y,Y);close(z,Z);close(s,S);close(yaw+A,2*Math.PI);
    close(y,ptop+CAN_LIFT);close(s,CAN_S);
    const r=CT[0].r+1.4,theta=(i+1.5)*Math.PI/4;
    close(x,TX+r*s*Math.sin(theta));close(z,TZ+r*s*Math.cos(theta));
    close(yaw,theta+(i===0?-.712:i===5?.712:0));
    close(Math.hypot(x-TX,z-TZ),s*r);
    assert(Math.abs(x-TX)>7*s);
    for(const {matrices} of b.batches){
      m.fromArray(matrices,16*i).premultiply(canIn.matrixWorld);
      v.setFromMatrixPosition(m);
      // The instance translation is stored in float32 before the root scale.
      const tol=2e-5*mount.siteScale;
      close(v.x,x,tol);close(v.y,canG.position.y,tol);close(v.z,z,tol);
      v.setFromMatrixColumn(m,2);close(v.x,Math.sin(yaw)*s);close(v.z,Math.cos(yaw)*s);
    }
  }
  const veil=b.veil.mesh;
  assert(veil.isInstancedMesh&&veil.material.transparent&&!veil.material.depthWrite);
  assert.equal(veil.parent,canIn);
  for(const param of ['uBannerTime','uBannerWind','uBannerCall'])
    assert.equal(veil.material.uniforms[param],b.uniforms[param]);
  assert.equal(new Set(b.veil.palette.map(c=>c.getHexString())).size,6);
  const fabric=veil.geometry.attributes;
  for(const attr of Object.values(fabric))assert(attr.array.every(Number.isFinite));
  const ends=Array(5).fill(0);
  for(let i=0;i<fabric.flex.count;i++){
    const k=fabric.flex.getX(i);
    ends[k]=Math.max(ends[k],-fabric.position.getY(i));
  }
  assert(Math.min(ends[1],ends[3])>ends[0]+1);
  assert(Math.min(ends[2],ends[4])>ends[1]+2);
  assert(Math.max(...ends)<23.5);

  assert.deepEqual(Array.from(new Set(fabric.flex.array)).sort(),[0,1,2,3,4]);
  // The twist around vertical preserves distance from the pivot axis.
  // Bound the two lean angles and the independent travel of the ribbons.
  // Include the rest-centre offset of every bead for its rigid rotation.
  for(const mesh of [veil,...b.batches.map(m=>m.mesh)]){
    const {position:p,uv,flex,beadOffset:o}=mesh.geometry.attributes;
    const wind=1.02;
    for(let j=0;j<p.count;j++){
      const h=-p.getY(j),u=Math.min(1,Math.max(0,(h+(o?.getY(j)||0))/23));
      const w=mesh===veil&&flex.getX(j)>.5?.212+.788*uv.getY(j)**2:0;
      const x=Math.abs(p.getX(j))+wind*w*.359,z=Math.abs(p.getZ(j))+(o?0:wind*(.092+.353*w));
      const a=(1.133*Math.pow(u,.315)+.58)*wind/23,c=.913*wind/23;
      const r=Math.hypot(x,z)*(1+a*c)+Math.hypot(a,c)*Math.abs(h);
      assert(r<b.sweepRadius,'Unbounded banner swing '+r);
    }
  }
  const tris=[];let bytes=0;
  for(const {level,mesh} of b.batches){
    const g=mesh.geometry,attrs=g.attributes;
    assert.equal(mesh.parent,canIn);assert(mesh.layers.isEnabled(1));
    assert.equal(mesh.material.uniforms.uThrough404,day.uniforms.uThrough404);
    assert.equal(mesh.material.defines.BANNER_LEVEL,level);
    assert(attrs.beadOffset.normalized&&attrs.beadRadii.normalized&&attrs.finish);
    assert(attrs.beadLight.normalized);
    if(level<2)assert(attrs.beadLight.array.some(l=>l<160));
    for(const attr of Object.values(attrs)){
      assert.equal(attr.count,attrs.position.count);
      assert(attr.array.every(Number.isFinite));
      bytes+=attr.array.byteLength;
    }
    bytes+=g.index.array.byteLength;
    assert(g.index.array.every(i=>i<attrs.position.count));
    // Shared pearl poles must produce neither collapsed triangles nor
    // inward-facing cuts. Validate both desktop and compact tessellations.
    const ids=g.index.array,p=attrs.position.array,n=attrs.normal.array;
    for(let j=0;j<ids.length;j+=3){
      const s=3*ids[j],t=3*ids[j+1],u=3*ids[j+2];
      const x=p[t]-p[s],y=p[t+1]-p[s+1],z=p[t+2]-p[s+2];
      const X=p[u]-p[s],Y=p[u+1]-p[s+1],Z=p[u+2]-p[s+2];
      const dot=(y*Z-z*Y)*n[s]+(z*X-x*Z)*n[s+1]+(x*Y-y*X)*n[s+2];
      assert(dot>0);
    }
    g.computeBoundingBox();
    const extent=g.boundingBox.getSize(v);
    assert(extent.x>4.1&&extent.y>22&&extent.z>2);
    tris.push(g.index.count/3);
  }
  assert(tris[0]>2*tris[1]&&tris[1]>3*tris[2]&&tris[2]<24000);
  assert(bytes<(a.LOW?16:23)*1e6);
  // Real frustum tests, including a camera behind the sanctuary. Each
  // instance must occur exactly once, even as the visible set shrinks.
  const camera=new T.PerspectiveCamera(64,1.5,.1,800);
  function verify(){
    const used=new Set();
    for(const {mesh,matrices,ids,level} of b.batches){
      assert.equal(mesh.visible,mesh.count>0);
      for(let j=0;j<mesh.count;j++){
        const id=ids[j];assert(!used.has(id));used.add(id);
        assert.equal(b.levels[id],level);
        for(let k=0;k<16;k++)close(mesh.instanceMatrix.array[16*j+k],matrices[16*id+k]);
      }
    }
    assert.equal(used.size,b.levels.filter(n=>n<3).length);
    assert.equal(veil.count,used.size);assert.equal(veil.visible,used.size>0);
    return used.size;
  }
  const move=(p,q,t=10)=>{
    camera.position.copy(p);camera.lookAt(q);camera.updateMatrixWorld();
    b.update(t,camera);return verify();
  };
  for(const [i,[x,y,z,s,yaw]] of b.at.entries()){
    const q=at(x,y-9*s,z);
    for(const [dist,tier] of [[3,0],[23,1],[117,2]]){
      const d=dist*mount.siteScale;
      const p=at(x+d*Math.sin(yaw),q.y,z+d*Math.cos(yaw));
      assert(move(p,q)>0);assert.equal(b.levels[i],tier);
    }
  }
  const focus=at(TX,canG.position.y-21,TZ);
  assert.equal(move(at(TX,42,TZ+432*mount.siteScale),focus),0);
  assert.equal(move(at(TX,42,TZ+72*mount.siteScale),at(TX,42,TZ+93*mount.siteScale)),0);
  b.bless(111);move(at(TX,42,TZ+113),focus,112.13);
  close(b.uniforms.uBannerCall.value,1.13);
  a.start();
  for(const key of ['flowerBanners','flowerWeave','streamers']){
    const stop=a.roam.stops.find(s=>s.key===key);assert(stop,key);
    a.visits402.travel(stop);a.tick();assert(verify()>0);
    const side=key==='streamers'?5:0;
    assert(b.levels[side]<(a.LOW&&key==='streamers'?3:2),key);
    if(key==='flowerWeave')assert.equal(b.levels[0],0);
  }
  console.log(a.LOW?'touch':'desktop',b.at.length,'hangings,',pearls.length,
    'pearls and',gems.length,'jewels each, triangles per hanging',tris.join('/'),
    (bytes/1e6).toFixed(2),'MB shared across six hangings');
};
if(require.main===module)(async()=>{
  for(const low of [false,true])module.exports(await require('./simulation.cjs')(low));
})().catch(e=>{console.error(e);process.exitCode=1;});
