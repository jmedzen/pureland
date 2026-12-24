// T0279, scroll 79, 435a02: 彈指出聲，其門即開 … 見其樓閣廣博無量同於虛空 … 又見其中，有無量百千諸妙樓閣，
// 一一嚴飾悉如上說；廣博嚴麗皆同虛空，不相障礙亦無雜亂。
// The sutra tells this of Maitreya's great pavilion. Here a snap of the fingers opens it anywhere: a spark
// becomes a pavilion, the pavilion grows and lets the visitor in, and within it stands another, whole, and
// another within that. Their shapes, their number and their slow turning are ours.
TEXT.pavilion475={t:'彈指出聲，其門即開…見其樓閣廣博無量同於虛空…又見其中，有無量百千諸妙樓閣，一一嚴飾悉如上說；廣博嚴麗皆同虛空，不相障礙亦無雜亂。',s:'《大方廣佛華嚴經》卷七十九 · 彌勒樓閣',place:'樓閣重重'};
const pavilion475=wish442.add((()=>{
  const {T,pool,motes,chime,smooth,tones}=mind441,LEVELS=LOW?6:9,SMALL=8,Q=2.15,STAY=46,FRONT=15;
  // One open pavilion of eight bays, of unit radius, seen as well from within as from without.
  const model=(()=>{
    const p=[],n=[],tag=[],ix=[],side=LOW?2:4,N=8*side,E=Math.PI/8;
    const oct=a=>Math.cos(E)/Math.cos(((a%(2*E))+2*E)%(2*E)-E),corner=a=>Math.pow(Math.abs(Math.sin((((a%(2*E))+2*E)%(2*E)-E)*4)),2.4);
    // a skirt about the axis: rows of [radius, height, lift at the corners]; kind and a running measure for the shader
    function skirt(rows,kind,start=0){
      const base=p.length/3;rows.forEach(([r,y,up=0],i)=>{for(let j=0;j<=N;j++){const a=j/N*2*Math.PI,k=oct(a);p.push(Math.sin(a)*r*k,y+up*corner(a),Math.cos(a)*r*k);tag.push(kind,start+i/(rows.length-1),j/side);}});
      for(let i=0;i<rows.length-1;i++)for(let j=0;j<N;j++){const a=base+i*(N+1)+j,b=a+N+1;ix.push(a,a+1,b,a+1,b+1,b);}
    }
    function lathe(x,z,rows,kind,S){const base=p.length/3;rows.forEach(([r,y],i)=>{for(let j=0;j<=S;j++){const a=j/S*2*Math.PI;p.push(x+Math.sin(a)*r,y,z+Math.cos(a)*r);tag.push(kind,i/(rows.length-1),j/S);}});
      for(let i=0;i<rows.length-1;i++)for(let j=0;j<S;j++){const a=base+i*(S+1)+j,b=a+S+1;ix.push(a,a+1,b,a+1,b+1,b);}}
    // kinds: 0 gold, 1 jewelled roof, 2 beryl shaft, 3 floor, 4 lattice of the ceiling, 5 pearls
    skirt([[1.12,-.06],[1.16,-.035],[1.1,-.012],[1.06,0]],0);skirt([[1.06,0],[.55,.002],[.001,.002]],3);
    const S=LOW?7:18;
    for(let i=0;i<8;i++){const a=(i*2)*E,x=Math.sin(a)*.93,z=Math.cos(a)*.93;
      lathe(x,z,[[.066,0],[.073,.006],[.073,.014],[.063,.02],[.054,.024],[.058,.031],[.054,.037],[.042,.042],[.034,.05]],0,S);lathe(x,z,[[.03,.05],[.032,.2],[.029,.5],[.027,.6]],2,S);lathe(x,z,[[.03,.596],[.037,.6],[.032,.606],[.036,.615],[.05,.63],[.061,.638],[.064,.65],[.05,.657],[.03,.664]],0,S);
      // an ogee arch between this shaft and the next
      const b=a+2*E,X=Math.sin(b)*.93,Z=Math.cos(b)*.93,M=LOW?10:30,base=p.length/3;
      for(let j=0;j<=M;j++){const u=j/M,s=Math.abs(u*2-1),low=.655-.17*Math.pow(s,2.6)+.028*Math.exp(-s*s*60.)*-1.+.02*Math.cos(u*31.4)*(1.-s);const xx=x+(X-x)*u,zz=z+(Z-z)*u;p.push(xx,low,zz,xx,.668,zz);tag.push(6,0,u,6,1,u);}
      for(let j=0;j<M;j++){const q=base+2*j;ix.push(q,q+2,q+1,q+2,q+3,q+1);}
      // a string of pearls hanging in the bay
      if(!LOW)for(let k=1;k<9;k++){const u=k/9,xx=(x+(X-x)*u)*1.06,zz=(z+(Z-z)*u)*1.06,y=.6-.13*Math.sin(u*Math.PI);lathe(xx,zz,[[.001,y-.0105],[.006,y-.0085],[.0098,y-.003],[.0098,y+.003],[.006,y+.0085],[.001,y+.0105]],5,8);}
    }
    skirt([[.99,.655],[1.02,.672],[1.02,.7],[.98,.715]],0);
    skirt([[1.3,.672,.075],[1.21,.697,.05],[1.12,.73,.03],[1.01,.775,.016],[.9,.826,.008],[.76,.886,.003],[.62,.95]],1);skirt([[1.31,.655,.075],[1.325,.668,.078],[1.3,.682,.076]],0);
    skirt([[.99,.7],[.8,.79],[.62,.86]],4);
    skirt([[.62,.93],[.62,1.06],[.66,1.075],[.66,1.095]],0);
    skirt([[.86,1.06,.06],[.78,1.09,.036],[.7,1.128,.02],[.58,1.188,.01],[.46,1.262,.004],[.32,1.355,0],[.2,1.44,0],[.1,1.5]],1);skirt([[.87,1.046,.06],[.88,1.057,.062],[.86,1.068,.061]],0);
    skirt([[.62,1.07],[.42,1.19],[.02,1.27]],4);
    lathe(0,0,[[.12,1.48],[.14,1.515],[.05,1.545],[.07,1.585],[.078,1.62],[.04,1.665],[.008,1.75]],0,LOW?8:14);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('tag475',new T.Float32BufferAttribute(tag,3));g.setIndex(ix);g.computeVertexNormals();return g;})();
  const total=LEVELS*(1+SMALL),uni={...shared};
  const all=pool(total,model,new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:true,
    vertexShader:`attribute vec3 tag475,hue475;attribute vec4 at475;attribute vec2 pose475;varying vec3 w,nn,tag,hue,o;varying float show;
      void main(){float c=cos(pose475.x),s=sin(pose475.x);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);o=position;tag=tag475;hue=hue475;show=pose475.y;
        vec3 p=R*position*at475.w+at475.xyz;nn=R*normal;w=p;gl_Position=show>.004?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);}`,
    fragmentShader:`${aurum411}
      uniform float uTime;varying vec3 w,nn,tag,hue,o;varying float show;
      float line(float x,float t){float f=fwidth(x),d=abs(fract(x+.5)-.5);return (1.-smoothstep(t,t+f,d))*(1.-smoothstep(.25,.7,f));}
      void main(){
        vec3 e=cameraPosition-w,v=normalize(e),n=normalize(nn);if(dot(n,v)<0.)n=-n;float dist=length(e),nv=max(0.,dot(n,v)),rim=pow(1.-nv,2.4);
        vec3 L=normalize(vec3(.35,.8,.45)),r=reflect(-v,n);float d=.5+.5*dot(n,L),spec=pow(max(0.,dot(r,L)),30.);
        vec3 col;float a=.95;
        if(tag.x<.5||tag.x>5.5){col=gold411(n,v,o*3.,vec3(.86,.34,.032),.2,1.,1.,.004)*(.92+.3*d);if(tag.x>5.5){float cut=line(tag.z*9.,.16)*step(.25,tag.y);col=mix(col,hue*(.7+.5*d),cut*.8);a=.92;}}
        else if(tag.x<1.5){ // tiles of beryl laid in rows, gold at the hips
          float hip=1.-smoothstep(.03,.05+fwidth(tag.z),abs(fract(tag.z+.5)-.5)),row=.5+.5*cos(tag.z*75.4),lap=fract(tag.y*9.);
          vec3 c=mix(hue,hue*vec3(.6,1.,1.15)+vec3(.02,.12,.12),tag.y);col=c*(.55+.55*d)*(.82+.3*row)*(.88+.2*lap)+c*.35*rim+vec3(1.3,1.2,1.)*spec*.5+vec3(.4,.8,1.2)*rim*.3;
          col=mix(col,vec3(1.3,.82,.18)*(.75+.4*d),hip);a=mix(.86,.97,max(hip,rim));}
        else if(tag.x<2.5){float k=pow(nv,3.);col=mix(hue*1.05,vec3(1.25,1.15,1.05),.35*k+.5*rim)+vec3(1.4,.95,.35)*(1.-smoothstep(.0,.09,abs(sin(tag.z*3.1416+tag.y*7.))))*.55+vec3(1.3)*spec*.7;a=.68+.26*rim+.06*k;}
        else if(tag.x<3.5){ // floor: a flower of sixteen petals in lapis and gold
          float R=length(o.xz),an=atan(o.x,o.z),pet=.78*(.74+.26*abs(cos(an*4.))),g0=0.,f=fwidth(R)+.002;
          g0=max(g0,1.-smoothstep(.006,.006+f,abs(R-pet)));g0=max(g0,1.-smoothstep(.006,.006+f,abs(R-pet*.62)));g0=max(g0,1.-smoothstep(.008,.008+f,abs(R-.93)));g0=max(g0,1.-smoothstep(.005,.005+f,abs(R-.2)));
          vec3 c=R<pet*.62?hue:R<pet?mix(hue,vec3(1.),.45):mix(vec3(.05,.26,.95),hue,.25);col=c*(.72+.3*d)+vec3(.5,.9,1.3)*rim*.5;col=mix(col,vec3(1.35,.85,.2),g0);a=mix(.62,.94,max(g0,rim));}
        else if(tag.x<4.5){ // a coffered vault: in every well a carved flower of jewel, raised from its ground
          vec2 g=vec2(tag.z*4.,tag.y*4.),id=floor(g),f=fract(g)-.5;float px=max(fwidth(g.x),fwidth(g.y)),fine=1.-smoothstep(.12,.5,px),R=length(f),an=atan(f.y,f.x+1e-6);
          float frame=smoothstep(.4-px,.43+px,max(abs(f.x),abs(f.y))),well=smoothstep(.3,.42,max(abs(f.x),abs(f.y)))*(1.-frame),odd=mod(id.x+id.y,2.);
          vec3 ground=mix(hue,mix(vec3(.1,.34,1.05),hue,.28),odd),pet=mix(vec3(1.18,1.,.96),mix(hue,vec3(1.2,.86,.5),.5),1.-odd);
          float leaf=.31*(.7+.3*abs(cos(an*2.+.785*odd*2.))),in0=1.-smoothstep(leaf-px,leaf+px,R),line0=(1.-smoothstep(.012,.02+px,abs(R-leaf)))*fine,heart=1.-smoothstep(.07-px,.075+px,R);
          vec3 relief=normalize(n+vec3(f.x,0.,f.y)*(1.6*in0+2.2*heart)*fine);float lit=.5+.5*dot(relief,L);
          col=pow(max(ground,vec3(.02)),vec3(1.25))*(.62+.3*d+.3*(1.-well));col=mix(col,pet*(.55+.6*lit)*(.75+.8*R/.31),in0*.9);col=mix(col,vec3(1.25,.3,.42)*(.6+.6*lit)+vec3(1.)*pow(max(0.,dot(reflect(-v,relief),L)),20.)*.6,heart);
          vec3 metal=gold411(normalize(n+vec3(f.x,0.,f.y)*frame),v,o*3.,vec3(.86,.34,.032),.2,1.,1.,.004)*(.86+.3*d);col=mix(col,metal,max(frame,line0*.8));col+=vec3(1.2,.8,.35)*.12*(1.-R*1.4);a=.95;}
        else{col=vec3(1.05,1.,.97)*(.75+.35*d)+.3*(.5+.5*cos(6.28*(rim+vec3(0.,.33,.67))))*rim+vec3(1.3)*spec;a=.97;}


        a*=show*smoothstep(.45,1.7,dist);if(a<.01)discard;
        gl_FragColor=vec4(col,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['at475',4],['pose475',2],['hue475',3]],7.2,'樓閣重重');
  // The spark it opens from, which stays at the heart as the light of the last pavilion one can see.
  const spark=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{...shared,uPower:{value:0},uRays:{value:0}},transparent:true,depthWrite:false,
    vertexShader:'varying vec2 q;void main(){q=position.xy;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);v.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*v;}',
    fragmentShader:`uniform float uPower,uRays,uTime;varying vec2 q;void main(){float r=length(q),a=atan(q.y,q.x);if(r>1.)discard;
      float g=exp(-r*r*22.)+.3*exp(-r*r*5.),b=pow(.5+.5*cos(a*8.+uTime*.2),14.)*exp(-r*2.6)*uRays;
      gl_FragColor=vec4(mix(vec3(1.5,1.1,.5),vec3(1.5,1.4,1.2),g),clamp((g+b*.6)*(1.-smoothstep(.6,1.,r))*uPower,0.,.97));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));
  spark.name='樓閣重重 · 中光';spark.visible=false;spark.frustumCulled=false;spark.renderOrder=7.3;scene.add(spark);
  const at=new T.Vector3(),RIM=LEVELS-1.6;let show=null,passed=0;
  function call(t){
    if(show){if(!show.end&&t-show.at>3)show.end=t;return true;}
    if(player.y>40){tip('回到地面，彈指開樓閣',2400);return false;}
    const a=player.yaw,x=player.x-Math.sin(a)*FRONT,z=player.z-Math.cos(a)*FRONT;
    show={at:t,end:null,x,z,y:player.feet+2.1,floor:player.feet+.06,a};passed=0;
    chime(9,.8,x,z);chime(4,.4,x,z,.09);motes.burst(t,x,show.y,z,LOW?30:60,.3,5,.05,2.6,0);return true;
  }
  function update(t){
    const f=show;if(!f){all.m.visible=spark.visible=false;return;}
    if(!f.end&&(t-f.at>STAY||Math.hypot(player.x-f.x,player.z-f.z)>85))f.end=t;
    const age=t-f.at,out=f.end?smooth(t,f.end,f.end+5.2):0;if(f.end&&t>f.end+5.4){show=null;all.m.visible=spark.visible=false;return;}
    // Every step of `flow` makes each pavilion as large as the one that held it.
    const grown=reduceMotion?1:1-Math.pow(1-Math.min(1,Math.max(0,age-.5)/11.5),2.3),flow=reduceMotion?0:Math.max(0,age-9)*.034,{at475:A,pose475:P,hue475:H}=all.data;
    const far=RIM*grown*(1-out);let n=0;
    // outermost first: what is within is drawn after what holds it
    for(let k=LEVELS-1;k>=0;k--){
      const u=k+(flow%1),serial=Math.floor(flow)-k,level=u-(LEVELS-1)+far+.35,R=1.05*Math.pow(Q,level),vis=smooth(level,-3.4,-2.5)*(1-smooth(level,3.7,4.5))*Math.min(1,age*2)*(1-smooth(out,.9,1));
      if(vis<.004)continue;
      const deep=((serial%7)+7)%7,h=tones[[2,6,7,4,3,8,5][deep]],turn=f.a+Math.PI/8+(serial%2?1:-1)*.09*Math.sin(t*.13+serial),y=Math.max(f.floor,f.y-.36*R);
      A.setXYZW(n,f.x,y,f.z,R);P.setXY(n,turn,vis);H.setXYZ(n,h.r,h.g,h.b);n++;
      // and in each of its eight bays hangs the whole again, small
      if(R>.35)for(let i=0;i<SMALL;i++){const b=turn+(i+.5)*Math.PI/4,r=R*(.72+.02*Math.sin(t*.5+i)),s=R*.115,g=tones[[4,2,8,3,7,6,5,0][(i+deep)%8]];
        A.setXYZW(n,f.x+Math.sin(b)*r,y+R*(.3+.018*Math.sin(t*.7+i*1.9)),f.z+Math.cos(b)*r,s);P.setXY(n,b-t*.06,vis*smooth(R,.35,.9));H.setXYZ(n,g.r,g.g,g.b);n++;}
      if(k===LEVELS-1){const c=Math.floor(far*1.);if(c>passed){passed=c;chime([0,2,4,5,7,9,11][c%7],.5,f.x,f.z);}}
    }
    A.needsUpdate=P.needsUpdate=H.needsUpdate=true;all.g.instanceCount=n;all.m.visible=n>0;
    const power=smooth(age,0,.35)*(1-smooth(out,.86,1));spark.position.set(f.x,f.y,f.z);spark.scale.setScalar(.35+1.5*smooth(age,.1,.7)*(1-smooth(age,.9,3))+.9*smooth(out,.55,.9));spark.material.uniforms.uPower.value=power;spark.material.uniforms.uRays.value=.5+smooth(age,.1,.7)*(1-smooth(age,.9,3));spark.visible=power>.004;
  }
  return {key:'pavilion',char:'閣',name:'樓閣重重',colour:'#8b5bd6',text:'pavilion475',call,update,model:{geometry:model,material:all.m.material},get show(){return show;},clear(){show=null;},
    stop:{key:'mindPavilion',name:'樓閣重重',desc:'彈指門開，閣中有閣',x:30,z:-66,floor:0,yaw:-.9,pitch:.06,rise:[.13,3,11]}};
})());
mind441.add(pavilion475);
