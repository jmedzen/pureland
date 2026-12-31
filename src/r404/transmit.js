// Keep one multisampled depth buffer. Draw the buildings and the floor first,
// resolve the colour into a filtered HDR image, then shade the cut jewels with
// that image and the original depth test. No third camera or recursive reads.
function installTransmission404(T,main){
  const layer=1,uniforms=daylight403.uniforms;
  // With MSAA a subpixel arc can extrapolate a nonnegative vertex varying
  // below zero at the pixel centre. Clamp the light tube before the fractional
  // exponent, so a far-off glint cannot contaminate a reflection or bloom.
  for(const line of scene.children){
    const m=line.material;
    if(line.geometry?.type==='TubeGeometry'&&m?.fragmentShader?.includes('pow(vF, 2.5)')){
      m.fragmentShader=m.fragmentShader.replace('pow(vF, 2.5)','pow(clamp(vF,0.,1.),2.5)');
    }
  }
  for(const {group} of sanctuary403.orchard.groups)for(const o of group){
    o.material=daylight403.crown;
    o.layers.set(layer);
  }
  for(const {mesh} of court.batches){
    if(!/朱晶玉礎|白玉步橋|樹臺|圓光窗|明燈|四色蓮華/.test(mesh.name))continue;
    mesh.layers.set(layer);
    if(mesh!==court.panels)mesh.material=daylight403.enamel;
  }
  const railing=new T.ShaderMaterial({side:T.DoubleSide,uniforms:daylight403.enamel.uniforms,
    defines:{...daylight403.enamel.defines,RAIL404:1},
    vertexShader:atelierVertex404,fragmentShader:atelierFragment404});
  railing.defaultAttributeValues.pathLight=[0,0,0,-1];
  const mounts=railLight405(T,daylight403.enamel);
  for(const {o} of gates404.batches){
    o.layers.set(layer);o.material=o.userData.rail405?mounts:railing;
    // Broad treads and curbs keep the world's own gold, silver and jade.
    if(/階$/.test(o.name))o.material=daylight403.enamel;
  }
  for(const o of [MIRROR.land,MIRROR.pond])o.cam.layers.enable(layer);
  const back=new T.WebGLRenderTarget(4,4,{type:colourType404,depthBuffer:false,
    stencilBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const copy=new FullScreenQuad(new T.ShaderMaterial({depthTest:false,depthWrite:false,
    uniforms:{tex:{value:null}},
    vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      uniform sampler2D tex;varying vec2 q;
      bool finite404(vec3 c){
        return !any(equal(floatBitsToUint(c)&0x7f800000u,uvec3(0x7f800000u)));
      }
      void main(){
        vec3 sample0=texture2D(tex,q).rgb;
        // Never spread one invalid half-float over an entire mip level.
        if(!finite404(sample0)){
          vec2 stepUV=1./vec2(textureSize(tex,0));
          vec3 a=textureLod(tex,q+stepUV*vec2(0.,3.),0.).rgb;
          vec3 b=textureLod(tex,q-stepUV*vec2(0.,3.),0.).rgb;
          sample0=finite404(a)?(finite404(b)?(a+b)*.5:a):finite404(b)?b:vec3(.174,.478,.847);
        }
        gl_FragColor=vec4(clamp(sample0,vec3(0.),vec3(7.8)),1.);
      }`}));
  uniforms.uThrough404.value=back.texture;
  const render=main.render.bind(main);
  main.render=function(r,w,b,dt,mask){
    const visibility=camera.layers.mask,clear=r.autoClear;
    try{
      render(r,w,b,dt,mask);
      const shift=LOW?2:budget404.mode==='high'?1:RT.still&&budget404.full?1:2;
      back.setSize(Math.max(4,b.width>>shift),Math.max(4,b.height>>shift));
      copy.material.uniforms.tex.value=b.texture;
      r.setRenderTarget(back);copy.render(r);
      uniforms.uProject404.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      uniforms.uClarity404.value=1;
      camera.layers.set(layer);
      r.autoClear=false;r.setRenderTarget(b);
      r.render(scene,camera);
    }finally{
      r.autoClear=clear;camera.layers.mask=visibility;
      uniforms.uClarity404.value=0;
    }
  };
}
installTransmission404(THREE,composer.passes[0]);
