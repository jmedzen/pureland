// R441. What a thought calls up is made of three things only: a flower whose
// petals open in the vertex shader, a pool of light on the ground beneath it,
// and motes of light that gather before a form and rise when it is done.
// Everything is drawn from fixed pools, and a pool that is empty is not drawn.
const mind441=(()=>{
  const T=THREE,scale3=new T.Vector3();
  // 金、銀、琉璃、頗梨、赤珠、碼碯 and 車𤦲 from T0366, plus two flower tones.
  const tones=['#ffb321','#dce8ff','#2f6bff','#6fe6f4','#ff3f5c','#ff8a3a','#4fd59a','#a45cff','#ff7fb4'].map(c=>C(c,1));
  const GLSL=`
    vec3 turn441(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
    float ease441(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}`;
  /* 琉璃柱. A round shaft of beryl: the eye's ray is bent at the face and followed through the body,
     past a lit core and threads of gold that wind about it, to the far wall. ax: axis x, z and radius. */
  const LIULI=`
    #ifndef SOLID464
    #define SOLID464 .42
    #endif
    vec4 liuli455(vec3 tint,vec3 n,vec3 v,vec3 w,vec3 ax,float time){
      if(dot(n,v)<0.)n=-n;
      vec3 L=normalize(vec3(.4,.8,.45));float m=max(max(tint.r,max(tint.g,tint.b)),.05),R=max(ax.z,.02);
      vec3 pure=pow(max(tint/m,vec3(.02)),vec3(1.7)),soft=mix(pure,vec3(1.,.985,.96),.24);
      float seed=fract(sin(dot(floor(ax.xy*2.+.5),vec2(12.99,78.23)))*4375.85),turn=seed>.5?1.:-1.;
      float nv=clamp(dot(n,v),0.,.99999),fr=pow(1.-nv,2.4),px=fwidth(w.y)/R,fine=1.-smoothstep(.12,.5,px);
      vec3 t=refract(-v,n,.72);vec2 p=(w.xz-ax.xy)/R,d=t.xz;float dl=max(length(d),.1);d/=dl;p*=min(1.,1./max(length(p),.001));
      float s=-dot(p,d),rise=t.y/dl,y=w.y/R;vec2 c=p+d*s;float miss=length(c);
      float core=exp(-miss*miss*26.),tube=exp(-pow((miss-.44)/(.028+px*.1),2.))*fine,thread=0.,veil=0.;
      if(miss<.46){vec2 h=p+d*(s-sqrt(.2116-miss*miss));float a=atan(h.x,h.y)/6.28319+turn*(y+rise*(s-.46))*.085+seed-time*.01*turn,f=abs(fract(a*2.)-.5);float k=max(0.,.5-f);thread=(exp(-pow(k/(.017+px*.12),2.))+.16*exp(-k*k*260.))*fine;}
      if(miss<.8){float q=s+sqrt(.64-miss*miss);vec2 h=p+d*q;float a=atan(h.x,h.y)/6.28319-turn*(y+rise*q)*.05+seed*3.+time*.006;veil=pow(.50001+.5*cos(a*18.85),4.);}
      float q=s+sqrt(max(0.,1.-miss*miss));vec2 b=p+d*q;float wall=pow(.50001+.5*cos(atan(b.x,b.y)*14.),4.)*fine;
      // each shaft brightens and pales along its height in its own measure
      float tide=.5+.5*sin(y*.55+seed*17.+.6*sin(y*.21+seed*9.)-time*.16);
      vec3 col=mix(pure*.6,soft*.82,.1+.3*tide)+soft*(.42*core+.12*veil+.34*tube)+pure*.3*wall+vec3(1.25,.8,.24)*thread*.85;
      vec3 r=reflect(-v,n);float hv=max(0.,dot(normalize(n.xz+1e-4),normalize((v+L).xz+1e-4)));
      col+=mix(soft,vec3(1.),.38)*fr*.62+mix(vec3(.55,.85,1.25),vec3(1.2,1.05,.8),smoothstep(.3,-.2,r.y))*(.04+.3*fr);
      float gleam=pow(hv,90.)*.55*(1.-abs(n.y))+pow(max(0.,dot(r,L)),70.)*.9;col+=vec3(1.,.985,.95)*gleam;
      float a=.4+.5*fr+.2*core+.1*veil+.12*wall+.16*tube+.5*thread+.6*gleam;
      // R464, the visitor's word: 太透了，加入一點不透明. A shaft that carries a roof has a body: what stands
      // behind it is a soft hint, the carving and colour are its own, and its edges are denser than its middle.
      a=mix(clamp(a,0.,1.),1.,SOLID464);
      return vec4(col,clamp(a,0.,.98));
    }`;
  /* a petal with light passing through it. u runs from heart to tip, e from edge to edge (-1..1). */
  const PETAL=`
    vec4 petal441(vec3 tint,float u,float e,vec3 n,vec3 v){
      vec3 L=normalize(vec3(.35,1.,.45)),soft=mix(tint,vec3(1.,.985,.96),.2),deep=pow(max(tint,vec3(.02)),vec3(1.35));
      float nv=min(.99999,abs(dot(n,v))),rim=pow(1.-nv,2.2),wrap=.5+.5*dot(n,L),through=.5+.5*dot(-v,L);
      // thick and pure low down, a thin lit skin toward the lip
      float thin=smoothstep(.12,.95,u)*(.72+.28*e*e);
      vec3 col=mix(deep,mix(soft,vec3(1.),.24),thin)*(.76+.34*wrap);
      float fine=1.-smoothstep(.25,.9,fwidth(e)*9.),vein=pow(abs(cos(e*(1.2+.5*u)*9.)),14.)*fine*smoothstep(.06,.3,u)*(1.-smoothstep(.72,.98,u));
      col=mix(col,deep*1.08,vein*.3);
      col+=mix(tint,vec3(1.,.95,.84),.55)*exp(-e*e*42.)*smoothstep(.03,.2,u)*(1.-smoothstep(.55,.92,u))*.2;
      col+=soft*(.2+.36*through)*thin*(1.-.6*nv*nv);
      float lip=max(smoothstep(.8,.98,abs(e))*smoothstep(.1,.4,u),smoothstep(.93,1.,u));
      col+=mix(tint,vec3(1.,.98,.92),.7)*(.34*lip+.3*rim)+vec3(1.)*.3*pow(max(0.,dot(n,normalize(L+v))),40.);
      col=mix(col,vec3(1.3,.88,.3),(1.-smoothstep(.03,.17,u))*.8);
      return vec4(col,clamp(.9-.34*thin+.4*rim+.3*lip,0.,.97));
    }`;
  // R468. The lotus of every answer is the pool's own (src/r468/poollotus.js).
  function pool(count,geometry,material,fields,order,name){
    const g=new T.InstancedBufferGeometry();
    g.index=geometry.index;for(const k in geometry.attributes)g.setAttribute(k,geometry.attributes[k]);
    const data={};
    for(const [k,size] of fields){
      const a=new T.InstancedBufferAttribute(new Float32Array(count*size),size);
      a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);data[k]=a;
    }
    g.instanceCount=0;
    const m=new T.Mesh(g,material);m.name=name;m.renderOrder=order;m.frustumCulled=false;m.visible=false;
    scene.add(m);return {m,g,data,count};
  }
  const flowerFields=[['at441',4],['pose441',4],['life441',4],['tint441',3]];
  const up=new T.Vector3(0,1,0);
  // put(i,...) writes one flower; end(n) sets how many are drawn this frame.
  const lotus={};
  function flowers(count,options={}){
    // full: held close to the eye. low, tiny: many at once, or far off. pod:0 leaves the heart open.
    const shape=(options.full?'full':options.tiny?'tiny':options.low?'low':'mid')+'/'+(options.pod??'')+'/'+(options.rings??'');
    if(!lotus[shape])lotus[shape]=poollotus468.geometry(shape.split('/')[0],options);
    const p=pool(count,lotus[shape],poollotus468.material({...options,turn:GLSL}),flowerFields,options.order??6.2,options.name||'應念寶華');
    const {at441:at,pose441:pose,life441:life,tint441:tint}=p.data;let n=0;
    // R491. Every flower chooses how finely it is cut from its size in the picture.
    const own=options.full?0:options.tiny?3:options.low?2:1,tiers=[{p,level:own}];
    for(let k=own+1;k<CUT.length;k++){
      const key=CUT[k][0]+'/'+(options.pod??'')+'/'+(options.rings??'');
      tiers.push({level:k,make:()=>pool(count,lotus[key]??=poollotus468.geometry(CUT[k][0],options),p.m.material,flowerFields,p.m.renderOrder,p.m.name)});
    }
    const kept={at441:at.array.slice(),pose441:pose.array.slice(),life441:life.array.slice(),tint441:tint.array.slice()},tier=new Uint8Array(count);
    if(count>1)sets.push({p,tiers,kept,tier,get n(){return n;}});
    return {mesh:p.m,count,
      begin(){n=0;},
      put(x,y,z,s,open,show,spin=0,tone=0,q=null,phase=0){
        if(n>=count||show<=.004)return;
        const {at441:A,pose441:P,life441:F,tint441:H}=kept,i=n*4,j=n*3;
        A[i]=x;A[i+1]=y;A[i+2]=z;A[i+3]=s;
        if(q){P[i]=q.x;P[i+1]=q.y;P[i+2]=q.z;P[i+3]=q.w;}else{P[i]=P[i+1]=P[i+2]=0;P[i+3]=1;}
        F[i]=open;F[i+1]=show;F[i+2]=spin;F[i+3]=phase;const c=tone.isColor?tone:tones[tone%tones.length];H[j]=c.r;H[j+1]=c.g;H[j+2]=c.b;n++;
      },
      end(){
        p.m.visible=n>0;p.g.instanceCount=n;
        if(n)for(const k in kept){
          const a=p.data[k],m=n*a.itemSize;a.array.set(kept[k].subarray(0,m));a.clearUpdateRanges?.();a.addUpdateRange?.(0,m);a.needsUpdate=true;
        }
        return n;
      }};
  }
  // The finest cut allowed for a flower whose petal spans so many pixels. Each
  // limit keeps the chord of a petal within .4 pixel of its curve.
  const CUT=[['full',Infinity],['mid',130],['low',41],['tiny',34],['speck',13],['dust',6]],sets=[];
  const frustum=new T.Frustum(),clip=new T.Matrix4(),ball=new T.Sphere(),plain=m=>m.elements.every((v,i)=>v===(i%5?0:1));
  // Just before the picture is drawn. Flowers which neither the eye nor the
  // water can see are left out. Those far away join a lighter cut.
  function settle(){
    let ready=false,pixels=0;
    for(const set of sets){
      const {p,tiers,kept,tier,n}=set;
      for(let k=1;k<tiers.length;k++)if(tiers[k].p)tiers[k].p.m.visible=false;
      if(!n||!p.m.visible||settle.off)continue;
      if(!ready){
        ready=true;camera.updateMatrixWorld();
        frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
        pixels=(renderer.domElement.height||innerHeight*pixelRatio)*.5*Math.abs(camera.projectionMatrix.elements[5]);
      }
      p.m.updateMatrixWorld();
      if(!plain(p.m.matrixWorld))continue;
      const A=kept.at441,eye=camera.position,tally=new Uint32Array(tiers.length);
      for(let i=0;i<n;i++){
        const x=A[i*4],y=A[i*4+1],z=A[i*4+2],s=A[i*4+3];ball.radius=s*1.75;
        ball.center.set(x,y+s*.3,z);let seen=frustum.intersectsSphere(ball);
        if(!seen){ball.center.y=2*WATER_Y-ball.center.y;seen=frustum.intersectsSphere(ball);}
        if(!seen){tier[i]=255;continue;}
        const px=s*.78*pixels/Math.max(.05,Math.hypot(x-eye.x,y-eye.y,z-eye.z)-s*1.75);
        let k=0;while(k+1<tiers.length&&px<CUT[tiers[k+1].level][1])k++;
        tier[i]=k;tally[k]++;
      }
      // A lighter cut has to save more than its extra draw costs.
      for(let k=tiers.length-1;k>0;k--)if(tally[k]){
        const weight=tiers[k].weight??=poollotus468.weight(CUT[tiers[k].level][0]),above=tiers[k-1].weight??=poollotus468.weight(CUT[tiers[k-1].level][0]);
        if(tally[k]*(above-weight)<2600){for(let i=0;i<n;i++)if(tier[i]===k)tier[i]=k-1;tally[k-1]+=tally[k];tally[k]=0;}
      }
      for(let k=0;k<tiers.length;k++){
        const own=k?tally[k]?tiers[k].p??=tiers[k].make():null:p;if(!own)continue;
        let m=0;
        for(let i=0;i<n;i++)if(tier[i]===k){
          for(const f in kept){const a=own.data[f],w=a.itemSize,src=kept[f];for(let j=0;j<w;j++)a.array[m*w+j]=src[i*w+j];}
          m++;
        }
        own.g.instanceCount=m;if(k)own.m.visible=m>0;own.m.renderOrder=p.m.renderOrder;
        if(m)for(const f in kept){const a=own.data[f];a.clearUpdateRanges?.();a.addUpdateRange?.(0,m*a.itemSize);a.needsUpdate=true;}
      }
    }
  }
  /* light lying on the ground: eight petals and a travelling ring */
  const disc=new T.PlaneGeometry(2,2);disc.rotateX(-Math.PI/2);
  function glows(count,order=5.6){
    const p=pool(count,disc,new T.ShaderMaterial({uniforms:{...shared},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
      vertexShader:`attribute vec4 at441,life441;attribute vec3 tint441;varying vec2 q;varying vec4 life;varying vec3 tint;
        void main(){q=position.xz;life=life441;tint=tint441;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position*at441.w+at441.xyz,1.);}`,
      fragmentShader:`varying vec2 q;varying vec4 life;varying vec3 tint;
        void main(){
          float r=length(q);if(r>1.||life.y<.004)discard;
          float a=atan(q.x,q.y)+life.z*.16,w=max(fwidth(r),.004);
          float edge=.52+.16*abs(cos(a*4.)),body=exp(-r*r*5.2);
          float line=exp(-pow((r-edge)/(.02+w),2.));
          float wave=exp(-pow((r-life.x)/.055,2.))*(1.-life.x);
          float k=(1.-smoothstep(.62,1.,r))*life.y;
          vec3 c=tint*(.42*body+.3*line)+mix(tint,vec3(1.,.93,.76),.5)*(.5*wave+.22*exp(-r*r*46.));
          gl_FragColor=vec4(c*k,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}),[['at441',4],['life441',4],['tint441',3]],order,'寶華映地');
    const {at441:at,life441:life,tint441:tint}=p.data;let n=0;
    return {mesh:p.m,begin(){n=0;},
      put(x,y,z,s,wave,show,spin,tone){
        if(n>=count||show<=.004)return;
        const c=tone.isColor?tone:tones[tone%tones.length];
        at.setXYZW(n,x,y,z,s);life.setXYZW(n,wave,show,spin,0);tint.setXYZ(n,c.r,c.g,c.b);n++;},
      end(){p.m.visible=n>0;p.g.instanceCount=n;if(n)for(const a of [at,life,tint]){a.clearUpdateRanges?.();a.addUpdateRange?.(0,n*a.itemSize);a.needsUpdate=true;}}};
  }
  /* motes: born once on the CPU, carried by the vertex shader for their whole life */
  const motes=(()=>{
    const N=LOW?900:2200,g=new T.BufferGeometry(),a={};
    for(const [k,s] of [['position',3],['run441',4],['from441',4],['hue441',3]]){a[k]=new T.BufferAttribute(new Float32Array(N*s),s);a[k].setUsage(T.DynamicDrawUsage);g.setAttribute(k,a[k]);}
    for(let i=0;i<N;i++)a.from441.setXYZW(i,0,-1e3,0,1);
    const m=new T.Points(g,new T.ShaderMaterial({uniforms:{...shared,uPx441:{value:innerHeight*.5}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`uniform float uTime,uPx441;attribute vec4 run441,from441;attribute vec3 hue441;varying vec3 c;varying float f;
        void main(){
          float age=(uTime-from441.y)/from441.w;
          if(age<0.||age>1.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;c=vec3(0.);f=0.;return;}
          float t=age*from441.w,b=run441.w;
          // positive weight drifts out and up; negative gathers in toward its place
          vec3 p=position+(b<0.?run441.xyz*(1.-age)*(1.-age):run441.xyz*t*(1.-.36*age));
          float w=from441.x+t*.9;p.xz+=vec2(sin(w),cos(w*1.13))*.16*from441.z*8.*(b<0.?1.-age:age);
          vec4 mv=viewMatrix*vec4(p,1.);
          f=smoothstep(0.,.16,age)*(1.-smoothstep(.55,1.,age))*(.7+.3*sin(w*5.));c=hue441;
          gl_PointSize=clamp(from441.z*uPx441*projectionMatrix[1][1]/max(.3,-mv.z),1.,90.);gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader:`varying vec3 c;varying float f;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
        float k=pow(1.-r,2.4),core=1.-smoothstep(.0,.3,r);gl_FragColor=vec4((c*k*1.15+vec3(1.,.95,.82)*core*.75)*f,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));
    m.name='應念寶光';m.frustumCulled=false;m.renderOrder=11;m.visible=false;scene.add(m);
    let head=0,until=-1,dirty=false;
    function one(t,x,y,z,vx,vy,vz,size,life,tone,gather=false){
      const i=head;head=(head+1)%N;const c=tone.isColor?tone:tones[tone%tones.length];
      a.position.setXYZ(i,x,y,z);a.run441.setXYZW(i,vx,vy,vz,gather?-1:1);
      a.from441.setXYZW(i,Math.random()*6.28,t,size,life);a.hue441.setXYZ(i,c.r,c.g,c.b);
      until=Math.max(until,t+life);dirty=true;
    }
    return {mesh:m,one,
      burst(t,x,y,z,count,radius,rise,size,life,tone){
        if(LOW)count=Math.ceil(count*.45);
        for(let i=0;i<count;i++){const b=Math.random()*6.283,r=radius*Math.sqrt(Math.random()),v=.35+.65*Math.random();
          one(t+Math.random()*.4,x+r*Math.sin(b),y+Math.random()*.1,z+r*Math.cos(b),.18*radius*Math.sin(b),rise*v,.18*radius*Math.cos(b),size*(.6+.8*Math.random()),life*(.6+.4*Math.random()),tone);}
      },
      gather(t,x,y,z,count,radius,size,life,tone){
        if(LOW)count=Math.ceil(count*.45);
        for(let i=0;i<count;i++){const b=Math.random()*6.283,h=Math.random()*2-1,q=Math.sqrt(1-h*h),r=radius*(.5+.5*Math.random());
          one(t+Math.random()*.5,x,y,z,r*q*Math.sin(b),r*h,r*q*Math.cos(b),size*(.6+.8*Math.random()),life*(.7+.3*Math.random()),tone,true);}
      },
      update(t){m.visible=t<until;if(dirty){for(const k in a)a[k].needsUpdate=true;dirty=false;}
        if(m.visible)m.material.uniforms.uPx441.value=(renderer.domElement.height||innerHeight)*.5;},
      clear(){until=-1;}};
  })();
  // A bell from the scale the harps already use. Quiet, and silent when sound is off.
  const scale=[62,64,66,69,71,74,76,78,81,83];
  function chime(step,gain=.5,x=player.x,z=player.z,delay=0){
    const ac=audio.ctx;if(!ac||!audio.on||!audio.bus||ac.state!=='running'||document.hidden)return;
    const t=ac.currentTime+.01+delay,f=440*2**((scale[((step%10)+10)%10]+12-69)/12),out=ac.createGain();
    out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(.05*gain,t+.014);out.gain.exponentialRampToValueAtTime(.0001,t+3.1);
    for(const [m,k] of [[1,1],[2.01,.32],[2.76,.2],[5.4,.06]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*m;g.gain.value=k;o.connect(g).connect(out);o.start(t);o.stop(t+3.2);}
    out.connect(audio.pan404?audio.pan404(x,z):audio.bus);
  }
  const smooth=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
  // Open lapis: no water, no floor of a hall, and never the gold roads.
  const lapis=(x,z,m=.35)=>ground404.yieldGlass.glassAt(x,z)&&!onRoad(x,z,m);
  // Flat-faced geometry, and tiered towers with upturned eaves built from square rings.
  function flat(p,attrs,ix){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    for(const [k,v] of attrs)g.setAttribute(k,new T.Float32BufferAttribute(v,3));g.setIndex(ix);
    const n=g.toNonIndexed();n.computeVertexNormals();return n;
  }
  function pagodas(ground,m=16){
    const p=[],c=[],ix=[],crimson=[.9,.09,.12],gold=[1.05,.56,.1];
    function put(rows,x,z,tint){ // rows of half width, height and corner lift
      const base=p.length/3;
      rows.forEach(([w,y,up=0])=>{for(let j=0;j<=m;j++){const a=j/m*2*Math.PI+Math.PI/4,k=1/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),q=Math.pow((k-1)/.4142,2);
        p.push(x+Math.sin(a)*k*w,y+up*q,z+Math.cos(a)*k*w);c.push(...tint);}});
      for(let i=0;i<rows.length-1;i++)for(let j=0;j<m;j++){const a=base+i*(m+1)+j,b=a+m+1;ix.push(a,a+1,b,a+1,b+1,b);}
    }
    function tower(x,z,s,n,roof,wall=crimson,foot=.4){
      let y=ground,w=s;put([[w*1.32,y-s*foot],[w*1.32,y],[w*1.2,y+s*.1],[0,y+s*.1]],x,z,gold);y+=s*.1;
      for(let i=0;i<n;i++){const h=s*.82*Math.pow(.93,i);
        put([[w*.8,y],[w*.8,y+h*.62]],x,z,wall);put([[w*.86,y+h*.5],[w*.86,y+h*.6]],x,z,gold);
        put([[w*1.3,y+h*.58,h*.2],[w*1.27,y+h*.66,h*.2],[w*.98,y+h*.8,h*.05],[w*.62,y+h*1.02]],x,z,roof);
        put([[w*1.33,y+h*.56,h*.2],[w*1.33,y+h*.61,h*.2]],x,z,gold);y+=h;w*=.83;}
      put([[w*.5,y],[w*.16,y+s*.2],[w*.24,y+s*.34],[w*.02,y+s*1.05]],x,z,gold);
    }
    return {put,tower,done:name=>flat(p,[[name,c]],ix)};
  }
  const list=[];
  return {T,tones,GLSL,PETAL,LIULI,pool,flowers,glows,motes,chime,smooth,lapis,up,list,flat,pagodas,settle,
    add(x){list.push(x);return x;},
    update(t,dt){for(const x of list)x.update(t,dt);motes.update(t);},
    clear(t){for(const x of list)x.clear?.(t);motes.clear();}};
})();
