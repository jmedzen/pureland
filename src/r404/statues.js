// Exact boundary of the original sculptural set. The ground illumination
// and the 36 lights on the large flowers share one draw with the figures.
// Retain their indices when replacing the figures, without changing the
// original light order, random phases or draw count.
const statueSource404={fixed:[]};
const statues404=(()=>{
  // The key changed with the default. A choice made among the older sets
  // must not hide the new default, and is asked for once more.
  const key='pureland.triad.v2',catalogue=new Map();
  // Visitors begin with the preset. The built-in golden set needs no file
  // and remains the one to fall back on.
  const first='golden',preset='painted',slots=['buddha','guanyin','shizhi'];
  let original,current,anchors,fixed,refresh=()=>{};
  function register(id,title,preview,make,load=null){
    if(!/^[a-z][a-z0-9-]*$/.test(id)||catalogue.has(id)||!title||typeof make!=='function')
      throw Error('佛像模板資料不完整或代號重複');
    catalogue.set(id,{id,title,preview,make,load});refresh();
  }
  function wanted(){
    let saved;
    try{saved=localStorage.getItem(key);}catch{}
    return ['golden','jade','painted'].includes(saved)?saved:preset;
  }
  // Decode a set that comes as files before it is selected. Returns null
  // when there is nothing to wait for.
  const prepare=id=>catalogue.get(id)?.load?.()??null;
  function init(preview,repaint){
    const {fixed:ids}=statueSource404;
    fixed=new THREE.Uint16BufferAttribute(ids,1);
    anchors=Object.freeze(slots.map(key=>{
      const {x,y,z,H}=holy.find(f=>f.key===key);
      return Object.freeze({key,x,y,z,H});
    }));
    const figures=holy.map(({key,grp,body,halo})=>({key,grp,body,halo,face:undefined}));
    original=current={id:first,figures,animate:updateStage5};
    register(painted408.id,painted408.title,'data:image/webp;base64,'+paintedPreview408,(T,p)=>painted408.make(T,p,original),painted408.load);
    register(first,'金身三聖',preview,()=>original);
    register('jade','白玉三聖','data:image/webp;base64,'+jadePreview405,(T,p)=>jadeTriad405(T,p,original));
    refresh=repaint;
    const id=wanted();
    if(id===first)refresh();
    else try{select(id,false);}catch(e){console.warn('造像無法載入，改用金身三聖',e);refresh();}
  }
  // Each author supplies three independent pairs in unit-height local
  // coordinates. The plinth, lotus and canopy are never passed to a maker.
  function assemble(item){
    if(item.id===first)return original;
    const model=item.make(THREE,anchors),used=new Set();
    for(const fn of [model.animate,model.dispose]){
      if(fn!=null&&typeof fn!=='function')throw Error('造像更新或清理函式無效');
    }
    const figures=anchors.map(({key,x,y,z,H})=>{
      const {body,halo,face}=model[key]||{};
      for(const o of [body,halo]){
        if(!o?.isObject3D||o.parent||used.has(o))throw Error('請為三尊分別提供獨立的身像與背光');
        used.add(o);
      }
      const grp=new THREE.Group();
      grp.name=item.title+' · '+key;
      grp.position.set(x,y,z);grp.scale.setScalar(H);
      // Where the head is, for petals and lenses that must keep it clear.
      return {key,grp,body,halo,face};
    });
    // Do not alter any live parent until all six objects have passed.
    for(const {grp,body,halo} of figures)grp.add(body,halo);
    return {id:item.id,figures,animate:model.animate,dispose:model.dispose};
  }
  function select(id,save=true){
    if(!catalogue.has(id))throw Error('找不到佛像模板');
    if(current.id!==id){
      const next=assemble(catalogue.get(id)),old=current;
      for(const fig of old.figures){
        if(old===original)fig.grp.visible=false;
        else scene.remove(fig.grp);
      }
      for(const f of next.figures){
        if(next===original)f.grp.visible=true;
        else scene.add(f.grp);
        Object.assign(holy.find(h=>h.key===f.key),f);
      }
      statueSource404.minis.visible=next===original;
      statueSource404.points.geometry.setIndex(next===original?null:fixed);
      current=next;
      MIRROR.invalidate();RT.reset=true;
      // The replacement is already on screen. A third-party cleanup
      // must not interrupt rendering or leave the picker on the old set.
      try{old.dispose?.();}catch{console.warn('無法釋放舊造像資源');}
    }
    let stored=true;
    if(save)try{localStorage.setItem(key,id);}catch{stored=false;}
    refresh();return stored;
  }
  function update(t){
    if(current===original)return updateStage5(t);
    try{current.animate?.(t);}
    catch{
      select(first);
      document.getElementById('statueNote404').textContent='造像動態無法播放，已回復金身三聖。';
    }
  }
  return {init,register,prepare,wanted,select,update,get selected(){return current.id;},get golden(){return original.figures;},
    get choices(){return Array.from(catalogue.values(),({id,title,preview})=>({id,title,preview}));}};
})();
