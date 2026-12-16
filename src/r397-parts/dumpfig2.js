// usage: node dumpfig2.js page.html outdir
const chromium = require('@sparticuz/chromium'); const { chromium: pw } = require('playwright-core');
const fs = require('fs'), path = require('path');
const [,, page_, out] = process.argv;
(async () => {
  const b = await pw.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args.filter(a => !a.startsWith('--single-process')), '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], headless: true });
  const ctx = await b.newContext({ viewport: { width: 640, height: 360 } });
  const p = await ctx.newPage(); p.setDefaultTimeout(900000);
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.170\.0\/(.*)/); r.fulfill({ path: path.join(__dirname, 'node_modules/three', m[1]), contentType: 'application/javascript' }); });
  await p.goto('file://' + path.resolve(page_));
  await p.waitForFunction(() => window.__HOLY, null, { timeout: 900000 });
  fs.mkdirSync(out, { recursive: true });
  for (const kind of ['buddha', 'guanyin', 'shizhi']) {
    const d = await p.evaluate(k => { const g = window.__HOLY.figureGeo(k, true); const P = g.attributes.position.array, N = g.attributes.normal.array;
      return { n: P.length / 3, idx: g.index ? Array.from(g.index.array) : null, pos: Array.from(P), nrm: Array.from(N) }; }, kind);
    fs.writeFileSync(`${out}/${kind}.json`, JSON.stringify(d)); console.log(kind, d.n, d.idx ? d.idx.length / 3 : 'nonindexed');
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
