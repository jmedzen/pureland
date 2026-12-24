// Full desktop and the explicit highest preset use the curved near mesh.
// Compact and reduced budgets never inflate that mesh on a cold start.
async function mountGrove408(grove){
  const tree=await treeRenderer408(grove.payload,grove)
  let request='',switching,here=!part496.far(grove.payload.near.data)
  function refresh(){
    const detailed=here&&(budget404.mode==='high'||(!LOW&&budget404.full))
    const mode=detailed?'lens':'polish'
    if(mode===request){
      if(graphics404.pref.mode==='eco')tree.releaseNear()
      return switching
    }
    request=mode
    switching=tree.choose(mode).then(changed=>{
      // Keep automatic transitions warm. An explicit economy setting
      // returns the close-up buffers to the device after swapping proxies.
      if(changed&&graphics404.pref.mode==='eco')tree.releaseNear()
    }).catch(error=>{
      if(request!==mode)return
      if(mode!=='lens')throw error
      console.warn('近景寶樹無法載入，保留輕量曲面',error)
      request='polish'
      return tree.choose('polish')
    })
    return switching
  }
  await refresh()
  grove.refresh=refresh
  // R496. The finest cut of the jewel trees may arrive after the visitor.
  if(!here&&!LOW)part496.when(grove.payload.near.data,6,text=>{grove.payload.near.data=text;here=true;return refresh()})
}
