// Each tower rests inside its surveyed octagonal flight of steps. Pillars
// meet the lower purlin of every roof; the bracket forks carry the hips.
function skyTower405(k,n,width){
  const {lod,detail,near,seg,V,P,sin,cos,PI,part,rod,box,sweep,grid,lathe,
    pearl,tear,bead,flame,petal,ring,mix,au,jade,crystal,nacre,cinnabar,
    gold,rim,shell,ruby,ice,lake,indigo,emerald,moon,ochre,coral,blush,cloud}=k;
  const b=PI*.125,d=b*2,outer=cos(b),cell=sin(b),zero=V();
  const oct=(rows,c,m=au)=>lathe(zero,rows,m,8,c,0,8,b);
  // The interior is open at ground level. The central reliquary is seen
  // between pairs of columns, and is repeated in miniature at the summit.
  if(n===7)part(17);
  oct([[.001,.012],[1.025*width,.012],[1.025*width,.4],[.001,.4]],cloud,nacre);
  part(0);
  if(near&&n!==7)oct([[width*.76,.402],[width*.82,.402]],gold);
  const step=2.48;
  let y=.4;
  for(let j=0;j<n;j++){
    const first=!j,top=j===n-1;
    const h=first?3.511:step*(j>=4?.913:1);
    const r=width*(1-.337*j/(n-1)),post=r*.872;
    const eave=r*(first?1.611:1.729),door=first?r*.395:r*.709;
    const lip=y+h*(first?.675:.591),base=lip-.25;
    const high=y+h+(top?1.003:.034),throat=top?.314:r*.778;
    // Radius of the upper lip overlaps the next floor, whose joists
    // meet the inner face of the glazed roof below it.
    if(!first){
      oct([[.7*r,y-.191],[1.14*r,y-.124],[1.151*r,y+.012],[.008,y+.012]],gold);
      if(near)oct([[1.12*r,y-.092],[1.153*r,y-.075],[1.13*r,y-.044]],lake,jade);
    }
    const open=n===7&&(first||j%2===0);
    if(!open){
      part(2);
      oct([[door,y],[door,base+.298]],first?moon:'fff0dc',nacre);
      part(0);
    }else skyShrine405(k,j,r,y,base);
    if(first&&near&&!open){
      lathe(zero,[[.008,.412],[door*1.3,.412],[door*1.28,.549],[door,.648],
        [door*.949,.965],[door*1.04,1.015],[door*1.023,1.102]],au,24,rim,.034,8);
      ring(V(0,.877),door*1.009,.053,coral,crystal,24,4);
    }
    oct([[open?r*.931:door*.91,base-.101],[r,base-.063],[r*1.09,base+.124],[r*1.266,lip]],ruby,cinnabar);
    for(let face=0;face<8;face++){
      const a=d*face,A=a-b,B=a+b,pane=door*outer+.004;
      const here=(l,q,H)=>P(a,q,H).add(P(a+PI/2,l));
      const stem=P(A,post,y);
      if(lod<3){
        if(near){
          const profile=detail?
            [[.212,0],[.214,.073],[.191,.13],[.127,.204],[.139,.252],[.106,.288],
            [.103,base-y-.185],[.141,base-y-.132],[.145,base-y-.062],[.187,base-y+.06]]:
            [[.222,0],[.221,.112],[.127,.194],[.121,base-y-.14],[.192,base-y+.05]];
          lathe(stem,profile,cinnabar,seg(10,6),ruby);
          if(detail)for(const v of [.242,.359,base-y-.19]){
            const w=v===.242?.157:.124;
            lathe(P(A,post,y+v),[[w*.823,-.044],[w,-.032],[w,.024],[w*.826,.035]],au,9,rim);
          }
          // A carved capital flares into cantilever arms on either side.
          box(P(A,post,base-.065),.47,.134,.394,rim,au,A,detail?.026:0);
          if(detail){
            box(P(A,post+.145,base+.064),.747,.109,.792,coral,cinnabar,A);
            box(P(A,post+.261,base+.152),.932,.094,1.017,rim,au,A);
          }
          rod(P(A,post-.042,base-.152),P(A,1.33*r,lip+.024),.092,gold,au,5);
        }else rod(stem,P(A,post,base),.156,ruby,cinnabar,4);
        if(near){
          if(open){
            const u=post*cell-.084,dist=post*outer;
            const arch=t=>here(u*(2*t-1),dist,base-(first?.697:.398)+
              (first?.411:.216)*Math.pow(Math.sin(PI*t),.411));
            sweep(arch,.028,rim,au,seg(21,10),seg(6,4));
            if(detail){
              const elbow=arch(.5);
              bead(elbow,.061,.088,shell,nacre);
              tear(elbow.clone().add(V(0,-.052)),first?.233:.163,first?lake:coral);
              for(const s of [-1,1]){
                const corner=here(s*u,dist,base-.119);
                rod(corner,arch(.5+.342*s),.024,gold,au,5);
              }
              if(first){
                for(let i=0;i<8;i++){
                  const t=i*PI/4;
                  petal(stem.clone().add(P(t,.094,.202)),t,.142,.069,-.091,.063,
                    au,rim,gold,0);
                }
                k.set(P(A,post+.114,y+.418),.052,lake,1.714,P(A+PI/2,1),k.up);
                const cap=P(A,post+.208,base-.078);
                k.set(cap,.076,ice,.761,P(A+PI/2,1),k.up);
              }
            }
          }else{
          const half=cell*door-.027;
          for(const u of (detail?[-.954,-.49,0,.49,.954]:[-.83,0,.83])){
            const l=half*u;
            box(here(l,pane,(y+base)*.5),.042,base-y,.044,u?gold:rim,au,a);
          }
          const sill=first?1.119:y+.227;
          const cap=base-.176;
          for(const t of [cap,sill])box(here(0,pane+.009,t),half*2+.019,.057,.044,gold,au,a);
          if(detail){
            for(const u of [-1,1]){
              const p=here(.964*half*u,pane+.024,(sill+cap)*.5);
              for(const t of [sill+.018,cap-.018])
                rod(p,here(0,pane+.024,t),.019,rim,au,4);
            }
            bead(here(0,pane+.049,(sill+cap)*.5),.071,.126,lake,crystal);
          }
          }
          if(!first){
            for(const hh of (detail?[.142,.438]:[.39]))
              rod(P(A,r*1.078,y+hh),P(B,r*1.078,y+hh),.034,rim,au,5);
            rod(P(A,r*1.078,y),P(A,r*1.078,y+.457),.051,coral,cinnabar,5);
            bead(P(A,r*1.078,y+.501),.067,.092,shell,nacre);
            if(detail){
              for(const u of [-.59,0,.59]){
                const l=cell*u*r*1.078,q=outer*r*1.078;
                rod(here(l,q,y+.048),here(l,q,y+.449),.023,gold,au,4);
              }
            }
          }
        }
      }
      // Each tile course meets the same curving hip as its neighbour.
      // Corners lift at the eave, then reverse gradually towards the ridge.
      const lift=(first?.512:.418)*r/width+.129;
      const locate=(u,t,v=0)=>{
        const q=throat+(eave-throat)*(1-t);
        const cap=(1-t)*(1-t);
        const H=lip+(high-lip)*(.243*t+.757*t*t)+lift*(2*u-1)**4*cap+v;
        return here((u*2-1)*q*cell,q*outer,H);
      };
      const slices=seg(11,6,3,2);
      part(1);
      grid(slices,seg(6,4,3,2),(u,t)=>[
        locate(u,t),mix(emerald,ice,.21+.246*t+.228*(t===0)),jade,0,u*11,t*6.38
      ]);
      part(3);
      grid(slices,seg(3,2,1,1),(u,t)=>{
        const p=locate(u,0,-.111).lerp(here((u*2-1)*cell*r*.71,outer*.71*r,base+.079),t);
        return [p,t?coral:emerald,t?cinnabar:jade];
      });
      part(0);
      grid(slices,seg(3,2,1,1),(u,t)=>[locate(u,0,-.118+.129*t),
        t<.25?gold:t<.77?ochre:rim,au]);
      if(lod<3){
        sweep(t=>locate(0,t,.028),t=>.042+.049*(1-t)**4,rim,au,seg(9,5,3),seg(6,4,3));
        if(near){
          // Upcurved end ridge, cast bronze mouth, suspended pearl bell.
          const tip=locate(0,0);
          sweep(t=>tip.clone().add(P(A,.204*t,.219*t*t-.047)),
            t=>.098-.084*t,rim,au,seg(7,4),seg(7,4));
          bead(tip.clone().add(P(A,.182,.17)),.045,.091,moon,crystal);
          const drop=tip.clone().add(P(A,-.061,-.097));
          rod(drop,drop.clone().add(V(0,-.255)),.019,rim,au,4);
          if(detail){
            lathe(drop,[[.101,-.338],[.102,-.316],[.066,-.292],[.058,-.246],[.024,-.211]],au,9,gold);
            bead(drop.clone().add(V(0,-.377)),.041,.064,lake,crystal);
          }else bead(drop.clone().add(V(0,-.3)),.087,.135,lake,crystal);
          if(detail){
            for(let z=1;z<11;z++){
              const q=locate(z/11,0,-.014);
              bead(q,.037,.049,z%3?rim:moon,au);
            }
            // Tile caps follow the curved lower drip edge without crossing.
            sweep(t=>locate(t,0,-.099),.025,rim,au,11,4);
            sweep(t=>locate(t,0,.008),.022,cloud,nacre,11,4);
          }
        }
      }
    }
    y+=h;
    if(top)y=high;
  }
  // A vase, the five decreasing discs and the mani above the last ridge.
  lathe(zero,[[.285,y-.221],[.479,y],[.487,y+.112],[.299,y+.182],
    [.192,y+.336],[.163,y+.466],[.255,y+.607],[.122,y+.922],[.069,y+1.883]],au,seg(24,16,10,6),gold);
  if(lod<3){
    for(let i=0;i<5;i++){
      const r=.465-.063*i,h=y+.72+.234*i;
      lathe(zero,[[.079,h-.071],[r,h],[r,h+.031],[.092,h+.087]],au,seg(15,11,6),i%2?gold:rim);
    }
    if(near){
      for(let j=0;j<9;j++)petal(P(j*PI*2/9,.212,y+.075),j*PI*2/9,.293,.146,.362,-.131,
        crystal,coral,blush,0);
      pearl(V(0,y+1.736),.114,lake,1.141,crystal);
    }
  }
  flame(V(0,y+1.792),.234,.713,moon);
}

