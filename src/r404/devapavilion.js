// 妙華宮殿. A miniature two-storey, open-sided pavilion. Plan, sill and
// undercroft are common to all four LODs and to the ray tracing scene.
function devaPavilion404(f){
  const {V,P,PI,tau,cos,sin,g,hue:c,oval,profile,grid,seg,part,mix,path,section,sweep,ring,box,rod,
    ellipsoid,lathe,smooth,clamp,skin,satin,lace,paint,au,nacre,florets,chain,jewel,gem,lamp,h,nr,far}=f;
  const {abs,sqrt,pow,max,min}=Math,pearl='fff0c8',sea='067489',shade='143870',king='0cb6bb',
    jasper='ce3541',vermilion='e85233',ink='192851',indigo='153988',gold='f7b84c',edge='ffdc82';
  const threshold=.022;
  const N=seg(20,12,8,5);
  const circle=(q,r,w,hue=gold,k=au)=>ring(q,r,w,hue,k,N,seg(6,5,4));
  const level=(w,d,y,col,k,e=0)=>box(V(0,y),w,d,w,col,k,0,nr?e:0);
  // Suspended foot. Stepped and chamfered courses connect the lotus to
  // the chamfered corners of the hall rather than ending at a square slab.
  part(21);
  for(const [w,y,d,col,k] of [[.994,.011,.022,'ffd99d',nacre],[1.014,-.002,.011,gold,au],
    [.981,-.023,.038,sea,paint],[.949,-.049,.016,gold,au],[.807,-.073,.037,jasper,paint]])
    if(!far||y>-.043)level(w,d,y,col,k,.003);
  lathe(V(),[[.001,-.196],[.048,-.15],[.223,-.136],[.369,-.097],[.434,-.068]],
    paint,seg(48,28,16,8),indigo,.021,16);
  if(!far){
    // A loop of gold wire is set into the translucent sill. Twin chased
    // bands mark its two bevels. Keep the landing at its measured height.
    for(let face=0;face<4;face++){
      const a=face*PI/2;
      const edgePoint=(x,y,d)=>P(a,d,y).add(P(a+PI/2,x));
      const rail=(r,y,d,h,col,k)=>box(edgePoint(0,y,r),2*r+d,h,d,col,k,a,h*.168);
      rail(.493,.015,.009,.009,sea,paint);
      rail(.498,.011,.0036,.0041,edge,au);
      rail(.479,.022,.006,.0019,gold,au);
      if(!nr)continue;
      rail(.45,.022,.00239,.0016,king,paint);
      rail(.465,.022,.00162,.00133,edge,au);
      for(let j=0;j<21;j++){
        const x=(j-10)*.046;
        const leaf=(t,s)=>edgePoint(x+.022*(2*t-1),.02274,
          .465+s*.01119*sin(t*PI)**.741);
        for(const s of [-1,1])
          sweep(t=>leaf(t,s),.00093,edge,au,seg(10,5),4);
        if(h)ellipsoid(edgePoint(x,.0225,.465),.00421,.00181,j%2?king:c.ruby,gem,8,4);
      }
    }
    for(let i=0;i<16;i++){
      const a=tau*(i+.5)/16;
      const petal=(u,t)=>{
        const x=2*u-1,b=sin(PI*t)**.64;
        return P(a+.211*b*x,.052+.378*t,-.16+.093*t-(.048-.018*abs(x))*b);
      };
      grid(seg(9,5,3),seg(13,7,4),(u,t)=>[petal(u,t),mix(sea,c.ice,t),nacre]);
      if(nr)for(const u of [.006,.994])sweep(t=>petal(u,t),.00377,edge,au,seg(11,6),5);
    }
    lathe(V(),[[.002,-.26],[.024,-.245],[.053,-.19],[.047,-.162],[.062,-.15]],au,N,gold);
    ellipsoid(V(0,-.26),.025,.048,c.teal,gem,16,9);
  }
  part(22);
  const column=(x,z,r)=>{
    const base=V(x,threshold,z);
    if(far){lathe(base,[[r*1.1,0],[r,.464]],paint,6,jasper);return;}
    lathe(base,[[r*1.52,0],[r*1.52,.021],[r*1.314,.033],[r*1.33,.042],[r,.068],[r*.902,.309],
      [r,.366],[r*1.39,.388],[r*1.377,.406],[r*1.63,.432]],paint,N,jasper);
    lathe(base,[[r*1.65,0],[r*1.59,.017],[r*1.236,.033],[r,.041],[r,.062]],nacre,N,pearl);
    lathe(base,[[r*1.047,.062],[r*1.042,.09]],paint,N,king);
    lathe(base,[[r,.327],[r*1.015,.37],[r*1.36,.391]],paint,N,sea);
    if(!nr)return;
    for(const [b,w,d] of [[.012,1.607,.0027],[.035,1.24,.0032],[.061,1.094,.0039],[.089,1.04,.0023],[.328,1,.0022],
      [.367,1.014,.0029],[.391,1.364,.0033],[.407,1.481,.0024]])circle(V(x,threshold+b,z),w*r,d);
    for(let j=0;j<8;j++){
      const a=(j+.5)*PI/4;
      const knot=(u,t)=>P(a+(u-.5)*.763*(.23+.77*sin(PI*t)**.59),r*(1.022+.035*t+.083*sin(t*PI)*sin(u*PI)),.329+.038*t).add(base);
      grid(seg(5,3),seg(7,4),(u,t)=>[knot(u,t),mix(edge,king,.786*sin(PI*u)),au]);
      if(h){
        sweep(t=>P(a+.168*sin(2*t*PI),r*(1.003-.1*t),.089+.092*t).add(base),t=>.00016+.00089*(1-t),gold,au,13,4);
        ellipsoid(P(a,r*1.043,.076).add(base),.00262,.00472,edge,au,7,5);
      }
    }
  };
  for(const s of [-1,1])for(const b of [-1,1]){
    column(.406*s,.406*b,.024);
    column(.201*s,.406*b,.0208);
    column(.406*s,.131*b,.0183);
  }
  // Covered galleries. The view through the central arch is left free of
  // rails. The seated figure and its projecting corbel fill that opening.
  part(23);
  for(let face=0;face<4;face++){
    const a=face*PI/2,front=face%2===0;
    const q=(x,y,z)=>V(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a));
    const bar=(x,y,z,w,d,b,col,k,e=0)=>box(q(x,y,z),w,d,b,col,k,a,h?e:0);
    const line=(p,r,col=gold,k=au,n=seg(21,12,7),m=seg(6,5,4))=>sweep(p,r,col,k,n,m);
    bar(0,.456,.405,.854,.044,.048,sea,paint,.003);
    bar(0,.489,.405,.89,.025,.065,jasper,paint,.004);
    bar(0,.477,.408,.885,.008,.066,gold,au);
    const windows=front?[[-.306,.201],[.306,.201]]:[[-.27,.269],[0,.263],[.27,.269]];
    // Gold lattice roundels sit within translucent blue mineral sills.
    for(const [x,w] of windows){
      bar(x,.084,.403,w,.114,.023,sea,paint,.003);
      bar(x,.139,.403,w,.015,.032,gold,au);
      bar(x,.289,.371,w,.302,.006,ink,paint);
      if(far)continue;
      const width=.373*w,height=front?.092:.113,cy=.283;
      const round=(t,b=1,d=.4)=>q(x+width*b*cos(tau*t),cy+height*b*sin(tau*t),d);
      // The eight-bay window is pierced around the medallion. The lit
      // backing is set into the wall, behind the gold frame and grille.
      grid(seg(35,20,10),1,(u,t)=>[round(u,.005+t*.995,.388),mix('ff791f','ffdda1',.59+.36*sin(PI*t)+.047*cos(16*PI*u)),lamp],true);
      line(t=>round(t,1),.00625,gold,au,seg(40,22,13));
      bar(x,.151,.418,w,.008,.021,pearl,nacre);
      if(!nr)continue;
      line(t=>round(t,.868),.00287,sea,paint,seg(37,22));
      line(t=>round(t,.936,.404),.00191,pearl,nacre,seg(37,22));
      if(h)chain(t=>round(t,.944,.407),42,.002,pearl,nacre,4);
      for(let j=0;j<8;j++){
        const b=tau*j/8;
        line(t=>round(t/8+j/8,.883-.285*sin(PI*t)**.73,.396),.00243,sea,paint,10);
        grid(seg(7,4),seg(9,5),(u,t)=>{
          const d=b+.393+(u-.5)*.694*sin(PI*t)**.694;
          const p=q(x+width*(.093+.442*t)*cos(d),cy+height*(.093+.442*t)*sin(d),.397+.006*sin(PI*t)*sin(PI*u));
          return [p,mix(edge,j%2?'ee632f':'f4984a',sin(PI*u)),nacre];
        });
        const leaf=q(x+width*.721*cos(b),cy+height*.721*sin(b),.399);
        ellipsoid(leaf,.00341,.00444,'0db4a7',gem,8,5);
        line(t=>q(x+width*t*.62*cos(b),cy+height*t*.62*sin(b),.399),.00167,sea,paint,1,5);
      }
      // Gilded returns fill the corners behind the columns.
      for(let s of [-1,1]){
        const X=x+s*(w*.5-.026);
        bar(X,.285,.404,.004,.27,.009,king,paint);
        for(let l of [-1,1]){
          line(path([q(x,cy+l*(height+.005),.407),q(x+s*width*.43,cy+l*(height+.013),.407),
            q(X,cy+l*.113,.407),q(X,cy+l*.071,.407)]),.0024,gold,au,12);
        }
      }
      ellipsoid(q(x,cy,.401),.012,.012,c.teal,gem,10,6);
      bar(x,.066,.418,w,.007,.012,gold,au);
      bar(x,.103,.418,w,.048,.009,'0e4186',paint);
      const pts=front?4:6;
      for(let j=0;j<pts;j++){
        const b=x+((j+.5)/pts-.5)*(w-.042);
        line(t=>q(b+cos(t*tau)*.0166,.103+sin(t*tau)*.018,.426),.00133,gold,au,16,4);
        for(let k=0;k<6;k++){
          const angle=tau*k/6;
          grid(seg(4,2),seg(6,3),(u,t)=>{
            const theta=angle+(u-.5)*sin(PI*t)**.62;
            return [q(b+(.001+.014*t)*sin(theta),.103+(.002+.013*t)*cos(theta),.426+.004*sin(PI*t)*sin(PI*u)),k%2?edge:king,k%2?au:nacre];
          });
        }
        ellipsoid(q(b,.103,.429),.00376,.0042,j%2?c.ruby:c.ice,gem,7,4);
      }
      if(h){
        const top=t=>q(x+.418*w*(2*t-1),.45-.016*sin(t*PI),.445);
        line(top,.00154,edge,au,19);
        chain(top,16,.00265,pearl,nacre,4);
      }
    }
    if(front){
      const arch=t=>q(.198*sin((t-.5)*PI),.311+.156*cos((t-.5)*PI),.402);
      if(!far){
        line(arch,.0081,gold,au,seg(48,32,19));
        // A recessed lit reredos, with a central lapis shell behind the hair.
        const shell=(u,t)=>q((u-.5)*.434,t*.454,.24+.113*(2*u-1)**2);
        grid(seg(53,25,12),seg(34,22,9),(u,t)=>{
          const r=Math.hypot((u-.5)*2,t*2-1.49);
          const b=Math.atan2((t-.713),(u-.5));
          return [shell(u,t),mix('07154b','0c7f9b',.198+.415*r+.048*cos(b*29)),paint];
        });
        if(nr){
          const band=(t,k)=>q(.184*k*sin((t-.5)*PI),.308+.146*k*cos((t-.5)*PI),.395);
          line(t=>band(t,1.023),.00461,king,paint,41);
          for(const s of [-1,1]){
            const leg=(t,d)=>q(s*d,.135+t*.174,.395);
            for(const r of [.184,.189])line(t=>leg(t,r),.00279,edge,au,1);
            line(t=>q(s*.173,.135+.174*t,.396),.00143,edge,au,1);
            for(let j=0;j<8;j++){
              line(t=>q(s*(.173-.008*sin(t*PI)),.134+.0219*(j+t),.396),.00137,gold,au,8,5);
            }
          }
          for(let j=0;j<16;j++){
            line(t=>band((j+t)/16,.999-.068*sin(PI*t)**.75),.00231,gold,au,9,5);
            ellipsoid(band(j/16,.993),.00466,.0051,c.ivory,nacre,9,5);
          }
          for(const r of [.121,.126,.138])line(t=>q(sin(tau*t)*r,.338+cos(tau*t)*r,.344),.00145,edge,au,49,5);
          grid(seg(120,48),seg(7,4),(u,t)=>[q(sin(tau*u)*(.115+.022*t),.338+cos(tau*u)*(.115+.022*t),.341),
              mix('072c63','00999c',.4+.352*sin(tau*u*40)+.218*sin(PI*t)),nacre],true);
        }
      }
    }
    if(nr){
      // Gold strings and rosettes follow the floating foot of the hall.
      for(let i=0;i<12;i++){
        const x=(i-5.5)*.0787;
        if(front&&abs(x)<.182)continue;
        const lines=t=>q(x+(t-.5)*.081,-.012-.021*sin(t*PI),.498);
        line(lines,.00164,edge,au,10,5);
        ellipsoid(lines(.5),.0041,.0049,c.ivory,nacre,7,4);
      }
    }
  }
  level(.882,.012,.487,shade,paint);
  devaRoof404(f);
}

