// The casters are explicitly registered buildings, rails and plants. No actor enters the light atlas.
function createDaylight403(T,low,oldMat){
  const depthScene=new T.Scene(),pair=[];
  const resolution=budget404.atlas, span=low?70:96;
  const atlas=new T.WebGLRenderTarget(resolution,resolution,{depthBuffer:true,stencilBuffer:false,
    minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false});
  atlas.depthTexture=new T.DepthTexture(resolution,resolution,T.UnsignedIntType);
  atlas.depthTexture.minFilter=atlas.depthTexture.magFilter=T.LinearFilter;
  atlas.depthTexture.compareFunction=T.LessEqualCompare;
  // RG stores an independent linear light-space depth for blocker search.
  // The depth attachment is still filtered in hardware for the final test.
  const onlyDepth=new T.ShaderMaterial({
    side:T.DoubleSide,depthWrite:true,
    vertexShader:`
      attribute float finish;
      varying float permeability;
      void main(){
        mat4 base=modelMatrix;
        #ifdef USE_INSTANCING
          base=base*instanceMatrix;
        #endif
        gl_Position=projectionMatrix*viewMatrix*base*vec4(position,1.);
        permeability=finish==12.?.52:finish==2.?.39:finish==3.?.186:finish==5.?.41:.047;
      }`,
    fragmentShader:`
      varying float permeability;
      void main(){
        float z=gl_FragCoord.z;
        float lo=fract(255.*z);
        gl_FragColor=vec4(z-lo/255.,lo,permeability,1.);
      }`
  });
  onlyDepth.defaultAttributeValues.finish=[-1];
  const sun=new T.Vector3(-.624,.487,-.865).normalize(),up=new T.Vector3(0,1,0);
  const right=up.clone().cross(sun).normalize(),vertical=sun.clone().cross(right).normalize();
  const eye=new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,.2,280);
  const uniforms={...field404.uniforms,uDepth403:{value:atlas.depthTexture},uBlock404:{value:atlas.texture},uAtlas403:{value:new T.Matrix4()},
    uThrough404:{value:null},uClarity404:{value:0},uProject404:{value:new T.Matrix4()},
    uMineral404:{value:mineral404(T)},uGI404:{value:1},
    uPulse404:{value:new T.Vector4(0,0,0,1)},uArrival404:{value:new T.Vector4(-100,0,0,0)},
    uTouch404:{value:new T.Vector4(0,0,0,0)},uTint404:{value:new T.Color(1,.6,.29)},
    uPixel403:{value:1/resolution},uSun403:{value:sun}};
  const lighting=sunlight404;
  const surfaces=new Set();
  function receive(m,flat=false){
    if(surfaces.has(m)||!m.fragmentShader||!m.fragmentShader.includes('vWPos'))return;
    const fr=m.fragmentShader,needle='#include <tonemapping_fragment>';
    if(!fr.includes(needle))return;
    const N=flat?'vec3(0.,1.,0.)':'normalize(vN+vec3(1e-7))';
    if(!flat&&!fr.includes('varying vec3 vN;'))return;
    Object.assign(m.uniforms,uniforms);
    if(low)m.defines.COMPACT403=1;
    m.fragmentShader=lighting+fr.replace(needle,`
      vec3 normal403=${N};
      float occlusion403=shade403(vWPos,normal403);
      gl_FragColor.rgb=sunlit403(gl_FragColor.rgb,vWPos,normal403,occlusion403);
      ${needle}`);
    surfaces.add(m);
  }
  function cast(o){
    if(!o.isMesh||!o.geometry||pair.some(e=>e[0]===o))return;
    const proxy=o.isInstancedMesh?new T.InstancedMesh(o.geometry,onlyDepth,0):new T.Mesh(o.geometry,onlyDepth);
    proxy.matrixAutoUpdate=false;proxy.frustumCulled=o.frustumCulled;
    if(o.isInstancedMesh){
      proxy.instanceMatrix=o.instanceMatrix;
      proxy.count=o.count;
      proxy.boundingSphere=o.boundingSphere;
    }
    pair.push([o,proxy]);depthScene.add(proxy);
  }
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{...oldMat.uniforms,...uniforms},
    defines:low?{COMPACT403:1}:{},
    vertexShader:atelierVertex404,fragmentShader:atelierFragment404
  });
  material.defaultAttributeValues.pathLight=[0,0,0,-1];
  const base=new T.ShaderMaterial({side:T.DoubleSide,uniforms:material.uniforms,
    vertexShader:material.vertexShader,fragmentShader:material.fragmentShader,
    defines:{...material.defines,BASE403:1}});
  base.defaultAttributeValues.pathLight=[0,0,0,-1];
  function refractive(defines){
    const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:material.uniforms,
      vertexShader:material.vertexShader,fragmentShader:material.fragmentShader,
      defines:{...material.defines,REFRACT404:1,...defines}});
    m.defaultAttributeValues.pathLight=[0,0,0,-1];
    return m;
  }
  const crown=refractive({CROWN404:1}),enamel=refractive({});
  const center=new T.Vector3(),direction=new T.Vector3();
  let lastU=Infinity,lastV=Infinity,lastDepth=Infinity,since500=99;
  // R500. A shadow has no use for carving finer than its own grid.
  function plain500(source,proxy,limit){
    const base=proxy.userData.base500??=proxy.geometry,list=lean481.on?lean481.find(base):null;
    let k=0;
    if(list){
      let scale=source.matrixWorld.getMaxScaleOnAxis();
      if(source.isInstancedMesh){
        const a=source.instanceMatrix.array;let most=0;
        for(let i=0,n=16*source.count;i<n;i+=16)most=Math.max(most,Math.hypot(a[i],a[i+1],a[i+2]),Math.hypot(a[i+4],a[i+5],a[i+6]),Math.hypot(a[i+8],a[i+9],a[i+10]));
        scale*=most;
      }
      for(k=list.length;k>0&&list[k-1].error*scale>limit;)k--;
    }
    if(!k){proxy.geometry=base;return;}
    const shapes=proxy.userData.shapes500??=new Map();
    if(!shapes.has(list[k-1]))shapes.set(list[k-1],lean481.shape(base,list[k-1]));
    proxy.geometry=shapes.get(list[k-1]);
  }
  function update(renderer,camera){
    if(atlas.width!==budget404.atlas){
      atlas.setSize(budget404.atlas,budget404.atlas);
      uniforms.uPixel403.value=1/budget404.atlas;lastU=Infinity;
    }
    const step=span/16;
    camera.getWorldDirection(direction);
    center.copy(camera.position).addScaledVector(direction,9);
    const u=Math.round(center.dot(right)/step)*step,v=Math.round(center.dot(vertical)/step)*step;
    const depth=camera.position.dot(sun);
    // R500. When only a model has changed to its nearer or farther form, the
    // shadow it left is still true. Renew it a little later, not in every picture.
    since500++;
    if(lastU===u&&lastV===v&&Math.abs(depth-lastDepth)<40&&(since500<24||!pair.some(([a,b])=>(a.userData.tree404||a.userData.cull404)&&(a.count!==b.count||a.instanceMatrix.version!==b.userData.drawn404))))return;
    since500=0;
    lastU=u;lastV=v;lastDepth=depth;
    // Snap along both light axes so a slow walk cannot move the grid across stationary carvings.
    center.copy(right).multiplyScalar(u).addScaledVector(vertical,v);
    center.addScaledVector(sun,Math.round(depth/step)*step);
    eye.position.copy(center).addScaledVector(sun,140);eye.lookAt(center);eye.updateMatrixWorld();
    uniforms.uAtlas403.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
    for(const [source,proxy] of pair){
      source.updateWorldMatrix(true,false);proxy.matrix.copy(source.matrixWorld);proxy.matrixWorldNeedsUpdate=true;
      proxy.visible=source.visible;if(source.isInstancedMesh){proxy.count=source.count;proxy.userData.drawn404=source.instanceMatrix.version;}
      if(source.visible&&(!source.isInstancedMesh||source.count))plain500(source,proxy,lean481.shade*span/budget404.atlas);
    }
    const before=renderer.getRenderTarget();
    try{visibility.begin('sun',eye);renderer.setRenderTarget(atlas);renderer.clear();renderer.render(depthScene,eye);}
    finally{visibility.end();renderer.setRenderTarget(before);}
  }
  return {cast,receive,update,base,material,crown,enamel,uniforms,pair,invalidate(){lastU=Infinity;}};
}
