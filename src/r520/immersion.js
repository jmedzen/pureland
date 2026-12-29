// R520. Five embodied Pure Land immersion upgrades:
// 1. Living assembly resonance (Nianfo chorus wave + calm proximity greeting) & companion Kalavinka jewel bird
// 2. Continuous Eight-Merit-Water wading wake + subtle Seven-Jewel step-lotus imprints
// 3. Gaze-assisted weightless soaring, low-altitude water skimming & peripheral wind veil
// 4. Indra's Net sympathetic 3D sound-and-light chime/lamp echo chain
// 5. Seated Seven-Jewel Lotus Contemplation & mindful breath-synchronized recitation (敷蓮靜坐・隨息觀想)
const immersion520=(()=>{
  const T=THREE,{sin,cos,atan2,hypot,abs,min,max,PI}=Math;
  const clamp=(x,a,b)=>max(a,min(b,x));
  const smooth=(x,a,b)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u);};
  let seed520=520109;
  const rnd=()=>{seed520=(seed520*16807)%2147483647;return seed520/2147483647;};

  // Shared GPU pools from mind441 (zero draw calls when empty)
  const stepFlowers=mind441.flowers(14,{low:true,pod:.5,glass:.88,order:5.85,name:'步履微蓮'});
  stepFlowers.mesh.scale.y=.24;
  const stepGlows=mind441.glows(14,5.55);
  const greetFlowers=mind441.flowers(6,{mid:true,pod:.75,glass:.9,order:6.05,name:'應機寶蓮'});
  const assemblyGlows=mind441.glows(18,5.72);
  const echoGlows=mind441.glows(12,6.12);
  const throneFlowers=mind441.flowers(2,{full:true,pod:.92,glass:.94,order:5.95,name:'靜坐七寶蓮臺'});
  throneFlowers.mesh.scale.y=.42;
  const throneGlows=mind441.glows(2,5.68);

  // ---- #2 Step-Lotus setting & state ----
  const stepKey520='pureland.steplotus.v1';
  let stepLotusOn=true;
  try{if(typeof localStorage!=='undefined'&&localStorage.getItem(stepKey520)==='off')stepLotusOn=false;}catch{}
  const stepBtn=typeof document!=='undefined'?document.getElementById('stepLotus520'):null;
  const paintStepBtn=()=>{if(stepBtn)stepBtn.setAttribute('aria-pressed',String(stepLotusOn));};
  paintStepBtn();
  const stepMarks=[];
  let lastStepX=NaN,lastStepZ=NaN,stepAcc=0,stepSide=1,stepTone=0;
  function setStepLotus(on){
    stepLotusOn=!!on;paintStepBtn();
    if(!stepLotusOn)stepMarks.length=0;
    try{localStorage?.setItem(stepKey520,stepLotusOn?'on':'off');}catch{}
  }
  if(stepBtn){
    stepBtn.addEventListener('click',()=>{
      setStepLotus(!stepLotusOn);
      tip(stepLotusOn?'已開啟步履微蓮（行步留七寶微蓮餘韻）':'已關閉步履微蓮',2000);
    });
  }

  // ---- #2 & #3 Wading continuous wake + Low-altitude water skimming ----
  let wadeWakeAmp=0,wadeMoteAcc=0,lastWadeX=NaN,lastWadeZ=NaN;
  let skimAcc=0,lastSkimX=NaN,lastSkimZ=NaN,lastSkimChimeT=-10,lastWind520=-1;

  // ---- #1A Living Assembly Nianfo Chorus & Calm Proximity Greeting ----
  let lastS6Count=S6.count||0,stillTime=0;
  let padmaHaloStart=-10,padmaHaloUntil=-10;
  const pendingWaves=[],activeHalos=[],activeGreets=[],greetCooldown=new Map();

  function gatherNearFigures(px,pz,limitDist){
    const list=[];
    for(let i=0;i<padma404.actors.length;i++){
      const a=padma404.actors[i],d=hypot(a.p.x-px,a.p.z-pz);
      if(d<limitDist)list.push({id:'p'+i,x:a.p.x,y:0,z:a.p.z,crownY:a.s*.95,s:1.06,d,tone:a.blue?3:0,kind:'padma'});
    }
    for(let i=0;i<assembly404.slots.length;i++){
      const s=assembly404.slots[i],d=hypot(s.x-px,s.z-pz);
      if(d<limitDist){
        const y=s.seatY||0;
        list.push({id:'a'+i,x:s.x,y,z:s.z,crownY:y+s.H*.88,s:s.kind==='teach'?1.52:1.18,d,tone:0,kind:'assembly'});
      }
    }
    for(let i=0;i<TONGZI.kids.length;i++){
      const k=TONGZI.kids[i],d=hypot(k.p.x-px,k.p.z-pz);
      if(d<limitDist&&abs(k.p.y-player.feet)<9)
        list.push({id:'t'+i,x:k.p.x,y:k.p.y,z:k.p.z,crownY:k.p.y+k.sz*.82,s:max(.78,k.sz*.56),d,tone:5,kind:'tongzi'});
    }
    list.sort((a,b)=>a.d-b.d);
    return list;
  }

  function triggerReciteResonance(t){
    const near=gatherNearFigures(player.x,player.z,44).slice(0,10);
    near.forEach((f,idx)=>{
      pendingWaves.push({at:t+min(1.35,f.d*.034)+idx*.04,x:f.x,y:f.y+.03,z:f.z,crownY:f.crownY,s:f.s,tone:f.tone,idx});
    });
    if(near.some(f=>f.kind==='padma')||near.length){
      padmaHaloStart=t;padmaHaloUntil=t+2.4;
    }
    if(bird520.state==='perch'||bird520.state==='escort'){
      singBird520(bird520.pos,t,true);
      mind441.motes.burst(t,bird520.pos.x,bird520.pos.y+.18,bird520.pos.z,7,.36,.95,.032,1.6,0);
      bird520.fan=min(1,bird520.fan+.7);
    }
  }

  function checkProximityGreeting(t){
    if(stillTime<1.08||player.flying||S6.pg?.lock||ceremony404.active||ritualOn)return;
    const fx=-sin(player.yaw),fz=-cos(player.yaw);
    const near=gatherNearFigures(player.x,player.z,8.8);
    for(const f of near){
      if(f.d<1.05||abs(f.y-player.feet)>3.8)continue;
      const dx=(f.x-player.x)/f.d,dz=(f.z-player.z)/f.d;
      if(dx*fx+dz*fz<.32)continue;
      const cool=greetCooldown.get(f.id)||-99;
      if(t<cool)continue;
      greetCooldown.set(f.id,t+24);
      const bx=f.x-dx*.55,bz=f.z-dz*.55;
      activeGreets.push({t0:t,dur:3.1,x:bx,y:f.y+.04,z:bz,s:.46*f.s,tone:f.tone,spin:rnd()*PI*2});
      activeHalos.push({t0:t,dur:2.7,x:f.x,y:f.y+.025,z:f.z,s:1.45*f.s,tone:f.tone,spin:rnd()*PI*2});
      mind441.motes.burst(t,f.x,f.crownY*.72+f.y*.28,f.z,9,.48*f.s,1.15,.032,1.95,f.tone);
      mind441.chime(4,.27,f.x,f.z,.05,f.crownY);
      break;
    }
  }

  // ---- #1B Companion Kalavinka Jewel Bird (1-instance mesh, never touches birds[] or PERCH[]) ----
  const bird520=(()=>{
    const proto=birds.find(b=>b.sp?.name==='迦陵頻伽')||birds.find(b=>b.sp?.tailType==='ribbon')||birds[0];
    if(!proto)return {state:'none',pos:new T.Vector3()};
    const srcG=proto.mesh.geometry,g=new T.BufferGeometry();
    if(srcG.index)g.setIndex(srcG.index);
    for(const k of ['position','normal','aColor','aWing','aFeat','aMove'])
      if(srcG.attributes[k])g.setAttribute(k,srcG.attributes[k]);
    const anim=new T.InstancedBufferAttribute(new Float32Array(4),4);
    const look=new T.InstancedBufferAttribute(new Float32Array(2),2);
    anim.setUsage(T.DynamicDrawUsage);look.setUsage(T.DynamicDrawUsage);
    g.setAttribute('aAnim',anim);g.setAttribute('aLook',look);
    const mesh=new T.InstancedMesh(g,proto.mesh.material,1);
    mesh.name='應機迦陵頻伽';mesh.frustumCulled=false;mesh.renderOrder=3.1;mesh.visible=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    return {
      sp:proto.sp,mesh,anim,look,
      state:'idle',t:0,nextT:8,
      pos:new T.Vector3(0,-50,0),target:new T.Vector3(),perchKind:'lotus',
      heading:0,pitch:0,bank:0,speed:0,ph:0,amp:.75,fold:0,fan:0,yaw:0,dip:0,
      singT:0,moteT:0,told:false
    };
  })();
  const _bObj=new T.Object3D(),_bEuler=new T.Euler(0,0,0,'YXZ');

  function singBird520(pos,t,duet=false){
    const ac=audio.ctx;
    if(!ac||!audio.on||!audio.bus||ac.state!=='running'||(typeof document!=='undefined'&&document.hidden))return;
    const notes=duet?[74,78,81,86,83]:[76,78,81,83];
    notes.forEach((m,i)=>{
      const wait=.02+i*(duet?.095:.125);
      audio.strike513?.('flute',m,{x:pos.x,y:pos.y,z:pos.z,wait,vel:.26+(i===2?.08:0),quiet:.76});
      if(i%2===0)audio.strike513?.('chime',m+12,{x:pos.x,y:pos.y,z:pos.z,wait:wait+.02,vel:.2,quiet:.82});
    });
  }

  function findBirdPerch(){
    const fx=-sin(player.yaw),fz=-cos(player.yaw);
    let best=null,bestScore=1e9;
    for(const p of RAIL_PERCH){
      const dx=p.x-player.x,dz=p.z-player.z,d=hypot(dx,dz);
      if(d<2.6||d>7.4||abs(p.y-player.y)>2.5)continue;
      const dot=(dx*fx+dz*fz)/d;
      if(dot<.42)continue;
      const score=abs(d-4.2)+(1-dot)*2.4;
      if(score<bestScore){bestScore=score;best=p;}
    }
    const S=bird520.sp?.size||1.15;
    if(best){
      bird520.perchKind='rail';
      bird520.target.set(best.x,1.27+.047*(.074/.029)+.383*S-.12,best.z);
      return true;
    }
    const dist=sit520.active?2.75:3.25,lat=(rnd()>.5?1:-1)*1.08;
    const px=player.x+fx*dist-fz*lat,pz=player.z+fz*dist+fx*lat;
    const py=max(WATER_Y+.55,player.feet+(sit520.active?.88:1.32));
    bird520.perchKind='lotus';
    bird520.target.set(px,py,pz);
    return true;
  }

  function updateCompanionBird(t,dt,moveSpd){
    if(bird520.state==='none')return;
    const S=bird520.sp.size||1.15;
    const inHall=(typeof lecture404!=='undefined'&&lecture404.floor(player.x,player.z)!=null)||
      (typeof poolTower404!=='undefined'&&poolTower404.clear(player.x,player.z,1.3))||
      (typeof houses404!=='undefined'&&houses404.floor(player.x,player.z,player.feet)!=null)||
      (typeof abode447!=='undefined'&&abode447.floor(player.x,player.z,player.feet)!=null)||
      !!(typeof hallWind404!=='undefined'&&hallWind404.state?.site);
    const calmOk=started&&roam.ready()&&!inHall&&!ceremony404.active&&!ritualOn&&!S6.pg?.lock&&!roam.review.active;
    if(!calmOk&&bird520.state!=='idle'){
      bird520.state='idle';bird520.mesh.visible=false;bird520.nextT=t+10;return;
    }
    if(bird520.state==='idle'){
      bird520.mesh.visible=false;
      const readyToCall=calmOk&&t>=bird520.nextT&&((!player.flying&&player.feet<9.5&&stillTime>=3.1)||(sit520.active&&t-sit520.t0>=2.6));
      if(readyToCall&&findBirdPerch()){
        const side=rnd()>.5?1:-1,fx=-sin(player.yaw),fz=-cos(player.yaw);
        bird520.pos.set(bird520.target.x+fx*6.5-fz*side*5.2,bird520.target.y+4.6,bird520.target.z+fz*6.5+fx*side*5.2);
        bird520.heading=atan2(bird520.target.x-bird520.pos.x,bird520.target.z-bird520.pos.z);
        bird520.pitch=-.22;bird520.bank=0;bird520.fold=0;bird520.fan=.15;bird520.amp=.78;
        bird520.state='descend';bird520.t=0;bird520.moteT=t+.2;bird520.mesh.visible=true;
      }
      return;
    }
    bird520.t+=dt;
    if(bird520.state==='descend'){
      if(!sit520.active&&(player.flying||moveSpd>1.5)){
        bird520.state='escort';bird520.t=0;singBird520(bird520.pos,t,false);
      }else{
        const dx=bird520.target.x-bird520.pos.x,dy=bird520.target.y-bird520.pos.y,dz=bird520.target.z-bird520.pos.z;
        const d=hypot(dx,dy,dz);
        const want=atan2(dx,dz);
        let dh=atan2(sin(want-bird520.heading),cos(want-bird520.heading));
        bird520.heading+=clamp(dh*3.2,-2.2,2.2)*dt;
        const sp=clamp(.75+d*.78,.7,6.4);
        bird520.speed+=(sp-bird520.speed)*min(1,dt*3.5);
        const step=min(d,bird520.speed*dt);
        if(d>1e-4){bird520.pos.x+=dx/d*step;bird520.pos.y+=dy/d*step;bird520.pos.z+=dz/d*step;}
        const flare=d<2.8;
        const f=1-min(1,d/(1.55*S));
        bird520.fold=f*f*(3-2*f)*.85;
        bird520.fan+=((flare?.55:.2)-bird520.fan)*min(1,dt*3);
        bird520.pitch+=((flare?.48*(1-bird520.fold):-.16)-bird520.pitch)*min(1,dt*3.4);
        bird520.bank*=max(0,1-dt*4);
        bird520.amp+=((flare?.88:.42)-bird520.amp)*min(1,dt*3.4);
        bird520.ph+=dt*(flare?11.5:7.5);
        if(t>=bird520.moteT){
          bird520.moteT=t+.28;
          mind441.motes.one(t,bird520.pos.x,bird520.pos.y,bird520.pos.z,0,.28,0,.028,1.25,0);
        }
        if(d<=max(.06,step*1.05)){
          bird520.pos.copy(bird520.target);
          bird520.state='perch';bird520.t=0;bird520.singT=t+.12;
          mind441.motes.burst(t,bird520.pos.x,bird520.pos.y+.1,bird520.pos.z,8,.34,.85,.03,1.65,0);
          if(!bird520.told){
            bird520.told=true;
            tip('迦陵頻伽 · 應念來儀，和鳴宣法',2600);
          }
        }
      }
    }else if(bird520.state==='perch'){
      const faceVisitor=atan2(camera.position.x-bird520.pos.x,camera.position.z-bird520.pos.z);
      const dh=atan2(sin(faceVisitor-bird520.heading),cos(faceVisitor-bird520.heading));
      bird520.heading+=clamp(dh*2.6,-1.8,1.8)*dt;
      bird520.pitch*=max(0,1-dt*5);bird520.bank*=max(0,1-dt*5);
      bird520.amp*=max(0,1-dt*6);
      bird520.fold+=(1-bird520.fold)*min(1,dt*4.2);
      bird520.fan+=((.28+.22*sin(t*.9))-bird520.fan)*min(1,dt*2.4);
      if(bird520.perchKind==='lotus')bird520.pos.y=bird520.target.y+sin(t*1.4)*.035;
      // Gently turn head toward visitor's eyes with subtle curiosity tilt
      const lookYaw=clamp(dh*.85+sin(t*1.15)*.16,-.85,.85);
      const dyEye=camera.position.y-(bird520.pos.y+.18*S),hd=max(.6,hypot(camera.position.x-bird520.pos.x,camera.position.z-bird520.pos.z));
      const lookDip=clamp(-atan2(dyEye,hd)*.7+cos(t*.83)*.08,-.45,.55);
      bird520.yaw+=(lookYaw-bird520.yaw)*min(1,dt*5);
      bird520.dip+=(lookDip-bird520.dip)*min(1,dt*5);
      if(t>=bird520.singT){
        bird520.singT=t+5.4+rnd()*2.2;
        singBird520(bird520.pos,t,false);
        mind441.motes.burst(t,bird520.pos.x,bird520.pos.y+.18,bird520.pos.z,5,.25,.75,.026,1.45,0);
      }
      const distPlayer=hypot(player.x-bird520.pos.x,player.z-bird520.pos.z);
      const maxStay=sit520.active?28:17;
      if(!sit520.active&&(player.flying||moveSpd>1.18||distPlayer>8.5)){
        bird520.state='escort';bird520.t=0;
        singBird520(bird520.pos,t,false);
      }else if(bird520.t>maxStay){
        bird520.state='ascend';bird520.t=0;
      }
    }else if(bird520.state==='escort'){
      const fx=-sin(player.yaw),fz=-cos(player.yaw);
      const weave=sin(t*1.25)*1.45+1.15;
      const goalX=player.x+fx*3.6-fz*weave;
      const goalZ=player.z+fz*3.6+fx*weave;
      const goalY=max(WATER_Y+.9,player.y+.72+sin(t*1.7)*.28);
      const dx=goalX-bird520.pos.x,dy=goalY-bird520.pos.y,dz=goalZ-bird520.pos.z;
      const d=hypot(dx,dz);
      const want=d>.35?atan2(dx,dz):player.yaw+PI;
      const dh=atan2(sin(want-bird520.heading),cos(want-bird520.heading));
      const turn=clamp(dh*3.0,-2.4,2.4);
      bird520.heading+=turn*dt;
      const wantSpd=clamp(moveSpd*1.08+d*1.15,3.4,15.5);
      bird520.speed+=(wantSpd-bird520.speed)*min(1,dt*3.8);
      bird520.pos.x+=sin(bird520.heading)*bird520.speed*dt;
      bird520.pos.z+=cos(bird520.heading)*bird520.speed*dt;
      const vy=clamp(dy*2.2,-3.8,4.6);
      bird520.pos.y+=vy*dt;
      bird520.fold*=max(0,1-dt*6);
      bird520.fan+=(.32-bird520.fan)*min(1,dt*3);
      bird520.bank+=(-turn*.42-bird520.bank)*min(1,dt*4);
      bird520.pitch+=(-vy*.09-bird520.pitch)*min(1,dt*3.5);
      const glide=vy<-.45||sin(t*1.6)>.48;
      bird520.amp+=((glide?.16:.82)-bird520.amp)*min(1,dt*3.5);
      bird520.ph+=dt*(glide?5.4:9.6);
      bird520.yaw*=max(0,1-dt*4);bird520.dip*=max(0,1-dt*4);
      if(t>=bird520.moteT){
        bird520.moteT=t+.22;
        mind441.motes.one(t,bird520.pos.x,bird520.pos.y,bird520.pos.z,0,.22,0,.026,1.1,0);
      }
      if(bird520.t>8.6||(!player.flying&&moveSpd<.25&&bird520.t>3.2)){
        bird520.state='ascend';bird520.t=0;
      }
    }else if(bird520.state==='ascend'){
      bird520.fold*=max(0,1-dt*6);bird520.fan+=(.18-bird520.fan)*min(1,dt*3);
      bird520.amp+=(.9-bird520.amp)*min(1,dt*4);bird520.ph+=dt*10.8;
      bird520.speed+=(6.2-bird520.speed)*min(1,dt*2.5);
      bird520.heading+=.45*dt;
      bird520.pos.x+=sin(bird520.heading)*bird520.speed*dt;
      bird520.pos.z+=cos(bird520.heading)*bird520.speed*dt;
      bird520.pos.y+=3.1*dt;
      bird520.pitch+=(-.32-bird520.pitch)*min(1,dt*3);
      bird520.bank+=(-.22-bird520.bank)*min(1,dt*3);
      if(bird520.t>2.3){
        mind441.motes.burst(t,bird520.pos.x,bird520.pos.y,bird520.pos.z,7,.4,.9,.03,1.4,0);
        bird520.state='idle';bird520.mesh.visible=false;bird520.nextT=t+24;
        return;
      }
    }
    _bEuler.set(bird520.pitch,bird520.heading,bird520.bank);
    _bObj.position.copy(bird520.pos);
    _bObj.quaternion.setFromEuler(_bEuler);
    _bObj.scale.setScalar(S);
    _bObj.updateMatrix();
    bird520.mesh.setMatrixAt(0,_bObj.matrix);
    bird520.mesh.instanceMatrix.needsUpdate=true;
    bird520.anim.setXYZW(0,bird520.ph,bird520.amp,bird520.fold,bird520.fan);
    bird520.anim.needsUpdate=true;
    bird520.look.setXY(0,bird520.yaw,bird520.dip);
    bird520.look.needsUpdate=true;
  }

  function pickBird(ray){
    if(bird520.state!=='perch'&&bird520.state!=='descend')return null;
    const o=ray.origin,d=ray.direction,p=bird520.pos;
    const vx=p.x-o.x,vy=(p.y+.12)-o.y,vz=p.z-o.z;
    const proj=vx*d.x+vy*d.y+vz*d.z;
    if(proj<.3||proj>14)return null;
    const perp2=vx*vx+vy*vy+vz*vz-proj*proj;
    if(perp2>.62*.62)return null;
    return {type:'bird520',t:proj,center:p.clone(),hit:p.clone(),scale:1};
  }

  function touchBird(t){
    if(bird520.state==='none'||bird520.state==='idle')return false;
    bird520.fan=1;bird520.dip=.32;bird520.t=max(0,bird520.t-4);
    singBird520(bird520.pos,t,true);
    mind441.motes.burst(t,bird520.pos.x,bird520.pos.y+.16,bird520.pos.z,14,.48,1.25,.034,1.9,0);
    activeHalos.push({t0:t,dur:2.2,x:bird520.pos.x,y:max(WATER_Y+.03,player.feet+.03),z:bird520.pos.z,s:1.25,tone:0,spin:t});
    S6.override={sel:['birds2','迦陵頻伽 · 聞音念佛、念法、念僧'],until:t+5.5};
    return true;
  }

  // ---- #3 Gaze-Assisted Weightless Soaring ----
  function flightClimb(dt){
    if(!started||!player.flying||!roam.ready()||roam.review.active||sit520.active||dt<=0)return 0;
    let manualVert=touchVert;
    if(keys.has('Space'))manualVert+=1;
    if(keys.has('KeyC'))manualVert-=1;
    if(abs(manualVert)>.05)return 0;
    const front=+(keys.has('KeyW')||keys.has('ArrowUp'))-+(keys.has('KeyS')||keys.has('ArrowDown'))-joy.y;
    if(abs(front)<=.05)return 0;
    // Deadzone 0.085 rad (~4.9 deg) keeps default pitch=-0.06 completely level on horizontal flight tests
    const ap=abs(player.pitch);
    if(ap<=.085)return 0;
    const eff=Math.sign(player.pitch)*(ap-.085)/.915;
    const rate=controls404.fast()?11.4:6.4;
    return clamp(front,-1,1)*sin(clamp(eff,-1.2,1.2))*rate*dt;
  }

  // ---- #4 Indra's Net Sympathetic Sound-and-Light Resonance Chain ----
  let echoCatalog=null;
  const pendingEchoes=[],activeEchoGlows=[];

  function buildEchoCatalog(){
    if(echoCatalog)return echoCatalog;
    echoCatalog=[];
    for(const p of court.lamps)echoCatalog.push({kind:'lamp',x:p.x,y:p.y,z:p.z,tone:0});
    for(const p of houses404.lights)echoCatalog.push({kind:'lamp',x:p.x,y:p.y,z:p.z,tone:0});
    const gatePosts=gates404.batches.at(-1)?.where||[];
    for(const [x,,z] of gatePosts)echoCatalog.push({kind:'lamp',x,y:3.464,z,tone:3});
    for(const [p] of houses404.chimes)echoCatalog.push({kind:'chime',x:p.x,y:p.y,z:p.z,tone:3});
    for(const [p] of poolTower404.chimes)echoCatalog.push({kind:'chime',x:p.x,y:p.y,z:p.z,tone:0});
    for(const [x,y,z] of (realm402.bells||[]))echoCatalog.push({kind:'bell',x,y,z,tone:0});
    for(const h of TONGZI.halls)echoCatalog.push({kind:'bell',x:h.p.x,y:h.p.y+.45*h.s,z:h.p.z,tone:0});
    for(const b of skyCourt405.bells)echoCatalog.push({kind:'skyBell',x:b.base.x,y:b.base.y,z:b.base.z,tone:0,site:b});
    return echoCatalog;
  }

  function onInteract(type,center,hit,t){
    if(!started||!center)return;
    const isLamp=type==='lamp'||type==='window'||type==='shaft';
    const isChime=type==='bell'||type==='skyBell'||type==='chime'||type==='mani'||type==='harp'||type==='tree';
    if(!isLamp&&!isChime)return;
    const cat=buildEchoCatalog();
    const candidates=[];
    for(const n of cat){
      if(n.kind==='skyBell'&&skyCourt405.decks[n.site.court]?.formed<6.8)continue;
      const d=hypot(n.x-center.x,n.y-center.y,n.z-center.z);
      if(d<2.4||d>44)continue;
      const match=isLamp?(n.kind==='lamp'):(n.kind!=='lamp');
      candidates.push({n,d,score:d+(match?0:11)});
    }
    candidates.sort((a,b)=>a.score-b.score);
    const picked=candidates.slice(0,3);
    const delays=[.28,.60,.96],gains=[.64,.44,.29];
    picked.forEach(({n},i)=>{
      const delay=delays[i];
      pendingEchoes.push({
        at:t+delay,x:n.x,y:n.y,z:n.z,kind:n.kind,tone:isLamp?0:n.tone,
        gain:gains[i],step:(i*2+(type==='harp'?(hit?.note||0):1))%10,site:n.site||null
      });
      // Visual light thread arcing from touched jewel toward neighboring responder
      if(!reduceMotion){
        const vx=(n.x-center.x)/max(.35,delay*1.35),vy=(n.y-center.y)/max(.35,delay*1.35)+.35,vz=(n.z-center.z)/max(.35,delay*1.35);
        mind441.motes.one(t+.03*i,center.x,center.y,center.z,vx*.42,vy*.42,vz*.42,.032,delay+.45,isLamp?0:3);
      }
    });
  }

  // ---- #5 Seated Seven-Jewel Lotus Contemplation & Mindful Breath Guide (敷蓮靜坐・隨息觀想) ----
  const sit520=(()=>{
    const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
    const chantKey='pureland.sitchant.v1';
    let active=false,t0=-10,outAt=-10,drop=0,chantOn=true,lastBreathCycle=-1,blessNext=0;
    let seatX=0,seatY=0,seatZ=0,seatSpin=0;
    try{if(typeof localStorage!=='undefined'&&localStorage.getItem(chantKey)==='off')chantOn=false;}catch{}

    // Bottom-left Sit pill button next to #mindBtn442
    const btn=make('button','','');
    btn.id='sitBtn520';btn.type='button';btn.setAttribute('aria-pressed','false');
    btn.title='敷蓮靜坐・隨息觀想 (Z)';
    btn.append(make('span','','靜坐'));
    {const k=make('kbd','','Z');btn.append(k);}

    // Serene bottom-center contemplation bar
    const bar=make('section','','');
    bar.id='sitBar520';bar.hidden=true;bar.setAttribute('aria-label','敷蓮靜坐與隨息導引');
    const lotusWrap=make('div','sitLotus520');
    lotusWrap.setAttribute('aria-hidden','true');
    if(typeof lotusWrap.innerHTML==='string'){
      lotusWrap.innerHTML=`<svg viewBox="-28 -28 56 56" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.35">
        <circle class="sitHalo520" r="22" stroke-dasharray="2 3.5" opacity=".55"/>
        <path d="M0-17C5-10 6-3 0 4C-6-3-5-10 0-17Z" fill="currentColor" fill-opacity=".22"/>
        <path d="M0-17C5-10 6-3 0 4C-6-3-5-10 0-17Z" transform="rotate(60)" fill="currentColor" fill-opacity=".18"/>
        <path d="M0-17C5-10 6-3 0 4C-6-3-5-10 0-17Z" transform="rotate(-60)" fill="currentColor" fill-opacity=".18"/>
        <path d="M0-17C5-10 6-3 0 4C-6-3-5-10 0-17Z" transform="rotate(120)" fill="currentColor" fill-opacity=".14"/>
        <path d="M0-17C5-10 6-3 0 4C-6-3-5-10 0-17Z" transform="rotate(-120)" fill="currentColor" fill-opacity=".14"/>
        <path d="M0-17C5-10 6-3 0 4C-6-3-5-10 0-17Z" transform="rotate(180)" fill="currentColor" fill-opacity=".14"/>
        <circle r="3.2" fill="currentColor" fill-opacity=".7"/>
      </svg>`;
    }
    const textCol=make('div','sitText520');
    const phaseEl=make('span','sitPhase520','吸氣 · 澄心');
    const subEl=make('small','sitSub520','隨息觀想 · 環視自在');
    textCol.append(phaseEl,subEl);

    const chantBtn=make('button','sitToggle520','隨息念佛');
    chantBtn.id='sitChant520';chantBtn.type='button';
    const paintChant=()=>{chantBtn.setAttribute('aria-pressed',String(chantOn));};
    paintChant();
    chantBtn.addEventListener('click',e=>{
      e.stopPropagation();
      chantOn=!chantOn;paintChant();
      try{localStorage?.setItem(chantKey,chantOn?'on':'off');}catch{}
      subEl.textContent=chantOn?'吐氣稱名 · 蓮光相應':'寂靜止觀 · 諦聽法音';
    });

    const riseBtn=make('button','sitRise520','起身');
    riseBtn.id='sitRise520';riseBtn.type='button';

    bar.append(lotusWrap,textCol,chantBtn,riseBtn);
    document.body?.appendChild?.(btn);
    document.body?.appendChild?.(bar);

    function enter(){
      if(active||!started||!roam.ready()||S6.pg?.lock||ceremony404.active||ritualOn)return false;
      if(roam.review.active)return false;
      if(wish442.open)wish442.show(false);
      walk404.stop();keys.clear();joy.x=joy.y=touchVert=0;
      active=true;t0=simT;outAt=-10;lastBreathCycle=0;blessNext=simT+14;
      seatX=player.x;seatZ=player.z;
      seatY=player.flying?player.feet-.46:max(WATER_Y+.03,player.feet+.02);
      seatSpin=player.yaw;
      bar.hidden=false;
      btn.setAttribute('aria-pressed','true');
      document.body?.classList?.add?.('sitting520');
      subEl.textContent=chantOn?'吐氣稱名 · 蓮光相應':'寂靜止觀 · 諦聽法音';
      mind441.motes.gather(simT,seatX,seatY+.35,seatZ,26,2.2,.042,1.35,0);
      mind441.motes.burst(simT+.2,seatX,seatY+.12,seatZ,18,1.35,1.2,.038,2.2,1);
      mind441.chime(0,.46,seatX,seatZ,.02,seatY+.6);
      mind441.chime(4,.34,seatX,seatZ,.24,seatY+.8);
      S6.override={sel:['pg1','敷蓮靜坐 · 結跏趺坐，隨息攝心'],until:simT+6.2};
      MIRROR.invalidate();
      return true;
    }

    function leave(quiet=false){
      if(!active)return false;
      active=false;outAt=simT;
      bar.hidden=true;
      btn.setAttribute('aria-pressed','false');
      document.body?.classList?.remove?.('sitting520');
      document.documentElement?.style?.setProperty?.('--breath520','0');
      if(!quiet){
        mind441.motes.burst(simT,seatX,seatY+.18,seatZ,14,1.2,1.35,.034,1.75,0);
        mind441.chime(5,.32,seatX,seatZ,.02,seatY+.7);
      }
      roam.wake?.();
      MIRROR.invalidate();
      return true;
    }

    function toggle(){return active?leave():enter();}

    btn.addEventListener('click',e=>{e.stopPropagation();btn.blur?.();toggle();});
    riseBtn.addEventListener('click',e=>{e.stopPropagation();riseBtn.blur?.();leave();});

    // Add '坐 · 敷蓮靜坐' petal to 應念 ring (no `stop` property -> keeps directory count intact)
    wish442.add({
      key:'sit520',char:'坐',name:'敷蓮靜坐',colour:'#e6be6a',text:'pg1',
      call:()=>toggle()
    });

    const moveCodes=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyC','KeyF']);
    addEventListener('keydown',e=>{
      if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
      const act=controls404.action?.(e.code)||e.code;
      if(e.code==='KeyZ'){
        if(!started||S6.pg?.lock||ceremony404.active||ritualOn)return;
        if(document.getElementById('settings404')?.open||document.getElementById('journey')?.open)return;
        e.preventDefault();
        toggle();
        return;
      }
      if(!active)return;
      if(e.code==='Escape'||moveCodes.has(act)||moveCodes.has(e.code)){
        if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation?.();}
        leave();
      }
    },true);

    function update(t,dt,inPool,groundY){
      if(active){
        if(!started||S6.pg?.lock||ceremony404.active||ritualOn||hypot(joy.x,joy.y)>.24||abs(touchVert)>.2){
          leave(true);
        }else if(hypot(player.x-seatX,player.z-seatZ)>1.6){
          // Visitor traveled via Journey dialog or external teleport
          leave(true);
        }else{
          player.x=seatX;player.z=seatZ;walk404.stop();
          const targetSeatY=player.flying?player.feet-.46:max(inPool?WATER_Y+.03:-99,groundY+.02);
          seatY+=(targetSeatY-seatY)*min(1,dt*6);
          const minDrop=player.flying?-.52:max(-.62,(max(inPool?WATER_Y:groundY,groundY)+.94)-(player.feet+EYE));
          drop+=(minDrop-drop)*(dt>0?1-Math.exp(-4.2*dt):1);

          // 10.0s mindful breath cycle: 4.0s inhale -> 1.5s hold -> 4.5s exhale
          const age=max(0,t-t0),cyc=Math.floor(age/10),u=age-cyc*10;
          let label='吸氣 · 澄心',ringScale=.84,veil=.05;
          if(u<4){
            const k=smooth(u,0,4);
            label='吸氣 · 澄心';ringScale=.82+.26*k;veil=.04+.19*k;
          }else if(u<5.5){
            label='安住 · 觀照';ringScale=1.08;veil=.23;
          }else{
            const k=1-smooth(u,5.5,10);
            label=chantOn?'吐氣 · 稱名':'吐氣 · 放捨';ringScale=.82+.26*k;veil=.04+.19*k;
            if(chantOn&&cyc>=1&&lastBreathCycle!==cyc){
              lastBreathCycle=cyc;
              S6.recite?.();
            }
          }
          if(phaseEl.textContent!==label)phaseEl.textContent=label;
          bar.style?.setProperty?.('--lotus520',ringScale.toFixed(3));
          document.documentElement?.style?.setProperty?.('--breath520',(reduceMotion?veil*.35:veil).toFixed(3));

          if(t>=blessNext){
            blessNext=t+20;
            flowerfall404.bless?.(t,[seatX,max(0,seatY),seatZ],14);
          }
        }
      }else if(abs(drop)>1e-4){
        drop*=dt>0?Math.exp(-7.5*dt):0;
        if(abs(drop)<1e-4)drop=0;
      }

      // Render self-manifested Seven-Jewel Lotus Throne (bloom in & dissolve out)
      throneFlowers.begin();throneGlows.begin();
      let show=0,open=0;
      if(active){
        show=smooth(t-t0,0,.95);
        open=.35+.65*smooth(t-t0,.1,1.65);
      }else if(outAt>0&&t-outAt<1.45){
        show=1-smooth(t-outAt,0,1.45);
        open=1-.35*smooth(t-outAt,0,1.45);
      }
      if(show>.004){
        const breath=.5+.5*sin((t-t0)*.6283);
        throneFlowers.put(seatX,seatY/.42,seatZ,1.34,open,show,seatSpin+t*.035,1,null,.4);
        throneFlowers.put(seatX,(seatY+.022)/.42,seatZ,.94,min(1,open*1.08),show*.94,-seatSpin-t*.025,0,null,1.7);
        throneGlows.put(seatX,seatY+.01,seatZ,2.55+.18*breath,(t*.22)%1,show*(.62+.16*breath),t*.35,0);
        throneGlows.put(seatX,seatY+.015,seatZ,1.55,((t*.22)+.5)%1,show*.48,-t*.28,3);
      }
      throneFlowers.end();throneGlows.end();
    }

    return {
      enter,leave,toggle,update,btn,bar,
      get active(){return active;},
      get t0(){return t0;},
      get sitDrop(){return drop;},
      get chant(){return chantOn;}
    };
  })();

  // ---- Master per-frame update ----
  function update(t,dt,env){
    const {inPool=false,groundY=0,moveSpd=0,poolDepth=.45}=env||{};

    // Watch S6.count for Nianfo recitation chorus
    if(started&&(S6.count||0)>lastS6Count){
      lastS6Count=S6.count;
      triggerReciteResonance(t);
    }else if(!started){
      lastS6Count=S6.count||0;
    }

    // Padma halo radiance: strictly 1.50 except during active Nianfo swell
    const radU=padma404?.halo?.material?.uniforms?.radiance;
    if(radU){
      if(started&&t<padmaHaloUntil&&padmaHaloUntil>padmaHaloStart){
        const u=clamp((t-padmaHaloStart)/(padmaHaloUntil-padmaHaloStart),0,1);
        radU.value=1.50+.55*sin(PI*u);
      }else if(radU.value!==1.50){
        radU.value=1.50;
      }
    }

    // Stillness timer & calm proximity greeting
    if(started&&roam.ready()&&moveSpd<.42&&!player.flying)stillTime+=dt;
    else stillTime=0;
    if(stillTime>=1.08)checkProximityGreeting(t);

    // Fire due Nianfo chorus waves
    for(let i=pendingWaves.length-1;i>=0;i--){
      const w=pendingWaves[i];
      if(t>=w.at){
        pendingWaves.splice(i,1);
        activeHalos.push({t0:t,dur:2.35,x:w.x,y:w.y,z:w.z,s:1.55*w.s,tone:w.tone,spin:w.idx*.9});
        mind441.motes.burst(t,w.x,w.crownY,w.z,8,.42*w.s,1.35,.034,1.85,w.tone);
        if(w.idx<3)mind441.chime(2+w.idx*2,.33-w.idx*.07,w.x,w.z,.04,w.crownY);
      }
    }

    // Fire due Indra's Net sympathetic echoes (#4)
    for(let i=pendingEchoes.length-1;i>=0;i--){
      const e=pendingEchoes[i];
      if(t>=e.at){
        pendingEchoes.splice(i,1);
        activeEchoGlows.push({t0:t,dur:1.95,x:e.x,y:max(0,e.y-.35),z:e.z,s:1.45,tone:e.tone,gain:e.gain});
        mind441.motes.burst(t,e.x,e.y,e.z,10,.42,.95,.034,1.65,e.tone);
        if(e.kind==='skyBell'&&e.site)e.site.pulse=max(e.site.pulse||0,e.gain);
        mind441.chime(e.step,e.gain*.62,e.x,e.z,.01,e.y);
        if(audio.on){
          const sk=e.kind==='lamp'?'lamp':e.kind==='skyBell'?'chime':e.kind;
          audio.echo404?.(sk,e.x,e.z,e.step,e.y);
        }
      }
    }

    // #2A & #3B Continuous Eight-Merit-Water wading wake & low-altitude flight water skimming
    const vel=walk404.velocity?walk404.velocity():{vx:0,vz:0,speed:moveSpd};
    const dirLen=max(.001,hypot(vel.vx,vel.vz));
    const dirX=moveSpd>.15?vel.vx/dirLen:-sin(player.yaw);
    const dirZ=moveSpd>.15?vel.vz/dirLen:-cos(player.yaw);
    const wading=started&&roam.ready()&&inPool&&!player.flying&&player.onGround&&!S6.pg?.lock&&!sit520.active;
    const skimming=started&&roam.ready()&&player.flying&&inPool&&player.feet>=WATER_Y-.22&&player.feet<=WATER_Y+2.15&&moveSpd>2.1;

    if(wading||skimming){
      const targetAmp=skimming?clamp(.35+moveSpd*.06,.35,.95):clamp(.24+moveSpd*.18+poolDepth*.2,.24,.88);
      wadeWakeAmp+=(targetAmp-wadeWakeAmp)*min(1,dt*6.5);
      if(!RUYI.state.active){
        RUYI.uniforms.uWet404.value.set(player.x+dirX*.24,player.z+dirZ*.24,t-.32,wadeWakeAmp);
      }
      if(wading&&moveSpd>.35){
        if(!Number.isFinite(lastWadeX)){lastWadeX=player.x;lastWadeZ=player.z;}
        const wd=hypot(player.x-lastWadeX,player.z-lastWadeZ);
        lastWadeX=player.x;lastWadeZ=player.z;
        if(wd<1.6){
          wadeMoteAcc+=wd;
          if(wadeMoteAcc>=.56){
            wadeMoteAcc%=.56;
            if(!reduceMotion)mind441.motes.burst(t,player.x+dirX*.25,WATER_Y+.05,player.z+dirZ*.25,4,.32,.55,.025,1.25,3);
          }
        }
      }else{lastWadeX=player.x;lastWadeZ=player.z;}

      if(skimming){
        if(!Number.isFinite(lastSkimX)){lastSkimX=player.x;lastSkimZ=player.z;}
        const sd=hypot(player.x-lastSkimX,player.z-lastSkimZ);
        lastSkimX=player.x;lastSkimZ=player.z;
        if(sd<2.5){
          skimAcc+=sd;
          if(skimAcc>=.44){
            skimAcc%=.44;
            visits402.ripple(player.x-dirX*.32,player.z-dirZ*.32,t);
            if(!reduceMotion)mind441.motes.burst(t,player.x,WATER_Y+.06,player.z,6,.48,.85,.03,1.35,3);
            if(t-lastSkimChimeT>.42){
              lastSkimChimeT=t;
              mind441.chime(6+Math.floor(rnd()*3),.24,player.x,player.z,.01,WATER_Y+.2);
              audio.step518?.('water',{depth:.18,speed:moveSpd,x:player.x,y:WATER_Y,z:player.z});
            }
          }
        }
      }else{lastSkimX=NaN;skimAcc=0;}
    }else{
      lastWadeX=NaN;lastSkimX=NaN;wadeMoteAcc=0;skimAcc=0;
      if(wadeWakeAmp>.002){
        wadeWakeAmp*=dt>0?Math.exp(-4.5*dt):0;
        if(!RUYI.state.active){
          if(wadeWakeAmp>.004)RUYI.uniforms.uWet404.value.w=wadeWakeAmp;
          else{wadeWakeAmp=0;RUYI.uniforms.uWet404.value.set(0,0,-100,0);}
        }
      }
    }

    // #3C High-speed flight peripheral wind-stream veil
    const windTarget=(started&&roam.ready()&&player.flying&&!reduceMotion&&!roam.review.active&&moveSpd>4.2)?
      clamp((moveSpd-4.2)/9.8,0,1)*.42:0;
    if(abs(windTarget-lastWind520)>.01){
      lastWind520=windTarget;
      document.documentElement?.style?.setProperty?.('--wind520',windTarget.toFixed(3));
    }

    // #2B Subtle Seven-Jewel Step-Lotus Imprints on beryl ground & gold walkways
    const dryWalk=started&&roam.ready()&&stepLotusOn&&!inPool&&!player.flying&&player.onGround&&
      abs(player.feet)<.14&&!sit520.active&&!(footlotus441?.live?.length>0);
    if(dryWalk){
      if(!Number.isFinite(lastStepX)){lastStepX=player.x;lastStepZ=player.z;}
      const d=hypot(player.x-lastStepX,player.z-lastStepZ);
      if(d>2.2){lastStepX=player.x;lastStepZ=player.z;stepAcc=0;}
      else if(d>.002){
        stepAcc+=d;lastStepX=player.x;lastStepZ=player.z;
        if(stepAcc>=.84){
          stepAcc%=.84;
          const lat=.125*stepSide;stepSide=-stepSide;
          const sx=player.x-dirZ*lat-dirX*.12,sz=player.z+dirX*lat-dirZ*0.12;
          const tone=onRoad(sx,sz,.4)?0:(stepTone++%7);
          if(stepMarks.length>=14)stepMarks.shift();
          stepMarks.push({t0:t,x:sx,y:max(0,groundY)+.012,z:sz,s:.29+.03*(stepTone%2),spin:atan2(dirX,dirZ),tone});
        }
      }
    }else{lastStepX=NaN;stepAcc=0;}

    // Draw Step-Lotus pool
    stepFlowers.begin();stepGlows.begin();
    for(let i=stepMarks.length-1;i>=0;i--){
      const m=stepMarks[i],age=t-m.t0;
      if(age>1.95){stepMarks.splice(i,1);continue;}
      const show=smooth(age,0,.22)*(1-smooth(age,1.05,1.95));
      const open=.45+.55*smooth(age,0,.5);
      stepFlowers.put(m.x,m.y/.24,m.z,m.s,open,show*.78,m.spin,m.tone,null,i*.7);
      stepGlows.put(m.x,m.y,m.z,m.s*2.05,clamp(age/1.3,0,1),show*.36,m.spin,m.tone);
    }
    stepFlowers.end();stepGlows.end();

    // Draw Assembly / Greeting / Bird floating lotus & floor halos
    greetFlowers.begin();
    for(let i=activeGreets.length-1;i>=0;i--){
      const g=activeGreets[i],age=t-g.t0;
      if(age>g.dur){activeGreets.splice(i,1);continue;}
      const show=smooth(age,0,.45)*(1-smooth(age,g.dur-.85,g.dur));
      const open=.3+.7*smooth(age,0,.95);
      greetFlowers.put(g.x,g.y,g.z,g.s,open,show,g.spin+age*.18,g.tone,null,i);
    }
    if((bird520.state==='perch'||bird520.state==='descend')&&bird520.perchKind==='lotus'){
      const bShow=bird520.state==='perch'?1:smooth(3.2-bird520.pos.distanceTo(bird520.target),0,2.8);
      if(bShow>.02)greetFlowers.put(bird520.target.x,bird520.target.y-.16,bird520.target.z,.36,.92,bShow*.92,t*.25,0,null,2.1);
    }
    greetFlowers.end();

    assemblyGlows.begin();
    for(let i=activeHalos.length-1;i>=0;i--){
      const h=activeHalos[i],age=t-h.t0;
      if(age>h.dur){activeHalos.splice(i,1);continue;}
      const show=smooth(age,0,.3)*(1-smooth(age,h.dur-.8,h.dur));
      assemblyGlows.put(h.x,h.y,h.z,h.s,clamp(age/1.45,0,1),show*.68,h.spin+age*.3,h.tone);
    }
    assemblyGlows.end();

    echoGlows.begin();
    for(let i=activeEchoGlows.length-1;i>=0;i--){
      const e=activeEchoGlows[i],age=t-e.t0;
      if(age>e.dur){activeEchoGlows.splice(i,1);continue;}
      const show=smooth(age,0,.18)*(1-smooth(age,e.dur-.7,e.dur))*e.gain;
      echoGlows.put(e.x,e.y+.02,e.z,e.s,clamp(age/1.25,0,1),show*.85,age*.4,e.tone);
    }
    echoGlows.end();

    // Update companion bird & seated contemplation
    updateCompanionBird(t,dt,moveSpd);
    sit520.update(t,dt,inPool,groundY);
  }

  return {
    update,flightClimb,onInteract,pickBird,touchBird,
    sit:sit520,bird:bird520,
    setStepLotus,
    get stepLotus(){return stepLotusOn;},
    get sitDrop(){return sit520.sitDrop;},
    get stepCount(){return stepMarks.length;},
    get echoPending(){return pendingEchoes.length;},
    get chorusPending(){return pendingWaves.length;},
    get wakeAmp(){return wadeWakeAmp;}
  };
})();
