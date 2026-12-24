// T0365, 343a05: 一一寶珠有八萬四千光，一一光作八萬四千異種金色，一一金色遍其寶土，處處變化，
// 各作異相；或為金剛臺，或作真珠網，或作雜花雲，於十方面隨意變現，施作佛事。
// The same nine hundred lights become a terrace of adamant, then a net of pearls across the
// sky, then clouds of flowers. Nothing is swapped: every light keeps its identity throughout.
TEXT.forms449={t:'一一寶珠有八萬四千光，一一光作八萬四千異種金色，一一金色遍其寶土，處處變化，各作異相；或為金剛臺，或作真珠網，或作雜花雲，於十方面隨意變現，施作佛事。',s:'《佛說觀無量壽佛經》第七觀',place:'珠光變現'};
const forms449=wish442.add((()=>{
  const {T,motes,chime,smooth,tones}=mind441,N=LOW?420:960,uni={...shared,uAge:{value:0},uOut:{value:0},uForm:{value:new T.Vector4()},uFrom:{value:new T.Vector3()},uNet:{value:0},uFrom2:{value:new T.Vector4()}},TIER=[[12.5,0],[9.6,2.1],[6.9,4.2]];
  const root=new T.Group();root.name='珠光變現';root.visible=false;scene.add(root);
  const rnd=(i,k)=>{const s=Math.sin(i*127.1+k*311.7)*43758.5453;return s-Math.floor(s);};
  // One body with three shapes: a cut octahedron, a pearl, and a lotus of twelve petals. It is
  // twelve leaves from the start: closed edge to edge they are the sphere, opened they are petals.
  function body(){
    const U=LOW?4:6,V=LOW?2:4,ball=[],A=[],C=[],leaf=[],ix=[],v=new T.Vector3();
    for(let k=0;k<12;k++){const up=k<6?1:-1,az=(k%6+(up<0?.5:0))/6*6.28319,b=ball.length/3;
      for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){const u=i/U,e=j/V*2-1,th=u*Math.PI/2,a=az+e*Math.PI/6;
        v.set(Math.sin(a)*Math.sin(th),up*Math.cos(th),Math.cos(a)*Math.sin(th));ball.push(v.x,v.y,v.z);
        const o=1/(Math.abs(v.x)+Math.abs(v.y)*.72+Math.abs(v.z)),c=Math.min(o,.86/Math.max(Math.abs(v.x)+Math.abs(v.z),.001)*.92);A.push(v.x*c,v.y*c*1.12,v.z*c);
        // the inner six stand, the outer six spread
        const L=up>0?.86:1.22,W=(up>0?.33:.45)*(.3+.7*Math.min(1,u*2.6)),r=.05+u*L*(1-.12*u),h=(up>0?.92:.42)*Math.pow(u,1.5)+(up>0?.02:-.06)+.16*e*e*W*u,x=e*W;
        C.push(Math.sin(az)*r+Math.cos(az)*x,h-.12,Math.cos(az)*r-Math.sin(az)*x);leaf.push(u,e);}
      for(let i=0;i<U;i++)for(let j=0;j<V;j++){const q=b+i*(V+1)+j,t=q+V+1;ix.push(q,q+1,t,q+1,t+1,t);}}
    const open=new T.BufferGeometry();open.setAttribute('position',new T.Float32BufferAttribute(C,3));open.setIndex(ix);open.computeVertexNormals();
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ball,3));g.setAttribute('cut449',new T.Float32BufferAttribute(A,3));
    g.setAttribute('bloom449',new T.Float32BufferAttribute(C,3));g.setAttribute('face449',open.attributes.normal);g.setAttribute('leaf449',new T.Float32BufferAttribute(leaf,2));g.setIndex(ix);return g;
  }
  let ready=false,show=null,strings=null,adamant=null;
  function build(){
    ready=true;
    const fields=[['a449',4],['b449',4],['c449',4],['hue449',4]],lights=mind441.pool(N,body(),new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.DoubleSide,
      vertexShader:mind441.GLSL+`uniform float uAge,uOut,uTime;uniform vec4 uForm;uniform vec3 uFrom;attribute vec3 cut449,bloom449,face449;attribute vec2 leaf449;attribute vec4 a449,b449,c449,hue449;
        varying vec3 w,nn,o,pn;varying vec2 leaf;varying vec4 hue;varying vec3 form;varying float born;
        void main(){
          hue=hue449;leaf=leaf449;float d=hue449.w;
          // each light sets out in its own time
          float ab=ease441(uForm.x*1.5-.5*d),bc=ease441(uForm.y*1.5-.5*d),in0=ease441(uAge*.34-.7*d),out0=ease441(uOut*1.5-.5*d);
          form=vec3((1.-ab),ab*(1.-bc),bc);born=in0*(1.-out0);
          vec3 A=a449.xyz,B=b449.xyz,D=c449.xyz;
          vec3 p=mix(mix(A,B,ab),D,bc);
          // on the way they swing wide, as birds do
          float move=ab*(1.-ab)+bc*(1.-bc)+in0*(1.-in0);vec3 swirl=vec3(sin(d*40.+uTime*.7),.6*cos(d*23.+uTime*.5),cos(d*31.-uTime*.6));p+=swirl*move*7.;
          p=mix(uFrom+swirl*3.,p,in0);p+=vec3(0.,1.,0.)*out0*9.+.05*swirl*(1.-ab*(1.-bc));
          float size=mix(mix(a449.w,b449.w,ab),c449.w,bc)*(.25+.75*in0)*(1.-.8*out0);
          vec3 q=cut449*form.x+position*form.y+bloom449*form.z;float t=d*40.+uTime*.12*(form.z+.2*form.x),c=cos(t),s=sin(t);
          // flowers of the cloud lean to every side; diamonds stand upright
          float tilt=form.z*(sin(d*91.)*1.1),ct=cos(tilt),st=sin(tilt);
          mat3 turn=mat3(1.,0.,0.,0.,ct,st,0.,-st,ct)*mat3(c,0.,-s,0.,1.,0.,s,0.,c);q=turn*q;pn=turn*face449;
          o=q;nn=normalize(position);p+=q*size;vec4 g=modelMatrix*vec4(p,1.);w=g.xyz;gl_Position=projectionMatrix*viewMatrix*g;}`,
      fragmentShader:aurum411+mind441.PETAL+`uniform float uTime;varying vec3 w,nn,o,pn;varying vec2 leaf;varying vec4 hue;varying vec3 form;varying float born;
        vec3 sky(vec3 d){return mix(vec3(.75,1.12,1.5),vec3(.08,.36,1.),smoothstep(-.1,.8,d.y))+vec3(1.5,1.2,.8)*pow(max(0.,dot(d,normalize(vec3(.35,.8,.5)))),16.);}
        void main(){if(born<.01)discard;
          vec3 v=normalize(cameraPosition-w),f=normalize(cross(dFdx(w),dFdy(w))),n=normalize(mix(f,normalize(nn),form.y*.96));if(dot(n,v)<0.)n=-n;
          vec3 L=normalize(vec3(.35,.8,.5)),r=reflect(-v,n);float nv=clamp(dot(n,v),0.,.99999),rim=pow(1.-nv,2.8),key=.5+.5*dot(n,L);
          vec3 gold=vec3(1.25,.8,.24);
          // adamant: white fire with a breath of the spectrum
          vec3 fire=.5+.5*cos(6.2832*(dot(r,vec3(.9,.7,.5))*1.2+vec3(0.,.33,.67)));
          vec3 gem=mix(vec3(.5,.78,1.08),gold,.28)*(.42+.5*key)+sky(r)*(.22+.6*rim)+fire*.36*pow(max(0.,1.-abs(dot(r,L)-.6)),4.)+vec3(1.4)*pow(max(0.,dot(r,L)),60.);
          vec3 pearl=mix(vec3(1.05,.86,.94),vec3(1.06,1.04,.98),key)*(.86+.26*key)+.42*rim*(.6+.4*cos(6.28*(rim+vec3(0.,.33,.67))))+vec3(1.)*pow(max(0.,dot(r,L)),50.);
          // the leaf's outline draws in as it opens, and light goes through it
          float u=clamp(leaf.x,.02,1.),wide=mix(1.2,pow(max(0.,1.-pow(abs(u-.6)/(u<.6?.72:.405),2.3)),.6),smoothstep(.25,.9,form.z)),e=leaf.y/max(wide,.02);
          float aa=max(fwidth(leaf.y)/max(wide,.05),.01),keep=1.-smoothstep(1.-aa,1.+aa*.5,abs(e));if(keep<.02)discard;
          vec3 m=normalize(pn);if(dot(m,v)<0.)m=-m;vec4 petal=petal441(hue.rgb,u,clamp(e,-1.,1.),m,v);
          vec3 col=gem*form.x+pearl*form.y+petal.rgb*form.z;
          float glow=1.-smoothstep(.0,1.,born)+2.2*(form.x*form.y+form.y*form.z);col=mix(col,vec3(1.6,1.15,.5),clamp(glow,0.,.82));
          gl_FragColor=vec4(col,smoothstep(0.,.3,born)*mix(mix(.9,.98,form.y),petal.a,form.z)*keep);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}),fields,6.6,'珠光變現 · 諸光');
    scene.remove(lights.m);root.add(lights.m);lights.m.visible=true;lights.g.instanceCount=N;
    const D=lights.data,net=[],segs=[];
    // the net: a shallow vault of diamonds of thread, a pearl at every knot
    const RING=LOW?12:19,ARC=Math.floor(N/RING);
    for(let i=0;i<RING;i++)for(let j=0;j<ARC;j++){const r=(i+1)/RING,a=(j+.5*(i%2))/ARC*6.2832,R=24*Math.pow(r,.92);net.push([Math.sin(a)*R,15.5-7.6*r*r+.0,Math.cos(a)*R]);}
    for(let i=0;i<RING-1;i++)for(let j=0;j<ARC;j++){const k=i*ARC+j;segs.push(...net[k],...net[(i+1)*ARC+j],...net[k],...net[(i+1)*ARC+(i%2?(j+1)%ARC:(j+ARC-1)%ARC)]);}
    // the terrace: eight-sided, three steps; the lights stud its edges and crown its corners
    const oct=x=>Math.cos(Math.PI/8)/Math.cos(((x%(Math.PI/4)+Math.PI/4)%(Math.PI/4))-Math.PI/8);
    const stage=i=>{if(i===0)return [0,10.4,0,3.1];if(i<9){const p=i/8*6.2832;return [Math.sin(p)*(TIER[2][0]-.9),8.3,Math.cos(p)*(TIER[2][0]-.9),1.15];}const u=rnd(i,1),k=rnd(i,2),tier=i%3,R=TIER[tier][0],y=TIER[tier][1];
      if(u<.7){const n=[88,72,56][tier],b=Math.floor(k*n)/n*6.2832,up=rnd(i,4)<.6;return [Math.sin(b)*(R+.12)*oct(b),y+(up?2.02:.34),Math.cos(b)*(R+.12)*oct(b),up?.24:.17];}
      const p=Math.floor(k*48)/48*6.2832,h=i%2;return [Math.sin(p)*(h?5:3.4),h?10.4:10.4+1.1*Math.sin(p*4),Math.cos(p)*(h?5:3.4),h?.2:.28];};
    {const pos=[],a=[],ix=[],ring=(r,y,part)=>{const s=pos.length/3;for(let i=0;i<=8;i++){const t=i/8*6.2832;pos.push(Math.sin(t)*r,y,Math.cos(t)*r);a.push(i,part);}return s;};
      const prof=[[0,-5.6,1],[5.4,-3,1],[11.4,-.5,1]];TIER.forEach(([R,y],k)=>prof.push([R,y,0],[R,y+.3,0],[R-.12,y+.36,1],[R-.55,y+.6,1],[R-.55,y+1.5,1],[R-.1,y+1.8,1],[R,y+1.86,0],[R,y+2.1,0],[k<2?TIER[k+1][0]:0,y+2.1,2]));
      for(let i=0;i<prof.length-1;i++){const [r0,y0,m]=prof[i],[r1,y1,m1]=prof[i+1],q=y0===y1?2:Math.max(m,m1),A=ring(r0,y0,q),B=ring(r1,y1,q);for(let k=0;k<8;k++)ix.push(A+k,A+k+1,B+k,A+k+1,B+k+1,B+k);}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('part449',new T.Float32BufferAttribute(a,2));g.setIndex(ix);
      adamant=new T.Mesh(g,new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.DoubleSide,
        vertexShader:'attribute vec2 part449;varying vec3 w,o;varying vec2 part;void main(){o=position;part=part449;vec4 g=modelMatrix*vec4(position,1.);w=g.xyz;gl_Position=projectionMatrix*viewMatrix*g;}',
        fragmentShader:aurum411+`uniform float uTime;uniform vec4 uFrom2;varying vec3 w,o;varying vec2 part;
          vec3 sky(vec3 d){return mix(vec3(.8,1.15,1.5),vec3(.1,.4,1.05),smoothstep(-.1,.8,d.y))+vec3(1.5,1.2,.8)*pow(max(0.,dot(d,normalize(vec3(.35,.8,.5)))),16.);}
          void main(){
            // it is laid from the ground up by a rising line of light, and goes the same way
            float line=uFrom2.x*14.-6.,edge=line-o.y;if(edge<0.)discard;
            vec3 v=normalize(cameraPosition-w),n=normalize(cross(dFdx(w),dFdy(w)));if(dot(n,v)<0.)n=-n;
            float a=atan(o.x,o.z),sec=6.2832/8.,la=mod(a,sec)-sec*.5,rad=length(o.xz),y=mod(o.y,2.1);
            vec2 uv=part.y>1.5?vec2(la*rad,rad):vec2(tan(la)*rad*cos(la),y*1.0);
            // brilliant-cut facets over the whole body
            vec2 c=uv*vec2(.95,1.15),g0=vec2(c.x+c.y,c.x-c.y),f=fract(g0)-.5,id=floor(g0);float side=abs(f.x)>abs(f.y)?sign(f.x):2.*sign(f.y);
            vec3 T0=normalize(cross(vec3(0.,1.,0.)+n*.01,n)),B0=cross(n,T0);vec3 cut=abs(side)<1.5?T0*side:B0*side*.5;vec3 m=normalize(n+.42*cut);
            vec3 L=normalize(vec3(.35,.8,.5)),r=reflect(-v,m),t=refract(-v,m,.55);float nv=max(0.,dot(m,v)),rim=pow(1.-nv,2.6);
            vec3 fire=.5+.5*cos(6.2832*(dot(t,vec3(1.1,.8,.6))*1.4+dot(id,vec2(.13,.21))+vec3(0.,.33,.67)));
            vec3 hue=.5+.5*cos(6.2832*(floor(a/sec+.5)*.125+o.y*.035+vec3(.08,.42,.75)));
            vec3 col=mix(sky(t),hue*vec3(1.05,1.,1.15),.5)*.66+sky(r)*(.16+.7*rim)+fire*(.16+.4*pow(max(0.,dot(t,-L)),2.))+vec3(1.3)*pow(max(0.,dot(r,L)),40.);
            col+=vec3(1.,.95,.85)*(1.-smoothstep(0.,.035,abs(abs(f.x)-abs(f.y))))*.22;
            float gold=part.y<.5?1.:0.;if(part.y>1.5){float k=abs(fract(rad*.5)-.5);gold=max(gold,1.-smoothstep(.03,.06,k));float pet=abs(sin(a*8.))*1.1+ .35;gold=max(gold,1.-smoothstep(.04,.1,abs(rad-3.2-pet*1.3)));}
            if(gold>.01)col=mix(col,gold411(n,v,o,vec3(.86,.34,.032),.22,.95,1.,.003),gold);
            float lip=exp(-edge*2.2)*(1.-smoothstep(.96,1.,uFrom2.x));col+=vec3(1.7,1.2,.55)*lip;
            gl_FragColor=vec4(col,clamp(.7+.28*rim+gold*.3+lip,0.,1.));
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`}));adamant.renderOrder=6.5;adamant.name='金剛臺';adamant.frustumCulled=false;root.add(adamant);}
    for(let i=0;i<N;i++){
      const A=stage(i),B=net[(i*7)%net.length]||net[i%net.length],c=Math.floor(rnd(i,6)*9),t=c*2.39996,cr=5+15*Math.sqrt((c+.5)/9),x=Math.sin(t)*cr,z=Math.cos(t)*cr,y=9+4*rnd(c,7);
      // heaps of blossom: rounder below, piled above, each cloud its own two colours
      const q=rnd(i,8)*6.2832,h=rnd(i,9)*2-1,s=Math.sqrt(1-h*h),R=3.4+1.9*rnd(c,10),bump=.8+.3*Math.sin(q*3+c)*s;
      const M=[x+s*Math.sin(q)*R*1.35*bump,y+(h>0?h:h*.42)*R*.95*bump,z+s*Math.cos(q)*R*1.35*bump,.62+.62*rnd(i,11)];
      D.a449.setXYZW(i,...A);D.b449.setXYZW(i,...B,i%11===0?.3:.2);D.c449.setXYZW(i,...M);const C0=tones[[8,3,7,0,4,8,2,5,6][c]],C1=tones[[4,6,8,5,0,7,3,8,0][c]],C2=rnd(i,12)<.66?C0:C1;D.hue449.setXYZW(i,C2.r,C2.g,C2.b,rnd(i,13));
    }
    for(const k in D)D[k].needsUpdate=true;
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(segs,3));
    strings=new T.LineSegments(g,new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,
      vertexShader:'varying float r;void main(){r=length(position.xz)/24.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
      fragmentShader:'uniform float uNet,uTime;varying float r;void main(){float a=uNet*(.55+.45*sin(r*26.-uTime*1.8));gl_FragColor=vec4(vec3(1.35,1.,.5),a*.85*step(r,uNet*1.1));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
    strings.frustumCulled=false;strings.renderOrder=6.55;strings.name='真珠網 · 金縷';root.add(strings);
  }
  const STEP=[0,13.5,27.5,42]; // terrace, net, flowers, return
  function call(t){
    if(!ready)build();
    if(show){ // the same thought again moves it on
      const age=t-show.at;for(const s of STEP.slice(1))if(age<s-.2&&age>s-9.5){show.at-=s-age;return true;}return true;}
    const fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw);let a=Math.atan2(fx,fz);
    // Keep the holy ones in clear view: if they are ahead, form to one side of them.
    const west=holy.map(h=>{let d=Math.atan2(h.x-player.x,h.z-player.z)-a;return Math.atan2(Math.sin(d),Math.cos(d));}).filter(()=>player.z>-200);
    if(west.length){const lo=Math.min(...west)-.92,hi=Math.max(...west)+.92;if(lo<0&&hi>0)a+=-lo<hi?lo:hi;}
    show={at:t,turn:a,rung:0};root.position.set(player.x+Math.sin(a)*34,Math.max(0,player.feet)+4.6,player.z+Math.cos(a)*34);
    const seat=holy.find(h=>h.key==='buddha');uni.uFrom.value.set(seat.x,20,seat.z+40).sub(root.position);
    [0,4,7].forEach((s,i)=>chime(s,.5,root.position.x,root.position.z,.3*i));
    return true;
  }
  function update(t){
    if(!show){root.visible=false;return;}
    const age=t-show.at;if(age>STEP[3]+7||Math.hypot(player.x-root.position.x,player.z-root.position.z)>150){show=null;root.visible=false;return;}
    root.visible=true;uni.uAge.value=reduceMotion?9:age;const S=(a,b)=>Math.max(0,Math.min(1,(age-a)/b));
    uni.uForm.value.set(S(STEP[1],5.2),S(STEP[2],5.2),0,0);uni.uOut.value=S(STEP[3],6.5);
    uni.uNet.value=smooth(age,STEP[1]+3.6,STEP[1]+7)*(1-smooth(age,STEP[2],STEP[2]+1.8));strings.visible=uni.uNet.value>.01;
    uni.uFrom2.value.x=smooth(age,2.6,7)*(1-smooth(age,STEP[1]-.6,STEP[1]+2.6));adamant.visible=uni.uFrom2.value.x>.01;
    const k=STEP.findIndex((s,i)=>i>show.rung&&age>s);if(k>0){show.rung=k;[[2,5,8],[3,6,9],[7,4,0]][k-1].forEach((s,i)=>chime(s,.5,root.position.x,root.position.z,.28*i));}
  }
  return {key:'forms',char:'光',name:'珠光變現',colour:'#d9a520',text:'forms449',call,update,root,get show(){return show;},clear(){show=null;},
    stop:{key:'mindForms',name:'珠光變現',desc:'金剛臺、真珠網、雜花雲',x:-20,z:-58,floor:0,yaw:2.2,pitch:.24}};
})());
mind441.add(forms449);
