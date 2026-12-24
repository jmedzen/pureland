// The metal, shell and cut stone sit on the very surface being walked.
// One projection for all three levels avoids shadow acne and thin geometry
// disappearing at a distance. Widths and border setbacks are in metres.
const lotusRoundel405=`
  float rule405(float x,float width,float aa){
    return (1.-smoothstep(max(.0,width-aa),width+aa,abs(x)))*min(1.,1.6*width/aa);
  }
  float disc405(float x,float aa){return 1.-smoothstep(-aa,aa,x);}
  vec2 fold405(float direction,float r,float n){
    float arc=6.2831853/n;
    float a=mod(direction+.5*arc,arc)-.5*arc;
    return vec2(r*cos(a),r*sin(a));
  }
  vec3 leaves405(vec3 field,vec2 q,float a,float b,float halfW,vec3 shell,vec3 gold,float aa){
    float t=clamp((q.x-a)/(b-a),.0,1.);
    float k=pow(max(.0,sin(t*3.14159)),.773);
    float w=k*halfW*(.58+.69*t);
    float rim=max(abs(q.y)-w,max(a-q.x,q.x-b));
    float rib=abs(q.y)/max(.005,w);
    vec3 nacre=shell*(.5+.31*k+.57*t-.18*rib);
    nacre+=vec3(.023,.085,.144)*(.5+.5*cos(10.*rib+t*4.));
    nacre+=vec3(.183,.159,.079)*smoothstep(.48,.95,t);
    float inlay=max(rule405(rim,.011,aa),rule405(q.y,.006*k+.001,aa)*.826);
    nacre=mix(nacre,gold,inlay);
    field=mix(field,nacre,disc405(rim,aa));
    return mix(field,gold,rule405(rim,.009,aa)*.94);
  }
  vec3 roundel405(vec2 p,vec3 field,vec3 gold,float aa){
    float r=length(p),a=atan(p.y,p.x+.00001);
    float band=cos(24.*a),lobe=cos(12.*a);
    float close=1.-smoothstep(.032,.136,aa);
    vec3 lake=vec3(.045,.46,.53),lapis=vec3(.085,.29,.82);
    vec3 petal=mix(vec3(.521,.927,.841),vec3(.924,.703,.351),.47-.47*lobe);
    float skirt=r-2.041-.046*band;
    float edge=r-2.252-.083*lobe;
    vec3 stone=mix(lake,lapis,.59-.32*lobe);
    vec3 s=mix(field,stone,disc405(edge,aa));
    vec2 seed=fold405(a,r,24.)-vec2(2.035,0.);
    float gem=length(seed*vec2(1.,.592));
    vec3 drop=mix(vec3(.053,.515,.514),vec3(.694,.111,.086),.5+.5*lobe);
    s=mix(s,drop*(.884+4.*max(.0,seed.y)),disc405(gem-.064,aa));
    float rim=max(rule405(gem-.067,.01,aa),rule405(skirt-.132,.011,aa));
    rim=max(rim,max(rule405(edge,.019,aa),rule405(edge-.071,.009,aa)));
    rim=max(rim,max(rule405(r-1.916,.021,aa),rule405(r-1.853,.009,aa)));
    vec2 outer=fold405(a,r,12.);
    vec2 middle=fold405(a+.2617994,r,12.);
    s=leaves405(s,middle,.582,1.746,.333,vec3(.047,.464,.456),gold,aa);
    s=leaves405(s,outer,.341,1.805,.287,petal,gold,aa);
    s=leaves405(s,middle,.277,.943,.129,vec3(.692,.294,.173),gold,aa);
    float heart=length(outer-vec2(.284,0.));
    s=mix(s,vec3(.977,.638,.158),disc405(heart-.043,aa));
    rim=max(rim,max(rule405(r-.377,.021,aa),rule405(r-.207,.013,aa)));
    s=mix(s,vec3(1.43,.626,.137)+.597*vec3(1.,.943,.677)*(.5+.5*cos(a*8.)),disc405(r-.194,aa));
    return mix(field,mix(s,gold,rim),close);
  }
`;

