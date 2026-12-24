// 寶樹光庭. The court, columns and inlays are original spatial studies of
// T0360's palace ponds and T0365's tree contemplation. No human geometry here.
function court404(T,low,daylight){
  const f=atelier404(T,false,true);
  const {V,P,PI,tau,cos,sin,mix,cubic,lathe,grid,ellipsoid,bead,rod,ring,sweep,box,geometry,
    au,jade,crystal,cinnabar,foliage,silk,nacre,lamp,marble,wood,silver,gold,bright,snow,malachite,lake,garnet}=f;
  const centre=V(courtSite404.x,0,courtSite404.z),g=new T.Group(),batches=[],lamps=[],pillars=[];
  g.name='寶樹光庭';g.position.copy(centre);
  const ivory='c5eff8', pale='d6f4ff',dark='038f9b',pine='088f98',vermilion='de2b39',
    red='c32348',black='186578',azure='0cabb6',gilt='efaa32',bronze='dd8f27';
  const place=(x=0,y=0,z=0,s=1,a=0)=>[x,y,z,s,a];
  function batch(name,at=[place()],cutoff=250,caster=true,geo=geometry()){
    if(!geo.attributes.position.count)throw Error('Empty form '+name);
    const mesh=new T.InstancedMesh(geo,daylight.material,at.length),o=new T.Object3D();
    mesh.name=name;mesh.userData.placements=at;
    at.forEach(([x,y,z,s,a],i)=>{
      o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.y=a;o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
    });
    mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.34;g.add(mesh);
    if(caster)daylight.cast(mesh);
    batches.push({mesh,at,cutoff,caster});return mesh;
  }
  const atFour=(r,y=0)=>Array.from({length:4},(_,i)=>place(...P(i*PI/2,r,y).toArray(),1,i*PI/2));
  const cyl=(r,h,y,c,k,n=48)=>lathe(V(),[[r,y],[r,y+h],[.001,y+h]],k,n,c);
  const beam=(y,z,w,h,d,c,k=wood,e=0)=>box(V(0,y,z),w,h,d,c,k,0,e);
  const tor=(r,y,w,c=gold,k=au,n=48)=>ring(V(0,y,0),r,w,c,k,n,low?4:7);
  const pillarBases=[];
  // Measured at the glass wearing surface. Each last rise ends on the
  // landing itself. The paired side stairs straddle the axial columns,
  // leaving a clear turn from the ends of both bridges.
  const galleryHeight=.54,hallHeight=.86;
  const south=place(0,galleryHeight,20.4),north=place(0,hallHeight,-20.4,1,PI);
  const wide=[south,north],sideWings=[place(19.3,galleryHeight,0,1,PI/2),place(-19.3,galleryHeight,0,1,-PI/2)];
  const decks=[],flights=[];
  function podium(name,where,w,d,steps,run,width,axes){
    const h=where[0][1],rise=h/steps,stairs=[];
    for(const [x,y,z,,a] of where){
      const c=cos(a),n=sin(a);
      decks.push({name,x,z,a,c,n,w,d,h,steps});
      for(const u of axes)for(const sign of [-1,1]){
        const X=x+u*c+sign*d*n,Z=z-u*n+sign*d*c,angle=a+(sign<0?PI:0);
        flights.push({name,x:X,z:Z,a:angle,c:c*sign,n:n*sign,h,steps,run,width,rise});
        stairs.push(place(X,0,Z,1,angle));
      }
    }
    return {name,where,w,d,steps,h,rise,run,width,stairs};
  }
  const levels=[
    podium('北殿',[north],19.5,5.39,5,.39,3.14,[0]),
    podium('南廊',[south],19.5,4.49,3,.432,3.11,[0]),
    podium('步廊',sideWings,13.5,4.49,3,.432,1.635,[-3,3])
  ];
  const halfStep=(width,i)=>width+.092*i;
  // Basin, and stair flights on all four sides. The south flight is open to
  // the water. Two lateral causeways lead up to the central tree platform.
  beam(-1.26,0,25,.12,25,'d9a353',marble);
  batch('水庭 · 寶沙底',undefined,140,false);
  beam(-.60,12.52,25.28,1.23,.26,pine,jade);
  for(const side of [-1,1]){
    box(V(side*7.65,-.037,12.58),9.9,.28,.62,ivory,marble,0,.034);
    for(const y of [.104,-.091,-.219]){
      rod(V(side*2.7,y,12.265),V(side*12.5,y,12.265),.021,gold,au);
    }
  }
  for(let i=0;i<6;i++){
    const y=.04-(i+1)*.18,z=12.52-.43*(i+.5);
    beam(y-.106,z,5.36,.212,.448,i%2?'55b6e5':'7ce0ef',marble,.011);
    beam(y-.015,z-.218,5.33,.024,.035,bright,au,.005);
  }
  batch('水庭 · 四邊階道',atFour(0));
  lathe(V(),[[3.28,-1.24],[3.28,-.14]],crystal,96,'1cdae8');
  for(let i=0;i<48;i++){
    const a=tau*i/48;
    rod(P(a,3.28,-1.204),P(a,3.28,-.134),.015,gilt,au);
  }
  batch('水庭 · 臺下琉璃');
  lathe(V(),[[3.28,-.14],[3.24,-.12],[3.24,.03],[3.1,.055],[3.08,.16],[2.95,.204],
      [2.86,.24],[2.85,.52],[2.95,.55],[2.95,.606],[3.04,.62],[3.04,.72],[2.94,.78],[.001,.78]],marble,96,ivory);
  lathe(V(),[[2.866,.285],[2.866,.507]],jade,96,pine);
  for(const [r,h,w] of [[3.24,.056,.034],[3.097,.162,.028],[2.873,.27,.024],[2.88,.52,.027],[2.996,.622,.036],[3.02,.728,.017],[2.72,.786,.013],[2.65,.786,.008]])tor(r,h,w,bright,au,96);
  for(let j=0;j<48;j++){
    const a=j*tau/48;
    grid(6,6,(u,t)=>{
      const x=2*u-1,b=.012+sin(PI*t)**.71;
      return [P(a+.058*x*b,3.04+.115*b-.07*x*x*b-.063*t,.023+.209*t),mix('02a2cc','8af4ff',t),jade];
    });
    const mount=P(a,2.87,.398);
    bead(mount,.064,.097,bright,au);
    bead(P(a,2.913,.393),.042,.069,'23cec1',crystal);
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    sweep(t=>P(a+.129*sin(PI*t),1.18+1.36*t,.784),.012,gold,au,16,4);
    sweep(t=>P(a-.129*sin(PI*t),1.18+1.36*t,.784),.012,gold,au,16,4);
  }
  cyl(1.96,.035,.78,'69d5fd',marble,64);
  tor(1.94,.818,.017,gilt);tor(1.78,.818,.008,gilt);
  batch('水庭 · 金縷蓮華樹臺');
  const bridgeY=d=>.12+Math.min(1,Math.max(0,(12.5-d)/9.45))*.66;
  // A continuous translucent span. Two chased rails cast ribbons of
  // colour on the water through a pair of openwork arcades.
  const extent=9.64;
  for(const h of [0,-.192]){
    grid(2,24,(u,t)=>{
      const z=2.974+extent*(1.-t);
      return [V(2.9*u-1.45,bridgeY(z)+h,z),h?'32bde6':'75e1ff',marble];
    });
  }
  for(const side of [-1,1]){
    const line=(t,x,h)=>{const z=2.974+extent*t;return V(x*side,bridgeY(z)+h,z);};
    grid(2,24,(u,t)=>[line(t,1.45,-u*.189),'06a4b2',jade]);
    for(const [x,h,r,k,c] of [[1.419,-.173,.034,au,gilt],[1.418,.012,.038,au,bright],
          [1.274,.067,.126,jade,pine],[1.274,.189,.018,au,bright],[1.115,.006,.014,au,bright],[1.025,.006,.006,au,gilt]]){
      sweep(t=>line(t,x,h),r,c,k,23,10);
    }
    for(let i=0;i<3;i++){
      const arch=(t,x)=>line((.426+(i+t)*2.88)/extent,x,-.175-.357*(2*t-1)**2);
      for(const x of [1.236,1.341])sweep(t=>arch(t,x),x<1.3?.108:.024,x<1.3?azure:bright,x<1.3?jade:au,16,8);
    }
    for(let i=0;i<12;i++){
      const centre=line((i+.5)/12,1.274,.156);
      lathe(centre,[[.034,-.053],[.115,.012],[.103,.088],[.044,.119],[.003,.14]],au,10,gilt,.071,6);
      ellipsoid(centre.clone().add(V(0,.157,0)),.073,.085,'3ceaca',crystal,10,6);
    }
  }
  const spans=[place(0,0,0,1,PI/2),place(0,0,0,1,-PI/2)];
  batch('水庭 · 白玉步橋',spans);
  for(const x of [-1.23,1.23])for(const z of [3.4,6.28,9.16,12.04]){
    lathe(V(x,0,z),[[.29,-1.2],[.237,-.26],[.216,.055],[.33,bridgeY(z)-.167]],marble,12,ivory);
    ring(V(x,-.18,z),.231,.018,gold,au,16);
    for(let j=0;j<8;j++){
      const axis=P(j*PI/4,1);
      rod(V(x,-.22,z).addScaledVector(axis,.232),V(x,-1.2,z).addScaledVector(axis,.29),.011,gold,au);
    }
  }
  batch('水庭 · 琉璃橋墩',spans);
  // Polished colonnades. Main posts have a directed shaft, separate astragals,
  // fluting at the foot and carved lotus petals supporting the lower ring.
  function column(x,z,s=1,h=0){
    pillarBases.push(place(x,h,z,s));pillars.push([x,z,.54*s,h,h+6.62*s]);
  }
  for(const side of [-1,1]) {
    for(const x of [-18,-12,-6,0,6,12,18]){
      if(x===0)continue;
      const dx=Math.abs(x)===6?Math.sign(x)*4.1:x;
      column(dx,17.4*side,1,side===-1?hallHeight:galleryHeight);
      column(dx,23.4*side,1,side===-1?hallHeight:galleryHeight);
    }
    for(let z=-12;z<=12;z+=6)for(const x of [16.3,22.3])column(x*side,z,.86,galleryHeight);
  }
  const n=low?24:48;
  lathe(V(),[[.001,0],[.81,.005],[.81,.119],[.74,.14],[.74,.179],[.681,.20],[.63,.31],
    [.604,.49],[.632,.539],[.673,.566],[.67,.654],[.615,.72],[.56,.737],[.01,.741]],marble,n,ivory);
  lathe(V(),[[.56,.74],[.56,.83],[.494,.84],[.481,1.24],[.438,3.16],[.402,5.25],[.415,5.62],[.493,5.69],[.493,5.88]],cinnabar,n,vermilion);
  lathe(V(),[[.493,.878],[.493,1.172],[.48,1.204]],jade,n,pine);
  lathe(V(),[[.446,5.085],[.469,5.33],[.474,5.62],[.55,5.722],[.556,5.843],[.626,5.89],[.641,6.039]],jade,n,pine);
  for(const [r,h,w] of [[.751,.156,.019],[.643,.533,.031],[.65,.671,.023],[.575,.742,.028],[.55,.82,.029],
    [.5,.889,.021],[.495,1.171,.025],[.48,1.24,.018],[.449,5.08,.022],[.47,5.28,.021],[.501,5.639,.04],
    [.56,5.741,.035],[.62,5.89,.029],[.66,6.04,.041]])tor(r,h,w);
  for(const [w,y,c,k] of [[1.27,6.14,vermilion,wood],[1.38,6.28,gold,au],[1.51,6.422,dark,jade]]){
    beam(y,0,w,.155,w,c,k,.022);
  }
  batch('廊柱 · 朱晶玉礎',pillarBases);
  // Recurved petal ferrules and a continuous pair of chased tendrils.
  for(let j=0;j<16;j++){
    const a=j*tau/16;
    for(const base of [true,false]){
      const leafAt=(x,t)=>{
        const w=(.01+sin(PI*t)**.61),r=(base?.666:.46)+w*(.078-.068*x*x)-(base?.045:-.032)*t;
        return P(a+.18*x*w,r,base?.197+.33*t:5.28+.366*t);
      };
      grid(4,6,(u,t)=>[leafAt(2*u-1,t),mix(base?'c0a67b':'066566',base?snow:'669b90',t),base?marble:jade]);
      for(const s of [-1,1])sweep(t=>leafAt(s,t),.01,bright,au,7,4);
    }
    for(const s of [-1,1])sweep(t=>P(a+.391*t,.497,1.029+s*.102*sin(t*PI)),.009,gold,au,7,4);
    ellipsoid(P(a,.5,1.032),.035,.066,j%2?'ffe9c8':'e79356',j%2?nacre:crystal,8,4);
  }
  batch('廊柱 · 細金纏枝',pillarBases,52,false);
  // A continuous cut edge on all four sides. Keep the centres hollow so
  // light can still travel from the octagonal standards through the floor.
  for(const {name,w,d,h,steps,rise,run,width,stairs,where} of levels){
    const profile=[
      [.022,0],[.012,.036,bright,au],[.012,.071,'fad69a',nacre],
      [.047,.089,gilt,au],[.056,.109,pine,jade],[.071,.151,'70d7dc',jade],
      [.092,.181,bright,au],[.094,h-.208,'19b5be',crystal],[.079,h-.187,pine,jade],
      [.069,h-.175,bright,au],[.053,h-.147,'a1f3ee',jade],[.056,h-.114,dark,jade],
      [.031,h-.101,bronze,au],[.016,h-.084,bright,au],[0,h-.068,pale,nacre],
      [0,h-.027,ivory,nacre],[.017,h-.012,bright,au],[0,h,snow,nacre]
    ];
    for(let i=0;i<4;i++){
      const a=i*PI/2,span=i%2?d:w,reach=i%2?w:d;
      for(let j=1;j<profile.length;j++){
        const [l,y]=profile[j-1],[r,b,col,k]=profile[j];
        grid(1,1,(u,t)=>{
          const q=l+(r-l)*t;
          return [P(a,reach-q,y+(b-y)*t).add(P(a+PI/2,(span-q)*(2*u-1))),col,k];
        });
      }
      // Chased lozenges under each return. Anchor them in the recessed
      // colour band, in pairs at the corners away from the stairs.
      for(const side of [-1,1])for(const offset of [.342,.762]){
        const at=(u,v)=>P(a,reach-.083,.181+(h-.389)*(.5+v)).add(P(a+PI/2,side*(span-offset)+u));
        for(const s of [-1,1])for(const t of [-1,1])rod(at(.185*s,0),at(0,t*.369),.009,bright,au,5);
        ellipsoid(at(0,0),.043,.044,ivory,nacre,8,4);
      }
    }
    // The north hall has a wider landing outboard of its glass bays.
    if(d>4.49)for(const sign of [-1,1]){
      const z=sign*(4.49+d)*.5;
      beam(h-.051,z,2*w,.102,d-4.49,'9ae1e5',jade,.013);
      for(const v of [-.306,-.239,.28,.329])beam(h+.001,z+v,2*w-.048,.006,.022,bright,au);
      for(let j=-6;j<=6;j++)for(const s of [-1,1]){
        const p=t=>V(j*3+1.5*(2*t-1),h+.005,z+s*.129*sin(t*tau)**3);
        sweep(p,.008,gilt,au,low?14:24,4);
      }
    }
    // The canopy transforms are measured from the landing. This stonework
    // grows from the ground and already contains the full vertical profile.
    batch(name+' · 透光玉臺',where.map(([x,,z,s,a])=>place(x,0,z,s,a)));
    // The moulded toe, coloured riser and continuous upper surface meet
    // under the nosing. Widen the flight a little toward the foot.
    for(let i=0;i<steps-1;i++){
      const y=h-rise*(i+1),z=(i+.5)*run,w=halfStep(width,i);
      beam((y-.056)*.5,z,2*w-.055,y-.056,run,'32baca',jade,.009);
      beam(y-.063,z,2*w-.042,.031,run,gilt,au,.004);
      beam(y-.025,z,2*w,.05,run,'bfe5eb',nacre,.012);
      beam(y-.035,z+run*.5,2*w-.014,.015,.024,bright,au,.002);
      for(const sign of [-1,1]){
        for(const [off,b,col,k] of [[.095,.023,bright,au],[.164,.094,'078fb9',crystal],[.228,.014,bright,au]]){
          box(V(sign*(w-off),y+.001,z),b,.005,run-.016,col,k);
          box(V(sign*(w-off),y-.112,z+run*.5),b,.059,.006,col,k);
        }
        // Echo the eight petals of the gallery floor in each end plate.
        const medallion=V(sign*(w-.486),y+.004,z);
        for(let j=0;j<8;j++){
          const a=j*PI/4;
          sweep(t=>medallion.clone().add(P(a+.345*sin(t*tau),.03+.115*sin(t*PI))),
            .005,bright,au,low?7:11,4);
        }
        ellipsoid(medallion,.033,.009,'1794b0',crystal,10,4);
      }
    }
    batch(name+' · 四寶階道',stairs);
  }
  const paving=[];
  for(const side of [-1,1])for(let i=-6;i<=6;i++){
    paving.push(place(3*i,side>0?galleryHeight:hallHeight,side*20.4));
    if(i>=-4&&i<=4)paving.push(place(19.3*side,galleryHeight,3*i,1,PI/2));
  }
  // Continuous clear glass between the chased borders of the gallery.
  grid(1,1,(u,t)=>[V(3*u-1.5,0,4.49-8.98*t),'39bffc',crystal]);
  batch('廊下 · 透光琉璃',paving,143,false);
  for(const d of [-1,1]){
    box(V(0,-.061,d*4.32),3,.12,.208,pine,jade);
    for(const z of [3.11,3.193,4.067,4.152,4.226,4.41])beam(.001,d*z,3,.005,z>4.2?.041:.019,bright,au);
    for(const sign of [-1,1]){
      for(const dd of [0,.046])sweep(t=>V(3*t-1.5,.001,d*(3.63+sign*(.315-dd)*sin(t*tau))),dd?.006:.013,dd?bright:gold,au,32,5);
    }
    for(const x of [-.75,.75]){
      for(let j=0;j<8;j++){
        const a=j*PI/4,at=t=>P(a+.309*sin(tau*t),.061+.153*sin(PI*t),.006);
        sweep(t=>at(t).add(V(x,0,d*3.63)),.007,gilt,au,9,4);
      }
      ellipsoid(V(x,.006,d*3.63),.083,.014,'12c4b1',crystal,18,5);
      ring(V(x,.007,d*3.63),.088,.009,bright,au,18,5);
    }
  }
  batch('琉璃嵌金地衣',paving,85,false);
  // Double cantilever block sets. Every strut bears on the saddle or a post,
  // and follows the same 6 m bay as the frieze above.
  beam(6.57,0,1.8,.134,1.81,vermilion,wood,.023);
  for(let j=0;j<2;j++){
    const a=j*PI/2;
    box(V(0,6.05,0),2.97,.217,.374,'cd4451',cinnabar,a,.015);
    box(V(0,6.095,0),3.03,.033,.391,gilt,au,a);
    for(const s of [-1,1]){
      const o=P(a+PI/2,s);
      for(let t=0;t<4;t++) {
        const q=o.clone().multiplyScalar(.56+t*.257);q.y=5.77+t*.127;
        box(q,.61-.045*t,.165,.43,t%2?gilt:dark,t%2?au:jade,a,.016);
      }
      const q=o.clone().multiplyScalar(1.24);q.y=6.314;
      box(q,.348,.37,.421,pine,jade,a,.012);
      q.y=6.51;box(q,.558,.116,.47,bright,au,a,.012);
      q.y=6.36;q.multiplyScalar(1.166);q.y=6.35;
      ellipsoid(q,.066,.115,bright,au,8,4);
    }
  }
  batch('斗栱 · 雙抄',pillarBases,115);
  // South, north and both side corridors. Two sets of load-bearing purlins
  // carry the tiled canopy. A gilt curled bough is chased into each architrave.
  function lintels(half,h){
    beam(h+.007,0,half*2,.245,7.2,'55291f',wood,.023);
    for(const s of [-1,1]){
      for(const [y,z,w,b,c,k] of [[-.79,3,.323,.4,vermilion,wood],[-.57,3,.138,.53,gilt,au],
        [-.33,3,.37,.45,dark,jade],[-.103,3,.128,.49,bright,au],[.115,3,.33,.62,vermilion,wood],
        [-.139,2.585,.08,.085,gilt,au],[-.14,2.48,.045,.031,bright,au]]){
        beam(h+y,s*z,half*2,w,b,c,k,.011);
      }
      if(s<0)continue; // Through-beams span both sides.
      for(let i=-Math.floor(half/3);i<=Math.floor(half/3);i++){
        box(V(i*3,h-.188,.0),.21,.315,5.67,red,wood,0,.019);
        box(V(i*3,h-.313,.0),.225,.032,5.63,gilt,au);
        for(const z of [-1.87,1.87]){
          box(V(i*3,h-.33,z),.309,.1,.35,malachite,jade);
          box(V(i*3,h-.401,z),.301,.048,.288,bright,au);
        }
      }
    }
  }
  lintels(19.39,6.745);batch('金楹朱梁',wide,210);
  // Stop the beam outside the last bracket but inside the hip. A small
  // stepped return closes the end grain beneath each of the four valleys.
  const endBay=13.06;
  lintels(endBay,5.824);
  for(const sign of [-1,1]){
    for(const [z,h,w,d,c,k] of [[5.44,.26,6.49,.25,red,cinnabar],
      [5.592,.051,6.61,.305,bright,au],[5.71,.17,6.74,.336,pine,jade],
      [5.82,.056,6.82,.38,gilt,au]]){
      box(V(sign*(endBay-.183),z,0),d,h,w,c,k,0,.009);
    }
    for(const step of [-2,-1,0,1,2]){
      for(const s of [-1,1]){
        const a=t=>V(sign*endBay,5.468+.068*(1.-cos(t*tau)),step*1.16+s*(.046+.468*t));
        sweep(a,.019,bright,au,12,5);
      }
      ellipsoid(V(sign*(endBay+.018),5.512,step*1.16),.069,.077,'049d99',jade,12,7);
    }
  }
  batch('步廊 · 朱梁',sideWings,195);
  const paintings=[];
  for(const z of [-23.4,-17.4,17.4,23.4])for(const s of [-1,1]){
    for(const [x,w] of [[8.05,7.9],[15,6]])paintings.push(place(x*s,5.97+(z<0?hallHeight:galleryHeight),z,w/6));
  }
  for(const z of [-23.4,-17.4,17.4,23.4])paintings.push(place(0,5.97+(z<0?hallHeight:galleryHeight),z,8.2/6));
  for(const x of [-22.3,-16.3,16.3,22.3])for(const z of [-9,-3,3,9])
    paintings.push(place(x,5.066+galleryHeight,z,.99,PI/2));
  for(const s of [-1,1]){
    for(const i of [-1,1]){
      const p=t=>V(i*(.172+2.475*t),-.06+.261*sin(t*PI*2-.26)*t-.077*sin(t*PI),s*.212);
      sweep(p,t=>.023+.134*t*t,pine,jade,24,7);
      for(const d of [-.085,.085])sweep(t=>p(t).add(V(0,d*t,s*(.038+.152*t*t))),.012,bright,au,24,4);
      for(let j=1;j<=7;j++){
        const q=p(j/8);
        ellipsoid(q.add(V(0,.01,s*.071)),.036,.047,bright,au,7,3);
      }
    }
    for(const i of [1,-1])sweep(t=>V(.22*cos(t*PI),i*.115*sin(t*PI),s*.222),.021,gold,au,12,5);
    ellipsoid(V(0,0,s*.207),.11,.091,'6bbcad',crystal,12,6);
  }
  batch('額枋 · 蓮華忍冬紋',paintings,54,false);
  const decorations=[];
  for(let x=-16.5;x<=17;x+=3)for(const b of wide)decorations.push(place(x,b[1]+6.607,b[2]));
  for(let z=-10.5;z<=10.6;z+=3)for(const b of sideWings)decorations.push(place(b[0],b[1]+5.688,z,1,PI/2));
  for(const sign of [-1,1])for(const z of [1.35,1.411,2.084,2.231])beam(0,z*sign,2.91,.034,.028,bright,au);
  for(const r of [.475,.51,1.131,1.194,1.256])tor(r,0,.018,r>.51?gilt:bright,au,48);
  for(let j=0;j<16;j++){
    const a=j*PI/8;
    grid(4,6,(u,t)=>{
      const x=2*u-1,w=.013+sin(t*PI)**.69;
      return [P(a+x*.174*w,.46+.65*t,-.024-w*(.109-.04*x*x)),mix(azure,'ead4a8',t*.74),jade];
    });
    for(const s of [-1,1])sweep(t=>P(a+s*.187*sin(t*PI)**.62,.45+.674*t,-.046-.079*sin(t*PI)),.012,gold,au,8,3);
    bead(P(a,1.212,-.034),.038,.056,snow,nacre);
  }
  ellipsoid(V(0,-.047),.399,.152,'e8ba6d',au,28,9);
  ellipsoid(V(0,-.12),.259,.165,'ffdfa2',lamp,20,8);
  batch('行廊 · 蓮華藻井',decorations,54,false);
  // Receding hipped planes meet at shared parametric corner ridges. The sweep
  // of each tile course follows that surface all the way to the upturned ends.
  function canopy(label,at,w,d,y,rise,lift,neck=0){
    // Each side wing has its +Z face pointing out of the court. Form a
    // low, tucked return on the inner end instead of driving an upturned
    // hip and its finial through the roof above it.
    const wing=at===sideWings;
    const top=d-neck,span=w-top;
    const pt=(i,u,t,dy=0)=>{
      const v=2*u-1,even=(i%2===0),a=i*PI/2;
      const R=(even?d:w)-top*t,B=(even?w:d)-top*t;
      const p=P(a,R).add(P(a+PI/2,B*v));
      const liftAt=wing?.062+(lift-.062)*T.MathUtils.smoothstep(p.z,.08,d-.4):lift;
      const bend=liftAt*(1-t)**2.4*Math.abs(v)**(even?Math.max(4,w/1.87):3.44);
      p.y=y+rise*(.43*t+.57*t*t)+bend+dy;
      return p;
    };
    for(let j=0;j<4;j++){
      const m=low?28:56,n=low?9:17;
      grid(m,n,(u,t)=>[pt(j,u,t),mix('01709c','10bcbc',t*.81),jade]);
      grid(m,n,(u,t)=>[pt(j,u,t,-.204),mix('119299','035492',t),jade]);
      grid(m,1,(u,t)=>[pt(j,u,0,-.204*t),dark,jade]);
      for(const [h,r,c,k] of [[-.201,.073,vermilion,wood],[-.11,.037,gilt,au],[-.016,.048,bright,au],[.065,.051,azure,jade]])
        sweep(t=>pt(j,t,0,h),r,c,k,m,6);
      const tucked=wing&&pt(j,0,0).z<0;
      const hip=t=>tucked?.48+.52*T.MathUtils.smoothstep(t,.12,.65):1;
      sweep(t=>pt(j,0,t,.14*hip(t)),t=>.189*hip(t),'0c96a3',jade,n,9);
      sweep(t=>pt(j,0,t,.312*hip(t)),t=>.059*hip(t),bright,au,n,6);
      if(tucked){
        ellipsoid(pt(j,0,0,.083),.123,.119,gilt,au,16,9);
        ellipsoid(pt(j,0,0,.156),.085,.079,malachite,jade,16,9);
        continue;
      }
      const tip=pt(j,0,0,.1),axis=pt(j,0,.2,.1).sub(tip).setY(0).normalize();
      const tail=cubic(tip.clone().addScaledVector(axis,.39),tip.clone().addScaledVector(axis,-.57),tip.clone().addScaledVector(axis,-.73).add(V(0,.822)),tip.clone().addScaledVector(axis,-.576).add(V(0,1.197)));
      sweep(tail,t=>.223-.213*t,gold,au,14,8);
      ellipsoid(tail(.78),.118,.182,azure,jade,12,7);
    }
    for(const s of neck===0?[1]:[-1,1]){
      beam(y+rise+.129,s*neck,span*2+.5,.33,.442,pine,jade,.032);
      beam(y+rise+.353,s*neck,span*2+.52,.117,.454,gilt,au,.024);
      for(const side of [-1,1]){
        const m=V(side*span,y+rise+.254,s*neck);
        lathe(m,[[.28,-.14],[.26,.045],[.124,.179],[.1,.48],[.162,.559],[.041,.911],[.001,1.01]],au,16,gold);
        ellipsoid(m.clone().add(V(0,.334)),.222,.233,azure,jade,16,8);
        const path=cubic(m.clone().add(V(-side*.674)),m.clone().add(V(side*.21)),m.clone().add(V(side*.781,.313)),m.clone().add(V(side*.987,1.287)));
        sweep(path,t=>.167-.15*t,bright,au,14,8);
      }
    }
    // Underside of the eaves, seen above the entrance. Tapered
    // gilded ribs follow the real curving surface at every corner.
    for(let side=0;side<4;side++){
      const f=side%2?d:w;
      const divisions=Math.max(4,2*Math.ceil(f/.604));
      for(let a=1;a<divisions;a++){
        const u=a/divisions;
        const beam=t=>pt(side,u,t*.72,-.223);
        sweep(beam,t=>(.042+.027*(1.-t)),a%2?pine:gilt,a%2?jade:au,8,6);
        bead(beam(.028),.061,.041,a%2?bright:snow,nacre);
      }
      for(const u of [.053,.074,.26])sweep(t=>pt(side,t,u,-.237),u>.1?.027:.019,gilt,au,32,5);
    }
    batch(label,at,245,true);
    for(let j=0;j<4;j++){
      const bands=Math.ceil(2*(j%2?d:w)/(low?.392:.266));
      for(let i=0;i<bands;i++){
        const u=(i+.5)/bands;
        sweep(t=>pt(j,u,t,.041),t=>.078-.032*t,i%3===2?'029eab':'068698',jade,low?6:10,low?4:7);
        const tile=pt(j,u,0,.047);
        if(!low){
          const dir=P(j*PI/2,.155);
          rod(tile.clone().sub(dir),tile.clone().add(dir),.086,azure,jade,9);
          bead(tile.clone().add(dir),.072,.073,gold,au);
          bead(tile.clone().addScaledVector(dir,1.174),.038,.048,pine,jade);
        }
      }
      for(let i=1;i<=17;i++){
        sweep(t=>pt(j,t,i/18,.006),.022,'087192',jade,32,3);
      }
    }
    batch(label+' · 筒瓦滴水',at,low?49:88,false);
  }
  canopy('寶廊 · 翠瓦', [south],21.46,5.688,6.47,2.99,1.36);
  canopy('步廊 · 翠瓦',sideWings,15.286,5.381,5.624,2.72,1.29);
  canopy('觀樹殿 · 下簷',[north],21.68,6.457,6.56,2.875,1.478,2.87);
  beam(10.415,0,34.4,3.132,5.987,'742619',wood);
  for(const dir of [-1,1]){
    for(const y of [9.682,9.918,11.23,11.51])beam(y,dir*3.04,34.91,.146,.167,y>11.4?azure:gold,y>11.4?jade:au);
    beam(10.556,dir*3.025,34.27,1.217,.128,'372d25',wood);
    for(let x=-17;x<17.09;x+=.85){
      box(V(x,10.553,dir*3.135),.124,1.32,.102,bright,au);
      if(Math.round((x+17)/.85)%4===0)box(V(x,10.677,dir*3.271),.379,2.319,.335,vermilion,cinnabar,0,.028);
    }
  }
  // Continuous copper flashing at the base of the upper storey. Turn
  // the moulding around its shorter faces, including the four end posts.
  for(const side of [-1,1]){
    const end=17.21*side;
    box(V(end,10.57,0),.147,1.308,6.013,black,jade,0,.022);
    for(const [h,r,c,k] of [[9.58,.123,pine,jade],[9.714,.059,gold,au],
      [9.949,.052,bright,au],[11.21,.071,gilt,au],[11.448,.107,red,cinnabar]]){
      box(V(end,h,0),.242,2*r,6.312,c,k,0,.016);
    }
    for(let i=-3;i<=3;i++){
      const z=i*1.012;
      box(V(end+side*.061,10.553,z),.232,1.53,.147,gold,au,0,.014);
      if(i%3===0)box(V(end+side*.086,10.574,z),.303,2.113,.302,red,cinnabar,0,.024);
    }
  }
  batch('觀樹殿 · 夾層',[north]);
  canopy('觀樹殿 · 上簷',[north],19.97,5.47,11.376,3.382,1.566);
  // Repeated round openings. The same polar equation is sampled by the
  // transmitted-light function and by the metalwork between the two skins.
  const windows=[];
  for(const dir of [-1,1]){
    for(const z of [-9,9])windows.push(place(22.3*dir,galleryHeight,z,1,dir*PI/2));
    for(const z of [-23.4,23.4])windows.push(place(15*dir,z<0?hallHeight:galleryHeight,z,1,0));
  }
  for(const [x,h,z,,a] of windows){
    for(let i=-5;i<=5;i++)pillars.push([x+i*.5*cos(a),z-i*.5*sin(a),.25,h,h+5.3]);
  }
  beam(2.62,0,5.52,5.166,.144,'15423d',jade,.029);
  for(const x of [-2.47,2.47]){
    box(V(x,2.74,0),.183,5.44,.347,vermilion,cinnabar,0,.015);
    for(const s of [-.215,.214])box(V(x+s,2.54,0),.044,4.9,.322,bright,au);
  }
  for(let j=0;j<3;j++)beam(.131+j*.183,0,5.398,.188,.464-j*.062,j===1?gilt:ivory,j===1?au:marble,.018);
  for(const s of [-1,1]){
    const xy=(a,r,h)=>V(r*sin(a),2.819+r*cos(a),s*h);
    grid(96,20,(u,t)=>{
      const phi=u*tau,r=.0006+1.986*t;
      const b=.5+.48*sin(4*phi)*sin(4*phi);
      return [xy(phi,r,.114),mix('ffc772','11a29f',Math.min(1,t*b*1.2)),crystal];
    },true);
    for(const [r,b,c,k] of [[2.114,.094,vermilion,wood],[2.014,.048,gold,au],[1.898,.037,gilt,au],
      [1.813,.017,bright,au],[.413,.022,bright,au],[.324,.029,gold,au]]){
      sweep(t=>xy(t*tau,r,.143),b,c,k,80,6);
    }
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      for(const k of [1,-1]){
        sweep(t=>xy(a+k*.249*sin(PI*t)**.77,.4+1.405*t,.143),.024,bright,au,16,5);
        sweep(t=>xy(a+PI/12+k*.12*sin(PI*t),.464+.722*t,.132),.012,gold,au,10,5);
      }
      const q=xy(a,1.483,.16);
      ellipsoid(q,.071,.072,snow,nacre,10,6);
    }
    ellipsoid(xy(0,0,.153),.269,.279,'ffd997',lamp,16,8);
    for(const k of [-1,1])for(const l of [-1,1])for(let i=0;i<4;i++){
      const d=1.213+i*.29,span=Math.sqrt(Math.max(0,2.213**2-d*d));
      rod(V(k*d,2.819+l*span,s*.118),V(k*d,2.819+l*2.211,s*.118),.027,gilt,au);
      rod(V(k*span,2.819+l*d,s*.118),V(k*2.212,2.819+l*d,s*.118),.027,gilt,au);
    }
  }
  const panels=batch('圓光窗 · 十二瓣蓮紋',windows,127,false);
  // Lanterns hang clear of sight lines. Six ribs of chased metal, cut rims,
  // luminous fabric and a short pendant underneath.
  const lampAt=[];
  for(const s of [-1,1])for(const t of [-1,1]){
    for(const x of [3.1,8.07,15.067])lampAt.push(place(t*x,s>0?4.14+galleryHeight:4.15+hallHeight,s*16.76));
    for(const z of [3,9])lampAt.push(place(s*15.86,3.621+galleryHeight,z*t,.832));
  }
  for(const [x,y,z] of lampAt)lamps.push(V(x,y,z).add(centre));
  lathe(V(),[[.167,-.481],[.304,-.331],[.326,-.26],[.326,.26],[.304,.331],[.167,.481]],lamp,32,'ffb558',.029,8);
  lathe(V(),[[.334,.298],[.397,.337],[.38,.417],[.168,.584],[.113,.705],[.052,.741]],jade,8,pine,.01,8);
  lathe(V(),[[.04,-.685],[.113,-.609],[.149,-.492],[.358,-.403],[.36,-.328],[.328,-.293]],jade,8,pine);
  for(const [r,y,w] of [[.328,-.298,.016],[.351,-.37,.022],[.153,-.487,.028],[.333,.286,.025],
    [.38,.398,.026],[.204,.56,.018],[.084,.719,.023]])tor(r,y,w,gold,au,16);
  for(let j=0;j<8;j++){
    const a=j*PI/4;
    rod(P(a,.342,-.312),P(a,.342,.304),.014,bright,au);
    for(const s of [-1,1])sweep(t=>P(a+s*.39*sin(t*PI),.343,.512*(t-.5)),.01,gold,au,11,4);
    rod(P(a,.387,.38),P(a,.093,.708),.023,gold,au);
    bead(P(a,.349,-.429),.045,.063,bright);
  }
  lathe(V(),[[.013,-1.195],[.082,-1.051],[.073,-.992],[.026,-.867],[.039,-.727]],crystal,12,'5edbc3');
  for(let i=0;i<3;i++)ellipsoid(V(0,-.612-i*.079),.05,.048,i%2?bright:snow,nacre,8,4);
  rod(V(0,.714),V(0,2.03),.02,gilt,au);
  batch('金縷瓔珞 · 明燈',lampAt,99);
  // Traversal is derived from the same controls as the stairs and the bridges.
  function floor(x,z){
    x-=centre.x;z-=centre.z;
    if(Math.abs(x)>24.7||Math.abs(z)>27.6)return null;
    if(Math.abs(x)<12.363&&Math.abs(z)<12.36){
      const r=Math.hypot(x,z);
      if(r<=3.064)return r<1.952?.817:.781;
      if(Math.abs(z)<1.452)return bridgeY(Math.abs(x));
      return 'water';
    }
    for(const p of decks){
      const X=x-p.x,Z=z-p.z;
      if(Math.abs(X*p.c-Z*p.n)<=p.w&&Math.abs(X*p.n+Z*p.c)<=p.d)return p.h;
    }
    for(const p of flights){
      const X=x-p.x,Z=z-p.z,d=X*p.n+Z*p.c;
      if(d<0||d>=(p.steps-1)*p.run)continue;
      const i=Math.floor(d/p.run);
      if(Math.abs(X*p.c-Z*p.n)<=halfStep(p.width,i))return p.h-(1+i)*p.rise;
    }
    return 0;
  }
  function update(eye){
    const d=eye.distanceTo(centre);
    for(const {mesh,cutoff} of batches)mesh.visible=d<cutoff;
    g.visible=d<258;
  }
  return {g,centre,batches,floor,lamps,pillars,panels,windows,batch,update,decks,flights};
}
