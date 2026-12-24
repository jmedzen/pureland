// A reusable kit for three separate architectural plans. Each detail is a
// prototype with local transforms, used by rasterisation, Metal and Blender.
function palaceKit404(T,kind,low){
  const f=atelier404(T,true,true);
  const {V,P,PI,tau,cos,sin,grid,lathe,cubic,sweep,rod,ring,ellipsoid,bead,geometry,box,mix,
    au,crystal,marble,crystal:glass,nacre,lamp,jade,silver,cinnabar,bright,snow}=f;
  const batches=[],walls=[],lights=[],chimes=[],seats=[];
  const gold='edaa42',amber='dc7626',high='ffd989',ice='cff4fd',moon='ffeac2',pearl='fff3d5',
    indigo='2062e0',ocean='07839f',turq='08bfb5',amethyst='943a9d',ruby='ca204d';
  const site=(x=0,y=0,z=0,s=1,a=0)=>[x,y,z,s,a];
  const wheel=(n,r=0,y=0,s=1,offset=0)=>Array.from({length:n},(_,i)=>{
    const a=(i+offset)*tau/n;
    return site(r*sin(a),y,r*cos(a),s,a);
  });
  function batch(name,places=[site()],range=210,transmit=false,shadow=true){
    const geo=geometry();
    if(!geo.attributes.position.count||!places.length)throw Error('Empty bay '+name);
    batches.push({name,places,geo,range,transmit,shadow});
  }
  function wall(x,z,r,h,dx=0,dz=0,base=-1){walls.push([x,z,r,h,dx,dz,base]);}
  // Planar relief in the XY plane. All bands retain a normal on the inner
  // return as well as on the face, especially the undersides of the arches.
  function border(n,fn,w,d,c=high,k=au){
    const path=t=>fn(t);
    function sample(u,t){
      const p=path(u),q=path(Math.min(1,u+.0003)).sub(path(Math.max(0,u-.0003)));
      return p.addScaledVector(V(-q.y,q.x).normalize(),w*(t-.5));
    }
    for(const s of [-1,1]){
      grid(n,1,(u,t)=>[sample(s>0?u:1-u,t).add(V(0,0,s*d*.5)),c,k]);
      grid(n,1,(u,t)=>[sample(s>0?u:1-u,s>0?1:0).add(V(0,0,d*(t-.5))),c,k]);
    }
  }
  // Carved boss. The radial relief actually bulges out of the panel, so a
  // moving eye sees a changing highlight on each petal and its gilt setting.
  function boss(x,y,z,r,count=8,hue=turq,col=bright){
    const at=(a,l,h)=>V(x+sin(a)*l,y+cos(a)*l,z+h);
    for(let i=0;i<count;i++){
      const a=tau*i/count;
      grid(6,low?4:9,(u,t)=>{
        const b=PI*t,s=sin(b),theta=a+2.74/count*(2*u-1)*s;
        return [at(theta,r*(.18+.735*t),(.03+(.07+.13*sin(u*PI))*s)*r),
          mix(hue,col,.53*Math.pow(1-sin(PI*u),3)),crystal];
      });
    }
    sweep(t=>at(tau*t,r*.979,0),r*.039,col,au,32,5);
    ellipsoid(V(x,y,z+.056*r),.211*r,.211*r,col,au,10,6);
  }
  function drop(p,s,hue=turq) {
    const q=(x,y)=>[x*s,y*s];
    lathe(p,[q(.001,-.49),q(.11,-.41),q(.163,-.286),q(.145,-.157),q(.068,-.036),q(.011,.061)],glass,10,hue,.093,5);
    lathe(p,[q(.087,-.079),q(.09,-.044),q(.061,-.023),q(.065,.029),q(.01,.063)],au,10,high);
  }
  function garland(fn,r,n,stone=snow){
    sweep(fn,r*.36,gold,au,Math.ceil(n*.6),4);
    for(let i=0;i<=n;i++){
      const p=fn(i/n),a=r*(i%4===0?1.56:1);
      if(!low&&i%4===0)ellipsoid(p,a,a,stone,nacre,8,5);
      else bead(p,a,a,stone);
    }
  }
  // A pierced coronet. The transverse strings, pendants and the central
  // luminous crystal sound together when the jewel is touched.
  function chandelier(hue){
    lathe(V(),[[.033,-1.3],[.244,-1.03],[.405,-.678],[.334,-.388],[.087,-.059],[.017,.137]],lamp,32,moon,.035,8);
    lathe(V(),[[.013,-.15],[.176,-.18],[.22,-.236],[.409,-.316],[.55,-.28],[.827,-.127],[1.096,-.049],
      [1.139,.033],[1.103,.152],[1.002,.182],[.826,.07],[.147,-.006],[.051,.138]],jade,48,hue,.055,12);
    for(const [r,y,d] of [[.174,-.18,.022],[.398,-.29,.024],[1.09,-.06,.055],[1.092,.157,.038],[.106,.133,.028]])
      ring(V(0,y),r,d,high,au,48,6);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      sweep(t=>P(a,.66*t+.425,-.32+.23*t*t),.019,gold,au,8,5);
      sweep(t=>P(a,.377*Math.pow(sin(t*PI),.74),-1.263+1.126*t),.013,high,au,12,5);
      const hanging=i%2===0?.691:.43;
      garland(t=>P(a,1.084,-.071-hanging*t),.028,6);
      garland(t=>P(a+t*PI/6,1.114,-.028-.291*4*t*(1-t)),.019,9);
      drop(P(a,1.084,-.075-hanging),.735,i%2?hue:ruby);
      garland(t=>P(a,1.1*(1-t)+.175*t,.132+.76*t+.661*t*t),.024,low?8:16);
    }
    drop(V(0,-1.219),.65,hue);
    lathe(V(),[[.046,1.392],[.153,1.478],[.236,1.548],[.136,1.68],[.029,1.82]],au,16,gold);
  }
  // Step down from the raised deck, keeping the water and all four flowers
  // at the original shared level. The last coping receives the inner stairs.
  function impluvium(r,hue){
    const bed=V(0,-estates404.rise);
    lathe(bed,[[r-.013,0],[r-.038,.011],[r-.069,.009],
      [r-.069,-.112],[r-.362,-.112],[r-.379,-.251],[r-.592,-.251],[r-.617,-.418],
      [r-.837,-.418],[r-.875,-.587],[r-1.102,-.587],[r-1.103,-.914],[.001,-.914]],marble,96,ice);
    for(const [rr,y] of [[r-.063,.006],[r-.37,-.123],[r-.595,-.269],[r-.843,-.426]])
      ring(V(0,y+bed.y),rr,.021,gold,au,96,5);
    lathe(bed,[[.001,-.908],[r-1.112,-.908]],crystal,48,hue);
    lathe(bed,[[r-.072,-.135],[r-.072,-.04]],crystal,80,hue);
  }
  // In-plane jewels are deliberately sparse, keeping the transparent view
  // through the floor between the gold fillets.
  function compass(inner,outer,n,hue){
    const m=tau/n;
    for(let i=0;i<n;i++){
      const a=m*i;
      const at=(t,sign)=>P(a+sign*m*.392*sin(PI*t),inner+(outer-inner)*t,.011);
      for(const s of [-1,1])sweep(t=>at(t,s),t=>.007+.015*sin(t*PI),high,au,18,4);
      const mid=(inner+outer)/2,wide=.074*mid*m;
      grid(2,2,(u,t)=>[P(a+(u-.5)*wide*2/mid*(1-2*Math.abs(t-.5)),mid+.527*(t-.5),.013),i%2?hue:gold,i%2?crystal:au]);
    }
    ring(V(0,.013),outer,.019,gold,au,n*4,4);
    ring(V(0,.013),outer+.121,.013,high,au,n*4,4);
  }
  return {...f,T,low,batch,site,wheel,batches,walls,wall,lights,chimes,seats,border,boss,drop,garland,chandelier,
    impluvium,compass,gold,amber,high,ice,moon,pearl,indigo,ocean,turq,amethyst,ruby};
}
