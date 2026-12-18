// Orthographic study of Maitreya in añjali. The crown, brow and chin are
// registered to the same 1,000 divisions used here. +Z faces the visitor.
function maitreyaBody404(f){
  const {V,PI,tau,sin,cos,smooth,g,profile,seg,part,h,nr,far,hue:c,skin,au,mix}=f;
  const {abs,max}=Math;
  const metre=p=>p.multiplyScalar(.001);
  const patch=(m,n,sample,wrap=false)=>f.grid(m,n,(...args)=>{
    const [p,...attrs]=sample(...args);return [metre(p),...attrs];
  },wrap);
  const cord=(fn,w,col=c.sun,k=au,n=seg(48,24,12,6),m=seg(7,5,3,3))=>
    f.sweep(t=>metre(fn(t)),typeof w==='function'?t=>.001*w(t):w*.001,col,k,n,m);
  // One welded control cage per branching surface. Unused vertices in a
  // cut-out would corrupt subdivision, so create each ring on demand.
  function cage(shoulders=false){
    const points=[],faces=[];
    const put=(p,col=c.peach)=>points.push([p.x*.001,p.y*.001,p.z*.001,...f.rgb(col)])-1;
    const loop=(a,b,reverse=false)=>{
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        const q=[a[i],a[j],b[j],b[i]];
        faces.push(reverse?q.reverse():q);
      }
    };
    function finish(levels,sign=1,detail){
      if(shoulders){
        // Relax the unevenly spaced rings only at the shoulder junction.
        const adj=points.map(()=>new Set());
        for(const row of faces)for(let j=0;j<row.length;j++){
          const x=row[j],y=row[(j+1)%row.length];adj[x].add(y);adj[y].add(x);
        }
        for(let pass=0;pass<(nr?4:1);pass++){
          const previous=points.map(p=>p.slice(0,3));
          for(const [i,p] of points.entries()){
            const k=.47*smooth(.074,.133,abs(p[0]))*g(p[1]-.567,.069);
            if(k<.001)continue;
            for(const j of adj[i])for(let a=0;a<3;a++)p[a]+=(previous[j][a]-previous[i][a])*k/adj[i].size;
          }
        }
      }
      const shell=refine404(points,faces,levels);
      if(detail)for(let i=0;i<shell.data.length;i+=6)detail(shell.data,i);
      if(sign<0){
        for(let i=0;i<shell.data.length;i+=6)shell.data[i]*=-1;
        const idx=shell.indices;
        for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];
      }
      f.sculpt(shell,skin);
    }
    return {put,loop,finish,faces};
  }
  const shape=profile([
    [165,144,111,-16],[201,153,118,-14],[246,146,118,-13],[273,141,119,-13],
    [318,132,115,-17],[361,130,113,-21],[398,135,114,-22],[443,147,115,-24],
    [478,153,116,-25],[515,158,115,-26],[551,158,110,-28],[578,158,102,-30],
    [598,155,96,-31],[615,142,89,-30],[625,116,79,-27],[637,85,71,-19],
    [646,65,66,-12],[654,59,65,-10],[669,58,68,-8],[687,60,73,-6],[704,54,64,-6]
  ]);
  // The chest rises out of the rib cage and folds back under the axilla.
  // The three creases below the chin are in the neck profile itself.
  function anatomy(a,y){
    const [w,d,o]=shape(y),sn=sin(a),cs=cos(a);
    const x=w*sn,b=abs(x),r=g(b-88,59);
    let z=o+d*cs;
    const groove=g(y-(614+.00112*b*b),2.21)+.86*g(y-(627+.00131*b*b),2.13)+.67*g(y-(640+.00145*b*b),2.13);
    if(cs>=0){
      const breast=18*r*g(y-470,53)+5*g(b-72,65)*g(y-499,58);
      const hollow=3.8*g(y-(418+.002*(b-91)**2),6.5)*g(b-91,54);
      const clavicle=(2.7*g(y-594-.064*b,7)-1.8*g(y-603-.034*b,5))*g(b-78,60);
      z+=(breast-hollow+clavicle-1.6*g(b,16)*g(y-519,71)-4*g(b,13)*g(y-599,9)
        -6.7*g(x,7)*g(y-271,3)+2.8*g(y-269,42)*g(b,85)+1.53*g(b-101,6)*g(y-460,5)
        -1.37*groove)*smooth(0,.42,cs);
    }else{
      z+=(5.1*g(b,15)*g(y-481,136)-7.8*g(b-75,49)*g(y-516,65)
        +4.6*g(b-(49+(y-407)*.135),8)*g(y-485,54))*smooth(0,.45,-cs);
    }
    const hollow=7.3*g(y-475,48)*smooth(.75,.993,abs(sn));
    return V(x-hollow*sn,y+11.8*g(y-605,17)*smooth(.59,1,abs(sn)),z);
  }
  const shade=(a,y)=>{
    const b=abs(sin(a)*shape(y)[0]),front=cos(a)>0;
    const occlusion=(front?.422*g(b-100,7.2)*g(y-460,6.1)+.537*g(b,7.3)*g(y-271,3.14)+.31*g(y-667,12)
      +.13*g(b-93,48)*g(y-418,10):.11*g(b,21)*g(y-499,81))+.14*g(b-143,18)*g(y-466,68);
    return mix(c.peach,'b95844',occlusion);
  };
  const model={...f,metre,patch,cord,cage,shape,anatomy};
  part(6);
  const {put,faces,loop,finish}=cage(true);
  const N=seg(72,36,24,12),quarter=N/4,gap=seg(7,4,2,1);
  const low=far?[178,266,352,454]:h?[174,218,251,263,268,271,275,282,305,334,363,393,412,420,427,441,453,459,464,471,485,498]:
    nr?[174,231,264,271,282,330,383,412,427,460,484,498]:[174,245,274,329,388,426,463,489];
  const height=seg(11,6,4,2);
  const rings=low.concat(Array.from({length:height+1},(_,j)=>508+j*97/height),
    h?[611,616,620,624,628,632,635,638,641,644,647,650,654,659,666,677,693,704]:
    nr?[614,622,632,638,644,650,659,675,704]:[621,637,650,668,704]);
  const j0=low.length,j1=j0+height;
  const grid=rings.map(()=>[]);
  function id(i,j){
    i=(i+N)%N;
    if(grid[j][i]===undefined)grid[j][i]=put(anatomy(i*tau/N,rings[j]),shade(i*tau/N,rings[j]));
    return grid[j][i];
  }
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){
    if(j>=j0&&j<j1&&abs((i+.5)%(2*quarter)-quarter)<gap)continue;
    faces.push([id(i,j),id(i+1,j),id(i+1,j+1),id(i,j+1)]);
  }
  faces.push(grid[0].slice().reverse(),grid.at(-1).slice());
  // Opposite points of each deltoid section, then centre and two
  // conjugate radii through the elbow. The inside of the bent arm is short,
  // while the olecranon sweeps a broad continuous arc on the outside.
  const root=[
    [166,612,156,506,-32,72],[185,603,157,503,-33,73],
    [204,590,156,498,-34,73],[217,573,154,492,-35,71],
    [225,551,153,482,-35,66],[230,525,151,469,-34,61],
    [233,502,150,456,-33,58],[236,480,149,444,-31,56],
    [238,463,149,441,-28,55],[240,450,152,429,-26,54]
  ].map(([a,b,x,y,z,w])=>[(a+x)*.5,(b+y)*.5,z,0,0,-w,(a-x)*.5,(b-y)*.5,0]);
  const arm=root.concat([
    [201,421,-22,9,-5,-54,44,10,7],[206,399,-15,17,-13,-52,43,9,14],
    [211,378,-8,22,-24,-49,41,8,20],[212,358,0,25,-38,-43,40,6,24],
    [210,344,11,27,-48,-35,39,4,27],[205,338,22,26,-53,-27,38,2,30],
    [196,336,34,22,-55,-19,36,0,34],[180,342,54,10,-51,-6,33,-2,36],
    [157,352,72,-5,-48,6,30,-3,36],[131,365,91,-11,-44,9,27,-2,34],
    [101,383,111,-11,-36,8,23,-1,30],[75,400,128,-9,-31,7,18,0,25],
    [56,412,141,-7,-27,6,16,0,22],[49,416,146,-6,-24,5,14,0,20],
    [44,420,149,-4,-20,4,11,0,16]
  ]);
  for(const sign of [-1,1]){
    const boundary=[],angles=[];
    function edge(i,j,k,t){boundary.push(id(sign*(quarter+i),j));angles.push(PI*(1.25+.5*(k+t)));}
    for(let i=0;i<2*gap;i++)edge(i-gap,j0,0,i/(2*gap));
    for(let j=0;j<height;j++)edge(gap,j0+j,1,j/height);
    for(let i=0;i<2*gap;i++)edge(gap-i,j1,2,i/(2*gap));
    for(let j=0;j<height;j++)edge(-gap,j1-j,3,j/height);
    let prev=boundary;
    for(const [j,row] of arm.entries()){
      if(far&&![1,4,8,11,13,15,17,19,22,24].includes(j)||!nr&&!far&&[1,3,5,7,9,12,14,16,23].includes(j))continue;
      const [x,y,z,ax,ay,az,bx,by,bz]=row;
      const ring=angles.map(a=>{
        const u=cos(a),v=sin(a),flex=g(j-14,2.9);
        const q=V(x+u*ax+v*bx,y+u*ay+v*by,z+u*az+v*bz);
        q.x+=2.36*v*g(j-4.3,2.81)+1.89*max(0,-v)**3*g(j-3,4.1);
        q.z+=2.17*g(j-7,3.51)*max(-u,0);
        q.y-=1.36*flex*g(u-.98,.17);
        q.x*=sign;
        return put(q,mix(c.peach,'ca5943',.11*flex+.215*g(j-4,4.2)*max(-v,0)**3+.21*flex*g(u+.99,.117)));
      });
      loop(prev,ring,sign<0);prev=ring;
    }
    faces.push(sign<0?prev.reverse():prev);
  }
  finish(nr?1:0);
  maitreyaJewels404(model);
  maitreyaHands404(model);
  maitreyaRobe404(model);
}

