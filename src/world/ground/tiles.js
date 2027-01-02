// 花塼. T0365 gives the gold cords and the seven jewels their clear bounds,
// but no outline. Yuanzhao (T1754, scroll 2) reads them as 金繩七寶互相間錯，
// 如世花塼, like the flower tiles of this world. One square holds one lotus of
// eight petals, and a quarter of the flower that joins four squares.
// Every length is in metres. The pattern is analytic, so nothing is sampled.
const flowerTiles409=(()=>{
  // 金、銀、琉璃、頗梨、車𤦲、赤珠、馬瑙, the order of T0366.
  const jewels=[[1.,.565,.055],[.74,.87,1.],[.025,.22,1.],[.10,.80,.86],[1.,.70,.56],[1.,.085,.20],[.47,.13,.95]];
  const blocks=BLOCKS.length,{front,half,axis,branch}=avenues404;
  const f=v=>v.toFixed(3);
  const shader=`
    uniform vec3 uBerylBase519,uBerylPale519,uBerylTint519,uBerylGlow519,uBerylFar519;
    uniform float uBerylShift519;
    vec3 gem409(float k){
      k=mod(floor(k+.5),7.);
      return ${jewels.map((c,i)=>(i<6?'k<'+(i+.5)+'?':'')+'vec3('+c.map(f).join(',')+')').join(':')};
    }
    // The clear rectangle between the roads that holds p, then whole squares
    // set out from its middle. What is left over is the jewelled border.
    // at: metres from the middle of the square. size: its half extents.
    // id: squares counted from the middle. rim: metres inside the border.
    void field409(vec2 p,out vec2 at,out vec2 size,out vec2 id,out vec2 rim,out float tone){
      vec2 k=floor(p/48.),lo=k*48.+mix(vec2(1.4),vec2(3.2),mod(k,2.)),hi=(k+1.)*48.-mix(vec2(3.2),vec2(1.4),mod(k,2.));
      tone=dot(k,vec2(3.,5.));
      vec2 pool=vec2(0.);float lake=0.;
      for(int i=0;i<${blocks};i++){
        vec2 c=uFrames[i].xy,q=abs(p-c);
        if(max(q.x,q.y)<48.){lo=c-44.8;hi=c+44.8;pool=c;lake=i>=${blocks-2}?0.:1.;tone=dot(floor(c/48.+.5),vec2(3.,5.));}
      }
      if(lake>.5){
        // The bank is 8.8 m wide, too narrow for a square of twelve. A smaller
        // course lines it with whole flowers, nine to a side, one at a corner.
        vec2 q=p-pool,a=abs(q),s=sign(q);
        id=mix(floor(q/8.+.5),s*5.,step(36.,a));
        at=mix(q-8.*floor(q/8.+.5),s*(a-40.4),step(36.,a));
        size=vec2(4.);
        rim=4.-abs(at);
        return;
      }
      if(lo.y<${f(front)}+6.&&p.y>${f(front)})lo.y=${f(front+half)};
      if(p.y<${f(front)}){
        // The precinct is one field, set out from the central seat.
        float side=sign(p.x+.0001),x=abs(p.x);
        size=vec2(6.);
        float z=${f(front-half-2)}-p.y;
        id.y=floor(z/12.)-4.;at.y=-(z-12.*floor(z/12.)-6.);
        if(x<${f(axis)}){
          id.x=floor(p.x/12.+.5);at.x=p.x-12.*id.x;rim.x=138.-x;
        }else{
          // The eastern walk lies between two sets of squares.
          bool beyond=p.x>248.;
          float u=beyond?p.x-252.:x-${f(axis+branch+.8)};
          id.x=side*(floor(u/12.)+(beyond?21.:12.));at.x=side*(u-12.*floor(u/12.)-6.);
          rim.x=u;if(p.x>200.&&!beyond)rim.x=min(u,244.-p.x);
        }
        rim.y=z;tone=0.;
        return;
      }
      vec2 L=hi-lo,n=floor((L-2.6)/12.2+.5),s=min((L-2.6)/n,vec2(12.8)),q=p-.5*(lo+hi);
      vec2 g=q/s+.5*n,j=clamp(floor(g),vec2(0.),n-1.);
      at=(g-j-.5)*s;size=.5*s;id=j-.5*(n-1.);
      rim=.5*n*s-abs(q);
    }
    // A round shoulder that narrows to the heart, exact distance.
    float drop409(vec2 q,float h,float r0,float r1){
      q.y=abs(q.y);
      float b=(r0-r1)/h,a=sqrt(1.-b*b),k=dot(q,vec2(a,-b));
      return k<0.?length(q)-r0:k>a*h?length(q-vec2(h,0.))-r1:dot(q,vec2(b,a))-r0;
    }
    // A pointed lens along x, exact distance.
    float lens409(vec2 q,float a,float b){
      q=abs(q);float d=.5*(a*a/b-b),r=d+b;
      return a*(q.y+d)<d*q.x?length(q-vec2(a,0.)):length(q+vec2(0.,d))-r;
    }
    // The broad lobe runs smoothly into a drawn-out tip, like a lotus petal.
    float leaf409(vec2 q,float r0,float r1,float w){
      float L=r1-r0,x=r1-.105*L-w;
      float body=drop409(q-vec2(r0+.05*L,0.),x-r0-.05*L,.05*L,w);
      float a=.27*L,tip=lens409(q-vec2(r1-a,0.),a,.46*w);
      float k=.15*L,m=max(k-abs(body-tip),0.)/k;
      return min(body,tip)-m*m*k*.25;
    }
    // Turn q into the wedge of the nearest of eight petals. o moves the seam.
    vec2 fold409(vec2 q,float o,out float index){
      float a=atan(q.y,q.x+.000001)*1.27323954+o;
      index=floor(a+.5);
      float t=(a-index)*.78539816;
      return length(q)*vec2(cos(t),sin(t));
    }
    float over409(float d,float aa){return 1.-smoothstep(-aa,aa,d);}
    // A line keeps its true share of the pixel however far away it is, so it
    // thins out instead of growing bright or breaking into dots.
    float line409(float d,float w,float aa){return over409(abs(d)-w,aa)*min(1.,2.*w/max(.0001,aa));}
    // Half the width of a cord is 9 cm. Its edge is as sharp as the pixel.
    // A blue lotus on the blue beryl is cut from a paler stone.
    vec3 bloom409(float k){return abs(mod(floor(k+.5),7.)-2.)<.5?vec3(.17,.60,1.):gem409(k);}
    float rope409(float d,float aa){return line409(d,.09,aa);}
    // Polished gold: warm dark and pale bands from the reflected direction,
    // the same light for every bevel, so that the edges flash as one walks.
    vec3 gilt409(vec3 relief,vec3 V,vec3 lit,float laid){
      vec3 n=normalize(vec3(relief.x,1.,relief.z)*vec3(laid,1.,laid)),r=reflect(-V,n);
      float sky=.5+.5*r.y,warm=.5+.5*dot(r,normalize(uSun403+vec3(0.,.25,0.)));
      float band=smoothstep(.18,.92,.45*sky+.55*warm*warm);
      // R434. The cords in the glass are the same gold as the roads: amber in
      // the turn of the rope, pale where it faces the sky.
      vec3 c=.86*auric411(.16+.5*band+.42*pow(warm,7.)+.16*(1.-laid));
      c*=(.62+.42*dot(lit,vec3(.24,.6,.16)))*(1.+.45*relief.y*laid);
      return c+vec3(1.5,1.32,.92)*(pow(max(dot(r,uSun403),0.),90.)*.8+pow(sat4(1.-abs(r.y-.62)*5.),6.)*.16)*laid;
    }
    // Nacre: a soft body, colour that turns along the limb, and one clear light.
    vec3 nacre409(vec2 q,vec3 V,vec3 lit,float laid){
      q*=min(1.,.985/max(.001,length(q)));
      vec3 n=normalize(vec3(q.x,sqrt(max(.02,1.-dot(q,q))),q.y)),r=reflect(-V,n);
      float limb=1.-sat4(dot(n,V)),day=.5+.5*dot(n,uSun403);
      vec3 body=mix(vec3(.80,.66,.58),vec3(1.02,.95,.85),day*day);
      body+=(.5+.5*cos(vec3(0.,2.2,4.2)+6.*limb+2.*q.x))*.16*limb;
      body=mix(body,vault404(vec3(r.x,abs(r.y)+.02,r.z)),.05+.22*limb*limb);
      body*=.70+.34*dot(lit,vec3(.24,.6,.16));
      return mix(vec3(.90,.84,.80),body,laid)+laid*vec3(1.3,1.22,1.1)*(pow(max(dot(r,uSun403),0.),70.)+.35*pow(max(dot(n,normalize(V+vec3(.3,1.1,-.2))),0.),42.));
    }
    struct Tile409{vec3 jewel;float cut;float gold;float fine;float pearl;float glow;vec2 axis;vec2 ball;vec3 relief;float laid;};
    float px409,lines409,side409;vec3 ink409;vec2 axis409;
    #define AA(d) min(max(fwidth(d)*1.05,.0009),px409*1.4)
    // Set one cut stone over the earlier ones. Its gold hides what it covers.
    void set409(float d,vec3 stone,vec2 toward){
      ink409=mix(ink409,stone,over409(d,AA(d)));
      float behind=max(lines409,-d);
      if(abs(d)<behind)side409=d;
      lines409=min(behind,abs(d));
      if(d<0.)axis409=toward;
    }
    // 退暈: deep at the heart, pale along the edge, and a ridge down the middle.
    vec3 cut409(vec3 c,float d,vec2 q,float w){
      float ridge=q.y/w;
      return c*(mix(1.16,.84,smoothstep(0.,.9*w,-d))+.10*clamp(ridge*9.,-1.,1.))+(.05+.10*c)*exp(-ridge*ridge*46.);
    }
    // Close up a petal is a cut stone. Gold veins run with it and meet at the
    // tip; each strip between them is ground to its own angle.
    vec3 vein409(float d,vec2 q,vec2 at){
      float w=max(abs(q.y)-d,.05),u=abs(q.y)/w,n=floor(u*3.),v=u*3.-n;
      float line=min(min(v,1.-v)*w/3.,-d);
      if(n<.5)line=min((1.-v)*w/3.,-d);
      line=min(line,abs(q.y));
      vec2 along=normalize(at+.0001),across=sign(q.y)*vec2(-along.y,along.x);
      float chip=mod(n,2.)<.5?1.:-1.;
      return vec3(line,(across*(.07-.05*n)+along*.035*chip)*smoothstep(0.,.05,line));
    }
    Tile409 tile409(vec2 p,float near,vec2 look){
      vec2 at,size,id,rim;float tone;
      field409(p,at,size,id,rim,tone);
      vec2 fw=fwidth(p);
      float wide=max(fw.x,fw.y),px=clamp(wide*.62,.0009,2.6);
      px409=px;
      Tile409 o;
      vec2 ring=abs(id);
      // The middle flower, then eight around it: a field is a flower of
      // flowers. Around the central seat the courses spread as lozenges.
      float key=tone+(p.y<${f(front)}?ring.x+ring.y:2.*max(ring.x,ring.y)+(max(ring.x,ring.y)>1.5&&mod(ring.x+ring.y,2.)>.5?1.:0.));
      float h=min(size.x,size.y),r=length(at),R=.94*h,i0;
      vec3 ground=uBerylBase519,flower=bloom409(key),milk=vec3(1.,.95,.90),azure=uBerylPale519,gilt=gem409(0.);
      float clash519=(1.-smoothstep(.16,.48,distance(flower,ground)))*uBerylShift519;
      flower=mix(flower,mix(milk,azure,.42),clash519*.58);
      vec2 a=fold409(at,.5,i0),b=fold409(at,0.,i0);
      vec2 c=abs(at)-size,cc=-c,e=fold409(cc,.5,i0);
      float rc=length(c),Q=.47*h,cord=min(cc.x,cc.y);
      vec2 cw=(c-.0001)*sign(at);
      // From the air only the lotus and the cord of each square are drawn. The
      // small flowers and the petals behind sink back into the beryl.
      float calm=smoothstep(.07,.30,wide);
      ink409=ground*(.88+.16*smoothstep(0.,1.4,cord));lines409=9.;side409=9.;axis409=vec2(0.);
      float main,d;
      vec3 cutting=vec3(9.,0.,0.);
      // --- the flower where four squares meet
      d=leaf409(e,.2*Q,Q,.245*Q);set409(d,cut409(mix(azure,ground*1.12,.62*calm),d,e,.245*Q),vec2(0.));
      if(d<0.)cutting=vein409(d,e,cw);
      d=rc-.27*Q;set409(d,gem409(5.),vec2(0.));if(d<0.)cutting=vec3(9.,0.,0.);
      float faint=lines409;
      // --- the lotus: eight petals behind, eight in front, eight at the heart
      d=leaf409(b,.40*R,R,.19*R);set409(d,cut409(mix(gem409(1.),azure,.45),d,b,.19*R),vec2(0.));
      if(d<0.)cutting=vein409(d,b,at);
      faint=min(max(faint,-d),abs(d));
      main=leaf409(a,.19*R,.93*R,.232*R);set409(main,cut409(flower,main,a,.232*R),vec2(0.));
      if(main<0.)cutting=vein409(main,a,at);
      d=leaf409(b,.12*R,.56*R,.128*R);set409(d,cut409(mix(flower,milk,.45),d,b,.128*R),vec2(0.));
      if(d<0.)cutting=vein409(d,b,at);
      // The seed pod: eight pearls around one.
      d=r-.19*R;set409(d,gilt*1.1,vec2(0.));if(d<0.)cutting=vec3(9.,0.,0.);
      float turnS=floor(atan(at.y,at.x+.000001)*1.27323954+.5)*.78539816;
      vec2 seat=at-.125*R*vec2(cos(turnS),sin(turnS));
      float inner=step(r,.079*R),grown=mix(.030,.050,inner)*R;
      if(inner>.5)seat=at;
      o.ball=seat/grown;
      float pearls=length(seat)-grown;
      vec3 ink=ink409;float lines=lines409;
      axis409=cutting.yz;
      faint=max(faint,-main);
      float ak=AA(cord),gold=line409(lines,.030,AA(lines))*mix(1.,.55,calm);
      if(faint<=lines+.0001)gold*=1.-calm;
      gold=max(gold,rope409(cord,ak));
      // Fine work, in the order it appears as one walks up: veins, a string
      // of pearls beside the cord, then a second thread inside each outline.
      float mid=near*(1.-smoothstep(.035,.09,px)),close=near*(1.-smoothstep(.008,.022,px));
      // A string of pearls finer than the pixel would break into dashes.
      float strung=near*(1.-smoothstep(.016,.040,px));
      bool first=cc.x<cc.y;
      vec2 string=vec2((first?at.x:at.y),mod((first?at.y:at.x)+.125,.25)-.125);
      string.x-=sign(string.x)*((first?size.x:size.y)-.165);
      float beads=length(string)-.040;
      if(rc<1.06*Q)beads=9.;
      if(beads<.04)o.ball=(first?string:string.yx)/.040;
      // Each pearl sits in a gold ring, so none of them floats on the glass.
      float cup=min(pearls-.011*(1.+inner),9.),collar=beads-.007;
      gold=max(gold,max(line409(cup,.018+.012*inner,px),strung*line409(collar,.008,px)));
      if(abs(cup)<.05)side409=cup;
      float hem=cutting.x>8.?9.:lines-.085;
      o.fine=max(mid*.5*line409(cutting.x,.0050,px),.85*close*line409(hem,.0055,px));
      // On the open beryl, a net of threads with a floret at each knot.
      if(cutting.x>8.&&cord>.42&&d>0.&&rc>.27*Q){
        vec2 k=vec2(at.x+at.y,at.x-at.y)*.70710678/.62,g=abs(fract(k)-.5)*.62;
        float net=min(g.x,g.y),knot=length(g);
        float t=atan(g.y,g.x);
        float floret=abs(knot-.052-.018*cos(8.*t));
        net=knot<.07?9.:net;
        o.fine=max(o.fine,close*max(.62*line409(net,.0036,px),line409(floret,.0062,px))*smoothstep(.12,.3,lines));
      }
      o.pearl=max(strung*(1.-smoothstep(-px,px,beads)),1.-smoothstep(-px,px,pearls));
      // Light held inside the stone: the same outline seen a hand below the
      // surface, sliding under the gold as the eye moves.
      o.glow=0.;
      if(near>.01&&main<0.&&cutting.x<8.){
        vec2 deep=fold409(at-look*.34,.5,i0);
        float dd=leaf409(deep,.19*R,.93*R,.232*R);
        o.glow=mid*(exp(-abs(dd+.30)*9.)*.30+.16*exp(-abs(deep.y)*5.)*smoothstep(0.,1.,-dd));
      }
      vec3 mean=flower*.42+ground*.30+azure*.14+mix(flower,milk,.5)*.08+gilt*.06;
      mean=mix(mean,uBerylFar519,smoothstep(4.,11.,wide));
      float far=smoothstep(1.,3.2,wide);
      float graze=clamp(length(look)*.42,0.,.35);
      float harmonize=smoothstep(.24,1.05,wide*(1.+graze))*.46;
      ink=mix(ink,mix(mean,ground*1.06,.35),harmonize);
      ink=mix(ink,mean,far);
      gold*=1.-.7*far;o.pearl*=1.-far;
      o.cut=min(lines,cord);
      // Relief of the gold. An outline is a bar with chamfered shoulders, and
      // 金繩 is two strands laid together, round across and turning along.
      o.laid=1.-smoothstep(.008,.032,px);
      vec2 dx=dFdx(p),dy=dFdy(p),slant=vec2(dFdx(side409),dFdy(side409));
      float area=dx.x*dy.y-dx.y*dy.x;
      vec2 grade=vec2(slant.x*dy.y-slant.y*dx.y,slant.y*dx.x-slant.x*dy.x)/(abs(area)<1e-9?1e-9:area);
      grade/=max(1.,length(grade));
      float bar=clamp(side409/.030,-1.,1.);
      o.relief=vec3(grade*sign(bar)*smoothstep(.30,.95,abs(bar))*1.15,0.).xzy;
      if(cord<.105){
        float s1=first?sign(at.x):sign(at.y),lift=clamp((first?abs(at.x)-size.x:abs(at.y)-size.y)/.09,-1.,1.)*s1;
        // Signed across the whole cord, so both neighbours draw one rope.
        float run=(first?at.y:at.x)*4.6+lift*s1*0.+lift*.52,ply=fract(run)-.5;
        vec2 over=vec2(lift*.95+ply*1.25,ply*1.1);
        o.relief=vec3(first?over:over.yx,1.-.55*smoothstep(.34,.5,abs(ply))).xzy;
        o.relief.y-=1.;
      }
      // --- the border: seven jewels to the length of one square
      float edge=min(rim.x,rim.y);
      if(edge<0.){
        bool alongY=rim.x<rim.y;
        float u=alongY?at.y:at.x,sz=alongY?size.y:size.x,run=alongY?id.y:id.x;
        float w=2.*sz/7.,v=(u+sz)/w,n=floor(v),x=(v-n-.5)*w;
        // The width of the border follows from where the road begins.
        float ab=clamp(wide*.5,.0009,1.2),rad=min(.40*w,.42);
        float bead=length(vec2(x,edge+.62))-rad;
        if(max(rim.x,rim.y)<0.){n=3.;bead=length(rim+.62)-rad;}
        vec3 stone=gem409(run<-.1?6.-n:n);
        ink=mix(ground,stone*mix(1.15,.85,smoothstep(0.,rad,-bead)),over409(bead,ab));
        ink=mix(ink,mean,smoothstep(.5,1.4,ab));
        // The setting of each jewel is a round bezel.
        vec2 out2=max(rim.x,rim.y)<0.?sign(at)*(rim+.62)*-1.:alongY?vec2(-sign(at.x)*(edge+.62),x):vec2(x,-sign(at.y)*(edge+.62));
        o.relief=vec3(normalize(out2+.0001)*clamp(bead/.03,-1.,1.),0.).xzy;
        o.laid=1.-smoothstep(.012,.06,ab);
        o.cut=min(abs(bead),-edge);
        gold=max(line409(bead,.026,ab),max(rope409(edge,ab),line409(edge+1.24,.035,ab)*(1.-calm)));
        o.fine=0.;o.pearl=0.;o.glow=0.;
        axis409=vec2(0.);
      }else{
        gold=max(gold,rope409(edge,ak));
      }
      o.axis=.5*axis409;
      o.jewel=ink;o.gold=gold;
      return o;
    }
  `;
  return {shader,jewels};
})();
