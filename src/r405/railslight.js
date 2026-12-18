// One opaque-depth pass on the existing HDR transmission layer. Shadows,
// the Metal bake and the same-frame view of the pond use the world's inputs.
// Only the small cut stones need an optical frame and an inside intersection.
function railLight405(T,enamel){
  const varyings=`
    varying vec3 rWorld,rNormal,rTint,rLocal,rAxis;
    varying vec4 rPath,rSize,rStyle;
  `;
  const vertexShader=varyings+`
    attribute float finish;
    attribute vec2 depth405;
    attribute vec3 jewel;
    attribute vec4 pathLight,cut405;
    void main(){
      mat4 frame=modelMatrix*instanceMatrix;
      vec4 w=frame*vec4(position,1.);
      rWorld=w.xyz;
      rNormal=mat3(frame)*normal;
      rLocal=mat3(frame)*position;
      rPath=pathLight;
      rStyle=vec4(uv,finish,depth405.x);
      rTint=jewel;
      rSize=vec4(abs(cut405.xyz),sign(cut405.x)*depth405.y*127.);
      rAxis=vec3(1.,0.,0.);
      if(cut405.x!=0.){
        float a=cut405.w*3.14159265;
        rAxis=mat3(frame)*vec3(cos(a),0.,-sin(a));
      }
      gl_Position=projectionMatrix*viewMatrix*w;
    }`;
  const fragmentShader=sunlight404+jewelOptics404+varyings+`
    uniform float uTime;
    float satRail(float x){return clamp(x,0.,1.);}
    float fifthRail(float x){float q=x*x;return q*q*x;}
    // A clear sky, the amber paving below the eye, and luminous openings
    // between the distant colonnades. Soften the angular bands on small wires.
    vec3 horizonRail(vec3 r,float rough){
      float a=atan(r.x,r.z+.000001),y=r.y+.081*sin(3.*a);
      float b=abs(sin(7.*a+.353*sin(3.*a))),w=.007+.13*rough;
      float open=smoothstep(.413-w,.413+w,b)*(1.-smoothstep(.223-w,.223+w,y));
      float sill=1.-smoothstep(.012,.023+.091*rough,abs(y-.216));
      float rail=1.-smoothstep(.005,.023+.151*rough,abs(y+.137+.048*cos(4.*a)));
      float clerestory=1.-smoothstep(.063,.129+.18*rough,abs(y-.511-.07*sin(8.*a)));
      vec3 sky=vault404(r)*vec3(1.55,.95,.67)*(.057+.514*clerestory+.164*abs(y));
      vec3 lake=vec3(.113,.237,.302)*(.143+.861*b);
      vec3 gold=vec3(1.34,.79,.366)*smoothstep(.56,.94,b);
      vec3 frame=vec3(.026,.028,.049)+vec3(.873,1.042,1.403)*open;
      vec3 image=mix(lake+gold,frame,smoothstep(-.43,-.13,y));
      image=mix(image,sky,smoothstep(.213-w,.291+w,y));
      image+=vec3(4.29,3.06,1.57)*(sill+.67*rail)*(.381+.619*b);
      return image;
    }
    // Fresnel reflections of concentrated light in polished settings. These
    // narrow lobes retain the natural white of a highlight after tone mapping.
    vec3 brightRail(vec3 r){
      float north=satRail(dot(r,vec3(-.481,.432,.763)));
      float top=satRail(dot(r,vec3(.32,.811,.49)));
      float west=satRail(dot(r,vec3(.71,-.362,-.605)));
      float sun=satRail(dot(r,uSun403));
      float blue=satRail(dot(r,vec3(-.91,.36,-.205)));
      vec3 c=vec3(1.32,1.267,1.113)*(.996*pow(sun,56.)+4.73*pow(sun,313.));
      c+=vec3(4.39,4.24,4.19)*(pow(north,161.)+.883*pow(top,126.));
      c+=vec3(1.83,1.62,1.21)*pow(west,69.);
      c+=vec3(.92,1.261,1.524)*(.661*pow(top,34.)+.488*pow(north,21.));
      c+=vec3(3.71,4.,4.3)*(pow(blue,137.)+.101*pow(blue,22.));
      return c;
    }
    vec3 highlightRail(vec3 N,vec3 V,vec3 f0,float rough,float visible){
      vec3 H=normalize(uSun403+V+vec3(.0000001));
      float nh=satRail(dot(N,H)),nl=satRail(dot(N,uSun403)),nv=max(.024,dot(N,V));
      float a=rough*rough,a2=a*a,d=nh*nh*(a2-1.)+1.;
      float spec=a2/(3.14159265*d*d+.000001);
      float g=.5/max(.0002,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
      vec3 fresnel=f0+(1.-f0)*fifthRail(1.-satRail(dot(V,H)));
      return visible*vec3(2.23,1.87,1.51)*min(vec3(4.1),fresnel*spec*g*nl);
    }
    void planeRail(inout vec4 hit,vec3 n,float h,vec3 p,vec3 r){
      float den=dot(n,r),t=(h-dot(n,p))/max(.00001,den);
      if(den>.0001&&t>.00002&&t<hit.w)hit=vec4(n,t);
    }
    // Intersect the table, girdle and bevelled pavilion in the cutter's
    // local coordinates. Compute the outgoing normal with the inverse scale.
    vec4 exitRail(vec3 p,vec3 r){
      vec4 hit=vec4(0.,0.,1.,.72);
      planeRail(hit,vec3(0.,0.,1.),.454,p,r);
      planeRail(hit,vec3(0.,0.,-1.),.91,p,r);
      int n=int(abs(rSize.w)+.5);
      // Inradius-normalised first plane and rotation to the next facet.
      vec3 stepper=n==16?vec3(.19891237,.92387953,.38268343):
                   n==12?vec3(.26794919,.86602540,.5):
                   n==10?vec3(.32491970,.80901699,.58778525):vec3(.41421356,.70710678,.70710678);
      vec2 k=vec2(1.,stepper.x);
      mat2 turn=mat2(stepper.y,stepper.z,-stepper.z,stepper.y);
      for(int i=0;i<16;i++){
        if(i>=n)break;
        planeRail(hit,vec3(k,0.),1.,p,r);
        planeRail(hit,vec3(k,1.011),1.116,p,r);
        planeRail(hit,vec3(k,-1.181),1.076,p,r);
        k=turn*k;
      }
      return hit;
    }
    // Trace from the crown to the pavilion, allowing one further flight
    // when the interior angle is above the critical angle for this jewel.
    vec3 brilliantRail(vec3 ray,float index,vec3 base,float nearView){
      vec3 X=normalize(rAxis),Y=vec3(0.,1.,0.),Z=vec3(-X.z,0.,X.x);
      mat3 basis=rSize.w<0.?mat3(X,-Z,Y):mat3(X,Y,Z);
      vec3 size=max(rSize.xyz,vec3(.0001));
      vec3 p=vec3(2.*rStyle.xy-1.,rStyle.w);
      vec3 q=rWorld;
      float travel=0.,caught=0.;
      #ifdef COMPACT403
        const int flights=1;
      #else
        const int flights=2;
      #endif
      for(int i=0;i<flights;i++){
        vec3 dir=(ray*basis)/size;
        vec4 hit=exitRail(p,dir);
        vec3 axis=basis*normalize(hit.xyz/size);
        vec3 outRay=refract(ray,-axis,index);
        travel+=hit.w;q+=ray*hit.w;
        p+=dir*hit.w;
        if(dot(outRay,outRay)>.3){ray=outRay;caught=0.;break;}
        ray=reflect(ray,axis);caught=1.;
      }
      vec3 env=horizonRail(ray,.087);
      float thickness=clamp(travel/(size.z*.91),.09,3.3);
      vec3 dye=pow(max(base,.001*vec3(1.)),vec3(.227+.57*thickness));
      vec3 image=env;
      if(caught<.5)image=behind404(q,ray,.19,env,.33,.0042);
      vec3 refracted=mix(env,image,.378*nearView);
      float flame=pow(satRail(dot(ray,-uSun403)),18.);
      vec3 light=dye*(.047+1.783*refracted+flame*1.93);
      return light+base*.069+brightRail(ray)*(.367+.335*dye)+caught*dye*.121;
    }
    // The flame is integrated in the hollow lamp, behind the polished ribbed
    // glass. Its image follows the bent camera ray through the front wall.
    vec3 amberRail(vec3 p,vec3 ray,vec3 tint,vec3 env,float nv,float nearView){
      p.y-=3.464;
      float a=atan(p.z,p.x+.00001),clock=uTime*.749;
      float flicker=sin(clock*2.76+.21*sin(clock*4.));
      float amp=.971+.031*flicker;
      vec3 f=p+ray*max(.0,-dot(p,ray));
      f.x+=.008*sin(9.*f.y+.2*clock);
      float r=dot(f,f);
      float core=exp(-r*429.),light=exp(-r*48.);
      vec3 gold=vec3(1.16,.487,.084),white=vec3(1.1,.996,.694);
      float seam=abs(sin(4.*a));
      float rib=pow(seam,13.);
      // Repeated, fire-polished channels inside the amber. The surrounding
      // wall admits a softened, warm image of the world on the far side.
      float band=sin(a*64.+sin(10.*a)+1.26*sin(p.y*15.));
      float groove=.38+.62*pow(.5+.5*band,5.);
      float ridge=pow(.5+.5*cos(16.*a+cos(8.*p.y)),3.);
      float edge=1.-smoothstep(.003,.008,abs(abs(p.y)-.162+.063*seam));
      float lace=1.-smoothstep(.003,.008,abs(abs(p.y)-.209+.033*cos(16.*a)));
      vec3 view=behind404(rWorld,ray,.68,env,2.,.002);
      vec3 c=tint*(.083+.17*nv)+amp*(gold*(.179+2.157*light)+white*core*3.03);
      c+=.239*view*vec3(1.,.36,.11)+gold*.19*ridge;
      c*=1.-.491*nearView*(.839*rib+.29*groove+.51*lace+.461*edge);
      c+=env*(.104+.627*pow(1.-nv,2.))+.593*gold*(edge+.652*lace);
      return c;
    }
    void main(){
      vec3 delta=cameraPosition-rWorld;
      float d=max(.0001,length(delta)),nearView=1.-smoothstep(6.,22.,d);
      vec3 V=delta/d;
      vec3 N=normalize(rNormal+vec3(.0000001));
      if(dot(N,V)<0.)N=-N;
      bool cut=rSize.x>.00001;
      vec3 face=cross(dFdx(rWorld),dFdy(rWorld));
      face*=inversesqrt(max(1.e-23,dot(face,face)));
      if(dot(face,V)<0.)face=-face;
      float kind=rStyle.z,metal=kind<.5||kind>9.5?1.:0.;
      bool lamp=abs(kind-7.)<.25,shell=abs(kind-6.)<.25;
      bool stone=abs(kind-2.)<.25,leaf=rStyle.x>1.789&&stone;
      if(cut)N=normalize(mix(N,face,.927*nearView+.047));
      if(leaf)N=normalize(mix(N,face,.34*nearView));
      float nv=clamp(dot(N,V),.0001,1.);
      float fresnel=fifthRail(1.-nv),nl=satRail(dot(N,uSun403));
      float spread=clamp(length(fwidth(N)),.0,1.);
      vec3 R=reflect(-V,N);
      float rough=clamp(.117+.111*(1.-nearView)+.296*spread+.025*metal,.104,.52);
      float vis=1.-shade403(rWorld,N);
      vec3 base=max(rTint,vec3(.0001)),env=horizonRail(R,rough);
      float room=influence404(rWorld);
      if(room>.0)env=mix(env,1.66*reflected404(rWorld,R,rough),.73*room);
      float openSky=rPath.a<0.?.854:clamp(rPath.a,.0,1.);
      float ao=.52+.48*openSky;
      vec3 gi=rPath.a<0.?vec3(.153,.178,.216):rPath.rgb*rPath.rgb*1.37;
      gi*=uGI404;
      vec3 flash=brightRail(R);
      vec3 c=vec3(.0);
      if(metal>.5){
        // Warm gold and cool silver share the setting, but the crests of
        // small wires brighten towards white at glancing incidence.
        vec3 f0=kind<.5?mix(vec3(.979,.716,.283),base,.53):mix(vec3(.891,.952,.98),base,.27);
        vec3 F=mix(f0,vec3(1.),fresnel);
        vec2 grainUV=vec2(rLocal.y,rLocal.x+.687*rLocal.z)*vec2(2.1,1.79);
        float brush=(texture2D(uMineral404,grainUV).b-.5)*nearView;
        float reflection=1.403-.293*rough+.103*brush;
        vec3 polish=F*mix(env,vec3(.762,.677,.572),.217*spread)*reflection;
        vec3 under=f0*(vec3(.052,.037,.024)+.068*nl*vis+.157*gi);
        c=polish*(.09+.91*ao)*(.653+.347*vis)+under;
        c+=flash*1.19+highlightRail(N,V,f0,rough+.022*brush,vis);
      }else if(shell){
        float luster=satRail(dot(N,vec3(-.49,.75,.448)));
        vec3 iridescence=.5+.5*cos(10.43*nv+2.43*N.y+vec3(.119,2.112,4.342));
        vec3 fill=mix(vec3(.289,.368,.471),vec3(1.06,1.13,1.154),satRail(.47+.81*N.y));
        c=base*fill*(.299+.651*luster+.416*nl*vis+.144*gi)+.071*iridescence;
        c+=env*(.138+.493*fresnel)+flash*1.36+highlightRail(N,V,vec3(.055),rough+.055,vis);
      }else{
        float index=1.526+(cut?.16+.055*base.r:.036*base.b);
        vec3 ray=refract(-V,N,1./index);
        if(lamp)c=amberRail(rLocal,ray,base,env,nv,nearView);
        else{
          float rim=pow(1.-nv,2.);
          vec3 dye=pow(base,vec3(.76));
          vec3 inner=base*(.17+.767*nl*vis+.474*gi)+dye*(.207+.27*rim);
          vec3 transmitted=inner;
          if(cut&&nearView>.02){
            transmitted=brilliantRail(ray,index,base,nearView);
            c=mix(inner,transmitted,.959*nearView);
            c+=env*(.119+.748*fresnel)+base*(.031+.071*rim);
          }else{
            // The engraved ribs take a shorter optical path than the shaft.
            float reach=leaf?.072:stone?.238:.146;
            vec3 bg=behind404(rWorld,ray,reach,env,.461+.42*(1.-nearView),.0036);
            vec3 dye2=pow(base,vec3(.627+.249*nv));
            float caustic=pow(.5+.5*sin(13.7*ray.y-8.23*ray.x+6.719*ray.z),5.);
            float intensity=stone?(leaf?.51:.572):.285;
            transmitted=bg*(dye2*.71+.028)+base*(.069+.846*caustic);
            c=mix(inner,transmitted,intensity*nearView);
            c+=env*(.139+.68*fresnel+.193*rim);
            c+=dye*(.033+.258*caustic+.099*rim);
            if(leaf){
              c*=.68;
              c+=env*(dye*.32+.117);
              float x=abs(rStyle.x-2.5),h=rStyle.y;
              float vein=abs(sin(33.*x+8.*h+.927*sin(17.*x)));
              c+=base*.223*pow(vein,6.)*nearView;
            }
          }
          c*=.28+.72*ao;
        }
        c+=flash*.873+highlightRail(N,V,vec3(.058),rough,vis);
      }
      // Modes 2 and 5 are the existing lamp and offering waves. Their
      // radius and duration stay in sync with the adjoining objects.
      if(uArrival404.z>.0001){
        vec3 loc=(rWorld-uPulse404.xyz)/max(.1,uPulse404.w);
        float age=uTime-uArrival404.x;
        if(uArrival404.y==2.){
          float r=length(loc.xz)-age*11.8;
          float wave=exp(-.147*r*r-.161*loc.y*loc.y)*(1.-smoothstep(2.9,4.1,age));
          c+=vec3(2.28,1.19,.239)*wave*(.027+(lamp?1.561:.0)+.119*metal+.154*fresnel);
        }else if(uArrival404.y==5.){
          float r=length(loc)-5.34*age;
          float wave=exp(-.91*r*r)*(1.-smoothstep(2.7,4.54,age));
          c+=mix(vec3(1.34,.414,.072),vec3(.255,1.186,1.61),satRail(age*.45))*
            (wave*(.084+.41*metal+(stone?.389:.0)+.31*fresnel)+uArrival404.z*.426*exp(-length(loc)*.77));
        }
      }
      c*=.687+.313*smoothstep(.0,.246,rWorld.y);
      vec3 local=poolLight404(rWorld,N,base);
      if(uArrival404.y==2.&&uTouch404.w>.0001){
        // The lantern is the source of this point light. Do not let the
        // short eye-to-glass distance light the housing a second time.
        // Preserve the existing radiance on the pond and neighbouring lamps.
        float source=1.-smoothstep(.646,1.07,length(rWorld.xz-uPulse404.xz));
        float lit=source*uArrival404.z*exp(-.73*abs(rWorld.y-uPulse404.y));
        c*=1.+lit*(lamp?.88:.24);
        vec3 veil=local/(1.+length(local));
        local=mix(local,veil*(lamp?1.41:metal>.5?.251:.097),source);
      }
      c+=local;
      gl_FragColor=vec4(clamp(c,vec3(.001),vec3(9.)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const m=new T.ShaderMaterial({name:'四寶欄楯 · 琉璃切面與金工',side:T.DoubleSide,
    uniforms:enamel.uniforms,defines:{...enamel.defines},vertexShader,fragmentShader});
  m.defaultAttributeValues.pathLight=[0,0,0,-1];
  m.defaultAttributeValues.cut405=[0,0,0,0];
  m.defaultAttributeValues.depth405=[0,0];
  return m;
}
