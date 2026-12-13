p='pure-land/index.html'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
rep("float mark = 0.0, glint = 0.0, urna = 0.0, trim = 0.0, shade = 1.0, eyeM = 0.0, eyeW = 0.0;",
    "float mark = 0.0, glint = 0.0, urna = 0.0, trim = 0.0, shade = 1.0, eyeM = 0.0, eyeW = 0.0;\n          float gold = (is(p, 1.0) || is(p, 4.0)) ? 0.85 : is(p, 3.0) ? 1.0 : is(p, 2.0) ? 0.25 : 0.0;   // how much of the polished 閻浮檀金 shows")
rep("            base = mix(uFace, uRobe, cover);\n",
    "            base = mix(uFace, uRobe, cover); gold = 0.85 * (1.0 - cover);\n")
rep("""          col *= shade;
          col = mix(col, vec3(1.25, 0.98, 0.55), clamp(trim, 0.0, 1.0)""",
"""          col *= shade;
          // 身如閻浮檀金色: the golden body is polished like burnished gold, mirroring the bright land below and the clear sky above,
          // while the light within it glows through at the thin edges
          {
            vec3 R = reflect(-Vv, nf); float ry = R.y, raz = atan(R.x, R.z + 1e-6);
            float land = 0.5 + 0.5 * sin(raz * 2.0 + ry * 5.0) * sin(raz * 1.3 - ry * 3.0 + 0.8);
            vec3 env = mix(vec3(0.55, 0.47, 0.38), vec3(1.3, 1.08, 0.8), smoothstep(0.2, 0.8, land));
            env = mix(env, mix(vec3(1.4, 1.32, 1.2), vec3(0.7, 0.82, 1.2), smoothstep(0.05, 0.7, ry)), smoothstep(-0.03, 0.05, ry));
            env *= 1.0 - 0.35 * exp(-pow((ry - 0.02) / 0.04, 2.0));
            env = mix(vec3(dot(env, vec3(0.3, 0.55, 0.15))), env, 0.3);
            float sp = pow(max(dot(R, Lk), 0.0), 90.0) * 1.3 + pow(max(dot(R, Lk), 0.0), 14.0) * 0.15;
            vec3 metal = base * env * (0.62 + 0.38 * wrap) + mix(base, vec3(1.0, 0.96, 0.86), 0.55) * sp;
            col = mix(col, metal, gold * 0.5) + base * vec3(1.0, 0.8, 0.5) * pow(1.0 - ndv, 3.0) * 0.25 * gold;
          }
          col = mix(col, vec3(1.25, 0.98, 0.55), clamp(trim, 0.0, 1.0)""")
open(p,'w').write(s)
