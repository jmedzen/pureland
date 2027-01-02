// Convex brilliant. Each (radius, height) in 1/1000 of a figure unit is
// shared by the lapidary and the internal reflection path in devalight.js.
const maniProfile404=[[0,-41],[31,-16],[38,-5],[38,3],[34,16],[22,34],[9,47],[0,53]];
const maniFacets404=14;
function devaMani404(f){
  const {V,P,PI,tau,cos,sin,hue:c,grid,seg,part,mix,sweep,ring,ellipsoid,au,nacre,gem,far,nr,h}=f;
  // A cut mani is nested in two chased calyces. It is a modelling choice,
  // separate from the necklace explicitly described in the fourth passage.
  part(13);
  const heart=V(0,.408,.266);
  for(let i=0;i<(far?1:2);i++){
    const k=i?9:12;
    for(let j=0;j<k;j++){
      const a=tau*(j+.5*i)/k;
      const petal=(u,t,offset=0)=>{
        const b=.005+sin(PI*t)**.74,theta=a+(u-.5)*tau*1.39*b/k;
        const p=P(theta,.003+(.04+.0085*i)*t+.006*b+offset,
          -.0457+t*(i?.024:.045)-.0091*b*sin(u*PI)).add(heart);
        return p;
      };
      grid(seg(12,7,3,2),seg(14,7,4,2),(u,t)=>{
        const weight=(.006+sin(PI*t)**.64)*sin(u*PI);
        const col=i?mix('d17621','ffd672',t):mix('af1545','ff8e63',t);
        return [petal(u,t),mix(c.fine,col,Math.min(1,weight*1.64)),i?au:nacre];
      });
      if(nr){
        for(const edge of [.018,.98])
          sweep(t=>petal(edge,t,.00024),.00062,c.fine,au,seg(15,8),4);
        sweep(t=>petal(.5,.16+.757*t,.00044),t=>.00021+.00058*sin(PI*t),c.gold,au,seg(14,7),5);
      }
    }
  }
  f.lathe(heart,maniProfile404.map(([r,y])=>[Math.max(r,.001)*.001,y*.001]),
    nr?22:gem,nr?maniFacets404:seg(14,14,8,6),'08bec6');
  if(!far){
    ring(heart,.0384,.00138,c.fine,au,42,6);
    for(let i=0;i<7;i++){
      const a=tau*i/7;
      const prong=t=>{
        const p=maniProfile404;
        const v=3+t*2.7,m=Math.floor(v),k=v-m;
        const r=p[m][0]*(1-k)+p[m+1][0]*k;
        const y=p[m][1]*(1-k)+p[m+1][1]*k;
        return P(a,.001*(r+.144),y*.001).add(heart);
      };
      sweep(prong,t=>.00111-.00059*t,c.sun,au,seg(14,9,6),5);
      if(nr){
        ellipsoid(prong(.806),.0019,.00244,c.ivory,nacre,8,6);
        ellipsoid(P(a,.0386,0).add(heart),.00232,.00249,c.sun,au,8,6);
        if(h)for(let j=1;j<7;j++){
          const th=a+tau*j/49;
          ellipsoid(P(th,.0384,.001).add(heart),.00123,.0014,c.ivory,nacre,7,5);
        }
      }
    }
    ellipsoid(heart.clone().add(V(0,.053,0)),.00326,.0041,c.ivory,nacre);
  }
}
// A projecting lotus corbel and delicate, openwork nimbus. Both are part of
// the figure instance so there is always a seat beneath the folded legs.
function devaSeat404(f){
  const {V,P,PI,tau,cos,sin,g,hue:c,oval,profile,grid,seg,part,mix,path,section,sweep,ring,
    lathe,ellipsoid,smooth,clamp,au,nacre,crystal,paint,lace,chain,jewel,h,nr,far}=f;
  const {abs,sqrt,pow}=Math;
  part(15);
  const n=seg(84,48,29,13);
  lathe(V(),[[.002,-.113],[.198,-.112],[.203,-.096],[.294,-.06],[.359,.022],[.35,.055],[.316,.102],[.001,.102]],
    paint,n,'ad233f');
  if(!far){
    for(const [r,y,w] of [[.209,-.102,.008],[.326,.065,.0069],[.323,.076,.0051],[.308,.092,.0068]])
      ring(V(0,y),r,w,c.sun,au,n,seg(8,5,4));
    lathe(V(),[[.21,-.108],[.247,-.085],[.264,-.063]],paint,n,c.king);
  }
  for(let layer=0;layer<2;layer++){
    const petals=layer?18:15;
    for(let j=0;j<petals;j++){
      const a=tau*(j+.5*layer)/petals;
      const v=(u,t)=>{
        const x=2*u-1,shape=sin(PI*(.185+.814*t))**.66;
        const theta=a+x*shape*PI*1.054/petals;
        const y=(layer?-.036:-.088)+t*(layer?.132:.141)-.024*sin(t*PI);
        const r=.221+.047*layer+t*(.142+.022*layer)+(.083-.025*layer-.021*x*x+.006*cos(PI*3*x))*sin(PI*t);
        return P(theta,r,y+.018*x*x*sin(t*PI));
      };
      grid(seg(12,7,4,2),seg(12,7,4,2),(u,t)=>{
        const petal=mix(layer?'ab1747':'861f42',layer?'ffc0a1':'ff6273',t**1.13);
        return [v(u,t),mix(petal,c.sun,.88*pow(2*u-1,8)),nacre];
      });
      if(nr){
        for(const u of [.004,.996])sweep(t=>v(u,t),.00186,c.fine,au,seg(14,9),4);
        if(h)sweep(t=>v(.5,.13+.8*t),t=>.00186*sin(t*PI)**.5+.00017,'ffaf79',au,10,4);
      }
    }
  }
  if(far)return;
  part(16);
  const at=(a,r,o=0)=>V(r*sin(a),.775+r*cos(a),-.173+o);
  for(const [r,w,col,k] of [[.211,.0059,c.sun,au],[.218,.0024,c.pearl,nacre],
    [.267,.0047,c.sun,au],[.273,.00187,c.fine,au]]){
    sweep(t=>at(t*tau,r),w,col,k,n,seg(7,6,4));
  }
  // Pearls sit on the outer border, leaving the background visible through
  // the petals. The rim catches the light at three-quarter angles.
  if(!nr)return;
  const N=32;
  for(let j=0;j<N;j++){
    const a=j*tau/N;
    for(const s of [-1,1]){
      sweep(t=>at(a+s*sin(PI*t)**.64*.091,.218+.051*t,.003*sin(PI*t)),.00194,c.sun,au,seg(11,7),5);
    }
    grid(seg(5,3),seg(7,4),(u,t)=>[at(a+.051*(2*u-1)*sin(PI*t)**.72,.217+.041*t,.006*sin(PI*t)*sin(PI*u)),
      j%2?'ffb957':c.ivory,j%2?au:nacre]);
    const p=at(a,.267,.004);
    if(h)jewel(p,.00477,.00562,.00535,j%4?c.teal:c.ruby,true,-a);
    else ellipsoid(p,.005,.005,c.pearl,nacre,7,5);
  }
  if(h)chain(t=>at(t*tau,.206,.002),88,.00343,c.pearl,nacre,4);
}
