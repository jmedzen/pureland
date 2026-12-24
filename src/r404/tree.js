// T0360 gives a cyclic order for all seven organs. One register per row,
// including the cool lapis leaves and clear flowers of the contemplation tree.
const stones404=['紫金','白銀','琉璃','水精','珊瑚','瑪瑙','硨磲'];
// Linear reflectance limits. This small palette is shared by the vertex
// program, the Metal baker, and the editable model export.
const pigment404=[
  [[.839,.146,.009],[1.,.583,.119]],
  [[.402,.446,.493],[1.,.957,.873]],
  [[.001,.032,.407],[.007,.501,1.]],
  [[.438,.516,.691],[1.,.949,.821]],
  [[.701,.016,.027],[1.,.194,.097]],
  [[.436,.017,.028],[1.,.214,.183]],
  [[.595,.384,.196],[1.,.921,.667]]
];
const schemes404=[5,6,3,1,2,0,4];
const sequence404=row=>Array.from({length:7},(_,part)=>stones404[(part+schemes404[row%7])%7]);
// Interpolate across a material boundary before wrapping the palette.
// This also handles the nacre-to-gold transition on the inner court tree.
function tintStone404(rgb,at,organ,phase,axis=null){
  const floor=Math.floor(organ),u=organ-floor;
  const f=u*u*(3-2*u);
  const code=(floor+phase)%7,next=(code+1)%7;
  const [a,b]=pigment404[code],[c,d]=pigment404[next];
  const y=rgb[at]*.24+rgb[at+1]*.68+rgb[at+2]*.08;
  const depth=Math.min(1,Math.sqrt(y)*(organ===4?1.23:1.047));
  for(let i=0;i<3;i++){
    const x=a[i]+(b[i]-a[i])*depth;
    rgb[at+i]=x+(c[i]+(d[i]-c[i])*depth-x)*f;
  }
  if(organ===4&&axis){
    const accent=axis.getW(at/3);
    if(code===2)rgb.set([.002,.028+.545*accent,.607+.385*accent],at);
    if(code===5)rgb.set([.354+.56*accent,.012,.712-.448*accent],at);
  }
  return (Math.round(organ)+phase)%7;
}
// 《無量壽經》卷上 · 行、莖、枝、葉、華、實。
// All scales share these control points. Diametrically opposite arms are exact
// rotations. Each pair of shoots is mirrored about its parent, down to the leaf stalk.
function courtRows404(){
  const rows=[],{x:X,z:Z}=courtSite404;
  // Round the tree court, inside its own block between the four gold roads.
  for(const s of [-1,1]){
    for(const x of [-33,-12,12,33])rows.push([X+x,.01,Z+s*39,1.193,0,0]);
    for(const z of [-19.5,0,19.5])rows.push([X+s*33,.01,Z+z,1.193,0,0]);
  }
  // Two files along the eastern gold road, twenty-four metres apart each way.
  // The other twelve trees of these files come from the seven rows: see rows.js.
  for(let i=0;i<4;i++)rows.push([276,.01,-36+24*i,1.193,0,[2,6,4,3][i]]);
  for(const [i,z] of [60,84].entries())for(const x of [252,276])rows.push([x,.01,z,1.193,0,[5,2][i]]);
  return rows;
}
function treeForm404(T,lod,sandal=false) {
  // Low-detail trees and the offline high-resolution source use the
  // original generator. Only the two close levels have quad equivalents.
  if(!sandal&&lod<2&&typeof grove408!=='undefined'&&grove408)return grove408.form(lod);
  const f=atelier404(T);
  const {V,P,PI,tau,cos,sin,mix,part,cubic,lathe,grid,brilliant,ellipsoid,bead,ring,sweep,geometry,
    au,crystal,silk,nacre,twig,gold,bright,snow}=f;
  const fine=lod===0,mid=lod<2,far=lod===3, fruit=[],branches=[],pairs=[];
  // The middle tier is present in both the full and compact orchards.
  // Cache its actual sockets and faceted leaf envelopes once per species.
  const sockets=lod===1?[]:null,leaves=lod===1?[]:null;
  const vein='ffc246';
  const organ=id=>part(id);
  const stem=framework404(f,lod);
  f.framework(stem);
  // T0365 · 七寶花葉. A broad, double-sided cut jewel hangs from each
  // paired socket. The crown, pavilion and polished girdle replace the
  // folded membrane and veins of an ordinary leaf.
  let cutCount=0;
  function leaf(base,a,len,fall,roll,swing,tip){
    organ(4);
    const spine=P(a,len,fall*.841),long=spine.length();
    const Y=spine.normalize(),X=P(a+PI/2,1).applyAxisAngle(Y,roll*.84);
    const unit=long*.5/long404;
    const center=base.clone().addScaledVector(Y,unit*long404);
    if(leaves)leaves.push(center.x,center.y,center.z,unit,X.x,X.y,X.z,Y.x,Y.y,Y.z);
    const tint=(1+cos(cutCount*2.39996+tip*3.5))*.5;
    cutCount++;
    const colour=mix('4881f9','9bfffe',.18+.45*tint);
    brilliant(center,X,Y,unit,colour,.217,tint,lod);
    if(fine){
      part(-1);
      const p=base.clone().addScaledVector(Y,unit*.102);
      // A fitted, scalloped gold cap under the proximal step.
      const Z=X.clone().cross(Y);
      grid(8,2,(u,t)=>{
        const q=tau*u;
        const size=unit*(.116+.396*Math.sin(.56*PI*t));
        const w=p.clone().addScaledVector(X,cos(q)*size).addScaledVector(Z,sin(q)*size*.511);
        w.addScaledVector(Y,unit*(t*(.343+.103*cos(4*q))-.227));
        return [w,mix(gold,bright,t),au,.217];
      },true);
    }
  }
  function flower(q,a,size,hang){
    part(-1);
    const petals=fine?10:mid?9:6;
    const center=q.clone();
    fruit.push(center);
    if(sockets)sockets.push({center,a,size});
    if(hang&&mid){
      const top=q.clone().add(V(0,.58,0));
      sweep(t=>q.clone().lerp(top,t),.012,vein,au,1,5);
      for(let i=1;i<=4;i++)bead(q.clone().lerp(top,i/5),.033,.041,i%2?bright:snow);
    }
    // Overlapping, thinner outer petals curl out under the narrower inner
    // whorl. The red vessel remains visible between the tips from below.
    organ(5);
    for(let layer=0;layer<(fine?2:1);layer++)for(let i=0;i<petals;i++){
      const phi=a+(i+.5*layer)*tau/petals;
      const base=layer?'e7a650':'bc6c3f',tip=hang?'fff1d9':layer?'ffe29d':'fff8e8';
      grid(fine?8:mid?2:1,fine?10:mid?4:2,(u,t)=>{
        const x=2*u-1,s=sin(PI*t),b=.004+s**.631;
        const p=P(phi+.149*t,.041+t*(.37-.117*layer),
          t*(.176+layer*.113)-(.133-.044*layer)*s+.064*x*x*b-.053*t**6+.012*b*x*sin(PI*3*t)).add(P(phi+PI/2,x*(.122-.027*layer)*b));
        return [p.multiplyScalar(size).add(q),mix(base,tip,Math.min(1,.17+t+.07*x*x)),silk,.046*t];
      });
    }
    // The fruit is seated in the flower. A round belly narrows to the lip of
    // Indra's vessel. The stem, sepals, mounts and fruit share the same axis.
    part(-1);
    if(mid){
      lathe(q,[[.018,-.098],[.057,-.087],[.121,-.059],[.158,-.023],[.128,.016],[.068,.065],[.012,.084]]
        .map(([r,y])=>[r*size,y*size]),au,fine?32:10,vein,.112,8);
    }
    if(fine)for(let k=0;k<16;k++){
      part(-1);
      const a0=a+k*PI/8;
      const stamen=t=>P(a0+.21*t,(.079+.099*t)*size,(.173*t+.077*t*t)*size).add(q);
      sweep(stamen,.0041*size,gold,au,4,3);
      bead(stamen(1),.011*size,.021*size,bright,au);
    }
    organ(6);
    const fruitStone=hang?'c45a3c':'db552f',rim='db632b';
    if(mid){
      const rows=[[.016,.052,'7c3433'],[.088,.07,'8b3328'],[.124,.125,fruitStone],[.132,.185,fruitStone],
        [.119,.237,fruitStone],[.084,.296,rim],[.047,.331,fruitStone],[.047,.373,fruitStone],
        [.063,.397,rim],[.057,.411,rim],[.015,.418,'ffdf9d']];
      lathe(q,rows.map(([r,h,c])=>[r*size,h*size,c]),crystal,fine?20:8,rim,.018,8);
      if(fine) {
        part(-1);
        for(const [r,y] of [[.079,.069],[.049,.348],[.062,.4]])ring(q.clone().add(V(0,y*size,0)),r*size,.008*size,bright,au,20,4);
        ellipsoid(q.clone().add(V(0,.423*size,0)),.038*size,.048*size,snow,nacre,10,6);
        for(let j=0;j<8;j++){
          const f=a+j*PI/4;
          sweep(t=>P(f+.098*sin(PI*t),(.078+.064*sin(PI*t)-.029*t)*size,(.067+.28*t)*size).add(q),
            .004*size,bright,au,9,4);
          bead(P(f,.125*size,.133*size).add(q),.014*size,.021*size,snow);
        }
      }
    }else bead(q.clone().add(V(0,.183*size,0)),.15*size,.21*size,fruitStone,crystal);
  }
  function spray(path,a,scale,shade,exterior) {
    organ(3);
    if(!far)sweep(path,t=>scale*(.038-.034*t),t=>mix(vein,bright,t),twig,fine?9:4,fine?7:3);
    const cnt=[3,3,2,1][lod];
    for(let i=0;i<cnt;i++){
      const u=(i+.5)/cnt, t=.045+.837*u, q=path(t),pair=[];
      for(const sign of [-1,1]){
        const angle=a+sign*(1.18-.58*u), reach=(.473+.219*sin(u*PI))*scale;
        const base=q.clone().add(P(angle,.105*scale,.048*scale));
        pair.push(base);
        organ(3);
        if(fine)sweep(t=>q.clone().lerp(base,t),.01*scale,vein,au,1,4);
        const s=reach*(far?1.39:mid?.921:1.024);
        leaf(fine?base:q,angle,s,
          (.254-.592*u-(exterior?.253:0))*scale,sign*(.585-.301*u),.38,.65);
      }
      pairs.push([q,...pair]);
    }
    if(!far)leaf(path(.85),a,.79*scale,(exterior?-.51:-.16)*scale,.03,.48,.47);
  }
  // Each successive whorl nests between the arms below. Keep light between
  // the galleries, a broad lower spread and a compact rounded crown.
  for(const {j,k,a,A,end,R,y,s,b,shoots} of stem.arms){
      branches.push([j,k,A,end]);
      for(const {fork,az,sign} of shoots){
        const spray1=cubic(fork(.786),P(az,R+.111*s,y+.294*s),P(az,R+.607*s,y+.064*s),P(az,R+.963*s,y-.407*s));
        spray(spray1,az,.953*s,(j+k)%2,true);
        if(j<3&&!far){
          const plume=cubic(fork(.512),P(az+sign*.066,R*.935,y-.244*s),P(az+sign*.077,R*1.116,y-.41*s),P(az+sign*.088,R*1.17,y-.954*s));
          spray(plume,az+sign*.091,s*.771,(j+k+1)%2,true);
        }
        if(j<4){
          const spray2=cubic(fork(.29),P(az,R*.71,y+.21*s),P(az,R*.78,y+.66*s),P(az,R*.83,y+.81*s));
          spray(spray2,az,s*.81,(j+k+1)%2,false);
        }
      }
      const middle=cubic(b(.638),P(a,R*.754,y+.132*s),P(a,R*.774,y+.61*s),P(a,R-.437*s,y+.863*s));
      spray(middle,a,s*.82,j%2,false);
      if(j<4 && !far)flower(end.clone().add(P(a,0,sandal?-.58:0)),a,s*(sandal?.842:1.226),sandal);
      if(j<3&&!far){
        const fan=cubic(b(.4),P(a,R*.45,y+.1*s),P(a,R*.51,y+.46*s),P(a,R*.57,y+.55*s));
        spray(fan,a,s*.72,(j+1)%2,false);
      }
  }
  if(!far)flower(V(0,8.88,0),0,.91,false);
  part(-1);
  if(!sandal&&mid){
    // Seven nested scalloped pearl meshes follow the changing profile, rather
    // than crossing the crown at independent rotations.
    function knot(i,u){
      const a=(i+.5)*tau/16;
      return P(a,[5.126,5.024,4.65,4.056,3.52,2.464,1.132][u],
        [3.864,4.979,6.248,7.196,8.035,8.906,9.623][u]);
    }
    for(let i=0;i<16;i++)for(let layer=0;layer<7;layer++){
      const p=knot(i,layer),q=knot(i+1,layer);
      const strand=t=>p.clone().lerp(q,t).add(V(0,-4*t*(1-t)*(.367-.037*layer),0));
      sweep(strand,fine?.008:.012,bright,au,fine?10:4,3);
      if(layer<6){
        const next=knot(i,layer+1);
        sweep(t=>p.clone().lerp(next,t).add(P((i+.5)*tau/16,.145*sin(PI*t))),.009,gold,au,4,3);
      }
      const n=fine?14-layer:4;
      for(let j=0;j<n;j++){
        const r=j?.024:.054;
        if(fine)ellipsoid(strand(j/n),r,r,j?snow:bright,nacre,j?7:12,j?4:7);
        else bead(strand(j/n),r,r,j?snow:bright);
      }
      if(layer===6&&i%2===0){
        const end=V(0,9.817,0);
        sweep(t=>p.clone().lerp(end,t).add(V(0,.126*sin(t*PI))),.009,vein,au,8,4);
        if(i===0)ellipsoid(end,.092,.128,snow,nacre,12,8);
      }
      if(layer===0){
        // The pendant hangs from a jewelled stem which meets the last fork.
        const a=(i+.5)*tau/16;
        sweep(t=>p.clone().lerp(P(a,4.138,4.405),t).add(V(0,.104*sin(t*PI))),.019,gold,au,8,5);
        const tip=p.clone().add(V(0,-.696,0));
        sweep(t=>p.clone().lerp(tip,t),.012,bright,au,1,4);
        for(let j=1;j<6;j++)bead(p.clone().lerp(tip,j/6),.033,.036,snow);
        lathe(tip,[[.003,-.169],[.053,-.093],[.074,-.019],[.064,.067],[.022,.158]],crystal,fine?16:6,'2dbb9f');
        if(fine){
          lathe(tip,[[.116,.127],[.079,.169],[.042,.251],[.013,.257]],au,16,bright,.051,8);
          ring(tip.clone().add(V(0,.136)),.109,.012,gold,au,16,4);
          for(let k=0;k<8;k++)bead(P(k*PI/4,.097,.103).add(tip),.014,.025,snow,nacre);
        }
        if(fine)ring(tip,.067,.008,gold,au,12,4);
      }
    }
  }
  const g=geometry();
  if(sockets)g.userData.fruit404={sockets,leaves:new Float32Array(leaves)};
  g.userData.framework={vertices:stem.count,triangles:stem.indices.length/3,joins:stem.joins,
    branches:branches.length,forks:stem.forks.length,subdivisions:stem.levels};
  return {g,fruit,branches,pairs};
}
