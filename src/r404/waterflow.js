// Coloured diamond sand beneath both the channels and the open pool. The
// projected size of a cut controls its sparkle. Distant grains integrate
// into the colour of the bed instead of aliasing into isolated white pixels.
function diamondSand404(){
  return `
    vec3 sandFacet404(vec2 p,vec3 eye,vec3 sun,float time){
      vec2 u=p*vec2(24.1,26.7);
      u.x+=.37*u.y;
      vec2 tile=floor(u);
      vec3 s=fract(vec3(tile.xyx)*vec3(.1031,.11369,.13787));
      s+=dot(s,s.yzx+19.19);
      vec3 seed=fract((s.xxy+s.yzz)*s.zyx);
      vec2 q=fract(u)-.5+(seed.yz-.5)*.358;
      float a=6.2832*seed.x;
      q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
      vec2 d=abs(q);
      float px=max(fwidth(u.x),fwidth(u.y));
      float grain=max(d.x,d.y)+.418*min(d.x,d.y);
      float edge=.003+min(.31,.34*px);
      float radius=.102+.242*seed.z;
      float w=step(.58,s.y)*(1.-smoothstep(radius-edge,radius+edge,grain))*(1.-smoothstep(.52,2.19,px));
      vec3 tint=.48+.47*cos(vec3(.0,2.21,4.29)+seed.x*21.6);
      vec2 f=sign(q)*mix(vec2(.21,1.),vec2(1.,.21),step(d.y,d.x));
      vec2 tilt=(seed.xy-.5)*.874+f*mix(.073,.513,smoothstep(.37,.5,grain/radius));
      tilt+=.061*sin(vec2(4.83,3.19)*time+tile.xy*1.418);
      vec3 normal=normalize(vec3(tilt.x,1.,tilt.y));
      float h=max(0.,dot(normal,normalize(sun+eye)));
      float shine=pow(h,130.)+2.6*pow(h,635.);
      float facet=.5+.5*dot(normal,sun);
      return w*(tint*(.215+.677*facet*facet+shine)+vec3(1.,.812,.524)*shine*.692);
    }
  `;
}
// Each jet lands on an actual cross-section shared with the goldsmith.
// Positions are local metres, with y=0 at the surface of the water.
function waterMesh404(T,low,id,height){
  const {PI,cos,sin,hypot}=Math,tau=2*PI;
  const p=[],n=[],tex=[],indices=[],mouths=[];
  const put=(v,normal,d,v0,k,kind)=>{
    p.push(v.x,v.y,v.z);n.push(normal.x,normal.y,normal.z);tex.push(d,v0,k,kind);
  };
  function skin(rows,columns,fn,flip=false){
    const start=p.length/3;
    for(let i=0;i<=rows;i++)for(let j=0;j<=columns;j++)fn(i,j,i/rows,j/columns);
    for(let i=0;i<rows;i++)for(let j=0;j<columns;j++){
      const a=start+i*(columns+1)+j,b=a+columns+1;
      if(flip)indices.push(a,a+1,b,b,a+1,b+1);
      else indices.push(a,b,a+1,b,b+1,a+1);
    }
  }
  const sphere=new T.IcosahedronGeometry(1,0),unit=sphere.attributes.position;
  const up=new T.Vector3(0,1,0);
  for(const c of lakePlans404[id].branches){
    const k=id*14+c.index;
    const frames=streamFrames404(T,c,low);
    skin(frames.length-1,low?2:4,(i,j,u,v)=>{
      const {w,d,place}=frames[i],s=v*2-1;
      put(place(s*(w-.036),.009+.004*s*s),up,d,v,k,0);
    });
    const at=frames[low?1:2],mouth=at.place(0,.009),r=hypot(mouth.x,mouth.z);
    const a=Math.atan2(mouth.z,mouth.x),x=cos(a),z=sin(a);
    const seed=.61,dy=height-2.031,reach=r-seed,g=dy+.329-mouth.y;
    const from=new T.Vector3(x*seed,dy,z*seed);
    mouths.push({pool:id,index:c.index,run:at.d,from,mouth});
    const side=new T.Vector3(-z,0,x);
    // Constant horizontal speed and vertical acceleration. Conservation of
    // volume narrows each falling ribbon as it accelerates towards the basin.
    skin(low?22:58,low?8:14,(i,j,t,u)=>{
      const dist=seed+reach*t,lift=dy+.329*t-g*t*t;
      const v=.329-2*g*t,speed=hypot(reach,v),taper=Math.sqrt(reach/speed);
      const plane=new T.Vector3(-v*x,reach,-v*z).divideScalar(speed);
      const w=(.144+.044*t)*taper,h=(.091-.012*t)*taper;
      const y0=cos(tau*u),y1=sin(tau*u);
      const point=new T.Vector3(x*dist,lift,z*dist).addScaledVector(side,y0*w).addScaledVector(plane,y1*h);
      const normal=side.clone().multiplyScalar(y0/w).addScaledVector(plane,y1/h).normalize();
      put(point,normal,at.d+(t-1)*4.161,u,k,1);
    },true);
    // Tiny, depth-tested droplets. The vertex path inverts the fall into
    // a fan of ballistic arcs instead of covering the landing with a sprite.
    for(let q=0;q<(low?6:13);q++){
      const phase=(.61803399*q+.07431*k)%1,b=(q*2.393+k*1.37)%tau;
      const base=p.length/3;
      for(let j=0;j<unit.count;j++){
        const normal=new T.Vector3().fromBufferAttribute(unit,j);
        put(mouth,normal,phase,b,k,2);
        indices.push(base+j);
      }
    }
  }
  sphere.dispose();
  const geometry=new T.BufferGeometry();
  for(const [attr,values,size] of [['position',p,3],['normal',n,3],['current404',tex,4]])
    geometry.setAttribute(attr,new T.Float32BufferAttribute(values,size));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.73;
  return {geometry,mouths};
}
function waterFlow404(T,low,daylight,pools,JY,uniforms){
  const g=new T.Group(),batches=[],mouths=[];
  g.name='一一支作七寶色';
  const mat=new T.ShaderMaterial({
    uniforms:{...daylight.uniforms,...uniforms},side:T.DoubleSide,transparent:true,depthWrite:true,
    vertexShader:`
      uniform float uWaterTime;
      uniform vec4 uChannelWave,uPearlVoice;
      attribute vec4 current404;
      varying vec4 vArc;
      varying vec3 vWorld,vNormalFlow;
      varying float vPulse;
      void main(){
        vec3 p=position;
        vNormalFlow=normal;vArc=current404;
        float d=current404.x,v=current404.y,k=current404.z,kind=current404.w;
        float id=floor(k/14.),i=k-14.*id;
        float t=uWaterTime;
        float wet=(1.-step(.2,abs(id-uChannelWave.x)))*
          max(1.-step(.2,abs(i-uChannelWave.y)),step(uChannelWave.y,-.5));
        float offset=d-uChannelWave.z;
        float run=wet*exp(-offset*offset*.409)*uChannelWave.w;
        if(kind<.5){
          float ripple=.5+.5*cos(3.64*d-5.15*t+1.413*sin(5.31*v+1.379*d-1.526*t));
          p.y+=.0048*ripple+.032*run;
          vPulse=run;
        }else if(kind<1.5){
          float birth=1.-step(1.,length(modelMatrix[3].xz-uPearlVoice.xy));
          vPulse=uPearlVoice.w*birth;
          float wrinkle=sin(18.72*d-t*12.62+2.4*cos(18.84955*v+1.729*d-t));
          float fin=exp(-2.87*(d-.663)*(d-.663));
          float pulse=.0145*sin(6.1*d-7.3*t+6.283*v+1.847*k);
          p+=normal*((.011+.023*fin)*wrinkle+.007*vPulse+pulse);
          p.xz+=.015*vec2(sin(5.811*d-t*11.276+k),cos(6.31*d-t*12.56+k));
        }else{
          // The velocity and lifetime of each droplet are deterministic.
          float speed=1.03+1.613*fract(17.35*d),dt=fract(4.905*t/speed+d);
          float span=dt*speed*2./9.81;
          float r=span*(.76+.81*fract(d*35.7));
          p+=vec3(r*cos(v),span*(speed-4.905*span),r*sin(v));
          p+=normal*vec3(1.,1.39,1.)*(.008+.018*d)*sin(3.14159*dt);
          vPulse=0.;
        }
        vec4 w=modelMatrix*vec4(p,1.);
        vWorld=w.xyz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:atmosphere404+diamondSand404()+`
      uniform sampler2D uThrough404,uMineral404;
      uniform mat4 uProject404;
      uniform float uClarity404,uWaterTime;
      varying vec4 vArc;
      varying vec3 vWorld,vNormalFlow;
      varying float vPulse;
      vec3 tintAt(float j){
        if(j<1.)return vec3(1.59,.619,.038);
        if(j<2.)return vec3(.807,1.01,1.23);
        if(j<3.)return vec3(.013,.975,.591);
        if(j<4.)return vec3(.004,.499,1.57);
        if(j<5.)return vec3(.251,.101,1.479);
        if(j<6.)return vec3(.987,.047,.669);
        return vec3(1.293,.067,.134);
      }
      vec3 waterStones(float phase){
        float t=mod(phase,7.);
        return mix(tintAt(floor(t)),tintAt(mod(floor(t)+1.,7.)),smoothstep(.064,.936,fract(t)));
      }
      vec3 throughFlow(vec3 w,vec3 dir,vec3 env,float thickness){
        vec4 h=uProject404*vec4(w+dir*thickness,1.);
        vec2 uv=.5+.5*h.xy/max(h.w,.001);
        float valid=uClarity404*step(.0,h.w)*(1.-smoothstep(.45,.499,max(abs(uv.x-.5),abs(uv.y-.5))));
        if(valid<.001)return env;
        return mix(env,min(textureLod(uThrough404,uv,.18).rgb,vec3(3.7)),valid);
      }
      void main(){
        float t=uWaterTime,d=vArc.x,u=vArc.y,id=vArc.z;
        bool jet=vArc.w>.5,drop=vArc.w>1.5;
        vec3 V=cameraPosition-vWorld;
        float dist=length(V);V/=max(.001,dist);
        float close=1.-smoothstep(7.,25.,dist);
        float phase=d*3.92-t*5.45+sin(9.47*u+d*1.38-t*1.621);
        vec2 st=vec2(d-t*(jet?3.641:1.188),u);
        vec3 noise=texture2D(uMineral404,st*vec2(.713,3.)).rgb-.5;
        vec2 ripple=texture2D(uMineral404,vec2(d*.527-.786*t,u*2.)+noise.gb*.13).gb-.5;
        vec3 N=normalize(vNormalFlow);
        if(dot(V,N)<0.)N=-N;
        vec3 rough=vec3(ripple.x,.147*noise.y,ripple.y);
        vec3 n=normalize(N+(jet?.294:.041)*noise+(jet?.849:.043)*rough
          +vec3(.02*cos(phase),0.,.014*sin(phase+u)));
        vec3 R=reflect(-V,n);
        float fres=.023+.977*pow(1.-clamp(dot(V,n),0.,1.),5.);
        vec3 env=mix(vec3(.182,.678,.847),vault404(R),smoothstep(-.42,.06,R.y));
        float chord=(jet?.187:.255)*(.2+.8*abs(dot(n,V)));
        vec3 under=throughFlow(vWorld,refract(-V,n,.75),vec3(.081,.647,.831),chord);
        float shine=pow(max(0.,dot(R,uSun403)),175.);
        float stripe=cos(37.69911*u+2.43*sin(1.818*d-3.1*t+noise.b)+noise.g*3.61);
        float streak=cos(69.11504*u+2.7*sin(2.365*d-5.812*t)+ripple.x*4.15);
        // A complete seven-colour sequence fits even the shortest arm.
        float stepLength=jet?.597:.312;
        float spectrum=d*stepLength-.331*t+id*2.714+.387*stripe+.401*noise.r;
        vec3 tint=waterStones(spectrum);
        float filament=pow(.5+.5*stripe,6.);
        float crest=pow(.5+.5*cos(phase),6.);
        float glitter=pow(.5+.5*cos(phase*3.62+18.85*u+noise.b*2.),26.);
        vec3 glint=vec3(1.69,1.254,.913)*(shine*3.682+.426*glitter*crest);
        vec3 colour=under*.528+vec3(.003,.089,.151)+tint*(.199+.227*filament);
        if(jet){
          float fiber=pow(.5+.5*streak,14.)*(.276+1.17*max(.0,ripple.x+.291));
          float splash=exp(-5.38*(d-.628)*(d-.628));
          colour=under*vec3(.377,.583,.585)+vec3(.003,.097,.221);
          colour+=tint*(.087+.217*filament+.081*crest);
          colour+=vec3(.563,1.132,1.371)*(filament*(.214+.56*crest)+.896*fiber);
          colour+=splash*vec3(.119,.458,.537)*(crest+.319+glitter);
        }else{
          vec3 cut=sandFacet404(vec2(d-.137,u*.541),V,uSun403,t);
          float splinter=exp(-4.71*(d-.783)*(d-.783));
          float turbulence=.5+.5*cos(29.461*d-7.131*t+7.91*ripple.x+u*14.69);
          colour+=cut*.872*close+vec3(.169,.743,.893)*splinter*(.138+pow(turbulence,3.));
          colour+=vec3(.214,.434,.739)*crest*(.416+.423*filament);
          colour+=vec3(1.29,.762,.203)*pow(abs(2.*u-1.),7.)*.531;
        }
        colour=mix(colour,env*(1.+.417*filament),fres*.938)+glint;
        colour+=vPulse*(jet?.293:.792)*(tint*(.642+.792*filament)+vec3(.494,.561,.239)*crest);
        if(drop)colour=env*.418+vec3(.258,.563,.671)+vec3(1.4,.912,.373)*shine*2.2;
        float alpha=drop?.873:jet?.979:.944*smoothstep(-.524,-.3,vWorld.y);
        gl_FragColor=vec4(colour,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  mat.forceSinglePass=true;
  for(let i=0;i<pools.length;i++){
    const {x,z}=pools[i],parts=waterMesh404(T,low,i,JY-WATER_Y);
    const mesh=new T.Mesh(parts.geometry,mat);
    mesh.name=ponds402[i].name+' · 七寶色水脈';
    mesh.position.set(x,WATER_Y,z);mesh.layers.set(1);mesh.renderOrder=3;
    g.add(mesh);batches.push({mesh,at:[[x,WATER_Y,z,1,0]],far:false});mouths.push(parts.mouths);
  }
  function update(eye){
    const r=Math.max(59,(low?82:124)*budget404.distance);
    for(const {mesh} of batches)mesh.visible=eye.distanceToSquared(mesh.position)<r*r;
  }
  return {g,batches,mouths,update};
}
