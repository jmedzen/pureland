// The five leaves rise from a curved lentil-shaped band supported by a
// single coiled knot. Every setting is modelled through to its reverse.
// A flight can be approached from the back, side or from below.
function pilgrimCrown404(f,comb){
  const {V,P,PI,tau,sin,cos,g,hue:c,oval,grid,seg,part,mix,path,sweep,ellipsoid,lathe,ring,
    smooth,clamp,hair,au,nacre,florets,chain,jewel,h,nr,far,gem}=f;
  const {abs,pow}=Math;
  // Combed waves run from the swept hairline to the knot and nape.
  part(4);
  const top=V(0,.916,-.033);
  const bun=(a,t,offs=0)=>{
    const theta=a+.938*t-.11*sin(PI*t*2);
    const b=(t*.999+.0005)*PI;
    const r=.068*(1.012+.18*cos(PI*t*2.5)+.035*cos(26*a)+.026*cos(52*a))*(sin(b)**.53)+offs;
    return V(sin(theta)*r,.053-.076*cos(b),cos(theta)*r*.911+.021*cos(b)).add(top);
  };
  grid(seg(166,65,27,12),seg(48,25,12,6),(u,t)=>[bun(tau*u,t),mix('111431','233573',.154+.422*sin(PI*u*26)**2),hair],true);
  if(nr){
    const n=seg(39,17);
    for(let j=0;j<n;j++)sweep(t=>bun(j*tau/n,.124+.863*t,.0004),
      t=>.00016+.00139*sin(PI*t)**.5,j%3?'232d5b':'342b52',hair,seg(36,15),5);
  }
  for(const s of [-1,1]){
    // A long lock tucks into the stole at the shoulder. A second lock fans
    // over the back. Both start on the same skin-tight swept hairline.
    for(let j=0;j<(nr?3:1);j++){
      const waving=path([comb(s*(1.31+.097*j),.17),[s*.104,.819,-.041-j*.013],
        [s*(.107-.006*j),.732,-.069-.01*j],[s*(.085-.006*j),.672,-.061-.014*j],
        [s*(.092+.011*j),.628,-.051-.038*j],[s*(.123+.006*j),.61,.008-.068*j],
        [s*(.129-.009*j),.559,.086-.074*j]]);
      sweep(waving,t=>.014*(1-.968*t*t),j?'162248':'171a39',hair,seg(48,26,12,5),seg(12,8,5,4),5,.115);
    }
  }
  part(5);
  // Finial and chased hoops round the chignon.
  for(const [r,y] of [[.059,.943],[.058,.954],[.049,1.017]]){
    ring(V(0,y,y>1?-.051:-.029),r,.0034,c.sun,au,seg(69,32,16,9),seg(7,5,4,3));
  }
  lathe(V(0,1.03,-.052),[[.022,-.012],[.024,-.001],[.018,.009],[.013,.011],[.013,.016],[.005,.018]],au,seg(45,21,12,6),c.gold,.084,8);
  ellipsoid(V(0,1.063,-.051),.012,.02,c.ruby,gem,seg(19,12,8,5),seg(12,7,4,3));
  const belt=(a,t)=>V(sin(a)*(.11+.006*t),.838+.036*t+.035*cos(a)-.007*g(abs(a),.27),cos(a)*(.131-.005*t)-.001);
  grid(seg(126,53,28,12),seg(10,5,3,1),(u,t)=>[belt((u-.5)*tau,t),mix('932633','dc4241',t),f.lace],true);
  for(const v of [0,1])sweep(u=>belt((u-.5)*tau,v),.00355,c.sun,au,seg(111,48,27,12),seg(8,6,4,3));
  if(nr)chain(t=>belt((t-.5)*tau,.511).add(P(tau*(t-.5),.003)),seg(90,49),.00368,c.pearl,nacre,4);
  // Petal-shaped repoussé plates. Four concave lobes transition into a
  // slender flame above each gem. The metal does not close the inner arches.
  for(let j=-2;j<=2;j++){
    const a=j*.61,r=1-abs(j)*.128;
    const at=(x,y,z)=>{
      const depth=.119-.017*y+.027*y*y+.011*cos(y*PI)+z*r;
      return V(sin(a)*depth+cos(a)*x*r,.893+.138*y*r+.016*cos(a)-.024*abs(j),
        cos(a)*depth-sin(a)*x*r-.006);
    };
    const plate=(u,t,d=0)=>{
      const w=(.038+.008*cos(t*PI*4.4))*(.047+sin(PI*(.013+.986*t))**.716);
      return at((u*2-1)*w,t-.092,.004+.003*sin(PI*u)+.004*sin(3*PI*u)+d);
    };
    grid(seg(17,9,5,2),seg(42,22,10,6),(u,t)=>[plate(u,t),mix('b96317',c.sun,.41+.48*sin(PI*u)),au]);
    const line=(p,w,col=c.fine,n=seg(29,14,7))=>sweep(p,w,col,au,n,seg(7,5,3));
    if(!far){
      for(const s of [-1,1]){
        line(t=>plate(s<0?0:1,t,.001),.0023);
        if(!nr)continue;
        line(t=>at(s*.031*sin(PI*t)*(.81+.19*cos(t*3*PI)),.031+t*.619,.012),.00214);
        line(t=>at(s*(.015+.011*sin(tau*t))*(1.02-.25*t),.681-.171*t+.056*cos(tau*t),.013),.00162);
        line(t=>at(s*(.008+.004*sin(tau*t)),.061+.087*t+.042*cos(tau*t),.013),.00164,c.sun,17);
      }
    }
    if(nr||!j){
      const col=['13cdc2','b81447','07c6c3','b81447','13cdc2'][j+2];
      const gemPoint=(u,t)=>{
        const b=PI*(.0004+.9992*t);
        return at(sin(tau*u)*.0134*sin(b),.306-.143*cos(b),.014+cos(tau*u)*.012*sin(b));
      };
      grid(seg(14,10,6,5),seg(10,7,5,4),(u,t)=>[gemPoint(u,t),col,gem],true);
      if(nr){
        line(t=>at(.0143*sin(tau*t),.306-.15*cos(tau*t),.015),.00183);
        for(let k=0;k<14;k++)ellipsoid(at(.0181*sin(k*tau/14),.306-.183*cos(k*tau/14),.015),.00216*r,.00216*r,c.ivory,nacre,7,4);
        ellipsoid(at(0,.789,.008),.0042,.0076,c.ruby,gem,9,5);
      }
    }
  }
  // Chains suspended from the two side florets, separate from the ear pendants.
  for(const s of [-1,1]){
    const q=V(s*.119,.833,.035);
    if(nr)florets(q,.027,12,c.sun,'13bfc0',s*.125);
    else ellipsoid(q,.021,.021,c.gold,au,8,4);
    if(far)continue;
    const back=t=>V(s*(.121+.009*sin(t*PI)),.841-.038*t-.036*sin(t*PI),.034-.104*t);
    sweep(back,.00143,c.sun,au,seg(26,14,9),5);
    if(nr)chain(back,17,.00317,c.ivory,nacre,4);
    for(let j=0;j<(nr?3:1);j++){
      const at=t=>V(s*(.136+.011*j+.003*sin(PI*t)),.829-(.156-.024*j)*t,.029-.014*j+.004*t);
      sweep(at,.00142,c.sun,au,6,4);
      if(nr)chain(at,19-j*3,.00331,c.ivory,nacre,5);
      const p=at(1);
      ellipsoid(p,.0046,.005,c.sun,au,10,4);
      ellipsoid(p.clone().add(V(0,-.015,0)),.0057,.0123,j%2?c.ruby:c.teal,gem,9,6);
    }
  }
  if(nr){
    const q=V(0,.865,.139);
    jewel(q,.0078,.0118,.006,c.ruby);
    for(const s of [-1,1]){
      const fil=t=>V(s*.114*sin(t*1.423),.874-.018*sin(t*PI)-.009*t,.135*cos(t*1.423));
      sweep(fil,.0014,c.sun,au,seg(35,19),5);
      chain(fil,23,.00287,c.ivory,nacre,4);
    }
  }
}

