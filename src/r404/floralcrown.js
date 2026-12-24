// The same goldwork is viewed from the throne, the rim and the upper sky.
// All dimensions are in canIn space. In the installed crown one unit = 4 m.
// The underside is made of downward-facing flowers with a deep open heart.
// Six sockets for the small flowers, shared by the gold stem and the blooms.
function flowerStem404(side,t){
  const s=Math.sin(Math.PI*t);
  return [side*(.101+1.861*t),-.117+.144*s-.067*t,.613*Math.sin(1.589*Math.PI*t)-.146*t];
}
const floretSockets404=[.55,.743,1];
function floralGoldsmith404(T,lod,round=false){
  const {V,P,tau,PI,sin,cos,grid,lathe,ring,sweep,ellipsoid,bead,geometry}=atelier404(T,false,round);
  const fine=lod===0,far=lod===2;
  const gold='e3a244',sun='ffdf96',pale='fff0da',rose='f795a2',honey='ffc581';
  const jade='75d9c5',sapphire='88b9ee',iris='aa95e7';
  const petal=1,blade=2,metal=3,pearl=4,mani=5,stone=6;
  const M=(a,b,c)=>fine?a:far?c:b;
  function beadAt(p,r,h,c,k){
    if(fine)ellipsoid(p,r,h,c,k,8,5);
    else bead(p,r,h,c,k);
  }
  function leaf(m,n,point,c,k,index){
    // Closed elliptical cross section on nearby petals. Both profiles share
    // the position, inclination, rolled edges and midrib of the same blade.
    grid(m,n,(u,t)=>{
      const x=fine?-sin(u*tau):u*2-1;
      return [point(x,t,fine?cos(u*tau):0),c,k,fine?-index:index,x,t];
    },fine);
  }

  function rosette(type){
    const round=type===0,wide=type===1;
    const n=round?8:wide?12:7,core=round?1:wide?.677:.706;
    const centre=wide?'2dc7bc':'ffb748';
    // Three staggered whorls. Their crests rise toward the calyx so the
    // pistil and the surface of each adjacent ring remain visible from below.
    for(let j=0;j<3;j++)for(let i=0;i<n;i++){
      const yaw=(i+.482*j)*tau/n,r0=(.074+.026*j)*core;
      const length=[1,.777,.543][j]*(i%2&&wide?.893:1);
      const span=[.232,.184,.131][j]*8/n;
      function shape(x,t,z=0){
        const v=sin(t*PI),r=r0+t*(length-r0)+.023*t*x*x;
        const w=span*(.006+v**(wide?.87:.545))*(.739+.652*t);
        const d=x*w,a=yaw+(wide?.101:.059)*t;
        const ridge=.026*v*(1-x*x)**3;
        const cup=.047+j*.039+t*(.189+.094*j)+v*.058+(.573*x*x)*w;
        const lip=wide?.038*t*(1-x*x):-.049*t**5;
        const h=cup+lip-(.129-.026*j)*t**4+ridge+z*(.003+.026*v);
        return V(sin(a)*r+cos(a)*d,h,cos(a)*r-sin(a)*d);
      }
      leaf(M(12,4,2),M(10,6,j===0?3:2),shape,[honey,rose,pale][j],petal,(j+1)/3);
      if(fine&&j<2){
        sweep(t=>shape(0,.212+.754*t,1),t=>.0041+.0029*sin(PI*t),sun,metal,10,4);
        beadAt(shape(0,.924,1.074),.018,.023,pale,pearl);
      }
    }
    // A scalloped calyx seats a luminous pearl or a faceted centre above the stamens.
    const cup=far?[[.131,-.21],[.186,.239],[.27,.467],[.224,.49],[.001,.419]]:
      [[.067,-.294],[.137,-.133],[.193,.038],[.179,.237],[.212,.322],[.245,.379],
      [.268,.41],[.252,.428],[.271,.464],[.261,.49],[.239,.499],[.192,.491],[.182,.461],[.001,.419]];
    lathe(V(),cup.map(([r,h])=>[r*core,h]),metal,M(48,20,8),gold,.059,n);
    if(round)ellipsoid(V(0,.395),.191,.105,pale,pearl,M(28,12,6),M(14,6,3));
    else{
      // A faceted jewel in a stepped setting. The long facets alternate
      // around the table, giving distinct flashes as the observer orbits.
      const facets=far?[[.182,.413,0],[.213,.529,.5],[.001,.648,0]]:
        [[.117,.357,0],[.217,.472,.5],[.203,.531,0],[.131,.624,.5],[.081,.648,0],[.001,.648,0]];
      const opt=M(12,8,5);
      grid(opt,facets.length-1,(u,t,i,j)=>{
        const [r,h,off]=facets[j];
        return [P(tau*(u+off/opt),r*core,h),centre,stone];
      },true);
    }
    if(!far){
      if(fine){
        ring(V(0,.46),.262*core,.012,sun,metal,44,5);
        ring(V(0,.494),.196*core,.009,sun,metal,40,4);
      }
      for(let k=0;k<2*n;k++){
        const a=k*PI/n,odd=k%2;
        const stem=t=>P(a+.145*sin(t*PI),.162*core+(.227+.027*odd)*t*t,
          .183+t*(odd?.311:.43)+.119*sin(PI*t));
        if(fine)sweep(stem,t=>.011-.005*t,sun,metal,7,5);
        beadAt(stem(1),fine?.021:.029,.041,odd?pale:sun,odd?pearl:metal);
        if(fine){
          beadAt(P(a,.238*core,.495),.013,.015,odd?jade:rose,stone);
          if(!round){
            const filament=t=>P(a-.076*sin(t*PI),.202*core+(.077+.068*odd)*t,
              .421+.18*t+.077*sin(PI*t));
            sweep(filament,t=>.008+.003*t,sun,metal,6,4);
            beadAt(filament(1),.014,.029,pale,pearl);
          }
        }
      }
    }
    return geometry();
  }

  // A seven-petal corolla and a smaller five-petal star. All three
  // distances retain the cupped centreline and rolled edges. At a few
  // pixels a double-sided fold takes the place of two closed surfaces.
  function floret(small){
    const count=small?5:7,rows=small||far?1:2;
    for(let row=0;row<rows;row++)for(let i=0;i<count;i++){
      const a=(i+row*.5)*tau/count,span=(small?.346:.257)*(row?.68:1);
      const m=far?2:fine?(small?8:12):small?6:4,n=far?2:fine?(small?6:8):small||row?3:4;
      grid(m,n,(u,t)=>{
        const x=far?u*2-1:-sin(tau*u)*(m%4?1.154700538:1),z=far?0:cos(tau*u),v=sin(PI*t);
        const w=span*(.019+v**(small?.64:.76))*(.783+.546*t);
        const r=.091+(row?.586:.894)*t+.025*t*t*x*x;
        const theta=a+.13*t-.058*v,side=w*x;
        const ridge=(.035+.024*row)*v*(1-x*x)**3;
        const tip=(small?.043:.102)*t**4*(1-.383*x*x);
        const h=.048+.064*row+(.201+.146*row)*t+.458*x*x*w+.043*v+ridge-tip+z*(.007+.029*v);
        const p=V(r*sin(theta)+side*cos(theta),h,r*cos(theta)-side*sin(theta));
        return [p,row?pale:small?'ffe8b8':'ffb793',petal,far?.39:row?-.843:-.39,x,t];
      },!far);
    }
    if(far){
      bead(V(0,.224),small?.281:.264,.272,sun,metal);
    }else{
      // The lower bezel locks the calyx to the curled gold wire. A second
      // crown of anthers rises between the two tiers of enamel petals.
      lathe(V(),[[.018,small?-.149:-.721],[.132,-.074],[.215,.051],[.239,.294],
        [.191,.337],[.137,.297],[.001,.248]],metal,fine?16:6,gold,.086,count);
      if(fine){
        ring(V(0,.316),.212,.024,sun,metal,24,5);
        for(let j=0;j<count;j++){
          const angle=tau*(j+.5)/count;
          const stem=t=>P(angle+.092*t,.156+.232*t*t,.12+.321*t+.084*sin(PI*t));
          sweep(stem,t=>.017-.009*t,sun,metal,5,4);
          ellipsoid(stem(1),.039,.059,pale,pearl,6,4);
        }
      }
      if(fine)ellipsoid(V(0,.373),.171,.178,small?sun:pale,small?stone:pearl,14,9);
      else bead(V(0,.373),.171,.178,small?sun:pale,small?stone:pearl);
      if(!small)for(const q of [-1,1]){
        // Pass through each socket in both mesh resolutions.
        const branch=t=>{
          const p=t*4,u=floretSockets404[0],v=floretSockets404[1];
          return V(...flowerStem404(q,p<2?p*u*.5:p<3?u+(v-u)*(p-2):v+(1-v)*(p-3)));
        };
        sweep(branch,t=>.036-.014*t,sun,metal,fine?20:8,fine?5:3);
        if(fine)for(const t of [.391,.633,.874])beadAt(branch(t),.045,.046,pale,pearl);
      }
    }
    return geometry();
  }

  function bower(tier,index){
    const {r,y,top,h,n,vd}=tier,step=tau/n;
    // A meridian of the crown. Each segment has overlapping petals that
    // stand proud of the curve and meet the suspension points on the rim.
    for(let j=0;j<2;j++){
      const head=top-(index===2?1.38:1.72)+(j?.477:0),length=r-head+(j?.44:-.143);
      const at=(x,t,d=0)=>{
        const b=sin(PI*t),a=(.5*j+.084*sin(PI*t)+(.72-.096*j)*x*(.023+b**.484))*step;
        const q=head+length*t-.159*x*x*b;
        const tip=.407*t**6;
        const cup=(.21+.075*index)*x*x*b+(.225+j*.18)*b;
        const vein=.13*(1-x*x)**4*b;
        return P(a,q,y+.241+j*.156+h*(1-t)**1.286+tip+cup+vein+d*(.016+.115*b));
      };
      leaf(M(16,8,4),M(18,12,6),at,j?sun:sapphire,blade,j?.789:.317);
      if(!far){
        const scale=j?.92:1;
        for(const side of [-1,1])
          sweep(u=>at(.971*side,.012+.975*u,.17),u=>scale*(.017+.024*sin(u*PI)),sun,metal,M(22,12,8),M(6,4,3));
        sweep(u=>at(0,.02+.95*u,1),u=>.022+.029*sin(PI*u),gold,metal,M(23,11,7),M(6,4,3));
        for(let k=1;k<=M(10,4,2);k++){
          const u=k/(M(10,4,2)+1);
          beadAt(at(0,u,1.23),.05,.071,k%2?pale:jade,k%2?pearl:stone);
        }
      }
    }
    // A second, inverted set of leaves behind the downward flowers. A
    // perforated field lets the coloured sky show between the whorls.
    if(index===0){
      const at=(x,t,d=0)=>{
        const b=sin(t*PI),a=(x*.661*(.269+.731*b**.4)+.12*b)*step;
        return P(a,1.82+15.303*t,.325+.371*b+.389*b*x*x+.134*t+d*(.011+.11*b));
      };
      leaf(M(12,6,4),M(19,12,7),at,jade,blade,.209);
      if(fine)for(const side of [-1,1])sweep(u=>at(.964*side,.09+.89*u,-.294),.031,gold,metal,25,5);
    }
    // A point of the original diamond net meets each dip in the garland.
    // The long jewel banners have their own sockets outside the lower seam.
    const linkY=y-vd,rr=r-.2;
    const cord=u=>P((.5-u)*step,rr-(index===0?.413:.235)*sin(PI*u),linkY+vd*.52*sin(u*PI));
    const loop=u=>P((.5-u)*step,rr+.076+.066*sin(PI*u),linkY+.061+vd*.211*sin(u*PI));
    sweep(cord,far?.081:.046,sun,metal,M(22,12,5),M(6,4,3));
    if(!far)sweep(loop,.026,gold,metal,M(20,12,5),M(5,4,3));
    // Tuck the strand inside r=17.4 while it crosses the mount of the banner.
    const stem=u=>P(step*.5,rr-(index===0?.37:.111)*u,linkY+(vd+.708)*u);
    sweep(stem,far?.071:.052,gold,metal,M(9,5,2),M(6,4,3));
    beadAt(cord(0),.135,.176,honey,stone);
    if(!far){
      for(let i=1;i<=M(16,7,4);i++){
        const u=i/(M(16,7,4)+1);
        beadAt(cord(u),.073,.073,pale,pearl);
        if(fine)beadAt(loop(u),.058,.072,i%2?jade:rose,stone);
      }
      for(let i=1;i<8;i++)beadAt(stem(i/8),.102,.113,i%2?pale:sun,i%2?pearl:metal);
    }
    // Gold channels follow a shallow undulation through the bases of the
    // flowers. The mounts of the twenty-four perimeter bells follow it.
    for(const d of [-1,1]){
      sweep(u=>P((u-.5)*step,r-.562+d*.253,y+.358+.12*cos(tau*u)+d*.091),
        far?.127:.083,d===1?sun:gold,metal,M(24,12,5),M(7,5,3));
    }
    return geometry();
  }

  function finial(tier){
    // The centre of the gold crystal and the summit coincide with the two
    // original luminous points at local heights 13.1 and 17.8.
    const neck=tier.y+tier.h,orb=neck+2.9;
    const core=V(0,orb);
    lathe(V(),[[.018,neck-.977],[1.85,neck-.781],[2.78,neck-.19],[2.64,neck+.234],
      [1.71,neck+.64],[1.24,neck+1.11],[1.43,neck+1.36],[1.16,neck+1.81],[.612,neck+1.84]],metal,M(64,40,24),gold,.052,12);
    for(let j=0;j<3;j++)for(let k=0;k<12;k++){
      const at=(x,t,z=0)=>{
        const b=sin(PI*t),a=(k+.5*j+.729*x*(.018+b**.71))*PI/6;
        const r=1.04+(3.261-j*.927)*t+.182*b+z*.125*b;
        const h=neck-.547+.263*j+(.826+j*.684)*t+.216*b*x*x+.674*t**4+z*.048;
        return P(a,r,h);
      };
      leaf(M(12,6,2),M(13,8,3),at,[rose,honey,pale][j],petal,.263+j*.34);
      if(!far){
        sweep(t=>at(0,.076+.883*t,1),t=>.022+.008*sin(t*PI),sun,metal,M(14,8,4),M(6,4,3));
        beadAt(at(0,.911,1.169),.073,.103,pale,pearl);
      }
    }
    ellipsoid(core,1.5,1.5,sun,mani,M(72,44,28),M(44,24,16));
    for(const s of [-1,1]){
      ring(V(0,orb+s*1.296),.759,.063,sun,metal,M(54,24,12),M(8,5,3));
      if(far)continue;
      for(let k=0;k<16;k++){
        const a=k*PI/8;
        const edge=t=>{
          const b=1.114-.572*sin(PI*t);
          return P(a+t*PI/8,1.531*cos(b),orb+s*1.531*sin(b));
        };
        sweep(edge,.021,gold,metal,M(20,12,6),M(5,4,3));
        beadAt(edge(.5),.077,.119,k%2?jade:iris,stone);
      }
    }
    lathe(V(),[[.383,orb+1.324],[.771,orb+1.522],[.612,orb+1.672],[.264,orb+1.813],
      [.454,orb+2.053],[.261,orb+2.281],[.097,orb+2.537]],metal,M(40,24,12),gold,.113,8);
    for(let j=0;j<3;j++){
      const y=orb+2.493+j*.619;
      ellipsoid(V(0,y),.26-.047*j,.385,j%2?jade:pale,j%2?stone:pearl,M(20,12,7),M(12,7,4));
      ring(V(0,y-.228),.217-.043*j,.047,gold,metal,M(20,12,6),M(6,4,3));
    }
    lathe(V(),[[.085,orb+3.819],[.176,orb+4.114],[.058,orb+4.429],[.008,orb+4.7]],
      metal,M(32,16,8),sun,.1,8);
    return geometry();
  }
  return {rosette,floret,bower,finial};
}
