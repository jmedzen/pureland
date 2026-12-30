// The front landing is the same one used by the original children. The
// detail budget is selected per figure, independently of its hall.
async function netPalaces404(T,day,compact,blob){
  const halls=window.__PALACES,kids=[],mats=devaLight404(T,day),batches=[],lights=[];
  const rs=new T.Vector3(0,1,0),q=new T.Quaternion(),scale=new T.Vector3();
  let offset=0;
  if(typeof DecompressionStream!=='undefined'&&blob){
    const bytes=bytes406(blob);
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
    const buffer=await new Response(stream).arrayBuffer();
    offset=44;
    for(const count of new Uint32Array(buffer,0,11)){
      lights.push(new Uint8Array(buffer,offset,4*count));offset+=4*count;
    }
    if(buffer.byteLength-offset!==512*256*3*4)throw Error('妙華宮殿光照資料長度不符');
    const shine=new T.DataArrayTexture(new Uint8Array(buffer,offset),512,256,3);
    shine.magFilter=T.LinearFilter;shine.minFilter=T.LinearMipmapLinearFilter;
    shine.generateMipmaps=true;shine.wrapS=T.RepeatWrapping;shine.needsUpdate=true;
    mats.uniforms.uShine404={value:shine};
    mats.defines.LOCAL_SHINE404=1;
  }
  if(lights.length){
    const list=gates404.batches;
    for(const [i,gate] of [list[0],list[3],list[1],list[4],list.at(-1)].entries()){
      const geometry=gate.o.geometry;
      const data=lights[i+6];
      if(data.length===4*geometry.attributes.position.count)
        geometry.setAttribute('pathLight',new T.BufferAttribute(data,4,true));
      else console.warn('四寶欄楯已更新，請重算光照');
    }
  }
  for(const [index,pl] of halls.entries()){
    for(let k=0;k<(compact?1:2);k++){
      const a=pl.rot+k*Math.PI,d=.5*pl.s;
      const p=pl.p.clone().add(new T.Vector3(Math.sin(a)*d,.02*pl.s,Math.cos(a)*d));
      const sz=.42*pl.s;
      const mani=p.clone().add(new T.Vector3(.204*Math.sin(a),.329,.204*Math.cos(a)).multiplyScalar(sz));
      kids.push({a,sz,p,mani,hall:index});
    }
  }
  function group(palace){
    const placements=palace?halls:kids;
    const sites=placements.map(o=>{
      const s=palace?o.s:o.sz,at=o.p.clone();
      at.y+=s*(palace?.448:.51);
      return {at,scale:s,matrix:new T.Matrix4().compose(o.p,q.setFromAxisAngle(rs,palace?o.rot:o.a),scale.setScalar(s))};
    });
    const bins=[];
    function sculpt(lod){
      const geo=throneDetail404(T,lod,palace);
      const v=lod<3&&lights[2*lod+Number(palace)];
      if(v&&v.length===4*geo.attributes.position.count)geo.setAttribute('courtLight',new T.BufferAttribute(v,4,true));
      else if(v)console.warn('妙華宮殿模型已更新，請重算光照');
      return palace?geo:seatOnly(geo);
    }
    // R431. Lotus seat, aureole and jewel stay; the sculpted figure
    // of the sangha block sits between them and holds the jewel in its lap.
    function seatOnly(geo){
      if(typeof DecompressionStream==='undefined')return geo;
      const part=geo.attributes.organ404.array,id=geo.index.array,list=[],at=geo.attributes.position.array;
      
      for(let i=0;i<id.length;i+=3){
        const k=Math.round(part[id[i]]);
        if(k===15||k===13||k===16)list.push(id[i],id[i+1],id[i+2]);
      }
      for(let i=0;i<part.length;i++)if(Math.round(part[i])===13){at[3*i+1]-=.079;at[3*i+2]-=.062;}
      geo.setIndex(list);
      return geo;
    }
    const middle=sculpt(1);
    for(let lod=0;lod<4;lod++){
      const geo=lod===1?middle:lod===0&&((compact&&!!document.defaultView)||budget404.quick)?
        buffers406.reserve(middle,()=>sculpt(0)):sculpt(lod);
      const m=new T.InstancedMesh(geo,mats,sites.length);
      m.name=(palace?'妙華宮殿 · 雙簷珠閣':'諸天童子 · 摩尼瓔珞')+' · '+lod;
      m.count=0;m.frustumCulled=false;m.userData.cull404=true;
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      scene.add(m);
      if(lod<3)day.cast(m);
      const bucket={m,sites,palace,lod,ids:[],n:0,touched:false};
      bins.push(bucket);batches.push(bucket);
    }
    const cuts=palace?(compact?[3.1,5.7,19,112]:[5.09,9.8,31,150])
      :(compact?[3.92,9,23,119]:[6.5,14,42,169]);
    return (eye,zoom)=>{
      for(const b of bins){b.n=0;b.touched=false;}
      for(let i=0;i<sites.length;i++){
        const {at,scale,matrix}=sites[i],d=at.distanceToSquared(eye)/(scale*scale*zoom);
        // Keep the bell suspension and five fingers in the middle tier.
        // Very small displays need only one of the two high geometry tiers.
        let j=budget404.quick?1:0;
        while(j<4&&d>cuts[j]**2)j++;
        if(palace&&j>1&&at.distanceToSquared(eye)<scale*scale*4.8**2)j=1;
        if(j>=4)continue;
        const b=bins[j];
        if(!j&&!b.n)buffers406.load(b.m.geometry);
        if(b.ids[b.n]!==i){
          b.ids[b.n]=i;b.m.setMatrixAt(b.n,matrix);b.touched=true;
        }
        b.n++;
      }
      for(const b of bins){
        if(b.touched)b.m.instanceMatrix.needsUpdate=true;
        b.m.count=b.n;b.m.visible=b.n>0;
      }
    };
  }
  const children=group(false),buildings=group(true);
  const bells=eaveBells404(T,halls,batches,mats);
  let last=new T.Vector3(1e5,0,0),prev=0,previousMode;
  function update(eye){
    const zoom=Math.max(1,Math.min(5,.388/(Math.tan(camera.fov*Math.PI/360)**2)));
    if(previousMode===budget404.mode&&eye.distanceToSquared(last)<.0025&&Math.abs(prev-zoom)<.12)return;
    previousMode=budget404.mode;
    const magnification=zoom*budget404.distance**2;
    children(eye,magnification);buildings(eye,magnification);
    last.copy(eye);prev=zoom;
  }
  window.__TONGZI=kids;
  return {batches,update,kids,halls,bells};
}
function eaveBells404(T,halls,batches,material){
  const front=batches.filter(b=>b.palace&&b.lod<=1);
  const points=front[0].m.geometry.userData.deva404.pendants;
  const {uSupport404:locations,uPeal404:activation}=material.uniforms;
  for(const [i,{top,height}] of points.entries())locations.value[i].set(top.x,top.y,top.z,height);
  const local=new T.Vector3(),centre=new T.Vector3(),tangent=new T.Vector3(),eye=new T.Vector3();
  const inverse=new T.Matrix4(),up=new T.Vector3(0,1,0);
  // Check only candidate strikes. Trace in the hall frame, under the curved
  // eaves, rather than allowing clicks through a wall or across the roof.
  function hidden(q,p){
    const n=Math.ceil(Math.min(2.13,q.distanceTo(p))*53);
    const step=1/Math.max(n,Math.ceil(q.distanceTo(p)*53));
    for(let i=2;i<n;i++){
      const t=i*step,x=Math.abs(p.x+(q.x-p.x)*t),z=Math.abs(p.z+(q.z-p.z)*t);
      const y=p.y+(q.y-p.y)*t,r=Math.max(x,z);
      if(r<.42&&y>.018&&y<.512||r<.312&&y>=.512&&y<.77||r<.504&&y>-.064&&y<.022)return true;
      if(r>.679||r<.013)continue;
      const row=y>.701;
      const f=((row?.487:.677)-r)/(row?.474:.379);
      if(f<0||f>1)continue;
      const ridge=(row?.756:.51)+(row?.244:.134)*(.33*f+.67*f**2.7)
         +(row?.124:.116)*(Math.min(x,z)/r)**3.84*(1-f)**2;
      if(y>ridge-.029&&y<ridge+.006)return true;
    }
    return false;
  }
  function pick(origin,ell,limit){
    let found=null;
    for(const b of front)for(let j=0;j<b.n;j++){
      const id=b.ids[j],site=b.sites[id],hall=halls[id],s=hall.s;
      if(site.at.distanceToSquared(origin)>27*s*s)continue;
      for(let k=0;k<points.length;k++){
        const {top,height,layer}=points[k],last=activation.value[k];
        local.copy(top).addScaledVector(up,-height);
        const t=simT-last.w;
        if(!reduceMotion&&t>=0&&t<7&&Math.abs(last.x-hall.p.x)+Math.abs(last.y-hall.p.y)+Math.abs(last.z-hall.p.z)<.007){
          const angle=.237*Math.sin(Math.sqrt(9.81/(s*height))*t)*Math.exp(-.804*t);
          tangent.set(top.z,0,-top.x).normalize();
          local.addScaledVector(tangent,height*Math.sin(angle));
          local.y+=height*(1-Math.cos(angle));
        }
        centre.copy(local).applyMatrix4(site.matrix);
        const radius=s*(isTouch?.076:.055);
        const hit=ell(centre.x,centre.y,centre.z,radius,s*(layer?.063:.089),radius,limit);
        if(hit>=limit||hit>5*s)continue;
        eye.copy(origin).applyMatrix4(inverse.copy(site.matrix).invert());
        if(hidden(eye,local))continue;
        found={type:'bell',center:centre.clone(),hit:centre.clone(),scale:s,slot:k,hall:id,t:hit};
        limit=hit;
      }
    }
    return found;
  }
  function strike(hit){
    const loc=halls[hit.hall].p;
    activation.value[hit.slot].set(loc.x,loc.y,loc.z,simT);
  }
  return {pick,strike,points,activation};
}
const TONGZI=await netPalaces404(THREE,daylight403,LOW,votiveLight404);
