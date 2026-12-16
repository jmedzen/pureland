// usage: node stats.js page.html   (phone-size page: counts what the GPU must draw at fixed views)
const chromium = require('@sparticuz/chromium'); const { chromium: pw } = require('playwright-core');
const path = require('path'); const [,, page_] = process.argv;
(async () => {
  const b = await pw.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args.filter(a => !a.startsWith('--single-process')), '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], headless: true });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); p.setDefaultTimeout(900000);
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.170\.0\/(.*)/); r.fulfill({ path: path.join(__dirname, 'node_modules/three', m[1]), contentType: 'application/javascript' }); });
  await p.addInitScript(() => { const W = window.__GLC = { calls: 0, tris: 0 };
    for (const P of [WebGL2RenderingContext.prototype, WebGLRenderingContext.prototype]) {
      const w = (k, f) => { const o = P[k]; if (o) P[k] = function (...a) { W.calls++; W.tris += f(a); return o.apply(this, a); }; };
      w('drawElements', a => a[1] / 3); w('drawArrays', a => a[2] / 3); w('drawElementsInstanced', a => a[1] * a[4] / 3); w('drawArraysInstanced', a => a[2] * a[3] / 3); } });
  const t0 = Date.now(); await p.goto('file://' + path.resolve(page_));
  await p.waitForFunction(() => window.__pureLand && window.__pureLand.go, null, { timeout: 900000 });
  const tl = Date.now() - t0;
  await p.evaluate(() => { const s = document.getElementById('enter'); if (s) s.click(); }); await p.waitForTimeout(6000);
  for (const [n, g] of [['start', [0, 30, 0, -0.04]], ['wide', [0, 60, 0, 0.02, 8]], ['pagoda', [178.8, 250, 0, 0.15, 4]]]) {
    await p.evaluate(g => window.__pureLand.go(...g), g); await p.waitForTimeout(4000);
    const s = await p.evaluate(() => new Promise(res => { requestAnimationFrame(() => { __GLC.calls = 0; __GLC.tris = 0; requestAnimationFrame(() => { const f = { frame_calls: __GLC.calls, frame_tris: Math.round(__GLC.tris) }; res({ ...window.__pureLand.stats(), ...f }); }); }); }));
    console.log(JSON.stringify({ view: n, ...s }));
  }
  console.log(JSON.stringify({ load_ms_swiftshader: tl, html_bytes: require('fs').statSync(page_).size }));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
