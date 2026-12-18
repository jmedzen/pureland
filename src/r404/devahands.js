// A single closed hand from the forearm to all five fingertips. Palm rings
// turn toward the lotus. Four finger webs share the last cross section, and
// the thumb emerges from a window in the thenar eminence. +Z faces out.
function offeringHand404(f,s){
  const {V,PI,tau,cos,sin,g,hue:c,seg,mix,path,section,grid,sweep,chain,sculpt,skin,lip,au,nacre,h,nr,lod}=f;
  const cage=[],faces=[],nails=[];
  const put=(p,w=0)=>cage.push([p.x,p.y,p.z,...mix('ffcd9e','ff8670',w)])-1;
  const loop=(p,q)=>{
    for(let i=0;i<p.length;i++){
      const k=(i+1)%p.length;
      faces.push([p[i],p[k],q[k],q[i]]);
    }
  };
  // Each entry is a wrist/palm cross section. The forearm pronation
  // changes continuously, lifting the index above the little finger.
  const stations=[
    [.137,.325,.213,.031,.029,.65,.09],
    [.119,.331,.224,.027,.024,.62,.14],
    [.104,.333,.235,.024,.021,.587,.18],
    [.093,.333,.243,.028,.021,.526,.258],
    [.08,.331,.25,.035,.021,.414,.367],
    [.067,.329,.258,.039,.019,.341,.438],
    [.057,.328,.262,.042,.015,.252,.55],
    [.045,.33,.264,.041,.011,.163,.608]
  ];
  function basis(a,b){
    return [V(sin(a)*cos(b),sin(b),cos(a)*cos(b)),V(-sin(a)*sin(b),cos(b),-cos(a)*sin(b))];
  }
  function palm(k,u,v){
    const [x,y,z,w,d,a,b]=stations[k],p=V(x,y,z),[U,W]=basis(a,b);
    const swell=k<3?.62:k===7?.201:.296;
    const thenar=.0041*g(k-4.5,1.31)*g(u-.53,.28);
    const knuckle=k===7?.0017*cos(u*4*PI):0;
    const across=u*w*(1-.122*v*v*(k<3?1:k===7?.07:.542));
    const depth=d*v*Math.sqrt(1-swell*u*u)+thenar*Math.max(0,v)+knuckle*v;
    p.x+=Math.max(0,k-4)*.0031*(u*u-.35*u);
    return p.addScaledVector(U,across).addScaledVector(W,depth+.0058*g(k-6.7,1.76)*u*u);
  }
  // Texture coordinates in the 8 by 2 wrist section. Corners are shared
  // even where a surface divides, and no hidden caps are left in the hand.
  const band=k=>{
    const ring=[];
    for(let i=0;i<=8;i++)for(let j=0;j<=2;j++){
      if(k<7&&j===1&&i!==0&&i!==8||k===7&&j===1&&i%2||k===4&&i===7&&j===2)continue;
      ring[3*i+j]=put(palm(k,i*.25-1,j-1),.086+(k===7?.09:0));
    }
    return (i,j)=>ring[3*i+j];
  };
  const around=(id,i=0,n=8)=>{
    const a=[id(i,1)];
    for(let j=i;j<=i+n;j++)a.push(id(j,0));
    a.push(id(i+n,1));
    for(let j=i+n;j>=i;j--)a.push(id(j,2));
    return a;
  };
  const sections=stations.map((_,k)=>band(k));
  faces.push(around(sections[0]).reverse());
  for(let k=0;k<7;k++){
    const a=around(sections[k]),b=around(sections[k+1]);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      if((k===3||k===4)&&(i===11||i===12))continue;
      faces.push([a[i],a[j],b[j],b[i]]);
    }
  }
  // At each joint the tendon on the back flattens and the fleshy pad on
  // the inside thickens. The final three loops form the rounded tip.
  function digit(first,line,radius,thumb,lean){
    let prev=first;
    const frame=t=>{
      const axis=line(t+.0005).sub(line(t-.0005)).normalize();
      const lateral=thumb?V(.46-.341*t,0,.98):basis(.158*(1-t),lean+.206*t)[0];
      const up=axis.clone().cross(lateral).normalize();
      const U=up.clone().cross(axis);
      return (u,v)=>line(t).addScaledVector(U,u).addScaledVector(up,v);
    };
    const sizes=[[thumb?.131:.148,thumb?.905:.938,.18],[.245,.928,.197],[.36,.928,.284],[.423,.947,.324],[.509,.878,.169],
      [.649,.811,.212],[.713,.846,.305],[.791,.8,.241],[.902,.719,.334],[.971,.482,.276],[1,.191,.258]];
    for(const [t,w,blush] of sizes){
      const row=[],p=frame(t),r=radius*w;
      for(let i=0;i<8;i++){
        const a=PI+i*PI/4,soft=sin(a),u=cos(a);
        const y=r*soft*((soft>0?1.146:1.014)+.109*g(t-.865,.123));
        row.push(put(p(r*u*1.061,y),blush));
      }
      loop(prev,row);prev=row;
    }
    faces.push(prev);
    if(nr)nails.push({frame,radius,thumb});
  }
  for(let j=0;j<4;j++){
    const knuckle=palm(7,(j-1.5)*.5,0);
    const p=[
      [[.039,.316,.238],[.027,.317,.239],[.02,.321,.24],[.014,.328,.241]],
      [[.031,.325,.255],[.019,.328,.256],[.01,.333,.257],[.004,.341,.258]],
      [[.03,.338,.273],[.018,.34,.274],[.0098,.346,.275],[.00454,.354,.276]],
      [[.036,.35,.291],[.024,.352,.293],[.014,.356,.296],[.008,.3657,.3]]
    ][j];
    const line=path([knuckle,...p]);
    digit(around(sections[7],j*2,2),line,[.00816,.0091,.00952,.00923][j],false,.604);
  }
  // The eight boundary vertices run anticlockwise around the thumb root.
  const root=[sections[4](6,2),sections[5](6,2),sections[5](7,2),sections[5](8,2),
    sections[4](8,2),sections[3](8,2),sections[3](7,2),sections[3](6,2)];
  digit(root,path([[.085,.359,.265],[.08,.371,.268],[.069,.38,.274],
    [.054,.385,.28],[.041,.39,.283]]),.0119,true,0);
  const surface=refine404(cage,faces,h?2:nr?1:0);
  const reflect=p=>{p.x*=s;return p;};
  if(s<0){
    for(let i=0;i<surface.data.length;i+=6)surface.data[i]*=-1;
    const idx=surface.indices;
    for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];
  }
  sculpt(surface,skin);
  for(const {frame,radius,thumb} of nails){
    grid(seg(14,8),seg(15,8),(u,t)=>{
      const d=.702+.218*t,w=.573*radius*(sin(PI*t)+.0001)**.265;
      const q=(u-.5)*2,a=(thumb?1.24:.347)+q*w/radius;
      const r=radius*(.887-.128*t*t);
      const p=frame(d)(r*sin(a),-r*cos(a));
      return [reflect(p),mix('ea8f7d','ffe2bf',.129+.244*sin(PI*t)+.33*f.smooth(.756,.9,t)),lip];
    });
  }
  if(lod>1)return;
  for(const [i,x] of [2.11,2.62,3.11].entries()){
    const at=t=>{
      const a=t*tau,j=Math.floor(x);
      const p=palm(j,cos(a),sin(a)).lerp(palm(j+1,cos(a),sin(a)),x-j);
      const mid=palm(j,0,0).lerp(palm(j+1,0,0),x-j);
      return reflect(mid.lerp(p,1.124));
    };
    sweep(at,i===1?.00437:.0017,i===1?c.king:c.sun,i===1?nacre:au,seg(39,22),seg(9,6));
    if(i!==1)chain(at,23,.00248,c.fine,au,4);
  }
}
// Convex brilliant. Each (radius, height) in 1/1000 of a figure unit is
// shared by the lapidary and the internal reflection path in devalight.js.
const maniProfile404=[[0,-41],[31,-16],[38,-5],[38,3],[34,16],[22,34],[9,47],[0,53]];
const maniFacets404=14;
function devaHands404(f){
  const {V,P,PI,tau,cos,sin,hue:c,grid,seg,part,mix,sweep,ring,ellipsoid,au,nacre,gem,far,nr,h}=f;
  part(12);
  for(const s of [-1,1])offeringHand404(f,s);
  // A cut mani is nested in two chased calyces. It is a modelling choice,
  // separate from the necklace explicitly described in the fourth passage.
  part(13);
  const heart=V(0,.408,.266);
  for(let i=0;i<(far?1:2);i++){
    const k=i?9:12;
    for(let j=0;j<k;j++){
      const a=tau*(j+.5*i)/k;
      const petal=(u,t,offset=0)=>{
        const b=.005+sin(PI*t)**.74,theta=a+(u-.5)*tau*1.39*b/k;
        const p=P(theta,.003+(.04+.0085*i)*t+.006*b+offset,
          -.0457+t*(i?.024:.045)-.0091*b*sin(u*PI)).add(heart);
        return p;
      };
      grid(seg(12,7,3,2),seg(14,7,4,2),(u,t)=>{
        const weight=(.006+sin(PI*t)**.64)*sin(u*PI);
        const col=i?mix('d17621','ffd672',t):mix('af1545','ff8e63',t);
        return [petal(u,t),mix(c.fine,col,Math.min(1,weight*1.64)),i?au:nacre];
      });
      if(nr){
        for(const edge of [.018,.98])
          sweep(t=>petal(edge,t,.00024),.00062,c.fine,au,seg(15,8),4);
        sweep(t=>petal(.5,.16+.757*t,.00044),t=>.00021+.00058*sin(PI*t),c.gold,au,seg(14,7),5);
      }
    }
  }
  f.lathe(heart,maniProfile404.map(([r,y])=>[Math.max(r,.001)*.001,y*.001]),
    nr?22:gem,nr?maniFacets404:seg(14,14,8,6),'08bec6');
  if(!far){
    ring(heart,.0384,.00138,c.fine,au,42,6);
    for(let i=0;i<7;i++){
      const a=tau*i/7;
      const prong=t=>{
        const p=maniProfile404;
        const v=3+t*2.7,m=Math.floor(v),k=v-m;
        const r=p[m][0]*(1-k)+p[m+1][0]*k;
        const y=p[m][1]*(1-k)+p[m+1][1]*k;
        return P(a,.001*(r+.144),y*.001).add(heart);
      };
      sweep(prong,t=>.00111-.00059*t,c.sun,au,seg(14,9,6),5);
      if(nr){
        ellipsoid(prong(.806),.0019,.00244,c.ivory,nacre,8,6);
        ellipsoid(P(a,.0386,0).add(heart),.00232,.00249,c.sun,au,8,6);
        if(h)for(let j=1;j<7;j++){
          const th=a+tau*j/49;
          ellipsoid(P(th,.0384,.001).add(heart),.00123,.0014,c.ivory,nacre,7,5);
        }
      }
    }
    ellipsoid(heart.clone().add(V(0,.053,0)),.00326,.0041,c.ivory,nacre);
  }
}
