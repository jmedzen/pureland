# r331+: Buddha refinements, applied by build.py as replacements on the r320 base
REP = []
REP.append(("const BUDDHA_COL = { robe: '#f6a26c', face: '#fbbf52', hair: '#6688e4', orn: '#fff0c8', skin: '#fbbf52',", "const BUDDHA_COL = { robe: '#c83440', face: '#ffcc66', hair: '#6688e4', orn: '#fff0c8', skin: '#ffc862',"))
# deeper, richer cloth tone: lit planes warm toward rose-gold, the turned planes toward a clear crimson (never dark)
REP.append(("vec3 tone = mix(uKasaya > 0.5 ? vec3(0.93, 0.84, 0.84) : vec3(0.8, 0.6, 0.62), vec3(1.07, 1.03, 0.9), lk);",
            "vec3 tone = mix(uKasaya > 0.5 ? vec3(0.66, 0.47, 0.6) : vec3(0.8, 0.6, 0.62), uKasaya > 0.5 ? vec3(1.14, 1.06, 0.9) : vec3(1.07, 1.03, 0.9), lk);"))
# 田相 in gold thread over the whole 袈裟 (it was switched off on the one-piece body)
REP.append(("""              col += clothW * uKasaya * (base * vec3(1.0, 0.86, 0.72) * 0.1 + mix(base, vec3(1.0, 0.94, 0.8), 0.55) * pow(1.0 - ndv, 2.2) * 0.3);""",
"""              col += clothW * uKasaya * (base * vec3(1.0, 0.86, 0.72) * 0.1 + mix(base, vec3(1.0, 0.94, 0.8), 0.55) * pow(1.0 - ndv, 2.2) * 0.3);
              if (uKasaya > 0.5) {
                // 割截衣: the robe of a Buddha is sewn of fields like paddies seen from a hill, its seams laid with gold thread.
                // On the upright cloth the columns run down; on the lap they run across the knees. Not on the inner robe between the two edges.
                vec3 Qk = vec3(L.x / 0.94, L.y, L.z);
                float inK = step(0.0, Qk.z) * step(abs(Qk.x), 0.032 + 0.072 * pow(clamp((Qk.y - 0.36) / 0.30, 0.0, 1.0), 1.2)) * step(0.355, Qk.y);
                float flatK = smoothstep(0.5, 0.85, abs(nf.y));
                vec2 gk = mix(vec2(L.x / 0.13 + 0.37, L.y / 0.3), vec2(L.x / 0.13 + 0.37, L.z / 0.3 + 0.5), flatK);
                vec3 kk = kasa(gk);
                float seam = kk.x * clothW * (1.0 - inK) * smoothstep(0.66, 0.62, L.y);
                col = mix(col, col * 0.9 + vec3(1.0, 0.8, 0.46) * 0.16, seam * 0.22);
                col += vec3(1.0, 0.9, 0.62) * kk.y * 0.02 * clothW * (1.0 - inK);   // the raised ridge beside each seam catches a little light
                col *= 1.0 + 0.035 * kk.z * clothW * (1.0 - inK);                    // each field a breath apart in tone
              }""" ))
# silk takes the light as a broader, brighter sheen
REP.append(("lit += clothW * (mix(base, vec3(1.0, 0.86, 0.72), 0.3) * silk * 0.16 + mix(base, vec3(1.0, 0.8, 0.7), 0.45) * rim * 0.24);",
            "lit += clothW * (mix(base, vec3(1.0, 0.88, 0.76), 0.38) * silk * 0.24 + mix(base, vec3(1.0, 0.82, 0.74), 0.45) * rim * 0.26);"))
