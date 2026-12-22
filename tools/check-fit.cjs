#!/usr/bin/env node
/* Does every page fit its screen? In a real browser, at 390 and 1280 px, in both languages:
 *   - no page is wider than the window,
 *   - no equation is wider than the box it sits in, and none needs a sideways scroll,
 *   - with --touch, on the phone: buttons, tabs and sliders are at least 44 px high, inputs use 16 px or more,
 *     and no text is under 13 px.
 *
 *   python3 -m http.server 8785 &
 *   NODE_PATH=$(npm root -g) node tools/check-fit.cjs                     every page in sitemap.xml
 *   NODE_PATH=$(npm root -g) node tools/check-fit.cjs lagrangian-mechanics optics
 *   options: --port=8785 --touch --json=out.json --jobs=4 --only=390 --fast (equations only: figures are not drawn)
 * Exits 1 when something does not fit. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), opt = (k, d) => { const f = A.find((x) => x === '--' + k || x.startsWith('--' + k + '=')); return f ? (f.includes('=') ? f.split('=')[1] : true) : d; };
const ROOT = path.resolve(__dirname, '..'), base = `http://127.0.0.1:${opt('port', 8785)}`, touch = !!opt('touch', false);
const names = A.filter((x) => !x.startsWith('--'));
const all = names.length ? names.flatMap((s) => { s = s.replace(/^\/|\/$/g, ''); return ['/' + s + (/\.html$/.test(s) || !s ? '' : '/'), '/ja/' + s + (/\.html$/.test(s) || !s ? '' : '/')]; })
  : [...new Set([...fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/theisegoria\.github\.io([^<]*)<\/loc>/g)].map((m) => m[1]))].filter((u) => !/\.(pdf|zip|png)$/.test(u));
const pages = all.filter((u) => fs.existsSync(path.join(ROOT, u.split('?')[0].replace(/\/$/, '/index.html'))));
const probe = ([touch, w]) => {
  const de = document.documentElement, W = Math.min(w, de.clientWidth), out = { page: de.scrollWidth - W, eq: [], small: [], tiny: [], wide: [] };
  const name = (e) => (e.closest('[id]') || {}).id || '';
  for (const e of document.querySelectorAll('.katex-display, .ig-latex-display, .formula, .eq-tex')) {
    const k = [...e.querySelectorAll('.katex-html')].filter((x) => x.getClientRects().length); if (!k.length) continue;
    const b = e.getBoundingClientRect(); if (!b.width) continue; let box = e; while (box && getComputedStyle(box).display === 'inline') box = box.parentElement;
    const lim = Math.min(box.getBoundingClientRect().right, W) + 1; let r = 0, l = 1e9; for (const x of k) for (const y of x.querySelectorAll('.base')) { const q = y.getBoundingClientRect(); r = Math.max(r, q.right); l = Math.min(l, q.left); }
    if (r > lim || l < Math.min(b.left, box.getBoundingClientRect().left) - 1 || e.scrollWidth > e.clientWidth + 2) out.eq.push([name(e), Math.round(Math.max(r - lim, e.scrollWidth - e.clientWidth)), (e.textContent || '').slice(0, 40)]);
  }
  if (out.page > 0) for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (r.width && r.right > W + 1 && !e.closest('svg') && getComputedStyle(e).position !== 'fixed') { let p = e.parentElement, cut = false; while (p && p !== document.body) { if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) { cut = true; break; } p = p.parentElement; } if (!cut) { out.wide.push((e.tagName + '.' + (e.className.baseVal ?? e.className)).slice(0, 60) + ' +' + Math.round(r.right - W)); if (out.wide.length > 3) break; } } }
  if (touch) {
    const seen = new Set(), add = (L, s) => { if (!seen.has(s) && L.length < 12) { seen.add(s); L.push(s); } };
    for (const e of document.querySelectorAll('main button, main select, main input, main summary, main [role=tab], main [role=radio], main nav a, main .links a, main .tail a, header button')) {
      const r = e.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(e).visibility === 'hidden') continue; const label = e.closest('label');
      if (/^(checkbox|radio)$/.test(e.type) && label && label.getBoundingClientRect().height >= 43.5) continue;
      const a = getComputedStyle(e, '::after'), extra = a.content !== 'none' && a.position === 'absolute' ? Math.max(0, -parseFloat(a.top) || 0) + Math.max(0, -parseFloat(a.bottom) || 0) : 0;
      if (r.height + extra < 43.5) add(out.small, (e.tagName + '.' + e.className).slice(0, 40) + ' ' + Math.round(r.height) + ' "' + (e.textContent || e.value || '').trim().slice(0, 18) + '"');
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && !/^(range|checkbox|radio|button|submit|color|file)$/.test(e.type) && parseFloat(getComputedStyle(e).fontSize) < 16) add(out.small, 'font<16 ' + e.className);
    }
    for (const e of document.querySelectorAll('main *')) { if (![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || e.closest('.katex,svg,script,style,noscript,canvas,[hidden],sup,sub')) continue; const r = e.getBoundingClientRect(); if (!r.width) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < 12.99) { let a = e; while (a && a.tagName !== 'MAIN' && !/absolute|fixed/.test(getComputedStyle(a).position)) a = a.parentElement; if (a && a.tagName !== 'MAIN') continue; } if (f < 12.99) add(out.tiny, (e.tagName + '.' + e.className).slice(0, 40) + ' ' + f); }
  }
  return out;
};
(async () => {
  const launch = () => chromium.launch({ channel: 'chrome', args: ['--headless=new', '--disable-gpu'] }), bad = {}, only = +opt('only', 0), fast = !!opt('fast', false); let done = 0, b = await launch(), again = null;
  const jobs = pages.flatMap((u) => [390, 1280].filter((w) => !only || w === only).map((w) => [u, w, 0]));
  const open = async (w) => { if (!b.isConnected()) { again = again || launch().then((x) => { b = x; again = null; }); await again; }
    const p = await (await b.newContext({ viewport: { width: w, height: w < 800 ? 844 : 900 }, isMobile: w < 800, hasTouch: w < 800, timezoneId: 'Australia/Melbourne', locale: 'en-US' })).newPage(); await p.route(/\.(webp|png|jpe?g|glb|gltf|hdr|mp4)(\?|$)|analytics|three.*\.js|three3d/, (r) => r.abort()); return p; };
  await Promise.all(Array.from({ length: +opt('jobs', 4) }, async () => {
    const C = {};
    for (let j; (j = jobs.shift());) { const [u, w, tries, slow] = j; // a page with a finding is opened a second time with a longer wait before it is reported
      try { const p = C[w] = C[w] || await open(w);
        await p.goto(base + u, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
        await p.evaluate(async (fast) => { await document.fonts.ready; if (fast) return; const H = document.documentElement.scrollHeight; for (let y = 0; y < Math.min(H, 24000); y += 2400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); }, fast); await p.waitForTimeout(slow ? 2500 : 350);
        const r = await p.evaluate(probe, [touch && w < 800, w]); if (r.page > 0 || r.eq.length || r.small.length || r.tiny.length) { if (!slow) { jobs.push([u, w, tries, true]); continue; } bad[u + ' @' + w] = r; }
      } catch (e) { const p = C[w]; C[w] = null; p?.context().close().catch(() => {}); if (tries < 2) { jobs.push([u, w, tries + 1, slow]); continue; } bad[u + ' @' + w] = { error: String(e.message).slice(0, 120) }; }
      if (++done % 100 === 0) process.stderr.write(`${done} `); }
  }));
  await b.close(); if (opt('json')) fs.writeFileSync(opt('json'), JSON.stringify(bad, null, 1));
  const E = Object.entries(bad); let wide = 0, eq = 0; for (const [, r] of E) { if (r.page > 0 || r.error) wide++; if (r.eq?.length) eq++; }
  for (const [u, r] of E.slice(0, 60)) console.log(u, r.error || '', r.page > 0 ? 'page +' + r.page + ' ' + r.wide.join(' ') : '', r.eq?.length ? 'equations ' + JSON.stringify(r.eq.slice(0, 3)) : '', touch && r.small?.length ? 'targets ' + r.small.slice(0, 4).join('; ') : '', touch && r.tiny?.length ? 'text ' + r.tiny.slice(0, 4).join('; ') : '');
  console.log(`${pages.length} pages: ${wide} wider than the screen, ${eq} with an equation that does not fit${touch ? `, ${E.filter(([, r]) => r.small?.length).length} with small targets, ${E.filter(([, r]) => r.tiny?.length).length} with small text` : ''}`);
  process.exit(wide || eq || (touch && E.length) ? 1 : 0);
})();
