p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# ---------- shader: reflection sampling, jewels that interpenetrate, thinner golden cords
rep("""      float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5453); }""",
"""      uniform sampler2D uRefl; uniform mat4 uReflMat; uniform float uReflOn; uniform vec2 uReflPx;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5453); }
      float vnoise(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
      // what stands on the ground, mirrored in it (rendered each frame from below the surface); blur widens a little for rough jewel
      vec3 reflAt(vec2 off, float blur){
        vec4 rc = uReflMat * vec4(vWPos, 1.0); vec2 uv = rc.xy / rc.w + off;
        vec2 d = uReflPx * blur;
        vec3 c = texture2D(uRefl, uv).rgb * 0.4 + (texture2D(uRefl, uv + vec2(d.x, d.y)).rgb + texture2D(uRefl, uv + vec2(-d.x, d.y)).rgb
               + texture2D(uRefl, uv + vec2(d.x, -d.y)).rgb + texture2D(uRefl, uv - d).rgb) * 0.15;
        return min(c, vec3(6.0));
      }""")
rep("""        float sh0 = hash(sec + 0.71);
        vec3 jewel = pow(max(jewelOf(sh0), 0.0), vec3(2.0));""",
"""        // 自然七寶…合成為地…悉相雜廁，轉相入間 (無量壽經): the seven jewels mingle and pass into one another, no squares
        vec2 wq = p * 0.011 + vec2(vnoise(p * 0.007 + 3.1), vnoise(p * 0.007 - 5.7)) * 1.6;
        float sh0 = clamp(vnoise(wq) * 0.7 + vnoise(wq * 2.3 + 9.0) * 0.3, 0.0, 0.999);
        float jx = sh0 * 7.0, ji = floor(jx);
        vec3 jewel = pow(max(mix(jewelOf((ji + 0.5) / 7.0), jewelOf((mod(ji + 1.0, 7.0) + 0.5) / 7.0), smoothstep(0.25, 0.75, fract(jx))), 0.0), vec3(2.0));""")
# cords: fine gold inlay, not cream outlines
rep("""        float cord = 1.0 - smoothstep(0.07 - fw, 0.07 + fw, md);
        col = mix(col, vec3(1.0, 0.85, 0.5) * 1.12, cord * mix(0.18, 0.9, near));""",
"""        float cord = 1.0 - smoothstep(0.045 - fw, 0.045 + fw, md);
        vec3 cordC = vec3(1.0, 0.68, 0.24) * (0.75 + 0.9 * pow(max(dot(reflect(-V, normalize(vec3(-eg.x, 0.4, -eg.y) + vec3(0.0, 0.6, 0.0))), LB), 0.0), 8.0));
        col = mix(col, cordC, cord * mix(0.08, 0.85, near));""")
# crystal mirrors the world
rep("""        vec3 F0 = vec3(1.0, 0.6, 0.13);                                         // the colour of gold itself""",
"""        // 琉璃地 is polished clear jewel: it mirrors the trees, halls and the Buddha standing on it, broken a little at each facet
        float rOk = uReflOn;
        vec3 rflC = rOk > 0.5 ? reflAt((th) * 0.004 * near, 1.2) : vec3(0.0);
        float frC = 0.05 + 0.95 * pow(clamp(1.0 - V.y, 0.0, 1.0), 4.0);
        col = mix(col, rflC * mix(vec3(1.0), jewel * 1.3, 0.35), rOk * clamp(0.1 + frC * 0.9, 0.0, 0.8) * (1.0 - cord * 0.7));
        vec3 F0 = vec3(1.0, 0.6, 0.13);                                         // the colour of gold itself""")
