// Inspect the installed masters once, without expanding the sixteen sectors.
'use strict';
const assert=require('node:assert/strict');
module.exports=function checkMaitreyaSeat(a){
  const {maitreya404:m,lecture404:hall,THREE:T}=a;
  const {model:{x,y,z,H,yaw},seat:{batches}}=m;
  const near=(u,v,e=.00002)=>assert(Math.abs(u-v)<e,u+' != '+v);
  near(x,hall.site[0]+.6*hall.unit);near(z,hall.site[1]);near(yaw,-Math.PI/2);
  const s=H/8.4,centre=.42,mat=new T.Matrix4(),tris=[0,0,0];
  assert.equal(batches.length,9);
  for(const {mesh,at,level,far} of batches){
    const {index,attributes:g}=mesh.geometry;
    assert.equal(far,level!==0);assert(mesh.layers.isEnabled(1));
    assert.equal(index.count%3,0);tris[level]+=at.length*index.count/3;
    for(const [i,[X,Y,Z,S,A]] of at.entries()){
      mesh.getMatrixAt(i,mat);
      const t=mat.elements;
      near(t[12],X);near(t[13],Y);near(t[14],Z);near(t[5],S);
      near(t[8],S*Math.sin(A));near(t[10],S*Math.cos(A));
      near(Y,y);near(Z,z);near(S,s);near(A,yaw+2*Math.PI*i/at.length);
    }
    // Invalid indices, collapsed faces and reversed seams all fail this
    // oriented area test. Use raw arrays to keep the main checks inexpensive.
    const p=g.position.array,n=g.normal.array,id=index.array;
    for(let j=0;j<id.length;j+=3){
      const u=3*id[j],v=3*id[j+1],w=3*id[j+2];
      const a=p[v]-p[u],b=p[v+1]-p[u+1],c=p[v+2]-p[u+2];
      const d=p[w]-p[u],e=p[w+1]-p[u+1],f=p[w+2]-p[u+2];
      if(!((b*f-c*e)*n[u]+(c*d-a*f)*n[u+1]+(a*e-b*d)*n[u+2]>0))
        assert.fail(mesh.name+' invalid triangle '+j/3);
    }
  }
  assert(tris[0]>tris[1]&&tris[1]>tris[2]&&tris[2]<30000);
  const [foot,petals,screen]=batches.filter(b=>!b.far);
  assert.equal(petals.at.length,16);
  near(foot.at[0][0],x-centre*s);near(petals.at[0][0],x-centre*s);near(screen.at[0][0],x);
  const base=foot.mesh.geometry;base.computeBoundingBox();
  near(y+s*base.boundingBox.min.y,hall.platform,.006);
  // Compare horizontal slices in seat-local metres. The robe should rest
  // on the heart of the lotus, clear of the petals and the back of the halo.
  const rear=new Float64Array(112).fill(Infinity),radius=new Float64Array(112);
  const actor=m.load(0);
  actor.getMatrixAt(0,mat);
  near(mat.elements[12],x);near(mat.elements[13],y);near(mat.elements[14],z);
  near(mat.elements[5],H);near(mat.elements[8],-H);
  const body=actor.geometry.attributes.position.array;
  let hem=Infinity,gap=Infinity,clearance=Infinity;
  for(let i=0;i<body.length;i+=3){
    const h=body[i+1]*H/s,k=Math.floor(10*h),u=body[i]*H/s,v=body[i+2]*H/s;
    hem=Math.min(hem,h);rear[k]=Math.min(rear[k],v);
    if(h<.5)radius[k]=Math.max(radius[k],u*u+(v-centre)**2);
  }
  const overlap=base.boundingBox.max.y-hem;
  assert(overlap>0&&overlap<.09,'Robe and seat overlap '+overlap);
  const back=screen.mesh.geometry.attributes.position.array;
  for(let i=0;i<back.length;i+=3)if(back[i+1]>=0)
    gap=Math.min(gap,rear[Math.floor(10*back[i+1])]-back[i+2]);
  const {position:{array:p},organ404:{array:role}}=petals.mesh.geometry.attributes;
  for(let i=0;i<p.length;i+=3)if(role[i/3]===1&&p[i+1]>=0){
    const r=Math.sqrt(radius[Math.floor(10*p[i+1])]);
    clearance=Math.min(clearance,Math.hypot(p[i],p[i+2])-r);
  }
  assert(Number.isFinite(gap+clearance)&&gap>.32&&clearance>.35);
  console.log(a.LOW?'touch':'desktop','Maitreya seat',tris.join('/'),'triangles,',
    gap.toFixed(2),'m behind robe,',clearance.toFixed(2),'m clear of petals');
};
if(require.main===module)(async()=>{
  for(const low of [false,true])module.exports(await require('./simulation.cjs')(low));
})().catch(e=>{console.error(e);process.exitCode=1;});
