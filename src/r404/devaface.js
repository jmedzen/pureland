// An independent, continuous head sculpt. The eye rims, brows and mouth
// sample the same surface as the skin, so they travel with the facial planes.
function devaFace404(f){
  const {V,P,PI,tau,cos,sin,g,hue:c,oval,profile,grid,seg,part,mix,path,section,sweep,
    ellipsoid,smooth,clamp,skin,hair,lip,paint,eye,au,nacre,florets,chain,jewel,h,nr,far}=f;
  const {max,abs,sqrt,pow,atan2}=Math;
  const H=.779,R=.135,Z=.012;
  const shape=profile([
    [-1.032,.009,.469,.498],[-1.007,.189,.398,.647],[-.963,.354,.28,.745],[-.878,.508,.12,.831],
    [-.718,.691,-.024,.902],[-.551,.843,-.091,.944],[-.312,.949,-.103,.988],
    [-.115,.962,-.119,1.006],[.099,.94,-.139,1.014],[.32,.953,-.158,.999],[.587,.919,-.152,.929],
    [.774,.812,-.127,.765],[.943,.59,-.096,.534],[1.068,.307,-.078,.247],[1.101,.002,-.073,-.07]
  ]);
  const eyeline=u=>-.064-.052*sin(PI*u)+.045*u*u;
  const smile=u=>-.596+.042*u*u-.006*g(u,.18);
  function planes(x,y){
    const u=abs(x),j=clamp((u-.166)/.554),l=(y-eyeline(j)),d=clamp(u/.323);
    // malar fat pad, eye socket, lower lid, orbital arch, philtrum and chin
    let z=.051*g(u-.505,.316)*g(y+.336,.223)+.028*g(u-.428,.371)*g(y-.14,.105)
       -.076*g(u-.421,.296)*g(y-.012,.136)
       +.08*g(u-.429,.223)*g(l-.037,.073)+.027*g(u-.416,.24)*g(l+.046,.044)
       -.015*g(u-.429,.207)*g(l-.128,.025)
       +.009*g(u-.516,.283)*g(y+.112,.213)-.019*g(u-.811,.124)*g(y-.07,.17);
    // The bridge tapers into the brow. Model both alae, nostril rims and
    // the columella in the skin mesh, with no separate sphere for the tip.
    z+=.129*g(u,.136)*g(y+.156,.322)+.151*g(u,.136)*g(y+.307,.106)
       +.081*g(u-.135,.07)*g(y+.354,.067)-.017*g(u-.204,.041)*g(y+.392,.076)
       +.034*g(u,.048)*g(y+.404,.045)-.029*g(u-.098,.048)*g(y+.395-.106*u,.021)
       -.021*g(u,.043)*g(y+.482,.067)+.015*g(u-.055,.04)*g(y+.49,.049);
    // Soft cheeks at the mouth, smile crease, labiomental groove.
    z+=.058*g(u,.364)*g(y+.567,.145)-.013*g(u-.317,.039)*g(y+.556,.039)
       +.042*g(u,.285)*g(y+.873,.107)-.015*g(u,.208)*g(y+.746,.038)
       +.029*g(u,.258)*g(y-smile(d)-.039,.035)+.023*g(u,.222)*g(y-smile(d)+.037,.04);
    return z;
  }
  const point=(x,y,o=0)=>{
    const [w,m,b]=shape(y),q=sqrt(max(0,1-(x/w)**2));
    return V(x*R,H+y*R,Z+R*(m+q*(b-m)+planes(x,y)*smooth(.03,.44,q)+o));
  };
  function tone(x,y){
    const u=abs(x),l=eyeline(clamp((u-.166)/.554));
    let rgb=mix('edad83','ffd9aa',.34+.46*g(u,.99)*g(y,.87));
    rgb=mix(rgb,'fe6f6b',.394*g(u-.598,.297)*g(y+.306,.191)+.142*g(u,.176)*g(y+.33,.091));
    rgb=mix(rgb,'cd534b',.273*g(u-.441,.289)*g(y-l-.059,.134)+.13*g(u-.659,.196)*g(y-l,.078));
    rgb=mix(rgb,'ab4236',.31*g(y+.409,.029)*g(u-.137,.098)+.18*g(u-.197,.033)*g(y+.36,.083));
    return mix(rgb,'ffe2bf',.18*g(y-l+.039,.046)*g(u-.43,.186));
  }
  part(1);
  // Front-biased angular spacing. Extra loops between the chin and the
  // hairline keep the mouth and eyelids curved under a long lens.
  grid(seg(256,96,36,14),seg(177,72,27,12),(u,t)=>{
    const b=(u-.5)*tau,a=b-.563*sin(b);
    const y=-1.032+2.133*(t-.237*sin(PI*t)),[w,m,z]=shape(y);
    const x=w*sin(a),q=cos(a);
    const p=q>0?point(x,y):V(x*R,H+y*R,Z+R*(m+q*(1.014*w)));
    return [p,tone(x,y),skin];
  },true);
  // A tapered upper lip with a defined Cupid's bow. The two halves form a
  // shallow ridge which is also present in a three-quarter silhouette.
  part(2);
  if(!far){
    for(const s of [1,-1])grid(seg(60,28,12),seg(10,5,2),(u,v)=>{
      const j=(s===1?u:1-u)*2-1,w=max(0,1-j*j),l=smile(j);
      const b=s>0?.059+.022*g(abs(j)-.27,.165):.083-.011*abs(j);
      const y=l+s*(.0025+b*pow(w,.83)*v);
      const p=point(.293*j,y,(.003+.021*(1-v)+.022*sin(PI*v))*w+.003);
      let col=mix('912c29',s>0?'d86356':'ef826e',smooth(0,.36,v));
      col=mix(col,'edac84',smooth(.78,1.04,v)*.767);
      return [p,col,lip];
    });
    sweep(t=>point(.59*(t-.5),smile(t*2-1),.023*(1-(2*t-1)**2)+.004),t=>.00011+.00077*sin(PI*t)**.44,'721c23',eye,seg(38,24,10),5);
  }
  for(const s of [-1,1]){
    if(!far){
      // Nostril follows the fold into the cheek. The inner rim is warm,
      // with a darker core marking the physical opening.
      grid(seg(20,12,5),seg(5,3,2),(u,v)=>{
        const t=s<0?1-u:u,x=.051+.112*t;
        const y=-.396+.106*x+.014*sin(PI*t)+(.024*v-.016)*sin(PI*t)**.57;
        return [point(x*s,y,.007),mix('792921','ad493e',1-sin(PI*v)),lip];
      });
      grid(seg(48,23,9),seg(9,6,2),(u,v)=>{
        const t=s>0?u:1-u,b=sin(PI*t)**.61;
        const y=eyeline(t)+(.024*v-.011)*b;
        return [point(s*(.166+.554*t),y,.007+.009*b),mix('341822','73322e',1-sin(PI*v)),eye];
      });
      // A second soft ridge above the eyelash, tapering towards each corner.
      if(nr){
        sweep(t=>point(s*(.174+.557*t),eyeline(t)+.017+.078*sin(PI*t)**.68,.006),t=>.00011+.00028*sin(PI*t),'da8161',lip,seg(42,21),5);

        grid(seg(53,23),5,(u,v)=>{
          const t=s>0?u:1-u,b=sin(t*PI)**.58;
          const y=eyeline(t)+(.015*v-.008)*b+.025*pow(t,7);
          return [point(s*(.177+.596*t),y,.009+b*(.009+.025*v)),mix('321529','5c2829',v),eye];
        });
      }
      // Elegant brows are strips on the forehead, not an extruded torus.
      grid(seg(47,25,10),seg(7,4,2),(u,v)=>{
        const t=s>0?u:1-u,x=.118+.689*t,w=(.054-.024*t)*sin(PI*t)**.393;
        const y=.193+.097*sin(PI*(t-.039))-.022*t+(v-.5)*w;
        return [point(x*s,y,.007+.006*sin(v*PI)),mix('372131','98523d',.61*pow(2*v-1,2)+.52*pow(1-t,9)),eye];
      });
      if(h)for(let i=0;i<18;i++){
        const p=i/21;
        sweep(u=>{
          const t=p+u*(.076+.039*p),x=.118+.689*t;
          return point(x*s,.193+.097*sin(PI*(t-.039))-.022*t+(u-.5)*(.048-.022*t)*sin(PI*t)**.4,.0137);
        },t=>.00004+.00032*sin(PI*t),i%2?'452036':'69322b',hair,7,4);
      }
    }
    // Helix, antihelix, tragus, stretched earlobes and cut pendants.
    part(3);
    const ear=(x,y,d=0)=>V(s*(.12+.023*x+.007*y),.733+.056*y,-.004+.016*d-.007*x);
    grid(seg(39,20,10,6),seg(16,9,5,3),(u,t)=>{
      const a=tau*u,phi=(t*.999+.0005)*PI,y=-cos(phi);
      const e=sin(phi),x=s*sin(a)*e*(1+.219*y+.21*g(y+.74,.25));
      const d=cos(a)*e*(1-.54*g(x,.62)*g(y-.25,.53));
      return [ear(x,y,d),mix('f7b17b','d1624a',.59*g(y-.24,.52)*g(x,.55)),skin];
    },true);
    if(!nr)continue;
    for(const j of [0,1]){
      const points=j?[[.04,-.48,.768],[.44,.05,.73],[.16,.476,.7],[-.4,.54,.575]]:
        [[-.15,-.762,.71],[.574,-.42,.69],[.972,.21,.52],[.705,.788,.553],[.144,.906,.49],[-.59,.586,.82],[-.51,.18,.91]];
      sweep(path(points.map(p=>ear(...p))),t=>.0015+.0027*sin(PI*t)**.6,'ffc792',skin,seg(32,19),7);
    }
    oval(ear(-.26,-.148,.714),.006,.009,.006,'ffcb90',skin);
    const anchor=ear(.22,-.632,.853);
    florets(anchor,.0127,8,c.ivory,c.ruby);
    for(const off of [0,.006]){
      sweep(t=>anchor.clone().add(V(.014*sin(t*tau),-.019-.024*cos(t*tau),off)),.0014,c.sun,au,22,5);
    }
    const drop=anchor.clone().add(V(0,-.046,.002));
    ellipsoid(drop,.0058,.008,c.pearl,nacre);
    jewel(drop.clone().add(V(0,-.018,0)),.0076,.0127,.009,c.teal);
  }
  if(!far){
    const urna=point(0,.234,.024);
    jewel(urna,.0059,.0076,.006,'df2631');
    if(nr)for(let j=0;j<3;j++)ellipsoid(point(0,.323+j*.032,.019),.0019-j*.00028,.0019-j*.00028,c.sun,au);
  }
  devaHair404(f,{H,R,Z,point,shape});
}

