// The layers follow the seated form. Two bent, clothed legs support the
// folded hands. The skirt fans over the lotus in a separate bank of pleats.
function devaVestments404(f){
  const {V,P,PI,tau,cos,sin,g,hue:c,oval,profile,grid,seg,part,mix,path,section,sweep,ring,
    ellipsoid,smooth,clamp,skin,satin,velvet,lace,paint,au,nacre,florets,chain,jewel,h,nr,far}=f;
  const {max,abs,sqrt,pow}=Math;
  const hem=(curve,w,col=c.fine)=>sweep(curve,w,col,au,seg(52,24,10),seg(6,4,3));
  // Neck and the collar just below the chin.
  part(6);
  const neck=profile([[.512,.118,.09,-.001],[.552,.09,.073,-.004],[.586,.067,.062,-.003],[.618,.062,.058,-.002],
    [.641,.063,.06,.002],[.677,.081,.066,.009],[.711,.089,.09,.014]]);
  grid(seg(59,31,16,8),seg(36,16,9,4),(u,t)=>{
    const a=tau*u,y=.512+.199*t,[w,d,z]=neck(y);
    return [V(w*sin(a),y,d*cos(a)+z),mix('e49566','ffcf99',.3+.38*sin(t*PI)+.122*cos(a)),skin];
  },true);
  const size=profile([[.145,.183,.124,0],[.207,.192,.143,.009],[.273,.163,.118,-.003],
    [.344,.14,.104,-.005],[.402,.137,.104,.003],[.464,.149,.106,.008],[.513,.169,.108,.004],
    [.535,.17,.104,0],[.558,.155,.096,.001],[.579,.12,.086,-.004],[.6,.075,.067,0]]);
  function trunk(a,y,off=0){
    const [w,d,z]=size(y);
    const t=.005*cos(a*16+7*y)+.002*cos(a*31-y*34)+.006*sin(a*5+12*y);
    const r=off+t*smooth(.607,.419,y)+.004*g(y-.43,.11)*cos(67*y-3*a);
    return V(sin(a)*(w+r),y,z+cos(a)*(d+r));
  }
  part(7);
  grid(seg(84,46,22,10),seg(53,27,13,7),(u,t)=>[trunk(tau*u,.144+.456*t),mix('db3941','f48751',smooth(.2,1.,t)),velvet],true);
  if(!far){
    const collar=(t,k)=>{
      const a=tau*t;
      const y=.596+.014*k-.007*cos(a);
      const w=.086-.013*k+.003*sin(PI*k);
      return V(sin(a)*w,y,cos(a)*(w-.008)-.001);
    };
    grid(seg(71,39,19),seg(9,5,3),(u,t)=>[collar(u,t),mix(c.wine,c.coral,t),satin],true);
    // Fold the collar all the way in, under the skin at the neckline.
    grid(seg(71,39,19),5,(u,t)=>{
      const p=collar(u,1);
      return [p.lerp(V(0,p.y-.006,-.003),.437*t),mix(c.coral,c.wine,t),satin];
    },true);
    for(const k of [.042,.96])hem(u=>collar(u,k),.00165);
    if(nr)hem(u=>collar(u,.646),.00092,c.sun);
  }
  // Crossed collars are curved bands of brocaded silk with a rolled edge.
  for(const side of [-1,1]){
    function sash(t,b){
      const y=.592-.282*t,theta=side*(1.36-2.624*t+(b-.5)*(.647+.367*t));
      return trunk(theta,y,.008+.006*sin(PI*t)+.009*sin(PI*b)+.004*(side===1?1:0));
    }
    grid(seg(37,19,11,5),seg(12,8,4,2),(t,b)=>[sash(t,b),mix(side>0?'076775':'972640',side>0?'0fadad':'ee8048',sin(PI*b)),lace]);
    if(nr)for(const b of [.02,.97])hem(t=>sash(t,b),.0023);
  }
  for(const [j,y] of [.284,.331,.367].entries()){
    const belt=(a,t)=>trunk(a,y+t*(j===0?.051:.026)+.012*cos(a*2+.2*j),.018+.006*sin(t*PI)+.002*j);
    grid(seg(78,44,17,8),seg(9,5,3,2),(u,t)=>[belt(tau*u,t),j===1?c.ice:'115e7d',lace],true);
    if(nr)for(const t of [0,1])hem(u=>belt(u*tau,t),.00239);
  }
  crossedFolds404(f,hem);
  part(10);
  for(const s of [-1,1]){
    const sleeveLine=path([[.112*s,.51,-.012],[.164*s,.508,.006],[.193*s,.445,.04],
      [.22*s,.353,.094],[.205*s,.323,.149],[.144*s,.327,.205],[.103*s,.347,.231]]);
    const frame=section(sleeveLine,V(1,0,0));
    const width=profile([[0,.071],[.114,.082],[.273,.07],[.41,.063],[.604,.071],[.726,.063],[.912,.048],[1,.038]]);
    function sleeve(a,t,o=0){
      const crease=.0041*cos(7*a+1.3*cos(12*t))+.0027*sin(13*a+7*t)
        +.007*g(t-.55,.28)*cos(6*a-36*t+.97*sin(a*3))+.0036*cos(17*t-a);
      const w=width(t)[0]+crease*(1.-.878*smooth(.592,.881,t))+o;
      return frame(t)(w*cos(a),w*(1+.28*g(t-.628,.14))*sin(a));
    }
    grid(seg(51,31,16,7),seg(54,35,15,7),(u,t)=>[sleeve(tau*u,t),mix('f4c87b','f57651',.34+.38*t+.24*sin(PI*u*4)),satin],true);
    if(!far)for(const [i,d] of [.223,.788,.91].entries()){
      const trace=(u,t)=>sleeve(u*tau,d+t*(i===0?.116:.074),.0039+.0024*sin(t*PI));
      grid(seg(56,30,14),seg(8,4,2),(u,t)=>[trace(u,t),i===1?'9a2042':'046d81',lace],true);
      if(nr)for(const t of [0,1])hem(u=>trace(u,t),.0019);
    }
    if(!far){
      // The cuff returns to the wrist. An open tube used to show the sky
      // between the inner sleeve and the palm from below the offering.
      grid(seg(56,33,14),5,(u,v)=>{
        const p=sleeve(tau*u,1,0),axis=sleeveLine(1);
        return [p.lerp(axis,.769*v).add(V(0,.0013*sin(PI*v),.0021*sin(PI*v))),mix(c.fine,c.wine,v),satin];
      },true);
      hem(u=>sleeve(tau*u,1,.0007),.0017);
    }
    if(nr)for(let j=0;j<3;j++){
      const at=t=>sleeve(.991+j*1.993+.84*t,.249+.544*t,.0015);
      hem(at,.00122);
    }
  }
  part(11);
  // Turquoise shoulder scarf. Each end changes from a brocaded band to a
  // pleated, twisted tail. Its front and reverse are both visible in flight.
  for(const s of [-1,1]){
    const silk=path([[s*.044,.557,-.128],[s*.131,.618,-.039],[s*.182,.581,.101],
      [s*.197,.478,.14],[s*.256,.425,.194],[s*.335,.369,.193],[s*.347,.319,.069],
      [s*.332,.273,-.068],[s*.369,.229,-.104],[s*.399,.158,-.057],
      [s*.412,.097,.028],[s*.444,.018,.059],[s*.447,-.057,.089]]);
    const ribbon=(u,t)=>{
      const p=silk(t),along=silk(clamp(t+.0005)).sub(silk(clamp(t-.0005))).normalize();
      const theta=.17+.526*sin(PI*t*4.7)+1.75*t**4;
      const d=V(s*cos(theta),0,sin(theta)),z=d.clone().cross(along).normalize();
      const x=along.clone().cross(z);
      const w=.041+.019*sin(t*PI*4+.43)**2;
      const q=(u-.5)*2;
      return p.addScaledVector(x,w*q).addScaledVector(z,s*.0072*cos(2.94*PI*q+3*t)+.003*sin(6*PI*q));
    };
    grid(seg(28,17,9,3),seg(127,64,26,11),(u,t)=>[ribbon(u,t),mix('007f9c','9effea',.264+.616*sin(PI*u)),satin]);
    if(!far)for(const b of [.004,.995]){
      sweep(t=>ribbon(b,t),.0025,c.sun,au,seg(94,55,25),5);
      if(nr)sweep(t=>ribbon(b>.5?.928:.072,t),.00131,c.ivory,nacre,seg(94,52),5);
    }
    if(nr)for(const j of [0,1,2,3,4]){
      const p=ribbon(.12+.19*j,1);
      const at=t=>p.clone().add(V(s*.006*t,-t*(.027+.015*sin(PI*j*.25)),.004*sin(t*PI)));
      sweep(at,.0018,c.gold,au,9,5);ellipsoid(at(1),.00372,.00578,c.sun,au);
    }
  }
}

