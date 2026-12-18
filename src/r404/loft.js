// 觀池寶樓. The large gallery looks north from behind the south pool walk.
// All three floors, two pairs of stairs and the apertures above them are
// built from the same section as the visitor's floor and handrail contacts.
function overheadGallery404(T,day,low,plan){
  const A=palaceKit404(T,4,low);
  const {V,P,PI,tau,cos,sin,mix,grid,box,lathe,ring,rod,sweep,ellipsoid,geometry,
    site,au,jade,nacre,silver,crystal,lamp,cinnabar,bright,snow,garland,drop}=A;
  const {abs,min,max}=Math;
  const {x:X,z:Z,levels,floors,deck,storey,entrance,depth,tread,flights,flight,
    width,rise,steps,run,columns,railings,chimes}=plan;
  const seg=(n,m)=>low?m:n;
  const gold='eda336',light='ffda84',pale='fff4d3',teal='047e7e',river='077aa4',
    azure='11449c',night='0b366d',turq='25cbb5',ice='cbf6ed',shell='fff2db',
    red='b23040',coral='e64f46',plum='882444',amber='dc7929',honey='ffc377';
  const batches=[],node=new T.Object3D();
  const emit=(name,where=[site()],range=520,transparent=false,shadow=true)=>{
    const g=geometry(),m=new T.InstancedMesh(g,transparent?day.enamel:day.material,where.length);
    const at=[];
    for(const [x,y,z,s,a] of where){
      node.position.set(x+X,y,z+Z);node.rotation.y=a;node.scale.setScalar(s);node.updateMatrix();
      m.setMatrixAt(at.length,node.matrix);at.push([x+X,y,z+Z,s,a]);
    }
    m.name='觀池寶樓 · '+name;m.userData.placements=at;
    if(transparent)m.layers.set(1);
    m.computeBoundingSphere();
    scene.add(m);
    if(shadow)day.cast(m);
    if(range<90)MIRROR.detail.push(m);
    batches.push({mesh:m,at,range});
  };
  const panel=(x0,x1,z0,z1,y,h,c,k,e=0)=>box(V((x0+x1)/2,y-h/2,(z0+z1)/2),x1-x0,h,z1-z0,c,k,0,e);
  // A sculpted stone skirt under a single, unbroken upper surface. Rise
  // and run on the five steps include their inlaid gold leading edges.
  for(const [l,{w,d}] of levels.entries()){
    const y=floors[l],h=l?.42:deck;
    if(l===0)panel(-w,w,-d,d,y,h,ice,jade,.044);
    else{
      const q=flights.find(f=>f.s>0&&f.l===l-1).u;
      panel(-w,w,-d,-flight,y,h,ice,jade);
      panel(-w,w,flight,d,y,h,ice,jade);
      panel(-q+width,q-width,-flight,flight,y,h,ice,jade);
      for(const s of [-1,1])panel(s<0?-w:q+width,s<0?-q-width:w,-flight,flight,y,h,ice,jade);
    }
    for(const [dh,wide,high,hue,k] of [[.06,.13,.097,light,au],[.185,.076,.152,river,jade],
      [.287,.089,.046,gold,au],[.356,.1,.095,red,cinnabar],...l?[]:[[.58,.154,.341,teal,jade],[.785,.202,.094,light,au],[.934,.248,.216,snow,nacre]]]){
      for(const s of [-1,1]){
        box(V(s*(w+wide*.42),y-dh,0),wide,high,2*d+wide*2,hue,k);
        if(!l&&s<0)for(const a of [-1,1])
          box(V(a*(entrance+w)/2,y-dh,-d-wide*.42),w-entrance,high,wide,hue,k);
        else box(V(0,y-dh,s*(d+wide*.42)),2*w,high,wide,hue,k);
      }
    }
    // Fine double perimeter rules. Keep the stair mouths free.
    for(const s of [-1,1])for(const dr of [.58,.72]){
      box(V(s*(w-dr),y+.003,0),.025,.006,2*(d-dr),gold,au);
      box(V(0,y+.003,s*(d-dr)),2*(w-dr),.006,.025,gold,au);
    }
  }
  for(let j=0;j<5;j++){
    const y=deck*(5-j)/5,z=-depth-tread*j;
    panel(-entrance,entrance,z-tread,z,y,y,shell,nacre,.026);
    box(V(0,y-.061,z-tread-.006),entrance*2,.048,.028,gold,au,0,.004);
    for(const s of [-1,1]){
      box(V(s*entrance,y*.5+.103,z-tread*.5),.24,y+.2,tread,teal,jade,0,.026);
      box(V(s*entrance,y+.201,z-tread*.5),.279,.067,tread,light,au,0,.019);
    }
  }
  emit('七寶基壇與五階');
  // Cut each tread back to its riser. Two gilded strings and an inclined
  // soffit span the load-bearing posts, leaving light under both returns.
  const stairSites=flights.map(q=>site(q.u,q.y,0,1,q.side>0?0:PI));
  const pitch=(x,t,h=0)=>V(x,h+storey*t,(2*t-1)*flight);
  function string(x,w,h,d,c,k){
    const section=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]];
    for(let j=0;j<4;j++)grid(1,1,(u,t,i)=>{
      const [a,b]=section[j+i];
      return [pitch(x+a*w*.5,t,h+b*d*.5),c,k];
    });
  }
  string(0,2*width,-.109,.228,river,jade);
  for(let j=0;j<steps;j++){
    const z=j*run-flight,y=rise*(j+1);
    panel(-width,width,z,z+run,y,rise,shell,nacre);
    box(V(0,y-.041,z-.004),width*2,.039,.016,light,au);
    box(V(0,y-.159,z-.002),width*2,.022,.011,teal,jade);
    for(const s of [-1,1])box(V(s*(width-.13),y+.002,z+run*.5),.051,.004,run,amber,au);
  }
  const bays=8,bay=2*flight/bays;
  for(const s of [-1,1]){
    const x=s*width;
    string(x-.025*s,.126,-.109,.232,teal,jade);
    string(x+.04*s,.021,-.033,.031,light,au);
    string(x+.041*s,.025,-.19,.036,gold,au);
    for(const [h,r,hue,k] of [[1.097,.054,red,cinnabar],[1.149,.019,light,au],[.373,.034,teal,jade]]){
      rod(pitch(x,0,h),pitch(x,1,h),r,hue,k,seg(10,7));
    }
    for(let i=0;i<=bays;i++){
      const p=pitch(x,i/bays);
      lathe(p,[[.091,-.016],[.101,.197],[.067,.25],[.051,.313],[.044,.942],[.076,.974],[.082,1.132],[.053,1.178]],jade,seg(12,8),teal);
      lathe(p,[[.084,1.125],[.087,1.154],[.065,1.171],[.021,1.187]],au,seg(12,8),light);
      ellipsoid(p.clone().add(V(0,1.212)),.052,.078,ice,nacre,seg(10,7),seg(6,4));
      if(!i)continue;
      const d=i*storey/bays-.187;
      box(V(x-.04*s,d/2,p.z-.044),.124,d,.134,red,cinnabar);
      for(const y of [.139,d-.058])
        box(V(x-.04*s,y,p.z-.044),.156,.094,.168,light,au);
    }
    const start=-flight+run*2;
    for(const [h,q,c,k] of [[.078,.156,teal,jade],[.171,.033,light,au]])
      box(V(x-.04*s,h,(flight+start)/2),.112,q,flight-start,c,k);
  }
  for(const [y,h,c,k] of [[.109,.218,river,jade],[.241,.052,light,au],
    [storey-.504,.195,teal,jade],[storey-.612,.034,light,au]])
    box(V(0,y,flight-.063),width*2,h,.134,c,k);
  emit('雙折長階',stairSites,147);

  // Slender jade tracery occupies the same two side planes and closed
  // landing end as the collision guards. The arch in each bay follows the
  // available height under the rake. The walking side stays unobstructed.
  function windowLeaf(at,b,h){
    const jamb=.77*b,top=h*.632;
    for(const s of [-1,1]){
      rod(at(s*jamb,-h),at(s*jamb,h),.021,teal,jade,5);
      for(const v of [-1,1]){
        const p=at(s*jamb,v*top),q=at(0,v*h);
        rod(p,q,.015,light,au,5);
        rod(p,at(0,0),.013,gold,au,4);
      }
    }
    const span=min(.198,b*.48,h*.42);
    if(span>.088){
      sweep(t=>at(span*cos(t*tau),span*sin(t*tau)),.019,teal,jade,seg(18,10),4);
      ellipsoid(at(0,0),span*.35,span*.49,light,au,seg(9,6),seg(6,4));
    }
  }
  for(const s of [-1,1]){
    const x=s*(width-.039);
    for(let i=1;i<bays;i++){
      const left=i*bay-flight-.044,lo=.183,top=i*storey/bays-.196;
      const h=(top-lo)*.5;
      const at=(u,v)=>V(x,lo+h+v,left+bay*.5+u);
      rod(at(-bay*.49,h),at(bay*.49,h),.036,teal,jade,6);
      windowLeaf(at,bay*.5,h);
      if(i>3)for(const k of [-1,1]){
        const q=at(k*bay*.385,h);
        rod(q,q.clone().add(V(0,k<0?.069:.685)),.021,gold,au,5);
      }
    }
    for(let j=0;j<bays;j++){
      const at=(u,v)=>pitch(s*width,(j+u)/bays,v);
      for(const k of [-1,1]){
        const path=t=>at(.5+.435*k*t,.737+.285*k*sin(PI*t));
        sweep(path,.017,light,au,seg(16,9),4);
      }
      rod(at(.5,.374),at(.5,1.075),.018,teal,jade,5);
      ellipsoid(at(.5,.737),.046,.072,ice,nacre,seg(8,6),4);
    }
  }
  const backZ=flight-.064,top=storey-.62;
  box(V(0,(top+.26)/2,backZ),.073,top-.26,.112,teal,jade);
  for(let j=0;j<3;j++){
    const h=(top-.26)/6,y=.26+(j*2+1)*h;
    if(j)box(V(0,y-h,backZ),width*2,.061,.108,teal,jade);
    for(const s of [-1,1])windowLeaf((u,v)=>V(s*width*.5+u,y+v,backZ),width*.5,h);
  }
  emit('折梯金縷花格',stairSites,76,false,false);
  // Corner posts and supporting shafts. A column has a continuous slight
  // entasis and two narrow fluted fillets beneath the cloud bracket.
  const posts=columns.map(([x,y,z])=>site(x,y,z));
  lathe(V(),[[.414,0],[.468,.083],[.478,.19],[.433,.282],[.425,.34],[.454,.392],[.454,.432],[.357,.51],[.321,.524]],
    nacre,seg(32,16),shell,.019,12);
  lathe(V(),[[.312,.51,plum],[.325,.72,red],[.319,1.63,coral],[.301,3.37,red],[.267,4.91,red],[.272,5.4,coral],[.306,6.07,plum]],
    cinnabar,seg(40,20));
  for(const [a,b,r] of [[.176,.222,.489],[.45,.473,.43],[.531,.684,.345],[.706,.763,.333],[4.43,4.554,.309],[4.86,4.914,.29],[5.02,5.23,.317]]){
    const bevel=min(.012,(b-a)*.38);
    lathe(V(),[[r-.05,a],[r,a+bevel],[r,b-bevel],[r-.04,b]],au,seg(24,12),light);
  }
  lathe(V(),[[.287,4.51],[.36,4.68],[.325,4.815],[.28,4.87]],jade,seg(24,12),teal,.066,8);
  emit('珊瑚柱與白玉覆蓮',posts);
  // A crossed bracket rises from a narrow bearing and spreads the eave
  // load out in three steps. The ends curve up to catch the rail below.
  for(let j=0;j<3;j++){
    const y=5.03+j*.283,w=.50+.342*j;
    for(const a of [0,PI/2]){
      const h=P(a+PI/2,1);
      box(V(0,y,0),w*2,.156,.27,j%2?red:teal,j%2?cinnabar:jade,a,.022);
      for(const s of [-1,1]){
        const p=h.clone().multiplyScalar(s*(w-.166)).add(V(0,y+.12));
        box(p,.343,.207,.35,shell,nacre,a,.028);
        box(p.clone().add(V(0,.082)),.41,.086,.381,gold,au,a,.018);
        box(p.clone().add(V(0,.134)),.38,.066,.33,river,jade,a,.014);
      }
    }
  }
  emit('十字承托',posts,118);
  // Interlocked beams, with a recessed gold line on both faces. The
  // openings between side galleries are deliberately full walking height.
  for(const [l,{bays,face}] of levels.entries()){
    const y=floors[l],a=bays.at(-1);
    for(const s of [-1,1]){
      for(const [h,d,w,c,k] of [[5.84,.282,.52,plum,cinnabar],[5.66,.104,.57,gold,au],[5.454,.318,.407,teal,jade],[5.25,.057,.44,bright,au]]){
        box(V(0,y+h,s*face),2*a+.56,d,w,c,k);
        box(V(s*a,y+h,0),w,d,2*face,c,k);
      }
    }
  }
  emit('金縷彩梁');
  // Square bays surround the original, circular lotus lamp. Their joists
  // stop at the actual floor openings. The two lower ceilings have the
  // same section, the upper one meets the thin plate under the ridge.
  const ceilings=floors.map((y,i)=>y+(i<2?storey-.42:6.11-.168));
  const pitchBay=2.56,inner=1.5*pitchBay,outer=2.5*pitchBay,coffers=[];
  const joist=(x,y,z,len,a,main=false)=>{
    const w=main?.178:.112,h=main?.181:.103;
    box(V(x,y-h/2,z),len,h,w,main?teal:river,jade,a);
    box(V(x,y-h-.013,z),len,.029,w+.024,light,au,a);
    box(V(x,y-h-.043,z),len,.037,w-(main?.057:.016),main?red:teal,main?cinnabar:jade,a);
  };
  for(const side of [-1,1]){
    for(const edge of [inner,outer]){
      joist(side*edge,0,0,2*outer,PI/2,true);
      joist(0,0,side*edge,2*outer+.178,0,true);
    }
    for(const arm of [-1,1]){
      joist(side*pitchBay/2,0,arm*2*pitchBay,pitchBay,PI/2);
      joist(arm*2*pitchBay,0,side*pitchBay/2,pitchBay,0);
    }
  }
  // Three low courses of the octagonal setting rise towards the lamp.
  for(let j=0;j<8;j++){
    const a=j*PI/4;
    for(const [r,h,w,d,c,k] of [[3.566,.062,.183,.128,teal,jade],
      [3.566,.144,.209,.043,gold,au],[3.567,.191,.147,.059,plum,cinnabar],
      [3.567,.227,.101,.022,light,au]]){
      box(P(a,r,-h),2*(r+w*.5)*Math.tan(PI/8),d,w,c,k,a);
    }
    if(j%2){
      const p=P(a,4.436,-.035);
      ring(p,.418,.023,light,au,seg(28,16),5);
      ring(p,.347,.038,teal,jade,seg(24,14),5);
      ellipsoid(p,.144,.102,shell,nacre,seg(12,7),seg(7,4));
    }else rod(P(a,3.62,-.083),P(a,3.829,-.083),.067,light,au,6);
  }
  emit('懸燈八角疊枋',ceilings.map(y=>site(0,y,0)),106,false,false);
  for(const [l,y] of ceilings.entries()){
    // The paired flights reverse direction and exchange sides on level two.
    const hole=flights.find(q=>q.l===l&&q.s===1);
    const start=hole?hole.u-width-.11:0,end=hole?hole.u+width+.11:0;
    const spans=hole?[[outer,start],[end,levels[l+1].w-.19]]:[[outer,8.96],[8.96,11.491]];
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
      if(max(abs(i),abs(j))===2)coffers.push(site(pitchBay*i,y,pitchBay*j));
    for(const s of [-1,1]){
      for(const [left,right] of spans){
        const len=right-left,u=s*(right+left)/2;
        if(len<.25)continue;
        if(left>outer&&hole)joist(s*left,y,0,2*outer,PI/2,true);
        joist(s*right,y,0,2*outer,PI/2,true);
        for(let j=-2;j<=3;j++)
          joist(u,y,(j-.5)*pitchBay,len,0);
        if(len>2.23)for(let j=-2;j<=2;j++)coffers.push(site(u,y,pitchBay*j));
      }
      const edge=levels[l].face-.21;
      if(edge>outer)for(const u of [-outer,-inner,-pitchBay/2,pitchBay/2,inner,outer])
        joist(u,y,s*(edge+outer)/2,edge-outer,PI/2,abs(u)===inner);
    }
  }
  emit('樓梯口與兩廊次梁',undefined,96,false,false);
  // One recessed eight-leaf rosette is instanced around the opening. Keep
  // all the small relief out of the distant reflection and shadow passes.
  for(const s of [-1,1]){
    box(V(0,-.009,s*1.033),2.083,.022,.025,gold,au);
    box(V(s*1.033,-.009,0),.025,.022,2.043,gold,au);
  }
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    box(P(a,.809,-.019),.687,.043,.041,teal,jade,a);
    box(P(a,.809,-.046),.687,.015,.025,light,au,a);
  }
  ellipsoid(V(0,-.04),.092,.084,shell,nacre,seg(9,6),seg(5,4));
  emit('小藻井與嵌玉心',coffers,61,false,false);
  // Alternating panels stay quiet, so the suspended lotus remains the
  // brightest and largest flower in the hall.
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    grid(seg(4,2),seg(4,3),(u,t)=>{
      const w=sin(PI*t),v=2*u-1;
      const h=-.025-.093*w*(1-v*v);
      return [P(a+v*(.008+.308*w**.748),.073+.48*t,h),mix(i%2?ice:honey,teal,t*.74),jade];
    });
  }
  ring(V(0,-.032),.552,.031,gold,au,seg(24,16),4);
  const petals=coffers.filter(([x,,z])=>!(Math.round((abs(x)+abs(z))/pitchBay)%2));
  emit('小藻井蓮蕊',petals,54,false,false);

  // Very shallow metal and stone inlays. No extra collision plate. Leave
  // the players' lotuses, the approach and both stair openings clear.
  const inlay=(r,w,c,k=au)=>{
    grid(seg(96,52),1,(u,t)=>[P(-tau*u,r+(t-.5)*w,.004),c,k],true);
  };
  for(const [r,w,c] of [[.164,.021,light],[.224,.012,gold],[.368,.041,light],[.436,.014,gold],
    [1.873,.016,light],[1.916,.033,gold],[2.169,.012,light]])inlay(r,w,c);
  inlay(.078,.145,honey,nacre);
  inlay(.194,.034,teal,jade);
  const n=12;
  for(let i=0;i<n;i++){
    const a=i*tau/n,colour=i%2?mix(ice,turq,.438):mix(pale,ice,.434);
    const leaf=(v,t)=>{
      const w=.003+sin(PI*t)**.715;
      return P(a+.227*v*w+.046*sin(PI*t),.492+1.304*t,.004);
    };
    // Share the edge of each vein with the two inlaid halves. Overlaid
    // coplanar lines would flicker when seen obliquely from the pool.
    grid(1,seg(14,9),(u,t)=>[leaf(.027*(1-2*u),t),honey,au]);
    for(const s of [-1,1]){
      grid(seg(3,2),seg(14,9),(u,t)=>{
        const v=s*(.027+.91*(s>0?1-u:u));
        return [leaf(v,t),mix(ice,colour,.197+.75*t-.12*abs(v)),jade];
      });
      grid(1,seg(14,9),(u,t)=>{
        const v=s*(.937+.063*(s>0?1-u:u));
        return [leaf(v,t),light,au];
      });
    }
    grid(2,6,(u,t)=>[P(a+(.003+.117*sin(PI*t))*(1-2*u),.244+.084*t,.004),i%2?light:turq,i%2?au:jade]);
    // The cut in the border follows a leaf and tapers back to a point.
    grid(2,seg(10,6),(u,t)=>{
      const v=1-2*u,w=.003+sin(PI*t);
      return [P(a+(t-.5)*.455,2.041+.038*v*w,.004),i%2?gold:mix(ice,teal,.63),i%2?au:jade];
    });
  }
  for(const side of [-1,1])for(const dir of [-1,1]){
    const x=side*3.086;
    for(const u of [-1,1])box(V(x+u*.046,.002,dir*3.727),.018,.004,6.944,light,au);
    const accent=(u,t)=>V(x+side*(1-2*u)*(.002+.074*sin(PI*t)),.004,dir*(7.156+.381*t));
    grid(6,8,(u,t)=>[accent(side===dir?u:1-u,t),gold,au]);
    grid(4,6,(u,t)=>[V(x+(.003+.093*sin(PI*t))*(1-2*u)*dir,.004,.192*t*dir),teal,jade]);
  }
  emit('聽樂中庭金鈿蓮紋',floors.map(y=>site(0,y,0)),53,false,false);
  // A run is split at the same posts in both the mesh and the walking
  // survey. Use one repeated openwork panel instead of a solid opaque wall.
  const fencePosts=[],leaves=[],endpoints=new Set();
  for(const {u,v,du,dv,y} of railings){
    const len=2*(du||dv),n=max(1,Math.round(len/1.84)),w=len/n,a=du?0:-PI/2;
    for(const [h,r,c,k] of [[.156,.12,teal,jade],[.285,.062,bright,au],[.873,.058,gold,au],[.947,.089,red,cinnabar],[.996,.038,light,au]])
      box(V(u,y+h,v),len,r,.093,c,k,a);
    for(let j=0;j<=n;j++){
      const x=u+du*(2*j/n-1),z=v+dv*(2*j/n-1),key=[x,y,z].map(q=>q.toFixed(3)).join(',');
      if(!endpoints.has(key)){fencePosts.push(site(x,y,z));endpoints.add(key);}
      if(j<n)leaves.push(site(x+(du?w/2:0),y+.577,z+(dv?w/2:0),min(1,w/1.7),a));
    }
  }
  emit('三層曲欄');
  lathe(V(),[[.113,0],[.122,.21],[.081,.268],[.071,.878],[.093,1.01],[.113,1.072],[.051,1.14]],nacre,seg(12,8),shell);
  lathe(V(),[[.071,1.08],[.125,1.132],[.085,1.173],[.044,1.19]],au,seg(12,8),gold);
  ellipsoid(V(0,1.216),.079,.104,ice,lamp,seg(10,6),seg(6,4));
  emit('玉欄燈珠',fencePosts,133);
  for(const sign of [-1,1]){
    const p=t=>V(.34*sign*(1+sin(t*tau)),.249*cos(t*tau)*(.22+.78*abs(sin(t*PI*2.))),0);
    sweep(p,.018,t=>mix(turq,light,sin(t*tau)*.5+.5),jade,seg(30,16),4);
    rod(V(.676*sign,-.27,0),V(.676*sign,.27,0),.031,teal,jade);
  }
  ellipsoid(V(),.099,.15,light,au,8,5);
  emit('透雕迴紋',leaves,65,false,false);
  // The eaves and their undersides use the very same four corner curves.
  // The first two end inside the upper slab. The last four slopes meet one
  // broad ridge. Every seam has a solid cap, including the upswept hips.
  const roofs=[
    [18.14,14.16,14.866,10.837,5.513,7.23,.928,teal,river],
    [16.64,12.49,13.43,9.643,11.98,13.63,.966,river,azure],
    [15.37,11.32,6.61,.017,19.138,23.785,1.243,azure,teal]
  ];
  const bells=[],faces=[],crowns=[];
  for(const [l,[W,D,w,d,b,h,lift,base,second]] of roofs.entries()){
    for(let j=0;j<4;j++){
      const vertical=j%2===1,phase=j*PI/2,sign=j<2?1:-1;
      const count=Math.round(2*(vertical?D:W)/(low?.87:.548));
      function seat(s,t,dy=0){
        const u=s*2-1,x=W+(w-W)*t,z=D+(d-D)*t;
        const y=b+(h-b)*(.23*t+.77*t*t)+lift*abs(u)**4*(1-t)**2+dy;
        return vertical?V(sign*x,y,-sign*z*u):V(sign*x*u,y,sign*z);
      }
      const m=seg(32,20),n=l===2?seg(14,8):seg(7,5);
      grid(m,n,(s,t)=>[seat(s,t),mix(base,second,.78*t+.14*abs(2*s-1)),jade]);
      grid(m,n,(s,t)=>[seat(1-s,t,-.199),mix(teal,night,.38+t*.46),jade]);
      grid(m,1,(s,t)=>[seat(s,0,-t*.199),light,au]);
      for(const [dy,r,col,k] of [[.052,.074,light,au],[-.092,.12,river,jade],[-.219,.053,bright,au]])
        sweep(s=>seat(s,0,dy),r,col,k,m,seg(8,5));
      sweep(t=>seat(0,t,.076),t=>.101+.097*(1-t)**3,light,au,n*2,seg(10,6));
      sweep(t=>seat(0,t,-.183),.121,plum,cinnabar,n*2,6);
      const point=seat(0,0);
      bells.push(site(point.x,point.y-.245,point.z,1,phase));
      crowns.push(site(point.x,point.y+.056,point.z,1,phase-PI/4));
      faces.push({seat,count,l});
    }
    // A closed upper ridge or floor-to-roof transition at the far end
    // of each roof course. No flat roof plate behind the tiling.
    if(l===2){
      box(V(0,h-.074,0),2*w+.093,.327,.372,red,cinnabar,0,.056);
      box(V(0,h+.123,0),2*w+.186,.157,.435,light,au,0,.043);
      for(const s of [-1,1]){
        const curl=t=>V(s*(w-.63+1.44*t),h+.08+1.05*t*t,.015);
        sweep(curl,t=>.196*(1-.77*t),light,au,seg(24,12),8);
        sweep(t=>V(s*(w-.49+1.14*t),h+.103+.354*sin(t*PI)+.572*t,0),
          t=>.062*(1-.75*t),gold,au,seg(22,12),6);
      }
    }
    emit('第'+(l+1)+'重琉璃翼簷');
  }
  // Curved glazed roll tiles. Rafter tails emerge from the lower plane.
  // Terminate them at a common edge rather than letting them pierce the roof.
  for(const {seat,count,l} of faces){
    const r=l===2?.08:.066;
    for(let i=1;i<count;i++){
      const s=i/count,end=l===2?.946:.96;
      const c=i%7===0?turq:l===2?'137dcc':l===1?'209ebf':'15ad9f';
      sweep(t=>seat(s,t*end,r*.66),t=>r*(1-.58*t),c,jade,l===2?seg(15,9):seg(7,4),seg(7,4));
      if(i%2===0)sweep(t=>seat(s,t*(l===2?.294:.946),-.279),.067,red,cinnabar,6,4);
    }
    for(let i=1;i<=(l===2?9:3);i++){
      const t=i/(l===2?10:4);
      sweep(s=>seat(s,t,.015),.019,l===2?river:teal,jade,seg(32,16),4);
    }
  }
  emit('筒瓦與朱椽',[site()],117,false,false);
  // On each corner an openwork gilt fin, counter-leaf, and a hanging
  // crystal. The gem is picked in world space and plays the hall chime.
  const curl=t=>V(0,.011+.89*t**2,-1.141+1.463*t);
  sweep(curl,t=>.116*(1-.79*t),light,au,seg(20,12),8);
  for(const s of [-1,1]){
    sweep(t=>V(s*.149*sin(PI*t),.184+.309*sin(t*PI)+.31*t,-.925+.953*t),
      t=>.046+.045*sin(t*PI),gold,au,seg(18,10),6);
  }
  ellipsoid(V(0,.327,-.321),.143,.191,coral,crystal);
  emit('展翼金葉',crowns,216);
  lathe(V(),[[.117,-.294],[.159,-.237],[.062,-.093],[.109,.022]],au,12,light);
  garland(t=>V(0,-.304-.88*t,0),.046,12);
  lathe(V(),[[.01,-1.726],[.152,-1.559],[.27,-1.441],[.228,-1.271],[.083,-1.183],[.008,-1.134]],lamp,14,amber,.062,7);
  for(const [y,r] of [[-1.69,.099],[-1.214,.165],[-1.437,.274]])ring(V(0,y),r,.015,light,au,18,5);
  drop(V(0,-1.736),1.1,turq);
  emit('飛簷垂鈴',bells,153);
  for(const [x,y,z] of bells)chimes.push([V(X+x,y-1.457,Z+z),.347]);
  // Lotus ridge boss, seven cloud fillets and a cut, glowing heart.
  lathe(V(),[[.126,.032],[.789,.052],[.828,.163],[.547,.244],[.486,.36],[.273,.56],[.161,.647]],
    au,32,light,.074,12);
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const at=t=>V(s*(.121+(2.11-i*.37)*t),.391+.271*i+.285*sin(PI*t)-t*(.212+.291*i),0);
    sweep(at,t=>.072*(1-.61*t),gold,au,24,6);
  }
  ellipsoid(V(0,.966,0),.372,.504,'feac46',lamp,24,12);
  for(let j=0;j<8;j++)sweep(t=>P(tau*j/8,.419*sin(t*PI),.455+t*1.036),.023,light,au,18,6);
  lathe(V(),[[.223,1.412],[.111,1.537],[.151,1.595],[.033,1.74],[.005,1.901]],au,18,light);
  emit('明珠正脊',[site(0,23.785,0)]);
  // Pearl festoons between the bearing points, each lower garland
  // supporting a small stone. The centre of each bay remains open.
  const swags=[];
  for(const [l,{bays,face}] of levels.entries())for(const s of [-1,1]){
    for(let i=1;i<bays.length;i++){
      const x0=bays[i-1],x1=bays[i],n=Math.round((x1-x0)/4.42);
      for(let k=0;k<n;k++)swags.push(site(x0+(k+.5)*(x1-x0)/n,floors[l]+5.196,face*s,(x1-x0)/(4.48*n),s>0?0:PI));
    }
    for(let i=-1;i<=1;i++){
      const span=2*face/3;
      swags.push(site(s*bays.at(-1),floors[l]+5.196,i*span,span/4.48,s*PI/2));
    }
  }
  for(const [gap,dr,r] of [[.47,0,.031],[.726,.042,.038]]){
    garland(t=>V((t-.5)*4.48,-gap*4*t*(1-t),dr),r,seg(36,22),shell);
  }
  for(let j=-2;j<=2;j++){
    const t=j/6+.5,p=V(4.48*(t-.5),-.726*4*t*(1-t),.046);
    garland(t=>p.clone().add(V(0,-t*.214)),.026,4);
    drop(p.clone().add(V(0,-.236)),j?.586:.865,j===0?coral:turq);
  }
  emit('真珠交露',swags,92,false,false);
  // Three concentric ceiling roses of inlaid stone and gold hoops.
  // The upper lanterns are also sound sources in the actual game.
  const lights=floors.map(y=>site(0,y+4.19,0,1.025));
  A.chandelier(turq);
  emit('七寶懸燈',lights,138);
  for(const [,y,,s] of lights)chimes.push([V(X,y-.715*s,Z),.664*s]);
  const roseSites=floors.map(y=>site(0,y+5.903,0));
  lathe(V(),[[.009,-.011],[1.826,-.018],[2.01,-.09],[2.677,-.079],[2.826,.034],[3.335,.043],[3.387,.117],[.01,.117]],jade,64,teal);
  for(const [r,h,w] of [[.886,-.028,.045],[1.899,-.053,.09],[2.01,-.096,.042],[2.687,-.067,.072],[3.331,.044,.058]])
    ring(V(0,h),r,w,light,au,seg(72,44),6);
  for(let i=0;i<20;i++){
    grid(seg(8,5),seg(10,6),(u,t)=>{
      const s=sin(t*PI),q=2*u-1,a=(i+q*.482*(s+.0003)**.7)*tau/20,r=.512+2.116*t;
      return [P(a,r,-.11-.264*s*(1-q*q)),mix(i%2?ice:shell,coral,t*t),nacre];
    });
    const a=tau*i/20;
    ellipsoid(P(a,3.051,.014),.148,.105,i%2?amber:turq,lamp,seg(12,8),6);
  }
  emit('蓮華藻井',roseSites,104);
  // The top ceiling sits below the main roof so the rafters stay visible.
  panel(-11.62,11.62,-7.879,7.879,floors[2]+6.11,.168,teal,jade);
  emit('閣頂平棊');
  // A narrow waist of coloured glass and clouds beneath the rear beams.
  const screens=[];
  for(const [l,{bays,face}] of levels.entries())for(let j=1;j<bays.length;j++){
    const u=bays[j-1],v=bays[j],n=Math.round((v-u)/2.46);
    for(let k=0;k<n;k++)screens.push(site(u+(k+.5)*(v-u)/n,floors[l]+3.865,face,(v-u)/(2.6*n),0));
  }
  const arc=t=>V(1.29*cos(t*PI),.923-.729*sin(t*PI),0);
  sweep(arc,.072,light,au,seg(24,14),6);
  for(const s of [-1,1]){
    const curve=t=>V(s*(.53+.749*t),.097+.58*t*t+.115*sin(t*tau),0);
    sweep(curve,.048,gold,au,seg(20,12),6);
  }
  ellipsoid(V(0,.168,0),.14,.223,coral,crystal);
  emit('雲頭鏤金橫披',screens,92);
  function update(eye){
    const d2=(eye.x-X)**2+(eye.z-Z)**2+max(0,eye.y-25)**2;
    for(const {mesh,range} of batches)mesh.visible=d2<(range*(low&&range<200?.76:1))**2;
  }
  return {batches,update,roofs};
}
const poolGallery404=overheadGallery404(THREE,daylight403,LOW,poolTower404);
