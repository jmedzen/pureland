// R468, the visitor's word: 你要參考那個蓮花池裡面的蓮花，中央那個蓮蓬要寬大平整，因為人是要坐在那裡的.
// Every lotus that answers a visitor is now the lotus of the seven-jewel pools itself: the same six
// whorls of cupped petals (REF_RINGS), each petal the same surface with the same tilt and twist, and the
// same light in it. Only two things are added: it can stand at any stage from bud to full bloom, and the
// 蓮蓬 at its heart is broad and level, wide enough for the knees of one who sits there.
const poollotus468=(T=>{
  const POD=.6,TOP=.47;
  // detail: petal subdivisions across and along, and how finely the heart is turned
  const LEVEL={full:LOW?[5,8,24,36]:[8,14,64,168],mid:LOW?[4,6,18,24]:[6,9,36,64],low:LOW?[2,4,12,0]:[4,5,24,28],tiny:[2,LOW?3:5,12,0],speck:[2,3,10,0],dust:[1,2,6,0]};
  // Triangles in one flower of a level, for weighing one cut against another.
  const weight=k=>{const [x,y,seg,fringe]=LEVEL[k];return REF_RINGS.reduce((a,r)=>a+r.n,0)*x*y*2+seg*22+fringe*10;};
  function geometry(level='mid',{pod=POD,rings=6}={}){
    const [sx,sy,seg,fringe]=LEVEL[level],p=[],n=[],uv=[],ao=[],arm=[],hinge=[],ix=[],M=new T.Matrix4(),A=new T.Matrix4(),v=new T.Vector3(),w=new T.Vector3();
    for(const r of REF_RINGS.slice(0,rings)){
      const g=cupPetalGeometry(r,sx,sy),P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,O=g.attributes.ao411,id=g.index.array;
      // the pool's own hinge angles, open and shut
      const shut=Math.PI/2-r.bend*.5+Math.min(1.1,Math.max(.2,Math.asin(Math.min(.95,r.r0*.62/(r.L*.92)))*.92))+.07*r.ri;
      for(let i=0;i<r.n;i++){
        const [jt,tw,js]=REF_JIT[r.ri][i],base=p.length/3;M.makeRotationZ(tw).multiply(A.makeScale(js,js,js));
        for(let k=0;k<P.count;k++){
          v.fromBufferAttribute(P,k).applyMatrix4(M);w.fromBufferAttribute(N,k).transformDirection(M);
          p.push(v.x,v.y,v.z);n.push(w.x,w.y,w.z);uv.push(U.getX(k),U.getY(k));ao.push(O.getX(k),O.getY(k));
          arm.push((i+(r.ri%2)*.5)/r.n*Math.PI*2,r.r0);hinge.push(r.tilt+jt,shut+jt);
        }
        for(const k of id)ix.push(base+k);
      }
    }
    // The heart. uv.y above 9 is the pod, above 19 the gold of the seeds and stamens.
    function vertex(x,y,z,a,b,c,u,t){const l=Math.hypot(a,b,c)||1;p.push(x,y,z);n.push(a/l,b/l,c/l);uv.push(u,t);ao.push(1,1);arm.push(0,0);hinge.push(0,0);}
    if(pod){
      const R=pod,rows=[[.002,TOP-.24,0,-1],[R*.5,TOP-.225,.3,-1],[R*.84,TOP-.14,.8,-.55],[R*.98,TOP-.05,1,-.15],[R,TOP-.012,1,.35],[R*.985,TOP+.004,.45,1],[R*.94,TOP+.009,.05,1],[R*.5,TOP+.011,.01,1],[.002,TOP+.012,0,1]],base=p.length/3;
      rows.forEach(([r,y,a,b],i)=>{for(let j=0;j<=seg;j++){const t=j/seg*2*Math.PI,s=Math.sin(t),c=Math.cos(t);vertex(s*r,y,c*r,s*a,b,c*a,j/seg,9+i/9);}});
      for(let i=0;i<rows.length-1;i++)for(let j=0;j<seg;j++){const a=base+i*(seg+1)+j,b=a+seg+1;ix.push(a,a+1,b,b,a+1,b+1);}
      // the bed of the flower: the claws of the petals meet in one golden cup below the seat
      const bed=[[.002,.035],[R*.6,.03],[R*1.04,.045],[Math.max(.66,R*1.18),.1]],b0=p.length/3;
      bed.forEach(([r,y],i)=>{for(let j=0;j<=seg;j++){const t=j/seg*2*Math.PI,s=Math.sin(t),c=Math.cos(t);vertex(s*r,y,c*r,-s*.25*i,1,-c*.25*i,j/seg,20+i);}});
      for(let i=0;i<3;i++)for(let j=0;j<seg;j++){const a=b0+i*(seg+1)+j,b=a+seg+1;ix.push(a,b,a+1,b,b+1,a+1);}
      // a fringe of fine golden stamens stands round the rim and leans outward, clear of the seat
      for(let k=0;k<fringe;k++){
        const h=Math.abs(Math.sin(k*91.7)*4375.85%1),row=k%2,a=k/fringe*6.2832+h*.05,len=.1+.05*h+.03*row,lean=.62+.3*(h*3%1)+.12*row,s=Math.sin(a),c=Math.cos(a),r=R*1.0+.012*row,y=TOP-.075-.02*row,b=p.length/3;
        const tr=r+Math.sin(lean)*len,ty=y+Math.cos(lean)*len,W=.0028;
        vertex(s*r-c*W,y,c*r+s*W,s,.4,c,0,19);vertex(s*r+c*W,y,c*r-s*W,s,.4,c,0,19);vertex(s*tr-c*W*.8,ty,c*tr+s*W*.8,s,.4,c,.5,19);vertex(s*tr+c*W*.8,ty,c*tr-s*W*.8,s,.4,c,.5,19);ix.push(b,b+1,b+2,b+1,b+3,b+2);
        // the anther, a small spindle
        const q=b+4,e=.0062,hh=.017,cx=s*tr,cz=c*tr;vertex(cx,ty+hh*1.6,cz,0,1,0,1,19);vertex(cx,ty-hh*.4,cz,0,-1,0,1,19);for(let j=0;j<4;j++){const t=a+j*Math.PI/2;vertex(cx+Math.sin(t)*e,ty+hh*.6,cz+Math.cos(t)*e,Math.sin(t),.2,Math.cos(t),1,19);}
        for(let j=0;j<4;j++){const u=q+2+j,t=q+2+(j+1)%4;ix.push(q,u,t,q+1,t,u);}
      }
    }
    const g=new T.InstancedBufferGeometry();
    for(const [k,a,s] of [['position',p,3],['normal',n,3],['uv',uv,2],['ao411',ao,2],['arm441',arm,2],['hinge441',hinge,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));
    g.setIndex(ix);return g;
  }
  // The same flower standing still, for places that draw it with a light of their own (radius R, bloom o).
  function still(level,{R=1.7,open=1,turn=0,...options}={}){
    const g=geometry(level,options),A=g.attributes,out=new T.BufferGeometry(),p=A.position.array.slice(),n=A.normal.array.slice();
    for(let i=0;i<A.uv.count;i++){
      const k=3*i;let [x,y,z]=[p[k],p[k+1],p[k+2]],[a,b,c]=[n[k],n[k+1],n[k+2]];
      if(A.uv.getY(i)<8){const t=A.hinge441.getY(i)+(A.hinge441.getX(i)-A.hinge441.getY(i))*open,C=Math.cos(t),S=Math.sin(t),h=A.arm441.getX(i)+turn,u=Math.cos(h),w=Math.sin(h);
        [y,z]=[y*C+z*S,-y*S+z*C];[b,c]=[b*C+c*S,-b*S+c*C];z+=A.arm441.getY(i)*(.66+.34*Math.min(open,1));[x,z]=[x*u+z*w,-x*w+z*u];[a,c]=[a*u+c*w,-a*w+c*u];}
      p[k]=x*R;p[k+1]=y*R;p[k+2]=z*R;n[k]=a;n[k+1]=b;n[k+2]=c;
    }
    out.setAttribute('position',new T.BufferAttribute(p,3));out.setAttribute('normal',new T.BufferAttribute(n,3));out.setAttribute('uv',A.uv);out.setAttribute('ao411',A.ao411);out.setIndex(g.index);return out;
  }
  // The petal's light is the pool lotus's own shader, taken whole, so the two can never drift apart.
  const own=refPetalMat().fragmentShader,cut=own.indexOf('void main(){'),end=own.lastIndexOf('gl_FragColor');
  if(cut<0||end<0)throw new Error('pool lotus petal');
  const HEAD=own.slice(0,cut),PETAL=own.slice(cut+12,end);
  const seeds=[[0,0]];for(let k=0;k<6;k++)seeds.push([Math.cos(k/6*6.2832)*.36,Math.sin(k/6*6.2832)*.36]);for(let k=0;k<12;k++)seeds.push([Math.cos((k+.5)/12*6.2832)*.72,Math.sin((k+.5)/12*6.2832)*.72]);
  function material({glass=.86,pod=POD,wide=0,soft=.29,turn=''}={}){
    const m=new T.ShaderMaterial({
      uniforms:{...shared,uTip:{value:new T.Color(1,1,1)},uOpacity:{value:Math.min(.94,glass+.05)},uFade:{value:1},uGlow:{value:1},uPhase:{value:Math.random()*6.28},uWide468:{value:wide},uSoft468:{value:soft},uPod468:{value:pod||1}},
      transparent:true,side:T.DoubleSide,depthWrite:true,
      vertexShader:turn+`
        attribute vec2 arm441,hinge441,ao411;attribute vec4 at441,pose441,life441;attribute vec3 tint441;uniform float uWide468,uSoft468;
        varying vec3 vN,vViewDir,vCol,vWPos,vLoc;varying vec2 vUv,vAo411;varying float vDepth,show;
        void main(){
          vUv=uv;vAo411=ao411;vCol=mix(tint441,vec3(1.,.985,.97),uSoft468*(.7+.35*tint441.g));show=life441.y;vLoc=position;
          vec3 p=position,n=normal;
          if(uv.y<8.){
            // the outer whorls open first, each petal on the pool lotus's own hinge
            float ring=floor(uv.y),o=ease441(life441.x*1.32-.064*(5.-ring))*(1.+uWide468);
            float a=mix(hinge441.y,hinge441.x,o)+.018*sin(life441.w+arm441.x*3.+.9*life441.z),c=cos(a),s=sin(a);
            p=vec3(p.x,p.y*c+p.z*s,-p.y*s+p.z*c);n=vec3(n.x,n.y*c+n.z*s,-n.y*s+n.z*c);
            p.z+=arm441.y*(.66+.34*min(o,1.));
            float b=arm441.x+life441.z*.16,cb=cos(b),sb=sin(b);
            p=vec3(p.x*cb+p.z*sb,p.y,-p.x*sb+p.z*cb);n=vec3(n.x*cb+n.z*sb,n.y,-n.x*sb+n.z*cb);
          }else{
            // the 蓮蓬 widens with the flower and rises to its place
            float o=ease441(life441.x*1.1);p*=vec3(mix(.42,1.,o),mix(.8,1.,o),mix(.42,1.,o));
            float b=life441.z*.16,cb=cos(b),sb=sin(b);p=vec3(p.x*cb+p.z*sb,p.y,-p.x*sb+p.z*cb);n=vec3(n.x*cb+n.z*sb,n.y,-n.x*sb+n.z*cb);
          }
          p=turn441(pose441,p*at441.w*.78)+at441.xyz;vN=normalize(mat3(modelMatrix)*turn441(pose441,n));
          vec4 w=modelMatrix*vec4(p,1.),mv=viewMatrix*w;vWPos=w.xyz;vViewDir=normalize(cameraPosition-w.xyz);vDepth=-mv.z;
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader:HEAD+`
        varying float show;varying vec3 vLoc;uniform float uPod468;
        vec4 petal468(){`+PETAL+`return vec4(col,a);}
        const vec2 SEED468[19]=vec2[19](${seeds.map(([x,z])=>`vec2(${x.toFixed(4)},${z.toFixed(4)})`).join(',')});
        vec4 heart468(){
          vec3 n=normalize(vN),V=normalize(vViewDir),L=normalize(vec3(.3,.85,.5));if(!gl_FrontFacing)n=-n;
          float dl=clamp((dot(n,L)+.3)/1.3,0.,1.),nv=min(.99999,abs(dot(n,V)));
          if(vUv.y>19.5){float r=length(vLoc.xz)/uPod468;vec3 c=mix(vec3(.96,.66,.22),vec3(1.,.86,.52),smoothstep(.5,1.2,r))*(.66+.4*dl)+vec3(1.,.8,.4)*.16;return vec4(mix(c,vCol,.22*smoothstep(.7,1.25,r)),.95);}
          if(vUv.y>18.){vec3 c=mix(vec3(1.,.72,.2),vec3(1.,.86,.42),vUv.x)*(.62+.5*dl);return vec4(c+vec3(1.,.8,.4)*.18,.96);}
          // the young pod of the pool: waxy gold with a breath of green, broad and level, nineteen seeds in it
          vec2 q=vLoc.xz/uPod468;float r=length(q),px=max(fwidth(q.x),fwidth(q.y)),top=smoothstep(${(TOP-.008).toFixed(3)},${(TOP+.004).toFixed(3)},vLoc.y);
          vec3 base=mix(vec3(.98,.78,.36),vec3(.85,.86,.45),.35);
          float md=9.;for(int i=0;i<19;i++)md=min(md,length(q-SEED468[i]));
          float hole=(1.-smoothstep(.062-px,.084+px,md))*top,lip=smoothstep(.06,.08,md)*(1.-smoothstep(.08,.112+px,md))*top,seed=(1.-smoothstep(.036-px,.05+px,md))*top;
          base*=1.-.06*(.5+.5*sin(atan(vLoc.z,vLoc.x+1e-6)*40.))*(1.-top);
          vec3 col=base*(.66+.44*dl);
          // a level seat still shows its fine grain: rays from the heart, and a turned gold border
          float fine=1.-smoothstep(.01,.03,px),ray=pow(.50001+.5*cos(atan(q.y,q.x+1e-6)*57.),6.)*smoothstep(.12,.4,r)*top*fine;
          col+=base*ray*.07;col=mix(col,vec3(1.12,.8,.3)*(.7+.4*dl),top*(smoothstep(.88,.9,r)*(1.-smoothstep(.945,.965,r)))*.7);
          col=mix(col,base*vec3(.62,.52,.3),hole*.7);col=mix(col,vec3(1.,.74,.3)*(.75+.35*dl),seed*.9);
          col+=base*lip*.25+vec3(1.,.96,.85)*pow(max(dot(reflect(-V,n),L),0.),30.)*.3*(1.-hole)+base*pow(1.-nv,3.)*.3+vec3(1.,.9,.62)*.12;
          return vec4(col,.94);
        }
        void main(){
          if(show<.004)discard;
          vec4 c=vUv.y<8.?petal468():heart468();
          // a form arrives as light and settles into colour. It leaves the same way.
          float born=1.-smoothstep(0.,.85,show);
          c.rgb=mix(c.rgb,mix(vCol,vec3(1.,.93,.78),.5)*1.55,born*.8);
          gl_FragColor=vec4(max(applyFog(c.rgb),0.),c.a*smoothstep(0.,.55,show));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`});
    m.defaultAttributeValues.ao411=[.8,.8];return m;
  }
  // How high the level top of the 蓮蓬 stands, and how wide it is, for a flower put at size s.
  return {geometry,weight,still,material,TOP:(TOP+.012)*.78,POD:.78,pod:POD};
})(THREE);
