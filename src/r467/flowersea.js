// R467. 雜花雲 (T0365, 343a09): a sea of flowers of every kind overhead, thick at its heart and loose at its edges,
// where petals leave it and come down. They are flowers and nothing else; the sky about them stays clean.
function flowersea467(root,uni){
  const T=THREE,N=LOW?1700:8200,LOOSE=LOW?160:620,PET=12,U=2,V=3,p=[],ix=[];
  // one flower: twelve petals in two rows and a heart. How each opens, and its cut, is decided in the shader.
  for(let k=0;k<PET;k++){const b=p.length/3;for(let j=0;j<=V;j++)for(let i=0;i<=U;i++)p.push(i/U*2-1,j/V,k);for(let j=0;j<V;j++)for(let i=0;i<U;i++){const q=b+j*(U+1)+i;ix.push(q,q+1,q+U+1,q+1,q+U+2,q+U+1);}}
  {const b=p.length/3;p.push(0,0,20);for(let i=0;i<=8;i++)p.push(i/8,1,20);for(let i=0;i<8;i++)ix.push(b,b+1+i,b+2+i);}
  const rnd=(i,k)=>{const s=Math.sin(i*127.1+k*311.7)*43758.5453;return s-Math.floor(s);};
  const at=new Float32Array((N+LOOSE)*4),turn=new Float32Array((N+LOOSE)*4),kind=new Float32Array((N+LOOSE)*4);
  const swell=(x,z)=>Math.sin(x*.11+.6)*Math.cos(z*.13)+.55*Math.sin(x*.23+z*.17+2.)+.3*Math.sin(x*.41-z*.37);
  let n=0,i=0;while(n<N&&i<N*6){i++;
    // a long drift laid across the view, denser along its spine
    const a=rnd(i,1)*6.2832,r=Math.pow(rnd(i,2),.62),x=Math.sin(a)*r*70,z=Math.cos(a)*r*33+8,s=swell(x,z),e=1-r;
    const want=.1+1.5*Math.pow(e,.62)+.3*s;if(rnd(i,3)>want)continue;
    const thick=(1.6+6.4*Math.pow(e,.8))*(1+.3*s),h=rnd(i,4),y=27+4.2*s+(h-.35)*thick+.0022*(x*x*.35+z*z);
    at.set([x,y,z,(.72+1.25*Math.pow(rnd(i,5),2.4))*(1.05-.25*r)*(LOW?1.5:1)],n*4);
    turn.set([rnd(i,6)*6.2832,rnd(i,7)*2-1,rnd(i,8)*2-1,h],n*4);
    // colour drifts slowly from one end to the other, and neighbours are mixed
    kind.set([(x+z*.7)*.0135+.12*s+(rnd(i,9)-.5)*.4+.18,Math.floor(rnd(i,10)*5),rnd(i,11),0],n*4);if(rnd(i,12)<.13)kind[n*4]=3/7+.08+(rnd(i,13)-.5)*.05;else if(rnd(i,12)<.27)kind[n*4]+=.42;n++;}
  const cloud=n;for(let k=0;k<LOOSE;k++){const j=Math.floor(rnd(k,21)*cloud);at.set([at[j*4]*1.04,at[j*4+1]-1,at[j*4+2]*1.04,.16+.2*rnd(k,22)],n*4);turn.set([rnd(k,23)*6.2832,rnd(k,24)*2-1,rnd(k,25)*2-1,0],n*4);kind.set([kind[j*4],Math.floor(rnd(k,26)*5),rnd(k,27),1],n*4);n++;}
  // loose petals first, so that a slower machine may stop early in the heap
  for(const a of [at,turn,kind]){const all=a.slice(0,n*4);a.set(all.subarray(cloud*4),0);a.set(all.subarray(0,cloud*4),(n-cloud)*4);}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
  for(const [k,a] of [['at467',at],['turn467',turn],['kind467',kind]])g.setAttribute(k,new T.InstancedBufferAttribute(a.subarray(0,n*4),4));g.instanceCount=n;
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...uni},transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:true,
    vertexShader:jewel465.BORN+`uniform float uTime;attribute vec4 at467,turn467,kind467;varying vec2 q,b;varying vec3 w,nn,c1,c2;varying vec4 k;varying float heart,deep,row,par,ty0;
      vec3 hue467(float x){ // rose, peach, cream, lilac, sky, jade: soft jewels, passing into one another
        x=fract(x)*7.;vec3 a[8];a[0]=vec3(1.,.16,.42);a[1]=vec3(1.,.36,.22);a[2]=vec3(1.,.66,.16);a[3]=vec3(1.,.86,.72);a[4]=vec3(.62,.3,1.);a[5]=vec3(.2,.42,1.);a[6]=vec3(.1,.78,.72);a[7]=a[0];
        int i=int(x);float f=smoothstep(.2,.8,fract(x));return mix(a[i],a[i+1],f);}
      mat3 face(vec3 y,float s){vec3 x=normalize(cross(y,vec3(.31,.1,.95))),z=cross(x,y);float c=cos(s),d=sin(s);return mat3(x*c+z*d,y,z*c-x*d);}
      void main(){
        q=position.xy;k=kind467;float id=position.z,ty=kind467.y,rz=kind467.z;heart=id>15.?1.:0.;row=id<6.?0.:1.;
        // five kinds: open five-petalled, round cup, starry, double, and lotus-like
        float cnt=ty<.5?5.:ty<1.5?6.:ty<2.5?6.:6.,two=ty<.5?0.:ty<1.5?0.:1.;
        float inrow=mod(id,6.),a=(inrow+row*.5)/cnt*6.28318,open=ty<.5?.24:ty<1.5?.75:ty<2.5?.16:ty<3.5?.5:.85;open=open*(.8+.4*rz)+row*.42;
        float len=(ty<2.5?1.:.94)*(1.-.28*row),wide=ty<.5?.62:ty<1.5?.6:ty<2.5?.3:ty<3.5?.52:.44;
        float v=q.y,sh=mix(.34,1.,smoothstep(0.,.5,v)),x=q.x*wide*sh*(1.-.18*row);par=mod(id,2.);ty0=ty;
        float bend=open+(ty>3.5?-.9:-.55)*v*v+.1*sin(uTime*1.1+rz*30.+v*2.);vec3 o=vec3(x,v*len*sin(bend)+q.x*q.x*.16*sh+.02,.07+v*len*cos(bend));
        float gone=(inrow>=cnt||(row>.5&&two<.5))?0.:1.;if(kind467.w>.5){gone=(id<.5)?1.:0.;o=vec3(x*1.3,.18*v*v-.22*q.x*q.x*sh,v-.5);a=0.;}
        vec3 nl=normalize(vec3(-q.x*.42,cos(bend),-sin(bend)));
        if(heart>.5){float t=q.x*6.28318;o=vec3(sin(t)*.13*q.y,.1+.06*(1.-q.y),cos(t)*.13*q.y);nl=normalize(vec3(sin(t)*q.y*.7,1.,cos(t)*q.y*.7));gone=kind467.w>.5?0.:1.;a=0.;}
        float ca=cos(a),sa=sin(a);o=vec3(o.x*ca+o.z*sa,o.y,o.z*ca-o.x*sa)*gone;nl=vec3(nl.x*ca+nl.z*sa,nl.y,nl.z*ca-nl.x*sa);
        // most look down and out toward whoever stands below, some look to the side
        vec3 P=at467.xyz;vec3 up=normalize(vec3(turn467.y*.95,-1.+.75*turn467.w,turn467.z*.95+.25));float s=at467.w;
        P+=vec3(.5*sin(uTime*.23+P.z*.06)+.9*sin(uTime*.08),.45*sin(uTime*.31+P.x*.09+P.z*.05),.4*cos(uTime*.27+P.x*.07));
        if(kind467.w>.5){float life=fract(uTime*(.035+.02*rz)+rz*7.),fall=life*P.y;P.y-=fall;P.x+=1.6*sin(life*11.+rz*40.)+life*3.;P.z+=1.4*cos(life*9.+rz*23.);s*=smoothstep(0.,.08,life)*smoothstep(1.,.93,life);up=normalize(vec3(sin(uTime*1.3+rz*50.),.6*cos(uTime*.9+rz*31.)+.2,cos(uTime*1.1+rz*17.)));}
        mat3 R=face(up,turn467.x+.05*uTime*(rz-.5));vec3 c=(modelMatrix*vec4(P,1.)).xyz;b=born465(c);
        w=c+mat3(modelMatrix)*(R*o)*s*(.35+.65*b.x);nn=mat3(modelMatrix)*(R*nl);deep=turn467.w;
        c1=hue467(k.x+.92);c2=hue467(k.x+.92+.13*(rz-.4));
        gl_Position=b.x>.004&&gone>.5?projectionMatrix*viewMatrix*vec4(w,1.):vec4(2.,2.,2.,1.);}`,
    fragmentShader:`uniform float uTime;varying vec2 q,b;varying vec3 w,nn,c1,c2;varying vec4 k;varying float heart,deep,row,par,ty0;
      void main(){
        vec3 v=normalize(cameraPosition-w),n=normalize(nn);if(dot(n,v)<0.)n=-n;vec3 sun=normalize(vec3(.35,.8,.5));float d=length(cameraPosition-w),nv=clamp(dot(n,v),0.,.9999);vec3 col;float a;
        if(heart>.5){float e=fract(q.x*8.)-.5;col=vec3(1.25,.78,.14)*(.75+.4*nv)+vec3(.4,.25,.05)*step(abs(e),.2);a=1.;}
        else{
          float V=q.y,u=abs(q.x),px=fwidth(q.x)+.001;
          // the outline of the petal: round, notched, cupped, or drawn to a point
          float end0=ty0<.5?1.-.1*exp(-u*u*60.):1.,z=V/end0,out0=ty0>1.5&&ty0<2.5?sqrt(max(0.,1.-z))*1.05:ty0>3.5?pow(max(0.,1.-pow(z,2.6)),.62):pow(max(0.,1.-pow(z,4.5)),.5);
          float keep=1.-smoothstep(-px*1.2,px*.4,u-out0);if(keep<.35)discard;u=min(1.,u/max(out0,.05));
          // the petal is thin: sunlight from above comes through it and is coloured on the way
          vec3 pale=mix(c1,vec3(1.08,1.02,.98),.62),full=pow(c1,vec3(.8));
          vec3 base=k.y<.5?mix(full,pale,smoothstep(.1,.75,V)):k.y<1.5?mix(pale,full,smoothstep(.3,1.,V)):k.y<2.5?mix(c2,pale,smoothstep(.0,.6,V)*.6):k.y<3.5?mix(full,mix(c2,vec3(1.),.45),V):mix(pale,full,smoothstep(.45,1.,V)*.85+.15*u);
          float lit=.5+.5*dot(n,sun),through=pow(clamp(dot(-v,sun)*.5+.5,0.,1.),1.4);
          col=base*(.62+.36*lit)+base*base*(.34+.72*through)*.75;
          float vein=pow(.50001+.5*cos(q.x*22.*(1.3-.5*V)),6.)*(1.-smoothstep(.25,.9,px*7.));col*=1.-.14*vein*(1.-V);col+=vec3(1.1,1.,.95)*vein*.05;
          col+=mix(c2,vec3(1.),.6)*pow(1.-nv,2.6)*.42;                      // light gathered in the edge
          col*=mix(vec3(1.),mix(c2,vec3(1.,.7,.62),.4)*1.15,(1.-V)*(1.-V)*.5);    // the throat is deeper
          col+=vec3(1.3,1.2,1.05)*pow(max(0.,dot(reflect(-v,n),sun)),22.)*.22;
          float rim=1.-smoothstep(.0,.16,1.-u);col=mix(col,mix(c1,vec3(1.12),.72),rim*.45);col*=(.9+.13*par)*mix(1.,.86,row);a=mix(.84,.97,max(rim,1.-V))*keep;}
        // flowers higher up stand in more light and are a little paler: the depth of the drift
        col=mix(col,mix(vec3(1.08,1.,.98),col,.55)*1.05,deep*.5);
        vec3 light=vec3(1.6,1.12,.62);col=mix(col,light,clamp(b.y,0.,1.)*.88);
        gl_FragColor=vec4(col,a*b.x*mix(1.,.55,b.y));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));
  m.name='雜花雲';m.frustumCulled=false;m.renderOrder=6.58;root.add(m);
  return {mesh:m,reach:92,count:n,update(){g.instanceCount=budget404.quick&&!LOW?Math.floor(n*.6):n;}};
}
