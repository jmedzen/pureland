// Chased gold, white pearls and small bands of cinnabar enamel. The
// necklace follows the actual chest rather than a vertical plane.
function guanyinJewels404(f){
  const {Q,V,metre,sin,cos,PI,tau,g,seg,thread,dot,pearls,curve,stone,patch,front,armFrames,
    part,hue:c,mix,au,nacre,gem,satin,far,nr,h,skin,clamp,smooth}=f;
  const {abs,pow,max,sqrt}=Math;
  const yellow='ffd166',edge='ffe69f',red='cd492f',rose='f38c60',teal='0ea895',sea='097582',blue='2188ac',ivory='fff2ce';
  const wire=(path,w=1.11,col=yellow,n=seg(54,29,14,6))=>thread(path,w,col,au,n,seg(6,4,3));
  part(7);
  // A pearl graduated towards the centre of the collar. Gold rails grip
  // the enamel edge and rise into an alternating crest at the bottom.
  const necklace=(v,j=0,z=0)=>{
    const a=(v-.5)*PI,x=sin(a)*(91+.36*j),y=624+cos(a)*(111+j)+6.4*sin(a);
    return front(x,y,4.68+z+.414*j+.68*cos(6*a));
  };
  patch(seg(102,52,29,13),seg(11,6,3,2),(u,v)=>{
    const p=necklace(1-u,-7.1+v*20.8,1.14*sin(v*PI));
    return [p,mix(red,rose,.14+.679*sin(v*PI)),f.paint];
  });
  for(const j of [-7.1,7.34,13.74])wire(t=>necklace(t,j,.64),j<0?1.13:1.55,edge,seg(106,55,26,14));
  if(!far){
    const gems=seg(34,34,24);
    pearls(t=>necklace(t,0,4.91),gems,t=>3.51+1.423*sin(t*PI),ivory);
    if(nr)for(let i=0;i<gems;i++)dot(necklace((i+.5)/gems,.29,6.83),1.47,yellow,au);
  }
  for(const s of [-1,1]){
    const a=curve([front(39*s,747,17),front(61*s,766,10),front(94*s,778,8),
      front(116*s,775,10),front(132*s,762,5)]);
    wire(a,1.26);
    if(!far)pearls(a,nr?14:9,3.31,ivory,nacre,7);
    if(nr){
      for(let j=0;j<3;j++){
        const x=s*(17.1+j*15.3),y=750.3+j*1.31-3.49*j*j+2.8*s,b=9.1-j*.56;
        const scroll=(t,z=0)=>{
          const a=2.92*PI*t,span=b*(1-.89*t);
          return front(x+s*span*cos(a),y+span*sin(a),12.7+z);
        };
        wire(t=>scroll(t),2.77,'d7782e',seg(46,25));
        wire(t=>scroll(t,2.6),.83,edge,seg(46,25));
        dot(scroll(1,2.22),1.81,red,gem);
      }
    }
  }
  const crest=front(-6.14,767,18);
  f.florets(metre(crest),19.76*f.unit,nr?10:7,'ffe499','f27441',.25);
  stone(crest.clone().add(V(0,.43,4)),10.52,10.6,7.63,'fff2ad');
  const anchor=curve([crest,front(-7,779,14),front(-8,797,9),front(-10,812,11)]);
  wire(anchor,1.13,yellow);
  if(!far){
    pearls(t=>anchor(t*.8),6,2.91,ivory,nacre,3);
    for(const k of [-1,1]){
      const p=front(-9+k*8.1,801,12);
      stone(p,3.99,6.39,3.66,'af2541',true,-.61*k);
    }
    stone(front(-10,811,12),5.51,8.82,4.32,teal);
    for(const k of [-1,1]){
      const drop=curve([front(-9.4+k*1.73,816,11),front(-14.1+k*2.91,829,14),front(-13+k*3.29,845,15),front(-10.3+k*1.28,861,16)]);
      thread(drop,t=>.421+3.36*sin(PI*t)**.767,k<0?sea:blue,satin,seg(31,17,8),seg(8,5,4));
      if(nr)wire(t=>drop(t).add(V(0,0,3.7*sin(PI*t))),t=>.59*sin(PI*t)+.11,edge,26);
    }
  }
  // Rounded bangles over the wrist seam. Their planes tilt with the gesture,
  // and each has a narrow pair of returned metal lips, not a flat band.
  const upper=(a,j,dr=0)=>{
    const x=121.5+.076*(j-677),z=173-.201*(j-677);
    return Q(x+(27.1+dr)*sin(a),j-6.27*sin(a)+2.11*cos(a),z+(26.1+dr)*cos(a));
  };
  function band(at,j,width,col,k){
    patch(seg(68,36,21,10),seg(15,9,5,3),(u,v)=>{
      const b=PI*(.001+.998*v),r=4.67*sin(b);
      return [at(u*tau,j+width*cos(b),r),mix(col,edge,.23*(1-sin(b))),k];
    },true);
    for(const side of [-1,1])wire(t=>at(t*tau,j+side*width,1.43),1.47,yellow,seg(69,38,22,13));
  }
  band(upper,671.74,5.88,'49baca',gem);
  band(upper,685.42,5.9,red,f.paint);
  wire(t=>upper(t*tau,678.67,2.21),1.14,edge);
  if(nr){
    for(let i=0;i<24;i++)dot(upper(tau*i/24,678.67,3.41),.981,c.ivory);
    for(const s of [0,1,2]){
      const top=upper(1.734,690,1.67);
      const strand=curve([top,[148+3*s,703,168],[148+s,723,168],[143+5*s,742+s*6,174+s*2]]);
      thread(strand,t=>.32+.73*sin(t*PI),[sea,red,yellow][s],s===2?au:satin,23,5);
      dot(strand(1),1.31,edge,au,3.47);
    }
    dot(upper(1.734,693,1.67),3.22,teal,gem,4.75);
  }
  const low=(a,j,d=0)=>armFrames[0](j,a,2.96+d);
  for(const j of [18.88,19.21]){
    wire(t=>low(t*tau,j),j<19?2.86:2.08,j<19?yellow:teal,seg(54,30,16,9));
  }
  for(const id of [0,1]){
    const sign=id?1:-1,arm=(a,t,d=0)=>armFrames[id](5.44+t*1.32+.033*sin(4*a),a,2.21+d);
    patch(seg(58,31,18,9),seg(8,5,4,2),(u,v)=>[
      arm(tau*(id?u:-u),v,.98*sin(PI*v)),mix('f2d2a8','fff3d4',.11+.89*sin(PI*v)),nacre],true);
    for(const v of [0,1])wire(t=>arm(t*tau,v,1.12),1.41,yellow,seg(61,32,17,10));
    const point=(x,y,z)=>arm(1.91+x*.024,.5-y/29,z);
    const disc=(radius,d,col,k)=>{
      patch(seg(51,28,14,9),seg(9,5,3,2),(u,v)=>{
        const a=u*tau,r=radius*(1-v*.999);
        return [point(r*cos(a),r*sin(a),d+v*1.16),col,k];
      },true);
    };
    disc(13.8,3.24,edge,au);
    if(nr)for(let j=0;j<12;j++){
      const a=tau*j/12;
      patch(seg(7,4),seg(9,5),(u,t)=>{
        const b=sin(t*PI),theta=a+(u-.5)*.564*(.09+.91*b**.67),r=9.37+t*9.31;
        return [point(r*cos(theta),r*sin(theta),4.46+2.86*b*sin(PI*u)),mix('d7882b',edge,b),au];
      });
    }
    wire(t=>point(10.7*sin(t*tau),10.7*cos(t*tau),6.17),1.32,yellow,seg(39,23,13,9));
    disc(9.58,7.22,sign>0?'ff6546':teal,gem);
    if(!far){
      const a=point(0,-17,3.41);
      for(const k of [-1,1]){
        const p=curve([a,a.clone().add(V(4*sign,-24,4*k)),a.clone().add(V(6*sign,-42,6*k)),
          a.clone().add(V(3*sign,-61+8*k,11*k))]);
        thread(p,t=>1.49-.4*t,whiteTone(k),satin,seg(31,18,9),5);
      }
    }
  }
  function whiteTone(s){return s<0?'f9deb3':'fff2da';}
  // Cloisonné shoulder plaque and the short coloured ribbons beneath it.
  // The enamel tongues, bezels and tassels sit on the same curved
  // shoulder. No rigid plate protrudes through the silk on the return.
  const mount=f.sleeve.mount;
  for(const i of [0,1,2]){
    const tongue=(u,t)=>{
      const w=.061+.928*sin(PI*t)**.694;
      const s=.786-(i-1)*t*.057+.042*w*(u-.5)+.012*sin(1.3*PI*t);
      return mount(s,.515+t*(.33-.051*i),1.91+2.77*sin(PI*u)*w+.42*i);
    };
    patch(seg(9,6,3,2),seg(26,16,8,5),(u,t)=>[tongue(u,t),[yellow,red,'f5e3c7'][i],satin]);
    if(nr)for(const edge of [0,1])wire(t=>tongue(edge,t),.58,'e29c49',seg(26,16));
  }
  const setting=(a,r,j)=>{
    const x=cos(a)*r*(.092-.018*j),y=sin(a)*r*(.085-.019*j);
    return mount(.783+x,.476-.39*x+y,1.01+2.21*j+1.16*(1-r));
  };
  for(const j of [0,1,2]){
    patch(seg(44,27,15,9),seg(7,4,3,2),(u,t)=>[setting(tau*u,.001+.999*t,j),
      [teal,'ffcd5b','fff1cb'][j],nacre],true);
    if(!far)wire(u=>setting(tau*u,1,j),.98,'ffd169',seg(48,25,16));
  }
  const pin=setting(0,0,2);
  dot(pin,8.05,'ffd252',gem,7.62,6.98);
  if(!far){
    const threadline=curve([[87,1108,264],[112,1119,267],[151,1113,269],[174,1100,267],[191,1075,261]]);
    wire(threadline,.848);
    pearls(threadline,nr?18:11,2.96,c.ivory);
    const pendant=threadline(.51);
    const line=curve([pendant,[147,1126,272],[145,1146,266],[149,1168,269]]);
    wire(line,.83,edge);
    dot(line(.22),2.91,teal,gem);
    if(nr)for(let i=-1;i<2;i++)
      thread(t=>line(.31+.69*t).add(V(i*(1.26+1.33*t),0,0)),t=>.31+1.14*sin(t*PI),yellow,satin,23,4);
  }
}
