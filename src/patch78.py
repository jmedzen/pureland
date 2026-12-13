import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
# hammered, polished gold: a fine field of shallow dimples breaks every reflection into small bright facets,
# so the road glitters instead of showing long smeared streaks
rep("""        vec3 gN = normalize(vec3(bump.x + crown.x * 0.05, 1.0, bump.y + crown.y * 0.05));""",
"""        vec2 hq = p * 2.6, hq2 = p * 7.0 + 3.7;
        float h0 = vnoise(hq), hm2 = vnoise(hq2);
        vec2 ham = vec2(vnoise(hq + vec2(0.07, 0.0)) - h0, vnoise(hq + vec2(0.0, 0.07)) - h0) / 0.07 * 0.03
                 + vec2(vnoise(hq2 + vec2(0.07, 0.0)) - hm2, vnoise(hq2 + vec2(0.0, 0.07)) - hm2) / 0.07 * 0.012;
        ham *= 0.35 + 0.65 * near;
        vec3 gN = normalize(vec3(ham.x + bump.x * 0.4 + crown.x * 0.05, 1.0, ham.y + bump.y * 0.4 + crown.y * 0.05));""")
rep("""        env += vec3(1.0, 0.88, 0.6) * 1.7 * exp(-az * az / 0.0025 - el * el / 0.03);""",
    """        env += vec3(1.0, 0.88, 0.6) * 1.5 * exp(-az * az / 0.0012 - el * el / 0.005);   // a small bright patch, broken by the dimples into glints""")
rep("""          rg = mix(vec3(rl), rg, 0.3) * 1.1 + vec3(0.16, 0.11, 0.04);     // gold keeps its own warmth whatever it mirrors
          float keepGlare = exp(-az * az / 0.004 - el * el / 0.06);
          env = mix(rg, env, clamp(keepGlare * 0.6, 0.0, 0.6)) + vec3(1.0, 0.88, 0.6) * 0.5 * keepGlare;""",
"""          rg = mix(vec3(rl), rg, 0.3) * 1.1 + vec3(0.16, 0.11, 0.04);     // gold keeps its own warmth whatever it mirrors
          float keepGlare = exp(-az * az / 0.0015 - el * el / 0.008);
          env = mix(mix(rg, env, 0.35), env, clamp(keepGlare * 0.6, 0.0, 0.6)) + vec3(1.0, 0.88, 0.6) * 0.4 * keepGlare;""")
rep("""          lit = clamp(lit * 0.75 + (pch - 0.5) * 0.6 + 0.12, 0.0, 1.0);""",
    """          lit = clamp(lit * 0.75 + (pch - 0.5) * 0.6 + 0.12, 0.0, 1.0);
          lit = mix(lit, clamp(0.55 + (h0 - 0.5) * 1.2 + (hm2 - 0.5) * 0.5, 0.0, 1.0), 0.55);   // the hammered face breaks the long streaks""")
rep("""          float gl = exp(-az * az / 0.0015 - el * el / 0.25);                            // a narrow column of the Buddha's light, like sun on water""",
    """          float gl = exp(-az * az / 0.0012 - el * el / 0.006);                           // the Buddha's light, a small bright patch broken into glints""")
# denser, crisper sparkle
rep("""        vec2 gq = p * 3.2, gcell = floor(gq); vec2 gh = hash2(gcell) - 0.5;
        float gdot = 1.0 - smoothstep(0.0, 0.09, length(fract(gq) - 0.5 - gh * 0.6));""",
    """        vec2 gq = p * 5.0, gcell = floor(gq); vec2 gh = hash2(gcell) - 0.5;
        float gdot = 1.0 - smoothstep(0.0, 0.07, length(fract(gq) - 0.5 - gh * 0.6));""")
rep("""        float glint = step(0.72, hash(gcell + 7.3)) * gdot * (pow(max(dot(gRr, LB), 0.0), 120.0) + 0.6 * pow(max(dot(gRr, LS), 0.0), 120.0));""",
    """        float glint = step(0.6, hash(gcell + 7.3)) * gdot * (pow(max(dot(gRr, LB), 0.0), 60.0) + 0.7 * pow(max(dot(gRr, LS), 0.0), 60.0) + 0.5 * pow(max(dot(gRr, V), 0.0), 40.0) * step(0.85, hash(gcell + 2.1)));""")
open(p, 'w', encoding='utf-8').write(s); print('ok')
