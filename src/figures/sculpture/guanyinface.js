// The datum of the Song drawing is x=413 at the urna and the chin.
// The front elevation measures the width, the profile measures the depth.
// All these surfaces are evaluated on the same curved face, including lids.
function guanyinVisage404(f){
  const {V,cos,sin,tau,PI,seg,grid,part,profile,clamp,g,smooth,mix,path,sweep,oval,
    skin,eye,lip,au,nacre,hue:c,nr,h,far}=f;
  const {abs,sqrt,max}=Math;
  const S=1/960,P=(x,j,z)=>V(x*S,(1190-j)*S,z*S);
  const form=profile([
    [337,.6,-6,-5,-7],[352,50,-6,46,-46],[375,66,-8,72,-52],
    [405,73,-6,87,-63],[430,75,-3,91,-62],[451,74,-1,91,-62],
    [477,72,1,87,-63],[504,69,4,85.8,-62],[527,64,11,82.3,-54],
    [545,56,17,79.7,-48],[558,45,25,79.5,-31],[570,29,34,75.2,1],
    [576,14,41,65,23],[578,.2,47,48,46]
  ]);
  // Midline rise and half-width in the profile drawing. A rounded tip
  // turns underneath before the narrow column meets the philtrum.
  const bridge=profile([
    [428,0,16],[447,1.62,15],[461,5.47,12.6],[473,5.18,10.83],
    [480,6.51,10.5],[495,11.75,10.6],[505,15.73,11.18],
    [511.52,17.48,11.36],[514.53,16.96,10.97],[517.36,14.53,9.08],
    [518.89,11.26,6.88],[520.68,6.42,4.93],[523.26,3.15,4.29],
    [527.4,.23,4.16],[531,0,4.16]
  ]);
  const arch=t=>463.3-12.45*sin(PI*t)**.793-5.58*t;
  const lash=t=>478.68+.71*sin(PI*t)-3.98*t*t;
  const aperture=t=>(.001+sin(PI*t))**.86*(1.13-.246*t);
  const line=q=>534.78+.942*g(q,.184)-1.212*g(abs(q)-.342,.181)-2.84*q*q;
  // The cheek plane, root and tip of the nose flow into one soft outline.
  function surface(x,j,out=0){
    const u=abs(x),[r,m,z0]=form(j),a=sqrt(max(0,1-(x/r)**2));
    const s=clamp((u-8.4)/51.2),t=clamp((u-16)/38),b=j-arch(s),e=j-lash(t);
    const q=clamp(x/19.9,-1,1),k=j-line(q);
    let relief=5.77*g(u-42,23.7)*g(j-496,20.2)+3.66*g(u-43,29.3)*g(j-520,22.8);
    relief+=g(u-28,30.3)*(3.41*g(b,7.32)-4.68*g(b-10.7,10.13));
    relief+=g(u-35,19.9)*(4.86*g(e+4.8,6.4)+1.13*g(e-5.46,4.1)-1.31*g(e+10.94,2.96));
    if(j>428&&j<531){
      const [rise,width]=bridge(j);
      relief+=rise*g(u,width)+7.46*g(u-11.45,5.51)*g(j-513.24,6.26);
      relief-=1.74*g(u-8.44,5.27)*g(j-516.99,1.89)+1.52*g(u-16.32,2.1)*g(j-511.9,5.12);
    }
    // Soft cupid’s bow. The lower vermilion rolls back towards the chin.
    relief+=3.81*g(u,20.13)*g(j-530.4,14.7)+.88*g(u-4.29,2.72)*g(j-524.7,5.89)-.33*g(u,2.92)*g(j-525,4.27);
    relief+=(1-smooth(11.4,20.55,u))*(3.81*g(k+3.04,3.84)+3.53*g(k-3.83,3.91)-1.23*g(k,1.69));
    relief-=2.17*g(u-19,2.93)*g(j-532,3.62)+1.18*g(u,14.62)*g(j-547.15,4.04);
    relief+=2.57*g(u,21.75)*g(j-557.8,11.32);
    let z=m+(z0-m)*a*(1+(.178+.161*g(j-488,61))*(1-a))+relief*smooth(.016,.392,a);
    // A narrow, downward gaze with a broad upper eyelid. In side view the
    // rounded corneal surface meets the lashes a little below its equator.
    const near=smooth(14,24,u)*smooth(56,46,u)*smooth(17.6,3.1,abs(e));
    const lens=49.88+sqrt(max(37,36.5**2-(u-26.95)**2-(j-476.91)**2));
    z+=(lens+1.92*g(e+7.21,4.76)+.693*g(e-5.25,2.61)-z)*.881*near;
    return P(x,j,z+out);
  }
  const tone=(x,j)=>{
    const u=abs(x),d=j-lash(clamp((u-16)/38));
    let tint=mix(c.peach,'ffebd4',.457+.367*g(u,74)*g(j-430,76));
    tint=mix(tint,'eb7656',.216*g(u-49,19)*g(j-501,16)+.078*g(u,19)*g(j-512,7));
    tint=mix(tint,'a25b47',.16*g(u-34,22)*g(d+9,6.3)+.422*g(u-9,6)*g(j-517,1.53));
    return mix(tint,'af6253',.184*g(u,17)*g(j-546,2.93)+.13*g(u-19,3.17)*g(j-532,3.6));
  };
  part(1);
  grid(seg(298,152,72,32),seg(221,126,64,31),(u,v)=>{
    const theta=tau*(u-.5),a=theta-.629*sin(theta);
    const j=578-241*(v-.142*sin(v*PI)),[r,m,,back]=form(j),x=r*sin(a);
    const p=cos(a)>0?surface(x,j):P(x,j,m+cos(a)*(m-back));
    return [p,tone(x,j),skin];
  },true);
  part(2);
  for(const sign of [-1,1]){
    const x=t=>sign*(16+38*t),limb=(t,v)=>lash(t)+(3.96-v*8.19)*aperture(t);
    const w=seg(74,36,17,9);
    grid(w,seg(16,8,4,3),(u,v)=>{
      const t=sign===1?u:1-u;
      const j=limb(t,v);
      // A small optical dome continues the curvature of the sclera.
      // Its raised centre meets the lids without a sphere at either canthus.
      const d=((abs(x(t))-33.81)/10.42)**2+((j-479.87)/10.94)**2;
      const cornea=.79*max(0,1-d)**2;
      return [surface(x(t),j,.57+aperture(t)*(.68*sin(PI*v)+cornea)),'fff1da',23,0,t,v];
    });
    for(const up of [true,false]){
      const lid=(t,v)=>{
        const h=aperture(t)**.671;
        const y=limb(t,+up)+(up?-10.3:6.84)*v*h;
        const margin=.29+h*(up?1.39:1.04);
        const lift=margin*(1-v)*(1-v)*(1+1.84*v)+(up?.38:.132)*h*sin(PI*v)**2;
        return surface(x(t),y,lift+.046-.23*v**5);
      };
      if(!far)grid(w,seg(9,6,4),(u,v)=>{
        const t=(sign===1)===up?u:1-u;
        return [lid(t,v),mix(up?'cb8668':'e39c83',tone(x(t),limb(t,+up)+(up?-10.3:6.84)*v*aperture(t)**.671),smooth(0,up?.97:.74,v)**.542),skin];
      });
      grid(w,seg(6,4,3,2),(u,v)=>{
        const t=(sign===1)===up?u:1-u,h=aperture(t)**.644,p=lid(t,0);
        p.z+=S*(.33+.141*h);
        p.y+=S*h*(up?1.83*(.77+.46*t):-.507)*(v-.21);
        return [p,up?mix('25151a','65382a',v*v):mix('925242','eaa68b',v),eye];
      });
      if(up&&nr){
        sweep(t=>lid(.091+.812*t,.496+.062*sin(PI*t)).add(V(0,0,.00014)),
          t=>.000024+.000212*sin(PI*t)**.72,'c48e76',skin,seg(60,32),5);
        grid(seg(17,10),3,(u,v)=>{
          const t=sign===1?u:1-u;
          // Blend a single tapered extension into the upper margin.
          const q=.826+.286*t,l=Math.min(.962,q),r=Math.max(0,q-.962);
          const h=aperture(l)**.644,j=limb(l,1);
          const curve=j-.34*r-22*r*r;
          const width=1.78*h*smooth(.822,.928,q)*(1-smooth(.93,1.112,q));
          return [surface(x(q),curve-width*(v-.08)-.18,1.29+1.1*h-2.47*r-1.47*(1-smooth(.825,.925,q))),
            mix('2f1a1e','90563d',t**3),eye];
        });
      }
    }
    grid(seg(61,31,16,8),seg(10,6,4,2),(u,v)=>{
      const t=sign===1?u:1-u,h=(.001+sin(PI*t))**.523,b=sign*(8.4+51.2*t);
      const j=arch(t)-h*(v-.467)*(5.12-3.83*t);
      const ink=mix('2c1d21','5b382a',(2*v-1)**2);
      return [surface(b,j,.496+.851*h*sin(PI*v)),mix(tone(b,j),ink,
        (.29+.704*smooth(0,.121,t)*smooth(1,.917,t))*(.54+.46*sin(v*PI)**.23)),eye];
    });
    if(far)continue;
    grid(seg(31,15,7),seg(7,5,3),(u,v)=>{
      const t=sign===1?u:1-u,h=sin(PI*t)**.607;
      const j=518.51-3.21*t-1.298*sin(PI*t)+(1.03-v*2.12)*h,b=sign*(2.71+11.63*t);
      return [surface(b,j,.363),mix(tone(b,j),'6d352f',.89*h**.412*sin(v*PI)**.421),lip];
    });
  }
  for(const side of [1,-1])grid(seg(72,36,18,9),seg(16,9,5,3),(u,t)=>{
    const q=(side===1?u:1-u)*2-1,h=max(0,1-q*q)**.799;
    const j=line(q)-side*t*h*(side===1?4.051+2.87*g(abs(q)-.342,.28):8.62-.241*g(q,.14));
    const pigment=mix('7a3029',side===1?'bf453a':'eb7260',smooth(.036,.437,t));
    return [surface(q*19.9,j,.31+.642*h*(1-t**3)),mix(pigment,tone(q*19.9,j),smooth(.676,1,t)),lip];
  });
  if(!far)sweep(t=>surface(39.8*(t-.5),line(2*t-1),.397+.786*sin(t*PI)**.568),
    t=>.000113+.000561*sin(PI*t)**.39,'793d36',eye,seg(67,35,15),5);
  const urna=surface(0,451.3,1.24);
  oval(urna,.00481,.00489,.00285,'ffd77b',au,seg(28,14,8,6),seg(17,9,6,4));
  if(nr)sweep(t=>urna.clone().add(V(.00483*sin(t*tau),.00489*cos(t*tau),.00015)),.00041,'b76922',au,41,6);

  // The lower lobe carries a pendant. A recessed concha and rolled outer
  // rim continue behind the temple locks when seen from the opposite side.
  part(3);
  for(const s of [-1,1]){
    const ear=(x,y,d=0)=>P(s*(71.26+13.84*x+6.12*y+1.31*g(y+.73,.238)),515.91-56.83*y,
      -4.26-6.14*y-6.75*x+14.06*d);
    grid(seg(51,31,15,9),seg(41,23,12,7),(u,t)=>{
      const a=u*tau,b=PI*(.0003+.9994*t),y=-cos(b);
      const x=s*sin(a)*sin(b)*(1+.334*y+.588*g(y+.75,.25));
      const w=g(y-.434,.407)*g(x,.618);
      return [ear(x,y,cos(a)*sin(b)*(1-.724*w)),mix(c.peach,'ad5d4b',.65*w),skin];
    },true);
    if(!far){
      const rim=path([[-.636,-.301,.69],[.168,-.057,.742],[.776,.384,.46],[.771,.757,.44],
        [.163,.937,.342],[-.459,.761,.491],[-.552,.391,.779]].map(p=>ear(...p)));
      sweep(rim,t=>(1.45+1.88*sin(PI*t)**.667)*S,'ffdab6',skin,seg(46,22,10),seg(9,5,4));
      sweep(path([[-.17,-.061,.831],[.247,.257,.68],[.229,.612,.665],[-.217,.593,.73]].map(p=>ear(...p))),
        t=>(.49+1.51*sin(t*PI))*S,c.peach,skin,seg(32,17,10),6);
      oval(ear(-.369,.223,.648),.0034,.0085,.0056,'ffcdab',skin);
    }
  }
  guanyinCrown404(f,P,form);
}
