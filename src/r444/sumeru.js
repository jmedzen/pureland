// T0360, 270a11: 又其國土無須彌山及金剛圍一切諸山，亦無大海、小海、溪渠、井谷。佛神力故，欲見則見。
// The land has no mountains. A visitor who wishes to see them does. Sumeru rises in four
// jewels, one to a side, inside its seven golden ranges, and leaves the plain level again.
TEXT.sumeru444={t:'又其國土無須彌山及金剛圍一切諸山，亦無大海、小海、溪渠、井谷。佛神力故，欲見則見。',s:'《佛說無量壽經》卷上',place:'欲見須彌'};
const sumeru444=wish442.add((()=>{
  const {T,motes,chime,smooth,flat}=mind441,STAY=38,PEAK=140,HIGH=345;
  const uni={...shared,uRise:{value:0},uShow:{value:0},uSun:{value:new T.Vector3(.35,.72,.6).normalize()}};
  const root=new T.Group();root.name='須彌山 · 欲見則見';root.visible=false;scene.add(root);
  const plan=a=>{const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));return 1/Math.pow(c**6+s**6,1/6);};
  // R452. T1558, 57b14: 妙高山王四寶為體，謂如次四面北、東、南、西，金、銀、吠琉璃、頗胝迦寶。
  // 59b26: 蘇迷盧山有四層級…此四層級從妙高山傍出圍繞盡其下半; 59c21: 山頂四角各有一峯。
  // Four terraces about the foot, each narrower than the one beneath; four corner peaks above.
  // The drawn-in waist between is ours.
  // Everything is set out in eights to a face, so the outline is one clear form.
  const LEDGE=[[1.7,0,.05],[1.42,.05,.097],[1.26,.097,.142],[1.15,.142,.185]];
  const waist=y=>.44+.6*Math.pow(Math.max(0,1-(y-.17)/.46),1.9)+.34*Math.pow(smooth(y,.56,.97),1.15);
  // R471, begun again: a mountain, not a model of one. Peak and ranges are carved the way water and
  // time carve stone. Ridges divide and divide again, cliffs stand in pleats over their own ledges,
  // and every small face is a cleft of jewel with light inside it.
  const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^h>>>13,1103515245);return ((h^h>>>16)>>>0)/4294967296;};
  function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;const a=x*x*(3-2*x),b=y*y*(3-2*y),c=z*z*(3-2*z),m=(p,q,k)=>p+(q-p)*k;
    return m(m(m(hash(X,Y,Z),hash(X+1,Y,Z),a),m(hash(X,Y+1,Z),hash(X+1,Y+1,Z),a),b),m(m(hash(X,Y,Z+1),hash(X+1,Y,Z+1),a),m(hash(X,Y+1,Z+1),hash(X+1,Y+1,Z+1),a),b),c);}
  // sharp crests, each octave cut only where the one before stands high
  function ridged(x,y,z,oct){let v=0,w=1,a=.5,sum=0;for(let i=0;i<oct;i++){let n=1-Math.abs(noise(x,y,z)*2-1);n=n*n*w;v+=n*a;sum+=a;w=Math.min(1,n*1.7);a*=.52;x=x*2.03+7.1;y=y*2.03+3.7;z=z*2.03+1.3;}return v/sum;}
  // R509. A few rows to a picture: the points, the faces, the way each face looks, and the mean of them.
  function* grid(nu,nv,wrap,fn){
    const p=new Float32Array(nu*nv*3),q=new Float32Array(nu*nv*4),n=new Float32Array(nu*nv*3),ix=new Uint32Array((nu-(wrap?0:1))*(nv-1)*6),some=Math.max(1,Math.round(5400/nu));let k=0;
    for(let j=0;j<nv;j++){for(let i=0;i<nu;i++){const [x,y,z,a,b,c,d]=fn(i/nu,j/(nv-1)),o=j*nu+i;p[3*o]=x;p[3*o+1]=y;p[3*o+2]=z;q[4*o]=a;q[4*o+1]=b;q[4*o+2]=c;q[4*o+3]=d;}if(j%some===some-1)yield;}
    const face=(a,b,c)=>{a*=3;b*=3;c*=3;const cx=p[c]-p[b],cy=p[c+1]-p[b+1],cz=p[c+2]-p[b+2],ax=p[a]-p[b],ay=p[a+1]-p[b+1],az=p[a+2]-p[b+2],x=cy*az-cz*ay,y=cz*ax-cx*az,z=cx*ay-cy*ax;
      for(const o of [a,b,c]){n[o]+=x;n[o+1]+=y;n[o+2]+=z;}};
    for(let j=0;j<nv-1;j++){for(let i=0;i<(wrap?nu:nu-1);i++){const a=j*nu+i,b=j*nu+(i+1)%nu,c=a+nu,d=b+nu;ix[k++]=a;ix[k++]=b;ix[k++]=c;ix[k++]=b;ix[k++]=d;ix[k++]=c;face(a,b,c);face(b,d,c);}if(j%(6*some)===0)yield;}
    for(let i=0;i<n.length;i+=3){const l=Math.hypot(n[i],n[i+1],n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l;}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('rock471',new T.BufferAttribute(q,4));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setIndex(new T.BufferAttribute(ix,1));return g;
  }
  function* peak(){
    // The outline from the sea to the summit: four ledges, the drawn-in waist, the wide top.
    const line=[],push=(r,y,cliff,n)=>line.push([r,y,cliff,n]);push(LEDGE[0][0]*1.04,-.03,1,0);
    LEDGE.forEach(([R,,y1],k)=>{push(R*1.0,y1,1,11);push((LEDGE[k+1]?LEDGE[k+1][0]*1.03:waist(.19)*1.16),y1+.004,0,4);});
    for(let i=1;i<=18;i++){const y=.19+.76*i/18;push(waist(y),y,1,LOW?4:6);}push(.8,.972,.4,2);push(.74,.985,0,2);push(.02,.985,0,3);
    const row=[];for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]];for(let j=0;j<b[3];j++){const f=(j+(i===1?0:1))/b[3];row.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,b[2]]);}}
    const nu=LOW?384:900;
    return yield* grid(nu,row.length,true,(u,v)=>{const [R,y,cliff]=row[Math.round(v*(row.length-1))],a=u*6.28319,s=Math.sin(a),c=Math.cos(a),up=y*HIGH,bend=noise(s*2.1+9,y*3.2,c*2.1)*1.1;
      const N=3.1,big=ridged(s*N+bend,y*1.0,c*N+4,2),pleat=ridged(s*8.5+bend*1.6,y*1.1+big*.6,c*8.5,LOW?2:4),chip=noise(s*46,y*52,c*46);
      // strata: the pleats step back a little at every bed of stone
      const bed=y*34+1.4*noise(s*5,y*4,c*5),step=(bed-Math.floor(bed)),shelf=Math.pow(step,3.5);
      const d=cliff*(.34*(big-.4)+.2*(pleat-.32)+.014*(chip-.5)-.022*shelf),square=Math.pow(plan(a),.55);
      const r=PEAK*square*(R+d*(y<.19?1.1:1.0+.35*y));
      return [s*r,up+(cliff?0:1.8*(noise(s*r*.09,3,c*r*.09)-.5))*(R>.03?1:0)+cliff*HIGH*.02*(pleat-.4)+(y>.9?HIGH*.075*smooth(y,.9,.972)*(R>.6?Math.max(0,1.3*big+.5*pleat-.42)*smooth(R,.6,.76):0):0),c*r,Math.max(0,Math.min(1,-.08+.75*pleat+.62*big)),y,shelf,cliff];});
  }
  // The seven golden ranges, T1558 57b: true ridges with spurs and gullies, each lower than the one within.
  function* ranges(){
    const nu=LOW?620:1500,nv=LOW?72:150,r0=246,r1=392;
    return yield* grid(nu,nv,true,(u,v)=>{const a=u*6.28319,s=Math.sin(a),c=Math.cos(a),r=r0+(r1-r0)*v,f=(r-262)/17,k=Math.max(0,Math.min(6,Math.round(f+.55*(noise(s*9,2,c*9)-.5)))),square=Math.pow(plan(a),.7);
      const crest=262+17*k+7*(noise(s*14,k*5.3,c*14)-.5),off=(r-crest)/9.6,H=76*Math.pow(.87,k);
      const summit=ridged(s*7.5+k*3.1,k*7.7,c*7.5,3),spur=ridged(s*24+off*.3,k*3+off*.3,c*24,LOW?2:4);
      const slope=Math.max(0,1-Math.pow(Math.abs(off),1.15)*.78),h=H*slope*(.42+.82*summit+(1.15-slope*.75)*.62*(spur-.4))+(v>.97?-14*(v-.97)/.03:0)-4;
      const x=r*square;return [s*x,h,c*x,Math.max(0,Math.min(1,spur*.95+slope*.2-.05)),h/98,k,summit];});
  }
  // what both stones share: clefts a few paces wide, each catching the light at its own tilt
  const CLEFT=`
    vec3 h471(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
    vec4 cleft471(vec3 p){vec3 i=floor(p),f=fract(p),best=vec3(0.);float d=9.,e=9.;
      for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(float(x),float(y),float(z)),o=h471(i+g),q=g+o*.8+.1-f;float r=dot(q,q);if(r<d){e=d;d=r;best=o;}else e=min(e,r);}
      return vec4(best,sqrt(e)-sqrt(d));}`;
  const jewel=new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`attribute vec4 rock471;uniform float uRise;varying vec3 w,o,p0,nn;varying vec4 rock;varying float cut;
      void main(){rock=rock471;nn=normalize(mat3(modelMatrix)*normal);p0=position;o=position/vec3(${PEAK}.,${HIGH}.,${PEAK}.);
        float mine=clamp(uRise*2.2-1.25*max(0.,o.y),0.,1.);mine=mine*mine*(3.-2.*mine);
        vec3 p=position;p.y-=${HIGH}.*.2*(1.-mine);p.xz*=.84+.16*mine;cut=mine;
        vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:`${aurum411}${CLEFT}
      uniform float uShow,uTime;uniform vec3 uSun;varying vec3 w,o,p0,nn;varying vec4 rock;varying float cut;
      vec3 sky(vec3 d){return mix(vec3(.62,1.02,1.5),vec3(.08,.34,1.),smoothstep(-.1,.75,d.y))+vec3(1.6,1.25,.8)*pow(max(0.,dot(d,uSun)),14.);}
      void main(){
        if(cut<.02)discard;
        vec3 n0=normalize(nn),v=normalize(cameraPosition-w);float dist=length(cameraPosition-w);if(dot(n0,v)<0.)n0=-n0;
        // two sizes of cleft; the smaller fades before it can shimmer
        vec4 big=cleft471(p0*vec3(.085,.045,.085)),small=cleft471(p0*vec3(.3,.17,.3)+7.);float fine=1.-smoothstep(260.,620.,dist);
        vec3 n=normalize(n0+(big.xyz-.5)*.34+(small.xyz-.5)*(.14+.5*fine));if(dot(n,v)<0.)n=normalize(n+v*.6);
        // North gold, east silver, south beryl, west crystal. The seams between them run crooked.
        float a=atan(o.x,o.z)+.22*(big.x-.5)+.12*sin(o.y*17.+big.y*3.);vec4 k=pow(max(vec4(cos(a),sin(a),-cos(a),-sin(a)),0.),vec4(5.));k/=dot(k,vec4(1.));
        float id=mix(.5+.35*sin(o.y*23.+3.*sin(a*7.)),.6*big.z+.4*small.z,.25+.6*fine);
        vec3 tint=k.x*mix(vec3(.72,.78,1.08),vec3(.92,.95,1.12),id)+k.y*mix(vec3(.02,.1,.86),vec3(.03,.4,1.16),id)+k.z*mix(vec3(.02,.6,.74),vec3(.2,.95,1.02),id)+k.w*mix(vec3(1.,.58,.05),vec3(1.2,.8,.16),id);
        float nv=clamp(dot(n,v),0.,.99999),rim=pow(1.-nv,4.),key=.5+.5*dot(n,uSun),wide=.5+.5*dot(n0,uSun),high=rock.x;
        // the gullies hold the purest colour, the crests are thin and let the day through. Nothing goes dark.
        vec3 pure=pow(max(tint,vec3(.015)),vec3(2.1))*.72+vec3(.03,.07,.24)*(1.-k.w)+vec3(.22,.16,.0)*k.w;
        vec3 col=mix(pure*(.8+.4*wide),mix(tint,vec3(1.),.14+.2*smoothstep(.6,1.,wide))*(.5+.85*key),clamp(smoothstep(.1,.8,high)*.55+1.7*(wide-.52),0.,1.));
        // the northern side is gold, and shines as gold
        col=mix(col,gold411(n,v,p0*.05,vec3(.86,.36,.035),.24,1.,1.,.004)*mix(vec3(.84,.44,.16),vec3(1.14,1.02,.82),clamp(smoothstep(.1,.8,high)*.6+1.5*(wide-.5),0.,1.)),k.w*.8);
        // light travelling inside the stone, seen by parallax through the face
        vec3 t=refract(-v,n,.68),q=p0*.02+t*1.9+id*6.;float veil=.5+.5*sin(q.y*1.7+q.x*2.3+2.*sin(q.z*1.3)),flash=pow(.50001+.5*sin(q.y*3.1-q.z*2.6+q.x*2.4),8.);
        col+=tint*(.08*veil+.26*flash*high);
        vec3 r=reflect(-v,n);col=mix(col,sky(r)*mix(vec3(1.),vec3(1.08,.86,.5),k.w),.06+.5*rim);col+=vec3(1.6,1.4,1.15)*pow(max(0.,dot(r,uSun)),40.)*.9;
        // sun grazing the crests, and a seam of gold at each bed of stone
        col+=mix(tint,vec3(1.2,1.05,.85),.62)*smoothstep(.62,.95,high)*wide*.42;
        float seam=smoothstep(.72,.98,rock.z)*rock.w*(1.-smoothstep(500.,900.,dist)*.4);col=mix(col,vec3(1.3,.86,.3)*(.6+.55*key),seam*.38);
        // the ledges: lapis lawns edged with light, where the four kings live
        col=mix(col,mix(tint,vec3(.5,1.15,.95),.45)*(.8+.3*key),(1.-smoothstep(.0,.5,rock.w))*.6);
        col+=(tint+vec3(1.,.8,.5))*pow(max(0.,1.-cut),2.)*1.6;
        col+=tint*pow(max(0.,sin(o.y*9.-uTime*.55)),14.)*.3;
        gl_FragColor=vec4(col,(.93+.07*rim)*uShow*smoothstep(.02,.2,cut));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const metal=new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.DoubleSide,
    vertexShader:`attribute vec3 tint444;uniform float uRise;varying vec3 w,tint,nn;
      void main(){tint=tint444;nn=normalize(mat3(modelMatrix)*normal);vec3 p=position;float far=length(p.xz)/76.,k=clamp((uRise-.76-.1*far)*8.,0.,1.);k=k*k*(3.-2.*k);
        p.y=mix(${HIGH}.*.95,p.y,k);vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=k>0.?projectionMatrix*viewMatrix*q:vec4(2.,2.,2.,1.);}`,
    fragmentShader:`${aurum411}
      uniform float uShow;uniform vec3 uSun;varying vec3 w,tint,nn;
      void main(){
        vec3 n=normalize(nn),v=normalize(cameraPosition-w);if(dot(n,v)<0.)n=-n;
        float key=.5+.5*dot(n,uSun),rim=pow(1.-clamp(dot(n,v),0.,.99999),3.);vec3 r=reflect(-v,n);
        vec3 col=tint*(.62+.62*key)+vec3(1.3,1.1,.8)*pow(max(0.,dot(r,uSun)),20.)*.5+vec3(.3,.6,1.)*rim*.25;
        if(tint.r>1.02)col=gold411(n,v,w*.02,vec3(.86,.34,.032),.26,.9,1.,.004)*1.12;
        gl_FragColor=vec4(col,uShow);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const range=new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`attribute vec4 rock471;uniform float uRise;varying vec3 w,nn,p0;varying vec4 rock;varying float cut;
      void main(){rock=rock471;p0=position;nn=normalize(mat3(modelMatrix)*normal);
        float k=clamp(uRise*3.2-1.1-rock.z*.17,0.,1.);k=k*k*(3.-2.*k);cut=k;vec3 p=position;p.y=mix(-14.,p.y,k);
        vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=k>0.?projectionMatrix*viewMatrix*q:vec4(2.,2.,2.,1.);}`,
    fragmentShader:`${aurum411}${CLEFT}
      uniform float uShow,uTime;uniform vec3 uSun;varying vec3 w,nn,p0;varying vec4 rock;varying float cut;
      void main(){
        vec3 n0=normalize(nn),v=normalize(cameraPosition-w);if(dot(n0,v)<0.)n0=-n0;float dist=length(cameraPosition-w);
        vec4 c=cleft471(p0*vec3(.16,.1,.16)),d=cleft471(p0*vec3(.5,.34,.5)+3.);float fine=1.-smoothstep(160.,420.,dist);
        vec3 n=normalize(n0+(c.xyz-.5)*.07+(d.xyz-.5)*(.05+.4*fine));if(dot(n,v)<0.)n=normalize(n+v*.6);
        float key=.5+.5*dot(n,uSun),wide=.5+.5*dot(n0,uSun),high=rock.x;vec3 r=reflect(-v,n);
        vec3 col=gold411(n,v,w*.05,vec3(.86,.34,.032),.2,1.,1.,.004)*(.6+.72*key);
        // red gold deep in the gullies, pale gold where a crest meets the sun
        col=mix(col*vec3(.86,.45,.2)+vec3(.2,.055,.0),col,smoothstep(.12,.66,high*.75+wide*.35-.1));
        col+=vec3(1.45,1.08,.45)*smoothstep(.5,.95,high)*wide*.36+vec3(1.6,1.3,.75)*pow(max(0.,dot(r,uSun)),26.)*.8;
        col+=vec3(1.,.8,.5)*pow(max(0.,1.-cut),2.)*1.3;
        gl_FragColor=vec4(col,uShow*smoothstep(0.,.1,cut));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  // T1558, 59b25: the four kings and their people live on the terraces.
  function* dwellings(){
    const list=[];for(const [k,[R,,y]] of LEDGE.entries()){yield;const {tower,done}=mind441.pagodas(HIGH*y,4),n=[32,24,24,16][k];
      for(let i=0;i<n;i++){const a=(i+.5)/n*6.28319,c=Math.abs(Math.sin(2*a))<.35?1:0,r=PEAK*R*.905*Math.pow(plan(a),.82);tower(Math.sin(a)*r,Math.cos(a)*r,[5.6,5,4.6,4][k]*(c?1.3:1),c?4:2,i%2?[.04,.62,.56]:[.12,.38,.95],[.9,.09,.12],.1);}
      list.push(done('tint444'));}
    return list;
  }
  // The city of the Thirty-three on the summit: tiered towers with upturned eaves about a great hall.
  function city(){
    const {tower,done}=mind441.pagodas(HIGH*.985,LOW?8:16),teal=[.04,.62,.56],rose=[1,.4,.5];
    tower(0,0,33,6,teal);
    for(const [x,z] of [[1,1],[1,-1],[-1,1],[-1,-1]])tower(x*50,z*50,16,5,teal);
    for(const i of [-1,0,1])for(const q of [-1,1]){tower(i*21,q*54,9,i?3:5,i?rose:teal);tower(q*54,i*21,9,i?3:5,i?rose:teal);}
    return done('tint444');
  }
  const house=metal.clone();house.uniforms=uni;house.vertexShader=metal.vertexShader.replace(/float far=[^;]*;/,`float k=clamp((uRise*2.2-1.3*position.y/${HIGH}.-.98)*4.,0.,1.);`).replace(/k=k\*k[^;]*;/,'k=k*k*(3.-2.*k);').replace(/p.y=mix[^;]*;/,`p.y-=14.*(1.-k);`).replace('float far=length(p.xz)/76.,','');
  let ready=false,at=-1e3,end=-1e3,tolled=0,facing=0;let work=null;
  // Carving takes a moment. It is done a piece at a frame, before the mountain is seen to rise.
  function* build(){
    ready=true;
    const add=(g,m,order,name)=>{const o=new T.Mesh(g,m);o.renderOrder=order;o.frustumCulled=false;o.name=name;root.add(o);return o;};
    const sea=add(new T.RingGeometry(240,450,LOW?64:128,1),new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,
      vertexShader:'varying vec3 w;varying vec2 p;void main(){p=position.xy;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader:`uniform float uTime,uShow,uRise;varying vec3 w;varying vec2 p;
        void main(){float r=length(p),v=clamp((cameraPosition.y-w.y)/length(cameraPosition-w),0.,1.);
          float s=sin(p.x*.55+uTime*.7)*sin(p.y*.61-uTime*.6)+sin((p.x+p.y)*.23+uTime*.4);
          vec3 c=mix(vec3(.55,1.05,1.5),vec3(.03,.42,1.05),smoothstep(0.,.3,v))+vec3(.9,.85,.6)*pow(max(0.,s*.5),6.);
          gl_FragColor=vec4(c,smoothstep(240.,255.,r)*(1.-smoothstep(415.,450.,r))*smoothstep(0.,.35,uRise)*uShow*.78);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}),-4.2,'香水海');
    sea.rotation.x=-Math.PI/2;sea.position.y=.6;yield;
    add(yield* peak(),jewel,-4,'四寶所成');yield;add(yield* ranges(),range,-4.1,'七金山');yield;
    for(const g of yield* dwellings())add(g,house,-3.95,'四王天宮');yield;add(city(),metal,-3.9,'忉利天宮');
  }
  let whole=false;
  function make(){return whole||(whole=(work??=build()).next().done);}
  function call(t){
    if(!ready)make();
    if(t<end&&t>at){end=Math.max(end,t+STAY);return true;}
    // Where the visitor is looking, but never behind the three holy ones in the west.
    let a=Math.atan2(-Math.sin(player.yaw),-Math.cos(player.yaw));const west=Math.PI,off=((a-west+3*Math.PI)%(2*Math.PI))-Math.PI,limit=1.22;
    if(Math.abs(off)<limit)a=west+(off<0?-limit:limit);
    facing=a;root.position.set(player.x+Math.sin(a)*575,-2,player.z+Math.cos(a)*575);root.rotation.y=a-.52;
    at=t;end=t+12+STAY;tolled=0;
    return true;
  }
  function update(t){
    if(!ready||t>end+7){root.visible=false;return;}
    if(!whole){for(let i=0;i<8&&!make();i++);at=t;end=Math.max(end,t+12+STAY);root.visible=false;return;}
    const age=t-at,leave=smooth(t,end,end+6.5);root.visible=age>0;
    uni.uRise.value=(reduceMotion?1:smooth(age,.2,10.5))*(1-leave);uni.uShow.value=smooth(age,0,1.6)*(1-smooth(t,end+4.6,end+6.8));
    if(age>tolled*1.55&&tolled<7){chime([0,2,4,5,7,8,9][tolled],.62,player.x+Math.sin(facing)*8,player.z+Math.cos(facing)*8);tolled++;
      for(let i=0;i<(LOW?6:16);i++){const b=Math.random()*6.283,r=210+Math.random()*180;motes.one(t+Math.random(),root.position.x+Math.sin(b)*r,2,root.position.z+Math.cos(b)*r,0,16+Math.random()*24,0,2.6,6.5,[0,2,3,1][i%4]);}}
  }
  return {key:'sumeru',char:'山',name:'欲見須彌',colour:'#2f7fd8',text:'sumeru444',call,make,update,root,get at(){return at;},
    clear(){end=-1e3;root.visible=false;},
    stop:{key:'mindSumeru',name:'欲見須彌',desc:'無山之國，欲見則見',x:58,z:-56,floor:0,yaw:-Math.PI/2-.12,pitch:.27}};
})());
mind441.add(sumeru444);
