// A convex cut is the intersection of the girdle and its bevel planes.
// Measure the full front/back interval along the eye ray in the mineral basis.
void qPlanes408(inout vec4 nearHit,inout float farHit,vec3 p,vec3 v){
 float dir=v.z>=0.?1.:-1.;
 float start=(-.526*dir-p.z)/(abs(v.z)>.000001?v.z:dir*.000001);
 farHit=start;
 nearHit=vec4(0.,0.,dir,(.526*dir-p.z)/(abs(v.z)>.000001?v.z:dir*.000001));
 const vec4 limits=vec4(1.,1.01967,1.04993,2.03127);
 const vec4 slope=vec4(0.,.44706,.68166,3.1126);
 for(int i=0;i<8;i++){
   vec2 axis=girdlePlanes404[i];
   float a=dot(axis,p.xy),b=dot(axis,v.xy);
   for(int j=0;j<2;j++){
     vec4 Z=(j==0?1.:-1.)*slope;
     vec4 den=vec4(b)+Z*v.z;
     vec4 dist=(limits-a-Z*p.z)/(den+mix(vec4(-1.e-7),vec4(1.e-7),greaterThanEqual(den,vec4(0.))));
     vec4 front=mix(vec4(1.e6),dist,greaterThan(den,vec4(0.)));
     vec4 back=mix(dist,vec4(-1.e6),greaterThan(den,vec4(0.)));
     float f=min(min(front.x,front.y),min(front.z,front.w));
     farHit=max(farHit,max(max(back.x,back.y),max(back.z,back.w)));
     if(f<nearHit.w){
       float z=f==front.x?Z.x:f==front.y?Z.y:f==front.z?Z.z:Z.w;
       nearHit=vec4(axis,z,f);
     }
   }
 }
}