// A double row of laid gold cord, silk appliqué and tiny couched stitches.
// Work in the apron pattern's coordinates so the emblem rolls over the
// pleats with the cloth. The linework in the silk still shows between petals.
function lotusCouching404(f,apron){
  const {V,sin,cos,PI,tau,grid,sweep,ellipsoid,mix,seg,h,hue:c,au,nacre,gem}=f;
  function sewn(x,y,lift=.0021){
    const v=.424+y/1.36;
    return apron(.5+x/1.09,v).add(V(0,lift*(.39+.57*v),lift));
  }
  const rad=(a,r,z)=>sewn(r*sin(a),r*cos(a),z);
  for(let row=0;row<2;row++){
    const inside=row===1;
    for(let j=0;j<8;j++){
      const a=tau*(j+.5*row)/8;
      const floral=(u,t,lift=0)=>{
        const side=(u-.5)*2,lobe=(.001+sin(t*PI))**.72;
        const b=a+side*lobe*(inside?.458:.291)*(.43+.805*t);
        const r=inside?.021+.118*t:.079+.144*t;
        const depth=(inside?.0036:.00185)+lift+.00234*lobe*(1-side*side);
        return rad(b,r,depth);
      };
      grid(seg(7,4),seg(24,12),(u,t)=>{
        const weight=sin(PI*u)*(.49+.46*sin(PI*t));
        const tint=inside?mix('ebb260','fff0bc',.24+.69*t):
          mix('961639','ec624c',.16+.77*t);
        return [floral(u,t),mix(inside?'e27737':'eb993e',tint,weight),nacre];
      });
      for(const u of [.006,.994])
        sweep(t=>floral(u,t,.00048),.00093,inside?c.fine:c.sun,au,seg(24,12),seg(5,4));
      if(h)sweep(t=>floral(.5,.12+.791*t,.0003),t=>.00028+.00052*sin(t*PI),
        inside?'cd4a2d':'ffcd72',au,19,5);
    }
  }
  // The aureole is held down by individual loops, with a turquoise
  // cabochon at each of the eight outer points.
  for(const delta of [-.009,.005]){
    const edge=t=>rad(tau*t,.259+.018*cos(8*tau*t)+delta,.00262);
    sweep(edge,.00102,c.fine,au,seg(204,106),5);
  }
  for(let j=0;j<8;j++){
    const a=j*PI*.25;
    const p=rad(a,.277,.0041);
    ellipsoid(p,.00491,.00473,c.sun,au,seg(11,7),7);
    ellipsoid(p.clone().add(V(0,.0016,.0029)),.00328,.00368,'029894',gem,9,6);
    if(h)for(let i=1;i<8;i++){
      const b=a+PI*i/32;
      sweep(t=>rad(b,.245+.018*cos(8*b)+.023*t,.0022+.00148*sin(t*PI)),
        .00063,'ffc473',au,5,4);
    }
  }
  ellipsoid(sewn(0,0,.0052),.0104,.0112,'ffc556',au,19,9);
  ellipsoid(sewn(0,0,.0092),.00792,.00843,'00afab',gem,13,8);
  for(const sign of [-1,1]){
    const curl=(t,b=0)=>{
      const a=3.86*PI*t;
      return sewn(sign*(.381+(.053+b)*cos(a)),.279*(t*2-1),.0025);
    };
    sweep(t=>curl(t),.00123,c.sun,au,seg(69,37),5);
    for(let j=0;j<5;j++){
      const d=j%2?-1:1;
      const leaf=(u,t)=>curl(.049+.212*j+.088*t,d*(.003+.049*t)+.018*(u*2-1)*sin(t*PI));
      grid(5,seg(11,6),(u,t)=>[leaf(u,t),mix('e18142','ffe09a',sin(PI*u)),au]);
    }
  }
}

