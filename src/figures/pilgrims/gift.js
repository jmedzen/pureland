// Copy just the vertices of the flower in the two palms. The independent
// instance needs its own frustum test as soon as the camera follows it away
// from its bearer. The shader, material, light field and normals are shared.
function gift404(T,flight){
  const donor=flight.tiers[1].m,source=donor.geometry;
  const regard=donor.material.uniforms.uRegard404.value;
  const impulses=donor.material.uniforms.uVow404.value;
  const {sin,cos,PI}=Math;
  const span=sanctuarySite404.scale;
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const pivotWeight=smooth((.413-.285)/(.49-.285));
  const axis=new T.Vector3(0,1,0);
  const m=new T.Object3D(),col=new T.Color(),to=new T.Vector3(),from=new T.Vector3();
  const shade=['#ffbc4a','#9cf9e6','#ffaeae'];
  let flowers;
  const lights=[];
  function build(){
    const geo=new T.BufferGeometry(),ids=[],idx=[],map=new Map();
    const organ=source.attributes.organ404;
    for(let i=0;i<organ.count;i++)if(organ.getX(i)===13){
      map.set(i,ids.length);ids.push(i);
    }
    if(source.index){
      for(const i of source.index.array)if(map.has(i))idx.push(map.get(i));
      geo.setIndex(idx);
    }
    for(const [key,a] of Object.entries(source.attributes)){
      const n=a.itemSize,b=new a.array.constructor(ids.length*n);
      for(let j=0;j<ids.length;j++)for(let i=0;i<n;i++)b[j*n+i]=a.array[ids[j]*n+i];
      geo.setAttribute(key,new T.BufferAttribute(b,n,a.normalized));
    }
    geo.computeBoundingSphere();
    geo.boundingSphere.center.sub(new T.Vector3(0,.413,.266));
    flowers=new T.InstancedMesh(geo,donor.material,3);
    flowers.name='奉獻天妙華';flowers.count=0;flowers.visible=false;
    flowers.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for(let j=0;j<3;j++){
      // Negative phase designates a flower in its own frame, no longer
      // affected by the pose of the pilgrim it came from.
      flowers.setColorAt(j,col.setRGB(0,-1,0));
      const halo=glowSprite(shade[j],1.25,1,.3);
      halo.renderOrder=6;halo.visible=false;scene.add(halo);lights.push(halo);
    }
    scene.add(flowers);
  }
  function clear(){
    if(flowers){flowers.visible=false;flowers.count=0;}
    for(const h of lights)h.visible=false;
    for(const v of impulses)v.set(0,0,0);
    for(const v of regard)v.set(0,0,0,0);
  }
  // Same elbow and waist pivots as devalight.js. At lift-off the motion
  // is held for a beat so the pose sampled here is independent of FPS.
  function palm(tr,bow,lift,p){
    const a=-.361*lift,b=(Math.max(-.225,Math.min(.244,tr.incline*.163))+.109*bow)*pivotWeight;
    const y=.345+.068*cos(a)-.209*sin(a)-.341;
    const z=.057+.068*sin(a)+.209*cos(a)-.001;
    p.set(0,.341+y*cos(b)-z*sin(b),.001+y*sin(b)+z*cos(b));
    p.multiplyScalar(tr.s).applyAxisAngle(axis,tr.a).add(tr.p);
    return a+b;
  }
  function present(visitors,now,fade){
    clear();
    for(const [i,item] of visitors.entries()){
      const {tr,rise,seat,flower}=item;
      const u=impulses[i];
      u.set(item.bow,item.lift,rise>=0?1:0);
      if(rise<0){
        item.flowerScale=tr.s;
        palm(tr,u.x,u.y,flower);
        regard[i].set(flower.x,flower.y+.063*tr.s,flower.z,item.attention);
        continue;
      }
      if(!flowers)build();
      if(!item.done){
        item.pitch=palm(tr,1,1,from);
        item.origin.copy(from);
        item.angle=tr.a;item.size=tr.s;
      }
      const p=smooth(rise),open=smooth((rise-.12)/.82);
      // The flower is carried upwards first. It only begins to unfold
      // once there is room to clear the two cupped hands.
      // The flanking seats stand beyond the two front pendants. Turn
      // outwards first and settle in front of each receiver's own hands.
      // In front of the seat as it stands, whatever its size.
      const room=seat.H/(i?17.5:24);
      to.set(seat.x,seat.y+1.56*room,seat.z+(i?13.65:16.8)*room);
      flower.lerpVectors(item.origin,to,p);
      flower.y+=sin(PI*p)*(i?7.2:8.8)*span+sin(PI*smooth(rise*1.6))*.108*item.size;
      flower.x+=(i?item.s*3.42:-2.36)*span*sin(PI*p);
      if(!reduceMotion)flower.y+=open*.117*sin(now*.83+i);
      const scale=(item.size+((i?20:26)*span-item.size)*open)*fade;
      item.flowerScale=scale;
      regard[i].set(flower.x,flower.y+.051*scale,flower.z,item.attention);
      m.position.copy(flower);
      m.rotation.set(item.pitch*(1-p),item.angle+.58*p,0,'YXZ');
      m.scale.setScalar(scale);
      m.updateMatrix();
      flowers.setMatrixAt(flowers.count++,m.matrix);
      const h=lights[i];h.position.copy(flower);h.position.y+=.04*scale;
      h.scale.setScalar(scale*(.578+.051*sin(now*1.81+i)));
      h.material.opacity=.37*open*fade+.25*sin(PI*p);
      h.visible=h.material.opacity>.002;
    }
    if(flowers&&flowers.count){
      flowers.visible=true;flowers.instanceMatrix.needsUpdate=true;
      flowers.computeBoundingSphere();
    }
  }
  return {present,clear,palm,get mesh(){return flowers;}};
}