// Local illumination from the lantern, openings in the colonnade and warm
// returns from the gilt joists. Retain the existing path light and exposure.
const galleryLighting405=`
  vec3 room405(vec3 c,vec3 base,vec3 N,vec3 R,vec3 p,float metal,float lamp,
               float glass,float pearl,float nv,float grain,float flake,float roughness){
    vec3 q=vec3(-p.x,3.62-p.y,-p.z);
    float r2=dot(q,q);
    vec3 L=q*inversesqrt(max(.0001,r2));
    float nl=clamp(.33+.67*dot(L,N),0.,1.);
    float spread=1./(1.+.125*r2);
    float edge=1.-nv;
    float shadow=mix(.59,1.,smoothstep(.0,.54,p.y));
    float top=smoothstep(4.1,6.1,p.y);
    float frame=smoothstep(6.1,12.,max(abs(p.x),abs(p.z)));
    float window=smoothstep(-.096,.143,R.y)*(1.-smoothstep(.272,.552,R.y));
    float arch=.5+.5*cos(12.*atan(R.z,R.x+.00001));
    float opening=window*(.193+.807*smoothstep(.145,.512,arch));
    float glint=pow(max(.0,dot(R,L)),mix(83.,14.,roughness));
    vec3 sun=vec3(1.91,.978,.318),sky=vec3(.517,.882,1.321);
    vec3 reflected=sun*(.186+2.217*glint)*spread+sky*opening;
    float sculpt=.763+.263*dot(N,vec3(-.48,.57,-.65));
    vec3 medium=base*(.916+.093*grain+.047*flake);
    vec3 local=c*(.493+.167*frame+.079*metal-.154*top)*sculpt;
    local+=medium*(vec3(.128,.143,.189)+sun*nl*spread*.65+(.05+.08*top)*frame);
    vec3 coating=mix(vec3(.041+.198*edge*edge),medium*.765,metal);
    coating+=glass*(.161+.242*edge)+.079*pearl;
    local+=coating*reflected;
    local+=medium*metal*(.198+.216*max(.0,dot(N,L))+.34*opening);
    local+=glass*(.19*medium+.172*pow(.5+.5*cos(dot(R,vec3(7.,9.,13.))),3.));
    return mix(local*shadow,local*.323+c*.658+sun*(.057+.243*nv),lamp);
  }
`;

const hallGlass405=`
  uniform mat4 uHallMatrix405;
  uniform sampler2D uHallView405;
  uniform float uHallLevel405;
  vec3 hallGlass405(vec3 c,vec2 p,vec3 R,float nv,float level,float grain,float flake){
    float aa=max(.0012,.56*length(fwidth(p))),r=length(p);
    vec2 f=abs(p);
    // Radial ribs catch a gold edge on the side facing the light.
    vec2 tilt=p+vec2(.31,-.17);
    float phi=atan(tilt.y,tilt.x+.000001);
    float flash=pow(.5+.5*cos(12.*phi+.47*r),4.);
    vec3 gold=mix(vec3(1.31,.583,.084),vec3(2.14,1.404,.469),flash);
    float block=length(min(fract((p+.01)/2.56),1.-fract((p+.01)/2.56)));
    float tintCloud=sin(p.y*1.582+p.x*.927)*sin(p.y*.936-.471*p.x)+grain*.62;
    vec3 tile=mix(vec3(.026,.279,.31),vec3(.094,.638,.651),.5+.097*tintCloud+.09*block);
    vec3 color=mix(tile,c,.198+.095*smoothstep(6.,12.,r));
    if(r<2.76)color=roundel405(p,color,gold,aa);
    // A pair of narrow brass borders interrupted by inset cabochons.
    float edge=abs(f.x-3.104),end=1.-smoothstep(6.89,7.81,f.y);
    if(edge<.32&&end>.0){
      float y=mod(f.y+.95,1.9)-.95;
      float oval=length(vec2(edge,y*.488));
      float border=max(rule405(edge-.051,.010,aa),rule405(edge-.097,.005,aa));
      color=mix(color,vec3(.017,.127,.166),disc405(edge-.048,aa)*.76*end);
      color=mix(color,gold,end*border);
      color=mix(color,vec3(.009,.144,.181),end*disc405(oval-.145,aa));
      color=mix(color,gold,end*max(rule405(oval-.14,.013,aa),rule405(oval-.093,.009,aa)));
      color=mix(color,vec3(.824,.187,.103),disc405(oval-.068,aa)*end);
    }
    // Perspective reflection in the slab being observed, never the one below.
    // Sample the colour premultiplied against a transparent black background.
    float reflectance=.187+.337*pow(1.-nv,2.);
    if(abs(level-uHallLevel405)<.08){
      vec4 t=uHallMatrix405*vec4(vW,1.);
      vec2 uv=t.xy/max(.0001,t.w);
      vec2 g=min(uv,1.-uv);
      float weight=smoothstep(.0,.028,min(g.x,g.y));
      vec4 reflected=texture2D(uHallView405,uv+vec2(grain,flake)*.00063,.83);
      color+=reflectance*weight*(min(vec3(3.8),reflected.rgb)-color*reflected.a);
    }
    // Smaller devices use the same analytic lamp response without a buffer.
    vec3 bounceRay=normalize(vec3(-p.x,3.596,-p.y));
    float catchlight=pow(clamp(dot(R,bounceRay),.0,1.),38.);
    float pool=1./(1.+.092*r*r);
    color+=vec3(1.37,.81,.293)*(.092*pool+.264*catchlight);
    color+=vec3(.037,.063,.051)*flash*pool;
    vec2 delta=f-vec2(4.48,abs(f.y-1.19)<abs(f.y-3.57)?1.19:3.57);
    float seat=length(delta);
    float shadow=level<.5?.431*exp(-seat*seat*.726)+.491*(1.-smoothstep(.392,.841,seat)):0.;
    float foot=level<.5?10.4:level<1.5?8.32:7.58;
    float outer=level<.5?14.6:level<1.5?13.34:11.2;
    float dx=min(abs(f.x-5.6),abs(f.x-outer));
    if(level<1.5)dx=min(dx,abs(f.x-9.6));
    float post=min(length(vec2(dx,f.y-foot)),length(f-vec2(outer,foot/3.)));
    float stair=level<.5?11.4:8.21;
    float flank=length(max(f-vec2(stair+1.28,6.08),vec2(.0))+vec2(max(.0,stair-1.28-f.x),.0));
    shadow+=.651*exp(-post*post*1.67)+.148*exp(-post*post*.217);
    shadow+=.294*exp(-flank*flank*1.44);
    color*=1.-.093*(1.-smoothstep(3.6,11.9,r));
    return color*(1.-clamp(shadow,.0,.929))*(1.+.043*grain+.034*flake);
  }
`;

