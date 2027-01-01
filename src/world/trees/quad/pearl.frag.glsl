if(vStone.x< -8.){
 if(!gl_FrontFacing)discard;
 mat3 frame408=mat3(vGemX.xyz,vec3(0.,1.,0.),vGemY.xyz);
 vec3 D=normalize(transpose(frame408)*V);
 float tier=floor(vGemX.w+.5),len=vGemY.w;
 float count=14.-tier,dip=.367-.037*tier;
 vec3 rayN=vec3(0.,1.,0.);
 float closest=-1.e3;
 // Intersect the exact original pearls, even at grazing incidence.
 for(int j=1;j<14;j++){
   if(float(j)>=count)break;
   float t=float(j)/count;
   vec3 delta=vObj-vec3((t-.5)*len,-4.*t*(1.-t)*dip,0.);
   float z=dot(delta,D);
   vec3 r=delta-D*z;
   float h=.000576-dot(r,r);
   if(h>=0.){
     float hit=sqrt(h)-z;
     if(hit>closest){closest=hit;rayN=delta+hit*D;}
   }
 }
 // Minimise the ray-to-spline distance for the golden thread between beads.
 float t=clamp(vObj.x/len+.5,0.,1.);
 for(int it=0;it<3;it++){
   vec3 diff=vec3((t-.5)*len,-4.*dip*t*(1.-t),0.)-vObj;
   vec3 tangent=vec3(len,4.*dip*(2.*t-1.),0.);
   vec3 g=tangent-D*dot(tangent,D);
   t=clamp(t-dot(diff,g)/max(.00005,dot(g,g)),0.,1.);
 }
 vec3 delta=vObj-vec3((t-.5)*len,-4.*dip*t*(1.-t),0.);
 vec3 side=delta-D*dot(delta,D);
 float h=.000064-dot(side,side);
 bool bead=closest> -500.;
 if(h>=0.&&sqrt(h)-dot(delta,D)>closest){
   rayN=side+D*sqrt(h);bead=false;
 }else if(!bead)discard;
 n=normalize(frame408*rayN);
 if(bead){
   base=vec3(.966,.927,.822);
   amber=0.;shell=1.;silver=.045;
 }else base=vec3(.981,.664,.212);
}
