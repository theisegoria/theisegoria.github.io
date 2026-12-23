/* Display equations that are too long for the screen are set again over several lines: one equation per line, broken
 * before a relation sign, then before + or −, with the continuation indented. Loaded by site-shell.js on pages whose
 * KaTeX does not fit. The encyclopedia's own equations are broken by hand (math-labs/formula.py) and are left alone. */
(() => {
  'use strict'; if (window.IsegoriaMathFit) return;
  const REL = /^(?:=|<|>|\\(?:leq?|geq?|leqslant|geqslant|approx|sim|simeq|equiv|cong|iff|implies|impliedby|Longrightarrow|Longleftrightarrow|Rightarrow|Leftrightarrow|longrightarrow|to|neq?|propto|ll|gg|le|ge)(?![A-Za-z]))/;
  const OP = /^(?:\+|-|\\(?:pm|mp|cup|cap|land|lor|wedge|vee|oplus)(?![A-Za-z]))/, SEP = /^\\q?quad(?![A-Za-z])/;
  // Positions at which a line may start, at the top level only: outside braces, brackets, \left..\right and environments.
  function cuts(tex) {
    const out = []; let d = 0, br = 0, i = 0, last = '';
    while (i < tex.length) {
      const s = tex.slice(i), c = tex[i]; let m;
      if ((m = s.match(/^\\(?:left|begin)(?![A-Za-z])(?:\s*(?:\\[A-Za-z]+|\\.|\{[^}]*\}|.))/))) { if (d === 0 && last === 'x') out.push({ i, n: 0, k: 'in' }); d++; i += m[0].length; last = '('; continue; }
      if ((m = s.match(/^\\(?:right|end)(?![A-Za-z])(?:\s*(?:\\[A-Za-z]+|\\.|\{[^}]*\}|.))/))) { d--; i += m[0].length; last = 'x'; continue; }
      if (c === '{') { d++; i++; continue; } if (c === '}') { d--; i++; last = 'x'; continue; }
      if (d === 0) {
        if ((m = s.match(/^\\\\(?:\[[^\]]*\])?/))) { out.push({ i, n: m[0].length, k: 'row' }); i += m[0].length; last = ''; continue; }
        if (!br && last === 'x' && (m = s.match(/^\\[,;:]/))) { out.push({ i, n: m[0].length, k: 'thin' }); i += m[0].length; continue; }
        if ((m = s.match(SEP))) { if (!br) out.push({ i, n: m[0].length, k: 'sep' }); i += m[0].length; continue; }
        if (/[(\[]/.test(c) || /^\\\{/.test(s)) { br++; last = '('; i += c === '\\' ? 2 : 1; continue; }
        if (/[)\]]/.test(c) || /^\\\}/.test(s)) { br = Math.max(0, br - 1); last = 'x'; i += c === '\\' ? 2 : 1; continue; }
        if ((m = s.match(REL))) { if (!br) out.push({ i, n: 0, k: 'rel' }); last = 'rel'; i += m[0].length; continue; }
        if ((m = s.match(OP))) { if (last === 'x') out.push({ i, n: 0, k: br ? 'in' : 'op' }); last = 'op'; i += m[0].length; continue; }
        if (br && c === ',') { out.push({ i: i + 1, n: 0, k: 'in' }); last = 'op'; i++; continue; }
      }
      if ((m = s.match(/^\\(?:[A-Za-z]+|.)/))) { i += m[0].length; if (!/^\\(?:[,;:! ]|displaystyle|q?quad)/.test(m[0])) last = 'x'; continue; }
      if (c === '^' || c === '_') { i++; if (tex[i] && tex[i] !== '{' && tex[i] !== '\\') i++; continue; }
      if (!/[\s&]/.test(c)) last = 'x'; i++;
    }
    return out;
  }
  const split = (tex, kinds) => { const P = []; let a = 0; for (const c of cuts(tex)) if (kinds.includes(c.k)) { P.push(tex.slice(a, c.i)); a = c.i + c.n; } P.push(tex.slice(a)); return P.map((x) => x.trim()).filter(Boolean); };
  function lines(tex, fits) {
    tex = tex.trim(); const env = tex.match(/^\\begin\{(aligned|align\*?|gathered|split|gather\*?)\}([\s\S]*)\\end\{\1\}([.,]?)$/); if (env) tex = env[2] + env[3];
    const L = [];
    for (let eq of split(tex, ['row', 'sep'])) {
      eq = eq.replace(/(^|[^\\])&/g, '$1').trim(); if (!eq || /^[,.;]$/.test(eq)) continue;
      const pre0 = REL.test(eq) && L.length ? '\\quad ' : ''; if (fits(pre0 + eq)) { L.push(pre0 + eq); continue; }
      let cur = ''; const first = pre0 ? L.length - 1 : L.length, put = (s) => { L.push((L.length > first ? '\\quad ' : '') + s); };
      for (const piece of split(eq, ['rel'])) {
        const room = () => L.length > first ? '\\quad ' : '';
        if (fits(room() + cur + ' ' + piece)) { cur = (cur + ' ' + piece).trim(); continue; }
        // Break at + or − first; inside brackets, after commas and between bracketed factors only when that is not enough.
        let parts = split(piece, ['op']); const alone = fits('\\quad ' + piece); if (!alone && parts.some((q) => !fits('\\quad\\quad ' + q))) parts = split(piece, ['op', 'in']); if (!alone && parts.some((q) => !fits('\\quad\\quad ' + q))) parts = parts.flatMap((q) => fits('\\quad\\quad ' + q) ? [q] : split(q, ['thin']).map((x, k) => k ? '\\,' + x : x));
        if (cur && (alone || !fits(room() + cur + ' ' + parts[0]))) { put(cur); cur = ''; }
        if (alone && fits(room() + piece)) { cur = piece; continue; }
        let row = cur, deep = false;
        for (const q of parts) { const pre = room() + (deep ? '\\quad ' : ''); if (!row || fits(pre + row + ' ' + q)) row = (row + ' ' + q).trim(); else { put((deep ? '\\quad ' : '') + row); deep = true; row = (OP.test(q) ? '{}' : '') + q; } }
        cur = (deep ? '\\quad ' : '') + row;
      }
      if (cur) put(cur);
    }
    return L;
  }
  const src = new WeakMap(); let probe;
  function fitOne(box) {
    if (box.closest('.math-wrap .formula, [data-tex]')) return;
    let parent = box.parentElement; while (parent && (/^(inline|contents)$/.test(getComputedStyle(parent).display) || parent.matches('.ig-latex-display'))) parent = parent.parentElement; if (!parent) return; const W = Math.floor(parent.clientWidth - parseFloat(getComputedStyle(parent).paddingLeft) - parseFloat(getComputedStyle(parent).paddingRight)); if (W < 120) return;
    let o = src.get(box); if (!o) { const a = box.querySelector('annotation[encoding="application/x-tex"]'); if (!a) return; o = { tex: a.textContent, w: 0, html: box.innerHTML }; src.set(box, o); }
    if (o.w === W) return; o.w = W;
    box.style.fontSize = ''; const size = getComputedStyle(box).fontSize; probe.style.fontSize = size; parent.append(probe);
    const width = (t) => { try { probe.innerHTML = katex.renderToString(t, { displayMode: true, throwOnError: true, strict: 'ignore', macros: { '\\iiiint': '\\iint\\!\\!\\iint' }, output: 'html' }); } catch (e) { return 1e9; } return probe.querySelector('.katex-html').getBoundingClientRect().width; };
    try {
      if (width(o.tex) <= W && !/\\tag/.test(o.tex) || /\\tag/.test(o.tex) && width(o.tex.replace(/\\tag\{([^}]*)\}/, '\\qquad($1)')) <= W) { if (box.dataset.fit) { box.innerHTML = o.html; delete box.dataset.fit; } return; }
      const L = lines(o.tex.replace(/\\tag\{([^}]*)\}/, '\\qquad($1)'), (t) => width(t) <= W);
      // One fraction can be wider than the screen by itself: then the type comes down, never below 16 px.
      const settle = (t) => { const w = width(t), px = parseFloat(getComputedStyle(probe.querySelector('.katex')).fontSize); if (w > W) box.style.fontSize = Math.max(16 / px, (W - 1) / w) * parseFloat(size) + 'px'; };
      if (L.length < 2) { settle(o.tex); return; }
      const t = '\\begin{aligned}' + L.map((x) => '&' + x).join('\\\\[2pt]') + '\\end{aligned}'; if (width(t) > 1e8) return; settle(t);
      const tmp = document.createElement('div'); tmp.innerHTML = katex.renderToString(t, { displayMode: true, throwOnError: true, strict: 'ignore', macros: { '\\iiiint': '\\iint\\!\\!\\iint' } }); box.innerHTML = tmp.querySelector('.katex-display').innerHTML; box.dataset.fit = String(L.length);
    } finally { probe.remove(); probe.innerHTML = ''; }
  }
  function fit() { if (!window.katex) return; probe = probe || Object.assign(document.createElement('div'), { className: 'ig-math-probe' }); probe.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;width:max-content'; document.querySelectorAll('.katex-display').forEach((b) => { if (b.getClientRects().length) fitOne(b); }); }
  window.IsegoriaMathFit = { fit, lines };
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 150); }); document.addEventListener('toggle', () => fit(), true);
  document.fonts.ready.then(fit); fit(); [600, 2000].forEach((d) => setTimeout(fit, d));
})();
