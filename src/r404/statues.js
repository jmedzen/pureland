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
  // The ring of emanations round one nimbus, in that nimbus's own space.
  // Another set can hang the same ring on a nimbus of another size.
  function emanations({key}){
    const {x,y,z,H}=anchors.find(a=>a.key===key),src=statueSource404.minis;
    const local=new THREE.Matrix4().makeScale(1/H,1/H,1/H).setPosition(-x/H,-y/H,-z/H+.2);
    const fitted=[],m=new THREE.Matrix4();
    for(let i=0;i<src.count;i++){
      src.getMatrixAt(i,m);m.premultiply(local);
      if(Math.abs(m.elements[12])<.55)fitted.push(m.clone());
    }
    return emanation408.ring(fitted,src.renderOrder);
  }
  // Lights on the crown, brow, garland and emanations of the built-in set.
  function jewels({key}){
    const slot=slots.indexOf(key),{x,y,z,H}=anchors[slot],{points}=statueSource404,a=points.geometry.attributes;
    const first=slot?fixedAt(slot-1)+1:0,last=fixedAt(slot),ids=[];
    for(let i=first;i<last;i++)ids.push(i);
    for(let i=statueSource404.fixed.at(-1)+1;i<a.position.count;i++)
      if(Math.abs(a.position.getX(i)-x)<.55*H)ids.push(i);
    const g=new THREE.BufferGeometry();
    for(const [k,s] of Object.entries(a)){
      const data=new Float32Array(ids.length*s.itemSize);
      ids.forEach((id,n)=>{for(let c=0;c<s.itemSize;c++)data[n*s.itemSize+c]=s.array[id*s.itemSize+c];});
      if(k==='position')for(let n=0;n<ids.length;n++){
        data[3*n]=(data[3*n]-x)/H;data[3*n+1]=(data[3*n+1]-y)/H;data[3*n+2]=(data[3*n+2]-z)/H;
      }
      if(k==='aSw')for(let n=0;n<data.length;n++)data[n]/=H;
      g.setAttribute(k,new THREE.BufferAttribute(data,s.itemSize));
    }
    const o=new THREE.Points(g,points.material);
    o.renderOrder=points.renderOrder;o.frustumCulled=points.frustumCulled;
    return o;
  }
  const fixedAt=i=>statueSource404.fixed[i];
  function init(preview,repaint){
    const {fixed:ids}=statueSource404;
    fixed=new THREE.Uint16BufferAttribute(ids,1);
    anchors=Object.freeze(slots.map(key=>{
      const {x,y,z,H}=holy.find(f=>f.key===key);
      return Object.freeze({key,x,y,z,H});
    }));
    // The built-in set shares one mesh of emanations and one of lights for
    // all three. Give each figure its own, so that it can turn on its seat.
    statueSource404.minis.visible=false;
    statueSource404.points.geometry.setIndex(fixed);
    for(const h of holy){
      h.halo.add(emanations(h));
      h.grp.add(jewels(h));
    }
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
  function ensureGolden(){
    if(!original||typeof HOLY_KIT==='undefined'||!HOLY_KIT?.figureGeo)return;
    for(const fig of original.figures){
      const oldGeo=fig.body.geometry;
      if(!oldGeo?.userData?.deferredGolden)continue;
      const nextGeo=buffers406.pack(HOLY_KIT.figureGeo(fig.key,true));
      fig.body.geometry=nextGeo;
      const pre=fig.grp.children.find(o=>o!==fig.body&&o.geometry===oldGeo&&o.material?.colorWrite===false);
      if(pre)pre.geometry=nextGeo;
      oldGeo.dispose();
      if(typeof distant406!=='undefined')distant406.bindGolden?.(fig.key,nextGeo);
    }
  }
  function releaseGolden(){
    if(!LOW||!document.defaultView||!original||typeof HOLY_KIT==='undefined'||!HOLY_KIT?.blankGolden||current?.id!==painted408.id)return;
    for(const fig of original.figures){
      const oldGeo=fig.body.geometry;
      if(!oldGeo||oldGeo.userData?.deferredGolden)continue;
      if(typeof distant406!=='undefined')distant406.unbindGolden?.(fig.key);
      const blank=HOLY_KIT.blankGolden();
      fig.body.geometry=blank;
      const pre=fig.grp.children.find(o=>o!==fig.body&&o.geometry===oldGeo&&o.material?.colorWrite===false);
      if(pre)pre.geometry=blank;
      oldGeo.dispose();
    }
    if(typeof lotusLight407!=='undefined')lotusLight407.syncGolden?.();
  }
  // Each author supplies three independent pairs in unit-height local
  // coordinates. The plinth, lotus and canopy are never passed to a maker.
  function assemble(item){
    if(item.id!==painted408.id)ensureGolden();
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
      current=next;facing408.apply();
      MIRROR.invalidate();RT.reset=true;
      // The replacement is already on screen. A third-party cleanup
      // must not interrupt rendering or leave the picker on the old set.
      try{old.dispose?.();}catch{console.warn('無法釋放舊造像資源');}
      if(current.id===painted408.id)releaseGolden();
    }
    let stored=true;
    if(save)try{localStorage.setItem(key,id);}catch{stored=false;}
    refresh();return stored;
  }
  function update(t){
    facing408.update(t);
    if(current===original)return updateStage5(t);
    try{current.animate?.(t);}
    catch{
      select(first);
      document.getElementById('statueNote404').textContent='造像動態無法播放，已回復金身三聖。';
    }
  }
  return {init,emanations,register,prepare,wanted,select,update,ensureGolden,get selected(){return current.id;},get golden(){return original.figures;},
    get choices(){return Array.from(catalogue.values(),({id,title,preview})=>({id,title,preview}));}};
})();
