// The document is self-contained. We report completed construction stages,
// weighted by cold-start work, rather than network bytes or an elapsed timer.
const arrival404=(()=>{
  if(!document.defaultView)return {stage(){},finish(){}};
  const el=id=>document.getElementById(id);
  const veil=el('arrival404'),progress=el('loading404'),line=progress.firstElementChild;
  const label=el('loadingStep404'),number=el('loadingNumber404');
  // Offer a smaller cold start even when a browser did not expose its
  // memory budget. Preserve a direct destination and leave preferences alone.
  const lighter=el('lighter406'),target=new URL(location.href);
  let slowTimer;
  if(target.searchParams.get('lite')!=='1'){
    target.searchParams.delete('quality');target.searchParams.delete('rt');
    target.searchParams.set('lite','1');lighter.href=target.href;
    slowTimer=setTimeout(()=>{lighter.hidden=false;},10000);
  }
  const locked=Array.from(document.querySelectorAll('body > :not(script):not(#arrival404):not(#fail)')).filter(o=>!o.inert);
  for(const o of locked)o.inert=true;
  const block=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&e.code!=='F5')e.stopImmediatePropagation();};
  window.addEventListener('keydown',block,true);
  function write(value,text){
    const percent=value+'%';
    label.textContent=text;number.textContent=percent;line.style.width=percent;
    progress.setAttribute('aria-valuenow',value);
    progress.setAttribute('aria-valuetext',text+'，'+percent);
  }
  // A promise microtask alone cannot draw progress between two CPU-heavy
  // builders. Yield one paint, including when a tab hides mid-load.
  function stage(value,text){
    write(value,text);
    if(document.hidden)return;
    return new Promise(resolve=>{
      function resume(){
        document.removeEventListener('visibilitychange',resume);
        resolve();
      }
      document.addEventListener('visibilitychange',resume,{once:true});
      requestAnimationFrame(()=>setTimeout(resume,0));
    });
  }
  function finish(){
    clearTimeout(slowTimer);lighter.hidden=true;
    window.removeEventListener('keydown',block,true);
    for(const o of locked)o.inert=false;
    write(100,'載入完成');
    veil.classList.add('arrived404');
    veil.setAttribute('aria-hidden','true');
    const close=()=>{veil.hidden=true;};
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)close();
    else{
      veil.addEventListener('transitionend',e=>{if(e.target===veil)close();});
      setTimeout(close,600);
    }
  }
  return {stage,finish};
})();
