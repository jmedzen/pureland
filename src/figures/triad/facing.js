// The three principal figures always face the visitor. Each one turns on
// the upright axis of its own seat, left or right only, with its light and
// emanations behind it. Seats, canopy and banners keep still.
const facing408=(()=>{
  const PI=Math.PI,yaw={buddha:0,guanyin:0,shizhi:0},speed={buddha:0,guanyin:0,shizhi:0};
  const seen=new THREE.Vector3(NaN,0,0);
  let last=null;
  const wrap=a=>a-2*PI*Math.round(a/(2*PI));
  function apply(){
    for(const h of holy)h.grp.rotation.y=yaw[h.key];
  }
  function update(t){
    const eye=camera.position;
    const dt=last===null?0:Math.max(0,Math.min(.1,t-last));last=t;
    // Arriving somewhere at once: they already look this way.
    const arrived=!(seen.distanceToSquared(eye)<144);
    seen.copy(eye);
    let turning=false;
    for(const h of holy){
      const ring=h.halo.children.find(o=>o.name==='圓光化佛');
      if(ring)emanation408.update(ring,Math.hypot(eye.x-h.x,eye.y-h.y-.5*h.H,eye.z-h.z)-.5*h.H);
      const k=h.key,dx=eye.x-h.x,dz=eye.z-h.z,d=Math.hypot(dx,dz);
      // Straight above the crown there is no direction to turn to. Ease out
      // well before that, and keep the last bearing.
      const near=Math.max(0,Math.min(1,(d/h.H-.07)/.2)),heed=near*near*(3-2*near);
      const gap=wrap(Math.atan2(dx,dz)-yaw[k]);
      if(arrived){
        if(d>.01*h.H)yaw[k]=wrap(yaw[k]+gap);
        speed[k]=0;
      }else if(dt>0){
        // A critically damped turn: it gathers, follows and comes to rest
        // without overshoot. At most 80 degrees a second.
        for(let n=0;n<2;n++){
          const s=dt/2,want=wrap(Math.atan2(dx,dz)-yaw[k])*heed;
          speed[k]+=(7.3*want-5.4*speed[k])*s;
          speed[k]=Math.max(-1.4,Math.min(1.4,speed[k]));
          yaw[k]=wrap(yaw[k]+speed[k]*s);
        }
        if(Math.abs(gap)*heed<.0004&&Math.abs(speed[k])<.0004)speed[k]=0;
        else turning=true;
      }
    }
    apply();
    if(arrived)MIRROR.invalidate();
    state.turning=turning;
  }
  const state={turning:false,yaw};
  return {update,apply,state};
})();
