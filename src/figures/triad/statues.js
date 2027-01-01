// Keep the seats available to paths and lighting before the painted GLBs load.
// Only the three pools of light and the 36 lotus lights are fixed in world space.
const holy=[];
const statueSource404=(()=>{
  // 圓光: head halo and body halo with rays, all one additive plane
  function haloMat(tint, buddha) {
    return new THREE.ShaderMaterial({
      uniforms: { ...shared, uTint: { value: C(tint) }, uRays: { value: buddha ? 0.55 : 0.3 } },
      vertexShader: `varying vec2 vP; varying float vDepth; void main(){ vP = position.xy; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */`
        uniform float uTime; uniform vec3 uTint; uniform float uRays; uniform float uFogNear; uniform float uFogFar; varying vec2 vP; varying float vDepth;
        void main(){
          vec2 hq = vP - vec2(0.0, 0.78); float hr = length(hq);
          vec2 bq = (vP - vec2(0.0, 0.44)) / vec2(0.47, 0.52); float br = length(bq);
          float ha = atan(hq.y, hq.x + 1e-7), ba = atan(bq.y, bq.x + 1e-7);
          // head halo: a lotus of light with rings of the seven jewels
          float head = (1.0 - smoothstep(0.0, 0.215, hr)) * 0.34;
          head += exp(-(((hr - 0.2) / 0.03)*((hr - 0.2) / 0.03))) * 0.22 + exp(-(((hr - 0.15) / 0.012)*((hr - 0.15) / 0.012))) * 0.12;
          float petals = pow(0.5 + 0.5 * cos(ha * 16.0), 3.0) * smoothstep(0.11, 0.13, hr) * (1.0 - smoothstep(0.19, 0.2, hr));
          head += petals * 0.2;
          // body halo
          float body = (1.0 - smoothstep(0.55, 1.0, br)) * 0.17;
          body = (1.0 - smoothstep(0.2, 1.05, br)) * 0.22 + exp(-(((br - 0.9) / 0.09)*((br - 0.9) / 0.09))) * 0.12;
          // the edge of the radiance is a soft fringe of flame-like light, never a hard line
          float fl = 0.5 + 0.5 * sin(ba * 23.0 + sin(ba * 9.0 + uTime * 0.2) * 1.5 + uTime * 0.1);
          body += fl * exp(-(((br - 0.97) / 0.06)*((br - 0.97) / 0.06))) * 0.1;
          // 身諸毛孔演出光明: rays streaming outward, slowly turning
          float rr = length(vP - vec2(0.0, 0.5));
          float ra = atan(vP.y - 0.5, vP.x + 1e-7);
          float rays = pow(0.5 + 0.5 * sin(ra * 36.0 + uTime * 0.05), 14.0) + 0.6 * pow(0.5 + 0.5 * sin(ra * 15.0 - uTime * 0.08 + 1.3), 10.0);
          rays *= smoothstep(0.45, 0.65, rr) * (1.0 - smoothstep(0.9, 1.55, rr)) * 0.28 * uRays;
          float k = max(head, body) + rays;
          vec3 jewel = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + br * 1.7 + uTime * 0.02));
          vec3 col = uTint * k + jewel * (exp(-(((br - 0.85) / 0.12)*((br - 0.85) / 0.12))) * 0.5 + exp(-(((hr - 0.18) / 0.04)*((hr - 0.18) / 0.04)))) * 0.12;
          col *= 1.0 - 0.45 * smoothstep(uFogNear, uFogFar * 1.3, vDepth);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
  }
  const T=THREE;
  const seats=[
    {key:'buddha',x:THRONE.x,z:THRONE.z,y:MAIN_SEAT_Y,H:24},
    {key:'guanyin',x:THRONE.x+SIDE_X,z:THRONE.z,y:SIDE_SEAT_Y,H:17.5},
    {key:'shizhi',x:THRONE.x-SIDE_X,z:THRONE.z,y:SIDE_SEAT_Y,H:17.5}
  ];
  sanctuarySite404.seats(seats);
  const lights=[],colours=['#ffbc3a','#4a8bff','#9fe6ff','#ff5c88','#a86bff','#2fd69a','#ff8a45'];
  for(const seat of seats){
    const {key,x,z,H}=seat,central=key==='buddha';
    const halo=new T.Mesh(new T.PlaneGeometry(3.4,3.4).translate(0,.4,0),
      haloMat(central?'#ffe2a6':'#ffd8c0',central));
    halo.renderOrder=5;
    const glow=glowSprite(central?'#ffc870':'#ffc8a8',central?.3:.35,1.5);
    glow.position.set(0,.5,.12);glow.renderOrder=4;
    halo.add(glow);
    holy.push({...seat,halo});
    lights.push({p:new T.Vector3(x,1.2,z+H*.9),c:C('#ffd890',.12),s:H*1.6,w:0});
  }
  const flowers=lotusSet(seats.length,{
    mat:refPetalMat({opacity:.62,depthWrite:false,glow:1.2}),renderOrder:6,
    tips:(k,r)=>seats[k].key==='buddha'?(r.ri%2?'#e8849c':'#f0a0b2'):(r.ri%2?'#f3a6b8':'#f8c4cf')
  });
  seats.forEach(({x,y,z,H},k)=>{
    const r=H*.6;
    flowers.set(k,new T.Matrix4().makeScale(r,r*.48,r).setPosition(x,y-H*.07,z),1,k*.3);
    for(let j=0;j<12;j++){
      const a=j/12*6.2832;
      lights.push({p:new T.Vector3(x+Math.sin(a)*.55*H,y+.02*H,z+Math.cos(a)*.55*H),c:C(colours[j%7],.45),s:.5,w:.1});
    }
  });
  for(const p of lights)p.s*=sanctuarySite404.scale;
  const points=glowPoints(lights,{size:1,twinkle:.15});
  scene.add(points);
  return {seats:flowers,points};
})();
