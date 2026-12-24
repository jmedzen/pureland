// The jewel garlands and golden threads of T0365 and T0360. The open
// lotus settings, falling swags and tinted gauze are an interpretation.
// All heights descend from the suspension eye in the canopy's own frame.
function bannerPlan404(T){
  const {PI,sin,cos,abs,max,min,hypot}=Math,tau=2*PI;
  const amber='dd8c2b',gold='f6b446',pale='ffe2a2',rose='f18e85',ruby='cb314d',
    garnet='9b2954',lapis='4163af',aqua='63daca',jade='039d97',violet='9762b8',
    pearl='fff4dd',moon='dbf1ff',pink='ffddd4';
  const V=(x,h,z=0)=>new T.Vector3(x,-h,z);
  const head=1.87,hem=16.35;
  const clasps=[
    {h:1.41,r:.165,w:.51,y:.78,c:jade,accent:rose},
    {h:3.86,r:.292,w:1.03,y:1.58,c:ruby,accent:aqua},
    {h:9.04,r:.234,w:.856,y:1.42,c:jade,accent:rose},
    {h:14.13,r:.257,w:.93,y:1.51,c:garnet,accent:aqua}
  ];
  const stones=[],threads=[],seeds=[],nearby=[];
  // The apertures left by the cloisonné and the width of the gauze use
  // the same silhouette. The edge narrows between successive blossoms.
  function width(h){
    const u=min(1,max(0,(h-head)/(hem-head)));
    return 1.396+.197*cos((h-3.7)*1.198)+.128*(1-u)+.095*cos(u*tau);
  }
  function tube(path,width,steps,c=gold,detail=2){
    threads.push({path,width,steps,c,detail});
  }
  function bead(x,h,z,r,c=pearl,k=6,y=r,d=r,cut=0,detail=2){
    const s={x,h,z,r,c,k,y,d,cut,detail};
    // The bezel claws touch their setting. The beads themselves must be
    // distinct, including at joins where two free curves become one.
    if(k){
      const a=max(0,Math.floor((h-y)*4)),b=Math.ceil((h+y)*4);
      for(let j=a;j<=b;j++){
        const bin=nearby[j];if(!bin)continue;
        for(const q of bin){
          const X=(x-q.x)/(r+q.r),Y=(h-q.h)/(y+q.y),Z=(z-q.z)/(d+q.d);
          if(X*X+Y*Y+Z*Z<1.073)return false;
        }
      }
      for(let j=a;j<=b;j++)(nearby[j]??=[]).push(s);
    }
    stones.push(s);
    return true;
  }
  function stone(x,h,z,r,y,d,c,cut=1,detail=2){
    return bead(x,h,z,r,c,2,y,d,cut,detail);
  }
  const line=(p,q,w,c=gold,detail=2)=>tube(t=>p.clone().lerp(q,t),w,
    max(1,Math.ceil(p.distanceTo(q)*2.31)),c,detail);
  const oval=(x,h,z,rx,ry,w,c=gold,detail=2,n=24)=>
    tube(t=>V(x+sin(tau*t)*rx,h-ry*cos(tau*t),z),w,n,c,detail);
  const collar=(x,h,z,r,w,c=gold)=>tube(t=>V(x+r*sin(tau*t),h,z+r*cos(tau*t)),w,16,c,1);
  function cubic(a,b,c,d){
    const p=V(...a),q=V(...b),r=V(...c),s=V(...d);
    return t=>{
      const u=1-t;
      return p.clone().multiplyScalar(u*u*u).addScaledVector(q,3*u*u*t)
        .addScaledVector(r,3*u*t*t).addScaledVector(s,t*t*t);
    };
  }
  // Place real beads at equal arc lengths on curved threads. Major stones
  // and drops take precedence over secondary and seed pearls.
  function string(path,r,variation=0,col=jade,detail=1,n=24,wire=.011){
    if(wire)tube(path,wire,n,pale,detail);
    seeds.push({path,r,variation,col,detail,n});
  }
  function pendant(x,h,z,r,c,detail=2){
    const y=h+2.16*r;
    line(V(x,h-.106,z),V(x,h,z),.011,pale,detail);
    oval(x,h,z,.412*r,.666*r,.014,pale,detail,12);
    bead(x,h+.6*r,z,r*.524,gold,0,.26*r,.514*r,0,detail);
    if(!stone(x,y,z,r,1.51*r,r*.869,c,2,detail))return;
    collar(x,y-.989*r,z,.608*r,r*.077,pale);
    collar(x,y-.762*r,z,.722*r,r*.045,amber);
    bead(x,y+1.548*r,z,.215*r,gold,0,.154*r,.201*r,0,1);
  }
  // Bridge back to the pearl net and two interlocked suspension eyes.
  line(V(0,-.084,-2.104),V(0,-.084),.044,amber);
  for(let i=0;i<12;i++)bead(0,-.084,-2.018+.174*i,.078,i%2?gold:pearl,i%2?0:6);
  tube(t=>V(0,.031+.165*cos(tau*t),.133*sin(tau*t)),.032,24,pale);
  oval(0,.279,0,.141,.166,.03);
  bead(0,.473,0,.143,gold,0,.074);
  // A graduated row of suspended lotus jewels, open on both sides. An
  // almond setting with gold wire claws sits in a double petal outline.
  for(const [index,{h,r,w,y,c,accent}] of clasps.entries()){
    const z=.018;
    stone(0,h,z,r,1.674*r,.731*r,c,3);
    const outer=t=>V(Math.sin(tau*t)*w*(.86-.14*Math.cos(6*tau*t)),
      h-y*cos(tau*t)*(.93+.07*cos(6*tau*t)),z);
    const almond=t=>V(sin(tau*t)*r*1.089*(1-.25*cos(tau*t)**2),h-1.791*r*cos(tau*t),z);
    tube(almond,.031,38,amber);
    tube(outer,.022,80,gold);
    const halo=t=>V(sin(tau*t)*1.272*r,h-2.084*r*cos(tau*t),z);
    string(halo,.032,.086,accent,1,36);
    for(const face of [-1,1]){
      tube(t=>almond(t).add(V(0,0,face*r*.262)),.014,36,pale,1);
      for(let k=0;k<8;k++){
        const a=(k+.5)/8;
        tube(t=>{
          const p=almond(a+.005*sin(t*PI));
          return V(p.x*(1.071-.22*t),-p.y*(1.071-.22*t)+h*(.22*t-.071),
            z+face*r*t*.524);
        },t=>.012+.009*t,5,pale,1);
      }
    }
    for(const side of [-1,1]){
      // The line from the tip to the girdle bends back on itself like
      // the outer sepal of a lotus. Tiny granulation follows the fold.
      for(const end of [-1,1]){
        const p=cubic([0,h+end*y,z],[side*.38*w,h+end*.563*y,z],
          [side*.718*w,h+end*.594*y,z],[side*.533*w,h+end*.153*y,z]);
        tube(p,.017,17,pale,1);
        if(index)string(t=>p(.057+t*.886),.026,.081,accent,0,17,0);
        const s=cubic([side*.533*w,h+end*.153*y,z],[side*.68*w,h+end*.379*y,z],
          [side*1.06*w,h+end*.344*y,z],[side*1.017*w,h,z]);
        tube(s,.017,13,gold,1);
        const at=outer((end<0?1:3)/8);
        if(index)stone(side*abs(at.x)*.767,-at.y*.759+h*.241,z,r*.239,r*.367,r*.192,accent,3,1);
      }
      if(index)stone(side*w*.788,h,z,.108,.143,.082,index===2?lapis:jade,1);
    }
    // Gilt bridges clasp the inner stone at eight points. Paired acanthus
    // curves leave the blue of the sky visible behind the raised setting.
    if(index){
      for(const side of [-1,1]){
        const sx=side*.788*w;
        oval(sx,h,z,.13,.163,.019,gold,1,19);
        for(const end of [-1,1]){
          const tip=h+end*y*.689;
          const height=tip+end*.51*r;
          const a=cubic([side*r*1.186,h+end*r*.653,z],[side*.471*w,h+end*.222*y,.086],
            [side*.658*w,h+end*.084*y,.037],[sx,h+end*.163,z]);
          tube(a,.017,15,pale,1);
          const leaf=cubic([side*r*.944,h+end*r*1.405,z],[side*.441*w,h+end*.486*y,.092],
            [side*.204*w,tip-end*.336,.031],[0,tip-end*.49*r,z]);
          tube(leaf,.016,21,gold,2);
          const bud=cubic([side*r*1.271,h,z],[side*.483*w,h+end*.017,.049],
            [side*.478*w,h+end*.102*y,.056],[side*.533*w,h+end*.153*y,z]);
          tube(bud,.019,18,amber,2);
          const collar=cubic([0,tip-end*.617*r,z],[side*.54*r,tip-end*.123*r,z],
            [side*.394*r,tip+end*.297*r,z],[0,height,z]);
          tube(collar,.017,16,pale,1);
          const at=outer((end<0?1:3)/8),x=side*abs(at.x),H=-at.y;
          const hx=x*.767,hy=H*.759+h*.241;
          oval(hx,hy,z,r*.286,r*.423,.012,pale,1,16);
          line(V(hx,hy,z),V(x,H,z),.015,gold,1);
          line(V(hx,hy,z),leaf(.54),.013,gold,1);
          bead(side*.533*w,h+end*.153*y,z,.034,gold,0,.035,.04,0,1);
        }
      }
      for(const end of [-1,1]){
        line(V(0,h+end*r*1.801,z),V(0,h+end*y,z),.019,gold,2);
        const at=h+end*(r*2.31);
        bead(0,at,z,.064,pearl);
        oval(0,at,z,.072,.072,.014,pale,1,16);
      }
    }else{
      for(const side of [-1,1]){
        line(V(side*r,h,z),V(side*w,h,z),.018,gold,1);
        line(V(0,h+side*r*1.8,z),V(0,h+side*y,z),.019,gold,1);
      }
    }
    string(outer,index?.044:.033,.164,accent,1,76,0);
    for(const end of [-1,1]){
      stone(0,h+end*y*.689,z,r*.318,r*.542,r*.284,accent,3);
      bead(0,h+end*y,z,index?.094:.07,pearl);
    }
  }
  // Crown with upturned tips and descending ropes of pearls, never a
  // rigid crossbar. Small pendants counterweight each shoulder.
  for(const side of [-1,1]){
    const arc=cubic([0,.482],[side*.571,.634],[side*1.105,2.21],[side*2.114,1.605]);
    tube(arc,.033,25,amber);string(arc,.057,.172,rose,2,25,0);
    const under=cubic([0,1.02],[side*.78,1.323],[side*1.27,2.85],[side*2.083,1.645]);
    string(under,.046,.151,jade,1);
    const curl=cubic([side*2.114,1.605],[side*2.374,1.93],[side*2.042,2.15],[side*2.027,1.945]);
    tube(curl,.021,20,gold);
    oval(side*2.083,1.893,0,.074,.108,.013,pale,1,13);
    stone(side*2.083,1.893,0,.058,.093,.048,ruby);
    line(V(side*2.175,1.899),V(side*2.175,2.107,.025),.013);
    pendant(side*2.175,2.125,.025,.119,jade);
    for(let j=0;j<3;j++){
      const p=arc(.524+.159*j);
      stone(p.x,-p.y-.203,.008,.068,.129,.064,j===1?ruby:aqua,3,1);
      line(p,p.clone().add(V(0,-.138)),.015,gold,1);
    }
    // A fine secondary line bows out and crosses back through each
    // scallop. Both lines continue through the lower pendant armatures.
    const edge=t=>{const h=head+t*(hem-head);return V(side*width(h),h,.012);};
    tube(edge,.024,106,amber);string(edge,.058,.135,jade,2,85,0);
    string(t=>{const p=edge(t);p.x-=side*.132;return p;},.031,.043,rose,1,84,.009);
    for(let k=0;k<3;k++){
      const u=k/3,v=(k+1)/3;
      const fringe=t=>{
        const p=edge(u+(v-u)*t);
        p.x+=side*(.19*sin(tau*t)+.24*sin(PI*t));
        p.z+=.089*sin(tau*t);
        return p;
      };
      string(fringe,.037,.109,k===1?lapis:rose,1,34,.013);
      const p=fringe(.33);
      oval(p.x,-p.y,.065,.114,.191,.014,pale,1,17);
      stone(p.x,-p.y,.065,.102,.171,.087,k===1?rose:jade,3);
    }
    for(let i=0;i<3;i++){
      const {h,w,y}=clasps[i+1];
      // Broad petal arcs around negative space. A second tendril folds
      // away and then back to the next jewel, parted like a willow leaf.
      for(const end of [-1,1]){
        const root=h+end*y,target=h+end*.296;
        const p=cubic([0,root,.013],[side*.932*w,root-end*.44,.083],
          [side*1.16,target+end*1.079,.089],[side*width(target),target,.013]);
        tube(p,.021,26,amber);string(p,.046,.095,i===1?rose:aqua,1,24,0);
        const q=cubic([side*w,h,.012],[side*1.317,h+end*.628,.09],
          [side*1.09,h+end*1.351,.083],[side*width(root),root,.01]);
        string(q,.032,.101,lapis,1);
        const r=cubic([side*1.561,h+end*.091,.04],[side*1.239,h+end*.025,.055],
          [side*1.084,h+end*.453,.042],[side*1.29,h+end*.488,.032]);
        tube(r,.016,19,pale,1);
        line(V(side*1.561,h+end*.091,.04),edge((h+end*.091-head)/(hem-head)),.016,pale,1);
        stone(side*1.287,h+end*.41,.052,.067,.069,.047,pearl,1,1);
      }
    }
  }
  // Catenaries pass beneath each flower. The drop at each join is
  // weighted and hangs from a pair of small loops rather than a bar.
  for(let k=0;k<3;k++){
    const h=clasps[k+1].h;
    for(let j=0;j<3;j++){
      const bottom=h+1.677+.323*j,lip=h+.639+.352*j;
      const x=width(lip),fall=bottom-lip;
      const swag=t=>{
        const u=t*2-1;
        return V(u*x,bottom-fall*(Math.cosh(u*1.61)-1)/(Math.cosh(1.61)-1),.12+.062*(1-u*u)-j*.047);
      };
      string(swag,[.047,.033,.057][j],.132,[aqua,rose,jade][j],j===2?2:1,37);
      if(j===2)for(let i=-2;i<=2;i++){
        const p=swag(.5+i*.151);
        pendant(p.x,-p.y+.098,p.z,i?.078:.128,i%2?jade:ruby,1);
      }
    }
    if(k<2){
      const tail=h+2.891,base=clasps[k+2].h-clasps[k+2].y;
      const slope=t=>V(0,tail+t*(base-tail),.03);
      string(slope,.041,.1,rose,1,11);
      for(const side of [-1,1]){
        const a=cubic([side*1.19,h+1.774],[side*.924,h+2.953],[side*.194,base-.469],[0,base]);
        string(a,.047,.08,lapis,2);
        const curl=cubic([side*.912,h+2.077],[side*1.351,h+2.572],
          [side*1.229,h+2.953],[side*.922,h+2.876]);
        tube(curl,.018,16,pale,1);
        oval(side*.957,h+2.711,0,.105,.171,.013,pale,1,17);
        stone(side*.957,h+2.711,0,.083,.147,.073,aqua,2);
      }
    }
  }
  // Eleven separate tapering plumes. The central drop hangs lowest.
  // The gaps between them expose the pleats of the lighter train.
  for(let i=-5;i<=5;i++){
    const k=abs(i),x=i*.251,sign=Math.sign(i),start=16.53-k*k*.0482;
    const end=[21.925,20.343,19.057,19.789,18.111,17.37][k];
    const r=[.221,.117,.135,.141,.123,.091][k];
    const path=t=>V(x+sign*(.073*k*t+.107*sin(PI*t)),start+(end-start)*t,.037-.094*sin(t*PI));
    const p=path(1);
    string(path,k===0?.074:k%2?.041:.052,.142,[rose,aqua,lapis][k%3],2,22,.017);
    pendant(p.x,end+.058,p.z,r,[ruby,aqua,lapis,rose,jade,garnet][k]);
    if(k%2===0){
      const a=path(.624);
      stone(a.x,-a.y,a.z,k?.089:.161,k?.156:.308,k?.069:.121,k?jade:lapis,3);
      oval(a.x,-a.y,a.z,k?.113:.186,k?.186:.343,.018,pale,1);
    }
    if(k>0&&k<5){
      const q=path(.425),next=i+sign;
      const cap=16.53-(k+1)**2*.0482;
      const curve=cubic([q.x,-q.y,q.z],[q.x+sign*.261,-q.y-.047,.133],
        [next*.251+sign*.179,cap+.466,.111],[next*.251,cap,.037]);
      string(curve,.032,.087,aqua,1);
    }
  }
  for(const {path,r,variation,col,detail,n} of seeds.sort((a,b)=>b.r-a.r)){
    const N=max(40,n*2),dist=[0];
    let prev=path(0);
    for(let i=1;i<=N;i++){
      const p=path(i/N);dist.push(dist[i-1]+p.distanceTo(prev));prev=p;
    }
    const count=max(1,Math.floor(dist[N]/(r*2.23)));
    let j=1;
    for(let i=0;i<count;i++){
      const a=(i+.5)*dist[N]/count;
      while(j<N&&dist[j]<a)j++;
      const p=path((j-1+(a-dist[j-1])/(dist[j]-dist[j-1]))/N);
      const q=min(i,count-1-i),gem=q%4===2||q%11===0;
      const b=r*(1+variation*cos(q*PI*.5)),lod=q%3===0?detail:min(1,detail);
      if(gem)stone(p.x,-p.y,p.z,b,b,b,col,1,lod);
      else bead(p.x,-p.y,p.z,b,q%8===1?moon:q%7===1?pink:pearl,6,b,b,0,lod);
    }
  }
  return {stones,threads,clasps,head,hem,width};
}