# 閻浮檀金: the bare body as polished gold that glows, so it reads as a real gilded form: the sky caught on its upper planes,
# the warm ground below, a clear bright highlight that moves over the forms as one walks round
REP.append(("col = mix(col, col * vec3(1.03, 0.97, 0.88) + base * 0.04, 0.5 * skinW);",
"""col = mix(col, col * vec3(1.03, 0.97, 0.88) + base * 0.04, 0.5 * skinW);
          if (skinW > 0.0 && uKasaya > 0.5) {
            vec3 Rg = reflect(-Vv, nf);
            vec3 envG = mix(vec3(1.0, 0.8, 0.52), vec3(1.0, 0.97, 0.9), smoothstep(-0.35, 0.55, Rg.y));
            envG = mix(envG, vec3(0.86, 0.93, 1.0), 0.25 * smoothstep(0.3, 0.9, Rg.y));
            float Fg = 0.5 + 0.5 * pow(1.0 - ndv, 3.0), hl = pow(max(dot(Rg, Lk), 0.0), 70.0), hl2 = pow(max(dot(Rg, Lk), 0.0), 9.0);
            vec3 goldRef = base * vec3(1.05, 0.97, 0.82) * envG * 1.08;
            col = mix(col, goldRef, 0.4 * Fg * skinW);
            col += vec3(1.0, 0.95, 0.84) * (hl * 0.55 + hl2 * 0.08) * skinW;
          }"""))
# the hands re-sculpted (bl/hands2.py): fuller fingers and palms, the thumbs in a softer, fuller arc
import re as _re
_base = open('/root/pl/base.html').read()
_old = _re.search(r'^const HAND_SCULPT = .*$', _base, _re.M).group(0)
_m, _d = open('/root/pl/bl/h3.b64').read().split('\n', 1)
REP.append((_old, 'const HAND_SCULPT = ' + _m[:-1] + ',"d":"' + _d.strip() + '"};'))
# the 袈裟 folds carry more weight: a deeper turn into crimson in the hollows (still never dark)
REP.append(("""              col *= mix(vec3(1.0), tone, 0.6 * clothW);
              col *= 1.0 - 0.16 * bao * clothW;""", """              col *= mix(vec3(1.0), tone, (0.6 + 0.16 * uKasaya) * clothW);
              col *= 1.0 - (0.16 + 0.08 * uKasaya) * bao * clothW;"""))
# less flat inner glow laid evenly over the 袈裟, so its folds and the weight of the cloth show (the edges still glow)
REP.append(("col += base * vec3(1.0, 0.8, 0.5) * (0.1 + 0.32 * pow(1.0 - ndv, 2.0)) + mix(base, vec3(1.0, 0.86, 0.62), 0.55) * pow(ndv, 2.0) * 0.14;",
            "col += base * vec3(1.0, 0.8, 0.5) * (0.04 + 0.34 * pow(1.0 - ndv, 2.0)) + mix(base, vec3(1.0, 0.86, 0.62), 0.55) * pow(ndv, 4.0) * pow(max(dot(nf, Lk), 0.0), 1.5) * 0.2;"))
# the face and neck keep more of their form: the planes turned from the light settle into warm amber, so brow, cheek and jaw read
REP.append(("col *= mix(vec3(1.0), mix(vec3(0.76, 0.54, 0.34), vec3(1.2, 1.12, 0.98), k2), (is(p, 1.0) || is(p, 4.0) ? 0.45 : 0.8) * skinW);",
            "col *= mix(vec3(1.0), mix(vec3(0.76, 0.54, 0.34), vec3(1.2, 1.12, 0.98), k2), (is(p, 1.0) ? 0.66 : is(p, 4.0) ? 0.45 : 0.8) * skinW);"))
# the luminous floor under the shaded side of the face and body sits a little lower, so the turning of brow, cheek and jaw shows (still warm, never dull)
REP.append(("col = max(col, base * vec3(0.92, 0.66, 0.4) * (0.62 + 0.2 * vAO.x) * skinW + col * (1.0 - skinW));",
            "col = max(col, base * vec3(0.92, 0.66, 0.4) * ((uKasaya > 0.5 ? 0.5 : 0.62) + 0.2 * vAO.x) * skinW + col * (1.0 - skinW));"))
