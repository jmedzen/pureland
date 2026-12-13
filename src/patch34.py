p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)

# ---------- ground: great avenues of gold every 96 paces, lesser roads every 48; between them broad fields of clear crystal,
# each field one jewel, broken into crystal facets of many sizes with cords of gold running criss-cross between them (黃金繩雜廁間錯)
a = s.index("        // 黃金為道: golden roads cross the land every 24 paces")
b = s.index("        // the clear surface mirrors the sky's light at grazing angles")
s = s[:a] + """        // 黃金為道: great avenues every 96 paces, lesser roads every 48 between them; the two through the great pool widest of all
        vec2 rq = abs(mod(p + 24.0, 48.0) - 24.0), mq = abs(mod(p + 48.0, 96.0) - 48.0);
        vec2 wv = vec2(mq.x < 24.0 ? (abs(p.x) < 24.0 ? 4.6 : 3.2) : 1.4, mq.y < 24.0 ? (abs(p.y) < 24.0 ? 4.6 : 3.2) : 1.4);
        vec2 rr = rq / wv;                                   // 1.0 at a road's edge
        float rdn = min(rr.x, rr.y), rwid = rr.x < rr.y ? wv.x : wv.y, rd = rdn * rwid;
        vec2 sec = floor((p + 24.0) / 48.0);
        // 琉璃為地: each field one clear jewel, gently changing across it like light in deep crystal
        float sh0 = hash(sec + 0.71);
        vec3 jewel = jewelOf(sh0);
        float swell = 0.5 + 0.5 * sin(p.x * 0.045 + sh0 * 6.0) * sin(p.y * 0.05 - sh0 * 4.0);
        jewel = mix(jewel, jewelOf(fract(sh0 + 0.37)), 0.22 * swell);
        // crystal facets of many sizes (larger toward the field's heart), cords of gold between them
        vec2 fl = p + 24.0 - sec * 48.0 - 24.0;              // place within the field, centre 0
        float fieldR = max(abs(fl.x), abs(fl.y)) / 24.0;
        float fs = mix(7.5, 3.6, smoothstep(0.35, 0.95, fieldR));
        vec2 vr = voro(p / fs + sec * 3.7);
        float hs = vr.y, md = vr.x * fs;                    // distance to the nearest cord, in paces
        jewel = mix(jewel, jewelOf(hs), 0.1);
        jewel = mix(jewel, vec3(1.0, 0.72, 0.3), 0.4 * (1.0 - smoothstep(22.0, 34.0, sq)));   // 黃金為地 near the pool
        jewel = mix(jewel, vec3(1.0, 0.86, 0.62), 0.32 * smoothstep(40.0, 160.0, vDepth));   // from afar, a softer light, the jewels still seen
        // look down into the crystal: stack the pillar sections at several depths along the view ray
        vec2 pv = -V.xz / max(V.y, 0.12);
        vec3 under = vec3(0.0);
        for (int k = 0; k < 5; k++) {
          float D = 1.5 + float(k) * 2.2;
          vec2 u = p + pv * D;
          vec2 cell = floor(u / 11.0 + 0.5), g = u - cell * 11.0;
          float od = octa(g);
          float shaft = 1.0 - smoothstep(1.2, 1.7, od);
          float ang = atan(g.y, g.x);
          vec3 rainbow = 0.6 + 0.4 * cos(6.2832 * (ang / 6.2832 + float(k) * 0.07 + vec3(0.0, 0.33, 0.67)));
          float edge = smoothstep(1.0, 1.45, od) * shaft;
          under += mix(vec3(1.0, 0.8, 0.45), rainbow, 0.45) * (shaft * 0.32 + edge * 0.5) * (1.0 - float(k) * 0.16);
        }
        under *= near;
        // each facet lit from within, brightest at its heart, tilted a little its own way
        float heart = smoothstep(0.0, 0.42 * fs, md);
        float tilt = hash(vec2(hs * 91.0, hs * 17.0)) - 0.5;
        vec3 col = jewel * (0.62 + 0.24 * heart + 0.1 * tilt) + under * 0.6;
        col += mix(jewel, vec3(1.0), 0.65) * 0.12 * pow(max(tilt * 2.0, 0.0), 2.0) * near;
        col += mix(jewel, vec3(1.0), 0.5) * 0.08 * swell;
        // 一一寶中有五百色光，其光如花，又似星月
        vec2 sp = p * 1.6, sc = floor(sp); float sh = hash(sc);
        float star = step(0.93, sh) * (1.0 - smoothstep(0.04, 0.16, length(fract(sp) - 0.5 - (hash2(sc) - 0.5) * 0.5)));
        vec3 starCol = 0.65 + 0.35 * cos(6.2832 * (sh * 7.0 + vec3(0.0, 0.33, 0.67)));
        col += starCol * star * (0.55 + 0.45 * sin(uTime * 2.0 + sh * 40.0)) * near * 0.9;
        // 黃金繩: fine cords of gold criss-cross between the facets, fading to a faint web far off
        float fw = fwidth(md) * 1.2;
        float cord = 1.0 - smoothstep(0.07 - fw, 0.07 + fw, md);
        col = mix(col, vec3(1.0, 0.85, 0.5) * 1.12, cord * mix(0.18, 0.9, near));
        // the roads of gold: warm and bright, a line of light along each edge, a lattice within; the great avenues have a second inner line
        float rf = fwidth(rd) * 1.2;
        float road = 1.0 - smoothstep(rwid - rf, rwid + rf, rd);
        float rim = 1.0 - smoothstep(0.05, 0.05 + 2.0 * rf + 0.04, abs(rd - (rwid - 0.22)));
        rim = max(rim, (rwid > 2.0 ? 1.0 : 0.0) * (1.0 - smoothstep(0.04, 0.04 + 2.0 * rf + 0.03, abs(rd - (rwid - 0.9)))) * 0.7);
        float lat = min(abs(fract((p.x + p.y) / 1.8) - 0.5), abs(fract((p.x - p.y) / 1.8) - 0.5));
        vec3 gold = vec3(1.0, 0.76, 0.34) * (1.0 + 0.1 * smoothstep(0.06, 0.0, lat) * near) + vec3(1.0, 0.9, 0.7) * 0.06 * sin(uTime * 0.8 - rd * 2.0);
        col = mix(col, gold, road);
        col = mix(col, vec3(1.25, 1.05, 0.72), rim * road * mix(0.4, 0.9, near));
        col += vec3(1.0, 0.8, 0.45) * 0.1 * (1.0 - smoothstep(rwid, rwid + 1.6, rd));
        col += vec3(1.0, 0.92, 0.75) * 0.03 * sin(uTime * 0.6 + p.x * 0.15 + p.y * 0.11);
""" + s[b:]

