p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:80],n); s=s.replace(a,b)
# 天空：乾淨的藍
rep("const FOG = { color: C('#f3e2c8', 0.7), near: 55, far: 260 };","const FOG = { color: new THREE.Color(0.5, 0.82, 1.35), near: 90, far: 430 };")
rep("""      vec3 horizon = uFogColor;
      vec3 band = vec3(1.0, 0.95, 0.86) * 0.86;                  // bright luminous rim of the world
      vec3 zenith = vec3(0.5, 0.64, 1.0) * 0.66;
      vec3 col = mix(horizon, band, smoothstep(-0.02, 0.05, h) * (1.0 - smoothstep(0.05, 0.3, h)));
      col = mix(col, mix(vec3(0.9, 0.86, 1.0) * 0.74, zenith, smoothstep(0.3, 0.9, h)), smoothstep(0.08, 0.45, h));""",
"""      // a clean, clear blue: pale and luminous at the rim of the world, deepening overhead
      vec3 horizon = uFogColor;
      vec3 band = vec3(0.4, 0.82, 1.5);   // values chosen so ACES output reads as clear blue, not milky
      vec3 mid = vec3(0.1, 0.45, 1.6);
      vec3 zenith = vec3(0.02, 0.22, 1.25);
      vec3 col = mix(horizon, band, smoothstep(-0.02, 0.04, h));
      col = mix(col, mid, smoothstep(0.015, 0.2, h));
      col = mix(col, zenith, smoothstep(0.22, 0.9, h));""")
rep("""      col += vec3(1.0, 0.86, 0.6) * (pow(g, 40.0) * 0.22 + pow(g, 6.0) * 0.06);""",
    """      col += vec3(1.0, 0.88, 0.62) * (pow(g, 40.0) * 0.2 + pow(g, 8.0) * 0.04);""")
rep("""        col = mix(col, vec3(1.0, 0.95, 0.88) * 0.8, c * 0.35 * smoothstep(0.0, 0.25, h));
        col += iri * rim * 0.06 * smoothstep(0.02, 0.2, h);""",
"""        col = mix(col, vec3(1.3, 1.4, 1.6), c * 0.22 * smoothstep(0.04, 0.3, h));
        col += iri * rim * 0.04 * smoothstep(0.02, 0.2, h);""")
open(p,'w',encoding='utf-8').write(s); print('ok')
