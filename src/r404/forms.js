// Cross section of a polished jewel in its own coordinates. The same
// half-spaces are used by the eye-ray shader and the modelling tool.
const emerald404=[[1,.39],[.27,1],[-.27,1],[-1,.39],[-1,-.394],[-.416,-1],[.416,-1],[1,-.394]];
const long404=1.713;
// Modelling primitives. Metres, Y up, +Z south. Each surface retains its own UV
// frame, material and wind weight, including the tiny fittings on a pearl thread.
function atelier404(T,record=false) {
  let patches=[];
  const {cos,sin,PI}=Math, tau=PI*2, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const P=(a,r,h=0)=>V(sin(a)*r,h,cos(a)*r), up=V(0,1,0);
  const colors=new Map();
  function rgb(x){
    if(typeof x!=='string')return x;
    let c=colors.get(x);
    if(!c){c=new T.Color('#'+x).toArray();colors.set(x,c);}
    return c;
  }
  const mix=(a,b,f)=>{a=rgb(a);b=rgb(b);return a.map((v,i)=>v+(b[i]-v)*f);};
  const cubic=(p,q,r,s)=>t=>{
    const u=1-t;
    return p.clone().multiplyScalar(u*u*u).addScaledVector(q,3*u*u*t).addScaledVector(r,3*u*t*t).addScaledVector(s,t*t*t);
  };
  // Shared palette. Gold, stone and glass have different reflection and transmission lobes.
  const au=0,jade=1,crystal=2,cinnabar=3,foliage=4,silk=5,nacre=6,lamp=7,marble=8,wood=9,silver=10,twig=11,bodhi=12;
  const gold='f29d30', bright='ffdc80', snow='fbf4e3', malachite='068e8c', lake='0786a2', garnet='ea3452';
  const xyz=[],face=[],ink=[],finish=[],uv=[],wind=[],seams=[],roles=[];
  let role=-1;
  function part(i){role=i;}
  function vertex(p,c,k,u=0,v=0,w=0){
    const i=finish.length, a=rgb(c);
    xyz.push(p.x,p.y,p.z);ink.push(a[0],a[1],a[2]);finish.push(k);uv.push(u,v);wind.push(w);roles.push(role);
    return i;
  }
  function grid(m,n,sample,wrap=false) {
    const off=finish.length;
    if(record)patches.push([off,m,n,wrap]);
    for(let j=0;j<=n;j++){
      for(let i=0;i<=m;i++){
        const u=i/m,t=j/n,[p,c,k,w,s=u,r=t]=sample(u,t,i,j);
        vertex(p,c,k,s,r,w);
        if(i*j){
          const a=off+(j-1)*(m+1)+i-1,b=a+m+1;
          face.push(a,a+1,b+1,a,b+1,b);
        }
      }
      if(wrap)seams.push(off+j*(m+1),off+j*(m+1)+m);
    }
  }
  function lathe(mid,rows,k,n=24,c=bright,flare=0,ribs=8,angle=0){
    grid(n,rows.length-1,(u,t,i,j)=>{
      const [r,h,col=c,f=flare]=rows[j],a=u*tau+angle;
      return [P(a,r*(1+f*cos(a*ribs)),h).add(mid),col,k];
    },true);
  }
  function ellipsoid(mid,r,h,c,k=nacre,m=12,n=7,w=0) {
    grid(m,n,(u,t)=>{
      const phi=(.0005+.999*t)*PI;
      return [P(u*tau,r*sin(phi),-h*cos(phi)).add(mid),c,k,w];
    },true);
  }
  function bead(q,r,h,c,k=nacre){
    const a=vertex(V(q.x,q.y-h,q.z),c,k),b=vertex(V(q.x,q.y+h,q.z),c,k);
    for(let j=0;j<5;j++) vertex(P(j*tau/5,r).add(q),c,k);
    for(let j=0;j<5;j++){const i=b+1+j,z=b+1+(j+1)%5;face.push(a,z,i,b,i,z);}
  }
  // Parallel transport prevents the tube from rolling at vertical tangents.
  function sweep(path,radius,c,k=au,n=12,m=8,flutes=0,groove=0,weight=0){
    let x,y,axis=up,p,r,col,w;
    grid(m,n,(u,t,i)=>{
      if(!i){
        p=path(t);
        const d=path(Math.min(1,t+.0005)).sub(path(Math.max(0,t-.0005))).normalize();
        if(Math.abs(axis.dot(d))>.97)axis=Math.abs(d.z)<.8?V(0,0,1):V(1);
        x=axis.clone().cross(d).normalize();y=d.clone().cross(x).normalize();axis=y;
        r=typeof radius==='function'?radius(t):radius;
        col=typeof c==='function'?c(t):c;w=typeof weight==='function'?weight(t):weight;
      }
      const a=tau*u,f=r*(1+groove*cos(flutes*a+t*2.32));
      return [p.clone().addScaledVector(x,f*cos(a)).addScaledVector(y,f*sin(a)),col,k,w];
    },true);
  }
  const rod=(a,b,r,c=gold,k=au,m=6)=>sweep(t=>a.clone().lerp(b,t),r,c,k,1,m);
  const ring=(p,r,w,c=gold,k=au,n=48,m=6)=>sweep(t=>P(t*tau,r).add(p),w,c,k,n,m);
  function box(p,width,height,depth,c,k,angle=0,bevel=0){
    const x=P(angle+PI/2,width/2),y=V(0,height/2),z=P(angle,depth/2);
    for(const [a,b,d] of [[x,y,z],[y,z,x],[z,x,y]])for(const sign of [-1,1]){
      const n=d.clone().multiplyScalar(sign),side=a.clone().multiplyScalar(sign);
      const h=side.length(),v=b.length(),e=Math.min(width*.195,height*.195,depth*.195,bevel);
      function at(u,t,s=0){return p.clone().add(n).addScaledVector(side,u).addScaledVector(b,t).addScaledVector(n,-s/n.length());}
      grid(1,1,(u,t)=>[at((2*u-1)*(1-e/h),(2*t-1)*(1-e/v)),c,k,0,u*h*2,t*v*2]);
      if(e>0)for(let i=0;i<4;i++){
        const sx=[-1,1,1,-1],sy=[-1,-1,1,1],j=(i+1)%4;
        grid(1,1,(u,t)=>{const w=.5*t*e;
          return [at((sx[j]+(sx[i]-sx[j])*u)*(1-(e-w)/h),(sy[j]+(sy[i]-sy[j])*u)*(1-(e-w)/v),w),c,k];});
      }
    }
  }
  // One sealed double rose cut. All edge loops are shared with the adjoining
  // facets, including the points at the two tables. Coordinates in this frame
  // also drive the refracted ray inside the solid in the fragment stage.
  const crystals=[];
  function brilliant(center,X,Y,unit,c,weight,accent,lod){
    const Z=X.clone().cross(Y),start=finish.length;
    const rings=lod===0?
      [[.394,-.526],[.727,-.404],[.962,-.129],[1,-.044],[1,.044],[.962,.129],[.727,.404],[.394,.526]]:
      lod===1?[[.394,-.526],[1,-.064],[1,.064],[.394,.526]]:[[1,0]];
    const first=vertex(center.clone().addScaledVector(Z,-unit*.526),c,bodhi,.5,.5,weight);
    const n=lod<3?8:4;
    for(let j=0;j<rings.length;j++){
      const [r,h]=rings[j],base=finish.length;
      for(let i=0;i<n;i++){
        let [x,y]=emerald404[i];
        if(lod===3){x=cos(i*PI*.5);y=sin(i*PI*.5);}
        if(lod===0&&(j===1||j===6)){
          // The star facets meet alternate midpoints, leaving a thin line
          // of light between two flights of broader, planar steps.
          const [xx,yy]=emerald404[(i+1)%n];
          x=(x+xx)*.532;y=(y+yy)*.532;
        }
        x*=r;y*=r;
        const p=center.clone().addScaledVector(X,unit*x).addScaledVector(Y,unit*y*long404).addScaledVector(Z,unit*h);
        vertex(p,c,bodhi,.5+x*.5,.5+y*.5,weight);
      }
      for(let i=0;i<n;i++){
        const a=base+i,b=base+(i+1)%n;
        if(!j)face.push(first,b,a);
        else if(lod===0&&(j===2||j===7))face.push(a-n,b-n,b,a-n,b,a);
        else face.push(a-n,b-n,a,b-n,b,a);
      }
    }
    const last=vertex(center.clone().addScaledVector(Z,unit*.526),c,bodhi,.5,.5,weight);
    for(let i=0;i<n;i++)face.push(last-n+i,last-n+(i+1)%n,last);
    crystals.push({start,end:last+1,X,Y,unit,accent,center,Z});
  }
  function framework({data,indices}){
    const base=finish.length;
    for(let j=0;j<data.length;j+=6){
      const [x,y,z,id,ridge,gap]=data.subarray(j,j+6);
      const l=Math.max(0,Math.min(1,.491+.186*ridge+.127*Math.sin(y*1.748)+.096*Math.cos(y*5.712)));
      xyz.push(x,y,z);ink.push(.282+.419*l,.439+.442*l,.557+.378*l);
      finish.push(id<1.5?silver:twig);
      uv.push(ridge,gap);wind.push(0);roles.push(id);
    }
    for(const i of indices)face.push(base+i);
  }
  // Closed surfaces whose control cages branch cannot be represented by
  // a rectangular UV patch. Keep the shared vertices at every junction.
  function sculpt({data,indices},material){
    const start=finish.length;
    for(let i=0;i<data.length;i+=6)
      vertex(V(data[i],data[i+1],data[i+2]),[data[i+3],data[i+4],data[i+5]],material);
    for(const i of indices)face.push(start+i);
  }
  function geometry(){
    const g=new T.BufferGeometry();
    for(const [key,a,size] of [['position',xyz,3],['jewel',ink,3],['finish',finish,1],['uv',uv,2],['flex',wind,1]]){
      g.setAttribute(key,new T.Float32BufferAttribute(a,size));
    }
    if(roles.some(k=>k>=0))g.setAttribute('organ404',new T.Float32BufferAttribute(roles,1));
    if(crystals.length){
      const frame=new Int16Array(4*finish.length),other=new Int16Array(frame.length);
      for(const {start,end,X,Y,Z,unit,accent,center} of crystals){
        const x=X.clone().multiplyScalar(32766),y=Y.clone().multiplyScalar(32766);
        for(let i=start;i<end;i++){
          const a=i*4,b=i*3;
          const depth=((xyz[b]-center.x)*Z.x+(xyz[b+1]-center.y)*Z.y+(xyz[b+2]-center.z)*Z.z)/unit;
          frame[a]=x.x;frame[a+1]=x.y;frame[a+2]=x.z;frame[a+3]=depth*32766;
          other[a]=y.x;other[a+1]=y.y;other[a+2]=y.z;other[a+3]=accent*32766;
        }
      }
      g.setAttribute('gemAxisX',new T.Int16BufferAttribute(frame,4,true));
      g.setAttribute('gemAxisY',new T.Int16BufferAttribute(other,4,true));
      g.userData.jewels=crystals.length;
      crystals.length=0;
    }
    if(record){g.userData.patches=patches;patches=[];}
    g.setIndex(face);g.computeVertexNormals();
    const normal=g.attributes.normal,v=V(),b=V();
    for(let i=0;i<seams.length;i+=2){
      const l=seams[i],r=seams[i+1];
      v.fromBufferAttribute(normal,l).add(b.fromBufferAttribute(normal,r)).normalize();
      normal.setXYZ(l,v.x,v.y,v.z);normal.setXYZ(r,v.x,v.y,v.z);
    }
    for(const a of [xyz,face,ink,finish,uv,wind,seams,roles])a.length=0;
    g.computeBoundingSphere();return g;
  }
  return {V,P,PI,tau,cos,sin,up,rgb,mix,part,cubic,lathe,grid,sculpt,brilliant,framework,ellipsoid,bead,rod,ring,sweep,box,geometry,
    vertexCount:()=>finish.length,
    au,jade,crystal,cinnabar,foliage,silk,nacre,lamp,marble,wood,silver,twig,bodhi,gold,bright,snow,malachite,lake,garnet};
}
