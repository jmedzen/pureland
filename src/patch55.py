p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""const padMat = glowMat({ color: '#8ff0c0', k: 0.62, opacity: 0.5, rim: 1.4, core: 0.75 });
const padGeo = (() => { const g = new THREE.CircleGeometry(1, 28, 0.25, Math.PI * 2 - 0.5); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)); p.setY(i, r * r * 0.08); } g.computeVertexNormals(); return g; })();""",
"""// a lotus leaf of jade light: waxy, its veins running out from the heart, the rim softly waved, light shining through it
const padMat = new THREE.ShaderMaterial({
  uniforms: { ...shared },
  vertexShader: VS_COMMON,
  fragmentShader: FS_HEAD + /* glsl */`
    void main(){
      vec2 q = vUv * 2.0 - 1.0; float r = length(q), a = atan(q.y, q.x + 1e-7);
      vec3 n = normalize(vN); vec3 v = normalize(vViewDir);
      float vein = smoothstep(0.9, 1.0, cos(a * 24.0)) * smoothstep(0.06, 0.22, r) * (1.0 - smoothstep(0.85, 1.0, r));
      float vein2 = smoothstep(0.96, 1.0, cos(a * 72.0 + sin(r * 9.0) * 0.6)) * smoothstep(0.3, 0.6, r) * 0.5;
      vec3 deep = vec3(0.05, 0.36, 0.22), lite = vec3(0.32, 0.78, 0.5);
      vec3 base = mix(lite, deep, smoothstep(0.0, 0.9, r) * 0.7) * vCol;
      base = mix(base, vec3(0.6, 0.95, 0.6), (vein + vein2) * 0.35);
      base = mix(base, vec3(0.9, 0.85, 0.4), smoothstep(0.9, 1.0, r) * 0.4);          // a faint golden rim
      vec3 L = normalize(vec3(0.15, 0.6, -1.0));
      float lam = 0.55 + 0.45 * max(dot(n, normalize(vec3(0.3, 1.0, 0.4))), 0.0);
      float trans = pow(max(dot(-v, L), 0.0), 3.0) * 0.6;                                 // light through the leaf toward you
      float wax = pow(max(dot(reflect(-v, n), L), 0.0), 60.0) * 0.8 + pow(1.0 - abs(dot(n, v)), 4.0) * 0.25;
      vec3 col = base * lam * 1.05 + base * vec3(1.2, 1.3, 0.7) * trans + vec3(0.9, 1.0, 0.95) * wax;
      gl_FragColor = vec4(applyFog(col), 0.82);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  transparent: true, side: THREE.DoubleSide, depthWrite: true,
});
const padGeo = (() => { const g = new THREE.RingGeometry(0.02, 1, 64, 6, 0.25, Math.PI * 2 - 0.5); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x);
    p.setY(i, r * r * 0.07 + Math.sin(a * 9.0) * 0.035 * r * r * r + Math.sin(a * 23.0) * 0.012 * r * r * r); } g.computeVertexNormals(); return g; })();""")
open(p,'w',encoding='utf-8').write(s); print('ok')