// Project each neighbouring sphere onto the illuminated hemisphere of a
// surface sample. This small visibility bake follows the actual jewellery
// layout, including the rings and tassels. No screen-space dark outline.
function bannerLight404(stones,position,normal,range,light){
  const order=stones.map((s,i)=>({s,i,area:Math.pow(s.r*s.y*s.d,2/3)}))
    .sort((a,b)=>a.s.h-b.s.h);
  const blocked=new Float32Array(light.length);
  let start=0;
  const widest=Math.max(...stones.map(s=>s.y));
  for(const {s,i} of order){
    const reach=1.62*(s.y+widest);
    while(order[start].s.h<s.h-3.24*widest)start++;
    const a=range[i],b=range[i+1];
    for(let j=start;j<order.length;j++){
      const {s:q,area}=order[j];
      if(q.h>s.h+reach)break;
      if(q===s||Math.abs(s.h-q.h)>1.62*(s.y+q.y)||Math.abs(s.x-q.x)>1.62*(s.r+q.r))continue;
      const dx=(s.x-q.x)/(s.r+q.r),dy=(s.h-q.h)/(s.y+q.y),dz=(s.z-q.z)/(s.d+q.d);
      if(dx*dx+dy*dy+dz*dz>2.63)continue;
      for(let k=a;k<b;k++){
        const h=3*k,x=q.x-position[h],y=-q.h-position[h+1],z=q.z-position[h+2];
        const dot=normal[h]*x+normal[h+1]*y+normal[h+2]*z;
        if(dot<=0)continue;
        const d2=x*x+y*y+z*z;
        blocked[k]+=dot/Math.sqrt(d2)*Math.min(1,area/d2);
      }
    }
  }
  for(let i=range[0];i<light.length;i++)light[i]=Math.round(255/(1+.976*blocked[i]));
}

