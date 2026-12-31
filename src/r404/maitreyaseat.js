// The lotus seat of T0452 is the iconographic starting point. The jewels
// between the petals and the luminous veins recall the seventh contemplation
// of T0365. The number and curves of the petals are artistic choices.
function maitreyaSeat404(T,day,model){
  const {x,y,z,H,yaw}=model,scale=H/8.4,compact=LOW;
  const levelCount=3,offset=.42;
  const {sin,cos,PI,max,min,abs}=Math,tau=2*PI;
  const batches=[],node=new T.Object3D(),sector=tau/16;
  const uniforms={...day.uniforms,uRobeBase:{value:new T.Vector4(x,y,z,1/scale)},
    uHallCentre404:{value:new T.Vector3(lecture404.site[0],lecture404.platform+9.12,lecture404.site[1])},
    uRobeTurn:{value:new T.Vector2(cos(yaw),sin(yaw))}};
  const materials=[maitreyaSeatLight404(T,uniforms,compact,false),
    maitreyaSeatLight404(T,uniforms,compact,true)];
  const colours={
    light:'ffe097',gold:'efa53b',amber:'f18b32',ivory:'fff6df',moon:'e2f6fa',
    pearl:'fff0eb',coral:'ee5352',wine:'b71c40',ruby:'d9204a',aquamarine:'37d6c8',
    teal:'039592',blue:'0d5fb0',lapis:'1f5cdb',periwinkle:'a6d5fc'
  };
  const {light,gold,ivory,moon,pearl,coral,ruby,teal,blue,lapis,aquamarine}=colours;
  const plane=lecture404.platform;
  const bottom=(plane-y)/scale;
  const deferClose=compact&&!!document.defaultView;
  let builtClose=null;
  function add(g,name,level,center=0,count=1,shadow=false){
    if(Array.isArray(shadow)){shadow.push(g);return;}
    const at=[],mesh=new T.InstancedMesh(g,materials[level===2?1:0],count);
    mesh.name='彌勒菩薩 · '+name;
    mesh.layers.set(1);
    for(let k=0;k<count;k++){
      const angle=yaw+k*tau/count;
      const px=x+sin(yaw)*scale*center,pz=z+cos(yaw)*scale*center;
      node.position.set(px,y,pz);node.rotation.y=angle;
      node.scale.setScalar(scale);node.updateMatrix();
      mesh.setMatrixAt(k,node.matrix);
      at.push([px,y,pz,scale,angle]);
    }
    mesh.computeBoundingSphere();mesh.visible=false;
    scene.add(mesh);
    if(shadow)day.cast(mesh);
    batches.push({mesh,at,level,far:level!==0});
  }
  function build(level,capture=null){
    const f=atelier404(T),{V,P,lathe,ring,rod,sweep,grid,part,ellipsoid,bead,geometry,mix,au,jade,crystal,nacre}=f;
    const put=(g,name,lvl,center=0,count=1,shadow=false)=>add(g,name,lvl,center,count,capture||shadow);
    const close=level===0,far=level===2;
    const seg=(n,m,k)=>close?(compact?max(m,Math.round(.65*n)):n):far?k:m;
    const dot=(p,r,h,c,k=nacre)=>{
      // Reserve the exact polar/equatorial ratio for each stone. A cut
      // cabochon can then solve both interfaces in the fragment shader.
      if(k===crystal)part(4+h/r);
      if(far||(!close&&r<.045))bead(p,r,h,c,k);
      else ellipsoid(p,r,h,c,k,seg(r>.067?16:9,7,5),seg(r>.067?9:6,4,3));
      if(k===crystal)part(0);
    };
    // A continuous blue-glass foot carries a gold waist. Reserve a shallow
    // convex seat within the corolla so the seated robe can touch the lotus
    // along its whole lower edge, including the nearer folded knee.
    part(0);
    const outline=[
      [.001,bottom+.009,teal],[3.141,bottom+.009,blue],[3.334,bottom+.024,blue],
      [3.423,-2.313,teal],[3.451,-2.248,aquamarine],[3.394,-2.197,teal],
      [3.211,-2.121,blue],[3.025,-1.967,lapis],[2.973,-1.935,teal],
      [2.899,-1.863,blue],[2.844,-1.769,lapis],[2.808,-1.64,teal],
      [2.887,-1.556,blue],[2.993,-1.45,teal],[3.105,-1.412,aquamarine],
      [3.122,-1.35,teal],[3.037,-1.278,blue],[2.967,-1.229,teal],[.001,-1.229,teal]
    ];
    lathe(V(),outline,jade,seg(160,96,48));
    const rims=[
      [3.34,bottom+.039,.04],[3.446,-2.28,.046],[3.418,-2.225,.039],[3.358,-2.168,.022],
      [3.012,-1.961,.034],[2.953,-1.903,.024],[2.928,-1.868,.03],
      [2.865,-1.593,.033],[2.903,-1.548,.021],[3.062,-1.444,.042],[3.136,-1.376,.034]
    ];
    for(const [r,h,w] of rims){
      if(far&&w<.031)continue;
      ring(V(0,h),r,w,w>.034?gold:light,au,seg(136,72,48),seg(8,5,4));
    }
    // A shell-pink upper rim turns to ivory where it meets the garment.
    lathe(V(),[[.001,-1.286],[2.79,-1.286],[2.94,-1.16],[3.07,-.823],[3.09,-.466],
      [3.139,-.253],[3.132,-.113],[3.052,-.02,'f99f88'],[2.97,.013,'ec9841'],
      [2.899,.031,'ffe6b1'],[2.66,.048,'ffdec2'],[1.506,.054,ivory],[.001,.057,ivory]],nacre,seg(128,80,48),'db376a');
    for(const [r,h,w] of [[2.99,.009,.021],[3.091,-.044,.012],[3.122,-.101,.021]])
      ring(V(0,h),r,w,light,au,seg(144,80,48),seg(7,5,4));
    put(geometry(),'琉璃金輪與蓮心',level,offset,1,true);

    // One sixteenth of the chased girdle. The little network lies over,
    // rather than inside, the curved waist of the polished stone.
    part(0);
    const ellipse=(a,r,h,rx,ry,z0,w,c,segments=24)=>{
      const point=t=>P(a+sin(t*tau)*rx/r,r+z0,h+ry*cos(t*tau));
      sweep(point,w,c,au,seg(segments,13,7),seg(6,4,3));
    };
    if(!far){
      for(const b of [-1,1]){
        const path=t=>P(sector*.5*b*t,2.97+.06*sin(t*PI),-1.577-.215*sin(PI*t*.92));
        sweep(path,.012,light,au,seg(15,9,5),seg(6,4,3));
        for(let k=1;k<8;k++)dot(path(k/8),.03,.031,k===4?light:pearl,k===4?au:nacre);
        for(const side of [-1,1]){
          const scroll=t=>{
            const a=b*sector*(.099+.346*t),ridge=.062*sin(PI*t);
            const h=-1.742+.114*cos(PI*t)+side*ridge;
            return P(a,2.884+.04*cos(PI*t),h);
          };
          sweep(scroll,t=>.01+.009*sin(PI*t),gold,au,seg(22,11,4),seg(6,4,3));
        }
      }
      ellipse(0,2.971,-1.706,.109,.147,.014,.021,gold);
      ellipse(0,2.971,-1.706,.077,.116,.048,.01,light);
    }
    dot(P(0,2.997,-1.706),.072,.116,ruby,crystal);
    dot(P(sector*.5,2.967,-1.683),.054,.084,aquamarine,crystal);
    if(close)for(const b of [-1,1]){
      for(let j=1;j<5;j++)dot(P(b*sector*j/10,3.365,-2.182),.018,.018,pearl);
    }
    // Folded, downward-facing leaves between two fillets of the foot.
    for(const k of [-1,1]){
      const under=(u,t)=>{
        const v=2*u-1,w=sin(PI*t)**.811;
        const a=sector*(k*.25+.231*v*(.009+w*(1.174-.332*t)));
        return P(a,3.035+.298*t+.111*w-.074*v*v*w+.037*w*cos(PI*v*1.43),
          -1.941-.238*t+.039*v*v*w);
      };
      grid(seg(12,7,4),seg(12,6,4),(u,t)=>{
        const c=mix(k>0?teal:blue,moon,.04+.49*t+.241*abs(2*u-1)**2);
        return [under(u,t),c,jade];
      });
      if(!far)for(const u of [.009,.99])sweep(t=>under(u,t),.009,light,au,seg(14,8,4),4);
      if(close)sweep(t=>under(.5,t),.005,light,au,14,4);
      // Paired nacre inlays rise to the seated figure on the inner rim.
      const inner=(u,t)=>{
        const v=2*u-1,w=sin(PI*t)**.776;
        const a=sector*(k*.25+.259*v*(.003+w));
        return P(a,1.813+1.236*t,.032+.019*t+.036*w*(1-v*v));
      };
      grid(seg(12,7,4),seg(14,7,4),(u,t)=>{
        const c=mix(pearl,'ff9670',.119+.493*t+.357*abs(2*u-1));
        return [inner(u,t),c,nacre];
      });
      if(!far)sweep(t=>inner(.499,t),.006,light,au,seg(16,8,4),4);
    }
    part(1);
    // Each petal has an independent front, return, rounded lip, axial ridge
    // and channels fanning out along its surface. The tips turn outwards.
    const layers=[
      [2.741,3.237,-.701,.287,.481,.043,'e94367','ffe0bb'],
      [2.768,3.599,-1.157,.085,.489,.536,'d81947','ff9a95'],
      [2.831,3.951,-1.349,-.371,.478,0,'aa0844','ff6876']
    ];
    for(const [row,[base,tip,start,end,wide,shift,root,edge]] of layers.entries()){
      const mid=shift*sector;
      function at(u,t,side=0){
        const v=2*u-1,b=sin(PI*t),lobe=(.003+b**.764)*(1.093-.164*t);
        const theta=mid+(v*wide*lobe+.049*t+.017*b)*sector;
        const curl=.206*b*v*v+.031*b*v;
        const ridge=.08*b*(cos(PI*v*1.47)+.21*cos(PI*v*3.37));
        const thick=(.008+.071*b*(1.-v*v))*side;
        const r=base+(tip-base)*(.293*t+.707*sin(t*PI*.5))
          +.244*b+.136*t**6+ridge-curl+thick;
        const h=start+(end-start)*(.377*t+.623*t*t)-.098*b+.081*b*v*v
          +.014*b*cos(PI*v*2.)+.047*t**6-thick*(1.036-.925*t);
        return P(theta,r,h);
      }
      const shape=(u,t,side)=>{
        const v=abs(u*2-1);
        let col=mix(root,edge,.047+.357*t+.441*t**5);
        col=mix(col,ivory,.019*(1-v*v)+.497*v**6+.217*t**6);
        return [at(u,t,side),col,crystal,0,u,t];
      };
      const m=seg(23,13,7),n=seg(26,14,8);
      grid(m,n,(u,t)=>shape(u,t,1));
      if(!far)grid(m,n,(u,t)=>shape(1-u,t,-1));
      part(0);
      for(const u of [0,1]){
        grid(seg(3,2,1),n,(v,t)=>{
          const q=u?v:1-v,p=at(u,t,2*q-1);
          return [p,light,au];
        });
        if(!far)sweep(t=>at(u,t,.95),t=>.007+.005*sin(PI*t),light,au,seg(27,14,7),seg(5,4,3));
      }
      if(!far){
        for(const branch of close?[-2,-1,0,1,2]:[0]){
          const fn=t=>{
            const a=.131+.812*t;
            const u=.5+branch*(.036+.112*sin(1.873*t));
            return at(u,a,1.038);
          };
          sweep(fn,t=>(.0016+.0034*sin(PI*t))*(branch?.573:1),branch?'ffca8f':light,au,seg(29,13,7),4);
        }
      }
      part(1);
    }
    part(0);
    // Mani jewels resting in gold sockets between the outer leaves.
    const a=sector*.527,r=3.911,h=-.725,p=P(a,r,h);
    rod(P(a,3.192,-1.236),p,.04,gold,au,seg(9,6,4));
    dot(p,.104,.131,'fcae32',crystal);
    if(!far){
      ellipse(a,r,h,.121,.15,-.006,.014,light);
      if(close){
        ellipse(a,r,h,.147,.177,.004,.008,gold);
        for(let j=0;j<16;j++){
          const turn=tau*j/16;
          const pt=(rad,d)=>P(a+sin(turn)*.147*rad/r,r+d,h+.177*rad*cos(turn));
          if(j%4)dot(pt(1,.009),.015,.015,pearl);
          else{
            const clip=t=>pt(1-.361*t*t,.009+.051*t);
            sweep(clip,.008,light,au,7,5);
            dot(clip(1),.011,.011,light,au);
          }
        }
      }
      for(const s of [-1,1]){
        const blade=t=>P(a+s*(.026*t+.012*sin(PI*t)),r+.014*sin(PI*t),h-.213+.226*t);
        sweep(blade,t=>.01+.013*sin(PI*t),gold,au,seg(12,7,3),5);
      }
    }
    put(geometry(),'十六分寶蓮 · 三重仰蓮與覆蓮',level,offset,16,true);
    maitreyaBack404(f,{add:put,level,close,far,seg,dot,colours});
  }
  for(let level=deferClose?1:0;level<levelCount;level++)build(level);
  if(deferClose){
    const mid=batches.filter(b=>b.level===1);
    const getClose=k=>{
      if(!builtClose){builtClose=[];build(0,builtClose);}
      const g=builtClose[k];builtClose[k]=null;
      return g;
    };
    const closeBatches=[];
    for(let k=0;k<mid.length;k++){
      const src=mid[k],g=buffers406.lazy(src.mesh.geometry,()=>getClose(k));
      const mesh=new T.InstancedMesh(g,materials[0],src.at.length);
      mesh.name=src.mesh.name;mesh.layers.set(1);
      for(let i=0;i<src.at.length;i++){
        const [px,py,pz,S,A]=src.at[i];
        node.position.set(px,py,pz);node.rotation.y=A;
        node.scale.setScalar(S);node.updateMatrix();
        mesh.setMatrixAt(i,node.matrix);
      }
      mesh.computeBoundingSphere();mesh.visible=false;scene.add(mesh);
      if(k<2)day.cast(mesh);
      closeBatches.push({mesh,at:src.at,level:0,far:false});
    }
    batches.unshift(...closeBatches);
  }
  let selected=-1;
  function update(eye){
    const zoom=max(1,min(3.8,.625/Math.tan(camera.fov*PI/360)));
    const d=Math.hypot(eye.x-x,eye.z-z,max(0,y-eye.y,eye.y-y-H));
    const distance=d/(zoom*budget404.distance*(compact?.793:1));
    const level=d>285?3:distance<(selected===0?27:24)?0:distance<(selected===1?68:63)?1:2;
    if(deferClose&&level!==0&&d>90){
      let dropped=false;
      for(const b of batches)if(b.level===0&&buffers406.unload(b.mesh.geometry))dropped=true;
      if(dropped)builtClose=null;
    }
    if(level===selected)return;
    if(deferClose&&level===0)for(const b of batches)if(b.level===0)buffers406.ensure(b.mesh.geometry);
    for(const b of batches){
      const on=b.level===level;
      if(!on&&compact&&b.mesh.visible&&!buffers406.waiting(b.mesh.geometry))b.mesh.geometry.dispose();
      b.mesh.visible=on;
    }
    selected=level;
  }
  update(camera.position);
  return {batches,update};
}

