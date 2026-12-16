import sys
src, out = sys.argv[1], sys.argv[2]
h = open(src).read()
def rep(a, b, n=1):
    global h
    c = h.count(a)
    assert c == n, (a[:80], c); h = h.replace(a, b)

# ---------------------------------------------------------------- 1. 琉璃折光: what lies under the clear ground is drawn on its own and seen through the jewel, bent by each facet
rep("{\n  const outer = new THREE.Shape();",
"""// 琉璃折光: the golden pillars beneath the clear ground are drawn into a picture of their own each frame; the ground then shows that
// picture through its crystal, each facet cut at its own angle so what lies below is bent and shifted, and split into its colours
// along the bevel of every facet, as light is in a prism.
const UNDER = { scene: new THREE.Scene(), rt: new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: LOW ? 0 : 4 }),
  on: { value: 0 }, scr: { value: new THREE.Vector2(1 / 1280, 1 / 720) }, tex: null };
UNDER.tex = { value: UNDER.rt.texture };
UNDER.render = (() => {
  const sz = new THREE.Vector2(), d = new THREE.Vector3();
  return () => {
    renderer.getDrawingBufferSize(sz);
    const q = LOW ? 0.5 : 0.75, w = Math.max(64, Math.floor(sz.x * q)), hh = Math.max(64, Math.floor(sz.y * q));
    if (UNDER.rt.width !== w || UNDER.rt.height !== hh) UNDER.rt.setSize(w, hh);
    UNDER.scr.value.set(1 / sz.x, 1 / sz.y);
    camera.getWorldDirection(d);
    // nothing below can be seen unless the view reaches down onto the ground steeply enough
    if (camera.position.y < 0.05 || Math.asin(Math.max(-1, Math.min(1, d.y))) - camera.fov * Math.PI / 360 > -0.1) { UNDER.on.value = 0; return; }
    UNDER.on.value = 1;
    const prev = renderer.getRenderTarget();
    renderer.setRenderTarget(UNDER.rt); renderer.clear(); renderer.render(UNDER.scene, camera); renderer.setRenderTarget(prev);
  };
})();
window.__UNDER = UNDER;
{
  const outer = new THREE.Shape();""")

rep("uniform vec2 uReflPx; uniform vec4 uFrames[${FRAMES.length}];",
    "uniform vec2 uReflPx; uniform vec4 uFrames[${FRAMES.length}];\n      uniform sampler2D uUnder; uniform float uUnderOn; uniform vec2 uScr;\n      uniform sampler2D uBounce; uniform vec4 uBnd; uniform float uBounceOn;")
rep("uFrames: { value: FRAMES.", "uUnder: UNDER.tex, uUnderOn: UNDER.on, uScr: UNDER.scr, uBounce: BOUNCE.tex, uBnd: BOUNCE.bnd, uBounceOn: BOUNCE.on, uFrames: { value: FRAMES.")

rep("""        float see = 0.55 * smoothstep(0.12, 0.7, V.y) * (1.0 - smoothstep(45.0, 95.0, vDepth)) * (1.0 - road) * (1.0 - 0.85 * cord) * (1.0 - 0.75 * (1.0 - smoothstep(22.0, 34.0, sq)));
        gl_FragColor = vec4(applyFog(col), 1.0 - see);""",
"""        float see = 0.62 * smoothstep(0.12, 0.7, V.y) * (1.0 - smoothstep(45.0, 95.0, vDepth)) * (1.0 - road) * (1.0 - 0.85 * cord) * (1.0 - 0.75 * (1.0 - smoothstep(22.0, 34.0, sq)));
        see *= uUnderOn;
        if (see > 0.002) {
          // each facet of the crystal is cut at its own slight angle, and bevelled toward its golden cord:
          // what lies below is shifted by the facet, bent hardest at the bevel, and there split into its colours
          vec2 cut = hash2(vec2(hs * 97.31, hs * 13.7 + 3.1)) - 0.5;
          float bev = 1.0 - smoothstep(0.0, 0.85, md);
          float fall = 1.0 - smoothstep(6.0, 70.0, vDepth);
          vec2 off = (cut * 0.024 + normalize(cut + 1e-4) * 0.016 * bev * bev) * fall * vec2(uScr.y / uScr.x, 1.0) * 0.6;
          vec2 suv = gl_FragCoord.xy * uScr;
          float disp = 0.05 + 0.26 * bev;
          vec3 un = vec3(texture2D(uUnder, suv + off * (1.0 + disp)).r, texture2D(uUnder, suv + off).g, texture2D(uUnder, suv + off * (1.0 - disp)).b);
          un = min(un, vec3(6.0));
          // seen through a coloured jewel: tinted by it, and lit a little by the light the crystal gathers
          un *= mix(vec3(1.0), jewel * 0.62 + 0.5, 0.38);
          un += jewel * 0.1 * bev;
          col = mix(col, un, see);
        }
        BOUNCE_GROUND
        gl_FragColor = vec4(applyFog(col), 1.0);""")
