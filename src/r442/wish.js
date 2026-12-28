// R442. 隨意所欲，應念即至 (T0360, 272a09). One quiet ring of petals holds every
// transformation the visitor can call. Each petal is a single character. The scripture
// is shown once, the first time, and stays available on the place name.
const wish442=(()=>{
  const items=[],stops=[],seen=new Set();
  const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
  const style=make('style');
  style.textContent=`
    #mindBtn442{position:fixed;z-index:5;left:2vw;bottom:max(20px,calc(env(safe-area-inset-bottom,0px) + 14px));height:44px;padding:0 1.05em;border-radius:22px;
      display:flex;align-items:center;gap:.6em;font:16px var(--font-sutra);letter-spacing:.18em;color:#ffe7b0;cursor:pointer;
      background:linear-gradient(125deg,#1c5a52d9,#123a47d9);border:1px solid #f4d68f8c;box-shadow:0 4px 22px #0a2f3440;backdrop-filter:blur(12px);
      transition:background .24s,color .24s,opacity .32s ease-out}
    body.immerse517 #mindBtn442{opacity:0!important;pointer-events:none!important;transition:opacity 1.15s ease}
    #mindBtn442:hover{background:linear-gradient(125deg,#26736a,#19505f)}
    #mindBtn442 kbd{letter-spacing:0}
    #mind442{position:fixed;inset:0;z-index:7;display:grid;place-items:center;pointer-events:none}
    #mind442[hidden]{display:none}
    #mind442 .ring{position:relative;width:0;height:0;margin-top:7vh}
    #mind442 button{position:absolute;pointer-events:auto;cursor:pointer;left:0;top:0;width:var(--d);height:var(--d);margin:calc(var(--d)*-.5);padding:0;
      border-radius:62% 62% 50% 50%/76% 76% 38% 38%;border:1px solid #fff1c9b8;color:#fffaf0;display:grid;align-content:center;justify-items:center;
      background:radial-gradient(circle at 50% 24%,#ffffff8a,transparent 58%),linear-gradient(170deg,color-mix(in srgb,var(--c) 58%,#fff 0%),color-mix(in srgb,var(--c) 82%,#0b3a55));
      box-shadow:inset 0 0 18px #ffffff52,0 6px 26px color-mix(in srgb,var(--c) 40%,transparent);opacity:.94;
      transform:rotate(var(--a)) translateY(calc(var(--r)*-1)) rotate(calc(var(--a)*-1));animation:bloom442 .52s cubic-bezier(.2,.85,.3,1.12) both;animation-delay:var(--w)}
    #mind442 b{font:600 27px/1.1 var(--font-sutra);text-shadow:0 1px 7px #0b2b3c94}
    #mind442 small{font:12.5px/1.25 var(--font-sutra);letter-spacing:.06em;text-shadow:0 1px 5px #0b2b3cb8}
    #mind442 button:is(:hover,:focus-visible){filter:brightness(1.17) saturate(1.1);outline:none;border-color:#fffbe6}
    #mind442 .shut{--d:52px!important;border-radius:50%;transform:none;animation:none;font:19px var(--font-ui);background:#12414ad1}
    @keyframes bloom442{from{opacity:0;transform:rotate(var(--a)) translateY(calc(var(--r)*-.2)) rotate(calc(var(--a)*-1)) scale(.35)}}
    .welcome404 :is(#mindBtn442,#mind442),.silent404 :is(#mindBtn442,#mind442),.dedication404 :is(#mindBtn442,#mind442),
    body:has(#settings404[open]) :is(#mindBtn442,#mind442),body:has(#journey[open]) :is(#mindBtn442,#mind442){display:none!important}
    body.touch #mindBtn442{left:calc(17px + env(safe-area-inset-left,0px));bottom:calc(152px + env(safe-area-inset-bottom,0px));font-size:13px;height:36px;padding:0 .82em;background:linear-gradient(125deg,#184f48b8,#103440b8)}
    body.touch #mindBtn442 kbd{display:none}
    @media(max-width:560px),(max-height:480px){#mind442 b{font-size:21px}#mind442 small{font-size:11px}}
    @media(prefers-reduced-motion:reduce){#mind442 button{animation:none}}`;
  document.head?.appendChild?.(style);
  const button=make('button');button.id='mindBtn442';button.type='button';button.setAttribute('aria-haspopup','true');
  button.append(make('span','','應念'));{const k=make('kbd','','X');button.append(k);}
  const layer=make('div');layer.id='mind442';layer.hidden=true;layer.setAttribute('role','menu');layer.setAttribute('aria-label','應念變現');
  const ring=make('div','ring');layer.append(ring);document.body.append(button,layer);
  let open=false,relock=false,built=0;
  function build(){
    const n=items.length,key=n*1e8+innerWidth*1e4+innerHeight;if(built===key)return;built=key;ring.replaceChildren?.();
    // As many answers as there are, the wreath stays inside the window.
    const small=Math.min(innerWidth,innerHeight)<560,fit=Math.min(innerWidth/2,innerHeight*.43)-8,d=Math.max(44,Math.min(small?62:86,fit/(n*.178+.5))),r=Math.max(small?96:132,n*d*.178);
    layer.style.setProperty('--d',d+'px');layer.style.setProperty('--r',r+'px');
    const shut=make('button','shut','×');shut.type='button';shut.setAttribute('aria-label','收起');shut.addEventListener('click',()=>show(false));ring.append(shut);
    items.forEach((w,i)=>{
      const b=make('button');b.type='button';b.setAttribute('role','menuitem');b.title=w.name;
      b.style.setProperty('--a',i/n*360+'deg');b.style.setProperty('--c',w.colour);b.style.setProperty('--w',i*28+'ms');
      b.append(make('b','',w.char),make('small','',w.name));
      b.addEventListener('click',e=>{e.stopPropagation();show(false);call(w.key);if(relock)roam.enterFromJourney(e);});ring.append(b);
    });
  }
  function show(on){
    if(on===open)return;if(on&&!roam.ready())return;
    if(on){build();relock=document.pointerLockElement===canvas;const had=relock;roam.release();relock=had;}
    open=on;layer.hidden=!on;button.setAttribute('aria-expanded',String(on));if(on)mind441.chime(3,.35);
  }
  button.addEventListener('click',()=>{button.blur();show(!open);});
  function verse(w){
    const first=!seen.has(w.key);seen.add(w.key);
    if(w.text)S6.override={sel:[w.text,w.name],until:simT+(first?8:.6)};
  }
  function call(key){
    const w=items.find(x=>x.key===key);if(!w||!started)return false;
    if(!whole(w)&&warm497.live){pending=w;return true;}
    return fire(w);
  }
  // R509. The great ones are only made once they may be wished for: while the ring of petals is open, or on the
  // way to where they appear. A piece to a picture, and seen only when the last piece has reached the card.
  let pending=null;
  const whole=w=>!w.make||w.stands;
  function forge(w){
    if(!w.made){for(let n=pending?2:1;n-->0&&!w.made;)w.made=w.make()!==false;return;}
    w.job??=warm497.ask(w.parts?.()??[w.root]);w.waited=(w.waited||0)+1;
    w.stands=w.job.left<=0||w.waited>240;
  }
  function prepare(){
    if(typeof warm497==='undefined'||!warm497.live)return;
    const w=pending||(open||arrived)&&(items.find(w=>arrived&&w.key===arrived.d.mind&&!whole(w))||items.find(w=>!whole(w)));
    if(w&&!whole(w))forge(w);
    if(pending&&whole(pending)){const w=pending;pending=null;fire(w);}
  }
  function fire(w){
    if(w.call(simT)===false)return false;
    if(isTouch&&typeof navigator!=='undefined'&&typeof navigator.vibrate==='function')try{navigator.vibrate([12,28,16]);}catch{}
    verse(w);return true;
  }
  addEventListener('keydown',e=>{
    if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||!roam.ready())return;
    if(e.code==='KeyX'){show(!open);return;}
    if(open){
      const d=/^Digit([1-9])$/.exec(e.code);
      if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();show(false);}
      else if(d&&items[d[1]-1]){e.stopImmediatePropagation();const w=items[d[1]-1];show(false);call(w.key);}
      return;
    }
    const w=items.find(x=>x.code===e.code);if(w)call(w.key);
  },true);
  // One hint, once, after the visitor has had time to look around.
  let hint=null,arrived=null,guide=null;
  function update(t){
    if(open&&!roam.ready())show(false);
    prepare();
    if(roam.ready()&&!roam.review.stop){hint??=t+26;if(hint!==true&&t>hint){hint=true;let told=false;try{told=localStorage.getItem('pureland.mind.v1');localStorage.setItem('pureland.mind.v1','1');}catch{}
      if(!told)tip(isTouch?'點「應念」，隨心變現':'按 X 應念，心中所願即現眼前',isTouch?3400:6200);}}
    // On a guided stop the eye follows what was called, until the visitor moves it.
    if(guide){
      const {d,at,yaw,pitch}=guide,[to,a,b,turn=0]=d.rise,k=mind441.smooth(t,at+a,at+b);
      if(!roam.ready()||keys.size||Math.abs(player.pitch-guide.p)>.004||Math.abs(player.yaw-guide.y)>.004||t>at+b+.1)guide=null;
      else{guide.p=player.pitch=pitch+(to-pitch)*k;guide.y=player.yaw=yaw+turn*k;}
    }
    if(arrived&&t>arrived.at){const d=arrived.d;arrived=null;if(call(d.mind)&&d.rise)guide={d,at:t,yaw:player.yaw,pitch:player.pitch,p:player.pitch,y:player.yaw};}
  }
  return {items,stops,call,verse,update,show,get open(){return open;},
    add(w){items.push(w);if(w.stop)stops.push({...w.stop,mind:w.key,sel:w.text});return w;},
    stop(d){stops.push(d);},
    arrive(d){guide=null;arrived=d?.mind&&items.some(w=>w.key===d.mind)?{d,at:simT+(reduceMotion?.1:1.5)}:null;}};
})();
mind441.add(wish442);
