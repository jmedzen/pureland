// Eight seated musicians in each gallery borrow the lit figure mesh, excluding the
// travelling lotus offering and the nimbus. Index subsets share all the
// vertex buffers, including the light transport baked on the original body.
// The three instrument frames below are in the local coordinates of the lap.
function galleryEnsemble405(T,day,low,plan,finishes){
  const {players,deck}=plan,scale=1.445;
  const frame=[
    {key:'yaogu',label:'鼓',at:[0,.313,.382],turn:[0,Math.PI/2,0],size:.18},
    {key:'konghou',label:'箜篌',at:[-.131,.449,.345],turn:[0,-.39,-.071],size:.263},
    {key:'pipa',label:'琵琶',at:[.009,.465,.283],turn:[0,.083,.891],size:.255}
  ];
  const seatY=deck+.262*scale;
  const anchor=new T.Object3D(),color=new T.Color(),levels=[];
  const source=flight404.tiers[1].m.material;
  const cloth=devaLight404(T,day,true);
  if(source.uniforms.uShine404){
    cloth.uniforms.uShine404=source.uniforms.uShine404;
    cloth.defines.LOCAL_SHINE404=1;
  }
  cloth.name='觀池寶樓 · 天人伎樂';
  cloth.vertexShader=cloth.vertexShader
    .replace('float seed=instanceColor.g;',`
      float mode=floor(instanceColor.g*.125);
      float seed=instanceColor.g-mode*8.;
      if(organ404==15.){
        at.xz*=.893;
        if(at.y<.0)at.y*=.91;
      }
      if(organ404==11.&&at.z<-.084)at.z=-.084+.586*(at.z+.084);
      if(organ404==10.||organ404==12.){
        // The elbow is stationary. The bracelet and the base of the hand
        // take exactly the same displacement at the wrist.
        float side=sign(position.x);
        float hand=organ404==12.?1.:smoothstep(.054,.2,position.z);
        float finger=organ404==12.?1.-smoothstep(.044,.123,abs(position.x)):0.;
        float beat=sin(uTime*(mode<.5?4.4:2.3)+seed+side)*(.012-.006*mode)*(1.-uStill404);
        vec3 shift;
        if(mode<.5)shift=vec3(side*(.088+beat),-.053,.109);
        else if(mode<1.5)shift=side<0.?vec3(-.087,.032,.076+beat):vec3(-.036,.073,.119-beat);
        else shift=side<0.?vec3(-.071,.151,.023):vec3(.072,.014+beat,.062);
        if(mode<.5&&hand>.0){
          float rot=side*hand*1.0472;
          vec2 wrist=vec2(side*.106,.378);
          mat2 turnPalm=mat2(cos(rot),sin(rot),-sin(rot),cos(rot));
          at.xy=turnPalm*(at.xy-wrist)+wrist;
          norm.xy=turnPalm*norm.xy;
          shift.xy=vec2(side*(.029+beat),.011);
        }
        at+=shift*hand;
        at.z-=.011*finger;
      }`)
    .replace('vec3 objectGoal=(uAmitabha404-w[3].xyz)*mat3(w)/scale2;',
      'vec3 objectGoal=vec3(mode==1.?-.056:.0,.448,.517);');
  cloth.fragmentShader=cloth.fragmentShader.replace('gl_FragColor=vec4(max(vec3(.0008),c),1.);',`
    float seatLight=smoothstep(.0,.38,vWorld.y-${deck});
    c*=vec3(.913,.855,.793)*(.549+.451*seatLight);
    c+=albedo*(.057+.127*max(.0,N.y))*vec3(1.,.701,.374);
    gl_FragColor=vec4(max(vec3(.0008),c),1.);`);
  const models=players.map((p,i)=>{
    anchor.position.set(p.x,seatY,p.z);anchor.rotation.y=p.yaw;anchor.scale.setScalar(scale);
    anchor.updateMatrix();
    return {p,i:i%plan.band.length,k:frame.findIndex(f=>f.key===p.ins),matrix:anchor.matrix.clone()};
  });
  function batch(g,m,title){
    const mesh=new T.InstancedMesh(g,m,models.length);
    mesh.name='觀池寶樓 · '+title;
    mesh.count=0;mesh.visible=false;
    mesh.layers.enable(finishes.layer);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);return mesh;
  }
  function make(lod){
    const original=flight404.tiers[lod].m.geometry,g=new T.BufferGeometry();
    for(const [key,attr] of Object.entries(original.attributes))g.setAttribute(key,attr);
    const parts=g.attributes.organ404.array,id=original.index.array,indices=[];
    for(let i=0;i<id.length;i+=3){
      const k=parts[id[i]];
      if(k!==13&&k!==16)indices.push(id[i],id[i+1],id[i+2]);
    }
    g.setIndex(indices);g.boundingSphere=original.boundingSphere.clone();g.boundingSphere.radius+=.24;
    const body=batch(g,cloth,'天人奏樂 · '+lod);
    body.setColorAt(0,color);body.instanceColor.setUsage(T.DynamicDrawUsage);
    const instruments=frame.map(({at,turn,size,label},k)=>{
      const f=skyJewels405(T,lod-1);
      f.part(0);skyMusic405(f,k,false);
      const g=f.geometry(),obj=new T.Object3D();
      obj.position.fromArray(at);obj.rotation.set(...turn);obj.scale.setScalar(size);obj.updateMatrix();
      g.applyMatrix4(obj.matrix);
      return batch(g,finishes.walls,label+' · '+lod);
    });
    return levels[lod]={body,instruments,meshes:[body,...instruments]};
  }
  function update(eye){
    const limit=budget404.distance*Math.min(3.8,.685/Math.tan(camera.fov*Math.PI/360));
    let dirty=false;
    for(const m of models){
      const d=Math.hypot(m.p.x-eye.x,seatY+.611-eye.y,m.p.z-eye.z)/limit;
      const lod=d>94?0:d<3.88&&!low&&!budget404.quick?1:d<(low?9.4:15.65)?2:3;
      if(lod!==m.lod){m.lod=lod;dirty=true;}
    }
    if(!dirty)return;
    for(const l of levels)if(l)for(const mesh of l.meshes)mesh.count=0;
    for(const {lod,k,i,matrix} of models)if(lod){
      const {body,instruments}=levels[lod]??make(lod),instrument=instruments[k];
      const j=body.count++;
      body.setMatrixAt(j,matrix);
      body.setColorAt(j,color.setRGB((i+Math.floor(i/2))%4,k*8+i*.719,.179));
      instrument.setMatrixAt(instrument.count++,matrix);
    }
    for(const l of levels)if(l)for(const m of l.meshes){
      m.visible=m.count>0;
      if(m.visible){
        m.instanceMatrix.needsUpdate=true;
        if(m.instanceColor)m.instanceColor.needsUpdate=true;
        m.computeBoundingSphere();
      }
    }
  }
  return {frame,models,levels,seatY,scale,update};
}
