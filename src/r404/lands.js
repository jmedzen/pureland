// 《觀經》第四觀，十方佛國亦於中現。The viewing order, individual
// buildings and colours are artistic interpretations, not named pure lands.
// Only selected flowers draw a city. The aperture, strands and
// droplet all follow the same moving fruit socket, including in a breeze.
TEXT.tenLands404={t:'是寶蓋中，映現三千大千世界一切佛事；十方佛國亦於中現。',s:TEXT.treesI.s,place:'蓋映十方'};
const directions404=['東方','南方','西方','北方','東南方','西南方','西北方','東北方','上方','下方'];
async function landsAtlas404(T,data){
  const atlas=new T.Texture();
  if(typeof Image==='undefined')return atlas;
  const image=new Image();
  image.decoding='async';
  image.src='data:image/webp;base64,'+data;
  await image.decode();
  if(LOW){
    const copy=document.createElement('canvas');
    copy.width=image.width/2;copy.height=image.height/2;
    const ctx=copy.getContext('2d');
    ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,copy.width,copy.height);
    atlas.image=copy;
  }else atlas.image=image;
  atlas.minFilter=T.LinearMipmapLinearFilter;atlas.magFilter=T.LinearFilter;
  atlas.needsUpdate=true;return atlas;
}
const landsTexture404=await landsAtlas404(THREE,landsWebp404);