// The leading edge of the diadem and the bottom of the chin are the two
// vertical datums. h is measured down the face. The horizontal sections
// describe the whole skull, including the underside of the mandible.
function pilgrimVisage404(f){
  const {V,PI,tau,cos,sin,g,hue:c,oval,profile,grid,seg,part,mix,path,sweep,ellipsoid,
    smooth,clamp,skin,lip,eye,au,nacre,florets,jewel,nr,far}=f;
  const {abs,max,sqrt}=Math;
  const H=.782,R=.106,Z=.012,forehead=.866,height=.204;
  const sections=profile([
    [-.161,.002,-.087,-.085],[-.146,.342,-.098,.291],[-.109,.617,-.118,.656],
    [-.052,.821,-.145,.927],[.033,.914,-.151,1.037],[.158,.946,-.16,1.068],
    [.295,.949,-.166,1.025],[.416,.936,-.168,.983],[.526,.924,-.152,.999],
    [.651,.881,-.109,.983],[.742,.815,-.053,.96],[.806,.74,.025,.951],
    [.866,.641,.136,.926],[.916,.517,.252,.926],[.96,.364,.396,.884],
    [.989,.202,.51,.789],[1,.002,.632,.635]
  ]);
  const shape=y=>sections((forehead-H-y*R)/height);
  // Turning planes of the glabella and the inner arch flow into a narrow
  // straight bridge. The lid has a full dome above the fine palpebral line.
  const arch=u=>.252-.077*(1-Math.exp(-max(0,u-.076)*4.33))+.059*g(u-.861,.202);
  const line=t=>.403+.0103*sin(PI*t)**1.216-.002*t-.011*t*t;
  const mouth=x=>.771-.014*x*x+.004*g(x,.212)-.003*g(abs(x)-.394,.211);
  function relief(x,h){
    const u=abs(x),t=clamp((u-.154)/.467),d=h-line(t),m=clamp(u/.262);
    const orbit=g(u-.404,.309),crest=arch(u);
    const cheek=.078*g(u-.513,.393)*g(h-.546,.186)+.048*g(u-.642,.367)*g(h-.708,.213);
    let z=cheek-.032*g(u-.787,.132)*g(h-.345,.123);
    z+=.056*g(u-.318,.448)*g(h-crest,.048)+.042*g(u,.346)*g(h-.205,.116)
      -.042*orbit*g(h-crest-.071,.063)-.039*g(u-.157,.093)*g(h-.379,.106)
      +.081*g(u-.385,.226)*g(d+.051,.058)+.014*g(u-.404,.212)*g(d-.021,.027)
      -.013*g(u-.401,.201)*g(d,.013)-.019*g(u-.373,.287)*g(d-.061,.036);
    // Separate the wings and the columella by cutting back into the same
    // underlying surface. Only the inside of the nostril changes colour.
    const along=smooth(.279,.622,h);
    const width=.088+.046*g(h-.294,.071)+.03*g(h-.572,.085);
    const keel=(.058+.141*along)*smooth(.163,.32,h)*smooth(.684,.59,h);
    z+=keel*g(u,width)+.032*g(u,.137)*g(h-.616,.045)
      +.068*g(u-.123,.07)*g(h-.635,.037)+.042*g(u,.057)*g(h-.661,.036)
      -.025*g(u-.115,.044)*g(h-.667+.069*u,.014)
      -.016*g(u-.207,.035)*g(h-.645,.036)
      -.015*g(u,.037)*g(h-.712,.028)+.022*g(u-.051,.045)*g(h-.719,.036);
    // An arched upper lip, cushion under the seam and the small concavity
    // beneath it are carved into the head. Both stay in profile at 90°.
    const seam=mouth(m),fade=smooth(.29,.129,u);
    z+=.052*g(u,.306)*g(h-.766,.075)-.032*g(u-.258,.038)*g(h-.761,.022)
      +fade*(.059*g(h-seam+.019,.019)+.067*g(h-seam-.023,.023)
        -.023*g(h-seam,.008))-.017*g(u,.214)*g(h-.849,.028)
      +.053*g(u,.312)*g(h-.925,.066);
    return z;
  }
  function point(x,h,off=0){
    const [w,m,b]=sections(h),q=sqrt(max(0,1-(x/w)**2));
    const full=q*(1+(.093+.086*g(h-.572,.247))*(1-q));
    const p=m+full*(b-m)+relief(x,h)*smooth(.04,.411,q)+off;
    // A convex cornea embedded in the orbital volume. The exposed
    // part and both eyelid rims use the same sagitta, so an oblique
    // view never slides one contour over another.
    const u=abs(x),a=clamp((u-.154)/.467),l=h-line(a);
    const r=R*u-.0285,v=height*(h-.409);
    const shell=.0738+sqrt(max(.00009,.0451**2-r*r-v*v));
    const soft=smooth(.113,.248,u)*smooth(.621,.538,u)*smooth(.093,.018,abs(l))*.79;
    const z=Z+R*(p-off),lid=.0022*g(l+.044,.037)+.0006*g(l-.031,.022);
    return V(R*x,forehead-height*h,z+(shell+lid-z)*soft+R*off);
  }
  function ivory(x,h){
    const u=abs(x),d=h-line(clamp((u-.154)/.467));
    let col=mix('dcab81','ffe7c7',.55+.321*g(u,.923)*g(h-.339,.527));
    col=mix(col,'e37b60',.132*g(u-.558,.297)*g(h-.578,.144)+.067*g(u,.184)*g(h-.627,.073));
    col=mix(col,'9e6449',.136*g(u-.373,.248)*g(d+.028,.057)+.222*g(h-.658,.016)*g(u-.113,.087));
    return mix(col,'ffebd5',.175*g(d-.047,.063)*g(u-.423,.268));
  }
  part(1);
  grid(seg(303,144,59,21),seg(235,101,46,16),(u,v)=>{
    const b=(u-.5)*tau,a=b-.57*sin(b);
    const h=1-1.161*(v-.144*sin(PI*v)),[w,m]=sections(h);
    const x=w*sin(a),q=cos(a);
    const p=q>0?point(x,h):V(R*x,forehead-height*h,Z+R*(m+q*1.03*w));
    return [p,ivory(x,h),skin];
  },true);
  part(2);
  if(!far){
    for(const s of [1,-1])grid(seg(79,39,16),seg(16,9,4),(u,t)=>{
      const x=(s>0?u:1-u)*2-1,w=.262*x,b=max(0,1-x*x)**.812;
      const height=s>0?.035+.016*g(abs(x)-.32,.278):.05-.005*abs(x);
      const h=mouth(x)-s*height*b*t;
      const pigment=mix('823929',s>0?'ba5b44':'dd8061',smooth(.03,.544,t));
      const col=mix(pigment,ivory(w,h),smooth(.602,1,t)*.95);
      return [point(w,h,.004+.012*b*(1-t*t)),col,lip];
    });
    sweep(t=>point(.524*(t-.5),mouth(2*t-1),.018*sin(PI*t)**.5+.003),
      t=>.00009+.00066*sin(PI*t)**.529,'713729',eye,seg(61,26,11),5);
  }
  for(const s of [-1,1]){
    pilgrimEye404(f,s,point,line,ivory);
    if(far)continue;
    grid(seg(27,14,7),seg(8,4,2),(u,v)=>{
      const t=s<0?1-u:u,x=.048+.134*t;
      const h=.673-.121*x-.007*sin(PI*t)+(.013-.019*v)*sin(PI*t)**.631;
      const col=mix('713b2e',ivory(x,h),1-.955*sin(PI*t)**.42*sin(PI*v)**.38);
      return [point(x*s,h,.005),col,lip];
    });
    // Diffuse the pigment over the crest of the brow. There is no opaque
    // outline at either end, including where the ridge meets the bridge.
    grid(seg(61,34,15),seg(12,6,3),(u,v)=>{
      const t=s>0?u:1-u,x=.103+.694*t,b=sin(PI*t)**.558;
      const h=arch(x)-.004-.007*t*t-(v-.51)*(.035-.026*t)*b;
      const a=smooth(-.024,.119,t)*smooth(1.031,.906,t);
      const ink=mix('20131e','492222',.79*(2*v-1)**2);
      return [point(s*x,h,.005+.006*sin(PI*v)*b),
        mix(ivory(x,h),ink,(.274+.723*a)*(.446+.55*sin(PI*v)**.19)),eye];
    });
  }
  if(!far){
    const urna=point(0,.166,.013);
    ellipsoid(urna,.00369,.00373,c.ivory,nacre,seg(21,11,7),seg(15,9,5));
    if(nr)sweep(t=>urna.clone().add(V(.00386*sin(t*tau),.00392*cos(t*tau),.00028)),.00057,c.sun,au,31,6);
  }
  part(3);
  for(const s of [1,-1]){
    // The long pierced lobe is a loop, rather than a closed plate.
    const ear=(x,y,d=0)=>V(s*(.094+.018*x+.004*y),.752+.054*y,.001+.016*d-.007*x);
    grid(seg(42,22,11,7),seg(19,12,6,4),(u,t)=>{
      const a=tau*u,phi=(t*.999+.0005)*PI,y=-cos(phi);
      const x=s*sin(a)*sin(phi)*(1+.18*y+.12*g(y+.74,.25)),d=cos(a)*sin(phi)*(1-.55*g(x,.59)*g(y-.278,.542));
      return [ear(x,y,d),mix('efb37d','c06c43',.486*g(y-.233,.574)*g(x,.546)),skin];
    },true);
    if(!far){
      sweep(t=>ear(.086+.489*sin(t*tau),-1.01-.824*cos(t*tau),.041),t=>.00425+.00166*sin(PI*t),c.clay,skin,seg(47,27,13),7);
    }
    if(!nr)continue;
    for(const j of [0,1]){
      const points=j?[[.04,-.48,.768],[.44,.05,.73],[.16,.476,.7],[-.4,.54,.575]]:
        [[-.15,-.762,.71],[.574,-.42,.69],[.972,.21,.52],[.705,.788,.553],[.144,.906,.49],[-.59,.586,.82],[-.51,.18,.91]];
      sweep(path(points.map(p=>ear(...p))),t=>.00154+.0027*sin(PI*t)**.6,'ffc792',skin,seg(32,19),7);
    }
    oval(ear(-.26,-.148,.714),.005,.009,.006,'ffcb90',skin);
    const anchor=ear(.21,-.756,.859);
    florets(anchor,.0113,8,c.ivory,c.ruby);
    sweep(t=>anchor.clone().add(V(.0082*sin(t*tau),-.021-.024*cos(t*tau),.003)),.00141,c.sun,au,25,5);
    const drop=anchor.clone().add(V(0,-.046,.003));
    ellipsoid(drop,.0058,.008,c.pearl,nacre);
    jewel(drop.clone().add(V(0,-.018,.001)),.0067,.012,.009,c.teal);
  }
  devaHair404(f,{H,R,Z,point,shape,adult:true});
}