// Two flaring hip roofs. Each tile has a concave channel, rolled seam and
// cylindrical end cap, carried by stepped brackets with projecting rafters.
function devaRoof404(f){
  const {V,P,PI,tau,cos,sin,hue:c,grid,seg,part,mix,path,sweep,ring,box,rod,ellipsoid,lathe,
    smooth,clamp,paint,au,nacre,chain,jewel,gem,lamp,h,nr,far}=f;
  const {abs,pow}=Math;
  const gold='f1ac40',edge='ffd679',sea='036780',king='09a3a4',lapis='143582',scarlet='d03531',verm='fa683a';
  part(24);
  box(V(0,.707,0),.581,.141,.581,scarlet,paint,0);
  for(const [y,r,w,col,k] of [[.651,.64,.027,gold,au],[.69,.61,.057,sea,paint],[.746,.618,.012,gold,au]])
    box(V(0,y),r,w,r,col,k);
  if(nr){
    for(let side=0;side<4;side++)for(let j=0;j<13;j++){
      const a=side*PI/2,p=P(a,.307,.699).add(P(a+PI/2,.044*(j-6)));
      box(p,.0058,.058,.0116,gold,au,a);
    }
  }
  // Deep, shadowed underside. Even the projecting corners have a closed
  // edge and a separate line of visible gold tiles.
  for(const [level,w,peak,y,depth,lift,m] of [[0,.677,.298,.51,.134,.116,30],[1,.487,.013,.756,.244,.124,24]]){
    for(let j=0;j<4;j++){
      const a=j*PI/2;
      const point=(u,t,o=0)=>{
        const r=w+(peak-w)*t;
        const x=r*u;
        const h=y+depth*(.33*t+.67*t**2.7)+lift*abs(u)**3.84*(1-t)**2+o;
        return V(x*cos(a)+r*sin(a),h,r*cos(a)-x*sin(a));
      };
      const n=seg(m*5,m*2,m,8),v=seg(14,8,5,3);
      grid(n,v,(u,t)=>{
        const b=.5-.5*cos(u*tau*m);
        return [point(2*u-1,t,-.0038*b*(1-t)),mix(level?lapis:sea,level?'0b6dc2':king,.626*b+.154*cos(u*PI*m)),paint];
      });
      grid(seg(46,25,12,6),v,(u,t)=>[point(1-2*u,t,-.022),lapis,paint]);
      grid(seg(47,29,16,8),1,(u,t)=>[point(2*u-1,0,-.023*(1-t)),gold,au]);
      sweep(t=>point(2*t-1,0),.0053,edge,au,seg(49,27,14,6),seg(7,5,4,3));
      sweep(t=>point(1,t,.006),.011,edge,au,seg(25,14,8,4),seg(9,7,5,3));
      if(far)continue;
      // The rising iron-red ridge extends past the corner like a flower bud.
      sweep(t=>point(1,.167*(1-t),.012+.041*t**3).add(P(a+PI/4,.023*t**4)),
        t=>.003+.008*(1-t),gold,au,seg(21,12,6),seg(8,6,4));
      ellipsoid(point(1,0,.049).add(P(a+PI/4,.019)),.009,.014,c.ruby,gem,seg(12,8,5),seg(8,5,4));
      if(!nr)continue;
      sweep(t=>point(2*t-1,0,-.017),.0047,scarlet,paint,seg(49,27),6);
      for(let k=0;k<m;k++){
        const u=(k+.5)*2/m-1;
        sweep(t=>point(u,t,.0017),t=>.0059*(1-t*(level?.911:.53)),level?king:'04a9ad',paint,seg(15,8),seg(7,5));
        const tip=point(u,0,-.0046);
        ellipsoid(tip,.0089,.0097,gold,au,seg(9,6),seg(6,4));
        if(h)ellipsoid(tip.clone().add(P(a,.0078)),.004,.0044,sea,nacre,8,5);
        sweep(t=>point(u,t*.868,-.0245),t=>.0053*(1-t*(level?.68:.26)),k%2?sea:scarlet,paint,seg(11,7),5);
      }
      const cuts=level?6:4;
      for(let j=1;h&&j<cuts;j++)sweep(t=>point(2*t-1,j/cuts,-.0007),.00158,level?'0c52aa':king,paint,64,4);
    }
  }
  part(25);
  if(!far)for(let i=0;i<4;i++){
    const a=i*PI/2;
    const q=(x,y,z)=>V(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a));
    if(nr)for(const x of [-.402,-.201,.201,.402]){
      for(let k=0;k<3;k++){
        const y=.421+.026*k;
        box(q(x,y,.421+.036*k),.046+.02*k,.022,.07,sea,paint,a,.002);
        box(q(x,y+.01,.421+.028*k),.062+.034*k,.008,.078,gold,au,a,.0019);
        // A cloud bracket rises into the following course. The gold
        // moulding curls back below the projecting end and lands on a post.
        for(const sign of [-1,1]){
          const p=(t,v,d=0)=>{
            const X=x+sign*(.012+t*(.049+.006*k));
            const low=y-.005+.017*t*t-.003*sin(PI*t);
            return q(X,low+v*(y+.023-low),.447+.032*k+d);
          };
          for(const edge of [1,-1]){
            grid(10,1,(u,v)=>[p(u,v,edge*.013),k%2?king:scarlet,paint]);
            grid(10,1,(u,v)=>[p(u,(edge+1)*.5,.026*v-.013),gold,au]);
          }
          box(p(1,.68),.008,.018,.029,sea,paint,a,.0012);
          sweep(t=>p(t,.07,.013),.00167,gold,au,12,5);
          sweep(t=>p(t,.956,.013),.00154,edge,au,12,5);
          ellipsoid(p(.67,.56,.014),.00496,.00512,c.sun,au,9,6);
        }
      }
    }
    for(const layer of [0,1]){
      const start=f.vertexCount();
      const r=layer?.469:.659,y=layer?.843:.591;
      const top=q(r,y,r);
      const height=layer?.081:.147;
      const at=t=>top.clone().add(V(0,-height*t,0));
      rod(top,at(1),.00229,edge,au,6);
      if(nr)chain(at,layer?6:9,.0036,c.pearl,nacre,3);
      const p=at(1);
      lathe(p,[[.042,-.032],[.027,-.012],[.027,.012],[.019,.027],[.003,.04]],au,seg(24,15,8),gold,.084,6);
      if(nr){
        // Rolled bell lip and recessed bore. A blue lining leaves room
        // for the jade clapper to be visible from below the canopy.
        lathe(p,[[.042,-.032],[.0418,-.034],[.0377,-.0342],[.037,-.032],
          [.025,-.013],[.024,.01],[.015,.026],[.001,.031]],au,seg(36,19),gold,.084,6);
        lathe(p,[[.0253,-.012],[.0231,.011],[.003,.031]],paint,seg(31,17),lapis,.071,6);
        for(const [r,z] of [[.021,.025],[.0276,.009],[.0278,-.01],[.041,-.031]]){
          sweep(t=>P(tau*t,r*(1+.084*cos(6*tau*t)),z).add(p),.00164,edge,au,seg(48,25),5);
        }
        if(h)for(let j=0;j<6;j++){
          const a=tau*j/6;
          const scroll=(u,t)=>{
            const x=a+(u-.5)*.722*sin(t*PI)**.67,y=.009-.019*t;
            return P(x,.0279*(1+.084*cos(x*6))+.0014*sin(t*PI)*sin(u*PI),y).add(p);
          };
          grid(6,9,(u,t)=>[scroll(u,t),mix(c.fine,king,sin(u*PI)**.54),nacre]);
        }
      }
      ellipsoid(at(1).add(V(0,-.042,0)),.009,.018,c.teal,gem,10,6);
      if(nr&&!layer){
        const d=at(1).add(V(0,-.106,0));
        for(let j=0;j<6;j++){
          const theta=tau*j/6;
          sweep(t=>P(theta,.018+.021*t*t,.027-.059*t).add(p),.00197,edge,au,9,5);
        }
        const braid=t=>p.clone().lerp(d,t);
        sweep(braid,.00191,edge,au,1,5);chain(braid,9,.00299,c.pearl,nacre,3);
        ellipsoid(d,.0084,.0141,c.ruby,gem,10,7);
      }
      f.pendants.push({top,height,layer,start,end:f.vertexCount()});
    }
    // Linked pearl swags and lit pendants underneath the lifted eaves.
    if(nr)for(const s of [-1,1]){
      const path=t=>q(s*(.235+.42*t),.49+.091*t**3.91-.062*sin(t*PI),.654);
      sweep(path,.00185,edge,au,28,5);
      chain(path,seg(38,23),.00367,c.pearl,nacre,4);
      const b=q(s*.478,.385,.555);
      rod(q(s*.478,.511,.555),b,.00323,edge,au,5);
      grid(seg(48,24),seg(16,9),(u,t)=>{
        const p=P(tau*u,(.034-.002*cos(tau*u*8))*sin(PI*t)**.44,-.047+.094*t).add(b);
        return [p,mix('e86420','ffe9a5',sin(PI*t)*(.791-.136*cos(8*tau*u))),lamp];
      },true);
      for(const sign of [-1,1]){
        ring(b.clone().add(V(0,sign*.036,0)),.0215,.00341,gold,au,16,5);
        lathe(b,[[.016,sign*.049],[.024,sign*.044],[.026,sign*.033]],paint,12,sea);
        ring(b.clone().add(V(0,sign*.044,0)),.0241,.00198,edge,au,16,5);
      }
      for(let j=0;j<8;j++)sweep(t=>P(a+tau*j/8,.02+.015*sin(PI*t)**.899,.072*t-.036).add(b),.00187,gold,au,10,5);
      ellipsoid(b.clone().add(V(0,-.054,0)),.00655,.0124,c.teal,gem);
      if(h)for(let j=0;j<7;j++){
        const a=tau*j/7;
        sweep(t=>P(a,.004+.006*t,-.059-.043*t).add(b),.00198,j%2?scarlet:gold,paint,6,5);
      }
    }
  }
  lathe(V(),[[.057,.934],[.063,.977],[.042,1.003],[.018,1.021],[.053,1.056],[.017,1.078],
    [.032,1.092],[.018,1.117],[.006,1.145]],au,seg(32,16,10,6),gold,.041,8);
  ellipsoid(V(0,1.143),.022,.034,'ea4d52',gem,seg(22,12,8,6),seg(16,9,6,3));
  if(nr)for(let j=0;j<3;j++)ring(V(0,1.081+.018*j),.046-.008*j,.0036,edge,au,26,5);
}
