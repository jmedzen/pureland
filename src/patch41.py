p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# pillars: walk the grid cell by cell along the view ray, so every pillar the ray passes is found
a = s.index("        float stepD = pl > 0.02 ? 4.5 / pl : 200.0;")
b = s.index("        under *= 0.35 + 0.65 * near;")
s = s[:a] + """        const float PR = 2.0, H0 = 9.0, SP = 14.0;
        vec2 L2 = normalize(vec2(0.15, -1.0));
        vec2 g0 = (p + pv * H0) / SP + 0.5, cell = floor(g0);
        vec2 dir = pv / SP;
        vec2 stp = vec2(dir.x >= 0.0 ? 1.0 : -1.0, dir.y >= 0.0 ? 1.0 : -1.0);
        vec2 tDel = vec2(abs(dir.x) > 1e-5 ? 1.0 / abs(dir.x) : 1e9, abs(dir.y) > 1e-5 ? 1.0 / abs(dir.y) : 1e9);
        vec2 tMx = vec2(abs(dir.x) > 1e-5 ? (cell.x + max(stp.x, 0.0) - g0.x) / dir.x : 1e9,
                        abs(dir.y) > 1e-5 ? (cell.y + max(stp.y, 0.0) - g0.y) / dir.y : 1e9);
        for (int k = 0; k < ${LOW ? 7 : 14}; k++) {
          vec2 c = cell * SP;
          vec2 oc = p + pv * H0 - c;
          float B = dot(oc, pv), Cc = dot(oc, oc) - PR * PR, disc = B * B - pA * Cc;
          float tH = -1.0;
          if (Cc < 0.0) tH = 0.0; else if (disc >= 0.0 && pA > 1e-6) tH = (-B - sqrt(disc)) / pA;
          if (tH >= 0.0) {
            vec2 hp = p + pv * (tH + H0) - c;
            float ang = atan(hp.y, hp.x + 1e-4), fu = ang / 0.7854;
            float fa = floor(fu + 0.5) * 0.7854; vec2 fn = vec2(cos(fa), sin(fa));
            float ridge = smoothstep(0.4, 0.5, abs(fract(fu) - 0.5));          // 八楞 edges
            float lit = 0.5 + 0.5 * max(dot(fn, L2), 0.0) + 0.15 * max(dot(fn, -L2), 0.0);
            vec3 pc = vec3(1.0, 0.58, 0.14) * lit * 0.9 + vec3(1.0, 0.85, 0.5) * 0.5 * ridge;
            // rings of jewels every few paces down, each ring its own jewel, a thousand lights in each
            float bf = tH / 5.0 + hash(c) * 0.7, bi = floor(bf), bw = min(fract(bf), 1.0 - fract(bf));
            float band = 1.0 - smoothstep(0.05, 0.14, bw);
            float dots = smoothstep(0.34, 0.1, abs(fract(ang / 6.2832 * 24.0) - 0.5));
            vec3 jc = jewelOf(hash(c + bi * 1.31));
            pc = mix(pc, jc * 1.5 + 0.2, band * mix(0.45, 1.0, dots));
            if (Cc < 0.0) { float oR = octa(hp / PR * 1.08);
              pc = vec3(1.0, 0.58, 0.14) * (0.65 + 0.35 * smoothstep(0.55, 0.95, oR));
              pc = mix(pc, jc * 1.6 + 0.25, 1.0 - smoothstep(0.2, 0.3, oR)); }   // the capital from above: a gold octagon holding one great jewel
            float fade = exp(-tH * 0.03);
            under = mix(under, pc, 0.92 * fade);
            under += jc * 0.12 * fade;                                      // 映琉璃地: the jewels' light rises into the ground
            break;
          }
          if (tMx.x < tMx.y) { if (tMx.x > 110.0) break; tMx.x += tDel.x; cell.x += stp.x; }
          else { if (tMx.y > 110.0) break; tMx.y += tDel.y; cell.y += stp.y; }
        }
""" + s[b:]
# crystal: each facet its own brightness like a cut gem, and a second, deeper layer of facets seen faintly through the first
rep("""        vec3 col = jewel * (0.56 + 0.26 * heart) + under * 0.5;""",
"""        float facetLum = 0.84 + 0.32 * hash(vec2(hs * 13.0, hs * 71.0));
        vec2 vr2 = voro((p + pv * 2.6) / (fs * 0.8) + sec * 3.7 + 11.0);
        float inner = (1.0 - smoothstep(0.03, 0.12, vr2.x)) * near;      // the inner cleavage of the crystal, a little below its face
        vec3 col = jewel * (0.48 + 0.34 * heart) * mix(1.0, facetLum, calm) + under * 0.5;
        col += mix(jewel, vec3(1.0), 0.6) * inner * 0.1;""")
# move 'calm' above its first use
rep("""        float calm = 1.0 - smoothstep(60.0, 200.0, vDepth);                   // far off the facets merge into one calm light
""", "")
rep("""        // each facet lit from within, brightest at its heart, tilted a little its own way""",
"""        float calm = 1.0 - smoothstep(60.0, 200.0, vDepth);                   // far off the facets merge into one calm light
        // each facet lit from within, brightest at its heart, tilted a little its own way""")
# gold: gentler ripples, a brighter sky in it, so it is never dirty
rep("* 0.035;\n        vec2 crown", "* 0.018;\n        vec2 crown")
rep("vec3(0.2, 0.26, 0.48), smoothstep(0.07, 0.4, gR.y));", "vec3(0.46, 0.46, 0.6), smoothstep(0.07, 0.5, gR.y));")
rep("vec3 env = gR.y < 0.07 ? mix(vec3(0.34, 0.3, 0.26),", "vec3 env = gR.y < 0.07 ? mix(vec3(0.5, 0.44, 0.38),")
open(p,'w',encoding='utf-8').write(s); print('ok')
