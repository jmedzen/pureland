// Openwork balustrades. Four ceremonial flights stay open at every pond.
// The seven outer rings keep the same gaps, road crossings and bird perches.
function balustrades404(T,low,daylight,ringPlan,ponds){
  const {V,P,PI,tau,cos,sin,grid,lathe,ellipsoid,bead,rod,ring,sweep,box,geometry,vertexCount,
    au,jade,crystal,marble,silver,nacre,lamp,gold,bright}=atelier404(T,false,true);
  const g=new T.Group(),posts=[],panels=[],ends=[],cuts=[],batches=[],gates=[[],[],[],[]];
  g.name='四寶欄楯 · 四邊階道';
  const ivory='c0f4fa';
  const put=(p,a=0,s=1)=>[p.x,p.y,p.z,s,a];
  // A bounded instance buffer is refreshed only upon changing neighbourhood.
  const mat=new T.Matrix4(),q=new T.Quaternion(),up=V(0,1),p=V(),scale=V();
  function batch(name,where,cut,cast=true,lo=0){
    const geo=geometry(),o=new T.InstancedMesh(geo,daylight.material,where.length);
    if(where===posts||where===panels||where===ends){
      cutFrames(geo);
      o.userData.rail405=where===ends?'lamp':where===posts?'post':'span';
    }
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
  // Xuanzang, T0367. Interlace gold, silver, vaiḍūrya and crystal. The
  // coral, agate and pearl settings are accents, mainly in the shaded seats.
  // Each post still ends just under the perches at 1.388 m.
  const cut=low?8:12,medium=low?25:44,far=low?86:151;
  const goldLeaf='eca137',saffron='ffbf52',glint='ffe6a5',warm='c16b1b',white='e3f2ff',
    indigo='214bca',blue='1050cc',tint='02bab7',beryl='0ce9cc',clear='a9eaff',pale='98bde0',
    ruby='e8184a',honey='ff7524',pearl='ffeed8',aqua='02acc7',king='0b6380';
  const {path,mix}=devaKit404(T,1);
  const rad=(r,y,w,c=goldLeaf,k=au,n=24,m=5)=>ring(V(0,y),r,w,c,k,n,m);
  const tiers=[0,1,2];
  // Round brilliant in an elliptical setting. The pavilion, girdle, star
  // facets and table meet at shared loops. The opposite half remains visible
  // through the open cage. The optical coordinates travel with each instance.
  const crown=[[.002,-.91,0],[.73,-.384,.5],[.986,-.089,0],[1,-.021,0],[1,.026,0],
    [.944,.147,.5],[.713,.377,0],[.524,.454,.5],[.002,.454,.5]];
  const simple=[[.003,-.91,0],[1,0,0],[.65,.411,.5],[.003,.411,.5]];
  function cutStone(p,a,w,h,d,c,fine,up=false,n=fine?12:8){
    const X=P(a+PI/2,1),Y=up?P(a,-1):V(0,1),Z=up?V(0,1):P(a,1);
    const start=vertexCount(),rows=fine?crown:simple;
    grid(n,rows.length-1,(u,t,i,j)=>{
      const [r,z,s]=rows[j],theta=tau*(u+s/n),x=r*cos(theta),y=r*sin(theta);
      return [p.clone().addScaledVector(X,x*w).addScaledVector(Y,y*h).addScaledVector(Z,z*d),
        c,crystal,0,.5+.5*x,.5+.5*y];
    },true);
    cuts.push({start,end:vertexCount(),w:up?-w:w,h,d,angle:Math.atan2(sin(a),cos(a))/PI,rows,n});
  }
  // The shader only needs the cutter frame on set stones. Use signed,
  // normalised shorts, a depth byte and the facet count, no per-stone draw.
  function cutFrames(geo){
    if(!cuts.length)return;
    const count=geo.attributes.position.count,scale=new Int16Array(4*count),depth=new Int8Array(2*count);
    for(const {start,end,w,h,d,angle,rows,n} of cuts){
      const data=[w,h,d,angle].map(b=>Math.round(b*32767));
      for(let i=start;i<end;i++){
        scale.set(data,4*i);
        depth[2*i]=Math.round(rows[Math.floor((i-start)/(n+1))][1]*127);depth[2*i+1]=n;
      }
    }
    geo.setAttribute('cut405',new T.Int16BufferAttribute(scale,4,true));
    geo.setAttribute('depth405',new T.Int8BufferAttribute(depth,2,true));
    geo.userData.cuts405=cuts.length;
    cuts.length=0;
  }
  function bezel(p,a,w,h,d,c,fine,fillet=.0036,beads=0){
    const X=P(a+PI/2,1),Z=P(a,1);
    const at=(t,s=1,z=0)=>p.clone().addScaledVector(X,s*w*cos(t)).addScaledVector(up,s*h*sin(t)).addScaledVector(Z,z);
    cutStone(p,a,w,h,d,c,fine);
    if(!fine)return;
    sweep(t=>at(tau*t,1.016),fillet,saffron,au,20,5);
    if(beads){
      sweep(t=>at(tau*t,1.125,-fillet),fillet*.48,glint,au,20,4);
      for(let j=0;j<beads;j++){
        const k=tau*(j+.5)/beads,r=fillet*1.38;
        ellipsoid(at(k,.937,fillet*.81),r,r,saffron,au,6,4);
      }
    }
  }
  // A hinged champlevé petal, gently concave above its socket. The fold
  // returns to the bezel at both tips. Keep the relief inside the old width.
  function leaf(a,y0,h,r0,r1,span,rise,c,fine,pearled=false){
    const edge=(u,t)=>{
      const x=2*u-1,b=sin(PI*t)**.77;
      const mid=.18*Math.abs(x)**.39+.82*(1-x*x);
      return P(a+span*x*(.003+.997*b),r0+(r1-r0)*t+rise*b*(.42+.58*mid),y0+t*h);
    };
    grid(fine?8:4,fine?9:4,(u,t)=>[edge(u,t),mix(king,c,.18+.82*sin(PI*u)**.39),crystal,0,u+2,t]);
    if(!fine)return;
    const wire=rise*.068;
    for(const side of [0,1])sweep(t=>edge(side,t),wire,saffron,au,12,4);
    sweep(t=>edge(.5,t),wire*.632,glint,au,10,4);
    if(pearled){
      const p=edge(.5,.304).add(P(a,wire));
      ellipsoid(p,wire*2.03,wire*2.78,pearl,nacre,7,5);
    }
  }
  function post(lod){
    const fine=!lod,near=lod<2,N=fine?32:near?16:8;
    const col=(rows,k,c,n=8,flute=0)=>lathe(V(),rows,k,n,c,flute,8,PI/8);
    // Two bevelled octagons and a scalloped lapis foot, set into a silver
    // rebate. The crystal neck touches both sockets, even on the far model.
    col(fine?[[.001,.004],[.17,.004],[.19,.016],[.192,.025],[.19,.052],[.183,.059],[.157,.081],[.155,.093]]:
      [[.19,.004],[.19,.057],[.156,.093]],silver,pale);
    col([[.182,.055],[.19,.059],[.153,.092],[.156,.109],[.144,.119]],au,saffron);
    col([[.148,.092],[.151,.116],[.117,.192],[.106,.266]],jade,indigo);
    col(fine?[[.104,.225],[.103,.277],[.093,.32],[.079,.481],[.078,.676],[.087,.758],[.101,.812],[.103,.836]]:
      [[.102,.228],[.078,.558],[.095,.824]],crystal,clear,N,fine?.049:0);
    col([[.095,.784],[.122,.817],[.127,.906],[.122,.943],[.142,.978],[.111,1.019]],jade,king);
    col([[.129,.944],[.152,.969],[.149,.991],[.11,1.011]],au,goldLeaf);
    col([[.106,1.003],[.135,1.024],[.123,1.044],[.084,1.062],[.064,1.114]],silver,white);
    // A cut sapphire rises within two alternating ranks of gold and beryl.
    // Its belt sits on the cup. Sixteen facets meet below the gilt point.
    if(near){
      cutStone(V(0,1.213),PI/16,.105,.105,.189,blue,fine,true,fine?16:8);
      col([[.077,1.049],[.087,1.063],[.084,1.076],[.079,1.091],[.063,1.116]],au,saffron,N);
      col([[.001,1.29],[.047,1.298],[.029,1.324],[.013,1.345]],au,saffron);
    }else col([[.062,1.04],[.115,1.15],[.089,1.252],[.012,1.337]],crystal,aqua);
    col([[.004,1.313],[.023,1.339],[.014,1.368],[.001,1.382]],au,glint);
    if(!near)return;
    for(const [r,y,w] of [[.139,.109,.008],[.108,.257,.008],[.104,.283,.005],[.102,.79,.007],
      [.119,.826,.006],[.124,.943,.006],[.108,1.053,.008],[.083,1.084,.006]])
      rad(r,y,w,saffron,au,N,fine?5:4);
    if(fine){
      for(const [r,y,w,k] of [[.173,.024,.004,au],[.168,.066,.005,au],[.106,.273,.003,silver],
        [.093,.768,.004,au],[.141,.981,.004,au],[.123,1.022,.004,au],[.068,1.287,.004,au],[.024,1.341,.003,au]])
        rad(r,y,w,k===au?glint:white,k,N,4);
      // A knurled collet follows the silver octagon. Its plane is clear
      // of the handrail and it ties the two bearing shoulders together.
      col([[.12,.987],[.133,1.002],[.131,1.015],[.117,1.022]],au,saffron,N,.052);
      for(let j=0;j<24;j++){
        const a=tau*j/24;
        ellipsoid(P(a,.108,1.053),.009,.008,j%3?pearl:saffron,j%3?nacre:au,6,4);
        ellipsoid(P(a,.131,1.01),.0068,.0068,j%3?saffron:pearl,j%3?au:nacre,6,4);
      }
    }
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      leaf(a,.113,.161,.147,.102,.365,.027,j%2?blue:aqua,fine);
      leaf(a,1.065,.158,.081,.108,.352,.039,j%2?tint:beryl,fine,true);
      const neck=t=>P(a,.075+.03*(1-t)**3+.023*t**4+.005*cos(PI*t),.269+.523*t);
      sweep(neck,.0039,j%2?saffron:white,j%2?au:silver,fine?12:5,4);
      if(!fine)continue;
      for(const side of [-1,1])sweep(t=>P(a+side*.307*sin(PI*t)**.795,.122+.004*sin(t*PI),.824+.117*t),.0023,glint,au,12,4);
      const p=P(a,.121,.881);
      bezel(p,a,.018,.035,.026,j%2?beryl:ruby,true,.003);
      // Inlaid pointed arches turned into the neck, never detached lines.
      for(const sign of [-1,1]){
        const vein=t=>P(a+sign*.237*sin(PI*t)**.66,.085+.031*(1-t)**3+.019*t**4,.277+.498*t);
        sweep(vein,.00172,saffron,au,15,4);
      }
      const clasp=t=>P(a,.039+.069*(1-t)**.61+.005*sin(t*PI),1.215+t*.093);
      sweep(clasp,.0032,glint,au,10,4);
      ellipsoid(P(a,.072,1.286),.0071,.0091,pearl,nacre,7,4);
    }
  }
  for(const l of tiers){
    post(l);
    batch(['四寶欄楯 · 頗胝迦柱與琉璃蓮苞','四寶欄楯 · 水精柱中景','四寶欄楯 · 遠柱'][l],posts,
      [cut,medium,far][l],true,[0,cut,medium][l]);
  }
  function panel(lod){
    const fine=!lod,near=lod<2,n=fine?6:near?4:3;
    const bow=(fn,w,c=goldLeaf,k=au,s=22)=>sweep(fn,w,c,k,fine?s:near?Math.ceil(.49*s):Math.ceil(.298*s),n);
    function cornice(rows,c,k,half=1.164){
      for(const side of [-1,1])grid(1,rows.length-1,(u,t,i,j)=>{
        const [z,y,col=c]=rows[j];
        return [V((u-.5)*2*half,y,z*side),col,k,0,u,t];
      });
    }
    cornice(near?[[0,.055],[.063,.055],[.088,.072],[.092,.082],[.085,.103],[.062,.111],
      [.052,.129],[.056,.154],[.079,.172],[.082,.184],[.069,.195],[.036,.203],[0,.203]]:
      [[0,.064],[.084,.074],[.079,.184],[0,.193]],pale,silver,1.128);
    cornice([[.057,.112],[.08,.115],[.078,.151],[.054,.16]],indigo,jade,1.129);
    cornice(near?[[0,.81],[.042,.81],[.065,.82],[.067,.843],[.057,.855],[.052,.88],
      [.075,.892],[.081,.912],[.076,.935],[.059,.95],[.026,.956],[0,.956]]:
      [[0,.811],[.067,.823],[.071,.935],[0,.961]],'73dbe9',crystal);
    cornice([[.059,.847],[.067,.853],[.067,.882],[.059,.889]],indigo,jade);
    if(near)for(const side of [-1,1]){
      for(const [y,z,w] of [[.072,.089,.008],[.199,.052,.0045],[.813,.059,.005],[.897,.077,.005],[.932,.074,.0047],
        [.112,.079,.004],[.156,.078,.0038],[.85,.066,.0032],[.886,.066,.0032]]){
        const x=y<.3?1.137:1.16;
        rod(V(-x,y,z*side),V(x,y,z*side),w,saffron,au,n);
      }
      if(fine){
        // The top of the handrail is an inlaid fluted fillet. Leave
        // clear palms on both sides of the engraved central band.
        cornice([[.042,.951],[.037,.957],[.031,.96],[0,.96]],king,jade,1.161);
        rod(V(-1.161,.959,side*.038),V(1.161,.959,side*.038),.0036,glint,au,6);
        // Both narrow lapis rebates take a woven pair of gold and silver wires.
        for(const [y,z] of [[.133,.08],[.868,.068]])for(const dir of [-1,1]){
          const x=y<.3?1.126:1.148;
          sweep(t=>V(x*(2*t-1),y+.0097*dir*sin(PI*16*t),side*(z+.00187*dir*cos(PI*16*t))),
            .00189,dir>0?glint:white,dir>0?au:silver,104,4);
        }
      }
    }
    if(fine){
      // Flush gold marquetry with mother-of-pearl hearts, only 2.7 mm
      // above the lapis bed. Each little lozenge meets the adjoining one.
      for(let k=-5;k<=5;k++){
        const pitch=2.31/11,cx=pitch*k;
        for(const s of [-1,1])for(const side of [-1,1]){
          grid(10,2,(u,v)=>{
            const crest=sin(PI*u)**.718;
            const z=s*(.016*crest+.006*sin(PI*u*2.)+(.008*v+.002)*crest);
            return [V(cx+side*(.008+.097*u),.9607+.00133*sin(PI*v),z),v===.5?glint:saffron,au];
          });
        }
        grid(10,2,(u,v)=>{
          const r=.0003+v*.999;
          return [V(cx+.0161*cos(tau*u)*r,.9627-.0017*v,.0114*sin(tau*u)*r),
            v<.7?pearl:glint,nacre];
        },true);
      }
    }
    const cy=.515;
    // Drawn gold above and polished silver below, with small overlaps at
    // the mechanical joints. The open areas between volutes show the water.
    for(const dir of [-1,1]){
      const x=(u,y,z=0)=>V(dir*u,y,z);
      const branch=path([[0,.198],[.166,.254],[.292,.405],[.436,.64],[.664,.768],[.887,.735],[1.047,.615],[1.181,.517]].map(p=>x(...p)));
      const root=path([[.075,.815],[.24,.697],[.348,.502],[.537,.327],[.774,.284],[.978,.369],[1.181,.517]].map(p=>x(...p)));
      bow(branch,t=>.0147+.0078*cos(tau*t)**2,saffron,au,36);
      bow(root,t=>.0132+.0081*cos(tau*t)**2,white,silver,33);
      const ax=.744;
      if(!near){
        rod(x(ax,.193),x(ax,.827),.012,blue,crystal,4);
        bead(x(ax,.519),.041,.104,aqua,crystal);
        continue;
      }
      if(fine)for(const face of [-1,1]){
        for(const [fn,r] of [[branch,.0178],[root,.0164]])
          sweep(t=>fn(t).add(V(0,0,r*face)),.0038,fn===root?saffron:white,fn===root?au:silver,33,4);
      }
      for(const curl of [
        path([[.989,.664],[.88,.58],[.846,.474],[.899,.401],[.964,.406],[.984,.462],[.938,.486]].map(p=>x(...p))),
        path([[.479,.371],[.591,.421],[.631,.544],[.541,.597],[.483,.555],[.498,.501],[.54,.505]].map(p=>x(...p)))]){
        bow(curl,t=>.0141-.006*t,goldLeaf,au,23);
        ellipsoid(curl(1),.0206,.0206,pearl,nacre,fine?9:5,fine?6:3);
      }
      // Fine pointed mounts with an actual pin through each hanging jewel.
      for(const s of [-1,1]){
        bow(t=>x(ax+s*.087*sin(t*PI)**.97,.203+.609*t),.0067,s===1?saffron:white,s===1?au:silver,22);
      }
      rod(x(ax,.201),x(ax,.813),.0049,saffron,au,n);
      for(const y of [.282,.769]){
        ellipsoid(x(ax,y),.02,.036,goldLeaf,au,fine?10:6,fine?5:3);
        if(fine)ring(x(ax,y),.021,.0042,glint,au,12,4);
      }
      if(fine)for(const y of [.39,.641]){
        ellipsoid(x(ax,y),.014,.017,pearl,nacre,8,5);
        ring(x(ax,y-.015),.01,.003,glint,au,9,4);
      }
      for(const f of [-1,1]){
        const a=f===1?0:PI;
        bezel(x(ax,.519,.009*f),a,.043,.092,.046,blue,fine,.0045,4);
        if(!fine)continue;
        for(const side of [-1,1]){
          // The small leaf sprays emerge at the crossing of the two larger ribs.
          const line=t=>x(.255+t*.387,.375+.379*t+side*.076*sin(PI*t*2),f*(.008+.018*sin(PI*t)));
          bow(line,t=>.00268+.00232*sin(PI*t),saffron,au,20);
          for(const i of [0,1,2]){
            const at=line(.188+.167*i);
            const pt=(u,t)=>{
              const l=.093*t,w=.023*(2*u-1)*sin(PI*t)**.73;
              return at.clone().add(V(dir*(.373*l-side*.898*w),side*.727*l+.38*w,f*.017*sin(PI*t)*sin(PI*u)));
            };
            grid(5,6,(u,t)=>[pt(u,t),mix(glint,i===1?honey:i?aqua:blue,sin(PI*u)**.52),crystal,0,u+2,t]);
          }
        }
        // A faceted boss clamps the upper and lower curves to the mullion.
        if(f>0)ellipsoid(x(1.145,.517),.029,.05,goldLeaf,au,10,5);
        bezel(x(1.142,.517,.026*f),a,.021,.029,.024,aqua,true,.0031);
      }
    }
    const loop=(u,s,r,z)=>V(r*sin(tau*u),cy+s*cos(tau*u),z);
    for(const [r,w,col,k] of [[.269,.0158,saffron,au],[.247,.0076,white,silver]]){
      if(!near&&k===silver)continue;
      bow(t=>loop(t,r*1.073,r,0),w,col,k,55);
    }
    // A ruby table in a sunburst of cut beryl and sapphire petals. Settings
    // mirror across the opening, so both sides are finished during a jump.
    for(const face of [-1,1]){
      if(!near){
        grid(20,1,(u,t,i)=>{
          const r=(i%2?.083:.24)*t+.0003;
          return [loop(u,r*1.073,r,.018*face),i%4?blue:beryl,crystal];
        },true);
      }else for(let j=0;j<10;j++){
        const a=tau*j/10;
        const petal=(u,t)=>{
          const x=u*2-1,b=sin(PI*t)**.75,theta=a+x*.291*(b+.028);
          const r=.049+t*.194;
          return V(r*sin(theta),cy+r*1.072*cos(theta),face*(.016+.005*t+.048*b*(.986-.635*Math.abs(x))));
        };
        grid(fine?6:3,fine?8:4,(u,t)=>{
          const l=sin(PI*u);
          return [petal(u,t),mix(king,j%2?blue:beryl,l**.34),crystal,0,u+2,t];
        });
        if(fine){
          for(const x of [.016,.984])sweep(t=>petal(x,t),.00334,saffron,au,11,4);
          const point=loop(j/10,.278,.257,.016*face);
          ellipsoid(point,.012,.012,pearl,nacre,7,4);
          sweep(t=>petal(.5,t),t=>.00236+.00216*(1-t),glint,au,10,4);
          const tip=petal(.5,.347);
          ellipsoid(tip,.0104,.0127,glint,au,7,4);
        }
      }
      if(fine){
        for(const [r,z,w] of [[.079,.033,.006],[.094,.032,.004],[.237,.02,.003]])
          sweep(t=>loop(t,r*1.073,r,z*face),w,saffron,au,32,4);
        for(let j=0;j<20;j++){
          const p=loop(j/20,.092,.086,.041*face);
          ellipsoid(p,.009,.009,pearl,nacre,7,4);
        }
      }
      bezel(V(0,cy,.033*face),face===1?0:PI,.068,.073,.064,ruby,fine,.006,6);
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
  // An eight-sided luminous reliquary on both the shore and the avenue.
  // All profiles pivot about y=3.464 m, the existing lamp interaction.
  function lantern(lod){
    const fine=lod===0,near=lod<2,N=fine?48:near?24:8;
    const turn=(rows,metal,c,flutes=0,n=N)=>lathe(V(),rows,metal,n,c,flutes,8,PI/8);
    const seam=(r,y,w,c=saffron,k=au,n=N)=>rad(r,y,w,c,k,n,fine?6:4);
    // Undercut foot, then a small lotus vase above the chased octagon.
    turn(near?[[.001,.003],[.494,.003],[.535,.023],[.548,.054],[.539,.098],[.511,.124],
      [.481,.14],[.461,.178],[.385,.231],[.412,.267],[.404,.309],[.376,.327],[.349,.368]]:
      [[.51,.002],[.539,.103],[.38,.236],[.361,.369]],silver,pale,0,8);
    turn([[.506,.119],[.517,.138],[.479,.168],[.462,.168]],au,saffron,0,8);
    turn([[.362,.286],[.371,.333],[.308,.574],[.306,.673],[.26,.769],[.19,.872],[.17,.94]],jade,indigo,.035);
    turn(near?[[.195,.766],[.217,.822],[.193,.858],[.167,1.023],[.154,1.229],[.139,1.73],[.141,2.294],
      [.146,2.535],[.163,2.633],[.153,2.7]]:[[.187,.809],[.14,1.58],[.163,2.7]],
      crystal,'9ce3ee',fine?.058:.013);
    turn([[.148,2.601],[.202,2.655],[.194,2.708],[.225,2.769],[.291,2.854],
      [.344,2.962],[.383,3.079],[.344,3.161]],jade,indigo,.027);
    turn([[.367,3.061],[.392,3.092],[.395,3.137],[.361,3.178],[.317,3.189]],au,goldLeaf);
    if(near){
      for(const [r,y,w] of [[.472,.176,.016],[.399,.301,.019],[.364,.342,.015],[.198,.85,.018],[.174,1,.014],
        [.158,2.545,.015],[.176,2.641,.022],[.222,2.787,.023],[.391,3.101,.021],[.369,3.156,.013]])seam(r,y,w);
      if(fine){
        turn([[.154,.892],[.185,.905],[.18,.968],[.163,.991]],jade,king);
        turn([[.152,2.493],[.159,2.514],[.16,2.575],[.149,2.597]],jade,king);
        for(const [r,y,w] of [[.538,.052,.009],[.443,.204,.008],[.364,.362,.008],[.192,.91,.009],[.186,.967,.008],
          [.164,1.03,.004],[.156,2.509,.006],[.174,2.6,.008],[.193,2.716,.008],[.366,3.174,.007]])
          seam(r,y,w,glint,au,y<.4?8:N);
        for(let j=0;j<32;j++){
          const a=tau*j/32,r=j%2?.013:.016;
          ellipsoid(P(a,.186,.94),r,r,j%2?saffron:pearl,j%2?au:nacre,7,4);
          ellipsoid(P(a,.392,3.126),.012,.014,j%2?pearl:glint,j%2?nacre:au,7,4);
        }
      }
    }
    // Melon-cut amber glass. A warm luminous core remains visible through
    // all the ribs, with the flame and its reflection inside the same volume.
    turn(near?[[.107,3.118,'b14511'],[.221,3.173,'de6716'],[.267,3.207,'ff8837'],
      [.308,3.297,'ffbf59'],[.324,3.377,'ffdc80'],[.326,3.466,'ffd780'],[.322,3.531,'ffcc6e'],
      [.297,3.611,'ff9c3f'],[.254,3.691,'fc7627'],[.194,3.747,'c94f17'],[.011,3.756,'8e3711']]:
      [[.188,3.135],[.325,3.337],[.324,3.536],[.242,3.701],[.046,3.752]],lamp,'ffa745',.046,fine?64:near?24:8);
    // Eight lifted scallops, with a narrow clear eye beneath each ridge.
    const slope=(a,t)=>{
      const ridge=.5+.5*cos(a*8.);
      return P(a,(.107+.438*t)*(1.+.05*t*ridge),4.113-.394*t**.613+.077*ridge*t*t);
    };
    grid(fine?80:near?40:16,fine?10:near?5:3,(u,t)=>[slope(u*tau,t),mix(indigo,blue,.049+.39*t),jade],true);
    turn([[.139,3.677],[.283,3.666],[.365,3.707],[.403,3.754]],jade,king,.036);
    turn([[.248,3.671],[.266,3.68],[.32,3.689],[.366,3.717]],au,goldLeaf);
    turn([[.116,4.064],[.137,4.095],[.124,4.123],[.095,4.139],[.066,4.191]],au,saffron);
    if(!near){
      turn([[.084,4.127],[.111,4.216],[.001,4.419]],crystal,beryl);
      for(let j=0;j<8;j++){
        const a=tau*j/8;
        rod(P(a,.364,3.119),P(a,.411,3.704),.015,goldLeaf,au,4);
        bead(P(a,.543,3.701),.036,.126,glint,au);
      }
      return;
    }
    sweep(t=>slope(tau*t,1),.018,saffron,au,fine?96:48,fine?6:4);
    seam(.363,3.705,.014);
    seam(.128,4.114,.014);
    for(let j=0;j<8;j++){
      const a=tau*j/8;
      leaf(a,.323,.523,.36,.204,.365,.106,j%2?blue:aqua,fine,true);
      leaf(a,2.781,.487,.24,.391,.364,.149,j%2?king:tint,fine,true);
      // Nested inlaid arches clasp the fluted shaft at both ends.
      const vine=(u,t)=>P(a+u,.151+.034*(1-t)**4+.019*t**5,.988+1.598*t);
      sweep(t=>vine(PI/8,t),.0076,saffron,au,fine?15:7,5);
      if(fine){
        for(const s of [-1,1]){
          const arch=(t,high)=>{
            const y=t*(high?.314:.464),p=high?1-y:y;
            return vine(s*.255*sin(PI*t)**.76,p);
          };
          for(const high of [false,true])sweep(t=>arch(t,high),.0037,glint,au,16,4);
        }
        for(const [p,c] of [[.183,blue],[.842,honey]]){
          const mid=vine(0,p).add(P(a,.005));
          bezel(mid,a,.023,.064,.025,c,true,.0041);
        }
        const foot=P(a,.481,.076);
        bezel(foot,a,.038,.022,.033,ruby,true,.0046);
        const base=P(a,.208,2.741);
        sweep(t=>P(a,.207+.056*t,2.736+t*.077),.008,goldLeaf,au,6,4);
        ellipsoid(base,.012,.015,pearl,nacre,7,4);
      }
      // Princess and marquise stones on the lamp cage alternate with pairs
      // of silver stamens. Keep the whole golden centre open to the eye.
      const arm=(s,t)=>P(a+s*.35*sin(PI*t)**.824,.356+.053*sin(PI*t)+.024*t,3.146+.566*t);
      for(const s of [-1,1]){
        sweep(t=>arm(s,t),t=>.0092+.004*cos(PI*t)**4,saffron,au,fine?22:10,fine?6:4);
        if(fine){
          sweep(t=>arm(s,t).add(P(a+s*.35*sin(PI*t)**.824,.009)),.003,white,silver,16,4);
          for(const upper of [false,true]){
            const bud=t=>P(a+s*.153*sin(t*PI),.371+.046*t,upper?3.693-t*.195:3.171+t*.211);
            sweep(bud,.0043,glint,au,12,4);
          }
        }
      }
      const seat=P(a,.409,3.436);
      // The fine central pin runs between the two sockets and through
      // the jewel. All tails are physically suspended at both ends.
      sweep(t=>P(a,.359+.044*sin(t*PI)+.022*t,3.139+t*.56),.0059,goldLeaf,au,fine?16:8,4);
      bezel(seat,a,.042,.086,.056,j%2?blue:ruby,fine,.006,4);
      sweep(t=>slope(a,t),t=>.013+.007*t,saffron,au,fine?20:9,5);
      if(fine){
        const leafCap=(u,t)=>{
          const k=.106+.817*t,f=.5+.5*cos(8*(a+(u-.5)*.569*sin(PI*t)**.61));
          return slope(a+(u-.5)*.569*sin(PI*t)**.61,k).add(V(0,.013+.017*f*sin(PI*u)*sin(t*PI)));
        };
        grid(8,12,(u,t)=>[leafCap(u,t),mix(king,j%2?aqua:blue,sin(PI*u)),crystal,0,u+2,t]);
        for(const x of [0,1])sweep(t=>leafCap(x,t),.006,glint,au,14,4);
        sweep(t=>slope(tau*(j+t)/8,.956),.0055,glint,au,15,5);
      }
      // Drilled pearls, a short tassel of cut beryl, and a reflected edge
      // beneath each lifted corner. Even the longest tassel clears the head.
      const pin=slope(a,1),at=y=>pin.clone().add(V(0,-y));
      rod(at(.004),at(.306),.0049,saffron,au,5);
      for(const [r,y,c,k] of [[.033,.003,glint,au],[.021,.051,pearl,nacre],[.014,.085,saffron,au],[.024,.124,pearl,nacre],
        [.017,.16,goldLeaf,au],[.015,.18,saffron,au],[.013,.287,saffron,au]]){
        ellipsoid(at(y),r,r*1.05,c,k,fine?10:6,fine?6:3);
      }
      if(fine){
        cutStone(at(.226),a,.03,.03,.077,j%2?tint:aqua,true,true,10);
        ring(at(.201),.024,.0038,saffron,au,12,4);
        const garland=t=>slope(a+t*PI/4,1).add(V(0,-.014-.074*sin(t*PI)));
        sweep(garland,.0042,saffron,au,18,4);
        for(let k=1;k<12;k++){
          const r=k===6?.017:.011;
          ellipsoid(garland(k/12),r,r,k%3?pearl:glint,k%3?nacre:au,7,4);
        }
      }else ellipsoid(at(.221),.031,.062,aqua,crystal,6,4);
    }
    cutStone(V(0,4.244),PI/16,.101,.101,.144,ruby,fine,true,fine?16:8);
    seam(.102,4.244,.009);
    if(fine)for(let j=0;j<8;j++){
      const a=j*PI/4;
      sweep(t=>P(a,.065+.039*sin(PI*t)**.79,4.178+.125*t),.0048,saffron,au,14,4);
    }
    turn([[.022,4.275],[.062,4.302],[.049,4.325],[.013,4.38],[.001,4.429]],au,glint);
    ellipsoid(V(0,4.415),.018,.024,pearl,nacre,10,7);
  }
  // The last batch carries the bake and remains the canonical lamp list
  // used by walk, touch and the offline exporter. More distant copies are
  // exclusive alternatives: no second cage, duplicate shadow or light.
  const lampCuts=low?[12,31]:[18,54];
  for(const l of [2,1,0]){
    lantern(l);
    batch(['七寶池岸 · 四隅寶燈','七寶池岸 · 寶燈中景','七寶池岸 · 遠燈'][l],ends,
      [lampCuts[0],lampCuts[1],far][l],true,[0,...lampCuts][l]);
  }
  let cx,cy,cz,previous;
  function update(eye){
    const x=Math.round(eye.x/2),y=Math.round(eye.y/2),z=Math.round(eye.z/2);
    if(x===cx&&y===cy&&z===cz&&previous===budget404.mode)return;
    previous=budget404.mode;
    cx=x;cy=y;cz=z;
    for(const {o,where,lo,cut} of batches){
      let j=0;
      for(const [X,Y,Z,S,A] of where){
        const r=((X-x*2)**2+(Y-y*2)**2+(Z-z*2)**2)/(budget404.distance**2);
        if(r<lo*lo||r>=cut*cut)continue;
        mat.compose(p.set(X,Y,Z),q.setFromAxisAngle(up,A),scale.setScalar(S));
        o.setMatrixAt(j++,mat);
      }
      o.count=j;o.visible=j>0;o.instanceMatrix.needsUpdate=true;
    }
  }
  return {g,batches,posts,panels,update};
}
