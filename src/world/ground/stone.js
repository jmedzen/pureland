// Floor, jewel sands, and the pool share the same sun, contact shadows and
// photometric scale. All distances including wavelengths of the ripples are metres.
function stone404(T,daylight){
  const optics=sunlight404+FS_HEAD+aurum411+`
  uniform sampler2D uRefl;
  uniform mat4 uReflMat;
  uniform float uReflOn;
  const vec3 up404=vec3(0.,1.,0.);
  const vec3 day404=vec3(2.42,2.136,1.759);
  float sat4(float f){return clamp(f,0.,1.);}
  float schlick4(float x){float a=1.-sat4(x);return a*a*a*a*a;}
  vec3 mirror4(vec3 w,vec3 V,vec3 n,vec2 warp,float blur,float nearField){
    vec3 dir=reflect(-V,n);
    vec4 p=uReflMat*vec4(w,1.);
    vec2 uv=p.xy/max(p.w,.001)+warp;
    float side=max(abs(uv.x-.5),abs(uv.y-.5));
    float valid=uReflOn*(1.-smoothstep(.455,.5,side))*step(.001,p.w);
    vec3 c=vault404(dir);
    if(valid<.999&&nearField>0.)c=mix(c,reflected404(w,dir,.176),nearField);
    if(valid>.0)c=mix(c,textureLod(uRefl,uv,blur).rgb,valid);
    return min(c,vec3(6.4));
  }
  vec3 irradiance4(vec3 p,vec3 n,float nearField,float sun){
    vec4 indirect=vec4(.073,.055,.036,1.);
    if(nearField>.0)indirect=mix(indirect,bounced404(p,n),nearField);
    return day404*max(0.,dot(n,uSun403))*sun*transmission404(p)+vec3(.268,.379,.495)*(.023+.977*indirect.a)
      +indirect.rgb*uGI404*1.52+vec3(.013,.009,.006);
  }
  float hash4(vec2 p){
    vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));
    p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
  }
  `;
  const yieldGlass=yieldingGlass404(T);
  const glass=optics+glassStrain404+`
    uniform vec4 uShaftGlow404,uShaftSource404;
    uniform sampler2D uUnder;uniform float uUnderOn;uniform vec2 uScr;
    uniform vec4 uFrames[${BLOCKS.length}];
    float stripe4(float pos,float width,float aa){
      return (1.-smoothstep(width*.52,width+aa,abs(pos)))*min(1.,width*2./max(.001,aa));
    }
    ${flowerTiles409.shader}
    ${shaftColour404}
    uniform vec2 uShaftFlux404;
    uniform float uShaftInspect527;
    uniform vec4 uShaftView527;
    uniform vec4 uBerylForm527,uBerylFringe527;
    uniform vec3 uBerylIris527,uBerylHalo527;
    // A caustic has a slender bright lip and a softer pool of colour on
    // the inside. Widen the lip over its footprint instead of blinking.
    float soft527(float d,float w){
      float q=d/w;
      return 1./(1.+q*q);
    }
    float flare527(vec2 xy,float width,float aa){
      vec2 p=abs(xy);
      float thin=width*.12;
      float spike=soft527(min(p.x,p.y),thin+aa*.57)*soft527(max(p.x,p.y),width);
      return spike*min(1.,thin*1.5/max(.001,aa))+soft527(length(p),width*.29);
    }
    // T0365. The light originates at the eight faces, refracts at the
    // plate, opens into flowers, then thins to a garland of stars or a
    // lunar arc. Angles are in octants. Folding keeps adjacent edges joined.
    vec3 radiance527(float r,float a,float h,float aa,vec3 stone,vec3 rim){
      if(r<=1.31||aa>.217)return vec3(0.);
      vec4 f=uBerylForm527,g=uBerylFringe527;
      float az=.78539816*a;
      float q=fract(a+.5)-.5,u=2.*abs(q),v=1.-u;
      float time=.23*uTime*uShaftFlux404.y;
      float beat=.5+.5*cos(time*1.71+.8976*h);
      float current=sin(3.*az+.89*h+.614*time);
      float fold=.5+.5*cos(6.2831853*a);
      float flow=.5+.5*cos(2.*az-.96*h-.58*time+.856*current);
      float warp=.119*current+.088*cos(az*5.-.42*time);
      float arc=r-4.285-warp;
      float edge=fold;
      vec3 dye=mix(uBerylIris527,uBerylHalo527,flow);
      vec3 counter=mix(uBerylHalo527,uBerylIris527,flow);
      vec3 colour=mix(dye,stone,.448);
      vec3 silk=mix(counter,rim,.314);
      vec3 white=vec3(1.39,1.281,1.074);
      vec3 light=vec3(0.);
      // Folded, overlapping lotus leaves. Only the two live light
      // families run during a transition. None require a texture fetch.
      if(f.x+g.x>.0001){
        float angle=abs(r*.392699*u);
        float wide=.827+.236*beat;
        float t=(r-3.573-warp)*.535;
        float shape=max(0.,1.-t*t);
        float petal=angle-wide*shape*shape;
        float inside=(1.-smoothstep(-.116,.09,petal))*shape;
        float vein=soft527(angle,.075)*shape;
        float lip=stripe4(petal,.029,aa)+.476*soft527(petal,.142);
        float inner=angle-.67*shape*shape;
        float silkLine=stripe4(inner,.014,aa)*shape;
        float behind=(r-3.77-warp)*.696;
        float back=r*.392699*v-.826*max(0.,1.-behind*behind);
        float tip=soft527(r-5.23-warp,.377);
        vec3 bloom=colour*(.473*inside+.566*vein+lip*(.421+.723*tip))
          +silk*(.681*silkLine+(.224+.697*g.x)*soft527(back,.096));
        bloom+=white*(.183*lip+.245*tip*vein+.114*silkLine);
        light+=bloom*(f.x+g.x)*smoothstep(.0,.177,shape);
        light+=g.x*(silk+white*.185)*(.403*soft527(back,.235)+.62*stripe4(back+.187,.027,aa))
          *smoothstep(2.2,3.21,r)*(1.-smoothstep(4.74,5.147,r));
      }
      if(f.y>.0001){
        // Fine star rays alternate with much shorter points.
        float root=r-2.41;
        float spike=soft527(r*u,.041+.146*abs(r-5.52))*smoothstep(.75,2.85,r);
        float ray=soft527(r*v,.073+.126*abs(r-4.21))*soft527(r-3.96,.87);
        float tip=r-3.69-1.56*fold*fold;
        float arclet=soft527(arc+.49+.54*current,.043);
        light+=f.y*(colour*(spike*(.69+.28*beat)+.212*soft527(tip,.225))+
          silk*(ray*.778+.116*soft527(root,.64)+arclet*.812)+
          white*(.417*spike+.257*stripe4(tip,.022,aa)));
      }
      if(f.z+g.y>.0001){
        // Two chains of scallops touch at pearl knots. The net crosses
        // the first chain at a different angle from the second.
        float drape=arc-.516+.864*fold;
        float twin=arc+.38+.626*(1.-fold);
        float thread=stripe4(drape,.024,aa)+.376*soft527(drape,.124);
        float twist=stripe4(drape-.142,.013,aa);
        float beads=fract(a*8.+.5)-.5;
        float d=length(vec2(drape-.069,beads*.441));
        float chain=soft527(d,.038)*min(1.,.035/aa);
        light+=(f.z+g.y)*(colour*(thread*.883+.262*twist)+white*(.823*chain+.131*thread)
          +silk*(.54*stripe4(twin,.027,aa)+.31*soft527(twin,.128)));
        float web=arc+.281-1.14*cos(az*8.);
        float crossWeb=arc+.281+1.14*cos(az*8.);
        light+=g.y*(colour*(stripe4(web,.039,aa)+.397*soft527(web,.143))
          +silk*(stripe4(crossWeb,.036,aa)+.373*soft527(crossWeb,.157)));
      }
      if(f.w+g.z>.0001){
        // Broad clear halo and the crescent cast by the offset inner rim.
        float ring=arc+.117*current;
        float tilt=.5+.5*cos(az-.49*time-h*.74);
        float lip=stripe4(ring,.041,aa)+.463*soft527(ring,.185);
        float moon=soft527(ring+.181,.504)*tilt*tilt;
        float halo=stripe4(ring-.237,.014,aa)+.519*stripe4(ring+.793,.021,aa);
        light+=(f.w+.392*g.z)*((.257+.81*tilt)*(white*.292+colour)*lip+
          silk*(.643*halo+1.142*moon)+white*.369*moon);
        float cloud=arc-.657*sin(az*3.+.61*time+.65*h)-.307*cos(az*6.-time*.844);
        float silkTop=stripe4(cloud,.027,aa)+.596*soft527(cloud,.172);
        light+=g.z*((colour+white*.131)*silkTop+silk*(.57*soft527(cloud+.28,.296)
          +.547*stripe4(cloud+.471,.033,aa)+.232*stripe4(cloud+.703,.017,aa)));
      }
      // Light separates into a slowly changing fringe at the tips. The
      // second set of pins is offset by half a sector, as on the capital.
      float tip=5.36+warp-.68*f.z-1.04*f.w-.46*g.y;
      float pin=flare527(vec2(q*r*.7854,r-tip),.147+.073*beat+.174*f.y,aa);
      float seed=flare527(vec2(.392699*v*r,r-3.528-.21*current-.514*g.y),.103+.115*f.y,aa);
      float drift=.5+.5*cos(4.*az+time*1.749+1.87*h);
      light+=(white+.69*dye)*(pin*(.432+1.17*drift)+seed*(.61+.293*beat));
      light+=dye*(.156+.117*beat)*soft527(arc-.31*edge,.741);
      return light*(1.-smoothstep(.076,.217,aa))*smoothstep(1.31,2.188,r)*(1.-smoothstep(5.519,6.278,r));
    }
    ${wellLight405.shader}
    // The plate receives eight fans of caustics from the actual crown
    // settings. Keep the lighting fixed to the lattice, including when
    // one of the columns is exchanged for a coarser model.
    vec3 shaftLight404(vec2 p,vec2 ray,vec3 V,float aa,float bevel){
      vec2 plate=p-ray*.116;
      vec2 cell=floor(plate/14.+.5),dp=plate-cell*14.;
      float r=length(dp);
      // Between four crowns the plate is beyond the reach of every fan.
      // Follow the transmitted ray to the first row of pendant stones.
      // The four returning colours meet halfway between the standards.
      // Only one footprint is shaded per pixel, including on mobile.
      bool crossing=r>6.28;
      float returnLight=0.;
      if(crossing){
        if(V.y<=.26)return vec3(0.);
        returnLight=smoothstep(6.28,7.18,r)*smoothstep(.26,.69,V.y);
        const float depth=${shaftGlow404.pendantDepth.toFixed(3)},scale=.68;
        vec2 below=plate-V.xz*(depth/V.y);
        cell=floor(below/14.)+.5;
        dp=(below-cell*14.)/scale;
        r=length(dp);
        aa*=(1.+depth/max(.3,cameraPosition.y))/scale;
        if(r>6.28||aa>.217)return vec3(0.);
      }
      float a=atan(dp.x,dp.y+.00001)*1.27323954+(crossing?.5:0.);
      float face=floor(a+.5),corner=floor(a);
      float h=mod(dot(cell,vec2(3.,5.)),7.);
      float time=.63*uTime*uShaftFlux404.y+.898*h;
      float phase=time+.78539816*face;
      float u=(a-face)*2.,s=abs(u);
      // In a ring of eight, repeat the first colour opposite itself.
      float f=mod(face,8.),k=mod(corner,8.);
      vec3 stone=shaftGem404(h+f-(f==4.?4.:step(4.5,f)));
      vec3 rim=shaftGem404(h+k+3.-(k==4.?4.:step(4.5,k)));
      vec3 opening=radiance527(r,a,h,aa,stone,rim);
      if(crossing){
        float pulse=.83+.17*cos(time);
        vec3 gleam=mix(uBerylIris527,uBerylHalo527,.38);
        vec3 core=(gleam+vec3(.91,.84,.71))*flare527(dp,.46,aa)+gleam*.181*soft527(r,.94);
        core*=pulse*(1.-smoothstep(1.,2.6,r))*(1.-smoothstep(.076,.217,aa));
        return uShaftFlux404.x*returnLight*(opening+core);
      }
      vec3 centre=shaftGem404(h);
      float wave=.5+.5*cos(phase);
      float peak=.5+.5*cos(time);
      float at=r*cos(.39269908*s);
      float along=at-2.71-.202*wave+.762*s*s-.132*sin(u*3.14159265+.44*sin(phase));
      float inner=r-1.567-.32*s*s;
      float x=r*sin(.39269908*u);
      float z=(at-2.586-.076*wave)*.784;
      float aperture=max(0.,1.-z*z);
      float width=(.317+.109*wave)*aperture;
      float fold=abs(x+.071*sin(3.18*z+phase))-width;
      vec3 spectral=vec3(stripe4(along-.048,.037,aa),stripe4(along,.039,aa),stripe4(along+.041,.036,aa));
      float waist=.557+.443*sin(phase+6.57*z-1.787*u);
      float narrow=.063+.057*waist+aa;
      float crest=aperture*(.33+.669*waist)/(1.+fold*fold/(narrow*narrow));
      float roll=.197/(1.+14.*along*along)+.14/(1.+51.*inner*inner);
      float fire=crest+.261*stripe4(inner,.037,aa);
      float envelope=1.-smoothstep(.65,.997,s);
      float feather=smoothstep(.241,1.08,r)*(1.-smoothstep(3.64,5.69,r));
      float pearl=min(stone.r,min(stone.g,stone.b));
      vec3 jewel=stone*(.37+.81*stone);
      vec3 light=feather*envelope*(.686+.517*wave)*(1.-.694*pearl)*(
        (1.251*roll+.558*fire)*jewel+.223*spectral*(.19+stone)*(.461+.539*waist));
      // The corner stones fill the spaces between the eight long petals.
      // The powdered gold at a bevel catches more of the same light.
      float loop=abs(s-.977)*r;
      float edge=1./(1.+6.8*loop*loop+2.24*(r-2.45)*(r-2.45));
      light+=feather*smoothstep(.441,.933,s)*rim*(.171*edge+.391*stripe4(loop,.043,aa)*edge);
      // Integrate a narrow column of rising light between the central
      // brilliant and the underside of the floor. The closest point on its
      // axis follows the view ray, the caustic footprint stays on the slab.
      vec2 slope=-V.xz/max(.118,V.y);
      float height=clamp(-dot(dp,slope)/(.006+dot(slope,slope)),0.,1.75);
      vec2 q=dp+slope*height;
      float distance2=dot(q,q);
      float shaft=1./(1.+7.83*distance2);
      float halo=1./(1.+1.85*r*r);
      float centreFold=1./(1.+64.*(r-.639)*(r-.639));
      vec3 lamp=centre*(.287+.889*centre);
      light+=lamp*(.617+.494*peak)*(.153*halo+.073*centreFold+.273*shaft);
      float scatter=(1.-smoothstep(.43,.96,V.y))*(.274+.726*height/1.75);
      light+=sqrt(centre)*(.78+.477*peak)*scatter/(1.+22.16*distance2);
      light=(light+opening*1.43)*uShaftFlux404.x;
      // A touch adds a travelling return from that particular cut. It
      // never gates the continuous light, even when the gesture is over.
      if(uShaftGlow404.w>=0.&&distance(cell*14.,uShaftGlow404.xy)<.05){
        vec3 origin=uShaftSource404.xyz;
        float delay=.118*length(vec3(dp-origin.xz,2.6-origin.y));
        float t=uShaftGlow404.w-uShaftGlow404.z*delay;
        float breath=smoothstep(.02,.468,t)*(1.-smoothstep(.54,2.57,t));
        float core=1./(1.+1.59*dot(dp-origin.xz,dp-origin.xz));
        vec3 emission=mix(mix(centre,mix(rim,stone,envelope),feather),shaftGem404(uShaftSource404.w),.214+.53*core);
        light+=breath*(.31+.69*uShaftGlow404.z)*(
          (opening*.96+emission*.25)*soft527(r-1.25-2.75*t,.592)+
          emission*(.096+.94*core+feather*envelope*(.872*fire+1.66*roll))+
          .427*spectral*(.319+emission)*feather*envelope);
      }
      return (1.-smoothstep(5.7,6.28,r))*(.913+.443*bevel)*light;
    }
    void main(){
      vec3 w=vWPos,V=normalize(cameraPosition-w);
      float nearField=influence404(w),d=length(cameraPosition-w);
      vec2 p=w.xz;
      vec4 contact=vec4(0.);
      if(uYield404>.5&&d<5.6){
        contact=contact404(p);
        vec2 delta=V.xz*contact.z/max(.25,V.y);
        p+=delta;w+=vec3(delta.x,contact.z,delta.y);
      }
      // The double gold cord is flush with the translucent stone. Keep both
      // edges analytic and filter the engraved strokes by projected footprint.
      bool block=false;
      for(int k=0;k<${BLOCKS.length};k++){
        vec2 c=abs(p-uFrames[k].xy);if(max(c.x,c.y)<48.)block=true;
      }
      vec2 origin=round(p/48.);
      vec2 gap=abs(p-origin*48.);
      vec2 width=mix(vec2(block?-7.:1.4),vec2(3.2),mod(origin,2.));
      vec2 edge=width-gap;
      // The approach has one continuous gold crossing. Beyond it only
      // the east and west aisles remain, never the old 48 m lattice.
      const float foreZ=${avenues404.front.toFixed(1)};
      if(p.y<foreZ+24.){
        edge.y=${avenues404.half.toFixed(2)}-abs(p.y-foreZ);
        if(p.y<foreZ)edge.x=${avenues404.branch.toFixed(2)}-abs(abs(p.x)-${avenues404.axis.toFixed(1)});
      }
      float along=edge.x>edge.y?p.y:p.x;
      float roadD=max(edge.x,edge.y);
      vec2 yard=abs(p-vec2(${courtSite404.x.toFixed(1)},${courtSite404.z.toFixed(1)}));
      float border=max(yard.x-26.6,yard.y-27.87);
      if(border<.0){
        roadD=min(roadD,border);
        if(border>-.83){
          roadD=.342-abs(border+.399);
          along=yard.x>yard.y?p.y:p.x;
        }
      }
      // Keep the transparent glass, but interrupt the road grid at the
      // threshold, where its double gold fillet follows the portico instead.
      float salon=0.,band404=30.;
      vec2 loc=roomQ404.xz;
      if(roomKind404>=0){
        if(roomKind404==0){
          band404=length(loc)-13.364;
          vec2 portico=abs(loc-vec2(0.,12.271))-vec2(9.647,6.193);
          band404=min(band404,max(portico.x,portico.y));
        }else if(roomKind404==1){
          vec2 bay=abs(loc)-vec2(14.537,9.789);
          band404=max(bay.x,bay.y);
        }else band404=length(loc)-13.228;
        roadD=min(roadD,band404-.46);
        salon=1.-smoothstep(-.08,.36,band404);
      }
      float aa=clamp(length(fwidth(p))*.43,.00075,.3);
      float rd=smoothstep(-aa,aa,roadD),inset=stripe4(roadD-.276,.192,aa);
      float braid=min(abs(roadD-.107),abs(roadD-.446));
      vec2 m=vec2(roadD-.276,mod(along+.54,1.08)-.54);
      float phi=atan(m.y,m.x+.00001);
      float flower=length(m)-.105-.04*cos(phi*8.);
      float tracery=stripe4(flower,.0075,aa)+stripe4(abs(m.x)-.106*sin(m.y*5.82),.008,aa)*step(.13,abs(m.y));
      float cord=max(stripe4(braid,.018,aa),tracery*inset);
      // The clear field is one continuous skin. The gold cords and the lotus
      // of each square (r409 tiles) are set in it, without seams or grain.
      // During flight keep the supports visible through the plate directly
      // beneath the viewer. Fade at the outer edge of the moving array.
      float planar=length(cameraPosition.xz-p);
      float closeRange=1.-smoothstep(32.,88.,min(d,planar+8.));
      closeRange*=1.-smoothstep(109.,218.,cameraPosition.y);
      Tile409 tile=tile409(p,closeRange,-V.xz/max(.22,V.y));
      // Looking down through the plate brings the grove into focus. Let
      // the nearest fillets stay visible at the edge of the view. Exclude
      // roads and chambers, and return to the full inlay on looking up.
      float inspect=uShaftInspect527*uUnderOn*smoothstep(.06,.352,V.y)*(1.-salon);
      float gaze=smoothstep(.476,.963,viewMatrix[1][2])*smoothstep(.308,.827,V.y);
      gaze*=uUnderOn*closeRange*(1.-salon)*(1.-rd)*(1.-smoothstep(11.,39.,cameraPosition.y));
      float surface=max(inspect,.921*gaze);
      float mount=0.;
      float cut=tile.cut;
      float facet=(1.-smoothstep(.008,.157,cut))*(1.-smoothstep(.1,.5,aa));
      facet*=1.-.96*surface;
      // A salon keeps its own floor drawing.
      float frame=max(tile.gold,.62*tile.fine)*(1.-salon);
      float nv=sat4(V.y);
      vec2 axis=tile.axis;
      vec2 slope=axis*(.009+.072*facet)*closeRange+contact.xy;
      vec3 N=normalize(vec3(slope.x,1.,slope.y));
      vec3 refl=mirror4(w,V,N,slope*.197,.12+.35*nv,nearField);
      float f=schlick4(nv),sun=1.-shade403(w,up404);
      vec3 hue=vec3(.5)+.5*cos(vec3(.0,2.0944,4.18879)+p.x*.074+p.y*.048);
      vec3 jewel=mix(tile.jewel,uBerylTint519,.062+.039*nearField);
      jewel*=.82+.29*hue;
      // Let the deeper cast of the beryl take over as the eye focuses
      // below the surface. The inlaid lotus remains intact while walking.
      jewel=mix(jewel,uBerylBase519*(.487+.152*hue),surface*.907);
      if(salon>0.){
        vec3 pure=roomKind404==1?vec3(.012,.588,.554):roomKind404==0?vec3(.021,.35,.849):vec3(.026,.592,.688);
        pure=mix(pure,uBerylBase519*.76+uBerylPale519*.28,uBerylShift519*.82);
        vec3 tone=mix(pure,mix(vec3(.051,.653,.91),uBerylPale519,uBerylShift519*.85),.21+.168*cos(p.x*.21+p.y*.13));
        jewel=mix(jewel,tone,salon*.769);
        cord=max(cord,max(stripe4(abs(band404+.124)-.143,.03,aa),stripe4(band404+.549,.013,aa)));
      }
      vec3 diffuse=irradiance4(w,N,nearField,sun);
      // Low iron beryl. A short spectral fan at each bevel reveals the
      // octagonal standards rendered from the live camera below this plane.
      // User setting is relative to the clear plate. Surface reflection,
      // inlaid gold and the seven intrinsic colours stay unchanged.
      float see=closeRange*uUnderOn*smoothstep(.026,.428,nv);
      vec3 golden=vec3(1.11,.488,.054);
      vec3 inner=jewel*(.291+.366*diffuse);
      if(see>.001){
        vec2 suv=gl_FragCoord.xy*uScr;
        vec3 refracted=refract(-V,N,.646);
        vec2 bend=(contact.xy*.144+axis*.017+normalize(axis+.00001)*.004*facet+refracted.xz*.009)*vec2(uScr.y/uScr.x,1.);
        float dispersion=.034+.162*facet;
        // At a screen edge there is no refracted sample from outside
        // the frame. Ease the bend to zero before any channel can clamp.
        vec2 margin=min(suv,1.-suv);
        bend*=smoothstep(vec2(.0),vec2(.053),max(margin,vec2(.0)));
        vec4 through=texture2D(uUnder,suv+bend);
        mount=see*(1.-salon)*sat4(1.-through.a);
        mount*=1.-.752*smoothstep(14.,62.,cameraPosition.y);
        vec3 bg=vec3(texture2D(uUnder,suv+bend*(1.+dispersion)).r,
                     through.g,
                     texture2D(uUnder,suv+bend*(1.-dispersion)).b);
        vec3 absorb=exp(-(.376+.364*(1.-nv))*(1.-mix(min(vec3(1.),jewel),vec3(.86,.80,.70),.34)));
        // Clear beryl absorbs at depth. The colour reflected *within*
        // the plate depends on what the stone catches from the shafts,
        // so deep gold recesses retain their contrast behind blue glass.
        vec3 rays=min(bg,vec3(5.));
        inner*=mix(vec3(1.),.064+.179*sqrt(min(rays,vec3(1.))),.928*see);
        rays*=mix(vec3(1.),.243+.764*pow(min(rays,vec3(1.36)),vec3(.49)),see*(1.-.61*mount));
        inner=mix(inner,rays*absorb*(.791+.37*sun)+jewel*(.018+.30*tile.glow*(1.-surface)),see*.974*.70);
        inner=mix(inner,rays*(.791+.184*sun)*mix(absorb,vec3(1.),.8),mount*(.867+.12*surface));
        if(d<38.&&salon<.999){
          float spread=see*(1.-smoothstep(16.,38.,d))*(1.-salon);
          // Keep the light visible while looking down. Only the close
          // inspection lens needs a clear view of the side settings.
          spread*=1.-.935*uShaftView527.z*inspect;
          vec3 fire=shaftLight404(p,refracted.xz,V,aa,facet);
          // Shield already brilliant reflections. This bounds the returned
          // energy locally, without changing exposure or plate transmission.
          inner+=fire*spread*(1.-.936*mount)*(.792+.253*jewel)/(1.+.361*dot(inner,vec3(.24,.59,.17)));
        }
      }
      // R421. Beryl holds light of its own. Where no pillar or jewel shines
      // through, the plate is a clear sky blue instead of deep water; what is
      // already bright keeps its strength, so the pillars stand out as before.
      float dim421=1.-smoothstep(.0,.36,dot(inner,vec3(.24,.62,.14)));
      float onBeryl519=mix(smoothstep(.1,.7,jewel.b-jewel.r),1.-smoothstep(.14,.62,distance(tile.jewel,uBerylBase519)),uBerylShift519);
      vec3 clear421=mix(jewel,uBerylGlow519,.7*onBeryl519);
      inner+=clear421*dim421*(1.-.956*mount)*mix(.46+.18*sun,.181+.105*sun,see*(1.-salon))*(1.-.668*surface)*(1.-.5*salon);
      inner+=jewel*((.028+.039*sun)*(1.-.733*see)+.185*facet);
      float glint=pow(sat4(dot(normalize(V+uSun403),N)),969.)*sun;
      vec3 gold=golden*(.126+.42*diffuse+.858*refl)+vec3(1.5,.82,.22)*glint;
      float phase=(.079-.049*see+.682*f)*(1.-.69*surface);
      vec3 col=mix(inner,refl*(.653+.39*jewel),phase);
      col+=jewel*facet*.08+vec3(1.,.818,.49)*glint*.47;
      // The central way carries a suspended gold foil under the clear face.
      // R411. Solid polished gold, chased with rosettes 3.2 m apart. A little
      // of the light of the pillars still comes through beneath the visitor.
      vec3 path=mix(gold,inner*(.526+.626*golden),.585*see);
      if(rd>.001)path=mix(goldFloor411(w,p/3.2,N,V,refl,sun,length(fwidth(p)),d),path,.2*see);
      if(p.x>225.&&p.x<271.&&p.y< -94.){
        // Suspended gold with an iris-coloured back. Its optical depth
        // changes with the bevel rather than hiding the glass below.
        float fade=1.-smoothstep(-102.,-94.,p.y);
        vec3 amberFilm=mix(path,refl*vec3(.961,.667,.187),.278+.377*f);
        float edge=stripe4(roadD-.673,.019,aa);
        float braid=.042*sin(along*5.816);
        amberFilm=mix(amberFilm,gold*1.44,max(edge,stripe4(roadD-.81-braid,.008,aa)));
        path=mix(path,amberFilm,fade);
      }
      path=mix(path,vec3(.016,.41,.39)*(.58+.71*diffuse)+.14*refl,inset);
      col=mix(col,path,rd);
      col=mix(col,mix(gilt409(tile.relief,V,diffuse,tile.laid),gold+vec3(.417,.208,.062),max(rd,sat4(cord))),sat4(max(cord,frame*(1.-rd)))*(1.-.983*surface));
      if(tile.pearl>.001)col=mix(col,nacre409(tile.ball,V,diffuse,tile.laid),tile.pearl*(1.-rd)*(1.-salon)*(1.-.983*surface));
      if(salon>0.){
        float well=roomKind404==1?2.54:roomKind404==0?3.28:0.;
        float a=atan(loc.y,loc.x+.00002);
        float v=length(loc)-well;
        float scallop=abs(fract(a*.15915494*(roomKind404==0?20.:12.)+.5)-.5);
        float rose=abs(sin((v-.511)*.487))*.418;
        float ray=stripe4(scallop-rose,.008,aa*.42)*(1.-smoothstep(5.991,6.887,v));
        float braid404=stripe4(abs(band404+.408)-.027*sin(47.*a),.018,aa);
        float sunpass=.42+.4*sun+.18*dot(diffuse,vec3(.23,.55,.22));
        col=mix(col,col*(.564+.468*sunpass)+.077*refl,salon);
        col=mix(col,gold+.139*refl,salon*max(braid404,.641*ray));
      }
      // Light reaching the bevels through a column is cooler than direct
      // sun. Keep the sharp specular image of the sky even in a penumbra.
      float zone=1.-smoothstep(24.,112.,d);
      float skyLight=clamp(dot(diffuse,vec3(.206,.637,.157)),.06,1.);
      float visibility=clamp(.11+.467*sun+.42*skyLight,.223,1.);
      vec3 pen519=mix(vec3(.174,.533,.898),clamp(uBerylPale519*.74+vec3(.09,.12,.16),0.,1.),uBerylShift519);
      vec3 reflected=mix(pen519,mix(vec3(.343,.582,.924),clamp(pen519*.78+vec3(.22,.25,.30),0.,1.),uBerylShift519),salon);
      vec3 occluded=col*mix(reflected,vec3(1.),visibility);
      occluded+=vec3(.17,.241,.31)*refl*(1.-visibility)*(.16+.84*f);
      col=mix(col,occluded,zone*.901*(1.-.671*surface));
      col+=col*(sun*zone*.127);
      if(contact.w>.0){
        vec3 edge=vec3(1.36,.798,.322)+.56*jewel.gbr;
        float focus=sat4(-dot(contact.xy,vec2(.517,.858))*4.1+.48);
        col+=edge*contact.w*(.134+.512*focus)+jewel*(-contact.z)*2.31;
      }
      if(uWellCount405>0&&d<43.)col+=glassWell405(p,V,flower,aa,braid,inset);
      col+=poolLight404(w,N,jewel);
      float horizon=smoothstep(318.,794.,d);
      col=mix(col,vault404(normalize(vec3(-V.x,.007,-V.z))),horizon);
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const waves=`
    vec2 slope4(vec2 p,float t){
      vec2 a=vec2(.951,.309),b=vec2(-.728,.686),c=vec2(.405,.914),d=vec2(-.216,.976);
      return a*(.019*cos(dot(p,a)*3.19+t*1.39))
            +b*(.009*cos(dot(p,b)*4.327+t*1.795+.94))
            +c*(.011*cos(dot(p,c)*6.584-t*1.767+1.127))
            +d*(.0053*cos(dot(p,d)*11.15+t*2.925+.18));
    }
    // Relative area of the refracted bundle at the shallow bottom. Caustics
    // travel in phase with the four surface waves rather than sliding over them.
    float caustic4(vec2 p,float t){
      vec2 q=p+vec2(.417,.266);
      vec2 a=slope4(q*1.83,t);
      vec2 dx=(slope4(q*1.83+vec2(.02,0.),t)-a)*50.;
      vec2 dy=(slope4(q*1.83+vec2(0.,.02),t)-a)*50.;
      vec2 f=vec2(1.,0.)-2.74*dx,g=vec2(0.,1.)-2.74*dy;
      return clamp(.874/abs(f.x*g.y-f.y*g.x+.01),.46,3.75);
    }
  `;
  const waterFS=optics+waves+`
    uniform vec3 uRipple402[4];
    uniform vec4 uWet404;
    uniform vec4 uBloomPool407,uBloomLight407;
    uniform float uStillWater404;
    void main(){
      vec3 w=vWPos,V=normalize(cameraPosition-w);
      float d=length(cameraPosition-w),nearField=influence404(w);
      vec2 p=w.xz;
      float t=uTime*uStillWater404;
      float localSwell=mix(1.,.615,nearField);
      vec2 slope=slope4(p,t)*localSwell;
      vec2 fine=texture2D(uMineral404,p*.867+vec2(t*.023,t*.014)).gb-.5;
      slope+=fine*.016*(1.-smoothstep(3.,12.,d));
      float wave=0.;
      for(int i=0;i<4;i++){
        vec3 drop=uRipple402[i];
        vec2 v=p-drop.xy;
        float age=uTime-drop.z,r=length(v)+.001;
        float x=r-1.581*age;
        float l=exp(-x*x*8.4-1.08*max(age,0.))*smoothstep(0.,.1,age)*(1.-smoothstep(2.21,3.25,age));
        slope+=v/r*(.135*cos(22.*x)*l);
        wave+=l*(.5+.5*sin(22.*x));
      }
      // The leading crest follows the closest point on a gold arm. The
      // existing contact ripples above continue to expand from the tap.
      float wake=0.;
      if(uWet404.w>.001){
        vec2 ray=p-uWet404.xy;
        float r=length(ray)+.001;
        float x=r-.781;
        float envelope=uWet404.w*exp(-2.476*x*x);
        float phi=18.671*r-8.211*uWet404.z;
        slope+=ray/r*(.126*envelope*cos(phi));
        wake=envelope*(.5+.5*sin(phi));
      }
      slope*=1.-.83*smoothstep(17.,84.,d);
      vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
      float nv=abs(dot(V,N));
      float sun=1.-shade403(w,up404);
      vec3 under=refract(-V,N,.75019);
      float path=mix(1.37,.9,nearField)/max(.413,-under.y);
      float fresnel=.037+.963*schlick4(nv);
      vec2 shift=vec2(dot(vec3(slope.x,0.,slope.y),viewMatrix[0].xyz),slope.y);
      vec3 rf=mirror4(w,V,N,shift*vec2(.15,.302),.255+min(.89,length(slope)*8.8)+smoothstep(26.,66.,d),nearField);
      // Absorption is wavelength dependent. Premultiplied reflection transmits
      // the real submerged stair treads, pad stems and nine different sands.
      vec3 absorption=exp(-vec3(1.712,.541,.394)*path);
      float volume=1.-exp(-mix(.529,.961,nearField)*path);
      vec3 waterLight=irradiance4(w,up404,nearField,sun);
      // R411. Clear jewel water: lapis towards the far bank, aquamarine
      // where the eye looks down. Chroma stays high, so sand never greys it.
      vec3 lagoon=mix(vec3(.004,.262,.86),vec3(.0,.63,.8),smoothstep(.1,.86,nv));
      float focus=caustic4(p+under.xz*path,t);
      vec3 energy=lagoon*(waterLight*.58+vec3(.059,.102,.177))+absorption*.023;
      float web411=smoothstep(1.05,2.6,focus)*(1.-smoothstep(12.,44.,d));
      energy+=vec3(.0,.09,.12)*(min(focus,1.5)-.91)*sun+vec3(.62,1.02,.86)*web411*(.4+.6*sun)*(.3+.7*nv);
      float foam=.185*wave;
      float h=sat4(dot(normalize(V+uSun403),N));
      // No disc of a sun lies on the water: its light breaks into points.
      float px411=length(fwidth(p));
      float path424=pow(h,34.)*sun,fleck424=0.;
      if(path424>.002)fleck424=path424*step(.35,texture2D(uMineral404,p*.31+t*.01).b)*
        (glitter411(w,up404,V,px411*.42)+.5*glitter411(w+3.7,up404,V,px411*.8)*smoothstep(.02,.004,px411));
      vec3 sparkle=day404*(2.3*fleck424+sun*.012*pow(h,112.));
      vec3 c=energy*volume*(1.-fresnel)+rf*fresnel+sparkle+vec3(.63,1.21,1.26)*foam;
      c+=vec3(.124,.657,1.079)*wake+vec3(.911,.384,.061)*wake*wave;
      c+=poolLight404(w,N,vec3(.529,.849,.865))*.61;
      // Flower-coloured caustics around the actual pad. The reflected
      // sculpture itself comes from the ordinary oblique pond camera.
      vec2 offset407=(p-uBloomPool407.xy)*uBloomPool407.z;
      if(uBloomPool407.w>.001&&dot(offset407,offset407)<16.){
        float age407=uBloomLight407.w;
        float back407=smoothstep(5.41,7.94,age407);
        vec2 v407=offset407+1.43*slope;
        float radius407=length(v407);
        float arc407=atan(v407.x,v407.y+.00001);
        float caustic407=.5+.5*cos(18.*arc407+.7*sin(3.51*radius407-.532*age407));
        float spokes407=pow(caustic407,4.)*.51+.31;
        float crest407=radius407-.94-1.74*max(0.,age407-5.39);
        float crestLight407=exp(-18.*crest407*crest407);
        float edge407=1.-smoothstep(1.17,3.09,radius407);
        float intensity407=(.185+.28*back407)*edge407*spokes407+.41*back407*crestLight407;
        vec3 glow407=mix(uBloomLight407.rgb,vec3(1.39,.754,.181),.43*back407);
        c+=glow407*intensity407*(.59+.62*focus)*uBloomPool407.w*(1.-smoothstep(3.,4.,radius407));
      }
      float a=sat4(fresnel+volume*(1.-fresnel)+foam+sparkle.y*.735);
      gl_FragColor=vec4(c/max(a,.001),a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const sand=optics+waves+diamondSand404()+`
    uniform vec3 uSand402;
    uniform float uStillWater404;
    void main(){
      vec3 w=vWPos;
      vec2 p=w.xz;
      float t=uTime*uStillWater404;
      vec4 sand=texture2D(uMineral404,p*2.335);
      vec4 bed=texture2D(uMineral404,p*.27);
      float c=caustic4(p,t);
      float falloff=1.-smoothstep(13.,43.,distance(w,cameraPosition));
      float sun=1.-shade403(w,up404);
      vec3 k=irradiance4(w,up404,influence404(w),sun);
      float grain=1.+(sand.a-.5)*.548+(bed.b-.5)*.33;
      vec3 base=uSand402*vec3(.866,.791,.778);
      vec3 col=base*grain*(k*(.123+.579*mix(.709,c,falloff)*sun)+.143);
      // Two crossing nets of light, thin and bright, lie on the gold sand.
      float c2=caustic4(p*1.83+vec2(3.1,1.7),t*1.21);
      float net=smoothstep(1.2,3.2,c)+.62*smoothstep(1.35,3.3,c2);
      col*=.86+.14*falloff;
      col+=uSand402*vec3(1.,.9,.72)*net*falloff*(.22+.5*sun);
      // All of the bed is seen through the water. Red is absorbed first.
      col*=vec3(.47,.95,1.1);
      col+=vec3(.0,.052,.072)+pow(sand.a,23.)*c*sun*falloff*.2;
      vec3 gem=sandFacet404(p,normalize(cameraPosition-w),uSun403,t);
      col+=gem*(.12+.7*sun*min(c,1.8))*(1.-smoothstep(4.,15.,distance(w,cameraPosition)));
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const constant={value:reduceMotion?0:1};
  function apply(material,shader,u={}){
    material.fragmentShader=shader;
    Object.assign(material.uniforms,daylight.uniforms,u,{uStillWater404:constant});
    if(LOW)material.defines.COMPACT403=1;
  }
  apply(MIRROR.ground.material,glass,{...MIRROR.land.uniforms,...yieldGlass.uniforms,...shaftGlow404.uniforms,...berylCycle519.uniforms,...wellLight405.uniforms});
  apply(water.material,waterFS,{...MIRROR.pond.uniforms,
    uBloomPool407:{value:new T.Vector4(0,0,0,0)},uBloomLight407:{value:new T.Vector4()}});
  water.material.forceSinglePass=true;
  for(const mesh of scene.children)if(mesh.material?.uniforms?.uSand402)apply(mesh.material,sand);
  return {sand,yieldGlass};
}
