// A matching pair of lecture halls. Draw fine metalwork only at its useful
// angular size, but keep the altar, balustrades and canopies in the long view.
// All positions below are in metres in a single master hall facing local +Z.
function greatHalls404(T,low,day){
  const [hx,hz]=window.__HALLS,{scale,steps,run,rise,columns,drop}=lecture404;
  const f=atelier404(T,true,true),seg=(n,m)=>low?m:n;
  const {V,P,PI,tau,cos,sin,mix,grid,box,rod,ring,lathe,ellipsoid,sweep,cubic,
    geometry,au,crystal,jade,silk,nacre,lamp,gold,bright}=f;
  const {abs,max,min}=Math;
  const pale='fff1c7',leaf='ffb53c',ruby='db2445',azur='1463bc',sea='039d9e',lapis='1475dc',
    ice='79f3e0',peach='ff9580',beryl='20cfbd',garnet='a82b40',pearl='fcf0e5';
  const pos=(x=0,y=0,z=0,a=0,s=1)=>[x,y,z,s,a];
  const batches=[],plans=[],model=new T.Object3D();
  function batch(name,where=[pos()],range=100,glass=false,shadow=true,coarse=null){
    const g=coarse||geometry(),at=[];
    if(!coarse)plans.push({geo:g,places:where,range});
    const sides=[1,-1];
    const mesh=new T.InstancedMesh(g,glass?day.enamel:day.material,sides.length*where.length);
    mesh.name='七寶講堂 · '+name;
    mesh.frustumCulled=false;
    mesh.userData.cull404=true;
    if(glass)mesh.layers.set(1);
    for(const side of sides)for(const [x,y,z,s,a] of where){
      const X=(hx-z*scale)*side,Y=y*scale,Z=hz+side*x*scale,A=a-PI*.5*side;
      model.position.set(X,Y,Z);model.rotation.y=A;model.scale.setScalar(s*scale);model.updateMatrix();
      mesh.setMatrixAt(at.length,model.matrix);at.push([X,Y,Z,s*scale,A]);
    }
    batches.push({mesh,at,range,far:!!coarse,matrices:mesh.instanceMatrix.array.slice()});
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    if(shadow)day.cast(mesh);
    if(range<78)MIRROR.detail.push(mesh);
  }
  // Profiles for gilded relief and cabochons. Curves are supported by a
  // continuous inner wall so the ornament also reads from below.
  function relief(curve,w0,w1,d,col,k,n=seg(24,14)){
    const at=(t,u,z)=>{
      const p=curve(t),a=curve(min(1,t+.0003)).sub(curve(max(0,t-.0003)));
      return p.addScaledVector(V(-a.y,a.x).normalize(),w0+(w1-w0)*u).add(V(0,0,d*z));
    };
    for(const s of [-1,1]){
      grid(n,1,(t,u)=>[at(s>0?t:1-t,u,s*.5),col,k]);
      grid(n,1,(t,u)=>[at(s>0?t:1-t,s>0?0:1,u-.5),col,k]);
    }
  }
  function cab(c,x,y,d,col,n=seg(12,8)){
    const shape=[[.001,-.5],[1,0],[1,.19],[.78,.6],[.36,.942],[.002,1]];
    grid(n,shape.length-1,(t,u,i,j)=>{
      const [r,z]=shape[j],a=tau*(t+(j===3?.5/n:0));
      return [c.clone().add(V(x*r*sin(a),y*r*cos(a),z*d)),col,crystal];
    },true);
    sweep(t=>c.clone().add(V(1.04*x*sin(t*tau),1.04*y*cos(t*tau),0)),min(x,y)*.162,bright,au,n*2,seg(6,4));
  }
  // Raised flower on a vertical panel. The curled petals catch different
  // parts of the sky as the visitor turns past the flower.
  function blossom(c,r,n,tint,heart){
    for(let j=0;j<n;j++){
      grid(seg(7,4),seg(9,6),(u,t)=>{
        const e=sin(PI*t),a=tau*(j+(u-.5)*.985*(.02+e**.67))/n,l=r*(.147+.813*t);
        const z=r*(.011+.27*e*(1-.72*sin(u*PI))+.086*t*t);
        return [c.clone().add(V(l*sin(a),l*cos(a),z)),mix(leaf,tint,.887*sin(PI*u)**.28),nacre];
      });
    }
    cab(c.clone().add(V(0,0,r*.131)),r*.22,r*.22,r*.2,heart);
  }
  const dia=(a,r,z)=>V(r*sin(a),r*cos(a),z);
  function cord(p,a,b,r,col=leaf,k=au,n=seg(72,44)){
    sweep(t=>p.clone().add(dia(t*tau,a,b)),r,col,k,n,seg(7,5));
  }
  // Paired stair rails follow the true slope between successive nosings.
  // The landings use the same handrail profile and lotus finials. The last
  // run turns away from the approach, leaving the entire aisle walkable.
  const s0=2.65*3.6,step=3.6*run,height=3.6*rise,Y0=3.6-drop;
  const lip=2.55*3.6,edge=3.864,posts=[],scrolls=[],bud=[],rails=[];
  for(let j=0;j<steps;j++){
    const y=Y0-j*height,z=s0+(j+.5)*step;
    // Small polished returns beneath each riser give a readable shadow line.
    box(V(0,y-.011,z+.5*step),7.924,.031,.061,'ffe3a1',au,0,.004);
    for(const side of [-1,1]){
      box(V(1.357*side,y+.003,z),.043,.009,step,leaf,au);
      box(V(1.487*side,y+.003,z),.18,.009,step,ice,crystal);
      box(V(1.593*side,y+.003,z),.032,.009,step,leaf,au);
      box(V(1.487*side,y-.077,z+.5*step+.002),.18,.146,.011,ice,crystal);
    }
  }
  for(const side of [-1,1]){
    const x=side*edge;
    const endZ=s0+steps*step;
    bud.push(pos(x,Y0,s0),pos(x,0,endZ));
    rails.push([V(x,Y0,s0),V(x,0,endZ)]);
    rails.push([V(x,Y0,lip),V(x,Y0,s0)]);
    const start=V(x,Y0,lip),end=V(side*lip,Y0,lip);
    for(let i=0;i<=4;i++){
      const p=start.clone().lerp(end,i/4);
      if(i<4)posts.push(pos(p.x,p.y,p.z));
      if(i)rails.push([start.clone().lerp(end,(i-1)/4),p]);
    }
  }
  for(let k=1;k<4;k++){
    const a=k*.5*PI,c=P(a,lip,Y0),place=u=>c.clone().add(P(a+PI/2,lip*u,0));
    for(let j=0;j<=12;j++){
      const p=place(j/6-1);
      if(j<12||k===3)posts.push(pos(p.x,p.y,p.z));
      if(j)rails.push([place((j-1)/6-1),p]);
    }
  }
  for(const [a,b] of rails){
    const L=a.distanceTo(b),axis=b.clone().sub(a);
    const at=(t,y)=>a.clone().addScaledVector(axis,t).add(V(0,y));
    for(const [y,w,c,k] of [[.127,.062,sea,jade],[.229,.016,bright,au],[.724,.024,leaf,au],[.823,.057,gold,au]]){
      rod(at(0,y),at(1,y),w,c,k,seg(10,6));
    }
    if(L<.49)continue;
    const N=L>1.42?4:3;
    for(let j=1;j<N;j++){
      rod(at(j/N,.136),at(j/N,.795),.028,bright,au,6);
      f.bead(at(j/N,.468),.059,.098,beryl,crystal);
    }
    // The scrolls are laid out along the rake; each end meets a mullion.
    for(let j=0;j<N;j++)for(const sign of [-1,1]){
      const arch=t=>at((j+t)/N,.472+.191*sign*sin(t*PI));
      sweep(arch,.017,leaf,au,seg(8,5),4);
    }
  }
  batch('玉階 · 金繩與琉璃勾欄',undefined,108);
  lathe(V(),[[.098,-.042],[.099,.013],[.119,.048],[.114,.118],[.072,.189],[.067,.684],
    [.085,.738],[.085,.837],[.102,.878],[.111,.912],[.095,.941],[.001,.944]],jade,seg(12,8),sea);
  for(const [y,r] of [[.111,.115],[.209,.078],[.728,.091],[.881,.11],[.966,.082]]){
    lathe(V(),[[r-.011,y-.026],[r+.013,y-.016],[r+.013,y+.012],[r-.011,y+.022]],au,seg(12,8),bright);
  }
  lathe(V(),[[.009,.936],[.064,.967],[.083,1.004],[.067,1.062],[.008,1.129]],crystal,seg(12,8),ice);
  batch('勾欄 · 水精柱頭',posts,94,true,false);
  // A more substantial newel at the head and foot of the long flight.
  lathe(V(),[[.197,-.039],[.226,.03],[.21,.093],[.192,.114],[.168,.174],
    [.127,.269],[.119,.689],[.176,.768],[.176,.81],[.21,.877],[.192,.938],[.123,.992],
    [.108,1.017],[.087,1.126],[.114,1.159],[.19,1.188],[.162,1.235],[.001,1.246]],jade,seg(32,16),sea,.04,8);
  for(const [y,r] of [[.058,.228],[.181,.178],[.244,.137],[.719,.162],[.803,.18],[.909,.212],[1.037,.109],[1.181,.181]])
    ring(V(0,y),r,.022,leaf,au,seg(24,14),5);
  lathe(V(),[[.011,1.21],[.168,1.247],[.206,1.352],[.222,1.537],[.171,1.661],
    [.073,1.73],[.004,1.741]],lamp,seg(20,12),'ffb758');
  for(let k=0;k<8;k++){
    const a=tau*k/8;
    const path=t=>P(a,.105+.131*sin(PI*t)**.706,1.208+t*.529);
    sweep(path,.014,leaf,au,seg(13,8),5);
  }
  lathe(V(),[[.019,1.668],[.284,1.639],[.301,1.673],[.162,1.743],[.077,1.803],[.051,1.869],[.007,1.936]],
    au,seg(24,16),bright,.12,8);
  ellipsoid(V(0,1.902),.049,.082,ruby,crystal,12,7);
  batch('玉階 · 四隅寶燈',bud,109,true);
  // Chased panels below the moulded lip of each platform tier. A long
  // lenticular ribbon binds the repeated cells. Omit hidden stair panels.
  for(let k=0;k<4;k++){
    const a=k*PI/2;
    {
      const w=2.65*3.6,y=Y0*.5,n=14;
      const d=2*w/n,h=.452;
      for(let j=0;j<n;j++){
        const along=-w+d*(j+.5);
        if(!k&&abs(along)<3.96+d*.5)continue;
        const p=P(a,w+.011,y).add(P(a+PI/2,along,0));
        box(p,d-.195,h,.062,lapis,jade,a,.021);
        scrolls.push(pos(p.x,y,p.z,a,.831));
      }
    }
  }
  batch('臺基 · 青金束腰',[pos()],127);
  for(const sign of [-1,1]){
    const curve=t=>V((t-.5)*1.225,.215*sign*sin(PI*t),.067);
    sweep(curve,.018,bright,au,seg(17,9),4);
  }
  for(const side of [-1,1]){
    const curl=t=>{
      const a=tau*t+.82,r=.136-.098*t;
      return V(side*(.313+r*cos(a)),r*sin(a),.074);
    };
    sweep(curl,.014,bright,au,seg(12,7),4);
  }
  ellipsoid(V(0,0,.088),.123,.132,gold,au,seg(10,6),seg(7,4));
  ellipsoid(V(0,0,.171),.077,.073,ice,crystal,seg(10,6),seg(5,3));
  batch('臺基 · 流雲紋飾',scrolls,63,false,false);
  // The jade platform and red-coral columns keep their original profiles.
  // Use the same transmitted eye rays, contact shadows and polished minerals
  // as the carved jewels in the gardens.
  function glaze(o,col,k){
    const g=o.geometry,n=g.attributes.position.count,rgb=new Float32Array(3*n);
    const dye=f.rgb(col),point=g.attributes.position;
    for(let i=0;i<n;i++){
      if(k===f.cinnabar){
        const a=Math.atan2(point.getX(i),point.getZ(i)),y=point.getY(i);
        const value=.157+.083*cos(a*8+y*.919)+.054*sin(13*a-1.15*y);
        rgb.set(mix(dye,'ff9c53',value),3*i);
      }else rgb.set(dye,3*i);
    }
    g.setAttribute('jewel',new T.Float32BufferAttribute(rgb,3));
    g.setAttribute('finish',new T.Float32BufferAttribute(new Float32Array(n).fill(k),1));
    g.setAttribute('flex',new T.Float32BufferAttribute(new Float32Array(n),1));
    o.instanceColor=null;o.material=day.enamel;o.layers.set(1);
  }
  glaze(lecture404.core.base,'b4eee7',crystal);
  glaze(lecture404.core.columns,'cc4339',f.cinnabar);
  glaze(lecture404.core.bands,'ffbc41',au);
  // A scalloped arch springs from each pair of coral columns. Make both
  // faces and the return under the soffit, cut between the two posts.
  const arches=[],panels=[],shaft=[];
  for(const [x,z] of columns)shaft.push(pos(3.6*x,0,3.6*z));
  for(let k=0;k<4;k++){
    const a=k*PI/2;
    for(const bay of [-1,0,1]){
      const p=P(a,7.2,0).add(P(a+PI/2,4.806*bay,0));
      arches.push(pos(p.x,0,p.z,a));
      if(k!==0){
        panels.push(pos(p.x,-drop,p.z,a),pos(p.x,-drop,p.z,a+PI));
      }
    }
  }
  const bow=(t,z=0)=>{
    const a=(t-.5)*PI,r=abs(sin(a));
    return V(1.921*sin(a),11.383+1.644*cos(a)**.81+.443*max(0,1-r)**5+.132*sin(PI*r*2)**2,z);
  };
  for(const s of [-1,1]){
    grid(seg(64,36),seg(10,4),(u,t)=>{
      const k=s>0?u:1-u,p=bow(k,s*(.108+.048*sin(PI*t)));
      p.y+=(13.966-p.y)*t;
      const tint=mix('094984',sea,.344+.48*sin(PI*t)+.17*cos(PI*k*20));
      return [p,tint,jade];
    });
    for(const [w,h] of [[.057,.061],[.016,.186]]){
      sweep(t=>bow(t,s*.159).add(V(0,h)),w,leaf,au,seg(60,32),seg(7,5));
    }
    rod(V(-1.91,13.868,.151*s),V(1.91,13.868,.151*s),.039,bright,au);
    for(const side of [-1,1]){
      const p=(x,y,d=.18)=>V(side*x,y,s*d);
      const vine=cubic(p(.167,13.644),p(.838,12.815),p(1.054,13.748),p(1.421,13.315));
      const swirl=t=>{
        const a=1.292-6.44*t,r=.32-.246*t;
        return p(1.33+r*cos(a),13.007+r*sin(a),.186+.012*sin(a));
      };
      sweep(vine,t=>.012+.016*sin(PI*t),bright,au,seg(28,16),5);
      sweep(swirl,t=>.043-.027*t,bright,au,seg(36,20),5);
      const leafTip=cubic(p(1.257,12.95),p(1.164,12.45),p(1.824,12.86),p(1.778,13.651));
      sweep(leafTip,t=>.007+.017*sin(PI*t),gold,au,seg(16,9),5);
      ellipsoid(p(1.323,13.022,.225),.082,.108,ruby,crystal,seg(12,8),seg(8,5));
      if(!low)for(let j=0;j<6;j++){
        const mid=vine(.19+.119*j);
        const curve=t=>mid.clone().add(p(.221*t,.064*sin(PI*t)+(j%2?1:-1)*.12*t,.013*t));
        sweep(curve,t=>.0031+.027*sin(PI*t),leaf,au,10,4);
      }
    }
    const origin=V(0,13.692,s*.186);
    ellipsoid(origin,.172,.251,leaf,au,seg(15,9),seg(10,6));
    ellipsoid(origin.clone().add(V(0,0,.137*s)),.121,.178,beryl,crystal,seg(13,8),seg(8,6));
  }
  relief(t=>bow(t),0,.136,.248,gold,au,seg(60,30));
  batch('雲肩拱眉 · 卷葉',arches,142);
  // Three bands around each capital, two at the foot. Narrow gilt-to-jade
  // transitions and arched keels leave the red central shaft unobstructed.
  for(const [y,w,h] of [[4.658-drop,.62,.524],[12.657,.556,.618]]){
    const rows=[[-.092,1.024],[0,1.021],[.043,.985],[.091,1.027],[.116,.974],[.814,.973],
      [.84,1.019],[.871,1.011],[.914,.979],[.961,1.044],[1.014,1.032]];
    lathe(V(0,y),rows.map(([t,k])=>[w*k,h*t]),jade,seg(40,24),sea);
    for(const [q,j] of [[0,.032],[.123,.016],[.831,.014],[.996,.036]]){
      ring(V(0,y+h*q),w*1.028,j,leaf,au,seg(48,24),5);
    }
    for(const s of [-1,1]){
      const rosette=t=>{
        const u=t*tau;
        return P(u,w*.997,y+h*(.466+.307*cos(12*u)*s));
      };
      sweep(rosette,.018,bright,au,seg(108,52),5);
    }
    for(let j=0;j<12;j++){
      const at=P(j*tau/12,w,y+.46*h);
      ellipsoid(at,.057,.087,j%2?ice:pearl,nacre,seg(8,5),seg(6,4));
    }
  }
  batch('珊瑚柱 · 寶鈿金箍',shaft,86,true,false);
  // Drawn wires follow each convex petal on the sixteen-lobed column foot.
  for(const [r,y,w] of [[1.151,.101,.014],[1.103,.224,.023],[.736,.881,.018]]){
    ring(V(0,Y0+y),r,w,bright,au,seg(64,36),5);
  }
  for(let j=0;j<16;j++){
    const a=tau*(j+.5)/16;
    const inlay=(t,u)=>{
      const r=1.124-.371*t+.135*sin(t*PI);
      const b=.007+.134*sin(t*PI)**.764;
      return P(a+b*(2*u-1),r+.021*sin(PI*u),Y0+.35+.512*t);
    };
    grid(seg(6,4),seg(9,5),(u,t)=>[inlay(t,u),mix(leaf,pale,.561*sin(PI*u)+.181*t),au]);
  }
  batch('柱礎 · 覆蓮金線',shaft,49,false,false);
  // Lower window panels. A removable jewel boss is reflected on the exterior.
  const panel=V(0,5.399,.113);
  cord(panel,1.013,.004,.041,leaf);
  cord(panel,.962,.018,.023,pale);
  blossom(panel,.951,12,ice,ruby);
  for(let k=0;k<4;k++){
    const a=tau*k/4+PI/4;
    const inlay=t=>{
      const l=1.581-.478*cos(t*tau),r=.136*sin(t*tau);
      return panel.clone().add(dia(a,l,0)).add(dia(a+PI*.5,r,0));
    };
    sweep(inlay,.02,bright,au,seg(32,14),5);
    ellipsoid(inlay(.33),.078,.078,pearl,nacre,8,5);
  }
  for(const s of [-1,1])for(const v of [-1,1]){
    const p=V(1.207*s,5.4+1.174*v,.129);
    const swirl=t=>{
      const r=.206*(1-.78*t),a=tau*t-1.72;
      return p.clone().add(V(r*s*cos(a),r*v*sin(a)));
    };
    sweep(swirl,t=>.023-.013*t,bright,au,seg(26,14),5);
  }
  batch('隔扇 · 螺鈿團花',panels,86,true,false);
  // Silk falls from the entrance beam, swept aside to leave the centre
  // unobstructed. Velvet borders and cords follow the folded fabric.
  for(const side of [-1,1]){
    const drape=(u,t)=>{
      const q=2*u-1,neck=(t-.411)**2;
      const fold=.094*cos(PI*u*11+.811*sin(t*PI*1.841)+q)+.027*sin(PI*u*22-t*3.7);
      const x=side*(.598+1.967*(1-(1-min(1,t*2.456))**2)-.34*max(0,t-.411)
        +q*(.141+.935*neck+.262*(1.-min(1,t/.235))+.112*t));
      const y=13.782-7.535*t-.057*q+.322*abs(q)*t**3+.169*fold;
      const z=8.043+.25*sin(tau*t-.334)+fold*(.453+3.669*neck);
      return V(x,y,z);
    };
    grid(seg(38,19),seg(66,28),(u,t)=>{
      const w=sin(u*PI)**.57;
      const hue=mix('bf4333','ffbe63',.47+.134*sin(PI*2*t)+.255*cos(11*u*PI));
      const col=mix(garnet,hue,w);
      return [drape(u,t),mix(col,leaf,abs(u-.5)>.453?.71:0),silk,.017+.139*t*t];
    });
    for(const b of [.006,.071,.935,.996]){
      sweep(t=>drape(b,t),.016,bright,au,seg(72,36),5,0,0,t=>.017+.139*t*t);
    }
    for(const end of [.967,.997]){
      sweep(t=>drape(t,end),.018,leaf,au,seg(48,28),5,0,0,.155);
    }
    for(const u of [.024,.264,.5,.736,.976]){
      const p=drape(u,1);
      const len=.237+.181*(.5-abs(u-.5));
      rod(p,p.clone().add(V(0,-len)),.009,bright,au);
      ellipsoid(p.clone().add(V(0,-len)),.036,.068,pearl,nacre,9,6);
    }
    const knot=drape(.5,.41);
    knot.z=8.238;
    for(const y of [-.051,0,.051])ring(knot.clone().add(V(0,y)),.267,.029,leaf,au,seg(24,14),6);
    blossom(knot.clone().add(V(0,0,.268)),.219,8,pale,beryl);
    for(const i of [1,2]){
      const line=t=>knot.clone().add(V(.209*side*t*i,-1.366*t+.272*(i-1)*t,.293+.094*sin(PI*t)));
      sweep(line,.014,leaf,au,8,5);
      ellipsoid(line(1),.067,.134,beryl,crystal,10,7);
    }
  }
  batch('中門 · 金縷綾羅',undefined,97,false,false);
  // Inverted coffer under the roof. A canopy hangs over the lotus without
  // touching the aureole. Its gilded ribs follow the curve on both faces.
  const lid=[pos(0,0,-2.16)],suspension=drop*.594;
  for(const [r,y,h,k,col] of [[5.068,15.81,.077,au,bright],[4.96,15.758,.069,jade,sea],
      [4.81,15.806,.03,au,pale],[4.084,15.844,.026,au,bright],[3.732,15.911,.059,au,leaf]]){
    ring(V(0,y),r*.91,h,col,k,seg(112,63),seg(8,5));
  }
  const bowl=[[.001,16.816,ice],[1.16,16.78,sea],[2.336,16.627,azur],
    [3.696,15.976,lapis],[4.214,15.909,azur],[5.063,15.864,sea],[5.069,15.972,leaf]];
  lathe(V(),bowl.map(([r,y,c])=>[r*.91,y,c]),jade,seg(104,52));
  for(let j=0;j<24;j++){
    const a=tau*j/24;
    const petal=(u,t)=>{
      const b=.004+sin(t*PI)**.667;
      const th=a+(u-.5)*tau*b/24;
      const r=(.657+3.026*t)*.91;
      return P(th,r,16.631-.733*t**1.766-.249*b*sin(PI*u));
    };
    grid(seg(11,7),seg(13,7),(u,t)=>[petal(u,t),mix(leaf,j%2?pale:ice,sin(u*PI)**.443),silk]);
    const p=P(a,4.15,15.825);
    ellipsoid(p,.091,.152,pearl,nacre,10,6);
    if(j%3===0){
      const eye=P(a,2.438,15.788),anchor=P(a,2.64,12.48-suspension);
      rod(eye,anchor,.017,leaf,au);
      for(let k=0;k<7;k++)f.bead(eye.clone().lerp(anchor,k/7),.044,.062,pearl,nacre);
    }
  }
  batch('雕頂 · 覆蓮藻井',lid,80);
  const vault=t=>12.244+1.69*(1-t)**1.69;
  for(let k=0;k<16;k++){
    const a=tau*k/16,at=(t,u)=>{
      const fold=sin(u*PI),theta=a+tau*u/16;
      const r=.132+t*3.08+.266*fold*t**3;
      return P(theta,r,vault(t)+.103*fold*sin(t*PI)-.191*fold*t**3);
    };
    grid(seg(13,7),seg(19,10),(u,t)=>{
      const glow=.31+.456*sin(PI*u)+.224*sin(PI*t);
      return [at(t,u),mix(k%2?'078f9a':'d21f62',k%2?ice:'ffb3c6',glow*glow*1.25),silk];
    });
    sweep(t=>at(t,0),t=>.023+.023*t,leaf,au,seg(20,12),6);
    for(const v of [.871,.931,.991])
      sweep(t=>at(v,t),.019,bright,au,seg(15,9),5);
    const tassel=at(1,.5);
    const drop=t=>tassel.clone().add(V(0,-.728*t));
    sweep(drop,.009,leaf,au,3,5);
    for(let j=1;j<9;j++)ellipsoid(drop(j*.107),.033,.037,j%4?pearl:leaf,j%4?nacre:au,seg(8,5),seg(5,3));
    ellipsoid(drop(1),.073,.108,k%2?beryl:ruby,crystal,seg(12,8),seg(8,5));
    const garland=t=>at(1,t).add(V(0,-.419*sin(t*PI)));
    sweep(garland,.019,bright,au,seg(19,9),5);
    for(let j=1;j<9;j++)f.bead(garland(j/9),.037,.048,pearl,nacre);
  }
  lathe(V(),[[.001,13.344],[.234,13.387],[.36,13.482],[.284,13.72],[.131,13.981],
    [.19,14.118],[.106,14.241],[.012,14.511]],au,seg(32,16),leaf,.062,8);
  rod(V(0,14.39),V(0,16.86+suspension),.035,leaf,au);
  ellipsoid(V(0,13.281),.186,.297,'ffbf62',lamp,seg(24,14),seg(13,8));
  batch('法座 · 懸空寶蓋',[pos(0,-suspension,-2.16)],119,true);
  // An inlaid aisle, one medallion near the door and one around the throne.
  for(const [x,z,r] of [[0,-2.16,3.911],[0,4.568,1.957]]){
    for(const [s,w,col] of [[1,.028,leaf],[.96,.064,sea],[.92,.016,bright],[.733,.02,bright]])
      grid(seg(112,64),4,(t,b)=>[P(tau*t,r*s+w*(2*b-1),3.615+.009*sin(b*PI)).add(V(x,0,z)),
        col,col===sea?jade:au],true);
    for(let k=0;k<24;k++){
      const a=k*tau/24;
      grid(seg(8,4),seg(10,6),(u,t)=>{
        const q=tau*(u-.5)*(.011+sin(PI*t)**.6)/24;
        const p=P(a+q,r*((z<0?.574:.12)+(z<0?.316:.761)*t),3.612+.014*sin(PI*t)*sin(PI*u));
        return [p.add(V(x,0,z)),mix(leaf,k%2?ice:'f0d596',sin(PI*u)**.244),nacre];
      });
    }
  }
  batch('寶地嵌花 · 金繩二輪',[pos(0,-drop)],75,false,false);
  // Foliate base to the roof finial, ridges and jewelled pendants along
  // the upper eave complement the existing paired hooks of the lower one.
  for(const [r,y,w,k,col] of [[1.115,27.123,.071,au,leaf],[.799,27.417,.049,au,bright],
    [1.09,28.473,.058,au,leaf],[1.037,28.661,.041,au,pale],[.382,29.52,.036,au,bright]]){
    ring(V(0,y),r,w,col,k,seg(44,27),6);
  }
  for(let k=0;k<16;k++){
    const a=k*tau/16;
    grid(seg(10,6),seg(12,7),(u,t)=>{
      const b=.002+sin(t*PI)**.736;
      const d=a+tau*(u-.5)*b/16;
      const col=mix(k%2?azur:sea,ice,t);
      return [P(d,.863+t*.944+.193*b+.113*cos(tau*u)*b,26.313+t*.901-.177*b),mix(leaf,col,.91*sin(PI*u)**.337),jade];
    });
    const glob=t=>P(a,.996+.151*sin(t*PI),28.039+.652*t);
    sweep(glob,.021,bright,au,seg(16,8),5);
    ellipsoid(glob(.5),.088,.143,k%2?pearl:ruby,k%2?nacre:crystal,10,6);
  }
  ellipsoid(V(0,30.898),.157,.232,ruby,crystal,seg(24,14),seg(16,10));
  batch('重簷 · 寶頂金蓮',undefined,178);
  const corners=[];
  for(let k=0;k<4;k++){
    const a=k*PI/2;
    corners.push(pos(0,0,0,a));
  }
  for(let j=0;j<10;j++){
    const at=t=>{
      const x=(j+t)/5-1,r=9.282*(1+.1*x**6);
      const h=20.871+1.08*x**6-.37*sin(PI*t);
      return V(x*r,h,r);
    };
    sweep(at,.013,leaf,au,seg(13,8),4);
    for(let i=1;i<12;i++)f.bead(at(i/12),.045,.057,pearl,nacre);
    const p=at(.5);
    ellipsoid(p,.088,.125,bright,au,seg(11,7),seg(7,4));
    ellipsoid(p.clone().add(V(0,-.213)),.082,.143,beryl,crystal,seg(10,6),seg(6,4));
    const anchor=at(0);
    rod(anchor,anchor.clone().add(V(0,.369)),.021,leaf,au);
  }
  batch('重簷 · 垂珠瓔珞',corners,106,true,false);
  // Preserve the curved silhouette of both shrines across the main avenue.
  // All distant ornaments are drawn together, on a single coarser master.
  const remote=distant404(T,{batches:plans,site:pos});
  batch('重簷遠景',undefined,325,false,false,remote.geo);
  function update(eye){
    const zoom=max(1,min(3,.6249/Math.tan(camera.fov*PI/360)));
    const d=x=>Math.hypot(eye.x-x,eye.z-hz,max(0,eye.y-30));
    const a=d(hx),b=d(-hx),ratio=zoom*budget404.distance*(low?.822:1);
    const cut=max(37,81*ratio);
    for(const set of batches){
      const {mesh,range,matrices,at,far}=set,count=at.length/2;
      const reach=far?max(204,range*ratio):min(cut,max(36,range*ratio));
      const near=d=>d<reach&&(!far||d>=cut);
      const id=(near(a)?1:0)|(near(b)?2:0);
      if(set.id===id)continue;
      set.id=id;mesh.visible=!!id;mesh.count=id===3?2*count:id?count:0;
      if(!id)continue;
      const first=id===2?count*16:0;
      mesh.instanceMatrix.array.set(matrices.subarray(first,first+mesh.count*16));
      mesh.instanceMatrix.needsUpdate=true;
    }
  }
  return {batches,update};
}
const lectureCraft404=greatHalls404(THREE,LOW,daylight403);
