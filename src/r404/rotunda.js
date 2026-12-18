// 明月圓殿 · circular peristyle, hexastyle entrance and open oculus.
// All coffers, ribs and arrises are modelled. Each sector is instanced once
// per bay, including on the inside of the cupola.
function rotunda404(k) {
  const {V,P,PI,tau,cos,sin,low,cubic,lathe,grid,sweep,ring,rod,box,bead,ellipsoid,mix,
    au,silver,crystal,jade,nacre,lamp,marble,gold,amber,high,ice,moon,pearl,indigo,ocean,turq,ruby,
    batch,site,wheel,wall,border,boss,drop,garland,chandelier,lights,chimes,impluvium,compass}=k;
  const azur='1b5aae',aqua='127a95',blue='387ce4',pale='f7efe4',celadon='8de1ef';
  const R=10.98,m=20,sector=tau/m,arcs=wheel(m),bays=wheel(m,R,0,1,.5);
  const half=R*sin(sector/2),z0=R*cos(sector/2);
  const trim=(r,h,w,col=gold)=>ring(V(0,h),r,w,col,au,low?64:120,6);
  const beam=(x,y,z,w,h,d,c,kind=marble,e=0)=>box(V(x,y,z),w,h,d,c,kind,0,e);
  const entrance=[];
  for(const j of [-5,-3,-1,1,3,5])entrance.push(site(1.552*j,0,16.053));
  for(const s of [-1,1])entrance.push(site(7.76*s,0,11.898));
  for(const [x,,z] of bays)wall(x,z,.463,8.1);
  for(const [x,,z] of entrance)wall(x,z,.511,8.1);
  // Columns taper continuously. The centre of each flute receives a band of
  // silver, bounded by fine warm caustics on the edges of the carved stone.
  function column(h,tall){
    const r=tall?.45:.387,flutes=20,rad=(y,f,w,c=gold)=>ring(V(0,y),r*f,w,c,au,32,6);
    beam(0,.0825,0,r*2.954,.171,r*2.954,ice,marble,.025);
    lathe(V(),[[r*1.486,.16],[r*1.47,.222],[r*1.335,.241],[r*1.331,.272],[r*1.202,.309],
      [r*1.141,.373],[r*1.163,.434],[r*1.246,.467],[r*1.278,.515],[r*1.222,.574],[r*1.087,.605]],
      marble,40,pale);
    lathe(V(),[[r*1.081,.539],[r*1.142,.639],[r*1.124,.729],[r,.774]],jade,40,azur);
    const yTop=h-.966,n=low?4:7;
    grid(flutes*(low?3:6),n,(u,t)=>{
      const a=tau*u,groove=Math.pow(.5-.5*cos(a*flutes),.54);
      const size=r*(1.-.147*t+.042*sin(t*PI))*(1.016-.068*groove);
      return [P(a,size,.721+(yTop-.714)*t),mix(tall?'fce7cd':'eae9fe',celadon,.17+groove*.432),marble];
    },true);
    lathe(V(),[[r*.868,yTop-.08],[r*1.004,yTop-.05],[r*.99,yTop+.064],
      [r*.936,yTop+.12],[r*1.023,yTop+.237],[r*1.152,yTop+.362],
      [r*1.245,yTop+.49],[r*1.454,yTop+.678],[r*1.509,h-.172]],jade,32,aqua,.025,12);
    beam(0,h-.123,0,r*3.006,.134,r*3.006,pale,marble,.029);
    beam(0,h-.047,0,r*3.198,.097,r*3.198,moon,marble,.014);
    for(const [y,f,w] of [[.175,1.456,.029],[.442,1.172,.018],[.587,1.158,.032],[.731,1.11,.021],
      [yTop-.034,1.007,.026],[yTop+.109,.956,.025],[h-.19,1.499,.032]])
      rad(y,f,w,high);
    // A double row of chased, recurved leaves and volutes. These are the
    // capitals of the architecture, separate from the seven-gem trees.
    for(let j=0;j<12;j++){
      const a=j*tau/12,ht=j%2?.541:.394;
      grid(low?4:8,low?5:9,(u,t)=>{
        const b=a+(2*u-1)*.238*Math.pow(sin(t*PI),.574);
        const f=.957+.287*t+.331*t*t*t+(.032+.061*sin(5*u*PI))*sin(t*PI);
        return [P(b,r*f,yTop+.1+ht*t+.057*sin(PI*t)),mix(amber,high,.31+.37*sin(PI*t)+.193*cos(u*4*PI)),au];
      });
    }
    for(let i=0;i<4;i++){
      const dir=PI*(i+.5)/2;
      sweep(t=>{
        const a=(1-t)*PI*2.071;
        return P(dir,1.54*r+(.028+.151*(1-t))*cos(a),h-.358+(.029+.168*(1-t))*sin(a));
      },t=>.052-t*.021,high,au,low?10:19,5);
      ellipsoid(P(i*PI/2,r*1.4,h-.368),.089,.127,moon,nacre,8,5);
    }
  }
  column(5.61,false);
  batch('珍珠列柱',bays,146,true);
  column(7.66,true);
  batch('六柱門廊',entrance,167,true);
  // Real arch openings. Leave light above the springing line and the pool
  // visible all the way across the circular gallery.
  const arch=(t,r=1.421,z=z0)=>V(-r*cos(PI*t),5.614+r*sin(PI*t),z);
  const halfDepth=.339;
  for(const side of [-1,1]){
    const z=z0+side*halfDepth;
    grid(24,1,(u,t)=>{
      const p=arch(u,1.39,z);
      return [p.lerp(V((2*u-1)*half,7.707,z),t),pale,marble];
    });
    for(const sig of [-1,1]){
      grid(1,1,(u,t)=>[V(sig*(1.389+(half-1.389)*u),5.61+2.097*t,z),pale,marble]);
    }
    border(26,t=>arch(t,1.492,z),.202,.109,celadon,marble);
    for(const d of [1.404,1.562,1.624])sweep(t=>arch(t,d,z+side*.059),d>1.6?.014:.026,gold,au,24,5);
    if(side===1)boss(1.27,7.126,z+.032,.304,8,blue);
    else boss(1.27,7.126,z-.107,.304,8,turq);
  }
  grid(28,1,(u,t)=>[arch(u,1.393,z0+halfDepth*(2*t-1)),azur,jade]);
  for(const s of [-1,1]){
    grid(1,1,(u,t)=>[V(s*1.39,5.61+.081*u,z0+halfDepth*(2*t-1)),ice,marble]);
  }
  batch('正圓連拱',arcs,172);
  lathe(V(),[[10.218,7.501],[10.181,7.642],[10.109,7.701],[10.272,7.876],
    [10.324,8.31],[10.117,8.512],[9.997,8.559],[9.977,8.706],[11.673,8.706],
    [11.71,8.612],[11.552,8.51],[11.367,8.319],[11.342,7.913],[11.437,7.721],[11.477,7.563],
    [10.217,7.501]],marble,120,pale);
  for(const r of [10.258,11.404])lathe(V(),[[r,7.929],[r,8.342]],jade,120,azur);
  for(const [r,y,d] of [[10.173,7.567,.037],[10.252,7.911,.055],[10.286,8.338,.04],[10.016,8.551,.045],
    [11.451,7.664,.05],[11.432,7.936,.036],[11.42,8.35,.045],[11.718,8.592,.041]])trim(r,y,d);
  // A luminous open clerestory below the dome.
  lathe(V(),[[9.996,10.622],[9.843,10.48],[9.818,10.319],[10.038,10.271],[10.036,10.073],
    [11.36,10.056],[11.518,10.197],[11.593,10.327],[11.505,10.445],[11.001,10.654],[9.996,10.622]],marble,120,ice);
  for(const [r,y,w] of [[9.823,10.382,.061],[10.087,10.06,.045],[11.61,10.312,.077],[11.322,10.088,.049]])trim(r,y,w);
  batch('雙層環帶');
  const drum=wheel(m,10.605,8.705,1,.5);
  beam(0,.671,0,.676,1.378,.881,pale,marble,.04);
  for(const [y,w,h,c,b] of [[.077,.982,.145,moon,marble],[.212,.792,.086,high,au],
    [1.087,.721,.094,high,au],[1.257,.94,.218,ice,marble]])
    beam(0,y,0,w,h,w+.17,c,b,.019);
  for(const z of [-.45,.45])for(const x of [-.166,0,.166])rod(V(x,.221,z),V(x,1.051,z),.035,high,au,6);
  batch('穹窗壁柱',drum,159);
  for(const r of [10.209,11.453]){
    for(const s of [-1,1]){
      sweep(t=>P((t-.5)*sector,r,8.136+s*.145*sin(t*4*PI)),.023,high,au,24,5);
      for(const j of [-1,1])bead(P((s*.264+j*.112)*sector,r,8.133),.049,.064,moon,nacre);
    }
  }
  for(let i=0;i<5;i++){
    const a=(i/5-.4)*sector;
    box(P(a,10.016,8.468),.156,.138,.225,moon,marble,a);
  }
  const span=1.289;
  garland(t=>V((2*t-1)*span,9.994-.623*sin(PI*t),10.591),.031,22);
  for(let i=1;i<=5;i++){
    const t=i/6,p=V((2*t-1)*span,9.99-.623*sin(PI*t),10.591);
    drop(p,.576,i%2?turq:amber);
  }
  batch('天窗下垂珠',arcs,67,false,false);
  // The dome is a shallow ellipsoid. Decreasing coffers use five actual
  // depth steps so the edge shadow follows the viewing direction.
  const alpha=1.309,base=10.462;
  const dome=(a,t,e=0)=>P(a,(9.894+e)*cos(t),base+(8.382+e)*sin(t));
  const bands=6;
  grid(low?60:120,low?16:32,(u,t)=>{
    const a=tau*u,b=t*alpha;
    return [dome(a,b,.489+.061*sin(a*m*.5)**2),mix('08749b','219eab',.14+.66*t),jade];
  },true);
  lathe(V(),[[2.554,18.533],[2.554,18.875],[2.484,18.964],[2.49,19.223],[2.64,19.25],
    [2.746,19.16],[2.748,18.934],[2.554,18.533]],au,80,gold);
  trim(2.514,19.235,.061,high);
  trim(2.579,18.65,.069,high);
  trim(2.719,19.041,.07,high);
  batch('孔頂碧琉璃');
  for(let j=0;j<bands;j++){
    const t0=alpha*j/bands,t1=alpha*(j+1)/bands;
    const at=(u,t,d=0)=>dome((u-.5)*sector,t0+(t1-t0)*t,d);
    grid(5,4,(u,t)=>[at(u,t,.356),mix(indigo,aqua,.084+.889*t),jade]);
    const steps=[[0,-.007,ice,marble],[.051,.001,moon,marble],[.068,.005,high,au],
      [.083,.085,amber,au],[.132,.173,celadon,marble],[.153,.177,high,au],
      [.166,.24,amber,au],[.194,.335,azur,jade],[.217,.358,high,au]];
    for(let s=0;s<4;s++){
      function edge(t,q){
        const x=q+(1-2*q)*t;
        return s===0?[x,q]:s===1?[1-q,x]:s===2?[1-x,1-q]:[q,1-x];
      }
      for(let l=1;l<steps.length;l++){
        grid(low?3:5,1,(u,t,i,h)=>{
          const [q,d]=steps[l-1+h],xy=edge(u,q);
          return [at(...xy,d),steps[l][2],steps[l][3]];
        });
      }
    }
    const h=(t0+t1)*.5;
    const unit=.137*cos(h*.63);
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      grid(4,low?3:6,(u,t)=>{
        const b=a+.34*(2*u-1)*sin(t*PI);
        return [at(.5+unit*sin(b)*t,.5+unit*cos(b)*t,.139+.203*t-.067*sin(t*PI)*sin(u*PI)),
          mix(gold,high,.44+.44*sin(PI*u)),au];
      });
    }
    const gem=dome(0,h,.087);
    ellipsoid(gem,.082,.079,moon,nacre,8,5);
    sweep(t=>dome((t-.5)*sector,t0,.549),.026,high,au,7,5);
  }
  for(const side of [-1,1]){
    const a=(.5-.011)*sector*side;
    sweep(t=>dome(a,t*alpha,.546),.061,gold,au,low?14:29,6);
  }
  batch('鎏金藻井',arcs,149);
  // The front portico has a triangular tympanum, raking cornices, interior
  // beams, dentils and a fan of cabochons instead of a figurative pediment.
  for(const [y,w,h,d,col,b] of [[7.723,17.067,.147,1.347,ice,marble],[7.832,17.206,.066,1.429,gold,au],
    [8.106,17.191,.486,1.293,pale,marble],[8.414,17.334,.151,1.573,ice,marble],
    [8.624,17.672,.305,1.877,moon,marble],[8.834,18.04,.158,2.082,ice,marble],
    [8.944,17.994,.081,2.087,high,au]])beam(0,y,16.053,w,h,d,col,b,.032);
  for(const s of [-1,1]){
    beam(s*7.76,8.225,11.82,1.21,1.132,8.47,ice,marble,.052);
    for(const h of [7.784,8.501,8.811])beam(s*7.76,h,11.8,1.448,.084,8.441,gold,au,.016);
    beam(s*7.76,8.166,11.75,1.262,.36,8.313,azur,jade);
  }
  for(let j=-10;j<=10;j++){
    const x=.789*j;
    beam(x,8.179,16.799,.295,.458,.216,celadon,marble,.012);
    for(const s of [-1,0,1])beam(x+s*.078,8.183,16.911,.021,.337,.035,high,au);
    beam(x,8.505,16.934,.186,.145,.199,moon,marble,.009);
    if(j<10)ellipsoid(V(x+.394,8.164,16.754),.105,.111,turq,crystal,10,6);
  }
  const rake=(t,s,h,z)=>V(s*(9.174-9.174*t),8.933+t*2.746+h,z);
  for(const s of [-1,1]){
    grid(1,1,(u,t)=>[rake(t,s,(u-1)*t*2.746,16.872),azur,jade]);
    grid(1,1,(u,t)=>[rake(u,s,.063,7.76+9.459*t),aqua,jade]);
    for(const [h,w,d,c,b] of [[-.139,.093,.34,high,au],[0,.226,.625,ice,marble],
      [.164,.149,.733,moon,marble],[.279,.085,.841,gold,au]])
      border(1,t=>rake(t,s,h,17.016),w,d,c,b);
    for(let j=0;j<21;j++){
      const x=(j+.72)/22;
      beam(s*x*8.341,11.384-2.509*x,16.983,.147,.141,.146,moon,marble,.01);
    }
    for(let i=0;i<3;i++){
      const X=1.19+i*1.815,size=1-i*.222;
      const scroll=t=>V(s*(X+1.81*t),9.115+.522*size*(1-cos(PI*2*t)),16.97);
      sweep(scroll,t=>.032+.031*sin(t*PI),high,au,18,6);
      boss(s*(X+.905),9.114+.519*size,16.979,.317*size,7,ice);
      for(const d of [-1,1]){
        const a=V(s*(X+1.633),9.23,16.958),b=V(s*(X+1.596+.471*d),9.21+.814*size,16.985);
        sweep(cubic(a,a.clone().add(V(0,.267)),b.clone().add(V(-s*d*.27,-.215)),b),
          t=>.018+.063*sin(PI*t),t=>mix(turq,moon,t),crystal,11,6);
      }
    }
  }
  beam(0,8.714,12.789,15.386,.089,6.747,azur,jade);
  for(let j=-5;j<=5;j++)beam(j*1.32,8.559,12.602,.146,.244,6.582,high,au,.013);
  for(let j=0;j<5;j++)beam(0,8.518,10.336+1.325*j,15.45,.143,.122,ice,marble,.018);
  boss(0,10.122,16.99,1.047,16,turq,high);
  ellipsoid(V(0,10.12,17.198),.251,.249,moon,lamp,18,10);
  batch('蓮華山牆');
  for(let j=-4;j<=4;j+=2){
    const x=j*1.552;
    garland(t=>V(x+3.104*(t-.5),7.6-.824*sin(PI*t),16.269),.039,28);
    drop(V(x,6.787,16.269),1.066,blue);
  }
  batch('簷前交露',[site()],66,false,false);
  chandelier(turq);
  batch('明月摩尼',[site(0,4.134,0,1.374)],108,true);
  chimes.push([0,3.298,0,1.49]);lights.push([0,3.109,0]);
  for(let j=0;j<3;j++){
    sweep(t=>P(j*tau/3,Math.sin(t*PI*.5)*2.567,6.572+12.124*t),.023,high,au,24,6);
  }
  batch('金縷懸珠',[site()],96,false,false);
  impluvium(3.28,indigo);
  compass(4.498,8.989,20,azur);
  batch('殿心浴池',[site()],148);
  villaTerrace404(k,0);
}
