// 一池周匝，兩兩經行。Keep a single centre line through each turn.
// Offset it along the normal, then measure each lane independently so that
// the inner figure shortens her steps without passing the outer figure.
const WALK=(()=>{
  const walkers=[],lap=classic404.procession(0,0,{}).per;
  const speed=.42,point={};
  let seed=7171;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  for(const [index,pl] of ponds402.entries()){
    const count=index===0?8:4;
    // Start each pool at its own phase. Keep the first pair together on
    // the long, open face of the great pool, beside the gallery.
    const spacing=lap/count,phase=index?spacing*(.12+.73*random()):9.93;
    for(let group=0;group<count;group++){
      const start=phase+group*spacing,insideBlue=(index+group)%2===0;
      const offset=index||group?(random()-.5)*.32:0;
      for(const blue of [true,false]){
        const lane=insideBlue===blue?-.72:.72;
        walkers.push({pl,lane,start:start+(blue?0:offset),
          padma:blue?'blue':'red',H:.984+.049*random(),stride:.522+.064*random(),
          hue:(blue?.48:.87)+.105*random(),x:0,z:0,yaw:0,travel:0});
      }
    }
  }
  function update(t){
    for(const w of walkers){
      w.travel=padmaDistance404(w.lane,w.start+t*speed);
      padmaPoint404(w,w.travel,point);
      w.x=point.x;w.z=point.z;w.yaw=Math.atan2(point.tx,point.tz);
    }
  }
  update(0);
  return {walkers,update,lap,speed};
})();
window.__WALK=WALK;
