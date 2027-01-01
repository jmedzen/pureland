// T0365, 345a13: 行者身作紫磨金色，足下亦有七寶蓮華。
// Seven jewels in turn. The next flower rises from the lapis a few steps ahead
// and is open when the visitor reaches it. On a gold road the flowers keep to the
// lapis on either side, so the road itself stays clear.
const footlotus441=mind441.add((()=>{
  const {flowers,glows,motes,smooth,lapis}=mind441,N=LOW?10:18;
  const set=flowers(N+1,{glass:.84,name:'足下七寶蓮華'}),light=glows(N+1),live=[],
    // the wide flower one stands on lies low and open, its level heart under the feet
    bed=flowers(1,{full:true,pod:.62,glass:.86,name:'足下寶蓮 · 立處'});bed.mesh.scale.y=.2;
  let px=0,pz=0,seen=false,travel=0,hx=0,hz=-1,side=1,tone=0,count=0,still=0,walked=0,seat=null;
  const LIFE=8.6;
  function plant(t,x,z,s,wait=0){
    if(live.length>=N)live.shift();
    live.push({x,z,s,at:t+wait,tone:tone++%7,spin:count*2.4,rang:false});count++;
  }
  function ahead(t,speed){
    const reach=4.6+.95*speed;
    // Look sideways from the path until there is open lapis to stand on.
    for(const k of [side,-side])for(const w of [.62,1.05,1.7,2.6,3.6,4.8,6.2]){
      const x=player.x+hx*reach-hz*k*w,z=player.z+hz*reach+hx*k*w;
      if(!lapis(x,z,.5))continue;
      // Large flowers stand farther from the path than small ones.
      const s=.74+.24*Math.min(1,(w-.62)/3)+(count%7===6?.24:0);
      if(live.some(f=>(f.x-x)**2+(f.z-z)**2<(.62*(s+f.s))**2))continue;
      plant(t,x,z,s);side=-k;return true;
    }
    return false;
  }
  // Share the same clear patch with the first, small step imprint.
  // Keep blooms ahead and the trail behind visible through a turn.
  function petalVisibility(x,z){
    const down=smooth(-player.pitch,.814,1.245)*(1-smooth(player.feet,.15,1.89));
    return down ? 1-down*(1-smooth(Math.hypot(x-player.x,z-player.z),1.27,2.72)) : 1;
  }
  function update(t,dt){
    const dx=player.x-px,dz=player.z-pz,d=Math.hypot(dx,dz);px=player.x;pz=player.z;
    const foot=roam.ready()&&!hearing523?.locked&&player.onGround&&!player.flying&&Math.abs(player.feet)<.06;
    if(!seen||d>2.2){seen=true;travel=0;walked=0;still=0;if(seat)seat.end??=t;}
    else if(foot&&d>.0004&&dt>0){
      const speed=Math.min(9,d/dt),k=1-Math.exp(-7*dt);
      hx+=(dx/d-hx)*k;hz+=(dz/d-hz)*k;const l=Math.hypot(hx,hz)||1;hx/=l;hz/=l;
      travel+=d;walked+=d;still=0;
      const stride=1.02+.09*speed;
      if(travel>stride){travel=ahead(t,speed)?0:stride*.6;}
      if(seat&&!seat.end&&Math.hypot(player.x-seat.x,player.z-seat.z)>.9)seat.end=t;
    }else if(foot)still+=dt;
    // Stand for a moment after a walk and a wide flower opens underfoot.
    if(foot&&still>1.1&&walked>1.5&&!seat&&lapis(player.x,player.z,1.2)){
      seat={x:player.x,z:player.z,at:t,tone:tone++%7,end:null};walked=0;
      for(const f of live)if(Math.hypot(f.x-player.x,f.z-player.z)<2.3)f.at=Math.min(f.at,t-LIFE+1.9); // the smaller flowers give way
      motes.gather(t,player.x,.25,player.z,26,2.6,.05,1.7,seat.tone);
    }
    set.begin();light.begin();bed.begin();
    for(let i=live.length-1;i>=0;i--){
      const f=live[i],age=t-f.at;
      if(age>LIFE||age<-1){live.splice(i,1);continue;}
      const go=smooth(age,LIFE-1.9,LIFE),open=reduceMotion?1:smooth(age,.12,1.75);
      const show=smooth(age,0,.75)*(1-go)*petalVisibility(f.x,f.z);
      if(!f.rang&&age>.55){f.rang=true;motes.burst(t,f.x,.16,f.z,7,.4*f.s,.42,.035,2.2,f.tone);}
      if(!f.gone&&go>.02){f.gone=true;motes.burst(t,f.x,.2,f.z,12,.5*f.s,.55,.042,2.6,f.tone);}
      set.put(f.x,-.16+.19*smooth(age,0,.9)+.16*go,f.z,f.s*(.55+.45*smooth(age,0,1.3)),open,show,f.spin+(reduceMotion?0:.5*t*.3),f.tone,null,t*.9+f.spin);
      light.put(f.x,.016,f.z,1.75*f.s,smooth(age,.35,2.4),show*.8,f.spin,f.tone);
    }
    if(seat){
      const age=t-seat.at,go=seat.end?smooth(t,seat.end,seat.end+1.5):0;
      if(go>=1)seat=null;
      else{
        // Looking straight down after a walk puts the pod across the
        // whole view. Let it clear the glass like the inspection stops.
        // Keep the seat alive so it is in bloom when we look back up.
        const close=1-smooth(player.feet,.15,1.89);
        const focus=Math.max(close*smooth(-player.pitch,.565,.988),shaftGlow404.uniforms.uShaftInspect527.value);
        const show=smooth(age,0,1.1)*(1-go)*(1-focus);
        bed.put(seat.x,-.5+.25*smooth(age,0,1.8),seat.z,1.72,.42+.58*smooth(age,.2,2.8),show*.86,.2*t,seat.tone,null,t*.5);
        light.put(seat.x,.018,seat.z,2.6,smooth(age,.8,3.9),show*.75,.2*t,seat.tone);}
    }
    set.end();light.end();bed.end();
  }
  return {update,live,petalVisibility,get seat(){return seat;},get count(){return count;},clear(){live.length=0;seat=null;walked=0;}};
})());
