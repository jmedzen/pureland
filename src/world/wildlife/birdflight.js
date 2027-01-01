// Flight corridors use the same row trees, sandalwoods and garden groves
// as the renderer. The birds keep their original wingbeats and cruise speeds.
const birdFlight404=(()=>{
  const {sin,cos,atan2,min,max,sqrt,floor,PI}=Math;
  const cells=new Map(),occupied=new Set(),cell=x=>floor(x/20),key=(x,z)=>x*512+z;
  const clear=new THREE.Vector3(),step=new THREE.Vector3();
  const slope=.32,run=25;
  // Two galleries and the way between them, as a row of three discs.
  let gallery=null,discs=[];
  const turn=(from,to)=>atan2(sin(to-from),cos(to-from));
  // The crest of the net is 9.945 tree units high. The slope is shallower
  // than the climb available at 7 m/s, so no sudden lift is needed in flight.
  function altitude(x,z,b){
    const nearby=cells.get(key(cell(x),cell(z)));
    let height=0;
    if(nearby)for(const p of nearby){
      const dx=p.x-x,dz=p.z-z;
      height=max(height,p.top-slope*max(0,sqrt(dx*dx+dz*dz)-p.crest));
    }
    return height+b.spread;
  }
  // Clearance along a horizontal approach. A straight descent cannot pass
  // through a tower to reach a perch on the other side of its roof.
  function clearance(p,x,z,dx,dz,length){
    const u=p.x-x,v=p.z-z,d=max(0,min(length,u*dx+v*dz));
    const a=u-d*dx,b=v-d*dz;
    return sqrt(a*a+b*b)-p.r;
  }
  // Closest point on the line that joins the two halls.
  const beside=x=>max(-gallery.reach,min(gallery.reach,x));
  function outside(p,spread){
    if(!gallery)return;
    const x=beside(p.x),dx=p.x-x,dz=p.z-gallery.z;
    const d=sqrt(dx*dx+dz*dz),r=gallery.r+spread+13;
    if(d<r){
      p.x=x+(d?dx/d*r:0);
      p.z=gallery.z+(d?dz/d:1)*r;
    }
  }
  function steer(b,rate){
    if(!gallery)return rate;
    const dx=beside(b.pos.x)-b.pos.x,dz=gallery.z-b.pos.z;
    const range=gallery.r+b.spread+12;
    if(dx*dx+dz*dz>range*range)return rate;
    const s=sin(b.heading),c=cos(b.heading);
    // At maximum speed a 0.7 rad/s bank has a 10 m turn radius.
    if(dx*s+dz*c<=0)return rate;
    return dx*c-dz*s>0?-.7:.7;
  }
  function prepare(sets,perches,flock){
    const sites=[];
    if(typeof poolTower404!=='undefined'){
      // A circle through the four outer eaves, with space for the finials.
      const {x,z}=poolTower404,r=Math.hypot(18.6,16.3)+.46;
      gallery={reach:x,z,r};
      discs=[-x,0,x].map(x=>({x,z,r}));
    }
    for(const list of sets)for(const [x,y,z,s] of list){
      const p={x,z,top:y+10.08*s,crest:2.5*s,r:5.98*s};
      sites.push(p);
      const R=p.crest+p.top/slope;
      for(let i=cell(x-R);i<=cell(x+R);i++)for(let j=cell(z-R);j<=cell(z+R);j++){
        const hash=key(i,j);
        if(!cells.has(hash))cells.set(hash,[]);
        cells.get(hash).push(p);
      }
    }
    for(const b of flock){
      b.spread=b.sp.size*max(.98,b.sp.span)+.245;
      outside(b.pos,b.spread);
      b.pos.y=max(b.pos.y,altitude(b.pos.x,b.pos.z,b)+.74);
    }
    // Check both the approach and departure along each radial line. A
    // finial under branches can remain visible without being a safe roost.
    sites.push(...discs);
    for(const c of perches){
      const {x,z}=c.p;
      if(c.kind==='tree'){
        if(gallery)c.lines[0].room=Math.hypot(x-beside(x),z-gallery.z)-gallery.r-12;
        continue;
      }
      const near=sites.filter(p=>Math.abs(p.x-x)<run+p.r+4&&Math.abs(p.z-z)<run+p.r+4);
      c.lines=[];
      for(let i=0;i<24;i++){
        const yaw=i*PI/12,dx=sin(yaw),dz=cos(yaw);
        let room=Infinity;
        for(const p of near)room=min(room,clearance(p,x,z,dx,dz,run));
        room-=.11; // the largest bird pivots 0.101 m around its toes
        if(room>.94)c.lines.push({dx,dz,room,yaw});
      }
    }
  }
  function roost(tr,perches){
    // The topmost ring of the actual pearl net supports three outward
    // takeoff bearings. Keep the original three sockets for each crown.
    for(const [i,p] of tr.perch.entries()){
      const yaw=(.5+5*i)*PI/8,dx=sin(yaw),dz=cos(yaw);
      p.set(tr.x+1.132*tr.s*dx,9.677*tr.s,tr.z+1.132*tr.s*dz);
      perches.push({p,kind:'tree',busy:null,crown:tr,lines:[{dx,dz,yaw,room:Infinity}]});
    }
  }
  function climb(b,vy){
    const low=altitude(b.pos.x,b.pos.z,b);
    return min(2.5,max(vy,(low+.78-b.pos.y)*3.3));
  }
  function choose(b,perches){
    let best=null,line=null,nearest=119;
    const roof=Math.random()<.25;
    for(let i=0;i<16;i++){
      const c=perches[floor(Math.random()*perches.length)];
      if(c.busy||occupied.has(c.crown)||roof&&c.kind!=='roof')continue;
      if(c.kind==='tree'&&(b.sp.tailType==='train'||b.si===0))continue;
      const d=c.p.distanceTo(b.pos);
      if(d<12||d>=nearest)continue;
      let score=-Infinity;
      for(const l of c.lines){
        if(l.room<b.spread)continue;
        const facing=l.dx*(b.pos.x-c.p.x)+l.dz*(b.pos.z-c.p.z);
        if(facing<=score||facing<-.18*d)continue;
        if(gallery){
          const ahead=c.crown?3.6:min(17,d*.54);
          const x=c.p.x+l.dx*ahead-b.pos.x,z=c.p.z+l.dz*ahead-b.pos.z;
          const len=sqrt(x*x+z*z)||1;
          if(discs.some(p=>clearance(p,b.pos.x,b.pos.z,x/len,z/len,len)<b.spread+.3))continue;
        }
        score=facing;best=c;line=l;nearest=d;
      }
    }
    if(!best)return false;
    best.busy=b;if(best.crown)occupied.add(best.crown);
    b.perch=best;b.line=line;
    const ahead=best.crown?3.6:min(17,nearest*.54);
    const p=best.p;
    const v=b.approach=new THREE.Vector3(p.x+line.dx*ahead,p.y,p.z+line.dz*ahead);
    v.y=max(p.y+(best.crown?2.6:7.5),altitude(v.x,v.z,b)+.91);
    return true;
  }
  function grip(b,target,approaching){
    // The inner toes straddle the support. Their midpoint lies 65 mm in
    // front of the local origin. Pivot on that point while looking around.
    const {p,kind,crown}=b.perch,S=b.sp.size;
    const r=S*(b.si===0?.038:.045),back=.065*S;
    target.copy(p);
    target.x+=back*(approaching?b.line.dx:-sin(b.heading));
    target.z+=back*(approaching?b.line.dz:-cos(b.heading));
    if(crown){
      const R=.054*crown.s;
      target.y+=sqrt(max(0,R*R-r*r))-R;
    }else if(kind==='rail'){
      // Two facets of the closed lapis bud in gates.js. The metal tip
      // rises between the toes, so neither foot floats on its apex.
      target.y=1.27+(.047-r)*(r<.047?.074/.029:.065/.045);
    }
    target.y+=.383*S;
    return target;
  }
  function aim(b,target){
    if(b.approach&&b.pos.distanceTo(b.approach)<.02)b.approach=null;
    if(b.approach)return target.copy(b.approach);
    return grip(b,target,true);
  }
  function advance(b,target,distance){
    step.subVectors(target,b.pos).normalize().multiplyScalar(distance);
    if(b.approach){
      clear.copy(b.pos).add(step);
      const rise=altitude(clear.x,clear.z,b)-b.pos.y;
      // If a second tree lies on the route, spend part of the same stride
      // climbing over it. The final descent has its own clear corridor.
      if(step.y<rise){
        const up=min(distance,rise);
        const s=sqrt(max(0,distance*distance-up*up)/max(1e-10,step.x*step.x+step.z*step.z));
        step.set(step.x*s,up,step.z*s);
      }
    }
    b.pos.add(step);
    if(!b.approach){
      const f=1-min(1,b.pos.distanceTo(target)/(1.65*b.sp.size));
      b.fold=f*f*(3-2*f);
    }
  }
  function turnOut(b,dt){
    if(b.t>b.tState-2.1)b.heading+=max(-2.4*dt,min(2.4*dt,turn(b.heading,b.line.yaw)));
    grip(b,b.pos,false);
  }
  function leave(b){
    const {dx,dz,yaw}=b.line;
    occupied.delete(b.perch.crown);
    // Carry the climb along the inspected aisle before resuming free turns.
    b.wp=b.perch.crown?null:new THREE.Vector3(b.pos.x+dx*run,20,b.pos.z+dz*run);
    b.heading=yaw;
  }
  return {prepare,roost,climb,choose,aim,advance,turnOut,leave,altitude,steer,outside};
})();

