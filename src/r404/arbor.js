// One closed branching surface. A slot replaces a patch of the stem, and
// its entire boundary becomes the first ring of the branch. The same operation
// grows the two lateral shoots out of the parent branch. No buried tube ends.
const limbCache404=new Map();
function framework404(f,level){
  if(limbCache404.has(level))return limbCache404.get(level);
  const {V,P,PI,tau,sin,cos,cubic}=f;
  const compact=level>=2,far=level===3;
  const tiers=[
    // arms, start, reach, terminal height, scale, offset, lower lip, shoulder, upper lip
    [8,1.61,4.32,4.47,1,0,1.082,2.117,2.815],
    [8,3.23,3.657,6.18,.929,.5,3.014,3.806,4.438],
    [8,4.916,2.768,7.636,.837,0,4.721,5.504,6.062],
    [8,6.69,1.747,8.795,.733,.5,6.391,7.126,7.568],
    [4,7.849,.68,9.354,.586,0,7.807,8.317,8.699]
  ];
  const arms=[],forks=[],links=[];
  const ringCount=compact?32:48;
  const width=compact?2:4,tall=compact?2:4;
  const size=2*(width+tall);
  let pts=[],faces=[];
  function pt(p,organ,ridge=0,channel=0){
    pts.push([p.x,p.y,p.z,organ,ridge,channel]);
    return pts.length-1;
  }
  function skin(rings,openings){
    const sides=rings[0].length,idx=(i,j)=>rings[j][(i+sides)%sides];
    const gaps=new Set();
    for(const hole of openings){
      const {x,y,w,h}=hole,L=x-w/2,R=x+w/2,B=y,T=y+h;
      const loop=hole.loop=[];
      for(let i=L;i<R;i++)loop.push(idx(i,B));
      for(let j=B;j<T;j++)loop.push(idx(R,j));
      for(let i=R;i>L;i--)loop.push(idx(i,T));
      for(let j=T;j>B;j--)loop.push(idx(L,j));
      for(let j=B;j<T;j++)for(let i=L;i<R;i++)gaps.add(j*sides+(i+sides)%sides);
      links.push(loop);
    }
    for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){
      if(!gaps.has(j*sides+i))faces.push([idx(i,j),idx(i+1,j),idx(i+1,j+1),idx(i,j+1)]);
    }
    faces.push(rings.at(-1).slice());
  }
  // A small, paired rise keeps the crotches from reading as a single level
  // collar. Opposite shoots always share exactly the same height and tilt.
  function stagger(j,theta){
    return [.146,.101,.084,.057,.031][j]*cos(theta*(j===4?2:4)-tiers[j][5]*PI);
  }
  function radius(y){
    const t=Math.max(0,y/8.996);
    return .046+.341*(1-t)**.8+.329*Math.exp(-17*t)+.138*Math.exp(-91*t)+
      .049*Math.exp(-(((t-.227)/.087)**2))+.027*Math.exp(-(((t-.413)/.076)**2));
  }
  function twist(y){return -.054*sin(y*.936)-.024*sin(y*2.136);}
  function stem(u,y,j,selector=0){
    const theta=u*tau,dy=j<0?0:selector*stagger(j,theta);
    const a=theta+twist(y),v=8*theta+.21*sin(2.3*y);
    const base=radius(y);
    const lobes=(.047+.079*Math.exp(-y*1.447))*cos(v)+.013*cos(2*v);
    const bias=j<0?0:.054*selector*cos(tiers[j][0]*theta-tiers[j][5]*tau);
    const p=P(a,base*(1+lobes+bias),y+dy);
    const foot=.641+.163*cos(v)+.029*cos(v*2.);
    const phase=Math.min(1,Math.max(0,.5+(y-foot)/.324));
    const shoulder=j>=0?Math.max(0,cos(theta*tiers[j][0]-tiers[j][5]*tau)):0;
    return pt(p,phase+.196*selector*shoulder,cos(v),y-foot);
  }
  const rows=[],slots=[];
  function stemRow(y,j=-1,w=0){
    rows.push(Array.from({length:ringCount},(_,i)=>stem(i/ringCount,y,j,w)));
  }
  for(const y of compact?[-.078,.056,.29,.543,.754]:[-.09,-.017,.046,.137,.263,.447,.547,.638,.714,.816,.931])stemRow(y);
  for(const [j,[n,start,R,y,s,offset,lo,mid,hi]] of tiers.entries()){
    for(let k=0;k<n;k++)slots.push({x:Math.round((k+offset)*ringCount/n),y:rows.length,w:width,h:tall,j,k});
    for(let row=0;row<=tall;row++){
      const t=row/tall;
      const h=t<.5?lo+(mid-lo)*t*2:mid+(hi-mid)*(t-.5)*2;
      stemRow(h,j,.34+.66*sin(t*PI));
    }
  }
  stemRow(8.858);stemRow(8.944);
  faces.push(rows[0].slice().reverse());
  skin(rows,slots);
  function tangent(path,t){
    return path(Math.min(1,t+.0003)).sub(path(Math.max(t-.0003,0))).normalize();
  }
  // The transport frame follows the tangent, with an optional oval support
  // at each shoulder. Every vertex carries continuous material weights.
  function section(origin,X,Y,n,w,r,h,organ,along,spiral=0,sag=0){
    const loop=[];
    for(let i=0;i<n;i++){
      const theta=-PI*.5+tau*(i-w*.5)/n;
      const ridge=cos(4*theta+spiral);
      const flute=1+.041*ridge;
      const p=origin.clone().addScaledVector(X,r*cos(theta)*flute).addScaledVector(Y,h*sin(theta)*flute);
      p.y-=sag*Math.max(0,-sin(theta))**2;
      loop.push(pt(p,organ+.045*(1.-Math.abs(cos(theta)))*sin(PI*organ),ridge,along));
    }
    return loop;
  }
  function frame(path,t,side){
    const d=tangent(path,t);
    const X=side.clone().addScaledVector(d,-d.dot(side)).normalize();
    return [X,d.clone().cross(X).normalize()];
  }
  for(const slot of slots){
    const {j,k,loop}=slot;
    const [count,start,R,y,s,offset,lo,h0,hi]=tiers[j];
    const a=(k+offset)*tau/count,A=P(a-.062,.015,start-.16*s),end=P(a,R,y);
    const core=cubic(A,P(a-.102,R*.229,start+(y-start)*.827),P(a+.082,R*.819,start+(y-start)*.194),end);
    const b=t=>core(t).add(P(a+PI/2,.081*s*sin(t*PI*2)*sin(t*PI),s*.092*sin(t*PI*2)));
    const lift=stagger(j,a),h=h0+lift,waist=radius(h0),swell=Math.min(s,R*.461);
    const reach=waist+.315*swell;
    const angle=a+twist(h0)*.77;
    const lateral=P(angle+PI*.5,1);
    const rim=P(angle,waist*1.019+.109*swell,h+.138*swell);
    const vertical=P(angle,-.196,.981);
    const shoulder=P(a+twist(h0)*.5,reach,h+.382*swell);
    const pivot=.4,midpoint=b(pivot),gap=Math.max(.047,midpoint.distanceTo(shoulder));
    const waistPath=cubic(shoulder,shoulder.clone().add(P(a,.633,.837).multiplyScalar(.308*gap)),
      midpoint.clone().addScaledVector(tangent(b,pivot),-.286*gap),midpoint);
    const path=t=>t<pivot?waistPath(t/pivot):b(t);
    const rings=[loop];
    // Split slowly from the shared stem. The lower edge spreads farther
    // down the flute, while the upper lip folds into a much tighter saddle.
    rings.push(section(rim,lateral,vertical,size,width,Math.min(.163*s,waist*.411+.019),.492*swell,
      1.394,h,0,.173*swell));
    const stops=compact?[0,.4,.465,.553,.711,.88,1]:[0,.129,.269,.4,.465,.544,.643,.748,.85,.936,1];
    for(const t of stops){
      const [X,Y]=frame(path,t,lateral);
      const r=s*(.026+.161*(1-.794*t)**1.67+.019*Math.exp(-(((t-.477)/.165)**2)))*(j===4?.57:1);
      const aspect=1+.352*Math.exp(-t*14.);
      const role=1.737+.263*Math.min(1,t/.273);
      rings.push(section(path(t),X,Y,size,width,r,r*aspect,role,h+t,t*2.23));
    }
    const anchors=[];
    for(const side of [-1,1]){
      const i=(width/2+size*(side>0?.25:.75))%size;
      anchors.push({x:i,y:stops.indexOf(.4)+2,w:2,h:2,side});
    }
    skin(rings,anchors);
    arms.push({j,k,a,A,end,R,y,s,b:path,shoots:[]});
    for(const anchor of anchors){
      const sign=anchor.side,unit=j>2?.7:1;
      const origin=path(.465),theta=sign*(j>2?.34:.235)*unit,az=a+theta;
      const tip=P(az,R*.953,y-.055*s);
      const fork=cubic(origin,P(a+theta*.31,R*.618,origin.y+.88*s),P(az+theta*.266,R*.916,y-1.021*s),tip);
      const side=frame(path,.465,lateral)[0].multiplyScalar(sign);
      const out=tangent(path,.465);
      const shoulder=origin.clone().addScaledVector(side,(j===4?.084:.135)*s).addScaledVector(out,(j===4?.009:.028)*s);
      shoulder.y+=s*.014;
      const dir=side.clone().addScaledVector(V(0,1,0),.366).normalize();
      const collar=section(shoulder,out.clone().cross(dir).normalize(),out,8,2,(j===4?.046:.065)*s,(j===4?.061:.091)*s,2.361,.4);
      const fingers=[anchor.loop,collar];
      const reach=t=>fork(t).addScaledVector(side,(j===4?.737:j===3?.573:s*.271)*t*(1-t)**3);
      for(const t of compact?[.193,.462,.781,1]:[.148,.267,.427,.598,.772,.91,1]){
        const d=tangent(reach,t);
        const U=out.clone().cross(d).normalize(),B=d.clone().cross(U).normalize();
        const r=s*(.016+.064*(1-t)**1.57)*(j===4?.615:j===3?.837:1);
        fingers.push(section(reach(t),U,B,8,2,r,r,2.717+.283*Math.min(1,t/.306),t));
      }
      skin(fingers,[]);
      arms.at(-1).shoots.push({fork:reach,az,sign});forks.push([j,k,sign]);
    }
  }
  // Remove the unused interiors of the cutouts before subdivision.
  const seen=new Int32Array(pts.length).fill(-1),kept=[];
  for(const face of faces)for(let k=0;k<face.length;k++){
    const id=face[k];if(seen[id]<0){seen[id]=kept.length;kept.push(pts[id]);}
    face[k]=seen[id];
  }
  pts=kept;
  const result=refine404(pts,faces,level===0?2:level===1?1:0);
  Object.assign(result,{arms,joins:links.length,forks});
  limbCache404.set(level,result);
  return result;
}

