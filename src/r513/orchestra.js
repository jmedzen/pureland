// R513. 天樂：彼佛國土，常作天樂 (T0366, 347a07)。
// Two layers which can be heard apart. The plucked, struck and blown instruments are recordings of real
// ones, cut into notes (see CREDITS.md and prep.py). The long tones under them are synthesised: every
// partial is a narrow cloud of frequencies instead of a single line, so that a note moves as an ensemble
// does and its loop has no seam. One conductor gives all of them the same bar, the same chord and the same
// breath. Nothing here knows about the world: an offline context can play it, which is how it is measured.
function orchestra513(ac,dest,{compact=false,random=Math.random}={}){
  const R=random,pick=a=>a[Math.floor(R()*a.length)],near=(x,a,b)=>Math.max(a,Math.min(b,x));
  const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;if(to)g.connect(to);return g;};
  const music=gain(1,dest),shine=ac.createBiquadFilter(),sampled=gain(2.8,shine),synthetic=gain(1.25,music);

  shine.type='highshelf';shine.frequency.value=2900;shine.gain.value=3.5;shine.connect(music); // 光明

  /* ---- the hall ---- */
  // Its tail loses the high notes first, as stone and air do, and the two ears never hear the same echo.
  const hall=ac.createConvolver(),wet=gain(.62,music),send=gain(1,hall);
  {
    const sr=ac.sampleRate,n=Math.floor(sr*(compact?3.2:4.4)),ir=ac.createBuffer(2,n,sr),T=compact?2.7:3.5;
    for(let c=0;c<2;c++){
      const d=ir.getChannelData(c);let lo=0,lo2=0,hp=0,k=1,env=1;
      for(let i=0;i<n;i++){
        if(!(i&63)){const t=i/sr;k=1-Math.exp(-2*Math.PI*Math.min(sr*.4,900+8200*Math.exp(-t*1.9))/sr);env=10**(-3*t/T)*(1-Math.exp(-t/.022))*Math.min(1,(n-i)/(sr*.3));}
        lo+=k*((R()*2-1)-lo);lo2+=k*(lo-lo2);hp+=.021*(lo2-hp);d[i]=(lo2-hp)*env;
      }
      let e=0;for(let i=0;i<n;i++)e+=d[i]*d[i];const a=Math.sqrt(e);
      for(let j=0;j<11;j++)d[Math.floor(sr*(.011+.0074*j+R()*.006))]+=(R()<.5?-1:1)*a*.085*Math.exp(-j*.16);
    }
    hall.buffer=ir;const air=ac.createBiquadFilter();air.type='highshelf';air.frequency.value=5200;air.gain.value=-3.5;hall.connect(air).connect(wet);
  }
  // How loud each voice stands, and how much of the hall it brings.
  const VOICES={harp:[1,.34],konghou:[.85,.36],pipa:[.74,.34],roll:[.5,.4],flute:[.64,.52],sheng:[.42,.55],chime:[.66,.6],bell:[.2,.6],halo:[.42,.7],drum:[.62,.4],breeze:[.16,.6]};
  const strips={};
  for(const k in VOICES){const s=strips[k]=gain(VOICES[k][0]);s.connect(sampled);const w=gain(VOICES[k][1]);s.connect(w).connect(send);}

  /* ---- recorded notes ---- */
  const bank={},voices=new Set(),MAX=compact?44:96;
  // The pack: 'M513', the length of a JSON index, the index, then the MP3 of every note.
  async function load(bytes){
    const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    if(view.getUint32(0)!==0x4d353133)throw Error('Not a pack of notes');
    const n=view.getUint32(4,true),index=JSON.parse(new TextDecoder().decode(bytes.subarray(8,8+n)));let at=8+n,ok=0;
    for(const e of index){
      const raw=bytes.slice(at,at+e.n).buffer;at+=e.n;
      try{
        const buffer=await decode(raw,e.sr);
        // Some decoders leave the silence which every encoder puts first. The note begins where it is heard.
        const d=buffer.getChannelData(0);let i=0;const end=Math.min(d.length,Math.floor(buffer.sampleRate*.12));while(i<end&&Math.abs(d[i])<.0025)i++;
        const lead=i<end?Math.max(0,i/buffer.sampleRate-.002):0,z={...e,buffer,lead};
        (bank[e.i]??=[]).push(z);ok++;
      }catch(err){console.warn('音檔無法解開',e.i,e.m,err);}
    }
    return ok;
  }
  // Decoded at the rate of the recording where the browser can, which keeps a third of the memory.
  const Off=typeof OfflineAudioContext!=='undefined'?OfflineAudioContext:typeof webkitOfflineAudioContext!=='undefined'?webkitOfflineAudioContext:null,rooms={};
  function decode(raw,rate){
    let room=ac;if(Off&&rate<ac.sampleRate)try{room=rooms[rate]??=new Off(2,64,rate);}catch{room=ac;}
    return new Promise((ok,no)=>{const p=room.decodeAudioData(raw,ok,no);p?.then?.(ok,no);});
  }
  const has=k=>!!bank[k]?.length;
  function pan(value,to){
    if(!ac.createStereoPanner||Math.abs(value)<.02)return to;
    const p=ac.createStereoPanner();p.pan.value=near(value,-1,1);p.connect(to);return p;
  }
  const DARK={sheng:.27,pipa:.8,konghou:.9}; // a free reed is bright by nature, 笙 is not
  const LEGATO={flute:.32,sheng:.4,halo:1.6};
  // One note. A softer touch is also a darker one. `len` is for the blown ones, the plucked ring out.
  function note(name,midi,{at=0,vel=.6,len=0,side=0,quiet=1,to=null}={}){
    const zones=bank[name];if(!zones?.length)return null;
    const t=Math.max(at,ac.currentTime+.004),want=vel>.6?1:0;let z=null,best=1e9;
    for(const q of zones){const c=Math.abs(q.m-midi)+(q.v===want?0:1.7)+(name==='drum'||name==='bell'?R()*4:R()*.4);if(c<best){best=c;z=q;}}
    if(voices.size>=MAX){ // the faintest of those already ringing makes room
      let old=null,low=1e9;for(const v of voices){const age=ac.currentTime-v.at;if(age<.6)continue;const left=v.weight*Math.exp(-age/1.4);if(left<low){low=left;old=v;}}
      if(!old)return null;old.stop(ac.currentTime,.12);
    }
    const s=ac.createBufferSource(),g=ac.createGain(),level=z.g*Math.pow(vel,1.5)*quiet;
    s.buffer=z.buffer;s.playbackRate.value=2**((midi-z.m+(R()-.5)*.05)/12);
    if(z.loop){s.loop=true;s.loopStart=z.loop[0]+z.lead;s.loopEnd=z.loop[1]+z.lead;}
    let tail=s;const cut=2600*2**(vel*3.6)*2**((midi-60)/30)*(DARK[name]||1);
    if(cut<13000){const f=ac.createBiquadFilter();f.type='lowpass';f.Q.value=.4;f.frequency.value=cut;s.connect(f);tail=f;}
    tail.connect(g);const out=pan(side,to||strips[name]);g.connect(out);
    const rel=LEGATO[name],life=(z.d-.02)/s.playbackRate.value;let end;
    if(rel){
      const hold=z.loop?Math.max(.3,len||2):Math.min(Math.max(.3,len||2),life-.75);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+(name==='sheng'?.28:name==='halo'?.5:.05));
      g.gain.setValueAtTime(level,t+Math.max(hold,.52));g.gain.setTargetAtTime(0,t+Math.max(hold,.52),rel/2.6);end=Math.max(hold,.52)+rel*2.6;if(!z.loop)end=Math.min(end,life);
    }else{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.0025);end=life;if(len&&len<life){g.gain.setTargetAtTime(0,t+len,.22);end=Math.min(life,len+1.6);}}
    s.start(t,z.lead);s.stop(t+end);
    const v={at:t,weight:vel*quiet,stop(when,fade=.1){voices.delete(v);try{g.gain.cancelScheduledValues(when);g.gain.setTargetAtTime(0,when,fade/3);s.stop(when+fade*2);}catch{}}};
    voices.add(v);
    s.onended=()=>{voices.delete(v);s.disconnect();if(tail!==s)tail.disconnect();g.disconnect();if(out!==strips[name]&&out!==to)out.disconnect();};
    return v;
  }

  /* ---- the long tones ---- */
  const SR=32000,N=1<<17,tables={warm:[],air:[]};
  let cosT=null,sinT=null;
  function fft(re,im){ // in place, radix 2; both ears are made in one pass, one as the real part and one as the imaginary
    if(!cosT){cosT=new Float32Array(N/2);sinT=new Float32Array(N/2);for(let i=0;i<N/2;i++){cosT[i]=Math.cos(2*Math.PI*i/N);sinT[i]=Math.sin(2*Math.PI*i/N);}}
    for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
    for(let len=2;len<=N;len<<=1){const h=len>>1,step=N/len;
      for(let i=0;i<N;i+=len)for(let k=0,w=0;k<h;k++,w+=step){const a=i+k,b=a+h,c=cosT[w],s=sinT[w],x=re[b]*c-im[b]*s,y=re[b]*s+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y;}}
  }
  // Paul Nasca's idea, "PADsynth": lay the partials down as bells of energy with free phases, and transform once.
  function weave(kind,midi){
    const re=new Float32Array(N),im=new Float32Array(N),f0=440*2**((midi-69)/12),air=kind==='air';
    const bump=(f,c,w)=>Math.exp(-(((f-c)/w)**2));
    for(let h=1;h<60;h++){
      const f=f0*h*(1+1e-5*h*h);if(f>(air?7600:4200))break;
      let a=air?(h===1?.8:h===2?1:1/h**1.05)*(.25+.9*bump(f,620,330)+.75*bump(f,1180,420)+.42*bump(f,2900,900)+.2*bump(f,4300,1300))
               :1/h**1.35*(h%2?1:.72)*Math.exp(-f/2100);
      const spread=(2**((air?46:21)/1200)-1)*f0*h**(air?.92:.96),s=spread*N/SR/2,mid=f*N/SR;a/=Math.sqrt(s);
      for(let i=Math.max(1,Math.floor(mid-4*s));i<Math.min(N/2,mid+4*s);i++){
        const e=a*Math.exp(-(((i-mid)/s)**2)/2);
        for(let ear=0;ear<2;ear++){const p=R()*2*Math.PI,x=e*Math.cos(p),y=e*Math.sin(p);
          if(!ear){re[i]+=x;im[i]+=y;re[N-i]+=x;im[N-i]-=y;}else{re[i]-=y;im[i]+=x;re[N-i]+=y;im[N-i]+=x;}}
      }
    }
    fft(re,im);let e=0;for(let i=0;i<N;i++)e+=re[i]*re[i]+im[i]*im[i];const k=.1/Math.sqrt(e/(2*N));
    const b=ac.createBuffer(2,N,SR);[re,im].forEach((s,c)=>{const d=b.getChannelData(c);for(let i=0;i<N;i++)d[i]=s[i]*k;});
    tables[kind].push({m:midi,buffer:b});
  }
  // The most needed ones first, one at a time, so that no picture waits for them.
  const LOOM=[['warm',50],['warm',57],['warm',64],['air',64],['warm',43],['air',71],['air',57],['warm',70],['air',78]];
  async function spin(rest=()=>new Promise(ok=>setTimeout(ok,40))){for(const [k,m] of LOOM){weave(k,m);await rest();}cosT=sinT=null;}
  const layer={warm:null,air:null};
  for(const k in layer){const f=ac.createBiquadFilter();f.type='lowpass';f.Q.value=.3;f.frequency.value=k==='air'?3600:1700;f.connect(synthetic);const w=gain(k==='air'?.75:.45);f.connect(w).connect(send);layer[k]=f;}
  // One long tone: two weaves whose loudness wanders separately.
  function tone(midi,at,len,level,rise=3.4,fall=4.2){
    for(const kind of ['warm','air']){
      let z=null;for(const q of tables[kind])if(!z||Math.abs(q.m-midi)<Math.abs(z.m-midi))z=q;if(!z||kind==='air'&&midi<54)continue;
      const s=ac.createBufferSource(),g=ac.createGain(),wander=ac.createGain(),l=ac.createOscillator(),d=ac.createGain(),v=level*(kind==='air'?.72:.86);
      s.buffer=z.buffer;s.loop=true;s.playbackRate.value=2**((midi-z.m)/12);
      l.frequency.value=.045+R()*.09;d.gain.value=.3;l.connect(d).connect(wander.gain);wander.gain.value=.7;
      // Equal power on both sides, so that the change from chord to chord has neither a hole nor a hump.
      const up=new Float32Array(33),down=new Float32Array(33);for(let i=0;i<33;i++){up[i]=v*Math.sin(i/32*Math.PI/2);down[i]=v*Math.cos(i/32*Math.PI/2);}
      g.gain.setValueAtTime(0,at);g.gain.setValueCurveAtTime(up,at,rise);g.gain.setValueCurveAtTime(down,at+Math.max(len,rise+.05),fall);
      s.connect(g).connect(wander).connect(layer[kind]);const stop=at+Math.max(len,rise+.05)+fall+.05;
      s.start(at,R()*4);l.start(at);s.stop(stop);l.stop(stop);
      s.onended=()=>{for(const n of [s,g,wander,l,d])n.disconnect();};
    }
  }

  /* ---- the score ---- */
  const S=[62,64,66,69,71],deg=d=>S[((d%5)+5)%5]+12*Math.floor(d/5); // D E F# A B, the scale of all the harps here
  const CHORD={ // long tones, bass, and the ladder on which the harp climbs
    D:[[50,57,62,66,69],38,[50,57,62,66,69,74,76,78,81,86]],   G:[[43,50,59,62,66],43,[50,55,59,62,66,69,74,78,79,83]],
    Bm:[[47,54,62,66,69],47,[47,54,59,62,66,69,71,74,78,83]],  As:[[45,52,57,62,64],45,[52,57,62,64,69,71,74,76,81,83]],
    A:[[45,52,57,61,64],45,[52,57,61,64,69,71,73,76,81,83]],   Em:[[40,52,59,62,67],40,[52,55,59,62,64,67,71,74,76,83]],
    DF:[[42,50,57,62,69],42,[50,54,57,62,66,69,74,78,81,86]],  AC:[[49,52,57,64,69],49,[49,57,61,64,69,71,73,76,81,85]],
    Fm:[[42,49,57,61,64],42,[49,54,57,61,64,66,69,73,76,81]]};
  const ROADS=[['D','D','Bm','Bm','G','G','As','A'],['G','DF','Em','As','D','Bm','G','D'],['D','G','D','AC','Bm','Fm','G','As']];
  // Tunes of four bars and their answers: step of the scale, colon, beats.
  const TUNES=[
    ['4:3 5:1 7:2 5:2 4:2 2:1 3:1 2:4','3:3 4:1 5:2 3:2 2:2 1:1 0:1 1:4'],
    ['5:1.5 6:.5 7:2 8:3 7:1 6:2 5:1 4:1 5:4','7:3 6:1 5:3 4:1 3:2 4:1 5:1 3:4'],
    ['2:4 3:4 5:6 4:2','3:4 2:2 1:2 0:8'],
    ['9:2 8:2 7:3 5:1 6:2 5:2 3:4','5:2 6:2 7:4 6:2 4:2 5:4'],
    ['3:1 5:1 6:1 7:1 6:2 5:2 4:1 5:1 3:2 2:4','2:1 3:1 4:1 5:1 4:2 3:2 2:1 1:1 0:2 0:4'],
    ['7:2 8:1 10:1 9:2 8:2 7:1 8:1 6:2 5:4','6:3 7:1 5:2 3:2 4:2 3:1 2:1 3:4']];
  const RUNS=[ // rungs of the ladder in one bar; -1 rests
    [0,2,3,4,5,4,3,2],[0,1,3,4,6,5,4,3],[0,2,4,6,7,-1,5,4],[0,2,3,5,-1,4,3,-1],
    [0,1,2,3,4,5,6,5,4,3,2,1],[0,2,3,4,5,6,7,6,5,4,3,2],[0,2,4,3,5,4,6,5,7,6,4,2]];
  const human=()=>(R()+R()-1)*.012,parse=s=>s.split(' ').map(q=>q.split(':').map(Number));
  // Everything the harp does by itself.
  function roll(ch,at,vel,from=1,n=5,gap=.052){const L=CHORD[ch][2];for(let i=0;i<n;i++)note('harp',L[from+i],{at:at+i*gap*(1+.25*R()),vel:vel*(.78+.07*i),side:-.32+.12*(from+i)});}
  function gliss(ch,at,up,vel=.42,len=1.5){ // over the five notes, quicker in the middle, the last one left to ring
    const n=17,a=up?-3:13;for(let i=0;i<n;i++){const u=i/(n-1);note('harp',deg(up?a+i:a-i),{at:at+len*(u+.09*Math.sin(2*Math.PI*u)),vel:vel*(.55+.6*Math.sin(Math.PI*(.15+.75*u))),side:(up?1:-1)*(-.45+.9*u),len:i<n-1?1.7:0});}
  }
  const BEAT=1.08;let bar=0,next=0,section=null,deck=[],lastChord='',guest=false,ending=0,started513=false,mark=0,waiting=true;
  const listeners=[];
  function shuffle(){
    const tunes=[0,1,2,3,4,5].sort(()=>R()-.5),t=()=>tunes.pop(),roads=()=>pick(ROADS);
    const parts=[{who:'flute',run:[4,5,6],road:ROADS[2],tune:t(),halo:1},{who:'chime',run:null,road:ROADS[1],tune:2,halo:1,breeze:1},{who:'konghou',run:[0,1,3],road:roads(),tune:t(),answer:'flute'},{who:'sheng',run:[3,1],road:ROADS[1],tune:t(),answer:'pipa',drum:1}].sort(()=>R()-.5);
    deck=[{who:'harp',run:[0,1],road:ROADS[0],tune:t(),open:1},parts[0],parts[1],{who:'harp',run:[4,5],road:roads(),tune:t(),answer:'chime',open:1},parts[2],parts[3],{who:null,run:null,road:['G','DF','Em','As'],halo:1,breeze:1}];
  }
  const MIX={harp:[.74,0,-.06],konghou:[.7,0,.3],flute:[.62,0,.16],chime:[.52,12,.24],sheng:[.6,0,-.28],pipa:[.6,0,.34]};
  function sing(who,line,at,beat,share=1){
    if(!has(who))who='harp';const [v,up,side]=MIX[who];let t=at,k=0;const all=parse(line);
    for(const [d,b] of all){
      const m=deg(d)+up,stress=k===0?1.06:b>=2?1:.9,when=t+human()*1.4,len=b*beat;k++;
      note(who,m,{at:when,vel:v*share*stress*(.94+.12*R()),side,len:who==='flute'||who==='sheng'?len*1.02:0});
      if(who==='harp'&&b>=3&&R()<.6)note('harp',m-12,{at:when+.02,vel:v*share*.6,side:side-.1});
      if(who==='pipa'&&b>=2&&has('roll'))note('roll',m,{at:when+.28,vel:v*share*.55,side,len:len*.8});
      if(who==='sheng')note('sheng',m-5-(S.includes(62+((m-5-62)%12+12)%12)?0:2),{at:when+.05,vel:v*share*.6,side:side-.12,len});
      t+=len;
    }
  }
  function playBar(at,beat){
    // Until the first strings have arrived the long tones play alone; then the harp opens the piece from its beginning.
    if(waiting&&has('harp')){waiting=false;section=null;deck=[];bar=0;ending=1;}
    if(!section||bar>=section.road.length){if(!deck.length)shuffle();section=deck.shift();bar=0;}
    const s=section,ch=s.road[bar],L=CHORD[ch],arc=.86+.14*Math.sin(Math.PI*(bar+.5)/s.road.length),dur=4*beat;
    if(ch!==lastChord||bar===0){
      let run=1;while(s.road[bar+run]===ch)run++;
      L[0].forEach((m,i)=>tone(m,at+i*.12,run*dur-i*.12,[.2,.17,.15,.13,.11][i]*(m<48?.8:1)));
      const open=.5+.5*Math.sin(mark*.61);layer.warm.frequency.setTargetAtTime(1050+900*open,at,3.5);layer.air.frequency.setTargetAtTime(2600+3400*open,at,4.5);
      lastChord=ch;
    }
    mark++;
    if(!guest&&!waiting){
      const opened=ending;if(ending){ending=0;gliss(ch,at,true,.36);}
      if(s.run){
        const rungs=RUNS[pick(s.run)],n=rungs.length,lead=s.who==='harp';
        if(!(bar&1))note('harp',L[1]<36?L[1]+12:L[1],{at:at+human(),vel:.5*arc,side:-.3});
        rungs.forEach((r,i)=>{if(r<0||lead&&r>5)return;const u=i/n;note('harp',L[2][r],{at:at+u*dur+human(),vel:(i===0?.52:.4+.07*Math.sin(Math.PI*u))*arc*(lead?.86:1)*(.93+.14*R()),side:-.42+.085*r});});
      }else if(s.who){roll(ch,at+human(),.46*arc,bar&1?2:1);if(bar&1)roll(ch,at+2*beat,.34*arc,4,4,.07);}
      else if(bar===3)gliss('D',at+2.2*beat,true,.44,1.7*beat);
      if(bar===0&&s.open&&mark>1&&!opened)gliss(ch,at-.05,false,.3,1.7);
      if(s.who&&!(bar%4)){
        const line=TUNES[s.tune][bar/4%2];sing(s.who,line,at+(s.who==='harp'?.03:0),beat);
        if(s.answer&&has(s.answer)&&bar===4)sing(s.answer,'5:1 7:1 6:2',at+12*beat,beat,.72);
      }
      if(s.halo&&!(bar%2)&&has('halo'))note('halo',[74,81,78,76][(bar/2)%4]+(ch==='Em'?-2:0),{at:at+beat,vel:.42,len:2*dur-2,side:bar%4?.5:-.5});
      if(s.breeze&&bar%4===1)note('breeze',86,{at:at+beat*1.5,vel:.5,side:R()-.5});
      if(s.drum){note('drum',50,{at:at+human(),vel:.42,side:-.1});if(bar&1)note('drum',52,{at:at+2.5*beat,vel:.3,side:.1});}
    }
    for(const f of listeners)for(let b=0;b<8;b++)f(at+b*beat/2,{ladder:L[2],beat:b,guest,section:s.who});
    bar++;return dur;
  }
  // Writes the bars which begin before `until`. Late after a pause, it picks up at the present and not in the past.
  function pump(until){
    if(!started513||!tables.warm.length)return;
    if(next<ac.currentTime-.05){next=ac.currentTime+.12;lastChord='';}
    while(next<until){const breath=bar===7?1.045:bar===3?1.02:1,beat=BEAT*breath*(1+(R()-.5)*.02);next+=playBar(next,beat);}
  }
  return {load,spin,note,tone,roll,gliss,has,deg,pump,bank,voices,sampled,synthetic,music,strips,CHORD,send,
    begin(at=ac.currentTime+.1){if(!started513){started513=true;next=at;}},
    onBar(f){listeners.push(f);},
    // While a vision has its own music, the conductor keeps only the ground under it.
    guest(on){if(guest&&!on)ending=1;guest=on;},
    get playing(){return started513&&tables.warm.length>0;},get where(){return {bar,who:section?.who??null,guest,next};}};
}
