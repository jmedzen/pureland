// Short-lived workers for the expensive close-ups. Only geometric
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
  function script(walking){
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
    const family=walking?['padma','padmablue']:['maitreya','guanyin','pilgrim'];
    const modules=walking?['padmaface','padmacrown','padmarobe','padmahands','padmamodel']:
      ['devaface','devavestments','devahands',
      'skyface','skyrobe','skyseat','skymodel','maitreyaface','maitreyacrown','maitreyahands',
      'maitreyarobe','maitreyabody','maitreyamodel','guanyinface','guanyincrown','guanyinbody',
      'guanyinhands','guanyinrobe','guanyinjewels','guanyinmodel'];
    for(const name of ['forms','arbor','devakit',...modules]){
      const marker=tag=>'\n// '+tag+' r404 '+name+'\n';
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
  // Re-evaluate the route between jobs. Travel moves the player before the
  // camera catches up, and keyboard focus can point to a hall even earlier.
  const east=['maitreya1','maitreya0','pilgrim0','guanyin1','guanyin0'];
  const west=['guanyin1','guanyin0','pilgrim0','maitreya1','maitreya0'];
  const pending=new Map(east.map(k=>[k,null])),MiB=1024*1024;
  // An absent walking key has never been requested. A null value is a
  // queued build. Once take() runs, even a synchronous miss belongs to
  // the scene permanently and can no longer be queued by a later frame.
  const requests=new Map(),taken=new Set(),walkingOrder=[2,1,0];
  let started=false,enabled=false,resume=false,limit,used=0;
  function priority(){
    const key=document.activeElement?.dataset?.view;
    if(key==='westHall'||key?.startsWith('song'))return west;
    if(key==='eastHall'||key==='sanctum'||key==='lotusThrone'||key?.startsWith('maitreya'))return east;
    const [x,z]=lecture404.site;
    return Math.hypot(player.x+x,player.z-z)<x*.7?west:east;
  }
  function bytes(g){
    const buffers=new Set([g.index.array.buffer]);
    for(const a of Object.values(g.attributes))buffers.add(a.array.buffer);
    let n=0;
    for(const b of buffers)n+=b.byteLength;
    return n;
  }
  function release(queue,key){
    const g=queue.get(key);
    queue.delete(key);
    if(g)used-=bytes(g);
    return g;
  }
  function admit(queue,key,g){
    const n=bytes(g);
    if(n>limit){
      // A future oversized layout must not be requested again every frame.
      if(queue===requests)taken.add(key);
      queue.delete(key);return;
    }
    if(queue===requests&&used+n>limit){
      // A nearby walker takes precedence over an unused distant close-up.
      // Both queues share the original ceiling. Drop the least likely hall
      // first and never evict a mesh that has entered the scene.
      const order=priority();
      for(let i=order.length-1;used+n>limit&&i>=0;i--){
        const far=order[i];
        if(pending.get(far))release(pending,far);
      }
    }
    if(used+n<=limit){queue.set(key,g);used+=n;}
    else{if(queue===requests)taken.add(key);queue.delete(key);}
  }
  function lane(queue,walking){
    let worker,url,timer,current,source,failed=false;
    function stop(){
      if(worker)worker.terminate();
      if(url)URL.revokeObjectURL(url);
      if(timer)clearTimeout(timer);
      worker=url=timer=current=null;
    }
    function clear(){
      stop();source=null;
      for(const key of queue.keys())release(queue,key);
    }
    function fail(){failed=true;clear();}
    function next(){
      if(document.hidden||!budget404.full)return cancel(true);
      // Prepare the 18 m and 8 m tiers before the 3 m close-ups. Preserve request
      // order inside each tier and re-read the queue between transfers.
      if(walking){
        for(const lod of walkingOrder)for(const [key,g] of queue)if(!g&&key.endsWith(lod)){
          current=key;worker.postMessage(key);return;
        }
      }else for(const key of priority())if(queue.get(key)===null){
        // Skip builds that cannot fit. Check actual backing stores on receipt.
        const floor=key.endsWith('1')?8:key==='pilgrim0'?42:25;
        if(used+floor*MiB>limit)continue;
        current=key;worker.postMessage(key);return;
      }
      stop();
    }
    function begin(){
      if(!enabled||failed||worker||!queue.size)return;
      if(document.hidden||!budget404.full)return cancel(true);
      try{
        // Reuse the small immutable script between distance thresholds.
        // Reading the full HTML script text costs several ms on its own.
        if(walking&&!source)source=script(true);
        url=URL.createObjectURL(walking?source:script(false));
        const owner=worker=new Worker(url);
        // A terminated worker may still have a transfer queued for dispatch.
        // It must not consume the next request or close a replacement worker.
        owner.onerror=owner.onmessageerror=e=>{
          e.preventDefault?.();if(owner===worker)fail();
        };
        owner.onmessage=({data})=>{
          if(owner!==worker)return;
          try{
            if(data.key!==current)return fail();
            if(queue.has(current))admit(queue,current,unpack(data));
            next();
          }catch{fail();}
        };
        timer=setTimeout(()=>{if(owner===worker)fail();},12000);
        next();
      }catch{fail();}
    }
    function pop(key){
      const g=release(queue,key);
      if(walking&&taken.size===2*walkingOrder.length)source=null;
      if(worker&&current===key&&[...queue.values()].every(Boolean))stop();
      return g;
    }
    function request(key){
      if(failed||queue.has(key))return;
      queue.set(key,null);
      // draw() can run before the very first update(). A direct visit may
      // consume this slot synchronously in that same frame.
      if(enabled)begin();
    }
    return {begin,pop,request,clear};
  }
  const portraits=lane(pending,false),walkers=lane(requests,true);
  function cancel(temporary){
    // A visible high-quality frame may rearm on-demand work only. Clearing
    // the static list prevents a tab switch from replaying the five jobs.
    resume=temporary===true;
    portraits.clear();walkers.clear();
    if(enabled){
      enabled=false;
      document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('pagehide',cancel);
    }
  }
  function visibility(){if(document.hidden)cancel(true);}
  // Keep the five desktop jobs on their original first-idle schedule.
  // The separate, much smaller walking script is built only on approach.
  function update(){
    if(started){
      if(enabled&&(!budget404.full||document.hidden))return cancel(true);
      if(!resume||!budget404.full||document.hidden)return;
    }
    started=true;
    if(LOW||typeof Worker!=='function'||!document.defaultView)return cancel();
    if(!budget404.full||document.hidden)return cancel(true);
    try{
      if(navigator.connection?.saveData)return cancel();
      limit=((navigator.hardwareConcurrency||8)>=8?120:92)*MiB;
      enabled=true;resume=false;
      window.addEventListener('pagehide',cancel);
      document.addEventListener('visibilitychange',visibility);
      walkers.begin();
      if(!pending.size)return;
      if(window.requestIdleCallback)window.requestIdleCallback(portraits.begin,{timeout:650});
      else setTimeout(portraits.begin,120);
    }catch{cancel();}
  }
  function isWalker(name,lod){
    return (name==='padma'||name==='padmablue')&&walkingOrder.includes(lod);
  }
  function warmPadma(name,lod){
    if(!isWalker(name,lod)||(started&&!enabled&&!resume)||LOW||!budget404.full||document.hidden)return;
    const key=name+lod;
    if(!taken.has(key))walkers.request(key);
  }
  function take(name,lod,field){
    const key=name+lod,walking=isWalker(name,lod);
    if(walking)taken.add(key);
    const g=(walking?walkers:portraits).pop(key);
    if(g&&(!field||field.length===g.attributes.position.count*4))return g;
  }
  return {update,take,warmPadma};
})();
