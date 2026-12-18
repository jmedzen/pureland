// The render uses a packed high-resolution iris. The vertex colours carry
// the same gaze for the solid editing viewport, including the eyelid shadow.
module.exports=function cornea(g,i,x,y){
  const {uv,jewel}=g.attributes;
  const smooth=(a,b,v)=>{
    const u=Math.min(1,Math.max(0,(v-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const r=Math.hypot(x,y),c=Math.abs(uv.getX(i)*2-1)**1.8;
  const lid=.843-.46*smooth(.43,1,uv.getY(i))-.119*(1-uv.getY(i))**3;
  const mix=(a,b,k)=>a.map((v,j)=>v+(b[j]-v)*k);
  const iris=mix([.004,.003,.007],[.113,.042,.016],smooth(.484,.576,r)*(1-smooth(.756,.986,r)));
  const white=mix([.646,.554,.498],[.482,.241,.166],.78*c);
  const glint=1-smooth(.052,.133,Math.hypot((x+.306)*.904,(y-.243)*1.13));
  const drop=1-smooth(.031,.064,Math.hypot(x+.306-.158,y-.243+.086));
  const light=(1.116*glint+.137*drop)*(1-smooth(.79,1,uv.getY(i)))*(1-smooth(.73,1,r));
  const tint=mix(iris,white,smooth(.948,1.069,r));
  jewel.setXYZ(i,...tint.map((v,j)=>v*lid+light*[.949,1.01,1.08][j]));
  uv.setXY(i,.5+x/8,.5+y/8);
};
