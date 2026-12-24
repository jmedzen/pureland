// 是寶蓋中映現十方佛國. The land appears in the air below its canopy. It is
// larger than the canopy, clear at its border and firm at its heart. What is
// nearer than the canopy in the land stands in front of it here as well.
function landScenes410(T){
  const S=landStage410,K=landKit410;
  const pack=new T.Vector4(),blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true;
  const uniforms={image:{value:blank},range:{value:blank},before:{value:blank},map:{value:new T.Vector4()},was:{value:new T.Vector4()},
    lens:{value:new T.Vector4()},at:{value:new T.Vector3()},side:{value:new T.Vector3()},rise:{value:new T.Vector3()},
    state:{value:new T.Vector4()},...K.uniforms};
  // The picture is wider than the land, to hold the light that leaves it.
  const HALO=1.46;
  const vertexShader=`
    uniform vec3 at,side,rise;varying vec2 q;varying vec4 clip;
    void main(){
      q=position.xy*${HALO};
      gl_Position=clip=projectionMatrix*viewMatrix*vec4(at+side*position.x+rise*position.y,1.);
    }`;
  const fragment=firm=>K.air+`
    uniform sampler2D image,range,before;uniform vec4 map,was,lens,state;
    uniform mat4 projectionMatrix;
    varying vec2 q;varying vec4 clip;
    // One ring of fine threads of light, each with its own length.
    float threads(float a,float n,float out1,float seed){
      float x=(a/6.28318+.5)*n,i=floor(x),f=fract(x)-.5;
      float h=hash410(vec2(mod(i,n),seed)),l=mix(.05,.40,h*h)*(.82+.18*sin(time410*.7+h*40.));
      return (.35+.65*h)*exp(-f*f*(22.+70.*h)*(1.+2.*out1/l))*exp(-1.6*out1/l);
    }
    void main(){
      vec2 uv=map.xy+q*map.zw;
      vec4 c=vec4(0.);
      bool inside=max(abs(uv.x*2./state.z-1.),abs(uv.y*2./state.w-1.))<=1.;
      if(inside)c=texture2D(image,uv);
      float r=length(q),turn=state.y,gone=border410(q);
      if(turn<1.){
        // The next land opens outwards from the Buddha's light.
        float wave=turn*1.75-.35-r+.03*cos(9.*atan(q.x,q.y)+2.*time410);
        vec4 old=texture2D(before,clamp(was.xy+q*was.zw,0.,1.));
        c=mix(old,c,smoothstep(-.05,.16,wave));
        c.rgb+=glow410*(1.5*exp(-90.*wave*wave)+.5*exp(-9.*wave*wave))*c.a*(1.-turn*turn);
      }
      // The border of another world. Inside it everything stays firm. At
      // its rim the land turns to pure light, which leaves in fine threads
      // of the five colours: no drawn line, and nothing like mist.
      vec3 white=mix(glow410,vec3(.98,1.12,1.30),.84);
      float out1=max(0.,gone-1.),a=atan(q.x,-q.y+.0001);
      vec3 five=.70+.30*cos(6.28318*(a*.9549+out1*1.6+.02*time410+vec3(0.,.33,.67)));
      vec3 light=mix(white,five*white*1.25,.18+.60*smoothstep(0.,.10,out1))*2.5;
      c.rgb=mix(c.rgb,light*c.a,.72*pow(smoothstep(.84,.99,gone),3.));
      c*=1.-smoothstep(.950,.998,gone);
      float ray=threads(a,83.,out1,3.)+.75*threads(a+.01,199.,out1,11.);
      float near1=gone<1.?mix(.62,.92,smoothstep(1.,.95,gone)):.62*exp(-out1*24.);
      float veil=clamp(near1*(.62+.38*min(1.,ray*1.3))+.60*ray*smoothstep(0.,.03,out1),0.,1.);
      veil*=step(.94,gone)*(1.-smoothstep(1.16,1.42,r))*smoothstep(0.,.5,open410);
      c+=vec4(light*veil,veil*.82)*(1.-c.a);
      c*=state.x;
      if(${firm?'c.a<.55||gone>1.':'c.a<.003'})discard;
      // Depth of the land in the visitor's own metres. Behind the canopy it
      // is gathered into the canopy's own shade, so that no leaf or wall
      // beyond it cuts into a far horizon.
      float z=inside&&gone<1.02?texture2D(range,uv).r:1.;
      float far=lens.x*lens.y/max(1.e-4,lens.y-z*(lens.y-lens.x))/lens.z;
      float D=clip.w,delta=far-D;
      // Deeper under the canopy, so that its far petals show as well. Lower
      // down the land comes forward, clear of the leaves of its own tree.
      float R=lens.w,up=smoothstep(.40,.58,q.y),deep=mix(.20,.42,up);
      delta=delta>0.?deep*R*(1.-exp(-delta/(deep*2.4*R)))-.62*R*(1.-up):max(delta-.62*R*(1.-up),-.72*D);
      float w=max(.07,D+delta);
      gl_FragDepth=clamp(.5+.5*(projectionMatrix[2][2]*(-w)+projectionMatrix[3][2])/w,0.,1.);
      gl_FragColor=c;
      ${firm?'':'#include <tonemapping_fragment>\n      #include <colorspace_fragment>'}
    }`;
  const g=new T.PlaneGeometry(2,2);
  const make=firm=>{
    const m=new T.ShaderMaterial({name:firm?'蓋中佛國 · 實處':'蓋中佛國 · 映現',uniforms,vertexShader,fragmentShader:fragment(firm),
      transparent:true,depthTest:true,depthWrite:firm,colorWrite:!firm,side:T.DoubleSide,
      blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor});
    m.forceSinglePass=true;
    const o=new T.Mesh(g,m);o.layers.set(1);o.frustumCulled=false;o.renderOrder=firm?9.05:9;return o;
  };
  const mesh=make(false),firm=make(true);
  mesh.name='寶蓋 · 十方佛國';mesh.visible=false;mesh.add(firm);
  const at=new T.Vector3();
  let live=-1,serial=0;
  function mapping(r,out,hx,hy){
    // Flower coordinates to the picture held in one target.
    const {rect,uv}=r,w=rect.x1-rect.x0,h=rect.y1-rect.y0;
    return out.set((rect.cx-rect.x0)/w*uv[0],(rect.cy-rect.y0)/h*uv[1],rect.hx/w*uv[0],rect.hy/h*uv[1]);
  }
  function step(e,t){
    e.previous=e.direction;e.direction=(e.direction+1)%directions404.length;
    e.changeAt=t+9.6;e.transition=t;
  }
  // The first land while its canopy is still opening, and each next one a moment early.
  function ahead(e){S.ahead(e.direction);}
  function paint(e,t,camera,presence,full){
    if(!reduceMotion&&t>=e.changeAt-1.6&&e.age<e.life-5.6)S.ahead((e.direction+1)%directions404.length);
    if(!reduceMotion&&t>=e.changeAt&&e.age<e.life-4)step(e,t);
    if(live!==e.direction||serial!==e.serial){
      // Keep the last picture of the land that is leaving.
      if(serial===e.serial&&live>=0){S.swap();uniforms.before.value=S.previous.texture;uniforms.was.value.copy(uniforms.map.value);}
      else e.transition=-99;
      live=e.direction;serial=e.serial;
    }
    const k=reduceMotion?1:Math.min(1,Math.max(0,(t-e.transition)/1.35));
    const r=S.render({at:e.lens,yaw:e.face,R:e.r,land:e.direction},t,camera,reduceMotion?1:full);
    if(!r){mesh.visible=false;return;}
    uniforms.image.value=r.target.texture;uniforms.range.value=r.target.depthTexture;
    mapping(r,uniforms.map.value);
    uniforms.lens.value.set(r.near,r.far,r.k,e.r);
    uniforms.state.value.set(presence,k,r.uv[0],r.uv[1]);
    uniforms.at.value.copy(e.lens);
    const m=camera.matrixWorld.elements,W=S.WIDE*e.r*HALO,H=S.TALL*e.r*HALO;
    uniforms.side.value.set(m[0],m[1],m[2]).multiplyScalar(W);uniforms.rise.value.set(m[4],m[5],m[6]).multiplyScalar(H);
    mesh.visible=true;
  }
  return {mesh,paint,step,ahead};
}
