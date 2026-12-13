p='pure-land/index.html'; s=open(p).read()
i=s.index("const padMat = new THREE.ShaderMaterial({"); j=s.index("const columnGeo = new THREE.CylinderGeometry(0.45, 0.9, 10, 24, 1, true);")
new='''const padMat = new THREE.ShaderMaterial({
  uniforms: { ...shared },
  vertexShader: VS_COMMON,
  fragmentShader: FS_HEAD + /* glsl */`
    float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
    void main(){
      vec2 q = vUv * 2.0 - 1.0; float r = length(q), a = atan(q.y, q.x + 1e-7);
      vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 v = normalize(vViewDir);
      // veins: some twenty ribs from the navel, each forking toward the rim, and a fine net between them
      float rib = cos(a * 21.0 + sin(r * 5.0) * 0.25);
      float fork = cos(a * 42.0 + 3.1416 + sin(r * 7.0) * 0.4);
      float vein = smoothstep(0.93, 1.0, rib) * smoothstep(0.05, 0.18, r) + smoothstep(0.95, 1.0, fork) * smoothstep(0.5, 0.75, r) * 0.7;
      float net = smoothstep(0.55, 0.5, abs(vn(q * 26.0) - 0.5) + 0.36) * smoothstep(0.2, 0.5, r) * 0.35;
      float mott = vn(q * 5.0 + vec2(vCol.r * 9.0)) * 0.6 + vn(q * 13.0) * 0.4;
      // a living leaf: blue-green with a pale bloom of wax, a little yellower toward the rim; the navel pale
      vec3 deep = vec3(0.07, 0.36, 0.26), lite = vec3(0.36, 0.72, 0.5), rimC = vec3(0.62, 0.78, 0.36);
      vec3 base = mix(lite, deep, smoothstep(0.05, 0.8, r) * 0.65 + (mott - 0.5) * 0.25);
      base = mix(base, rimC, smoothstep(0.78, 1.0, r) * 0.45) * mix(vec3(1.0), vCol, 0.5);
      base = mix(base, vec3(0.75, 0.92, 0.68), vein * 0.4 + net * 0.25);
      base = mix(base, vec3(0.85, 0.95, 0.7), 1.0 - smoothstep(0.03, 0.08, r));
      base = mix(base, vec3(0.95, 0.85, 0.45), smoothstep(0.965, 1.0, r) * 0.55);              // the thin golden edge
      vec3 L = normalize(vec3(0.15, 0.6, -1.0));
      float lam = 0.5 + 0.5 * max(dot(n, normalize(vec3(0.3, 1.0, 0.4))), 0.0);
      float trans = pow(max(dot(-v, L), 0.0), 3.0) * 0.55;
      float fres = pow(1.0 - abs(dot(n, v)), 4.0);
      vec3 col = base * lam + base * vec3(1.15, 1.3, 0.7) * trans;
      col += vec3(0.72, 0.85, 1.0) * fres * 0.4 + vec3(0.75, 0.88, 0.85) * 0.08;             // the bloom of wax holds the sky's light
      // beads of water roll on the leaf and gather at the navel, each a bright point of light
      vec2 cell = floor(q * 9.0), fq = fract(q * 9.0) - 0.5; float hb = h21(cell + floor(vCol.g * 17.0));
      float bead = (1.0 - smoothstep(0.08, 0.16, length(fq - (vec2(h21(cell + 3.1), h21(cell + 7.7)) - 0.5) * 0.5))) * step(0.86, hb) * smoothstep(0.95, 0.6, r);
      float navelDrop = 1.0 - smoothstep(0.02, 0.06, length(q - vec2(0.03, 0.02)));
      vec3 h = normalize(normalize(vec3(0.3, 0.9, 0.4)) + v);
      col += vec3(1.0) * (bead * 0.55 + navelDrop * 0.7) * (0.6 + 0.8 * pow(max(n.y, 0.0), 2.0)) * (0.5 + 0.5 * pow(max(dot(n, h), 0.0), 8.0));
      gl_FragColor = vec4(applyFog(col), 0.86);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  transparent: true, side: THREE.DoubleSide, depthWrite: true,
});
const padGeo = (() => { const g = new THREE.RingGeometry(0.02, 1, 72, 10, 0.25, Math.PI * 2 - 0.5); g.rotateX(-Math.PI / 2);
  // a shallow dish with its navel a little sunk, the rim lifting and rippling in long soft waves
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x);
    p.setY(i, r * r * 0.1 - 0.02 * Math.exp(-r * 12) + Math.sin(a * 7.0 + 0.6) * 0.05 * r * r * r * r + Math.sin(a * 17.0) * 0.016 * r * r * r + Math.pow(Math.max(r - 0.82, 0), 2) * 0.9); } g.computeVertexNormals(); return g; })();
'''
s=s[:i]+new+s[j:]
open(p,'w').write(s); print('ok')