// Rolled upper margin over the cornea. The limbus is partly hidden at the
// top. The curved inner and outer canthi taper into the surrounding skin.
function pilgrimEye404(f,s,point,line,ivory){
  const {V,sin,PI,grid,seg,sweep,mix,nr,far,eye,skin}=f;
  const lens=23;
  const x=t=>s*(.154+.467*t);
  const open=t=>Math.pow(Math.max(.00001,sin(PI*t)),.869)*(1.08-.187*t);
  const slit=(t,v)=>line(t)+(.024-.05*v)*open(t);
  const globe=(t,v)=>point(x(t),slit(t,v),.0042+.0058*open(t)*sin(PI*v));
  const n=seg(73,39,19,8);
  grid(n,seg(16,9,5,3),(u,v)=>{
    const t=s>0?u:1-u;
    return [globe(t,v),'ffebd2',lens,0,t,v];
  });
  if(far)return;
  for(const top of [0,1]){
    const rim=(t,v)=>{
      const b=open(t)**.657;
      const h=slit(t,top)+(top?-.044:.032)*b*v;
      return point(x(t),h,.0028+.006*b*(1-v)+.003*b*sin(PI*v));
    };
    grid(n,seg(13,7,4),(u,v)=>{
      const t=(s>0)===!!top?u:1-u;
      const h=slit(t,top)+(top?-.044:.032)*v;
      const hue=mix(top?'ab6649':'bf805d',ivory(x(t),h),v**.651);
      return [rim(t,v),hue,skin];
    });
    grid(n,seg(8,5,3),(u,v)=>{
      const t=(s>0)===!!top?u:1-u,b=open(t)**.561;
      const p=rim(t,0);
      p.y+=(top?.00217:-.00071)*b*(v-.241);
      p.z+=.00047*b+.00014;
      return [p,top?mix('2b1821','643529',v**2):mix('6e4032','ba7a57',v),eye];
    });
    if(!nr)continue;
    if(top){
      // Soft fold above the lash edge. Fine taper beyond both corners.
      sweep(t=>rim(.012+.982*t,.348).add(V(0,0,.00023)),
        t=>.00007+.00034*sin(PI*t)**.6,'a16a4d',skin,seg(55,28),5);
      for(const side of [-1,1]){
        const pt=(u,v)=>{
          const t=side>0?1-.088*(1-u):.049*(1-u);
          const a=x(t)+s*side*.052*u*u;
          const h=slit(t,1)-side*.014*u*u-(v-.32)*.0056*(1-u*u);
          return point(a,h,.012-.008*u);
        };
        grid(12,4,(u,v)=>[pt(u,v),mix('452522','af7151',u*u),eye]);
      }
    }else sweep(t=>rim(t,.231).add(V(0,0,.00023)),
      t=>.000034+.000187*sin(PI*t),'ffe0be',skin,seg(53,26),4);
  }
}
