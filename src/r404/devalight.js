// Soft illumination inside the gem canopy. Vertices carry local radiance and
// visibility baked from the same two-sided hall and both seated figures.
function devaLight404(T,day,pilgrim=false){
  // Plane equations for a real convex cut, in the same coordinate system
  // as the setting. Concave decorative petals are excluded from the solid.
  const walls=maniProfile404.slice(1).map(([r,y],i)=>{
    const [r0,y0]=maniProfile404[i],f=Math.cos(Math.PI/maniFacets404);
    const slope=f*(r-r0)/(y-y0);
    return `{
      vec3 n=vec3(side.x,${(-slope).toFixed(8)},side.y);
      float denom=dot(d,n);
      if(denom>.0001){
        float t=(${(r*f-slope*y).toFixed(7)}-dot(p,n))/denom;
        if(t<collision.w&&t>.0001)collision=vec4(n,t);
      }
    }`;
  }).join('\n');
  const empty=()=>Array.from({length:8},()=>new T.Vector4(0,0,0,-100));
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,defines:{...(pilgrim?{PILGRIM404:1}:{}),...(LOW?{COMPACT403:1}:{})},uniforms:{...day.uniforms,uTime:shared.uTime,uStill404:{value:reduceMotion?1:0},
      uSupport404:{value:empty()},uPeal404:{value:empty()},
      uRegard404:{value:[new T.Vector4(),new T.Vector4(),new T.Vector4()]},
      uVow404:{value:[new T.Vector3(),new T.Vector3(),new T.Vector3()]}},
    vertexShader:`
      uniform float uTime,uStill404;
      uniform vec4 uPulse404,uArrival404;
      uniform vec4 uSupport404[8],uPeal404[8];
      #ifdef PILGRIM404
        uniform vec3 uAmitabha404,uVow404[3];
        uniform vec4 uRegard404[3];
      #endif
      #ifdef PADMA404
        attribute vec4 footA405,footB405,gait405;
      #endif
      attribute float pendant404;
      varying float vPeal;
      attribute float organ404;
      attribute vec3 jewel;
      attribute float finish;
      attribute vec4 courtLight;
      varying vec3 vPigment,vWorld,vNormalW,vPos,vRight,vFacing;
      varying float vKind,vPart;
      varying vec2 vTex;
      varying vec4 vLight;
      void main(){
        mat4 w=modelMatrix*instanceMatrix;
        vec3 at=position,norm=normal;
        vPart=organ404;
        vPeal=0.;
        #ifndef MAITREYA404
        #ifndef PILGRIM404
        if(pendant404>.5){
          int index=int(pendant404-.5);
          vec4 activeBell=uPeal404[index],hinge=uSupport404[index];
          float time=uTime-activeBell.w;
          if(time>=0.&&time<7.&&distance(activeBell.xyz,w[3].xyz)<.007){
            // Hold the attachment point still. The angle decays at the
            // natural frequency of a pendulum of this length in metres.
            float omega=sqrt(9.81/(hinge.w*length(w[1].xyz)));
            float theta=.237*sin(omega*time)*exp(-.804*time)*(1.-uStill404);
            vec3 axis=normalize(vec3(hinge.z,0.,-hinge.x)),Y=vec3(0.,1.,0.);
            vec3 q=at-hinge.xyz;
            float u=cos(theta)-1.,v=sin(theta);
            at+=(axis*u+Y*v)*dot(q,axis)+(Y*u-axis*v)*q.y;
            norm+=(axis*u+Y*v)*dot(norm,axis)+(Y*u-axis*v)*norm.y;
            vPeal=exp(-2.38*time)*(1.-exp(-34.*time));
          }
        }
        #else
        // Propagate a wave down the free end of the silk, with zero slope
        // at the shoulder. The matching inverse-transpose keeps the gilt
        // border and embroidery lit from the same direction as the folds.
        float seed=instanceColor.g;
        if(organ404==11.&&at.z<-.102&&uStill404<.5){
          float x=-at.z-.102;
          float a=1.47*uTime-4.37*x+seed+sign(at.x)*.431;
          float b=2.17*uTime-6.574*x+seed*1.425;
          vec2 d=vec2(.063*cos(a),.073*sin(b));
          vec2 g=vec2(.063*4.37*sin(a),-.073*6.574*cos(b));
          float q=x*x/(.79+x*x);
          at.xy+=q*d;
          norm.z+=dot(norm.xy,q*g+d*(1.58*x)/pow(.79+x*x,2.));
        }
        #endif
        // Lift the ribs within the supported arms. The knees, lotus, cup
        // and aureole stay anchored. Shared weights across the neck, the
        // hair ornaments and the facial planes preserve the eyelid seams.
        if(organ404<15.&&uStill404<.5){
          #ifdef PILGRIM404
            float phase=uTime*.981+seed;
          #else
            float phase=uTime*1.266+dot(w[3].xz,vec2(.527,2.316));
          #endif
          float breath=sin(phase+.127*sin(.478*phase));
          float focus=0.;
          #ifndef PILGRIM404
          if(uArrival404.y==7.&&uArrival404.z>.0){
            vec3 ori=(w*vec4(0.,.408,.266,1.)).xyz;
            if(distance(ori,uPulse404.xyz)<.062*uPulse404.w){
              float age=uTime-uArrival404.x;
              focus=smoothstep(.068,1.143,age)*(1.-smoothstep(1.61,3.43,age));
            }
          }
          #endif
          #ifdef PILGRIM404
            float angle=0.;
          #else
            float angle=(.005*breath+.048*focus)*smoothstep(.551,.642,at.y);
          #endif
          mat2 tilt=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
          at.yz=tilt*(at.yz-vec2(.61,.002))+vec2(.61,.002);
          norm.yz=tilt*norm.yz;
          float chest=smoothstep(.341,.561,at.y)*(1.-smoothstep(.164,.232,at.z));
          at.yz+=vec2(.00149,.00114)*chest*breath;
          if(organ404==11.){
            float freeEdge=1.-smoothstep(.015,.214,at.y);
            at.xz+=freeEdge*vec2(.004,.008)*sin(phase+at.x*7.+at.y*9.);
          }
        }
        #ifdef PILGRIM404
          // Express each target in the frame of the head, after a bow.
          // During an offering the eyes precede the head towards the palms,
          // accompany the rising blossom and return to the central urna.
          float angleTo=instanceColor.b;
          float lean=clamp(angleTo*.163,-.225,.244);
          float turn=clamp(angleTo*.661,-.676,.883);
          float weight=organ404<15.?smoothstep(.285,.49,position.y):0.;
          if(organ404==16.)weight=1.;
          // One elbow pivot for both palms, the bracelets and the flower.
          // The cuffs share the final forearm weight. A released flower is
          // subsequently drawn on its own, with the same model and light.
          float vow=floor(instanceColor.r*.25);
          float lower=0.;
          if(vow>.5){
            vec3 motion=uVow404[int(vow)-1];
            lower=max(motion.x*.81,uRegard404[int(vow)-1].w);
            lean+=.109*motion.x;
            turn+=.293*motion.x;
            if(organ404==13.&&motion.z>.5){
              gl_Position=vec4(2.,2.,2.,1.);
              return;
            }
            if(organ404==10.||organ404==12.||organ404==13.){
              float reach=organ404==10.?smoothstep(.048,.198,position.z):1.;
              float lift=-.361*motion.y*reach;
              mat2 elbow=mat2(cos(lift),sin(lift),-sin(lift),cos(lift));
              at.yz=elbow*(at.yz-vec2(.345,.057))+vec2(.345,.057);
              norm.yz=elbow*norm.yz;
              weight=mix(weight,smoothstep(.285,.49,.413),reach);
            }
          }
          float head=organ404<=5.||organ404==16.?1.:
                     organ404==6.?smoothstep(.611,.684,position.y):0.;
          if(organ404==4.)head=smoothstep(.574,.714,position.y);
          vec2 neck=vec2(.739,-.009),waist=vec2(.341,.001);
          mat2 neckM=mat2(cos(turn*head),sin(turn*head),-sin(turn*head),cos(turn*head));
          mat2 spine=mat2(cos(lean*weight),sin(lean*weight),-sin(lean*weight),cos(lean*weight));
          // The upper and lower lids follow the same field. Deform the
          // cornea margin as well so there is never a sliver of skin or
          // background between the waterline and the eyeball.
          if(lower>0.&&organ404<=2.&&position.z>.052){
            vec2 q=(vec2(abs(position.x),position.y)-vec2(.0406,.7823))/vec2(.026,.014);
            float soft=(1.-smoothstep(.55,1.19,abs(q.x)))*(1.-smoothstep(.34,1.12,abs(q.y)));
            at.y-=lower*soft*(.00021+.00132*smoothstep(-.29,.36,q.y));
          }
          at.yz=spine*(neckM*(at.yz-neck)+neck-waist)+waist;
          norm.yz=spine*neckM*norm.yz;
          if(seed<0.){at=position-vec3(0.,.413,.266);norm=normal;}
        #endif
        #endif
        #ifdef PADMA404
          bool foot=organ404==24.||organ404==25.;
          float right=organ404==24.?0.:1.;
          if(foot){
            vec4 q=mix(footA405,footB405,right);
            float angle=mix(gait405.x,gait405.y,right);
            float pivot=(2.*right-1.)*(68.5/1246.);
            mat2 heading=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
            mat2 roll=mat2(cos(q.w),sin(q.w),-sin(q.w),cos(q.w));
            at.x-=pivot;at.y-=.021;
            at.yz=roll*at.yz;norm.yz=roll*norm.yz;
            at.xz=heading*at.xz;norm.xz=heading*norm.xz;
            at+=vec3(pivot,.021,0.)+q.xyz;
          }else{
            // Each pleat follows the nearer knee and ankle. The apron
            // between them bows over the advancing leg. Shear the normals
            // with the local gradient to keep grazing highlights attached.
            float down=1.-smoothstep(.028,.489,at.y);
            float u=clamp(.5+at.x/.136,0.,1.);
            float blend=u*u*(3.-2.*u);
            vec3 motion=mix(footA405.xyz,footB405.xyz,blend);
            float train=organ404==11.?.48:1.;
            float apron=(1.-smoothstep(.0,.093,abs(at.x)))*smoothstep(.0,.061,at.z);
            motion.z+=.29*apron*abs(footB405.z-footA405.z);
            float w=down*train;
            at.z+=motion.z*w;
            at.x+=motion.x*w+.91*gait405.z*(1.-down);
            at.y+=w*motion.y+gait405.w*(1.-down);
            float dx=6.*u*(1.-u)/.136*(footB405.z-footA405.z);
            float t=clamp((position.y-.028)/.461,0.,1.);
            float dy=-6.*t*(1.-t)/.461*motion.z;
            norm.xy-=norm.z*vec2(w*dx,train*dy);
            // Only the loose tail of the silk responds to the wind. Use
            // position for this envelope so trim and fabric cannot separate.
            if(organ404==11.){
              float wind=smoothstep(.124,.38,abs(at.x)*1.53+.19)*smoothstep(.52,.75,1.-position.y);
              at.z+=.011*wind*(1.-uStill404)*sin(16.*position.y+uTime*1.46+sign(at.x));
              at.x+=.006*wind*(1.-uStill404)*sin(13.*position.y-uTime*1.65);
            }
          }
        #endif
        vec4 p=w*vec4(at,1.);
        vNormalW=normalize(mat3(w)*norm);
        vWorld=p.xyz;vPos=position;
        vRight=normalize(w[0].xyz);vFacing=normalize(w[2].xyz);
        vPigment=jewel;vKind=finish;vTex=uv;vLight=courtLight;
        #ifdef MAITREYA404
          // Each sitter has distinct facial proportions and eye spacing.
          // Keep the iris under both lids even at portrait distances.
          if(finish==23.){
            #if defined(BLUE_PADMA404)
              vTex=(position.xy*vec2(1246.,1229.)-vec2(sign(position.x)*25.34,1418.-367.88))/vec2(6.34,6.64);
            #elif defined(PADMA404)
              vTex=(position.xy*1246.-vec2(sign(position.x)*25.31,1418.-367.64))/vec2(6.42,6.71);
            #elif defined(GUANYIN404)
              vTex=(position.xy*960.-vec2(sign(position.x)*33.81,1190.-479.87))/vec2(8.27,8.69);
            #else
              vTex=(position.xy*1020.-vec2(sign(position.x)*38.12,1246.-460.86))/vec2(9.03,9.55);
            #endif
            vPigment.xy=uv;
          }
        #elif defined(PILGRIM404)
          if(finish==23.){
            float scale2=dot(w[0].xyz,w[0].xyz);
            vec3 objectGoal=(uAmitabha404-w[3].xyz)*mat3(w)/scale2;
            objectGoal.yz=((objectGoal.yz-waist)*spine+waist-neck)*neckM+neck;
            vec3 centre=vec3(sign(position.x)*.03945,.78228,.0964);
            vec3 gaze=normalize(objectGoal-centre);
            if(vow>.5){
              vec4 care=uRegard404[int(vow)-1];
              vec3 bud=(care.xyz-w[3].xyz)*mat3(w)/scale2;
              bud.yz=((bud.yz-waist)*spine+waist-neck)*neckM+neck;
              gaze=normalize(mix(gaze,normalize(bud-centre),care.w));
            }
            // Centre of rotation behind a narrow palpebral fissure. Limit
            // the visible excursion with a continuous response as the head
            // takes over a large turn. The pupil stays inside both lids.
            float down=gaze.y*inversesqrt(.035+gaze.y*gaze.y);
            vec2 delta=vec2(.0198*clamp(gaze.x,-.113,.113),.00204*down-.00028);
            vTex=(position.xy-centre.xy-delta)/vec2(.01148,.01184);
            vPigment.xy=uv;
          }
          // A palette index is stable across all four geometric levels.
          float tone=instanceColor.r-vow*4.;
          bool cool=jewel.g>jewel.r*1.22;
          if(finish==16.||finish==17.||finish==19.){
            if(tone>.5){
              vec3 teal=tone<1.5?vec3(1.43,.458,.213):tone<2.5?vec3(.534,.298,1.32):vec3(.418,1.15,.991);
              float l=max(jewel.r,max(jewel.g,jewel.b));
              if(cool)vPigment=l*teal*(.537+.689*jewel);
              else if(jewel.r>jewel.g*1.87){
                vec3 dye=tone<1.5?vec3(.015,.343,.519):tone<2.5?vec3(.638,.071,.228):vec3(.417,.046,.594);
                vPigment=l*dye+.27*jewel.gbg;
              }
            }
          }
          if(abs(vPart-15.)<.5&&finish==6.){
            vec3 dye=tone<.5?jewel:tone<1.5?vec3(jewel.b*.67,jewel.r*.69,jewel.r):
              tone<2.5?vec3(jewel.r,.421*jewel.r+.578*jewel.g,jewel.g*.289):vec3(jewel.r*.689,jewel.g*.82,jewel.r);
            vPigment=mix(dye,vec3(1.,.977,.91),smoothstep(.45,.97,jewel.g)*.844);
          }
        #endif
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:atmosphere404+aurum411+`
      uniform float uGI404,uTime;
      varying float vPeal;
      uniform vec4 uPulse404,uArrival404;
      uniform sampler2D uMineral404;
      #ifdef LOCAL_SHINE404
        uniform highp sampler2DArray uShine404;
      #endif
      varying vec3 vPigment,vWorld,vNormalW,vPos,vRight,vFacing;
      varying float vKind,vPart;
      varying vec2 vTex;
      varying vec4 vLight;
      const float TAU=6.28318530718;
      float kind(float x){return 1.-step(.48,abs(vKind-x));}
      float pos(float x){return clamp(x,0.,1.);}
      float glint(vec3 n,vec3 v,vec3 l,float rough){
        float a=rough*rough;
        float h=pos(dot(n,normalize(l+v)));
        float b=1.+(a-1.)*h*h;
        return a*pos(dot(n,l))/(b*b+.00001);
      }
      // A long glint across the warp of the silk. Derive a local tangent
      // from the embroidered pattern, including its mirrored side.
      float satinGloss(vec3 n,vec3 t,vec3 v,vec3 l){
        vec3 h=normalize(l+v);
        float noH=pos(dot(n,h)),toH=dot(t,h);
        float b=1.+7.1*max(0.,1.-noH*noH-toH*toH)+48.*toH*toH;
        return pos(dot(n,l))*noH/(b*b);
      }
      // Channel-dependent diffuse wrap, strongest over curved silhouettes.
      // The red hue travels further than green on the ear and fingertips.
      vec3 scatter(float cosine,float curvature){
        vec3 width=mix(vec3(.31,.219,.176),vec3(.647,.433,.332),curvature);
        vec3 x=max(vec3(.0),cosine+width);
        return x/(1.+width);
      }
      // Fallback when native decompression is unavailable. The baked maps
      // below are linear HDR stored under a square-root curve.
      vec3 canopy(vec3 r,float a,float layer){
        #ifdef LOCAL_SHINE404
          vec2 st=vec2(atan(r.x,r.z),2.*asin(clamp(r.y,-1.,1.)))/TAU+.5;
          // Mip footprint for a GGX lobe across a 512 wide panorama.
          float lod=clamp(log2(1.+114.*a*a),.25,6.5);
          vec3 sample0=textureLod(uShine404,vec3(st,layer),lod).rgb;
          vec3 mapLight=sample0*sample0*9.;
        #endif
        float h=clamp(r.y*.5+.5,0.,1.);
        float arch=cos(atan(r.x,r.z)*8.);
        float pavilion=smoothstep(.31-.7*a,.4+.7*a,h)*(1.-smoothstep(.65-.5*a,.84+.5*a,h));
        vec3 c=mix(vec3(.53,.42,.25),vec3(.47,.77,1.39),h);
        c=mix(c,vec3(.064,.153,.27),pavilion*.901);
        c+=vec3(.84,.614,.294)*pow(pos(1.-abs(h-.503)),60.*(1.-a*.88));
        c+=pavilion*vec3(1.42,1.06,.587)*smoothstep(.45-a,.79+a,arch);
        c+=vec3(.851,1.02,1.54)*smoothstep(.74-a,.81+a,h)*1.17;
        #ifdef LOCAL_SHINE404
          c=mix(c,mapLight*1.23+vec3(.023,.031,.065),uGI404*mix(.87,.971,1.-smoothstep(.05,.165,a)));
        #endif
        return c;
      }
      // Satin couching on the front panel. The curves remain attached to
      // the pleats. Filter each line and fade motifs below a screen pixel.
      float stitched(vec2 tex){
        vec2 p=(tex-vec2(.5,.428))*vec2(1.09,1.36);
        float r=length(p),a=atan(p.x,p.y);
        float lobe=cos(8.*a);
        float centre=abs(r-.087-.032*lobe);
        float bud=abs(r-.142-.059*cos(8.*a+3.1415926));
        float edge=abs(r-.232-.022*lobe);
        float line=min(centre,min(bud,edge));
        line=min(line,min(abs(r-.035),abs(r-.275-.013*cos(a*16.))));
        float fringe=abs(p.x);
        float curls=abs(fringe-.462-.027*cos(p.y*31.+.74));
        if(tex.y>.117&&tex.y<.725)
          line=min(line,min(curls,abs(fringe-.405)));
        float fw=length(fwidth(p));
        float st=1.-smoothstep(.00041,.00289+fw*.733,line);
        return st*(1.-smoothstep(.006,.026,fw));
      }
      vec3 insideMani(vec3 origin,vec3 d,vec3 viewIn){
        vec3 colour=vec3(0.);
        vec3 transmittance=vec3(1.);
        #ifdef COMPACT403
        for(int bounce=0;bounce<2;bounce++){
        #else
        for(int bounce=0;bounce<3;bounce++){
        #endif
          vec3 p=origin+.002*d;
          vec4 collision=vec4(0.,1.,0.,128.);
          for(int i=0;i<${maniFacets404};i++){
            float a=(float(i)+.5)*TAU/float(${maniFacets404});
            vec2 side=vec2(sin(a),cos(a));
            ${walls}
          }
          if(collision.w>=127.99)break;
          vec3 n=normalize(collision.xyz);
          origin=p+d*collision.w;
          vec3 outside=refract(d,-n,1.633);
          transmittance*=exp(-collision.w*vec3(.0261,.00413,.00379));
          float stir=pos(dot(-d,normalize(origin+viewIn*vec3(3.1,4.5,3.1))));
          colour+=transmittance*(vec3(.005,.193,.19)*stir+vec3(.007,.06,.09));
          if(dot(outside,outside)>.1){
            vec3 room=canopy(outside,.048,0.);
            vec3 caustic=vec3(3.8,2.87,1.83)*pow(pos(dot(outside,normalize(vec3(-.612,.75,.95)))),21.);
            room+=caustic+vec3(.021,.77,1.05)*pow(pos(.45-outside.y),2.);
            float f=.056+.944*pow(1.-pos(dot(d,n)),5.);
            colour+=transmittance*(1.-f)*room*vec3(.46,.953,1.02);
            transmittance*=f;
          }
          d=reflect(d,n);
        }
        return colour+transmittance*vec3(.041,.215,.31);
      }
      void main(){
        vec3 V=normalize(cameraPosition-vWorld);
        vec3 N=normalize(vNormalW);
        if(dot(N,V)<0.)N=-N;
        float skin=kind(13.),hair=kind(14.),lip=kind(15.),silk=kind(16.)+kind(5.),
          gold=kind(0.),metal=gold+kind(10.),crystal=kind(21.)+kind(22.)+kind(2.),light=kind(7.),
          pearl=kind(6.),edge=kind(20.),trim=kind(17.),brocade=kind(19.);
        vec4 grain=texture2D(uMineral404,vec2(vPos.x+vPos.z*.626,vPos.y+vPos.z*.712)*4.12);
        if(crystal>.5){
          vec3 f=cross(dFdx(vWorld),dFdy(vWorld));
          if(dot(f,f)>1.e-20)N=normalize(f);
        }
        float nh=pos(dot(N,V)),grazing=pow(1.-nh,3.);
        vec3 X=vRight,Y=vec3(0.,1.,0.),Z=vFacing;
        mat3 local=mat3(X,Y,Z);
        vec3 L=normalize(local*vec3(-.52,.783,.714));
        vec3 key2=normalize(local*vec3(1.,.374,-.638));
        float skinlike=skin+.84*lip;
        float lacquer=kind(18.);
        vec3 woven=dFdx(vWorld)*dFdy(vTex.y)-dFdy(vWorld)*dFdx(vTex.y);
        woven-=N*dot(N,woven);
        woven*=inversesqrt(max(dot(woven,woven),1.e-23));
        vec3 albedo=max(vPigment,vec3(.0015));
        if(skinlike>0.){
          albedo=mix(albedo,pow(albedo,vec3(.832,.79,.775)),.91);
          albedo=mix(albedo,vec3(1.,.609,.482),.111*skin);
          // Keep the most delicate colour on the cheeks and fingertips.
          float hands=1.-step(.5,abs(vPart-12.));
          float fingers=hands*(1.-smoothstep(.024,.087,abs(vPos.x)));
          albedo*=mix(vec3(1.),vec3(1.034,.893,.853),fingers);
          albedo*=1.+(grain.b-.511)*vec3(.037,.068,.082);
        }
        #ifdef GUANYIN404
          if(hair>0.)albedo*=vec3(.874,1.09,.941);
        #else
          if(hair>0.)albedo=mix(albedo,vec3(.018,.019,.04),.177);
        #endif
        // Woven gold hems and a fine warp with analytic antialiasing.
        if(silk+brocade+trim>.5){
          vec2 st=vTex*TAU;
          vec2 fw=fwidth(st);
          float w=sin(st.x*159.)*sin(st.y*123.)*exp(-84.*length(fw));
          albedo*=1.+.11*w;
          if(abs(vPart-9.)<.5&&silk>.5){
            float b=stitched(vTex);
            albedo=mix(albedo,vec3(1.,.613,.277),.764*b);
            metal+=.83*b;
          }
          if(abs(vPart-11.)<.5&&silk>.5){
            // Repeating waves of gilt thread at the selvedge. Filtered
            // together with the silk as the viewer returns to the garden.
            float water=abs(vTex.x-.5);
            float scroll=sin(13.*st.y+sin(6.*st.y));
            float d=abs(water-.343-.038*scroll);
            float k=abs(water-.273-.018*cos(st.y*26.));
            float fw=length(fwidth(vTex));
            float leaf=1.-smoothstep(.004,.016+fw,min(d,k));
            float weave=leaf*(1.-smoothstep(.006,.069,fw));
            albedo=mix(albedo,vec3(1.,.708,.256),weave*.69);metal+=weave*.48;
          }
          if(trim+brocade>.5){
            float n=st.x*(trim>.5?12.:8.);
            float d=st.y*(trim>.5?1.:4.);
            float k=abs(cos(n)+cos(d))-.015;
            float flower=.88-abs(cos(n*2.)*sin(d*2.));
            float a=clamp(.009+fwidth(k),.005,2.);
            float filigree=(1.-smoothstep(-.047,.055+a,min(k,flower)))*exp(-a*.55);
            float hem=trim*(1.-smoothstep(.037,.086,min(vTex.y,1.-vTex.y)));
            float b=max(hem,filigree*mix(.269,.844,trim));
            #ifndef COMPACT403
            {
              // R428. A woven eight-petal flower in every lozenge, held round
              // wherever the cloth is stretched over a knee or a shoulder.
              vec3 px=dFdx(vPos),py=dFdy(vPos);
              vec2 cx=vec2(dFdx(n),dFdx(d)),cy=vec2(dFdy(n),dFdy(d));
              float det=cx.x*cy.y-cy.x*cx.y;det=abs(det)<1.e-12?1.e-12:det;
              vec3 tn=(px*cy.y-py*cx.y)/det,td=(py*cx.x-px*cy.x)/det;
              vec2 ab=fract(vec2(n+d,n-d)/TAU+.5)-.5;
              vec3 off=.5*TAU*((ab.x+ab.y)*tn+(ab.x-ab.y)*td);
              vec3 e1=normalize(tn+1.e-9),e2=normalize(td-e1*dot(td,e1)+1.e-9);
              float size=2.22*sqrt(max(length(cross(tn,td)),1.e-9)),r=length(off)/size;
              float turn=atan(dot(off,e2),dot(off,e1)+1.e-6),soft=clamp(length(vec2(length(px),length(py)))/size,.012,1.);
              float bloom=.34+.2*sqrt(abs(cos(4.*turn))),heart=.15;
              float fill=1.-smoothstep(-soft,soft,r-bloom);
              float wire=max(1.-smoothstep(.018,.03+soft,abs(r-bloom)),1.-smoothstep(heart,heart+soft*1.4+.02,r));
              wire=max(wire,.75*(1.-smoothstep(.0,.03+soft,abs(r-.24))));
              wire=max(wire,.8*(1.-smoothstep(-.02,.045+fwidth(k),k)));
              float seen=1.-smoothstep(.12,.55,soft);
              if(brocade>.5){
                albedo=mix(albedo,mix(albedo,vec3(1.,.87,.74),.46),fill*seen);
                b=mix(.13,wire*.92,seen);
              }else{
                // On cuffs and bodices the same lozenges hold a round bead of gold.
                float bead=max(1.-smoothstep(.2,.24+soft,r),1.-smoothstep(.0,.05+fwidth(k),k));
                b=max(hem,mix(.24,bead*.86,seen));
              }
            }
            #endif
            albedo=mix(albedo,vec3(1.,.57,.161),b);metal=max(metal,b*.86);
          }
        }
        albedo*=1.+(grain.b-.54)*(.061+metal*.105);
        float rough=.342+.075*skin-.11*lip-.158*metal-.204*crystal-.17*pearl-.14*hair-.139*lacquer;
        #if defined(PADMA404)
          rough+=.099*hair+.056*silk;
        #elif defined(GUANYIN404)
          rough+=hair*.135;
        #endif
        rough=clamp(rough+.05*(grain.g-.5),.069,.754);
        float baked=vLight.a<0.?0.:uGI404;
        vec3 transfer=mix(vec3(1.),vLight.rgb*vLight.rgb*2.953,baked);
        float openSky=mix(.88,vLight.a,baked);
        float open=.087+1.18*pow(max(openSky,.001),1.576);
        #ifdef MAITREYA404
          // The open colonnade is a large, off-axis source. B contains its
          // own visibility. R and G retain warm and cool indirect light.
          transfer=vec3(transfer.r,mix(transfer.r,transfer.g,.517),transfer.g);
          L=normalize(local*vec3(-.836,.743,.608));
          float visible=mix(1.,vLight.b,baked);
          open=.061+1.066*pow(max(openSky,.001),1.61);
        #elif defined(PILGRIM404)
          if(vPart<3.5){
            open=.131+1.084*pow(max(openSky,.001),1.877);
            L=normalize(local*vec3(-.891,.776,.46));
          }
        #endif
        float side=pos(dot(N,L)),wrap=pos((dot(N,L)+.43)/1.43);
        vec3 key=vec3(1.,.868,.724)*mix(side,wrap,skinlike*.85);
        if(skinlike>.0){
          float radius=length(fwidth(vPos))/max(.0001,length(fwidth(N)));
          float curve=1.-smoothstep(.014,.138,radius);
          key=mix(key,vec3(1.,.905,.81)*scatter(dot(N,L),curve),skinlike);
        }
        vec3 fill=vec3(.156,.248,.428)*(.363+.737*pos(.64*N.y+.51));
        vec3 kick=vec3(.628,.917,1.334)*pow(pos(dot(N,key2)),1.414);
        vec3 below=vec3(.27,.117,.036)*pos(.4-.6*N.y);
        vec3 c=albedo*(fill*.813+below*.84+key*1.197+kick*.816)*open;
        c+=albedo*(.026+.216*transfer);
        c+=vec3(1.,.524,.276)*skinlike*(.015+.028*wrap)*open;
        c+=skinlike*vec3(.071,.018,.009)*grazing*open;
        #ifdef MAITREYA404
          // Broad reflected skylight and a honey-coloured return from
          // below. Keep a soft penumbra under the chin and between fingers.
          vec3 wash=albedo*(fill*.734+below*.636+kick*.631)*open;
          vec3 sky=albedo*(.021+.122*transfer)*(.29+.71*open);
          vec3 window=albedo*key*vec3(1.28,1.37,1.48)*(.149+.851*visible);
          vec3 diffusion=skinlike*vec3(.136,.051,.029)*(grazing+.09+.172*wrap)*open;
          c=wash+sky+window+diffusion;
          c+=skinlike*vec3(.103,.071,.057)*pow(pos(dot(N,normalize(L+V))),33.)*visible;
        #endif
        c+=albedo*light*(1.54+.091*sin(uTime*1.6));
        #if defined(PILGRIM404) && !defined(MAITREYA404)
          if(vPart<3.5&&skinlike>0.){
            c*=mix(vec3(.638,.709,.79),vec3(1.09,1.033,.976),pos(.42+.649*dot(N,L)));
            c+=vec3(.162,.096,.041)*pow(pos(dot(N,normalize(L+V))),21.)*open;
          }
        #endif
        vec3 R=reflect(-V,N);
        float zone=vPart>20.5?2.:vPart>11.5&&vPart<13.5?0.:1.;
        #ifdef PILGRIM404
          zone=abs(vPart-15.)<.5?2.:zone;
        #endif
        vec3 env=canopy(R*local,rough,zone);
        float glow=glint(N,V,L,rough)+.72*glint(N,V,key2,rough)+.69*glint(N,V,uSun403,rough);
        vec3 highlight=vec3(1.,.898,.737)*glow;
        c+=open*(highlight*(.016+.004*skin+.014*lip+.064*pearl+.031*hair+.012*silk+.028*crystal)+env*.017)*(1.-edge);
        c+=open*mix(vec3(.166,.314,.508),vec3(.92,.646,.49),skinlike)*grazing*.36*(1.-.77*edge);
        if(lacquer>.5){
          vec3 polished=(env+.046)*(.098+.246*grazing);
          float footing=1.-smoothstep(.016,.085,vPos.y);
          c=c*(1.-.32*footing)+open*(polished*(.33+sqrt(albedo))+.014*highlight);
          c+=albedo*(.19+.2*open)+.22*pow(albedo,vec3(.8))*(1.-smoothstep(.03,.3,dot(c,vec3(.25,.65,.1))));
        }
        if(pearl>.5){
          float shell=.5+.5*sin(5.*nh+4.87*dot(N,key2));
          c+=(.093+.119*grazing)*mix(vec3(1.,.527,.491),vec3(.246,.946,1.),shell)*env*open;
        }
        if(metal>0.){
          vec3 conductor=pow(albedo,vec3(.8))*(.062+1.29*env+.388*highlight+.247*key);
          conductor+=env*grazing*vec3(.43,.312,.227);
          // R428. Crowns, collars and bracelets are the same true gold as the
          // halls: pale at the light, amber in the hollow, never orange enamel.
          vec3 leaf428=gold411(N,V,vPos*1.4,vec3(1.62,.9,.36),.2,min(1.,.35+.65*open),.8,length(fwidth(vPos))*1.4);
          leaf428=mix(leaf428,leaf428*vec3(.93,1.02,1.32),kind(10.));
          c=mix(c,mix(conductor,leaf428,.9)*(.3+.7*min(1.,open)),metal);
        }
        if(crystal>0.){
          vec3 inner=refract(-V,N,.614)*local;
          vec3 fire=canopy(reflect(inner,vec3(0.,1.,0.)),.123,zone);
          float ray=pow(pos(cos(4.97*inner.x-4.12*inner.z+9.61*inner.y)),4.);
          c=albedo*(.21+fire*(.63+.4*nh)+ray*1.51+grazing*.691)*open+
            (env*(.057+.44*grazing)+highlight*.132)*open;
          c+=.228*albedo*albedo;
        }
        if(kind(22.)>.5){
          vec3 p=1000.*(vPos-vec3(0.,.408,.266));
          vec3 core=insideMani(p,refract(-V,N,1./1.633)*local,V*local);
          float fr=.046+.949*pow(1.-nh,5.);
          c=mix(core,env,fr)+open*(highlight*.104+vec3(.003,.069,.081));
        }
        if(vPart<14.5){
          // Short-range spill from the cupped jewel. The blue-green light
          // catches knuckles, the underside of the chin and the gold hems.
          #ifdef PADMA404
            vec3 fromStone=vec3(.068,.631,.132)-vPos;
          #elif defined(GUANYIN404)
            vec3 fromStone=vec3(-.0064,.441,.146)-vPos;
          #elif defined(MAITREYA404)
            vec3 fromStone=vec3(0.,.52,.193)-vPos;
          #else
            vec3 fromStone=vec3(0.,.408,.266)-vPos;
          #endif
          float d2=dot(fromStone,fromStone);
          float face=pos(.3+.7*dot(N,local*normalize(fromStone)));
          #ifdef PADMA404
            c+=albedo*vec3(.119,.047,.036)*face/(.316+147.*d2)*(.37+.63*open);
          #elif defined(MAITREYA404)
            c+=albedo*vec3(.143,.085,.042)*face/(.155+130.*d2)*(.37+.63*open);
          #elif defined(PILGRIM404)
            c+=albedo*vec3(.203,.093,.031)*face/(.127+161.*d2)*open;
          #else
            c+=albedo*vec3(.007,.113,.176)*face/(.136+136.*d2)*open;
          #endif
        }
        if(hair>.5||silk>.5){
          float angle=vTex.x*TAU;
          float weave=.72+.278*cos(angle*27.+.37*sin(vTex.y*6.28))*exp(-24.*fwidth(angle));
          vec3 H=normalize(L+V);
          float fibre=silk*.168+hair*.108;
          float wrapGloss=pow(pos(dot(N,H)),7.1);
          c+=fibre*weave*open*wrapGloss*(.172+.828*pow(pos(1.-nh),.671))*vec3(.939,.862,1.);
          c+=weave*open*grazing*(hair*vec3(.05,.082,.135)+silk*vec3(.312,.226,.147));
        }
        if(silk+brocade+trim+hair>.5){
          float luster=satinGloss(N,woven,V,L)+.77*satinGloss(N,woven,V,key2);
          c+=(sqrt(albedo)*vec3(1.,.96,.851)+vec3(.122,.174,.228))*open*luster*
             (.23*silk+.214*trim+.101*brocade+.171*hair);
        }
        if(uArrival404.y==7.&&uArrival404.z>.001){
          // From the offering to the garland, then out to the rows of pearls.
          float d=length(vWorld-uPulse404.xyz)/max(.01,uPulse404.w);
          float age=uTime-uArrival404.x;
          float wave=exp(-8.75*abs(d-1.64*age));
          float localLight=uArrival404.z*exp(-d*3.61);
          float blink=wave*(1.-smoothstep(1.,2.,age));
          c+=vec3(1.36,.745,.218)*(blink*(crystal*1.98+metal*.481+pearl*.926+light*.721)
             +localLight*(.113+.249*metal+crystal*.516));
          c+=crystal*albedo*localLight*2.96;
        }
        #ifdef PILGRIM404
          if(kind(23.)>.5){
            #ifdef MAITREYA404
            // Seated and walking figures share these optics. The
            // opening in the sky slides on the cornea, while the
            // iris, pupil and their gaze remain fixed inside each eye.
            vec2 glance=vec2(dot(X,V),dot(normalize(cross(Z,X)),V));
            vec2 d=vTex-vec2(.101,.062)*glance;
            float r=length(d),a=atan(d.y,d.x+.00001);
            float aa=clamp(.47*fwidth(r),.006,.36);
            float u=vPigment.x,y=vPigment.y;
            float edge=pow(abs(u*2.-1.),2.);
            float corner=(1.-smoothstep(.015,.126,u))+.57*smoothstep(.86,1.,u);
            float warp=a+.037*sin(9.*a+4.3*r)+.013*cos(17.*a-1.5*r);
            float threads=(.41*sin(49.*warp-.89*r)+.31*sin(86.*a+.49*sin(16.*warp)+2.4*r)
                          +.28*cos(153.*warp-6.*r))*exp(-24.*aa);
            float crypt=.5+.5*cos(11.*a+2.6*sin(10.*r)+.37*sin(23.*a+7.*r));
            float ring=exp(-132.*(r-.584)*(r-.584));
            float warm=pos(.49-.58*d.y+.25*crypt+.34*threads+.17*ring);
            vec3 iris=mix(vec3(.032,.012,.012),vec3(.19,.075,.024),warm);
            iris=mix(vec3(.012,.006,.01),iris,1.-smoothstep(.742-aa,.982+aa,r));
            iris=mix(vec3(.0043,.0026,.0057),iris,smoothstep(.454-aa,.522+aa,r));
            float shade=1.-.48*smoothstep(.46,1.,y)-.085*pow(1.-y,4.);
            vec3 white=mix(vec3(.756,.644,.557),vec3(.532,.254,.174),pos(.74*edge+.59*corner));
            vec3 sclera=white*(1.-.29*edge-.16*exp(-8.*abs(r-1.)));
            float border=smoothstep(.969-aa,1.038+aa,r);
            c=mix(iris,sclera,border)*shade*(.691+.236*wrap+.14*open);
            // Refraction, pale blue reflected opening and a much weaker
            // amber bounce below the pupil. No added white arcs under it.
            vec2 q=vTex-vec2(-.301,.143)-vec2(.47,.255)*glance;
            q.y+=.117*q.x;
            float pane=exp(-41.*q.x*q.x-114.*q.y*q.y);
            float wet=exp(-194.*(y-.091)*(y-.091))*(1.-edge);
            float high=1.-smoothstep(.061-aa*.25,.125+aa*.69,length(q*vec2(.868,1.13)));
            float glint=1.-smoothstep(.018-aa*.07,.069+aa*.8,length(q-vec2(.206,-.047)));
            float fill=exp(-39.*(d.x-.389)*(d.x-.389)-258.*(d.y+.188)*(d.y+.188));
            float lightFall=smoothstep(.035,.23,y)*(1.-smoothstep(.797,.997,y))*(1.-smoothstep(.776,1.16,r));
            float ribbon=exp(-38.*(d.y-.159)*(d.y-.159))*(1.-border);
            c+=vec3(.765,.926,1.096)*(1.01*high+.27*glint+.13*pane)*lightFall
              +vec3(.14,.076,.034)*fill*(1.-border)*shade+.044*wet*vec3(1.,.79,.64)
              +vec3(.009,.014,.022)*ribbon+.012*env*(grazing+.362)*(1.-edge);
            #else
            // The iris is recessed below the cornea. Keep the wet
            // surface reflection independent from the stromal fibres.
            vec2 incident=vec2(dot(X,V),dot(normalize(cross(vFacing,X)),V));
            vec2 d=vTex-vec2(.079,.052)*incident;
            float r=length(d),aa=clamp(.53*fwidth(r),.009,.34);
            float a=atan(d.y,d.x),u=vPigment.x,y=vPigment.y;
            float rings=.5+.5*sin(14.*r+1.3*sin(7.*a));
            float thread=.48*sin(47.*a+.76*sin(17.*a)+3.*r)
                        +.31*sin(83.*a-.81*cos(18.*a)-r)
                        +.21*sin(117.*a+2.7*sin(31.*a+r));
            float fibres=thread*exp(-21.*aa);
            vec3 iris=mix(vec3(.032,.009,.006),vec3(.158,.063,.023),
              pos(.61-.427*d.y+.49*fibres+.109*rings));
            float limbus=1.-smoothstep(.756-aa,.986+aa,r);
            iris=mix(vec3(.020,.011,.016),iris,limbus);
            iris=mix(vec3(.004,.003,.007),iris,smoothstep(.484-aa,.576+aa,r));
            float corner=pow(abs(u*2.-1.),1.8);
            vec3 sclera=mix(vec3(.646,.554,.498),vec3(.482,.241,.166),.78*corner);
            float lid=.843-.46*smoothstep(.43,1.,y)-.119*pow(1.-y,3.);
            c=mix(iris,sclera,smoothstep(.948-aa,1.069+aa,r))*lid*(.69+.23*wrap+.164*open);
            // Reflected upper window, the shaded edge of the lashes and
            // a slender moist line where the lower eyelid meets the eye.
            vec2 q=d-vec2(-.306,.243)-vec2(.286,.128)*incident;
            float light=1.-smoothstep(.052-aa*.4,.133+aa*.74,length(q*vec2(.904,1.13)));
            float drop=1.-smoothstep(.031-aa*.15,.064+aa*.81,length(q-vec2(.158,-.086)));
            float arch=exp(-6.*(d.y-.254)*(d.y-.254)-1.81*d.x*d.x);
            float wet=exp(-155.*(y-.091)*(y-.091))*(1.-corner);
            float lightFall=(1.-smoothstep(.79,1.,y))*(1.-smoothstep(.73,1.,r));
            c+=vec3(.949,1.01,1.08)*(1.116*light+.137*drop)*lightFall
              +vec3(.010,.011,.015)*arch*limbus+.041*wet*vec3(1.,.798,.617)
              +(.003+.016*grazing)*env*(.147+.647*arch);
            #endif
          }
          if(abs(vPart-15.)<.5){
            float vein=pow(.5+.5*cos(vTex.x*TAU*9.),7.)*exp(-27.*fwidth(vTex.x));
            c+=albedo*pearl*(.167+.147*grazing+.147*vein+.192*pos(-V.y));
            // R427. Smooth living petals: seen from the garden below, daylight
            // comes down through them instead of lying in a grainy shade.
            vec3 G=normalize(vNormalW);if(dot(G,V)<0.)G=-G;
            vec3 own=max(vPigment,vec3(.008)),pure=pow(own,vec3(1.35));
            float up=.5+.5*dot(G,normalize(vec3(-.42,.78,-.46))),bend=1.-pos(dot(G,V));
            vec3 petal=mix(pure*.72,own*1.12,up)*(.74+.4*open)+pure*(.2+.5*pos(-V.y))*(1.-.4*bend);
            petal+=mix(own,vec3(1.,.95,.9),.5)*(.3*bend*bend*bend+.12*vein);
            c=mix(c,petal,.86*pearl);
          }
          if(abs(vPart-16.)<.5)c+=vec3(.537,.259,.073)*(.87+1.64*light);
          if(abs(vPart-13.)<.5)c+=vec3(.165,.068,.021)*pearl;
          // At long range, keep a luminous, coloured silhouette in the sky.
          float away=smoothstep(16.,84.,length(vWorld-cameraPosition));
          c+=away*(1.-kind(23.))*(.238*sqrt(albedo)+.064*vec3(1.,.67,.37));
        #endif
        c+=vPeal*vec3(1.271,.713,.193)*(.41+metal*.836+crystal*1.57);
        gl_FragColor=vec4(max(vec3(.0008),c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.defaultAttributeValues.courtLight=[.61,.61,.61,-1];
  material.defaultAttributeValues.pendant404=[0];
  return material;
}