// The thigh, knee, opposite ankle and front train share the seated posture.
// The bodhisattvas have a separate shoulder, collar, sleeves and upper robe.
function crossedFolds404(f,hem,flying=false){
  const {V,PI,tau,cos,sin,profile,grid,seg,part,mix,path,section,sweep,smooth,satin,velvet,lace,au,hue:c,nr,far}=f;
  const {max,sqrt,pow}=Math;
  part(8);
  // Bent legs. Their shadows fall on the skirt and the individual folds
  // gather round the outer knee and turn back towards the opposite ankle.
  const legShape=profile([[0,.043,.041],[.23,.107,.102],[.43,.106,.095],[.587,.088,.078],
    [.784,.073,.066],[.914,.059,.053],[1,.028,.027]]);
  for(const s of [1,-1]){
    const k=(s+1)*.5;
    const limb=path([[s*.061,.18,-.084],[s*.19,.168,-.027],[s*.241,.182,.091],[s*.192,.196,.171],
      [s*.072,.171+.048*k,.206],[s*-.073,.168+.068*k,.222],[s*-.186,.206+.037*k,.171]]);
    const frame=section(limb,V(0,1,0));
    function fold(a,t,extra=0){
      const theta=a+1.12*t;
      const [w,d]=legShape(t),ridge=.006*cos(9*theta+.62*cos(t*PI*2)+.821*sin(24*t))+.0023*sin(19*theta+18*t)
        +.0036*sin(5*theta-23*t)+.0028*cos(4*theta+t*58)+extra;
      return frame(t)((w+ridge)*cos(a),(d+ridge)*sin(a));
    }
    grid(seg(58,34,16,8),seg(73,38,17,9),(u,t)=>{
      const a=u*tau,col=mix('ad153c',s>0?'ff705f':'ed5143',.31+.55*sin(PI*t)+.12*sin(8*a+14*t));
      return [fold(a,t),col,velvet];
    },true);
    if(nr){
      {
        const fn=(u,t)=>fold(u*tau,.262+.043*t+.017*cos(u*tau*2),.004);
        grid(seg(61,29),7,(u,t)=>[fn(u,t),c.wine,lace],true);
        for(const b of [.01,.991])hem(t=>fn(t,b),.0017);
      }
    }
  }
  // Hanging front skirt. The gold seam follows each fold, including the
  // reverse folds at the hips. The two halves meet below the hands.
  const drape=profile([[0,-.042,.464,.129],[.171,.038,.456,.128],
    [.318,.109,.395,.14],[.525,.206,.341,.171],[.68,.264,.287,.171],
    [.81,.288,.23,.15],[.914,.299,.162,.11],[1,.266,.116,.101]]);
  const apron=(u,t)=>{
    const x=(u-.5)*2,a=PI*x,[y,z,w]=drape(t);
    const soft=smooth(.943,.25,t),ridge=(cos(5.6*a+.613*sin(4*t+a))*.013+sin(11*a+t)*.0028)*(.51+.49*soft);
    const crest=y-.031*x*x-.015*cos(tau*x)*pow(1-t,4);
    const depth=z-.033*x*x+ridge*soft;
    const edge=sqrt(.463**2-(x*w)**2)+.64*ridge;
    const train=flying?smooth(.513,.02,t):0;
    return V(x*w,crest+ridge*(1-soft)+.112*train,depth+max(0,edge-depth)*(1-smooth(.07,.159,crest))-.044*train);
  };
  part(9);
  grid(seg(121,58,26,9),seg(55,26,12,6),(u,t)=>[apron(u,t),mix('9f1838','fc6f43',.2+.541*t+.097*cos(u*PI*6)),satin]);
  if(!far){
    const band=(u,b)=>apron(u,.091*b+.019).add(V(0,0,.0021));
    grid(seg(116,55,21),seg(9,6,3),(u,t)=>[band(u,t),'8b1a3b',lace]);
    for(const t of [0,1])hem(u=>band(u,t),.00183);
    if(nr)for(const a of [0,.017,.983,1])
      sweep(t=>apron(a,t),.00236,c.fine,au,seg(72,34),6);
    if(nr)lotusCouching404(f,apron);
  }
}