function galleryFinish405(T,day,low,plan,batches){
  const {x,z,deck,floors,storey,local}=plan;
  const level={value:-1},mat=new T.Matrix4();
  const maps={uHallLevel405:level,uHallMatrix405:{value:mat},uHallView405:{value:null}};
  function finish(deckMode){
    const local=deckMode?lotusRoundel405+hallGlass405:'';
    const inside=deckMode?`
      if(near405>.01&&abs(at405.y)<.0017&&N.y>.983&&teal>.5){
        c=mix(c,hallGlass405(c,at405.xz,R405,nv,story405,grain,flake),near405);
      }`:'';
    const fragment=atelierFragment404.replace('#ifndef KEEP424','#if 0')   // these two shape their metal further
      .replace('  void main(){',galleryLighting405+local+'  void main(){')
      .replace('c+=poolLight404(vW,N,base);',`
        float story405=clamp(floor((vW.y-${deck}+.0001)/${storey}),.0,2.);
        // Fold the two banks onto one drawing: +x along the hall, +z to its back.
        vec3 at405=vec3(${z.toFixed(1)}-vW.z,vW.y-${deck}-story405*${storey},abs(vW.x)-${x.toFixed(1)});
        float bank405=vW.x<0.?-1.:1.;
        vec3 N405=vec3(-N.z,N.y,bank405*N.x),R405=vec3(-R.z,R.y,bank405*R.x);
        float near405=1.-smoothstep(32.,69.,d);
        c=mix(c,room405(c,base,N405,R405,at405,metal,light,glass,shell,nv,grain,flake,rough),near405);
        c=mix(c,gilt411,.86*gild411);
        ${inside}
        c+=poolLight404(vW,N,base);`);
    const material=new T.ShaderMaterial({uniforms:deckMode?{...day.material.uniforms,...maps}:day.material.uniforms,
      vertexShader:atelierVertex404,fragmentShader:fragment,side:T.DoubleSide,defines:{...day.material.defines}});
    material.defaultAttributeValues.pathLight=[0,0,0,-1];
    material.name=deckMode?'觀池寶樓 · 琉璃映堂':'觀池寶樓 · 燈下返照';
    return material;
  }
  const sheet=finish(true),walls=finish(false);
  const layer=23;
  for(const {mesh} of batches){
    if(mesh.name.endsWith('七寶基壇與五階'))mesh.material=sheet;
    else if(mesh.material===day.material&&!/翼簷|筒瓦|金葉|明珠正脊/.test(mesh.name)){
      mesh.material=walls;
      if(!/曲欄|迴紋|飛簷|真珠交露|小藻井/.test(mesh.name))mesh.layers.enable(layer);
    }
  }
  const eye=new T.PerspectiveCamera(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
  const oldPos=new T.Vector3(),oldAim=new T.Vector3(),size=new T.Vector2();
  const plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4(),clear=new T.Color();
  const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
  let rt,previous=-1,age=0;
  eye.layers.set(layer);
  function reflect(renderer,camera){
    if(low||!renderer.isWebGLRenderer)return;
    const p=camera.position,room=Math.floor((p.y-deck)/storey);
    // One mirror for both halls. It belongs to the one the visitor is in.
    const [u,v]=local(p.x,p.z);
    if(!budget404.land||budget404.quick||room<0||room>=floors.length||
        Math.abs(u)>19.7||Math.abs(v)>16.9||p.y-floors[room]<.051){
      if(rt){rt.dispose();rt=null;maps.uHallView405.value=null;}
      level.value=-1;return;
    }
    const y=floors[room];
    camera.getWorldDirection(dir);
    // The lowest corner ray must meet this slab. Looking into the
    // coffer needs neither a mirror pass nor an oblique clip plane.
    // Retain the small target while turning within the same room.
    const m=camera.matrixWorld.elements,proj=camera.projectionMatrix.elements;
    if(dir.y>=Math.abs(m[1]/proj[0])+Math.abs(m[5]/proj[5])){
      level.value=-1;
      return;
    }
    const moved=p.distanceToSquared(oldPos)>.0001||dir.dot(oldAim)<.99998||previous!==camera.fov;
    renderer.getDrawingBufferSize(size);
    const s=Math.min(.452,(budget404.full?896:624)/Math.max(size.x,size.y));
    const w=Math.max(16,Math.round(size.x*s)),h=Math.max(16,Math.round(size.y*s));
    if(!rt){
      rt=new T.WebGLRenderTarget(w,h,{type:colourType404,generateMipmaps:true,
        minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,stencilBuffer:false});
      maps.uHallView405.value=rt.texture;
    }else if(level.value===room&&rt.width===w&&rt.height===h&&++age<(moved?2:11))return;
    rt.setSize(w,h);age=0;previous=camera.fov;
    oldPos.copy(p);oldAim.copy(dir);
    eye.position.copy(p);eye.position.y=2*y-p.y;dir.y*=-1;
    eye.up.copy(up).applyQuaternion(camera.quaternion);eye.up.y*=-1;
    eye.lookAt(dir.add(eye.position));eye.updateMatrixWorld();
    eye.aspect=camera.aspect;eye.fov=Math.min(142,camera.fov*1.055);
    eye.near=.047;eye.far=92;eye.updateProjectionMatrix();
    mat.copy(bias).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
    // Clip at the top of this slab. Nothing from the storey below
    // can be sampled through the opening for the returning flight.
    plane.set(up,-y-.002).applyMatrix4(eye.matrixWorldInverse);
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
    const e=eye.projectionMatrix.elements;
    corner.set(Math.sign(clip.x)/e[0],Math.sign(clip.y)/e[5],-1,(1+e[10])/e[14]);
    clip.multiplyScalar(2/clip.dot(corner));
    e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w;
    const back=scene.background,prev=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
    renderer.getClearColor(clear);
    // The hall across the way stays out of this floor's reflection.
    const across=batches.filter(b=>b.mesh.count>b.n);
    for(const b of across)b.mesh.count=b.n;
    try{
      scene.background=null;renderer.setRenderTarget(rt);renderer.setClearColor(0,0);
      renderer.clear();renderer.render(scene,eye);level.value=room;
    }finally{
      for(const b of across)b.mesh.count=2*b.n;
      renderer.setRenderTarget(prev);renderer.setClearColor(clear,alpha);scene.background=back;
    }
  }
  return {reflect,layer,walls,level};
}
