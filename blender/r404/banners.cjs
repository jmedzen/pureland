// Bake the same gust into the pearls and the gauze at the instant used
// for the flower rain. Hinges rotate individual stones, never their cuts.
const assert=require('node:assert/strict');
module.exports=function banners(p,put,base){
  const {at,veil,batches,plan}=p.blossomBanners404;
  const {cos,sin,min,max,sqrt}=Math,step=p.THREE.MathUtils.smoothstep;
  const t=2.1,wind=1;
  assert(at.length===6&&veil.palette.length===at.length);
  const chainMesh=batches.find(b=>!b.far).mesh;
  const matrix=new Float64Array(9);
  function hinge(h,x,phase){
    const u=min(1,max(0,h/23)),w=step(u,0,.035)*wind;
    const sweep=.893*t+phase-7.42*u;
    const flutter=sin(1.481*t-12.19*u+phase*.713+.534*x);
    const a=-(1.133*sin(sweep)*u**.315+.39*flutter+.19*sin(t*.517+phase))*w/23;
    const b=(.644*sin(.634*t+phase-4.16*u)+.269*sin(1.068*t+phase-9.622*u))*w/23;
    const twist=(.257*sin(sweep*.81-.086)+.076*cos(.94*t+phase-10.49*u))*sqrt(u)*w;
    const s=sin(a),c=cos(a),S=sin(b),C=cos(b),j=sin(twist),k=cos(twist);
    // Row-major Rz(b) Rx(a) Ry(twist). No per-vertex Matrix4 allocation.
    matrix[0]=C*k-S*s*j;matrix[1]=-S*c;matrix[2]=C*j+S*s*k;
    matrix[3]=S*k+C*s*j;matrix[4]= C*c;matrix[5]=S*j-C*s*k;
    matrix[6]=-c*j;matrix[7]=s;matrix[8]=c*k;
  }
  function turn(field,i,x,y,z){
    const m=matrix;
    field.setXYZ(i,m[0]*x+m[1]*y+m[2]*z,m[3]*x+m[4]*y+m[5]*z,m[6]*x+m[7]*y+m[8]*z);
  }
  function chain(phase){
    const g=chainMesh.geometry.clone();
    const {position:a,normal:n,beadOffset:d,beadLight:light,jewel,finish}=g.attributes;
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      hinge(d.getY(i)-y,x-d.getX(i),phase);
      turn(a,i,x,y,z);
      turn(n,i,n.getX(i),n.getY(i),n.getZ(i));
      const f=finish.getX(i);
      if(f===2||f===6)finish.setX(i,f===2?base:base+1);
      else assert.equal(f,0);
      // Map the same local occlusion at bead/metal contacts into the dye.
      const occlusion=light.getX(i);
      for(let j=0;j<3;j++)jewel.array[i*3+j]*=occlusion*(1-(1-occlusion)*[.058,.02,0][j]);
    }
    return g;
  }
  // The centre and each of the four free ribbons own a separate strip
  // of the common woven atlas. Store height before deformation.
  const widths=[768,320,320,320,320],width=2048,height=2048;
  function drape(phase,rgb){
    const g=veil.mesh.geometry.clone();
    const {position:a,uv,jewel,finish,flex}=g.attributes;
    for(let i=0;i<a.count;i++){
      const h=-a.getY(i),x=a.getX(i),k=flex.getX(i),u=uv.getX(i),v=uv.getY(i);
      const w=wind*step(h,.539,2.391),wing=k>.5?1:0;
      const edge=wing*step(v,0,.29)*(.212+.788*v*v);
      const roll=sin(.694*h-t*1.378+1.311*k+phase);
      const wave=sin(.996*h-t*1.732-.657*k+phase+.517*x);
      const dz=w*((.038+.112*edge)*wave+(.031+.241*edge)*roll+.023*cos(6.42*x+.893*h-t));
      const dx=w*edge*(.193*roll+.166*sin(h*.857-t*1.24+2.019*k));
      const dy=w*edge*edge*(.126+.123*cos(1.387*h-t*2.117+phase));
      hinge(h,x,phase);
      turn(a,i,x+dx,-h+dy,a.getZ(i)+dz);
      const tint=.028+.066*(1-cos(.743*h+.37*sin(8.63*u)+k*1.328))+.11*wing;
      const warm=(.076+.115*wing)*step(v,.36,.93);
      for(let j=0;j<3;j++){
        const dye=rgb[j]*(1-tint)+[1,.871,.666][j]*tint;
        jewel.array[3*i+j]=dye*(1-warm)+[1,.584,.337][j]*warm;
      }
      finish.setX(i,62);
      const start=k?widths[0]+(k-1)*widths[1]:0;
      uv.setXY(i,(start+.5+u*(widths[k]-1))/width,1-h/23);
    }
    g.computeVertexNormals();
    return g;
  }
  for(const [i,where] of at.entries()){
    const yaw=where[4],phase=2.71*sin(yaw)+1.23*cos(yaw);
    const weave=drape(phase,veil.palette[i].toArray());
    put('canopy',chainMesh.name+' '+(i+1),chain(phase),[where]);
    put('canopy',veil.mesh.name+' '+(i+1),weave,[where]);
  }
  const cloth=Array.from({length:height},(_,i)=>{
    const h=23*(1-(i+.5)/height),w=min(1,max(.005,(h-.478)/(plan.head-.478)));
    return plan.width(h)*w*(.867+.133*w);
  });
  // An additional studio view on the outer face of the sapphire drape.
  // The original inner gallery camera is retained as flowerWeave.
  const [x,y,z,size,yaw]=at[0],c=cos(yaw),s=sin(yaw);
  const point=(u,v,w)=>[x+size*(u*c+w*s),y+size*v,z+size*(-u*s+w*c)];
  const eye=point(.78,-3.52,3.24),target=point(.16,-3.96,.11);
  const [dx,dy,dz]=eye.map((x,i)=>target[i]-x),focus=Math.hypot(dx,dy,dz);
  const cut={key:'gemWeave',name:'珠幡正觀',x:eye[0],y:eye[1]-1.6,z:eye[2],
    yaw:Math.atan2(-dx,-dz),pitch:Math.asin(dy/focus),focus};
  return {time:t,base,cut,widths,height,cloth,clasps:plan.clasps.map(({h,r})=>[h,r]),
    gems:plan.stones.length,wire:plan.threads.length};
};
