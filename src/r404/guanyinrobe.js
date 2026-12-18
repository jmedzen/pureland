// The skirt is fitted around the folded legs. Loaded creases begin at a
// tied point, widen on the thigh and turn outwards at the hem. All edging
// follows the displaced surfaces, including the reverse of the short cape.
function guanyinRobe404(f){
  const {V,Q,seg,part,patch,thread,g,smooth,clamp,mix,profile,hue:c,nr,far,PI,tau,sin,cos,satin,au,skin}=f;
  const {max,min,abs,pow,sqrt}=Math;
  const white='fff6df',milk='fffbed',shade='c4a883',cool='b0a9a3',gold='ffc56c';
  const ivory=(t,base=white)=>mix(shade,base,clamp(t));
  // Row format is centre, half span to the right selvedge, then the
  // normal pointing out of the fabric, in front elevation coordinates.
  function drape(rows,opt={}){
    const {m=seg(27,16,8,5),n=seg(42,24,13,7),folds=2.5,rise=5,roll=5,turn=.52,
      phase=0,shadow=.39,col=white,edge=true,trim=false,warp,paint}=opt;
    const shape=profile(rows.map((row,j)=>[j/(rows.length-1),...row]));
    function sample(u,t){
      const [x,y,z,sx,sy,sz,nx,ny,nz,lift=1]=shape(t);
      const s=2*u-1,theta=tau*(u*folds+phase+turn*sin(PI*t)*(.28+s*.107)+.072*sin(t*tau-u*1.34));
      const r=sin(theta),lip=pow(abs(s),7),curl=sin(u*PI);
      const height=(roll*curl+rise*(r+.264*cos(2*theta)+.162*sin(3*theta)+.6*lip))*lift;
      const p=Q(x+s*sx+nx*height,y+s*sy+ny*height,z+s*sz+nz*height);
      if(warp)warp(p,u,t,r,lift);
      // Ease the free edges onto the seat. The wrist itself stays in
      // its drawn position while the silk turns inside the outer corolla.
      if(p.y<115){
        const d=Math.hypot(p.x,p.z-8);
        if(d>349){
          const radius=349+34*Math.tanh((d-349)/34);
          const k=1+(radius/d-1)*smooth(115,56,p.y);
          p.x*=k;p.z=8+(p.z-8)*k;
        }
        if(p.y<13)p.y=13-8.3*Math.tanh((13-p.y)/8.3);
      }
      return [p,r,lip];
    }
    const b=shape(.47),d=shape(.43),e=shape(.51);
    const out=V(b[3],-b[4],b[5]).cross(V(e[0]-d[0],d[1]-e[1],e[2]-d[2]));
    const reverse=out.dot(V(b[6],-b[7],b[8]))<0;
    patch(m,n,(v,t)=>{
      const u=reverse?1-v:v,[p,r,lip]=sample(u,t);
      const light=1-shadow*pow(.5-.5*r,1.82)-.079*lip;
      return [p,paint?paint(u,t,r,light):ivory(light,col),satin,0,u,t];
    });
    if(edge&&!far){
      const edges=Array.isArray(edge)?edge:[0,1];
      for(const j of edges){
        const width=trim?1.24:1.61;
        thread(t=>sample(j,t)[0],width,trim?gold:milk,trim?au:satin,n,seg(6,4,3));
        if(trim&&nr)thread(t=>sample(j?.947:.053,t)[0],.48,'edc473',au,n,4);
      }
    }
    return (u,t)=>sample(u,t)[0];
  }
  part(8);
  const trunk=profile([
    [887,104,80,-69],[911,113,84,-80],[940,128,94,-96],[971,161,114,-124],
    [998,209,135,-145],[1028,249,165,-165],[1073,278,197,-182],
    [1117,285,202,-181],[1151,266,189,-161],[1175,221,151,-138],
    [1186,187,130,-123],[1190,142,95,-89],[1191,.3,.2,-.2]
  ]);
  patch(seg(152,94,39,23),seg(61,37,20,10),(u,t)=>{
    const a=tau*(u-.5),j=1191-304*t,[w,fr,bk]=trunk(j);
    const bend=cos(a),s=sin(a),x=w*s;
    const b=clamp(smooth(1189,1146,j)*smooth(890,933,j));
    const line=sin(17*a+8.4*t+1.61*sin(3*a+4*t))*.54+sin(24*a-7*t)*.33;
    const wave=sin(.084*j-2.67*s*s+1.74*s+.861*sin(7.42*a-.03*j));
    const bottom=b*(4.18*line+(bend<0?3.1:2.87)*wave);
    const z=(fr+bk)*.5+bend*((fr-bk)*.5+bottom);
    return [Q(x+bottom*s,j,z),mix(cool,white,.789+.117*line+.087*wave),satin];
  },true);
  // A row across each knee gives the crown height and the support depth.
  // Surface normals wrap behind the thigh instead of ending at a flat cut.
  function leg(rows,left){
    const lo=rows[0][0],span=rows.at(-1)[0]-lo,shape=profile(rows);
    const sample=(a,t)=>{
      const x=lo+span*t,[top,bottom,z,d]=shape(x),y=(top+bottom)*.5,b=(bottom-top)*.5;
      const w=sin(t*PI)**.66;
      const across=.5+.5*sin(PI*(t-.5));
      const arc=5*a+4.1*sin(3.4*t+1.44)+3.67*t;
      const r=(sin(arc)*.61+.239*cos(arc*2)+.213*sin(11*a-4*t))*w;
      const twist=cos(a)*g(across-(left?.88:.173),.31);
      return [Q(x,y-(b+5.78*r)*sin(a),z+(d+7.64*r)*cos(a)),
        ivory(.922+.119*r-.162*max(-sin(a),0)-.11*twist),satin];
    };
    patch(seg(92,48,25,14),seg(82,44,20,10),(u,t)=>sample(-u*tau,t),true);
    return (x,a,lift=0)=>{
      const p=sample(a,clamp((x-lo)/span))[0];
      p.y+=lift*sin(a);p.z+=lift*cos(a);
      return p;
    };
  }
  const knee=leg([[-322,1087.1,1088,104,.42],[-317,1052,1115,103,31],[-301,1017,1139,102,61],
    [-279,997,1150,98,91],[-248,983,1157,95,122],[-210,963,1162,96,140],
    [-168,946,1163,107,146],[-121,944,1160,117,141],[-78,957,1153,134,133],
    [-46,979,1143,151,114],[-15,999,1134,161,93],[19,1024,1125,167,70],
    [51,1068,1087,166,13],[63,1083,1084,159,.3]],true);
  leg([[-50,1111,1112,133,.36],[-27,1061,1154,151,47],[34,1022,1171,144,92],
    [80,988,1176,119,112],[111,969,1178,101,130],[163,955,1174,81,146],
    [211,959,1167,68,150],[249,979,1154,58,137],[277,1002,1141,56,106],
    [297,1036,1124,56,73],[306,1063,1101,55,34],[309,1080,1082,55,.6]],false);
  // Underfolds bear the load below the rounded outer knees. The support
  // is wider than the hip, but turns back before the ring of white petals.
  const foldBase=profile([
    [0,103,62,13],[.07,222,131,9],[.19,289,164,14],[.34,303,177,24],
    [.61,299,186,44],[.81,271,173,70],[1,236,167,107]
  ]);
  patch(seg(154,86,44,27),seg(31,17,10,7),(u,t)=>{
    const a=u*tau,[r,d,y]=foldBase(t);
    const slip=sin(24*a+1.84*sin(3*a)+t*1.43);
    const gathered=slip+.61*sin(37*a-3*t);
    const margin=sin(PI*t)**.8*(6.64*gathered+3.72*sin(PI*t*3));
    const b=.54+.376*sin(a*2);
    const depth=(d+margin)*(1+.11*cos(a));
    return [V((r+margin)*sin(a),y-4.6+.082*y*slip,depth*cos(a)+24),
      ivory(.64+.156*t+.063*gathered+.04*b),satin];
  },true);
  // Small glimpse of the sole and heel through the space between sashes.
  part(14);
  const foot=profile([[-78,1026,182,.41,.37],[-61,1033,193,15,19],[-39,1041,202,23,26],
    [-14,1062,215,28,33],[1,1088,221,36,36],[12,1105,224,35,33],
    [26,1110,222,29,25],[39,1109,217,18,13],[44,1107,215,.28,.28]]);
  patch(seg(52,30,15,8),seg(47,22,11,6),(u,t)=>{
    const x=122*t-78,[j,z,r,d]=foot(x),a=tau*u;
    const s=sin(a),v=cos(a);
    return [Q(x,j+s*r,z+v*d),mix(c.peach,'f29772',.082+.221*g(x-16,19)*max(0,s)),skin];
  },true);
  part(8);
  // High belt folded over itself, with a lower return on the back.
  for(const k of [0,1]){
    const belt=(a,t)=>{
      const side=sin(a),back=.5-.5*cos(a);
      const j=898+13.7*cos(2*a)+5.6*sin(a)+k*29.4+(k?51:48)*t+13.2*sin(PI*t)
        -31*side*(1-back)+10.72*back;
      const w=.44*sin(PI*(t*3+.21*sin(a)))+.097*cos(t*PI*6);
      const [r,fr,bk]=trunk(j);
      const rise=8+5.79*k+2.83*w+7.84*sin(t*PI)+2.63*sin(4*a+3*t);
      return Q((r+rise)*side,j,(fr+bk)*.5+((fr-bk)*.5+rise+4*back)*cos(a));
    };
    patch(seg(96,56,32,16),seg(21,11,7,4),(u,t)=>{
      const a=-u*tau;
      return [belt(a,t),ivory(.851+.146*sin(PI*(t*3+.21*sin(a)))-.16*t*t),satin];
    },true);
    if(!far)thread(t=>belt(t*tau,1),1.36,milk,satin,seg(106,67,33),4);
  }
  f.part(9);
  // Two weighted folds start at the waist tie, cross the front knee and
  // fan into the soft scallops on the lotus.
  drape([[32,988,151,15,5,0,0,-.4,1],[10,1001,207,23,10,3,0,-.62,.78],
    [-12,1030,251,30,20,10,0,-.31,1],[-38,1085,273,38,21,3,0,0,1],
    [-78,1141,272,51,19,-7,0,.26,1],[-119,1174,272,67,15,-4,0,0,1],
    [-137,1182,302,77,2,5,0,-.5,1]],{folds:3.34,rise:8.61,n:seg(57,31,16,8),m:seg(41,21,11,6),
    warp:(p,u,t,r)=>{p.y+=5.4*r*t**5;p.z+=9.11*cos(t*tau*.5)*t*t;}});
  // A cloth laid on the bent knee shares its elliptical cross
  // sections. The hanging tongue turns only after it clears the thigh.
  const fold=(u,t)=>{
    const x=-136.6-135.6*u-14.4*t+2.76*sin(PI*t+4*u);
    const a=.748-.073*cos(PI*u)-(.767+.141*u)*t-.362*t*t;
    const b=tau*(2.814*u+.171*t+.076*sin(5.67*u+3.7*t));
    const lift=5.84+(6.46+4.28*t)*(.673+.632*cos(b)+.226*cos(2*b));
    const p=knee(x,a,lift);
    p.y-=(16.84+6.12*cos(PI*u*3.7)+5.71*sin(b))*t**3.21;
    p.z+=(6.45+3.66*u)*t**3;
    // Slip the top edge beneath the band, with its lining folded inward.
    p.z-=(18.31+6.71*u**3)*smooth(.276,.12,t);
    return p;
  };
  patch(seg(64,34,17,9),seg(41,22,11,6),(u,t)=>{
    const b=cos(tau*(2.814*u+.171*t+.076*sin(5.67*u+3.7*t)));
    return [fold(u,t),ivory(.82+.17*b-.14*t),satin,0,u,t];
  });
  if(!far){
    thread(t=>fold(t,1),1.47,milk,satin,seg(64,34,17),5);
    for(const u of [0,1])thread(t=>fold(u,t),1.38,milk,satin,seg(41,22,11),4);
  }
  // The broad sash rises over the knee, turns around the outside and
  // drops behind the relaxed hand. Its upper and lower edges never cut
  // through the wrist as it descends onto the cushion.
  const wrap=(u,t)=>{
    const b=tau*(1.89*u+.13*t+.06*sin(t*6.7+u*2.2));
    const x=15-310*t+2.71*sin(u*PI)*t;
    const a=.964-.422*u-.133*sin(PI*t)+(.421-.168*u)*smooth(.62,1,t);
    const w=17.22+4.75*cos(b)+2.41*cos(2*b)+3.61*(1-u);
    const p=knee(x,a,w);
    const mixIn=smooth(.263,0,t);
    p.x+=mixIn*(5.82*u+4.7);p.y+=mixIn*(23.93+6*u);p.z-=mixIn*(12.5+4.3*u);
    p.lerp(Q(23+5.7*u,989+7.6*u,219+4.3*u),smooth(.092,0,t));
    const down=smooth(.712,1,t);
    p.x+=down*(16.11-8.1*u);p.y+=down*(1.6-37.2*u);p.z+=down*(8.3+18.41*u);
    p.y-=down*(1-u)*10.57;
    p.z+=6.53*smooth(.59,.89,t)*u;
    p.lerp(Q(-273-12.3*u,1026+25*u,136+23*u),smooth(.902,1,t));
    return p;
  };
  patch(seg(26,15,8,5),seg(79,42,24,13),(v,t)=>{
    const u=1-v;
    const b=cos(tau*(1.89*u+.13*t+.06*sin(t*6.7+u*2.2)));
    return [wrap(u,t),ivory(.881+.118*b-.104*u),satin,0,u,t];
  });
  if(!far)for(const u of [0,1])thread(t=>wrap(u,t),1.42,milk,satin,seg(79,42,24),5);
  drape([[-258,1041,137,-11,9,16,-.73,-.54,.5],[-277,1047,159,-8,3,18,-.81,-.16,.67],
    [-300,1078,157,-8,-1,27,-.94,0,.33],[-312,1124,151,-7,-1,32,-1,0,.36],
    [-321,1165,156,-11,4,41,-1,0,.56],[-352,1181,156,-22,-4,43,-.75,-.48,.45]],
    {rise:4.73,folds:1.31,n:seg(48,27,13,7),roll:4.37});
  drape([[29,999,171,7,1,3,0,-.45,1],[41,1000,204,20,3,1,0,-.34,1],
    [54,1041,245,19,-7,8,0,0,1],[57,1106,265,17,3,-4,0,0,1],
    [49,1157,266,25,5,-5,0,.23,1],[42,1182,282,37,-4,8,0,-.37,1]],
    {turn:.222,rise:4.75,folds:1.83,trim:true});
  // The garment gathers over the other knee in a waterfall of loose flutes.
  drape([[192,978,82,33,-4,-33,.41,-1,.24],[183,984,134,46,6,-29,.33,-1,.4],
    [160,1016,209,72,-18,-17,.15,-.6,.81],[152,1083,240,79,-19,-12,.08,-.07,1],
    [172,1147,235,103,-16,-52,.12,0,1],[178,1174,233,111,-5,-52,.05,-.13,1],
    [192,1180,249,113,1,-48,0,-.36,1]],{rise:9.47,folds:4.61,turn:.734,roll:6.22,m:seg(59,30,16,9),
      warp:(p,u,t,r)=>{p.y+=7.7*r*t**4;p.z+=17*sin(PI*u);}});
  drape([[250,1004,33,14,-7,27,.35,-.9,.2],[274,1007,88,-9,-5,42,.67,-.67,.46],
    [284,1053,115,-14,-3,47,.86,-.27,.41],[287,1122,116,-12,-5,57,.85,0,.51],
    [294,1162,117,-16,1,61,.84,0,.59],[309,1183,118,-21,0,61,.88,-.14,.5]],
    {folds:2.66,rise:7.22,warp:(p,u,t,r)=>{p.y+=4.47*r*t**3;}});
  drape([[24,997,203,7,2,2,0,-.5,1],[6,1026,243,7,2,3,0,-.39,1],
    [-4,1057,274,9,3,6,0,0,1],[-6,1085,280,10,-2,3,0,0,1],
    [-9,1117,276,15,-4,5,0,0,1],
    [-6,1151,264,25,1,4,0,0,1],[-5,1179,271,32,4,5,0,-.27,1]],
    {rise:4.13,turn:.27,folds:1.9,n:seg(41,28,13,6)});
  // Folds pulled around the tie on the back of the waist.
  const over=(u,t)=>{
    const a=(u-.5)*(1.967+.694*t),turn=cos(a);
    const j=913+12.83*turn+18.67*sin(a)+t*(106+48.3*turn**3-13.2*sin(a))+4.54*sin(19*a)*t**3;
    const [r,fr,bk]=trunk(j);
    const s=sin(PI*t),curl=7.2*sin(13*a-t*2)+2.71*sin(21*a+4*t);
    const rise=3.8+9.54*s+3.1*sin(3*t*PI)+curl*(.16+.84*t);
    return Q((r+rise)*sin(a),j,(fr+bk)*.5-((fr-bk)*.5+rise)*turn);
  };
  patch(seg(94,47,24,13),seg(24,14,8,4),(u,t)=>[over(u,t),ivory(.93+.071*sin(u*11*PI)-.13*t),satin]);
  if(!far)thread(t=>over(t,1),1.29,milk,satin,seg(94,47,24),5);
  f.sleeve={};
  guanyinMantle404({...f,drape,white,milk,ivory});
}

