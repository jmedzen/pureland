// R497. A shader compiled, or a model sent to the graphics card, in the very
// frame that first needs it makes that frame wait. The programs are now built
// side by side before the first picture. The models nearby follow a little at
// a time while the visitor stands or walks, before a turn of the head asks
// for them.
const warm497=(()=>{
  const T=THREE,SHARE=2.5e6,RANGE=LOW?60:900,NEAR=LOW?22:45,ROOM=LOW?46e6:190e6;
  const sent=new WeakSet(),point=new T.Vector3(),none=()=>{};
  const stats={programs:0,models:0,bytes:0,touched:0,held:0};
  let queue=[],wait=40,spent=0,cam=null,small=null;
  const shown=o=>{for(let q=o.parent;q;q=q.parent)if(!q.visible)return false;return true;};
  const each=(o,f)=>{const l=Array.isArray(o.material)?o.material:[o.material];l.forEach((m,i)=>{if(m)f(m,i);});};
  const paints=o=>o.isMesh||o.isPoints||o.isLine||o.isSprite;
  // R502. A graphics driver does its work on a shader in two halves: when it
  // is linked, and again at the first drawing into a given kind of picture.
  // For the largest ones this took seconds, just as the visitor turned his
  // head. Both halves are now done ahead, for the view and for its mirrors. If
  // a model still comes early, it waits a moment out of sight, not the world.
  const LARGE=30000,PLAIN=12000,ready=new WeakMap(),probe=new T.Scene(),tiny=new Map(),urgent=[],calm=[];
  let veil=true,working=0,fence=null,gated=false;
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
  // Draw one triangle of the model into a picture of four points.
  function touch({o,m,i,k,like}){
    like??=k?MIRROR.pond.rt:composer.renderTarget2;
    let dot=tiny.get(like);
    if(!dot||dot.samples!==like.samples){dot?.dispose();
      const {type,format,colorSpace}=like.texture;
      tiny.set(like,dot=new T.WebGLRenderTarget(4,4,{type,format,colorSpace,samples:like.samples,depthBuffer:like.depthBuffer,stencilBuffer:like.stencilBuffer,
        depthTexture:like.depthTexture?new T.DepthTexture(4,4,like.depthTexture.type):null}));}
    const {onBeforeRender,onAfterRender,frustumCulled,count,material,visible}=o,g=o.geometry,{start,count:end}=g.drawRange,at=o.matrixWorldAutoUpdate;
    if(!g?.attributes.position)return;
    o.onBeforeRender=o.onAfterRender=none;o.visible=true;o.frustumCulled=false;o.matrixWorldAutoUpdate=false;o.material=m;
    if(o.isInstancedMesh)o.count=1;
    g.setDrawRange(Array.isArray(material)?g.groups.find(q=>q.materialIndex===i)?.start||0:0,3);
    const before=renderer.getRenderTarget(),clear=renderer.autoClear;cam??=new T.OrthographicCamera();
    probe.matrixWorldAutoUpdate=false;probe.children=[o];
    try{renderer.autoClear=false;renderer.setRenderTarget(dot);renderer.render(probe,cam);}
    finally{
      probe.children=[];renderer.setRenderTarget(before);renderer.autoClear=clear;g.setDrawRange(start,end);
      if(o.isInstancedMesh)o.count=count;
      o.visible=visible;o.frustumCulled=frustumCulled;o.matrixWorldAutoUpdate=at;o.material=material;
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
    const list=census(),first=list.filter(e=>e.near||long(e.m)>LARGE);
    const below=[];UNDER.scene.traverse(o=>{if(paints(o))below.push(o);});
    // The lands inside the canopies are a small world of their own.
    if(landStage410.shown<0)landStage410.build(0);
    const {world,targets}=landStage410,within=[];
    world.traverse(o=>{if(paints(o))each(o,(m,i)=>within.push({o,m,i,k:-1,linked:true}));});
    // A driver that never answers must not hold the door.
    await Promise.race([Promise.all([compile([...new Set(first.map(e=>e.o))]),compile(below,UNDER.scene,UNDER.rt),compile([...new Set(within.map(e=>e.o))],world,targets[0])]).catch(e=>console.warn(e)),
      new Promise(r=>setTimeout(r,20000))]);
    stats.linked=performance.now()-begun;
    for(const e of first)e.linked=true;
    // The shadow map must exist before anything that reads it can be drawn.
    daylight403.update(renderer,camera);
    for(const e of first)if(long(e.m)>LARGE)for(const k of [0,1])touch({...e,k});
    for(const e of list)for(const k of [0,1])if(!(mark(e.m).done&1<<form(e.o)+4*k))calm.push({...e,k});
    // What stands nearest in the list of the scene is asked for first.
    calm.sort((a,b)=>(b.linked?1:0)-(a.linked?1:0)||long(b.m)-long(a.m));
    for(const e of within)for(const like of [targets[2],targets[0]])calm.unshift({...e,like});
    guard();
    // While the door is still closed, as many of the others as fit in a
    // moment. The card tells when it has caught up.
    const gl=renderer.getContext(),end=performance.now()+(LOW?1200:2500);
    while(performance.now()<end){
      for(let n=0;n<6&&calm[0]?.linked;n++)touch(calm.shift());
      const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
      do await new Promise(r=>setTimeout(r,4));while(gl.getSyncParameter(f,gl.SYNC_STATUS)!==gl.SIGNALED&&performance.now()<end);
      gl.deleteSync(f);if(!calm[0]?.linked)break;
    }
    look();
    stats.opened=performance.now()-begun;
  }
  // Is the visitor looking at one place? Then small work goes unnoticed.
  let calmFor=0;const seat=new T.Vector3(),turned=new T.Quaternion();
  function resting(){
    const still=seat.distanceToSquared(camera.position)<1e-4&&Math.abs(turned.dot(camera.quaternion))>1-1e-7;
    seat.copy(camera.position);turned.copy(camera.quaternion);
    return (calmFor=still?Math.max(0,calmFor)+1:Math.min(0,calmFor-1))>6||calmFor%15===-14;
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
    if(fence){
      if(gl.getSyncParameter(fence,gl.SYNC_STATUS)!==gl.SIGNALED)return;
      gl.deleteSync(fence);fence=null;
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
    queue.sort((a,b)=>b[0]-a[0]);
  }
  function spot(o){
    if(!o.isMesh||sent.has(o.geometry)||o.userData.lean481||!shown(o)||!o.geometry.attributes.position)return;
    if(buffers406.waiting(o.geometry))return;
    const far=reach(o);
    if(far<(o.visible?RANGE:NEAR))queue.push([far,o]);
  }
  // R506. Afterwards the scene is gone through a few objects at a time, instead
  // of all of it in one picture every second.
  let round=[],place=0;const found=[];
  function patrol(){
    if(place>=round.length){round.length=place=0;scene.traverse(o=>{round.push(o);});return;}
    for(let n=0;n<48&&place<round.length;n++){
      const o=round[place++];
      if(spent<ROOM)spot(o);
      note(o,found);
    }
    while(found.length){const e=found.pop();for(const k of [0,1])calm.push({...e,k});}
  }
  // Bind the model once, with the plainest material there is, and draw nothing.
  // Only its vertices and faces travel.
  const plain=new T.ShaderMaterial({vertexShader:'void main(){gl_Position=vec4(2.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}'});
  function send(o){
    const {onBeforeRender,onAfterRender,frustumCulled,count,material,visible}=o,g=o.geometry,{start,count:end}=g.drawRange,at=o.matrixWorldAutoUpdate;
    o.onBeforeRender=o.onAfterRender=none;o.visible=true;o.frustumCulled=false;o.matrixWorldAutoUpdate=false;o.material=plain;
    if(o.isInstancedMesh)o.count=0;else g.setDrawRange(0,0);
    const before=renderer.getRenderTarget(),clear=renderer.autoClear,shadow=renderer.shadowMap.autoUpdate;
    small??=new T.WebGLRenderTarget(1,1);cam??=new T.OrthographicCamera();
    try{
      renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;
      renderer.setRenderTarget(small);renderer.render(o,cam);
    }finally{
      renderer.setRenderTarget(before);renderer.autoClear=clear;renderer.shadowMap.autoUpdate=shadow;
      if(o.isInstancedMesh)o.count=count;else g.setDrawRange(start,end);
      o.visible=visible;o.frustumCulled=frustumCulled;o.matrixWorldAutoUpdate=at;o.material=material;
      if(onBeforeRender===T.Object3D.prototype.onBeforeRender)delete o.onBeforeRender;else o.onBeforeRender=onBeforeRender;
      if(onAfterRender===T.Object3D.prototype.onAfterRender)delete o.onAfterRender;else o.onAfterRender=onAfterRender;
    }
  }
  // R505. Things that appear later are made while the visitor rests, one piece
  // to a picture, or now and then on a long walk.
  const later=[()=>beryl478.ahead(),()=>landStage410.study()];let since=0;
  function make(){
    if(!later.length||part496.left||!roam.ready()||++since<(calmFor>12?8:24))return;
    since=0;if(later[0]())later.shift();
  }
  // Models of the next land travel one to a picture, before it is shown.
  const rush=[];
  function soon(list){for(const o of list)for(const g of [o.userData.main,o.userData.light])rush.push([o,g]);}
  function hurry(){
    while(rush.length){
      const [o,g]=rush.shift();if(sent.has(g))continue;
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
    if(!queue.length)patrol();
  }
  return {open,step,stats,soon,get left(){return calm.length+urgent.length+queue.length;}};
})();
