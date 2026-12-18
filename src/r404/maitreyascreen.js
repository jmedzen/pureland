// T0360 I, the pearls and moon-bright mani hung above lecture halls.
// T0452 describes a hundred jewel colours in the light of the urna.
// Here the gold filaments of the round aureole veil the window lattice.
// Its arc, dimensions and knotwork are specific to this hall.
function maitreyaBack404(f,{add,level,close,far,seg,dot,colours}){
  const {V,PI,tau,cos,sin,grid,part,sweep,rod,geometry,mix,au,jade,crystal,nacre}=f;
  const {gold,light,ivory,pearl,moon,ruby,coral,teal,aquamarine,blue,lapis}=colours;
  const {abs,min,max}=Math;
  const cy=4.184,sz=-2.866,hy=7.49,hz=-1.93;
  const arch=(a,w=0,d=0)=>V((3.373+w)*sin(a),cy+(4.674+w)*cos(a),sz+d);
  const halo=(a,r,d=0)=>V(sin(a)*r,hy+cos(a)*r,hz+d);
  const tube=(fn,w,c,n=seg(128,76,44),m=seg(7,5,4))=>sweep(fn,w,c,au,n,m);
  const orbit=(r,d,w,c=gold)=>tube(t=>halo(t*tau,r,d),w,c);
  const rim=(r,d,w,c=gold)=>tube(t=>arch(t*tau,r,d),w,c);
  const reverse=rows=>rows.map(([x,z,c])=>[x,-z-.044,c]).reverse();
  // A shallow fluted, blue crystal shell gives the robe and hands a quiet
  // field of colour even against the open lattice at the back of the hall.
  const plate=[
    [.001,.081,'64d5d1'],[.31,.077,'38bfcc'],[.58,.064,'118fae'],
    [.741,.047,'137ea5'],[.84,.039,'076597'],[.867,.025,'0b8fa4'],
    [.882,.046,'75e2d7'],[.898,.077,'14819a'],[.961,.021,lapis],[1,.014,blue]
  ];
  part(3);
  for(const rows of [plate,reverse(plate)]){
    grid(seg(144,84,40),rows.length-1,(u,t,i,j)=>{
      const [r,d,c]=rows[j],a=u*tau;
      return [V(3.373*r*sin(a),cy+4.674*r*cos(a),sz+d),c,jade,0,u,r];
    },true);
  }
  part(0);
  rim(.009,0,.089);rim(.106,.005,.019,light);
  for(const k of [1,-1]){
    if(far&&k<0)continue;
    for(const [r,d,w,c] of [[.848,.043,.026,light],[.878,.093,.042,gold],[.914,.056,.017,light],[.989,.034,.028,light]]){
      tube(t=>V(3.373*r*sin(t*tau),cy+4.674*r*cos(t*tau),sz+k*d-.021),w,c);
    }
  }
  // Two tiers of pierced wires. The first alternates high and low arches.
  // The second curls back upon itself around a small drop of lapis.
  const n=40;
  if(!far)for(let j=0;j<n;j++){
    const mid=j*tau/n;
    for(const sign of [-1,1]){
      const inner=t=>{
        const a=mid+sign*tau/n*.49*(1-t);
        const r=.894+.078*t-.021*sin(PI*t);
        return V(3.373*r*sin(a),cy+4.674*r*cos(a),sz+.069);
      };
      tube(inner,.011,light,seg(13,7,5),4);
      const point=t=>arch(mid+sign*tau/n*.499*(1-t),.109+.292*t+.107*sin(t*PI),.026+.068*sin(t*PI));
      tube(point,t=>.013+.011*sin(PI*t),gold,seg(16,9,4),seg(6,4,3));
      if(close){
        const curl=t=>{
          const a=1.43*PI*t-.5*PI,r=1.-.464*t;
          return arch(mid+sign*(.032+.018*cos(a)*r),.175+.069*sin(a)*r,.046+.026*t);
        };
        tube(curl,t=>.006+.005*(1.-t),light,21,5);
        dot(curl(1),.016,.016,light,au);
      }
    }
    const base=arch(mid,.045,.056),p=arch(mid,.23,.068);
    rod(base,p,.014,light,au,4);
    dot(p,.056,.056,j%4?pearl:aquamarine,j%4?nacre:crystal);
    if(close){
      const p=arch(mid,.009,.093);
      dot(p,.044,.044,j%4?aquamarine:ruby,crystal);
      for(const side of [-1,1])dot(arch(mid+side*.036,.003,.089),.026,.026,ivory);
    }
  }
  // Gold brackets connect the screen to the actual support, behind the
  // shoulders and below the pedestal rim. The narrow middle is open.
  for(const side of [-1,1]){
    const stem=t=>V(side*(.951+.547*t+.073*sin(t*PI)),-1.441+1.783*t,-2.786-.009*t);
    tube(stem,t=>.083+.157*(1-t)**5+.031*t**6,gold,seg(32,14,6),seg(14,8,5));
    if(!far)for(const k of [-1,1]){
      tube(t=>stem(t).add(V(side*k*(.081+.139*sin(PI*t)),0,.059)),.023,light,seg(22,13,5),5);
    }
    for(let j=0;j<2;j++){
      const brace=t=>V(side*(1.33+.209*t),6.136+j*.341+.171*t,sz+(hz-sz-.09)*t);
      tube(brace,.031,gold,seg(12,5,2),seg(8,5,4));
    }
  }
  // The open pearl lattice is attached behind the silhouette at both
  // ends. From the central aisle it frames the robe but never crosses it.
  for(const sign of [-1,1]){
    const point=(t,u)=>{
      const a=.811+1.342*t;
      const drape=sin(PI*t)**.866;
      const proj=arch(sign*a,.119+.318*drape,-.024);
      proj.x+=sign*drape*(.213+.599*u);
      proj.y-=.41*drape*(.731+.269*u);
      proj.z-=.18*drape*u;
      return proj;
    };
    for(let j=0;j<=4;j++){
      if(far&&j!==4)continue;
      const path=t=>point(t,j*.25);
      tube(path,j===4?.016:.009,light,seg(44,23,12),seg(5,4,3));
      if(!far){
        for(let k=1;k<22;k++){
          if(k%2!==j%2||j%2===1&&(k<3||k>19))continue;
          const pos=path(k/22);
          const gem=j===4&&k%4===0;
          dot(pos,gem?.056:.033,gem?.081:.033,gem?teal:pearl,gem?crystal:nacre);
        }
      }
    }
    if(!far)for(let k=0;k<11;k++){
      for(const side of [-1,1]){
        const t0=k*2+(side<0?2:0);
        for(const b of [0,1]){
          const line=t=>point((t0+side*2*t)/22,b?1.-.5*t:.5*t);
          tube(line,.0077,light,seg(6,3,2),4);
        }
      }
    }
    for(const [j,len] of [[8,.81],[10,1.242],[12,1.472],[14,1.141],[16,.741]]){
      const p=point(j/22,1),q=p.clone().add(V(.014*sign,-len,.082));
      rod(p,q,.012,light,au,seg(6,4,3));
      if(!far){
        const count=Math.floor(len/.119);
        for(let k=1;k<count;k++){
          const pt=p.clone().lerp(q,k/count);
          dot(pt,.031,.036,k%4?pearl:gold,k%4?nacre:au);
        }
      }
      dot(q,.063,.047,light,au);
      dot(q.clone().add(V(0,-.14)),.083,.133,j===12?ruby:aquamarine,crystal);
    }
  }
  // A luminous, slightly domed lens. Its centre is lifted to account for
  // a visitor looking up from the doorway, leaving room above the crown.
  const disk=[
    [.001,.126,'ffd989'],[.614,.118,'ffcf71'],[1.067,.105,'ffcf6d'],
    [1.47,.082,'ffe093'],[1.817,.059,'ffdfa1'],[2.106,.047,'ffc062'],
    [2.137,.061,'ffcb78'],[2.31,.112,'fff2c0'],[2.379,.072,'ffca6a']
  ];
  part(2);
  for(const rows of [disk,reverse(disk)]){
    grid(seg(160,96,48),rows.length-1,(u,t,i,j)=>{
      const [r,d,c]=rows[j];return [halo(u*tau,r,d),c,nacre,0,u,r/2.379];
    },true);
  }
  part(0);
  orbit(2.376,-.003,.091,gold);orbit(2.489,-.024,.023,light);
  for(const side of [1,-1]){
    if(far&&side<0)continue;
    for(const [r,z,w,c] of [[1.807,.074,.012,light],[2.034,.071,.022,light],
      [2.103,.064,.041,gold],[2.158,.069,.018,light],[2.358,.086,.037,light]]){
      orbit(r,side*z-.022,w,c);
    }
  }
  const count=48;
  for(let k=0;k<count;k++){
    const mid=k*tau/count;
    if(!far){
      const p=halo(mid,2.263,.136);
      dot(p,k%6?.041:.061,k%6?.041:.061,k%6?pearl:teal,k%6?nacre:crystal);
      if(close)for(const s of [-1,1]){
        const curve=t=>halo(mid+s*PI/count*t,2.172+.093*t+.016*sin(PI*t),.123);
        tube(curve,.009,gold,10,4);
        dot(halo(mid+s*.043,2.288,.132),.022,.022,pearl);
      }
    }
    // Alternating glass inlays stand clear of the figure's crown.
    const reach=k%6===0?.344:k%2?.169:.257;
    const foil=(u,t)=>{
      const w=.001+sin(PI*t)**.639;
      const a=mid+(u-.5)*w*.113;
      const r=2.455+reach*t,d=.039+.063*w*(.416+.584*sin(PI*u));
      return halo(a,r,d);
    };
    grid(seg(9,5,3),seg(9,5,3),(u,t)=>{
      const ink=k%6?light:aquamarine;
      return [foil(u,t),mix(ink,ivory,.197+.522*t),k%6?au:crystal];
    });
    if(!far){
      for(const u of [.017,.983])tube(t=>foil(u,t),.009,gold,seg(12,6,3),4);
      if(k%2===0)dot(foil(.5,.995),.029,.029,pearl);
    }
  }
  // Turn the bottom of the setting inwards into the seat mortise. The
  // top row of petals wraps behind it, clear of the gilt frame. Transform
  // the normal by the inverse transpose of this bend as well.
  const g=geometry(),{position,normal}=g.attributes;
  for(let i=0;i<position.count;i++){
    const y=position.getY(i);
    if(y>=2.28)continue;
    const t=max(0,(y+.08)/2.36),ease=1.-t*t*(3.-2.*t);
    const width=1.-.076*ease,old=position.getX(i);
    position.setX(i,width*old);position.setZ(i,position.getZ(i)+.988*ease);
    const slope=-6.*t*(1.-t)/2.36;
    const x=normal.getX(i)/width,z=normal.getZ(i);
    const h=normal.getY(i)-slope*(.988*z-.076*old*x);
    const weight=1/Math.max(.000001,Math.sqrt(x*x+h*h+z*z));
    normal.setXYZ(i,x*weight,h*weight,z*weight);
  }
  g.computeBoundingSphere();
  add(g,'明月摩尼 · 百寶圓光與真珠網',level);
}
