p='pure-land/index.html'; s=open(p).read()
mat='''/* jewel steps (階道): polished faces that mirror sky and land, a bright bevel along every edge, faint veins inside the stone */
function stepMat({ opacity = 0.86 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uOpacity: { value: opacity } },
    vertexShader: /* glsl */`
      varying vec3 vLoc; varying vec3 vNl; varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying float vDepth; varying vec3 vSc;
      void main(){
        vLoc = position; vNl = normal;
        mat4 im = mat4(1.0); vCol = vec3(1.0);
        #ifdef USE_INSTANCING
          im = instanceMatrix;
        #endif
        #ifdef USE_INSTANCING_COLOR
          vCol = instanceColor;
        #endif
        vSc = vec3(length(im[0].xyz), length(im[1].xyz), length(im[2].xyz));
        vec4 wp = modelMatrix * im * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix * im) * (normal / vSc));
        vV = normalize(cameraPosition - wp.xyz);
        vec4 mv = viewMatrix * wp; vDepth = -mv.z; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar; uniform float uOpacity;
      varying vec3 vLoc; varying vec3 vNl; varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying float vDepth; varying vec3 vSc;
      void main(){
        vec3 n = normalize(vN), v = normalize(vV); float nv = clamp(dot(n, v), 0.0, 1.0);
        float top = step(0.5, vNl.y);
        vec3 q = (0.5 - abs(vLoc)) * vSc;                                      // distance to each pair of faces, in paces
        float e = top > 0.5 ? min(q.x, q.z) : (abs(vNl.x) > 0.5 ? min(q.y, q.z) : min(q.x, q.y));
        float bevel = 1.0 - smoothstep(0.0, 0.035, e);
        vec3 r = reflect(-v, n);
        vec3 env = mix(vec3(1.45, 1.25, 0.95), vec3(0.5, 0.68, 1.05), smoothstep(-0.05, 0.45, r.y));
        float fres = pow(1.0 - nv, 4.0);
        float lum = dot(vCol, vec3(0.3, 0.55, 0.15));
        vec3 base = vCol;
        // veins: soft bands running through the jewel
        vec3 w = vLoc * vSc;
        float vein = smoothstep(0.92, 1.0, sin(w.x * 3.1 + sin(w.z * 2.3 + w.y * 4.0) * 1.7 + w.y * 2.0));
        vec3 col = base * (top > 0.5 ? 0.5 : 0.3 + 0.28 * (vLoc.y + 0.5));
        col += base * env * (top > 0.5 ? 0.45 : 0.22) + env * fres * 0.45;
        col += mix(base, vec3(1.0), 0.55) * bevel * (top > 0.5 ? 1.1 : 0.6);
        col += mix(base, vec3(1.0), 0.6) * vein * 0.18;
        float spec = pow(max(dot(r, normalize(vec3(0.3, 0.8, 0.5))), 0.0), 60.0);
        col += vec3(1.0, 0.97, 0.9) * spec * (0.6 + 0.6 * lum);
        float fog = smoothstep(uFogNear, uFogFar, vDepth);
        gl_FragColor = vec4(mix(col, uFogColor, fog), clamp(uOpacity + fres * 0.12 + bevel * 0.1, 0.0, 1.0));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true,
  });
}
'''
k="/* ---------- 四邊階道：金、銀、琉璃、頗梨 ---------- */"
assert s.count(k)==1
s=s.replace(k, mat+k)
a1="const N = 5, inst = new THREE.InstancedMesh(box, glowMat({ color: '#ffffff', opacity: 0.72, rim: 1.3, core: 0.75 }), 4 * N);"
assert s.count(a1)==1
s=s.replace(a1,"const N = 5, inst = new THREE.InstancedMesh(box, stepMat({ opacity: 0.84 }), 4 * N);")
a2="const steps = new THREE.InstancedMesh(box, glowMat({ color: '#ffffff', opacity: 0.74, rim: 1.3, core: 0.75 }), GRADE_POOLS.length * 4 * N);"
assert s.count(a2)==1
s=s.replace(a2,"const steps = new THREE.InstancedMesh(box, stepMat({ opacity: 0.84 }), GRADE_POOLS.length * 4 * N);")
open(p,'w').write(s); print('ok')
