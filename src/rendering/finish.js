// Work in scene-referred half-float RGB until this pass. The highlight roll-off
// removes channel clipping, preserving the gold core and the cool water below.
// R511 folds the bit-level NaN/Inf guard directly into bloom high-pass and
// film404, eliminating a separate full-screen HDR pass every frame.
// R523. On compact mobile GPUs (TBDR), use a 3-mip Dual Kawase bloom (5 RT passes
// + additive blend) instead of UnrealBloomPass's 5-mip separable Gaussian (12 switches),
// cutting bloom FBO switches by >55% and fillrate sharply while preserving the same roll-off.
class DualKawaseBloom523 extends Pass{
  constructor(resolution,strength,radius,threshold){
    super();
    this.strength=strength;this.radius=radius;this.threshold=threshold;
    this.needsSwap=false;
    const mk=(w,h)=>{
      const rt=new THREE.WebGLRenderTarget(Math.max(4,w),Math.max(4,h),{
        type:colourType404,depthBuffer:false,stencilBuffer:false,
        minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,
        wrapS:THREE.ClampToEdgeWrapping,wrapT:THREE.ClampToEdgeWrapping
      });
      rt.texture.generateMipmaps=false;
      return rt;
    };
    const w0=Math.max(4,resolution.x>>1),h0=Math.max(4,resolution.y>>1);
    this.renderTargetBright=mk(w0,h0);
    this.renderTargetsHorizontal=[mk(w0>>1,h0>>1),mk(w0>>2,h0>>2)];
    this.renderTargetsVertical=[mk(w0>>1,h0>>1),mk(w0,h0)];
    const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.highPass=new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms:{tDiffuse:{value:null},uTexel:{value:new THREE.Vector2(1/w0,1/h0)},uThresh:{value:threshold}},
      depthTest:false,depthWrite:false,vertexShader:vs,
      fragmentShader:`
        uniform sampler2D tDiffuse;uniform vec2 uTexel;uniform float uThresh;varying vec2 vUv;
        bool bad511(vec3 c){uvec3 e=floatBitsToUint(c)&0x7f800000u;return any(equal(e,uvec3(0x7f800000u)))||max(c.r,max(c.g,c.b))>6e4||min(c.r,min(c.g,c.b))<-.001;}
        vec3 safe(vec2 uv){vec3 c=texture2D(tDiffuse,uv).rgb;return bad511(c)?vec3(0.):clamp(c,0.,60.);}
        void main(){
          vec2 d=uTexel*.5;
          vec3 c=(safe(vUv+vec2(-d.x,-d.y))+safe(vUv+vec2(d.x,-d.y))+safe(vUv+vec2(-d.x,d.y))+safe(vUv+vec2(d.x,d.y)))*.25;
          float v=dot(c,vec3(.2126,.7152,.0722));
          float w=smoothstep(uThresh,uThresh+.35,v);
          gl_FragColor=vec4(c*w,1.);
        }`
    }));
    this.downQuad=new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms:{tDiffuse:{value:null},uHalf:{value:new THREE.Vector2()}},
      depthTest:false,depthWrite:false,vertexShader:vs,
      fragmentShader:`
        uniform sampler2D tDiffuse;uniform vec2 uHalf;varying vec2 vUv;
        void main(){
          vec3 s=texture2D(tDiffuse,vUv).rgb*4.;
          s+=texture2D(tDiffuse,vUv-uHalf).rgb;
          s+=texture2D(tDiffuse,vUv+uHalf).rgb;
          s+=texture2D(tDiffuse,vUv+vec2(uHalf.x,-uHalf.y)).rgb;
          s+=texture2D(tDiffuse,vUv-vec2(uHalf.x,-uHalf.y)).rgb;
          gl_FragColor=vec4(s*.125,1.);
        }`
    }));
    this.upQuad=new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms:{tDiffuse:{value:null},tPrev:{value:null},uHalf:{value:new THREE.Vector2()}},
      depthTest:false,depthWrite:false,vertexShader:vs,
      fragmentShader:`
        uniform sampler2D tDiffuse,tPrev;uniform vec2 uHalf;varying vec2 vUv;
        void main(){
          vec2 h=uHalf;
          vec3 s=texture2D(tDiffuse,vUv+vec2(-h.x*2.,0.)).rgb;
          s+=texture2D(tDiffuse,vUv+vec2(-h.x,h.y)).rgb*2.;
          s+=texture2D(tDiffuse,vUv+vec2(0.,h.y*2.)).rgb;
          s+=texture2D(tDiffuse,vUv+vec2(h.x,h.y)).rgb*2.;
          s+=texture2D(tDiffuse,vUv+vec2(h.x*2.,0.)).rgb;
          s+=texture2D(tDiffuse,vUv+vec2(h.x,-h.y)).rgb*2.;
          s+=texture2D(tDiffuse,vUv+vec2(0.,-h.y*2.)).rgb;
          s+=texture2D(tDiffuse,vUv+vec2(-h.x,-h.y)).rgb*2.;
          vec3 prev=texture2D(tPrev,vUv).rgb;
          gl_FragColor=vec4(s*(1./12.)*.85+prev*.35,1.);
        }`
    }));
    this.addQuad=new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms:{tDiffuse:{value:null},uStrength:{value:strength}},
      blending:THREE.AdditiveBlending,transparent:true,depthTest:false,depthWrite:false,vertexShader:vs,
      fragmentShader:'uniform sampler2D tDiffuse;uniform float uStrength;varying vec2 vUv;void main(){gl_FragColor=vec4(texture2D(tDiffuse,vUv).rgb*uStrength,1.);}'
    }));
  }
  setSize(w,h){
    const s=budget404.mode==='high'?.85:.65;
    const bw=Math.max(4,Math.round(w*s)),bh=Math.max(4,Math.round(h*s));
    const w0=Math.max(4,bw>>1),h0=Math.max(4,bh>>1);
    const w1=Math.max(4,w0>>1),h1=Math.max(4,h0>>1);
    const w2=Math.max(4,w1>>1),h2=Math.max(4,h1>>1);
    this.renderTargetBright.setSize(w0,h0);
    this.renderTargetsHorizontal[0].setSize(w1,h1);
    this.renderTargetsHorizontal[1].setSize(w2,h2);
    this.renderTargetsVertical[0].setSize(w1,h1);
    this.renderTargetsVertical[1].setSize(w0,h0);
  }
  render(renderer,writeBuffer,readBuffer){
    if(!this.enabled)return;
    const prevRT=renderer.getRenderTarget(),prevClear=renderer.autoClear;
    const bright=this.renderTargetBright,[d1,d2]=this.renderTargetsHorizontal,[u1,u0]=this.renderTargetsVertical;
    const hp=this.highPass.material.uniforms,dn=this.downQuad.material.uniforms,up=this.upQuad.material.uniforms;
    const sp=1+this.radius;
    renderer.autoClear=true;
    hp.tDiffuse.value=readBuffer.texture;hp.uTexel.value.set(1/Math.max(1,readBuffer.width),1/Math.max(1,readBuffer.height));hp.uThresh.value=this.threshold;
    renderer.setRenderTarget(bright);this.highPass.render(renderer);
    dn.tDiffuse.value=bright.texture;dn.uHalf.value.set(.5/bright.width,.5/bright.height);
    renderer.setRenderTarget(d1);this.downQuad.render(renderer);
    dn.tDiffuse.value=d1.texture;dn.uHalf.value.set(.5/d1.width,.5/d1.height);
    renderer.setRenderTarget(d2);this.downQuad.render(renderer);
    up.tDiffuse.value=d2.texture;up.tPrev.value=d1.texture;up.uHalf.value.set(.5*sp/d2.width,.5*sp/d2.height);
    renderer.setRenderTarget(u1);this.upQuad.render(renderer);
    up.tDiffuse.value=u1.texture;up.tPrev.value=bright.texture;up.uHalf.value.set(.5*sp/u1.width,.5*sp/u1.height);
    renderer.setRenderTarget(u0);this.upQuad.render(renderer);
    this.addQuad.material.uniforms.tDiffuse.value=u0.texture;
    this.addQuad.material.uniforms.uStrength.value=this.strength;
    renderer.autoClear=false;renderer.setRenderTarget(readBuffer);this.addQuad.render(renderer);
    renderer.autoClear=prevClear;renderer.setRenderTarget(prevRT);
  }
  dispose(){
    this.renderTargetBright.dispose();
    for(const t of [...this.renderTargetsHorizontal,...this.renderTargetsVertical])t.dispose();
    for(const q of [this.highPass,this.downQuad,this.upQuad,this.addQuad]){q.material.dispose();q.dispose();}
  }
}
const bloom=LOW?new DualKawaseBloom523(new THREE.Vector2(innerWidth,innerHeight),.106,.311,1.904):
  new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.106,.311,1.904);
