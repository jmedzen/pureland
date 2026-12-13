p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# ---- pillars: seen as gold through the crystal (laid over it), not added on top as a pale tint
rep("vec3 under = vec3(0.06, 0.05, 0.03);                            // the clear depth between the pillars",
    "vec3 under = vec3(0.0); float uA = 0.0;                         // a pillar's colour, and how much of it shows")
rep("""            under = mix(under, pc, 0.92 * fade);
            under += jc * 0.12 * fade;                                      // 映琉璃地: the jewels' light rises into the ground""",
"""            under = pc + jc * 0.1;                                          // 映琉璃地: the jewels' light rises into the ground
            uA = 0.9 * fade;""")
rep("""        under *= 0.35 + 0.65 * near;
        under = under * mix(vec3(1.0), jewel * 1.6, 0.15) * smoothstep(0.12, 0.6, V.y);                // seen through coloured crystal, tinted by it""",
"""        uA *= (0.35 + 0.65 * near) * smoothstep(0.12, 0.6, V.y);         // at a low glance the face mirrors; looking down one sees in
        under *= mix(vec3(1.0), jewel * 1.4, 0.12);                       // a touch of the crystal's own colour""")
rep("vec3 col = jewel * (0.48 + 0.34 * heart) * mix(1.0, facetLum, calm) + under * 0.6;",
    "vec3 col = jewel * (0.48 + 0.34 * heart) * mix(1.0, facetLum, calm);\n        col = mix(col, under, uA * 0.45);")
# ---- gold road: polished metal, no lattice, no centre seam
a = s.index("        float lat = min(abs(fract((p.x + p.y) / 1.8) - 0.5)")
b = s.index("        gold *= 0.9 + 0.1 * smoothstep(1.0, 0.6, across);")
s = s[:a] + """        vec3 F0 = vec3(1.0, 0.62, 0.16);                                         // the colour of gold itself
        float across = rd / rwid;                                                 // 0 at the road's middle, 1 at its edge
        // the road is very gently crowned; the place across it runs smoothly through the middle, so there is no seam
        vec2 sx = vec2(mod(p.x + 24.0, 48.0) - 24.0, mod(p.y + 24.0, 48.0) - 24.0);
        vec2 crown = rr.x < rr.y ? vec2(sx.x / rwid, 0.0) : vec2(0.0, sx.y / rwid);
        vec2 bump = vec2(sin(p.x * 1.7 + p.y * 0.9), sin(p.y * 1.5 - p.x * 1.1)) * 0.006;
        vec3 gN = normalize(vec3(bump.x + crown.x * 0.05, 1.0, bump.y + crown.y * 0.05));
        vec3 gR = reflect(-V, gN);
        // what polished gold mirrors: the land low down, a blazing band of horizon light, then the blue sky
        vec3 env = mix(vec3(2.2, 1.9, 1.5), vec3(0.5, 0.62, 0.95), smoothstep(0.0, 0.35, gR.y));
        env = mix(env, vec3(0.42, 0.4, 0.38), smoothstep(0.0, -0.06, gR.y));
        // the Buddha's light mirrored in it: a long glare running toward you along the gold, as the sun on still water;
        // it moves as you move
        float az = atan(gR.x, -gR.z + 1e-7) - atan(LB.x, -LB.z + 1e-7);
        float el = asin(clamp(gR.y, -1.0, 1.0)) - asin(LB.y);
        env += vec3(1.0, 0.88, 0.6) * 3.0 * exp(-az * az / 0.004 - el * el / 0.06);
        env += vec3(1.0, 0.9, 0.7) * 0.6 * pow(max(dot(gR, LB), 0.0), 10.0);
        float gF = pow(clamp(1.0 - dot(gN, V), 0.0, 1.0), 5.0);
        vec3 gFres = F0 + (vec3(1.0) - F0) * gF * 0.5;
        vec3 gold = gFres * env;                                                  // metal: its colour is what it mirrors, tinted gold
        float spec = pow(max(dot(gR, LB), 0.0), 300.0) * 4.0 + pow(max(dot(gR, LS), 0.0), 200.0) * 1.5;
        gold += mix(F0, vec3(1.0), 0.5) * spec;
        // sparkle: many tiny points, each flashing as the angle to it changes, so the road glitters as you walk
        vec2 gq = p * 3.2, gcell = floor(gq); vec2 gh = hash2(gcell) - 0.5;
        float gdot = 1.0 - smoothstep(0.0, 0.09, length(fract(gq) - 0.5 - gh * 0.6));
        vec3 gn2 = normalize(vec3(gh.x * 1.4, 1.0, gh.y * 1.4));
        vec3 gRr = reflect(-V, gn2);
        float glint = step(0.5, hash(gcell + 7.3)) * gdot * (pow(max(dot(gRr, LB), 0.0), 30.0) + 0.8 * pow(max(dot(gRr, LS), 0.0), 40.0));
        gold += vec3(1.0, 0.95, 0.8) * glint * (0.6 + 0.4 * sin(uTime * 3.0 + gh.x * 40.0)) * 5.0 * near;
""" + s[b:]
rep("gold *= 0.9 + 0.1 * smoothstep(1.0, 0.6, across);", "gold *= 0.92 + 0.08 * smoothstep(1.0, 0.6, across);")
open(p,'w',encoding='utf-8').write(s); print('ok')
