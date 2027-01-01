// R489. Only the scene needs multisampling and depth. The passes after it
// each paint one flat sheet, so they hand the picture on between two plain
// targets. The colours are the same, without a second multisampled buffer.
const relay489=(()=>{
  const scene=composer.renderTarget2,a=composer.renderTarget1;
  if(!a?.isWebGLRenderTarget)return null;
  if(a.samples||a.depthTexture||a.depthBuffer){
    a.dispose();a.samples=0;a.depthTexture=null;a.depthBuffer=false;
  }
  const b=a.clone();b.texture.name='EffectComposer.rt3';
  const resize=composer.setSize.bind(composer),render=composer.render.bind(composer);
  composer.setSize=(w,h)=>{resize(w,h);b.setSize(a.width,a.height);};
  composer.swapBuffers=()=>{
    composer.readBuffer=composer.writeBuffer;
    composer.writeBuffer=composer.readBuffer===a?b:a;
  };
  composer.render=dt=>{composer.readBuffer=scene;composer.writeBuffer=a;render(dt);};
  return {scene,sheets:[a,b]};
})();