rep("  m.transparent = true; m.depthWrite = true;\n  MIRROR.ground = new THREE.Mesh(g, m);",
    "  m.transparent = false; m.depthWrite = true;\n  MIRROR.ground = new THREE.Mesh(g, m);")
# the pillars, their jewels and the golden light beneath live in the picture under the ground, not in the land's own scene
rep("place(); scene.add(body); scene.add(gems); MIRROR.hide.push(body, gems);", "place(); UNDER.scene.add(body); UNDER.scene.add(gems);")
rep("bed.position.y = -47; scene.add(bed); MIRROR.hide.push(bed);", "bed.position.y = -47; UNDER.scene.add(bed);")
rep("window.__underTick = place;", "window.__underTick = () => { place(); UNDER.render(); BOUNCE.tick(); };")

# ---------------------------------------------------------------- 3. 寶色互照: the colours of what stands on the land are caught once from above,
# spread softly, and laid on the ground and the pool floor as the light they cast back round them
rep("window.__UNDER = UNDER;", """window.__UNDER = UNDER;
const BOUNCE = { tex: { value: null }, bnd: { value: new THREE.Vector4(0, 0, 1, 1) }, on: { value: 0 }, frames: 0, done: false };
{
  const S = 560, CX = 0, CZ = -40;
  BOUNCE.bnd.value.set(CX - S / 2, CZ + S / 2, 1 / S, -1 / S);
  const R0 = LOW ? 384 : 512, R1 = LOW ? 128 : 256;
  const mk = r => { const t = new THREE.WebGLRenderTarget(r, r, { type: THREE.HalfFloatType, samples: 0, depthBuffer: r === R0 });
    t.texture.minFilter = t.texture.magFilter = THREE.LinearFilter; t.texture.generateMipmaps = false; return t; };
  const top = mk(R0), a = mk(R1), b = mk(R1);
  BOUNCE.tex.value = b.texture;
  const cam = new THREE.OrthographicCamera(-S / 2, S / 2, S / 2, -S / 2, 20, 60.6);
  cam.position.set(CX, 60, CZ); cam.up.set(0, 0, -1); cam.lookAt(CX, 0, CZ); cam.updateMatrixWorld();
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadScene = new THREE.Scene();
  const blurMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv;
      void main(){ vec3 s = vec3(0.0); float w = 0.0;
        for (int i = -7; i <= 7; i++) { float k = exp(-float(i * i) / 18.0); s += min(texture2D(tSrc, vUv + uDir * float(i)).rgb, vec3(4.0)) * k; w += k; }
        gl_FragColor = vec4(s / w, 1.0); }` });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMat); quadScene.add(quad);
  BOUNCE.bake = () => {
    // only what stands on the land: no sky, ground, water, floating flowers, sparks or glows
    const off = [];
    scene.traverse(o => { if (!o.visible) return;
      if (o === sky || o === MIRROR.ground || o === flowers || o.isPoints || o.isSprite || MIRROR.hide.includes(o)) { off.push(o); }
      else if (o.isMesh && o.material && (o.material.blending === THREE.AdditiveBlending)) off.push(o); });
    for (const o of off) o.visible = false;
    const prev = renderer.getRenderTarget(), cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(top); renderer.clear(); renderer.render(scene, cam);
    blurMat.uniforms.tSrc.value = top.texture; blurMat.uniforms.uDir.value.set(1 / R0 * (R0 / R1), 0);
    renderer.setRenderTarget(a); renderer.render(quadScene, quadCam);
    blurMat.uniforms.tSrc.value = a.texture; blurMat.uniforms.uDir.value.set(0, 1 / R1);
    renderer.setRenderTarget(b); renderer.render(quadScene, quadCam);
    renderer.setRenderTarget(prev); renderer.setClearColor(cc, ca);
    for (const o of off) o.visible = true;
    BOUNCE.on.value = 1; BOUNCE.done = true;
  };
  // after the land has settled (all its parts placed), once
  BOUNCE.tick = () => { if (!BOUNCE.done && ++BOUNCE.frames === 20) BOUNCE.bake(); };
  window.__BOUNCE = BOUNCE;
}""")

