// T0365, seventh contemplation. The four standards start on the mani
// platform. Their upper settings register with four of the twelve pendants.
// Units in this model are world metres, so a scaled canopy needs no offsets
// baked into its goldwork or the three seats.
function fourStandards404(T,mount){
  const {TX,TZ,CAN_S,CAN_LIFT,canG,ptop,siteScale}=mount;
  const base=MAIN_LIFT*siteScale,rest=ptop+CAN_LIFT,top=rest-.69*CAN_S,height=(top-base)/siteScale;
  const {V,P,PI,tau,sin,cos,grid,ring,lathe,rod,sweep,ellipsoid,bead,geometry,mix,au,crystal,nacre}=atelier404(T);
  const gold='ffb53e',leaf='ffe293',ruby='c91a3f',beryl='009e9d',lapis='0841ab',pearl='fff3db';
  const positions=[1,2,4,5].map(k=>{
    const a=k*PI/3;
    return [TX+sin(a)*6.35*CAN_S,base,TZ+cos(a)*6.35*CAN_S,siteScale,a];
  });
  const uniforms={uSun403:daylight403.uniforms.uSun403,rise:{value:0},call:{value:-100}};
  const material=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,transparent:true,depthWrite:true,
    vertexShader:`
      uniform float rise;
      attribute vec3 jewel;
      attribute float finish;
      varying vec3 at,wp,ink,wn;
      varying vec2 axis;
      varying float family;
      void main(){
        mat4 w=modelMatrix*instanceMatrix;
        axis=normalize(w[2].xz);
        at=position;
        vec3 q=at;
        // The sockets at the two ends move rigidly. Only the long middle
        // section takes up the gentle motion of the suspended crown.
        q.y+=rise*smoothstep(6.,48.,at.y);
        vec4 p=w*vec4(q,1.);
        wp=p.xyz;wn=mat3(w)*normal;ink=jewel;family=finish;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:atmosphere404+`
      varying vec3 at,wp,ink,wn;
      varying vec2 axis;
      varying float family;
      uniform float call;
      float sat(float a){return clamp(a,0.,1.);}
      vec3 room(vec3 r){
        float arc=cos(atan(r.x,r.z)*12.);
        float h=1.-smoothstep(.013,.41,abs(r.y));
        vec3 c=mix(vec3(.478,.234,.126),vault404(r),smoothstep(-.53,.24,r.y));
        return mix(c,vec3(.14,.073,.118)+vec3(1.,.675,.234)*pow(sat(.55+.45*arc),3.),h*.82);
      }
      void main(){
        vec3 v=normalize(cameraPosition-wp),n=normalize(wn);
        bool gem=abs(family-2.)<.5;
        if(gem)n=normalize(cross(dFdx(wp),dFdy(wp)));
        if(dot(n,v)<0.)n=-n;
        vec3 r=reflect(-v,n);
        float fres=pow(1.-sat(dot(v,n)),4.);
        float lit=sat(.37+.63*dot(n,uSun403));
        vec3 env=room(r);
        float glint=pow(sat(dot(r,uSun403)),147.);
        vec3 light=ink*(env*1.05+.327+.46*lit)+vec3(1.,.735,.317)*(.107+1.54*glint+.47*fres);
        float alpha=.986;
        if(gem){
          vec3 d=refract(-v,n,.633);
          vec3 a=room(d);
          // A ray crossing an octagonal prism exits at the first of
          // eight vertical planes. Use the true taper and the second
          // normal for dispersion and absorption inside the shaft.
          if(at.y>5.18&&at.y<height404-4.38){
            vec2 radial=at.xz;
            // Rotate the incident ray to the local frame of this upright.
            mat2 basis=mat2(axis.y,-axis.x,axis.x,axis.y);
            vec2 path=d.xz*basis;
            float slope=.095/(height404-9.56);
            float radius=(.47-slope*(at.y-5.18))*.9238795;
            float dist=30.;
            vec2 endN=vec2(1.,0.);
            for(int i=0;i<8;i++){
              float b=(float(i)+.5)*.78539816;
              vec2 side=vec2(sin(b),cos(b));
              float denom=dot(side,path)+slope*d.y*.9238795;
              if(denom>.0001){
                float farT=(radius-dot(side,radial))/denom;
                if(farT>.001&&farT<dist){endN=side;dist=farT;}
              }
            }
            vec2 exitN=basis*endN;
            vec3 anvil=normalize(vec3(-exitN.x,-slope,-exitN.y));
            vec3 bent=refract(d,anvil,1.578);
            vec3 outbound=dot(bent,bent)<.02?reflect(d,anvil):bent;
            a=room(outbound)*exp(-.92*dist*(1.-sat(ink.r)*.43-ink*.51));
            a.rb*=vec2(1.09,.947)+.14*sin(vec2(57.,49.)*outbound.y);
          }
          float line=pow(sat(.47+.53*cos(12.*r.y+dot(r,vec3(6.,0.,14.)))),9.);
          light=ink*(.44+.58*lit+1.57*a+.37*line)+env*(.114+.57*fres)+glint*1.53;
          alpha=.804+.176*fres;
        }else if(family>5.5){
          light=ink*(.377+.714*lit)+env*.197+fres*vec3(.395,.293,.448)+glint*.816;
        }
        if(call>=0.&&call<5.){
          float wave=at.y-22.*call;
          light+=vec3(1.38,.764,.244)*exp(-.018*wave*wave);
        }
        gl_FragColor=vec4(light,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replaceAll('height404',height.toFixed(5))
  });
  const batches=[],node=new T.Object3D();
  const A=5.18,B=height-4.38;
  function build(far){
    const n=far?16:56,m=far?4:7;
    const shaft=t=>.47-.095*t;
    // Each face is a separate cut. Keep the seams on the angles of the
    // octagon so the internal ray and external highlight terminate together.
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      grid(1,far?4:23,(u,v)=>{
        const tint=mix(i%2?'17b3ac':'318fe9','ffd863',.577+.384*cos(4*PI*v));
        return [P(a+u*PI/4,shaft(v),A+(B-A)*v),tint,crystal];
      });
      rod(P(a,shaft(0),A),P(a,shaft(1),B),.023,leaf,au,m);
    }
    // Convex feet, a narrow waist, and a reverse setting at the top.
    for(const upper of [false,true]){
      const s=upper?.77:1,span=upper?4.38:A;
      const local=y=>upper?height-y*span:y*span;
      const rows=[[.003,0],[1.19,0],[1.27,.054],[1.259,.092],[1.08,.11],
        [1.08,.133],[1.15,.151],[1.04,.19],[.94,.316],[.83,.374],[.98,.403],
        [.98,.448],[.79,.51],[.69,.692],[.713,.786],[.822,.847],[.728,.894],[.639,.92],[.536,.969],[.501,1]];
      const cut=rows.map(([r,y])=>[s*r,local(y)]);
      lathe(V(),upper?cut.reverse():cut,crystal,16,upper?beryl:lapis,.029,8);
      const rim=(r,y,t,c=gold)=>ring(V(0,local(y)),r*s,t*s,c,au,n,m);
      for(const [r,y,w] of [[1.228,.035,.075],[1.21,.109,.063],[1.13,.155,.064],[.983,.406,.037],
        [.963,.45,.063],[.738,.774,.053],[.782,.877,.074],[.529,.983,.063]])rim(r,y,w);
      if(!far){
        for(let i=0;i<16;i++){
          const a=i*tau/16;
          // A silver leaf setting with open spaces between adjacent bars.
          for(const side of [-1,1]){
            const fn=t=>P(a+side*.177*sin(PI*t),(.965-.224*sin(.76*t*PI)+.057*sin(2*PI*t))*s,local(.449+.335*t));
            sweep(fn,t=>s*(.013+.014*sin(PI*t)),leaf,au,22,5);
          }
          ellipsoid(P(a,.815*s,local(.587)),.12*s,.25*s,i%2?ruby:beryl,crystal,8,6);
          ellipsoid(P(a,1.123*s,local(.245)),.121*s,.162*s,pearl,nacre,10,6);
        }
      }
    }
    // Sockets set with opposed gems and shallow pearl festoons. The fine
    // openwork fades to the same gilt silhouette in the distance.
    for(const y of [A,A+7.74,(A+B)*.5,B-7.74,B]){
      const width=shaft((y-A)/(B-A));
      lathe(V(0,y),[[width,-.49],[width+.106,-.34],[width+.14,-.254],[width+.12,.254],[width+.086,.34],[width,.49]],au,16,gold,.031,8);
      for(const k of [-1,1])ring(V(0,y+.285*k),width+.12,.036,leaf,au,n,m);
      for(let i=0;i<8;i++){
        const a=i*PI/4+PI/8;
        const p=P(a,width+.143,y);
        if(far){bead(p,.121,.21,ruby,crystal);continue;}
        ellipsoid(p,.118,.196,i%2?ruby:lapis,crystal,10,8);
        if(y===A)continue;
        const thread=t=>P(a+t*PI/4,width+.105+.17*sin(PI*t),y-.247-.492*sin(PI*t));
        sweep(thread,.012,leaf,au,18,5);
        for(let j=1;j<=7;j++){
          const c=thread(j/8);
          ellipsoid(c,j===4?.062:.036,j===4?.067:.036,pearl,nacre,8,5);
        }
        ellipsoid(thread(.5).add(V(0,-.167,0)),.066,.123,beryl,crystal,8,6);
      }
    }
    const geo=geometry(),mesh=new T.InstancedMesh(geo,material,4);
    mesh.name='四柱寶幢 · '+(far?'遠觀':'珠網與金縷');mesh.renderOrder=5;
    for(const [i,[x,y,z,s,a]] of positions.entries()){
      node.position.set(x,y,z);node.rotation.y=a;node.scale.setScalar(s);node.updateMatrix();
      mesh.setMatrixAt(i,node.matrix);
    }
    geo.computeBoundingSphere();geo.boundingSphere.radius+=1;
    scene.add(mesh);batches.push({mesh,at:positions,far});
  }
  build(false);build(true);
  let pulse=-100;
  function update(t,camera){
    const d=Math.hypot(camera.position.x-TX,camera.position.z-TZ);
    uniforms.rise.value=(canG.position.y-rest)/siteScale;
    uniforms.call.value=t-pulse;
    const fine=d<(LOW?28:52)*budget404.distance*siteScale;
    batches[0].mesh.visible=fine;
    batches[1].mesh.visible=!fine;
  }
  return {batches,positions,top,base,update,bless(t){pulse=t;}};
}
const standards404=fourStandards404(THREE,canopyMount404);
