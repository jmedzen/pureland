// Only transform the masters. Culling by estate keeps extending the walk
// independent of the number of fine details installed along a colonnade.
function residences404(T,low,daylight,waterMaterial){
  const g=new T.Group(),plans=[],sites=[],batches=[],pools=[],walls=[],chimes=[],lights=[];
  g.name='七寶居舍';
  const mat=new T.Object3D(),vec=(x,y,z)=>new T.Vector3(x,y,z);
  const projects=[rotunda404,loggia404,petalHall404];
  for(const [kind,build] of projects.entries()){
    const plan=palaceKit404(T,kind,low);
    build(plan);plans.push(plan);
    const houses=estates404.all.filter(d=>d.kind===kind);
    for(const h of houses){
      sites.push(h);
      for(const [x,z,r,top,dx,dz,min] of plan.walls){
        const [X,Z]=h.point(x,z);
        walls.push([X,Z,r*h.s,h.y+top*h.s,(h.c*dx+h.n*dz)*h.s,(h.c*dz-h.n*dx)*h.s,h.y+min*h.s]);
      }
      for(const [x,y,z,r] of plan.chimes){
        const [X,Z]=h.point(x,z);
        chimes.push([vec(X,h.y+y*h.s,Z),r*h.s,h]);
      }
      for(const [x,y,z] of plan.lights){
        const [X,Z]=h.point(x,z);lights.push(vec(X,h.y+y*h.s,Z));
      }
      for(const [x,z,r] of h.wells){
        const sheet=new T.Mesh(new T.CircleGeometry(r,80).rotateX(-Math.PI/2),waterMaterial);
        sheet.name=h.name+' · 八功德水';sheet.position.set(x,WATER_Y,z);
        g.add(sheet);MIRROR.hide.push(sheet);pools.push([x,z,r,sheet]);
      }
    }
    for(const {geo,range,transmit,shadow,name,places,far=false} of [...plan.batches,distant404(T,plan)]){
      const where=[],m=new T.InstancedMesh(geo,transmit?daylight.enamel:daylight.material,houses.length*places.length);
      m.name=estates404.names[kind]+' · '+name;
      if(name==='五音弦列')m.material=strings404.harp;
      if(name==='透光琉璃臺面')m.material=galleryGlass.material;
      if(transmit)m.layers.set(1);
      m.userData.cull404=true;m.frustumCulled=false;
      for(const h of houses)for(const [x,y,z,s,a] of places){
        const [X,Z]=h.point(x,z),Y=h.y+y*h.s,rot=a+h.a,w=s*h.s;
        mat.position.set(X,Y,Z);mat.scale.setScalar(w);mat.rotation.y=rot;mat.updateMatrix();
        m.setMatrixAt(where.length,mat.matrix);
        where.push([X,Y,Z,w,rot]);
      }
      g.add(m);
      if(shadow)daylight.cast(m);
      if(range<90||m.material===galleryGlass.material)MIRROR.detail.push(m);
      const matrices=m.instanceMatrix.array.slice();
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      batches.push({m,where,houses,range,far,matrices,n:places.length});
    }
  }
  function update(eye){
    for(const [x,z,r,sheet] of pools)sheet.visible=(eye.x-x)**2+(eye.z-z)**2<160*160;
    for(const {m,matrices,houses,range,n,far} of batches){
      let flags=0;
      for(let i=0;i<houses.length;i++){
        const {x,z,s}=houses[i];
        const dist2=(eye.x-x)**2+(eye.z-z)**2+Math.max(0,eye.y-houses[i].y-16)**2;
        const boundary=(low?64:90)*Math.max(.91,s);
        const fade=Math.min(boundary,range*(low?.78:1));
        if(far?dist2>=boundary*boundary&&dist2<range*range:dist2<fade*fade)flags|=1<<i;
      }
      if(flags===m.userData.nearby)continue;
      m.userData.nearby=flags;
      let count=0;
      for(let i=0;i<houses.length;i++)if(flags&(1<<i)){
        m.instanceMatrix.array.set(matrices.subarray(i*n*16,(i+1)*n*16),count*16);count+=n;
      }
      m.count=count;m.visible=!!count;
      if(count)m.instanceMatrix.needsUpdate=true;
    }
  }
  function well(x,z){
    for(const [cx,cz,r] of pools){
      if(Math.abs(x-cx)>r||Math.abs(z-cz)>r)continue;
      const d=r-Math.hypot(x-cx,z-cz);if(d>.14)return d;
    }
    return canals404.depth(x,z);
  }
  function floor(x,z,h){
    for(const d of sites){
      if(Math.abs(x-d.x)>20*d.s||Math.abs(z-d.z)>20*d.s)continue;
      const plan=plans[d.kind];
      if(plan.floor){
        const [u,v]=d.local(x,z),height=plan.floor(u,v,(h-d.y)/d.s);
        if(height!=null)return d.y+height*d.s;
      }
    }
    return null;
  }
  return {g,plans,sites,batches,pools,lights,walls,chimes,well,floor,update};
}
const houses404=residences404(THREE,LOW,daylight403,water.material);
scene.add(houses404.g);
