// A backgrounded phone can lose its WebGL context. Three restores the GL
// state. The world still owns its cached shadow, reflection and lens passes.
const context406=(()=>{
  const canvas=renderer.domElement;
  if(!document.defaultView||!canvas?.addEventListener)return {ready:()=>true};
  let lost=false,parked=false,refresh=false,notice;
  function show(){
    if(!notice){
      notice=document.createElement('dialog');
      notice.id='restore406';
      notice.setAttribute('aria-labelledby','restoreTitle406');
      notice.innerHTML='<article><h2 id="restoreTitle406">正在恢復畫面</h2>'+
        '<p>顯示資源暫時中斷。恢復後會回到原來的位置。</p>'+
        '<p>若等候過久，可重新進入省電模式。</p>'+
        '<button type="button">以省電模式重新載入</button></article>';
      notice.addEventListener('cancel',e=>e.preventDefault());
      notice.querySelector('button').addEventListener('click',()=>{
        const u=new URL(location.href);
        u.searchParams.delete('quality');u.searchParams.delete('rt');
        u.searchParams.set('lite','1');
        if(u.href===location.href)location.reload();
        else location.assign(u.href);
      });
      document.body.appendChild(notice);
    }
    if(!notice.open)notice.showModal();
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();lost=true;
    // A render target can outlive the device. Forget the old handles
    // before any later resize tries to delete them in the new context.
    renderer.properties.dispose();
    window.__pureLand?.roam.release();
    show();
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    lost=false;refresh=true;
    // Reuse an outstanding frame if the tab was hidden. Never start a
    // second animation loop or rebuild the world when it returns.
    if(parked){parked=false;requestAnimationFrame(tick);}
  });
  function ready(){
    if(lost){parked=true;return false;}
    if(refresh){
      refresh=false;
      daylight403.invalidate();
      screen404.rebuild();
      roam.release();
      clock.getDelta();
      notice?.close();
    }
    return true;
  }
  return {ready};
})();
