function pilgrimStoles404(f){
  const {V,PI,tau,cos,sin,grid,seg,part,mix,path,sweep,clamp,au,nacre,satin,hue:c,nr,h,far}=f;
  part(11);
  for(const s of [-1,1]){
    // Follow the shoulder and loop forward past the arm. The unpinned
    // section streams behind the moving figure in two travelling waves.
    for(let j=0;j<(far?1:2);j++){
      const ribbon=path(j?
        [[s*.107,.598,-.033],[s*.171,.573,-.088],[s*.229,.601,-.2],[s*.321,.694,-.323],
          [s*.412,.748,-.451],[s*.46,.653,-.589],[s*.44,.557,-.698],[s*.433,.499,-.924],
          [s*.502,.587,-1.104],[s*.496,.618,-1.264]]:
        [[s*.136,.57,.054],[s*.154,.617,.025],[s*.182,.607,-.041],[s*.208,.539,-.082],
          [s*.248,.424,-.06],[s*.295,.344,-.016],[s*.36,.322,.003],[s*.438,.403,-.079],
          [s*.482,.453,-.187],[s*.505,.396,-.354],[s*.488,.283,-.597],[s*.481,.336,-.765],
          [s*.56,.438,-.961],[s*.631,.388,-1.209],[s*.641,.311,-1.371]]);
      const textile=(u,t)=>{
        const p=ribbon(t),axis=ribbon(clamp(t+.0004)).sub(ribbon(clamp(t-.0004))).normalize();
        const angle=.43+sin(PI*t*(j?4.33:5.4))*.66+1.97*t**3;
        const ref=V(s*cos(angle),sin(angle)*.64,sin(angle));
        const b=ref.clone().cross(axis).normalize(),w=axis.clone().cross(b);
        const r=((j?.024:.035)+.012*sin(3*PI*t)**2)*(.297+.703*clamp(15*t));
        const x=2*u-1;
        const pleat=(.0064*cos(PI*x*(j?1.7:2.9)+t*3)+.003*sin(5*x*PI+t*3.42))*(1-.57*t);
        return p.addScaledVector(w,x*r).addScaledVector(b,s*pleat);
      };
      const steps=j?seg(132,64,25):seg(186,88,39,17);
      grid(seg(25,14,6,3),steps,(u,t)=>[textile(u,t),mix(j?'a91d46':'055674',j?'ff9783':'70f1e7',.159+.728*sin(PI*u)),satin]);
      if(!far)for(const b of [.002,.998]){
        sweep(t=>textile(b,t),j?.00164:.0024,c.sun,au,steps,seg(6,4,3));
        if(nr)sweep(t=>textile(b>.5?.939:.061,t),.00113,c.ivory,nacre,steps,4);
      }
      if(nr)for(let k=0;k<7;k++){
        const at=t=>textile(.055+.149*k,1).add(V(s*.006*t,-.008*t,-(.023+.015*sin(k*PI/6))*t));
        sweep(at,.00119,c.gold,au,7,4);f.ellipsoid(at(1),.00273,.00321,c.sun,au,7,4);
      }
    }
  }
}