// Three goldsmith's profiles. The upper armlets open into a lotus boss,
// the cuffs have a narrower chased field, and the belt carries one blue
// stone. Engraving follows the curved face of each piece.
function maitreyaJewels404(f){
  const {V,PI,tau,sin,cos,nr,h,far,seg,part,hue:c,mix,patch,cord,au}=f;
  const yellow='ebaa42',warm='ffdc78',deep='ad551b',edge='ffe797';
  part(7);
  function band(point,height,rise,s=1){
    const rows=nr?[[-.84,-1],[-1,-.48],[-1,.38],[-.94,.86],[-.82,1],[-.73,.5],[-.61,.61],
      [0,.798],[.61,.61],[.73,.5],[.82,1],[.94,.86],[1,.38],[1,-.48],[.84,-1],[-.84,-1]]:
      far?[[-.8,-.72],[-1,.69],[.08,1],[1,.69],[.8,-.72]]:[[-1,-.34],[-1,.65],[-.77,1],[0,.68],[.77,1],[1,.65],[1,-.34]];
    patch(seg(56,30,16,10),rows.length-1,(u,t,i,j)=>{
      const [k,r]=rows[j];
      const col=r<.55?deep:Math.abs(k)>.75?warm:yellow;
      return [point(s*u*tau,k*height,r*rise),col,au];
    },true);
    if(h)for(const sign of [-1,1])cord(t=>point(t*tau,sign*.837*height,rise),.061*height,edge,au,56,5);
  }
  function boss(at,rx,ry,jewel=false){
    const tiers=nr?[[1.06,-1,deep],[1.027,.9,yellow],[.976,1.49,warm],[.89,1.61,edge],
      [.826,.68,deep],[.757,1.06,yellow],[.71,1.91,edge],[.66,2.03,warm],[.63,1.66,deep],[.53,2.1,yellow],
      [.37,2.72,warm],[.038,3.1,edge]]:[[1.06,-1,yellow],[.89,1.61,warm],[.61,1.3,deep],[.02,3.1,warm]];
    patch(seg(36,20,12,8),tiers.length-1,(u,t,i,j)=>{
      const [r,d,col]=tiers[j],a=tau*u;
      return [at(rx*r*cos(a),ry*r*sin(a),d),col,au];
    },true);
    if(jewel){
      const p=f.metre(at(0,0,2.95));
      f.jewel(p,.00973,.0147,.008,'0d8dda',nr);
      if(nr)f.oval(p.clone().add(V(-.0029,.0054,.0071)),.00154,.0023,.00084,'c5f8ff',f.nacre,9,5);
    }
  }
  // A raised tendril is drawn in unrolled arc length, including its curl.
  function scroll(point,x,y,spread,depth,side,d){
    const at=t=>{
      const a=PI*(.87-2.1*t),r=(1-.89*t);
      return point(x+side*spread*(.806*t+.456*r*cos(a)),y+depth*r*sin(a),d+.36*sin(PI*t));
    };
    cord(at,t=>.18+depth*.122*(.51+.67*sin(PI*t)),warm,au,seg(24,12),seg(5,4));
    if(h)cord(t=>at(t).add(V(0,-.731,0)),depth*.061,deep,au,18,3);
  }
  for(const sign of [-1,1])for(const arm of [false,true]){
    const centre=arm?V(194,452,-28):V(52.8,414,143);
    const D=(arm?V(.226,-.97,.113):V(-.744,.414,.551)).normalize();
    const U=arm?V(.072,-.052,-1):V(-.269,-1,.238);
    const W=D.clone().cross(U).normalize();U.crossVectors(W,D);
    const outset=far?2.97:nr?0:1.36;
    const w=(arm?57.6:30.2)+outset,b=(arm?47.3:26.8)+outset;
    const height=arm?13.8:6.54,rise=arm?3.62:3.46;
    const angle=PI*.567;
    function p(a,y,d){
      const q=centre.clone().addScaledVector(U,(w+d)*cos(a)).addScaledVector(W,(b+d)*sin(a)).addScaledVector(D,y);
      q.x*=sign;return q;
    }
    band(p,height,rise,sign);
    const at=(x,y,d)=>p(angle-x/w,-y,d+rise*.708);
    if(arm){
      if(!far){
        for(let i=0;i<6;i++){
          const a=tau*i/6,reach=i%3?24.24:35.94;
          patch(seg(11,6,3),seg(15,8,4),(u,t)=>{
            const width=(i%3?5.3:9.86)*(.066+sin(PI*t)**.816);
            const across=width*(2*u-1),l=9+t*(reach-9);
            const d=.21+2.34*sin(PI*u)*sin(PI*t)-1.02*Math.abs(2*u-1)**2;
            return [at(l*sin(a)+across*cos(a),l*cos(a)-across*sin(a),d),
              mix(yellow,edge,.75*sin(PI*u)),au];
          });
          if(h)cord(t=>at((13+t*(reach-14))*sin(a),(13+t*(reach-14))*cos(a),2.64-2.36*t),.622,warm,au,11,5);
        }
      }
      boss(at,14.8,20.7);
      if(nr)for(const s of [-1,1]){
        for(let j=0;j<4;j++)scroll(at,s*(33+34*j),0,24,9.27,s,.6);
        for(const k of [-1,1])scroll(at,s*15.2,k*15.2,9.23,5.34*k,s,1.66);
      }
    }else if(nr){
      const cycles=h?9:6;
      for(let j=0;j<cycles;j++){
        const a=tau*j/cycles;
        const leaf=t=>p(a+t*tau/cycles,2.86*sin(tau*t),rise*.827+.18*sin(PI*t));
        cord(leaf,t=>.33+.694*sin(t*PI)**2,edge,au,seg(15,9),seg(5,3));
        if(h)cord(t=>p(a+(.14+.52*t)*tau/cycles,-1.3-1.62*sin(PI*t),rise*.827),t=>.21+.57*sin(t*PI),deep,au,7,4);
      }
    }
  }
  const belt=(a,y,d)=>{
    const k=sin(a),under=f.smooth(.796,.425,cos(a));
    return V((153+d-12*under)*k,224+16*k*k+y-17*under,(123+d-14*under)*cos(a)-13);
  };
  band(belt,18.3,4.1);
  const at=(x,y,d)=>belt(x/153,y,d+3.59);
  if(nr)for(const s of [-1,1]){
    for(let j=0;j<5;j++)scroll(at,s*(39+40*j),0,29,12.92,s,.24);
    if(h)cord(t=>at((19+163*t)*s,-6.9+3.56*cos(tau*4*t),.19),.867,warm,au,66,5);
  }
  boss(at,16.35,22.93,true);
}
