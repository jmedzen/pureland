// Local inspection controls. The game uses its existing graphics panel.
async function installQuadStudy408(payload,prepared){
  const viewModel=await treeRenderer408(payload,prepared)
  const {meshes,source,atlas,material,proxies,cache}=viewModel
  const params=new URLSearchParams(location.search)
  const panel=document.getElementById('treeStudy408')
  const buttons=Array.from(panel.querySelectorAll('[data-qmode]'))
  const label=panel.querySelector('output')
  const labels={lens:'晶體追跡',base:'原版',raw:'初始布線',ctrl:'曲面貼合',polish:'琉璃精修',high:'細分曲面'}
  if(prepared)for(const k of ['base','ctrl','raw','high'])delete labels[k]
  const report={lens:'枝幹與花瓣細分 · 近景 '+payload.near.meta.quads.toLocaleString('en-US')+' 面',base:'原版近景 1,016,336 個三角形',raw:'原始造型 · 25,000 個四邊形',ctrl:'曲面取樣 · 25,000 個四邊形',polish:'25,000 個四邊形 · 烘焙切面',high:'25,000 個控制面 · 細分至 100,000 面'}
  const readout=panel.querySelector('[data-qname]')
  const view=panel.querySelector('select')
  const go=key=>{
    const w=window.__pureLand
    const dest=[...inspection408,...w.roam.stops,...w.visits402.destinations,...w.closeups403].find(d=>d.key===key)
    if(!dest)return false
    w.visits402.travel(dest);view.value=key;view.blur();return true
  }
  async function choose(k){
    if(!Object.hasOwn(labels,k))throw Error('未知的寶樹方案')
    label.textContent='準備模型…'
    if(!await viewModel.choose(k))return false
    const active=viewModel.active
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.qmode===active))
    label.textContent=report[active]
    readout.textContent=labels[active]
    return true
  }
  for(const e of ['pointerdown','mousedown','touchstart','click','wheel'])panel.addEventListener(e,e=>e.stopPropagation())
  const error=e=>{label.textContent='切換失敗，請重試';console.error(e)}
  for(const b of buttons)b.addEventListener('click',()=>{b.blur();choose(b.dataset.qmode).catch(error)})
  view.addEventListener('change',()=>go(view.value))
  const head=panel.querySelector('[data-fold]')
  head.onclick=()=>{
    const folded=panel.classList.toggle('folded')
    head.setAttribute('aria-expanded',String(!folded));head.blur()
  }
  document.addEventListener('pointerlockchange',()=>panel.classList.toggle('aiming',!!document.pointerLockElement))
  window.__quad408={lean:!!prepared,get active(){return viewModel.active},meshes,go,choose,source,atlas,material,proxies,cache}
  const first=params.get('tree')
  await choose(Object.hasOwn(labels,first)?first:(LOW?'polish':'lens'))
  const initial=location.hash.slice(6)
  if([...view.options].some(o=>o.value===initial))view.value=initial
  panel.hidden=false
}
