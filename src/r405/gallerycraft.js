// The gallery has three identical hanging lamps, with the sound at the
// centre of each flame. The gilded outer petals are separate from the
// pierced shade so light and silhouettes change when climbing a flight.
function galleryLantern405(A,low,lights,emit){
  const {V,P,up,PI,tau,cos,sin,mix,grid,rod,lathe,sweep,ring,bead,ellipsoid,
    garland,bright,au,jade,crystal,nacre,lamp,cinnabar}=A;
  const seg=(a,b)=>low?b:a;
  const q=V(),pale='fff2c8',gold='f3af41',brass='bf6b2a',rose='da4365',peach='ffb890',
    lake='0e7c82',sea='1db6ab',blue='164989',ivory='ffefd5',cloud='b2f2e8',ruby='af2247';
  const m=seg(48,24);
  // Flaring brackets and six external suspension stays.
  lathe(q,[[.003,.158],[.147,.238],[.093,.376],[.108,.449],[.074,.51],
    [.057,1.276],[.103,1.38],[.24,1.537],[.214,1.665],[.002,1.68]],au,seg(24,12),gold);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    const bow=t=>P(a,.165+.998*t,1.562-1.454*t-.27*sin(PI*t));
    garland(bow,.0178,seg(24,14),pale);
    if(!low)sweep(t=>P(a,.151+.783*t,1.529-1.317*t-.513*sin(t*PI)),.008,bright,au,14,4);
  }
  // Jade saucer with a thin gold wire along both edges of the rim.
  lathe(q,[[.057,.284],[.252,.315,cloud],[.352,.183,lake],[.731,.053,blue],
    [1.031,-.042,lake],[1.168,.086,sea],[1.197,.169,lake],[1.188,.211,cloud],
    [1.121,.19,lake],[.959,.117,sea],[.381,.297,blue],[.092,.347,lake]],
    jade,m,sea,.019,12);
  for(const [r,y,w] of [[.167,1.566,.026],[.116,.439,.018],[.309,.213,.037],
    [.948,-.046,.022],[1.174,.095,.028],[1.193,.213,.023],[.58,.074,.026]])
    ring(V(0,y),r,w,bright,au,m,seg(6,4));
  // The warm light is enclosed by an open lotus rather than a solid bulb.
  const profile=[[.004,-1.175,brass],[.151,-1.029,gold],[.262,-.939,peach],
    [.331,-.821,pale],[.352,-.671,ivory],[.311,-.514,pale],
    [.214,-.388,peach],[.116,-.284,gold],[.037,-.163,gold]];
  lathe(q,profile,lamp,m,gold,.022,12);
  lathe(q,[[.146,-.362],[.211,-.335],[.256,-.291],[.334,-.166],[.367,-.067],
    [.294,.103],[.034,.178]],au,m,bright,.049,12);
  lathe(q,[[.013,-1.29],[.094,-1.208],[.182,-1.106],[.211,-1.037],[.239,-.98],
    [.145,-.994],[.001,-1.146]],au,m,gold,.041,12);
  for(let j=0;j<2;j++)for(let i=0;i<12;i++){
    const a=tau*(i+.5*j)/12;
    const leaf=(u,t)=>{
      const k=sin(PI*t),v=2*u-1,w=.021+.911*Math.pow(k,.792);
      const r=.157+(.512-.115*j)*t+.063*k*(1-v*v);
      const h=-1.099+(.269+.172*j)*t-.108*k+.066*v*v*k;
      return P(a+w*.278*v,r,h);
    };
    grid(seg(6,3),seg(10,6),(u,t)=>{
      const v=2*u-1;
      const c=mix(j?rose:lake,j?peach:cloud,.124+.707*t+.134*v*v);
      return [leaf(u,t),c,j?nacre:jade];
    });
    for(const side of low?[0]:[0,1])sweep(t=>leaf(side,t),.0086,bright,au,seg(12,6),4);
    if(!low)sweep(t=>leaf(.5,.13+.779*t),.0063,pale,au,9,4);
  }
  const gem=(p,r,h,c)=>{
    lathe(p,[[.002,-1.38*h],[r*.68,-h*.703],[r,-.222*h],[r*.868,.36*h],[r*.45,.782*h],[.002,h]],crystal,8,c);
    lathe(p,[[r*.47,.706*h],[r*.65,.783*h],[r*.277,1.006*h],[r*.134,1.156*h]],au,8,gold);
  };
  gem(V(0,-1.368),.078,.141,sea);
  emit('七寶懸燈',lights,138);
  // Scalloped crest, pearl curtains, teardrop sockets and gilt ribs.
  for(let i=0;i<12;i++){
    const a=tau*(i+.5)/12,step=tau/12;
    const arc=t=>P(a+step*t,1.181+.07*sin(PI*t),.219+.295*sin(PI*t)**1.36);
    const curve=t=>P(a+step*t,1.165-.067*sin(PI*t),.079-.274*sin(PI*t));
    sweep(arc,t=>.014+.012*sin(t*PI),bright,au,seg(14,8),5);
    garland(curve,.0165,seg(13,8));
    const crown=P(a+step/2,1.194,.318);
    ellipsoid(crown,.048,.076,i%2?peach:sea,crystal,seg(10,6),5);
    const top=P(a,1.175,.082);
    const gap=.434+(i%2?.21:0);
    garland(t=>top.clone().add(V(0,-gap*t)),.019,seg(10,6),pale);
    const end=P(a,1.175,-gap-.044);
    gem(end,.064,.121,i%2?sea:ruby);
    if(!low){
      sweep(t=>P(a,.86+.337*t,.081+.101*t+.164*sin(PI*t)),.013,gold,au,10,5);
      for(const sign of [-1,1]){
        const rib=t=>P(a+sign*.137*sin(t*PI),.206+.16*sin(PI*t)**.826,-.992+.605*t);
        sweep(rib,.0077,bright,au,14,4);
      }
      const line=t=>P(a+.058*sin(t*PI),.263+.824*t,-.235+.209*t-.102*sin(t*PI));
      garland(line,.017,12);
    }
    const cup=t=>P(a+step*t,.319+.21*sin(PI*t),-.189+.101*t-.196*sin(t*PI));
    sweep(cup,.023,bright,au,seg(15,8),5);
    bead(cup(.5),.042,.058,i%2?rose:sea,crystal);
  }
  emit('鏤金燈冠與垂珞',lights,low?32:52,false,false);
}

