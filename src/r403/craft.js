// Physical dimensions are in metres. The same surfaces and placement tables feed WebGL and Blender.
function sanctuaryCraft(T,low,realm,material){
  const top=new T.Group();top.name='國土細作 · r403';
  const V=(...q)=>new T.Vector3(...q);
  const {sin,cos,PI,sqrt,pow}=Math, tau=2*PI, oct=tau/8;
  const P=(a,r,y)=>V(sin(a)*r,y,cos(a)*r);
  const gold=0,jade=1,glaze=2,coral=3,leaf=4,petal=5,pearl=6,light=7;
  const au='e9b558', fil='ffe09b', jadeite='40c4ad', celadon='bcf4e8', sea='10b6d6', pearlWhite='fffaea';
  const gems=['4494ec','71ebd7','e76f69','fff4c8','9159df','ffb647','c0f7ff'];
  let seed=73013;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const colors=new Map();
  const rgb=x=>{
    if(typeof x!=='string')return x;
    if(!colors.has(x))colors.set(x,new T.Color('#'+x).toArray());
    return colors.get(x);
  };
  const mix=(a,b,f)=>rgb(a).map((c,j)=>c+(rgb(b)[j]-c)*f);
  let xyz=[],tri=[],ink=[],kind=[],uv=[],flex=[];
  function add(p,c,k,u,v,w=0){
    xyz.push(p.x,p.y,p.z);ink.push(...rgb(c));kind.push(k);uv.push(u,v);flex.push(w);
  }
  // Surfaces keep both parametric coordinates for veins, tile ends and brushed gold.
  function grid(nx,ny,fn){
    const base=kind.length;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny;
      const [p,c,k,w]=fn(u,v,i,j);
      add(p,c,k,u,v,w);
      if(i*j){
        const a=base+(j-1)*(nx+1)+i-1,b=a+nx+1;
        tri.push(a,a+1,b+1,a,b+1,b);
      }
    }
  }
  function profile(p,rows,k,n=24){
    grid(n,rows.length-1,(u,v,i,j)=>{
      const [r,h,c]=rows[j];
      return [P(tau*u,r,h).add(p),c,k];
    });
  }
  function gem(p,r,h,c,k=pearl,n=8){
    if(!low&&r>.06){
      // R419. A rounded drop with a clear shoulder in place of a spindle.
      const light=mix(c,pearlWhite,.4);
      profile(p,[[.004*r,-h,c],[.46*r,-.86*h,c],[.8*r,-.58*h,c],[r,-.02*h,c],
        [.8*r,.5*h,mix(c,pearlWhite,.2)],[.44*r,.8*h,light],[.01*r,h,light]],k,Math.max(n,7));
      return;
    }
    profile(p,[[.004*r,-h,c],[.78*r,-.49*h,c],[r,0,c],[.84*r,.54*h,mix(c,pearlWhite,.18)],[.01*r,h,mix(c,pearlWhite,.42)]],k,n);
  }
  function roundGem(p,r,h,c,k=pearl,sides=12,steps=7){
    if(!low){sides=Math.max(sides,r>.06?9:7);steps=Math.max(steps,r>.06?6:4);}
    grid(sides,steps,(u,v)=>{
      const t=.006+(PI-.012)*v;
      return [P(u*tau,r*sin(t),-h*cos(t)).add(p),mix(c,pearlWhite,.19*v*v),k];
    });
  }
  function strand(n,at,width,c,k=gold,side=5){
    let x,y,axis=V(0,1,0),p;
    grid(side,n,(u,t,i,j)=>{
      if(i===0){
        p=at(t);
        const d=at(Math.min(1,t+.001)).sub(at(Math.max(0,t-.001))).normalize();
        if(Math.abs(axis.dot(d))>.94)axis=Math.abs(d.x)<.8?V(1,0,0):V(0,0,1);
        x=axis.clone().cross(d).normalize();y=d.clone().cross(x).normalize();axis=y;
      }
      const r=typeof width==='function'?width(t):width;
      return [p.clone().addScaledVector(x,r*cos(u*tau)).addScaledVector(y,r*sin(u*tau)),c,k];
    });
  }
  function ring(p,r,h,w,c,k=gold,n=48){
    strand(n,t=>P(t*tau,r,h).add(p),w,c,k,low?4:6);
  }
  const batches=[];
  function finish(name,places,range,cast=true,model){
    const g=model||new T.BufferGeometry();
    if(!model){
    for(const [key,list,size] of [['position',xyz,3],['jewel',ink,3],['finish',kind,1],['uv',uv,2],['flex',flex,1]]){
      g.setAttribute(key,new T.Float32BufferAttribute(list,size));
    }
    g.setIndex(tri);g.computeVertexNormals();
    }
    const item=new T.InstancedMesh(g,material,places.length);
    const temp=new T.Object3D();
    places.forEach(([x,y,z,s,a],i)=>{
      temp.position.set(x,y,z);temp.rotation.y=a;temp.scale.setScalar(s);temp.updateMatrix();
      item.setMatrixAt(i,temp.matrix);
    });
    item.name=name;item.userData.placements=places;
    item.userData.casts403=cast;
    item.instanceMatrix.setUsage(T.DynamicDrawUsage);
    item.computeBoundingSphere();item.boundingSphere.radius+=1;
    top.add(item);
    batches.push({item,places,range,matrices:item.instanceMatrix.array.slice()});
    xyz=[];tri=[];ink=[];kind=[];uv=[];flex=[];
  }

  // Gem sand below the four stairways (T0365). The petals use the
  // original REF_RINGS and are laid out independently in lilies.js.
  const flowers=realm.top.children[3].userData.placements;
  for(let j=0;j<(low?68:142);j++){
    const t=j*2.4,p=V((rnd()-.5)*13.2,-.412+rnd()*.01,(rnd()-.5)*1.42);
    gem(p,.012+.029*rnd(),.017+.016*rnd(),j%3?gems[j%7]:fil,j%3?glaze:gold,6);
  }
  finish('池畔 · 雜色金剛砂',flowers,low?23:36,false);

  // Paired architecture at every distance. The fruit anchors belong to the
  // actual flower centres in the near mesh, including on compact devices.
  for(let i=0;i<2;i++){
    const {g,fruit,branches,pairs}=treeForm404(T,low?1:0,i===0);
    const src=realm.top.children[i];
    src.userData.fruit=fruit;src.userData.branches=branches;src.userData.pairs=pairs;
    finish(i?'寶樹 · 對葉與寶瓶果':'垂華 · 旃檀細葉',realm.treeSets[i],low?14:14,false,g);
  }

  // Open pavilion. Recessed stone, gilt fillets and overhanging ridges are separate profiles.
  // All relief below the visitor stays beneath the lowest horizontal rail, even at the threshold.
  const origin=V();
  function rosette(y,r,down){
    const d=down?-1:1;
    profile(origin,[[r,y,sea],[r*.99,y+d*.004,sea],[.005,y+d*.006,'1c6476']],glaze,64);
    for(const [fraction,w,c] of [[1,.024,au],[.961,.01,fil],[.82,.017,au],[.21,.018,fil]]){
      ring(origin,r*fraction,y+.012*d,w,c,gold,96);
    }
    for(let i=0;i<32;i++){
      const a=i*tau/32;
      const q=P(a,.887*r,y+.012*d);
      gem(q,r*.037,.033,i%4===0?'cc4463':celadon,i%4===0?glaze:pearl,8);
      if(!low)ring(q,r*.043,.004*d,.008,au,gold,12);
    }
    for(let j=0;j<2;j++)for(let i=0;i<16;i++){
      const a=(i+.5*j)*tau/16;
      const blade=(x,t)=>{
        const width=(.006+sin(t*PI)**.86)*r*(j?.081:.10);
        const h=(.019+.016*sin(t*PI)*(1-x*x)+.017*j)*(down?4:1);
        return P(a,r*(.212+t*(j?.32:.562)),y+d*h).add(P(a+PI/2,x*width,0));
      };
      grid(4,8,(u,t)=>[blade(2*u-1,t),mix(j?'a63254':'19857a',j?'f3948b':'78edc8',t),jade]);
      for(const side of [-1,1])strand(9,t=>blade(side,t),.009,fil,gold,4);
      if(!low)strand(6,t=>blade(0,t*.77),.006,fil,gold,4);
    }
    gem(V(0,y+d*.024,0),.176*r,down?.37:.043,down?'fff7cc':'f7b047',down?light:glaze,24);
  }
  rosette(.505,1.88,false);
  rosette(5.22,2.12,true);
  for(const [r,h] of [[2.17,.514],[2.214,.51],[3.17,.51],[3.23,.51]])ring(origin,r,h,.011,au,gold,112);
  for(let i=0;i<8;i++){
    const a=i*oct,p=P(a,4,0);
    const beam=(r,h,t)=>P(a,r,h).lerp(P(a+oct,r,h),t);
    for(const [r,y,w,c] of [[5.707,.154,.027,au],[5.33,.336,.025,au],[5.17,.44,.048,sea],
        [5.175,.493,.019,fil],[4,4.44,.082,fil],[4.03,4.63,.071,sea],[2.48,6.56,.065,fil],[2.44,6.68,.034,au]]){
      strand(1,t=>beam(r,y,t),w,c,c===sea?glaze:gold,8);
    }
    // Lotus-bud post base and wide capital with a cabochon at each cardinal direction.
    for(const [h,flip] of [[.502,1],[4.51,-1]]){
      const scale=flip===1?1:1.1;
      const at=y=>h+y*flip;
      profile(p,[[.409,0,sea],[.422,.055,sea],[.389,.109,jadeite],[.326,.171,sea],
        [.31,.329,'127878'],[.25,.45,sea],[.233,.52,'39b295']].map(([r,y,c])=>[r*scale,at(y),c]),glaze,24);
      for(const [r,y,w] of [[.42,.041,.027],[.387,.12,.019],[.316,.31,.031],[.24,.50,.022]]){
        ring(p,r*scale,at(y),w,au,gold,24);
      }
      for(let j=0;j<10;j++){
        const ang=tau*j/10;
        grid(4,4,(u,t)=>{
          const x=2*u-1,b=sin(t*PI);
          return [P(ang,scale*(.384-.067*t+.051*b-.041*b*x*x),at(.108+.23*t))
            .add(P(ang+PI/2,.108*x*b,0)).add(p),mix('c48139',fil,t),gold];
        });
      }
    }
    for(let j=0;j<8;j++){
      const ang=tau*j/8;
      strand(4,t=>P(ang,.212-.026*t,1.02+2.96*t).add(p),.007,au,gold,4);
    }
    // A stepped soffit with a gilt rib at each hip, and two courses of small round tile ends.
    strand(8,t=>P(a,1.64+2.64*t,5.3-.66*t*t),.086,au,gold,8);
    for(const [y,r] of [[4.67,6.28],[6.72,4.1]]){
      const edge=(u,h=0,dr=0)=>beam(r+dr,y+h+.94*(u*2-1)**4,u);
      strand(20,t=>edge(t,-.145,-.048),.071,sea,glaze,6);
      strand(20,t=>edge(t,-.222,-.047),.028,fil,gold,5);
      const n=low?8:16;
      for(let k=0;k<n;k++){
        const t=(k+.5)/n,pos=edge(t,-.066,.106);
        gem(pos,.07,.086,k%2?'168697':'77d5ca',glaze,6);
        if(!low)gem(pos.clone().add(P(a+oct/2,.063,0)),.028,.028,fil,gold,5);
      }
      const scroll=t=>P(a,r-.42+.94*t-.15*t**5,y+.62+.74*t+.106*sin(PI*t));
      strand(12,scroll,t=>.137-.10*t,au,gold,8);
      gem(scroll(1),.096,.19,jadeite,glaze,9);
    }
    // Gold weave between bay posts above eye height. The central lamp is clear of walkways.
    for(const s of [-1,1]){
      strand(11,t=>beam(4.05,4.22+.12*s*sin(2*PI*t)-.16*sin(PI*t),t),.018,au,gold,4);
      if(!low)for(let j=1;j<14;j++){
        const t=j/14;
        gem(beam(4.05,4.22+.12*s*sin(2*PI*t)-.16*sin(PI*t),t),.038,.042,pearlWhite,pearl,5);
      }
    }
    const edge=t=>P(tau*(i+t)/8,1.87,5.15-.56*sin(PI*t));
    strand(12,edge,.017,au);
    for(let j=0;j<10;j++)gem(edge(j/10),.05,.062,j===5?'ed6488':pearlWhite,pearl,5);
    for(let j=0;j<3;j++){
      const ang=a+oct*j/3;
      grid(4,7,(u,t)=>{
        const x=u*2-1;
        return [P(ang,.07+.96*t,4.08+.64*t-.2*sin(PI*t)+.14*x*x*sin(PI*t))
          .add(P(ang+PI/2,.13*x*sin(PI*t),0)),mix('d74d1f','ffcf6a',t),light];
      });
    }
  }
  strand(2,t=>V(0,4.08+t*1.11,0),.091,fil);
  const lamp=V(0,4.15,0);
  roundGem(lamp,.32,.49,'ffefb2',light,24,14);
  for(const y of [-.31,-.16,.16]){
    ring(lamp,.322*sqrt(1-y*y/.2401),y,.012,fil,gold,48);
  }
  for(let i=0;i<12;i++){
    strand(16,t=>P(tau*i/12,.324*sin(PI*t),-.494*cos(PI*t)).add(lamp),.0075,au,gold,5);
  }
  roundGem(V(0,3.63,0),.085,.065,au,gold);
  gem(V(0,3.49,0),.062,.109,jadeite,glaze);
  finish('重簷閣 · 藻井金縷與寶地嵌花',realm.extras,low?29:71);

  // Clouds of fine gold threads and three sizes of pearls hang from the corner posts of each hall.
  const halls=realm.top.children[4].userData.placements;
  for(let face=0;face<4;face++)for(let j=0;j<6;j++){
    const a=face*PI*.5,loc=(x,y,r=12.15)=>P(a,r,y).add(P(a+PI/2,x,0));
    const left=-12.12+j*4.04, H=x=>16.4+1.14*pow(Math.abs(x)/12.12,3);
    const cord=(t,f)=>{
      const x=left+4.04*t;
      return loc(x,H(left)*(1-t)+H(left+4.04)*t-3.92*t*(1-t)-1.55*f);
    };
    for(let i=1;i<8;i++){
      const v=i/8;
      const stop=cord(v,1);
      const h=.24+.53*(.5+.5*cos(4*PI*v));
      strand(3,t=>cord(v,t),.012,fil,gold,3);
      strand(2,t=>stop.clone().add(V(0,-t*h,0)),.012,au,gold,3);
      if(!low)for(let l=1;l<5;l++)roundGem(cord(v,l/5),.035,.045,pearlWhite,pearl,6,4);
      gem(stop.clone().add(V(0,-h,0)),.083,.162,gems[(j+i)%7],glaze,7);
    }
    for(let i=1;i<4;i++)strand(10,t=>cord(t,i/4),.013,au,gold,4);
  }
  // Follow hipRoof's actual square section, corner lift and flare. All distances here include HS and LIFT.
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    for(const [e,top,y,height,lift,flare,n] of [[3.45,1.8,4.62,.82,.32,.11,48],[2.6,.1,5.9,1.5,.30,.1,36]]){
      const tile=(u,t,offset=0)=>{
        const c=u**6, width=3.6*(e+(top-e)*t)*(1+flare*c*(1-t)**2);
        return P(a,width,3.6*(y+height*t**1.7+lift*c*(1-t)**3)+offset).add(P(a+PI/2,u*width,0));
      };
      strand(40,t=>tile(2*t-1,0,-.095),.138,sea,glaze,8);
      strand(40,t=>tile(2*t-1,0,-.198),.052,fil,gold,6);
      strand(14,t=>tile(-1,t,.05),t=>.204-.09*t,au,gold,10);
      strand(12,t=>tile(-1,t,.16),.046,fil,gold,6);
      const count=low?n/2:n;
      for(let j=1;j<count;j++){
        const u=2*j/count-1;
        const tint=j%4===0?'176776':'52beb8';
        const stop=top<1?.928:1;
        strand(low?6:12,t=>tile(u,t*stop,.03),t=>.081*(1-t*(top<1?.9:.42)),tint,glaze,low?4:6);
        const rim=tile(u,0,-.075).add(P(a,.085,0));
        roundGem(rim,.106,.105,j%4===0?au:jadeite,j%4===0?gold:jade,6,4);
        if(!low)gem(rim.clone().add(P(a,.082,0)),.051,.059,fil,gold,5);
      }
      const corner=tile(-1,0);
      const fin=t=>corner.clone().add(P(a-PI/4,.71*t,.1+1.01*t*t));
      strand(10,fin,t=>.192-.132*t,au,gold,8);
      gem(fin(1),.13,.25,jadeite,glaze,9);
      if(e>3){
        for(let j=0;j<6;j++){
          const x=(j-3)*4.04;
          const anchor=P(a,12.12,16.4+1.14*(Math.abs(x)/12.12)**3).add(P(a+PI/2,x,0));
          strand(2,t=>anchor.clone().lerp(tile(x/12.12,0,-.07),t),.024,au);
        }
      }
    }
    // Carved capitals and double bands sit clear of the openings between the twelve columns.
    for(const x of [-7.2,-2.412,2.412]){
      const p=P(a,7.2,0).add(P(a+PI/2,x,0));
      for(const [h,d] of [[4.03-lecture404.drop,1],[15.32,-1]]){
        const size=d>0?1:.917;
        profile(p,[[.629,0,sea],[.717,.085,sea],[.721,.188,jadeite],[.61,.4,sea],[.599,.52,jadeite]]
          .map(([r,y,col])=>[r*size,h+d*y,col]),jade,24);
        for(const [r,y] of [[.711,.062],[.711,.18],[.609,.441],[.592,.54]])ring(p,size*r,h+d*y,.035,au,gold,24);
        for(let k=0;k<12;k++)gem(p.clone().add(P(k*tau/12,.661*size,h+d*.297)),.069,.143,k%2?fil:celadon,k%2?gold:pearl,6);
      }
      if(!low)for(let j=0;j<10;j++){
        strand(5,t=>P(tau*j/10,.59-.078*t,4.56-lecture404.drop+t*(10.26+lecture404.drop)).add(p),.014,fil,gold,4);
      }
    }
  }
  finish('講堂 · 金縷與垂珠',halls,(low?39:84)*lecture404.scale);
  // A gold-and-jade coping fronts each half bank next to the four open stairs.
  // The same prototype is used on both sides, with its centre 19.8 metres along the bank.
  const banks=[];
  for(const {x,z} of realm.pools)for(let side=0;side<4;side++)for(const sign of [-1,1]){
    const a=side*PI/2;
    const p=V(x,0,z).add(P(a,36,0)).add(P(a+PI/2,sign*19.8,0));
    banks.push([p.x,0,p.z,1,a]);
  }
  for(const [y,r] of [[.017,.028],[-.236,.025]])strand(1,t=>V((2*t-1)*16.13,y,-.026),r,au,gold,6);
  grid(1,1,(u,t)=>[V((2*u-1)*16.13,.015-.25*t,-.019),t?'157581':'23445e',jade]);
  for(let i=0;i<21;i++){
    const x=(i-10)*1.53;
    const motif=(angle,u,v)=>V(x+u*cos(angle)-v*sin(angle),-.115+u*sin(angle)+v*cos(angle),-.05);
    for(let k=0;k<6;k++){
      const a=k*PI/3;
      grid(2,3,(u,t)=>[motif(a,.099*t,(u*2-1)*.034*sin(PI*t)),k%2?au:fil,gold]);
    }
    gem(V(x,-.115,-.062),.034,.039,gems[i%7],pearl,5);
    if(i===10)continue;
    const center=x-Math.sign(x)*.765;
    for(let k=0;k<2;k++)strand(12,t=>V(center+(t-.5)*1.34,-.115+.064*cos(t*tau)*(k?1:-1),-.049),.008,fil,gold,3);
  }
  finish('池階 · 金縷寶華嵌邊',banks,low?24:51,false);
  // The far LOD fills the complement of the gem sand beneath each stair. No overlapping water pads.
  const lite=realm.top.children[3],all=lite.instanceMatrix.array.slice();
  const orchard=orchard404(T,realm,batches,top,material,low);
  let prevX=Infinity,prevY=Infinity,prevZ=Infinity;
  function setNear(mesh,placements,src,lo,hi,camera){
    let n=0;
    for(let i=0;i<placements.length;i++){
      const [x,y,z]=placements[i];
      const r=(x-camera.x)**2+(z-camera.z)**2+(y-camera.y)**2;
      if(r>=lo*lo&&r<hi*hi)mesh.instanceMatrix.array.set(src.subarray(i*16,i*16+16),n++*16);
    }
    mesh.count=n;mesh.instanceMatrix.needsUpdate=true;
  }
  function update(p){
    if(Math.abs(p.x-prevX)+Math.abs(p.y-prevY)+Math.abs(p.z-prevZ)<1&&lite.instanceMatrix.version===update.version)return;
    prevX=p.x;prevY=p.y;prevZ=p.z;
    for(const b of batches)if(!b.item.userData.tree404)setNear(b.item,b.places,b.matrices,0,b.range,p);
    orchard.update(p);
    setNear(lite,flowers,all,batches[0].range,low?86:146,p);
    update.version=lite.instanceMatrix.version;
  }
  return {top,batches,update,orchard};
}
