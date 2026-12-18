// T0365 343c14–344a08 distinguishes the round neck light, the light of
// the body, and the luminous necklaces. Here two individual crystal lenses
// stand behind the figure. Their mount, scrolls and pearl drops are carved
// on both sides, leaving the forehead, hair ornament and raised hand clear.
function guanyinScreen404(f,{add,seg,dot,close,far,palette}){
  const {V,PI,tau,cos,sin,part,sweep,grid,geometry,mix,au,jade,nacre,crystal}=f;
  const {gold,wire,honey,ice,malachite,celadon,sea,lapis,red,pearl,opal}=palette;
  const cy=4.376,bz=-3.165,hy=7.226,hz=-1.964;
  const body=(a,r,d=0)=>V(r*sin(a),cy+r*cos(a),bz+d);
  const head=(a,r,d=0)=>V(r*sin(a),hy+r*cos(a),hz+d);
  const tube=(path,w,c=gold,n=seg(132,84,40),m=seg(7,5,4))=>sweep(path,w,c,au,n,m);
  const rim=(fn,r,d,w,c)=>tube(t=>fn(t*tau,r,d),w,c);
  function lens(fn,role,rows){
    const outer=rows.at(-1)[0];
    part(role);
    for(const dir of [1,-1])grid(seg(144,88,44),rows.length-1,(u,t,i,j)=>{
      const [r,d,c]=rows[dir===1?j:rows.length-j-1];
      const moon=role===3?.094*(1-r/outer)**2*(1-cos(tau*u)):0;
      return [fn(tau*u,r,dir*d),mix(c,ice,moon),jade,0,u,r/outer];
    },true);
    part(0);
  }
  lens(body,3,[
    [.003,.127,'5cd1b2'],[1.69,.119,'2dbd9c'],[2.32,.101,'079a8a'],
    [2.99,.074,'12697b'],[3.172,.059,'106f78'],[3.316,.042,'097679'],
    [3.35,.069,celadon],[3.404,.096,sea],[3.48,.061,'024e68'],
    [3.724,.032,'126882'],[3.795,.039,malachite]
  ]);
  rim(body,3.788,0,.064,gold);
  rim(body,3.87,0,.017,wire);
  for(const d of far?[1]:[1,-1]){
    rim(body,3.397,.092*d,.021,honey);
    if(far)continue;
    rim(body,3.193,.064*d,.011,wire);
    rim(body,3.726,.036*d,.018,wire);
    // Paired, tapering cloud hooks are set into the deep blue annulus.
    for(let i=0;i<24;i++){
      const a=tau*i/24;
      for(const s of [-1,1]){
        const line=t=>body(a+s*.131*t,3.522+.104*cos(PI*t),d*(.086+.012*sin(PI*t)));
        tube(line,.0125,honey,seg(13,8,4),4);
        if(close&&d===1){
          const curl=t=>{
            const b=PI*(1.862*t-.52),w=.996-.63*t;
            return body(a+s*(.077+.02*cos(b)*w),3.597+.083*sin(b)*w,.093);
          };
          tube(curl,t=>.007+.006*(1-t),wire,21,5);
          dot(curl(1),.016,.016,pearl);
        }
      }
      dot(body(a,3.557,d*.071),.046,.046,i%3?opal:celadon,i%3?nacre:crystal);
    }
  }
  // Low water-leaf terminals hold a pair of airy necklaces to either side.
  // The clear outer arc casts no dense shadow across the white mantle.
  for(const s of [-1,1]){
    const stem=t=>V(s*(.747+.318*t+.077*sin(PI*t)),-.423+1.219*t,-2.561-.607*t);
    tube(stem,t=>.111+.081*(1-t)**6+.037*t**5,gold,seg(31,13,4),seg(12,7,5));
    for(const side of [-1,1]){
      if(!far)tube(t=>stem(t).add(V(side*(.057+.14*sin(t*PI)),0,.024)),.022,wire,seg(23,9,4),5);
      const j=side*.112;
      const brace=t=>V(s*(1.364+.305*t),5.728+j+.277*t,bz+(hz-bz)*t);
      tube(brace,.034,gold,seg(9,4,2),seg(8,5,4));
    }
    const anchor=(t,i)=>{
      const a=s*(1.017+1.297*t);
      const w=sin(PI*t),r=3.826+(.313+.159*i)*w;
      return body(a,r,.018+.13*w).add(V(0,-(.331+.084*i)*w,0));
    };
    for(const k of far?[1]:[0,1,2]){
      tube(t=>anchor(t,k),k===1?.014:.009,k===1?gold:wire,seg(52,29,14),4);
      if(far)continue;
      const n=k===1?32:28;
      for(let j=1;j<n;j++){
        const p=anchor(j/n,k),r=k===1?.028:.022;
        dot(p,r,r,(k+j)%5?pearl:celadon);
      }
    }
    for(let j=0;j<4;j++){
      const top=anchor((j+.93)/5,2);
      const h=[.186,.409,.612,.419][j];
      const end=top.clone().add(V(.047*s,-h,.038));
      tube(t=>top.clone().lerp(end,t),.009,wire,2,4);
      dot(top,.047,.047,honey,au);
      dot(end,.034,.044,gold,au);
      dot(end.clone().add(V(0,-.113,0)),.054,.109,j%2?celadon:opal,crystal);
      if(close)for(let k=1;k<=5;k++)dot(top.clone().lerp(end,k/6),.018,.021,pearl);
    }
  }

  // The light around the face is centred a little above eye level, to
  // account for the upward view from the base of the five hall steps.
  lens(head,2,[
    [.003,.144,'fff0c4'],[.723,.136,'ffdf98'],[1.319,.103,'ffb758'],
    [1.82,.046,'ffc37a'],[1.923,.042,'fdc078'],[2.063,.072,'ffdb94'],
    [2.105,.058,'9de8d5'],[2.188,.043,'20b9a9'],[2.236,.024,sea]
  ]);
  rim(head,2.238,0,.053,gold);
  for(const d of far?[1]:[1,-1]){
    rim(head,2.087,.061*d,.016,wire);
    if(!far)rim(head,1.924,.041*d,.011,honey);
  }
  const n=20;
  for(let i=0;i<n;i++){
    const a=i*tau/n;
    for(const s of [-1,1]){
      const tip=t=>head(a+s*PI/n*(1-t),2.242+.217*t+.036*sin(2*PI*t),.024+.051*sin(PI*t));
      tube(tip,t=>.012+.009*sin(PI*t),honey,seg(21,12,5),seg(6,4,3));
      if(!far){
        const leaf=t=>head(a+s*.076*sin(PI*t)*(1-.54*t),2.259+.152*t,.047);
        tube(leaf,.009,wire,seg(16,10,4),4);
      }
    }
    dot(head(a,2.447,.037),.031,.031,pearl);
    if(far)continue;
    tube(t=>head(a,2.267+.069*t,.041),.011,honey,2,5);
    dot(head(a,2.329,.048),.048,.048,i%4?ice:red,crystal);
    // Five hundred granules catch the glints at close range. The continuous
    // gilt wire takes their place as they become smaller than a pixel.
    if(close)for(let k=0;k<25;k++){
      const p=head(a+tau*k/(n*25),2.167,.052);
      dot(p,.0096,.0096,k%5?wire:pearl,k%5?au:nacre);
    }
  }
  if(!far)rim(head,2.167,.049,.006,wire);
  add(geometry(),'水月玉屏與真珠圓光');
}