REP.append(("col += scat * term * 0.55 * skinW;", "col += scat * term * (uKasaya > 0.5 && is(p, 1.0) ? 0.34 : 0.55) * skinW;"))
# 閻浮檀金: the gold of the face, hands and bare chest follows a gilt ramp by brightness, deep warm amber in the turned planes,
# a clear gold in the middle tones and a pale white-gold where it faces the light, instead of one flat clipped orange
REP.append(("          col = mix(col, applyFog(col), 0.45);     // the light of the bodies",
"""          if (uKasaya > 0.5) {
            float skG = (is(p, 1.0) || is(p, 4.0)) ? 1.0 : (p > 5.5 && p < 6.5) ? clamp(gold / 0.72, 0.0, 1.0) : 0.0;
            if (skG > 0.0) {
              float gl = dot(col, vec3(0.3, 0.55, 0.15));
              if (is(p, 1.0)) {
                // the carved lines of the face, seen even in flat front light: the lid crease under the brow, the closed line of the
                // downcast eyes, the mouth, the nostrils and the soft hollow under the lower lip settle into warm amber
                float ax = abs(L.x), ex = exp(-pow((ax - 0.033) / 0.018, 4.0));
                float cav = 0.5 * exp(-pow((L.y - 0.7795) / 0.0022, 2.0)) * ex
                          + 0.85 * exp(-pow((L.y - 0.7705 + 0.0035 * pow((ax - 0.033) / 0.02, 2.0)) / 0.0011, 2.0)) * exp(-pow((ax - 0.033) / 0.0185, 6.0))
                          + 0.5 * exp(-pow((L.y - 0.7280 - 0.0012 * pow(L.x / 0.033, 2.0)) / 0.001, 2.0)) * exp(-pow(L.x / 0.033, 4.0))
                          + 0.6 * exp(-pow((ax - 0.0095) / 0.004, 2.0) - pow((L.y - 0.7425) / 0.0022, 2.0))
                          + 0.35 * exp(-pow((L.y - 0.7172) / 0.0028, 2.0) - pow(L.x / 0.02, 2.0));
                // and the ridges catch a little more light: the bridge of the nose and the long brows
                float rid = exp(-pow(L.x / 0.0045, 2.0)) * smoothstep(0.752, 0.762, L.y) * smoothstep(0.802, 0.792, L.y)
                          + 0.6 * exp(-pow((L.y - 0.7865 - 0.0045 * exp(-pow((ax - 0.03) / 0.022, 2.0))) / 0.0026, 2.0)) * smoothstep(0.006, 0.014, ax) * smoothstep(0.066, 0.054, ax);
                gl *= (1.0 - uGilt2.x * clamp(cav, 0.0, 1.0)) * (1.0 + uGilt2.y * rid);
              }
              vec3 gA = vec3(0.56, 0.27, 0.06), gB = vec3(0.96, 0.69, 0.24), gC = vec3(1.04, 0.91, 0.62);
              vec3 gr = gl < uGilt.y ? mix(gA, gB, smoothstep(uGilt.x, uGilt.y, gl)) : mix(gB, gC, smoothstep(uGilt.y, uGilt.z, gl));
              col = mix(col, gr * (1.0 + 0.1 * (1.0 - urna)), uGilt.w * skG * (1.0 - urna));
            }
            // 赤色袈裟: the red silk by brightness too, a deep crimson in the folds, a clear red in the body of the cloth,
            // a warm coral sheen where it turns to the light, so the cloth has weight instead of one flat clipped red
            float rbW = (is(p, 0.0) || is(p, 7.0) || is(p, 8.0)) ? 1.0 : (p > 5.5 && p < 6.5) ? clamp(1.0 - gold / 0.72, 0.0, 1.0) : 0.0;
            if (rbW > 0.0) {
              rbW *= smoothstep(0.35, 0.65, (col.r - max(col.g, col.b)) / (col.r + 1e-3));   // only the red cloth, not the inner robe's own colours
              float rl = dot(col, vec3(0.5, 0.35, 0.15));
              // the silk hangs in soft folds of its own weight: long falls from the shoulders down the back and sides,
              // shallow curved folds across the lap; the turned side of each fold settles deeper, its crest catches the light
              {
                float up = smoothstep(0.62, 0.3, abs(nf.y));
                float fx = L.x * 58.0 + 2.6 * sin(L.y * 7.0 + L.x * 3.0) + 1.4 * sin(L.z * 11.0);
                float fv = sin(fx) * 0.6 + sin(fx * 0.47 + 1.7 + L.y * 5.0) * 0.4;
                float lapR = length(vec2(L.x * 1.0, (L.z - 0.16) * 1.6));
                float fh = sin(lapR * 46.0 + 1.5 * sin(L.x * 9.0)) * 0.7 + sin(lapR * 21.0 - L.x * 6.0) * 0.3;
                float fold = mix(fh, fv, up) * smoothstep(0.72, 0.6, L.y);
                // across the back the 通肩 robe hangs in long shallow U-shaped folds from shoulder to shoulder, deepening toward the seat,
                // with a few straight falls at the sides; the shoulders take more light, the small of the back settles into deep crimson
                float bk = smoothstep(0.0, -0.07, L.z) * up;
                float us = L.y - 5.5 * L.x * L.x;
                float fu = sin(us * 62.0 + 1.8 * sin(L.x * 13.0)) * 0.65 + sin(us * 29.0 + 0.7) * 0.35;
                fu = 0.3 - 1.25 * pow(0.5 - 0.5 * fu, 3.0);   // broad lit swells of cloth between narrow turned creases
                float fb = mix(fu, fv, smoothstep(0.08, 0.15, abs(L.x)));
                fold = mix(fold, fb * smoothstep(0.7, 0.62, L.y), bk);
                rl *= 1.0 + uRed.w * mix(0.3, 1.6, bk) * fold;
                rl *= 1.0 + bk * (0.22 * smoothstep(0.45, 0.62, L.y) - 0.1 * smoothstep(0.45, 0.32, L.y));
              }
              vec3 rA = vec3(0.36, 0.035, 0.07), rB = vec3(0.78, 0.075, 0.09), rC = vec3(1.0, 0.36, 0.26);
              vec3 rr2 = rl < uRed.y ? mix(rA, rB, smoothstep(uRed.x, uRed.y, rl)) : mix(rB, rC, smoothstep(uRed.y, uRed.z, rl));
              col = mix(col, rr2, uRed.w * rbW);
            }
          }
          col = mix(col, applyFog(col), 0.45);     // the light of the bodies"""))
