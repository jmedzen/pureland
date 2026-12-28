// T0360, first scroll, vow 40. A chosen direction appears in the living
// tree. This is independent of the small canopy emitted by a fruit (T0365).
TEXT.treeMirror405={t:'應時如願，於寶樹中皆悉照見，猶如明鏡覩其面像。',s:'《佛說無量壽經》卷上 · 第四十願',place:'寶樹映國'};
const treeMirror405=(()=>{
  const T=THREE,el=id=>document.getElementById(id+'405');
  const button=el('wish'),panel=el('mirror'),directions=el('compass'),name=el('bearingName');
  const {sin,cos,hypot,max,min,atan2,PI}=Math;
  const colours=['439fed','fb8374','ffb865','699ed7','49ded0','f7798c','b48bd7','71aee8','6092d7','5dc79a'].map(x=>new T.Color('#'+x));
  const anchor=new T.Vector4(0,0,0,0),pulse=new T.Vector4(),tone=new T.Color();
  const radiance=daylight403.crown.uniforms;
  radiance.uMirrorAnchor405={value:anchor};
  radiance.uMirrorPulse405={value:pulse};
  radiance.uMirrorTone405={value:tone};
  const pair=new T.Vector4(0,0,1,0),look=new T.Vector3(),motion=new T.Vector3();
  const optic=new T.ShaderMaterial({
    name:'寶樹映國 · 浮光與遠岸',depthWrite:false,transparent:true,side:T.FrontSide,
    uniforms:{lands:{value:landsTexture404},wish:{value:pair},look:{value:look},flow:{value:motion},hue:{value:tone}},
    vertexShader:`
      varying vec2 plane;
      varying float incidence;
      uniform vec3 flow;
      void main(){
        vec2 q=position.xy;
        plane=q;
        // The mantle curves around the selected cluster of jewels. Its
        // normal and scale are fixed once per invocation, even when the
        // visitor walks away from the point at which it first appeared.
        float arch=q.x*(.938+.048*q.y);
        float r=1.077-.076*q.y*q.y;
        r+=.0072*sin(flow.x*.63+q.x*4.6)*cos(q.y*6.4+flow.x*.31);
        r+=.015*cos(arch*12.)*(.5+.5*q.y);
        vec3 p=vec3(r*sin(arch),.492*q.y,r*cos(arch)-1.077);
        vec4 point=modelMatrix*vec4(p,1.);
        vec3 facing=normalize(mat3(modelMatrix)*vec3(sin(arch),.14*q.y,cos(arch)));
        incidence=dot(facing,normalize(cameraPosition-point.xyz));
        gl_Position=projectionMatrix*viewMatrix*point;
      }`,
    fragmentShader:`
      uniform vec4 wish;
      uniform vec3 hue,look,flow;
      uniform sampler2D lands;
      varying vec2 plane;
      varying float incidence;
      vec4 tile(float i,vec2 p){
        vec2 cell=vec2(mod(i,2.),5.-floor(i*.5));
        vec2 tc=clamp(p,vec2(.011,.018),vec2(.989,.982));
        vec4 ink=texture2D(lands,(tc+cell)/vec2(2.,6.),-.36);
        ink.rgb*=ink.rgb;
        return ink;
      }
      float sq(float v){return v*v;}
      float pulse(float v,float width){return exp(-sq(v/width));}
      void main(){
        float t=flow.x;
        vec2 p=plane;
        float edge=length(p*vec2(1.01,.998));
        float air=smoothstep(.04,.45,incidence);
        if(edge>1.04||air<.001)discard;
        vec2 view=look.xy;
        float channel=.37*(.62+sin(2.7*p.x+1.63*t))+.49*sin(7.66*p.x-.63*t);
        float dist=edge+.026*sin(18.*p.x+9.*p.y)+.012*channel+.032*cos(8.*p.y);
        float light=smoothstep(-.16,.25,wish.w*1.54-dist);
        if(light<.001)discard;
        float y=p.y+.326+.021*view.y;
        float water=1.-smoothstep(-.032,.026,y);
        float ripple=sin(y*93.+1.81*t+2.*channel)+.74*sin(y*48.-.713*t+5.23*p.x);
        float fleck=sin(y*162.-1.98*t+.64*ripple+2.*sin(26.*p.x-t));
        fleck*=1.-smoothstep(.009,.036,fwidth(y));
        vec2 ref=vec2(p.x,abs(y))+water*vec2(ripple*.022,fleck*.014+ripple*.011);
        vec2 high=vec2(.48,.248)+view*.041+ref*vec2(.351,.677);
        vec3 sky=tile(10.,high+vec2(.124*sin(.084*t),.032*sin(.178*t))).rgb;
        float vapour=tile(10.,.5+ref*.393+view*.063+vec2(.1*cos(.21*t),.11*sin(.23*t))).r;
        float mist=smoothstep(.12,.68,vapour);
        float iris=smoothstep(.03,1.24,wish.z*2.-dist*.64);
        vec2 uv=vec2(.5,.146)+ref*vec2(.646-.058*ref.x*ref.x,.817)+vec2(.071,-.019)*view;
        vec4 city=tile(wish.y,uv);
        if(wish.z<.999)city=mix(tile(wish.x,uv),city,iris);
        vec2 source=(uv-vec2(.5,.728))*vec2(2.4,1.);
        float r=length(source),theta=atan(source.x,source.y+.00001);
        float wheel=pulse(r-.142,.018)+.56*pulse(r-.2,.012);
        float radial=pow(.5+.5*cos(26.*theta+.16*t),3.)*pulse(r-.173,.136);
        float shaft=pow(.5+.5*sin(p.x*17.+.72*p.y+t*.139),5.);
        float horizon=pulse(y,.253);
        vec3 gold=vec3(1.55,.939,.331);
        vec3 c=.53*hue+.52*sky+gold*(.112*mist+.14*horizon+.071*shaft+.44*pulse(r,.34)+.135*radial);
        float opacity=.361+.234*mist+.126*horizon;
        float mask=city.a*smoothstep(.012,.132,min(uv.x,1.-uv.x));
        c=mix(c,max(vec3(0.),city.rgb*1.364-.044),mask);
        c+=gold*(.129*wheel+.074*radial+.091*pulse(r,.22))*(1.-smoothstep(.7,1.,mask));
        float fog=pulse(abs(y)-.084-.04*channel,.076)*(.44+.31*mist);
        c=mix(c,vec3(1.08,.887,.55),.38*fog);
        opacity=mix(opacity,.917+.063*pulse(r,.269),mask)*(1.-.22*fog);
        if(water>0.){
          float reflection=pulse(ref.x+.131*view.x,.166+.297*abs(y));
          float flick=pow(.5+.5*cos(y*115.-t*2.+2.7*ripple+.68*fleck),5.);
          vec3 lake=mix(c*vec3(.56,.695,.787),hue*.446+sky*.31,.32);
          lake+=gold*(.259*reflection+.073)*(flick+.12);
          c=mix(c,lake,water);opacity=mix(opacity,.772+.081*reflection,water);
        }
        // The near reedless shore has stronger parallax than the palaces.
        vec2 shoreUV=vec2(.50,.424)+p*vec2(.538,.503)+view*vec2(.169,.053);
        vec4 near=tile(11.,shoreUV+vec2(.01*sin(t*.36),.008*cos(t*.54+8.*p.x)));
        float lip=near.a*smoothstep(.027,.072,shoreUV.y);
        c=mix(c,1.12*near.rgb,lip);opacity=mix(opacity,.914,lip);
        float border=1.-smoothstep(.385,.974,dist+.039*(mist-.4));
        float fold=pulse(dist-wish.w*1.43,.106);
        float moving=pulse(dist-(wish.z*1.46-.12),.133)*flow.y;
        c+=gold*(.26*fold+.146*moving);
        // Let the near facets glint through. There is no flat mirror rim.
        float veil=mix(border,1.-smoothstep(.564,.988,dist),max(mask*(1.-water),lip));
        float a=air*light*veil*opacity*flow.z;
        gl_FragColor=vec4(c,clamp(a,0.,.986));
      }`
  });
  const garden=new T.Mesh(new T.PlaneGeometry(2,2,LOW?32:58,LOW?16:31),optic);
  garden.layers.set(1);garden.renderOrder=6.2;garden.frustumCulled=false;
  garden.name='隨願觀國 · 重重樹影';scene.add(garden);
  // Use the real faceted leaf centres, including the individual tree's
  // scale and azimuth. They also carry the wave back into the far branches.
  const marks=new T.BufferGeometry();
  const lights=new T.Points(marks,new T.ShaderMaterial({
    uniforms:{pulse:{value:pulse},tone:{value:tone},time:{value:motion},gain:{value:1}},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      uniform vec4 pulse;
      uniform vec3 time;
      uniform float gain;
      varying float sparkle;
      void main(){
        vec3 p=position;
        float a=dot(p,vec3(5.31,12.24,-8.17));
        float crest=abs(p.y-7.*pulse.x);
        float flame=pow(.5+.5*sin(a+.94*time.x),7.);
        sparkle=time.z*(.185*flame+(.54+.35*flame)*exp(-crest*crest*.873));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(gain*(.19+sparkle)/max(.5,-mv.z),1.,39.);
      }`,
    fragmentShader:`
      uniform vec3 tone;
      varying float sparkle;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        float r=dot(q,q);
        float light=exp(-6.7*r)+.69*exp(-43.*r);
        light+=.34*exp(-abs(q.x*q.y)*64.-2.4*r);
        gl_FragColor=vec4(vec3(.84,.526,.21)+tone*.56,sparkle*light*(1.-smoothstep(.77,1.,r)));
      }`
  }));
  lights.layers.set(1);lights.renderOrder=6.35;lights.frustumCulled=false;lights.name='映樹 · 葉葉相照';
  scene.add(lights);lights.visible=garden.visible=false;
  const trees=realm402.treeSets.flat();
  const ray=new T.Raycaster(),hits=[];
  const sets=sanctuary403.orchard.groups.map(({group})=>{
    const cut=group.find(f=>f.userData.lod404===1);
    const {leaves}=cut.geometry.userData.fruit404;
    const pts=[];for(let i=0;i<leaves.length;i+=LOW?60:30)pts.push(leaves[i],leaves[i+1],leaves[i+2]);
    return {pts:new T.Float32BufferAttribute(pts,3),picker:new T.Mesh(cut.geometry,cut.material)};

  });
  let site=null,target=null,direction=0,previous=0,start=0,change=0,opened=false,fade=1,azimuth=0;
  const buttons=directions404.map((dir,i)=>{
    const item=document.createElement('button');
    item.type='button';item.textContent=dir;item.setAttribute('aria-pressed','false');
    item.addEventListener('click',()=>{item.blur?.();select(i,simT);});
    directions.appendChild(item);return item;
  });
  function updateLabel(){
    for(let i=0;i<buttons.length;i++)buttons[i].setAttribute('aria-pressed',String(i===direction));
    name.textContent=directions404[direction];
  }
  function select(i,t){
    if(!site||!Number.isInteger(i)||i<0||i>=directions404.length)return false;
    if(direction===i)return true;
    previous=direction;direction=i;change=t;updateLabel();
    if(audio.on)audio.echo404?.('tree',site[0],site[2],i,site[1]+5*site[3]);
    return true;
  }
  const matches=(x,z)=>site&&Math.abs(x-site[0])<.006&&Math.abs(z-site[2])<.006;
  const normal=new T.Vector3(),local=new T.Vector3(),point=new T.Vector3(),up=new T.Vector3(0,1,0);
  function open(q,t,i=direction,hit=null){
    if(!q)return false;
    site=q;direction=previous=i;start=t;change=t-3;opened=true;fade=1;
    const [x,y,z,s,yaw]=q;
    const eye=camera.position;
    const {pts,picker}=sets[realm402.treeSets[0].includes(q)?0:1];
    const radius=hypot(eye.x-x,eye.z-z)/s;
    if(!hit){
      garden.position.set(x,y+5.64*s,z+5.22*s);
      garden.scale.setScalar(4.99*s);garden.rotation.set(.15,0,0);
    }else{
      // Use the actual struck leaf or trunk, not an always-visible
      // billboard centred on the camera. A wish at arm's length appears
      // in one spray, a wish from the far shore spans the whole crown.
      point.copy(hit);
      const range=eye.distanceTo(point)/s;
      if(radius>7.6){
        azimuth=atan2(eye.x-x,eye.z-z);
        const f=T.MathUtils.smoothstep(radius,7.6,13.6);
        const face=point.clone().set(x+sin(azimuth)*5.22*s,y+5.46*s,z+cos(azimuth)*5.22*s);
        point.lerp(face,Math.min(.96,.214+f*.737));
      }
      normal.subVectors(eye,point).normalize();
      // The fast hover query tests ellipsoids. Once, at selection,
      // refine it against one real tree so the trunk cannot obscure
      // the seated figure when looking up from beneath a low branch.
      const reach=eye.distanceTo(point);
      if(radius<9.75&&reach>.22){
        picker.position.set(x,y,z);picker.rotation.y=yaw;picker.scale.setScalar(s);
        picker.updateMatrixWorld(true);
        // A single central ray can go through the narrow opening just
        // under a fruit. Probe the upper centre of the image too, where
        // the head and the pavilion lie. Do this only on selection.
        const forward=normal.clone().negate(),right=forward.clone().cross(up);
        if(right.lengthSq()<.001)right.set(cos(player.yaw),0,-sin(player.yaw));
        right.normalize();
        const vertical=right.clone().cross(forward);
        let length=reach;
        for(const [a,b] of [[0,0],[0,.111],[0,.19],[-.13,.068],[.13,.068]]){
          const line=forward.clone().addScaledVector(vertical,b).addScaledVector(right,a).normalize();
          ray.set(eye,line);ray.near=.16;ray.far=length/line.dot(forward);
          hits.length=0;ray.intersectObject(picker,false,hits);
          if(hits.length)length=Math.min(length,hits[0].distance*line.dot(forward));
        }
        point.copy(eye).addScaledVector(forward,length);
      }
      const width=min(5.09,Math.max(.15,.854*eye.distanceTo(point)/s));
      garden.position.copy(point).addScaledVector(normal,min(.16*range,.157*width)*s);
      // Under the crown a vertical gaze must still have a defined up axis.
      garden.up.copy(up);
      if(Math.abs(normal.y)>.97)garden.up.set(-sin(player.yaw),0,-cos(player.yaw));
      garden.lookAt(eye);garden.scale.setScalar(width*s);
    }
    lights.position.set(x,y,z);lights.rotation.y=yaw;lights.scale.setScalar(s);
    marks.setAttribute('position',pts);
    anchor.set(x,y,z,1/s);updateLabel();return true;
  }
  function close(instant=false){
    opened=false;panel.hidden=true;
    if(instant||reduceMotion){
      site=null;anchor.w=0;motion.z=0;lights.visible=garden.visible=false;if(living)living.mesh.visible=false;pair.w=0;fade=0;
    }
  }
  function offer(hit){
    target=hit?.type==='tree'?hit:null;
    button.hidden=!target||opened;
    const k=el('wishKey');
    k.hidden=controls404.action('KeyB')!=='KeyB';
  }
  function engage(){
    if(opened){close();return;}
    if(!target||!roam.ready())return;
    const q=target;
    roam.release();button.blur?.();open(q.site,simT,direction,q.hit);
    if(audio.on)audio.echo404?.('tree',q.site[0],q.site[2],direction,q.site[1]+5*q.site[3]);
  }
  button.addEventListener('click',engage);
  el('endWish').addEventListener('click',()=>close());
  function arrive(d,t){
    close(true);offer(null);
    if(d?.key==='treeMirror'){
      const q=trees.find(a=>a[0]===courtSite404.x&&a[2]===courtSite404.z);
      open(q,t,0);
    }
  }
  function keyboard(e){
    if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.isComposing||!roam.ready())return false;
    if(e.code==='KeyB'&&controls404.action('KeyB')==='KeyB'&&(opened||target))engage();
    else if(opened&&e.code==='Escape')close();
    else if(opened&&(e.code==='BracketLeft'||e.code==='BracketRight'))select((direction+(e.code==='BracketLeft'?9:1))%10,simT);
    else return false;
    e.preventDefault?.();return true;
  }
  // R460. The land in the tree is now the living land of R410, with its own depth, water and
  // light, seen among the leaves. While a canopy already holds one, the older image serves.
  let living=null,wish460=null,serial460=0;
  const front460=new T.Vector3();
  function live460(t,presence,opening){
    if(presence<.004||typeof landScenes410!=='function'||fruitCanopy404.realm.visible){if(living)living.mesh.visible=false;return false;}
    if(!living){living=landScenes410(T);living.mesh.name='寶樹映國 · 立體佛土';scene.add(living.mesh);}
    const width=garden.scale.x,r=.27*width;
    if(!wish460||wish460.start!==start){front460.set(0,0,1).applyQuaternion(garden.quaternion);
      wish460={start,serial:--serial460,direction,previous:direction,changeAt:Infinity,transition:-99,life:Infinity,age:0,r,lens:new T.Vector3().copy(garden.position).addScaledVector(front460,.2*r),face:Math.atan2(front460.x,front460.z)};}
    if(wish460.direction!==direction){wish460.previous=wish460.direction;wish460.direction=direction;wish460.transition=t;}
    wish460.age=t-start;living.paint(wish460,t,camera,presence,opening);return living.mesh.visible;
  }
  function tick(t,dt){
    if(!site){if(living)living.mesh.visible=false;return;}
    const [x,y,z,s]=site,dx=camera.position.x-x,dz=camera.position.z-z;
    const radial=hypot(dx,dz)/s,dy=(camera.position.y-y)/s-5.97;
    if(!opened)fade=max(0,fade-1.45*dt);
    if(fade<=0||radial>max(32,43/s)||Math.abs(dy)>24){close(true);return;}
    garden.updateMatrixWorld(true);
    garden.worldToLocal(local.copy(camera.position));
    const proximity=local.length(),face=local.z/max(.001,proximity);
    const age=max(0,t-start),u=reduceMotion?1:T.MathUtils.smoothstep(age,.29,1.87);
    const v=reduceMotion?1:T.MathUtils.smoothstep(t-change,0,1.2);
    pair.set(previous,direction,v,u);
    tone.copy(colours[previous]).lerp(colours[direction],v);
    look.set(local.x/max(.01,proximity),local.y/max(.01,proximity),0);
    let power=fade*T.MathUtils.smoothstep(proximity,.102,.57)*T.MathUtils.smoothstep(face,.03,.43);
    if(!roam.ready()&&!document.getElementById('journey').open)power=0;
    const moving=!reduceMotion&&direction!==previous&&v<1;
    motion.set(reduceMotion?0:t,moving?1:0,power);
    pulse.set(reduceMotion?8:age,reduceMotion?8:t-change,power,u);
    garden.visible=!live460(t,power*T.MathUtils.smoothstep(u,.02,.3),u)&&power>.002&&u>.002;
    lights.visible=power>.002;
    lights.material.uniforms.gain.value=.162*renderer.domElement.height*s;
    panel.hidden=!opened||!roam.ready()||roam.silent;
    if(site&&opened&&roam.ready()&&power<.001&&(proximity<.095||face<.025))close();
  }
  return {arrive,offer,engage,keyboard,tick,close,select,matches,
    advance:()=>select((direction+1)%10,simT),
    get viewing(){return opened;},get visible(){return garden.visible||!!living?.mesh.visible;},
    get state(){return {site:site?[site[0],site[1],site[2]]:null,opened,direction,phase:pair.w,power:motion.z};}};
})();
