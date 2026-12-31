// R481 · 輕身. Lean surfaces for whatever is small in the picture.
// Every level is an index list over the model's own vertices, reduced offline
// (bake-lean.cjs), so shading, colour, sway and light maps stay the same data.
// The offline error is projected into pixels of the picture being drawn. A
// level is used only while it moves no edge by more than a fraction of one
// pixel, and each copy in an instanced batch chooses its own level.
const lean481=(()=>{
  const T=THREE,table=new Map(),levels=new WeakMap(),solos=[],twins=[],taken=new WeakSet();
  const stats={models:0,meshes:0,saved:0,extra:0};
  const box=new T.Box3(),lift=new T.Vector3();
  let on=true,pixels=0,limit=0,eye=null,mirror=false,view=null,pruned=false,seenFrames=0;
  // A model is recognised by its size and by a sample of its coordinates.
  // Any change to the generator simply leaves that model at full detail.
  const word=new Float32Array(1),bits=new Uint32Array(word.buffer);
  function sign(g){
    const p=g.attributes.position;if(!p||p.isInterleavedBufferAttribute)return '';
    const a=p.array,n=a.length,step=Math.max(1,Math.floor(n/97));let h=2166136261;
    for(let i=0;i<n;i+=step){word[0]=Math.round(a[i]*4096+.2137);h=Math.imul(h^bits[0],16777619);}
    return p.count+'.'+(g.index?g.index.count:0)+'.'+(h>>>0).toString(36)+g.groups.map(q=>'.'+q.count).join('');
  }
  async function open(payload){
    if(typeof DecompressionStream==='undefined'||!payload)return;
    try{
      const stream=new Blob([bytes406(payload)]).stream().pipeThrough(new DecompressionStream('deflate'));
      const data=new Uint8Array(await new Response(stream).arrayBuffer()),mark=data.indexOf(10);
      const rows=JSON.parse(new TextDecoder().decode(data.subarray(0,mark)));
      // Three byte planes: a triangle strip of small steps compresses well.
      // R523. Retain the compact 3-byte plane slice until a geometry matches, then drop it.
      let at=mark+1;
      for(const [key,list] of rows){
        const out=[];
        for(const [count,error,groups] of list){
          const raw=data.slice(at,at+3*count);at+=3*count;
          out.push({raw,count,error,groups});
        }
        table.set(key,out);
      }
      stats.models=table.size;
    }catch(e){table.clear();console.warn('輕身索引無法使用，保留原模型',e);}
  }
  function decode(raw,count,vertices){
    const out=vertices<65535?new Uint16Array(count):new Uint32Array(count);
    let last=0;
    for(let i=0;i<count;i++){
      const c=raw[i]|(raw[i+count]<<8)|(raw[i+2*count]<<16);
      last+=(c>>>1)^-(c&1);
      if(last<0||last>=vertices)throw Error('lean index');
      out[i]=last;
    }
    return new T.BufferAttribute(out,1);
  }
  // [{index,error,tris}] from fine to coarse, or null.
  function find(g){
    if(!g||!table.size)return null;
    // Glass columns split a building into two materials some time after arrival.
    const old=levels.get(g);
    if(old&&old.index===g.index&&old.groups===g.groups.length&&old.known===table.size)return old.list;
    let list=null;
    const rows=table.get(sign(g));
    if(rows)try{
      list=rows.map(r=>{
        if(!r.index&&r.raw){r.index=decode(r.raw,r.count,g.attributes.position.count);r.raw=null;}
        return {error:r.error,tris:r.count/3,groups:r.groups,index:r.index};
      });
    }catch(e){console.warn(e);}
    levels.set(g,{list,index:g.index,groups:g.groups.length,known:table.size});
    return list;
  }
  // The same vertex streams under another index.
  function shape(base,{index,groups}){
    const g=new T.BufferGeometry();
    for(const [k,a] of Object.entries(base.attributes))g.setAttribute(k,a);
    g.setIndex(index);
    if(groups){let at=0;groups.forEach((n,i)=>{g.addGroup(at,n,base.groups[i].materialIndex);at+=n;});}
    g.boundingBox=base.boundingBox;g.boundingSphere=base.boundingSphere;
    return g;
  }
  // The glass columns and the baked light add their own streams later on.
  function follow(g,base){
    for(const k in base.attributes){
      const a=base.attributes[k];
      if(!a.isInstancedBufferAttribute&&g.attributes[k]!==a)g.setAttribute(k,a);
    }
    return g;
  }
  function begin(cam,pass){
    mirror=pass==='mirror'||pass==='pond';
    const height=renderer.domElement.height||innerHeight*pixelRatio;
    pixels=height*.5*Math.abs(cam.projectionMatrix.elements[5]);
    if(mirror)pixels*=budget404.water;
    const baseErr=budget404.economy?.66:budget404.quick?.57:budget404.balanced?.48:budget404.mode==="high"?.25:.4;
    const err=LOW&&graphics404.pref.mode!=='high'?Math.max(baseErr,.55):baseErr;
    limit=on&&pixels>0?err/pixels:0;
    // R499. A reflection is drawn at half size and then broken up by the water.
    // One of its own pixels is close enough there.
    if(limit)limit*=lean481.scale*(mirror?lean481.echo:1);
    eye=cam;view=cam.matrixWorldInverse.elements;
    if(!mirror){stats.saved=0;stats.extra=0;}
    if(!limit||pass==='sun'||pass==='below')return;
    // R523. On compact browsers, drop unmatched desktop-only table rows once late parts finish arriving.
    if(LOW&&!pruned&&!mirror&&document.defaultView&&typeof part496!=='undefined'&&part496.left===0&&++seenFrames>90){
      pruned=true;
      const used=new Set();
      scene.traverse(o=>{
        if(!o.isMesh)return;
        if(o.geometry)used.add(sign(o.geometry));
        if(o.userData?.base500)used.add(sign(o.userData.base500));
      });
      if(typeof daylight403!=='undefined')for(const [src,px] of daylight403.pair){
        if(src.geometry)used.add(sign(src.geometry));
        if(px.userData?.base500)used.add(sign(px.userData.base500));
      }
      for(const [key,rows] of table){
        if(!used.has(key)&&!rows.some(r=>r.index))table.delete(key);
      }
    }
    // Models drawn once, wherever they stand.
    for(const s of solos){
      const m=s.mesh;
      if(!m.visible||m.geometry!==s.base||!m.parent?.visible)continue;
      const list=find(s.base);
      if(list!==s.list){s.list=list;s.shapes=[];}
      if(!list)continue;
      box.copy(s.base.boundingBox).applyMatrix4(m.matrixWorld);
      const y=mirror?2*WATER_Y-cam.position.y:cam.position.y;
      const d=Math.hypot(Math.max(box.min.x-cam.position.x,0,cam.position.x-box.max.x),
        Math.max(box.min.y-y,0,y-box.max.y),Math.max(box.min.z-cam.position.z,0,cam.position.z-box.max.z));
      const k=pick(s.list,d*.86/m.matrixWorld.getMaxScaleOnAxis(),s.last[+mirror]);
      s.last[+mirror]=k;
      if(!k)continue;
      m.geometry=follow(s.shapes[k]??=shape(s.base,s.list[k-1]),s.base);
      s.used=true;
      if(!mirror)stats.saved+=(s.base.index?s.base.index.count:s.base.attributes.position.count)/3-s.list[k-1].tris;
    }
  }
  // Level 0 is the model itself. A level already in use may stay a little longer.
  function pick(list,reach,last){
    for(let k=list.length;k>0;k--)if(list[k-1].error<=reach*limit*(k<=last?1:.84))return k;
    return 0;
  }
  function end(){
    for(const s of solos)if(s.used){s.mesh.geometry=s.base;s.used=false;}
    for(const t of twins)if(t.visible){t.visible=false;t.count=0;}
  }
  // One batch, one pass. `ids` are the visible copies and `depth` their
  // distance in front of the eye. Returns the copies which stay at level 0.
  function split(item,ids,depth,size,n){
    const {mesh,step}=item;
    let s=item.lean;
    const list0=find(mesh.geometry);
    if(!s||s.base!==mesh.geometry||s.list!==list0){
      const list=list0;
      s=item.lean=list?{base:mesh.geometry,list,last:new Uint8Array(n),level:new Uint8Array(n),parts:list.map(()=>null),
        keep:new Uint32Array(n)}:null;
    }
    if(!s||!limit)return null;
    // The reflections leave some batches out altogether.
    if(mirror&&(MIRROR.detail.includes(mesh)||MIRROR.hide.includes(mesh)))return null;
    const {list,last,level,keep}=s,e=item.mat.array,full=(s.base.index?s.base.index.count:s.base.attributes.position.count)/3;
    const count=s.tally??=new Uint32Array(list.length+1);count.fill(0);
    // The size of a copy which never moves is measured once.
    const still=item.mat.usage===T.StaticDrawUsage;
    if(still&&s.version!==item.mat.version){s.version=item.mat.version;(s.size0??=new Float32Array(n)).fill(-1);}
    const sizes=still?s.size0:null;
    for(let i=0;i<size;i++){
      const id=ids[i];let q=sizes?sizes[id]:-1;
      if(q<0){q=0;for(let j=id*step*16,end=j+step*16;j<end;j+=16)
        q=Math.max(q,e[j]*e[j]+e[j+1]*e[j+1]+e[j+2]*e[j+2],e[j+4]*e[j+4]+e[j+5]*e[j+5]+e[j+6]*e[j+6],e[j+8]*e[j+8]+e[j+9]*e[j+9]+e[j+10]*e[j+10]);
        q=Math.sqrt(q);if(sizes)sizes[id]=q;}
      const k=q>0?pick(list,depth[i]/(q*(s.world??=mesh.matrixWorld.getMaxScaleOnAxis())),last[id]):0;
      last[id]=level[i]=k;count[k]++;
    }
    // Another draw call has to earn its place. A few copies join the finer level.
    let used=0;for(let k=0;k<=list.length;k++)if(count[k])used++;
    const cost=k=>k?list[k-1].tris:full;
    for(let k=list.length;k>0;k--)if(count[k]&&used>1){
      let up=k-1;while(up&&!count[up])up--;
      if(!count[up])continue;
      if(count[k]*step*(cost(up)-cost(k))<2600){
        for(let i=0;i<size;i++)if(level[i]===k)level[i]=up;
        count[up]+=count[k];count[k]=0;used--;
      }
    }
    if(count[0]===size){s.size=-1;return null;}
    for(let k=1;k<=list.length;k++){
      if(!count[k])continue;
      const part=s.parts[k-1]??={ids:new Uint32Array(n),size:-1,mat:-1,col:-1,extras:item.extras.map(()=>-1),
        twin:twin(item,s,k),visible:null,colours:null,streams:null};
      let m=0,changed=false;
      for(let i=0;i<size;i++)if(level[i]===k){if(part.ids[m]!==ids[i])changed=true;part.ids[m++]=ids[i];}
      if(m!==part.size)changed=true;part.size=m;
      const t=part.twin,copy=visibility.copy,compact=visibility.compact;
      follow(t.geometry,s.base);
      if(!part.visible){part.visible=copy(item.mat);part.colours=copy(item.col);part.streams=item.extras.map(a=>copy(a.source));}
      for(const [j,a] of item.extras.entries()){
        if(changed||part.extras[j]!==a.source.version){compact(a.source,part.streams[j],part.ids,m,step);part.extras[j]=a.source.version;}
        t.geometry.setAttribute(a.key,part.streams[j]);
      }
      if(changed||part.mat!==item.mat.version){compact(item.mat,part.visible,part.ids,m,step);part.mat=item.mat.version;}
      if(item.col&&(changed||part.col!==item.col.version)){compact(item.col,part.colours,part.ids,m,step);part.col=item.col.version;}
      t.instanceMatrix=part.visible;t.instanceColor=part.colours;t.count=m*step;t.visible=true;
      t.material=mesh.material;t.renderOrder=mesh.renderOrder;t.layers.mask=mesh.layers.mask;
      // Sorted just behind the nearer copies, so translucent layers keep their order.
      if(!mesh.boundingSphere)mesh.computeBoundingSphere();
      t.boundingSphere.copy(mesh.boundingSphere);
      lift.set(-view[2],-view[6],-view[10]).multiplyScalar(.02*k);t.boundingSphere.center.add(lift);
      if(!mirror){stats.saved+=m*step*(full-list[k-1].tris);stats.extra++;}
    }
    let m=0;s.fresh=false;for(let i=0;i<size;i++)if(!level[i]){if(keep[m]!==ids[i])s.fresh=true;keep[m++]=ids[i];}
    if(m!==s.size)s.fresh=true;s.size=m;
    return s;
  }
  function twin(item,s,k){
    const {mesh}=item,key='lean'+k;
    let t=mesh.userData[key];
    if(t&&t.userData.list!==s.list){t.geometry=shape(s.base,s.list[k-1]);t.userData.list=s.list;}
    if(!t){
      const g=shape(s.base,s.list[k-1]);
      t=new T.InstancedMesh(g,mesh.material,0);t.userData.list=s.list;
      t.name=mesh.name+' · 輕身'+k;t.frustumCulled=false;t.visible=false;t.count=0;
      t.boundingSphere=new T.Sphere();t.matrixAutoUpdate=false;t.matrix=mesh.matrix;t.matrixWorld=mesh.matrixWorld;t.matrixWorldAutoUpdate=false;
      t.raycast=()=>{};t.userData.lean481=mesh;
      for(const f of ['onBeforeRender','onAfterRender'])if(mesh[f]!==T.Object3D.prototype[f])t[f]=(...a)=>mesh[f](...a);
      mesh.parent.add(t);
      mesh.userData[key]=t;twins.push(t);
    }
    return t;
  }
  // Gather what the visibility lists do not already manage.
  // Called again when the second half of the levels has arrived.
  function install(){
    if(!table.size)return;
    const meshes=[];
    scene.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.position&&!o.geometry.isInstancedBufferGeometry&&!o.userData.lean481)meshes.push(o);});
    for(const o of meshes){
      if(taken.has(o)||!find(o.geometry))continue;
      taken.add(o);
      if(o.isInstancedMesh){if(find(o.geometry)){stats.meshes++;if(!Array.isArray(o.material))visibility.adopt(o);}}
      else if(!o.isSkinnedMesh)solo(o);
    }
  }
  function solo(mesh){
    const list=find(mesh.geometry);if(!list)return;
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
    stats.meshes++;
    solos.push({mesh,base:mesh.geometry,list,shapes:[],last:[0,0],used:false});
  }
  return {open,find,shape,sign,begin,end,split,install,solo,stats,table,solos,twins,scale:1,echo:2.5,shade:1,
    get on(){return on;},set on(v){on=v;}};
})();
