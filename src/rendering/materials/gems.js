const cutNormals404=emerald404.map(([x,y],i)=>{
  const [a,b]=emerald404[(i+1)%emerald404.length],det=x*b-y*a;
  return 'vec2('+((b-y)/det).toFixed(7)+','+((x-a)/det).toFixed(7)+')';
}).join(',');
// A second object layer sees the same-frame radiance behind the crystal.
// In a reflected camera or off screen the ray terminates in the parallax probe.
const jewelOptics404=`
#ifdef REFRACT404
  uniform sampler2D uThrough404;
  uniform float uClarity404;
  uniform mat4 uProject404;
  vec3 behind404(vec3 w,vec3 ray,float reach,vec3 fallback,float lod,float spread){
    vec4 h=uProject404*vec4(w+ray*reach,1.);
    vec2 uv=h.xy*(.5/max(.001,h.w))+.5;
    float valid=uClarity404*step(.0,h.w)*(1.-smoothstep(.437,.499,max(abs(uv.x-.5),abs(uv.y-.5))));
    if(valid<.001)return fallback;
    vec2 delta=spread*(uv-.5);
    vec3 c=textureLod(uThrough404,uv,lod).rgb;
    #ifndef COMPACT403
      c.r=textureLod(uThrough404,uv+delta,lod).r;
      c.b=textureLod(uThrough404,uv-delta,lod).b;
    #endif
    return mix(fallback,min(vec3(4.7),c),valid);
  }
#endif
#ifdef CROWN404
  varying vec4 vGemX,vGemY;
  uniform vec4 uFruitAnchor404[2],uFruitLight404[2];
  // The cut is a convex solid in a local frame. Intersect the inside ray
  // with its table, girdle, crown and pavilion. One more flight is allowed
  // for total internal reflection. Lengths are in units of the minor radius.
  void hit404(inout vec4 hit,vec3 n,float h,vec3 p,vec3 r){
    float den=dot(n,r);
    float t=(h-dot(n,p))/max(.000001,den);
    if(den>.00001&&t<hit.w&&t>.0001)hit=vec4(n,t);
  }
  const vec2 girdlePlanes404[8]=vec2[8](${cutNormals404});
  float boundary404(vec2 p){
    float r=0.;
    for(int i=0;i<8;i++)r=max(r,dot(p,girdlePlanes404[i]));
    return r;
  }
  vec4 exit404(vec3 p,vec3 r){
    vec4 nearest=vec4(0.,0.,sign(r.z),8.);
    hit404(nearest,vec3(0.,0.,sign(r.z)),.526,p,r);
    for(int k=0;k<8;k++){
      vec2 axis=girdlePlanes404[k];
      hit404(nearest,vec3(axis,0.),1.,p,r);
      hit404(nearest,vec3(axis,.44706),1.01967,p,r);
      hit404(nearest,vec3(axis,-.44706),1.01967,p,r);
      hit404(nearest,vec3(axis,.68166),1.04993,p,r);
      hit404(nearest,vec3(axis,-.68166),1.04993,p,r);
      hit404(nearest,vec3(axis,3.1126),2.03127,p,r);
      hit404(nearest,vec3(axis,-3.1126),2.03127,p,r);
    }
    return nearest;
  }
  // Polished planes separate the bright sky, openings between the rafters,
  // and their gold trim. Keep the angular widths in directional space.
  vec3 facets404(vec3 ray,vec3 image,float closeup){
    float az=atan(ray.z,ray.x+.000001);
    float y=ray.y+.053*sin(az*4.);
    float window=abs(sin(az*8.));
    float sill=(1.-smoothstep(.008,.028,abs(y-.156)))*smoothstep(.334,.6,window);
    float screen=smoothstep(.33,.37,window)*(1.-smoothstep(.163,.189,y))*smoothstep(-.26,-.08,y);
    float raySky=smoothstep(.194,.247,y);
    vec3 mantle=vec3(.018,.042,.08)+screen*vec3(1.04,1.328,1.551);
    mantle=mix(mantle,vault404(ray)*1.216,raySky);
    mantle+=sill*vec3(4.69,3.08,1.32);
    return mix(image,mantle,.639*closeup);
  }
  float weight404(float a,float index){
    return max(0.,1.-abs(mod(a-index+3.5,7.)-3.5));
  }
  vec3 crystal404(vec3 V,vec3 smoothN,vec3 base,float vis,vec3 scatter,float field,float dist){
    float organ=vStone.x,s=vStone.y;
    bool cut=abs(organ-4.)<.45;
    bool shaft=organ<3.5;
    float gold=weight404(s,0.),silver=weight404(s,1.);
    float blue=weight404(s,2.),ice=weight404(s,3.);
    float red=weight404(s,4.),agate=weight404(s,5.),pearl=weight404(s,6.);
    float noble=gold+silver;
    vec3 tri=cross(dFdx(vW),dFdy(vW));
    vec3 face=tri*inversesqrt(max(dot(tri,tri),1.e-29));
    if(dot(face,V)<0.)face=-face;
    float closeup=1.-smoothstep(10.,42.,dist);
    vec3 N=normalize(mix(smoothN,face,(cut?.963:shaft?0.:.113)*(.47+.53*closeup)));
    float nv=sat404(dot(V,N)),nl=dot(N,uSun403);
    float grazing=fifth404(1.-nv),flash=pow(1.-nv,2.);
    float ior=1.521+.164*blue+.122*agate+.088*pearl+.193*noble;
    vec3 R=reflect(-V,N),T=refract(-V,N,1./ior),ray=T;
    float lengthInStone=nv,focus=0.;
    float tic=0.,girdle=0.,facet=0.;
    vec3 tint=base;
    if(cut){
      // Real facet normals provide the specular lobe. Interpolated shape
      // coordinates survive instancing, wind and a five-tone touch response.
      vec3 p=vec3(2.*vTex-1.,vGemX.w);
      float radial=boundary404(p.xy);
      float a=vGemY.w;
      tint=mix(tint,mix(vec3(.001,.022,.614),vec3(.003,.567,.983),a),blue*.94);
      tint=mix(tint,mix(vec3(.565,.016,.131),vec3(.978,.073,.027),a),agate*.86);
      girdle=smoothstep(.972,1.,radial);
      facet=1.-smoothstep(.001,.009+min(fwidth(radial)*.21,.037),min(abs(radial-.394),abs(radial-.962)));
      float t=atan(p.y,p.x+.00001);
      focus=pow(.5+.5*cos(8.*t+1.56*dot(N,V)),4.)*smoothstep(.09,.66,radial);
      #ifndef COMPACT403
        if(dist<32.){
          mat3 basis=mat3(vGemX.xyz,vGemY.xyz,cross(vGemX.xyz,vGemY.xyz));
          vec3 correction=vec3(1.,1./${long404},1.);
          vec3 inside=transpose(basis)*T*correction;
          vec4 hit=exit404(p*.987,inside);
          vec3 other=normalize(basis*(hit.xyz*correction));
          ray=refract(T,-other,ior);
          lengthInStone=hit.w;
          if(dot(ray,ray)<.5){
            vec3 bounce=reflect(T,other);
            tic=1.;
            vec4 second=exit404((p*.987+inside*hit.w)*.981,transpose(basis)*bounce*correction);
            other=normalize(basis*(second.xyz*correction));
            lengthInStone+=second.w;
            ray=refract(bounce,-other,ior);
            if(dot(ray,ray)<.5)ray=reflect(bounce,other);
          }
          focus+=.6*pow(sat404(dot(ray,uSun403)),13.);
        }
      #endif
    }
    float shaftWeight=shaft?1.-smoothstep(1.047,1.87,organ):0.;
    float span=1.;
    if(shaft){
      float wave=vTex.x;
      tint*=.896+.113*wave;
      tint=mix(tint,vec3(.963,.733,.387),pearl*(.358+.149*wave));
      tint=mix(tint,vec3(1.,.311,.008),gold*.809);
      tint=mix(tint,vec3(.872,.046,.071),agate*(.36+.216*wave));
      lengthInStone=mix(.144,1.43,nv);
      if(shaftWeight>.001){
        // The exit normal of the translucent stem is solved on its local
        // cross-section. Blend into the raised shoulder just as the surface
        // turns outwards, so no ring separates the two minerals.
        vec2 radial=vGemX.xz;
        span=clamp(-2.*dot(radial,T.xz)/max(.06,dot(T.xz,T.xz)),.014,2.696);
        vec2 outward=normalize(radial+T.xz*span+vec2(.00001));
        vec3 second=refract(T,-vec3(outward.x,0.,outward.y),ior);
        float incidence=dot(T,vec3(outward.x,0.,outward.y));
        float trapping=smoothstep(.826,1.,ior*ior*(1.-incidence*incidence));
        vec3 exitDir=mix(second,reflect(T,vec3(outward.x,0.,outward.y)),trapping);
        ray=normalize(mix(T,exitDir,shaftWeight*.679));
        tic=shaftWeight*trapping*.51;
        lengthInStone=mix(lengthInStone,min(1.87,span/vGemX.w),shaftWeight);
      }
    }
    float r=.108+.073*pearl+.062*(1.-closeup)+(shaft?0.:.127*min(1.,length(fwidth(N))));
    float canopyOpen=vPath.a>=0.?(.38+.62*pow(sat404(vPath.a),.78)):1.;
    vec3 d0=mix(vec3(.057),.775*tint,noble*.933);
    vec3 f=d0+(1.-d0)*grazing;
    vec3 reflected=env404(vW,R,r)*mix(.62,1.04,canopyOpen);
    vec3 exitEnv=vault404(ray)*.54+vec3(.131,.113,.049)*sat404(-ray.y*6.);
    if(field>.0){
      reflected=mix(reflected,reflected404(vW,R,r)*1.27,field*.83);
      exitEnv=mix(exitEnv,reflected404(vW,ray,.071)*1.18,field*.78);
    }
    if(cut){
      reflected=facets404(R,reflected,closeup);
      exitEnv=facets404(ray,exitEnv,closeup);
    }
    float reach=cut?.72:shaft?mix(.557,span+1.21,shaftWeight):.41;
    vec3 inner=behind404(vW,ray,reach,exitEnv,r*6.+1.-closeup,.004+.014*flash);
    if(cut){
      inner=mix(inner,exitEnv,closeup*(.482+.312*tic));
    }
    // Beer-Lambert attenuation, coloured inner radiance, directional fill.
    float depth=clamp(lengthInStone,.16,2.41);
    float density=1.21-.78*ice-.685*pearl-.53*silver;
    vec3 absorption=exp((min(tint,vec3(1.))-1.)*density*(.84+.75*depth));
    vec3 transmission=inner*absorption*(1.-.52*noble);
    vec3 body=tint*(.096*canopyOpen+.382*sat404(nl)*vis+.088*sat404(-nl)*canopyOpen+.178*scatter);
    if(cut)body*=.474+.204*focus+.158*tic;
    body+=tint*(.022+.073*flash+.12*focus+.153*girdle);
    body+=transmission*mix(.943,.348,noble);
    vec3 image=reflected*(f*(1.044-.244*noble)+.239*tic*tint);
    if(cut){
      float fan=pow(sat404(.5+.5*dot(ray,normalize(vec3(-.2,.93,.44)))),9.);
      image+=reflected*(.071+.181*tic+.181*fan)+exitEnv*fan*(tint+.18)*1.31;
      image+=vec3(.443,1.398,1.663)*blue*fan*focus;
    }else{
      image+=facets404(R,reflected,closeup*.238)*(.043+.097*noble+.149*flash);
    }
    vec3 sun=highlight404(N,V,uSun403,d0,r)*vec3(2.61,2.31,1.919)*vis;
    // T0365. Each colour emits a related second light only on the bevel.
    vec3 secondary=vec3(1.,.526,.023)*blue+vec3(1.,.059,.012)*ice+
      vec3(.43,.973,.944)*agate+vec3(.058,.991,.425)*pearl+
      vec3(1.,.29,.026)*red+vec3(1.,.748,.394)*noble;
    float fire=(.011+.237*flash+.334*focus+.39*tic)*(girdle+.274*facet);
    vec3 c=body*(1.-.431*grazing)+image+sun;
    c+=secondary*(fire+.06*flash+.044*sat404(-nl)*vis);
    c+=tint*(.091*tic+.071*facet+.224*pow(sat404(dot(R,uSun403)),96.));
    if(shaft){
      float caustic=pow(.5+.5*cos(12.497*dot(R.xz,vec2(.727,.547))+R.y*5.23),4.);
      c+=tint*(.083+.097*caustic)*(1.+.726*noble);
      c+=secondary*caustic*.052;
    }
    if(shaft){
      float line=abs(vTex.y);
      float feather=min(fwidth(vTex.y),.025);
      float edge=(1.-smoothstep(.004,.012+feather,line))*(1.-smoothstep(.7,1.02,abs(organ-.5)));
      float innerFillet=(1.-smoothstep(.001,.004+feather,abs(line-.044)))*.42;
      float grain=1.-smoothstep(.094,.576,abs(vTex.x-.379));
      vec3 wire=vec3(1.12,.532,.058)*(.58+.647*reflected+1.267*sat404(nl)*vis)+sun;
      c=mix(c,wire,max(edge,innerFillet));
      c+=tint*(.074*grain+.112*flash);
      c+=vec3(.105,.491,.392)*pearl*flash;
    }
    if(organ>5.5)c+=tint*(.106+.294*pow(sat404(-nl),3.));
    if(abs(organ-5.)<.45){
      float atBase=1.-smoothstep(.06,.941,vTex.y);
      c+=ice*vec3(1.216,.119,.062)*atBase*atBase;
      c+=tint*.171*(.5+.5*cos(vTex.x*12.566+vTex.y*.66));
    }
    if(shaft){
      // Broad, continuous reflections follow the bend into each saddle.
      float key=dot(R,normalize(vec3(.64,.22,-.87)));
      float bloom=pow(sat404(key),12.);
      vec3 ceiling=mix(vec3(.093,.228,.34),vec3(.884,.466,.102),gold);
      float incoming=smoothstep(-.428,.491,R.y);
      c*=.776+.223*incoming;
      c+=.203*ceiling*(.41+.59*incoming)*(.338+flash);
      c+=mix(vec3(.616,1.164,1.394),vec3(1.783,1.173,.375),gold)*bloom;
      c+=vec3(.294,.139,.061)*pearl*pow(sat404(dot(R,normalize(vec3(-.421,.621,.338)))),4.);
    }
    if(!cut)c+=tint*.696*pow(sat404(dot(R,normalize(vec3(.31,.397,-.53)))),28.);
    if(uArrival404.y==1.&&uArrival404.z>.0001){
      vec3 q=(vW-uPulse404.xyz)/max(.1,uPulse404.w);
      float z=(uTime-uArrival404.x)*5.35-q.y-.357*length(q.xz);
      float band=exp(-.763*z*z)*smoothstep(.0,2.,q.y)*(1.-smoothstep(9.,11.84,length(q)));
      c+=band*(secondary*(.142+.75*flash+.617*girdle)+tint*(.432+1.83*focus));
    }
    // The fruit lights its own vessel and the nearest cut faces only.
    for(int i=0;i<2;i++){
      vec4 lamp=uFruitLight404[i];
      if(lamp.w<=.001)continue;
      vec4 socket=uFruitAnchor404[i];
      vec3 d=(socket.xyz-vW)*socket.w;
      float l=dot(d,d);
      if(l<1.69){
        float through=abs(dot(N,d))*inversesqrt(max(.00001,l));
        float source=1.-smoothstep(.008,.078,l);
        float falloff=(1.-smoothstep(.004,1.69,l))/(.143+4.62*l);
        c+=lamp.rgb*lamp.w*(source*(.215+.162*flash)+falloff*(.028+.086*through+.071*girdle));
      }
    }
    return c+poolLight404(vW,N,tint);
  }
#endif
`;
