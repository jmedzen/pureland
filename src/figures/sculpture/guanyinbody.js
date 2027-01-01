// Four elevations of the seated Guanyin, registered on the same datums as
// the face. Q converts drawing rows to the upright local frame. The drafts
// for the hands, garments and goldsmith all use the same body surface.
function guanyinBody404(f){
  const {V,sin,cos,PI,tau,seg,part,skin,hue:c,profile,g,mix,smooth,clamp,nr,h,far}=f;
  const {sqrt,abs,max}=Math;
  const Q=(x,j,z)=>V(x,1190-j,z),unit=1/960;
  const metre=p=>p.clone().multiplyScalar(unit);
  const curve=rows=>f.path(rows.map(p=>Array.isArray(p)?Q(...p):p));
  function patch(m,n,fn,closed=false){
    f.grid(m,n,(...args)=>{
      const [p,...rest]=fn(...args);
      return [metre(p),...rest];
    },closed);
  }
  function thread(fn,w,col=c.fine,k=f.au,n=seg(50,23,11,5),m=seg(7,5,4,3)){
    f.sweep(t=>metre(fn(t)),typeof w==='number'?w*unit:t=>w(t)*unit,col,k,n,m);
  }
  const stone=(p,w,b,z,col,bezel=true,a=0)=>f.jewel(metre(p),w*unit,b*unit,z*unit,col,bezel,a);
  const dot=(p,r,col=c.ivory,k=f.nacre,ry=r,rz=r,rot=null)=>
    f.oval(metre(p),r*unit,ry*unit,rz*unit,col,k,seg(14,10,6,5),seg(9,6,4,3),rot);
  const pearls=(line,n,r,col=c.pearl,k=f.nacre,alt=0)=>f.chain(t=>metre(line(t)),n,
    typeof r==='number'?r*unit:t=>r(t)*unit,col,k,alt);
  // Each closed subdivision cage has its own cap and edge orientation.
  function cage(){
    const data=[],faces=[];
    const put=(p,col=c.peach)=>data.push([unit*p.x,unit*p.y,unit*p.z,...f.rgb(col)])-1;
    function loop(a,b,rev=false){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length,q=[a[i],a[j],b[j],b[i]];
        faces.push(rev?q.reverse():q);
      }
    }
    function finish(levels,reverse=false){
      const mesh=refine404(data,faces,levels);
      if(reverse)for(let i=0;i<mesh.indices.length;i+=3){
        const v=mesh.indices[i];mesh.indices[i]=mesh.indices[i+1];mesh.indices[i+1]=v;
      }
      f.sculpt(mesh,skin);
    }
    return {put,loop,finish,faces};
  }
  // j, half-width, front and rear. At the root of the neck the axes
  // drift backwards to join the jaw without cutting through its profile.
  const form=profile([
    [532,41,53,-44],[549,45,50,-49],[566,44.2,46,-51],
    [578,45,47,-56],[587,53,51,-63],[599,86,59,-72],
    [614,121,68,-81],[636,137,78,-88],[668,141,89,-90],
    [704,139,95,-89],[738,137,96,-84],[770,130,93,-78],
    [796,123,85,-76],[846,113,79,-79],[880,111,81,-82],
    [927,121,91,-87],[962,136,103,-103],[1007,152,115,-111]
  ]);
  function torso(a,j){
    const [r,front,rear]=form(j),v=cos(a),x0=sin(a)*r,u=abs(x0);
    let z=(front+rear)*.5+v*(front-rear)*.5;
    let x=x0;
    if(v>=0){
      const neck=g(j-561-.0031*u*u,8.9);
      const stripe=g(j-588+.00317*u*u,1.93)+.83*g(j-603+.00318*u*u,1.95)+.54*g(j-618+.00247*u*u,2.23);
      const clavicle=g(j-634+.182*u,7.32)-.684*g(j-624+.118*u,4.9);
      z+=smooth(0,.41,v)*(22.38*g(u-76,54)*g(j-749,46)+3.67*g(u-77,48)*g(j-701,51)
        -3.1*g(j-794+.00186*(u-72)**2,6.7)*g(u-73,48)-1.53*g(x,17)*g(j-716,43)
        -3.19*g(x,12)*g(j-629,8.5)+2.43*clavicle*g(u-66,55)
        -1.21*stripe*g(u,51)-2*neck-4.83*g(x,7.1)*g(j-894,3.29)+2.74*g(x,74)*g(j-894,31));
      x-=sin(a)*5.7*g(j-761,49)*smooth(.7,1,abs(sin(a)));
    }else{
      z+=smooth(0,.45,-v)*(4.73*g(x,13)*g(j-735,141)-6.42*g(u-68,47)*g(j-678,68)
        +3.74*g(u-(55+(740-j)*.12),9.11)*g(j-686,59));
    }
    return Q(x,j,z);
  }
  const front=(x,j,out=0)=>{
    const a=Math.asin(clamp(x/form(j)[0],-1,1));
    return Q(x,j,torso(a,j).z+out);
  };
  part(6);
  const N=seg(80,40,24,16),quarter=N/4,gap=seg(8,4,2,1),J=seg(12,7,4,2);
  const bands=h?[1007,969,940,910,899,894,891,884,868,847,821,808,799,794,789,778,764,750,741]:
    nr?[1007,963,933,907,894,881,854,821,797,782,754]:[1007,939,892,851,796,762];
  const j0=bands.length,j1=j0+J;
  const rows=[...bands,...Array.from({length:J+1},(_,j)=>731-j*97/J),
    ...h?[628,623,619,615,611,607,603,599,595,591,588,585,581,576,570,559,546,532]:
       nr?[625,618,612,607,602,598,591,587,583,575,565,547,533]:[620,607,595,584,572,553,534]];
  const {put,loop,faces,finish}=cage(),ids=rows.map(()=>[]);
  function at(i,r){
    i=(i+N)%N;
    const j=rows[r],a=i*tau/N;
    if(ids[r][i]===undefined){
      const p=torso(a,j),u=abs(p.x);
      const s=cos(a)>0?.232*g(j-567,16)+.41*g(j-894,4.31)*g(u,8.31)+.09*g(j-793,9.41)*g(u-74,51):0;
      ids[r][i]=put(p,mix(c.peach,'c16648',s+.137*g(j-740,68)*g(u-131,19)));
    }
    return ids[r][i];
  }
  for(let r=0;r<rows.length-1;r++)for(let i=0;i<N;i++){
    if(r>=j0&&r<j1&&abs((i+.5)%(2*quarter)-quarter)<gap)continue;
    faces.push([at(i,r),at(i+1,r),at(i+1,r+1),at(i,r+1)]);
  }
  faces.push(ids[0].slice().reverse(),ids.at(-1).slice());
  // A continuous cage from clavicle to wrist. The raised forearm rotates
  // through the elbow in depth, so its inner crook stays short and taut.
  const shoulder=[
    [145,678,-8,34,50,44],[157,683,-7,39,50,35],[165,695,-7,42,49,25],
    [169,711,-6,42,48,15],[172,731,-5,40,47,9],[175,754,-4,39,46,8]
  ];
  // x,j,z, width, depth, outward inclination, elbow angle, wrist torsion
  const lifted=shoulder.concat([
    [178,779,-2,38,45,7,6],[181,806,3,36,43,4,15],[181,831,11,35,41,0,25],
    [179,853,23,35,40,-5,39],[176,870,40,35,40,-10,59],[171,879,58,36,39,-14,78],
    [166,880,74,36,38,-17,98],[160,874,90,36,38,-16,117],[155,859,106,36,38,-13,137],
    [151,838,119,35,37,-11,152],[146,817,128,34,36,-11,157],[142,793,137,32,34,-10,158],
    [136,769,147,30,33,-8,158,4],[131,746,155,27.6,31,-7,160,8],
    [126,724,162,24.7,28.3,-5,164,12],[123,704,167,23.4,25.4,-5,166,17],
    [122,689,171,22.8,23.4,-6,169,21],[121,672,174,21.6,21.6,-5,175,24],
    [121,656,175,19.61,19.21,-4,177,26]
  ]);
  const lowered=shoulder.concat([
    [181,775,0,38.3,44,11,11],[187,795,6,37.8,43,14,18],[194,816,15,37,41,18,25],
    [203,839,29,36,39,21,34],[212,858,45,36.3,38,24,39],[221,876,63,37.3,37.5,26,42],
    [232,893,79,37.2,37,29,40],[244,915,96,36.6,35,30,35],
    [257,936,110,34.7,33,29,32],[270,957,122,32.5,30,28,29],
    [282,977,132,29.9,27.1,28,27],[293,997,141,26.7,24.5,27,24],
    [305,1016,149,24.91,22.67,29,20],[317,1036,154,23.7,21.2,32,16],
    [325,1048,156,21.86,19.46,35,13],[334,1060,157,18.92,16.5,39,8]
  ]);
  const armFrames=[];
  for(const [idx,arm] of [lowered,lifted].entries()){
    const s=idx?1:-1,edge=[],angles=[];
    const pick=(i,r,k,u)=>{edge.push(at(s*(quarter+i),r));angles.push(PI*(1.25+.5*(k+u)));};
    for(let i=0;i<2*gap;i++)pick(i-gap,j0,0,i/(2*gap));
    for(let j=0;j<J;j++)pick(gap,j0+j,1,j/J);
    for(let i=0;i<2*gap;i++)pick(gap-i,j1,2,i/(2*gap));
    for(let j=0;j<J;j++)pick(-gap,j1-j,3,j/J);
    const samples=profile(arm.map((row,i)=>[i,...row, ...Array(8-row.length).fill(0)]));
    const frame=(j,a,extra=0)=>{
      const [x,y,z,w,d,tilt,bend,twist]=samples(j),b=bend*PI/180,theta=tilt*PI/180;
      const u=cos(a+twist*PI/180)*(d+extra),v=sin(a+twist*PI/180)*(w+extra);
      const side=v*cos(theta)+u*sin(b)*sin(theta);
      return Q(s*(x+side),y+u*sin(b)*cos(theta)-v*sin(theta),z-u*cos(b));
    };
    let previous=edge;
    for(let j=0;j<arm.length;j++){
      if(j!==arm.length-1&&(far&&j%3!==1||!nr&&!far&&j%2===0))continue;
      const r=angles.map(a=>{
        const p=frame(j,a),flex=g(j-11,2.04);
        p.x+=s*(1.79*g(j-3.44,2.29)*sin(a)+2.28*g(j-12.8,2.7)*max(0,sin(a)));
        p.y-=1.81*flex*g(cos(a)-.96,.163);
        return put(p,mix(c.peach,'d46d56',.108*flex+.213*g(j-3.1,4.08)*max(-sin(a),0)**3+.136*flex*g(cos(a)+.956,.145)));
      });
      loop(previous,r,s<0);previous=r;
    }
    faces.push(s<0?previous.slice().reverse():previous);
    armFrames.push(frame);
  }
  finish(nr?1:0);
  const model={...f,unit,Q,metre,patch,curve,thread,dot,pearls,stone,cage,form,torso,front,armFrames};
  guanyinHands404(model);
  guanyinRobe404(model);
  guanyinJewels404(model);
}
