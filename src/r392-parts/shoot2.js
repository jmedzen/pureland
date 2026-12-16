// usage: node shoot2.js page.html outdir views.json [m] [N]
const chromium = require('@sparticuz/chromium'); const { chromium: pw } = require('playwright-core');
const fs = require('fs'), path = require('path');
const [,, page_, out, vf, mode, NN] = process.argv; const views = JSON.parse(fs.readFileSync(vf));
const M = mode === 'm', N = +(NN || 48);
(async () => {
  const b = await pw.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args.filter(a => !a.startsWith('--single-process')), '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], headless: true });
  const ctx = await b.newContext(M ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 720 } });
  const p = await ctx.newPage(); p.setDefaultTimeout(900000);
  p.on('console', m => { const t = m.text(); if (/error|warn/i.test(t)) console.log('console:', t.slice(0, 400)); });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.170\.0\/(.*)/); r.fulfill({ path: path.join(__dirname, 'node_modules/three', m[1]), contentType: 'application/javascript' }); });
  await p.goto('file://' + path.resolve(page_));
  await p.waitForFunction(() => window.__pureLand && window.__pureLand.go, null, { timeout: 900000 });
  await p.evaluate(() => { const s = document.getElementById('enter'); if (s) s.click(); });
  await p.addStyleTag({ content: '#sutra{display:none!important}' }); await p.waitForTimeout(6000);   // let the page's own resolution check finish first
  fs.mkdirSync(out, { recursive: true });
  const fps = () => p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 4000) requestAnimationFrame(f); else r(+(1000 * (performance.now() - t0) / n).toFixed(0)); }; requestAnimationFrame(f); }));
  const hasRT = await p.evaluate(() => !!window.__RT);
  for (const v of views) {
    const t0 = Date.now();
    await p.evaluate(v => { const L = window.__pureLand; L.paused = false; if (v.js) eval(v.js); if (v.go) L.go(...v.go); }, v);
    await p.waitForTimeout(v.wait || 2500);
    await p.evaluate(() => { window.__pureLand.paused = true; if (window.__RT) { __RT.on = false; } });
    await p.waitForTimeout(1500);
    const tOff = await fps();
    await p.screenshot({ path: path.join(out, (M ? 'm-' : 'd-') + v.n + '-off.png') });
    if (hasRT && !v.offOnly) {
      await p.evaluate(() => { __RT.on = true; __RT.force = 'move'; __RT.reset = true; __RT.frames = 0; });
      await p.waitForFunction(() => __RT.frames >= 12, null, { timeout: 900000 });
      const tMove = await fps();
      await p.screenshot({ path: path.join(out, (M ? 'm-' : 'd-') + v.n + '-move.png') });
      await p.evaluate(() => { __RT.force = 'still'; __RT.frames = 0; });
      const tStill = await fps();
      await p.waitForFunction(n => __RT.frames >= n, N, { timeout: 1500000 });
      await p.screenshot({ path: path.join(out, (M ? 'm-' : 'd-') + v.n + '-still.png') });
      await p.evaluate(() => { __RT.force = null; });
      console.log('shot', v.n, 'ms/frame off', tOff, 'move', tMove, 'still', tStill, ((Date.now() - t0) / 1000).toFixed(0) + 's');
    } else console.log('shot', v.n, 'ms/frame', tOff);
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
