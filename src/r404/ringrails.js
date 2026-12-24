// 七重欄楯 (T0366). One balustrade inside each of the seven rows of trees.
// A side of a ring is cut by the gold roads into fields. Every field gets one
// unbroken run of whole 2.5 m bays, set in the middle between its two roads,
// with a post at both ends. At the corner of a ring the two sides meet in one
// post. A stretch too short for four bays, or a corner too short for eight, is
// left open, so no fragment stands alone. East and west are the
// same, but for the runs in a lot given to a building (taken).
function ringRails404(rings,blocked,taken=()=>false,bay=2.5,least=4){
  const posts=[],rails=[],known=new Map();
  function run(ri,line){
    if(line.some(([x,z])=>taken(x,z)))return;
    let prev=null;
    for(const [i,[x,z]] of line.entries()){
      const id=x.toFixed(2)+','+z.toFixed(2);
      let p=known.get(id);
      if(!p){p={x,z,ri,j:(ri+i)&3};known.set(id,p);posts.push(p);}
      if(prev)rails.push({a:prev,b:p,ri});
      prev=p;
    }
  }
  for(const [ri,R] of rings.entries()){
    // The place at t metres along side k. One corner leads to the next side.
    const point=(k,t)=>[[t,R],[R,-t],[-t,-R],[-R,t]][k];
    const shut=(k,t)=>{const [x,z]=point(k,t);return blocked(x,z)||blocked(-x,z);};
    const step=.05,n=Math.round(R/step),arms=[];
    for(let k=0;k<4;k++){
      let from=null;const spans=[];
      for(let i=-n;i<=n+1;i++){
        const t=i>n?Infinity:i/n*R,free=i<=n&&!shut(k,t);
        if(free&&from==null)from=t;
        if(!free&&from!=null){spans.push([from,Math.min(R,(i-1)/n*R)]);from=null;}
      }
      const first=spans.find(s=>s[0]===-R),last=spans.find(s=>s[1]===R);
      arms.push({first,last});
      for(const [a,b] of spans){
        if(a===-R||b===R)continue;
        const m=Math.floor((b-a)/bay+.001);
        if(m>=least)run(ri,Array.from({length:m+1},(_,i)=>point(k,(a+b)/2+(i-m/2)*bay)));
      }
    }
    // Side k ends where side k+1 begins.
    for(let k=0;k<4;k++){
      const next=(k+1)%4,a=arms[k].last,b=arms[next].first;
      if(!a||!b)continue;
      const u=Math.floor((a[1]-a[0])/bay+.001),v=Math.floor((b[1]-b[0])/bay+.001);
      if(u+v<2*least||Math.min(u,v)<2)continue;
      run(ri,[...Array.from({length:u},(_,i)=>point(k,R-(u-i)*bay)),
        ...Array.from({length:v+1},(_,i)=>point(next,-R+i*bay))]);
    }
  }
  return {posts,rails};
}
