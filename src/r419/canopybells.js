// R419 · 妙真珠網與寶鈴. Strung pearls and cast bells for the great canopy, in
// the frame of its original net. Every knot keeps the place it had.
const canopyBells419=(()=>{
  // The mount itself stays untouched; its plain net and bells are found here.
  const T=THREE,parts=canopyMount404.canIn.children;
  const lines=parts.find(o=>o.isLineSegments),bellM=parts.find(o=>o.isInstancedMesh);
  const knots=lines.geometry.attributes.position,net=Array.from({length:knots.count},(_,i)=>new T.Vector3().fromBufferAttribute(knots,i));
  const pose=new T.Object3D(),middle=new T.Vector3(),eyeAt=new T.Vector3();
  // R430. Two finenesses of a piece share one geometry. The plain one serves
  // the whole land; the fine one is drawn only beside the canopy itself.
  function graded(draw,count,near){
    const [plain,fine]=[0,1].map(v=>{const f=atelier404(T);draw(f,v);return f.geometry();});
    const g=new T.BufferGeometry(),start=plain.attributes.position.count;
    for(const [key,u] of Object.entries(plain.attributes)){
      const v=fine.attributes[key],both=new u.array.constructor(u.array.length+v.array.length);
      both.set(u.array);both.set(v.array,u.array.length);
      g.setAttribute(key,new T.BufferAttribute(both,u.itemSize,u.normalized));
    }
    const a=plain.index.array,b=fine.index.array;
    g.setIndex([...a,...Array.from(b,i=>i+start)]);g.setDrawRange(0,a.length);
    const m=new T.InstancedMesh(g,daylight403.material,count);
    m.onBeforeRender=(renderer,world,eye)=>{
      if(!m.boundingSphere)m.computeBoundingSphere();
      middle.copy(m.boundingSphere.center).applyMatrix4(m.matrixWorld);
      const far=eyeAt.setFromMatrixPosition(eye.matrixWorld).distanceTo(middle)-m.boundingSphere.radius;
      far<near?g.setDrawRange(a.length,b.length):g.setDrawRange(0,a.length);
    };
    return m;
  }
  const bells=graded(({V,lathe,ring,ellipsoid,bright,gold,au,jade},fine)=>{
    const n=LOW?10:fine?20:9;
    lathe(V(),fine||LOW?[[.001,.345],[.055,.343],[.095,.315,bright],[.128,.27],[.146,.2],[.158,.1],[.176,0],[.206,-.085],
      [.252,-.15,bright],[.268,-.172],[.249,-.176],[.19,-.09],[.15,.03],[.001,.12]]:
      [[.001,.345],[.095,.315,bright],[.146,.2],[.176,0],[.268,-.172,bright],[.19,-.09],[.001,.12]],au,n,gold,.012,8);
    if(fine||LOW)ring(V(0,.205),.149,.0115,'31c9bd',jade,n,4);
    if(fine&&!LOW){ring(V(0,-.06),.199,.0085,bright,au,n,4);ring(V(0,.385),.048,.014,bright,au,12,5);}
    ellipsoid(V(0,-.2),.052,.055,bright,au,LOW||!fine?6:10,LOW||!fine?4:7);
    ellipsoid(V(0,-.31),.036,.05,'ff5c7f',2,LOW||!fine?5:8,LOW||!fine?4:6);
  },bellM.count,24);
  bells.instanceMatrix.copy(bellM.instanceMatrix);bells.name='華蓋寶鈴';
  bellM.parent.add(bells);bellM.parent.remove(bellM);
  // Pearls in threes with a gold spacer between, a jewel at each crossing.
  const step=LOW?.42:.235,at=[],q=new T.Vector3();
  for(let i=0;i<net.length;i+=2){
    const a=net[i],b=net[i+1],m=Math.max(2,Math.round(a.distanceTo(b)/step));
    for(let j=0;j<m;j++){q.lerpVectors(a,b,j/m);q.y-=.13*Math.sin(Math.PI*j/m);at.push([q.x,q.y,q.z,j?(j%4===2?1:0):2,i]);}
  }
  const kinds=[['fff3e4','nacre',.062],['ffd25a','au',.046],['ff4f7c',2,.1]],strings=[];
  for(const [k,[c,finish,r]] of kinds.entries()){
    const list=at.filter(p=>p[3]===k);
    const m=graded((g,fine)=>g.ellipsoid(g.V(),1,k===2?1.18:1,c,g[finish]??finish,fine&&!LOW?8:4,fine&&!LOW?5:2),list.length,24);
    list.forEach(([x,y,z],i)=>{pose.position.set(x,y,z);pose.scale.setScalar(r);pose.updateMatrix();m.setMatrixAt(i,pose.matrix);});
    m.name='妙真珠網';lines.parent.add(m);strings.push(m);
  }
  lines.parent.remove(lines);
  return {bells,strings};
})();
