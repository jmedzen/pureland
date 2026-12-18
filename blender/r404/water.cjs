// The pearl, its fourteen jets and the water in the channels are independent
// of the channel walls. Preserve the live mesh and shade a still at the bird call.
const assert=require('node:assert/strict');
module.exports=function water(p,put){
  const T=p.THREE,{batches,pools,flow}=p.RUYI;
  const time=2.1,fract=x=>x-Math.floor(x);
  const {cos,sin}=Math;
  const tint=[[1.59,.619,.038],[.807,1.01,1.23],[.013,.975,.591],[.004,.499,1.57],
    [.251,.101,1.479],[.987,.047,.669],[1.293,.067,.134]];
  for(const {mesh,at,far} of batches){
    if(far)continue;
    const g=mesh.geometry.clone(), {current404:c,position}=g.attributes;
    const n=position.count,rgb=new Float32Array(n*3),uv=new Float32Array(n*2);
    const finish=new Float32Array(n),normal=g.attributes.normal;
    const offset=(j,x,y,z)=>position.setXYZ(j,position.getX(j)+x,position.getY(j)+y,position.getZ(j)+z);
    for(let j=0;j<n;j++){
      if(!c){rgb.set([.657,.881,.992],j*3);finish[j]=42;continue;}
      const d=c.getX(j),v=c.getY(j),arm=c.getZ(j),type=c.getW(j);
      if(type<.5){
        const wave=.5+.5*cos(3.64*d-5.15*time+1.413*sin(5.31*v+1.379*d-1.526*time));
        offset(j,0,.0048*wave,0);
      }else if(type<1.5){
        const wr=sin(18.72*d-time*12.62+2.4*cos(18.84955*v+1.729*d-time));
        const fin=Math.exp(-2.87*(d-.663)*(d-.663));
        const r=(.011+.023*fin)*wr+.0145*sin(6.1*d-7.3*time+6.283*v+1.847*arm);
        offset(j,normal.getX(j)*r+.015*sin(5.811*d-time*11.276+arm),normal.getY(j)*r,
          normal.getZ(j)*r+.015*cos(6.31*d-time*12.56+arm));
      }else{
        // The original drop triangles are coincident until the vertex stage.
        const speed=1.03+1.613*fract(17.35*d),age=fract(4.905*time/speed+d);
        const t=age*speed*2/9.81,r=t*(.76+.81*fract(d*35.7)),size=(.008+.018*d)*sin(Math.PI*age);
        offset(j,r*cos(v)+normal.getX(j)*size,t*(speed-4.905*t)+normal.getY(j)*1.39*size,
          r*sin(v)+normal.getZ(j)*size);
      }
      const stripe=cos(37.69911*v+2.43*sin(1.818*d-3.1*time));
      const t=(d*(type>.5?.597:.312)+arm*2.714+.387*stripe-.331*time+14)%7;
      const id=Math.floor(t),s=Math.max(0,Math.min(1,(t-id-.064)/.872)),blend=s*s*(3-2*s);
      for(let k=0;k<3;k++){
        const tone=tint[id][k]*(1-blend)+tint[(id+1)%7][k]*blend;
        rgb[3*j+k]=type>1.5?[.417,.843,1.236][k]:[.026,.221,.353][k]+tone*(.354+.211*((1+stripe)*.5)**6);
        if(type===1)rgb[3*j+k]+=[.117,.325,.514][k]*(.84+.416*cos(69*v+3.21*d));
      }
      uv.set([d,v],2*j);finish[j]=41;
    }
    for(const [key,array,size] of [['jewel',rgb,3],['uv',uv,2],['finish',finish,1],['flex',new Float32Array(n),1]])
      g.setAttribute(key,new T.BufferAttribute(array,size));
    put('waterGarden',mesh.name,g,at);
  }
  // Turn the shader's luminous heart into a physical emitter under the
  // crystal. Cycles traces its multiple reflections inside the 224 facets.
  const heart=new T.SphereGeometry(.176,48,24);
  const n=heart.attributes.position.count,colors=new Float32Array(3*n);
  for(let i=0;i<n;i++)colors.set([1.9,1.064,.096],i*3);
  heart.setAttribute('jewel',new T.BufferAttribute(colors,3));
  heart.setAttribute('finish',new T.BufferAttribute(new Float32Array(n).fill(7),1));
  put('waterGarden','如意珠王 · 金光珠芯',heart,batches[0].at.map(([x,y,z])=>[x,y-.083,z,1,0]));
  birds(p,put,time);
  assert.equal(pools.length,9);
  assert.equal(flow.mouths.length,pools.length);
  assert(flow.mouths.every(row=>row.length===14));
};

