// Pointer / gaze queries in scene metres. Each crown has an outer canopy and
// a tapered bole. Gaps under the canopy leave the pool and far corridor reachable.
function interactions404(T,ui){
  const {ready,locked,hide,zoom,action,aim,prompt,review}=ui;
  const actButton=document.getElementById('act404');
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const ray=new T.Raycaster(),mouse=new T.Vector2(),point=V(),treeHit=V();
  const scratch=V(),local=V(),tint=new T.Color(),world=court.centre;
  const input=new Map(),labels={silken:'輕觸琉璃地',ruyi:'輕觸如意珠王',bell:'輕叩簷鈴',mani:'聽摩尼珠音',harp:'撥奏箜篌',chime:'輕叩摩尼珠',tree:'聽樹音',water:'輕撥池水',lotus:'輕觸蓮華',lamp:'引燈光',window:'映花窗'};
  const touchLabels={silken:'琉璃地',ruyi:'如意珠王',bell:'叩簷鈴',mani:'摩尼珠音',harp:'撥箜篌',chime:'叩摩尼珠',tree:'聽樹音',water:'撥池水',lotus:'觸蓮華',lamp:'引燈光',window:'映花窗',shaft:'寶珠映光',listening:'聽五音',skyBell:'清風寶鈴',realm:'觀十方'};
  const treeSites=realm402.treeSets.flat();
  labels.shaft='輕觸寶珠，映光更盛';
  labels.listening='靜聽五音';
  labels.skyBell='輕叩清風寶鈴';
  labels.realm='轉觀十方';
  labels.bird520='與靈鳥和鳴';
  touchLabels.bird520='靈鳥和鳴';
  const jewelLamps=[...court.lamps,...houses404.lights,...gates404.batches.at(-1).where.map(([x,,z])=>V(x,3.464,z))];
  const lights=daylight403.uniforms;
  const resonators=houses404.chimes.concat(poolTower404.chimes);
  const screens=houses404.walls.concat(poolTower404.walls);
  const state={type:'',count:0,at:-100,target:V(),power:0,origin:V(),scale:1};
  let pinching=0,gesture=false,prevTap=-10,lastPrompt='',target=null,hovered=null,previousPointer=-1;
  let hovering=false,refresh=-1;
  // R518. Gentle tap-point golden/aqua light ripple & subtle mobile haptics on confirmed interaction.
  function haptic518(type){
    if(!isTouch||typeof navigator==='undefined'||typeof navigator.vibrate!=='function')return;
    const p=type==='harp'?8:(type==='bell'||type==='skyBell'||type==='chime'||type==='mani')?[10,26,6]:
      (type==='water'||type==='lotus'||type==='silken')?10:14;
    try{navigator.vibrate(p);}catch{}
  }
  function tapRipple518(x,y,type){
    if(typeof document==='undefined'||!document.body?.appendChild)return;
    const ring=document.createElement('span');
    ring.className='tapRing518'+(type==='water'||type==='lotus'?' aqua518':'');
    ring.style.left=x+'px';ring.style.top=y+'px';
    document.body.appendChild(ring);
    const done=()=>{ring.remove?.();};
    ring.addEventListener?.('animationend',done,{once:true});
    setTimeout(done,520);
  }
  // Distance to entry, for a ray and ellipsoid aligned with the world axes.
  function ell(x,y,z,rx,ry,rz,maxDist){
    const a=ray.ray.origin,d=ray.ray.direction;
    const sx=x-a.x,sy=y-a.y,sz=z-a.z;
    if(Math.abs(sx)>maxDist+rx||Math.abs(sy)>maxDist+ry||Math.abs(sz)>maxDist+rz)return Infinity;
    const xx=1/(rx*rx),yy=1/(ry*ry),zz=1/(rz*rz);
    const b=d.x*sx*xx+d.y*sy*yy+d.z*sz*zz;
    const k=d.x*d.x*xx+d.y*d.y*yy+d.z*d.z*zz;
    const c=sx*sx*xx+sy*sy*yy+sz*sz*zz-1;
    const disc=b*b-k*c;
    if(disc<0)return Infinity;
    const front=(b-Math.sqrt(disc))/k;
    return front>.02?front:c<0?.27:Infinity;
  }
  function query(x=0,y=0){
    // While circling a walker a gesture turns the camera. Do not reach
    // through the figure to select a tree, railing or lotus behind it.
    if(review.stop?.walker)return null;
    ray.setFromCamera(mouse.set(x,y),camera);
    const selected=hearing523?.pick(ray.ray,x,y);
    if(selected)return selected;
    const a=ray.ray.origin,d=ray.ray.direction;
    let best=34,id='',anchor=null,scale=1;
    function choose(type,t,site=null,size=1){
      if(t>0&&t<best){best=t;id=type;anchor=site;scale=size;}
    }
    // The centre of the wellspring is 36 m from the stairs.
    const gem=RUYI.hit(ray.ray,54);
    if(gem){best=54;choose('ruyi',gem.t,gem.center,1);}
    // Only test children in the near and middle draw lists. Looking out
    // through a window must not play the gem on the far side of the hall.
    for(const b of TONGZI.batches){
      if(b.palace||b.lod>1)continue;
      for(let i=0;i<b.n;i++){
        const {a:yaw,mani:p,sz:s}=TONGZI.kids[b.ids[i]];
        if((a.x-p.x)*Math.sin(yaw)+(a.z-p.z)*Math.cos(yaw)<.02*s)continue;
        const t=ell(p.x,p.y+.064*s,p.z,.202*s,.168*s,.191*s,best);
        if(t<7*s)return {type:'mani',hit:p.clone(),center:p.clone(),scale:s};
      }
    }
    const bell=TONGZI.bells.pick(a,ell,best);
    if(bell)return bell;
    for(const it of skyCourt405.bells){
      const p=it.base;
      if(Math.abs(a.x-p.x)>best+1.5||Math.abs(a.z-p.z)>best+1.5||
        skyCourt405.decks[it.court].formed<6.82)continue;
      const body=ell(p.x,p.y-.24,p.z,1.4,1.56,1.4,best);
      const loop=ell(p.x,p.y+1.48,p.z,.54,.61,.54,best);
      choose('skyBell',Math.min(body,loop),it);
    }
    for(const [p,r] of resonators){
      const t=ell(p.x,p.y,p.z,1.021*r,.889*r,1.021*r,best);
      choose('chime',t,p,r);
    }
    const string=strings404.query(a,d,best);
    if(string)choose('harp',string.t,null,string.scale);
    for(const p of jewelLamps)choose('lamp',ell(p.x,p.y,p.z,.525,.926,.525,best),p);
    for(const [px,h,pz,,a0] of court.windows){
      const alongX=Math.abs(a0)>.01;
      const t=alongX?(world.x+px-a.x)/d.x:(world.z+pz-a.z)/d.z;
      if(t<0||t>=best)continue;
      const center=V(px+world.x,h+2.819,pz+world.z);
      if(ray.ray.at(t,scratch).distanceToSquared(center)<4.62)choose('window',t,center);
    }
    let shield=Infinity;
    if(Math.abs(a.x-world.x)<42&&Math.abs(a.z-world.z)<45){
      for(const [px,pz,r,h,max] of court.pillars){
        if(r<.3)continue;
        const t=ell(px+world.x,(h+max)*.5,pz+world.z,r,(max-h)*.757,r,best);
        if(t>.34)shield=Math.min(shield,t);
      }
    }
    // Shield objects behind a column, high screen or stair rail. Test the
    // swept segment in plan and reject hits outside the wall's height.
    for(const [x,z,r,h,dx,dz,min] of screens){
      if(Math.abs(a.x-x)>best+r+Math.abs(dx)||Math.abs(a.z-z)>best+r+Math.abs(dz))continue;
      const k=dx*dx+dz*dz;
      if(k>.0001){
        const den=d.x*dz-d.z*dx;
        if(Math.abs(den)<.0001)continue;
        const t=((x-a.x)*dz-(z-a.z)*dx)/den,b=a.y+t*d.y;
        if(t<.14||t>best||b<min||b>h)continue;
        const f=(d.z*(x-a.x)-d.x*(z-a.z))/den;
        if(Math.abs(f)<1.)shield=Math.min(shield,t);
      }else{
        const t=ell(x,(min+h)*.5,z,r,(h-min)*.693,r,best);
        if(t>.24)shield=Math.min(shield,t);
      }
    }
    // The aperture is inside the crown's much larger hit envelope.
    const crown=fruitCanopy404.pick(ell,Math.min(best,shield,9),ray.ray);
    if(crown)return {...crown,hit:ray.ray.at(crown.t,V())};
    for(const item of treeSites){
      const [px,h,pz,s]=item;
      if(Math.abs(px-a.x)>best+6*s||Math.abs(pz-a.z)>best+6*s)continue;
      const t=Math.min(ell(px,h+5.412*s,pz,5.639*s,2.186*s,5.639*s,best),
        ell(px,h+7.65*s,pz,3.422*s,2.217*s,3.422*s,best),
        ell(px,h+1.943*s,pz,.697*s,2.74*s,.697*s,best));
      choose('tree',t,item,s);
    }
    const cup=lotusLight407.pick(ell,a,Math.min(best,shield,32));
    if(cup)choose('lotus',cup.t,cup.site);
    if(d.y<-.003){
      const t=(WATER_Y-a.y)/d.y;
      ray.ray.at(t,scratch);
      if(t>0&&t<best){
        const x=scratch.x,z=scratch.z;
        const basin=court.floor(x,z);
        if(basin==='water'||houses404.well(x,z)||Math.max(Math.abs(x),Math.abs(z))<P||inGradePool(x,z)){
          const pad=lilies404.at(x,z)||ponds402.some(q=>Math.hypot(x-q.x,z-q.z)<1.87);
          choose(pad?'lotus':'water',t,pad?.lake<ponds402.length?pad:null);
        }
      }
    }
    const invitation=hallWind404.pick(a,ell,Math.min(best,shield));
    if(invitation)return {type:'listening',...invitation,hit:ray.ray.at(invitation.t,V()),scale:1};
    if(!id&&typeof immersion520!=='undefined'){
      const kb=immersion520.pickBird(ray.ray);
      if(kb&&kb.t<Math.min(best,shield))return kb;
    }
    // The shaft probe also knows the height of the overhead beryl view.
    if(!id&&d.y<-.31){
      const shaft=shaftGlow404.probe(ray.ray);
      if(shaft&&shield+.13>=shaft.t){
        ray.ray.at(-a.y/d.y,scratch);
        if(ground404.yieldGlass.glassAt(scratch.x,scratch.z)){
          const center=shaft.centre.clone().add(shaft.stone.p);
          return {type:'shaft',hit:ray.ray.at(shaft.t,V()),center,scale:1,shaft};
        }
      }
    }
    if(!id&&d.y<-.518&&a.y>.1&&a.y<2.09){
      const t=-a.y/d.y;
      ray.ray.at(t,scratch);
      if(t>0&&t<3.16&&ground404.yieldGlass.bare(scratch.x,scratch.z))choose('silken',t);
    }
    if(!id||shield+.13<best)return null;
    if(id==='harp')return string;
    const hit=ray.ray.at(best,V());
    if(id==='lotus'&&anchor)return {type:id,hit,center:V(anchor.x,WATER_Y,anchor.z),scale,site:anchor};
    if(id==='skyBell')return {type:id,hit,center:anchor.base.clone(),site:anchor,scale};
    if(id==='tree'){
      const [x,y,z]=anchor;
      treeHit.set(x,y,z);
      if(best<.3)hit.addScaledVector(d,.72);
      return {type:id,hit,center:treeHit.clone(),scale,site:anchor};
    }
    return {type:id,hit,center:anchor?anchor.clone():hit.clone(),scale};
  }
  function waterSound(x,z,lily,y=WATER_Y){
    const ac=audio.ctx;
    if(!ac||!audio.on||!audio.bus)return;
    const start=ac.currentTime+.006;
    const pan=audio.spatial404?audio.spatial404(x,y,z,{dur:.45,ref:5.5,roll:.85}):audio.pan404(x,z);
    for(let i=0;i<4;i++){
      const at=start+i*.048,o=ac.createOscillator(),g=ac.createGain(),freq=[380,528,741,611][i];
      o.frequency.setValueAtTime(freq*.54,at);o.frequency.exponentialRampToValueAtTime(freq,at+.05);
      g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.035/(1+i*.57),at+.008);
      g.gain.exponentialRampToValueAtTime(.0001,at+.138);
      o.connect(g).connect(pan);o.start(at);o.stop(at+.167);o.onended=()=>{o.disconnect();g.disconnect();};
    }
    if(lily)audio.echo404('lotus',x,z,0,y);
  }
  function perform(hit,previous=null,resolved=false){
    if(!ready()||!hit)return false;
    if(!resolved&&hearing523)return hearing523.interact(hit,previous);
    const {type,center,scale}=hit;
    if(type==='tree'&&treeMirror405.viewing&&treeMirror405.matches(center.x,center.z))
      return treeMirror405.advance();
    if(type==='bell'){
      const strike=TONGZI.bells.activation.value[hit.slot],p=TONGZI.halls[hit.hall].p;
      if(strike.x===p.x&&strike.y===p.y&&strike.z===p.z&&simT-strike.w<.116)return false;
    }else if(type!=='harp'&&state.type!=='bell'&&simT-state.at<.193)return false;
    if(type==='canopy'&&!fruitCanopy404.renew(hit.serial,simT))return false;
    if(type==='realm'&&!fruitCanopy404.advance(hit.serial,simT))return false;
    if(type==='listening'&&!hallWind404.listen(hit.site,simT,true))return false;
    state.type=type;state.count++;state.at=simT;state.scale=scale;
    state.origin.copy(center);state.target.copy(hit.hit);
    if(type==='realm'||type==='canopy'){state.power=0;return true;}
    if(type==='bird520'){state.power=0;return typeof immersion520!=='undefined'&&immersion520.touchBird(simT);}
    let kind=0;
    if(type==='listening'){
      kind=10;tint.setRGB(1,.62,.234);state.power=0;
    }else if(type==='shaft'){
      state.power=0;
      shaftGlow404.light(hit.shaft);
      if(audio.on)audio.echo404?.('chime',center.x,center.z,hit.shaft.stone.tint%7,center.y);
      if(started&&typeof immersion520!=='undefined')immersion520.onInteract(type,center,hit,simT);
      return true;
    }else if(type==='silken'){
      state.power=0;
      ground404.yieldGlass.touch(center,simT);
      if(audio.on)audio.echo404?.('chime',center.x,center.z,2,center.y);
      return true;
    }else if(type==='harp'){
      kind=6;tint.setRGB(1,.714,.247);state.power=1.777;state.note=hit.note;
      strings404.stroke(hit,previous);
    }else if(type==='skyBell'){
      kind=5;tint.setRGB(1,.64,.218);state.power=4.1;
      hit.site.pulse=1;
      if(audio.on)audio.sky405?.(hit.site,hit.site.side>0?3:1);
    }else if(type==='bell'){
      kind=8;tint.setRGB(1,.567,.117);state.power=.361*scale;
      TONGZI.bells.strike(hit);
      if(audio.on)audio.echo404?.('bell',center.x,center.z,hit.slot,center.y);
    }else if(type==='ruyi'){
      kind=9;tint.setRGB(1,.442,.046);state.power=4.172;
      RUYI.touch(type,center);
    }else if(type==='mani'){
      kind=7;tint.setRGB(1,.622,.292);state.power=.233*scale;
      if(audio.on)audio.echo404?.('chime',center.x,center.z,state.count,center.y);
    }else if(type==='chime'){
      kind=5;tint.setRGB(1,.523,.121);state.power=11.625;
      if(audio.on)audio.echo404?.(type,center.x,center.z,state.count,center.y);
    }else if(type==='tree'){
      kind=1;tint.setRGB(1,.634,.216);state.power=3.865;
      if(audio.on)audio.echo404?.(type,hit.hit.x,hit.hit.z,state.count,hit.hit.y);
    }else if(type==='lamp'||type==='window'){
      kind=type==='lamp'?2:3;
      tint.setRGB(1,.491,.157);state.power=type==='lamp'?14.7:6.19;
      if(audio.on)audio.echo404?.(type,center.x,center.z,state.count,center.y);
    }else{
      kind=4;tint.setRGB(.397,.871,1.);state.power=type==='lotus'?2.953:1.913;
      if(type==='lotus'&&hit.site)lotusLight407.request(hit.site,simT);
      RUYI.touch(type,center);
      visits402.ripple(center.x,center.z,simT);
      waterSound(center.x,center.z,type==='lotus',center.y);
    }
    lights.uPulse404.value.set(center.x,center.y,center.z,scale);
    lights.uArrival404.value.set(state.at,kind,0,0);
    lights.uTint404.value.copy(tint);
    if(started&&typeof immersion520!=='undefined')immersion520.onInteract(type,center,hit,simT);
    MIRROR.invalidate();
    return true;
  }
  function uv(e){return [e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2];}
  function distance(){
    const [p,q]=input.values();return Math.hypot(p.x-q.x,p.y-q.y);
  }
  function press(e){
    if(!ready()||e.button>0)return;
    const hand=e.pointerType==='touch';
    input.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,when:performance.now(),hand,drag:false});
    if(!locked()&&input.size===1){
      const q=query(...uv(e));
      if(q?.type==='harp'){
        const item=input.get(e.pointerId);item.string=q.note;
        canvas.setPointerCapture?.(e.pointerId);
        if(perform(q)){tapRipple518(e.clientX,e.clientY,'harp');haptic518('harp');}
        e.preventDefault();e.stopImmediatePropagation();return;
      }
    }
    if(input.size===2&&hand){
      const [p,q]=input.values();
      // A thumb resting on the walking disc leaves the look zone independent.
      if(p.y0>.68*innerHeight&&p.x0<innerWidth*.375)return;
      pinching=Math.max(1,distance());gesture=true;
      p.drag=q.drag=true;looks.clear();joy.x=joy.y=0;joyId=null;knob.style.transform='';
      e.stopImmediatePropagation();
    }
  }
  function move(e){
    const item=input.get(e.pointerId);
    if(item){
      item.x=e.clientX;item.y=e.clientY;
      if(Math.hypot(item.x-item.x0,item.y-item.y0)>(item.hand?10:5))item.drag=true;
      if(gesture&&input.size===2){
        const next=Math.max(1,distance());zoom(52*Math.log(pinching/next));pinching=next;
        e.stopImmediatePropagation();return;
      }
      if(item.string!=null){
        if(ready()){
          const q=query(...uv(e));
          if(q?.type==='harp'&&q.note!==item.string){
            if(perform(q,item.string)){tapRipple518(e.clientX,e.clientY,'harp');haptic518('harp');}
            item.string=q.note;
          }
        }
        e.stopImmediatePropagation();return;
      }
    }
    if(!item&&e.pointerType!=='touch'&&!locked()&&ready()){
      [point.x,point.y]=uv(e);hovering=true;previousPointer=simT;refresh=-1;
    }else hovering=false;
  }
  function end(e){
    const item=input.get(e.pointerId);input.delete(e.pointerId);
    if(!input.size)gesture=false;
    if(item?.string!=null){e.stopImmediatePropagation();return;}
    if(!item||e.type!=='pointerup'||item.drag||performance.now()-item.when>555)return;
    if(item.hand&&ui.silent()){
      if(simT-prevTap<.387){hide();prevTap=-5;return;}
      prevTap=simT;
    }
    if(locked()){
      const q=query();if(perform(q)){tapRipple518(innerWidth*.5,innerHeight*.5,q.type);}
    }else{
      // Keep direct taps on jewels and bells accurate on the very first
      // click. Once captured, the central reticle drives all interactions.
      const q=query(...uv(e));
      if(perform(q)){tapRipple518(e.clientX,e.clientY,q.type);haptic518(q.type);}
      ui.clickCapture(e);
    }
  }
  canvas.addEventListener('pointerdown',press,true);
  canvas.addEventListener('pointermove',move,true);
  canvas.addEventListener('pointerup',end,true);
  canvas.addEventListener('pointercancel',end,true);
  canvas.addEventListener('pointerleave',()=>{hovering=false;});
  function cancel(){
    input.clear();hovering=gesture=false;prevTap=-10;refresh=-1;
  }
  addEventListener('blur',cancel);
  canvas.addEventListener('lostpointercapture',e=>{
    input.delete(e.pointerId);looks.delete(e.pointerId);
    if(!input.size)gesture=false;
    if(e.pointerId===joyId)joyEnd(e);
  });
  // The renderer can run without an interactive HUD (simulation, capture).
  // In that mode only, dispatch directly to the native centred hit.
  if(!document.defaultView)addEventListener('keydown',e=>{
    if(!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&ready()&&controls404.action(e.code)==='KeyE')perform(query());
  });
  document.getElementById('act404').addEventListener('click',()=>{
    const q=target||query();
    if(perform(q)){tapRipple518(innerWidth*.5,innerHeight*.5,q.type);haptic518(q.type);}
  });
  function update(t){
    strings404.tick(t);
    const age=t-state.at;
    if(age>=0&&age<4.55){
      const a=Math.min(1,age*8.9)*Math.exp(-age*.894)*Math.min(1,(4.55-age)*1.76);
      local.copy(state.target);
      if(!reduceMotion&&state.type==='tree'){
        local.lerp(state.origin,Math.min(.63,age*.3));
        local.y+=Math.min(age*2.8,6.5)*state.scale;
      }
      if(state.type==='water'||state.type==='lotus')local.y+=.33;
      lights.uTouch404.value.set(local.x,local.y,local.z,a*state.power);
      lights.uArrival404.value.z=a;
    }else{
      lights.uTouch404.value.w=0;
      lights.uArrival404.value.z=0;
    }
    if(!ready()){
      lotusLight407.focus(null);
      action.hidden=true;aim.hidden=true;hovering=false;
      if(lastPrompt)lastPrompt='';
      canvas.style.cursor='';
      return;
    }
    if(hearing523){
      // Retain the original orbit control on curated viewpoints. R523
      // handles targeting, labels, hover and the lotus focus in one pass.
      aim.hidden=!locked();action.hidden=!review.stop;return;
    }
    if(refresh>t)return;
    refresh=t+.093;
    aim.hidden=!locked();
    target=query();treeMirror405.offer(target);
    hovered=hovering&&!locked()&&(lotusLight407.state.site||t-previousPointer<3)?query(point.x,point.y):null;
    const gaze=hovering&&!locked()?hovered:target;
    lotusLight407.focus(gaze?.type==='lotus'?gaze.site:null);
    canvas.style.cursor=hovered?'pointer':'';
    const next=target?.type==='lotus'&&target.site?
      (lotusLight407.state.site!==target.site?(isTouch?'寶蓮放光':'輕觸寶蓮放光'):lotusLight407.canReplay()?(isTouch?'重現蓮光':'重現寶蓮放光'):'觀蓮華光'):
      target?.type==='realm'?(isTouch?target.land.replace(/淨土$/,'')+' · '+touchLabels.realm:target.land+' · '+labels.realm):
      target?(isTouch?touchLabels[target.type]||labels[target.type]:labels[target.type]):'';
    if(lastPrompt!==next){
      prompt.textContent=next;lastPrompt=next;
    }
    actButton.hidden=!next;
    action.hidden=treeMirror405.viewing||(!next&&!review.stop);
  }
  return {perform,query,update,state,cancel};
}
