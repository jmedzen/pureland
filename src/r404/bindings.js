// Save physical keys locally. The rest of the simulation reads stable logical
// codes, so a saved binding also works with a different input language.
const bindings404=(()=>{
  const el=id=>document.getElementById(id);
  const labels={KeyW:'向前',KeyS:'後退',KeyA:'往左',KeyD:'往右',Space:'跳躍／上升',KeyF:'起飛／落地',
    ShiftLeft:'加速',KeyC:'下降',KeyE:'互動',KeyQ:'近看'};
  const slots=Object.keys(labels),name='pureland.bindings.v1';
  const fixed=new Set(['KeyG','KeyL','KeyH','KeyM','KeyV','KeyP','KeyT','KeyN']);
  const normalize=k=>k==='ShiftRight'?'ShiftLeft':k;
  const valid=k=>typeof k==='string'&&!fixed.has(k)&&/^(Key[A-Z]|Digit[1-9]|Space|ShiftLeft)$/.test(k);
  const pretty=k=>k==='Space'?'空白鍵':k==='ShiftLeft'?'Shift':k.replace(/^(Key|Digit)/,'');
  let values=slots.slice(),target=-1,reverse=new Map();
  const help=el('keyStatus404'),prefs=el('settings404'),section=el('bind404'),buttons=[];
  try{
    const saved=JSON.parse(localStorage.getItem(name));
    if(Array.isArray(saved)&&saved.length===slots.length&&saved.every(valid)&&new Set(saved).size===slots.length)values=saved;
  }catch{}
  function save(){
    try{localStorage.setItem(name,JSON.stringify(values));return true;}catch{return false;}
  }
  function action(code){
    code=normalize(code);
    return reverse.get(code)??(slots.includes(code)?null:code);
  }
  const label=key=>pretty(values[slots.indexOf(key)]);
  const move=()=>['KeyW','KeyA','KeyS','KeyD'].map(label).join(' ');
  const prompt='點選要修改的動作，再按新鍵。相同按鍵會互換。';
  function refresh(msg=prompt){
    reverse=new Map(values.map((code,i)=>[code,slots[i]]));
    buttons.forEach(({button,cap},i)=>{
      button.setAttribute('aria-pressed',String(i===target));
      cap.textContent=i===target?'待按鍵':pretty(values[i]);
    });
    el('moveKeys404').textContent=move()+'　／　'+label('ShiftLeft');
    el('flightKeys404').textContent=label('Space')+'　／　'+label('KeyF');
    el('liftKeys404').textContent='飛行時 '+label('Space')+'　／　'+label('KeyC');
    el('interactKey404').textContent='點一下　／　'+label('KeyE');
    el('actionKey404').textContent=label('KeyE');
    el('closeKey404').textContent='滾輪　／　長按 '+label('KeyQ');
    help.textContent=msg;
  }
  for(const [i,key] of slots.entries()){
    const button=document.createElement('button'),cap=document.createElement('kbd'),text=document.createElement('span');
    text.textContent=labels[key];button.type='button';button.id='bind404'+key;
    button.append(text,cap);el('keyGrid404').appendChild(button);
    buttons.push({button,cap});
    button.addEventListener('click',()=>{
      target=target===i?-1:i;
      refresh(target<0?prompt:'為「'+labels[key]+'」按新鍵，按 Esc 取消。');
    });
  }
  const cancel=()=>{target=-1;refresh();};
  el('resetKeys404').addEventListener('click',()=>{
    target=-1;values=slots.slice();
    refresh(save()?'已還原預設按鍵。':'此分頁已還原預設按鍵。');
  });
  prefs.addEventListener('close',cancel);
  section.addEventListener('toggle',()=>{if(!section.open)cancel();});
  addEventListener('keydown',e=>{
    if(!prefs.open||target<0||e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.code==='Tab'){cancel();return;}
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat||e.isComposing)return;
    if(e.code==='Escape'){cancel();return;}
    const key=normalize(e.code);
    if(!valid(key)){
      help.textContent=fixed.has(key)?pretty(key)+' 已有固定用途，請換一個鍵。':'請按字母、數字 1 至 9、空白鍵或 Shift。';
      return;
    }
    const old=values.indexOf(key),now=target;
    if(old!==-1)values[old]=values[now];
    values[now]=key;target=-1;
    const note=old!==-1&&old!==now?'，與「'+labels[slots[old]]+'」互換':'';
    refresh('「'+labels[slots[now]]+'」已設為 '+pretty(key)+note+(save()?'。':'。設定只限此分頁。'));
  },true);
  refresh();
  return {action,label,move,cancel};
})();
