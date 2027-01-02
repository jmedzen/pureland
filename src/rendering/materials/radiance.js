// Periodic, linear data. The large vein, roughness, pore and slope signals are
// independent of the direction of illumination. One atlas shared by all surfaces.
function mineral404(T) {
  const n=512, data=new Uint8Array(n*n*4),field=new Float32Array(n*n);
  let seed=813;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<field.length;i++)field[i]=rnd();
  function noise(x,y,rate){
    x*=rate;y*=rate;
    const i=Math.floor(x),j=Math.floor(y),m=rate-1;
    x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y);
    const a=i&m,b=(i+1)&m,c=(j&m)*n,d=((j+1)&m)*n;
    return (field[c+a]*(1-x)+field[c+b]*x)*(1-y)+(field[d+a]*(1-x)+field[d+b]*x)*y;
  }
  function fieldAt(x,y){
    return noise(x,y,4)*.44+noise(x,y,8)*.26+noise(x,y,16)*.145+
      noise(x,y,32)*.085+noise(x,y,64)*.044+noise(x,y,128)*.026;
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=i/n,v=j/n,off=(i+j*n)*4;
    const r=fieldAt(u,v),s=fieldAt(u+.39,v+.27);
    const a=fieldAt(u+r*.22,v+s*.17);
    const vein=Math.abs(a-.505),grain=noise(u,v,64)*.51+noise(u,v,128)*.29+noise(u,v,256)*.2;
    const band=Math.exp(-vein*46)+.34*Math.exp(-Math.abs(vein-.035)*137);
    data[off]=Math.min(255,218*band);
    data[off+1]=Math.max(1,Math.min(255,127+310*(a-.5)));
    data[off+2]=255*grain;
    data[off+3]=255*rnd();
  }
  const tex=new T.DataTexture(data,n,n,T.RGBAFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.anisotropy=4;
  tex.needsUpdate=true;return tex;
}
const atmosphere404=`
uniform vec3 uSun403;
vec3 vault404(vec3 d){
  // The vault itself is luminous and independent of azimuth. No disc,
  // halo or hot spot survives in sky rays, pool mirrors or cut stones.
  float h=clamp(d.y,0.,1.);
  vec3 blue=mix(vec3(.115,.665,1.83),vec3(.017,.167,.864),smoothstep(.082,.99,h));
  return mix(vec3(.452,1.122,1.648),blue,smoothstep(-.06,.221,h));
}
`;
// Contact-hardening area shadows. Use the receiver plane for both blocker
// search and filtering, including when looking into a reflection.
const sunlight404=atmosphere404+`
  uniform highp sampler2DShadow uDepth403;
  uniform sampler2D uBlock404;
  uniform mat4 uAtlas403;
  uniform float uPixel403;
  uniform sampler2D uMineral404;
  uniform float uGI404;
  uniform vec4 uTouch404,uPulse404,uArrival404;
  uniform vec3 uTint404;
  uniform highp sampler3D uField404,uLobe404;
  uniform sampler2D uFloor404,uPanorama404;
  uniform float uBaked404;
  const vec3 origin404=vec3(${courtSite404.x.toFixed(1)},0.,${courtSite404.z.toFixed(1)});
  ${residenceLight404}
  float influence404(vec3 w){
    float room=roomFrame404(w);
    if(roomKind404>=0)return room*uBaked404*(1.-smoothstep(9.84,10.95,abs(roomQ404.y-9.76)));
    vec3 d=abs(w-origin404-vec3(0.,9.3,0.));
    return (1.-smoothstep(24.3,26.87,max(d.x,d.z)))*(1.-smoothstep(8.9,10.46,d.y))*uBaked404;
  }
  // RGB is the indirect integral; alpha stores the fraction of the upper sky
  // seen from this receiver. A first angular moment retains its arrival direction.
  vec4 bounced404(vec3 w,vec3 N){
    if(roomKind404>=0)return roomBounce404(N);
    vec3 q=w-origin404;
    vec3 p=(q+N*.41-vec3(0.,9.3,0.))/vec3(54.,21.,54.)+.5;
    vec4 f=texture(uField404,p);
    vec3 dir=texture(uLobe404,p).rgb*2.-1.;
    f.rgb=f.rgb*f.rgb*1.66*clamp(1.+1.82*dot(N,dir),.065,2.74);
    if(N.y>.72&&q.y<.99){
      vec4 g=texture(uFloor404,q.xz/54.+.5);
      g.rgb=g.rgb*g.rgb*.9;
      f=mix(f,g,smoothstep(.72,.965,N.y)*.952);
    }
    return f;
  }
  // Box projection puts the reflected cornices on the correct side of the
  // column as the player moves through the courtyard.
  vec3 reflected404(vec3 w,vec3 d,float rough){
    if(roomKind404>=0)return roomReflect404(d,rough);
    vec3 q=w-origin404,eye=vec3(0.,3.74,6.7);
    vec3 b=mix(vec3(-20.2,-.17,-20.8),vec3(20.2,14.,20.8),step(vec3(0.),d));
    vec3 delta=(b-clamp(q,vec3(-19.8,.06,-20.3),vec3(19.8,13.9,20.3)))/(d+vec3(.000012));
    vec3 r=normalize(q+d*min(delta.x,min(delta.y,delta.z))-eye);
    r=normalize(mix(d,r,.83));
    vec2 uv=vec2(atan(r.z,r.x+.000001)*.159154943,asin(clamp(r.y,-1.,1.))*.318309886)+.5;
    vec3 rgb=textureLod(uPanorama404,uv,min(6.91,rough*10.+.39)).rgb;
    return rgb*rgb*4.4;
  }
  // The glass and transmitted image use the twelve ribs of the same polar
  // construction. Trace from the receiver towards the sun to find the pane.
  vec3 windowColour404(vec2 xy,float penumbra,float echo){
    float r=length(xy);
    float a=atan(xy.x,xy.y+.00001);
    float u=clamp((r-.4)/1.405,0.,1.);
    float w=pow(max(.0001,sin(3.14159265*u)),.77);
    float f=abs(fract(a*1.90985932+.5)-.5)*.52359878;
    float outer=(f-.249*w)*max(.4,r);
    float inner=(abs(.261799-f)-.12*sin(3.14159265*clamp((r-.464)/.722,0.,1.)))*max(.4,r);
    float gap=min(abs(r-.413),min(abs(r-1.901),abs(r-1.81)));
    if(r>.405&&r<1.815)gap=min(gap,abs(outer));
    if(r>.464&&r<1.19)gap=min(gap,abs(inner));
    vec3 flower=mix(vec3(.003,.153,.69),vec3(.019,.729,.584),u);
    float iridescence=.5+.5*cos(4.*a);
    vec3 petal=mix(vec3(1.324,.053,.013),vec3(1.61,.731,.117),iridescence*.54+u*.39);
    vec3 col=mix(petal,flower,smoothstep(-.025,.025,outer));
    col=mix(col,vec3(1.346,.796,.315),1.-smoothstep(.3,.418,r));
    col=mix(vec3(.322,.109,.012),col,smoothstep(.013,.034+penumbra,gap));
    col*=1.-smoothstep(1.948,2.+penumbra,r);
    col*=.828+echo*1.578;
    return col;
  }
  vec3 pane404(vec3 q,vec3 s,float travel,vec2 centers,float eye,bool yz){
    if(travel<.015||travel>13.)return vec3(1.);
    vec3 t=q+s*travel;
    float plane=yz?t.z:t.x;
    float ref=abs(plane-centers.x)<abs(plane-centers.y)?centers.x:centers.y;
    vec2 xy=vec2(plane-ref,t.y-eye);
    if(abs(xy.x)>2.75||abs(xy.y)>2.6)return vec3(1.);
    float resonance=uArrival404.y==3.?uArrival404.z*(1.-smoothstep(2.16,3.2,length(t-(uPulse404.xyz-origin404)))):0.;
    vec3 c=windowColour404(xy,travel*.0064,resonance);
    return mix(vec3(.023,.016,.01),c,1.-smoothstep(1.924,2.021,length(xy)));
  }
  vec3 transmission404(vec3 w){
    vec3 q=w-origin404;
    if(q.y>6.24||q.y<-.9||max(abs(q.x),abs(q.z))>26.)return vec3(1.);
    vec3 s=uSun403;
    vec3 filterLight=pane404(q,s,(-22.3-q.x)/s.x,vec2(-9.,9.),3.359,true);
    filterLight*=pane404(q,s,(-23.4-q.z)/s.z,vec2(-15.,15.),3.679,false);
    filterLight*=pane404(q,s,(23.4-q.z)/s.z,vec2(-15.,15.),3.359,false);
    filterLight*=pane404(q,s,(22.3-q.x)/s.x,vec2(-9.,9.),3.359,true);
    return filterLight;
  }
  float shade403(vec3 w,vec3 normal403){
    float nl=dot(normal403,uSun403);
    vec3 q=(uAtlas403*vec4(w+normal403*sign(nl)*(.006+uPixel403*68.)*(1.-.54*abs(nl)),1.)).xyz*.5+.5;
    float edge=max(abs(q.x-.5),abs(q.y-.5));
    if(edge>.498||q.z<=0.||q.z>=1.)return 0.;
    q.z-=(.026+.093*(1.-abs(nl)))*uPixel403+.000021;
    #ifdef COMPACT403
      float r=uPixel403*1.48;
      float c=texture(uDepth403,q);
      c+=texture(uDepth403,q+vec3(r,.24*r,0.));
      c+=texture(uDepth403,q+vec3(-r,-.24*r,0.));
      c+=texture(uDepth403,q+vec3(.24*r,-r,0.));
      c+=texture(uDepth403,q+vec3(-.24*r,r,0.));
      return (1.-c*.2)*.813*(1.-smoothstep(.38,.493,edge));
    #else
      vec3 gn=mat3(uAtlas403)*normal403;
      vec2 slope=clamp(-gn.xy*(.117718/(sign(gn.z+.0000001)*max(.00034,abs(gn.z)))),vec2(-.848),vec2(.848));
      // Estimate blocker distance in metres. Ignore the zero colour of
      // empty texels and the numerical thickness of the receiver itself.
      float blockers=0.,distanceSum=0.,partial=0.;
      const mat2 turn=mat2(-.73736888,.67549029,-.67549029,-.73736888);
      vec2 dir=vec2(.92,.391918);
      for(int i=0;i<9;i++){
        vec2 o=dir*float(i)*.000677;
        vec3 p=texture2D(uBlock404,q.xy+o).rgb;
        float z=p.x+p.y/255.;
        float dz=(q.z+dot(slope,o)-z)*279.8;
        float amount=step(.01,z)*smoothstep(.024,.096,dz)*(1.-.071*float(i));
        blockers+=amount;
        distanceSum+=min(dz,16.)*amount;
        partial+=p.b*amount;
        dir=turn*dir;
      }
      float avg=max(blockers,.0001);
      float r=clamp(distanceSum/avg*.000611,uPixel403*1.11,.0088);
      float c=texture(uDepth403,q);
      if(r<=uPixel403*1.12&&c==1.&&blockers<.01)return 0.;
      // A low-discrepancy disc, with a slightly higher density at the centre.
      // R498. Walk it from the rim inwards. When the centre and five points of
      // the rim agree, the whole disc is in light or in shade.
      float a=6.28318*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))+35.99945;
      dir=vec2(cos(a),sin(a));
      for(int i=15;i>=0;i--){
        vec2 o=dir*(r*sqrt((float(i)+.5)*.0625));
        c+=texture(uDepth403,q+vec3(o,dot(slope,o)-.000021));
        if(i==11){
          if(c==6.)return 0.;
          if(c==0.)break;
        }
        dir=dir*turn;
      }
      return (1.-c/17.)*(1.-partial/avg)*(1.-smoothstep(.38,.493,edge));
    #endif
  }
  vec3 poolLight404(vec3 w,vec3 N,vec3 base){
    vec3 delta=uTouch404.xyz-w;
    float dd=dot(delta,delta)+.06,inc=max(.0,dot(N,delta)*inversesqrt(dd));
    vec3 pool=uTouch404.w*uTint404*(.18+.82*inc)*sqrt(max(base,vec3(.01)))/(.26+dd);
    return pool/(1.+.62*max(pool.r,max(pool.g,pool.b)));
  }
  vec3 sunlit403(vec3 c,vec3 w,vec3 N,float shadow){
    float f=max(0.,dot(N,uSun403));
    float y=N.y*.5+.5;
    vec3 env=mix(vec3(.135,.086,.062),vec3(.26,.364,.488),y);
    vec3 sun=vec3(1.73,1.24,.767)*f*(1.-shadow);
    float l=dot(c,vec3(.23,.69,.08));
    vec3 a=c;
    return a*(env*.69+sun*.66+.445)*(1.-.124*shadow)+poolLight404(w,N,a);
  }
`;
const pigments404=pigment404.map(([lo,hi],i)=>'if(abs(stone-'+i+'.)<.5)return mix(vec3('+lo.map(n=>n.toFixed(4)).join(',')+'),vec3('+hi.map(n=>n.toFixed(4)).join(',')+'),val);').join('\n');
const atelierVertex404=`
  attribute vec3 jewel;
  attribute float flex;
  attribute vec4 pathLight;
  #ifdef USE_INSTANCING_COLOR
    attribute float organ404;
    attribute vec4 gemAxisX,gemAxisY;
    varying vec4 vGemX,vGemY;
    vec3 pigment404(float stone,float val){
      ${pigments404}
      return vec3(.8);
    }
  #endif
  #ifndef BASE403
    attribute float finish;
  #endif
  uniform float uBreeze402,uWind;
  #ifdef CROWN404
    uniform vec4 uHallWind404;
  #endif
  #ifdef STRINGS404
    uniform float uHarp404[21],uNow404;
    uniform vec2 uHand404;
    varying float vSing404;
  #endif
  uniform vec4 uTouch404,uPulse404,uArrival404;
  varying vec3 vW,vNor,vTint,vObj;
  varying vec2 vTex;
  varying float vType;
  varying vec4 vPath;
  varying vec2 vStone;
  void main(){
    mat4 basis=modelMatrix;
    #ifdef USE_INSTANCING
      basis=basis*instanceMatrix;
    #endif
    vec4 w=basis*vec4(position,1.);
    float t=uBreeze402;
    #ifdef STRINGS404
      vSing404=0.;
      if(uv.x>1.5&&distance(w.xz,uHand404)<2.1){
        int id=int(uv.x-1.98);
        float age=uNow404-uHarp404[id];
        if(age>=0.&&age<3.6){
          float f=3.14159*uv.y;
          vSing404=exp(-age*1.657)*max(0.,sin(f));
          float k=age*(45.4+uv.x*.872);
          float deflection=(.041*sin(k)*sin(f)+.017*sin(k*2.02)*sin(f*2.))*exp(-age*4.8);
          if(t>.0001)w.xyz+=basis[0].xyz*deflection;
        }
      }
    #endif
    float wave=sin(dot(w.xz,vec2(.78,.42))+t*1.42)+.23*sin(t*2.85+w.x*2.3);
    float impulse=uTouch404.w/(3.+dot(w.xyz-uTouch404.xyz,w.xyz-uTouch404.xyz));
    w.xz+=vec2(.84,.46)*step(.0001,t)*flex*(.011+.056*uWind+.024*impulse)*wave;
    vec3 pulseRelative=(w.xyz-uPulse404.xyz)/max(.1,uPulse404.w);
    if(uArrival404.y==1.&&uArrival404.z>.001&&length(pulseRelative)<11.72&&t>.001){
      float r=length(pulseRelative.xz),clock=t-uArrival404.x;
      float cascade=clock*5.35-pulseRelative.y-.357*r;
      float weight=smoothstep(.85,4.,position.y)*exp(-.577*abs(cascade));
      float sway=sin(2.59*cascade+.61)*weight;
      w.xz+=vec2(.121,.052)*sway*(.36+flex*1.91);
      w.y+=.103*cos(3.17*cascade)*weight*flex;
    }
    vW=w.xyz;vObj=position;vTex=uv;vTint=jewel;vPath=pathLight;vStone=vec2(-1.);
    vNor=mat3(basis)*normal;
    #ifdef BASE403
      vType=-1.;
    #else
      vType=finish;
      #ifdef USE_INSTANCING_COLOR
        float inv=1./length(basis[0].xyz);
        vGemX=vec4(mat3(basis)*gemAxisX.xyz*inv,gemAxisX.w);
        vGemY=vec4(mat3(basis)*gemAxisY.xyz*inv,gemAxisY.w);
        if(organ404>=0.){
          float phase=floor(organ404)+instanceColor.x;
          float value=clamp(sqrt(dot(jewel,vec3(.24,.68,.08)))*(organ404==4.?1.23:1.047),0.,1.);
          float blend=smoothstep(0.,1.,fract(organ404));
          vTint=mix(pigment404(mod(phase,7.),value),pigment404(mod(phase+1.,7.),value),blend);
          vStone=vec2(organ404,phase+blend);
          if(organ404<3.5){
            vGemX=vec4(mat3(basis)*vec3(position.x,0.,position.z),1./inv);
          }
        }
      #endif
    #endif
    #ifdef CROWN404
      // A soft gust travels from one grove to the next. Each branch and
      // its stones share the bearing of their trunk, even at LOD changes.
      if(flex>0.&&dot(uHallWind404.zw,uHallWind404.zw)>.0001){
        vec2 d=basis[3].xz-uHallWind404.xy;
        float windward=max(0.,dot(normalize(d+vec2(.001)),uHallWind404.zw));
        float force=windward*windward*(1.-smoothstep(110.,128.,length(d)));
        w.xz-=flex*force*(.523+.162*wave)*uHallWind404.zw;
        vW=w.xyz;
        vTint*=1.+.176*force;
      }
    #endif
    gl_Position=projectionMatrix*viewMatrix*w;
  }`;