// A shallow cowl over the back, a descending stole from the left shoulder,
// two soft, scalloped sleeves and the long returns hanging off each arm.
function guanyinMantle404(f){
  const {V,Q,seg,part,patch,thread,profile,drape,g,smooth,mix,PI,tau,sin,cos,satin,milk,white,ivory,far,nr}=f;
  const {max,min,abs,pow}=Math;
  part(10);
  const cowl=(u,t)=>{
    const a=(u-.5)*PI,arm=sin(a),centre=cos(a);
    const j=584+24.1*arm*arm+t*(134.1+89.2*centre)+11.2*sin(arm*PI)*t;
    const r=42.43+124.6*smooth(576,668,j)-30.1*smooth(673,798,j)+8.2*arm**4;
    const ripples=4.19*sin(20*t-3.94*arm**2)+1.916*cos(32*t+4*arm);
    const depth=52.1+57.6*smooth(563,657,j)+16.31*sin(t*PI)-.143*max(0,j-689);
    return Q(arm*(r+4.12*sin(5*PI*t)),j-38*arm*arm*centre*t,
      -centre*(depth+ripples)-19.7*arm**2-5.12*arm**4*sin(t*PI));
  };
  patch(seg(78,44,24,12),seg(45,25,13,8),(u,t)=>[cowl(u,t),ivory(.862+.121*sin(20*t-2.14*sin(u*PI))),satin]);
  if(!far)for(const h of [0,.051,.98,1])thread(u=>cowl(u,h),h?1.22:2.43,h?white:milk,satin,seg(77,42,24),5);
  for(const k of [-1,1]){
    // Fold the shoulder from the base of the neck down to a turned
    // scalloped hem. The jewel settings use these same surface coordinates.
    const caps=profile([[0,31,4,24,599,4],[.12,81,18,44,599,7],
      [.25,123,28,62,612,7],[.40,159,44,74,635,10],
      [.51,169,50,77,655,10],[.69,171,54,74,692,6],
      [.83,173,58,69,720,2],[1,174,65,71,756,-4]]);
    const sleeve=(u,t,offset=0)=>{
      const a=(u-.514)*4.22;
      const crest=sin(8.69*a-2.1*t+1.11*k)+.431*cos(16.37*a+1.67*t);
      const [centre,r,depth,row,tilt]=caps(t),s=sin(a),c=cos(a);
      const d=crest*(.172+6.74*t*t)+1.19*sin(13.4*a-3*t)*sin(PI*t);
      const j=row+tilt*c+13.4*sin(2.22*a)*t**3+9.34*crest*t**5+7.62*k*t*t;
      const lean=smooth(.1,.64,t);
      return Q(k*(centre+(r+d+lean*offset)*c),j-offset*(1-lean),
        -6.38+s*(depth+d+(.733+.267*lean)*offset));
    };
    if(k<0)f.sleeve.mount=sleeve;
    patch(seg(77,45,24,12),seg(43,22,11,6),(v,t)=>{
      const u=k>0?v:1-v;
      return [sleeve(u,t),ivory(.84+.108*cos(17.1*u*tau-2.1*t)-.081*t),satin];
    });
    if(!far)for(const v of [0,1]){
      thread(t=>sleeve(v,t),1.23,milk,satin,seg(47,23,13),5);
      if(v)thread(t=>sleeve(t,v),1.36,milk,satin,seg(78,45,25),5);
    }
    // A returned lining behind the scalloped edge.
    patch(seg(73,39,23,14),seg(6,4,3,2),(v,t)=>{
      const u=k<0?v:1-v,p=sleeve(u,1);
      p.x-=k*7.4*t;p.z-=t*13.3*sin((u-.526)*3.92);p.y+=t*(1+17.51*t);
      return [p,mix('edcfaa','b7926c',t),satin];
    });
  }
  // Crossing stole, joined over the shoulder to the back of the belt.
  drape([[-76,922,-58,8,16,9,0,0,-1],[-18,858,-91,20,17,-4,0,0,-1],
    [7,791,-109,35,25,0,0,-.17,-1],[42,727,-127,41,25,8,0,0,-1],
    [69,674,-113,34,17,9,0,-.1,-1],[81,608,-58,26,11,6,.23,-.7,-.71],
    [93,597,-12,31,9,-4,.2,-1,0],[108,604,47,31,11,-7,.31,-.82,.52],
    [110,655,71,31,12,-8,.22,-.42,.84],[102,721,106,28,7,-7,.11,-.1,1],
    [83,783,111,33,12,-6,0,-.07,1],[53,841,95,38,21,2,0,0,1],
    [19,885,101,38,20,3,0,0,1],[-38,917,99,31,21,4,0,0,1],
    [-84,919,79,13,19,7,-.46,0,.81],[-113,910,42,-9,23,5,-1,-.29,.22],
    [-119,909,2,-14,18,8,-1,.01,0],[-103,913,-56,-11,19,-2,-.68,0,-.83],
    [-55,921,-73,-6,15,-2,0,0,-1]],
    {turn:.287,rise:4.54,roll:4.54,folds:2.39,m:seg(41,22,11,6),n:seg(154,82,38,21),
     warp:(p,u,t)=>{
       if(t>.22&&t<.51&&p.x>0){
         const k=smooth(.22,.32,t)*smooth(.51,.4,t);
         p.y-=k*max(0,p.y-601);
       }
     }});
  drape([[-80,619,-67,-24,13,-2,-.24,-.77,-.68],[-85,599,-38,-24,11,-2,-.23,-.98,-.31],[-87,597,4,-25,9,-5,-.17,-1,0],[-95,603,41,-25,8,-8,-.43,-.84,.51],
    [-113,637,68,-21,9,-4,-.49,-.47,.81],[-134,690,67,-18,-5,0,-.62,-.14,.74],
    [-126,768,78,-14,-4,2,-.56,0,.91],[-113,846,67,-11,3,-1,-.46,0,.81],
    [-108,904,24,-10,-4,-5,-1,0,0]],{folds:1.71,turn:-.37,rise:4.18});
  // Two loops bind the narrow shoulder scarf just above the forearm.
  for(const j of [0,1]){
    drape([[70,741+11*j,102,2,7,-1,0,0,1],[78,747+11*j,116,3,6,2,0,0,1],
      [102,750+11*j,126,3,7,1,0,0,1],[134,745+11*j,112,3,7,0,0,0,1]],
      {folds:.75,rise:2.14,n:seg(26,14,8,5),m:seg(11,7,4,3)});
  }
  // Right arm trailing veil, returning from the forearm over the back
  // shoulder and reaching the cushion outside the folded right thigh.
  drape([[-167,793,9,3,25,-9,.21,0,1],[-175,818,59,4,25,-2,0,0,1],
    [-213,828,79,8,25,5,-.12,0,1],[-238,841,53,6,25,13,-.75,0,.81],
    [-246,859,22,2,29,12,-.91,0,.44],[-223,875,-12,11,22,9,-1,0,0],
    [-215,938,-74,25,-4,25,-.88,0,-.41],[-222,1017,-81,31,-6,19,-.89,0,-.47],
    [-230,1085,-104,29,3,13,-.75,0,-.58],[-254,1155,-118,39,2,21,-.74,0,-.51],
    [-270,1181,-145,56,0,26,0,-.82,-.18]],
    {rise:6.26,folds:2.41,n:seg(77,39,22,11)});
  drape([[166,787,153,1,5,7,.84,-.5,.4],[183,819,136,3,7,18,.77,-.1,.61],
    [208,859,106,11,4,27,.75,-.1,.6],[216,897,63,13,1,37,.8,0,.36],
    [210,951,22,33,1,42,.92,0,.41],[243,1028,-10,25,-9,56,1,0,0],
    [245,1096,-38,18,-4,54,1,0,-.32],[256,1151,-77,24,-3,66,1,0,-.33],
    [263,1171,-158,42,0,75,0,-1,.12],[266,1183,-189,56,0,77,0,-.62,0]],
    {rise:7.1,turn:.32,folds:2.68,n:seg(73,39,19,10)});
  // The long veil passes through a short cuff at the crook of the arm.
  const armLoop=(a,t)=>{
    const b=17.16+.983*t+.133*sin(a*2);
    return f.armFrames[1](b,a,1.46+2.06*sin(t*PI)+.711*sin(2*a+t*PI));
  };
  patch(seg(57,32,16,8),seg(11,6,3,2),(u,t)=>[armLoop(u*tau,t),ivory(.794+.204*sin(PI*t)),satin],true);
  if(!far)for(const t of [0,1])thread(u=>armLoop(u*tau,t),1.13,milk,satin,seg(57,32,16),4);
  const fineLoop=(a,t)=>f.armFrames[0](8.47+1.72*t+.173*sin(a*2),a,1.86+3.39*sin(t*PI));
  patch(seg(49,34,17,9),seg(11,6,4,3),(u,t)=>[fineLoop(-u*tau,t),ivory(.86+.121*sin(t*PI)),satin],true);
  // Two returns of one folded length of silk. The binding wraps both
  // stems of the bow, holding the descending panel against the raised knee.
  const bow=(sgn,u,t)=>{
    const a=tau*t,r=19.13*(1.-cos(a))*(.89+.11*sin(PI*u));
    return Q(26+sgn*r+4.5*sin(a),992+22.3*(u-.5)-.41*r+6.1*sin(a),
      222+17.67*sin(a)-.315*r+1.83*sin(10*u+2*a));
  };
  for(const s of [-1,1]){
    patch(seg(14,9,5,3),seg(30,18,9,6),(u,t)=>[bow(s,u,t),ivory(.786+.182*sin(10*u+2*t)),satin]);
    if(!far)for(const u of [0,1])thread(t=>bow(s,u,t),1.13,milk,satin,seg(30,18,9),4);
  }
  const tie=(u,t)=>{
    const a=tau*u,b=13.6+1.74*sin(PI*t)+1.56*cos(4*PI*t);
    return Q(13+23*t-4.7*sin(a),992+b*sin(a)-1.8*t,224+1.196*b*cos(a));
  };
  patch(seg(31,19,11,6),seg(19,11,5,4),(u,t)=>[tie(u,t),ivory(.824+.148*cos(t*PI*4)),satin],true);
  if(!far){
    const strand=f.curve([[23,997,236],[11,1013,254],[1,1031,265],[-6,1052,283]]);
    thread(strand,.93,'d79b4c',f.au,seg(22,15,8),4);
    f.pearls(strand,nr?7:5,3.29,'ffecd2',f.nacre,7);
  }
}
