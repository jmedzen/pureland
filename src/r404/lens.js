// Sub-pixel reconstruction for thin pearl strands, reflective leaf edges and
// tile ends. Reproject the previous resolved frame using actual scene depth.
// Reject disoccluded samples and clip history to the local colour envelope.
class Lens404 extends Pass {
  constructor(T){
    super();
    const v='varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.targets=[0,1].map(()=>new T.WebGLRenderTarget(4,4,{type:colourType404,depthBuffer:false,stencilBuffer:false}));
    this.draw=new FullScreenQuad(null);
    this.i=0;this.n=0;this.active=false;
    this.resolve=new T.ShaderMaterial({
      depthTest:false,depthWrite:false,
      uniforms:{colour:{value:null},depthMap:{value:null},history:{value:null},pixel:{value:new T.Vector2()},
        toWorld:{value:new T.Matrix4()},prev:{value:new T.Matrix4()},eye:{value:new T.Vector3()},
        depthParams:{value:new T.Vector2(camera.near,camera.far)},uDepth403:{value:null},uAtlas403:{value:null},
        uSun403:{value:null},frame:{value:0},running:{value:0},mixIn:{value:0},rayGain:{value:.00077},follow:{value:0}},
      vertexShader:v,fragmentShader:`
        varying vec2 st;
        uniform sampler2D colour,depthMap,history;
        uniform highp sampler2DShadow uDepth403;
        uniform mat4 toWorld,prev,uAtlas403;
        uniform vec2 pixel,depthParams;
        uniform vec3 uSun403,eye;
        uniform float frame,running,mixIn,rayGain,follow;
        vec3 clipped(vec2 uv){
          vec3 c=texture2D(colour,uv).rgb;
          uvec3 bad=floatBitsToUint(c)&0x7f800000u;
          if(any(equal(bad,uvec3(0x7f800000u))))return vec3(.04);
          return clamp(c,vec3(0.),vec3(24.));
        }
        // Shadowed single scattering. One stochastic interval per stratum.
        // Temporal integration accumulates strata across frames, so 4-6 steps
        // with out-of-atlas and near-surface skips converge identically.
        vec3 air(vec3 w){
          vec3 d=w-eye;
          float len=length(d),r=min(36.,len);
          vec3 dir=d/max(.001,len);
          float hz=clamp(dot(dir,uSun403),0.,1.);
          float phase=.016+.064*hz*hz;
          if(r*phase<.045)return vec3(0.);
          vec3 q=(uAtlas403*vec4(eye,1.)).xyz*.5+.5;
          float steps=running>.5?4.:6.;
          vec3 delta=mat3(uAtlas403)*dir*(.5*r/steps);
          float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+.618034*frame);
          q+=jitter*delta;
          float a=0.;
          for(int j=0;j<6;j++){
            if(float(j)>=steps)break;
            float edge=max(abs(q.x-.5),abs(q.y-.5));
            if(edge<.49)a+=texture(uDepth403,q)*(1.-smoothstep(.38,.49,edge));
            q+=delta;
          }
          // Subtle height-aware aerial perspective gently separates foreground,
          // midground pavilions, and distant tree avenues without hazing closeups.
          float aerial=smoothstep(18.,210.,len)*exp(-max(0.,w.y)*.042)*.019;
          vec3 haze=mix(vec3(.24,.52,.98),vec3(.88,.66,.38),hz*hz)*aerial;
          return vec3(1.,.638,.285)*(a/steps)*r*rayGain*phase+haze;
        }
        void main(){
          float depth=texture2D(depthMap,st).r;
          vec4 w=toWorld*vec4(st*2.-1.,depth*2.-1.,1.);
          w/=max(w.w,1e-8);
          float z=depthParams.x*depthParams.y/(depthParams.y-depth*(depthParams.y-depthParams.x));
          vec4 reproj=prev*w;
          vec2 uv=reproj.xy/max(.001,reproj.w)*.5+.5;
          vec2 motion=(uv-st)/pixel;
          float speed=length(motion);
          float stable=(1.-running)*(1.-smoothstep(.8,1.8,speed));
          // The follow rig and both walkers have the same translation.
          // Retain the distant world's reprojection, but keep the portrait
          // at its screen position rather than dragging it behind the path.
          float tracking=follow>0.?1.-smoothstep(.38,.88,abs(z-follow)):0.;
          uv=mix(uv,st,max(stable,tracking));
          vec4 old=texture2D(history,uv);
          float inside=step(max(abs(uv.x-.5),abs(uv.y-.5)),.499)*step(.05,reproj.w);
          float valid=1.-smoothstep(.015,.086,abs(old.a-reproj.w)/(.35+abs(reproj.w)));
          vec3 now=clipped(st);
          vec3 L=clipped(st-vec2(pixel.x,0.)),R=clipped(st+vec2(pixel.x,0.));
          vec3 B=clipped(st-vec2(0.,pixel.y)),U=clipped(st+vec2(0.,pixel.y));
          vec3 lo=min(now,min(min(L,R),min(B,U)));
          vec3 hi=max(now,max(max(L,R),max(B,U)));
          vec3 mean=.2*(now+L+R+B+U);
          vec3 dev=sqrt(abs(.2*(now*now+L*L+R*R+B*B+U*U)-mean*mean));
          vec3 base=air(w.xyz);
          vec3 extra=(.012+.024*mean)+(.16+.46*stable)*dev;
          vec3 prior=clamp(old.rgb,lo-extra,hi+extra*2.+base);
          float retain=inside*mix(valid,1.,stable)*mix(.73,.91,stable)*mixIn;
          retain*=mix(1.,.568,smoothstep(6.,35.,speed));
          retain*=1.-.58*tracking;
          float y=dot(now,vec3(.21,.72,.07));
          float h=dot(prior,vec3(.21,.72,.07));
          // Compress high-contrast outliers instead of smearing a bright
          // edge over a darker one when walking past a carved pillar.
          retain*=1.-.23*abs(h-y)/(.25+h+y);
          vec3 c=mix(min(now,mean+dev*2.47+.1)+base,prior,retain);
          gl_FragColor=vec4(max(vec3(0.),c),z);
        }`
    });
    this.subject=null;
    this.eye=new T.Vector3();
    this.copy=new T.ShaderMaterial({
      depthTest:false,depthWrite:false,
      uniforms:{img:{value:null},diameter:{value:0},subject:{value:0}},
      vertexShader:v,fragmentShader:`
        uniform sampler2D img;
        uniform float diameter,subject;
        varying vec2 st;
        float invDepth(vec2 at){return 1./max(.12,texture2D(img,at).a);}
        void main(){
          vec4 c=texture2D(img,st);
          gl_FragColor=vec4(c.rgb,1.);
          if(diameter<.001)return;
          // A known viewing stop uses the authored point of interest. When
          // inspecting by hand focus on the median of three central depths.
          float focus=subject;
          if(focus<=0.){
            float a=invDepth(vec2(.5)),b=invDepth(vec2(.49,.51)),d=invDepth(vec2(.51,.49));
            focus=max(min(a,b),min(max(a,b),d));
          }
          float diopter=1./max(.12,c.a);
          float radius=min(9.5,diameter*abs(diopter-focus));
          if(radius<.557)return;
          // The history texture already holds linear depths in metres.
          // Bound the disc by each neighbour's own circle of confusion.
          vec2 px=1./vec2(textureSize(img,0));
          vec2 dir=vec2(.817629,.575744);
          const mat2 turn=mat2(-.73736888,.67549029,-.67549029,-.73736888);
          vec3 sum=c.rgb;float weight=1.;
          for(int k=0;k<24;k++){
            float r=radius*sqrt((float(k)+.5)/24.);
            vec4 next=texture2D(img,st+dir*r*px);
            float z=1./max(.12,next.a);
            float allowance=diameter*abs(z-focus);
            float w=smoothstep(r-.542,r+.812,allowance);
            if(z>diopter+.066&&diopter<focus)w*=.142;
            w*=1.+.326*smoothstep(.73,4.,max(next.r,max(next.g,next.b)));
            sum+=next.rgb*w;weight+=w;
            dir=turn*dir;
          }
          gl_FragColor.rgb=mix(c.rgb,sum/weight,smoothstep(.55,1.7,radius));
        }`
    });
  }
  aim(at){
    this.subject=null;
    if(!at)return;
    const distance=at.focus||{crown:1.97,candana:1.977,fruit:1.978,crystal:1.484,harp:4.355,pearl:6.5,alcove:4.21}[at.key];
    if(distance){
      this.eye.set(at.x,(at.y||at.floor||0)+1.6,at.z);
      this.subject={distance,yaw:at.yaw,pitch:at.pitch,track:!!at.track,aperture:at.aperture??(at.focus?Math.min(.092,at.focus*.0145):at.key==='harp'?.092:.038)};
    }
  }
  setSize(w,h){
    if(!this.enabled)return;
    for(const t of this.targets)t.setSize(Math.max(1,Math.floor(w)),Math.max(1,Math.floor(h)));
    this.reset();
  }
  reset(){this.active=false;this.n=0;}
  begin(){
    if(!this.enabled)return;
    const pm=camera.projectionMatrix.elements;
    const j=++this.n%16+1;
    let x=j,y=j,a=0,b=0;
    for(let step=.5;x>0;step*=.5){a+=step*(x%2);x=x>>1;}
    for(let step=1/3;y>0;step/=3){b+=step*(y%3);y=Math.floor(y/3);}
    const gain=RT.still?.94:.73;
    pm[8]+=2*(a-.5)*gain/this.targets[0].width;
    pm[9]+=2*(b-.5)*gain/this.targets[0].height;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    if(RT.reset&&rayLight.enabled)this.active=false;
  }
  end(){if(this.enabled)camera.updateProjectionMatrix();}
  render(renderer,write,read){
    const curr=this.targets[this.i],last=this.targets[1-this.i],u=this.resolve.uniforms;
    const light=daylight403.uniforms;
    u.uAtlas403.value=light.uAtlas403.value;u.uSun403.value=light.uSun403.value;
    u.uDepth403.value=light.uDepth403.value;
    u.pixel.value.set(1/curr.width,1/curr.height);u.frame.value=this.n%233;
    u.eye.value.copy(camera.position);u.colour.value=read.texture;u.history.value=last.texture;
    u.depthMap.value=rayLight.enabled?rayLight.mLight.uniforms.tDepth.value:read.depthTexture;
    u.toWorld.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);
    u.mixIn.value=this.active?1:0;u.running.value=RT.stillT>.075?0:1;
    u.follow.value=this.subject?.track&&roam.review.tracking?this.subject.distance:0;
    renderer.setRenderTarget(curr);this.draw.material=this.resolve;this.draw.render(renderer);
    u.prev.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const opt=this.copy.uniforms;
    opt.img.value=curr.texture;
    const manual=THREE.MathUtils.smoothstep(56-camera.fov,0,26);
    let framed=0;
    if(this.subject){
      const {distance,yaw,pitch}=this.subject;
      const d=Math.sqrt(this.eye.distanceToSquared(camera.position)+
        10*(1.-Math.cos(player.yaw-yaw))+5*(player.pitch-pitch)**2);
      if(d>1.103)this.subject=null;
      else framed=1-THREE.MathUtils.smoothstep(d,.09,1.1);
    }
    // A portrait lens may be narrow even without a user zoom. In a
    // paired view the centre of the screen lies between both subjects.
    const tracking=framed>.85&&this.subject?.track;
    opt.subject.value=framed>.85&&(tracking||manual<.21)?1/this.subject.distance:0;
    const closeup=typeof fruitCanopy404==='undefined'?1:fruitCanopy404.iris();
    opt.diameter.value=closeup*Math.max(tracking?0:manual*.022,framed*(this.subject?.aperture||.038))*curr.height/(4*Math.tan(camera.fov*Math.PI/360));
    renderer.setRenderTarget(write);this.draw.material=this.copy;this.draw.render(renderer);
    this.active=true;this.i=1-this.i;
  }
}
const lens404=new Lens404(THREE);
lens404.enabled=budget404.lens;
composer.addPass(lens404);
