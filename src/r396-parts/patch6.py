import sys
src, out = sys.argv[1], sys.argv[2]
h = open(src).read()
def rep(a, b, n=1):
    global h
    c = h.count(a)
    assert c == n, (a[:80], c); h = h.replace(a, b)

# ---------------------------------------------------------------- 金剛柱 v2: the pillars under the clear ground, remodelled in Blender (bl/pillar2.py)
# 其幢八方，八楞具足，一一方面百寶所成: the eight cut edges are gold; every face is a panel of jewel inlaid in a raised gold frame, with
# light held inside it; rings of gold with pearls above and below and a cut jewel in a bezel on every face; a lotus capital of sixteen
# petals under a stepped slab, and a great cut jewel on top. One eighth of the pillar is stored and turned round eight times.
i = h.index('const PILLAR_PARTS = '); j = h.index('\n', i)
h = h[:i] + open('p3/pillar2_parts.js').read().strip() + h[j:]
a = h.index('  const SP = 14, TOPY = -2.6, RAD = LOW ? 49 : 80;')
b = h.index('  place(); UNDER.scene.add(body); UNDER.scene.add(gems);')
b = h.index('\n', b) + 1
NEW = r"""  const SP = 14, TOPY = -2.6, RAD = LOW ? 49 : 80;
  // the stored eighth, turned round eight times; each copy's jewels take the next colours
  const S = PILLAR_PARTS, nT = S.k.length, bp = new Float32Array(nT * 9 * 8), kb = new Float32Array(nT * 3 * 2 * 8);
  for (let c = 0; c < 8; c++) {
    const an = c * Math.PI / 4, ca = Math.cos(an), sa = Math.sin(an);
    for (let t = 0; t < nT; t++) {
      const k = S.k[t], b0 = S.b[t];
      const bb = k === 0 ? (b0 + c) % 8 : k === 2 ? (b0 === 9 ? 9 : (b0 + 3 * c) % 7) : k === 4 ? (b0 + 2 * c) % 7 : b0;
      for (let v = 0; v < 3; v++) {
        const x = S.p[t * 9 + v * 3] / 100, y = S.p[t * 9 + v * 3 + 1] / 100, z = S.p[t * 9 + v * 3 + 2] / 100, o = ((c * nT + t) * 3 + v);
        bp[o * 3] = x * ca + z * sa; bp[o * 3 + 1] = y; bp[o * 3 + 2] = -x * sa + z * ca;
        kb[o * 2] = k; kb[o * 2 + 1] = bb;
      }
    }
  }
  const bodyG = new THREE.BufferGeometry();
  bodyG.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  bodyG.setAttribute('aKB', new THREE.BufferAttribute(kb, 2)); bodyG.computeVertexNormals();   // flat: every facet its own normal
  bodyG.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(bp.length / 3 * 2), 2));
  const deepFrag = `
    // far beneath: no darkness, the pillars go down into a calm golden light
    vec3 deepLight(vec3 c){ float d = smoothstep(6.0, 44.0, -vWPos.y); return mix(c, vec3(1.0, 0.86, 0.6) * 1.05, d * 0.82); }`;
  const bodyMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: VS_COMMON.replace('void main(){', 'attribute vec2 aKB; varying vec2 vKB;\n  void main(){ vKB = aKB;'),
    fragmentShader: FS_HEAD + deepFrag + `
      varying vec2 vKB;
      vec3 jewelOf(float h){   // the seven treasures, clear and bright: 琉璃 blue, 頗梨 crystal, 赤珠 rose, 紫金, amber gold, 碧玉 green, 硨磲 white
        float s = floor(mod(h, 7.0) + 0.5);
        return s < 0.5 ? vec3(0.36, 0.62, 1.0) : s < 1.5 ? vec3(0.8, 0.92, 1.0) : s < 2.5 ? vec3(1.0, 0.48, 0.6)
             : s < 3.5 ? vec3(0.76, 0.54, 1.0) : s < 4.5 ? vec3(1.0, 0.76, 0.36) : s < 5.5 ? vec3(0.36, 0.92, 0.74) : vec3(1.0, 0.96, 0.9);
      }
      float h21(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      vec2 h22(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
      // 一一寶珠有千光明: points of light held at different depths inside the jewel, each slowly breathing
      float stars(vec2 q, float sz){ vec2 c = floor(q), f = fract(q); float s = 0.0;
        for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) { vec2 g = vec2(float(dx), float(dy)); vec2 o = h22(c + g);
          float d = length(g + o - f), hh = h21(c + g + 7.1);
          s += step(0.55, hh) * exp(-d * d / (sz * sz)) * (0.55 + 0.45 * sin(uTime * (0.6 + hh * 1.4) + hh * 40.0)); }
        return s; }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      // what polished gold mirrors down here: the bright clear jewel of the ground above, the golden light below, and between them
      // soft bands of light, so the metal has a true range from deep amber to white-gold (never dark)
      vec3 goldEnv(vec3 R){
        float y = R.y;
        vec3 e = mix(vec3(0.96, 0.74, 0.4), vec3(1.05, 0.86, 0.56), smoothstep(-0.9, 0.05, y));
        e = mix(e, vec3(1.3, 1.2, 1.0), smoothstep(0.2, 0.85, y));
        e += vec3(1.25, 1.1, 0.8) * (exp(-pow((y - 0.32) / 0.07, 2.0)) * 0.55 + exp(-pow((y + 0.18) / 0.05, 2.0)) * 0.28);
        float az = atan(R.z, R.x); e *= 0.9 + 0.1 * sin(az * 5.0 + y * 3.0);
        return e;
      }
      void main(){
        vec3 n = normalize(vN), V = normalize(vViewDir), R = reflect(-V, n);
        vec3 Lk = normalize(vec3(0.15, 0.6, -0.8));
        float cid = h21(floor(vWPos.xz / 14.0 + 0.5) + 0.37);           // each pillar its own turn of the seven colours
        vec3 lp = vWPos - vec3(floor(vWPos.x / 14.0 + 0.5) * 14.0, -2.6, floor(vWPos.z / 14.0 + 0.5) * 14.0);
        float ndv = max(dot(n, V), 0.0), fr = pow(1.0 - ndv, 5.0);
        float kind = vKB.x;
        vec3 col;
        if (kind < 0.5) {
          // a panel of jewel: clear colour with depth, faint veils inside it, and light held at three depths, seen with parallax
          vec3 c = jewelOf(vKB.y + floor(cid * 7.0));
          vec3 nT = normalize(vec3(n.x, 0.0, n.z)), tg = vec3(-nT.z, 0.0, nT.x);
          vec2 fp = vec2(dot(lp, tg), lp.y);
          vec3 Vi = -V; float dz = max(-dot(Vi, nT), 0.25); vec2 sh = vec2(dot(Vi, tg), Vi.y) / dz;
          float s1 = stars((fp + sh * 0.12) * vec2(5.0, 5.0), 0.09), s2 = stars((fp + sh * 0.35) * vec2(3.2, 3.2) + 3.7, 0.11), s3 = stars((fp + sh * 0.7) * vec2(2.0, 2.0) + 9.1, 0.13);
          float veil = vn((fp + sh * 0.5) * vec2(1.6, 0.45)) * 0.6 + vn((fp + sh * 0.25) * vec2(4.0, 1.2)) * 0.4;
          float depthT = 0.55 + 0.45 * veil;
          col = c * (0.5 + 0.38 * depthT) + mix(c, vec3(1.0), 0.5) * 0.18 * (0.5 + 0.5 * sin(fp.y * 0.9 - uTime * 0.4));   // a slow tide of light up the shaft
          col += mix(c, vec3(1.0), 0.65) * (s1 * 0.9 + s2 * 0.6 + s3 * 0.45);
          col += vec3(1.0, 0.98, 0.94) * pow(max(dot(R, Lk), 0.0), 80.0) * 0.8 + goldEnv(R) * 0.35 * (0.06 + fr);   // its polished face
        } else if (kind < 1.5) {
          // gold: deep where it turns from the light, white-gold where it catches it, with the faint grain of hand polishing
          vec3 F0 = vec3(1.0, 0.74, 0.3);
          vec3 F = F0 + (vec3(1.0) - F0) * fr;
          float grain = 0.94 + 0.06 * vn(vec2(atan(lp.z, lp.x) * 40.0, lp.y * 3.0));
          col = F * goldEnv(R) * grain * (0.82 + 0.18 * max(dot(n, Lk), 0.0));
          col += vec3(1.0, 0.93, 0.75) * pow(max(dot(R, Lk), 0.0), 40.0) * 0.6;
          if (n.y > 0.9 && lp.y > -0.05) {   // the top of the slab, engraved: rings and a lotus of sixteen petals round the great jewel
            float rr = length(lp.xz), aa = atan(lp.z, lp.x) * 16.0 / 6.2832, pa = abs(fract(aa) - 0.5) * 2.0;
            float petal = smoothstep(0.06, 0.0, abs(rr - (0.98 + 0.26 * sqrt(max(1.0 - pa * pa, 0.0)))));
            float rings = smoothstep(0.035, 0.0, abs(rr - 1.36)) + smoothstep(0.03, 0.0, abs(rr - 1.5)) + smoothstep(0.03, 0.0, abs(rr - 0.96));
            float ln = clamp(petal + rings, 0.0, 1.0);
            col = mix(col, col * vec3(0.86, 0.74, 0.55), ln * 0.55);   // the cut lines catch less light
            col += vec3(1.0, 0.92, 0.7) * ln * pow(1.0 - ndv, 1.5) * 0.25;
            // turned on the lathe: the light runs across the polished top as a bright streak, as on spun gold
            float rad = abs(dot(normalize(lp.xz + 1e-4), normalize(V.xz + 1e-4)));
            col = col * (0.88 + 0.12 * vn(vec2(rr * 18.0, 0.5))) + vec3(1.0, 0.9, 0.66) * 0.42 * pow(rad, 14.0) * smoothstep(0.3, 0.9, rr);
          }
        } else if (kind < 2.5) {
          // a cut jewel: every facet throws its own light, some white, some coloured fire, and the colour is deep in the stone
          vec3 c = vKB.y > 8.5 ? jewelOf(floor(cid * 7.0) + 2.0) : jewelOf(vKB.y + floor(cid * 7.0) * 3.0);
          float fh = h21(floor(n.xz * 37.0) + floor(n.y * 23.0));
          vec3 rd = normalize(vec3(fh - 0.5, 0.6, h21(vec2(fh, 3.3)) - 0.5));
          float fire = pow(max(dot(R, rd), 0.0), 18.0), glint = pow(max(dot(R, Lk), 0.0), 50.0);
          vec3 spec = 0.5 + 0.5 * cos(6.2832 * (fh * 3.0 + vec3(0.0, 0.33, 0.67)));
          col = c * (0.62 + 0.5 * fh + 0.4 * fr) + c * 0.3 + spec * fire * 0.9 + vec3(1.0) * glint * 1.1;
          col *= 0.92 + 0.08 * sin(uTime * 1.3 + fh * 30.0);
          col += mix(c, vec3(1.0), 0.6) * stars((lp.xz + lp.y) * 11.0 + fh * 4.0, 0.1) * 0.7;   // light within the stone
        } else if (kind < 3.5) {
          // a row of pearls round the gold: each bead rounded, its soft lustre and a faint rainbow at the edge
          float th = atan(lp.z, lp.x) * 48.0 / 6.2832, bu = fract(th) - 0.5;
          float r2 = bu * bu * 4.0;
          vec3 nb = normalize(n + normalize(vec3(-lp.z, 0.0, lp.x)) * bu * 1.6);
          vec3 Rb = reflect(-V, nb);
          float lus = max(dot(nb, V), 0.0);
          col = vec3(1.0, 0.97, 0.92) * (0.72 + 0.28 * lus) * (1.0 - 0.22 * r2) + goldEnv(Rb) * 0.18;
          col += (0.5 + 0.5 * cos(6.2832 * (lus * 1.2 + vec3(0.0, 0.33, 0.67)))) * 0.12 * (1.0 - lus);
          col += vec3(1.0) * pow(max(dot(Rb, Lk), 0.0), 30.0) * 0.7;
        } else {
          // a lotus petal of jewel, clear and pale at its root, its colour deepening toward the tip, edged in light
          vec3 c = jewelOf(vKB.y + floor(cid * 7.0) + 4.0);
          float up = smoothstep(-1.4, -0.8, lp.y);
          col = mix(vec3(1.0, 0.95, 0.86), c, 0.45 + 0.4 * up) * (0.78 + 0.22 * ndv) + vec3(1.0, 0.9, 0.7) * fr * 0.5;
          col += vec3(1.0) * pow(max(dot(R, Lk), 0.0), 40.0) * 0.5;
        }
        // the light of the whole pillar breathing slowly, brighter at its turning edges
        col += vec3(1.0, 0.86, 0.52) * 0.12 * pow(1.0 - ndv, 2.0);
        gl_FragColor = vec4(applyFog(deepLight(col)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  // the grid of pillars that stays round the walker
  const cells = []; const NR = Math.ceil(RAD / SP);
  for (let i = -NR; i <= NR; i++) for (let j = -NR; j <= NR; j++) if (Math.hypot(i, j) * SP <= RAD) cells.push([i, j]);
  const body = new THREE.InstancedMesh(bodyG, bodyMat, cells.length);
  const m4 = new THREE.Matrix4();
  let lastI = 1e9, lastJ = 1e9;
  const place = () => {
    const ci = Math.round(camera.position.x / SP), cj = Math.round(camera.position.z / SP);
    if (ci === lastI && cj === lastJ) return; lastI = ci; lastJ = cj;
    cells.forEach(([i, j], n) => { m4.makeTranslation((ci + i) * SP, TOPY, (cj + j) * SP); body.setMatrixAt(n, m4); });
    body.instanceMatrix.needsUpdate = true; body.computeBoundingSphere();
  };
  body.frustumCulled = false;
  place(); UNDER.scene.add(body);
"""
h = h[:a] + NEW + h[b:]
rep("window.__pillars = { body, gems, n: cells.length, nGem };", "window.__pillars = { body, n: cells.length };")
open(out, 'w').write(h)
print('pillar v2 ok')
