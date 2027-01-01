// node tests/scene/check-audio.cjs — the music, without a browser and without packages.
// A stand-in for Web Audio with a clock of its own plays ten minutes of the game's own sound code and
// watches what it asks for. How it sounds is measured elsewhere; here it must be sane and leave nothing behind.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=(f,e='utf8')=>fs.readFileSync(path.join(__dirname,'../../src/audio',f),e);
const source=read('voices.js'),voices514=new Function(source+';return voices514;')(),maker=voices514();
// 1. Both copies of the game hold these very instruments, and nothing recorded.
const page=read('../../index.html'),docs=read('../../docs/index.html');
if(!process.env.LOOSE)for(const f of ['voices','orchestra','sound'])for(const text of [page,docs])assert(text.includes(read(f+'.js').trimEnd()),'Run src/build/embed.py');
assert(!/MUSIC \d 513|music-\d/.test(docs));
// 2. Every note: whole numbers, no jump at either end, a loop that closes, the right pitch, and never carried far.
const lists=[0,1].map(phone=>maker.list(!!phone)),index=[],bytes=new Map(),t0=Date.now();
const pitch=e=>{ // the strongest place near the note, by a slow transform of one second
  const x=e.ch[0],n=Math.min(x.length-4800,48000),at=4800,f=440*2**((e.m-69)/12);let best=0,cents=0;
  for(let c=-30;c<=30;c+=3){const w=2*Math.PI*f*2**(c/1200)/e.sr;let a=0,b=0;for(let i=0;i<n;i+=2){const h=.5-.5*Math.cos(2*Math.PI*i/n),v=x[at+i]*h;a+=v*Math.cos(w*i);b+=v*Math.sin(w*i);}const p=a*a+b*b;if(p>best){best=p;cents=c;}}return cents;};
