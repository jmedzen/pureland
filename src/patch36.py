p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
a = s.index("        // look down into the crystal: stack the pillar sections at several depths along the view ray\n        vec2 pv")
b = s.index("        under *= near;", a) + len("        under *= near;")
s = s[:a] + """        // 下有金剛七寶金幢，擎琉璃地。其幢八方，八楞具足，一一方面百寶所成，一一寶珠有千光明:
        // look down through the crystal: endless octagonal pillars of gold stand far below, row on row, ringed with jewels that shine
        // up into the ground. March down the view ray, front to back.
        vec2 pv = -V.xz / max(V.y, 0.1);
        vec3 under = vec3(0.0); float T = 1.0;
        for (int k = 0; k < ${LOW ? 7 : 12}; k++) {
          float D = 0.8 + float(k) * float(k) * 0.32 + float(k) * 1.1;          // denser near the surface, reaching far down
          vec2 u = p + pv * D;
          vec2 cell = floor(u / 14.0 + 0.5), g = u - cell * 14.0;
          float od = octa(g);
          float rad = 2.3;
          float shaft = 1.0 - smoothstep(rad - 0.35, rad, od);
          float ang = atan(g.y, g.x), face = abs(fract(ang / 0.7854) - 0.5);    // 八楞: eight faces, an edge between each
          float ridge = smoothstep(0.38, 0.5, face);
          float fade = exp(-D * 0.055);
          // the gold of the pillar, its eight edges catching the light; bands of jewels every few paces down
          float band = smoothstep(0.1, 0.0, abs(fract(D / 4.2 + hash(cell) * 0.5) - 0.5) - 0.38);
          vec3 rainbow = 0.62 + 0.38 * cos(6.2832 * (ang / 6.2832 * 2.0 + hash(cell) + float(k) * 0.09 + vec3(0.0, 0.33, 0.67)));
          vec3 pc = vec3(1.0, 0.78, 0.42) * (0.55 + 0.5 * ridge) + vec3(1.0, 0.95, 0.8) * 0.3 * pow(1.0 - od / rad, 2.0);
          pc = mix(pc, rainbow * 1.6, band * 0.8);
          float a = shaft * 0.55;
          under += T * a * pc * fade;
          // 一一光明八萬四千色，映琉璃地: each jewel's light spreads around its pillar
          under += T * rainbow * 0.05 * band * (1.0 - smoothstep(rad, rad + 3.5, od)) * fade;
          T *= 1.0 - a;
        }
        // far below, all is light, 如億千日
        under += T * vec3(1.0, 0.86, 0.62) * 0.22;
        under *= 0.35 + 0.65 * near;""" + s[b:]
rep("""        vec3 col = jewel * (0.56 + 0.24 * heart) + under * 0.6;""",
"""        vec3 col = jewel * (0.4 + 0.22 * heart) + under * mix(vec3(1.0), jewel * 1.3, 0.35) * 0.78;   // 內外映徹: one sees through it""")
open(p,'w',encoding='utf-8').write(s); print('ok')
