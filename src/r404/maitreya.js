// Both figures look into the central court. The head, hands and drapery
// of each figure share its own light field and a single draw at any distance.
TEXT.maitreya404={t:'於蓮華上結加趺坐，身如閻浮檀金色。',s:'《佛說觀彌勒菩薩上生兜率天經》',place:'右講堂 · 彌勒菩薩'};
async function installSeated404(T,day,blob,id,title,side,sculpt,makeSeat){
  const [hx,z]=lecture404.site;
  const model={x:side*(hx+2.16*lecture404.scale),y:lecture404.platform+2.4,z,yaw:-side*Math.PI/2,H:8.4};
  const {x,y,H,yaw}=model,seat=makeSeat(T,day,model);
  const material=devaLight404(T,day,true),pose=new T.Object3D();
  material.defines.MAITREYA404=1;
  if(id==='guanyin')material.defines.GUANYIN404=1;
  material.uniforms.uStill404.value=1;
  const lights=await figureField404(T,material,blob,title);
  pose.position.set(x,y,z);pose.rotation.y=yaw;pose.scale.setScalar(H);pose.updateMatrix();
  const tiers=[null,null,null,null];
  function load(lod){
    if(tiers[lod])return tiers[lod];
    const field=lights[lod],g=portraits404.take(id,lod,field)??sculpt(T,lod);
    if(field){
      if(field.length!==4*g.attributes.position.count)throw Error('請更新'+title+'光照 L'+lod);
      g.setAttribute('courtLight',new T.BufferAttribute(field,4,true));
    }
    const mesh=new T.InstancedMesh(buffers406.pack(g),material,1);
    mesh.name=title+' · '+['近觀','衣冠','殿堂','遠景'][lod];
    mesh.setMatrixAt(0,pose.matrix);mesh.computeBoundingSphere();
    mesh.visible=false;
    scene.add(mesh);day.cast(mesh);
    return tiers[lod]=mesh;
  }
  load(3);load(2);
  const song=id==='guanyin';
  const heart=song?glowSprite('#ffdf97',.71,.82,.34):glowSprite('#ffe194',1.17,2.08,.47);
  if(song)heart.position.set(-.0064,.441,.146);
  else heart.position.set(0,.506,.110);
  heart.position.applyMatrix4(pose.matrix);
  scene.add(heart);
  let selected=-1;
  function update(eye){
    seat.update(eye);
    const r=Math.hypot(eye.x-x,eye.z-z,Math.max(0,y-eye.y,eye.y-y-H));
    const zoom=Math.max(1,Math.min(5,.625/Math.tan(camera.fov*Math.PI/360)));
    const d=r/(zoom*budget404.distance*(LOW?.83:1));
    // A hysteresis band prevents alternating resolutions near a threshold.
    const lod=r>285?4:!budget404.quick&&d<(selected===0?18:16)?0:
      d<(selected===1?39:35)?1:d<(selected===2?86:78)?2:3;
    if(selected===lod)return;
    if(tiers[selected])tiers[selected].visible=false;
    if(lod!==4)load(lod).visible=true;
    heart.visible=lod<3;
    selected=lod;
  }
  return {model,tiers,load,update,seat,heart,get lod(){return selected;}};
}
const maitreya404=await installSeated404(THREE,daylight403,maitreyaBlob404,
  'maitreya','彌勒菩薩',1,maitreyaModel404,maitreyaSeat404);
