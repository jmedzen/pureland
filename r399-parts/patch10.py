import sys, json
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, count=1):
    global s
    n = s.count(old); assert n == count, (old[:90], n); s = s.replace(old, new)
tai = json.load(open('/root/pl/bake/tai_ao.json'))
data = {k: [v['n'], v['ao']] for k, v in tai.items()}
DEFN = r'''  window.__applyBake = window.__applyBake || (async (root, DATA, strength) => {
    const inflate = async b64 => { const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      const ds = new DecompressionStream('deflate-raw'); const buf = await new Response(new Blob([bin]).stream().pipeThrough(ds)).arrayBuffer(); return new Uint8Array(buf); };
    let k = 0; const mats = new Set(), todo = [];
    root.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; const id = k++, d = DATA[id];
      if (d && d[0] === o.geometry.attributes.position.count) todo.push([o, d]); });
    for (const [o, d] of todo) {
      const a = await inflate(d[1]), f = new Float32Array(a.length); for (let i = 0; i < a.length; i++) { const x = a[i] / 255; f[i] = Math.min(1, Math.max(0, (x - 0.3) / 0.7)); }
      o.geometry.setAttribute('aBake', new THREE.BufferAttribute(f, 1));
      const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => mats.add(m));
    }
    for (const m of mats) {
      const prev = m.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r);
        sh.vertexShader = 'attribute float aBake;\nvarying float vBake;\n' + sh.vertexShader.replace(/void\s+main\s*\(\s*\)\s*\{/, 'void main(){ vBake = aBake;');
        let fsh = 'varying float vBake;\n' + sh.fragmentShader;
        const fix = `gl_FragColor.rgb *= 1.0 - vBake * vec3(${(strength * 0.8).toFixed(3)}, ${strength.toFixed(3)}, ${(strength * 1.1).toFixed(3)});\n`;
        const t = fsh.lastIndexOf('#include <tonemapping_fragment>');
        if (t >= 0) fsh = fsh.slice(0, t) + fix + fsh.slice(t); else { const e = fsh.lastIndexOf('}'); fsh = fsh.slice(0, e) + fix + fsh.slice(e); }
        sh.fragmentShader = fsh; };
      const key = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
      m.customProgramCacheKey = () => key() + '|bake'; m.needsUpdate = true;
    }
    window.__BAKED = (window.__BAKED || 0) + todo.length;
  });
'''
fn = r'''
  // 烘光 (baked in Blender): the light that each place on the pedestal receives from the open sky, traced once among all its parts,
  // so the hollows of the carving, the niches, the undersides of the petals and the settings of the jewels hold a soft, warm shade.
  // It only deepens: nothing goes dark (at most a quarter), and the jewels' own light is added on top as before.
  const BAKE_TAI = __BAKE_TAI__;
  window.__applyBake(G, BAKE_TAI, 0.3);
'''.replace('__BAKE_TAI__', json.dumps(data))
rep("    window.__PEDESTAL = { G, bodyM, deepM, waistM, cornM, nicheM, petalGemM, jewelM, clearM, goldM, pearlM };\n",
    "    window.__PEDESTAL = { G, bodyM, deepM, waistM, cornM, nicheM, petalGemM, jewelM, clearM, goldM, pearlM };\n" + fn)
import os
rep("window.__roads = { onRoad, inFrame, FRAMES, BLOCKS };\n", "window.__roads = { onRoad, inFrame, FRAMES, BLOCKS };\n" + DEFN)
hp = '/root/pl/bake/home_ao.json'
home = {k: [v['n'], v['ao']] for k, v in json.load(open(hp)).items()} if os.path.exists(hp) else {}
rep("    mesh.renderOrder = 4; scene.add(mesh);\n  });\n\n  // 四邊階道，上有樓閣",
    "    mesh.renderOrder = 4; scene.add(mesh);\n  });\n"
    "  { // 烘光 for the halls and towers: each kind of building traced once in Blender, its eaves, brackets, doorways and courts softly shaded\n"
    "    const geos = [...HOME, ...PAG, ...PAGD]; window.__HOMEGEOS = geos;\n"
    "    const prox = geos.map(g => { const ms = scene.children.find(o => o.isInstancedMesh && o.geometry === g); return { isMesh: true, geometry: g, material: ms ? ms.material : [] }; });\n"
    "    window.__applyBake({ traverse: f => prox.forEach(f) }, " + json.dumps(home) + ", 0.25); }\n\n  // 四邊階道，上有樓閣")
open(dst, 'w').write(s); print('patch10 ok', len(data))