// places a bird may alight: the tops of tree crowns, the jewel finials of the railings, the ridges of halls (found once by looking down at them)
const PERCH = []; window.__PERCH = PERCH;
let perchReady = false;
function buildPerches() {
  perchReady = true;
  for (const tr of trees) if (tr.perch && Math.hypot(tr.x, tr.z) < 170) birdFlight404.roost(tr,PERCH);
  for (const p of RAIL_PERCH) PERCH.push({ p, kind: 'rail', busy: null });
  const rc = new THREE.Raycaster(); rc.far = 400;
  for (const h of HALL_PERCH) {
    rc.set(new THREE.Vector3(h.x, 200, h.z), new THREE.Vector3(0, -1, 0));
    const hit = rc.intersectObject(h.mesh, false)[0];
    if (hit && hit.point.y > 2) PERCH.push({ p: hit.point.clone().add(new THREE.Vector3(0, 0.02, 0)), kind: 'roof', busy: null });
  }
  birdFlight404.prepare(realm402.treeSets,PERCH,birds);
}
const _bd = new THREE.Object3D(), _bv = new THREE.Vector3(), _be = new THREE.Euler(0, 0, 0, 'YXZ');
const birdMeshes404 = new Set(birds.map(b=>b.mesh));
let _birdLast = 0;
window.__simBirds = (sec) => { for (let k = 0; k < sec * 20; k++) updateBirds(_birdLast + 0.05); return birds.map(b => b.state + (b.perch ? ':' + b.perch.kind : '')).join(' ') + ' halls=' + HALL_PERCH.length + ' hd=' + HALL_PERCH.slice(0, 5).map(h => Math.round(Math.hypot(h.x, h.z))).join(',') + ' perches=' + PERCH.length + ' kinds=' + JSON.stringify(PERCH.reduce((m, q) => (m[q.kind] = (m[q.kind] || 0) + 1, m), {})); };
function updateBirds(t) {
  if (!perchReady) buildPerches();
  const dt = Math.min(0.1, Math.max(0, t - _birdLast)); _birdLast = t;
  const R = (a, b) => a + Math.random() * (b - a);
  for (const b of birds) {
    b.t += dt; const S = b.sp.size;
    if (b.state === 'fly') {
      // wander between waypoints on smooth curves; climb with strong beats, glide down with wings held
      if (!b.wp || b.pos.distanceTo(b.wp) < 6) {
        b.wp = new THREE.Vector3(R(-150, 150), R(6, 24), R(-140, 160));
        birdFlight404.outside(b.wp,b.spread);
      }
      const want = Math.atan2(b.wp.x - b.pos.x, b.wp.z - b.pos.z);
      let dh = want - b.heading; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      const turn = birdFlight404.steer(b,Math.max(-0.7, Math.min(0.7, dh * 1.2))); b.heading += turn * dt;
      const vy = birdFlight404.climb(b, Math.max(-2.5, (b.wp.y - b.pos.y) * 0.4));
      b.speed += (R(4, 7) - b.speed) * dt * 0.2;
      b.pos.x += Math.sin(b.heading) * b.speed * dt; b.pos.z += Math.cos(b.heading) * b.speed * dt; b.pos.y += vy * dt;
      b.bank += (-turn * 0.9 - b.bank) * Math.min(1, dt * 3); b.pitch += (-vy * 0.12 - b.pitch) * Math.min(1, dt * 2);
      const glide = vy < -0.6 || (Math.sin(t * 0.37 + b.i * 2.1 + b.si) > 0.55 && vy < 0.5);
      b.amp += ((glide ? 0.08 : 0.75) - b.amp) * Math.min(1, dt * 2);
      b.ph += dt * (S > 1.3 ? 5.5 : 8.5) * (glide ? 0.5 : 1);
      b.fold += (0 - b.fold) * Math.min(1, dt * 4); b.fan += (0 - b.fan) * Math.min(1, dt * 3);
      if (b.t > b.tState && PERCH.length) {   // time to rest: pick a free perch not too far
        if (birdFlight404.choose(b, PERCH)) { b.state = 'land'; b.t = 0; } else b.tState += 5;
      }
    } else if (b.state === 'land') {
      // approach, slow, flare with wings spread and quick beats, settle
      const tgt = birdFlight404.aim(b, _bv);
      const d = b.pos.distanceTo(tgt);
      const want = Math.atan2(tgt.x - b.pos.x, tgt.z - b.pos.z);
      let dh = want - b.heading; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      b.heading += Math.max(-1.5, Math.min(1.5, dh * 2.5)) * dt;
      const sp = b.approach ? 6 : Math.min(6, 0.6 + d * 0.6); b.speed += (sp - b.speed) * Math.min(1, dt * 2);
      const step = Math.min(d, b.speed * dt * (Math.abs(dh) < 1.2 ? 1 : 0.4));
      birdFlight404.advance(b, tgt, step);
      const flaring = !b.approach && d < 4;
      b.bank *= 0.9; b.pitch += ((flaring ? 0.6*(1-b.fold) : 0) - b.pitch) * Math.min(1, dt * 3);
      b.amp += ((flaring ? 0.9 : 0.3) - b.amp) * Math.min(1, dt * 3); b.ph += dt * (flaring ? 12 : 7);
      if (!b.approach && d <= step) { b.pos.copy(tgt); b.state = 'perch'; b.t = 0; b.tState = R(8, 22); b.speed = 0; }
    } else if (b.state === 'perch') {
      // fold the wings, look about, preen now and then; the peacock sometimes spreads its train
      b.pitch *= 0.9; b.bank *= 0.9; b.amp = 0;
      b.fold += (1 - b.fold) * Math.min(1, dt * 3);
      b.lookT -= dt;
      if (b.lookT <= 0) { const r = Math.random(); b.look = r < 0.15 ? [R(-0.6, 0.6), 0.9] : [R(-1.1, 1.1), R(-0.2, 0.25)]; b.lookT = R(0.6, 2.5); if (Math.random() < 0.1 && b.t < b.tState - 2.1) b.heading += R(-1, 1); }
      if (b.sp.tailType === 'train') b.fan += ((Math.sin(b.t * 0.3) > 0.2 ? 1 : 0) - b.fan) * Math.min(1, dt * 1.2);
      birdFlight404.turnOut(b, dt);
      if (b.t > b.tState) { birdFlight404.leave(b); b.state = 'takeoff'; b.t = 0; b.perch.busy = null; b.perch = null; b.look = [0, 0]; b.tState = R(10, 30); }
    } else if (b.state === 'takeoff') {
      b.fold += (0 - b.fold) * Math.min(1, dt * 6); b.fan += (0 - b.fan) * Math.min(1, dt * 4);
      b.amp = 1.0; b.ph += dt * 13; b.speed += (5 - b.speed) * dt * 1.5;
      b.pos.y += dt * 2.6; b.pos.x += Math.sin(b.heading) * b.speed * dt; b.pos.z += Math.cos(b.heading) * b.speed * dt;
      b.pitch += (-0.35 - b.pitch) * Math.min(1, dt * 3);
      if (b.t > 1.6) { b.state = 'fly'; b.t = 0; }
    }
    const PQ = window.__birdPose && window.__birdPose.find(q => q.si === b.si && q.i === b.i);
    if (PQ) { b.pos.set(PQ.x, PQ.y, PQ.z); b.heading = PQ.h || 0; b.fold = PQ.fold || 0; b.amp = PQ.amp || 0; b.ph = PQ.ph || 0; b.fan = PQ.fan || 0; b.bank = PQ.bank || 0; b.pitch = PQ.pitch || 0; b.look = PQ.look || [0, 0]; b.state = 'pose'; }
    b.yaw += (b.look[0] - b.yaw) * Math.min(1, dt * 5); b.dip += (b.look[1] - b.dip) * Math.min(1, dt * 5);
    _be.set(b.pitch, b.heading, b.bank); _bd.position.copy(b.pos); _bd.quaternion.setFromEuler(_be); _bd.scale.setScalar(S);
    _bd.updateMatrix(); b.mesh.setMatrixAt(b.i, _bd.matrix);
    b.anim.setXYZW(b.i, b.ph, b.amp, b.fold, b.fan); b.mesh.geometry.attributes.aLook.setXY(b.i, b.yaw, b.dip);
  }
  for (const m of birdMeshes404) { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.aAnim.needsUpdate = true; m.geometry.attributes.aLook.needsUpdate = true; }
}