if(!LOW){
  bloom.materialHighPassFilter.fragmentShader=bloom.materialHighPassFilter.fragmentShader
    .replace('void main() {',`bool bad511(vec3 c){uvec3 e=floatBitsToUint(c)&0x7f800000u;return any(equal(e,uvec3(0x7f800000u)))||max(c.r,max(c.g,c.b))>6e4||min(c.r,min(c.g,c.b))<-.001;}\nvoid main() {`)
    .replace('vec4 texel = texture2D( tDiffuse, vUv );','vec4 texel = texture2D( tDiffuse, vUv ); texel.rgb = bad511(texel.rgb) ? vec3(0.0) : clamp(texel.rgb, 0.0, 60.0);');
  const resizeBloom=bloom.setSize.bind(bloom);
  bloom.setSize=(w,h)=>{
    const s=budget404.mode==='high'?1:.65;
    resizeBloom(Math.max(4,Math.round(w*s)),Math.max(4,Math.round(h*s)));
  };
}
bloom.enabled=budget404.bloom;
composer.addPass(bloom);
const film404=new ShaderPass({
  uniforms:{tDiffuse:{value:null},exposure:{value:0},detail:{value:.265},shade:{value:.046},mood518:{value:new THREE.Vector3(1,1,1)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
  varying vec2 vUv;
  uniform sampler2D tDiffuse;
  uniform float exposure,detail,shade;
  uniform vec3 mood518;
  bool bad511(vec3 c){
    uvec3 e=floatBitsToUint(c)&0x7f800000u;
    return any(equal(e,uvec3(0x7f800000u)))||max(c.r,max(c.g,c.b))>6e4||min(c.r,min(c.g,c.b))<-.001;
  }
  vec3 safe511(vec2 uv){
    vec3 c=texture2D(tDiffuse,uv).rgb;
    return bad511(c)?vec3(.9,.82,.68):clamp(c,0.,60.);
  }
  vec3 curve(vec3 c){
    c=max(c-.005,vec3(.0));
    return clamp((c*(1.98*c+.13))/(c*(1.921*c+.906)+.18),0.,1.);
  }
  void main(){
    vec3 c=safe511(vUv);
    vec2 px=1./vec2(textureSize(tDiffuse,0));
    vec3 blur=(safe511(vUv+vec2(px.x,0.))+safe511(vUv-vec2(px.x,0.))+
               safe511(vUv+vec2(0.,px.y))+safe511(vUv-vec2(0.,px.y)))*.25;
    c+=clamp(c-blur,-c*.48,c*.48)*detail;
    vec2 q=vUv-.5;
    float v=1.-shade*smoothstep(.035,.59,dot(q,q));
    c*=vec3(1.065,1.007,.952)*mood518*exp2(exposure)*v*.962;
    c=max(c,vec3(0.));
    vec3 mapped=curve(c);
    // Shoulder on the maximum component retains the hue of bright jewels.
    float m=max(c.r,max(c.g,c.b));
    mapped=mix(mapped,c*(curve(vec3(m)).r/max(m,.001)),.733);
    float l=dot(mapped,vec3(.2126,.7152,.0722));
    // Shape chroma at fixed peak brightness. A neutral white pearl
    // stays neutral. Keep a nonzero secondary colour in blue and red cuts.
    float peak=max(.001,max(mapped.r,max(mapped.g,mapped.b)));
    float low=min(mapped.r,min(mapped.g,mapped.b));
    float sat=clamp(1.-low/peak,0.,1.);
    float vibrance=1.+.969*smoothstep(.0,.31,sat)*(.99-.63*sat);
    mapped=peak*pow(clamp(mapped/peak,0.,1.),vec3(vibrance));
    mapped=mix(vec3(dot(mapped,vec3(.2126,.7152,.0722))),mapped,1.033);
    mapped=max(mapped,vec3(.0025)*peak);
    // Return most of the lost luminance in the coloured midtones.
    // Leave the spectral ratio intact, even as a highlight rolls to peak.
    float lum=dot(mapped,vec3(.2126,.7152,.0722));
    float maxC=max(.001,max(mapped.r,max(mapped.g,mapped.b)));
    float restore=min(1.29,pow(l/max(.001,lum),.804));
    float ramp=1.-smoothstep(.783,1.,maxC);
    mapped*=mix(1.,restore,ramp)*(.875+.152*smoothstep(.093,.641,l));
    mapped/=max(1.,.487*maxC*mix(1.,restore,ramp)+.537);
    mapped+=vec3(.003,.004,.007)*pow(1.-l,4.);
    float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    vec3 srgb=mix(mapped*12.92,1.055*pow(max(mapped,vec3(.0)),vec3(1./2.4))-.055,step(vec3(.0031308),mapped));
    gl_FragColor=vec4(clamp(srgb+grain*.0039,0.,1.),1.);
  }`
});
composer.addPass(film404);
