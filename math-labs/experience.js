'use strict';
/* Lab kit for the mathematics encyclopedia.
 * Figures are drawn in mathematical coordinates on crisp, theme-aware SVG,
 * with an optional canvas raster layer underneath for fields and densities.
 * See math-labs/KIT.md for the API.
 */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const ja = document.documentElement.lang === 'ja';
  const T = (en, jp) => (ja ? jp : en);
  const TAU = Math.PI * 2;
  const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const fmt = (x, d = 3) => {
    if (!Number.isFinite(x)) return x > 0 ? '∞' : x < 0 ? '−∞' : 'n/a';
    if (Math.abs(x) < 1e-10) return '0';
    const a = Math.abs(x);
    if (a >= 1e5 || a < 1e-3) { const [m, e] = x.toExponential(2).split('e'); return `${m}×10${sup(Number(e))}`; }
    return Number(x.toFixed(d)).toString().replace('-', '−');
  };
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = (n) => String(n).split('').map((c) => SUP[c] ?? c).join('');
  const el = (tag, attrs = {}, parent) => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null && v !== false) node.setAttribute(k, v);
    if (parent) parent.appendChild(node);
    return node;
  };
  /* Authored LaTeX in lab strings: any string containing \( ... \) is typeset with KaTeX wherever the kit puts text
     (captions, legends, readouts, figure labels, axis labels, 3D labels). Strings without it are plain text, as before. */
  const TEX_RE = /\\\(([\s\S]*?)\\\)/g;
  const hasTex = (s) => typeof s === 'string' && s.includes('\\(');
  const escH = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function texHTML(s) {
    let out = '', last = 0;
    for (const m of String(s).matchAll(TEX_RE)) {
      out += escH(s.slice(last, m.index));
      let r = null; try { r = window.katex ? window.katex.renderToString(m[1], { throwOnError: false, output: 'html' }) : null; } catch (e) { r = null; }
      out += r ?? escH(m[1]); last = m.index + m[0].length;
    }
    return out + escH(String(s).slice(last));
  }
  const setText = (node, s) => { if (hasTex(s)) { node.innerHTML = texHTML(s); node.classList.add('lab-tex'); } else node.textContent = s ?? ''; return node; };
  // typeset TeX inside an SVG figure: a foreignObject anchored at the text baseline (x, y)
  function svgTex(parent, x, y, s, anchor, cls, c) {
    const fo = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject');
    fo.setAttribute('x', String(x)); fo.setAttribute('y', String(y - 30)); fo.setAttribute('width', '1'); fo.setAttribute('height', '40');
    fo.setAttribute('class', 'lab-svgtex'); fo.style.overflow = 'visible';
    const box = document.createElementNS('http://www.w3.org/1999/xhtml', 'div'); box.className = 'lab-svgtex-box';
    const sp = document.createElementNS('http://www.w3.org/1999/xhtml', 'span'); sp.className = 'lab-svgtex-in ' + (cls || '');
    sp.innerHTML = texHTML(s);
    if (c) sp.style.color = `var(--lab-${c})`;
    sp.style.transform = anchor === 'middle' ? 'translateX(-50%)' : anchor === 'end' ? 'translateX(-100%)' : 'none';
    box.appendChild(sp); fo.appendChild(box); parent.appendChild(fo);
    return fo;
  }
  const h = (tag, cls, parent, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) setText(node, text);
    if (parent) parent.appendChild(node);
    return node;
  };
  const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const sample = (lo, hi, n, f) => seq(n + 1, (i) => { const x = lo + (hi - lo) * i / n; const y = f(x); return Array.isArray(y) ? y : [x, y]; });

  /* ---------- colour ---------- */
  const TOKENS = ['c1', 'c2', 'c3', 'c4', 'hl', 'ink', 'muted', 'plate', 'grid', 'pos', 'neg', 'zero'];
  let colourCache = null;
  function colours() {
    if (colourCache) return colourCache;
    const probe = h('span', 'lab-probe', document.querySelector('.math-wrap') || document.body);
    const out = {};
    for (const t of TOKENS) {
      probe.style.color = `var(--lab-${t})`;
      const m = getComputedStyle(probe).color.match(/[\d.]+/g) || ['0', '0', '0'];
      out[t] = m.slice(0, 3).map(Number);
    }
    probe.remove();
    colourCache = out;
    return out;
  }
  const invalidate = [];
  const onTheme = () => { colourCache = null; invalidate.forEach((f) => f()); };
  new MutationObserver(onTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', onTheme);
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const cmaps = {
    div: (v) => { const c = colours(); return v >= 0 ? mix(c.plate, c.pos, clamp(v, 0, 1)) : mix(c.plate, c.neg, clamp(-v, 0, 1)); },
    seq: (v) => { const c = colours(); return mix(c.plate, c.c1, clamp(v, 0, 1)); },
    warm: (v) => { const c = colours(); const t = clamp(v, 0, 1); return t < 0.5 ? mix(c.plate, c.c2, t * 2) : mix(c.c2, c.hl, (t - 0.5) * 2); },
    phase: (arg, mag) => {
      const hue = ((arg / TAU) % 1 + 1) % 1;
      const band = mag > 0 ? (Math.log2(mag) % 1 + 1) % 1 : 0;
      const l = 0.42 + 0.16 * band;
      return hsl(hue, 0.62, l);
    },
  };
  function hsl(hh, s, l) {
    const a = s * Math.min(l, 1 - l);
    const f = (n) => { const k = (n + hh * 12) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
    return [f(0), f(8), f(4)];
  }

  /* ---------- ticks ---------- */
  function niceStep(span, count) {
    const raw = span / Math.max(1, count);
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }
  function ticks(lo, hi, count) {
    const step = niceStep(hi - lo, count);
    const out = [];
    for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
    return out;
  }
  const tickText = (v) => {
    const a = Math.abs(v);
    if (a !== 0 && (a >= 1e4 || a < 1e-2)) return fmt(v, 2);
    return String(Number(v.toPrecision(6))).replace('-', '−');
  };

  /* ---------- figure ---------- */
  let figId = 0;
  const nativeContext = HTMLCanvasElement.prototype.getContext;
  function fig(host, o = {}) {
    const opt = Object.assign({ x: [-1, 1], y: [-1, 1], equal: false, aspect: 0.6, axes: true, grid: true, xlabel: '', ylabel: '', maxH: 540, minH: 220, ticksX: null, ticksY: null, frame: true, pad: null, piX: false }, o);
    const wrap = h('div', 'lab-fig' + (opt.dark ? ' is-dark' : ''), host);
    let W = Math.max(280, Math.round((host.clientWidth || wrap.clientWidth || 640) - 2));
    const small = W < 520;
    const pad = opt.pad || (opt.axes ? { l: small ? 38 : 48, r: small ? 10 : 16, t: 14, b: opt.xlabel ? 44 : 30 } : { l: 10, r: 10, t: 10, b: 10 });
    let [x0, x1] = opt.x, [y0, y1] = opt.y;
    let pw = W - pad.l - pad.r;
    let ph;
    if (opt.equal) {
      ph = pw * (y1 - y0) / (x1 - x0);
      if (ph > opt.maxH - pad.t - pad.b) {
        // too tall: narrow the figure instead of widening the domain
        ph = opt.maxH - pad.t - pad.b;
        pw = ph * (x1 - x0) / (y1 - y0);
        W = Math.round(pw + pad.l + pad.r);
        wrap.style.maxWidth = (W + 2) + 'px';
      }
    } else ph = clamp(pw * opt.aspect, opt.minH, opt.maxH) - pad.t - pad.b;
    const H = Math.round(ph + pad.t + pad.b);
    const X = (x) => pad.l + (x - x0) / (x1 - x0) * pw;
    const Y = (y) => pad.t + (y1 - y) / (y1 - y0) * ph;
    const IX = (px) => x0 + (px - pad.l) / pw * (x1 - x0);
    const IY = (py) => y1 - (py - pad.t) / ph * (y1 - y0);
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'lab-svg', role: 'presentation', 'data-ig-tex': 'off' }, wrap);
    const id = `lf${++figId}`;
    const defs = el('defs', {}, svg);
    const clip = el('clipPath', { id: `${id}c` }, defs);
    el('rect', { x: pad.l, y: pad.t, width: pw, height: ph }, clip);
    // arrowheads: 'a' keeps the tip on the path end; 'p' sits its tip ARROW_PULL px past the path end, so the
    // shaft (butt-ended, shortened by that much) stops at the head's base instead of poking through its tip
    ['c1', 'c2', 'c3', 'c4', 'hl', 'ink', 'muted', 'pos', 'neg'].forEach((c) => {
      for (const [k, refX] of [['a', 8.5], ['p', 1.3]]) {
        const m = el('marker', { id: `${id}${k}${c}`, viewBox: '0 0 10 10', refX, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse', markerUnits: 'userSpaceOnUse' }, defs);
        el('path', { d: 'M0 1L9 5L0 9z', style: `fill:var(--lab-${c});stroke:var(--lab-${c});stroke-width:1.1;stroke-linejoin:round` }, m);
      }
    });
    let canvas = null, hiCanvas = null, rasterJob = null;
    const layers = {};
    const gridG = el('g', { class: 'lab-grid' }, svg);
    layers.under = el('g', { 'clip-path': `url(#${id}c)` }, svg);
    layers.main = el('g', { 'clip-path': opt.noclip ? null : `url(#${id}c)` }, svg);
    const axisG = el('g', { class: 'lab-axis' }, svg);
    layers.over = el('g', {}, svg);
    layers.ui = el('g', {}, svg);

    if (opt.axes) {
      const tx = opt.ticksX || (opt.piX ? piTicks(x0, x1) : ticks(x0, x1, small ? 4 : 7).map((v) => [v, tickText(v)]));
      const ty = opt.ticksY || ticks(y0, y1, Math.max(3, Math.round(ph / 60))).map((v) => [v, tickText(v)]);
      if (opt.grid) {
        tx.forEach(([v]) => el('line', { x1: X(v), x2: X(v), y1: pad.t, y2: pad.t + ph }, gridG));
        ty.forEach(([v]) => el('line', { y1: Y(v), y2: Y(v), x1: pad.l, x2: pad.l + pw }, gridG));
      }
      if (opt.frame) el('rect', { x: pad.l, y: pad.t, width: pw, height: ph, class: 'lab-frame' }, axisG);
      if (x0 < 0 && x1 > 0) el('line', { x1: X(0), x2: X(0), y1: pad.t, y2: pad.t + ph, class: 'lab-zero' }, axisG);
      if (y0 < 0 && y1 > 0) el('line', { y1: Y(0), y2: Y(0), x1: pad.l, x2: pad.l + pw, class: 'lab-zero' }, axisG);
      if (opt.frame) {
        tx.forEach(([v]) => el('line', { x1: X(v), x2: X(v), y1: pad.t + ph, y2: pad.t + ph + 4, class: 'lab-tickmark' }, axisG));
        ty.forEach(([v]) => el('line', { y1: Y(v), y2: Y(v), x1: pad.l, x2: pad.l - 4, class: 'lab-tickmark' }, axisG));
      }
      tx.forEach(([v, s]) => { const t = el('text', { x: X(v), y: pad.t + ph + 16, 'text-anchor': 'middle', class: 'lab-tick' }, axisG); t.textContent = s; });
      ty.forEach(([v, s]) => { const t = el('text', { x: pad.l - 7, y: Y(v) + 4, 'text-anchor': 'end', class: 'lab-tick' }, axisG); t.textContent = s; });
      if (opt.xlabel) { if (hasTex(opt.xlabel)) svgTex(axisG, pad.l + pw / 2, H - 6, opt.xlabel, 'middle', 'lab-axlabel'); else { const t = el('text', { x: pad.l + pw / 2, y: H - 6, 'text-anchor': 'middle', class: 'lab-axlabel' }, axisG); t.textContent = opt.xlabel; } }
      if (opt.ylabel) { if (hasTex(opt.ylabel)) svgTex(axisG, pad.l + 6, pad.t + 14, opt.ylabel, 'start', 'lab-axlabel lab-ylabel'); else { const t = el('text', { x: pad.l + 6, y: pad.t + 14, class: 'lab-axlabel lab-ylabel' }, axisG); t.textContent = opt.ylabel; } }
    }

    const style = (o2, kind) => {
      const c = o2.c || 'c1';
      const s = [];
      if (kind !== 'fill') s.push(`stroke:var(--lab-${c})`);
      if (o2.fill) s.push(`fill:var(--lab-${o2.fill === true ? c : o2.fill})`, `fill-opacity:${o2.fo ?? 0.16}`);
      else if (kind === 'fill') s.push(`fill:var(--lab-${c})`, `fill-opacity:${o2.fo ?? 0.16}`);
      else s.push('fill:none');
      if (o2.op !== undefined) s.push(`opacity:${o2.op}`);
      return s.join(';');
    };
    // pull: shorten the final run by this many screen px, so a butt-ended shaft stops at the base of an arrowhead
    let pulled = false;
    const pathD = (pts, closed, pull = 0) => {
      const runs = [];
      pulled = false;
      let cur = null;
      for (const p of pts) {
        if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) { cur = null; continue; }
        const px = X(p[0]), py = Y(p[1]);
        if (Math.abs(py) > 1e5 || Math.abs(px) > 1e5) { cur = null; continue; }
        if (!cur) { cur = []; runs.push(cur); }
        cur.push([px, py]);
      }
      if (pull > 0 && runs.length) {
        const r = runs[runs.length - 1];
        if (r.length > 1) {
          const [bx, by] = r[r.length - 2], [ex, ey] = r[r.length - 1], len = Math.hypot(ex - bx, ey - by);
          if (len > pull + 1) { pulled = true; r[r.length - 1] = [ex - (ex - bx) / len * pull, ey - (ey - by) / len * pull]; }
        }
      }
      let d = '';
      for (const r of runs) r.forEach(([px, py], i) => { d += (i ? 'L' : 'M') + px.toFixed(2) + ' ' + py.toFixed(2); });
      return d + (closed && d ? 'Z' : '');
    };
    // dash patterns: round caps would swell every dash into its neighbour, so dashes get butt caps
    // unless the pattern asks for dots (a dash of about a stroke width or less)
    const dashCss = (dash, w) => {
      if (!dash) return '';
      const pat = dash === true ? '5 5' : String(dash);
      const first = parseFloat(pat);
      return `;stroke-dasharray:${pat}` + (first > Math.max(1.5, w * 1.2) ? ';stroke-linecap:butt' : '');
    };
    const ARROW_PULL = 5.4;  // = (9 - 1.3) / 10 * 7, the marker's tip distance from its ref point
    const boxed = (node, o2) => { if (o2.layer === 'over' && !opt.noclip) node.setAttribute('clip-path', `url(#${id}c)`); return node; };
    const f = {
      svg, wrap, W, H, pad, pw, ph, X, Y, IX, IY, layers, x: [x0, x1], y: [y0, y1], small,
      line(pts, o2 = {}) {
        const d = pathD(pts, o2.closed, o2.arrow ? ARROW_PULL : 0), mk = pulled ? 'p' : 'a';
        return el('path', { d, class: 'lab-line' + (o2.cls ? ' ' + o2.cls : ''), style: style(o2) + `;stroke-width:${o2.w ?? 2.25}` + dashCss(o2.dash, o2.w ?? 2.25) + (o2.arrow ? ';stroke-linecap:butt' : ''), 'marker-end': o2.arrow ? `url(#${id}${mk}${o2.c || 'c1'})` : null }, o2.layer ? layers[o2.layer] : layers.main);
      },
      area(pts, o2 = {}) {
        const base = o2.base ?? 0;
        const full = pts.concat([[pts[pts.length - 1][0], base], [pts[0][0], base]]);
        return el('path', { d: pathD(full, true), style: style(o2, 'fill') + ';stroke:none' }, o2.layer ? layers[o2.layer] : layers.under);
      },
      poly(pts, o2 = {}) {
        return el('path', { d: pathD(pts, true), class: 'lab-line', style: style(Object.assign({ fill: true }, o2)) + `;stroke-width:${o2.w ?? 1.6}` + dashCss(o2.dash, o2.w ?? 1.6), 'stroke-linejoin': 'round' }, o2.layer ? layers[o2.layer] : layers.main);
      },
      seg(a, b, o2 = {}) { return f.line([a, b], o2); },
      arrow(a, b, o2 = {}) { return f.line([a, b], Object.assign({ arrow: true }, o2)); },
      rect(x, y, w, hh, o2 = {}) {
        const px = X(Math.min(x, x + w)), py = Y(Math.max(y, y + hh));
        return el('rect', { x: px, y: py, width: Math.abs(X(x + w) - X(x)), height: Math.abs(Y(y + hh) - Y(y)), rx: o2.rx ?? 0, style: style(Object.assign({ fill: true }, o2)) + `;stroke-width:${o2.w ?? 1}` + (o2.nostroke ? ';stroke:none' : '') }, o2.layer ? layers[o2.layer] : layers.main);
      },
      circle(x, y, r, o2 = {}) {
        return el('ellipse', { cx: X(x), cy: Y(y), rx: Math.abs(X(x + r) - X(x)), ry: Math.abs(Y(y + r) - Y(y)), style: style(o2) + `;stroke-width:${o2.w ?? 1.6}` + dashCss(o2.dash, o2.w ?? 1.6) }, o2.layer ? layers[o2.layer] : layers.main);
      },
      dot(x, y, o2 = {}) {
        const c = o2.c || 'c1';
        return el('circle', { cx: X(x), cy: Y(y), r: o2.r ?? 4.5, class: 'lab-dot' + (o2.hollow ? ' is-hollow' : ''), style: o2.hollow ? `stroke:var(--lab-${c});fill:var(--lab-plate)` : `fill:var(--lab-${c})` + (o2.op !== undefined ? `;opacity:${o2.op}` : '') }, o2.layer ? layers[o2.layer] : layers.over);
      },
      text(x, y, s, o2 = {}) {
        if (hasTex(s)) return svgTex(o2.layer ? layers[o2.layer] : layers.over, X(x) + (o2.dx ?? 0), Y(y) + (o2.dy ?? 0), s, o2.anchor || 'middle', 'lab-label' + (o2.small ? ' is-small' : ''), o2.c);
        const t = el('text', { x: X(x) + (o2.dx ?? 0), y: Y(y) + (o2.dy ?? 0), 'text-anchor': o2.anchor || 'middle', class: 'lab-label' + (o2.math ? ' is-math' : '') + (o2.small ? ' is-small' : ''), style: o2.c ? `fill:var(--lab-${o2.c})` : null }, o2.layer ? layers[o2.layer] : layers.over);
        t.textContent = s;
        return t;
      },
      // these run past the box on purpose; the 'over' layer has no clip of its own, so there the line carries one
      vline(x, o2 = {}) { return boxed(f.line([[x, y0 - 2 * (y1 - y0)], [x, y1 + 2 * (y1 - y0)]], Object.assign({ w: 1.2, c: 'muted', dash: '4 4' }, o2)), o2); },
      hline(y, o2 = {}) { return boxed(f.line([[x0 - 2 * (x1 - x0), y], [x1 + 2 * (x1 - x0), y]], Object.assign({ w: 1.2, c: 'muted', dash: '4 4' }, o2)), o2); },
      /* Heatmaps and fields. A coarse draft (one sample per res CSS px) is drawn at once so dragging stays
         instant; when calls stop for a moment the same function is re-sampled at device-pixel resolution
         (capped, time-sliced, never blocking input) onto a second canvas laid over the draft.
         o.pixel marks lattice pictures that must stay blocky, and o.refine === false opts out. A caller
         that takes the returned canvas and calls getContext itself (to draw on it) keeps the draft only. */
      raster(fn, o2 = {}) {
        if (!canvas) {
          canvas = h('canvas', 'lab-raster', wrap);
          wrap.insertBefore(canvas, svg);
        }
        if (rasterJob) { rasterJob.cancel(); rasterJob = null; }
        if (hiCanvas) hiCanvas.hidden = true;
        const res = o2.res ?? (small ? 2 : 3);
        const cw = Math.max(1, Math.round(pw / res)), chh = Math.max(1, Math.round(ph / res));
        canvas.width = cw; canvas.height = chh;
        const box = (c) => {
          c.style.left = (pad.l / W * 100) + '%'; c.style.top = (pad.t / H * 100) + '%';
          c.style.width = (pw / W * 100) + '%'; c.style.height = (ph / H * 100) + '%';
        };
        box(canvas);
        canvas.style.imageRendering = o2.pixel ? 'pixelated' : 'auto';
        const ctx = nativeContext.call(canvas, '2d');
        const cmap = typeof o2.cmap === 'function' ? o2.cmap : cmaps[o2.cmap || 'div'];
        const t0 = performance.now();
        const paint = (g, w, hh, j0, j1, data) => {
          for (let j = j0; j < j1; j++) {
            const y = y1 - (j + 0.5) / hh * (y1 - y0);
            for (let i = 0; i < w; i++) {
              const x = x0 + (i + 0.5) / w * (x1 - x0);
              const v = fn(x, y);
              const col = Array.isArray(v) ? v : cmap(v);
              const k = ((j - j0) * w + i) * 4;
              data[k] = col[0]; data[k + 1] = col[1]; data[k + 2] = col[2]; data[k + 3] = 255;
            }
          }
        };
        const img = ctx.createImageData(cw, chh);
        paint(ctx, cw, chh, 0, chh, img.data);
        ctx.putImageData(img, 0, 0);
        const perSample = (performance.now() - t0) / (cw * chh);
        // the caller may draw on the draft canvas, which a hi-res layer would hide: then it stays the draft
        let claimed = false;
        canvas.getContext = function (...a) { claimed = true; if (rasterJob) { rasterJob.cancel(); rasterJob = null; } if (hiCanvas) hiCanvas.hidden = true; return nativeContext.apply(this, a); };
        if (o2.pixel || o2.refine === false || res <= 1) return canvas;
        const job = { dead: false, cancel() { this.dead = true; clearTimeout(this.timer); cancelAnimationFrame(this.raf); } };
        rasterJob = job;
        job.timer = setTimeout(() => {
          if (job.dead || claimed || !wrap.isConnected) return;
          // device pixels, capped: a little supersampling on a standard display, the cap on a dense one
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const capN = small ? 1000000 : 1500000;
          // 2x the device pixels (about 1.4x per axis, smoothed down by the browser) when that is cheap, else 1x
          const dev = pw * ph * dpr * dpr;
          let target = Math.min(capN, dev * (perSample * dev * 2 > 800 ? 1 : 2));
          // slow functions: stay within about 2.5 s of background work, never below 2x the draft's linear detail
          target = Math.min(target, Math.max(cw * chh * 4, 2500 / Math.max(perSample, 1e-6)));
          const k = Math.sqrt(target / (pw * ph));
          const hw = Math.max(cw, Math.round(pw * k)), hh = Math.max(chh, Math.round(ph * k));
          if (hw * hh < cw * chh * 2) return;
          if (!hiCanvas) { hiCanvas = h('canvas', 'lab-raster lab-raster-hi', wrap); wrap.insertBefore(hiCanvas, canvas.nextSibling); }
          hiCanvas.width = hw; hiCanvas.height = hh; box(hiCanvas); hiCanvas.hidden = false; delete hiCanvas.dataset.done;
          const hctx = hiCanvas.getContext('2d');
          const budget = small ? 7 : 10;
          let j = 0;
          const step = () => {
            if (job.dead || !wrap.isConnected) return;
            const start = performance.now();
            const rows = Math.max(1, Math.min(16, Math.floor(32768 / hw)));
            while (j < hh && performance.now() - start < budget) {
              const j1 = Math.min(hh, j + rows);
              const chunk = hctx.createImageData(hw, j1 - j);
              paint(hctx, hw, hh, j, j1, chunk.data);
              hctx.putImageData(chunk, 0, j);
              j = j1;
            }
            if (j < hh) job.raf = requestAnimationFrame(step); else { hiCanvas.dataset.done = '1'; if (rasterJob === job) rasterJob = null; }
          };
          job.raf = requestAnimationFrame(step);
        }, o2.settle ?? 140);
        return canvas;
      },
      field(fn, o2 = {}) {
        const n = o2.n ?? (small ? 13 : 19);
        const step = (x1 - x0) / n;
        const rows = Math.round((y1 - y0) / step);
        const len = step * (o2.len ?? 0.8);
        const vals = [];
        for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
          const x = x0 + (i + 0.5) * step, y = y0 + (j + 0.5) * (y1 - y0) / rows;
          const [u, v] = fn(x, y); const m = Math.hypot(u, v);
          if (Number.isFinite(m) && m > 1e-12) vals.push([x, y, u / m, v / m, m]);
        }
        const mags = vals.map((v) => v[4]).sort((a, b) => a - b);
        const ref = mags[Math.floor(mags.length * 0.85)] || 1;
        const g = el('g', { class: 'lab-field' }, layers.under);
        for (const [x, y, u, v, m] of vals) {
          const s = o2.scaled === false ? 1 : clamp(Math.sqrt(m / ref), 0.25, 1);
          const a = [x - u * len * s / 2, y - v * len * s / 2], b = [x + u * len * s / 2, y + v * len * s / 2];
          const fd = pathD([a, b], false, ARROW_PULL), fm = pulled ? 'p' : 'a';
          const p = el('path', { d: fd, style: `stroke:var(--lab-${o2.c || 'muted'});stroke-linecap:butt;opacity:${(0.35 + 0.6 * s).toFixed(2)};stroke-width:1.3`, 'marker-end': `url(#${id}${fm}${o2.c || 'muted'})` }, g);
          void p;
        }
        return g;
      },
      stream(fn, seeds, o2 = {}) {
        const out = [];
        const h0 = o2.h ?? (x1 - x0) / 300, steps = o2.steps ?? 600;
        const inside = ([x, y]) => x >= x0 - 0.05 * (x1 - x0) && x <= x1 + 0.05 * (x1 - x0) && y >= y0 - 0.05 * (y1 - y0) && y <= y1 + 0.05 * (y1 - y0);
        const unit = (p) => { const [u, v] = fn(p[0], p[1]); const m = Math.hypot(u, v); return m > 1e-9 && Number.isFinite(m) ? [u / m, v / m] : null; };
        for (const s of seeds) {
          for (const dir of o2.both === false ? [1] : [1, -1]) {
            let p = s.slice(); const pts = [p];
            for (let k = 0; k < steps; k++) {
              const k1 = unit(p); if (!k1) break;
              const k2 = unit([p[0] + dir * h0 * k1[0] / 2, p[1] + dir * h0 * k1[1] / 2]); if (!k2) break;
              const k3 = unit([p[0] + dir * h0 * k2[0] / 2, p[1] + dir * h0 * k2[1] / 2]); if (!k3) break;
              const k4 = unit([p[0] + dir * h0 * k3[0], p[1] + dir * h0 * k3[1]]); if (!k4) break;
              p = [p[0] + dir * h0 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) / 6, p[1] + dir * h0 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) / 6];
              if (!inside(p) || (o2.stop && o2.stop(p))) break;
              pts.push(p);
            }
            out.push(dir > 0 ? pts : pts.reverse());
          }
        }
        const g = el('g', { class: 'lab-stream' + (o2.flow && !reduced() ? ' is-flowing' : '') }, layers.under);
        out.forEach((pts) => { if (pts.length > 2) el('path', { d: pathD(pts), style: `stroke:var(--lab-${o2.c || 'c1'});stroke-width:${o2.w ?? 1.4};opacity:${o2.op ?? 0.7};fill:none` }, g); });
        return g;
      },
      handle(x, y, o2 = {}) {
        const c = o2.c || 'c2';
        const g = el('g', { class: 'lab-handle', tabindex: 0, role: 'slider', 'aria-label': o2.label || T('Draggable point', 'ドラッグできる点'), 'aria-valuetext': `(${fmt(x, 2)}, ${fmt(y, 2)})` }, layers.ui);
        el('circle', { cx: X(x), cy: Y(y), r: 18, class: 'lab-handle-hit' }, g);
        el('circle', { cx: X(x), cy: Y(y), r: o2.r ?? 8, class: 'lab-handle-dot', style: `fill:var(--lab-${c})` }, g);
        const lim = o2.bounds || [x0, x1, y0, y1];
        const snap = o2.snap ?? 0;
        const set = (nx, ny) => {
          nx = clamp(nx, lim[0], lim[1]); ny = clamp(ny, lim[2], lim[3]);
          if (snap) { nx = Math.round(nx / snap) * snap; ny = Math.round(ny / snap) * snap; }
          if (o2.axis === 'x') ny = y; if (o2.axis === 'y') nx = x;
          o2.onDrag?.(nx, ny);
        };
        g.addEventListener('pointerdown', (e) => {
          e.preventDefault(); g.classList.add('is-dragging');
          const r = svg.getBoundingClientRect(), sx = W / r.width, sy = H / r.height;
          const move = (ev) => set(IX((ev.clientX - r.left) * sx), IY((ev.clientY - r.top) * sy));
          const end = () => { g.classList.remove('is-dragging'); document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end); };
          document.addEventListener('pointermove', move); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
        });
        g.addEventListener('keydown', (e) => {
          const st = (e.shiftKey ? 5 : 1) * (snap || (x1 - x0) / 100);
          const d = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, st], ArrowDown: [0, -st] }[e.key];
          if (!d) return; e.preventDefault(); set(x + d[0], y + d[1]);
        });
        return g;
      },
      hover(fn) {
        const g = el('g', { class: 'lab-hover', style: 'display:none' }, layers.ui);
        const vl = el('line', { y1: pad.t, y2: pad.t + ph }, g);
        const tip = el('g', {}, g); const bg = el('rect', { rx: 4 }, tip); const tx = el('text', { class: 'lab-tip' }, tip);
        const hit = el('rect', { x: pad.l, y: pad.t, width: pw, height: ph, class: 'lab-hit' }, layers.ui);
        layers.ui.insertBefore(hit, layers.ui.firstChild);
        const show = (e) => {
          const r = svg.getBoundingClientRect(); const px = (e.clientX - r.left) * W / r.width, py = (e.clientY - r.top) * H / r.height;
          const res = fn(IX(px), IY(py)); if (!res) { g.style.display = 'none'; return; }
          g.style.display = ''; const cx = res.x !== undefined ? X(res.x) : px;
          vl.setAttribute('x1', cx); vl.setAttribute('x2', cx);
          tx.textContent = res.text; const bw = tx.getComputedTextLength() + 14;
          const left = cx + 10 + bw > W - 4 ? cx - 10 - bw : cx + 10;
          const top = clamp((res.y !== undefined ? Y(res.y) : py) - 30, pad.t + 2, pad.t + ph - 26);
          bg.setAttribute('x', left); bg.setAttribute('y', top); bg.setAttribute('width', bw); bg.setAttribute('height', 22);
          tx.setAttribute('x', left + 7); tx.setAttribute('y', top + 15);
        };
        hit.addEventListener('pointermove', show); hit.addEventListener('pointerleave', () => { g.style.display = 'none'; });
        return g;
      },
      group(layer = 'main') { return el('g', {}, layers[layer]); },
      clear(layer) { const L = layers[layer]; while (L.firstChild) L.removeChild(L.firstChild); },
    };
    return f;
  }
  function piTicks(lo, hi) {
    const out = [];
    const names = { '-2': '−2π', '-1.5': '−3π/2', '-1': '−π', '-0.5': '−π/2', 0: '0', 0.5: 'π/2', 1: 'π', 1.5: '3π/2', 2: '2π' };
    for (let k = -4; k <= 4; k++) { const v = k * Math.PI / 2; if (v >= lo - 1e-9 && v <= hi + 1e-9) out.push([v, names[String(k / 2)] ?? `${k / 2}π`]); }
    return out;
  }

  /* ---------- plain diagram stage (pixel coordinates, fixed aspect) ---------- */
  function stage(host, o = {}) {
    return fig(host, Object.assign({ axes: false, equal: true, x: [0, o.w ?? 100], y: [0, o.h ?? 60], maxH: o.maxH ?? 520 }, o));
  }

  /* ---------- panels, legends, readouts ---------- */
  function legend(host, items) {
    const row = h('div', 'lab-legend', host);
    for (const it of items) {
      const s = h('span', '', row);
      const sw = h('i', 'sw ' + (it.kind || 'line') + (it.dash ? ' is-dash' : ''), s);
      sw.style.setProperty('--sw', `var(--lab-${it.c || 'c1'})`);
      s.appendChild(setText(document.createElement('span'), it.label));
    }
    return row;
  }
  function readout(node, items, note) {
    node.replaceChildren();
    node.classList.add('lab-readout');
    for (const it of items) {
      const chip = h('span', 'lab-chip' + (it.tone ? ' is-' + it.tone : ''), node);
      h('span', 'k', chip, it.k);
      h('span', 'v', chip, it.v);
    }
    if (note) h('span', 'lab-note', node, note);
  }

  /* ---------- animation ---------- */
  function animator(host, step, o = {}) {
    // step(dt, t, label) draws the frame for time t; returning false ends the run.
    // o.autoplay (default true, never under reduced motion), o.once (Play restarts a finished run),
    // o.initialT (time of the first frame drawn), o.playLabel, o.restart (show a Restart button).
    const bar = h('div', 'lab-anim', host);
    const btn = h('button', 'lab-play', bar); btn.type = 'button';
    const extra = o.restart ? h('button', 'lab-restart', bar, T('Restart', '最初から')) : null;
    if (extra) extra.type = 'button';
    const label = h('span', 'lab-anim-t', bar);
    let playing = (o.autoplay ?? true) && !reduced(), raf = 0, last = 0, t = o.initialT ?? 0, visible = true, finished = false;
    const draw = () => {
      btn.textContent = playing ? T('Pause', '一時停止') : (o.playLabel || T('Play', '再生'));
      btn.setAttribute('aria-pressed', String(playing));
    };
    const tick = (now) => {
      raf = 0;
      if (!playing || !visible || document.hidden) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt;
      if (step(dt, t, label) === false) { playing = false; finished = true; draw(); return; }
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && playing) { last = 0; raf = requestAnimationFrame(tick); } };
    btn.addEventListener('click', () => {
      if (!playing && (finished || o.once) && (finished || t >= (o.duration ?? Infinity))) { t = 0; finished = false; o.onRestart?.(); }
      playing = !playing; draw(); start();
    });
    extra?.addEventListener('click', () => { t = 0; finished = false; o.onRestart?.(); step(0, 0, label); if (!playing) { playing = true; draw(); } start(); });
    const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (visible) start(); });
    io.observe(host);
    draw(); if (step(0, t, label) === false) finished = true; start();
    return {
      stop() { playing = false; io.disconnect(); if (raf) cancelAnimationFrame(raf); },
      get t() { return t; }, set t(v) { t = v; },
      play() { playing = true; finished = false; draw(); start(); }, pause() { playing = false; draw(); },
      redraw() { step(0, t, label); },
    };
  }


  /* ---------- 3D (three3d.js, loaded on first use) ----------
   * view3d(ctx, v, {init(S, v), update(S, v), fallback(ctx, v), host, ...scene options})
   * The experiment's definition sets three: true. init runs once when the scene
   * exists; update runs on every control change. When neither WebGPU nor WebGL 2
   * is available, or ?flat is in the URL, fallback draws the 2D figure instead. */
  const V3 = '20261224a';
  let three3d = null;
  const flat = /[?&]flat\b/.test(location.search);
  function view3d(ctx, v, o) {
    const st = ctx.state;
    st.__v3v = v; st.__v3o = o;
    const host = o.host || ctx.host;
    if (flat || st.__v3fallback) { if (!o.host) ctx.host.replaceChildren(); st.__v3fallback = true; o.fallback?.(ctx, v); return; }
    if (st.__v3 && st.__v3.wrap.isConnected) { o.update?.(st.__v3, v); return; }
    if (st.__v3) { try { st.__v3.dispose(); } catch (e) { /* gone */ } st.__v3 = null; }
    if (st.__v3loading) return;
    if (!o.host) ctx.host.replaceChildren();
    const ph = h('div', 'lab3d is-loading', host);
    ph.style.setProperty('--lab3d-aspect', String(o.aspect ?? 0.62));
    if (o.maxH) ph.style.setProperty('--lab3d-maxh', o.maxH + 'px');
    st.__v3loading = true;
    three3d = three3d || import('/math-labs/three3d.js?v=' + V3);
    three3d.then((m) => m.create(host, o)).then((S) => {
      st.__v3loading = false;
      ph.remove();
      if (!S) throw new Error('no WebGPU or WebGL 2');
      if (!host.isConnected) { S.dispose(); ctx.redraw?.(); return; }   // the figure was rebuilt while loading
      st.__v3 = S;
      const oo = st.__v3o || o;               // the newest options: controls may have moved while loading
      oo.init?.(S, st.__v3v);
      oo.update?.(S, st.__v3v);
      S.settle?.();
    }).catch((err) => {
      console.warn('3D unavailable, drawing the 2D figure:', err);
      st.__v3loading = false; ph.remove();
      if (!host.isConnected) { ctx.redraw?.(); return; }
      st.__v3fallback = true;
      if (!o.host) ctx.host.replaceChildren();
      (st.__v3o || o).fallback?.(ctx, st.__v3v);
    });
  }

  window.MathExperience = window.Lab = { fig, stage, legend, readout, animator, colours, cmaps, fmt, seq, sample, clamp, el, h, T, ja, texHTML, setText, hasTex, TAU, reduced, ticks, view3d, onTheme: (f) => invalidate.push(f) };
})();
