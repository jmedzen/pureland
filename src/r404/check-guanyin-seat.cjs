// Inspect the three installed masters per level. All measurements below
// use the seated figure's local axes, with +Z pointing into the west hall.
'use strict';
const assert=require('node:assert/strict');
module.exports=function checkGuanyinSeat(a){
  const {guanyin404:g,lecture404:hall,THREE:T}=a;
  const {x,y,z,yaw,H}=g.model,{batches}=g.seat,s=H/8.4;
  const near=(u,v,e=.00003)=>assert(Math.abs(u-v)<e,u+' != '+v);
  near(x,-hall.site[0]-2.16*hall.scale);near(z,hall.site[1]);
  near(y,hall.platform+2.4);near(yaw,Math.PI/2);
  const mat=new T.Matrix4(),cost=[0,0,0],centre=.07;
  for(let level=0;level<3;level++){
    const items=batches.filter(b=>b.level===level);
    assert.equal(items.length,3);
    for(const [j,{mesh,at,far}] of items.entries()){
      near(mesh.material.uniforms.uHallCentre404.value.x,-hall.site[0]);
      assert.equal(far,level!==0);
      assert.equal(at.length,j===1?18:1);
      for(let i=0;i<at.length;i++){
        mesh.getMatrixAt(i,mat);
        const e=mat.elements,angle=yaw+2*Math.PI*i/at.length;
        near(e[12],x+(j===2?0:centre*s));near(e[13],y);near(e[14],z);
        near(e[8],s*Math.sin(angle));near(e[10],s*Math.cos(angle));near(e[5],s);
      }
      const b=mesh.geometry,p=b.attributes.position.array,n=b.attributes.normal.array,id=b.index.array;
      cost[level]+=at.length*id.length/3;
      // Even a tiny fold at the pointed heel of the petal can invert its
      // return face, producing a bright streak in the refracted image.
      for(let k=0;k<id.length;k+=3){
        const u=id[k]*3,v=id[k+1]*3,w=id[k+2]*3;
        const X=p[v]-p[u],Y=p[v+1]-p[u+1],Z=p[v+2]-p[u+2];
        const A=p[w]-p[u],B=p[w+1]-p[u+1],C=p[w+2]-p[u+2];
        if(!((Y*C-Z*B)*n[u]+(Z*A-X*C)*n[u+1]+(X*B-Y*A)*n[u+2]>0))
          assert.fail(mesh.name+' invalid face '+k/3);
      }
    }
  }
  assert(cost[0]>cost[1]&&cost[1]>cost[2]&&cost[2]<25000);
  const [foot,flowers,screen]=batches.filter(b=>!b.far).map(b=>b.mesh.geometry);
  foot.computeBoundingBox();near(y+foot.boundingBox.min.y*s,hall.platform,.006);
  const actor=g.load(0);
  actor.getMatrixAt(0,mat);
  near(mat.elements[12],x);near(mat.elements[13],y);near(mat.elements[14],z);
  near(mat.elements[8],H);near(mat.elements[5],H);
  const body=actor.geometry.attributes.position.array;
  const depth=new Float64Array(112).fill(Infinity),radius=new Float64Array(112);
  let lowest=Infinity,back=Infinity,lip=Infinity;
  for(let i=0;i<body.length;i+=3){
    const u=body[i]*8.4,v=body[i+1]*8.4,w=body[i+2]*8.4,k=Math.floor(10*v)+8;
    lowest=Math.min(lowest,v);depth[k]=Math.min(depth[k],w);
    if(v<.45)radius[k]=Math.max(radius[k],u*u+(w-centre)**2);
  }
  // The supplied Song figure, once, at every distance.
  assert.equal(g.tiers.length,1);assert.equal(g.load(3),actor);
  assert.equal(actor.geometry.index.count,46190*3);
  for(const k of ['position','normal','uv'])assert(actor.geometry.attributes[k].array.every(Number.isFinite));
  assert(Array.from(actor.geometry.index.array).every(i=>i<actor.geometry.attributes.position.count));
  assert.equal(actor.material.uniforms.uSong.value.colorSpace,T.SRGBColorSpace);
  const top=actor.geometry.boundingBox.max.y;
  assert(top>.965&&top<=1,'crown '+top);
  const overlap=foot.boundingBox.max.y-lowest;
  assert(overlap>=0&&overlap<.15,'robe and lotus overlap '+overlap);
  const wall=screen.attributes.position.array;
  for(let i=0;i<wall.length;i+=3)if(wall[i+1]>=0)
    back=Math.min(back,depth[Math.floor(10*wall[i+1])+8]-wall[i+2]);
  const p=flowers.attributes.position.array,part=flowers.attributes.organ404.array;
  for(let i=0;i<p.length;i+=3)if(part[i/3]===1&&p[i+1]>=lowest){
    const r=Math.sqrt(radius[Math.floor(10*p[i+1])+8]);
    lip=Math.min(lip,Math.hypot(p[i],p[i+2])-r);
  }
  assert(Number.isFinite(back+lip)&&back>.16&&lip>.03,'screen '+back+' petal '+lip);
  console.log(a.LOW?'touch':'desktop','Guanyin seat',cost.join('/'),'triangles,',
    back.toFixed(2),'m behind figure,',lip.toFixed(2),'m clear of petals');
};
if(require.main===module)(async()=>{
  for(const low of [false,true])module.exports(await require('./simulation.cjs')(low));
})().catch(e=>{console.error(e);process.exitCode=1;});
