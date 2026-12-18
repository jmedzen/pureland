// Instance one common gold frame and seven sets of alternating stones. The
// octagonal glazing and the jewel cuts use the level-0 game vertices.
const assert=require('node:assert/strict');
module.exports=function shafts(p,put){
  const T=p.THREE,{tiers,palette,depth,succession}=p.window.__pillars;
  const reach=Math.max(25,Math.ceil(-p.window.__pureLand.sanctuarySite404.north/14)+3);
  const places=[],groups=Array.from({length:7},()=>[]);
  for(let i=-reach;i<=reach;i++)for(let j=-reach;j<=reach;j++)if(i*i+j*j<reach*reach){
    const row=[i*14,-2.6,j*14,1,0];
    places.push(row);groups[(3*i+5*j+70*reach)%7].push(row);
  }
  assert.equal(depth,80);
  assert.deepEqual(Array.from(succession),[4,0,1,5,3,2,6]);
  assert.equal(tiers[0][0].geometry.userData.stones,569);
  const [solid,glass]=tiers[0].map(m=>m.geometry),parts=[solid,glass];
  const base=p.window.__pureLand.guanyin404?81:72;
  const frame='八面七寶金幢 · 金骨、鎏線與真珠';
  const stones=['金色','真珠','琉璃','水精','珊瑚','翡翠','紫晶'].map(n=>'八面七寶金幢 · '+n+'頂珠');
  // Preserve common index buffers within the gold wire and the physical
  // cuts of each stone. The shell is a separate transparent BSDF.
  function surface(phase){
    const source=new T.BufferGeometry(),idx=[],xyz=[],normal=[],uv=[],rgb=[],kind=[],wind=[];
    for(const g of parts){
      const a=g.attributes,cut=a.aCut,remap=new Int32Array(cut.count).fill(-1);
      for(let i=0;i<cut.count;i++){
        const k=cut.getX(i),coloured=k===2||k===5;
        if(coloured!==(phase>=0))continue;
        const face=cut.getZ(i),level=cut.getW(i),key=(phase+face+2*level+cut.getY(i)+7)%7;
        // Leave crown settings and windows unchanged. Only the deep
        // faceted gems run through the game's second colour sequence.
        const h=k===2&&a.position.getY(i)<-3.1?succession[key]:key;
        const jewel=palette[h];
        const hue=k===0?[1,.642,.139]:k===1?[.683,.354,.043]:k===2?jewel:
          k===3?[.982,.91,.774]:k===4?[.021,.203,.329]:
          k===5?jewel.map((v,j)=>v*.342+[.083,.373,.574][j]):[1,.79,.367];
        remap[i]=kind.length;
        xyz.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));
        normal.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));
        uv.push(a.uv.getX(i),a.uv.getY(i));rgb.push(...hue);wind.push(0);
        kind.push(base+(k===2?6+h:k===6?2:k));
      }
      for(let j=0;j<g.index.count;j+=3){
        const v=remap[g.index.getX(j)],b=remap[g.index.getX(j+1)],c=remap[g.index.getX(j+2)];
        if(v>=0){assert(b>=0&&c>=0);idx.push(v,b,c);}
        else assert(b<0&&c<0);
      }
    }
    for(const [key,data,n] of [['position',xyz,3],['normal',normal,3],['uv',uv,2],
      ['finish',kind,1],['jewel',rgb,3],['flex',wind,1]])
      source.setAttribute(key,new T.BufferAttribute(new Float32Array(data),n));
    source.setIndex(idx);
    put('under',phase<0?frame:stones[phase],source,phase<0?places:groups[phase]);
    return source.index.count/3;
  }
  // Each brilliant has a unique crown and pavilion point, shared by
  // unwelded facets. Verify all 57 crown and 512 shaft stones at source.
  const cuts=[new Set(),new Set()];
  const {position,uv,aCut}=solid.attributes;
  for(let i=0;i<position.count;i++)if(aCut.getX(i)===2&&!uv.getX(i)&&!uv.getY(i)){
    const y=position.getY(i);
    cuts[+(y< -3.1)].add([position.getX(i),y,position.getZ(i)].join(','));
  }
  assert.deepEqual(cuts.map(s=>s.size/2),[57,512]);
  const fixed=surface(-1),phases=groups.map((_,i)=>surface(i));
  const triangles=parts.reduce((sum,g)=>sum+g.index.count/3,0);
  assert(phases.every(n=>fixed+n===triangles));
  return {frame,stones,base,depth,palette,succession,triangles,count:places.length,jewels:solid.userData.stones};
};
