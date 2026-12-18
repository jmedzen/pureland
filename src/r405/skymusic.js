// The sound makers are solids in the same moving local frame as their
// suspension. Strings, membranes and wind pendants have separate roles,
// so the struck or plucked part moves between its real attachments.
function skyMusic405(k,index,hanging=true){
  const {V,P,up,PI,tau,cos,sin,seg,lod,detail,near,part,mix,ellipsoid,lathe,
    ring,halo,bead,pearl,bloom,flame,set,chain,petal,tear,box,sweep,grid,cubic,rod,
    au,nacre,crystal,jade,cinnabar,marble,silk,silver,rim,gold,ochre,copper,lake,
    ruby,coral,garnet,shell,moon,blush,pale,cloud,indigo,emerald,moss,blue,ice,violet}=k;
  const xy=V(1),zAxis=V(0,0,1),zero=V(),accent=[ruby,lake,coral,ice,violet,moss][index];
  const edge=seg(6,4,3,3),tube=seg(16,10,7,4),arc=seg(30,16,9,5);
  const coat=seg(48,28,16,8);
  const wire=(p,q,r=.012,c=rim,m=au)=>rod(p,q,r,c,m,edge);
  function string(p,q,i,n){
    part(10);
    sweep(t=>p.clone().lerp(q,t),i===0?.0063:i<n/2?.0054:.0043,
      i%4?moon:rim,au,seg(7,4,2),seg(5,4,3));
    part(0);
  }
  function tassel(p,len,c=coral){
    if(!hanging)return;
    if(lod>2){
      bead(p.clone().add(V(0,-.459*len)),.066,.507*len,c,silk);return;
    }
    part(11);
    const end=p.clone().add(V(0,-.292*len));
    wire(p,end,.014);
    bead(p.clone().lerp(end,.65),.037,.044,moon,nacre);
    if(near){
      pearl(end,.057,lake,1.13,crystal);
      lathe(end,[[.077,-.137],[.079,-.101],[.056,-.077],[.033,-.037]],au,seg(15,8),gold,.061,7);
    }
    const n=seg(14,7,4);
    for(let i=0;i<n;i++){
      const a=i*tau/n;
      sweep(t=>end.clone().add(P(a,.027+.046*t+.044*t*t,-(.109+.563*t+.032*t*sin(a*3))*len))
        .add(V(.028*t*t,-(near?.06:0),.032*sin(t*PI))),t=>.026-.018*t*t,
        i%4?c:rim,i%4?silk:au,seg(8,4,2),seg(5,4,3));
    }
    part(0);
  }
  function suspension(anchors,top){
    if(!hanging)return;
    const mid=V(0,top);
    for(const p of anchors){
      wire(mid,p,.012);
      if(detail){
        const L=p.distanceTo(mid);
        for(let i=1;i<L*7;i++)
          bead(p.clone().lerp(mid,i/(L*7)),.019,.022,i%3?moon:lake,crystal);
      }
    }
    if(lod>1){
      lathe(mid,[[.028,-.08],[.072,0],[.46,.049],[.463,.083],[.126,.196],[.019,.325]],
        au,seg(16,12,9,6),gold);
      bead(mid.clone().add(V(0,.354)),.057,.092,lake,crystal);
      return;
    }
    // A shallow open lotus cap. Its petal tips carry the small pendants
    // rather than crossing the two gold wires that bear the instrument.
    lathe(mid,[[.018,-.112],[.068,-.074],[.078,0],[.044,.088],[.09,.194],
      [.131,.241],[.097,.262],[.054,.291],[.061,.342],[.015,.373]],au,tube,gold);
    flame(mid.clone().add(V(0,.311)),.072,.171,moon);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      const origin=mid.clone().add(P(a,.047,.21));
      petal(origin,a,.449,.154,-.204,.187,crystal,accent,i%2?pale:moon);
      if(detail)petal(mid.clone().add(P(a,.041,.217)),a+PI/8,.209,.073,-.087,.064,au,gold,rim,0);
      const tip=mid.clone().add(P(a,.496,.006));
      bead(tip,.029,.035,shell,nacre);
      const fall=t=>mid.clone().add(P(a+PI*.25*t,.496-.038*sin(PI*t),.006-.082*sin(PI*t)));
      if(detail)chain(fall,9,.01);
      else sweep(fall,.008,gold,au,6,4);
      if(detail||i%2===0){
        const end=tip.clone().add(V(0,-.065));
        wire(tip,end,.007);
        tear(end,.144,i%2?accent:moon);
      }
    }
  }
  function drum(){
    // Horizontal barrel, two membranes, a rolled return on each rim,
    // a double row of nails and separate interlaced tensioning cords.
    const along=(a,r,z)=>V(sin(a)*r,cos(a)*r,z);
    grid(coat,seg(12,7,4,3),(u,t)=>{
      const r=.584+.104*sin(PI*t),g=.21+.123*cos(t*tau*2);
      return [along(tau*u,r,(t-.5)*.731),mix(ruby,coral,g),cinnabar];
    },true);
    for(const s of [-1,1]){
      part(9);
      const face=(q,z)=>[q,z*s];
      const rings=near?[face(.0001,.405),face(.178,.405),face(.352,.402),face(.496,.4),
        face(.523,.397),face(.541,.391),face(.556,.378)]:[face(.0001,.405),face(.543,.39),face(.569,.36)];
      grid(coat,rings.length-1,(u,t,i,j)=>[along(tau*u,...rings[j]),mix(shell,blush,.247*t),nacre],true);
      part(0);
      const edgeRows=near?[[.541,.39,rim],[.556,.412,moon],[.613,.403,gold],
        [.638,.369,ochre],[.631,.308,rim],[.618,.289,gold],[.604,.226,rim]]:
        [[.529,.387,gold],[.629,.391,rim],[.64,.287,gold],[.602,.247,rim]];
      grid(coat,edgeRows.length-1,(u,t,i,j)=>{
        const [r,z,c]=edgeRows[j];return [along(tau*u,r,s*z),c,au];
      },true);
      if(lod<3){
        const x=V(s);
        // Lotus and six curved tongues are chased into the drum skin.
        part(9);
        bloom(V(0,0,s*.411),.161,ruby,8,x,up,lake);
        if(near){
          for(const [r,w,col] of [[.178,.005,gold],[.438,.008,ochre],[.489,.006,ruby]])
            halo(V(0,0,s*.41),r,w,col,au,coat);
          const count=seg(12,8);
          for(let i=0;i<count;i++){
            const a=i*tau/count;
            grid(seg(5,3),seg(8,5),(u,t)=>{
              const l=sin(PI*t),angle=a+.113*l+(u*2-1)*l*.168;
              return [along(angle,.189+.234*t,.413*s),mix(i%2?gold:coral,rim,Math.abs(u-.5)),au];
            });
          }
        }
        part(0);
      }
      if(near){
        for(let i=0;i<32;i++){
          const a=tau*i/32;
          bead(along(a,.596,s*.407),.02,.024,i%4?moon:coral,i%4?nacre:crystal);
          if(detail&&i%2===0)bead(along(a,.629,s*.314),.026,.031,lake,crystal);
        }
      }
    }
    if(lod<3){
      for(let i=0;i<16;i++){
        const a=tau*i/16;
        for(const s of [-1,1]){
          sweep(t=>along(a+PI/16*t*s,.645+.059*sin(t*PI),.317*(t*2-1)),
            .0133,gold,au,seg(8,5,3),edge);
        }
        if(near)pearl(along(a+PI/16,.692,0),.041,i%2?moon:lake);
      }
      for(const s of [-1,1]){
        const p=V(s*.596,.358);
        halo(p,.077,.017,gold,au,16);
        if(near)set(V(s*.654,.061,.193),.067,lake,1.033,V(.287,0,-s*.958),up);
      }
    }
    suspension([V(-.591,.411),V(.591,.411)],1.003);
    tassel(V(0,-.677),.616,ruby);
  }
  function harp(){
    // The tapered sound box rests on the lower serpentine bow. Its
    // bridge and upper tuning comb meet every copper string individually.
    const neck=cubic(V(-.56,.302),V(-.411,.964),V(.149,.66),V(.511,.831));
    const board=cubic(V(-.542,-.421),V(-.302,-.843),V(.294,-.897),V(.469,-.756));
    const left=cubic(V(-.531,-.484),V(-.672,-.171),V(-.632,.179),V(-.515,.45));
    const column=cubic(V(.426,-.77),V(.632,-.63),V(.527,.227),V(.511,.857));
    const rail=(path,w,m,c,g)=>{
      sweep(path,w,c,m,arc,tube,6,.044);
      if(near)for(const s of [-1,1]){
        const pos=t=>path(t).add(V(0,0,s*w(t)));
        sweep(pos,.015,g,au,arc,edge);
      }
    };
    rail(board,t=>.107+.057*sin(t*PI),jade,emerald,rim);
    rail(column,t=>.063+.049*(1-t)**3,au,gold,moon);
    rail(left,t=>.041+.038*(1-t)**2,au,gold,rim);
    rail(neck,t=>.069+.023*sin(t*PI),jade,lake,rim);
    const boardAt=t=>board(t).add(V(0,.091+.062*sin(t*PI)));
    const topAt=t=>neck(t).add(V(0,-.061-.039*sin(t*PI)));
    if(near){
      for(const [path,r] of [[boardAt,.021],[topAt,.019]])sweep(path,r,rim,au,arc,edge);
      for(let i=0;i<9;i++){
        const t=(i+.5)/9;
        for(const s of [-1,1]){
          const p=board(t).add(V(0,0,s*(.103+.057*sin(t*PI))));
          bead(p,.041,.052,i%2?moon:coral,i%2?nacre:crystal);
        }
      }
      for(const h of [.19,.28,.71,.829]){
        const p=column(h);
        lathe(p,[[.07,-.022],[.085,-.01],[.085,.01],[.068,.024]],au,tube,rim);
      }
    }
    const N=seg(21,17,12,7);
    for(let i=0;i<N;i++){
      const u=(i+.5)/N;
      const t=.107+u*.825;
      const q=boardAt(t);
      let lo=.018,hi=.982;
      for(let j=0;j<13;j++){
        const mid=(lo+hi)*.5;
        if(topAt(mid).x<q.x)lo=mid;else hi=mid;
      }
      const p=topAt(.5*(lo+hi));
      string(q,p,i,N);
      if(near){
        bead(q,.016,.024,rim,au);
        const peg=neck(.5*(lo+hi));
        wire(peg.clone().add(V(0,0,-.107)),peg.clone().add(V(0,0,.107)),.013,gold);
        bead(peg.clone().add(V(0,0,.107)),.02,.023,i%3?shell:garnet,nacre);
      }
    }
    // Raised phoenix neck, curved beak, paired eyes, swept crest and
    // individually enamelled feathers growing from the bottom volute.
    const head=V(.478,.917);
    sweep(cubic(V(.532,.704),V(.822,.916),V(.631,1.009),head),
      t=>.104-.046*sin(t*PI),gold,au,seg(20,11,7,4),tube);
    pearl(head,.112,rim,.813,au);
    sweep(cubic(V(.422,.919),V(.326,.923),V(.281,.901),V(.269,.811)),
      t=>.062-.06*t,gold,au,seg(9,6,4),edge);
    for(let i=0;i<3;i++){
      const tip=V(.696+.089*i,1.162-.077*i);
      sweep(cubic(V(.477,.935),V(.574,1.096),tip.clone().add(V(-.076,-.08)),tip),
        t=>.031+.014*sin(t*PI)-.028*t,i===1?coral:rim,i===1?crystal:au,seg(11,7,4),edge);
    }
    if(lod<3)for(const s of [-1,1]){
      const p=V(.437,.932,.091*s);
      set(p,.021,indigo,.872,V(s),up);
      if(near){
        bloom(V(.437,-.719,s*.109),.118,coral,8,V(s),up,lake);
        const n=seg(7,4);
        for(let i=0;i<n;i++){
          const r=i/n;
          const tail=cubic(V(-.449,-.532,s*.092),V(-.692,-.463,s*.127),
            V(-.821+.202*r,-.233,s*.122),V(-.737+.197*r,.294-.54*r,s*.058));
          sweep(tail,t=>.008+.035*sin(t*PI),i%2?lake:rim,i%2?crystal:au,seg(14,9),edge);
        }
      }
    }
    suspension([neck(.27),V(.543,.992)],1.367);
    tassel(V(.406,-.807),.626,ruby);
  }
  function pipa(){
    // The resonator has a shallow convex face and a deep round back,
    // sharing a rolled band. True frets, pegs and a four-string bridge.
    const outline=[[.004,-.962],[.145,-.939],[.257,-.881],[.341,-.773],[.383,-.623],
      [.375,-.454],[.312,-.262],[.221,-.074],[.151,.062],[.101,.218],[.073,.394]];
    const body=lod===3?outline.filter((_,i)=>i%2===0):outline;
    const pos=(s,r,h,u)=>V(r*sin((u-.5)*PI),h,s>0?.056+.062*r*cos((u-.5)*PI):
      -.004-.527*r*cos((u-.5)*PI));
    for(const s of [-1,1]){
      grid(seg(22,14,9,5),body.length-1,(u,t,i,j)=>{
        const [r,h]=body[j];return [pos(s,r,h,u),s>0?mix(moon,blush,.216*t):ruby,s>0?nacre:cinnabar];
      });
      if(s<0&&near){
        bloom(V(0,-.646,-.209),.17,coral,9,V(-1),up,lake);
      }
      const edgeAt=(i,z)=>V(s*body[i][0],body[i][1],z);
      grid(1,body.length-1,(u,t,i,j)=>[edgeAt(j,-.004+.06*u),gold,au]);
      if(near){
        for(let i=0;i<body.length-1;i++)wire(edgeAt(i,.061),edgeAt(i+1,.061),.012,gold);
      }
    }
    box(V(0,.569,-.003),.132,.686,.116,ruby,cinnabar,0,detail?.017:0);
    box(V(0,.287,.063),.126,1.069,.024,emerald,jade);
    box(V(0,-.729,.094),.358,.074,.068,gold,au,0,detail?.014:0);
    if(lod<3){
      for(let i=0;i<seg(20,14,9);i++){
        const t=i/(seg(20,14,9)-1),h=-.389+.991*t**1.41;
        box(V(0,h,.081),.15+.212*(1-t)**2,.013,.019,i%3?gold:rim,au);
      }
      for(const s of [-1,1]){
        const c=cubic(V(s*.219,-.698,.083),V(s*.366,-.612,.091),
          V(s*.223,-.307,.086),V(s*.164,-.177,.084));
        sweep(c,t=>.008+.02*sin(t*PI),ruby,cinnabar,arc,edge);
        if(near){
          sweep(t=>c(t).add(V(s*.024,0,.008)),.009,rim,au,arc,edge);
          set(V(.167*s,-.496,.093),.061,lake,1.691);
          bloom(V(.114*s,-.817,.086),.071,coral,6,xy,up,lake);
        }
      }
    }
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.033;
      string(V(x*1.436,-.721,.132),V(x,.709,.105),i,4);
      const h=.758+.079*i,s=i%2?1:-1;
      wire(V(x,.709,.105),V(s*.073,h,.056),.005);
      wire(V(0,h,.004),V(.169*s,h,.004),.021);
      bead(V(.172*s,h,.005),.042,.031,moon,nacre);
    }
    lathe(V(),[[.066,.639],[.086,.741],[.091,.975],[.073,1.024],[.017,1.103]],au,tube,gold);
    if(near){
      set(V(0,.905,.089),.048,ruby,1.732);
      for(const s of [-1,1])wire(V(.063*s,-.185,.084),V(.063*s,.721,.084),.007);
    }
    suspension([V(0,1.082)],1.283);
    tassel(V(0,-.94),.527,ruby);
  }
  function sheng(){
    const n=17;
    // A complete annular chamber with a separate curved wind pipe.
    lathe(zero,[[.003,-.812],[.148,-.826],[.223,-.809],[.282,-.743],[.315,-.664],
      [.312,-.539],[.266,-.481],[.005,-.481]],jade,coat,emerald,.021,12);
    for(const [h,r] of [[-.786,.256],[-.522,.296],[-.466,.262]])
      lathe(zero,[[r-.026,h-.043],[r+.014,h-.021],[r+.019,h+.014],[r-.023,h+.037]],au,coat,rim);
    const mouth=cubic(V(-.20,-.696),V(-.551,-.648),V(-.544,-.283),V(-.862,-.316));
    sweep(mouth,t=>.035+.054*(1-t)**2,rim,au,arc,tube,6,.052);
    bead(mouth(1),.052,.054,ruby,crystal);
    if(near){
      for(let i=0;i<10;i++){
        const a=tau*i/10;
        set(P(a,.307,-.636),.047,i%2?coral:moon,1.413,P(a+PI/2,1),up);
      }
      for(const t of [.421,.863,.973])pearl(mouth(t),t<.5?.075:.049,lake,1,crystal);
    }
    const pipes=[];
    for(let i=0;i<n;i++){
      const a=tau*(i+.5)/n;
      const r=.209,h=[.323,.433,.528,.612,.731,.824,.938,1.052,1.143,1.038,.927,.813,.717,.619,.498,.379,.277][i];
      const stem=P(a,r),col=[moon,pale,gold,cloud,ice][i%5];
      if(lod===3&&i%2)continue;
      const rows=near?[[.034,-.488],[.037,-.466],[.036,h-.051],[.039,h-.046],
        [.037,h,rim],[.026,h,moon],[.025,h-.067,indigo],[.001,h-.079,emerald]]:
        [[.036,-.488],[.036,h],[.002,h,emerald]];
      lathe(stem,rows,jade,seg(13,8,6,4),col);
      if(near){
        for(const H of [h-.136,h-.042])
          lathe(stem,[[.036,H-.013],[.042,H-.009],[.042,H+.01],[.035,H+.013]],au,seg(10,7),gold);
        const q=P(a,r+.036,.233*h-.272);
        set(q,.019,indigo,1.873,P(a+PI/2,1),up,detail);
      }
      pipes.push(P(a,r,h));
    }
    for(const h of [-.317,.126]){
      if(lod<3){
        ring(V(0,h),.25,.024,rim,au,coat,edge);
        if(near)ring(V(0,h-.039),.25,.014,coral,crystal,coat,edge);
      }
    }
    suspension([pipes[Math.floor(pipes.length*.317)],pipes[Math.floor(pipes.length*.698)]],1.383);
    tassel(V(0,-.811),.463,coral);
  }
  function bell(){
    const edgeN=seg(72,36,20,12),handleTop=V(0,1.045);
    const rows=[[.054,.551],[.284,.463],[.352,.382],[.401,.262],[.433,.024],
      [.465,-.272],[.51,-.461],[.584,-.606],[.635,-.682],[.647,-.743],
      [.621,-.787],[.566,-.773],[.551,-.713],[.447,-.469],[.366,-.133],[.317,.256],
      [.225,.361],[.003,.381]];
    const shape=lod<3?rows:rows.filter((_,i)=>[0,2,5,7,9,11,14,17].includes(i));
    function curve(a,r,h){
      const scallop=.037*Math.cos(a*8)*Math.max(0,-h/.7);
      return P(a,r+.006*Math.sin(a*16),h+scallop);
    }
    grid(edgeN,shape.length-1,(u,t,i,j)=>{
      const [r,h]=shape[j];
      return [curve(u*tau,r,h),t>.64?ochre:mix(gold,rim,.203+.253*cos(24*h)),au];
    },true);
    if(lod<3){
      for(const [r,h,w,c] of [[.408,.238,.023,rim],[.45,-.104,.017,coral],[.486,-.351,.026,lake],
        [.568,-.562,.022,ochre],[.63,-.671,.024,rim],[.648,-.739,.019,moon]]){
        sweep(t=>curve(t*tau,r,h),w,c,c===lake?jade:au,edgeN,edge);
      }
      for(let i=0;i<8;i++){
        const a=tau*i/8,x=P(a+PI/2,1);
        set(P(a,.435,.044),.081,i%2?ruby:lake,1.415,x,up);
        if(near){
          for(const s of [-1,1]){
            const b=a+PI/8*s;
            sweep(t=>P(a+.391*t*s,.449-.033*t,-.088+.256*t-.083*sin(PI*t)),
              .011,rim,au,10,5);
            for(let j=0;j<3;j++)bead(P(b+.096*s,.456+.012*j,-.17-.059*j),.021,.024,rim,au);
          }
          grid(seg(8,5),5,(u,t)=>{
            const b=a+(u*2-1)*.349*sin(PI*t);
            return [curve(b,.494+.097*t-.021*sin(PI*t),-.387-.186*t),mix(emerald,lake,sin(PI*u)),jade];
          });
          bead(P(a,.51,-.468),.031,.042,moon,nacre);
        }
      }
    }
    // The crown of the bell is pierced. Its interior and clapper
    // remain visible from below, even at the long-distance setting.
    for(const s of [-1,1]){
      sweep(cubic(V(0,.466),V(.519*s,.592),V(.269*s,1.021),handleTop),
        t=>.044+.057*(1-t)**2,gold,au,arc,tube,6,.078);
      if(near){
        sweep(cubic(V(.194*s,.598),V(.057*s,.691),V(.092*s,.941),V(.047*s,1.024)),
          .021,rim,au,16,edge);
        set(V(.224*s,.706,.061),.054,ruby);
      }
    }
    wire(V(0,.416),V(0,-.726),.043,ochre);
    part(11);
    pearl(V(0,-.718),.118,coral,1.354,crystal);
    part(0);
    suspension([handleTop],1.248);
    tassel(V(0,-.839),.528,coral);
  }
  function flute(){
    // A jade xiao, open at both ends. The tube is supported by two
    // pierced ligatures; gilt inlays follow the helix of the carved vine.
    lathe(zero,[[.052,-1.128,emerald],[.083,-1.128],[.084,1.105],[.057,1.105],
      [.057,.936,indigo],[.054,-1.106,indigo],[.052,-1.128,emerald]],jade,coat,lake);
    for(const h of [-1.067,-.901,-.741,-.33,.568,.807,1.043]){
      lathe(zero,[[.084,h-.035],[.098,h-.027],[.102,h-.017],[.099,h+.019],
        [.093,h+.028],[.084,h+.034]],au,tube,gold);
      if(near)ring(V(0,h),.102,.008,rim,au,seg(19,12),5);
    }
    for(const h of [-.652,-.497,-.226,-.078,.074,.228,.352,.477]){
      const q=V(0,h,.084);
      set(q,.036,indigo,1.211);
      if(near)halo(V(0,h,.088),.044,.005,gold,au,15,1.248);
    }
    if(near){
      for(const s of [-1,1]){
        sweep(t=>P(s*(1.574+.461*sin(tau*6*t)),.085,-1+2*t),.006,rim,au,seg(113,58),4);
        for(let i=0;i<7;i++){
          const p=P(s*1.786,.089,-.842+.306*i);
          bead(p,.017,.035,i%2?moon:coral,nacre);
        }
      }
      set(V(0,.711,.086),.036,ruby,1.357);
      halo(V(.118,-.76),.084,.013,rim,au,18);
      halo(V(-.116,-.747),.069,.012,rim,au,18);
    }
    tassel(V(.166,-.803),.672,ruby);
    tassel(V(-.159,-.787),.451,gold);
    suspension([V(0,1.077,.084),V(0,1.077,-.084)],1.281);
  }
  [drum,harp,pipa,sheng,bell,flute][index]();
}
