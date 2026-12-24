// Each optical surface owns a clipped virtual camera, projection and HDR image.
// Water is 30 cm lower than the glass land. A single shared matrix would detach
// the image of a foot, step or lotus from the object at grazing incidence.
const MIRROR=(()=>{
  const T=THREE,hide=[],up=new T.Vector3(),normal=new T.Vector3(0,1,0);
  const dir=new T.Vector3(),look=new T.Vector3(),size=new T.Vector2();
  const plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4();
  const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
  const off=[],frustum=new T.Frustum(),vp=new T.Matrix4();
  let frame=0,culled=false;
  // A texel in the pond reflection can only reach the eye through the
  // projected surface of a pool. Cover those surfaces, even ones currently
  // hidden by scenery, with a conservative 32 x 32 mask. The joined outer
  // basins have one city-sized bounding box, so use their own extents.
  const spans=[],tiles=new Int32Array(32),bound=new T.Box3();
  const puddle=new T.Matrix4(),clipPts=Array.from({length:4},()=>new T.Vector4());
  const outline=Array.from({length:6},()=>new T.Vector2());
  function waterRects(){
    for(const o of hide){
      if(o.material!==water.material)continue;
      if(o===gardenWater402){
        for(const [x,y,z,r] of realm402.basins)spans.push([x-r,y,z-r,x+r,z+r]);
        continue;
      }
      if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
      o.updateWorldMatrix(true,false);
      bound.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
      const {min,max}=bound;
      // Fail open if a new water mesh ever has nonplanar geometry.
      if(max.y-min.y>.0001){spans.length=0;return;}
      spans.push([min.x,min.y,min.z,max.x,max.z]);
    }
  }
  const tile=x=>Math.max(0,Math.min(31,Math.floor(32*x)));
  function paint(x,y,z,w,d,du,dv){
    // Clip against positive W first. Dividing a corner behind the eye can
    // invert the footprint as the camera passes over a pool.
    const near=.00001;
    for(let i=0;i<4;i++)clipPts[i].set(i===1||i===2?w:x,y,i<2?z:d,1).applyMatrix4(puddle);
    let n=0;
    for(let i=0,j=3;i<4;j=i++){
      const a=clipPts[j],b=clipPts[i];
      if((a.w<near)!==(b.w<near)){
        const t=(near-a.w)/(b.w-a.w);
        outline[n++].set((a.x+(b.x-a.x)*t)/near,(a.y+(b.y-a.y)*t)/near);
      }
      if(b.w>=near)outline[n++].set(b.x/b.w,b.y/b.w);
    }
    if(!n)return;
    let low=1,high=0;
    for(let i=0;i<n;i++){
      low=Math.min(low,outline[i].y-dv);high=Math.max(high,outline[i].y+dv);
    }
    for(let row=tile(low);row<=tile(high);row++){
      const bottom=row/32-dv,top=(row+1)/32+dv;
      let left=Infinity,right=-Infinity;
      for(let i=0,j=n-1;i<n;j=i++){
        const a=outline[j],b=outline[i];
        const from=a.y<b.y?a:b,to=a.y<b.y?b:a;
        if(to.y<bottom||from.y>top)continue;
        const dx=to.x-from.x,dy=to.y-from.y;
        const u=from.y<bottom?from.x+dx*((bottom-from.y)/dy):from.x;
        const v=to.y>top?from.x+dx*((top-from.y)/dy):to.x;
        left=Math.min(left,u,v);right=Math.max(right,u,v);
      }
      if(right+du<0||left-du>1)continue;
      tiles[row]|=(-1<<tile(left-du))&(-1>>>(31-tile(right+du)));
    }
  }
  function covers(box){
    // Projection of a box around its centre. Bound the numerator of
    // (X+dX)/(W+dW) - X/W using the support of its three half-axes.
    const {min:a,max:b}=box,m=puddle.elements,abs=Math.abs;
    const x=(b.x+a.x)*.5,y=(b.y+a.y)*.5,z=(b.z+a.z)*.5;
    const dx=(b.x-a.x)*.5,dy=(b.y-a.y)*.5,dz=(b.z-a.z)*.5;
    const q=m[3]*x+m[7]*y+m[11]*z+m[15];
    const near=q-abs(m[3])*dx-abs(m[7])*dy-abs(m[11])*dz;
    if(near<.002)return true;
    const u=(m[0]*x+m[4]*y+m[8]*z+m[12])/q;
    const v=(m[1]*x+m[5]*y+m[9]*z+m[13])/q;
    const du=(abs(m[0]-u*m[3])*dx+abs(m[4]-u*m[7])*dy+abs(m[8]-u*m[11])*dz)/near+.0002;
    const dv=(abs(m[1]-v*m[3])*dx+abs(m[5]-v*m[7])*dy+abs(m[9]-v*m[11])*dz)/near+.0002;
    if(u+du<0||u-du>1||v+dv<0||v-dv>1)return false;
    const bits=(-1<<tile(u-du))&(-1>>>(31-tile(u+du))),last=tile(v+dv);
    for(let row=tile(v-dv);row<=last;row++)if(tiles[row]&bits)return true;
    return false;
  }
  function footprint(mat,w,h,wet,rt){
    if(!spans.length)waterRects();
    if(!spans.length)return false;
    puddle.copy(mat);tiles.fill(0);
    const p=camera.position;
    for(const b of spans){
      const dx=Math.max(0,b[0]-p.x,p.x-b[3]),dz=Math.max(0,b[2]-p.z,p.z-b[4]);
      const distance=Math.hypot(dx,b[1]-p.y,dz);
      const t=Math.min(1,Math.max(0,(distance-24)/67));
      // stone404 slope4 + grain + four simultaneous ripples + one crest.
      // textureLod reads up to level 3, plus bilinear and mip footprints.
      const warp=(wet?.74:.062)*(1-.83*t*t*(3-2*t));
      paint(...b,.15*warp+13/w,.302*warp+13/h);
    }
    let all=0,first=32,last=0;
    for(let i=0;i<32;i++)if(tiles[i]){
      all|=tiles[i];first=Math.min(first,i);last=i;
    }
    if(!all)return true;
    const minX=(31-Math.clz32(all&-all)),maxX=32-Math.clz32(all);
    const x=Math.floor(minX*w/32),y=Math.floor(first*h/32);
    const rw=Math.ceil(maxX*w/32)-x,rh=Math.ceil((last+1)*h/32)-y;
    if(rw<w||rh<h){
      rt.scissor.set(x,y,rw,rh);
      rt.scissorTest=true;
    }

    return false;
  }
  function reflection(level,isWater){
    const rt=new T.WebGLRenderTarget(16,16,{type:colourType404,depthBuffer:true,stencilBuffer:false,
      generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});
    const cam=new T.PerspectiveCamera(),mat=new T.Matrix4(),on={value:0};
    const uniforms={uRefl:{value:rt.texture},uReflMat:{value:mat},uReflOn:on};
    let lastWet=true,prev=0,last=-100,prevFov=0;
    const lastEye=new T.Vector3(),lastLook=new T.Vector3();
    function draw(){
      if(isWater&&!hide.some(o=>o.visible&&o.parent?.visible&&frustum.intersectsObject(o)))return;
      if(isWater?!budget404.pond:!budget404.land&&!window.__forceMirror)return;
      const scale=isWater?budget404.water:budget404.balanced?.28:.348;
      const w=Math.max(96,Math.floor(size.x*scale)),h=Math.max(64,Math.floor(size.y*scale));
      const shifted=lastEye.distanceToSquared(camera.position)>.00021 ||
        lastLook.distanceToSquared(dir)>.000028||Math.abs(camera.fov-prevFov)>.15;
      const wet=isWater&&(water.material.uniforms.uWet404?.value.w>0||
        ripples402.value.some(r=>r.z>shared.uTime.value-3.4));
      const stride=shifted?(budget404.quick?3:isWater&&!LOW&&budget404.full&&wet?1:2):budget404.quick?10:isWater?4:8;
      // A water-only setup can use the regular mirror lists. Keep an
      // independent list only if the glass required a wider frustum.
      const solo=!budget404.land&&!window.__forceMirror;
      const reusable=!rt.scissorTest||(!wet||lastWet)&&lastEye.distanceToSquared(camera.position)<36
        &&lastLook.distanceToSquared(dir)<.015&&Math.abs(prevFov-camera.fov)<3;
      // R504. The glass and the water take turns, one in each picture, instead of
      // both in every second one. Moving water is still drawn every time.
      const turn=isWater&&!wet&&land.drawn===frame&&last+3>frame;
      if(reusable&&on.value&&(turn||last+stride>frame)&&w===rt.width&&h===rt.height&&prev===camera.aspect)return;

      rt.setSize(w,h);
      prev=camera.aspect;prevFov=camera.fov;last=frame;
      lastEye.copy(camera.position);lastLook.copy(dir);
      cam.fov=Math.min(141,camera.fov*1.052);cam.aspect=camera.aspect;cam.near=.064;cam.far=camera.far;
      cam.position.copy(camera.position);cam.position.y=2*level-camera.position.y;
      look.copy(cam.position).add(dir);look.y=cam.position.y-dir.y;
      up.copy(normal).applyQuaternion(camera.quaternion);up.y*=-1;
      cam.up.copy(up);cam.lookAt(look);cam.updateMatrixWorld();cam.updateProjectionMatrix();
      mat.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      plane.set(normal,-level-.0015).applyMatrix4(cam.matrixWorldInverse);
      clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
      const e=cam.projectionMatrix.elements;
      corner.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
      clip.multiplyScalar(2/clip.dot(corner));
      e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w;
      rt.scissorTest=false;
      if(isWater&&footprint(mat,w,h,wet,rt)){
        last=-100;on.value=0;return;
      }
      lastWet=wet||!rt.scissorTest;
      const trimmed=isWater&&rt.scissorTest;
      if(trimmed&&culled){visibility.end();culled=false;}
      if(!culled){
        culled=true;
        visibility.begin(trimmed&&!solo?'pond':'mirror',camera,trimmed?covers:null);
      }
      const before=renderer.getRenderTarget();
      try{
        // Half-resolution reflections need the silhouettes, not the underside
        // of every roof tile. Main scene visibility is restored even on error.
        for(const o of [MIRROR.ground,...hide,...MIRROR.detail])if(o.visible){off.push(o);o.visible=false;}
        renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);on.value=1;
      }finally{
        renderer.setRenderTarget(before);
        while(off.length)off.pop().visible=true;
        if(trimmed){visibility.end();culled=false;}
      }
    }
    return {rt,cam,mat,level,draw,uniforms,get drawn(){return last;},invalidate(){last=-100;},
      sleep(){on.value=0;last=-100;rt.setSize(16,16);}};
  }
  const land=reflection(0,false),pond=reflection(WATER_Y,true);
  function render(){
    if((!budget404.mirror&&!window.__forceMirror)||camera.position.y<.045)return;
    camera.getWorldDirection(dir);frame++;
    if(dir.y>Math.sin(camera.fov*Math.PI/360)+.002)return;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    renderer.getDrawingBufferSize(size);
    // The water samples the current glass reflection. Preserve this
    // order, reusing its lists whenever the water covers the whole view.
    try{land.draw();pond.draw();}
    finally{if(culled)visibility.end();culled=false;}
  }
  return {render,land,pond,hide,ground:null,detail:[],invalidate(){land.invalidate();pond.invalidate();}};
})();
