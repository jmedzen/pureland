// Only static vertex streams are compacted. The input coordinates, index
// order, light maps and animated instance data keep their original precision.
const buffers406=(()=>{
  const packed=new WeakMap(),pending=new WeakMap(),lazyJobs=new WeakMap(),lazyLoaded=new WeakMap();
  const stats={bytesSaved:0,streams:0,reserved:0,loaded:0};
  function convert(key,a){
    if(!a||a.count<1024||a.usage!==THREE.StaticDrawUsage||a.normalized||
      a.isInstancedBufferAttribute||a.isInterleavedBufferAttribute||
      !(a.array instanceof Float32Array))return a;
    const source=a.array;
    if(packed.has(a))return packed.get(a);
    let data,normalized=false;
    if(key==='finish'||key==='organ404'||key==='flex'){
      // Material and joint ids include negative sentinels. Some flex and
      // ornament channels also encode fractional data. Leave those alone.
      for(let j=0;j<source.length;j++){
        const v=source[j];
        if((v|0)!==v||v< -128||v>127)return a;
      }
      data=new Int8Array(source);
    }else if(key==='normal'||key==='jewel'||key==='uv'){
      const signed=key==='normal',low=signed?-1:0,max=signed?32767:65535;
      // UVs can be world-space or repeated. Never clamp extended colours,
      // wrapped coordinates or attributes outside the representable range.
      for(let j=0,n=source.length;j<n;j++){const v=source[j];if(!(v>=low&&v<=1))return a;}
      data=signed?new Int16Array(source.length):new Uint16Array(source.length);
      for(let j=0,n=source.length;j<n;j++)data[j]=Math.floor(source[j]*max+.5);
      normalized=true;
    }else return a;
    const out=new THREE.BufferAttribute(data,a.itemSize,normalized);
    out.name=a.name;
    stats.bytesSaved+=source.byteLength-data.byteLength;
    stats.streams++;
    packed.set(a,out);
    return out;
  }
  const keys=['normal','jewel','finish','organ404','flex','uv'];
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
