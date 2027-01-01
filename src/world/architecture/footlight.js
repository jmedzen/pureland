// Shared aureoles and floor lights for the entire procession. Keep the
// footprints on the glass, including through a turn, rather than facing
// the camera as the visitor walks past.
function footlight405(T,count){
  const o=new T.Object3D(),point={},colour=new T.Color();
  const {sin,cos,PI}=Math;
  // Scale both aureoles in world space. Boost only the emitted light,
  // leaving the face, footfall light and the scene exposure untouched.
  const radiusScale=1.30, radiance={value:1.50};
  const passes=[];
  function make(name,shape,capacity,vertex,fragment,order,add=true,uniforms={}){
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
      blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{...shared,...uniforms},
      vertexShader:vertex,fragmentShader:fragment
    });
    const mesh=new T.InstancedMesh(shape,material,capacity);
    mesh.name='經行 · '+name;mesh.frustumCulled=false;mesh.renderOrder=order;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.count=0;passes.push(mesh);scene.add(mesh);
    return mesh;
  }
  const halo=make('頂光',new T.CircleGeometry(1,48),count,`
    varying vec2 q;
    void main(){
      q=position.xy;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,`
    uniform float uTime,radiance;
    varying vec2 q;
    void main(){
      float r=length(q),a=atan(q.y,q.x);
      vec3 seven=.5+.5*cos(a+.188*uTime+vec3(0.,2.094,4.189));
      float fill=.31*(1.-smoothstep(.14,1.,r));
      float line=exp(-pow((r-.858)/.04,2.));
      float rim=exp(-pow((r-.915)/.013,2.));
      vec3 c=mix(vec3(1.,.86,.55),seven,.43);
      gl_FragColor=vec4(radiance*(c*(.8*line+.48*rim)+vec3(1.,.93,.73)*fill),fill+.78*line+.36*rim);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,7,true,{radiance});
  const aura=make('身光',new T.PlaneGeometry(1,1),count,`
    uniform float diameter;
    varying vec2 vUv;
    void main(){
      vec4 eye=modelViewMatrix*instanceMatrix[3];
      // Stand behind the whole figure as seen from here, at the same
      // apparent size. In the middle of the body the glow greyed the hair.
      float away=1.+.46/max(.2,-eye.z);
      eye.xyz*=away;
      eye.xy+=position.xy*diameter*away;
      vUv=uv;
      gl_Position=projectionMatrix*eye;
    }`,`
    uniform sampler2D glow;
    uniform float radiance;
    varying vec2 vUv;
    void main(){
      gl_FragColor=vec4(vec3(1.,.869,.69)*radiance,.183*texture2D(glow,vUv).a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,5,true,{glow:{value:GLOW},diameter:{value:3.2*radiusScale},radiance});
  const floorVertex=`
    varying vec2 vUv;
    varying vec3 data;
    void main(){
      vUv=uv*2.-1.;data=instanceColor;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`;
  const shade=make('足下柔影',new T.PlaneGeometry(1,1),count*2,floorVertex,`
    varying vec2 vUv;
    varying vec3 data;
    void main(){
      gl_FragColor=vec4(.112,.06,.115,data.x*max(0.,exp(-4.*dot(vUv,vUv))-.0184));
    }`,3,false);
  const petals=make('足下摩尼華',new T.PlaneGeometry(1,1),count*4,floorVertex,`
    varying vec2 vUv;
    varying vec3 data;
    void main(){
      float r=length(vUv),a=atan(vUv.y,vUv.x);
      float flower=.48+.39*pow(abs(cos(4.*a)),.65)-r;
      float aa=clamp(fwidth(r),.01,.15);
      float edge=smoothstep(-aa,.07+aa,flower);
      vec3 jewel=.5+.5*cos(6.2832*data.y+vec3(0.,2.094,4.189));
      vec3 c=mix(vec3(1.1,.77,.32),mix(jewel,vec3(1.),.39),smoothstep(.13,.37,r));
      float glow=data.x*(.3*edge+.37*exp(-6.*r*r)+.28*edge*exp(-27.*abs(flower)));
      gl_FragColor=vec4(c*glow,glow);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,5);
  for(const m of [shade,petals]){
    m.setColorAt(0,colour);m.instanceColor.setUsage(T.DynamicDrawUsage);
  }
  function begin(){for(const m of passes)m.count=0;}
  function stamp(mesh,x,y,z,yaw,sx,sz,u,v){
    o.position.set(x,y,z);o.rotation.set(-PI/2,yaw,0,'YXZ');o.scale.set(sx,sz,1);o.updateMatrix();
    mesh.setMatrixAt(mesh.count,o.matrix);
    mesh.setColorAt(mesh.count++,colour.setRGB(u,v,0));
  }
  function emit(actor,distance){
    const {w,p,a,s,gait,contacts}=actor;
    const rise=w.padma==='blue'?.862:.850;
    const dx=.91*gait.z*s,dz=-.092*s;
    o.position.set(p.x+dx*cos(a)+dz*sin(a),(rise+gait.w)*s,p.z-dx*sin(a)+dz*cos(a));
    o.rotation.set(0,a,0);o.scale.setScalar(.157*s*radiusScale);o.updateMatrix();
    halo.setMatrixAt(halo.count++,o.matrix);
    if(distance>88)return;
    o.position.set(p.x,.61*s,p.z);o.updateMatrix();
    aura.setMatrixAt(aura.count++,o.matrix);
    if(distance>34)return;
    const fade=1-T.MathUtils.smoothstep(distance,24,34);
    for(const foot of contacts){
      const {x,y:lift,z,w:yaw}=foot;
      stamp(shade,x+.043*sin(yaw),.009,z+.043*cos(yaw),yaw,.32+.11*lift,.525+.12*lift,fade*(.254-.162*lift),0);
    }
    const contact=w.travel+.5*w.stride,k=Math.floor(contact/w.stride);
    for(let i=0;i<4;i++){
      const at=(k-i)*w.stride,age=(contact-at)/WALK.speed;
      const growth=T.MathUtils.smoothstep(age,0,.41);
      const strength=fade*growth*(1-T.MathUtils.smoothstep(age,1.79,4.58));
      if(strength<=.001)continue;
      padmaPoint404(w,at,point);
      const side=(k-i)&1?-.1:.1,size=.228+.203*growth;
      stamp(petals,point.x+point.tz*side,.014,point.z-point.tx*side,
        Math.atan2(point.tx,point.tz),size,size,strength,w.hue);
    }
  }
  function end(){
    for(const m of passes){
      m.visible=m.count>0;
      if(!m.visible)continue;
      m.instanceMatrix.needsUpdate=true;
      if(m.instanceColor)m.instanceColor.needsUpdate=true;
    }
  }
  return {begin,emit,end,shade,petals,halo,aura};
}
