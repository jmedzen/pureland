import re
p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:90],n); s=s.replace(a,b)
# --- the new lotus, after the reference the user likes: six rings of cupped petals, gold → cream → rose, flat seed pod
ref=open('lotusref.js',encoding='utf-8').read()
a=s.index("const LOTUS_GEO = lotusGeometry();"); b=s.index("const LOTUS_KINDS = [")
s=s[:a]+ref+"""const LOTUS_GEO = refLotusMerged(1.7);
function petalMat(color) { return refPetalMat({ tip: color, opacity: 0.78, depthWrite: true }); }
"""+s[b:]
# 青色青光、黃色黃光、赤色赤光、白色白光: each kind keeps its colour at the petal tips
rep("""  { name: '青', color: '#4a86ff', light: '#8fc0ff' },
  { name: '黃', color: '#ffbb2e', light: '#ffd877' },
  { name: '赤', color: '#ff5a66', light: '#ff9a94' },
  { name: '白', color: '#f2efe8', light: '#fff0d6' },""","""  { name: '青', color: '#86a8f2', light: '#8fc0ff' },
  { name: '黃', color: '#f2b84a', light: '#ffd877' },
  { name: '赤', color: '#e8849c', light: '#ff9aa8' },
  { name: '白', color: '#f4ebe4', light: '#fff0d6' },""")
rep("""  const pod = new THREE.Mesh(podGeo, podMat);
  const pad = new THREE.Mesh(padGeo, padMat); pad.scale.setScalar(1.9);""","""  const pod = new THREE.Mesh(REF_POD.pod, refPodMat); pod.scale.setScalar(1.6);
  const seeds = new THREE.Mesh(REF_POD.seeds, refSeedMat); seeds.scale.setScalar(1.6);
  const pad = new THREE.Mesh(padGeo, padMat); pad.scale.setScalar(2.1);""")
rep("  g.add(pad, flower, pod, glow, col);","  g.add(pad, flower, pod, glow, col, seeds);")
# --- 第七觀華座: the great lotus thrones in the new form, each leaf still of a hundred jewel colours
a=s.index("  const total = rings.reduce((a, r) => a + r.n, 0) * LOTI.length;"); b=s.index("  pm.renderOrder = 4; scene.add(pm);\n")+len("  pm.renderOrder = 4; scene.add(pm);\n")
s=s[:a]+"""  // 令其蓮花一一葉作百寶色: the same six-ring lotus, each petal tipped with one of the hundred jewel colours
  const thr = lotusSet(LOTI.length, { mat: refPetalMat({ opacity: 0.7, depthWrite: true, glow: 1.2 }), renderOrder: 4, tips: (li, r, i) => HUNDRED[(i + r.ri * 3) % HUNDRED.length] });
  LOTI.forEach(({ x: TX, z: TZ, S }, li) => {
    const R = S * 1.85, ys = li ? 0.44 : 0.42;
    thr.set(li, new THREE.Matrix4().makeTranslation(TX, 0.25, TZ).multiply(new THREE.Matrix4().makeScale(R, R * ys, R)), 1, li * 0.2);
    // 一一葉間，有百億摩尼珠王以為映飾
    REF_RINGS.slice(0, 4).forEach(r => { for (let i = 0; i < r.n; i++) {
      const a2 = (i + (r.ri % 2) * 0.5 + 0.5) / r.n * Math.PI * 2 + li * 0.2, ph = r.tilt + r.bend * 0.35, rr = (r.r0 + r.L * 0.6 * Math.cos(ph)) * R;
      lights.push({ p: new THREE.Vector3(TX + Math.sin(a2) * rr, 0.25 + r.L * 0.6 * Math.sin(ph) * R * ys + 0.5, TZ + Math.cos(a2) * rr), c: C(HUNDRED[(i + 2) % HUNDRED.length], 0.7), s: 1.4, w: 0.1 });
    } });
  });
"""+s[b:]
# --- the passage for stepping down from the lotus (checked against CBETA)
t="佛及菩薩俱放光明，照行者身，目即開明。因前宿習，普聞眾聲，純說甚深第一義諦。即下金臺，禮佛合掌讚歎世尊。"
src=re.sub(r'\s','',open('/tmp/cbeta/t365.txt',encoding='utf-8').read()); assert t in src
rep("  sky: { t: '從是西方過十萬億佛土", "  birth: { t: '"+t+"', s: GUAN + '　第十四觀・上品中生', place: '即下金臺' },\n  sky: { t: '從是西方過十萬億佛土")
# --- first entry: born in a lotus of the pool, then step down (after the contemplation, if one chose it)
rep("document.getElementById('enter').addEventListener('click', () => { enterWorld(); setTimeout(controlsTip, 1600); });",
    "document.getElementById('enter').addEventListener('click', () => { enterWorld(); S6.birth(); });")
rep("  setTimeout(() => { ritual.hidden = true; ritual.classList.remove('gone'); }, 1800);\n  setTimeout(controlsTip, 2200);",
    "  setTimeout(() => { ritual.hidden = true; ritual.classList.remove('gone'); }, 1800);\n  S6.birth();")
rep("window.__pureLand = { S6,","window.__pureLand = { S6, birthAt(T) { S6.birth(); S6.pg.t0 = simT - T; },")
rep("go(x, z, yaw = 0, pitch = -0.06, y) {","go(x, z, yaw = 0, pitch = -0.06, y) { S6.skipBirth();")
rep("走近景物，經文自現。<br>","走近景物，經文自現。初入時於七寶池蓮華中化生，華開後下蓮華臺。<br>")
open(p,'w',encoding='utf-8').write(s)
print('patch14 ok')
