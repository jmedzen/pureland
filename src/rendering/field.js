// The packed light field is produced by bake/trace.metal from these meshes.
// No network requests, native executables or special GPU extensions at runtime.
function bytes406(payload){
  // Avoid creating a temporary array of one-character strings per light
  // map. Older WebGL 2 browsers can fill the byte array directly as well.
  if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(payload);
  const raw=atob(payload),bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  return bytes;
}
async function readField404(T,payload) {
  let decoded=null;
  if(typeof DecompressionStream!=='undefined'){
    const bytes=bytes406(payload);
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
    decoded=await new Response(stream).arrayBuffer();
  }
  const counts=decoded?new Uint32Array(decoded,0,6):null;
  let cursor=24;
  const take=n=>{
    if(!decoded)return new Uint8Array([0,0,0,255]);
    const data=new Uint8Array(decoded,cursor,n*4);
    cursor+=n*4;
    return data;
  };
  function tex(w,h,d=0,panorama=false){
    const a=take(w*h*(d||1));
    if(!decoded){w=h=1;if(d)d=1;}
    const t=d?new T.Data3DTexture(a,w,h,d):new T.DataTexture(a,w,h,T.RGBAFormat);
    t.generateMipmaps=!d;t.magFilter=T.LinearFilter;
    t.minFilter=d?T.LinearFilter:T.LinearMipmapLinearFilter;
    if(panorama)t.wrapS=T.RepeatWrapping;
    t.needsUpdate=true;return {value:t};
  }
  const uniforms={uField404:tex(72,28,72),uLobe404:tex(72,28,72),uFloor404:tex(512,512),
    uPanorama404:tex(768,384,0,true),uBaked404:{value:decoded?1:0}};
  const trees=counts?Array.from(counts,take):[];
  // The three independent fields are stacked with manually clamped Z
  // coordinates. Discrete texture layers keep the mip chains of each room's
  // floor and reflection separate, even for rough surfaces.
  function layers(w,h,panorama=false){
    const t=new T.DataArrayTexture(take(w*h*3),decoded?w:1,decoded?h:1,decoded?3:1);
    t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
    t.generateMipmaps=true;t.needsUpdate=true;
    if(panorama)t.wrapS=T.RepeatWrapping;
    return {value:t};
  }
  Object.assign(uniforms,{uRoomFlux404:tex(56,32,168),uRoomDir404:tex(56,32,168),
    uRoomFloor404:layers(384,384),uRoomMap404:layers(512,256,true)});
  if(decoded&&decoded.byteLength!==cursor)throw Error('路徑追蹤資料長度錯誤');
  function install(orchard){
    if(!decoded)return;
    for(const [i,{group}] of orchard.groups.entries())for(const o of group){
      const lod=o.userData.lod404;
      if(lod>=3)continue;
      if(i===1&&lod<2&&grove408)continue; // Stored per quad vertex.
      const data=trees[(1-i)*3+lod];
      buffers406.light(o.geometry,g=>{
        if(g.attributes.position.count!==data.length/4)throw Error('寶樹模型已更新，請重算光照');
        g.setAttribute('pathLight',new T.BufferAttribute(data,4,true));
      });
    }
  }
  return {uniforms,install};
}
