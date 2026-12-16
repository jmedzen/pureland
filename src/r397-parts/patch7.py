import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:80])
    s = s.replace(a, b)
rep("  window.__TREEKIT = { TRUNK_JEWELS, LEAF_KINDS, RAINBOW, SHAPES };", "  window.__TREEKIT = { TRUNK_JEWELS, LEAF_KINDS, RAINBOW, SHAPES, trees };")
open(dst, 'w').write(s)
print('trees v3 ok')

# ---------------------------------------------------------------- 寶樹 1: the trunk and boughs as cut jewel set in gold
s = open(dst).read()
a = s.index("      void main(){\n        // 琉璃: a cut crystal of one jewel colour.")
b = s.index("gl_FragColor = vec4(applyFog(col), alpha);", a) + len("gl_FragColor = vec4(applyFog(col), alpha);")
NEW = r"""      float bh21(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float bh31(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      vec2 bh22(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
      float bstars(vec2 q, float sz){ vec2 c = floor(q), f = fract(q); float s = 0.0;
        for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) { vec2 g = vec2(float(dx), float(dy)); vec2 o = bh22(c + g);
          float d = length(g + o - f), hh = bh21(c + g + 7.1);
          s += step(0.62, hh) * exp(-d * d / (sz * sz)) * (0.55 + 0.45 * sin(uTime * (0.6 + hh * 1.4) + hh * 40.0)); }
        return s; }
      vec3 bGoldEnv(vec3 R){
        float yy = R.y;
        vec3 e = mix(vec3(0.98, 0.76, 0.42), vec3(1.06, 0.88, 0.58), smoothstep(-0.9, 0.05, yy));
        e = mix(e, vec3(1.3, 1.22, 1.05), smoothstep(0.2, 0.85, yy));
        e += vec3(1.25, 1.1, 0.8) * (exp(-pow((yy - 0.3) / 0.07, 2.0)) * 0.55 + exp(-pow((yy + 0.16) / 0.05, 2.0)) * 0.3);
        return e;
      }
      // what a polished jewel face mirrors: the clear sky, the warm gold land, the bright line of the horizon, and a few broad
      // bright lights in the sky (the light of the Buddha and of the canopies), so that each face is either lit or deep in colour
      vec3 bEnv(vec3 R){
        vec3 e = mix(vec3(1.06, 0.9, 0.62), vec3(0.8, 0.92, 1.1), smoothstep(-0.25, 0.3, R.y));
        e += vec3(1.0, 0.97, 0.9) * exp(-pow((R.y - 0.04) / 0.05, 2.0)) * 0.5;
        e += vec3(1.3, 1.25, 1.15) * (smoothstep(0.93, 0.985, dot(R, normalize(vec3(0.35, 0.75, 0.55)))) * 1.1
                                     + smoothstep(0.95, 0.99, dot(R, normalize(vec3(-0.6, 0.55, -0.3)))) * 0.8
                                     + smoothstep(0.96, 0.995, dot(R, normalize(vec3(0.1, 0.45, -0.9)))) * 0.7);
        return e;
      }
      void main(){
        // 寶樹: a jewel stem cut like a gem and set in gold. Each flat face is a polished plane that mirrors the sky or the land or a
        // bright light; looking into the stone each face shows the colour at its own depth (as the facets of a cut jewel do), and
        // points of light rest inside it; gold collars hold the trunk above its foot, at the fork, and each bough where it parts.
        vec3 V = normalize(vViewDir), n0 = normalize(vN);
        vec3 nf = normalize(cross(dFdx(vWPos), dFdy(vWPos))); if (dot(nf, V) < 0.0) nf = -nf;
        float near = 1.0 - smoothstep(30.0, 75.0, vDepth);
        vec3 n = normalize(mix(n0, nf, 0.92 * near));
        vec3 base = uColor * vCol;
        float lum = dot(base, vec3(0.3, 0.59, 0.11));
        vec3 gem = clamp(mix(vec3(lum), base, 1.12), 0.0, 1.3);
        float ndv = clamp(dot(n, V), 0.0, 1.0), fr = pow(1.0 - ndv, 3.0);
        vec3 Lk = normalize(vec3(0.3, 0.8, 0.5));
        vec3 R = reflect(-V, n);
        float y = vWPos.y, sy = vUv.y, part = floor(vPart + 0.5);
        // the light inside: the view bent into the stone picks for every facet its own depth of colour, which changes as one moves
        vec3 T = refract(-V, n, 0.64);
        float k1 = bh31(floor(T * 5.0 + nf * 2.0)), k2 = bh31(floor(T * 9.0 - nf * 3.0) + 9.1);
        float bril = 0.5 * k1 + 0.5 * k2;
        vec3 deep = gem * mix(vec3(1.0), gem, 0.35);
        vec3 clear = mix(gem, vec3(1.0), 0.55);
        // through the middle of the stem one looks through the most stone and sees the colour deepest; toward the sides it clears
        float ndv0 = clamp(dot(n0, V), 0.0, 1.0);
        vec3 inner = mix(clear * 1.06, deep * 0.9, smoothstep(0.2, 0.95, ndv0));
        inner *= 0.9 + 0.22 * (bril - 0.5) * near;
        inner += mix(gem, vec3(1.0), 0.7) * pow(k2, 10.0) * 0.6 * near;   // here and there a facet throws the light straight back
        vec3 tg = normalize(cross(vec3(0.0, 1.0, 0.0), n0) + vec3(1e-4, 0.0, 0.0));
        vec3 Vi = -V; float dz = max(dot(V, n0), 0.3);
        vec2 sh = vec2(dot(Vi, tg), Vi.y) / dz, fp = vec2(vUv.x * 9.0, y * 2.2);
        inner += mix(gem, vec3(1.0), 0.6) * (bstars(fp + sh * 0.3, 0.07) * 0.5 + bstars(fp * 0.55 + sh * 0.8 + 3.7, 0.09) * 0.35) * near;
        inner += mix(gem, vec3(1.0), 0.4) * pow(0.5 + 0.5 * sin(y * 0.9 - uTime * 0.7 + vUv.x * 6.2832), 8.0) * 0.12;
        // the polished face over it
        vec3 env = bEnv(R);
        float sp = max(dot(R, Lk), 0.0);
        vec3 col = mix(inner, env * mix(vec3(1.0), gem, 0.2), 0.12 + 0.6 * fr);
        col += vec3(1.0, 0.98, 0.94) * (pow(sp, 180.0) * 1.8 + pow(sp, 36.0) * 0.25);
        col += (0.5 + 0.5 * cos(6.2832 * (fr * 1.4 + vec3(0.0, 0.33, 0.67)))) * fr * 0.2 * near;   // fire at the turned-away faces
        // a fine line of light along every edge where two faces meet
        float edge = clamp(length(fwidth(nf)) * 1.4 - 0.2, 0.0, 1.0) * near;
        col += vec3(1.0, 0.97, 0.88) * edge * 0.45;
        // gold collars: trunk above its foot (0, sy low) and at the fork (1, sy high), each bough where it parts (2, sy low)
        float aw = fwidth(sy) * 1.2, cw = 0.085;
        float band = 0.0, pearl = 0.0, pbead = 0.5 + 0.5 * cos(vUv.x * 6.2832 * 36.0), bsy = 0.0;
        if (part > 0.5 && part < 1.5) {   // the stem above its foot: a collar just above the foot and one below the fork
          float c0 = 0.1, c1 = 0.8;
          float d0 = sy - c0, d1 = sy - c1, dd = abs(d0) < abs(d1) ? d0 : d1;
          band = 1.0 - smoothstep(cw * 0.5 - aw, cw * 0.5 + aw, abs(dd)); bsy = (dd / (cw * 0.5)) * 0.5 + 0.5;
          // a row of round pearls along each edge of the collar
          float bx = (fract(vUv.x * 56.0) - 0.5) / 56.0 * 6.2832 * 0.9, by = abs(dd) - cw * 0.5 - 0.011;
          float pr = length(vec2(bx * 1.6, by)) / 0.0105;
          pearl = (1.0 - smoothstep(0.75, 1.0 + aw * 60.0, pr)) * near;
          pbead = 1.0 - pr * pr;
        } else if (part > 1.5 && part < 2.5) {   // each bough: a ring of gold where its two lengths meet
          band = smoothstep(1.0 - cw - aw, 1.0 - cw + aw, sy); bsy = (1.0 - sy) / cw;
        }
        if (band > 0.001) {
          vec3 F = vec3(1.0, 0.76, 0.32) + (vec3(1.0) - vec3(1.0, 0.76, 0.32)) * fr;
          float u = clamp(bsy, 0.0, 1.0);
          // a moulded collar: a bead, a hollow and a lip, so the metal shows light and shade across it
          float bend = sin(u * 6.2832 * 1.0) * 0.45 + sin(u * 6.2832 * 2.0) * 0.2;
          vec3 Rg = reflect(-V, normalize(n + vec3(0.0, bend, 0.0)));
          vec3 gold = F * bGoldEnv(Rg) + vec3(1.0, 0.93, 0.75) * pow(max(dot(Rg, Lk), 0.0), 30.0) * 0.7;
          col = mix(col, gold, clamp(band, 0.0, 1.0));
        }
        col = mix(col, vec3(1.0, 0.96, 0.9) * (0.78 + 0.32 * clamp(pbead, 0.0, 1.0)) + vec3(0.9, 0.95, 1.05) * 0.12 * clamp(pbead, 0.0, 1.0) * clamp(pbead, 0.0, 1.0), pearl);
        col += uGlow * 0.03;
        float alpha = mix(0.88, 1.0, max(fr, band));
        gl_FragColor = vec4(applyFog(col), alpha);"""
