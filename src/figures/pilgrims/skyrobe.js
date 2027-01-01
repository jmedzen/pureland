// The upper garment is assembled over a tapered seated torso. It has its
// own neckline and darting. Only the crossed-leg arrangement is shared.
function pilgrimRobes404(f){
  const {V,P,PI,tau,cos,sin,g,hue:c,grid,seg,part,mix,path,profile,section,sweep,ring,
    ellipsoid,smooth,clamp,skin,satin,velvet,lace,au,nacre,florets,chain,jewel,h,nr,far}=f;
  const {abs,max,min,pow}=Math;
  const cord=(fn,w,col=c.fine,n=seg(58,29,12))=>sweep(fn,w,col,au,n,seg(6,5,3));
  crossedFolds404(f,cord,true);
  part(6);
  const shape=profile([[.177,.192,.121,0],[.242,.172,.128,-.004],[.332,.139,.112,-.008],
    [.383,.123,.101,-.009],[.441,.135,.111,-.006],[.519,.171,.117,-.002],
    [.561,.186,.108,-.001],[.584,.168,.098,-.003],[.608,.146,.082,-.006],
    [.624,.092,.064,-.008],[.637,.056,.052,-.007],[.652,.052,.049,-.004],
    [.684,.053,.052,.001],[.704,.06,.055,.006],[.721,.063,.059,.006]]);
  const torso=(a,y,off=0)=>{
    const [w,r,z]=shape(y),l=sin(a),b=cos(a);
    const fold=.003*sin(13*a+19*y)+.0026*cos(7*a-55*y)+.0023*g(y-.412,.085)*cos(68*y+2*a);
    const relief=.0038*g(y-.613+.025*abs(l),.008)-.0035*g(l,.154)*g(y-.604,.019);
    const depth=fold*smooth(.558,.363,y)+relief*max(0,b)+off;
    return V(l*(w+depth),y,(r+depth)*b+z);
  };
  grid(seg(83,49,24,11),seg(58,30,16,8),(u,t)=>{
    const a=u*tau,y=.48+.241*t;
    return [torso(a,y),mix('ed995c','ffd2a2',.28+.331*cos(a)+.213*g(y-.601,.045)),skin];
  },true);
  if(nr)for(let j=0;j<3;j++){
    cord(t=>torso(tau*t,.639+.0093*j-.004*cos(t*tau),.0006),.00093,j===1?c.gold:'f6b576');
  }
  part(7);
  const upper=(a,t,d=0)=>{
    const b=(.547+.043*sin(a)**2-.012*cos(3*a));
    return torso(a,.185+(b-.185)*t,.0036+d+.0025*sin(a*14+6*t)*sin(PI*t));
  };
  grid(seg(97,59,27,12),seg(52,24,12,6),(u,t)=>[upper(u*tau,t),
    mix('952150','e53647',.24+.675*t+.076*cos(u*tau*3)),velvet],true);
  if(!far)for(const j of [.96,1])cord(t=>upper(tau*t,j,.001),.002);
  // Interlocking wide diagonal panels under the embroidered edge.
  for(const s of [-1,1]){
    const diagonal=(u,t)=>{
      const x=2*u-1;
      const a=s*(1.68-2.874*t+x*(.335+.17*sin(t*PI)));
      const y=.613-.281*t-.045*t**4-.007*x;
      const fold=.0054*cos(u*tau*3+.7*t)+.003*sin(u*tau*5-8*t);
      return torso(a,y,.008+fold+.012*sin(u*PI)+.012*(s>0?1:0)*sin(PI*t));
    };
    grid(seg(33,19,10,5),seg(63,32,16,6),(u,t)=>[diagonal(u,t),
      mix(s<0?'e24339':'05558a',s<0?'ffbc53':'0acbca',.09+.836*sin(u*PI)**.68),s>0?satin:lace]);
    if(!far)for(const j of [0,1])cord(t=>diagonal(j,t),.00245);
    if(nr)for(const b of [.069,.931])cord(t=>diagonal(b,t),.00103,c.sun);
  }
  if(!far){
    for(const [j,y] of [.282,.315,.351].entries()){
      const band=(u,t)=>{
        const a=tau*u;
        return torso(a,y+.031*t+.013*sin(a-.77*j)-.041*cos(a),.023+.007*sin(PI*t)+.002*j);
      };
      grid(seg(78,42,23),seg(10,6,3),(u,t)=>[band(u,t),j===1?'0ba9ab':'a2183b',lace],true);
      if(nr)for(const b of [0,1])cord(t=>band(t,b),.00174,c.sun);
    }
  }
  part(10);
  for(const s of [-1,1]){
    // The humerus, ulnar head and carpus follow a relaxed offering pose.
    // The deltoid blends under a short sleeve. Moving the cross section
    // gradually through the elbow keeps the inner fold away from the knee.
    const line=path([[s*.103,.549,-.018],[s*.155,.555,-.01],[s*.182,.525,.002],
      [s*.194,.465,.009],[s*.205,.407,.02],[s*.218,.358,.042],
      [s*.212,.343,.086],[s*.194,.346,.14],[s*.169,.357,.18],
      [s*.136,.369,.214],[s*.105,.378,.235]]);
    const form=profile([[0,.042,.04],[.086,.066,.061],[.151,.064,.058],
      [.253,.053,.05],[.349,.047,.045],[.446,.038,.039],[.518,.039,.039],
      [.633,.042,.043],[.73,.039,.038],[.853,.029,.03],[.954,.025,.024],[1,.023,.022]]);
    const arm=(a,t,d=0)=>{
      const p=line(t),axis=line(t+.0002).sub(line(t-.0002)).normalize();
      const ref=V(s*.982,.093,-.326+.329*smooth(.54,.97,t));
      const y=axis.clone().cross(ref).normalize(),x=y.clone().cross(axis);
      const [w,h]=form(t);
      const elbow=g(t-.534,.108),fore=g(t-.678,.142),inner=(1-cos(a))*.5;
      const tendon=.00143*cos(3*a+1.14*t)*fore+.00086*sin(4*a+6*t)*g(t-.881,.103);
      const bicep=.00372*g(t-.331,.099)*cos(a+.543);
      const notch=.00243*g(t-.499,.034)*inner;
      const section=d+tendon+bicep-notch+.00189*cos(2*a-.112)*elbow;
      p.addScaledVector(x,(w+section)*cos(a)).addScaledVector(y,(h+section)*sin(a));
      p.y-=.0042*elbow;
      return p;
    };
    grid(seg(64,36,19,9),seg(91,46,22,11),(u,t)=>{
      const a=u*tau;
      return [arm(a,t),mix('de9569','ffdaaa',.648-.217*g(t-.528,.066)+.073*cos(2*a+7*t)),skin];
    },true);
    const cap=(u,t)=>{
      const a=u*tau,side=.5+.5*cos(a);
      const edge=.279-.024*sin(a+.317)+.026*cos(a);
      const ripple=.0035*sin(7*a+.71*t)+.00152*sin(13*a+1.17*cos(4*t));
      return arm(a,.014+edge*t,.0038+(.004+.007*side+ripple)*sin(PI*t)+ripple*.31);
    };
    grid(seg(73,42,22,10),seg(33,15,8,4),(u,t)=>[cap(u,t),
      mix('087177','0cbdaf',.24+.546*sin(PI*t)),satin],true);
    if(!far){
      for(const t of [.912,1])cord(u=>cap(u,t),t===1?.0024:.00127);
      if(nr)chain(u=>cap(u,.956),51,.00247,c.ivory,nacre,7);
      const bands=[[.308,.039,'05777e'],[.847,.021,'b6293b'],[.908,.038,'0a8b91']];
      for(const [j,[start,width,tint]] of bands.entries()){
        const band=(u,t)=>arm(tau*u,start+width*t,.00171+.00196*sin(PI*t));
        grid(seg(63,34,14),seg(10,6,3),(u,t)=>[band(u,t),tint,lace],true);
        for(const k of [0,1])cord(t=>band(t,k),j?.00134:.00169);
        if(nr)chain(t=>band(t,.499),j?20:30,j===2?.00216:.00174,c.ivory,nacre,3);
      }
      if(nr){
        const brooch=V(s*.152,.571,.064);
        florets(brooch,.023,9,c.sun,c.ruby,.238);
        for(let k=-1;k<=1;k++){
          const a=t=>brooch.clone().add(V(.017*k,-.034*t-.019+.004*k*k,.0045-.006*k*t*s));
          sweep(a,.00069,c.gold,au,12,4);chain(a,6,.00235,c.ivory,nacre,3);
          jewel(a(1),.00364,.006,.005,c.teal);
        }
      }
    }
  }
  part(12);
  for(const s of [-1,1]){
    if(!far)offeringHand404(f,s);
    else f.oval(V(s*.057,.342,.259),.068,.028,.043,'ffbd87',skin,8,5);
  }
  pilgrimChains404(f,torso);
  pilgrimStoles404(f);
}