// Catmull-Clark applies the same stencil to the six channels. The junction
// normals and the optical mix therefore converge on the same limiting surface.
function refine404(points,faces,levels){
  const stride=6;
  if(!levels){
    const closed=[];
    for(const face of faces){
      if(face.length===4){closed.push(face);continue;}
      const c=Array.from({length:stride},(_,k)=>face.reduce((sum,i)=>sum+points[i][k],0)/face.length);
      const centre=points.push(c)-1;
      for(let i=0;i<face.length;i++)closed.push([face[i],face[(i+1)%face.length],centre]);
    }
    faces=closed;
  }
  let data=Float32Array.from(points.flat());
  const stage=()=> {
    const n=data.length/stride,m=faces.length,edges=new Map();
    const valence=new Uint16Array(n);
    // For a closed orientable quad cage with caps, E=V+F-2.
    const edgeCount=n+m-2;
    const out=new Float32Array((n+m+edgeCount)*stride);
    const add=(to,src,from,w)=>{
      for(let ch=0,j=to*stride,k=from*stride;ch<stride;ch++)out[j+ch]+=src[k+ch]*w;
    };
    const next=[];
    for(let i=0;i<m;i++){
      const face=faces[i],count=face.length;
      const ring=[],center=i+n;
      for(const id of face)add(center,data,id,1/count);
      for(let j=0;j<count;j++){
        const a=face[j],b=face[(j+1)%count],key=Math.min(a,b)*n+Math.max(a,b);
        const id=edges.get(key);
        let e=n+m+edges.size;
        if(id===undefined){
          edges.set(key,a>b?-e:e);
          add(e,data,a,.25);add(e,data,b,.25);
        }else{
          if(id===0||(a>b)===(id<0))throw Error('寶樹枝腋的面向不一致');
          e=Math.abs(id);edges.set(key,0);
        }
        add(e,out,center,.25);
        valence[a]++;
        add(a,data,b,1);add(a,out,center,1);ring.push(e);
      }
      for(let j=0;j<count;j++)next.push([face[j],ring[j],center,ring[(j+count-1)%count]]);
    }
    if(edges.size!==edgeCount)throw Error('寶樹網格未閉合');
    for(let j=0;j<n;j++){
      const v=valence[j];
      for(let i=j*stride;i<(j+1)*stride;i++)out[i]=data[i]*(v-2)/v+out[i]/(v*v);
    }
    data=out;faces=next;
  };
  for(let j=0;j<levels;j++)stage();
  const triangles=[];
  for(const f of faces)for(let i=2;i<f.length;i++)triangles.push(f[0],f[i-1],f[i]);
  return {data,indices:Uint32Array.from(triangles),count:data.length/stride,levels};
}