// Freeze one real call with the same joint pivots and phases as waterbird.js.
// The attitude matrix carries banking, pitch and yaw, not just a heading.
function birds(p,put,time){
  const T=p.THREE,birds=p.RUYI.birdsOfLight;
  const view=p.roam.stops.find(v=>v.key==='jewelBird');
  const old=p.camera.position.clone();
  p.camera.position.set(view.x,view.y+1.6,view.z);
  birds.sing(0);birds.update(time,p.camera.position,0,time);
  p.camera.position.copy(old);
  const {mesh}=birds,wrist=mesh.material.uniforms.uWrist.value;
  const {position,normal,aWing,aFeat,aColor,aMove,flight404,plume404}=mesh.geometry.attributes;
  const {cos,sin,abs,sign}=Math;
  const turn=(a,b,t)=>[a*cos(t)-b*sin(t),a*sin(t)+b*cos(t)];
  const curve=(a,b,v)=>T.MathUtils.smoothstep(v,a,b);
  assert(mesh.count>0);
  for(let j=0;j<mesh.count;j++){
    const geo=new T.BufferGeometry(),n=position.count,point=position.clone(),axis=normal.clone();
    const [phase,amplitude,bend]=[flight404.getX(j),flight404.getY(j),flight404.getZ(j)];
    const colour=new Float32Array(3*n),uv=new Float32Array(2*n),finish=new Float32Array(n);
    const arm=.157+amplitude*sin(phase),flex=.693*amplitude*sin(phase-.813);
    for(let i=0;i<n;i++){
      let x=position.getX(i),y=position.getY(i),z=position.getZ(i);
      let nx=normal.getX(i),ny=normal.getY(i),nz=normal.getZ(i);
      const w=abs(x),s=sign(x),wing=aWing.getX(i),kind=aFeat.getZ(i);
      const u=abs(aFeat.getX(i)),v=aFeat.getY(i);
      if(wing>0){
        const a=turn(Math.min(w,wrist)-.12,y-.06,arm),b=turn(Math.max(0,w-wrist),0,arm+flex);
        x=s*(a[0]+b[0]+.12);y=a[1]+b[1]+.06;z+=.075*sin(phase-1.58)*wing*wing;
        [nx,ny]=turn(nx,ny,s*(arm+flex*curve(wrist-.13,wrist+.12,w)));
      }
      if(aMove.getX(i)>0){
        const turnBy=aMove.getX(i)*bend;
        [x,z]=turn(x,z-.3,turnBy);z+=.3;
        [nx,nz]=turn(nx,nz,turnBy);
      }
      if(aMove.getY(i)>0){
        x=x*(1+1.38*v)+.111*v*sin(phase*.414-6.41*v);
        y+=v*(.152*sin(phase*.69-6.14*v+s*.672)-.126);
        [ny,nz]=turn(ny,nz,.456*v*cos(phase*.69-6.14*v));
      }
      if(aMove.getZ(i)>0){z-=.627*Math.max(0,-y-.143);y=-.145;}
      point.setXYZ(i,x,y,z);axis.setXYZ(i,nx,ny,nz);
      const feather=kind>3.5&&kind<9.5,eye=kind>2.5&&kind<3.5;
      const shift=plume404.getX(j)+.24*w+.078*v;
      const breast=1-curve(-.15,.074,position.getY(i)),neck=.904*curve(.171,.441,position.getZ(i));
      for(let k=0;k<3;k++){
        const tone=.42+.407*cos(6.2832*(shift+[0,.675,.381][k])),gold=[1.46,.573,.052][k];
        let level=tone*.56*(1-breast)+[1.11,.718,.369][k]*breast;
        level=level*(1-neck)+[.011,.324,.539][k]*neck;
        if(feather){
          const tip=.084+.42*Math.max(0,v)**5,filament=.61*(1-curve(.03,.09,u))+.198*curve(.741,.986,u);
          level=tone*[.627,.863,1.469][k]*(1-tip)+gold*tip;
          level=(level*(1-filament)+gold*filament)*(.612+.47*v)*(.817+.18*cos(57*v+3.181*u));
          if(kind>8.5)level+=tone*(.748+.353*v);
        }else if(eye)level=[.019,.013,.048][k];
        else if(kind>11.5)level=level*.724+tone*.276;
        else if(kind>9.5)level=aColor.array[3*i+k]*.251+gold*.749;
        colour[3*i+k]=level;
      }
      uv.set([u,v],i*2);finish[i]=eye?1:feather?58:kind>9.5&&kind<=11.5?0:59;
    }
    geo.setAttribute('position',point);geo.setAttribute('normal',axis);
    for(const [k,v,d] of [['jewel',colour,3],['uv',uv,2],['finish',finish,1]])
      geo.setAttribute(k,new T.BufferAttribute(v,d));
    put('waterGarden','百寶色鳥 · 聞聲飛起 '+(j+1),geo,[Array.from(mesh.instanceMatrix.array.slice(j*16,j*16+16))]);
  }
}
