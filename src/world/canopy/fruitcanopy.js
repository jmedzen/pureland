// 《觀無量壽佛經》第四觀，「如旋火輪，宛轉葉間，踊生諸果，如帝釋瓶；
// 有大光明，化成幢幡無量寶蓋」。The timing and the smaller floral silhouette
// are artistic choices. Each ray starts at a real vessel on a visible tree.
function fruitSites404(T){
  const {sin,cos,atan2,hypot,abs,min,max,log}=Math;
  const V=()=>new T.Vector3(),eye=V(),local=V(),work=V(),lip=V(),body=V(),cap=V();
  const tree=V(),mouth=V(),clip=V(),screen=V(),vp=new T.Matrix4();
  const candidates=[],prev=[],walls=[...houses404.walls,...poolTower404.walls,...classic404.walls];
  for(const [x,z,r,y,h] of court.pillars)walls.push([court.centre.x+x,court.centre.z+z,r,h,0,0,y]);
  // Keep the upper finial below the gallery eaves when seen from indoors.
  const X=court.centre.x,Z=court.centre.z;
  for(const side of [-1,1]){
    walls.push([X,Z+side*14.712,.09,side>0?10.3:16,21.46,0,6.46]);
    walls.push([X+side*13.94,Z,.09,9.7,0,15.286,5.81]);
  }
  const shelter=blossomShelter404();
  // Bin small pavilions, trunks and pillars. No scene traversal or high-poly
  // ray casts in the frame loop. Only search when a new fruit is due.
  const bins=new Map(),box=x=>Math.floor(x/12),key=(x,z)=>x*2048+z;
  function add(x,z,w,d,obj){
    for(let i=box(x-w);i<=box(x+w);i++)for(let j=box(z-d);j<=box(z+d);j++){
      const k=key(i,j);
      if(!bins.has(k))bins.set(k,[]);
      bins.get(k).push(obj);
    }
  }
  for(const {p,s} of TONGZI.halls)add(p.x,p.z,s,s,[p.x,p.z,s*.945,p.y+1.23*s,0,0,p.y-.23*s]);
  for(const [x,z,r,h,dx=0,dz=0,lo=-1] of walls)add(x,z,r+abs(dx),r+abs(dz),[x,z,r,h,dx,dz,lo]);
  const trees=sanctuary403.orchard.groups.map(({group,places,last},i)=>{
    const {sockets,leaves}=group.find(o=>o.userData.lod404===1).geometry.userData.fruit404;
    return places.map(([x,y,z,s,a,row=0],j)=>{
      const site={x,y,z,s,a,i,j,sa:sin(a),ca:cos(a),sockets,leaves,
        stone:(6+schemes404[i?row%7:1])%7,last,group};
      add(x,z,.59*s,.59*s,[x,z,.59*s,y+6.91*s,0,0,y]);
      return site;
    });
  }).flat();
  // A conservative, finite segment in the plane of each screen.
  function blocked(p,r,from){
    const a=from||p,u=p.x-a.x,v=p.z-a.z,h=p.y-a.y;
    for(let i=box(min(p.x,a.x)-r);i<=box(max(p.x,a.x)+r);i++)
    for(let j=box(min(p.z,a.z)-r);j<=box(max(p.z,a.z)+r);j++){
      const list=bins.get(key(i,j));
      if(!list)continue;
      for(const [x,z,w,top,dx,dz,lo] of list){
        const X=x-a.x,Z=z-a.z;
        if(max(a.y,p.y)+r<lo||min(a.y,p.y)-r>top)continue;
        let t=0,f=0;
        if(from){
          if(dx||dz){
            const den=u*dz-v*dx;
            if(abs(den)<1e-6)continue;
            t=(X*dz-Z*dx)/den;
            f=(X*v-Z*u)/den;
            if(t<0||t>1||abs(f)>1)continue;
          }else t=max(0,min(1,(u*X+v*Z)/(u*u+v*v+.00001)));
        }else if(dx||dz)f=max(-1,min(1,-(dx*X+dz*Z)/(dx*dx+dz*dz)));
        if(a.y+t*h+r<lo||a.y+t*h-r>top)continue;
        if((X+dx*f-u*t)**2+(Z+dz*f-v*t)**2<(w+r)**2)return true;
      }
    }
    return false;
  }
  function localize(q,p,out){
    const x=p.x-q.x,z=p.z-q.z;
    return out.set(x*q.ca-z*q.sa,p.y-q.y,z*q.ca+x*q.sa).multiplyScalar(1/q.s);
  }
  // Segment-ellipsoid intersection in each leaf's own gemstone frame.
  // The broad test rejects nearly all leaves before the axis projection.
  function covered(q,from,to){
    const {leaves:f}=q,dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z;
    const inv=1/max(1e-7,dx*dx+dy*dy+dz*dz);
    const size=1/(long404*long404),deep=1/(.526*.526);
    for(let i=0;i<f.length;i+=10){
      const x=f[i]-from.x,y=f[i+1]-from.y,z=f[i+2]-from.z,unit=f[i+3];
      const t=max(0,min(1,(x*dx+y*dy+z*dz)*inv));
      if((x-t*dx)**2+(y-t*dy)**2+(z-t*dz)**2>unit*unit*3.51)continue;
      const a=f[i+4],b=f[i+5],c=f[i+6],e=f[i+7],g=f[i+8],k=f[i+9];
      const l=b*k-c*g,m=c*e-a*k,n=a*g-b*e;
      const X=x*a+y*b+z*c,Y=x*e+y*g+z*k,Z=x*l+y*m+z*n;
      const u=dx*a+dy*b+dz*c,v=dx*e+dy*g+dz*k,w=dx*l+dy*m+dz*n;
      const d=max(0,min(1,(X*u+Y*v*size+Z*w*deep)/(u*u+v*v*size+w*w*deep+.000001)));
      if((X-d*u)**2+(Y-d*v)**2*size+(Z-d*w)**2*deep<unit*unit*.957)return true;
    }
    return false;
  }
  function mouthAt(q,id){
    const {x,y,z,s,ca,sa}=q,{center:p,size}=q.sockets[id];
    body.set(x+s*(ca*p.x+sa*p.z),y+s*(p.y+.188*size),z+s*(ca*p.z-sa*p.x));
    lip.copy(body);lip.y+=s*size*.235;
  }
  // A canopy that holds a land floats further out, into the clear air between
  // the crown and the visitor, with the whole apparition in open view. The
  // land hangs below it, so test that body too, not the canopy alone.
  const heart=V(),side=V(),probe=V();
  function landSite(q,id,size,d,facing,hand,proj,aspect,active,stand){
    const {WIDE,TALL,DROP}=landStage410;
    if(stand){
      // The guided view has a reserved clearing in front of its tree.
      const [x,y,z,R]=stand;
      cap.set(x,y+DROP*R,z);heart.set(x,y,z);
      const u=x-lip.x,v=z-lip.z;
      return {q,id,p:lip.clone(),c:cap.clone(),size,yaw:atan2(u,v),push:hypot(u,v),rise:cap.y-lip.y,r:R,face:atan2(eye.x-x,eye.z-z)};
    }
    let best=null,score=2.6;
    for(let k=0;k<48;k++){
      const step=k%4,row=(k>>2)%4,shrink=1-.16*(k>>4);
      const R=min(2.25*q.s,2.5,.42*d*min(1,aspect*1.05)/proj)*shrink;
      if(R<.42)return best;
      const yaw=facing+hand*[.10,-.22,.46,-.60][step];
      const push=R*[1.5,2.0,2.6,1.1][row],rise=R*[1.25,.70,1.75,1.0][row];
      cap.copy(lip);cap.x+=sin(yaw)*push;cap.z+=cos(yaw)*push;cap.y+=rise;
      heart.copy(cap);heart.y-=DROP*R;
      const h=eye.distanceTo(heart);
      if(h<2.35*R)continue;
      // Nothing hangs over a golden road within a visitor's reach, and the
      // falling water always ends above the ground.
      const foot=heart.y-TALL*R*1.12,ground=max(0,q.y-1.2);
      if(foot<ground+.35)continue;
      if(onRoad(cap.x,cap.z,WIDE*R)&&foot<4.2)continue;
      clip.copy(heart).applyMatrix4(vp);
      const tall=proj*TALL*R/h,wide=proj*WIDE*R/h/aspect;
      if(clip.z>1||abs(clip.x)+wide*.86>1||clip.y-tall*.92<-1)continue;
      work.copy(cap);work.y+=.97*R;screen.copy(work).applyMatrix4(vp);
      if(screen.y>.97)continue;
      if(blocked(heart,1.3*R)||blocked(cap,.95*R)||blocked(heart,.05,eye))continue;
      if(shelter.clear(cap.x,cap.y,cap.z)<.9*R)continue;
      if(active.some(e=>e.c.distanceTo(cap)<(e.r+R)*(e.hasLand?2:1.5)))continue;
      localize(q,eye,local);side.set(cos(yaw),0,-sin(yaw));
      let hidden=0;
      for(const [a,b,w] of [[0,0,2],[0,.62,2],[0,-.7,.6],[.75,0,.7],[-.75,0,.7],[1.35,.1,.4],[-1.35,.1,.4],[0,1.6,1],[.7,1.1,.6],[-.7,1.1,.6]]){
        probe.copy(heart).addScaledVector(side,a*R);probe.y+=b*R;
        if(covered(q,local,localize(q,probe,work)))hidden+=w;
      }
      hidden+=.04*k;
      if(hidden<score){score=hidden;best={q,id,p:lip.clone(),c:cap.clone(),size,yaw,push,rise,r:R,face:atan2(eye.x-heart.x,eye.z-heart.z)};}
      if(hidden<.2+.04*k)break;
    }
    return best;
  }
  // A weighted lottery prefers nearby unobscured vessels, while allowing
  // different whorls and different trees to answer successive visits.
  function choose(camera,active,rnd,request,t,land){
    const proj=abs(camera.projectionMatrix.elements[5]),aspect=camera.aspect;
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    eye.copy(camera.position);
    candidates.length=0;
    let nearest=Infinity;
    const focus=request?.point,anchor=request?.origin;
    for(const q of trees){
      const {x,y,z,s,a,j,group,last,sockets}=q;
      if(last[j]<0||group[last[j]].userData.lod404===3)continue;
      if(treeMirror405.matches(x,z))continue;
      if(abs(x-eye.x)>26+5*s||abs(z-eye.z)>26+5*s||abs(y+6*s-eye.y)>26+4*s)continue;
      if(anchor&&tree.set(x,y,z).distanceToSquared(anchor)>.25)continue;
      for(let id=0;id<sockets.length;id++){
        mouthAt(q,id);
        const d=eye.distanceTo(lip),size=s*sockets[id].size;
        if(d<max(land?1.6:.91,.73*size)||d>(request?.framed?(land?11:4):24))continue;
        const angle=a+sockets[id].a;
        const outward=(eye.x-lip.x)*sin(angle)+(eye.z-lip.z)*cos(angle);
        if(id===sockets.length-1?eye.y<lip.y-.13*s:outward<-.21*s)continue;
        screen.copy(body).applyMatrix4(vp);
        if(screen.z< -1||screen.z>1||abs(screen.x)>.91||abs(screen.y)>.92)continue;
        clip.copy(lip).applyMatrix4(vp);
        if(clip.z< -1||clip.z>1||abs(clip.x)>.92||abs(clip.y)>.91)continue;
        let weight=Math.exp(-1.68*clip.x**2-1.318*clip.y**2)/(1+.091*d*d)**1.925;
        nearest=min(d,nearest);
        if(active.some(e=>e.q===q))weight*=.37;
        if(active.some(e=>e.p.distanceTo(lip)<1.41*max(e.r,size)))continue;
        const recent=prev.find(e=>e.q===q&&e.id===id);
        if(recent&&!request){
          if(recent.until>t)continue;
          weight*=.011;
        }
        if(focus)weight/=1+.54*focus.distanceToSquared(lip);
        candidates.push({q,id,angle,size,d,rank:(land&&request?.framed?1:-log(max(1e-8,rnd())))/weight});
      }
    }
    candidates.sort((a,b)=>a.rank-b.rank);
    for(const {q,id,angle,size,d} of candidates){
      // Do not fill the rest between macro blooms with a point of light
      // on a second tree far beyond the selected subject.
      if(!request&&nearest<4&&d>2.88*nearest)continue;
      mouthAt(q,id);
      if(!(land&&request?.stand)&&blocked(lip,.02,eye))continue;
      localize(q,eye,local);localize(q,lip,mouth);
      if(!(land&&request?.stand)&&covered(q,local,mouth)&&covered(q,local,localize(q,body,work)))continue;
      const tx=eye.x-lip.x,tz=eye.z-lip.z;
      const side=hypot(tx,tz),mix=.33*min(side,q.s);
      const facing=atan2(tx+mix*sin(angle),tz+mix*cos(angle));
      const hand=(request?.framed||rnd()<.5)?1:-1;
      const close=max(0,min(1,(4.46-d)/2.27));
      const angleStep=request?.framed ? .024 : .349-.262*close;
      if(land){
        const site=landSite(q,id,size,d,facing,hand,proj,aspect,active,request?.framed&&request.stand);
        if(!site)continue;
        prev.unshift({q,id,until:t+26+3*rnd()});if(prev.length>6)prev.pop();
        return site;
      }
      const R=min(1.72*q.s,2.3,(.41-.10*close)*d*min(1,aspect*1.44)/proj);
      if(R<.145)continue;
      // Search outward into clear air. A bloom close to the eye stays small
      // and leaves room for the lip, the pendant and the topmost pearl.
      let site=null;
      for(let k=0;k<32;k++){
        // The other side of the vessel is tried only when this one is full.
        if(k===16&&site)break;
        const j=k%4,level=Math.floor(k/4)%4,r=R*(1-.2*level),side=k<16?hand:-hand;
        const yaw=facing+side*(j%2?-1:1)*(j<2?angleStep:.816-.537*close);
        const push=r*(1.59-.231*close+.182*level);
        const rise=r*(.688+.238*min(1,d/9)+.151*close-.126*level);
        cap.copy(lip);cap.x+=sin(yaw)*push;cap.z+=cos(yaw)*push;cap.y+=rise;
        const h=eye.distanceTo(cap);
        if(h<2.13*r||h<.73)continue;
        clip.copy(cap).applyMatrix4(vp);
        const radius=proj*r/h;
        if(clip.z>1||abs(clip.x)+radius/aspect>.96||clip.y-radius*.85<-.96)continue;
        work.copy(cap);work.y+=.999*r;
        screen.copy(work).applyMatrix4(vp);
        if(screen.y>.884||clip.y+radius*.95>.919)continue;
        if(shelter.clear(cap.x,cap.y,cap.z)<.82*r||blocked(cap,.9*r)||blocked(cap,.025,eye)||blocked(work,.05,eye))continue;
        if(active.some(e=>e.c.distanceTo(cap)<e.r+r+.24))continue;
        if(active.some(e=>{
          screen.copy(e.c).applyMatrix4(vp);
          return hypot((clip.x-screen.x)*aspect,clip.y-screen.y)<radius+e.r*proj/eye.distanceTo(e.c)+.053;
        }))continue;
        localize(q,cap,work);
        if(covered(q,local,work)||covered(q,mouth,work))continue;
        // A clear centre alone can put half the roof inside a gemstone.
        // Prefer a pose with both shoulders and the upper lotus in view.
        let hidden=0;
        for(let i=-1;i<=1;i++){
          screen.copy(cap);
          screen.y+=(i?.179:.747)*r;
          screen.x+=cos(yaw)*.593*i*r;
          screen.z-=sin(yaw)*.593*i*r;
          if(covered(q,local,localize(q,screen,work)))hidden++;
        }
        if(hidden>1||(hidden&&site))continue;
        site={q,id,p:lip.clone(),c:cap.clone(),size,yaw,push,rise,r};
        if(!hidden)break;
      }
      if(site){
        prev.unshift({q,id,until:t+26+3*rnd()});if(prev.length>6)prev.pop();
        return site;
      }
    }
    return null;
  }
  // Rests between two bloomings belong to one clock.
  choose.forget=()=>{prev.length=0;};
  return choose;
}
// A single draw for the lotus, scalloped skirts, filigree and hanging pearls.
// Retain the actual main canopy's petal folds, gem settings and dye pairs.
function fruitCrown404(T){
  const kit=floralGoldsmith404(T,2),full=LOW?kit:floralGoldsmith404(T,1);
  const lotus=full.rosette(1),petal=kit.rosette(2);
  const flower=kit.floret(false),star=kit.floret(true);
  const {rose,sky,jade,honey,pearl,violet}=canopyPalette404;
  const f=atelier404(T),{tau,PI,V,P,sin,cos,grid,lathe,ring,sweep,bead,geometry}=f;
  const gilt='ffc156',cream='fff1c6',aqua='36dfd7',n=12,step=tau/n;
  const p=new T.Object3D(),x=V(),g=new T.BufferGeometry(),tint=new T.Color();
  const points=[],normals=[],colours=[],finish=[],uv=[],index=[];
  function add(mesh,a=0,r=0,y=0,s=1,tilt=0,c){
    p.position.copy(P(a,r,y));p.rotation.set(tilt,a,0,'YXZ');p.scale.setScalar(s);p.updateMatrix();
    const {position,normal,jewel,finish:k,uv:t}=mesh.attributes,start=points.length/3;
    const dye=c?new T.Color('#'+c):null;
    for(let j=0;j<position.count;j++){
      x.fromBufferAttribute(position,j).applyMatrix4(p.matrix);points.push(x.x,x.y,x.z);
      x.fromBufferAttribute(normal,j).applyQuaternion(p.quaternion);normals.push(x.x,x.y,x.z);
      tint.fromBufferAttribute(jewel,j);
      if(dye&&k.getX(j)<2.5)tint.lerp(dye,.86);
      colours.push(tint.r,tint.g,tint.b);finish.push(k.getX(j));uv.push(t.getX(j),t.getY(j));
    }
    for(const i of mesh.index.array)index.push(start+i);
  }
  // The eaves are cupped in plan and in profile. Narrow gold seams join
  // adjacent translucent flutes. Each pearl festoon is fixed at both ends.
  for(const [R,y,h,shade] of [[.943,.014,.418,sky],[.669,.268,.282,honey],[.424,.458,.158,jade]]){
    function shell(a,t){
      const leaf=.5-.5*cos(a*n),tip=t**3;
      return P(a,R*(.148+.852*t)*(1-.061*tip*leaf),y+h*(1-t*t)+.041*tip*leaf);
    }
    grid(6*n,4,(u,t)=>[shell(u*tau,t),f.mix(shade[0],shade[1],t),2,0,(u*n%1)*2-1,t],true);
    sweep(t=>shell(t*tau,1),.012,gilt,3,6*n,4);
    for(let i=0;i<n;i++)sweep(t=>shell(step*i,t),.0078,cream,3,4,3);
  }
  ring(V(0,.046),.929,.014,gilt,3,5*n,4);
  lathe(V(),[[.015,.504],[.078,.609],[.054,.65],[.094,.689],[.049,.708],[.025,.862]],3,12,gilt,.115,6);
  f.ellipsoid(V(0,.878),.062,.091,'ffb934',5,8,5);
  ring(V(0,.604),.132,.018,gilt,3,24,5);
  add(lotus,0,0,.592,.431,0,rose[0]);
  add(lotus,0,0,.022,.393,PI,rose[0]);
  for(let i=0;i<n;i++){
    const a=step*i,b=a+.5*step,parity=i&1,even=i%3===0;
    add(petal,a,.855,.081,.167,1.144,even?honey[1]:parity?rose[0]:pearl[1]);
    add(flower,b,.63,.285,.172,1.067,parity?sky[0]:jade[0]);
    add(star,a,.402,.461,.109,.811,parity?honey[0]:pearl[0]);
    add(flower,b,.525,.016,.145,PI-.126,parity?sky[0]:jade[0]);
    add(star,b,.797,.031,.103,PI-.292,parity?honey[1]:rose[1]);
    const strand=t=>P(a+t*step,.91-.031*sin(PI*t),.002-(i===n-1?.054:.138)*sin(PI*t));
    sweep(strand,.0065,gilt,3,7,3);
    for(let j=1;j<6;j++)bead(strand(j/6),.021,.021,j===3?aqua:cream,j===3?6:4);
    const tip=P(a,.913,parity?-.18:-.244);
    f.rod(P(a,.913,.021),tip,.008,gilt,3,4);
    f.ellipsoid(P(a,.913,-.07),.029,.032,cream,4,6,4);
    f.ellipsoid(tip,.031,.069,parity?violet[0]:aqua,6,6,4);
    bead(P(b,.658,.428),.032,.044,cream,4);
  }
  add(geometry());
  for(const [name,arr,k] of [['position',points,3],['normal',normals,3],['jewel',colours,3],['finish',finish,1],['uv',uv,2]])
    g.setAttribute(name,new T.Float32BufferAttribute(arr,k));
  // Place the open bay between two pearl drops on the viewing axis.
  g.setIndex(index);g.rotateY(PI/n);g.computeBoundingSphere();
  return g;
}
// The opening advances from the central rosettes through successive rings.
// A second, softer wave releases the small flowers back into light.
function fruitSilk404(T){
  return new T.ShaderMaterial({
    uniforms:{uSun403:daylight403.uniforms.uSun403,quiet:{value:reduceMotion?1:0}},
    side:T.DoubleSide,transparent:true,depthWrite:true,
    vertexShader:`
      attribute vec4 arrival;
      attribute vec4 vessel;
      attribute vec3 jewel;
      attribute float finish;
      uniform float quiet;
      varying vec3 W,N,dye;
      varying vec4 form;
      varying vec3 fold;
      void main(){
        float age=arrival.x,end=arrival.y;
        float r=length(position.xz),angle=atan(position.x,position.z+.00001);
        float delay=.793*r-.192*position.y+.075*cos(6.*angle)+.116*uv.y;
        float t=age-mix(delay,.24,quiet);
        float opening=smoothstep(.883,2.297,t),leaving=smoothstep(end-1.999,end-.463,age+.542*r);
        float light=opening*(1.-leaving);
        vec3 p=position;
        float path=smoothstep(.543,1.712,age);
        float lift=(.19+.81*opening)*path;
        p.xz*=mix(.123+.877*opening,1.,quiet);
        p.y+=mix(-.293*r*(1.-opening)+leaving*(.135+.149*r),0.,quiet);
        vec2 wind=vec2(sin(angle),cos(angle))*leaving*leaving*(.135+.074*sin(angle*7.));
        p.xz+=wind*(1.-quiet);
        p.yz+=arrival.zw*mix(.343+.657*lift,1.,quiet);
        vec4 q=instanceMatrix*vec4(p,1.);
        W=q.xyz;N=normalize(mat3(instanceMatrix)*normal);dye=jewel;
        form=vec4(finish,light*vessel.z,min(1.,(1.-light)*1.61),r);
        fold=vec3(uv,vessel.y);
        gl_Position=projectionMatrix*viewMatrix*q;
      }`,
    fragmentShader:atmosphere404+`
      varying vec3 W,N,dye;
      varying vec4 form;
      varying vec3 fold;
      void main(){
        float k=form.x,alpha=form.y;
        if(alpha<.009)discard;
        vec3 v=normalize(cameraPosition-W),n=normalize(N);
        if(dot(n,v)<0.)n=-n;
        vec3 key=normalize(vec3(.567,.789,.653));
        float specular=pow(max(0.,dot(n,normalize(uSun403+v))),91.);
        float side=pow(max(0.,dot(n,normalize(key+v))),63.);
        float rim=pow(1.-min(1.,abs(dot(n,v))),3.);
        float nl=dot(n,uSun403),lit=.488+.72*max(nl,0.)+.36*max(.0,dot(n,key));
        vec3 gold=vec3(1.46,.706,.078),ivory=vec3(1.,.87,.651);
        vec3 R=reflect(-v,n);
        vec3 env=mix(vec3(.954,.502,.094),vault404(R),smoothstep(-.32,.17,R.y));
        float glint=specular*1.52+side*.685;
        vec3 c;
        if(k<2.5){
          float x=abs(fold.x),t=clamp(fold.y,0.,1.);
          float edge=smoothstep(.717,.967,x);
          float ridge=1.-smoothstep(.018,.069+min(.127,fwidth(x)),x);
          float vein=pow(.5+.5*cos((19.-4.*t)*x+3.1*t),5.)*(1.-smoothstep(.011,.139,fwidth(x)));
          vec3 ink=mix(dye*dye,dye,.196+.583*t);
          c=ink*(.803*lit+.179*max(-nl,0.)+.318*t+.155*rim);
          c+=sqrt(max(vec3(0.),dye))*(.074+.183*vein+.074*ridge)+gold*(edge*.362+ridge*.071);
          c+=env*(.045+.122*rim)+ivory*glint;
          if(k>1.5){c*=.76;alpha*=.816+.178*rim;}
        }else if(k<3.5){
          c=dye*(lit+.203)+env*dye*(.52+.345*rim)+gold*(.177+1.12*glint);
        }else if(k<4.5){
          c=dye*(lit+.341)+env*.234+ivory*(rim*.498+glint);
        }else{
          vec3 ref=refract(-v,n,1./1.53);
          vec3 ray=vault404(ref);
          c=dye*(.62+.41*lit+ray)+env*(.267+.317*rim)+ivory*glint*1.32;
          if(k<5.5)c+=gold*(.46+.73*pow(abs(dot(n,v)),9.));
        }
        c+=form.z*(gold*.437+ivory*.374+.37*sqrt(max(vec3(0.),c)));
        gl_FragColor=vec4(c,min(1.,alpha));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}
// Real strands unfold in three dimensions, from the mouth of the vessel
// to distinct points under the roof. The soft cores alone face the camera.
function fruitRays404(T){
  const g=new T.BufferGeometry(),p=[],index=[];
  function strip(kind,number=0,n=1){
    const a=p.length/3;
    for(let j=0;j<=n;j++){
      p.push(-1,j/n,kind+number,1,j/n,kind+number);
      if(j){const i=a+2*j;index.push(i-2,i-1,i+1,i-2,i+1,i);}
    }
  }
  strip(0);strip(1);strip(2);
  for(let j=0;j<18;j++)strip(3,j/18,16);
  for(let j=0;j<6;j++)strip(4,j/6,16);
  for(let j=0;j<40;j++)strip(5,j/40);
  for(let j=0;j<6;j++)strip(6,j/6,20);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);
  const material=new T.ShaderMaterial({
    uniforms:{quiet:{value:reduceMotion?1:0}},
    depthWrite:false,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float quiet;
      attribute vec4 arrival;
      attribute vec4 vessel;
      attribute float reveal404;
      varying vec3 colour;
      varying vec4 fire;
      varying float power;
      vec3 trail(float u,vec2 span,float tilt,float radius){
        float flare=u*u*(1.105-.105*u);
        float r=(.073*sin(u*3.14159)+flare*.81)*radius;
        vec2 turn=vec2(sin(tilt),cos(tilt))*r;
        return vec3(turn.x,u*u*(2.-u)*span.x-.069*flare,turn.y+span.y*u);
      }
      void main(){
        float age=arrival.x,life=arrival.y,seed=vessel.y;
        float k=floor(position.z),f=fract(position.z);
        float u=position.y,x=position.x;
        float moving=1.-quiet,clock=age*moving;
        float cone=smoothstep(.117,1.767,age)*(1.-smoothstep(life-1.89,life-.34,age));
        float warm=smoothstep(.0,.812,age)*(1.-smoothstep(life-1.834,life,age));
        vec2 span=arrival.zw;
        float scale=length(instanceMatrix[0].xyz);
        vec2 quad=vec2(x,2.*u-1.);
        vec3 p=vec3(.0);
        float width=.0;
        float angle=6.283185*f+seed;
        float tint=.5+.5*cos(3.*angle);
        colour=mix(instanceColor,vec3(1.,.678,.245),.208+.319*tint);
        float peak=exp(-2.93*(age-1.242)*(age-1.242))*moving;
        if(k<2.5){
          if(k<.5){
            width=.557*vessel.x;
            power=warm*(.614+.683*peak);
          }else if(k<1.5){
            p.y=-.223*vessel.x;
            width=.376*vessel.x;
            power=warm*.318;
          }else{
            p.yz=span+vec2(.875,.0);
            width=.406;
            power=.851*smoothstep(1.315,2.293,age)*(1.-smoothstep(life-1.9,life-.433,age));
          }
        }else if(k<4.5){
          bool arc=k>3.5;
          float radius=arc?.252+.056*cos(3.*angle):.836+.169*sin(7.*angle);
          float phase=angle+(arc?1.24:-.846)*u+clock*(arc?.42:-.131);
          p=trail(u,span,phase,radius);
          float path=mix((age-.234)*.718,1.317,quiet);
          float front=1.-smoothstep(path-.144,path+.164,u);
          float gleam=exp(-27.*(path-u)*(path-u))*moving;
          float v=sin(u*3.14159);
          width=(arc?.064:.027)*(.62+v*.791);
          float trough=.6+.4*cos(7.*u-clock*2.96+angle);
          power=front*cone*(.24+.76*v)*(.314+trough*.464+.665*gleam)*(.42+.58*moving);
          if(arc){power*=.754;colour=mix(colour,vec3(1.,.856,.567),.39);}
          quad.y=.0;
        }else if(k>5.5){
          float phase=angle+3.1*u+clock*.793;
          float ring=(.152+.077*sin(3.14159*u))*vessel.x;
          p=vec3(sin(phase)*ring,(-.293+.419*u)*vessel.x,cos(phase)*ring);
          float front=1.-smoothstep(1.095*age-.41,1.095*age+.06,u);
          float band=1.-smoothstep(1.534,3.139,age);
          power=front*warm*(.931*band+.353+.649*vessel.w)*sin(3.14159*u)*(.36+.64*moving);
          colour=mix(colour,vec3(1.31,.863,.439),.622);
          width=.014*vessel.x;
          quad.y=.0;
        }else{
          float step=fract(f*21.231+seed);
          float lifeU=fract(step+clock*(.146+.117*fract(31.*f)));
          float phase=angle+1.534*lifeU+clock*.11;
          p=trail(lifeU,span,.471+phase,.128+step*1.294);
          p.xz+=vec2(sin(phase),cos(phase))*(.071+.104*lifeU);
          p.y+=.591*lifeU*lifeU;
          width=(.023+.074*step);
          power=cone*1.85*sin(lifeU*3.14159)*(.3+.7*moving);
          colour=mix(colour,vec3(1.,.815,.604),.254);
        }
        // The core still burns at the vessel. Let the ascending filaments
        // merge into the reflecting lake instead of terminating on its rim.
        if(k>=2.5&&k<5.5)power*=1.-.897*reveal404*smoothstep(.0,.213,u);
        if(k<.5)power*=1.-.293*reveal404;
        power*=vessel.z*(1.+.24*vessel.w);
        fire=vec4(x,quad.y,k,clock);
        vec4 view=viewMatrix*instanceMatrix*vec4(p,1.);
        if(k<1.5)view.z+=.047*vessel.x*scale;
        if((k>2.5&&k<4.5)||k>5.5){
          vec2 tangent=(viewMatrix*instanceMatrix*vec4(0.,span,0.)).xy;
          quad=normalize(vec2(-tangent.y,tangent.x)+vec2(.00001))*x;
        }
        view.xy+=quad*width*scale;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec3 colour;
      varying vec4 fire;
      varying float power;
      void main(){
        float k=fire.z,b=abs(fire.x);
        vec2 q=fire.xy;
        float r2=dot(q,q),r=sqrt(r2);
        float a;
        if(k<2.5){
          if(r2>=1.)discard;
          a=1.36*exp(-78.*r2)+.32*exp(-9.*r2)+.093*exp(-3.*r2);
          if(k<.5||k>1.5){
            float angle=atan(q.y,q.x+.00001);
            float tip=pow(.5+.5*cos(8.*angle+.791*fire.w),22.);
            a+=.391*tip*exp(-5.*r)+.109*exp(-112.*abs(q.y)-7.*abs(q.x));
          }
          a*=1.-smoothstep(.73,1.,r);
        }else if(k<4.5||k>5.5){
          float blur=min(1.,fwidth(fire.x));
          float core=1.-smoothstep(.01,.224+blur*.41,b);
          a=(core*(.721-.541*blur)+.193*exp(-3.*b*b))*(1.-b);
        }else{
          if(r2>=1.)discard;
          a=exp(-15.*r2)*1.85+.161*exp(-4.*r2);
        }
        gl_FragColor=vec4(colour,max(0.,power*a));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  return {g,material};
}
// A gaze used for dwell is independent of the interaction key. A plain
// canopy has no world to turn, but its petals, goldwork and jewels can be
// admired for as long as the visitor points at them.
function fruitFocus404(T,g){
  const cast=new T.Raycaster(),uv=new T.Vector2(),inverse=new T.Matrix4(),ray=new T.Ray();
  const a=new T.Vector3(),b=a.clone(),c=a.clone(),hit=a.clone();
  const overlays=['map404','meters404','tip'].map(id=>document.getElementById(id));
  let x=0,y=0,armed=false,finger=null,tap=false,px,py;
  function release(){armed=tap=false;finger=null;}
  function observe(e){
    if(!e.isTrusted||!e.isPrimary||document.pointerLockElement===canvas)return;
    if(e.pointerType==='touch'){
      if(e.type==='pointerdown')finger=e.pointerId;
      if(finger!==e.pointerId)return;
    }
    x=e.clientX;y=e.clientY;armed=true;
  }
  canvas.addEventListener('pointerdown',observe,true);
  canvas.addEventListener('pointermove',observe,true);
  canvas.addEventListener('pointerup',e=>{
    if(e.pointerId!==finger)return;
    // Mobile taps can begin and end in a single frame.
    observe(e);tap=armed;armed=false;finger=null;
  },true);
  canvas.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')release();});
  canvas.addEventListener('pointercancel',release);
  addEventListener('blur',release);
  document.addEventListener('visibilitychange',release);
  document.addEventListener('pointerlockchange',release);
  function sample(camera,active){
    const locked=document.pointerLockElement===canvas;
    if(!active){tap=false;return false;}
    if(!locked&&!armed&&!tap)return false;
    if(document.hidden||!roam.ready()){release();return false;}
    tap=false;
    px=locked?innerWidth*.5:x;py=locked?innerHeight*.5:y;
    cast.setFromCamera(uv.set(2*px/innerWidth-1,1-2*py/innerHeight),camera);
    return true;
  }
  // Read layout only for a geometric hit. Merely crossing a garden
  // with a locked pointer must not force a HUD layout every frame.
  function clear(){
    if(document.elementFromPoint(px,py)!==canvas)return false;
    // These HUD elements intentionally pass pointer events through.
    for(const el of overlays){
      if(!el||el.hidden||el.id==='tip'&&!el.classList.contains('show'))continue;
      const r=el.getBoundingClientRect();
      if(px>=r.left&&px<=r.right&&py>=r.top&&py<=r.bottom)return false;
    }
    return true;
  }
  // The full-open shader is a rigid transform. Group the original indexed
  // triangles into local boxes once. Test only crossed boxes, not a disc
  // filling the empty air between pearl drops or the entire tree crown.
  const pos=g.attributes.position,ids=g.index.array,span=3*32,boxes=[];
  for(let i=0;i<ids.length;i+=span){
    const box=new T.Box3();
    for(let j=i;j<Math.min(ids.length,i+span);j++)box.expandByPoint(a.fromBufferAttribute(pos,ids[j]));
    boxes.push(box);
  }
  // A direct pick uses the same individual petals and hanging beads as
  // dwell. Only dwell needs an extra HUD occlusion check.
  function pointsAt(e,matrix,aim=null){
    ray.copy(aim||cast.ray).applyMatrix4(inverse.copy(matrix).invert());
    ray.origin.y-=e.rise/e.r;ray.origin.z-=e.push/e.r;
    if(e.hasLand){
      // Only the luminous body, never the fully transparent outer margin.
      const {WIDE,TALL,DROP}=landStage410,squash=WIDE/TALL;
      a.copy(ray.origin);a.y+=DROP;
      a.y*=squash;b.copy(ray.direction);b.y*=squash;
      const travel=-a.dot(b)/b.lengthSq();
      if(travel>0&&a.addScaledVector(b,travel).lengthSq()<(.84*WIDE)**2)return clear();
    }
    if(!ray.intersectsSphere(g.boundingSphere))return false;
    for(let i=0;i<boxes.length;i++)if(ray.intersectsBox(boxes[i])){
      const end=Math.min((i+1)*span,ids.length);
      for(let j=i*span;j<end;j+=3){
        a.fromBufferAttribute(pos,ids[j]);b.fromBufferAttribute(pos,ids[j+1]);c.fromBufferAttribute(pos,ids[j+2]);
        if(ray.intersectTriangle(a,b,c,false,hit))return aim?ray.origin.distanceTo(hit)*e.r:clear();
      }
    }
    return false;
  }
  return {sample,pointsAt,release};
}
const fruitCanopy404=(()=>{
  const T=THREE,{sin,abs,exp,min,max}=Math;
  const active=[],meshes=[],choose=fruitSites404(T),pose=new T.Object3D(),prev=new T.Vector3();
  const sphere=new T.Sphere(),frustum=new T.Frustum(),vp=new T.Matrix4();
  // Four scripture pairings among the seven fruit dyes. The other three
  // use warm reflections of the parent lotus and flame-coloured pearl.
  const tones=['ffb338','ffeec3','ffb529','ff5941','ffad42','ffeacd','5affbc'].map(h=>new T.Color('#'+h));
  const spots=[new T.Vector4(),new T.Vector4()],lights=spots.map(()=>new T.Vector4(0,0,0,0));
  daylight403.crown.uniforms.uFruitAnchor404={value:spots};
  daylight403.crown.uniforms.uFruitLight404={value:lights};
  const pair=()=>new T.InstancedBufferAttribute(new Float32Array(8),4).setUsage(T.DynamicDrawUsage);
  const arrival=pair(),vessel=pair();
  function batch(g,m,name,order,arrival,vessel){
    g.setAttribute('arrival',arrival);g.setAttribute('vessel',vessel);
    const item=new T.InstancedMesh(g,m,2);
    item.name=name;item.layers.set(1);item.frustumCulled=false;item.renderOrder=order;
    item.instanceMatrix.setUsage(T.DynamicDrawUsage);item.setColorAt(0,tones[0]);
    item.instanceColor.setUsage(T.DynamicDrawUsage);
    item.count=0;item.visible=false;m.forceSinglePass=true;
    scene.add(item);meshes.push(item);
  }
  const rays=fruitRays404(T),lands=landScenes410(T),crown=fruitCrown404(T);
  const focus=fruitFocus404(T,crown),pickPose=new T.Matrix4();
  const glow=new T.InstancedBufferAttribute(new Float32Array(2),1).setUsage(T.DynamicDrawUsage);
  rays.g.setAttribute('reveal404',glow);
  batch(crown,fruitSilk404(T),'寶果 · 金縷小華蓋',7,arrival,vessel);
  batch(rays.g,rays.material,'寶果 · 旋光珠焰',8,arrival,vessel);
  const realm=lands.mesh;scene.add(realm);
  // The outer fringe unfolds last and starts to dissolve first. Give the
  // entire open flower 18 seconds *between* these two shader transitions.
  const hold=18,unfold=reduceMotion?2.54:3.27,release=2.52;
  const smooth=t=>{t=max(0,min(1,t));return t*t*(3-2*t);};
  let seed=0,serial=0,last=-30,next=0,request=null,tapped=-1,aperture=1;
  function random(){
    if(!seed)seed=(Math.random()*4294967295)>>>0;
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  // Two well-spaced apparitions in a shuffled run of five. Entering a
  // curated view does not spend or reset any of these ordinary encounters.
  let deck=0,left=0;
  function reveal(){
    if(!left){
      const first=random()<.5?0:1;
      deck=(1<<first)|(1<<(first+2+(random()<.5?0:1)));
      left=5;
    }
    return !!(deck&1);
  }
  function dealt(){deck>>=1;left--;}
  // Arrival by a guide link deliberately replays the nearest real fruit.
  // A previous visit or the neighbouring close-up may still be cooling down.
  function arrive(d,t){
    focus.release();
    if(request?.framed)request=null;
    for(const e of active)e.guide=null;
    if(d?.key==='fruitLight'||d?.key==='tenLands'){
      active.length=0;request={t,framed:true,guide:d.key==='tenLands',stand:d.stand};
    }
  }
  function open(e,start,direction,hasLand){
    e.start=start;e.life=unfold+hold+release;e.struck=-60;
    e.seed=random()*6.283185;e.serial=++serial;
    e.hasLand=hasLand;e.held=e.watched=e.hidden=false;
    e.previous=e.direction=hasLand?(direction??Math.floor(e.seed*directions404.length/6.283185)):null;
    e.transition=start-1;e.changeAt=start+unfold+9;
  }
  function bless(t,origin,point){
    const valid=p=>p==null||p.isVector3&&Number.isFinite(p.x+p.y+p.z);
    if(!Number.isFinite(t)||!valid(origin)||!valid(point))return false;
    request={t,origin:origin?.clone(),point:point?.clone()};
    return true;
  }
  function update(t,camera){
    const eye=camera.position,limit=LOW||budget404.quick||reduceMotion?1:2;
    if(t<last)choose.forget();
    if(t<last||prev.distanceToSquared(eye)>36){
      active.length=0;next=t+.297;
    }
    prev.copy(eye);last=t;
    const hit=roam.touch.state;
    if(tapped!==hit.count){
      if(!request?.framed&&hit.type==='tree'&&abs(hit.at-t)<.27)bless(t,hit.origin,hit.target);
      tapped=hit.count;
    }
    if(request&&(t-request.t>1.19||t-request.t<-.001))request=null;
    if(active.length){
      vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(vp);
    }
    for(let i=active.length-1;i>=0;i--){
      const e=active[i],d=eye.distanceTo(e.c);
      sphere.center.lerpVectors(e.c,e.p,.5);sphere.radius=e.r*(e.hasLand?2.6:1)+e.c.distanceTo(e.p)*.5;
      if(e.guide&&eye.distanceToSquared(e.guide)>.26)e.guide=null;
      // A brief turn away must not destroy the flower under observation.
      // Keep its deadline, without drawing or targeting it offscreen.
      e.hidden=(!e.watched&&treeMirror405.matches(e.q.x,e.q.z))||d<e.r*(e.hasLand?.5:.93)||e.q.last[e.q.j]<0||!frustum.intersectsSphere(sphere);
      if(d>31||e.hidden&&!e.watched){
        active.splice(i,1);next=min(next,t+.307);
        continue;
      }
      // Use the same monotone clock for the light and the changing
      // landscapes. Extend only the end of the plateau, including the
      // first frame after the pointer leaves, never freeze the animation.
      if(e.held){e.life=t-e.start+hold+release;if(e.guide)next=e.start+e.life;}
      if(t-e.start>e.life){
        if(!e.guide||e.hidden){active.splice(i,1);next=min(next,t+.307);continue;}
        // The telephoto lens no longer includes the vessel. Reuse its
        // actual socket for the next complete flowering, with a short
        // interval after dissolution. Do not reset to the east each time.
        open(e,t+1.05,(e.direction+1)%directions404.length,e.hasLand);
        next=e.start+e.life;
      }
      e.age=t-e.start;
    }
    if(request?.origin){
      for(const e of active)if(abs(e.q.x-request.origin.x)<.01&&abs(e.q.z-request.origin.z)<.01){
        e.struck=t;e.idle=false;request=null;break;
      }
    }
    // Let the inspection lens settle after a telephoto view of the pillars.
    const settling=request?.framed&&t-request.t<.25;
    // The guide remains open over a live preview. Movement and input are
    // locked there, but the selected flower still has to arrive on cue.
    if(!hearing523?.focused&&!settling&&(t>=next||request)&&active.length<limit&&(request?.framed||roam.ready())){
      // One land is alive at a time. If the air here has no room for one, a
      // plain canopy opens now and the land waits for the next place.
      const due=request?.framed?request.guide:reveal();
      const alone=!active.some(e=>e.hasLand)&&!treeMirror405.viewing; // the tree's own land comes first
      let land=due&&alone;
      let e=choose(camera,active,random,request,t,land);
      if(!e&&land&&!request?.framed){land=false;e=choose(camera,active,random,request,t,false);}
      if(e){
        if(!request?.framed&&land===due)dealt();
        const framed=request?.framed;
        open(e,framed?request.t:t,framed?0:null,land);
        e.age=t-e.start;e.idle=!request;e.lens=new T.Vector3();
        e.guide=framed?eye.clone():null;
        active.push(e);
        next=request?.framed?e.start+e.life:t+2.868+1.396*random();
        request=null;
      }else{next=t+.477;request=null;}
    }
    for(const m of meshes){m.count=0;m.visible=false;}
    realm.visible=false;
    for(const p of lights)p.w=0;
    let used=0;aperture=1;
    const pointing=focus.sample(camera,active.length);
    for(const e of active){
      const {q,age,r,p}=e,colour=tones[q.stone];
      const d=eye.distanceTo(e.c),near=eye.distanceTo(p);
      const presence=e.hidden?0:smooth((d-r*(e.hasLand?.5:.97))/max(.423,r*.71))*smooth((31-d)/4.5)*smooth((near/e.size-.26)/.4);
      e.presence=presence;e.held=false;
      if(presence<.001||age<0)continue;
      pose.position.copy(p);
      // Match the animated socket in atelierVertex404 when a tree is touched.
      const {uBreeze402,uArrival404,uPulse404}=daylight403.crown.uniforms;
      const at=uArrival404.value,v=uPulse404.value;
      if(at.y===1&&at.z>.001&&uBreeze402.value>.001){
        const x=p.x-v.x,y=p.y-v.y,z=p.z-v.z;
        if(x*x+y*y+z*z<(11.72*v.w)**2){
          const lag=(uBreeze402.value-at.x)*5.35-(y+.357*Math.hypot(x,z))/v.w;
          const sway=sin(2.59*lag+.61)*exp(-.577*abs(lag))*.36;
          pose.position.x+=.121*sway;pose.position.z+=.052*sway;
        }
      }
      pose.rotation.y=e.yaw;pose.scale.setScalar(r);pose.updateMatrix();
      e.instance=used;
      if(pointing&&presence>=.16&&age>=unfold&&age<e.life-release&&focus.pointsAt(e,pose.matrix)){
        e.held=e.watched=true;e.life=age+hold+release;
      }
      const life=e.life;
      if(e.guide)next=e.start+life;
      const a=presence*smooth(age/.91)*smooth((life-age)/1.787);
      const pulse=reduceMotion?0:smooth((t-e.struck)/.451)*smooth((1.57-t+e.struck)/1.11);
      // The vessel and the forward edge of the canopy lie on different
      // focal planes. Stop down smoothly while both share the macro frame.
      aperture=min(aperture,1-(e.hasLand?.97*a:.763*a*smooth((3.7-near)/1.28)));
      const light=a*(reduceMotion?.69:.913+.32*pulse+.515*exp(-2.62*(age-1.291)**2));
      spots[used].copy(pose.position);spots[used].y-=.112*e.size;spots[used].w=1/e.size;
      lights[used].set(colour.r,colour.g,colour.b,light);
      e.lens.copy(e.c).add(pose.position).sub(e.p);e.lens.y-=landStage410.DROP*e.r;
      const shown=e.hasLand&&age>1.87&&age<life-.91;
      glow.setX(used,shown?smooth((age-1.87)/(unfold-1.87))*smooth((life-age-.91)/(release-.91)):0);
      if(e.hasLand&&age>.45&&age<1.8)lands.ahead(e);
      if(shown)lands.paint(e,t,camera,presence*smooth((life-age-.91)/(release-.91)),smooth((age-1.87)/(unfold-1.87+.9)));
      arrival.setXYZW(used,age,life,e.rise/r,e.push/r);
      vessel.setXYZW(used,e.size/r,e.seed,presence,pulse);
      for(const m of meshes){
        m.setMatrixAt(m.count,pose.matrix);m.setColorAt(m.count,colour);m.count++;
      }
      used++;
    }
    apparition.r=0;
    for(const e of active)if(e.hasLand&&realm.visible){apparition.at.copy(e.lens);apparition.r=e.r;}
    if(used){
      arrival.needsUpdate=true;vessel.needsUpdate=true;glow.needsUpdate=true;
      for(const m of meshes)if(m.count){
        if(m===meshes[0]&&!active.some(e=>e.age>.68&&e.age<e.life-.42))continue;
        m.visible=true;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;
      }
    }
  }
  // Where a land shines now. Falling flowers leave the view of it clear.
  const apparition={at:new T.Vector3(),r:0};
  function state(){
    return active.map(e=>({serial:e.serial,slot:e.id,site:[e.q.i,e.q.j],at:e.p.clone(),crown:e.c.clone(),
      radius:e.r,colour:e.q.stone,age:e.age,life:e.life,unfold,hold,release,idle:e.idle,
      hasLand:e.hasLand,held:e.held,remaining:max(0,min(hold,e.life-release-e.age)),
      direction:e.direction,lens:e.hasLand?e.lens.clone():null,name:e.hasLand?directions404[e.direction]:null}));
  }
  function pick(ell,limit,aim=null){
    let target=null;
    for(const e of active){
      if(e.presence<.16||e.age<unfold||e.age>=e.life-release)continue;
      if(!e.hasLand){
        if(!aim||e.instance==null)continue;
        meshes[0].getMatrixAt(e.instance,pickPose);
        const hit=focus.pointsAt(e,pickPose,aim);
        if(hit&&hit<limit){
          limit=hit;target={type:'canopy',center:e.c.clone(),scale:e.r,serial:e.serial,t:hit};
        }
        continue;
      }
      const {x,y,z}=e.lens,r=e.r,{WIDE,TALL}=landStage410;
      const hit=ell(x,y,z,.80*WIDE*r,.80*TALL*r,.80*WIDE*r,limit);
      if(hit>=limit)continue;
      limit=hit;target={type:'realm',center:e.lens.clone(),scale:r,serial:e.serial,t:hit,land:directions404[e.direction]};
    }
    return target;
  }
  function renew(id,t){
    const e=active.find(q=>q.serial===id);
    if(!e||e.hasLand||e.presence<.16||e.age<unfold||e.age>=e.life-release)return false;
    e.watched=true;e.struck=t;e.life=t-e.start+hold+release;
    if(e.guide)next=e.start+e.life;
    if(audio.on)audio.echo404?.('chime',e.c.x,e.c.z,e.q.stone%7,e.c.y);
    return true;
  }
  function advance(id,t){
    const e=active.find(q=>q.serial===id);
    if(!e?.hasLand||e.presence<.16||t-e.transition<.58||e.age<unfold||e.age>=e.life-release)return false;
    lands.step(e,t);
    tip(directions404[e.direction]+'佛土',1250);
    if(audio.on)audio.echo404?.('chime',e.lens.x,e.lens.z,e.direction%7,e.lens.y);
    return true;
  }
  return {arrive,bless,update,state,meshes,realm,apparition,pick,renew,advance,iris:()=>aperture};
})();
