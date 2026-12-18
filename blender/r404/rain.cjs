// Sample a single instant along the authored walks. The game streams the
// nearest periodic field around the viewer. A linked still also needs the
// sections visible from the other cameras, without overlapping copies.
const assert=require('node:assert/strict');
module.exports=function flowerRain(p,put,views){
  const {THREE:T,camera}=p;
  const flowers=p.window.__flowers.children;
  const old=camera.clone(),groups=new Map(),seen=new Set(),time=2.1;
  const stops=['tree','bridge','crown','bank','spire','portico','rotunda','oculus','loggia','alcove',
    'petal','harp','standards','flowerBanners','flowerWeave','panorama','approach','thrones','guanyinBase','shizhiBase',
    'eastHall','westHall','sanctum','rainFlowers','flowerCanopy','heavenlyCrown','shrine','rails',
    'channels','spring','jewelBird','ponds','plan','avenue','lotus','candana','fruit','net','court'];
  for(const key of ['gallery','gallerySteps','balcony','goldWalk','precinct']){
    if(views.some(v=>v.key===key))stops.push(key);
  }
  camera.aspect=1.6;
  const hue=new T.Color();
  for(const key of stops){
    const d=views.find(q=>q.key===key);
    assert(d,'Unknown walk '+key);
    camera.fov=65;
    camera.position.set(d.x,d.y+1.6,d.z);
    camera.rotation.set(d.pitch,d.yaw,0,'YXZ');
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    p.flowerfall404.update(time,0);
    for(const [batch,m] of flowers.entries()){
      const kind=batch%2,fade=m.geometry.attributes.settling;
      for(let i=0;i<m.count;i++){
        // Leave out the last translucent traces of the dissolving corollas.
        if(fade.getX(i)<.55||fade.getY(i)>.18)continue;
        const a=Array.from(m.instanceMatrix.array.subarray(16*i,16*i+16));
        const key=a.slice(12,15).map(x=>x.toFixed(4)).join(',');
        if(seen.has(key))continue;
        seen.add(key);
        m.getColorAt(i,hue);
        const id=kind+'-'+hue.getHexString();
        if(!groups.has(id))groups.set(id,{kind,rgb:hue.toArray(),sites:[]});
        groups.get(id).sites.push(a);
      }
    }
  }
  camera.copy(old);
  p.flowerfall404.update(time,0);
  // All stations use the near, closed petal profile with complete calyx,
  // gold filaments and pearl anthers, irrespective of web draw distance.
  const smooth=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  assert.equal(groups.size,18,'Two corolla forms in each of the nine tints');
  for(const [id,{kind,rgb,sites}] of [...groups.entries()].sort(([k],[l])=>k.localeCompare(l))){
    const g=flowers[kind].geometry.clone(),{finish,uv}=g.attributes;
    const colours=new Float32Array(finish.count*3);
    const gold=[1.05,.478,.049],pearl=[1,.91,.704],honey=[1.08,.311,.047];
    for(let j=0;j<finish.count;j++){
      const k=finish.getX(j),x=Math.abs(uv.getX(j)),u=uv.getY(j);
      if(k===3||k===4){
        colours.set(k===3?gold:pearl,3*j);
        finish.setX(j,k===3?0:6);
        continue;
      }
      const root=.344*(1-smooth(.05,.62,u)),border=smooth(.842,.99,x);
      const rim=.091*smooth(.74,1,u)+.102*border;
      const vein=.094*(1-smooth(.009,.033,x));
      for(let c=0;c<3;c++){
        const base=rgb[c]*(1-root)+honey[c]*root;
        const enamel=base*(1-rim)+pearl[c]*rim+Math.sqrt(base)*vein;
        const t=k===5?.30+.63*border:.165*border;
        colours[3*j+c]=enamel*(1-t)+gold[c]*t;
      }
      finish.setX(j,k===5?61:60);
    }
    g.setAttribute('jewel',new T.BufferAttribute(colours,3));
    put('flowerRain',(kind?'重瓣天華':'曼陀羅華')+' · '+id.slice(2),g,sites);
  }
};
