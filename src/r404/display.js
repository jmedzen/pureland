// One set of live controls for the entrance and in-world settings. Resizing
// the existing passes preserves the player's position, pose and audio.
const screen404=(()=>{
  const {pref,modes,caps}=graphics404,el=id=>document.getElementById(id+'404');
  const active=(id,on)=>el(id).setAttribute('aria-pressed',String(on));
  const policy={auto:'rtAuto',still:'rtStill',on:'rtOn'};
  const effects=['occlusion','reflection','bounce'];
  const description={
    auto:'以穩定 30 FPS 為目標，依裝置及實際幀率調整畫質與解析度。',
    high:'近看寶樹時使用晶體追跡與枝幹、花瓣細分，保留清晰倒影。',
    balanced:'保留近景細節，降低遠景、陰影與倒影的負載。',
    fast:'減少遠景細節，關閉景深。適合邊走邊看。',
    eco:'減少模型與陰影細節，省去景深和泛光。適合較弱的裝置。'
  };
  const cadence=cadence404();
  let fps=0,previous=0,elapsed=0,count=0,allowRiseAt=0;
  function resetStats(){fps=previous=count=elapsed=0;cadence.reset();stats();}
  function info(){
    return {...budget404,quality:pref.mode,hdr:caps.hdr,trace:RT.on,active:rayLight.enabled,
      when:RT.on?budget404.when:'off',occlusion:pref.occlusion,bounce:pref.bounce,
      reflection:pref.reflection,gi:pref.gi,exposure:pref.exposure,
      width:renderer.domElement.width,height:renderer.domElement.height,fps,monitor:pref.monitor};
  }
  function page(tab='image'){
    const input=tab==='input';
    // A <details> toggle event arrives asynchronously. End keyboard capture
    // before the next slider key can be mistaken for a new binding.
    if(!input)bindings404.cancel();
    for(const id of ['image','statue','input']){
      active(id+'Page',id===tab);
      el(id+'Options').hidden=id!==tab;
    }
    el('settings').scrollTop=0;
    paint();
  }
  function stats(){
    const speed=fps?fps+' FPS':'— FPS';
    const resolution=renderer.domElement.width+' × '+renderer.domElement.height;
    if(el('settings').open)el('renderStats').textContent=resolution+'　'+speed;
    if(pref.monitor)el('meters').textContent=speed+'　'+resolution;
  }
  function frame(){
    if(document.hidden){resetStats();return;}
    const now=performance.now(),ms=previous?now-previous:0;
    previous=now;
    if(ms<=0)return;
    count++;elapsed+=ms;
    if(elapsed>=930){
      fps=Math.round(count*1000/elapsed);elapsed=count=0;
      stats();
    }
    // Start the warm-up when controls become available, even if the opening
    // screen or the map has been left up for a long time.
    if(pref.mode!=='auto'||!roam.ready()){cadence.reset();return;}
    const direction=cadence.sample(ms,now>=allowRiseAt);
    if(direction===1&&graphics404.reduce()){
      allowRiseAt=now+22000;
      apply(false);
    }else if(direction===-1&&graphics404.recover())apply(false);
  }
  function paint(){
    const on=budget404.on;
    for(const mode of modes)active(mode,mode===pref.mode);
    for(const [mode,key] of Object.entries(policy))active(key,budget404.when===mode);
    el('lite').textContent=pref.mode==='eco'?'切回自動':'省電模式';
    el('budgetText').textContent=pref.mode==='auto'&&budget404.mode!=='auto'?
      '自動調整中，目前採用「'+el(budget404.mode).textContent+'」畫質'+
      (budget404.renderScale<1?'，渲染比例 '+Math.round(budget404.renderScale*100)+'%':'')+'。':description[pref.mode];
    el('rt').disabled=!caps.hdr;
    el('traceState').textContent=on?'開':'關';active('rt',on);
    el('rayOptions').hidden=!on;
    el('traceHint').textContent=!caps.hdr?'此裝置無法啟用即時光線追蹤。':
      !on?(pref.gi?'保留預先計算的間接光，減輕顯示卡負擔。':'即時光線追蹤與烘焙間接光已關閉。'):
      budget404.when==='still'?'停下約 0.7 秒後開始追蹤，移動時暫停。':
      budget404.when==='auto'?'移動時減少取樣，幀率過低時僅在靜止時追蹤。':
      '移動與靜止時都會追蹤，耗用較多顯示資源。';
    for(const k of effects)active(k,pref[k]);
    active('mirror',budget404.mirror);active('gi',pref.gi);
    active('monitor',pref.monitor);el('meters').hidden=!pref.monitor;
    el('exposure').value=String(pref.exposure);
    el('ev').textContent=pref.exposure.toFixed(1)+' EV';
    stats();
  }
  function store(){el('storage').hidden=graphics404.save();}
  function reactive(){
    graphics404.refresh();
    if(!budget404.land)MIRROR.land.sleep();
    if(!budget404.pond)MIRROR.pond.sleep();
    MIRROR.invalidate();
    RT.reset=true;lens404.reset();
    daylight403.uniforms.uGI404.value=Number(pref.gi);
    film404.uniforms.exposure.value=pref.exposure;
  }
  function apply(persist=true){
    reactive();
    const b=budget404;
    // A depth texture is only required when a screen-space pass reads it.
    // Free the renderbuffers too when changing MSAA at the same resolution.
    // UNDER.rt is refracted through the floor tiles and stays single-sampled.
    for(const target of [composer.renderTarget2]){
      const depth=b.lens||b.on;
      if(target.samples===b.samples&&!!target.depthTexture===depth)continue;
      target.dispose();target.samples=b.samples;
      target.depthTexture=depth?new THREE.DepthTexture(4,4):null;
    }
    if(!b.lens&&lens404.enabled)for(const t of lens404.targets)t.setSize(4,4);
    if(!b.bloom&&bloom.enabled){
      bloom.renderTargetBright.dispose();
      for(const t of [...bloom.renderTargetsHorizontal,...bloom.renderTargetsVertical])t.dispose();
    }
    lens404.enabled=b.lens;bloom.enabled=b.bloom;
    if(!b.on||b.quick||b.balanced)rayLight.release();
    RT.on=b.on;RT.live=b.when!=='still';RT.checked=b.when!=='auto';
    grove408?.refresh?.();
    RT.fpsN=RT.fpsT=0;RT.frames=0;
    rayLight.enabled=b.on&&(RT.live||RT.still);
    pixelRatio=graphics404.ratio();resize();
    resetStats();paint();
    if(persist)store();
  }
  function scale(mode){graphics404.change(mode);apply();}
  function rebuild(){
    // Re-enter automatic mode one step down after an interruption.
    // Respect a manual quality lock and never persist the transient budget.
    graphics404.reduce();
    allowRiseAt=performance.now()+22000;
    apply(false);
  }
  function trace(){
    if(!caps.hdr)return;
    pref.rt=!RT.on;
    if(pref.rt){
      if(!effects.some(k=>pref[k]))for(const k of effects)pref[k]=true;
      if(budget404.quick&&pref.when==='auto')pref.when='still';
    }
    apply();
    if(started&&!el('settings').open)tip('即時光線追蹤　'+(RT.on?'開':'關'),1640);
  }
  function globalLight(){
    pref.gi=!pref.gi;
    reactive();paint();store();
  }
  function listen(id,fn){el(id).addEventListener('click',fn);}
  for(const id of ['image','statue','input'])listen(id+'Page',()=>page(id));
  holdPreview404(el('settings'),el('peek'));
  for(const m of modes)listen(m,()=>scale(m));
  listen('resetDisplay',()=>{graphics404.restore();apply();});
  listen('lite',e=>{e.preventDefault();scale(pref.mode==='eco'?'auto':'eco');});
  listen('rt',trace);
  for(const [when,key] of Object.entries(policy))listen(key,()=>{pref.rt=true;pref.when=when;apply();});
  for(const k of effects)listen(k,()=>{
    pref[k]=!pref[k];
    if(!effects.some(f=>pref[f])){pref.rt=false;apply();return;}
    reactive();paint();store();
  });
  listen('gi',globalLight);
  listen('mirror',()=>{pref.mirror=!budget404.mirror;reactive();paint();store();});
  listen('monitor',()=>{pref.monitor=!pref.monitor;paint();store();});
  el('exposure').addEventListener('input',e=>{
    const n=Number(e.target.value);
    if(!Number.isFinite(n))return;
    film404.uniforms.exposure.value=pref.exposure=n;el('ev').textContent=n.toFixed(1)+' EV';store();
  });
  daylight403.uniforms.uGI404.value=Number(pref.gi);
  film404.uniforms.exposure.value=pref.exposure;
  paint();
  document.addEventListener('visibilitychange',resetStats);
  return {scale,trace,globalLight,paint,page,info,frame,resetStats,rebuild};
})();
