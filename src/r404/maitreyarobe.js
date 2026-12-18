// White silk drawn from the right flank across the chest, over the left
// shoulder and down the back. Lengthwise folds belong to the cloth, so
// the same creases turn the corner in all four elevations.
function maitreyaRobe404(f){
  const {V,PI,tau,sin,cos,far,h,seg,part,g,clamp,smooth,patch,profile,path,cord,satin,mix}=f;
  const {max}=Math;
  part(8);
  const cloud=(light)=>mix('a0acbb','fff9ed',clamp(light));
  const fold=(x,r)=>.38*g(x-r*1.53,r*1.62)-g(x,r)+.24*g(x+1.74*r,r*1.4);
  const gather=(a,b,w)=>fold(2*sin((a-b)*.5),w);
  // The undergarment cradles the weight of the seated figure. Its low
  // elliptical base is flattened on the lotus, not suspended on two knees.
  const seat=profile([
    [0,2,24,28,1.7],[.043,109,-74,167,3.1],[.096,163,-113,202,7.3],
    [.154,194,-131,217,17.3],[.253,216,-142,216,37],[.443,224,-146,210,87],
    [.625,206,-146,189,139],[.796,181,-140,162,181],[.909,164,-137,129,202],
    [.966,160,-135,120,209],[1,136,-117,93,206]
  ]);
  patch(seg(96,50,28,16),seg(32,17,11,7),(u,t)=>{
    const a=u*tau,[w,l,r,y]=seat(t),back=(1-cos(a))*.5;
    const rise=smooth(.421,.949,t);
    const crease=5*fold(t-(.793+.111*sin(a)**2),.031)+3.1*fold(t-.931,.026);
    const fall=2.54*g(t-.6,.283)*cos(11*a+1.4*sin(9*t))-.8*cos(16*a);
    const seatFold=5.3*fold(t-.456-.196*(a-PI)**2,.076)+3.6*fold(t-.563-.163*(a-PI)**2,.066);
    const q=fall+crease+(1.2-4.32*g(a-PI,.148))*back+seatFold*back**2;
    const p=V((w+q)*sin(a),max(0,y+rise*back*35-3*g(t-.141,.115)*cos(8*a)),(l+r)*.5+cos(a)*((r-l)*.5+q));
    p.y-=28*smooth(59,123,p.z)*g(t-.841,.123);
    return [p,cloud(.653+.12*sin(PI*t)+.026*q),satin];
  },true);

  // The folded lower cloth sits over the girdle at the back. At the
  // front its upper edge turns down under the blue setting.
  patch(seg(92,44,22,15),seg(20,11,7,4),(u,t)=>{
    const a=tau*u,side=smooth(.842,.16,cos(a));
    const down=13*cos(2*a)*side;
    const back=smooth(.21,-.72,cos(a));
    const overlap=side*27*smooth(0,.89,sin(a))+(39+10*sin(a))*back;
    const y=147+68*t+side*(56*t-down)+overlap*t*t;
    const b=sin(PI*t),roll=4.1*fold(t-.711+.157*cos(2*a),.072);
    const r=roll+2.36*sin(t*11+.644*cos(a*7))+4.92*g(t-.896,.044);
    const w=183-28*t+6*b-24*(1-smooth(.01,.46,t))-(t>.93?108*(t-.93):0),d=132-8*t-28*(1-smooth(0,.42,t));
    const p=V((w+r)*sin(a),y,cos(a)*(d+r+8.4*b+3.1*side)-15);
    if(cos(a)>0)p.z-=smooth(.86,.995,t)*14;
    return [p,cloud(.624+.123*b+r*.037),satin];
  },true);
  // A pair of bent, clothed legs. The broad outside folds converge on
  // the higher ankle. On the other side the shin passes underneath.
  const thigh=profile([
    [0,89,149,-82,40,-18,47],[.105,161,144,-56,63,-22,65],
    [.229,209,122,6,81,-20,83],[.326,236,112,63,85,-7,88],
    [.416,243,109,121,81,9,86],[.51,227,106,162,71,38,83],
    [.607,197,104,183,46,64,77],[.713,151,105,194,18,69,71],
    [.809,98,109,194,6,68,63],[.89,55,116,191,0,65,59],
    [.966,14,122,188,-8,53,54],[1,-6,126,186,-12,49,52]
  ]);
  for(const sign of [-1,1]){
    const front=sign<0;
    patch(seg(76,34,18,10),seg(67,31,16,11),(u,t)=>{
      const a=sign*tau*u,[x,y,z,w,l,r]=thigh(t);
      const crossing=smooth(.563,1,t),crease=.41-1.136*sin(PI*smooth(.153,.968,t))+.692*crossing;
      const first=gather(a,crease,.206),second=gather(a,crease+.654+.128*sin(t*7),.176);
      const knee=(first*5.78+second*3.6+gather(a,crease-.613,.198)*4.9)*g(t-.625,.26);
      const leg=4.1*gather(a,1.73-.493*cos(6*t),.147)*g(t-.517,.163);
      const pleat=(4.41*cos(a*6-t*4.2)+1.93*cos(a*9+7*t))*g(t-.866,.17);
      const q=knee+leg+pleat;
      const under=front?0:smooth(.782,1,t);
      const X=x+(w+q)*cos(a)-18*under,Z=z+(l+q)*cos(a)-(front?0:59*crossing)+14*under;
      const pad=(front?11:13)+11.4*g(X-204,33)*smooth(front?132:152,front?162:190,Z);
      const seatTop=(front?20.4:16.7)*g(X-161,47)*g(Z-(front?116:140),47);
      const Y=y+(r+q)*sin(a)-(front?0:24*crossing)+3.7*under+
        (seatTop-pad*g(X-161,79)*smooth(79,156,Z))*max(sin(a),0);
      return [V(sign*X,max(4.2,Y),Z),cloud(.752+.107*sin(a)+.033*q-.136*crossing),satin];
    },true);
  }

  // Interpolate three hand-drawn meridians per panel. The warp direction
  // and the normal rotate together when a sheet changes direction.
  function panel(rows,m,n,creases,strength,options={}){
    const guides=Array.from({length:rows[0].length/3},(_,i)=>path(rows.map(r=>r.slice(3*i,3*i+3))));
    const section=t=>{
      if(guides.length!==3)return path(guides.map(p=>p(t)));
      const [a,b,c]=guides.map(p=>p(t)),q=b.addScaledVector(a,-.5).addScaledVector(c,-.5).multiplyScalar(4);
      return u=>a.clone().lerp(c,u).addScaledVector(q,u*(1-u));
    };
    let last=-1,line,above,below;
    const evaluate=(u,t)=>{
      if(last!==t){last=t;line=section(t);above=section(t+.00013);below=section(t-.00013);}
      const p=line(u),T=above(u).sub(below(u)),U=line(u+.0001).sub(line(u-.0001));
      const N=U.clone().cross(T).normalize();if(options.reverse)N.negate();
      const v=creases*u+.113*sin(t*9+u*2.3)+.118*sin(15*t)*sin(u*PI);
      const angle=tau*v,hump=.51*cos(angle)-.194*cos(2*angle+.621)+.11*sin(.413*angle+13*t);
      const shade=options.level?.(u,t,p)??1;
      const d=strength*shade*(hump+.232*cos(PI*3*u+7*t));
      p.addScaledVector(N,d);options.fit?.(p,N,u,t,angle);
      return {p,N,U:U.normalize(),col:cloud(.775+hump*.282+.064*sin(PI*u)+.066*cos(4*t)-.102*(1-shade))};
    };
    patch(m,n,(u,t)=>{
      const {p,col}=evaluate(options.reverse?1-u:u,t);return [p,col,satin];
    });
    if(options.cuff){
      // Fold the ankle panel under the lower shin. The visible return
      // thickens at the contact and disappears under the upper fold.
      patch(seg(12,7,4,3),n,(u,t)=>{
        const {p,N}=evaluate(1,t),angle=PI*.5*u;
        p.addScaledVector(N,-3.54);
        const depth=53.2*g(t-.374,.304);
        p.z-=depth*sin(angle);p.x+=8.5*sin(PI*u)-10*u*u;
        p.y-=5.8*sin(PI*t)*u;
        return [p,cloud(.604-.18*u+.163*cos(PI*u)),satin];
      });
    }
    if(options.hem){
      patch(m,seg(5,4,3,2),(u,v)=>{
        const {p}=evaluate(u,0),a=PI*.46*v;
        p.z-=54*(1-cos(a));p.y=Math.max(.18,p.y*(1-.65*sin(a))+11*v**3);
        return [p,cloud(.682-.25*v),satin];
      });
    }
    if(far)return;
    // Turn the selvedges under. Even against the sky at a grazing angle
    // the edges have a small radius and a shaded underside.
    for(const u of options.bind??[0,1]){
      const s=u?1:-1;
      patch(seg(5,3,2),n,(k,t)=>{
        const {p,N,U}=evaluate(u,t),b=PI*(s<0?1-k:k);
        p.addScaledVector(N,-1.77*(1-cos(b))).addScaledVector(U,s*1.77*sin(b));
        return [p,cloud(.879-.269*(1-cos(b))),satin];
      });
      if(h)cord(t=>evaluate(u,t).p,.69,'fff6df',satin,n,4);
    }
  }
  // The silk falls over the crossed ankle and turns out in a series of
  // shallow scallops at the lotus. The rear hem shows under the other knee.
  for(const front of [true,false]){
    const p=front?[
      [-212,12,182,-91,9,244,19,15,252],
      [-201,29,214,-76,31,265,24,38,257],
      [-194,54,234,-68,59,269,31,72,250],
      [-170,87,251,-58,94,273,35,109,245],
      [-137,119,249,-46,129,262,30,146,231],
      [-92,152,229,-32,166,234,35,173,215],
      [-68,165,187,-19,178,192,39,178,176],
      [-57,156,147,-9,152,146,41,157,143]
    ]:[
      [0,10,243,101,10,241,226,16,165],
      [0,24,245,96,27,244,211,24,195],
      [0,62,241,87,48,221,213,54,174],
      [0,91,201,79,76,205,196,83,159]
    ];
    panel(p,seg(61,34,19,12),seg(28,15,10,6),front?3.49:3.44,8.42,{
      level:(u,t)=>1-.64*t,bind:front?[1]:[],cuff:front,hem:true,
      fit:(p,N,u,t,a)=>{
        const d=(1-smooth(.04,.543,t));
        p.y=max(.3,p.y+d*(6.2*sin(a+.45)+1.54*cos(2.2*a)));
        p.x+=d*5.28*sin(a);p.z-=d*8.62;
        const tuck=d*smooth(.852,1,front?1-u:u);
        p.x*=1-.1*tuck;p.y+=19*tuck;p.z-=17*tuck;
        if(!front)p.z-=12*g(u-.14,.29);
        if(front)p.x-=6*smooth(.86,.99,u)*g(t-.348,.17);
      }
    });
  }
  maitreyaMantle404(f,panel);
}

