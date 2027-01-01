// Reader for the statues packed by src/figures/triad/pack.py: one primitive,
// 16-bit positions, normals and UVs, and a WebP colour map. Shared by the
// three statues above the court, the west hall and the walkers.
const packed408=(()=>{
  // R496. In the parted page a statue is a small kit: its surface, and its
  // colours in up to three sizes, each fetched when it is wanted.
  const picture=p=>async()=>new Blob([bytes406(await part496.take(p))],{type:'image/webp'});
  const kit=({first,half,full})=>({first:picture(first||half),half:first?half:null,later:picture,full:picture(full)});
  const surface=payload=>typeof payload==='string'?payload:payload.glb;
  const given=(payload,text)=>typeof payload==='string'?text:{...payload,glb:text};
  async function parse(payload){
    const data=await unpack494.open(await part496.take(surface(payload))),view=new DataView(data.buffer,data.byteOffset,data.byteLength);
    const u32=i=>view.getUint32(i,true),bin=28+u32(12);
    if(u32(0)!==0x46546c67||u32(4)!==2||u32(8)!==data.length||bin+u32(bin-8)!==data.length)throw Error('造像 GLB 檔案格式錯誤');
    const doc=JSON.parse(new TextDecoder().decode(data.subarray(20,bin-8)));
    const p=doc.meshes[0].primitives[0],node=doc.nodes[0];
    const kinds={5123:Uint16Array,5122:Int16Array,5121:Uint8Array,5125:Uint32Array};
    function values(index,size){
      const a=doc.accessors[index],v=doc.bufferViews[a.bufferView],Type=kinds[a.componentType];
      const step=(v.byteStride||size*Type.BYTES_PER_ELEMENT)/Type.BYTES_PER_ELEMENT;
      const at=data.byteOffset+bin+(v.byteOffset||0);
      // Copy out of the file, so the decoded archive can be released.
      const source=new Type(data.buffer.slice(at,at+a.count*step*Type.BYTES_PER_ELEMENT));
      if(step===size)return source;
      const out=new Type(a.count*size);
      for(let i=0;i<a.count;i++)for(let k=0;k<size;k++)out[i*size+k]=source[i*step+k];
      return out;
    }
    function place(index){
      const q=values(index,3),out=new Float32Array(q.length);
      for(let i=0;i<q.length;i++)out[i]=node.translation[i%3]+node.scale[0]*q[i]/65535;
      return out;
    }
    function lane4(index,signed){
      const a=doc.accessors[index],v=doc.bufferViews[a.bufferView];
      if((v.byteStride||0)<8)return null;
      const Type=signed?Int16Array:Uint16Array,at=data.byteOffset+bin+(v.byteOffset||0);
      const source=new Type(data.buffer,at,a.count*4),out=new Type(a.count);
      for(let i=0;i<a.count;i++)out[i]=source[i*4+3];
      return out;
    }
    function unpackRelief(posIdx,nrmIdx){
      const occThin=lane4(posIdx,false),cav=lane4(nrmIdx,true);
      if(!occThin||!cav)return null;
      const out=new Uint8Array(occThin.length*3);
      for(let i=0;i<occThin.length;i++){
        const w=occThin[i];
        out[i*3]=255-(w>>8);
        out[i*3+1]=w&255;
        out[i*3+2]=Math.max(0,Math.min(255,Math.round((cav[i]/32767*.5+.5)*255)));
      }
      return out;
    }
    // The walkers' distance levels: another index, or a small mesh of its own.
    const lods=(p.extras?.lods||[]).map(d=>({index:values(d.indices,1),...(d.POSITION===undefined?{}:
      {position:place(d.POSITION),normal:values(d.NORMAL,3),color:values(d.COLOR_0,3),limb:values(d._LIMB,4),
       relief:unpackRelief(d.POSITION,d.NORMAL)})}));
    const position=place(p.attributes.POSITION);
    const relief=unpackRelief(p.attributes.POSITION,p.attributes.NORMAL);
    const image=doc.images[0],v=doc.bufferViews[image.bufferView],start=bin+(v.byteOffset||0);
    const limb=p.attributes._LIMB===undefined?null:values(p.attributes._LIMB,4);
    return {position,limb,relief,lods,normal:values(p.attributes.NORMAL,3),uv:values(p.attributes.TEXCOORD_0,2),index:values(p.indices,1),
      blob:payload.full?kit(payload):new Blob([data.slice(start,start+v.byteLength)],{type:image.mimeType})};
  }
  const rawOpts={colorSpaceConversion:'none',premultiplyAlpha:'none',imageOrientation:'none'};
  async function bitmap(blob,extra){
    if(typeof createImageBitmap==='function')
      return createImageBitmap(blob,extra?{...rawOpts,...extra}:rawOpts);
    const url=URL.createObjectURL(blob),image=new Image();
    try{image.src=url;await image.decode();return image;}finally{URL.revokeObjectURL(url);}
  }
  async function shrink(src,limit=1024){
    if(src instanceof Blob&&typeof createImageBitmap==='function'&&typeof texels490!=='undefined'&&texels490.measure){
      const sz=await texels490.measure(src);
      if(sz&&Math.max(sz[0],sz[1])<=limit)return bitmap(src);
      if(sz){
        const s=limit/Math.max(sz[0],sz[1]),w=Math.max(1,Math.round(sz[0]*s)),h=Math.max(1,Math.round(sz[1]*s));
        try{return await bitmap(src,{resizeWidth:w,resizeHeight:h,resizeQuality:'high'});}catch{}
      }
    }
    const image=src instanceof Blob?await bitmap(src):src;
    if(!image||Math.max(image.width,image.height)<=limit)return image;
    const s=limit/Math.max(image.width,image.height);
    const w=Math.max(1,Math.round(image.width*s)),h=Math.max(1,Math.round(image.height*s));
    if(typeof createImageBitmap==='function'){
      try{const out=await createImageBitmap(image,{...rawOpts,resizeWidth:w,resizeHeight:h,resizeQuality:'high'});image.close?.();return out;}catch{}
    }
    const copy=document.createElement('canvas');
    copy.width=w;copy.height=h;
    const ctx=copy.getContext('2d');
    ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,w,h);
    image.close?.();
    if(typeof createImageBitmap==='function'){
      try{const out=await createImageBitmap(copy,rawOpts);copy.width=copy.height=0;return out;}catch{}
    }
    return copy;
  }
  async function decode(blob){
    if(!document.defaultView)return null;
    // R522 / R5-1. Phones start all nine painted statue maps at 256 px (~3 MB total)
    // and texels490 streams the 1024 px map in only for the nearest visible figure.
    if(blob.first){
      const raw=await blob.first();
      return LOW?shrink(raw,256):bitmap(raw);
    }
    // R490. A desktop starts with the second level and fetches the first when near.
    const soft=await texels490.half(blob);if(soft)return soft;
    return LOW?shrink(blob,256):bitmap(blob);
  }
  // R493. The pictures are decoded beside the building of the world, not in
  // between. ready() is awaited once, just before the first frame.
  const waits=[];
  function later(map,read){
    const job=read().then(image=>{if(image){map.image=image;map.needsUpdate=true;map.dispatchEvent({type:'ready493'});}});
    job.catch(()=>{});waits.push(job);
  }
  const ready=()=>Promise.all(waits);
  // An index, compact attributes and the sRGB colour map, ready to draw.
  async function mesh(T,payload){
    const {position,normal,uv,index,limb,relief,lods,blob}=await parse(payload),g=new T.BufferGeometry();
    g.setIndex(new T.BufferAttribute(index,1));
    g.setAttribute('position',new T.BufferAttribute(position,3));
    g.setAttribute('normal',new T.BufferAttribute(normal,3,true));
    g.setAttribute('uv',new T.BufferAttribute(uv,2,true));
    if(limb)g.setAttribute('limb',new T.BufferAttribute(limb,4,true));
    if(relief)g.setAttribute('relief408',new T.BufferAttribute(relief,3,true));
    const map=new T.Texture();
    map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=LOW?2:8;
    later(map,()=>decode(blob));
    return {g,map,lods,blob};
  }
  return {parse,decode,bitmap,shrink,kit,surface,given,mesh,later,ready};
})();
