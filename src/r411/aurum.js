// R411 · 黃金. One polished gold for the whole world. A round form shows a warm
// amber side, a bright line just above the horizon and the soft panels of an
// open sky; the hue climbs from amber to pale gold with the light, so a
// highlight reads as metal rather than as orange enamel. No uniforms needed.
const aurum411=`
  vec3 auric411(float L){
    // Scene-linear ramp, set through the film curve. The shaded side is a
    // luminous amber, never brown; the brightest line is almost white.
    vec3 c=mix(vec3(.31,.142,.012),vec3(.56,.318,.052),smoothstep(.0,.3,L));
    c=mix(c,vec3(1.13,.79,.196),smoothstep(.26,.62,L));
    c=mix(c,vec3(2.72,2.2,.81),smoothstep(.6,1.,L));
    return mix(c,vec3(6.6,6.2,3.75),smoothstep(.98,1.7,L));
  }
  // Light arriving from the open country around any object: gold ground
  // below, a thin deep band at the horizon, the bright rim of the sky and
  // tall openings between the trees and the halls.
  float studio411(vec3 R,float rough){
    float s=min(1.,.03+1.55*rough),y=R.y;
    float az=atan(R.z,R.x+.00001);
    float ground=mix(.04,.5,smoothstep(-.98,-.07,y));
    float sky=mix(.98,.4,smoothstep(.06,.92,y));
    float L=mix(ground,sky,smoothstep(-.02-s*.42,.035+s*.6,y));
    L-=.42*(1.-.8*s)*exp(-pow((y+.035)/(.04+.22*s),2.));
    float bay=.5+.5*cos(4.*az+1.1*sin(2.*az+.6));
    float panel=smoothstep(.66-.5*s,.8+.2*s,bay);
    float tall=smoothstep(-.42,.06,y)*(1.-smoothstep(.5,.93,y));
    L+=(panel*(.52-.22*s)-(1.-panel)*.2)*tall;
    float k1=max(0.,dot(R,vec3(-.476,.628,-.616))),k2=max(0.,dot(R,vec3(.581,.531,.617)));
    float p=mix(190.,14.,min(1.,s*1.4));
    L+=mix(1.6,.5,min(1.,s*1.4))*(pow(k1,p)+.7*pow(k2,p*.7));
    return max(.0,L);
  }
  // Leaf gold is never one unbroken sheet. Points of light in cells that keep
  // about two pixels across at any distance, lit only where the metal is lit.
  float glitter411(vec3 w,vec3 N,vec3 V,float px){
    float level=floor(log2(max(px,.0004)*2.3));
    float k=exp2(-level);
    vec3 an=abs(N);
    vec2 q=(an.y>max(an.x,an.z)?w.xz:an.x>an.z?w.zy:w.xy)*k;
    vec2 id=floor(q);
    vec3 h=fract(vec3(id.xyx)*vec3(.1031,.1030,.0973)+level*.137);
    h+=dot(h,h.yzx+33.33);h=fract((h.xxy+h.yzz)*h.zyx);
    float turn=dot(V,vec3(11.3,7.1,9.7))+6.2831*h.x;
    float on=pow(.5+.5*sin(turn*(1.6+h.y)),19.)*step(.66,h.z);
    return on*(1.-smoothstep(.18,.5,length(fract(q)-.5)));
  }
  vec3 gold411(vec3 N,vec3 V,vec3 w,vec3 tint,float rough,float open,float lit,float px){
    vec3 R=reflect(-V,N);
    float nv=max(0.,dot(N,V)),ao=clamp(open,0.,1.);
    float L=studio411(R,rough);
    L*=mix(.48,1.04,pow(ao,.82))*mix(.80,1.04,lit);
    L+=.31*lit*mix(.38,1.,ao)*max(0.,dot(N,vec3(-.532,.415,-.738)))+.22*pow(1.-nv,2.8)*mix(.5,1.,ao);
    vec3 c=auric411(L);
    // Rose, bronze and pale golds stay related to their own leaf.
    float y=dot(tint,vec3(.23,.65,.12));
    vec3 lean=clamp(tint/max(.05,y)/vec3(1.62,.9,.36),vec3(.66),vec3(1.5));
    c*=mix(vec3(1.),lean,.27)*mix(.86,1.13,smoothstep(.18,.72,y));
    float near=1.-smoothstep(.004,.03,px);
    c+=vec3(3.1,2.5,1.43)*glitter411(w,N,V,px)*smoothstep(.3,1.,L)*mix(.35,.8,near);
    return c;
  }
  // Chased 寶相花 on broad gold: an eight-petal rosette in every square, joined by
  // interlaced rings. Height in arbitrary units; the caller takes two samples.
  float ridge411(float d,float w){return 1.-smoothstep(0.,w,abs(d));}
  float chase411(vec2 q,float w){
    vec2 f=fract(q)-.5,g=fract(q+.5)-.5;
    float r=length(f),a=atan(f.y,f.x+.00001);
    float lobe=abs(cos(4.*a));
    float petal=.2+.115*sqrt(lobe);
    float inner=.1+.05*abs(cos(4.*a+1.5708));
    float h=ridge411(r-petal,w)+.8*ridge411(r-inner,w)+ridge411(r-.047,w);
    h+=.9*ridge411(r-.44,w)+.6*ridge411(r-.405,w*.6);
    h+=.35*smoothstep(petal,petal-.05,r)*smoothstep(inner-.02,inner+.05,r);
    float s=length(g),b=atan(g.y,g.x+.00001);
    h+=.8*ridge411(s-.115-.045*abs(cos(2.*b)),w)+.7*ridge411(s-.04,w);
    return h;
  }
  // Cloisonne for broad flat enamel: gold wire in x, petal enamel in y. The
  // same eight-petal flower as the gold, set in rings with small knots between.
  vec2 cloison411(vec2 q,float w){
    vec2 f=fract(q)-.5,g=fract(q+.5)-.5;
    float r=length(f),a=atan(f.y,f.x+.00001);
    float s=length(g),b=atan(g.y,g.x+.00001);
    float outer=.2+.13*sqrt(abs(cos(4.*a))),inner=.1+.055*sqrt(abs(sin(4.*a)));
    float knot=.09+.085*sqrt(abs(cos(2.*b)));
    float wire=max(ridge411(r-outer,w),ridge411(r-inner,w));
    wire=max(wire,max(ridge411(r-.045,w),ridge411(r-.455,w)));
    wire=max(wire,max(ridge411(s-knot,w),ridge411(s-.035,w)));
    float fill=smoothstep(w,-w,r-outer)*(.35+.65*smoothstep(inner,outer,r));
    fill=max(fill,smoothstep(w,-w,s-knot)*.8);
    return vec2(wire,fill);
  }
  // A processional way or a stair tread. Reflection, chasing and leaf sparkle.
  vec3 goldFloor411(vec3 w,vec2 q,vec3 N,vec3 V,vec3 seen,float sun,float px,float d){
    float unit=px/3.2,w0=max(.012,unit*1.4);
    float near=1.-smoothstep(.012,.05,unit);
    vec3 M=N;
    float cut=0.;
    if(near>.01){
      float h=chase411(q,w0),e=max(.004,unit*.8);
      vec2 g=vec2(chase411(q+vec2(e,0.),w0)-h,chase411(q+vec2(0.,e),w0)-h);
      M=normalize(N+vec3(-g.x,0.,-g.y)*.62*near);
      cut=h*near;
    }
    vec3 R=reflect(-V,M);R.y=abs(R.y);
    float y=dot(min(seen,vec3(2.4)),vec3(.25,.6,.15));y=y/(1.+.55*y);
    float L=-.03+.3*y+.44*studio411(R,.1+.5*smoothstep(20.,160.,d));
    L+=.16*cut+.12*sun*max(0.,dot(M,vec3(-.532,.415,-.738)));
    vec3 c=auric411(L);
    c*=mix(vec3(1.),clamp(seen/max(.05,y),vec3(.55),vec3(1.6)),.2);
    return c+vec3(3.4,2.8,1.6)*glitter411(w,M,V,px)*.75*(1.-smoothstep(30.,90.,d));
  }
  // Precious stone and fired enamel under a clear polished skin. veil holds
  // two samples of the mineral taken at different depths along the view ray,
  // so clouds and threads of colour slide inside as the visitor walks by.
  vec3 stone411(vec3 N,vec3 V,vec3 base,vec2 veil,float open,float lit,float rough,float clear){
    vec3 R=reflect(-V,N);
    float nv=max(0.,dot(N,V));
    float wrap=.5+.5*dot(N,normalize(vec3(-.42,.78,-.46)));
    vec3 pure=pow(max(base,vec3(.004)),vec3(1.38));
    vec3 deep=pure*.62,lightC=base*1.12+.035;
    float cloud=smoothstep(.12,.88,.5+(veil.x-.5)*.95+(wrap-.5)*1.05+(veil.y-.35)*.3);
    vec3 body=mix(deep,lightC,cloud)*mix(.52,1.08,pow(clamp(open,0.,1.),.85));
    // Light that has travelled inside gathers just within the outline.
    float bend=1.-nv;
    body+=pure*(.2+.7*clear)*smoothstep(.18,.86,bend)*(1.-.55*smoothstep(.86,1.,bend));
    body+=base*lit*max(0.,dot(N,vec3(-.532,.415,-.738)))*.34;
    body+=pure*pow(veil.y,3.)*.5*clear;
    float F=.045+.955*pow(1.-nv,5.);
    float L=studio411(R,rough*.5);
    vec3 sky=mix(vec3(.86,.72,.5),vec3(.62,.93,1.32),smoothstep(-.1,.3,R.y));
    vec3 coat=sky*L*F*1.25;
    coat+=vec3(1.5,1.56,1.6)*smoothstep(.82,1.5,L)*(.085+.5*F)*(1.-.55*rough);
    return body*(1.-F*.7)+coat*mix(.6,1.,open);
  }
  // Heavy silk. Colour deepens in the folds and glows where the light comes
  // through; a soft sheen follows every turn of the cloth, never a hot spot.
  vec3 silk411(vec3 N,vec3 V,vec3 base,float damask,float open,float lit){
    vec3 sun=vec3(-.532,.415,-.738),R=reflect(-V,N);
    float nv=max(0.,dot(N,V)),d=dot(N,sun),wrap=.5+.5*dot(N,normalize(vec3(-.42,.78,-.46)));
    vec3 pure=pow(max(base,vec3(.004)),vec3(1.4));
    vec3 c=mix(pure*.46,base*1.04,smoothstep(.10,.92,wrap))*mix(.44,1.06,pow(clamp(open,0.,1.),.85));
    c*=1.+.24*(damask-.35);
    c+=pure*(.18+.4*max(0.,-d)*lit)*(1.-.4*nv);
    float turn=pow(1.-abs(dot(N,normalize(V-sun*.9+vec3(0.,.55,0.)))),2.);
    float sheen=pow(1.-nv,2.4)*.5+.3*exp(-pow((turn-.42)/.2,2.));
    c+=mix(base,vec3(1.,.95,.86),.5)*sheen*(.36+.2*damask)*mix(.5,1.,open);
    return c+base*studio411(R,.62)*.1;
  }
  // A shade of silk or glass lit from inside: white-gold heart, amber skin.
  vec3 lantern411(vec3 base,float nv,float v,float weave){
    float heart=pow(nv,1.35)*(.36+.64*pow(max(0.,sin(3.14159*clamp(v,.02,.98))),.7));
    vec3 hue=clamp(base/max(.05,max(base.r,max(base.g,base.b))),vec3(.08),vec3(1.));
    vec3 skin=pow(hue,vec3(1.7))*vec3(1.05,.92,.72);
    vec3 mid=mix(hue,vec3(1.,.74,.32),.35)*2.05;
    vec3 c=mix(skin,mid,smoothstep(.02,.5,heart));
    c=mix(c,vec3(6.1,5.5,3.3),smoothstep(.45,1.02,heart));
    return c*(.86+.2*weave);
  }
  vec3 silver411(vec3 N,vec3 V,vec3 w,float rough,float open,float px){
    vec3 R=reflect(-V,N);
    float L=studio411(R,rough)*mix(.76,1.,open);
    vec3 c=mix(vec3(.21,.29,.42),vec3(.62,.73,.86),smoothstep(.05,.5,L));
    c=mix(c,vec3(1.18,1.25,1.3),smoothstep(.42,.95,L));
    c+=vec3(1.7,1.66,1.55)*max(0.,L-.95);
    return c+vec3(2.2)*glitter411(w,N,V,px)*smoothstep(.4,1.,L)*.4;
  }
`;
// R440. The timber of the lecture halls. Every beam and panel is one plate of
// gold, chased with the rosettes of the roads and framed in metres rather than
// in stretches of its own length: two fillets, a border of clear enamel where
// the plate is broad, and at the ends of a long beam a cuff of enamel flowers.
function timber440(){return aurum411+`
  void main(){
    vec3 n=normalize(vN),V=normalize(vViewDir);if(!gl_FrontFacing)n=-n;
    vec3 X=dFdx(vWPos),Y=dFdy(vWPos),r1=cross(Y,n),r2=cross(n,X);
    float det=dot(X,r1);det=abs(det)<1.e-12?1.e-12:det;
    vec3 gu=(r1*dFdx(vUv.x)+r2*dFdy(vUv.x))/det,gv=(r1*dFdx(vUv.y)+r2*dFdy(vUv.y))/det;
    vec2 span=1./max(vec2(length(gu),length(gv)),vec2(1.e-4));
    vec2 at=min(vUv,1.-vUv)*span;
    float px=1.41*sqrt(length(X)*length(Y)),small=min(span.x,span.y),big=max(span.x,span.y);
    float rim=min(at.x,at.y),along=span.x>span.y?at.x:at.y,w=max(.006,px*1.1);
    // Broad plates carry a border in proportion; narrow laths stay plain.
    float b0=clamp(small*.09,.02,.075),b1=clamp(small*.24,.05,.17),broad=smoothstep(.16,.3,small);
    float fillet=max(ridge411(rim-b0,w),ridge411(rim-b1,w))*broad;
    float border=smoothstep(b0-w,b0+w,rim)*smoothstep(b1+w,b1-w,rim)*broad;
    float cuff=broad*step(1.8,big)*smoothstep(.34-w,.34+w,along)*smoothstep(.86+w,.86-w,along)*smoothstep(b1-w,b1+w,rim);
    fillet=max(fillet,broad*step(1.8,big)*max(ridge411(along-.34,w),ridge411(along-.86,w)));
    vec2 q=(vUv-.5)*span;
    float near=(1.-smoothstep(.012,.045,px))*smoothstep(b1,b1+.02,rim)*broad*(1.-cuff);
    vec3 M=n;float cut=0.;
    if(near>.02){
      vec2 k=q*1.7;float w0=max(.02,px*2.4),h=chase411(k,w0);
      M=normalize(n-(r1*dFdx(h)+r2*dFdy(h))/det*near*max(.0019,.45*px));cut=h*near;
    }
    // Soft swell of a hammered plate, and a rounded outer edge.
    float round440=1.-smoothstep(0.,.035,rim);
    vec3 edge=normalize(at.x<at.y?gu*(vUv.x<.5?-1.:1.):gv*(vUv.y<.5?-1.:1.));
    M=normalize(M+edge*.55*round440+.05*vec3(sin(q.y*3.1+q.x),0.,cos(q.x*2.3-q.y)));
    vec3 c=gold411(M,V,vWPos,vec3(1.62,.9,.36),.4,.95,.8,px);
    // A broad plate neither burns out under the sky nor sinks to amber below it.
    float y=dot(c,vec3(.25,.65,.1));
    c=mix(c,auric411(clamp(.36+.2*y,.4,.74))*1.02,.42*smoothstep(.12,.4,small));c/=1.+.22*max(0.,y-1.2);
    c*=1.+.42*cut-.12*step(.001,cut);
    float enamel=max(border,cuff);
    if(enamel>.01){
      vec2 petal=cloison411(q*mix(3.4,2.4,cuff),max(.03,px*3.2));
      float fine=1.-smoothstep(.012,.045,px),turn=fract(floor(big*1.7)*.37);
      vec3 sea=vec3(.06,.66,.62),sky=vec3(.09,.36,1.02),rose=vec3(1.05,.2,.36);
      vec3 ground=mix(border>cuff?sea:sky,vec3(.1,.55,.8),.25),flower=mix(rose,vec3(1.2,.72,.3),turn);
      vec3 glaze=mix(ground,flower,petal.y*.8*fine);
      vec3 R=reflect(-V,n);float nv=max(0.,dot(n,V));
      glaze=glaze*(.62+.5*studio411(R,.6))+vec3(1.,1.04,1.1)*studio411(R,.1)*(.05+.7*pow(1.-nv,4.));
      c=mix(c,mix(glaze,c*1.05,petal.x*fine*.9),enamel);
    }
    if(fillet>.01)c=mix(c,gold411(normalize(M+.4*edge),V,vWPos,vec3(1.62,.9,.36),.14,1.,1.,px)*1.06,fillet);
    gl_FragColor=vec4(applyFog(c),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;}
