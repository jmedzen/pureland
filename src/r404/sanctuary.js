// Measure the sanctuary from the centre of the principal pool. The old
// design is the unit sculpture. The two halls keep a human stair and doorway.
const sanctuarySite404=(()=>{
  const scale=2,x=0,z=-106*scale,side=47*scale;
  // Match the original open floor from the red plinth to the lowest
  // riser. The measured radius of a full-size master stand is 19.36 m.
  const oldRadius=19.36*7.2/11;
  const hallX=side+(113-36)+(scale-1)*oldRadius,bodhiZ=z-136,north=bodhiZ-67;
  const ground=[],moved=[];
  // Clear both the three platforms and the diagonal sightlines from the
  // two upper-grade pools. The path before each stair is kept level.
  function reserved(X,Z,margin=0){
    const d=Z-z,a=Math.abs(X);
    return Math.hypot(a,d)<31*scale+margin||
      Math.hypot(a-side,d)<22*scale+margin||
      Math.max(Math.abs(a-hallX),Math.abs(d))<19.2+margin;
  }
  function towers(spots,estates){
    const offsets=[0,0];
    for(const spot of spots){
      if(spot.y!==0||estates.replaces(spot.x,spot.z)||
        !reserved(spot.x,spot.z,spot.s*(spot.home?16:5)))continue;
      const sign=spot.x>0?1:-1;
      moved.push({from:[spot.x,spot.z],spot});
      spot.x=sign*84;spot.z=z-64-24*offsets[Number(sign>0)]++;
    }
  }
  function instruments(places){
    const offsets=[0,0];
    let music=0;
    for(const p of places){
      if(poolTower404.clear(p.x,p.z,5.1)&&p.y<30){
        const a=-Math.PI*.5+(music++%4)*Math.PI/3;
        p.x=poolTower404.x+Math.sin(a)*5.2;
        p.z=poolTower404.z+Math.cos(a)*3.72;
        p.y=32.8+Math.sin(2*a);continue;
      }
      if(!reserved(p.x,p.z,3))continue;
      const s=p.x>0?1:-1;
      p.x=119*s;p.z=z-48-11*offsets[Number(s>0)]++;
    }
  }
  function seats(rows){
    for(const d of rows){d.x=x+scale*(d.x-x);d.y*=scale;d.H*=scale;}
  }
  // Keep the original local coordinates for the baked plinths, reflected
  // pearls, petal UVs and wind hinges. The root transforms express the new
  // scale exactly once, even for instanced rings around the lotus.
  function install(objects,canopy,floaters){
    const {canG,ptop}=canopy;
    for(const o of objects){
      ground.push(o);
      o.position.x=x+(o.position.x-x)*scale;
      o.position.z=z+(o.position.z-z)*scale;
      o.position.y*=scale;
      o.scale.multiplyScalar(scale);
      o.traverse(q=>{
        if(q.isPoints&&q.material.uniforms?.uSize)q.material.uniforms.uSize.value*=scale;
      });
      o.updateMatrixWorld(true);
    }
    const motion=floaters.find(q=>q.o===canG);
    motion.y*=scale;motion.amp*=scale;
    canopy.CAN_S=canG.scale.x;
    canopy.CAN_LIFT=motion.y-ptop;
    canopy.siteScale=scale;
  }
  // A flying visitor's position is stored at their feet. Scale the optical
  // centre, leaving the visitor's eye height and footstep size unchanged.
  function view(d,eye){
    d.x=x+(d.x-x)*scale;d.z=z+(d.z+106)*scale;
    if(d.y!=null)d.y=(d.y+eye)*scale-eye;
    if(d.focus)d.focus*=scale;
    return d;
  }
  return {x,z,side,scale,hallX,bodhiZ,north,ground,moved,reserved,view,towers,instruments,seats,install};
})();
