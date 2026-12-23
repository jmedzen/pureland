if(organ404==4.&&qUnit408>0.){
  vec3 eX=normalize(gemAxisX.xyz),eY=normalize(gemAxisY.xyz),eZ=cross(eX,eY);
  vec3 local=vec3(uv*2.-1.,gemAxisX.w);
  vec3 proxy=vec3(1.285*local.xy,abs(local.z)>.4?sign(local.z)*1.195:sign(local.z)*.031);
  w.xyz+=mat3(basis)*mat3(eX,eY,eZ)*((proxy-local)*vec3(1.,1.713,1.)*qUnit408);
  vTex=.5*proxy.xy+.5;
  vGemX.w=proxy.z;
  vObj=vec3(qUnit408*length(basis[0].xyz),projectionMatrix[3][2],1.);
  vW=w.xyz;
}
// The near-mode ray is traced only within the vessel's projected extent.
#ifdef VESSEL408
{
  vVase408=vec2(gemAxisX.w*2.*length(basis[0].xyz),projectionMatrix[3][2]);
  float t=uv.y,r=gemAxisY.w,h=t;
  float bound=t<-.05?.001:(t<.045?.208:(t<.23?.23:(t<.30?.242:(t<.38?.134:(t<.428?.091:.0002)))));
  if(t<-.05)h=-.106;
  if(t>.45)h=.498;
  vec3 ref=vec3(r*gemAxisX.x,t,r*gemAxisX.z);
  vec3 q=vec3(bound*gemAxisX.x,h,bound*gemAxisX.z);
  w.xyz+=mat3(basis)*(q-ref)*(gemAxisX.w*2.);
  vObj=q;vW=w.xyz;
  vGemX=vec4(normalize(basis[0].xyz),gemAxisY.x);
  vGemY=vec4(normalize(basis[2].xyz),gemAxisY.z);
}

#endif
