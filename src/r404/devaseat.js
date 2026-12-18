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
