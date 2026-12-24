// Flanking water gardens on the processional route. All distances are taken
// from the cuts in the glass plate. Leave the long sides open to bathers.
function sidePools404(T,low,daylight,waterMaterial){
  const f=atelier404(T);
  const {V,PI,au,jade,marble,rod,box,geometry,gold,bright}=f;
  const g=new T.Group(),batches=[],surfaces=[];
  g.name='宮苑 · 功德水';
  function row(name,where,geo,glass=false,detail=false){
    const mesh=new T.InstancedMesh(geo,glass?daylight.enamel:daylight.material,where.length);
    mesh.name=name;mesh.userData.placements=where;
    if(glass)mesh.layers.set(1);
    const temp=new T.Object3D();
    where.forEach(([x,y,z,s,a],i)=>{
      temp.position.set(x,y,z);temp.rotation.y=a;temp.scale.setScalar(s);
      temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);
    });
    mesh.computeBoundingSphere();g.add(mesh);
    if(!detail)daylight.cast(mesh);
    batches.push({mesh,where,detail});
  }
  for(const [x,z,w,h] of estates404.canals){
    const water=new T.Mesh(new T.PlaneGeometry(2*w+.006,2*h+.006).rotateX(-PI/2),waterMaterial);
    water.position.set(x,WATER_Y,z);water.name='宮苑 · 澄水';
    g.add(water);surfaces.push(water);MIRROR.hide.push(water);
  }
  const lengths=new Map();
  for(const [x,z,w,h] of estates404.canals){
    if(!lengths.has(h))lengths.set(h,[]);
    lengths.get(h).push([x,0,z,1,0]);
  }
  const ice='94e2fe',pool='11aaa9';
  for(const [h,where] of lengths){
    const w=estates404.canals[0][2];
    box(V(0,-1.251),2*w+.218,.103,2*h+.22,'e7bc63',marble);
    for(const s of [-1,1]){
      box(V(0,-.602,s*(h+.003)),2*w+.227,1.248,.067,pool,jade);
      box(V(0,.029,s*(h+.067)),2*w+.432,.162,.332,ice,marble,0,.02);
      box(V(s*(w+.007),-.665),.082,1.326,2*h,pool,jade);
      for(let i=0;i<4;i++){
        const r=w-.102-i*.247,y=-.148*i-.061;
        box(V(s*r,y),.279,.143,2*h,i%2?pool:ice,marble,0,.016);
        rod(V(s*(r-.115),y+.07,-h),V(s*(r-.115),y+.07,h),.018,bright,au);
      }
      box(V(s*(w+.132),-.02),.26,.117,2*h,ice,marble,0,.012);
      for(const j of [-1,1])rod(V(s*(w+.146+j*.148),.031,-h),V(s*(w+.146+j*.148),.031,h),.016,gold,au);
    }
    row('宮苑 · 水階 '+h*2,where,geometry());
  }
  function update(eye){
    for(const mesh of surfaces)mesh.visible=mesh.position.distanceToSquared(eye)<210*210;
    const limit=low?37:61;
    for(const {mesh,detail} of batches)mesh.visible=mesh.boundingSphere.center.distanceToSquared(eye)<
      (detail?limit*limit:210*210);
  }
  function depth(x,z){
    if(Math.abs(Math.abs(x-248)-21)>3.31||z> -129+estates404.back||z< -242+estates404.back)return 0;
    for(const [cx,cz,w,h] of estates404.canals){
      const d=Math.min(w-Math.abs(x-cx),h-Math.abs(z-cz));
      if(d>.173)return d;
    }
    return 0;
  }
  return {g,batches,update,depth};
}
const canals404=sidePools404(THREE,LOW,daylight403,water.material);
scene.add(canals404.g);