s = s[:a] + NEW + s[b:]
s = s.replace("vertexShader: VS_COMMON.replace('void main(){', 'attribute vec3 col2;\\n  void main(){')",
              "vertexShader: VS_COMMON.replace('void main(){', 'attribute vec3 col2; attribute float aPart; varying float vPart;\\n  void main(){ vPart = aPart;')", 1)
assert 'varying float vPart' in s
s = s.replace("      uniform vec3 uColor; uniform vec3 uGlow;\n      float th(vec2 p)", "      uniform vec3 uColor; uniform vec3 uGlow; varying float vPart;\n      float th(vec2 p)", 1)
assert 'uGlow; varying float vPart' in s
A = "  branches.renderOrder = trunkM.renderOrder = 2; scene.add(trunkM);"
assert s.count(A) == 1
s = s.replace(A, A + "\n  const partAttr = (g, list, f) => g.setAttribute('aPart', new THREE.InstancedBufferAttribute(new Float32Array(list.map(f)), 1));\n  partAttr(branchG, segs, sg => sg.depth === 0 ? 9 : sg.half ? 3 : 2); partAttr(trunkG, trunkSegs, sg => sg.half ? 1 : 0);")
B = "    knots.renderOrder = rootM.renderOrder = 2; scene.add(knots, rootM);"
assert s.count(B) == 1
s = s.replace(B, "    partAttr(flare, roots, () => 4);\n" + B)
C = "    jw.renderOrder = fn.renderOrder = 2; scene.add(jw, fn);"
assert s.count(C) == 1
s = s.replace(C, "    jw.geometry.setAttribute('aPart', new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, jewelNodes.length)).fill(5), 1)); fn.geometry.setAttribute('aPart', new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, finials.length)).fill(6), 1));\n" + C)
open(dst, 'w').write(s)
print('jewel trunk ok')

