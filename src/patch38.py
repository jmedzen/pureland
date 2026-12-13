p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# facets: one even size per field (a size that changes across the field stretched them)
rep("""        float fs = mix(7.5, 3.6, smoothstep(0.35, 0.95, fieldR));""", """        float fs = 4.2 + 3.0 * hash(sec + 5.3);""")
# pillars: real round-section shafts found by tracing the ray to the first pillar it meets
a = s.index("        vec2 pv = -V.xz / max(V.y, 0.1);")
b = s.index("        under *= 0.35 + 0.65 * near;")
s = s[:a] + """        vec2 pv = -V.xz / max(V.y, 0.08);
        float pA = dot(pv, pv), pl = sqrt(pA);
        vec3 under = vec3(1.0, 0.86, 0.62) * 0.2;                     // far below, all is light, 如億千日
        float stepD = pl > 0.02 ? 4.5 / pl : 200.0;
        const float PR = 2.4;
        vec2 L2 = normalize(vec2(0.15, -1.0));
        for (int k = 0; k < ${LOW ? 6 : 10}; k++) {
          float D = float(k) * stepD;
          if (D > 120.0) break;
          vec2 c = floor((p + pv * D) / 14.0 + 0.5) * 14.0;
          vec2 oc = p - c;
          float B = dot(oc, pv), Cc = dot(oc, oc) - PR * PR, disc = B * B - pA * Cc;
          if (disc < 0.0) continue;
          float tH = Cc < 0.0 ? 0.0 : (pA > 1e-5 ? (-B - sqrt(disc)) / pA : -1.0);
          if (tH < 0.0 || tH > D + stepD) continue;
          vec2 hp = p + pv * tH - c;
          float ang = atan(hp.y, hp.x), fu = ang / 0.7854;
          float fa = floor(fu + 0.5) * 0.7854; vec2 fn = vec2(cos(fa), sin(fa));
          float ridge = smoothstep(0.4, 0.5, abs(fract(fu) - 0.5));          // 八楞 edges
          float lit = 0.5 + 0.5 * max(dot(fn, L2), 0.0) + 0.15 * max(dot(fn, -L2), 0.0);
          vec3 pc = vec3(1.0, 0.74, 0.34) * lit + vec3(1.0, 0.92, 0.7) * 0.4 * ridge;
          // rings of jewels every few paces down, each ring its own jewel, a thousand lights in each
          float bf = tH / 5.0 + hash(c) * 0.7, bi = floor(bf), bw = min(fract(bf), 1.0 - fract(bf));
          float band = 1.0 - smoothstep(0.05, 0.14, bw);
          float dots = smoothstep(0.34, 0.1, abs(fract(ang / 6.2832 * 24.0) - 0.5));
          vec3 jc = jewelOf(hash(c + bi * 1.31));
          pc = mix(pc, jc * 1.5 + 0.2, band * mix(0.45, 1.0, dots));
          if (Cc < 0.0) { float rr2 = length(hp) / PR; pc = vec3(1.0, 0.8, 0.42) * (0.75 + 0.25 * sin(rr2 * 18.0)) + jc * 0.4 * smoothstep(0.75, 0.95, rr2); }   // the capital, seen from right above
          float fade = exp(-tH * 0.035);
          under = mix(under, pc, 0.92 * fade);
          under += jc * 0.12 * fade;                                      // 映琉璃地: the jewels' light rises into the ground
          break;
        }
""" + s[b:]
# gold: richer colour, rippling reflections like polished metal, a dark-light play
rep("""        vec3 F0 = vec3(1.0, 0.7, 0.24);""", """        vec3 F0 = vec3(1.0, 0.64, 0.17);""")
rep("""* 0.045;
        vec2 crown""", """* 0.085;
        vec2 crown""")
rep("""        vec3 env = mix(vec3(1.2, 1.04, 0.8), vec3(0.34, 0.46, 0.86), smoothstep(-0.05, 0.75, gR.y));""",
"""        // what the gold mirrors: the jewelled land and trees low down (darker), a band of bright horizon, the blue sky above
        vec3 env = gR.y < 0.06 ? mix(vec3(0.55, 0.5, 0.48), vec3(1.25, 1.08, 0.82), smoothstep(0.0, 0.06, gR.y))
                               : mix(vec3(1.25, 1.08, 0.82), vec3(0.3, 0.42, 0.85), smoothstep(0.06, 0.6, gR.y));""")
rep("""        vec3 gold = gFres * env * 0.95 + F0 * 0.1;""", """        vec3 gold = gFres * env * 0.9 + F0 * 0.06;""")
open(p,'w',encoding='utf-8').write(s); print('ok')
