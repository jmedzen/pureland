p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# deeper, clearer jewel colour (less milky)
rep("""        vec3 jewel = jewelOf(sh0);
""", """        vec3 jewel = pow(jewelOf(sh0), vec3(1.35));
""")
rep("""        jewel = mix(jewel, vec3(1.0, 0.86, 0.62), 0.32 * smoothstep(40.0, 160.0, vDepth));""",
    """        jewel = mix(jewel, vec3(1.0, 0.86, 0.62), 0.16 * smoothstep(40.0, 160.0, vDepth));""")
# pillar tops sit a few paces below the surface; the capital is a gold octagon holding one jewel
rep("""          vec2 oc = p - c;
          float B = dot(oc, pv), Cc = dot(oc, oc) - PR * PR, disc = B * B - pA * Cc;
          if (disc < 0.0) continue;
          float tH = Cc < 0.0 ? 0.0 : (pA > 1e-5 ? (-B - sqrt(disc)) / pA : -1.0);
          if (tH < 0.0 || tH > D + stepD) continue;""",
"""          const float H0 = 3.0;
          vec2 oc = p + pv * H0 - c;
          float B = dot(oc, pv), Cc = dot(oc, oc) - PR * PR, disc = B * B - pA * Cc;
          if (disc < 0.0) continue;
          float tH = Cc < 0.0 ? 0.0 : (pA > 1e-5 ? (-B - sqrt(disc)) / pA : -1.0);
          if (tH < 0.0 || tH + H0 > D + stepD + H0) continue;
          tH += H0;""")
rep("""          if (Cc < 0.0) { float rr2 = length(hp) / PR; pc = vec3(1.0, 0.8, 0.42) * (0.75 + 0.25 * sin(rr2 * 18.0)) + jc * 0.4 * smoothstep(0.75, 0.95, rr2); }   // the capital, seen from right above""",
"""          if (Cc < 0.0) { float oR = octa(hp / PR * 1.08);
            pc = vec3(1.0, 0.74, 0.34) * (0.7 + 0.3 * smoothstep(0.55, 0.95, oR));
            pc = mix(pc, jc * 1.6 + 0.25, 1.0 - smoothstep(0.2, 0.3, oR)); }   // the capital from above: a gold octagon holding one great jewel""")
rep("""        under *= 0.35 + 0.65 * near;""", """        under *= 0.35 + 0.65 * near;
        under = under * mix(vec3(1.0), jewel * 1.4, 0.6);                // seen through coloured crystal, tinted by it""")
rep("""        vec3 col = jewel * (0.56 + 0.22 * heart) + under * mix(vec3(1.0), jewel * 1.3, 0.45) * 0.5;""",
    """        vec3 col = jewel * (0.5 + 0.24 * heart) + under * 0.42;""")
rep("""        col += mix(jewel, vec3(1.0), 0.5) * 0.07 * swell;""", """        col += mix(jewel, vec3(1.0), 0.3) * 0.05 * swell;""")
rep("""        col = mix(col, vec3(1.0, 0.95, 0.86) * 0.8, f * 0.18);""", """        col = mix(col, vec3(1.0, 0.95, 0.86) * 0.8, f * 0.1);""")
# polished gold: deep amber where it mirrors sky, blazing where it mirrors the bright horizon; fine ripples make the reflections waver
rep("""        vec3 F0 = vec3(1.0, 0.64, 0.17);""", """        vec3 F0 = vec3(1.0, 0.66, 0.2);""")
rep("""        vec2 bump = vec2(sin(p.x * 1.3 + p.y * 0.7) + 0.5 * sin(p.x * 3.1 - p.y * 2.3), sin(p.y * 1.1 - p.x * 0.9) + 0.5 * sin(p.y * 2.7 + p.x * 3.3)) * 0.085;""",
    """        vec2 bump = vec2(sin(p.x * 2.3 + p.y * 1.1) + 0.6 * sin(p.x * 5.1 - p.y * 3.7), sin(p.y * 2.1 - p.x * 1.3) + 0.6 * sin(p.y * 4.7 + p.x * 5.3)) * 0.035;""")
rep("""        vec3 env = gR.y < 0.06 ? mix(vec3(0.55, 0.5, 0.48), vec3(1.25, 1.08, 0.82), smoothstep(0.0, 0.06, gR.y))
                               : mix(vec3(1.25, 1.08, 0.82), vec3(0.3, 0.42, 0.85), smoothstep(0.06, 0.6, gR.y));""",
"""        vec3 env = gR.y < 0.07 ? mix(vec3(0.5, 0.46, 0.42), vec3(1.6, 1.4, 1.1), smoothstep(-0.02, 0.07, gR.y))
                               : mix(vec3(1.6, 1.4, 1.1), vec3(0.32, 0.42, 0.78), smoothstep(0.07, 0.45, gR.y));""")
rep("""        vec3 gFres = F0 + (vec3(1.0) - F0) * gF;
        vec3 gold = gFres * env * 0.9 + F0 * 0.06;""", """        vec3 gFres = F0 + (vec3(1.0) - F0) * gF * 0.45;
        vec3 gold = gFres * env + F0 * 0.05;""")
open(p,'w',encoding='utf-8').write(s); print('ok')
