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
  function peak(){
    const p=[],body=[],edge=[],ix=[],M=32;let id=1; // edge: 0 and 1 on alternate ridges, so the shader can draw them
    const at=(a,r,y,k,side=a)=>{p.push(Math.sin(a)*r,y*HIGH,Math.cos(a)*r);body.push(side,k,id);edge.push(p.length/3%2,0,0);return p.length/3-1;};
    const strip=(A,B)=>{for(let i=0;i<A.length;i++){const j=(i+1)%A.length;ix.push(A[i],A[j],B[i],A[j],B[j],B[i]);}};
    const ring=(R,y,k,amp,half=0,n=M*2)=>Array.from({length:n},(_,i)=>{const a=(i+half)/n*6.28319;return at(a,PEAK*R*Math.pow(plan(a),.82)*(1+(i%2?-amp:amp)),y,k);});
    // terraces with folded walls
    for(const [R,y0,y1] of LEDGE){const h=y1-y0;const a=ring(R*1.035,y0-.02,.1,.012),b=ring(R*1.0,y0+h*.4,.55,.014),c=ring(R*.985,y0+h*.86,.95,.01),d=ring(R*1.02,y0+h*.9,1,.004),e=ring(R*1.02,y1,1,.004),f=ring(R*.8,y1,.8,0);
      strip(a,b);strip(b,c);strip(c,d);strip(d,e);strip(e,f);id++;}
    // the heart of the mountain, seen only between the columns
    let last=null;const ROWS=LOW?6:10;
    for(let i=0;i<=ROWS;i++){const f=i/ROWS,y=.17+.775*f,row=ring(waist(y)*.93,y,.12+.6*f,.02,i%2);if(last)strip(last,row);last=row;}
    const lip=ring(.79,.965,1,.05),flat0=ring(.77,.985,1,.05),mid=ring(.2,.985,.7,0);strip(last,lip);strip(lip,flat0);strip(flat0,mid);id++;
    // columns of crystal in answering pairs, tallest at the middle of every face
    function column(a,r,y,len,w,lean){
      const S=6,O=[Math.sin(a)*r,y*HIGH,Math.cos(a)*r],o=[Math.sin(a),Math.cos(a)],base=p.length/3;
      const put=(u,h,v,k)=>{const x=lean*h/len+u;p.push(O[0]+o[0]*x-o[1]*v,O[1]+h,O[2]+o[1]*x+o[0]*v);body.push(a,k,id);edge.push(e,1,Math.sin(id*2.4));};let e=0;
      for(const [h,q] of [[0,1],[.8,.86]])for(let i=0;i<S;i++){const b=(i+.5)/S*6.28319;e=i%2;put(Math.sin(b)*q*w,h*len,Math.cos(b)*q*w,.1+h*.75);}
      e=.5;put(0,len,0,1);for(let i=0;i<S;i++){const j=(i+1)%S;ix.push(base+i,base+j,base+S+i,base+j,base+S+j,base+S+i,base+S+i,base+S+j,base+2*S);}id++;
    }
    const ranks=LOW?5:6;
    for(let k=0;k<ranks;k++){const f=k/(ranks-1),y=.165+.6*f,n=16,r0=waist(y);
      for(let i=0;i<n;i++){const a=(i+(k%2?0:.5))/n*6.28319,mid=.5+.5*Math.cos(4*a),high=(.235+.13*mid)*(1-.2*f)*(LOW?1.12:1)*(i%2?.9:1),square=Math.pow(plan(a),.82);
        column(a,PEAK*r0*square*(1+.03*mid),y,HIGH*high,PEAK*r0*square*6.28319/n*(.61+.06*mid),PEAK*(waist(Math.min(.97,y+high))-r0)*square+5+7*f);}}
    // a crown of points about the summit, and the four corner peaks
    for(let i=0;i<M;i++){const a=(i+.5)/M*6.28319,c=Math.pow(Math.abs(Math.sin(2*a)),18);column(a,PEAK*.735*Math.pow(plan(a),.82),.93,HIGH*(.07+.025*(i%2)+.13*c),PEAK*(.07+.03*c),5+5*c);}
    return flat(p,[['body444',body],['edge444',edge]],ix);
  }
  // The seven golden ranges. R461: wrought gold. As in the old paintings of Sumeru, each range is a
  // row of ogee summits, one before the next, with chased contours and a jewel at the heart.
  // Outward each range is lower than the one within. The pattern of the chasing is ours.
  function ranges(){
    const p=[],face=[],info=[],ix=[],U=LOW?4:6,V=LOW?6:8;
    const wide=v=>Math.pow(Math.max(0,1-Math.pow(v,1.7)),.72)*(1+.42*v*(1-v))+.0*v;
    const summit=(k,a,r,H,W,tone)=>{const base=p.length/3,o=[Math.sin(a),Math.cos(a)];
      for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const u=i/U*2-1,v=1-Math.pow(1-j/V,1.35),w=wide(v)*W;
        const x=u*w,out=r+W*.42*(1-u*u)*(1-.75*v)-W*.2*v*v+W*.26*Math.pow(v,4);
        p.push(o[0]*out+o[1]*x,H*v-5,o[1]*out-o[0]*x);face.push(u,v,wide(v));info.push(k,tone,W);}
      for(let j=0;j<V;j++)for(let i=0;i<U;i++){const b=base+j*(U+1)+i;ix.push(b,b+1,b+U+1,b+1,b+U+2,b+U+1);}};
    for(let k=0;k<7;k++){const R=262+k*17,H=96*Math.pow(.88,k),W=H*.5,n=4*Math.round(6.28319*R/(W*1.62)/4),gap=6.28319/n;
      for(let i=0;i<n;i++)for(const [shift,f,push] of [[0,1,0],[.5,.72,5]]){
        const a=(i+shift)*gap;summit(k,a,R*Math.pow(plan(a),.8)+push,H*f*(shift?1:1+.13*((i+k)%2)),W*(shift?.86:1),(i*3+shift*4+k)%4);}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('face461',new T.Float32BufferAttribute(face,3));g.setAttribute('info461',new T.Float32BufferAttribute(info,3));g.setIndex(ix);g.computeVertexNormals();return g;
  }
  const jewel=new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.FrontSide,
    vertexShader:`attribute vec3 body444,edge444;uniform float uRise;varying vec3 w,o,b,nn,g;varying float cut;
      void main(){b=body444;g=edge444;nn=normalize(mat3(modelMatrix)*normal);o=position/vec3(${PEAK}.,${HIGH}.,${PEAK}.);
        // Each prism grows out of the one below it, the outer ranges after the foot has formed.
        float mine=clamp(uRise*2.2-1.3*max(0.,o.y-b.y*.06),0.,1.);mine=mine*mine*(3.-2.*mine);
        vec3 p=position;p.y-=${HIGH}.*.16*(1.-mine);p.xz*=.86+.14*mine;cut=mine;
        vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:`uniform float uShow,uTime;uniform vec3 uSun;varying vec3 w,o,b,nn,g;varying float cut;
      float h(float n){return fract(sin(n*12.71)*4375.85);}
      vec3 sky(vec3 d){return mix(vec3(.7,1.12,1.55),vec3(.08,.34,1.),smoothstep(-.1,.75,d.y))+vec3(1.5,1.15,.7)*pow(max(0.,dot(d,uSun)),10.);}
      void main(){
        if(cut<.02)discard;
        vec3 n=normalize(nn),v=normalize(cameraPosition-w);if(dot(n,v)<0.)n=-n;
        // North gold, east silver, south beryl, west crystal.
        float a=b.x;vec4 k=pow(max(vec4(cos(a),sin(a),-cos(a),-sin(a)),0.),vec4(3.2));k/=dot(k,vec4(1.));
        float id=.5+.35*sin(b.z*2.4);
        vec3 tint=k.x*mix(vec3(.74,.76,.98),vec3(.6,.74,1.05),id)+k.y*mix(vec3(.04,.16,1.),vec3(.02,.44,1.1),id)+k.z*mix(vec3(.03,.62,.82),vec3(.16,.84,.98),id)+k.w*mix(vec3(1.,.54,.03),vec3(1.12,.76,.1),id);
        float nv=clamp(dot(n,v),0.,.99999),rim=pow(1.-nv,3.),key=.5+.5*dot(n,uSun);
        vec3 deep=pow(max(tint,vec3(.02)),vec3(1.5)),r=reflect(-v,n);
        // Light enters at the point and pools toward the foot of each prism.
        vec3 col=mix(deep*1.02,tint*1.22,smoothstep(.15,.95,key))*mix(1.,.5+.72*b.y+.13*g.z,g.y);
        // the shaded sides stay bright and turn purer
        col=mix(col,deep*1.25+vec3(.02,.03,.12),(1.-key)*.55);
        // Planes inside the stone, seen by parallax through the face.
        vec3 t=refract(-v,n,.66),q=w*.036+t*1.5+id*9.;
        float veil=.5+.5*sin(q.y*1.2+q.x*1.9+2.2*sin(q.z*1.1)),flash=pow(.50001+.5*sin(q.y*2.9-q.z*2.3+q.x*2.1),7.);
        col+=tint*(.22*veil+.42*flash)*(.5+.5*b.y);
        col+=sky(r)*(.07+.8*rim)*mix(vec3(1.),vec3(1.,.8,.4),k.w)+vec3(1.5,1.3,1.)*pow(max(0.,dot(r,uSun)),38.);
        col+=mix(tint,vec3(1.,.95,.8),.6)*smoothstep(.86,1.,b.y)*.45*g.y;
        float ew=fwidth(g.x),ridge=(1.-smoothstep(.03,.05+ew,min(g.x,1.-g.x)))*(1.-smoothstep(.3,.9,ew))*step(b.y,.72);
        col+=mix(tint,vec3(1.,.98,.92),.7)*ridge*.5;
        // light wells up from within, where each rank springs from the one below
        col+=mix(tint,vec3(1.1,.9,.55),.35)*(1.-smoothstep(.1,.34,b.y))*g.y*.5;
        col+=(tint+vec3(1.,.8,.5))*pow(max(0.,1.-cut),2.)*1.6;
        col+=tint*pow(max(0.,sin(o.y*9.-uTime*.55)),14.)*.45;
        gl_FragColor=vec4(col,(.84+.16*rim)*uShow*smoothstep(.02,.2,cut));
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
    vertexShader:`attribute vec3 face461,info461;uniform float uRise;varying vec3 w,nn,f,b,tx;varying float cut;
      void main(){f=face461;b=info461;nn=normalize(mat3(modelMatrix)*normal);tx=normalize(mat3(modelMatrix)*vec3(position.z,0.,-position.x));
        float k=clamp(uRise*3.2-1.1-b.x*.17,0.,1.);k=k*k*(3.-2.*k);cut=k;vec3 p=position;p.y-=110.*(1.-k);
        vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=k>0.?projectionMatrix*viewMatrix*q:vec4(2.,2.,2.,1.);}`,
    fragmentShader:`${aurum411}
      uniform float uShow,uTime;uniform vec3 uSun;varying vec3 w,nn,f,b,tx;varying float cut;
      float groove(float d,float at,float t){float q=(d-at)/t;return exp(-q*q);}
      float rim461(vec2 p){return (1.-abs(p.x))*max(f.z,.02);}
      // height of the chasing: contours that follow the edge, then flutes that rise to the point
      float chase(vec2 p){float edge=rim461(p);
        float h=-groove(edge,.15,.03)-.7*groove(edge,.27,.02),in0=smoothstep(.3,.4,edge),fan=abs(fract(p.x*2.5+.5)-.5)*2.;
        return h+in0*(.9*smoothstep(0.,.7,fan)-.45)*(1.-smoothstep(.5,.8,p.y))+.7*smoothstep(0.,.12,edge);}
      void main(){
        vec3 n=normalize(nn),v=normalize(cameraPosition-w);if(dot(n,v)<0.)n=-n;
        vec2 p=f.xy;float edge=rim461(p),fine=1.-smoothstep(.05,.2,fwidth(edge)),h=chase(p),s=.012;
        vec2 dh=vec2(chase(p+vec2(s,0.))-chase(p-vec2(s,0.)),chase(p+vec2(0.,s))-chase(p-vec2(0.,s)))/(2.*s);
        n=normalize(n-(normalize(tx)*dh.x/max(f.z,.25)+vec3(0.,1.,0.)*dh.y*.44)*.085*fine);
        vec3 r=reflect(-v,n);float key=.5+.5*dot(n,uSun);
        vec3 col=gold411(n,v,w*.05,vec3(.86,.36,.03),.2,1.,1.,.004)*(.8+.34*key);
        // pale where it is lifted toward the light, warm red gold in the cuts and at the foot
        col=mix(col,col*vec3(1.,.72,.5),(.5-.5*clamp(h*1.4,-1.,1.))*.75*fine);
        col+=vec3(1.5,1.2,.55)*(pow(max(0.,dot(r,uSun)),14.)*.8+groove(edge,.035,.03)*.45*fine)+vec3(1.3,.95,.3)*smoothstep(.55,1.,f.y)*.22;
        
        // warm where one summit stands before the next, clear toward the points
        col*=mix(vec3(.8,.42,.14),vec3(1.02,.84,.5),smoothstep(.02,.66,f.y));
        col=mix(col,vec3(1.25,.9,.36),(6.-b.x)/6.*.2);col+=vec3(1.,.8,.5)*pow(max(0.,1.-cut),2.)*1.3;
        gl_FragColor=vec4(col,uShow*.97);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  // T1558, 59b25: the four kings and their people live on the terraces.
  function dwellings(){
    const list=[];LEDGE.forEach(([R,,y],k)=>{const {tower,done}=mind441.pagodas(HIGH*y,4),n=[32,24,24,16][k];
      for(let i=0;i<n;i++){const a=(i+.5)/n*6.28319,c=Math.abs(Math.sin(2*a))<.35?1:0,r=PEAK*R*.905*Math.pow(plan(a),.82);tower(Math.sin(a)*r,Math.cos(a)*r,[5.6,5,4.6,4][k]*(c?1.3:1),c?4:2,i%2?[.04,.62,.56]:[.12,.38,.95],[.9,.09,.12],.1);}
      list.push(done('tint444'));});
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
  let ready=false,at=-1e3,end=-1e3,tolled=0,facing=0;
  function build(){
    ready=true;
    const add=(g,m,order,name)=>{const o=new T.Mesh(g,m);o.renderOrder=order;o.frustumCulled=false;o.name=name;root.add(o);return o;};
    add(peak(),jewel,-4,'四寶所成');add(ranges(),range,-4.1,'七金山');for(const g of dwellings())add(g,house,-3.95,'四王天宮');add(city(),metal,-3.9,'忉利天宮');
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
    sea.rotation.x=-Math.PI/2;sea.position.y=.6;
  }
  function call(t){
    if(!ready)build();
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
    const age=t-at,leave=smooth(t,end,end+6.5);root.visible=age>0;
    uni.uRise.value=(reduceMotion?1:smooth(age,.2,10.5))*(1-leave);uni.uShow.value=smooth(age,0,1.6)*(1-smooth(t,end+4.6,end+6.8));
    if(age>tolled*1.55&&tolled<7){chime([0,2,4,5,7,8,9][tolled],.62,player.x+Math.sin(facing)*8,player.z+Math.cos(facing)*8);tolled++;
      for(let i=0;i<(LOW?6:16);i++){const b=Math.random()*6.283,r=210+Math.random()*180;motes.one(t+Math.random(),root.position.x+Math.sin(b)*r,2,root.position.z+Math.cos(b)*r,0,16+Math.random()*24,0,2.6,6.5,[0,2,3,1][i%4]);}}
  }
  return {key:'sumeru',char:'山',name:'欲見須彌',colour:'#2f7fd8',text:'sumeru444',call,update,root,get at(){return at;},
    clear(){end=-1e3;root.visible=false;},
    stop:{key:'mindSumeru',name:'欲見須彌',desc:'無山之國，欲見則見',x:58,z:-56,floor:0,yaw:-Math.PI/2-.12,pitch:.27}};
})());
mind441.add(sumeru444);
