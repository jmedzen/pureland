// Work in scene-referred half-float RGB until this pass. The highlight roll-off
// removes channel clipping, preserving the gold core and the cool water below.
const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.106,.311,1.904);
bloom.enabled=budget404.bloom;
composer.addPass(bloom);
const film404=new ShaderPass({
  uniforms:{tDiffuse:{value:null},exposure:{value:0},detail:{value:.265},shade:{value:.046}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
  varying vec2 vUv;
  uniform sampler2D tDiffuse;
  uniform float exposure,detail,shade;
  vec3 curve(vec3 c){
    c=max(c-.005,vec3(.0));
    return clamp((c*(1.98*c+.13))/(c*(1.921*c+.906)+.18),0.,1.);
  }
  void main(){
    vec3 c=texture2D(tDiffuse,vUv).rgb;
    vec2 px=1./vec2(textureSize(tDiffuse,0));
    vec3 blur=(texture2D(tDiffuse,vUv+vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv-vec2(px.x,0.)).rgb+
               texture2D(tDiffuse,vUv+vec2(0.,px.y)).rgb+texture2D(tDiffuse,vUv-vec2(0.,px.y)).rgb)*.25;
    c+=clamp(c-blur,-c*.48,c*.48)*detail;
    vec2 q=vUv-.5;
    float v=1.-shade*smoothstep(.035,.59,dot(q,q));
    c*=vec3(1.065,1.007,.952)*exp2(exposure)*v*.962;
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