# gold mirrors the world too (the glare of the Buddha's light stays on top)
rep("""        vec3 gold = gFres * env;                                                  // metal: its colour is what it mirrors, tinted gold""",
"""        if (rOk > 0.5) {
          vec3 rg = reflAt(gN.xz * 0.02, 0.35);
          float keepGlare = exp(-az * az / 0.004 - el * el / 0.06);
          env = mix(rg * 1.15, env, clamp(keepGlare * 0.8, 0.0, 0.8)) + vec3(1.0, 0.88, 0.6) * 1.2 * keepGlare;
        }
        vec3 gold = gFres * env;                                                  // metal: its colour is what it mirrors, tinted gold""")
# ---------- JS: uniforms and the mirror pass
rep("""  const g = new THREE.ShapeGeometry(outer); g.rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({
    uniforms: { ...shared },""",
"""  const g = new THREE.ShapeGeometry(outer); g.rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({
    uniforms: { ...shared, uRefl: { value: MIRROR.rt ? MIRROR.rt.texture : null }, uReflMat: { value: MIRROR.texMat }, uReflOn: { value: MIRROR.rt ? 1 : 0 }, uReflPx: { value: new THREE.Vector2(1 / 640, 1 / 360) } },""")
rep("""  scene.add(new THREE.Mesh(g, m));
}

/* ---------- pool floor""", """  MIRROR.ground = new THREE.Mesh(g, m); MIRROR.px = m.uniforms.uReflPx.value;
  scene.add(MIRROR.ground);
}

/* ---------- pool floor""")
rep("""const WATER_Y = -0.3, FLOOR_Y = -1.2;""",
"""const WATER_Y = -0.3, FLOOR_Y = -1.2;
// 地如明鏡: the ground mirrors what stands on it. A second view from below the surface, clipped at the surface (desktop only)
const MIRROR = { rt: null, cam: new THREE.PerspectiveCamera(), texMat: new THREE.Matrix4(), ground: null, px: null };
if (!LOW) MIRROR.rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 0 });
MIRROR.render = (() => {
  const tgt = new THREE.Vector3(), up = new THREE.Vector3(), dir = new THREE.Vector3(), plane = new THREE.Plane(), cv = new THREE.Vector4(), qv = new THREE.Vector4();
  const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  return () => {
    if (!MIRROR.rt) return;
    const cam = MIRROR.cam, sz = renderer.getDrawingBufferSize(new THREE.Vector2());
    const w = Math.max(64, Math.floor(sz.x * 0.5)), h = Math.max(64, Math.floor(sz.y * 0.5));
    if (MIRROR.rt.width !== w || MIRROR.rt.height !== h) { MIRROR.rt.setSize(w, h); MIRROR.px && MIRROR.px.set(1 / w, 1 / h); }
    if (camera.position.y < 0.05) return;
    cam.fov = camera.fov; cam.aspect = camera.aspect; cam.near = camera.near; cam.far = camera.far;
    camera.getWorldDirection(dir);
    cam.position.set(camera.position.x, -camera.position.y, camera.position.z);
    tgt.copy(camera.position).add(dir); tgt.y = -tgt.y;
    up.set(0, 1, 0).applyQuaternion(camera.quaternion); up.y = -up.y;
    cam.up.copy(up); cam.lookAt(tgt); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    MIRROR.texMat.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // oblique near plane at the surface, so nothing below it (pool water, pool floor) is seen
    plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0.01, 0)).applyMatrix4(cam.matrixWorldInverse);
    cv.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const e = cam.projectionMatrix.elements;
    qv.set((Math.sign(cv.x) + e[8]) / e[0], (Math.sign(cv.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    cv.multiplyScalar(2 / cv.dot(qv));
    e[2] = cv.x; e[6] = cv.y; e[10] = cv.z + 1; e[14] = cv.w;
    MIRROR.ground.visible = false;
    const prevRT = renderer.getRenderTarget();
    renderer.setRenderTarget(MIRROR.rt); renderer.clear(); renderer.render(scene, cam);
    renderer.setRenderTarget(prevRT);
    MIRROR.ground.visible = true;
  };
})();""")
rep("""  composer.render(dt);
""", """  MIRROR.render();
  composer.render(dt);
""")
open(p,'w',encoding='utf-8').write(s); print('ok')
