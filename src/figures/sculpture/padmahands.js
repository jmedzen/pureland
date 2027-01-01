// The two gestures in the walking study use the same landmarks as the sleeves.
// Work in the front elevation (rows increase downwards) and the +Z profile.
function padmaHands404(f){
  const {T,V,part,grid,path,profile,g,smooth,mix,cos,sin,PI,tau,seg,h,nr,far,skin,lip,au,nacre,gem,hue:c}=f;
  const {abs,max,sqrt}=Math,unit=1/1246,blue=f.padma?.blue;
  const Q=(x,j,z)=>V(x,1418-j,z),metre=p=>p.clone().multiplyScalar(unit);
  const curve=rows=>path(rows.map(p=>p.isVector3?p:Q(...p)));
  const tangent=(line,t)=>line(t+.0001).sub(line(t-.0001)).normalize();
  const wrist=[Q(-91,628,151),Q(84,722,143)];
  const axes=[Q(-105,666,123),Q(123,703,103)].map((v,i)=>wrist[i].clone().sub(v).normalize());
  // Register the second study without scaling the fingers. At the wrist
  // rotate the whole cross section into the new axis of the forearm.
  function poseAt(id){
    if(!blue)return p=>p;
    const base=wrist[id],palm=id?Q(76,737,143):Q(-102,633,151);
    const next=id?Q(116,718,103):Q(-114,672,123);
    const rotation=new T.Quaternion().setFromUnitVectors(axes[id],palm.clone().sub(next).normalize());
    return p=>{
      const x=p.x,j=1418-p.y,z=p.z,d=p.clone().sub(base),t=smooth(7,29,d.dot(axes[id]));
      const q=d.clone().applyQuaternion(rotation).lerp(d,t).add(palm);
      if(!id){
        const extend=smooth(621,538,j);
        q.x-=(1.18+3.62*g(x+107,8.91))*extend;
        q.y+=9.11*extend;q.z+=2.64*extend;
      }else{
        const tip=smooth(49,4,x);
        q.x+=tip*(1.27+2.66*smooth(198,214,z));
        q.y-=smooth(60,19,x)*(9*smooth(181,206,z)-5.54*smooth(189,167,z))+2.36*smooth(750,768,j);
      }
      return q;
    };
  }
  const girth=profile([[0,1],[.087,.963],[.274,.897],[.382,.94],[.506,.866],[.618,.821],
    [.683,.855],[.779,.801],[.865,.764],[.927,.672],[.973,.444],[1,.132]]);
  const stations=h?[.086,.177,.278,.344,.389,.431,.491,.569,.629,.682,.721,.789,.862,.912,.956,.984,1]:
    nr?[.099,.236,.32,.393,.457,.574,.679,.761,.859,.93,.979,1]:
    far?[.244,.489,.728,.932,1]:[.129,.293,.4,.539,.685,.821,.943,1];
  // A single closed control cage per hand. The four webs share vertices
  // with the finger roots and a fifth loop leaves the side of the palm.
  function hand(id){
    const raised=id===0,side=raised?1:-1,A=axes[id],centre=wrist[id],posePoint=poseAt(id);
    const U=raised?V(-1,.046,.376):V(-.67,.34,-.745);
    U.addScaledVector(A,-U.dot(A)).normalize();
    const W=A.clone().cross(U);
    // Centre, half-span from the radial edge to the little finger, half-depth.
    const base=(offset,r)=>{
      const p=centre.clone().addScaledVector(A,offset);
      return [p.x,1418-p.y,p.z,...U.clone().multiplyScalar(r).toArray(),...W.clone().multiplyScalar(r*.984).toArray()];
    };
    const rows=[base(-4.2,15.64),base(-.92,17.04),base(3.16,17.29),...(raised?[
      [-88.3,619.1,157.3,-17.9,.65,6.4,3.45,-8.33,13.56],
      [-85.8,611.4,162.1,-19.64,.49,7.64,4.5,-7.15,12.34],
      [-84.6,602.3,166.2,-21.04,-.82,8.58,4.45,-5.81,11.29],
      [-84.9,594.5,169.4,-21.61,-1.5,9.26,4.81,-4.02,10.43],
      [-86.7,586.4,172.1,-22.04,-2.28,9.64,4.64,-2.98,9.28],
      [-88.8,578.9,173.4,-22.31,-2.71,10.67,4.16,-2.01,8.24],
      [-90.1,573.1,174.2,-22.54,-2.45,11.31,3.44,-1.48,6.74]
    ]:[
      [77.4,724.7,149.1,-11.19,6.72,-13.11,-.17,-14.07,-7.08],
      [71.4,727.2,154.4,-11.57,7.77,-15.56,.54,-12.64,-6.22],
      [64.9,730.1,158.8,-11.52,8.57,-17.32,1.38,-11.91,-5.57],
      [58.7,733.3,162.3,-11.16,9.01,-19.09,1.89,-10.96,-5.54],
      [53.1,736.6,164.9,-10.37,9.38,-20.13,2.17,-9.58,-5.32],
      [48.2,739.8,166.7,-10.93,9.11,-20.86,1.61,-8.21,-4.51],
      [43.8,742.4,168.5,-10.47,6.82,-20.91,1.65,-6.39,-3.52]
    ])];
    const slot=5,last=rows.length-1,points=[],faces=[],beds=[];
    const put=(p,col)=>points.push([unit*p.x,unit*p.y,unit*p.z,...col])-1;
    function station(j,u,v){
      const [x,y,z,ux,uy,uz,vx,vy,vz]=rows[j],end=j===last;
      const s=u*(1-v*v*(j<=2?.163:end?.023:.098));
      const d=v*sqrt(1-(j<=2?.703:end?.082:.458)*u*u);
      const pad=side*(5.74*g(j-5.2,1.53)*g(u+.51,.398)+3.02*g(j-6,2.48)*u*u);
      const ridge=.688*g(j-8,1.8)*cos((4*u+1)*PI);
      const r=d+(pad+v*ridge)/(j>7?9:15);
      const curl=(end?2.42:0)*(1-u*u);
      const p=Q(x+s*ux+r*vx-(raised?0:curl),y-s*uy-r*vy-(raised?curl:0),z+s*uz+r*vz);
      return p;
    }
    const edges=raised?[
      [-69,619,155],[-65,612,161],[-62.8,602.5,168.4],[-66.7,594.8,166.9],
      [-72.1,588.3,164.8],[-70.7,578.3,163.8],[-68,570.6,162.9]
    ]:[
      [89.2,723.2,162.5],[81.5,720,169.4],[75.4,719,177.8],[67.2,723,178.3],
      [59.5,731.4,178.5],[55.8,742.5,180.9],[52.5,751.1,190.4]
    ];
    function seat(j,u,v){
      const p=station(j,u,v);
      if(j<3||u>0)return p;
      const reach=smooth(0,-1,u);
      const face=raised?V(.7,-4.23,8.3):V(.23,-7.91,-1.06);
      const target=Q(...edges[j-3]).addScaledVector(face,v);
      if(!raised&&j>=4){
        const bow=g(j-6.09,1.82)*max(0,v+.27);
        target.addScaledVector(V(5.21,-4.11,-.75),bow);
      }
      return p.addScaledVector(target.sub(station(j,-1,v)),reach*(j<=7?1:j===8?.86:0));
    }
    function border(id,a=0,b=8){
      const ring=[id(a,1)];
      for(let i=a;i<=b;i++)ring.push(id(i,0));
      ring.push(id(b,1));
      for(let i=b;i>=a;i--)ring.push(id(i,2));
      return ring;
    }
    function join(a,b,cut=false){
      for(let i=0;i<a.length;i++){
        const k=(i+1)%a.length;
        if(cut&&(!i||!k))continue;
        faces.push([a[i],a[k],b[k],b[i]]);
      }
    }
    const rings=rows.map((row,j)=>{
      const ids=[];
      for(let i=0;i<=8;i++)for(let k=0;k<3;k++){
        if(k===1&&(j===last?i%2:i!==0&&i!==8)||j===slot+1&&!i&&k===1)continue;
        const u=i/4-1,v=k-1;
        const flush=.045+.111*g(j-last,1.41)+.116*g(j-5,1.83)*g(u+.57,.5)*max(0,v*side);
        const crease=.173*g(j,1.63)+.073*g(j-last,.93)*cos(2*PI*u)**4;
        ids[i*3+k]=put(seat(j,u,v),mix(mix(c.peach,'f38666',flush),'a45239',crease));
      }
      return (i,k)=>ids[i*3+k];
    });
    faces.push(border(rings[0]).reverse());
    for(let j=0;j<last;j++)join(border(rings[j]),border(rings[j+1]),j===slot||j===slot+1);
    function digit(root,line,span,w,b,thumb=false){
      const axis=tangent(line,0),base=span.clone().addScaledVector(axis,-span.dot(axis)).normalize();
      function frame(t){
        const d=tangent(line,t),p=line(t);
        const X=base.clone().applyQuaternion(new T.Quaternion().setFromUnitVectors(axis,d)),Y=d.clone().cross(X);
        const r=girth(t)[0]*(far?.972:1),knuckle=g(t-.389,.057)+.71*g(t-.679,.047);
        return (a,scale=1)=>{
          const x=cos(a),y=sin(a),flesh=max(0,y*side),back=max(0,-y*side);
          const pad=1+.163*flesh*g(t-.86,.162)+.062*back*knuckle
            -(.029+.036*flesh)*g(t-.438,.027)-.042*g(t-.636,.026);
          return p.clone().addScaledVector(X,w*x*r*scale*(1+.051*knuckle)).addScaledVector(Y,b*y*r*scale*pad);
        };
      }
      const offset=nr?faces.reduce((sum,f)=>sum+f.length,0):0;
      let prev=root;
      for(const t of stations){
        const at=frame(t),blush=.097+.125*g(t-.387,.072)+.096*g(t-.677,.061)+.263*g(t-.962,.167);
        const ring=Array.from({length:8},(_,i)=>{
          const a=PI+i*PI/4,shade=.114*cos(a)**4*(1-smooth(.32,.831,t));
          let point=at(a);
          if(thumb&&t<.31){
            const p=points[root[i]];
            const surface=V(p[0]/unit,p[1]/unit,p[2]/unit).addScaledVector(axis,t*52);
            point.lerp(surface,1-smooth(0,.31,t));
          }
          const fold=(.075*g(t-.439,.026)+.053*g(t-.632,.023))*max(0,side*sin(a));
          return put(point,mix(mix(c.peach,'f18069',blush+shade),'af5b48',shade+fold));
        });
        join(prev,ring);prev=ring;
      }
      faces.push(prev);
      if(nr)beds.push({frame,thumb,offset});
    }
    // The right thumb and bent index enclose a little space. The two long
    // fingers draw back in profile, the little finger opens independently.
    const pose=raised?[
      [[-74.5,562.4,166],[-74.5,554.9,170.2],[-74.76,550.9,177.2],[-72.8,550.5,184.3],
       [-68.2,552,190.5],[-63.6,555.4,194.9],[-60.5,557.4,198.2]],
      [[-86.2,559.9,171.8],[-86.2,547.9,172.9],[-83.6,538.2,175.3],
       [-81.2,527.4,180.8],[-81.3,518.6,185.2],[-82.5,512.1,187.5]],
      [[-97.1,560.6,179.8],[-97.4,548.3,181.3],[-95.6,539.3,185.3],
       [-92.1,530.8,191.2],[-91.3,524.4,194.4],[-91.5,520.4,196.1]],
      [[-108.1,565.4,186.1],[-108.6,557.7,187.3],[-107.4,550.6,191.4],
       [-106.5,543.7,197.1],[-106.7,538.7,200.1],[-107.5,534.5,201.6]]
    ]:[
      [[43.41,754.1,192.1],[34.5,760.5,200.7],[24.8,764.5,205.6],[15.6,765.1,208.8],
       [7.1,764.1,210.8],[1.7,765.2,212.2],[-2.2,767.8,212.6]],
      [[34.7,750.4,179.8],[25.2,754.1,184.2],[17.1,755.2,187.6],[10.2,752.3,189.1],
       [4.7,747.4,190.8],[-.2,744.3,191.2],[-3.3,744.6,191.5]],
      [[30.3,744.8,167],[22.3,747.4,172.9],[15.7,746.8,176.9],[10.9,743.3,178.5],
       [7.5,738.8,179.1],[3.4,736.7,179.4]],
      [[27.4,739.8,154.1],[21.4,741,158.8],[16.5,739.6,162.8],[13,735.9,165.2],[10.2,733.5,166.9]]
    ];
    for(let i=0;i<4;i++){
      const u=i*.5-.75,p=seat(last,u,0),span=seat(last,u+.25,0).sub(seat(last,u-.25,0));
      digit(border(rings[last],2*i,2*i+2),curve([p,...pose[i]]),span,
        [5.93,5.98,5.67,4.87][i],[6.51,6.43,5.99,5.23][i]);
    }
    const [a,b,d]=rings.slice(slot,slot+3);
    const thumb=raised?[[-66.6,594.2,167.8],[-62,587.2,171.8],[-60.8,580.6,177.7],
      [-60.6,573.5,182.1],[-59.13,566.6,185.38],[-58.42,560.75,187.81],[-57.49,554.56,189.09]]:
      [[67.7,723.2,178.5],[62.2,721.8,187.9],[54.1,723.3,188.5],[46,726,187.7],
       [37.1,730.1,190.52],[29.5,733.5,194.47],[23.2,735.6,196.66],[17.3,736.6,199.06]];
    digit([a(0,1),a(0,0),b(0,0),d(0,0),d(0,1),d(0,2),b(0,2),a(0,2)],
      curve(thumb),seat(slot+2,-1,0).sub(seat(slot,-1,0)),7.78,7.35,true);
    const mesh=refine404(points,faces,h?2:nr?1:0),aSkin=mesh.data;
    if(blue||raised&&nr)for(let i=0;i<aSkin.length;i+=6){
      const p=V(aSkin[i],aSkin[i+1],aSkin[i+2]).multiplyScalar(1246);
      if(raised&&nr){
        // The transverse and thenar folds follow the cup of the palm.
        const j=1418-p.y,x=p.x+87,mask=smooth(564,575,j)*smooth(628,617,j)*
          smooth(169.5,177,p.z+.32*x+.184*(j-590))*smooth(21,14,abs(x));
        if(mask>0){
          const cleft=g(x+1.82+.151*(j-608)-.0187*(j-604)**2,1.73)*g(j-603,14);
          const fold=g(j-578+.342*x+.0087*x*x,1.14)*g(x+4.23,12.9)
            +.78*g(j-589+.455*x-.007*x*x,1.23)*g(x-1.69,10.9);
          p.z+=mask*(3.48*g(x-11.8,8.74)*g(j-605,14.4)-2.72*g(x+2.1,10.93)*g(j-596.3,9.38)
            +1.53*g(x+14.2,8.92)*g(j-604.3,14.6)-.731*cleft-.42*fold);
          const tone=mask*(.135*cleft+.136*fold+.057*g(j-590,18));
          aSkin[i+3]*=1-.284*tone;aSkin[i+4]*=1-tone;aSkin[i+5]*=1-tone;
        }
      }
      const q=posePoint(p);
      aSkin[i]=unit*q.x;aSkin[i+1]=unit*q.y;aSkin[i+2]=unit*q.z;
    }
    f.sculpt(mesh,skin);
    // Project the bed onto the actual refined phalanx. Each subdivision
    // orders its four child quads by the original corners. In those local
    // frames the same continuous UV reaches the corresponding triangle.
    function bed(offset,t,angle){
      const around=(angle/PI*4+12)%8,i=Math.floor(around),j=stations.findIndex(v=>v>=t);
      let u=around-i,v=(t-stations[j-1])/(stations[j]-stations[j-1]);
      let at=offset+4*(8*j+i);
      for(let level=0;level<(h?2:1);level++){
        const quadrant=v<.5?(u<.5?0:1):(u<.5?3:2);
        at=(level?4*at:at)+quadrant;
        for(let turn=0;turn<quadrant;turn++)[u,v]=[v,1-u];
        u*=2;v*=2;
      }
      const vertex=i=>V().fromArray(aSkin,6*mesh.indices[at*6+i]);
      return vertex(0).multiplyScalar(1-max(u,v)).addScaledVector(vertex(u>=v?1:5),abs(u-v))
        .addScaledVector(vertex(2),Math.min(u,v));
    }
    for(const {frame,thumb,offset} of beds){
      grid(seg(10,5),seg(12,7),(s,t)=>{
        const start=thumb?.724:.752,phase=start+t*(.937-start),v=2*s-1;
        const w=(.0003+sin(PI*t))**.267,angle=-side*(thumb?2.13:PI*.5)+v*w*.684;
        const at=frame(phase),normal=at(angle).sub(at(angle,0)).normalize();
        const p=bed(offset,phase,angle).addScaledVector(normal,unit*(.249*(1-v*v)*w-.056));
        const colour=mix('dd826f','fff3dc',.37+.164*sin(PI*t)+.371*smooth(.791,.916,t));
        return [p,colour,lip];
      });
    }
  }
  // One cast bangle. Narrow polished edges rise from a chased gold band,
  // with the darker recess on the wrist side and no loose fittings.
  function bangle(id){
    const A=axes[id],C=wrist[id],posePoint=poseAt(id);
    const X=V(0,0,1).addScaledVector(A,-A.z).normalize(),Y=A.clone().cross(X);
    const half=h?[[16.21,0,c.amber],[16.23,2.36,c.gold],[16.72,3.11,c.sun],
      [18.12,3.51,c.fine],[19.83,3.43,c.sun],[20.71,3.03,c.gold],[21,2.54,c.fine],
      [20.85,2.08,c.sun],[20.48,1.81,c.amber],[21.08,1.47,c.gold],[21.54,.81,c.sun]]:
      nr?[[16.18,0,c.amber],[16.27,2.95,c.gold],[18.96,3.49,c.fine],
        [20.74,2.83,c.sun],[20.56,1.91,c.amber],[21.46,1.05,c.sun]]:
      far?[[15.9,0,c.amber],[19,3.57,c.sun]]:[[16.04,0,c.amber],[17.2,3.36,c.gold],
        [20.7,3.04,c.fine]];
    const rows=[...half.map(([r,z,col])=>[r,-z,col]),[21.68,0,c.fine],...half.reverse()];
    grid(seg(72,40,22,12),rows.length-1,(u,v,i,j)=>{
      const [r,z,col]=rows[j],a=tau*u,mark=r>21&&h?(.11+.14*cos(12*a)*cos(1.9*z)):0;
      const p=C.clone().addScaledVector(A,z).addScaledVector(X,(r+mark)*cos(a)).addScaledVector(Y,(r+mark)*sin(a));
      return [metre(posePoint(p)),col,au];
    },true);
  }
  part(12);
  hand(0);hand(1);bangle(0);bangle(1);
  part(13);
  const root=blue?Q(91,646,155):Q(69.8,647.6,153.4);
  // The stem passes between the index and middle fingers, with the thumb
  // resting on its near side. Its cut end is a small bevel, not an open tube.
  const stalk=profile(blue?[
    [643,92,155,4.48],[660,86,157,3.74],[678,75,162.3,3.61],[695,58,169.2,3.62],
    [713,39,176.4,3.53],[732,24.8,183.5,3.47],[750,14.7,186.46,3.49],
    [760,10.4,191.23,3.46],[773,6.44,197.35,3.51],[787,1.73,201.64,3.49],
    [801,-2.53,205.1,3.46],[816,-4.97,207.3,3.51],[825,-6.17,208.3,3.64]
  ]:[
    [644,70.55,153.2,4.68],[657,66.11,154.6,3.77],[673,60.63,157.6,3.54],
    [693,48.9,165.7,3.44],[710,36.8,174.8,3.41],[722,27.6,181.9,3.39],
    [735,20.35,188.24,3.37],[747,15.15,194.27,3.31],[756,12.4,198.57,3.29],
    [765,9.7,202.08,3.32],[785,5.5,206.2,3.36],[800,4.66,208.84,3.46],[812,5.28,209.7,3.51]
  ]);
  const top=blue?643:644,end=blue?824:811;
  const track=j=>{const [x,z]=stalk(j);return Q(x,j,z);};
  const cuts=seg(46,25,15,10);
  grid(seg(14,10,7,5),cuts+2,(u,t,i,k)=>{
    const j=top+(end-top)*Math.min(k,cuts)/cuts-(k===cuts?1.29:0);
    const p=track(j),d=track(j+.1).sub(track(j-.1)).normalize(),X=V(0,0,1).cross(d).normalize(),Y=d.clone().cross(X);
    const a=tau*u,flute=cos(6*a+t*4.28),r=stalk(j)[2]*(1+.016*flute)*(k>cuts?k===cuts+1?.767:.014:1);
    p.addScaledVector(d,-.639*r*cos(a+.17)*smooth(cuts-3,cuts,k));
    const edge=.371+.149*cos(a+1)+.12*flute+.126*t;
    const hue=k>cuts?mix('648139','e6e886',k===cuts+1?.41:.81):mix('1c633e','bfcb60',edge);
    return [metre(p.addScaledVector(X,r*cos(a)).addScaledVector(Y,r*sin(a))),hue,nacre];
  },true);
  // The open lotus inclines towards the visitor. In the companion drawing
  // the unopened flower inclines outwards, gathering its tips over the axis.
  const Y=V(...blue?[.326,1,.145]:[.097,1,.345]).normalize();
  const X=Y.clone().cross(V(0,0,1)).normalize(),Z=X.clone().cross(Y);
  const flower=(r,a,y)=>root.clone().addScaledVector(Y,y).addScaledVector(X,r*sin(a)).addScaledVector(Z,r*cos(a));
  const dot=(p,r,b,col,k,m=seg(10,7,5),n=seg(6,4,3))=>
    f.oval(metre(p),r*unit,b*unit,r*unit,col,k,m,n,q=>{
      const {x,y,z}=q;
      q.copy(X).multiplyScalar(x).addScaledVector(Y,y).addScaledVector(Z,z);
    });
  // The fluted green calyx opens continuously from the stem into five
  // short sepals. Their points tuck between the bases of the outer petals.
  const calyx=nr?[[2.69,-6.27],[3.77,-5.34],[4.16,-4.17],[5.71,-3.09],[7.86,-2.43],
    [9.57,-1.88],[7.48,-.87],[5.47,1.61],[.24,2.9]]:[[2.77,-6.27],[4.16,-4.17],[9.57,-1.88],[5.47,1.49],[.21,2.9]];
  grid(seg(30,16,10,6),calyx.length-1,(u,t,i,j)=>{
    const [r,y]=calyx[j],a=tau*u,lobe=cos(5*a+.34)*g(y+1.9,1.32);
    const p=flower(r*(1+.127*lobe),a,y+.291*lobe);
    p.addScaledVector(track(1418-root.y-y).sub(flower(0,0,y)),1-smooth(-5.37,-2.32,y));
    return [metre(p),mix('558030','d6d757',.22+.17*lobe+.421*t),nacre];
  },true);
  // A complete petal wraps around both sides of its blade. Each edge
  // turns towards the heart and each belly carries a fine central ridge.
  function whorl(row,n,phase,rise,radius,height,belly,spread,lip){
    for(let k=0;k<n;k++){
      const angle=phase+tau*k/n,shift=sin(k*17.15+row*7.31);
      const apex=height*(1+.049*shift),reach=radius*(1+.046*cos(k*2.37+.61));
      const seed=4.41-.34*row;
      const edge=blue?row===0?'9169b8':row===1?'e363ac':'d14ca7':row===0?'ea405e':row===1?'ed2e5b':'ee475f';
      const blush=blue?row===0?'c9aed7':row===1?'caa1dc':'efcaf0':row===0?'fcada6':row===1?'ff8d98':'ffbcad';
      grid(seg(24,14,8,6),seg(18,11,6,4),(u,t)=>{
        if(nr)t-=.347*sin(tau*t)/tau;
        const b=u*tau,v=sin(b),w=cos(b),s=sin(PI*t),leaf=.008+s**(blue?.617+.241*t:.66+.473*t);
        const a=angle+(v*spread*leaf+.088*s)*PI/n+.072*t*shift;
        const ramp=blue?.48:row===0?.81:row===1?.662:.47;
        const r=seed+(reach-seed)*(ramp*t+(1-ramp)*sin(.5*PI*t))+belly*s;
        const y=rise+apex*(.654*t+.346*t*t)+lip*s*(1-.52*t);
        const dr=(reach-seed)*(ramp+.5*(1-ramp)*PI*cos(.5*PI*t))+PI*belly*cos(PI*t);
        const dy=apex*(.654+.692*t)+lip*(PI*cos(PI*t)*(1-.52*t)-.52*s);
        const inv=1/sqrt(dr*dr+dy*dy);
        const fibre=cos(3.8*PI*v+.166*shift+.661*s),vein=fibre*.149+.717*g(v,.123);
        const thick=(.045+.955*leaf)*(1.02+.188*s)*w+leaf*s*(-2.05*v*v+vein);
        const p=flower(r+thick*dy*inv,a,y-thick*dr*inv);
        const base=blue?mix('a8b84f','fff3db',.061+.938*smooth(.151,.589,t)):'ffe8cb';
        const body=mix(base,blush,smooth(.071,.737,t)*(blue?.47+.28*v*v:.57+.217*v*v+.078*w));
        const shade=.118*smooth(.02,.35,t)*(.52+.48*fibre)+(blue?.51:.63)*smooth(.66,.98,t)+.41*abs(v)**5;
        const col=mix(body,edge,Math.min(.97,shade));
        return [metre(p),mix(col,'fff0dc',.239*g(v,.118)*s+.17*abs(v)**25),nacre];
      },true);
    }
  }
  if(blue){
    whorl(0,4,.61,-.76,28.6,22.14,3.8,.957,-3.39);
    whorl(1,5,.062,.45,16.38,44.16,10.91,1.25,-5.51);
    whorl(2,5,.61,1.43,8.66,53.28,12.61,1.29,-3.61);
    if(!far)whorl(3,3,.36,2.14,2.51,58.81,8.31,1.41,-.19);
    grid(seg(18,10,7,5),seg(18,10,6,4),(u,t)=>{
      const r=.037+8.19*sin(PI*t)**.755*(1+.051*cos(tau*3*u+t));
      return [metre(flower(r,u*tau,1.16+56.42*t)),mix('ffeec5','ec82af',t),nacre];
    },true);
  }else{
    whorl(0,5,.727,-.84,43.79,6.93,2.41,.834,-3.07);
    whorl(1,6,.484,.12,36.26,24.86,3.91,1.142,-5.41);
    whorl(2,5,.027,1.37,19.39,35.44,7.32,1.192,-4.8);
    // A flared seed cup with inset gold ovaries and a ring of curved stamens.
    const cup=[[2.45,1,'e9af29'],[4.7,17.2,'dd9023'],[8.34,26.3,'f19726'],[8.93,29.1,c.sun],
      [8.16,30.63,c.fine],[5.6,31.36,c.sun],[.1,31.6,'ffbd37']];
    grid(seg(24,16,8,6),cup.length-1,(u,v,i,j)=>{
      const [r,y,col]=cup[j];
      return [metre(flower(r,tau*u,y)),col,nacre];
    },true);
    if(!far){
      const n=seg(21,14,9);
      for(let i=0;i<n;i++){
        const a=tau*i/n,r=10.87+1.33*cos(13*a),y=29.55+1.76*sin(a*8);
        const line=t=>flower(1.61+(r-1.61)*(t+.163*sin(PI*t)),a+.173*(1-t),2.38+(y-2.38)*t);
        f.sweep(t=>metre(line(t)),(nr?.584:.848)*unit,'ffb83d',au,seg(7,4,2),seg(5,4,3));
        dot(line(1),nr?1.24:1.87,2.12+.391*cos(a*8),'ffce42',nacre,seg(8,6,4),seg(5,4,3));
      }
    }
    if(nr)for(let i=0;i<7;i++)
      dot(flower(i?5.47:0,tau*i/6,i?31.37:31.92),1.66,1.09,c.sun,gem);
  }
}
