// r402 · 國土莊嚴. All geometry is built once. Each plant, strand or pavilion has a shared prototype.
function makeRealm(T, low, pools, halls, trees, terraces, towers, onRoad, toBuddha, shared, reduced) {
  const top = new T.Group(); top.name = '國土莊嚴 r402';
  const TAU = 2*Math.PI, {sin,cos} = Math, v=(...a)=>new T.Vector3(...a);
  const polar=(r,y,a)=>v(r*sin(a),y,r*cos(a));
  let seed=402;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const colors=new Map(), color=c=>{
    if (typeof c!=='string') return c;
    if (!colors.has(c)) colors.set(c,new T.Color('#'+c).toArray());
    return colors.get(c);
  };
  const mix=(a,b,t)=>color(a).map((val,i)=>val+(color(b)[i]-val)*t);
  const gold='f2ad42', light='fff0ae', pearl='fffcf3', jade='4acbc2', rose='e75c80';
  const seven=[gold,'e3f1ff','538aed','a1eaff','fff1de','ff7079','c497ed'];
  const banks=[], groves=[], bells=[], ornaments=[], leaves=[], extras=[];
  const breeze={value:0};
  const mat = new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{...shared,uBreeze402:breeze},
    vertexShader:`
      attribute vec3 jewel; attribute float flex;
      uniform float uBreeze402,uWind;
      varying vec3 vJ,vN402,vEye,vGem; varying float vFar;
      void main(){
        vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
        float wave=sin(dot(w.xz,vec2(.78,.42))+uBreeze402*1.42);
        float bend=flex*(.018+.085*uWind)*wave;
        if(uBreeze402<=0.)bend=0.;
        w.xz+=vec2(bend,bend*.46);
        vGem=position;
        vJ=jewel; vN402=mat3(modelMatrix)*mat3(instanceMatrix)*normal; vEye=cameraPosition-w.xyz;
        vec4 mv=viewMatrix*w; vFar=-mv.z; gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec3 vJ,vN402,vEye,vGem; varying float vFar;
      uniform float uFogNear,uFogFar; uniform vec3 uFogColor;
      void main(){
        vec3 N=normalize(vN402), V=normalize(vEye);
        if(dot(N,V)<0.) N=-N;
        float rim=pow(max(0.,1.-dot(N,V)),2.4);
        vec3 H=normalize(V+normalize(vec3(-.46,.87,.29)));
        float gilt=smoothstep(.16,.54,vJ.r-vJ.b)*smoothstep(.13,.36,vJ.g);
        vec3 reflected=reflect(-V,N);
        vec3 env=mix(vec3(.97,.68,.39),vec3(.24,.61,1.),smoothstep(-.3,.48,reflected.y));
        float horizon=pow(1.-abs(clamp(reflected.y,-1.,1.)),8.);
        float s=pow(max(dot(N,H),0.),mix(64.,137.,gilt));
        vec3 spectrum=.5+.5*cos(16.*rim+vec3(0.,2.09,4.19)+vGem.y);
        float vein=sin(dot(vGem,vec3(4.,17.,9.))+2.*sin(dot(vGem,vec3(7.,2.,6.))));
        float silk=1.-.036*pow(.5+.5*vein,5.)*(1.-gilt)*(1.-smoothstep(3.,15.,vFar));
        vec3 rgb=vJ*silk*(.61+.32*max(N.y,0.))+.083*sqrt(vJ)
          +mix(vJ,vec3(1.),.57)*(.23*rim+1.34*s)
          +mix(vec3(1.),vJ,gilt)*(env+.41*horizon)*(.065+.21*gilt+.17*rim)
          +.215*rim*spectrum*(1.-gilt);
        gl_FragColor=vec4(mix(rgb,uFogColor,smoothstep(uFogNear,uFogFar,vFar)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  let pos=[], idx=[], tint=[], flex=[];
  function point(p,c,b=0) {
    pos.push(p.x,p.y,p.z);tint.push(...color(c));flex.push(b);
    return flex.length-1;
  }
  function quad(a,b,c,d) {idx.push(a,b,c,a,c,d);}
  function join(a,b,closed=true) {
    for(let i=0;i<a.length-(closed?0:1);i++){
      const j=(i+1)%a.length;quad(a[i],a[j],b[j],b[i]);
    }
  }
  function lathe(center,profile,n=8,bend=0){
    let prev;
    for(const [r,y,col] of profile) {
      const row=Array.from({length:n},(_,k)=>point(polar(r,y,TAU*k/n).add(center),col,typeof bend==='function'?bend(y):bend));
      if(prev) join(prev,row);
      prev=row;
    }
  }
  function jewel(p,r,c,sy=1,b=0) {
    const n=low?4:6;
    const a=point(p.clone().add(v(0,-r*sy,0)),mix(c,gold,.15),b);
    const z=point(p.clone().add(v(0,r*sy,0)),mix(c,pearl,.52),b);
    // R419. Rounded shoulders above and below the girdle: a polished drop.
    if(!low){
      const m=8,row=(f,h)=>Array.from({length:m},(_,k)=>point(polar(r*f,h*r*sy,TAU*k/m).add(p),mix(c,pearl,h>0?.3*h:0),b));
      const u=row(.66,-.74),v0=row(.97,-.22),w=row(.93,.34),x=row(.55,.82);
      for(let k=0;k<m;k++){const q=(k+1)%m;idx.push(a,u[q],u[k],z,x[k],x[q]);}
      join(u,v0);join(v0,w);join(w,x);
      return;
    }
    const mid=Array.from({length:n},(_,k)=>point(polar(r,0,TAU*k/n).add(p),c,b));
    for(let k=0;k<n;k++) idx.push(a,mid[(k+1)%n],mid[k],z,mid[k],mid[(k+1)%n]);
  }
  // Parallel-transport a small tube along a polyline. No independent cones at the joints.
  function strand(path,r1,r2,c,n=5,w=0){
    let prev,up=v(0,0,1);
    path.forEach((p,i)=>{
      const t=i/(path.length-1),d=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize();
      if(Math.abs(d.dot(up))>.98) up=Math.abs(d.x)>.9?v(0,1,0):v(1,0,0);
      const x=d.clone().cross(up).normalize(); up=x.clone().cross(d).normalize();
      const row=Array.from({length:n},(_,j)=>{
        const a=TAU*j/n,r=r1+(r2-r1)*t;
        return point(p.clone().addScaledVector(x,cos(a)*r).addScaledVector(up,sin(a)*r),c,w*t);
      });
      if(prev) join(prev,row);
      prev=row;
    });
  }
  const line=(a,b,r,c=gold,n=5)=>strand([a,b],r,r,c,n);
  const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  // Folded lanceolate leaves and blades. The two sides meet at a raised, curved midrib.
  function blade(p,a,len,h,width,curve,twist,c1,c2,w,segments=4){
    let prev;
    for(let i=0;i<=segments;i++){
      const t=i/segments,ang=a+twist*t, s=sin(Math.PI*t);
      const center=polar(len*t,h*t+s*curve,ang).add(p);
      const c=mix(c1,c2,t), l=polar(width*(.009+s**.74),0,ang+Math.PI/2);
      const row=[point(center.clone().sub(l),c,w*t),
        point(center.clone().add(v(0,width*.32*s,0)),mix(c,light,.19),w*t),
        point(center.clone().add(l),c,w*t)];
      if(prev) join(prev,row,false);
      prev=row;
    }
  }
  function pendant(p,s){
    const k=(r,h,c)=>[s*r,s*h,c];
    lathe(p,[k(.04,-.01,gold),k(.18,-.09,light),k(.23,-.24,gold),k(.27,-.43,rose),
      k(.34,-.5,light),k(.33,-.56,gold),k(.25,-.54,light),k(.04,-.18,gold)],low?6:10,y=>-y*.84);
    strand([p,p.clone().add(v(0,-.57*s,0))],s*.024,s*.024,gold,5,s*.54);
    jewel(p.clone().add(v(0,-.63*s,0)),s*.105,rose,1.4,s*.73);
  }
  const localBatches=[];
  function batch(name,placements,radius=0,model) {
    let g=model;
    if(!model){
    if(!placements.length || !idx.length) throw Error(name);
    g=new T.BufferGeometry();
    for(const [k,a,n] of [['position',pos,3],['jewel',tint,3],['flex',flex,1]]) g.setAttribute(k,new T.Float32BufferAttribute(a,n));
    g.setIndex(idx);g.computeVertexNormals();
    }
    const inst=new T.InstancedMesh(g,mat,placements.length);
    inst.name=name;inst.userData.placements=placements;
    const tmp=new T.Object3D();
    placements.forEach(([x,y,z,s=1,a=0],i)=>{
      tmp.position.set(x,y,z);tmp.scale.setScalar(s);tmp.rotation.y=a;tmp.updateMatrix();inst.setMatrixAt(i,tmp.matrix);
    });
    inst.computeBoundingSphere();inst.boundingSphere.radius+=.5;
    if(radius){
      inst.instanceMatrix.setUsage(T.DynamicDrawUsage);
      localBatches.push({inst,radius,placements,all:inst.instanceMatrix.array.slice()});
    }
    top.add(inst);
    pos=[];idx=[];tint=[];flex=[];
  }

  // T360: flowering sandalwood by water. Keep all four stairs, the walkers' lane and the central sight lines clear.
  pools.forEach(({x,z},pi)=>{
    for(let j=0;j<4;j++) for(const sign of [-1,1]){
      const a=j*TAU/4, at=(side,out)=>v(x,0,z).add(polar(out,0,a)).add(polar(side,0,a+Math.PI/2));
      const p=at(sign*22.8,37.75);
      if(!toBuddha(p.x,p.z,3.4)) banks.push([p.x,pi ? .053 : .002,p.z,.89,a]);
      rand(); // Preserve the stream used to place the outlying pavilions.
      const m=at(sign*17.76,34.276);
      leaves.push([m.x,-.292,m.z,2.08+rand()*.02,a]);
    }
  });
  // Beyond the seventh row, carry the planted avenues and small halls to the distant pools.
  const spare=(x,z,r)=>!onRoad(x,z,r)&&!pools.some(p=>Math.max(Math.abs(p.x-x),Math.abs(p.z-z))<46+r)
    && !towers.some(t=>Math.hypot(t.x-x,t.z-z)<t.r+r+2)&&!trees.some(t=>Math.hypot(t.x-x,t.z-z)<r+6);
  for(let z=216;z<=456;z+=48)for(let x=-264;x<=264;x+=48){
    if(Math.abs(x)>240&&z>360)continue;
    if(spare(x,z,11)&&(Math.abs(x)===72||Math.abs(x)===216||z===360&&Math.abs(x)===120))
      extras.push([x,.02,z,1.12+rand()*.32,Math.PI/8]);
  }
  for(let z=216;z<=444;z+=24)for(let x=-252;x<=252;x+=24){
    if(!spare(x,z,4)||extras.some(p=>Math.hypot(p[0]-x,p[2]-z)<16))continue;
    if(low&&rand()<.43)continue;
    groves.push([x,.01,z,1.07,0]);
  }
  // Flank the rear of the pavilion with two jewel trees, clear of the four approaches.
  for(const [x,,z,s] of extras)for(const sign of [-1,1]){
    const tx=x+sign*9.4*s,tz=z-7.3*s;
    if(spare(tx,tz,3.4)&&!groves.some(t=>Math.hypot(t[0]-tx,t[2]-tz)<6.6))
      groves.push([tx,.01,tz,1.06,0]);
  }

  // The houses keep their whole field. No outer tree grows through a colonnade.
  for(let i=groves.length;i--;)if(estates404.all.some(d=>Math.hypot(d.x-groves[i][0],d.z-groves[i][2])<17*d.s+3.4))groves.splice(i,1);
  // Keep a long sightline from the gallery to the eastern avenue. Rows
  // outside the cloister are also used as secondary-ray occluders.
  const galleryRows=courtRows404();
  groves.push(...galleryRows,...estates404.avenue);
  // Rows share the same ordered form as the outer grove. Avoid changing the
  // earlier tree sockets, which also carry the three lotus seats.
  const rowTrees=trees.map(t=>[t.x,0,t.z,t.s,0,t.row]);
  const groveSites=[...groves,...rowTrees,[courtSite404.x,.82,courtSite404.z,1.38,0,0]];
  const treeSets=[banks,groveSites];
  for(let i=0;i<2;i++){
    const {g}=treeForm404(T,3,i===0);
    batch(i?'外園寶林 · 琉璃枝葉':'池岸旃檀 · 花葉垂布',treeSets[i],0,g);
  }

  // Flush twin gold inlays mark the tree wells. The open pavement stays clear.
  const wells=[...banks,...groves,...rowTrees].map(([x,y,z,s,a])=>[x,0,z,s,a]);
  for (const [r,b] of [[1.056,.008],[1.115,.012]]) {
    strand(path(96,t=>polar(r,.004,t*TAU)),b,b,'d8b470',4);
  }
  batch('金繩 · 樹下雙界',wells,low?48:84);
  // Glints at the bottom of the water, under the four open stairs.
  // All flowers, including those on the edges, now share the original model.
  for(let k=0;k<24;k++)jewel(v((k-11.5)*.503,-.42,.39*sin(k)),.021,k%2?gold:pearl);
  batch('階前 · 金剛砂',leaves,low?86:146);

  // T360: pearl mesh and hanging bells. Each garland follows the roof eave, not a screen texture.
  function festoon(a,b,sag,r,beads){
    const at=t=>a.clone().lerp(b,t).add(v(0,-4*t*(1-t)*sag,0));
    strand(path(low?5:10,at),r*.21,r*.21,gold,4);
    for(let k=1;k<beads;k++)jewel(at(k/beads),r*(k%3?1:1.48),k%3?pearl:seven[k%7]);
    return at(.5);
  }
  for(let i=0;i<4;i++){
    const a=TAU*i/4, at=(u,y)=>polar(12.12,y,a).add(polar(u,0,a+TAU/4));
    for(let j=0;j<6;j++){
      const u=-12.12+j*4.04, edge=t=>16.4+1.14*(Math.abs(t)/12.12)**3;
      const A=at(u,edge(u)),B=at(u+4.04,edge(u+4.04)),M=festoon(A,B,.98,.108,low?6:12);
      const L=at(u,edge(u)-1.55),R=at(u+4.04,edge(u+4.04)-1.55);
      festoon(A,R,.28,.077,6);festoon(L,B,.28,.077,6);
      const K=festoon(L,R,.98,.081,8);
      line(M,K,.024,light);
      jewel(M,.235,seven[(j+i)%7],1.26);
      jewel(K,.155,jade);pendant(K,.79);
      line(A,L,.055);jewel(L,.18,rose);
    }
  }
  for(const s of [-1,1]){
    ornaments.push([s*halls[0],0,halls[1],lecture404.scale,0]);
    bells.push([s*halls[0],14*lecture404.scale,halls[1]]);
  }
  batch('七寶講堂 · 真珠交絡',ornaments);

  // Open octagonal pavilion: rising corner rafters, two jade roofs, gold ridges, pearl drops, coral columns.
  const oct=TAU/8;
  // The two low ornamental basins display the remaining shell/agate pair from T360.
  // They stand outside the steps, leaving a central passage to the pavilion.
  const basins=[];
  for(const sign of [-1,1]){
    const p=polar(8.6,.01,sign*oct-oct/2),shell='fff0da',agate='ca6557';
    const stone=sign<0?shell:agate,sand=sign<0?agate:shell;
    lathe(p,[[1.56,0,gold],[1.56,.12,light],[1.36,.18,stone],[1.49,.38,stone],
      [1.79,.64,stone],[1.8,.69,gold],[1.79,.74,light],[1.6,.76,stone],
      [1.59,.69,stone],[1.45,.36,stone],[1.33,.24,sand],[.003,.24,sand]],32);
    for(let i=0;i<16;i++){
      const a=i*TAU/16;
      const petal=polar(1.33,.14,a).add(p);
      blade(petal,a,.47,.51,.28,.065,0,gold,stone,0,4);
      jewel(polar(1.78,.57,a).add(p),.065,i%2?gold:pearl,1.4);
    }
    for(let i=0;i<(low?18:48);i++){
      const q=polar(1.28*Math.sqrt(rand()),.258,TAU*rand()).add(p);
      jewel(q,.022+.055*rand(),mix(sand,light,.55*rand()),.5);
    }
    // All four original cup-shaped lotuses are instanced by lilies404.
    for(const [x,y,z,s] of extras)basins.push([x+sign*8.6*s*Math.SQRT1_2,y+.65*s,z+8.6*s*Math.SQRT1_2,1.59*s,sign]);
  }
  lathe(v(),[[5.7,-.02,'ecc176'],[5.7,.16,light],[5.4,.18,pearl],[5.32,.36,pearl],[5.16,.38,gold],
    [5.16,.49,light],[.008,.5,'fcf3cb']],8);
  for(let k=0;k<8;k++){
    const a=k*oct,p=polar(4,.5,a);
    lathe(p,[[.37,0,gold],[.34,.2,light],[.25,.28,gold],[.21,.48,'cb6057'],[.18,3.9,'ec8270'],
      [.24,4.04,gold],[.39,4.2,light],[.41,4.4,'b95a64']],low?6:10);
    const A=polar(4,4.55,a),B=polar(4,4.55,a+oct);
    line(A,B,.15,rose,6);
    for(const side of [-1,1]){
      const brace=t=>polar(4,3.89+.63*(2*t-t*t),a+side*t*.235);
      strand(path(5,brace),.096,.073,gold,6);
      line(brace(.41),polar(4,4.51,a+side*.097),.036,light);
    }
    strand(path(6,t=>polar(4+2.28*t,4.48+1.1*t*t,a)),.13,.069,gold,6);
    for(let j=0;j<4;j++){
      const q=polar(4.25,.501,a).lerp(polar(4.25,.501,a+oct),j/4);
      blade(q,a+oct*j/4,.72,.001,.21,.003,.15,gold,'f9c578',0,4);
    }
    const mid=festoon(A,B,.61,.077,8);pendant(mid,.54);
    // The instance rotates by half a sector. Keep all four cardinal bays open.
    if(k%2===0){
      for(const y of [.62,1.02,1.34])line(polar(4,y,a),polar(4,y,a+oct),.061,gold);
      for(let j=1;j<7;j++){
        const p=polar(4,.62,a).lerp(polar(4,.62,a+oct),j/7);
        line(p,p.clone().add(v(0,.72,0)),.045,'f6ead8');
      }
    }
    for(const [base,rOuter,rTop,h] of [[4.67,6.28,2.5,1.6],[6.72,4.1,.27,1.9]]){
      const roof=(u,t)=> {
        const r=rOuter+(rTop-rOuter)*t;
        return polar(r,base+h*t*t+.94*(1-t)**2*(2*u-1)**4,a).lerp(
          polar(r,base+h*t*t+.94*(1-t)**2*(2*u-1)**4,a+oct),u);
      };
      const n=low?6:12;
      let prev;
      for(let i=0;i<=n;i++){
        const u=i/n, row=path(6,t=>point(roof(u,t),mix('238eb0','96eed3',t)));
        if(prev)join(prev,row,false);
        prev=row;
        if(i<n)strand(path(6,t=>roof(u,t)),i?.038:.118,i?.02:.084,i?'71daca':light,4);
      }
      strand(path(n,u=>roof(u,0)),.105,.105,gold,6);
      const tip=roof(0,0);jewel(tip,.206,light,1.45);pendant(tip,.86);
    }
  }
  lathe(v(),[[2.52,6.22,gold],[2.52,6.39,light],[2.43,6.43,rose],[2.43,7.28,rose],[2.51,7.3,gold]],8);
  for(let i=0;i<5;i++)jewel(v(0,8.66+i*.36,0),.33-.043*i,i%2?jade:light,1.45);
  batch('外園 · 八角重簷寶閣',extras);
  for(const [x,y,z,s] of extras)bells.push([x,4*s,z]);

  // Floral pendant and luminous rings below each floating terrace.
  for(let j=0;j<16;j++){
    const a=j*TAU/16;
    const p=polar(12.62,-.12,a),q=polar(12.62,-.12,a+TAU/16);
    const m=festoon(p,q,1.32,.126,10);
    jewel(m,.29,seven[j%7],1.4);pendant(m,.76);
    const A=polar(2.3,-2.37,a);
    strand(path(8,t=>A.clone().lerp(m,t).add(v(0,-1.95*sin(t*Math.PI),0))),.044,.028,light,4);
    blade(v(0,-3.17,0),a,5.6,1.08,.94,-1.37,.08,light,seven[j%7],0,8);
  }
  jewel(v(0,-3.36,0),.83,'75d9ff',1.67);
  batch('光明臺 · 華光垂瓔',terraces.map(t=>[t.x,t.y,t.z,1,t.a]));
  for(const t of terraces)bells.push([t.x,t.y,t.z]);

  function floor(x,z){
    const step=lecture404.floor(x,z);
    if(step!==undefined)return step;
    for(const [cx,y,cz,s] of extras){
      const dx=Math.abs(x-cx),dz=Math.abs(z-cz);
      if(dx>6*s||dz>6*s)continue;
      const d=Math.max(dx,dz,(dx+dz)*Math.SQRT1_2)/(s*cos(Math.PI/8));
      if(d<5.7)return y+s*(d<=5.16?.5:d<=5.32?.36+.02*(5.32-d)/.16:
        d<=5.4?.18+.18*(5.4-d)/.08:.16+.02*(5.7-d)/.3);
    }
    return 0;
  }
  // Cull distant inlays and small flowers, while retaining every placement for the editor.
  let lastX=Infinity,lastZ=Infinity;
  function update(t,p) {
    breeze.value=reduced?0:t;
    if((p.x-lastX)**2+(p.z-lastZ)**2<9)return;
    lastX=p.x;lastZ=p.z;
    for(const {inst,radius,placements,all} of localBatches){
      const buf=inst.instanceMatrix;
      let n=0;
      for(let i=0;i<placements.length;i++){
        const [x,,z]=placements[i];
        if((x-p.x)**2+(z-p.z)**2>radius*radius)continue;
        buf.array.set(all.subarray(i*16,i*16+16),n++*16);
      }
      inst.count=n;
      buf.needsUpdate=true;
    }
  }
  return {top,update,floor,banks,groves,wells,bells,extras,basins,treeSets,pools};
}
