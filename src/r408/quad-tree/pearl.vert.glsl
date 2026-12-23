// Conservative convex hull over the six faces of each hanging strand.
// The attached, camera-independent sphere field is evaluated per visible pixel.
if(gemAxisX.w<-.73&&organ404<-.5){
 float tier=floor(gemAxisY.w*7.+.5);
 int li=clamp(int(tier),0,6);
 float radius=float[7](5.126,5.024,4.65,4.056,3.52,2.464,1.132)[li];
 float top=float[7](3.864,4.979,6.248,7.196,8.035,8.906,9.623)[li];
 float chord=.390180644*radius,dip=.367-.037*tier;
 vec3 X=normalize(gemAxisX.xyz),Z=normalize(gemAxisY.xyz);
 vec3 Y=vec3(0.,1.,0.);
 float u=3.*uv.x,t=uv.y;
 vec2 lo=vec2(0.,-.123-.25*dip),l=vec2(-.079,.046),r=vec2(.079,.046);
 vec2 off=u<1.?mix(lo,l,u):u<2.?mix(l,r,u-1.):mix(r,lo,u-2.);
 vec3 p=vec3((t-.5)*chord,off.y-4.*dip*t*(1.-t),off.x);
 vec3 xyz=X*p.x+Y*(top+p.y)+Z*(.98078528*radius+p.z);
 w=basis*vec4(xyz,1.);
 vObj=p;vW=w.xyz;
 vGemX=vec4(normalize(mat3(basis)*X),tier);
 vGemY=vec4(normalize(mat3(basis)*Z),chord);
 vStone=vec2(-9.);
}
