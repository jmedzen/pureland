// Full relief on both sides. The close corollas have closed, softly bevelled
// petals, a folded underside, a boss and two whorls of gold-tipped filaments.
// The three mesh densities share their silhouette and tint at all distances.
function corolla404(T,kind,lod){
  const {V,P,PI,tau,sin,cos,grid,ellipsoid,sweep,bead,geometry}=atelier404(T);
  const fine=lod===0,far=lod===2,n=kind?7:6;
  const ivory='ffeabf',honey='ffc44e';
  const lengths=kind?[1,.741,.48]:[1,.758,.445];
  const widths=kind?[.247,.204,.122]:[.307,.247,.139];
  for(let row=0;row<3;row++){
    const steps=far?(row===2?2:3):fine?11:6;
    for(let i=0;i<n;i++){
      const q=i*tau/n+row*.537*tau/n;
      const seed=1.732*i+.721*row;
      const length=lengths[row]*(1+.026*cos(seed)),width=widths[row]*(1+.047*sin(seed));
      // Half-elliptical cross section, round on the fillet and thin at the lip.
      // One profile parameter is used for the enamel and the engraved veins.
      grid(fine?16:far?2:4,steps,(u,t)=>{
        const x=fine?-sin(u*tau):u*2-1;
        const a=x*x,v=sin(PI*t);
        const w=width*(.018+Math.pow(v,kind?.81:.539)*(.747+.533*t));
        const tip=kind?.071*t*t*t*(1-a):.039*t*t*t*a;
        const anchor=.078+row*.031;
        const r=anchor+(length-anchor)*t+tip-.145*a*t*w;
        const d=w*x+.016*sin(PI*t)*cos(seed);
        const yaw=q+(.096+.035*sin(seed))*t;
        const h=.04+row*.052+t*(.221+row*.091)+(.069+.021*row)*v;
        const curl=kind?.184*t**5:.072*t**4;
        const flute=.018*v*(cos(PI*x*2.7)*.43+sin(PI*x*1.8+seed)*.58);
        const y=h-curl+.537*a*w+flute+.027*v*sin(seed)+
          (fine?(.003+.023*v)*cos(u*tau):0);
        return [V(sin(yaw)*r+cos(yaw)*d,y,cos(yaw)*r-sin(yaw)*d),ivory,row,fine?-v-.0001:v,x,t];
      },fine);
    }
  }
  // The chalice is visible from the ground. Small auric leaves open outward
  // from a faceted pearl. The same heart can be seen between the upper petals.
  ellipsoid(V(0,.034),.194,.126,honey,3,fine?18:8,fine?9:4);
  ellipsoid(V(0,.293),.117,.093,ivory,4,fine?18:8,fine?9:4);
  if(!far){
    for(let i=0;i<n;i++){
      const a=(i+.5)*tau/n;
      grid(fine?6:2,fine?7:3,(u,t)=>{
        const x=2*u-1,b=sin(t*PI),r=.037+.424*t;
        return [P(a+x*b*.433,r,-.064+.137*t-.071*b+.042*x*x*b),ivory,5,b,x,t];
      });
      const arc=fine?ellipsoid:bead;
      arc(P(a,.112,-.073),.022,.031,ivory,4,7,4);
    }
    if(fine){
      sweep(t=>P(t*tau,.112,.276),.067,honey,3,36,8);
      for(let i=0;i<3*n;i++){
        const a=i*tau/(3*n);
        ellipsoid(P(a,.157,.331),.024,.03,ivory,4,6,4);
        ellipsoid(P(a,.165,.015),.022,.036,honey,3,6,4);
      }
    }
    for(let i=0;i<n*2;i++){
      const a=i*PI/n,up=.245+.059*(i%2)+.016*cos(i*1.844);
      const line=t=>P(a+.17*sin(t*PI),.084+.021*t+.107*t*t,.202+up*(1.44*t-.44*t*t));
      if(fine){
        sweep(line,t=>.012-.005*t,ivory,3,5,5);
        ellipsoid(line(1),.025,.039,honey,3,7,5);
        ellipsoid(P(a,.1,.362),.018,.033,ivory,3,6,3);
      }else bead(line(1),.033,.043,honey,3);
    }
  }
  const g=geometry();
  g.deleteAttribute('jewel');
  return g;
}

