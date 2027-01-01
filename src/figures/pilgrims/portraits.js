// A short-lived worker for the closest pilgrim. Only geometric
// data crosses threads. Materials, baked light and scene objects stay local.
const portraits404=(()=>{
  // This function runs in a separate global scope with the same builders and
  // the same offline copy of Three. Transfer ownership of each typed array.
  function sculpt(builders){
    self.onmessage=({data:key})=>{
      const lod=+key.slice(-1),build=builders[key.slice(0,-1)];
      const g=build(PurelandDeps.THREE,lod),buffers=new Set(),attributes={};
      function pack(a){
        const {array,itemSize,normalized,name,usage,gpuType,version}=a;
        buffers.add(array.buffer);
        return {array,itemSize,normalized,name,usage,gpuType,version};
      }
      for(const [k,a] of Object.entries(g.attributes))attributes[k]=pack(a);
      const index=pack(g.index),{boundingBox,boundingSphere,groups,drawRange,userData}=g;
      self.postMessage({key,attributes,index,boundingBox,boundingSphere,groups,drawRange,userData},[...buffers]);
    };
  }
  function script(){
    const text=document.querySelector('script')?.text;
    // Walk forwards once, skipping the large embedded lighting payloads.
    let cursor=0;
    function section(start,end){
      const a=text.indexOf(start,cursor),b=text.indexOf(end,a);
      if(a<0||b<a)throw Error('Missing inline module '+start);
      cursor=b;
      return text.slice(a,b);
    }
    const code=['"use strict";\n',section('/*! three.js','const {THREE,EffectComposer')];
    const family=['pilgrim'];
    const modules=[
      'rendering/materials/forms','world/trees/arbor',
      'figures/celestials/devakit','figures/celestials/devaface',
      'figures/celestials/devavestments','figures/celestials/devahands',
      'figures/pilgrims/skyface','figures/pilgrims/skyrobe','figures/pilgrims/skyseat','figures/pilgrims/skymodel'
    ];
    for(const name of modules){
      const marker=tag=>'\n// '+tag+' src/'+name+'.js\n';
      code.push(section(marker('BEGIN'),marker('END')),'\n');
    }
    code.push(';(',sculpt.toString(),')({',family.map(k=>k+':'+k+'Model404').join(','),'});');
    return new Blob(code,{type:'text/javascript'});
  }
  function unpack(d){
    const g=new THREE.BufferGeometry();
    function read(a){
      const {array,itemSize,normalized,name,usage,gpuType,version}=a;
      if(!ArrayBuffer.isView(array)||!array.length||!itemSize||array.length%itemSize)throw Error('Invalid buffer');
      // The typed subclasses construct a second full-size array. The base
      // attribute keeps the worker's original view, offset and numeric type.
      return Object.assign(new THREE.BufferAttribute(array,itemSize,normalized),{name,usage,gpuType,version});
    }
    g.setIndex(read(d.index));
    for(const [name,a] of Object.entries(d.attributes))g.setAttribute(name,read(a));
    const n=g.attributes.position.count;
    if(g.index.itemSize!==1||g.index.count%3||!(g.index.array instanceof Uint16Array||g.index.array instanceof Uint32Array)
      ||d.userData?.[d.key.slice(0,-1)+'404']?.lod!==+d.key.slice(-1))throw Error('Invalid portrait');
    for(const [k,size] of Object.entries({position:3,normal:3,uv:2,jewel:3,organ404:1,finish:1,flex:1})){
      const a=g.attributes[k];
      if(a.count!==n||a.itemSize!==size)throw Error('Invalid attribute '+k);
    }
    g.boundingBox=new THREE.Box3().copy(d.boundingBox);
    g.boundingSphere=new THREE.Sphere().copy(d.boundingSphere);
    g.userData=d.userData;g.groups=d.groups;g.drawRange=d.drawRange;
    return g;
  }
  // The halls and the walkers bring their own meshes. The assembly's finest
  // figure is the only body still sculpted here, once, ahead of a visit.
  const MiB=1024*1024,job='pilgrim0';
  let started=false,enabled=false,limit,pending=true,ready,worker,url,timer;
  function bytes(g){
    const buffers=new Set([g.index.array.buffer]);
    for(const a of Object.values(g.attributes))buffers.add(a.array.buffer);
    let n=0;
    for(const b of buffers)n+=b.byteLength;
    return n;
  }
  function stop(){
    if(worker)worker.terminate();
    if(url)URL.revokeObjectURL(url);
    if(timer)clearTimeout(timer);
    worker=url=timer=null;
  }
  function drop(){stop();pending=false;ready=null;}
  function begin(){
    if(!enabled||worker||!pending)return;
    if(document.hidden||!budget404.full)return cancel();
    // Skip a build that cannot fit. Check actual backing stores on receipt.
    if(42*MiB>limit)return drop();
    try{
      url=URL.createObjectURL(script());
      const owner=worker=new Worker(url);
      // A terminated worker may still have a transfer queued for dispatch.
      owner.onerror=owner.onmessageerror=e=>{
        e.preventDefault?.();if(owner===worker)drop();
      };
      owner.onmessage=({data})=>{
        if(owner!==worker)return;
        try{
          if(data.key!==job)return drop();
          const g=unpack(data);
          stop();pending=false;
          if(bytes(g)<=limit)ready=g;
        }catch{drop();}
      };
      timer=setTimeout(()=>{if(owner===worker)drop();},12000);
      worker.postMessage(job);
    }catch{drop();}
  }
  function cancel(){
    // Clearing the job keeps a tab switch from replaying it.
    drop();
    if(enabled){
      enabled=false;
      document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('pagehide',cancel);
    }
  }
  function visibility(){if(document.hidden)cancel();}
  // Keep the desktop job on its original first-idle schedule.
  function update(){
    if(started){
      if(enabled&&(!budget404.full||document.hidden))cancel();
      return;
    }
    started=true;
    if(LOW||typeof Worker!=='function'||!document.defaultView)return cancel();
    if(!budget404.full||document.hidden)return cancel();
    try{
      if(navigator.connection?.saveData)return cancel();
      limit=((navigator.hardwareConcurrency||8)>=8?120:92)*MiB;
      enabled=true;
      window.addEventListener('pagehide',cancel);
      document.addEventListener('visibilitychange',visibility);
      if(!pending)return;
      if(window.requestIdleCallback)window.requestIdleCallback(begin,{timeout:650});
      else setTimeout(begin,120);
    }catch{cancel();}
  }
  function take(name,lod,field){
    if(name+lod!==job)return;
    // The scene owns this level from now on, even after a synchronous miss.
    const g=ready;
    drop();
    if(g&&(!field||field.length===g.attributes.position.count*4))return g;
  }
  return {update,take};
})();
