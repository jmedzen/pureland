const shaftStones404=[[.985,.501,.076],[.97,.892,.791],[.03,.243,.923],[.276,.802,.994],
    [.985,.087,.05],[.016,.659,.36],[.56,.116,.869]];
const berylCycle519=(()=>{
  const T=THREE,HOLD=10,FADE=3.5,STEP=HOLD+FADE;
  // Ordered around a natural spectral ring so every crossfade midpoint stays a pure, saturated crystal hue.
  const phases=[
    {name:'紺青琉璃',base:[.025,.220,1.000],pale:[.055,.500,1.000],tint:[.017,.367,.987],glow:[.050,.560,1.500],far:[.340,.400,.760],lo:[.027,.131,.504],hi:[.031,.483,.842]},
    {name:'水精頗梨',base:[.018,.560,.860],pale:[.120,.820,.980],tint:[.022,.620,.920],glow:[.080,1.120,1.440],far:[.220,.560,.740],lo:[.016,.260,.440],hi:[.052,.580,.800]},
    {name:'翡翠碧玉',base:[.016,.520,.280],pale:[.095,.780,.490],tint:[.014,.580,.340],glow:[.060,1.140,.620],far:[.210,.550,.410],lo:[.014,.245,.150],hi:[.038,.555,.355]},
    {name:'金珀流光',base:[.720,.360,.032],pale:[.960,.660,.180],tint:[.780,.400,.045],glow:[1.320,.720,.105],far:[.640,.470,.220],lo:[.330,.152,.020],hi:[.660,.385,.068]},
    {name:'赤珠紅蓮',base:[.740,.062,.220],pale:[.960,.340,.500],tint:[.790,.088,.260],glow:[1.320,.215,.500],far:[.630,.280,.400],lo:[.340,.034,.125],hi:[.650,.135,.305]},
    {name:'紅碧璽光',base:[.600,.065,.640],pale:[.880,.360,.900],tint:[.660,.095,.700],glow:[1.160,.240,1.220],far:[.560,.295,.620],lo:[.280,.038,.325],hi:[.560,.155,.610]},
    {name:'紫晶摩尼',base:[.320,.085,.940],pale:[.560,.350,1.000],tint:[.380,.135,.960],glow:[.620,.270,1.450],far:[.450,.330,.770],lo:[.175,.055,.480],hi:[.375,.195,.820]}
  ];
  const p0=phases[0];
  const uniforms={
    uBerylBase519:{value:new T.Vector3(...p0.base)},
    uBerylPale519:{value:new T.Vector3(...p0.pale)},
    uBerylTint519:{value:new T.Vector3(...p0.tint)},
    uBerylGlow519:{value:new T.Vector3(...p0.glow)},
    uBerylFar519:{value:new T.Vector3(...p0.far)},
    uUnderLo519:{value:new T.Vector3(...p0.lo)},
    uUnderHi519:{value:new T.Vector3(...p0.hi)},
    uBerylShift519:{value:0}
  };
  const keys=[['base','uBerylBase519'],['pale','uBerylPale519'],['tint','uBerylTint519'],['glow','uBerylGlow519'],['far','uBerylFar519'],['lo','uUnderLo519'],['hi','uUnderHi519']];
  let enabled=true,idx=0,nextIdx=0,blend=0,overrideT=null;
  function applyPhase(a,b,s){
    for(const [k,uk] of keys){
      const va=a[k],vb=b[k];
      uniforms[uk].value.set(va[0]+(vb[0]-va[0])*s,va[1]+(vb[1]-va[1])*s,va[2]+(vb[2]-va[2])*s);
    }
    const shA=a===p0?0:1,shB=b===p0?0:1;
    uniforms.uBerylShift519.value=shA+(shB-shA)*s;
  }
  function update(t){
    const clock=overrideT??t;
    if(!enabled||(reduceMotion&&overrideT===null)){
      idx=0;nextIdx=0;blend=0;applyPhase(p0,p0,0);return;
    }
    const n=phases.length,span=n*STEP,w=((clock%span)+span)%span;
    idx=Math.floor(w/STEP)%n;
    nextIdx=(idx+1)%n;
    const local=w-idx*STEP;
    const u=local<=HOLD?0:Math.min(1,(local-HOLD)/FADE);
    blend=u*u*(3-2*u);
    applyPhase(phases[idx],phases[nextIdx],blend);
  }
  return {
    uniforms,phases,STEP,HOLD,FADE,update,
    setEnabled(v){enabled=!!v;if(!enabled)update(0);},
    get enabled(){return enabled;},
    at(t){overrideT=Number.isFinite(t)?t:null;update(t||0);},
    state(){return {enabled,index:idx,next:nextIdx,blend:+blend.toFixed(4),name:phases[blend>.5?nextIdx:idx].name,shift:+uniforms.uBerylShift519.value.toFixed(4)};}
  };
})();
const shaftColour404=`vec3 shaftGem404(float h){
  float t=mod(floor(h+.5),7.);
  return ${shaftStones404.map((c,i)=>(i<6?'t<'+(i+.5)+'?':'')+'vec3('+c.join(',')+')').join(':')};
}`;
// T0365, second contemplation. Eight plane faces meet at eight arrises.
// The centre is empty. Looking through a cut stone reveals the ribs and
// the opposite lights, with openwork between the leaves of the capital.
function goldshaft404(T){
  const {PI,sin,cos,sqrt,min,max,abs,hypot}=Math;
  const SP=14,TOP=-2.6,lo=-79.15,hi=.85,oct=PI/4,half=oct/2,H=Math.tan(half),tau=2*PI;
  const palette=shaftStones404;
  // One smooth rotation around the colour wheel per window. Start the
  // next face one stone later, and the next register two stones later.
  const succession=[4,0,1,5,3,2,6];
  const orderGL=`float shaftOrder404(float key){
    float i=mod(floor(key+.5),7.);
    return ${succession.map((n,i)=>(i<6?'i<'+(i+.5)+'?':'')+n+'.').join(':')};
  }`;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0);
  const radial=a=>V(sin(a),0,cos(a)),tangent=a=>V(cos(a),0,-sin(a));
  const point=(a,u,y,r)=>V(u*cos(a)+r*sin(a),y,r*cos(a)-u*sin(a));
  const zero=[0,0];
  const gold=0,amber=1,gem=2,pearl=3,enamel=4,glass=5,wire=6;
  const levels=[-3.461,-10.998,-19.743,-29.821,-40.846,-52.395,-64.403,-76.813];
  // Only the upper settings are within reach through the floor. Store their
  // real centres, once for the entire grove, independent of the current LOD.
  const settings=[],planes=Array.from({length:8},(_,i)=>radial(i*oct));
  // Width at the first window, fraction of the slot height, projection,
  // shoulder taper, number of facets at the two nearest distances.
  const shapes=[[.297,.416,.179,.164,12,8],[.213,.352,.149,1.054,8,8],
    [.149,.211,.118,.085,8,4],[.185,.358,.132,.875,8,6]];
  const originLight=new T.Vector4(0,0,0,-1),source=new T.Vector4();
  // Light from the stones is continuous. The independent event clock is
  // reserved for a visitor's extra pulse, including in reduced-motion mode.
  const uniforms={uShaftGlow404:{value:originLight},uShaftSource404:{value:source},
    uShaftFlux404:{value:new T.Vector2(1,reduceMotion?0:1)}};
  let start=-100,focus=null;
  function clear(stop=null){
    start=-100;originLight.w=-1;
    focus=stop;
  }
  function ratio(size){
    // On a narrow phone the ordinary eco target may be only 110 px wide.
    // Reserve a bounded pixel count just for the inspection stops. No RT
    // resize on pointer movement, camera turns, or individual light pulses.
    const {under,quick,economy,balanced}=budget404;
    if(!focus)return under;
    const p=camera.position;
    if(Math.hypot(p.x-focus.x,p.z-focus.z,p.y-(focus.y||0)-EYE)>3.75){
      focus=null;
      return under;
    }
    const pixels=economy?139000:quick?240000:balanced?380000:LOW?625000:850000;
    return min(1,max(under,sqrt(pixels/max(1,size.x*size.y))));
  }
  function light(hit){
    const {centre,stone}=hit;
    start=shared.uTime.value;
    originLight.set(centre.x,centre.z,reduceMotion?0:1,0);
    const hue=stone.tint+(3*centre.x+5*centre.z)/SP;
    source.set(stone.p.x,stone.p.y,stone.p.z,stone.p.y< -3.1?succession[(hue%7+7)%7]:hue);
  }
  // The eight corner stones overhang the crown. The small stones above
  // and below a collar also stand proud of its silhouette. Intersect the
  // cuts in the shared, highest-resolution geometry, independent of LOD.
  // Only stones whose bounding spheres meet the ray need triangle tests.
  const pickRay=new T.Ray(),A=V(),B=V(),C=V(),contact=V();
  function cutAt(a,d,x,z,enter,end){
    const o=pickRay.origin.set(a.x-x,a.y-TOP,a.z-z);
    const near=max(enter,min(end,-(o.x*d.x+o.z*d.z)/max(.00001,d.x*d.x+d.z*d.z)));
    if(sq(o.x+near*d.x)+sq(o.z+near*d.z)>3.13*3.13)return null;
    pickRay.direction.copy(d);
    const g=body.geometry,idx=g.index.array,pts=g.attributes.position;
    let t=end,stone=null;
    for(const s of settings){
      if(pickRay.distanceSqToPoint(s.p)>s.radius2)continue;
      for(let i=s.first;i<s.limit;i+=3){
        A.fromBufferAttribute(pts,idx[i]);
        B.fromBufferAttribute(pts,idx[i+1]);
        C.fromBufferAttribute(pts,idx[i+2]);
        if(!pickRay.intersectTriangle(A,B,C,false,contact))continue;
        const hit=(contact.y-o.y)/d.y;
        if(hit<t&&hit>0){stone=s;t=hit;}
      }
    }
    if(!stone){
      // The bevels of the floor refract the visible image by a few pixels.
      // On an empty hit only, allow that much error around a front-facing
      // table. Narrow the cone with zoom so two adjacent stones stay distinct.
      let limit=sq(min(.024,(LOW?.022:.017)*Math.tan(camera.fov*PI/360)));
      for(const s of settings){
        if(s.normal.dot(d)>=0)continue;
        const range=o.distanceToSquared(s.table);
        if(range>end*end)continue;
        const off=pickRay.distanceSqToPoint(s.table)/range;
        if(off<limit){limit=off;stone=s;t=sqrt(range*(1.-off));}
      }
    }
    return stone?{t,centre:V(x,TOP,z),stone}:null;
  }
  function sq(v){return v*v;}
  // The continuous tapered envelope also lets a touch on the filigree
  // excite a neighbouring stone. A nearer column hides the ones behind it.
  function probe({origin:a,direction:d}){
    if(d.y>-.31||a.y<.1||a.y>7.4)return null;
    const enter=(TOP+hi-a.y)/d.y,end=min(21,(TOP-11.45-a.y)/d.y);
    if(enter>end)return null;
    const x0=Math.round((a.x+d.x*enter)/SP),z0=Math.round((a.z+d.z*enter)/SP);
    const x1=Math.round((a.x+d.x*end)/SP),z1=Math.round((a.z+d.z*end)/SP);
    let nearest=end,cx,cz,cut=null;
    function intercept(x,z,y0,y1,r0,r1){
      let t=(TOP+y0-a.y)/d.y,last=min(nearest,(TOP+y1-a.y)/d.y);
      if(t>=last)return;
      const slope=(r1-r0)/(y1-y0),r=r0+slope*(a.y-TOP-y0);
      for(const n of planes){
        const outside=(a.x-x)*n.x+(a.z-z)*n.z-r;
        const v=d.x*n.x+d.z*n.z-slope*d.y;
        if(v<-.000001)t=max(t,-outside/v);
        else if(v>.000001)last=min(last,-outside/v);
        else if(outside>0)return;
        if(t>=last)return;
      }
      nearest=t;cx=x;cz=z;
    }
    for(let i=min(x0,x1);i<=max(x0,x1);i++)for(let j=min(z0,z1);j<=max(z0,z1);j++){
      const x=i*SP,z=j*SP;
      const picked=cutAt(a,d,x,z,enter,cut?cut.t:end);
      if(picked)cut=picked;
      intercept(x,z,hi,.17,.329,.786);
      intercept(x,z,.17,-.24,2.534,2.75);
      intercept(x,z,-.24,-.82,2.75,2.227);
      intercept(x,z,-.82,-3.47,2.227,1.698);
      intercept(x,z,-3.47,-11.45,1.522,1.549);
    }
    if(cut&&cut.t<nearest+.74)return cut;
    if(cx==null)return null;
    const point=V(a.x+nearest*d.x-cx,a.y+nearest*d.y-TOP,a.z+nearest*d.z-cz);
    let stone,best=Infinity;
    for(const s of settings){
      const score=point.distanceToSquared(s.p)-s.bias;
      if(score<best){stone=s;best=score;}
    }
    return {t:nearest,centre:V(cx,TOP,cz),stone};
  }
  function build(lod){
    const fine=lod===0,near=lod<2,mid=lod<3;
    const choose=(a,b,c,d)=>[a,b,c,d][lod];
    const solid=buffer(),skin=buffer();
    let dst=solid,face=0,level=0;
    function buffer(){return {p:[],uv:[],cut:[],idx:[]};}
    function vertex(p,kind,tint=0,uv=zero){
      dst.p.push(p.x,p.y,p.z);
      dst.uv.push(uv[0],uv[1]);dst.cut.push(kind,tint,face,level);
      return dst.p.length/3-1;
    }
    function square(a,b,c,d){
      dst.idx.push(a,b,d,b,c,d);
    }
    function quad(a,b,c,d,k=gold,hue=0){
      const i=vertex(a,k,hue,[0,0]);
      vertex(b,k,hue,[1,0]);vertex(c,k,hue,[1,1]);vertex(d,k,hue,[0,1]);square(i,i+1,i+2,i+3);
    }
    // Each moulding is a succession of true octagons. A narrow bevel
    // separates polished, chased, and enamelled surfaces on each face.
    function mould(rows){
      for(let i=1;i<rows.length;i++){
        const [a,r,k=gold,span]=rows[i-1],[b,s]=rows[i];
        for(let j=0;j<8;j++){
          // The far inlay shares the face and span of each actual jewel.
          if(span!=null){face=j;level=span;}
          const angle=j*oct;
          quad(point(angle,-r*H,a,r),point(angle,r*H,a,r),
               point(angle,s*H,b,s),point(angle,-s*H,b,s),k);
        }
      }
    }
    function ring(p,u,v,n,r,w,rows,count){
      for(let j=0;j<count;j++){
        function at(i,k){
          const t=(j+i)*tau/count,[s,d]=rows[k];
          return p.clone().addScaledVector(u,r*s*cos(t)).addScaledVector(v,w*s*sin(t)).addScaledVector(n,d);
        }
        for(let i=1;i<rows.length;i++)quad(at(0,i-1),at(1,i-1),at(1,i),at(0,i),rows[i-1][2]);
      }
    }
    // A continuous wire, sometimes tapered to either end. Its normal is
    // transported along the curve instead of breaking at every segment.
    function cord(path,width,steps,sides=5,k=gold){
      const rows=[];
      let prev=null;
      const pts=Array.from({length:steps+1},(_,i)=>path(i/steps));
      for(let j=0;j<=steps;j++){
        const axis=pts[min(j+1,steps)].clone().sub(pts[max(0,j-1)]).normalize();
        const u=prev||V().crossVectors(axis,abs(axis.y)>.916?V(1,0,0):up);
        u.addScaledVector(axis,-u.dot(axis)).normalize();
        const v=V().crossVectors(axis,u),w=typeof width==='number'?width:width(j/steps);
        const row=[];
        for(let i=0;i<sides;i++){
          const a=tau*i/sides;
          row.push(vertex(pts[j].clone().addScaledVector(u,w*cos(a)).addScaledVector(v,w*sin(a)),k));
        }
        if(j)for(let i=0;i<sides;i++){
          const h=(i+1)%sides,old=rows[j-1];square(old[i],old[h],row[h],row[i]);
        }
        rows.push(row);prev=u;
      }
    }
    // A brilliant has a pavilion, girdle, star facets, bezel facets and
    // table. The stagger and the alternating triangular cuts are geometric.
    let stones=0;
    function brilliant(p,u,v,n,r,w,d,hue,count=8,shape=0,detail=0,k=gem){
      stones++;
      const first=dst.idx.length;
      const tip=p.clone().addScaledVector(n,-d*.88),top=p.clone().addScaledVector(n,d);
      const at=(a,s,height)=>{
        const x=s*cos(a)*(1-shape*.53*sin(a)**2),y=s*sin(a);
        return [p.clone().addScaledVector(u,r*x).addScaledVector(v,w*y).addScaledVector(n,height*d),[x,y]];
      };
      const put=([pos,uv])=>vertex(pos,k,hue,uv);
      function facet(a,b,c){
        const i=put(a);put(b);put(c);dst.idx.push(i,i+1,i+2);
      }
      for(let j=0;j<count;j++){
        const theta=j*tau/count,phi=theta+tau/count,m=(theta+phi)*.5;
        const a=at(theta,1,0),b=at(phi,1,0),e=at(theta,.484,1),f=at(phi,.484,1);
        if(detail<0){
          // At a few pixels across retain the girdle and the two pyramids.
          facet([tip,zero],b,a);facet(a,b,[top,zero]);
          continue;
        }
        if(detail>0){
          const c=at(m,.846,.537),l=at(theta,.988,-.081),t=at(phi,.988,-.081);
          const i=put(l);put(t);put(b);put(a);square(i,i+1,i+2,i+3);
          if(detail>1){
            const z=at(m,.57,-.576);
            facet(l,z,t);facet(l,at(m-tau/count,.57,-.576),z);facet([tip,zero],z,at(m-tau/count,.57,-.576));
          }else facet([tip,zero],t,l);
          facet(a,b,c);facet(a,c,e);facet(b,f,c);facet(c,f,e);
        }else{
          facet([tip,zero],b,a);
          facet(a,b,e);facet(b,f,e);
        }
        facet(e,f,[top,zero]);
      }
      if(fine&&p.y>-12)settings.push({p,tint:hue+face+2*level,bias:r*w*.46,
        radius2:max(r*r,w*w)+d*d,first,limit:dst.idx.length,table:top,normal:n});
    }
    function bead(p,r,h=1,k=pearl){
      const sides=fine?7:5,rows=fine?5:3;
      let last;
      for(let j=0;j<=rows;j++){
        const b=(j/rows-.5)*PI,row=[];
        for(let i=0;i<(j&&j<rows?sides:1);i++){
          const a=tau*i/sides;
          row.push(vertex(p.clone().add(V(r*sin(a)*cos(b),h*r*sin(b),r*cos(a)*cos(b))),k));
        }
        if(last)for(let i=0;i<sides;i++){
          const t=(i+1)%sides;
          if(j===1)dst.idx.push(last[0],row[t],row[i]);
          else if(j===rows)dst.idx.push(last[i],last[t],row[0]);
          else square(last[i],last[t],row[t],row[i]);
        }
        last=row;
      }
    }
    // A transparent octagonal casing lies just inside the eight raised
    // arrises. Its inside remains visible through windows in the gold.
    function pane(a,r,h0,s,h1,k,offset=0){
      quad(point(a,-r*H,h0,r),point(a,r*H,h0,r),point(a,s*H,h1,s),point(a,-s*H,h1,s),k,offset);
    }
    function glazing(a,r,b,s,t,offset=0){
      dst=skin;pane(a,r,b,s,t,glass,offset);dst=solid;
    }
    // The head spans almost six metres. The eight leaves alternate with
    // eight fine veins and beads, over a second tier of receding petals.
    const X=V(1,0,0),back=V(0,0,-1),heart=V(0,.237,0);
    brilliant(heart,X,back,up,.716,.716,hi-heart.y,0,choose(24,16,8,8),0,choose(2,1,0,0));
    if(mid)ring(heart,X,back,up,.76,.76,near?
      [[.927,-.467,amber],[1.177,-.371],[1.278,-.215,enamel],[1.278,-.139],[1.227,-.101,wire],
       [1.163,-.072,amber],[1.087,-.141],[1.017,.026,wire],[.932,.043],[.901,-.057]]:
      [[.92,-.467],[1.2,-.26],[1.21,-.085],[.92,-.04]],choose(32,16,8,8));
    if(fine)for(let j=0;j<48;j++){
      const a=tau*j/48;
      bead(point(a,0,.175,.827),j%3?.032:.041,1.093,j%3?wire:pearl);
    }
    mould(near?
      [[-.892,2.183,amber],[-.677,2.388],[-.635,2.487,wire],[-.578,2.518],
       [-.508,2.484,amber],[-.456,2.557,enamel],[-.312,2.633],[-.284,2.707,wire],
       [-.208,2.748],[-.061,2.742],[.004,2.702,wire],[.039,2.634,amber],
       [.002,2.581],[.056,2.519],[.014,2.467,amber],[-.203,2.46],[-.502,2.198],[-.892,2.183]]:
      mid?[[-.84,2.21],[-.364,2.666,amber],[-.069,2.736],[.015,2.482],[-.84,2.21]]:
      [[-.85,2.19],[-.316,2.69],[.014,2.57]]);
    if(near)mould([[-3.42,1.52],[-3.119,1.594,wire],[-3.037,1.704],[-2.982,1.714],
      [-2.901,1.595,enamel],[-2.759,1.612],[-2.693,1.69,wire],[-2.62,1.722],
      [-2.54,1.696,amber],[-2.524,1.501],[-3.201,1.443],[-3.42,1.52]]);
    for(face=0;face<8;face++){
      const angle=face*oct,corner=angle+half,T=tangent(angle),R=radial(angle);
      const offset=face===4?-4:face>4?-1:0;
      const Z=R.clone().negate(),Q=tangent(corner),S=radial(corner),tint=face;
      const P=(x,y,z)=>point(angle,x,y,z);
      // A hollow pointed arch ties every upper lip back to a corner rib.
      if(mid){
        glazing(angle,1.533,-2.662,2.175,-.822);
        const A=V().copy(R).multiplyScalar(.468).addScaledVector(up,.884).normalize();
        const N=V().crossVectors(T,A);
        const centre=P(0,-1.642,1.987);
        brilliant(centre,T,A,N,.384,.897,.215,offset,near?10:6,.847,near?1:0);
        if(near){
          for(const sign of [-1,1]){
            const edge=t=>centre.clone().addScaledVector(A,.96*(2*t-1))
              .addScaledVector(T,sign*(.021+.408*sin(PI*t)**.778))
              .addScaledVector(N,.006+.036*sin(PI*t));
            cord(edge,t=>.033+.026*sin(PI*t),fine?14:8,5);
            if(fine)cord(t=>edge(t).addScaledVector(T,.096*sign),.014,14,4,wire);
          }
          cord(t=>point(corner,0,-2.81+2.274*t,(1.61+.687*t+.123*t*t)/cos(half)),
            t=>.126-.063*sin(PI*t),7,7);
          if(fine){
            // The outer cornice carries alternating gold lozenges and
            // cabochons. The chamfer itself remains continuous at each corner.
            for(let j=-3;j<=3;j++){
              const x=.272*j;
              if(j%2)bead(P(x,-.396,2.625),.046,1,wire);
              else brilliant(P(x,-.391,2.607),T,up,R,.084,.062,.056,4,6,.227);
            }
            for(const sign of [-1,1]){
              const scroll=t=>{
                const b=4.267-5.99*t,r=.321-.286*t;
                const h=-1.144+r*.914*sin(b);
                return P(sign*(.554+r*cos(b)),h,2.183+(h+1.16)*.282);
              };
              cord(scroll,t=>.039-.022*t,18,5);
              bead(scroll(1),.079);
            }
          }
        }
        const flower=P(0,.048,1.626);
        brilliant(flower,T,Z,up,.355,.713,.169,offset,choose(14,8,6,4),.804,fine?1:0);
        for(const sign of [-1,1]){
          const edge=t=>P(sign*(.033+.398*sin(PI*t)**.786),.078+.035*sin(PI*t),.824+1.619*t);
          cord(edge,t=>.035+.026*sin(PI*t),choose(16,8,4,2),near?5:3);
          if(fine){
            cord(t=>edge(t).addScaledVector(T,.081*sign).addScaledVector(up,-.019),.017,13,4,wire);
            // Inward-turning gold tendrils. The roots lie under the rim
            // of the great jewel; the tips carry a single pearl each.
            const curl=t=>{
              const b=-.65+t*4.88,r=.303-.242*t;
              return P(sign*(.529+r*cos(b)),.063+.061*sin(t*PI),2.123+r*sin(b));
            };
            cord(curl,t=>.012+.034*(1-t),17,5);bead(curl(1),.076);
          }
        }
        if(near){
          const eye=point(corner,0,.036,2.189);
          brilliant(eye,Q,S.clone().negate(),up,.203,.513,.155,3+offset,8,.739,fine?1:0);
          for(const sign of [-1,1]){
            const wick=t=>point(corner,sign*(.016+.238*sin(PI*t)**.937),.002+.075*sin(PI*t),1.605+1.134*t);
            cord(wick,t=>.03+.019*sin(t*PI),fine?10:6,5);
            if(fine){
              for(let j=0;j<4;j++)bead(P(sign*(.298+.189*j),.066,2.541),.053,.887,j%2?wire:pearl);
            }
          }
          const crest=point(corner,0,.066,2.782);
          brilliant(crest,Q,S.clone().negate(),up,.142,.164,.136,5+offset,8,0);
          if(fine){
            ring(crest,Q,S.clone().negate(),up,.151,.175,
              [[1,-.072],[1.142,-.013,wire],[1,.032],[.923,.017]],10);
            bead(P(0,.081,2.464),.112,1.248);
            for(const sign of [-1,1]){
              cord(t=>point(corner,sign*(.02+.079*sin(PI*t)),.092+.046*cos(t*PI),1.593-.743*t),
                .02,7,4,wire);
              bead(P(.186*sign,.164,.946),.063,.814);
            }
          }else bead(P(0,.073,2.484),.095);
        }
      }else{
        // Distant stones retain the outline, agate table and open drum.
        pane(angle,1.595,-3.35,2.21,-.817,enamel);
        quad(P(-.906,0,2.58),P(.906,0,2.58),P(.317,.121,.713),P(-.317,.121,.713),gold,offset);
      }
    }
    face=0;
    // The weight is carried by eight narrow, chamfered gold spines. The
    // lights hang from the arched head of each panel. Gaps in the chased
    // metal expose the inner crystal rather than a heavy solid wall.
    for(level=0;level<levels.length;level++){
      const y=levels[level],s=1+.012*level,deep=level>2,detailed=fine&&!deep;
      if(mid)mould((near?
        [[-.59,1.408,amber],[-.464,1.516],[-.418,1.625,wire],[-.36,1.624],
         [-.27,1.518,amber],[-.236,1.619],[.014,1.835,wire],[.069,1.834],
         [.132,1.596,enamel],[.219,1.581],[.264,1.635,wire],[.324,1.618],
         [.431,1.416,amber],[.311,1.306],[.072,1.45],[-.441,1.318],[-.59,1.408]]:
        [[-.46,1.451],[.009,1.821],[.224,1.464],[.31,1.411]])
        .map(([h,r,k])=>[y+h,s*r,k]));
      const bottom=levels[level+1];
      if(!bottom)break;
      const high=y-.419,low=bottom+.314,step=high-low;
      const r0=1.379*s,r1=1.379*(s+.012),R0=r0/cos(half),R1=r1/cos(half);
      for(face=0;face<8;face++){
        const a=oct*face,t=a+half,R=radial(a),T=tangent(a),Q=radial(t);
        const P=(u,h,r)=>point(a,u,h,r);
        if(mid){
          // Full turns of seven keep the colour key unchanged while
          // tagging the glazing with its level of detail for the shader.
          glazing(a,r1,low,r0,high,lod*7);
          // Polygonal ribs narrow gradually along each span, with no
          // rings or grooves cut all the way around the shaft.
          const shape=near?[[-.134,-.031],[-.093,.08],[-.051,.102],[.0,.073],
            [.051,.102],[.093,.08],[.134,-.031],[0,-.111],[-.134,-.031]]:
            [[-.12,-.047],[0,.102],[.12,-.047]];
          for(let j=1;j<shape.length;j++){
            const [x,b]=shape[j-1],[u,d]=shape[j];
            quad(point(t,x,low,R1+b),point(t,u,low,R1+d),point(t,u,high,R0+d),point(t,x,high,R0+b),
              j===3||j===4?amber:j===1||j===6?wire:gold);
          }
          // Each span carries a balanced pendant. A large central stone,
          // two navettes, two short oval clasps and two pointed end drops.
          // Normalise to the span so the longer lower windows stay full.
          const pitch=step/7,centre=(high+low)*.5,r=(r0+r1)*.5;
          for(let row=0;row<7;row++){
            const k=abs(row-3);
            if(!near&&k!==0&&k!==3)continue;
            const [radius,length,projection,taper,n,m]=shapes[k];
            const w=radius*s,h=length*pitch;
            const f=(row+.5)/7,axis=r0+(r1-r0)*f;
            const jewel=P(0,high-step*f,axis+.052);
            brilliant(jewel,T,up,R,w,h,projection,row,fine?n:near?m:4,
              taper,fine?(detailed&&k===0?1:0):-1);
            if(fine&&(k===0||k===2)){
              // Double gold bezels hold the rounder settings just clear of
              // the plate. The narrow amber return gives the rim its depth.
              ring(jewel,T,up,R,w,h,k===0?
                [[1.007,-.052,amber],[1.186,-.013],[1.112,.046,wire],[.952,.018]]:
                [[1.211,-.041],[1.117,.032,wire],[.939,.011]],k===0?12:8);
            }
          }
          if(near){
            for(const sign of [-1,1]){
              const shoulder=(q,end)=>P(sign*(.467*s*(1-q)**.742+.032*q),
                end+Math.sign(centre-end)*pitch*(.076+1.608*(1-q)-.101*sin(PI*q)),end===high?r0+.033:r1+.033);
              cord(q=>shoulder(q,high),q=>.016+.033*(1-q)**2,detailed?9:4,4);
              cord(q=>shoulder(q,low),q=>.016+.033*(1-q)**2,detailed?9:3,4);
              if(fine){
                // A pair of leaf-shaped stays floats around the middle gem.
                cord(q=>P(sign*(.058+.369*s*sin(PI*q)**.815),centre+pitch*(q-.5)*2.328,r+.04),
                  q=>.015+.018*sin(q*PI),deep?6:11,4);
                if(detailed){
                  const roll=q=>{
                    const theta=.617-5.621*q,R=.126-.111*q;
                    return P(sign*(.338+R*cos(theta)),high-.364+.17*sin(theta)*(1-q*.71),r0+.019);
                  };
                  cord(roll,.017,11,4,wire);bead(roll(1),.046);
                  cord(q=>P(sign*.423*s,low+pitch*(1.41+q*4.18),r1+.041+(r0-r1)*q),.009,1,4,wire);
                  bead(P(sign*.383,y-.011,1.816*s),.069);
                  bead(P(0,centre+sign*1.534*pitch,r+.05),.059,1.27);
                }
              }
            }
            brilliant(P(0,y-.081,1.776*s),T,up,R,.189,.174,.134,1,8,.15,detailed?1:0);
            if(fine){
              // The continuous drawn wire is set behind the gemstone girdles.
              cord(q=>P(0,low+step*q,r1+.037+(r0-r1)*q),.017,1,4,wire);
              brilliant(point(t,0,y+.161,s*1.79),tangent(t),up,Q,.121,.136,.117,4,6,.21);
            }else{
              quad(P(-.019,low,r1+.037),P(.019,low,r1+.037),
                P(.019,high,r0+.037),P(-.019,high,r0+.037),wire);
            }
          }
        }
      }
      face=0;
    }
    level=7;
    if(!mid){
      // Even the last visible rows retain the seven ledges. A smooth
      // cylinder or a single slab produces a line of solid colour far away.
      const profile=[];
      for(let j=7;j>=0;j--){
        const b=levels[j],s=1+.012*j;
        profile.push([b-.419,1.379*s],[b,1.786*s],[b+.314,1.379*s,enamel,j-1]);
      }
      mould(profile);face=0;level=7;
    }
    mould(near?[[lo,2.032],[lo+.61,2.106,wire],[lo+.724,2.051],[lo+.824,1.941],
      [lo+.891,1.956,enamel],[lo+1.014,1.911],[lo+1.071,1.799,wire],
      [lo+1.193,1.946],[lo+1.243,1.931],[lo+1.947,1.568],[lo+2.017,1.474]]:
      [[lo,2.036],[lo+.91,2.071],[lo+2.447,1.541]]);
    if(near)for(face=0;face<8;face++){
      const a=face*oct,T=tangent(a),R=radial(a);
      const v=up.clone().addScaledVector(R,-.492).normalize();
      brilliant(point(a,0,lo+1.553,1.809),T,v,V().crossVectors(T,v),.361,.398,.144,0,8,.392);
    }
    function geometry(b){
      if(!b.p.length)return null;
      const g=new T.BufferGeometry();
      for(const [key,data,n] of [['position',b.p,3],['uv',b.uv,2],['aCut',b.cut,4]])
        g.setAttribute(key,new T.BufferAttribute(new Float32Array(data),n));
      g.setIndex(b.idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
      if(b===solid)g.userData.stones=stones;
      return g;
    }
    return [geometry(solid),geometry(skin)];
  }
  const vertex=VS_COMMON.replace('void main(){',`
    ${orderGL}
    attribute vec4 aCut;
    varying float vAcross;
    varying vec4 vCut;
    varying vec3 vLocal;
    void main(){
      vec2 lateral=cameraPosition.xz-instanceMatrix[3].xz;
      vAcross=smoothstep(166.,4120.,dot(lateral,lateral));
      vec2 cell=instanceMatrix[3].xz/14.;
      float base=mod(3.*cell.x+5.*cell.y,7.);
      float hue=base+aCut.y+aCut.z+2.*aCut.w;
      if(aCut.x==2.&&position.y< -3.1)hue=shaftOrder404(hue);
      vCut=vec4(aCut.x,hue,
        .898*base+.7854*aCut.z+.903*aCut.w,aCut.x==5.?aCut.y/7.:aCut.z);
      vLocal=position;
  `);
  const optics=FS_HEAD+shaftColour404+orderGL+`
    uniform vec4 uShaftGlow404,uShaftSource404;
    uniform vec2 uShaftFlux404;
    varying float vAcross;
    varying vec4 vCut;
    varying vec3 vLocal;
    float clock404(){return uTime*uShaftFlux404.y;}
    float peak404(float x){return 1./(1.+x*x);}
    float sat404(float x){return clamp(x,0.,1.);}
    float stitch404(float x,float w,float aa){
      return (1.-smoothstep(w*.54,w+aa,abs(x)))*min(1.,2.*w/max(.0001,aa));
    }
    // The upper glass, eight luminous windows and warm light rising from
    // the foot are radiance sources, not painted stripes on the metal.
    vec3 reflected404(vec3 ray){
      vec3 d=normalize(ray);
      float rise=abs(d.y),a=atan(d.z,d.x+.00001);
      float az=1.2732395*a;
      float bay=abs(fract(az+.077*d.y+.5)-.5);
      float gold=peak404((d.y-.267)*15.6)+.39*peak404((d.y+.291)*23.);
      float pane=smoothstep(.32,.88,.5+.5*cos(3.*a+d.y*3.47));
      float bar=peak404((bay-.356)*97.);
      vec3 light=mix(vec3(.029,.059,.138),vec3(.737,1.316,1.839),pane)*(.41+.59*rise);
      light+=vec3(1.68,.876,.261)*(gold+.63*peak404((d.y+.712)*31.));
      light+=vec3(2.51,2.14,1.817)*bar*(.267+.731*pane);
      light+=vec3(.424,.733,1.167)*smoothstep(.394,1.,d.y)*(.85+.71*cos(a*2.97));
      light+=vec3(.582,.299,.094)*smoothstep(.481,1.,-d.y);
      float window=dot(d,vec3(-.296,.808,-.51));
      return light+vec3(3.13,2.612,2.2)*peak404((window-1.)*74.);
    }
    vec3 depth404(vec3 c){
      #ifndef HORIZON404
      // A touched jewel illuminates its own cuts first. Thin sheet,
      // gold and pearls borrow colour from their neighbours as the light
      // reaches the eight faces. Object coordinates survive an LOD change.
      float age=uShaftGlow404.w;
      if(age>=0.&&distance(vWPos.xz-vLocal.xz,uShaftGlow404.xy)<.05){
        vec3 delta=vLocal-uShaftSource404.xyz;
        float dist=length(delta);
        float delay=.118*dist+.027*max(-delta.y,0.);
        float t=age-min(2.75,delay)*uShaftGlow404.z;
        float breath=smoothstep(0.,.288,t)*(1.-smoothstep(.37,1.87,t));
        float near=peak404(2.97*dist);
        float echo=smoothstep(.15,.68,t)*(1.-smoothstep(.77,2.81,t));
        vec3 other=shaftGem404(vCut.y),first=shaftGem404(uShaftSource404.w);
        vec3 fire=mix(other,first,.23+.55*near);
        float jewel=1.-step(.5,abs(vCut.x-2.));
        float edge=1.-step(.5,abs(vCut.x-6.));
        float clear=1.-step(.5,abs(vCut.x-5.));
        float falloff=(1.-smoothstep(9.,24.,dist))*(1.-smoothstep(2.8,3.7,age));
        float power=falloff*(.34+.66*uShaftGlow404.z)*(.511*breath+.206*echo);
        // Keep the facets visible. Return more through the brightest
        // cuts, plus a small amount of the selected colour along the ribs.
        vec3 radiance=fire*(.128+.56*jewel+.277*edge+.237*clear+1.18*near);
        vec3 transmitted=c*(.094+(.37+.86*fire)*jewel+.351*edge);
        c+=power*(radiance+transmitted);
      }
      #endif
      float h=clamp((-vWPos.y-4.)/77.,0.,1.);
      // At depth, preserve the jewel colour but low-pass the rapid
      // alternation of bright edge and sky. Use the installed shaft centre
      // for one continuous falloff across all of its eight registers.
      float across=vAcross;
      float d=h*h*(3.-2.*h);
      // At grazing incidence several opposite panels can project onto the
      // same few pixels. Keep the nearer register the dominant source.
      float width=smoothstep(.0,.164,across);
      if(vLocal.y< -3.1)c*=1.-width*.164;
      vec3 glass=mix(vec3(.018,.164,.413),vec3(.034,.308,.603),h);
      vec3 colour=c*mix(vec3(1.),vec3(.771,.812,.963),d)+glass*h*.831;
      return mix(colour,glass*(.693+.286*h)+min(colour,vec3(1.41))*.217,
        .681*across+.177*d);
    }
    float gleam404(){
      return .5+.5*cos(clock404()*.63+vCut.z);
    }
    // Project the same seven silhouettes onto the inset glazing. This
    // doubles as a low-pass representation where the bezels become smaller
    // than one pixel. Derivatives come from the continuous pane coordinates.
    vec4 pendant404(vec4 glass,float relief,float front){
      vec2 q=vec2(2.*vUv.x-1.,clamp(7.*(1.-vUv.y),0.,6.9999));
      float row=floor(q.y),k=abs(row-3.);
      vec2 size=${shapes.map(([w,h],i)=>(i<3?'k<'+(i+.5)+'?':'')+'vec2('+(w/(1.379*H)).toFixed(4)+','+h+')').join(':')};
      vec2 v=vec2(q.x,q.y-row-.5)/size;
      float knot=step(1.5,k)-step(2.5,k);
      float point=k<.5?.121:knot>.5?.04:.814;
      float x=abs(v.x)*(1.+point*min(1.,v.y*v.y));
      float radius=length(vec2(x,v.y));
      vec2 footprint=fwidth(q)/size;
      float aa=clamp(.464*length(footprint),.009,1.17);
      float coverage=(1.-smoothstep(.89-aa,1.+aa,radius))*min(1.,1.6/max(.01,footprint.x));
      float edge=stitch404(radius-1.136,.095,aa);
      float pin=stitch404(q.x,.026,footprint.x*size.x);
      float facet=sat404(.75+.217*v.x-.26*v.y+.212*abs(x-abs(v.y)));
      vec3 tint=shaftGem404(shaftOrder404(vCut.y+row));
      float pulse=.5+.5*cos(.63*clock404()+vCut.z+.636*row);
      vec3 fire=tint*(.386+.616*facet+uShaftFlux404.x*(.199+.179*pulse));
      float shine=peak404(4.*(radius-.83))*(.246+.458*facet);
      vec3 gold=vec3(1.346,.681,.139)*(.736+.267*facet);
      float faint=1.-smoothstep(.494,1.08,aa);
      fire+=shine*(.094+.33*tint)*faint;
      float bezel=max(edge,pin*.71)*faint*(.261+.739*relief);
      vec3 c=glass.rgb+tint*peak404(radius*.86)*uShaftFlux404.x*(.178+.117*pulse);
      c=mix(c,gold,bezel);
      float d=coverage*(.098+.847*relief);
      c=mix(c,fire,d);
      float opacity=max(glass.a,max(bezel,.857*d)*(.102+.898*front));
      return vec4(c,opacity);
    }
    // Opposite signs encode complementary coverage at a tier change.
    // All surfaces and both layers of the same column use the same
    // screen sample. Neither the bed nor a double-bright copy leaks in.
    void transition404(){
      if(vCol.r<.999999){
        float rank=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
        if(vCol.r<0.?rank< -vCol.r:rank>=vCol.r)discard;
      }
    }
    // Internal reflections in an eight-plane pavilion. Project the
    // refracted ray onto each cutting plane, then use its shortest
    // positive path to find the colour and reflected window behind it.
    vec3 stone404(vec3 N,vec3 V,vec3 R,float fresnel,vec3 hue){
      vec2 p=vUv;
      vec3 ray=refract(-V,N,.609);
      float a=.785398*vCut.w;
      vec3 right=vec3(cos(a),0.,-sin(a));
      vec3 front=vec3(sin(a),0.,cos(a));
      if(vLocal.y>-.288)front=vec3(0.,1.,0.);
      vec3 top=cross(front,right);
      vec3 local=vec3(dot(ray,right),dot(ray,top),dot(ray,front));
      vec3 dir=vec3(local.xy,min(-.197,local.z));
      vec3 inside=vec3(p,.19+.236*(1.-length(p)));
      vec3 plane=vec3(0.,0.,-1.);
      float span=5.;
      vec2 wall=vec2(.9238795,.3826834);
      for(int i=0;i<8;i++){
        vec3 q=vec3(wall,-1.009);
        float t=(1.-dot(q,inside))/max(.0001,dot(q,dir));
        if(t<span&&t>0.){span=t;plane=q;}
        wall=.70710678*vec2(wall.x-wall.y,wall.x+wall.y);
      }
      vec3 facet=normalize(plane),backRay=reflect(dir,facet);
      vec2 hit=inside.xy+span*dir.xy;
      vec3 edgeRay=right*backRay.x+top*backRay.y+front*backRay.z;
      vec3 gleam=reflected404(edgeRay);
      float r=length(hit);
      float facetLight=smoothstep(.11,.94,abs(dot(facet,dir)));
      float pulse=gleam404(),vein=abs(fract(1.2732395*atan(hit.y,hit.x+.0001)+.5)-.5);
      float caustic=peak404((r-.726-.131*cos(.613*clock404()+vCut.z+3.*hit.y))*19.);
      float fire=peak404(33.*vein)*(.133+.549*pulse)+caustic*.667;
      vec3 spectrum=.53+.47*cos(vec3(.0,2.0944,4.1888)+9.42*span+6.7*hit.x+.36*clock404());
      vec3 trans=exp(-span*(1.-min(hue,vec3(1.)))*1.28);
      vec3 base=hue*(.187+.533*pulse+.296*facetLight);
      float critical=smoothstep(.758,.801,dot(facet,dir));
      base+=gleam*(.047+.91*trans)*(.106+.63*facetLight);
      base+=mix(vec3(.021,.071,.119),hue,.629)*(.39-.31*critical);
      base+=(.098+.491*sqrt(hue)+spectrum*.688)*fire;
      // Coloured returns from the second facet. Separate neighbouring
      // angular wavelengths near an edge, leaving the central table clear.
      vec3 crossRay=reflect(backRay,normalize(vec3(-plane.y,plane.x,-1.039)));
      float arc=1.27323954*atan(crossRay.y,crossRay.x+.000001);
      float seam=fract(arc+.5+.073*crossRay.z)-.5;
      float edgeWidth=min(.51*length(fwidth(vUv)),.187);
      vec3 gap=vec3(seam)+vec3(-.027,.0,.027)*(1.-abs(crossRay.z));
      vec3 split=.038/(vec3(.038+edgeWidth)+abs(gap));
      float crown=.21+.68*pow(sat404(1.-abs(crossRay.z)),1.51);
      base*=.803+.181*smoothstep(.091,.423,abs(seam));
      base+=split*split*(.229+.924*sqrt(hue))*crown;
      base+=reflected404(R)*(.047+.381*fresnel);
      // Small internal flashes remain attached to their particular cut.
      float flash=peak404(145.*(1.-dot(edgeRay,normalize(vec3(-.377,.804,.571)))));
      base+=(vec3(1.471,1.216,.886)+spectrum*1.47)*flash;
      // A steady light in the pavilion exits through the table and the
      // eight crown facets. Keep the strongest energy in the stone's own
      // wavelengths so its neighbouring facets are still distinguishable.
      float table=peak404(6.18*dot(p,p));
      float spoke=peak404(vein*12.)*(.34+.66*facetLight);
      float glimmer=table*(.753+.357*facetLight)+.671*spoke+.387*caustic;
      float lampScale=vLocal.y>-.23?1.:.427;
      vec3 lamp=hue*(.49+.68*hue);
      float flood=(.079+.19*pulse+glimmer*(.283+.411*pulse))*lampScale;
      base+=uShaftFlux404.x*(lamp*flood+(.077+.196*hue)*glimmer*lampScale);
      #ifndef HORIZON404
      if(vLocal.y>-.32&&dot(vLocal.xz,vLocal.xz)<.54){
        // The central brilliant has a second, staggered pavilion. The
        // direction through the first facet determines which angled window
        // can send its light back through the table.
        vec2 foot=p+.197*local.xy;
        float a=atan(foot.y,foot.x+.00001);
        float radius=length(foot);
        float arc=floor(3.8197186*a+.5)*.26179939;
        vec2 axis=vec2(cos(arc),sin(arc));
        vec2 b=vec2(dot(foot,axis),dot(foot,vec2(-axis.y,axis.x)));
        float second=step(.242,.54*b.x+abs(b.y));
        float angle=arc+(.133-.272*step(0.,b.y))*second;
        vec3 facet=normalize(vec3(cos(angle),sin(angle),-.851-.203*cos(arc*12.)-.151*second));
        vec3 escaped=reflect(dir,facet);
        vec3 returnRay=right*escaped.x+top*escaped.y+front*escaped.z;
        vec3 window=reflected404(returnRay);
        float glow=peak404(31.*(radius-.178-.076*escaped.y));
        // Light leaves the centre of the stone along the refracted
        // viewing ray, so a slender sloping facet can reveal it as well.
        vec3 delta=vLocal-vec3(0.,.496,0.);
        vec3 nearest=delta+ray*clamp(-dot(delta,ray),0.,.85);
        float core=1./(1.+146.*dot(nearest,nearest));
        float caustic=peak404(518.*(1.-dot(escaped,vec3(.721,.645,.252))));
        float clean=1.-smoothstep(.46,.95,radius);
        base*=mix(1.,.667+.256*escaped.z,clean);
        base+=clean*(.179+.413*hue)*window;
        base+=uShaftFlux404.x*(.16+.734*sqrt(hue))*
          (clean*(.52*glow+1.93*caustic)+2.647*core+.151*peak404(9.*radius));
      }
      #endif
      return base;
    }`;
  const opaque=optics+`
    void main(){
      vec3 V=normalize(cameraPosition-vWPos),N=normalize(vN);
      if(dot(N,V)<0.)N=-N;
      vec3 R=reflect(-V,N);
      float f=pow(1.-sat404(dot(N,V)),4.);
      vec3 hue=shaftGem404(vCut.y);
      vec3 env=reflected404(R);
      vec3 c;
      if(vCut.x<1.5||vCut.x>5.5){
        float edge=vCut.x>5.5?1.:0.;
        vec3 metal=mix(vec3(1.,.464,.091),vec3(1.,.714,.287),edge);
        if(vCut.x>.5&&vCut.x<1.5)metal=vec3(.577,.179,.043);
        vec3 F=mix(metal,vec3(1.,.925,.73),.58*f);
        float top=smoothstep(.071,.863,N.y);
        float warm=.5+.5*dot(N,vec3(-.38,.837,-.392));
        float cavity=smoothstep(-.306,.061,sin(vLocal.y*1.477+.61));
        vec2 p=vUv;
        // Burnished centres, a finer incised double line, and bright rims.
        float aa=clamp(fwidth(p.x),.001,.312),ax=min(p.x,1.-p.x);
        float trim=stitch404(ax-.061,.012,aa)+stitch404(ax-.094,.005,aa);
        float grain=cos(744.*p.x+14.*p.y)*max(0.,1.-aa*95.);
        c=F*(.052+.147*warm+.812*env+.105*top);
        // The fine tooling is inset into the collars. Map the bevel to
        // the engraved crest, keeping bright gold on both returned edges.
        #ifndef HORIZON404
          float ridge=peak404(25.*(p.y-.176))+.773*peak404(21.*(p.y-.894));
          float fade=1.-smoothstep(.086,.463,fwidth(p.y));
          c*=1.+fade*(.275*ridge-.317*peak404(11.*(p.y-.322)));
          c+=vec3(.354,.221,.076)*ridge*fade;
        #endif
        c*=.938+.07*cavity+.039*grain;
        c+=vec3(.317,.189,.044)*trim;
        c+=sqrt(hue)*(.055+.084*gleam404())*f;
        // Coloured light spills onto the innermost gold lip. The bright
        // return is strongest where the metal actually faces the stone.
        if(vLocal.y>-.39&&dot(vLocal.xz,vLocal.xz)<1.54){
          vec3 delta=vec3(0.,.396,0.)-vLocal;
          float cosine=sat404(dot(N,normalize(delta)));
          float light=1./(1.+7.5*dot(delta,delta));
          float cell=dot((vWPos.xz-vLocal.xz)/14.,vec2(3.,5.));
          c+=uShaftFlux404.x*shaftGem404(cell)*light*(.714+2.113*cosine);
        }
        #ifdef HORIZON404
        if(vLocal.y>.0&&dot(vLocal.xz,vLocal.xz)<6.53){
          vec2 d=2.*p-1.;
          float flare=1.-smoothstep(.47,1.,length(d*vec2(1.92,1.01)));
          c=mix(c,hue*(1.13+.426*uShaftFlux404.x),flare);
        }
        #endif
        #ifndef HORIZON404
        if(vLocal.y<-.15){
          // Paired cut lines flank the chased lozenges. The engraved
          // recess stays a warm amber under both diffuse and specular light.
          float j=abs(fract(p.x*8.+.5)-.5);
          float band=abs(p.y-.5);
          float pulse=abs(j+.877*band-.334);
          float width=max(fwidth(pulse)*.487,.001);
          float line=stitch404(pulse,.036,width);
          float relief=stitch404(pulse-.072,.026,width);
          float cut=1.-smoothstep(.043,.163,width);
          c*=1.-cut*line*.631;
          c+=vec3(.818,.486,.174)*cut*relief;
        }
        #endif
      }else if(vCut.x<2.5){
        c=stone404(N,V,R,f,hue);
      }else if(vCut.x<3.5){
        float wrap=.5+.5*N.y;
        c=vec3(1.,.872,.653)*(.563+.785*wrap)+env*(.35+.23*f);
        c+=vec3(.173,.196,.297)*pow(1.-sat404(dot(N,V)),2.);
      }else{
        c=mix(vec3(.014,.138,.209),hue,.243)*(.427+.796*gleam404())+env*(.096+.231*f);
        #ifdef HORIZON404
          // Preserve the facets, gold edging, two pointed shoulders
          // and the changing coloured stones of each distant window.
          // Integrate narrow elements over a pixel to avoid a striped grid.
          vec2 p=vec2(2.*vUv.x-1.,vUv.y);
          float x=abs(p.x),dx=clamp(fwidth(p.x),.012,.83);
          float h=min(p.y,1.-p.y),dy=clamp(fwidth(p.y),.001,.24);
          float rib=smoothstep(.872-dx,.958+dx,x);
          float cusp=.034+.146*x*x;
          float returnEdge=stitch404(h-cusp,.012,.157*dx+dy);
          vec3 trim=vec3(1.,.558,.137)*(.441+.47*env);
          float highlight=.66+.17*cos(7.611*p.y+vCut.z)+.147*p.x;
          vec3 etched=mix(vec3(.028,.266,.493),hue,.224)*highlight;
          c=mix(etched+.082*env,trim,max(rib,.787*returnEdge));
          if(vLocal.y< -3.5)c=pendant404(vec4(c,1.),1.,1.).rgb;
        #endif
      }
      transition404();
      gl_FragColor=vec4(depth404(c),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const translucent=optics+`
    void main(){
      vec3 V=normalize(cameraPosition-vWPos),N=normalize(vN);
      float front=step(0.,dot(N,V));
      if(dot(N,V)<0.)N=-N;
      vec3 R=reflect(-V,N),ray=refract(-V,N,.658);
      float side=1.-sat404(dot(V,N)),f=side*side*side;
      vec3 hue=shaftGem404(vCut.y);
      // Back-etched lines read through their own crystal thickness.
      vec2 q=vUv;
      vec2 travel=vec2(dot(ray,vec3(N.z,0.,-N.x)),ray.y)*.085;
      vec2 p=q+travel*vec2(1.,.158);
      float x=abs(2.*p.x-1.),h=min(p.y,1.-p.y);
      float aa=clamp(fwidth(x),.006,.33);
      float arch=(.068+.329*pow(max(0.,1.-x),1.9));
      float corner=stitch404(h-arch,.0038,aa*.27);
      float rib=stitch404(x-.814,.013,aa);
      float slit=stitch404(h-.054,.003,aa*.33);
      vec2 v=vec2(2.*(p.x-.5),6.3*(p.y-.5));
      float petals=length(v)-.309-.098*cos(atan(v.y,v.x+.0001)*8.);
      float bloom=stitch404(petals,.014,aa);
      float tracing=max(max(corner,bloom),max(rib,slit));
      float caustic=peak404((p.y-.314-.184*sin(clock404()*.423+vCut.z+2.119*p.x))*42.);
      float light=gleam404();
      vec3 c=mix(vec3(.021,.226,.384),hue,.287)*(.471+.584*light)+
        reflected404(R)*(.057+.319*f)+reflected404(ray)*.076;
      c+=sqrt(hue)*(.096+.39*caustic);
      float distant=smoothstep(.0,.113,vAcross);
      c=mix(c,vec3(1.366,.693,.146)+.244*sqrt(hue),tracing);
      float alpha=min(.941,mix(.138,.379,front)+.146*f+.432*tracing+.216*distant);
      if(vLocal.y< -3.5){
        vec4 pane=pendant404(vec4(c,alpha),.289*step(.5,vCut.w)+.711*step(1.5,vCut.w),front);
        c=pane.rgb;alpha=pane.a;
      }
      transition404();
      gl_FragColor=vec4(depth404(c),alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const technique=(frag,transparent=false,far=false)=>new T.ShaderMaterial({
    uniforms:{...shared,...uniforms},vertexShader:vertex,fragmentShader:frag,transparent,
    defines:far?{HORIZON404:1}:{},depthWrite:!transparent,side:T.DoubleSide,
    forceSinglePass:true
  });
  const metal=technique(opaque),crystal=technique(translucent,true),cheap=technique(opaque,false,true);
  const reach=LOW?9:15,cells=[],tiers=[],move=new T.Matrix4();
  for(let i=-reach;i<=reach;i++)for(let j=-reach;j<=reach;j++){
    const r=i*i+j*j;
    if(r<=reach*reach)cells.push([i,j,r]);
  }
  cells.sort((a,b)=>b[2]-a[2]);
  for(let tier=0;tier<4;tier++){
    const meshes=[];
    const geometries=build(tier);
    for(const [sheet,g] of geometries.entries()){
      if(!g)continue;
      const m=new T.InstancedMesh(g,sheet?crystal:tier===3?cheap:metal,cells.length);
      m.name='七寶金幢 · '+['細金','鏤花','琉璃','遠列'][tier]+(sheet?' · 內層':'');
      m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*cells.length).fill(1),3);
      m.instanceColor.setUsage(T.DynamicDrawUsage);
      m.renderOrder=sheet?5-tier:tier;
      UNDER.scene.add(m);meshes.push(m);
    }
    tiers.push(meshes);
  }
  const body=tiers[0][0],outer=tiers[3][0];
  const origin=V(1e8,1e8,1e8),count=new Uint16Array(4);
  const edits=new Uint8Array(4),keys=[10.4,23.,57.],bands=[1.01,1.96,4.26];
  let lens=0;
  function emit(i,x,z,w){
    const j=count[i]++,m=tiers[i][0],mat=m.instanceMatrix.array,base=16*j+12;
    if(mat[base]!==x||mat[base+2]!==z||mat[base+1]===0){
      move.makeTranslation(x,TOP,z);
      for(const part of tiers[i])part.setMatrixAt(j,move);
      edits[i]|=1;
    }
    const tint=Math.fround(w);
    if(m.instanceColor.array[3*j]!==tint){
      for(const part of tiers[i])part.instanceColor.setX(j,tint);
      edits[i]|=2;
    }
  }
  function place(){
    const eye=camera.position;
    const scale=budget404.distance*max(.854,min(1.94,.669/Math.tan(camera.fov*PI/360)));
    const cx=Math.round(eye.x/SP),cz=Math.round(eye.z/SP);
    if(origin.distanceToSquared(eye)<.0004&&scale===lens&&Math.round(origin.x/SP)===cx&&Math.round(origin.z/SP)===cz)return;
    origin.copy(eye);lens=scale;
    count.fill(0);edits.fill(0);
    const height=max(eye.y-TOP-hi,TOP+lo-eye.y,0);
    for(const [u,v] of cells){
      const x=(cx+u)*SP,z=(cz+v)*SP;
      const d=hypot(x-eye.x,z-eye.z,height)/scale;
      let i=0;
      while(i<3&&d>=keys[i]+bands[i])i++;
      if(i===3||d<=keys[i]-bands[i])emit(i,x,z,1);
      else{
        const t=(keys[i]+bands[i]-d)/(2*bands[i]);
        const w=t*t*(3-2*t);
        if(w<.00001)emit(i+1,x,z,1);
        else if(w>.99999)emit(i,x,z,1);
        else{emit(i,x,z,w);emit(i+1,x,z,-w);}
      }
    }
    for(let i=0;i<4;i++)for(const m of tiers[i]){
      m.count=count[i];
      if(edits[i]&1)m.instanceMatrix.needsUpdate=true;
      if(edits[i]&2)m.instanceColor.needsUpdate=true;
    }
  }
  place();
  const bed=new T.Mesh(new T.PlaneGeometry(3000,3000).rotateX(-PI/2),new T.ShaderMaterial({
    uniforms:{...shared,...uniforms,uUnderLo519:berylCycle519.uniforms.uUnderLo519,uUnderHi519:berylCycle519.uniforms.uUnderHi519},vertexShader:VS_COMMON,
    fragmentShader:FS_HEAD+shaftColour404+`
      uniform vec2 uShaftFlux404;
      uniform vec3 uUnderLo519,uUnderHi519;
      void main(){
        vec2 p=vWPos.xz,cell=floor(p/14.+.5),q=p/14.-cell;
        float radius=length(q),key=mod(3.*cell.x+5.*cell.y,7.);
        float cone=exp(-10.12*radius*radius);
        float halo=exp(-abs(radius-.287)*101.);
        float rays=pow(.5+.5*cos(8.*atan(q.y,q.x+.00001)),3.)*exp(-radius*6.8);
        float sky=.5+.5*cos(.053*p.x-.047*p.y+1.286*sin(p.x*.062+p.y*.083));
        vec3 below=mix(uUnderLo519,uUnderHi519,sky);
        below+=vec3(1.88,1.019,.181)*(cone*.421+rays*.567+halo*.141);
        below+=shaftGem404(key)*(.233+.061*cos(.63*(uTime*uShaftFlux404.y)+.898*key))*cone;
        gl_FragColor=vec4(below,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  bed.position.y=TOP+lo+.38;UNDER.scene.add(bed);
  window.__underTick=()=>{
    if(start>=0){
      originLight.w=shared.uTime.value-start;
      if(originLight.w>3.72){start=-100;originLight.w=-1;}
    }
    place(); UNDER.render();
  };
  window.__bed=bed;
  window.__pillars={body,outer,depth:80,n:cells.length,place,tiers,palette,levels,succession};
  return {uniforms,probe,light,clear,ratio};
}
const shaftGlow404=goldshaft404(THREE);
