// The two closest pairs of emitters can affect the glass under the eye.
// Beyond this near field their projected diameter is a few pixels. The
// world-space ribbons and stars continue all the way to the aerial terrace.
const wellLight405=(()=>{
  const wells=Array.from({length:4},()=>new THREE.Vector4(0,0,0,0));
  const hues=Array.from({length:4},()=>new THREE.Color());
  const uniforms={uWells405:{value:wells},uWellsInk405:{value:hues},uWellCount405:{value:0}};
  const sources=[];
  function register(p,terrace,i,hue){sources.push({p,terrace,i,hue,d2:0});}
  const nearby=[];
  function move(eye){
    nearby.length=0;
    if(eye.y>-.67&&eye.y<36)for(const s of sources){
      s.d2=(s.p.x-eye.x)**2+(s.p.z-eye.z)**2+eye.y**2;
      if(s.d2<36*36)nearby.push(s);
    }
    if(nearby.length>wells.length)nearby.sort((a,b)=>a.d2-b.d2);
    const n=uniforms.uWellCount405.value=Math.min(nearby.length,wells.length);
    for(let i=0;i<n;i++){
      const {p,terrace,i:j,hue,d2}=nearby[i];
      const age=reduceMotion?1.48:terrace.age-.149*j;
      const gain=(reduceMotion?.419:1)*(1-THREE.MathUtils.smoothstep(d2,21*21,36*36));
      wells[i].set(p.x,p.z,age,gain);hues[i].copy(hue);
    }
  }
  const shader=`
    uniform int uWellCount405;
    uniform vec4 uWells405[4];
    uniform vec3 uWellsInk405[4];
    vec3 glassWell405(vec2 p,vec3 V,float edge,float aa,float braid,float insert){
      vec3 received=vec3(.0);
      for(int j=0;j<4;j++){
        if(j>=uWellCount405)break;
        vec4 well=uWells405[j];
        vec2 at=p-well.xy;
        float dist2=dot(at,at);
        if(dist2>29.)continue;
        float age=well.z,r=sqrt(dist2);
        float rise=smoothstep(-.221,.641,age)*(1.-smoothstep(3.101,6.092,age));
        float turn=smoothstep(.124,.696,age)*(1.-smoothstep(2.54,4.96,age));
        float gather=abs(r-3.981*(1.-smoothstep(-.16,1.193,age)));
        float spread=abs(r-4.253*smoothstep(.412,3.326,age));
        vec2 refracted=at-.117*V.xz;
        float radial=length(refracted);
        float theta=atan(refracted.y,refracted.x+.00001);
        float petal=cos(theta*8.);
        float shell=abs(radial-.449-.197*petal);
        float hollow=exp(-shell*9.)*(1.-smoothstep(.041,.199,aa));
        float inlay=exp(-abs(edge)*46.)/(1.+.167*dist2);
        float heart=1./(1.+31.1*radial*radial);
        float glass=exp(-r*1.4)*(.257+.167*petal);
        float gilded=exp(-abs(braid)*12.)+.632*insert;
        vec3 gold=vec3(1.44,.758,.122);
        vec3 ink=mix(uBerylIris527,uBerylHalo527,.5+.5*cos(3.*theta-1.311*age+.89*r));
        vec3 light=mix(uWellsInk405[j],ink,.61)*1.61+vec3(.117,.168,.157);
        vec3 lift=gold*((.022+.727*rise)*inlay+.189*turn*hollow);
        lift+=light*((.031+.374*rise)*glass+(.054+.657*turn)*heart);
        lift+=gold*(rise*.024+.461*exp(-6.7*gather)*rise+turn*.235*exp(-5.2*spread))*gilded;
        // The colour crossing the gold fillet spreads into an eight-
        // petalled pool before the aerial threads carry it away.
        float bowl=abs(radial-.849-.344*petal);
        float wave=exp(-5.6*spread)*(.5+.5*petal);
        lift+=ink*rise*(.43*exp(-12.6*bowl)+.29*wave+.287*hollow);
        received+=lift*well.w*(1.-smoothstep(3.97,5.23,r));
      }
      return received;
    }
  `;
  return {register,move,uniforms,shader};
})();
