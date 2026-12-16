// usage: node bake/dumpgroup.js page.html out.json expr   (expr evaluates in the page to a THREE.Object3D)
const chromium = require('@sparticuz/chromium'); const { chromium: pw } = require('playwright-core');
const fs = require('fs'), path = require('path');
const [,, page_, out, expr] = process.argv;
(async () => {
  const b = await pw.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args.filter(a => !a.startsWith('--single-process')), '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 640, height: 360 } });
  const p = await ctx.newPage(); p.setDefaultTimeout(900000);
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.170\.0\/(.*)/); r.fulfill({ path: path.join(__dirname, '..', 'node_modules/three', m[1]) }); });
  await p.goto('file://' + path.resolve(page_));
  await p.waitForFunction(() => window.__pureLand && window.__PEDESTAL, null, { timeout: 900000 });
  const d = await p.evaluate(ex => {
    const root = eval(ex); root.updateMatrixWorld(true); const out = []; let k = 0;
    const M = new root.matrixWorld.constructor(), IM = new root.matrixWorld.constructor(), v = new root.position.constructor();
    const N3 = new (Object.getPrototypeOf(root.matrixWorld).constructor === undefined ? Object : root.matrixWorld.constructor)();
    root.traverse(o => {
      if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
      const id = k++, g = o.geometry, P = g.attributes.position, Nn = g.attributes.normal;
      const add = o.material && o.material.blending === 2;   // additive glows: neither baked nor occluding
      const cnt = o.isInstancedMesh ? o.count : 1, inst = [];
      for (let i = 0; i < cnt; i++) { if (o.isInstancedMesh) { o.getMatrixAt(i, IM); M.multiplyMatrices(o.matrixWorld, IM); } else M.copy(o.matrixWorld); inst.push(Array.from(M.elements)); }
      out.push({ id, n: P.count, add, name: o.name || o.type, pos: Array.from(P.array).map(x => +x.toFixed(4)), nrm: Nn ? Array.from(Nn.array).map(x => +x.toFixed(3)) : null,
        idx: g.index ? Array.from(g.index.array) : null, inst, itemSize: P.itemSize });
    });
    return out;
  }, expr);
  fs.writeFileSync(out, JSON.stringify(d));
  console.log('meshes', d.length, d.map(m => `${m.id}:${m.n}x${m.inst.length}${m.add ? 'A' : ''}`).join(' '));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
