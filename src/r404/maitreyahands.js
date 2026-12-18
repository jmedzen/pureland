// Both the añjali and the upturned feet use a continuous palm/sole with
// shared webs between the digits. The radial side of each hand branches
// into a thumb. The opposite thumb touches it behind the index fingers.
function maitreyaHands404(f){
  const {V,PI,cos,sin,h,nr,far,part,hue:c,g,mix,path,patch,cage,lip,seg}=f;
  const {max}=Math;
  const perimeter=(id,from,n)=>{
    const ids=[id(from,1)];
    for(let i=from;i<=from+n;i++)ids.push(id(i,0));
    ids.push(id(from+n,1));
    for(let i=from+n;i>=from;i--)ids.push(id(i,2));
    return ids;
  };
  // Each ring starts on its radial edge. In this frame the nail beds
  // follow the backs of the fingers instead of facing the camera.
  function appendage(sign,foot){
    const {put,faces,loop,finish}=cage();
    const nails=[];
    const palm=[
      // centre, vector to the little finger, dorsal vector
      [62,407,136,14,-3,19,7,22,-6],[55,413,141,16,-3,22,8,26,-6],
      [46,419,148,16,-4,25,12,24,-7],[34,426,154,13,-4,29,20,20,-8],
      [24,437,158,6,-4,33,23,13,-6],[20,451,163,3,-5,36,22,7,-2],
      [18,469,170,2,-7,36,20,4,-1],[15,482,174,.2,-9,35,16,3,-1]
    ];
    // The right shin is in front of the left. The heel is fuller than
    // the arch, and the ball spreads as it takes the weight of the foot.
    const sole=[
      [-62,86,184,30,31],[-33,101,185,36,34],[-5,120,183,38,35],[20,139,180,37,33],
      [37,150,177,35,31],[51,161,173,41,32],[65,166,169,36,32],[83,168,163,26,34],
      [109,169,159,21,37],[134,174,155,20,42],[155,176,152,22,46],[171,178,151,19,46]
    ];
    const rows=foot?sole:palm,m=foot?10:8;
    function station(j,u,v){
      if(foot){
        let [x,y,z,height,width]=sole[j];
        const front=sign>0;
        if(!front){
          z-=62-36*f.smooth(22,163,x);
          y+=14*(1-f.smooth(9,109,x))+4;
        }
        const arch=g(x-107,32);
        const around=v*Math.sqrt(1-.48*u*u);
        const contact=g(x-147,46)*g(u+.68,.48);
        // The foot rolls toward the viewer, exposing the row of toes
        // above the knee. The plantar arch turns with the metatarsals.
        const tilt=.565*f.smooth(53,170,x),C=cos(tilt),S=sin(tilt);
        const along=width*u*(1-.16*v*v),up=height*around;
        const Y=C*up+S*along+7.2*g(x-168,32)-5.3*arch*g(u+.5,.5)+1.7*contact;
        const Z=C*along-S*up+3.8*arch;
        const seam=j===sole.length-1?8*u+7*u*u-5:0;
        return V(x-seam-(j<6?.31:0)*Y,y+Y,z-Z);
      }
      const [x,y,z,ux,uy,uz,vx,vy,vz]=palm[j];
      const d=u*(1-v*v*(j<3?.154:j===7?.041:.087));
      const across=v*Math.sqrt(1-(j===7?.092:j>3?.384:.579)*u*u);
      const thenar=g(j-4.6,1.46)*g(u+.58,.41);
      const tendon=2.16*g(j-6,1.57)*cos(4*u*PI+PI);
      const X=x+d*ux+across*vx+4.8*thenar+max(0,v)*tendon+Math.min(0,v)*(4.1*g(j-4,1.21)+3.1*g(j-7,1.32));
      return V(max(.08,X),y+d*uy+across*vy,z+d*uz+across*vz);
    }
    const rings=rows.map((row,j)=>{
      const indices=[];
      for(let i=0;i<=m;i++)for(let k=0;k<3;k++){
        const end=j===rows.length-1;
        if(k===1&&(end?i%2:i!==0&&i!==m)||!foot&&j===4&&i===0&&k===1)continue;
        const p=station(j,2*i/m-1,k-1);
        const tone=foot?.083+.154*max(0,k-1):.08+.16*g(j-7,.68);
        indices[i*3+k]=put(p,mix(c.peach,'f6836a',tone));
      }
      return (i,k)=>indices[i*3+k];
    });
    faces.push(perimeter(rings[0],0,m).reverse());
    for(let j=0;j<rings.length-1;j++){
      const a=perimeter(rings[j],0,m),b=perimeter(rings[j+1],0,m);
      for(let i=0;i<a.length;i++){
        const next=(i+1)%a.length;
        if(!foot&&(j===3||j===4)&&(i===0||next===0))continue;
        faces.push([a[i],a[next],b[next],b[i]]);
      }
    }
    function digit(root,line,width,thickness,thumb=false){
      const scale=f.profile(foot?
        [[0,.94],[.22,.87],[.42,.877],[.57,.935],[.771,.82],[.921,.61],[1,.204]]:
        [[0,1],[.11,.943],[.29,.899],[.402,.929],[.514,.865],[.643,.809],[.71,.834],
          [.81,.793],[.91,.721],[.965,.508],[1,.15]]);
      function frame(t){
        const p=line(t),d=line(t+.001).sub(line(t-.001)).normalize();
        const U=foot?V(0,.535,-.845):V(0,0,1);
        const W=d.clone().cross(U).normalize();U.crossVectors(W,d);
        const r=scale(t)[0];
        return (a,s=1)=>{
          const u=cos(a),v=sin(a);
          const joint=g(t-.394,.061)+.62*g(t-.697,.053);
          const q=p.clone().addScaledVector(U,s*u*width*r*(foot?1:1+.025*joint));
          const dorsal=max(0,v);
          const pad=1+(v<0?.152:.032)*g(t-.846,.166)+.063*dorsal*joint
            -.053*g(t-.44,.027)-.035*g(t-.653,.025)+.024*g(t-.602,.049);
          q.addScaledVector(W,s*v*thickness*r*pad);
          if(!foot){
            // Compress the pads where the hands meet. Preserve the narrow
            // air channel at each PIP joint and the backs of the fingers.
            const pressure=1-.72*g(t-.392,.155)-.4*g(t-.71,.076);
            q.x=max(.052,q.x-1.28*max(-v,0)*pressure);
          }
          return q;
        };
      }
      let prev=root;
      const stations=foot?nr?[.19,.35,.52,.632,.772,.91,.966,1]:far?[.54,1]:[.3,.603,.918,1]:
        h?[.105,.224,.331,.39,.433,.497,.62,.69,.734,.808,.89,.946,.981,1]:
        nr?[.125,.31,.414,.528,.69,.815,.92,.974,1]:far?[.42,.86,1]:[.16,.41,.64,.78,.935,1];
      for(const t of stations){
        const at=frame(t),accent=.13+.198*g(t-.389,.108)+.125*g(t-.703,.06)+.23*g(t-.916,.118);
        const ring=Array.from({length:8},(_,i)=>{
          const theta=PI+i*PI/4,shadow=(foot?.47:.235)*cos(theta)**4*(1-f.smooth(.637,.934,t));
          const flesh=mix(c.peach,'f68d77',accent+shadow);
          return put(at(theta),mix(flesh,'ae604a',shadow));
        });
        loop(prev,ring);prev=ring;
      }
      faces.push(prev);
      if(nr)nails.push({frame,thumb});
    }
    for(let i=0;i<m/2;i++){
      const root=perimeter(rings.at(-1),i*2,2),u=2*(i*2+1)/m-1;
      const p=station(rows.length-1,u,0);
      if(foot){
        const length=[42,37,33,30,26][i];
        const q=(t,y,z)=>p.clone().add(V(length*t,y+3.5*sin(PI*t)+3.42*t,z));
        digit(root,path([p,q(.27,.95,0),q(.54,-.17,-1),q(.8,-1.72,-1),q(1,-4.63,-.73)]),
          [10.81,10.14,10.31,10.24,9.72][i]*(nr?1:.932),[14.27,13.08,12.4,11.1,10.27][i]);
      }else{
        const y=[573.7,580.4,567.7,541.8][i],z=[182.3,201.4,214.1,220.8][i];
        const X=[7.52,7.32,6.92,6.71][i];
        const q=(t,x,lean)=>V(x,p.y+(y-p.y)*t,p.z+(z-p.z)*t+lean);
        digit(root,path([p,q(.17,11.2,1.4),q(.42,9.86,2.2),q(.687,8.53,1.68),q(.866,X+.21,.66),q(1,X,0)]),
          [9.54,9.51,9.11,8.52][i]*(nr?1:.914),[13.82,13.1,12.04,10.69][i]);
      }
    }
    if(!foot){
      const [a,b,d]=rings.slice(3,6);
      const root=[a(0,1),a(0,0),b(0,0),d(0,0),d(0,1),d(0,2),b(0,2),a(0,2)];
      const line=path([[21,438,129],[20,446,117],[19,461,116],[18,477,120],[16,496,128],
        [13,514,137],[10,527,143],[8.5,539.6,146.5]]);
      digit(root,line,nr?11.77:10.4,13.81,true);
    }
    // The little fingers touch below the knuckles. A narrow warm
    // occlusion follows the skin along the contact line, even at low LOD.
    function press(data,i){
      const x=data[i],y=data[i+1],z=data[i+2];
      data[i]*=1-.583*g(y-.484,.018)*g(x,.012)*f.smooth(.175,.207,z);
      const shade=g(data[i],.0031)*.328;
      data[i+3]*=1-shade*.54;data[i+4]*=1-shade;data[i+5]*=1-shade;
    }
    finish(h&&!foot?2:nr?1:0,sign,foot?null:press);
    for(const {frame,thumb} of nails){
      const angle=foot?-PI*.5:thumb?2.61:PI*.5;
      patch(seg(9,5),seg(12,7),(s,t)=>{
        const start=foot?.518:thumb?.752:.776;
        const phase=start+t*(.931-start);
        const v=2*s-1,w=(.0001+sin(PI*t))**.253;
        const p=frame(phase)(angle+sign*v*w*(foot?.583:.647),.87+.066*(1-v*v)*w);
        p.x*=sign;
        const col=mix('e19375','ffe9cc',.24+.19*sin(t*PI)+.32*f.smooth(.761,.92,t));
        return [p,col,lip];
      });
    }
  }
  for(const foot of [false,true]){
    part(foot?14:12);
    for(const sign of [-1,1])appendage(sign,foot);
  }
}
