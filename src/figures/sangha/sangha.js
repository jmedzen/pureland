// R417 · 諸上善人. The guests who sit and listen, the teachers before them and
// the disciples in meditation. One vertex buffer holds each figure at two
// levels, so the distant circle costs a few thousand triangles.
const sangha417=await(async payload=>{
  const T=THREE,{hypot,max,min}=Math,pose=new T.Object3D(),models={};
  if(payload){
    // Flying offerers and the figures in the sky use the seated listeners, too.
    const raw=bytes406(payload);
    const data=typeof DecompressionStream==='undefined'?unpack494.inflate(raw):
      new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
    const size=new DataView(data.buffer).getUint32(0,true);
    let at=4+size;
    const plane=(n,s)=>{
      const o=new Uint8Array(n*s);
      for(let k=0;k<s;k++)for(let i=0,p=0;i<n;i++){p=p+data[at++]&255;o[i*s+k]=p;}
      return o;
    };
    const list=n=>{
      const o=new Uint16Array(plane(n,2).buffer);
      for(let i=3;i<n;i++)o[i]+=o[i-3];
      return new T.BufferAttribute(o,1);
    };
    for(const m of JSON.parse(new TextDecoder().decode(data.subarray(4,at)))){
      const q=new Uint16Array(plane(m.count,8).buffer),p=new Float32Array(m.count*3);
      for(let i=0;i<m.count;i++)for(let j=0;j<3;j++)p[i*3+j]=m.lo[j]+(m.hi[j]-m.lo[j])*q[i*4+j]/65535;
      const shared={position:new T.BufferAttribute(p,3),
        facing:new T.BufferAttribute(plane(m.count,4),4,true),dye:new T.BufferAttribute(plane(m.count,4),4,true)};
      models[m.name]=[m.near,m.far].map(n=>{
        const g=new T.BufferGeometry();
        for(const [k,a] of Object.entries(shared))g.setAttribute(k,a);
        g.setIndex(list(n));
        g.boundingBox=new T.Box3(new T.Vector3(...m.lo),new T.Vector3(...m.hi));
        g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere());
        return g;
      });
    }
  }
  // Silk over porcelain. Folds keep their own colour in the shade, skin and
  // cloth let a little of the light through, a thin sheen follows the outline.
  const material=new T.ShaderMaterial({
    defines:LOW?{COMPACT403:1}:{},
    uniforms:{...daylight403.uniforms},
    vertexShader:`
      attribute vec4 facing,dye;
      attribute vec3 robe;
      varying vec3 pGuest,nGuest,cGuest,rGuest,oGuest,nObject;
      varying vec2 kGuest;
      void main(){
        mat4 world=modelMatrix*instanceMatrix;
        vec4 w=world*vec4(position,1.);
        vec2 e=facing.xy*2.-1.;
        vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);
        float t=max(-n.y,0.);
        n.x+=n.x>=0.?-t:t;n.z+=n.z>=0.?-t:t;
        pGuest=w.xyz;nGuest=mat3(world)*n;nObject=n;oGuest=position;
        cGuest=dye.rgb;rGuest=robe;kGuest=facing.zw;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:sunlight404+aurum411+`
      varying vec3 pGuest,nGuest,cGuest,rGuest,oGuest,nObject;
      varying vec2 kGuest;
      void main(){
        vec3 N=normalize(nGuest),V=normalize(cameraPosition-pGuest);
        if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);
        float ao=kGuest.x,cloth=smoothstep(.25,.7,kGuest.y);
        vec3 raw=pow(cGuest,vec3(2.2));
        float y=dot(raw,vec3(.25,.65,.1)),hi=max(raw.r,max(raw.g,raw.b)),lo=min(raw.r,min(raw.g,raw.b));
        // Ornaments of the sculpture are gold; hair is deep lapis, never black.
        float gold=(1.-cloth)*smoothstep(.5,.62,1.-min(cGuest.r,min(cGuest.g,cGuest.b))/max(.01,max(cGuest.r,cGuest.g)))*step(cGuest.b,cGuest.r);
        #ifdef DISCIPLE417
          gold=0.;
        #endif
        float hair=(1.-cloth)*(1.-gold)*smoothstep(.0,.04,raw.b-raw.r);
        float fold=smoothstep(.2,.86,ao);
        vec3 silk=rGuest*mix(.8,1.08,smoothstep(.2,.8,y));
        vec3 dyeing=mix(raw,silk,cloth);
        dyeing=mix(dyeing,mix(vec3(.014,.06,.3),vec3(.085,.33,.8),sqrt(y)*1.35),hair*.86);
        // Woven flowers in gold thread for the guests.
        // They fade before they can shimmer.
        float px=length(fwidth(oGuest)),near=cloth*(1.-smoothstep(.0016,.0052,px)),thread=0.;
        if(near>.02){
          vec3 on=abs(nObject);
          vec2 q=on.z>max(on.x,on.y)?oGuest.xy:on.x>on.y?oGuest.zy:oGuest.xz;
          #ifndef DISCIPLE417
            vec2 flower=cloison411(q*11.5,.035+px*13.);
            thread=flower.x*near*.75;
            dyeing*=mix(1.,.86+.3*flower.y,near);
          #endif
        }
        vec3 pure=pow(max(dyeing,vec3(.004)),vec3(1.45));
        float skin=(1.-cloth)*(1.-gold)*(1.-hair);
        #ifdef DISCIPLE417
          dyeing=mix(dyeing,vec3(1.,.66,.47)*(.35+.95*y),skin*.72);
        #else
          dyeing=mix(dyeing,dyeing*vec3(1.1,.93,.82),skin*.8);
        #endif
        vec3 L=normalize(vec3(-.532,.62,-.58));
        float shade=shade403(pGuest,N),d=dot(N,L),nv=max(0.,dot(N,V)),rim=pow(1.-nv,3.);
        float key=smoothstep(-.42,1.,d);
        vec3 light=vec3(1.24,1.1,.93)*key*(1.-.5*shade);
        light+=mix(vec3(.42,.33,.24),vec3(.5,.66,.86),.5+.5*N.y)*mix(.42,1.,ao);
        vec3 c=dyeing*light*mix(.5,1.06,fold);
        // Light bounced between folds is redder silk, not grey shadow.
        c+=pure*(1.-fold)*.5*(1.-hair);
        c+=skin*vec3(.3,.085,.035)*(1.-abs(d+.1))*.32*(1.-.4*shade);
        c+=skin*vec3(.34,.11,.045)*smoothstep(-.45,.35,d)*(1.-smoothstep(.15,.85,d))*.28*(1.-.35*shade);
        c+=pure*(.1+.34*max(0.,-d))*(cloth+.7*skin);
        vec3 R=reflect(-V,N),H=normalize(L+V);
        float nh=max(0.,dot(N,H)),coat=studio411(R,.34);
        float sheen=pow(1.-nv,2.2)*(.35+.65*smoothstep(-.2,.8,d));
        c+=(cloth*.02+skin*.04+hair*.09)*coat*vec3(.92,1.02,1.16)*mix(.4,1.,ao)*(.5+2.3*rim);
        c+=vec3(1.,.93,.82)*(pow(nh,38.)*(.035*cloth)+pow(nh,18.)*(.16*skin)+(pow(nh,22.)*.26+pow(nh,72.)*.24)*hair)*(1.-.6*shade)*ao;
        c+=mix(silk,vec3(1.,.92,.78),.38)*cloth*sheen*.34*mix(.45,1.,ao);
        c+=mix(silk,vec3(1.,.9,.72),.45)*rim*(.34*cloth+.28*skin+.25*hair)*mix(.35,1.,ao);
        gold=max(gold,thread);
        if(gold>.02)c=mix(c,gold411(N,V,pGuest,vec3(1.62,.9,.36),.24,ao,1.-shade,length(fwidth(pGuest))),gold);
        // The seat of the lotus petals cradles the crossed knees with warm bounce.
        float cupAO=mix(.66,1.,smoothstep(.03,.22,oGuest.y));
        float cupGlow=(1.-smoothstep(.04,.34,oGuest.y))*clamp(.65-.45*N.y,0.,1.);
        c*=cupAO;
        c+=mix(vec3(.36,.16,.14),vec3(.42,.28,.12),cloth)*cupGlow*(.45+.55*ao);
        c+=poolLight404(pGuest,N,dyeing)*.8;
        gl_FragColor=vec4(max(c,vec3(.001)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  // A disciple wears no ornament, and a plain robe.
  const {uniforms,vertexShader,fragmentShader}=material;
  const plain=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,defines:{...material.defines,DISCIPLE417:1}});
  const lin=h=>{const c=new T.Color(h);return [c.r,c.g,c.b];};
  const robes=['#ff9fbd','#7fe0d6','#ffd27a','#b9a4ff','#fff1e2','#8cc4ff','#9be8a8','#ffb48c'].map(lin);
  const kasaya=['#ffa632','#ff8a3c','#f7c14a','#e8705a'].map(lin),sage=['#fff3e4','#ffe0ea','#dff3ff'].map(lin);
  const sets=[];
  // Moves a guest between the two levels as the visitor comes and goes.
  function group(kind,at,colours,finish=kind==='disciple'?plain:material){
    if(!models[kind]||!at.length)return null;
    const levels=models[kind].map(shape=>{
      // Only the vertex-coloured figures need a separate robe per sitter.
      const g=colours?new T.BufferGeometry():shape;
      if(colours){
        for(const k of ['position','facing','dye'])g.setAttribute(k,shape.attributes[k]);
        g.setIndex(shape.index);g.boundingBox=shape.boundingBox;g.boundingSphere=shape.boundingSphere;
        g.setAttribute('robe',new T.InstancedBufferAttribute(new Float32Array(at.length*3),3));
      }
      const m=new T.InstancedMesh(g,finish,at.length);
      m.name=`聞法眾 · ${kind}`;m.count=0;m.frustumCulled=false;scene.add(m);
      return m;
    });
    const set={kind,levels,colours,at,key:''};
    sets.push(set);return set;
  }
  function seat(set,eye){
    const reach=(LOW?13:26)*(set.at[0].kind==='teach'?1.5:1);
    const near=set.at.map(s=>hypot(eye.x-s.x,eye.z-s.z,max(0,eye.y-s.y-s.H))<reach),key=near.join();
    if(key===set.key)return;
    set.key=key;
    for(const m of set.levels)m.count=0;
    set.at.forEach((s,i)=>{
      const m=set.levels[near[i]?0:1],k=m.count++;
      pose.position.set(s.x,s.y,s.z);pose.rotation.set(0,s.yaw,0);pose.scale.setScalar(s.H);pose.updateMatrix();
      m.setMatrixAt(k,pose.matrix);
      if(set.colours){
        const col=set.colours[i%set.colours.length];
        const v=.94+.12*(((Math.sin(i*12.9898+4.1414)*43758.5453)%1+1)%1);
        m.geometry.attributes.robe.setXYZ(k,col[0]*v,col[1]*v,col[2]*v);
      }
    });
    for(const m of set.levels){
      m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;
      if(set.colours)m.geometry.attributes.robe.needsUpdate=true;
    }
  }
  // One transform for each seat, whichever level is shown. The survey of the
  // assembly measures the figures from here.
  const meshOf=assembly404.meshes.meshOf={};
  function register(kind,set){
    if(!set)return;
    const array=new Float32Array(set.at.length*16);
    set.at.forEach((s,i)=>{
      pose.position.set(s.x,s.y,s.z);pose.rotation.set(0,s.yaw,0);pose.scale.setScalar(s.H);pose.updateMatrix();pose.matrix.toArray(array,i*16);
    });
    meshOf[kind]={geometry:set.levels[0].geometry,levels:set.levels,instanceMatrix:{array},count:set.at.length};
  }
  const from=kind=>assembly404.slots.filter(s=>s.kind===kind).map(s=>({...s,y:(s.seatY||0)+.02+s.H*.066}));
  register('bodhi',group('listener',from('bodhi'),robes,dharmaMotion.guest(material)));
  register('monk',group('disciple',from('monk'),kasaya,dharmaMotion.guest(plain)));
  const teachers=from('teach').map((s,i)=>({...s,robe:sage[i%sage.length]}));
  const atPulpit=key=>teachers.filter(s=>s.speaker===key);
  const guanyin=atPulpit('guanyin');
  register('guanyin',group('teacher',guanyin,guanyin.map(s=>s.robe)));
  // The lion and elephant include their cloud bases. The complete figures
  // run from y=0 to y=1 and face +Z, just like the original seated teacher.
  async function mountTeacher(key,name,payload){
    const {g,lods,map,blob}=await packed408.mesh(T,payload);
    g.computeBoundingBox();g.computeBoundingSphere();
    const far=new T.BufferGeometry();
    for(const [k,a] of Object.entries(g.attributes))far.setAttribute(k,a);
    far.setIndex(new T.BufferAttribute(lods[0].index,1));
    far.boundingBox=g.boundingBox;far.boundingSphere=g.boundingSphere;
    models[key]=[g,far];
    const paint=songMaterial408(T,daylight403,map);
    dharmaMotion.teacher(key,paint,g,far);
    paint.name=name+' · 柔光彩繪';
    const set=group(key,atPulpit(key),null,paint);
    for(const m of set.levels)m.name='說法 · '+name;
    seat(set,camera.position);register(key,set);
    texels490.watch(map,blob,g,set.levels);
  }
  // Those who carry flowers to the Buddhas of the ten directions.
  if(models.listener&&OFFER.figs){
    const m=OFFER.figs,n=m.instanceMatrix.count,g=models.listener[LOW?1:0].clone();
    const a=new T.InstancedBufferAttribute(new Float32Array(n*3),3);
    for(let i=0;i<n;i++)a.setXYZ(i,...robes[i*3%robes.length]);
    g.setAttribute('robe',a);m.geometry=g;m.material=material;
  }
  // R423. The bodhisattvas who cross the sky on their lotuses are the same
  // people. Seat, offering, streaming scarves and aureole stay as they were;
  // the body between them is the sculpted figure, for a tenth of the triangles.
  const sky=[];
  if(models.listener&&typeof flight404!=='undefined'){
    const keep=new Set([11,13,15,16]);
    function bare(b){
      const full=b.m.geometry,part=full.attributes.organ404.array,id=full.index.array,list=[];
      // The scarves used to lie over broader shoulders: they now leave from behind.
      const xyz=full.attributes.position.array,over=i=>xyz[3*i+2]>-.115&&xyz[3*i+1]>.43;
      for(let i=0;i<id.length;i+=3){
        const k=Math.round(part[id[i]]);
        if(keep.has(k)&&!(k===11&&(over(id[i])||over(id[i+1])||over(id[i+2]))))list.push(id[i],id[i+1],id[i+2]);
      }
      const g=new T.BufferGeometry();
      for(const [k,a] of Object.entries(full.attributes))g.setAttribute(k,a);
      // The hem of the old skirt left its shade in the baked light of the petals.
      if(full.attributes.courtLight){
        const a=full.attributes.courtLight,o=a.array.slice(),mean=[0,0,0,0];let n=0;
        for(let i=0;i<part.length;i++)if(Math.round(part[i])===15){n++;for(let j=0;j<4;j++)mean[j]+=o[4*i+j];}
        for(let i=0;i<part.length;i++)if(Math.round(part[i])===15)for(let j=0;j<4;j++)o[4*i+j]=min(255,max(o[4*i+j],1.12*mean[j]/n));
        g.setAttribute('courtLight',new T.BufferAttribute(o,4,true));
      }
      g.setIndex(list);g.boundingBox=full.boundingBox;g.boundingSphere=full.boundingSphere;
      g.userData={...full.userData,full};b.m.geometry=g;
    }
    flight404.dress=bare;
    for(const b of flight404.batches)bare(b);
    const drawSeat=flight404.draw;
    flight404.draw=eye=>{drawSeat(eye);fly(eye);};
    const n=flight404.travellers.length;
    for(const shape of models.listener){
      const g=new T.BufferGeometry();
      for(const k of ['position','facing','dye'])g.setAttribute(k,shape.attributes[k]);
      g.setIndex(shape.index);g.boundingBox=shape.boundingBox;g.boundingSphere=shape.boundingSphere;
      g.setAttribute('robe',new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));
      const m=new T.InstancedMesh(g,material,n);
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.name='十方菩薩 · 身相';m.count=0;m.frustumCulled=false;scene.add(m);sky.push(m);
    }
  }
  const seated=new T.Matrix4().compose(new T.Vector3(0,.052,-.012),new T.Quaternion(),new T.Vector3(.9,.9,.9));
  const silks=['#ff9fbd','#8fd2ff','#ffd27a','#c6a8ff'].map(lin);
  function fly(eye){
    if(!sky.length)return;
    for(const m of sky)m.count=0;
    const zoom=max(1,min(6,.625/Math.tan(camera.fov*Math.PI/360)))*budget404.distance;
    for(const tr of flight404.travellers){
      const d=hypot(eye.x-tr.p.x,eye.y-tr.p.y-.5*tr.s,eye.z-tr.p.z)/tr.s/zoom;
      const m=sky[d<13&&!budget404.quick?0:1],k=m.count++;
      pose.position.copy(tr.p);pose.position.y+=.012*tr.s;
      pose.rotation.set(max(-.1,min(.16,tr.incline*.12))+.07*(tr.bow||0),tr.a,0,'YXZ');
      pose.scale.setScalar(tr.s*.98);pose.updateMatrix();
      m.setMatrixAt(k,pose.matrix);m.geometry.attributes.robe.setXYZ(k,...silks[tr.tone]);
    }
    pose.rotation.set(0,0,0,'XYZ');
    for(const m of sky)if(m.visible=m.count>0){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.robe.needsUpdate=true;}
  }
  // R431. The children who keep a jewel before each palace.
  const small=[];
  if(models.child&&typeof TONGZI!=='undefined'){
    const n=TONGZI.kids.length;
    for(const [l,shape] of models.child.entries())small.push(body(shape,n,'諸天童子 · 身相 · '+l));
    const bins=TONGZI.batches.filter(b=>b.palace===false);
    small.place=()=>{
      let key='';for(const b of bins)key+=b.ids.slice(0,b.n)+'|';
      if(key===small.key)return;small.key=key;
      for(const m of small)m.count=0;
      for(const b of bins)for(let j=0;j<b.n;j++){
        const i=b.ids[j],m=small[b.lod<2?0:1],k=m.count++;
        pose.matrix.copy(b.sites[i].matrix).multiply(seated);m.setMatrixAt(k,pose.matrix);
        m.geometry.attributes.robe.setXYZ(k,...robes[(i*5+2)%robes.length]);
      }
      for(const m of small){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;m.geometry.attributes.robe.needsUpdate=true;}
    };
  }
  function body(shape,n,name){
    const g=new T.BufferGeometry();
    for(const k of ['position','facing','dye'])g.setAttribute(k,shape.attributes[k]);
    g.setIndex(shape.index);g.boundingBox=shape.boundingBox;g.boundingSphere=shape.boundingSphere;
    g.setAttribute('robe',new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));
    const m=new T.InstancedMesh(g,material,n);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.name=name;m.count=0;m.visible=false;m.frustumCulled=false;scene.add(m);return m;
  }
  function update(eye){for(const s of sets)seat(s,eye);fly(eye);small.place?.();}
  update(camera.position);
  return {models,material,group,sets,update,robes,body,mountTeacher};
})(sanghaBlob417);
