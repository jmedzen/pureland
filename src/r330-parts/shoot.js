// usage: node shoot.js page.html outdir views.json [m]
const chromium = require('@sparticuz/chromium'); const { chromium: pw } = require('playwright-core');
const fs = require('fs'), path = require('path');
const [,, page_, out, vf, mode] = process.argv; const views = JSON.parse(fs.readFileSync(vf));
const M = mode === 'm';
(async () => {
  const b = await pw.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args.filter(a => !a.startsWith('--single-process')), '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--proxy-server=' + (process.env.HTTPS_PROXY || '')], headless: true });
  const ctx = await b.newContext(M ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 720 } });
  const p = await ctx.newPage(); p.setDefaultTimeout(600000);
  p.on('console', m => { const t = m.text(); if (/error|LECTURE|warn/i.test(t)) console.log('console:', t.slice(0, 200)); });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.170\.0\/(.*)/); r.fulfill({ path: path.join(__dirname, 'node_modules/three', m[1]), contentType: 'application/javascript' }); });
  await p.goto('file://' + path.resolve(page_));
  await p.waitForFunction(() => window.__pureLand && window.__pureLand.go, null, { timeout: 900000 });
  await p.evaluate(() => { const s = document.getElementById('enter'); if (s) s.click(); });
  await p.waitForTimeout(4000);
  fs.mkdirSync(out, { recursive: true });
  for (const v of views) {
    const t0 = Date.now();
    await p.evaluate(v => { const L = window.__pureLand; L.paused = false; if (v.js) eval(v.js); if (v.go) L.go(...v.go); }, v);
    await p.waitForTimeout(v.wait || 2500);
    await p.evaluate(() => { window.__pureLand.paused = true; });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: path.join(out, (M ? 'm-' : 'd-') + v.n + '.png') });
    console.log('shot', v.n, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