BOUNCE_FN = """
      // 寶色互照: the jewel colours of what stands near, cast back onto the ground as soft coloured light (never a shade)
      vec3 bounceAt(vec2 p){
        vec2 uv = vec2((p.x - uBnd.x) * uBnd.z, (p.y - uBnd.y) * uBnd.w);
        float inb = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
        vec3 b = texture2D(uBounce, clamp(uv, 0.0, 1.0)).rgb * inb * uBounceOn;
        float l = dot(b, vec3(0.2126, 0.7152, 0.0722));
        b = max(mix(vec3(l), b, 1.7), 0.0);          // the hue of the jewel, more than its brightness
        return b / (1.0 + 1.4 * l);
      }"""
rep("      // 金幢八方八楞: octagonal pillars far below, seen through the clear ground", BOUNCE_FN + "\n      // 金幢八方八楞: octagonal pillars far below, seen through the clear ground")
rep("        BOUNCE_GROUND\n", "        col += bounceAt(p) * mix(0.55, 0.3, road) * (1.0 - 0.6 * smoothstep(60.0, 200.0, vDepth));\n")

# ---------------------------------------------------------------- 2. 水中光紋: caustics that follow the water's own swell
CAUS = """
      // the swell of the water: eight long soft waves crossing each other. Light from above is bent by them as it enters;
      // where the bent rays gather, the golden sand below is bright, a net of light moving slowly over it. The light is split
      // a little by the water, so the brightest lines carry a faint rainbow edge.
      float cwH(vec2 p, float t){
        float h = 0.0;
        h += 0.0121 * sin(dot(p, vec2(0.980, 0.199)) * 3.696 + t * 1.00);
        h += 0.0071 * sin(dot(p, vec2(0.515, 0.857)) * 4.833 + t * 1.35);
        h += 0.0046 * sin(dot(p, vec2(-0.295, 0.956)) * 5.984 + t * 1.70);
        h += 0.0034 * sin(dot(p, vec2(-0.861, 0.509)) * 6.981 + t * 1.18);
        h += 0.0026 * sin(dot(p, vec2(-0.940, -0.340)) * 8.055 + t * 1.53);
        h += 0.0088 * sin(dot(p, vec2(-0.401, -0.916)) * 4.333 + t * 1.00);
        h += 0.0055 * sin(dot(p, vec2(0.331, -0.944)) * 5.464 + t * 1.35);
        h += 0.0021 * sin(dot(p, vec2(0.886, -0.465)) * 8.976 + t * 1.70);
        return h;
      }
      void cwAdd(vec2 p, vec2 d, float A, float k, float w, inout vec2 g, inout vec3 H){
        float ph = dot(p, d) * k + w, s = sin(ph), c = cos(ph);
        g += A * k * c * d; float hk = -A * k * k * s; H += hk * vec3(d.x * d.x, d.x * d.y, d.y * d.y);
      }
      // returns the slope of the swell (xy) and fills H with its curvature
      vec2 cwGH(vec2 p, float t, out vec3 H){
        vec2 g = vec2(0.0); H = vec3(0.0);
        cwAdd(p, vec2(0.980, 0.199), 0.0121, 3.696, t * 1.00, g, H);
        cwAdd(p, vec2(0.515, 0.857), 0.0071, 4.833, t * 1.35, g, H);
        cwAdd(p, vec2(-0.295, 0.956), 0.0046, 5.984, t * 1.70, g, H);
        cwAdd(p, vec2(-0.861, 0.509), 0.0034, 6.981, t * 1.18, g, H);
        cwAdd(p, vec2(-0.940, -0.340), 0.0026, 8.055, t * 1.53, g, H);
        cwAdd(p, vec2(-0.401, -0.916), 0.0088, 4.333, t * 1.00, g, H);
        cwAdd(p, vec2(0.331, -0.944), 0.0055, 5.464, t * 1.35, g, H);
        cwAdd(p, vec2(0.886, -0.465), 0.0021, 8.976, t * 1.70, g, H);
        return g;
      }
      // how much light the bent rays gather at this point (1 = as much as falls on open ground)
      float causAt(vec3 H, float c){ float m00 = 1.0 - c * H.x, m11 = 1.0 - c * H.z, m01 = -c * H.y;
        return 1.0 / max(abs(m00 * m11 - m01 * m01), 0.14); }"""

rep("""      float caustic(vec2 uv, float t){""", CAUS + """
      float caustic(vec2 uv, float t){""")
