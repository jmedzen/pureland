p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)

# ---- crystal: facets that catch the light one by one as you move, bevelled edges at the cords, light moving within
rep("""        vec3 col = jewel * (0.62 + 0.24 * heart + 0.1 * tilt) + under * 0.6;
        col += mix(jewel, vec3(1.0), 0.65) * 0.12 * pow(max(tilt * 2.0, 0.0), 2.0) * near;
        col += mix(jewel, vec3(1.0), 0.5) * 0.08 * swell;""",
"""        // the light of the Buddha comes from the west, a little above; and the clear sky above all
        vec3 LB = normalize(vec3(0.15, 0.5, -1.0)), LS = normalize(vec3(0.35, 1.0, 0.45));
        vec2 th = hash2(vec2(hs * 53.0, hs * 29.0)) - 0.5;
        vec3 fN = normalize(vec3(th.x * 0.32, 1.0, th.y * 0.32));               // each facet tilted its own way
        // near a cord the facet bevels down toward the gold
        vec2 eg = vec2(dFdx(md), dFdy(md));
        float bev = 1.0 - smoothstep(0.07, 0.32, md);
        vec3 Rv = reflect(-V, fN);
        vec3 sky = mix(vec3(1.0, 0.95, 0.86), vec3(0.42, 0.66, 1.25), smoothstep(0.0, 0.6, Rv.y));
        float fres = 0.05 + 0.95 * pow(1.0 - max(dot(fN, V), 0.0), 5.0);
        vec3 col = jewel * (0.56 + 0.24 * heart) + under * 0.6;
        // light moving within the crystal: soft caustics, as if lit from below
        float cau = sin(p.x * 0.9 + uTime * 0.5 + sin(p.y * 0.7 - uTime * 0.3)) + sin(p.y * 1.1 - uTime * 0.4 + sin(p.x * 0.6 + uTime * 0.2));
        col += mix(jewel, vec3(1.0, 0.96, 0.85), 0.5) * 0.14 * pow(abs(cau) * 0.5, 3.0) * heart * near;
        col += mix(jewel, vec3(1.0), 0.5) * 0.07 * swell;
        // the facet's face mirrors the sky; one or another flashes as you walk
        col = mix(col, sky * mix(vec3(1.0), jewel, 0.35), fres * 0.32 * (0.4 + 0.6 * near));
        float flash = pow(max(dot(Rv, LB), 0.0), 90.0) + 0.6 * pow(max(dot(Rv, LS), 0.0), 140.0);
        col += mix(jewel, vec3(1.0), 0.7) * flash * 0.55 * near;
        // a bright bevel line just inside the gold, like a cut gem's edge
        col += mix(jewel, vec3(1.0), 0.8) * bev * (0.12 + 0.4 * pow(max(dot(reflect(-V, normalize(vec3(-eg.x, 0.25, -eg.y) + vec3(0.0, 0.6, 0.0))), LB), 0.0), 12.0)) * near;""")

# ---- gold: real metal. A gold that mirrors the sky and the Buddha's light, hammered finely so it glints as you move
rep("""        vec3 gold = vec3(1.0, 0.76, 0.34) * (1.0 + 0.1 * smoothstep(0.06, 0.0, lat) * near) + vec3(1.0, 0.9, 0.7) * 0.06 * sin(uTime * 0.8 - rd * 2.0);
        col = mix(col, gold, road);
        col = mix(col, vec3(1.25, 1.05, 0.72), rim * road * mix(0.4, 0.9, near));""",
"""        vec3 F0 = vec3(1.0, 0.74, 0.3);                                         // the colour of gold itself
        vec2 gc = floor(p * 3.2); vec2 gh = hash2(gc) - 0.5;                      // finely hammered: each little dent its own tilt
        float across = rd / rwid;                                                 // 0 at the road's middle, 1 at its edge
        vec3 gN = normalize(vec3(gh.x * 0.22, 1.0, gh.y * 0.22));
        gN = normalize(gN + vec3(rr.x < rr.y ? sign(rq.x) : 0.0, 0.0, rr.x < rr.y ? 0.0 : sign(rq.y)) * 0.05 * across);   // crowned a little toward the middle
        vec3 gR = reflect(-V, gN);
        vec3 env = mix(vec3(1.0, 0.94, 0.82), vec3(0.5, 0.7, 1.2), smoothstep(-0.05, 0.7, gR.y));
        float gF = pow(1.0 - max(dot(gN, V), 0.0), 5.0);
        vec3 gFres = F0 + (vec3(1.0) - F0) * gF;
        vec3 gold = F0 * 0.34 + gFres * env * 0.62;                               // metal: its colour is what it mirrors, tinted gold
        gold *= 0.92 + 0.12 * smoothstep(0.06, 0.0, lat) * near;                  // the lattice chased into it
        float spec = pow(max(dot(gR, LB), 0.0), 40.0) * 0.9 + pow(max(dot(gR, LS), 0.0), 60.0) * 0.5;
        gold += gFres * spec * 0.75;
        // glints: here and there a dent catches the light and flashes, changing as you move
        float gk = hash(gc + 7.3);
        float glint = step(0.86, gk) * pow(max(dot(gR, normalize(LB + vec3(gh.x, 0.0, gh.y) * 0.6)), 0.0), 260.0);
        float tw = 0.6 + 0.4 * sin(uTime * 3.0 + gk * 50.0);
        gold += vec3(1.0, 0.92, 0.7) * glint * tw * 2.4 * near;
        gold += vec3(1.0, 0.88, 0.55) * step(0.992, hash(floor(p * 9.0) + floor(uTime * 2.0))) * 0.9 * near;   // tiny sparkles in the metal
        gold *= 0.9 + 0.1 * smoothstep(1.0, 0.6, across);                         // the edges a touch deeper
        col = mix(col, gold, road);
        col = mix(col, vec3(1.3, 1.08, 0.72), rim * road * mix(0.4, 0.9, near));""")
open(p,'w',encoding='utf-8').write(s); print('ok')
