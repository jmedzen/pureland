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

// One suspended bell. The sound bow, turned rim and inside of the casting
// are a single continuous surface. Its eye faces +Z, in the XY plane.
function skyBell405(k){
  const {V,P,PI,tau,sin,cos,up,detail,near,lod,seg,part,au,jade,mix,
    grid,lathe,sweep,set,ruby,rim,gold,ochre,emerald,lake}=k;
  const bronze='c7772d',honey='eca245',light='ffcf71',shade='a34a20';
  const N=seg(96,36,24,12),tube=seg(7,5,4,3);
  part(0);
  // The shadow within the dome takes the warm colour of the striking ring.
  // A small sixfold lift to the turned lip is repeated on the inner wall.
  const section=[
    [.003,.994,'75351e'],[.26,.977,'80341c'],[.449,.869,'8f411c'],
    [.588,.681,'98471b'],[.664,.424,'9e4b1d'],[.706,.114,shade],
    [.754,-.24,'aa5421'],[.815,-.511,'bd6422'],[.924,-.78,bronze],
    [1.069,-.992,'d8822c'],[1.177,-1.125,honey],[1.231,-1.216,bronze],
    [1.247,-1.287,bronze],[1.274,-1.318,honey],[1.31,-1.328,light],
    [1.377,-1.311,rim],[1.408,-1.275,light],[1.403,-1.236,gold],
    [1.367,-1.205,bronze],[1.314,-1.171,light],[1.256,-1.081,gold],
    [1.176,-1.014,honey],[1.094,-.917,honey],[1.015,-.796,gold],
    [.951,-.661,light],[.893,-.477,honey],[.852,-.235,gold],
    [.799,.096,honey],[.778,.437,light],[.732,.709,honey],
    [.687,.828,gold],[.604,.955,honey],[.486,1.057,light],
    [.341,1.128,honey],[.249,1.15,bronze],[.207,1.211,gold],
    [.192,1.262,light],[.151,1.302,honey],[.003,1.309,rim]];
  const reduced=[0,2,4,7,9,12,14,16,18,21,23,25,28,30,32,34,36,38];
  const distant=[0,3,7,12,16,22,25,29,32,35,38];
  const rows=near?section:(lod===2?reduced:distant).map(i=>section[i]);
  const cast=(a,r,y)=>{
    const w=Math.max(0,Math.min(1,(-y-.589)/.65));
    const lobe=.5+.5*cos(6*a),lift=w*w*(.17*lobe+.095);
    return P(a,r+.032*w*w*lobe,y+lift);
  };
  grid(N,rows.length-1,(u,t,i,j)=>{
    const [r,y,c]=rows[j];
    return [cast(tau*u,r,y),c,au];
  },true);
  // Closed annular mouldings share the normals around the circumference.
  // Bury the seam of the returned edge inside the body of the casting.
  const wire=(r,y,w,c,n=N,m=seg(6,4,4),lip=false,inner=false)=>{
    grid(n,m,(u,t)=>{
      const a=u*tau,b=t*tau,rr=r+(inner?1:-1)*w*cos(b);
      const p=lip?cast(a,rr,y):P(a,rr,y);
      p.y+=w*sin(b);
      return [p,c,au];
    },true);
  };
  // A single forged eye seated in the crown. The broad open centre of the
  // eye and the overhang of the skirt survive on the silhouette model.
  sweep(t=>V(.315*sin(tau*t),1.61-.354*cos(tau*t)),
    t=>.076+.034*(.5+.5*cos(tau*t))**4,light,au,seg(48,24,16,10),tube);
  if(lod<3){
    wire(.224,1.202,.036,rim,seg(40,24,12),tube);
    wire(.782,.435,.022,light);
    wire(.903,-.497,.03,rim);
    if(near)wire(1.36,-1.201,.029,light,N,seg(6,4),true);
  }
  if(near){
    // Chase a narrow lapis fillet into the shoulder and keep the plain
    // surface below it clear, so the form is legible against the sky.
    lathe(V(),[[.78,.449],[.782,.458],[.773,.509],[.76,.515]],jade,N,emerald);
    wire(.768,.515,.014,rim,N,seg(5,4));
    if(detail){
      wire(.896,-.45,.012,bronze,N,4);
      wire(.92,-.553,.012,gold,N,4);
    }
    // Follow the turned dome. Raised contours return flush to the surface
    // at both ends; the eye and clapper are the only projecting parts.
    const outer=(a,y,h)=>{
      let i=25;
      while(section[i+1][1]<y)i++;
      const [r,b]=section[i],[x,t]=section[i+1];
      return P(a,r+(x-r)*(y-b)/(t-b)+h,y);
    };
    for(let i=0;i<12;i++){
      const a=tau*i/12;
      const tooth=(u,t,h=0)=>{
        const s=sin(PI*t),x=2*u-1;
        const span=(.126+.116*t)*(.012+.988*Math.pow(s,.694));
        return outer(a+x*span,.561+.54*t,h+.048*s*(1.-x*x));
      };
      grid(seg(6,4),seg(9,5),(u,t)=>{
        const h=sin(PI*u)*sin(PI*t);
        return [tooth(u,t,-.002),mix(bronze,rim,.139+.799*h),au];
      });
      if(detail)for(const u of [0,1])sweep(t=>tooth(u,t,.001),.0097,rim,au,12,4);
    }
    // R439. Between the medallions, framed fields of nine bosses as on the old
    // temple bells; around the skirt a garland of lotus panels and a gem band.
    const body=(a,y,h)=>{
      let i=21;
      while(i<section.length-2&&section[i+1][1]<y)i++;
      const [r,b]=section[i],[x,t]=section[i+1];
      return cast(a,r+(x-r)*(y-b)/(t-b)+h,y);
    };
    for(const a of [PI*.5,PI*1.5])for(const s of [-1,1]){
      const m=a+s*.43,w=.36,lo=-.33,hi=.37;
      const loop=[[-w,lo],[w,lo],[w,hi],[-w,hi],[-w,lo]];
      for(const [q,g] of (detail?[[1,.0125],[.87,.006]]:[[1,.0125]]))for(let i=0;i<4;i++){
        const [x,y]=loop[i],[X,Y]=loop[i+1],mid=(lo+hi)/2;
        sweep(t=>body(m+q*(x+(X-x)*t),mid+q*(y+(Y-y)*t-mid),.004),g,rim,au,i%2?6:8,4);
      }
      for(let i=0;i<3;i++)for(let j=0;j<3;j++){
        const A=m+(i-1)*.215,y=.02+(j-1)*.215,R=.8;
        grid(seg(14,8),detail?5:3,(u,t)=>{
          const f=u*tau,r=.066*(1-t);
          return [body(A+r*cos(f)/R,y+r*sin(f),t<.25?.002+.06*t:.017+.05*Math.sqrt(Math.max(0,1-(1-t)*(1-t)*1.78))),t<.3?gold:light,au];
        },true);
      }
    }
    const petals=20;
    for(let i=0;i<petals;i++){
      const a=tau*i/petals,span=PI/petals*.93;
      const leaf=(u,t,h=0)=>body(a+(2*u-1)*span*Math.pow(1-t*t,.55),-.9+.33*t,h+.03*sin(PI*u)*Math.sqrt(1-t*.8));
      grid(seg(6,4),seg(6,3),(u,t)=>[leaf(u,t,-.004),mix(ochre,rim,.25+.7*sin(PI*u)*(1-.4*t)),au]);
      if(detail)sweep(t=>leaf(t<.5?0:1,t<.5?t*1.96:(1-t)*1.96,.003),.007,light,au,16,4);
      set(body(a+PI/petals,-.965,.012),.034,i%2?lake:ruby,.9,P(a+PI/petals+PI/2,1),up);
    }
    wire(.938,-.6,.013,light,N,4);
    // A small cast lotus medallion on each broad face of the bell.
    for(const a of [0,PI]){
      const face=(x,y,h=0)=>outer(a+x/.802,y,h);
      for(let i=-2;i<=2;i++){
        const j=Math.abs(i),s=Math.sign(i);
        const dx=s*[0,.145,.234][j],dy=[.309,.241,.126][j],len=Math.hypot(dx,dy);
        const leaf=(u,t)=>{
          const b=sin(PI*t),q=(u-.5)*(.147-.01*j)*Math.pow(b,.734);
          return face(.023*i+dx*t+q*dy/len,-.114-.016*j+dy*t-q*dx/len-.021*j*b,
            -.002+(.041-.005*j)*sin(PI*u)*b);
        };
        grid(seg(6,3),seg(7,4),(u,t)=>[leaf(u,t),mix(ochre,rim,.315+.632*sin(PI*u)**.524),au]);
        if(detail)for(const u of [.02,.98])sweep(t=>leaf(u,t),.0075,light,au,11,4);
      }
      for(const sign of [-1,1]){
        const wave=t=>face(sign*.254*t,-.153-.073*sin(t*PI)+.052*t,.005);
        sweep(wave,t=>.018-.011*t,rim,au,seg(14,8),seg(5,4));
      }
      set(face(0,-.147,.009),.048,lake,.994,P(a+PI/2,1),up);
    }
    if(detail){
      // Rounded gold wire follows the splay of the mouth on both faces.
      for(const [r,y,w,c] of [[1.096,-.915,.017,rim],[1.263,-1.085,.023,bronze],
        [1.245,-1.268,.012,light]]){
        wire(r,y,w,c,N,4,true,y< -1.24);
      }
    }
  }
  // The clapper is one rigid articulated part. Pivot at (0,.96,0);
  // a swing of ±.31 rad still clears the mouth. No external tassels.
  lathe(V(),[[.162,1.006],[.131,.928],[.107,.893],[.061,.907]],au,seg(28,16,10,7),bronze);
  part(11);
  const tongue=[
    [.002,-1.96,light],[.118,-1.934,gold],[.221,-1.855,honey],
    [.287,-1.751,light],[.313,-1.64,rim],[.292,-1.521,honey],
    [.221,-1.401,bronze],[.13,-1.331,gold],[.089,-1.184,bronze],
    [.051,.766,bronze],[.087,.872,honey],[.074,.939,ochre],[.002,.96,bronze]];
  lathe(V(),lod<3?tongue:[0,3,5,7,9,12].map(i=>tongue[i]),au,seg(40,20,12,8));
  if(near)wire(.131,-1.308,.02,rim,seg(24,12),5);
  part(0);
}
