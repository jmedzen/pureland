// R513, R514. What the visitor hears: wind, water and birds as before, and the orchestra of orchestra.js, which
// takes the place of every bare oscillator that used to play a tune. A jewel, a bell or an instrument in
// the world asks for its note here, and is heard in the same hall as the others.
const audio={ctx:null,master:null,on:true,treeNear:0,poolNear:0,gust:.3,birdNear:0,band:null};
function startAudio(){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const ac=new AC();audio.ctx=ac;
  // The last thing before the ear: it only leans on a peak, when many hands strike at once.
  const guard=ac.createDynamicsCompressor(),after=ac.createGain();
  guard.threshold.value=-9;guard.knee.value=6;guard.ratio.value=12;guard.attack.value=.004;guard.release.value=.28;after.gain.value=.85;guard.connect(after).connect(ac.destination);
  const master=ac.createGain();master.gain.value=0;master.connect(guard);audio.master=master;
  master.gain.linearRampToValueAtTime(.0001,ac.currentTime);master.gain.linearRampToValueAtTime(.55,ac.currentTime+4);
  const band=audio.band=orchestra514(ac,master,{compact:LOW});
  // Wind, water and birds: their own way out, with the same hall behind them.
  const bus=ac.createGain();bus.gain.value=1.5;bus.connect(master);audio.bus=bus;const far=ac.createGain();far.gain.value=.5;bus.connect(far).connect(band.send);
  const hz=n=>440*2**((n-69)/12),live=()=>audio.on&&ac.state==='running'&&!document.hidden;

  // The instruments are built in a worker, the most needed notes first. Where there is no worker they are
  // built here, one at a time with a rest between them.
  {
    const batches=voices514().list(LOW),jobs=batches.flat(),first=batches[0].length;let done=0,worker=null,url='',ended=false;
    const got=e=>{band.add(e);done++;if(done===3)band.begin();if(done===first)band.open();if(done===jobs.length&&worker){worker.terminate();URL.revokeObjectURL(url);worker=null;}};
    const here=()=>{if(ended)return;ended=true;const maker=voices514();let k=done;const one=()=>{if(k>=jobs.length)return;got(maker.make(jobs[k++]));setTimeout(one,LOW?90:45);};one();};
    try{
      url=URL.createObjectURL(new Blob(['const maker=('+voices514+')();onmessage=q=>{for(const j of q.data){const e=maker.make(j);postMessage(e,e.ch.map(d=>d.buffer));}};'],{type:'text/javascript'}));
      worker=new Worker(url);
      worker.onmessage=m=>got(m.data);
      worker.onerror=e=>{e.preventDefault?.();worker?.terminate();worker=null;here();};
      worker.postMessage(jobs);
    }catch{worker=null;here();}
  }

  // Wind and water: filtered noise.
  const nb=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),nd=nb.getChannelData(0);
  for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const mkNoise=(type,freq,q,gain)=>{
    const s=ac.createBufferSource();s.buffer=nb;s.loop=true;
    const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;
    const g=ac.createGain();g.gain.value=gain;s.connect(f).connect(g).connect(bus);s.start();return {f,g};
  };
  audio.wind=mkNoise('lowpass',500,.5,.025);
  audio.water=mkNoise('bandpass',1800,1.2,0);

  // Where a sound stands between the two ears. The places are kept, so that nothing piles up.
  const side=(x,z)=>{const dx=x-camera.position.x,dz=z-camera.position.z,d=Math.hypot(dx,dz)||1;return Math.max(-.8,Math.min(.8,(dx*Math.cos(player.yaw)-dz*Math.sin(player.yaw))/d*.8));};
  const seats=new Map(),seat=v=>{if(!ac.createStereoPanner)return bus;const k=Math.round(v*10);if(!seats.has(k)){const p=ac.createStereoPanner();p.pan.value=k/10;p.connect(bus);seats.set(k,p);}return seats.get(k);};
  const panTo=(x,z)=>seat(side(x,z));

  // 風吹寶樹寶網: jewel-net bells. The rate rises near the trees.
  const bellNotes=[74,76,78,81,83,86,88];
  function bell(){
    let closest=36,az=0;
    for(const [x,y,z] of realm402.bells){
      const dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,y-player.y,dz);
      if(d<closest){closest=d;az=(dx*Math.cos(player.yaw)-dz*Math.sin(player.yaw))/Math.max(1,d);}
    }
    const chime=(1-closest/36)*(.44+.56*audio.gust),s=chime>0?az*.85:Math.random()*1.6-.8;
    if(live()){
      const n=bellNotes[Math.floor(Math.random()*bellNotes.length)],near=.24+audio.treeNear*.24+chime*.5;
      band.note('chime',n,{vel:.3+.2*Math.random(),quiet:near,side:s});
      if(Math.random()<.35)band.note('bell',86+Math.floor(Math.random()*3),{vel:.35,quiet:near*.7,side:s,at:ac.currentTime+.05});
    }
    setTimeout(bell,Math.max(950,5600-audio.treeNear*2600-audio.gust*1450-chime*3000)*(.5+Math.random()));
  }
  setTimeout(bell,1500);
  // 眾鳥出和雅音: short, soft phrases of gliding notes; more often when birds are near
  function phrase(){
    if(live()){
      const t0=ac.currentTime,n=3+Math.floor(Math.random()*4),base=hz([79,81,83,86,88][Math.floor(Math.random()*5)]),pan=seat(Math.random()*1.4-.7);
      for(let i=0;i<n;i++){
        const t=t0+i*(.11+Math.random()*.08),f=base*2**([0,2,4,7,9][Math.floor(Math.random()*5)]/12),o=ac.createOscillator();o.type='sine';
        o.frequency.setValueAtTime(f*.94,t);o.frequency.exponentialRampToValueAtTime(f*1.06,t+.08);
        const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.012+audio.birdNear*.02,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.16);
        o.connect(g).connect(pan);o.start(t);o.stop(t+.18);o.onended=()=>{o.disconnect();g.disconnect();};
      }
    }
    setTimeout(phrase,(7000-audio.birdNear*5000)*(.6+Math.random()*.8));
  }
  setTimeout(phrase,3000);

  // One note of an instrument which hangs in the sky, by the name it has in INSTR.
  function play(kind,at,m,g,s){
    const vel=.34+.34*g,o={at,vel,quiet:.35+.65*g,side:s};
    if(kind==='drum'){band.note('drum',50+Math.floor(Math.random()*3),o);return;}
    if(kind==='sheng'){for(const d of [0,7])band.note('sheng',m-12+(m<72?12:0)+d,{...o,vel:vel*(d?.8:1),len:2.2});return;}
    if(kind==='bell'){band.note('chime',m+(m<80?12:0),o);band.note('bell',86,{...o,quiet:o.quiet*.4});return;}
    if(kind==='flute'){band.note('flute',m+(m<72?12:0),{...o,len:1.3+Math.random()*1.1});return;}
    if(kind==='pipa'&&band.has('roll')&&Math.random()<.22){band.note('roll',m,{...o,len:1.5});return;}
    band.note(kind,m,o);
    if(kind==='konghou'&&Math.random()<.35)band.note(kind,m+12,{...o,at:at+.27,vel:vel*.7});
  }
  // A breath of light starts at the court and reaches a real sound source.
  const SC=[62,64,66,69,71,74,76,78,81,83];let mi=4;
  audio.sky405=(it,i)=>{
    if(!live())return;
    const a=it.base,p=camera.position,scale=Math.max(0,1-p.distanceToSquared(a)/(104*104));
    if(scale<=.02)return;
    play(INSTR[it.k].kind,ac.currentTime+.018,SC[[0,2,3,4,5,3,2,0][i]],.5*scale,side(a.x,a.z));
  };
  // 樂器懸處虛空，不鼓自鳴；樓閣中諸天作天伎樂. They play in the conductor's time and on his chord.
  const grid=[];band.onBar((t,o)=>grid.push([t,o]));
  function hover(t,o){
    const cp=camera.position,cand=[];let tot=0;
    for(const it of instruments){if(it.skyQuiet)continue;const w=1-Math.hypot(cp.x-it.base.x,cp.y-it.base.y,cp.z-it.base.z)/55;if(w>0){cand.push([it,w]);tot+=w*w;}}
    let nt=99,ntw=null;for(const tw of towers){if(tw.lot)continue;const d=Math.hypot(cp.x-tw.x,cp.z-tw.z);if(d<nt){nt=d;ntw=tw;}}
    const tw=Math.max(0,Math.min(1,1-(nt-4)/30)),full=!(o.beat&1);if(!tot&&!tw)return;
    if(tot>0&&Math.random()<(full?.58:.2)*(o.guest?.35:1)){
      mi=Math.max(0,Math.min(SC.length-1,mi+[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)]));
      // On the beat it takes a note of the chord, between the beats any of the five.
      let m=SC[mi];if(full){let best=m,far=99;for(const q of o.ladder)if(q>=62&&Math.abs(q-m)<far){far=Math.abs(q-m);best=q;}m=best;}
      let r=Math.random()*tot,it=cand[0][0],g=cand[0][1];for(const [c,w] of cand)if((r-=w*w)<=0){it=c;g=w;break;}
      play(INSTR[it.k].kind,t,m,Math.max(.12,g),side(it.base.x,it.base.z));
      setTimeout(()=>{it.pulse=1;},Math.max(0,t-ac.currentTime)*1000);
    }
    if(ntw&&o.beat%4===0&&Math.random()<.42*tw)play(Math.random()<.4?'sheng':'konghou',t+.02,o.ladder[4+Math.floor(Math.random()*3)],tw*.6,side(ntw.x,ntw.z));
  }
  setInterval(()=>{
    if(!live()){grid.length=0;return;}
    band.pump(ac.currentTime+1.7);
    while(grid.length&&grid[0][0]<ac.currentTime+.45){const [t,o]=grid.shift();if(t>ac.currentTime-.1)hover(t,o);}
  },150);

  const strike=audio.strike513=(name,m,{x,z,vel=.5,quiet=1,wait=0,len=0,s}={})=>audio.on?band.note(name,m,{at:ac.currentTime+.007+wait,vel,quiet,len,side:s??(x==null?0:side(x,z))}):null;
  audio.nianfo=n=>{
    const m=[62,64,66,69,71][n%5];strike('chime',m,{vel:.7});strike('harp',m-12,{vel:.5,wait:.03});strike('harp',38,{vel:.42});
    band.tone(50,ac.currentTime+.02,2.2,.2,1,2.4);band.tone(57,ac.currentTime+.02,2.2,.14,1,2.4);
  };
  audio.puguan=()=>{
    [62,66,69,74,78,81,86].forEach((n,i)=>{strike('chime',n,{vel:.56,wait:.05+i*.5,s:-.5+i/6});strike('harp',n-12,{vel:.5,wait:.05+i*.5});if(i%2===0)strike('halo',[74,81,0,81][i/2]||88,{vel:.42,wait:.05+i*.9,len:5});});
  };
  audio.rainChime=()=>{[88,86,83,81,78,76,74,71].forEach((n,i)=>{strike('chime',n,{vel:.5,wait:.05+i*.32,s:.6-i*.17});strike('harp',n-12,{vel:.42,wait:.21+i*.32,s:-.6+i*.17});});};
  audio.pan404=panTo;audio.side513=side;
  // 箜篌, one string at a time, as the hand passes over it.
  audio.string404=(x,z,note,gain,wait)=>strike('konghou',note,{x,z,vel:.3+.58*gain,wait});
  audio.echo404=(type,x,z,register)=>{
    if(!audio.on)return;
    const tones=[62,64,66,69,71],k=(register+4)%5,put=(name,m,wait,vel,quiet=1)=>strike(name,m,{x,z,wait,vel,quiet});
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
