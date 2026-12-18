// The two standing figures keep different silhouettes. The warm chignon is a
// pair of leaves. The blue one rolls over itself, tied with a pearl diadem.
function padmaCrown404(f){
  const {U,P,C,wire,curve,orb,stone,pearls,blue}=f.padma;
  const {V,PI,tau,sin,cos,seg,profile,g,part,grid,au,nacre,mix,hair,satin,h,nr,far,smooth}=f;
  const {abs}=Math;
  const ink=blue?'112148':'801a27',glint=blue?'368cb6':'ef634f';
  const lilac=blue?'dbc2e5':'f79b85';
  part(4);
  function tress(points,width,depth,steps,ridges,ref=V(1),twist=0){
    const core=curve(points),sec=f.section(core,ref);
    let slice;
    grid(seg(ridges*5,Math.max(8,ridges*2),8,5),steps,(u,t,i)=>{
      if(!i)slice=sec(t);
      const a=tau*u+twist*t;
      const q=sin(tau*ridges*u+.478*sin(t*PI*2)+.612*t);
      const rib=.962+.019*q+.025*cos(3*a);
      const col=mix(ink,glint,(.457+.197*q+.103*sin(5*a+.299))*(.67+.33*sin(t*PI)));
      return [slice(sin(a)*width(t)*rib*U,cos(a)*depth(t)*rib*U),col,hair];
    },true);
  }
  const edge=profile([[0,0,314.6,89.44],[.297,20.33,310,86.98],[.51,30,309,81.29],
    [.809,39.55,315.01,73],[1.077,48.63,328.56,55.99],[1.28,51.83,341.3,43.35],
    [1.485,52.81,355.13,27.72],[1.641,52.54,361,18.13],[1.87,51.2,347.16,5.27],
    [2.18,46.11,353.3,-10.61],[2.35,43.28,382.21,-15.57],[2.7,25,405.83,-34.1],[PI,0,414.05,-39]]);
  // Sweep the parting from the hairline around the temples. A continuous
  // cap under the combed locks prevents exposed patches behind the ears.
  grid(seg(208,112,54,24),seg(57,30,15,8),(u,v)=>{
    const a=tau*(u-.5),b=abs(a),[x,j,z]=edge(b),s=a<0?-1:1;
    const t=.5-.5*cos(v*PI),m=sin(v*PI),c=cos(a);
    const x1=39.61*sin(a),z1=9.7+47.66*c;
    const l=b+.27*sin(a*1.6)*s*sin(PI*t)-.27*t*sin(b)-.505*sin(b)*sin(PI*t);
    const hairline=sin(l*42-2.8*t*c),bundle=cos(l*12-2*t);
    const bump=.51*hairline+2.78*bundle+.55*cos(4*l-.5)+1.72;
    const swell=m*(bump+15+6*smooth(1.21,2.8,b));
    const p=P(x*s*(1-t)+x1*t+swell*sin(a),j*(1-t)+(263.31+6*c)*t-
      (7.2+7*g(b,.56))*m-1.32*m*bundle,z*(1-t)+z1*t+swell*c+6*m*g(b,.78)-16.74*m*smooth(1.71,.36,b));
    const value=(.461+.132*bundle+.168*hairline+.087*cos(3*l))*smooth(-.434,.645,v);
    return [p,mix(ink,glint,value),hair,0,l/tau,v];
  },true);
  orb(P(0,267,9.2),42.9,22.6,48.1,ink,hair);
  if(blue){
    // A broad, folded middle loop with two smaller lateral returns.
    for(const s of [-1,0,1]){
      const w=s?19:27,x=s*28.51;
      tress([[s*10,277,18],[x*.87,243,44],[x,217+14*abs(s),36],
        [x,206+17*abs(s),5],[x*.93,217+13*abs(s),-30],[x*.79,240+7*abs(s),-38],
        [x*.67,251,-22],[x*.59,243,-4],[x*.43,239,9]],
        t=>w*(.84+.271*sin(t*PI)),t=>16.8+1.05*cos(5*t),seg(54,27,14,8),s?8:12,V(1),-.27*s);
    }
  }else{
    for(const s of [-1,1]){
      grid(seg(80,40,18,10),seg(44,24,12,6),(u,v)=>{
        const a=u*tau+s*(1-v)*.696,b=PI*(.0002+.9996*v);
        const shape=sin(b)**.847*(.81+.42*v);
        const ribs=cos(u*tau*15+.47*sin(b)+.52*s),r=shape*(.98+.018*ribs+.043*sin(a*4));
        const x=s*(7.6+20.6*sin(v*1.96)),z=9-11*v;
        return [P(x+r*35.84*sin(a),227.02+46.91*cos(b),z+53.71*r*cos(a)),
          mix(ink,glint,(.5+.176*ribs+.09*sin(4*a))*(.53+.456*sin(b))),hair];
      },true);
    }
  }
  for(const s of [-1,1]){
    // Sideburns turn *in front of* the pinna, leaving its concha visible.
    tress([[s*41,317,55],[s*50,340,39],[s*53.34,366.12,19.58],[s*54.7,385,13],
      [s*55,393,7],[s*55,390,-1],[s*52.6,368,-13.4],[s*46,328,-11]],
      t=>4.67+3.82*cos(t*PI)**2,t=>5.63+4.31*cos(t*PI)**2,seg(40,22,12,7),6);
    const knot=blue?[]:[[s*70,463,53],[s*76,470,68]];
    const tail=[[s*34,335,-19],[s*44,375,-24],[s*51,402,-23],[s*59,426,-18],[s*67,448,10],...knot,[s*81,485,79],
      [s*76,516,93],[s*86,541,96],[s*82,blue?571:555,101]];
    tress(tail,t=>(1-smooth(.55,1,t))*11.5+1.09,t=>12.25*(1-t*t)+1.32,seg(45,24,13,8),7);
    if(!blue){
      tress([[s*74,468,70],[s*97,482,75],[s*109,506,68],[s*119,529,68],[s*125,548,58]],
        t=>6*(1-t*t)+.7,t=>6.5*(1-t*t)+.6,seg(24,14,7,4),5);
      tress([[s*74,467,64],[s*84,462,46],[s*99,480,36],[s*117,489,37],[s*142,517,34]],
        t=>7.5*(1-t*t)+.62,t=>8*(1-t*t)+.6,seg(24,14,7,4),5);
      const tie=t=>P(s*(72.51+7.54*sin(t*tau)-4.91*cos(t*tau)),466.3-9.32*sin(t*tau)-3.01*cos(t*tau),61.8+9.55*cos(t*tau));
      wire(tie,2.31,C.wine,satin,seg(22,14,8,4));
    }
    // Ribbon tied behind the diadem. Smoothly varying normals on its
    // folded surface and a restrained edge highlight distinguish it from hair.
    const knotline=curve([[0,287,-60],[s*17,286,-69],[s*37,298,-71],[s*29,311,-76],[s*3.6,290,-68]]);
    const fall=curve([[s*5,287,-69],[s*18,326,-76],[s*25,396,-78],[s*39,453,-102],
      [s*(blue?63:42),blue?530:484,-114],[s*(blue?63:57),blue?567:525,-118]]);
    for(const [fn,w,k] of [[knotline,8.54,true],[fall,blue?10.71:7.9,false]]){
      const cross=f.section(fn,k?V(0,1):V(1));
      grid(seg(14,8,4,3),seg(34,18,10,6),(u,v)=>{
        const x=2*u-1,b=w*(k?.66+.324*sin(PI*v):.683+.32*v),r=(k?.484:1.15)*sin(v*PI*2);
        return [cross(v)(b*x*cos(r)*U,(1.87*cos(PI*x)+b*x*sin(r))*U,k?0:5*x*v**9*U),
          mix(C.wine,lilac,.71+.24*cos(x*PI)-.31*abs(x)**8),satin,k?0:v*v];
      });
    }
  }
  orb(P(0,287,-71),8.12,10,8.17,lilac,satin);
  // The side curls of each circlet wrap around the skull into the knot.
  const seat=blue?282:280;
  const circ=(t,d=0)=>{
    const c=cos(t*tau),b=sin(t*tau);
    return P((68.81+d+3.02*g(c+.21,.21))*b,seat+8.1*b*b+2.46*(1-c),16.4+(77.11+d)*c);
  };
  grid(seg(92,50,26,14),seg(8,5,2,2),(u,v)=>{
    const p=circ(u,1.21*sin(PI*v));p.y+=(v-.5)*12*U;return [p,mix(C.amber,C.pale,.28+.52*v),au];
  },true);
  for(const s of [-1,1])wire(t=>circ(t).add(V(0,s*6.17*U)),1.58,C.pale,au,seg(89,46,22,12));
  if(nr)wire(t=>circ(t,2.06),.684,C.gold,au,seg(86,50));
  if(blue)orb(P(0,242,-13),36.89,20.83,37,ink,hair);
  const rise=blue?9:0;
  const J=(x,j,z=0)=>P(x,j+rise,93.74+z+(j-278)*.395-.0042*x*x);
  // A tiny seated Buddha inside a chased aureole. The plaque is hollow
  // at the sides and has an enamel return on the back.
  const plaque=profile([[0,.11],[.16,9.37],[.434,18.91],[.7,20.88],[.883,23.61],[1,22.49]]);
  for(const s of [-1,1]){
    const archline=t=>J(s*plaque(t)[0],213.7+62.26*t,1.26);
    grid(seg(24,12,6,3),seg(32,18,9,4),(u,t)=>{
      const x=plaque(t)[0]*(2*u-1);
      return [J(x,213.7+62.26*t,s*(.978+2.904*sin(PI*u)**.63)),s>0?mix('ffdf7a',C.amber,abs(u*2-1)**2):C.gold,au];
    });
    wire(archline,2.51,C.gold,au,seg(36,18,9,5));
    if(nr)wire(t=>J(s*.796*plaque(t)[0],215.88+60.69*t,3.23),.89,C.pale,au,seg(30,18));
    const scroll=[[18,246],[25,237],[33.34,241],[35,259],[30,269],[24,269],[22,260],[27,255],[30,261],[26.47,263]];
    const hook=[[24,269],[38,263],[45,267],[44,277],[37,279],[36,273],[41,273.32]];
    wire(scroll.map(([x,y])=>J(s*x,y,-1)),t=>1.49+2.56*sin(t*PI)**.64,C.gold,au,seg(41,22,10,5));
    if(!far)wire(hook.map(([x,y])=>J(s*x,y,-3)),t=>3.43-2*t,C.pale,au,seg(33,18,8));
    if(nr)wire(scroll.map(([x,y])=>J(s*x,y,1.97)),t=>.76*sin(t*PI)**.42+.136,C.pale,au,seg(41,21),4);
    // The hands and crossed legs are seen in the outline of the miniature.
    if(!far){
      wire([[6.1,247,9],[8.21,251,10.56],[10.42,258,10.02],[3,261.66,14.29],[0,260.23,14.88]].map(([x,j,z])=>J(s*x,j,z)),
        t=>1.21+1.47*sin(t*PI)**.648,C.pale,au,seg(14,9,5));
      orb(J(s*6.25,266,10),9.34,3.82,5.78,'ffce66',au,seg(17,11,6),seg(8,5,3),p=>{
        p.y+=s*p.x*.142;
      });
      if(nr){
        wire([J(s*5,236,11),J(s*5.3,238,10.67),J(s*4.33,240.21,10.2)],.95,C.gold,au,6,4);
        wire([J(s*1.15,235.8,15.36),J(s*2.22,236.13,15.39),J(s*3.36,235.73,14.83)],.187,C.amber,au,6,4);
      }
    }
  }
  orb(J(0,234.57,10.4),5.68,7.15,5.27,C.pale,au);
  orb(J(0,229,9.48),5.38,4.12,5.19,C.gold,au,seg(12,9,6,4),seg(9,5,4,3));
  orb(J(0,224.36,9.48),2.84,2.59,2.4,C.amber,au,seg(12,9,5,4),seg(7,5,4,3));
  orb(J(0,243.52,9.92),3.41,4.16,3.4,C.pale,au,seg(12,9,5,4),seg(8,5,4,3));
  orb(J(0,254.23,9.92),7.88,11.31,5.83,C.gold,au);
  orb(J(0,270.8,8.341),19.67,3.82,9.91,C.amber,au);
  if(nr){
    orb(J(0,237.45,16),.638,1.4,.72,C.gold,au,8,6);
    wire([J(5.97,246.43,13.8),J(2.25,251,15.42),J(-1.84,253.82,15.81),J(-7.6,255,13.04)],.813,C.pale,au,18);
    wire([J(-10,268,15.5),J(-4,266,16),J(7,264,15.7),J(11,265.38,15.14)],.92,C.pale,au,16);
  }
  function petal(center,s,up,side,shade,high){
    // The edge turns back into the seed cup, with a ridge at the fold.
    grid(seg(9,6,4,2),seg(14,8,4,3),(u,v)=>{
      const a=u*2-1,b=sin(PI*v)**.82;
      const x=a*side*b/Math.hypot(up,s);
      const p=center.clone().add(V(x*up+s*v,v*up-s*x,4.47*b*(1-.89*a*a)+2.42*v-.83*abs(a)).multiplyScalar(U));
      return [p,mix(shade,high,(1-.72*abs(a)**1.2)*(.27+.655*sin(v*PI)**.5)),nacre];
    });
  }
  if(!blue)for(const i of [-1,1,0])petal(P(0,197,37),i*12,25-7*abs(i),6.5,C.wine,C.rose);
  const link=(a,b,r,n=6)=>{
    const line=wire([a,b],r*.372,C.gold,au,1,4);
    if(!far)pearls(line,n,r,C.pearl,3);
  };
  const centre=blue?P(0,292,110.12):P(0,285,99);
  for(const s of [-1,1]){
    if(blue){
      const wing=[[22,282,94],[43,284,77],[59,289,56],[72,303,52],[86,306,47],[88,300,47],[83,300,47]];
      wire(wing.map(([x,j,z])=>P(s*x,j,z)),t=>3.24-2.1*t,C.gold,au,seg(49,24,11,6));
      const q=P(s*50.4,289,77);
      for(const k of [-1,1,0])petal(q,s*(k*9+4),14-3*abs(k),4.21,'ce799d','fde3ea');
      stone(P(s*49.8,290,77),3.46,3.12,3.11,'e387a8');
      for(const outer of [false,true]){
        const sw=t=>{
          const x=outer?34.6+24.7*t:34.6*t;
          return P(s*x,outer?287.7+t*21.8+7*sin(t*PI):292.26-t*6+9.9*sin(t*PI),99.91-.0112*x*x);
        };
        wire(sw,.594,C.gold,au,seg(20,12,7,5),4);
        if(!far)pearls(sw,outer?9:8,1.944,C.pearl,0);
        wire([sw(1),P(s*(outer?52:34),outer?300:286,outer?54:75)],1.4,C.gold,au,2,5);
        stone(sw(1),2.43,3.11,2.4,'de7ea2');
      }
      const top=P(s*83,307,49),bezel=P(s*83.1,347.58,49),end=P(s*84.75,382,49.4);
      link(top,bezel,1.78,6);link(bezel,end,1.7,5);
      stone(bezel,3.47,4.14,3.61,'118f97');
      stone(end,3.68,8.48,3.57,C.lake);
    }else{
      const bud=P(s*65.49,215.27,26.86),end=P(s*68.81,269.71,25.49);
      for(const i of [-1,1,0])petal(bud,i*8*s,13-4*abs(i),4.61,C.amber,C.pale);
      wire([P(s*49,221,39),bud,P(s*68.86,220,27)],2.54,C.gold);
      link(bud,end,1.89,9);
      stone(bud,4.15,4.71,3.15,C.ruby);
      stone(end,3.49,8.54,3.03,C.lake);
      const q=[[0,278,100],[18,281,97],[38,280,91],[48,286,76],[52,294,66],[45,295,78],[46.73,291,78]];
      wire(q.map(([x,j,z])=>P(s*x,j,z)),t=>3.52-2.04*t,C.gold,au,seg(40,22,10,4));
      if(!far){
        const curl=[[1,282],[11,281],[18,286],[16,293],[9,293],[8,289],[11,287]];
        wire(curl.map(([x,j])=>P(s*x,j,103-.014*x*x)),2.29,'65c5b1',nacre,seg(28,16,9));
        stone(P(s*9,298,102),3.33,3.66,2.78,C.lake);
      }
    }
  }
  if(blue)for(const i of [-2,2,-1,1,0]){
    petal(centre,i*11.91,16-4*abs(i),6.61,'c95c91','ffe9e3');
  }
  stone(centre.clone().add(V(0,-3*U,5*U)),5.31,5.5,3.63,blue?'f494bf':C.ruby);
  const fin=P(0,319.84,93.3);
  link(centre,fin,1.57,6);
  stone(P(0,303.69,96.1),3.91,3.81,3.66,blue?C.ruby:C.lake);
  stone(fin,3.31,6.66,3.14,blue?'1986b1':C.lake);
}
