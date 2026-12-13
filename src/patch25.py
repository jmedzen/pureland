p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
# ---- 七寶池到佛前: an open approach, no trees between the pools and the Buddha ----
rep("        if (nearThrone(dx * R + tx * t, dz * R + tz * t)) continue;\n        trees.push(",
    "        if (nearThrone(dx * R + tx * t, dz * R + tz * t)) continue;\n        { const X = dx * R + tx * t, Z = dz * R + tz * t; if (Z < -38 && Z > -118 && Math.abs(X) < 56) continue; }   // the way to the Buddha lies open: from the pools one sees Him directly\n        trees.push(")
# ---- 琉璃為地，黃金為道 (第三觀) ----
rep("""        return h < 0.143 ? vec3(1.0, 0.66, 0.2) : h < 0.286 ? vec3(0.76, 0.83, 0.98) : h < 0.429 ? vec3(0.16, 0.4, 1.0)
             : h < 0.571 ? vec3(0.45, 0.88, 1.0) : h < 0.714 ? vec3(1.0, 0.9, 0.76) : h < 0.857 ? vec3(1.0, 0.28, 0.34) : vec3(0.84, 0.34, 0.76);""",
"""        // 琉璃、頗梨、珊瑚、馬腦、琥珀、綠玉、硨磲: clear jewels, vivid and soft
        return h < 0.143 ? vec3(0.32, 0.56, 1.0) : h < 0.286 ? vec3(0.78, 0.9, 1.0) : h < 0.429 ? vec3(1.0, 0.5, 0.6)
             : h < 0.571 ? vec3(0.74, 0.52, 1.0) : h < 0.714 ? vec3(1.0, 0.74, 0.34) : h < 0.857 ? vec3(0.34, 0.9, 0.74) : vec3(1.0, 0.95, 0.88);""")
i=s.index("        vec2 vc = voro(p / 3.2);"); j=s.index("smoothstep(25.0, 90.0, vDepth));", i); j=s.index("\n", j)+1
s=s[:i]+"""        // 黃金為道: golden roads cross the land every 24 paces, one running straight to the Buddha
        vec2 rq = abs(mod(p + 12.0, 24.0) - 12.0);
        float rd = min(rq.x, rq.y);
        vec2 sec = floor((p + 12.0) / 24.0);
        // 琉璃為地: each square between the roads one clear jewel, laid in slabs with fine 黃金繩 between (以七寶界，分齊分明)
        vec2 sp4 = (p + 12.0) / 4.0; vec2 sl = floor(sp4), q = fract(sp4) - 0.5;
        float hs = hash(sl * 1.37 + 3.1);
        vec3 jewel = mix(jewelOf(hash(sec + 0.71)), jewelOf(hs), 0.18);
        jewel = mix(jewel, vec3(1.0, 0.72, 0.3), 0.4 * (1.0 - smoothstep(22.0, 34.0, sq)));   // 黃金為地 near the pool
        jewel = mix(jewel, vec3(1.0, 0.86, 0.62), 0.55 * smoothstep(30.0, 100.0, vDepth));   // from afar, one calm golden light
"""+s[j:]
i=s.index("        // soft inner light of each jewel cell, brighter toward its heart"); j=s.index("col += vec3(1.0, 0.8, 0.45) * cordGlow * 0.14;", i); j=s.index("\n", j)+1
s=s[:i]+"""        // each slab a low faceted crystal, with a light within that is brightest at its heart
        float sd = 0.5 - max(abs(q.x), abs(q.y));
        float heart = smoothstep(0.0, 0.35, sd);
        vec2 fn = abs(q.x) > abs(q.y) ? vec2(sign(q.x), 0.0) : vec2(0.0, sign(q.y));
        float facet = dot(fn, vec2(0.5, -0.86));
        vec3 col = jewel * (0.6 + 0.26 * heart + 0.06 * (hs - 0.5)) * (1.0 + 0.1 * facet * near) + under * 0.6;
        col += mix(jewel, vec3(1.0), 0.6) * 0.1 * pow(max(facet, 0.0), 2.0) * near;   // a clear sheen on the facets toward the light
        // 一一寶中有五百色光，其光如花，又似星月
        vec2 sp = p * 1.6, sc = floor(sp); float sh = hash(sc);
        float star = step(0.93, sh) * (1.0 - smoothstep(0.04, 0.16, length(fract(sp) - 0.5 - (hash2(sc) - 0.5) * 0.5)));
        vec3 starCol = 0.65 + 0.35 * cos(6.2832 * (sh * 7.0 + vec3(0.0, 0.33, 0.67)));
        col += starCol * star * (0.55 + 0.45 * sin(uTime * 2.0 + sh * 40.0)) * near * 0.9;
        // 黃金繩: fine cords of gold between the slabs
        float fw = fwidth(sd) * 1.2;
        float cord = 1.0 - smoothstep(0.018 - fw, 0.018 + fw, sd);
        col = mix(col, vec3(1.0, 0.85, 0.5) * 1.1, cord * mix(0.2, 0.85, near));
        // the roads of gold: warm and bright, edged with a line of light, a faint lattice within
        float rw = 1.8, rf = fwidth(rd) * 1.2;
        float road = 1.0 - smoothstep(rw - rf, rw + rf, rd);
        float rim = 1.0 - smoothstep(0.05, 0.05 + 2.0 * rf + 0.04, abs(rd - (rw - 0.22)));
        float lat = min(abs(fract((p.x + p.y) / 1.8) - 0.5), abs(fract((p.x - p.y) / 1.8) - 0.5));
        vec3 gold = vec3(1.0, 0.76, 0.34) * (1.0 + 0.1 * smoothstep(0.06, 0.0, lat) * near) + vec3(1.0, 0.9, 0.7) * 0.06 * sin(uTime * 0.8 - rd * 2.0);
        col = mix(col, gold, road);
        col = mix(col, vec3(1.25, 1.05, 0.72), rim * road * mix(0.4, 0.9, near));
        col += vec3(1.0, 0.8, 0.45) * 0.1 * (1.0 - smoothstep(rw, rw + 1.6, rd));
"""+s[j:]
open(p,'w',encoding='utf-8').write(s); print('patch25 ok')
