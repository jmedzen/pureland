// 十方佛土的地景. Artistic interpretation: the sutra gives no fixed number
// of lands and names none of them here. Metres, Y up, the visitor stands at
// +Z. The seated Buddha is at the origin, everything else keeps clear of the
// line of sight from the water in front.
const landscapes410=(()=>{
  const {sin,cos,PI,hypot}=Math;
  // A repeatable scatter, so that a land is the same place every time.
  function dice(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};}
  const lotusTones=['ff8fb4','fff6ea','ffd268','8fb6ff','c79bff','ff9c86'];
  // x, z, height of the figure, height of its flower above the water.
  const seats={
    arms:[[12.2,.6,4.5],[17.0,-1.7,4.5]],
    round:[[11.4,1.4,4.2],[15.4,4.2,4.2],[17.6,-2.4,4.2]],
    air:[[11.8,-.5,4.2,1.2],[15.6,-2.6,4.2,4.3],[18.2,-6.,4.2,8.0]]
  };
  // What each land alone has. Every piece keeps clear of the line of sight.
  const gifts={
    // Curves of pearls, slung from tower to tower high over the lake.
    garlands(put){for(const s of [-1,1]){put('garland',s*13.2,18.4,-7,15);put('garland',s*22,15.2,-3,12);put('garland',s*15,23,-22,22);}},
    // Tall banners of silk and jewels stand in two rows in the water.
    banners(put){for(const s of [-1,1]){for(const [x,z,k] of [[9.75,-3.1,1.28],[21.2,-1.2,1.3],[24.6,-7.5,1.5]])put('banner',s*x,-.1,z,k,x);for(let i=0;i<4;i++)put('banner',s*(9.6+1.1*i),-.1,-13-9*i,1.6+.1*i,i);}},
    // Wish-fulfilling jewels hang in the clear air.
    jewels(put){for(const s of [-1,1])for(const [x,y,z,k] of [[9.2,15.4,-4,.34],[14.0,12.2,-2,.30],[15.6,20.4,-9,.42],[21.5,15.6,-7,.36],[27,22.5,-18,.5]])put('mani',s*x,y-13.5*k,z,k,x);},
    // The water of eight virtues rises by itself.
    springs(put){for(const s of [-1,1])for(const [x,z,w,h] of [[9.6,8.2,2.3,4.6],[15.4,6.4,2.9,6.2],[21,1.5,3.5,8.2],[9.3,-7,3.3,9.6]])put('spring',s*x,.02,z,w,h);},
    // Arcs of the five colours stand behind the Buddha's light.
    arcs(put){put('arc',0,.0,-9,21,21);put('arc',0,0,-26,38,33);}
  };
  // Everything common to a land: throne, near flowers, listeners.
  function heart(list,o,rnd){
    const put=(kind,x,y,z,s,yaw=0,tint='ffffff')=>list.push([kind,x,y,z,s,yaw,tint]);
    put('dais',0,-.42,0,1.95,0);
    put('throne',0,1.42,0,2.72,.13,o.throne);
    put('buddha',0,3.5,.3,9.3,0);
    // Small Buddhas seated in the light of the nimbus.
    for(let i=0;i<13;i++){const a=(i-6)*.317;put('mini',sin(a)*6.35,8.35+cos(a)*6.35,-2.3,1.12,0);}
    // Two great Bodhisattvas stand beside the throne, each on a flower.
    for(const s of [-1,1]){
      put('seat',s*7.1,.55,2.5,1.06,.2*s,o.throne);
      put(s<0?'white':'rose',s*7.1,1.3,2.5,7.3,-s*.16);
    }
    // Bodhisattvas of other lands come to listen, seated further back. In
    // some lands their flowers rest on the air, or close in from the front.
    const places=seats[o.seats||'arms'];
    for(const s of [-1,1])for(const [i,[x,z,k,up=0]] of places.entries()){
      put('seat',s*x,.45+up,z,.235*k,i+s,o.lotus[(i+(s>0?2:0))%o.lotus.length]);
      if(up)put('isle',s*x,.12+up,z,.052*k,0);
      put((i+(s>0?1:0))%2?'smile':'song',s*x,1.15+up-.16*(4.5-k),z,k,-s*(.42+.02*x));
    }
    // Lotuses on the near water, large ones close to the visitor.
    const n=LOW?13:26;
    const placed=[];
    for(let i=0,tries=0;i<n&&tries<500;tries++){
      const a=(rnd()-.5)*2.9,r=9.8+13.*rnd()**.8;
      const x=sin(a)*r*1.18,z=cos(a)*r*.94,s=.42+.62*rnd()*(z>12?1.25:1);
      if(Math.abs(x)<2.4+s||z>19.4||z<2)continue;
      if(placed.some(p=>hypot(p[0]-x,p[1]-z)<1.75*(p[2]+s)))continue;
      if([[7.1,2.5],...places.filter(p=>!p[3])].some(p=>hypot(p[0]-Math.abs(x),p[1]-z)<3.6))continue;
      placed.push([x,z,s]);i++;
      put('lotus',x,.05,z,s,rnd()*6.28,o.lotus[i%o.lotus.length]);
      if(rnd()<.8)put('pad',x+(rnd()-.5)*3*s,.03,z-1.9*s,s*1.35,rnd()*6.28);
    }
    return put;
  }
  // 1. Seven rows of trees, side by side, lead the eye to the horizon.
  function avenue(put,rnd,dye,o){
    const near=o.tower||'pagoda7',hall=o.hall||'pavilion',great=o.great||'rotunda',wing=o.wing||'house';
    for(const s of [-1,1]){
      for(let i=0;i<9;i++)put(i<2?'tree':'grove',s*(14.6+.5*i),.05,-9-13.4*i,.98+.03*i,s+i*1.3,dye[i%4]);
      for(let i=0;i<7;i++)put('grove',s*(29+.8*i),.05,-15.5-15*i,1.08+.03*i,2*s+i,dye[(i+2)%4]);
      put('isle',s*30.5,.7,-36,.62,0);put(near,s*30.5,.9,-36,o.t||1.12,s*.3);
      put('isle',s*47,.7,-52,1.0,0);put(hall,s*47,.9,-52,o.h||1.5,-s*.5);
      put('isle',s*24.5,.7,-68,.56,0);put('pagoda3',s*24.5,.9,-68,1.5,s*.2);
      put(wing,s*66,.4,-96,1.7,s*.42);
      flank(put,rnd,dye,s,o);
      put('float',s*37,s>0?19:23,-58,.46,0);put('pagoda3',s*37,(s>0?19:23)+.1,-58,.78,0);
      put('isle',s*58,.7,-168,1.9,0);put(great,s*58,.9,-168,1.9,-s*.3);
    }
  }
  // The flanks and the skyline, met when one walks round the canopy.
  function flank(put,rnd,dye,s,o){
    for(let i=0;i<4;i++)put('far',s*(30+i*27+6*rnd()),.4,-150-40*rnd(),1.7+.9*rnd(),rnd()*6);
    for(let i=0;i<10;i++)put('grove',s*(12+i*13.6+5*rnd()),.05,-128-46*rnd(),1.6+.3*rnd(),rnd()*6,dye[i%4]);
    for(let i=0;i<6;i++)put('grove',s*(42+13.5*i),.05,-7-1.5*i,1.1+.04*i,i*1.7+s,dye[(i+1)%4]);
    put('isle',s*64,.7,-24,.8,0);put(o.side||'pagoda3',s*64,.9,-24,o.sideSize||1.7,s);
    put('far',s*98,.4,-32,1.6,1);put('far',s*150,.4,-20,2.1,2);put('far',s*128,.4,-70,1.9,3);
    for(let i=0;i<7;i++)put('grove',s*(88+i*17+6*rnd()),.05,-14-50*rnd(),1.5+.3*rnd(),rnd()*6,dye[i%4]);
  }
  // 2. Crescents of trees and halls embrace the pool, wider at each step.
  function crescent(put,rnd,dye,o){
    for(const [k,[r,n,size]] of [[20,3,.95],[34,5,1.08],[52,7,1.2],[78,9,1.4]].entries())for(const s of [-1,1])for(let i=0;i<n;i++){
      const a=.34+(i+.5*(k%2))/n*1.28;
      put(k?'grove':'tree',s*sin(a)*r*1.1,.05,-cos(a)*r-2,size,i*1.9+s,dye[(i+k)%4]);
    }
    for(const s of [-1,1]){
      for(const [i,a] of [.52,1.0,1.42].entries()){
        const r=43,x=s*sin(a)*r*1.1,z=-cos(a)*r-2,kind=[o.hall||'pavilion',o.tower||'pagoda3',o.hall||'pavilion'][i];
        put('isle',x,.7,z,.72,0);put(kind,x,.9,z,kind==='pagoda7'?1.05:kind==='pagoda3'?1.5:kind==='tent'?.62:1.15,-s*a);
      }
      put('isle',s*37,.7,-88,1.3,0);put(o.great||'rotunda',s*37,.9,-88,1.25,-s*.35);
      flank(put,rnd,dye,s,o);
    }
  }
  // 3. Terraces rise one behind another, the last one far above the trees.
  function terraces(put,rnd,dye,o){
    for(const s of [-1,1]){
      const row=[[24,2,-24,.78,o.hall||'pavilion',1.1],[37,5,-42,.95,o.tower||'pagoda7',1.05],[27,9,-66,1.05,o.great||'rotunda',.86],[56,12,-74,1.1,o.hall||'pavilion',1.6],[42,17,-108,1.3,o.tower||'pagoda7',1.7]];
      for(const [x,y,z,k,kind,size] of row){
        put('isle',s*x,y+.6,z,k,0);put(kind,s*x,y+.8,z,size,-s*.3);
        for(let i=0;i<3;i++){const a=i*2.1+x;put('grove',s*x+sin(a)*k*10.5,y+.7,z+cos(a)*k*10.5,.42*k+.12,a,dye[i]);}
      }
      for(let i=0;i<4;i++)put(i<2?'tree':'grove',s*(14+3.2*i),.05,-8.5-9*i,1.0,i*2+s,dye[i]);
      for(let i=0;i<6;i++)put('grove',s*(33+9*i),.05,-13-4*i,1.12,i*1.3+s,dye[(i+2)%4]);
      flank(put,rnd,dye,s,o);
    }
  }
  // 4. Halls on lotus terraces with nothing beneath them but light.
  function floating(put,rnd,dye,o){
    for(const s of [-1,1]){
      const row=[[23,6,-22,.55,'pagoda3',1.0],[36,15,-38,.72,o.hall||'pavilion',1.05],[21,20,-58,.62,'pagoda3',1.2],[52,8,-50,.9,o.tower||'pagoda7',1.0],[50,27,-84,1.1,o.great||'rotunda',.95],[78,17,-70,1.0,o.hall||'pavilion',1.5],[33,34,-130,1.3,o.tower||'pagoda7',1.6]];
      for(const [i,[x,y,z,k,kind,size]] of row.entries()){
        put('stream',s*x,y+.15+(s>0?1.5:0),z+7.9*k,3.7*k,y+1.4);
        put('float',s*x,y+(s>0?1.5:0),z,k,i);put(kind,s*x,y+.2+(s>0?1.5:0),z,size,-s*.35);
        for(let j=0;j<2;j++){const a=j*3.1+x;put('grove',s*x+sin(a)*k*9.5,y+.1+(s>0?1.5:0),z+cos(a)*k*9.5,.40*k+.10,a,dye[(i+j)%4]);}
      }
      for(let i=0;i<5;i++)put(i<2?'tree':'grove',s*(14.4+2.*i),.05,-9-12*i,1.,i*2+s,dye[i%4]);
      flank(put,rnd,dye,s,o);
    }
  }
  const land=(sky,glow,ground,tones,water,throne,lotus,dye,plan,o={})=>({sky,glow,ground,tones,water,throne,lotus,
    seats:o.seats,
    build(list,rnd){const put=heart(list,this,rnd);plan(put,rnd,dye,o);for(const g of o.gifts||[])gifts[g](put,dye);}});
  // tones: roofs, columns, clear stones, tree trunks.
  const lands=[
    // 東方 · lapis water, emerald roofs, coral columns
    land(['0a48cf','1486ee','45c4ff'],'ffbf62','8fd3cf',['0fa88f','e03650','2670f2','f6e2b8'],['0a8fd0','22d5d8'],'ff9ec0',
      ['ff86ae','ffd268','8fb6ff','fff4ea','c9a2ff'],['2f9dff','20d3b0','ff86ac','ffc65c'],avenue),
    // 南方 · ruby domes over a rose and turquoise pool
    land(['1a4fd0','4a94f0','ffd0de'],'ffb06a','f0c0a8',['e23a48','f0a63c','18b7b0','ffe3c4'],['1a8fc8','4fd8cf'],'fff0e0',
      ['ff7f9a','ffe7d0','ffb35c','ff9ec8'],['ff5f7c','ffb14a','ff93b8','35cdbd'],crescent,{hall:'tent',great:'rotunda',side:'tent',sideSize:.8,seats:'round',gifts:['garlands']}),
    // 西方 · gold upon gold, amber trees, a clear blue lake
    land(['0f52cc','3a9af0','ffe2a4'],'ffc24a','e8d6a0',['f0a92e','c9632c','2fa9e0','fff0cf'],['1278cc','3cc8e6'],'ffd56a',
      ['ffcf5c','fff3d8','ffab6a','ff9aa8'],['ffb52e','ff8a4a','ffe07a','58c9a0'],terraces,{hall:'pavilion',great:'rotunda',gifts:['banners']}),
    // 北方 · crystal and silver, white flowers, ice-clear sapphire
    land(['0a3fc4','1c84ea','66ceff'],'dfe9ff','c4def0',['4aa7e8','7f9df0','5fd0ff','eef6ff'],['0f6fd0','58d2f4'],'eef4ff',
      ['ffffff','cfe4ff','a9ccff','e3d4ff'],['7cc4ff','b9dcff','8fa6ff','8ff0ee'],floating,{hall:'tent',great:'rotunda',tower:'pagoda7'}),
    // 東南方 · gardens of jade, tents of green silk
    land(['0c52c8','209ae6','56d2f0'],'ffd87a','a8dcb8',['1fae5c','f2b23a','18b4c8','f2f0cc'],['0f94b4','3adcb8'],'ffb8d0',
      ['ff9fc0','fff8e0','ffe07a','b6f0c8'],['28c878','8fdc5a','ff9cc0','24b8c8'],crescent,{hall:'tent',tower:'pagoda3',great:'tent',side:'pavilion',sideSize:1.6,gifts:['springs']}),
    // 西南方 · vermilion towers among flowering trees
    land(['1650d2','4a98f0','ffdcc6'],'ff9e5a','f0c8b0',['f0683a','d83c5e','f2b04a','ffe6d6'],['1c86cc','52d0dc'],'ffb39a',
      ['ff9a7c','ffd9c8','ff7fa6','ffd268'],['ff7d5a','ff9ec4','ffbe55','ff6f8e'],avenue,{tower:'pagoda7',hall:'pagoda3',h:1.6,great:'pavilion',wing:'pavilion',seats:'round',gifts:['jewels']}),
    // 西北方 · amethyst halls that rest on air
    land(['2a3fcc','5a86f0','9ab8ff'],'ffc0e0','d6c6f0',['8a4fe0','f07fb4','4fb4f0','f4e6ff'],['3c62d8','7fc0f4'],'d9b4ff',
      ['c79bff','ffb4dc','f4ecff','9cc0ff'],['a878ff','ff9cd6','7fb0ff','ffd078'],floating,{hall:'tent',tower:'pagoda3',great:'rotunda',seats:'air'}),
    // 東北方 · sapphire roofs, long rows of blue and silver trees
    land(['0838b8','127ae4','48bcff'],'ffd890','a8c8ec',['2460e0','e8b040','30c0e8','e6eefc'],['0a64cc','2cc0ea'],'b9ccff',
      ['8fb0ff','fff6ea','6fd6f0','ffb8d0'],['3f7dff','6fd0ff','c3d2ff','ff9cb8'],avenue,{tower:'pagoda3',t:1.6,hall:'rotunda',h:.85,great:'house',wing:'house',gifts:['arcs']}),
    // 上方 · a city of the open sky
    land(['0a3cc8','2a8cf0','78d2ff'],'fff0c0','d8e8f4',['f2b83c','5a7cf0','48c8f0','ffffff'],['1a7cdc','66d8f8'],'fff6e0',
      ['ffffff','ffe8a8','bcd8ff','ffc8dc'],['ffd96a','9cc8ff','ffb0cc','8fe8d8'],floating,{hall:'pavilion',tower:'pagoda7',great:'rotunda',seats:'air',gifts:['jewels']}),
    // 下方 · jade terraces lit from the water
    land(['0a5abc','18a0dc','58dcec'],'c8ffd0','98e4cc',['18b896','f0a848','38b0f0','e8fff0'],['0aa0a8','48f0cc'],'c8f4dc',
      ['a8f4d0','ffffff','ffe28c','ffb0c8'],['30d8a0','60c8f0','d8f07c','ff9cb4'],terraces,{hall:'tent',tower:'pagoda3',great:'rotunda',seats:'round',gifts:['springs','banners']})
  ];
  // Every hall stands on its lotus terrace as it does in the garden: its floor
  // rests on the crystal, and its outer columns and the last step of its stairs
  // are over it. reach: from the middle to the outermost of these, floor: how
  // far the ground lies below the model's zero. A hall too wide for its terrace
  // and the terrace meet half way. Metres at scale one.
  const halls={pagoda7:[2.46,0],pagoda3:[2.05,0],pavilion:[8.54,.02],tent:[10.8,.656],house:[14.9,.656],rotunda:[18.2,.656]};
  const flat=9.4,rim=12.82,top=1.1;
  function settle(list){
    const decks=[],near=(a,b,r)=>hypot(a[1]-b[1],a[3]-b[3])<r;
    // The one hall without a terrace stood above the open water.
    for(const h of list.filter(r=>r[0]==='pavilion'))if(!list.some(q=>/^(isle|float)$/.test(q[0])&&near(q,h,.3)))
      list.push(['isle',h[1],.7,h[3],h[4]*.9,0,'ffffff']);
    for(const h of list){
      if(!halls[h[0]])continue;
      const d=list.find(q=>/^(isle|float)$/.test(q[0])&&near(q,h,.3)&&Math.abs(q[2]-h[2])<2);
      if(!d)continue;                                  // these stand in the lake on their own plinths
      const [reach,floor]=halls[h[0]],k=d[4],fit=Math.min(1,k*flat/(reach*h[4])),x=d[1],z=d[3];
      const own=list.filter(r=>r!==h&&r!==d&&(r[0]==='grove'&&near(r,d,k*11.5)&&Math.abs(r[2]-d[2])<1||r[0]==='stream'&&Math.abs(r[1]-x)<.1&&Math.abs(r[3]-z-7.9*k)<.1));
      h[4]*=Math.sqrt(fit);d[4]/=Math.sqrt(fit);
      h[2]=d[2]+top*d[4]+floor*h[4];
      const grown=d[4]/k;
      for(const r of own)if(r[0]==='stream'){r[3]=z+7.9*d[4];r[4]*=grown;}
        else{const a=Math.atan2(r[1]-x,r[3]-z),q=10.6*d[4];r[1]=x+sin(a)*q;r[3]=z+cos(a)*q;r[2]=d[2]+.86*d[4];}
      decks.push({d,h,own});
    }
    // Terraces of one height keep apart. The outer one moves away from the middle.
    const shift=(e,x,z)=>{for(const r of [e.d,e.h,...e.own]){r[1]+=x;r[3]+=z;}};
    decks.sort((a,b)=>Math.abs(a.d[1])-Math.abs(b.d[1]));
    for(let n=0;n<16;n++)for(const [i,a] of decks.entries())for(const b of decks.slice(i+1)){
      if(a.d[1]*b.d[1]<0||Math.abs(a.d[2]-b.d[2])>5)continue;
      const x=b.d[1]-a.d[1],z=b.d[3]-a.d[3],r=hypot(x,z),gap=rim*(a.d[4]+b.d[4])+.5-r;
      if(gap>0)shift(b,(x||.01)/r*gap,z/r*gap);
    }
    // Trees and far towers of the lake grow beside a terrace, never through it.
    const own=new Set(decks.flatMap(e=>e.own));
    for(const r of list)if(/^(tree|grove|far)$/.test(r[0])&&!own.has(r))for(let n=0;n<3;n++)for(const {d} of decks){
      if(d[2]>4+r[2])continue;                         // it floats above them
      const x=r[1]-d[1],z=r[3]-d[3],q=hypot(x,z),least=rim*d[4]+(r[0]==='far'?4.2:1.1)*r[4];
      if(q<least){r[1]=d[1]+x/q*least;r[3]=d[3]+z/q*least;}
    }
  }
  const colour=h=>new THREE.Color('#'+h);
  function compose(i){
    const o=lands[i%lands.length],list=[];
    o.build(list,dice(410+i*7919));settle(list);
    return {list,o,colour};
  }
  return {lands,compose,colour};
})();
