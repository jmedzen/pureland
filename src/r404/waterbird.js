// T0365: the jewel gives off golden light, from which the birds emerge.
// Share the sculpted body, flight feathers and long tail of the garden
// songbird. Its landing controls and animation buffers remain independent.
function waterBird404(T,low,pools,JY){
  const specimen=birds.find(b=>b.si===4),src=specimen.mesh.geometry;
  const geo=new T.BufferGeometry(),count=low?5:9;
  for(const key of ['position','normal','aColor','aWing','aFeat','aMove'])
    geo.setAttribute(key,src.attributes[key]);
  function channel(name,size){
    const a=new T.InstancedBufferAttribute(new Float32Array(count*size),size);
    a.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);return a;
  }
  const beat=channel('flight404',4),light=channel('plume404',4);
  const mat=new T.ShaderMaterial({
    uniforms:{uSun403:daylight403.uniforms.uSun403,uWrist:{value:.06+.5*specimen.sp.span}},
    side:T.DoubleSide,transparent:true,depthWrite:true,
    vertexShader:`
      uniform float uWrist;
      attribute vec3 aColor,aFeat,aMove;
      attribute float aWing;
      attribute vec4 flight404,plume404;
      varying vec3 vN,vEye,vFeather,vColor,vSkin;
      varying vec4 vLight;
      vec2 turn(vec2 p,float a){
        float c=cos(a),s=sin(a);return mat2(c,s,-s,c)*p;
      }
      void main(){
        vec3 p=position,n=normal;
        float phase=flight404.x;
        if(aWing>.0){
          // The wrist follows the upper arm, then flexes on the recovery
          // stroke. Fold the primary tips very slightly against the wind.
          float s=sign(p.x),w=abs(p.x);
          float arm=.157+flight404.y*sin(phase);
          float wrist=.693*flight404.y*sin(phase-.813);
          vec2 q=turn(vec2(min(w,uWrist)-.12,p.y-.06),arm);
          q+=turn(vec2(max(0.,w-uWrist),0.),arm+wrist);
          p.xy=vec2(s*(q.x+.12),q.y+.06);
          p.z+=.075*sin(phase-1.58)*aWing*aWing;
          n.xy=turn(n.xy,s*(arm+wrist*smoothstep(uWrist-.13,uWrist+.12,w)));
        }
        if(aMove.x>.0){
          vec3 pivot=vec3(0.,.1,.3);p-=pivot;
          p.xz=turn(p.xz,aMove.x*flight404.z);n.xz=turn(n.xz,aMove.x*flight404.z);
          p+=pivot;
        }
        if(aMove.y>.0){
          float u=aFeat.y;
          p.x*=1.+1.38*u;
          p.x+=.111*u*sin(phase*.414-6.41*u);
          p.y+=u*(.152*sin(phase*.69-6.14*u+sign(position.x)*.672)-.126);
          n.yz=turn(n.yz,.456*u*cos(phase*.69-6.14*u));
        }
        if(aMove.z>.0){p.z-=.627*max(0.,-p.y-.143);p.y=-.145;}
        vec4 world=modelMatrix*instanceMatrix*vec4(p,1.);
        vN=normalize(mat3(instanceMatrix)*n);vEye=cameraPosition-world.xyz;
        vFeather=aFeat;vSkin=position;vLight=plume404;vColor=aColor;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:atmosphere404+`
      varying vec3 vN,vEye,vFeather,vColor,vSkin;
      varying vec4 vLight;
      void main(){
        vec3 n=normalize(vN),v=normalize(vEye);
        if(dot(v,n)<0.)n=-n;
        float wrap=.5+.5*dot(n,uSun403);
        float rim=1.-clamp(dot(v,n),0.,1.);
        float kind=vFeather.z,x=abs(vFeather.x),t=vFeather.y;
        float wing=abs(vSkin.x);
        float phase=vLight.x+.24*wing+.078*t+.083*rim;
        vec3 shot=.42+.407*cos(6.2832*(phase+vec3(.0,.675,.381)));
        vec3 gold=vec3(1.46,.573,.052);
        // A peacock-blue throat rises from a pale, overlapping breast.
        // Keep the colour of the throat visible from the shore below.
        float breast=1.-smoothstep(-.15,.074,vSkin.y);
        float neck=smoothstep(.171,.441,vSkin.z);
        vec3 throat=mix(vec3(.011,.073,.341),vec3(.011,.569,.631),wrap);
        vec3 body=mix(shot*.56,vec3(1.11,.718,.369),breast);
        body=mix(body,throat,neck*.904);
        float alt=atan(vSkin.x+.0001,vSkin.y+.022);
        vec2 uv=vec2(alt*4.9,27.*vSkin.z);
        uv.x+=floor(uv.y)*.5;
        vec2 cell=fract(uv)-vec2(.5,.09);
        float lip=length(cell*vec2(1.037,.828));
        float end=smoothstep(.329,.459,lip)*(1.-smoothstep(.478,.537,lip));
        body=body*(.749+.263*smoothstep(.1,.481,lip))+.117*end*gold;
        vec3 base=body;
        if(kind>3.5&&kind<9.5){
          float rib=1.-smoothstep(.03,.09,x);
          float bevel=smoothstep(.741,.986,x);
          float vane=.871+.129*cos(157.*t-x*15.21);
          float bar=.5+.5*cos(57.*t+3.181*x);
          base=mix(shot*vec3(.627,.863,1.469),gold,.084+.42*pow(max(.0,t),5.));
          base=mix(base,gold,.61*rib+.198*bevel);
          base*=.58+.333*bar+.17*wrap;
          base*=vane*(.612+.47*t);
          if(kind>8.5)base+=shot*(.748+.353*t);
        }else if(kind>11.5){
          float margin=max(x*smoothstep(.224,.545,t),t);
          base=mix(body,shot,.276);
          base*=.689+.51*smoothstep(.22,.813,t)-.267*smoothstep(.718,.912,margin);
          base+=gold*.274*smoothstep(.894,.997,margin);
        }else if(kind>2.5&&kind<3.5)base=vec3(.019,.013,.048);
        else if(kind>9.5)base=mix(vColor,gold,.749);
        vec3 r=reflect(-v,n);
        float glint=pow(max(0.,dot(r,uSun403)),kind<3.5?35.:64.);
        vec3 c=base*(.266+.924*wrap)+shot*.153*rim;
        c+=glint*vec3(1.246,.911,.537)+vault404(r)*.101*rim*rim;
        c+=gold*(rim*.142+.027);
        // At emergence the gold runs down the quills towards their tips.
        float birth=smoothstep(.0,.87,vLight.y-.31*wing);
        c=mix(c,vec3(2.296,1.043,.083)*(.118+.941*wrap)+base*.431,birth*.761);
        c+=gold*pow(max(0.,.5+.5*cos(vLight.z-6.71*wing-3.19*t)),13.)*.325;
        if(kind>2.5&&kind<3.5)c=base+.024*rim+vec3(1.34)*glint;
        gl_FragColor=vec4(max(c,vec3(0.)),vLight.w);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  mat.forceSinglePass=true;
  const mesh=new T.InstancedMesh(geo,mat,count);
  mesh.name='百寶色鳥 · 其光化鳥';
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled=false;mesh.count=0;mesh.renderOrder=4;
  const {cos,sin,exp}=Math;
  const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
  const temp=new T.Object3D(),ahead=new T.Vector3();
  const testEye=new T.Vector3();
  function path(out,p,t,a0,sign,k){
    const r=2.91*(1-exp(-1.51*t))+.32*t+.141*t*t;
    const a=a0+sign*(-.542+2.749*(1-exp(-t*.333))+.237*t);
    const h=.542*t+1.316*(1-exp(-.961*t))+.342*sin(1.379*t+k*.213);
    return out.set(p.x+r*cos(a),JY+h,p.z+r*sin(a));
  }
  let lastCall=-100,heading=0,preceding=-100;
  function sing(id){
    const p=pools[id],eye=camera.position;
    heading=Math.atan2(eye.z-p.z,eye.x-p.x);
    const ac=audio.ctx;
    if(!ac||!audio.on||!audio.pan404||ac.currentTime-lastCall<.879)return;
    lastCall=ac.currentTime;
    // Two answering phrases, each positioned in 3D space at its light-bird above the Mani jewel.
    for(const side of [1,-1]){
      const bx=p.x-side*4.12*sin(heading),bz=p.z+side*4.12*cos(heading),by=JY+1.85;
      const pan=audio.spatial404?audio.spatial404(bx,by,bz,{dur:1.5,ref:9,roll:.72}):audio.pan404(bx,bz);
      const phrase=side>0?[83,86,88,86]:[78,81,83];
      for(const [i,note] of phrase.entries()){
        const t=ac.currentTime+(side>0?.229:.882)+.134*i;
        const f=440*2**((note-69)/12);
        const o=ac.createOscillator(),g=ac.createGain();
        o.frequency.setValueAtTime(f*.887,t);
        o.frequency.exponentialRampToValueAtTime(f*1.031,t+.056);
        o.frequency.exponentialRampToValueAtTime(f*.957,t+.173);
        g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(.027-.0021*i,t+.016);
        g.gain.exponentialRampToValueAtTime(.00001,t+.187);
        o.connect(g).connect(pan);o.start(t);o.stop(t+.21);o.onended=()=>{o.disconnect();g.disconnect();};
      }
    }
  }
  function update(t,eye,called,age){
    let n=0;
    const r=Math.max(55,(low?58:83)*budget404.distance);
    function place(id,elapsed,heading,k,invited){
      if(n===count||elapsed<.149||elapsed>10.49)return;
      const p=pools[id],sign=k%2?1:-1;
      if(testEye.set(p.x,JY,p.z).distanceToSquared(eye)>r*r)return;
      const time=reduceMotion?1.563+.528*k:elapsed;
      const pos=path(temp.position,p,time,heading,sign,k);
      path(ahead,p,time+.018,heading,sign,k).sub(pos).normalize();
      const dist=pos.distanceTo(eye);
      const alpha=smooth(.26,.627,elapsed)*(1-smooth(8.178,10.49,elapsed))*smooth(.94,1.677,dist);
      const scale=(invited?.986:.813)*(.952+.085*sin(k*4.127))*smooth(.167,.852,elapsed);
      if(alpha<.004||scale<.002)return;
      const lean=sign*(.172+.316*exp(-time*.464));
      temp.rotation.set(-Math.asin(ahead.y),Math.atan2(ahead.x,ahead.z),lean,'YXZ');
      temp.scale.setScalar(scale);temp.updateMatrix();mesh.setMatrixAt(n,temp.matrix);
      const phase=time*(12.68+1.117*sin(k*4.71))+k*3.13;
      const glide=smooth(1.32,2.991,time)*smooth(-.238,.641,cos(time*2.31+k*1.429));
      beat.setXYZW(n,phase,.724-.618*glide,-.117*sign+.058*sin(time*2.13),0);
      light.setXYZW(n,k*.323+.38*id+.34,1.-smooth(.316,.934,elapsed),time*2.862,alpha);
      n++;
    }
    if(called>=0&&age>=0&&age<12.54)for(let j=0;j<(low?2:3);j++)
      place(called,age-j*.479,heading+j*.206,j,true);
    for(let i=0;i<pools.length;i++){
      const phase=(t+1.413+7.93*i)%19.83;
      if(i===called&&age<5.1&&phase<age)continue;
      if(!reduceMotion)place(i,phase,1.5+i*2.47,1,false);
      if(!low&&!reduceMotion)place(i,(phase+10.171)%19.83,3.64+i*2.71,2,false);
    }
    mesh.count=n;mesh.visible=n>0;
    if(n||preceding>0)mesh.instanceMatrix.needsUpdate=beat.needsUpdate=light.needsUpdate=true;
    preceding=n;
    return n;
  }
  return {mesh,update,sing,path};
}
