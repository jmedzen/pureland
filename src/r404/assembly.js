// Ground seating, in metres. The 48 m street grid has smaller clearings
// inside the balustrades. Reserve whole courts so no tree image, procession,
// pool, or other assembly can occupy the space between a teacher and a row.
// Radii measured on the open flowers, including the tips: 2.96 / 2.19 m.
const assembly404=(()=>{
  const {sin,cos,atan2,PI}=Math;
  const groups=[],slots=[],triads=[],images=[];
  function court(cx,cz,yaw){
    // Keep both ends of the fan equally far from the centre. A low device
    // sees the same teacher and aisle from every approach.
    const reach=13.8,back=(reach*cos(13.25*PI/180)+2.16-2.95)/2;
    const x=cx-back*sin(yaw),z=cz-back*cos(yaw);
    const g={cx,cz,x,z,rot:yaw,n:0,first:slots.length};
    groups.push(g);
    slots.push({x,z,H:3.8,yaw,kind:'teach',seatY:1.2});
    function row(count,r,step){
      for(let j=0;j<count;j++){
        const i=j-(count-1)*.5,a=yaw+i*step*PI/180;
        const sx=x+sin(a)*r,sz=z+cos(a)*r;
        const kind=Math.abs(i)===(r===reach?1.5:.5)?'monk':'bodhi';
        const H=3.11+.066*cos(i*2.7+r);
        slots.push({x:sx,z:sz,H,yaw:atan2(x-sx,z-sz),kind,seatY:0});
        g.n++;
      }
    }
    row(LOW?2:4,8.19,LOW?48:42.8);
    row(4,reach,26.5);
  }
  for(const s of [-1,1]){
    // Open towards the pool walks, and towards the central gold way.
    court(s*120,-72,0);
    court(s*120,72,PI);
    court(s*24,120,-s*PI/2);
  }

  // 觀經第八觀 · 一一樹下亦有三蓮華. Keep the 3 images together. At the
  // two elbow courts the old two rows crossed one another at the corner.
  // Cant each set along the return so both wings have their own sight line.
  function trio(x,z,dx,dz){
    const yaw=atan2(-dz,dx);
    triads.push({x,z});
    images.push({x,z,H:3.7,yaw,kind:'buddha'},
      {x:x+dx,z:z+dz,H:3.2,yaw,kind:'guanyin'},
      {x:x-dx,z:z-dz,H:3.2,yaw,kind:'shizhi'});
  }
  for(const s of [-1,1]){
    trio(-24+s*9.8,63.5,5.3,0);
    if(LOW)continue;
    trio(-24+s*9.8,80.5,-5.3,0);
    for(const u of [-12.65,.28]){
      trio(s*(72+u),79,-4.81,-s*2.125);
      trio(s*79,72+u,2.125,s*4.81);
    }
  }
  const supports=[];
  function mount(){
    if(supports.length)return;
    const T=THREE,f=atelier404(T),pose=new T.Object3D();
    const {P,V,tau,grid,geometry,lathe,ring,ellipsoid,mix,bright,gold,au,nacre,jade}=f;
    function install(name,at){
      const mesh=new T.InstancedMesh(geometry(),daylight403.material,at.length);
      mesh.name=name;
      for(const [i,[x,y,z,k,a]] of at.entries()){
        pose.position.set(x,y,z);pose.scale.setScalar(k);pose.rotation.y=a;
        pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
      }
      supports.push({mesh,at});scene.add(mesh);
    }
    // The original petal rings have no centre. Span their roots with a
    // shallow receptacle under the seat cloth. Use the sitter's scale.
    const n=LOW?20:40;
    lathe(V(),[[.001,.0002],[.18,.0002],[.335,.009,'eeb442'],
      [.382,.015],[.423,.026,'ffd77c'],[.392,.031],[.334,.048],
      [.271,.077],[.153,.092],[.001,.094]],nacre,n,'ffd8a3',.027,10);
    if(!LOW)ring(V(0,.034),.393,.0062,bright,au,40,4);
    install('樹下三蓮與聽眾 · 金色蓮房',[...images,...slots].map(s=>[s.x,s.seatY||0,s.z,s.H,s.yaw]));

    // A fluted sleeve closes the space from the existing taper to the
    // underside of the elevated flower. No change to the figure or petals.
    const steps=LOW?36:72;
    lathe(V(),[[.001,.003],[.86,.003],[.975,.042],[.988,.109],[.928,.136],
      [.77,.149],[.53,.301],[.48,.361],[.462,.458],[.454,.769],[.419,.84],
      [.497,.955],[.725,1.15],[.763,1.211],[.48,1.219],[.001,1.219]],
      jade,steps,'278f9c',.021,12);
    lathe(V(),[[.911,.018],[1.063,.028],[1.085,.057],[1.055,.095],[.936,.111]],au,steps,gold);
    lathe(V(),[[.439,.387],[.539,.43],[.532,.481],[.484,.532],[.475,.706],
      [.525,.766],[.515,.814],[.428,.845]],au,steps,'efb752');
    lathe(V(),[[.473,.484],[.531,.519],[.523,.707],[.481,.761]],jade,steps,'106887');
    for(let k=0;k<12;k++){
      const a=k*tau/12;
      for(const up of [true,false]){
        grid(LOW?4:6,LOW?4:7,(u,t)=>{
          const c=sin(t*PI),rim=sin(PI*u),h=up?.801+.422*t:.434-.305*t;
          const radius=up?.426+.36*t:.473+.407*t;
          const angle=a+(.032+.227*c**.67)*(2*u-1);
          const col=mix('d57913','ffe2a7',rim*(.38+.62*t));
          return [P(angle,radius+c*(.035+.089*rim),h),col,au];
        });
      }
      // Pearls enclosed by two crossing strands of fine gold wire.
      ellipsoid(P(a,.531,.617),.037,.047,'ffebc4',nacre,LOW?6:10,LOW?4:6);
      if(!LOW)ellipsoid(P(a,.933,.131),.019,.017,bright,au,7,4);
    }
    for(const s of [-1,1])
      f.sweep(t=>P(tau*t,.539,.615+s*.084*cos(6*tau*t)),.0095,bright,au,steps*2,4);
    for(const [r,h] of [[.535,.495],[.531,.739],[.783,1.176],[.951,.129]])
      ring(V(0,h),r,.019,gold,au,steps,LOW?4:6);
    install('說法蓮座 · 仰覆金蓮',groups.map(g=>[g.x,0,g.z,1,g.rot]));
  }
  return {groups,slots,triads,images,supports,mount};
})();
