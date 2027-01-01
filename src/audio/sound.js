// R513, R514, R517. What the visitor hears: 3D HRTF spatialized wind, water fountains, birds, jewel bells,
// gallery musicians, sky instruments and interactive chimes, all sharing the zone-aware halls of orchestra.js.
const audio={ctx:null,master:null,on:true,treeNear:0,poolNear:0,gust:.3,birdNear:0,band:null,zone:{hall:0,water:0,sky:0}};
function startAudio(){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const ac=new AC();audio.ctx=ac;
  // The last thing before the ear: it only leans on a peak, when many hands strike at once.
  const guard=ac.createDynamicsCompressor(),after=ac.createGain();
  guard.threshold.value=-9;guard.knee.value=6;guard.ratio.value=12;guard.attack.value=.004;guard.release.value=.28;after.gain.value=.85;guard.connect(after).connect(ac.destination);
  const master=ac.createGain();master.gain.value=0;const duck=ac.createGain();master.connect(duck).connect(guard);
  audio.listeningDuck=duck;audio.lectureOut=guard;audio.master=master;
  master.gain.linearRampToValueAtTime(.0001,ac.currentTime);master.gain.linearRampToValueAtTime(.55,ac.currentTime+4);
  const band=audio.band=orchestra514(ac,master,{compact:LOW});
  // Wind, water and birds: their own way out, with the same hall behind them.
  const bus=ac.createGain();bus.gain.value=1.5;bus.connect(master);audio.bus=bus;const far=ac.createGain();far.gain.value=.5;bus.connect(far).connect(band.send);
  const hz=n=>440*2**((n-69)/12),live=()=>audio.on&&ac.state==='running'&&!document.hidden;

  // The instruments are built in a worker, the most needed notes first. Where there is no worker they are
  // built here, one at a time with a rest between them.
  {
    const batches=voices514(LOW).list(LOW),jobs=batches.flat(),first=batches[0].length;let done=0,worker=null,url='',ended=false;
    const got=e=>{band.add(e);done++;if(done===3)band.begin();if(done===first)band.open();if(done===jobs.length&&worker){worker.terminate();URL.revokeObjectURL(url);worker=null;}};
    const here=()=>{if(ended)return;ended=true;const maker=voices514(LOW);let k=done;const one=()=>{if(k>=jobs.length)return;got(maker.make(jobs[k++]));setTimeout(one,LOW?90:45);};one();};
    try{
      url=URL.createObjectURL(new Blob(['const maker=('+voices514+')('+(LOW?'true':'false')+');onmessage=q=>{for(const j of q.data){const e=maker.make(j);postMessage(e,e.ch.map(d=>d.buffer));}};'],{type:'text/javascript'}));
      worker=new Worker(url);
      worker.onmessage=m=>got(m.data);
      worker.onerror=e=>{e.preventDefault?.();worker?.terminate();worker=null;here();};
      worker.postMessage(jobs);
    }catch{worker=null;here();}
  }

  // Real-time 3D AudioListener pose tracking so turning one's head or walking past a sound rotates it smoothly in 3D.
  let lastPose=-1;
  audio.pose517=(x,y,z,yaw,pitch=0)=>{
    const L=ac.listener;if(!L||ac.state!=='running')return;
    const t=ac.currentTime;if(t-lastPose<.022)return;lastPose=t;
    const cp=Math.cos(pitch),sp=Math.sin(pitch),sy=Math.sin(yaw),cy=Math.cos(yaw);
    const fx=-sy*cp,fy=sp,fz=-cy*cp,ux=sy*sp,uy=cp,uz=cy*sp;
    if(L.positionX){
      L.positionX.setTargetAtTime(x,t,.024);L.positionY.setTargetAtTime(y,t,.024);L.positionZ.setTargetAtTime(z,t,.024);
      L.forwardX.setTargetAtTime(fx,t,.024);L.forwardY.setTargetAtTime(fy,t,.024);L.forwardZ.setTargetAtTime(fz,t,.024);
      L.upX.setTargetAtTime(ux,t,.024);L.upY.setTargetAtTime(uy,t,.024);L.upZ.setTargetAtTime(uz,t,.024);
    }else{
      L.setPosition?.(x,y,z);L.setOrientation?.(fx,fy,fz,ux,uy,uz);
    }
  };

  // Wind, ambient waterside bed, and a 3D-spatialized Mani fountain / golden-channel stream voice.
  const nb=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),nd=nb.getChannelData(0);
  for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const mkNoise=(type,freq,q,gain,dest=bus)=>{
    const s=ac.createBufferSource();s.buffer=nb;s.loop=true;
    const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;
    const g=ac.createGain();g.gain.value=gain;s.connect(f).connect(g).connect(dest);s.start();return {f,g};
  };
  audio.wind=mkNoise('lowpass',500,.5,.025);
  audio.water=mkNoise('bandpass',1800,1.2,0);
  const flightAir=mkNoise('bandpass',580,1.15,0);
  let fountainPan=null,fountainStream=null,fountainSparkle=null;
  if(ac.createPanner){
    fountainPan=ac.createPanner();
    fountainPan.panningModel=LOW?'equalpower':'HRTF';
    fountainPan.distanceModel='inverse';fountainPan.refDistance=5.5;fountainPan.maxDistance=95;fountainPan.rolloffFactor=1.1;
    fountainPan.connect(bus);
    fountainStream=mkNoise('bandpass',1280,1.5,0,fountainPan);
    fountainSparkle=mkNoise('bandpass',3400,2.2,0,fountainPan);
  }
  audio.space517=(z={})=>{
    const t=ac.currentTime;
    audio.zone.hall=z.hall??0;audio.zone.water=z.water??0;audio.zone.sky=z.sky??0;
    band.space(audio.zone);
    if(fountainPan&&Number.isFinite(z.fx)){
      if(fountainPan.positionX){
        fountainPan.positionX.setTargetAtTime(z.fx,t,.18);
        fountainPan.positionY.setTargetAtTime(z.fy??1.4,t,.18);
        fountainPan.positionZ.setTargetAtTime(z.fz,t,.18);
      }else fountainPan.setPosition?.(z.fx,z.fy??1.4,z.fz);
      const lv=Math.max(0,Math.min(1,z.fLevel??0));
      fountainStream.g.gain.setTargetAtTime(.022*lv,t,.35);
      fountainSparkle.g.gain.setTargetAtTime(.009*lv*(.75+.25*audio.gust),t,.35);
    }
  };

  // Fallback stereo seats + transient 3D HRTF panners that self-disconnect when their phrase finishes.
  const side=(x,z)=>{const dx=x-camera.position.x,dz=z-camera.position.z,d=Math.hypot(dx,dz)||1;return Math.max(-.8,Math.min(.8,(dx*Math.cos(player.yaw)-dz*Math.sin(player.yaw))/d*.8));};
  const seats=new Map(),seat=v=>{if(!ac.createStereoPanner)return bus;const k=Math.round(v*10);if(!seats.has(k)){const p=ac.createStereoPanner();p.pan.value=k/10;p.connect(bus);seats.set(k,p);}return seats.get(k);};
  const panTo=(x,z)=>seat(side(x,z));
  function spatial404(x,y,z,{dur=.6,ref=6.5,roll=.85}={}){
    if(!ac.createPanner||!Number.isFinite(x)||!Number.isFinite(z))return panTo(x??0,z??0);
    const py=Number.isFinite(y)?y:(player.y??1.7);
    const p=ac.createPanner();
    p.panningModel=LOW?'equalpower':'HRTF';
    p.distanceModel='inverse';p.refDistance=ref;p.maxDistance=160;p.rolloffFactor=roll;
    if(p.positionX){p.positionX.value=x;p.positionY.value=py;p.positionZ.value=z;}
    else p.setPosition?.(x,py,z);
    p.connect(bus);
    setTimeout(()=>{try{p.disconnect();}catch{}},Math.max(120,Math.ceil(dur*1000)+140));
    return p;
  }

  // 風吹寶樹寶網: jewel-net bells ringing overhead in 3D from the nearest Seven-Jewel Tree crown.
  const bellNotes=[74,76,78,81,83,86,88];
  function bell(){
    let closest=36,az=0,best=null;
    for(const b of realm402.bells){
      const [x,y,z]=b,dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,y-player.y,dz);
      if(d<closest){closest=d;best=b;az=(dx*Math.cos(player.yaw)-dz*Math.sin(player.yaw))/Math.max(1,d);}
    }
    const chime=(1-closest/36)*(.44+.56*audio.gust),s=chime>0?az*.85:Math.random()*1.6-.8;
    const pos=best?{x:best[0],y:best[1],z:best[2],ref:7.5,roll:.5}:null;
    if(live()){
      const n=bellNotes[Math.floor(Math.random()*bellNotes.length)],near=.24+audio.treeNear*.24+chime*.5;
      band.note('chime',n,{vel:.3+.2*Math.random(),quiet:near,side:s,pos});
      if(Math.random()<.35)band.note('bell',86+Math.floor(Math.random()*3),{vel:.35,quiet:near*.7,side:s,pos,at:ac.currentTime+.05});
    }
    setTimeout(bell,Math.max(950,5600-audio.treeNear*2600-audio.gust*1450-chime*3000)*(.5+Math.random()));
  }
  setTimeout(bell,1500);

  // 眾鳥出和雅音: short, soft phrases of gliding notes emanating from the actual nearest 3D bird in flight or on its perch.
  function phrase(){
    if(live()){
      const t0=ac.currentTime,n=3+Math.floor(Math.random()*4),base=hz([79,81,83,86,88][Math.floor(Math.random()*5)]);
      let chosen=null,bd=85;
      if(typeof birds!=='undefined'&&birds?.length){
        const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
        for(const b of birds){
          const d=Math.hypot(b.pos.x-cx,b.pos.y-cy,b.pos.z-cz);
          if(d<bd){bd=d;chosen=b;}
        }
      }
      const dur=n*.2+.25;
      const pan=chosen?spatial404(chosen.pos.x,chosen.pos.y,chosen.pos.z,{dur,ref:8,roll:.78}):seat(Math.random()*1.4-.7);
      if(chosen&&pan.positionX&&chosen.speed>.2){
        const vx=Math.sin(chosen.heading)*chosen.speed*dur,vz=Math.cos(chosen.heading)*chosen.speed*dur;
        pan.positionX.linearRampToValueAtTime(chosen.pos.x+vx,t0+dur);
        pan.positionZ.linearRampToValueAtTime(chosen.pos.z+vz,t0+dur);
      }
      for(let i=0;i<n;i++){
        const t=t0+i*(.11+Math.random()*.08),f=base*2**([0,2,4,7,9][Math.floor(Math.random()*5)]/12),o=ac.createOscillator();o.type='sine';
        o.frequency.setValueAtTime(f*.94,t);o.frequency.exponentialRampToValueAtTime(f*1.06,t+.08);
        const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.014+audio.birdNear*.024,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.16);
        o.connect(g).connect(pan);o.start(t);o.stop(t+.18);o.onended=()=>{o.disconnect();g.disconnect();};
      }
    }
    setTimeout(phrase,(7000-audio.birdNear*5000)*(.6+Math.random()*.8));
  }
  setTimeout(phrase,3000);

  // One note of an instrument which hangs in the sky or is played in a gallery, placed in 3D space.
  function play(kind,at,m,g,s,pos=null){
    const vel=.34+.34*g,o={at,vel,quiet:.35+.65*g,side:s,pos};
    if(kind==='drum'){band.note('drum',50+Math.floor(Math.random()*3),o);return;}
    if(kind==='sheng'){for(const d of [0,7])band.note('sheng',m-12+(m<72?12:0)+d,{...o,vel:vel*(d?.8:1),len:2.2});return;}
    if(kind==='bell'){band.note('chime',m+(m<80?12:0),o);band.note('bell',86,{...o,quiet:o.quiet*.4});return;}
    if(kind==='flute'){band.note('flute',m+(m<72?12:0),{...o,len:1.3+Math.random()*1.1});return;}
    if(kind==='pipa'&&band.has('roll')&&Math.random()<.22){band.note('roll',m,{...o,len:1.5});return;}
    band.note(kind,m,o);
    if(kind==='konghou'&&Math.random()<.35)band.note(kind,m+12,{...o,at:at+.27,vel:vel*.7});
  }
  // A breath of light starts at the court and reaches a real 3D sound source in the sky.
  const SC=[62,64,66,69,71,74,76,78,81,83];let mi=4,ensIdx=0;
  audio.sky405=(it,i)=>{
    if(!live())return;
    const a=it.base,p=camera.position,scale=Math.max(0,1-p.distanceToSquared(a)/(104*104));
    if(scale<=.02)return;
    play(INSTR[it.k].kind,ac.currentTime+.018,SC[[0,2,3,4,5,3,2,0][i]],.5*scale,side(a.x,a.z),{x:a.x,y:a.y,z:a.z,ref:12,roll:.5});
  };
  // 樂器懸處虛空，不鼓自鳴；樓閣中諸天作天伎樂. Hovering instruments + 16 seated gallery musicians play in 3D!
  const grid=[];band.onBar((t,o)=>grid.push([t,o]));
  function hover(t,o){
    const cp=camera.position,cand=[];let tot=0;
    for(const it of instruments){if(it.skyQuiet)continue;const w=1-Math.hypot(cp.x-it.base.x,cp.y-it.base.y,cp.z-it.base.z)/58;if(w>0){cand.push([it,w]);tot+=w*w;}}
    let nt=99,ntw=null;for(const tw of towers){if(tw.lot)continue;const d=Math.hypot(cp.x-tw.x,cp.z-tw.z);if(d<nt){nt=d;ntw=tw;}}
    const tw=Math.max(0,Math.min(1,1-(nt-4)/32)),full=!(o.beat&1);
    // Seated 16 musicians in the East & West Pool Galleries (觀池寶樓 · 天人奏樂)
    let ens=null,ensW=0;
    if(typeof poolTower404!=='undefined'&&poolTower404?.players?.length){
      const seats16=poolTower404.players,sy=(poolTower404.deck||1.05)+1.15,nearSeats=[];
      for(let i=0;i<seats16.length;i++){
        const p=seats16[i],d=Math.hypot(cp.x-p.x,(cp.y||1.7)-sy,cp.z-p.z);
        if(d<52){const w=1-d/52;nearSeats.push([p,w,sy]);if(w>ensW)ensW=w;}
      }
      if(nearSeats.length){ens=nearSeats[ensIdx++%nearSeats.length];}
    }
    if(!tot&&!tw&&!ens)return;
    if(tot>0&&Math.random()<(full?.58:.2)*(o.guest?.35:1)){
      mi=Math.max(0,Math.min(SC.length-1,mi+[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)]));
      let m=SC[mi];if(full){let best=m,far=99;for(const q of o.ladder)if(q>=62&&Math.abs(q-m)<far){far=Math.abs(q-m);best=q;}m=best;}
      let r=Math.random()*tot,it=cand[0][0],g=cand[0][1];for(const [c,w] of cand)if((r-=w*w)<=0){it=c;g=w;break;}
      const b=it.base;
      play(INSTR[it.k].kind,t,m,Math.max(.14,g),side(b.x,b.z),{x:b.x,y:b.y,z:b.z,ref:10,roll:.55});
      setTimeout(()=>{it.pulse=1;},Math.max(0,t-ac.currentTime)*1000);
    }
    if(ens&&Math.random()<(full?.64:.26)*ensW*(o.guest?.35:1)){
      const [p,w,sy]=ens,kind=p.ins==='yaogu'?'drum':p.ins==='pipa'?'pipa':'konghou';
      const noteM=o.ladder[3+Math.floor(Math.random()*5)]||69;
      if(kind!=='drum'||o.beat%4===0)play(kind,t+.012,noteM,Math.max(.18,w*.85),side(p.x,p.z),{x:p.x,y:sy,z:p.z,ref:6.5,roll:.75});
    }
    if(ntw&&o.beat%4===0&&Math.random()<.42*tw)play(Math.random()<.4?'sheng':'konghou',t+.02,o.ladder[4+Math.floor(Math.random()*3)],tw*.6,side(ntw.x,ntw.z),{x:ntw.x,y:ntw.y??7.5,z:ntw.z,ref:11,roll:.6});
  }
  setInterval(()=>{
    if(!live()){grid.length=0;return;}
    band.pump(ac.currentTime+1.7);
    while(grid.length&&grid[0][0]<ac.currentTime+.45){const [t,o]=grid.shift();if(t>ac.currentTime-.1)hover(t,o);}
  },150);

  const strike=audio.strike513=(name,m,{x,y,z,vel=.5,quiet=1,wait=0,len=0,s,ref=7.5,roll=.55}={})=>{
    if(!audio.on)return null;
    const pos=x!=null&&z!=null?{x,y:y??(player.y??1.7),z,ref,roll}:null;
    return band.note(name,m,{at:ac.currentTime+.007+wait,vel,quiet,len,side:s??(x==null?0:side(x,z)),pos});
  };
  audio.nianfo=n=>{
    const m=[62,64,66,69,71][n%5];strike('chime',m,{vel:.7});strike('harp',m-12,{vel:.5,wait:.03});strike('harp',38,{vel:.42});
    band.tone(50,ac.currentTime+.02,2.2,.2,1,2.4);band.tone(57,ac.currentTime+.02,2.2,.14,1,2.4);
  };
  audio.puguan=()=>{
    [62,66,69,74,78,81,86].forEach((n,i)=>{strike('chime',n,{vel:.56,wait:.05+i*.5,s:-.5+i/6});strike('harp',n-12,{vel:.5,wait:.05+i*.5});if(i%2===0)strike('halo',[74,81,0,81][i/2]||88,{vel:.42,wait:.05+i*.9,len:5});});
  };
  audio.rainChime=()=>{[88,86,83,81,78,76,74,71].forEach((n,i)=>{
    const a=i*.85,rx=player.x+Math.cos(a)*5,rz=player.z+Math.sin(a)*5,ry=(player.y??1.7)+3.4;
    strike('chime',n,{x:rx,y:ry,z:rz,vel:.5,wait:.05+i*.32,s:.6-i*.17});
    strike('harp',n-12,{x:player.x-Math.cos(a)*5,y:ry-.6,z:player.z-Math.sin(a)*5,vel:.42,wait:.21+i*.32,s:-.6+i*.17});
  });};
  audio.pan404=panTo;audio.spatial404=spatial404;audio.side513=side;
  // R518. Embodied movement foley: soft crystalline beryl steps, jade hall steps, depth-aware
  // Eight-Merit-Water wading, takeoff/landing cushion, gentle travel shimmer, and flight breeze.
  let lastStepAt=-1,stepIdx=0;
  const glassNotes=[587.33,659.25,739.99,880,987.77];
  audio.flight518=(flying,speed=0,alt=0)=>{
    if(!ac||ac.state!=='running')return;
    const t=ac.currentTime,on=live()&&flying;
    const s=on?Math.max(0,Math.min(1,(speed-.45)/12.5)):0;
    const hi=on?Math.max(0,Math.min(1,(alt-4)/45)):0;
    flightAir.g.gain.setTargetAtTime(on?(.004*hi+.032*s*s):0,t,.18);
    flightAir.f.frequency.setTargetAtTime(420+680*s+160*hi,t,.18);
  };
  audio.step518=(surface='glass',opts={})=>{
    if(!live())return;
    const t=ac.currentTime,heavy=!!opts.heavy;
    if(!heavy&&surface!=='enterWater'&&surface!=='travel'&&surface!=='jump'&&surface!=='takeoff'&&t-lastStepAt<.15)return;
    if(surface==='glass'||surface==='stone'||surface==='water')lastStepAt=t;
    const spd=Math.max(0,Math.min(1,((opts.speed??3.6)-1.2)/7));
    const dep=Math.max(0,Math.min(1,(opts.depth??0)/1.34));
    const pan=opts.x!=null&&opts.z!=null?spatial404(opts.x,opts.y??(player.feet??0),opts.z,{dur:.48,ref:4,roll:.7}):bus;
    const noiseHit=(type,f0,f1,q,dur,vol,delay=0)=>{
      const s=ac.createBufferSource();s.buffer=nb;s.loop=true;
      const f=ac.createBiquadFilter();f.type=type;f.Q.value=q;
      f.frequency.setValueAtTime(f0,t+delay);f.frequency.exponentialRampToValueAtTime(Math.max(60,f1),t+delay+dur);
      const g=ac.createGain();g.gain.setValueAtTime(.0001,t+delay);
      g.gain.exponentialRampToValueAtTime(vol,t+delay+Math.min(.022,dur*.25));
      g.gain.exponentialRampToValueAtTime(.0001,t+delay+dur);
      s.connect(f).connect(g).connect(pan);
      s.start(t+delay,Math.random()*2.2);s.stop(t+delay+dur+.02);
      s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();};
    };
    const toneHit=(f0,f1,dur,vol,delay=0,wave='sine')=>{
      const o=ac.createOscillator(),g=ac.createGain();o.type=wave;
      o.frequency.setValueAtTime(f0,t+delay);
      if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+delay+dur);
      g.gain.setValueAtTime(.0001,t+delay);
      g.gain.exponentialRampToValueAtTime(vol,t+delay+Math.min(.014,dur*.2));
      g.gain.exponentialRampToValueAtTime(.0001,t+delay+dur);
      o.connect(g).connect(pan);o.start(t+delay);o.stop(t+delay+dur+.02);
      o.onended=()=>{o.disconnect();g.disconnect();};
    };
    if(surface==='glass'){
      // Yielding Seven-Jewel beryl: soft velvet cushion + whisper crystal harmonic.
      const base=glassNotes[stepIdx++%glassNotes.length]*(1+(Math.random()-.5)*.012);
      noiseHit('lowpass',heavy?420:340,140,.8,heavy?.095:.055,heavy?.032:.014+.009*spd);
      toneHit(base,base*.996,heavy?.28:.17,heavy?.026:.011+.007*spd);
      toneHit(base*(heavy?.5:2),base*(heavy?.498:1.995),heavy?.22:.11,heavy?.018:.005+.004*spd,.008);
    }else if(surface==='stone'){
      // Jade steps, pavilions and lecture halls: warm hollow jade-stone resonance.
      const j=1+(Math.random()-.5)*.08;
      noiseHit('bandpass',1080*j,640*j,2.2,heavy?.07:.042,heavy?.034:.016+.01*spd);
      toneHit((heavy?148:188)*j,(heavy?92:118)*j,heavy?.11:.065,heavy?.03:.014+.008*spd);
    }else if(surface==='water'||surface==='enterWater'){
      // Eight-Merit-Water pool: depth-modulated gentle wade swish + harmonic droplets.
      const enter=surface==='enterWater'||heavy;
      const hiF=(enter?1550:1280)-dep*520,loF=Math.max(240,hiF*.45);
      noiseHit('bandpass',hiF,loF,1.1+dep*.5,enter?.32:.19+dep*.08,enter?.034:.015+.012*spd+.008*dep);
      const drops=enter?4:2;
      for(let i=0;i<drops;i++){
        const df=[420,587,740,880][(stepIdx+i)%4]*(1-.22*dep);
        toneHit(df*.62,df,enter?.12:.085,(enter?.018:.011)/(1+i*.45),i*.038);
      }
      stepIdx++;
    }else if(surface==='jump'||surface==='takeoff'){
      const fly=surface==='takeoff';
      noiseHit('bandpass',320,fly?1120:760,1.2,fly?.24:.14,fly?.024:.015);
      if(fly){toneHit(587.33,587.33,.32,.015,.01);toneHit(880,880,.36,.011,.05);}
    }else if(surface==='travel'){
      // Serene "念動即至" veil shimmer.
      toneHit(587.33,587.33,.46,.014,0);toneHit(880,880,.52,.011,.05);toneHit(1174.66,1174.66,.44,.007,.11);
    }
  };
  // 箜篌, one string at a time, at the exact 3D point where the hand passes over it.
  audio.string404=(x,z,note,gain,wait,y)=>strike('konghou',note,{x,y,z,vel:.3+.58*gain,wait,ref:5.5,roll:.75});
  audio.echo404=(type,x,z,register,y)=>{
    if(!audio.on)return;
    const tones=[62,64,66,69,71],k=(register+4)%5,put=(name,m,wait,vel,quiet=1)=>strike(name,m,{x,y,z,wait,vel,quiet,ref:6.5,roll:.68});
    if(type==='bell'){
      const m=[50,62,52,64,54,66,57,69][register];
      put('chime',m+12,0,.62);put('bell',86,.02,.4,.5);
    }else if(type==='chime')for(let j=0;j<5;j++){
      const m=tones[(k+2*j)%5];put('chime',m,j*.262,.6-.07*j);put('harp',m-12,j*.262+.044,.5-.06*j);
    }else if(type==='tree')for(let j=0;j<5;j++){
      const i=k+[0,2,1,3,4][j],m=tones[i%5]+12*Math.floor(i/5),at=[0,.144,.33,.635,.984][j];
      put('chime',m+12,at,.52-.05*j);put('harp',m,at+.034,.56-.05*j);
    }else if(type==='window')for(let j=0;j<3;j++)put('harp',tones[2*j]+12*(j>1),.124*j,.6-.07*j);
    else put('chime',tones[type==='lamp'?2:4]+12,0,.54);
  };
}
