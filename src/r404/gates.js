// Openwork balustrades. Four ceremonial flights stay open at every pond.
// The seven outer rings keep the same gaps, road crossings and bird perches.
function balustrades404(T,low,daylight,ringPlan,ponds){
  const {V,P,PI,tau,cos,sin,grid,lathe,ellipsoid,bead,rod,ring,sweep,box,geometry,
    au,jade,crystal,marble,silver,nacre,lamp,gold,bright}=atelier404(T);
  const g=new T.Group(),posts=[],panels=[],ends=[],batches=[],gates=[[],[],[],[]];
  g.name='四寶欄楯 · 四邊階道';
  const ivory='c0f4fa';
  const put=(p,a=0,s=1)=>[p.x,p.y,p.z,s,a];
  // A bounded instance buffer is refreshed only upon changing neighbourhood.
  const mat=new T.Matrix4(),q=new T.Quaternion(),up=V(0,1),p=V(),scale=V();
  function batch(name,where,cut,cast=true,lo=0){
    const geo=geometry(),o=new T.InstancedMesh(geo,daylight.material,where.length);
    o.name=name;o.frustumCulled=false;o.count=0;
    o.instanceMatrix.setUsage(T.DynamicDrawUsage);
    o.userData.cull404=true;o.userData.placements=where;
    g.add(o);if(cast)daylight.cast(o);
    if(!cast&&cut<56)MIRROR.detail.push(o);
    batches.push({o,where,lo,cut});
  }
  function connect(a,b){
    const mid=a.clone().lerp(b,.5),span=a.distanceTo(b);
    panels.push(put(mid,Math.atan2(a.z-b.z,b.x-a.x),span/2.5));
  }
  for(const {x,z} of ponds){
    const c=V(x,0,z);
    for(let k=0;k<4;k++){
      const a=k*PI/2;
      gates[k].push(put(P(a,36).add(c),a));
      ends.push(put(P(a,37.9).add(P(a+PI/2,37.9)).add(c),a));
      for(const s of [-1,1]){
        let prev;
        for(let j=0;j<=13;j++){
          const d=4.25+j*2.5;
          const p=P(a,36.75).add(P(a+PI/2,s*d)).add(c);
          if(s>0||j!==13)posts.push(put(p,a));
          if(prev)connect(prev,p);
          prev=p;
        }
      }
    }
  }
  for(const [x,z,w,h] of estates404.canals)for(const s of [-1,1]){
    const b=z+s*(h+.197);let prev;
    for(let i=0;i<=3;i++){
      const p=V(x-3.75+2.5*i,0,b);posts.push(put(p));
      if(prev)connect(prev,p);prev=p;
    }
  }
  for(const s of [-1,1])for(const z of [-132.671,-166.58,-182.98,-205.79,-216.39,-240.1]){
    ends.push(put(V(248+s*16.556,0,z)));
  }
  for(const r of ringPlan.posts)posts.push([r.x,0,r.z,1,0]);
  for(const {a,b} of ringPlan.rails){
    const p=V(a.x,0,a.z),q=V(b.x,0,b.z),m=p.clone().lerp(q,.5);
    posts.push(put(m));connect(p,m);connect(m,q);
  }
  // Xuanzang, T0367: gold, silver, vaiḍūrya and rock crystal, interwoven.
  // "Seven rows" describes the enclosure. The relief and the breaks at
  // ceremonial stairs are design choices, not a prescribed street plan.
  const cut=low?11:18,medium=low?29:52,far=low?86:151;
  const goldLeaf='ef9e23',saffron='ffc965',glint='ffeab8',warm='d37916',white='eaf9ff',
    indigo='092777',blue='1266c5',tint='34cdd8',beryl='5aeae0',clear='c9f7ff',pale='aecce0';
  const {path,mix}=devaKit404(T,1);
  const rad=(r,y,w,c=goldLeaf,k=au,n=24)=>ring(V(0,y),r,w,c,k,n,6);
  // Small, bevelled octagonal collets, symmetric on the two faces.
  function cab(p,rx,ry,d,c,face,fine){
    const n=fine?12:8;
    const layers=fine?[[1,-.06,0],[1,.12,0],[.817,.54,.5],[.427,.956,0],[.009,1,0]]:
      [[1,0,0],[.726,.718,.5],[.006,1,0]];
    grid(n,layers.length-1,(u,t,i,j)=>{
      const [r,h,w]=layers[j],a=2*PI*(u+w/n);
      return [V(p.x+r*rx*cos(a),p.y+r*ry*sin(a),p.z+face*h*d),c,crystal,0,u+3,t];
    },true);
    if(fine)for(const [l,d] of [[1,.084],[1.139,.044]]){
      sweep(t=>V(p.x+l*rx*cos(tau*t),p.y+l*ry*sin(tau*t),p.z),rx*d,saffron,au,n*2,5);
    }
  }
  const tiers=[0,1,2];
  function post(lod){
    const fine=!lod,near=lod<2,N=fine?32:near?16:8;
    const column=(rows,k,col,n=N)=>lathe(V(),rows,k,n,col,0,8,PI/8);
    // Fluted crystal, resting on two low silver and gilt octagons. The
    // crystal is continuous through its fittings. Only the top petals flare.
    column([[.001,.007],[.185,.007],[.19,.021],[.188,.056],[.159,.087],[.135,.105]],silver,pale,8);
    column([[.188,.026],[.192,.038],[.192,.052],[.185,.062]],au,saffron,8);
    column([[.147,.077],[.156,.111],[.139,.154],[.113,.191],[.109,.25]],jade,indigo,8);
    column([[.11,.211],[.095,.296],[.076,.647],[.085,.81],[.117,.866],[.112,.932]],
      crystal,'bbf2fc',8);
    column([[.099,.794],[.122,.828],[.125,.9],[.12,.936],[.129,.977],[.087,1.039]],jade,blue,8);
    column([[.135,.953],[.151,.976],[.149,.99],[.107,1.014],[.12,1.038]],
      au,saffron,8);
    column([[.122,1.008],[.129,1.038],[.074,1.064],[.068,1.111]],silver,white,8);
    // Thin leaves cupping a closed, cut bud. Vertical silhouettes stay
    // separate from the crown of the large lotus on the water.
    column([[.018,1.062],[.073,1.113],[.094,1.181],[.092,1.205],[.047,1.27],[.017,1.312],[.002,1.348]],crystal,blue,8);
    column([[.001,1.322],[.018,1.344],[.011,1.369],[.001,1.382]],au,glint,8);
    if(!near)return;
    for(const [r,y,w] of [[.146,.112,.0083],[.115,.207,.0084],[.109,.254,.0048],[.094,.795,.0057],
      [.119,.833,.006],[.119,.946,.006],[.103,1.054,.006],[.078,1.097,.009]]){
      ring(V(0,y),r,w,saffron,au,N,fine?6:4);
    }
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      const petal=(u,t,slot)=>{
        const x=u*2-1,b=sin(PI*t)**.63;
        const r=slot?.072+.034*t:.14-.045*t,y=slot?1.044+.174*t:.122+.173*t;
        const p=slot?.045:.024;
        return P(a+.381*x*(b+.018),r+(p-.011*x*x+.006*cos(x*PI*2))*b,y);
      };
      for(const slot of [0,1]){
        grid(fine?9:4,fine?11:6,(u,t)=>[petal(u,t,slot),
          mix(glint,slot?beryl:'2394dd',sin(PI*u)**.399),slot?crystal:jade]);
        if(fine)for(const v of [.013,.5,.987])
          sweep(t=>petal(v,t,slot),v===.5?.00182:.00268,v===.5?white:saffron,v===.5?silver:au,13,5);
      }
      const line=t=>P(a+PI/8,.096-.021*sin(PI*t)+.007*(1-t),.249+.56*t);
      sweep(line,.0038,j%2?glint:white,j%2?au:silver,fine?18:9,5);
      if(!fine)continue;
      for(const s of [-1,1])sweep(t=>P(a+s*.217*sin(PI*t)**.683,.093-.02*sin(PI*t),.254+.543*t),.00156,saffron,au,22,4);
      sweep(t=>P(a,.013+.082*(1-t)**.65+.017*sin(PI*t),1.198+.149*t),.00219,j%2?saffron:glint,au,12,5);
      const face=P(a,.116,.882);
      sweep(t=>P(a+.171*cos(t*tau),.117,.881+.038*sin(t*tau)),.00296,saffron,au,14,5);
      ellipsoid(face,.016,.033,j%2?beryl:white,crystal,8,6);
    }

  }
  for(const l of tiers){
    post(l);
    batch(['四寶欄楯 · 頗胝迦柱與琉璃蓮苞','四寶欄楯 · 水精柱中景','四寶欄楯 · 遠柱'][l],posts,
      [cut,medium,far][l],true,[0,cut,medium][l]);
  }
  function panel(lod){
    const fine=!lod,near=lod<2,n=fine?8:near?5:4;
    const bow=(fn,w,c=goldLeaf,k=au,s=22)=>sweep(fn,w,c,k,fine?s:near?Math.ceil(.556*s):Math.ceil(.363*s),n);
    // Mouldings are extrusions of a single continuous profile, never two
    // overlapping boxes. UVs follow the length, for chased gold on both sides.
    function cornice(rows,c,k,half=1.164){
      for(const side of [-1,1]){
        grid(1,rows.length-1,(u,t,i,j)=>{
          const [z,y,col=c]=rows[j];
          return [V((u-.5)*2*half,y,z*side),col,k,0,u,t];
        });
      }
    }
    cornice(near?[[0,.055],[.063,.055],[.088,.072],[.092,.082],[.085,.103],[.062,.111],
      [.052,.129],[.056,.154],[.079,.172],[.082,.184],[.069,.195],[.036,.203],[0,.203]]:
      [[0,.064],[.084,.074],[.079,.184],[0,.193]],pale,silver,1.128);
    cornice([[.057,.112],[.08,.115],[.078,.151],[.054,.16]],indigo,jade,1.129);
    cornice(near?[[0,.81],[.042,.81],[.065,.82],[.067,.843],[.057,.855],[.052,.88],
      [.075,.892],[.081,.912],[.076,.935],[.059,.95],[.026,.962],[0,.963]]:
      [[0,.811],[.067,.823],[.071,.935],[0,.961]],'9fe2fc',crystal);
    cornice([[.059,.847],[.067,.853],[.067,.882],[.059,.889]],blue,jade);
    if(near){
      for(const side of [-1,1]){
        const yzs=[[.072,.089,.008],[.199,.052,.0045],[.813,.059,.005],[.897,.077,.005],[.932,.074,.0047],
          [.112,.079,.004],[.156,.078,.0038],[.85,.066,.0032],[.886,.066,.0032]];
        for(const [y,z,w] of yzs){
          const x=y<.3?1.137:1.16;
          rod(V(-x,y,z*side),V(x,y,z*side),w,saffron,au,n);
        }
        if(fine){
          // Interlaced wire set into the lapis channel.
          for(const [y,z] of [[.133,.08],[.868,.068]])for(const dir of [-1,1]){
            const x=y<.3?1.126:1.148;
            sweep(t=>V(x*(2*t-1),y+.0097*dir*sin(PI*24*t),side*(z+.00187*dir*cos(PI*24*t))),
              .00179,dir>0?glint:white,dir>0?au:silver,192,4);
          }
        }
      }
    }
    // A single lotus medallion, lifted on a pair of receding silver tendrils.
    // The spaces in the ogees remain clear all the way through to the water.
    const cy=.515;
    for(const dir of [-1,1]){
      const x=(u,y,z=0)=>V(dir*u,y,z);
      const branch=path([[0,.202,0],[.164,.254,0],[.292,.406,0],[.436,.642,0],[.664,.767,0],[.887,.735,0],[1.047,.615,0],[1.184,.52,0]].map(p=>x(...p)));
      const root=path([[.081,.805],[.24,.697],[.348,.502],[.537,.327],[.774,.284],[.978,.369],[1.179,.521]].map(p=>x(...p)));
      bow(branch,t=>.0124+.0078*cos(tau*t)**2,saffron,au,42);
      bow(root,t=>.0116+.0069*cos(tau*t)**2,white,silver,36);
      if(!near){
        rod(x(.774,.193),x(.774,.827),.011,blue,crystal,4);
        continue;
      }
      for(const sign of [-1,1]){
        for(const [fn,r] of [[branch,.017],[root,.015]]){
          if(!fine)continue;
          bow(t=>fn(t).add(V(0,0,r*sign)),.00349,fn===root?saffron:white,fn===root?au:silver,44);
        }
      }
      const scroll=path([[.988,.674],[.88,.58],[.825,.474],[.885,.386],[.963,.407],[.978,.468],[.932,.485]].map(p=>x(...p)));
      const scroll2=path([[.487,.355],[.591,.421],[.631,.544],[.541,.597],[.483,.555],[.498,.501],[.54,.505]].map(p=>x(...p)));
      for(const curl of [scroll,scroll2]){
        bow(curl,t=>.0114-.005*t,goldLeaf,au,29);
        ellipsoid(curl(1),.0169,.0169,white,crystal,fine?12:6,fine?8:4);
      }
      // Double curved silver needles, with an elongated blue drop at the crossing.
      const anchor=.73;
      const wing=(t,s)=>x(anchor+s*.078*sin(t*PI)**.874,.205+.605*t);
      for(const s of [-1,1])bow(t=>wing(t,s),.0061,s===1?saffron:white,s===1?au:silver,26);
      // The drops are suspended from individual gold wires; the socket
      // meets the sill at the bottom and a returned ogee above.
      rod(x(anchor,.201),x(anchor,.813),.00464,saffron,au,n);
      for(const y of [.283,.779]){
        ellipsoid(x(anchor,y),.017,.039,goldLeaf,au,9,5);
        if(fine)ring(x(anchor,y),.019,.0042,glint,au,16,5);
      }
      for(const face of [-1,1]){
        const drop=x(anchor,.518,face*.0065);
        cab(drop,.033,.08,.033,blue,face,fine);
        if(fine)for(const s of [-1,1]){
          const tendril=t=>x(.172+t*.495,.296+.464*t+s*.068*sin(PI*t*2),face*(.008+.013*sin(PI*t)));
          bow(tendril,t=>.00193+.003*sin(PI*t),saffron,au,27);
          // Small gem leaves spring from the scrolls like filigree in a bezel.
          for(const i of [0,1,2]){
            const pt=(u,t)=>{
              const l=.079*t,w=.038*(u-.5)*sin(PI*t)**.77;
              const p=tendril(.284+.162*i);
              return p.add(V(dir*(.294*l-s*.792*w),s*.633*l+.3*w,face*.012*sin(PI*t)*sin(PI*u)));
            };
            grid(5,7,(u,t)=>[pt(u,t),mix(saffron,i%2?blue:white,sin(PI*u)**.571),crystal]);
          }
        }
      }
    }
    const loop=(u,s,r,z)=>V(r*sin(tau*u),cy+s*cos(tau*u),z);
    for(const [r,w,col,k] of [[.269,.0145,saffron,au],[.247,.007,white,silver]]){
      if(!near&&k===silver)continue;
      bow(t=>loop(t,r*1.073,r,0),w,col,k,64);
    }
    for(const face of [-1,1]){
      if(near)for(let j=0;j<10;j++){
        const a=tau*j/10;
        const leaf=(u,t)=>{
          const x=u*2-1,b=sin(PI*t)**.76,theta=a+x*.28*(b+.028);
          const r=.043+t*.197;
          return V(r*sin(theta),cy+r*1.072*cos(theta),face*(.009+.017*t+.041*b*(.986-.586*Math.abs(x))));
        };
        grid(fine?8:4,fine?11:6,(u,t)=>{
          const l=sin(PI*u);
          return [leaf(u,t),mix(glint,j%2?'0e5cb5':'8de8eb',l**.44),crystal];
        });
        if(fine)for(const x of [.023,.975])
          bow(t=>leaf(x,t),.00254,j%2?saffron:white,j%2?au:silver,15);
      }
      if(fine)for(let j=0;j<20;j++){
        const p=loop(j/20,.278,.257,.014*face);
        ellipsoid(p,.0081,.0081,j%2?saffron:white,j%2?au:crystal,8,5);
      }
      cab(V(0,cy,.019*face),.059,.063,.052,blue,face,fine);
    }
  }
  for(const l of tiers){
    panel(l);batch(['四寶欄楯 · 金銀卷紋與琉璃華心','四寶欄楯 · 鏤空花心中景','四寶欄楯 · 遠欄'][l],panels,
      [cut,medium,far][l],true,[0,cut,medium][l]);
  }
  // Gold, silver, lapis and crystal on the four sides. There is no curb across
  // the stairs. The rhythm of the pier joints matches the sides of the pool.
  for(const [i,[c,k]] of [[gold,au],['d3dcda',silver],['386d95',jade],['a4cfc7',crystal]].entries()){
    box(V(0,-.614,.095),72.35,1.22,.19,'185455',jade);
    for(const s of [-1,1]){
      box(V(19.804*s,.052,.296),32.468,.113,.585,ivory,marble,0,.013);
      for(const z of [.045,.521])box(V(19.804*s,.106,z),32.39,.011,.037,gold,au);
      for(let j=0;j<13;j++){
        const x=s*(4.961+2.5*j);
        // Gold inlays follow the transparent floor without a raised slab.
        for(const z of [1.095,2.027])box(V(x,.005,z),2.49,.011,.026,gold,au);
        // Flush marquetry in the glass, clear between the gold threads.
        for(const side of [-1,1])for(const v of [-1,1]){
          grid(10,1,(u,t)=>{
            const q=.009+(.203-.009)*u,h=.079*sin(PI*u)**.74;
            return [V(x+side*q,.008,1.559+v*(h+.011*t)),saffron,au];
          });
        }
        grid(8,1,(u,t)=>[V(x+sin(tau*u)*t*.049,.009,1.559+cos(tau*u)*t*.049),i===3?glint:c,k]);
      }
    }
    for(let j=0;j<5;j++){
      const h=-(j+1)*.2,z=-.55*(j+.5);
      box(V(0,h-.128,z),6.493,.256,.557,c,k,0,.016);
      box(V(0,h-.013,z-.269),6.469,.034,.022,bright,au,0,.005);
      for(const s of [-1,1])box(V(s*3.131,h+.028,z),.23,.096,.56,ivory,marble,0,.009);
    }
    batch(['金階','銀階','琉璃階','頗梨階'][i],gates[i],far);
  }
  // Corner lanterns are borne on folded gold leaves around a rock crystal
  // column. A double shell diffuses the light without a white bloom veil.
  lathe(V(),[[.001,.006],[.52,.006],[.548,.057],[.527,.137],[.438,.194],
    [.418,.244],[.357,.363],[.319,.396]],silver,8,pale,0,8,PI/8);
  lathe(V(),[[.356,.213],[.414,.263],[.342,.388],[.291,.679],[.222,.829],
    [.179,1.119],[.146,2.667],[.178,2.865]],crystal,16,clear,.045,8);
  lathe(V(),[[.186,2.64],[.238,2.78],[.284,2.854],[.34,2.959],[.391,3.086],[.343,3.177]],jade,16,indigo,.024,8);
  for(const [r,y,w] of [[.49,.145,.018],[.382,.312,.022],[.297,.67,.018],[.192,1.12,.017],
    [.169,2.641,.023],[.249,2.787,.023],[.354,2.964,.017],[.39,3.101,.028],[.368,3.142,.013]])rad(r,y,w,saffron);
  lathe(V(),[[.108,3.103,'d97023'],[.282,3.182,'ffa53c'],[.323,3.332,'ffc75c'],[.326,3.555,'ffde8d'],
    [.247,3.771,'ffd476'],[.046,3.795,'e47716']],lamp,32,'ffbd67',.037,8);
  lathe(V(),[[.432,3.686],[.529,3.742],[.533,3.788],[.41,3.818],[.246,3.932],[.084,4.149]],jade,16,indigo,.096,8);
  for(const [r,y] of [[.539,3.762],[.101,4.126]])rad(r,y,.0242,saffron);
  for(let j=0;j<8;j++){
    const a=j*PI/4;
    const base=(u,t,top)=>{
      const x=2*u-1,b=sin(PI*t)**.76;
      return P(a+.371*x*b,(top?.238+.208*t:.368-.138*t)+(.089-.044*x*x)*b,
        top?2.796+.421*t:.297+.531*t);
    };
    for(const top of [false,true]){
      grid(8,12,(u,t)=>[base(u,t,top),mix(glint,top?beryl:blue,sin(PI*u)**.6),crystal]);
      for(const u of [.013,.501,.987])sweep(t=>base(u,t,top),.0084,saffron,au,14,5);
    }
    sweep(t=>P(a+.096*sin(t*tau),.226-.061*sin(t*PI*.73),.821+1.876*t),.0095,saffron,au,23,5);
    for(const s of [-1,1]){
      sweep(t=>P(a+s*.321*sin(PI*t)**.89,.378+.036*sin(t*PI),3.116+.632*t),.0112,saffron,au,18,5);
    }
    ellipsoid(P(a,.391,3.469),.022,.127,tint,crystal,8,6);
    sweep(t=>P(a,.073+.482*t,4.149-.389*t**.56),.018,saffron,au,12,6);
    for(const k of [0,1,2,3]){
      ellipsoid(P(a,.527,3.758-k*.046),.022,.026,k===3?beryl:glint,k===3?crystal:au,8,5);
    }
  }
  lathe(V(),[[.002,4.076],[.063,4.14],[.108,4.212],[.077,4.261],[.002,4.401]],crystal,12,beryl);
  rad(.108,4.209,.014);
  ellipsoid(V(0,4.402),.026,.037,glint,au);
  batch('七寶池岸 · 四隅寶燈',ends,far);
  let cx,cy,cz,previous;
  function update(eye){
    const x=Math.round(eye.x/4),y=Math.round(eye.y/4),z=Math.round(eye.z/4);
    if(x===cx&&y===cy&&z===cz&&previous===budget404.mode)return;
    previous=budget404.mode;
    cx=x;cy=y;cz=z;
    for(const {o,where,lo,cut} of batches){
      let j=0;
      for(const [X,Y,Z,S,A] of where){
        const r=((X-x*4)**2+(Y-y*4)**2+(Z-z*4)**2)/(budget404.distance**2);
        if(r<lo*lo||r>cut*cut||r===cut*cut)continue;
        mat.compose(p.set(X,Y,Z),q.setFromAxisAngle(up,A),scale.setScalar(S));
        o.setMatrixAt(j++,mat);
      }
      o.count=j;o.visible=j>0;o.instanceMatrix.needsUpdate=true;
    }
  }
  return {g,batches,posts,panels,update};
}
