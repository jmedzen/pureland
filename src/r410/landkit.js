// 蓋中佛國. Everything seen under an opened canopy is a true model standing
// in its own space: this file holds its light and its one shared material.
// Geometry is borrowed from the garden itself, so no model is stored twice.
const landKit410=(()=>{
  const T=THREE;
  const uniforms={
    time410:{value:0},flip410:{value:1},
    sun410:{value:new T.Vector3(-.52,.60,.61).normalize()},
    key410:{value:new T.Color(2.55,2.26,1.80)},
    zenith410:{value:new T.Color()},middle410:{value:new T.Color()},horizon410:{value:new T.Color()},
    glow410:{value:new T.Color()},ground410:{value:new T.Color()},
    heart410:{value:new T.Vector3(0,9.4,-1.6)},
    tones410:{value:[new T.Color(),new T.Color(),new T.Color(),new T.Color()]},
    pane410:{value:new T.Vector4(0,0,1,1)},open410:{value:1},
    shade410:{value:null},shadeAt410:{value:new T.Matrix4()},shadeTexel410:{value:1/1024}
  };
  const air=`
    uniform float time410,flip410,open410;
    uniform vec3 sun410,key410,zenith410,middle410,horizon410,glow410,ground410,heart410;
    uniform vec4 pane410;
    float sq410(float x){return x*x;}
    float hash410(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    // Clear sky, brightest where it meets the water, with the light of the
    // nimbus carried far across it. No cloud, no mist.
    vec3 sky410(vec3 d){
      float h=max(d.y,0.);
      vec3 c=mix(horizon410,middle410,smoothstep(.0,.21,h));
      c=mix(c,zenith410,smoothstep(.12,.82,h));
      return c+glow410*(.07*exp(-11.*h)+.05*exp(-2.6*h));
    }
    vec3 around410(vec3 d,float rough){
      vec3 low=mix(ground410,ground410*.62+glow410*.16,smoothstep(0.,-.7,d.y));
      return mix(low,sky410(d),smoothstep(-.05-.35*rough,.05+.35*rough,d.y));
    }
    // Position within the apparition: 0 at its heart, 1 where it has gone.
    vec2 place410(){return (gl_FragCoord.xy-pane410.xy)*pane410.zw;}
    // The border is a flower of light, never a cut line.
    float border410(vec2 q){
      float a=atan(q.x,-q.y+.0001),r=length(q*vec2(1.,q.y>0.?1.:.94));
      r+=.013*cos(12.*a+.17*time410)+.010*cos(7.*a-.23*time410)+.005*cos(29.*a+.31*time410);
      return r+(1.-open410)*1.12;
    }
  `;
  const shadow=`
    uniform sampler2D shade410;uniform mat4 shadeAt410;uniform float shadeTexel410;
    float lit410(vec3 w,vec3 n){
      vec4 h=shadeAt410*vec4(w+n*.16,1.);
      vec3 p=h.xyz*.5+.5;
      if(max(abs(h.x),abs(h.y))>.985||p.z>1.)return 1.;
      float s=0.;vec2 f=fract(p.xy/shadeTexel410-.5);
      for(int j=-1;j<=2;j++)for(int i=-1;i<=2;i++){
        vec2 o=vec2(i,j);
        float d=texture2D(shade410,(floor(p.xy/shadeTexel410-.5)+o+.5)*shadeTexel410).r;
        vec2 k=clamp(1.5-abs(o-f),0.,1.);
        s+=k.x*k.y*step(p.z-.0011,d);
      }
      return clamp(s/9.,0.,1.);
    }
  `;
  const vertex=`
    uniform float flip410,time410;
    attribute float finish,organ404;
    #ifdef COLUMN472
      attribute vec3 axis455;varying float shaft472;
    #endif
    #ifndef TEXTURED410
      attribute vec3 jewel;
    #endif
    #ifdef TINTED410
      attribute vec3 tint;
    #endif
    #ifdef FAIR410
      attribute vec3 color;
    #endif
    varying vec3 W,N,dye,mine;varying vec2 st;varying float kind,organ;
    void main(){
      mat4 m=modelMatrix;
      #ifdef USE_INSTANCING
        m=m*instanceMatrix;
      #endif
      vec4 w=m*vec4(position,1.);
      N=mat3(m)*normal;
      #ifdef USE_INSTANCING
        // Undo the per-axis scale of a stretched instance.
        vec3 s=vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));
        N=mat3(m)*(normal/s);
      #endif
      gl_Position=projectionMatrix*viewMatrix*w;
      W=vec3(w.x,w.y*flip410,w.z);N=normalize(vec3(N.x,N.y*flip410,N.z));
      #ifdef COLUMN472
        shaft472=step(.0005,axis455.z);
      #endif
      st=uv;kind=finish;organ=organ404;mine=vec3(1.);
      #ifdef USE_INSTANCING_COLOR
        mine=instanceColor;
      #endif
      dye=vec3(1.);
      #ifndef TEXTURED410
        dye=jewel;
      #endif
      #ifdef TINTED410
        dye=tint*tint;kind=20.;
      #endif
      #ifdef FAIR410
        dye=color*color;kind=20.;
      #endif
    }`;
  const fragment=air+shadow+`
    uniform vec3 tones410[4];
    uniform float near410;
    #ifdef COLUMN472
      varying float shaft472;
    #endif
    #ifdef TEXTURED410
      uniform sampler2D map410;uniform vec4 balance410;
    #endif
    varying vec3 W,N,dye,mine;varying vec2 st;varying float kind,organ;
    float is410(float id){return 1.-step(.48,abs(kind-id));}
    float lum410(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
    void main(){
      if(W.y<-.02&&flip410<0.)discard;
      vec3 eye=vec3(cameraPosition.x,cameraPosition.y*flip410,cameraPosition.z);
      vec3 V=normalize(eye-W),n=normalize(N);
      if(dot(n,V)<0.)n=-n;
      float gone=border410(place410());
      if(flip410>0.&&gone>1.03)discard;
      vec3 base=dye;
      float gold=is410(0.),silver=is410(10.),teal=is410(1.),glass=is410(2.),ruby=is410(3.),leaf=is410(4.),silk=is410(5.);
      float pearl=is410(6.),lamp=is410(7.),marble=is410(8.),wood=is410(9.),stem=is410(11.),cut=is410(12.),paint=is410(20.);
      #ifdef PLAIN410
        // The oldest halls carry colour only. Sort it into the same stones.
        gold=smoothstep(.15,.5,base.r-base.b)*smoothstep(.16,.44,base.g);
        marble=smoothstep(.43,.85,min(base.g,base.b));
        ruby=smoothstep(.14,.6,base.r-base.g)*(1.-gold);
        teal=smoothstep(.05,.18,base.g-base.r)*(1.-marble);
      #endif
      #ifdef PETAL410
        gold=silver=teal=glass=ruby=leaf=pearl=lamp=marble=wood=stem=cut=paint=0.;silk=1.;
        float s=fract(st.y),x=abs(st.x*2.-1.);
        vec3 tip=mine;
        base=mix(vec3(1.,.80,.36),mix(vec3(1.),tip,.30),smoothstep(.0,.34,s));
        base=mix(base,tip,smoothstep(.28,1.,s)*.92);
        base*=1.-.10*(1.-smoothstep(.0,.12,abs(fract(x*5.5)-.5)))*(1.-smoothstep(.02,.2,fwidth(x*5.5)));
        // the 蓮蓬 and its golden fringe
        if(st.y>8.5)base=st.y>18.5?vec3(1.,.72,.24):mix(vec3(.98,.78,.36),vec3(.85,.86,.45),.3);
      #endif
      #ifdef PAD410
        gold=silver=teal=glass=ruby=pearl=lamp=marble=wood=stem=cut=paint=0.;silk=.6;leaf=1.;
        base=mix(vec3(.05,.62,.36),vec3(.30,.90,.52),smoothstep(-.6,.8,sin(st.x*31.)*.5+st.y));
      #endif
      #if !defined(PETAL410)&&!defined(PAD410)
        // Each land has its own four stones. The value of the carving stays.
        float L=lum410(base);
        base=mix(base,tones410[0]*clamp(L*3.6+.28,.35,1.65),.90*teal);
        base=mix(base,tones410[1]*clamp(L*3.0+.34,.40,1.6),.88*ruby+.86*wood);
        base=mix(base,tones410[2]*clamp(L*1.9+.34,.45,1.6),.80*glass);
        #ifdef TREE410
        {
          // A jewel tree: trunk of one stone, leaves of another.
          float leaves=step(3.5,organ);
          cut=leaves*step(organ,4.45);stem=1.-leaves;gold=silver=leaf=silk=pearl=glass=0.;
          vec3 trunk=mix(tones410[3],vec3(1.,.93,.80),.25);
          base=mix(trunk,mine*(.40+.34*hash410(floor(st*7.)+floor(W.yy*2.1))),cut);
          if(organ>4.45){base=mix(vec3(1.,.62,.70),mine,.35);silk=1.;stem=0.;}
        }
        #endif
      #endif
      #ifdef TEXTURED410
        vec4 ink=texture2D(map410,st);
        base=max(vec3(0.),mix(vec3(lum410(ink.rgb)),ink.rgb,balance410.w)*balance410.rgb);gold=silver=teal=glass=ruby=leaf=silk=pearl=lamp=marble=wood=stem=cut=0.;paint=1.;
      #endif
      #ifdef FIGURE410
        // Fine silk is pale and full of light, not painted.
        base=mix(base,mix(vec3(1.,.95,.90),base/max(.001,max(base.r,max(base.g,base.b))),.52),.55*(1.-gold));
      #endif
      // Clean white jade, never grey.
      base=mix(base,vec3(1.,.985,.95),.6*marble);
      float metal=clamp(gold+silver+.35*stem,0.,1.);
      float clearness=clamp(teal+glass+ruby+cut+.55*silk+.5*wood+.35*pearl,0.,1.);
      if(cut>.5&&near410>.5){
        vec3 f=cross(dFdx(W),dFdy(W));
        if(dot(f,f)>1.e-14){f=normalize(f);if(dot(f,V)<0.)f=-f;n=normalize(mix(n,f,.85));}
      }
      float rough=clamp(.34-.13*metal-.16*clearness+.22*paint+.10*marble+.18*length(fwidth(n)),.07,.62);
      float nv=clamp(dot(n,V),.001,1.),nl=dot(n,sun410);
      float sh=nl>-.12?lit410(W,n):0.;
      float day=max(nl,0.)*sh;
      vec3 R=reflect(-V,n);
      float up=.5+.5*n.y;
      vec3 ambient=mix(ground410*.40,mix(vec3(lum410(horizon410)),horizon410,.55)*.40,up);
      // Light of the nimbus on whatever faces it.
      vec3 toHeart=heart410-W;float far=length(toHeart);
      float warm=max(0.,dot(n,toHeart/max(.01,far))*.6+.4)/(1.+.012*far*far);
      vec3 light=key410*day+ambient+glow410*warm*.85;
      vec3 F0=mix(vec3(.045+.03*clearness),base,metal);
      vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
      vec3 mirror=around410(R,rough);
      // Openings and bright beams give polished metal something to reflect.
      float az=atan(R.z,R.x+.0001);
      float gleam=pow(.5+.5*cos(az*6.+2.2*sin(3.*R.y+W.y*.13)),5.)*smoothstep(-.4,.1,R.y);
      vec3 c=base*light*(1.-.86*metal);
      vec3 H=normalize(V+sun410);
      float a=rough*rough,a2=a*a,nh=max(0.,dot(n,H)),den=nh*nh*(a2-1.)+1.;
      float spec=min(18.,a2/(3.1416*den*den)*.25/mix(1.,.6,rough))*max(nl,0.)*sh;
      c+=F*mirror*(1.05-.5*rough);
      c+=metal*base*(mirror*.62+.55*gleam*(horizon410+glow410)+.42*day*key410+.20);
      c+=(F0*.8+.2*metal*base+.05)*spec*key410*(1.-.7*paint);
      // Bright stone lets the sun through: the far side is lit from within.
      float through=max(0.,-nl)*.8+.2;
      float rim=pow(1.-nv,2.4);
      c+=clearness*base*(key410*through*(.26+.42*cut+.34*silk)+.30*horizon410*rim);
      c+=clearness*(1.-silk)*mix(base,vec3(1.),.5)*rim*.20;
      if(cut>.5){
        vec3 inner=refract(-V,n,.64);
        float fire=pow(max(0.,dot(inner,-sun410)*.5+.5),6.);
        c+=base*fire*1.7+vec3(1.,.95,.84)*(pow(max(0.,dot(R,sun410)),26.)*1.9+.55*pow(max(0.,dot(R,normalize(vec3(.62,.55,.5)))),18.))*(.3+.7*sh);
      }
      c+=pearl*vec3(.95,.93,.90)*(.14+.32*rim);
      c+=lamp*base*(1.9+.35*sin(time410*1.1+W.x));
      #ifdef PETAL410
        c+=base*(.20+.42*smoothstep(.2,1.,fract(st.y))*through*step(st.y,8.5));
      #endif
      c*=.80;
      #ifdef FIGURE410
        c=c*1.12+base*.16;
      #endif
      #ifdef PETAL410
        c*=1.16;
      #endif
      if(paint>.5){
        // Skin and robe: soft, complete light, with gold light at the edge.
        float key=clamp((nl+.55)/1.55,0.,1.);
        c=base*(mix(vec3(.80,.78,.80),vec3(.86,.89,.93),up)+vec3(.50,.47,.42)*key*key*(.35+.65*sh)+glow410*.20);
        c=mix(vec3(lum410(c)),c,.86)*.90;
        #ifdef TINTED410
          c=c*.8+vec3(1.5,1.0,.36)*(.30+.5*rim);
        #endif
        c+=base*glow410*(.10+.55*rim)+glow410*rim*.16;
        c+=vec3(1.,.96,.88)*(.07*pow(nh,24.)+.06*pow(nh,110.))*sh;
      }
      // Far palaces grow lighter, as if made more of light than of stone.
      float away=smoothstep(45.,230.,length(eye-W));
      c=mix(c,mix(vec3(lum410(c)),c,.86)*1.04+horizon410*.16+glow410*.04,away*.5);
      // Firm to the last: the border of light is laid on by landscenes.js.
      float solid472=1.;
      #ifdef COLUMN472
        // R472. The columns of the ten lands are beryl like the garden's own: a lit core, a clear
        // rim, and what stands behind them showing through at the strength the visitor chose.
        if(shaft472>.5&&metal<.5){
          vec3 hue=mix(mix(base,vec3(1.),.12),tones410[2]*1.15+.08,.42*marble),inner=around410(refract(-V,n,.72),.12),glow=pow(nv,5.)*mix(hue,vec3(1.),.35);
          float gleam=pow(max(0.,dot(normalize(n.xz+1.e-4),normalize((V+sun410).xz+1.e-4))),60.)*(1.-abs(n.y));
          c=hue*(.34+.34*day+.2*up)+inner*mix(hue,vec3(1.),.3)*.34+glow*.3+(mix(hue,vec3(1.),.5)*.42+mirror*.35)*rim+vec3(1.,.98,.94)*gleam*.55;
          solid472=mix(.66,.98,smoothstep(.12,.75,rim+gleam));
        }
      #endif
      gl_FragColor=vec4(max(c,vec3(0.)),solid472);
    }`;
  function material(defines={},extra={}){
    const glass=defines.COLUMN472&&!LOW?{alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}:{blending:T.NoBlending};
    return new T.ShaderMaterial({name:'蓋中佛國 · 寶石與光',defines,
      uniforms:{...uniforms,near410:{value:LOW?0:1},...extra},vertexShader:vertex,fragmentShader:fragment,
      defaultAttributeValues:{color:[1,1,1],uv:[0,0],uv1:[0,0],finish:[-1],organ404:[-1],axis455:[0,0,0]},
      side:T.DoubleSide,...glass});
  }
  const depth=new T.ShaderMaterial({side:T.DoubleSide,
    vertexShader:`void main(){mat4 m=modelMatrix;
      #ifdef USE_INSTANCING
        m=m*instanceMatrix;
      #endif
      gl_Position=projectionMatrix*viewMatrix*m*vec4(position,1.);}`,
    fragmentShader:'void main(){gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.);}'});
  // Look each model up the first time a canopy opens, long after the garden
  // is complete. The distant version of a hall is already one light mesh.
  const find=name=>{
    let hit=null;
    scene.traverse(o=>{if(!hit&&o.isMesh&&o.name===name)hit=o;});
    return hit;
  };
  const stone=material({COLUMN472:1}),tree=material({TREE410:1}),plain=material({PLAIN410:1,COLUMN472:1}),pad=material({PAD410:1}),figure=material({FIGURE410:1}),petal=material({PETAL410:1});
  function body(){
    const painted=find('彩塑三聖 · buddha');
    const direct=painted?.isMesh?painted:null;
    if(direct?.geometry?.attributes.uv&&direct.material.uniforms.uMap?.value.image){
      const g=direct.geometry;
      return {geometry:g,material:material({TEXTURED410:1},{map410:direct.material.uniforms.uMap,balance410:{value:new T.Vector4(1,1,1,1)}})};
    }
    return {geometry:emanation408.levels[LOW?1:0],material:material({TINTED410:1})};
  }
  return {uniforms,material,depth,find,stone,tree,plain,petal,pad,figure,body,air,shadow,T};
})();
