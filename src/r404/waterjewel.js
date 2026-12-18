// A convex pear cut for the maṇi. Pairs of staggered fans share fourteen
// axes with the fountains. The half-spaces below also drive pointer picking
// and the GPU exit-face solver, so all three see the very same facets.
function waterCut404(T){
  const profile=[[-2.236,0],[-2.106,.829],[-1.722,1.509],[-1.101,1.979],
    [-.271,2.181],[.59,2.037],[1.422,1.593],[2.061,.958],[2.491,.297],[2.57,0]];
  const N=14,da=Math.PI/N;
  const axes=Array.from({length:2*N},(_,i)=>new T.Vector2(Math.cos(da*i),Math.sin(da*i)));
  const point=(i,index)=>{
    const [y,r]=profile[i],a=axes[(index+2*N)%(2*N)];
    return new T.Vector3(r*a.x,y,r*a.y);
  };
  const planes=[],rows=[[],[]],xyz=[],normals=[],edges=[];
  for(let i=0;i<profile.length-1;i++)for(const side of [0,1]){
    const row=i+side,odd=(row+1)%2;
    if(!profile[row][1])continue;
    for(let j=odd;j<2*N;j+=2){
      const a=point(row,j-1),b=point(row,j+1),c=point(i+1-side,j);
      const n=b.clone().sub(a).cross(c.clone().sub(a));
      const area=n.length();n.normalize();
      if(n.dot(a)<0)n.negate();
      const k=n.dot(a);
      planes.push(new T.Plane(n,-k));
      if(j===odd)rows[odd].push(new T.Vector3(Math.hypot(n.x,n.z),n.y,k));
      const face=side?[a,b,c]:[b,a,c];
      for(let m=0;m<3;m++){
        const v=face[m],h=area/face[(m+1)%3].distanceTo(face[(m+2)%3]);
        xyz.push(v.x,v.y,v.z);normals.push(n.x,n.y,n.z);
        edges.push(m===0?h:0,m===1?h:0,m===2?h:0);
      }
    }
  }
  const geo=new T.BufferGeometry();
  for(const [name,data] of [['position',xyz],['normal',normals],['aEdge',edges]])
    geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
  geo.computeBoundingSphere();
  return {geo,planes,axes,rows:rows.flat(),profile};
}
function waterJewel404(T,low,daylight,pools,JY,uniforms){
  const cut=waterCut404(T);
  const mat=new T.ShaderMaterial({
    uniforms:{...daylight.uniforms,...uniforms,uPetalAxes:{value:cut.axes},uPetalRows:{value:cut.rows}},
    defines:low?{COMPACT403:1}:{},
    vertexShader:`
      attribute vec3 aEdge;
      varying vec3 vPoint,vCentre,vPlane,vBevel;
      void main(){
        vPoint=position;vCentre=instanceMatrix[3].xyz;vPlane=normal;vBevel=aEdge;
        gl_Position=projectionMatrix*viewMatrix*vec4(vCentre+position,1.);
      }`,
    fragmentShader:atmosphere404+`
      uniform vec2 uPetalAxes[28];
      uniform vec3 uPetalRows[16];
      uniform sampler2D uThrough404;
      uniform float uClarity404,uWaterTime;
      uniform vec4 uPearlVoice;
      uniform mat4 uProject404;
      varying vec3 vPoint,vCentre,vPlane,vBevel;

      // At every height only the two azimuths straddling the ray can be
      // supporting faces. Start outside the circumsphere. Cutting back to
      // the most violated plane monotonically approaches the actual exit.
      // N is the outward normal of that plane, including on a reflected ray.
      float escapePearl(vec3 p,vec3 d,out vec3 N){
        float b=dot(p,d),t=-b+sqrt(max(0.,b*b+6.65-dot(p,p)));
        N=d;
        for(int pass=0;pass<5;pass++){
          vec3 x=p+t*d;
          int sector=int(floor(atan(x.z+.000001,x.x)*4.45633841+28.))%28;
          int even=(sector+sector%2)%28;
          vec2 a=uPetalAxes[even],z=uPetalAxes[(sector-sector%2)+1];
          vec2 r=vec2(dot(x.xz,a),dot(x.xz,z));
          float worst=-9.;
          for(int i=0;i<16;i++){
            vec3 f=uPetalRows[i];
            float e=f.x*(i<8?r.x:r.y)+x.y*f.y-f.z;
            if(e>worst){
              worst=e;vec2 v=(i<8?a:z)*f.x;N=vec3(v.x,f.y,v.y);
            }
          }
          if(worst<.00014)break;
          t=max(.00001,t-worst/max(.00001,dot(N,d)));
        }
        return t;
      }
      vec3 poolSky(vec3 p,vec3 d){
        vec3 sky=vault404(d);
        vec2 h=p.xz+d.xz*min(36.,(p.y+4.95)/max(.01,-d.y));
        float a=atan(h.y+.001,h.x);
        float glint=pow(max(0.,.5+.5*cos(14.*a+.21*length(h))),8.);
        vec3 lake=mix(vec3(.011,.195,.538),vec3(.026,.755,.772),.5+.5*sin(a*4.+.3*h.x));
        lake=mix(lake,vec3(1.9,.739,.047),.82*glint);
        return mix(lake,sky,smoothstep(-.26,.06,d.y));
      }
      vec3 viewThrough(vec3 p,vec3 d,vec3 fallback,float reach){
        if(uClarity404<.001)return fallback;
        vec4 h=uProject404*vec4(vCentre+p+d*reach,1.);
        vec2 uv=.5+.5*h.xy/max(h.w,.001);
        float visible=step(.0,h.w)*(1.-smoothstep(.394,.501,max(abs(uv.x-.5),abs(uv.y-.5))));
        if(visible<.001)return fallback;
        vec3 c=textureLod(uThrough404,uv,.33).rgb;
        return mix(fallback,min(c,vec3(4.7)),.834*visible);
      }
      // Optical thickness of the golden light seen along this ray segment.
      // Its core and fine fluted rays stay inside the cut, and can reappear
      // in adjacent facets after an internal reflection.
      vec3 heart(vec3 p,vec3 d,float path,float call){
        p.y+=.083;
        float s=clamp(-dot(p,d),0.,path);
        vec3 q=p+d*s;
        vec3 a=normalize(cross(d,vec3(.0002,1.,.0001)));
        vec3 b=cross(a,d);
        float x=dot(q,a),y=dot(q,b);
        float r2=dot(q,q),th=atan(y+.0001,x);
        float twinkle=.5+.5*sin(uWaterTime*1.353-.5);
        float broad=.111+.009*twinkle+.038*call;
        float core=exp(-r2/(broad*broad));
        float veil=exp(-r2/(.088+.039*call));
        float flare=pow(max(.0,.5+.5*cos(14.*th+.426*uWaterTime)),11.);
        flare+=.47*pow(max(.0,.5+.5*cos(21.*th-.587*uWaterTime)),16.);
        float rays=flare*exp(-4.17*sqrt(r2))*(1.+call);
        return vec3(6.26,4.21,.509)*core+vec3(3.106,1.351,.036)*(veil*.64+rays*.746)
          +vec3(.169,.067,.004)*exp(-r2*1.68);
      }
      void main(){
        vec3 w=vCentre+vPoint;
        vec3 eye=w-cameraPosition;
        float dist=length(eye);
        vec3 I=eye/max(dist,.001),n=normalize(vPlane);
        float e=min(min(vBevel.x,vBevel.y),vBevel.z);
        float line=1.-smoothstep(.0004,.011+min(.018,fwidth(e)),e);
        vec3 roundN=normalize(vec3(vPoint.x,vPoint.y*.811+.104,vPoint.z));
        vec3 N=normalize(mix(n,roundN,.108+line*.429));
        vec3 r=reflect(I,N);
        float rim=pow(1.-clamp(dot(-I,N),0.,1.),5.);
        float F=.047+.953*rim;
        vec3 spec=poolSky(vPoint,r);
        vec3 flare=vec3(1.,.717,.394)*pow(max(0.,dot(r,uSun403)),349.);
        vec3 p=vPoint-n*.00023;
        vec3 d=refract(I,N,.660502);
        float call=(1.-step(1.,distance(vCentre.xz,uPearlVoice.xy)))*uPearlVoice.w;
        vec3 fill=vec3(0.);
        float path=0.;
        vec3 internal=vec3(0.);
        #ifdef COMPACT403
          const int TRIPS=2;
        #else
          const int TRIPS=4;
        #endif
        for(int i=0;i<TRIPS;i++){
          vec3 outN;
          float t=escapePearl(p,d,outN);
          fill+=heart(p,d,t,call)*exp(-.381*path);
          p+=d*t;path+=t;
          vec3 outRay=refract(d,-outN,1.514);
          if(dot(outRay,outRay)>.001){
            vec3 env=poolSky(p,outRay);
            float reach=mix(7.8,2.1,clamp(-outRay.y,0.,1.));
            internal=viewThrough(p,outRay,env,reach);
            #ifndef COMPACT403
              if(dist<39.){
                vec3 red=refract(d,-outN,1.497);
                vec3 blue=refract(d,-outN,1.543);
                if(dot(red,red)>.01)internal.r=viewThrough(p,red,poolSky(p,red),reach).r;
                if(dot(blue,blue)>.01)internal.b=viewThrough(p,blue,poolSky(p,blue),reach).b;
              }
            #endif
            break;
          }
          d=reflect(d,outN);
          p-=outN*.00019;
          internal=poolSky(p,d)*.86;
          if(dist>48.)break;
        }
        vec3 trans=exp(-vec3(.227,.124,.042)*path);
        vec3 tint=vec3(.008,.269,.681);
        float edgeWave=.5+.5*cos(6.73*dot(N,r)+2.1*N.y);
        vec3 iridescence=.5+.5*cos(6.283185*(edgeWave+vec3(.014,.724,.374)));
        vec3 colour=internal*trans+tint*(1.-trans)*.39;
        colour+=iridescence*(.053+.291*rim+.011*min(7.,path));
        // A tiny, luminous seed stays visible even where a facet turns
        // the principal ray away. Attenuate its light through the stone.
        vec3 projected=vPoint-I*dot(vPoint,I);
        float radius=length(projected),angle=atan(projected.y+.00001,projected.x-.27*projected.z);
        float fine=pow(.5+.5*cos(angle*14.+uWaterTime*.129),18.);
        float caustic=pow(.5+.5*cos(angle*28.-uWaterTime*.247),30.);
        float corona=(fine+.43*caustic)*exp(-2.96*radius);
        vec3 glimmer=vec3(3.318,1.88,.083)*exp(-6.97*radius*radius)
          +vec3(16.,12.8,4.73)*exp(-83.1*radius*radius)+vec3(2.61,1.211,.057)*corona;
        colour+=(fill*.788+glimmer*(.419+.58*trans))*(.976+.518*call);
        colour=mix(colour,spec*1.31,F)+flare*.82;
        colour+=line*(.061+.386*rim)*mix(vec3(1.31,.761,.214),vec3(.486,1.7,2.),edgeWave);
        gl_FragColor=vec4(max(colour,vec3(0.)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.InstancedMesh(cut.geo,mat,pools.length);
  mesh.name='如意珠王 · 金色微妙光明';
  mesh.layers.set(1);
  const centers=pools.map(({x,z},i)=>{
    mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(x,JY,z));return new T.Vector3(x,JY,z);
  });
  // Clip the picking ray to the same convex cuts as the rendered jewel.
  function hit(ray,maxDistance=54){
    let best=maxDistance,pool=-1;
    for(const [i,c] of centers.entries()){
      if(ray.distanceSqToPoint(c)>6.65||ray.origin.distanceToSquared(c)>(best+2.58)**2)continue;
      let lo=0,hi=best;
      for(const plane of cut.planes){
        const b=plane.normal.dot(ray.direction),s=plane.normal.dot(c)-plane.distanceToPoint(ray.origin);
        if(b<-.000001)lo=Math.max(lo,s/b);
        else if(b>.000001)hi=Math.min(hi,s/b);
        else if(s<0){hi=-1;break;}
        if(lo>hi)break;
      }
      if(lo<=hi&&lo<best){pool=i;best=Math.max(lo,.021);}
    }
    return pool===-1?null:{t:best,center:centers[pool],pool};
  }
  return {mesh,cut,centers,hit};
}
