// T0310, fascicle 18: the scattered flowers become a canopy in the sky.
// T0360, lower fascicle: incandescent colour. T0365, seventh contemplation:
// the jewelled garlands. The canopy is suspended without upright supports.
// Its terraces fit the existing net, bells and suspended lights.
TEXT.floralCanopy404={t:'其所散花，即於空中變成花蓋。',s:'《大寶積經》卷十八・無量壽如來會',place:'天華寶蓋'};
// Pigments shared with the ephemeral canopies of the jewel fruits.
// In sRGB, in pairs from the shade of a petal to its translucent edge.
const canopyPalette404={
  rose:['f497aa','ffb6ae'],sky:['77bde3','aeddf4'],jade:['79d7c2','b1e8cf'],
  pearl:['fff2d8','ffe0d6'],honey:['ffbc79','ffdb9f'],violet:['b9a7e2','e2c3ed']
};
function canopyRadiance404(T,day){
  const {uAtlas403,uSun403,uDepth403,uPixel403}=day.uniforms;
  const uniforms={uAtlas403,uSun403,uDepth403,uPixel403,uFogNear:shared.uFogNear,
    uFogFar:shared.uFogFar,uFogColor:shared.uFogColor,pulseAge:{value:-1},
    quiet:{value:reduceMotion?1:0},lightBudget:{value:1}};
  const material=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,transparent:true,depthWrite:true,
    vertexShader:`
      attribute vec3 jewel;
      attribute float finish,flex;
      varying vec3 local,wp,wn,ink,form;
      varying vec4 coat;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        local=p.xyz;
        wp=(modelMatrix*p).xyz;
        wn=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
        form=vec3(uv,flex);
        ink=instanceColor;
        coat=vec4(jewel,finish);
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:atmosphere404+`
      uniform float pulseAge,quiet,lightBudget,uFogNear,uFogFar,uPixel403;
      uniform vec3 uFogColor;
      uniform mat4 uAtlas403;
      uniform highp sampler2DShadow uDepth403;
      varying vec3 local,wp,wn,ink,form;
      varying vec4 coat;
      float sat(float f){return clamp(f,0.,1.);}
      float lightAt(vec3 p){
        vec3 q=(uAtlas403*vec4(p,1.)).xyz*.5+.5;
        float r=max(abs(q.x-.5),abs(q.y-.5));
        if(r>.499||q.z<0.||q.z>1.)return 1.;
        q.z-=.000058;
        float mask=texture(uDepth403,q);
        if(lightBudget>.41){
          vec3 d=vec3(uPixel403*1.67,uPixel403*.946,0.);
          mask=.5*mask+.25*(texture(uDepth403,q+d)+texture(uDepth403,q-d));
        }
        return mix(mask,1.,smoothstep(.333,.492,r));
      }
      float highlight(vec3 n,vec3 v,vec3 l,float power){
        return pow(sat(dot(n,normalize(v+l))),power);
      }
      vec3 heaven(vec3 d){
        vec3 ground=mix(vec3(.113,.154,.327),vec3(1.16,.615,.195),pow(max(.0,-d.y),4.));
        return mix(ground,vault404(d),smoothstep(-.489,.126,d.y));
      }
      // Trace the entry, internal chord and exit of the spherical crown jewel.
      vec3 transmitted(vec3 N,vec3 V,float index){
        vec3 r=refract(-V,N,1./index);
        vec3 n=normalize(N-r*(2.*dot(r,N)));
        return heaven(refract(r,-n,index));
      }
      void main(){
        float k=coat.w;
        if(form.z<0.&&!gl_FrontFacing)discard;
        vec3 v=cameraPosition-wp,V=normalize(v),N=normalize(wn);
        if(dot(V,N)<0.)N=-N;
        vec3 K=normalize(vec3(.528,.581,.864));
        vec3 B=normalize(vec3(-.637,-.626,.22));
        vec3 gold=vec3(1.32,.651,.156),cream=vec3(1.,.899,.705);
        float n=sat(dot(V,N)),rim=pow(1.-n,3.),sun=lightAt(wp),nl=dot(N,uSun403);
        vec3 env=heaven(reflect(-V,N));
        float sa=highlight(N,V,uSun403,144.)*sun;
        float sb=highlight(N,V,K,76.);
        float sc=highlight(N,V,B,81.);
        float fill=max(.0,dot(N,K))+.72*max(.0,dot(N,B));
        float glint=sa*2.66+.921*sb+.736*sc;
        float rho=length(local.xz);
        vec3 c;
        float alpha=1.;
        if(k<2.5){
          float x=abs(form.x),t=form.y,ring=abs(form.z);
          float b=sin(3.14159*sat(t)),w=fwidth(x);
          float depth=1.-smoothstep(.081,.641,t);
          float edge=smoothstep(.869,.998,x);
          float line=1.-smoothstep(.0,.016+min(w,.083),x);
          // The engraving follows the azimuthal coordinate of each real
          // petal. Its contrast falls off before it becomes subpixel.
          float wave=(25.-5.*t)*x+2.19*t+.57*sin(x*5.);
          float mark=pow(.5+.5*cos(wave),6.)*(1.-smoothstep(.29,2.64,fwidth(wave)));
          vec3 dye=mix(ink,coat.rgb,(k<1.5?.087:.185)+.162*depth+.149*ring*ring);
          float tip=smoothstep(.67,1.,t);
          dye=mix(dye,cream,.22*tip+.121*mark+.114*edge);
          float gap=1.-smoothstep(.295,.89,t);
          float contact=1.-.358*gap-.183*gap*ring-.175*(1.-t)*cos(x*1.24);
          float open=(.752+.204*t+.091*ring)*(k<1.5?max(.23,contact):.817);
          dye=mix(dye,dye*dye,.33*gap);
          float diffuse=.375+.62*fill+.819*max(nl,0.)*sun;
          float through=.257*max(-nl,0.)*sun+.409*sun*pow(max(dot(-V,uSun403),.0),4.);
          c=dye*(open*diffuse+through+.179*rim);
          c+=sqrt(dye)*(.055+.182*mark+.321*rim+.189*depth*line);
          c+=env*(.024+.221*rim)+cream*glint*.998;
          float foil=edge*.625+line*(.214+.251*depth);
          c+=gold*foil*(.516+.381*fill+glint);
          alpha=(k<1.5?.943:.791)-.091*b+.12*rim+.048*edge;
        }else if(k<3.5){
          vec3 d=coat.rgb;
          c=d*(.259+.513*fill+.815*sun*max(nl,0.));
          c+=d*env*(.469+.442*rim)+gold*glint*1.48+cream*.148*rim;
        }else if(k<4.5){
          float fire=.5+.5*cos(8.*n+N.z);
          c=coat.rgb*(.67+.31*fill+.293*max(.0,nl)*sun)+env*.23;
          c+=mix(vec3(.21,.38,.657),cream,fire)*rim*.61+cream*glint;
        }else if(k<5.5){
          vec3 refracted=transmitted(N,V,1.53);
          if(lightBudget>.63){
            refracted.r=transmitted(N,V,1.501).r;
            refracted.b=transmitted(N,V,1.552).b;
          }
          vec3 flux=mix(vec3(1.33,.51,.041),vec3(1.54,1.132,.288),n*n);
          c=flux*(.284+.395*fill+.561*sun*max(.0,nl))+.58*refracted*flux;
          c+=env*(.213+.393*rim)+cream*glint*1.79;
          c+=gold*(1.21*pow(n,17.)+.421*rim);
          alpha=.959;
        }else{
          vec3 bevel=normalize(cross(dFdx(wp),dFdy(wp)));
          vec3 flash=heaven(reflect(-V,bevel));
          c=coat.rgb*(.335+.67*fill+.57*sun*max(.0,nl));
          float gleam=highlight(bevel,V,K,51.)+.418*highlight(bevel,V,B,46.);
          c+=sqrt(coat.rgb)*flash*(.407+.63*rim)+cream*(glint+gleam*2.41);
          c+=.414*pow(abs(dot(bevel,V)),5.)*mix(coat.rgb,cream,.34);
          alpha=.916;
        }
        if(pulseAge>=0.){
          float travel=rho*.134+max(.0,local.y)*.159;
          float t=pulseAge-mix(travel,.23,quiet);
          float wave=smoothstep(.0,1.22,t)*(1.-smoothstep(1.27,3.82,t));
          c+=(sqrt(max(vec3(0.),c))*.355+gold*.148+rim*cream*.266)*wave*(1.-quiet*.58);
        }
        c=mix(c,uFogColor,.65*smoothstep(uFogNear,uFogFar,length(v)));
        gl_FragColor=vec4(c,min(1.,alpha));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  return material;
}

const floralRoof404=(()=>{
  const T=THREE,{canG,canIn,CT,TX,TZ,ptop,CAN_S}=canopyMount404;
  const {sin,cos,PI}=Math,tau=2*PI;
  const root=new T.Group(),batches=[],clusters=[],petals=[[],[],[]];
  root.name='空中化成華蓋';root.position.set(TX,ptop,TZ);canIn.add(root);
  const light=canopyRadiance404(T,daylight403),deferClose=LOW&&!!document.defaultView;
  const kits=[deferClose?null:floralGoldsmith404(T,0,true),floralGoldsmith404(T,1,true),floralGoldsmith404(T,2,false)];
  const form=new T.Object3D();
  function site(a,r,y,size,tilt,tint){
    form.position.set(sin(a)*r,y,cos(a)*r);form.rotation.set(tilt,a,0,'YXZ');
    form.scale.setScalar(size);form.updateMatrix();
    return {matrix:form.matrix.clone(),tint:new T.Color('#'+tint),size,tier:-1};
  }
  function process(label,model,sites,detail,band=''){
    const midG=model(kits[1]),farG=model(kits[2]);
    const nearG=deferClose?buffers406.lazy(midG,()=>model(kits[0]??(kits[0]=floralGoldsmith404(T,0,true)))):model(kits[0]);
    const geos=[nearG,midG,farG];
    const levels=geos.map((g,lod)=>{
      const mesh=new T.InstancedMesh(g,light,sites.length);
      mesh.name=label+' · '+['近','中','遠'][lod];
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*sites.length),3).setUsage(T.DynamicDrawUsage);
      mesh.frustumCulled=false;mesh.renderOrder=6;
      mesh.visible=false;mesh.count=0;root.add(mesh);return mesh;
    });
    const sphere=levels[0].geometry.boundingSphere.clone();
    for(const m of levels.slice(1))sphere.union(m.geometry.boundingSphere);
    for(const p of sites){
      p.local=sphere.clone().applyMatrix4(p.matrix);
      p.axis=detail===1||band?new T.Vector3(0,1,0).transformDirection(p.matrix):null;
    }
    batches.push({label,levels,sites,detail,band,idleClose:0});
  }

  // Every second station in a garland opens into a pearl flower or
  // twin sprays. Preserve the footprint of the previous, heavier heads.
  const {rose,sky,jade,pearl,honey,violet}=canopyPalette404;
  petals[1].push(site(0,0,-.491,4.837,PI,rose[0]));
  function ring(type,n,r,y,size,tilt,off,colours){
    for(let i=0;i<n;i++){
      const p=site((i+off)*tau/n,r,y,size,tilt,colours[Math.floor(i/2)%colours.length]);
      if(type===0||i%2===0)petals[type].push(p);
      else clusters.push({p,r,upper:tilt<PI/2,shade:(i>>1)&1});
    }
  }
  ring(0,12,6.35,-.055,1.57,PI,0,[pearl[0],honey[1]]);
  ring(1,12,9.747,-.058,2.272,PI-.151,.5,[sky[0],jade[0]]);
  ring(1,24,13.306,-.146,1.735,PI-.209,0,[rose[0],rose[1]]);
  ring(2,24,16.227,-.686,1.947,PI-.211,.5,[pearl[0],honey[1],rose[1]]);
  const upper=[
    [15.377,2.031,1.691,.712,[rose[0],pearl[1],honey[1]]],
    [10.961,6.141,1.782,.683,[jade[0],sky[0]]],
    [6.223,9.435,1.438,.48,[honey[0],rose[1],pearl[0]]]
  ];
  const layers=[[sky[1],jade[1]],[honey[1],rose[1]],[violet[0],sky[0]]];
  for(const [i,tier] of CT.entries()){
    const [r,y,size,tilt,tints]=upper[i];
    ring(i===1?1:2,tier.n,r,y,size,tilt,.5,tints);
    const sites=Array.from({length:tier.n},(_,k)=>site(k*tau/tier.n,0,0,1,0,layers[i][k%2]));
    process('華鬘第'+(i+1)+'重',kit=>kit.bower(tier,i),sites,2.28);
  }
  for(const [i,sites] of petals.entries())
    process(['十二珠華','重瓣寶華','華簷散蕊'][i],kit=>kit.rosette(i),sites,1);
  process('頂上摩尼',kit=>kit.finial(CT[2]),[site(0,0,0,1,0,rose[0])],3.7);

  // An interlaced filling in the spaces between the main rosettes. Each
  // sprig has a seven-petal centre and six graduated stars on two wires.
  // The wires and the star matrices share their three mounting points.
  const middle=[],stars=[];
  function sprig(b,palette,shade){
    middle.push(b);
    for(const side of [-1,1])for(const [j,t] of floretSockets404.entries()){
      const size=[.367,.299,.242][j],point=flowerStem404(side,t);
      const f=site(0,0,0,size,.093*side,palette[j+1][shade]);
      f.matrix.multiply(new T.Matrix4().makeRotationY(side*(.253+j*.923)));
      f.matrix.setPosition(...point).premultiply(b.matrix);
      f.size=size*b.size;
      stars.push(f);
    }
  }
  function wreath(n,r,h,s,tilt,offset,palette,roll=0){
    for(let i=0;i<n;i++){
      const angle=(i+offset)*tau/n,shade=i%2;
      const b=site(angle,r,h,s,tilt,palette[0][shade]);
      if(roll)b.matrix.multiply(new T.Matrix4().makeRotationY(Array.isArray(roll)?roll[shade]:roll));
      sprig(b,palette,shade);
    }
  }
  // Local frames make the sprays arch with the curved rim, even on
  // the upward terraces. Smaller twins frame a passage of sky between.
  for(const {p,r,upper,shade} of clusters){
    const twins=r>=10&&r<16.8;
    for(const side of twins?[-1,1]:[0]){
      const palette=side<0?[violet,honey,pearl,sky]:r>14?
        [sky,pearl,honey,jade]:[rose,pearl,jade,honey];
      const size=twins?.458:.62;
      const b=site(0,0,0,size,.09*side,palette[0][shade]);
      // Turning the inner branch uphill clears the next row of flowers.
      // Set the outer lip closer to the crown so its centre stays readable
      // through the neighbouring pendant of six stars.
      const lift=upper?(side>0?-.21:0):(side<0&&r>15?-.245:side?0:-.105);
      if(upper&&side<0)b.matrix.multiply(new T.Matrix4().makeRotationY(PI));
      b.matrix.setPosition(0,.053+lift*size,side*.435).premultiply(p.matrix);
      b.size*=p.size;
      sprig(b,palette,shade);
    }
  }
  // The lower corollas echo cool glazes inside a warm shell border.
  wreath(12,4.86,-.381,.531,PI,.5,[pearl,jade,honey,rose],PI);
  wreath(12,7.54,-.423,.562,PI-.065,.5,[rose,pearl,sky,honey]);
  wreath(12,9.484,-.529,.787,PI-.158,0,[honey,rose,pearl,jade],1.5*PI);
  wreath(24,11.98,-.442,.638,PI-.193,.5,[pearl,sky,honey,rose],[5*PI/12,-5*PI/12]);
  wreath(24,15.049,-.725,.567,PI-.219,0,[jade,pearl,sky,honey],PI);
  wreath(24,16.973,-.673,.598,PI-.211,0,[sky,pearl,honey,rose]);
  // Above, the sprigs grow out of the meridian of the curved gold leaves.
  // Each band faces outward as well as upward to meet an approaching eye.
  for(const [i,tier] of CT.entries()){
    const [r,y,,tilt]=upper[i],n=tier.n;
    const warm=i===1;
    wreath(n,r+.66,y-.283,i===2?.477:.613,tilt+.086,0,
      warm?[rose,honey,pearl,jade]:[jade,pearl,honey,sky],PI);
    wreath(n,r-1.024,y+.857,i===2?.451:.527,tilt-.089,0,
      warm?[pearl,rose,sky,honey]:[honey,sky,rose,pearl]);
  }
  wreath(24,17.109,1.191,.502,1.134,.5,[pearl,rose,jade,honey]);
  process('七瓣珠華',kit=>kit.floret(false),middle,1.18,'middle');
  process('五瓣星華',kit=>kit.floret(true),stars,1.31,'small');

  // Select individual world-space corollas before uploading their transforms.
  // The upper sky remains visible in both mirrored eyes; the reflected pass
  // needs only a silhouette when the original is outside the viewing cone.
  const eye=new T.Frustum(),sphere=new T.Sphere(),vp=new T.Matrix4(),look=new T.Vector3();
  let began=-Infinity;
  function bless(t){
    if(Number.isFinite(t))began=t;
  }
  function update(t,camera){
    const age=t-began;
    light.uniforms.pulseAge.value=age>=0&&age<8?age:-1;
    light.uniforms.lightBudget.value=budget404.distance;
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    eye.setFromProjectionMatrix(vp);
    const projection=Math.abs(camera.projectionMatrix.elements[5]);
    const gain=projection*CAN_S*budget404.distance*(LOW?.793:1);
    const mirror=budget404.mirror&&camera.position.y>0;
    const baseY=canG.position.y;
    let total=0,anyClose=false,unloadedAny=false;
    for(const b of batches){
      const {levels,sites,detail,band}=b;
      const fine=band==='small'?.074:.119,mid=band?.024:.033;
      let changed=false;
      for(const p of sites){
        const c=sphere.center;
        c.copy(p.local.center).multiplyScalar(CAN_S);
        c.x+=TX;c.y+=baseY;c.z+=TZ;
        sphere.radius=p.local.radius*CAN_S+.113;
        let tier=-1;
        if(eye.intersectsSphere(sphere)){
          const d=c.distanceTo(camera.position);
          const px=gain*detail*p.size/(d+.002);
          const reverse=p.axis&&look.subVectors(camera.position,c).dot(p.axis)<-.143*d;
          tier=reverse?(px>.267?1:2):px>fine?0:px>mid?1:2;
        }else if(mirror){
          c.y=-c.y;
          sphere.radius+=.75;
          if(eye.intersectsSphere(sphere))tier=2;
        }
        if(tier>=0)total++;
        if(tier!==p.tier){p.tier=tier;changed=true;}
      }
      if(changed){
        for(const m of levels)m.count=0;
        for(const p of sites){
          if(p.tier<0)continue;
          const m=levels[p.tier],i=m.count++;
          m.setMatrixAt(i,p.matrix);m.setColorAt(i,p.tint);
        }
        if(deferClose&&levels[0].count>0){buffers406.ensure(levels[0].geometry);b.idleClose=0;}
        for(const m of levels){
          m.visible=m.count>0;
          if(m.visible){
            m.instanceMatrix.needsUpdate=true;
            m.instanceColor.needsUpdate=true;
          }
        }
      }
      if(deferClose){
        if(levels[0].count>0){anyClose=true;b.idleClose=0;}
        else if(++b.idleClose>180&&Math.hypot(camera.position.x-TX,camera.position.z-TZ)>75*CAN_S){
          if(buffers406.unload(levels[0].geometry))unloadedAny=true;
          b.idleClose=0;
        }
      }
    }
    if(deferClose&&unloadedAny&&!anyClose&&batches.every(b=>b.levels[0].count===0))kits[0]=null;
    root.visible=total>0;
  }
  return {update,bless,batches,root};
})();
