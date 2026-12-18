// 《觀經》第四觀，十方佛國亦於中現。The viewing order, individual
// buildings and colours are artistic interpretations, not named pure lands.
// Only selected flowers draw a city. The aperture, strands and
// droplet all follow the same moving fruit socket, including in a breeze.
TEXT.tenLands404={t:'是寶蓋中，映現三千大千世界一切佛事；十方佛國亦於中現。',s:TEXT.treesI.s,place:'蓋映十方'};
const directions404=['東方','南方','西方','北方','東南方','西南方','西北方','東北方','上方','下方'];
async function landsAtlas404(T,data){
  const atlas=new T.Texture();
  if(typeof Image==='undefined')return atlas;
  const image=new Image();
  image.decoding='async';
  image.src='data:image/webp;base64,'+data;
  await image.decode();
  if(LOW){
    const copy=document.createElement('canvas');
    copy.width=image.width/2;copy.height=image.height/2;
    const ctx=copy.getContext('2d');
    ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,copy.width,copy.height);
    atlas.image=copy;
  }else atlas.image=image;
  atlas.minFilter=T.LinearMipmapLinearFilter;atlas.magFilter=T.LinearFilter;
  atlas.needsUpdate=true;return atlas;
}
const landsTexture404=await landsAtlas404(THREE,landsWebp404);
function landsVolume404(T){
  const sky=['188ed8','ed7789','fa8d45','5da1c5','0bb3ad','ff7770','a274d5','6daae8','3768ab','23b59d'];
  // Height of the head aureole in each perspective render. The width of
  // the plate is 2.4 times its height. Animate the light in those same
  // coordinates so it follows the architecture, including in the water.
  const centre=[.7172,.7299,.7478,.7319,.713,.6952,.7581,.7177,.758,.7161];
  const colors=sky.map((c,i)=>{
    const {r,g,b}=new T.Color('#'+c);
    return new T.Vector4(r,g,b,centre[i]);
  });
  const selection=new T.InstancedBufferAttribute(new Float32Array(8),4).setUsage(T.DynamicDrawUsage);
  const g=new T.SphereGeometry(1,LOW?24:44,LOW?14:20);
  g.setAttribute('vista',selection);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:true,
    uniforms:{atlas404:{value:landsTexture404},colours404:{value:colors}},
    vertexShader:`
      attribute vec4 arrival,vessel,vista;
      varying vec3 surface,eye;
      varying vec4 blend;
      varying vec3 phase;
      void main(){
        float age=arrival.x,life=arrival.y;
        float grow=smoothstep(1.87,mix(3.27,2.54,vista.w),age);
        float fade=smoothstep(life-2.52,life-.91,age);
        float full=grow*(1.-fade);
        vec3 axis=vec3(.815,.447,.815)*mix(vec3(.36,.11,.36),vec3(1.),full);
        vec3 centre=vec3(0.,arrival.z-.261*full,arrival.w);
        vec4 world=instanceMatrix*vec4(centre+position*axis,1.);
        vec3 delta=cameraPosition-(instanceMatrix*vec4(centre,1.)).xyz;
        mat3 basis=mat3(instanceMatrix);
        eye=(delta*basis)/(axis*dot(basis[0],basis[0]));
        surface=position;
        blend=vista;
        phase=vec3(age,full*vessel.z,full);
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      uniform sampler2D atlas404;
      uniform vec4 colours404[10];
      varying vec3 surface,eye;
      varying vec4 blend;
      varying vec3 phase;
      vec4 lakeTile(float i,vec2 p){
        vec2 cell=vec2(mod(i,2.),5.-floor(.5*i));
        vec2 tc=clamp(p,vec2(.012,.022),vec2(.988,.978));
        vec4 ink=texture2D(atlas404,(cell+tc)/vec2(2.,6.),-.39);
        ink.rgb*=ink.rgb;
        return ink;
      }
      void main(){
        if(phase.y<.003)discard;
        vec3 n=normalize(surface);
        float d=max(1.001,length(eye));
        vec3 front=normalize(eye+vec3(.00001,0.,.00001));
        vec3 right=normalize(vec3(front.z,0.,-front.x));
        vec3 up=cross(front,right);
        // Perspective projection onto the tangent disc of the ellipsoid.
        // Independent chief-ray offsets at the skyline, hall, shore and
        // reflection prevent the whole image sliding with the observer.
        float z=dot(front,n);
        vec2 q=vec2(dot(n,right),dot(n,up))*sqrt(d*d-1.)/max(.001,d-z);
        float rr=dot(q,q),r=sqrt(rr);
        vec2 p=q*(.924+.076*rr);
        vec2 parallax=vec2(front.x,.53*front.y)*smoothstep(.05,.46,abs(front.z)+abs(front.x));
        float quiet=blend.w,t=phase.x*(1.-quiet);
        // The far cloud bank moves independently of the buildings. Close
        // haze drifts in the opposite direction, in front of the colonnades.
        vec2 uv=p+vec2(.0035*sin(t*.41),.003*sin(.57*t))*(1.-quiet);
        float horizon=-.244+.053*parallax.y;
        float y=uv.y-horizon,below=max(0.,-y);
        float rough=smoothstep(.002,.21,below);
        float swell=.66*sin(13.*p.x-.83*t)+.38*sin(7.*p.x+1.23*t);
        float ripple=sin(81.*y-2.14*t+2.7*swell);
        float fine=sin(197.*y+1.81*t+.57*sin(23.*p.x+1.27*t)+ripple);
        fine*=1.-smoothstep(.008,.034,fwidth(y));
        vec2 rippleUV=rough*vec2(.018*ripple+.007*fine,.013*fine+.009*ripple+.006*swell);
        vec2 view=vec2(uv.x,abs(y))+rippleUV;
        vec2 mid=vec2(.5,.148)+view*vec2(.476,.901)+vec2(.105*parallax.x,-.042*parallax.y);
        vec2 farUV=vec2(.5,.195)+view*vec2(.34,.758)+.032*parallax;
        farUV+=vec2(.116*sin(.166*t),.016*sin(.241*t));
        vec3 sky=lakeTile(10.,farUV).rgb;
        vec2 cloudUV=vec2(.52,.62)+view*vec2(.373,.318)+.061*parallax;
        cloudUV+=vec2(-.102*sin(.278*t),.048*cos(.351*t));
        float mist=smoothstep(.07,.68,lakeTile(10.,cloudUV).r);
        // Light spreads out from the aureole as the next shore appears.
        float spread=blend.z*1.58-.23-.58*r;
        float mixVal=smoothstep(-.22,.76,spread);
        vec4 light=mix(colours404[int(blend.x+.5)],colours404[int(blend.y+.5)],mixVal);
        vec3 hue=light.rgb;
        vec2 source=(mid-vec2(.5,light.w))*vec2(2.4,1.);
        float scale=length(source);
        float halo=exp(-10.*scale*scale);
        float haze=1.-smoothstep(.028,.47,abs(y));
        vec3 c=mix(hue*.695+sky*.296,sky*.707+vec3(.27,.166,.1),smoothstep(.08,.56,sky.r));
        c+=vec3(1.,.618,.22)*(.52*halo+.089*haze+.091*mist);
        float alpha=.295+.301*mist+.171*haze+.219*halo;
        // The subject, roofs and garden occupy the most legible plane.
        // Keep the open arches transparent instead of filling the sky.
        vec4 city=lakeTile(blend.x,mid);
        if(blend.z>.001)city=mix(city,lakeTile(blend.y,mid),mixVal);
        float cityMask=city.a*smoothstep(.0,.061,min(mid.x,1.-mid.x));
        float shrine=1.-smoothstep(.168,.466,length(source*vec2(1.,.56)));
        city.rgb=max(vec3(0.),city.rgb*(1.291+.117*hue)-.052);
        c=mix(c,city.rgb,cityMask);
        alpha=mix(alpha,.929+.055*shrine,cityMask);
        // Soft radial shafts cross the narrow ring around the head.
        // Attenuation by the relief keeps the face and gilding readable.
        vec3 gold=vec3(1.22,.722,.238);
        float phaseA=.5+.5*sin(1.21*t+light.w*13.);
        if(scale>.035&&scale<.58){
          float angle=atan(source.y,source.x);
          float rays=.49+.291*sin(17.*angle+.587*t)+.182*sin(36.*angle-.482*t);
          float sheen=pow(.5+.5*cos(4.*angle-.75*t),4.);
          float wheel=exp(-87.*abs(scale-.104-.004*sin(t*.937)));
          float beam=smoothstep(.052,.111,scale)*(1.-smoothstep(.12,.58,scale));
          c+=gold*(wheel*(.35+.362*phaseA+.48*sheen)+beam*rays*(.842-.677*cityMask));
          c+=vec3(1.,.766,.349)*sheen*exp(-9.*abs(scale-.164))*beam*(.83-.696*cityMask);
        }
        if(blend.z>.001)c+=gold*(.132*exp(-38.*pow(abs(spread-.217),2.)));
        // Two slow, curling wakes veil the base of the shore.
        float veil=mist*exp(-14.*abs(y-.107-.043*swell))*(1.-.76*shrine);
        float drift=p.x+.094*t;
        float scroll=.5+.5*cos(8.*drift+2.1*sin(4.72*drift+.131*t));
        float wisp=.121+.081*scroll+.035*sin(14.*drift+.54*t);
        float silk=exp(-13.*abs(y-wisp));
        float lace=exp(-47.*abs(y-wisp+.032+.021*swell));
        float billow=(.46*silk+.29*lace)*scroll*mix(.194,1.,smoothstep(.067,.35,abs(uv.x)));
        c=mix(c,mix(vec3(.93,.679,.456),vec3(.541,.817,1.087),scroll),billow+.261*veil);
        alpha*=1.-.184*billow;
        if(y<0.){
          vec3 water=mix(vec3(.018,.392,.528),hue,.233);
          c=mix(c*vec3(.803,.892,.966),water,.171+.426*rough);
          float wake=exp(-13.*abs(p.x+.043*parallax.x+.057*swell));
          float lightPath=pow(max(0.,.61*ripple+.38*fine),3.);
          // A very shallow circle spreading across the water in front of
          // the steps, compressed by perspective. Its edges feather away.
          vec2 pebble=vec2(uv.x,y+.24+.005*swell);
          float ring=length(pebble*vec2(.91,2.96));
          float wave=fract(.279*t),crest=ring-.59*wave+.012*swell;
          float caustic=(exp(-107.*abs(crest))+.329*exp(-52.*abs(crest+.054)))
                        *sin(3.14159265*wave)*rough;
          c+=vec3(1.,.831,.497)*caustic*(.46+.23*fine);
          c+=gold*(lightPath*(.524+2.38*wake)+.242*exp(57.*y)+.219*wake);
          alpha=mix(alpha,.787+.092*mist+.068*wake+.049*lightPath,rough);
        }
        // Nearby lotus tips drift a little farther than the shore.
        vec2 edge=p*vec2(.549,.492)+vec2(.5,.413)+parallax*vec2(.206,.095);
        edge+=vec2(.016*sin(t*.6),.013*sin(.93*t+11.*p.x))*(1.-quiet);
        vec4 shore=lakeTile(11.,edge);
        float pad=shore.a*smoothstep(-.032,.064,edge.y);
        c=mix(c,shore.rgb*1.158,pad);
        alpha=mix(alpha,.924,pad);
        // No reflective shell. Twilight thins to clear air first at the
        // sides, then between the lotus tips and the moving reflections.
        float margin=r+.037*swell+.09*(.49-mist);
        float airy=1.-smoothstep(.536,.964,margin);
        float relief=1.-smoothstep(.691,.973,margin);
        float presence=mix(airy,relief,max(cityMask*(1.-.681*rough),pad));
        alpha*=phase.y*presence;
        if(alpha<.002)discard;
        c+=gold*(1.-phase.z)*.41;
        gl_FragColor=vec4(c,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  // A manual turn starts a new interval. The flower timer runs separately
  // so the scenery keeps changing while the viewer lingers.
  function paint(e,t,i){
    if(!reduceMotion&&t>=e.changeAt&&e.age<e.life-4)step(e,t);
    const k=reduceMotion||e.previous===e.direction?1:Math.min(1,Math.max(0,(t-e.transition)/.66));
    // A settled view needs just one hall sample per fragment.
    selection.setXYZW(i,k===1?e.direction:e.previous,e.direction,k===1?0:k*k*(3-2*k),+!!reduceMotion);
    selection.needsUpdate=true;
  }
  function step(e,t){
    e.previous=e.direction;e.direction=(e.direction+1)%directions404.length;
    e.changeAt=t+5.82;e.transition=t;
  }
  return {g,material,paint,step};
}
