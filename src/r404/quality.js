// Look for sustained slow frames. Shader compilation on the first visit to
// a new courtyard and an isolated long frame should not lower the budget.
function cadence404(){
  let warm,elapsed,count,late,slow;
  function reset(){warm=elapsed=count=late=slow=0;}
  function sample(ms){
    if(warm<1900){warm+=Math.min(250,ms);return false;}
    elapsed+=Math.min(325,ms);count++;
    if(ms>34.5)late++;
    if(elapsed<2550)return false;
    const rate=count*1000/elapsed;
    const sustained=late>=.45*count;
    slow=sustained&&rate<28?slow+1:0;
    elapsed=count=late=0;
    if(sustained&&rate<19||slow>=2){reset();return true;}
    return false;
  }
  reset();
  return {sample,reset};
}

// Read preferences before building any render targets. The scene's compact
// layout depends only on the device. All five budgets can change in place.
function displayPreferences404(){
  const key='pureland.graphics.v1';
  const modes=['auto','high','balanced','fast','eco'],tracing=['auto','still','on'];
  const tiny=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4;
  const compact=isTouch||tiny;
  const defaults={mode:'auto',rt:null,when:'auto',occlusion:true,reflection:true,bounce:true,
    mirror:null,gi:true,exposure:0,monitor:false};
  function validated(raw){
    const next={...defaults};
    if(!raw||typeof raw!=='object')return next;
    for(const k in next)if(typeof raw[k]==='boolean'&&typeof next[k]!=='string'&&k!=='exposure')next[k]=raw[k];
    if(modes.includes(raw.mode))next.mode=raw.mode;
    if(tracing.includes(raw.when))next.when=raw.when;
    if(Number.isFinite(raw.exposure))next.exposure=Math.max(-1.5,Math.min(1.5,raw.exposure));
    if(!(next.occlusion||next.reflection||next.bounce))next.occlusion=next.reflection=next.bounce=true;
    return next;
  }
  let pref={...defaults};
  try{pref=validated(JSON.parse(window.localStorage.getItem(key)));}catch{}
  // One-off links leave the saved preferences alone until a control changes.
  if(window.location?.search){
    const args=new URLSearchParams(window.location.search);
    const mode=args.get('quality'),rt=args.get('rt');
    if(modes.includes(mode)){
      pref.mode=mode;pref.mirror=null;
      if(pref.rt!==false)pref.rt=null;
    }
    if(rt==='off')pref.rt=false;
    if(tracing.includes(rt)){pref.rt=true;pref.when=rt;}
  }
  function save(){
    try{window.localStorage.setItem(key,JSON.stringify(pref));return true;}catch{return false;}
  }
  // Auto can step down on a slow GPU without persisting a temporary slowdown.
  let reduction=0;
  const caps={hdr:true,edge:8192,samples:4};
  const params={};
  function refresh(){
    const mode=pref.mode==='auto'?(reduction>=3?'eco':reduction===2?'fast':reduction===1?'balanced':'auto'):pref.mode;
    const full=mode==='auto'||mode==='high',economy=mode==='eco',quick=economy||mode==='fast';
    const balanced=mode==='balanced';
    const on=caps.hdr&&(pref.rt??(!!window.__forceRT||!compact&&!quick));
    const when=pref.rt===true?pref.when:balanced?'still':mode==='auto'?'auto':'on';
    const mirror=pref.mirror??!economy;
    const samples=!compact&&full&&caps.hdr&&caps.samples>=4?4:0;
    Object.assign(params,{mode,full,economy,quick,balanced,on,when,mirror,samples,
      lens:full&&!compact&&caps.hdr,bloom:!economy&&caps.hdr,
      land:mirror&&!compact&&!quick,pond:mirror,under:economy?.34:quick?.42:balanced||compact?.5:.75,
      water:quick?.255:compact?.34:balanced?.43:.607,
      distance:economy?.49:quick?.7:balanced?.858:1,
      atlas:Math.min(caps.edge,economy?768:quick?1024:compact?1536:balanced?2048:4096),
      megapixels:compact?(economy?.34:quick?.65:balanced?.94:mode==='high'?1.7:1.31):
        economy?.49:quick?.95:balanced?1.78:mode==='high'?4.9:3.26
    });
  }
  function probe(r){
    if(r.getContext){
      const gl=r.getContext();
      caps.hdr=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
      caps.edge=Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),gl.getParameter(gl.MAX_TEXTURE_SIZE));
      if(caps.hdr){
        const samples=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES);
        caps.samples=samples?.includes(4)?4:0;
      }
    }
    refresh();
  }
  function ratio(){
    const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),dpr=window.devicePixelRatio||1;
    const cap=Math.min(caps.edge/Math.max(w,h),Math.sqrt(params.megapixels*1e6/(w*h)));
    const d=params.mode==='high'?Math.min(compact?1.65:1.9,Math.max(1.28,dpr)):
      params.economy?Math.min(dpr,compact?.89:.79):params.quick?Math.min(dpr,compact?1.09:.94):
      params.balanced?Math.min(dpr,1.19):Math.min(dpr,compact?1.36:1.65);
    return Math.min(d,cap);
  }
  function change(mode){
    if(!modes.includes(mode))return;
    pref.mode=mode;
    // Respect an explicit opt-out, even if the player raises image quality.
    if(pref.rt!==false)pref.rt=null;
    pref.mirror=null;
    reduction=0;refresh();
  }
  function restore(){
    Object.assign(pref,defaults);reduction=0;refresh();
  }
  function reduce(){
    if(pref.mode!=='auto'||reduction>=3)return false;
    reduction++;refresh();return true;
  }
  refresh();
  return {pref,compact,caps,params,modes,tracing,change,restore,probe,refresh,ratio,reduce,save};
}
const graphics404=displayPreferences404(),budget404=graphics404.params;
