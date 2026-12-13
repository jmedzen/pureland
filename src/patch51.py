p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# 1. sculpted light: a key light from above and in front, sky fill, the gold ground's warm bounce, a soft sheen
rep("""          float lam = 0.5 + 0.5 * max(dot(n, normalize(vec3(0.25, 0.75, 0.6))), 0.0);
          vec3 col = base * (0.3 + 0.78 * lam) * uGlow + mix(base, vec3(1.0, 0.92, 0.7), 0.3) * f * 0.7 + mix(base, vec3(1.0), 0.35) * glint * 0.7;""",
"""          // the body is light itself, yet it has form: lit from above and before, filled by the sky, warmed from the golden ground
          vec3 Vv = normalize(vViewDir), nf = gl_FrontFacing ? n : -n;
          vec3 Lk = normalize(vec3(0.3, 0.85, 0.5));
          float wrap = clamp((dot(nf, Lk) + 0.3) / 1.3, 0.0, 1.0);
          float skyF = 0.5 + 0.5 * nf.y, bounce = clamp(-nf.y, 0.0, 1.0);
          vec3 lit = base * (0.2 + 0.92 * wrap * wrap) + base * vec3(0.85, 0.95, 1.15) * skyF * 0.16 + base * vec3(1.0, 0.72, 0.36) * bounce * 0.3;
          float sheen = pow(max(dot(nf, normalize(Lk + Vv)), 0.0), 36.0);
          vec3 col = lit * uGlow + base * 0.1 + mix(base, vec3(1.0, 0.94, 0.8), 0.55) * sheen * 0.42
                   + mix(base, vec3(1.0, 0.92, 0.7), 0.3) * f * 0.45 + mix(base, vec3(1.0), 0.35) * glint * 0.5;""")
# 2. the 福田 seams of the 袈裟: fine and quiet, not a brick wall
rep("col = mix(col, vec3(1.35, 1.12, 0.6), clamp(trim, 0.0, 1.0) * 0.75);",
    "col = mix(col, vec3(1.25, 0.98, 0.55), clamp(trim, 0.0, 1.0) * (uKasaya > 0.5 && !is(p, 5.0) ? 0.22 : 0.6));")
# 3. colours from 觀經: the Buddha 閻浮檀金色 (deep red-gold), the robe a deeper flame-gold; bodhisattvas 紫金色, arms 紅蓮花色
rep("const BUDDHA_COL = { robe: '#ffab7c', face: '#ffc95e', hair: '#6c90ff', orn: '#fff0c8', skin: '#ffc95e', kasaya: 1, opacity: 0.82, spark: 1 };",
    "const BUDDHA_COL = { robe: '#f08a3e', face: '#ffbd52', hair: '#3f63d8', orn: '#fff0c8', skin: '#ffbd52', kasaya: 1, opacity: 0.86, spark: 1 };")
rep("const BODHI_COL = { robe: '#ffaccb', face: '#ffc48a', hair: '#92a8ff', orn: '#fff0c4', skin: '#ffb996', scarf: '#8fd2ff', opacity: 0.78 };",
    "const BODHI_COL = { robe: '#c98ee8', face: '#ffc46e', hair: '#4d6be0', orn: '#fff0c4', skin: '#ffb38e', scarf: '#9fd8ff', opacity: 0.84 };")
# 4. 圓光: a disc of soft radiance, deepest at the heart, no glass rim lines (no bubble)
rep("""          body += exp(-(((br - 0.98) / 0.014)*((br - 0.98) / 0.014))) * 0.7 + exp(-(((br - 0.86) / 0.012)*((br - 0.86) / 0.012))) * 0.32 + exp(-(((br - 0.72) / 0.01)*((br - 0.72) / 0.01))) * 0.18;
          body += pow(0.5 + 0.5 * cos(ba * 30.0 + uTime * 0.06), 8.0) * smoothstep(0.86, 0.9, br) * (1.0 - smoothstep(0.96, 0.98, br)) * 0.4;""",
"""          body = (1.0 - smoothstep(0.2, 1.05, br)) * 0.22 + exp(-(((br - 0.9) / 0.09)*((br - 0.9) / 0.09))) * 0.12;
          // the edge of the radiance is a soft fringe of flame-like light, never a hard line
          float fl = 0.5 + 0.5 * sin(ba * 23.0 + sin(ba * 9.0 + uTime * 0.2) * 1.5 + uTime * 0.1);
          body += fl * exp(-(((br - 0.97) / 0.06)*((br - 0.97) / 0.06))) * 0.1;""")
rep("""          head += exp(-(((hr - 0.205) / 0.008)*((hr - 0.205) / 0.008))) * 0.75 + exp(-(((hr - 0.15) / 0.006)*((hr - 0.15) / 0.006))) * 0.35;""",
"""          head += exp(-(((hr - 0.2) / 0.03)*((hr - 0.2) / 0.03))) * 0.22 + exp(-(((hr - 0.15) / 0.012)*((hr - 0.15) / 0.012))) * 0.12;""")
rep("""          vec3 col = uTint * k + jewel * (exp(-(((br - 0.92) / 0.035)*((br - 0.92) / 0.035))) + exp(-(((hr - 0.18) / 0.02)*((hr - 0.18) / 0.02)))) * 0.3;""",
"""          vec3 col = uTint * k + jewel * (exp(-(((br - 0.85) / 0.12)*((br - 0.85) / 0.12))) * 0.5 + exp(-(((hr - 0.18) / 0.04)*((hr - 0.18) / 0.04)))) * 0.12;""")
open(p,'w',encoding='utf-8').write(s); print('ok')
