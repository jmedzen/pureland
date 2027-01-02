const shaftStones404=[[1.,.393,.022],[.976,.895,.849],[.019,.123,.995],[.018,.634,.964],
    [.959,.013,.046],[.008,.59,.256],[.481,.058,.848]];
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
  // T0365 and T1753, second contemplation. These are seven artistic
  // readings of the same radiance. The two edge dyes are in linear RGB.
  const motifs=[
    ['青蓮開敷',[.013,1.18,1.42],[1.37,.122,.578]],
    ['水精星河',[.142,.556,1.71],[.76,1.14,1.51]],
    ['翠玉瓔珞',[.014,.831,1.31],[1.34,.789,.117]],
    ['金珀月輪',[1.34,.288,.089],[.173,.974,1.412]],
    ['紅蓮重華',[1.51,.194,.473],[1.4,.832,.134]],
    ['紅碧珠網',[.21,1.16,1.23],[1.32,.421,.188]],
    ['紫晶雲光',[.11,.931,1.49],[1.32,.269,.768]]
  ];
  const p0=phases[0];
  const weights=new Float32Array(8);
  const uniforms={
    uBerylForm527:{value:new T.Vector4(1,0,0,0)},
    uBerylFringe527:{value:new T.Vector4(0,0,0,0)},
    uBerylIris527:{value:new T.Vector3(...motifs[0][1])},
    uBerylHalo527:{value:new T.Vector3(...motifs[0][2])},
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
  let enabled=true,fixed=0,idx=0,nextIdx=0,blend=0,overrideT=null;
  // The palette is stationary through most of the 10-second hold.
  let last=-1,mix=-1;
  function applyPhase(a,b,s){
    if(last===idx&&mix===s)return;
    last=idx;mix=s;
    for(const [k,uk] of keys){
      const va=a[k],vb=b[k];
      uniforms[uk].value.set(va[0]+(vb[0]-va[0])*s,va[1]+(vb[1]-va[1])*s,va[2]+(vb[2]-va[2])*s);
    }
    // Only the two adjacent motifs can contribute during a dissolve.
    weights.fill(0);weights[idx]=1-s;weights[nextIdx]+=s;
    uniforms.uBerylForm527.value.fromArray(weights);
    uniforms.uBerylFringe527.value.fromArray(weights,4);
    for(let i=1;i<=2;i++){
      const dye=i===1?uniforms.uBerylIris527.value:uniforms.uBerylHalo527.value;
      const a0=motifs[idx][i],b0=motifs[nextIdx][i];
      dye.set(a0[0]+(b0[0]-a0[0])*s,a0[1]+(b0[1]-a0[1])*s,a0[2]+(b0[2]-a0[2])*s);
    }
    const shA=a===p0?0:1,shB=b===p0?0:1;
    uniforms.uBerylShift519.value=shA+(shB-shA)*s;
  }
  function update(t){
    const clock=overrideT??t;
    if(!enabled||(reduceMotion&&overrideT===null)){
      idx=nextIdx=enabled?0:fixed;
      blend=0;applyPhase(phases[idx],phases[idx],0);return;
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
    uniforms,phases,motifs,STEP,HOLD,FADE,update,
    setEnabled(v,choice=0){
      enabled=!!v;
      fixed=Number.isInteger(choice)&&choice>=0&&choice<phases.length?choice:0;
      if(!enabled)update(0);
    },
    get enabled(){return enabled;},
    at(t){overrideT=Number.isFinite(t)?t:null;update(t||0);},
    state(){return {enabled,index:idx,next:nextIdx,blend:+blend.toFixed(4),name:phases[blend>.5?nextIdx:idx].name,motif:motifs[blend>.5?nextIdx:idx][0],shift:+uniforms.uBerylShift519.value.toFixed(4)};}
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
  const gold=0,amber=1,gem=2,pearl=3,enamel=4,glass=5,wire=6,plique=7;
  const inlay=8,fillet=9,spine=10,cloisonne=11,bezel=12;
  const levels=[-3.461,-10.998,-19.743,-29.821,-40.846,-52.395,-64.403,-76.813];
  // Only the upper settings are within reach through the floor. Store their
  // real centres, once for the entire grove, independent of the current LOD.
  const settings=[],planes=Array.from({length:8},(_,i)=>radial(i*oct));
  // Width at the first window, fraction of the slot height, projection,
  // silhouette, number of facets at the two nearest distances.
  const shapes=[[.277,.444,.168,'lotus',24,8],[.172,.267,.116,'navette',12,6],
    [.126,.167,.112,'kite',8,4],[.218,.427,.147,'pear',12,6]];
  const originLight=new T.Vector4(0,0,0,-1),source=new T.Vector4();
  // Light from the stones is continuous. The independent event clock is
  // reserved for a visitor's extra pulse, including in reduced-motion mode.
  const uniforms={uShaftGlow404:{value:originLight},uShaftSource404:{value:source},
    uChasing529:{value:null},uShaftFlux404:{value:new T.Vector2(1,reduceMotion?0:1)},uShaftInspect527:{value:0},
    uShaftView527:{value:new T.Vector4()}};
  const look=V(),toward=V();
  let start=-100,focus=null,peering=false;
  function clear(stop=null){
    start=-100;originLight.w=-1;
    focus=stop;uniforms.uShaftInspect527.value=0;
    const view=uniforms.uShaftView527.value;
    if(!focus){view.set(0,0,0,0);return;}
    // Select the lit bay where the camera axis meets the first setting.
    const side=focus.shaftFrame,wide=focus.key==='berylLight';
    const range=(EYE+(focus.y||0)-TOP+(side?.depth||0))/Math.tan(-focus.pitch);
    view.set(SP*Math.round((focus.x-sin(focus.yaw)*range)/SP),
      SP*Math.round((focus.z-cos(focus.yaw)*range)/SP),side?1:0,wide?1:0);
  }
  function ratio(size){
    // A small portrait screen can have just 110 pixels of glass. Use
    // one bounded step while peering down, with a dead band to avoid
    // reallocating the target as the head bobs. Keep the horizon cheap.
    const {under,quick,economy,balanced}=budget404;
    camera.getWorldDirection(look);
    peering=-look.y>(peering ? .318 : .573);
    const area=max(1,size.x*size.y);
    const detail=economy?88000:quick?196000:balanced?484000:LOW?612000:2100000;
    const normal=peering?max(under,min(economy ? .56 : 1,sqrt(detail/area))):under;
    if(!focus)return normal;
    const p=camera.position;
    const range=hypot(p.x-focus.x,p.z-focus.z,p.y-(focus.y||0)-EYE);
    const view=uniforms.uShaftView527.value;
    toward.set(view.x,TOP-(focus.shaftFrame?.depth||0),view.y).sub(p).normalize();
    uniforms.uShaftInspect527.value=(1-T.MathUtils.smoothstep(range,.61,3.75))*
      T.MathUtils.smoothstep(look.dot(toward),.48,.906);
    if(range>3.75){
      focus=null;
      return normal;
    }
    const pixels=economy?139000:quick?240000:balanced?380000:LOW?625000:850000;
    return min(1,max(normal,sqrt(pixels/area)));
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
    function intersect(s,range){
      for(let i=range.first;i<range.limit;i+=3){
        A.fromBufferAttribute(pts,idx[i]);
        B.fromBufferAttribute(pts,idx[i+1]);
        C.fromBufferAttribute(pts,idx[i+2]);
        if(!pickRay.intersectTriangle(A,B,C,false,contact))continue;
        const hit=(contact.y-o.y)/d.y;
        if(hit<t&&hit>0){stone=s;t=hit;}
      }
    }
    for(const s of settings){
      const dist=pickRay.distanceSqToPoint(s.p);
      if(dist<=s.radius2)intersect(s,s);
      if(s.mount&&dist<=s.mount.radius2)intersect(s,s.mount);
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
    if(d.y>-.31||a.y<.1||a.y>7.4+3.2*uniforms.uShaftView527.value.w*uniforms.uShaftInspect527.value)return null;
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
    // Use one outline for a cut and its fitted metal seat. All shapes
    // retain the same optical axis (also the visitor's interaction point).
    const rose='rose',lotus='lotus',pear='pear',drop='drop',emerald='step',kite='kite',navette='navette',cushion='cushion';
    function outline(a,shape){
      const x=cos(a),y=sin(a),X=abs(x),Y=abs(y);
      if(shape===lotus){
        const s=.976+.024*cos(8*a);
        return [x*s,y*s];
      }
      if(shape===rose){
        const s=.932+.068*cos(8*a);
        return [x*s,y*s];
      }
      if(shape===pear||shape===drop)return [x*(1+(shape===pear?-.58:.58)*y)*.894,y];
      if(shape===emerald||shape===cushion){
        // Flat sides and clipped corners, or a softer quatrefoil cushion.
        const s=shape===emerald?1/max(X,Y,(X+Y)*.698):1/Math.sqrt(Math.hypot(x*x,y*y));
        return [x*s,y*s];
      }
      if(shape===kite)return [x/(X+Y),y/(X+Y)];
      if(shape===navette)return [x*(1-.616*y*y),y];
      return [x*(1-shape*.53*y*y),y];
    }
    function ring(p,u,v,n,r,w,rows,count,shape=0,tint=0){
      const rim=Array.from({length:count},(_,i)=>outline(tau*i/count,shape));
      const course=rows.map(([s,d])=>rim.map(([x,y])=>
        p.clone().addScaledVector(u,r*s*x).addScaledVector(v,w*s*y).addScaledVector(n,d)));
      for(let j=0;j<count;j++){
        const k=(j+1)%count;
        for(let i=1;i<rows.length;i++){
          const a=course[i-1],b=course[i];
          const kind=rows[i-1][2]??gold;
          const finish=kind===wire?1:kind===enamel?2:0;
          quad(a[j],a[k],b[k],b[j],p.y<-.86?bezel+finish:kind,tint);
        }
      }
    }
    // A curved cloisonné leaf. Both flanks rise from a return of gold
    // to a polished vein. Split the normals at the vein, not along it.
    function leaf(a,b,across,n,width,lift,colour=enamel){
      const axis=b.clone().sub(a);
      const side=V().crossVectors(axis,n).normalize();
      if(side.dot(across)<0)side.negate();
      for(const sign of [-1,1]){
        const kind=colour===enamel?plique:wire;
        let prev=vertex(a,kind,0,[0,0]);
        for(let j=1;j<5;j++){
          const t=j*.2,arch=sin(t*PI),size=width*arch**.779*(1.168-.407*t);
          const m=a.clone().addScaledVector(axis,t);
          const e=m.clone().addScaledVector(side,sign*size).addScaledVector(n,.137*lift*arch);
          const v=vertex(m.addScaledVector(n,lift*arch),kind,0,[0,t]);
          vertex(e,kind,0,[sign,t]);
          if(j===1)dst.idx.push(prev,v+1,v);
          else square(prev,prev+1,v+1,v);
          prev=v;
        }
        const tip=vertex(b,kind,0,[0,1]);
        dst.idx.push(prev,prev+1,tip);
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
        const [cx,cy]=outline(a,shape);
        const x=s*cx,y=s*cy;
        return [p.clone().addScaledVector(u,r*x).addScaledVector(v,w*y).addScaledVector(n,height*d),[s*cos(a),s*sin(a)]];
      };
      const put=([pos,uv])=>vertex(pos,k,hue,uv);
      function facet(a,b,c){
        const i=put(a);put(b);put(c);dst.idx.push(i,i+1,i+2);
      }
      for(let j=0;j<count;j++){
        const theta=j*tau/count,phi=theta+tau/count,m=(theta+phi)*.5;
        const table=shape===rose?.346:shape===lotus?.456:shape===emerald?.63:shape===kite?.427:.469;
        // Mid-distance crowns meet the pane, which closes their backs.
        // Keep the four cut faces separate for crisp reflections, without
        // paying for a hidden pavilion on all 392 stones.
        const h=detail===-2?-.067/d:0;
        const a=at(theta,1,h),b=at(phi,1,h);
        if(detail<0){
          if(detail===-1)facet([tip,zero],b,a);
          facet(a,b,[top,zero]);continue;
        }
        const e=at(theta,table,1),f=at(phi,table,1);
        if(detail>0){
          const c=shape===lotus?at(m,.752+.068*cos(8*m),.656-.121*cos(8*m)):
            shape===rose?at(m,.724+.083*cos(8*m),.707-.108*cos(8*m)):
            at(m,shape===emerald?.804:.84,shape===emerald?.69:.548);
          const l=at(theta,.988,-.081),t=at(phi,.988,-.081);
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
      if(fine&&p.y>-12){
        const stone={p,tint:hue+face+2*level,bias:r*w*.46,
          radius2:r*r+w*w+d*d,first,limit:dst.idx.length,table:top,normal:n};
        settings.push(stone);
        return stone;
      }
    }
    // A touch on the pavé or a projecting petal lights its central
    // stone. Keep a separate sphere around just this mount so the
    // surrounding windows do not enlarge their picking cones.
    function attachMount(stone,first){
      if(!stone)return;
      const limit=dst.idx.length,p=stone.p;
      let radius2=0;
      for(let i=first;i<limit;i++){
        const j=3*dst.idx[i];
        radius2=max(radius2,sq(dst.p[j]-p.x)+sq(dst.p[j+1]-p.y)+sq(dst.p[j+2]-p.z));
      }
      stone.mount={first,limit,radius2:radius2+.00001};
    }
    // The centre ridge and the stepped edges catch light from different
    // parts of the court.
    // Carry the profile in UV so even the smallest stone keeps a thin rim.
    function millegrain(a,b,n,width,height,tone,steps=8,cut=0,single=false){
      const centre=a.clone().lerp(b,.5),axis=b.clone().sub(a).multiplyScalar(.5);
      // Keep each small stone's orientation fixed. A shared seed on every
      // vertex avoids changing the flash halfway across a diamond.
      const phase=.217*(1.+sin(centre.x*26.7+centre.y*43.1+centre.z*29.4));
      const side=V().crossVectors(axis,n).normalize().multiplyScalar(width);
      const ring=[];
      for(let j=0;j<steps;j++){
        const phi=j*tau/steps,x=cos(phi),y=sin(phi);
        const unit=x*(1-cut*y*y);
        ring.push([centre.clone().addScaledVector(side,unit).addScaledVector(axis,y),[x,y]]);
      }
      const apex=centre.clone().addScaledVector(n,height);
      const triangle=(a,b,c)=>{
        const i=vertex(a[0],inlay,tone+phase,a[1]);
        vertex(b[0],inlay,tone+phase,b[1]);vertex(c[0],inlay,tone+phase,c[1]);
        dst.idx.push(i,i+1,i+2);
      };
      for(let j=0;j<steps;j++){
        const k=(j+1)%steps;
        const start=ring[j],end=ring[k];
        if(single){triangle(start,end,[apex,zero]);continue;}
        const mid=start[0].clone().lerp(end[0],.5).lerp(apex,.372).addScaledVector(n,.31*height);
        const m=[mid,[(start[1][0]+end[1][0])*.314,(start[1][1]+end[1][1])*.314]];
        const cap=[apex,zero];
        triangle(start,end,m);triangle(start,m,cap);triangle(m,end,cap);
      }
    }
    // Space the pavé by length along the fitted bezel. Equal angles
    // would crowd the diamonds at the point of a pear or marquise.
    function pave(seat,n,shape,w,h,count,yScale,z,radius,tone=0){
      const [origin]=outline(0,shape);
      const path=[[w*origin,0,0]];
      let length=0;
      for(let j=1;j<=48;j++){
        const [u,v]=outline(tau*j/48,shape);
        const [x,y]=path[j-1];
        length+=hypot(u*w-x,(v*h-y)*yScale);
        path.push([u*w,v*h,length]);
      }
      let k=1;
      for(let i=0;i<count;i++){
        const dist=(i+.5)*length/count;
        while(dist>path[k][2])k++;
        const [a,b,l]=path[k-1],[c,d,m]=path[k],t=(dist-l)/(m-l);
        const x=a+(c-a)*t,y=b+(d-b)*t,r=radius/yScale;
        millegrain(seat(x,y-r,z),seat(x,y+r,z),n,radius,radius*.81,tone,8,0,true);
      }
    }
    // A chased gold ribbon. The width is measured perpendicular to the
    // curve in the plane of the window, including at the return of a curl.
    function chasing(path,n,width,count){
      const pts=Array.from({length:count+1},(_,i)=>path(i/count));
      let prev;
      for(let j=0;j<=count;j++){
        const t=j/count,p=pts[j],tangent=pts[min(j+1,count)].clone().sub(pts[max(j-1,0)]);
        const w=typeof width==='function'?width(t):width;
        const side=V().crossVectors(tangent,n).normalize().multiplyScalar(w);
        const first=vertex(p.clone().sub(side),fillet,0,[-1,t]);
        vertex(p.clone().addScaledVector(n,.816*w),fillet,0,[0,t]);
        vertex(p.clone().add(side),fillet,0,[1,t]);
        if(j){
          square(prev,prev+1,first+1,first);
          square(prev+1,prev+2,first+2,first+1);
        }
        prev=first;
      }
    }
    function bead(p,r,h=1,k=pearl){
      const sides=fine?6:5,rows=fine&&r>.07?4:3;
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
    brilliant(heart,X,back,up,.716,.716,hi-heart.y,0,choose(32,16,8,8),rose,choose(2,1,0,0));
    if(mid)ring(heart,X,back,up,.76,.76,near?
      [[.927,-.467,amber],[1.177,-.371],[1.278,-.215,enamel],[1.278,-.139],[1.227,-.101,wire],
       [1.163,-.072,amber],[1.087,-.141],[1.017,.026,wire],[.932,.043],[.901,-.057]]:
      [[.92,-.467],[1.2,-.26],[1.21,-.085],[.92,-.04]],choose(32,16,8,8));
    if(fine){
      ring(heart,X,back,up,.728,.728,[[1.11,-.096,enamel],[1.075,.039,wire],[.963,.047]],32,rose);
      // The eight small lotus settings interlock, forming a second
      // corona around the scalloped ruby without closing the drum.
      for(let j=0;j<8;j++){
        const a=j*oct,t=tangent(a);
        for(const sign of [-1,1]){
          leaf(point(a,.019*sign,.226,.739),point(a,.288*sign,.211,.888),t,up,.086,.044,wire);
          bead(point(a,.218*sign,.249,.804),.035,1.08,wire);
        }
        bead(point(a,0,.263,.822),.064);
        bead(point(a+half,0,.194,.918),.04,1,wire);
      }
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
    else if(mid)mould([[levels[0]+.314,1.379],[-2.973,1.715,wire],[-2.662,1.533]]);
    for(face=0;face<8;face++){
      const angle=face*oct,corner=angle+half,T=tangent(angle),R=radial(angle);
      const offset=face===4?-4:face>4?-1:0;
      const Z=R.clone().negate(),Q=tangent(corner),S=radial(corner),tint=face;
      const P=(x,y,z)=>point(angle,x,y,z);
      // A hollow pointed arch ties every upper lip back to a corner rib.
      if(mid){
        glazing(angle,1.533,-2.662,2.175,-.822,lod*7);
        // Each shoulder carries a single, large stone. A close pavé
        // follows the actual perimeter of its cut. The little leaves turn
        // outwards to meet the two arrises without closing the arch.
        const A=V().copy(R).multiplyScalar(.339).addScaledVector(up,.941).normalize();
        const N=V().crossVectors(T,A);
        const centre=P(0,-1.642,1.987);
        const mount=(x,y,z)=>centre.clone().addScaledVector(T,x).addScaledVector(A,y).addScaledVector(N,z);
        const archCut=[pear,lotus,drop,cushion][face%4],width=face%2?.316:.333,height=.641;
        const arch=brilliant(centre,T,A,N,width,height,.157,offset,choose(24,10,6,4),archCut,fine?2:near?1:0);
        if(near){
          const first=dst.idx.length;
          ring(centre,T,A,N,width,height,fine?
            [[1.27,-.046,amber],[1.317,.034,wire],[1.266,.072,enamel],[1.093,.085],
             [1.056,.099,wire],[.969,.056]]:[[1.24,-.028],[1.204,.048],[.964,.055]],fine?32:10,archCut,offset);
          if(fine)pave(mount,N,archCut,1.179*width,1.179*height,32,.585,.083,.032);
          for(const sign of [-1,1]){
            const S=(u,h,r)=>mount(sign*u,h,r);
            const bow=t=>S(.017+.439*sin(PI*t)**.904,-.858+1.714*t,.023+.009*sin(t*PI));
            chasing(bow,N,t=>.017+.017*sin(PI*t),fine?14:7);
            if(fine){
              const plume=t=>S(.154+.519*sin(t*2.394),-.673+1.449*t,.043+.045*sin(PI*t));
              chasing(plume,N,t=>.017+.018*sin(PI*t),12);
              const tendril=t=>{
                const a=1.613-t*5.493,r=.174-t*.146;
                return S(.53+r*cos(a),.486+1.71*r*sin(a),.089);
              };
              chasing(tendril,N,t=>.014+.01*t,14);
              millegrain(S(.525,.35,.103),S(.519,.593,.103),N,.073,.044,0,8,.319);
              millegrain(S(.372,-.539,.037),S(.633,.29,.067),N,.102,.091,1,8,.573);
              millegrain(S(.465,-.177,.068),S(.669,.525,.082),N,.062,.054,0,8,.351);
              millegrain(S(.153,-.731,.053),S(.581,-.368,.076),N,.067,.055,3,8,.476);
              millegrain(S(.482,.661,.094),S(.503,.906,.052),N,.043,.033,2,6,.448);
              for(const end of [-1,1]){
                const [u,v]=outline(end*PI*.25,archCut);
                bead(S(width*u,height*v,.087),.028,1.507,wire);
              }
            }
          }
          attachMount(arch,first);
          if(fine){
            // The outer cornice carries alternating gold lozenges and
            // cabochons. The chamfer itself remains continuous at each corner.
            for(let j=-3;j<=3;j++){
              const x=.272*j;
              if(j%2)bead(P(x,-.396,2.625),.046,1,wire);
              else brilliant(P(x,-.391,2.607),T,up,R,.084,.062,.056,4,6,.227);
            }
          }
        }
        cord(t=>point(corner,0,-2.81+2.274*t,(1.61+.687*t+.123*t*t)/cos(half)),
          t=>.126-.063*sin(PI*t),near?7:1,near?7:4);
        const flower=P(0,.048,1.626);
        const long=face%2===0,cut=long?pear:emerald;
        const rx=long?.379:.31,ry=long?.694:.541,count=choose(16,8,6,4);
        brilliant(flower,T,Z,up,rx,ry,.169,offset,count,cut,fine?1:0);
        if(near){
          ring(flower,T,Z,up,rx,ry,
            fine?[[1.168,-.026,enamel],[1.174,.028],[1.092,.079,wire],[.975,.045]]:
              [[1.156,-.033],[1.094,.056],[.979,.027]],count,cut);
        }
        for(const sign of [-1,1]){
          // The long pear cuts open out to the rim. In the alternating
          // bays, a stepped tablet nestles between a pair of folded leaves.
          const edge=t=>P(sign*(.027+(.472+.076*(long?1:-1)*(2*t-1))*sin(PI*t)**.746),
            .073+.062*sin(PI*t),.856+1.594*t);
          // At distance two folded flanks read like the wire. Spend the
          // saved faces on the gems between the petals and at the rim.
          const width=t=>.018+.019*sin(PI*t);
          if(near)cord(edge,width,fine?14:7,4,wire);
          else chasing(edge,up,width,4);
          if(fine){
            if(!long){
              leaf(P(.29*sign,.097,1.29),P(.212*sign,.122,2.246),T,up,.139,.065);
              bead(P(.125*sign,.107,2.294),.035);
            }
            const curl=t=>{
              const b=-.72+t*5.16,r=.312-.251*t;
              return P(sign*(.548+r*cos(b)),.071+.06*sin(t*PI),2.136+r*sin(b));
            };
            cord(curl,t=>.013+.029*(1-t),15,5);bead(curl(1),.066);
            leaf(P(.382*sign,.116,1.444),P(.666*sign,.136,1.933),T,up,.096,.064);
          }
        }
        if(near){
          const eye=point(corner,0,.036,2.189);
          brilliant(eye,Q,S.clone().negate(),up,.21,.508,.155,3+offset,8,navette,fine?1:0);
          for(const sign of [-1,1]){
            const wick=t=>point(corner,sign*(.016+.238*sin(PI*t)**.937),.002+.075*sin(PI*t),1.605+1.134*t);
            cord(wick,t=>.03+.019*sin(t*PI),fine?10:6,5);
            if(fine){
              for(let j=0;j<3;j++)bead(P(sign*(.354+.233*j),.066,2.541),.058-.009*j,.955,j%2?wire:pearl);
              leaf(P(.145*sign,.098,2.498),P(.92*sign,.098,2.493),R,up,.066,.048,wire);
            }
          }
          const crest=point(corner,0,.066,2.782);
          brilliant(crest,Q,S.clone().negate(),up,.142,.164,.136,5+offset,8,face%2?kite:cushion);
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
        }else{
          const inward=S.clone().negate();
          brilliant(point(corner,0,.036,2.189),Q,inward,up,.21,.508,.155,3+offset,4,navette,-1);
          brilliant(point(corner,0,.066,2.782),Q,inward,up,.142,.164,.136,5+offset,4,kite,-1);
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
        [[-.419,1.379],[.009,1.821],[.314,1.379]])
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
              near?spine:gold,j);
          }
          // Seven main stones retain their optical axes. Four different
          // arrangements of the central jewel alternate around the shaft.
          const pitch=step/7,centre=(high+low)*.5,r=(r0+r1)*.5;
          const design=(face+level+2)%4;
          const heart=[lotus,pear,emerald,navette][design];
          const master=fine&&level===0;
          const seat=(x,v,z)=>P(x*s,centre+v*pitch,r+z);
          let medallion;
          for(let row=0;row<7;row++){
            const k=abs(row-3);
            const [radius,length,projection,shape,n,m]=shapes[k];
            const w=radius*s,h=length*pitch;
            const f=(row+.5)/7,axis=r0+(r1-r0)*f;
            const jewel=P(0,high-step*f,axis+.067);
            const cut=k===0?heart:row===0?drop:row===2?pear:row===4?navette:
              row===1?emerald:shape;
            const count=master?n:detailed?(k===0?16:k===2?4:8):near?m:4;
            const detail=master?(k===0?2:k===2?0:1):detailed?(k===0?1:0):near?-1:-2;
            const stone=brilliant(jewel,T,up,R,w,h,near?projection:max(.131,projection),row,count,cut,detail);
            if(!near)continue;
            if(k===0)medallion=stone;
            if(master||(detailed&&k!==2)||k===0){
              const rows=master&&k===0?
                [[1.171,-.071,amber],[1.216,.001],[1.189,.045,wire],[1.134,.035,enamel],
                 [1.062,.054,wire],[1.017,.074],[.96,.038]]:
                detailed?[[1.193,-.032,amber],[1.162,.022],[1.066,.053,wire],[.975,.026]]:
                  [[1.159,-.014],[1.084,.035,wire],[.957,.016]];
              ring(jewel,T,up,R,w,h,rows,master?count:k===0&&!deep?12:8,cut,row);
            }
          }
          if(near){
            // Open lotus corolla. Each small cut has its own axis, crown
            // and gold return, with the tip free of the pane.
            const first=dst.idx.length;
            if(master)pave(seat,R,heart,shapes[0][0]*1.102,shapes[0][1]*1.102,36,.621,.117,.011,2);
            // The scalloped foil holds the small petals together, leaving
            // pierced gaps on the shoulders. Use the same polar coordinates
            // for the outline, its gilt return and the fired enamel within.
            const lobes=design===2?8:12;
            if(fine||level<3){
              const steps=lobes*(master?8:detailed?4:2);
              const petals=detailed?lobes:-lobes;
              const core=vertex(seat(0,-.113,.025),cloisonne,petals,zero);
              for(let i=0;i<steps;i++){
                const angle=i*tau/steps;
                const r=.878+.081*cos(angle*lobes)+.041*cos(angle*lobes*.5);
                const uv=[cos(angle),sin(angle)];
                vertex(seat(.502*uv[0]*r,.838*uv[1]*r-.113,.017),cloisonne,petals,uv);
                dst.idx.push(core,core+1+i,core+1+(i+1)%steps);
              }
            }
            if(detailed){
              for(let i=0;i<lobes;i++){
                const phi=i*tau/lobes,c=cos(phi),d=sin(phi);
                const out=1-.116*(i%2);
                const axis=(a,b,z)=>seat(a*c,b*d,z);
                millegrain(axis(.278,.451,.114),axis(.493*out,.831*out,.085),R,
                  i%2?.061:.073,.051,i%2?1:0,master?8:6,.416);
                if(master){
                  const a=phi+PI/lobes;
                  const x=.363*cos(a),y=.621*sin(a);
                  millegrain(seat(x,y-.045,.078),seat(x,y+.045,.078),R,.031,.024,2,6,0,true);
                  if(i%2===0){
                    const [u,v]=outline(phi,heart);
                    bead(seat(.267*u,.427*v,.142),.024,1.257,wire);
                  }
                }
              }
            }
            attachMount(medallion,first);
            for(const sign of [-1,1]){
              const M=(x,y,z)=>seat(x*sign,y,z);
              for(const end of [-1,1]){
                const U=(x,y,z)=>M(x,y*end,z);
                const arc=q=>U(.012+.397*sin(q*PI*.876),1.625+1.713*q,.035+.02*sin(PI*q));
                chasing(arc,R,q=>.013+.024*sin(q*PI),master?12:detailed?8:deep?3:4);
                if(detailed){
                  const sling=q=>U(.45*cos(.5*PI*q),1.712*q,.034+.028*sin(q*PI));
                  chasing(sling,R,.019,master?9:5);
                  // Counter-curving tendrils cradle the satellites above
                  // and below the central rosette.
                  const scroll=q=>{
                    const theta=1.54+q*5.712,b=.214-.188*q;
                    return U(.268+b*cos(theta),1.199+b*1.684*sin(theta),.078+.013*q);
                  };
                  chasing(scroll,R,t=>.017+.016*(1-t),master?15:9);
                  millegrain(U(.29,1.063,.099),U(.281,1.346,.102),R,.076,.069,3,master?8:6,.296);
                  millegrain(U(.082,1.47,.033),U(.454,1.856,.061),R,.086,.064,1,master?8:6,.678);
                  millegrain(U(.077,2.002,.069),U(.364,2.516,.067),R,.09,.076,3,master?8:6,.33);
                  if(master){
                    const bow=q=>U(.09+.323*q,1.875+.48*q-.092*sin(q*PI),.046);
                    chasing(bow,R,.017,6);
                    for(let j=0;j<5;j++){
                      const f=(j+1)/6;
                      const at=arc(.175+f*.327);
                      bead(at,.025+.015*f,1.147);
                    }
                    // Fine gold work follows the small end drops.
                    chasing(q=>U(.048+.273*sin(PI*q),2.446+.926*q,.044),R,.017,8);
                    millegrain(U(.191,2.921,.063),U(.398,3.356,.032),R,.081,.058,0,8,.52);
                  }
                }
              }
              if(detailed)bead(P(sign*.383,y-.011,1.816*s),.068);
            }
            const catchStone=P(0,y-.081,1.776*s);
            brilliant(catchStone,T,up,R,.184,.167,.134,1,8,design%2?cushion:rose,detailed?1:0);
            if(detailed){
              ring(catchStone,T,up,R,.193,.178,[[1.18,-.06],[1.057,.058,wire],[.932,.023]],12,0,1);
              for(const sign of [-1,1])millegrain(P(sign*.183,y-.063,s*1.78),
                P(sign*.441,y-.074,s*1.791),R,.067,.052,1,6,.375);
            }
            if(fine){
              chasing(q=>P(0,low+step*q,r1+.026+(r0-r1)*q),R,.014,1);
              const clasp=point(t,0,y+.161,s*1.79);
              brilliant(clasp,tangent(t),up,Q,.129,.141,.117,4,detailed?8:4,kite);
              if(detailed)ring(clasp,tangent(t),up,Q,.129,.141,
                [[1.29,-.048,enamel],[1.186,.028],[1.079,.06,wire],[.931,.035]],8,kite,4);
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
    if(mid)for(face=0;face<8;face++){
      const a=face*oct,T=tangent(a),R=radial(a);
      const v=up.clone().addScaledVector(R,-.492).normalize();
      brilliant(point(a,0,lo+1.553,1.809),T,v,V().crossVectors(T,v),.361,.398,.144,0,near?8:4,.392,near?0:-1);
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
  // Keep the same filigree on the smaller windows. Project the four
  // master designs once, before any instancing. Red holds the gold wires
  // and bezels, green the leaves, blue the pavé. The seven raised crowns
  // stay separate so their facets and colour still respond to the visitor.
  function traceryMap(g){
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=1024;
    const ctx=canvas.getContext('2d',{alpha:false});
    const {position:p,aCut:cut}=g.attributes,indices=g.index.array;
    const paths=[new Path2D(),new Path2D(),new Path2D()];
    const lo=levels[1]+.314,top=levels[0]-.419;
    for(let i=0;i<indices.length;i+=3){
      const first=indices[i],side=cut.getZ(first),kind=cut.getX(first);
      if(side>=4||cut.getW(first)!==0)continue;
      const y=p.getY(first),head=y> -3.;
      if(head?y>-.78||y< -2.68:y>top||y<lo)continue;
      const enamel=kind===inlay;
      if(!enamel&&kind!==fillet&&kind!==bezel&&kind!==bezel+1)continue;
      const tint=Math.floor(cut.getY(first));
      const path=paths[enamel?(tint===0?2:tint===2?0:1):0];
      const n=planes[side];
      for(let j=0;j<3;j++){
        const k=indices[i+j],h=p.getY(k),u=p.getX(k)*n.z-p.getZ(k)*n.x;
        const v=head?(h+2.662)/1.84:(h-lo)/(top-lo);
        const r=head?1.533+.642*v:1.379*(1.012-.012*v);
        const x=128*side+64+59*u/(r*H),b=head?176-160*v:1008-800*v;
        if(j)path.lineTo(x,b);
        else path.moveTo(x,b);
      }
      path.closePath();
    }
    for(const [i,d] of paths.entries()){
      ctx.fillStyle=['#ff0000','#00ff00','#0000ff'][i];
      ctx.fill(d);
    }
    const tex=new T.CanvasTexture(canvas);
    tex.anisotropy=2;
    tex.name='金幢 · 四面鏤花';
    return tex;
  }
  const vertex=VS_COMMON.replace('void main(){',`
    ${orderGL}
    attribute vec4 aCut;
    uniform vec4 uShaftView527;
    uniform float uShaftInspect527;
    varying float vEcho527;
    varying float vPattern529;
    varying float vAcross;
    varying vec4 vCut;
    varying vec3 vLocal;
    void main(){
      vec2 lateral=cameraPosition.xz-instanceMatrix[3].xz;
      vAcross=smoothstep(166.,4120.,dot(lateral,lateral));
      vec2 delta=instanceMatrix[3].xz-uShaftView527.xy;
      vEcho527=uShaftInspect527*step(1.,dot(delta,delta));
      vec2 cell=instanceMatrix[3].xz/14.;
      float base=mod(3.*cell.x+5.*cell.y,7.);
      float hue=base+aCut.y+aCut.z+2.*aCut.w;
      if((aCut.x==2.||aCut.x>11.5)&&position.y< -3.1)hue=shaftOrder404(hue);
      if(aCut.x>=7.5&&aCut.x<11.5)hue=aCut.y;
      vCut=vec4(aCut.x,hue,
        .898*base+.7854*aCut.z+.903*aCut.w,aCut.x==5.?aCut.y/7.:aCut.z);
      vPattern529=mod(aCut.z+aCut.w,4.);
      vLocal=position;
  `);
  const optics=FS_HEAD+shaftColour404+orderGL+`
    uniform vec4 uShaftGlow404,uShaftSource404;
    uniform vec2 uShaftFlux404;
    varying float vAcross;
    varying vec4 vCut;
    varying vec3 vLocal;
    varying float vEcho527;
    varying float vPattern529;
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
        if(vLocal.y<-.86&&uShaftSource404.y<-.86){
          // Return the extra light through the cuts. A uniform wash
          // would clip the reds and fill the dark facets of the ruby.
          float wave=peak404(10.*(dist-.944*t))*uShaftGlow404.z;
          if(jewel>.5){
            float r=length(vUv);
            float wedge=1.27323954*atan(vUv.y,vUv.x+.00001);
            float spoke=abs(fract(wedge+.5)-.5);
            float star=peak404(26.*(r*(1.+.986*spoke)-.583));
            float sparkle=star+.56*peak404(27.*spoke)*smoothstep(.06,.4,r);
            float returnLight=dot(c,other)/max(.023,dot(other,other));
            radiance=fire*(.034+.293*min(1.,returnLight)+.21*wave);
            radiance+=(.187+.561*sqrt(other))*sparkle*(.343+.916*wave)*near;
            transmitted=c*(.273+.43*fire+.269*wave);
          }else if(abs(vCut.x-8.)<.5){
            // The accents keep their own colour as light reaches them.
            float gleam=peak404(4.*length(vUv));
            radiance=(.663+.437*sqrt(first))*(.066+.978*wave)*(.251+gleam);
            transmitted=c*(.177+.439*wave);
          }else{
            radiance*=.53;
          }
        }
        c+=power*(radiance+transmitted);
      }
      #endif
      // Keep one depth cue down each continuous column. The shadows turn
      // cobalt first, with the warm rims still readable near the foot.
      float h=smoothstep(5.,82.,-vWPos.y);
      float fog=1.-(1.-.787*h)*(1.-.704*vAcross);
      vec3 glass=mix(vec3(.006,.032,.116),vec3(.013,.091,.227),h);
      vec3 distant=c*mix(vec3(1.),vec3(.104,.188,.423),fog)+glass*fog;
      // Neighbouring standards remain illuminated when inspecting a jewel.
      // Roll off their highlights without erasing the colours in shadow.
      return mix(distant,glass*.321+min(distant,vec3(2.39))*vec3(.496,.553,.736),vEcho527);
    }
    float gleam404(){
      return .5+.5*cos(clock404()*.63+vCut.z);
    }
    // Mip filtering resolves the gold lines into a continuous glint when
    // a complete bay recedes to only a handful of pixels.
    uniform sampler2D uChasing529;
    vec3 mount529(vec3 c,vec3 reflection){
      bool head=vLocal.y> -3.5;
      vec2 p=vec2(128.*vPattern529+5.+118.*vUv.x,
        head?848.+160.*vUv.y:16.+800.*vUv.y);
      vec3 w=texture2D(uChasing529,p/vec2(512.,1024.)).rgb;
      vec3 light=vec3(1.35,.726,.157)*w.r+vec3(.043,.51,.524)*w.g+
        vec3(1.124,1.313,1.662)*w.b;
      float cover=dot(w,vec3(1.));
      return c*(1.-cover)+light*(.631+.34*reflection+.151*gleam404());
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
      else if(vLocal.y<-.86&&vLocal.y>-2.581)front=normalize(.941*front-vec3(0.,.339,0.));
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
      #ifndef HORIZON404
      // Scintillation. Fold the refracted exit into the eight actual
      // pavilion sectors. Neighbouring triangular facets see opposite
      // windows, with a thin white reflection on their shared edge.
      vec2 exitPoint=p+.166*local.xy;
      float sector=1.27323954*atan(exitPoint.y,exitPoint.x+.00001);
      float band=floor(sector+.5),crossing=fract(sector+.5)-.5;
      float dist=length(exitPoint);
      float slope=dist*(1.+.574*abs(crossing));
      float lip=smoothstep(.547,.557,slope);
      float planeId=band+.54*sign(crossing)*(1.-lip);
      float heading=planeId*.785398+vCut.z*.49;
      float key=.5+.5*sin(heading*3.+.7*backRay.y+3.8*R.y-4.18*lip+.279*clock404());
      float light=smoothstep(.43,.95,key);
      float lustre=peak404(37.*(dot(R,vec3(.525,.813,-.252))-.87));
      float splitFire=peak404(66.*(slope-.55))+.37*peak404(84.*(dist-.886));
      float sheen=.68*light+1.14*lustre+.559*splitFire;
      float resolved=1.-smoothstep(.029,.323,edgeWidth);
      vec3 body=base*base/(.348+base)*(.173+.698*light+.33*facetLight);
      body+=hue*(.047+.069*pulse)+(.154+.624*hue)*sheen;
      vec3 white=vec3(1.113,1.139,1.21)+.65*spectrum;
      body+=white*(.076*sheen+.373*splitFire*key+1.93*lustre*light+.57*flash);
      base=mix(base*.744,body,resolved);
      // A tiny white catch-light lies on the table's edge. Give a
      // small subset of stones a glint at any moment, with a fixed
      // angular size cap on distant and mobile views.
      float angle527=vCut.y*2.391+vCut.z;
      vec2 seat=.634*vec2(cos(angle527),sin(angle527));
      vec2 at=p-seat-.124*local.xy;
      vec2 cross527=abs(mat2(.947,.322,-.322,.947)*at);
      float glint=peak404(72.*min(cross527.x,cross527.y))*peak404(6.73*max(cross527.x,cross527.y));
      float halo=peak404(29.*length(at));
      float wink=smoothstep(.49,.998,cos(.674*clock404()+angle527+2.11*V.z));
      base+=white*(2.29*glint+2.24*halo)*wink*(1.-smoothstep(.017,.084,edgeWidth));
      if(vLocal.y<-.86){
        // A second set of kite facets returns the image of the windows
        // beneath the table. Keep the dark reflecting facets between the
        // light ones, with just a sliver of dispersed light at the edges.
        vec2 face=p+.082*local.xy;
        float radius=length(face);
        float wedge=1.27323954*atan(face.y,face.x+.00001);
        float halfFace=fract(wedge+.5)-.5;
        float flute=abs(halfFace);
        float radial=radius*(1.+.986*flute);
        float star=step(radial,.583);
        float scale=floor(wedge+.5)+sign(halfFace)*(.275+.364*star);
        float angle=.78539816*scale;
        float axis=angle*5.+dot(R,vec3(2.663,-2.419,2.34))+2.77*star;
        float bounce=.5+.5*cos(axis+.77*local.z+.191*clock404());
        float frost=smoothstep(.523,.976,bounce);
        float inner=peak404(16.*(radial-.57));
        float outline=stitch404(radius-.933,.013,edgeWidth);
        float seam=stitch404(radial-.572,.008,edgeWidth)+
          stitch404(flute*radius,.005,edgeWidth)*smoothstep(.026,.297,radius);
        float lift=.017+.813*frost+.147*light+.102*facetLight;
        float arrow=step(.25,abs(flute))*step(.4,radius);
        lift*=.174+.826*step(.297,bounce+arrow*.164);
        float rim=peak404(21.*(radius-.772));
        vec3 rich=hue*(.271+.729*hue);
        vec3 colour=rich*(.023+.519*lift+.097*inner)+base*(.039+.233*lift);
        vec3 caustics=vec3(.916,.884,.963)+.296*spectrum;
        float bright=peak404(131.*(dot(R,vec3(-.486,.811,.324))-.901));
        float line=peak404(71.*(dot(edgeRay,vec3(.14,.676,.723))-.757));
        float window=peak404((dot(R,vec3(.368,.811,-.448))-.587)*43.);
        float reflection=.054*rim+.252*seam+.212*outline+.331*line+.988*bright+.582*window;
        colour+=caustics*reflection*(.318+1.068*frost)+vec3(.048,.047,.091)*fresnel;
        colour+=uShaftFlux404.x*(rich*(.035+.062*pulse+inner*.358+rim*.147)+
          (.096+.361*sqrt(hue))*seam*lift);
        float direction=.91+.271*sin(vCut.z+vCut.y);
        vec2 g=p-.644*vec2(cos(direction),sin(direction))+.122*vec2(local.x,-local.y);
        float flare=peak404(71.*min(abs(g.x),abs(g.y)))*peak404(6.5*length(g));
        float sparkle=.5+.5*cos(dot(V,vec3(5.63,8.267,3.477))+.81*clock404()+vCut.z+vCut.y*2.69);
        sparkle*=sparkle;
        colour+=white*((3.21*glint+2.16*halo)*wink+sparkle*sparkle*(2.79*flare+.721*peak404(15.*length(g))));
        base=mix(base*.759,colour,resolved);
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
      if(vCut.x<1.5||(vCut.x>5.5&&vCut.x<6.5)){
        float edge=vCut.x>5.5?1.:0.;
        vec3 metal=mix(vec3(1.,.539,.108),vec3(1.,.784,.379),edge);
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
        c=F*(.028+.114*warm+1.017*env+.078*top);
        float silk=peak404(18.*(R.y-.488+.102*R.x));
        c+=mix(metal,vec3(1.,.881,.539),.4)*(1.06+.46*edge)*silk;
        // The fine tooling is inset into the collars. Map the bevel to
        // the engraved crest, keeping bright gold on both returned edges.
        #ifndef HORIZON404
          float ridge=peak404(25.*(p.y-.176))+.773*peak404(21.*(p.y-.894));
          float fade=1.-smoothstep(.086,.463,fwidth(p.y));
          c*=1.+fade*(.275*ridge-.317*peak404(11.*(p.y-.322)));
          c+=vec3(.354,.221,.076)*ridge*fade;
        #endif
        float shade=smoothstep(.037,.72,dot(env,vec3(.293,.571,.136)));
        c*=.511+.391*shade+.048*cavity+.039*grain;
        c+=vec3(1.437,1.081,.575)*peak404(37.*(R.x+.34*R.z-.304))*(.416+.579*edge);
        // Separate bright polished rims from the darker relief of the shaft.
        if(vLocal.y<-.66){
          float shoulder=.491+.509*abs(dot(N,normalize(vec3(.813,.4,-.42))));
          c=c*(.211+.716*shoulder)+F*(.083+.519*silk);
        }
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
          if(vLocal.y<-3.1){
            float roll=peak404(7.5*(p.y-.526));
            vec3 burnish=mix(vec3(.763,.364,.087),vec3(.937,.661,.268),edge);
            vec3 gilt=burnish*(.179+.357*env+.489*silk+.201*roll);
            gilt+=vec3(1.047,.793,.417)*(peak404(19.*(p.y-.172))+.531*ridge);
            c=mix(c,gilt,.69);
          }
        }
        #endif
      }else if(vCut.x>11.5){
        // The setting shares the stone's colour key. Its polished lip
        // reflects the stone, then fades into a dark enamel channel.
        float x=vUv.y;
        float aa=clamp(fwidth(x),.005,.48);
        float rim=stitch404(x-.131,.074,aa)+stitch404(x-.887,.077,aa);
        float face=dot(R,vec3(.644,.358,-.676));
        float bright=peak404(23.*(face-.369))+.551*peak404(14.*(face+.289));
        float roll=peak404(8.*(x-.383+.193*face));
        float polish=peak404(23.*(x-.66-.27*face));
        vec3 metal=mix(vec3(.926,.457,.087),vec3(1.06,.706,.334),step(12.5,vCut.x));
        vec3 light=vec3(1.36,1.111,.697);
        c=metal*(.113+.411*env+.357*bright+.419*roll+.546*f);
        c+=light*(.207*rim+.485*polish+.273*bright);
        c+=uShaftFlux404.x*hue*(.086+.241*roll)*(.29+.67*gleam404());
        if(vCut.x>13.5){
          vec3 shade=mix(vec3(.001,.018,.056),vec3(.011,.085,.076),roll);
          c=mix(shade+.018*env+.029*hue,c,.071+.391*rim);
        }
      }else if(vCut.x>10.5){
        float r=length(vUv);
        float aa=clamp(.47*length(fwidth(vUv)),.002,.26);
        float a=abs(vCut.y)*atan(vUv.y,vUv.x+.00001);
        float vein=cos(a),petal=.5+.5*vein;
        float glint=peak404((r-.82+.014*V.z)*24.);
        vec3 blue=mix(vec3(.007,.014,.051),vec3(.013,.207,.237),petal*.721+glint*.279);
        blue+=vec3(.028,.192,.224)*peak404(13.*(r-.83))*petal;
        vec3 gilt=vec3(1.14,.626,.166)*(.32+.441*env+glint*.663);
        float rim=stitch404(1.-r,.051,aa)+stitch404(.879-r,.016,aa);
        float rib=stitch404(sin(.5*a)*r,.044,aa*4.);
        c=mix(blue,gilt,max(rib,clamp(rim,0.,1.)));
        c+=vec3(1.307,1.231,.908)*stitch404(1.-r,.016,aa)*petal;
        // At distance the same lobes carry a small enamel marquise in
        // place of each free-standing petal. Fade it under one pixel.
        if(vCut.y<0.){
          float diamond=abs(sin(.5*a))+.203+4.39*abs(r-.776);
          float edge=smoothstep(.71-2.*aa,.89+2.*aa,diamond);
          vec3 stone=mix(vec3(.009,.473,.456),vec3(.982,1.17,1.44),.5+.5*cos(.5*a));
          c=mix(c,stone*(.69+.493*glint),(1.-edge)*(1.-smoothstep(.11,.36,aa)));
        }
      }else if(vCut.x>9.5){
        // The fluted corner has two polished rolls and a recessed vein.
        // Interpolate across the bevels, not along the eighty-metre grain.
        float course=vCut.y;
        float u=(course<3.5?vUv.x:1.-vUv.x);
        float panel=min(course,7.-course);
        float x=clamp((panel-1.+u)/3.,0.,1.);
        float aa=clamp(fwidth(x),.002,.24);
        float offset=.028*dot(V.xz,vec2(.842,-.566));
        float band=peak404(23.*(x-.503+offset));
        float rim=stitch404(x-.648,.038,aa)+stitch404(x-.112,.024,aa);
        float thread=stitch404(x-.744,.019,aa);
        float shine=.572+.389*dot(env,vec3(.48,.4,.12));
        shine+=.29*peak404(8.*(vUv.y-.545+.272*V.x));
        vec3 body=mix(vec3(.122,.047,.017),vec3(.461,.249,.071),smoothstep(.14,.643,x));
        body+=vec3(1.896,1.541,.893)*band+vec3(1.084,.662,.227)*rim;
        body+=vec3(.667,.366,.091)*peak404(13.*(x-.219));
        vec3 blue=vec3(.006,.052,.093)+vec3(.023,.127,.141)*peak404(27.*(x-.883));
        c=mix(body*shine,blue,smoothstep(.707-aa,.76+aa,x));
        c+=vec3(1.327,.839,.317)*thread;
      }else if(vCut.x>8.5){
        float aa=clamp(fwidth(vUv.x)*.563,.021,.67);
        float x=vUv.x+.24*dot(R,vec3(.287,.644,-.476));
        float spec=stitch404(x-.061,.164,aa);
        float line=stitch404(x+.74,.086,aa);
        float gleam=peak404(6.*(x-.286));
        vec3 gold=vec3(1.,.556,.155);
        c=gold*(.113+.439*env+.173*gleam);
        c+=vec3(1.417,1.144,.632)*(.617*spec+.143*line+.46*gleam);
      }else if(vCut.x>7.5){
        vec2 uv=vUv;
        float r=length(uv),aa=clamp(length(fwidth(uv))*.443,.001,.351);
        vec3 tint=vCut.y<.5?vec3(.601,.829,1.):vCut.y<1.5?vec3(.008,.318,.297):
          vCut.y<2.5?vec3(.91,.542,.144):vec3(.031,.128,.617);
        float az=atan(uv.y,uv.x+.0001);
        float cut=floor(az*1.27324+.5);
        float azimuth=fract(vCut.y)*14.478;
        float turn=azimuth+dot(R,vec3(4.73,3.118,2.351))+vCut.z;
        float fire=.5+.5*cos(cut*2.87+turn+.197*clock404());
        float edge=1.-smoothstep(.743-aa,.838+aa,r);
        float shine=stitch404(r-.529,.022,aa)*.421+peak404(14.*(fire-.998));
        vec3 bright=tint*(.064+1.331*fire*fire+env*.257)+(.156+sqrt(tint))*(shine+.142*env)*.781;
        bright+=vec3(.776,.917,1.18)*peak404(41.*(dot(R,vec3(-.541,.794,.274))-.899));
        float point=peak404(31.*(1.-cos(azimuth+dot(V,vec3(-8.91,5.62,6.957))+.61*clock404())));
        float glint=peak404(14.*min(abs(uv.x),abs(uv.y)))*peak404(2.64*r);
        bright+=vec3(1.39,1.315,1.24)*point*(glint*3.6+.263+.328*fire);
        vec3 bezel=vec3(1.146,.665,.192)*(.173+.317*env+.953*peak404(27.*(r-.89)));
        c=mix(bezel,bright,edge);
      }else if(vCut.x>6.5){
        // Cobalt glass over peacock enamel. The feathered inner colour
        // is strongest at the bend and catches a pale line on both lips.
        float a=abs(vUv.x),w=clamp(fwidth(vUv.x)*.411,.013,.31);
        float vein=stitch404(a,.106,w);
        float rim=stitch404(1.-a,.184,w);
        float body=sin(vUv.y*3.14159);
        float veinlet=peak404((a-.437-.182*cos(8.33*vUv.y))*9.36);
        float fill=.327+.361*body+.212*veinlet+.143*gleam404();
        vec3 under=mix(vec3(.005,.027,.118),vec3(.019,.569,.508),body*fill);
        vec3 line=vec3(.926,.558,.149)*(.421+.773*env)+vec3(.477,.299,.128);
        c=mix(under+env*(.11+.501*f)+.062*sqrt(hue),line,max(vein,rim));
        c+=vec3(.064,.157,.182)*veinlet*body;
      }else if(vCut.x<2.5){
        c=stone404(N,V,R,f,hue);
      }else if(vCut.x<3.5){
        float wrap=.5+.5*N.y;
        vec3 lustre=mix(vec3(.442,.559,.791),vec3(1.,.866,.663),smoothstep(.163,.929,wrap));
        c=lustre*(.513+.924*wrap)+env*(.322+.23*f);
        c+=vec3(2.27,2.05,1.843)*peak404(28.*(1.-dot(R,vec3(-.469,.804,.365))));
        c+=vec3(.173,.196,.297)*pow(1.-sat404(dot(N,V)),2.);
      }else{
        c=mix(vec3(.006,.137,.182),hue,.044)*(.363+.694*gleam404())+env*(.035+.19*f);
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
          c=mount529(c,env);
        #endif
      }
      transition404();
      // UNDER is a private, opaque colour target. Carry the foreground
      // setting in inverse alpha so the floor does not fill every recess
      // with blue. The glass layer naturally attenuates the coverage.
      float mount=(1.-.36*vAcross)*(1.-.216*smoothstep(17.,82.,-vLocal.y));
      gl_FragColor=vec4(depth404(c),1.-mount);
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
      vec3 env=reflected404(R);
      vec3 c=mix(vec3(.021,.226,.384),hue,.287)*(.471+.584*light)+
        env*(.057+.319*f)+reflected404(ray)*.076;
      c+=sqrt(hue)*(.096+.39*caustic);
      float distant=smoothstep(.0,.113,vAcross);
      c=mix(c,vec3(1.366,.693,.146)+.244*sqrt(hue),tracing);
      float alpha=min(.941,mix(.138,.379,front)+.146*f+.432*tracing+.216*distant);
      if(vLocal.y< -3.5){
        vec4 pane=pendant404(vec4(c,alpha),.289*step(.5,vCut.w)+.711*step(1.5,vCut.w),front);
        // Light reflected into the crystal behind the settings. The
        // coloured caustic stays tied to its own window and setting.
        float course=clamp(7.*(1.-vUv.y),0.,6.9999);
        vec2 uv=vec2(vUv.x-.5,fract(course)-.5);
        float glow=peak404(19.*dot(uv,uv));
        vec3 dye=shaftGem404(shaftOrder404(vCut.y+floor(course)));
        c=pane.rgb+uShaftFlux404.x*dye*glow*(.29+.368*light);
        alpha=pane.a;
        // A translucent pool of cobalt behind the openwork. Let the
        // opposite side show through at the outer corners of the panel.
        vec2 field=vec2(2.*q.x-1.,(q.y-.5)*7.);
        float dome=length(field*vec2(1.,.973));
        float backing=1.-smoothstep(.59,1.117,dome);
        float recess=.826+.144*backing;
        vec3 glaze=vec3(.004,.039,.09)*(.671+.29*light);
        glaze+=vec3(.004,.054,.049)*peak404(9.*(dome-.827));
        glaze+=dye*(.073+.041*light)*glow;
        float undercoat=recess*front;
        c=mix(c,glaze,undercoat);
        alpha=mix(alpha,.987,undercoat);
      }else{
        // Dark blue enamel reflects the flame setting in the inclined arch.
        float edge=length(vec2(2.*q.x-1.,2.*q.y-1.));
        float shadow=front*(1.-smoothstep(.916,1.58,edge));
        vec3 blue=vec3(.007,.038,.083)+.026*hue+.047*reflected404(ray);
        c=mix(c,blue,.942*shadow);
        alpha=mix(alpha,.978,shadow);
      }
      if(vCut.w>.5||vLocal.y< -30.)c=mount529(c,env);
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
  // Accumulate glass coverage in UNDER's inverse alpha, too. With the
  // default source-over alpha an opaque cobalt panel reads as bare floor.
  crystal.blending=T.CustomBlending;
  crystal.blendSrcAlpha=T.ZeroFactor;
  crystal.blendDstAlpha=T.OneMinusSrcAlphaFactor;
  const reach=LOW?9:15,cells=[],tiers=[],move=new T.Matrix4();
  for(let i=-reach;i<=reach;i++)for(let j=-reach;j<=reach;j++){
    const r=i*i+j*j;
    if(r<=reach*reach)cells.push([i,j,r]);
  }
  cells.sort((a,b)=>b[2]-a[2]);
  for(let tier=0;tier<4;tier++){
    const meshes=[];
    const geometries=build(tier);
    if(tier===0)uniforms.uChasing529.value=traceryMap(geometries[0]);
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
  // From the centre of a 14 m square, keep its four bordering columns
  // outside the dither band at standing height and the default lens.
  const edits=new Uint8Array(4),keys=[12.,25.,57.],bands=[1.31,2.24,4.26];
  let lens=0,placedFor=null;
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
    if(origin.distanceToSquared(eye)<.0004&&scale===lens&&placedFor===focus&&Math.round(origin.x/SP)===cx&&Math.round(origin.z/SP)===cz)return;
    origin.copy(eye);lens=scale;placedFor=focus;
    const view=uniforms.uShaftView527.value;
    // In portrait eco mode the first panel falls on the 0/1 split.
    // Resolve just the inspected column to its actual cuts and prongs.
    // Ease it back into the same transition band on departure.
    const lock=focus&&(view.z>.5||focus.key==='goldShaft')?
      1-T.MathUtils.smoothstep(hypot(eye.x-focus.x,eye.z-focus.z,eye.y-EYE-(focus.y||0)),.61,3.75):0;
    count.fill(0);edits.fill(0);
    const height=max(eye.y-TOP-hi,TOP+lo-eye.y,0);
    for(const [u,v] of cells){
      const x=(cx+u)*SP,z=(cz+v)*SP;
      let d=hypot(x-eye.x,z-eye.z,height)/scale;
      if(lock&&x===view.x&&z===view.y)d-=lock*max(0,d-keys[0]+bands[0]);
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
        vec3 below=mix(uUnderLo519*.294,uUnderHi519*.402,sky);
        below+=vec3(1.88,1.019,.181)*(cone*.153+rays*.208+halo*.064);
        below+=shaftGem404(key)*(.118+.049*cos(.63*(uTime*uShaftFlux404.y)+.898*key))*cone;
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
  return {uniforms,probe,light,clear,ratio,pendantDepth:-(TOP+levels[0])};
}
const shaftGlow404=goldshaft404(THREE);
