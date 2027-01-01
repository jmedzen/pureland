// Maitreya, blue hall. The four views supplied for this figure share the
// same horizontal datums. Work in their 1020 intervals from diadem to hem,
// with the sagittal plane through the white urna and the centre of the lips.
// A whole skull, not a relief mapped to the front of a sphere.
function maitreyaVisage404(f){
  const {PI,tau,V,cos,sin,part,profile,grid,g,seg,smooth,clamp,mix,oval,path,sweep,
    skin,lip,eye,nacre,hue:c,nr,h,far}=f;
  const {abs,sqrt,max,min,pow}=Math;
  const S=1/1020;
  const P=(x,j,z)=>V(x*S,(1246-j)*S,z*S);
  // Row, temple half-width, depth at temple, brow / cheek, occiput.
  const form=profile([
    [307,.4,-13,-12,-13.4],[321,57,-13,66,-81],[342,75,-12,83,-99],
    [373,85,-8,90,-109],[404,86,-6,92,-111],[430,84,-4,93,-110],
    [449,82,-1,89,-105],[463,81,0,88,-101],[480,81,3,87.6,-99],
    [497,79,6,86.3,-95],[514,75,11,84.3,-88],[531,69,16,81.5,-78],
    [544,62,21,80.2,-61],[555,53,26,80.3,-44],[566,40,31,78.4,-16],
    [574,25,39,73,9],[578,13,45,62,28],[580,.3,48,48.6,47.6]
  ]);
  // Long uninterrupted bridge in the side elevation. Sample its rounded
  // underside separately so the two nostrils recede behind the tip.
  const bridge=profile([
    [408,0,17],[425,1.7,16],[438,5.79,13.7],[452,5.03,10.97],
    [460,6.18,10.19],[474,10.94,10.56],[487,16.65,11.39],
    [496.83,19.72,11.54],[500.64,19.23,11.87],[503.17,17.76,10.55],
    [505,14.35,7.83],[507.02,7.71,5.29],[509.81,3.01,4.7],
    [513.8,.36,4.27],[518,0,4.27]
  ]);
  const brow=u=>443-12.17*sin(PI*clamp((u-10)/63))**.78-2.67*clamp((u-10)/60);
  const seam=q=>521.1+1.03*g(q,.207)-1.03*g(abs(q)-.365,.253)-1.84*q*q;
  const axis=t=>460.68+sin(PI*t)*.52-3.28*t*t;
  const span=t=>max(.001,sin(t*PI))**.872*(1.043-.082*t);
  // Modelling the lid margins and the nose on this same surface keeps
  // the bridge and alae connected in a close lateral view.
  function relief(x,y){
    const u=abs(x),t=clamp((u-18.5)/42.1),d=y-axis(t),a=brow(u);
    let z=6.16*g(u-48,27)*g(y-484,23)+2.74*g(u-54,30)*g(y-509,28);
    z+=3.94*g(u-29,36)*g(y-a,8.5)-4.97*g(u-39,26)*g(y-a-14,13);
    z+=5.2*g(u-38,18.7)*g(d+4.68,6.81)+1.18*g(u-42,24)*g(d-5.4,4.8);
    z-=1.41*g(u-40,21)*g(d+10.4,3.24)+1.14*g(u-59,9)*g(d+1.23,3.84);
    if(y>408&&y<518){
      const [rise,width]=bridge(y);
      z+=rise*g(u,width)+8.41*g(u-12.38,5.91)*g(y-498.81,7.09);
      z-=2.12*g(u-9,5.44)*g(y-502.77,2.07)+1.76*g(u-17.44,2.18)*g(y-497,5.38);
    }
    const q=clamp(x/24,-1,1),s=seam(q),f=1-smooth(13.4,25,u);
    z+=4.23*g(u,22.6)*g(y-515,17.63)+.91*g(u-4.63,3.01)*g(y-512,6.31)
      -.38*g(u,3.68)*g(y-513,5.9);
    z+=f*(3.98*g(y-s+3.31,4.07)+4.01*g(y-s-4.55,4.46)-1.47*g(y-s,1.87));
    z-=2.57*g(u-23.1,3.82)*g(y-519,4.47)+1.26*g(u,16.3)*g(y-536.41,4.77);
    z+=2.46*g(u,23)*g(y-553.7,12.43);
    return z;
  }
  const point=(x,y,extra=0)=>{
    const [r,m,n]=form(y);
    const q=sqrt(max(0,1-(x/r)**2)),u=abs(x),t=clamp((u-18.5)/42.1);
    const lid=y-axis(t),a=q*(1+(.147+.153*g(y-469,65))*(1-q));
    let z=m+a*(n-m)+relief(x,y)*smooth(.017,.39,q);
    // The visible corneal cap has its own curvature. Keep it tangent to
    // the upper fold and blend the lower lid back into the cheek.
    const b=smooth(16,28,u)*smooth(62,49,u)*smooth(17.3,3.9,abs(lid));
    const cap=49+sqrt(max(39,37.6**2-(u-28.9)**2-(y-460.1)**2));
    const eyelid=1.94*g(lid+7.48,5.46)+.792*g(lid-5.68,2.75);
    z+=(cap+eyelid-z)*.867*b;
    return P(x,y,z+extra);
  };
  function tint(x,y){
    const u=abs(x),t=clamp((u-18.5)/42.1),lid=y-axis(t);
    let col=mix(c.peach,'ffe4ce',.57+.274*g(u,91)*g(y-412,133));
    col=mix(col,'d96959',.167*g(u-55,24)*g(y-488,17)+.083*g(u,24)*g(y-498,8));
    col=mix(col,'9c5746',.146*g(u-37,25)*g(lid+10,7)+.42*g(u-9,6)*g(y-503,1.6));
    return mix(col,'9e5c46',.17*g(u,19)*g(y-536,3.2)+.15*g(u-22,4)*g(y-520,3.9));
  }
  part(1);
  grid(seg(296,155,72,29),seg(232,132,67,28),(u,v)=>{
    const b=(u-.5)*tau,a=b-.62*sin(b),k=cos(a);
    const y=580-273*(v-.131*sin(PI*v));
    const [r,m,,back]=form(y),x=sin(a)*r;
    const p=k>0?point(x,y):P(x,y,m+k*(m-back));
    return [p,tint(x,y),skin];
  },true);
  part(2);
  for(const side of [-1,1]){
    const x=t=>side*(18.5+t*42.1);
    const slit=(t,v)=>axis(t)+(4.36-v*9.21)*span(t);
    const n=seg(83,41,18,8);
    grid(n,seg(19,9,5,3),(u,v)=>{
      const t=side>0?u:1-u;
      const y=slit(t,v);
      const d=((abs(x(t))-38.12)/11.63)**2+((y-460.86)/12.21)**2;
      const cornea=.86*max(0,1-d)**2;
      return [point(x(t),y,.59+span(t)*(.73*sin(PI*v)+cornea)),'ffe9d8',23,0,t,v];
    });
    for(const upper of [false,true]){
      const lid=(t,v)=>{
        const w=span(t)**.668,y=slit(t,+upper)+(upper?-10.54:7.28)*w*v;
        const margin=.29+w*(upper?1.52:1.15);
        const lift=margin*(1-v)*(1-v)*(1+1.82*v)+(upper?.43:.144)*w*sin(PI*v)**2;
        return point(x(t),y,lift+.046-.23*v**5);
      };
      if(!far)grid(n,seg(10,6,4),(u,v)=>{
        const t=(side>0)===upper?u:1-u;
        const base=tint(x(t),slit(t,+upper)+(upper?-10.54:7.28)*v*span(t)**.668);
        return [lid(t,v),mix(upper?'ca886f':'df9b84',base,smooth(0,upper?.963:.745,v)**.522),skin];
      });
      grid(n,seg(7,4,3,2),(u,v)=>{
        const t=(side>0)===upper?u:1-u,w=span(t)**.661;
        const p=lid(t,0);p.z+=S*(.284+.137*w);
        p.y+=S*(upper?2.01*(.75+.485*t):-.587)*w*(v-.2);
        return [p,upper?mix('21151c','6a3c32',v**2):mix('915344','e6a68c',v),eye];
      });
      if(upper&&!far){
        // Small, rising ends to the lashes, tapered into the surface.
        grid(seg(15,9,5),3,(v,t)=>{
          const a=side>0?v:1-v;
          const q=.828+.279*a,l=Math.min(.964,q),r=Math.max(0,q-.964);
          const w=span(l)**.661,y=slit(l,1)+1.15*r-29*r*r;
          const width=2.04*w*smooth(.827,.932,q)*(1-smooth(.931,1.107,q));
          return [point(x(q),y-width*(t-.071)-.19,1.26+1.25*w-2.58*r-1.47*(1-smooth(.827,.933,q))),
            mix('2f1b22','8a4d37',a**3),eye];
        });
        if(nr)sweep(t=>lid(.083+t*.825,.493+.079*sin(PI*t)).add(V(0,0,.00011)),
          t=>.000024+.000225*sin(PI*t)**.708,'c48670',skin,seg(62,33),5);
      }
    }
    // Narrow inner arch, denser brow head and a slowly tapering tail.
    grid(seg(66,37,16,8),seg(12,7,4,2),(v,t)=>{
      const q=side>0?v:1-v,u=10+55*q,b=(.008+sin(q*PI))**.588;
      const y=brow(u)-(t-.481)*b*(6.37-4.17*q);
      const ink=mix('231a23','543025',(2*t-1)**2);
      return [point(u*side,y,.575+.93*b*sin(PI*t)),mix(tint(u,y),ink,
        (.29+.71*smooth(0,.109,q)*smooth(1,.91,q))*(.571+.43*sin(PI*t)**.29)),eye];
    });
    if(far)continue;
    grid(seg(30,15,7),seg(8,5,3),(u,v)=>{
      const t=side>0?u:1-u,b=sin(PI*t)**.615;
      const y=505-4.4*t-1.447*sin(t*PI)+(1.12-v*2.54)*b;
      const x=side*(3.18+12*t);
      return [point(x,y,.39),mix(tint(x,y),'59302c',.93*b**.41*sin(PI*v)**.36),lip];
    });
  }
  for(const s of [-1,1])grid(seg(84,41,21,8),seg(18,10,6,3),(u,t)=>{
    const q=(s>0?u:1-u)*2-1,b=(max(0,1-q*q))**.847;
    const height=s>0?5.28+2.91*g(abs(q)-.341,.259):10.11-.23*g(q,.132);
    const y=seam(q)-s*t*height*b,x=23.85*q;
    const hue=mix('763b33',s>0?'bc5b4b':'de806b',smooth(.018,.563,t));
    return [point(x,y,.296+.716*b*(1-t**3)),mix(hue,tint(x,y),smooth(.632,1,t)*.992),lip];
  });
  if(!far)sweep(t=>point(47.7*(t-.5),seam(2*t-1),.367+.917*sin(PI*t)**.584),
    t=>.000108+.000691*sin(PI*t)**.382,'733b34',eye,seg(72,36,13),5);
  const urna=point(0,427,1.38);
  oval(urna,.00546,.00549,.00374,c.pearl,nacre,seg(28,16,8,5),seg(19,10,5,3));
  if(nr)sweep(t=>urna.clone().add(V(.00548*sin(t*tau),.0055*cos(t*tau),.00018)),
    .00048,c.fine,f.au,seg(44,24),6);

  // A broad, rounded lobe and an excavated concha. Both faces continue
  // round the helix so that the back view remains a finished sculpture.
  part(3);
  for(const s of [-1,1]){
    const ear=(x,y,d=0)=>P(s*(86.1+15.3*x+4.88*y+1.91*g(y+.74,.233)),497-61.2*y,
      -8.13-7.68*y-8.18*x+15.7*d);
    grid(seg(56,32,17,10),seg(47,24,12,6),(u,t)=>{
      const a=u*tau,b=PI*(.0003+.9994*t),y=-cos(b);
      const x=s*sin(a)*sin(b)*(1+.299*y+.438*g(y+.791,.257));
      const w=g(y-.42,.396)*g(x,.55);
      return [ear(x,y,cos(a)*sin(b)*(1-.737*w)),mix(c.peach,'ac5b47',.69*w),skin];
    },true);
    if(!far){
      const outer=path([[-.631,-.314,.75],[.216,-.096,.76],[.827,.377,.41],[.784,.772,.43],
        [.139,.934,.324],[-.482,.78,.512],[-.544,.435,.783]].map(q=>ear(...q)));
      sweep(outer,t=>(1.54+2.32*sin(t*PI)**.61)*S,'ffd5af',skin,seg(48,24,12),seg(10,6,4));
      const helix=path([[-.19,-.062,.824],[.21,.232,.68],[.215,.608,.636],[-.18,.603,.729]].map(q=>ear(...q)));
      sweep(helix,t=>(.401+1.73*sin(PI*t)**.54)*S,c.peach,skin,seg(34,18,9),6);
      oval(ear(-.39,.226,.633),.0037,.0091,.006,'ffca9e',skin);
    }
    const p=ear(.036,-.738,.855);
    oval(p,.00743,.00812,.0056,c.pearl,nacre,seg(22,16,10,6),seg(16,10,5,4));
    if(nr)sweep(t=>p.clone().add(V(.00734*sin(tau*t),.00826*cos(tau*t),.0009)),.00082,c.sun,f.au,33,6);
  }
  maitreyaCrown404(f,P,form);
}
