// Work in scene-referred half-float RGB until this pass. The highlight roll-off
// removes channel clipping, preserving the gold core and the cool water below.
// R511 folds the bit-level NaN/Inf guard directly into bloom high-pass and
// film404, eliminating a separate full-screen HDR pass every frame.
const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.106,.311,1.904);
bloom.materialHighPassFilter.fragmentShader=bloom.materialHighPassFilter.fragmentShader
  .replace('void main() {',`bool bad511(vec3 c){uvec3 e=floatBitsToUint(c)&0x7f800000u;return any(equal(e,uvec3(0x7f800000u)))||max(c.r,max(c.g,c.b))>6e4||min(c.r,min(c.g,c.b))<-.001;}\nvoid main() {`)
  .replace('vec4 texel = texture2D( tDiffuse, vUv );','vec4 texel = texture2D( tDiffuse, vUv ); texel.rgb = bad511(texel.rgb) ? vec3(0.0) : clamp(texel.rgb, 0.0, 60.0);');
{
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
