// T0279, scroll 79, 436c20: 又復見彼淨瑠璃地，一一步間，現不思議種種色像。所謂：世界色像、菩薩色像、
// 如來色像及諸樓閣莊嚴色像。
// The floor answers every few steps with an image that has nothing standing above it: a Buddha, a
// bodhisattva, a pavilion, a many-towered land, upright and whole, as if they stood deep in the beryl. The sutra
// tells it of Maitreya's great pavilion. Where the images rise, and how they ripple, is ours.
TEXT.beryl478={t:'又復見彼淨瑠璃地，一一步間，現不思議種種色像。所謂：世界色像、菩薩色像、如來色像及諸樓閣莊嚴色像。',s:'《大方廣佛華嚴經》卷七十九',place:'琉璃現像'};
const beryl478=wish442.add((()=>{
  const {T,pool,motes,chime,smooth,tones,lapis}=mind441,KIND=4,EACH=LOW?5:9,HIGH=[2.5,2.5,1.75,2.2],TALL=[1.35,1.35,1.75,1.5],STEP=2.7,LIFE=12;
  let sets=null;const live=[];
  // Every image is brought to one form: a unit figure standing on the floor, with a colour at each corner.
  const plain=(g,colour)=>{const o=new T.BufferGeometry(),n=g.attributes.position.count,c=new Float32Array(n*3);colour(c,n);
    o.setAttribute('position',g.attributes.position);o.setAttribute('normal',g.attributes.normal);o.setAttribute('dye478',new T.BufferAttribute(c,3));o.setIndex(g.index);return o;};
  // a figure is set upon a pool lotus, before a ring of light
  const upon=(g,z=-.12)=>{
    const R=.66,top=.47*R,flower=poollotus468.still(LOW?'tiny':'low',{R,open:.96}),u=flower.attributes.uv,list=[];
    list.push(plain(flower.index?flower.clone():flower,(c,n)=>{for(let i=0;i<n;i++){const v=u.getY(i);if(v>8)c.set([1.2,.72,.2],3*i);else{const e=Math.abs(u.getX(i)*2-1),f=v%1;c[3*i]=-(.5+.12*Math.floor(v)/5+.42*f);c[3*i+1]=Math.min(.78,.6*f*f*f+.34*e*e*f);}}}));
    const lift=g.clone();lift.translate(0,top,0);list.push(lift);
    const gold=(x,k=[1.35,.9,.3])=>{const o=x.toNonIndexed?x:x;o.deleteAttribute('uv');return plain(o,(c,n)=>{for(let i=0;i<n;i++)c.set(k,3*i);});};
    for(const [r,w,k] of [[.3,.011],[.335,.005],[.4,.0035,[1.1,1.05,.9]]]){const t=new T.TorusGeometry(r,w,5,LOW?30:64);t.translate(0,top+.8,z);list.push(gold(t,k));}
    const N=LOW?20:36;for(let i=0;i<N;i++){const t=new T.ConeGeometry(.006,.06+.035*(i%2),4,1,true);t.translate(0,.375+.02*(i%2),0);t.rotateZ(i/N*6.28319);t.translate(0,top+.8,z);list.push(gold(t,i%3?[1.35,.9,.3]:[1.1,1.02,.92]));}
    for(const o of list)for(const key in o.attributes)if(!['position','normal','dye478'].includes(key))o.deleteAttribute(key);
    return mergeGeometries(list);
  };
  // R505. One image to a call, while nobody waits for it.
  function* shapes(list){
    const L=emanation408.levels;
    if(L.length){const g=L[Math.min(LOW?1:0,L.length-1)],t=g.attributes.tint,N=new Float32Array(t.count*3);for(let i=0;i<t.count;i++)N.set([g.attributes.normal.getX(i),g.attributes.normal.getY(i),g.attributes.normal.getZ(i)],3*i);
      const f=new T.BufferGeometry();f.setAttribute('position',g.attributes.position);f.setAttribute('normal',new T.BufferAttribute(N,3));f.setIndex(g.index);
      list.push(upon(plain(f,(c,n)=>{for(let i=0;i<n;i++){c[3*i]=t.getX(i)**2*1.2;c[3*i+1]=t.getY(i)**2*1.14;c[3*i+2]=t.getZ(i)**2;}})));}
    yield;
    const m=sangha417.models.listener;if(m){const s=m[LOW?1:0],f=s.attributes.facing,d=s.attributes.dye,N=new Float32Array(f.count*3),b=s.boundingBox,h=b.max.y-b.min.y,P=new Float32Array(f.count*3),q=s.attributes.position;
      for(let i=0;i<f.count;i++){let x=f.getX(i)*2-1,z=f.getY(i)*2-1,y=1-Math.abs(x)-Math.abs(z),t=Math.max(-y,0);x+=x>=0?-t:t;z+=z>=0?-t:t;const l=Math.hypot(x,y,z)||1;N.set([x/l,y/l,z/l],3*i);P.set([q.getX(i)/h,(q.getY(i)-b.min.y)/h,q.getZ(i)/h],3*i);}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(s.index);
      list.push(upon(plain(g,(c,n)=>{for(let i=0;i<n;i++){const w=f.getW(i),k=.5+.5*f.getZ(i);if(w>.5){c[3*i]=-k*(.55+.6*d.getX(i)**2);c[3*i+1]=.16;}else{c[3*i]=d.getX(i)**2*k*1.1;c[3*i+1]=d.getY(i)**2*k*1.08;c[3*i+2]=d.getZ(i)**2*k*1.05;}}})));}
    yield;
    { // the pavilion of R475, drawn by its parts. A negative red marks what takes the colour of each image.
      const g=pavilion475.model.geometry,t=g.attributes.tag475;list.push(plain(g,(c,n)=>{for(let i=0;i<n;i++){const k=t.getX(i);if(k>.5&&k<2.5){c[3*i]=-(.72+.4*t.getY(i));c[3*i+1]=k<1.5?.3*(1-t.getY(i)):.35;if(k<1.5)c[3*i+2]=10+t.getZ(i);}else if(k>4.5&&k<5.5)c.set([1.1,1.05,1.],3*i);else if(k>2.5&&k<4.5)c.set([.25,.5,1.1],3*i);else c.set([1.15,.68,.16],3*i);}}));
    }
    yield;
    { const {tower,done}=mind441.pagodas(.31,LOW?8:16),teal=[.03,.62,.64],rose=[1,.3,.5],blue=[.12,.34,1.05];
      tower(0,0,.15,5,teal);for(let i=0;i<8;i++){const a=i*Math.PI/4;tower(Math.sin(a)*.3,Math.cos(a)*.3,.06,i%2?3:2,i%2?rose:blue);}
      const g=done('dye478'),R=.66,f=poollotus468.still(LOW?'tiny':'low',{R,open:.96}),u=f.attributes.uv,p=plain(f,(c,n)=>{for(let i=0;i<n;i++){const v=u.getY(i);if(v>8)c.set([1.2,.72,.2],3*i);else{const e=Math.abs(u.getX(i)*2-1),f=v%1;c[3*i]=-(.5+.12*Math.floor(v)/5+.42*f);c[3*i+1]=Math.min(.78,.6*f*f*f+.34*e*e*f);}}});
      const flat=p.index?p.toNonIndexed():p;for(const o of [g,flat])for(const key in o.attributes)if(!['position','normal','dye478'].includes(key))o.deleteAttribute(key);
      list.push(mergeGeometries([g,flat]));}
  }
  const drawn505=[];let work505=null;
  const material=i=>new T.ShaderMaterial({uniforms:{...shared,tall478:{value:TALL[i]}},transparent:true,side:T.DoubleSide,
    vertexShader:`uniform float uTime,tall478;attribute vec3 dye478,hue478;attribute vec4 at478,life478;varying vec3 nn,ee,dye;varying vec2 k;varying float edge,tile;
      void main(){tile=dye478.x<0.?dye478.z:0.;float s=sin(life478.y),c=cos(life478.y);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
        vec3 p=R*position*at478.w;nn=R*normal;float y=p.y;
        // still water after the ring has passed; before that the image is broken by it
        float stir=1.-life478.x;p.x+=(.02+.34*stir)*sin(y*5.+uTime*1.7+life478.z)*smoothstep(0.,.8,y);p.z+=(.015+.3*stir)*cos(y*4.3+uTime*1.4+life478.z)*smoothstep(0.,.8,y);
        float deep=.12+tall478*at478.w-y;vec3 w=vec3(at478.x+p.x,at478.y-deep,at478.z+p.z); // it stands upright, its crown just under the floor
        
        dye=dye478.x<0.?mix(hue478*hue478*.35+hue478*.65,vec3(1.,.97,.93),dye478.y)*-dye478.x:dye478;
        vec3 eye=cameraPosition,d=w-eye;ee=-d;float f=(eye.y-at478.y)/max(.02,eye.y-w.y);vec3 q=eye+d*clamp(f,0.,1.);q.y=at478.y;
        k=vec2(life478.x*life478.w,deep);edge=smoothstep(.5,2.4,length(q.xz-eye.xz));
        gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
        gl_Position.z+=gl_Position.w*(length(d)-length(q-eye))*2.5e-6-gl_Position.w*4e-5;
        if(eye.y<at478.y+.05||life478.x<.004)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader:`uniform float uTime;varying vec3 nn,ee,dye;varying vec2 k;varying float edge,tile;
      void main(){vec3 n=normalize(nn),v=normalize(ee);if(dot(n,v)<0.)n=-n;float nv=clamp(dot(n,v),0.,.99999),rim=pow(1.-nv,2.2);
        vec3 L=normalize(vec3(.35,.75,.5)),c=max(dye,vec3(.01));float d=.5+.5*dot(n,L);
        vec3 col=c*(.42+.95*d*d)+c*rim*.5+vec3(.45,.8,1.25)*rim*.38+vec3(1.3,1.15,.9)*pow(max(0.,dot(reflect(-v,n),L)),24.)*.4;
        if(tile>5.){float f=fwidth(tile),row=.5+.5*cos(tile*75.4);col*=1.-.26*row*(1.-smoothstep(.02,.06,f));col=mix(col,vec3(1.35,.86,.24)*(.6+.6*d),1.-smoothstep(.035,.045+f,abs(fract(tile+.5)-.5)));}
        col=mix(col,vec3(.16,.5,1.25),clamp(.04+.07*k.y,0.,.4));
        float a=(.94-.07*k.y)*k.x*edge;if(a<.01)discard;gl_FragColor=vec4(col,clamp(a,0.,.92));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const rings=mind441.glows(LOW?10:22,5.75);
  function ahead(){if(sets)return true;work505??=shapes(drawn505);if(!work505.next().done)return false;sets=drawn505.map((g,i)=>pool(EACH,g,material(i),[['at478',4],['life478',4],['hue478',3]],5.8+.01*i,'琉璃現像 · '+['如來','菩薩','樓閣','世界'][i]));return true;}
  function ready(){while(!ahead());}
  let px=0,pz=0,walked=0,serial=0,side=1,first=false,show=null,hx=0,hz=-1;
  // The image runs from its own feet toward the visitor's, so all of that floor must be open beryl.
  const open=(x,z,h)=>{const dx=player.x-x,dz=player.z-z,e=1.5*h/(1.5*h+camera.position.y-player.feet);for(const u of [0,.35,.7,1])if(!lapis(x+dx*e*u,z+dz*e*u,.25))return false;return true;};
  function lay(t,x,z,kind,size=1,stay=LIFE){
    if(live.filter(f=>f.kind===kind).length>=EACH){const i=live.findIndex(f=>f.kind===kind);live.splice(i,1);}
    live.push({x,z,y:player.feet+.012,kind,h:HIGH[kind]*size,at:t,stay,tone:[2,8,6,4,7,3,0][serial%7],end:null,seed:serial*1.7,turn:serial*.7});serial++;
    if(!first){first=true;}
    if(serial%2)chime((serial*3)%10,.16,x,z);
  }
  function call(t){
    if(show){if(!show.end&&t-show.at>3){show.end=t;for(const f of live)f.end??=t;}return true;}
    if(player.y>12){tip('回到琉璃地上，低頭看步步色像',2400);return false;}
    ready();show={at:t,end:null,x:player.x,z:player.z,next:0,list:[]};
    for(let i=0;i<90&&show.list.length<(LOW?11:21);i++){const r=6.8+16*Math.sqrt(i/90),a=player.yaw+Math.PI+i*2.39996,x=player.x+Math.sin(a)*r,z=player.z+Math.cos(a)*r,kind=[0,1,2,0,3,1][show.list.length%6]%sets.length,h=HIGH[kind];
      if(!open(x,z,h)||show.list.some(f=>Math.hypot(f.x-x,f.z-z)<4.3))continue;show.list.push({x,z,kind,wait:.2+r*.11});}
    chime(5,.6);return true;
  }
  function update(t,dt){
    rings.begin();
    const dx=player.x-px,dz=player.z-pz,d=Math.hypot(dx,dz);px=player.x;pz=player.z;
    if(show){while(show.next<show.list.length&&!show.end&&t-show.at>show.list[show.next].wait){const f=show.list[show.next++];lay(t,f.x,f.z,f.kind,1,38);}
      if(!show.end&&(t-show.at>40||Math.hypot(player.x-show.x,player.z-show.z)>30)){show.end=t;for(const f of live)f.end??=t;}if(show.end&&t>show.end+3)show=null;}
    else if(d<2.2&&d>.0004&&dt>0&&roam.ready()&&player.onGround&&!player.flying&&Math.abs(player.feet)<.06){
      const k=1-Math.exp(-6*dt);hx+=(dx/d-hx)*k;hz+=(dz/d-hz)*k;walked+=d;
      if(walked>STEP){ready();const l=Math.hypot(hx,hz)||1,reach=8.6+1.25*Math.min(8,d/dt)+1.2*Math.sin(serial*2.1),kind=[0,2,1,3,0,1,2][serial%7]%sets.length;
        for(const w of [3.1,4.4,6.]){const x=player.x+hx/l*reach-hz/l*w*side,z=player.z+hz/l*reach+hx/l*w*side;if(open(x,z,HIGH[kind])&&!live.some(f=>f.end==null&&Math.hypot(f.x-x,f.z-z)<3)){lay(t,x,z,kind,.92);live.at(-1).quick=true;break;}}
        side=-side;walked=0;}
    }
    if(!sets){rings.end();return;}
    const n=sets.map(()=>0);
    for(let i=live.length-1;i>=0;i--){const f=live[i],age=t-f.at;if(f.end==null&&(age>f.stay||Math.hypot(player.x-f.x,player.z-f.z)>34))f.end=t;if(f.end!=null&&t>f.end+2.2)live.splice(i,1);}
    for(const f of live){const age=t-f.at,s=reduceMotion?1:smooth(age,f.quick?0:.15,f.quick?.95:1.9),out=f.end==null?1:1-smooth(t,f.end,f.end+2.1),set=sets[f.kind],i=n[f.kind];if(i>=EACH)continue;n[f.kind]++;
      const {at478:A,life478:B,hue478:H}=set.data,c=tones[f.tone],turn=f.kind<2?Math.atan2(player.x-f.x,player.z-f.z):f.turn+t*.03;
      A.setXYZW(i,f.x,f.y,f.z,f.h);B.setXYZW(i,s,turn,f.seed,out);H.setXYZ(i,c.r,c.g,c.b);
      if(age<3)rings.put(f.x,f.y+.01,f.z,2.6,Math.min(1,age/2.6),.7*(1-smooth(age,1.6,3)),f.seed,c);}
    rings.end();sets.forEach((s,i)=>{s.g.instanceCount=n[i];s.m.visible=n[i]>0;if(n[i])for(const k in s.data)if(k.endsWith('478'))s.data[k].needsUpdate=true;});
  }
  return {key:'beryl',char:'影',name:'琉璃現像',colour:'#3f74e8',text:'beryl478',ahead,call,update,live,get show(){return show;},clear(){show=null;live.length=0;},
    stop:{key:'mindBeryl',name:'琉璃現像',desc:'一一步間，現種種色像',x:22,z:-60,floor:0,yaw:.5,pitch:-.36}};
})());
mind441.add(beryl478);
