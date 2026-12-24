// R465. 金剛臺, one of the three forms that the light of the jewels takes (T0365, 343a07).
// 343a16: 於其臺上自然而有四柱寶幢 … A terrace of clear adamant hangs in the light: a great lotus opens beneath it,
// two storeys of carved mouldings stand on that, with railings, and four jewelled standards rise above.
// The order of the mouldings follows the old 須彌座: petals below, a waist of pilasters, petals above.
const jewel465=(()=>{
  const T=THREE;
  // What a clear stone sees: open sky, the far rows of jewelled trees, lapis ground with its gold, and the sun.
  const ENV=`
    vec3 env465(vec3 d){
      float az=atan(d.x,d.z),h=d.y;vec3 sun=normalize(vec3(.35,.8,.5));
      vec3 sky=mix(vec3(.62,1.02,1.5),vec3(.06,.3,1.),smoothstep(0.,.8,h));
      vec3 grove=.55+.45*cos(6.2832*(sin(az*3.)*.35+.3*sin(az*7.+1.)+vec3(.95,.55,.35)));
      sky=mix(sky,grove*1.15,(1.-smoothstep(.04,.17,h))*.7);
      vec3 land=mix(vec3(.05,.2,.95),vec3(.3,.62,1.25),.5+.5*sin(az*5.+h*9.));
      vec2 g=d.xz/max(.06,-h);float cord=smoothstep(.93,1.,max(abs(cos(g.x*1.7)),abs(cos(g.y*1.7))));
      land=mix(land,vec3(1.35,.86,.2),cord*.8);
      vec3 c=mix(land,sky,smoothstep(-.03,.03,h));
      return c+vec3(1.7,1.4,1.)*(pow(max(0.,dot(d,sun)),60.)*2.2+pow(max(0.,dot(d,sun)),7.)*.35);}
    float hash465(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    // Light that has gone into a cut stone, turned back on two of its inner faces and come out again, each colour by its own way.
    vec3 fire465(vec3 v,vec3 n,vec3 f1,vec3 f2){
      vec3 c;for(int i=0;i<3;i++){float eta=i==0?.425:i==1?.413:.398;
        vec3 t=refract(-v,n,eta);t=reflect(t,f1);t=reflect(t,f2);if(dot(t,n)<0.)t=reflect(t,n);
        vec3 e=env465(normalize(t+n*.35));if(i==0)c.r=e.r;else if(i==1)c.g=e.g;else c.b=e.b;}
      return c;}`;
  // The way every form comes out of the light of the jewel and goes back into it. d: metres from the jewel.
  const BORN=`
    uniform vec4 uBorn;uniform vec3 uJewel;
    float swell465(vec3 w){return sin(w.x*.31+w.y*.17)*sin(w.z*.27-w.y*.23)+.5*sin(w.x*.71+w.z*.63+w.y*.4);}
    // x: how much is there, y: how much of it is still light
    vec2 born465(vec3 w){float d=length(w-uJewel)+2.6*swell465(w);
      float a=(uBorn.x*(uBorn.z+26.)-d)/22.,b=uBorn.y*1.5-.5*clamp(1.-d/uBorn.z,0.,1.);
      float here=smoothstep(0.,.5,a)*(1.-smoothstep(.45,1.,b)),glow=max(1.-smoothstep(.16,1.,a),smoothstep(0.,.55,b));return vec2(here,glow);}`;
  return {ENV,BORN};
})();
function adamant465(root,uni){
  const T=THREE,p=[],nr=[],tg=[],uv=[],kd=[],ix=[],E=Math.PI/8,V3=(x,y,z)=>new T.Vector3(x,y,z);
  const oct=a=>Math.cos(E)/Math.cos(((a%(2*E))+2*E)%(2*E)-E);
  // A surface from a grid of points; normals from the grid itself, tangents along u.
  function sheet(U,V,at,kind,uvw,seed=0,flip=1){
    const base=p.length/3,q=[];for(let j=0;j<=V;j++)for(let i=0;i<=U;i++)q.push(at(i/U,j/V));
    const get=(i,j)=>q[Math.max(0,Math.min(V,j))*(U+1)+Math.max(0,Math.min(U,i))];
    for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const a=get(i,j),x=V3().subVectors(get(i+1,j),get(i-1,j)),y=V3().subVectors(get(i,j+1),get(i,j-1)),n=V3().crossVectors(x,y);
      if(n.lengthSq()<1e-9)n.set(0,1,0);n.normalize().multiplyScalar(flip);x.normalize();const [u,v]=uvw(i/U,j/V);
      p.push(a.x,a.y,a.z);nr.push(n.x,n.y,n.z);tg.push(x.x,x.y,x.z);uv.push(u,v);kd.push(kind,seed);}
    for(let j=0;j<V;j++)for(let i=0;i<U;i++){const b=base+j*(U+1)+i;ix.push(b,b+1,b+U+1,b+1,b+U+2,b+U+1);}
  }
  // one course of an eight-sided moulding, side by side so that its arrises stay sharp
  function course(r0,y0,r1,y1,kind,cell=1){for(let s=0;s<8;s++){const a=(s*2-1)*E,b=(s*2+1)*E,L=2*r0*Math.sin(E);
    sheet(1,1,(u,v)=>{const r=r0+(r1-r0)*v,A=V3(Math.sin(a)*r,0,Math.cos(a)*r),B=V3(Math.sin(b)*r,0,Math.cos(b)*r);return A.lerp(B,u).setY(y0+(y1-y0)*v);},kind,(u,v)=>[(u-.5)*L/cell,(Math.hypot(r1-r0,y1-y0)*v)/cell],s*.13);}}
  // a carved petal: root at (r,y) on the bearing a, curling along `path`
  function petal(a,r,y,len,wide,path,kind,seed,cup=.2,U=LOW?4:6,V=LOW?5:8){
    const s=Math.sin(a),c=Math.cos(a);
    sheet(U,V,(u,v)=>{const x=u*2-1,[o,h]=path(v),w=wide*Math.pow(Math.sin(Math.PI*Math.pow(Math.min(1,v*.94+.06),.78)),.6)*(1-.0*v),k=cup*wide*x*x*(1-.4*v);
      const R=r+o*len-k*Math.abs(path(1)[1])*.0,Y=y+h*len+k*(path(1)[1]>=0?1:-1)*.7;return V3(s*R+c*x*w,Y,c*R-s*x*w);},kind,(u,v)=>[u*2-1,v],seed,1);
  }
  const ring=(n,fn,half=0)=>{for(let i=0;i<n;i++)fn((i+half)/n*2*Math.PI,i);};
  function lathe(x,z,rows,kind,S=LOW?8:14,seed=0){sheet(S,rows.length-1,(u,v)=>{const f=v*(rows.length-1),i=Math.min(rows.length-2,Math.floor(f+1e-6)),k=f-i,r=rows[i][0]+(rows[i+1][0]-rows[i][0])*k,y=rows[i][1]+(rows[i+1][1]-rows[i][1])*k,a=u*2*Math.PI;return V3(x+Math.sin(a)*r,y,z+Math.cos(a)*r);},kind,(u,v)=>[u,v],seed);}
  // The great lotus beneath, five rows, each overlapping the next.
  [[7,16,8.4,2.9,-3.4,0],[11.5,24,8.6,2.7,-2.7,0],[15.6,24,8.6,3.5,-1.9,.5],[19,32,7.8,3.1,-1.1,0],[23.9,40,7.6,2.95,-.95,.5]].forEach(([r,n,len,wide,y,half],k)=>
    ring(n,(a,i)=>petal(a,(r-len*.62)*(1+(oct(a)-.95)*.24*k),y-1.9+.26*k,len,wide,v=>[.96*v,.06*v+.36*v*v+.12*Math.pow(v,6)],11,k,.32),half));
  lathe(0,0,[[.02,-9.4],[.55,-8.7],[.9,-8],[.62,-7.4],[1.5,-7],[2.4,-6.2],[2.1,-5.7],[4.6,-4.9],[7.6,-4.1]],0,LOW?16:32);
  function storey(R,y,k){
    const h=k,u=k;
    course(R+.15*u,y-.05,R+.42*u,y+.18*h,0);course(R+.42*u,y+.18*h,R+.42*u,y+.62*h,0);course(R+.42*u,y+.62*h,R+.05*u,y+.8*h,0);
    course(R+.05*u,y+.8*h,R-.75*u,y+2.05*h,1,1.1*k);course(R-.75*u,y+2.05*h,R-.75*u,y+2.3*h,0);course(R-.75*u,y+2.3*h,R-1.35*u,y+2.42*h,0);
    course(R-1.35*u,y+2.42*h,R-1.35*u,y+5.1*h,1,1.25*k);
    course(R-1.35*u,y+5.1*h,R-.7*u,y+5.22*h,0);course(R-.7*u,y+5.22*h,R-.7*u,y+5.45*h,0);course(R-.7*u,y+5.45*h,R+.1*u,y+6.7*h,1,1.1*k);
    course(R+.1*u,y+6.7*h,R+.55*u,y+6.86*h,0);course(R+.55*u,y+6.86*h,R+.55*u,y+7.75*h,8,1);course(R+.55*u,y+7.75*h,R+.7*u,y+7.95*h,0);course(R+.7*u,y+7.95*h,R-.1*u,y+8.02*h,0);
    course(R-.1*u,y+8.02*h,.01,y+8.02*h,6,2.2);
    // petals of the mouldings, turned down below the waist and up above it, two deep
    const side=2*R*Math.sin(E),n=Math.max(4,Math.round(side/(1.35*k)));
    for(let s=0;s<8;s++)for(let i=0;i<n;i++)for(const lay of [0,1]){const f=((i+(lay?1:.5))/n-.5)*.985;if(lay&&i===n-1)continue;const a=s*2*E,inR=R*Math.cos(E),X=f*side,al=a+Math.atan2(X,inR),rr=Math.hypot(X,inR);
      const o=lay?-.05:.06;petal(al,rr-.62*k+o,y+2.02*h,1.42*k,side/n*.53,v=>[.1+.62*Math.pow(v,1.25)+.0,-.05-.86*v+.13*Math.pow(v,5)],2,s+i*.7+lay*3,.22,4,LOW?4:6);
      petal(al,rr-.6*k+o,y+5.47*h,1.42*k,side/n*.53,v=>[.1+.62*Math.pow(v,1.25),.05+.86*v-.12*Math.pow(v,5)],2,s+i*.9+lay*5,.22,4,LOW?4:6);}
    // pilasters and carved panels in the waist, and pearls along every fillet
    for(let s=0;s<8;s++){const a=s*2*E,inR=(R-1.35*k)*Math.cos(E),L=2*(R-1.35*k)*Math.sin(E),m=Math.max(3,Math.round(L/(3.1*k))),q=(f,o)=>[Math.sin(a)*(inR+o)+Math.cos(a)*f*L,Math.cos(a)*(inR+o)-Math.sin(a)*f*L];
      for(let i=0;i<=m;i++){const [x,z]=q((i/m-.5)*.985,.3*k);lathe(x,z,[[.3*k,y+2.42*h],[.34*k,y+2.55*h],[.2*k,y+2.72*h]],0);lathe(x,z,[[.17*k,y+2.7*h],[.2*k,y+3.7*h],[.17*k,y+4.8*h]],3,LOW?8:14,s+i);lathe(x,z,[[.2*k,y+4.78*h],[.33*k,y+4.95*h],[.3*k,y+5.1*h]],0);}
      for(let i=0;i<m;i++){const w=L/m*.36,f0=(i+.5)/m-.5;sheet(1,1,(u,v)=>{const [x,z]=q(f0*.985+(u*2-1)*w/L,.12*k);return V3(x,y+(2.62+2.28*v)*h,z);},4,(u,v)=>[(u*2-1),(v*2-1)],s*3+i);}
      const beads=Math.round(side/(.46*k));for(const [yy,off] of [[.9,.02],[2.17,-.72],[5.33,-.66],[8.02,.62]])for(let i=0;i<beads;i++){const f=((i+.5)/beads-.5),iR=(R+off*k)*Math.cos(E),LL=2*(R+off*k)*Math.sin(E),x=Math.sin(a)*iR+Math.cos(a)*f*LL,z=Math.cos(a)*iR-Math.sin(a)*f*LL,r=.13*k;
        if(!LOW||i%2)lathe(x,z,[[.001,y+yy*h-r],[r*.8,y+yy*h-r*.6],[r,y+yy*h],[r*.8,y+yy*h+r*.6],[.001,y+yy*h+r]],5,LOW?5:7,i);}
      // the railing
      const RR=R+.1*k,rL=2*RR*Math.sin(E),bays=Math.max(4,Math.round(rL/(2.5*k))),t=y+8.02*h,H=1.75*k;
      for(let i=0;i<bays;i++){const f=i/bays-.5,x=Math.sin(a)*RR*Math.cos(E)+Math.cos(a)*f*rL,z=Math.cos(a)*RR*Math.cos(E)-Math.sin(a)*f*rL;
        lathe(x,z,[[.2*k,t],[.2*k,t+.14*k],[.13*k,t+.2*k],[.13*k,t+H*.94],[.21*k,t+H],[.12*k,t+H*1.05]],0,8);lathe(x,z,[[.05*k,t+H*1.05],[.2*k,t+H*1.14],[.23*k,t+H*1.24],[.15*k,t+H*1.36],[.01,t+H*1.52]],9,10,i+s*2);
        const g=(i+1)/bays-.5;sheet(1,1,(u,v)=>{const ff=f+(g-f)*u;return V3(Math.sin(a)*RR*Math.cos(E)+Math.cos(a)*ff*rL,t+.14*k+H*.8*v,Math.cos(a)*RR*Math.cos(E)-Math.sin(a)*ff*rL);},7,(u,v)=>[u*2-1,v*2-1],i);}
    }
    return y+8.02*h;
  }
  const y1=storey(23,0,.8),y2=storey(14.6,y1,.95);
  // The four standards, each a tower of small canopies about a clear shaft.
  for(let i=0;i<4;i++){const a=(i*2+1)*Math.PI/4,r=10.2,x=Math.sin(a)*r,z=Math.cos(a)*r;let y=y2;
    lathe(x,z,[[1.05,y],[1.1,y+.3],[.62,y+.55],[.8,y+.8],[.36,y+1.1]],0,16);lathe(x,z,[[.3,y+1.05],[.34,y+5.5],[.28,y+13.4]],3,16,i);
    for(let k=0;k<4;k++){const yy=y+4.2+k*2.55,R=1.95*Math.pow(.86,k);lathe(x,z,[[R*1.16,yy-.12],[R*1.2,yy+.02],[R*.98,yy+.2],[R*.3,yy+.72]],9,LOW?14:24,k+i*2);lathe(x,z,[[R*1.17,yy-.2],[R*1.23,yy-.08],[R*1.17,yy+.05]],0,LOW?14:24);lathe(x,z,[[R*1.1,yy-1.25],[R*1.13,yy-.6],[R*1.12,yy-.1]],10,LOW?14:32,k+i);
      ring(LOW?8:14,b=>{lathe(x+Math.sin(b)*R*1.16,z+Math.cos(b)*R*1.16,[[.001,yy-1.72],[.09,yy-1.6],[.1,yy-1.48],[.03,yy-1.3]],5,6);});}
    lathe(x,z,[[.3,y+13.3],[.55,y+13.6],[.2,y+13.9],[.42,y+14.4],[.46,y+14.8],[.26,y+15.3],[.02,y+16.1]],9,16,i);
    lathe(x,z,[[.6,y+13.36],[.66,y+13.46],[.6,y+13.56]],0,16);}
  // and the lotus at its heart, where the jewel rests
  lathe(0,0,[[4.6,y2],[4.7,y2+.3],[3.6,y2+.55],[3.2,y2+1.2],[3.9,y2+1.6]],0,LOW?16:32);
  [[12,3.4,4.6,1.45,.95],[14,3.1,4.1,1.25,.62],[16,2.8,3.4,1.05,.25]].forEach(([n,r,len,w,up],k)=>ring(n,(a,i)=>petal(a,r-1.4,y2+1.5+.1*k,len,w,v=>[(1-.55*up)*v,.12*v+(.2+up)*.75*v*v],2,k*2+i*.6,.4),k%2*.5));
  const g=new T.BufferGeometry();for(const [k,v,s] of [['position',p,3],['normal',nr,3],['tan465',tg,3],['uv',uv,2],['kind465',kd,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,s));g.setIndex(ix);
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...uni},transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:true,
    vertexShader:`attribute vec3 tan465;attribute vec2 kind465;varying vec3 w,nn,tt,o;varying vec2 q,k;
      void main(){o=position;q=uv;k=kind465;mat3 M=mat3(modelMatrix);nn=M*normal;tt=M*tan465;vec4 z=modelMatrix*vec4(position,1.);w=z.xyz;gl_Position=projectionMatrix*viewMatrix*z;}`,
    fragmentShader:aurum411+jewel465.ENV+jewel465.BORN+`
      uniform float uTime;varying vec3 w,nn,tt,o;varying vec2 q,k;
      float cut(float d,float t){float f=fwidth(d);return 1.-smoothstep(t,t+max(f,.001),d);}
      void main(){
        vec2 b=born465(w);if(b.x<.004)discard;
        vec3 E=cameraPosition-w,v=normalize(E),n=normalize(nn);if(dot(n,v)<0.)n=-n;vec3 t=normalize(tt-n*dot(tt,n)),s=cross(n,t);
        vec3 sun=normalize(vec3(.35,.8,.5));float dist=length(E),kind=k.x;vec3 col;float a=.97;
        #define GOLD(N) (gold411(N,v,o*2.,vec3(.86,.34,.032),.18,1.,1.,.004)*(.9+.32*max(0.,dot(N,sun))))
        if(kind<.5)col=GOLD(n);
        else if(kind<1.5||(kind>5.5&&kind<6.5)){
          // the clear body: rows of brilliants set edge to edge, each with table, crown and girdle
          vec2 c=q*vec2(1.,1.),id=floor(c),f=fract(c)-.5;float r=max(abs(f.x),abs(f.y)),d=abs(f.x)+abs(f.y),px=max(fwidth(c.x),fwidth(c.y));
          float ang=atan(f.y,f.x),oc=floor(ang/.785398+.5)*.785398;vec2 dir=vec2(cos(oc),sin(oc));float rr=dot(f,dir);
          float table=cut(rr,.2),crown=1.-table;vec3 m=normalize(n+(t*dir.x+s*dir.y)*.62*crown);
          float st=floor(ang/.392699);vec2 d2=vec2(cos(st*2.39),sin(st*2.39));
          vec3 f1=normalize(-n+(t*d2.x+s*d2.y)*(.75+.3*hash465(id+st))),f2=normalize(-n*.6-(t*d2.x-s*d2.y)*.9);
          vec3 fire=fire465(v,m,f1,f2),fl=env465(reflect(-v,m));float nv=clamp(dot(m,v),0.,.99999),fr=.12+.88*pow(1.-nv,4.);
          vec3 tone=mix(vec3(1.),.62+.42*cos(6.2832*(k.y+hash465(id)*.22+vec3(.05,.38,.72))),.38);
          col=mix(fire*tone*.92+vec3(.1,.13,.18),fl,fr);
          float spark=pow(max(0.,dot(reflect(-v,m),sun)),120.)+step(.985,hash465(id+st*7.))*pow(.50001+.5*sin(uTime*1.3+hash465(id*3.)*40.+dot(v,t)*30.),24.);col+=vec3(1.8,1.6,1.4)*spark;
          float fine=1.-smoothstep(.12,.5,px);col=mix(vec3(.62,.86,1.22)*tone*(.75+.35*dot(n,sun)),col,.25+.75*fine);
          // the settings: a gold cord between the stones with a bead at every crossing
          float cord=cut(.5-r,.028),bead=cut(1.-d,.085);col=mix(col,GOLD(normalize(n+(t*f.x+s*f.y)*sign(r-.485)*.8)),max(cord,bead)*fine);
          a=mix(.9,1.,max(cord,fr));}
        else if(kind>1.5&&kind<2.5){ // petals of clear stone, folded along the middle, each in its own breath of colour
          float u=q.x,V=q.y,au=abs(u);vec3 hue=.5+.5*cos(6.2832*(k.y*.137+vec3(.0,.34,.66)));hue=mix(hue,vec3(1.,.62,.78),.35);
          float fold=floor(au*3.),lap=fract(au*3.);vec3 m=normalize(n+t*sign(u)*(.12+.16*fold)*(1.-.3*V)-s*.1*sin(V*3.));
          vec3 f1=normalize(-n+t*sign(u)*(.5+.4*fold)+s*.3),f2=normalize(-n*.7-t*sign(u)*.6+s*(.4-V));
          vec3 fire=fire465(v,m,f1,f2),fl=env465(reflect(-v,m));float nv=clamp(dot(m,v),0.,.99999),fr=.1+.9*pow(1.-nv,3.5);
          vec3 deep=mix(hue,vec3(1.),.18+.4*V);col=mix(fire*mix(vec3(1.),deep*1.35,.72),fl,fr*.8)*.42+deep*(.52+.22*dot(m,sun)+.25*(1.-V)*(1.-V));
          col+=vec3(1.6,1.45,1.3)*pow(max(0.,dot(reflect(-v,m),sun)),70.);
          float px=fwidth(au),rib=(1.-smoothstep(.02,.05+px*3.,min(lap,1.-lap)))*step(.12,au)*(1.-smoothstep(.1,.4,px*3.));col+=vec3(1.,.95,.9)*rib*.22;
          float edge=1.-au,rimg=1.-smoothstep(.05,.062+px,edge),tip=1.-smoothstep(.02,.035,1.-V);col=mix(col,GOLD(normalize(n+t*u*.5)),max(rimg,tip));
          float vein=(1.-smoothstep(.0,.018+px,au-.012))*step(V,.86);col=mix(col,GOLD(n),vein*.85);a=mix(.86,1.,max(max(rimg,vein),fr));}
        else if(kind>10.5){ // the great petals: broad and calm, one breath of colour to a row
          float u=q.x,V=q.y,au=abs(u),px=fwidth(au);vec3 hue=k.y<.5?vec3(.2,.55,1.25):k.y<1.5?vec3(.25,.95,1.05):k.y<2.5?vec3(.6,.42,1.25):k.y<3.5?vec3(1.25,.72,.35):vec3(1.25,.42,.62);
          float side=u<0.?-1.:1.,fold=smoothstep(.4,.44+px,au);vec3 m=normalize(n+t*side*(.1+.26*fold)-s*.1*sin(V*3.1));
          vec3 g1=normalize(-n+t*side*(.35+.5*fold)+s*.25),g2=normalize(-n*.8-t*side*.5+s*(.5-V));
          vec3 fire=fire465(v,m,g1,g2),fl=env465(reflect(-v,m));float nv=clamp(dot(m,v),0.,.99999),fr=.05+.8*pow(1.-nv,3.);
          float root0=pow(1.-V,1.6);vec3 body=mix(hue,vec3(1.2,1.14,1.12),.12+.42*smoothstep(.3,1.,V));body=mix(body,vec3(1.35,.9,.4),root0*.55);
          float through=pow(max(0.,dot(-v,sun)*.5+.5),2.);col=body*(.62+.3*dot(m,sun)+.28*through)+(fire-.6)*.3*mix(vec3(1.),hue,.4);col=mix(col,fl,fr);
          float vv=abs(fract((au*7.)/(1.15-.6*V))-.5)*2.,vw=fwidth(vv);col+=vec3(1.,.95,.9)*(1.-smoothstep(.0,.16+vw,1.-vv))*.13*(1.-smoothstep(.3,.9,vw))*step(V,.9);
          col+=vec3(1.7,1.5,1.3)*(pow(max(0.,dot(reflect(-v,m),sun)),90.)+.35*pow(max(0.,dot(reflect(-v,m),normalize(vec3(-.5,.25,.6)))),40.));
          float ridge=(1.-smoothstep(.01,.024+px,abs(au-.42)))*step(V,.93);col+=vec3(1.,.96,.9)*ridge*.35;
          float rimg=1.-smoothstep(.035,.045+px,1.-au),vein=(1.-smoothstep(.0,.014+px,au-.008))*step(V,.8);col=mix(col,GOLD(normalize(n+t*u*.5)),max(rimg,vein*.8));a=mix(.84,1.,max(rimg,fr));}
        else if(kind<3.5){vec3 hue=.5+.5*cos(6.2832*(k.y*.21+vec3(.55,.8,.1)));float nv=clamp(dot(n,v),0.,.99999);
          vec3 thr=env465(refract(-v,n,.7));float tw=1.-smoothstep(.06,.1+fwidth(q.x*4.),abs(fract(q.x*2.+q.y*3.)-.5)*.5);
          col=thr*mix(vec3(1.),hue,.6)*.7+hue*.32+env465(reflect(-v,n))*(.1+.8*pow(1.-nv,3.))+vec3(1.4,1.2,1.)*pow(nv,18.)*.22;col=mix(col,GOLD(n),tw*.9);a=.93;}
        else if(kind<4.5){ // a carved rosette on lapis, gems at its heart and in every petal
          float R=length(q),an=atan(q.y,q.x),px=fwidth(R)+.002;vec3 lap=mix(vec3(.03,.14,.8),vec3(.1,.45,1.15),.5+.5*sin(q.x*7.)*sin(q.y*9.));
          float p8=.78*(.62+.38*abs(cos(an*4.))),p4=.44*(.66+.34*abs(cos(an*4.+.785)));vec2 g=vec2(cos(an),sin(an));
          col=lap*(.8+.3*dot(n,sun))+env465(reflect(-v,n))*.12;
          vec3 h1=.55+.45*cos(6.2832*(k.y*.17+vec3(.95,.3,.6))),h2=.55+.45*cos(6.2832*(k.y*.17+.4+vec3(.95,.3,.6)));
          float in8=cut(R-p8,0.),in4=cut(R-p4,0.);vec3 dome=normalize(n+(t*g.x+s*g.y)*(R/p8-.45));
          col=mix(col,h1*(.45+.6*max(0.,dot(dome,sun)))+env465(reflect(-v,dome))*.3,in8);dome=normalize(n+(t*g.x+s*g.y)*(R/p4-.4)*1.2);
          col=mix(col,h2*(.45+.6*max(0.,dot(dome,sun)))+env465(reflect(-v,dome))*.34,in4);
          float heart=cut(R-.17,0.);vec3 hm=normalize(n+(t*q.x+s*q.y)*4.);col=mix(col,vec3(1.1,.12,.2)*(.6+.5*max(0.,dot(hm,sun)))+env465(reflect(-v,hm))*.35,heart);
          float line=max(max(cut(abs(R-p8)-.022,0.),cut(abs(R-p4)-.018,0.)),max(cut(abs(R-.18)-.02,0.),cut(.93-max(abs(q.x),abs(q.y)),0.)));
          vec2 cq=abs(q)-.8;line=max(line,cut(abs(length(cq)-.11)-.02,0.));col=mix(col,GOLD(normalize(n+(t*g.x+s*g.y)*.4)),line);}
        else if(kind<5.5){float nv=clamp(dot(n,v),0.,.99999);col=mix(vec3(1.02,.88,.94),vec3(1.06,1.04,.98),.5+.5*dot(n,sun))*(.8+.25*dot(n,sun))+.3*env465(reflect(-v,n))*(.25+.75*pow(1.-nv,3.))+vec3(1.3)*pow(max(0.,dot(reflect(-v,n),sun)),60.);}
        else if(kind<7.5){ // railing: a round flower between scrolls, open between them
          float R=length(q*vec2(1.25,1.)),an=atan(q.y,q.x*1.25),px=fwidth(q.x)+fwidth(q.y);float g=max(cut(.86-abs(q.y),0.),cut(.95-abs(q.x),0.));
          g=max(g,cut(abs(R-.66)-.035,0.));g=max(g,cut(abs(R-.4*(.7+.3*abs(cos(an*3.))))-.03,0.));vec2 c=abs(q)-vec2(.74,.6);g=max(g,cut(abs(length(c)-.2)-.03,0.));g=max(g,cut(abs(abs(q.x)-abs(q.y)*.9)-.025,0.)*step(.66,R));
          float gem=cut(R-.2,0.);if(max(g,gem)<.05&&px<.6)discard;col=GOLD(normalize(n+(t*q.x+s*q.y)*.3));vec3 h=.55+.45*cos(6.2832*(k.y*.23+vec3(.0,.33,.66)));col=mix(col,h*.8+env465(reflect(-v,normalize(n+(t*q.x+s*q.y)*3.)))*.35,gem);if(px>=.6){col=mix(col,vec3(1.,.8,.5),.4);a=.6;}}
        else if(kind<8.5){ // the frieze: a running vine of gold on clear stone, with fruit of ruby and beryl
          float x=q.x*1.6,y=q.y/.9*2.-1.,px=fwidth(x);float wave=.46*sin(x*3.1416),vine=cut(abs(y-wave)-.07,0.);vec2 c=vec2(fract(x)-.5,y-(mod(floor(x),2.)<.5?-.32:.32));
          float leaf=cut(length(c*vec2(1.5,1.))-.27,0.),gem=cut(length(c*vec2(1.5,1.))-.17,0.);vec3 h=mod(floor(x),2.)<.5?vec3(1.05,.12,.24):vec3(.05,.75,.72);
          vec3 fire=fire465(v,n,normalize(-n+t*.7),normalize(-n*.6-s*.8));col=mix(vec3(.12,.5,1.2),fire,.45);col=mix(col,GOLD(normalize(n+s*(y-wave)*3.)),max(vine,leaf));col=mix(col,h+env465(reflect(-v,normalize(n+(t*c.x+s*c.y)*4.)))*.35,gem);}
        else if(kind<9.5){vec3 h=.55+.45*cos(6.2832*(k.y*.19+vec3(.62,.95,.28)));float rib=.5+.5*cos(q.x*100.53),nv=clamp(dot(n,v),0.,.99999);vec3 m=normalize(n+t*(fract(q.x*16.)-.5)*.9);
          col=mix(env465(refract(-v,m,.6)),vec3(1.),.12)*h*1.05+h*.28+env465(reflect(-v,m))*(.12+.7*pow(1.-nv,3.));col=mix(col,GOLD(n),cut(abs(fract(q.x*16.)-.5)*-1.+.47,0.));}
        else{ // valances of pearl silk, light behind them
          float f=fract(q.x*14.),sc=.16+.12*abs(sin(q.x*43.98));if(q.y<sc)discard;vec3 h=.62+.38*cos(6.2832*(k.y*.27+floor(q.x*14.)*.08+vec3(.9,.25,.55)));float fold=.5+.5*cos(f*6.2832);
          col=h*(.75+.4*fold)+vec3(1.2,.9,.6)*pow(max(0.,dot(v,-sun)),3.)*.4;col=mix(col,GOLD(n),max(cut(q.y-sc-.05,0.),cut(.9-q.y,0.)));a=.92;}
        // the jewel above lights whatever faces it
        vec3 J=uJewel-w;float jd=length(J);col+=vec3(1.35,1.,.5)*max(0.,dot(n,J/jd))*22./(22.+jd*jd)*1.1;
        vec3 light=mix(vec3(1.5,1.02,.42),vec3(1.7,1.5,1.15),.5+.5*sin(w.y*.9+w.x*.6+uTime));
        col=mix(col,light,clamp(b.y,0.,1.)*.92);a*=b.x*mix(1.,.55,b.y);
        gl_FragColor=vec4(col,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));
  m.name='金剛臺';m.frustumCulled=false;m.renderOrder=6.5;m.position.y=11;root.add(m);
  return {mesh:m,top:11+y2+13.5,reach:44,update(t){m.rotation.y=.2+.006*t;}};
}
