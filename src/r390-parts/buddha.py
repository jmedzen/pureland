# r331+: Buddha refinements, applied by build.py as replacements on the r320 base
REP = []
REP.append(("const BUDDHA_COL = { robe: '#f6a26c', face: '#fbbf52', hair: '#6688e4', orn: '#fff0c8', skin: '#fbbf52',", "const BUDDHA_COL = { robe: '#cc5c30', face: '#ffcc66', hair: '#6688e4', orn: '#fff0c8', skin: '#ffc862',"))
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
                float cav = 0.3 * exp(-pow((L.y - 0.7800) / 0.0024, 2.0)) * ex
                          
                          + 0.6 * exp(-pow((L.y - 0.7227 - 0.0032 * pow(L.x / 0.019, 2.0) + 0.0007 * exp(-pow(L.x / 0.004, 2.0))) / 0.00095, 2.0)) * exp(-pow(L.x / 0.0195, 4.0))
                          + 0.5 * exp(-pow((ax - 0.0198) / 0.0022, 2.0) - pow((L.y - 0.7255) / 0.0022, 2.0))
                          + 0.22 * exp(-pow((L.y - 0.7262 - 0.0016 * pow((ax - 0.004) / 0.012, 2.0) - 0.0016 * smoothstep(0.014, 0.021, ax)) / 0.0006, 2.0)) * smoothstep(0.003, 0.006, ax) * smoothstep(0.024, 0.02, ax)
                          + 0.6 * exp(-pow((ax - 0.0101) / 0.004, 2.0) - pow((L.y - 0.736) / 0.0022, 2.0))
                          + 0.35 * exp(-pow((L.y - 0.7136) / 0.0028, 2.0) - pow(L.x / 0.02, 2.0));
                // and the ridges catch a little more light: the bridge of the nose and the long brows
                float rid = exp(-pow(L.x / 0.0045, 2.0)) * smoothstep(0.7456, 0.758, L.y) * smoothstep(0.803, 0.793, L.y)
                          + 0.6 * exp(-pow((L.y - 0.7875 - 0.004 * exp(-pow((ax - 0.032) / 0.02, 2.0)) + 0.006 * smoothstep(0.05, 0.07, ax)) / 0.0026, 2.0)) * smoothstep(0.006, 0.014, ax) * smoothstep(0.066, 0.054, ax);
                // the long narrow slit of the downcast eyes, rising a little toward the temples: the one dark line of the face
                float eyeL = exp(-pow((L.y - 0.7697 - 0.12 * (ax - 0.035) - 0.9 * (ax - 0.035) * (ax - 0.035)) / 0.0011, 2.0)) * exp(-pow((ax - 0.035) / 0.0195, 6.0))
                           + 0.35 * exp(-pow((L.y - 0.7712 - 0.12 * (ax - 0.035) - 0.9 * (ax - 0.035) * (ax - 0.035)) / 0.0016, 2.0)) * exp(-pow((ax - 0.035) / 0.018, 6.0));
                gl *= (1.0 - uGilt2.x * clamp(cav, 0.0, 1.0)) * (1.0 - 0.62 * clamp(eyeL, 0.0, 1.0)) * (1.0 + uGilt2.y * rid);
                // the form of the face in soft light from above and before: the brow casts its soft shade over the lids, the nose and
                // the lips their own, the cheeks turn away into warm amber, so the face reads as carved, not a flat yellow disc
                float keyF = dot(normalize(nf), normalize(vec3(-0.22, 0.72, 0.66)));
                gl *= 0.56 + 0.56 * smoothstep(-0.3, 0.95, keyF);
              }
              vec3 gA = vec3(0.54, 0.31, 0.14), gB = vec3(0.95, 0.74, 0.40), gC = vec3(1.03, 0.94, 0.76);   // a paler, softer gold, so the form shows and not the colour
              vec3 gr = gl < uGilt.y ? mix(gA, gB, smoothstep(uGilt.x, uGilt.y, gl)) : mix(gB, gC, smoothstep(uGilt.y, uGilt.z, gl));
              col = mix(col, gr * (1.0 + 0.1 * (1.0 - urna)), uGilt.w * skG * (1.0 - urna));
            }
            // 赤色袈裟: the red silk by brightness too, a deep crimson in the folds, a clear red in the body of the cloth,
            // a warm coral sheen where it turns to the light, so the cloth has weight instead of one flat clipped red
            float rbW = (is(p, 0.0) || is(p, 7.0) || is(p, 8.0)) ? 1.0 : (p > 5.5 && p < 6.5) ? clamp(1.0 - gold / 0.72, 0.0, 1.0) : 0.0;
            if (rbW > 0.0) {
              rbW *= smoothstep(0.35, 0.65, (col.r - col.b) / (col.r + 1e-3));   // only the red cloth, not the inner robe's own colours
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
              vec3 rA = vec3(0.46, 0.11, 0.06), rB = vec3(0.84, 0.35, 0.17), rC = vec3(1.0, 0.77, 0.58);   // 其色黃赤 (大唐西域記 卷二): a warm yellow-red, deep 赭 in the folds, a clear saffron in the cloth, pale gold where it meets the light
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
REP.append((_fo, 'const FACE_SCULPT = ' + open('/root/pl/code/face_r385.json').read().strip() + ';'))
# r366: the lotus petals read less like paper: a fuller rounded body across each petal, clearer veins, and a thin bright margin
# where the light comes through the edge of the petal, as in a real lotus held to the light
REP.append(("        col = mix(col, mix(col, vec3(1.0, 0.97, 0.9), 0.5), 0.22 * vein + 0.3 * rib);",
"""        col = mix(col, mix(col, vec3(1.0, 0.97, 0.9), 0.5), 0.3 * vein + 0.34 * rib);
        col *= 0.88 + 0.16 * cos(x * 3.14159 * 1.7);
        col = mix(col, mix(pk, vec3(1.0, 0.95, 0.9), 0.45) * 1.08, smoothstep(0.41, 0.5, abs(x)) * smoothstep(0.12, 0.4, s) * 0.55);"""))

# r371+: the head from the user's photos: combed wavy hair and a tall two-tiered 肉髻 in place of the 螺髮
def _hair_post(s):
    a = s.index("    if (!bodhi && hi) {\n      // 螺髮: near")
    b = s.index("    } else {\n      // 寶髻 like a lotus bud")
    return s[:a] + open('/root/pl/code/hair.js').read() + s[b+len("    } else {\n"):]
POST = [_hair_post]
REP.append(("            if (p > 2.03 && p < 2.08) { shade = 0.8; glint = 0.0; }", """            if (p > 2.03 && p < 2.08) { shade = 0.8; glint = 0.0; }
            if (p > 2.2 && p < 2.29) {
              // the combed hair of the photo: broad carved strands, each lit along its crest, the grooves between them a deeper sapphire,
              // fine hairs drawn along each strand; matte like polished stone, a soft long sheen on the crests, never dots
              float sS = vUv.x, cS = 0.5 - 0.5 * cos(fract(sS) * 6.2832), fineH = 0.5 + 0.5 * sin(sS * 6.2832 * 4.0 + 1.3 * sin(vUv.y * 40.0));
              float idS = hash3(vec3(floor(sS), step(2.25, p), 3.0));
              float fl = 0.5 + 0.5 * cos(fract(sS * 3.0 + 0.15 * sin(vUv.y * 9.0)) * 6.2832);   // the fine combed lines along each lock
              shade = (0.8 + 0.22 * smoothstep(0.0, 0.45, cS)) * (0.9 + 0.1 * smoothstep(0.1, 0.6, fl));
              base *= 0.95 + 0.08 * idS;
              base = mix(vec3(dot(base, vec3(0.3, 0.55, 0.15))), base, 0.62) * vec3(0.8, 0.84, 0.95);   // a deep, quiet 紺青, not a bright paint blue
              glint = pow(cS, 5.0) * 0.1 * (0.5 + 0.5 * smoothstep(-0.2, 0.8, n.y));
            }"""))
REP.append(("    parts.push(cap(PART.hair + (!bodhi && hi ? 0.05 : 0), 0.093,", "    if (bodhi || !hi) parts.push(cap(PART.hair + (!bodhi && hi ? 0.05 : 0), 0.093,"))
REP.append(("    { // the hair also covers the back of the head down to the nape, behind the ears,", "    if (bodhi || !hi) { // the hair also covers the back of the head down to the nape, behind the ears,"))

# r371: the mouth of the reshaped face lies lower (the nose is longer)
REP.append(("float lip = sc ? ln(L.y - (0.7282 + 6.7 * xm * xm)", "float lip = sc ? ln(L.y - (0.7231 + 6.7 * xm * xm)"))
REP.append(("* (L.y > 0.7272 ? 1.0 : 0.0);", "* (L.y > (sc ? 0.7222 : 0.7272) ? 1.0 : 0.0);"))
REP.append(("(L.y - (sc ? 0.7284 : 0.7268)) / max(lh, 0.002)", "(L.y - (sc ? 0.7233 : 0.7268)) / max(lh, 0.002)"))
# r371+: a broader, more majestic torso as in the user's photo: wider shoulders, a fuller, deeper chest; the head, the hands and the lap stay
REP.append(("      const lo = new Float32Array(q.count * 4);", """      { const nm = merged.attributes.normal, TB = window.__TORSO || [0.085, 0.06, 0.05];
        for (let i = 0; i < q.count; i++) { const y = q.getY(i); if (y < 0.34 || y > 0.69) continue;
          const w = smooth(0.34, 0.5, y) * (1 - smooth(0.635, 0.685, y)), sx = 1 + TB[0] * w, sz = 1 + TB[1] * w * smooth(-0.02, 0.06, q.getZ(i)) + TB[2] * w * smooth(0.02, -0.06, q.getZ(i));
          q.setX(i, q.getX(i) * sx); q.setZ(i, (q.getZ(i) + 0.01) * sz - 0.01);
          if (nm) { const nx = nm.getX(i) / sx, ny = nm.getY(i), nz = nm.getZ(i) / sz, l = Math.hypot(nx, ny, nz) || 1; nm.setXYZ(i, nx / l, ny / l, nz / l); } } }
      const lo = new Float32Array(q.count * 4);"""))

REP.append(("float lw = sc ? 0.0205 : 0.0165,", "float lw = sc ? 0.0185 : 0.0165,"))

# r381+: the face shading taken from the user's own photo of the statue (front view, left half, mirrored)
def _photo_post(s):
    import json as _j
    pf = open('/root/pl/code/photo_face.json').read()
    js = ("  // the face of the statue in the user's photo: its carved lines and soft shading, by half of the face, mirrored\n"
          "  const PHOTO_FACE = " + pf + ";\n"
          "  window.__PHOTO_TEX = (() => { const b = atob(PHOTO_FACE.d), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);\n"
          "    const t = new THREE.DataTexture(a, PHOTO_FACE.w, PHOTO_FACE.h, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t; })();\n")
    k = '  function holyMat({'
    assert s.count(k) == 1; s = s.replace(k, js + k)
    a = "uRed: { value: new THREE.Vector4(...(window.__RED || [0.3, 0.46, 0.72, 0.85])) } },"
    assert s.count(a) == 1; s = s.replace(a, a[:-3] + ", uPhoto: { value: window.__PHOTO_TEX }, uPh: { value: window.__NOPHOTO ? 0 : 1 } },")
    a = "uniform vec4 uRed; varying vec2 vAO;"
    assert s.count(a) == 1; s = s.replace(a, "uniform vec4 uRed; uniform sampler2D uPhoto; uniform float uPh; varying vec2 vAO;")
    a = "                float ax = abs(L.x), ex = exp(-pow((ax - 0.033) / 0.018, 4.0));"
    assert s.count(a) == 1; s = s.replace(a, "                float gl0 = gl;\n" + a)
    a = "                gl *= 0.56 + 0.56 * smoothstep(-0.3, 0.95, keyF);"
    assert s.count(a) == 1
    s = s.replace(a, a + """
                if (uPh > 0.5) {
                  // the statue's own face from the photo: lids, brows, the nose and its wings, the lips and their deep corners, the chin
                  float pf = texture2D(uPhoto, vec2(ax / ((1.0 + 0.11 * exp(-pow((L.y - 0.69) / 0.028, 2.0))) * (1.0 + 0.17 * exp(-pow((L.y - 0.712) / 0.011, 2.0) - pow(ax / 0.046, 2.0)))) / 0.075, (L.y - 0.665) / 0.135)).r * 2.0;
                  float pw = smoothstep(0.075, 0.062, ax) * smoothstep(0.7915, 0.7855, L.y) * smoothstep(0.664, 0.672, L.y);
                  gl = mix(gl, gl0 * (0.9 + 0.1 * pf), pw);
                  pfS = mix(1.0, clamp(pow(pf / 0.92, 1.8), 0.4, 1.3) * (0.86 + 0.22 * smoothstep(-0.3, 0.95, keyF)), pw);
                }""")
    a = "              float gl = dot(col, vec3(0.3, 0.55, 0.15));"
    assert s.count(a) == 1
    a = "\n          if (uKasaya > 0.5) {\n"
    assert s.count(a) == 1; s = s.replace(a, "\n          float pfS = 1.0;" + a)
    a = "              col = mix(col, gr * (1.0 + 0.1 * (1.0 - urna)), uGilt.w * skG * (1.0 - urna));"
    assert s.count(a) == 1; s = s.replace(a, a + "\n              pfS = mix(1.0, pfS, 1.0 - urna);")
    a = "          col = mix(col, applyFog(col), 0.45);     // the light of the bodies"
    assert s.count(a) == 1
    s = s.replace(a, "          col *= pfS; a = mix(a, 1.0, clamp((1.0 - pfS) * 1.5, 0.0, 0.6));   // the photo's light and shade, as on the carved stone, kept through the glow\n" + a)
    a = "      const lo = new Float32Array(q.count * 4);\n      for (let i = 0; i < q.count; i++) {\n        const x = q.getX(i), y = q.getY(i), z = q.getZ(i); lo[i * 4] = x;"
    assert s.count(a) == 1
    s = s.replace(a, """      { // the crown of the head lower, as the user's photos show it: above the brow the head is drawn down, hair and knot with it
        const C0 = 0.79, CS = (window.__CROWN || [0.74])[0], nm = merged.attributes.normal;
        for (let i = 0; i < q.count; i++) { const y = q.getY(i), d = y - C0; if (d <= 0) continue;
          const yn = d < 0.02 ? C0 + d - (1 - CS) * d * d / 0.04 : C0 + 0.02 - (1 - CS) * 0.01 + CS * (d - 0.02), sl = d < 0.02 ? 1 - (1 - CS) * d / 0.02 : CS;
          q.setY(i, yn); if (nm) { const nx = nm.getX(i), ny = nm.getY(i) / sl, nz = nm.getZ(i), l = Math.hypot(nx, ny, nz) || 1; nm.setXYZ(i, nx / l, ny / l, nz / l); } } }
""" + a)
    return s
def _ear_post(s):
    # the ears as on the statue: long, lying close along the side of the head, the lobe hanging free beside the jaw, not a plate standing off it
    a = "        pp.setXYZ(i, lx * s, y * 0.07, lz - 0.007 * t); }"
    assert s.count(a) == 1
    s = s.replace(a, """        if (FACE_GEO) { const Y = 0.742 + y * 0.068, HW = [[0.66, 0.04], [0.68, 0.0486], [0.70, 0.0606], [0.72, 0.069], [0.74, 0.0745], [0.76, 0.0776], [0.78, 0.081], [0.80, 0.083], [0.82, 0.084]];
          let w = HW[0][1]; for (let k = 1; k < HW.length; k++) if (Y >= HW[k - 1][0]) { const f = Math.min(1, (Y - HW[k - 1][0]) / (HW[k][0] - HW[k - 1][0])); w = HW[k - 1][1] + (HW[k][1] - HW[k - 1][1]) * f; }
          w = Math.max(w, 0.066 - 0.004 * smooth(0.7, 0.67, Y));
          if (x > 0) {   // the folds of the ear: the rim (耳輪) rolled, a ridge within it, the bowl deep, the lobe whole
            lx -= 0.004 * smooth(0.25, 0.6, x) * smooth(-0.62, -0.35, t);
            lx += 0.0032 * Math.exp(-Math.pow((t - 0.38 + 0.35 * z * z) / 0.09, 2)) * smooth(0.35, 0.65, x);
            lx -= 0.003 * Math.exp(-Math.pow((t + 0.05) / 0.22, 2) - Math.pow((z - 0.1) / 0.35, 2)) * smooth(0.4, 0.75, x); }   // the lobe hangs free below the cheek, a little in from the jaw's line
          pp.setXYZ(i, (w - 0.001 + 0.0105 + lx * 0.92 + 0.004 * smooth(0.74, 0.81, Y)) * s, Y, lz * 0.8 - 0.006 * t - 0.012); continue; }
        pp.setXYZ(i, lx * s, y * 0.07, lz - 0.007 * t); }""")
    a = "      g.rotateY(0.18 * s); g.translate((FACE_GEO ? 0.0825 : 0.088) * s, 0.738, -0.014);"
    assert s.count(a) == 1
    s = s.replace(a, "      if (!FACE_GEO) { g.rotateY(0.18 * s); g.translate(0.088 * s, 0.738, -0.014); }")
    a = "hair: '#6688e4', orn: '#fff0c8', skin: '#ffc862', kasaya: 1"
    assert s.count(a) == 1
    s = s.replace(a, "hair: '#4862a8', orn: '#fff0c8', skin: '#ffc862', kasaya: 1")
    return s
POST = [_hair_post, _photo_post, _ear_post]
