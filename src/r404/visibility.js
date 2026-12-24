// Keep independent lists for the eye, the two reflected eyes, the light
// atlas and the golden standards under the glass. Every pass starts from the
// complete matrix stream, so an object outside the frame can still cast a
// shadow into it or appear in the pond.
function visibility404(T,plants){
  const sphere=new T.Sphere(),box=new T.Box3(),frustum=new T.Frustum(),view=new T.Matrix4();
  const projection=new T.PerspectiveCamera(),matrix=new T.Matrix4();
  const groups=[],active=[],known=new Set();
  const passes={eye:groups,mirror:[],pond:[],sun:[],below:[]};
  // Create an independent upload buffer only when a batch first enters this view.
  const copy=a=>a&&new T.InstancedBufferAttribute(new a.array.constructor(a.array.length),a.itemSize,a.normalized).setUsage(T.DynamicDrawUsage);
  function stream(mesh,step){
    const mat=mesh.instanceMatrix,col=mesh.instanceColor;
    // The draw list can differ in the floor, the pond and the main view.
    // Keep every instance's feet and robe in the same slot as its transform.
    const extras=[];
    for(const [key,a] of Object.entries(mesh.geometry.attributes)){
      if(a.isInstancedBufferAttribute){
        if(a.count!==mat.count||a.meshPerAttribute!==1)throw Error('Invalid instance stream '+key);
        extras.push({key,source:a,visible:null,version:-1});
      }
    }
    return {mesh,mat,col,step,visible:null,colours:null,lastMatrix:-1,lastColour:-1,extras};
  }
  function register(items,bounds,pass,prepare=null,tight=null){
    const source=items[0].mesh,n=source.instanceMatrix.count/items[0].step;
    if(!Number.isInteger(n))throw Error('Incomplete instance group '+source.name);
    passes[pass].push({items,source,n,bounds,prepare,tight,index:new Uint32Array(n),size:-1});
    if(pass!=='eye')return;
    for(const item of items)known.add(item.mesh);
    const mirror=items.map(i=>stream(i.mesh,i.step));
    register(mirror,bounds,'mirror',prepare,tight);
    // No extra buffers until the first high, downward pond view.
    passes.pond.push({pending:items,bounds,prepare,tight});
  }
  if(plants.sites){
    const a=plants.sites;
    register(plants.meshes.map(m=>stream(m,m.count/a.length)),(i,b)=>{
      const {x,z,S}=a[i];b.center.set(x,WATER_Y+S*.38,z);
      b.radius=2.69*S+.549;
    },'eye');
  }
  function single(mesh,pass='eye',margin=mesh.userData.tree404?.67:.204){
    if(!mesh.isInstancedMesh||!mesh.instanceMatrix.count||known.has(mesh))return;
    // Cached world bounds. First reject spheres in bulk, then use the actual
    // height of each roof, lily pad, jewel, etc. Their spheres often cross
    // the edge of a mirror even when no part of the model can be seen.
    const prev=new T.Matrix4(),data=new Float32Array(10*mesh.instanceMatrix.count);
    const extent=new T.Vector3(),center=new T.Vector3(),p=new T.Vector3(),abs=Math.abs;
    let version=-1,count=0,g,pos,idx,pv,iv;
    function syncShape(){
      // Quick startup can share the middle tier's attributes. A later
      // upgrade keeps the mesh and sometimes even the geometry object.
      const next=mesh.geometry,a=next.attributes.position,k=next.index;
      if(next===g&&pos===a&&idx===k&&pv===a.version&&iv===k?.version)return;
      const changed=!!g;
      g=next;pos=a;idx=k;pv=a.version;iv=k?.version;
      if(changed||!g.boundingSphere)g.computeBoundingSphere();
      if(changed||!g.boundingBox)g.computeBoundingBox();
      g.boundingBox.getSize(extent).multiplyScalar(.5);
      g.boundingBox.getCenter(center);
      if(changed){
        version=-1;trees.delete(mesh);
        if(mesh.boundingSphere)mesh.computeBoundingSphere();
        if(mesh.boundingBox)mesh.computeBoundingBox();
      }
    }
    syncShape();
    // Only prebound large static streams. Rebuilding a union on every
    // animation tick costs more than testing moving petals individually.
    // A shorter draw count can reuse a box around the complete stream.
    const batch=mesh.instanceMatrix.usage===T.StaticDrawUsage&&mesh.instanceMatrix.count>=24?new T.Box3():null;
    function prepare(mirror){
      syncShape();
      mesh.updateWorldMatrix(true,false);
      if(count>=mesh.count&&version===mesh.instanceMatrix.version&&prev.equals(mesh.matrixWorld)){
        if(!batch||count<24)return;
        box.copy(batch);
        if(mirror){
          const y=box.min.y;
          box.min.y=WATER_Y-box.max.y;box.max.y=WATER_Y-y;
          box.expandByScalar(-WATER_Y);
        }
        return frustum.intersectsBox(box);
      }
      if(batch)batch.makeEmpty();
      version=mesh.instanceMatrix.version;prev.copy(mesh.matrixWorld);count=mesh.count;
      const {x,y,z}=extent;
      for(let i=0,j=0;i<count;i++,j+=10){
        mesh.getMatrixAt(i,matrix);matrix.premultiply(mesh.matrixWorld);
        sphere.copy(g.boundingSphere).applyMatrix4(matrix);
        sphere.center.toArray(data,j);data[j+3]=sphere.radius+margin;
        if(batch){
          sphere.radius+=margin+.002;
          batch.union(sphere.getBoundingBox(box));
        }
        // The support of the oriented box on the three world axes.
        p.copy(center).applyMatrix4(matrix);
        const e=matrix.elements;
        const rx=x*abs(e[0])+y*abs(e[4])+z*abs(e[8])+margin;
        const ry=x*abs(e[1])+y*abs(e[5])+z*abs(e[9])+margin;
        const rz=x*abs(e[2])+y*abs(e[6])+z*abs(e[10])+margin;
        data[j+4]=p.x-rx;data[j+5]=p.y-ry;data[j+6]=p.z-rz;
        data[j+7]=p.x+rx;data[j+8]=p.y+ry;data[j+9]=p.z+rz;
      }
    }
    register([stream(mesh,1)],(i,b)=>{
      b.center.fromArray(data,i*10);b.radius=data[i*10+3];
    },pass,prepare,(i,mirror,covers)=>{
      const j=i*10;
      box.min.fromArray(data,j+4);box.max.fromArray(data,j+7);
      if(mirror){
        if(box.max.y<WATER_Y)return false;
        // Keep the full mirrored frustum for independently moving tiers
        // near a bank. Their coarse boxes do not track the reflected tip
        // of every ornament when the view just skims the surface.
        if(covers&&!mesh.userData.cull404&&!covers(box))return false;
        box.min.y=2*WATER_Y-data[j+8];box.max.y=-data[j+5];
      }
      return frustum.intersectsBox(box);
    });
  }
  // Each niche has a continuous, opaque backing from z=.24 to z=.353
  // across the arch (devaPavilion404). Test the complete silhouette,
  // including moving sleeves, against both ends of this slab in hall space.
  // If both cross-sections of the view cone fit, every ray to this child
  // strikes the backing. Never use this test for reflections or sunlight.
  const figures=new Map(),niches=new Set(),backs=new Uint8Array(TONGZI.halls.length);
  for(const b of TONGZI.batches){
    niches.add(b.m);single(b.m);
    if(!b.palace&&b.lod<2)figures.set(b.m,b);
  }
  function behindArch(batch,i,eye,near){
    const kid=TONGZI.kids[batch.ids[i]];
    if(!backs[kid.hall])return false;
    const {s,p}=TONGZI.halls[kid.hall];
    const sn=Math.sin(kid.a),cs=Math.cos(kid.a);
    const dx=eye.x-p.x,dz=eye.z-p.z;
    const depth=-(sn*dx+cs*dz)/s;
    if((depth-.355)*s<=near)return false;
    const x=Math.abs(cs*dx-sn*dz)/s,y=(eye.y-p.y)/s;
    // Local silhouette, wider than the animated body at every crease.
    // The projection is monotone between the two z faces of its box.
    const a=(depth-.355)/(depth+.72),b=(depth-.238)/(depth+.30);
    return x*(1-a)+.211*a<.212&&x*(1-b)+.211*b<.212
      &&y*(1-a)-.04*a>.006&&y*(1-b)-.04*b>.006
      &&y*(1-a)+.478*a<.449&&y*(1-b)+.478*b<.449;
  }
  for(const {group} of sanctuary403.orchard.groups)for(const m of group)single(m);
  for(const {mesh} of court.batches)if(mesh.instanceMatrix.count>1)single(mesh);
  for(const {o} of gates404.batches)single(o);
  for(const {m} of houses404.batches)single(m);
  // The pair of galleries shares its draws. Leave out the one not in view.
  for(const {mesh} of poolGallery404.batches)single(mesh);
  for(const {mesh} of canals404.batches)single(mesh);
  // The shell still shares its draw calls across the two halls. Even small
  // batches span both sides of the court. Preserve the full sort sphere.
  const halls=new Set(),shrine=new Set();
  const shell=typeof lecture404==='undefined'?{}:lecture404.core;
  for(const mesh of Object.values(shell)){
    if(!mesh?.isInstancedMesh)continue;
    if(!mesh.boundingSphere)mesh.computeBoundingSphere();
    single(mesh,'eye',.04);
  }
  if(typeof lectureCraft404!=='undefined')for(const {mesh} of lectureCraft404.batches){
    halls.add(mesh);single(mesh);
  }
  // Keep the installed seats' independently culled lotus sectors.
  function addShrine(mesh){
    shrine.add(mesh);
    single(mesh,'eye',.04);
  }
  const seated=[maitreya404,guanyin404];
  for(const sitter of seated)for(const {mesh} of sitter.seat.batches)addShrine(mesh);
  if(typeof flight404!=='undefined')for(const {m} of flight404.batches)single(m,'eye',.94);
  for(const {m} of lilies404.batches)single(m);
  // OFFER starts hidden between processions. Register it before the static
  // pass so its first visible frame gets the same treatment as later ones.
  single(OFFER.figs,'eye',.83);
  // Older, fixed seating and architecture also span multiple courtyards.
  // Preserve all per-instance shader attributes, draw order and animation.
  scene.traverse(m=>{
    if(!m.isInstancedMesh||known.has(m)||m.count<2||m.instanceMatrix.usage!==T.StaticDrawUsage)return;
    if(!m.visible||m.count*(m.geometry.index?.count||m.geometry.attributes.position.count)<90000)return;
    if(Object.values(m.geometry.attributes).some(a=>a.isInstancedBufferAttribute))return;
    if(!m.material.vertexShader?.includes('instanceMatrix')||m.material.vertexShader.includes('gl_InstanceID'))return;
    if(m.frustumCulled&&!m.boundingSphere)m.computeBoundingSphere();
    single(m,'eye',.83);
  });
  for(const [source,proxy] of daylight403.pair)if(source.isInstancedMesh&&source.instanceMatrix.count>1)single(proxy,'sun',.5);
  // A sphere around an 80 m shaft is far too broad near the horizon. Test
  // the actual eight-sided capital, foot and jewellery as a box instead.
  for(const m of UNDER.scene.children)if(m.isInstancedMesh){
    const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();
    const bounds=g.boundingBox.clone().expandByScalar(.18);
    register([stream(m,1)],i=>{
      // Matrix columns are translations on a 14-metre lattice.
      box.copy(bounds).translate(sphere.center.fromArray(m.instanceMatrix.array,16*i+12));
    },'below',()=>{});
  }
  function compact(src,dst,ids,len,step){
    const count=step*src.itemSize;
    // Copy contiguous runs, including every petal of each selected lotus.
    for(let i=0,j;i<len;i=j){
      for(j=i+1;j<len&&ids[j]===ids[j-1]+1;j++);
      dst.array.set(src.array.subarray(ids[i]*count,(ids[j-1]+1)*count),i*count);
    }
    dst.clearUpdateRanges();
    if(len)dst.addUpdateRange(0,len*count);
    dst.needsUpdate=true;
  }
  // The suspended canopy, its pendants and the two flower showers are
  // installed after this module. Their initial selection combines real
  // and reflected views. Compact once more for each actual draw.
  let canopy=false;
  const sorted=new Set();
  function installCrown(){
    canopy=true;
    function add(m,margin){sorted.add(m);single(m,'eye',margin*sanctuarySite404.scale);}
    for(const {levels} of floralRoof404.batches)for(const m of levels)add(m,.048);
    // Bound both the moving pearl strings and the ends of the streamers.
    for(const {mesh} of blossomBanners404.batches)add(mesh,6.84);
    add(blossomBanners404.veil.mesh,6.84);
    for(const m of window.__flowers.children){sorted.add(m);single(m,'eye',.083);}
  }
  // A viewer at the trunk or peering into a crown can have a million
  // triangles from the same tree in a single instance. Reject complete
  // runs only; keep every vertex, index, material and visible draw order.
  const trees=new Map(),cut=new Set(),local=new T.Frustum(),clip=new T.Matrix4();
  const block=3*512;
  function clusters(m){
    if(trees.has(m))return trees.get(m);
    const g=m.geometry;
    if(!g.index||g.index.count<300000||g.groups.length||g.drawRange.start!==0||Number.isFinite(g.drawRange.count))return;
    const idx=g.index.array,pos=g.attributes.position.array,parts=[];
    for(let start=0;start<idx.length;start+=block){
      const b=new T.Box3(),end=Math.min(idx.length,start+block);
      let x=Infinity,y=x,z=x,u=-x,v=-x,w=-x;
      for(let j=start;j<end;j++){
        const k=idx[j]*3;
        const a=pos[k],c=pos[k+1],d=pos[k+2];
        if(a<x)x=a;if(a>u)u=a;
        if(c<y)y=c;if(c>v)v=c;
        if(d<z)z=d;if(d>w)w=d;
      }
      b.min.set(x,y,z);b.max.set(u,v,w);parts.push(b);
    }
    const state={m,g,parts,material:m.material,draw:[m.material],bits:new Uint8Array(parts.length)};
    trees.set(m,state);
    return state;
  }
  function trim(m,mirror){
    if(m.count>3||m.userData.lod404>1)return;
    const state=clusters(m);if(!state)return;
    const {parts,bits,g}=state,rigid=shrine.has(m),niche=niches.has(m);
    if(g.groups.length||g.drawRange.start!==0||Number.isFinite(g.drawRange.count)||Array.isArray(m.material))return;
    state.material=state.draw[0]=m.material;
    bits.fill(0);
    let visible=0;
    for(let i=0;i<m.count;i++){
      m.getMatrixAt(i,matrix);matrix.premultiply(m.matrixWorld);
      const e=matrix.elements;
      if(mirror){e[1]*=-1;e[5]*=-1;e[9]*=-1;e[13]=WATER_Y-e[13];}
      local.setFromProjectionMatrix(clip.multiplyMatrices(view,matrix));
      // Apply the same allowance in metres as the instance cull, plus
      // half the distance between reflected images in a shared pass.
      const scale=matrix.getMaxScaleOnAxis();
      // Allow the full local swing as well as the world-space padding.
      // A .268 long pendant at .237 radians sweeps less than .064.
      const pad=(rigid?.04/scale:niche?Math.max(.069,.204/scale):.67/scale)-(mirror?WATER_Y/scale:0);
      for(const p of local.planes)p.constant+=pad;
      for(let j=0;j<bits.length;j++)if(!bits[j]&&local.intersectsBox(parts[j])){bits[j]=1;visible++;}
      if(visible===bits.length)return;
    }
    if(!visible){m.visible=false;m.count=0;return;}
    let a=0,b=bits.length;
    while(!bits[a])a++;
    while(!bits[b-1])b--;
    const gaps=[];
    // A range split changes instance order when there are two trees.
    // In that case only trim the leading and trailing unobserved runs.
    if(m.count===1)for(let j=a;j<b;){
      if(bits[j]){j++;continue;}
      const from=j;
      while(!bits[j])j++;
      if(j-from>=16)gaps.push({from,to:j,len:j-from});
    }
    // At least 8192 culled triangles per additional draw.
    if(gaps.length){
      const remove=gaps.sort((x,y)=>y.len-x.len).slice(0,6).sort((x,y)=>x.from-y.from);
      for(const {from,to} of remove){g.addGroup(a*block,(from-a)*block,0);a=to;}
      g.addGroup(a*block,Math.min(b*block,g.index.count)-a*block,0);
      m.material=state.draw;
    }else{
      if(a===0&&b===bits.length)return;
      g.setDrawRange(a*block,Math.min(b*block,g.index.count)-a*block);
    }
    cut.add(state);
  }
  // The original sculptures each have one depth-only prepass with the
  // identical rigid surface. Keep the pair together. Their halos and
  // alternate installed templates have independent silhouettes.
  const icons=[],hidden=[];
  for(const {grp,body} of holy){
    const prep=grp.children.find(m=>m!==body&&m.geometry===body.geometry&&m.material?.colorWrite===false);
    if(!prep||!body.geometry?.attributes?.aPart)continue;
    const g=body.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    icons.push({grp,body,prep,bounds:g.boundingBox.clone()});
  }
  function iconsInFrame(mirror,covers){
    for(const {grp,body,prep,bounds} of icons){
      if(!grp.visible||!body.visible||!prep.visible)continue;
      body.updateWorldMatrix(true,false);
      box.copy(bounds).applyMatrix4(body.matrixWorld).expandByScalar(.064);
      const keep=!covers||covers(box);
      if(mirror){
        const a=box.min.y;
        box.min.y=2*WATER_Y-box.max.y;box.max.y=-a;
      }
      if(!keep||!frustum.intersectsBox(box)){
        hidden.push(body,prep);body.visible=prep.visible=false;
      }
    }
  }
  function begin(pass='eye',cam=camera,covers=null){
    if(!canopy&&window.__flowers)installCrown();
    // Near tiers are built on demand. Register each once, before its
    // first reflection, regardless of which render pass runs first.
    for(const sitter of seated){
      const figure=sitter.tiers[sitter.lod];
      if(figure&&!shrine.has(figure))addShrine(figure);
    }
    const mirror=pass==='mirror'||pass==='pond',below=pass==='below';
    cam.updateMatrixWorld();
    if(pass==='sun'){
      frustum.setFromProjectionMatrix(view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    }else{
      projection.fov=Math.min(147,cam.fov*(mirror?1.058:1.006));
      projection.near=.003;projection.far=cam.far;projection.aspect=cam.aspect;
      projection.updateProjectionMatrix();
      frustum.setFromProjectionMatrix(view.multiplyMatrices(projection.projectionMatrix,cam.matrixWorldInverse));
    }
    if(!below&&pass!=='sun')iconsInFrame(mirror,covers);
    let near=0;
    if(pass==='eye'){
      // A sample may be at a frustum corner rather than on its axis.
      const t=Math.tan(projection.fov*Math.PI/360);
      near=cam.near*Math.hypot(1,t,t*cam.aspect)+.012;
      backs.fill(0);
      for(const {m,palace,lod,ids} of TONGZI.batches)if(palace&&lod<3&&m.visible)
        for(let i=0;i<m.count;i++)backs[ids[i]]=1;
    }
    lean481.begin(cam,pass);
    const v=cam.matrixWorldInverse.elements;
    for(const g of passes[pass]){
      if(g.pending){
        g.items=g.pending.map(i=>stream(i.mesh,i.step));
        g.source=g.items[0].mesh;g.n=g.source.instanceMatrix.count/g.items[0].step;
        g.index=new Uint32Array(g.n);g.size=-1;g.pending=null;
      }
      const {items,index,source}=g;
      if(!source.visible||!source.parent?.visible||!source.count)continue;
      if(source.instanceMatrix!==items[0].mat)continue;
      const slim=pass!=='sun'&&!below&&lean481.on;
      if(slim)g.depth??=new Float32Array(g.n);
      // Preserve the original object depth used to sort transparent draws.
      if(source===OFFER.figs||sorted.has(source)){
        if(!source.boundingSphere)source.computeBoundingSphere();
      }

      const skip=g.prepare?.(mirror)===false;
      const n=skip?0:g.prepare?source.count:g.n,fig=near&&figures.get(source);
      let size=0,changed=false;
      for(let i=0;i<n;i++){
        g.bounds(i,sphere);
        if(mirror){
          // Cover reflections in both y=0 and y=WATER_Y with one sphere.
          if(sphere.center.y+sphere.radius<WATER_Y)continue;
          sphere.center.y=WATER_Y-sphere.center.y;sphere.radius-=WATER_Y;
        }
        if(below?!frustum.intersectsBox(box):!frustum.intersectsSphere(sphere))continue;
        if(g.tight&&(source.boundingSphere||halls.has(source))&&!g.tight(i,mirror,covers))continue;
        if(fig&&behindArch(fig,i,cam.position,near))continue;
        if(slim)g.depth[size]=-(v[2]*sphere.center.x+v[6]*sphere.center.y+v[10]*sphere.center.z+v[14])-sphere.radius;
        if(index[size]!==i)changed=true;
        index[size++]=i;
      }
      // Keep the paired roofs in their original instance slots. Repacking a
      // single one can change the fine tile shading on a distant eave.
      if(size&&source===shell.roof)continue;
      if(size!==g.size)changed=true;
      g.size=size;
      for(const item of items){
        const {mesh,mat,col,step,extras}=item;
        item.oldCount=mesh.count;item.oldCull=mesh.frustumCulled;item.oldVisible=mesh.visible;
        active.push(item);
        if(!size){mesh.visible=false;mesh.count=0;continue;}
        if(!item.visible){
          item.visible=copy(mat);item.colours=copy(col);
          for(const a of extras)a.visible=copy(a.source);
        }
        const {visible,colours}=item;
        // Distant copies move to a lighter surface. The rest are drawn here.
        const part=slim&&lean481.split(item,index,g.depth,size,g.n);
        let ids=index,kept=size,moved=changed;
        if(part){
          ids=part.keep;kept=part.size;moved=true;item.split=true;
          if(!kept){mesh.visible=false;mesh.count=0;continue;}
        }else if(item.split){moved=true;item.split=false;}
        for(const a of extras){
          if(moved||a.version!==a.source.version){
            compact(a.source,a.visible,ids,kept,step);a.version=a.source.version;
          }
          mesh.geometry.setAttribute(a.key,a.visible);
        }
        if(moved||item.lastMatrix!==mat.version){
          compact(mat,visible,ids,kept,step);item.lastMatrix=mat.version;
        }
        if(col&&(moved||item.lastColour!==col.version)){
          compact(col,colours,ids,kept,step);item.lastColour=col.version;
        }
        mesh.instanceMatrix=visible;mesh.instanceColor=colours;
        mesh.count=kept*step;mesh.frustumCulled=false;
        if(pass!=='sun'&&(mesh.userData.tree404||shrine.has(mesh)||niches.has(mesh)))trim(mesh,mirror);
      }
    }
    if(pass==='eye'||mirror)distant406.begin(cam,mirror);
  }
  function end(){
    distant406.end();lean481.end();
    while(hidden.length)hidden.pop().visible=true;
    for(const {m,g,material} of cut){
      m.material=material;g.clearGroups();g.setDrawRange(0,Infinity);
    }
    cut.clear();
    for(const item of active){
      const {mesh,mat,col,oldCount,oldCull,oldVisible,extras}=item;
      for(const a of extras)mesh.geometry.setAttribute(a.key,a.source);
      mesh.instanceMatrix=mat;mesh.instanceColor=col;mesh.count=oldCount;
      mesh.frustumCulled=oldCull;mesh.visible=oldVisible;
    }
    active.length=0;
  }
  const underwater=UNDER.render;
  UNDER.render=()=>{try{begin('below');underwater();}finally{end();}};
  // Batches outside the static lists: animated flocks, flowers, assemblies.
  function adopt(m){
    if(known.has(m)||m.instanceMatrix.count<1||m.material.vertexShader?.includes('gl_InstanceID')
      ||m.material.vertexShader&&!m.material.vertexShader.includes('instanceMatrix')
      ||Object.values(m.geometry.attributes).some(a=>a.isInstancedBufferAttribute&&(a.count!==m.instanceMatrix.count||a.meshPerAttribute!==1)))return;
    single(m,'eye',.94);
  }
  return {begin,end,groups,passes,adopt,copy,compact,addAir:m=>single(m,'eye',.94),addWalk:m=>single(m,'eye',.36)};
}
const visibility=visibility404(THREE,waterPlants404);
