// The visitor's two standing Guanyins, walking. The meshes have no bones.
// Each bare foot is a shell of its own and moves as one rigid piece, so the
// planted sole stays exactly where the route puts it. All the cloth follows
// one smooth field of its position: layers that are nested stay nested, the
// front of the skirt bows over the leading leg and the back over the
// trailing one, and the face, hands and lotus only ride the slow sway.
const walking408=await (async T=>{
  // Centres of the soles in the supplied poses, on the -x and +x side.
  const soles={blue:[-.051,.012,.055,.012],red:[-.061,.012,.0555,.012]};
  const vertexShader=`
    attribute vec4 limb,footA405,footB405,gait405;
    attribute vec3 relief408;
    uniform vec4 uSoles;
    uniform float uTime,uStill;
    #ifdef TINTED
      attribute vec3 color;varying vec3 vTint;
    #else
      varying vec2 stW;
    #endif
    varying vec3 nW,eW,gW,rW;varying float vDepth,hW;
    // footA405 belongs to the +x side of the route, footB405 to the other.
    vec3 cloth(vec3 p,float follow,float loose,float seed){
      float down=1.-smoothstep(.055,.54,p.y);
      float right=smoothstep(-.062,.062,p.x);
      vec3 own=mix(footB405.xyz,footA405.xyz,right);
      float lead=max(footA405.z,footB405.z),trail=min(footA405.z,footB405.z);
      float front=smoothstep(-.018,.062,p.z),back=smoothstep(.0,.085,-p.z);
      float inner=smoothstep(.022,.105,abs(p.x));
      own.z=mix(own.z,lead,front*mix(1.,.30,inner));
      own.z=mix(own.z,trail*1.06,back*mix(.80,.42,inner));
      vec3 d=vec3(own.x,own.y*.8,own.z)*down*follow;
      // Walking lifts and swings the body very slightly above the hips.
      d+=vec3(.91*gait405.z,gait405.w,0.)*(1.-down);
      // Silk trails behind the step and breathes in a clear, light air.
      float free=loose*(1.-uStill);
      d.x+=free*(.012*sin(11.*p.y+uTime*1.31+seed)+.006*sin(23.*p.y-uTime*1.9+seed*1.7))*(p.x<0.?-1.:1.);
      d.z+=free*(-.016+.017*sin(9.*p.y+uTime*1.53+seed+p.x*4.)+.020*sin(gait405.z*160.));
      d.y+=free*.006*sin(uTime*1.12+seed+p.z*13.);
      return p+d;
    }
    void main(){
      mat4 w=modelMatrix*instanceMatrix;
      vec3 at=position,n=normal;
      if(limb.x+limb.y>.5){
        vec4 q=mix(footB405,footA405,limb.y);
        vec2 sole=mix(uSoles.xy,uSoles.zw,limb.y);
        float turn=mix(gait405.y,gait405.x,limb.y),c=cos(turn),s=sin(turn),C=cos(q.w),S=sin(q.w);
        at-=vec3(sole.x,.021,sole.y);
        at.yz=mat2(C,S,-S,C)*at.yz;n.yz=mat2(C,S,-S,C)*n.yz;
        at.xz=mat2(c,-s,s,c)*at.xz;n.xz=mat2(c,-s,s,c)*n.xz;
        // The route plants both soles .055 beside the centre line.
        at+=vec3((limb.y>.5?1.:-1.)*${(68.5/1246).toFixed(6)},.021,0.)+q.xyz;
      }else{
        float seed=dot(w[3].xz,vec2(.13,.29))*.4;
        vec3 a=normalize(cross(n,abs(n.y)<.8?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(n,a);
        at=cloth(position,limb.z,limb.w,seed);
        vec3 u=cloth(position+.004*a,limb.z,limb.w,seed)-at,v=cloth(position+.004*b,limb.z,limb.w,seed)-at;
        n=normalize(cross(u,v));
      }
      vec4 p=w*vec4(at,1.);
      #ifdef TINTED
        vTint=color;
      #else
        stW=uv;
      #endif
      nW=normalize(mat3(w)*n);eW=cameraPosition-p.xyz;gW=normalize(w[2].xyz);
      rW=relief408;hW=at.y;
      vec4 e=viewMatrix*p;vDepth=-e.z;gl_Position=projectionMatrix*e;
    }`;
  const fragmentShader=`
    #ifdef TINTED
      varying vec3 vTint;
    #else
      varying vec2 stW;uniform sampler2D uMap;
    #endif
    varying vec3 nW,eW,gW,rW;varying float vDepth,hW;
    uniform vec4 uTone;uniform vec3 uAura,uFogColor;uniform float uFogNear,uFogFar;
    void main(){
      #ifdef TINTED
        vec3 paint=mix(vTint/12.92,pow((vTint+.055)/1.055,vec3(2.4)),step(.04045,vTint));
      #else
        vec3 paint=texture2D(uMap,stW).rgb;
      #endif
      vec3 n=normalize(nW),v=normalize(eW);
      if(!gl_FrontFacing)n=-n;
      float ao=clamp(rW.x,.08,1.),thin=rW.y,cav=rW.z*2.-1.;
      float microAO=clamp(ao*(1.+.25*cav),.13,1.1);
      float aperture=smoothstep(.22,.86,ao);
      // Light walks with the figure: high on her left, open sky above, golden
      // lotus-step bounce below, and translucent silk scattering on thin ribbons.
      vec3 ahead=normalize(gW),aside=vec3(ahead.z,0.,-ahead.x);
      vec3 l=normalize(ahead*.71+aside*-.40+vec3(0.,.66,0.)),behind=normalize(-ahead+aside*.45+vec3(0.,.3,0.));
      float top=max(paint.r,max(paint.g,paint.b)),low=min(paint.r,min(paint.g,paint.b));
      float vivid=smoothstep(.16,.62,(top-low)/max(.001,top));
      paint*=mix(vec3(1.05,1.055,1.09),vec3(1.05),vivid);
      paint=max(vec3(0.),mix(vec3(dot(paint,vec3(.2126,.7152,.0722))),paint,1.+uTone.w*vivid));
      float key=clamp((dot(n,l)+.34)/1.34,0.,1.),back=clamp((dot(n,behind)+.2)/1.2,0.,1.);
      float up=.5+.5*n.y,rim=pow(1.-max(0.,dot(n,v)),3.);
      float stepBounce=clamp(.42-.55*n.y,0.,1.)*(1.-smoothstep(.02,.38,hW));
      vec3 skyAmb=mix(vec3(.52,.48,.48),vec3(.66,.73,.82),up)*(.45+.55*microAO);
      vec3 floorGlow=vec3(.34,.24,.13)*stepBounce*(.4+.6*ao);
      vec3 light=skyAmb+floorGlow+vec3(.88,.84,.78)*key*key*(.36+.64*aperture)
        +uAura*(.28+.26*thin)*back*(.45+.55*ao);
      float open=smoothstep(.44,1.10,dot(light,vec3(.3,.5,.2))*microAO);
      vec3 deep=pow(max(paint,vec3(.002)),vec3(1.26))*mix(vec3(1.),paint/max(.001,top),.36)*vec3(1.04,.97,.96);
      vec3 c=mix(deep,paint,open)*light;
      c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.84)*uTone.rgb;
      c+=(paint*uAura*(.03+.28*rim+.16*thin*back)+uAura*rim*.065)*(.45+.55*ao);
      float spark=max(0.,dot(n,normalize(l+v))),ridge=.65+.55*max(0.,cav);
      c+=vec3(1.,.97,.92)*(.062*pow(spark,22.)+.075*pow(spark,96.)*(1.+vivid)*ridge)*aperture;
      c=mix(c,mix(c,uFogColor,smoothstep(uFogNear,uFogFar,vDepth)),.45);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  async function figure(name,payload,sole,aura,tone){
    let g,lods;
    const uniforms={...shared,uMap:{value:null},uSoles:{value:new T.Vector4(...sole)},uTone:{value:new T.Vector4(...tone)},
      uAura:{value:new T.Color(aura)},uStill:{value:reduceMotion?1:0}};
    const make=(label,defines)=>{
      const m=new T.ShaderMaterial({name:name+' · '+label,vertexShader,fragmentShader,side:T.DoubleSide,uniforms,defines});
      m.defaultAttributeValues.relief408=[1,0,.5];
      return m;
    };
    const materials=[make('柔光彩繪',{}),make('遠觀',{TINTED:1})];
    // The first two levels share every vertex. The far two are small meshes
    // of their own, with the paint kept in the vertices.
    function level(lod){
      const a=new T.BufferGeometry(),d=lods[lod-1];
      if(d?.position){
        a.setAttribute('position',new T.BufferAttribute(d.position,3));
        a.setAttribute('normal',new T.BufferAttribute(d.normal,3,true));
        a.setAttribute('color',new T.BufferAttribute(d.color,3,true));
        a.setAttribute('limb',new T.BufferAttribute(d.limb,4,true));
        if(d.relief)a.setAttribute('relief408',new T.BufferAttribute(d.relief,3,true));
      }else for(const [k,b] of Object.entries(g.attributes))a.setAttribute(k,b);
      a.setIndex(d?new T.BufferAttribute(d.index,1):g.index);
      a.boundingBox=g.boundingBox.clone();a.boundingSphere=g.boundingSphere.clone();
      return a;
    }
    // The batches which show the map are added as they appear.
    const self={materials,level,near:[],ready:false};
    await part496.when(packed408.surface(payload),3,async text=>{
      const asset=await packed408.mesh(T,packed408.given(payload,text));
      ({g,lods}=asset);g.computeBoundingBox();g.computeBoundingSphere();
      uniforms.uMap.value=asset.map;texels490.watch(asset.map,asset.blob,g,self.near);self.ready=true;
    });
    return self;
  }
  const [blue,red]=await Promise.all([figure('白衣觀音',walkerGLB408.white,soles.blue,'#dfe9ff',[.985,1.025,1.07,.18]),
    figure('紅衣觀音',walkerGLB408.rose,soles.red,'#ffe6e2',[1.,1.085,1.15,-.16])]);
  return {blue,red,soles};
})(THREE);
