// The central pool and its eight neighbours are a game layout, not a canonical map.
const realm402=makeRealm(THREE,LOW,ponds402,window.__HALLS,trees,terraces,towers,onRoad,toBuddha,shared,reduceMotion);
scene.add(realm402.top);
const gardenWater402=new THREE.Mesh(mergeGeometries(realm402.basins.map(([x,y,z,r])=>
  new THREE.CircleGeometry(r,32).rotateX(-Math.PI/2).translate(x,y,z))),water.material);
gardenWater402.name='外園盂池 · 水面';
scene.add(gardenWater402); MIRROR.hide.push(gardenWater402);
const visits402=(()=>{
  const panel=document.getElementById('journey'), trigger=document.getElementById('journeyBtn');
  const destinations=ponds402.map(({x,z,name},i)=>({name,desc:stones402[i][0],x,z:z+38.4,yaw:0,pitch:-.16,sel:'g'+(i+1)}));
  const [hx,hz]=window.__HALLS, [tx,,tz]=realm402.extras[4],skyT=terraces[0];
  const [bx,,bz]=realm402.banks[0];
  const depths=[.09,.45,.86,1.34],choices=['至足','至膝','至腰','至頸'];
  let level=0,guide=null;
  // The tour of a sight registers here, to give way to any other journey.
  const tour={leave(){},begin(){}};
  const depthButtons=choices.map((name,i)=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=name;b.style.setProperty('--stone','#589d9d');
    b.addEventListener('click',()=>setDepth(i));
    document.getElementById('depthStops').appendChild(b);
    return b;
  });
  function setDepth(i){
    level=i;
    depthButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===level)));
  }
  setDepth(0);
  function waterFloor(x,z){
    if(S6.pg?.lock||player.flying||!started)return WATER_Y+.05;
    // Ease in across the bank and submerged stairs, keeping the eye above the water.
    const well=houses404.well(x,z);
    if(well)return WATER_Y+.18-(depths[level]+.18)*THREE.MathUtils.smoothstep(well,.13,1.5);
    const basin=12.36-Math.max(Math.abs(x-courtSite404.x),Math.abs(z-courtSite404.z));
    if(basin>0)return WATER_Y+.05-(depths[level]+.05)*THREE.MathUtils.smoothstep(basin,.12,2.52);
    for(const q of ponds402){
      const d=P-Math.max(Math.abs(x-q.x),Math.abs(z-q.z));
      if(d>0)return WATER_Y+.05-(depths[level]+.05)*THREE.MathUtils.smoothstep(d,.3,2.6);
    }
    return 0;
  }
  destinations.push(
    {name:'旃檀林',desc:'池岸垂華',x:bx-5,z:bz+4,yaw:-.896,pitch:.09,sel:'candana'},
    {name:'七重行樹',desc:'行行相值',x:264,z:97,yaw:0,pitch:.212,sel:'order404'},
    {name:'七寶講堂',desc:'真珠交絡',x:hx-20,z:hz,yaw:-Math.PI/2,pitch:.512,sel:'netHall'},
    {name:'道場樹',desc:'寶網垂瓔',x:-69,y:20,z:sanctuarySite404.bodhiZ+15,yaw:-1.357,pitch:.178,sel:'bodhi'},
    {name:'重簷寶閣',desc:'外園寶林',x:tx,z:tz+17,yaw:0,pitch:.28,sel:'openHall'},
    {name:'光明臺',desc:'懸空天樂',x:skyT.x-26,z:skyT.z+9,y:skyT.y+5.2-EYE,
      yaw:Math.atan2(-26,9),pitch:.065,sel:'terrace',skyCourt:0,skyAge:7.882}
  );
  // Stable direct links also work without a server.
  const landmarks=['sandalwood','avenue','lecture','bodhi','pagoda','lights'];
  destinations.forEach((d,i)=>d.key=i<9?'pool'+(i+1):landmarks[i-9]);
  function reset(){
    keys.clear();looks.clear();joy.x=joy.y=touchVert=0;joyId=null;knob.style.transform='';
  }
  // The tour passes 'cut' after a dissolve and 'glide' when the camera has
  // already flown to the stop. A glide keeps the picture that is on screen.
  let travelVeilTimer518=0;
  function flashTravelVeil518(){
    if(reduceMotion)return;
    const v=document.getElementById('travelVeil518');
    if(!v)return;
    clearTimeout(travelVeilTimer518);
    const done=()=>{v.classList.remove('on518');};
    v.classList.remove('on518');
    void v.offsetWidth;
    v.addEventListener?.('animationend',done,{once:true});
    v.classList.add('on518');
    travelVeilTimer518=setTimeout(done,2200);
  }
  function travel(i,by=''){
    if(!started||ritualOn||S6.pg?.lock)return;
    const d=typeof i==='object'?i:destinations[i];
    if(!d)return;
    const moved=Math.hypot(player.x-d.x,player.z-d.z,(player.feet||0)-(d.y||d.floor||0))>2.5;
    if(!by&&moved){flashTravelVeil518();audio.step518?.('travel');}
    if(!by)tour.leave();
    if(panel.open)guide?.mark(d);
    skyCourt405.reveal(d);
    reset();window.__pureLand?.roam?.reset(d,by==='glide');if(player.flying!==!!d.y)setFlying(!!d.y);
    Object.assign(player,{x:d.x,z:d.z,yaw:d.yaw,pitch:d.pitch,feet:d.y||d.floor||0,y:(d.y||d.floor||0)+EYE,onGround:!d.y,vy:0});
    if(by!=='glide')RT.reset=true;
    S6.override=null;lens404.aim(d);
    card.classList.remove('show','full');currentKey=null;
    for(const ripple of ripples402.value)ripple.z=-100;
    lastX=d.x;lastZ=d.z;passageTimer=0;dwellUntil=simT+3.8;arrived=d;
    showPassage([d.sel,d.name+' · '+d.desc]);if(!by)tip(d.name+'　'+d.desc,2400);
    trigger.blur();
  }
  function toggle(){
    if(panel.open){panel.close();return;}
    if(!started||ritualOn)return;
    if(S6.pg?.lock){tip('請待觀想結束後再遊境',2000);return;}
    tour.leave();reset();window.__pureLand?.roam?.release();
    if(!guide)guide=journeyGuide404(panel,roam.directory,(sight,key)=>{
      panel.close();trigger.blur();tour.begin(sight,key);
    });
    panel.showModal();guide.open(arrived);
  }
  trigger.addEventListener('click',toggle);
  panel.addEventListener('close',reset);
  // A modal backdrop delivers events to the dialog. Only accept a whole
  // primary click outside the panel. A scrollbar drag is not a game click.
  let outside=false;
  function overScene(e){
    if(e.target!==panel||e.button!==0)return false;
    const r=panel.getBoundingClientRect();
    return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;
  }
  panel.addEventListener('pointerdown',e=>{outside=overScene(e);});
  panel.addEventListener('pointercancel',()=>{outside=false;});
  panel.addEventListener('click',e=>{
    if(!outside||!overScene(e))return;
    outside=false;e.preventDefault();e.stopPropagation();
    panel.close();trigger.blur();
    // Pointer lock needs the very same trusted user gesture.
    window.__pureLand?.roam?.enterFromJourney(e);
  });
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(document.getElementById('settings404').open)return;
    if(panel.open){
      e.stopImmediatePropagation();
      if(e.isComposing||e.target?.tagName==='INPUT')return;
    }
    if(e.code==='KeyM'&&!e.repeat){e.preventDefault();toggle();}
    if(e.code==='KeyV'&&!e.repeat&&started&&!ritualOn&&!S6.pg?.lock){
      setDepth((level+1)%choices.length);
      tip('入池水深　'+choices[level],1900);
    }
    if(e.target===trigger&&(e.code==='Enter'||e.code==='Space')) e.stopImmediatePropagation();
  },true);

  let lastX=0,lastZ=0,slot=0,lastT=-5,wadeSide520=1,arrived=null,dwellUntil=-1;
  function ripple(x,z,t){
    if(!reduceMotion){ripples402.value[slot].set(x,z,t);slot=(slot+1)%ripples402.value.length;}
  }
  function update(t,inPool){
    realm402.update(t,started?player:camera.position);
    const dx=player.x-lastX,dz=player.z-lastZ,travel=Math.hypot(dx,dz);
    if(!inPool||player.flying||!player.onGround||S6.pg?.lock||!started){lastX=player.x;lastZ=player.z;return;}
    if(travel>.48&&t-lastT>.14&&!reduceMotion){
      const inv=1/Math.max(.001,travel),lat=.14*wadeSide520;wadeSide520=-wadeSide520;
      ripple(player.x-dz*inv*lat,player.z+dx*inv*lat,t);
      audio.step518?.('water',{depth:depths[level],speed:typeof walk404!=='undefined'?walk404.velocity?.().speed??3.6:3.6,x:player.x,y:WATER_Y,z:player.z});
      lastX=player.x;lastZ=player.z;lastT=t;
    }
  }
  function passage(){
    const {x,z,feet:h}=player;
    // Keep the passage while the visitor is studying the glass or an altar.
    if((arrived?.altar||arrived?.walker)&&window.__pureLand?.roam?.review.stop===arrived)
      return [arrived.sel,arrived.name+' · '+arrived.desc];
    const throughGlass=player.pitch<-.37&&(arrived?.key==='berylLight'?Math.abs(h-arrived.y)<1.2:
      (arrived?.key==='shaftCrown'||arrived?.key==='goldShaft'||arrived?.key==='shaftDepth'||arrived?.shaftFrame)&&h<4);
    const fruit=(arrived?.key==='tenLands'||arrived?.key==='fruitLight')&&
      Math.abs(h-arrived.y)<.64&&Math.cos(player.yaw-arrived.yaw)>.89&&Math.abs(player.pitch-arrived.pitch)<.43;
    if(arrived&&(simT<dwellUntil||throughGlass||fruit)&&Math.hypot(x-arrived.x,z-arrived.z)<1.2)
      return [arrived.sel,arrived.name+' · '+arrived.desc];
    arrived=null;
    for(const d of houses404.sites)if(Math.hypot(x-d.x,z-d.z)<d.s*19.6&&h<22){
      if(houses404.well(x,z)&&h<0)return ['wave402',d.name+' · 八功德水'];
      return [h>4.8?'vista404':d.kind===0?'pearl404':'palace404',d.name];
    }
    if(Math.abs(x-courtSite404.x)<25&&Math.abs(z-courtSite404.z)<28){
      if(h>4.3&&Math.hypot(x-courtSite404.x,z-courtSite404.z)<11)return ['fruit403'];
      if(Math.max(Math.abs(x-courtSite404.x),Math.abs(z-courtSite404.z))<12.36&&h<0)return ['wave402'];
      return ['tree404'];
    }
    if(Math.abs(x-264)<20&&z>-139&&z<105)return ['order404'];
    if(h<2.2){
      for(const [bx,,bz,r,side] of realm402.basins)
        if(Math.hypot(x-bx,z-bz)<r+1.8)return ['basins402',side<0?'硨磲池・瑪瑙沙':'瑪瑙池・硨磲沙'];
      if(realm402.banks.some(p=>Math.hypot(x-p[0],z-p[2])<5))return ['candana'];
    }
    if(poolTower404.clear(x,z,1.45)&&h<26)return ['tower','觀池寶樓'];
    if(Math.hypot(Math.abs(x)-hx,z-hz)<22.5*lecture404.scale&&h<30*lecture404.scale)return ['netHall'];
    if(realm402.extras.some(p=>Math.hypot(x-p[0],z-p[2])<12)&&h<16)return ['openHall'];
    if(h>2&&TONGZI.halls.some(({p,s})=>Math.abs(p.y+.38*s-h-EYE)<s&&Math.hypot(x-p.x,z-p.z)<2.46*s))
      return ['treesH','妙華宮殿 · 諸天童子'];
    if(Math.hypot(x,z-sanctuarySite404.bodhiZ)<27&&h<76)return ['bodhi'];
    for(let i=0;i<ponds402.length;i++){
      const pl=ponds402[i],d=Math.max(Math.abs(x-pl.x),Math.abs(z-pl.z));
      if(d<P-1&&d>P-6&&h<1)return ['wave402',stones402[i][0]];
    }
    return null;
  }
  return {travel,tour,destinations,update,passage,setDepth,waterFloor,ripple,depth:()=>depths[level]};
})();
