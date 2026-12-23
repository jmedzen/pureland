// Change the three figures together. Travelling to the sanctuary is a
// separate action, so choosing a set never changes the visitor's view.
if(statues404.wanted()===painted408.id)await painted408.load().catch(e=>console.warn('彩塑三聖無法載入',e));
(()=>{
  const el=k=>document.getElementById(k+'404'),choices=el('statueList'),notice=el('statueNote');
  const cards=new Map();
  function paint(){
    for(const {id,title,preview} of statues404.choices){
      if(!cards.has(id)){
        const card=document.createElement('label'),pick=document.createElement('input');
        const image=document.createElement('img'),caption=document.createElement('span'),state=document.createElement('small');
        card.className='statueCard404';
        pick.type='radio';pick.name='triad404';pick.value=id;
        pick.setAttribute('aria-label',title);
        image.alt='';image.src=preview;image.decoding='async';
        caption.textContent=title;caption.appendChild(state);
        pick.addEventListener('change',async()=>{
          if(!pick.checked)return;
          try{
            const wait=statues404.prepare(id);
            if(wait){
              notice.textContent='正在載入「'+title+'」';await wait;
              if(!pick.checked)return;
            }
            notice.textContent=statues404.select(id)?'已選用「'+title+'」':'本次遊玩已套用。瀏覽器未允許儲存。';
          }catch{
            paint();notice.textContent='這組造像無法載入，已保留原有造像。';
          }
        });
        card.append(pick,image,caption);choices.appendChild(card);
        cards.set(id,{pick,state});
      }
      const {pick,state}=cards.get(id);
      pick.checked=id===statues404.selected;
      state.textContent=pick.checked?'使用中':'選用';
    }
  }
  statues404.init('data:image/webp;base64,'+triadPreview404,paint);
  el('seeTriad').addEventListener('click',()=>{
    el('settings').close();
    if(!started)enterWorld();
    visits402.travel(roam.stops.find(p=>p.key==='thrones'));
  });
})();
