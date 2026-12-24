// R493. The world is built from thousands of surfaces before the first
// picture. These are three.js's own normals and bounds, number for number,
// read straight from the arrays instead of through a vector for each corner.
{
  const G=THREE.BufferGeometry.prototype,slow={normals:G.computeVertexNormals,box:G.computeBoundingBox,sphere:G.computeBoundingSphere};
  const plain=a=>a&&!a.isInterleavedBufferAttribute&&!a.isGLBufferAttribute&&!a.normalized&&a.itemSize===3&&a.array instanceof Float32Array;
  G.computeVertexNormals=function(){
    const p=this.attributes.position,old=this.attributes.normal,ix=this.index;
    if(!plain(p)||old&&!(plain(old)&&old.count===p.count)||p.array.length!==p.count*3||!ix&&p.count%3)return slow.normals.call(this);
    let a=old;
    if(a)a.array.fill(0);else{a=new THREE.BufferAttribute(new Float32Array(p.count*3),3);this.setAttribute('normal',a);}
    const P=p.array,N=a.array,I=ix?.array,n=I?I.length:p.count;
    for(let i=0;i<n;i+=3){
      const u=3*(I?I[i]:i),v=3*(I?I[i+1]:i+1),w=3*(I?I[i+2]:i+2);
      const bx=P[v],by=P[v+1],bz=P[v+2],cx=P[w]-bx,cy=P[w+1]-by,cz=P[w+2]-bz,ax=P[u]-bx,ay=P[u+1]-by,az=P[u+2]-bz;
      const x=cy*az-cz*ay,y=cz*ax-cx*az,z=cx*ay-cy*ax;
      if(I){N[u]+=x;N[u+1]+=y;N[u+2]+=z;N[v]+=x;N[v+1]+=y;N[v+2]+=z;N[w]+=x;N[w+1]+=y;N[w+2]+=z;}
      else{N[u]=N[v]=N[w]=x;N[u+1]=N[v+1]=N[w+1]=y;N[u+2]=N[v+2]=N[w+2]=z;}
    }
    for(let i=0;i<N.length;i+=3){
      const x=N[i],y=N[i+1],z=N[i+2],k=1/(Math.sqrt(x*x+y*y+z*z)||1);
      N[i]=x*k;N[i+1]=y*k;N[i+2]=z*k;
    }
    a.needsUpdate=true;
  };
  const span=(P,n,b)=>{
    let x=Infinity,y=x,z=x,u=-x,v=-x,w=-x;
    for(let i=0;i<n;i+=3){
      const a=P[i],c=P[i+1],d=P[i+2];
      if(a<x)x=a;if(a>u)u=a;if(c<y)y=c;if(c>v)v=c;if(d<z)z=d;if(d>w)w=d;
      if(a!==a||c!==c||d!==d)return false;
    }
    b.min.set(x,y,z);b.max.set(u,v,w);return true;
  };
  const fair=g=>plain(g.attributes.position)&&!g.morphAttributes.position&&g.attributes.position.array.length===g.attributes.position.count*3;
  G.computeBoundingBox=function(){
    const b=new THREE.Box3();
    if(!fair(this)||!span(this.attributes.position.array,this.attributes.position.array.length,b))return slow.box.call(this);
    if(this.boundingBox)this.boundingBox.copy(b);else this.boundingBox=b;
  };
  G.computeBoundingSphere=function(){
    const b=new THREE.Box3();
    if(!fair(this)||!this.attributes.position.count||!span(this.attributes.position.array,this.attributes.position.array.length,b))return slow.sphere.call(this);
    if(!this.boundingSphere)this.boundingSphere=new THREE.Sphere();
    const {center:c}=this.boundingSphere,P=this.attributes.position.array;b.getCenter(c);
    let r=0;
    for(let i=0;i<P.length;i+=3){const x=c.x-P[i],y=c.y-P[i+1],z=c.z-P[i+2],q=x*x+y*y+z*z;if(q>r)r=q;}
    this.boundingSphere.radius=Math.sqrt(r);
  };
}
