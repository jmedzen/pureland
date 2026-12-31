// The seated figure uses the original sculpt's vertices, folds and face map.
// The light, materials and depth pass belong to this flower alone. Switching
// templates in the sanctuary must never recolour or hide the manifestation.
function lotusRadiance407(T,source){
  const root=new T.Group();
  root.name='七寶池 · 寶蓮放光，光中現佛';
  root.visible=false;
  scene.add(root);
  // x = motion in seconds, y = light rising, z = figure, w = return light.
  const phase=new T.Vector4(),hue=new T.Color(),power={value:0};
  const uniforms={uPhase407:{value:phase},uHue407:{value:hue},uPower407:power};
  const common=`
    uniform vec4 uPhase407;
    uniform vec3 uHue407;
    uniform float uPower407;
  `;
  function mount(name,geometry,material,order){
    const m=new T.Mesh(geometry,material);
    m.name=name;m.renderOrder=order;
    root.add(m);return m;
  }
  const getDetailed=()=>source.geometry;
  const gold=HOLY_KIT.holyMat({...HOLY_KIT.BUDDHA_COL,
    robe:'#a84264',hair:'#514184',face:'#ffd17e',skin:'#ffd17e',
    orn:'#ffe6b0',spark:.77,opacity:.965});
  gold.uniforms.uRed.value.w=.44;
  gold.name='紫金色 · 袈裟與金身';
  Object.assign(gold.uniforms,uniforms);
  // Keep the minute shadows under the lids and lip, the painted urna and
  // the figure's own cloth normals. Violet metal is visible in half shade,
  // warm gold on the lit planes. Resolve the entire silhouette in light
  // before disclosing detail so a rising ray never cuts across the face.
  const marker='col *= pfS;';
  if(!gold.fragmentShader.includes(marker))throw Error('缺少金身明暗層');
  gold.fragmentShader=common+gold.fragmentShader.replace(marker,`
    float value407=dot(max(col,vec3(0.)),vec3(.23,.666,.104));
    float cloth407=is(p,6.)?1.-skinW:(is(p,0.)||is(p,7.)||is(p,8.)?1.:0.);
    vec3 shade407=mix(vec3(.264,.078,.148),vec3(.202,.074,.207),cloth407);
    vec3 mid407=mix(vec3(1.089,.526,.143),vec3(.977,.394,.264),cloth407);
    vec3 sunny407=mix(vec3(1.63,1.134,.597),vec3(1.42,.693,.247),cloth407);
    float key407=dot(nf,normalize(vec3(-.703,.555,.483)));
    float fill407=dot(nf,normalize(vec3(.913,.171,-.371)));
    float silk407=value407+.185*cloth407*(.31+max(.0,key407));
    vec3 cast407=mix(shade407,mid407,smoothstep(.094,.677,silk407));
    cast407=mix(cast407,sunny407,smoothstep(.541,1.126,value407));
    cast407*=.723+.37*value407+.143*key407;
    // A warm elongated glint along the carved folds and a cool reflection
    // on the far shoulder. The two shift independently around the flower.
    vec3 bounce407=reflect(-Vv,nf);
    float sky407=pow(max(.0,dot(bounce407,normalize(vec3(.282,.779,.586)))),6.);
    float gleam407=pow(max(.0,1.-abs(bounce407.x+.472)),9.);
    cast407+=vec3(1.,.617,.311)*(.316*sky407+.215*gleam407)*(.54+.68*cloth407);
    cast407+=vec3(.319,.397,.77)*(.166*max(0.,fill407));
    float ink407=max(urna,max(eyeM,mark));
    if(!is(p,2.)&&!is(p,3.)&&!is(p,5.))
      col=mix(col,cast407,.894*(1.-clamp(ink407,0.,1.)));
    float contour407=pow(max(0.,1.-abs(dot(nf,Vv))),2.);
    vec3 light407=mix(uHue407,vec3(1.,.671,.236),.54);
    col+=light407*contour407*(.312+.41*uPhase407.w);
    col+=pow(max(dot(normalize(Lk+Vv),nf),.0),39.)*vec3(.72,.512,.255)*(.14+.49*uPhase407.w);
    float mist407=(1.-smoothstep(.18,1.,uPhase407.z));
    col=mix(col,light407*(1.19+.41*contour407)+vec3(.433,.261,.174),mist407*.869);
    col *= pfS;`);
  // Exact matching geometry in the prepass removes back surfaces of the
  // translucent robe. The prepass is disabled along with the last trace.
  const depth=mount('蓮華化佛 · 深度',getDetailed(),new T.MeshBasicMaterial({
    transparent:true,colorWrite:false,depthWrite:true,polygonOffset:true,
    polygonOffsetFactor:2,polygonOffsetUnits:32
  }),6.7);
  const body=mount('蓮華化佛 · 紫金身',getDetailed(),gold,6.8);

  // A pair of shallow convex aureoles, fixed to the sculpture's local back.
  // The two rims separate in profile. Their facets, veins and fine pearl
  // strings are filtered in screen pixels instead of adding tiny meshes.
  const globe=new T.SphereGeometry(1,LOW?32:64,LOW?20:36);
  function aureole(head){
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms,
      defines:head?{HEAD407:1}:{},
      vertexShader:`
        varying vec3 disc407;
        varying float rear407;
        void main(){
          disc407=position;
          rear407=dot(normalize(cameraPosition-modelMatrix[3].xyz),normalize(modelMatrix[2].xyz));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:common+`
        varying vec3 disc407;
        varying float rear407;
        float line407(float v,float width,float aa){
          return (1.-smoothstep(max(0.,width-aa),width+aa,abs(v)))*min(1.,1.41*width/aa);
        }
        void main(){
          vec2 v=disc407.xy;
          float r=length(v);
          float a=atan(v.x,v.y+.000001);
          float aa=clamp(length(fwidth(v)),.00072,.12);
          float t=uPhase407.x;
          #ifdef HEAD407
            float folds=12.,R=.662;
            vec3 heart=vec3(1.272,.773,.205);
            float opacity=.87;
          #else
            float folds=18.,R=.68;
            vec3 heart=mix(vec3(.093,.171,.398),uHue407,.103);
            float opacity=.917;
          #endif
          float haze=1.-smoothstep(.63,.998,r);
          float fan=.5+.5*cos(folds*a);
          float point=R+.084+.111*pow(fan,.73);
          float scallop=line407(point-r,.0038,aa*1.41)+.64*line407(point-r-.024,.0027,aa*1.3);
          float seam=line407(r-R,.0064,aa)+.59*line407(r-R+.026,.0033,aa);
          float pulse=.53+.47*cos(4.*a-.73*t+.19*sin(a*7.));
          float ray=pow(fan,6.)*(.23+.77*pulse);
          float veil=smoothstep(.193,.68,r)*(1.-smoothstep(point-.173,point+.034,r));
          float petal=(.24+.59*fan+.54*ray)*veil;
          // Alternating petals open out of the gold rim. The inner, finer
          // whorl is offset by half a petal. Fade before aliasing at range.
          float vein=line407(r-(R-.154+.106*sqrt(1.-fan)),.0036,aa);
          float spine=line407(r-(R-.126+.285*fan),.0038,aa*1.25);
          float drop=length(vec2(r-R-.045,.037*sin(folds*a)));
          float chain=1.-smoothstep(.006,.014+aa,drop);
          float fine=1.-smoothstep(.019,.061,aa);
          float lace=(.85*scallop+.87*seam+.72*chain+.54*vein+.51*spine)*fine;
          float halo=exp(-19.*abs(r-R));
          vec3 pale=mix(uHue407,vec3(1.,.785,.424),.59);
          vec3 field=mix(heart,pale,.48*smoothstep(.527,.796,r));
          vec3 edges=vec3(2.279,1.427,.51)*(.82+.38*pulse);
          float spill=uPhase407.w;
          vec3 color=field*(.84+.55*petal)+edges*(.129*halo+.065*ray+lace)*(.57+.54*spill);
          color+=pale*spill*(.127*petal+.086*halo);
          float alpha=opacity*(1.-smoothstep(.583,.832,r))+.24*halo+.376*petal+.93*lace;
          float rise=uPower407*smoothstep(.06,.96,uPhase407.z);
          // When circling the back, the gold rim remains but the light
          // between its threads thins, revealing the back of the robe.
          float side=smoothstep(-.16,.28,rear407);
          float coat=min(.972,alpha)*rise*haze*mix(.082+.40*lace,1.,side);
          if(coat<.018)discard;
          gl_FragColor=vec4(color,coat);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const m=mount(head?'眉間 · 項光':'金縷蓮瓣 · 身光',globe,material,head?4.36:4.31);
    if(head){m.position.set(0,.779,-.174);m.scale.set(.358,.358,.023);}
    else{m.position.set(0,.461,-.241);m.scale.set(.837,.872,.063);}
    return m;
  }
  const mandorla=aureole(false),nimbus=aureole(true);
  // The transparent halo has no hard edge. Give the portrait lens only
  // its bright interior as a focal surface, leaving background buildings
  // seen through the outer filigree at their real optical depth.
  const core=mount('身光 · 焦面',new T.CircleGeometry(.69,50),depth.material,4.68);
  core.position.copy(mandorla.position);core.scale.copy(mandorla.scale);

  // Integrate the glowing heart and the rising flower light along the ray
  // through a unit sphere. The camera can circle it or look straight down.
  // No screen-wide pass, depth texture, camera-facing quad or bloom change.
  const mist=mount('寶華本色 · 蓮心光',globe,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 vPoint407,vEye407;
      void main(){
        vec3 eye=cameraPosition-modelMatrix[3].xyz;
        mat3 b=mat3(modelMatrix);
        vEye407=(eye*b)/vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2]));
        vPoint407=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:common+`
      varying vec3 vPoint407,vEye407;
      void main(){
        vec3 ray=normalize(vPoint407-vEye407);
        float span=max(0.,-2.*dot(ray,vPoint407));
        vec3 scatter=vec3(0.);
        float rise=uPhase407.y;
        const int steps=${LOW?4:7};
        for(int i=0;i<steps;i++){
          vec3 p=vPoint407+ray*span*(float(i)+.5)/float(steps);
          float h=p.y+.54;
          float rho=dot(p.xz,p.xz);
          float reach=1.-smoothstep(.01+1.13*rise,.39+1.25*rise,h);
          float cone=.076+.242*max(0.,h);
          float fan=exp(-rho/cone)*max(0.,1.-dot(p,p));
          float heart=exp(-rho*9.-h*h*18.);
          float veil=fan*reach*smoothstep(-.38,-.15,h);
          scatter+=uHue407*(heart*(1.38-.974*uPhase407.z)+veil*(1.22-1.05*uPhase407.z));
          scatter+=vec3(1.21,.661,.194)*veil*(.094+.063*uPhase407.w);
        }
        gl_FragColor=vec4(scatter,span*uPower407/float(steps));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }),4.13);
  mist.position.set(0,.373,0);mist.scale.set(.885,1.083,.885);

  // Split the lotus filament light into narrow, gently curving ribbons.
  // One indexed draw, including the travelling lights at their tips.
  const xyz=[],indices=[],count=LOW?26:52,steps=LOW?10:16;
  for(let i=0;i<count;i++){
    for(let j=0;j<=steps;j++){
      const k=xyz.length/3;
      xyz.push(-1,j/steps,i,1,j/steps,i);
      if(j)indices.push(k-2,k-1,k,k-1,k,k+1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(indices);
  g.boundingSphere=new T.Sphere(new T.Vector3(0,.477,0),1.55);
  const rays=mount('寶蓮放光 · 金蕊',g,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:common+`
      varying vec4 fine407;
      void main(){
        float i=position.z,h=position.y,t=uPhase407.x;
        float seed=fract(.45121+i*.618034);
        float a=6.283185*i/${count}.+.26*seed;
        float longRay=step(.58,seed);
        float arch=sin(3.14159*h);
        float curve=.26*sin(a*2.+.51*t)*arch;

        float r=.103+seed*.157+(.31+.191*seed)*arch+.262*h+.047*curve;
        float y=-.147+h*(.81+.56*seed+.391*longRay)+.094*arch;
        float width=.028+.053*seed+.021*arch;
        float spin=a+curve+.113*h+position.x*width;
        vec3 q=vec3(sin(spin)*r,y,cos(spin)*r);
        fine407=vec4(position.x,h,seed,q.z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
      }`,
    fragmentShader:common+`
      varying vec4 fine407;
      void main(){
        float s=fine407.y,r=fine407.z;
        float x=abs(fine407.x);
        float rise=1.-smoothstep(uPhase407.y-.21,uPhase407.y+.093,s);
        float life=fract(.089*uPhase407.x+1.96*r);
        float bead=exp(-pow(78.*abs(s-life),2.)-17.*x*x);
        float thread=(.237*exp(-4.*x*x)+.356*exp(-57.*x*x));
        float veil=(1.-smoothstep(.417,1.,s))*smoothstep(0.,.054,s);
        float front=1.-.84*smoothstep(.04,.39,fine407.w)*smoothstep(.075,.56,s)*uPhase407.z;
        float strength=(thread*(4.13-2.81*uPhase407.z)+bead*6.826)*(.261+.739*r);
        vec3 c=mix(uHue407,vec3(1.87,1.094,.432),r*.64+.32*uPhase407.w);
        gl_FragColor=vec4(c,strength*rise*veil*front*uPower407);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }),4.51);
  rays.material.forceSinglePass=true;

  // R435. When the visitor's own Amitabha is enthroned, it is he who appears in
  // the flower: the same statue and the same painting, turned to violet gold.
  let own=null;
  function enthroned(){
    const statue=typeof holy==='undefined'?null:holy.find(h=>h.key==='buddha')?.body,map=statue?.material?.uniforms?.uMap?.value;
    if(!map)return null;
    if(own?.map===map)return own;
    own?.material.dispose();
    const material=new T.ShaderMaterial({
      name:'紫金色 · 彩塑金身',transparent:true,depthWrite:false,
      uniforms:{...shared,...uniforms,uMap:{value:map},uLit435:{value:1}},
      vertexShader:`
        varying vec2 st;varying vec3 n4,e4;varying float h4;
        void main(){
          vec4 w=modelMatrix*vec4(position,1.);
          st=uv;h4=position.y;n4=mat3(modelMatrix)*normal;e4=cameraPosition-w.xyz;
          gl_Position=projectionMatrix*viewMatrix*w;
        }`,
      fragmentShader:common+aurum411+`
        uniform sampler2D uMap;uniform float uLit435;
        varying vec2 st;varying vec3 n4,e4;varying float h4;
        void main(){
          vec3 c=texture2D(uMap,st).rgb,N=normalize(n4),V=normalize(e4);
          if(dot(N,V)<0.)N=-N;
          float y=dot(c,vec3(.25,.65,.1)),rim=pow(1.-max(0.,dot(N,V)),2.6);
          float key=.5+.5*dot(N,normalize(vec3(-.36,.62,.71)+V*.35));
          // Skin and robe stay as painted; polished gold lies over them, with
          // violet gathering where the folds turn away from the light.
          vec3 gold=auric411(.14+.62*studio411(reflect(-V,N),.42)*(.35+.65*key));
          vec3 violet=mix(vec3(.62,.24,.62),uHue407,.25);
          vec3 col=c*(.66+.80*key)+violet*(.2*(1.-key)+.05);
          col=mix(col,gold*(.42+1.3*y),.34*smoothstep(.06,.4,y));
          col+=mix(uHue407,vec3(1.,.76,.42),.55)*rim*(.42+.5*uPhase407.w);
          float mist=1.-smoothstep(.18,1.,uPhase407.z);
          col=mix(col,mix(uHue407,vec3(1.,.8,.5),.5)*(1.25+.4*rim)+.2,mist*.87);
          gl_FragColor=vec4(col,uLit435);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    return own={map,material,geometry:statue.geometry};
  }
  function draw(f,yaw,base,height,seconds,lit,rise,formed,returning){
    root.visible=lit>.0008;
    root.position.set(f.x,base,f.z);root.rotation.y=yaw;root.scale.setScalar(height);
    hue.set(LOTUS_KINDS[f.tone].light);power.value=lit;
    phase.set(reduceMotion?0:seconds,rise,formed,returning);
    gold.uniforms.uFade.value=lit*formed;
    gold.uniforms.uGlow.value=.962+.099*returning;
    mandorla.visible=nimbus.visible=formed>.06;
    const rear=(camera.position.x-f.x)*Math.sin(yaw)+(camera.position.z-f.z)*Math.cos(yaw)<0;
    mandorla.renderOrder=rear?7.32:4.31;
    nimbus.renderOrder=rear?7.27:4.36;
    core.visible=budget404.lens&&!rear&&formed*lit>.72;
    rays.visible=rise>.012;
    body.visible=depth.visible=lit*formed>.002;
    const statue=body.visible&&enthroned();
    if(statue){
      depth.geometry=body.geometry=statue.geometry;body.material=statue.material;
      statue.material.uniforms.uLit435.value=Math.min(1,lit*formed);
      depth.position.z=body.position.z=.02;
      mandorla.position.z=core.position.z=-.3;nimbus.position.set(0,.842,-.262);
    }else if(body.visible){
      if(source.geometry?.userData?.deferredGolden&&typeof statues404!=='undefined')statues404.ensureGolden?.();
      const detailed=getDetailed();
      if(body.material!==gold){
        body.material=gold;depth.position.z=body.position.z=0;
        mandorla.position.z=core.position.z=-.241;nimbus.position.set(0,.779,-.174);
      }
      const pixels=.5*renderer.domElement.height*Math.abs(camera.projectionMatrix.elements[5]);
      const range=camera.position.distanceTo(root.position)/height;
      const projected=pixels/Math.max(.1,range-.36);
      // Sharing the precomputed 37k index stream costs no extra vertices.
      // At macro range return to the full carving, with hysteresis.
      const threshold=body.geometry===detailed?680:825;
      const small=budget404.quick||projected<threshold;
      const next=small?distant406.reduced(detailed)||detailed:detailed;
      depth.geometry=body.geometry=next;
    }
  }
  function syncGolden(){
    if(body.material===gold)depth.geometry=body.geometry=getDetailed();
  }
  return {root,body,depth,phase,draw,syncGolden};
}
