// The visitor's Song-style Guanyin for the west hall. Only the body is
// new: the open lotus, the screen, the jewels and the hall are untouched.
function songMaterial408(T,day,map){
  // The same day atlas, floor light and warm window as the smiling Maitreya
  // opposite, enriched with Blender-baked 3D raytraced fold occlusion, thin-silk
  // translucency and sculptural micro-cavity relief.
  const mat=new T.ShaderMaterial({
    name:'宋式觀音 · 柔光彩繪',
    side:T.DoubleSide,defines:LOW?{COMPACT403:1}:{},
    uniforms:{...day.uniforms,uSong:{value:map}},
    vertexShader:`
      attribute vec3 relief408;
      varying vec2 stS;
      varying vec3 pS,nS,rS;
      varying float hS;
      void main(){
        mat4 world=modelMatrix*instanceMatrix;
        vec4 wp=world*vec4(position,1.);
        pS=wp.xyz;nS=normalize(mat3(world)*normal);stS=uv;rS=relief408;hS=position.y;
        gl_Position=projectionMatrix*viewMatrix*wp;
      }`,
    fragmentShader:sunlight404+`
      varying vec2 stS;
      varying vec3 pS,nS,rS;
      varying float hS;
      uniform sampler2D uSong;
      void main(){
        vec3 paint=texture2D(uSong,stS).rgb;
        vec3 n=normalize(nS),v=normalize(cameraPosition-pS);
        if(!gl_FrontFacing)n=-n;
        float ao=clamp(rS.x,.08,1.),thin=rS.y,cav=rS.z*2.-1.;
        float microAO=clamp(ao*(1.+.25*cav),.14,1.1);
        float aperture=smoothstep(.22,.86,ao);
        vec3 l=normalize(vec3(.608,.743,.836)),back=normalize(vec3(-.638,.374,-1.));
        float shade=shade403(pS,n);
        float key=clamp((dot(n,l)+.34)/1.34,0.,1.);
        float up=.5+.5*n.y,facing=max(0.,dot(n,v)),rim=pow(1.-facing,3.);
        float top=max(paint.r,max(paint.g,paint.b)),low=min(paint.r,min(paint.g,paint.b));
        float vivid=smoothstep(.16,.62,(top-low)/max(.001,top));
        paint*=mix(vec3(1.075,1.105,1.19),vec3(1.07),vivid);
        paint=max(vec3(0.),mix(vec3(dot(paint,vec3(.2126,.7152,.0722))),paint,1.+.24*vivid));
        vec3 skyAmb=mix(vec3(.52,.47,.46),vec3(.64,.71,.80),up)*(.64+.16*uGI404)*(.44+.56*microAO);
        float lowS=1.-smoothstep(.02,.48,hS);
        vec3 seatBounce=mix(vec3(.26,.16,.11),vec3(.48,.23,.17),lowS)*clamp(.46-.52*n.y+.28*lowS,0.,1.)*(.35+.65*ao);
        vec3 light=skyAmb+seatBounce
          +vec3(1.10,1.01,.90)*key*key*(1.-.46*shade)*(.35+.65*aperture)
          +vec3(.28,.33,.40)*pow(max(0.,dot(n,back)),1.35)*(.45+.55*ao+.45*thin);
        float open=smoothstep(.44,1.08,dot(light,vec3(.3,.5,.2))*microAO);
        vec3 deep=pow(max(paint,vec3(.002)),vec3(1.24))*mix(vec3(1.),paint/max(.001,top),.42)*vec3(1.04,.98,.98);
        vec3 c=mix(deep,paint,open)*light;
        c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.86)*vec3(.955,1.,1.055);
        c+=paint*vec3(1.,.90,.76)*(.02+.26*rim+.20*thin*max(0.,dot(n,back)))*(.45+.55*ao);
        vec3 h=normalize(l+v);
        float spark=max(0.,dot(n,h)),ridge=.65+.6*max(0.,cav);
        c+=vec3(1.,.97,.92)*(.072*pow(spark,20.)+.11*pow(spark,96.)*(1.+vivid)*ridge)*(1.-.55*shade)*aperture;
        c+=poolLight404(pS,n,paint)*.6;
        gl_FragColor=vec4(c,1.);
      }`
  });
  mat.defaultAttributeValues.relief408=[1,0,.5];
  return mat;
}
async function installSongGuanyin408(T,day,payload,model){
  const {x,y,z,H,yaw}=model,seat=guanyinSeat404(T,day,model);
  // R496. The seat stands from the beginning. The figure takes it on arrival.
  const out={model,seat,heart:null,tiers:[],load:()=>out.tiers[0],update,get lod(){return out.tiers[0]?.visible?0:4;}};
  async function arrive(text){
  const {g,map,blob}=await packed408.mesh(T,packed408.given(payload,text));
  // Seat-local metres. The crossed legs rest .37 m above the lowest tip of
  // the scarf in the supplied pose. Let the loose ends settle on the flower
  // around them: a cubic takes that height up within the lowest .7 m, and
  // everything above keeps its shape. The silk at the rear corners also
  // draws in, so that it lies inside the ring of petals.
  const size=1.03,sink=.42,reach=.7,floor=-.06,forward=.17;
  const p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3();
  for(let i=0;i<p.count;i++){
    let h=p.getY(i)*8.4,slope=1;
    if(h<reach){
      const u=h/reach,a=floor,b=reach-sink,m=.12*reach;
      slope=((6*u*u-6*u)*(a-b)+(3*u*u-4*u+1)*m+(3*u*u-2*u)*reach)/reach;
      h=(2*u*u*u-3*u*u+1)*a+(u*u*u-2*u*u+u)*m+(3*u*u-2*u*u*u)*b+(u*u*u-u*u)*reach;
    }else h-=sink;
    let X=p.getX(i)*8.4*size,Z=p.getZ(i)*8.4*size+forward;
    const r=Math.hypot(X,Z-.07),low=1-T.MathUtils.smoothstep(h,.12,.62),limit=3.02;
    if(r>limit&&low>0){
      const q=limit+.2*Math.tanh((r-limit)/.2),k=1+(q/r-1)*low;
      X*=k;Z=.07+(Z-.07)*k;
    }
    p.setXYZ(i,X/8.4,h*size/8.4,Z/8.4);
    if(slope!==1){
      v.fromBufferAttribute(n,i);v.y/=Math.max(.2,slope);v.normalize();
      n.setXYZ(i,v.x,v.y,v.z);
    }
  }
  g.computeBoundingBox();g.computeBoundingSphere();
  const m=new T.InstancedMesh(g,songMaterial408(T,day,map),1),pose=new T.Object3D();
  pose.rotation.y=yaw;pose.position.set(x,y,z);pose.scale.setScalar(H);pose.updateMatrix();
  m.name='觀世音菩薩 · 宋式';m.setMatrixAt(0,pose.matrix);m.computeBoundingSphere();
  scene.add(m);day.cast(m);texels490.watch(map,blob,g,[m]);
  const heart=glowSprite('#ffe9c4',.71,.82,.07);
  heart.position.set(-.0064,.441,.146).applyMatrix4(pose.matrix);
  scene.add(heart);out.heart=heart;out.tiers.push(m);day.invalidate?.();
  }
  function update(eye){
    seat.update(eye);
    const m=out.tiers[0];if(!m)return;
    const r=Math.hypot(eye.x-x,eye.z-z,Math.max(0,y-eye.y,eye.y-y-H));
    m.visible=r<=285;out.heart.visible=r<55;
  }
  await part496.when(packed408.surface(payload),5,arrive);
  return out;
}
