'use strict'
// A shared blossom surface for the edit cage, subdivision preview, and
// close-up lens. Coordinates are relative to each original fruit socket.
const {sin,cos,PI,abs}=Math
function corolla({p,i,center,scale,P,patchSample,pos,set}){
 const inner=i%20>=10
 const radial=pos(p[0]+4).sub(center)
 const angle=Math.atan2(radial.x,radial.z)+.278
 const phase=2*PI*(i%10)/10
 const lift=cos(phase*3+.62)*.009+sin(phase*2)*.005
 const twist=.12+.025*sin(phase*2+.8)
 const height=(inner?.282:.236)+lift
 const length=(inner?.226:.375)
 // The petals gather around the cup, widen at the shoulder and fold back
 // at the tips. Their upper margins turn towards the light independently.
 function position(u,t){
   const x=u*2-1,s=sin(PI*t),a=angle+twist*(t-.23)
   const billow=Math.pow(Math.max(.0001,s),.648)
   const width=(inner?.48:.493)*(.014+billow*(1.16-.502*t))
   const fold=x*x*billow
   // Sweep around the stem at a constant radius. One margin of each
   // petal rests just above the next, without crossing its neighbour.
   const radius=.069+length*(t+.079*s)
   const bank=.025*x*billow
   const y=(inner?-.005:-.037)+height*t*t*(1.98-.98*t)-.024*s*(1.-t)
    +.018*fold+bank+.013*Math.exp(-x*x*10)*s+.023*t**7
   return P(a+width*x,radius,y).multiplyScalar(scale).add(center)
 }
 function sample(u,t){
   const v=patchSample(p,u,t),h=.0001
   const du=position(Math.min(1,u+h),t).sub(position(Math.max(0,u-h),t))
   const dt=position(u,Math.min(1,t+h)).sub(position(u,Math.max(0,t-h)))
   v.uv=[u,t]
   v.flex=[.018+.019*t]
   v.gemAxisY=[0,0,0,inner?1:0]
   v.gemAxisX=[0,0,0,cos(phase*3)]
   return set(v,position(u,t),du.cross(dt))
 }
 function control(u,v){
   const side=abs(u*2-1)
   const t0=.057+.206*side*side,t1=.994-.246*side
   // The coarse chord spans half a whorl interval. Pull its shoulder
   // slightly inward to keep the two edit faces clear of the next petal.
   const q=sample(.5+(u-.5)*(inner?.898:.967),t0+(t1-t0)*v)
   q.uv[0]=u
   return q
 }
 function close(u,v){
   // Concentrate stations just below each recurved tip.
   return sample(u,.21*v+.395*(1.-cos(PI*v)))
 }
 return {sample,control,close}
}
module.exports={corolla}
