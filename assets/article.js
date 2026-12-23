/* Long articles (article.css): SVG figures drawn inline in the reader's theme, and the contents bar on a phone. Without
   JavaScript the figures are the same files as images on a white plate and the contents are a plain list. */
(() => {
  'use strict';
  const ja = (document.documentElement.lang || '').startsWith('ja'), root = document.querySelector('.article'); if (!root) return;

  /* ---- figures ---- */
  // A color drawn for white paper, with its partner for dark paper: neutrals become the site's own ink, rules and paper;
  // a data color keeps its hue and is lifted; a pale tint becomes a deep one.
  const rgb = (h) => { h = h.slice(1); if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
  const lin = (c) => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  const oklch = (h) => { const [r, g, b] = rgb(h).map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b), L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]; };
  const seen = new Map();
  function themed(hex, text) {
    hex = hex.toLowerCase(); const k = hex + text; if (seen.has(k)) return seen.get(k);
    const [L, C, H] = oklch(hex); let v;
    if (C < .028) v = L > .985 ? (text ? 'light-dark(#fff,var(--c-paper))' : 'var(--c-paper)') : L > .94 ? 'var(--c-surface)' : L > .8 ? (text ? 'var(--c-faint)' : 'var(--c-rule-strong)') : L > .62 ? 'var(--c-faint)' : L > .38 ? 'var(--c-muted)' : 'var(--c-ink)';
    else if (L > .9) v = `light-dark(${hex},oklch(.3 ${Math.min(C * 1.4, .07).toFixed(3)} ${H.toFixed(0)}))`;
    else if (L < .4 && C < .09 && text) v = 'var(--c-ink)';
    else v = `light-dark(${hex},oklch(${Math.max(.72, Math.min(.82, L + .12)).toFixed(2)} ${Math.min(C, .15).toFixed(3)} ${H.toFixed(0)}))`;
    seen.set(k, v); return v;
  }
  const HEX = /#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi; let n = 0;
  function draw(img, text) {
    text = text.replace(/rgb\(\s*([\d.]+)(%?)\s*,\s*([\d.]+)%?\s*,\s*([\d.]+)%?\s*\)/g, (_, r, pc, g, b) => '#' + [r, g, b].map((x) => Math.round(pc ? x * 2.55 : +x).toString(16).padStart(2, '0')).join(''));
    const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement; if (svg.nodeName !== 'svg') throw new Error('not svg');
    const p = 'f' + (++n) + '-'; svg.querySelectorAll('script,foreignObject,metadata,title').forEach((e) => e.remove());
    // The drawing's own rules are applied to its elements, so that nothing leaks between figures.
    for (const st of svg.querySelectorAll('style')) { for (const m of st.textContent.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) { if (/:root|@/.test(m[1])) { const vars = [...m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)]; for (const v of vars) svg.style.setProperty(v[1], v[2].replace(HEX, (h) => themed(h, /ink|text|mut|fg/.test(v[1])))); continue; } let els = []; try { els = m[1].trim() === '*' ? svg.querySelectorAll('*') : svg.querySelectorAll(m[1].trim()); } catch (e) { continue; } els.forEach((e) => { e.setAttribute('style', m[2].trim().replace(/;?$/, ';') + (e.getAttribute('style') || '')); }); } st.remove(); }
    const vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number), area = (vb[2] || 1) * (vb[3] || 1);
    const all = [svg, ...svg.querySelectorAll('*')];
    for (const e of all) {
      if (e.id) e.id = p + e.id;
      const inText = !!e.closest('text') || e.nodeName === 'use' || /^text_/.test((e.closest('[id*="text_"]') || {}).id?.replace(p, '') || '');
      for (const a of [...e.attributes]) {
        let v = a.value; if (/^(xlink:)?href$/.test(a.name) && v[0] === '#') v = '#' + p + v.slice(1); v = v.replace(/url\(\s*["']?#([^)"']+)["']?\s*\)/g, (_, i) => `url(#${p}${i})`);
        if (/^(fill|stroke|color|stop-color)$/.test(a.name)) { if (HEX.test(v) || /^(black|white)$/.test(v)) { HEX.lastIndex = 0; e.style.setProperty(a.name, themed(v === 'black' ? '#000000' : v === 'white' ? '#ffffff' : v.match(HEX)[0], inText)); e.removeAttribute(a.name); continue; } HEX.lastIndex = 0; }
        else if (a.name === 'style') v = v.replace(/\b(fill|stroke)\s*:\s*(black|white)\b/g, (_, k, c) => `${k}:${c === 'black' ? '#000000' : '#ffffff'}`).replace(HEX, (h) => themed(h, inText));
        if (v !== a.value) a.value = v;
      }
      // Paths with no fill of their own are black; typeset labels take the page's ink.
      if (e === svg) e.style.fill = e.style.fill || 'var(--c-ink)';
      // A full-size background is the page.
      if ((e.nodeName === 'rect' && e.getAttribute('width') && (e.getAttribute('width') === '100%' || +e.getAttribute('width') * +e.getAttribute('height') > area * .97)) || (e.nodeName === 'path' && /^patch_1$/.test((e.parentElement?.id || '').replace(p, '')))) if (/paper|surface|none/.test(e.style.fill || '')) e.style.fill = 'none';
    }
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', img.alt); svg.removeAttribute('width'); svg.removeAttribute('height'); svg.classList.add('ig-fig'); svg.style.width = '100%'; svg.style.height = 'auto'; svg.style.color = 'var(--c-ink)';
    if (vb[2] > 0 && vb[2] < 600) svg.style.maxWidth = Math.round(vb[2] * 1.7) + 'px'; // drawn in points for print: keep its labels near text size
    if (vb[2] && vb[3]) svg.style.aspectRatio = vb[2] + '/' + vb[3];
    img.replaceWith(document.importNode(svg, true));
  }
  const load = (img) => fetch(img.currentSrc || img.src).then((r) => r.ok ? r.text() : Promise.reject()).then((t) => draw(img, t)).catch(() => {});
  const imgs = [...root.querySelectorAll('figure img[src$=".svg"]')];
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } }), { rootMargin: '1200px' }); imgs.forEach((i) => io.observe(i)); addEventListener('beforeprint', () => imgs.forEach((i) => i.isConnected && load(i))); } else imgs.forEach(load);

  /* ---- phone: tap a drawing to see it large ---- */
  const phone = matchMedia('(max-width:760px)'); let box = null;
  root.addEventListener('click', (e) => {
    const f = e.target.closest('figure'), pic = f && e.target.closest('svg,img'); if (!pic || !phone.matches || e.target.closest('a,button')) return;
    if (!box) { box = document.createElement('dialog'); box.className = 'fig-large'; box.innerHTML = '<button type="button" aria-label="' + (ja ? '閉じる' : 'Close') + '"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg></button><div></div>'; root.append(box); box.querySelector('button').addEventListener('click', () => box.close()); }
    const big = pic.cloneNode(true), hold = box.querySelector('div'); big.style.maxWidth = 'none'; big.style.width = Math.max(innerWidth * 2, 780) + 'px'; hold.replaceChildren(big); box.showModal(); hold.scrollTo(0, 0);
  });
  if (phone.matches) root.querySelectorAll('figure').forEach((f) => { if (!f.querySelector('img,svg') || f.querySelector('button,input')) return; f.classList.add('can-zoom'); });

  /* ---- mathematics written as MathML with its TeX beside it is set by KaTeX, like the rest of the site ---- */
  const mm = [...root.querySelectorAll('math')].filter((m) => m.querySelector('annotation[encoding="application/x-tex"]'));
  if (mm.length) { const go = () => mm.forEach((m) => { const d = m.getAttribute('display') === 'block', h = document.createElement(d ? 'div' : 'span'); try { katex.render(m.querySelector('annotation[encoding="application/x-tex"]').textContent.replace(/\\boxed\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}/, '$1'), h, { displayMode: d, throwOnError: true, strict: 'ignore' }); m.replaceWith(h); } catch (e) {} });
    if (window.katex) go(); else { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/analysis-atlas/vendor/katex.min.css'; const k = document.createElement('script'); k.src = '/analysis-atlas/vendor/katex.min.js'; k.onload = go; document.head.append(l, k); } }

  /* ---- a long list of modules: a filter, and a heading for each chapter ---- */
  root.querySelectorAll('ul[data-filter]').forEach((ul) => {
    const items = [...ul.children], wrap = document.createElement('div'); wrap.className = 'filter';
    wrap.innerHTML = '<input type="search" autocomplete="off"><output></output>'; const inp = wrap.firstChild, out = wrap.lastChild; inp.placeholder = ja ? '章や語で絞り込む' : 'Filter by chapter or word'; inp.setAttribute('aria-label', inp.placeholder); ul.before(wrap);
    let last = ''; const heads = new Map(); items.forEach((li) => { const m = li.textContent.trim().match(/^(\d+)-\d+/); if (!m) return; if (m[1] !== last) { last = m[1]; const h = document.createElement('li'); h.className = 'chap'; h.textContent = ja ? `第${+last}章` : `Chapter ${+last}`; li.before(h); heads.set(h, []); } [...heads.values()].pop().push(li); });
    const norm = (x) => x.toLowerCase().normalize('NFKC'), hay = new Map(items.map((li) => [li, norm(li.textContent)]));
    const run = () => { const q = norm(inp.value.trim()); let n = 0; const ch = q.match(/^(?:chapter |第)?(\d+)章?$/); heads.forEach((list, h) => { let any = false; list.forEach((li) => { const on = !q || (ch ? hay.get(li).trim().startsWith(ch[1].padStart(2, '0') + '-') : hay.get(li).includes(q)); li.hidden = !on; any = any || on; n += on; }); h.hidden = !any; }); out.textContent = ja ? `${n} 件` : `${n} module${n === 1 ? '' : 's'}`; };
    inp.addEventListener('input', run); run();
  });

  /* ---- contents bar ---- */
  const nav = root.querySelector(':scope>.toc'); if (!nav) return;
  const links = [...nav.querySelectorAll('ol a[href^="#"]')], targets = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))), ol = nav.querySelector('ol'); if (links.length < 2 || !ol) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'toc-bar'; b.setAttribute('aria-expanded', 'false'); ol.id = ol.id || 'toc-list'; b.setAttribute('aria-controls', ol.id);
  b.innerHTML = '<span class="c"></span><span class="h"></span><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2.5 5 7 9.5 11.5 5"/></svg>';
  nav.prepend(b); nav.classList.add('is-bar'); const open = (on) => { nav.toggleAttribute('data-open', on); b.setAttribute('aria-expanded', String(on)); };
  let at = -2, tick = 0; const paint = () => { tick = 0; let i = -1; targets.forEach((t, k) => { if (t && t.getBoundingClientRect().top < innerHeight * .4) i = k; }); if (i === at) return; at = i; b.children[0].textContent = i < 0 ? (ja ? `${links.length} 節` : `${links.length} sections`) : `${i + 1} / ${links.length}`; b.children[1].textContent = i < 0 ? (ja ? '目次' : 'Contents') : links[i].textContent.replace(/\s+/g, ' ').trim(); links.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
  b.addEventListener('click', () => open(!nav.hasAttribute('data-open'))); ol.addEventListener('click', (e) => { if (e.target.closest('a')) open(false); });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) open(false); }); document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.hasAttribute('data-open')) { open(false); b.focus(); } });
  addEventListener('scroll', () => { tick = tick || requestAnimationFrame(paint); }, { passive: true }); paint();
})();
