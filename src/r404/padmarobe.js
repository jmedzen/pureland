// Standing drapery is fitted to the two sets of elevations in the same
// coordinates as the wrists. Each bias-cut band is a continuous surface.
// No mirrored flats are used on the reverse side.
function padmaRobe404(f){
  const {U,P,C,wire,curve,orb,stone,pearls,blue}=f.padma;
  const {V,PI,tau,sin,cos,seg,profile,g,part,grid,au,nacre,mix,skin,satin,lace,h,nr,far,smooth,hue,clamp}=f;
  const {abs,max,min,sqrt,pow}=Math;
  const cloud=blue?'fffbee':'fff2da',shade=blue?'b6aada':'dd9c85';
  const dusk=blue?'696194':'ac4b4e',robe=blue?'fcf8f3':'fb9c80';
  const bright=blue?'b5e4ed':'d7e6bf',tie=blue?'3478ad':'c7443d';
  const pearl=blue?'ffedcf':'f4ddae';
  const border=blue?'94a0ce':'fac37b';
  const bandY=blue?694:700;

  const {front,frame,throat}=f.padma;
  // The silk under-robe has a different neckline and different weave for
  // each walker. Gather the bodice radially into the waist clasp.
  part(6);
  const breast=(a,v)=>{
    const c=cos(a),s=sin(a),fold=sin(a*11+v*1.3),k=pow(max(c,0),3);
    const y=(blue?571+49*k-5.84*cos(a*8)*k:523+77*k-51*s*c);
    const j=y+(bandY+9-y)*v;
    const p=throat(a,j),wave=cos(a*8.17+.8*sin(v*3)+.921*cos(a*3));
    const l=blue?4.1*wave+1.68*fold:5.2*sin(v*13+3.85*sin(a)+3.17*c)+1.5*wave;
    const d=8.46+(1-.31*v)*l+5.8*smooth(0,-.4,c);
    p.x+=s*d*U;p.z+=c*d*U;
    return p;
  };
  grid(seg(104,60,28,14),seg(30,17,9,5),(u,v)=>{
    const a=(u-.5)*tau,k=sin(a*8.17+.8*sin(v*3)+.921*cos(a*3));
    return [breast(a,v),mix(shade,cloud,.812+.115*k),satin];
  },true);
  wire(t=>breast((t-.5)*tau,0),1.37,blue?'e2d8ea':C.pale,satin,seg(116,55,27,15),5);

  // The lower robe gathers high on the hip. A second and (on the coral
  // figure) third shell each have their own scallops, hems and length.
  const lower=profile([[669,70.92,59.2,57.4,3.43],[709,79.8,66.89,65.4,1.11],
    [783,102.16,78.67,91.55,-2.81],[850,109.2,83,97.03,-4.17],[955,109.74,84.2,97.87,-3.19],
    [1090,113.79,86.61,94.87,-.91],[1214,120.12,90.73,101.88,-2.36],
    [1320,133.51,97.13,114.39,-1.66],[1381,155,103,121.71,-2.79],[1413,166,113.9,136.5,-4.33]]);
  function hem(layer,a){
    const b=abs(a),s=cos(a),k=sin(PI*.5*s);
    if(layer===2)return (blue?1097:1061)+(blue?55:36)*g(b,.456)-29*g(b-.812,.39)+
      (blue?21:13)*g(b-1.735,.357)+38*g(b-PI,.619)+8.44*cos(a*6)+6.71*sin(5*a);
    if(layer===1)return 1252+16.84*cos(6*a)-11*g(b-.47,.249)+11*cos(a*3)+7.37*sin(7*a);
    const opening=g(b-.449,.257);
    return 1400.2+4.91*sin(9*a)+3.16*cos(a*12)+4*g(b-PI,.75)-
      (blue?26:30)*opening+4.4*k;
  }
  function robeAt(layer,a,j,delta=0){
    const b=abs(a),s=sin(a),c=cos(a),[x,z,r,m]=lower(j);
    const t=smooth(679,1030,j),d=smooth(1110,1400,j);
    const amp=2.73+5.86*t+3.97*d;
    const mix1=g(b-.631,.705)+.81*g(b-2.74,.81);
    const vertical=cos(12*a+.52*sin(.0157*j+a)+.36*sin(4*a))+.326*cos(18*a+sin(.013*j+a));
    const knot=(blue?.41:.655)*s+2.3*sin(PI*.004*j);
    const curl=cos(.043*j+4.67*cos(3*a)+.47*sin(a*5)+.42*sin(.016*j));
    const silk=sin(.031*j+7.98*c+.81*cos(3*a)+.29*sin(5*a))*g(min(b,PI-b),.82);
    const wave=vertical*(1-.57*mix1)+.45*curl*mix1+.475*silk;
    const tail=t*(layer===2?8.13:0)+d*6;
    // Flatten and tuck the first folds inside both edges of the sash.
    // They open again below the clasp, including the reverse of the skirt.
    const gather=layer===2?smooth(bandY+59,bandY+13,j):0;
    const radius=delta+layer*(7.89+3.73*t)+amp*wave*(1-.76*gather)-10.75*gather;
    const w=radius+4.7*d*sin(6*a+cos(.021*j))+(layer===2?4*sin(a*6+knot)*t:0);
    const extra=layer===2?(blue?7:5)*t*(.5-.5*c):0;
    return P((x+w+tail)*s,j,m+c*((c>0?z:r)+radius+extra));
  }
  for(const layer of blue?[0,2]:[0,1,2]){
    const top=layer===2?bandY-9:layer?922:blue?854:1106;
    const outline=(a,t,offset=0)=>robeAt(layer,a,top+(hem(layer,a)-top)*t,offset);
    const tint=(a,t)=>{
      const b=abs(a);
      if(blue)return mix('c4b9e0',cloud,.764+.163*cos(12*a+.68*sin(t*7.2))-.144*g(b-1.32,.562));
      if(layer===2)return mix('ffefc7',robe,smooth(.65,1.27,b));
      return layer?'fff1df':'ffca83';
    };
    part(7);
    grid(seg(117,69,42,22),seg(layer===2?63:48,31,15,8),(u,v)=>{
      const a=(u-.5)*tau;
      return [outline(a,v),tint(a,v),satin,v];
    },true);
    const edge=(a,t)=>robeAt(layer,a,hem(layer,a)-(1-t)*(layer===2?19.6:9.79),.715);
    if(!far){
      grid(seg(143,72,37),seg(7,4,2),(u,v)=>{
        const a=(u-.5)*tau;
        const trim=layer===2&&!blue;
        return [edge(a,v),trim?'ffe0a1':mix(tint(a,1),border,blue?.358:.31),trim?lace:satin,1,u*3.25,v];
      },true);
      for(const t of layer===2?[0,1]:[1]){
        wire(u=>edge((u-.5)*tau,t),t?.959:.631,blue?'c0bcdc':C.gold,blue?satin:au,seg(159,87,42),4);
      }
    }
    if(nr){
      // A narrow coloured return on the underside of every flounce.
      grid(seg(117,70),3,(u,v)=>{
        const a=(u-.5)*tau,t=hem(layer,a);
        return [robeAt(layer,a,t-9*v,-2.26*sqrt(v)),mix(dusk,tint(a,1),.614),satin,1];
      },true);
    }
  }
  // The ankle rises inside the hem. Heel, arch, instep and metatarsal
  // heads are modelled in the longitudinal section rather than as a shoe.
  for(const s of [-1,1]){
    part(s<0?24:25);
    const foot=(x,j,z)=>P(s*(68.5+x+.076*z),j,z);
    const sole=profile([[-45,.93,1388,1389],[-39,14.29,1369,1409],[-20,25.39,1352,1416.8],
      [5,25,1344,1417.85],[26,24.94,1352,1416.28],[52,30,1370,1413.3],
      [77,35.75,1379,1417.82],[96,34,1386,1417.89],[109,25.69,1395,1415.9],[114,3,1403,1410]]);
    grid(seg(30,19,12,7),seg(26,16,9,4),(u,v)=>{
      const a=s*tau*u,z=-45+159*v,[w,top,base]=sole(z),t=.5+.5*sin(a);
      const x=w*cos(a)+4.26-8*smooth(9,80,z);
      const y=base+(top-base)*t-5.32*g(x+15,19)*g(z-38,27)*(1-t)**2;
      return [foot(x,y,z),mix(hue.peach,'e99a76',.47*(1-t)),skin];
    },true);
    grid(seg(23,13,7,5),seg(15,8,5,3),(u,v)=>{
      const a=u*tau,b=22+13*v*v+5*g(v,.159);
      return [foot(sin(a)*b,1384-153*v,cos(a)*b*1.12-2.92),hue.peach,skin];
    },true);
    if(!far)for(let i=0;i<5;i++){
      const r=[10.79,7.92,6.72,5.44,4.48][i],x=[-28.94,-10.47,4.01,15.94,25.71][i];
      const z=[140.3,137.73,130.34,124.8,115.69][i];
      const q=foot(x,1417.72-r,(z+90)/2);
      orb(q,r,r+.07,(z-90)/2,'f4bb98',skin,seg(14,9,6),seg(10,6,4),p=>{p.x+=s*p.z*(.058+.025*i)});
      if(nr)orb(foot(x+1,1417.35-1.879*r,z-r*1.09),r*.574,.119*r,r*.69,'ffd8bc',skin,seg(12,7),seg(7,4),
        p=>{p.y-=.24*p.z});
    }
  }

  // The upper arms and the sleeve opening have different axes. Blend the
  // former into the shoulder, and hang the latter from the whole forearm.
  for(const s of [-1,1]){
    const lift=s<0;
    const A=lift?(blue?[-102,633,151]:[-91,628,151]):(blue?[76,737,143]:[84,722,143]);
    const B=lift?(blue?[-114,672,123]:[-105,666,123]):(blue?[116,718,103]:[123,703,103]);
    const wrist=P(...A),axis=wrist.clone().sub(P(...B)).normalize();
    const elbow=[s*139,lift?702:689,19];
    const exposed=curve([elbow,[s*135,lift?711:695,68],B,wrist.clone().addScaledVector(axis,-16*U),wrist]);
    const muscle=f.section(exposed);
    part(5);
    grid(seg(32,18,10,7),seg(29,16,9,5),(u,v)=>{
      const a=tau*u,r=17.06+11.63*(1-smooth(.18,1,v))+.63*sin(a*2);
      return [muscle(v)(r*cos(a)*U,.966*r*sin(a)*U),mix(hue.peach,'e5a278',.15*(1-v)),skin];
    },true);
    const upperLip=lift?(blue?613:605):(blue?668:651);
    const lowLip=lift?(blue?957:951):(blue?991:982);
    // Each ring records the two edges of a real fold: the shoulder seam
    // becomes an elbow, then opens into the returning loop of the sleeve.
    const cuff=profile([
      // t      x0   j top    z top  x1  j bottom z bottom width
      [0,       94,  492,    9,      94, 492,     8.9, .05],
      [.105,    104,  514,   35,     103, 516,   -33, 31.15],
      [.211,    121,  570,   41,     123, 587,   -35, 36.27],
      [.338,    134,  607,   56,     137, 718,   -33, 43.29],
      [.483,    132,  623,   72,     144, 823,   -20, 44.23],
      [.648,    128,  629,   85,     153, lowLip-19,-2, 45.67],
      [.777,    119,  633,   95,     161, lowLip+9,17, 44.81],
      [.912, lift?113:111,   upperLip-5,lift?113:104,164,lowLip+5,60,43.74],
      [1,    lift?106:105,   upperLip,lift?132:112,158,lowLip-8,85,39.33]
    ]);
    const mouth=(a,t,w=0)=>{
      const u=sin(a),d=cos(a),m=smooth(.25,.694,t);
      let [x,j,z,x1,j1,z1,r]=cuff(t);
      if(lift){x+=blue?8*smooth(.486,1,t):1.1*t;z+=2.4*t-(blue?5.4:6.5)*smooth(.81,1,t);}
      const v=(.5-.5*d)**(1+.438*m);
      const k=sin(2.7*PI*t+4.51*v+2.18*u),q=cos(4*a+1.37*sin(PI*t))+.32*sin(7*a+.17);
      const w0=(3.86*k+3.91*q)*(1-.47*t*t*t);
      const radius=r+5.88*g(t-.743,.2)+(w+w0)*smooth(.01,.11,t);
      const width=x+(x1-x)*v+(radius+6.71*m*(1-v))*u+5.82*k*m+6.22*q*m*v+9.83*m*v*sin(2*PI*v);
      const row=j+(j1-j)*v-(w0+w)*m*d+12.71*m*sin(a*2)*v;
      const depth=z+(z1-z)*v-14.97*u*m*(.21+2*v)+(w0+w)*(1-m)*d+7.87*q*m*v;
      return P(s*width,row,depth);
    };
    const fabric=(a,t)=>{
      const m=sin(a*5+1.08*sin(t*PI)+.25);
      return mix(blue?'9f95c8':'bc5454',blue?'fffbf6':'ffac8b',.85+.108*m);
    };
    part(8);
    grid(seg(88,47,22,12),seg(35,18,9,6),(u,t)=>{
      const a=u*tau;
      return [mouth(a,t),fabric(a,t),satin];
    },true);
    // Gather the cream inner sleeve around the forearm. Its ring follows
    // the same axis as the wrist and the hem rolls into the lining.
    const limb=lift?V(0,0,1):V(1,0,0);
    limb.addScaledVector(axis,-limb.dot(axis)).normalize();
    const across=limb.clone().cross(axis).normalize();
    const fold=profile([[0,.1],[.076,23.41],[.19,33.12],[.373,35.77],[.47,37.71],
      [.62,35.12],[.683,37.64],[.841,32.48],[1,23.65]]);
    grid(seg(48,26,13,7),seg(25,14,7,4),(u,v)=>{
      const [r]=fold(v),a=tau*u;
      const q=r*(1+.069*cos(a*7+v*3)),c=exposed(v*.688);
      const p=c.addScaledVector(limb,q*U*sin(a)).addScaledVector(across,q*U*cos(a));
      return [p,mix(blue?shade:C.coral,cloud,.746+.125*cos(a*7+3*v)),satin];
    },true);
    wire(u=>exposed(.688).addScaledVector(limb,23.66*U*sin(tau*u)).addScaledVector(across,23.66*U*cos(tau*u)),
      1.31,border,satin,seg(47,26,11,6),4);
    // The inside of the long opening is lined. Reverse its face winding,
    // leaving the wrist free instead of closing the mouth with a solid cap.
    grid(seg(64,33,18,9),seg(21,11,6,4),(u,v)=>{
      const a=u*tau,t=1-v*.88;
      return [mouth(a,t,-1.33-3*v),mix(dusk,cloud,.17+.645*t),satin];
    },true);
    const trim=(a,v)=>mouth(a,.859+.141*v,.944);
    grid(seg(95,47,24,13),seg(9,5,3,2),(u,v)=>{
      const a=tau*u;
      return [trim(a,v),blue?mix('d3cae8',cloud,.463+.51*v):'ffd497',blue?satin:lace,0,u*2.21,v];
    },true);
    wire(t=>trim(t*tau,1),1.39,blue?'d4c5de':'ffdf98',satin,seg(89,49,26,12),5);
    if(nr)wire(t=>trim(t*tau,0),.92,border,satin,seg(87,45),4);
  }

  // A cape cut from one sheet sweeps across the shoulder blades. The
  // shortened front edges lead the eye down to the pearl festoon.
  part(6);
  const mantle=profile([[0,33.91,13,35.31,39.94],[.133,88.18,11,57.79,61.41],
    [.315,137.39,10,76.59,76.31],[.52,158.91,7,86.64,78.48],
    [.714,163.41,7,92.49,81.92],[1,168.73,9,99.75,87.3]]);
  function cape(u,v,detail=0){
    const phi=.848-.612*v+.133*v*v;
    const a=phi+(tau-2*phi)*u;
    const [r,z,b,d]=mantle(v),c=cos(a),s=sin(a);
    const fold=.38*cos(13*a+.646*sin(v*PI))+.62*cos(7*a+2.06*v)+.34*sin(4*a+v);
    const j0=458.91+8*c;
    const hem=blue?617+25*g(a-PI,.81):598;
    const j1=hem-41*max(0,c)+9.73*fold+6.81*sin(a*5)+16.93*abs(s)**6;
    const j=j0+(j1-j0)*v-13.32*sin(v*PI);
    const w=fold*(2.9+11.77*v*v)+detail;
    const p=P((r+w)*s,j,z+((c>0?b:d)+w)*c);

    if(c>.05&&j<659){
      const x=p.x/U,limit=frame(j)[0];
      if(abs(x)<limit)p.z=max(p.z,front(x,j,5.26+2.24*fold+detail).z);
    }
    return p;
  }
  const capeColour=(u,v)=>mix(blue?'beb2dc':'d05a54',blue?cloud:'ffb98e',.781+.129*sin(u*PI*14+v*2));
  grid(seg(129,68,37,21),seg(32,17,8,5),(u,v)=>[cape(u,v),capeColour(u,v),satin]);
  if(!far)wire(t=>cape(t,1),1.13,blue?'dfcfe0':'fdd198',satin,seg(142,76,39),5);
  // A ribbon described by a warp curve and an oriented weft at each
  // station. Keeping the weft independent permits real twists, turned
  // hems and a full reverse side without a ribbon that always faces us.
  function cloth(rows,lo,hi,bend=3,flags=0,swing=0){
    // Reflect the neighbour across each centre seam. Both halves then
    // share a tangent (and a normal) at the lowest point of the stole.
    const line=rows.map(a=>a.slice(0,3)),n=line.length-1;
    const left=rows[0][0]===0&&rows[0][3]===0;
    const right=rows[n][0]===0&&rows[n][3]===0;
    const flip=([x,y,z])=>[-x,y,z];
    if(right)line.push(flip(line[n-1]));
    if(left)line.unshift(flip(line[1]));
    const spline=curve(line);
    const path=t=>spline((n*t+Number(left))/(line.length-1));
    const rowsV=rows.map((a,i)=>[i/(rows.length-1),...a.slice(3,6)]);
    const weft=profile(rowsV);
    const N=seg(6,4,2,1)*(rows.length-1),M=seg(16,10,6,4);
    let slice;
    const plane=(u,v)=>{
      if(!slice||slice.t!==v){
        const p=path(v),a=V(...weft(v));a.y*=-1;
        const d=path(min(1,v+.0001)).sub(path(max(0,v-.0001)));
        slice={p,a,n:d.cross(a).normalize(),t:v};
      }
      const x=2*u-1;
      const d=bend*(.717*cos(PI*x+1.21*sin(PI*2*v))+.278*sin(PI*2*x+2.43*v)+.37*x*x);
      return slice.p.clone().addScaledVector(slice.a,U*x).addScaledVector(slice.n,U*d);
    };
    grid(M,N,(u,v)=>{
      const x=abs(u*2-1),fold=.49+.281*cos(PI*u*2+.573*sin(v*PI*2))+.144*cos(4*PI*u);
      return [plane(u,v),mix(lo,hi,clamp(.36+.681*fold-.29*x**9)),satin,v*swing];
    });
    if(flags&&nr)for(const side of [0,1]){
      const colour=flags===2?'fac777':hi;
      wire(t=>plane(side,t),flags===2?1.142:.798,colour,flags===2?au:satin,N,4);
    }
    if(flags===2&&!far)grid(seg(6,4,2),N,(u,v)=>{
      const p=plane(.33*u,v);
      return [p.add(V(0,0,.71*U)),'fee1a6',lace,0,v*1.497,u];
    });
  }
  for(const s of [-1,1]){
    // The stole begins under the hair behind the neck and reaches the
    // waist, covering the inside seam of the elbow-length mantle.
    cloth([[s*35,463,-31,s*8,2,6],[s*48,469,6,s*12,3,1],[s*53,478,41,s*14,3,-7],
      [s*66,501,68,s*18,5,-6],[s*74,540,86,s*19,6,-6],[s*75,591,95,s*15,3,-9],
      [s*70,634,88,s*14,1,-8],[s*66,671,65,s*10,4,-7],[s*58,698,42,s*8,2,-6]],
      blue?'bcb3dd':'c05641',blue?cloud:'ffb68c',3.29,blue?1:2);
  }
  if(!blue){
    part(6);
    cloth([[-67,637,54,0,19,4],[-37,632,77,4,17,-5],[-4,624,87,8,15,-4],
      [28,604,91,7,14,4],[50,578,79,10,13,6],[66,560,65,8,11,0]],
      'f1ac72',C.milk,2.07,2);
  }
  part(11);
  for(const s of [-1,1]){
    if(!blue){
      // The upper arc clears both hair ornaments and the cap sleeves.
      cloth([[0,506,-92,0,17,0],[s*59,501,-91,s*3,17,3],[s*126,469,-83,s*6,18,2],
        [s*173,467,-56,s*7,18,-1],[s*194,493,-23,s*13,14,1],[s*197,532,3,s*14,17,4],[s*169,577,43,s*13,18,4],
        [s*142,614,77,s*12,16,1],[s*135,634,91,s*9,9,-1]],
        C.cool,bright,s*3.97,1);
    }
    // Suspended tails continue below each sleeve and twist independently
    // along their length. The cuff and the midriff are fixed points.
    cloth([[s*135,721,-69,s*8,6,4],[s*144,789,-66,s*16,10,1],[s*144,879,-52,s*17,0,8],
      [s*138,959,-63,s*14,0,14],[s*158,1049,-81,s*14,-3,12],[s*195,1107,-111,s*17,2,10],
      [s*201,1159,-122,s*19,1,-3],[s*185,1197,-115,s*8,15,-13],[s*201,1231,-143,-s*2,2,-3]],
      blue?'3c76b0':'659489',bright,4.57,1,1);
    if(!blue){
      // The rear bow returns from the knot to the underside of the belt.
      part(8);
      cloth([[0,706,-93,s*7,1,1],[s*19,726,-104,s*9,0,2],[s*37,747,-109,s*9,4,-1],
        [s*41,738,-113,s*5,11,1],[s*24,718,-103,s*8,6,4],[s*5,703,-89,s*6,2,7]],
        C.wine,C.coral,3.75,1);
      cloth([[s*9,709,-94,s*9,3,2],[s*16,792,-129,s*9,2,1],[s*31,890,-139,s*12,5,-3],
        [s*42,978,-137,s*10,5,-8],[s*34,1022,-132,s*8,12,-11]],
        C.wine,C.coral,4.29,1);
    }
    part(11);
  }
  // The hanging silk around both arms is continuous from the front hem
  // to the reverse. Shared midpoints and aligned tangents hide the joins.
  for(const s of [-1,1]){
    const ht=s<0?0:41;
    const drape=[[0,846,143,0,22,1],[s*37,836,139,s*9,20,3],[s*73,793,125,s*17,13,4],
      [s*93,723+ht*.51,100,s*15,6,5],[s*99,665+ht,91,s*14,4,7],
      [s*114,625+ht,103,s*8,8,9],[s*138,613+ht,107,-s*6,13,5],
      [s*171,640+ht,90,-s*7,15,11],[s*191,712+ht*.34,51,-s*5,13,16],
      [s*199,774,8,s*3,18,10],[s*179,803,-32,s*7,17,3],
      [s*148,771,-66,s*12,16,-2],[s*128,721,-72,s*12,6,-5],
      [s*108,709,-78,s*9,-4,-6],[s*98,723,-105,s*14,-6,-1],[s*82,781,-132,s*17,12,3],
      [s*45,826,-154,s*9,21,2],[0,838,-157,0,21,2]];
    cloth(drape,C.cool,bright,s*5.76,1);
  }
  part(7);
  for(const s of [-1,1]){
    cloth([[s*3,702,85,s*7,0,8],[s*18,730,114,s*9,0,4],[s*21,795,122,s*9,0,6],
      [s*28,872,124,s*11,2,-4],[s*39,948,128,s*10,4,-6],[s*47,987,127,s*9,14,-11],
      [s*36,1027,133,s*3,6,3]],
      C.wine,blue?'6fb8d5':'f57657',2.8,1);
  }
  cloth([[-6,1030,97,11,0,1],[-2,1085,106,15,0,0],[-2,1148,136,17,-3,-7],
    [3,1191,131,5,0,-19],[1,1248,139,-15,4,-7],[5,1292,132,-17,1,7],
    [1,1340,136,-4,0,19],[3,1383,145,13,1,9],[9,1395,156,19,4,-2]],
    C.wine,blue?'76c6dd':'fd8557',3.97,1);


  // The necklaces ride the actual chest surface. The second, longer
  // festoon turns forward along the breastbone to clear the raised hand.
  part(10);
  function chain(line,n,r,c=C.pale,k=3){
    wire(line,r*.38,C.gold,au,seg(26,14,7,4),4);
    if(nr)pearls(line,h?n:Math.ceil(.62*n),r*(h?1:1.35),c,k);
  }
  function floret(p,r,c,tears=6){
    orb(p,r*.93,r*.94,r*.25,C.amber,au,seg(18,11,7,5),seg(8,5,3,3));
    if(nr){
      for(let i=0;i<tears;i++){
        const a=i*tau/tears,x=sin(a),y=cos(a);
        const bud=p.clone().add(V(x*r*.711*U,y*r*.711*U,r*.134*U));
        orb(bud,r*.277,r*.282,r*.245,i%2?C.gold:C.pale,au,seg(10,6),seg(6,4));
      }
    }
    stone(p.clone().add(V(0,0,r*.399*U)),r*.47,r*.491,r*.432,c);
  }
  const chest=(x,y,o=0)=>{
    const p=front(x,y,4.42+o);
    if(!blue&&y>544&&x>0)p.z+=U*11*smooth(539,593,y)*smooth(8,48,x);
    return p;
  };
  const main=q=>chest(53*q,(blue?522:511)-45.37*q*q,2.46);
  const braid=q=>chest(58.26*q,(blue?568:551)-38.85*q*q,2.48);
  for(const s of [-1,1]){
    chain(t=>main(s*t),13,2.317,'ffdfa1',2);
    chain(t=>braid(s*t),15,2.226,pearl,4);
    // A short clasp wraps round the base of the neck on both sides.
    wire([main(s),P(s*47.49,464,31),P(s*40.75,457,10),P(s*36.86,453,-18),
      P(s*29,449,-26),P(0,449,-33)],1.412,C.pale,au,seg(24,12,8,4));
    if(!far){
      const b=main(.244*s);
      floret(b,6.13,blue?C.mint:C.ruby);
      stone(main(.568*s),3.82,4.37,3.2,blue?C.ruby:C.lake);
      stone(braid(.65*s),4.816,5.11,3.57,blue?'238ab3':C.lake);
      if(nr){
        const cross=t=>chest(s*(32+7*t+4.46*sin(PI*t)),(blue?512:498)+46*t,2.45);
        chain(cross,10,1.764);
      }
    }
  }
  floret(main(0),9.88,blue?C.ruby:C.lake,8);
  floret(braid(0),blue?6.71:10.21,blue?C.mint:C.ruby);
  // A cusp-shaped collar with individual articulated drops.
  for(const i of [0,1,-1,2,-2]){
    if(far&&i)continue;
    const u=abs(i),q=i*(blue?.337:.361);
    const p=braid(q);
    const n=i?14.27:blue?35.7:38.46;
    const start=1418-p.y/U,x=p.x/U;
    const lead=t=>{
      const y=start+n*t;
      const foot=chest(x,y);
      const d=blue?96:105;
      return P(x,y,max(p.z/U+(d-p.z/U)*sin(t*PI*.52),foot.z/U+2.37));
    };
    chain(lead,i?4:8,1.683,C.pale,3);
    const b=lead(1);
    stone(b.clone().add(V(0,-6*U,0)),i?3.19:4.24,i?7.9:9.11,i?3.43:4.26,
      blue?C.lake:(u===2?C.ruby:C.lake));
  }
  if(blue){
    // The blue elevation alone has a third string below the folded sash.
    const drop=t=>P(61*t,928-87.25*t*t,132-23*t*t);
    for(const s of [-1,1]){
      chain(t=>drop(t*s),18,3.34,'f4ca86',3);
      stone(drop(.41*s),4.12,4.36,3.36,C.ruby);
    }
    stone(drop(0),6.67,6.312,5.23,'167f97');
    const seal=P(0,965,134);
    chain(t=>drop(0).lerp(seal,t),7,2.251);
    floret(seal,14.28,C.ruby,8);
    for(const s of [-1,0,1]){
      const tip=P(s*19.72,s?1007:1026,137);
      chain(t=>seal.clone().lerp(tip,t),s?7:11,1.995);
      stone(tip,4.16,9.65,4.66,'3d558d');
    }
  }

  // Belts turn continuously about the waist. Orient the floating pleats at
  // the clasp so the two bands run into one another without a hard seam.
  part(8);
  const belt=(a,t,k=0)=>{
    const w=3.82*sin(t*PI*3+.63*sin(a*2))+1.15*cos(a*12)+2.24*sin(t*PI)+k;
    return P((94+w)*sin(a),bandY+16.49-32.98*t+5.71*cos(a)+1.59*sin(2*a),
      2+(82.89+w)*cos(a));
  };
  grid(seg(95,49,26,13),seg(15,8,5,3),(u,v)=>{
    const a=tau*u;
    return [belt(a,v),mix(C.wine,tie,.61+.264*sin(v*PI*3+.63*sin(a*2))),satin];
  },true);
  if(!far)for(const k of [0,1])wire(t=>belt(t*tau,k),1.07,blue?'73b7ce':'fca374',satin,seg(87,42,25),4);
  for(const s of [-1,1]){
    const y=bandY+4.91;
    const q=P(0,y,s*86);
    if(s>0){
      f.florets(q,21.6*U,8,C.gold,C.mint);
      stone(P(0,y,97.21),8.76,8.77,4.17,C.lake);
    }else if(!blue){
      orb(q,10.62,12.91,9.78,'e76350',satin);
    }
  }
}