REP.append(("uniform float uLumen; varying vec2 vAO;", "uniform float uLumen; uniform vec4 uGilt; uniform vec4 uGilt2; uniform vec4 uRed; varying vec2 vAO;"))
REP.append(("uLumen: { value: lumen } },", "uLumen: { value: lumen }, uGilt: { value: new THREE.Vector4(...(window.__GILT || [0.3, 0.6, 1.0, 0.86])) }, uGilt2: { value: new THREE.Vector4(...(window.__GILT2 || [0.42, 0.08, 0, 0])) }, uRed: { value: new THREE.Vector4(...(window.__RED || [0.3, 0.46, 0.72, 0.85])) } },"))
# ---- colour: places that still read pale ----
# 百寶色 on the throne lotus petals: clearer jewel colours (still warm and of one family, none harsh)
REP.append(("const HUNDRED = ['#ffc24a', '#ff8fa8', '#ffd9a0', '#ff9f7a', '#ffe7c2', '#f7a8c8', '#ffcf7a', '#d9b8ff'];",
            "const HUNDRED = ['#ffb428', '#ff6f96', '#ffbc62', '#ff7c58', '#ffc47e', '#f27cbc', '#ffae3c', '#b994ff'];"))
# the lower part of every lotus petal: less cream, more of the petal's own colour carried down toward the gold base
REP.append(("vec3 c0 = vec3(0.96, 0.7, 0.28), c1 = vec3(1.0, 0.93, 0.66), c2 = mix(vec3(1.0, 0.95, 0.86), pk, 0.3);",
            "vec3 c0 = vec3(0.96, 0.66, 0.22), c1 = vec3(1.0, 0.86, 0.52), c2 = mix(vec3(1.0, 0.9, 0.78), pk, 0.5);"))