function flowerLight404(T,day){
  const {uAtlas403,uSun403,uDepth403,uPixel403}=day.uniforms;
  const uniforms={uAtlas403,uSun403,uDepth403,uPixel403,airTime:{value:0}};
  const m=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,transparent:true,depthWrite:true,
    vertexShader:`
      uniform float airTime;
      attribute vec3 settling;
      attribute float finish,flex;
      varying vec3 wp,wn,petal,hue;
      varying vec3 life;
      void main(){
        // The fine lip flexes around a stationary midrib in the passing wind.
        vec3 p=position;
        p.y+=abs(flex)*uv.x*uv.x*.023*sin(airTime*1.32+settling.z+dot(p.xz,vec2(3.,2.)));
        wp=(instanceMatrix*vec4(p,1.)).xyz;
        wn=normalize(mat3(instanceMatrix)*normal);
        petal=vec3(uv,finish);hue=instanceColor;
        life=vec3(settling.xy,flex);
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:atmosphere404+`
      varying vec3 wp,wn,petal,hue;
      varying vec3 life;
      uniform highp sampler2DShadow uDepth403;
      uniform mat4 uAtlas403;
      uniform float uPixel403;
      float sunlight(vec3 w){
        vec3 q=(uAtlas403*vec4(w,1.)).xyz*.5+.5;
        float edge=max(abs(q.x-.5),abs(q.y-.5));
        if(edge>.498||q.z<=0.||q.z>=1.)return 1.;
        q.z-=.000052;
        vec3 d=vec3(1.36*uPixel403,.62*uPixel403,0.);
        float sun=.48*texture(uDepth403,q)+.26*(texture(uDepth403,q+d)+texture(uDepth403,q-d));
        return mix(sun,1.,smoothstep(.399,.49,edge));
      }
      float shine(vec3 N,vec3 V,vec3 L,float power){
        return pow(max(dot(N,normalize(V+L)),0.),power);
      }
      void main(){
        // The near whorls are closed. Reject the inner wall so the crystal
        // does not accumulate several unrelated opacity values across a seam.
        if(life.z<0.&&!gl_FrontFacing)discard;
        vec3 N=normalize(wn),V=normalize(cameraPosition-wp);
        if(dot(N,V)<0.)N=-N;
        float sun=sunlight(wp),nl=dot(N,uSun403);
        float edge=1.-abs(dot(N,V)),rim=edge*edge*edge;
        vec3 R=reflect(-V,N);
        vec3 sky=vault404(R),key=vec3(1.,.76,.374),pearl=vec3(1.,.91,.704);
        vec3 light=normalize(vec3(.545,.697,.44));
        float f=shine(N,V,uSun403,107.)*sun;
        float spec=shine(N,V,light,62.);
        float forward=pow(max(dot(-V,uSun403),.0),3.)*sun;
        float x=abs(petal.x),t=petal.y,kind=petal.z;
        float dissolve=life.y;
        vec3 c;
        float alpha=1.,distanceFromHeart=.01;
        if(abs(kind-3.)<.4||abs(kind-4.)<.4){
          vec3 base=kind<3.5?vec3(1.05,.478,.049):pearl;
          c=base*(.516+.996*max(nl,.0)*sun+.423*rim+.309*N.y)+sky*base*.305;
          c+=key*f*4.7+pearl*spec*1.84;
        }else{
          // Warm transmitted core, champagne ridges and a saturated body.
          // Screen derivatives stop the fine lines shimmering in flight.
          bool below=kind>4.5;
          float band=below?.0:kind;
          float wave=x*(17.-3.5*t)+1.07*t;
          float etched=(.5+.5*cos(wave))*max(0.,1.-fwidth(wave)*.271);
          float flute=pow(etched,5.)*(1.-t*.86);
          float border=smoothstep(.842,.99,x);
          float vein=1.-smoothstep(.009,.033+min(.055,fwidth(x)),x);
          float root=1.-smoothstep(.05,.62,t);
          vec3 base=mix(hue,vec3(1.08,.311,.047),.344*root);
          float glow=smoothstep(.74,1.,t);
          base=mix(base,pearl,.091*glow+.102*border+.047*flute);
          float fill=max(.0,dot(N,light));
          float ao=.533+.42*smoothstep(.14,.91,t)+.072*band;
          float diffuse=ao*(.48+.441*fill+.77*max(nl,0.)*sun);
          float transmit=(.261*max(-nl,0.)*sun+.474*forward)*(.48+.47*t);
          c=base*(diffuse+transmit+rim*.404);
          c+=sqrt(base)*(.129*glow+.167*flute+.114*vein+.152*rim);
          c+=sky*(.015+.124*rim)+pearl*(1.82*f+.641*spec);
          c+=key*(.74*border+.336*vein*root)*(.57+sun*.61);
          if(below)c=mix(c,key*(.31+sun*.49)+.316*hue,.30+border*.63);
          alpha=.974-.09*glow-.054*border+.076*rim;
          distanceFromHeart=below?.36*t:(1.-.21*band)*t;
        }
        // Fade in from each edge towards the pearl. No ground sprites, no
        // retained particles. Even the last glowing anther disappears.
        float melt=smoothstep(.467,1.,dissolve*1.21+.46*distanceFromHeart);
        c+=melt*(.92*key+.42*sqrt(hue));
        alpha*=life.x*(1.-melt);
        if(alpha<.016)discard;
        gl_FragColor=vec4(c,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  m.forceSinglePass=true;
  return m;
}
