// Survey the actual petals and figures after mounting. Check the whole
// aisle, each seat and the unoccupied space at the former tree seats.
'use strict';
const assert=require('node:assert/strict');
// A split UV is fine, a slit through a lip or an eyelid is visible from
// the side. Count the actual edges after unpacking and welding positions.
function checkFace(g,key){
  const [x,y]=key==='wenshu'?[-.008,.842]:[.009,.860];
  const p=g.attributes.position,ix=g.index.array,ids=new Map(),edges=new Map();
  const face=new Uint32Array(p.count);
  for(let i=0;i<p.count;i++){
    const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);
    if(Math.abs(X-x)>.033||Math.abs(Y-y)>.026||Z<.026)continue;
    const point=[X,Y,Z].join(',');
    if(!ids.has(point))ids.set(point,ids.size+1);
    face[i]=ids.get(point);
  }
  for(let i=0;i<ix.length;i++){
    const a=face[ix[i]],b=face[ix[i%3===2?i-2:i+1]];
    if(!a||!b)continue;
    assert.notEqual(a,b,key+' collapsed face edge');
    const pair=Math.min(a,b)*(ids.size+1)+Math.max(a,b);
    edges.set(pair,(edges.get(pair)||0)+1);
  }
  assert(edges.size>1000&&[...edges.values()].every(n=>n===2),key+' open face seam');
}
module.exports=function checkAssembly(a){
  const {assembly404:b,gates404:g,window:win,LOW}=a;
  const {abs,hypot,sin,cos,min,max}=Math;
  const {onRoad,inFrame}=win.__roads;
  const close=(x,y,e=.0001)=>assert(abs(x-y)<e,x+' != '+y);
  const clearance=(s,p)=>hypot(s.x-p.x,s.z-p.z)-s.r-p.r;
  const all=[];
  function inspect(slots,{seats,meshOf}){
    const counts={};
    for(const [i,s] of slots.entries()){
      const key=s.speaker||s.kind,figure=meshOf[key],k=counts[key]||0,e=figure.instanceMatrix.array;
      counts[key]=k+1;
      close(e[16*k+12],s.x);close(e[16*k+14],s.z);
      close(e[16*k+8],s.H*sin(s.yaw));close(e[16*k+10],s.H*cos(s.yaw));
      let r2=0,top=0;
      function measure(m,start,count){
        const p=m.geometry.attributes.position.array,M=m.instanceMatrix.array;
        for(let j=start*16;j<(start+count)*16;j+=16){
          const dx=M[j+12]-s.x,dz=M[j+14]-s.z;
          for(let k=0;k<p.length;k+=3){
            const x=p[k],y=p[k+1],z=p[k+2];
            const X=dx+M[j]*x+M[j+4]*y+M[j+8]*z,Z=dz+M[j+2]*x+M[j+6]*y+M[j+10]*z;
            r2=max(r2,X*X+Z*Z);top=max(top,M[j+13]+M[j+1]*x+M[j+5]*y+M[j+9]*z);
          }
        }
      }
      measure(figure,k,1);
      const body=Math.sqrt(r2);
      for(const m of seats){
        const n=m.count/slots.length;assert(Number.isInteger(n)&&n>0);
        measure(m,n*i,n);
      }
      const r=Math.sqrt(r2);
      assert(body<r&&r>1.96&&r<3.01&&top<5.31);
      all.push({...s,r,top});
    }
    // Before the survey, unused identity matrices put extra overlapping
    // copies of the three images in the centre of the principal pool.
    for(const [key,m] of Object.entries(meshOf))assert.equal(m.count,counts[key]);
  }
  inspect(b.slots,b.meshes);
  for(const key of ['images','treeMeshes','triads'])assert(!(key in b));
  assert.equal(all.length,(LOW?7:9)*6);
  assert(all.every(s=>['teach','bodhi','monk'].includes(s.kind)));
  const [hearts,plinths]=b.supports;
  assert.equal(hearts.at.length,all.length);assert.equal(plinths.at.length,b.groups.length);
  for(const {mesh,at} of b.supports){
    mesh.geometry.computeBoundingBox();
    assert.equal(mesh.count,at.length);
    assert(mesh.geometry.attributes.position.array.every(Number.isFinite));
    assert(mesh.geometry.boundingBox.min.y>=0&&mesh.geometry.boundingBox.min.y<.004);
  }
  const tops=hearts.mesh.geometry.boundingBox.max.y;
  for(const [x,y,z,k] of hearts.at){
    const seat=all.find(p=>p.x===x&&p.z===z);
    assert(seat);close(k,seat.H);close(y,seat.seatY||0);
    close(y+tops*k,y+.02+.09*k,.012);
  }
  close(plinths.mesh.geometry.boundingBox.max.y,hearts.at.find(p=>p[1]>0)[1],.03);
  assert.equal(b.groups.length,6);
  // Both sides have all three speakers. Each seat is occupied exactly once
  // across the live levels, including while one of a pair is close to us.
  const teachers=['guanyin','puxian','wenshu'];
  for(const side of [-1,1]){
    const half=b.groups.filter(g=>Math.sign(g.cx)===side);
    assert.deepEqual(Array.from(half,g=>g.speaker).sort(),teachers);
  }
  for(const key of teachers){
    const {count,levels}=b.meshes.meshOf[key];
    assert.equal(count,2);
    assert.equal(levels.length,2);
    const seen=new Set();
    for(const m of levels){
      for(let i=0;i<m.count;i++){
        const e=m.instanceMatrix.array.subarray(i*16,i*16+16);
        const s=all.find(s=>s.speaker===key&&hypot(s.x-e[12],s.z-e[14])<.001);
        assert(s&&!seen.has(s),'Misplaced or duplicated '+key);
        close(e[13],s.seatY+.02+s.H*.066);close(e[5],s.H);
        close(e[8],s.H*sin(s.yaw));close(e[10],s.H*cos(s.yaw));
        seen.add(s);
      }
    }
    assert.equal(seen.size,2);
    if(key==='guanyin')continue;
    const [near,far]=levels.map(m=>m.geometry);
    // The two eyelids and lips are sculpted directly into the near mesh.
    assert.equal(near.index.count/3,key==='wenshu'?27233:26134);
    checkFace(near,key);
    assert(far.index.count>0&&far.index.count<3000*3);
    for(const name of ['position','normal','uv','relief408']){
      const attr=near.attributes[name];
      assert.equal(far.attributes[name],attr);assert.equal(attr.count,near.attributes.position.count);
      assert(attr.array.every(Number.isFinite));
    }
    for(const g of [near,far])assert(g.index.array.every(i=>i<g.attributes.position.count));
    close(near.boundingBox.min.y,0);close(near.boundingBox.max.y,1);
  }
  // A hidden figure still blocks a walk. Sample the old plinths in
  // both layouts, offset just enough to resolve a circular obstacle.
  function open(x,z,dx,dz){
    for(const j of [0,1,-1]){
      const X=x+j*dx+.13,Z=z+j*dz+.09,p={x:X,z:Z,feet:0};
      a.walk404.resolve(p);close(p.x,X);close(p.z,Z);
    }
  }
  for(const side of [-1,1]){
    // The west gallery has since been built over the four plinths there.
    for(const z of [63.5,80.5])assert(a.poolTower404.clear(-24+side*9.8,z));
    for(const u of [59.35,72.28]){
      open(side*u,79,-4.81,-side*2.125);
      open(side*79,u,2.125,side*4.81);
    }
  }
  // Use the large-model railing profiles, including the crowns of posts.
  const half=m=>{
    const geom=m.o.geometry;if(!geom.boundingBox)geom.computeBoundingBox();
    const {min:a,max:b}=geom.boundingBox;
    return [max(abs(a.x),abs(b.x)),max(abs(a.z),abs(b.z))];
  };
  const post=half(g.batches.find(m=>m.where===g.posts));
  const panel=half(g.batches.find(m=>m.where===g.panels));
  let rail=Infinity,spacing=Infinity,aisle=Infinity,street=Infinity,gaps=0;
  for(const [index,s] of all.entries()){
    const {x,z,r}=s;
    for(let k=0;k<index;k++){
      const q=all[k],d=clearance(s,q);
      spacing=min(spacing,d);
      if(d>3)continue;
      const t=(s.r+d/2)/(s.r+d+q.r);
      const X=x+(q.x-x)*t,Z=z+(q.z-z)*t,p={x:X,z:Z,feet:0};
      a.walk404.resolve(p);close(p.x,X);close(p.z,Z);gaps++;
    }
    for(const yaw of [0,1,2,3,4,5]){
      const p={x:x+sin(yaw)*.1,z:z+cos(yaw)*.1,feet:0};
      a.walk404.resolve(p);
      assert(hypot(p.x-x,p.z-z)>r+.19,'walk through lotus');
    }
    const high={x:x+.1,z,feet:s.top+.03};
    a.walk404.resolve(high);close(high.x,x+.1);close(high.z,z);
    for(const [px,,pz,scale] of g.posts){
      if(abs(x-px)>8||abs(z-pz)>8)continue;
      rail=min(rail,hypot(x-px,z-pz)-r-hypot(...post)*scale);
    }
    for(const [px,,pz,k,yaw] of g.panels){
      const X=x-px,Z=z-pz;
      if(abs(X)>9||abs(Z)>9)continue;
      rail=min(rail,hypot(max(0,abs(X*cos(yaw)-Z*sin(yaw))-panel[0]*k),
        max(0,abs(X*sin(yaw)+Z*cos(yaw))-panel[1]*k))-r);
    }
    let m=0;
    while(m<20&&!onRoad(x,z,r+m)&&!inFrame(x,z,r+m))m+=.05;
    street=min(street,m-.05);
    assert(!a.poolTower404.clear(x,z,r+1));
    assert(!a.lecture404.reserved(x,z));
    assert(!a.houses404.sites.some(o=>hypot(o.x-x,o.z-z)<22*o.s+r));
    assert(!a.classic404.ground.some(o=>hypot(o.x-x,o.z-z)<o.extent*o.s*1.8+r));
    for(const o of a.plinths404.stands)assert(hypot(o.position.x-x,o.position.z-z)>20*o.scale.x+r);
    for(const [X,,Z,k] of a.realm402.extras)assert(hypot(X-x,Z-z)>6*k+r);
    for(const [X,,Z,k] of a.realm402.treeSets.flat())assert(hypot(X-x,Z-z)>3.35*k+r);
    for(const c of a.PERCH)if(c.p.y<s.top+1.5)assert(hypot(x-c.p.x,z-c.p.z)>r+1);
    // The flight floor falls at most .32 m for each metre from a crown.
    const floor=a.birdFlight404.altitude(x,z,{spread:0});
    assert(floor-.32*r>s.top);
  }
  assert(spacing>.62,'lotus clearance '+spacing);assert(rail>.72,'rail clearance '+rail);
  assert(street>1,'street or pond clearance '+street);
  for(const q of b.groups){
    const {x,z,rot,first,n}=q;
    const fx=sin(rot),fz=cos(rot),teacher=all[first];
    assert.equal(teacher.kind,'teach');assert.equal(teacher.speaker,q.speaker);
    assert(all.slice(first+1,first+n+1).every(s=>s.kind!=='teach'&&!s.speaker));
    close(teacher.x,x);close(teacher.z,z);close(teacher.yaw,rot);
    assert.equal(n,LOW?6:8);
    let end=0;
    for(let i=first+1;i<=first+n;i++){
      const s=all[i],dx=s.x-x,dz=s.z-z;
      const lateral=dx*fz-dz*fx;
      close(dx+sin(s.yaw)*hypot(dx,dz),0);close(dz+cos(s.yaw)*hypot(dx,dz),0);
      assert(dx*fx+dz*fz>0);
      assert(all.slice(first+1,first+n+1).some(o=>abs((o.x-x)*fz-(o.z-z)*fx+lateral)<.001&&o.kind===s.kind));
      end=max(end,dx*fx+dz*fz+s.r);
      aisle=min(aisle,2*(abs(lateral)-s.r));
    }
    close(hypot(q.cx-x,q.cz-z),(end-teacher.r)/2,.09);
    for(let f=3.2;f<30.1;f+=.15){
      const X=x+fx*f,Z=z+fz*f,p={x:X,z:Z,feet:0};
      a.walk404.resolve(p);close(p.x,X);close(p.z,Z);
    }
  }
  assert(gaps>20);assert(aisle>1.55,'listener aisle '+aisle);
  const saved=[...a.keys];a.keys.clear();
  try{
    for(const q of b.groups){
      const fx=sin(q.rot),fz=cos(q.rot);
      const p={x:q.x+fx*17.1,z:q.z+fz*17.1,yaw:q.rot,feet:0,onGround:true};
      a.walk404.stop();a.keys.add('KeyW');
      for(let i=0;i<154;i++)a.walk404.move(1/30,p);
      const stop=hypot(p.x-q.x,p.z-q.z);
      assert(stop>3.14&&stop<3.2,'blocked central approach or passed into the flower');
      a.walk404.stop();a.keys.clear();
      const drop={x:q.x+.1,z:q.z,flying:true,feet:5.32,yaw:0};
      for(let i=0;i<54;i++){a.walk404.move(1/30,drop);drop.feet-=.1;}
      close(hypot(drop.x-q.x,drop.z-q.z),stop,.001);
    }
  }finally{a.walk404.stop();a.keys.clear();for(const k of saved)a.keys.add(k);}
  console.log(LOW?'touch':'desktop',all.length,'seats, minimum m',
    {rail:+rail.toFixed(3),spacing:+spacing.toFixed(3),street:+street.toFixed(2),aisle:+aisle.toFixed(3)});
};
if(require.main===module)(async()=>{
  for(const low of [false,true])module.exports(await require('./simulation.cjs')(low));
})().catch(e=>{console.error(e);process.exitCode=1;});