// Lotus collars and carved knee braces repeat at the actual post locations.
// The lower relief fits the stone foot. The projecting work starts above
// the open intervals of the outer balustrade, out of the walking volume.
function galleryCarving405(A,low,posts,roses,emit){
  const {V,P,tau,PI,sin,cos,mix,lathe,rod,ring,sweep,ellipsoid,grid,bead,
    au,bright,jade,nacre,cinnabar,crystal}=A;
  const gold='ffc45a',pearl='fff5d8',lake='096c7a',sea='3dd4c1',
    coral='fb845a',deep='113e74',rose='cf4451',pale='e5f6e7';
  const seg=(n,k)=>low?k:n;
  const q=V();
  // Two ranks of leaves are tightly folded over the shaft. The little
  // gilded teardrop in each leaf is aligned with the grain above it.
  const count=low?8:12;
  for(let i=0;i<count;i++){
    const a=tau*i/count;
    for(const head of [true,false]){
      const point=(u,t)=>{
        const v=2*u-1,k=sin(PI*t),span=.019+.918*k**.65;
        const r=head?.287+.074*t+.049*k+.019*(1-v*v)*k:
          .327+.026*(1-t)+.035*k+.012*(1-v*v)*k;
        return P(a+span*v*PI/count,r,head?4.074+.712*t:1.126-.442*t);
      };
      grid(seg(4,3),seg(7,5),(u,t)=>[point(u,t),
        mix(head?deep:sea,head?sea:deep,.195+.708*t-.18*sin(PI*u)),jade]);
      if(!low)sweep(t=>point(.5,.136+.758*t),.0065,bright,au,6,4);
      const p=point(.5,.518);
      bead(p,.021,.043,head?pearl:gold,head?nacre:au);
    }
    if(!low){
      const p=P(a,.35,.603);
      ellipsoid(p,.035,.048,i%2?lake:rose,crystal,7,4);
    }
  }
  for(const [r,y,w] of [[.469,.266,.012],[.393,.487,.018],[.339,.792,.011],
    [.302,4.42,.021],[.342,4.809,.017],[.294,4.843,.015]])ring(V(0,y),r,w,bright,au,seg(32,16),4);
  emit('柱礎蓮衣與嵌珠箍',posts,low?28:48,false,false);
  for(let i=0;i<4;i++){
    const a=i*PI/2,at=(r,y,d=0)=>P(a,r,y).add(P(a+PI/2,d));
    const strut=t=>at(.284+.693*t,4.706+.84*(1.43*t-.43*t*t)+.057*sin(t*tau));
    sweep(strut,t=>.036+.052*sin(PI*t),t=>mix(lake,sea,t),jade,seg(13,8),seg(8,5));
    for(const side of [-1,1]){
      const p=t=>strut(t).add(P(a+PI/2,side*(.037+.052*sin(PI*t))));
      sweep(p,.015,gold,au,seg(13,8),4);
    }
    const curl=t=>at(.719+.21*cos(t*PI*1.67-.27)*(.29+.711*t),
      5.057+.186*sin(t*PI*1.67-.27)*(.31+.69*t));
    sweep(curl,t=>.016+.019*t,bright,au,seg(18,11),5);
    ellipsoid(at(.722,5.052),.052,.069,i%2?coral:pale,nacre,seg(9,6),5);
    rod(at(.343,4.756),at(.681,4.909),.024,gold,au,5);
  }
  emit('卷草鎏金托臂',posts,low?24:42,false,false);
  // Layered shadow line below the coffer. Slim gold lines meet at the
  // point and base of each petal in the ceiling, with a separate rib.
  for(const [r,y,w] of [[.442,-.062,.048],[.544,-.083,.017],
    [2.641,-.142,.022],[2.792,-.073,.023],[3.279,-.031,.032]])
    ring(V(0,y),r,w,bright,au,seg(80,48),5);
  for(let i=0;i<20;i++){
    const a=tau*i/20;
    for(const side of low?[1]:[-1,1]){
      const p=t=>P(a+side*.482*(sin(PI*t)+.0003)**.7*tau/20,.512+2.116*t,-.124);
      sweep(p,.012,bright,au,seg(18,9),4);
    }
    const center=t=>P(a,.512+2.116*t,-.119-.264*sin(t*PI));
    sweep(center,t=>.012+.011*sin(t*PI),t=>mix(pearl,gold,t),au,seg(17,10),4);
    const tip=P(a,3.051,-.046);
    ring(tip,.155,.018,bright,au,seg(16,10),4);
    if(!low){
      for(const sign of [-1,1]){
        const p=t=>P(a+PI/20+(.151*t),3.051+sign*.171*sin(PI*t),-.027);
        sweep(p,.017,gold,au,10,4);
      }
      bead(P(a+PI/20+.076,3.051,-.04),.094,.06,i%2?coral:sea,crystal);
    }
  }
  lathe(q,[[.095,.013],[.397,.024],[.501,-.052],[.413,-.129],[.264,-.228],
    [.158,-.239],[.024,-.233]],au,seg(48,24),gold,.04,12);
  emit('藻井貼金蕊與瓔珞',roses,low?33:53,false,false);
}

