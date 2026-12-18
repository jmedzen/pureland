// One coiled knot, a wrapped hairline and a crown with a pierced silhouette.
// Unlike the travelling figures, the reverse has a small gold leaf and a
// double ivory tie with two unequal free ends.
function maitreyaCrown404(f,P,form){
  const {PI,tau,V,cos,sin,part,profile,grid,g,seg,smooth,clamp,mix,oval,path,sweep,
    hair,satin,gem,au,nacre,hue:c,nr,h,far}=f;
  const {abs,max,min,sqrt,pow}=Math;
  const S=1/1020,deep='924814',honey='e79931',rim='ffe295';
  const cord=(p,w,col,k=au,n=seg(46,22,9,5),m=seg(7,5,4,3))=>sweep(p,
    typeof w==='number'?w*S:t=>w(t)*S,col,k,n,m);

  part(4);
  const line=profile([[0,390],[.34,384.3],[.69,389],[.93,397],[1.18,418],
    [1.342,466],[1.492,426],[1.713,428],[1.879,479],[2.176,508],[2.56,526],[PI,537]]);
  const comb=(theta,t,d=0)=>{
    const a=Math.atan2(sin(theta),cos(theta));
    const [start]=line(abs(a));
    const y=start-(start-307.1)*t;
    const [r,m,z,b]=form(y),u=cos(a);
    const sweep=.487*sin(a)*(1-smooth(.92,2.83,abs(a)));
    const q=sin(a+sweep*t*.071),turn=cos(a+sweep*t*.071);
    const braid=sin(PI*t);
    const flow=90*(a-sweep*braid-.084*sin(a*2)*t);
    let l=7.69+6.12*braid+4.63*g(t-.213,.18)+2.11*g(a,.47);
    l+=d+.731*cos(flow)+.273*cos(flow*2.78);
    l*=smooth(-.017,.089,t)*smooth(1.031,.893,t);
    const v=u>0?(z-m)*(1+.17*(1-u)):m-b;
    // Flatten the locks under the lower circlet. The angled strands need
    // clearance for the full radius of their wire at the highest detail.
    const py=y-.637*l*braid;
    const inset=smooth(391.8-25.36*u,375.1-25.36*u,py);
    const xx=q*(r+l),zz=m+turn*(v+l);
    const k=1-inset*max(0,1-1/max(.5,Math.hypot(xx/96.1,(zz+3)/102.71)));
    return P(xx*k,py,(zz+3)*k-3);
  };
  // The comb, nape and chignon share the pale celadon of the hair sheet.
  const shadow='a2dbbf',silver='e0ffef';
  grid(seg(234,104,47,24),seg(60,30,16,9),(u,t)=>{
    const a=tau*(u-.5);
    return [comb(a,t),mix(mix(shadow,'acdede',smooth(.24,.91,cos(a))),silver,.194+.19*cos(78*a+.18*t)+.21*g(t-.233,.226)),hair];
  },true);
  if(!far){
    const count=seg(127,56,27);
    for(let j=0;j<count;j++){
      const a=tau*(j/count-.5);
      const p=t=>{
        const v=.015+.802*t,angle=a+.451*sin(a)*sin(v*PI)*(1-smooth(.92,2.83,abs(a)));
        return comb(angle,v,.615);
      };
      cord(p,t=>.103+1.027*sin(t*PI)**.566,j%3?shadow:silver,hair,seg(38,18,10),seg(6,4,3));
    }
  }
  // A narrow lock on either side of the nape emerges from behind the
  // elongated ear and turns inward as it approaches the white mantle.
  for(const s of [-1,1]){
    const lock=profile([[0,68.8,450,-54,18,21],[.32,75.7,512,-49,17.6,19.6],
      [.58,73.8,561,-41,14.3,16.9],[.828,88,583,-54,12.11,11.5],[1,113,609,-56,.14,.16]]);
    grid(seg(37,19,10,7),seg(60,29,12,7),(u,t)=>{
      const [x,y,z,w,d]=lock(t);
      const a=s*tau*u;
      const q=.89+.091*sin(t*PI)+.044*cos(11*a+t*4.08);
      return [P(s*(x+w*sin(a)*q),y+12*cos(a)*q*t,z+d*cos(a)*q),
        mix(shadow,'d2f6d1',.148+.25*cos(11*a+t*4.08)**2),hair];
    },true);
  }
  const bun=(a,t,d=0)=>{
    const b=PI*(.0004+.9992*t);
    const turn=a-.547*cos(b)+.556*t;
    const r=pow(sin(b),.761)*(51.72+1.62*cos(26*a)+1.22*cos(13*a)+d);
    return P(r*sin(turn),305+43*cos(b)-4.41*sin(turn)*sin(b),-43+1.097*r*cos(turn)-4*cos(b));
  };
  grid(seg(148,76,38,18),seg(49,26,14,7),(u,t)=>[
    bun(tau*u,t),mix(shadow,silver,.284+.319*cos(tau*u*13)**2),hair],true);
  if(nr)for(let i=0;i<39;i++)
    cord(t=>bun(tau*i/39,.101+t*.891,1.08),t=>.211+1.075*sin(PI*t),i%3?shadow:silver,hair,seg(46,19),5);

  part(5);
  // The leaf at the forehead and its two neighbours grow organically
  // out of a narrow oval rim which dips as it approaches the tied bow.
  function circ(a,v,out=0){
    const y=376-25.36*cos(a)-v;
    const l=3.47*sin(PI*clamp(v/22))+out;
    return P(sin(a)*(100.1+.107*v+l),y,-3+cos(a)*(107+.069*v+l));
  }
  grid(seg(167,90,40,22),seg(11,6,4,2),(u,t)=>[circ(tau*u,t*21.7),
    mix('c7822c','ffde87',.19+.791*sin(PI*t)**.612),au],true);
  for(const y of [0,17.6,21.2])cord(t=>circ(tau*t,y,1.62),y?1.61:2.65,
    y===17.6?honey:rim,au,seg(157,86,38,20));
  // The inner wall and returned edge make the width read in profile.
  if(!far){
    grid(seg(103,65,36),3,(u,t)=>[circ(-u*tau,t*21,-4.47),honey,au],true);
    grid(seg(103,65,36),1,(u,t)=>[circ(-u*tau,.1+t,-4.47+6.1*t),rim,au],true);
  }
  const width=profile([[0,.83],[.22,1],[.423,.947],[.635,.745],[.821,.375],[1,.014]]);
  const art=(angle,base,span,rise,kind,stone)=>{
    const front=kind===0;
    const point=(x,y,d=0)=>{
      const arch=sin(PI*clamp(y/rise));
      return circ(angle+x/103.3,base+y,2.21+2.89*arch+1.01*cos(3*x/span)+d);
    };
    const plate=(u,t,back=0)=>{
      const q=2*u-1;
      return point(q*width(t)[0]*span,rise*t,1.68*(1-q*q)*sin(PI*t)-back);
    };
    grid(seg(24,14,7,3),seg(34,18,10,6),(u,t)=>{
      const k=.37+.163*sin(PI*u)+.286*sin(PI*t)+.17*cos(3*PI*u)**2;
      return [plate(u,t),mix('c06b1d','ffe08b',k),au];
    });
    if(!far)grid(seg(20,10,5),seg(26,13,7),(u,t)=>[plate(1-u,t,3.68),honey,au]);
    for(const s of [-1,1]){
      const u=s<0?0:1;
      if(!far)grid(seg(6,3,2),seg(27,17,9),(v,t)=>[plate(u,t,v*3.68),honey,au]);
      cord(t=>plate(u,t),front?2.72:2.18,rim,au);
      if(!nr)continue;
      cord(t=>point(s*width(.922*t)[0]*(span-4.16),rise*t*.92,1.68),.914,deep);
      const tendril=(x,y,r,sy,turns,flip)=>{
        const spiral=(t,z)=>{
          const a=turns*tau*t,rad=r*(1-.873*t);
          return point(s*(x+rad*cos(a)),y+sy*rad*sin(a)*flip,z);
        };
        cord(t=>spiral(t,1.76),t=>.81+1.48*(1-t),deep,au,seg(34,20),5);
        cord(t=>spiral(t,3.06),t=>.69+1.29*(1-t),rim,au,seg(32,19),5);
      };
      if(front||kind===3){
        tendril(.417*span,.217*rise,span*.334,1.003,1.398,1);
        tendril(.516*span,.491*rise,span*.277,1.32,1.43,-1);
        tendril(.318*span,.677*rise,span*.161,1.446,1.41,1);
        cord(t=>point(s*(5.3+.296*span*sin(PI*t)),t*rise*.672,2.26),1.43,rim);
      }else{
        tendril(.491*span,.271*rise,.284*span,.99,1.22,1);
        tendril(.314*span,.564*rise,.203*span,1.2,1.21,-1);
      }
    }
    if(!far){
      const apex=point(0,rise,1.11);
      oval(apex,.00397,.00397,.00397,rim,au,seg(16,9,5),seg(9,6,3));
    }
    if(!stone)return;
    const y=rise*(front?.446:.26),rx=front?13.81:9.61,ry=rx*(front?1.574:1.294);
    function bezel(t,r,d){
      const a=tau*t;
      return point(sin(a)*rx*r*(1+.061*cos(a)),y-ry*cos(a)*r,d);
    }
    for(const [r,z,w,col] of [[1.407,3.4,1.63,'a4581e'],[1.28,5.26,2.36,rim],[1.053,6.43,1.217,honey]])
      if(nr||r===1.28)cord(t=>bezel(t,r,z),w,col,au,seg(59,33,14,9));
    grid(seg(30,18,10,6),seg(17,11,6,4),(u,v)=>[
      bezel(u,1.037*cos(PI*v*.498),4+rx*.64*sin(PI*v*.5)),stone,gem],true);
    if(nr){
      for(let i=0;i<8;i++){
        const p=bezel(i/8,1.431,5.21);
        oval(p,.00175,.00175,.00175,i%2?rim:c.ivory,i%2?au:nacre,8,5);
      }
    }
    if(front){
      // The small sapphire sits in a gold cup joined to the lower diadem.
      oval(point(0,4.93,1.29),.00579,.00753,.00352,rim,au,seg(18,11,7,5),seg(11,7,5,4));
      oval(point(0,4.93,3.36),.00447,.00632,.00351,stone,gem,seg(15,9,7,4),seg(10,6,4,3));
    }
  };
  art(0,8.39,53.9,112.54,0,'0768c3');
  for(const s of [-1,1]){
    art(s*.846,9.67,36.9,76.4,1,'b3312b');
    art(s*1.5,9.14,33.1,56.6,2,null);
    art(s*2.213,10.4,45.78,39.9,2,null);
  }
  art(PI,9.56,58.43,77.39,3,null);
  // Flat bow on the band. The two ends fall behind the back and turn over
  // to reveal a narrow ivory hem, following the head in the rear view.
  for(const s of [-1,1]){
    const ribbon=(u,t)=>{
      const w=(u-.5)*2,r=8.47+4.11*t;
      const x=30.7*t+11.7*sin(t*PI)+w*r;
      const y=400+232.4*t+8.64*w*t*t+4.5*sin(PI*t)*w;
      const z=-121.5-6.57*sin(PI*t)-20.7*t*t+2.17*sin(t*tau*1.7+w*2);
      return P(s*x,y,z);
    };
    grid(seg(15,10,6,3),seg(65,34,16,7),(u,t)=>[ribbon(s>0?u:1-u,t),
      mix('efdad0',c.ivory,.456+.341*sin(PI*3*u+.883*t)),satin]);
    if(!far)for(const v of [0,1])cord(t=>ribbon(v,t),.895,c.ivory,satin);
    const loop=(u,t)=>{
      const a=t*tau,b=(u-.5)*14;
      return P(s*(6.86+28.72*sin(PI*t)+b),400+43.7*sin(PI*t)**2+6.144*sin(a)-b*.48,-124.1-10.72*sin(a));
    };
    grid(seg(9,6,4,3),seg(40,20,11,6),(u,t)=>[loop(u,t),c.ivory,satin]);
    oval(P(s*4.48,399,-124),.00767,.00989,.00923,c.ivory,satin,seg(19,10,6,4),seg(12,7,4,3));
  }
}
