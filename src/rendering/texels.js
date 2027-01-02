// R490. The painted statues carry 4096-pixel colour maps, 89 MB each once
// their mipmaps are on the graphics card. The largest level only ever shows
// when one texel covers more than half a pixel, that is, close to the figure.
// Every map therefore starts with its 2048 level. The full one is laid in a
// strip at a time as the visitor comes near and is given back afterwards.
const texels490=(()=>{
  const T=THREE,list=[],inv=new T.Matrix4(),at=new T.Matrix4(),eye=new T.Vector3();
  const STRIP=256,able=!!document.defaultView&&typeof createImageBitmap==='function';
  let turn=0,busy=null;
  const options={colorSpaceConversion:'none',premultiplyAlpha:'none',imageOrientation:'none'};
  // The size of an image file, read from its own header.
  async function measure(blob){
    const v=new DataView(await blob.slice(0,64).arrayBuffer()),tag=v.getUint32(12);
    if(v.getUint32(0)===0x89504e47)return [v.getUint32(16),v.getUint32(20)];
    if(v.getUint32(8)!==0x57454250)return null;
    if(tag===0x56503820)return [v.getUint16(26,true)&16383,v.getUint16(28,true)&16383];
    if(tag===0x5650384c){const b=v.getUint32(21,true);return [(b&16383)+1,(b>>>14&16383)+1];}
    if(tag===0x56503858)return [(v.getUint32(24,true)&0xffffff)+1,(v.getUint32(26,true)>>>8)+1];
    return null;
  }
  async function half(blob){
    const size=!LOW&&able&&await measure(blob);
    if(!size||size[0]<4096)return null;
    return createImageBitmap(blob,{...options,resizeWidth:size[0]/2,resizeHeight:size[1]/2,resizeQuality:'high'});
  }
  // Texels along one local unit of the surface, on its more thinly painted parts.
  function density(g,side){
    const p=g.attributes.position,t=g.attributes.uv,ix=g.index,rows=[],n=ix.count/3;
    const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
    for(let i=0;i<n;i+=11){
      const [i0,i1,i2]=[0,1,2].map(k=>ix.getX(i*3+k));
      a.fromBufferAttribute(p,i0);b.fromBufferAttribute(p,i1).sub(a);c.fromBufferAttribute(p,i2).sub(a);
      const L=b.length(),x=b.dot(c)/L,y=Math.sqrt(Math.max(0,c.lengthSq()-x*x)),area=L*y;
      if(!(area>1e-12))continue;
      const u1=t.getX(i1)-t.getX(i0),v1=t.getY(i1)-t.getY(i0),u2=t.getX(i2)-t.getX(i0),v2=t.getY(i2)-t.getY(i0);
      const e=u1/L,f=v1/L,h=(u2-e*x)/y,k=(v2-f*x)/y,s=e*e+f*f+h*h+k*k,q=(e*k-f*h)**2*4;
      rows.push([Math.sqrt(Math.max(0,(s-Math.sqrt(Math.max(0,s*s-q)))/2))*side,area]);
    }
    rows.sort((m,o)=>m[0]-o[0]);
    let sum=0;const all=rows.reduce((m,r)=>m+r[1],0);
    for(const [d,w] of rows)if((sum+=w)>all*.12)return d;
    return 0;
  }
  function watch(map,blob,geometry,meshes){
    if(!able)return;
    // R496. The middle size follows once the visitor is inside (desktop only).
    if(!LOW&&blob.half&&document.defaultView&&!blob.asked){
      blob.asked=true;
      part496.when(blob.half,2,async text=>{
        const image=await packed408.bitmap(await blob.later(text)()),e=list.find(e=>e.map===map);
        if(e&&(e.full||busy===e)){e.waiting=image;return;}
        settle(map,image);
      });
    }
    // The picture may still be on its way.
    if(!map.image?.width){
      const wait=()=>{map.removeEventListener('ready493',wait);watch(map,blob,geometry,meshes);};
      map.addEventListener('ready493',wait);return;
    }
    let side,src;
    if(LOW){
      if(Math.max(map.image.width,map.image.height)>=1024)return;
      side=1024;src=blob.first?blob.first:()=>blob;
    }else{
      if(!blob.full||map.image.width>2048)return;
      side=blob.first?4096:map.image.width*2;src=blob.first?blob.full:()=>blob;
    }
    if(!geometry.boundingBox)geometry.computeBoundingBox();
    list.push({map,blob:src,side,box:geometry.boundingBox,density:density(geometry,side),meshes,near:Infinity,full:null,small:null});
  }
  function settle(map,image){
    const old=map.image;map.dispose();map.image=image;map.needsUpdate=true;old?.close?.();
  }
  function also(map,mesh){const e=list.find(e=>e.map===map);if(e&&!e.meshes.includes(mesh))e.meshes.push(mesh);}
  function leave(map){
    const i=list.findIndex(e=>e.map===map);if(i<0)return;
    drop(list[i]);if(busy===list[i])list[i].left=true;list.splice(i,1);
  }
  // The nearest figure, measured in its own units.
  function reach(e){
    let best=Infinity;
    for(const m of e.meshes){
      if(!m.parent)continue;
      let shown=true;for(let o=m;o&&shown;o=o.parent)shown=o.visible;
      if(!shown&&!m.isInstancedMesh)continue;
      for(let i=0,n=m.isInstancedMesh?m.count:1;i<n;i++){
        if(m.isInstancedMesh){m.getMatrixAt(i,at);at.premultiply(m.matrixWorld);}else at.copy(m.matrixWorld);
        if(Math.abs(at.determinant())<1e-9)continue;
        eye.copy(camera.position).applyMatrix4(inv.copy(at).invert());
        best=Math.min(best,e.box.distanceToPoint(eye));
      }
    }
    return best;
  }
  function gone(e){return !renderer.properties.has(e.map)||renderer.properties.get(e.map).__webglTexture===undefined;}
  function drop(e){
    const gl=renderer.getContext(),p=renderer.properties.get(e.map);
    if(e.small&&p.__webglTexture===e.full){p.__webglTexture=e.small;gl.deleteTexture(e.full);}
    e.full=e.small=null;
    if(e.waiting){settle(e.map,e.waiting);e.waiting=null;}
  }
  async function begin(e){
    busy=e;
    try{e.image=LOW?await packed408.shrink(await e.blob(),e.side):await createImageBitmap(await e.blob(),options);}catch(_){e.failed=true;busy=null;return;}
    if(!e.image||(LOW?Math.max(e.image.width,e.image.height):e.image.width)!==e.side){e.image?.close?.();e.failed=true;busy=null;return;}
    e.row=-1;
  }
  // One strip in one frame. Nothing is shown until the last mipmap is ready.
  function lay(e){
    const gl=renderer.getContext(),{image}=e,h=image.height;
    if(gl.isContextLost()||gone(e)||e.left){image.close();if(e.next&&!gl.isContextLost())gl.deleteTexture(e.next);e.image=e.next=null;busy=null;return;}
    if(e.row<0){
      e.next=gl.createTexture();renderer.state.bindTexture(gl.TEXTURE_2D,e.next);
      gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(image.width,h)))+1,gl.SRGB8_ALPHA8,image.width,h);
      const old=e.map,wrap=w=>w===T.RepeatWrapping?gl.REPEAT:w===T.MirroredRepeatWrapping?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap(old.wrapS));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap(old.wrapT));
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      const ext=gl.getExtension('EXT_texture_filter_anisotropic');
      if(ext&&old.anisotropy>1)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(old.anisotropy,renderer.capabilities.getMaxAnisotropy()));
      e.row=0;return;
    }
    renderer.state.bindTexture(gl.TEXTURE_2D,e.next);
    if(e.row<h){
      const n=Math.min(STRIP,h-e.row);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
      gl.pixelStorei(gl.UNPACK_SKIP_ROWS,e.row);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,e.row,image.width,n,gl.RGBA,gl.UNSIGNED_BYTE,image);
      gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);
      e.row+=n;return;
    }
    gl.generateMipmap(gl.TEXTURE_2D);
    const p=renderer.properties.get(e.map);
    e.small=p.__webglTexture;p.__webglTexture=e.full=e.next;
    image.close();e.image=e.next=null;busy=null;
  }
  function step(){
    if(busy?.image){lay(busy);return;}
    if(!list.length)return;
    const e=list[turn++%list.length];
    if(e.full&&(gone(e)||renderer.properties.get(e.map).__webglTexture!==e.full))e.full=e.small=null;
    // Pixels across one unit at a distance of one unit.
    const k=(renderer.domElement.height||innerHeight*pixelRatio)*.5*camera.projectionMatrix.elements[5];
    e.near=reach(e);
    const share=2*k/(Math.max(1e-6,e.near)*e.density);
    if(!e.full&&!busy&&!part496.gentle&&!e.failed&&share>.8&&!gone(e)){
      if(LOW){
        const live=list.filter(x=>x.full&&x!==e);
        if(live.length>=3){live.sort((a,b)=>b.near-a.near);drop(live[0]);}
      }
      begin(e);
    }
    else if(e.full&&share<.55)drop(e);
  }
  return {half,measure,watch,also,leave,step,list,get able(){return able;}};
})();
