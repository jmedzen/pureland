// T0365, 342b27: 其摩尼水流注華間，尋樹上下。其聲微妙，演說苦、空、無常、無我、諸波羅蜜。
// T0360, 271b11: 欲令灌身，自然灌身；欲令還復，水輒還復。
// The water leaves the nearest pool, threads the lotuses, climbs the trees and comes down
// again. One stream comes to the visitor, turns about them, and returns.
TEXT.mani448={t:'其摩尼水流注華間，尋樹上下。其聲微妙，演說苦、空、無常、無我、諸波羅蜜。',s:'《佛說觀無量壽佛經》第五觀',place:'摩尼水尋樹上下'};
const manistream448=wish442.add((()=>{
  const {T,motes,chime,smooth,tones}=mind441,ROWS=LOW?5:8,COLS=96,SEG=LOW?120:330,RAD=LOW?6:9,BRAID=LOW?2:3,LAST=30;
  const data=new Float32Array(ROWS*COLS*4),paths=new T.DataTexture(data,COLS,ROWS,T.RGBAFormat,T.FloatType);
  paths.minFilter=paths.magFilter=T.NearestFilter;paths.needsUpdate=true;
  const geo=(()=>{const p=[],ix=[];for(let i=0;i<=SEG;i++)for(let j=0;j<=RAD;j++)p.push(i/SEG,j/RAD*2*Math.PI,0);
    for(let i=0;i<SEG;i++)for(let j=0;j<RAD;j++){const a=i*(RAD+1)+j,b=a+RAD+1;ix.push(a,a+1,b,a+1,b+1,b);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g;})();
  const water=mind441.pool(ROWS*BRAID,geo,new T.ShaderMaterial({uniforms:{...shared,uPaths:{value:paths}},transparent:true,depthWrite:true,side:T.DoubleSide,
    vertexShader:`uniform sampler2D uPaths;uniform float uTime;attribute vec4 row448;attribute vec3 tint448;attribute float braid448;varying vec3 nn,vv,tint,w;varying vec2 st;varying float head,tail,full;
      vec4 at(float u){float x=clamp(u,0.,1.)*${COLS-1}.,i=floor(x),f=x-i;int r=int(row448.x+.5);
        vec4 a=texelFetch(uPaths,ivec2(int(max(0.,i-1.)),r),0),b=texelFetch(uPaths,ivec2(int(i),r),0),c=texelFetch(uPaths,ivec2(int(min(${COLS-1}.,i+1.)),r),0),d=texelFetch(uPaths,ivec2(int(min(${COLS-1}.,i+2.)),r),0);
        return .5*((2.*b)+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f);}
      void main(){
        float u=position.x;vec4 p=at(u);vec3 t=normalize(at(u+.004).xyz-at(u-.004).xyz+vec3(1e-5));
        vec3 s=normalize(cross(t,abs(t.y)>.94?vec3(1.,0.,0.):vec3(0.,1.,0.))),b=cross(s,t);
        float L=row448.w,run=u*L,a=position.y;head=row448.y*L-run;tail=run-row448.z*L;
        // beads and hollows travel down the stream; both ends draw to a point
        // strands plait round one another and part again
        // R479: one full body of water, and finer strands that wind about it
        float body=step(braid448,.01),ph=braid448*6.2832+run*1.15-uTime*1.1,open=mix(1.02+.22*sin(run*.47+uTime*.5),.1,body)*smoothstep(0.,.05,u)*smoothstep(1.,.95,u);p.xyz+=(s*cos(ph)+b*sin(ph))*p.w*open;
        float r=p.w*mix(.26,1.,body)*(1.+.2*sin(run*1.5-uTime*4.2)+.1*sin(run*3.7-uTime*7.+a*2.)+mix(.2,.13,body)*sin(a*3.+run*1.9-uTime*3.));full=body;
        r*=smoothstep(0.,1.1,head)*smoothstep(0.,1.6,tail);
        vec3 n=s*cos(a)+b*sin(a);vec3 q=p.xyz+n*r;nn=n;tint=tint448;st=vec2(run,a);w=q;vv=cameraPosition-q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
    fragmentShader:`uniform float uTime;varying vec3 nn,vv,tint,w;varying vec2 st;varying float head,tail,full;
      vec3 sky(vec3 d){return mix(vec3(.75,1.15,1.55),vec3(.07,.34,1.),smoothstep(-.1,.8,d.y))+vec3(1.4,1.15,.75)*pow(max(0.,dot(d,normalize(vec3(.35,.8,.5)))),18.);}
      void main(){if(head<=0.||tail<=0.)discard;
        vec3 n=normalize(nn),v=normalize(vv);if(!gl_FrontFacing)n=-n;
        float k=st.x*4.-uTime*7.;n=normalize(n+.2*vec3(sin(k+st.y*3.),sin(k*1.3+1.),cos(k*.8+st.y*2.))+.1*vec3(sin(k*3.1),cos(k*2.7+st.y*5.),0.));
        float nv=min(.99999,abs(dot(n,v))),rim=pow(1.-nv,2.1);vec3 r=reflect(-v,n),t=refract(-v,n,.75);
        // clear water: the sky bent through it, a line of light down its heart, seven colours in its depth
        vec3 col=sky(t)*mix(vec3(.3,.8,1.05),tint,.5)*.62+sky(r)*(.05+1.*rim)+vec3(.8,1.05,1.15)*pow(rim,1.6)*.6;
        float heart=pow(nv,5.)*(.5+.5*sin(st.x*1.7-uTime*3.4+2.*sin(st.x*.6)));col+=mix(tint,vec3(1.,.97,.9),.45)*heart*.5;
        float web=pow(.50001+.5*sin(st.x*6.-uTime*8.+3.*sin(st.y*2.+st.x)),12.);col+=vec3(.9,1.,1.)*web*.5;
        // pearls of air carried along in it, each with its own spark
        vec2 c=vec2(st.x*2.6-uTime*4.4,st.y*1.9);vec2 id=floor(c),q=fract(c)-.5;float h=fract(sin(dot(id,vec2(41.3,289.1)))*43758.5),R=.12+.2*h,b=length(q-vec2(h-.5,fract(h*7.)-.5)*.5),f=fwidth(c.x);
        float air=step(.62,h)*full*(1.-smoothstep(.1,.45,f)),shell=air*smoothstep(R-.09,R-.02,b)*(1.-smoothstep(R-.01,R+.03,b)),spark=air*(1.-smoothstep(.02,.07,length(q-vec2(h-.5,fract(h*7.)-.5)*.5-vec2(-.35,.35)*R)));
        col+=vec3(.85,1.05,1.1)*shell*.6+vec3(1.5)*spark;
        col+=vec3(1.)*pow(max(0.,dot(r,normalize(vec3(.35,.8,.5)))),120.)*1.5;
        gl_FragColor=vec4(col,clamp(mix(.5,.44,full)+.5*rim+.3*heart+.3*web+.5*(shell+spark),0.,.97));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['row448',4],['tint448',3],['braid448',1]],6.9,'摩尼水 · 尋樹上下');
  let flow=null;const V=(x,y,z)=>new T.Vector3(x,y,z);
  function lay(row,points,radius,taper=1){
    const c=new T.CatmullRomCurve3(points,false,'centripetal'),n=c.getSpacedPoints(COLS-1);let L=0;
    n.forEach((p,i)=>{if(i)L+=p.distanceTo(n[i-1]);data.set([p.x,p.y,p.z,radius*(1-taper*.45*i/(COLS-1))],(row*COLS+i)*4);});
    return {L,end:n.at(-1),points:n};
  }
  function call(t){
    if(flow&&!flow.end){flow.end=t;return true;}
    const x=player.x,z=player.z,y=Math.max(0,player.feet);
    const pool=ponds402.reduce((a,b)=>Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)?b:a);
    const near=(px,pz,m=1.6)=>[pool.x+Math.max(-P+m,Math.min(P-m,px-pool.x)),pool.z+Math.max(-P+m,Math.min(P-m,pz-pool.z))];
    if(Math.hypot(near(x,z)[0]-x,near(x,z)[1]-z)>74){tip('走近寶池，水即相應',2400);return false;}
    const fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw);
    const trees=realm402.treeSets.flat().filter(q=>Math.hypot(q[0]-x,q[2]-z)<64).map(q=>({q,d:Math.hypot(q[0]-x,q[2]-z)-26*((q[0]-x)*fx+(q[2]-z)*fz)/(Math.hypot(q[0]-x,q[2]-z)||1)})).sort((a,b)=>a.d-b.d).slice(0,ROWS-1);
    const flowers=lilies404.sites.filter(f=>ponds402[f.lake]===pool),rows=[];
    for(const [i,{q:[tx,ty,tz,s]}] of trees.entries()){
      const [ax,az]=near(tx,tz,3.4),[bx,bz]=near(ax+(pool.x-ax)*.22,az+(pool.z-az)*.22,4),pts=[V(bx,WATER_Y-.3,bz),V(bx,WATER_Y+.35,bz)];
      // among the flowers nearest the shore
      for(const f of flowers.filter(f=>Math.hypot(f.x-ax,f.z-az)<9).sort((a,b)=>Math.hypot(a.x-bx,a.z-bz)-Math.hypot(b.x-bx,b.z-bz)).slice(0,3))pts.push(V(f.x+(i%2?-.8:.8),WATER_Y+1.2,f.z+.5));
      const R=1.05*s+.3,start=Math.atan2(ax-tx,az-tz),gap=Math.hypot(ax-tx,az-tz);
      if(gap>5)pts.push(V((ax*2+tx)/3,1.9+.05*gap,(az*2+tz)/3),V((ax+2*tx)/3,1.6+.03*gap,(az+2*tz)/3));
      const turns=1.9,H=4.6*s;for(let k=0;k<=18;k++){const u=k/18,a=start+u*turns*6.2832*(i%2?-1:1),r=R*(1.25-.35*u+.9*Math.max(0,u-.8)*5*.4);pts.push(V(tx+Math.sin(a)*r,ty+.5+H*u,tz+Math.cos(a)*r));}
      // over the crown's edge and down
      let g=start+turns*6.2832*(i%2?-1:1);[[2.3,5.05],[3.1,5.35],[3.95,5.4],[4.75,5.],[5.4,3.9],[5.8,1.9],[6,.05]].forEach(([r,h],k)=>{g+=(i%2?-1:1)*.62*Math.exp(-.3*k);pts.push(V(tx+Math.sin(g)*r*s,ty+h*s,tz+Math.cos(g)*r*s));});
      rows.push({...lay(i,pts,.17+.05*Math.min(2,s)),tone:[2,3,8,6,0,7,4][i%7],at:.3*i,foot:false});
    }
    // the one that comes to the visitor
    {const [ax,az]=near(x+fx*9,z+fz*9),pts=[V(ax,WATER_Y-.3,az),V(ax,WATER_Y+.9,az)],s0=Math.atan2(ax-x,az-z),g=Math.hypot(ax-x,az-z);
      if(g>4)pts.push(V(x+(ax-x)*.62,y+2.6+.04*g,z+(az-z)*.62));
      for(let k=0;k<=30;k++){const u=k/30,a=s0+u*2.1*6.2832,r=3.5-.4*Math.sin(u*3.14);pts.push(V(x+Math.sin(a)*r,y+.32+2.5*u*u,z+Math.cos(a)*r));}
      pts.push(V(x+(ax-x)*.35,y+4.2,z+(az-z)*.35),V(x+(ax-x)*.8,y+3.1,z+(az-z)*.8),V(ax+.6,WATER_Y-.2,az+.6));
      rows.push({...lay(rows.length,pts,.105,.2),tone:3,at:.9,own:true});}
    paths.needsUpdate=true;flow={at:t,end:null,rows,rung:0,drip:t};chime(3,.5,x,z);chime(6,.4,x,z,.3);
    return true;
  }
  function update(t){
    if(!flow){water.m.visible=false;return;}
    const f=flow,age=t-f.at;if(!f.end&&age>LAST)f.end=t;
    let alive=false;const D=water.data;
    f.rows.forEach((r,i)=>{
      const speed=7.5,head=Math.min(1.12,Math.max(0,(age-r.at)*speed/r.L)),tail=f.end?Math.max(0,(t-f.end-.12*i)*speed*1.5/r.L):0;if(tail<1.05)alive=true;
      for(let b=0;b<BRAID;b++){const j=i*BRAID+b,c=tones[(r.tone+[0,1,6][b])%9];D.row448.setXYZW(j,i,head,tail,r.L);D.tint448.setXYZ(j,c.r,c.g,c.b);D.braid448.setX(j,b/BRAID);}
      if(!r.own&&head>=1&&!r.foot){r.foot=true;chime([0,2,4,5,7,8,9][i%7],.42,r.end.x,r.end.z);for(const o of lotusSplash(r.end))motes.one(t,...o);}
    });
    if(!alive){flow=null;water.m.visible=false;return;}
    // drops leave the crown and catch the light
    if(!f.end&&t>f.drip&&age>4){f.drip=t+.09;const r=f.rows[Math.random()*(f.rows.length-1)|0];if(r&&(age-r.at)*7.5>r.L*.8){const p=r.points[COLS-1-(Math.random()*16|0)];motes.one(t,p.x,p.y,p.z,.4*(Math.random()-.5),-.9,.4*(Math.random()-.5),.045,1.6,3);}}
    water.g.instanceCount=f.rows.length*BRAID;D.braid448.needsUpdate=D.row448.needsUpdate=D.tint448.needsUpdate=true;water.m.visible=true;
  }
  function lotusSplash(p){const out=[];for(let i=0;i<14;i++){const a=i/14*6.283;out.push([p.x,p.y+.1,p.z,Math.sin(a)*.9,.9+.5*Math.random(),Math.cos(a)*.9,.05,1.3,3]);}return out;}
  return {key:'mani',char:'水',name:'摩尼寶水',colour:'#17a5d6',text:'mani448',call,update,get flow(){return flow;},clear(){flow=null;},
    stop:{key:'mindMani',name:'摩尼寶水',desc:'流注華間，尋樹上下',x:-22,z:44.6,floor:0,yaw:.72,pitch:.12}};
})());
mind441.add(manistream448);
