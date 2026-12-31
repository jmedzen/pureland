// One playback clock drives the voice, captions, teaching, wind and offerings.
// A camera change never restarts the clock. A change of teacher always does.
// The renderer-only geometry checks do not mount the interactive HUD.
if(document.defaultView)hearing523=(()=>{
  const $=id=>document.getElementById('h-'+id),root=document.getElementById('hearing');
  const voice=hearingNarrator(),grove=hearingCourt();
  const opts=$('options'),reader=$('reader'),settings=document.getElementById('settings404'),destination=$('destination');
  const journeyPanel=document.getElementById('journey');
  const panels=[opts,reader,destination,settings,journeyPanel];
  const panel=()=>panels.find(el=>el.open);
  let pendingWish='',route=null,excursion='',atCourt=null,wasActive=false;
  const inCourt=()=>grove.locked||grove.nearby&&grove.aisle&&!player.flying&&!roam.review.stop&&
    !tour404.active&&!immersion520.sit.active&&!treeMirror405.viewing;
  const lens=()=>started&&inCourt()&&!S6.pg?.lock&&!ceremony404.active&&!ritualOn&&
    !(settings.open&&!document.getElementById('statueOptions404').hidden);
  function heading(force=false){
    const near=started&&inCourt()&&!S6.pg?.lock&&!ceremony404.active&&!ritualOn;
    if(!force&&atCourt===near)return;
    atCourt=near;root.dataset.court=near?'yes':'no';
    document.body.classList.toggle('hearing-court',near);
    $('home').hidden=$('read').hidden=$('world').hidden=!(grove.nearby||grove.locked);
    $('title').textContent=near?'華嚴聞法':'極樂世界';
    $('which').textContent=near?text.name+' · '+text.chapter:excursion||'隨心遊境';
  }
  let speaker=grove.speaker,text=hearingText[speaker];
  let state='idle',subtitles=true,motion=!reduceMotion,amount=motion?1:0,clean=false,step=-1;
  let startWait=0,elapsed=0,lastLine=-1,prevClock='',startAt=0,hideNotice=0;
  let scrub=false,playAfter=false,autoResume=false,waitingForAudio=false;
  const stats={frames:0,plays:0,complete:0,events:0,notes:0};
  const listening=()=>['ready','playing','paused','done'].includes(state);
  const live=()=>state==='playing'||state==='paused';
  const icon=(id,name)=>$(id).querySelector('use').setAttribute('href','#h-'+name);
  const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
  const title=(id,s)=>{$(id).setAttribute('aria-label',s);$(id).title=s;};
  const timer=v=>'0:'+String(Math.floor(v)).padStart(2,'0');
  const visible=()=>!document.hidden&&!panel();
  function notice(s,d=2.5){
    $('status').textContent=s;$('status').hidden=false;hideNotice=simT+d;
  }
  function fade(){
    if(reduceMotion)return;
    $('fade').getAnimations().forEach(a=>a.cancel());
    $('fade').animate([{opacity:.62},{opacity:0}],{duration:414,easing:'ease-out'});
  }
  function sync(){
    const sat=listening(),paused=state==='paused',finished=state==='done';
    root.dataset.seated=sat?'yes':'no';
    root.dataset.clean=clean?'yes':'no';
    root.dataset.sub=subtitles?'yes':'no';
    document.body.classList.toggle('locked-lotus',grove.locked);
    document.body.classList.toggle('clear-lotus',clean);
    heading(true);
    $('script').hidden=!subtitles||!sat||state==='ready';
    $('play').disabled=$('restart').disabled=!sat||state==='ready';
    icon('play',paused?'i-play':finished?'replay':'pause');
    title('play',paused?'繼續講經':finished?'再聽一次':'暫停講經');
    icon('volume',voice.muted?'quiet':'speaker');
    title('volume',voice.muted?'開啟聲音':'靜音');
    $('volume').querySelector('span').textContent=voice.muted?'已靜音':'聲音開';
    $('cc').querySelector('span').textContent=subtitles?'字幕開':'字幕關';
    $('clear').textContent=clean?'顯示介面':'隱藏介面';
    pressed($('volume'),!voice.muted);pressed($('cc'),subtitles);
    controls.sync();
    $('animate').textContent=motion?'自然動作':'靜態對照';$('animate').setAttribute('aria-checked',String(motion));
    $('time').max=text.duration;$('time').disabled=state==='ready'||state==='entering';
    if(document.activeElement?.matches('#hearing button:disabled, #hearing button[hidden]'))document.activeElement.blur();
  }
  function progress(at,force=false){
    const i=Math.min(at,text.duration),total=Math.ceil(text.duration);
    const stamp=timer(state==='done'||i>=text.duration-.001?total:i)+' / '+timer(total);
    if(prevClock!==stamp){$('clock').textContent=stamp;prevClock=stamp;$('time').setAttribute('aria-valuetext',stamp);}
    if(!scrub||force)$('time').value=i;
    $('time').style.setProperty('--pct',(100*i/text.duration).toFixed(2)+'%');
    if(!listening())return;
    let part=0;
    while(part+1<text.marks.length&&text.marks[part+1]<=i+.028)part++;
    if(part===step&&!force)return;
    const line=part>>1;
    if(line!==lastLine||force){
      const first=text.phrases[2*line],second=text.phrases[2*line+1];
      $('verses').replaceChildren();
      for(const [j,s] of [first,second].entries()){
        if(j){const dot=document.createElement('i');dot.textContent='·';dot.className='dot';$('verses').append(dot);}
        const item=document.createElement('span');
        item.textContent=s.slice(0,-1);$('verses').append(item);
      }
      $('announce').textContent=first+second;
      if(state==='playing'&&!scrub&&line!==lastLine)grove.phrase(line,simT);
      lastLine=line;
    }
    const parts=$('verses').querySelectorAll('span');
    for(let j=0;j<2;j++)parts[j].classList.toggle('active',j===(part&1));
    step=part;
  }
  function stop(){
    voice.pause();voice.duck(false);hallWind404.endLecture();
    if(waitingForAudio)$('status').hidden=true;
    waitingForAudio=false;
    elapsed=startAt=0;lastLine=step=-1;autoResume=scrub=playAfter=false;stats.notes=0;pendingWish='';
  }
  function openCourse(key,stay=false,next='court',south=grove.group.cz>0){
    tour404.leave();roam.review.leave();
    if(roam.silent)roam.hide();
    controls.centre();
    if(immersion520.sit.active)immersion520.sit.leave(true);
    treeMirror405.close(true);
    stop();excursion='';speaker=key;text=hearingText[key];state=stay?'ready':'idle';
    grove.dock(speaker,stay,next,south);$('status').hidden=true;
    if(stay){voice.activate(speaker);voice.duck(true);startWait=performance.now()+330;}
    progress(0,true);sync();
  }
  function choose(key){
    if(speaker===key){if(!listening()&&!grove.moving)frame('court');return;}
    const stay=listening()||state==='entering';
    const next=grove.view;fade();openCourse(key,stay,next);
  }
  function frame(next){
    if(grove.moving)return;
    if(roam.review.stop||player.flying){
      roam.review.leave();grove.dock(speaker);
    }
    fade();grove.frame(next);sync();
  }
  function enter(at=0){
    if(state!=='idle')return;
    tour404.leave();roam.review.leave();
    if(immersion520.sit.active)immersion520.sit.leave(true);
    treeMirror405.close(true);
    startAt=Number.isFinite(at)?at:0;
    voice.activate(speaker);voice.duck(true);
    const keep=grove.view!=='court';
    if(keep){
      const next=grove.view;grove.dock(speaker,true,next);state='ready';startWait=performance.now()+240;
    }else{state='entering';grove.transit(true,false);}
    elapsed=startAt;step=lastLine=-1;progress(elapsed,true);sync();
  }
  function exit(){
    if(state==='idle'||state==='leaving')return;
    const close=grove.view!=='court';
    if(close)fade();
    stop();state='leaving';clean=false;grove.transit(false,false);sync();
  }
  function cueWind(at,quiet=false){
    hallWind404.endLecture();hallWind404.listen(grove.site,simT,true,quiet);
    // A seek skips the notes before the new position.
    hallWind404.state.tones=Math.max(0,Math.min(5,1+Math.floor((at*24/text.duration-4.8)/1.55)));
  }
  function begin(){
    elapsed=startAt;startAt=0;step=lastLine=-1;
    state='playing';stats.plays++;stats.notes=0;voice.start(speaker,elapsed);voice.duck(true);
    cueWind(elapsed);
    if(waitingForAudio)$('status').hidden=true;
    waitingForAudio=voice.missing&&voice.pending(speaker);
    if(voice.missing){
      subtitles=true;
      notice(waitingForAudio?'語音載入中，先以字幕聞法':'暫時無法播放語音，先以字幕聞法',4);
    }
    progress(elapsed,true);sync();
  }
  function pause(){
    if(state!=='playing')return;
    voice.pause();elapsed=voice.time();state='paused';progress(elapsed);sync();
  }
  function resume(){
    if(state!=='paused')return;
    voice.activate(speaker);voice.start(speaker,elapsed);state='playing';sync();
  }
  function toggle(){
    if(state==='playing')pause();
    else if(state==='paused')resume();
    else if(state==='done'){voice.activate(speaker);begin();}
    else if(state==='idle')enter();
  }
  function seek(target,play){
    if(!listening())return;
    voice.pause();elapsed=Math.max(0,Math.min(text.duration-.015,target));
    state='paused';voice.duck(true);
    cueWind(elapsed,true);
    if(play)resume();
    progress(elapsed,true);sync();
  }
  function salute(){
    voice.activate();
    if(!motion){notice('靜態對照中，可在應念設定開啟動作');return;}
    grove.acknowledge();
  }
  function offer(){
    voice.activate();
    if(grove.view==='face'||grove.view==='mount')frame('whole');
    if(grove.give())stats.events++;
  }
  function read(){
    $('read-title').textContent=text.title;
    $('credit').textContent=text.note+'　'+text.translator;
    $('source').href=text.link;$('lines').replaceChildren();
    const stride=speaker==='wenshu'?4:2;
    for(let i=0;i<text.phrases.length;i+=stride){
      const line=document.createElement('button');
      const at=i===0?0:Math.max(0,text.marks[i]-.065);
      line.type='button';line.disabled=state==='leaving';
      line.title='從這一句聽 · '+timer(at);
      line.setAttribute('aria-label',line.title+' '+text.phrases.slice(i,i+stride).join(''));
      line.dataset.cue=String(i);
      line.classList.toggle('h-present',live()&&step>=i&&step<i+stride);
      const words=document.createElement('span');
      for(let j=i;j<i+stride;j+=2){
        if(j!==i)words.append(document.createElement('br'));
        words.append(text.phrases.slice(j,j+2).join(''));
      }
      line.append(words);
      const t=document.createElement('time');t.textContent=timer(at);line.append(t);
      line.addEventListener('click',()=>{
        autoResume=false;reader.close();
        if(state==='idle')enter(at);
        else if(state==='ready'||state==='entering'){startAt=at;elapsed=at;progress(at,true);}
        else seek(at,true);
      });
      $('lines').append(line);
    }
    modal(reader);
  }
  function background(){
    if(!visible()){
      keys.clear();looks.clear();
      if(state==='playing'){pause();autoResume=true;}
    }else if(autoResume){autoResume=false;resume();}
  }
  function modal(el){
    roam.release();el.showModal();background();
  }
  function flipSound(){
    const muted=!voice.muted;
    if(audio.on===muted)soundBtn.click();
    voice.setMuted(muted);
    if(!voice.muted&&voice.missing&&state==='playing')seek(elapsed,true);
    sync();
  }
  function flipCC(){subtitles=!subtitles;sync();}
  function flipClean(){clean=!clean;sync();}
  function flipMotion(){motion=!motion;sync();}
  const handlers={
    'play':()=>{controls.close();toggle();},
    'restart':()=>{controls.close();voice.activate(speaker);begin();},
    'cc':flipCC,'volume':flipSound,
    'clear':()=>{opts.close();flipClean();},'animate':flipMotion,
    'read':()=>{opts.close();read();},
    'stay':()=>destination.close(),
    'depart':()=>{autoResume=false;destination.close();visitWish();},
    'home':()=>{opts.close();home();},
    'journey':()=>{opts.close();journey();},
    'world':()=>{opts.close();if(grove.locked)home();controls.world();},
    'graphics':()=>{opts.close();document.getElementById('tuneButton404').click();background();}
  };
  for(const [id,f] of Object.entries(handlers))$(id).addEventListener('click',f);
  soundBtn.addEventListener('click',()=>{voice.setMuted(!audio.on);sync();});
  for(const el of panels)el.addEventListener('close',background);
  for(const dialog of [opts,reader,destination]){
    dialog.querySelector('[data-close]').onclick=()=>dialog.close();
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const b=dialog.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
    });
  }
  const level=$('level');
  function volume(){
    const fraction=Number(level.value);
    level.style.setProperty('--pct',fraction/1.2+'%');voice.setVolume(fraction*.01);
  }
  level.addEventListener('input',volume);volume();
  const slider=$('time');
  slider.addEventListener('input',()=>{
    if(!scrub){playAfter=state==='playing';scrub=true;pause();}
    elapsed=Number(slider.value);progress(elapsed);
  });
  function finishScrub(){
    if(!scrub)return;
    const at=Number(slider.value);scrub=false;seek(at,playAfter);playAfter=false;
  }
  for(const e of ['change','pointercancel','blur'])slider.addEventListener(e,finishScrub);
  document.addEventListener('visibilitychange',background);
  function home(){fade();clean=false;openCourse(speaker);}
  function journey(){document.getElementById('journeyBtn').click();background();}
  function visitTeacher(key){fade();clean=false;openCourse(key,false,'court',true);}
  function arrive(d){
    // Internal moves between the two seats keep the chosen listening mode.
    if(d?.key?.startsWith('hearing-'))return;
    if(controls.open)controls.close();
    for(const el of [reader,opts,destination])if(el.open)el.close();
    controls.centre();excursion=pendingWish='';route=null;clean=autoResume=false;
    if(grove.locked||state!=='idle'){
      stop();grove.releaseSeat();state='idle';
    }
    $('status').hidden=true;sync();
  }
  function wish(key){
    if(grove.nearby)voice.activate();
    if(key==='sit520'&&state!=='idle')home();
    if(grove.view!=='court')frame('court');
    const item=wish442.items.find(w=>w.key===key);
    if(!item)return;
    pendingWish=key;
    if(!wish442.call(key)&&pendingWish===key){pendingWish='';notice('此處暫時無法變現');}
    if(pendingWish===key)notice('準備中 · '+item.name,6);
    sync();
  }
  function wishResult(w,ok,hint){
    if(w.key!==pendingWish)return;
    pendingWish='';$('status').hidden=true;
    if(ok){
      if(!grove.nearby&&excursion===w.name){
        notice('望向空處'+(isTouch?'輕點下方互動鈕':'按 '+bindings404.label('KeyE'))+'可回到講席',3.5);
      }else if(w.key!=='sit520')notice(w.name,1.6);
      return;
    }
    // Keep original spatial rules. When the player is too far away,
    // offer the game's authored viewpoint. Never interrupt the lecture
    // or move the visitor without a choice, even on a late model load.
    const places={
      great:['前往寶池','在寶池畔，可以看見丈六金身在水上顯現。'],
      smile:['前往佛前','要看見微笑放光，須在能望見阿彌陀佛的地方。'],
      mani:['前往寶池','靠近寶池，才能看見摩尼寶水流注華間。'],
      wind:['前往空地','風吹散華需要一片開闊的琉璃地。']
    };
    const choice=places[w.key]||['前往地面',hint];
    const stop=roam.directory.find(d=>d.mind===w.key);
    if(!hint||!stop||panel()||controls.open||grove.moving||!roam.ready()||document.hidden){
      notice(hint||'此刻無法變現，請稍候再試。',3.5);return;
    }
    route=stop;
    $('dest-title').textContent=w.name;
    $('reason').textContent=choice[1]+(listening()?'前往會離開目前的講席。':'');
    $('depart').textContent=choice[0];modal(destination);
  }
  function visitWish(){
    if(!route)return;
    const d=route;route=null;
    const back=grove.nearby||grove.locked;
    fade();visits402.travel(d);
    pendingWish=d.mind;excursion=back?d.name:'';heading(true);
  }
  function goTo(place){
    if(!place)return;
    stop();excursion=place.name||'';state='idle';grove.releaseSeat();sync();
    palm445.travel(place);
  }
  function perform(hit,previous=null){
    return roam.touch.perform(hit,previous,true);
  }
  const controls=hearingActions({
    root,$,grove,enter,exit,salute,offer,frame,read,home,perform,wish,travel:goTo,
    journey,visitTeacher,puguan:()=>{arrive();document.getElementById('btnPg').click();},
    get excursion(){return excursion;},
    sound:()=>{if(audio.on)voice.activate();},swap:()=>choose(speaker==='wenshu'?'puxian':'wenshu'),
    modals:panel,
    options:()=>{heading(true);modal(opts);},cleanOff:()=>{clean=false;sync();},
    get state(){return state;},get text(){return text;},get speaker(){return speaker;},
    get clean(){return clean;},get seated(){return listening();}
  });
  function pick(ray,x,y){
    if(!started||tour404.active||ritualOn||ceremony404.active||S6.pg?.lock)return null;
    if(clean)return {type:'restoreHearing'};
    if(palm445.active){const place=palm445.probe(x,y);if(place)return {type:'palmLand',place};}
    if(!grove.nearby&&!grove.locked)return null;
    const hit=grove.hit(ray);
    if(hit)hit.site=grove.site;
    return hit;
  }
  function pre(t,dt){
    const wall=performance.now();
    stats.frames++;
    if(t>hideNotice&&!$('status').hidden)$('status').hidden=true;
    const changed=grove.step(t,dt);
    if(state==='idle'&&speaker!==grove.speaker){
      speaker=grove.speaker;text=hearingText[speaker];controls.centre();heading(true);
    }else heading();
    if(state==='playing'&&!visible())background();
    if(changed==='seated'){
      state='ready';startWait=wall+320;sync();
    }else if(changed==='stood'){
      state='idle';sync();
    }
    if(state==='ready'&&visible()&&wall>=startWait){
      const wait=wall-startWait;
      if((voice.has(speaker)&&audio.ctx?.state==='running')||wait>(voice.pending(speaker)?5700:1300))begin();
      else if(wait>480&&voice.pending(speaker)&&!waitingForAudio){
        waitingForAudio=true;notice('正在載入'+text.name+'的講經語音…',6);
      }
    }
    if(waitingForAudio&&voice.speaking){
      waitingForAudio=false;
      if($('status').textContent.includes('語音'))$('status').hidden=true;
    }
    if(state==='playing'){
      elapsed=voice.time();
      progress(elapsed);
      if(elapsed>=text.duration-.0001){
        stats.notes=hallWind404.state.tones;stats.complete++;
        state='done';voice.pause();voice.duck(false);hallWind404.endLecture();
        if(speaker==='puxian')grove.give();
        sync();
      }
    }
    amount+=(Number(motion)-amount)*(1-Math.exp(-8.5*dt));
    if(Math.abs(Number(motion)-amount)<.001)amount=Number(motion);
  }
  function pose(t,dt){
    if(lens())grove.pose(t,dt);
    const active=started&&(grove.nearby||grove.locked);
    if(active||wasActive){
      if(live())voice.position(grove.pan());
      grove.effects(t,dt,active?amount:0,voice.aperture(),live());
    }
    wasActive=active;
  }
  function prompt(t){
    const show=roam.ready()&&!tour404.active;
    if(root.hidden===show)root.hidden=!show;
    if(show)controls.tick(t);
  }
  function stateForCheck(){
    const r=dharmaMotion.rig[speaker],xyz=grove.seat.clone().project(camera);
    return {speaker,state,nearby:grove.nearby,group:[grove.group.cx,grove.group.cz],lens:lens(),interaction:controls.inspect(),view:grove.view,elapsed,duration:text.duration,subtitles,step,clean,motion,
      settled:grove.seated,lock:grove.locked,active:voice.speaking,muted:voice.muted,
      decoded:voice.has(speaker),missing:voice.missing,pan:grove.pan(),duck:audio.listeningDuck?.gain.value,
      marks:text.marks,eye:r?.face.toArray(),life:r?.life.toArray(),animal:r?.animal.toArray(),
      wind:hallWind404.state.wind,notes:live()?hallWind404.state.tones:stats.notes,
      seatXY:[(xyz.x+1)*innerWidth*.5,(1-xyz.y)*innerHeight*.5],stats:{...stats},
      context:audio.ctx?.state,ambience:audio.master?.gain.value,fov:camera.fov,position:camera.position.toArray(),time:simT};
  }
  document.body.classList.add('hearing');
  const entrance=document.getElementById('listen523');
  entrance.disabled=false;
  entrance.addEventListener('click',()=>{
    if(started||settings.open)return;
    enterWorld();openCourse('wenshu',false,'court',true);
  });
  function link(){
    const key=location.hash.match(/^#view=(wenshu|puxian)Seat$/)?.[1];
    if(!key||ritualOn||ceremony404.active||S6.pg?.lock)return;
    if(!started){
      intro.hidden=true;intro.classList.add('gone');document.body.classList.remove('welcome404');
      started=true;audio.on=false;soundBtn.textContent='聲音：關';soundBtn.setAttribute('aria-pressed','false');
    }
    for(const dialog of panels)if(dialog.open)dialog.close();
    if(controls.open)controls.close();
    openCourse(key,false,'court',true);
  }
  addEventListener('hashchange',link);
  sync();link();
  return {key:controls.key,pick,wishResult,showWishes:controls.showWishes,interact:controls.interact,prompt,pre,pose,fade,arrive,zoom:grove.zoomBy,snapshot:stateForCheck,
    get locked(){return grove.locked||controls.open;},get focused(){return state!=='idle'||grove.locked;},
    get inCourt(){return inCourt();},get lens(){return lens();},get target(){return controls.target;},
    get modal(){return controls.open||!!panel();},get wishing(){return controls.wishing;},
    get clock(){return live()?elapsed*24/text.duration:null;},
    get speaking(){return live();},get hold(){return state==='paused';}};
})();
