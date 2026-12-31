// R497. A shader compiled, or a model sent to the graphics card, in the very
// frame that first needs it makes that frame wait. The programs are now built
// side by side before the first picture. The models nearby follow a little at
// a time while the visitor stands or walks, before a turn of the head asks
// for them.
const warm497=(()=>{
  const T=THREE,SHARE=2.5e6,RANGE=LOW?60:900,NEAR=LOW?22:45,ROOM=LOW?30e6:part496.gentle?0:40e6;
  const sent=new WeakSet(),point=new T.Vector3(),none=()=>{};
  const stats={programs:0,models:0,bytes:0,touched:0,held:0};
  // R509. This eye sees every layer. The clear things, the canopies of the fruits among them, stand on one
  // of their own and were passed over, so that the first canopy made the picture wait.
  const eye0=()=>{const c=new T.OrthographicCamera();c.layers.enableAll();return c;};
  let queue=[],wait=40,spent=0,cam=null,small=null;
  const shown=o=>{for(let q=o.parent;q;q=q.parent)if(!q.visible)return false;return true;};
  const each=(o,f)=>{const l=Array.isArray(o.material)?o.material:[o.material];l.forEach((m,i)=>{if(m)f(m,i);});};
  const paints=o=>o.isMesh||o.isPoints||o.isLine||o.isSprite;
  // R502. A graphics driver does its work on a shader in two halves: when it
  // is linked, and again at the first drawing into a given kind of picture.
  // For the largest ones this took seconds, just as the visitor turned his
  // head. Both halves are now done ahead, for the view and for its mirrors. If
  // a model still comes early, it waits a moment out of sight, not the world.
  const LARGE=30000,PLAIN=12000,TURN=part496.gentle?6:36,ready=new WeakMap(),probe=new T.Scene(),tiny=new Map(),urgent=[],calm=[];
  let veil=true,working=0,fence=null,gated=false;
  const inMirror=o=>budget404.mirror&&!MIRROR.hide.includes(o)&&!MIRROR.detail.includes(o);
  renderer.domElement?.addEventListener?.('webglcontextlost',()=>{
    fence=null;
    for(const dot of tiny.values())dot.dispose();
    tiny.clear();
  });
  const form=o=>(o.isInstancedMesh?1:0)+(o.instanceColor?2:0),long=m=>m.fragmentShader?.length||0;
  const mark=m=>{let e=ready.get(m);if(!e)ready.set(m,e={done:0,asked:0,at:0});return e;};
  // compile() reads the output of the current target. The scene is drawn into
  // the composer, never straight to the canvas.
  async function compile(list,world=scene,target=composer.renderTarget2){
    const before=renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    let job;
    try{job=renderer.compileAsync({traverse:f=>list.forEach(f),traverseVisible:none},camera,world);}
    finally{renderer.setRenderTarget(before);}
    stats.programs+=list.length;
    await job;
  }
  // R510. All of them at once is a sudden load on the card. A few dozen at a time are ready just as soon.
  async function inTurns(list,...rest){for(let i=0;i<list.length;i+=TURN)await compile(list.slice(i,i+TURN),...rest);}
  // R510. A program only asks how the points of a model are written, not how many there are. Three points in
  // the same writing stand in for it, so that the model itself stays off the card until it is wanted.
  function token(g){
    if(g.morphAttributes?.position)return null;
    const t=g.isInstancedBufferGeometry?new T.InstancedBufferGeometry():new T.BufferGeometry(),rows=new Map();
    if(t.isInstancedBufferGeometry)t.instanceCount=1;
    const cut=(a,n)=>{const b=new a.constructor(n);b.set(a.subarray(0,Math.min(n,a.length)));return b;};
    for(const k in g.attributes){
      const a=g.attributes[k];
      if(a.isInterleavedBufferAttribute){
        let d=rows.get(a.data);
        if(!d){d=a.data.isInstancedInterleavedBuffer?new T.InstancedInterleavedBuffer(cut(a.data.array,a.data.stride),a.data.stride,a.data.meshPerAttribute):new T.InterleavedBuffer(cut(a.data.array,3*a.data.stride),a.data.stride);rows.set(a.data,d);}
        t.setAttribute(k,new T.InterleavedBufferAttribute(d,a.itemSize,a.offset,a.normalized));continue;
      }
      if(!ArrayBuffer.isView(a.array))return null;
      const b=a.isInstancedBufferAttribute?new T.InstancedBufferAttribute(cut(a.array,a.itemSize),a.itemSize,a.normalized,a.meshPerAttribute):new T.BufferAttribute(cut(a.array,3*a.itemSize),a.itemSize,a.normalized);
      if(a.gpuType!==undefined)b.gpuType=a.gpuType;t.setAttribute(k,b);
    }
    if(g.index)t.setIndex(new T.BufferAttribute(new g.index.array.constructor([0,1,2]),1));
    return t;
  }
  const ball=new T.Sphere(new T.Vector3(),1);
  // Draw one triangle of the model into a picture of four points.
  function touch({o,m,i,k,like,job}){
    if(job)job.left--;
    like??=k?MIRROR.pond.rt:composer.renderTarget2;
    let dot=tiny.get(like);
    if(!dot||dot.samples!==like.samples){dot?.dispose();
      const {type,format,colorSpace}=like.texture;
      tiny.set(like,dot=new T.WebGLRenderTarget(4,4,{type,format,colorSpace,samples:like.samples,depthBuffer:like.depthBuffer,stencilBuffer:like.stencilBuffer,
        depthTexture:like.depthTexture?new T.DepthTexture(4,4,like.depthTexture.type):null}));}
    const {onBeforeRender,onAfterRender,frustumCulled,count,material,visible,boundingSphere}=o,own=o.geometry;
    if(!own?.attributes.position)return;
    const stand=token(own),g=stand||own,{start,count:end}=g.drawRange,at=o.matrixWorldAutoUpdate;o.geometry=g;
    if(boundingSphere!==undefined)o.boundingSphere=ball;
    const kids=o.children;o.children=[];
    o.onBeforeRender=o.onAfterRender=none;o.visible=true;o.frustumCulled=false;o.matrixWorldAutoUpdate=false;o.material=m;
    if(o.isInstancedMesh)o.count=1;
    g.setDrawRange(!stand&&Array.isArray(material)?g.groups.find(q=>q.materialIndex===i)?.start||0:0,3);
    const before=renderer.getRenderTarget(),clear=renderer.autoClear;cam??=eye0();
    probe.matrixWorldAutoUpdate=false;probe.children=[o];
    try{renderer.autoClear=false;renderer.setRenderTarget(dot);renderer.render(probe,cam);}
    finally{
      probe.children=[];renderer.setRenderTarget(before);renderer.autoClear=clear;g.setDrawRange(start,end);
      o.geometry=own;stand?.dispose();if(boundingSphere!==undefined)o.boundingSphere=boundingSphere;
      if(o.isInstancedMesh)o.count=count;
      o.children=kids;o.visible=visible;o.frustumCulled=frustumCulled;o.matrixWorldAutoUpdate=at;o.material=material;
      if(onBeforeRender===T.Object3D.prototype.onBeforeRender)delete o.onBeforeRender;else o.onBeforeRender=onBeforeRender;
      if(onAfterRender===T.Object3D.prototype.onAfterRender)delete o.onAfterRender;else o.onAfterRender=onAfterRender;
    }
    if(k>=0)mark(m).done|=1<<form(o)+4*k;stats.touched++;
  }
  // Every surface in the world once, in each form it is drawn in.
  function census(){
    const list=[];
    scene.traverse(o=>note(o,list));
    return list;
  }
  function note(o,list){
    if(!paints(o)||o.userData.lean481)return;
    each(o,(m,i)=>{
      const e=mark(m),bit=16<<form(o);
      if((e.seen||0)&bit)return;
      e.seen|=bit;list.push({o,m,i,near:shown(o)&&(o.visible||o.isInstancedMesh)});
    });
  }
  async function open(){
    if(!document.defaultView)return;
    const begun=performance.now();
    // The shafts of the palaces get their glass first, so that it is ready too.
    for(let i=0;i<600&&!liuli455.ready;i++)liuli455.update(0);
    // R509. The canopies that open from the fruits, and the light of every wish, come at any moment.
    const soonest=/^(寶果|寶蓋|應念寶光)/,list=census(),first=list.filter(e=>e.near||(!LOW&&long(e.m)>LARGE)||soonest.test(e.o.name)||soonest.test(e.o.parent?.name));
    const below=[];UNDER.scene.traverse(o=>{if(paints(o))below.push(o);});
    // The lands inside the canopies are a small world of their own.
    // On compact mobile devices, defer building and warming them until resting after entry.
    const within=[],cast=[];let world=null,targets=null;
    const jobs=[inTurns([...new Set(first.map(e=>e.o))]),compile(below,UNDER.scene,UNDER.rt)];
    if(!LOW){
      if(landStage410.shown<0)landStage410.build(0);
      ({world,targets}=landStage410);
      world.traverse(o=>{if(paints(o))each(o,(m,i)=>within.push({o,m,i,k:-1,linked:true}));});
      // Their shadow is drawn with one plain material in place of all the others.
      const {shadow}=landStage410;
      for(const f of [0,1,3]){const e=within.find(e=>form(e.o)===f&&!e.m.transparent);if(e)cast.push({o:e.o,m:shadow.material,i:0,k:-1,like:shadow.target,linked:true});}
      jobs.push(compile([...new Set(within.map(e=>e.o))],world,targets[0]));
    }
    // A driver that never answers must not hold the door.
    await Promise.race([Promise.all(jobs).catch(e=>console.warn(e)),
      new Promise(r=>setTimeout(r,20000))]);
    stats.linked=performance.now()-begun;
    for(const e of first)e.linked=true;
    // The shadow map must exist before anything that reads it can be drawn.
    daylight403.update(renderer,camera);
    for(const e of first)if(long(e.m)>LARGE)for(const k of (!LOW&&inMirror(e.o))?[0,1]:[0])touch({...e,k});
    for(const e of list)for(const k of inMirror(e.o)?[0,1]:[0])if(!(mark(e.m).done&1<<form(e.o)+4*k))calm.push({...e,k});
    // What stands nearest in the list of the scene is asked for first.
    calm.sort((a,b)=>(b.linked?1:0)-(a.linked?1:0)||long(b.m)-long(a.m));
    for(const e of within)for(const like of [targets[2],targets[0]])calm.unshift({...e,like});
    calm.unshift(...cast);
    for(const e of first)if(soonest.test(e.o.name)||soonest.test(e.o.parent?.name))for(const k of (!LOW&&inMirror(e.o))?[0,1]:[0])if(!(mark(e.m).done&1<<form(e.o)+4*k))touch({...e,k});
    guard();
    // While the door is still closed, as many of the others as fit in a
    // moment. The card tells when it has caught up.
    const gl=renderer.getContext(),end=performance.now()+(LOW?250:2500);
    while(performance.now()<end){
      for(let n=0;n<6&&calm[0]?.linked;n++)touch(calm.shift());
      const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
      do await new Promise(r=>setTimeout(r,4));while(!gl.isContextLost()&&gl.isSync(f)&&gl.getSyncParameter(f,gl.SYNC_STATUS)!==gl.SIGNALED&&performance.now()<end);
      if(!gl.isContextLost()&&gl.isSync(f))gl.deleteSync(f);if(!calm[0]?.linked)break;
    }
    look();
    stats.opened=performance.now()-begun;
  }
  // Is the visitor looking at one place? Then small work goes unnoticed.
  // Never trigger synchronous background PSO compiles while actively turning or walking.
  let calmFor=0;const seat=new T.Vector3(),turned=new T.Quaternion();
  function resting(){
    const still=seat.distanceToSquared(camera.position)<1e-4&&Math.abs(turned.dot(camera.quaternion))>1-1e-7;
    seat.copy(camera.position);turned.copy(camera.quaternion);
    return (calmFor=still?Math.max(0,calmFor)+1:Math.min(0,calmFor-1))>12;
  }
  function guard(){
    const draw=renderer.renderBufferDirect;
    renderer.renderBufferDirect=function(c,s,g,m,o,group){
      if(gated&&s===scene&&long(m)>PLAIN){
        const t=renderer.getRenderTarget(),k=t===composer.renderTarget2?0:t===MIRROR.land.rt||t===MIRROR.pond.rt?1:-1;
        if(k>=0){
          const e=mark(m),bit=1<<form(o)+4*k;
          if(!(e.done&bit)){
            const now=performance.now();
            if(!(e.asked&bit)){
              e.asked|=bit;e.at=now;stats.held++;
              urgent.push({o,m,i:Array.isArray(o.material)?o.material.indexOf(m):0,k,linked:!!renderer.properties.get(m).currentProgram});
            }
            if(now-e.at<9000)return;
            e.done|=bit;
          }
        }
      }else if(!gated&&s===scene&&veil){
        const t=renderer.getRenderTarget(),k=t===composer.renderTarget2?0:t===MIRROR.land.rt||t===MIRROR.pond.rt?1:-1;
        if(k>=0)mark(m).done|=1<<form(o)+4*k;
      }
      return draw.call(this,c,s,g,m,o,group);
    };
  }
  // One at a time, and the next only when the graphics card has finished.
  function prepare(){
    const gl=renderer.getContext(),quiet=resting();
    if(gl.isContextLost()){fence=null;return;}
    if(fence){
      if(!gl.isSync(fence))fence=null;
      else if(gl.getSyncParameter(fence,gl.SYNC_STATUS)!==gl.SIGNALED)return;
      else{gl.deleteSync(fence);fence=null;}
    }
    for(const e of urgent)if(!e.linked&&!e.waiting){e.waiting=true;compile([e.o]).catch(none).then(()=>{e.linked=true;});}
    let e=null;
    const i=urgent.findIndex(e=>e.linked);
    if(i>=0)e=urgent.splice(i,1)[0];
    else if(!urgent.length&&quiet){
      while(calm.length&&calm[0].k>=0&&(mark(calm[0].m).done&1<<form(calm[0].o)+4*calm[0].k))calm.shift();
      if(!calm.length)return;
      if(calm[0].linked)e=calm.shift();
      else if(!working){
        const some=calm.filter(e=>!e.linked).slice(0,8);working++;
        compile([...new Set(some.map(e=>e.o))]).catch(none).then(()=>{working--;for(const e of some)e.linked=true;});
      }
    }
    if(!e)return;
    touch(e);
    fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
  }
  function size(g){
    let n=g.index?g.index.array.byteLength:0;
    for(const k in g.attributes){const a=g.attributes[k];n+=(a.array||a.data?.array)?.byteLength||0;}
    return n;
  }
  // How far the nearest copy is from the visitor.
  function reach(o){
    const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();
    const m=o.matrixWorld,whole=o.boundingSphere,s=whole||g.boundingSphere;
    const at=()=>point.applyMatrix4(m).distanceTo(camera.position);
    if(whole||!o.isInstancedMesh){point.copy(s.center);return at()-s.radius*m.getMaxScaleOnAxis();}
    let best=Infinity;const a=o.instanceMatrix.array,n=Math.min(a.length/16,2048);
    for(let i=0;i<n;i++){point.fromArray(a,16*i+12);best=Math.min(best,at()-s.radius*Math.hypot(a[16*i],a[16*i+1],a[16*i+2]));}
    return best;
  }
  // The nearest models that have not been sent yet. Those that only wait for
  // the visitor to come closer are hidden now, and are sent when he is near.
  function look(){
    queue=[];
    scene.traverse(spot);
    queue.sort((a,b)=>a[0]-b[0]);
  }
  function spot(o){
    if(!o.isMesh||sent.has(o.geometry)||o.userData.lean481||!shown(o)||!o.geometry.attributes.position)return;
    if(buffers406.waiting(o.geometry))return;
    const far=reach(o);
    if(!(far<(o.visible?RANGE:NEAR)))return;
    // R510. First what stands close by, then what fills the most of the view for the least weight.
    const r=(o.boundingSphere||o.geometry.boundingSphere).radius,wide=far<12?20-far:Math.min(1,r/(far+1));
    queue.push([wide/(.25+size(o.geometry)/1e6),o]);
  }
  // R506. Afterwards the scene is gone through a few objects at a time, instead
  // of all of it in one picture every second.
  // R522. On compact mobile devices, release GPU VBOs/VAOs of large inactive
  // models far behind the visitor so WebGL buffer VRAM never grows unbounded.
  let round=[],place=0;const found=[];
  function trimMobileGPU(){
    if(!LOW||!document.defaultView||typeof roam==='undefined'||!roam.ready())return;
    const liveG=new Set(),liveA=new Set();
    const keep=g=>{
      if(!g||liveG.has(g))return;
      liveG.add(g);
      if(g.index)liveA.add(g.index);
      for(const k in g.attributes){const a=g.attributes[k];if(a){liveA.add(a);if(a.data)liveA.add(a.data);}}
    };
    for(let i=0;i<round.length;i++){
      const o=round[i];
      if(!o.isMesh||!o.geometry)continue;
      const active=shown(o)&&((o.visible&&(!o.isInstancedMesh||o.count>0))||reach(o)<65);
      if(active)keep(o.geometry);
    }
    UNDER.scene.traverse(o=>{if(o.isMesh&&o.geometry)keep(o.geometry);});
    const tried=new Set();
    for(let i=0;i<round.length;i++){
      const g=round[i].geometry;
      if(!g||liveG.has(g)||tried.has(g)||buffers406.waiting(g))continue;
      tried.add(g);
      const bytes=size(g);
      if(bytes<131072)continue;
      let sharedAttr=false;
      if(g.index&&liveA.has(g.index))sharedAttr=true;
      if(!sharedAttr)for(const k in g.attributes){
        const a=g.attributes[k];
        if(a&&(liveA.has(a)||(a.data&&liveA.has(a.data)))){sharedAttr=true;break;}
      }
      if(sharedAttr)continue;
      const had=renderer.info.memory.geometries;
      g.dispose();
      if(renderer.info.memory.geometries<had){
        sent.delete(g);
        spent=Math.max(0,spent-bytes);
      }
    }
  }
  function patrol(){
    if(place>=round.length){
      if(round.length)trimMobileGPU();
      round.length=place=0;scene.traverse(o=>{round.push(o);});return;
    }
    for(let n=0;n<48&&place<round.length;n++){
      const o=round[place++];
      if(spent<ROOM)spot(o);
      note(o,found);
    }
    while(found.length){const e=found.pop();for(const k of inMirror(e.o)?[0,1]:[0])calm.push({...e,k});}
  }
  // Bind the model once, with the plainest material there is, and draw nothing.
  // Only its vertices and faces travel.
  const plain=new T.ShaderMaterial({vertexShader:'void main(){gl_Position=vec4(2.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}'});
  function send(o){
    const {onBeforeRender,onAfterRender,frustumCulled,count,material,visible,boundingSphere}=o,g=o.geometry,{start,count:end}=g.drawRange,at=o.matrixWorldAutoUpdate;
    if(boundingSphere!==undefined)o.boundingSphere=ball;
    const kids=o.children;o.children=[];
    o.onBeforeRender=o.onAfterRender=none;o.visible=true;o.frustumCulled=false;o.matrixWorldAutoUpdate=false;o.material=plain;
    if(o.isInstancedMesh)o.count=0;else g.setDrawRange(0,0);
    const before=renderer.getRenderTarget(),clear=renderer.autoClear,shadow=renderer.shadowMap.autoUpdate;
    small??=new T.WebGLRenderTarget(1,1);cam??=eye0();
    try{
      renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;
      renderer.setRenderTarget(small);renderer.render(o,cam);
    }finally{
      renderer.setRenderTarget(before);renderer.autoClear=clear;renderer.shadowMap.autoUpdate=shadow;
      if(o.isInstancedMesh)o.count=count;else g.setDrawRange(start,end);
      if(boundingSphere!==undefined)o.boundingSphere=boundingSphere;
      o.children=kids;o.visible=visible;o.frustumCulled=frustumCulled;o.matrixWorldAutoUpdate=at;o.material=material;
      if(onBeforeRender===T.Object3D.prototype.onBeforeRender)delete o.onBeforeRender;else o.onBeforeRender=onBeforeRender;
      if(onAfterRender===T.Object3D.prototype.onAfterRender)delete o.onAfterRender;else o.onAfterRender=onAfterRender;
    }
  }
  // R505. Things that appear later are made while the visitor rests, one piece
  // to a picture, or now and then on a long walk.
  function warmLand(){
    if(landStage410.shown<0)landStage410.build(0);
    const {world,targets,shadow}=landStage410,within=[],cast=[];
    world.traverse(o=>{if(paints(o))each(o,(m,i)=>within.push({o,m,i,k:-1,linked:true}));});
    for(const f of [0,1,3]){const e=within.find(e=>form(e.o)===f&&!e.m.transparent);if(e)cast.push({o:e.o,m:shadow.material,i:0,k:-1,like:shadow.target,linked:true});}
    compile([...new Set(within.map(e=>e.o))],world,targets[0]).catch(none);
    for(const e of within)for(const like of [targets[2],targets[0]])calm.unshift({...e,like});
    calm.unshift(...cast);
    return true;
  }
  const later=[...(LOW?[warmLand]:[]),()=>landStage410.study()];let since=0;
  function make(){
    if(!later.length||part496.left||!roam.ready()||++since<(calmFor>12?8:24))return;
    since=0;if(later[0]())later.shift();
  }
  // R509. Everything under these roots, made ready a piece at a time. `left` falls to zero when it stands.
  function ask(roots){
    const job={left:0},had=new Set();
    for(const r of roots)r?.traverse(o=>{
      if(!paints(o)||!o.geometry?.attributes.position)return;
      if(!sent.has(o.geometry)){job.left++;rush.push([o,o.geometry,job]);}
      each(o,(m,i)=>{for(const k of [0,1]){const bit=1<<form(o)+4*k,key=m.uuid+form(o)+k,e=mark(m);
        if(e.done&bit||had.has(key))continue;had.add(key);
        job.left++;urgent.push({o,m,i,k,job,linked:!!renderer.properties.get(m).currentProgram});}});
    });
    return job;
  }
  // Models of the next land travel one to a picture, before it is shown.
  const rush=[];
  function soon(list){for(const o of list)for(const g of [o.userData.main,o.userData.light])rush.push([o,g]);}
  function hurry(){
    while(rush.length){
      const [o,g,job]=rush.shift();if(job)job.left--;if(sent.has(g))continue;
      sent.add(g);const own=o.geometry,had=renderer.info.memory.geometries;
      o.geometry=g;send(o);o.geometry=own;
      if(renderer.info.memory.geometries!==had)return;
    }
  }
  function step(){
    if(!document.defaultView)return;
    veil=false;gated=true;prepare();make();hurry();
    if(wait-->0)return;
    let left=SHARE;
    while(queue.length&&left>0&&spent<ROOM){
      const [,o]=queue.pop();
      if(sent.has(o.geometry)||!o.parent)continue;
      sent.add(o.geometry);
      // Models that the first pictures have already sent cost nothing.
      const had=renderer.info.memory.geometries;send(o);
      if(renderer.info.memory.geometries===had)continue;
      const n=size(o.geometry);left-=n;spent+=n;stats.bytes+=n;stats.models++;
    }
    if(spent>=ROOM)queue.length=0;
    if(!queue.length)patrol();
  }
  return {open,step,stats,soon,ask,get live(){return gated;},get left(){return calm.length+urgent.length+queue.length;}};
})();