# ---------------------------------------------------------------- 寶樹 2: leaves laid in order like the scales of a clipped hedge
s = open(dst).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (c, a[:90]); s = s.replace(a, b)
rep("""        const hk = ((k * 0.618034 + G.gid * 0.137) % 1), tw = (o.n.y < -0.35 ? hk * 2 - 1 : (hk - 0.5) * 1.6) * Math.PI * (o.n.y < -0.35 ? 1 : 0.62);
        yax.copy(o.t).applyAxisAngle(o.n, tw).multiplyScalar(0.95).addScaledVector(o.n, 0.24).normalize();""",
"""        // 葉葉相次: every leaf points the same way down the slope of the crown, so each overlaps the one below like a tile;
        // on the underside they point out to the rim. Only a slight turn each, so the surface reads clipped and smooth.
        const hk = ((k * 0.618034 + G.gid * 0.137) % 1), tw = (hk - 0.5) * 0.55;
        yax.set(0, -1, 0).addScaledVector(o.n, o.n.y);
        if (yax.lengthSq() < 0.04) yax.copy(o.t).negate();
        yax.normalize(); if (o.n.y < -0.3) yax.negate();
        yax.applyAxisAngle(o.n, tw).multiplyScalar(0.95).addScaledVector(o.n, 0.1).normalize();""")
