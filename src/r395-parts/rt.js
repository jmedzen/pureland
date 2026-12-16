/* ---------- 光追: light traced along rays through the picture itself (computers; phones stay as they were) ----------
   Every pixel sends rays into the land as the camera sees it (its depth and its light):
   · hemisphere rays find where something stands close over it: a soft, warm contact shade at joints and feet,
     and the jewel light those near things cast back onto it (bounced light, so gold warms what stands on it);
   · a glossy ray along the mirror direction picks up what a polished jewel or gold face reflects.
   While moving: few rays, half size, kept and blended over a dozen frames.
   Standing still: many rays every frame at full size, gathered without limit, so the light slowly settles into a clean, true picture,
   as a path tracer converges. Any movement returns to the moving mode at once, keeping what was gathered where it still fits.
   Nothing here can darken the land: the shade is gentle, warm, and has a floor; the bounce and reflections only add light. */
const RT = { on: RT_ON, live: true, still: false, stillT: 0, calm: 0, frames: 0, last: [], fpsN: 0, fpsT: 0, checked: false, reset: true,
  ao: 1.2, gi: 0.35, rf: 0.55 };
window.__RT = RT;
class RayLightPass extends Pass {
  constructor() {
    super(); this.needsSwap = true;
    const T = (n, w, h) => { const r = new THREE.WebGLRenderTarget(w, h, { count: n, type: THREE.HalfFloatType, depthBuffer: false });
      for (const t of r.textures) { t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; }
      if (n === 3) r.textures[2].minFilter = r.textures[2].magFilter = THREE.NearestFilter; return r; };
    this.T = T; this.w = 4; this.h = 4; this.scale = 0.5;
    this.trace = T(2, 4, 4); this.hist = { 0.5: [T(3, 4, 4), T(3, 4, 4)], 1: [T(3, 4, 4), T(3, 4, 4)] }; this.cur = null;
    this.prevVP = new THREE.Matrix4(); this.frame = 0;
    const CAM = /* glsl */`
      uniform sampler2D tDepth; uniform mat4 uProj; uniform float uNear, uFar;
      float vz(vec2 uv){ float d = texture(tDepth, uv).x; return (uNear * uFar) / ((uFar - uNear) * d - uFar); }
      vec3 vpos(vec2 uv, float z){ vec2 ndc = uv * 2.0 - 1.0; return vec3(-z * (ndc + vec2(uProj[2][0], uProj[2][1])) / vec2(uProj[0][0], uProj[1][1]), z); }
      vec2 proj(vec3 p){ vec4 c = uProj * vec4(p, 1.0); return c.xy / c.w * 0.5 + 0.5; }
      vec3 nrm(vec2 uv, vec3 c, vec2 px){
        vec3 l = vpos(uv - vec2(px.x, 0.0), vz(uv - vec2(px.x, 0.0))), r = vpos(uv + vec2(px.x, 0.0), vz(uv + vec2(px.x, 0.0)));
        vec3 d = vpos(uv - vec2(0.0, px.y), vz(uv - vec2(0.0, px.y))), u = vpos(uv + vec2(0.0, px.y), vz(uv + vec2(0.0, px.y)));
        vec3 dx = abs(r.z - c.z) < abs(c.z - l.z) ? r - c : c - l, dy = abs(u.z - c.z) < abs(c.z - d.z) ? u - c : c - d;
        vec3 n = normalize(cross(dx, dy)); return dot(n, -c) < 0.0 ? -n : n; }
      bool bad(vec3 c){ uvec3 e = floatBitsToUint(c) & 0x7f800000u; return any(equal(e, uvec3(0x7f800000u))) || min(c.r, min(c.g, c.b)) < 0.0; }`;
    const VS = `out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
    const U = () => ({ tDepth: { value: null }, uProj: { value: new THREE.Matrix4() }, uNear: { value: 0.1 }, uFar: { value: 900 } });
    // 1. trace: a few rays per pixel this frame (noisy)
    this.mTrace = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false,
      uniforms: { ...U(), tColor: { value: null }, uV2W: { value: new THREE.Matrix4() }, uPx: { value: new THREE.Vector2() }, uFrame: { value: 0 }, uRays: { value: 1 }, uRfSteps: { value: 14 }, uStill: { value: 0 } },
      vertexShader: VS, fragmentShader: /* glsl */`precision highp float;
        ${CAM}
        uniform sampler2D tColor; uniform mat4 uV2W; uniform vec2 uPx; uniform float uFrame, uRays, uRfSteps, uStill;
        in vec2 vUv; layout(location = 0) out vec4 oGI; layout(location = 1) out vec4 oRF;
        float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
        vec2 rnd(float i){ vec2 p = gl_FragCoord.xy; return fract(vec2(ign(p + vec2(5.588238, 2.13) * mod(uFrame, 64.0)), ign(p.yx + vec2(7.31, 3.7) * mod(uFrame, 64.0) + 17.0)) + vec2(0.754877669, 0.569840296) * (i + uFrame)); }
        vec3 lit(vec2 uv){ vec3 c = texture(tColor, uv).rgb; return bad(c) ? vec3(0.0) : min(c, vec3(6.0)); }
        void main(){
          float z = vz(vUv), dist = -z;
          if (dist > 420.0) { oGI = vec4(0.0, 0.0, 0.0, 1.0); oRF = vec4(0.0); return; }
          vec3 P = vpos(vUv, z), N = nrm(vUv, P, uPx);
          vec3 Nw = (uV2W * vec4(N, 0.0)).xyz, Pw = (uV2W * vec4(P, 1.0)).xyz;
          // the ground, the pools and what is seen through them: the clear ground and water write no depth of their own,
          // so the depth here belongs to what lies below them; they keep their own mirror and are left as they are
          if (Pw.y < 0.08) { oGI = vec4(0.0, 0.0, 0.0, 1.0); oRF = vec4(0.0); return; }
          vec3 t1 = normalize(abs(N.y) < 0.9 ? cross(N, vec3(0.0, 1.0, 0.0)) : cross(N, vec3(1.0, 0.0, 0.0))), t2 = cross(N, t1);
          // --- hemisphere rays: contact shade + bounced jewel light
          float R = clamp(0.45 + dist * 0.03, 0.45, 3.2), thick = 0.35 + dist * 0.02;
          vec3 P0 = P + N * (0.01 + dist * 0.0015);
          float vis = 0.0; vec3 bounce = vec3(0.0);
          for (int k = 0; k < 8; k++) {
            if (float(k) >= uRays) break;
            vec2 u = rnd(float(k)); float r = sqrt(u.x), ph = 6.2831853 * u.y;
            vec3 dir = t1 * (r * cos(ph)) + t2 * (r * sin(ph)) + N * sqrt(max(0.0, 1.0 - u.x));
            float occ = 0.0, jit = fract(u.x * 7.13 + u.y * 3.1);
            // every other ray reaches farther: the broad soft shade under an overhang, a canopy, between the halls' pillars
            float Rk = (k % 2 == 1) ? R * 3.5 : R, wk = (k % 2 == 1) ? 0.65 : 1.0;
            for (int j = 0; j < 10; j++) {
              float s = (float(j) + jit) / 10.0; s = s * s * Rk;
              vec3 q = P0 + dir * s; vec2 uq = proj(q);
              if (uq.x < 0.0 || uq.y < 0.0 || uq.x > 1.0 || uq.y > 1.0 || q.z > -0.1) break;
              float dz = vz(uq) - q.z;
              if (dz > 0.0 && dz < thick * (Rk / R)) { occ = (1.0 - s / Rk) * wk; bounce += lit(uq) * occ; break; }
            }
            vis += 1.0 - occ;
          }
          float n = max(uRays, 1.0);
          oGI = vec4(bounce / n, vis / n);
          // --- mirror ray (glossy). The ground and the pools already mirror the land in their own way, so they are left as they are.
          oRF = vec4(0.0);
          if (Nw.y > 0.92 && Pw.y < 0.35) return;
          vec2 g = rnd(11.0); float gr = 0.09 * sqrt(g.x), gp = 6.2831853 * g.y;
          vec3 V = normalize(P), Rd = normalize(reflect(V, N) + (t1 * cos(gp) + t2 * sin(gp)) * gr);
          if (dot(Rd, N) < 0.02) return;
          float maxT = 34.0, prevT = 0.0, jit = rnd(13.0).x;
          for (int j = 0; j < 32; j++) {
            if (float(j) >= uRfSteps) break;
            float s = (float(j) + jit) / uRfSteps; float tt = 0.05 + s * s * maxT;
            vec3 q = P0 + Rd * tt; vec2 uq = proj(q);
            if (uq.x < 0.0 || uq.y < 0.0 || uq.x > 1.0 || uq.y > 1.0 || q.z > -0.1) break;
            float sz = vz(uq), dz = sz - q.z;
            if (dz > 0.0 && dz < 0.4 + tt * 0.06 && sz > -420.0) {
              float a = prevT, b = tt;   // refine the hit
              for (int m = 0; m < 5; m++) { float c = 0.5 * (a + b); vec3 qm = P0 + Rd * c; vec2 um = proj(qm); if (vz(um) - qm.z > 0.0) b = c; else a = c; }
              vec2 uh = proj(P0 + Rd * b);
              vec2 e = smoothstep(vec2(0.0), vec2(0.08), uh) * smoothstep(vec2(0.0), vec2(0.08), 1.0 - uh);
              float conf = e.x * e.y * (1.0 - smoothstep(0.5, 1.0, b / maxT));
              oRF = vec4(lit(uh) * conf, conf); break;
            }
            prevT = tt;
          }
        }`,
    });
    // 2. gather: blend this frame's rays into what was gathered before, following each point from where it was last frame
    this.mGather = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false,
      uniforms: { ...U(), tGI: { value: null }, tRF: { value: null }, hGI: { value: null }, hRF: { value: null }, hMeta: { value: null }, uV2W: { value: new THREE.Matrix4() }, uPrevVP: { value: new THREE.Matrix4() }, uCap: { value: 10 }, uReset: { value: 1 } },
      vertexShader: VS, fragmentShader: /* glsl */`precision highp float;
        ${CAM}
        uniform sampler2D tGI, tRF, hGI, hRF, hMeta; uniform mat4 uV2W, uPrevVP; uniform float uCap, uReset;
        in vec2 vUv; layout(location = 0) out vec4 oGI; layout(location = 1) out vec4 oRF; layout(location = 2) out vec4 oMeta;
        void main(){
          float z = vz(vUv), dist = -z;
          vec4 gi = texture(tGI, vUv), rf = texture(tRF, vUv);
          if (dist > 420.0) { oGI = gi; oRF = rf; oMeta = vec4(0.0, dist, 0.0, 1.0); return; }
          vec4 W = uV2W * vec4(vpos(vUv, z), 1.0), pc = uPrevVP * W; vec2 pu = pc.xy / pc.w * 0.5 + 0.5;
          vec4 meta = texture(hMeta, pu); float cnt = meta.x;
          bool ok = uReset < 0.5 && pc.w > 0.0 && all(greaterThan(pu, vec2(0.0))) && all(lessThan(pu, vec2(1.0))) && abs(meta.y - pc.w) < 0.025 * pc.w + 0.02;
          if (!ok) cnt = 0.0;
          float a = 1.0 / (cnt + 1.0);
          vec4 hg = texture(hGI, pu), hr = texture(hRF, pu);
          oGI = cnt > 0.0 ? mix(hg, gi, a) : gi; oRF = cnt > 0.0 ? mix(hr, rf, a) : rf;
          if (bad(oGI.rgb) || bad(vec3(oGI.a, oRF.a, 0.0)) || bad(oRF.rgb)) { oGI = vec4(0.0, 0.0, 0.0, 1.0); oRF = vec4(0.0); cnt = 0.0; }
          oMeta = vec4(min(cnt + 1.0, uCap), dist, 0.0, 1.0);
        }`,
    });
    // 3. light the picture: gentle warm contact shade, bounced jewel light, glossy reflections on polished faces
    this.mLight = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false,
      uniforms: { ...U(), tColor: { value: null }, hGI: { value: null }, hRF: { value: null }, hMeta: { value: null }, uPx: { value: new THREE.Vector2() }, uLo: { value: new THREE.Vector2() }, uAO: { value: 0.75 }, uGI: { value: 0.55 }, uRF: { value: 0.6 }, uDbg: { value: 0 } },
      vertexShader: VS, fragmentShader: /* glsl */`precision highp float;
        ${CAM}
        uniform sampler2D tColor, hGI, hRF, hMeta; uniform vec2 uPx, uLo; uniform float uAO, uGI, uRF, uDbg;
        in vec2 vUv; layout(location = 0) out vec4 oC;
        void main(){
          vec4 c4 = texture(tColor, vUv); vec3 col = c4.rgb;
          float z = vz(vUv), dist = -z;
          if (dist > 420.0 || bad(col)) { oC = vec4(col, 1.0); return; }
          // depth-aware upsample of the gathered light
          vec4 gi = vec4(0.0), rf = vec4(0.0); float wsum = 0.0, cnt = 0.0;
          for (int i = 0; i < 4; i++) {
            vec2 o = (vec2(float(i & 1), float(i >> 1)) - 0.5) * uLo; vec2 uv = vUv + o;
            vec4 m = texture(hMeta, uv); float w = exp(-abs(m.y - dist) / (0.02 * dist + 0.02)) + 1e-4;
            gi += texture(hGI, uv) * w; rf += texture(hRF, uv) * w; cnt += m.x * w; wsum += w;
          }
          gi /= wsum; rf /= wsum; cnt /= wsum;
          float k = clamp(cnt / 3.0, 0.0, 1.0) * (1.0 - smoothstep(160.0, 400.0, dist));   // a first, still noisy frame is shown faintly
          float mx = max(col.r, max(col.g, col.b));
          vec3 alb = clamp(col / (mx + 0.08), 0.0, 1.0);
          // warm, never grey and never deep: at most a soft amber shade where two things meet
          float sh = clamp((1.0 - gi.a) * uAO * k, 0.0, 0.5);
          vec3 c = col * mix(vec3(1.0), vec3(0.8, 0.71, 0.62), sh);
          // jewel light bounced from what stands near: it tints, it never lifts a surface past its own light, so deep jewels stay deep
          c += min(gi.rgb, col * 0.8) * alb * uGI * k;
          vec3 P = vpos(vUv, z), N = nrm(vUv, P, uPx);
          float nv = clamp(dot(N, -normalize(P)), 0.0, 1.0);
          float gold = clamp((min(col.r, col.g) - col.b) / (mx + 1e-4) * 1.8, 0.0, 1.0) * smoothstep(0.3, 0.7, col.g / (col.r + 1e-4));
          float F0 = mix(0.03, 0.35, gold), F = F0 + (1.0 - F0) * pow(1.0 - nv, 5.0);
          vec3 tint = mix(vec3(1.0), alb, gold * 0.75);
          float rk = F * uRF * k * rf.a;
          c = c * (1.0 - 0.3 * rk) + rf.rgb * tint * F * uRF * k;
          oC = vec4(max(c, vec3(0.0)), 1.0);
          if (uDbg > 0.5) oC = vec4(uDbg < 1.5 ? vec3(gi.a) : uDbg < 2.5 ? gi.rgb : uDbg < 3.5 ? rf.rgb : uDbg < 4.5 ? 0.5 + 0.5 * N : col, 1.0);
        }`,
    });
    this.quad = new FullScreenQuad(null);
  }
  setSize(w, h) { this.w = w; this.h = h; this.cur = null; RT.reset = true;
    this.trace.setSize(Math.max(1, Math.round(w * this.scale)), Math.max(1, Math.round(h * this.scale)));
    for (const s of [0.5, 1]) for (const r of this.hist[s]) r.setSize(Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s))); }
  render(renderer, writeBuffer, readBuffer) {
    const still = RT.still, s = still ? 1 : 0.5;
    const tw = Math.max(1, Math.round(this.w * s)), th = Math.max(1, Math.round(this.h * s));
    if (this.scale !== s || this.trace.width !== tw) { this.scale = s; this.trace.setSize(tw, th); }
    camera.updateMatrixWorld();
    const set = (m, extra) => { const u = m.uniforms; u.tDepth.value = readBuffer.depthTexture; u.uProj.value.copy(camera.projectionMatrix); u.uNear.value = camera.near; u.uFar.value = camera.far; if (u.uV2W) u.uV2W.value.copy(camera.matrixWorld); Object.assign(m, extra); };
    // trace
    const mt = this.mTrace; set(mt); mt.uniforms.tColor.value = readBuffer.texture; mt.uniforms.uPx.value.set(1 / this.w, 1 / this.h);
    mt.uniforms.uFrame.value = ++this.frame; mt.uniforms.uRays.value = still ? 6 : 2; mt.uniforms.uRfSteps.value = still ? 30 : 14; mt.uniforms.uStill.value = still ? 1 : 0;
    this.quad.material = mt; renderer.setRenderTarget(this.trace); this.quad.render(renderer);
    // gather
    const pair = this.hist[s], dest = pair[0] === this.cur ? pair[1] : pair[0], src = this.cur || dest;
    const mg = this.mGather; set(mg);
    Object.assign(mg.uniforms, {}); const ug = mg.uniforms;
    ug.tGI.value = this.trace.textures[0]; ug.tRF.value = this.trace.textures[1];
    ug.hGI.value = src.textures[0]; ug.hRF.value = src.textures[1]; ug.hMeta.value = src.textures[2];
    ug.uPrevVP.value.copy(this.prevVP); ug.uCap.value = still ? 600 : 10; ug.uReset.value = (RT.reset || !this.cur) ? 1 : 0;
    this.quad.material = mg; renderer.setRenderTarget(dest); this.quad.render(renderer);
    this.cur = dest; RT.reset = false; RT.frames++;
    // light
    const ml = this.mLight; set(ml); const ul = ml.uniforms;
    ul.tColor.value = readBuffer.texture; ul.hGI.value = dest.textures[0]; ul.hRF.value = dest.textures[1]; ul.hMeta.value = dest.textures[2];
    ul.uPx.value.set(1 / this.w, 1 / this.h); ul.uLo.value.set(1 / dest.width, 1 / dest.height); ul.uDbg.value = RT.dbgView || 0; ul.uAO.value = RT.ao; ul.uGI.value = RT.gi; ul.uRF.value = RT.rf;
    this.quad.material = ml; renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.quad.render(renderer);
    this.prevVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (RT.dbgOn) { const rd = t => { const x = new Uint16Array(4); renderer.readRenderTargetPixels(t, t.width >> 1, t.height >> 1, 1, 1, x); return Array.from(x); }; RT.dbg = { w: rd(writeBuffer), r: rd(readBuffer), tr: rd(this.trace), same: writeBuffer === readBuffer, wsz: [writeBuffer.width, writeBuffer.height], rsz: [readBuffer.width, readBuffer.height] }; RT.dbgOn = false; }
  }
}
const rayLight = new RayLightPass(); rayLight.enabled = RT.on; RT.pass = rayLight; RT.renderer = renderer; RT.composer = composer;
composer.addPass(rayLight);
// still or moving: called once a frame before the picture is drawn
RT.update = (dt, startedNow) => {
  if (!RT.on) { rayLight.enabled = false; RT.still = false; RT.calm = Math.max(0, RT.calm - dt); return; }
  const k = [player.x, player.z, player.feet, player.yaw, player.pitch];
  const moved = RT.last.length === 0 || k.some((v, i) => Math.abs(v - RT.last[i]) > (i === 2 ? 4e-3 : 1e-4));
  RT.last = k;
  RT.stillT = moved ? 0 : RT.stillT + dt;
  const wasStill = RT.still;
  RT.still = RT.force ? RT.force === 'still' : startedNow && RT.stillT > 0.7;
  if (RT.still && !wasStill) RT.frames = 0;
  RT.calm = Math.max(0, Math.min(1, RT.calm + (RT.still ? dt : -3 * dt)));   // the gentle breathing sway of the view rests while one stands still
  // a computer too slow for rays while moving keeps them only for standing still
  if (startedNow && !RT.still && RT.live && !RT.checked) {
    RT.fpsN++; RT.fpsT += dt;
    if (RT.fpsT > 3) { RT.checked = true; if (RT.fpsN / RT.fpsT < 28) RT.live = false; }
  }
  const en = RT.still || RT.live;
  if (en && !rayLight.enabled) RT.reset = true;
  rayLight.enabled = en;
};
addEventListener('keydown', e => { if (e.code === 'KeyL' && !e.repeat && RT_ON) { RT.on = !RT.on; RT.reset = true; } });
