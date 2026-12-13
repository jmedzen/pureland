p='pure-land/index.html'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
rep("""  const terMesh = new THREE.InstancedMesh(terraceGeo, glowMat({ color: '#fff4de', opacity: 0.42, rim: 1.7, core: 0.9, depthWrite: false }), NTR);""",
"""  // 一一寶中有五百色光，其光如華，又似星月，懸處虛空，成光明臺: a cut-crystal terrace, its facets edged in gold,
  // and in the crystal the points of light of every colour from which it is made
  const terMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: VS_COMMON,
    fragmentShader: FS_HEAD + /* glsl */`
      float th(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
        vec3 V = normalize(vViewDir);
        vec3 n = normalize(cross(dFdx(vWPos), dFdy(vWPos))); if (dot(n, V) < 0.0) n = -n;
        float ndv = abs(dot(n, V)), f = pow(1.0 - ndv, 2.0);
        vec3 tint = mix(vCol, vec3(1.0), 0.45);
        // the facet mirrors the clear sky above and the bright land below
        vec3 R = reflect(-V, n);
        vec3 env = mix(vec3(1.25, 1.12, 0.9), mix(vec3(1.3, 1.3, 1.25), vec3(0.45, 0.68, 1.25), smoothstep(0.0, 0.6, R.y)), smoothstep(-0.05, 0.05, R.y));
        vec3 Lk = normalize(vec3(0.3, 0.85, 0.5));
        float sp = pow(max(dot(R, Lk), 0.0), 120.0) * 1.6;
        vec3 col = tint * (0.32 + 0.3 * max(dot(n, Lk), 0.0)) + env * tint * f * 0.55 + vec3(1.0, 0.97, 0.9) * sp;
        // 五百色光: points of light of many colours inside the crystal
        vec2 cell = vec2(vUv.x * 96.0, vUv.y * 30.0), id = floor(cell);
        float h = th(id), d = length(fract(cell) - 0.5);
        vec3 jc = 0.6 + 0.4 * cos(6.2832 * (h * 3.0 + vec3(0.0, 0.33, 0.67)));
        float pt = (1.0 - smoothstep(0.08, 0.3, d)) * step(0.55, h) * (0.6 + 0.4 * sin(uTime * 1.3 + h * 50.0));
        col += jc * pt * 0.7;
        // gold along every edge of the cut: the 8 ribs and each step of the profile
        float rib = abs(fract(vUv.x * 8.0) - 0.5) * 2.0, rw = fwidth(vUv.x * 8.0) * 1.6 + 0.02;
        float step_ = abs(fract(vUv.y * 10.0 + 0.5) - 0.5) / 10.0, sw = fwidth(vUv.y) * 1.6 + 0.0025;
        float edge = max(smoothstep(1.0 - rw, 1.0, rib), 1.0 - smoothstep(0.0, sw, step_));
        vec3 gold = vec3(1.3, 0.95, 0.45) * (0.6 + 0.6 * max(dot(n, Lk), 0.0)) + vec3(1.0, 0.9, 0.7) * sp;
        col = mix(col, gold, edge * 0.85);
        float a = clamp(0.5 + 0.4 * f + pt * 0.3 + edge * 0.45, 0.0, 0.97);
        gl_FragColor = vec4(applyFog(col), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  const terMesh = new THREE.InstancedMesh(terraceGeo, terMat, NTR);""")
rep("terMesh.setColorAt(i, C(SEVEN[i % 7], 0.95));","terMesh.setColorAt(i, C(SEVEN[i % 7], 0.8));")
# flowers: fade relative to the flower's own size
rep("smoothstep(1.2, 2.6, -(viewMatrix * vec4(p, 1.0)).z);","smoothstep(1.2 + sc * 0.9, 2.6 + sc * 1.8, -(viewMatrix * vec4(p, 1.0)).z);")
open(p,'w').write(s)
