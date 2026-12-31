// E, the touch prompt and a direct tap all resolve an object through this
// dispatcher. Legacy key bindings never compete with the current target.
function hearingActions(api){
  const {root,$,grove}=api;
  const dialog=$('actions'),wheel=$('wheel'),items=$('items'),back=$('back'),button=$('interact');
  const single={
    hearLily:'入席聽法',hearGuest:'合掌問訊',hearMount:'近看坐騎',water:'輕撥池水',lotus:'寶蓮放光',
    bell:'輕叩簷鈴',skyBell:'輕叩寶鈴',chime:'輕叩寶珠',harp:'撥奏箜篌',lamp:'點亮寶燈',
    mani:'輕叩摩尼珠',ruyi:'輕觸如意珠',shaft:'寶珠映光',window:'映照花窗',bird520:'與靈鳥和鳴',
    silken:'輕觸琉璃地',listening:'靜聽五音',canopy:'留觀花蓋',realm:'轉觀十方',palmLand:'前往佛土',cancelSeat:'起身'
  };
  const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  const sit=()=>immersion520.sit;
  let page='',focus=null,choices=[],point=null,pointTime=0,prompt='',next=0,hover=null;
  let shownHit=null;
  let history=[],submitting=false,lastTarget='',lastEvent='',actions=0,presses=0;
  const isE=e=>controls404.action(e.code)==='KeyE'||
    ((!e.code||e.code==='Unidentified')&&e.key?.toLowerCase()===bindings404.label('KeyE').toLowerCase());
  const firstPerson=()=>grove.view==='court'&&!grove.locked;
  function aim(){
    // Dragging, walking and touch controls use the centre of the view.
    // A hovering desktop pointer selects the exact object under the cursor.
    if(point&&!document.pointerLockElement)return roam.touch.query(point.x,point.y);
    return roam.touch.query();
  }
  function refresh(){prompt='';next=0;}
  function centre(){point=null;pointTime=simT;refresh();}
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||e.buttons||document.pointerLockElement||keys.size||joyId!==null){
      centre();return;
    }
    const rect=canvas.getBoundingClientRect();
    point={x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height};
    next=0;
  });
  // A touch pointerup can open a wheel underneath the finger. Suppress only
  // the compatibility click from that same canvas touch. Otherwise it may
  // activate a new petal or immediately close the wheel on mobile browsers.
  canvas.addEventListener('touchend',e=>{
    if(dialog.open&&e.cancelable)e.preventDefault();
  },{passive:false});
  canvas.addEventListener('pointerleave',centre);
  canvas.addEventListener('wheel',centre);
  addEventListener('resize',centre);
  addEventListener('blur',centre);
  function classify(hit){
    if(api.state==='leaving')return 'leaving';
    if(api.state==='entering'||api.state==='ready')return 'cancelSeat';
    if(sit().active)return 'meditate';
    if(treeMirror405.viewing)return 'mirror';
    if(hit?.type==='listening'&&hit.site===grove.site&&grove.nearby)return 'hearBodhi';
    if(hit?.type==='hearMount'&&grove.view==='mount')return 'hearBodhi';
    return hit?.type||'empty';
  }
  function describe(type,hit){
    if(type==='leaving')return '起身中';
    if(type==='cancelSeat')return '起身';
    if(type==='hearMount')return '近看'+api.text.animal;
    if(type==='tree')return '寶樹';
    if(type==='realm'&&hit.land)return hit.land.replace(/淨土$/,'')+' · 轉觀十方';
    if(type==='mirror')return '樹中觀國';
    if(type==='meditate')return '敷蓮靜坐';
    if(type==='hearBodhi')return api.text.name;
    if(type==='palmLand'&&hit.place?.name)return '前往'+hit.place.name;
    if(type==='lotus'&&hit.site&&hit.site===lotusLight407.state.site)
      return lotusLight407.canReplay()?'再現蓮光':'觀蓮華光';
    return single[type]||(api.seated?'講席':'應念');
  }
  function tick(t){
    if(dialog.open||api.modals()||!roam.ready())return;
    if(t<next)return;
    next=t+.084;
    if(keys.size||joyId!==null)point=null;
    const hit=aim(),type=classify(hit),label=describe(type,hit);
    shownHit=hit;
    treeMirror405.offer(hit);
    lotusLight407.focus(hit?.type==='lotus'?hit.site:null);
    canvas.style.cursor=point&&hit?'pointer':'';
    const direct=!!single[type],looking=!!hit&&!point&&firstPerson()&&t-pointTime<2.2&&type!=='hearBodhi';
    if($('focus').hidden===looking)$('focus').hidden=!looking;
    if(sit().active||treeMirror405.viewing){
      const message=sit().active?sit().phase:document.getElementById('bearingName405').textContent;
      $('current').hidden=!message;
      if($('phase').textContent!==message)$('phase').textContent=message;
      if(sit().active)$('current').style.setProperty('--lotus520',sit().ringScale.toFixed(3));
    }else $('current').hidden=true;
    const key=bindings404.label('KeyE');
    const id=type+'-'+label+'-'+key+'-'+(api.clean?'hidden':'visible');
    if(prompt===id)return;
    lastTarget=type;prompt=id;
    $('action-name').textContent=label;
    button.dataset.direct=direct?'yes':'no';
    button.disabled=type==='leaving';
    button.setAttribute('aria-haspopup',direct?'false':'dialog');
    button.setAttribute('aria-label',direct?label:label+'・開啟互動選單');
    button.querySelector('kbd').textContent=key;
    button.setAttribute('aria-keyshortcuts',key==='空白鍵'?'Space':key);
    button.title='按 '+key+(direct?' '+label:' 開啟'+label+'選單');
    for(const span of root.querySelectorAll('[data-interact]'))span.textContent=key;
  }
  const choice=(id,name,icon,run,more=false)=>({id,name,icon,run,more});
  const nested=(id,name,icon,where=id)=>choice(id,name,icon,()=>push(where),true);
  const option=()=>choice('settings','設定','menu',api.options);
  const wishes=()=>nested('wishes','應念變現','spark');
  const swap=()=>choice('swap',(api.speaker==='wenshu'?'普賢':'文殊')+'講席','change',api.swap);
  const home=()=>choice('home','回到講席','place',api.home);
  const verse=()=>choice('read','選讀經文','book',api.read);
  const exit=()=>choice('exit','起身','leave',api.exit);
  const sitDown=()=>choice('sit','敷蓮靜坐','lotus',()=>api.wish('sit520'));
  function makePage(id){
    const {text,seated}=api;
    const title=text.name;
    const b=seated?exit():choice('enter','入席聽法','lotus',api.enter);
    if(id==='wishes'){
      // Include the original R442 effects and every later registration.
      return ['應念變現',wish442.items.map(w=>({...choice('wish-'+w.key,w.name,w.char,()=>api.wish(w.key)),tint:w.colour}))];
    }
    if(id==='views')return ['觀賞視角',[
      ['court','講席','place'],['whole','全身','whole'],['face','面容','face'],['mount',text.animal,'mount']
    ].map(([id,name,icon])=>({...choice('view-'+id,name,icon,()=>api.frame(id)),view:id}))];
    if(id==='teachers')return ['華嚴聞法',[
      choice('wenshu','文殊講席','book',()=>api.visitTeacher('wenshu')),
      choice('puxian','普賢講席','lotus',()=>api.visitTeacher('puxian'))
    ]];
    if(id==='tree')return ['寶樹',[
      choice('hearTree','聽樹音','tree',()=>api.perform(focus)),
      choice('seeTree','樹中觀國','eye',()=>{api.sound();treeMirror405.offer(focus);treeMirror405.engage();}),
      nested('all','更多互動','dots','root'),wishes()
    ]];
    if(id==='mirror')return ['樹中觀國',[
      choice('nextWorld','下一方','change',()=>treeMirror405.advance()),
      choice('lastWorld','上一方','replay',()=>treeMirror405.select((treeMirror405.state.direction+9)%10,simT)),
      choice('closeWorld','收起觀國','leave',()=>treeMirror405.close()),
      nested('all','更多互動','dots','root')
    ]];
    if(id==='meditate')return ['靜坐',[
      choice('stand','起身','leave',()=>sit().leave()),
      choice('chant',sit().chant?'靜默隨息':'隨息念佛','lotus',()=>sit().toggleChant()),
      grove.nearby?home():nested('teachers','華嚴聞法','book'),option()
    ]];
    if(id==='world'||(!grove.nearby&&!grove.locked)){
      const entries=[wishes(),nested('teachers','華嚴聞法','book'),sitDown(),
        choice('recite','念佛','bow',S6.recite),
        choice('sutra','此處經文','book',()=>placeEl.click()),
        choice('journey','遊境','place',api.journey),option()];
      if(!document.getElementById('btnPg').hidden)entries.splice(4,0,choice('puguan','普觀','eye',api.puguan));
      if(api.excursion)entries.splice(1,1,home());
      return ['應念',entries];
    }
    return [title,[b,choice('salute','合掌問訊','bow',api.salute),choice('offer','散花供養','flower',api.offer),
      nested('views','觀賞視角','eye'),verse(),swap(),wishes(),option()]];
  }
  function select(n){
    if(submitting||!dialog.open||!choices[n])return;
    const item=choices[n];
    if(item.more){item.run();return;}
    submitting=true;
    try{
      close();lastEvent=item.id;actions++;item.run();
    }finally{submitting=false;refresh();}
  }
  function render(id,remember=''){
    if(id==='wishes'&&page!==id)mind441.chime(3,.35);
    page=id;hover=null;
    const [name,entries]=makePage(id);choices=entries;
    dialog.dataset.page=id;$('wheel-title').textContent=name;
    const parent=history.length>0;
    back.setAttribute('aria-label',parent?'返回上一層':'收起選單');
    $('return').textContent=parent?'返回':'收起';
    back.querySelector('use').setAttribute('href',parent?'#h-back-icon':'#h-lotus');
    items.replaceChildren();
    entries.forEach((c,i)=>{
      const el=document.createElement('button');el.type='button';el.dataset.action=c.id;
      el.className=id==='wishes'?'h-wish':'h-leaf';
      if(!i&&id!=='views'&&id!=='wishes')el.classList.add('primary');
      el.style.setProperty('--angle',i*360/entries.length+'deg');
      el.style.setProperty('--delay',reduceMotion?'0ms':i*16+'ms');
      if(c.view){el.dataset.view=c.view;el.setAttribute('aria-pressed',String(c.view===grove.view));}
      if(c.id==='swap')el.dataset.teacher=api.speaker==='wenshu'?'puxian':'wenshu';
      if(c.more)el.setAttribute('aria-haspopup','true');
      el.setAttribute('aria-label',c.name);
      if(id==='wishes'){
        const chip=document.createElement('span');chip.textContent=c.icon;chip.setAttribute('aria-hidden','true');
        el.style.setProperty('--hue',c.tint||'#8fb8a9');el.append(chip,document.createTextNode(c.name));
      }else{
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
        const use=document.createElementNS(svg.namespaceURI,'use');use.setAttribute('href','#h-'+c.icon);
        svg.setAttribute('aria-hidden','true');svg.append(use);
        const label=document.createElement('b');label.textContent=c.name;el.append(svg,label);
      }
      el.addEventListener('click',()=>select(i));items.append(el);
    });
    $('playback').hidden=!api.seated||id==='wishes';
    wheel.dataset.count=String(entries.length);
    if(!dialog.open)dialog.showModal();
    const active=Array.from(items.children).find(e=>e.dataset.action===remember);
    (active||back).focus({preventScroll:true});
    items.scrollTop=0;
  }
  function push(id){history.push({page,selected:id});render(id);}
  function pop(){
    if(!history.length){close();return;}
    const p=history.pop();render(p.page,p.selected);
  }
  function close(){
    if(dialog.open)dialog.close();
    page='';history=[];hover=null;button.setAttribute('aria-expanded','false');
    button.blur();centre();roam.release();
  }
  function open(id,hit){
    focus=hit;history=[];button.setAttribute('aria-expanded','true');
    roam.release();centre();
    lotusLight407.focus(null);canvas.style.cursor='';
    if(api.clean)api.cleanOff();
    render(id);
  }
  function interact(hit,previous=null,forceMenu=false){
    if(!roam.ready()||dialog.open||api.modals())return false;
    tour404.leave();roam.wake();
    const type=classify(hit);
    lastTarget=type;
    if(type==='leaving')return false;
    if(!forceMenu&&single[type]){
      actions++;lastEvent=type;
      if(type==='hearLily')api.enter();
      else if(type==='hearGuest')api.salute();
      else if(type==='hearMount')api.frame('mount');
      else if(type==='cancelSeat')api.exit();
      else if(type==='palmLand')api.travel(hit.place);
      else return api.perform(hit,previous);
      refresh();return true;
    }
    const id=['tree','mirror','meditate'].includes(type)?type:'root';
    open(id,hit);return true;
  }
  function trigger(){
    if(dialog.open){pop();return;}
    presses++;
    if(card.classList.contains('full')&&card.classList.contains('show')){card.click();return;}
    if(api.clean){interact(null,null,true);return;}
    // Use the target actually advertised by the HUD during a small head
    // movement. A pointer move, new view, or key press invalidates it.
    interact(next>simT&&point?shownHit:aim());
  }
  function modalHover(e){
    if(e.pointerType==='touch')return;
    const item=e.target.closest?.('button,[href]');
    hover=item&&!item.disabled?item:null;
  }
  for(const container of [dialog,$('options'),$('reader'),$('destination'),document.getElementById('settings404')]){
    container.addEventListener('pointermove',modalHover);
    container.addEventListener('pointerleave',()=>{hover=null;});
    container.addEventListener('close',()=>{hover=null;refresh();});
  }
  button.addEventListener('click',()=>{button.blur();trigger();});
  back.addEventListener('click',pop);
  dialog.addEventListener('cancel',e=>{e.preventDefault();pop();});
  dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
  function modalKey(e,el){
    const code=e.code;
    // Ordinary tab / Enter access and range inputs are native controls.
    e.stopImmediatePropagation();
    if(isE(e)){
      e.preventDefault();if(e.repeat)return;
      const candidate=hover&&el.contains(hover)?hover:document.activeElement;
      if(el.contains(candidate)&&candidate.matches('button:not(:disabled)'))candidate.click();
      else if(el===dialog)pop();else el.close();
      return;
    }
    if(code==='Escape')return;
    if(e.target.matches?.('input[type=range]')&&code.startsWith('Arrow'))return;
    if(!movement.includes(code))return;
    // The same movement directions used for walking steer focus spatially.
    // Select the nearest control in that direction, including the player.
    e.preventDefault();hover=null;
    const dx=Number(code==='KeyD'||code==='ArrowRight')-Number(code==='KeyA'||code==='ArrowLeft');
    const dy=Number(code==='KeyS'||code==='ArrowDown')-Number(code==='KeyW'||code==='ArrowUp');
    const origin=document.activeElement?.getBoundingClientRect()||el.getBoundingClientRect();
    let best=null,score=Infinity;
    for(const node of el.querySelectorAll('button:enabled,input[type=range]:enabled')){
      if(node===document.activeElement||!node.getClientRects().length)continue;
      const rect=node.getBoundingClientRect();
      const x=rect.left+rect.width/2-origin.left-origin.width/2;
      const y=rect.top+rect.height/2-origin.top-origin.height/2;
      const along=dx*x+dy*y,across=Math.abs(dy*x-dx*y);
      if(along<=2||along+1.6*across>=score)continue;
      best=node;score=along+1.6*across;
    }
    best?.focus({preventScroll:false});
  }
  function key(e){
    if(!window.__pureLand||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
    const modal=dialog.open?dialog:api.modals();
    if(modal){
      // The game's binding editor and journey search keep native keyboard input.
      if(root.contains(modal))modalKey(e,modal);
      return;
    }
    if(S6.pg?.lock&&!S6.pg.birth&&isE(e)){
      e.stopImmediatePropagation();e.preventDefault();
      if(!e.repeat)document.getElementById('btnPg').click();
      return;
    }
    if(!roam.ready())return;
    const code=controls404.action(e.code);
    if(isE(e)){
      e.stopImmediatePropagation();e.preventDefault();
      if(!e.repeat)trigger();
      return;
    }
    if(movement.includes(code)||code==='ShiftLeft')centre();
    // Suppress locomotion only while the viewing rig owns the camera.
    if(grove.locked&&(movement.includes(code)||['ShiftLeft','Space','KeyF','KeyC','KeyQ'].includes(code))){
      e.stopImmediatePropagation();e.preventDefault();return;
    }
    if(e.code==='Enter'&&e.target===button)e.stopImmediatePropagation();
  }
  function sync(){
    refresh();
    $('playback').hidden=!api.seated||page==='wishes';
    if(dialog.open&&page==='root'&&api.state==='done')render(page);
  }
  function showWishes(on){
    if(on&&roam.ready()&&!api.modals()&&page!=='wishes'){
      if(dialog.open)push('wishes');else open('wishes',null);
    }else if(!on&&page==='wishes')close();
  }
  return {key,tick,interact,close,trigger,sync,centre,showWishes,world:()=>open('world',null),
    get target(){return lastTarget;},get wishing(){return page==='wishes';},get open(){return dialog.open;},
    inspect(){return {page,open:dialog.open,lastEvent,lastTarget,actions,presses,prompt:$('action-name').textContent,
      choices:dialog.open?choices.map(c=>c.id):[],wishCount:wish442.items.length,meditating:sit().active};}};
}
