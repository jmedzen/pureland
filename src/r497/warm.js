// R497. A shader compiled, or a model sent to the graphics card, in the very
// frame that first needs it makes that frame wait. The programs are now built
// side by side before the first picture. The models nearby follow a little at
// a time while the visitor stands or walks, before a turn of the head asks
// for them.
const warm497=(()=>{
  const T=THREE,SHARE=2.5e6,RANGE=LOW?60:900,NEAR=LOW?22:45,ROOM=LOW?46e6:190e6;
  const sent=new WeakSet(),built=new WeakSet(),point=new T.Vector3(),none=()=>{};
  const stats={programs:0,models:0,bytes:0};
  let queue=[],late=[],rest=0,wait=40,spent=0,cam=null,small=null,busy=false;
  const shown=o=>{for(let q=o.parent;q;q=q.parent)if(!q.visible)return false;return true;};
  const each=(o,f)=>{for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)f(m);};
  const paints=o=>o.isMesh||o.isPoints||o.isLine||o.isSprite;
  // compile() reads the output of the current target. The scene is drawn into
  // the composer, never straight to the canvas.
  async function compile(list){
    const before=renderer.getRenderTarget();
    renderer.setRenderTarget(composer.renderTarget2);
    let job;
    try{job=renderer.compileAsync({traverse:f=>list.forEach(f),traverseVisible:none},camera,scene);}
    finally{renderer.setRenderTarget(before);}
    for(const o of list)each(o,m=>built.add(m));
    stats.programs+=list.length;
    await job;
  }
  // One surface for each material, first those that can be seen at once.
  async function open(){
    if(!document.defaultView)return;
    const first=[],seen=new Set();
    scene.traverse(o=>{
      if(!paints(o))return;
      let fresh=false;each(o,m=>{if(!seen.has(m)){seen.add(m);fresh=true;}});
      if(fresh)(shown(o)&&(o.visible||o.isInstancedMesh)?first:late).push(o);
    });
    // A driver that never answers must not hold the door.
    await Promise.race([compile(first).catch(e=>console.warn(e)),new Promise(r=>setTimeout(r,15000))]);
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
    scene.traverse(o=>{
      if(!o.isMesh||sent.has(o.geometry)||o.userData.lean481||!shown(o)||!o.geometry.attributes.position)return;
      if(buffers406.waiting(o.geometry))return;
      const far=reach(o);
      if(far<(o.visible?RANGE:NEAR))queue.push([far,o]);
    });
    queue.sort((a,b)=>b[0]-a[0]);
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
  function step(){
    if(!document.defaultView||wait-->0)return;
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
    if(!queue.length&&++rest>45){rest=0;if(spent<ROOM)look();
      // What only a wish calls up is compiled in the quiet moments too.
      if(late.length&&!busy&&started){busy=true;compile(late.splice(0,4)).catch(none).then(()=>{busy=false;});}
    }
  }
  return {open,step,stats,get left(){return late.length+queue.length;}};
})();
