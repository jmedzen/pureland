// Form the broad seat out of two overlapping ranks of cast lotus petals.
// The original pearl swags attach to the outer moulding at r=12.62.
function skyPlatform405(k){
  const {V,P,up,lod,seg,detail,near,PI,tau,cos,sin,part,lathe,ring,rod,sweep,grid,
    pearl,bead,petal,flame,set,bloom,mix,au,jade,nacre,cinnabar,crystal,marble,
    shell,gold,rim,copper,coral,blush,ice,lake,ruby,moon,indigo,cloud,emerald,pale}=k;
  const zero=V();
  const ringN=seg(128,96,64,40),w=PI/16;
  // A single turned crystal runs up from the light well to the caps of
  // three broad steps. The fine gold tracery on the crown sits above it.
  part(5);
  lathe(zero,[[.005,-2.594,moon],[2.43,-2.314,lake],[5.21,-1.838,indigo],
    [8.63,-1.212,lake],[11.465,-.357,pale],[12.557,-.288,indigo],
    [12.665,.111,lake],[12.721,.366,cloud],[11.928,.366,pale],
    [11.917,.603,pale],[11.307,.603,cloud],[11.286,.858,cloud],
    [10.617,.858,pale],[10.609,1.1,emerald],[.002,1.1,cloud]],jade,ringN);
  part(0);
  lathe(zero,[[11.62,-.354],[12.247,-.45],[12.738,-.271],[12.792,-.222],[12.671,-.149]],au,ringN,gold);
  lathe(zero,[[12.705,.221],[12.786,.247],[12.822,.338],[12.751,.385],[12.642,.387]],au,ringN,rim);
  if(lod<3){
    for(const [r,h] of [[11.93,.582],[11.32,.839],[10.637,1.062]]){
      lathe(zero,[[r-.047,h-.076],[r+.014,h-.047],[r+.019,h+.035],[r-.075,h+.038]],
        au,seg(128,64,48),gold);
    }
    for(let j=0;j<2;j++){
      const n=j?16:24;
      for(let i=0;i<n;i++){
        const a=tau*(i+j*.5)/n;
        const point=P(a,j?1.213:3.741,j?-2.418:-2.114);
        part(14);
        petal(point,a,j?7.058:8.224,j?1.153:1.211,j?.659:1.521,j?-1.399:-1.417,
          crystal,j?indigo:emerald,j?ice:pale);
        part(0);
        if(near){
          const curve=t=>point.clone().add(P(a,(j?7.058:8.224)*t,
            (j?.659:1.521)*t-.503*sin(t*PI)+.264*sin(t*tau)-.032));
          sweep(curve,t=>.031+.032*sin(PI*t),rim,au,seg(15,7),4);
          const g=curve(.862);
          bead(g,.133,.156,j?coral:shell,j?crystal:nacre);
          if(detail)for(let t=.333;t<.79;t+=.071)bead(curve(t),.074,.071,moon,nacre);
        }
      }
    }
    ring(V(0,-2.405),2.367,.202,gold,au,seg(64,48,32),seg(9,6,4));
  }
  if(near){
    for(const r of [3.363,3.622,9.921,10.147])
      lathe(zero,[[r-.039,1.104],[r+.039,1.104]],au,ringN,rim);
    // Scalloped cloisonné decoration in the polished top surface.
    for(let i=0;i<24;i++){
      const a=i*PI/12;
      for(const side of [-1,1]){
        const curve=t=>P(a+side*.104*sin(t*PI),3.617+6.281*t,1.106);
        sweep(curve,.021,rim,au,seg(16,9),4);
      }
      if(detail)set(P(a,9.591,1.111),.147,i%2?coral:lake,1.85,P(a+PI/2,1),P(a,-1));
    }
    for(let i=0;i<48;i++){
      const a=i*PI/24,pos=P(a,12.673,.02);
      const X=P(a+PI/2,1);
      set(pos,.312,i%3?lake:ruby,.622,X,up);
      if(detail){
        for(const s of [-1,1]){
          const line=t=>P(a+s*(.021+.027*t),12.708,.02+.132*sin(tau*t));
          sweep(line,.023,rim,au,9,4);
        }
        pearl(P(a+PI/48,12.738,.021),.096,moon,1.302);
      }
    }
  }
  // Slender ivory balustrade and small gilded lotus seats.
  const n=lod===3?20:32,r=12.379;
  for(let i=0;i<n;i++){
    const a=tau*i/n,next=a+tau/n;
    const shaft=P(a,r,.38),reach=h=>P(a,r,h);
    if(near){
      lathe(shaft,[[.151,0],[.169,.071],[.118,.151],[.101,.331],[.074,.924],
        [.106,1.003],[.148,1.047],[.14,1.104]],nacre,seg(10,6),cloud);
      lathe(shaft,[[.087,.883],[.118,.964],[.168,1.035],[.105,1.129]],au,seg(11,6),gold);
      flame(reach(1.438),.134,.359,i%2?coral:moon);
      if(detail){
        for(let j=0;j<6;j++){
          const b=PI*j/3;
          petal(reach(1.388),b,.181,.094,.247,-.102,au,gold,rim,0);
        }
      }
    }else rod(shaft,reach(1.487),.106,gold,au,4);
    for(const h of lod===3?[1.26]:[.726,1.261]){
      rod(reach(h),P(next,r,h),h>1?.064:.043,rim,au,seg(7,5,4));
    }
    if(near){
      const mid=a+PI/n,q=cos(PI/n)*r,f=.66;
      const at=(u,t)=>P(mid,q,.991+.25*t).add(P(mid+PI/2,f*u));
      for(const s of [-1,1]){
        for(const l of [-1,1])rod(at(s,0),at(0,l),.025,gold,au,4);
        const p=P(a+(1+.676*s)*PI/n,r*cos(PI/n)+.031,.761);
        rod(p,p.clone().add(V(0,.462)),.028,rim,au,5);
      }
      if(detail)bloom(at(0,0),.211,i%3?ice:coral,6,P(mid+PI/2,1),up);
      else bead(at(0,0),.123,.156,i%3?ice:coral,crystal);
    }
  }
}

