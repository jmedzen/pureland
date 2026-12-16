import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:60], s.count(a)); s = s.replace(a, b)
# 袈裟: the yellow-red tone mapped from brightness had too steep a ramp, so every small change of light became a deep red blotch.
# A gentler ramp and a lighter fold colour: the cloth reads as one even 黃赤 silk, the folds still soft and warm.
rep("window.__RED || [0.3, 0.46, 0.72, 0.85]", "window.__RED || [0.2, 0.46, 0.84, 0.85]")
rep("vec3 rA = vec3(0.46, 0.11, 0.06),", "vec3 rA = vec3(0.56, 0.17, 0.09),")
# the two small Chinese pavilions (雙闕) at the head of the steps between the great pool and 西方三聖 removed at the user's word
# (Dec 15): the view from the pool to the three holy ones is open; the 天伎樂 who sat in them go with them
rep("const PLACE = [[0, -6.2], [0, 6.2], [1, 0], [2, -6.2], [2, 6.2], [3, 0]];", "const PLACE = [[0, -6.2], [0, 6.2], [1, 0], [3, 0]];", 2)

# 寶樹 trunk (r401): seen up close the stem was one even sweet pink, like candy. Now each cut face bends the view its own way and
# holds its own piece of the sky, the gold land or the light; the face-on middle of the stem is clearer, so one sees through it.
# 寶塔 (r401): walls clear and lit warm from within, each storey a slightly different jewel, roofs and eaves a glazed jewel that
# mirrors the sky, pillars, railings and rafters gilded, so the tower is no longer one flat pink lattice.
rep('        vec3 clear = mix(gem, vec3(1.0), 0.62);',
    '        vec3 clear = mix(gem, vec3(1.0), 0.42);')
rep('        inner *= 0.9 + 0.22 * (bril - 0.5) * near;',
    '        inner *= 0.9 + 0.5 * (bril - 0.5) * near;')
rep('        inner += mix(gem, vec3(1.0), 0.7) * pow(k2, 10.0) * 0.6 * near;   // here and there a facet throws the light straight back',
    '        inner += mix(gem, vec3(1.0), 0.7) * pow(k2, 10.0) * 0.6 * near;   // here and there a facet throws the light straight back\n        { // each cut face bends the view its own way, so every facet holds its own piece of the sky, the gold land or the light\n          vec3 Tf = normalize(T + vec3((k2 - 0.5) * 0.5, (k1 - 0.5) * 1.5, 0.0) - nf * 0.35);\n          vec3 seen = bEnv(Tf) * mix(vec3(1.0), gem, 0.45);\n          inner = mix(inner, seen * 1.05, 0.6 * near * (0.5 + 0.5 * k1)); }')
rep('        vec3 col = mix(inner, env * mix(vec3(1.0), gem, 0.2), 0.12 + 0.6 * fr);',
    '        vec3 col = mix(inner, env * mix(vec3(1.0), gem, 0.2), 0.14 + 0.7 * fr);')
rep('        float alpha = mix(0.88, 1.0, max(fr, band));',
    '        float alpha = mix(mix(0.88, 0.62, near * smoothstep(0.35, 0.9, ndv0)), 1.0, max(max(fr, band), pearl));')
rep('          vec3 base = vCol, gold = vec3(1.0, 0.8, 0.46), warmL = vec3(1.0, 0.86, 0.62);\n          vec3 col = base * 0.8 + mix(base, vec3(1.0), 0.3) * f * 1.1 + base * 0.2 * max(n.y, 0.0);\n          float a = 0.44 + f * 0.25;',
    '          // each storey is a different one of the seven jewels, so the tower is not one flat colour\n          float sto = 0.0; for (int i = 0; i < 7; i++) if (uHalls[i].x > -50.0 && vL.y >= uHalls[i].x - 0.05) sto = float(i);\n          vec3 jt = 0.72 + 0.28 * cos(6.2832 * (sto * 0.05 + vec3(0.0, 0.33, 0.67)));\n          vec3 base = mix(vCol, vCol * jt * 1.15, 0.3), gold = vec3(1.0, 0.8, 0.46), warmL = vec3(1.0, 0.86, 0.62);\n          vec3 vb = clamp(mix(vec3(dot(base, vec3(0.3, 0.59, 0.11))), base, 1.05), 0.0, 1.15);\n          vec3 Vv = normalize(vViewDir), Rr = reflect(-Vv, n);\n          // what the jewel face mirrors: clear sky above, the gold land below, the bright horizon between\n          vec3 envP = mix(vec3(1.05, 0.88, 0.6), vec3(0.78, 0.9, 1.1), smoothstep(-0.2, 0.3, Rr.y)) + vec3(1.0, 0.97, 0.9) * exp(-pow(Rr.y / 0.06, 2.0)) * 0.45;\n          float hy = 0.0; for (int i = 0; i < 7; i++) { vec3 H = uHalls[i]; if (vL.y >= H.x && vL.y <= H.y) hy = 1.0 - (vL.y - H.x) / (H.y - H.x); }\n          vec3 wallC = mix(mix(base, vec3(1.0), 0.22), warmL, 0.12);\n          vec3 col = wallC * (0.74 + 0.26 * hy) + mix(base, vec3(1.0), 0.45) * f * 0.5 + envP * mix(vec3(1.0), base, 0.35) * (0.12 + 0.5 * f) + base * 0.15 * max(n.y, 0.0);\n          float a = 0.5 + f * 0.3;')
rep('            col = mix(base, vec3(1.0, 0.96, 0.9), 0.2) * 0.95 + vec3(f * 0.4); a = 0.7 + f * 0.2;',
    '            col = mix(base, gold, 0.8) * (0.95 + 0.2 * f) + envP * vec3(1.0, 0.85, 0.6) * 0.25 * f; a = 0.88 + f * 0.1;')
rep('              float tiles = pow(abs(sin(u * 3.1416 * 14.0)), 6.0);',
    "              // glazed tiles: each row of rounded tiles catches the sky along its crown, the gutters between keep the jewel's colour\n              float tl = abs(sin(u * 3.1416 * 14.0)), tiles = pow(tl, 6.0);\n              float course = pow(abs(sin(vL.y * 3.1416 * 6.0)), 14.0);\n              vec3 glaze = vb * 0.95 + envP * mix(vec3(1.0), base, 0.25) * (0.15 + 0.45 * tiles + 0.35 * f);")
rep('              col += vec3(0.12) * tiles; col = mix(col, gold * 1.05, hip); a = mix(a + tiles * 0.08, 0.86, hip);',
    '              col = mix(glaze, gold * 1.02, course * 0.35); col = mix(col, gold * 1.05, hip); a = mix(0.72 + tiles * 0.1 + f * 0.15, 0.9, hip);')
rep('            } else {                              // under the eaves: rafters',
    '            } else {                              // under the eaves: rafters\n              // the underside of the eaves is the same glazed jewel as the roof, ribbed with gilded rafters')
rep('              col = mix(col, gold * 0.9, raf * 0.7); a += raf * 0.25;',
    '              col = vb * 0.88 + mix(vb, vec3(1.0), 0.5) * f * 0.35 + warmL * 0.08;\n              col = mix(col, gold * 0.95, raf * 0.45); a = 0.74 + raf * 0.15 + f * 0.1;')
open(dst, 'w').write(s); print('patch12 ok')