# the 寶蓋 over the Buddha: its jewel colours were washed toward white; clearer gems, a richer gold, the gold roof less see-through
REP.append(("return k < 1.0 ? vec3(1.0, 0.78, 0.36) : k < 2.0 ? vec3(0.55, 0.75, 1.0) : k < 3.0 ? vec3(1.0, 0.56, 0.68) : k < 4.0 ? vec3(0.5, 0.92, 0.82) : k < 5.0 ? vec3(0.78, 0.62, 1.0) : k < 6.0 ? vec3(0.62, 0.9, 1.0) : vec3(1.0, 0.7, 0.5); }",
            "return k < 1.0 ? vec3(1.0, 0.72, 0.26) : k < 2.0 ? vec3(0.42, 0.64, 1.0) : k < 3.0 ? vec3(1.0, 0.44, 0.6) : k < 4.0 ? vec3(0.36, 0.88, 0.74) : k < 5.0 ? vec3(0.68, 0.5, 1.0) : k < 6.0 ? vec3(0.46, 0.84, 1.0) : vec3(1.0, 0.6, 0.38); }"))
REP.append(("""          vec3 gold = vec3(1.0, 0.76, 0.36);
          vec3 col; float a;""", """          vec3 gold = vec3(1.0, 0.7, 0.26);
          vec3 col; float a;"""))
REP.append(("vec3 pt = mix(gold, jewel(floor(A * 32.0) * 3.0), 0.32);", "vec3 pt = mix(gold, jewel(floor(A * 32.0) * 3.0), 0.42);"))
REP.append(("a = 0.42 + 0.1 * edge + rim * 0.25;", "a = 0.52 + 0.1 * edge + rim * 0.25;"))
REP.append(("col = mix(jewel(k), vec3(1.0), 0.18) * (0.78 + 0.22 * fold);", "col = mix(jewel(k), vec3(1.0), 0.08) * (0.8 + 0.22 * fold);"))
# 螺髮: fewer, larger, rounder snail-shell curls, as in the classic images, so from behind they read as carved curls, not a knit cap
REP.append(("const curls = [], cr = 0.0084, N = 530, ga = Math.PI * (3 - Math.sqrt(5));", "const curls = [], cr = 0.0104, N = 346, ga = Math.PI * (3 - Math.sqrt(5));"))
REP.append(("          g.scale(1.06, 0.74, 1.06);", "          g.scale(1.04, 0.92, 1.04);"))
REP.append(("place(0, 0.885, -0.01, 0.0525, 0.0505, 0.0525, 142, 0.852);", "place(0, 0.885, -0.01, 0.0525, 0.0505, 0.0525, 94, 0.852);"))
# (a re-sculpted face from bl/face3.py was tried at r345 and dropped: wider and boxier than the page's own face, and the painted eyes no longer sat on it)
# the gold roads mirror a horizon of warm gold light rather than near-white, so the gold keeps its colour at a glance
REP.append(("vec3 env = mix(vec3(1.8, 1.5, 1.08), vec3(0.26, 0.34, 0.56), smoothstep(0.0, 0.16, gR.y));",
            "vec3 env = mix(vec3(1.8, 1.38, 0.8), vec3(0.26, 0.34, 0.56), smoothstep(0.0, 0.16, gR.y));"))
# r352: the page's own face refined in place (not replaced): long crescent brows rising from the nose root, the hollow under the brow,
# full heavy lids of the downcast gaze with the hard ring under each eye softened away, a cleaner bridge, fuller cheeks and forehead,
# a cupid's bow and soft groove over fuller lips, calm deeper corners, a round chin (fr/sculpt.py)
_fo = _re.search(r'const FACE_SCULPT = \{.*?\};', _base).group(0)
REP.append((_fo, 'const FACE_SCULPT = ' + open('/root/pl/code/face_r351.json').read().strip() + ';'))
# r366: the lotus petals read less like paper: a fuller rounded body across each petal, clearer veins, and a thin bright margin
# where the light comes through the edge of the petal, as in a real lotus held to the light
REP.append(("        col = mix(col, mix(col, vec3(1.0, 0.97, 0.9), 0.5), 0.22 * vein + 0.3 * rib);",
"""        col = mix(col, mix(col, vec3(1.0, 0.97, 0.9), 0.5), 0.3 * vein + 0.34 * rib);
        col *= 0.88 + 0.16 * cos(x * 3.14159 * 1.7);
        col = mix(col, mix(pk, vec3(1.0, 0.95, 0.9), 0.45) * 1.08, smoothstep(0.41, 0.5, abs(x)) * smoothstep(0.12, 0.4, s) * 0.55);"""))
