// Read every original socket from the active game. The two sets of lotus
// rings, the nested canopy and the figures use different coordinate frames.
// Taking the scene graph directly keeps them registered when the site moves.
const assert=require('node:assert/strict');
module.exports=function mounting(p,heritage){
  const {THREE:T,scene,plinths404:stands,lecture404,holy}=p;
  const {canG,canIn}=p.canopyMount404;
  const {matrices,colours,points}=heritage;
  const {x,z,scale,side,hallX,bodhiZ}=p.window.__pureLand.sanctuarySite404;
  const site={x,z,scale,side,hallX,bodhiZ};
  const roots={},sides={},all=[];
  scene.updateMatrixWorld(true);
  scene.traverse(o=>all.push(o));
  function unique(test,label){
    const matching=all.filter(test);
    assert.equal(matching.length,1,'Unambiguous '+label);return matching[0];
  }
  function place(id,src){
    roots[id]=src.parent===canIn||src===canIn?src.matrix.toArray():src.matrixWorld.toArray();
  }
  function instances(id,m){
    place(id,m);
    matrices[id]=Array.from(m.instanceMatrix.array.slice(0,m.count*16));
    if(m.instanceColor)colours[id]=Array.from(m.instanceColor.array.slice(0,m.count*3));
  }
  function sparks(id,n){
    const obj=unique(o=>o.isPoints&&o.geometry.attributes.position.count===n,'lights '+id);
    place(id,obj);
    points[id]={};
    for(const k of ['position','aCol','aPh','aSize','aSw'])
      points[id][k]=Array.from(obj.geometry.attributes[k].array);
    return obj;
  }
  // A single master per whorl contains the centre, right and left sets.
  for(const [j,n] of [66,57,48,42,36,30].entries()){
    for(const [order,id] of [[4,354+j],[6,411+j]]){
      const m=unique(o=>o.isInstancedMesh&&o.renderOrder===order&&o.count===n&&
        o.geometry.attributes.position.count===135,'lotus whorl '+id);
      instances(id,m);
    }
  }
  // Ground glow, upper dais, and the red mani base below each flower.
  for(const [start,count,order,directions] of [[360,66,2,[0,-1,1]],[363,81,5,[0,1,-1]]]){
    for(const [i,side] of directions.entries()){
      const x=site.x+side*site.side;
      const m=unique(o=>o.isMesh&&!o.isInstancedMesh&&o.renderOrder===order&&
        o.geometry.attributes.position.count===count&&Math.abs(o.matrixWorld.elements[12]-x)<.001&&
        Math.abs(o.matrixWorld.elements[14]-site.z)<.001,'dais '+(start+i));
      place(start+i,m);
    }
  }
  place(366,stands.stands[0]);
  for(const plinth of stands.stands.slice(1)){
    const side=Math.sign(plinth.matrixWorld.elements[12]-site.x);
    sides[side]=plinth.matrixWorld.toArray();
  }
  assert.equal(Object.keys(sides).length,2);
  assert(canIn.parent===canG);
  place(387,canG);place(388,canIn);
  const net=unique(o=>o.parent===canIn&&o.isLineSegments&&o.geometry.attributes.position.count===272,'pearl net');
  place(390,net);
  points[390]={position:Array.from(net.geometry.attributes.position.array)};
  instances(391,unique(o=>o.parent===canIn&&o.isInstancedMesh&&o.count===40&&o.geometry.attributes.position.count===104,'pendants'));
  sparks(393,586);sparks(394,1223+2*stands.sparks);
  for(const [key,id] of [['buddha',395],['guanyin',400],['shizhi',406]]){
    const h=holy.find(k=>k.key===key);
    place(id,h.grp);
    assert(Math.abs(roots[id][14]-site.z)<.001);
    assert(Math.abs(h.grp.getWorldScale(new T.Vector3()).x-site.scale*(id===395?24:17.5))<.001);
  }
  instances(417,unique(o=>o.isInstancedMesh&&o.count===125&&o.geometry.attributes.position.count===3867,'aureole figures'));
  const paired=!!p.window.__pureLand.guanyin404;
  const lights=sparks(419,paired?231:233),pos=lights.geometry.attributes.position;
  const [hx,hz]=lecture404.site,seatLights=[];
  for(let j=0;j<pos.count;j++){
    const point=new T.Vector3().fromBufferAttribute(pos,j).applyMatrix4(lights.matrixWorld);
    if(Math.abs(point.x)>hx&&Math.abs(point.z-hz)<.001)
      seatLights.push([j,points[419].aSize[j]]);
  }
  assert.equal(seatLights.length,paired?0:2);
  assert.equal(seatLights.filter(([,size])=>size===0).length,paired?0:1);
  return {site,roots,sides,seatLights,ratio:stands.ratio};
};
