// Where the balusters and the columns stand. Measured on the placements that
// are drawn and on the volumes that stop a visitor, never on a second plan.
//   node tests/scene/check-positions.cjs [list]   prints every finding
'use strict';
const assert=require('node:assert/strict');
const {abs,hypot,sin,cos,max,min,round,sqrt,PI}=Math;
module.exports=function checkPositions(a,list=false){
  const {gates404:g,ponds402:ponds,window:win,walk404:walk,realm402:realm,estates404:estates,houses404:houses,
    court,poolTower404:gallery,lecture404:hall,classic404:classic,assembly404:assembly,plinths404,lakePlans404}=a;
  const {onRoad,avenues404}=win.__roads,found=new Map(),stats={};
  const note=(kind,text)=>{if(!found.has(kind))found.set(kind,[]);found.get(kind).push(text);};
  const at=(x,z)=>x.toFixed(1)+','+z.toFixed(1);
  const lamps=g.batches.at(-1).where;
  const spans=g.panels.map(([x,,z,s,t])=>({x,z,s,ux:cos(t),uz:-sin(t),h:1.25*s}));
  // Distance in plan from a point to a run of handrail.
  const reach=(p,x,z)=>{
    const t=max(-p.h,min(p.h,(x-p.x)*p.ux+(z-p.z)*p.uz));
    return hypot(x-p.x-t*p.ux,z-p.z-t*p.uz);
  };

  // 1. Posts and spans: every end has its post, evenly spaced, never doubled.
  const key=(x,z)=>round(x*20)+','+round(z*20),posts=new Map(),links=new Map();
  for(const [x,,z] of g.posts){
    if(posts.has(key(x,z)))note('兩柱重疊',at(x,z));
    posts.set(key(x,z),[x,z]);links.set(key(x,z),[]);
  }
  const post=(x,z)=>{for(const i of [0,-1,1])for(const j of [0,-1,1]){const k=(round(x*20)+i)+','+(round(z*20)+j);if(posts.has(k))return k;}};
  for(const p of spans){
    if(abs(p.s-1)>.02)note('欄板長短不一',at(p.x,p.z)+' '+(2.5*p.s).toFixed(2)+' m');
    const ends=[-1,1].map(s=>post(p.x+s*p.h*p.ux,p.z+s*p.h*p.uz));
    if(!ends[0]||!ends[1]){note('欄端沒有柱',at(p.x,p.z));continue;}
    links.get(ends[0]).push(ends[1]);links.get(ends[1]).push(ends[0]);
  }
  const seen=new Set(),runs=[];
  for(const k of posts.keys()){
    if(seen.has(k))continue;
    const run=[k];seen.add(k);
    for(const q of run)for(const n of links.get(q))if(!seen.has(n)){seen.add(n);run.push(n);}
    runs.push(run.map(q=>posts.get(q)));
  }
  stats['欄楯段數']=runs.length;
  for(const run of runs)if(run.length<4)note('零碎的短欄',run.length+' 柱 '+at(...run[0]));
  for(const [x,z] of posts.values())if(abs(x)<222&&!post(-x,z)&&!(max(abs(-x-court.centre.x),abs(z-court.centre.z))<48))note('左右不對稱',at(x,z));

  // 2. A gold road carries nothing.
  const road=(x,z,r)=>onRoad(x,z,r);
  for(const p of spans)for(let t=-1;t<=1;t+=.1)if(road(p.x+t*p.h*p.ux,p.z+t*p.h*p.uz,.2)){note('欄楯跨上金道',at(p.x,p.z));break;}
  for(const [x,z] of posts.values())if(road(x,z,.2))note('欄柱在金道上',at(x,z));
  for(const [x,,z] of lamps)if(road(x,z,.55))note('寶燈在金道上',at(x,z));
  const shafts=[];                                          // every standing column: name, x, z, radius
  for(const [x,z,r,,dx,dz] of houses.walls)if(!dx&&!dz&&r>.2)shafts.push(['居舍',x,z,r]);
  for(const [x,z,r,,dx,dz] of gallery.walls)if(!dx&&!dz&&r>.3)shafts.push(['觀池寶樓',x,z,r]);
  for(const [x,z,r] of court.pillars)shafts.push(['寶樹光庭',x+court.centre.x,z+court.centre.z,r]);
  for(const s of [-1,1])for(const [u,v] of hall.columns)
    shafts.push(['七寶講堂',s*(hall.site[0]-v*hall.unit),hall.site[1]+s*u*hall.unit,.16*hall.unit]);
  for(const [x,,z,s,t] of realm.extras)for(let i=0;i<8;i++)shafts.push(['八角寶閣',x+sin(t+i*PI/4)*4*s,z+cos(t+i*PI/4)*4*s,.25*s]);
  stats['柱']=shafts.length;
  for(const [name,x,z,r] of shafts)if(road(x,z,r))note('柱立在金道上',name+' '+at(x,z));
  for(const d of estates.all){
    let hit=0;for(let u=-13;u<=13;u+=.5)for(let v=-13;v<=13;v+=.5){const [x,z]=d.point(u,v);if(houses.floor(x,z,d.y)!=null&&road(x,z,0))hit++;}
    if(hit)note('樓閣壓在金道上',d.name+' '+at(d.x,d.z));
  }
  for(const [x,z,w,h] of estates.canals)for(let t=-1;t<=1;t+=.05)if(road(x,z+t*h,0)||road(x+w,z+t*h,0)){note('水渠切斷金道',at(x,z));break;}

  // 3. Rails against trunks, flowers of the assembly, houses and the ground.
  const floor=(x,z)=>gallery.floor(x,z,0)??court.floor(x,z)??houses.floor(x,z,0)??classic.floor(x,z)??realm.floor(x,z);
  let trunk=Infinity,seat=Infinity;
  for(const [x,,z,s] of realm.treeSets.flat())if(road(x,z,.893*s))note('樹幹在金道上',at(x,z));
  const plants=realm.treeSets.flat().map(([x,,z,s])=>[x,z,.893*s]);
  for(const [x,z,r] of plants)for(const p of spans)if(abs(x-p.x)<5&&abs(z-p.z)<5){
    const d=reach(p,x,z)-.09-r;trunk=min(trunk,d);if(d<.08)note('欄楯貼到樹幹',at(p.x,p.z)+' 差 '+d.toFixed(2)+' m');
  }
  for(const {x,z,H} of assembly.slots)for(const p of spans)if(abs(x-p.x)<8&&abs(z-p.z)<8)seat=min(seat,reach(p,x,z)-.68*H);
  if(seat<1)note('欄楯貼到聽法的蓮座',seat.toFixed(2)+' m');
  stats['欄楯到樹幹最近']=+trunk.toFixed(2);stats['欄楯到蓮座最近']=+seat.toFixed(2);
  for(const p of spans)for(const t of [-.98,0,.98]){
    const x=p.x+t*p.h*p.ux,z=p.z+t*p.h*p.uz;
    if(floor(x,z)!==0){note('欄腳不在地面',at(x,z));break;}
  }
  for(const w of [...houses.walls,...gallery.walls,...classic.walls])for(const p of spans)
    if(abs(w[0]-p.x)<14&&abs(w[1]-p.z)<14&&reach(p,w[0],w[1])<w[2]+.4&&!w[4]&&!w[5])note('欄楯穿過樓柱',at(w[0],w[1]));

  // 4. The way from the three upper pools to the three seats is open.
  for(const p of spans)if(abs(p.x)<140&&p.z<avenues404.front)note('欄楯橫在三聖座前',at(p.x,p.z));
  for(const [x0,x1] of [[0,0],[-96,-94],[96,94]])for(const p of spans)if(p.z<-40&&p.z>-212){
    const x=x0+(x1-x0)*(p.z+36)/-176;if(abs(p.x-x)<4.25+p.h*abs(p.ux))note('欄楯擋在上品池往三聖的路上',at(p.x,p.z));
  }

  // 5. Walk every way in. The same feet, floors and obstacles as the game.
  const EYE=1.6;let walks=0;
  function stroll(name,line,level,slack=.45){
    walks++;
    const p={x:line[0][0],z:line[0][1],feet:0},f=(x,z)=>{
      const h=gallery.floor(x,z,p.feet)??court.floor(x,z)??houses.floor(x,z,p.feet)??classic.floor(x,z)??realm.floor(x,z);
      return h==='water'?-1:h;};
    p.feet=f(p.x,p.z);
    for(const [X,Z] of line.slice(1)){
      const n=Math.ceil(hypot(X-p.x,Z-p.z)/.1),dx=(X-p.x)/n,dz=(Z-p.z)/n;
      for(let i=0;i<n;i++){
        p.x+=dx;p.z+=dz;walk.resolve(p);
        const h=f(p.x,p.z);
        if(h-p.feet>.45){note('走道有落差',name+' '+at(p.x,p.z)+' '+(h-p.feet).toFixed(2));return;}
        p.feet=h;
      }
      if(hypot(X-p.x,Z-p.z)>slack){note('走不過去',name+' 停在 '+at(p.x,p.z)+'，應到 '+at(X,Z));return;}
    }
    if(level!=null&&abs(p.feet-level)>.05)note('沒有走到該到的樓面',name+' '+p.feet.toFixed(2)+'，應為 '+level.toFixed(2));
  }
  for(const [i,q] of ponds.entries())for(let k=0;k<4;k++)for(const u of [-2.9,0,2.9]){
    const s=sin(k*PI/2),c=cos(k*PI/2),P=(d,e)=>[q.x+s*d+c*e,q.z+c*d-s*e];
    stroll('第'+(i+1)+'池第'+(k+1)+'階',[P(43,u),P(33.5,u)]);
  }
  for(const f of court.flights)for(const u of [-.8,0,.8])
    stroll('光庭'+f.name,[(f.steps-1)*f.run+.3,-.7].map(d=>[court.centre.x+f.x+f.n*d+f.c*u*f.width,court.centre.z+f.z+f.c*d-f.n*u*f.width]),f.h);
  for(const q of gallery.sites)for(const u of [-4.5,0,4.5])stroll('觀池寶樓前階',[q.point(u,-19),q.point(u,-9)],gallery.deck);
  for(const q of gallery.sites)for(const s of [-1,1]){
    // Both returns: up the outer flight, across the landing, up the inner one.
    const [f1,f2]=[0,1].map(l=>gallery.flights.find(f=>f.s===s&&f.l===l)),P=(u,v)=>q.point(u,v);
    const foot=f=>-f.side*(gallery.flight+.9);
    stroll('觀池寶樓登樓',[P(0,-9),P(f1.u,-9),P(f1.u,foot(f1)),P(f1.u,-foot(f1)),P(f2.u,-foot(f1)),P(f2.u,foot(f2)),P(f2.u,-foot(f2))].filter(Boolean),gallery.floors[2],.6);
  }
  for(const s of [-1,1])for(const u of [-.8,0,.8]){
    const X=v=>s*(hall.site[0]-v*hall.unit),Z=hall.site[1]+s*u*hall.unit;
    stroll('七寶講堂前階',[[X(4),Z],[X(2.45),Z]],hall.platform);
  }
  for(const d of estates.all)for(const u of [-1,0,1]){
    const [from,to]=[[21,6],[14.5,5],[17,4.4]][d.kind];
    stroll(d.name+' '+at(d.x,d.z),[d.point(u,from),d.point(u,to)],d.y);
  }
  for(const [x,y,z,s] of realm.extras)for(let k=0;k<4;k++){
    const n=sin(k*PI/2),c=cos(k*PI/2);
    stroll('八角寶閣',[[x+n*7*s,z+c*7*s],[x,z]],y+.5*s);
  }
  stats['走過的路']=walks;
  if(list){for(const [k,l] of found)console.log(k,l.length,'處：',[...new Set(l)].slice(0,40).join('；'));}
  console.log('Positions',JSON.stringify(stats));
  if(!list)assert.equal([...found].map(([k,l])=>k+' '+l.length+'：'+l[0]).join('\n'),'');
  return found;
};
if(require.main===module)require('./simulation.cjs')(process.argv.includes('compact')).then(a=>module.exports(a,process.argv.includes('list'))).catch(e=>{console.error(e);process.exit(1);});
