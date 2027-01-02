// T0365, second contemplation. These emitters sit precisely on the
// eight-lobed motifs in the double gold fillet of the real glass floor.
// The two terraces over water draw from opposite shores, never the pond.
function skyWells405(T,t){
  const s=Math.sign(t.x),v=(x,z)=>new T.Vector3(x*s,.023,z);
  const M=n=>n*1.08;
  const edge=x=>roadHW(x)-.276;
  if(Math.abs(t.z)<3)return [
    v(144-edge(144),M(-8)),v(144-edge(144),M(8)),
    v(48+edge(48),M(8)),v(48+edge(48),M(-8))];
  if(t.z>0)return [
    v(96-edge(96),M(76)),v(M(116),96-edge(96)),
    v(96+edge(96),M(84)),v(M(66),96+edge(96))];
  return [
    v(144+edge(144),M(-84)),v(M(147),-96+edge(96)),
    v(144+edge(144),M(-70)),v(M(141),-96+edge(96))];
}

function skyRadiance405(T,root,decks,low){
  const period=19.2;
  const uSkyTime405={value:0},uSkyMotion405={value:reduceMotion?0:1};
  const uManifest405={value:new T.Vector4(0,0,0,0)};
  // x is the moving boundary in the court's construction order. y controls
  // the soft return to light. Neither changes the 19.2 s well or music loop.
  const uBuild405={value:new T.Vector2(10,0)};
  // Carry the glass colours into the existing four rises. The court's
  // 19.2-second construction and the eight winds keep their own clock.
  const {uBerylIris527,uBerylHalo527,uBerylForm527,uBerylFringe527}=berylCycle519.uniforms;
  const uniforms={uSkyTime405,uSkyMotion405,uManifest405,uBuild405,
    uBerylIris527,uBerylHalo527,uBerylForm527,uBerylFringe527};
  // A single indexed batch carries the four ground sources, curved gold
  // filaments, folded flowers and the eight outward breaths at each court.
  const verts=[],uv=[],indices=[];
  function surface(a,b,kind,point){
    const start=verts.length/3;
    for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){
      const [x,y,z]=point(i/a,j/b);verts.push(x,y,z);uv.push(kind,i/a,j/b);
      if(j*i){
        const p=start+j*(a+1)+i,q=p-a-1;
        indices.push(q-1,q,p,q-1,p,p-1);
      }
    }
  }
  const quad=(u,v)=>[u*2-1,v*2-1,0];
  surface(1,1,0,quad);
  surface(1,1,5,quad);  // heart of the forming light seat
  surface(1,1,6,quad);  // first light on the eight-lobed inlay
  for(let i=0;i<6;i++)surface(1,1,7,(u,v)=>[2*u-1,2*v-1,i]);
  for(let ch=0;ch<(low?2:3);ch++)surface(1,low?20:31,1,
    (x,t)=>[2*x-1,t,ch]);
  for(let i=0;i<(low?6:11);i++)surface(1,1,2,(u,v)=>[2*u-1,2*v-1,i]);
  // The falling petals of the world and these rising blossoms are
  // independent. Each blossom has returning tips and its own axis.
  for(let j=0;j<(low?1:2);j++){
    const n=low?6:8;
    for(let i=0;i<n;i++){
      surface(low?2:4,low?3:5,3+j,(u,t)=>{
        const glow=Math.sin(Math.PI*t),a=(i+.493*(u*2-1)*Math.pow(glow,.642))*Math.PI*2/n;
        const r=.064+.936*t;
        return [Math.cos(a)*r,.596*t-.42*glow+.272*glow*(2*u-1)**2,Math.sin(a)*r];
      });
    }
  }
  const origins=[],targets=[],identity=[],colours=[];
  const colours405=['ffc04d','3bf9f5','f96187','6eaaf8','ffe8ab','ad89ff','66f5d4'];
  function add(a,b,id,j,wind,tone){
    const ink=new T.Color('#'+colours405[tone%7]);
    if(!wind)wellLight405.register(a,decks[id],j,ink);
    origins.push(a.x,a.y,a.z,id);targets.push(b.x,b.y,b.z,wind);
    identity.push(j,0);colours.push(ink.r,ink.g,ink.b);
  }
  let time=0;
  decks.forEach((d,i)=>{
    d.offset=period*i/decks.length;d.age=d.offset;
    d.formed=10;d.restUntil=0;d.lastRise=-99;
    d.sight=new T.Sphere(new T.Vector3(d.x,d.y+6,d.z),13.7);
    d.wells=skyWells405(T,d);
    d.chorus=instruments.filter(it=>it.court===i);
    d.chorus.sort((a,b)=>a.k-b.k);
    d.chorus.push(...d.bells);
    for(const it of d.chorus)it.skyQuiet=false;
    d.wells.forEach((a,j)=>{
      const angle=Math.atan2(a.x-d.x,a.z-d.z);
      const b=new T.Vector3(d.x+Math.sin(angle)*1.813,d.y-2.41,d.z+Math.cos(angle)*1.813);
      add(a,b,i,j,0,i+j);
    });
    for(let j=0;j<8;j++){
      const it=d.chorus[j%d.chorus.length],b=it.base.clone();
      b.y+=it.size*.301;
      const a=new T.Vector3(d.x,d.y+2.87+.278*j,d.z);
      add(a,b,i,j,1,i+j+1);
    }
  });
  const geo=new T.InstancedBufferGeometry();
  const attrib=(name,data,n)=>geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(data),n));
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('mark',new T.Float32BufferAttribute(uv,3));
  geo.setIndex(indices);
  attrib('origin405',origins,4);attrib('target405',targets,4);
  attrib('timing405',identity,2);attrib('ink405',colours,3);
  geo.instanceCount=origins.length/4;
  const bounds=[];
  const keep=new Int16Array(geo.instanceCount);keep.fill(-1);
  for(let i=0;i<geo.instanceCount;i++){
    const a=new T.Vector3().fromArray(origins,4*i),b=new T.Vector3().fromArray(targets,4*i);
    bounds.push(new T.Sphere(a.clone().lerp(b,.5),a.distanceTo(b)*.5+(targets[4*i+3]>0?10:16)));
  }
  const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,depthTest:true,
    side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      uniform float uSkyTime405,uSkyMotion405;
      uniform vec3 uBerylIris527,uBerylHalo527;
      uniform vec4 uBerylForm527,uBerylFringe527;
      uniform vec4 uManifest405;
      uniform vec2 uBuild405;
      attribute vec3 mark,ink405;
      attribute vec4 origin405,target405;
      attribute vec2 timing405;
      varying vec3 tint405;
      varying vec4 point405;
      varying float age405;
      const float PI=3.14159265;
      vec3 lane(vec3 a,vec3 b,float t,float ch,float wind,float rand,float motion){
        vec3 p=mix(a,b,t);
        vec3 delta=b-a;
        vec2 tangent=normalize(delta.zx*vec2(1.,-1.)+.001);
        float s=sin(PI*t);
        float spin=rand+1.61*t+motion*.27;
        if(wind>.5){
          p.xz+=tangent*s*(3.776*sin(rand*3.163)+.916*cos(PI*t)+ch*.418);
          p.y+=s*(2.443+3.156*sin(rand+1.573)+sin(spin*3.)*.82+ch*.557);
        }else{
          float curve=t*t*(3.-2.*t);
          p.xz=mix(a.xz,b.xz,curve);
          p.xz+=tangent*s*(2.657*sin(rand+4.2*t)+.344*sin(rand*4.17+motion*.28));
          p.xz+=s*ch*vec2(sin(spin*4.17),cos(spin*4.17))*.832;
          p.y-=s*.462*sin(rand*2.+motion*.6);
        }
        return p;
      }
      void main(){
        float role=mark.x,seq=timing405.x,wind=target405.w;
        float fixed405=1.-uSkyMotion405;
        float now=uSkyTime405*uSkyMotion405;
        float age=mod(uSkyTime405+timing405.y,19.2);
        float seed=1.311*seq+.643*origin405.w;
        vec3 a=origin405.xyz,b=target405.xyz,p=a;
        bool forming=uManifest405.w>.5&&wind<.5&&distance(b,uManifest405.xyz)<5.;
        float span=wind>.5?2.171:4.027;
        float depart=wind>.5?6.594+.146*seq:.561+.149*seq;
        // A still frame must connect all the way to the lotus centre.
        float progress=mix((age-depart)/span,1.061,fixed405);
        float last=wind>.5?1.321:1.772;
        float reveal=smoothstep(-.083,.173,progress)*(1.-smoothstep(1.101,last,progress));
        float al=1.;
        vec2 st=position.xy;
        gl_Position=vec4(2.,2.,2.,1.);
        point405=vec4(0.);tint405=ink405;age405=mix(age,3.,fixed405);
        if((role<.5&&wind>.5)||(role>2.5&&wind>.5)||(wind>.5&&fixed405>.5))return;
        // During rest, only the fine axial thread and the paired glints
        // survive. Omit the swept flower vertices before evaluating a lane.
        if(wind<.5&&fixed405<.5&&age>8.25&&role<4.5&&
           (role>2.5||(role>.5&&role<1.5&&position.z>.5)))return;
        if(wind>.5&&position.z>1.1&&role<2.5)return;
        if(role<.5){
          float wave=smoothstep(.016,.859,age)*(1.-smoothstep(3.772,6.193,age));
          al=mix(.187+1.077*wave,.412,fixed405);
          p.xz+=st*mix(1.18,4.64,smoothstep(5.,31.,length(a-cameraPosition)));
        }else if(role>4.5){
          vec3 right=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
          vec3 up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
          if(role<5.5){
            al=smoothstep(3.073,4.519,age)*(1.-smoothstep(4.919,5.863,age))*.701*uSkyMotion405;
            p=b+(right*st.x+up*st.y)*5.376;
          }else if(role<6.5){
            al=(.056+1.04*smoothstep(.097,.671,age)*(1.-smoothstep(3.714,5.418,age)))*uSkyMotion405;
            float wide=.734+.266*smoothstep(.06,1.009,age);
            p=a+(right*st.x+up*st.y)*mix(.83,4.41,smoothstep(7.,33.,length(a-cameraPosition)))*wide+vec3(0.,.297,0.);
          }else{
            al=.46+uSkyMotion405*.437*pow(.5+.5*cos(now*1.777+seq+position.z*3.046),5.);
            float polar=(position.z*4.+seq)*PI/12.;
            vec2 center405=b.xz-normalize(a.xz-b.xz)*1.813;
            p=vec3(center405.x+12.786*sin(polar),b.y+2.761,center405.y+12.786*cos(polar));
            p+=(right*st.x+up*st.y)*1.173;
            if(forming)al*=smoothstep(5.314,5.683,uBuild405.x);
          }
          if(al<.001)return;
        }else{
          // In the interval between the larger blossoms a fine current
          // stays connected to the same well. Reuse the central ribbon
          // and two spent sparks. No extra pass or point sprites.
          float rest=0.;
          float carry=0.;
          bool strand=wind<.5&&fixed405<.5&&role<2.5;
          if(strand){
            // Suppress any hint of the destination before the first
            // ascent on a guided replay. The ordinary loop wraps evenly.
            float thread=forming?smoothstep(4.43,5.301,uBuild405.x):1.;
            bool starting=thread<.001;
            float h=fract((age-.149*seq)/6.4+.193*seq);
            if(!starting&&role<1.5&&position.z<.5){
              float tilt=cos(12.56637*(h-position.y));
              carry=(.163+.244*pow(.5+.5*tilt,5.))*thread;
            }
            if(!starting&&role>1.5&&(position.z==0.||position.z==3.)){
              rest=smoothstep(1.775,1.887,progress)+1.-smoothstep(-.128,.058,progress);
              if(rest>.001){
                progress=fract(h+position.z/6.)+.077*position.z;
                reveal=.446*rest*thread;
              }
            }
          }
          if(reveal<.001&&carry<.001)return;
          float t=0.;
          if(role<1.5)t=position.y;
          else if(role<2.5)t=progress-.077*position.z;
          else t=progress-.049-(role-3.)*.303;
          if(t<0.||t>1.)return;
          float ch=role<1.5?position.z:role<2.5?mod(position.z,3.):0.;
          p=lane(a,b,t,ch,wind,seed,now);
          vec3 D=p-cameraPosition;
          float dist=length(D);
          vec3 eye=D/max(.0001,dist);
          float front=smoothstep(-.096,.03,progress-t);
          float focus=exp(-6.09*abs(progress-t));
          al=reveal*front*mix(1.,.316,fixed405);
          if(role<1.5){
            al=max(al,carry);
            vec3 step405=lane(a,b,t+.003,ch,wind,seed,now)-p;
            vec3 across=normalize(cross(eye,step405)+vec3(.000001));
            float w=(.406+.427*focus+.246*smoothstep(38.,88.,dist))*(ch<.5?1.:.462);
            if(wind>.5)w*=.731;
            else{
              float far405=smoothstep(2.2,16.4,dist);
              // Keep the coloured threads visible against the sky at a
              // distance without widening their contact with the glass.
              w*=mix(.243,1.16,far405);
              al*=mix(.68,1.39,far405);
            }
            p+=across*w*position.x;
            float seat405=1.-smoothstep(.016,.296,t);
            al*=(mix(.667,1.,focus)+.57*seat405)*(ch<.5?1.067:.84);
            al*=1.-smoothstep(.899,1.,t)*.576;
            st=vec2(position.x,focus);
          }else if(role<2.5){
            vec3 right=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
            vec3 up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
            float w=(position.z<.5?1.891:.597+.293*sin(seed+position.z))*(wind>.5?.817:1.);
            w*=mix(1.,mix(.394,.761,smoothstep(3.,28.,dist)),rest);
            p+=w*(right*st.x+up*st.y);
            al*=smoothstep(0.,.062,t)*(1.-smoothstep(.974,1.,t));
          }else{
            float spin=now*.692+seed+role,tilt=.681+.46*sin(4.46*t+seed);
            vec3 loc=position;
            loc.yz=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*loc.yz;
            loc.xz=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*loc.xz;
            float h=.734+.318*sin(PI*t);
            p+=h*loc;
            al*=smoothstep(0.,.089,t)*(1.-smoothstep(.874,1.,t));
            st=mark.yz;
          }
        }
        if(wind<.5){
          // Separate the reflected colours on the three adjacent strands.
          // Do this at the vertices, before interpolating along each arc.
          float climb=clamp((p.y-a.y)/max(.01,b.y-a.y),0.,1.);
          float path=role<1.5?position.z:seq;
          float flow=.5+.5*cos(7.314*climb-.523*now+seed+path*2.0944);
          vec3 dye=mix(uBerylIris527,uBerylHalo527,flow);
          float flower=uBerylForm527.x+uBerylFringe527.x;
          float star=uBerylForm527.y+uBerylFringe527.y;
          float moon=uBerylForm527.w+uBerylFringe527.z;
          tint405=mix(ink405,dye,role<.5?.436:.723);
          // Small rising stars, flying petals and moon brackets keep the
          // same source and destination as the original luminous thread.
          if(role>.5&&role<1.5)al*=1.+.153*moon;
          if(role>1.5&&role<2.5)al*=.791+.618*star+.199*moon;
          if(role>2.5&&role<4.5)al*=.82+.42*flower;
        }
        float d=length(p-cameraPosition);
        // From the golden walk, let the actual glass carry the inlay.
        // The broader star is the distance representation of that source.
        if(wind<.5&&(role<.5||(role>5.5&&role<6.5))){
          float remote=smoothstep(3.6,23.6,length(a-cameraPosition));
          al*=mix(role<.5?.043:.026,1.,remote);
        }
        al*=smoothstep(.77,2.819,d)*(1.-smoothstep(127.,236.,d));
        point405=vec4(st,role,al);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:`
      varying vec3 tint405;
      varying vec4 point405;
      varying float age405;
      void main(){
        float role=point405.z,w=point405.w;
        if(w<.003)discard;
        vec2 q=point405.xy;
        float r=length(q);
        vec3 c=tint405;
        float alpha=1.;
        if(role<.5){
          float theta=atan(q.y,q.x+.000001);
          float flower=.55+.28*cos(8.*theta);
          float ray=pow(.5+.5*cos(8.*theta),10.);
          float l=abs(r-flower);
          float core=exp(-34.*r*r);
          float petal=exp(-l*19.)*(1.-smoothstep(.11,.48,fwidth(l)));
          float rising=exp(-abs(r-smoothstep(.0,2.133,age405))*24.)*(1.-smoothstep(1.311,2.133,age405));
          c=mix(tint405,vec3(2.69,1.46,.473),petal)+core*vec3(4.91,2.76,.714);
          alpha=core+.372*exp(-r*3.4)+.817*petal+.628*ray*(1.-r)+.462*rising;
        }else if(role<1.5){
          float core=exp(-abs(q.x)*8.874);
          alpha=(.533*exp(-q.x*q.x*5.73)+.848*core);
          vec3 gold=vec3(2.87,1.934,.871);
          c=1.343*c+mix(gold,c*1.364,.279)*(core+.216*q.y);
        }else if(role<2.5||role>4.5){
          float star=exp(-abs(q.x*q.y)*124.1)*exp(-r*2.223);
          float core=exp(-r*r*21.31);
          alpha=star*.891+.418*exp(-r*r*3.754)+core;
          if(role>4.5){
            float phi=atan(q.y,q.x+.00001);
            float lobes=pow(.5+.5*cos(phi*8.),5.)*exp(-3.17*r);
            if(role>5.5&&role<6.5){
              float petal=length(q)-.39-.193*cos(8.*phi);
              float bud=exp(-21.84*abs(petal));
              alpha+=.671*bud+.694*lobes;
              c+=vec3(1.067,.521,.116)*bud+.926*tint405;
            }
            c+=vec3(1.91,1.149,.416)*lobes;
            alpha+=lobes;
          }
          c+=vec3(4.064,2.189,1.19)*(core+star);
        }else{
          float roll=.5+.5*cos(q.x*6.2832);
          float spine=pow(1.-roll,6.);
          c=tint405*(1.071+.804*q.y)+vec3(1.714,1.17,.578)*(.823*roll+.317*spine);
          alpha=.754+.216*roll;
        }
        alpha=clamp(alpha*w,0.,.937);
        if(alpha<.006)discard;
        gl_FragColor=vec4(c,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `});
  const rays=new T.Mesh(geo,material);
  rays.name='光明臺 · 地湧寶光與八風';rays.renderOrder=6.5;rays.frustumCulled=false;
  root.add(rays);
  // Repack only when a group enters the view or a breath begins. No
  // transparent fragments and no hidden flower triangles beyond that view.
  const streams=[['origin405',origins],['target405',targets],['timing405',identity],['ink405',colours]];
  function select(camera,frustum){
    const at=camera.position;
    let count=0,changed=false;
    for(let i=0;i<bounds.length;i++){
      const d=decks[origins[4*i+3]],wind=targets[4*i+3]>.5;
      if(wind&&(reduceMotion||d.age<6.381||d.age>10.793))continue;
      const sphere=bounds[i];
      if(at.distanceToSquared(sphere.center)>(236+sphere.radius)**2||!frustum.intersectsSphere(sphere))continue;
      if(keep[count]!==i||identity[2*i+1]!==d.offset){
        keep[count]=i;identity[2*i+1]=d.offset;
        for(const [name,array] of streams){
          const attr=geo.attributes[name],step=attr.itemSize;
          for(let j=0;j<step;j++)attr.array[count*step+j]=array[i*step+j];
        }
        changed=true;
      }
      count++;
    }
    if(changed)for(const [name] of streams)geo.attributes[name].needsUpdate=true;
    geo.instanceCount=count;rays.visible=count>0;
  }
  // Keep the existing surveyed steps and strings of pearls in lockstep.
  // Their transforms are restored from the exact authoring matrices.
  const pearl=realm402.top.getObjectByName('光明臺 · 華光垂瓔');
  const fittings=[...classic404.batches.map(q=>q.mesh),pearl].filter(Boolean).map(m=>({
    m,base:m.instanceMatrix.array.slice(),
    slots:m.userData.placements.map(([x,y,z])=>decks.findIndex(d=>Math.hypot(d.x-x,d.z-z)<9&&Math.abs(d.y-y)<1.75))
  }));
  const settle=4.064,begin=period-settle,complete=9.261;
  const smooth=T.MathUtils.smoothstep,wrap=t=>t-period*Math.floor(t/period);
  let showing=-1,previous=-1,booked=-1,opened=false,guided=false;
  let first=-1,until=0,release=0,retimed=false;
  // The guard surrounds all the platforms, gantries and instruments.
  // A person on the road below is outside it, including under the low pair.
  function clearance(d,p){
    const out=Math.max(0,Math.hypot(p.x-d.x,p.z-d.z)-21.65);
    const up=Math.max(0,d.y-5.84-p.y,p.y-d.y-20.21);
    return Math.hypot(out,up);
  }
  function reveal(d){
    if(d.skyCourt==null)return;
    // A commanded replay starts from clear sky. Moving to an ordinary
    // destination never pulls the current manifestation to the viewer.
    if(showing>=0)decks[showing].formed=10;
    const id=d.skyCourt,t=decks[id];
    const at=d.skyAge??.019;
    showing=!reduceMotion&&d.key==='lightRise'?id:-1;
    booked=-1;first=-1;guided=showing>=0;release=0;
    until=time+period+.68;
    t.offset=at-time;t.age=at;t.restUntil=time+period*2.73;
    keep.fill(-1);retimed=true;
  }
  function enter(now,eye){
    // On entering the first court the nearest suspended pavilion is above
    // the west gallery. Start its retreat a moment after crossing the gate.
    // The other wells retain their equal phase spacing. This happens once.
    opened=true;
    const gate=Math.abs(eye.x-courtSite404.x)<=48&&Math.abs(eye.z-courtSite404.z)<=48;
    const road=eye.y<4&&Math.abs(eye.z+16)<4&&
      (Math.abs(eye.x-144)<4||Math.abs(eye.x-48)<4);
    if(until>now||!(gate||road))return;
    first=decks.findIndex(d=>d.x>130&&d.z<0);
    if(first<0)return;
    const shift=begin-1.431-now-decks[first].offset;
    for(const d of decks){
      d.offset=wrap(d.offset+shift);d.age=wrap(now+d.offset);
    }
    retimed=true;keep.fill(-1);
  }
  function reserve(now,eye,frustum){
    // Reserve one of the next two natural pulses. Prefer an unobstructed
    // direction of view and give a rested court precedence over a repeat.
    // The reservation is fixed once chosen. No camera-bound light source.
    let best=Infinity;
    const step=period/decks.length;
    for(let i=0;i<decks.length;i++){
      const d=decks[i],wait=wrap(begin-d.age);
      if(d.restUntil>now+wait||clearance(d,eye)<19.3)continue;
      const seen=frustum.intersectsSphere(d.sight)&&eye.distanceToSquared(d.sight.center)<232*232;
      const score=wait-(seen?step*1.56:0)+(d.lastRise<0?0:step*.32);
      if(score<best){best=score;booked=i;}
    }
    if(first>=0){booked=first;first=-1;}
    if(booked<0)until=now+.73;
  }
  function evolve(now,camera,frustum){
    const eye=camera.position,signal=uManifest405.value,build=uBuild405.value;
    const live=started&&!reduceMotion;
    if(live&&!opened)enter(now,eye);
    if(live&&showing<0&&booked<0&&now>=until)reserve(now,eye,frustum);
    for(let id=0;id<decks.length;id++){
      const d=decks[id],prev=d.age;
      d.age=wrap(now+d.offset);
      if(id===booked&&prev<=begin&&d.age>=begin){
        booked=-1;
        // Skip this turn if a traveller approached during the reservation.
        if(clearance(d,eye)>19.3){
          showing=id;guided=false;release=0;
          d.lastRise=now;d.restUntil=now+period*2.73;
          until=now+13.844;
        }
      }
      for(let i=0;i<8;i++){
        const s=8.765+.146*i;
        if(prev<s&&d.age>=s){
          const it=d.chorus[i%d.chorus.length];
          if(audio.on)audio.sky405?.(it,i);
          it.pulse=1;
        }
      }
    }
    if(showing>=0){
      const d=decks[showing],before=!guided&&d.age>=begin;
      const retiring=before?smooth(d.age,begin,period-.302):0;
      let phase=before?10-6.104*retiring:d.age;
      // Ease back into solid architecture before the camera can reach
      // a string, roof or landing. Once recovered, the same turn cannot
      // start to vanish again if the traveller steps or flies away.
      release=Math.max(release,1-smooth(clearance(d,eye),3.4,19.2));
      if(release>0){
        const recovered=phase+(10-phase)*release;
        phase=before?Math.max(Math.min(10,d.formed+Math.max(0,now-time)*2.984),recovered):Math.max(d.formed,recovered);
      }
      if((!before&&d.age>complete)||release>=.99999||release>0&&phase>=9.999){
        d.formed=10;showing=-1;guided=false;
      }else{
        d.formed=phase;
        signal.set(d.x,d.y,d.z,1);
        build.set(phase,before?1:0);
      }
    }
    if(showing<0){signal.w=0;build.set(10,0);}
    if(showing!==previous){
      if(previous>=0)for(const it of decks[previous].chorus)it.skyQuiet=false;
      if(showing>=0)for(const it of decks[showing].chorus)it.skyQuiet=true;
    }
  }
  function manifest(){
    if(previous===-1&&showing<0)return;
    for(const {m,base,slots} of fittings){
      let changed=false;
      for(let i=0;i<slots.length;i++){
        const id=slots[i];
        if(id===-1||id!==showing&&id!==previous)continue;
        const start=i*16,stream=m.instanceMatrix.array;
        const hf=m===pearl?4.312:5.218;
        const scale=id===showing?smooth(decks[id].formed,hf,hf+(m===pearl?1.251:.354)):1;
        const target=scale<.001?0:scale;
        if(Math.abs(stream[start+5]-base[start+5]*target)<.0000001)continue;
        for(let n=0;n<12;n++)stream[start+n]=base[start+n]*target;
        changed=true;
      }
      if(changed)m.instanceMatrix.needsUpdate=true;
    }
    previous=showing;
  }
  function tick(t,camera,frustum){
    uSkyTime405.value=t;
    evolve(t,camera,frustum);
    wellLight405.move(camera.position);
    manifest();select(camera,frustum);
    time=t;
    const reset=retimed;retimed=false;
    return reset;
  }
  return {uniforms,reveal,tick,period,rays,get active(){return showing;},get guided(){return guided;}};
}