# each leaf a little less different from its neighbours, and the sparkle of the far crowns calmed
rep("vec3 leafC = vCol * (0.88 + 0.22 * h);", "vec3 leafC = vCol * (0.92 + 0.12 * h);")
rep("leafC = mix(leafC, mix(vCol, vGlow, 0.5), smoothstep(0.75, 0.95, h2) * 0.6);", "leafC = mix(leafC, mix(vCol, vGlow, 0.5), smoothstep(0.8, 0.97, h2) * 0.45);")
rep("vec3 nl = normalize(n + Wd * (sign(across) * 0.42 + across * 0.28) * near + (vec3(h, h2, h3) - 0.5) * 0.4);",
    "vec3 nl = normalize(n + Wd * (sign(across) * 0.42 + across * 0.28) * near + (vec3(h, h2, h3) - 0.5) * 0.22 * near);")
open(dst, 'w').write(s)
print('leaves tidy ok')

# ---------------------------------------------------------------- 烘光 1: the figures' occlusion baked again in Blender for the
# figures as they stand now (the head was remodelled after the last bake, so the old bake no longer fitted and was not used)
import re as _re
s = open(dst).read()
js = open(__import__('os').path.expanduser('~/pl/figs/fig_ao.js')).read()
s2 = _re.sub(r'/\*FIG_AO_BEGIN\*/.*?/\*FIG_AO_END\*/', lambda m: '/*FIG_AO_BEGIN*/' + js + '/*FIG_AO_END*/', s, count=1, flags=_re.S)
assert s2 != s; s = s2
open(dst, 'w').write(s)
print('fig ao ok')

# ---------------------------------------------------------------- 佛像 1: the robe's colour no longer swings from rose to gold with every
# small rise of the surface (that read as blotches); the neck carries the three soft lines (三道) of the great images
s = open(dst).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (c, a[:90]); s = s.replace(a, b)
rep("vec3 tone = mix(uKasaya > 0.5 ? vec3(0.66, 0.47, 0.6) : vec3(0.8, 0.6, 0.62), uKasaya > 0.5 ? vec3(1.14, 1.06, 0.9) : vec3(1.07, 1.03, 0.9), lk);\n              col *= mix(vec3(1.0), tone, (0.6 + 0.16 * uKasaya) * clothW);",
    "vec3 tone = mix(uKasaya > 0.5 ? vec3(0.8, 0.62, 0.64) : vec3(0.8, 0.6, 0.62), uKasaya > 0.5 ? vec3(1.1, 1.04, 0.92) : vec3(1.07, 1.03, 0.9), lk);\n              col *= mix(vec3(1.0), tone, (0.6 - 0.22 * uKasaya) * clothW);")
rep("              occ += 0.14 * smoothstep(0.64, 0.6, L.y) * smoothstep(0.58, 0.61, L.y) * step(ax, 0.1) * step(0.0, L.z) * (is(p, 1.0) ? 1.0 : 0.0);   // the neck under the chin",
    """              occ += 0.14 * smoothstep(0.64, 0.6, L.y) * smoothstep(0.58, 0.61, L.y) * step(ax, 0.1) * step(0.0, L.z) * (is(p, 1.0) ? 1.0 : 0.0);   // the neck under the chin
              if (uKasaya > 0.5) {   // 頸有三道: three soft rings round the neck, curving down a little toward the sides
                float yk = L.y + 1.6 * L.x * L.x, nk = 0.0;
                for (int k = 0; k < 3; k++) { float y0 = uNeck.x + float(k) * uNeck.y; nk += exp(-pow((yk - y0) / 0.0028, 2.0)); }
                occ += 0.13 * nk * smoothstep(0.075, 0.045, ax) * smoothstep(-0.01, 0.03, L.z);
              }""")
rep("uniform vec3 uRobe; uniform vec3 uFace; uniform vec3 uHair; uniform vec3 uOrn; uniform vec3 uSkin; uniform vec3 uScarf; uniform float uKasaya;",
    "uniform vec3 uRobe; uniform vec3 uFace; uniform vec3 uHair; uniform vec3 uOrn; uniform vec3 uSkin; uniform vec3 uScarf; uniform float uKasaya; uniform vec2 uNeck;")
rep("uniforms: { ...shared, uRobe: { value: C(robe) },", "uniforms: { ...shared, uNeck: { value: new THREE.Vector2(...(window.__NECK || [0.646, 0.016])) }, uRobe: { value: C(robe) },")
open(dst, 'w').write(s)
print('buddha 1 ok')
