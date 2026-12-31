// Only static vertex streams are compacted. The input coordinates, index
// order, light maps and animated instance data keep their original precision.
const buffers406=(()=>{
  const packed=new WeakMap(),pending=new WeakMap(),lazyJobs=new WeakMap(),lazyLoaded=new WeakMap();
  const stats={bytesSaved:0,streams:0,reserved:0,loaded:0};
  const canHalf=()=>typeof document!=='undefined'&&!!document.defaultView&&typeof renderer!=='undefined'&&!!renderer?.capabilities?.isWebGL2&&typeof THREE.DataUtils?.toHalfFloat==='function'&&typeof THREE.Float16BufferAttribute==='function';
  function toHalf(source,itemSize,name){
    const n=source.length;
    for(let j=0;j<n;j++){const v=source[j];if(!(v>=-2048&&v<=2048))return null;}
    const half=new Uint16Array(n),cv=THREE.DataUtils.toHalfFloat;
    for(let j=0;j<n;j++)half[j]=cv(source[j]);
    const out=new THREE.Float16BufferAttribute(half,itemSize);
    out.name=name;
    return out;
  }
  function convert(key,a){
    if(!a||a.count<1024||a.usage!==THREE.StaticDrawUsage||
      a.isInstancedBufferAttribute||a.isInterleavedBufferAttribute)return a;
    if(key==='jewel'&&a.normalized&&a.array instanceof Uint16Array){
      if(packed.has(a))return packed.get(a);
      const source=a.array,data=new Uint8Array(source.length);
      for(let j=0,n=source.length;j<n;j++)data[j]=(source[j]*255+32768)>>>16;
      const out=new THREE.BufferAttribute(data,a.itemSize,true);
      out.name=a.name;
      stats.bytesSaved+=source.byteLength-data.byteLength;
      stats.streams++;
      packed.set(a,out);
      return out;
    }
    if(a.normalized||!(a.array instanceof Float32Array))return a;
    const source=a.array;
    if(packed.has(a))return packed.get(a);
    let data,normalized=false,out=null;
    if(key==='finish'||key==='organ404'||key==='flex'){
      // Material and joint ids include negative sentinels. Some flex and
      // ornament channels also encode fractional data.
      let ints=true;
      for(let j=0;j<source.length;j++){
        const v=source[j];
        if((v|0)!==v||v< -128||v>127){ints=false;break;}
      }
      if(ints)data=new Int8Array(source);
      else if(key==='flex'&&canHalf()){
        out=toHalf(source,a.itemSize,a.name);
        if(!out)return a;
      }else return a;
    }else if(key==='normal'){
      let ok=true;
      for(let j=0,n=source.length;j<n;j++){const v=source[j];if(!(v>=-1.005&&v<=1.005)){ok=false;break;}}
      if(!ok)return a;
      data=new Int16Array(source.length);
      for(let j=0,n=source.length;j<n;j++){
        const v=source[j]<-1?-1:source[j]>1?1:source[j];
        data[j]=Math.floor(v*32767+.5);
      }
      normalized=true;
    }else if(key==='jewel'){
      let unit=true;
      for(let j=0,n=source.length;j<n;j++){const v=source[j];if(!(v>=0&&v<=1)){unit=false;break;}}
      if(unit){
        data=new Uint8Array(source.length);
        for(let j=0,n=source.length;j<n;j++)data[j]=Math.floor(source[j]*255+.5);
        normalized=true;
      }else if(canHalf()){
        out=toHalf(source,a.itemSize,a.name);
        if(!out)return a;
      }else return a;
    }else if(key==='uv'){
      // UVs can be world-space or repeated. Use Uint16 normalized for [0,1],
      // and Float16 on live WebGL2 when values lie within safe half-float range.
      let unit=true;
      for(let j=0,n=source.length;j<n;j++){const v=source[j];if(!(v>=0&&v<=1)){unit=false;break;}}
      if(unit){
        data=new Uint16Array(source.length);
        for(let j=0,n=source.length;j<n;j++)data[j]=Math.floor(source[j]*65535+.5);
        normalized=true;
      }else if(canHalf()){
        out=toHalf(source,a.itemSize,a.name);
        if(!out)return a;
      }else return a;
    }else if(key==='axis455'||key==='current404'){
      if(!canHalf())return a;
      out=toHalf(source,a.itemSize,a.name);
      if(!out)return a;
    }else return a;
    if(!out){
      out=new THREE.BufferAttribute(data,a.itemSize,normalized);
      out.name=a.name;
    }
    stats.bytesSaved+=source.byteLength-out.array.byteLength;
    stats.streams++;
    packed.set(a,out);
    return out;
  }
  const keys=['normal','jewel','finish','organ404','flex','uv','axis455','current404'];
  function pack(g){
    if(!g)return g;
    for(const k of keys){
      const a=g.attributes[k];
      if(a)g.setAttribute(k,convert(k,a));
    }
    return g;
  }
  // The inactive top level initially shares a lower level's buffers. Give
  // it a stable geometry identity so the atlas and visibility lists need no
  // rebuild when the visitor switches quality and approaches the object.
  function reserve(base,build){
    if(!base.boundingBox)base.computeBoundingBox();
    if(!base.boundingSphere)base.computeBoundingSphere();
    const g=new THREE.BufferGeometry();
    g.attributes={...base.attributes};g.index=base.index;
    g.userData=base.userData;
    g.boundingBox=base.boundingBox.clone().expandByScalar(.04*base.boundingSphere.radius);
    g.boundingSphere=base.boundingSphere.clone();g.boundingSphere.radius*=1.04;
    pending.set(g,{build});stats.reserved++;
    return g;
  }
  function light(g,install){
    const job=pending.get(g);
    if(job)job.install=install;
    else install(g);
  }
  function load(g){
    const job=pending.get(g);
    if(!job)return;
    const built=pack(job.build());
    job.install?.(built);
    for(const key of ['attributes','index','userData','boundingBox','boundingSphere','groups','drawRange'])
      g[key]=built[key];
    pending.delete(g);stats.loaded++;
  }
  function lazy(base,build){
    if(!base.boundingBox)base.computeBoundingBox();
    if(!base.boundingSphere)base.computeBoundingSphere();
    const g=new THREE.BufferGeometry();
    g.attributes={...base.attributes};g.index=base.index;
    g.userData=base.userData;
    g.boundingBox=base.boundingBox.clone().expandByScalar(.04*base.boundingSphere.radius);
    g.boundingSphere=base.boundingSphere.clone();g.boundingSphere.radius*=1.04;
    lazyJobs.set(g,{base,build});
    return g;
  }
  function ensure(g){
    const job=lazyJobs.get(g);
    if(!job)return false;
    const built=pack(job.build());
    for(const key of ['attributes','index','userData','boundingBox','boundingSphere','groups','drawRange'])
      g[key]=built[key];
    lazyJobs.delete(g);lazyLoaded.set(g,job);
    return true;
  }
  function unload(g){
    const job=lazyLoaded.get(g);
    if(!job)return false;
    g.dispose();
    const {base}=job;
    g.attributes={...base.attributes};g.index=base.index;
    g.userData=base.userData;g.groups=[];
    g.drawRange={start:0,count:Infinity};
    lazyLoaded.delete(g);lazyJobs.set(g,job);
    return true;
  }
  function prepare(scene){
    // Keep only enough workspace for the small objects built while roaming.
    scratch406.limit=4;
    for(const a of [scratch406.vertices,scratch406.faces])a.length=Math.min(a.length,scratch406.limit);
    // Shared geometries and their depth-only proxies must use the same
    // GPU buffers. Only one conversion per distinct source attribute.
    const seen=new Set();
    scene.traverse(o=>{
      const g=o.geometry;
      if(!g||seen.has(g)||lazyJobs.has(g))return;
      seen.add(g);
      pack(g);
    });
  }
  return {pack,reserve,light,load,lazy,ensure,unload,prepare,stats,waiting:g=>pending.has(g)||lazyJobs.has(g)};
})();