// The scalloped hairline is built from exactly the same rings as the skull.
// Clusters of combed ridges sweep into a pair of plaited looped knots.
function devaHair404(f,{H,R,Z,point,shape,adult=false}){
  const {V,P,PI,tau,sin,cos,g,hue:c,oval,grid,seg,part,mix,path,section,sweep,ellipsoid,
    smooth,clamp,hair,lip,paint,au,nacre,florets,chain,jewel,h,nr,far}=f;
  const {abs,max,sqrt,pow}=Math;
  part(4);
  function fringe(a){
    const t=abs(a);
    if(adult)return .794-.056*g(t,.133)-.457*smooth(.569,1.347,t)
      -.183*g(t-1.173,.107)-1.034*smooth(1.355,2.139,t);
    return .552-.072*g(t,.133)+.041*sin(6*t)*g(t-.53,.34)-.398*smooth(.49,1.32,t)
      -.212*g(t-1.149,.09)-.97*smooth(1.438,2.207,t);
  }
  function comb(a,t,o=0){
    const b=fringe(a),p=a+.122*sin(2*a)*sin(t*PI);
    const y=b+(1.101-b)*sin(t*1.568),[w,m,z]=shape(y);
    const d=cos(p);
    const foot=smooth(0,.095,t),bulge=1.046+.052*foot;
    const ridge=.008*sin(a*44+.42*sin(t*PI))+.004*cos(89*a);
    const thick=(bulge+ridge+o);
    return V(R*sin(p)*w*thick,H+R*(y+t*(.11+ridge+o)),Z+R*(m+d*(d>0?z-m:1.014*w)*thick));
  }
  grid(seg(221,91,36,14),seg(38,16,9,5),(u,t)=>{
    const a=tau*(u-.5);
    return [comb(a,t),mix('171638','24345c',.21+.47*pow(sin(a*22+.211*sin(t*PI)),2)),hair];
  },true);
  if(nr){
    const n=seg(74,34);
    for(let j=0;j<n;j++){
      const a=tau*((j+.5)/n-.5);
      sweep(t=>comb(a,.003+t*.825,.012),t=>.0001+.00223*sin(t*PI)**.762,
        j%3?'1c254c':'2b345d',hair,seg(27,15),5);
    }
  }
  if(adult)return pilgrimCrown404(f,comb);
  for(const s of [-1,1]){
    const bun=V(.086*s,.941,-.038),off=s*.25,spin=(p)=>{
      const a=p.x*cos(off)+p.y*sin(off);
      p.y=p.y*cos(off)-p.x*sin(off);p.x=a;
    };
    oval(bun,.056,.064,.061,'141737',hair,seg(38,22,15,8),seg(24,15,9,5),spin);
    if(nr){
      // Twist separate, tapered strands around each loop. They tuck into
      // the fastening instead of ending at the visible tip of the knot.
      const N=seg(16,11);
      for(let j=0;j<N;j++){
        const a=j*tau/N;
        const coil=(t,d)=>{
          const b=(.015+t*.968)*PI;
          const phi=a+.791*sin(.732*b)+.664*t;
          const p=V((.056+d)*sin(b)*sin(phi),-(.065+d)*cos(b),(.061+d)*sin(b)*cos(phi));
          spin(p);return p.add(bun);
        };
        sweep(t=>coil(t,0),t=>.0011+.0087*sin(PI*t)**.9,j%3?'1c2443':'202c56',hair,seg(32,19),7,3,.074);
        if(h)sweep(t=>coil(t,.009*sin(t*PI)**.92),t=>.00016+.00086*sin(PI*t),'394474',hair,27,4);
      }
      const line=t=>bun.clone().add(P(t*tau,.053,-.024-.011*s*sin(PI*2*t)));
      sweep(line,.0043,c.gold,au,34,7);chain(line,19,.0053,c.pearl,nacre,3);
      const stem=V(.118*s,.928,.016);
      florets(stem,.031,9,'ef7547',c.teal);
      for(let j=0;j<3;j++){
        const line=path([stem,[s*.149,.927,.008],[s*(.153+.003*j),.894,0],
          [s*(.15+.007*j),.811+.021*j,.007-.004*j]]);
        sweep(line,.00084,c.sun,au,22,4);
        chain(line,14-j*2,.00265,c.pearl,nacre,4);
        jewel(line(1),.005,.009,.005,j%2?c.ruby:c.teal);
      }
    }
    const tail=path([[s*.089,.832,-.092],[s*.106,.727,-.08],[s*.096,.639,-.11],
      [s*.125,.51,-.119],[s*.111,.405,-.161],[s*.158,.307,-.112]]);
    sweep(tail,t=>.041*(1-.987*t**1.69),'1e1a40',hair,seg(31,21,10,5),seg(17,10,6,4),7,.08);
    if(nr){
      const lock=path([[s*.102,.835,.053],[s*.117,.811,.042],[s*.123,.77,.031],[s*.118,.734,.04]]);
      sweep(lock,t=>.002+.0085*(1-t),'2a1938',hair,19,7,4,.07);
      for(let j=0;j<4;j++){
        const curve=path([[s*(.096+j*.003),.786,-.059],[s*(.11+j*.003),.674,-.055],
          [s*(.097+j*.003),.625,-.016+j*.019],[s*(.135+j*.006),.591,.064+j*.01],
          [s*(.143+j*.004),.54,.116+j*.007],[s*(.154+j*.005),.484+j*.007,.128+j*.004]]);
        sweep(curve,t=>(.011-j*.0011)*(.022+.977*(1-t*t)),j%2?'171637':'2d2744',hair,32,8,4,.073);
      }
    }
  }
  if(far)return;
  part(5);
  const bezel=t=>comb((2*t-1)*1.47,.046,.051);
  sweep(bezel,.0046,c.gold,au,seg(57,36,19),7);
  if(nr){
    for(const k of [.013,.069]){
      const edge=t=>comb((2*t-1)*1.47,k,.054);
      sweep(edge,.00134,c.fine,au,54,5);
      if(k>.04)chain(edge,47,.00387,c.ivory,nacre,5);
    }
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const a=s*(.365+i*.312),b=comb(a,.058,.128);
      florets(b,.0197-i*.0017,7,i%2?c.teal:c.sun,i%2?c.ruby:c.lake);
    }
    // Central king jewel flanked by two banks of ascending gold leaves.
    const q=comb(0,.062,.134);
    for(let i=-3;i<=3;i++){
      const a=.358*i,L=.061-.004*abs(i),m=V(sin(a),cos(a),-.55);
      grid(7,15,(u,t)=>{
        const w=sin(PI*t)**.71,dx=(u-.5)*.022*w;
        return [q.clone().addScaledVector(m,t*L).add(V(cos(a)*dx,-sin(a)*dx,.012*w*sin(PI*u)-.017*t*t)),mix(c.sun,i%2?c.gold:c.teal,sin(PI*u)**1.7),i%2?au:nacre];
      });
      ellipsoid(q.clone().addScaledVector(m,L).add(V(0,0,-.017)),.004,.004,c.pearl,nacre);
    }
    florets(q,.031,10,c.ivory,c.teal);
    jewel(q.clone().add(V(0,-.006,.016)),.0121,.0168,.011,c.ruby);
    jewel(q.clone().add(V(0,-.024,.014)),.0046,.0085,.005,c.teal);
  }
}