// Open alternate bays of the central pavilion. Behind each curved arch
// is a complete lantern, a carved seat, and a recessed star coffer seen
// from inside. All heights are relative to the same structural datum.
function skyShrine405(k,level,r,y,soffit){
  const {V,P,PI,tau,up,part,mix,grid,rod,lathe,bead,ring,pearl,flame,petal,sweep,
    detail,near,seg,lod,au,crystal,jade,nacre,lamp,cinnabar,metal,
    lake,ruby,indigo,pale,moon,gold,rim,shell,coral,copper,ice,emerald}=k;
  const ground=level===0,h=soffit-y,w=Math.min(.771,.317*r);
  const fine=ground&&detail;
  const line=(rows,col=gold,m=au,n=seg(24,14,8,6))=>
    lathe(V(0,y),rows.map(([a,t,c])=>[a*w,t*h,c]),m,n,col);
  const ceiling=V(0,soffit-.081),bottom=y+.018;
  const seat=V(0,y+.322*h),tip=V(0,y+.792*h);
  if(ground)part(18);
  lathe(ceiling,[[.001,.057],[r*.426,.057],[r*.531,-.014],[r*.937,-.014]],
    jade,8,indigo,0,8,PI/8);
  part(0);
  if(lod>1){
    line([[.001,.017],[.968,.017],[.739,.129],[.43,.201],[.714,.316],[.162,.378]]);
    bead(V(0,y+.479*h),w*.314,h*.187,moon,crystal);
    return;
  }
  // Polished floor radiating out in eight colours under an open lantern.
  line([[.014,.011],[1.082,.011],[1.092,.036],[1.015,.061],[.816,.062]]);
  line([[.957,.054],[.876,.076],[.813,.116],[.764,.15],[.68,.165]],emerald,jade);
  line([[.783,.134],[.792,.153],[.663,.184],[.549,.201],
    [.408,.214],[.399,.246],[.501,.259],[.645,.276],[.727,.278],
    [.743,.298],[.652,.319],[.105,.32]],rim);
  if(detail)line([[.602,.177],[.489,.196],[.386,.22]],ruby,cinnabar);
  const tint=level===0?lake:level===2?coral:ice;
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    if(fine){
      const socket=P(a,w*.87,bottom+.063*h);
      k.set(socket,w*.088,i%2?coral:ice,.971,P(a+PI*.5,1),up);
      const edge=a+PI/8;
      const cloud=t=>P(edge+(t-.5)*PI/4,r*.718,soffit-.123-.122*Math.sin(PI*t));
      k.chain(cloud,15,.011,moon);
      const boss=cloud(.5);
      k.tear(boss,.118,i%2?ice:ruby);
      for(const j of [-1,1]){
        const wire=t=>P(a+j*.135*Math.sin(PI*t),r*(.564+.275*t),soffit-.132);
        sweep(wire,.011,rim,au,13,4);
      }
    }
    if(!ground){
      const p=seat.clone().add(P(a,w*.083));
      petal(p,a,w*.812,w*.253,.136*h,-h*.074,crystal,
        i%2?tint:coral,i%2?pale:moon,0);
    }
    rod(ceiling.clone().add(P(a,r*.395,.022)),ceiling.clone().add(P(a,r*.928,-.02)),
      .019,rim,au,5);
    if(fine){
      const q=ceiling.clone().add(P(a,r*.59,-.033));
      petal(q,a,r*.247,r*.122,.014,-.083,crystal,i%2?coral:lake,moon,0);
      bead(q,.071,.059,shell,nacre);
    }
  }
  for(const [n,depth] of [[.398,.032],[.54,-.026],[.784,-.035]])ring(
    ceiling.clone().add(V(0,depth)),n*r,.03,rim,au,seg(32,16),5);
  if(ground)k.bloom(ceiling.clone().add(V(0,.029)),r*.347,coral,detail?12:8,V(1),V(0,0,1),lake);
  // A pierced gold burner encloses the glowing mani instead of a flat wall.
  line([[.01,.327],[.194,.329],[.29,.409],[.234,.469],[.161,.476]],gold);
  if(ground){skyVotive405(k,seat,w,h);skyFiligree405(k,y,w,h);}
  else{part(5);flame(V(0,y+.427*h),w*.247,h*.284,moon);part(0);}
  if(ground){
    rod(ceiling,V(0,y+.821*h),.018,rim,au,8);
    line([[.037,.946],[.083,.963],[.087,.979],[.02,.993]],gold);
    return;
  }
  rod(ceiling,tip,.023,gold,au,6);
  bead(tip,.073,.087,lake,crystal);
  line([[.106,.807],[.241,.829],[.347,.878],[.469,.911],[.283,.924],[.141,.951]],gold);
}