const atelierFragment404=sunlight404+aurum411+`
  #ifdef CROWN404
    uniform vec4 uMirrorAnchor405,uMirrorPulse405;
    uniform vec3 uMirrorTone405;
  #endif
  #ifdef STRINGS404
    varying float vSing404;
  #endif
  varying vec3 vW,vNor,vTint,vObj;
  varying vec2 vTex;
  varying float vType;
  varying vec4 vPath;
  varying vec2 vStone;
  uniform float uTime;
  #ifdef CHANNEL404
    uniform float uMoving404;
  #endif
  float sat404(float x){return clamp(x,0.,1.);}
  float lum404(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
  float kind404(float id){return 1.-step(.48,abs(vType-id));}
  float fifth404(float x){float s=x*x;return s*s*x;}
  vec3 env404(vec3 w,vec3 r,float rough){
    float el=r.y,h=abs(el),ph=atan(r.z,r.x+.0001);
    float arch=.5+.5*cos(16.*ph+.26*sin(3.*ph)+w.x*.025+w.z*.034);
    float gap=smoothstep(.32-.28*rough,.7+.28*rough,arch);
    float m=smoothstep(.055,.19+rough*.65,h);
    vec3 ground=mix(vec3(.28,.195,.12),vec3(.67,.511,.354),gap);
    vec3 c=mix(ground,vault404(r),smoothstep(-.13,.18,el));
    return c*mix(.056+.21*gap,mix(.57,.91,gap),m);
  }
  // Tangent-free bump mapping with screen derivatives. Sub-pixel relief fades
  // into roughness as the projected texel approaches the sampling limit.
  vec3 perturb404(vec3 N,vec3 p,float h){
    vec3 dx=dFdx(p),dy=dFdy(p),b=cross(dy,N),t=cross(N,dx);
    float det=dot(dx,b);
    vec3 g=(dFdx(h)*b+dFdy(h)*t)*sign(det)/max(abs(det),.00000001);
    return normalize(N-g*inversesqrt(1.+dot(g,g)*18.));
  }
  vec3 highlight404(vec3 N,vec3 V,vec3 L,vec3 f0,float r){
    vec3 H=normalize(V+L);
    float nl=sat404(dot(N,L)),nv=max(.026,sat404(dot(N,V)));
    float nh=sat404(dot(N,H)),vh=sat404(dot(V,H));
    float a=r*r,a2=a*a,den=nh*nh*(a2-1.)+1.;
    float D=a2/(3.14159265*den*den+.000001);
    float G=.5/max(.0005,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
    return min(vec3(14.),(f0+(1.-f0)*fifth404(1.-vh))*D*G*nl);
  }
  ${jewelOptics404}
  // Worked gold and silver, shared by the quick path and by mixed materials.
  vec3 leaf424(vec3 N,vec3 V,vec3 n,vec3 vObjAt,vec4 textureA,vec4 micro,float rough,float silver,float amber,
      float openSky,float visibility,vec3 refl,vec3 shine,float d){
      vec2 dent=textureA.ga*.7+micro.gb*.3-.5;
      float px=length(fwidth(vW));
      vec3 M=normalize(N+(dent.x*vec3(.62,.21,-.75)+dent.y*vec3(-.4,.86,.31))*.115*(1.-smoothstep(.006,.05,px)));
      float r411=clamp(rough*.62+px*1.6,.07,.6);
      // A broad flat plate is brushed, so the sun spreads along it.
      float plate422=1.-smoothstep(.02,.15,length(fwidth(n))/max(px,.00005));
      r411=mix(r411,max(r411,.5),plate422);
      float still422=1.-.7*plate422;   // the sun lies on a chased floor as sparks, not as one round spot
      vec3 leafGold;
      // R440. Beams, plinths and door panels of plain gold are chased with the
      // same rosettes as the roads. Fades out before the lines can shimmer.
      float cut440=0.;
      if(amber>.5&&plate422>.5&&px<.022){
        vec2 q=vW.xz;
        if(abs(n.y)<.72){vec2 along=normalize(vec2(-n.z,n.x)+vec2(1.e-5));q=vec2(dot(vW.xz,along),vW.y);}
        q*=1.9;
        float unit=px*1.9,w0=max(.016,unit*1.4),near=(plate422*2.-1.)*(1.-smoothstep(.009,.022,px));
        float h=chase411(q,w0);
        M=perturb404(M,vW,h*near*max(.0013,.4*px));
        cut440=h*near;r411=mix(r411,.3,near*.7);
      }
      if(amber>.5&&abs(n.y)>.9&&vObjAt.y<0.&&vW.y<.1&&vW.y>-1.4){
        still422=.16;
        leafGold=goldFloor411(vW,vW.xz/1.6,N,V,refl*.8,visibility,px,d);
      }else leafGold=silver>.5?silver411(M,V,vW,r411,openSky,px):
        gold411(M,V,vW,vTint,r411,openSky,visibility,px);
      // Neighbouring jewels, water and roofs still show in the metal.
      vec3 seen=min(refl,vec3(1.6))*still422;
      leafGold*=.9+.18*seen/(.35+dot(seen,vec3(.333)));
      leafGold*=1.+.3*cut440-.09*step(.0001,cut440);
      return leafGold+min(shine,vec3(1.1))*vec3(.6,.56,.42)*still422;
  }
  void main(){
    vec3 V=normalize(cameraPosition-vW);
    vec3 n=normalize(vNor+vec3(1e-8));
    if(dot(n,V)<0.)n=-n;
    vec3 base=vTint;
    float d=distance(cameraPosition,vW),edge=1.-smoothstep(8.,46.,d);
    float amber=kind404(0.),silver=kind404(10.),marble=kind404(8.),bark=kind404(9.),stem=kind404(11.);
    float leaf=kind404(12.),pad=kind404(4.),petal=kind404(5.),shell=kind404(6.),light=kind404(7.);
    float glass=kind404(2.),teal=kind404(1.),lacquer=kind404(3.);
    #ifdef BASE403
      amber=smoothstep(.06,.24,base.r-base.b)*smoothstep(.09,.24,base.g);   // R420: lattices are gilt, not brown timber
      marble=smoothstep(.43,.85,min(base.g,base.b));
      lacquer=smoothstep(.14,.6,base.r-base.g)*(1.-amber);
      teal=smoothstep(.05,.18,base.g-base.r)*(1.-marble);
    #endif
    #ifdef CROWN404
      if(vStone.x>-.5){
        float visible=1.-shade403(vW,n);
        vec3 glow=vPath.a>=0.?vPath.rgb*vPath.rgb*1.2:vec3(.146,.24,.31);
        vec3 emitted=crystal404(V,n,vTint,visible,glow*uGI404,influence404(vW),d);
        if(uMirrorAnchor405.w>0.){
          vec3 at=(vW-uMirrorAnchor405.xyz)*uMirrorAnchor405.w;
          if(dot(at.xz,at.xz)<40.&&at.y>-.6&&at.y<10.85){
            // Raise a single crest through the selected trunk and its
            // branches. A change of direction starts at the crown.
            float t=at.y+.31*length(at.xz)-7.*uMirrorPulse405.x;
            float shift=at.y-3.36-6.*uMirrorPulse405.y;
            float crest=exp(-.94*t*t)+.56*exp(-.85*shift*shift);
            float canopy=uMirrorPulse405.w*smoothstep(2.61,6.14,at.y);
            vec3 shine=vec3(1.09,.667,.261)*crest;
            emitted=mix(emitted,emitted*.67+uMirrorTone405*.25+vec3(.08,.043,.018),canopy*uMirrorPulse405.z);
            emitted+=shine*(.62+.41*abs(dot(n,V)))*uMirrorPulse405.z;
          }
        }
        gl_FragColor=vec4(max(vec3(.001),emitted),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        return;
      }
    #endif
    #ifdef RAIL404
      // Preserve planar cuts on the table, star and keel of each lapis jewel.
      if(vTex.x>2.97&&glass>.5){
        vec3 flakeN=cross(dFdx(vW),dFdy(vW));
        if(dot(flakeN,flakeN)>1.e-19)n=normalize(flakeN);
      }
    #endif
    float wax=pad+leaf+petal;
    // Keep the timber-shaped joinery as pieces of ruby and turquoise.
    #ifndef BASE403
      base=mix(base,vec3(.989,.076,.057)*(.586+.931*base.r),bark*.741);
      base=mix(base,vec3(.021,.54,.639),teal*.167);
    #endif
    vec3 an=abs(n);
    vec2 st=an.y>max(an.x,an.z)?vW.xz:an.x>an.z?vW.zy:vW.xy;
    vec4 textureA=texture2D(uMineral404,st*.431+vObj.yx*.027);
    vec4 micro=texture2D(uMineral404,st*vec2(2.13,1.79)+textureA.rg*.031);
    float vein=textureA.r,grain=textureA.g-.5,flake=micro.b-.5;
    float polish=sat404(.952*lacquer+.898*marble+.956*glass+.87*teal+.73*bark+.77*shell);
    float height=(.00022*micro.a+.00049*micro.b+.00061*textureA.g-.00015*vein)*edge*(1.-polish);
    #ifdef CROWN404
      float metal=sat404(amber+silver+.52*stem);
    #else
      float metal=sat404(amber+silver+.96*stem);
    #endif
    float rough=clamp(.298-.094*metal-.059*glass+.041*leaf+.093*petal-.078*polish+
              (.073*grain+.065*flake-.028*vein)*(1.-.788*polish)+.031*(1.-edge),.115,.57);
    float x=abs(2.*vTex.x-1.),h=clamp(vTex.y,0.,1.);
    float fw=min(.09,fwidth(x)),rib=1.-smoothstep(.008,.018+fw,x);
    float filament=pow(.5+.5*cos(110.*x+sin(17.*x)*2.7+6.*h),6.)*(1.-smoothstep(.009,.051,fwidth(x)));
    base*=1.+grain*(.14-.092*polish+.11*stem)+.077*flake*(1.-.8*polish)+.05*metal*vein;
    base=mix(base,vec3(1.,.856,.54),edge*(pad+petal)*(.044*filament+.12*rib));
    // R411. Broad flat panels of enamel are inlaid with flowers in gold wire.
    float wire411=0.;
    #if !defined(RAIL404)&&!defined(CHANNEL404)
    {
      float pane411=sat404(lacquer+teal+.8*bark+.9*glass*step(.96,abs(n.y)))+.5*marble,px=length(fwidth(vW));
      float level411=1.-smoothstep(.02,.1,length(fwidth(n))/max(px,.00005));
      float under425=marble*step(.96,-n.y);   // R425: white ceilings carry the flower too
      float size411=n.y>.96?2.9:n.y<-.5?2.2:1.16;   // floors carry the larger flower
      px*=1.16/size411;
      float see411=level411*pane411*(1.-smoothstep(.016,.05,px));
      if(see411>.01){
        vec2 q=vW.xz;
        if(an.y<.8){vec2 along=normalize(vec2(-n.z,n.x));q=vec2(dot(vW.xz,along),vW.y);}
        vec2 inlay=cloison411(q/size411,max(.0085,px*.95));
        base*=mix(1.,.86+.5*inlay.y,see411*(1.-.7*marble));
        base+=inlay.y*see411*(1.-marble)*vec3(.03,.035,.03);
        base=mix(base,mix(vec3(1.,.93,.86),mod(floor(q.x/size411+.5)+floor(q.y/size411+.5),2.)<.5?vec3(1.,.56,.66):vec3(.42,.86,.96),inlay.y*.55),under425*see411);
        wire411=inlay.x*see411*max(1.-marble,under425)*mix(1.,.5,smoothstep(.006,.05,px));
      }
    }
    #endif
    vec3 N=perturb404(n,vW,height+edge*.00026*filament*petal);
    float nv=clamp(dot(N,V),.0005,1.),f=fifth404(1.-nv);
    float varN=length(fwidth(n));
    rough=min(.7,sqrt(rough*rough+.047*varN));
    vec3 R=reflect(-V,N);
    float nl=dot(N,uSun403),nl0=max(.0,nl);
    // R507. Leaf gold and silver that face away from the sun do not ask the
    // shadow map, which takes up to 26 readings, nor the painted windows.
    #if defined(KEEP424)||defined(RAIL404)||defined(CHANNEL404)
      const bool leaf507=false;
    #else
      bool leaf507=metal>.97&&uArrival404.z<=.0001;
    #endif
    float shadow=leaf507&&nl<-.3?1.:shade403(vW,n),visibility=1.-shadow;
    vec3 lightColor=vec3(2.42,2.136,1.759);
    vec3 F0=mix(vec3(.038+glass*.034+shell*.011),base,metal);
    vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*f;
    // Direct sky visibility is separate from the RGB energy returned by paths.
    vec3 sky=mix(vec3(.031,.02,.016),vec3(.29,.431,.607),sat404(.45+.55*N.y));
    vec3 bounce=mix(vec3(.351,.243,.158),vec3(.067,.053,.029),N.y*.5+.5);
    float nearField=influence404(vW);
    float isTree=step(-.5,vPath.a);
    float openSky=1.;
    bounce*=.72;
    if(nearField>.0){
      vec4 f=bounced404(vW,N);
      openSky=mix(1.,.048+.952*f.a,nearField);
      bounce=mix(bounce,f.rgb,nearField);
    }
    if(isTree>.0) {
      openSky=.081+.919*vPath.a;
      vec3 irradiance=vPath.rgb*vPath.rgb*1.2;
      bounce=mix(irradiance,bounce,nearField*.285);
    }
    float hDx=abs(vW.x)-${lecture404.site[0].toFixed(3)},hDz=vW.z-(${lecture404.site[1].toFixed(3)});
    float hallBox=max(abs(hDx),abs(hDz));
    float inGreatHall=(1.-smoothstep(11.8,13.8,hallBox))*smoothstep(.5,1.05,vW.y)*(1.-smoothstep(18.,22.5,vW.y));
    float portal=smoothstep(4.5,12.4,hallBox);
    if(inGreatHall>.001){
      openSky*=mix(1.,mix(.54,.92,portal)*mix(1.,.68,smoothstep(.1,.85,-N.y)),inGreatHall);
      bounce=mix(bounce,mix(vec3(.19,.30,.33),vec3(.34,.25,.16),.45-.35*N.y),inGreatHall*.58);
    }
    float soffitV7=smoothstep(-.2,-.78,N.y)*smoothstep(2.2,4.5,vW.y);
    openSky*=mix(1.,.78,soffitV7);
    bounce+=vec3(.14,.11,.06)*soffitV7*uGI404;
    sky*=openSky*(1.-.19*shadow);
    bounce*=uGI404*1.29;
    vec3 direct=lightColor*nl0*visibility*(1.-.352*lacquer-.167*teal);
    if(nearField>.01&&!leaf507)direct*=transmission404(vW);
    vec3 diffuse=base*(1.-metal*.953)*(direct+sky+bounce+.025);
    vec3 refl=env404(vW,R,rough);
    if(nearField>.0){
      vec3 room=reflected404(vW,R,rough);
      refl=mix(refl,room*1.7,nearField*.89);
    }
    vec3 env=refl*F*(1.16-.49*rough);
    vec3 shine=highlight404(N,V,uSun403,F0,rough)*lightColor*visibility*2.15;
    // R424. Pure metal needs none of the glass, cloth and enamel below. It is
    // most of the ornament on screen, so finish it here.
    #ifndef KEEP424
    #if !defined(RAIL404)&&!defined(CHANNEL404)
    if(leaf507){
      vec3 done424=leaf424(N,V,n,vObj,textureA,micro,rough,silver,amber,openSky,visibility,refl,shine,d);
      if(d<65.&&vW.y<.48&&vW.y>.0)done424*=.728+.272*smoothstep(.0,.279,vW.y);
      gl_FragColor=vec4(max(vec3(.001),done424+poolLight404(vW,N,base).rgb),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }
    #endif
    #endif
    vec3 c=diffuse+env*mix(.588,1.,sqrt(openSky))*(1.-.186*shadow)+shine;
    c+=base*metal*(.027+.175*visibility*nl0+.391*lum404(bounce));
    float fresnel=pow(1.-nv,2.2);
    float back=max(0.,-nl);
    // Botanical petal root-to-tip layering: nested bases hold deep rose/gold
    // self-occlusion while outer rims scatter warm light translucently.
    float flora515=sat404(pad+petal);
    c*=1.-.23*flora515*(1.-smoothstep(.04,.54,h))*(1.-.42*openSky);
    c+=base*(wax*(.045*openSky+visibility*1.48*back)+glass*(.038*openSky+.54*back*visibility)+.054*stem*openSky);
    c+=base*flora515*(.10*h*h+.14*fresnel*h)*(.42+.58*visibility);
    c+=fresnel*(.022+.152*wax+.098*glass)*mix(base,vec3(1.,.80,.53),.39)*(.48+.52*openSky);
    c+=shell*(.039+.18*fresnel)*(.55+.45*cos(nv*12.+5.*grain+vec3(.1,2.1,4.18)));
    // Inner surface of the lantern and the light filtering through the bell.
    float lantern=.271+.729*pow(sat404(nv),.67);
    c+=base*(light*4.73*lantern+petal*(.063+.185*h*h*h));
    c+=light*pow(nv,3.4)*vec3(1.804,1.294,.583);
    vec3 luminousEdge=mix(vec3(.052,.256,.553),vec3(.779,.287,.057),sat404(lacquer+metal+bark));
    c+=luminousEdge*(.042+.213*fresnel)*polish;
    c+=petal*(vec3(.112,.052,.011)+vec3(.09,.112,.094)*fresnel);
    // R411. Keep the touch response apart from the resting metal.
    vec3 before411=c;
    if(uArrival404.z>.0001){
      float age=uTime-uArrival404.x;
      vec3 loc=(vW-uPulse404.xyz)/max(.1,uPulse404.w);
      float len=length(loc);
      if(uArrival404.y==1.&&len<11.84){
        float z=age*5.35-loc.y-.357*length(loc.xz);
        float band=exp(-.763*z*z)*smoothstep(0.,2.,loc.y);
        float glint=pow(.5+.5*cos(dot(loc,vec3(4.,21.,8.2))-age*17.),8.);
        c+=vec3(1.37,.78,.231)*band*(.012+.037*leaf+metal*.37+.71*shell+.36*fresnel+glint*.44);
        c+=band*petal*vec3(.63,.34,.131);
      }else if(uArrival404.y==2.){
        float ring=length(loc.xz)-age*11.8;
        float response=exp(-.147*ring*ring)*(1.-smoothstep(2.9,4.1,age));
        c+=vec3(2.3,1.15,.206)*response*(.031+light*3.95+metal*.286+.214*fresnel)*exp(-.161*loc.y*loc.y);
      }else if(uArrival404.y==5.){
        float diff=len-age*5.34;
        float wave=exp(-.91*diff*diff)*(1.-smoothstep(2.7,4.54,age));
        c+=mix(vec3(1.34,.414,.072),vec3(.255,1.186,1.61),sat404(age*.45))
          *(wave*(.067+.485*metal+.374*glass+.464*shell+.327*fresnel)+uArrival404.z*.426*exp(-len*.77));
      }else if(uArrival404.y==3.){
        c+=vec3(1.39,.759,.297)*uArrival404.z*(.379+.751*glass)*exp(-.627*len*len);
      }else if(uArrival404.y==10.){
        float d=length(loc.xz)-age*4.2;
        c+=vec3(1.,.624,.223)*exp(-.483*d*d)*uArrival404.z*(.28*glass+.57*metal+.21*fresnel);
      }
    }
    vec3 pulse411=c-before411;
    #ifdef LATTICE404
      if(vType>1.5&&vType<2.5){
        vec2 xy=vec2(vObj.x,vObj.y-2.819);
        float v=pow(max(.0,dot(V,-uSun403)),4.);
        vec3 cut=windowColour404(xy,.001,0.);
        // R411. Antique glass: drawn streaks, seeds of air and a colour that
        // runs from amber at the heart through rose to ruby at each tip.
        float r9=length(xy),a9=atan(xy.x,xy.y+.00001);
        vec4 reed=texture2D(uMineral404,vec2(a9*1.91,r9*.21));
        vec4 seed9=texture2D(uMineral404,xy*.83);
        float warm9=smoothstep(.0,.25,cut.r-cut.b),run9=sat404((r9-.4)/1.4);
        vec3 rose9=mix(vec3(1.75,.74,.08),mix(vec3(1.36,.13,.09),vec3(.94,.008,.13),smoothstep(.45,1.,run9)),smoothstep(.0,.5,run9));
        vec3 cool9=mix(vec3(.0,.12,.86),vec3(.0,.5,.52),run9);
        vec3 pane9=mix(cool9,rose9,warm9);
        if(r9<.41)pane9=mix(vec3(3.6,2.9,1.5),vec3(1.7,.72,.12),smoothstep(.12,.4,r9));
        pane9*=.3+.95*reed.g*reed.g+.62*pow(reed.r,2.)+.4*pow(seed9.b,3.);
        vec3 glass9=pane9*(.72+1.1*v+.35*sat404(nv))+refl*(.03+.3*f)+shine*.4;
        c=mix(c*.35+cut*.5,glass9,.96);
      }
    #endif
    // A compact second reflection lobe from the bright openings. Use its
    // angular width for both the gold thread and its surrounding clear enamel.
    float arch=sin(8.*atan(R.z,R.x+.000001));
    float port=1.-smoothstep(.058,.13+.38*rough,abs(arch));
    float line=1.-smoothstep(.003,.049+.316*rough,abs(R.y+.004-.104*sin(arch*3.)));
    float lobe=port*smoothstep(-.475,.09,R.y)*(1.-smoothstep(.346,.729,R.y))+.678*line;
    vec3 edgeLight=mix(vec3(.327,.77,1.),vec3(1.32,.92,.411),sat404(.87*metal+.63*lacquer+.39*bark));
    c+=edgeLight*lobe*(.941*metal*base+.188*polish*(.316+.71*base));
    if(shell>.5){
      base=mix(base,vec3(1.,.95,.9),.3*smoothstep(.5,.2,lum404(base)));
      vec3 pearl=base*(.27+.48*sat404(dot(N,normalize(vec3(-.53,.83,.28))))+.46*nl0*visibility);
      pearl+=vec3(.047,.112,.216)*pow(1.-nv,1.4)+.286*refl;
      pearl+=vec3(2.39,1.942,1.341)*pow(sat404(dot(R,normalize(vec3(-.557,.754,.37)))),38.);
      // R436. Nacre: a deep soft glow, rose at the heart and sea green toward the
      // rim, one crisp window and the gold of the string caught from below.
      float turn436=nv*4.6+.9*N.y+dot(vW,vec3(.7,.3,.5));
      vec3 orient=.86+.14*cos(turn436+vec3(.2,2.4,4.4));
      vec3 lustre=mix(base,vec3(1.),.35)*orient*(.5+.42*sat404(.5+.5*dot(N,normalize(vec3(-.53,.75,-.4))))+.3*nl0*visibility);
      lustre+=vec3(1.,.72,.4)*.2*sat404(-N.y)+vec3(.55,.8,1.)*.2*pow(1.-nv,2.);
      lustre+=vec3(1.05,1.02,.96)*studio411(R,.08)*(.16+.5*pow(1.-nv,3.));
      pearl=mix(pearl,lustre,.75);
      c=mix(c,pearl+shine,.824);
    }
    // A luminous interior on the shaded side, modulated by baked raytraced
    // sky visibility so carved reliefs, soffits and petal whorls keep 3D depth.
    float depthTone=1.-.396*visibility*nl0;
    float edgeDarkening=.46+.54*sat404(nv*1.3+.25);
    c*=1.-.205*(1.-edgeDarkening)*polish;
    float aoFill515=mix(.30,.98,pow(sat404(openSky),.82));
    vec3 shadowHue515=mix(base,pow(max(base,vec3(.003)),vec3(1.22)),.42*(1.-sat404(openSky)));
    c+=shadowHue515*(.152+.168*teal+.192*lacquer+.112*leaf+.148*glass+.135*metal+.186*bark)*depthTone*aoFill515;
    c+=vec3(.019,.049,.073)*(.8*teal+.52*glass+.31*marble)*aoFill515;
    #ifdef REFRACT404
      #ifndef CROWN404
        float gloss=glass+lacquer+marble+shell+teal+petal+pad;
        if(gloss>.01){
          vec3 ray=refract(-V,N,.664);
          vec3 bg=behind404(vW,ray,.489+.437*lacquer,refl,.621+1.552*lacquer+.37*marble,.003);
          vec3 hue=normalize(max(base,vec3(.006)));
          vec3 dye=exp(-1.94*(1.-hue)*(.49+.81*nv));
          vec3 trace=bg*dye*(1.-.57*fresnel);
          float intensity=.208+.264*glass+.211*lacquer+.11*teal+.167*marble;
          c=mix(c,trace+base*(.176+.187*nl0)+.101*refl+shine,intensity);
        }
      #endif
    #endif
    #ifdef STRINGS404
      c+=vec3(6.27,3.932,.952)*vSing404;
    #endif
    // The darker response of the back facets is coloured by the local
    // light field. Grazing reflections split on the flutes and mouldings.
    if(roomKind404>=0){
      float edgeVis=sat404(dot(N,normalize(vec3(-.82,.331,.441))));
      float wrap=pow(1.-nv,2.);
      float contact=sat404(.17+.57*openSky+.277*nl0*visibility);
      vec3 nearTint=mix(vec3(.69,.765,.893),vec3(1.),contact);
      vec3 hiRim=vec3(1.226,.708,.255)*pow(sat404(dot(R,normalize(vec3(-.779,.401,.48)))),44.);
      float bevel=.247*edgeVis*openSky+.788*visibility*nl0+.327*wrap;
      vec3 diffuseLayer=c*nearTint*(.593+.356*contact+.746*bevel);
      vec3 precious=base*(.106+.616*visibility*nl0+.24*wrap);
      precious+=refl*base*(.471+.327*wrap)+.364*hiRim*base+1.038*shine;
      vec3 foil=mix(c*.61+precious*.449,c*.311+precious*.696,metal);
      vec3 modeled=mix(diffuseLayer,foil,metal*.85);
      modeled+=polish*(hiRim*.281+(.034+.213*wrap)*pow(sat404(dot(R,normalize(vec3(.38,.052,.91)))),27.));
      c=mix(c,modeled,nearField*(1.-.845*light));
    }
    #ifdef CHANNEL404
      // The outside of the rolled lip sees the sky, the inside sees water.
      // Arc coordinates keep the chased pattern on the gold, independent
      // of camera placement or the bending of the individual branch.
      float run=vTex.x,across=abs(vTex.y-.5)*2.;
      float rippleTime=uTime*uMoving404;
      float a=rippleTime*1.674-run*4.553;
      float trail=.5+.5*cos(a+1.127*sin(11.208*vTex.y-run*1.321+rippleTime));
      float crest=pow(trail,6.);
      float drop=pow(.5+.5*sin(17.78*run+11.7*across+1.238*sin(a)),8.);
      if(teal>.5){
        vec2 lane=vec2(run,vTex.y);
        vec4 dust=texture2D(uMineral404,lane*vec2(3.47,2.7));
        vec4 crystalDust=texture2D(uMineral404,lane*vec2(8.17,5.02));
        vec3 seed=.62+.38*cos(vec3(.1,2.334,4.573)+dust.a*7.91);
        float scintillation=smoothstep(.64,.93,crystalDust.b)*(.323+1.98*crest+1.26*drop);
        vec3 dye=mix(vTint,vec3(.019,.74,.826),.189+.23*dust.a);
        c=dye*(.332+.416*trail+.638*crest+.48*dust.r)+seed*(.116+.19*drop+scintillation);
        c+=vec3(1.,.633,.192)*(.194+.641*pow(across,4.))*(.81+crest);
        c+=vec3(.47,.972,.981)*.178*pow(trail,16.)*(1.-across);
      }else if(amber>.5){
        float turns=sin(14.391*run);
        float engraving=1.-smoothstep(.009,.034+min(.04,fwidth(across)),abs(across-.35-.249*turns));
        vec3 reflection=mix(vec3(.155,.052,.011),vec3(1.942,1.139,.302),
          .5+.5*sin(7.133*R.y+.928*R.x+1.732*R.z));
        float ink=engraving*(1.-smoothstep(8.,31.,d));
        c=mix(c,c*.41+base*(.196+.454*nl0+.237*trail)+base*reflection*.497+shine,.854);
        c+=vec3(.216,.349,.391)*max(-N.y,0.)+vec3(.39,.201,.018)*(crest+drop)*.572;
        c=mix(c,c*vec3(1.26,.671,.227)+vec3(.238,.113,.044),ink);
        // R434. The lips of the streams are burnished, not painted orange.
        vec3 M434=normalize(N+vec3(.0,.3,.0)*sin(run*41.+turns*3.)*(1.-smoothstep(.01,.06,fwidth(run)*41.)));
        vec3 lip434=gold411(M434,V,vW,vec3(1.62,.9,.36),.16,openSky,visibility,length(fwidth(vW)));
        c=mix(c,lip434*(1.-.32*ink)+vec3(.3,.19,.05)*crest,.88);
      }
    #endif
    #ifdef RAIL404
      // Paired, elongated reflections from the water and the edge of the
      // gold path. Preserve a deep lapis core beneath the bright bevels.
      vec3 flashRail=normalize(vec3(-.671,.447,.731));
      vec3 skyGlint=vec3(.84,1.375,2.416)*pow(sat404(dot(R,flashRail)),25.);
      vec3 warmGlint=vec3(2.472,1.556,.679)*pow(sat404(dot(R,normalize(vec3(.84,.337,.34)))),39.);
      float sweepRail=pow(sat404(1.-abs(R.y-.146)),14.);
      vec3 catchRail=warmGlint+skyGlint+vec3(1.167,1.085,.857)*sweepRail;
      float occlusion=.21+.79*openSky;
      if(metal>.01){
        float skyBand=smoothstep(-.032,.111,abs(R.y+.064));
        vec3 b=base*(mix(.098,.62,skyBand)*refl+catchRail+.517*shine+.343*nl0*visibility);
        b+=base*(.195+.279*openSky)*(.42+.58*sat404(N.y*.7+.5));
        c=mix(.67*c+.446*b,.31*c+.752*b,edge)*(.295+.81*occlusion);
        if(base.r>base.b*1.25)c=mix(c,gold411(N,V,vW,vec3(1.62,.9,.36),.18,openSky,visibility,length(fwidth(vW))),.7*metal);
      }else if(glass+teal>.05){
        float edgeRail=pow(1.-nv,2.);
        vec3 rev=refract(-V,N,.624);
        vec3 inner=reflect(rev,normalize(vec3(.36,.19,.93)));
        float turn=pow(sat404(cos(dot(inner,vec3(13.6,-5.42,3.8)))),4.);
        float blueCut=clamp(.549*base.b-base.r,.0,1.)*1.61;
        vec3 lightRail=base*(.104+turn*.729+.934*visibility*nl0+.59*edgeRail);
        lightRail+=catchRail*(.107+.131*edgeRail)+shine;
        vec3 body=mix(c*.672+.41*lightRail,c*.256+.813*lightRail,sat404(blueCut*1.337));
        if(vTex.x>2.97){
          vec3 prism=pow(base,vec3(.947,.91,.69))*(.079+1.324*turn+mix(.149,1.757,sat404(.46+N.y*.91)));
          body=.386*body+.742*prism+.049*refl+catchRail*.107+shine;
        }
        c=mix(c,body,edge*.867)*(.311+.741*occlusion);
      }
    #endif
    vec3 gilt411=c;
    float gild411=min(1.,metal);
    #if !defined(RAIL404)&&!defined(CHANNEL404)
    if(metal>.02){
      gilt411=pulse411+leaf424(N,V,n,vObj,textureA,micro,rough,silver,amber,openSky,visibility,refl,shine,d);
      c=mix(c,gilt411,min(1.,metal)*.95);
    }
    #endif
    #if !defined(RAIL404)&&!defined(CHANNEL404)
    {
      float gem411=sat404(lacquer+teal+.8*bark+.62*marble+.34*glass);
      if(gem411>.03){
        // Steeper views look further into the stone.
        vec3 into=refract(-V,n,.64);
        vec2 slip=an.y>max(an.x,an.z)?into.xz:an.x>an.z?into.zy:into.xy;
        // R430. Two looks into the stone beside the visitor, one shared from afar.
        vec4 inside=textureA,deeper=micro;
        if(d<34.){
          inside=texture2D(uMineral404,st*.27+slip*.09+vObj.yx*.011);
          deeper=texture2D(uMineral404,st*.61+slip*.33+.37);
        }
        vec3 jewel411=stone411(N,V,mix(base,vec3(.8,.028,.05),.42*lacquer),vec2(inside.g,deeper.r),openSky,visibility,rough,
          sat404(lacquer+.7*teal+.8*bark+glass));
        jewel411+=min(refl,vec3(1.8))*(.035+.4*f)+shine*.35+pulse411;
        c=mix(c,jewel411,max(gem411*.74,.93*lacquer));
      }
      // R429. Light from the gold and water below fills every soffit and stair.
      c+=base*vec3(.34,.44,.46)*sat404(teal+lacquer+.6*glass)*smoothstep(.4,.95,-n.y);
      if(wire411>.02){
        gilt411=gold411(N,V,vW,vec3(1.62,.9,.36),.2,openSky,visibility,length(fwidth(vW)))+pulse411;
        gild411=max(gild411,wire411);
        c=mix(c,gilt411,wire411);
      }
      if(petal>.5){
        vec2 q=vW.xz;
        if(an.y<.75){vec2 along=normalize(vec2(-n.z,n.x)+vec2(1.e-5));q=vec2(dot(vW.xz,along),vW.y);}
        float px=1.41*sqrt(length(dFdx(vW))*length(dFdy(vW)));   // R437: seen along the cloth the flowers stay clear
        // R433. Brocade that still shows its flowers from across the room.
        vec2 loom=cloison411(q/.44,.03+px*2.);float held=1.-smoothstep(.012,.05,px);
        c=mix(c,silk411(N,V,base,mix(.2,loom.y*1.5,held),openSky,visibility)+pulse411,.9);
        c=mix(c,gold411(N,V,vW,vec3(1.62,.9,.36),.34,openSky,visibility,px),loom.x*held*.5);
      }
      if(light>.5){
        float grain411=.5+.5*micro.b-.3*vein;
        c=lantern411(base,sat404(nv),h,grain411)+pulse411;
      }
    }
    #endif
    // White jade never turns to grey plaster in a room: it glows from within.
    #if !defined(RAIL404)&&!defined(CHANNEL404)
      if(marble>.5){
        // R438. Living stone: soft clouds and long branching veins of rose and
        // gold drift through columns and arches. They fade before they shimmer.
        float px438=length(fwidth(st));
        if(px438<.032){
          vec4 fine=texture2D(uMineral404,st*vec2(.13,.081)+(textureA.rg-.5)*.03);
          float main438=smoothstep(.34,.86,fine.r),thin438=.55*smoothstep(.5,.86,textureA.r)*smoothstep(.4,.62,fine.g);
          float hold438=1.-smoothstep(.01,.032,px438);
          vec3 warm438=mix(vec3(1.,.70,.56),vec3(.74,.84,1.),smoothstep(.3,.7,fine.g));
          c*=mix(vec3(1.),mix(vec3(1.06),warm438,smoothstep(.2,.5,abs(fine.g-.5)*2.)*.5),hold438);
          c=mix(c,c*mix(vec3(.98,.55,.46),vec3(1.14,.78,.36),fine.b),max(main438,thin438)*hold438*.72);
        }
        float grey425=1.-smoothstep(.5,1.3,lum404(c));
        c+=base*mix(vec3(1.,.8,.66),vec3(.74,.93,1.08),.5+.5*n.y)*grey425*.5;
      }
    #endif
    // Soft contact on the structural footing, with a luminous outer rim.
    if(d<65.&&vW.y<.48&&vW.y>.0){
      c*=.728+.272*smoothstep(.0,.279,vW.y);
    }
    if(inGreatHall>.001&&abs(vW.y-${lecture404.platform.toFixed(3)})<.14&&N.y>.9){
      float throneX=vW.x<0.?-(${(lecture404.site[0]+2.954).toFixed(3)}):${(lecture404.site[0]+2.604).toFixed(3)};
      float rThrone=length(vec2(vW.x-throneX,hDz));
      float throneAO=mix(.54,1.,smoothstep(3.12,3.75,rThrone))*mix(.80,1.,smoothstep(3.45,4.85,rThrone));
      float petalSkirt=smoothstep(2.7,3.45,rThrone)*(1.-smoothstep(3.6,5.35,rThrone));
      vec2 gCol=abs(vec2(hDx,hDz))/${lecture404.unit.toFixed(3)};
      vec2 sCol=vec2(max(gCol.x,gCol.y),min(gCol.x,gCol.y));
      float dCol=min(length(sCol-vec2(2.,2.)),length(sCol-vec2(2.,.67)))*${lecture404.unit.toFixed(3)};
      float colAO=mix(.62,1.,smoothstep(1.48,2.15,dCol));
      float colGilt=smoothstep(1.35,1.65,dCol)*(1.-smoothstep(1.65,2.35,dCol));
      c*=mix(1.,throneAO*colAO*mix(.88,1.04,portal),inGreatHall);
      c+=inGreatHall*(vec3(.34,.16,.13)*petalSkirt+vec3(.22,.15,.07)*colGilt)*(.55+.45*base);
    }
    c+=poolLight404(vW,N,base);
    gl_FragColor=vec4(max(vec3(.001),c),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
