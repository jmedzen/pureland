// Selected passages, aligned to the reviewed audio.cpp takes. Each mark is the
// start of a spoken phrase, in seconds, measured on the final mono wave.
const hearingText={
  wenshu:{
    name:'文殊菩薩', animal:'青獅', chapter:'淨行品', title:'華嚴經・淨行品', note:'卷十四・四偈節選', translator:'唐・實叉難陀譯',
    link:'https://deerpark.app/cbeta/T0279/14', duration:28.607,
    phrases:['若敷床座，','當願眾生，','開敷善法，','見真實相。','正身端坐，','當願眾生，','坐菩提座，','心無所著。',
             '修行於定，','當願眾生，','以定伏心，','究竟無餘。','若修於觀，','當願眾生，','見如實理，','永無乖諍。'],
    marks:[.07,1.784,3.235,4.85,7.514,9.106,10.522,12.126,14.466,16.18,17.643,19.254,21.619,23.312,24.82,26.425],
    sound:narration523.wenshu
  },
  puxian:{
    name:'普賢菩薩',animal:'白象',chapter:'普賢行願品',title:'華嚴經・普賢行願品',note:'卷四十・十大願王節選',translator:'唐・般若譯',
    link:'https://deerpark.app/cbeta/T0293/40',duration:25.728,
    phrases:['一者、','禮敬諸佛。','二者、','稱讚如來。','三者、','廣修供養。','四者、','懺悔業障。','五者、','隨喜功德。',
             '六者、','請轉法輪。','七者、','請佛住世。','八者、','常隨佛學。','九者、','恒順眾生。','十者、','普皆迴向。'],
    marks:[.10,.978,2.671,3.512,5.194,6.107,7.816,8.713,10.44,11.269,13.004,13.868,15.586,16.469,18.206,19.023,20.787,21.689,23.358,24.262],
    sound:narration523.puxian
  }
};
function hearingNarrator(){
  const clips={},cache={},hz=60;
  let bus,pan,volume=.94,stereo=false,source,clock,mix,track='wenshu';
  let base=0,when=0,playing=false,muted=!!audio.ctx&&!audio.on,missing=false;
  function preload(key){
    if(!audio.ctx||!bus||clips[key])return;
    if(!cache[key]){
      cache[key]=part496.take(hearingText[key].sound).then(encoded=>{
        const a=bytes406(encoded);
        return audio.ctx.decodeAudioData(a.buffer);
      }).then(buf=>{
        const samples=buf.getChannelData(0),rate=buf.sampleRate;
        const frames=new Float32Array(Math.ceil(buf.duration*hz)+2);
        // A short, asymmetric envelope follows the vowels. Silence and
        // pauses close the mouth without any random or looped lip motion.
        let v=0;
        for(let i=0;i<frames.length;i++){
          const center=Math.round((i/hz+.028)*rate);
          const start=Math.max(0,center-Math.round(.030*rate)),end=Math.min(samples.length,center+Math.round(.031*rate));
          let sum=0;
          for(let j=start;j<end;j++)sum+=samples[j]*samples[j];
          const level=Math.sqrt(sum/Math.max(1,end-start));
          const m=Math.min(1,Math.pow(Math.max(0,(level-.006)/.211),.63));
          v+=(m-v)*(m>v?.71:.42);frames[i]=v;
        }
        clips[key]={buf,frames};hearingText[key].duration=buf.duration;
        // A late response may join the running captions, never another talk.
        if(playing&&missing&&track===key&&audio.ctx.state==='running')start(key,time());
      }).catch(e=>{console.warn('講經語音解碼失敗，保留字幕',e);cache[key]=null;});
    }
    return cache[key];
  }
  function ramp(param,target,tau=.045){
    const now=audio.ctx.currentTime;
    param.cancelScheduledValues(now);param.setTargetAtTime(target,now,tau);
  }
  function activate(key){
    try{
      if(!audio.ctx)startAudio();
      const ac=audio.ctx;
      if(!ac||!audio.lectureOut)throw Error('Web Audio');
      if(ac.state!=='running')ac.resume().catch(()=>{});
      if(!bus){
        bus=ac.createGain();bus.gain.value=muted?0:volume;
        stereo=!!ac.createStereoPanner;
        pan=stereo?ac.createStereoPanner():ac.createGain();
        pan.connect(bus);bus.connect(audio.lectureOut);
        // Two faint early reflections retain consonants in the open court.
        for(const [delay,gain] of [[.047,.065],[.096,.037]]){
          const node=ac.createDelay(.15),tap=ac.createGain(),filter=ac.createBiquadFilter();
          node.delayTime.value=delay;tap.gain.value=gain;filter.frequency.value=3200;
          pan.connect(node).connect(filter).connect(tap).connect(bus);
        }
      }
      if(audio.on===muted)soundBtn.click();
      if(muted){audio.master.gain.cancelScheduledValues(ac.currentTime);audio.master.gain.setValueAtTime(0,ac.currentTime);}
      if(key)preload(key);
    }catch(e){missing=true;console.warn('改用同步字幕',e);}
  }
  function setMuted(v){
    muted=v;
    if(bus)ramp(bus.gain,muted?0:volume);
  }
  function duck(enabled){
    if(!audio.listeningDuck)return;
    ramp(audio.listeningDuck.gain,enabled?.24:1,enabled?.44:.73);
  }
  function time(){
    return Math.min(hearingText[track].duration,playing?base+Math.max(0,clock()-when):base);
  }
  function stopSource(){
    if(!source)return;
    const old=source,tap=mix,ac=audio.ctx;
    tap.gain.cancelScheduledValues(ac.currentTime);
    tap.gain.setTargetAtTime(0,ac.currentTime,.009);
    old.stop(ac.currentTime+.06);
    source=mix=null;
  }
  function pause(){
    base=time();playing=false;stopSource();
  }
  function start(key,offset=0){
    pause();track=key;base=offset;playing=true;
    const ac=audio.ctx,clip=clips[key];
    missing=!clip||!ac||ac.state!=='running';
    if(missing){clock=()=>performance.now()/1000;when=clock();return;}
    clock=()=>ac.currentTime;when=clock()+.024;
    const node=source=ac.createBufferSource(),fade=mix=ac.createGain();
    node.buffer=clip.buf;
    fade.gain.value=0;fade.gain.setTargetAtTime(1,when,.007);
    node.connect(fade).connect(pan);
    node.onended=()=>{node.disconnect();fade.disconnect();if(source===node)source=mix=null;};
    node.start(when,Math.min(clip.buf.duration-.001,offset));
  }
  function resume(){start(track,base);}
  function position(amount){
    if(stereo&&playing&&Math.abs(pan.pan.value-amount)>.007)
      pan.pan.setTargetAtTime(amount,audio.ctx.currentTime,.106);
  }
  function aperture(){
    if(!playing||!clips[track])return 0;
    const frames=clips[track].frames,index=time()*hz,lo=index|0;
    return (frames[lo]||0)*(1-(index-lo))+(frames[lo+1]||0)*(index-lo);
  }
  return {activate,preload,start,pause,resume,time,aperture,position,setMuted,duck,
    setVolume(v){volume=v;if(bus&&!muted)ramp(bus.gain,v);},
    has:key=>!!clips[key],pending:key=>!!cache[key]&&!clips[key],get speaking(){return !!source;},get muted(){return muted;},
    get missing(){return missing;},get playing(){return playing;}};
}
