// Cross section of a polished jewel in its own coordinates. The same
// half-spaces are used by the eye-ray shader and the modelling tool.
const emerald404=[[1,.39],[.27,1],[-.27,1],[-1,.39],[-1,-.394],[-.416,-1],[.416,-1],[1,-.394]];
const long404=1.713;
// Builders hand off exact-sized attributes. Only released pages return to
// the pool, so nested builders and worker transfers cannot alias a mesh.
const scratch406={vertices:[],faces:[],limit:64};
// Modelling primitives. Metres, Y up, +Z south. Each surface retains its own UV
// frame, material and wind weight, including the tiny fittings on a pearl thread.
function atelier404(T,record=false,round=false) {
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
  // Append into small reusable pages. A detailed canopy used to repeatedly
  // grow seven large arrays, retaining old copies until garbage collection.
  // Preserve double precision positions for the gemstone depth calculation.
  const page=1024,pages=[],indices=[],seams=[];
  let role=-1,hasRoles=false,count=0,used=0,slot,tri;
  function write(x,y,z,r,g,b,k,u,v,w,id){
    const i=count++,a=i%page,j=3*a;
    if(!a)slot=pages[i/page]=scratch406.vertices.pop()||{
      position:new Float64Array(page*3),jewel:new Float32Array(page*3),
      finish:new Float32Array(page),uv:new Float32Array(page*2),
      flex:new Float32Array(page),organ404:new Float32Array(page)
    };
    slot.position[j]=x;slot.position[j+1]=y;slot.position[j+2]=z;
    slot.jewel[j]=r;slot.jewel[j+1]=g;slot.jewel[j+2]=b;
    slot.finish[a]=k;slot.uv[a*2]=u;slot.uv[a*2+1]=v;slot.flex[a]=w;
    slot.organ404[a]=id;if(id>=0)hasRoles=true;
    return i;
  }
  function triangle(a,b,c){
    const at=used%(6*page);
    if(!at)tri=indices[used/(6*page)]=scratch406.faces.pop()||new Uint32Array(6*page);
    tri[at]=a;tri[at+1]=b;tri[at+2]=c;used+=3;
  }
  function quad(a,b,c,d,e,f){triangle(a,b,c);triangle(d,e,f);}
  function append(base,faces){
    for(let i=0;i<faces.length;i+=3)triangle(base+faces[i],base+faces[i+1],base+faces[i+2]);
  }
  function part(i){role=i;}
  function vertex(p,c,k,u=0,v=0,w=0){
    const a=rgb(c);
    return write(p.x,p.y,p.z,a[0],a[1],a[2],k,u,v,w,role);
  }
  function grid(m,n,sample,wrap=false) {
    const off=count;
    if(record)patches.push([off,m,n,wrap]);
    for(let j=0;j<=n;j++){
      for(let i=0;i<=m;i++){
        const u=i/m,t=j/n,[p,c,k,w,s=u,r=t]=sample(u,t,i,j);
        vertex(p,c,k,s,r,w);
        if(i*j){
          const a=off+(j-1)*(m+1)+i-1,b=a+m+1;
          quad(a,a+1,b+1,a,b+1,b);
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
    if(round&&!LOW){
      // R419. A bead is round: two girdles and two poles instead of a
      // five-sided spindle, which read as a cut paper lozenge up close.
      const a=vertex(V(q.x,q.y-h,q.z),c,k),b=vertex(V(q.x,q.y+h,q.z),c,k),n=6;
      for(const s of [-1,1])for(let j=0;j<n;j++)vertex(P((j+(s>0?.5:0))*tau/n,r*.94).add(V(q.x,q.y+s*h*.42,q.z)),c,k);
      for(let j=0;j<n;j++){
        const i=b+1+j,z=b+1+(j+1)%n,u=i+n,v=z+n;
        quad(a,z,i,b,u,v);quad(i,z,u,z,v,u);
      }
      return;
    }
    const a=vertex(V(q.x,q.y-h,q.z),c,k),b=vertex(V(q.x,q.y+h,q.z),c,k);
    for(let j=0;j<5;j++) vertex(P(j*tau/5,r).add(q),c,k);
    for(let j=0;j<5;j++){const i=b+1+j,z=b+1+(j+1)%5;quad(a,z,i,b,i,z);}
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
    const Z=X.clone().cross(Y),start=count;
    const rings=lod===0?
      [[.394,-.526],[.727,-.404],[.962,-.129],[1,-.044],[1,.044],[.962,.129],[.727,.404],[.394,.526]]:
      lod===1?[[.394,-.526],[1,-.064],[1,.064],[.394,.526]]:[[1,0]];
    const first=vertex(center.clone().addScaledVector(Z,-unit*.526),c,bodhi,.5,.5,weight);
    const n=lod<3?8:4;
    for(let j=0;j<rings.length;j++){
      const [r,h]=rings[j],base=count;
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
        if(!j)triangle(first,b,a);
        else if(lod===0&&(j===2||j===7))quad(a-n,b-n,b,a-n,b,a);
        else quad(a-n,b-n,a,b-n,b,a);
      }
    }
    const last=vertex(center.clone().addScaledVector(Z,unit*.526),c,bodhi,.5,.5,weight);
    for(let i=0;i<n;i++)triangle(last-n+i,last-n+(i+1)%n,last);
    crystals.push({start,end:last+1,X,Y,unit,accent,center,Z});
  }
  function framework({data,indices}){
    const base=count;
    for(let j=0;j<data.length;j+=6){
      const [x,y,z,id,ridge,gap]=data.subarray(j,j+6);
      const l=Math.max(0,Math.min(1,.491+.186*ridge+.127*Math.sin(y*1.748)+.096*Math.cos(y*5.712)));
      write(x,y,z,.282+.419*l,.439+.442*l,.557+.378*l,id<1.5?silver:twig,ridge,gap,0,id);
    }
    append(base,indices);
  }
  // Closed surfaces whose control cages branch cannot be represented by
  // a rectangular UV patch. Keep the shared vertices at every junction.
  function sculpt({data,indices},material){
    const start=count;
    for(let i=0;i<data.length;i+=6)
      vertex(V(data[i],data[i+1],data[i+2]),[data[i+3],data[i+4],data[i+5]],material);
    append(start,indices);
  }
  function geometry(){
    const g=new T.BufferGeometry();
    for(const [key,size] of [['position',3],['jewel',3],['finish',1],['uv',2],['flex',1],['organ404',1]]){
      if(key==='organ404'&&!hasRoles)continue;
      const data=new Float32Array(count*size);
      for(let i=0;i<count;i+=page){
        const a=pages[i/page][key];
        data.set(i+page<=count?a:a.subarray(0,(count-i)*size),i*size);
      }
      g.setAttribute(key,new T.BufferAttribute(data,size));
    }
    if(crystals.length){
      const frame=new Int16Array(4*count),other=new Int16Array(frame.length);
      for(const {start,end,X,Y,Z,unit,accent,center} of crystals){
        const x=X.clone().multiplyScalar(32766),y=Y.clone().multiplyScalar(32766);
        for(let i=start;i<end;i++){
          const a=i*4,b=(i%page)*3,xyz=pages[Math.floor(i/page)].position;
          const depth=((xyz[b]-center.x)*Z.x+(xyz[b+1]-center.y)*Z.y+(xyz[b+2]-center.z)*Z.z)/unit;
          frame[a]=x.x;frame[a+1]=x.y;frame[a+2]=x.z;frame[a+3]=depth*32766;
          other[a]=y.x;other[a+1]=y.y;other[a+2]=y.z;other[a+3]=accent*32766;
        }
      }
      g.setAttribute('gemAxisX',new T.BufferAttribute(frame,4,true));
      g.setAttribute('gemAxisY',new T.BufferAttribute(other,4,true));
      g.userData.jewels=crystals.length;
      crystals.length=0;
    }
    if(record){g.userData.patches=patches;patches=[];}
    const faces=count<=65535?new Uint16Array(used):new Uint32Array(used);
    for(let i=0;i<used;i+=6*page){
      const a=indices[i/(6*page)];
      faces.set(i+6*page<=used?a:a.subarray(0,used-i),i);
    }
    g.setIndex(new T.BufferAttribute(faces,1));g.computeVertexNormals();
    const normal=g.attributes.normal,v=V(),b=V();
    for(let i=0;i<seams.length;i+=2){
      const l=seams[i],r=seams[i+1];
      v.fromBufferAttribute(normal,l).add(b.fromBufferAttribute(normal,r)).normalize();
      normal.setXYZ(l,v.x,v.y,v.z);normal.setXYZ(r,v.x,v.y,v.z);
    }
    count=used=seams.length=0;hasRoles=false;slot=tri=null;
    while(pages.length&&scratch406.vertices.length<scratch406.limit)scratch406.vertices.push(pages.pop());
    while(indices.length&&scratch406.faces.length<scratch406.limit)scratch406.faces.push(indices.pop());
    pages.length=indices.length=0;
    g.computeBoundingSphere();return g;
  }
  return {V,P,PI,tau,cos,sin,up,rgb,mix,part,cubic,lathe,grid,sculpt,brilliant,framework,ellipsoid,bead,rod,ring,sweep,box,geometry,
    vertexCount:()=>count,
    au,jade,crystal,cinnabar,foliage,silk,nacre,lamp,marble,wood,silver,twig,bodhi,gold,bright,snow,malachite,lake,garnet};
}
