// node dbgv.js page view(json) out N
const chromium = require('@sparticuz/chromium'); const { chromium: pw } = require('playwright-core'); const path = require('path');
(async () => {
  const [,, pg, vj, out, NN] = process.argv; const v = JSON.parse(vj);
  const b = await pw.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args.filter(a => !a.startsWith('--single-process')), '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], headless: true });
  const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(); p.setDefaultTimeout(1500000);
  p.on('pageerror', e => console.log('PAGEERR', e.message)); p.on('console', m => { const t = m.text(); if (/Error|error/.test(t)) console.log(t.slice(0, 1500)); });
  await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.170\.0\/(.*)/); r.fulfill({ path: path.join(__dirname, 'node_modules/three', m[1]), contentType: 'application/javascript' }); });
  await p.goto('file://' + path.resolve(pg));
  await p.waitForFunction(() => window.__pureLand && window.__pureLand.go, null, { timeout: 900000 });
  await p.evaluate(v => { document.getElementById('enter').click(); __pureLand.go(...v); }, v);
  await p.waitForTimeout(6000);
  await p.evaluate(() => { __pureLand.paused = true; __RT.on = false; }); await p.waitForTimeout(2500);
  await p.screenshot({ path: out + '-0off.png' });
  await p.evaluate(() => { __RT.on = true; __RT.force = 'still'; __RT.frames = 0; });
  await p.waitForFunction(n => __RT.frames >= n, +NN);
  await p.screenshot({ path: out + '-1still.png' });
  for (const k of (process.env.VIEWS || "1,2,3,4").split(",").map(Number)) { await p.evaluate(k => { __RT.dbgView = k; const f = __RT.frames; window.__f = f; }, k); await p.waitForFunction(() => __RT.frames >= window.__f + 2); await p.screenshot({ path: out + '-v' + k + '.png' }); }
  await b.close();
})();
