// Static and flying figures use separate light bakes with the same layout.
// Keep the three radiance levels in one buffer, followed by the HDR probes.
async function figureField404(T,material,blob,label){
  const lights=[];
  if(typeof DecompressionStream!=='undefined'&&blob){
    const bytes=bytes406(blob);
    const data=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
    let start=12;
    for(const n of new Uint32Array(data,0,3)){
      lights.push(new Uint8Array(data,start,4*n));start+=4*n;
    }
    if(data.byteLength-start!==512*256*3*4)throw Error(label+'的光照資料長度不符');
    const env=new T.DataArrayTexture(new Uint8Array(data,start),512,256,3);
    env.magFilter=T.LinearFilter;env.minFilter=T.LinearMipmapLinearFilter;env.generateMipmaps=true;
    env.wrapS=T.RepeatWrapping;env.needsUpdate=true;
    material.uniforms.uShine404={value:env};
    material.defines.LOCAL_SHINE404=1;
  }
  return lights;
}
// Resolve the ten original trajectories once per frame. The matrix changes
// with the bearing to Amitabha, independently of geometric detail.
async function pilgrims404(T,day,route,blob){
  const {paths,travellers}=route,material=devaLight404(T,day,true);
  const batches=[],lights=await figureField404(T,material,blob,'飛行菩薩'),size=1.36;
  const pos=new T.Object3D(),colour=new T.Color();
  // The urna uses the same local position as the central figure's light.
  const buddha=holy.find(fig=>fig.key==='buddha');
  const target=new T.Vector3(buddha.x,buddha.y+.799*buddha.H,buddha.z+.115*buddha.H);
  material.uniforms.uAmitabha404={value:target};
  const labels=['近觀','衣冠','飛行','天際'],api={};   // R423: api.dress fits the sculpted body
  function model(lod){
    const field=lights[lod],geo=portraits404.take('pilgrim',lod,field)??pilgrimModel404(T,lod);
    if(field){
      if(field.length!==4*geo.attributes.position.count)throw Error('請更新飛行菩薩光照');
      geo.setAttribute('courtLight',new T.BufferAttribute(field,4,true));
    }
    const m=new T.InstancedMesh(buffers406.pack(geo),material,travellers.length);
    m.name='十方菩薩 · '+labels[lod];m.count=0;m.visible=false;
    m.setColorAt(0,colour);m.instanceColor.setUsage(T.DynamicDrawUsage);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.frustumCulled=false;
    scene.add(m);
    if(!lod)visibility.addAir(m);
    const b={m,lod,ids:[]};batches.push(b);api.dress?.(b);return b;
  }
  // Keep the lower levels resident. Attach the close-up to the scene only
  // when needed, even if a desktop has already prepared it in the background.
  const tiers=[null,model(1),model(2),model(3)];
  const per=travellers.length/paths.length;
  for(const [i,tr] of travellers.entries()){
    tr.p=new T.Vector3();tr.s=0;tr.a=0;tr.u=0;tr.vow=0;
    tr.tone=(tr.pa.k*3+i%per+1)%4;tr.seed=(i*.381966%1)*Math.PI*2;
    tr.glow=glowSprite(['#ffcc86','#8adfff','#ffcf64','#ff9fc7'][tr.tone],1.2,1,.38);
    tr.glow.renderOrder=6;scene.add(tr.glow);
  }
  function point(tr,u){
    tr.u=u;tr.pa.cu.getPointAt(u,tr.p);
    tr.s=Math.max(.0001,size*(2.2+4.2*u*u)*Math.min(1,u/.06)*(1-Math.max(0,(u-.9)/.1)**2));
    aim(tr);
  }
  function aim(tr){
    const x=target.x-tr.p.x,z=target.z-tr.p.z;
    tr.a=Math.atan2(x,z);
    tr.incline=Math.atan2(tr.p.y+.781*tr.s-target.y,Math.hypot(x,z)-.092*tr.s);
  }
  let origin=0;
  const hero=travellers[9*per];hero.tone=0;
  function sample(t){
    for(const tr of travellers)point(tr,((t+origin)*tr.sp+tr.ph)%1);
  }
  function seek(t,offset=0){
    // Rejoin the same low, long arc across the pools. Leave all relative
    // speeds, intervals and the arrival at the sanctuary unchanged.
    origin=offset-t;sample(t);
  }
  function draw(eye){
    for(const {m} of batches)m.count=0;
    const zoom=Math.max(1,Math.min(6,.625/Math.tan(camera.fov*Math.PI/360)))*budget404.distance;
    for(const [i,tr] of travellers.entries()){
      const {p,s,a,glow}=tr;
      glow.position.copy(p);glow.position.y+=.419*s;
      const distance=glow.position.distanceTo(eye)/s;
      glow.scale.setScalar(2.73*s);
      glow.material.opacity=.332*Math.min(1,s)*Math.min(1,Math.max(0,(distance-2.4)*.082));
      glow.visible=glow.material.opacity>.009;
      const d=distance/zoom;
      const lod=d<4.37&&!budget404.quick?0:d<9.8?1:d<31.5?2:3;
      const {m,ids}=tiers[lod]??(tiers[lod]=model(lod));
      const j=m.count++;ids[j]=i;
      pos.position.copy(p);pos.rotation.y=a;pos.scale.setScalar(s);pos.updateMatrix();
      m.setMatrixAt(j,pos.matrix);
      m.setColorAt(j,colour.setRGB(tr.tone+4*tr.vow,tr.seed,tr.incline));
    }
    for(const {m} of batches)if(m.visible=m.count>0){
      m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;
    }
  }
  // A second portrait follows an existing high descent. Rephasing is
  // useful on compact hardware, which has half the travelling seats.
  const pensive=travellers[per-1],arrival=(.75-pensive.ph)/pensive.sp;
  sample(0);
  return Object.assign(api,{batches,tiers,travellers,pensive,arrival,hero,size,target,seek,sample,draw,aim});
}
