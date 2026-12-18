// The up- and downward-facing corollas require the complete 4x4 transform,
// including the common suspension. Group equal tints, preserving one editable
// master per variant and the exact local coordinates of each gilded vein.
const assert=require('node:assert/strict');
module.exports=function canopy(p,put,base){
  const {root,batches}=p.floralRoof404;
  assert.equal(batches.filter(b=>b.detail===1).reduce((n,b)=>n+b.sites.length,0),69);
  assert.equal(batches.find(b=>b.band==='middle').sites.length,336);
  assert.equal(batches.find(b=>b.band==='small').sites.length,2016);
  const step=p.THREE.MathUtils.smoothstep;
  root.updateWorldMatrix(true,false);
  for(const {levels,sites,label} of batches){
    const colours=new Map();
    for(const {matrix,tint} of sites){
      const key=tint.toArray().join(',');
      if(!colours.has(key))colours.set(key,{rgb:tint.toArray(),locations:[]});
      colours.get(key).locations.push(root.matrixWorld.clone().multiply(matrix).toArray());
    }
    let index=0;
    for(const {rgb,locations} of colours.values()){
      const g=levels[0].geometry.clone(),{jewel,finish,uv,flex}=g.attributes;
      for(let j=0;j<finish.count;j++){
        const k=finish.getX(j);
        const mapped=[null,55,56,0,6,57,2][k];
        assert(mapped!==undefined&&mapped!==null,'Canopy surface '+k);
        if(k===1||k===2){
          // Preserve the warm translucent tips and the deeper folds of a
          // petal. Cycles handles directional shadow and specular terms.
          const x=Math.abs(uv.getX(j)),v=uv.getY(j);
          const pigment=(k===1?.087:.185)+.162*(1-step(v,.081,.641))+.149*flex.getX(j)**2;
          const edge=step(x,.869,.998),cream=.22*step(v,.67,1)+.114*edge;
          const depth=.33*(1-step(v,.295,.89));
          for(let i=0;i<3;i++){
            let c=rgb[i]*(1-pigment)+jewel.array[3*j+i]*pigment;
            c=c*(1-cream)+[1,.899,.705][i]*cream;
            jewel.array[3*j+i]=c*(1-depth+depth*c);
          }
        }
        finish.setX(j,mapped);
      }
      put('canopy','寶蓋 · '+label+' '+String(++index).padStart(2,'0'),g,locations);
    }
  }
  const hangings=require('./banners.cjs')(p,put,base);
  // In the game these diagonal gold filaments are line primitives and the
  // pearls are emitted from points. Cycles needs a physical cross-section.
  const {canIn}=p.canopyMount404;
  const lines=canIn.children.find(m=>m.isLineSegments);
  const sparks=canIn.children.find(m=>m.isPoints&&m.geometry.attributes.position.count===586);
  const f=p.atelier404(p.THREE),pos=lines.geometry.attributes.position;
  const point=(a,j)=>new p.THREE.Vector3().fromBufferAttribute(a,j);
  for(let j=0;j<pos.count;j+=2)f.rod(point(pos,j),point(pos,j+1),.0094,'ffe4a3',0,8);
  const a=sparks.geometry.attributes;
  for(let j=0;j<a.position.count;j++){
    const size=a.aSize.getX(j);
    if(size>1)continue;
    const tint=point(a.aCol,j),peak=Math.max(tint.x,tint.y,tint.z);
    const rgb=new p.THREE.Color(tint.x/peak,tint.y/peak,tint.z/peak);
    const pearl=rgb.b>.67&&rgb.g>.68&&rgb.r>.75;
    const r=size*.157;
    f.ellipsoid(point(a.position,j),r,r,rgb.getHexString(),pearl?6:2,11,7);
  }
  canIn.updateWorldMatrix(true,false);
  put('canopy','華簷 · 真珠金縷交絡',f.geometry(),[canIn.matrixWorld.toArray()]);
  return hangings;
};
