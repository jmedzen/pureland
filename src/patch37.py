p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# gold: smooth polished metal (no little squares), crowned toward the middle; small bright glints, sparse
a = s.index("        vec2 gc = floor(p * 3.2); vec2 gh = hash2(gc) - 0.5;")
b = s.index("        gold *= 0.9 + 0.1 * smoothstep(1.0, 0.6, across);")
s = s[:a] + """        float across = rd / rwid;                                                 // 0 at the road's middle, 1 at its edge
        vec2 bump = vec2(sin(p.x * 1.3 + p.y * 0.7) + 0.5 * sin(p.x * 3.1 - p.y * 2.3), sin(p.y * 1.1 - p.x * 0.9) + 0.5 * sin(p.y * 2.7 + p.x * 3.3)) * 0.045;
        vec2 crown = rr.x < rr.y ? vec2(sign(mod(p.x + 24.0, 48.0) - 24.0), 0.0) : vec2(0.0, sign(mod(p.y + 24.0, 48.0) - 24.0));
        vec3 gN = normalize(vec3(bump.x + crown.x * 0.28 * across * across, 1.0, bump.y + crown.y * 0.28 * across * across));
        vec3 gR = reflect(-V, gN);
        vec3 env = mix(vec3(1.2, 1.04, 0.8), vec3(0.34, 0.46, 0.86), smoothstep(-0.05, 0.75, gR.y));
        env += vec3(1.0, 0.9, 0.7) * 0.5 * pow(max(dot(gR, LB), 0.0), 6.0);      // the Buddha's light, broad
        float gF = pow(1.0 - max(dot(gN, V), 0.0), 5.0);
        vec3 gFres = F0 + (vec3(1.0) - F0) * gF;
        vec3 gold = gFres * env * 0.95 + F0 * 0.1;                                // metal: its colour is what it mirrors, tinted gold
        gold *= 0.9 + 0.14 * smoothstep(0.06, 0.0, lat) * near;                  // the lattice chased into it
        float spec = pow(max(dot(gR, LB), 0.0), 60.0) * 1.1 + pow(max(dot(gR, LS), 0.0), 80.0) * 0.6;
        gold += gFres * spec;
        // glints: here and there a tiny point catches the light and flashes, changing as you move
        vec2 gq = p * 1.7, gcell = floor(gq); vec2 gh = hash2(gcell) - 0.5;
        float gdot = 1.0 - smoothstep(0.0, 0.07, length(fract(gq) - 0.5 - gh * 0.6));
        vec3 gn2 = normalize(vec3(gh.x * 1.2, 1.0, gh.y * 1.2));
        float glint = step(0.55, hash(gcell + 7.3)) * gdot * pow(max(dot(reflect(-V, gn2), LB), 0.0), 18.0);
        gold += vec3(1.0, 0.94, 0.75) * glint * (0.7 + 0.3 * sin(uTime * 3.0 + gh.x * 40.0)) * 3.0 * near;
""" + s[b:]
rep("""    vec3 F0 = vec3(1.0, 0.74, 0.3);""".replace("    ","        ",1), """        vec3 F0 = vec3(1.0, 0.7, 0.24);""")
# crystal: richer jewel, less washed by the sky
rep("""        col = mix(col, sky * mix(vec3(1.0), jewel, 0.35), fres * 0.32 * (0.4 + 0.6 * near));""",
"""        col = mix(col, sky * mix(vec3(1.0), jewel, 0.5), fres * 0.2 * (0.4 + 0.6 * near));""")
rep("""        vec3 col = jewel * (0.5 + 0.22 * heart) + under""", """        float calm = 1.0 - smoothstep(60.0, 200.0, vDepth);                   // far off the facets merge into one calm light
        heart = mix(0.6, heart, calm);
        vec3 col = jewel * (0.56 + 0.22 * heart) + under""")
# pillars: gold shafts with rings of distinct jewels, not a rainbow wheel
rep("""          float band = smoothstep(0.1, 0.0, abs(fract(D / 4.2 + hash(cell) * 0.5) - 0.5) - 0.38);
          vec3 rainbow = 0.62 + 0.38 * cos(6.2832 * (ang / 6.2832 * 2.0 + hash(cell) + float(k) * 0.09 + vec3(0.0, 0.33, 0.67)));""",
"""          float bi = floor(D / 4.2 + hash(cell) * 0.5);
          float band = smoothstep(0.1, 0.0, abs(fract(D / 4.2 + hash(cell) * 0.5) - 0.5) - 0.38);
          float dots = smoothstep(0.32, 0.12, abs(fract(ang / 6.2832 * 16.0) - 0.5));   // the jewels set round the ring
          vec3 rainbow = jewelOf(hash(cell + bi * 1.31)) * 1.15;
          band *= mix(0.35, 1.0, dots);""")
open(p,'w',encoding='utf-8').write(s); print('ok')