// Three whorls cradle an openwork lamp. Radii widen at the shoulder and
// turn again at the lip. Unlike a straight wedge, the underside, turned
// rim and convex keel catch different parts of the sky as the eye moves.
function skyVotive405(k,p,w,h){
  const {V,P,up,tau,PI,sin,cos,part,grid,lathe,ring,sweep,bead,seg,mix,detail,
    au,nacre,crystal,jade,rim,gold,moon,coral,shell,ruby,ice,lake,blush,indigo}=k;
  const rows=[
    [12,.109,.972,.117,.096,.003,'8b0842','ee3963','ffe5b8'],
    [10,.141,.705,.173,.149,.017,'9e133c','ff794c','ffedb7'],
    [8,.163,.432,.201,.166,.047,'a90b4c','f54864','ffe0aa']
  ];
  for(let layer=0;layer<rows.length;layer++){
    if(!detail&&layer===1)continue;
    const [n,root,reach,height,bow,base,c0,c1,c2]=rows[layer];
    for(let i=0;i<n;i++){
      const a=tau*(i+.471*layer)/n;
      const amp=1+.047*sin(3*a+.72);
      const pos=(u,t,back=0)=>{
        const s=Math.max(0,sin(PI*t)),v=2*u-1;
        const width=.019+.981*Math.pow(sin(PI*Math.pow(t,.804)),.531);
        const b=a+v*width*4.024/n+.042*sin(PI*t);
        const radius=w*(root+reach*t+bow*sin(PI*t)-.057*v*v*width+.041*t**6);
        const raise=height*amp*(.182*t+.818*t*t)+base;
        const fold=(.013+.038*v*v)*s-.013*sin(t*tau)+.021*t**5;
        const ly=raise+fold-.027*s-back*.0084*s;
        return p.clone().add(P(b,radius,h*ly));
      };
      const shades=(u,t)=>{
        const vein=Math.abs(2*u-1),q=sin(PI*t);
        const roll=.314*vein**2+.142*vein**4;
        const mid=mix(c0,c1,Math.min(1,.153+.911*t+.114*q));
        return mix(mid,c2,Math.min(1,.126*q+roll+.653*t**3));
      };
      part(15);
      grid(seg(9,5),seg(12,7),(u,t)=>[pos(u,t),shades(u,t),crystal,0,u,t]);
      if(detail&&layer<2)grid(6,9,(u,t)=>[pos(1-u,t,1),mix(c0,shades(u,t),.837),crystal,0,u,t]);
      part(0);
      if(detail){
        for(const side of [0,1])sweep(t=>pos(side,t),t=>.0027+.0016*sin(PI*t),rim,au,13,4);
        if(layer===0){
          sweep(t=>pos(.5,.13+t*.843,1.16),t=>.0036-.0024*t,gold,au,10,4);
          const dot=pos(.5,.853,1.21);
          bead(dot,.009,.014,moon,nacre);
        }
      }
    }
  }
  // The flame is a softly faceted lens, surrounded by two crossing
  // flights of gold wire, with pearl stops at the strand crossings.
  const mid=p.clone().add(V(0,.334*h)),radius=.439*w,hy=.156*h;
  function lamp(t,a,offset=0){
    const phi=PI*(t-.5);
    const r=radius*Math.pow(Math.max(.00001,cos(phi)),.883)*(1.-.113*sin(phi))+offset;
    return mid.clone().add(P(a,r,hy*sin(phi)));
  }
  part(6);
  grid(seg(32,16),seg(17,10),(u,t)=>{
    const col=mix('fe8332','fff2bf',.296+.683*Math.pow(sin(t*PI),.744));
    return [lamp(t,u*tau),col,nacre,0,u,t];
  },true);
  part(0);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    for(const side of [-1,1]){
      sweep(t=>lamp(.099+.803*t,a+side*(t-.5)*PI*.557,.0046),
        t=>.0069+.0014*cos(t*tau),rim,au,seg(22,10),seg(6,4));
    }
    const jewel=lamp(.5,a,.009);
    if(detail){
      k.set(jewel,.023,i%2?ruby:lake,1.231,P(a+PI/2,1),up);
      for(const l of [.318,.682])bead(lamp(l,a+PI/8,.009),.012,.016,moon,nacre);
    }else bead(jewel,.02,.032,lake,crystal);
  }
  for(const t of [.124,.211,.799,.867]){
    sweep(u=>lamp(t,u*tau,.006),.009,gold,au,seg(32,16),5);
  }
  for(const s of [-1,1]){
    const cap=mid.clone().add(V(0,s*hy*.889));
    lathe(cap,[[.185,-s*.039],[.19,-s*.016],[.126,s*.023],[.146,s*.047],
      [.128,s*.063],[.066,s*.081],[.017,s*.137]],au,seg(24,12),gold,.047,8);
    ring(cap.clone().add(V(0,.037*s)),.139,.009,lake,jade,seg(21,12),4);
  }
}
