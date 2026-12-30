// Keep independent lists for the eye, the two reflected eyes, the light
// atlas and the golden standards under the glass. Every pass starts from the
// complete matrix stream, so an object outside the frame can still cast a
// shadow into it or appear in the pond.
function visibility404(T,plants){
  const sphere=new T.Sphere(),box=new T.Box3(),frustum=new T.Frustum(),view=new T.Matrix4();
  const projection=new T.PerspectiveCamera(),matrix=new T.Matrix4();
  const groups=[],active=[],known=new Set(),planes492=new Float64Array(24);
  let turn492=0,last492='';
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
  function register(items,bounds,pass,prepare=null,tight=null,data=null,runs=null){
    const source=items[0].mesh,n=source.instanceMatrix.count/items[0].step;
    if(!Number.isInteger(n))throw Error('Incomplete instance group '+source.name);
    passes[pass].push({items,source,n,bounds,prepare,tight,data,runs,index:new Uint32Array(n),size:-1});
    if(pass!=='eye')return;
    for(const item of items)known.add(item.mesh);
    const mirror=items.map(i=>stream(i.mesh,i.step));
    register(mirror,bounds,'mirror',prepare,tight,data,runs);
    // No extra buffers until the first high, downward pond view.
    passes.pond.push({pending:items,bounds,prepare,tight,data,runs});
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
    let version=-1,count=0,g,pos,idx,pv,iv,stamp=-1;
    // R492. One wider sphere for every 32 neighbours: a whole run is left out at once.
    const runs=mesh.instanceMatrix.usage===T.StaticDrawUsage&&mesh.instanceMatrix.count>=64?new Float32Array(4*Math.ceil(mesh.instanceMatrix.count/32)):null;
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
      // Nothing moves between the passes of one picture.
      if(stamp!==turn492){mesh.updateWorldMatrix(true,false);stamp=turn492;}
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
      const {x,y,z}=extent,{x:X,y:Y,z:Z}=center,{center:{x:sx,y:sy,z:sz},radius}=g.boundingSphere;
      // Read in place while the batch itself stands at the origin.
      const own=prev.elements.every((v,k)=>v===(k%5?0:1)),source=mesh.instanceMatrix.array;
      for(let i=0,j=0;i<count;i++,j+=10){
        let e=source,o=i*16;
        if(!own){mesh.getMatrixAt(i,matrix);matrix.premultiply(prev);e=matrix.elements;o=0;}
        const a0=e[o],a1=e[o+1],a2=e[o+2],a4=e[o+4],a5=e[o+5],a6=e[o+6],a8=e[o+8],a9=e[o+9],a10=e[o+10],u=e[o+12],v=e[o+13],w=e[o+14];
        const r=radius*Math.sqrt(Math.max(a0*a0+a1*a1+a2*a2,a4*a4+a5*a5+a6*a6,a8*a8+a9*a9+a10*a10))+margin;
        const cx=a0*sx+a4*sy+a8*sz+u,cy=a1*sx+a5*sy+a9*sz+v,cz=a2*sx+a6*sy+a10*sz+w;
        data[j]=cx;data[j+1]=cy;data[j+2]=cz;data[j+3]=r;
        if(batch){
          const k=r+.002;
          box.min.set(cx-k,cy-k,cz-k);box.max.set(cx+k,cy+k,cz+k);batch.union(box);
        }
        // The support of the oriented box on the three world axes.
        const px=a0*X+a4*Y+a8*Z+u,py=a1*X+a5*Y+a9*Z+v,pz=a2*X+a6*Y+a10*Z+w;
        const rx=x*abs(a0)+y*abs(a4)+z*abs(a8)+margin;
        const ry=x*abs(a1)+y*abs(a5)+z*abs(a9)+margin;
        const rz=x*abs(a2)+y*abs(a6)+z*abs(a10)+margin;
        data[j+4]=px-rx;data[j+5]=py-ry;data[j+6]=pz-rz;
        data[j+7]=px+rx;data[j+8]=py+ry;data[j+9]=pz+rz;
      }
      if(runs)for(let k=0,a=0;a<count;k+=4,a+=32){
        const e=Math.min(count,a+32);let X=Infinity,Y=X,Z=X,U=-X,V=-X,W=-X,R=0;
        for(let j=a*10;j<e*10;j+=10){
          if(data[j]<X)X=data[j];if(data[j]>U)U=data[j];if(data[j+1]<Y)Y=data[j+1];if(data[j+1]>V)V=data[j+1];if(data[j+2]<Z)Z=data[j+2];if(data[j+2]>W)W=data[j+2];}
        X=(X+U)/2;Y=(Y+V)/2;Z=(Z+W)/2;
        for(let j=a*10;j<e*10;j+=10)R=Math.max(R,Math.hypot(data[j]-X,data[j+1]-Y,data[j+2]-Z)+data[j+3]);
        runs[k]=X;runs[k+1]=Y;runs[k+2]=Z;runs[k+3]=R*1.0001+.001;
      }
    }
    register([stream(mesh,1)],(i,b)=>{
      b.center.fromArray(data,i*10);b.radius=data[i*10+3];
    },pass,prepare,null,data,runs);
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
  // Each teacher has just two seats, often on opposite sides of the eye.
  // Register both detail levels even when their starting count is zero.
  for(const set of sangha417.sets)if(set.at[0].kind==='teach')
    for(const mesh of set.levels)single(mesh);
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
    if(!m.visible||m.count*(m.geometry.index?.count||m.geometry.attributes.position.count)<20000)return;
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
  const block=3*512,heavy495=60000,ranges495=new WeakMap(),wide495=[],whole495=new WeakSet();
  function clusters(m){
    const g=m.geometry,known=trees.get(m);
    // R495/R511. A model may stand on a lighter index or split into material groups.
    if(known&&known.g===g&&known.index===g.index&&known.groupCount===g.groups.length)return known;
    if(!g.index||g.index.count<heavy495||g.drawRange.start!==0||Number.isFinite(g.drawRange.count))return;
    const ready=ranges495.get(g.index);
    const idx=g.index.array,pos=g.attributes.position.array,parts=ready||[];
    if(!ready){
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
    ranges495.set(g.index,parts);}
    const baseGroups=g.groups.length?g.groups.map(q=>({start:q.start,count:q.count,materialIndex:q.materialIndex})):null;
    const state={m,g,index:g.index,parts,material:m.material,draw:[m.material],bits:new Uint8Array(parts.length),baseGroups,groupCount:g.groups.length};
    trees.set(m,state);
    return state;
  }
  function trim(m,mirror){
    const copies=m.isInstancedMesh?m.count:1;
    if(copies>3||m.userData.lod404>1||whole495.has(m.geometry))return;
    const state=clusters(m);if(!state)return;
    const {parts,bits,g,baseGroups}=state,rigid=shrine.has(m),niche=niches.has(m);
    if(g.drawRange.start!==0||Number.isFinite(g.drawRange.count))return;
    if(!baseGroups&&(g.groups.length||Array.isArray(m.material)))return;
    if(baseGroups&&!Array.isArray(m.material))return;
    state.material=m.material;
    if(!baseGroups)state.draw[0]=m.material;
    bits.fill(0);
    let visible=0;
    for(let i=0;i<copies;i++){
      if(m.isInstancedMesh){m.getMatrixAt(i,matrix);matrix.premultiply(m.matrixWorld);}else matrix.copy(m.matrixWorld);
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
    if(!visible){
      if(m.isInstancedMesh){m.visible=false;m.count=0;}
      else{if(baseGroups)g.clearGroups();g.setDrawRange(0,0);cut.add(state);}
      return;
    }
    let a=0,b=bits.length;
    while(!bits[a])a++;
    while(!bits[b-1])b--;
    const gaps=[];
    // A range split changes instance order when there are two trees.
    // In that case only trim the leading and trailing unobserved runs.
    if(copies===1)for(let j=a;j<b;){
      if(bits[j]){j++;continue;}
      const from=j;
      while(!bits[j])j++;
      if(j-from>=16)gaps.push({from,to:j,len:j-from});
    }
    if(baseGroups){
      if(!gaps.length&&a===0&&b===bits.length)return;
      const spans=[];
      if(gaps.length){
        const remove=gaps.sort((x,y)=>y.len-x.len).slice(0,6).sort((x,y)=>x.from-y.from);
        for(const {from,to} of remove){spans.push([a*block,from*block]);a=to;}
      }
      spans.push([a*block,Math.min(b*block,g.index.count)]);
      g.clearGroups();
      for(const grp of baseGroups){
        const gs=grp.start,ge=gs+grp.count;
        for(const [ra,rb] of spans){
          const s0=Math.max(gs,ra),e0=Math.min(ge,rb);
          if(e0>s0)g.addGroup(s0,e0-s0,grp.materialIndex);
        }
      }
      cut.add(state);
      return;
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
  // R504. The one loop that runs for every copy of everything, five times in a
  // picture. On its own it is compiled once and stays compiled. Inside the long
  // function below it was thrown away and rebuilt while walking, for up to 50 ms.
  // Cached world spheres: six tests, without an object for each copy.
  let moved504=false;const sight504=new Float64Array(4);
  function sift(D,L,index,depth,n,mirror,test,reach,fig,eye,near){
    const F=planes492,v0=sight504[0],v1=sight504[1],v2=sight504[2],v3=sight504[3],W=WATER_Y;
    let size=0,changed=false;
    next:for(let i=0,j=0;i<n;i++,j+=10){
      if(L!==null&&(i&31)===0){
        const a=i>>3,x=L[a],z=L[a+2];let y=L[a+1],r=L[a+3],out=false;
        if(mirror){out=y+r<W;y=W-y;r-=W;}
        for(let k=0;k<24&&!out;k+=4)out=F[k]*x+F[k+1]*y+F[k+2]*z+F[k+3]<-r;
        if(out){i+=31;j+=310;continue;}
      }
      const x=D[j],z=D[j+2];let y=D[j+1],r=D[j+3];
      if(mirror){if(y+r<W)continue;y=W-y;r-=W;}
      let within=true;
      for(let k=0;k<24;k+=4){const d=F[k]*x+F[k+1]*y+F[k+2]*z+F[k+3];if(d<-r)continue next;if(d<0)within=false;}
      if(test){
        // The box of the real height, against the same planes.
        const x0=D[j+4],z0=D[j+6],x1=D[j+7],z1=D[j+9];let y0=D[j+5],y1=D[j+8];
        if(mirror){
          if(y1<W)continue;
          // Keep the full mirrored frustum for independently moving tiers
          // near a bank. Their coarse boxes do not track the reflected tip
          // of every ornament when the view just skims the surface.
          if(reach!==null&&!within504(reach,x0,y0,z0,x1,y1,z1))continue;
          const a=y0;y0=2*W-y1;y1=-a;
        }
        if(!within||mirror)for(let k=0;k<24;k+=4)if(F[k]*(F[k]>0?x1:x0)+F[k+1]*(F[k+1]>0?y1:y0)+F[k+2]*(F[k+2]>0?z1:z0)+F[k+3]<0)continue next;
      }
      if(fig!==null&&behindArch(fig,i,eye,near))continue;
      if(depth!==null)depth[size]=-(v0*x+v1*y+v2*z+v3)-r;
      if(index[size]!==i)changed=true;
      index[size++]=i;
    }
    moved504=changed;
    return size;
  }
  function within504(reach,x0,y0,z0,x1,y1,z1){box.min.set(x0,y0,z0);box.max.set(x1,y1,z1);return reach(box);}
  function begin(pass='eye',cam=camera,covers=null){
    last492=pass;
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
    // R492. The six planes laid out flat, for the plain loop below.
    const F=planes492;frustum.planes.forEach(({normal:n,constant},k)=>{F[4*k]=n.x;F[4*k+1]=n.y;F[4*k+2]=n.z;F[4*k+3]=constant;});
    const v=cam.matrixWorldInverse.elements;
    sight504[0]=v[2];sight504[1]=v[6];sight504[2]=v[10];sight504[3]=v[14];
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
      const D=g.data;
      if(D){
        size=sift(D,g.runs,index,slim?g.depth:null,n,mirror,!!(source.boundingSphere||halls.has(source)),source.userData.cull404?null:covers,fig||null,cam.position,near);
        changed=moved504;
      }else for(let i=0;i<n;i++){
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
          ids=part.keep;kept=part.size;moved=part.fresh||!item.split;item.split=true;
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
        if(pass!=='sun'&&!below&&mesh.count<4)trim(mesh,mirror);
      }
    }
    if(pass==='eye'||mirror){
      // R495. Whole pavilions, canals and halls drawn as one model lose the runs behind the eye too.
      for(const m of wide495)if(m.visible&&m.parent?.visible)trim(m,mirror);
      distant406.begin(cam,mirror);
    }
  }
  function end(){
    if(last492==='eye')turn492++;
    distant406.end();lean481.end();
    while(hidden.length)hidden.pop().visible=true;
    for(const {m,g,material,baseGroups} of cut){
      m.material=material;g.clearGroups();
      if(baseGroups)for(const q of baseGroups)g.addGroup(q.start,q.count,q.materialIndex);
      g.setDrawRange(0,Infinity);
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
  // R500/R511. While the visitor stands still, only a slow glow moves on the pillars
  // below. Redrawing every fourth still frame keeps the slow breathing smooth at quarter cost.
  const calm=(a,b)=>{for(let i=0;i<16;i++)if(Math.abs(a[i]-b[i])>4e-4)return false;return true;};
  const stood=new T.Matrix4(),lens500=new T.Matrix4(),size500=new T.Vector2();let stillUnder=0;
  UNDER.render=()=>{
    renderer.getDrawingBufferSize(size500);
    const same=UNDER.on.value&&calm(stood.elements,camera.matrixWorld.elements)&&lens500.equals(camera.projectionMatrix)&&UNDER.scr.value.x===1/size500.x;
    if(same&&++stillUnder<4)return;
    stillUnder=0;stood.copy(camera.matrixWorld);lens500.copy(camera.projectionMatrix);
    try{begin('below');underwater();}finally{end();}
  };
  function gather(){
    // A run left out for one model would be missing from every other model on
    // the same surface. Those, and the statues lent to 丈六金身, stay whole.
    const uses=new Map();
    scene.traverse(o=>{if(o.isMesh)uses.set(o.geometry,(uses.get(o.geometry)||0)+1);});
    for(const [g,n] of uses)if(n>1)whole495.add(g);
    for(const h of holy)h.grp.traverse(o=>{if(o.isMesh)whole495.add(o.geometry);});
    scene.traverse(o=>{
      if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!o.geometry.isInstancedBufferGeometry&&o.geometry.index?.count>=heavy495
        &&o.frustumCulled&&!whole495.has(o.geometry))wide495.push(o);
    });
  }
  // Batches outside the static lists: animated flocks, flowers, assemblies.
  function adopt(m){
    if(known.has(m)||m.instanceMatrix.count<1||m.material.vertexShader?.includes('gl_InstanceID')
      ||m.material.vertexShader&&!m.material.vertexShader.includes('instanceMatrix')
      ||Object.values(m.geometry.attributes).some(a=>a.isInstancedBufferAttribute&&(a.count!==m.instanceMatrix.count||a.meshPerAttribute!==1)))return;
    single(m,'eye',.94);
  }
  return {begin,end,groups,passes,adopt,gather,copy,compact,addAir:m=>single(m,'eye',.94),addWalk:m=>single(m,'eye',.36)};
}
const visibility=visibility404(THREE,waterPlants404);
