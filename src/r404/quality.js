// Look for sustained slow frames. Shader compilation on the first visit to
// a new courtyard and an isolated long frame should not lower the budget.
function cadence404(){
  let warm,elapsed,count,late,slow,headroom;
  function reset(){warm=elapsed=count=late=slow=headroom=0;}
  function sample(ms,allowRise=false){
    if(warm<1540){warm+=Math.min(250,ms);return 0;}
    elapsed+=Math.min(325,ms);count++;
    if(ms>34.5)late++;
    if(elapsed<2500)return 0;
    const rate=count*1000/elapsed;
    const sustained=late>=.45*count;
    slow=sustained&&rate<28?slow+1:0;
    headroom=allowRise&&rate>=44&&late<=.05*count?headroom+1:0;
    elapsed=count=late=0;
    if(sustained&&rate<19||slow>=2){reset();return 1;}
    // A rise needs 7.5 s of steady headroom, long enough to ignore a brief
    // glance at an empty corner while still letting capable GPUs step up.
    if(headroom>=3){reset();return -1;}
    return 0;
  }
  reset();
  return {sample,reset};
}

// Choose the layout before building render targets or detailed geometry.
// The five live budgets can still change without rebuilding the layout.
function displayPreferences404(){
  const key='pureland.graphics.v1';
  const modes=['auto','high','balanced','fast','eco'],tracing=['auto','still','on'];
  // Safari and Firefox omit deviceMemory and may cap hardwareConcurrency
  // for privacy, and touch capability alone does not imply a weak GPU.
  // Distinguish small phones and genuinely constrained hardware from iPads,
  // capable tablets and touch laptops, then let WebGL probing and measured
  // frame times refine the live tier.
  const ua=navigator.userAgent||'';
  const maxTouch=navigator.maxTouchPoints||0;
  const hasCores=typeof navigator.hardwareConcurrency==='number'&&navigator.hardwareConcurrency>0;
  const hasRam=typeof navigator.deviceMemory==='number'&&navigator.deviceMemory>0;
  const cores=hasCores?navigator.hardwareConcurrency:8;
  const ram=hasRam?navigator.deviceMemory:8;
  const isIPad=/\biPad\b/i.test(ua)||(/\bMacintosh\b/i.test(ua)&&maxTouch>1);
  const isPhoneUA=/\biPhone\b|\biPod\b/i.test(ua)||(/\bAndroid\b/i.test(ua)&&/\bMobile\b/i.test(ua));
  const isTabletUA=isIPad||(/\bAndroid\b/i.test(ua)&&!/\bMobile\b/i.test(ua));
  const shortEdge=Math.min(innerWidth||1280,innerHeight||720);
  const finePointer=typeof matchMedia==='function'&&matchMedia('(any-pointer: fine)').matches;
  const phone=isPhoneUA||(isTouch&&!isTabletUA&&!finePointer&&shortEdge<600);
  const tablet=!phone&&(isTabletUA||(isTouch&&!finePointer&&shortEdge>=600));
  const args=window.location?.search?new URLSearchParams(window.location.search):null;
  const lite=args?.get('lite')==='1';
  let interrupted=false;
  try{interrupted=!!window.sessionStorage?.getItem('pureland.entry.v1');}catch{}
  const veryWeak=cores<=2||(hasRam&&ram<=2);
  const lowMem=hasRam&&ram<=4;
  const compact=lite||interrupted||phone||veryWeak||(lowMem&&(tablet||cores<=4));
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
  if(args){
    if(lite)Object.assign(pref,{mode:'eco',rt:false,mirror:false});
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
  // Auto starts optimistically on capable devices (including iPads and
  // modern phones), steps down smoothly if frames slip, and can promote all
  // the way to high (-1) when sustained frame times show real headroom.
  let initial=veryWeak?3:interrupted?2:lowMem&&cores<=4?1:0;
  let baseMin=hasRam&&ram<=2?1:-1;
  let minimum=baseMin,reduction=initial,trim=0,promoted=false;
  const caps={hdr:true,edge:8192,samples:4,gpu:''};
  const params={};
  function refresh(){
    const mode=pref.mode==='auto'?(reduction>=3?'eco':reduction===2?'fast':reduction===1?'balanced':reduction<0?'high':'auto'):pref.mode;
    const full=mode==='auto'||mode==='high',economy=mode==='eco',quick=economy||mode==='fast';
    const balanced=mode==='balanced';
    const on=caps.hdr&&(pref.rt??(!!window.__forceRT||!compact&&!quick));
    const when=pref.rt===true?pref.when:balanced?'still':mode==='auto'?'auto':'on';
    const mirror=pref.mirror??!economy;
    const samples=!compact&&full&&caps.hdr&&caps.samples>=4?4:0;
    const renderScale=pref.mode==='auto'?[1,.84,.72][trim]:1;
    Object.assign(params,{mode,full,economy,quick,balanced,on,when,mirror,samples,renderScale,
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
      const dbg=gl.getExtension('WEBGL_debug_renderer_info');
      const gpu=String((dbg&&dbg.UNMASKED_RENDERER_WEBGL!=null&&gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))||(gl.RENDERER!=null&&gl.getParameter(gl.RENDERER))||'');
      caps.gpu=gpu;
      const weakGPU=/swiftshader|llvmpipe|softpipe|basic render|intel.*(?:hd graphics [2-5]\d{3}|uhd graphics 60[05])|adreno[^\d]*[3-5]\d\d|mali-(?:4\d\d|t\d{3})|powervr sgx/i.test(gpu);
      const strongGPU=!weakGPU&&caps.hdr&&caps.edge>=8192&&caps.samples>=4&&
        /apple\s+(?:gpu|m\d)|nvidia|geforce|rtx|gtx|radeon\s+(?:rx|pro|7[68]0m|8[89]0m)|intel.*arc\b|adreno[^\d]*[7-9]\d\d|immortalis|mali-g(?:7[12]\d|9\d\d)|xclipse/i.test(gpu);
      if(weakGPU&&!lite){
        initial=Math.max(initial,2);
        baseMin=Math.max(baseMin,1);
        minimum=Math.max(minimum,baseMin);
        if(pref.mode==='auto')reduction=Math.max(reduction,initial);
      }else if(strongGPU&&!lite&&!interrupted&&!(hasRam&&ram<=2)){
        // A verified modern GPU should not stay penalized by privacy-capped CPU hints.
        if(initial>0&&!phone){initial=0;if(pref.mode==='auto')reduction=0;}
        else if(initial>1&&phone){initial=1;if(pref.mode==='auto')reduction=1;}
        baseMin=-1;minimum=Math.min(minimum,baseMin);
      }else if(caps.edge<=4096&&!lite){
        initial=Math.max(initial,1);
        baseMin=Math.max(baseMin,0);
        minimum=Math.max(minimum,baseMin);
        if(pref.mode==='auto')reduction=Math.max(reduction,initial);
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
    return Math.min(d,cap)*params.renderScale;
  }
  function change(mode){
    if(!modes.includes(mode))return;
    pref.mode=mode;
    // Respect an explicit opt-out, even if the player raises image quality.
    if(pref.rt!==false)pref.rt=null;
    pref.mirror=null;
    minimum=baseMin;reduction=initial;trim=0;promoted=false;refresh();
  }
  function restore(){
    Object.assign(pref,defaults);minimum=baseMin;reduction=initial;trim=0;promoted=false;refresh();
  }
  function reduce(){
    if(pref.mode!=='auto')return false;
    // If a promoted tier proves too heavy, hold the previous tier instead of oscillating.
    if(promoted){minimum=Math.max(minimum,reduction+1);promoted=false;}
    if(reduction<3)reduction++;
    else if(trim<2)trim++;
    else return false;
    refresh();return true;
  }
  function recover(){
    if(pref.mode!=='auto')return false;
    if(trim>0)trim--;
    else if(reduction>minimum){reduction--;promoted=reduction<initial;}
    else return false;
    refresh();return true;
  }
  refresh();
  return {pref,compact,caps,params,modes,tracing,change,restore,probe,refresh,ratio,reduce,recover,save};
}
const graphics404=displayPreferences404(),budget404=graphics404.params;