# ---------- trees: the seven rows line the golden roads as avenues, in pairs either side of the ring roads at 48, 96 and 144,
# and a seventh on the road at 192; between the avenues lie open fields of crystal
rep("const TREE_ROWS = [46, 60, 74, 88, 102, 116, 130];", "const TREE_ROWS = [42, 54, 90, 102, 138, 150, 186];")
rep("""  const spacing = 24;
  const ts = []; for (let t = 12; t <= 132; t += spacing) ts.push(t, -t);""",
"""  const spacing = 32;
  const ts = []; for (let t = 16; t <= 190; t += spacing) ts.push(t, -t);""")
rep("""s: 1.5 + rnd() * 0.3, j:""", """s: 1.95 + rnd() * 0.35, j:""")
rep("if (d > 26) continue;   // leave the paths open", "if (d > 34) continue;   // leave the paths open")
rep("""  const cardsOf = tr => tr.lvl === 0 ? (LOW ? 40 : 64) : tr.lvl === 1 ? 17 : 10;""",
"""  const cardsOf = tr => tr.lvl === 0 ? (LOW ? 40 : 72) : tr.lvl === 1 ? 17 : 10;""")
# halls stand in the open fields, clear of the avenues
rep("""    const x = (rnd() * 2 - 1) * 190, z = (rnd() * 2 - 1) * 190, d = Math.max(Math.abs(x), Math.abs(z));
    if (d < 140 ||""", """    const x = (rnd() * 2 - 1) * 230, z = (rnd() * 2 - 1) * 230, d = Math.max(Math.abs(x), Math.abs(z));
    if (TREE_ROWS.some(R => Math.abs(d - R) < (rr0 => rr0)(15.5 * 1.2 * 0.8 + 4))) continue;
    if (d < 104 ||""")
rep("""    if (nearGradePool(x, z, 30)) continue;""", """    if (nearGradePool(x, z, 30) || TREE_ROWS.some(R => Math.abs(Math.max(Math.abs(x), Math.abs(z)) - R) < 22)) continue;""")
open(p,'w',encoding='utf-8').write(s); print('ok')
