// The tied chignon is combed up from the nape. The three front waves,
// the returns over the ears and the spiral on each side share a hairline.
// All dimensions here follow the drawing's horizontal levels, including
// the depths seen from the left. Positive z faces the assembly.
function guanyinCrown404(f,P,form){
  const {PI,tau,V,sin,cos,grid,part,seg,profile,path,sweep,oval,mix,smooth,g,clamp,
    hair,au,satin,nacre,gem,h,mid,nr,far}=f;
  const {abs,max,min,pow}=Math,S=1/960;
  const bronze='a0471b',honey='ef9c32',sun='ffcd68',gold='ffe4a4',coral='e15b31';
  const night='112d35',ink='173e45',blue='477e79',ivory='fff4de',silk='f5dec5';
  const cord=(curve,w,c,k=au,n=seg(36,18,9,4),m=seg(6,4,3,3))=>
    sweep(curve,typeof w==='number'?w*S:t=>w(t)*S,c,k,n,m);
  function bead(p,x,y,z,col,k,m=seg(13,8,5,4),n=seg(9,5,4,3)){
    if(!nr&&x<2.7)f.bead(p,x*S,y*S,col,k);
    else oval(p,x*S,y*S,z*S,col,k,m,n);
  }

  part(4);
  const hairline=profile([[0,408],[.16,416.7],[.33,419],[.45,418],[.64,424.8],
    [.846,428],[.956,429],[1.082,442],[1.224,450],[1.31,451],[1.39,470],
    [1.485,483],[1.62,472],[1.84,478],[2.04,508],[2.23,535],[2.59,555],
    [2.844,553],[PI,544]]);
  function scalp(a,y,d=0){
    const [r,m,z,b]=form(y),u=cos(a),v=sin(a),back=smooth(.1,-.4,u);
    const e=hairline(abs(a))[0],t=clamp((e-y)/(e-337));
    const base=smooth(-.002,.078,t)*smooth(1,.87,t),swell=sin(PI*t);
    const fold=a*46+sin(a*2)*5.3-15.4*sin(a)*swell;
    let l=base*(far?1:smooth(337,378,y))*(8.7+3.9*swell+1.67*g(y-431,22)+.517*cos(fold)+.201*cos(fold*2));
    l+=d-1.28*smooth(.035,0,t);
    const X=v*(r+l+back*base*6.9*g(y-508,38));
    const Z=m+u*(u>0?(z-m)*(1+.294*(1-u))+.768*l:m-b+.85*l+back*base*10.8*g(y-534,25));
    return P(X,y,Z);
  }
  grid(seg(155,79,37,16),seg(56,26,13,8),(u,t)=>{
    const a=(u-.5)*tau,y=337+(hairline(abs(a))[0]-337)*(1-t);
    const line=a*46+sin(a*2)*5.3-15.4*sin(a)*sin(t*PI);
    return [scalp(a,y),mix(night,blue,.363+.093*cos(line)+.088*sin(PI*t)),hair];
  },true);

  // Combed strands arc up the nape and meet the knot. They disappear
  // under the band and reappear on its far edge.
  if(h)for(const s of [-1,1])for(let i=0;i<16;i++){
    const root=1.47+1.642*i/16;
    cord(t=>{
      const q=.019+.82*t,a=s*(root+.656*sin(root)*sin(q*PI));
      return scalp(a,337+(hairline(abs(a))[0]-337)*(1-q),.149);
    },t=>.079+.546*sin(PI*t)**.62,i%3?ink:'375764',hair,27,4);
  }
  // A lock has its own changing, oval section. Individual ridges follow
  // the turn continuously through the crown and back into the twist.
  function lock(s,rows,n,m,side=false,filaments=0){
    const curve=path(rows.map(([x,j,z])=>P(x*s,j,z)));
    const width=profile(rows.map((a,i)=>[i/(rows.length-1),a[3],a[4]]));
    const axis=side?V(s,0,0):V(0,0,1),waves=h?7:mid?5:3;
    function frame(t){
      const p=curve(t),[w,d]=width(t),z=curve(min(1,t+.0007)).sub(curve(max(0,t-.0007))).normalize();
      const x=axis.clone().cross(z).normalize(),y=z.clone().cross(x);
      return {p,x,y,w,d,twist:.172*sin(PI*t)+.326*t};
    }
    function surface(row,a,extra=0){
      const {p,x,y,w,d,twist}=row,phase=waves*(a-twist);
      const r=nr?1+.0091*cos(phase)+.00127*cos(phase*2):1;
      return p.clone().addScaledVector(x,S*cos(a)*(w*r+extra)).addScaledVector(y,S*sin(a)*(d*r+extra));
    }
    let row;
    grid(m,n,(u,t,i)=>{
      if(!i)row=frame(t);
      const a=tau*u,b=waves*(a-row.twist);
      return [surface(row,a),mix(night,blue,.314+.139*cos(b)+.073*cos(b*2)+.116*sin(PI*t)),hair];
    },true);
    if(!h)return;
    for(let j=0;j<filaments;j++){
      const a=tau*j/filaments;
      cord(t=>{
        const r=frame(.062+(n>70?.629:.815)*t);
        return surface(r,a+r.twist,.032);
      },t=>.055+.477*sin(PI*t)**.675,j%3?ink:'355160',hair,max(16,Math.round(n*.78)),4);
    }
  }
  // The central braid crests above two lower, backwards-turned lobes.
  const bun=profile([[246,.4,-19,.5],[259,27,-18,27],[281,41,-16,42],
    [305,49,-17,49],[323,44,-14,47],[341,41,-9,42],[352,37,-6,37],[370,31,-5,30]]);
  grid(seg(63,32,17,7),seg(26,13,6,3),(u,t)=>{
    const j=370-124*t,a=tau*u,[w,z,d]=bun(j);
    return [P(w*sin(a),j,z+d*cos(a)),mix(night,blue,.273+.113*cos(19*a-3*t)),hair];
  },true);
  lock(1,[[0,341,11,3,3],[0,317,30,12,19],[0,286,20,14,24],[0,264,1,18,26],
    [0,255.7,-22,17.3,24.4],[0,261,-43,18,24],[0,282,-57,15,21],
    [0,317,-59,12,15],[0,348,-35,3,3]],seg(49,23,11,5),seg(38,19,9,5),true,10);
  for(const s of [-1,1]){
    lock(s,[[14,343,18,3,4],[19,307,35,11,16],[28,283,23,14,15],
      [31,268,-2,14.6,16.7],[31,271,-34,15,16],[33,290,-54,13,16],
      [25,318,-62,11,15],[11,341,-53,9,12],[6,351,-29,2,2]],
      seg(44,21,10,4),seg(32,16,8,4),true,7);
    // The coiled tips face outwards. The narrowing inner turn leaves the
    // characteristic scroll visible in profile, even behind the front leaves.
    lock(s,[[28,345,6,6,7],[41,320,21,13,16],[43,291,12,14,15],
      [35,276,-13,14,15],[34,274,-39,13.7,14.5],[41,285,-63,12.9,14],
      [44,305,-77,12.6,13.3],[44,325,-71,12,12],[42,336,-58,11.2,11.7],
      [44,335,-40,10.4,11.6],[48,325,-29,9,10],[53,314,-30,7.1,9],
      [53,307,-40,6.1,8.3],[54,311,-49,5.4,6],[55,317,-49,3.7,4.7],
      [55,320,-43,.44,.5]],seg(85,42,20,9),seg(34,17,8,4),true,10);
    if(!far)lock(s,[[29,344,-3,5,7],[40,325,1,10,14],[46,303,-11,10.1,12],
      [46,293,-28,9.4,10],[42,295,-45,8.9,9.7],[31,302,-51,4,4]],
      seg(28,14,6),seg(24,12,5),true);
    if(!far)lock(s,[[34,293,-39,3,4],[41,307,-52,13,14],[35,327,-59,13,15],
      [17,340,-61,12,14],[-6,346,-55,10,10],[-32,339,-26,3,4]],
      seg(31,16,7),seg(23,12,6),false,4);
  }
  // Folded ribbon of hair joining the bun to the lifted nape.
  for(let j=0;j<(far?1:2);j++){
    grid(seg(87,46,21,10),seg(19,10,5,4),(u,t)=>{
      const a=tau*(j?1-u:u),b=tau*(j?1-t:t);
      const l=(far?47:j?49:43)+(far?14:j?11:10)*cos(b)+.87*cos(4*b+a);
      return [P(l*sin(a),(far?354:j?358:346)-(far?15:11)*sin(b)-6.84*sin(a+.83*j)+3*cos(a*2),-5+l*cos(a)),
        mix(night,blue,.424+.1*cos(4*b+a)),hair];
    },true);
  }
  for(const s of [-1,1]){
    if(!far)lock(s,[[2,367,42,2,3],[21,359,48,10,12],[32,347,43,9.2,12],
      [32,329,38,9.4,12],[19,312,31,8,10],[2,308,20,4,4]],
      seg(29,13,7),seg(23,11,5),false,4);
    // The three swept waves make a small central notch above the urna.
    lock(s,[[0,400,89,2,4],[9,406,92,10.8,8],[23,405,89,13.3,10.7],
      [42,394,77,16,11],[49,375,58,14,12],[36,353,37,7,7],[19,343,22,2,2]],
      seg(35,19,9,5),seg(28,14,7,4),false,6);
    lock(s,[[17,405,78,4,6],[39,411,78,13,11.3],[55,409,66,15.3,13],
      [69,395,49,13,12],[68,381,27,10,13],[50,364,14,3,3]],
      seg(32,16,8,4),seg(26,14,7,4),false,6);
    lock(s,[[48,412,55,5,6],[61,431,49,12,13],[72,433,33,15,13],
      [78,418,15,11,12.3],[72,396,-4,11,11],[58,376,-17,4,7]],
      seg(31,16,8,4),seg(26,14,7,3),true,6);
    // Small return at the ear and the very fine untied wisp at the temple.
    lock(s,[[68,435,28,4,4],[73,456,22,11.8,9],[71.2,477,17,9,6],
      [71.6,496,12,5.4,5.2],[76,512,8,5.7,5.2],[83,520,1,6.76,5.7],
      [87.2,516,-12,6.81,5.4],[87,501,-23,5.8,5.6],[79,488,-36,6.5,7.2],[65,487,-40,2,2]],
      seg(46,24,11,6),seg(24,12,6,4),true,5);
    if(!far)lock(s,[[60,469,-22,5,5],[63,490,-32,10,8],[66,508,-34.5,8.1,8.6],
      [65,518,-50,7.5,8.6],[61,508,-64,9,9.5],[57,482,-58,12,12],[39,456,-34,5,5]],
      seg(29,14,8),seg(23,12,6),true,3);
    if(!far){
      const wisp=path([[68,464,23],[70.6,480,29],[69,504,28],[66,519,30]].map(([x,y,z])=>P(s*x,y,z)));
      cord(wisp,t=>.053+2.42*(1-t),ink,hair,seg(24,12,6),seg(8,5,3));
    }
    // Two long locks turn outwards over the shoulder cloth. Their ends
    // thin independently so the cast shadow separates into distinct tips.
    lock(s,[[55,464,-31,6,6],[60,491,-40,13,11],[62,526,-46,12,11],
      [65,556,-56,10,10.6],[72,581,-76,10.7,10.3],[88,603,-96,11.6,9.5],
      [104,626,-113,8.6,7.5],[109,651,-121,7.5,6.3],[104,677,-123,5.5,4.8],
      [111,701,-129,3.4,3.6],[110,721,-136,.11,.13]],
      seg(59,30,14,7),seg(23,12,6,3),false,4);
    if(!far)lock(s,[[70,582,-73,3,2],[91,603,-97,8,7],[121,620,-108,8.4,7.6],
      [135,643,-112,6.9,6.3],[139,680,-120,5.7,5.3],[151,708,-125,3.9,3.9],
      [149,732,-131,.15,.14]],seg(38,19,10),seg(19,10,5),false,3);
  }
  // The raised hand leaves room for a long fall on that side. The
  // other lock turns in towards the elbow of the outstretched arm.
  for(const s of [-1,1]){
    const tail=s>0?[[216,741,-105,10.7,10.1],[225,788,-79,11.3,10.9],
      [234,821,-49,13.8,12.4],[253,874,-32,13.6,11.6],[279,919,-43,11,9],
      [297,973,-58,8.6,7],[312,1000,-64,5.2,4.6],[318,1003,-66,.14,.14]]:
      [[228,741,-103,10.1,9.8],[242,781,-72,9.6,9.3],[250,811,-52,9.4,8.5],
      [265,835,-37,7.2,6.7],[274,853,-26,4.1,4.1],[276,868,-22,.15,.15]];
    lock(s,[[94,607,-98,4,4],[134,621,-104,7,6],[164,641,-108,8,7],
      [189,675,-116,9,8],[209,708,-114,10.2,9.3],...tail],
      seg(54,27,13,7),seg(18,10,5,3),false,4);
    if(far)continue;
    const inner=s>0?[[241,850,-35,6,7],[251,885,-41,10,8],[260,930,-50,8.4,7],
      [266,970,-62,6,5.6],[271,1007,-89,3.5,3.5],[279,1020,-106,.1,.1]]:
      [[234,764,-84,4,4],[238,786,-70,7.5,6.4],[236,815,-45,6.3,5.6],
      [241,839,-33,4.3,3.9],[251,854,-32,2.5,2.2],[254,868,-33,.1,.1]];
    lock(s,inner,seg(32,16,8),seg(14,8,4),false,2);
    if(s>0)lock(s,[[250,870,-36,5,5],[260,900,-45,6,5],[274,931,-50,3.2,3.1],
      [284,985,-67,1.9,2.5],[295,1015,-89,.1,.1]],seg(23,12,6),seg(11,7,4));
  }
  part(5);
  // A shallow circlet below the pierced leaves. At the back it turns
  // into a strip of folded silk, tucked beneath the centre of the bow.
  const band=profile([[0,0,399,99],[.22,23,396,98],[.515,46,390,88],
    [.82,65,393,72],[.954,74,396.6,63],[1.047,80.1,399,56],[1.236,83.61,403,35],[1.47,88,407,14],
    [1.65,88,409,-7],[1.87,84,412,-27],[2.3,66,416,-52],[2.64,45,419,-66],
    [2.86,25,421,-71.8],[PI,0,422,-74.4]]);
  const ring=(a,q,d)=>{
    const [x,j,z]=band(abs(a)),w=3.62+2.28*smooth(1.46,2.105,abs(a));
    return P(Math.sign(a)*x+sin(a)*d,j-w*q,z+cos(a)*d);
  };
  for(const back of [false,true]){
    const angle=t=>back?1.831+t*(tau-3.662)-(t>.5?tau:0):(t-.5)*3.662;
    grid(seg(76,38,18,9),seg(12,7,4,3),(u,v)=>{
      const b=tau*v,q=Math.sign(sin(b))*pow(abs(sin(b)),.607),d=cos(b);
      const p=ring(angle(u),q,d*(1.94+.41*q*q)+.3);
      const c=back?mix(silk,ivory,.542+.432*cos(q*PI)):mix(honey,gold,.28+.68*pow(abs(q),3));
      return [p,c,back?satin:au];
    });
    if(nr)for(const q of [-.873,.873])
      cord(t=>ring(angle(t),q,1.55),.54,back?ivory:sun,back?satin:au,seg(61,28),seg(5,3));
  }
  for(const s of [-1,1]){
    const tie=(u,t)=>{
      const a=tau*t,b=(u-.5)*2,k=sin(PI*t),w=7.22+3.68*k;
      const x=6.07+32.3*k**1.24+b*w*(.61+.309*cos(a));
      const j=422+44*k**1.72-4.8*sin(a)-b*w*(.49+.45*k);
      const z=-81.8-9.74*k-9.57*sin(a)-2.12*cos(b*PI+.48*t)-3.2*cos(PI*t);
      return P(s*x,j,z);
    };
    grid(seg(14,8,4,2),seg(41,21,10,5),(u,t)=>
      [tie(s>0?u:1-u,t),mix('d7b38e',ivory,.71+.26*sin(u*PI+t*.63)),satin]);
    if(nr)for(const u of [0,1])cord(t=>tie(u,t),.51,ivory,satin,seg(39,18),seg(5,3));
    const centre=profile([[0,13,425,-79,6.3],[.145,16,464,-81,6.6],[.316,18,515,-80,7.8],
      [.525,22,568,-87,8.3],[.702,36,618,-122,10.4],[.855,46,659,-139,12.7],
      [1,48,697,-144,15.16]]);
    function tape(u,t){
      const [x,j,z,r]=centre(t),q=u*2-1,end=smooth(.746,1,t);
      const a=.32*sin(t*5.44)-.28*end+.32;
      const pleat=sin(q*3.363-.29+t*4.51)*(.89+.225*r);
      const hem=end*(20.24*q+3.63*sin(PI*q*1.47)-3.6*g(q+.72,.208));
      return P(s*(x+r*q*cos(a)-1.48*end*sin(PI*q)),j+hem,z-r*q*sin(a)+pleat+end*4.42*cos(4.11*q));
    }
    grid(seg(19,10,5,2),seg(53,23,12,6),(u,t)=>{
      const v=s>0?u:1-u,w=.661+.265*cos(6.73*v+4.51*t)-.125*cos(t*PI*3);
      return [tape(v,t),mix('e4c6a1',ivory,w),satin];
    });
    if(nr){
      for(const u of [0,1])cord(t=>tape(u,t),.54,ivory,satin,seg(49,24),seg(5,3));
      cord(u=>tape(u,1),.66,ivory,satin,seg(26,13),seg(5,3));
    }
    // The folds of the knot converge as the loop goes under the band.
    grid(seg(21,13,6,4),seg(13,7,4,3),(u,v)=>{
      const a=u*tau*s,b=PI*(v*.998+.001),r=sin(b)**.716;
      return [P(s*(4.42+6.97*r*sin(a)-2*cos(b)),423+11.14*cos(b),-81+10.7*r*cos(a)),
        mix(silk,ivory,.52+.469*sin(a-.38+b)),satin];
    },true);
  }

  // The rising stem is set forward of the bun. The broad leaves return
  // towards the band on either side, so the goldwork has a bowed profile.
  const arch=profile([[244,28],[264,50],[284,61.8],[305,65.7],[328,70.3],
    [344,76.5],[367,86],[384,96.7],[399,102.5],[411,102]]);
  const setting=(x,j,d=0)=>P(x,j,arch(j)[0]-.00732*x*x+d);
  const corolla=setting(0,387,5.2);
  function leaf(rows,d,c=coral,chased=false){
    if(far&&chased&&rows.length>7){
      rows=rows.slice(0,-3);
      rows[0][0]*=.69;
      rows[0][1]-=1.75;
      rows[rows.length-1][2]=.26;
    }
    const span=rows.length-1,curve=path(rows.map(([x,y])=>setting(x,y,d)));
    const radius=profile(rows.map((q,i)=>[i/span,q[2]]));
    const n=seg(span*4,span*2,max(4,span),max(3,Math.round(span*.57)));
    const m=chased?seg(16,9,5,4):seg(11,6,4,3);
    // Limit the inward bevel to the bisector of this strand and the
    // next turn. The outer edge keeps its full width through the curl.
    const spine=Array.from({length:5*span+1},(_,i)=>curve(i/(5*span)));
    function face(t){
      const p=curve(t),z=curve(min(1,t+.0007)).sub(curve(max(0,t-.0007))).normalize();
      const x=V(-z.y,z.x,0).normalize(),w=radius(t)[0];
      let left=w,right=w;
      for(const pt of spine){
        const a=pt.x-p.x,b=pt.y-p.y,dot=x.x*a+x.y*b,len=a*a+b*b;
        if(len<1e-8)continue;
        if(dot>0)right=min(right,.436*len/(dot*S));
        else if(dot<0)left=min(left,-.436*len/(dot*S));
      }
      return {x,p,w,left,right};
    }
    function cut({x,p,w,left,right},q,b){
      const ridge=1+.25*g(q,.173)+.186*g(abs(q)-.778,.158);
      const depth=(min(w,.46)+.566*w)*b*(b>0?ridge:1);
      const pt=p.clone().addScaledVector(x,q*(q>0?right:left)*S);
      pt.z+=depth*S;
      return pt;
    }
    let r;
    grid(m,n,(u,t,i)=>{
      if(!i)r=face(t);
      const q=cos(u*tau),b=sin(u*tau),edge=smooth(.627,.916,abs(q));
      const base=mix(bronze,c,.487+.465*sin(PI*t)**.56);
      return [cut(r,q,b),mix(base,gold,.92*edge+.083*g(q,.15)),au];
    },true);
    if(chased&&h){
      const q=rows[0][0]<0?.81:-.81;
      cord(t=>cut(face(.018+.96*t),q,.588),t=>.083+.345*sin(PI*t)**.5,sun,au,n,4);
    }
  }
  // Faceted stone seated in an oval cup, with a separate turned lip.
  function stone(p,rx,ry,depth,col){
    const cut=nr?[[.055,-.576,0],[.83,-.227,0],[1,.018,0],[1,.179,0],
      [.788,.701,.5],[.47,.953,0],[.008,1,0]]:[[.14,-.47,0],[1,.01,0],[.68,.79,0],[.01,1,0]];
    const n=seg(22,14,8,5);
    const at=(t,r,d)=>p.clone().add(V(sin(tau*t)*rx*r,-cos(tau*t)*ry*r,depth*d).multiplyScalar(S));
    grid(n,cut.length-1,(u,t,i,j)=>{
      const [r,z,a]=cut[j];
      return [at(u+a/n,r,z),mix(honey,col,.61+.386*t),gem];
    },true);
    function rim(r,z,w,k,m,n){
      grid(m,n,(u,v)=>{
        const a=u*tau,b=v*tau;
        const p=at(u,r,z);
        p.x+=w*S*sin(a)*cos(b);p.y-=w*S*cos(a)*cos(b);p.z+=w*S*sin(b);
        return [p,k,au];
      },true);
    }
    if(!far)rim(1.067,.02,rx*.137,sun,seg(44,25,14),seg(8,5,4));
    if(nr){
      rim(1.146,-.12,rx*.083,bronze,seg(40,22),seg(6,4));
      for(let i=0;i<8;i++)bead(at(i/8,.974,.274),rx*.095,rx*.095,rx*.114,gold,au,seg(8,5),seg(5,3));
    }
  }
  // A convex backplate holds the upper petals where the circlet
  // curves away from the setting and the stone projects towards the face.
  if(!far)bead(setting(0,387,-.61),12.63,12.67,5.41,honey,au,seg(20,12,7),seg(12,7,5));
  stone(corolla,11.43,11.26,8.7,'ffcd29');
  stone(setting(.3,295.4,3.62),6.81,8.83,5.21,'ffda39');
  if(!far){
    for(let i=0;i<8;i++){
      const a=i*tau/8,r=i%2?20.3:21.6;
      leaf([[sin(a)*7,387-cos(a)*7,.8],[sin(a)*14,387-cos(a)*14,4.75],
        [sin(a)*17.6,387-cos(a)*17.6,3.54],[sin(a)*r,387-cos(a)*r,.08]],1.7,sun);
    }
    bead(setting(0,403,1.4),4.1,4.76,2.53,sun,au);
    bead(setting(-.3,341.9,3.1),4.67,5.2,3.76,'ffd536',gem);
  }
  for(const s of [-1,1]){
    const spray=(q,d,c,chased)=>leaf(q.map(([x,y,r])=>[x*s,y,r]),d,c,chased);
    // The two inward scrolls frame a pierced heart above the gilt rosette.
    spray([[8.1,396,.88],[19,391,3.4],[27.4,378,5.8],[30.4,363,7.1],
      [27.7,350.6,7.7],[19.7,345.7,7.35],[12.3,347.6,6.4],[9.42,353.8,5.17],
      [13.2,359.1,3.63],[18.3,357,2.11],[17.4,353,.14]],1.5,'ed743c',true);
    spray([[4.72,398,.72],[23.8,396.5,1.78],[41,389.5,3.78],[52,379.8,5.31],
      [55.6,368.8,5.98],[50.46,365.3,5.32],[47.35,369.75,3.26],[49.58,373,.11]],
      -.5,'eb682d',true);
    if(far)continue;
    spray([[13,396.6,.58],[26,392.8,2.41],[35,385,3.46],[39,375,2.3],[38,371,.121]],-.89,'ee8742');
    spray([[3,398.7,.89],[20,399.36,1.35],[43,394,1.8],[58,387,2.15],[69,378.4,2.66],[74,377,.17]],
      2.32,'ffad54');
    spray([[59,386,.57],[65,374,1.69],[72,367.51,2.19],[77.4,368,.13]],2.14,'ffad54');
    spray([[16,343,.5],[16.15,335.92,4.77],[10.16,326,4.2],[4.8,318.8,.35]],.36,sun);
    spray([[12,334,.83],[15,320,4.1],[21.4,315.5,4.21],[25.4,319.7,3.8],[23,323.45,2.18],[20.82,321.12,.14]],
      -.78,'ff8b35');
    if(nr)cord(t=>setting(s*(5+11*t),319.4+21.3*t,3.23),.539,gold,au,seg(16,9),4);
  }
  // The upper flame is asymmetric. A hooked gold stem rises along its
  // right edge, catching three white pearls between the enamel curls.
  leaf([[2.6,320,.52],[-3.3,312,3.57],[-10.5,303.5,4.34],[-12.2,293.8,3.17],
    [-9.17,281,.37]],4.27,'de532b',true);
  leaf([[-.8,282,.47],[-4.3,271.7,3.81],[-1.32,264,4.26],[4.04,262.6,3.91],
    [7.01,267.47,3.23],[4.06,270,2.11],[2.12,267.37,.16]],3.11,'f06a31');
  if(!far){
    leaf([[-9,290,1.23],[-14.3,277.5,3.22],[-20.4,275.9,3.67],[-22.6,280.2,3.12],
      [-19.2,283.4,2.24],[-16.76,281.7,.15]],.41,'ff902e');
    leaf([[5,319,.61],[9.14,307.4,4.72],[16.6,302.5,4.41],[21.4,304.31,3.9],
      [20.5,307.7,2.2],[17.3,306,.12]],2.73,'e6632c');
    leaf([[-11,325,.28],[-17,310,3.61],[-12.37,299.3,3.28],[-8.1,298.2,.21]],-.21,'f07238');
    leaf([[34.84,359,.5],[35.7,347,1.82],[27,338,2.12],[23.85,332,2.51],[28,329,3.7],
      [31.5,333,2.23],[28.75,334.4,.17]],-1.1,'ef853b');
  }
  if(nr){
    // A small framework on the reverse seats the central stones and
    // connects the individual volutes without closing their apertures.
    for(const line of [
      [[-19,347],[-12,345],[0,342],[12,345],[19,347]],
      [[-15,343],[-6,324],[-1,319],[6,322],[15,343]],
      [[-5,321],[2,311],[6,299],[4,290],[-2,282],[-4,274]],
      [[-15.24,279.04],[-12.62,287],[-7,296],[-2,300],[6,299],[13,303]],
      [[-17,313],[-10,317],[1,319],[11,314],[21,304],[29,299],[31,305],[26,311]],
      [[-3,280],[4,280],[8,274],[11,254]]]){
      cord(path(line.map(([x,j])=>setting(x,j,.14))),1.06,honey,au,seg(25,17),seg(6,4));
    }
    for(const s of [-1,1]){
      const support=path([[8,388],[15,391],[32,393],[45,390],[54,388],[65,393]].map(([x,y])=>setting(s*x,y,-1)));
      cord(support,1.231,honey,au,seg(26,14),seg(6,4));
    }
  }
  if(!nr){
    cord(path([[0,399],[0,372],[-2,342],[-1,315],[-6,302],[3,294],[1,266],[11,251]]
      .map(([x,y])=>setting(x,y,y===251?-1.7:.9))),2.47,sun,au,seg(12,11,11,8),3);
    if(!far){
      cord(path([[-16,279],[-11,293],[-1,297],[11,303],[20,304],[23,302]]
        .map(([x,y])=>setting(x,y,1))),1.77,sun,au,10,3);
    }
  }
  const branch=path([[28,341],[30.5,319],[22,301],[16,280],[11,251],[6,248],[.7,251]].map(([x,j])=>setting(x,j,-1.7)));
  cord(branch,t=>1.11+1.31*sin(PI*t),sun,au,seg(51,26,12,6),seg(9,5,4,3));
  bead(branch(1),2.16,1.91,2.22,gold,au);
  if(nr)for(const [x,j,r] of [[29,299.5,2.27],[30.08,305.3,1.92],[4,279.5,2.12],[-9.63,317,2.34]])
    bead(setting(x,j,1.69),r,r*1.12,r,ivory,nacre);

  // The leaf-shaped jade studs sit against the ear. A narrow pearl
  // fringe falls from each lobe to a little gold sprig above the collar.
  const down=profile([[544,11.6],[553,14],[560,16.5],[568,21.8],[576,30],
    [584,38.6],[589,40],[598,41.2],[600,42.4],[605,49.8],[611,57.2],
    [616,61.2],[621,64.9],[626,67.8],[632,69.8]]);
  for(const s of [-1,1]){
    const post=(x,j,d=0)=>P(s*(68.3+x),j,down(j)[0]+1.48*smooth(584,595,j)-.39*x*smooth(586,610,j)+d);
    if(far){
      cord(t=>post(0,548+72*t,-8*g(t,.126)),1.43,sun,au,5,3);
      continue;
    }
    bead(P(s*68.3,548,10.81),4.64,5.2,5.62,honey,au);
    bead(post(0,545),2.33,2.72,1.88,'bc382b',gem);
    for(const side of [-1,1]){
      grid(seg(13,8,4),seg(10,6,4),(u,t)=>{
        const a=tau*u*s,j=557.7-10.1*t,r=(sin(PI*t)*.98+.014)**.745;
        const x=side*(.57+2.91*t)+2.93*r*sin(a);
        return [post(x,j,1.13+2.4*r*cos(a)),mix('086b62','69e8ad',t*.789),gem];
      },true);
      if(nr)cord(t=>post(side*(.15+4.42*sin(PI*t)**.78),557-10*t,.28),.526,sun,au,seg(17,9),4);
    }
    const slender=(q,t)=>post(q*2.46*sin(PI*t),554+47*t,.6+q*.47);
    for(const q of nr?[-1,0,1]:[0]){
      const from=q?.283:0;
      cord(t=>slender(q,from+(1-from)*t),q?.289:.61,sun,au,seg(18,11,6),seg(5,4,3));
      const n=q?seg(9,6):seg(13,8,3);
      for(let j=0;j<n;j++){
        const v=from+(1-from)*(j+.53)/n,r=q?.736:1.29,k=j%3===1;
        bead(slender(q,v),r,1.33*r,r,k?gold:ivory,k?au:nacre,seg(7,5),seg(4,3));
      }
    }
    bead(post(0,599,.6),1.8,2.3,1.52,'c43e31',gem);
    const fine=path([[0,598],[3.8,604],[4.63,609],[.24,615],[-.9,620],[.27,626]]
      .map(([x,j])=>post(x,j)));
    cord(fine,.645,sun,au,seg(25,13,7),seg(6,4,3));
    for(const [x,j,a] of [[-.88,606,-1],[3,616,1]]){
      const stem=path([fine(a<0?.148:.533),post(x,j-3),post(x+a*2.5,j-4),post(x+a*5,j-.28),post(x+a*6.2,j+5.63)]);
      cord(stem,t=>.9-.58*t,honey,au,seg(15,9,9),seg(5,4,4));
      const point=path([post(x,j-3),post(x+a*2,j),post(x+a*1.6,j+3.31)]);
      cord(point,t=>.17+2.59*sin(PI*t)**.775,sun,au,seg(11,7,4),seg(10,6,4));
      bead(stem(1),.918,1.29,.955,gold,au,seg(8,5),seg(5,3));
    }
    bead(fine(1),1.54,2.1,1.64,'d57f2c',gem);
  }
}
