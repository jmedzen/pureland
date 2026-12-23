// Decode the single cage before scene construction. Keep the original 33
// fruit centres and all optical frames used by the canopy interaction test.
async function prepareGrove408(payload){
  const fruit404={}
  const decoder=quadDecoder408(payload,fruit404)
  const bytes=await decoder.unpack(payload.anchors)
  const data=JSON.parse(new TextDecoder().decode(bytes),(_,v)=>
    v&&typeof v.x==='number'&&typeof v.y==='number'&&typeof v.z==='number'?new THREE.Vector3(v.x,v.y,v.z):v)
  fruit404.sockets=data.sockets
  fruit404.framework={joins:data.joins,forks:data.forks,branches:data.branches.length}
  const raw=bytes406(data.leaves)
  fruit404.leaves=new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4)
  if(fruit404.leaves.length!==17080||fruit404.sockets.length!==33)throw Error('寶果定位資料不完整')
  delete payload.anchors
  const g=await decoder.geometry('ctrl')
  const level=[g,await decoder.layer('ctrl')]
  const builds=[0,0]
  function form(lod){
    builds[lod]++
    return {g:level[lod],fruit:data.fruit,branches:data.branches,pairs:data.pairs}
  }
  return {decoder,form,payload,builds}
}
const grove408=typeof DecompressionStream==='undefined'?null:await prepareGrove408(__PACKAGE__);
