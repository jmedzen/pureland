// A low curb or inlay never stops a foot. The solid volumes are taken from
// actual placements. In particular there are no invisible walls over the stairs.
const walk404=(()=>{
  const bins=new Map(),cell=x=>Math.floor(x/6),key=(x,z)=>x*512+z;
  const clamp=(x,l,h)=>Math.max(l,Math.min(x,h));
  const skin=.211,seatCells=new Set();
  function barrier(x,z,r,top,dx=0,dz=0,bottom=-2,taper=0,seated=false){
    const item={x,z,r,top,dx,dz,inv:1/(dx*dx+dz*dz||1),bottom,taper};
    const hx=r+skin+Math.abs(dx),hz=r+skin+Math.abs(dz);
    for(let a=cell(x-hx);a<=cell(x+hx);a++)for(let b=cell(z-hz);b<=cell(z+hz);b++){
      const k=key(a,b);if(!bins.has(k))bins.set(k,[]);
      bins.get(k).push(item);
      if(seated)seatCells.add(k);
    }
  }
  // Sixteen facets at the foot of each stand. The cornice and the waist
  // recede independently so a visitor can look up under the pearl nets.
  for(const stand of plinths404.stands){
    const {x,z}=stand.position,k=stand.scale.x;
    for(const [radius,bottom,top,sides] of [[19.28,-.2,.9,16],[17.87,.9,3.41,16],[14.52,3.41,6.6,8],[17.12,6.6,9,32]]){
      const d=Math.PI/sides,reach=radius*Math.cos(d)*k,arm=radius*Math.sin(d)*k;
      for(let i=0;i<sides;i++){
        const a=(2*i+1)*d,s=Math.sin(a),c=Math.cos(a);
        barrier(x+s*reach,z+c*reach,.052,k*top-.01,c*arm,-s*arm,k*bottom);
      }
    }
  }
  for(const [x,y,z,s] of gates404.posts)barrier(x,z,.133*s,y+1.382*s);
  for(const [x,y,z,s,a] of gates404.panels)barrier(x,z,.082*s,y+.963*s,1.25*s*Math.cos(a),-1.25*s*Math.sin(a));
  for(const [x,,z] of gates404.batches.at(-1).where)barrier(x,z,.387,4.1);
  // Use separate circular footprints, never an obstacle around a whole
  // gathering. Above the petals the knee, sleeve and crown recede in turn.
  for(const [row,r] of [[assembly404.images,.655],[assembly404.slots,.677]]){
    for(const {x,z,H,kind,seatY=0} of row){
      const high=kind==='teach',h=seatY+.02;
      const top=kind==='bodhi'||kind==='shizhi'?1.12:kind==='buddha'||kind==='monk'?1.025:1.055;
      barrier(x,z,H*(high?.778:r),h+H*(high?.338:.27),0,0,0,0,true);
      barrier(x,z,.426*H,h+.411*H);
      barrier(x,z,.345*H,h+.728*H);
      barrier(x,z,.174*H,h+top*H);
    }
  }
  for(const list of realm402.treeSets)for(const [x,y,z,s] of list)barrier(x,z,s*.893,y+s*7.84,0,0,y,s);
  for(const [x,h,z,r] of realm402.basins)barrier(x,z,r*1.104,h+.08);
  for(const [x,y,z,s,a] of realm402.extras)for(let i=0;i<8;i++){
    const phi=a+i*Math.PI/4;
    barrier(x+Math.sin(phi)*s*4,z+Math.cos(phi)*s*4,.25*s,y+4.6*s);
    if(i%2)continue;
    const mid=phi+Math.PI/8,reach=4*s*Math.cos(Math.PI/8),arm=4*s*Math.sin(Math.PI/8);
    barrier(x+Math.sin(mid)*reach,z+Math.cos(mid)*reach,s*.064,y+s*1.37,arm*Math.cos(mid),-arm*Math.sin(mid));
  }
  const [hx,hz]=window.__HALLS;
  for(const sign of [-1,1]){
    const {columns,unit,run,steps,rise,lift}=lecture404;
    // Local +Z points toward the central Buddha on both sides of the avenue.
    const wall=(x,z,r,top,a=0,b=0,h=lift)=>barrier(sign*(hx-z*unit),hz+x*unit,r*unit,top*unit,-sign*b*unit,a*unit,h*unit);
    for(const [x,z] of columns){
      wall(x,z,.162,4.41);
      wall(x,z,.296,lift+.205);
    }
    wall(0,-2,.021,4.05,2);
    wall(0,-2.55,.03,lift+.27,2.55,0,0);
    if(sign>0){
      // The lotus extends in front of the knees. Leave a walkable passage
      // behind the screen and a clear arc for the close portrait camera.
      wall(0,-.6+.42/unit,4.14/unit,lift+2.61/unit);
      wall(0,-.6,2.74/unit,lift+10.86/unit);
      wall(0,-.6-2.866/unit,.043,lift+7.36/unit,4.706/unit,0,lift+.205);
      wall(0,-.6-1.93/unit,.043,lift+11.93/unit,3.46/unit,0,lift+7.31/unit);
    }else{
      wall(0,-.6+.07/unit,4.14/unit,lift+2.61/unit);
      wall(0,-.6,3.05/unit,lift+10.86/unit);
      wall(0,-.6-3.165/unit,.045,lift+11/unit,4.42/unit,0,lift+.205);
      wall(0,-.6-1.964/unit,.04,lift+12.2/unit,2.4/unit,0,lift+7/unit);
    }
    for(const s of [-1,1]){
      wall(2*s,0,.021,4.05,0,2);
      wall(2.55*s,0,.03,lift+.27,0,2.55,0);
      wall(1.81*s,2.55,.03,lift+.27,.74,0,0);
      wall(1.075*s,2.65,.068,lift+.498,0,0,0);
      wall(1.075*s,2.65+steps*run,.068,.498,0,0,0);
      for(let i=0;i<steps;i++){
        wall(1.075*s,2.65+(i+.5)*run,.033,lift+.224-i*rise,0,.5*run,0);
      }
    }
  }
  for(const [x,z,r,h,end] of court.pillars)barrier(x+court.centre.x,z+court.centre.z,r,end,0,0,h);
  for(const w of poolTower404.walls)barrier(...w);
  for(const w of classic404.walls)barrier(...w);
  for(const w of houses404.walls)barrier(...w);
  function resolve(p){
    for(let pass=0;pass<3;pass++){
      const near=bins.get(key(cell(p.x),cell(p.z)));
      if(!near)return;
      let stuck=false;
      for(const o of near){
        if(p.feet>o.top||p.feet+EYE<o.bottom)continue;
        const t=clamp(((p.x-o.x)*o.dx+(p.z-o.z)*o.dz)*o.inv,-1,1);
        let dx=p.x-o.x-o.dx*t,dz=p.z-o.z-o.dz*t;
        const r=skin+(o.taper?o.taper*(.294+.599*Math.exp(-1.91*Math.max(0,p.feet-o.bottom)/o.taper)):o.r);
        const d2=dx*dx+dz*dz;
        if(d2>=r*r-1e-8)continue;
        if(d2<1e-12){dx=0;dz=1;}
        const push=r/Math.hypot(dx,dz)-1;
        p.x+=dx*push;p.z+=dz*push;stuck=true;
      }
      if(!stuck)break;
    }
  }
  let vx=0,vz=0;
  function stop(){vx=vz=0;}
  function move(dt,p){
    const down=k=>+keys.has(k);
    const turn=down('ArrowLeft')-down('ArrowRight');
    p.yaw+=turn*1.6*dt;
    const front=+(keys.has('KeyW')||keys.has('ArrowUp'))-+(keys.has('KeyS')||keys.has('ArrowDown'))-joy.y;
    const side=down('KeyD')-down('KeyA')+joy.x;
    const mag=Math.hypot(side,front),go=mag>.05;
    if(!go&&Math.abs(vx)+Math.abs(vz)<.002){
      stop();
      // A vertical descent can reach a seated figure with no lateral input.
      if((p.flying||!p.onGround)&&p.feet<5.3&&seatCells.has(key(cell(p.x),cell(p.z))))resolve(p);
      return;
    }
    const running=controls404.fast();
    const speed=go?(p.flying?(running?14:FLY_SPEED):running?8:3.6)/Math.max(1,mag):0;
    const s=Math.sin(p.yaw),c=Math.cos(p.yaw);
    const tx=(c*side-s*front)*speed,tz=(-s*side-c*front)*speed;
    // Integrate the exponential over the frame, including the first and last
    // partial stride. Covers the same distance at 30 and 120 frames/second.
    const tau=reduceMotion?0:(go?.061:.043);
    const k=tau?1-Math.exp(-dt/tau):1;
    const dx=tx*dt+(vx-tx)*tau*k,dz=tz*dt+(vz-tz)*tau*k;
    vx+=(tx-vx)*k;vz+=(tz-vz)*k;
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16));
    for(let i=0;i<n;i++){
      p.x=clamp(p.x+dx/n,-288,288);p.z=clamp(p.z+dz/n,sanctuarySite404.north,456);
      resolve(p);
    }
  }
  function landing(x,z,h){
    if(Math.abs(z-THRONE.z)<20*sanctuarySite404.scale&&Math.abs(x)<sanctuarySite404.side+20*sanctuarySite404.scale)for(const o of plinths404.stands){
      const k=o.scale.x;
      if(h>=9*k-.15&&Math.hypot(x-o.position.x,z-o.position.z)<17.12*k+.24)return 9*k;
    }
  }
  return {move,stop,resolve,landing};
})();
