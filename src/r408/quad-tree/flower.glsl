#ifdef VESSEL408
// In the vase's frame, p + t*d points towards the camera. Keep the
// furthest forward intersection, with its optical normal and material.
void qBall408(inout vec4 hit,inout float code,vec3 p,vec3 d,vec3 c,vec3 radius,float tag){
  vec3 a=(p-c)/radius,b=d/radius;
  float den=dot(b,b),u=-dot(a,b)/den;
  vec3 q=a+u*b;
  float m=1.-dot(q,q);
  if(m>=0.){
    float t=u+sqrt(m/den);
    if(t>hit.w){hit=vec4(normalize((a+t*b)/radius),t);code=tag;}
  }
}
void qFilament408(inout vec4 hit,inout float code,vec3 p,vec3 d,vec3 root,vec3 endP){
  vec3 axis=endP-root,rel=p-root;
  float len2=dot(axis,axis);
  vec3 P=rel-axis*(dot(rel,axis)/len2),D=d-axis*(dot(d,axis)/len2);
  float dd=max(1.e-8,dot(D,D)),u=-dot(P,D)/dd;
  vec3 offset=P+D*u;
  float m=.0031*.0031-dot(offset,offset);
  if(m>=0.){
    float t=u+sqrt(m/dd),h=dot(axis,rel+t*d);
    if(h>0.&&h<len2&&t>hit.w){hit=vec4(normalize(P+t*D),t);code=3.;}
  }
}
void qVessel408(inout vec3 N,inout vec3 side,inout float height,inout float code,vec3 V){
  if(!gl_FrontFacing)discard;
  mat3 axes=mat3(vGemX.xyz,vec3(0.,1.,0.),vGemY.xyz);
  vec3 p=vObj,d=normalize(transpose(axes)*V);
  vec4 hit=vec4(0.,1.,0.,-9.);
  qBall408(hit,code,p,d,vec3(0.,-.035,0.),vec3(.133,.058,.133),5.);
  qBall408(hit,code,p,d,vec3(0.,.18,0.),vec3(.126,.163,.126),0.);
  qBall408(hit,code,p,d,vec3(0.,.354,0.),vec3(.048,.098,.048),0.);
  qBall408(hit,code,p,d,vec3(0.,.348,0.),vec3(.057,.009,.057),1.);
  qBall408(hit,code,p,d,vec3(0.,.397,0.),vec3(.070,.016,.070),1.);
  qBall408(hit,code,p,d,vec3(0.,.426,0.),vec3(.035,.038,.035),2.);
  vec2 radial=vec2(vGemX.w,vGemY.w);
  if(min(p.y,p.y-.82*d.y)<.308){
    // Rotate a pair of precomputed axes to visit the sixteen stamens.
    for(int i=0;i<16;i++){
      vec2 tip=mat2(.9780309,-.2084599,.2084599,.9780309)*radial;
      vec3 foot=vec3(radial.x*.080,.008,radial.y*.080);
      float alt=mod(float(i),2.);
      float spread=.183-.022*alt;
      vec3 bend=mix(foot,vec3(radial.x*.182,.211,radial.y*.182),.73);
      vec3 endP=vec3(tip.x*spread,.245+.039*alt,tip.y*spread);
      qFilament408(hit,code,p,d,foot,bend);
      qFilament408(hit,code,p,d,bend-normalize(endP-bend)*.0024,endP);
      qBall408(hit,code,p,d,endP,vec3(.0084,.0116,.0084),4.);
      radial=mat2(.92387953,-.38268343,.38268343,.92387953)*radial;
    }
  }
  if(hit.w< -1.)discard;
  // gl_FragCoord.w is reciprocal clip w. Along a fixed eye ray the
  // projected w is linear in distance. Offset only the 1/w depth term.
  float rayRange=max(.00001,length(cameraPosition-vW));
  float travel=hit.w*vVase408.x;
  if(rayRange<=travel)discard;
  gl_FragDepth=gl_FragCoord.z+.5*vVase408.y*gl_FragCoord.w*travel/(rayRange-travel);
  vec3 point=p+d*hit.w;
  side=normalize(vec3(point.x,.000001,point.z));
  height=point.y;
  N=normalize(axes*hit.xyz);
}

#endif
