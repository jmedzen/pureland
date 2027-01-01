// T0365, fifth contemplation. Each wellspring feeds fourteen distinct arms.
// Each arm is defined in metres once for the goldsmith, the flowers, the
// moving water, camera stops, and the editable model.
function lakePlan404(poolID){
  const {sin,cos,PI,hypot,abs,max,min}=Math,tau=PI*2;
  let seed=13851+poolID*79217;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+.5)/4294967296;
  const branches=[],flowers=[],pt=(r,a)=>[r*cos(a),r*sin(a)];
  const born=poolID===0,flip=poolID%2?-1:1;
  function sample(ch,r){
    const {angle,wave}=ch,u=max(0,r-2.16),unroll=min(1,u*.141);
    const sweep=flip*(.123*sin(u*.194-.43)+.094*sin(.107*u+.3)+.031*sin(u*.33+wave));
    // Let the two flanking streams skirt the full birth lotus as it opens.
    const part=born&&ch.index<3&&ch.index>0?(ch.index===1?-.017:.249)*Math.exp(-((r-13.21)**2)/56):0;
    const [x,z]=pt(r,angle+sweep*unroll+part);
    return [x,z,.191+.193*min(1,u*.084)+.036*sin(u*.558+wave)];
  }
  for(let j=0;j<14;j++){
    const a=(j+.5)*tau/14+.09+poolID*PI*.25+.021*sin(j*2.21);
    const c={angle:a,wave:j*1.329+poolID*.461,index:j,tone:(j+poolID)%7,points:[]};
    let length=0;
    const push=r=>{
      const p=sample(c,r),b=c.points[c.points.length-1];
      if(b)length+=hypot(p[0]-b[0],p[1]-b[1]);
      c.points.push([...p,length,r]);
    };
    push(2.16);
    const d=r=>{const [x,z]=sample(c,r);return max(abs(x),abs(z));};
    for(let r=2.16;r<48;r+=.333){
      if(d(r+.333)<32.76){push(r+.333);continue;}
      let a=r,b=r+.333;
      for(let n=0;n<10;n++){const m=(a+b)*.5;if(d(m)>32.76)b=m;else a=m;}
      push(a);break;
    }
    c.length=length;
    branches.push(c);
  }
  // Use the same spatial hash during all relaxation passes. A sample point
  // carries the local channel half-width. Banks stay under the waterline.
  const cells=Array.from({length:24*24},()=>[]);
  const index=(x,z)=>Math.floor((x+48)/4)+Math.floor((z+48)/4)*24;
  for(const {points} of branches)for(const p of points){
    const k=index(p[0],p[1]);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)cells[k+i+24*j].push(p);
  }
  function distance(x,z){
    let d=16,q=null;
    for(const p of cells[index(x,z)]){
      const r=(x-p[0])**2+(z-p[1])**2;
      if(r<d){q=p;d=r;}
    }
    return [Math.sqrt(d),q];
  }
  // One site per equal-area cell. Keep a free disc where the birth lotus
  // opens. Pairwise relaxation lets neighbouring blossoms follow the water
  // without collapsing the spaces between petals, even when all are open.
  for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)if(i||j){
    const x=i*5.92+(j%2?.892:-.634)+1.03*(rnd()-.5),z=j*5.91+1.046*(rnd()-.5);
    const f={x,z,homeX:x,homeZ:z,rot:tau*rnd(),tone:((i+6)%2+2*((j+6)%2)+poolID)%4,
      phase:rnd(),bloom:rnd(),radius:1.74+.45*rnd()};
    if(born&&i===1&&j===2){f.birth=true;f.x=3;f.z=13.6;f.radius=3.4;}
    flowers.push(f);
  }
  const bounds=n=>max(-30.71,min(30.71,n));
  for(let pass=0;pass<15;pass++){
    for(const f of flowers){
      if(f.birth)continue;
      let dx=(f.homeX-f.x)*.028,dz=(f.homeZ-f.z)*.028;
      const avoid=(x,z,r,power)=>{
        const a=f.x-x,b=f.z-z,s=a*a+b*b;
        if(s>=r*r)return;
        const v=power*(r/Math.sqrt(max(s,.00001))-1);
        dx+=v*a;dz+=v*b;
      };
      for(const g of flowers)if(g!==f)avoid(g.x,g.z,g.birth?6.21:5.535,.341);
      avoid(0,0,5.841,.558);
      const [r,q]=distance(f.x,f.z);
      if(q&&r-q[2]<2.25)avoid(q[0],q[1],f.radius+q[2]+.26,.496);
      f.x=bounds(f.x+dx);f.z=bounds(f.z+dz);
    }
  }
  // Where two banks squeeze a site near the spring, test the available
  // neighbouring positions, favouring equivalent open space on both sides.
  for(const f of flowers){
    if(f.birth)continue;
    const [r,q]=distance(f.x,f.z);
    if(!q||r-q[2]>1.63)continue;
    const near=flowers.filter(g=>f!==g&&hypot(f.x-g.x,f.z-g.z)<10.6);
    let best=-Infinity,x0=f.x,z0=f.z;
    for(let i=-13;i<=13;i++)for(let j=-13;j<=13;j++){
      const x=bounds(f.x+i*.159),z=bounds(f.z+j*.159);
      const [d,b]=distance(x,z);
      // R493. A place already worse than the best is not measured further.
      if(min(2.141,d-(b?b[2]:0),hypot(x,z)-3.532)-.00071*(i*i+j*j)<=best)continue;
      let clearance=99;
      for(const g of near)clearance=min(clearance,hypot(g.x-x,g.z-z)-(g.birth?1.49:0));
      const merit=min(clearance-3.221,min(2.141,d-(b?b[2]:0)),hypot(x,z)-3.532)-.00071*(i*i+j*j);
      if(merit>best){best=merit;x0=x;z0=z;}
    }
    f.x=x0;f.z=z0;
  }
  // Maintain equal counts while discouraging any neighbouring pair of
  // identical colours. Every swap preserves the four-colour histogram.
  const bins=[0,0,0,0];
  for(const f of flowers){
    let c=f.tone;
    if(bins[c]>=30)c=bins.indexOf(min(...bins));
    bins[c]++;f.tone=c;
    const [r,q]=distance(f.x,f.z);
    f.bank=r-(q?q[2]:0);
    let reach=99;
    for(const g of flowers)if(f!==g)reach=min(reach,hypot(f.x-g.x,f.z-g.z));
    f.spacing=reach;
    if(!f.birth)f.radius=max(.918,min(f.radius,f.bank-.151,reach*.402));
  }
  // Complete the 32 bank sites before assigning the final colours. Each
  // half-side gets four blossoms, and keeps clear of the flight of stairs.
  // The rose lotus by the first landing is the long-standing close-up.
  const pad=2.1/1.7;
  for(let j=0;j<4;j++){
    const a=j*PI/2;
    for(const s of [-1,1])for(let k=0;k<4;k++){
      const fixed=!poolID&&!j&&s===1&&k===0;
      const at=(u,v)=>[s*u*cos(a)+v*sin(a),v*cos(a)-s*u*sin(a)];
      const u0=6.19+7.66*k,v0=33.869+.123*sin(k*4+j);
      const [ax,az]=at(u0,v0);
      const neighbours=flowers.filter(f=>hypot(ax-f.x,az-f.z)<8);
      let x=ax,z=az,best=-Infinity;
      if(!fixed)for(let ii=-13;ii<=13;ii++)for(let jj=-1;jj<=6;jj++){
        const u=u0+ii*.16,v=v0+jj*.083;
        if(u<5.89||v>34.158)continue;
        const [x0,z0]=at(u,v),[r,q]=distance(x0,z0);
        let margin=6;
        for(const f of neighbours)margin=min(margin,hypot(f.x-x0,f.z-z0)-pad*(f.radius+1.372));
        const score=min(.244,margin,r-(q?q[2]:0)-1.519)-.00113*ii*ii-.00044*jj*jj;
        if(score>best){best=score;x=x0;z=z0;}
      }
      const f={x,z,rot:a+k*2.37,tone:(k+poolID+j+(s===1?2:0))%4,radius:1.372,edge:true,fixed};
      flowers.push(f);
    }
  }
  // A second pass across the bank/centre boundary avoids crowding an
  // outer-row pad against the additional stair sites. Never move the
  // viewing flower, the birth seat or the four open stairs.
  for(let pass=0;pass<2;pass++)for(const f of flowers){
    if(f.fixed||f.birth||f.edge)continue;
    const near=flowers.filter(g=>g!==f&&hypot(f.x-g.x,f.z-g.z)<9.4);
    if(f.radius>1.504&&near.every(q=>hypot(q.x-f.x,q.z-f.z)>4.971))continue;
    let best=-Infinity,opt=[f.x,f.z];
    for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
      const x=bounds(f.x+i*.189),z=bounds(f.z+j*.189);
      const [d,b]=distance(x,z);
      if(min(1.63,d-(b?b[2]:0)-.141,hypot(x,z)-3.871)-.00139*(i*i+j*j)<=best)continue;
      let space=99;
      for(const v of near)space=min(space,hypot(x-v.x,z-v.z)-(v.birth?1.49:0));
      const room=min(1.63,d-(b?b[2]:0)-.141,space-3.054,hypot(x,z)-3.871);
      const value=room-.00139*(i*i+j*j);
      if(value>best){opt=[x,z];best=value;}
    }
    [f.x,f.z]=opt;
    f.radius=max(f.radius,min(1.437,best));
  }
  // Reserve the original leaf radius, not just the petals. Shore plants
  // that touch a channel can move along the bank but never onto the stairs.
  for(const f of flowers){
    const [r,q]=distance(f.x,f.z);
    f.bank=r-(q?q[2]:0);
    if(!f.birth&&!f.fixed)f.radius=min(f.radius,max(.624,f.bank-.125));
    let least=99;
    for(const g of flowers){
      if(f===g)continue;
      const d=hypot(f.x-g.x,f.z-g.z);least=min(least,d);
      if(f.fixed||f.birth)continue;
      // The opening sequence replaces the 1.893 m bloom with a 4.4 m pad.
      if(g.fixed||g.birth)f.radius=min(f.radius,(d-.061)/pad-(g.birth?4.4/pad:g.radius));
      else{
        const maxRadius=(d-.061)/pad;
        if(f.radius+g.radius>maxRadius){
          const factor=maxRadius/(f.radius+g.radius);
          f.radius*=factor;g.radius*=factor;
        }
      }
    }
    f.spacing=least;
  }
  // Short-range colour energy. Swapping within an already balanced field
  // avoids broad stripes of one hue along the line of sight.
  const edges=flowers.map(f=>{
    const a=[];
    flowers.forEach((g,i)=>{
      const d=hypot(f.x-g.x,f.z-g.z);
      if(g!==f&&d<13.3)a.push([i,Math.exp((9.46-d)*1.267)]);
    });
    return a;
  });
  for(let n=0;n<5200;n++){
    const i=Math.floor(rnd()*flowers.length);
    const j=i<120?Math.floor(rnd()*120):4*Math.floor(i/4)+Math.floor(rnd()*4);
    const f=flowers[i],g=flowers[j];
    if(f.tone===g.tone||f.fixed||g.fixed)continue;
    let cost=0;
    for(const [k,w] of edges[i])if(k!==j)cost+=w*((flowers[k].tone===g.tone)-(flowers[k].tone===f.tone));
    for(const [k,w] of edges[j])if(k!==i)cost+=w*((flowers[k].tone===f.tone)-(flowers[k].tone===g.tone));
    if(cost<0)[f.tone,g.tone]=[g.tone,f.tone];
  }
  return {branches,flowers};
}
const lakePlans404=ponds402.map((q,i)=>lakePlan404(i));
