p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# the screen brightens dark tones a lot, so colours must be laid down rich and deep to come out vivid
rep("vec3 jewel = pow(jewelOf(sh0), vec3(1.35));", "vec3 jewel = pow(jewelOf(sh0), vec3(2.0));")
rep("vec3 col = jewel * (0.5 + 0.24 * heart) + under * 0.42;", "vec3 col = jewel * (0.56 + 0.26 * heart) + under * 0.5;")
# pillars deeper below, slimmer, true gold against a deep clear depth
rep("vec3 under = vec3(1.0, 0.86, 0.62) * 0.2;                     // far below, all is light, 如億千日",
    "vec3 under = vec3(0.06, 0.05, 0.03);                            // the clear depth between the pillars")
rep("const float PR = 2.4;", "const float PR = 2.0;")
rep("const float H0 = 3.0;", "const float H0 = 9.0;")
rep("vec3 pc = vec3(1.0, 0.74, 0.34) * lit + vec3(1.0, 0.92, 0.7) * 0.4 * ridge;",
    "vec3 pc = vec3(1.0, 0.58, 0.14) * lit * 0.9 + vec3(1.0, 0.85, 0.5) * 0.5 * ridge;")
rep("pc = vec3(1.0, 0.74, 0.34) * (0.7 + 0.3 * smoothstep(0.55, 0.95, oR));", "pc = vec3(1.0, 0.58, 0.14) * (0.65 + 0.35 * smoothstep(0.55, 0.95, oR));")
rep("under = under * mix(vec3(1.0), jewel * 1.4, 0.6);", "under = under * mix(vec3(1.0), jewel * 1.6, 0.35);")
# gold: deeper colour, real darks in what it mirrors, a blazing horizon band
rep("vec3 F0 = vec3(1.0, 0.66, 0.2);", "vec3 F0 = vec3(1.0, 0.56, 0.12);")
rep("""        vec3 env = gR.y < 0.07 ? mix(vec3(0.5, 0.46, 0.42), vec3(1.6, 1.4, 1.1), smoothstep(-0.02, 0.07, gR.y))
                               : mix(vec3(1.6, 1.4, 1.1), vec3(0.32, 0.42, 0.78), smoothstep(0.07, 0.45, gR.y));""",
"""        vec3 env = gR.y < 0.07 ? mix(vec3(0.34, 0.3, 0.26), vec3(1.9, 1.65, 1.3), smoothstep(-0.02, 0.07, gR.y))
                               : mix(vec3(1.9, 1.65, 1.3), vec3(0.2, 0.26, 0.48), smoothstep(0.07, 0.4, gR.y));""")
rep("env += vec3(1.0, 0.9, 0.7) * 0.5 * pow(max(dot(gR, LB), 0.0), 6.0);", "env += vec3(1.0, 0.9, 0.7) * 0.8 * pow(max(dot(gR, LB), 0.0), 14.0);")
rep("col += vec3(1.0, 0.8, 0.45) * 0.1 * (1.0 - smoothstep(rwid, rwid + 1.6, rd));", "col += vec3(1.0, 0.8, 0.45) * 0.1 * (1.0 - smoothstep(rwid, rwid + 1.6, rd)) * (1.0 - road);")
open(p,'w',encoding='utf-8').write(s); print('ok')
