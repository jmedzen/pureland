// The court and the instruments share the world's sun atlas, reflection
// field, refracted light and exposure. The instrument strings and silks
// respond to the very same impulse that starts the five-tone voice.
function skyFinish405(T,day){
  const vertex=atelierVertex404
    .replace('attribute vec3 jewel;',`attribute vec3 jewel;
      attribute vec4 skyState;
      uniform float uSkyTime405,uSkyMotion405;
      uniform vec4 uManifest405;
      varying vec2 vArrival405;
      varying vec4 vInterior405;
      attribute float organ404;
      varying vec4 vMusic405;`)
    .replace('vec4 w=basis*vec4(position,1.);',`
      float pulse=skyState.y;
      float drum=1.-step(.35,abs(organ404-9.));
      float chord=1.-step(.35,abs(organ404-10.));
      float fringes=1.-step(.35,abs(organ404-11.));
      float swing=uSkyMotion405;
      float age405=mod(uSkyTime405+skyState.z,19.2);
      float kind405=skyState.w;
      float radius405=length(position.xz);
      float echo405=kind405<.5?4.512+.074*radius405+.044*(position.y+2.7):
        kind405<1.5?5.247+.102*position.y:kind405<2.5?6.416+.162*position.y:8.124+.184*position.y;
      vec3 center405=basis[3].xyz;
      if(kind405==1.&&length(basis[0].xyz)<.7)echo405+=.396;
      float scale405=dot(basis[0].xyz,basis[0].xyz);
      vInterior405=vec4(.0,.0,.0,-1.);
      if(kind405==1.&&scale405>.49){
        vInterior405=vec4((cameraPosition-center405)*mat3(basis)/scale405,swing>.5?age405:12.);
      }
      float nearby405=smoothstep(13.,26.,distance(center405,cameraPosition));
      float range405=distance(center405,uManifest405.xyz);
      float transfer405=uManifest405.w*(1.-step(22.,range405));
      vArrival405=vec2(age405-echo405,-2.);
      if(kind405>=0.&&swing>.5){
        float haze405=nearby405*smoothstep(1.27,3.31,age405)*(1.-smoothstep(-.547,.164,vArrival405.x));
        vArrival405.y=transfer405>.001?1.:haze405*.361;
      }
      float response405=(age405-echo405)*(kind405<1.5?2.031:1.521);
      float travel405=exp(-response405*response405);
      float light405=travel405*swing*step(-.1,kind405);
      vec3 local405=position;
      if(chord>.5){
        float s=sin(3.14159*uv.y);
        float vibration=sin((1.-pulse)*35.1+position.x*6.49);
        local405.x+=swing*pulse*pulse*.017*s*vibration;
      }
      if(drum>.5)local405.z+=.013*sign(position.z)*sin((1.-pulse)*23.7)
          *pulse*swing*(1.-smoothstep(.021,.56,length(position.xy)));
      if(fringes>.5){
        float wavy=sin(2.*uBreeze402+skyState.z);
        local405.x+=swing*.049*wavy*max(0.,-position.y-.811);
      }
      if(kind405==2.){
        float bend405=max(0.,position.y+.35);
        local405.x+=swing*bend405*(.008+.033*light405)*sin(uBreeze402*1.71+skyState.x+position.y*.23);
      }
      vMusic405=vec4(organ404,pulse,light405,kind405);
      vec4 w=basis*vec4(local405,1.);`)
    .replace('vNor=mat3(basis)*normal;',`
      if(organ404==1.||organ404==14.){
        // The roof kept its old surveyed tint family, varied from bay to bay.
        float phase=mod(floor(skyState.x+.1),6.);
        vec3 tint=phase<.5?vec3(.011,.538,.493):phase<1.5?vec3(.058,.218,.832):
          phase<2.5?vec3(.83,.095,.047):phase<3.5?vec3(.36,.136,.733):
          phase<4.5?vec3(.034,.387,.793):vec3(.95,.394,.051);
        float value=dot(jewel,vec3(.23,.641,.129));
        vTint=mix(jewel,tint*(.302+2.137*value),organ404==1.?.824:.772);
      }
      vNor=mat3(basis)*normal;`);
  const fragment=atelierFragment404
    .replace('  void main(){',lotusRoundel405+'  varying vec4 vInterior405;\n  void main(){')
    .replace('varying vec3 vW,vNor,vTint,vObj;','varying vec3 vW,vNor,vTint,vObj;\n  varying vec4 vMusic405;\n  varying vec2 vArrival405;')
    .replace('vec3 V=normalize(cameraPosition-vW);',`
      // In the direct demonstration the rising edge is opaque and
      // illuminated. It leaves clear sky rather than a white silhouette.
      if(vArrival405.y>.99&&vArrival405.x<-.226)discard;
      vec3 V=normalize(cameraPosition-vW);`)
    .replace('c+=poolLight404(vW,N,base);',`
      float role=floor(vMusic405.x+.5),song=vMusic405.y;
      float polish405=sat404(metal+glass+.61*teal+.552*shell+.791*lacquer);
      float turn405=sat404(dot(N,vec3(-.559,.749,.355)));
      float ridge405=sat404(dot(N,vec3(.739,.179,-.646)));
      float wrap405=pow(1.-nv,1.94);
      float shape405=.438+.456*nl0*visibility+.361*turn405+.242*ridge405;
      // Reflections of cool windows and the warm overhanging gilt eaves.
      // The fittings keep the sky probe and the direct solar highlight.
      float arc405=sin(8.*atan(R.z,R.x+.00001));
      float soft405=1.+.616*min(1.,varN);
      float band=pow(sat404(1.-abs(R.y-.157+.127*arc405)),14./soft405);
      float beam=pow(sat404(1.-abs(arc405)),4./soft405);
      float line405=pow(sat404(dot(R,normalize(vec3(.817,.624,.472)))),45./soft405);
      float sun405=pow(sat404(dot(R,normalize(vec3(-.621,.464,-.495)))),39./soft405);
      vec3 reflection=vec3(2.43,1.759,.811)*line405+vec3(1.627,2.32,3.347)*sun405;
      reflection+=vec3(.671,1.043,1.571)*beam*smoothstep(-.039,.229,R.y)*(1.-smoothstep(.531,.741,R.y));
      reflection+=vec3(1.731,1.18,.679)*band;
      reflection*=1.-.628*smoothstep(.13,.918,varN);
      float pat405=.051*vein+.085*grain+.056*flake;
      vec3 base405=base*(1.+pat405);
      vec3 body405=c*(shape405*.735+.047)+base405*(.056+.348*turn405+.273*ridge405+.107*wrap405);
      vec3 alloy=base405*(.109+.041*turn405+.286*nl0*visibility+.163*ridge405);
      alloy+=base405*refl*(.274+.197*R.y+.063*arc405)+shine;
      c=mix(body405,alloy+.179*body405,.783*metal);
      c+=polish405*reflection*(metal*base*.831+(.086+.237*wrap405)*(1.-.879*metal));
      c+=pow(1.-nv,3.)*mix(vec3(.136,.331,.394),vec3(.367,.223,.087),metal)*polish405;
      if(role==1.){
        // Repeating glazed ridges, lap joints and the shade cast by the next bay.
        float tile=vTex.x;
        float span=fwidth(tile);
        float roll=.5+.5*cos(tile*6.283185);
        float under=1.-smoothstep(.005,.086+fwidth(vTex.y),fract(vTex.y));
        float eave=1.-smoothstep(.059,.916,vTex.y/6.38);
        c*=(.51+.64*eave)*(1.+(.47*roll-.198-.351*under)*(1.-smoothstep(.267,.751,span)));
        c+=vec3(.19,.269,.286)*(.17+.831*nv)*pow(roll,3.)*(1.-smoothstep(.237,.892,span));
      }else if(role==2.){
        float jamb=1.-smoothstep(.016,.218+fwidth(vTex.y),min(vTex.y,1.-vTex.y));
        vec2 tile=vec2(vTex.x*32.,vTex.y*4.);
        float lattice=min(abs(fract(tile.x+tile.y)-.5),abs(fract(tile.x-tile.y)-.5));
        float frame=1.-smoothstep(.019,.063+length(fwidth(tile))*.392,lattice);
        float kick=pow(sat404(sin(3.142*vTex.y)),.706);
        c=(.18*c+.51*vec3(1.31,.364,.067)+vec3(1.54,.815,.143)*kick)
          *(1.-.77*jamb)*(1.-.623*frame);
      }else if(role==3.){
        float joist=pow(.5+.5*cos(vTex.x*56.5486),5.)*(1.-smoothstep(.011,.094,fwidth(vTex.x)));
        c=c*(.54+.347*(1.-vTex.y))+.192*base;
        c+=vec3(.897,.392,.056)*joist*.331;
      }else if(role==6.){
        float glint405=pow(.5+.5*cos(vTex.x*50.265),6.);
        float fire405=pow(sat404(nv),3.);
        vec3 pearly=vec3(1.714,.974,.353)*(.309+fire405*1.596)+base*.441;
        c=c*.277+pearly+.139*glint405*base+.291*reflection;
      }else if(role==15.){
        float rim405=pow(abs(vTex.x*2.-1.),3.);
        float vein405=pow(.5+.5*cos(86.22*vTex.x+.239*sin(vTex.y*9.12)),4.);
        float gloss405=pow(1.-nv,1.327);
        c=c*.613+base*(.21+.126*vein405+.238*rim405+.367*gloss405);
        c+=reflection*(.081+.161*gloss405);
        c+=vec3(.399,.113,.034)*rim405;
      }else if(role==5.||role==14.||glass>.5){
        vec3 facet=cross(dFdx(vW),dFdy(vW));
        vec3 F=dot(facet,facet)<1.e-18?N:normalize(facet);
        vec3 echo=reflect(refract(-V,normalize(N*.521+F*.479),.648),vec3(.383,.741,-.55));
        float facets=pow(.5+.5*cos(13.89*echo.x+7.37*echo.y-10.32*echo.z),4.);
        float caustic405=pow(.5+.5*cos(11.31*echo.y-8.311*echo.x+6.08*echo.z),7.);
        c=c*(.533+.237*turn405+.291*facets);
        c+=base*(.087+.616*facets+.233*wrap405)+.147*reflection;
        c+=(base+.126)*caustic405*.596;
      }
      ${skyLanternRoom405}
      float beat405=vMusic405.z*(1.-.883*sacred405);
      if(beat405>.001){
        float crest=sin(vObj.y*15.383+vObj.x*5.137+vObj.z*4.08)*.5+.5;
        float bright405=pow(crest,6.)*.721+.334+metal*.412+glass*.344;
        vec3 glow405=mix(base*1.551+vec3(.191,.327,.399),vec3(1.892,.927,.212),.527*metal+.228);
        c+=glow405*bright405*beat405*(.564+.861*wrap405);
      }
      if(vArrival405.y>.99){
        float drift405=.021*sin(1.146*vObj.x+1.128*vObj.z+3.072*vObj.y);
        float line405=vArrival405.x+drift405;
        if(line405<-.147)discard;
        float first405=1.-smoothstep(-.147,.251,line405);
        vec3 ignited=mix(vec3(1.091,.443,.076),vec3(.29,1.437,1.927),.697*teal+.627*glass);
        c=mix(c,c*.37+ignited*.874+shine,.94*first405);
        c+=vec3(2.236,1.319,.338)*(1.-smoothstep(.009,.083,abs(line405+.098)));
      }else if(vArrival405.y>.001){
        // Once it has appeared, the inhabited court is never removed.
        // The next cycle returns some of the incident sky through the gem.
        vec3 through405=env404(vW,-V,.215);
        c=mix(c,through405*.671+base*.234+.169*refl,vArrival405.y);
      }
      if(song>.001){
        float mode=1.-step(.25,abs(role-10.));
        float pulse=.329+1.073*mode+.537*metal+.69*glass;
        c+=song*song*mix(vec3(1.,.592,.164),base,.414)*pulse*(.61+.949*pow(1.-nv,2.));
      }
      c+=poolLight404(vW,N,base);`);
  const m=new T.ShaderMaterial({uniforms:day.material.uniforms,side:T.DoubleSide,
    vertexShader:vertex,fragmentShader:fragment,defines:{...day.material.defines}});
  m.defaultAttributeValues.pathLight=[0,0,0,-1];
  return m;
}

