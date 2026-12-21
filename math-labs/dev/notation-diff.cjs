// Lists every run that changed between KaTeX and plain text when assets/math-notation.js changes.
// Usage: node math-labs/dev/notation-diff.cjs <beforeBase> <afterBase> [path ...]
// Serve the old tree on one port and the new tree on another; each change is classified, and
// anything that is not an ordinal, compound, year, count or article is reported as unexpected.
const path = require('path');
const { execSync } = require('child_process');
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const [before, after, ...rest] = process.argv.slice(2);
const pages = rest.length ? rest : ['/group-theory/', '/riemannian-geometry/', '/quaternions/', '/sheets/', '/classical-mechanics/',
  '/jet-engines/', '/lebesgue-integration/', '/set-theory/', '/linear-algebra/', '/complex-analysis/', '/', '/math-encyclopedia/',
  '/ja/group-theory/', '/ja/riemannian-geometry/', '/ja/sheets/', '/ja/', '/weekly-putnam/', '/about.html', '/cold-water-mind/', '/microprocessors/'];
async function texOf(browser, url) {
  const page = await browser.newPage();
  const r = await page.goto(url, { waitUntil: 'load', timeout: 90000 }).catch(() => null);
  if (r) await page.waitForTimeout(4000);
  if (!r || r.status() !== 200) { await page.close(); return null; }
  await page.waitForFunction(() => document.documentElement.dataset.mathNotation === 'ready', null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(400);
  const list = await page.evaluate(() => [...document.querySelectorAll('[data-ig-tex]:not([data-ig-tex="prose"]):not([data-ig-tex="svg"])')].map(e => e.dataset.igTex));
  await page.close(); return list;
}
function classify(t) {
  if (/^\d+$/.test(t)) return 'ordinal/count';
  if (/^[12]\d{3}$/.test(t)) return 'year';
  if (/^\d+(?:[.,]\d+)?-[A-Za-z]*$/.test(t) || /^\d+(?:\{,\}\d+)?-\\text\{/.test(t)) return 'compound';
  if (/^\d{1,3}(?:\{,\}\d{3})+$/.test(t)) return 'count';
  if (t === 'A' || t === 'I') return 'article';
  return 'UNEXPECTED';
}
(async () => {
  const browser = await chromium.launch(); const tally = {}; const unexpected = []; let pagesSeen = 0;
  for (const p of pages) {
    const a = await texOf(browser, before + p), b = await texOf(browser, after + p);
    if (!a || !b) { console.log(`skip ${p} (not 200)`); continue; }
    pagesSeen++;
    const count = l => l.reduce((m, x) => (m[x] = (m[x] || 0) + 1, m), {});
    const ca = count(a), cb = count(b);
    for (const k of new Set([...Object.keys(ca), ...Object.keys(cb)])) {
      const d = (ca[k] || 0) - (cb[k] || 0); if (!d) continue;
      const kind = d > 0 ? classify(k) : 'UNEXPECTED (new math)';
      tally[kind] = (tally[kind] || 0) + Math.abs(d);
      if (kind.startsWith('UNEXPECTED')) unexpected.push(`${p}  ${d > 0 ? 'now plain' : 'now math'}  ${JSON.stringify(k)} x${Math.abs(d)}`);
    }
  }
  await browser.close();
  console.log(`pages compared: ${pagesSeen}`);
  for (const [k, v] of Object.entries(tally)) console.log(`${k}: ${v}`);
  if (unexpected.length) { console.log('--- review:'); unexpected.forEach(l => console.log(l)); }
  console.log(unexpected.length ? `${unexpected.length} unexpected changes` : 'clean: every change is an ordinal, compound, year, count or article');
})();
