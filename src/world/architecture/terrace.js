// Four shallow steps wrap the entire plinth. The rotunda and its portico are
// one outline, with no radial treads crossing the approach between columns.
// All heights below are relative to the finished floor, including the well.
function villaTerrace404(k,kind){
  const {V,P,PI,tau,sin,cos,grid,low,mix,batch,site,au,nacre,crystal,jade,silver,
    ice,gold,high,amber,pearl}=k;
  const {hypot,abs,max,asin}=Math;
  const count=4,lift=estates404.rise,rise=lift/count;
  const radius=12.194,width=kind===0?8.683:13.361,depth=kind===0?17.304:8.607;
  const run=[.383,.391,.396][kind],well=[3.28,2.54,0][kind];
  const innerRun=kind===1?.262:.323;
  const [opal,tone,deep,light]=[
    ['b5eef5','167abf','15458e','8ae6ea'],
    ['fce7cc','cc5075','973459','74ebe2'],
    ['8defec','0e95a7','2b51a2','c6bcff']
  ][kind];
  const petalRadius=(a,d)=>11.77+d+.221*cos(8*a)+.028*cos(16*a);
  const corner=d=>(kind===0?.236:.284)+.344*d;
  const sections=[];
  function add(fn,n=1,length=0){sections.push({fn,n,length});}
  function bend(a){
    add((u,d)=>{
      const w=width+d,h=depth+d,c=corner(d),b=a+u*PI/2;
      return P(b,c).add(V((sin(a)+cos(a))*(w-c),0,(cos(a)-sin(a))*(h-c)));
    },low?4:8);
  }
  function edge(i){
    const a=i*PI/2,along=i%2?depth:width,facing=i%2?width:depth;
    add((u,d)=>P(a,facing+d).add(P(a+PI/2,(2*u-1)*(along+d-corner(d)))),1,2*along);
    bend(a);
  }
  if(kind===0){
    edge(0);
    const shoulder=(u,d,s)=>{
      const w=width+d,h=depth+d-corner(d);
      const join=Math.sqrt((radius+d)**2-w*w);
      return V(s*w,0,h+(join-h)*u);
    };
    add((u,d)=>shoulder(u,d,1),1,9);
    add((u,d)=>{
      const a=asin((width+d)/(radius+d));
      return P(a+(tau-2*a)*u,radius+d);
    },low?72:144);
    add((u,d)=>shoulder(1-u,d,-1),1,9);
    bend(-PI/2);
  }else if(kind===1){
    for(let j=0;j<4;j++)edge(j);
  }else{
    add((u,d)=>P(u*tau,petalRadius(u*tau,d)),low?128:256);
  }
  // Run continuous profiles over all the sections. Keep the tread face
  // separate from the riser, with a rolled arris held in a thin gold bezel.
  function band(rows,material,defaultInk){
    for(const {fn,n} of sections)grid(n,rows.length-1,(u,t,i,j)=>{
      const [d,y,col]=rows[j],p=fn(u,d);p.y=y;
      return [p,col||defaultInk,material];
    });
  }
  const inner=well?well+3*innerRun:0;
  for(const {fn,n,length} of sections){
    // Subdivide each straight edge only where it meets the curved pool.
    const m=well&&length?Math.ceil(length*(low?2.3:4.8)):n;
    grid(m,1,(u,t)=>{
      const p=fn(u,-.13);
      return [t?p.setLength(inner):p,opal,26];
    });
  }
  batch('透光琉璃臺面',[site()],193,false,false);
  k.batches.at(-1).receiver=true;
  for(let j=0;j<count;j++){
    const d=run*j,y=-j*rise;
    // Riser, lower bead and a concave blue or red frieze under the nosing.
    band([[d+.008,y-rise,deep],[d+.008,y-.141,tone],[d-.004,y-.13,light],
          [d-.004,y-.073,tone],[d+.009,y-.055,deep],[d+.013,y-.038,light]],crystal);
    band([[d+.006,y-.054,amber],[d+.022,y-.044,gold],[d+.025,y-.033,high],[d+.021,y-.025,gold]],au);
    const shoulder=j?d-run+.006:-.13;
    band([[d+.022,y-.026,light],[d+.018,y-.012,opal],[d+.008,y-.003,ice],[d-.008,y,opal],
          [shoulder,y,mix(opal,tone,.223)]],jade);
  }
  batch('四重琉璃階',[site()],158,true);
  k.batches.at(-1).receiver=true;
  for(let j=0;j<count;j++){
    const d=run*j,y=-j*rise;
    for(const [w,b] of [[.015,.049],[.006,.083]]){
      band([[d-b+w,y+.001,amber],[d-b+w*.732,y+.003,high],[d-b-w,y+.001,gold]],au);
    }
    band([[d+.008,y-.142,amber],[d+.014,y-.133,high],[d+.011,y-.124,gold]],au);
    if(!low)band([[d-.003,y-.0952],[d-.003,y-.0886]],silver,pearl);
  }
  batch('金銀起線',[site()],78,false,false);
  // Stone inlay lies flush in the top landing. Lay the strands by arc
  // length, so their cadence is even over the round shoulders and lobes.
  const guide=[];
  for(const {fn,n,length} of sections){
    const m=n===1?Math.ceil(length/.163):n*2;
    for(let i=0;i<m;i++)guide.push(fn(i/m,-.248));
  }
  const perimeter=[0];
  for(let i=0;i<guide.length;i++)perimeter.push(perimeter[i]+guide[i].distanceTo(guide[(i+1)%guide.length]));
  const length=perimeter.at(-1),repeats=Math.round(length/(kind===2?.819:.931));
  function at(t,b,y){
    const d=t*length;
    let a=0,z=guide.length;
    while(z-a>1){
      const mid=(z+a)>>1;
      if(perimeter[mid]>d)z=mid;else a=mid;
    }
    const A=guide[a],B=guide[z%guide.length],r=perimeter[z]-perimeter[a];
    return A.clone().lerp(B,(d-perimeter[a])/r).add(V((A.z-B.z)*b/r,y,(B.x-A.x)*b/r));
  }
  for(const sign of [-1,1]){
    grid(repeats*(low?6:14),1,(u,t)=>{
      const q=sin(PI*u*repeats),w=(kind===2?q*q:q)*.074*sign+(2*t-1)*.008;
      return [at(u,w,.004),high,au];
    });
  }
  for(let i=0;i<repeats;i++){
    grid(4,2,(u,t)=>{
      const q=1-abs(2*t-1),along=(u-.5)*.377*q;
      const p=at((i+.5+along)/repeats,(t-.5)*.089,.003+.014*q*(1-abs(2*u-1)));
      return [p,i%4===1?gold:i%4===3?deep:tone,i%4===1?au:crystal];
    });
  }
  batch('寶階嵌花',[site()],58,false,false);
  // A shorter flight turns inward at the daylight opening. The low rim and
  // submerged coping stay at the original water datum, below this court.
  if(well){
    for(let j=0;j<count;j++){
      const x=inner-j*innerRun,y=-j*rise;
      const lip=[[x,y,opal],[x-.013,y-.007,ice],[x-.021,y-.027,tone],
        [x-.021,y-.139,deep],[x-.032,y-rise,opal]];
      if(j<count-1)lip.push([x-innerRun,y-rise,opal]);
      k.lathe(V(),lip,jade,96);
      k.lathe(V(),[[x-.021,y-.036],[x-.031,y-.043],[x-.031,y-.053],[x-.021,y-.059]],au,96,gold);
      if(j)k.lathe(V(),[[x+.049,y+.003],[x+.076,y+.003]],au,96,high);
    }
    batch('入池琉璃階',[site()],112,true);
    k.batches.at(-1).receiver=true;
    // Two rows of inlaid petals on the outer and inner ledges, aligned
    // with the openings above. The middle step keeps a clear gold line.
    const petals=kind===0?40:24;
    for(const j of [1,3]){
      const mid=inner-(j-.56)*innerRun,y=-j*rise+.0032;
      for(const sign of [-1,1])grid(petals*(low?8:14),1,(u,t)=>{
        const arc=sin(PI*petals*u)**2,off=sign*.19*innerRun*arc+(t-.5)*.012;
        return [P(tau*u,mid+off,y),sign>0?gold:high,au];
      });
      for(let i=0;i<petals;i++){
        const hue=i%4===0?tone:i%2?light:pearl;
        grid(low?2:6,2,(u,t)=>{
          const q=1-abs(2*t-1),a=tau*(i+.5+.222*(u-.5)*q)/petals;
          return [P(a,mid+(t-.5)*.061,y+.012*q*sin(PI*u)),hue,i%2?nacre:crystal];
        });
      }
    }
    batch('池畔嵌寶蓮紋',[site()],53,false,false);
  }
  // Match the support surfaces rather than the fine decorative strips.
  // Upper stairs and the loggia deck have priority above this platform.
  function inside(u,v,d){
    if(kind===2)return hypot(u,v)<=petalRadius(Math.atan2(u,v),d);
    if(kind===0){
      if(u*u+v*v<=(radius+d)**2)return true;
      if(v<=0)return false;
    }
    const c=corner(d),a=max(0,abs(u)-width-d+c),b=max(0,abs(v)-depth-d+c);
    return a*a+b*b<=c*c;
  }
  const upper=k.floor;
  k.floor=(x,z,h)=>{
    const deck=upper?.(x,z,h);if(deck!=null)return deck;
    if(well){
      const r=hypot(x,z);
      if(r<inner)return -rise*Math.min(count,1+Math.floor((inner-r)/innerRun));
    }
    for(let i=0;i<count;i++)if(inside(x,z,run*i+.009))return -i*rise;
    return null;
  };
  k.terrace={count,rise,run,well,inner,innerRun,inside};
}
