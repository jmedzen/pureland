// 水精華館. Eight outward curling lights on a branching gold framework,
// a jewel harp floating in the open chamber. The shape and glass divisions
// are shared with the ray / canopy intersection in rooms.js.
function petalHall404(k){
  const {V,P,PI,tau,sin,cos,low,grid,lathe,rod,ring,sweep,cubic,ellipsoid,bead,mix,garland,drop,
    site,batch,wall,border,boss,wheel,compass,au,jade,nacre,crystal,marble,silver,lamp,
    ice,ocean,indigo,ruby,high,moon,gold,turq,amber}=k;
  const R=9.754,N=8,sector=tau/N,leaves=wheel(N),columns=wheel(N,R,0,1,.5);
  const iris='7248ca',azure='295bd4',spring='18cca8',peacock='0a80ae',rose='fe6168',honey='ffba41';
  const o=V();
  function glassPoint(u,t,lift=0){
    const bloom=cos(PI*(u-.5))**2;
    const tip=R+2.895*bloom;
    const r=1.144+(tip-1.144)*t;
    return P((u-.5)*sector,r,5.166+8.524*(1-t*t)+4.497*bloom*t*t*t*t+lift);
  }
  const hue=(u,t)=>{
    const bands=[azure,iris,rose,honey,turq,spring,peacock,azure];
    const i=Math.min(6,Math.floor(7*t));
    return mix(bands[i],bands[i+1],.05+.93*(7*t-i));
  };
  grid(low?24:48,low?18:36,(u,t)=>{
    const p=glassPoint(u,t);
    const v=.5+.5*cos((u-.5)*tau*6);
    const c=mix(hue(u,t),ice,.011+.113*v);
    return [p,c,crystal,0,u,t];
  });
  batch('弧面彩璃',leaves,205,true);
  // Twin curving mullions between each lobe. The second pair turns back
  // from the lip towards the central spine like a peacock eye.
  for(const s of [-1,1]){
    sweep(t=>glassPoint(.5+s*.5,t,.005),t=>.102+.044*t,gold,au,28,8);
    sweep(t=>glassPoint(.5+s*.479,t,.066),.026,high,au,25,5);
    sweep(t=>glassPoint(.5+s*.378*sin(PI*t)**.73,t,.048),t=>.047+.022*t,high,au,30,6);
    sweep(t=>glassPoint(.5+s*.378*sin(PI*t)**.73,t,-.073),.027,gold,au,27,5);
    sweep(t=>glassPoint(.5+s*.205*sin(PI*t)**.664,.267+t*.678,.016),t=>.051-.015*t,gold,au,27,6);
    for(let j=0;j<5;j++){
      const r=j*.149+.117;
      sweep(t=>glassPoint(.5+s*t*.5,r+.139*(1-t)*Math.sqrt(t),.016),.026,high,au,19,5);
    }
    for(let j=0;j<4;j++){
      const a=.5+s*(j+.5)/8;
      sweep(t=>glassPoint(a,t),.014,high,au,21,4);
    }
    const loop=t=>glassPoint(.5+s*.119*sin(PI*t),.531+.263*t,.024);
    sweep(loop,.033,high,au,16,6);
  }
  sweep(t=>glassPoint(.5,t),t=>.054+.074*t**3,high,au,30,7);
  sweep(t=>glassPoint(t,1),.139,gold,au,36,8);
  sweep(t=>glassPoint(t,.983,.093),.049,high,au,33,6);
  sweep(t=>glassPoint(t,.927,-.026),.058,high,au,33,6);
  for(let j=1;j<16;j++){
    const p=glassPoint(j/16,1,-.128);
    drop(p,j%2?.865:1.374,j%2?rose:turq);
  }
  batch('金縷孔雀翎',leaves,145);
  // Pearl strings criss-cross the undercroft. They are hung well clear
  // of the chamber so the sky and surrounding trees remain visible.
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const a=.286+j*.187;
      garland(t=>glassPoint(t,a+.136*t*side,-.052-.286*sin(t*PI)),.024,28);
    }
  }
  batch('珠網交露',leaves,78,false,false);
  for(const [x,,z] of columns)wall(x,z,.515,5.22);
  lathe(o,[[.783,-.003],[.779,.155],[.643,.204],[.607,.31],[.572,.471],[.49,.581],[.382,.916],
    [.269,1.394],[.248,2.382],[.305,3.567],[.443,4.157],[.547,4.661],[.228,5.185]],
    crystal,60,spring,.081,10);
  for(const [r,y,d] of [[.762,.119,.038],[.64,.206,.021],[.581,.431,.056],[.482,.61,.024],
    [.304,3.478,.039],[.54,4.623,.028]])ring(V(0,y),r,d,high,au,31,6);
  for(let i=0;i<10;i++){
    const a=i*PI/5;
    const stem=t=>P(a+.534*t,.241+.354*(2*t-1)**2,.347+4.211*t);
    sweep(stem,t=>.026+.031*(2*t-1)**2,gold,au,16,6);
    const end=stem(1);
    ellipsoid(end,.079,.386,i%2?rose:azure,crystal,8,5);
  }
  batch('孔雀石曲柱',columns,172,true);
  for(const side of [-1,1]){
    // Bring the keystone and the glass rib into this column's frame.
    // The stems then meet their supports even with a different bay count.
    const keystone=P(side*sector*.5,R,4.689+1.749).sub(V(0,0,R));
    const leafJoint=glassPoint(.5-side*.3125,.858,-.014)
      .applyAxisAngle(V(0,1,0),side*sector*.5).sub(V(0,0,R));
    const branch=cubic(V(0,2.047),V(.005,4.16),V(side*1.944,4.112,-.124),keystone);
    const rib=cubic(V(0,.409),V(-side*.581,2.287,.124),V(side*.108,4.095,.223),branch(.785));
    sweep(branch,t=>.115+.112*(1-t)**2,gold,au,21,8);
    sweep(rib,t=>.035+.047*t,high,au,19,6);
    sweep(cubic(V(0,2.731),V(0,5.03),V(.18*side,4.37,-.54),leafJoint),
      t=>.241-.132*t,high,au,16,8);
    const tendril=t=>{
      const a=2.318*PI*t-.7,r=1-t*.816;
      return V(side*(1.46+r*cos(a)),4.195+r*sin(a),-.096);
    };
    sweep(tendril,t=>.042+.041*(1-t),gold,au,31,7);
    sweep(cubic(branch(.372),V(.875*side,3.752,-.107),V(1.58*side,2.77,-.093),tendril(0)),
      t=>.111-.028*t,gold,au,16,7);
    ellipsoid(V(side*1.474,4.199,-.093),.132,.204,ice,nacre,8,6);
  }
  batch('金縷花枝',columns,132);
  // Arched lunettes between alternating bays, with a central aureole.
  // A narrow ribbon of coloured glass winds up the ogee at each side.
  const portal=t=>P(sector*(t-.5),R,4.689+1.749*sin(PI*t));
  sweep(portal,.169,ocean,jade,26,9);
  for(const s of [-1,1]){
    sweep(t=>P(sector*(t-.5),R+s*.156,4.642+1.716*sin(t*PI)),.043,high,au,26,6);
    const path=t=>P(s*.5*sector*(1-t),R+1.318*t,5.115+3.92*sin(PI*t*.513));
    sweep(path,t=>.166-.081*t,gold,au,26,8);
    for(let j=1;j<=4;j++){
      const point=portal(.5+s*j*.085),q=path(1-.17*j);
      const b=point.clone().lerp(q,.54);
      rod(point,q,.021,gold,au);
      ellipsoid(b,.064,.13,j%2?rose:honey,crystal,9,6);
    }
  }
  const eye=V(0,7.686,R+.601);
  boss(eye.x,eye.y,eye.z,1.167,12,azure,high);
  for(const z of [-.095,.074])sweep(t=>eye.clone().add(V(sin(tau*t)*1.16,cos(tau*t)*1.16,z)),.046,high,au,36,6);
  garland(t=>portal(t).add(V(0,-.16-.568*sin(PI*t)**2)),.048,35);
  drop(V(0,5.735,R),1.21,rose);
  batch('金拱琉璃扇',leaves,133);
  lathe(o,[[1.294,13.492],[1.317,13.593],[1.278,13.824],[1.038,13.958],[.769,13.941],
    [.739,13.686],[.811,13.557],[1.294,13.492]],au,48,high);
  ellipsoid(V(0,13.866),.836,.423,moon,lamp,32,9);
  for(let j=0;j<16;j++){
    const a=j*PI/8;
    garland(t=>P(a,.981,13.576-(2.554-.811*(j%2))*t),.046,19);
    drop(P(a,.981,j%2?11.849:11.047),2.077,j%2?azure:turq);
  }
  batch('金縷華心',[site()],134,true);
  const threshold=wheel(16);
  for(const d of [-1,1]){
    const shape=t=>P(.132*d*sin(PI*t),1.957+6.641*t,.016);
    sweep(shape,t=>.016+.025*sin(t*PI),gold,au,20,5);
    sweep(t=>P(.194*d*sin(PI*t),2.862+5.223*t,.022),.012,high,au,21,4);
  }
  batch('花形界繩',threshold,95,false,false);
  for(const [r,w] of [[1.957,.021],[2.02,.016],[8.672,.027],[8.88,.042],[10.725,.032],[11.037,.021]])
    ring(V(0,.017),r,w,gold,au,96,6);
  batch('璇光圓庭',[site()],116);
  // T0365 · 樂器懸處虛空. The floating harp uses a shared 21-string
  // layout for the framework, selection plane and pitched audio voices.
  const neck=t=>V(-1.383+2.892*t,4.623-1.084*t+.297*cos(PI*(t*2.08+.246)),0);
  const board=t=>V(-1.427+2.761*t,.907+1.496*t-.144*sin(PI*t),0);
  const harp=site(0,0,0);
  sweep(board,t=>.322-.214*t,peacock,jade,34,18,10,.071);
  sweep(neck,t=>.142+.069*cos(t*2*PI)**2,peacock,jade,38,17);
  for(const s of [-1,1]){
    sweep(t=>board(t).add(V(0,-.024,s*(.317-.214*t))),t=>.047-.019*t,high,au,21,6);
    sweep(t=>board(t).add(V(0,-.319+.214*t,0)),t=>.09-.063*t,high,au,20,7);
    sweep(t=>neck(t).add(V(0,.138+.034*cos(t*2*PI)**2,.086*s)),.051,high,au,33,8);
    sweep(t=>neck(t).add(V(0,-.097,s*.117)),.026,gold,au,33,7);
    for(let i=0;i<7;i++){
      const t=.064+i*.137,q=board(t),r=.134-t*.081;
      const c=q.clone().add(V(0,.078,s*(.302-.217*t)));
      boss(c.x,c.y,c.z,r,7,i%2?turq:ruby,high);
    }
  }
  const pillar=cubic(V(-1.384,.778),V(-1.767,1.92),V(-1.874,3.75),V(-1.364,4.884));
  sweep(pillar,t=>.173+.081*Math.cos(t*PI*2),turq,crystal,30,18,6,.088);
  for(let i=0;i<8;i++){
    const a=PI*i/4;
    sweep(t=>P(a+t*PI*1.517,.171+.082*cos(t*tau)).add(pillar(t)),.021,high,au,30,5);
  }
  const head=V(-1.337,4.853);
  for(let j=0;j<2;j++){
    const x=j?1.407:-1.385,y=j?3.688:4.811;
    const scroll=t=>{
      const a=(t*1.492-.607)*tau,r=(j?.521:.413)*(1-.841*t);
      return V(x+sin(a)*r*(j?-1:1),y+cos(a)*r);
    };
    sweep(scroll,t=>.145-.103*t,high,au,38,9);
    ellipsoid(V(x,y),.117,.148,ruby,crystal,14,8);
    for(const z of [-.158,.158])boss(x,y,z,.224,9,rose);
  }
  sweep(cubic(V(1.307,2.376),V(1.741,2.607),V(1.876,3.362),V(1.247,3.927)),
    t=>.143-.059*t,high,au,22,9);
  lathe(V(-1.382,.587),[[.013,-.181],[.17,-.089],[.296,.042],[.347,.118],[.258,.291]],au,17,gold);
  drop(V(-1.378,.497),.623,azure);
  wall(-.06,0,.221,5.11,1.433,0,.572);
  batch('懸空箜篌',[harp],102,true);
  k.strings=[];
  for(let j=0;j<21;j++){
    const t=.069+.0431*j,p=board(t),q=neck((p.x+1.383)/2.892),s=j%5===0;
    k.strings.push([p.x,p.y+.143,q.y-.074]);
    const col=s?'ff9542':j%5===3?'35dfe8':high;
    ellipsoid(q.clone().add(V(0,0,.168)),.037,.039,high,au,9,5);
    ellipsoid(q.clone().add(V(0,0,-.168)),.037,.039,high,au,9,5);
    // Coordinates on these strings are in the harp's own frame. Their UVs
    // encode the string index and distance from the two fixed nodes.
    grid(5,28,(u,t)=>{
      const r=s?.012:.0085;
      const v=p.clone().lerp(q,t).add(P(u*tau,r));
      return [v,col,s?crystal:au,0,2+j,t];
    },true);
  }
  batch('五音弦列',[harp],74,false,false);
  villaTerrace404(k,2);
}
