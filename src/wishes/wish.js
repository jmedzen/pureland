// R442. 隨意所欲，應念即至 (T0360, 272a09). R523 lists these same
// registered transformations on the shared interaction menu.
const wish442=(()=>{
  const items=[],stops=[],seen=new Set();
  function show(on){hearing523?.showWishes(on);}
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
    const w=pending||(hearing523?.wishing||arrived)&&(items.find(w=>arrived&&w.key===arrived.d.mind&&!whole(w))||items.find(w=>!whole(w)));
    if(w&&!whole(w))forge(w);
    if(pending&&whole(pending)){const w=pending;pending=null;fire(w);}
  }
  function fire(w){
    const stamp=tipTimer,ok=w.call(simT)!==false;
    hearing523?.wishResult(w,ok,stamp!==tipTimer?tipEl.textContent:'');
    if(!ok)return false;
    if(isTouch&&typeof navigator!=='undefined'&&typeof navigator.vibrate==='function')try{navigator.vibrate([12,28,16]);}catch{}
    verse(w);return true;
  }
  // One hint, once, after the visitor has had time to look around.
  let hint=null,arrived=null,guide=null;
  function update(t){
    if(hearing523?.wishing&&!roam.ready())show(false);
    prepare();
    if(roam.ready()&&!roam.review.stop&&!hearing523?.focused){hint??=t+26;if(hint!==true&&t>hint){hint=true;let told=false;try{told=localStorage.getItem('pureland.mind.v1');localStorage.setItem('pureland.mind.v1','1');}catch{}
      if(!told)tip(isTouch?'望向空處，點「應念」隨心變現':'望向空處按 '+bindings404.label('KeyE')+'，選擇「應念變現」',isTouch?3400:6200);}}
    // On a guided stop the eye follows what was called, until the visitor moves it.
    if(guide){
      const {d,at,yaw,pitch}=guide,[to,a,b,turn=0]=d.rise,k=mind441.smooth(t,at+a,at+b);
      if(!roam.ready()||keys.size||Math.abs(player.pitch-guide.p)>.004||Math.abs(player.yaw-guide.y)>.004||t>at+b+.1)guide=null;
      else{guide.p=player.pitch=pitch+(to-pitch)*k;guide.y=player.yaw=yaw+turn*k;}
    }
    if(arrived&&t>arrived.at){const d=arrived.d;arrived=null;if(call(d.mind)&&d.rise)guide={d,at:t,yaw:player.yaw,pitch:player.pitch,p:player.pitch,y:player.yaw};}
  }
  return {items,stops,call,verse,update,show,get open(){return !!hearing523?.wishing;},
    add(w){items.push(w);if(w.stop)stops.push({...w.stop,mind:w.key,sel:w.text});return w;},
    stop(d){stops.push(d);},
    arrive(d){guide=null;arrived=d?.mind&&items.some(w=>w.key===d.mind)?{d,at:simT+(reduceMotion?.1:1.5)}:null;}};
})();
mind441.add(wish442);