// The lotus centres sit on a low carved socket instead of hovering over a
// black outline. The lip contacts the under-petals at their broadest point.
function gallerySeat405(A,low,plan,emit){
  const {V,P,tau,PI,sin,cos,lathe,ring,bead,grid,mix,site,bright,au,jade,nacre}=A;
  const ivory='fff0cc',water='156b76',mint='7de8da',gold='fbbc5a';
  const n=low?32:64,q=V();
  lathe(q,[[.002,0],[.438,0],[.484,.021],[.486,.043],[.424,.061],[.412,.084],
    [.46,.132],[.401,.149],[.021,.157]],jade,n,water,.013,16);
  for(const [r,h,w] of [[.463,.019,.015],[.442,.066,.015],[.451,.136,.017]])ring(V(0,h),r,w,gold,au,n,5);
  for(let i=0;i<16;i++){
    const a=tau*i/16;
    const p=(u,t)=>P(a+.18*(2*u-1)*(.092+.873*sin(PI*t)**.65),
      .373+.207*t+.016*sin(PI*u)*sin(PI*t),.08+.147*t-.014*sin(PI*t));
    grid(low?3:5,low?4:7,(u,t)=>[p(u,t),mix(mint,ivory,.42*t+.38*sin(PI*u)),nacre]);
    bead(P(a,.446,.093),.028,.039,bright,au);
  }
  emit('天樂蓮座金剛承盤',plan.players.map(p=>site(p.x-plan.x,plan.deck,p.z-plan.z,1,p.yaw)),71,false,false);
}
