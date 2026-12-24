// Share one quad and vertex store across foliage instances and LOD layers.
function quadDecoder408(payload,anchors){
  const T=THREE,cache=new Map()
  async function unpack(s){
    const raw=bytes406(typeof part496==='undefined'?s:await part496.take(s))
    return await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
  }
  async function geometry(tag){
    if(cache.has(tag))return await cache.get(tag)
    const promise=(async()=>{
      const {data,meta}=payload[tag],g=new T.BufferGeometry()
      const raw=await unpack(data)
      if(raw.byteLength!==meta.bytes)throw Error('寶樹資料不完整')
      for(const [name,[type,dim,norm,offset,length]]of Object.entries(meta.attr)){
        const a=new window[type](raw,offset,length)
        if(name==='quads'){
          const id=new window[type](length*3/2)
          for(let i=0,j=0;i<length;i+=4){
            const u=a[i],v=a[i+1],w=a[i+2],x=a[i+3]
            id[j++]=u;id[j++]=v;id[j++]=w;id[j++]=u;id[j++]=w;id[j++]=x
          }
          g.setIndex(new T.BufferAttribute(id,1))
          g.userData.quadFaces=a
        }else g.setAttribute(name,new T.BufferAttribute(a,dim,norm))
      }
      g.userData.study=tag
      g.userData.fruit404=anchors
      const stem=meta.groups.stem
      g.userData.jewels=anchors.leaves.length/10
      g.userData.framework={...anchors.framework,vertices:stem.n,triangles:stem.count*2}
      g.computeBoundingBox();g.computeBoundingSphere()
      return g
    })()
    cache.set(tag,promise)
    try{return await promise}catch(e){cache.delete(tag);throw e}
  }
  async function layer(k){
    const base=await geometry(k)
    const g=new T.BufferGeometry()
    g.attributes=base.attributes;g.index=base.index;g.userData=base.userData
    g.boundingSphere=base.boundingSphere.clone();g.boundingBox=base.boundingBox.clone()
    return g
  }
  return {unpack,geometry,layer,cache}
}
