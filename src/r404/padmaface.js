// The standing figure has a shorter, more softly rounded nose and a
// smaller mouth than the two seated portraits. Features sit on a common
// continuous surface. All coordinates refer to the standing figure only.
function padmaFace404(f){
  const {g,profile,clamp,smooth,seg,tau,PI,sin,cos,part,grid,skin,eye,lip,au,nacre,mix,h,nr,far}=f;
  const {P,C,wire,orb,stone,blue,U}=f.padma;
  const {abs,sqrt,max}=Math;
  const {hue}=f;
  // The second elevation is offset sixty rows vertically. Its contour
  // narrows earlier at the temple and at the corner of the jaw.
  const shape=profile(blue?[
    [255,.35,18,19,17],[271,35,20,52,-11],[287,45,21,74,-24],
    [307,50,24.5,85.6,-28],[321,50.9,24.8,87.5,-29],[344,51.1,25,87.8,-29],
    [356,50.4,25.6,85.67,-26],[366.8,50.58,25.87,84.51,-21],
    [382,49.16,27,82.76,-19],[397,45.21,29.4,80.62,-11],[409,39.16,33,77.38,-3],
    [421,33.13,36.8,75.67,7],[430,24.63,42,75.21,17],[435.59,15.54,46,70.88,28],
    [438.01,8.86,49.84,62.23,39],[439.44,.33,51.61,51.94,51.17]
  ]:[
    [254,.35,19,20,18],[266,32,20,53,-8],[283,45,22,72,-18],
    [305,51,25,84.6,-26],[318,51.3,24.2,87.7,-28],[335,51.5,24.8,88.3,-29],
    [344,51,25,87.7,-27],[354,50.6,25.4,85.1,-26],[366,50.3,25.8,84.05,-24],
    [383,49.4,27.3,82.56,-20],[397,46.9,29.2,80.54,-13],[409,41.7,32.7,77.22,-4],
    [419,35.1,36.1,74.37,5],[429,27.16,41.4,73.87,18],[435.3,17.3,45.8,69.31,29],
    [438.5,8.86,49.7,61.71,41],[439.44,.31,51.62,51.96,51.12]
  ]);
  const ridge=profile(blue?[
    [331,0,9],[342,.72,10.18],[352,3.04,7.97],[359,3.02,6.97],[366,4.09,6.74],
    [376.15,8.33,6.98],[386,12.62,7.57],[390.27,13.72,7.49],[392.49,13.34,7.11],
    [394.45,11.47,5.68],[395.73,8.52,4.37],[397.83,3.04,3.19],[400.35,.54,3.21],[403.17,0,3.26]
  ]:[
    [331,0,10],[341,.64,10.22],[349,3.51,8.84],[355.8,3.27,7.48],[361,3.82,7.06],
    [370,6.78,7.28],[379.1,10.48,7.62],[387.9,13.47,7.84],[390.7,13.21,7.6],
    [392.5,12.31,6.72],[394.15,10.47,5.47],[395.6,6.83,3.92],
    [397.49,3.14,3.34],[400.84,.62,3.09],[403.17,0,3.82]
  ]);
  const brow=blue?t=>353.38-8.07*sin(PI*t)**.764-3.69*t:t=>353.34-8.22*sin(PI*t)**.796-4.17*t;
  const lid=blue?t=>367.73-.18*sin(PI*t)-2.39*t*t:t=>367.28+.067*sin(PI*t)-2.74*t*t;
  const mouth=blue?14.28:15.04;
  const seam=q=>(blue?409.41:409)+.69*g(q,.19)-.715*g(abs(q)-.33,.19)-2.12*q*q;
  const eyeSpan=t=>max(0,sin(t*PI))**.70*(1.097-.177*t);
  function face(x,j,offset=0){
    const u=abs(x),[r,m,z0]=shape(j),a=sqrt(max(0,1-(x/r)**2));
    const d=j-lid(clamp((u-12.16)/27.77)),b=j-brow(clamp((u-6.99)/35.96));
    let z=4.23*g(u-31.47,16.14)*g(j-381.69,16.14)+2.84*g(u-30.1,19)*g(j-398.66,15.1);
    z+=g(u-20,23.12)*(2.146*g(b,6.29)-3.57*g(b-7.25,8.63));
    z+=g(u-24.55,15.92)*(3.33*g(d+3.4,5.86)+1.072*g(d-3.93,3.24)-.96*g(d+7.26,2.61));
    if(j>331&&j<403.17){
      const [rise,width]=ridge(j);
      z+=rise*g(u,width)+4.988*g(u-8.59,3.81)*g(j-391.07,4.32);
      z-=1.175*g(u-6.21,3.98)*g(j-393.88,1.49)+.974*g(u-11.86,1.52)*g(j-390.92,3.81);
    }
    // The alar crease wraps under the wing. The philtrum starts within
    // the septum, blending into the broad cup above the top lip.
    const q=clamp(x/mouth,-1,1),k=j-seam(q);
    z+=2.675*g(u,16.1)*g(j-406.46,10.13)+.67*g(u-3.31,2.24)*g(j-400.95,4.53)-.216*g(u,2.71)*g(j-400.81,3.57);
    z+=(1-smooth(8.07,15.76,u))*(2.81*g(k+2.256,2.88)+2.86*g(k-2.993,3.27)-1.099*g(k,1.23));
    z-=1.73*g(u-14.13,2.22)*g(j-406.86,2.96)+.96*g(u,10.11)*g(j-418.1,3.26);
    z+=1.93*g(u,17.44)*g(j-426.42,8.67);
    z=m+(z0-m)*a*(1+(.17+.151*g(j-376,45))*(1-a))+smooth(.02,.41,a)*z;
    const lens=59.6+sqrt(max(18,24.67**2-(u-20.8)**2-(j-365.86)**2));
    const rim=lens+1.59*g(d+4.64,3.72)+.57*g(d-3.67,2.74);
    z+=(rim-z)*.85*smooth(10.2,18,u)*smooth(40.27,33,u)*smooth(12.61,2.27,abs(d));
    return P(x,j,z+offset);
  }
  function tone(x,j){
    const u=abs(x),d=j-lid(clamp((u-12.16)/27.77));
    let a=mix(f.hue.peach,'ffecda',.466+.278*g(u,51)*g(j-338,48));
    a=mix(a,'e77156',.214*g(u-34.36,12.83)*g(j-384.71,12.97)+.076*g(u,12)*g(j-390,4.44));
    a=mix(a,'a14c40',.17*g(u-24.4,16.77)*g(d+6.38,4.06)+.35*g(u-6.8,4.41)*g(j-394.66,1.262));
    return mix(a,'af6552',.146*g(u,12.66)*g(j-416.82,2.38)+.102*g(u-14.3,2.64)*g(j-406.79,2.2));
  }
  // Radius, fore-aft centre, anterior depth, posterior depth. The throat
  // blends into the underside of the jaw, well behind the chin in profile.
  const frame=profile([[388,24.2,16.48,25.89,21.94],[408,30,19.64,31.72,31.83],
    [425,32.47,18,32.65,34.82],[442,32.96,14,32.22,38.37],[457,37,11.6,36.28,41.65],
    [468,57,10.51,40,44],[483,94.82,8.7,48.63,47.12],[498,116.49,7.67,54.29,51.94],
    [520,119.38,6.59,60.87,55.56],[549,104,6.53,71.24,58.24],[575,92.5,7.7,76.45,59.1],
    [597,86.61,8.1,76.29,57.58],[622,78.8,7.6,68.51,55.55],[657,70.5,5.61,59.23,55.81],
    [685,68,5.25,56.81,55.26],[708,72,4.77,58.11,56.73],[736,80,1,61,66]]);
  const throat=(a,j)=>{
    const [w,m,b,r]=frame(j),c=cos(a),x=w*sin(a);
    const notch=2.8*g(x,14)*g(j-481,9)+g(j-483+.125*abs(x),3.5);
    const fold=g(j-451.16+.004*x*x,1.48)+.57*g(j-462.73+.004*x*x,1.46);
    const shoulder=g(abs(x)-38,16)*g(j-489+.26*abs(x),4.51);
    const volume=6.18*g(abs(x)-36,28.01)*g(j-581,34.4);
    return P(x,j,m+c*((c>0?b:r)+(volume-notch-.921*fold+1.66*shoulder)*smooth(-.02,.57,c)));
  };
  const front=(x,j,lift=0)=>{
    const a=Math.asin(clamp(x/frame(j)[0],-.999,.999));
    const q=throat(a,j);q.z+=lift*U;return q;
  };
  Object.assign(f.padma,{frame,throat,front});
  // One continuous grid from the collarbones around the underside of the
  // chin. Each meridian turns into the throat at a different elevation.
  // This removes the stair-step shadow of two superposed skin surfaces.
  const ring=seg(218,128,64,32),nj=seg(179,107,57,29);
  const nNeck=seg(48,24,13,6),nTurn=seg(19,12,6,3);
  const meridians=[];
  const peach=(j,x)=>mix(f.hue.peach,'cf8064',.085+.132*g(j-437,16)+.103*g(j-451+.004*x*x,1.68));
  part(1);
  for(let i=0;i<=ring;i++){
    const th=(i/ring-.5)*tau,a=th-.626*sin(th),b=abs(a),nc=a+.198*sin(a);
    const j0=436.53-32.29*smooth(.144,2.29,b)-6.87*smooth(1.63,PI,b);
    const j1=449.79-18.59*smooth(.36,2.4,b);
    function cranium(j){
      const [r,m,,z]=shape(j),x=r*sin(a);
      return cos(a)>0?face(x,j):P(x,j,m+(m-z)*cos(a));
    }
    const p0=cranium(j0),p3=throat(nc,j1),len=p0.distanceTo(p3);
    const p1=p0.clone().addScaledVector(p0.clone().sub(cranium(j0-.234)).normalize(),len*.396);
    const p2=p3.clone().addScaledVector(p3.clone().sub(throat(nc,j1+.234)).normalize(),len*.428);
    const c=f.cubic(p0,p1,p2,p3);
    const tone0=tone(p0.x/U,j0),tone1=peach(j1,p3.x/U);
    meridians.push(k=>{
      if(k<nNeck){
        const j=689+(j1-689)*k/nNeck,p=throat(nc,j);
        return [p,peach(j,p.x/U),skin];
      }
      if(k<nNeck+nTurn){
        const t=1-(k-nNeck)/nTurn;
        return [c(t),mix(tone0,tone1,t),skin];
      }
      const v=(k-nNeck-nTurn)/nj,j=j0-(j0-255)*(v-.134*sin(PI*v)),p=cranium(j);
      return [p,tone(p.x/U,j),skin];
    });
  }
  grid(ring,nNeck+nTurn+nj,(u,v,i,j)=>meridians[i](j),true);
  part(2);
  for(const s of [-1,1]){
    const X=t=>s*(12.16+27.77*t);
    // The upper lid follows the brow. Its outer corner turns up gently
    // while a flatter lower rim covers the bottom of each iris.
    const margin=(t,upper)=>lid(t)+(upper?-(blue?3.24:3.32):(blue?2.89:3.01))*eyeSpan(t);
    const L=t=>sin(PI*t)**.615;
    const n=seg(61,31,15,7);
    // Each front elevation is in its own drawing units. Rest the clear
    // dome inside both lids, with a slight rise over the iris only.
    grid(n,seg(17,9,5,3),(u,v)=>{
      const t=s>0?u:1-u,x=X(t),j=margin(t,false)*(1-v)+margin(t,true)*v;
      const r=((abs(x)-(blue?25.34:25.31))/7.84)**2+((j-(blue?367.88:367.64))/8.21)**2;
      const cap=.43*max(0,1-r)**2;
      return [face(x,j,.36+eyeSpan(t)*(.48+cap)*sin(PI*v)),'ffe9d8',23,0,t,v];
    });
    for(const upper of [true,false]){
      const rim=(t,v)=>{
        const w=L(t),j=margin(t,upper)+(upper?-7.27:4.64)*v*w;
        const h=(.362+w*(upper?1.034:.673))*(1-v)**2*(1+1.74*v)
          +w*(upper?.314:.137)*sin(v*PI)**2+.04-.193*v**3;
        return face(X(t),j,h);
      };
      grid(n,seg(11,6,4,2),(u,v)=>{
        const t=(s>0)===upper?u:1-u,b=L(t),x=X(t);
        const j=margin(t,upper)+(upper?-7.27:4.64)*v*b;
        const peach=mix(tone(x,j),upper?'b45d49':'c47862',b*(upper?.40:.26)*(1-v)**1.75);
        // A soft crease in the upper fold tapers out towards both canthi.
        const crease=upper?.39*b*g(v-.598+.057*t,.073):0;
        return [rim(t,v),mix(peach,'b76957',crease),skin];
      });
      // Tapered lash lines share the rim, so their ends meet the skin
      // when the face is viewed from the far side of the procession.
      grid(n,seg(6,4,3,2),(u,v)=>{
        const t=((s>0)===upper?u:1-u)*(upper?1.062:1);
        const b=Math.min(t,upper?.922:1),k=upper?(t-b)/.14:0;
        const w=L(b)*(1-k*k);
        // Continue the upper contour into one tapered brushstroke. A
        // second overlapping strip can detach in profile or at low LOD.
        const q=k>0?face(X(t),margin(b,true)+(margin(1,true)-margin(b,true))*smooth(0,.59,k)
          -.78*smooth(.44,1,k),(.524+1.15*L(b))*(1-.86*smooth(.17,1,k))):rim(t,0);
        if(k===0)q.z+=U*(.122+.116*w);
        q.y+=U*(upper?1.47*(.62+.73*t):-.366)*w*(v-.215);
        return [q,upper?mix('2f1a22','834637',v*v):mix('a05848','e8a785',v),eye];
      });
    }
    const browInk='54302b';
    grid(seg(52,28,12,6),seg(7,5,3,2),(u,v)=>{
      const t=s>0?u:1-u,b=L(t),x=s*(6.99+35.96*t);
      const j=brow(t)+(.5-v)*(.065+b*(3.03-1.846*t));
      return [face(x,j,.297+.6*b*sin(PI*v)),mix(tone(x,j),browInk,
        (.31+.68*smooth(0,.119,t)*smooth(1,.929,t))*(.59+.41*sin(v*PI)**.223)),eye];
    });
    if(!far){
      grid(seg(23,14,7),seg(6,4,3),(u,v)=>{
        const t=s===1?u:1-u,b=L(t),x=s*(2.09+8.714*t);
        const j=395.19-2.253*t-.916*sin(PI*t)+(.779-v*1.53)*b;
        return [face(x,j,.277),mix(tone(x,j),'67332c',.879*b**.434*sin(v*PI)**.419),lip];
      });
    }
  }
  for(const e of [1,-1])grid(seg(58,31,14,8),seg(13,8,5,3),(u,t)=>{
    const q=(e===1?u:1-u)*2-1,b=max(0,1-q*q)**.779;
    const j=seam(q)-e*t*b*(e===1?3.251+1.88*g(abs(q)-.334,.285):6.48-.17*g(q,.141));
    const base=mix('752e2a',blue?(e===1?'ac3552':'df6177'):(e===1?'c54b42':'ec7561'),smooth(.057,.493,t));
    return [face(q*mouth,j,.27+.446*b*(1-t**3)),mix(base,tone(q*15.04,j),smooth(.693,1,t)),lip];
  });
  if(!far)wire(t=>face(2*mouth*(t-.5),seam(2*t-1),.304+.54*sin(PI*t)**.566),
    t=>.047+.33*sin(PI*t)**.5,'833d37',eye,seg(58,28,12),5);
  stone(face(0,342.34,.81),2.72,4.21,1.727,'ffdb58',true);
  // Sculpt the hollow of each pinna and return the helix into the lobe.
  part(3);
  for(const s of [-1,1]){
    const ear=(a,y,d=0)=>P(s*(49.87-4.07*a+2.49*y+2.61*g(y+.76,.25)+9.67*d),
      391.06-41.02*y,2.01+10.94*a-1.32*y+4.58*d);
    grid(seg(40,20,11,7),seg(40,23,13,6),(u,v)=>{
      const a=tau*u,b=(.0004+.9992*v)*PI,y=-cos(b),x=sin(a)*sin(b);
      const outside=cos(a),w=.89*smooth(-.071,.671,outside)*g(x,.54)*g(y-.523,.257);
      return [ear(x,y,(outside-.76*w)*sin(b)),mix(f.hue.peach,'ae6351',.72*w+.048),skin];
    },true);
    if(nr){
      const rim=[[-.518,.114,.658],[-.681,.519,.764],[-.33,.883,.431],[.134,.947,.316],[.53,.689,.66],[.549,.34,.771],[.22,.138,.907]];
      wire(rim.map(p=>ear(...p)),t=>1.29+1.02*sin(PI*t),f.hue.peach,skin,seg(38,21),7);
      wire([ear(.129,.185,.758),ear(-.123,.39,.721),ear(.107,.634,.661),ear(.311,.757,.578)],1.26,'efb992',skin,seg(19,11));
    }
    const stud=ear(.062,-.767,.685);
    stone(stud,2.52,3.14,2.38,blue?C.mint:C.ruby);
    wire([stud,P(s*54.15,433.36,7.23),P(s*53.93,440.16,7.81)],.589,C.gold,au,seg(12,9,6,3));
    if(nr)orb(P(s*54.13,434.97,7.62),1.778,1.85,1.789,C.pale,au);
    stone(P(s*53.93,444.25,7.81),3.56,6.12,3.07,blue?C.ruby:C.lake);
  }
}
