// 蓋中佛國的取景. The visitor's own eye is carried into the land under the
// canopy: position, height and heading all follow, so near flowers pass in
// front of far towers exactly as they would through an open gate. The land is
// drawn to its own small picture with depth, then set in the air under the
// canopy, where things nearer than the canopy really do come out of it.
const landStage410=(()=>{
  const T=THREE,K=landKit410,u=K.uniforms;
  const {sin,cos,tan,abs,min,max,atan2,hypot,exp,PI}=Math;
  const HEART=new T.Vector3(0,6.7,0);
  // Half width of the apparition in land metres, and its shape in radii.
  const REACH=23,WIDE=1.92,TALL=1.36,DROP=1.02;
  const root=new T.Group(),world=new T.Scene();world.add(root);world.matrixAutoUpdate=false;
  const eye=new T.PerspectiveCamera(40,1,.5,2600),mirror=eye.clone();
  eye.matrixAutoUpdate=mirror.matrixAutoUpdate=false;
  let ready=false,shown=-1,batches=[],front=0,cost={triangles:0,calls:0};
  const targets=[],now=new T.Vector4(0,0,1,1);
  function target(samples,depth){
    const t=new T.WebGLRenderTarget(8,8,{type:colourType404,samples:graphics404.caps.hdr?samples:0,
      depthTexture:depth?new T.DepthTexture(8,8,T.UnsignedIntType):null,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
    return t;
  }
  // Sky and light behind everything.
  const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    name:'蓋中佛國 · 淨空',uniforms:{...u,unproject410:{value:new T.Matrix4()},from410:{value:new T.Vector3()}},
    depthWrite:false,depthTest:false,blending:T.NoBlending,
    vertexShader:'varying vec2 c;void main(){c=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader:K.air+`
      varying vec2 c;uniform mat4 unproject410;uniform vec3 from410;
      void main(){
        vec4 h=unproject410*vec4(c,1.,1.);
        vec3 d=normalize(h.xyz/h.w-from410);
        if(flip410<0.)d.y=-d.y;
        vec3 from=vec3(from410.x,from410.y*flip410,from410.z);
        vec3 col=sky410(d);
        // Fans of light leave the nimbus and cross the whole sky.
        vec3 o=normalize(heart410-from),x=normalize(cross(o,vec3(0.,1.,0.))),y=cross(x,o);
        vec2 q=vec2(dot(d,x),dot(d,y))/max(.05,dot(d,o));
        float r=length(q),a=atan(q.x,q.y);
        float fan=.5+.5*cos(14.*a+.13*time410);
        fan=pow(fan,3.)*.7+.3*pow(.5+.5*cos(23.*a-.19*time410),4.);
        float reach=exp(-2.3*r);
        vec3 five=.62+.38*cos(6.2832*(a/6.2832*2.+vec3(0.,.33,.67))+.2*time410);
        float soft=flip410<0.?.25:1.;
        vec3 pale=mix(glow410,vec3(1.15,1.1,1.),.45);
        col+=soft*(pale*(.55*exp(-7.*r)+.18*reach)+mix(pale,five*vec3(1.2,1.1,1.2),.55)*fan*reach*.42);
        float gone=border410(place410());
        float a1=flip410<0.?1.:step(gone,1.03)*.97;
        gl_FragColor=vec4(col*a1,a1);
      }`}));
  veil.frustumCulled=false;veil.renderOrder=-10;
  // The lake. Its far shore is the horizon, its near shore curls over and
  // falls as threads of light: the edge of a world held in a flower.
  const lake=(()=>{
    const p=[],idx=[],n=LOW?72:128,rows=[0,3,6,9,12,14.5,17,18.4,19.2,19.7,20.,20.2,20.4,20.6,20.8,21];
    const pos=(a,r)=>{
      // The near rim is an arc. On all other sides the water meets the sky.
      const c=cos(a),open=max(0,-c+.62);
      const s=1+44*open*open;
      const t=max(0,r-19.2),fall=c>-.05?t*t*1.9*min(1,(c+.05)*4):0;
      const rr=min(r,20.35);
      return [sin(a)*rr*1.22*s,-fall,cos(a)*rr*s];
    };
    for(let j=0;j<rows.length;j++)for(let i=0;i<=n;i++){
      p.push(...pos(i/n*2*PI,rows[j]));
      if(i&&j){const b=j*(n+1)+i;idx.push(b-n-2,b-1,b,b-n-2,b,b-n-1);}
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);
    const flow=[];for(let j=0;j<rows.length;j++)for(let i=0;i<=n;i++)flow.push(i/n,rows[j]);
    g.setAttribute('uv',new T.Float32BufferAttribute(flow,2));
    const m=new T.ShaderMaterial({name:'蓋中佛國 · 八功德水',side:T.DoubleSide,blending:T.NoBlending,
      uniforms:{...u,deep410:{value:new T.Color()},shoal410:{value:new T.Color()},image410:{value:null},screen410:{value:new T.Vector2(1,1)},mirrored410:{value:1}},
      vertexShader:'varying vec3 W;varying vec2 f;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;f=uv;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:K.air+K.shadow+`
        varying vec3 W;varying vec2 f;
        uniform sampler2D image410;uniform vec2 screen410;uniform float mirrored410;
        uniform vec3 deep410,shoal410;
        // A wave narrower than a few pixels gives way to calm water, so
        // that no reflection breaks into steps.
        float calm;
        float swell(vec2 p){
          float t=time410,h=0.;
          h+=.50*sin(dot(p,vec2(.52,.81))*1.15+t*.9);
          h+=.32*exp(-sq410(2.3*calm))*sin(dot(p,vec2(-.83,.42))*2.3-t*1.13+.8*sin(p.x*.31));
          h+=.17*exp(-sq410(4.7*calm))*sin(dot(p,vec2(.21,-.97))*4.7+t*1.7+1.1*sin(p.y*.47+.4*t));
          h+=.07*exp(-sq410(8.9*calm))*sin(dot(p,vec2(.93,.33))*8.9-t*2.1);
          h+=.022*exp(-sq410(17.*calm))*sin(dot(p,vec2(-.44,.9))*17.+t*2.9);
          return h;
        }
        void main(){
          float gone=border410(place410());
          if(gone>1.03)discard;
          vec3 V=normalize(cameraPosition-W);
          float dist=length(cameraPosition-W);
          calm=1.1*max(length(dFdx(W.xz)),length(dFdy(W.xz)));
          float e=.05+dist*.002;
          float fine=1.-smoothstep(16.,90.,dist);
          float h0=swell(W.xz);
          vec2 g=vec2(swell(W.xz+vec2(e,0.))-h0,swell(W.xz+vec2(0.,e))-h0)/e;
          // Rings of light travel out from the throne.
          float r=length(W.xz),ring=sin(r*2.1-time410*1.9)*exp(-.16*max(0.,r-6.5))*smoothstep(6.,7.,r);
          vec3 n=normalize(vec3(-g.x*.013*fine-ring*.035*W.x/max(r,.1),1.,-g.y*.013*fine-ring*.035*W.z/max(r,.1)));
          float spill=smoothstep(19.,20.6,f.y);
          float nv=max(.02,dot(n,V)),F=.03+.97*pow(1.-nv,5.);
          vec2 uv=gl_FragCoord.xy/screen410+vec2(n.x,n.z)*vec2(.62,.9);
          vec3 image=mirrored410>.5?texture2D(image410,clamp(uv,vec2(.003),vec2(.997)),1.15+1.3*(1.-fine)).rgb:sky410(reflect(-V,n));
          image=mix(image,mix(middle410,sky410(reflect(-V,n)),.35)*.66,.78*(1.-fine));
          // Clear to its bed: pale gold sand by the throne, blue further out,
          // a few stones of light lying there, seen bent through the surface.
          vec3 bent=refract(-V,n,.75);
          vec2 bed=W.xz+bent.xz/max(.3,-bent.y)*(.9+.03*r);
          vec2 cell=bed*.55,id=floor(cell),q=fract(cell)-.5;
          float grainy=1.-smoothstep(.05,.22,max(fwidth(cell.x),fwidth(cell.y)));
          float seed=hash410(id);
          q+=.5*(vec2(seed,hash410(id+7.))-.5);
          float gem=exp(-28.*dot(q,q))*step(.55,seed)*grainy;
          vec3 hue=.6+.4*cos(6.2832*(seed*3.+vec3(0.,.33,.67)));
          vec3 water=mix(shoal410,deep410,smoothstep(6.5,20.,r))*.80;
          float net=pow(max(0.,1.-abs(swell(bed*1.1+3.))),8.)*grainy;
          float sh=lit410(W,vec3(0.,1.,0.));
          water*=.80+.20*sh;
          water+=gem*(hue*.5+.16)+key410*net*.07*sh;
          vec3 c=mix(water,image,clamp(F*.80+.10,0.,1.));
          vec3 H=normalize(V+sun410);
          c+=key410*min(9.,pow(max(0.,dot(n,H)),620.)*22.)*sh;
          // A path of gold from the throne to the visitor.
          vec2 to=normalize(cameraPosition.xz);
          float path=exp(-.9*sq410(abs(dot(W.xz,vec2(to.y,-to.x)))/(1.2+.11*r)))*smoothstep(7.,11.,r);
          c+=mix(glow410,vec3(1.1,1.08,.95),.5)*path*(.08+.34*pow(.5+.5*sin(W.z*3.1+h0*2.4),5.)*fine);
          float alpha=.985;
          if(spill>0.){
            // Falling water: long threads, brighter and thinner with depth.
            float x=f.x*760.,line=hash410(vec2(floor(x),3.));
            // Every thread fades to nothing at its sides, so none has a step.
            float th=pow(.5-.5*cos(x*6.2832),1.5)*smoothstep(.1,.5,line);
            float drop=th*pow(.5+.5*sin(6.2832*(W.y*.17+time410*(.28+.18*line)+line*7.)),2.);
            vec3 fallC=mix(shoal410*1.15+.35,vec3(1.35,1.25,1.05),.55)+glow410*.3*drop;
            float down=smoothstep(.2,-5.2,W.y);
            float body=mix(.72,.0,down)*(.55+.45*th)+th*(1.-down)*(.35+.45*drop);
            c=mix(c,fallC,spill*.75);
            alpha*=mix(1.,clamp(body,0.,1.),spill);
          }
          if(alpha<.004)discard;
          gl_FragColor=vec4(c*alpha,alpha);
        }`});
    m.blending=T.CustomBlending;m.transparent=true;m.blendSrc=T.OneFactor;m.blendDst=T.OneMinusSrcAlphaFactor;
    m.blendSrcAlpha=T.OneFactor;m.blendDstAlpha=T.OneMinusSrcAlphaFactor;
    const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;return o;
  })();
  // 圓光. Two discs of fine light behind the head and the body.
  const nimbus=(()=>{
    const m=new T.ShaderMaterial({name:'蓋中佛國 · 圓光',uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
      blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
      vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:K.air+`
        varying vec2 q;
        float line(float r,float at,float w){float a=max(w,fwidth(r)*.8);return w/a*exp(-sq410((r-at)/a));}
        void disc(vec2 p,float R,float n,float spin,inout vec3 c,inout float a){
          float r=length(p)/R,t=atan(p.x,p.y);
          if(r>1.5)return;
          float inside=1.-smoothstep(.985,1.,r);
          float ray=.5+.5*cos(t*n+spin);
          float fine=pow(.5+.5*cos(t*n*3.-spin*2.),3.);
          // A clear disc, fullest at its rim, opening to rays of light.
          // The disc stays cool and clear, also against a golden horizon.
          vec3 cool=mix(horizon410*1.1,middle410*1.25+.10,smoothstep(.0,.45,horizon410.r-middle410.r));
          vec3 field=mix(glow410*.9+.35,cool,smoothstep(.2,.95,r));
          float body=.50+.22*pow(r,3.);
          c=mix(c,field*(.92+.16*fine*r),inside*body);a=max(a,inside*body);
          c+=glow410*(1.25*line(r,.988,.010)+.55*line(r,.86,.004)+.45*line(r,.885,.003));
          float leaf=pow(ray,1.5)*.28;
          float tongue=smoothstep(leaf+.02,leaf-.06,r-1.)*step(1.,r);
          c+=mix(glow410*1.2,vec3(1.2,1.1,.95),.3)*tongue*(1.-smoothstep(1.,1.3,r))*.62;
          c+=glow410*exp(-7.*max(0.,r-1.))*step(1.,r)*smoothstep(1.5,1.2,r)*(.22+.3*fine);
        }
        void main(){
          vec3 c=vec3(0.);float a=0.;
          #ifdef SMALL410
            disc(q,1.34,16.,.1*time410,c,a);
          #else
            disc(q-vec2(0.,-2.55),6.0,28.,0.,c,a);
            disc(q-vec2(0.,0.),2.75,18.,.12*time410,c,a);
          #endif
          float gone=border410(place410());
          float k=flip410<0.?1.:step(gone,1.03);
          gl_FragColor=vec4(c*k,a*k);
        }`});
    const o=new T.Mesh(new T.PlaneGeometry(18,20),m);
    o.position.set(0,10.95,-1.9);o.frustumCulled=false;o.renderOrder=4;
    // Each of the two attendants has a small disc of the same light.
    const small=m.clone();small.uniforms=u;small.defines={SMALL410:1};
    for(const s of [-1,1]){
      const d=new T.Mesh(new T.PlaneGeometry(4.2,4.2),small);
      d.position.set(s*7.02,7.76-10.95,1.75+1.9);d.rotation.y=-s*.16;d.frustumCulled=false;d.renderOrder=4;o.add(d);
    }
    return o;
  })();
  // Light that moves: streams that fall from the floating isles, springs
  // that rise out of the lake, and arcs of the five colours. One quad each,
  // turned about its own upright axis to meet the visitor.
  const radiant=(()=>{
    const g=new T.InstancedBufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
    const n=48,at=new T.InstancedBufferAttribute(new Float32Array(n*4),4),form=new T.InstancedBufferAttribute(new Float32Array(n*4),4);
    g.setAttribute('at410',at);g.setAttribute('form410',form);g.instanceCount=0;
    const m=new T.ShaderMaterial({name:'蓋中佛國 · 光流',uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
      blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
      vertexShader:`
        attribute vec4 at410,form410;uniform float flip410;varying vec3 W;varying vec2 q;varying vec4 f;
        void main(){
          vec3 c=at410.xyz;f=form410;
          vec2 d=normalize(vec2(cameraPosition.x-c.x,cameraPosition.z-c.z)+vec2(0.,.001));
          vec3 side=f.x>1.5?vec3(1.,0.,0.):vec3(d.y,0.,-d.x);
          q=vec2(position.x,position.y);
          vec3 w=c+side*position.x*f.y+vec3(0.,(f.x<.5?position.y-1.:position.y)*f.z,0.);
          W=w;w.y*=flip410;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
        }`,
      fragmentShader:K.air+`
        varying vec3 W;varying vec2 q;varying vec4 f;
        float vein(float x,float seed){float i=floor(x),v=hash410(vec2(i,seed));return pow(.5-.5*cos(6.2832*x),1.5)*smoothstep(.15,.6,v);}
        void main(){
          if(W.y<0.||border410(place410())>1.03&&flip410>0.)discard;
          vec3 white=vec3(1.12,1.16,1.18),c=vec3(0.);float a=0.,t=time410;
          if(f.x<.5){
            // Falling: fine veins, thinner and lighter as they descend.
            float y=1.-q.y,x=q.x*(1.+.12*y);
            float body=1.-smoothstep(.55,1.,abs(q.x)+.10*sin(y*5.+f.w*9.));
            float v=.6*vein(x*13.+f.w*7.,f.w)+.5*vein(x*29.+3.,f.w+2.);
            float run=.55+.45*sin(6.2832*(y*3.2-t*(.42+.2*f.w))+x*7.);
            a=body*(.26+.74*v*run)*(1.-smoothstep(.45,1.,y))*smoothstep(0.,.03,y)*.82;
            c=mix(horizon410,white,.62)+glow410*.16*run*v;
          }else if(f.x<1.5){
            // Rising: a slender spring that opens like a flower and rains back.
            float y=q.y,open=.05+.95*pow(y,3.)*smoothstep(0.,.3,y);
            float r=abs(q.x);
            float stem=exp(-sq410(q.x/(.045+.05*y)))*(1.-smoothstep(.72,.98,y));
            float veil=0.;
            for(int i=0;i<4;i++){
              // Four parabolic sheets, each thrown a little wider.
              float k=.24+.22*float(i),top=.97-.10*float(i),h=top-(top-.02)*sq410((r-k*.36)/k)*step(k*.36,r)-(.10*sq410((r-k*.36)/k))*step(r,k*.36);
              float e=y-h;
              veil+=exp(-sq410(e/.017))*(.55+.45*sin(40.*r-t*5.+float(i)*2.))*step(r,k*1.36);
            }
            a=clamp(stem*(.55+.45*sin(18.*y-t*6.))+.72*veil,0.,1.)*.86*smoothstep(0.,.02,y);
            c=mix(horizon410,white,.72)+glow410*.22*veil;
          }else{
            // An arc of the five colours, clear as glass.
            vec2 p=vec2(q.x,q.y);float r=length(p),band=(r-.86)/.115;
            float in1=smoothstep(0.,.16,band)*(1.-smoothstep(.84,1.,band));
            vec3 five=.56+.56*cos(6.2832*(band*.82+vec3(.02,.36,.68)));
            a=in1*.27*smoothstep(.02,.24,p.y);
            c=five*1.25+.12;
          }
          if(a<.004)discard;
          gl_FragColor=vec4(c*a,a);
        }`});
    const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=6;
    o.userData.fill=list=>{
      const k=min(n,list.length);
      list.slice(0,k).forEach(([kind,x,y,z,s,h],i)=>{
        at.setXYZW(i,x,y,z,0);form.setXYZW(i,{stream:0,spring:1,arc:2}[kind],s,h,(i*.618)%1);
      });
      g.instanceCount=k;at.needsUpdate=form.needsUpdate=true;o.visible=k>0;
    };
    return o;
  })();
  // Two small jewels of our own. 寶幢, a tiered banner of silk on a jewel
  // post, and 瓔珞, one hanging curve of pearls between two points.
  function turned(rows,n=12){
    const p=[],nn=[],hue=[],fin=[],idx=[],col=new T.Color();
    for(let j=0;j<rows.length-1;j++){
      const [r0,y0]=rows[j],[r1,y1,h,f]=rows[j+1];if(h===undefined)continue;
      col.set(h);const base=p.length/3,l=hypot(r1-r0,y1-y0)||1;
      for(let i=0;i<=n;i++){
        const a=i/n*2*PI;
        for(const [r,y] of [[r0,y0],[r1,y1]]){p.push(sin(a)*r,y,cos(a)*r);nn.push(sin(a)*(y0-y1)/-l,(r0-r1)/l,cos(a)*(y0-y1)/-l);hue.push(col.r,col.g,col.b);fin.push(f);}
        if(i<n){const b=base+2*i;idx.push(b,b+2,b+1,b+1,b+2,b+3);}
      }
    }
    return pack410(p,nn,hue,fin,idx);
  }
  function pack410(p,nn,hue,fin,idx){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));
    g.setAttribute('jewel',new T.Float32BufferAttribute(hue,3));g.setAttribute('finish',new T.Float32BufferAttribute(fin,1));
    g.setIndex(idx);return g;
  }
  function banner(){
    // Seven tiers of clear silk, each flaring to a gold lip like a small
    // canopy, on a crystal post. The stone colours are those of the land.
    const G='#ffcf62',rows=[[.36,0],[.46,.10,G,0],[.26,.34,G,0],[.085,.50,G,0],[.085,1.9,'#bfe8ff',2],[.70,1.92,G,0]];
    for(let i=0;i<7;i++){
      const y=1.95+i*.80,r=.80-.072*i;
      rows.push([r,y+.05,G,0],[r*.985,y+.10,'#fff6ea',6],[r*.80,y+.30,'#ffdc8c',5],[r*.62,y+.54,'#ffd070',5],[r*.54,y+.74,'#ffe7b0',5],[r*.50,y+.78,G,0]);
      if(i<6)rows.push([r-.072,y+.80,'#18a890',1]);
    }
    rows.push([.20,7.62,G,0],[.10,7.72,G,0],[.10,7.84,G,0],[.27,8.06,'#7fd8ff',2],[.24,8.30,'#7fd8ff',2],[.05,8.66,'#7fd8ff',2],[.0,8.9,G,0]);
    return turned(rows,LOW?10:18);
  }
  function garland(){
    // Unit span along X, hanging one third of its span.
    const p=[],nn=[],hue=[],fin=[],idx=[],col=new T.Color(),n=LOW?25:45;
    const ball=new T.IcosahedronGeometry(1,LOW?0:1),bp=ball.attributes.position;
    const add=(x,y,r,h,f,tall=1)=>{
      col.set(h);const b=p.length/3;
      for(let k=0;k<bp.count;k++){p.push(x+bp.getX(k)*r,y+bp.getY(k)*r*tall,bp.getZ(k)*r);nn.push(bp.getX(k),bp.getY(k)/tall,bp.getZ(k));hue.push(col.r,col.g,col.b);fin.push(f);idx.push(b+k);}
    };
    for(let i=0;i<n;i++){
      const t=i/(n-1)*2-1,y=-.30*(1-t*t),big=i%6===0;
      add(t*.5,y,big?.0125:.0075,big?'#ffcf62':'#fff6ea',big?0:6);
      if(big&&i&&i<n-1){
        for(let k=1;k<4;k++)add(t*.5,y-.012-.017*k,.0055,'#fff6ea',6);
        add(t*.5,y-.095,.0125,['#7fd8ff','#ff8fb4','#8ff0c8'][i/6%3|0],2,1.9);
      }
    }
    return pack410(p,nn,hue,fin,idx);
  }
  // Petals and sparks. Some fall over the lake, some leave the land.
  const drift=(()=>{
    const n=LOW?90:230,p=[],nn=[],uv=[],idx=[];
    for(let j=0;j<=4;j++)for(let i=-1;i<=1;i++){
      const t=j/4,w=.5*Math.pow(t+.06,.7)*Math.pow(1.02-t,.55)*1.35;
      p.push(i*w,t-.5,.20*i*i*w-.22*t*t);uv.push(i,t);nn.push(-.3*i,.2*t,1);
      if(j&&i<1){const b=(j-1)*3+i+1;idx.push(b,b+1,b+4,b,b+4,b+3);}
    }
    const g=new T.InstancedBufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
    const s=[];let r=777;const rnd=()=>{r=(Math.imul(1664525,r)+1013904223)>>>0;return r/4294967296;};
    for(let i=0;i<n;i++)s.push(rnd(),rnd(),rnd(),rnd());
    g.setAttribute('seed410',new T.InstancedBufferAttribute(new Float32Array(s),4));g.instanceCount=n;
    const m=new T.ShaderMaterial({name:'蓋中佛國 · 天華',uniforms:u,side:T.DoubleSide,transparent:true,depthWrite:true,
      blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
      vertexShader:`
        attribute vec4 seed410;uniform float time410;varying vec3 W,N,hue;varying vec2 st;varying float fade;
        mat3 turn(vec3 a,float t){a=normalize(a);float s=sin(t),c=cos(t),k=1.-c;
          return mat3(k*a.x*a.x+c,k*a.x*a.y+a.z*s,k*a.x*a.z-a.y*s,k*a.x*a.y-a.z*s,k*a.y*a.y+c,k*a.y*a.z+a.x*s,k*a.x*a.z+a.y*s,k*a.y*a.z-a.x*s,k*a.z*a.z+c);}
        void main(){
          vec4 s=seed410;float t=time410;
          float life=fract(s.w+t*(.028+.02*s.y));
          bool ring=s.z>.66;
          vec3 at;
          if(ring){
            // A slow wreath where the land passes into the air.
            float a=6.2832*(s.x+life*.35)+.3*sin(t*.2+s.y*9.);
            at=vec3(sin(a)*(17.5+3.*s.y),8.4-cos(a)*(11.6+2.*s.y),5.*(s.y-.35)+2.*sin(t*.4+s.x*20.));
          }else{
            at=vec3((s.x-.5)*46.,25.-31.*life,16.-34.*s.y);
            // The Buddha stays clear of every petal in front.
            at.x+=sign(at.x)*5.4*exp(-abs(at.x)*.16)*smoothstep(-3.,1.,at.z);
            at.x+=1.6*sin(t*.5+s.y*20.)+1.2*sin(life*17.+s.x*9.);at.z+=1.3*cos(t*.43+s.x*17.);
          }
          float size=mix(.24,.72,s.y*s.y)*(ring?1.05:.92);
          mat3 m=turn(vec3(s.x-.5,s.y-.3,s.z-.5),t*(.5+s.y)+s.w*30.);
          vec3 w=at+m*position*size;
          W=w;N=m*normal;st=uv;
          fade=smoothstep(0.,.08,life)*(1.-smoothstep(.9,1.,life));
          vec3 h=.5+.5*cos(6.2832*(s.x*2.7+vec3(0.,.36,.66)));
          hue=mix(vec3(1.,.55,.66),h*vec3(1.,.8,1.)+.12,.45);
          if(fract(s.x*13.)<.25)hue=vec3(1.,.72,.24);
          gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
        }`,
      fragmentShader:K.air+`
        varying vec3 W,N,hue;varying vec2 st;varying float fade;
        void main(){
          if(W.y<.1&&W.z<19.&&abs(W.x)<22.)discard;
          float gone=border410(place410());
          if(gone>1.16)discard;
          vec3 n=normalize(N),V=normalize(cameraPosition-W);if(dot(n,V)<0.)n=-n;
          float nl=dot(n,sun410),rim=pow(1.-max(0.,dot(n,V)),2.);
          vec3 c=mix(vec3(1.,.93,.86),hue,smoothstep(.0,.75,st.y)*.85+.15);
          c*=.62+.75*max(nl,0.)+.60*max(-nl,0.)+.3*rim;
          float a=fade*(1.-smoothstep(1.0,1.16,gone))*.94;
          if(flip410<0.||a<.02)discard;
          gl_FragColor=vec4(c*a,a);
        }`});
    const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=7;return o;
  })();
  // Which models of the garden stand in for each part of a land.
  function model(kind){
    const first=(...names)=>{for(const n of names){const o=K.find(n);if(o){if(typeof liuli455!=='undefined')liuli455.mark(o);return o.geometry;}}return null;};
    const grove=sanctuary403.orchard.groups[1];
    const near=grove.group.find(o=>o.userData.lod404===2),wide=realm402.top.children[1];
    switch(kind){
      case 'dais':return [first('水庭 · 金縷蓮華樹臺'),K.stone];
      case 'drum':return [first('彌勒菩薩 · 琉璃金輪與蓮心'),K.stone];
      // R468. The pool's lotus with its broad level 蓮蓬: one can see where they sit.
      case 'throne':return [poollotus468.still('full',{pod:.74,rings:5}),K.petal];
      case 'seat':return [poollotus468.still(LOW?'low':'mid',{pod:.7,rings:5}),K.petal];
      case 'lotus':return [poollotus468.still('low'),K.petal];
      case 'pad':return [padGeo,K.pad];
      // The visitor's own two walking figures attend the Buddha here.
      case 'white':case 'rose':{
        const o=walking408[kind==='white'?'blue':'red'];
        if(!o.ready)return model('mini');
        // Phones take the small mesh of its own, with the paint in its corners.
        return [o.level(LOW?2:0),LOW?K.material({FAIR410:1}):K.material({TEXTURED410:1},{map410:o.materials[0].uniforms.uMap,balance410:{value:new T.Vector4(...(kind==='white'?[1.0,1.0,1.03,1.02]:[1.05,1.12,1.16,.90]))}})];
      }
      // The seated Bodhisattvas of the two halls, here among the listeners.
      case 'song':case 'smile':{
        const o=K.find(kind==='song'?'觀世音菩薩 · 宋式':'彌勒菩薩 · 微笑'),v=o?.material.uniforms;
        if(!o)return model('mini');
        const map=v&&(v.uSong||v.hAlbedo||v.uMap||Object.values(v).find(e=>e.value?.isTexture&&e.value.image?.width>=512));
        return [o?.geometry,map&&K.material({TEXTURED410:1},{map410:map,balance410:{value:new T.Vector4(1.02,1.02,1.03,1)}})];
      }
      case 'listener':return [first(LOW?'十方菩薩 · 天際':'十方菩薩 · 飛行'),K.figure];
      case 'tree':return [(LOW?wide:near).geometry,K.tree];
      case 'grove':return [wide.geometry,K.tree];
      case 'pagoda7':return [first(LOW?'光明臺 · 7重飛簷 · 2':'光明臺 · 7重飛簷 · 1'),K.stone];
      case 'pagoda3':return [first('光明臺 · 3重飛簷 · 1'),K.stone];
      case 'mini':return [emanation408.levels[2],K.material({TINTED410:1})];
      case 'float':return model('isle');
      case 'banner':return [banner(),K.stone];
      case 'garland':return [garland(),K.stone];
      case 'mani':return [first('頂上摩尼 · 遠'),K.stone];
      case 'far':return [first('光明臺 · 7重飛簷 · 2'),K.stone];
      case 'isle':return [first('光明臺 · 蓮瓣水晶座 · 2'),K.stone];
      case 'pavilion':return [first('外園 · 八角重簷寶閣'),K.plain];
      case 'rotunda':return [first('明月圓殿 · 遠景'),K.stone];
      case 'house':return [first('瓔珞水邸 · 遠景'),K.stone];
      case "tent":return [first('水精華館 · 遠景'),K.stone];
      case 'buddha':{const b=K.body();return [b.geometry,b.material];}
    }
  }
  let cup=null;const small=()=>cup=cup||poollotus468.still('tiny');
  const models=new Map();
  const stage=new T.OrthographicCamera(-62,62,62,-62,1,320),shade={size:LOW?512:1536,t:null,stale:true};
  function prepare(){
    const s=LOW||budget404.quick?0:4;
    for(let i=0;i<2;i++)targets.push(target(s,true));
    targets.push(target(0,false));targets[2].texture.generateMipmaps=true;targets[2].texture.minFilter=T.LinearMipmapLinearFilter;
    shade.t=new T.WebGLRenderTarget(shade.size,shade.size,graphics404.caps.hdr?
      {type:T.FloatType,format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter}:
      {type:T.UnsignedByteType,format:T.RGBAFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
    u.shade410.value=shade.t.texture;u.shadeTexel410.value=1/shade.size;
    stage.position.copy(u.sun410.value).multiplyScalar(150).add(new T.Vector3(0,6,-20));
    stage.lookAt(0,6,-20);stage.updateMatrixWorld();stage.updateProjectionMatrix();
    u.shadeAt410.value.multiplyMatrices(stage.projectionMatrix,stage.matrixWorldInverse);
    world.add(veil,lake,nimbus,radiant,drift);
    ready=true;
  }
  const pose=new T.Object3D(),tint=new T.Color();
  // R505. A land is put together apart from the one in view, some time before
  // it is shown. Then only the exchange falls into the frame that changes.
  let made505=null;
  function ahead(i){
    if(shown===i||made505?.i===i)return;
    if(made505)for(const b of made505.batches)b.dispose();
    made505=make(i);
    warm497.soon(made505.batches);
  }
  // Every model of the ten lands once, one to a call. True when all are there.
  const kinds505=[];let studied=-1;
  function study(){
    if(!ready)prepare();
    if(!kinds505.length&&studied<landscapes410.lands.length-1)
      for(const row of landscapes410.compose(++studied).list)if(!/^(stream|spring|arc)$/.test(row[0])&&!models.has(row[0])&&!kinds505.includes(row[0]))kinds505.push(row[0]);
    const kind=kinds505.pop();
    if(kind){models.set(kind,model(kind));return false;}
    return studied>=landscapes410.lands.length-1;
  }
  function make(i){
    if(!ready)prepare();
    const {list,o,colour}=landscapes410.compose(i),groups=new Map(),batches=[];
    // Near and far copies of a model are drawn from different lists.
    const near=new Set(LOW||budget404.quick?['buddha','throne','dais','listener','white','rose','seat','song','smile']:['buddha','throne','dais','listener','white','rose','seat','song','smile','rotunda','house','tent']);
    for(const row of list){
      if(/^(stream|spring|arc)$/.test(row[0]))continue;
      const far=!near.has(row[0])&&(LOW||budget404.quick||hypot(row[1],row[3])>72),key=row[0]+(far?'/1':'/0');
      if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row);
    }
    for(const [key,rows] of groups){
      const [kind,level]=key.split('/');
      if(!models.has(kind))models.set(kind,model(kind));
      const [g,m]=models.get(kind);
      if(!g){console.warn('蓋中佛國缺少模型',kind);continue;}
      const mesh=new T.InstancedMesh(landLight410(kind,g,+level),m,rows.length);
      mesh.userData.main=mesh.geometry;mesh.userData.light=kind==='lotus'?small():landLight410(kind,g,1);
      mesh.name='蓋中佛國 · '+kind;mesh.frustumCulled=false;
      rows.forEach(([,x,y,z,s,yaw,c],j)=>{
        pose.position.set(x,y,z);pose.rotation.set(0,yaw,0);pose.scale.setScalar(s);pose.updateMatrix();
        mesh.setMatrixAt(j,pose.matrix);mesh.setColorAt(j,tint.set('#'+c));
      });
      mesh.userData.kind=kind;batches.push(mesh);
    }
    return {i,batches,list,o,colour};
  }
  function build(i){
    const next=made505?.i===i?made505:make(i);made505=null;
    for(const b of batches){root.remove(b);b.dispose();}
    batches=next.batches;for(const b of batches)root.add(b);
    const {list,o,colour}=next;
    radiant.userData.fill(list.filter(r=>/^(stream|spring|arc)$/.test(r[0])));
    const [a,b,c]=o.sky.map(colour);
    u.zenith410.value.copy(a).multiplyScalar(1.45);u.middle410.value.copy(b).multiplyScalar(1.35);u.horizon410.value.copy(c).multiplyScalar(1.22);
    u.glow410.value.copy(colour(o.glow)).multiplyScalar(1.15);u.ground410.value.copy(colour(o.ground));
    o.tones.forEach((h,j)=>u.tones410.value[j].copy(colour(h)));
    lake.material.uniforms.deep410.value.copy(colour(o.water[0]));lake.material.uniforms.shoal410.value.copy(colour(o.water[1]));
    u.heart410.value.set(0,11.1,-1.6);
    shown=i;shade.stale=true;
  }
  // Shadows and reflections need only the outline of each model.
  function thin(on){for(const b of batches)b.geometry=on?b.userData.light:b.userData.main;}
  // Where the eye stands in the land. Straight ahead the two worlds turn
  // together. Towards the sides the land turns more slowly, and from behind
  // the canopy one again meets the Buddha's face, without any jump.
  const heading=new T.Matrix4(),lift=new T.Matrix4(),q=new T.Vector3(),c=new T.Vector3(),base=new T.Matrix4();
  const basis=new T.Matrix4(),shift=new T.Matrix4(),size=new T.Vector2(),flip=new T.Matrix4().makeScale(1,-1,1);
  function frame(at,yaw,R,k,camera){
    q.subVectors(camera.position,at);
    const d=max(.01,q.length()),flat=hypot(q.x,q.z);
    const turn=atan2(sin(atan2(q.x,q.z)-yaw),cos(atan2(q.x,q.z)-yaw));
    const inner=1.12*sin(turn)*(1-.10*cos(turn));
    const el=atan2(q.y,flat),up=.105+.40*Math.tanh((el+.02)*.9)+.0*el;
    const rise=max(.06,up);
    // Rotation that carries the real line of sight onto the inner one.
    const A=atan2(q.x,q.z);
    heading.makeRotationY(inner-A);
    // Tilt about the horizontal axis at right angles to the line of sight.
    const ax=c.set(cos(inner),0,-sin(inner));
    lift.makeRotationAxis(ax,-(rise-el));
    base.multiplyMatrices(lift,heading);
    // eye in land = heart + R(q)*k ; orientation = R * camera
    basis.extractRotation(camera.matrixWorld);
    basis.premultiply(base);
    q.applyMatrix4(base).multiplyScalar(k).add(HEART);
    basis.setPosition(q);
    return {d,matrix:basis,depth:0};
  }
  const view=new T.Vector3(),old=new T.Color(),lastEye511=new T.Matrix4();
  let stageTick511=0,mirrorTick511=0,lastFront511=-1,lastLand511=-1,lastFull511=-1,lastW511=0,lastH511=0;
  function sameMat511(a,b){for(let i=0;i<16;i++)if(abs(a[i]-b[i])>3e-4)return false;return true;}
  function region(at,R,camera){
    view.copy(at).applyMatrix4(camera.matrixWorldInverse);
    const D=-view.z;if(D<.05)return null;
    const t=1/camera.projectionMatrix.elements[5],s=1/camera.projectionMatrix.elements[0];
    const W=WIDE*R*1.18,H=TALL*R*1.18;
    const x0=max(-1,(view.x-W)/(D*s)),x1=min(1,(view.x+W)/(D*s)),y0=max(-1,(view.y-H)/(D*t)),y1=min(1,(view.y+H)/(D*t));
    if(x1-x0<.004||y1-y0<.004)return null;
    return {D,s,t,x0,x1,y0,y1,cx:view.x/(D*s),cy:view.y/(D*t),hx:WIDE*R/(D*s),hy:TALL*R/(D*t)};
  }
  function render(e,time,camera,full){
    // e: {at, yaw, R, land}
    if(!ready||shown!==e.land)build(e.land);
    const r=region(e.at,e.R,camera);if(!r)return null;
    const swell=1+1.25*(1-full)*(1-full),k=REACH/(WIDE*e.R)*swell;
    const f=frame(e.at,e.yaw,e.R,k,camera);
    size.set(+renderer.domElement.width||innerWidth,+renderer.domElement.height||innerHeight);
    const cap=LOW?620:budget404.quick?760:budget404.balanced?1000:1500;
    let w=(r.x1-r.x0)*.5*size.x,h=(r.y1-r.y0)*.5*size.y;
    const over=min(1,cap/max(w,h));w=max(8,Math.round(w*over/8)*8);h=max(8,Math.round(h*over/8)*8);
    const t=targets[front];
    const resized=t.width<w||t.height<h||t.width>w*1.7||t.height>h*1.7;
    if(resized){t.setSize(Math.ceil(w*1.06/16)*16,Math.ceil(h*1.06/16)*16);}
    const half=LOW?0:.5,m=targets[2];
    const near=max(.35,f.d*k*.05),far=2600;
    const still511=!resized&&!shade.stale&&front===lastFront511&&shown===lastLand511&&w===lastW511&&h===lastH511&&abs(full-lastFull511)<1e-3&&sameMat511(f.matrix.elements,lastEye511.elements);
    if(still511&&(++stageTick511&1)){
      return {rect:r,target:t,uv:[w/t.width,h/t.height],near,far,k,d:f.d};
    }
    if(!still511)stageTick511=0;
    lastFront511=front;lastLand511=shown;lastFull511=full;lastW511=w;lastH511=h;lastEye511.copy(f.matrix);
    const drawMirror511=half&&(!still511?(mirrorTick511++&1)===0:(mirrorTick511++%3)===0||m.width<16);
    for(const cam of [eye,mirror]){
      cam.near=near;cam.far=far;
      cam.projectionMatrix.makePerspective(r.x0*r.s*near,r.x1*r.s*near,r.y1*r.t*near,r.y0*r.t*near,near,far);
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      cam.matrixWorld.copy(f.matrix);
      cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    }
    u.time410.value=reduceMotion?6:time;u.open410.value=full;
    const target0=renderer.getRenderTarget(),auto=renderer.autoClear,xr=renderer.xr.enabled,tone=renderer.toneMapping;
    const shadows=renderer.shadowMap.autoUpdate,alpha=renderer.getClearAlpha();renderer.getClearColor(old);
    renderer.shadowMap.autoUpdate=false;renderer.xr.enabled=false;
    const before=renderer.info.render.triangles,calls=renderer.info.render.calls;
    try{
      if(shade.stale){
        shade.stale=false;
        veil.visible=lake.visible=nimbus.visible=radiant.visible=drift.visible=false;
        thin(true);world.overrideMaterial=K.depth;renderer.setClearColor(0xffffff,1);
        renderer.setRenderTarget(shade.t);renderer.clear();renderer.render(world,stage);
        world.overrideMaterial=null;thin(false);
        veil.visible=lake.visible=nimbus.visible=radiant.visible=drift.visible=true;
      }
      renderer.setClearColor(0x000000,0);
      if(drawMirror511){
        // The same land standing on its head, for the still water.
        const mw=max(8,Math.round(w*half)),mh=max(8,Math.round(h*half));
        if(m.width!==mw||m.height!==mh)m.setSize(mw,mh);
        u.flip410.value=-1;root.scale.y=-1;nimbus.position.y=-10.95;nimbus.scale.y=-1;
        lake.visible=drift.visible=false;thin(true);
        u.pane410.value.set(0,0,1,1);
        veil.material.uniforms.unproject410.value.multiplyMatrices(eye.matrixWorld,eye.projectionMatrixInverse);
        veil.material.uniforms.from410.value.setFromMatrixPosition(eye.matrixWorld);
        renderer.setRenderTarget(m);renderer.clear();renderer.render(world,mirror);
        u.flip410.value=1;root.scale.y=1;nimbus.position.y=10.95;nimbus.scale.y=1;
        lake.visible=drift.visible=true;thin(false);
      }
      const lw=lake.material.uniforms;lw.image410.value=m.texture;lw.screen410.value.set(w,h);lw.mirrored410.value=half?1:0;
      // Pixel to flower coordinates of the border.
      const px=(r.cx-r.x0)/(r.x1-r.x0)*w,py=(r.cy-r.y0)/(r.y1-r.y0)*h;
      u.pane410.value.set(px,py,(r.x1-r.x0)/(w*r.hx),(r.y1-r.y0)/(h*r.hy));
      veil.material.uniforms.unproject410.value.multiplyMatrices(eye.matrixWorld,eye.projectionMatrixInverse);
      veil.material.uniforms.from410.value.setFromMatrixPosition(eye.matrixWorld);
      t.viewport.set(0,0,w,h);t.scissor.set(0,0,w,h);t.scissorTest=true;
      renderer.setRenderTarget(t);renderer.clear();renderer.render(world,eye);
    }finally{
      world.overrideMaterial=null;thin(false);
      renderer.setRenderTarget(target0);renderer.autoClear=auto;renderer.xr.enabled=xr;
      renderer.shadowMap.autoUpdate=shadows;renderer.setClearColor(old,alpha);
    }
    cost={triangles:renderer.info.render.triangles-before,calls:renderer.info.render.calls-calls,width:w,height:h};
    return {rect:r,target:t,uv:[w/t.width,h/t.height],near,far,k,d:f.d};
  }
  return {render,build,ahead,study,model,targets,swap(){front=1-front;},get previous(){return targets[1-front];},HEART,REACH,WIDE,TALL,DROP,world,root,eye,lake,nimbus,get cost(){return cost;},shadow:{material:K.depth,get target(){return shade.t;}},get shown(){return shown;},get batches(){return batches;}};
})();
