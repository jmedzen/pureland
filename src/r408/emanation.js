// 圓光中化佛. The small Buddhas in the light behind the three figures are the
// seated Amitabha himself, simplified by src/r408/triad/emanation.mjs. Their
// number, places and sizes are those of the original ring.
const emanation408=(()=>{
  const T=THREE,data=bytes406(emanationField408);
  const view=new DataView(data.buffer,data.byteOffset,data.byteLength),levels=[];
  const n=view.getUint32(0,true),rows=[];
  for(let i=0;i<n;i++)rows.push([view.getUint16(4+4*i,true),view.getUint16(6+4*i,true)]);
  let at=data.byteOffset+4+4*n;
  const take=(Type,length)=>{const a=new Type(data.buffer.slice(at,at+length*Type.BYTES_PER_ELEMENT));at+=a.byteLength;return a;};
  const wide=rows.map(([v,t])=>[take(Uint16Array,3*v),take(Uint16Array,3*t)]);
  for(const [i,[v]] of rows.entries()){
    const [q,index]=wide[i],g=new T.BufferGeometry(),position=new Float32Array(q.length);
    for(let k=0;k<q.length;k++)position[k]=q[k]/65535-(k%3===1?0:.5);
    g.setAttribute('position',new T.BufferAttribute(position,3));
    g.setAttribute('normal',new T.BufferAttribute(take(Int8Array,3*v),3,true));
    g.setAttribute('tint',new T.BufferAttribute(take(Uint8Array,3*v),3,true));
    g.setIndex(new T.BufferAttribute(index,1));
    g.computeBoundingBox();g.computeBoundingSphere();
    levels.push(g);
  }
  const material=new T.ShaderMaterial({
    name:'圓光化佛 · 透光金身',
    uniforms:shared,
    vertexShader:`
      attribute vec3 tint;
      varying vec3 vT,vN,vE,vA;varying float vDepth;
      void main(){
        mat4 m=modelMatrix*instanceMatrix;
        vec4 w=m*vec4(position,1.);
        vT=tint*tint;vN=normalize(mat3(m)*normal);vE=cameraPosition-w.xyz;
        // Each one glows in its own jewel colour, in its own time.
        float s=fract(sin(dot(instanceMatrix[3].xy,vec2(127.1,311.7)))*43758.5);
        vA=vec3(s,fract(s*7.31),.5+.5*sin(uTime*.6+s*6.2832));
        vec4 q=viewMatrix*w;vDepth=-q.z;gl_Position=projectionMatrix*q;
      }`.replace('attribute vec3 tint;','attribute vec3 tint;uniform float uTime;'),
    fragmentShader:`
      varying vec3 vT,vN,vE,vA;varying float vDepth;
      uniform vec3 uFogColor;uniform float uFogNear,uFogFar;
      void main(){
        vec3 n=normalize(vN),v=normalize(vE);
        float key=clamp((dot(n,normalize(vec3(-.2,.62,.3)+v*.6))+.5)/1.5,0.,1.);
        float rim=pow(1.-max(0.,dot(n,v)),2.);
        vec3 jewel=.66+.34*cos(6.2832*(vA.x+vec3(.0,.33,.67)));
        jewel=mix(vec3(1.,.88,.60),jewel,.5);
        // Paler than the statue: light with a body in it, not a small copy.
        vec3 c=mix(vec3(dot(vT,vec3(.2126,.7152,.0722))),vT,.70)*vec3(.98,1.,1.04);
        vec3 col=c*(1.05+.62*key*key)*mix(vec3(1.),jewel,.30);
        // Light passes through them from the nimbus and gathers at the edge.
        col+=jewel*(.10+.62*rim)*(.85+.3*vA.z);
        col=mix(col,mix(col,uFogColor,smoothstep(uFogNear,uFogFar,vDepth)),.45);
        gl_FragColor=vec4(col,mix(.93,.52,rim));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent:true,depthWrite:true,side:T.FrontSide
  });
  const first=LOW?1:0,reach=LOW?[0,60]:[42,150];
  // Clear distance from the eye to a ring picks its level, with a margin so
  // that a visitor at the border never sees it flicker.
  function update(ring,distance){
    const now=levels.indexOf(ring.geometry);
    let lod=first;
    for(let i=first;i<levels.length-1;i++)if(distance>reach[i]*(now>i?.93:1.07))lod=i+1;
    if(lod!==now)ring.geometry=levels[lod];
  }
  function ring(poses,order){
    const o=new T.InstancedMesh(levels[levels.length-1],material,poses.length);
    o.name='圓光化佛';poses.forEach((pose,i)=>o.setMatrixAt(i,pose));o.renderOrder=order;
    return o;
  }
  // R435. 見佛菩薩滿虛空中. The Buddhas who fill the sky at the tenth recitation
  // are the enthroned Amitabha, and the bodhisattvas between them these same
  // figures. Each keeps its place and size, and the vision fades as before.
  if(typeof S6!=='undefined'&&S6.host){
    const {skyBud,skyBod,bud,bod}=S6.host;
    const veil=(source,fade,extra)=>{
      return new T.ShaderMaterial({
        name:source.name+' · 虛空',defines:{...source.defines},uniforms:{...source.uniforms,uFade435:fade},
        vertexShader:source.vertexShader,
        fragmentShader:'uniform float uFade435;\n'+source.fragmentShader.replace('#include <tonemapping_fragment>',extra+'\n#include <tonemapping_fragment>'),
        transparent:true,depthWrite:true
      });
    };
    if(levels.length){
      skyBud.geometry=levels[Math.min(LOW?2:1,levels.length-1)];
      skyBud.material=veil(material,bud.uniforms.uFade,'gl_FragColor.rgb*=1.08;gl_FragColor.a=uFade435;');
    }
    const {models,body,robes,material:silk}=sangha417;
    if(models.listener){
      const n=skyBod.count,g=body(models.listener[1],n,'虛空菩薩');scene.remove(g);
      for(let i=0;i<n;i++)g.geometry.attributes.robe.setXYZ(i,...robes[(i*3+1)%robes.length]);
      skyBod.geometry=g.geometry;
      skyBod.material=veil(silk,bod.uniforms.uFade,'gl_FragColor.rgb=gl_FragColor.rgb*1.06+.03;gl_FragColor.a=uFade435;');
    }
  }
  return {ring,update,levels};
})();
