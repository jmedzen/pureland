// Project an offline simplification error into this view, measured in
// *rendered* pixels. Keep the full surface for a close-up, a zoom, or the
// explicit highest preset. No mesh processing runs on the visitor's device.
async function distance406(T,payload){
  const source=new Map(),entries=[],active=[],pendingGolden=new Map();
  const world=new T.Matrix4(),instance=new T.Matrix4(),p=new T.Vector3();
  const stats={models:0,last:0,trianglesSaved:0};
  // The golden set owns these levels, whichever set is on show.
  for(const {grp,body,key} of statues404.golden){
    const pre=grp.children.find(o=>o!==body&&o.geometry===body.geometry&&o.material?.colorWrite===false);
    if(pre)source.set(key,[body,pre]);
  }
  for(const [i,{group}] of sanctuary403.orchard.groups.entries())for(const o of group)
    if(o.userData.lod404>=2)source.set('grove'+i+o.userData.lod404,[o]);
  if(typeof DecompressionStream!=='undefined'&&payload){
    try{
      const bytes=bytes406(payload);
      const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
      const data=new Uint8Array(await new Response(stream).arrayBuffer());
      const mark=data.indexOf(10);
      if(mark<1||mark>16384)throw Error('missing header');
      const records=JSON.parse(String.fromCharCode(...data.subarray(0,mark)));
      const levels=new Map();
      for(const item of records){
        if(item.layout!==undefined&&item.layout!==Number(LOW))continue;
        const {name,vertices,count,error,offset}=item;
        const meshes=source.get(name)||[scene.getObjectByName(name)];
        const base=meshes?.[0].geometry;
        const deferred=source.has(name)&&!!base?.userData?.deferredGolden;
        if(!base||base.groups.length||count<=0||count>=item.source||count%3||!(error>0))continue;
        if(!deferred&&(base.attributes.position.count!==vertices||base.index.count!==item.source))continue;
        const indices=vertices<65535?new Uint16Array(count):new Uint32Array(count);
        let pos=mark+1+offset,vertex=0;
        for(let i=0;i<count;i++){
          let code=0,shift=0,b;
          do{
            if(pos>=data.length||shift>28)throw Error('invalid index stream');
            b=data[pos++];code|=(b&127)<<shift;shift+=7;
          }while(b&128);
          vertex+=(code>>>1)^-(code&1);
          if(vertex<0||vertex>=vertices)throw Error('invalid mesh index');
          indices[i]=vertex;
        }
        if(deferred){
          let slot=pendingGolden.get(name);
          if(!slot){slot={meshes,vertices,sourceCount:item.source,options:[]};pendingGolden.set(name,slot);}
          slot.options.push({indices,error});
          continue;
        }
        // Only the much shorter index buffer is new. In particular the
        // colour and depth prepass must still use identical silhouettes.
        const distant=new T.BufferGeometry();
        distant.attributes=base.attributes;
        distant.setIndex(new T.BufferAttribute(indices,1));
        if(!base.boundingSphere)base.computeBoundingSphere();
        distant.boundingSphere=base.boundingSphere;
        distant.boundingBox=base.boundingBox;
        if(!levels.has(base))levels.set(base,{meshes,base,options:[],shown:[0,0]});
        levels.get(base).options.push({distant,error});
      }
      for(const model of levels.values()){
        model.options.sort((a,b)=>b.error-a.error);
        entries.push(model);
      }
      stats.models=entries.length+pendingGolden.size;
    }catch(e){
      entries.length=0;
      console.warn('遠景索引無法使用，保留原模型',e);
    }
  }
  function begin(cam,mirror){
    if(!mirror){stats.last=0;stats.trianglesSaved=0;}
    if(!entries.length||budget404.mode==='high')return;
    const limit=budget404.economy?.46:budget404.quick?.39:budget404.balanced?.29:.215;
    const height=renderer.domElement.height||innerHeight*pixelRatio;
    const pixels=height*.5*Math.abs(cam.projectionMatrix.elements[5]);
    if(!(pixels>0))return;
    const view=cam.matrixWorldInverse.elements,k=+mirror;
    for(const info of entries){
      const {meshes,base,options,shown}=info,o=meshes[0];
      // Where R481 has levels, every copy chooses its own.
      if(lean481.on&&lean481.find(base))continue;
      if(!o.visible||!o.parent?.visible||o.geometry!==base||base.groups.length||
        base.drawRange.count<base.index.count)continue;
      if(meshes.length>1&&(!meshes[1].visible||meshes[1].geometry!==base))continue;
      const n=o.isInstancedMesh?o.count:1;
      if(!n)continue;
      // A whole batch shares its most demanding visible instance. Decide
      // before submitting either pass, with hysteresis to avoid flicker.
      const bounds=base.boundingSphere,closest=options[options.length-1].error;
      let budget=Infinity;
      for(let i=0;i<n;i++){
        if(o.isInstancedMesh){
          o.getMatrixAt(i,instance);world.multiplyMatrices(o.matrixWorld,instance);
        }else world.copy(o.matrixWorld);
        p.copy(bounds.center).applyMatrix4(world);
        if(mirror)p.y=2*WATER_Y-p.y;
        const z=-(p.x*view[2]+p.y*view[6]+p.z*view[10]+view[14]);
        const scale=world.getMaxScaleOnAxis();
        if(!(scale>0))continue;
        budget=Math.min(budget,(z/scale-bounds.radius)*limit/pixels);
        if(budget<closest)break;
      }
      let level;
      for(const choice of options){
        if(choice.error<=budget*(choice.error<=shown[k]?1:.8)){level=choice;break;}
      }
      shown[k]=level?.error||0;
      if(!level)continue;
      const {distant}=level;
      for(const m of meshes)m.geometry=distant;
      active.push(info);
      if(!mirror){
        stats.last++;
        stats.trianglesSaved+=n*meshes.length*(base.index.count-distant.index.count)/3;
      }
    }
  }
  function end(){
    for(const {meshes,base} of active)for(const m of meshes)m.geometry=base;
    active.length=0;
  }
  // A small manifestation can reuse a fixed, precomputed level without
  // touching the sanctuary's own view-dependent draw choices.
  function reduced(base){
    return entries.find(m=>m.base===base)?.options[0]?.distant;
  }
  function bindGolden(key,g){
    const p=pendingGolden.get(key);
    if(!p)return;
    unbindGolden(key);
    if(g.attributes.position.count!==p.vertices||g.index.count!==p.sourceCount)return;
    if(!g.boundingSphere)g.computeBoundingSphere();
    const options=p.options.map(({indices,error})=>{
      const distant=new T.BufferGeometry();
      distant.attributes=g.attributes;
      distant.setIndex(new T.BufferAttribute(indices,1));
      distant.boundingSphere=g.boundingSphere;
      distant.boundingBox=g.boundingBox;
      return {distant,error};
    }).sort((a,b)=>b.error-a.error);
    entries.push({meshes:p.meshes,base:g,options,shown:[0,0],goldenKey:key});
  }
  function unbindGolden(key){
    const target=source.get(key)?.[0];
    const i=entries.findIndex(e=>e.goldenKey===key||(target&&e.meshes[0]===target));
    if(i<0)return;
    const [e]=entries.splice(i,1);
    if(!pendingGolden.has(key)){
      pendingGolden.set(key,{
        meshes:e.meshes,
        vertices:e.base.attributes.position.count,
        sourceCount:e.base.index.count,
        options:e.options.map(o=>({indices:o.distant.index.array,error:o.error}))
      });
    }
    for(const m of e.meshes)if(m.geometry!==e.base)m.geometry=e.base;
    for(const opt of e.options){
      opt.distant.attributes={};
      opt.distant.dispose();
    }
  }
  return {begin,end,stats,reduced,bindGolden,unbindGolden};
}
