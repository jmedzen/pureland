// T0366, T1758 II and X0424 II. Two inhabited multi-storey galleries stand
// behind the main pool, mirror images across the central way to the Buddha.
// They are drawn once in metres, (u,v) from the centre, front steps at -v.
// Each front faces the way between them, so the doors lie east and west.
// The footprints, landings and musician seats are shared by all the builders.
const poolTower404=(()=>{
  const x=27,z=72,deck=1.05,storey=6.4,steps=32,rise=storey/steps;
  const width=1.28,flight=6.08,run=2*flight/steps,half=16.54,depth=13.12;
  const entrance=5.28,tread=.574,apron=depth+5*tread;
  // The east bank turns a quarter to the left and the west to the right.
  // Mirrored in u as well, one (u,v) names the same spot in both of them.
  const sites=[1,-1].map(side=>({side,x:side*x,z,a:side*Math.PI/2,
    point:(u,v)=>[side*(x+v),z-u],yaw:a=>side*(a+Math.PI/2)}));
  const local=(X,Z)=>[z-Z,Math.abs(X)-x];
  const nearest=X=>sites[X<0?1:0];
  const floors=[deck,deck+storey,deck+storey*2];
  const levels=[
    {w:half,d:depth,bays:[-14.6,-9.6,-5.6,5.6,9.6,14.6],face:10.4},
    {w:14.95,d:10.93,bays:[-13.34,-9.6,-5.6,5.6,9.6,13.34],face:8.32},
    {w:13.52,d:9.73,bays:[-11.2,-5.6,5.6,11.2],face:7.58}
  ];
  const flights=[],walls=[],columns=[],railings=[],chimes=[],players=[],band=[];
  function wall(u,v,r,h,dx=0,dz=0,base=0){
    for(const q of sites)walls.push([...q.point(u,v),r,h,q.side*dz,-dx,base]);
  }
  function rail(u,v,du,dv,y){
    railings.push({u,v,du,dv,y});
    wall(u,v,.058,y+1.04,du,dv,y-.12);
  }
  for(const [l,{bays,face,w,d}] of levels.entries()){
    const y=floors[l];
    for(const s of [-1,1]){
      for(const u of bays)columns.push([u,y,face*s,l]);
      for(const v of [-1,1])columns.push([s*bays.at(-1),y,v*face/3,l]);
      // The lower front has a five-riser stair and a broad central opening.
      const inset=w-.26,lip=d-.26;
      rail(s*inset,0,0,lip,y);
      if(l===0){
        const len=(inset-entrance)*.5;
        rail(s*(entrance+len),-lip,len,0,y);
        wall(s*entrance,-(depth+apron)/2,.092,deck+.8,0,(apron-depth)/2);
      }else rail(0,s*lip,inset,0,y);
    }
    if(l===0)rail(0,d-.26,w-.26,0,y);
  }
  for(const [u,y,v,l] of columns){
    wall(u,v,.322,y+storey,0,0,y-.1);
    wall(u,v,.47,y+.58,0,0,y-.14);
  }
  // Matched return stairs on both sides. On the middle floor, cross the
  // landing to the inner flight. Preserve the headroom above the lower run.
  for(const s of [-1,1])for(const l of [0,1]){
    const side=l?-1:1,y=floors[l],u=(l?8.21:11.4)*s;
    flights.push({s,l,u,side,y});
    for(const a of [-1,1]){
      const px=u+a*width;
      for(let j=0;j<steps;j++){
        const h=y+(j+1)*rise;
        wall(px,side*((j+.5)*run-flight),.055,h+1.01,0,run*.5,h-.32);
      }
      // The stairs have a solid side and back at the foot, and guards at
      // the long edges of the cut-out above. Leave the head of the run open.
      wall(px,0,.05,y+storey-.2,0,flight,y);
      rail(px,0,0,flight,y+storey);
    }
    wall(u,side*flight,.063,y+storey-.85,width,0,y);
    rail(u,-side*flight,width,0,y+storey);
  }
  // A double ensemble occupies the lateral bays. Lotus platforms and the
  // instruments all face the shared listening aisle down the centre.
  for(let i=0;i<4;i++)for(const s of [-1,1]){
    const u=s*4.48,v=3.57-i*2.38;
    const ins=(i%2?['konghou','yaogu']:['pipa','konghou'])[s>0?1:0];
    band.push({u,v,turn:Math.atan2(-s,-v*.099-.23),ins,hue:(2*i+(s>0?1:0))/12});
    wall(u,v,.79,deck+1.86,0,0,deck-.1);
  }
  // The eastern eight first, then the same eight across the way.
  for(const q of sites)for(const p of band){
    const [px,pz]=q.point(p.u,p.v);
    players.push({x:px,z:pz,yaw:q.yaw(p.turn),ins:p.ins,hue:p.hue});
  }
  function floor(X,Z,h=0){
    const [s,v]=local(X,Z),u=Math.abs(s);
    if(u>half||v>depth||v< -apron)return;
    if(v< -depth){
      if(u>entrance)return;
      return (5-Math.min(4,Math.floor((-depth-v)/tread)))*deck/5;
    }
    for(let l=2;l>=0;l--){
      const y=floors[l],p=levels[l];
      if(u>p.w||Math.abs(v)>p.d)continue;
      if(l>0&&Math.abs(v)<flight&&Math.abs(u-(l===1?11.4:8.21))<width){
        const t=(l===1?v:-v)+flight;
        const target=y-storey+Math.min(steps,1+Math.floor(t/run))*rise;
        if(h>=target-1.35)return target;
        continue;
      }
      if(!l||h>=y-1.35)return y;
    }
  }
  function clear(X,Z,margin=0){
    const [u,v]=local(X,Z);
    return Math.abs(u)<18.6+margin&&Math.abs(v)<16.3+margin;
  }
  // The whole court, with the open way between the two galleries.
  function lot(X,Z,margin=0){
    return Math.abs(Z-z)<18.6+margin&&Math.abs(X)<x+16.3+margin;
  }
  return {x,z,sites,local,nearest,band,deck,storey,steps,rise,run,tread,half,depth,entrance,apron,width,flight,
    levels,floors,flights,columns,railings,walls,chimes,players,floor,clear,lot};
})();
