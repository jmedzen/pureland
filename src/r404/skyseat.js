// The same petal section at two scales. The outside of each petal turns
// under the lip. In flight the underside, veins and lower calyx are often
// the only part seen from the ground.
function pilgrimFlowers404(f){
  const {V,P,PI,tau,sin,cos,grid,seg,part,mix,sweep,ellipsoid,lathe,ring,chain,
    au,lamp,nacre,gem,hue:c,far,h,nr}=f;
  function whorl(at,span,count,phase,r0,y0,r1,y1,bowl,lap,edge,reverse=false,small=false){
    const m=small?seg(13,7,4,2):seg(19,10,5,2),n=small?seg(16,8,4,2):seg(23,11,6,3);
    for(let j=0;j<count;j++){
      const theta=tau*(j+phase)/count;
      function petal(u,t,back=0){
        const v=2*u-1,b=sin(PI*t),ridge=sin(u*PI);
        // Rounded heel, recurve and a tapered, very slightly twisted tip.
        const opening=(.024+b**.734)*(1.168-.304*t);
        const a=theta+PI*lap/count*v*opening+.021*sin(PI*t)+.043*t*t;
        const r=r0+(r1-r0)*t+.064*b-.031*v*v*b+.015*ridge*b;
        const h=y0+(y1-y0)*t+bowl*b+(.058*v*v-.017*ridge+.003*sin(v*17.2))*b
          +.0054*sin(2.12*j+phase)*t*t-.012*back*b*ridge;
        return P(a,r*span,h*span).add(at);
      }
      for(let back=0;back<=(nr?1:0);back++){
        grid(m,n,(u,t)=>{
          const x=back?1-u:u,vein=Math.abs(2*x-1);
          const rim=.238*vein**4+.136*(.5+.5*cos(vein*21.7))**6*sin(t*PI);
          let colour=mix(reverse?'8e174c':'ba1e56',edge,.064+.881*t**.808);
          if(small)colour=mix('d33336','ffdd8f',.075+.902*t);
          return [petal(x,t,back),mix(colour,c.ivory,rim),nacre];
        });
      }
      if(!nr)continue;
      const width=span*(small?.004:.00256);
      for(const v of [.002,.998])sweep(t=>petal(v,t),width,c.fine,au,n,5);
      if(small)continue;
      // Centre vein and faint lateral filaments on the outside face.
      for(const v of (h?[.251,.5,.749]:[.5]))sweep(t=>petal(v,.149+t*.718,1).add(V(0,-.00082)),
        t=>(v===.5?.00158:.00085)*(.14+.85*sin(PI*t)**.57),v===.5?'ffdc98':'ffd7ce',v===.5?au:nacre,n,4);
    }
  }
  // T0360, fascicle two • 各齎天妙華. A flower opening just above the
  // palms, with individual stamens and a transparent centre.
  part(13);
  const bud=V(0,.368,.266);
  lathe(bud,[[.0006,-.013],[.014,-.007],[.027,.009],[.033,.027],[.006,.044]],au,seg(28,14,8,5),c.sun,.061,8);
  if(!far)whorl(bud,.13,10,0,.073,.033,.626,.319,-.046,1.447,c.sun,false,true);
  whorl(bud,.124,9,.37,.096,.058,.491,.553,-.061,1.375,c.ivory,false,true);
  if(nr){
    whorl(bud,.109,8,.14,.064,.142,.366,.68,-.008,1.397,c.sun,false,true);
    for(let k=0;k<24;k++){
      const a=tau*k/24;
      const anther=t=>P(a,.01+.014*t*t,.033+.036*t+.006*t*sin(4*a)).add(bud);
      sweep(anther,.00074,c.gold,au,7,4);
      ellipsoid(anther(1),.00171,.00241,c.sun,lamp,7,4);
    }
  }
  ellipsoid(V(0,.428,.266),.017,.026,c.ruby,gem,seg(22,16,9,6),seg(14,9,6,3));
  // The folded legs settle into the upper circular cushion. The downward
  // ring of petals under it opens toward the observer in the garden.
  part(15);
  const foot=V();
  lathe(foot,[[.003,-.17],[.146,-.148],[.223,-.108],[.317,-.05],[.343,-.012],
    [.353,.034],[.318,.082],[.26,.105],[.004,.118]],nacre,seg(87,46,24,12),'e74359',.026,12);
  if(!far)whorl(foot,1,14,.49,.218,-.113,.429,.144,-.017,1.426,'ffd8bd');
  whorl(foot,1,far?10:15,.11,.219,-.119,.542,.089,-.047,1.48,'ffaf89');
  if(!far)whorl(foot,1,17,.68,.172,-.101,.614,.009,-.082,1.377,'ff8f99');
  whorl(foot,1,far?11:16,.2,.136,-.147,.583,-.089,-.024,1.387,'ffb6b0',true);
  if(!far)whorl(foot,1,13,.43,.116,-.143,.379,-.191,.018,1.283,'ff95a2',true);
  lathe(foot,[[.005,-.24],[.113,-.213],[.148,-.184],[.164,-.154],[.186,-.137],[.154,-.109]],
    au,seg(73,39,19,9),c.gold,.036,12);
  if(!far){
    for(const [r,y] of [[.11,-.216],[.15,-.185],[.16,-.171],[.185,-.148]])
      ring(V(0,y),r,.0049,c.sun,au,seg(89,51,26),6);
    const arc=t=>P(tau*t,.133,-.201);
    if(nr)chain(arc,63,.0073,c.ivory,nacre,4);
    for(let j=0;j<12;j++){
      const a=tau*j/12;
      const point=(u,t)=>P(a+.23*sin(PI*t)*(2*u-1),.029+.087*t,-.238+.023*t-.014*sin(PI*t)*sin(PI*u));
      grid(seg(9,6,3),seg(14,9,4),(u,t)=>[point(u,t),j%2?'14c9ce':'efd281',j%2?gem:au]);
      if(nr)for(const k of [0,1])sweep(t=>point(k,t),.0017,c.sun,au,16,5);
    }
  }
  ellipsoid(V(0,-.239),.046,.034,'1cbdc8',gem,seg(26,14,9,6),seg(17,11,6,4));
}

// Thin chased hoops, open between the gold. The figure retains a real
// silhouette viewed from behind, including the braided chignon.
function pilgrimNimbus404(f){
  const {V,PI,tau,cos,sin,part,sweep,ellipsoid,seg,hue:c,au,nacre,lamp,nr,h,far}=f;
  part(16);
  const at=(a,r,z=0)=>V(r*sin(a),.799+r*cos(a),-.194+z);
  const n=seg(157,88,44,24);
  const hoop=(r,b,col,k=au)=>sweep(t=>at(t*tau,r),b,col,k,n,seg(9,6,4,3));
  hoop(.297,.0062,c.sun,lamp);
  if(far)return;
  hoop(.284,.0029,c.fine);hoop(.316,.0033,c.sun);
  if(!nr)return;
  for(let i=0;i<40;i++){
    const a=tau*i/40;
    for(const s of [-1,1]){
      sweep(t=>at(a+s*.076*sin(PI*t),.3+.033*t,.003*sin(t*PI)),
        t=>.0006+.00142*sin(PI*t),c.fine,au,seg(16,9),4);
    }
    ellipsoid(at(a,.306,.004),.004,.004,c.ivory,nacre,8,5);
    if(i%4===0)ellipsoid(at(a,.335),.004,.0057,c.sun,lamp,9,6);
  }
}