// The jewel light and transmitted image use the same HDR layer as the
// hall's enamel columns. The coloured veins are defined in each leaf's UV
// frame and filtered by their angular size to prevent shimmering at a walk.
function maitreyaSeatLight404(T,uniforms,compact,far){
  return new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,
    defines:{...(compact?{COMPACT403:1}:{}),...(far?{SHRINE_DISTANT:1}:{})},
    vertexShader:`
      attribute vec3 jewel;
      attribute float finish,organ404;
      uniform vec4 uRobeBase;
      uniform vec2 uRobeTurn;
      uniform vec3 uSun403;
      varying vec3 vW,vN,vColour;
      varying vec3 vRole;
      varying vec2 vST;
      // Add the soft contact of the folded legs and the robe hem near the
      // seat, where the shadow-map bias is wider than a fold of fabric.
      vec3 seated(vec3 p){
        vec2 q=uRobeTurn;
        return vec3(q.x*p.x-q.y*p.z,p.y,q.y*p.x+q.x*p.z);
      }
      float hem(vec3 p,vec3 d,vec3 centre,vec3 radii){
        vec3 o=(p-centre)/radii,r=d/radii;
        float hit=max(0.,-dot(o,r)/dot(r,r));
        float sky=1.-smoothstep(.96,1.71,length(o));
        float shadow=1.-smoothstep(.83,1.26,length(o+hit*r));
        return .683*sky+.317*shadow;
      }
      float drape(vec3 p){
        if(p.y<-.51||p.y>.318)return 0.;
        vec3 light=seated(uSun403);
        float core=hem(p,light,vec3(0.,.83,.394),vec3(1.84,.91,1.571));
        vec3 q=vec3(abs(p.x),p.yz);
        light.x*=sign(p.x+.000001);
        float knee=hem(q,light,vec3(1.93,.856,.896),vec3(.812,.817,.918));
        float ankle=hem(q,light,vec3(.723,.73,1.601),vec3(1.156,.732,.637));
        return max(core,max(knee,ankle))*smoothstep(-.51,-.03,p.y);
      }
      void main(){
        mat4 frame=modelMatrix*instanceMatrix;
        vec4 p=frame*vec4(position,1.);
        vW=p.xyz;vN=normalize(mat3(frame)*normal);
        vColour=jewel;
        vec3 q=seated((p.xyz-uRobeBase.xyz)*uRobeBase.w);
        vRole=vec3(organ404,finish,drape(q));vST=uv;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:sunlight404+`
      varying vec3 vW,vN,vColour;
      varying vec3 vRole;
      varying vec2 vST;
      uniform sampler2D uThrough404;
      uniform mat4 uProject404;
      uniform vec3 uHallCentre404;
      uniform float uClarity404;
      float sat(float x){return clamp(x,0.,1.);}
      float wire(float value,float width){
        float pixel=max(.0001,fwidth(value));
        float dist=abs(fract(value+.5)-.5);
        return (1.-smoothstep(width,width+.64*pixel,dist))*(1.-smoothstep(.23,.56,pixel));
      }
      // Project the window bays, gilded mullions and green-tinted floor
      // onto a polished surface. Input directions are in world space.
      vec3 hall(vec3 ray){
        vec3 limit=vec3(10.051,9.12,10.051);
        vec3 room=clamp(vW-uHallCentre404,-limit+.001,limit-.001);
        vec3 hit=(mix(-limit,limit,step(vec3(0.),ray))-room)/(ray+vec3(.000013));
        float t=min(min(hit.x,hit.y),hit.z);
        vec3 q=room+t*ray;
        vec3 floorRay=mix(vec3(.068,.243,.261),vec3(.344,.957,.994),sat(.76+.54*ray.y));
        float gold=.5+.5*cos(2.16*length(q.xz));
        floorRay+=vec3(.587,.191,.044)*gold;
        float az=abs(q.x)>abs(q.z)?q.z:q.x;
        float pier=1.-smoothstep(.28,.73,abs(abs(az)-3.373));
        float bar=smoothstep(.867,.98,cos(6.9*az));
        float pane=.213+.787*smoothstep(-8.,-2.,q.y);
        vec3 window=mix(vec3(.026,.116,.268),vault404(ray)*1.141,pane);
        window=mix(window,vec3(.956,.187,.099),pier);
        window+=vec3(.513,.343,.129)*bar;
        vec3 ceiling=mix(vec3(.021,.063,.146),vec3(.907,.411,.094),gold);
        vec3 field=mix(window,floorRay,smoothstep(8.71,9.12,-q.y));
        return mix(field,ceiling,smoothstep(8.71,9.12,q.y));
      }
      vec3 through(vec3 ray,float reach,vec3 room){
        #ifdef SHRINE_DISTANT
          return room;
        #else
          if(uClarity404<.01)return room;
          vec4 clip=uProject404*vec4(vW+ray*reach,1.);
          vec2 uv=.5+.5*clip.xy/max(.001,clip.w);
          float edge=max(abs(uv.x-.5),abs(uv.y-.5));
          float cover=step(0.,clip.w)*(1.-smoothstep(.372,.498,edge));
          if(cover<.001)return room;
          vec3 raw=textureLod(uThrough404,uv,.86).rgb;
          return mix(room,min(raw,vec3(4.3)),.548*cover);
        #endif
      }
      // Unit ellipsoid in a frame parallel to the axis of the cabochon.
      // Travel to its positive exit root. The second line is used only by
      // rays that undergo total internal reflection in the first pavilion.
      vec3 gemLight(vec3 v,vec3 n,vec3 smoothN,vec3 dye,float aspect){
        vec3 axes=vec3(1.,aspect,1.);
        vec3 x=normalize(smoothN*axes),ray=refract(-v,n,.642);
        float lengthInside=0.;
        #ifdef COMPACT403
        for(int flight=0;flight<1;flight++){
        #else
        for(int flight=0;flight<2;flight++){
        #endif
          vec3 d=ray/axes;
          float reach=max(.001,-2.*dot(x,d)/max(.0001,dot(d,d)));
          x=normalize(x+d*reach);
          vec3 other=normalize(x/axes);
          float a=atan(other.z,other.x+.00001);
          float cut=.39269908*(floor(a/.39269908)+.5);
          vec3 bevel=vec3(cos(cut)*length(other.xz),other.y,sin(cut)*length(other.xz));
          other=normalize(mix(other,bevel,.724));
          lengthInside+=reach;
          vec3 exitRay=refract(ray,-other,1.557);
          if(dot(exitRay,exitRay)>.001){ray=exitRay;break;}
          ray=reflect(ray,other);
        }
        vec3 env=through(ray,1.363,hall(ray));
        vec3 absorption=exp(-lengthInside*(vec3(1.474)-1.237*dye));
        float fire=pow(sat(dot(ray,normalize(vec3(.816,.285,-.854)))),16.);
        float caustic=pow(sat(dot(ray,normalize(vec3(.336,-.641,.594)))),18.);
        vec3 warm=vec3(1.,.816,.443)*(1.911*fire+2.661*caustic);
        return dye*(.166+.337*hall(reflect(ray,n)))+env*absorption*1.308+warm;
      }
      void main(){
        vec3 v=normalize(cameraPosition-vW);
        vec3 n=normalize(vN+vec3(.0000001));
        vec3 c=vColour;
        float role=vRole.x,type=vRole.y;
        bool petal=abs(role-1.)<.5,disc=abs(role-2.)<.5,body=abs(role-3.)<.5;
        bool gold=type<.5,stone=type>.5&&type<1.5,cut=type>1.5&&type<2.5;
        vec3 tri=cross(dFdx(vW),dFdy(vW));
        tri*=inversesqrt(max(dot(tri,tri),1.e-29));
        if(dot(tri,v)<0.)tri=-tri;
        if(dot(n,v)<0.)n=-n;
        vec3 smoothN=n;
        if(cut&&!petal)n=normalize(mix(n,tri,.804));
        vec3 r=reflect(-v,n);
        float ndv=sat(dot(v,n)),rim=1.-ndv,f=pow(rim,4.);
        float sun=sat(dot(r,uSun403));
        float wrap=sat(.46+.54*dot(n,uSun403));
        float block=0.;
        #ifndef SHRINE_DISTANT
          if(!disc&&!body)block=shade403(vW,n);
        #endif
        vec3 env=hall(r);
        vec3 l1=normalize(vec3(-.866,.469,.412));
        vec3 l2=normalize(vec3(-.129,.827,-.423));
        vec3 l3=normalize(vec3(.485,.285,-.833));
        float line=sat(dot(r,l1)),cool=sat(dot(r,l2)),fire=sat(dot(r,l3));
        vec3 hi=vec3(3.047,2.857,2.281)*(pow(sun,116.)+.755*pow(line,118.));
        hi+=vec3(1.251,1.547,1.757)*pow(cool,73.);
        hi+=vec3(1.871,1.061,.407)*pow(fire,45.);
        float soft=.159*pow(sun,14.)+.119*pow(line,11.);
        vec3 lit;
        if(disc){
          float a=vST.x*6.2831853,h=sat(vST.y);
          float ray=.701*wire(97.*vST.x+.171*cos(11.*a),.041);
          ray+=.269*wire(181.*vST.x+.132*cos(7.*a),.024);
          float arcs=.5+.5*cos(22.*a+.696*cos(4.*a));
          vec3 spectrum=.5+.5*cos(14.*a+h*.921+vec3(.127,2.251,4.37));
          float arc=smoothstep(.271,.923,h);
          float halo=smoothstep(.313,.77,h)*(1.-smoothstep(.825,.919,h));
          float moon=exp(-36.*abs(h-.832));
          vec3 d=refract(-v,n,.748);
          vec3 reflected=through(d,4.1,hall(d));
          lit=c*(.901+.302*arcs*arc)+vec3(1.,.486,.127)*(.214+.513*halo);
          lit+=spectrum*arc*(.122+.208*ray)+vec3(1.316,.976,.461)*ray*halo;
          lit+=vec3(1.431,.871,.31)*exp(-102.*abs(h-.887));
          lit+=vec3(.168,.717,1.283)*moon+.141*reflected;
          lit+=hi*.076+env*(.045+.141*f);
        }else if(body){
          float a=vST.x*6.2831853,h=sat(vST.y);
          float petal=.5+.5*cos(16.*a+.774*cos(3.14159265*h));
          float thread=wire(72.*vST.x+.14*sin(h*11.),.026)*smoothstep(.43,.88,h);
          float edge=smoothstep(.856,.964,h);
          float grain=wire(36.*vST.x+.212*cos(h*71.),.07)*edge;
          lit=c*(.634+.184*petal+.213*(1.-h)+.247*wrap);
          lit+=vec3(.041,.128,.181)*thread+vec3(.321,.107,.031)*grain;
          vec3 d=refract(-v,n,.721);
          lit+=vec3(.012,.055,.073)*through(d,4.52,hall(d));
          lit+=env*(.026+.121*f)+hi*.057;
        }else if(petal){
          float y=sat(vST.y),u=vST.x-.5;
          float vein=u*(31.+7.*y)+3.113*u*sin(5.61*y)+.249*sin(y*6.+5.*u);
          float fine=wire(vein,.017),thread=wire(vein*.191,.016);
          float ridge=.5+.5*cos(21.*u+.611*cos(7.*y));
          float edge=pow(sat(abs(2.*u)),3.);
          float tip=pow(y,6.);
          float foot=smoothstep(.04,.613,y);
          vec3 d=refract(-v,n,.659);
          // Resolve the ray on a curved return surface. The thinner lip
          // is clearer and admits more of the silver-gold light behind it.
          vec3 backN=normalize(mix(n,normalize(n+vec3(-.191,.336,-.583)*u),.86));
          vec3 bend=refract(d,backN,1.518);
          if(dot(bend,bend)<.001)bend=reflect(d,backN);
          vec3 back=through(bend,.711+1.49*y,hall(bend));
          float thickness=max(.089,1.073-.473*y-.314*edge)/max(.386,ndv);
          vec3 scatter=exp(-thickness*(vec3(1.788,2.467,2.131)-1.474*c));
          float lift=.197+.803*foot;
          vec3 light=c*(.264+.812*wrap+.344*ridge)*lift;
          light+=vec3(.119,.017,.037)+.636*scatter*mix(c,back,.596);
          light+=vec3(.401,.149,.051)*(fine+.681*thread)*lift;
          light+=vec3(1.,.724,.517)*(.031+.193*edge+.32*tip);
          light+=c*vec3(1.233,.392,.321)*pow(sat(dot(bend,l3)),29.);
          lit=light+env*(.063+.457*f)+hi*.643+soft;
        }else if(gold){
          vec3 reflected=env*(1.091+.311*f);
          lit=c*(vec3(.147,.053,.017)+.158*wrap+reflected)+hi+soft;
          lit+=c*vec3(.713,.441,.072)*pow(sat(dot(r,normalize(vec3(-.673,.197,-.822)))),21.);
        #ifndef SHRINE_DISTANT
        }else if(cut&&role>4.){
          lit=gemLight(v,n,smoothN,c,role-4.);
          lit+=c*(.091+.162*wrap+.184*rim);
          lit+=env*(.067+.523*f)+hi*.764+soft;
        #endif
        }else if(stone||cut){
          vec3 d=refract(-v,n,.643);
          vec3 seen=through(d,cut?.672:1.886,hall(d));
          float distance=(cut?1.18:1.64)/max(.406,ndv);
          vec3 trans=exp(-distance*(vec3(1.341)-1.216*c));
          float glint=pow(sat(dot(d,l3)),17.);
          lit=c*(.48+.381*wrap+.374*rim+1.771*glint);
          lit+=trans*mix(c,seen,.674)*1.126;
          lit+=env*(.064+.471*f)+hi*.746+soft;
        }else{
          vec3 iridescence=.5+.5*cos(7.1*ndv+1.862*n.y+vec3(.2,2.21,4.41));
          vec3 shell=vec3(.881,.839,.862)+.136*iridescence;
          vec3 glow=mix(vec3(.371,.417,.581),vec3(1.07,1.147,1.2),smoothstep(-.61,.634,n.y));
          lit=c*shell*glow*(.731+.621*wrap)+env*(.172+.341*f)+hi+soft;
        }
        lit*=1.-block*vec3(.247,.224,.189);
        lit*=1.-vRole.z*vec3(.537,.581,.607);
        gl_FragColor=vec4(clamp(lit,vec3(.0),vec3(7.4)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}
