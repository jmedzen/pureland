/* ---------- 第六階段：念佛（具足十念、金蓮花猶如日輪）・第十二觀普觀・第十四至十六觀九品往生 ----------
   Everything here is made of light, soft and translucent, like the rest of the land. */
const S6 = { count: 0, ten: 0, lotusT: -99, override: null, pg: null };
{
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const m4 = new THREE.Matrix4(), m5 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), up = V(0, 1, 0);
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

  // a translucent petal of light whose colour comes from each instance
  function lightPetalMat({ opacity = 0.6, depthWrite = true, edge = 0.5 } = {}) {
    return new THREE.ShaderMaterial({
      uniforms: { ...shared, uOpacity: { value: opacity }, uFade: { value: 1 }, uEdge: { value: edge } },
      vertexShader: VS_COMMON,
      fragmentShader: FS_HEAD + /* glsl */`
        uniform float uOpacity; uniform float uFade; uniform float uEdge;
        void main(){
          vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
          float f = pow(1.0 - abs(dot(n, normalize(vViewDir))), 2.0);
          float t = vUv.y, e = abs(vUv.x - 0.5) * 2.0;
          vec3 base = mix(vec3(1.0, 0.97, 0.9), vCol, smoothstep(0.0, 0.5, t));
          float vein = pow(abs(sin(vUv.x * 3.14159 * 9.0)), 18.0) * smoothstep(0.1, 0.9, t) * 0.12;
          vec3 col = base * (0.92 + vein) + mix(vCol, vec3(1.0), 0.5) * (0.4 * f + uEdge * smoothstep(0.65, 1.0, e));
          col += vCol * 0.12 * (0.5 + 0.5 * sin(uTime * 0.9 + vWPos.x));
          float a = clamp(uOpacity + 0.22 * f, 0.0, 1.0) * uFade;
          gl_FragColor = vec4(applyFog(col), a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, side: THREE.DoubleSide, depthWrite,
    });
  }
  // place one petal: lotus transform, then turn round the axis, step out to its ring, and lean by tilt
  function petalMatrix(base, a, r0, h, tilt, s = 1) {
    m4.makeRotationY(a); m5.makeTranslation(0, h, r0); m4.multiply(m5); m5.makeRotationX(-tilt); m4.multiply(m5);
    if (s !== 1) { m5.makeScale(s, s, s); m4.multiply(m5); }
    return m4.premultiply(base);
  }
  function labelSprite(text, sub) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d');
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowColor = 'rgba(255,214,140,.95)'; x.shadowBlur = 22;
    x.font = '600 64px "Noto Serif TC","Songti TC","PMingLiU",serif'; x.fillStyle = '#7a4a10'; x.fillText(text, 256, sub ? 58 : 80);
    if (sub) { x.font = '34px "Noto Serif TC","Songti TC",serif'; x.fillStyle = '#9a6a2a'; x.fillText(sub, 256, 122); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    s.scale.set(3.2, 1.0, 1); s.renderOrder = 12; return s;
  }

  /* ---- 九品蓮華: nine lotuses in the north of the pool; each opens after its own while, as the sutra tells ---- */
  // the waits are only shown in proportion (a few seconds stand for 經宿, 七日, 六劫, 十二大劫)
  const GRADES = [
    { name: '上品上生', sub: '乘金剛臺', c: '#ffd45e', l: '#fff3c0', wait: 0 },
    { name: '上品中生', sub: '紫金臺・經宿即開', c: '#d9a8ff', l: '#ffe6a8', wait: 4 },
    { name: '上品下生', sub: '一日一夜蓮花乃開', c: '#ffc85a', l: '#fff0c4', wait: 8 },
    { name: '中品上生', sub: '蓮花尋開', c: '#fff6ea', l: '#ffffff', wait: 2 },
    { name: '中品中生', sub: '經於七日蓮花乃敷', c: '#ffc2da', l: '#fff0f6', wait: 14 },
    { name: '中品下生', sub: '生經七日', c: '#c4e2ff', l: '#eef7ff', wait: 14 },
    { name: '下品上生', sub: '經七七日蓮花乃敷', c: '#ffd8b8', l: '#fff4e8', wait: 26 },
    { name: '下品中生', sub: '經於六劫蓮花乃敷', c: '#e2d2ff', l: '#f8f0ff', wait: 36 },
    { name: '下品下生', sub: '滿十二大劫蓮花方開', c: '#ffeaa0', l: '#fff8dc', wait: 48 },
  ];
  const CYCLE = 62, RINGS = [{ n: 10, L: 1.55, W: 0.42, r0: 0.34, h: 0.0, open: 0.32, shut: 1.5, curl: 0.22 },
    { n: 8, L: 1.32, W: 0.38, r0: 0.27, h: 0.06, open: 0.72, shut: 1.62, curl: 0.24 },
    { n: 6, L: 1.06, W: 0.33, r0: 0.2, h: 0.12, open: 1.08, shut: 1.74, curl: 0.26 }];
  const PER = RINGS.reduce((a, r) => a + r.n, 0);
  const nine = [];
  const ringGeo = RINGS.map(r => petalGeometry(r.L, r.W, r.curl));
  const nineSet = lotusSet(GRADES.length, { mat: refPetalMat({ opacity: 0.74, depthWrite: true }), tips: (k, r) => r.ri % 2 ? GRADES[k].c : GRADES[k].l === '#ffffff' ? '#f4e6dc' : GRADES[k].c });
  GRADES.forEach((gr, k) => {
    const pool = GRADE_POOLS[k];   // each of the nine grades has a pool of its own; the higher the grade, the larger its flower
    const x = pool.x, z = pool.z, S = [1.75, 1.68, 1.6, 1.5, 1.45, 1.4, 1.32, 1.26, 1.2][k];
    const base = new THREE.Matrix4().compose(V(x, WATER_Y + 0.05, z), q.setFromAxisAngle(up, k * 0.7), sc.set(S, S, S));
    const pad = new THREE.Mesh(padGeo, padMat); pad.scale.setScalar(1.15 * S); pad.position.set(x, WATER_Y, z); scene.add(pad);
    const pod = new THREE.Mesh(REF_POD.pod, refPodMat), seeds = new THREE.Mesh(REF_POD.seeds, refSeedMat);
    for (const m of [pod, seeds]) { m.position.set(x, WATER_Y + 0.05, z); m.scale.setScalar(S * 0.92); m.renderOrder = 2; scene.add(m); }
    const soul = glowSprite(gr.l, 1.1, 2.2, 0.5); soul.position.set(x, WATER_Y + 0.75, z); scene.add(soul);   // the one born within, a small light
    const glow = glowSprite(gr.l, 1.0, 5.5, 0.0); glow.position.set(x, WATER_Y + 1.0, z); scene.add(glow);
    const lab = labelSprite(gr.name + '蓮池', gr.sub); lab.position.set(x, WATER_Y + 3.4, z + pool.hz * 0.4); lab.scale.multiplyScalar(0.85); scene.add(lab);
    nine.push({ ...gr, k, x, z, S, base, soul, glow, lab, open: gr.wait ? 0 : 1 });
  });
  // one sign over each group of three, seen from the great pool
  ['上品', '中品', '下品'].forEach((g, i) => { const l = labelSprite(g + '三池', '上生・中生・下生'); l.position.set((i - 1) * 29, WATER_Y + 6.2, -36); l.scale.multiplyScalar(1.15); scene.add(l); });
  function setLotus(meshes, idx, base, o, spin = 0, scale = 1) {
    RINGS.forEach((r, ri) => {
      const tilt = r.shut + (r.open - r.shut) * o;
      for (let i = 0; i < r.n; i++) meshes[ri].setMatrixAt(idx * r.n + i, petalMatrix(base, (i + (ri % 2) * 0.5) / r.n * 6.2832 + spin, r.r0, r.h, tilt, scale));
      meshes[ri].instanceMatrix.needsUpdate = true;
    });
  }

  /* ---- 金蓮花，猶如日輪: grows one petal with each recitation, in front of the one reciting ---- */
  const sunLotus = new THREE.Group(); sunLotus.visible = false; scene.add(sunLotus);
  const SUN_N = 10, sunPetals = [];
  const sunMat = lightPetalMat({ opacity: 0.62, depthWrite: false, edge: 0.7 });
  const sunGeo = petalGeometry(0.8, 0.24, 0.3);
  const sunMesh = new THREE.InstancedMesh(sunGeo, sunMat, SUN_N * 2); sunMesh.renderOrder = 14; sunMesh.frustumCulled = false; sunLotus.add(sunMesh);
  for (let i = 0; i < SUN_N * 2; i++) sunMesh.setColorAt(i, C(i < SUN_N ? '#ffb02e' : '#ffd877', 1.0));
  sunMesh.instanceColor.needsUpdate = true;
  for (let i = 0; i < SUN_N * 2; i++) sunPetals.push({ g: 0 });
  const sunDisc = glowSprite('#ffe9a8', 1.3, 0.9, 0.9); sunDisc.renderOrder = 15; sunLotus.add(sunDisc);
  const sunHalo = glowSprite('#ffd37a', 0.9, 3.2, 0.0); sunHalo.renderOrder = 13; sunLotus.add(sunHalo);
  const sunRays = (() => {   // a ring of soft rays, like the sun's disc
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.translate(128, 128);
    for (let i = 0; i < 48; i++) { x.rotate(Math.PI * 2 / 48); const g = x.createLinearGradient(0, 30, 0, 126); g.addColorStop(0, 'rgba(255,240,200,.9)'); g.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = g; x.fillRect(-1.6, 30, 3.2, 96); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: C('#ffe2a0', 1.2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    s.scale.set(3.4, 3.4, 1); s.renderOrder = 13; return s;
  })();
  sunLotus.add(sunRays);
  const sunBase = new THREE.Matrix4();
  function layoutSun(t) {
    const shown = Math.min(S6.ten, SUN_N);
    for (let i = 0; i < SUN_N * 2; i++) {
      const outer = i < SUN_N, j = outer ? i : i - SUN_N;
      const target = outer ? (j < shown ? 1 : 0) : (S6.ten >= SUN_N ? 1 : 0);
      const p = sunPetals[i]; p.g += (target - p.g) * 0.08;
      const a = (j + (outer ? 0 : 0.5)) / SUN_N * 6.2832 + t * 0.05;
      petalMatrix(sunBase, a, outer ? 0.12 : 0.08, outer ? 0 : 0.03, outer ? 0.42 : 0.9, Math.max(0.001, p.g) * (outer ? 1 : 0.8));
      sunMesh.setMatrixAt(i, m4);
    }
    sunMesh.instanceMatrix.needsUpdate = true;
  }

  /* ---- 第十二觀・普觀: the lotus one is born in, closing and opening ---- */
  const MY = { x: 3, z: 13.6 };
  const myRings = [{ n: 12, L: 3.0, W: 0.9, r0: 0.95, h: 0.0, open: 0.16, shut: 1.62, curl: 0.12 },
    { n: 10, L: 2.3, W: 0.74, r0: 0.75, h: 0.05, open: 0.36, shut: 1.74, curl: 0.14 }];
  const myMat = refPetalMat({ opacity: 0.3, depthWrite: false });
  const mySet = lotusSet(1, { mat: myMat, renderOrder: 9 }), myMeshes = mySet.meshes; mySet.visible = false;
  const MY_R = 3.4, myBase = new THREE.Matrix4().makeTranslation(MY.x, WATER_Y + 0.05, MY.z).multiply(new THREE.Matrix4().makeScale(MY_R, MY_R * 0.85, MY_R));
  const myPad = new THREE.Mesh(padGeo, padMat); myPad.scale.setScalar(4.4); myPad.position.set(MY.x, WATER_Y, MY.z); myPad.visible = false; scene.add(myPad);
  // the golden seed-head one sits and then stands upon
  const myPod = new THREE.Mesh(REF_POD.pod, refPodMat), mySeeds = new THREE.Mesh(REF_POD.seeds, refSeedMat);
  for (const m of [myPod, mySeeds]) { m.position.set(MY.x, WATER_Y + 0.05, MY.z); m.scale.set(MY_R * 0.6, MY_R * 0.35, MY_R * 0.6); m.renderOrder = 8; m.visible = false; scene.add(m); }
  const myGlow = glowSprite('#ffe0a0', 0.9, 5, 0); myGlow.position.set(MY.x, WATER_Y + 1.4, MY.z); scene.add(myGlow);
  function setMine(o) {
    mySet.set(0, myBase, o);
  }
  const SEAT_EYE = WATER_Y + 0.05 + 1.5;   // seated cross-legged on the lotus

  // 有五百色光來照身: five hundred rays of many colours, all coming to the one seated
  const RAYS = 500;
  const rayGeo = new THREE.CylinderGeometry(0.5, 0.1, 1, 8, 1, true); rayGeo.translate(0, 0.5, 0);
  const rayMat = new THREE.ShaderMaterial({
    uniforms: { ...shared, uFade: { value: 0 } },
    vertexShader: VS_COMMON,
    fragmentShader: FS_HEAD + /* glsl */`
      uniform float uFade;
      void main(){
        float t = vUv.y;   // 0 near the body, 1 far away
        float soft = pow(abs(dot(normalize(vN), normalize(vViewDir))), 1.4);   // soft edges, a beam of light and not a rod
        float run = 0.55 + 0.45 * sin(uTime * 2.6 + t * 22.0 + vWPos.y * 0.3);    // light flowing in toward the body
        float a = smoothstep(0.0, 0.08, t) * pow(1.0 - t, 0.6) * run * soft * smoothstep(1.2, 5.0, vDepth);
        vec3 flow = 0.55 + 0.45 * cos(6.2832 * (t * 1.4 - uTime * 0.25 + vCol.r * 0.7 + vCol.b * 0.3 + vec3(0.0, 0.33, 0.67)));
        vec3 c = mix(vCol, flow, 0.4);
        c = mix(c, vec3(1.0, 0.9, 0.65), 0.12 * (1.0 - t));
        gl_FragColor = vec4(c * a * 0.82 * uFade, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
  const rays = new THREE.InstancedMesh(rayGeo, rayMat, RAYS); rays.renderOrder = 11; rays.frustumCulled = false; rays.visible = false;
  {
    const center = V(MY.x, SEAT_EYE - 0.4, MY.z), d = V(0, 0, 0);
    for (let i = 0; i < RAYS; i++) {
      const west = Math.random() < 0.35, az = west ? Math.PI + (Math.random() - 0.5) * 1.2 : Math.random() * 6.2832, el = west ? 0.05 + Math.random() * 0.5 : 0.12 + Math.pow(Math.random(), 0.8) * 1.3;
      d.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
      const L = 45 + Math.random() * 55, start = 1.0 + Math.random() * 0.8;
      q.setFromUnitVectors(up, d);
      m4.compose(center.clone().addScaledVector(d, start), q, sc.set(0.42 + Math.random() * 0.5, L, 0.42 + Math.random() * 0.5));
      rays.setMatrixAt(i, m4);
      rays.setColorAt(i, new THREE.Color().setHSL((i * 0.618034) % 1, 1.0, 0.56));   // 五百色: each ray its own colour
    }
    rays.instanceColor.needsUpdate = true;
  }
  scene.add(rays);

  // 見佛菩薩滿虛空中: Buddhas and bodhisattvas of light, seated in the sky all round
  const SKYN = LOW ? 72 : 160;
  const bud = HOLY_KIT.holyMat({ ...HOLY_KIT.BUDDHA_COL, opacity: 0.66 }), bod = HOLY_KIT.holyMat({ ...HOLY_KIT.BODHI_COL, opacity: 0.66 });
  [bud, bod].forEach(m => { m.depthWrite = false; m.uniforms.uFade.value = 0; });
  const nBod = Math.round(SKYN / 3), nBud = SKYN - nBod;
  const skyBud = new THREE.InstancedMesh(HOLY_KIT.miniGeo, bud, nBud), skyBod = new THREE.InstancedMesh(HOLY_KIT.figureGeo('guanyin', false), bod, nBod);
  const skyLights = [], skyPts = [];
  {
    let ib = 0, io = 0; const o = new THREE.Object3D();
    for (let i = 0; i < SKYN; i++) {
      const golden = 2.39996, az = i * golden + 0.4, el = 0.12 + Math.pow(i / SKYN, 0.85) * 1.05, R = 30 + (i * 37 % 41);
      const p = V(MY.x + Math.cos(el) * Math.sin(az) * R, SEAT_EYE + Math.sin(el) * R * 0.9 + 3, MY.z + Math.cos(el) * Math.cos(az) * R);
      const H = 3.2 + (i % 5) * 0.35;
      o.position.copy(p); o.rotation.set(0, Math.atan2(MY.x - p.x, MY.z - p.z), 0); o.scale.setScalar(H); o.updateMatrix();
      const isBod = i % 3 === 1 && io < nBod;
      if (isBod) skyBod.setMatrixAt(io++, o.matrix); else if (ib < nBud) skyBud.setMatrixAt(ib++, o.matrix); else skyBod.setMatrixAt(io++, o.matrix);
      skyPts.push(p.x, p.y + H * 0.5, p.z); skyLights.push(...C(isBod ? '#ffd2c0' : '#ffe0a0', 1).toArray());
      skyPts.push(p.x, p.y + H * 0.05, p.z); skyLights.push(...C(['#ffb6c8', '#a8c8ff', '#fff0c0', '#c8f0d8'][i % 4], 1).toArray());   // each on a lotus of light
    }
  }
  [skyBud, skyBod].forEach(m => { m.renderOrder = 10; m.frustumCulled = false; m.visible = false; scene.add(m); });
  const haloG = new THREE.BufferGeometry();
  haloG.setAttribute('position', new THREE.Float32BufferAttribute(skyPts, 3)); haloG.setAttribute('color', new THREE.Float32BufferAttribute(skyLights, 3));
  const haloPts = new THREE.Points(haloG, new THREE.PointsMaterial({ map: GLOW, size: 9, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  haloPts.renderOrder = 9; haloPts.visible = false; scene.add(haloPts);

  /* ---- DOM: the 念佛 button and the words rising ---- */
  const pray = document.getElementById('pray'), btnNf = document.getElementById('btnNf'), btnPg = document.getElementById('btnPg');
  const nfCount = btnNf.querySelector('.n'), veil = document.getElementById('veil'), rise = document.getElementById('rise');
  function nianfo() {
    if (!started || S6.pg && S6.pg.lock) return;
    const now = performance.now(); if (now - (S6.last || 0) < 450) return; S6.last = now;
    S6.count++; if (simT - S6.lotusT > 40 && S6.ten >= SUN_N) S6.ten = 0;
    S6.ten = Math.min(S6.ten + 1, SUN_N); S6.lotusT = simT;
    nfCount.textContent = S6.count;
    btnNf.setAttribute('aria-label', '念佛，已念 ' + S6.count + ' 聲');
    const w = document.createElement('div'); w.className = 'word'; w.textContent = '南無阿彌陀佛'; rise.appendChild(w); setTimeout(() => w.remove(), 3200);
    if (audio.nianfo) audio.nianfo(S6.ten);
    // each recitation lights one more lotus in the pool
    const l = lotuses[(S6.count * 7) % lotuses.length]; l.boost = 1;
    sunLotus.visible = true;
    if (S6.ten === 1) S6.override = { sel: ['nianfo', '已念 1 聲'], until: simT + 9 };
    else if (S6.ten < SUN_N) S6.override = { sel: ['nianfo', '已念 ' + S6.ten + ' 聲，' + '具足十念，尚餘 ' + (SUN_N - S6.ten) + ' 聲'], until: simT + 9 };
    else if (S6.ten === SUN_N && !S6.done10) {
      S6.done10 = true; S6.override = { sel: ['tenNian', '十念具足，金蓮花猶如日輪，住其人前'], until: simT + 18 };
      btnPg.hidden = false;
      setTimeout(() => tip(isTouch ? '可按「普觀」，於蓮華中作合想、開想' : '可按「普觀」或 Enter 鍵，於蓮華中作合想、開想', 7000), 1500);
      if (audio.rainChime) audio.rainChime();
    }
  }
  btnNf.addEventListener('click', nianfo);
  btnPg.addEventListener('click', () => (S6.pg && S6.pg.lock ? endPuguan() : startPuguan()));
  addEventListener('keydown', e => {
    if (!started || e.repeat) return;
    if (e.code === 'KeyN') nianfo();
    else if (e.code === 'Enter' && !btnPg.hidden) (S6.pg && S6.pg.lock ? endPuguan() : startPuguan());
  });

  /* ---- 普觀 timeline (seconds) ---- */
  const PG_T = { veil: 1.6, shut: 3.2, open0: 12, open1: 17.5, rays0: 13, rays1: 22, sky0: 17, sky1: 24, end: 40 };
  function startPuguan(at = 0) {
    if (!started) return;
    S6.pg = { t0: simT - at, lock: true, moved: false, beat: {} };
    veil.classList.add('on'); btnPg.textContent = '出定'; btnPg.setAttribute('aria-pressed', 'true');
    sunLotus.visible = false; S6.ten = 0; S6.done10 = false; S6.override = null;
  }
  function endPuguan() {
    const pg = S6.pg; if (!pg) return;
    pg.lock = false; pg.ended = simT; btnPg.textContent = '普觀'; btnPg.setAttribute('aria-pressed', 'false'); veil.classList.remove('on');
    if (!pg.moved) placeOnLotus();
    S6.override = { sel: ['pg3'], until: simT + 14 };
    tip('出定。蓮華留在池中，可自行走動', 4500);
  }
  function placeOnLotus() {
    if (player.flying) setFlying(false);
    Object.assign(player, { x: MY.x, z: MY.z, yaw: 0, pitch: 0.08, vy: 0 });
    S6.pg.moved = true; myMeshes.forEach(m => { m.visible = true; }); myPad.visible = true; myPod.visible = mySeeds.visible = true;
  }
  /* ---- first entry: born by transformation in a lotus of the pool; the flower opens and one steps down from the seat ---- */
  // 「自見生於西方極樂世界，於蓮華中結跏趺坐」；「即下金臺，禮佛合掌讚歎世尊」
  const BT = { veil: 0.9, open0: 5, open1: 10, rays0: 5.2, rays1: 17.2, stand: 16.5, step: 18, done: 20.2 };
  const STAND_EYE = () => WATER_Y + 0.62 + EYE, GROUND_EYE = () => WATER_Y + 0.05 + EYE;   // EYE is set further on
  let birthEye = null;
  S6.birth = () => {
    if (!started) return;
    S6.pg = { t0: simT, lock: true, moved: false, beat: {}, birth: true };
    veil.classList.add('on'); placeOnLotus(); player.pitch = 0.02;
  };
  S6.skipBirth = () => { const pg = S6.pg; if (pg && pg.birth && pg.lock) { pg.lock = false; pg.ended = simT; birthEye = null; veil.classList.remove('on'); S6.override = null; } };
  function endBirth() {
    const pg = S6.pg; pg.lock = false; pg.ended = simT; birthEye = null;
    if (player.flying) setFlying(false);
    player.feet = WATER_Y + 0.05; player.y = GROUND_EYE(); player.vy = 0;
    setTimeout(() => tip(isTouch ? '左下圓盤行走；右下按鈕跳躍、飛行；「念佛」持名' : 'WASD 行走，滑鼠轉頭；空白鍵跳躍，連按兩下或按 F 飛行；N 念佛', 7000), 1200);
  }
  S6.seatEye = () => S6.pg && S6.pg.lock && S6.pg.moved ? (birthEye !== null ? birthEye : SEAT_EYE) : null;

  /* ---- each frame ---- */
  S6.update = (t, dt) => {
    // 九品: all close together at the start of the cycle, then each opens after its own wait
    const u = t % CYCLE;
    for (const n of nine) {
      let target;
      if (!n.wait) target = 1;
      else if (u < 3) target = n.open > 0.5 ? 1 - ease(u / 3) : 0;
      else target = ease((u - 3 - n.wait) / 3.5);
      n.open += (target - n.open) * Math.min(1, dt * 3);
      nineSet.set(n.k, n.base, n.open, Math.sin(t * 0.2 + n.k) * 0.04);
      n.soul.material.opacity = 0.35 + 0.45 * n.open;
      n.glow.material.opacity = 0.32 * n.open;
      const d = Math.hypot(player.x - n.x, player.z - n.z);
      n.lab.material.opacity = Math.max(0, Math.min(1, (30 - d) / 10)) * (0.6 + 0.4 * n.open);
    }
    // pool lotuses brightened by recitation
    for (const l of lotuses) if (l.boost) {
      const gl = l.g.children[3]; gl.material.opacity = 0.32 + 0.7 * l.boost; gl.scale.setScalar(4.2 * (1 + 0.8 * l.boost));
      l.boost = Math.max(0, l.boost - dt / 25); if (!l.boost) { gl.material.opacity = 0.32; gl.scale.setScalar(4.2); }
    }
    // the golden lotus in front of the one reciting
    if (sunLotus.visible) {
      const age = t - S6.lotusT, full = S6.ten >= SUN_N;
      const fade = Math.max(0, Math.min(1, ((full ? 60 : 30) - age) / 4));
      if (fade <= 0) { sunLotus.visible = false; S6.ten = 0; S6.done10 = false; }
      const fw = V(-Math.sin(player.yaw) * Math.cos(player.pitch), Math.sin(player.pitch), -Math.cos(player.yaw) * Math.cos(player.pitch));
      sunLotus.position.copy(camera.position).addScaledVector(fw, 2.8).add(V(0, -0.3 + Math.sin(t * 0.8) * 0.04, 0));
      sunBase.makeTranslation(0, 0, 0);
      layoutSun(t);
      const k = S6.ten / SUN_N, glow = full ? 1 : k * 0.6;
      sunMat.uniforms.uFade.value = fade;
      sunDisc.material.opacity = (0.25 + 0.75 * glow) * fade; sunDisc.scale.setScalar(0.3 + 0.8 * glow);
      sunHalo.material.opacity = 0.55 * glow * fade; sunHalo.scale.setScalar(2.4 + 1.4 * glow);
      sunRays.material.opacity = (full ? 0.75 : 0) * fade; sunRays.material.rotation = t * 0.05;
    }
    // 普觀
    const pg = S6.pg;
    if (pg && pg.birth) {
      const T = t - pg.t0;
      if (pg.lock && T >= BT.veil) veil.classList.remove('on');
      const o = !pg.lock ? 1 : T < BT.open0 ? 0 : ease((T - BT.open0) / (BT.open1 - BT.open0));
      setMine(o);
      myMat.uniforms.uOpacity.value = 0.5 + 0.22 * o;
      myGlow.material.opacity = 0.08 + 0.4 * (1 - o) * (0.85 + 0.15 * Math.sin(t * 1.4));
      const rf = pg.lock ? Math.min(ease((T - BT.rays0) / 1.6), 1 - ease((T - BT.rays1) / 2.2)) : 0;
      rayMat.uniforms.uFade.value = rf; rays.visible = rf > 0.001; myGlow.material.opacity += 0.45 * rf;   // the body itself grows bright where the rays meet
      if (pg.lock) {
        // rise to stand on the open flower, then step forward and down onto the water
        const a = ease((T - BT.stand) / (BT.step - BT.stand)), b = ease((T - BT.step) / (BT.done - BT.step));
        // as the flower opens the eye rises a little and looks down over the ring of petals to the pool beyond
        // the eye rises above and a little behind the seat, so the whole opening flower is seen round about
        const LIFT = 2.3, BACK = 1.7, LOOK = -0.62;
        if (T < BT.stand) { birthEye = SEAT_EYE + LIFT * o; player.pitch = 0.02 + (LOOK - 0.02) * o; player.x = MY.x; player.z = MY.z + BACK * o; }
        else {
          birthEye = SEAT_EYE + LIFT + (STAND_EYE() - SEAT_EYE - LIFT) * a + (GROUND_EYE() - STAND_EYE()) * b + Math.sin(b * Math.PI) * 0.35;
          player.x = MY.x; player.z = MY.z + BACK * (1 - a) - 3.4 * b; player.pitch = LOOK + (0.02 - LOOK) * a - 0.12 * Math.sin(b * Math.PI);
        }
        const beat = (key, at, until, note) => { if (T >= at && !pg.beat[key]) { pg.beat[key] = 1; S6.override = { sel: [key, note], until: pg.t0 + until }; } };
        beat('pg1', BT.veil, BT.open0 + 0.5, '於蓮華中化生，結跏趺坐');
        beat('pg2', BT.open0 + 0.5, BT.stand, '蓮華開時，五百色光來照身');
        beat('birth', BT.stand, BT.done + 9, '佛及菩薩俱放光明，照行者身；華開見佛，下蓮華臺');
        if (T >= BT.open0 && !pg.beat.sound) { pg.beat.sound = 1; if (audio.puguan) audio.puguan(); }
        if (T >= BT.done) endBirth();
      }
    } else if (pg) {
      const T = t - pg.t0;
      if (pg.lock && !pg.moved && T >= PG_T.veil) placeOnLotus();
      if (pg.lock && T >= PG_T.veil + 0.4) veil.classList.remove('on');
      let o;
      if (!pg.lock) o = 1; else o = T < PG_T.open0 ? 0 : ease((T - PG_T.open0) / (PG_T.open1 - PG_T.open0));
      setMine(o);
      myMat.uniforms.uOpacity.value = 0.5 + 0.22 * o;   // seen from within, the closed petals are a thin veil of light
      myGlow.material.opacity = pg.moved ? 0.08 + 0.4 * (1 - o) * (0.85 + 0.15 * Math.sin(t * 1.4)) : 0;
      const rf = pg.lock ? Math.min(ease((T - PG_T.rays0) / 2.5), 1 - ease((T - PG_T.rays1) / 4)) : 0;
      rayMat.uniforms.uFade.value = rf; rays.visible = rf > 0.001;
      const since = pg.lock ? 0 : t - pg.ended;
      const sf = Math.min(ease((T - PG_T.sky0) / (PG_T.sky1 - PG_T.sky0)), 1 - ease((since - 50) / 10));
      bud.uniforms.uFade.value = bod.uniforms.uFade.value = sf; haloPts.material.opacity = 0.8 * sf;
      skyBud.visible = skyBod.visible = haloPts.visible = sf > 0.001;
      // the words of the sutra, step by step
      const beat = (key, at, until, note) => { if (pg.lock && T >= at && !pg.beat[key]) { pg.beat[key] = 1; S6.override = { sel: [key, note], until: pg.t0 + until }; } };
      beat('pg1', PG_T.veil + 0.6, PG_T.open0, '於蓮華中結跏趺坐');
      beat('pg2', PG_T.open0, 30, '蓮華開時，五百色光來照身；眼目開，見佛菩薩滿虛空中');
      beat('pg3', 30, PG_T.end + 8);
      if (pg.lock && T >= PG_T.open0 && !pg.beat.sound) { pg.beat.sound = 1; if (audio.puguan) audio.puguan(); }
      if (pg.lock && T >= PG_T.end) endPuguan();
    }
  };
  S6.passage = () => {
    if (S6.override && simT < S6.override.until) return S6.override.sel;
    for (const n of nine) if (Math.hypot(player.x - n.x, player.z - n.z) < 2.6 && player.feet < 6) return ['g' + (n.k + 1), '此為' + n.name + '・' + n.sub + '（開敷遲速，在此以長短示意）'];
    return null;
  };
  S6.test = { nine, startPuguan, MY, BT };
}
