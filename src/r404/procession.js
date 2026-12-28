// The offering and five notes follow T0360, fascicle two. The three
// bearers, the order chosen by the visitor and the shots are staging.
function homage404(T,flight){
  const {sin,cos,PI,max,min,hypot,atan2}=Math;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const clamp=(x,a,b)=>max(a,min(b,x));
  const el=id=>document.getElementById(id+'404');
  const panel=el('homage'),button=el('stepVow'),pause=el('rest'),auto=el('follow'),sound=el('chant');
  const title=el('verse'),line=el('poem'),part=el('chapter'),skip=el('skipVow');
  const pick=el('dedicate'),again=el('repeat'),exit=el('exitVow');
  const gifts=gift404(T,flight),per=flight.travellers.length/10;
  const people=['阿彌陀佛','觀世音菩薩','大勢至菩薩'];
  const pilgrims=[flight.hero,flight.pensive,flight.travellers[per*6]];
  // Stage the long shots in the sanctuary's drawing coordinates. Portraits
  // use the bearer as their frame of reference. Allow less growth for a
  // visitor than for a principal statue to keep the three seats dominant.
  const {x:X,z:Z,scale,side}=sanctuarySite404,bearer=Math.sqrt(scale);
  const stageAt=(v,x,y,z)=>v.set(X+x*scale,y*scale,Z+z*scale);
  const grove=[-1,1].map(sign=>{
    const dist=p=>hypot(p.x-X-26*sign*scale,p.z-Z-42*scale);
    return trees.reduce((a,b)=>dist(a)<dist(b)?a:b);
  });
  const actors=['buddha','guanyin','shizhi'].map((k,i)=>{
    const s=i===0?0:i===1?1:-1;
    const seat=holy.find(h=>h.key===k),offset=(seat.x-X)/scale;
    return {seat,tr:pilgrims[i],s,flower:V(),origin:V(),
      pitch:0,angle:0,size:1,bow:0,lift:0,rise:-1,attention:0,done:false,
      launch:stageAt(V(),-7+.69*offset,i?54:48,i?125:109),
      landing:stageAt(V(),.613*offset,i?18.8:22.5,i?47:51.5),
      button:el('vow'+i)};
  });
  const state={stage:'',age:0,paused:false,auto:false,chosen:0,offered:0,wind:0};
  const {hero}=flight;
  let stopRain=null,shot='',peal=0,lastTime=0,viewYaw=0,viewPitch=0,drag=null;
  const times={approach:12,giving:8.2,blessing:14,return:10};
  const chapter=['天妙華','十方來覲','奉華供養','風動寶樹','華雨遍滿','禮成'];
  const numerals=['一','二','三','四','五','六'];
  function caption(i,text,action,heading){
    title.textContent=heading||chapter[i];
    part.textContent='供養　'+numerals[i]+' ／ 六';
    line.textContent=text;
    button.hidden=!action;el('call').textContent=action||'';
    el('keyVow').textContent=bindings404.label('KeyE');
    pick.hidden=state.stage!=='offer';
    again.hidden=state.stage!=='complete';
    skip.hidden=!times[state.stage];
    pause.hidden=state.stage==='complete';
    for(const a of actors){
      a.button.disabled=a.done;
      a.button.setAttribute('aria-label',people[actors.indexOf(a)]+(a.done?'　已供養':'　奉華供養'));
    }
    if(document.activeElement&&document.activeElement!==document.body&&document.activeElement.closest?.('[hidden]'))document.activeElement.blur();
  }
  function toggles(){
    pause.setAttribute('aria-pressed',String(state.paused));pause.textContent=state.paused?'繼續':'暫停';
    auto.setAttribute('aria-pressed',String(state.auto));auto.textContent=state.auto?'自動中':'自動';
    sound.setAttribute('aria-pressed',String(audio.on));sound.textContent=audio.on?'靜音':'開聲';
  }
  function notes(name,spot,index){
    if(audio.on)audio.echo404?.(name,spot.x,spot.z,index,spot.y);
  }
  function set(stage){
    state.stage=stage;state.age=0;state.wind=0;peal=0;
    state.paused=false;viewYaw=viewPitch=0;drag=null;
    const spot=actors[state.chosen].tr.p;
    if(stage==='invite'){
      caption(0,'各齎天妙華，寶香無價衣','隨蓮赴會');
    }else if(stage==='approach'){
      notes('bell',hero.p,0);
      caption(1,'乘蓮而來，遙見三聖');
    }else if(stage==='offer'){
      caption(2,state.offered?'再捧一華，供養三聖':'請選一位，奉上掌中妙華');
    }else if(stage==='giving'){
      caption(2,'一心奉獻　'+people[state.chosen],null,'捧華作禮');
      notes('bell',spot,2*state.chosen+1);
    }else if(stage==='breath'){
      caption(3,'三華已獻，靜聽寶樹和鳴','引微風');
    }else if(stage==='blessing'){
      caption(3,'微風徐動，樹間響起五音');
      notes('tree',grove[0],1);
    }else if(stage==='farewell'){
      caption(4,'天雨妙華，遍覆寶地','禮謝三聖');
    }else if(stage==='return'){
      caption(4,'一一華中，光明無量',null,'禮謝而還');
      notes('chime',hero.p,4);
    }else if(stage==='complete'){
      caption(5,'願以此功德，普及於一切','回到華座');
      notes('bell',THRONE,0);
    }
    toggles();
  }
  function cleanup(){
    if(!state.stage)return;
    if(stopRain)stopRain();stopRain=null;
    for(const a of actors){a.tr.vow=a.tr.bow=0;a.done=false;a.bow=a.lift=0;a.rise=-1;}
    gifts.clear();flight.sample(simT);
    Object.assign(state,{stage:'',age:0,paused:false,chosen:0,offered:0,wind:0});
    document.body.classList.remove('dedication404');
    panel.hidden=true;shot='';drag=null;
    camera.fov=64;camera.updateProjectionMatrix();lens404.aim(null);lens404.reset();
    MIRROR.invalidate();RT.reset=true;
  }
  function select(d){
    cleanup();
    if(d?.key!=='homage')return;
    state.auto=false;lastTime=simT;
    panel.hidden=false;document.body.classList.add('dedication404');
    set('invite');
  }
  function leave(){
    if(!state.stage)return;
    cleanup();
    visits402.travel(roam.stops.find(d=>d.key==='thrones'));
    if(window.location?.hash==='#view=homage'){
      try{history.replaceState(null,'','#view=thrones');}catch{}
    }
  }
  function next(){
    if(state.stage==='approach')set('offer');
    else if(state.stage==='giving'){
      const a=actors[state.chosen];a.done=true;a.rise=1;
      set(++state.offered===3?'breath':'offer');
    }else if(state.stage==='blessing')set('farewell');
    else if(state.stage==='return')set('complete');
  }
  function action(i){
    if(!state.stage)return;
    if(state.paused){state.paused=false;toggles();return;}
    if(state.stage==='invite')set('approach');
    else if(state.stage==='offer'){
      i=i??actors.findIndex(a=>!a.done);
      if(!actors[i]||actors[i].done)return;
      state.chosen=i;set('giving');
    }else if(state.stage==='breath')set('blessing');
    else if(state.stage==='farewell')set('return');
    else if(state.stage==='complete')leave();
  }
  const togglePause=()=>{
    if(!state.stage||state.stage==='complete')return;
    state.paused=!state.paused;toggles();
  };
  function bypass(){
    const duration=times[state.stage];
    if(!duration)return;
    // Resolve the final pose, gift and light cues even if the whole shot
    // was skipped before the first frame.
    state.age=duration;choreograph(simT);effects(simT);next();
  }
  actors.forEach((a,i)=>a.button.addEventListener('click',()=>action(i)));
  button.addEventListener('click',()=>action());
  exit.addEventListener('click',leave);
  skip.addEventListener('click',bypass);
  pause.addEventListener('click',togglePause);
  again.addEventListener('click',()=>select({key:'homage'}));
  sound.addEventListener('click',()=>{
    soundBtn.click();
    if(!audio.ctx){audio.on=false;soundBtn.textContent='聲音：關';soundBtn.setAttribute('aria-pressed','false');}
    else if(audio.on){audio.ctx.resume();notes('bell',hero.p,0);}
    toggles();
  });
  auto.addEventListener('click',()=>{
    state.auto=!state.auto;state.paused=false;toggles();
    if(state.auto&&state.stage!=='complete')action();
  });
  addEventListener('keydown',e=>{
    if(!state.stage||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
    e.stopImmediatePropagation();
    if(e.code==='Tab'||((e.code==='Enter'||e.code==='Space')&&e.target?.tagName==='BUTTON'&&panel.contains(e.target)))return;
    e.preventDefault();
    if(e.repeat)return;
    if(e.code==='Escape')leave();
    else if(controls404.action(e.code)==='KeyE'||e.code==='Enter')action();
    else if(e.code==='Space')togglePause();
    else if(e.code==='ArrowRight')bypass();
    else if(state.stage==='offer'&&/^Digit[1-3]$/.test(e.code))action([2,0,1][+e.code.slice(-1)-1]);
  },true);
  // Drag to look around during a shot. Tapping a person in the wide view
  // offers the flower directly, including on touch screens.
  canvas.addEventListener('pointerdown',e=>{
    if(!state.stage||e.button>0||drag)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:viewYaw,pitch:viewPitch};
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(hypot(dx,dy)<6)return;
    const scale=camera.fov*.015/innerHeight;
    viewYaw=clamp(drag.yaw-dx*scale,-1.23,1.23);
    viewPitch=clamp(drag.pitch-dy*scale,-.81,.81);
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const {x,y}=drag;drag=null;
    if(state.stage!=='offer'||hypot(e.clientX-x,e.clientY-y)>7)return;
    const r=canvas.getBoundingClientRect();
    const v=V((x-r.left)*2/r.width-1,1-(y-r.top)*2/r.height,.3).unproject(camera).sub(camera.position).normalize();
    if(v.z>-.06)return;
    const t=(THRONE.z-camera.position.z)/v.z;
    const point=camera.position.clone().addScaledVector(v,t);
    actors.forEach(({seat},i)=>{
      if(hypot(point.x-seat.x,(point.y-seat.y-.44*seat.H)*.55)<seat.H*.61)action(i);
    });
  });
  canvas.addEventListener('pointercancel',()=>{drag=null;});
  canvas.addEventListener('dblclick',()=>{viewYaw=viewPitch=0;});
  function choreograph(t){
    const {stage:k,age,chosen}=state;
    const close=k==='return'||k==='complete';
    const parting=close?smooth((age-2.3)/8):0;
    const atRest=k!=='approach'&&k!=='invite';
    const pace=reduceMotion?0:1;
    for(const [i,a] of actors.entries()){
      const {tr,s}=a;
      const u=atRest?1:k==='invite'?0:smooth(age/times.approach);
      tr.p.lerpVectors(a.launch,a.landing,u);
      tr.p.y+=sin(u*PI)*6.4*scale;
      tr.p.x+=sin(u*PI)*(s*2.3-3.4)*scale;
      tr.s=(i?6.64:7.56)*bearer;
      tr.vow=i+1;
      const offering=k==='giving'&&i===chosen;
      tr.bow=a.bow=offering?smooth(age/1.86)*(1-smooth((age-3.73)/2.46)):
        k==='return'?smooth(age/1.46)*(1-smooth((age-2.44)/1.75)):0;
      a.attention=offering?smooth(age/.721)*(1-smooth((age-3.92)/1.45)):
        k==='return'?smooth(age/.89)*(1-smooth((age-2.12)/1.64)):0;
      a.lift=offering?smooth((age-.73)/1.8)*(1-smooth((age-3.63)/2.57)):0;
      a.rise=a.done?1:offering?clamp((age-2.84)/4.14,-1,1):-1;
      if(k==='complete')tr.s=.0001;
      else if(close){
        tr.p.x+=parting*(s*10+6)*scale;
        tr.p.y+=parting*54*scale;
        tr.p.z+=parting*45*scale;
        tr.s*=1-.43*parting;
      }
      if(!offering)tr.p.y+=.091*pace*sin(t*.76+i)*smooth((k==='approach'?12-age:age)/1.4);
      flight.aim(tr);
    }
    // Keep the rest of the procession on their running paths. Clear the
    // foreground and the aisle around the three lowered seats, then let
    // those distant visitors reappear at the far edge of the sanctuary.
    for(const tr of flight.travellers){
      if(tr.vow)continue;
      const p=tr.p,x=(p.x-X)/scale,z=(p.z-Z)/scale;
      const aisle=max(Math.abs(x)-42,p.y/scale-46,z-67,8-z);
      let keep=smooth(aisle/18);
      for(const a of actors)keep=min(keep,smooth((p.distanceTo(a.tr.p)-1.8*a.tr.s)/(1.6*tr.s+8)));
      tr.s=max(.0001,tr.s*keep);
    }
    gifts.present(actors,t,k==='complete'?.0001:1-smooth((parting-.57)/.42));
    if(k==='complete')gifts.clear();
  }
  function effects(t){
    const {age,stage:k,chosen}=state;
    if(k==='giving'){
      if(age>=2.84&&peal<1){notes('window',actors[chosen].tr.p,chosen);peal=1;}
      if(age>=6.92&&peal<2){
        notes('bell',actors[chosen].seat,chosen*2+2);peal=2;
        blossomBanners404.bless(t);
      }
    }else if(k==='blessing'){
      state.wind=smooth(age/2)*(1-smooth((age-8)/5.25));
      if(age>=1.85&&peal<1){
        notes('tree',grove[1],3);peal=1;
      }
      if(age>=4.33&&peal<2){
        floralRoof404.bless(t);blossomBanners404.bless(t);
        notes('chime',THRONE,4);peal=2;
      }
      if(age>=6.57&&peal<3){
        title.textContent='天華成蓋';line.textContent='華光相映，寶網垂珠';
        stopRain=flowerfall404.bless(t,[X,3,Z+30*scale],20);
        if(audio.on)audio.rainChime?.();peal=3;
      }
    }
  }

  // A portrait lens, then an over-the-shoulder travel shot. Each cut
  // starts with a clean light history. Inside a shot only the eye moves.
  const eye=V(),target=V(),mid=V(),basis=V(),up=V(0,1,0);
  const local=(p,tr,x,y,z)=>p.set(x,y,z).multiplyScalar(tr.s).applyAxisAngle(up,tr.a).add(tr.p);
  function compose(t,dt){
    const {stage:k,chosen,age}=state;
    const tall=camera.aspect<1.04,still=reduceMotion;
    const arc=still?0:sin(t*.29);
    let fov=54,focus=0,id=k;
    if(k==='invite'){
      local(eye,hero,1.32+.038*arc,.853,.683);
      local(target,hero,0,.629,.089);
      fov=tall?60:40;focus=eye.distanceTo(target)-.034*hero.s;
    }else if(k==='approach'){
      const u=smooth(age/12),y=still?1:smooth(age/9.8);
      local(eye,hero,-(.72+1.03*y)*clamp(camera.aspect/.63,.64,1),1.05+.62*y,-1.96-1.27*y);
      local(target,hero,0,.491,.79);
      target.lerp(stageAt(mid,0,26,5),.11+.35*u);
      fov=tall?76:54;
    }else if(k==='giving'){
      const {tr,flower,seat,s}=actors[chosen];
      const direction=s||-1,depart=smooth((age-2.65)/4.58);
      if(age<3.12){
        id='palms'+chosen;
        local(eye,tr,direction*(.834-.152*depart),.589,.728);
        local(target,tr,0,.528,.158);
        fov=tall?60:43;focus=eye.distanceTo(target)-.072*tr.s;
      }else{
        id='air'+chosen;
        // Track the opening flower from the side of the aisle. Its
        // receiver comes into focus behind it as the flower settles.
        mid.set(seat.x,seat.y+.549*seat.H,seat.z+.044*seat.H);
        const u=smooth((age-3.12)/4.44);
        // Approach the two outer seats from inside the aisle. Their front
        // pendants stay outside both travelling lenses.
        const near=(s?8.3:8.65)*bearer,far=(s?11.6:tall?3:6.05)*scale;
        eye.copy(flower).add(basis.set((s?-s:1)*(near+(far-near)*u),
          3.21*bearer*(1-u)+7*scale*u,(tall?11.9:10.8)*bearer*(1-u)+21.1*scale*u));
        target.copy(flower).lerp(mid,(tall&&s?.085:.118)*(1-u)+.505*u);
        fov=tall?79+13*(1-u):51+u*6;
        if(age<4.75)focus=eye.distanceTo(flower);
      }
    }else if(k==='blessing'){
      if(age<4.57){
        id='standards';
        const u=still?.48:smooth(age/4.57);
        stageAt(eye,11+2*u,14+9*u,38+u*4);
        stageAt(target,0,22+u*24,3);
        fov=tall?76:55;
      }else if(age<10.2){
        id='crown';
        const u=still?.66:smooth((age-4.57)/5.63);
        stageAt(eye,-9+2.4*u,6.5+u*2.5,34-u*5);
        stageAt(target,-1,53+11*u,6+6*u);
        fov=tall?105:70;
      }else{
        id='shower';
        const u=still?.5:smooth((age-10.2)/3.8);
        stageAt(eye,-8+3*u,6.4+2*u,40-3*u);
        stageAt(target,0,29,1);fov=tall?86:61;
      }
    }else if(k==='return'){
      const p=smooth((age-2.12)/7.88);
      stageAt(eye,4.2+7*p,20+p*29,33+32*p);
      target.copy(hero.p);target.y+=hero.s*.39;
      fov=tall?80:57;
    }else{
      const complete=k==='complete',high=k==='farewell'||k==='breath';
      stageAt(eye,.48*arc,complete?8:high?61:62,tall?(complete?77:109):complete?81:high?104:99);
      stageAt(target,0,complete?23:high?19:12,4);
      const width=side+18*scale;
      eye.z=max(eye.z,Z+width/(camera.aspect*Math.tan(58*PI/180)));
      fov=clamp(2*atan2(width,camera.aspect*(eye.z-Z))*180/PI,tall?67:complete?54:high?59:55,116);
    }
    if(shot!==id){shot=id;lens404.reset();MIRROR.invalidate();RT.reset=true;}
    // A long pause between gifts can put any of the unchoreographed
    // visitors above the aisle. Keep the independently moving lens clear.
    for(const tr of flight.travellers)if(!tr.vow){
      const d=tr.p.distanceTo(eye);
      tr.s=max(.0001,tr.s*smooth((d-2)/(2.8*tr.s+4)));
    }
    if(!drag){
      const fade=Math.exp(-dt*.92);
      viewYaw*=fade;viewPitch*=fade;
    }
    const yaw=atan2(eye.x-target.x,eye.z-target.z)+viewYaw;
    const pitch=clamp(atan2(target.y-eye.y,hypot(target.x-eye.x,target.z-eye.z))+viewPitch,-1.52,1.52);
    camera.position.copy(eye);camera.rotation.set(pitch,yaw,0,'YXZ');
    Object.assign(player,{x:eye.x,y:eye.y,feet:eye.y-EYE,z:eye.z,pitch,yaw});
    if(Math.abs(camera.fov-fov)>.003){camera.fov=fov;camera.updateProjectionMatrix();}
    lens404.aim(focus&&!viewYaw&&!viewPitch?{x:eye.x,y:eye.y-EYE,z:eye.z,yaw,pitch,focus}:null);
  }
  function tick(t,dt){
    if(!state.stage)return false;
    if(!state.paused){
      state.age+=max(0,t-lastTime);
      if(state.auto&&!times[state.stage]&&state.stage!=='complete'&&state.age>=2.55)action();
    }
    lastTime=t;
    choreograph(t);effects(t);
    if(times[state.stage]&&state.age>=times[state.stage]){
      next();choreograph(t);
    }
    compose(t,state.paused?0:dt);
    return true;
  }
  return {select,tick,action,bypass,leave,gifts,actors,state,
    get active(){return !!state.stage;},get paused(){return state.paused;},get wind(){return state.wind;}};
}
const ceremony404=homage404(THREE,flight404);
