// A crossing can hide completely behind a curled tile. Test the overlapping
// footprints of the actual triangles, including ridges, trims and tile caps.
// The vertical distance is affine on each overlap polygon and attains its
// minimum at a vertex or at the crossing of two projected edges.
const assert=require('node:assert/strict');
function clearance(roofs,side,south){
  const tiles=new Map(),upper=[],lower=[];
  const cell=.23;
  let smallest=Infinity,pairs=0;
  for(const {mesh,at} of roofs){
    const wing=mesh.name.startsWith('步廊 · 翠瓦');
    if(!wing&&!mesh.name.startsWith(south?'寶廊 · 翠瓦':'觀樹殿 · 下簷'))continue;
    const p=mesh.geometry.attributes.position.array,index=mesh.geometry.index.array;
    for(const [x,y,z,s,angle] of at){
      if(wing&&side*x<0)continue;
      const co=Math.cos(angle)*s,si=Math.sin(angle)*s;
      const v=i=>[side*(x+co*p[i*3]+si*p[i*3+2]),(south?1:-1)*(z-si*p[i*3]+co*p[i*3+2]),y+s*p[i*3+1]];
      for(let i=0;i<index.length;i+=3){
        const a=v(index[i]),b=v(index[i+1]),c=v(index[i+2]);
        const end=k=>Math.max(a[k],b[k],c[k]),start=k=>Math.min(a[k],b[k],c[k]);
        if(end(0)<12||start(0)>23||end(1)<12||start(1)>19)continue;
        const t={v:[a,b,c],s:start(0),t:start(1),e:end(0),f:end(1),y:wing?end(2):start(2)};
        (wing?lower:upper).push(t);
      }
    }
  }
  const scan=(p,fn)=>{
    for(let x=Math.floor(p.s/cell);x<=p.e/cell;x++)for(let z=Math.floor(p.t/cell);z<=p.f/cell;z++)fn(x*512+z);
  };
  for(const a of upper)scan(a,k=>{if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(a);});
  function corner(p,[a,b,c],s){
    const x=b[0]-a[0],y=b[1]-a[1],u=c[0]-a[0],v=c[1]-a[1],d=x*v-y*u;
    if(Math.abs(d)<1e-13)return;
    const w=((p[0]-a[0])*v-(p[1]-a[1])*u)/d;
    const h=((p[1]-a[1])*x-(p[0]-a[0])*y)/d;
    if(w>=0&&h>=0&&w+h<=1)smallest=Math.min(smallest,s*(p[2]-a[2]-w*(b[2]-a[2])-h*(c[2]-a[2])));
  }
  function edges(a,b,c,d){
    const x=b[0]-a[0],y=b[1]-a[1],u=d[0]-c[0],v=d[1]-c[1],det=x*v-y*u;
    if(Math.abs(det)<1e-13)return;
    const w=((c[0]-a[0])*v-(c[1]-a[1])*u)/det;
    const h=((c[0]-a[0])*y-(c[1]-a[1])*x)/det;
    if(w>=0&&h>=0&&w<=1&&h<=1)smallest=Math.min(smallest,a[2]+w*(b[2]-a[2])-c[2]-h*(d[2]-c[2]));
  }
  for(const b of lower)scan(b,k=>{
    if(!tiles.has(k))return;
    for(const a of tiles.get(k)){
      if(a.prev===b||a.s>b.e||a.e<b.s||a.f<b.t||a.t>b.f||a.y-b.y>=smallest)continue;
      a.prev=b;pairs++;
      for(let i=0;i<3;i++){
        corner(a.v[i],b.v,1);corner(b.v[i],a.v,-1);
        for(let j=0;j<3;j++)edges(a.v[i],a.v[(i+1)%3],b.v[j],b.v[(j+1)%3]);
      }
    }
  });
  assert(pairs&&Number.isFinite(smallest),'No covered junction');
  return smallest;
}
module.exports=court=>{
  for(const south of [true,false])for(const side of [-1,1]){
    const gap=clearance(court.batches,side,south);
    const junction=(side===1?'東':'西')+(south?'南':'北');
    console.log(junction,'roof clearance',gap.toFixed(4),'m');
    assert(gap>.06,'Insufficient clearance at '+junction);
  }
};