for(const [k,s] of lists[0].flat().entries()){
  const e=maker.make(s),name=s.i+' '+s.m+' '+s.v;index.push(s);bytes.set([s.i,s.m,s.v]+'',e.ch[0].length*8);let top=0;
  for(const d of e.ch){for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(!(a<30))assert.fail(name+' runs away');if(a>top)top=a;}
    if(!e.loop){assert(Math.abs(d[0])<.05*top+1e-4,name+' starts with a jump');assert(Math.abs(d[d.length-1])<.002*top+1e-6,name+' is cut off');}
    else{let big=0;for(let i=1;i<d.length;i++)big=Math.max(big,Math.abs(d[i]-d[i-1]));assert(Math.abs(d[0]-d[d.length-1])<=big*1.05,name+' has a seam');}}
  assert(top>.005&&e.g>0&&e.g<40&&Number.isFinite(e.g),name);
  if(!['drum','bell','breeze','warm','air'].includes(e.i)&&k%3===0)assert(Math.abs(pitch(e))<=(e.i==='roll'?12:6),name+' is out of tune by '+pitch(e));
}
const making=Date.now()-t0;
const RANGE={harp:[36,95],konghou:[38,95],pipa:[50,83],flute:[64,95],chime:[60,95],sheng:[57,86],halo:[72,88]},farthest={};
for(const [name,[a,b]] of Object.entries(RANGE))for(const phone of [0,1]){
  let far=0;for(let m=a;m<=b;m++)far=Math.max(far,Math.min(...lists[phone].flat().filter(e=>e.i===name).map(e=>Math.abs(e.m-m))));
  farthest[name+(phone?' phone':'')]=far;assert(far<=(name==='halo'?7:phone?5:4),`${name}${phone?' on a phone':''} is stretched ${far}`);
}
// 3. The stand-in.
function studio(){
  const S={now:0,nodes:new Set(),made:0,starts:[],timers:[],decoded:0};
  const param=v=>{const chk=(x,t)=>{assert(Number.isFinite(x),'A value that is no number');if(t!==undefined)assert(Number.isFinite(t)&&t>=0);};
    return {value:v,setValueAtTime:chk,linearRampToValueAtTime:chk,exponentialRampToValueAtTime(x,t){chk(x,t);assert(x>0);},setTargetAtTime(x,t,c){chk(x,t);assert(c>0);},setValueCurveAtTime(c,t,d){chk(c[0],t);assert(d>0);},cancelScheduledValues(){}};};
  const node=(extra={})=>{S.made++;const n={to:new Set(),connect(d){assert(d,'Connected to nothing');n.to.add(d);S.nodes.add(n);return d;},disconnect(){n.to.clear();S.nodes.delete(n);},...extra};return n;};
  const source=extra=>{const n=node({onended:null,start(t=0){assert(Number.isFinite(t));n.at=t;if(!n.quietly)S.starts.push({t,when:S.now,n});},stop(t){assert(n.at!==undefined&&t>=n.at-1e-6,'Stopped before it began');n.end=t;S.ends.push(n);},...extra});return n;};
  S.ends=[];
  const buffer=(c,n,sr)=>{const d=Array.from({length:c},()=>new Float32Array(n).fill(.01));return {duration:n/sr,sampleRate:sr,length:n,numberOfChannels:c,getChannelData:i=>d[i]};};
  class Ctx{constructor(){this.sampleRate=48000;this.destination={};this.state='running';
      this.listener=Object.fromEntries(['positionX','positionY','positionZ','forwardX','forwardY','forwardZ','upX','upY','upZ'].map(k=>[k,param(k==='upY'?1:k==='forwardZ'?-1:0)]));
      S.ctx=this;S.panners=0;}get currentTime(){return S.now;}
    createGain(){return node({gain:param(1)});}createStereoPanner(){return node({pan:param(0)});}createConvolver(){return node();}
    createPanner(){S.panners++;return node({panningModel:'HRTF',distanceModel:'inverse',refDistance:1,maxDistance:10000,rolloffFactor:1,positionX:param(0),positionY:param(0),positionZ:param(0)});}
    createBiquadFilter(){return node({frequency:param(350),Q:param(1),gain:param(0)});}createDynamicsCompressor(){return node(Object.fromEntries(['threshold','knee','ratio','attack','release'].map(k=>[k,param(0)])));}
    createBuffer(c,n,sr){return buffer(c,n,sr);}createBufferSource(){return source({playbackRate:param(1),buffer:null});}createOscillator(){return source({frequency:param(440),detune:param(0),quietly:true});}
    
    suspend(){this.state='suspended';}resume(){this.state='running';}}
  S.Ctx=Ctx;S.later=(f,ms=0)=>{S.timers.push({at:S.now+ms/1000,f});};S.every=(f,ms)=>{const g=()=>{f();S.later(g,ms);};S.later(g,ms);};
  S.run=async sec=>{const end=S.now+sec;while(S.now<end){S.now+=.05;
    for(let i=0;i<S.timers.length;)if(S.timers[i].at<=S.now){const [j]=S.timers.splice(i,1);j.f();}else i++;
    for(let i=0;i<S.ends.length;)if(S.ends[i].end<=S.now){const [n]=S.ends.splice(i,1);n.onended?.();}else i++;
    for(let i=0;i<4;i++)await null;}};
  return S;
}
// The worker: the same text the game sends, run beside it. `broken` is a browser which refuses it.
const made=new Map(),short=e=>{const k=[e.i,e.m,e.v]+'';if(!made.has(k)){const x=maker.make(e);made.set(k,{...x,ch:x.ch.map(()=>new Float32Array(64))});}return made.get(k);};
async function visit({broken='',phone=false}={}){
  const S=studio(),instruments=[0,1,2,3,4,5].map(k=>({k,base:{x:9*Math.cos(k),y:5,z:9*Math.sin(k)}})),camera={position:{x:0,y:2,z:0,distanceToSquared:()=>90}},workers=[];
  class Worker{constructor(url){if(broken==='throws')throw Error('refused');assert(url.text.startsWith('const maker=('));new Function('postMessage',url.text);workers.push(this);this.open=true;}
    postMessage(jobs){if(broken==='later'){S.later(()=>this.onerror({}),300);return;}jobs.forEach((j,k)=>S.later(()=>{if(this.open)this.onmessage({data:short(j)});},40*k+100));}terminate(){this.open=false;}}
  const quick=()=>({...maker,make:short});quick.toString=()=>source.slice(source.indexOf('function voices514'));
  const keys={window:{AudioContext:S.Ctx},setTimeout:S.later,setInterval:S.every,document:{hidden:false},LOW:phone,camera,player:{x:0,y:2,z:0,yaw:0},realm402:{bells:[[3,4,3]]},instruments,towers:[{x:12,z:0}],
    birds:[{pos:{x:6,y:7,z:-5},heading:.6,speed:5.2}],poolTower404:{deck:1.05,players:[{x:14,z:18,ins:'konghou'},{x:-14,z:18,ins:'pipa'},{x:14,z:20,ins:'yaogu'}]},
    INSTR:['drum','konghou','pipa','sheng','bell','flute'].map(kind=>({kind})),voices514:quick,Worker,Blob:class{constructor([t]){this.text=t;}},URL:{createObjectURL:b=>b,revokeObjectURL(){}},console:{warn(){}},
    mind441:{add:x=>x},wish442:{items:[]}};
  const game=new Function(...Object.keys(keys),read('orchestra.js')+read('sound.js')+read('../wishes/music.js')+';return {audio,startAudio,music479};')(...Object.values(keys));
  game.startAudio();return {...game,S,workers,wish:keys.wish442,document:keys.document,instruments};
}
const count=v=>Object.values(v.audio.band.bank).flat().length;
(async()=>{
  const v=await visit(),{S,audio}=v;await S.run(60);
  const all=index.filter(e=>e.i!=='warm'&&e.i!=='air').length;assert.equal(count(v),all);assert(v.workers.length===1&&!v.workers[0].open,'The worker goes home');assert(audio.band.playing);const notes=S.starts.filter(s=>s.n.buffer&&!s.n.loop).length;assert(notes>80,'The harp and the others play '+notes);
  for(const s of S.starts)assert(s.t>=s.when-.06,'A note for the past');
  assert(v.instruments.some(i=>i.pulse),'The instruments of the sky play');
  assert(S.panners>10,'3D spatial panners placed in the world: '+S.panners);
  audio.pose517(4,2.5,-8,1.1,.2);
  audio.space517({hall:.9,water:.1,sky:0,fx:2,fy:1.5,fz:-3,fLevel:.8});
  audio.space517({hall:0,water:.85,sky:.2,fx:0,fy:1.4,fz:0,fLevel:.9});
  // Ten minutes: the graph stays the size it was.
  const size=[];for(let i=0;i<10;i++){await S.run(54);size.push(S.nodes.size);}
  assert(Math.max(...size)<900&&Math.max(...size.slice(5))<1.5*Math.max(...size.slice(0,5)),'Nodes left behind: '+size);assert(audio.band.voices.size<=96);
  // A vision plays its own music over the long tones, for each of the twelve; then the orchestra returns.
  for(const key of Object.keys(v.music479.tunes)){const w={key,show:{x:4,z:4},root:{visible:true},active:true};v.wish.items=[w];const a=S.starts.length;
    for(let i=0;i<160;i++){v.music479.update(S.now);await S.run(.1);}
    assert.equal(v.music479.now,key);assert(audio.band.where.guest);assert(S.starts.length-a>12,key+' is silent');v.wish.items=[];v.music479.update(S.now);assert(!audio.band.where.guest);}
  // Every place in the world that asks for a note gets one.
  for(const f of [()=>audio.nianfo(3),()=>audio.puguan(),()=>audio.rainChime(),()=>audio.string404(2,2,55,.9,0),...['bell','chime','tree','window','lamp','lotus'].map(t=>()=>audio.echo404(t,3,3,2)),()=>audio.sky405(v.instruments[1],3)]){const a=S.starts.length;f();assert(S.starts.length>a,String(f));}
  // Silence is silence.
  audio.on=false;await S.run(3);const quiet=S.starts.length;await S.run(30);audio.echo404('chime',1,1,1);audio.string404(1,1,60,1,0);assert.equal(S.starts.length,quiet,'Notes while the sound is off');
  audio.on=true;await S.run(10);assert(S.starts.length>quiet);for(const s of S.starts.slice(quiet))assert(s.t>=s.when-.06);
  // Refused at once, or failing later: the instruments are built on the page itself.
  for(const broken of ['throws','later']){const b=await visit({broken});await b.S.run(40);assert.equal(count(b),all,broken);assert(b.audio.band.playing&&b.S.starts.length>40);}
  const small=await visit({phone:true});await small.S.run(120);assert(small.audio.band.voices.size<=44);assert(count(small)<all*.6);
  const mb=l=>{const seen=new Set();return Math.round(l.flat().reduce((n,s)=>n+(seen.add([s.i,s.m,s.v]+''),bytes.get([s.i,s.m,s.v]+'')),0)/1e6);};
  console.log('Passed music: '+index.length+' notes made in '+(making/1000).toFixed(1)+' s with their tests, nothing downloaded; memory '+mb(lists[0])+' MB, phone '+mb(lists[1])+' MB; ten minutes hold '+size.join(' ')+' nodes; farthest stretch '+JSON.stringify(farthest));process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
