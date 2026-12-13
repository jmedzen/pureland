# 第9輪: the lotus seed pod as it really is — seeds set in hollows in a flat waxy top, a fringe of golden stamens round it
p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(x,y,c=1):
    global s
    assert s.count(x)==c,(s.count(x),x[:80]); s=s.replace(x,y)
rep("""  const sg = seeds.map(([x, z]) => { const s = new THREE.SphereGeometry(R * 0.085, 10, 6); s.scale(1, 0.42, 1); s.translate(x, top + 0.008 + 0.012 * (1 - Math.hypot(x, z) / R), z); return s; });
  return { pod, seeds: mergeGeometries(sg) };""",
"""  // the seeds just show their tops in their hollows; the pod's own shader cuts the hollows
  const sg = seeds.map(([x, z]) => { const s = new THREE.SphereGeometry(R * 0.06, 8, 5); s.scale(1, 0.35, 1); s.translate(x, top + 0.004 + 0.012 * (1 - Math.hypot(x, z) / R), z); return s.toNonIndexed(); });
  // the stamens: a fringe of fine golden filaments round the pod, each with its anther, leaning outward
  const NS = LOW ? 22 : 40;
  for (let k = 0; k < NS; k++) {
    const a = k / NS * 6.2832 + (k % 2) * 0.07, len = 0.16 + 0.05 * ((k * 7) % 5) / 4, lean = 0.55 + 0.25 * ((k * 3) % 4) / 3;
    const f = new THREE.CylinderGeometry(0.0045, 0.006, len, 4, 1); f.translate(0, len / 2, 0); f.rotateZ(-lean);
    const an = new THREE.OctahedronGeometry(0.014, 0); an.scale(0.7, 1.6, 0.7); an.translate(0, len, 0); an.rotateZ(-lean);
    for (const g of [f, an]) { g.rotateY(-a); g.translate(Math.cos(a) * R * 0.97, top - 0.07, Math.sin(a) * R * 0.97); sg.push(g.index ? g.toNonIndexed() : g); }
  }
  sg.forEach(g => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); });
  return { pod, seeds: mergeGeometries(sg), R, top, seedXZ: seeds };""")
rep("const refPodMat = refGoldMat('#f4bb52', 0.95, 0.35);",
"""const refPodMat = (() => {
  const P = REF_POD, sd = P.seedXZ.map(([x, z]) => `vec2(${x.toFixed(4)}, ${z.toFixed(4)})`).join(', ');
  return new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: VS_COMMON.replace('void main(){', 'varying vec3 vLoc;\\n  void main(){ vLoc = position;'),
    fragmentShader: FS_HEAD + /* glsl */`
      varying vec3 vLoc;
      const vec2 SEED[19] = vec2[19](${sd});
      void main(){
        vec3 n = normalize(vN), V = normalize(vViewDir); if (!gl_FrontFacing) n = -n;
        vec3 L = normalize(vec3(0.3, 0.85, 0.5));
        // a young pod: waxy gold with a breath of green, paler toward its rim
        vec3 base = mix(vec3(0.98, 0.78, 0.36), vec3(0.85, 0.86, 0.45), 0.35);
        float top = smoothstep(${(P.top - 0.012).toFixed(3)}, ${(P.top - 0.002).toFixed(3)}, vLoc.y);
        float md = 9.0; for (int i = 0; i < 19; i++) md = min(md, length(vLoc.xz - SEED[i]));
        float hole = (1.0 - smoothstep(${(P.R * 0.07).toFixed(4)}, ${(P.R * 0.095).toFixed(4)}, md)) * top;
        float lip = smoothstep(${(P.R * 0.065).toFixed(4)}, ${(P.R * 0.085).toFixed(4)}, md) * (1.0 - smoothstep(${(P.R * 0.085).toFixed(4)}, ${(P.R * 0.11).toFixed(4)}, md)) * top;
        // fine pits and ribs over the waxy skin
        float rib = 0.5 + 0.5 * sin(atan(vLoc.z, vLoc.x) * 40.0);
        base *= 1.0 - 0.06 * rib * (1.0 - top);
        float dl = clamp((dot(n, L) + 0.3) / 1.3, 0.0, 1.0);
        vec3 col = base * (0.45 + 0.6 * dl);
        col = mix(col, base * vec3(0.42, 0.36, 0.2), hole * 0.85);    // the shadow of each hollow
        col += base * lip * 0.25;                                     // its rounded lip catching the light
        col += vec3(1.0, 0.96, 0.85) * pow(max(dot(reflect(-V, n), L), 0.0), 30.0) * 0.35 * (1.0 - hole);
        col += base * pow(1.0 - abs(dot(n, V)), 3.0) * 0.3;
        gl_FragColor = vec4(applyFog(col), 0.96);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, side: THREE.DoubleSide, depthWrite: true,
  });
})();""")
rep("const refSeedMat = refGoldMat('#b77a2e', 0.98, 0.25);","const refSeedMat = refGoldMat('#e8b04a', 0.98, 0.4);")
open(p,'w',encoding='utf-8').write(s); print('ok')
