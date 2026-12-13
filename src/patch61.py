# 七寶池岸 paving: polished slabs of the seven jewels, each with its veins and bevel, set in gold — not painted blocks
p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(x,y,c=1):
    global s
    assert s.count(x)==c,(s.count(x),x[:80]); s=s.replace(x,y)
rep("  const tm = new THREE.InstancedMesh(box, glowMat({ opacity: 0.62, rim: 1.1, core: 0.7 }), tiles.length);",
"""  const slabMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: VS_COMMON,
    fragmentShader: FS_HEAD + /* glsl */`
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        vec3 n = normalize(vN), V = normalize(vViewDir), L = normalize(vec3(0.3, 0.85, 0.5));
        bool gold = dot(vCol, vec3(0.2, 0.3, -0.5)) > 0.2 && vCol.r > 0.9 && vCol.b < 0.6;
        // the stone: its own colour softened toward the pale of polished jewel, clouded and veined within
        vec3 base = mix(vCol, vec3(1.0, 0.96, 0.9), 0.3);
        vec2 q = vWPos.xz * 1.3;
        float cl = vn(q * 0.9) * 0.6 + vn(q * 2.7 + 3.0) * 0.4;
        float vein = 1.0 - smoothstep(0.0, 0.06, abs(vn(q * 0.6 + vec2(cl * 2.0, 0.0)) - 0.5));
        base *= 0.86 + 0.22 * cl;
        base = mix(base, vec3(1.0, 0.98, 0.94), vein * 0.35);
        // a bevel at each edge of the slab
        vec2 e = min(vUv, 1.0 - vUv); float bev = 1.0 - smoothstep(0.0, 0.06, min(e.x, e.y)) * step(0.5, n.y);
        float dl = max(dot(n, L), 0.0);
        vec3 col = base * (0.5 + 0.55 * dl) * (1.0 - 0.25 * bev);
        vec3 Rv = reflect(-V, n);
        float fr = 0.05 + 0.95 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
        col = mix(col, mix(vec3(1.0, 0.95, 0.86), vec3(0.55, 0.72, 1.15), smoothstep(0.0, 0.6, Rv.y)), fr * 0.5);
        col += vec3(1.0, 0.97, 0.9) * pow(max(dot(Rv, L), 0.0), 60.0) * (gold ? 1.2 : 0.6);
        if (gold) col = vCol * (0.55 + 0.6 * dl) + vec3(1.0, 0.85, 0.5) * pow(max(dot(Rv, L), 0.0), 16.0) * 0.8;
        // jewel: light within
        col += base * 0.08;
        gl_FragColor = vec4(applyFog(col), 0.9);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: true,
  });
  const tm = new THREE.InstancedMesh(box, slabMat, tiles.length);""")
open(p,'w',encoding='utf-8').write(s); print('ok')
