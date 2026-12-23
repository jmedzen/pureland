// Play the stops of one main sight in turn. The camera flies between two
// stops only along a path in tourPaths404, which tour-paths.cjs has checked
// against the installed geometry. Every other change is a dissolve, so the
// view never passes through a building, a statue or a tree. Any movement
// key, click or touch gives the visitor the world back at that very place.
const tour404=(()=>{
  const el=id=>document.getElementById(id);
  const bar=el('tour404'),name=el('tourName404'),count=el('tourCount404'),veil=el('tourVeil404');
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),{lerp,clamp}=THREE.MathUtils;
  const smooth=u=>u*u*u*(u*(6*u-15)+10);
  const REST=6.4;                        // seconds at a stop, once arrived
  let run=null,settle=9,readSutra=null;
  const eyeOf=d=>V(d.x,(d.y||d.floor||0)+EYE,d.z);
  const aimOf=(yaw,pitch)=>V(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
  const short=a=>Math.atan2(Math.sin(a),Math.cos(a));

  // A checked path only counts while both of its ends are where they were
  // checked. A phone frames some stops elsewhere and may have its own path.
  function route(a,b,eye){
    const end=eyeOf(b);
    for(const [key,back] of [[a.key+'>'+b.key,false],[b.key+'>'+a.key,true]]){
      for(const flat of tourPaths404[key]||[]){
        const points=[];
        for(let i=0;i<flat.length;i+=3)points.push(V(flat[i],flat[i+1],flat[i+2]));
        if(back)points.reverse();
        const slack=clamp(.07*points[0].distanceTo(points.at(-1)),.04,.5);
        if(points[0].distanceTo(eye)>slack||points.at(-1).distanceTo(end)>slack)continue;
        points[0].copy(eye);points[points.length-1].copy(end);
        return points;
      }
    }
    return null;
  }
  // Two views of one thing nearly cross at it. Hold that point in the frame
  // on the way. Views of different things simply turn from one to the other.
  function shared(from,to){
    if(Math.max(Math.abs(from.pitch),Math.abs(to.pitch))>1.2)return null;
    const p=aimOf(from.yaw,from.pitch),q=aimOf(to.yaw,to.pitch),w=from.eye.clone().sub(to.eye);
    const b=p.dot(q),d=p.dot(w),e=q.dot(w),k=1-b*b;
    if(k<.002)return null;
    const s=(b*e-d)/k,t=(e-b*d)/k,span=from.eye.distanceTo(to.eye);
    if(s<.2*span||t<.2*span||Math.max(s,t)>6*span+4)return null;
    const A=p.multiplyScalar(s).add(from.eye),B=q.multiplyScalar(t).add(to.eye);
    return A.distanceTo(B)<.42*Math.min(s,t)?[A,B]:null;
  }
  function leg(points,to){
    const curve=new THREE.CatmullRomCurve3(points,false,'centripetal');
    curve.arcLengthDivisions=160;
    const length=curve.getLength();
    const from={eye:points[0],yaw:player.yaw,pitch:player.pitch};
    const turn=short(to.yaw-from.yaw),look=shared(from,{eye:points.at(-1),yaw:to.yaw,pitch:to.pitch});
    const time=clamp(Math.max(2.2+.55*Math.sqrt(length),Math.abs(turn)/.55,Math.abs(to.pitch-from.pitch)/.45),2.4,11);
    const at=V(),mark=V();
    return {time,move(u){
      const s=smooth(u);
      curve.getPointAt(s,at);
      let yaw=from.yaw+turn*s,pitch=lerp(from.pitch,to.pitch,s);
      if(look){
        mark.lerpVectors(look[0],look[1],s).sub(at);
        yaw=Math.atan2(-mark.x,-mark.z);pitch=Math.atan2(mark.y,Math.hypot(mark.x,mark.z));
      }
      Object.assign(player,{x:at.x,y:at.y,z:at.z,feet:at.y-EYE,yaw,pitch,vy:0,onGround:false});
      camera.position.copy(at);camera.rotation.set(pitch,yaw,0,'YXZ');
      // Let the focus settle over the last metre rather than on arrival.
      if(u>.5&&at.distanceTo(points.at(-1))<1.1)lens404.aim(to);
    }};
  }
  function paint(){
    const n=run.stops.length;
    name.textContent=run.stops[run.i].name;count.textContent=(run.i+1)+' ／ '+n;
    el('tourBack404').disabled=run.i===0;
  }
  // Keep the last picture over the canvas while the next place draws its
  // first frames, then let it go. It is copied before the browser presents.
  function hold(){
    try{
      const {width:w,height:h}=renderer.domElement,k=Math.min(1,1600/Math.max(w,h));
      veil.width=Math.round(w*k);veil.height=Math.round(h*k);
      veil.getContext('2d').drawImage(renderer.domElement,0,0,veil.width,veil.height);
      veil.classList.add('held404');veil.hidden=false;
    }catch{veil.hidden=true;}
  }
  function unveil(){veil.classList.remove('held404');}
  function dissolve(){
    const me=run;
    me.phase='wait';
    Promise.resolve().then(()=>{
      if(run!==me||me.phase!=='wait')return;
      hold();setTimeout(unveil,240);
      arrive('cut');
    });
  }
  function arrive(by){
    const d=run.stops[run.i];
    settle=by==='cut'?9:0;
    visits402.travel(d,by);
    Object.assign(run,{phase:'rest',age:0,rest:rest404[d.key]||REST});
  }
  function go(i){
    if(!run)return;
    if(i>=run.stops.length){leave(true);return;}
    const a=run.phase==='rest'?run.stops[run.i]:null,b=run.stops[run.i=Math.max(0,i)];
    paint();run.age=0;run.motion=null;run.phase='cut';
    if(!a||a===b||reduceMotion)return;
    if(roam.review.canTurn(a,b)){
      const time=clamp(2+Math.abs(b.angle-a.angle)/.6,2.6,7);
      run.motion={time,move:u=>roam.review.turn(a,b,smooth(u))};
    }else if(flies404(a,b)){
      const points=route(a,b,V(player.x,player.y,player.z));
      if(!points)return;
      roam.review.leave();if(!player.flying)setFlying(true);
      run.motion=leg(points,b);
    }
    if(run.motion){run.phase='move';settle=0;}
  }
  function begin(sight,key){
    leave();
    const i=Math.max(0,sight.stops.findIndex(d=>d.key===key));
    // One view needs no tour, and the offering has its own six chapters.
    if(sight.stops.length===1){visits402.travel(sight.stops[0]);return;}
    if(!started||ritualOn||S6.pg?.lock)return;
    run={sight,stops:sight.stops,i,phase:'cut',age:0,motion:null};
    readSutra=sutraOn;sutraOn=false;card.classList.remove('show','full');
    document.body.classList.add('touring404');bar.hidden=false;paint();
  }
  // Leave the visitor exactly where the camera is.
  function leave(done=false){
    if(!run)return false;
    const {sight,phase}=run;run=null;settle=9;
    sutraOn=readSutra;
    document.body.classList.remove('touring404');bar.hidden=true;unveil();
    if(phase==='move'){
      roam.review.leave();
      // Between two standing places the feet are already on the ground.
      if(player.flying&&player.feet<.06)setFlying(false);
    }
    keys.clear();
    tip(done?'「'+sight.name+'」已看完，可自由漫遊':'已停下巡看，可自由漫遊',2600);
    return true;
  }
  function tick(dt){
    settle+=dt;
    if(!run)return;
    if(ritualOn||S6.pg?.lock||ceremony404.active){leave();return;}
    if(!roam.ready())return;               // settings are open: wait
    run.age+=dt;
    if(run.phase==='cut')dissolve();
    else if(run.phase==='rest'){if(run.age>=run.rest)go(run.i+1);}
    else if(run.phase==='move'){
      const u=Math.min(1,run.age/run.motion.time);
      run.motion.move(u);
      if(u===1)arrive('glide');
    }
  }
  // These change the picture, not the place. Everything else ends the tour
  // and still does its own work, so a step forward is a step forward.
  const calm=new Set(['KeyH','KeyG','KeyL','Equal','Minus','Tab','ShiftLeft','ShiftRight']);
  addEventListener('keydown',e=>{
    if(!run||e.metaKey||e.ctrlKey||e.altKey||e.isComposing||calm.has(e.code)||el('settings404').open)return;
    if(e.target?.closest?.('#tour404,#hud')&&(e.code==='Enter'||e.code==='Space')){e.stopImmediatePropagation();return;}
    leave();
  },true);
  addEventListener('pointerdown',e=>{if(run&&e.target===renderer.domElement)leave();},true);
  el('tourBack404').addEventListener('click',()=>go(run?.i-1));
  el('tourNext404').addEventListener('click',()=>go(run?.i+1));
  el('tourStop404').addEventListener('click',()=>leave());
  Object.assign(visits402.tour,{begin,leave});
  return {begin,leave,go,tick,get active(){return !!run;},get state(){return run&&{sight:run.sight.key,key:run.stops[run.i].key,i:run.i,n:run.stops.length,phase:run.phase,age:run.age,u:run.motion?Math.min(1,run.age/run.motion.time):0};},
    // A lens change after a flight eases in. After a cut it is immediate.
    get zoomRate(){return settle<2.4||run?.phase==='move'?2.6:14;}};
})();