// Reuse a sphere prototype for each size class. The large stones have a
// separately shaped crown, waist and pavilion. All detail levels retain
// the same sites, colours and open intervals between individual strands.
function bannerGeometry404(T,plan,level,low){
  const {PI,sin,cos,max}=Math;
  const f=atelier404(T,false,true),tau=PI*2;
  for(const {path,width,steps,c,detail} of plan.threads){
    if(level>detail)continue;
    const n=max(1,Math.round(steps*(level===0?1:level===1?.724:.49)));
    f.sweep(path,width,c,f.au,n,level===0&&!low?6:4);
  }
  const gold=f.geometry(),start=gold.attributes.position.count;
  const templates=new Map();
  function sample(s){
    const major=s.r>.109,hero=s.r>.203,tiny=s.r<.053;
    const crown=s.cut===1||s.cut===3;
    const col=level===2?(major?6:4):level===1?(major?10:6):
      crown?(hero?16:8):hero?24:major?18:tiny?8:low?9:14;
    const row=level===2?(major?4:2):level===1?(major?6:3):
      crown?(hero?10:6):hero?14:major?11:tiny?5:low?6:9;
    const key=col*1000+10*row+s.cut;
    if(templates.has(key))return templates.get(key);
    const xyz=[],nor=[],faces=[];
    for(let j=0;j<=row;j++){
      const y=-cos(j*PI/row),b=sin(j*PI/row);
      let scale=1,slope=0;
      if(s.cut===2){scale=1-.316*y;slope=-.316;}

      const r=b*scale;
      // Prismatic and marquise stones have an even girdle. Alternate
      // intermediate rings a half-cut to form triangular crown facets.
      const turn=s.cut&&j%2?.41:0;
      const count=!j||j===row?1:col;
      for(let i=0;i<count;i++){
        const phi=(i+turn)*tau/col,x=sin(phi),z=cos(phi);
        if(crown){
          const shoulder=s.cut===3?.322:.013;
          const width=1.-shoulder*z*z;
          xyz.push(b*x*width,-b*z,y);
          nor.push(b*x/width,-b*z,y);
        }else{
          xyz.push(r*x,y,r*z);nor.push(b*x,y*scale-b*b*slope,b*z);
        }
      }
      // Share the two poles. There is no split UV there, so duplicating
      // either endpoint for every meridian only wastes vertex bandwidth.
      if(!j)continue;
      for(let i=0;i<col;i++){
        const next=(i+1)%col,base=1+(j-1)*col;
        const a=j===1?0:base-col+i,b=j===row?base:base+next;
        if(j>1)faces.push(a,base-col+next,b);
        if(j<row)faces.push(a,b,base+i);
      }
    }
    const result={xyz,nor,faces,n:xyz.length/3};
    templates.set(key,result);return result;
  }
  const stones=plan.stones.filter(s=>level<=s.detail);
  let vertices=start,indexCount=gold.index.count;
  for(const s of stones){const shape=sample(s);vertices+=shape.n;indexCount+=shape.faces.length;}
  const g=new T.BufferGeometry();
  // Allocate a final tightly packed buffer only once. Tiny pearl threads
  // would otherwise expand into thousands of throwaway geometry objects.
  const position=new Float32Array(3*vertices),normal=new Float32Array(3*vertices);
  const jewel=new Float32Array(3*vertices),finish=new Uint8Array(vertices);
  // The local vectors are all shorter than one canopy unit. Store the
  // offset inside each gem, avoiding quantisation across the whole drape.
  const delta=new Int16Array(3*vertices),axis=new Uint16Array(3*vertices);
  const index=vertices>65535?new Uint32Array(indexCount):new Uint16Array(indexCount);
  const light=new Uint8Array(vertices).fill(255),range=[];
  for(const [dst,name] of [[position,'position'],[normal,'normal'],[jewel,'jewel'],[finish,'finish']])
    dst.set(gold.attributes[name].array);
  index.set(gold.index.array);
  let off=start,k=gold.index.count;
  for(const s of stones){
    range.push(off);
    const {xyz,nor,faces,n}=sample(s),c=f.rgb(s.c);
    for(let j=0;j<n;j++){
      const a=3*(off+j),q=3*j;
      position[a]=s.x+xyz[q]*s.r;position[a+1]=-s.h+xyz[q+1]*s.y;position[a+2]=s.z+xyz[q+2]*s.d;
      const nx=nor[q]/s.r,ny=nor[q+1]/s.y,nz=nor[q+2]/s.d;
      const scale=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
      normal[a]=nx*scale;normal[a+1]=ny*scale;normal[a+2]=nz*scale;
      jewel[a]=c[0];jewel[a+1]=c[1];jewel[a+2]=c[2];finish[off+j]=s.k;
      delta[a]=Math.round(32767*xyz[q]*s.r);
      delta[a+1]=Math.round(32767*xyz[q+1]*s.y);
      delta[a+2]=Math.round(32767*xyz[q+2]*s.d);
      axis[a]=Math.round(65535*s.r);axis[a+1]=Math.round(65535*s.y);axis[a+2]=Math.round(65535*s.d);
    }
    for(const i of faces)index[k++]=off+i;
    off+=n;
  }
  range.push(off);
  if(level<2)bannerLight404(stones,position,normal,range,light);
  g.setAttribute('beadLight',new T.BufferAttribute(light,1,true));
  g.setAttribute('beadOffset',new T.BufferAttribute(delta,3,true));
  g.setAttribute('beadRadii',new T.BufferAttribute(axis,3,true));
  for(const [name,data,size] of [['position',position,3],['normal',normal,3],['jewel',jewel,3],['finish',finish,1]])
    g.setAttribute(name,new T.BufferAttribute(data,size));
  g.setIndex(new T.BufferAttribute(index,1));g.computeBoundingSphere();
  g.boundingSphere.radius+=2.21;
  return g;
}