rep("""        col += vec3(1.0, 0.93, 0.72) * caustic(p * 0.09, uTime * 0.35) * 0.55;
        gl_FragColor = vec4(applyFog(col), 1.0);""",
"""        vec3 cH; vec2 cg = cwGH(p, uTime * 0.55, cH);
        // the sand is seen through the moving water, so its pattern wavers with the swell
        float CD = 1.75;   // how strongly the swell gathers the light (its depth, as the light sees it)
        #ifdef CAUS_RGB
          vec3 cI = vec3(causAt(cH, CD * 1.07), causAt(cH, CD), causAt(cH, CD * 0.93));
        #else
          vec3 cI = vec3(causAt(cH, CD));
        #endif
        cI = min(cI, vec3(4.0));
        // never a shade: where the rays spread the sand keeps nearly all its light; where they gather it shines
        col *= 0.86 + 0.14 * min(cI, vec3(1.0));
        col += vec3(1.0, 0.94, 0.76) * max(cI - 1.0, 0.0) * 0.34;
        col += vec3(1.0, 0.93, 0.72) * caustic(p * 0.09, uTime * 0.35) * 0.12;
        col += bounceAt(p) * 0.45;
        gl_FragColor = vec4(applyFog(col), 1.0);""")
# the pool floor needs the bounce lookup too
rep("""      void main(){
        vec2 p = vWPos.xz;
        vec3 sand = vec3(1.0, 0.72, 0.32) * 0.8;""",
"""      uniform sampler2D uBounce; uniform vec4 uBnd; uniform float uBounceOn;""" + BOUNCE_FN + """
      void main(){
        vec2 p = vWPos.xz;
        { vec3 cH0; vec2 cg0 = cwGH(p, uTime * 0.55, cH0); p += cg0 * 1.2; }
        vec3 sand = vec3(1.0, 0.72, 0.32) * 0.8;""")
rep("""  const g = new THREE.PlaneGeometry(P * 2, P * 2, 1, 1); g.rotateX(-Math.PI / 2); g.translate(0, FLOOR_Y, 0);
  const m = new THREE.ShaderMaterial({
    uniforms: { ...shared },""",
"""  const g = new THREE.PlaneGeometry(P * 2, P * 2, 1, 1); g.rotateX(-Math.PI / 2); g.translate(0, FLOOR_Y, 0);
  const m = new THREE.ShaderMaterial({
    defines: LOW ? {} : { CAUS_RGB: 1 },
    uniforms: { ...shared, uBounce: BOUNCE.tex, uBnd: BOUNCE.bnd, uBounceOn: BOUNCE.on },""")
# the water's own surface carries the same swell, so the bright net below moves with the ripples one sees
rep("""        h += (vn(p * 7.0 + vec2(t * 0.6, t * 0.4)) - 0.5) * 0.004;
        return h;""", """        h += (vn(p * 7.0 + vec2(t * 0.6, t * 0.4)) - 0.5) * 0.004;
        h += cwH(p, t * 0.55) * 0.8;
        return h;""")
rep("""      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 x){""", CAUS.split("      void cwAdd")[0] + """
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 x){""")

open(out, 'w').write(h)
print('ok')

# ---------------------------------------------------------------- walkers: the carved lines of the face (lids, nose, lips, the photo face) were
# drawn by height and width alone, so a shaven monk's head carried them on its back as well: two faces. They now belong to the front only.
h = open(out).read()
rep("float gl0 = gl;\n                float ax = abs(L.x), ex = exp(-pow((ax - 0.033) / 0.018, 4.0));", "float gl0 = gl;\n                float fF = smoothstep(0.012, 0.045, L.z);   // the carved lines belong to the face alone, not to the back of a shaven head\n                float ax = abs(L.x), ex = exp(-pow((ax - 0.033) / 0.018, 4.0));")
rep("gl *= (1.0 - uGilt2.x * clamp(cav, 0.0, 1.0)) * (1.0 - 0.62 * clamp(eyeL, 0.0, 1.0)) * (1.0 + uGilt2.y * rid);", "gl *= (1.0 - uGilt2.x * clamp(cav * fF, 0.0, 1.0)) * (1.0 - 0.62 * clamp(eyeL * fF, 0.0, 1.0)) * (1.0 + uGilt2.y * rid * fF);")
rep("float pw = smoothstep(0.075, 0.062, ax) * smoothstep(0.7915, 0.7855, L.y) * smoothstep(0.664, 0.672, L.y);", "float pw = fF * smoothstep(0.075, 0.062, ax) * smoothstep(0.7915, 0.7855, L.y) * smoothstep(0.664, 0.672, L.y);")
open(out, 'w').write(h)
print('walker fix ok')
