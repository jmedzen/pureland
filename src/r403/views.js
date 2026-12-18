const daylight403=createDaylight403(THREE,LOW,realm402.top.children[0].material);
const sanctuary403=sanctuaryCraft(THREE,LOW,realm402,daylight403.material);
field404.install(sanctuary403.orchard);
scene.add(sanctuary403.top);
for(const o of realm402.top.children){
  if(o.userData.tree404)continue;
  o.material=daylight403.base;
  if(o!==realm402.top.children[2]&&o!==realm402.top.children[3])daylight403.cast(o);
}
for(const o of sanctuary403.top.children)if(o.userData.casts403)daylight403.cast(o);
for(const o of architecture403){
  daylight403.cast(o);
  daylight403.receive(o.material);
}
const ground404=stone404(THREE,daylight403);
Object.assign(sky.material.uniforms,{uSun403:daylight403.uniforms.uSun403});
sky.material.fragmentShader=atmosphere404+`
  varying vec3 vDir;
  void main(){ gl_FragColor=vec4(vault404(normalize(vDir)),1.); }
`;
const closeups403=(()=>{
  const list=[];
  function view(key,name,sel,desc,eye,look,color){
    const [x,y,z]=eye,[dx,dy,dz]=look.map((n,i)=>n-eye[i]);
    const pitch=Math.atan2(dy,Math.hypot(dx,dz));
    const d={name,x,y:y-EYE,z,yaw:Math.atan2(-dx,-dz),pitch,sel,desc,key};
    const b=document.createElement('button');b.type='button';b.textContent=name;
    b.style.setProperty('--stone',color);
    b.setAttribute('data-view',d.key);b.addEventListener('click',()=>visits402.travel(d));
    document.getElementById('detailStops').appendChild(b);list.push(d);
  }
  const [hx,hz]=window.__HALLS,hs=lecture404.scale;
  const [x,,z,s]=realm402.extras[4];
  // Locate an actual hanging jewel on the near edge of the plant, in either detail mode.
  function canopy(index,placement){
    const [x,y,z,s,a]=placement;
    const local=realm402.top.children[index].userData.fruit;
    const q=local.map(v=>v.clone().applyAxisAngle(new THREE.Vector3(0,1,0),a).multiplyScalar(s))
      .sort((a,b)=>b.z-a.z+.43*(b.x-a.x)-.35*(b.y-a.y))[0];
    const focus=[q.x+x,q.y+y+.13,q.z+z];
    const eye=[focus[0]+.55,focus[1]+.597,focus[2]+1.817];
    return [eye,focus];
  }
  const tree=realm402.groves.find(([a,,b])=>Math.abs(a-x)<17&&b<z&&b>z-15)||realm402.groves[0];
  const lx=6.19,lz=33.869;
  view('lotus','四色蓮華','lotus','青黃赤白・階前水際',[lx+2.405,1.735,lz-1.137],[lx,.332,lz],'#d77e99');
  view('candana','旃檀垂華','candana','岸邊花樹',...canopy(0,realm402.banks[0]),'#76a56f');
  view('fruit','華間寶果','fruit403','枝葉與寶實',...canopy(1,tree),'#c87367');
  view('net','摩尼珠網','net403','簷下鈴鐸',[hx-18*hs,13.23*hs,hz+5*hs],[hx-12*hs,15.2*hs,hz+hs],'#aa83b6');
  view('ceiling','蓮華藻井','openHall','外園閣內',[x,2.23*s,z+2.12*s],[x,4.88*s,z],'#bf9045');
  view('court','寶閣前庭','openHall','琉璃瓦與金縷',[x+6.6,5.1,z+19.2],[x,4.33*s,z],'#40878e');
  return list;
})();
