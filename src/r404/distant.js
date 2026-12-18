// Resample the parametric patches of a palace at a projected size below
// one to two pixels per fillet. Preserve the end rows of every curved vault,
// including openings. Drop small chains and jewels, never whole floors.
// All bays of a far building then fit in one draw with a shared switch radius.
function distant404(T,plan){
  const pos=[],face=[],rgb=[],types=[],uv=[],nrm=[];
  const start=(m,n,t)=>Math.round(t*m/n);
  for(const {geo,places,range} of plan.batches){
    const patches=geo.userData.patches;
    delete geo.userData.patches;
    if(range<83)continue;
    const {position:p,normal,jewel,finish,uv:coords}=geo.attributes;
    const dist=(i,j)=>Math.hypot(p.getX(i)-p.getX(j),p.getY(i)-p.getY(j),p.getZ(i)-p.getZ(j));
    function extent(i,a,b){
      let d=0;
      for(let j=1;j<=a;j++)d+=dist(i+(j-1)*b,i+j*b);
      return d;
    }
    for(const [off,w,h,wrap] of patches){
      const stride=w+1;
      let dx=0,dy=0;
      for(const t of [0,.5,1]){
        dx=Math.max(dx,extent(off+stride*Math.round(h*t),w,1));
        dy=Math.max(dy,extent(off+Math.round(w*t),h,stride));
      }
      if(Math.max(dx,dy)<.411||Math.min(dx,dy)<(wrap?.311:.079))continue;
      const m=Math.min(w,Math.max(wrap?5:1,Math.ceil(dx/.447)));
      const n=Math.min(h,Math.max(1,Math.ceil(dy/.396)));
      for(const [x,y,z,s,a] of places){
        const c=Math.cos(a),l=Math.sin(a),base=types.length;
        for(let v=0;v<=n;v++)for(let u=0;u<=m;u++){
          const i=off+start(w,m,u)+stride*start(h,n,v);
          const px=p.getX(i),pz=p.getZ(i),nx=normal.getX(i),nz=normal.getZ(i);
          pos.push(x+s*(px*c+pz*l),y+s*p.getY(i),z+s*(pz*c-px*l));
          nrm.push(nx*c+nz*l,normal.getY(i),nz*c-nx*l);
          rgb.push(jewel.getX(i),jewel.getY(i),jewel.getZ(i));
          types.push(finish.getX(i));uv.push(coords.getX(i),coords.getY(i));
          if(u*v){
            const b=base+v*(m+1)+u;
            face.push(b-m-2,b-m-1,b,b-m-2,b,b-1);
          }
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  for(const [key,val,d] of [['position',pos,3],['normal',nrm,3],['jewel',rgb,3],['finish',types,1],['uv',uv,2],['flex',new Float32Array(types.length),1]])
    g.setAttribute(key,new T.Float32BufferAttribute(val,d));
  g.setIndex(face);g.computeBoundingSphere();
  return {name:'遠景',places:[plan.site()],geo:g,range:380,shadow:false,far:true};
}
