// Plan and check the flights between neighbouring stops of each sight.
// A probe for a renderer that runs the built page (see README):
//   module.exports({P, step, log, out, base, only})
// It reads the installed geometry around each pair, marks it in a grid, finds
// an open way and keeps the way only when the finished curve stays clear.
'use strict';
const fs=require('node:fs');
module.exports=async({P,step,log,out,base,only,wait})=>{
  const {THREE,player,renderer}=globalThis.__S,EYE=1.6;
  const known=base&&fs.existsSync(base)?JSON.parse(fs.readFileSync(base,'utf8')):{};
  const result={},report=[];
  const directory=P.roam.directory,sights=globalThis.__S.gatherSights404(directory);
  renderer.render=()=>{};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const eye=d=>V(d.x,(d.y||d.floor||0)+EYE,d.z);
  const box=new THREE.Box3(),ball=new THREE.Sphere(),m=new THREE.Matrix4(),w=new THREE.Matrix4();
  // Light, water skins and the sky are not things one can bump into.
  const solid=o=>{
    const k=Array.isArray(o.material)?o.material[0]:o.material;
    if(!k||k.blending===THREE.AdditiveBlending||k.visible===false)return false;
    if(k.depthWrite===false||k.side===THREE.BackSide)return false;
    return !/水面|天華|飄|散華|花雨|falling|sky/i.test(o.name||'');
  };
  function shown(o){for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;}
  const seen=new Map();
  function gather(area,store){
    P.scene.updateMatrixWorld();
    P.scene.traverse(o=>{
      if(!o.isMesh||!o.geometry?.attributes.position||!solid(o)||!shown(o))return;
      const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();
      const n=o.isInstancedMesh?o.count:1;
      for(let i=0;i<n;i++){
        if(o.isInstancedMesh){o.getMatrixAt(i,m);w.multiplyMatrices(o.matrixWorld,m);}else w.copy(o.matrixWorld);
        ball.copy(g.boundingSphere).applyMatrix4(w);
        if(!(ball.radius>0)||ball.radius>2500||!area.intersectsSphere(ball))continue;
        const e=w.elements,key=g.uuid+e.map(v=>v.toFixed(2)).join();
        if(!store.has(key))store.set(key,{g,w:w.clone(),name:o.name||o.parent?.name||k(o)});
      }
    });
  }
  const k=o=>o.material?.name||o.material?.type||'?';
  function grid(area,res,store){
    const lo=area.min,n=['x','y','z'].map(a=>Math.max(2,Math.ceil((area.max[a]-lo[a])/res)+1)),[nx,ny,nz]=n;
    const d=new Float32Array(nx*ny*nz).fill(1e9),who=new Uint16Array(nx*ny*nz),names=[''];
    const a=V(),b=V(),c=V(),p=V();
    for(const {g,w,name} of store.values()){
      let id=names.indexOf(name);if(id<0){id=names.length;names.push(name);}
      const at=g.attributes.position,ix=g.index,count=ix?ix.count:at.count;
      const from=g.drawRange.start,to=Math.min(count,from+g.drawRange.count);
      const q=i=>ix?ix.getX(i):i;
      for(let i=from;i+2<to;i+=3){
        a.fromBufferAttribute(at,q(i)).applyMatrix4(w);b.fromBufferAttribute(at,q(i+1)).applyMatrix4(w);c.fromBufferAttribute(at,q(i+2)).applyMatrix4(w);
        if(Math.max(a.x,b.x,c.x)<lo.x||Math.min(a.x,b.x,c.x)>area.max.x||Math.max(a.y,b.y,c.y)<lo.y||Math.min(a.y,b.y,c.y)>area.max.y||
          Math.max(a.z,b.z,c.z)<lo.z||Math.min(a.z,b.z,c.z)>area.max.z)continue;
        const side=Math.sqrt(Math.max(a.distanceToSquared(b),b.distanceToSquared(c),c.distanceToSquared(a)));
        const s=Math.min(1200,Math.ceil(side/(res*.7)));
        for(let u=0;u<=s;u++)for(let v=0;v<=s-u;v++){
          const f=s?u/s:0,h=s?v/s:0;
          p.x=a.x+(b.x-a.x)*f+(c.x-a.x)*h;p.y=a.y+(b.y-a.y)*f+(c.y-a.y)*h;p.z=a.z+(b.z-a.z)*f+(c.z-a.z)*h;
          const x=Math.round((p.x-lo.x)/res),y=Math.round((p.y-lo.y)/res),z=Math.round((p.z-lo.z)/res);
          if(x<0||y<0||z<0||x>=nx||y>=ny||z>=nz)continue;
          const j=x+nx*(y+ny*z);d[j]=0;who[j]=id;
        }
      }
    }
    // Exact squared distance to the nearest marked cell, one axis at a time.
    const line=(count,stride,start)=>{
      const f=new Float64Array(count),v=new Int32Array(count),t=new Float64Array(count+1);
      for(let i=0;i<count;i++)f[i]=d[start+i*stride];
      let r=0;v[0]=0;t[0]=-1e20;t[1]=1e20;
      for(let i=1;i<count;i++){
        let s;do{const u=v[r];s=((f[i]+i*i)-(f[u]+u*u))/(2*i-2*u);}while(s<=t[r]&&--r>=0);
        r++;v[r]=i;t[r]=s;t[r+1]=1e20;
      }
      r=0;for(let i=0;i<count;i++){while(t[r+1]<i)r++;d[start+i*stride]=(i-v[r])**2+f[v[r]];}
    };
    for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)line(nx,1,nx*(y+ny*z));
    for(let z=0;z<nz;z++)for(let x=0;x<nx;x++)line(ny,nx,x+nx*ny*z);
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)line(nz,nx*ny,x+nx*y);
    for(let i=0;i<d.length;i++)d[i]=Math.sqrt(d[i])*res;
    const cell=p=>{const c=[Math.round((p.x-lo.x)/res),Math.round((p.y-lo.y)/res),Math.round((p.z-lo.z)/res)];
      return c.some((v,i)=>v<0||v>=n[i])?-1:c[0]+nx*(c[1]+ny*c[2]);};
    const near=(p,r)=>{const s=new Set(),h=Math.ceil(r/res);for(let i=-h;i<=h;i++)for(let j=-h;j<=h;j++)for(let l=-h;l<=h;l++){
      const c=cell(V(p.x+i*res,p.y+j*res,p.z+l*res));if(c>=0&&who[c])s.add(names[who[c]]);}return [...s];};
    const point=j=>V(lo.x+(j%nx)*res,lo.y+(Math.floor(j/nx)%ny)*res,lo.z+Math.floor(j/nx/ny)*res);
    return {d,cell,point,nx,ny,nz,near,at:p=>{const c=cell(p);return c<0?-1:d[c];}};
  }
  function search(q,A,B,open){
    const {d,nx,ny,nz,point}=q,start=q.cell(A),goal=q.cell(B),cost=new Float32Array(d.length).fill(Infinity),prev=new Int32Array(d.length).fill(-1);
    const heap=[[0,start]],G=point(goal),push=e=>{heap.push(e);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}};
    const pop=()=>{const r=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[i][0]<=heap[c][0])break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c;}}return r;};
    const gx=goal%nx,gy=Math.floor(goal/nx)%ny,gz=Math.floor(goal/nx/ny);
    cost[start]=0;let count=0;
    while(heap.length&&count++<6e6){
      const [,j]=pop();if(j===goal){const path=[];for(let i=j;i!==-1;i=prev[i])path.push(point(i));return path.reverse();}
      if(prev[j]===-2)continue;const own=cost[j];
      const x=j%nx,y=Math.floor(j/nx)%ny,z=Math.floor(j/nx/ny);
      for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){
        if(!a&&!b&&!c)continue;const X=x+a,Y=y+b,Z=z+c;if(X<0||Y<0||Z<0||X>=nx||Y>=ny||Z>=nz)continue;
        const i=X+nx*(Y+ny*Z);if(!open(i))continue;
        const g=own+Math.hypot(a,b*1.15,c)*(1+.7*Math.exp(-d[i]/1.1));
        if(g<cost[i]-1e-4){cost[i]=g;prev[i]=j;push([g+Math.hypot(X-gx,Y-gy,Z-gz),i]);}
      }
    }
    return null;
  }
  const curve=points=>{const c=new THREE.CatmullRomCurve3(points,false,'centripetal');c.arcLengthDivisions=160;return c;};
  const yaws=[0,1.5708,3.1416,-1.5708];
  const pairs=[];
  for(const s of sights)for(let i=1;i<s.stops.length;i++)pairs.push([s,s.stops[i-1],s.stops[i]]);
  for(const [s,a,b] of pairs){
    const key=a.key+'>'+b.key;
    if(only&&!only.includes(s.key))continue;
    if(a.angle!=null||b.angle!=null||!globalThis.__S.flies404(a,b))continue;
    P.visits402.travel(b);const B=eye(b);P.visits402.travel(a);const A=eye(a),len=A.distanceTo(B);
    if(len>200){report.push(key+' too far '+len.toFixed(0));continue;}
    const pad=Math.min(26,Math.max(1.6,.45*len));
    box.setFromPoints([A,B]).expandByScalar(pad);box.min.y=Math.max(box.min.y,Math.min(.55,A.y-.5,B.y-.5));
    const store=new Map(),spots=[A,A.clone().lerp(B,.33),A.clone().lerp(B,.67),B];
    for(const [n,p] of spots.entries())for(const [h,yaw] of [...yaws,a.yaw,b.yaw].entries()){
      if(n%3&&h>3)continue;
      P.visits402.travel(n<2?a:b);
      Object.assign(player,{x:p.x,y:p.y,z:p.z,feet:p.y-EYE,yaw,pitch:n%3?-.2:0,flying:true});
      step();gather(box,store);
    }
    await wait();
    const size=box.getSize(V());let res=Math.max(.035,Math.cbrt(size.x*size.y*size.z/3.2e6));
    let q=grid(box,res,store);
    const da=q.at(A),db=q.at(B),r=Math.min(.75,Math.max(.17,.8*Math.min(da,db)));
    const old=(known[key]||[]).find(f=>{const p=V(f[0],f[1],f[2]),e=V(...f.slice(-3)),slack=Math.min(.5,Math.max(.04,.07*p.distanceTo(e)));return p.distanceTo(A)<=slack&&e.distanceTo(B)<=slack;});
    const free=(p,r0=r)=>{const j=q.cell(p);if(j<0)return false;const D=q.d[j]+res*.5;
      return D>=r0||p.distanceTo(A)<Math.max(.5,3*da)&&D>=Math.min(r,.72*da)||p.distanceTo(B)<Math.max(.5,3*db)&&D>=Math.min(r,.72*db);};
    const clear=(points,r0)=>{const c=curve(points),L=c.getLength(),n=Math.max(40,Math.ceil(L/res*1.5));let low=9;
      for(let i=0;i<=n;i++){const p=c.getPointAt(i/n);if(!free(p,r0))return 0;low=Math.min(low,q.at(p));}return {L,low};};
    let points=null,ok=null,note='';
    if(old){const f=[];for(let i=0;i<old.length;i+=3)f.push(V(old[i],old[i+1],old[i+2]));f[0].copy(A);f[f.length-1].copy(B);

      // A finer or coarser grid moves the edges by a few centimetres.
      ok=clear(f,.8*r);if(ok){points=f;note='kept';}else note='OLD PATH BLOCKED ';}
    if(!ok){points=[A,B];ok=clear(points);if(ok)note+='straight';}
    if(!ok){
      const path=search(q,A,B,i=>free(q.point(i)));
      if(!path)note+='no way';
      else{
        path[0]=A;path[path.length-1]=B;
        for(const reach of [1e9,24,12,7,4]){
          const pts=[A];let i=0;
          while(i<path.length-1){
            let j=Math.min(path.length-1,i+reach);
            const line=(p,e)=>{const n=Math.ceil(p.distanceTo(e)/res*1.6);for(let h=0;h<=n;h++)if(!free(p.clone().lerp(e,h/n)))return false;return true;};
            while(j>i+1&&!line(path[i],path[j]))j--;
            pts.push(path[j]);i=j;
          }
          ok=clear(pts);if(ok){points=pts;note+='around '+(pts.length-2);break;}
        }
        if(!ok)note+='curve touches';
        else if(ok.L>2.4*len+8){note+=' long '+ok.L.toFixed(0);ok=null;}
      }
    }
    if(ok)result[key]=points.flatMap(p=>[p.x,p.y,p.z].map(v=>+v.toFixed(2)));
    report.push([ok?'fly ':'CUT ',s.key,key,'len',len.toFixed(1),'res',res.toFixed(2),'ends',da.toFixed(2),db.toFixed(2),'need',r.toFixed(2),ok?'low '+ok.low.toFixed(2)+' L '+ok.L.toFixed(1):'near '+q.near(da<db?A:B,Math.max(.2,Math.min(da,db)+res)).slice(0,4),note].join(' '));
    log(report.at(-1));q=null;await wait();
  }
  fs.writeFileSync(out,JSON.stringify(result));log('flights',Object.keys(result).length);
};
