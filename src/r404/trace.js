// Camera stability is also used by the reconstruction filter. Keep measuring
// it while rays are disabled, without rendering any trace or history pass.
const raySettings404=document.getElementById('settings404');
RT.update=(dt,startedNow)=>{
  // On the landing screen the camera is independent of the player. When
  // settings hold that view still, let the visitor preview the settled rays.
  const preview=!startedNow&&raySettings404.open;
  const k=preview?[camera.position.x,camera.position.z,camera.position.y,camera.rotation.y,camera.rotation.x,camera.fov]:
    [player.x,player.z,player.feet,player.yaw,player.pitch,camera.fov];
  const moved=!RT.last.length||k.some((n,i)=>Math.abs(n-RT.last[i])>(i===2?.004:i===5?.04:.0001));
  RT.last=k;
  RT.stillT=moved?0:RT.stillT+dt;
  const wasStill=RT.still;
  RT.still=RT.force?RT.force==='still':(startedNow||preview)&&RT.stillT>.7;
  if(RT.still&&!wasStill)RT.frames=0;
  RT.calm=Math.max(0,Math.min(1,RT.calm+(RT.still?dt:-3*dt)));
  if(!RT.on){rayLight.enabled=false;return;}
  if(startedNow&&!raySettings404.open&&!RT.still&&RT.live&&!RT.checked){
    RT.fpsN++;RT.fpsT+=dt;
    if(RT.fpsT>3){
      RT.checked=true;
      if(RT.fpsN/RT.fpsT<28)RT.live=false;
    }
  }
  const active=RT.still||RT.live;
  if(active!==rayLight.enabled){
    RT.reset=true;lens404.reset();
    rayLight.enabled=active;
  }
};
