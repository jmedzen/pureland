// Bake the same neutral still pose as devalight.js. Eye coordinates remain
// continuous through the cornea. The iris map itself is baked once in world.py.
const assert=require('node:assert/strict');
const cornea=require('./eyes.cjs');
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const fade=(a,b,x)=>{const w=clamp((x-a)/(b-a),0,1);return w*w*(3-2*w);};
const rot=(y,z,a,cy,cz)=>{
  const c=Math.cos(a),s=Math.sin(a);
  return [(y-cy)*c-(z-cz)*s+cy,(z-cz)*c+(y-cy)*s+cz];
};
const teal=[null,[1.43,.458,.213],[.534,.298,1.32],[.418,1.15,.991]];
const dye=[null,[.015,.343,.519],[.638,.071,.228],[.417,.046,.594]];
function pose(mesh,tr,target){
  const g=mesh.geometry.clone();
  const {position:p,normal:n,finish,organ404,jewel}=g.attributes;
  const {incline,tone}=tr,lean=clamp(incline*.163,-.225,.244),turn=clamp(incline*.661,-.676,.883);
  const goal=target.clone().sub(tr.p).multiplyScalar(1/tr.s);
  const ex=goal.x*Math.cos(tr.a)-goal.z*Math.sin(tr.a);
  let ey=goal.y,ez=goal.x*Math.sin(tr.a)+goal.z*Math.cos(tr.a);
  [ey,ez]=rot(ey,ez,-lean,.341,.001);
  [ey,ez]=rot(ey,ez,-turn,.739,-.009);
  const seen=new Set();
  for(let i=0;i<p.count;i++){
    const part=organ404.getX(i),kind=finish.getX(i);
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const head=turn*(part===4?fade(.574,.714,y):part<=5||part===16?1:part===6?fade(.611,.684,y):0);
    const spine=lean*(part<15?fade(.285,.49,y):part===16?1:0);
    let [yy,zz]=rot(y,z,head,.739,-.009);
    [yy,zz]=rot(yy,zz,spine,.341,.001);
    p.setXYZ(i,x,yy,zz);
    const [ny,nz]=rot(n.getY(i),n.getZ(i),head+spine,0,0);
    n.setXYZ(i,n.getX(i),ny,nz);
    if(kind===23){
      const cx=Math.sign(x)*.03945,dx=ex-cx,dy=ey-.78228,dz=ez-.0964;
      const d=Math.hypot(dx,dy,dz),gy=dy/d,down=gy/Math.sqrt(.035+gy*gy);
      const u=(x-cx-.0198*clamp(dx/d,-.113,.113))/.01148;
      const v=(y-.78228-.00204*down+.00028)/.01184;
      cornea(g,i,u,v);
      seen.add(Math.sign(x));
      continue;
    }
    const a=jewel.getX(i),b=jewel.getY(i),c=jewel.getZ(i);
    if(tone&&(kind===16||kind===17||kind===19)){
      const l=Math.max(a,b,c);
      if(b>a*1.22)jewel.setXYZ(i,...teal[tone].map((t,j)=>l*t*(.537+.689*[a,b,c][j])));
      else if(a>b*1.87)jewel.setXYZ(i,...dye[tone].map((t,j)=>l*t+.27*[b,c,b][j]));
    }
    if(part===15&&kind===6){
      const k=fade(.45,.97,b)*.844;
      const base=[[a,b,c],[c*.67,a*.69,a],[a,.421*a+.578*b,b*.289],[a*.689,b*.82,a]][tone];
      jewel.setXYZ(i,...base.map((v,j)=>v*(1-k)+[1,.977,.91][j]*k));
    }
  }
  assert.equal(seen.size,2,'Both eyes must use the urna target');
  return g;
}
module.exports=function pilgrims(p,put){
  const {flight404:f}=p;
  f.seek(0);
  f.draw(f.hero.p);
  let near,pensive;
  for(const [i,tr] of f.travellers.entries()){
    const close=tr===f.hero||tr===f.pensive;
    const name=tr===f.hero?'十方菩薩 · 捧華供養':tr===f.pensive?'十方菩薩 · 思惟垂眸':'十方來覲 · '+String(i+1).padStart(2,'0');
    const g=pose(f.tiers[close?0:2].m,tr,f.target);
    put('pilgrim',name,g,[[...tr.p.toArray(),tr.s,tr.a]]);
    if(tr===f.hero)near=name;
    if(tr===f.pensive)pensive=name;
  }
  assert(near&&pensive);
  return {near,pensive,count:f.travellers.length,target:f.target.toArray()};
};
