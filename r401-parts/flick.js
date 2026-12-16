// usage: node flick.js page.html outdir views.json   (flicker regression: the camera moved 10 µm must give the same picture)
const chromium = require('@sparticuz/chromium'); const { chromium: pw } = require('playwright-core');
const fs = require('fs'), path = require('path'); 
const [,, page_, out, vf] = process.argv; const views = JSON.parse(fs.readFileSync(vf));
const diff = (a, b, mask) => { let n = 0; for (let i = 0; i < a.data.length; i += 4) { if (mask && mask[i >> 2]) continue;
  const d = Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]); if (d > 60) n++; } return n; };
(async () => {
  const b = await pw.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args.filter(a => !a.startsWith('--single-process')), '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], headless: true });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  const p = await ctx.newPage(); p.setDefaultTimeout(900000);
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.170\.0\/(.*)/); r.fulfill({ path: path.join(__dirname, 'node_modules/three', m[1]), contentType: 'application/javascript' }); });
  await p.goto('file://' + path.resolve(page_));
  await p.waitForFunction(() => window.__pureLand && window.__pureLand.go, null, { timeout: 900000 });
  await p.evaluate(() => { const s = document.getElementById('enter'); if (s) s.click(); });
  await p.addStyleTag({ content: '#sutra{display:none!important}' }); await p.waitForTimeout(6000);
  fs.mkdirSync(out, { recursive: true });
  const shot = async (n) => { await p.waitForTimeout(1200); const f = path.join(out, n + '.png'); await p.screenshot({ path: f }); };
  for (const v of views) {
    const g = v.go;
    await p.evaluate(g => { const L = window.__pureLand; L.paused = false; L.go(...g); }, g); await p.waitForTimeout(v.wait || 4000);
    await p.evaluate(g => { const L = window.__pureLand; L.paused = true; L.go(...g); }, g);
    await shot(v.n + '-A'); await shot(v.n + '-A2');
    const e = 1e-5, g2 = [g[0] + e, g[1] + e, ...g.slice(2)];
    await p.evaluate(g => window.__pureLand.go(...g), g2); await shot(v.n + '-B');
    const g3 = [g[0] - e, g[1] - e, ...g.slice(2)];
    await p.evaluate(g => window.__pureLand.go(...g), g3); await shot(v.n + '-C'); console.log('flick', v.n);
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