function pilgrimChains404(f,torso){
  const {V,PI,tau,cos,sin,hue:c,grid,seg,part,path,profile,sweep,ellipsoid,
    smooth,au,nacre,florets,chain,jewel,h,nr,far}=f;
  // The pectoral follows the slope of the collarbone. A second, longer
  // chain falls clear of the chest to the stem of the offered lotus.
  part(14);
  const rim=(u,t)=>{
    const a=tau*u;
    const y=.623-.038*t-(.016+.013*t)*cos(a)-.012*cos(2*a);
    return torso(a,y,.009+.003*sin(PI*t));
  };
  grid(seg(89,45,23,13),seg(11,7,4,2),(u,t)=>[rim(u,t),'d89035',au],true);
  if(!far)for(const b of [0,1])sweep(t=>rim(t,b),.0028,c.fine,au,seg(91,51,22),5);
  if(nr){
    for(let i=-7;i<=7;i++){
      const t=i/35,p=rim(t,.58),a=t*tau;
      ellipsoid(p,.0063,.0082,i%3?c.ice:c.ruby,f.gem,11,6);
      sweep(x=>V(.0078*sin(tau*x)*cos(a),.0091*cos(tau*x),-.0078*sin(tau*x)*sin(a)).add(p),.00146,c.sun,au,17,5);
    }
  }
  const heart=V(0,.504,.141);
  for(const s of [-1,1]){
    for(let k=0;k<(nr?3:1);k++){
      const row=path([[s*(.098+.011*k),.602,.069],[s*(.096+.012*k),.567,.105],
        [s*(.063+.019*k),.531-.023*k,.128+.006*k],[s*.039,.513-.047*k,.142+.004*k],[0,.505-.048*k,.146+.009*k]]);
      sweep(row,k===1?.00164:.00246,c.sun,au,seg(41,23,13,6),5);
      if(nr)chain(row,k===0?17:22,t=>k===2?.00367:.00293,c.ivory,nacre,5);
    }
    if(!nr)continue;
    for(let j=0;j<3;j++){
      const row=path([[s*.147,.578,.084],[s*.137,.513,.114],[s*(.136+.011*j),.426,.111],
        [s*(.158+.014*j),.341,.117],[s*(.176+.015*j),.295,.155],[s*.244,.281,.153]]);
      sweep(row,.00117,c.sun,au,seg(52,24),5);
      if(h||j===0)chain(row,55,j===0?.00372:.00294,c.ivory,nacre,7);
    }
  }
  if(nr){
    for(const [p,r,hue] of [[heart,.032,c.ruby],[V(0,.416,.176),.025,c.teal]]){
      florets(p,r,12,c.sun,hue);
      const q=p.clone().add(V(0,-.038,.006));
      jewel(q,.0067,.0127,.007,c.teal);
      ellipsoid(q.clone().add(V(0,-.016,0)),.0037,.0049,c.ivory,nacre);
    }
  }else ellipsoid(heart,.022,.023,c.sun,au,9,5);
}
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
