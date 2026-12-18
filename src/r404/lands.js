// 《觀經》第四觀，十方佛國亦於中現。The viewing order, individual
// buildings and colours are artistic interpretations, not named pure lands.
// One optical volume for each visible crown. The aperture, strands and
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
    transparent:true,depthWrite:true,depthTest:true,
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
        float still=blend.w,t=phase.x*(1.-still);
        vec2 uv=p+vec2(.007*sin(t*.33),.004*cos(.43*t))*(1.-still);
        float horizon=-.239+.063*parallax.y;
        float y=uv.y-horizon,below=max(0.,-y);
        float ripple=sin(219.*y+.67*sin(18.*p.x-2.47*t)+t*.784)+.56*sin(93.*y-3.22*t+2.41*cos(p.x*6.-t));
        float rough=smoothstep(0.,.2,below);
        vec2 rip=rough*vec2(ripple*.013,ripple*.016+.008*sin(128.*y+1.6*t));
        vec2 view=vec2(uv.x,abs(y))+rip;
        vec2 mid=vec2(.5,.151)+view*vec2(.506,.969)+vec2(.131*parallax.x,-.039*parallax.y);
        vec2 farUV=vec2(.505,.189)+view*vec2(.437,.781)+.039*parallax+vec2(.048*sin(.11*t),0.);
        vec3 sky=lakeTile(10.,farUV).rgb;
        // An expanding wave of coloured light reveals the next shore.
        // Outside a turn this falls back to one lookup for the architecture.
        float spread=blend.z*1.58-.23-.58*r;
        float mixVal=smoothstep(-.22,.76,spread);
        vec4 light=mix(colours404[int(blend.x+.5)],colours404[int(blend.y+.5)],mixVal);
        vec3 hue=light.rgb;
        float haze=1.-smoothstep(.07,.65,abs(y));
        float cloudy=smoothstep(.09,.72,sky.r);
        vec3 c=mix(hue*.66+sky*.33,sky*.73+vec3(.31,.17,.10),cloudy);
        c=mix(c,hue*.225+vec3(.75,.56,.352),.23*haze);
        vec4 city=lakeTile(blend.x,mid);
        if(blend.z>.001)city=mix(city,lakeTile(blend.y,mid),mixVal);
        float air=smoothstep(.0,.065,min(mid.x,1.-mid.x));
        city.rgb=max(vec3(0.),city.rgb*(1.191+.062*hue)-.023);
        c=mix(c,city.rgb,city.a*air);
        vec2 source=(mid-vec2(.5,light.w))*vec2(2.4,1.);
        float scale=length(source);
        if(scale>.043&&scale<.491){
          float angle=atan(source.y,source.x);
          float veil=.61+.2*sin(19.*angle+.25*t)+.16*sin(31.*angle-.36*t);
          float wheel=exp(-114.*abs(scale-.101-.004*sin(t*.855)));
          float beam=smoothstep(.048,.106,scale)*(1.-smoothstep(.126,.49,scale));
          c+=vec3(1.,.634,.172)*(.49*wheel+beam*veil*(.347-.266*city.a));
        }
        if(blend.z>.001)c+=vec3(1.,.657,.245)*(.16*exp(-39.*pow(abs(spread-.22),2.)));
        if(y<0.){
          vec3 water=mix(vec3(.037,.39,.455),hue,.32);
          c=mix(c*vec3(.808,.892,.942),water,.16+.34*rough);
          c+=vec3(1.,.72,.31)*(pow(max(0.,ripple*.665),8.)*.34+.24*exp(61.*y));
        }
        vec2 edge=uv*vec2(.57,.526)+vec2(.5,.49)+parallax*vec2(.248,.134);
        edge.y+=.008*sin(.913*t+13.*p.x);
        vec4 shore=lakeTile(11.,edge);
        c=mix(c,shore.rgb,shore.a*smoothstep(-.02,.085,edge.y));
        // A thin meniscus catches the upper fringe and gold seams. Keep
        // most of the contrast in the centre, with no fullscreen bloom.
        float rim=smoothstep(.71,1.,r);
        vec3 rimTone=mix(vec3(.36,1.,.943),vec3(1.28,.684,.182),.5+.5*sin(10.*p.x-8.*p.y+.31*t));
        c+=.112*rim*rimTone;
        c+=vec3(1.12,.889,.43)*exp(-180.*abs(r-.966));
        float highlight=exp(-59.*abs(r-.866))*smoothstep(.22,.81,-p.x+p.y);
        c+=vec3(.631,.773,.873)*highlight*.51;
        float alpha=phase.y*(.983-.37*rim);
        c+=rimTone*(1.-phase.z)*.53;
        gl_FragColor=vec4(c,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  // Dwell on each scene. A tap or the interaction key steps through all ten
  // immediately, then grants a new dwell. The canopy's lifetime is unchanged.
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
