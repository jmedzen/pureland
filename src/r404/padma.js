// 經行 • Two existing members of the first procession. Bare feet, carried props
// and materials are all evaluated in the same local frame as their gait.
TEXT.padma404={t:'即以食時，還到本國，飯食經行。',s:TEXT.rain.s,place:'蓮池經行'};
const padma404=await (async function(T,day){
  const actors=[],o=new T.Object3D(),point={};
  const {sin,cos,max,min,hypot,PI}=Math;
  const specs=[
    [WALK.walkers[0],'白衣觀音','padmablue',padmablueBlob404,padmablueModel404],
    [WALK.walkers[2],'紅衣觀音','padma',padmaBlob404,padmaModel404]
  ];
  await Promise.all(specs.map(async ([w,title,key,blob,build],i)=>{
    if(!w.bodhi||!w.padma||w.pl.x||w.pl.z)throw Error('經行位置錯誤');
    const blue=w.padma==='blue',material=devaLight404(T,day,true);
    material.defines.MAITREYA404=1;
    material.defines.PADMA404=1;
    if(blue)material.defines.BLUE_PADMA404=1;
    const steps=[new T.Vector4(),new T.Vector4()],gait=new T.Vector4();
    Object.assign(material.uniforms,{uFeet404:{value:steps},uGait404:{value:gait}});
    const lights=await figureField404(T,material,blob,title);
    const tiers=Array(4).fill(null);
    const actor={title,key,blue,w,tiers,steps,gait,material,p:new T.Vector3(),a:0,s:w.H*1.727,lod:-1};
    function load(lod){
      if(tiers[lod])return tiers[lod];
      const field=lights[lod];
      const g=portraits404.take(key,lod,field)??build(T,lod);
      if(field){
        if(field.length!==g.attributes.position.count*4)throw Error(title+'光照網格不符');
        g.setAttribute('courtLight',new T.BufferAttribute(field,4,true));
      }
      const mesh=new T.InstancedMesh(g,material,1);
      mesh.name=title+' · '+['近觀','瓔珞','經行','遠景'][lod];
      mesh.visible=false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.boundingSphere=new T.Sphere(new T.Vector3(),.69*actor.s);
      // The moving feet have their own small contact shadows. Do not make
      // a moving person invalidate the stationary palace atlas every frame.
      scene.add(mesh);return tiers[lod]=mesh;
    }
    actor.load=load;actors[i]=actor;
  }));
  // Four soft shadows sit on the surface, moving with the precise contact
  // points rather than an oval fixed to the centre of the skirt.
  const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 vUv; varying float vOpacity;
      void main(){
        vUv=uv*2.-1.;vOpacity=instanceColor.r;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 vUv; varying float vOpacity;
      void main(){
        float r=dot(vUv,vUv);
        gl_FragColor=vec4(.112,.06,.115,vOpacity*max(0.,exp(-4.*r)-.0184));
      }`
  }),4);
  shade.name='經行 · 足下柔影';shade.frustumCulled=false;shade.renderOrder=3;
  shade.count=0;shade.setColorAt(0,new T.Color());scene.add(shade);
  const strength=new T.Color();
  const relax=t=>t*t*t*(10+t*(-15+6*t));
  function sample(t){
    shade.count=0;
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
        padmaPoint404(w.lane,(last+2*relax(swing))*w.stride,point);
        const lift=sin(PI*swing)**2;
        const x=point.x+point.tz*sign*(.1+.018*lift);
        const z=point.z-point.tx*sign*(.1+.018*lift);
        const u=x-p.x,v=z-p.z;
        const delta=Math.atan2(point.tx*tz-point.tz*tx,point.tx*tx+point.tz*tz);
        const yaw=Math.atan2(point.tx,point.tz);
        foot.set((u*tz-v*tx)/s-sign*68.5/1246,.041*lift,(u*tx+v*tz)/s,.198*sin(PI*2*swing)*lift);
        gait.setComponent(side,delta);
        o.rotation.set(-PI/2,yaw,0,'YXZ');o.scale.set(.32+.11*lift,.525+.12*lift,1);
        o.position.set(x+.043*point.tx,.009,z+.043*point.tz);o.updateMatrix();
        shade.setMatrixAt(shade.count,o.matrix);
        shade.setColorAt(shade.count++,strength.setScalar(.254-.162*lift));
      }
    }
    shade.instanceMatrix.needsUpdate=true;shade.instanceColor.needsUpdate=true;
  }
  const view=new T.Frustum(),worldView=new T.Matrix4(),bounds=new T.Box3();
  function draw(eye){
    let near=false;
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
      if(lod!==level){
        if(tiers[lod])tiers[lod].visible=false;
        actor.lod=level;
      }
      if(level===4)continue;
      if(distance<32)near=true;
      const mesh=load(level);
      o.position.copy(p);o.rotation.set(0,a,0);o.scale.setScalar(s);o.updateMatrix();
      mesh.setMatrixAt(0,o.matrix);mesh.instanceMatrix.needsUpdate=true;
      mesh.boundingSphere.center.copy(p).y+=s*.5;
      mesh.visible=true;
    }
    shade.visible=near;
  }
  sample(0);
  return {actors,sample,draw,shade};
})(THREE,daylight403);
