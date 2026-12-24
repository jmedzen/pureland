// 瓔珞水邸 · A two-storey house around a square, daylit water court.
// The stair, landings, openings, rose tracery, covered loggia and daybed
// are all accessible. The upper floor is open above the pool and the stair.
function loggia404(k){
  const {V,P,PI,tau,sin,cos,low,grid,lathe,box,rod,ring,sweep,cubic,ellipsoid,bead,mix,garland,drop,
    site,batch,wall,border,boss,lights,chimes,chandelier,amber,compass,impluvium,
    au,jade,nacre,crystal,cinnabar,marble,silver,lamp,silk,ice,ocean,indigo,ruby,high,moon,gold,turq}=k;
  const rose='dc4865',blush='ff99a3',peach='ffe0d0',berry='ad1757',opal='ffeddf',azure='157eab',
    violet='a463d8',shell='fff3d9',sea='196a93',mint='52d7d6',plum='d2508c';
  const deck=5.34,W=12.6,D=7.2;
  const base=[],tier=[],inner=[],outer=[],side=[],walls=[],middle=[];
  const beam=(x,y,z,w,h,d,c,b=marble,e=.009)=>box(V(x,y,z),w,h,d,c,b,0,e);
  for(const s of [-1,1]){
    for(let j=-3;j<=3;j++){
      const x=j*3.6,a=s>0?0:PI,z=s*D;
      outer.push(site(x,0,z,1,a));
      if(j!==0&&Math.abs(j)>=2)walls.push(site(x,0,z,1,a));
      if(Math.abs(j)<=1){
        inner.push(site(x,0,z*.5,1,a));
        if(s>0)middle.push(site(x,0,z));
      }
    }
    for(let j=-1.5;j<=1.5;j++){
      side.push(site(s*W,0,j*3.6,1,s*PI/2));
      if(j===-.5||j===.5)walls.push(site(s*W,0,j*3.6,1,s*PI/2));
    }
    for(const t of [-1,1])inner.push(site(s*5.4,0,t*1.8,1,s*PI/2));
    for(let j=-3.5;j<=3.5;j++)base.push(site(j*3.6,0,s*D));
    for(let j=-1;j<=1;j++)base.push(site(s*W,0,j*3.6));
    for(let j=-1.5;j<=1.5;j++)base.push(site(j*3.6,0,s*3.6));
    base.push(site(s*5.4,0,0));
  }
  const elevations=[...outer,...side],all=[...elevations,...inner];
  for(const [x,,z] of base){
    tier.push(site(x,deck,z,.926));
    wall(x,z,.292,11.743);
  }
  for(const [x,,z,,a] of walls)wall(x,z,.121,5,1.798*cos(a),-1.798*sin(a));
  // Slender bundles of four shafts. The little colonnettes split into the
  // arrises of adjacent archivolts at their springing point.
  const col=(h,top)=>{
    // Bed the foot three millimetres into its support, avoiding coincident
    // lower faces in the ray query at the floor.
    beam(0,.0885,0,.773,.183,.773,opal,marble,.016);
    lathe(V(),[[.412,.163],[.4,.209],[.354,.244],[.318,.292],[.347,.361],[.32,.419],[.279,.468],
      [.265,.611],[.226,h-.722],[.229,h-.64],[.275,h-.565],[.337,h-.422],[.397,h-.34],
      [.474,h-.216],[.479,h-.167]],marble,24,top?peach:opal,.037,8);
    for(const [y,r,b] of [[.219,.366,.023],[.36,.349,.02],[.474,.295,.014],[.57,.271,.016],[h-.616,.259,.024],
      [h-.511,.312,.027],[h-.223,.467,.024],[h-.156,.491,.022]])ring(V(0,y),r,b,high,au,24,5);
    for(let j=0;j<8;j++){
      const a=PI*j/4;
      if(!(j%2)){
        sweep(t=>P(a,.265-.029*t,.537+(h-1.145)*t),t=>.058-.014*t,top?turq:rose,crystal,2,8);
      }
      const at=(t,w)=>P(a+.325*sin(t*PI)*w,.284+.147*t+.066*sin(t*PI)+.068*t**4,h-.574+.394*t);
      grid(low?6:10,low?5:9,(u,t)=>[at(t,u*2-1).add(P(a,.02*(1-Math.abs(u*2-1))*sin(t*PI))),mix(amber,high,.492+.415*cos(u*4*PI)),au]);
      ellipsoid(at(.721,0),.048,.076,j%2?rose:turq,crystal,8,4);
    }
    // R438. Between the jewelled pilasters a gold vine climbs the shaft, with
    // leaves of green and blue stone and a small ruby flower at every turn.
    for(let j=0;j<4;j++){
      const a=PI*(j*2+1)/4,turns=3.5,skin=t=>.268-.031*t;
      const vine=t=>P(a+.31*sin(t*turns*tau),skin(t)+.004,.63+(h-1.42)*t);
      sweep(vine,.0075,high,au,low?20:34,3);
      for(const s of [-1,1])sweep(t=>P(a+PI/4*.62*s,skin(t)+.003,.6+(h-1.36)*t),.006,gold,au,1,3);
      for(let i=0;i<14;i++){
        const t=(i+.5)/14,d=i%2?1:-1,q=vine(t),leaf=P(a+.31*sin(t*turns*tau)+d*.17,skin(t)+.006,.63+(h-1.42)*t+.05);
        sweep(u=>q.clone().lerp(leaf,u),.004,high,au,1,3);
        ellipsoid(leaf,.019,.045,i%3?'1fae84':'3f97f0',jade,6,4);
        if(i%4===1){
          const b=a-.19*sin(t*turns*tau),y=.63+(h-1.42)*t+.012,R=skin(t);
          const heart=P(b,R+.009,y);
          sweep(u=>q.clone().lerp(heart,u),.004,high,au,2,3);
          for(let k=0;k<6;k++){
            const f=k*tau/6,r=.03;
            ellipsoid(P(b+r*cos(f)/R,R+.006,y+r*sin(f)),.0185,.0205,k%2?rose:'f4568c',cinnabar,5,3);
          }
          ellipsoid(heart,.013,.013,high,au,6,4);
        }
      }
    }
    beam(0,h-.096,0,.929,.196,.929,opal,marble,.024);
    beam(0,h-.018,0,.986,.049,.986,high,au,.009);
  };
  col(3.117,false);batch('赤珠雕柱',base,153,true);
  col(3.166,true);batch('層廊束柱',tier,153,true);
  // Lower fan vault. Every bay is open under its intrados.
  const spring=3.112;
  const round=(t,r=1.5,z=0)=>V(-r*cos(PI*t),spring+1.108*r*sin(PI*t),z);
  for(const s of [-1,1]){
    const z=.239*s;
    grid(26,1,(u,t)=>[round(u,1.474,z).lerp(V(-1.8*cos(u*PI),5.081,z),t),peach,marble]);
    for(const d of [-1,1])grid(1,1,(u,t)=>[V(d*(1.474+.326*u),spring+(5.081-spring)*t,z),peach,marble]);
    for(const [r,w,y,c,b] of [[1.523,.159,.015,opal,marble],[1.598,.045,.066,gold,au],[1.664,.094,.029,rose,cinnabar],
      [1.731,.033,.067,high,au]])border(22,t=>round(t,r,z+s*y),w,.083,c,b);
    for(const d of [-1,1]){
      const end=V(d*1.365,4.722,z+s*.041);
      sweep(t=>V(d*(.932+.646*t),4.979-.63*t,z+s*.065),.037,opal,marble,1,6);
      ellipsoid(end,.134,.138,azure,crystal,10,6);
    }
  }
  grid(25,1,(u,t)=>[round(u,1.466,(t-.5)*.485),plum,jade]);
  for(let j=0;j<16;j++)rod(round(j/15,1.478,-.251),round(j/15,1.478,.251),.024,high,au,5);
  batch('底層連拱',all,148);
  // A royal ogee over two small lancets. The upper rose and quatrefoil
  // are nested in the negative space of the two ribs, not cutout decals.
  const peak=deck+5.673,sill=deck+2.918;
  const ogee=(s,x,r,y,h,z)=>cubic(V(x+r*s,y,z),V(x+r*s*.971,y+.592*h,z),
    V(x+.169*s*r,y+.579*h,z),V(x,y+h,z));
  for(const s of [-1,1]){
    const curve=ogee(s,0,1.589,sill,peak-sill,0);
    for(const side of [-1,1]){
      const z=side*.204;
      grid(20,1,(u,t)=>{
        const p=curve(u);p.z=z;
        return [p.lerp(V(1.8*s,11.306,z),t),mix(rose,peach,sin(PI*u)),cinnabar];
      });
      grid(1,1,(u,t)=>[V(s*(1.573+u*.227),sill+t*(11.311-sill),z),blush,marble]);
      border(20,t=>curve(t).add(V(0,0,z)),.209,.116,opal,marble);
      for(const d of [-1,1]){
        const line=ogee(s,0,1.59+.107*d,sill,peak-sill+d*.113,z+side*.055);
        sweep(line,.034,high,au,21,6);
      }
      boss(1.328*s,10.729,z+side*.062,.316,6,azure,high);
    }
    grid(20,1,(u,t)=>[curve(u).add(V(0,0,(t-.5)*.4)),opal,marble]);
    for(const sign of [-1,1]){
      const line=ogee(s,sign*.733,.732,sill,1.228,0);
      border(15,line,.128,.209,ice,marble);
      sweep(t=>line(t).add(V(0,0,.132)),.027,gold,au,15,5);
    }
  }
  const roseY=10.055;
  const roseAt=(a,r,z)=>V(sin(a)*r,roseY+cos(a)*r,z);
  border(40,t=>roseAt(tau*t,.673,0),.109,.255,opal,marble);
  for(const z of [-.137,.137]){
    sweep(t=>roseAt(t*tau,.629,z),.024,gold,au,31,6);
    sweep(t=>roseAt(t*tau,.481+.108*cos(4*t*tau),z),.048,opal,marble,44,6);
  }
  grid(48,2,(u,t)=>[roseAt(tau*u,.005+t*.625,0),mix('ff744a',plum,.551+.41*cos(4*tau*u)),crystal]);
  boss(0,roseY,.012,.414,8,'ffbd69');
  const foot=deck+.834;
  lathe(V(),[[.117,foot],[.137,foot+.096],[.099,foot+.208],[.072,sill-.253],
    [.128,sill-.139],[.195,sill-.033],[.181,sill+.039]],marble,12,ice);
  for(const [r,y] of [[.123,foot+.156],[.151,sill-.079]])ring(V(0,y),r,.021,gold,au,12,5);
  batch('雙尖拱與四葉花窗',elevations,164,true);
  // The gallery facing the inner pool is fully open. Thin trellises carry
  // pearl drops over its smaller spans.
  beam(0,10.874,0,3.602,.606,.581,rose,cinnabar,.042);
  for(const s of [-1,1]){
    const curve=ogee(s,0,1.576,sill,2.519,0);
    border(18,curve,.229,.369,opal,marble);
    for(const z of [-.199,.199])sweep(t=>curve(t).add(V(0,0,z)),.049,high,au,18,5);
  }
  garland(t=>V((t-.5)*3.111,8.22+1.017*sin(t*PI),0),.042,24);
  drop(V(0,9.224),1.133,rose);
  batch('內天井珠簾',inner,91);
  // Full-height faceted screens shade the side rooms. The central bay and
  // corner passages remain completely clear.
  // Pale streaked glass with a central rosette and a pair of climbing
  // stems. Each screen has a finished inner as well as an outer face.
  grid(low?22:42,low?8:18,(u,t)=>{
    const x=1.677*sin(PI*(u-.5)),h=3.104+1.702*sin(u*PI);
    const c=mix('236bc1','86f8eb',.57*sin(PI*t)+.229*sin(PI*4*u)**2+.19*t);
    return [V(x,.018+(h-.016)*t,-.001),c,crystal];
  });
  for(const s of [-1,1]){
    for(const r of [.991,1.262])sweep(t=>V(s*(r+.129*sin(2*PI*t)*sin(PI*t)),.14+2.967*t,0),.026,high,au,16,6);
    for(const r of [.399,.676]){
      sweep(t=>V(s*r*sin(t*PI)**.802,.144+2.963*t,0),.034,gold,au,22,6);
      sweep(t=>V(s*(r+(1.553-r)*t),1.619+1.474*sin(PI*t*.491)**.912,0),.021,high,au,13,6);
      sweep(t=>V(s*(r+(1.553-r)*t),1.619-1.473*sin(PI*t*.491)**.912,0),.021,high,au,13,6);
    }
    for(let j=0;j<4;j++){
      const t=(j+.5)/4;
      ellipsoid(V(s*1.122,.147+2.965*t),.096,.222,j%2?rose:amber,crystal,9,6);
    }
    for(const dir of [-1,1])sweep(t=>V(s*.37*sin(PI*t),1.621+dir*1.444*t,dir*.02),.013,high,au,9,5);
  }
  for(const h of [.111,.193,3.094])beam(0,h,0,3.454,.064,.116,high,au);
  for(const h of [1.62,3.09]){
    const r=h>2?.517:.333;
    for(const a of [-1,1])boss(0,h,a*.062,r,8,h>2?rose:opal,high);
    for(const a of [-1,1])ellipsoid(V(0,h,a*.084),r*.242,r*.242,h>2?peach:ruby,crystal,9,6);
  }
  for(let j=0;j<9;j++){
    const a=j/8;
    rod(round(a,.511,.0),round(a,1.454,.0),.022,gold,au,6);
    if(j%2)sweep(t=>round((j+sin(t*tau)*.523)/8,.99+.416*cos(t*tau)),.021,high,au,17,5);
  }
  batch('水色鉛條花屏',walls,166,true);
  // Balcony and parapet. Mouth-blown balusters echo the round drops in the
  // pendants. Set the balustrade in from the edges by its true half width.
  const rails=[...all.filter(([x,y,z])=>!(z>7&&Math.abs(x)<5.1)),...middle.map(([x])=>site(x,0,D+1.54))];
  const balustrade=(span=3.6)=>{
    for(const [h,w,b,c,type] of [[.076,.155,.271,ice,marble],[.173,.052,.237,high,au],
      [.828,.104,.201,peach,marble],[.91,.1,.26,ice,marble],[.965,.04,.265,high,au]])
      beam(0,deck+h,0,span,w,b,c,type,.012);
    for(let j=-4;j<=4;j++){
      const p=V(j*span*.099,deck);
      lathe(p,[[.124,.16],[.122,.242],[.069,.293],[.11,.39],[.093,.465],[.051,.588],
        [.059,.674],[.099,.71],[.114,.803]],marble,10,opal);
      lathe(p,[[.106,.387],[.117,.415],[.116,.443]],au,10,gold);
    }
  };
  balustrade();
  batch('上層寶欄',rails,116,true);
  for(const [x,,z,,a] of rails)wall(x,z,.135,deck+1,1.8*cos(a),-1.8*sin(a),deck-.146);
  for(const s of [-1,1]){
    beam(s*5.384,deck+.439,7.984,.225,.907,1.553,mint,jade);
    beam(s*5.384,deck+.939,7.984,.279,.089,1.553,high,au);
    wall(s*5.384,7.984,.139,deck+1,0,.776,deck);
  }
  // Each flight is just under 17 cm per riser. The slab is cut around the
  // actual run, so a visitor never walks through a ceiling or invisible wall.
  const start=4.96,run=9.92,a=8.254,b=10.958,port=5.396,cut=3.601;
  const slab=(x1,z1,x2,z2,y,h,tint=opal,finish=marble)=>
    beam((x2+x1)/2,y-h*.5,(z2+z1)/2,x2-x1,h,z2-z1,tint,finish,.015);
  slab(-13.117,-7.756,-port,7.756,deck,.317);
  slab(port,-7.756,a,7.756,deck,.317);
  slab(b,-7.756,13.117,7.756,deck,.317);
  slab(a,-7.756,b,start-run,deck,.317);
  slab(a,start-3.911,b,7.756,deck,.317);
  for(const s of [-1,1]){
    slab(-port,s*5.678-2.077,port,s*5.678+2.077,deck,.317);
    for(const i of [-1,1]){
      const x=s*8.983,z=3.598*i;
      beam(x,5.044,z,7.165,.185,.156,gold,au);
    }
  }
  slab(-port,7.75,port,8.933,deck,.324);
  function trimHouse(y,w,h,c,t){
    for(const s of [-1,1]){
      beam(0,y,s*(D+.355),26.093+w,h,w,c,t,.013);
      beam(s*(W+.358),y,0,w,h,15.224,c,t,.012);
    }
  }
  for(const [y,w,h,c,t] of [[5.055,.38,.077,high,au],[5.202,.379,.128,rose,cinnabar],[5.31,.481,.062,high,au],
    [11.246,.31,.159,high,au],[11.404,.493,.212,ice,marble],[11.587,.388,.181,plum,cinnabar],
    [11.737,.587,.168,opal,marble],[11.893,.789,.137,high,au]])trimHouse(y,w,h,c,t);
  batch('天井樓板及挑台');
  // Stair returns, nosings, spindles and two curved handrails.
  const count=32,nose=run/count,height=deck/count;
  for(let j=0;j<count;j++){
    const z=start-(j+.5)*nose,y=(j+1)*height;
    beam((a+b)/2,y-.111,z,b-a,.222,nose+.009,ice,marble,.007);
    beam((a+b)/2,y-.016,z+nose*.47,b-a+.012,.046,.075,high,au,.008);
    if(j%2===0)for(const x of [a+.068,b-.068]){
      rod(V(x,y,z),V(x,y+.895,z),.033,gold,au,8);
      ellipsoid(V(x,y+.644,z),.058,.104,rose,crystal,8,4);
    }
  }
  for(const x of [a+.061,b-.061]){
    for(const h of [-.184,.926])rod(V(x,h,start),V(x,h+deck,start-run),.078,high,au,10);
    wall(x,0,.086,deck+.954,0,run*.52);
    for(const s of [-1,1]){
      const z=s>0?start:start-run,y=s>0?0:deck;
      lathe(V(x,y,z),[[.142,0],[.115,.13],[.068,.211],[.063,.818],[.111,.859],[.133,.928]],marble,10,opal);
      ellipsoid(V(x,y+1.027,z),.135,.173,turq,crystal,12,6);
    }
    const lo=start-run,hi=start-3.911;
    for(const h of [.137,.834])rod(V(x,deck+h,lo),V(x,deck+h,hi),.051,gold,au,7);
    for(let j=1;j<=14;j++){
      const z=lo+(hi-lo)*j/14;
      rod(V(x,deck,z),V(x,deck+.84,z),.034,opal,marble,6);
    }
  }
  for(const h of [.133,.877])rod(V(a,deck+h,start-3.911),V(b,deck+h,start-3.911),.052,high,au,7);
  for(let j=1;j<9;j++){
    const x=a+(b-a)*j/9;
    rod(V(x,deck,start-3.911),V(x,deck+.88,start-3.911),.034,opal,marble,6);
  }
  wall((a+b)/2,start-3.911,.079,deck+1,(b-a)/2,0,deck);
  batch('水精長階',[site()],102,true);
  k.floor=(x,z,y)=>{
    if(x>a&&x<b&&z<=start&&z>=start-run){
      if(z<=start-3.911||y<deck-.43)return Math.min(deck,(Math.floor((start-z)/nose)+1)*height);
    }
    if(y<deck-.5)return null;
    if(Math.abs(x)<port&&Math.abs(z)<cut)return null;
    if(Math.abs(x)>13.107||z< -7.751||z>(Math.abs(x)<port?8.93:7.748))return null;
    return deck;
  };
  // The loggia roof slopes inward and outward from a turquoise ridge.
  // Gold beads suspend small bells from the soffit over the water court.
  for(const s of [-1,1]){
    for(const [a,b] of [[13.436,7.983],[5.391,3.607]]){
      const ringA=10.637,ringB=5.763;
      for(const side of [false,true]){
        grid(side?12:20,3,(u,t)=>{
          const x=(a*(1-t)+ringA*t)*(side?s:2*u-1),z=(b*(1-t)+ringB*t)*(side?2*u-1:s);
          return [V(x,11.921+t*1.318,z),mix(sea,turq,.452+.21*t),jade];
        });
        const n=side?26:42;
        for(let j=0;j<=n;j++){
          const l=j/n*2-1;
          rod(V(a*(side?s:l),11.916,b*(side?l:s)),V(ringA*(side?s:l),13.244,ringB*(side?l:s)),.022,high,au,5);
        }
      }
      for(const t of [-1,1])rod(V(a*t,11.881,s*b),V(t*ringA,13.24,s*ringB),.094,high,au,7);
    }
    for(const h of [11.275,11.574,11.818]){
      beam(0,h,s*3.584,10.979,.098,.258,h>11.4?rose:gold,h>11.4?cinnabar:au);
      beam(s*5.401,h,0,.313,.098,7.221,h>11.4?rose:gold,h>11.4?cinnabar:au);
    }
    {const x=s;
      slab(5.398*x-7.7*(x<0?1:0),-7.62,5.398*x+7.7*(x>0?1:0),7.62,11.997,.753,sea,jade);
    }
    slab(-5.4,5.605*s-2.011,5.4,5.605*s+2.011,11.997,.753,sea,jade);
    rod(V(10.637,13.245,s*5.763),V(-10.637,13.245,s*5.763),.072,high,au,8);
    rod(V(s*10.637,13.245,-5.763),V(s*10.637,13.245,5.763),.092,high,au,8);
  }
  batch('內外坡寶頂');
  // An alcove to rest overlooking the basin, on the west side. Curved bolsters
  // and two curtains fall in soft pleats from the coloured glass canopy.
  const seatX=-8.706;
  // A light, open plinth, raised on six feet. Curved inlay follows the
  // sides and top of the cushion and is visible from below as well.
  const bed=(x,y,z)=>V(seatX+x,y,z);
  const silkRose='ea466f',honey='ffcba0',marine='0a6083';
  beam(seatX,.28,0,2.414,.227,5.565,marine,jade,.044);
  for(const s of [-1,1]){
    for(const i of [-1,0,1]){
      lathe(bed(s*1.081,0,i*2.593),[[.168,0],[.141,.04],[.084,.065],[.112,.125],[.126,.204]],au,12,gold);
    }
    if(s>0)for(const y of [.19,.367,.415]){
      beam(seatX,y,0,2.453+(y-.19)*.413,.034,5.619+(y-.19)*.516,y===.367?mint:high,y===.367?crystal:au,.008);
    }
    for(const side of [-1,1]){
      const br=t=>bed(side*1.217,.279+.064*sin(18*PI*t)*s,(t-.5)*5.476);
      sweep(br,.009,high,au,low?48:96,5);
    }
    for(let j=-8;j<=8;j++){
      const z=j*.308;
      ellipsoid(bed(1.216*s,.28,z),.043,.057,j%3?honey:rose,j%3?nacre:crystal,8,5);
    }
    for(const a of [-1,1]){
      const x=a*1.137,z=s*2.723;
      const foot=bed(x,0,z);
      lathe(foot,[[.118,.34],[.127,.48],[.067,.609],[.039,1.194],[.035,3.648],[.12,3.845],[.063,4.082]],
        au,16,gold,.039,8);
      ellipsoid(bed(x,4.153,z),.1,.223,rose,crystal,10,6);
      // The curtain is gathered off-centre and falls back towards the
      // carpet. Varying fold width keeps the two hems optically separate.
      const curtain=(u,t)=>{
        const q=t-.399,g=Math.sqrt(q*q+.006);
        const span=.135+1.632*g,f=tau*(u*4.08+.18*q*sin(PI*u))+.44;
        return bed(x-a*(span*u+.08*cos(8*t)*g-.116*sin(PI*t)),
          .382+3.534*t+.096*(.5+.5*cos(f))*(1-t)**6,
          z+s*(.096+.067*sin(PI*t)+(.025+.123*g)*cos(f)+.082*g*sin(PI*u)));
      };
      grid(low?22:44,low?17:31,(u,t)=>{
        const q=.5+.5*cos(tau*4.1*u+.52+sin(t*4)*u);
        return [curtain(u,t),mix(berry,blush,.59*q+.296*t),silk];
      });
      for(const i of [0,.95,1])sweep(t=>curtain(i,t),.012,high,au,21,5);
      for(const j of [.01,.029,.979,.995])sweep(u=>curtain(u,j),.009,high,au,32,5);
      const knot=curtain(.59,.404);
      for(const y of [-.028,.026])ring(knot.clone().add(V(0,y,0)),.181,.018,high,au,16,6);
      drop(knot.clone().add(V(.164,0,.047)),.601,rose);
      if(s<0)continue;
      // A separate swag falls towards the centre of each long side.
      const valance=(u,t)=>{
        const loops=sin(PI*u*3)**2;
        const scallop=.152+.351*loops;
        const f=sin(6.4*tau*t+loops*2.8)*(.037+.024*loops);
        return bed(a*(1.131+.046*loops+f+.017*t),3.944-t*scallop-.035*f,(u-.5)*5.452);
      };
      grid(low?42:66,low?14:26,(u,t)=>[valance(u,t),mix(rose,blush,.19+.166*sin(6.4*tau*t+2.8*sin(PI*u*3)**2)),silk]);
      for(const t of [.86,1])sweep(u=>valance(u,t),.009,high,au,54,5);
      garland(u=>valance(u,1).add(V(0,-.177*sin(PI*3*u)**2,0)),.019,72);
      for(let j=0;j<3;j++)drop(valance((j+.5)/3,1).add(V(0,-.184,0)),.536,j===1?turq:peach);
    }
  }
  for(const s of [-1,1]){
    for(const h of [3.859,3.952]){
      rod(bed(-1.16,h,2.724*s),bed(1.16,h,2.724*s),.045,high,au);
      rod(bed(1.16*s,h,-2.724),bed(1.16*s,h,2.724),.045,high,au);
    }
    const bolster=bed(0,.913,2.184*s);
    const body=t=>bolster.clone().add(V((t-.5)*2.152));
    const radius=t=>.284*Math.pow(Math.max(.001,sin(PI*t)),.086);
    sweep(body,radius,silkRose,silk,26,28,12,.017);
    for(const t of [.031,.074,.926,.969]){
      const q=body(t),r=radius(t);
      sweep(u=>q.clone().add(V(0,sin(tau*u)*r,cos(tau*u)*r)),.014,high,au,28,6);
    }
    for(const d of [-1,1]){
      const q=bolster.clone().add(V(d*1.066));
      ellipsoid(q,.057,.093,high,au,12,7);
      ellipsoid(q.clone().add(V(d*.043)),.051,.051,turq,crystal,10,6);
    }
    // A slightly crushed silk cushion tucked against the back of each bolster.
    const round=x=>Math.sign(x)*Math.pow(Math.abs(x),.519);
    const pillow=(u,v)=>{
      const x=round(cos(v)*sin(u)),z=round(cos(v)*cos(u)),y=round(sin(v));
      const h=.166*y*(1-.533*(x*x+z*z)*.43)-.059*Math.exp(-7*(x*x+z*z));
      return bed(-.502+.527*x+.398*z,.906+h+.232*z,s*(1.463-.245*x+.597*z));
    };
    grid(32,16,(u,v)=>[pillow(tau*u,(v-.5)*PI),s>0?mint:honey,silk],true);
    sweep(t=>pillow(tau*t,0),.016,high,au,52,6);
    ellipsoid(pillow(0,PI*.5),.052,.036,gold,au,9,6);
  }
  function pad(y,r,h,d,hue){
    const round=a=>Math.sign(a)*Math.pow(Math.abs(a),.34);
    const p=(a,b)=>bed(r*round(sin(a)*cos(b)),y+h*round(sin(b)),d*round(cos(a)*cos(b)));
    grid(64,22,(u,t)=>[p(u*tau,(t-.5)*PI),mix(hue,honey,(hue===blush?.12:.52)*t),silk],true);
    for(const a of [-.511,.43])sweep(t=>p(t*tau,a),.014,high,au,96,6);
  }
  pad(.534,1.23,.134,2.732,blush);
  // R437. A folded coverlet of sea-green silk across the middle, soft ridges
  // running with the cloth, falling over both sides to a hem of gold and pearls.
  {
    const half=1.262,fall=.262,run=2*(half+fall);
    const drape=(u,t)=>{
      const s=u*run-run/2,over=Math.max(0,Math.abs(s)-half+.06),w=(t-.5)*1.36;
      const ridge=.011*sin(w*17+1.3*sin(s*2.1))+.007*sin(w*41+s*3.),k=Math.min(1,over/.09);
      const x=Math.sign(s)*(Math.min(Math.abs(s),half-.06)+.074*sin(k*PI*.5)+ridge*k*1.6);
      const y=.681+ridge*(1-k)-.04*(1-Math.cos(k*PI*.5))-Math.max(0,over-.09);
      return bed(x,y,w*(1-.05*k)+.03*sin(s*1.7));
    };
    grid(low?34:68,low?16:34,(u,t)=>[drape(u,t),mix(mint,marine,.2+.16*sin((t-.5)*23)),silk]);
    for(const t of [0,.045,.955,1])sweep(u=>drape(u,t).add(V(0,.006,0)),t===0||t===1?.011:.006,high,au,64,5);
    for(const u of [0,1]){
      sweep(t=>drape(u,t),.011,high,au,24,5);
      for(let j=0;j<(low?9:17);j++)ellipsoid(drape(u,(j+.5)/(low?9:17)).add(V(0,-.028,0)),.018,.028,j%2?high:shell,j%2?au:nacre,7,5);
    }
  }
  pad(3.986,1.193,.076,2.769,rose);
  for(const dir of [-1,1])for(let j=0;j<3;j++){
    const path=t=>bed(dir*(1.012+.054*sin(t*tau*14+.47*j)),.672,(t-.5)*4.86);
    sweep(path,.009,high,au,109,5);
  }
  wall(seatX,0,1.196,.814,0,1.622);
  batch('水榭憩席',[site()],58,true);
  const lamps=[site(0,3.809,6.506,.735),site(0,3.809,-6.506,.735),site(0,7.886,0,1.553)];
  chandelier(rose);
  for(const [x,y,z,r] of lamps){chimes.push([x,y-r*.76,z,r*1.129]);lights.push([x,y-.699*r,z]);}
  batch('紅珠懸鐸',lamps,97,true);
  for(const a of [-1,1])for(const b of [-1,1]){
    const q=V(5.2*a,11.701,3.541*b);
    garland(t=>V(q.x*t,10.654+1.047*t*t,q.z*t),.039,36);
  }
  batch('水上寶網',[site()],71,false,false);
  impluvium(2.54,rose);
  compass(3.391,3.986,12,rose);
  batch('天井珠池',[site()],117);
  villaTerrace404(k,1);
}
