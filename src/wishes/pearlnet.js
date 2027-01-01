// R466. 真珠網 (T0365, 343a08). Strands of pearls hang in their own curves at many depths over the visitor's head,
// from a ring of knots far out to the jewel itself. At every knot is a clear stone, and each holds the whole net,
// as in the net of Indra (帝網, which the 華嚴 school reads so). Light runs along the strands. The hanging is ours.
function pearlnet466(root,uni){
  const T=THREE,MAX=LOW?5200:21000,at=new Float32Array(MAX*4),how=new Float32Array(MAX*4),dir=new Float32Array(MAX*3);let n=0;
  const rnd=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s);},A=new T.Vector3(),B=new T.Vector3(),P=new T.Vector3(),Q=new T.Vector3();
  // kind 0 pearl, 1 clear knot, 2 gold spacer
  const put=(x,y,z,r,run,kind,tone,d)=>{if(n>=MAX)return;at.set([x,y,z,r],n*4);how.set([run,kind,tone,rnd(n)],n*4);dir.set([d.x,d.y,d.z],n*3);n++;};
  function strand(a,b,sag,size,run,key){
    const L=a.distanceTo(b)*(1+1.4*(sag/a.distanceTo(b))**2),point=u=>P.copy(a).lerp(b,u).setY(a.y+(b.y-a.y)*u-sag*4*u*(1-u));
    let s=0,i=0;while(s<L){const u=s/L,big=Math.sin(Math.PI*u),grade=size*(.62+.62*big*big),spacer=i%9===8,r=spacer?grade*.42:grade*(.94+.12*rnd(key*31+i));
      s+=r;const w=Math.min(1,s/L);point(w);const x=P.x,y=P.y,z=P.z;Q.copy(point(Math.min(1,w+.01))).sub(A.set(x,y,z)).normalize();put(x,y,z,r,run+w*L*.045,spacer?2:0,rnd(key*7+Math.floor(i/9)),Q);s+=r*1.02;i++;if(LOW)s+=r*.25;}
    return run+L*.045;}
  // Three vaults of the net, one over the other, each with its own rings of knots
  const vault=[{R:46,rings:4,arms:LOW?10:16,top:31,drop:17,size:.2,turn:0},{R:33,rings:3,arms:LOW?8:13,top:27,drop:9,size:.145,turn:.2},{R:60,rings:4,arms:LOW?9:17,top:41,drop:16,size:.26,turn:.1}];
  const heart=new T.Vector3(0,11+19.4+13.5,0);
  for(const [k,v] of vault.entries()){
    const knots=[];for(let i=0;i<=v.rings;i++){const f=(i+.35)/(v.rings+.35),row=[];for(let j=0;j<v.arms;j++){const a=(j+(i%2)*.5)/v.arms*6.28319+v.turn,e=rnd(k*91+i*17+j)-.5,r=v.R*f*(1+.07*e);
      row.push(new T.Vector3(Math.sin(a)*r,v.top-v.drop*f*f+1.6*e,Math.cos(a)*r+v.R*.12));}knots.push(row);}
    knots.forEach((row,i)=>row.forEach((a,j)=>{
      const key=k*1000+i*50+j,J=v.arms,run=i*.9+k*.4;
      put(a.x,a.y,a.z,v.size*(i===v.rings?2.1:2.7),run,1,rnd(key),B.set(0,1,0));
      if(i<v.rings)for(const d of [0,1]){const b=knots[i+1][(j+(i%2?d:d-1)+J)%J],L=a.distanceTo(b);strand(a,b,L*(.13+.05*rnd(key+d)),v.size,run,key*2+d);}
      if(i>0)strand(a,row[(j+1)%J],a.distanceTo(row[(j+1)%J])*(.2+.07*rnd(key+9)),v.size*.86,run,key+400);
      if(i===0&&k===1&&j%2===0)strand(heart,a,3.2,v.size*1.05,0,key+700);
      // drops that hang free, ending in a larger pearl
      if((i+j+k)%2===0||i===v.rings){const len=2.2+3.6*rnd(key+5)+(i===v.rings?2.4:0);let y=a.y-v.size*2.6,m=0;while(y>a.y-len){const r=v.size*(.55+.35*(a.y-y)/len);y-=r;put(a.x,y,a.z,m%7===6?r*.5:r,run+(a.y-y)*.06,m%7===6?2:0,rnd(key+m),B.set(0,1,0));y-=r*1.02;m++;}
        put(a.x,y-v.size*1.5,a.z,v.size*1.75,run+len*.06,0,rnd(key+77),B);}
    }));
  }
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
  g.setAttribute('at466',new T.InstancedBufferAttribute(at.subarray(0,n*4),4));g.setAttribute('how466',new T.InstancedBufferAttribute(how.subarray(0,n*4),4));g.setAttribute('dir466',new T.InstancedBufferAttribute(dir.subarray(0,n*3),3));g.instanceCount=n;
  // Every pearl is a true sphere, worked out in the shader: round at any distance, two triangles each.
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...uni},transparent:true,depthWrite:true,
    vertexShader:jewel465.BORN+`uniform float uTime;attribute vec4 at466,how466;attribute vec3 dir466;varying vec2 q,b;varying vec3 X,Y,Z,ax,w;varying vec4 h;varying float px;
      void main(){q=position.xy*1.04;h=how466;vec3 p=at466.xyz;
        // the whole net breathes with the air
        p.y+=.16*sin(p.x*.16+uTime*.55)+.12*sin(p.z*.21-uTime*.47);p.x+=.1*sin(p.y*.3+uTime*.6);
        vec3 c=(modelMatrix*vec4(p,1.)).xyz;ax=normalize(mat3(modelMatrix)*dir466);b=born465(c);
        Z=normalize(cameraPosition-c);X=normalize(cross(vec3(0.,1.,0.)+Z.yzx*.001,Z));Y=cross(Z,X);float d=length(cameraPosition-c);
        // never thinner than a pixel: far pearls become a line of light, not a row of flickering dots
        float r=max(at466.w,d*.00075);px=at466.w/d;
        w=c+(X*q.x+Y*q.y)*r+Z*r*.0;gl_Position=b.x>.004?projectionMatrix*viewMatrix*vec4(w,1.):vec4(2.,2.,2.,1.);}`,
    fragmentShader:aurum411+jewel465.ENV+`uniform float uTime;varying vec2 q,b;varying vec3 X,Y,Z,ax,w;varying vec4 h;varying float px;
      void main(){
        float r2=dot(q,q),f=fwidth(q.x),A=1.-smoothstep(1.-f*1.4,1.+f*.2,sqrt(r2));if(A<.02)discard;
        float z=sqrt(max(0.,1.-r2));vec3 n=normalize(X*q.x+Y*q.y+Z*z),v=Z,sun=normalize(vec3(.35,.8,.5)),r=reflect(-v,n);float nv=clamp(z,0.,.9999),d=.5+.5*dot(n,sun);vec3 c;
        // light that runs along the strand from the jewel outward
        float run=pow(.50001+.5*sin(h.x*5.2-uTime*1.5),26.);
        if(h.y<.5){
          vec3 rose=vec3(1.06,.8,.86),cream=vec3(1.1,1.,.88),mist=vec3(.86,.95,1.1),body0=h.z<.45?cream:h.z<.75?rose:mist;
          // soft body: light goes in, wanders under the skin and comes out rosy at the far side
          vec3 col=mix(body0*vec3(.72,.62,.8),body0*1.04,smoothstep(.12,.9,d));
          // orient: the colours that lie on a pearl, rose at the heart and green toward the edge
          vec3 ori=.5+.5*cos(6.2832*(nv*1.15+.12*sin(h.w*20.)+vec3(.02,.36,.68)));col*=mix(vec3(1.),.72+.5*ori,.42*smoothstep(1.,.35,nv)+.08);
          // the world seen in it, blurred: sky above, lapis below, a bright line between
          vec3 seen=mix(vec3(.3,.45,1.05),vec3(.72,1.,1.35),smoothstep(-.35,.6,r.y))+vec3(.5,.34,.3)*exp(-r.y*r.y*22.);col=mix(col,seen,.1+.5*pow(1.-nv,2.6));
          // where it touches its neighbours each lends the other its glow
          float pole=abs(dot(n,ax));col=mix(col,body0*vec3(1.02,.76,.72),.55*smoothstep(.72,1.,pole));
          col+=vec3(1.5)*pow(max(0.,dot(r,sun)),240.)*1.6+vec3(1.,.96,.9)*pow(max(0.,dot(r,sun)),14.)*.28+vec3(1.,.8,.7)*pow(max(0.,dot(r,normalize(vec3(-.6,.15,-.7)))),30.)*.25;
          // a small sharp light high on the shoulder and the lapis answering it from below, wherever one stands
          float key=dot(n,normalize(X*-.36+Y*.52+Z*.78));col+=vec3(1.5,1.46,1.4)*(smoothstep(.985,.996,key)*.9+.22*pow(max(0.,key),18.));
          float low=dot(n,normalize(X*.3-Y*.72+Z*.5));col=mix(col,vec3(.42,.6,1.2),.42*pow(max(0.,low),5.));col*=.86+.2*smoothstep(-.9,.7,q.y-q.x*.4);c=col;}
        else if(h.y<1.5){
          // the clear stone at the knot; in it, small and turned about, all the other pearls
          vec3 t=refract(-v,n,.62),P=reflect(t,-n);vec3 back=env465(normalize(mix(t,P,.4)));
          vec2 g=vec2(atan(t.x,t.z)*3.4,t.y*5.5);vec2 lat=vec2(g.x+g.y,g.x-g.y);vec2 cell=fract(lat*1.3)-.5;float line=min(abs(cell.x),abs(cell.y)),bead=1.-smoothstep(.1,.15,length(cell*vec2(1.,1.))),fade=1.-smoothstep(.15,.6,fwidth(lat.x)*1.3);
          vec3 seven=.62+.42*cos(6.2832*(h.z+nv*.5+vec3(0.,.33,.67)));c=back*mix(vec3(1.),seven,.5)*.8+seven*.16;c=mix(c,vec3(1.25,1.12,1.1),bead*fade*.85);c+=vec3(1.2,.95,.6)*(1.-smoothstep(.01,.03,line))*fade*.3;
          c=mix(c,env465(r),.06+.9*pow(1.-nv,3.6))+vec3(2.)*pow(max(0.,dot(r,sun)),200.);c+=vec3(1.4,1.,.45)*exp(-r2*9.)*.35;}
        else c=gold411(n,v,w*9.,vec3(.86,.34,.032),.18,1.,1.,.004);
        c+=vec3(1.35,1.05,.6)*run*(.55+.6*nv);
        vec3 light=vec3(1.65,1.32,.8);c=mix(c,light,clamp(b.y,0.,1.)*.9);
        gl_FragColor=vec4(c,A*b.x*mix(1.,.6,b.y));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));
  m.name='真珠網';m.frustumCulled=false;m.renderOrder=6.56;root.add(m);
  // a hair of gold through the middle of every strand would not be seen; the pearls touch.
  return {mesh:m,reach:78,count:n,update(){}};
}
