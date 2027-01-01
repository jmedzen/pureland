// All fittings use metre coordinates in the loom of the parent terrace.
// A pearl may be simplified to a cut stone in the distance. Its location,
// height, socket and the load-bearing ribs remain on the same axes.
// The instruments on the ground share these moulds with the suspended
// ones. Choose the inlay colours once when casting each LOD, so daylight,
// reflections and the strike animation all read the same pigments.
const courtStones405={
  gold:'eea63f',rim:'ffda81',ochre:'bb5621',copper:'9c3620',
  blue:'1068d1',moss:'008b88',lake:'08c8b9',emerald:'176376',indigo:'2263d3',
  violet:'833bad',garnet:'d32646',coral:'fb5f37',ruby:'bb173c',ice:'42b1ed'
};
const skyStones407={
  gold:'f5c986',rim:'ffe5ae',ochre:'db9667',copper:'c47b60',
  blue:'629cda',moss:'55afa7',lake:'61cfc4',emerald:'5198a6',indigo:'5277ad',
  violet:'a36fca',garnet:'db607a',coral:'fb9474',ruby:'d66a73',ice:'6cc0eb'
};
function skyJewels405(T,lod,airborne=false){
  const f=atelier404(T,false,true);
  const {V,P,PI,sin,cos,tau,part,mix,rod,ring,grid,cubic,sweep,box,ellipsoid,lathe,bead,
    au,crystal,jade,nacre,lamp,silver,cinnabar,silk}=f;
  const detail=lod===0,near=lod<2,far=lod>1;
  const seg=(a,b,c=5,d=3)=>lod===0?a:lod===1?b:lod===2?c:d;
  const {gold,rim,ochre,copper,blue,moss,lake,emerald,indigo,violet,garnet,coral,ruby,ice}=
    airborne?skyStones407:courtStones405;
  const champagne='ffdcb1',shell='fff1d9',moon='ffecba',blush='ffb6aa',cloud='bfefec',pale='87edf7';
  const metals=[rim,champagne,gold],jewels=[lake,blue,coral,violet,moss,ruby,pale];
  const petalHue=[garnet,blue,coral,violet,moss,ruby,ice];
  // A vertical ring faces outward, in the XY plane.
  const halo=(p,r,w,c=rim,k=au,n=seg(32,20,10),s=1)=>{
    sweep(t=>p.clone().add(V(sin(t*tau)*r,cos(t*tau)*r*s)),w,c,k,n,seg(6,5,4));
  };
  function pearl(p,r,c=shell,q=1,k=nacre){
    if(near)ellipsoid(p,r,r*q,c,k,seg(9,6),seg(5,3));
    else bead(p,r,r*q,c,k);
  }
  function chain(curve,n,r,col=shell){
    if(lod>1)return;
    sweep(curve,r*.37,gold,au,Math.max(1,Math.ceil(n*.66)),4);
    if(!detail)n=Math.max(2,Math.floor(n*.57));
    for(let i=0;i<=n;i++){
      const t=i/n,p=curve(t),v=r*(i%5===0?1.46:1);
      if(detail&&!(i%5))pearl(p,v,col);
      else bead(p,v,v,i%5?col:rim,i%5?nacre:au);
    }
  }
  function tear(p,h,c=lake){
    if(!near){bead(p.clone().add(V(0,-h*.538)),h*.203,h*.48,c,crystal);return;}
    lathe(p,[[.003,-1],[.167,-.876],[.214,-.687],[.191,-.514],[.106,-.273],[.034,-.04]]
      .map(([w,y])=>[w*h,y*h]),crystal,seg(12,7),c,.053,6);
    lathe(p,[[.012,-.204],[.126,-.211],[.087,-.092],[.031,.02]].map(([w,y])=>[w*h,y*h]),au,seg(9,6),rim);
    if(detail)ring(p.clone().add(V(0,-.706*h)),.208*h,.012*h,gold,au,16,4);
  }
  // Lens-cut cabochon with a separate gilt collet. The reverse side can
  // carry its own setting rather than showing a paper-thin two-sided disc.
  function set(p,r,c=lake,ratio=1,x=V(1),y=V(0,1),edge=true){
    const z=x.clone().cross(y).normalize();
    const at=(a,l,h)=>p.clone().addScaledVector(x,sin(a)*l*r)
      .addScaledVector(y,cos(a)*l*r*ratio).addScaledVector(z,h*r);
    if(far){bead(p,r,r*ratio,c,crystal);return;}
    grid(seg(12,8),4,(u,t,i,j)=>{
      const l=[.013,1.021,.987,.652,.014][j],q=[-.14,-.118,.187,.411,.52][j];
      return [at(tau*u,l,q),c,crystal];
    },true);
    if(edge)sweep(t=>at(tau*t,1.044,.102),.114*r,rim,au,seg(15,10),seg(5,4));
  }
  function bloom(p,r,c=coral,n=8,x=V(1),y=V(0,1),stone=lake){
    const z=x.clone().cross(y);
    if(!near){bead(p,r*.72,r*.93,c,crystal);return;}
    for(let i=0;i<n;i++){
      const a=i*tau/n;
      grid(seg(5,3),seg(6,4),(u,t)=>{
        const f=sin(t*PI),b=a+(.75+.195*f)*PI/n*(u*2-1)*Math.pow(f,.46);
        const q=r*(.105+.929*t),h=r*(.076+.138*f+.132*f*sin(u*PI));
        return [p.clone().addScaledVector(x,sin(b)*q).addScaledVector(y,cos(b)*q)
          .addScaledVector(z,h),mix(c,rim,.11+.77*(1-sin(u*PI))**4),crystal];
      });
    }
    set(p.clone().addScaledVector(z,r*.241),r*.241,stone,1,x,y);
  }
  // Raking light catches the convex keel and the two returned gold lips.
  function petal(p,a,len,width,dy,cu,mt,c,tone,pieces=1){
    const X=P(a+PI/2,1),D=P(a,1);
    const loc=(u,t)=>{
      const s=sin(PI*t),v=2*u-1;
      return p.clone().addScaledVector(D,len*t)
       .addScaledVector(X,width*v*(.043+.957*Math.pow(s,.71)))
       .addScaledVector(f.up,dy*t+cu*(.36+.64*v*v)*s-.191*cu*sin(tau*t));
    };
    grid(seg(6,3,2),seg(9,5,3),(u,t)=>[loc(u,t),mix(c,tone,.06+.58*t*t+.302*(1-sin(PI*u))**3),mt]);
    if(detail&&pieces)for(const u of [0,1])sweep(t=>loc(u,t),.021*width,rim,au,10,4);
  }
  function flame(p,r,h,c=moon){
    lathe(p,[[.009,0],[.834,.128],[1,.352],[.853,.583],[.436,.798],[.022,1]]
      .map(([u,v])=>[u*r,v*h]),crystal,seg(15,10,7,5),c,.086,5);
    if(near)ring(p.clone().add(V(0,.216*h)),r*.919,r*.113,rim,au,seg(16,9),5);
  }
  return {...f,T,lod,detail,near,far,seg,gold,rim,champagne,ochre,copper,shell,moon,
    blue,moss,lake,emerald,indigo,violet,garnet,coral,blush,cloud,ruby,pale,ice,
    metals,jewels,petalHue,halo,pearl,chain,tear,set,bloom,petal,flame};
}
