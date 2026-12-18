const LAIJIN = (() => {
  const {x:X,z:Z,scale}=sanctuarySite404;
  const buddha=holy.find(h=>h.key==='buddha');
  const fromSeat=(x,y,z)=>V7(X+x*scale,y*scale,Z+z*scale);
  const paths = [];
  // The ten approaches keep their directions. Descend clear of the
  // flower crown and turn through the opening between the front banners.
  // Work in the same drawing units as the flower canopy. The travelling
  // figures retain their own size, period and framing, independent of a seat.
  const entry=[
    [[68,111,127],[40,98,93],[19,64,65],[9,34,44]],
    [[88,84,37],[54,57,49],[26,36,49],[13,32,36]],
    [[89,98,-46],[70,76,10],[49,49,56],[27,34,48],[21,32,37]],
    [[32,87,-84],[69,74,-40],[83,55,13],[54,43,58],[31,28,47]],
    [[-57,115,-74],[-82,79,-19],[-78,53,45],[-51,43,73],[-17,30,55]],
    [[-91,111,-14],[-76,69,34],[-43,42,66],[-14,29,40]],
    [[-84,84,57],[-56,68,75],[-28,44,63],[-19,33,42]],
    [[-25,98,95],[-11,68,68],[-5,35,43]],
    [[22,198,17],[19,142,58],[6,85,77],[7,49,64],[5,28,43]],
    [[-110,33,154],[-90,40,140],[-34,47,53],[-18,30,38]]
  ];
  for (let k = 0; k < 10; k++) {
    const origin=[];
    if (k < 8) {          // the eight quarters: from beyond the horizon, high up, sweeping down in a long curve
      const az = k * Math.PI / 4 + 0.2, R = k===0?430:315, h = 120 + 40 * (k % 3);
      origin.push(fromSeat(Math.sin(az)*R,h,Math.cos(az)*R),
        fromSeat(Math.sin(az+.35)*R*.45,h*.95+30,Math.cos(az+.35)*R*.45));
    } else if (k === 8) { // 上方: straight down out of the deep sky
      origin.push(fromSeat(40,410,-60),fromSeat(20,260,-10));
    } else {              // 下方: up from below the world, through the glass ground far off
      // The ground and the gold columns have a separate, fixed grid. Climb
      // between four capitals in the west garden, then bank past the eaves.
      origin.push(V7(-258,-248,131.7),V7(-258,-26,131.7),
        V7(-258,5,131.7),V7(-256.6,24,130.6));
    }
    const c=fromSeat(Math.sin(k*.63)*6,13+Math.cos(k*.9)*3,17);
    c.y+=buddha.y;
    const arrival=entry[k].map(p=>fromSeat(...p));
    const cu = new THREE.CatmullRomCurve3([...origin,...arrival,c],false,'centripetal');
    cu.arcLengthDivisions=480;
    paths.push({ cu, len: cu.getLength(), k });
  }
  // the paths: thin tubes of clear light with pulses running toward the Buddha, faint where they begin far off
  const pmat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: /* glsl */`varying vec2 vUv; varying float vF; varying float vDepth;
      void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vec3 N = normalize(mat3(modelMatrix) * normal);
        vF = abs(dot(N, normalize(cameraPosition - wp.xyz))); vec4 mv = viewMatrix * wp; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`uniform float uTime; varying vec2 vUv; varying float vF; varying float vDepth;
      void main(){
        float u = vUv.x;
        float core = pow(vF, 2.5);
        float pulse = pow(fract(u * 9.0 - uTime * 0.12), 10.0) + 0.6 * pow(fract(u * 23.0 - uTime * 0.2 + 0.3), 16.0);
        vec3 seven = 0.6 + 0.4 * cos(6.2832 * (u * 2.0 - uTime * 0.03 + vec3(0.0, 0.33, 0.67)));
        vec3 c = mix(vec3(1.0, 0.93, 0.78), seven, 0.35);
        float ends = smoothstep(0.0, 0.25, u) * (1.0 - smoothstep(0.62, 0.95, u));   // the path melts into the Buddha's light before it reaches him
        float al = core * ends * (0.25 + 0.9 * pulse);
        al *= smoothstep(2.2,11.,vDepth)*(1.-smoothstep(640.,884.,vDepth));
        gl_FragColor = vec4(c * al, al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
  });
  for(const pa of paths){
    const g=new THREE.TubeGeometry(pa.cu,Math.ceil(pa.len/(LOW?4:2.8)),LOW?.7:.5,8,false);
    const m=new THREE.Mesh(g,pmat);m.renderOrder=3;scene.add(m);
  }
  // the bodhisattvas who come: each seated on a small lotus, its own light about it
  const PER = LOW ? 2 : 4;
  // The slow high descent and the original ascent from below share their
  // initial tracking phases. Equal periods prevent overtaking on one path.
  // The other departures leave space at each crossing and in the last turn.
  const interval=240,phase=[0,.052,.155,.208,.317,.361,.514,.443,.588,.639];
  const travellers = [];
  paths.forEach((pa,i)=>{
    for(let j=0;j<PER;j++)travellers.push({pa,ph:j/PER+phase[i],sp:1/interval});
  });
  // Installed with the ray-lit figures after the local light fields load.
  return { paths, travellers };
})();
window.__LAIJIN = LAIJIN;
