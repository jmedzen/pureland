// The face has a fixed downward gaze. Reuse the corneal texture, projecting
// it directly onto the model's two curved lids in the artist's drawing units.
const assert=require('node:assert/strict');
const cornea=require('./eyes.cjs');
module.exports=async function teacher(p,put,key){
  const song=key==='guanyin',m=p.window.__pureLand[key+'404'];
  if(!m.tiers[0])await m.load(0);
  const g=m.tiers[0].geometry.clone(),{position,finish,organ404}=g.attributes;
  // Read the eye plane from the shader actually loaded by the scene, so
  // the portrait and the live model share one set of optical landmarks.
  // The two Padma walkers come before the teachers in this #if chain.
  // Narrow to the selected teacher before parsing the projection.
  const eyes=/#elif\s+defined\(GUANYIN404\)([^#]+)#else([^#]+)#endif/.exec(m.tiers[0].material.vertexShader);
  assert(eyes,'Missing teacher branches in the installed shader');
  const shader=eyes[song?1:2].replace(/\s/g,'');
  const projection=/position\.xy\*([\d.]+)-vec2\(sign\(position\.x\)\*([\d.]+),([\d.]+)-([\d.]+)\)\)\/vec2\(([\d.]+),([\d.]+)\)/.exec(shader);
  assert(projection,'Missing '+key+' eye projection in the installed shader');
  const [scale,cx,datum,row,rx,ry]=projection.slice(1).map(Number);
  const {x,y,z,H,yaw}=m.model,where=[x,y,z,H,yaw];
  const iris=new Set(),parts=new Set(),name=song?'宋式觀世音 · 慈顏寶冠':'彌勒菩薩 · 白衣合掌';
  const surface={0:0,6:6,13:67,14:68,15:69,16:66,17:33,18:34,19:35,20:70,21:71,22:38,23:40};
  for(let i=0;i<position.count;i++){
    const k=finish.getX(i),kind=surface[k];
    parts.add(organ404.getX(i));
    assert.notEqual(kind,undefined,'Unknown '+key+' surface '+k);
    if(k===23){
      const side=Math.sign(position.getX(i));
      const u=(scale*position.getX(i)-side*cx)/rx;
      const v=(scale*position.getY(i)-(datum-row))/ry;
      cornea(g,i,u,v);
      if(u*u+v*v<1)iris.add(side);
    }
    finish.setX(i,song&&kind>=63?kind+9:kind);
  }
  const expected=[1,2,3,4,5,6,7,8,12,14];
  if(song)expected.push(9,10);
  assert.deepEqual(parts,new Set(expected));
  assert.deepEqual(iris,new Set([-1,1]));
  put(key,name,g,[where]);
  const seat=[];
  for(const {mesh,at,far} of m.seat.batches){
    if(far)continue;
    const geo=mesh.geometry.clone(),a=geo.attributes;
    for(let j=0;j<a.position.count;j++){
      const part=a.organ404.getX(j);
      if(part>=1&&part<=3)a.finish.setX(j,(song?71:62)+part);
    }
    put(key+'Seat',mesh.name,geo,at);
    seat.push(mesh.name);
  }
  assert.equal(seat.length,3);
  return {name,where,seat,projection:{scale,cx,datum,row,rx,ry}};
};
