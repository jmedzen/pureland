// Profiles are in metres, measured to a face (not a corner). The old baked
// buildings stay in their own meshes. These new parts use the same sun atlas,
// indirect light, polished metal and refractive enamel as the new residences.
function classicSteps404(T,day,low){
  const {sites,batches}=classic404;
  const {V,P,PI,cos,sin,grid,rod,box,lathe,ring,sweep,ellipsoid,geometry,
    au,nacre,jade,silver,crystal,gold,bright}=atelier404(T,true);
  const pale='d1f5f3',sea='05afaf',blue='056c94',amber='e79929',ivory='fff2d5',azure='0a84ce';
  const model=new T.Object3D();
  function emit(name,places,glass=false){
    const geo=geometry(),mesh=new T.InstancedMesh(geo,glass?day.enamel:day.material,places.length);
    const at=[];
    for(const p of places){
      const {x,y,z,s,a}=p;
      model.position.set(x,y,z);model.rotation.y=a;model.scale.setScalar(s);model.updateMatrix();
      mesh.setMatrixAt(at.length,model.matrix);
      at.push([x,y,z,s,a]);
    }
    mesh.name=name;mesh.userData.placements=at;
    if(glass)mesh.layers.set(1);
    batches.push({mesh,at});scene.add(mesh);day.cast(mesh);
  }
  // Keep separate normals at both the vertical and horizontal arrises.
  // This draws real bevels and a recessed string course under each nosing.
  function strip(x0,x1,z0,y0,z1,y1,col,k,a=0){
    const u=P(a+PI/2,1);
    grid(1,1,(t,h)=>[P(a,z0+h*(z1-z0),y0+h*(y1-y0))
      .addScaledVector(u,(2*t-1)*(x0+h*(x1-x0))),col,k]);
  }
  function steps(d){
    const tan=Math.tan(PI/8);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      for(let j=d.steps-1;j>=0;j--){
        const r=d.lip+j*d.tread,h=d.rise*(d.steps-j),inside=j?r-d.tread:d.width*1.02*cos(PI/8);
        const profile=[
          [r,h-d.rise],[r-.006,h-.112,bright,au],[r-.025,h-.099,'b2e8ec',silver],
          [r-.029,h-.072,j?sea:azure,jade],[r-.022,h-.061,blue,jade],
          [r-.022,h-.052,amber,au],[r-.008,h-.042,bright,au],
          [r-.004,h-.018,pale,nacre],[r-.021,h,ivory,nacre],
          [r-.055,h,pale,jade],[r-.067,h,bright,au],[r-.088,h,sea,jade],
          [r-.094,h,bright,au],[inside,h,'96dfe5',jade]
        ];
        for(let k=1;k<profile.length;k++){
          const [z,y]=profile[k-1],[zz,yy,col,mat]=profile[k];
          strip(z*tan,zz*tan,z,y,zz,yy,col,mat,a);
        }
      }
      // A small lozenge frames the threshold on each face. No extra light
      // sources are added to the luminous bands in the old tower material.
      const r=d.lip-.231;
      for(const side of [-1,1]){
        const bit=(x,z)=>P(a,r+z,.403).add(P(a+PI/2,x*side));
        for(const s of [-1,1]){
          rod(bit(.013,.085*s),bit(.214,0),.0072,bright,au,4);
          rod(bit(.214,0),bit(.509,.035*s),.0049,bright,au,4);
        }
      }
      grid(1,1,(u,t)=>[P(a,r+.054*(u+t-1),.404).add(P(a+PI/2,.15*(u-t))),azure,crystal]);
    }
  }
  for(const width of new Set(sites.filter(d=>d.kind==='tower').map(d=>d.width))){
    const row=sites.filter(d=>d.kind==='tower'&&d.width===width);
    steps(row[0]);
    emit(row[0].name.split(' · ').at(-1)+' · 八面金縷三階',row);
  }
}
classicSteps404(THREE,daylight403,LOW);