// Six individually cupped flowers share a slender stem. Each tier is
// a crown of folded, ribbed glass suspended above a gilded openwork calyx.
function skyStandard405(k){
  const {V,P,up,seg,detail,near,lod,part,PI,tau,sin,cos,lathe,ring,rod,grid,sweep,
    petal,flame,bead,pearl,tear,chain,au,crystal,nacre,jade,mix,blush,moon,ruby,
    gold,rim,shell,ice,indigo,coral,lake,emerald,pale,violet}=k;
  lathe(V(),[[.006,-.424],[.146,-.281],[.156,-.11],[.071,.12],[.046,6.575],
    [.117,6.65],[.043,6.916]],au,seg(14,9,6,5),gold,.11,6);
  if(near){
    for(const side of [0,PI])sweep(t=>P(side+tau*6*t,.087,.067+t*6.693),
      .022,rim,au,seg(80,42),4);
  }
  for(let j=0;j<6;j++){
    const h=.398+j*1.071,scale=1-.041*j+.137*(j%2),phase=j*.321;
    const n=seg(10,8,7,6),radius=.817*scale;
    const c=[ruby,emerald,indigo][j%3],tint=[blush,pale,ice][j%3];
    if(lod<3){
      lathe(V(0,h),[[.074,-.309],[.137,-.249],[.161,-.198],[.143,-.142],
        [.212,-.065],[.327,-.022],[.322,.037]],au,seg(15,10,7),gold,.084,5);
      part(5);
      pearl(V(0,h+.304),.202,moon,1.253,crystal);
      part(0);
    }
    for(let i=0;i<n;i++){
      const a=i*tau/n+phase,b=a+PI/n;
      const p=P(a,.106,h-.033);
      part(14);
      if(lod<3)petal(p,a,radius,.275*scale,.328,-.585,crystal,c,tint);
      else grid(2,2,(u,t)=>[P(a+(2*u-1)*.491*sin(PI*t),.087+radius*t,h+.362*t-.238*sin(PI*t)),
        t<.68?c:tint,crystal]);
      part(0);
      if(near){
        petal(P(b,.087,h-.023),b,.431*scale,.201*scale,.612,-.31,crystal,
          j%2?coral:lake,j%2?blush:moon,0);
        const tip=P(a,radius+.106,h+.296);
        bead(tip,.044,.061,moon,nacre);
        if(i%2===0){
          const neck=P(a,radius+.106,h+.121);
          rod(tip,neck,.012,gold,au,4);
          tear(neck,.288,i%4?lake:coral);
        }
        if(detail){
          sweep(t=>P(a,.146+radius*.802*t,h-.172-.121*sin(PI*t)+.267*t*t),
            t=>.014+.015*(1-t),gold,au,10,4);
        }
      }
    }
    if(near){
      for(let i=0;i<5;i++){
        const a=i*tau/5+phase;
        const arc=t=>P(a+t*tau/5,.46+.144*sin(t*PI),h-.063-.23*sin(t*PI));
        chain(arc,8,.018,shell);
      }
      for(const h0 of [-.345,-.246])ring(V(0,h+h0),.126,.019,rim,au,seg(13,8),4);
    }
  }
  if(lod<3){
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      const h=i%2?-.476:-.721;
      sweep(t=>P(a,.08+.339*t,-.071+.098*t-.163*t*t),t=>.039-.017*t,rim,au,seg(6,4,2),4);
      rod(P(a,.419,-.131),P(a,.419,h+.217),.015,gold,au,4);
      tear(P(a,.419,h+.217),.271,i%2?lake:coral);
      if(near)petal(P(a,.018,6.414),a,.317,.123,.323,-.177,au,gold,rim,0);
    }
    tear(V(0,-.322),.619,ice);
  }
  flame(V(0,6.557),.244,.865,moon);
}
