// Shoot one figure per encyclopedia entry for the catalogue tiles: the first 3D scene if the entry has one, else its
// largest 2D figure. Pages without kit experiments ([data-lab]) fall back to the largest 3D scene, canvas or SVG
// figure in <main>, so a tile is always a figure and never a screenshot of the page's header.
//   node tools/shoot-thumbs.cjs <out-dir> [--dark] [--selector=CSS] <slug>[=/route/] [...]   then   python3 tools/thumbs.py <out-dir>
// --dark shoots the page in the dark theme into <slug>-dark.png (the hub shows it when the reader's theme is dark).
// A route is given when it differs from /<slug>/. Needs the site served at http://localhost:8770 (or THUMB_BASE).
// Existing PNGs in <out-dir> are skipped, so a run can be resumed; delete one to reshoot it.
const path = require('path'); const fs = require('fs'); const { execSync } = require('child_process');
let pw; try { pw = require('playwright'); } catch { pw = require(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
const { chromium } = pw;
const args = process.argv.slice(2), out = args[0], flags = args.slice(1).filter((a) => a.startsWith('--')), items = args.slice(1).filter((a) => !a.startsWith('--'));
const dark = flags.includes('--dark'), selector = (flags.find((f) => f.startsWith('--selector=')) || '').slice(11) || null;
const base = process.env.THUMB_BASE || 'http://localhost:8770';
// The figure alone: no controls, hints or the figure's own frame, so the tile carries a single plate.
const CLEAN = '.lab3d button,.lab3d [class*="hint"],.lab3d [class*="help"]{visibility:hidden!important}' +
  '.lab-fig,.lab3d{border:0!important;border-radius:0!important;box-shadow:none!important}';
(async () => {
  // THUMBS_GPU=1 (on the Mac) renders with Chrome on the real GPU through WebGPU; large 3D scenes can
  // still be mid-compile under software WebGL when the tile is taken.
  const b = process.env.THUMBS_GPU
    ? await chromium.launch({ channel: 'chrome', args: ['--headless=new', '--use-angle=metal', '--enable-unsafe-webgpu'] })
    : await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  fs.mkdirSync(out, { recursive: true });
  for (const item of items) {
    const [slug, route] = item.includes('=') ? item.split('=') : [item, `/${item}/`];
    const file = `${out}/${slug}${dark ? '-dark' : ''}.png`;
    if (fs.existsSync(file)) continue;
    const ctx = await b.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce', colorScheme: dark ? 'dark' : 'light' });
    await ctx.addInitScript((t) => { try { localStorage.setItem('isegoria-theme', t); } catch (e) {} }, dark ? 'dark' : 'light');
    const p = await ctx.newPage();
    try {
      await p.goto(`${base}${route}${route.includes('?') ? '&' : '?'}shadows=0`, { waitUntil: 'load', timeout: 30000 });
      await p.addStyleTag({ content: CLEAN });
      let done = false;
      if (selector) {
        const host = selector.split(' ')[0]; if (host[0] === '#') await p.locator(host).first().evaluate((x) => x.scrollIntoView()).then(() => p.waitForTimeout(2500));   // a lab builds its figure on approach
        const e = p.locator(selector).first(); await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(3500);
        await e.screenshot({ path: file, timeout: 15000 }); done = true;
      }
      const ids = done ? [] : await p.$$eval('[data-lab]', (s) => s.map((x) => x.id).filter((i) => /^[A-Za-z][\w-]*$/.test(i)));
      for (const pass of ['3d', '2d']) {
        if (done) break;
        for (const id of ids) {
          await p.locator('#' + id).scrollIntoViewIfNeeded(); await p.waitForTimeout(350);
          const has3d = await p.$eval('#' + id, (s) => !!s.querySelector('.lab3d'));
          if (pass === '3d' && has3d) {
            await p.waitForFunction((i) => { const c = document.querySelector('#' + i + ' .lab3d-canvas'); return !document.querySelector('#' + i + ' .lab3d.is-loading') && (!c || c.dataset.backend); }, id, { timeout: 25000 }).catch(() => {});
            // scenes draw only while on screen: bring the figure itself into view before waiting, not just its section
            await p.locator('#' + id + ' .lab3d').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(3000); await p.locator('#' + id + ' .lab3d').first().screenshot({ path: file, timeout: 15000 }); done = true; break;
          }
          if (pass === '2d' && !has3d) {
            const h = await p.$$('#' + id + ' .plot svg'); let best = null, area = 0;
            for (const e of h) { const bb = await e.boundingBox(); if (bb && bb.width * bb.height > area) { area = bb.width * bb.height; best = e; } }
            if (best) { await best.screenshot({ path: file, timeout: 15000 }); done = true; break; }
          }
        }
      }
      if (!done) {
        // No kit experiments: the largest figure in the page body (3D scene, canvas or SVG), never the header.
        const handle = await p.evaluateHandle(() => {
          const root = document.querySelector('main') || document.body; let best = null, area = 0;
          for (const e of root.querySelectorAll('.lab3d, canvas, svg, figure img')) {
            if (e.closest('#ig-header,#ig-footer,#ig-breadcrumb,nav,button,a,.ig-page-nav') || (e.tagName === 'svg' && e.closest('canvas,.lab3d'))) continue;
            const r = e.getBoundingClientRect(), a = r.width * r.height;
            if (r.width >= 240 && r.height >= 150 && a > area) { area = a; best = e; }
          }
          return best;
        });
        const el = handle.asElement();
        if (el) { await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(2200); await el.screenshot({ path: file, timeout: 15000 }); done = true; }
      }
      console.log(slug, dark ? 'dark' : 'light', done ? 'ok' : 'NONE');
    } catch (e) { console.log(slug, 'FAIL', String(e).slice(0, 120)); }
    await ctx.close();
  }
  await b.close();
})();
