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
    const offsets=[0,0],music=[0,0];
    for(const p of places){
      if(poolTower404.clear(p.x,p.z,5.1)&&p.y<30){
        const roof=poolTower404.nearest(p.x);
        const a=-Math.PI*.5+(music[Number(roof.side>0)]++%4)*Math.PI/3;
        [p.x,p.z]=roof.point(Math.sin(a)*5.2,Math.cos(a)*3.72);
        p.y=32.8+Math.sin(2*a);continue;
      }
      if(!reserved(p.x,p.z,3))continue;
      const s=p.x>0?1:-1;
      p.x=119*s;p.z=z-48-11*offsets[Number(s>0)]++;
    }
  }
  // The inner lotus settles onto the great one, so no sky shows between
  // them. Amitabha is 1.25 times his first size and plainly the tallest.
  // Heights in metres. The inner lotus follows from the seat it carries.
  const settle={buddha:{down:1.6,grow:1.25},guanyin:{down:1.8,grow:1},shizhi:{down:1.8,grow:1}};
  function seats(rows){
    for(const d of rows){
      const {down,grow}=settle[d.key];
      d.x=x+scale*(d.x-x);d.y=d.y*scale-down;d.H*=scale*grow;
    }
  }
  // The octagonal dais inside each inner lotus, and the pearls round its
  // edge, move and grow with the seat. Called in the original drawing units.
  function daises(objects){
    const rows=[[0,2.6,1.4,settle.buddha],[side/scale,1.75,1.25,settle.guanyin],[-side/scale,1.75,1.25,settle.shizhi]];
    let found=0;
    for(const o of objects){
      if(o.isMesh&&o.geometry.type==='LatheGeometry'&&o.renderOrder===5){
        const row=rows.find(([dx])=>Math.abs(o.position.x-x-dx)<.01);
        if(!row||Math.abs(o.scale.x-row[1])>.001)continue;
        const {down,grow}=row[3],top=o.position.y+1.7*o.scale.y-down/scale;
        row.y=o.position.y;o.scale.multiplyScalar(grow);o.position.y=top-1.7*o.scale.y;row.to=o.position.y;found++;
      }
    }
    if(found!==3)throw Error('找不到三座蓮臺');
    for(const o of objects){
      if(!o.isPoints)continue;
      const p=o.geometry.attributes.position;
      for(let i=0;i<p.count;i++)for(const row of rows){
        const [dx,wide,high,{grow}]=row,a=p.getX(i)-x-dx,b=p.getZ(i)+106,h=(p.getY(i)-row.y)/high;
        if(Math.abs(Math.hypot(a,b)-3.1*wide)>.01||h<.7||h>1.24)continue;
        p.setXYZ(i,x+dx+a*grow,row.to+h*high*grow,b*grow-106);
      }
    }
  }
  // Keep the original local coordinates for the baked plinths, reflected
  // pearls, petal UVs and wind hinges. The root transforms express the new
  // scale exactly once, even for instanced rings around the lotus.
  function install(objects,canopy,floaters){
    const {canG,ptop}=canopy;
    daises(objects);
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
  return {settle,x,z,side,scale,hallX,bodhiZ,north,ground,moved,reserved,view,towers,instruments,seats,install};
})();
