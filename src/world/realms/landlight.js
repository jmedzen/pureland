// Shorter triangle lists for the models of the lands, prepared offline by
// src/world/realms/bake-lands.js. They reuse the garden's own vertices.
const landLight410=await (async()=>{
  const lists=new Map(),payload=
// LANDS LOD 410
''
// END LANDS LOD 410
  ;
  if(payload&&typeof DecompressionStream!=='undefined')try{
    const stream=new Blob([bytes406(payload)]).stream().pipeThrough(new DecompressionStream('deflate'));
    const data=new Uint8Array(await new Response(stream).arrayBuffer()),mark=data.indexOf(10);
    for(const [kind,level,n,source,count,offset] of JSON.parse(new TextDecoder().decode(data.subarray(0,mark))))
      lists.set([kind,level,n,source].join(),{count,at:mark+1+offset,n});
    lists.data=data;
  }catch(e){lists.clear();console.warn('蓋中佛國使用完整模型',e);}
  const made=new Map();
  // The same model with fewer triangles, or the model itself.
  return function pick(kind,g,level){
    const id=[kind,level,g.attributes.position.count,g.index?.count].join(),e=lists.get(id);
    if(!e)return level?pick(kind,g,level-1):g;
    if(made.has(id))return made.get(id);
    const index=e.n<65535?new Uint16Array(e.count):new Uint32Array(e.count);
    let at=e.at,v=0;
    for(let i=0;i<e.count;i++){
      let code=0,shift=0,b;
      do{b=lists.data[at++];code|=(b&127)<<shift;shift+=7;}while(b&128);
      v+=(code>>>1)^-(code&1);index[i]=v;
    }
    const light=new THREE.BufferGeometry();light.attributes=g.attributes;
    light.setIndex(new THREE.BufferAttribute(index,1));
    made.set(id,light);return light;
  };
})();