function skyGalleries405(T,day,low){
  const root=new T.Group(),batches=[],pose=new T.Object3D();
  root.name='光明臺 · 百寶樓閣與天樂';scene.add(root);
  const material=skyFinish405(T,day);
  const sphere=new T.Sphere(),eye=new T.Frustum(),vp=new T.Matrix4();
  function shape(name,sites,build,range,kind='stone'){
    const levels=[],moving=kind==='music',gilded=kind==='banner';
    function create(i){
      if(levels[i])return;
      const kit=skyJewels405(T,i);kit.part(0);build(kit);
      const geo=kit.geometry();
      const state=new T.InstancedBufferAttribute(new Float32Array(sites.length*4),4);
      geo.setAttribute('skyState',state.setUsage(T.DynamicDrawUsage));
      const m=new T.InstancedMesh(geo,material,sites.length);
      m.name=name+' · '+i;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.frustumCulled=false;m.count=0;m.visible=false;
      m.userData.sky405=true;root.add(m);levels[i]=m;
      if(!moving&&!gilded&&i<3){
        m.userData.cull404=true;day.cast(m);
        // Keep the glass inlays out of the shadow atlas. The silhouette
        // of the roof, open bays, pillars and stairs is retained.
        if(i===0){
          const pair=day.pair.find(([o])=>o===m);
          if(pair)pair[1].geometry=levels[1].geometry;
        }
      }
    }
    // Nothing in the arrival court is close enough to show the carved
    // mouldings of a flying pavilion. Make that last mesh on approach.
    for(let i=1;i<4;i++)create(i);
    const detail=low&&!moving?null:()=>create(0);
    const local=levels[1].geometry.boundingSphere;
    for(const q of sites){
      q.court=moving?q.it.court:decks.findIndex(t=>Math.hypot(t.x-q.x,t.z-q.z)<21.4);
      q.stage=q.court<0?-1:moving?3:gilded?2:q.y===decks[q.court].y?0:1;
      pose.position.set(q.x,q.y,q.z);pose.rotation.set(0,q.a,0);pose.scale.setScalar(q.s);
      pose.updateMatrix();q.init=pose.matrix.clone();
      q.sphere=local.clone().applyMatrix4(q.init);
      q.sphere.radius+=moving?1.081:.46;q.tier=-1;
    }
    batches.push({name,levels,sites,range,moving,gilded,detail});
  }
  const decks=terraces.map((t,i)=>({...t,s:1,tint:i,phase:t.phase}));
  shape('光明臺 · 蓮瓣水晶座',decks,skyPlatform405,[16,54,165]);
  const towers=classic404.sites.filter(u=>u.y>0);
  for(const [n,width] of [[7,2.4],[5,2.2],[3,2]]){
    const sites=towers.filter(q=>q.width===width).map(q=>{
      const group=terraces.findIndex(t=>Math.hypot(t.x-q.x,t.z-q.z)<10);
      return {...q,tint:(group+(n===3?2:n===5?1:0))%6,phase:q.a};
    });
    shape('光明臺 · '+n+'重飛簷',sites,k=>skyTower405(k,n,width),[18,64,176]);
  }
  shape('光明臺 · 六重花幢',banners.map((b,i)=>({...b,s:1,a:b.phase,tint:i%6})),skyStandard405,[10.5,36,114],'banner');
  for(let k=0;k<6;k++){
    const sites=[];
    for(const it of instruments)if(it.k===k){
      const {x,y,z}=it.base;
      const platform=decks.find(t=>Math.hypot(x-t.x,z-t.z)<20&&y>t.y);
      it.yaw=platform?Math.atan2(x-platform.x,z-platform.z):Math.atan2(-x,-z)+.183*Math.sin(it.ph);
      it.court=platform?decks.indexOf(platform):-1;
      if(k===1&&it.court===decks.length-1)it.yaw+=low?.384:-.415;
      sites.push({it,x,y,z,s:it.size,a:it.yaw,tint:k,phase:it.ph});
    }
    if(sites.length)shape('天樂 · '+INSTR[k].name,sites,f=>skyMusic405(f,k),[10,25,71],'music');
  }
  const flow=skyRadiance405(T,root,decks,low);
  material.uniforms={...day.material.uniforms,...flow.uniforms};
  let retime=false;
  function reveal(d){
    // Keep the seven silhouettes in a narrow phone frame. The camera
    // stays free after arrival and only reframes on the next map visit.
    const aspect=Math.max(.36,camera.aspect);
    if(d.key==='lights'){
      const scale=Math.max(1,.824/aspect),a=decks[d.skyCourt];
      d.x=a.x-26*scale;d.z=a.z+9*scale;d.pitch=.065/scale;
    }else if(d.key==='skyInner'){
      const a=decks[d.skyCourt],range=2.158*Math.min(1.32,Math.max(1,.612/aspect));
      d.x=a.x+range*Math.sin(d.yaw);d.z=a.z+range*Math.cos(d.yaw);d.focus=range;
    }else if(d.key==='lightRise'){
      const a=decks[d.skyCourt],depth=63.28*Math.max(1,.559/aspect);
      d.z=a.z-depth;d.yaw=Math.atan2(3.861,-depth);
    }
    flow.reveal(d);retime=true;
  }
  function viewpoints(){
    const link=decks.findIndex(t=>t.z>70&&t.x>0),a=decks[link];
    const rise={key:'lightRise',name:'地湧寶光',desc:'琉璃地成光明臺',sel:'terrace',
      x:a.x+3.861,z:a.z-63.28,y:a.y-13.036-EYE,yaw:Math.atan2(3.861,-63.28),
      pitch:-.035,skyCourt:link,skyAge:.22};
    const it=instruments.find(q=>q.k===1&&q.court===decks.length-1)||instruments.find(q=>q.k===1);
    const spin=it.yaw+(low?.246:-.206);
    const music={key:'skyMusic',name:'天樂箜篌',desc:'不鼓自鳴',x:it.base.x+Math.sin(spin)*5.75,
      z:it.base.z+Math.cos(spin)*5.75,y:it.base.y-.28-EYE,yaw:spin,pitch:.132,
      sel:'music',focus:5.75,skyCourt:it.court,skyAge:6.793};
    const main=towers.find(q=>q.width===2.4&&Math.hypot(q.x-a.x,q.z-a.z)<.01);
    const yaw=main.a+Math.PI*.5,range=main.s*2.697;
    const inside={key:'skyInner',name:'光明臺樓心',desc:'七重閣內觀寶光',sel:'terrace',
      x:main.x+range*Math.sin(yaw),z:main.z+range*Math.cos(yaw),y:main.y+1.35*main.s-EYE,yaw,
      pitch:.033,focus:range,skyCourt:link,skyAge:4.318};
    const light=a.wells[0];
    const well={key:'skyWell',name:'地光初起',desc:'金繩花紋湧光',sel:'terrace',
      x:light.x+1.291,z:light.z-2.823,yaw:Math.atan2(1.291,-2.823),pitch:-.313,
      focus:3.344,skyCourt:link,skyAge:.039};
    return [rise,music,inside,well];
  }
  function update(t,dt,camera){
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    eye.setFromProjectionMatrix(vp);
    flow.tick(t,camera,eye);
    let built=false;
    const gain=Math.abs(camera.projectionMatrix.elements[5])*.628*budget404.distance*(low?.763:1);
    for(const {levels,sites,range,moving,gilded,detail} of batches){
      let changed=retime;
      for(const q of sites){
        if(moving&&dt>0)q.it.pulse=Math.max(0,q.it.pulse-dt*1.35);
        const sphere0=q.sphere,dist=sphere0.center.distanceTo(camera.position);
        let level=-1;
        if(dist<542+sphere0.radius){
          if(eye.intersectsSphere(sphere0)){
            const d=Math.max(.01,dist-.328*sphere0.radius)/(q.s*gain);
            level=d<range[0]?0:d<range[1]?1:d<range[2]?2:3;
            if(level===3&&dist<76&&q.stage<=1&&q.stage>=0)level=2;
            if(detail&&!levels[0]&&!built&&d<range[0]*1.27){
              // One surface at most between frames. Even a direct link
              // keeps the full silhouette while the carving arrives.
              detail();built=true;
            }
            if(level===0&&!levels[0])level=1;
          }else if(budget404.mirror&&camera.position.y>0){
            sphere.copy(sphere0);sphere.center.y=WATER_Y*2-sphere0.center.y;sphere.radius+=.43;
            if(eye.intersectsSphere(sphere))level=3;
          }
          if(!moving&&!gilded&&level<0&&dist<45+sphere0.radius)level=2;
        }
        if(q.tier!==level){q.tier=level;changed=true;}
      }
      if(!moving&&!changed)continue;
      for(const m of levels)if(m)m.count=0;
      for(const q of sites){
        if(q.tier<0)continue;
        const m=levels[q.tier],slot=m.count++;
        const pulse=q.it?.pulse||0;
        m.geometry.attributes.skyState.setXYZW(slot,q.tint,pulse,
          q.court<0?q.phase:decks[q.court].offset,q.stage);
        if(moving){
          const {it,x,y,z,s,phase}=q,motion=reduceMotion?0:1;
          const yaw=it.yaw+.154*Math.sin(t*.213+phase)*motion;
          const lean=motion*(it.tilt*.484*Math.cos(t*.55+phase)+pulse*.05*Math.sin(phase+t*4.61));
          const heave=.084*motion*Math.sin(t*.68+phase);
          pose.position.set(x,y+heave,z);pose.rotation.set(.052*motion*Math.sin(t*.31+phase),yaw,lean,'YXZ');
          pose.scale.setScalar(s);pose.updateMatrix();m.setMatrixAt(slot,pose.matrix);
        }else m.setMatrixAt(slot,q.init);
      }
      for(const m of levels)if(m){
        m.visible=!!m.count;
        if(m.count){
          m.instanceMatrix.needsUpdate=true;
          m.geometry.attributes.skyState.needsUpdate=true;
        }
      }
    }
    retime=false;
  }
  function stats(){
    const n=[0,0,0,0];let tris=0,calls=0;
    for(const {levels} of batches)for(let i=0;i<4;i++){
      const m=levels[i];if(!m?.visible)continue;
      n[i]+=m.count;tris+=m.count*m.geometry.index.count/3;calls++;
    }
    const mist=flow.rays.geometry;
    const beams=mist.instanceCount*mist.index.count/3;
    return {n,tris:tris+beams,calls:calls+(beams>0?1:0),beams};
  }
  return {root,batches,decks,update,stats,instruments,banners,viewpoints,reveal,flow};
}
const skyCourt405=skyGalleries405(THREE,daylight403,LOW);
