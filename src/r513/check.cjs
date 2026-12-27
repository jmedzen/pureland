// node src/r513/check.cjs — the music, without a browser and without packages.
// A stand-in for Web Audio with a clock of its own plays ten minutes of the game's own sound code and
// watches what it asks for. How it sounds is measured elsewhere; here it must be sane and leave nothing behind.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const read=(f,e='utf8')=>fs.readFileSync(path.join(__dirname,f),e);
// 1. The packs, and that both copies of the game hold these very ones.
const packs=[0,1,2].map(k=>read(`music-${k}.bin`,null)),index=[],page=read('../../index.html'),docs=read('../../docs/index.html');
packs.forEach((b,k)=>{
  assert.equal(b.toString('latin1',0,4),'M513');const n=b.readUInt32LE(4),rows=JSON.parse(b.toString('utf8',8,8+n));let at=8+n;
  for(const e of rows){assert(b[at]===0xff&&(b[at+1]&0xe0)===0xe0,`${e.i} ${e.m} is not MP3`);at+=e.n;assert(e.g>0&&e.g<2&&e.d>1&&e.d<10&&e.sr>=32000);if(e.loop)assert(e.loop[0]>.5&&e.loop[1]-e.loop[0]>1&&e.loop[1]<e.d);index.push({...e,pack:k});}
  assert.equal(at,b.length,'Nothing left over');
  const text=b.toString('base64');if(!process.env.LOOSE)assert(page.includes("'"+text+"'"),'Run src/r404/embed.py');
  const body=`__put496("music-${k}","${text}");\n`,name=`music-${k}.${crypto.createHash('sha256').update(body).digest('hex').slice(0,10)}.js`;
  if(process.env.LOOSE)return;assert(docs.includes(name)&&docs.includes(`__late496("music-${k}")`));assert.equal(read('../../docs/data/'+name),body);
});
// 2. No note is carried far from the string it was recorded on, on a phone either.
const RANGE={harp:[36,95],konghou:[38,95],pipa:[50,83],flute:[64,95],chime:[60,97],sheng:[57,86],halo:[72,88]};
const farthest={};
for(const [name,[a,b]] of Object.entries(RANGE))for(const phone of [0,1]){
  let far=0;for(let m=a;m<=b;m++)far=Math.max(far,Math.min(...index.filter(e=>e.i===name&&(!phone||e.pack<2)).map(e=>Math.abs(e.m-m))));
  farthest[name+(phone?' phone':'')]=+far.toFixed(1);assert(far<=(phone?name==='halo'?7.1:4.6:name==='halo'?5.1:3.2),`${name}${phone?' on a phone':''} is stretched ${far}`);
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
  class Ctx{constructor(){this.sampleRate=48000;this.destination={};this.state='running';S.ctx=this;}get currentTime(){return S.now;}
    createGain(){return node({gain:param(1)});}createStereoPanner(){return node({pan:param(0)});}createConvolver(){return node();}
    createBiquadFilter(){return node({frequency:param(350),Q:param(1),gain:param(0)});}createDynamicsCompressor(){return node(Object.fromEntries(['threshold','knee','ratio','attack','release'].map(k=>[k,param(0)])));}
    createBuffer(c,n,sr){return buffer(c,n,sr);}createBufferSource(){return source({playbackRate:param(1),buffer:null});}createOscillator(){return source({frequency:param(440),detune:param(0),quietly:true});}
    decodeAudioData(raw,ok){assert(raw.byteLength>500);S.decoded++;const b=buffer(1,48000*3,48000);queueMicrotask(()=>ok(b));}
    suspend(){this.state='suspended';}resume(){this.state='running';}}
  S.Ctx=Ctx;S.later=(f,ms=0)=>{S.timers.push({at:S.now+ms/1000,f});};S.every=(f,ms)=>{const g=()=>{f();S.later(g,ms);};S.later(g,ms);};
  S.run=async sec=>{const end=S.now+sec;while(S.now<end){S.now+=.05;
    for(let i=0;i<S.timers.length;)if(S.timers[i].at<=S.now){const [j]=S.timers.splice(i,1);j.f();}else i++;
    for(let i=0;i<S.ends.length;)if(S.ends[i].end<=S.now){const [n]=S.ends.splice(i,1);n.onended?.();}else i++;
    for(let i=0;i<4;i++)await null;}};
  return S;
}
async function visit({fail=0,phone=false}={}){
  const S=studio(),asked=[],instruments=[0,1,2,3,4,5].map(k=>({k,base:{x:9*Math.cos(k),y:5,z:9*Math.sin(k)}})),camera={position:{x:0,y:2,z:0,distanceToSquared:()=>90}};
  const lines=read('sound.js').replace(/\/\/ MUSIC (\d) 513\n[\s\S]*?\n\/\/ END MUSIC \1 513/g,(m,k)=>`async()=>{asked.push(${k});if(asked.length<=fail)throw Error('no line');return ${k};}`);
  const keys={window:{AudioContext:S.Ctx},setTimeout:S.later,setInterval:S.every,document:{hidden:false},LOW:phone,camera,player:{x:0,y:2,z:0,yaw:0},realm402:{bells:[[3,4,3]]},instruments,towers:[{x:12,z:0}],
    INSTR:['drum','konghou','pipa','sheng','bell','flute'].map(kind=>({kind})),bytes406:k=>new Uint8Array(packs[k]),part496:{take:p=>p()},asked,fail,OfflineAudioContext:undefined,webkitOfflineAudioContext:undefined,console:{warn(){}},
    mind441:{add:x=>x},wish442:{items:[]}};
  const game=new Function(...Object.keys(keys),read('orchestra.js')+lines+read('../r479/music.js')+';return {audio,startAudio,music479};')(...Object.values(keys));
  game.startAudio();return {...game,S,asked,wish:keys.wish442,document:keys.document,instruments};
}
(async()=>{
  const v=await visit(),{S,audio}=v;await S.run(60);
  assert.equal(S.decoded,index.length);assert(audio.band.playing);const notes=S.starts.filter(s=>s.n.buffer&&!s.n.loop).length;assert(notes>80,'The harp and the others play '+notes);
  for(const s of S.starts)assert(s.t>=s.when-.06,'A note for the past');
  assert(v.instruments.some(i=>i.pulse),'The instruments of the sky play');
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
  // The line fails twice: the long tones play meanwhile, and the harp comes in when it arrives.
  const bad=await visit({fail:2});await bad.S.run(15);assert(bad.audio.band.playing&&!bad.audio.band.has('harp'));assert(bad.S.starts.some(s=>s.n.loop));await bad.S.run(70);assert(bad.audio.band.has('harp')&&bad.asked.length===5);
  // It never comes: no error, and the world is not silent.
  const none=await visit({fail:99});await none.S.run(120);assert(!none.audio.band.has('harp')&&none.S.starts.length>5);none.audio.echo404('chime',1,1,1);none.audio.nianfo(1);
  const small=await visit({phone:true});await small.S.run(120);assert.deepEqual(small.asked,[0,1]);assert(small.audio.band.voices.size<=44);
  const mb=p=>Math.round(index.filter(e=>e.pack<=p).reduce((n,e)=>n+e.d*e.sr*(['pipa','roll','sheng','drum'].includes(e.i)?1:2)*4,0)/1e6);
  console.log('Passed music: '+index.length+' notes, '+(packs.reduce((n,b)=>n+b.length,0)/1e6).toFixed(1)+' MB ('+((packs[0].length+packs[1].length)/1e6).toFixed(1)+' on a phone), decoded '+mb(2)+' MB ('+mb(1)+'); ten minutes hold '+size.join(' ')+' nodes; farthest stretch '+JSON.stringify(farthest));process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
