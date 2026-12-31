// One press, one action. No timing threshold or jump-to-flight shortcut.
const controls404=(()=>{
  const fast=()=>keys.has('ShiftLeft')||keys.has('ShiftRight');
  const {label,action,move}=bindings404;
  const hint=()=>move()+' 移動　'+label('Space')+' 跳躍　'+label('KeyF')+' 起飛或落地　'+label('KeyE')+' 互動';
  const flight=()=> '飛行中　'+label('Space')+' 上升　'+label('KeyC')+' 下降　'+label('ShiftLeft')+' 加速　'+label('KeyF')+' 落地';
  addEventListener('keydown',e=>{
    if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented||!roam.ready())return;
    const code=action(e.code);
    if(!code)return;
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
    if(!e.repeat){
      if(code==='Space')jump();
      if(code==='KeyF')setFlying(!player.flying);
    }
    keys.add(code);
  });
  addEventListener('keyup',e=>keys.delete(action(e.code)));
  addEventListener('blur',()=>keys.clear());
  return {fast,hint,flight,action};
})();
function jump(){
  if(player.flying||!player.onGround||!roam.ready())return;
  // Clear a 1.38 m finial at walking speed from either bank. The deeper
  // water settings add only the lift lost to immersion below the path.
  player.vy=Math.sqrt(JUMP_V**2+2*GRAVITY*Math.min(1.16,Math.max(0,-player.feet)));
  player.onGround=false;
  audio.step518?.('jump',{x:player.x,y:player.feet,z:player.z});
}
function setFlying(on){
  const changed=player.flying!==on;
  document.body.classList.toggle('motion404',on);
  player.flying=on;player.vy=0;
  btnFly.setAttribute('aria-pressed',String(on));btnFly.textContent=on?'落地':'飛行';
  btnUp.textContent=on?'上升':'跳躍';btnDown.hidden=!on;
  if(changed&&started)audio.step518?.(on?'takeoff':'stone',{heavy:!on,x:player.x,y:player.feet,z:player.z});
  if(isTouch)tip(on?'按住「上升」或「下降」，點「落地」返回地面':'已切回步行',3000);
  else tip(on?controls404.flight():'已切回步行　'+bindings404.label('Space')+' 跳躍',3400);
}
