// T0365 describes gem garlands and jewels around the standards. The
// translucent colour and delayed motion of the hem are the visual design.
// Reuse a single displacement field for the suspended stones and the gauze.
const bannerHinge404=`
      mat3 chain(float h,float x,float phase){
        float t=uBannerTime;
        float u=clamp(h/23.,0.,1.);
        float hinge=smoothstep(0.,.035,u)*uBannerWind;
        // A gentle travelling bend reaches the hem after the shoulder.
        // One frame per bead keeps the cuts rigid as the thread flexes.
        float along=pow(max(0.,u),.315);
        float sweep=.893*t+phase-7.42*u;
        float flutter=sin(1.481*t-12.19*u+phase*.713+.534*x);
        float a=-(1.133*sin(sweep)*along+.39*flutter+.19*sin(t*.517+phase))*hinge/23.;
        float b=(.644*sin(.634*t+phase-4.16*u)+.269*sin(1.068*t+phase-9.622*u))*hinge/23.;
        float twist=(.257*sin(sweep*.81-.086)+.076*cos(.94*t+phase-10.49*u))*sqrt(u)*hinge;
        float s=sin(a),c=cos(a),S=sin(b),C=cos(b);
        return mat3(C,S,0.,-S,C,0.,0.,0.,1.)*
          mat3(1.,0.,0.,0.,c,s,0.,-s,c)*
          mat3(cos(twist),0.,-sin(twist),0.,1.,0.,sin(twist),0.,cos(twist));
      }
`;
function bannerLustre404(T,level,low,u){
  const material=new T.ShaderMaterial({
    uniforms:u,
    defines:{BANNER_LEVEL:level,SMALL_LOOM:low?1:0},
    vertexShader:`
      attribute vec3 jewel,beadOffset,beadRadii;
      attribute float finish,beadLight;
      uniform float uBannerTime,uBannerWind,uBannerCall;
      varying vec3 vBWorld,vBNormal,vBInk;
      varying vec3 vBKind;
      #if BANNER_LEVEL<2
        varying vec3 vBTangent,vBAxis,vBLocal,vBRadii;
      #endif
      ${bannerHinge404}
      void main(){
        vec2 z=instanceMatrix[2].xz;
        float phase=2.71*z.x+1.23*z.y;
        float h=max(0.,-position.y);
        // Preserve a round bead as a rigid element. The flexible wire
        // computes the same rotation where it passes through that bead.
        vec3 hinge=position-beadOffset;
        mat3 motion=chain(max(0.,-hinge.y),hinge.x,phase);
        mat4 frame=modelMatrix*instanceMatrix;
        mat3 axes=mat3(frame)*motion;
        vec3 world=frame[3].xyz+axes*position;
        vBWorld=world;
        vBNormal=normalize(axes*normal);
        vBInk=jewel;
        float sweep=uBannerCall*5.87-h;
        float light=exp(-.087*sweep*sweep)*smoothstep(.0,.437,uBannerCall);
        vBKind=vec3(finish,light,beadLight);
        #if BANNER_LEVEL<2
          vBTangent=normalize(axes[0]);vBAxis=normalize(axes[1]);
          vBLocal=beadOffset*length(axes[0]);
          vBRadii=beadRadii*length(axes[0]);
        #endif
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:atmosphere404+`
      varying vec3 vBWorld,vBNormal,vBInk;
      varying vec3 vBKind;
      #if BANNER_LEVEL<2
        varying vec3 vBTangent,vBAxis,vBLocal,vBRadii;
        uniform sampler2D uThrough404;
        uniform mat4 uProject404;
        uniform float uClarity404;
      #endif
      vec3 reflectedHeavens(vec3 d){
        // The blue zenith, distant gold cornice and warm glass floor
        // remain separate reflections. Their contours roll over a bead.
        float h=d.y+.063*d.x-.036*d.z;
        vec3 sky=mix(vec3(.059,.151,.341),vec3(1.46,1.681,2.06),smoothstep(.042,.294,h));
        sky*=1.-.526*smoothstep(.349,.892,h);
        vec3 floorLight=mix(vec3(.113,.047,.027),vec3(1.571,.951,.437),smoothstep(.061,.411,-h));
        floorLight=mix(floorLight,vec3(.313,.416,.74),smoothstep(.473,.909,-h));
        vec3 field=mix(floorLight,sky,smoothstep(-.027,.056,h));
        float wall=.5+.5*cos(5.*d.z+.3*d.x+4.*d.x*d.z);
        float window=1.-smoothstep(.031,.135,abs(h+.063));
        #if BANNER_LEVEL<2
          float axis=atan(d.z,d.x+.00001);
          float seam=.5+.5*cos(14.*axis+.611);
          float fillet=abs(h-.132-.045*wall);
          float eave=1.-smoothstep(.009,.039,fillet);
          float opening=smoothstep(.09,.16,h)*(1.-smoothstep(.34,.43,h));
          field*=1.-opening*smoothstep(.52,.75,seam)*.859;
          field+=vec3(2.37,1.62,.96)*eave*(.184+.816*seam);
        #endif
        return field+vec3(1.89,1.166,.431)*window*pow(wall,6.);
      }
      #if BANNER_LEVEL<2
        vec3 beadView(vec3 p,vec3 d,float distance){
          vec3 sky=reflectedHeavens(d);
          if(uClarity404<.001)return sky;
          vec4 h=uProject404*vec4(p+d*distance,1.);
          vec2 uv=h.xy*(.5/max(.001,h.w))+.5;
          float edge=max(abs(uv.x-.5),abs(uv.y-.5));
          float visible=step(0.,h.w)*(1.-smoothstep(.409,.499,edge));
          if(visible<.001)return sky;
          vec3 seen=textureLod(uThrough404,uv,.5).rgb;
          #if BANNER_LEVEL==0 && SMALL_LOOM==0
            vec2 spread=(uv-.5)*.012;
            seen.r=textureLod(uThrough404,uv+spread,.5).r;
            seen.b=textureLod(uThrough404,uv-spread,.5).b;
          #endif
          return mix(sky,clamp(seen,vec3(.004),vec3(4.7)),.671*visible);
        }
        // Find the rear of each individual coloured stone in its ellipsoid
        // frame. A faceted outer polish bends the ray at entry. Resolve the
        // transmitted background using the HDR image of this exact frame.
        vec3 interior(vec3 v,vec3 n,vec3 dye){
          mat3 basis=mat3(vBTangent,vBAxis,cross(vBTangent,vBAxis));
          vec3 rs=max(vBRadii,vec3(.003));
          vec3 incident=refract(-v,n,.6536);
          vec3 u=vBLocal/rs,d=(incident*basis)/rs;
          float a=dot(d,d),b=dot(u,d);
          float t=(-b+sqrt(max(0.,b*b-a*(dot(u,u)-1.))))/max(.00001,a);
          vec3 hit=u+d*t;
          vec3 rear=normalize(hit/rs);
          // The pavilion behind a large table is cut on a second azimuth.
          // Small changes of viewpoint expose different internal facets.
          if(rs.x>.205){
            float wedge=.39269908;
            float az=wedge*(floor(atan(hit.y+.00001,hit.x)/wedge)+.5);
            float rise=length(hit.xy);
            float radial=rise>.758?.894:rise>.34?.662:.226;
            vec3 q=vec3(cos(az)*radial,sin(az)*radial,sign(hit.z)*sqrt(1.-radial*radial));
            rear=normalize(mix(rear,normalize(q/rs),.736));
          }
          vec3 r=normalize(basis*rear);
          vec3 outRay=refract(incident,-r,1.53);
          bool trapped=dot(outRay,outRay)<.001;
          vec3 pos=vBWorld+incident*t;
          if(trapped){
            outRay=reflect(incident,r);
            #if BANNER_LEVEL==0
              vec3 inner=(outRay*basis)/rs;
              float reach=max(.0,-2.*dot(hit,inner)/max(.0001,dot(inner,inner)));
              vec3 second=normalize(basis*((hit+reach*inner)/rs));
              vec3 exitRay=refract(outRay,-second,1.53);
              pos+=outRay*reach;
              outRay=dot(exitRay,exitRay)<.001?reflect(outRay,second):exitRay;
              t+=reach;
            #endif
          }
          vec3 sky=beadView(pos,outRay,3.941+8.531*rs.x);
          float path=t/max(rs.z,.003);
          vec3 transmission=exp(-path*(vec3(1.179)-1.013*dye));
          float eye=pow(max(0.,dot(reflect(outRay,n),uSun403)),23.);
          float fire=pow(max(.0,dot(outRay,normalize(vec3(.31,-.76,-.55)))),13.);
          float layer=clamp(.5+.5*dot(r,-n),0.,1.);
          vec3 caustic=dye*(.012+.233*pow(layer,4.)+3.24*fire+.147*float(trapped));
          caustic+=dye*reflectedHeavens(reflect(outRay,n))*(.344+.941*fire);
          float gleam=pow(max(.0,dot(outRay,normalize(vec3(-.612,.453,-.914)))),32.);
          return caustic+mix(dye,sky,.921)*transmission*1.332
            +vec3(1.817,1.371,.886)*(eye+.83*gleam);
        }
      #endif
      void main(){
        vec3 v=normalize(cameraPosition-vBWorld),n=normalize(vBNormal);
        if(dot(n,v)<0.)n=-n;
        vec3 facet=cross(dFdx(vBWorld),dFdy(vBWorld));
        facet*=inversesqrt(max(1.e-29,dot(facet,facet)));
        if(dot(facet,v)<0.)facet=-facet;
        bool pearl=vBKind.x>5.,gem=vBKind.x>1.&&!pearl;
        if(gem)n=normalize(mix(n,facet,.714));
        vec3 r=reflect(-v,n);
        float ndv=clamp(dot(v,n),0.,1.),sun=max(.0,dot(r,uSun403));
        float wrap=clamp(.5+.5*dot(uSun403,n),.0,1.);
        float rim=1.-ndv,f=rim*rim*rim*rim*rim;
        vec3 sky=reflectedHeavens(r);
        float north=max(.0,dot(r,normalize(vec3(-.521,.437,.796))));
        float south=max(.0,dot(r,normalize(vec3(.336,.851,.636))));
        float warm=max(.0,dot(r,normalize(vec3(.291,-.346,-.713))));
        float strip=pow(north,27.);
        vec3 hi=vec3(1.37,1.25,1.083)*(pow(sun,72.)*.783+3.714*pow(sun,312.)+.317*strip);
        hi+=vec3(3.37,3.271,3.216)*(pow(south,167.)+.583*pow(north,131.));
        hi+=vec3(1.753,1.349,.854)*pow(warm,81.);
        hi+=vec3(.946,1.17,1.46)*(.543*pow(south,43.)+.437*pow(north,14.));
        float key=max(0.,dot(r,normalize(vec3(.618,.672,-.511))));
        hi+=vec3(4.11,3.862,3.427)*(pow(key,173.)+.084*pow(key,26.));
        vec3 c;
        if(pearl){
          // Rose and blue-green orient follow the viewing angle in
          // nacre. Warm reflected light rests in the lower hemisphere.
          float film=7.7*ndv+1.9*n.y+1.617*n.x;
          vec3 shell=vec3(.978,.969,.953)+vec3(.057,.061,.081)*cos(film+vec3(.0,2.13,4.317));
          vec3 glow=mix(vec3(.349,.401,.547),vec3(1.07,1.118,1.22),smoothstep(-.64,.542,n.y));
          float core=.473+.64*wrap+.249*pow(wrap,3.);
          c=vBInk*glow*shell*core+sky*(.246+.47*f);
          c+=hi+.332*pow(sun,11.)+.257*strip+.139*rim;
        }else if(gem){
          #if BANNER_LEVEL<2
            c=interior(v,n,vBInk);
          #else
            c=vBInk*(.381+1.043*wrap)+sky*vBInk*.518;
          #endif
          c+=vBInk*(.044+.071*wrap)+.737*hi;
          c=mix(c,sky+.412*vBInk,.054+.817*f);
          c+=.31*rim*vBInk;
        }else{
          vec3 gold=vBInk*(vec3(.086,.043,.014)+.146*wrap+1.691*sky);
          c=gold+hi+vec3(1.67,.784,.085)*pow(north,7.)*.416;
        }
        #if BANNER_LEVEL<2
          c*=mix(vec3(.942,.98,1.),vec3(1.),vBKind.z)*vBKind.z;
        #endif
        vec3 fire=pearl?vec3(1.,.803,.471):mix(vBInk,vec3(1.,.546,.117),.237);
        c+=fire*vBKind.y*(.457+1.103*rim+4.19*pow(sun,19.));
        gl_FragColor=vec4(max(c,vec3(0.)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  return material;
}
// Fine open gauze returns the translucent colours of the early hanging.
// The gold selvedges follow the head, four panels and four free tails. It shares the sockets and the breeze of its pearls.
function bannerVeil404(T,plan,u,anchors,canIn,low){
  const {head,hem,clasps,width}=plan;
  const {V,grid,geometry,sin,cos,PI}=atelier404(T);
  const n=low?16:32;
  // A single drape with a bowed shoulder. Its scalloped edge follows
  // the outermost pearls all the way down to the last three swags.
  grid(n,low?72:124,(x,t)=>{
    const a=1-t,q=2*x-1;
    const h=.498+(hem-.498)*a+.58*(1-q*q)*a**14-.534*q*q*a**11;
    const shoulder=Math.min(1,Math.max(.005,(h-.478)/(head-.478)));
    const w=width(h)*q*shoulder*(.867+.133*shoulder);
    const z=-.165-.224*(1-q*q)+.067*sin(q*9.24+.639*h)+.044*cos(6.9*w-.69*h);
    return [V(w,-h,z),'ffffff',0,0,x,a];
  });
  // Two narrow side pennons turn back on themselves as they descend,
  // leaving windows of open sky. A second, longer pair grows out of the
  // lower pleats. Their biases are cut at different angles at the tips.
  for(const side of [-1,1]){
    grid(low?7:13,low?78:132,(x,t)=>{
      const a=1-t,q=2*x-1;
      const h=1.667+(17.17+.269*side)*a+.668*a**9*(1-q*q+.25*q*side);
      const twist=.815*sin(1.374+13.38*a+side*.281)+.931*cos(a*8.24+.29);
      const pos=1.827+.264*sin(1.279+14.12*a)+.134*sin(8.621*a)*sin(PI*a)+.092*cos(32.*a);
      const w=.398*(.336+.664*Math.min(1,a*7.1))*(1-.968*a**9);
      const z=-.463+.156*cos(.454+11.59*a)+.174*sin(19.61*a);
      return [V(side*pos+w*q*cos(twist),-h,z-.123+w*q*sin(twist)+.025*q*q),
        'ffffff',0,side+2,x,a];
    });
  }
  for(const side of [-1,1]){
    grid(low?10:18,low?45:78,(x,t)=>{
      const a=1-t,q=2*x-1;
      const h=14.765+7.018*a+1.053*a**6*(1-x+side*.134)-.42*q*q*a**6;
      const pos=side*(.623+.383*sin(PI*a)+.287*sin(PI*2.581*a))+a*.242*sin(9.51*a);
      const spread=(.639+.101*cos(7.54*a))*(1-.965*a**7);
      const tilt=.592*cos(PI*a*2.461)+side*.636*sin(PI*a*2.96);
      return [V(pos+q*spread*cos(tilt),-h,-.551+.104*sin(13.56*a+q*3.67)+q*spread*sin(tilt)),
        'ffffff',0,side+3,x,a];
    });
  }
  const g=geometry(),palette=['498fd4','ffae65','3ec3bc','ad80dc','4cb487','f37a7c'].map(c=>new T.Color('#'+c));
  const openings=clasps.map(({h,r})=>
    'aperture=min(aperture,length(vec2(fabric.w,h-'+h.toFixed(3)+')/vec2('+(r*1.386).toFixed(4)+','+(r*2.158).toFixed(4)+')));'
  ).join('\n');
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:u,
    vertexShader:`
      attribute float flex;
      uniform float uBannerTime,uBannerWind;
      varying vec4 fabric;
      varying vec3 world,hue;
      varying float ribbon;
      ${bannerHinge404}
      void main(){
        float h=-position.y,x=position.x;
        float ph=dot(instanceMatrix[2].xz,vec2(2.71,1.23));
        vec3 p=position;
        float wind=uBannerWind*smoothstep(.539,2.391,h);
        float a=uv.y;
        float loose=step(.5,flex)*smoothstep(.0,.29,a);
        float edge=loose*(.212+.788*a*a);
        float roll=sin(.694*h-uBannerTime*1.378+1.311*flex+ph);
        float wave=sin(.996*h-uBannerTime*1.732-.657*flex+ph+.517*x);
        p.z+=wind*((.038+.112*edge)*wave+(.031+.241*edge)*roll+.023*cos(6.42*x+.893*h-uBannerTime));
        p.x+=wind*edge*(.193*roll+.166*sin(h*.857-uBannerTime*1.24+2.019*flex));
        p.y+=wind*edge*edge*(.126+.123*cos(1.387*h-uBannerTime*2.117+ph));
        p=chain(h,x,ph)*p;
        world=(modelMatrix*instanceMatrix*vec4(p,1.)).xyz;
        fabric=vec4(uv,h,x);
        ribbon=flex;
        hue=instanceColor;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      uniform float uBannerTime,uBannerCall;
      uniform vec3 uSun403;
      varying vec3 world,hue;
      varying vec4 fabric;
      varying float ribbon;
      float edge(float t,float w){
        float a=.65*fwidth(t)+.00017;
        return (1.-smoothstep(w-a,w+a,abs(t)))*clamp(w*2.7/a,0.,1.);
      }
      void main(){
        float x=fabric.x,t=fabric.y,h=fabric.z;
        vec3 n=normalize(cross(dFdx(world),dFdy(world)));
        vec3 v=normalize(cameraPosition-world);
        float facing=abs(dot(n,v)),grazing=pow(max(0.,1.-facing),3.);
        float ray=abs(dot(uSun403,n)),wing=step(.5,ribbon);
        // Twin gold hems with an open scroll between them. The small
        // stitches and warp threads filter away before becoming subpixel.
        float u=abs(x-.5)*2.;
        float phase=h*4.04+1.031*sin(h*1.41)+.22*ribbon;
        float scale=1.+wing*.996;
        float fold=(1.-u)/scale;
        float piping=edge(fold-.014,.011)+.61*edge(fold-.082,.0039);
        float scroll=edge(fold-.049-.019*sin(phase),.0033)+
          .63*edge(fold-.048+.022*sin(phase),.0028);
        float border=clamp(piping+.858*scroll,0.,1.);
        vec3 peach=vec3(1.,.584,.337),cream=vec3(1.0,.871,.666);
        float turn=.5-.5*cos(.743*h+.37*sin(8.63*x)+ribbon*1.328);
        vec3 dye=mix(hue,cream,.028+.132*turn+.11*wing);
        dye=mix(dye,peach,(.076+.115*wing)*smoothstep(.36,.93,t));
        vec3 gold=vec3(1.34,.823,.269);
        float pitch=mix(196.,58.,wing)*x;
        float weave=cos(6.28318*pitch)*exp(-7.*fwidth(pitch));
        weave+=cos(h*123.)*exp(-47.*fwidth(h));
        float sheen=.312*pow(max(0.,dot(reflect(-v,n),uSun403)),14.)
                     +.103*pow(abs(dot(n,normalize(vec3(.55,.27,.89)))),9.);
        float loom=.5+.5*sin(19.7*x+h*.644+.431*sin(.537*h));
        vec3 c=dye*(.586+.418*ray+.065*weave+.152*loom)+sheen+sqrt(dye)*(.148+.358*grazing);
        c=mix(c,gold,border*.86);
        c+=exp(-.109*pow(abs(uBannerCall*5.87-h),2.))*gold*.489;
        float alpha=.603-.078*wing+.061*turn+.23*grazing+.036*weave+.031*loom+.241*border;
        float aperture=8.;
        ${openings}
        float back=gl_FrontFacing?1.:mix(.621,1.,smoothstep(4.,23.,length(cameraPosition-world)));
        alpha*=back*mix(.053,1.,smoothstep(.788,1.165,aperture));
        gl_FragColor=vec4(c,clamp(alpha,.0,.915));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  mat.forceSinglePass=true;
  const mesh=new T.InstancedMesh(g,mat,anchors.length),node=new T.Object3D();
  const matrices=anchors.map(([x,y,z,a])=>{
    node.position.set(x,y,z);node.rotation.y=a;node.updateMatrix();return node.matrix.clone();
  });
  mesh.name='寶縵 · 六色流光';mesh.frustumCulled=false;mesh.renderOrder=5;
  mesh.setColorAt(0,palette[0]);mesh.instanceColor.setUsage(T.DynamicDrawUsage);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.layers.set(1);
  canIn.add(mesh);
  let last=-1;
  function update(levels){
    let mask=0;
    for(let i=0;i<6;i++)if(levels[i]<3)mask|=1<<i;
    if(mask===last)return;
    last=mask;
    let n=0;
    for(let i=0;i<6;i++)if(mask&(1<<i)){
      mesh.setMatrixAt(n,matrices[i]);mesh.setColorAt(n++,palette[i]);
    }
    mesh.count=n;mesh.visible=n>0;
    mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
  }
  return {mesh,update,palette};
}
function hangingJewels404(T,mount,low){
  const {CT,canG,canIn,TX,TZ,ptop,CAN_S,CAN_LIFT}=mount;
  // Includes the longest ribbon, sideways wind, twist and a free hem.
  const plan=bannerPlan404(T),batches=[],sweepRadius=4.36;
  const at=[],anchors=[],radius=CT[0].r+1.4,height=ptop+CAN_LIFT;
  // Open the two front bays. The Buddha remains unobstructed from the
  // main approach. Every remaining hanging follows the same eave sockets.
  for(let i=1;i<=6;i++){
    const angle=(i+.5)*Math.PI/4,x=Math.sin(angle)*radius,z=Math.cos(angle)*radius;
    // Turn the foremost pair about their suspension eyes. At the bank
    // a tangent hanging here would be seen precisely edge on.
    const yaw=angle+(i===1?-.712:i===6?.712:0);
    anchors.push([TX+x,ptop,TZ+z,yaw]);
    at.push([TX+CAN_S*x,height,TZ+CAN_S*z,CAN_S,yaw]);
  }
  const uniforms={...daylight403.uniforms,uBannerTime:{value:0},uBannerWind:{value:reduceMotion?0:1},
    uBannerCall:{value:-100}};
  const node=new T.Object3D(),deferClose=low&&!!document.defaultView;
  let midGeo=null;
  for(const level of [1,2,0]){
    const built=level===0&&deferClose?buffers406.lazy(midGeo,()=>bannerGeometry404(T,plan,0,low)):bannerGeometry404(T,plan,level,low);
    if(level===1)midGeo=built;
    const shader=bannerLustre404(T,level,low,uniforms);
    const mesh=new T.InstancedMesh(built,shader,at.length);
    mesh.layers.set(1);mesh.name='垂幡 · 蓮紋金縷瓔珞';mesh.frustumCulled=false;
    for(const [i,[x,y,z,a]] of anchors.entries()){
      node.position.set(x,y,z);node.rotation.y=a;node.updateMatrix();mesh.setMatrixAt(i,node.matrix);
    }
    const matrices=mesh.instanceMatrix.array.slice();
    mesh.count=0;mesh.visible=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    canIn.add(mesh);
    const entry={mesh,at,level,far:level!==0,matrices,ids:new Int8Array(at.length).fill(-1)};
    if(level===0)batches.unshift(entry);else batches.push(entry);
  }
  let idleClose=0;
  const veil=bannerVeil404(T,plan,uniforms,anchors,canIn,low);
  let last=-100;
  const bless=t=>{if(Number.isFinite(t))last=t;};
  const levels=new Int8Array(at.length);
  const view=new T.Frustum(),vp=new T.Matrix4(),bounds=new T.Box3();
  function update(t,camera){
    uniforms.uBannerTime.value=reduceMotion?0:t;
    uniforms.uBannerCall.value=t-last;
    uniforms.uBannerWind.value=reduceMotion?0:.951+.069*shared.uWind.value;
    const eye=camera.position;
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    view.setFromProjectionMatrix(vp);
    const zoom=Math.max(1,Math.min(4,.625*Math.abs(camera.projectionMatrix.elements[5])));
    const gain=zoom*budget404.distance;
    const scale=mount.siteScale;
    const near=scale*Math.min(low?13:23,(low?9.71:15.32)*gain),mid=scale*Math.min(114,(low?29.83:48.6)*gain);
    const top=canG.position.y,bottom=top-23.5*CAN_S,extent=sweepRadius*CAN_S;
    const mirror=budget404.mirror&&eye.y>0;
    for(let i=0;i<at.length;i++){
      const [x,,z]=at[i],dy=Math.max(eye.y-top,0,bottom-eye.y);
      const d2=(x-eye.x)**2+(z-eye.z)**2+dy*dy;
      levels[i]=3;
      if(d2>=(286*scale)**2)continue;
      // Cover the full pendulum excursion without submitting the other
      // hangings behind the observer. Water reflections need a silhouette.
      bounds.min.set(x-extent,bottom,z-extent);
      bounds.max.set(x+extent,top+1,z+extent);
      if(view.intersectsBox(bounds))levels[i]=d2<near*near?0:d2<mid*mid?1:2;
      else if(mirror){
        bounds.min.y=-top-1;bounds.max.y=-bottom+1;
        if(view.intersectsBox(bounds))levels[i]=2;
      }
    }
    for(const {mesh,level,matrices,ids} of batches){
      let count=0,dirty=false;
      for(let i=0;i<at.length;i++)if(levels[i]===level){
        if(ids[count]!==i){
          mesh.instanceMatrix.array.set(matrices.subarray(16*i,16*i+16),16*count);
          ids[count]=i;dirty=true;
        }
        count++;
      }
      if(deferClose&&level===0){
        if(count>0){buffers406.ensure(mesh.geometry);idleClose=0;}
        else if(++idleClose>180&&Math.hypot(eye.x-TX,eye.z-TZ)>60*scale){
          buffers406.unload(mesh.geometry);idleClose=0;
        }
      }
      mesh.count=count;mesh.visible=count>0;
      if(dirty)mesh.instanceMatrix.needsUpdate=true;
    }
    veil.update(levels);
  }
  update(0,camera);
  return {batches,veil,at,anchors,plan,sweepRadius,uniforms,levels,update,bless};
}
const blossomBanners404=hangingJewels404(THREE,canopyMount404,LOW);
