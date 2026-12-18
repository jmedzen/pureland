// One model and light field per colour. Each level is a single draw
// with an independent pair of feet and a robe movement for each instance.
TEXT.padma404={t:'即以食時，還到本國，飯食經行。',s:TEXT.rain.s,place:'蓮池經行'};
const padma404=await (async function(T,day){
  const actors=[],o=new T.Object3D(),point={};
  const {sin,cos,max,min,hypot,PI}=Math;
  const effects=footlight405(T,WALK.walkers.length),batches=[];
  const specs=[
    ['白衣觀音','padmablue',padmablueBlob404,padmablueModel404],
    ['紅衣觀音','padma',padmaBlob404,padmaModel404]
  ];
  const styles=await Promise.all(specs.map(async ([title,key,blob,build],index)=>{
    const blue=index===0,material=devaLight404(T,day,true);
    material.defines.MAITREYA404=1;
    material.defines.PADMA404=1;
    if(blue)material.defines.BLUE_PADMA404=1;
    const lights=await figureField404(T,material,blob,title);
    const tiers=Array(4).fill(null);
    const count=WALK.walkers.filter(w=>(w.padma==='blue')===blue).length;
    function load(lod){
      if(tiers[lod])return tiers[lod];
      const field=lights[lod];
      const g=portraits404.take(key,lod,field)??build(T,lod);
      if(field){
        if(field.length!==g.attributes.position.count*4)throw Error(title+'光照網格不符');
        g.setAttribute('courtLight',new T.BufferAttribute(field,4,true));
      }
      for(const name of ['footA405','footB405','gait405']){
        g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage));
      }
      const mesh=new T.InstancedMesh(buffers406.pack(g),material,count);
      mesh.name=title+' · '+['近觀','瓔珞','經行','遠景'][lod];
      mesh.visible=false;mesh.count=0;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.boundingSphere=new T.Sphere();
      scene.add(mesh);tiers[lod]=mesh;batches.push(mesh);
      visibility.addWalk(mesh);
      return mesh;
    }
    return {title,key,blue,tiers,material,load};
  }));
  for(const w of WALK.walkers){
    const pair=()=>[new T.Vector4(),new T.Vector4()];
    actors.push({...styles[w.padma==='blue'?0:1],w,p:new T.Vector3(),a:0,s:w.H*1.727,
      steps:pair(),contacts:pair(),gait:new T.Vector4(),lod:-1,slot:-1});
  }
  // The dual view follows the live midpoint; the individual views keep
  // the original faces and work even while the two turn a corner.
  const leaders=actors.slice(0,2);
  const centre={p:new T.Vector3(),a:0,s:(leaders[0].s+leaders[1].s)/2,gait:new T.Vector4()};
  const relax=t=>t*t*t*(10+t*(-15+6*t));
  function sample(){
    for(const actor of actors){
      const {w,p,s,steps,gait}=actor;
      const a=actor.a=w.yaw,tx=sin(a),tz=cos(a),beat=w.travel/w.stride+.5;
      p.set(w.x,0,w.z);
      const lean=reduceMotion?0:sin(PI*beat);
      gait.set(0,0,.0098*lean,.0061*lean*lean);
      for(let side=0;side<2;side++){
        const foot=steps[side],sign=side?-1:1;
        // The leading foot stays planted over its rosette for one beat.
        // During transfer a quintic arc has zero speed and acceleration at
        // both ends, including when the pair rounds the pool railing.
        const last=side+2*Math.floor((beat-side)/2),swing=max(0,beat-last-1);
        padmaPoint404(w,(last+2*relax(swing))*w.stride,point);
        const lift=sin(PI*swing)**2;
        const x=point.x+point.tz*sign*(.1+.018*lift);
        const z=point.z-point.tx*sign*(.1+.018*lift);
        const u=x-p.x,v=z-p.z;
        const delta=Math.atan2(point.tx*tz-point.tz*tx,point.tx*tx+point.tz*tz);
        const yaw=Math.atan2(point.tx,point.tz);
        foot.set((u*tz-v*tx)/s-sign*68.5/1246,.041*lift,(u*tx+v*tz)/s,.198*sin(PI*2*swing)*lift);
        gait.setComponent(side,delta);
        actor.contacts[side].set(x,lift,z,yaw);
      }
    }
    centre.p.copy(leaders[0].p).lerp(leaders[1].p,.5);centre.a=leaders[0].a;
  }
  const view=new T.Frustum(),worldView=new T.Matrix4(),bounds=new T.Box3();
  function draw(eye){
    effects.begin();
    for(const mesh of batches)mesh.count=0;
    const zoom=max(1,min(4,.625/Math.tan(camera.fov*PI/360)));
    const focused=zoom>1&&eye===camera.position;
    if(focused)view.setFromProjectionMatrix(worldView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const actor of actors){
      const {p,s,a,tiers,lod,load}=actor;
      const distance=hypot(eye.x-p.x,eye.z-p.z,max(0,eye.y-s,p.y-eye.y));
      const radius=s*.265;
      bounds.min.set(p.x-radius,p.y,p.z-radius);
      bounds.max.set(p.x+radius,p.y+1.025*s,p.z+radius);
      const outside=focused&&!view.intersectsBox(bounds);
      const d=outside?max(4,distance/budget404.distance):distance/(zoom*budget404.distance*(LOW?.84:1));
      // Ask for the next tier before it can be seen. Avoid preparing a
      // distant companion at portrait detail merely because a narrow
      // viewing angle is inspecting the near walker.
      if(!tiers[2]&&d<30&&d>=18)portraits404.warmPadma(actor.key,2);
      if(!tiers[1]&&d<23&&d>=7.48)portraits404.warmPadma(actor.key,1);
      if(!outside&&!tiers[0]&&d<11&&d>=3.11)portraits404.warmPadma(actor.key,0);
      const level=distance>192?4:!budget404.quick&&d<(lod===0?3.65:3.11)?0:
        d<(lod===1?8.52:7.48)?1:d<(lod===2?21:18)?2:3;
      actor.lod=level;
      if(level===4){actor.slot=-1;continue;}
      const mesh=load(level),slot=actor.slot=mesh.count++;
      const attrs=mesh.geometry.attributes;
      o.position.copy(p);o.rotation.set(0,a,0);o.scale.setScalar(s);o.updateMatrix();
      mesh.setMatrixAt(slot,o.matrix);
      actor.steps[0].toArray(attrs.footA405.array,slot*4);
      actor.steps[1].toArray(attrs.footB405.array,slot*4);
      actor.gait.toArray(attrs.gait405.array,slot*4);
      effects.emit(actor,distance);
    }
    for(const mesh of batches){
      mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      const attrs=mesh.geometry.attributes;
      for(const buffer of [mesh.instanceMatrix,attrs.footA405,attrs.footB405,attrs.gait405]){
        buffer.needsUpdate=true;
      }
      mesh.computeBoundingSphere();
      mesh.boundingSphere.radius+=.36;
    }
    effects.end();
  }
  sample();
  return {actors,leaders,centre,styles,batches,sample,draw,...effects};
})(THREE,daylight403);