function maitreyaMantle404(f,panel){
  const {V,seg,sin,cos,shape,anatomy,g,smooth}=f;
  const {atan2}=Math;
  // The waist wrap crosses the back, passes below the bare right arm
  // and climbs diagonally to the left shoulder. Its free end hangs outside
  // the starting edge, with room for the ribbons of the crown behind it.
  const wrap=[
    [93,609,-64,113,491,-87,110,304,-64],
    [78,591,-111,99,463,-121,110,306,-107],
    [43,523,-141,64,408,-148,82,301,-132],
    [0,459,-149,17,377,-157,32,281,-149],
    [-51,403,-141,-39,338,-151,-29,265,-150],
    [-97,370,-114,-102,321,-121,-92,257,-124],
    [-126,359,-77,-137,311,-81,-143,246,-72],
    [-137,347,-36,-147,302,-27,-155,244,-24],
    [-135,329,14,-147,285,22,-150,244,28],
    [-109,326,59,-117,284,66,-120,246,73],
    [-67,339,88,-74,298,97,-76,253,99],
    [-19,372,102,-20,325,111,-18,278,115],
    [24,422,101,31,364,115,36,313,114],
    [53,480,109,70,417,106,78,352,95],
    [75,553,89,104,476,100,117,404,79],
    [83,603,57,124,540,84,149,481,67],
    [74,633,-1,117,612,43,156,579,46],
    [72,650,-42,110,642,-37,147,634,-33],
    [84,634,-98,119,625,-104,152,608,-91],
    [88,578,-139,127,573,-146,163,554,-118],
    [90,498,-153,129,479,-150,161,464,-127],
    [86,405,-153,124,380,-155,157,351,-124],
    [79,319,-157,123,295,-154,159,270,-133],
    [75,302,-157,120,238,-152,161,219,-131],
    [101,281,-159,120,196,-152,169,192,-122],
    [128,264,-151,134,162,-152,160,151,-124],
    [134,229,-151,126,139,-155,146,109,-134]
  ];
  function fit(p,N,u,t){
    if(t<.67){
      const Y=p.y-8.3*g(p.y-614,24),[w,d,z]=shape(Y),angle=atan2(p.x/w,(p.z-z)/d);
      const skin=anatomy(angle,Y),out=V(sin(angle)/w,0,cos(angle)/d).normalize();
      const step=skin.sub(p).dot(out)+4.37;
      if(step>0)p.addScaledVector(out,step*smooth(656,623,p.y)*smooth(0,.041,t));
      if(p.y>580)p.y+=6.4*g(t-.616,.047);
    }
    if(t>.793)p.z+=sin(38*t+2.4*u)*4*smooth(.793,.93,t);
  }
  panel(wrap,seg(44,26,16,9),seg(142,81,45,29),3.24,8.41,{fit,level:(u,t)=>1-.62*g(t-.658,.056)});
  // The left arm carries the outer cloth, leaving the forearm and both
  // wrists free. The two panels overlap behind the elbow.
  const sleeve=[
    [88,629,-70,110,633,-68,125,626,-68,133,617,-77,135,599,-95],
    [97,624,19,125,629,12,159,624,-14,177,616,-54,176,601,-99],
    [106,580,79,139,595,56,180,596,24,211,586,-24,207,572,-91],
    [106,525,99,140,551,89,191,559,65,228,548,29,241,537,-62],
    [89,459,119,146,474,105,206,491,81,244,492,43,258,491,-51],
    [75,405,97,145,417,73,206,436,78,247,455,58,262,439,-46],
    [61,337,96,127,358,62,192,376,68,249,404,81,264,396,-31],
    [70,296,111,105,308,116,167,304,89,245,335,94,267,334,-6],
    [54,242,126,106,258,135,163,253,114,231,263,87,257,292,24],
    [40,214,137,107,210,140,161,219,122,224,224,102,250,226,59],
    [29,179,124,105,182,136,139,184,124,229,193,95,268,180,63]
  ];
  panel(sleeve,seg(43,23,13,8),seg(57,33,21,12),3.71,9.22,{
    reverse:true,level:(u,t)=>1-.53*g(t-.119,.17),
    fit:(p,N,u,t)=>{
      p.x+=(8.58*g(t-.253,.112)+6.85*g(t-.692,.104))*smooth(.534,.78,u);
    }
  });
  // A return behind the forearm closes the inside of the hanging
  // sleeve. It is visible through the gap between the hands and the waist.
  panel([
    [75,372,72,128,406,36,191,356,43],
    [79,346,84,106,340,88,181,318,52],
    [86,284,75,105,280,111,164,290,64],
    [91,242,80,107,251,85,169,260,61]
  ],seg(24,13,7,4),seg(19,11,7,4),1.8,4.5,{bind:[],reverse:true});
  const lap=[
    [118,393,57,185,409,61,239,387,38],
    [130,408,99,189,404,117,257,387,67],
    [140,395,139,191,392,134,262,369,78],
    [145,361,153,201,361,142,265,337,93],
    [149,311,146,207,315,139,262,303,82],
    [155,271,144,216,271,131,259,266,71],
    [174,238,142,222,239,121,268,226,78],
    [198,213,154,239,208,121,284,185,89],
    [210,178,145,249,174,111,270,159,79]
  ];
  panel(lap,seg(29,17,11,6),seg(37,21,12,8),2.38,10.21,{reverse:true,level:(u,t)=>.31+.69*smooth(.062,.386,t)});
}
