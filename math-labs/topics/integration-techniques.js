'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));
  const m = (s) => `\\(${s}\\)`;

  /* ================= models ================= */
  // 1. substitution: integrand f(g(x)) g'(x) against f(u); F is an antiderivative of f with F(0) = 0
  const SUB = [
    { f: (u) => Math.exp(-u), g: (x) => x * x, dg: (x) => 2 * x, c: (a, b) => (a + b) / 2, F: (u) => 1 - Math.exp(-u), y: [-0.05, 1.02], yu: [0, 1.08] },
    { f: (u) => u * u, g: Math.sin, dg: Math.cos, c: (a, b) => Math.acos(clamp((Math.sin(b) - Math.sin(a)) / (b - a), -1, 1)), F: (u) => u ** 3 / 3, y: [-0.46, 0.46], yu: [0, 1.08] },
    { f: (u) => Math.sqrt(Math.max(0, 1 - u * u)), g: Math.sin, dg: Math.cos, c: (a, b) => Math.acos(clamp((Math.sin(b) - Math.sin(a)) / (b - a), -1, 1)), F: (u) => (u * Math.sqrt(Math.max(0, 1 - u * u)) + Math.asin(clamp(u, -1, 1))) / 2, y: [-1.12, 1.12], yu: [0, 1.08] }];
  // the strips: in each one the height is read where g' equals its mean slope, so the areas agree exactly
  function strips(k, b, n) {
    const S = SUB[k]; return L.seq(n, (i) => { const x0 = (b * i) / n, x1 = (b * (i + 1)) / n, c = S.c(x0, x1), u0 = S.g(x0), u1 = S.g(x1), h = S.f(S.g(c)); return { x0, x1, c, u0, u1, hx: h * S.dg(c), hu: h, area: h * (u1 - u0) }; });
  }
  // 2. parts: u(x), v(x) from 0 to b, with u(0) = 0
  const PARTS = [
    { u: (x) => x, v: Math.sin, du: () => 1, dv: Math.cos, I: (b) => b * Math.sin(b) + Math.cos(b) - 1, J: (b) => 1 - Math.cos(b) },
    { u: (x) => Math.log(1 + x), v: (x) => 1 + x, du: (x) => 1 / (1 + x), dv: () => 1, I: (b) => (1 + b) * Math.log(1 + b) - b, J: (b) => b },
    { u: (x) => x, v: (x) => 1 - Math.exp(-x), du: () => 1, dv: (x) => Math.exp(-x), I: (b) => 1 - (1 + b) * Math.exp(-b), J: (b) => b - 1 + Math.exp(-b) }];
  // 3. partial fractions of (x - c)/(x^2 - d)
  function pieces(c, d) {
    if (d > 1e-9) { const r = Math.sqrt(d), A = (r - c) / (2 * r), B = (r + c) / (2 * r); return { kind: 0, r, A, B, p: [(x) => A / (x - r), (x) => B / (x + r)], P: [(x) => A * Math.log(Math.abs(x - r)), (x) => B * Math.log(Math.abs(x + r))] }; }
    if (d > -1e-9) return { kind: 1, r: 0, A: 1, B: -c, p: [(x) => 1 / x, (x) => -c / (x * x)], P: [(x) => Math.log(Math.abs(x)), (x) => c / x] };
    const q = Math.sqrt(-d); return { kind: 2, r: q, A: 1, B: -c, p: [(x) => x / (x * x - d), (x) => -c / (x * x - d)], P: [(x) => Math.log(x * x - d) / 2, (x) => (-c / q) * Math.atan(x / q)] };
  }
  const ratio = (x, c, d) => (x - c) / (x * x - d);
  // 4. a chain hung between (-H, 0) and (H, 0): z = a cosh(x/a) - a cosh(H/a)
  const H = 1;
  function catenary(sag) { let lo = 0.05, hi = 400; for (let i = 0; i < 80; i++) { const a = Math.sqrt(lo * hi); (a * (Math.cosh(H / a) - 1) > sag ? (lo = a) : (hi = a)); } return Math.sqrt(lo * hi); }
  const hang = (a, x) => a * (Math.cosh(x / a) - Math.cosh(H / a)), chainLen = (a) => 2 * a * Math.sinh(H / a);
  const nodes = (a, n) => L.seq(n + 1, (i) => { const x = -H + (2 * H * i) / n; return [x, hang(a, x)]; });
  const chordLen = (a, n) => { const P = nodes(a, n); let s = 0; for (let i = 0; i < n; i++) s += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); return s; };
  (window.LabModels = window.LabModels || {})['integration-techniques'] = { SUB, strips, PARTS, pieces, ratio, H, catenary, hang, chainLen, nodes, chordLen };

  /* ================= shared drawing ================= */
  const isFlat = () => /[?&]flat\b/.test(location.search);
  const cols = (host) => { const row = L.h('div', 'lab-row', host); return [L.h('div', 'lab-col', row), L.h('div', 'lab-col', row)]; };
  const cap = (host, en, ja) => L.setText(L.h('p', 'lab-cap', host), T(en, ja));
  const box = (f, x0, x1, h, o) => f.rect(Math.min(x0, x1), 0, Math.abs(x1 - x0), h, o);

  /* ================= 1. substitution ================= */
  const SUBTEX = [
    { l: tx`e^{-x^2}\,2x`, r: tx`e^{-u}`, g: tx`u=x^2` },
    { l: tx`\sin^2x\,\cos x`, r: tx`u^2`, g: tx`u=\sin x` },
    { l: tx`\sqrt{1-\sin^2x}\,\cos x`, r: tx`\sqrt{1-u^2}`, g: tx`u=\sin x` }];
  D['it-substitution'] = {
    render(ctx, v) {
      const k = clamp(Math.round(v.ex), 0, 2), b = clamp(v.b, 0.1, 3.1), n = clamp(Math.round(v.n), 2, 24), S = SUB[k], X = SUBTEX[k], Q = strips(k, b, n), j = clamp(Math.round((ctx.state.at ?? 0.62) * n - 0.5), 0, n - 1), q = Q[j], back = Q.some((s) => s.u1 < s.u0 - 1e-12);
      const [c1, c2] = cols(ctx.host), umax = k ? 1.1 : Math.max(1.05, b * b * 1.04), st = (i, s) => (i === j ? { c: 'hl', fill: 'hl', fo: 0.62, w: 2.2 } : s.u1 < s.u0 ? { c: 'c2', fill: 'c2', fo: 0.26, w: 1 } : { c: 'c1', fill: 'c1', fo: 0.26, w: 1 });
      cap(c1, tx`The integral as given, \(${X.l}\,dx\). All strips have the same width. Drag the gold point to pick a strip.`, tx`与えられた積分 \(${X.l}\,dx\) です。短冊の幅はどれも同じです。金色の点をドラッグして短冊を選べます。`);
      const f = L.fig(c1, { x: [0, 3.2], y: S.y, aspect: 0.72, maxH: 340, xlabel: tx`\(x\)` });
      Q.forEach((s, i) => i !== j && box(f, s.x0, s.x1, s.hx, st(i, s))); box(f, q.x0, q.x1, q.hx, st(j, q));
      f.line(L.sample(0, 3.2, 300, (x) => S.f(S.g(x)) * S.dg(x)), { c: 'ink', w: 2.2 });
      f.handle((q.x0 + q.x1) / 2, 0, { c: 'hl', r: 7, axis: 'x', bounds: [0, b, 0, 0], label: T('strip', '短冊'), onDrag: (x) => { ctx.state.at = clamp(x / b, 0, 0.999); ctx.redraw(); } });
      cap(c2, tx`The same strips after the substitution \(${X.g}\), now under \(${X.r}\). Each has a new width and a new height, and the same area.${back ? ' The orange ones run backwards and count as negative.' : ''}`, tx`\(${X.g}\) と置き換えた後の同じ短冊で、今度は \(${X.r}\) の下にあります。幅も高さも変わりますが、面積は同じです。${back ? 'オレンジ色の短冊は逆向きに進むので、負として数えます。' : ''}`);
      const h = L.fig(c2, { x: [0, umax], y: S.yu, aspect: 0.72, maxH: 340, xlabel: tx`\(u\)` });
      Q.forEach((s, i) => i !== j && box(h, s.u0, s.u1, s.hu, st(i, s))); box(h, q.u0, q.u1, q.hu, st(j, q));
      h.line(L.sample(0, k ? 1 : umax, 300, S.f), { c: 'ink', w: 2.2 });
      cap(ctx.host, tx`How \(${X.g}\) moves the edges of the strips. A steep \(g\) spreads them apart, a flat one crowds them together.`, tx`\(${X.g}\) によって短冊の端がどこへ移るかを示します。\(g\) の傾きが急なところでは広がり、緩やかなところでは詰まります。`);
      const w = L.fig(ctx.host, { x: [-0.09, 1.09], y: [-0.34, 1.34], axes: false, grid: false, aspect: ctx.host.clientWidth < 560 ? 0.42 : 0.2, maxH: 190 }), ux = (u) => u / (k ? 1 : umax), xx = (x) => x / 3.2;
      w.poly([[xx(q.x0), 1], [xx(q.x1), 1], [ux(q.u1), 0], [ux(q.u0), 0]], { c: 'hl', fill: 'hl', fo: 0.35, w: 1 });
      for (const y of [1, 0]) w.seg([0, y], [1, y], { c: 'ink', w: 1.8 });
      [...Q.map((s) => [s.x0, s.u0]), [q.x1 * 0 + b, Q[n - 1].u1]].forEach(([x, u], i) => { const bk = i > 0 && Q[i - 1].u1 < Q[i - 1].u0; w.seg([xx(x), 1], [ux(u), 0], { c: bk ? 'c2' : 'c1', w: 1.3, op: 0.75 }); });
      w.text(-0.045, 1, m('x'), { dy: 5 }); w.text(-0.045, 0, m('u'), { dy: 5 });
      for (const x of [0, 1, 2, 3]) w.text(xx(x), 1, String(x), { dy: -8, small: true, c: 'muted' });
      const us = k ? [0, 0.5, 1] : L.ticks(0, umax, 5).filter((u) => u <= umax); for (const u of us) w.text(ux(u), 0, String(+u.toFixed(2)), { dy: 18, small: true, c: 'muted' });
      const sum = Q.reduce((a, s) => a + s.area, 0), ex = S.F(S.g(b));
      ctx.readout([
        { k: T('gold strip, first graph: width × height', '金色の短冊（1 つ目のグラフ）：幅 × 高さ'), v: m(tx`${nt(q.x1 - q.x0)}\times${q.hx < -0.0005 ? `(${nt(q.hx)})` : nt(q.hx)}`) },
        { k: T('second graph: width × height', '2 つ目のグラフ：幅 × 高さ'), v: m(tx`${q.u1 < q.u0 ? `(${nt(q.u1 - q.u0)})` : nt(q.u1 - q.u0)}\times${nt(q.hu)}`) },
        { k: T('area of both', 'どちらの面積も'), v: m(nt(q.area, 4)), tone: 'key' },
        { k: T('all strips', '短冊の合計'), v: m(nt(sum, 4)) },
        { k: T(tx`exact, \(u\) from \(0\) to \(${nt(S.g(b), 2)}\)`, tx`正確な値（\(u\) は \(0\) から \(${nt(S.g(b), 2)}\)）`), v: m(nt(ex, 4)), tone: 'key' },
      ], back ? T(tx`Past \(x=\pi/2\) the sine falls and \(u\) comes back, so those strips cancel ones already counted. Only the end points of \(u\) matter.`, tx`\(x=\pi/2\) を過ぎると正弦は減り、\(u\) が戻ってくるので、その短冊はすでに数えた分を打ち消します。結果を決めるのは \(u\) の両端だけです。`)
        : T('Stretching a strip sideways and squashing it by the same factor leaves its area alone.', '短冊を横に伸ばし、同じ倍率だけ縦に縮めても、面積は変わりません。'));
    },
  };

  /* ================= 2. integration by parts ================= */
  const PTEX = [
    { u: 'u=x', v: tx`v=\sin x`, l: tx`x\cos x`, r: tx`\sin x` },
    { u: tx`u=\ln(1+x)`, v: 'v=1+x', l: tx`\ln(1+x)`, r: '1' },
    { u: 'u=x', v: tx`v=1-e^{-x}`, l: tx`x\,e^{-x}`, r: tx`1-e^{-x}` }];
  D['it-parts'] = {
    render(ctx, v) {
      const k = clamp(Math.round(v.ex), 0, 2), b = clamp(v.b, 0.2, 3), P = PARTS[k], X = PTEX[k], ub = P.u(b), vb = P.v(b), v0 = P.v(0), C = L.sample(0, b, 160, (x) => [P.u(x), P.v(x)]), over = k === 0 && b > Math.PI / 2 + 1e-9;
      const um = P.u(3) * 1.12, vm = k === 1 ? 4.5 : 1.16;
      cap(ctx.host, tx`The point \((u,v)\) with \(${X.u}\), \(${X.v}\), as \(x\) runs from \(0\) to \(b\). Drag the gold point along the curve.`, tx`\(${X.u}\)、\(${X.v}\) とした点 \((u,v)\) を、\(x\) を \(0\) から \(b\) まで動かして描いた図です。金色の点を曲線に沿ってドラッグできます。`);
      const f = L.fig(ctx.host, { x: [0, um], y: [0, vm], aspect: 0.56, maxH: 420, xlabel: tx`\(u\)`, ylabel: tx`\(v\)` });
      f.poly([...C, [ub, 0], [0, 0]], { c: 'c3', fill: 'c3', fo: 0.3, nostroke: true, w: 0 });
      if (over) { const cut = Math.asin(vb), left = C.filter((p) => p[0] <= cut), cp = C.filter((p) => p[1] >= vb - 1e-9); f.poly([[0, 0], ...left, [cut, vb], [0, vb]], { c: 'c1', fill: 'c1', fo: 0.3, w: 0 }); f.poly([[cut, vb], ...cp, [ub, vb]], { c: 'c2', fill: 'c2', fo: 0.45, w: 0 }); if (vb < 0.86) f.text((cut + ub) / 2, (1 + vb) / 2, T('minus', '負'), { c: 'c2', small: true, dy: 4 }); }
      else f.poly([...C, [0, vb], [0, v0]], { c: 'c1', fill: 'c1', fo: 0.3, w: 0 });
      f.line(L.sample(0, 3, 240, (x) => [P.u(x), P.v(x)]), { c: 'muted', w: 1.4, dash: true }); f.line(C, { c: 'ink', w: 2.8 });
      f.line([[0, vb], [ub, vb], [ub, 0]], { c: 'hl', w: 2.4 });
      const big = b > 0.9; if (big) { const mid = P.v(b * 0.5); if (!(over && vb < 0.5)) f.text(over ? Math.max(0.13, Math.asin(vb) * 0.3) : ub * (k === 1 ? 0.27 : 0.2), k === 1 ? vb * 0.78 : vb * 0.82, tx`\(\int u\,dv\)`, { c: 'c1', dy: 5 }); f.text(ub * 0.68, over ? vb * 0.45 : (k === 1 ? 0.35 : 0.4) * mid, tx`\(\int v\,du\)`, { c: 'c3', dy: 5 }); }
      f.handle(ub, vb, { c: 'hl', r: 8.5, label: 'b', onDrag: (u) => ctx.set('b', k === 1 ? Math.exp(u) - 1 : u) });
      const [c1, c2] = cols(ctx.host), ys = k === 0 ? [-3.1, 1.2] : k === 1 ? [0, 1.5] : [0, 1.1];
      for (const [c, col, fn, s, en, ja] of [[c1, 'c1', (x) => P.u(x) * P.dv(x), X.l, 'The integral you were given', '与えられた積分'], [c2, 'c3', (x) => P.v(x) * P.du(x), X.r, 'The integral you get instead', 'かわりに現れる積分']]) {
        cap(c, tx`${en}: the area under \(${s}\) up to \(b\).`, tx`${ja}：\(${s}\) の下の \(b\) までの面積です。`);
        const h = L.fig(c, { x: [0, 3.1], y: ys, aspect: 0.6, maxH: 260, xlabel: tx`\(x\)` }); h.area(L.sample(0, b, 140, (x) => [x, fn(x)]), { c: col, fill: col, fo: 0.3, base: 0 }); h.line(L.sample(0, 3.1, 200, (x) => [x, fn(x)]), { c: col, w: 2.4 }); h.vline(b, { c: 'hl', w: 1.8 });
      }
      const I = P.I(b), J = P.J(b);
      L.legend(ctx.host, [{ c: 'c1', kind: 'fill', label: tx`\(\int u\,dv\)` }, { c: 'c3', kind: 'fill', label: tx`\(\int v\,du\)` }, { c: 'hl', label: T(tx`the rectangle \(u(b)\,v(b)\)`, tx`長方形 \(u(b)\,v(b)\)`) }]);
      ctx.readout([
        { k: T('rectangle', '長方形'), v: m(tx`${nt(ub)}\times${nt(vb)}=${nt(ub * vb)}`), tone: 'key' },
        { k: tx`\(\int v\,du\)`, v: m(nt(J)) },
        { k: tx`\(\int u\,dv\)`, v: m(tx`${nt(ub * vb)}-${nt(J)}=${nt(I)}`), tone: 'key' },
      ], over ? T(tx`Now \(v\) is falling again. The orange cap lies under the curve but outside the rectangle, and \(\int u\,dv\) counts it as negative.`, tx`\(v\) がまた減り始めています。オレンジ色の部分は曲線の下にあっても長方形の外にあり、\(\int u\,dv\) では負として数えます。`)
        : T('The curve cuts the rectangle into two pieces. Know one piece and you know the other.', '曲線は長方形を 2 つに分けます。一方がわかれば、もう一方もわかります。'));
    },
  };

  /* ================= 3. partial fractions ================= */
  const s2 = (x) => { const s = Number(x.toFixed(2)); return String(s === 0 ? 0 : s); };
  const lin = (c) => (Math.abs(c) < 0.005 ? 'x' : c > 0 ? `x-${s2(c)}` : `x+${s2(-c)}`);
  D['it-partial'] = {
    render(ctx, v) {
      const c = Math.abs(v.c) < 1e-6 ? 0 : v.c, d = Math.abs(v.d) < 1e-6 ? 0 : v.d, x0 = Math.abs(v.x) < 1e-6 ? 0 : v.x, P = pieces(c, d), B = 5.2, Y = 4.5, poles = P.kind === 0 ? [-P.r, P.r] : P.kind === 1 ? [0] : [];
      const seg = (g, fn, o) => { const e = [-B, ...poles, B]; for (let i = 0; i + 1 < e.length; i++) { const lo = e[i] + (i ? 0.004 : 0), hi = e[i + 1] - (i + 2 < e.length ? 0.004 : 0); let run = []; for (const p of L.sample(lo, hi, 700, (x) => [x, fn(x)])) { if (Math.abs(p[1]) <= Y * 1.02 && Number.isFinite(p[1])) run.push(p); else { if (run.length > 1) g.line(run, o); run = []; } } if (run.length > 1) g.line(run, o); } };
      cap(ctx.host, tx`The fraction \(\frac{${lin(c)}}{x^2${d ? (d > 0 ? '-' : '+') + s2(Math.abs(d)) : ''}}\) as a solid curve, and the two simple pieces that add up to it. ${P.kind === 0 ? 'Drag a pole, the zero on the axis, or the gold line.' : 'Drag the zero on the axis or the gold line.'}`, tx`分数 \(\frac{${lin(c)}}{x^2${d ? (d > 0 ? '-' : '+') + s2(Math.abs(d)) : ''}}\)（実線）と、足すとそれになる 2 つの簡単な部分です。${P.kind === 0 ? '極、軸の上の零点、金色の線をドラッグできます。' : '軸の上の零点と金色の線をドラッグできます。'}`);
      const f = L.fig(ctx.host, { x: [-B, B], y: [-Y, Y], aspect: 0.56, maxH: 430, xlabel: tx`\(x\)` });
      poles.forEach((p) => f.vline(p, { c: 'muted', w: 1.4, dash: '5 4' }));
      seg(f, P.p[0], { c: 'c1', w: 2.2, dash: '7 4' }); seg(f, P.p[1], { c: 'c2', w: 2.2, dash: '7 4' }); seg(f, (x) => ratio(x, c, d), { c: 'ink', w: 2.8 });
      const at = poles.some((p) => Math.abs(p - x0) < 1e-9), y1 = P.p[0](x0), y2 = P.p[1](x0), y = y1 + y2; f.vline(x0, { c: 'hl', w: 1.8 });
      if (!at) for (const [q, col] of [[y1, 'c1'], [y2, 'c2'], [y, 'hl']]) if (Math.abs(q) <= Y) f.dot(x0, q, { c: col, r: col === 'hl' ? 6.5 : 5 });
      f.handle(x0, -Y * 0.9, { c: 'hl', r: 7.5, axis: 'x', label: 'x', onDrag: (x) => ctx.set('x', x) });
      f.handle(c, 0, { c: 'ink', r: 6.5, axis: 'x', label: T('zero', '零点'), onDrag: (x) => ctx.set('c', x) });
      if (P.kind === 0) for (const s of [-1, 1]) f.handle(s * P.r, Y * 0.86, { c: 'c4', r: 6.5, axis: 'x', label: T('pole', '極'), onDrag: (x) => ctx.set('d', Math.min(4, x * x)) });
      const [c1, c2] = cols(ctx.host);
      cap(c1, 'Each piece integrated by itself, and the sum. The pieces are functions you already know.', '各部分を別々に積分したものと、その和です。どの部分も、すでに知っている関数になります。');
      const g = L.fig(c1, { x: [-B, B], y: [-Y, Y], aspect: 0.72, maxH: 320, xlabel: tx`\(x\)` }); poles.forEach((p) => g.vline(p, { c: 'muted', w: 1.4, dash: '5 4' })); seg(g, P.P[0], { c: 'c1', w: 2, dash: '7 4' }); seg(g, P.P[1], { c: 'c2', w: 2, dash: '7 4' }); seg(g, (x) => P.P[0](x) + P.P[1](x), { c: 'ink', w: 2.6 }); g.vline(x0, { c: 'hl', w: 1.8 });
      cap(c2, tx`The amounts \(A\) and \(B\) while there are two poles. As the poles meet both run off to infinity, and \(A+B\) stays \(1\).`, tx`極が 2 つある間の \(A\) と \(B\) です。極が近づくとどちらも限りなく大きくなりますが、\(A+B\) は \(1\) のままです。`);
      const h = L.fig(c2, { x: [-4.2, 4.2], y: [-3, 4], aspect: 0.72, maxH: 320, xlabel: tx`\(d\)` }), lim = (q) => q.filter((p) => p[1] > -3.05 && p[1] < 4.05);
      h.line(lim(L.sample(0.004, 4.2, 600, (z) => [z, pieces(c, z).A])), { c: 'c1', w: 2.4 }); h.line(lim(L.sample(0.004, 4.2, 600, (z) => [z, pieces(c, z).B])), { c: 'c2', w: 2.4 }); h.vline(0, { c: 'muted', w: 1.4, dash: '5 4' }); h.vline(d, { c: 'hl', w: 1.8 });
      h.text(-2.1, 3.1, T('no real poles', '実の極なし'), { small: true, c: 'muted' }); if (P.kind === 0) for (const [q, col] of [[P.A, 'c1'], [P.B, 'c2']]) if (q > -3 && q < 4) h.dot(d, q, { c: col, r: 5.5 });
      const r = s2(P.r), names = P.kind === 0 ? [tx`\frac{A}{x-r}`, tx`\frac{B}{x+r}`] : P.kind === 1 ? [tx`\frac1x`, tx`\frac{-c}{x^2}`] : [tx`\frac{x}{x^2+q^2}`, tx`\frac{-c}{x^2+q^2}`];
      L.legend(ctx.host, [{ c: 'ink', label: T('the fraction', 'もとの分数') }, { c: 'c1', dash: true, label: m(names[0]) }, { c: 'c2', dash: true, label: m(names[1]) }]);
      const sg = (x, q = 3) => (x < 0 ? `(${nt(x, q)})` : nt(x, q));
      ctx.readout([
        ...(P.kind === 0 ? [{ k: T('poles', '極'), v: m(tx`\pm${r}`) }, { k: m('A'), v: m(nt(P.A)), tone: 'key' }, { k: m('B'), v: m(nt(P.B)), tone: 'key' }] : [{ k: T('poles', '極'), v: P.kind === 1 ? T(tx`one double pole at \(0\)`, tx`\(0\) に 2 重の極`) : T('none on the line', '直線の上にはなし'), tone: 'key' }]),
        { k: T(tx`at \(x=${s2(x0)}\)`, tx`\(x=${s2(x0)}\) では`), v: at ? T('undefined', '定義されません') : m(tx`${nt(y1)}+${sg(y2)}=${nt(y)}`) },
        { k: T('integral', '積分'), v: m(P.kind === 0 ? tx`A\ln|x-r|+B\ln|x+r|` : P.kind === 1 ? tx`\ln|x|+\tfrac{c}{x}` : tx`\tfrac12\ln(x^2+q^2)-\tfrac cq\arctan\tfrac xq`) },
      ], P.kind === 0 ? (Math.abs(P.A) < 1e-9 || Math.abs(P.B) < 1e-9) ? T('The zero sits on a pole, so the factor cancels and only one piece is left. That pole is just a hole in the graph.', '零点が極に重なり、因数が約分されて 1 つの部分だけが残ります。その極はグラフの穴にすぎません。')
        : P.r < 0.8 ? T('Near each other, the poles need large amounts of opposite sign. Together they already look like a single double pole.', '極どうしが近いと、符号が反対の大きな量が必要です。2 つ合わせると、もう 1 つの 2 重の極のように見えます。') : T('Next to a pole, only its own piece is large. That is why each amount can be read off at its pole.', '極のそばで大きくなるのは、その極の部分だけです。だから、それぞれの量は自分の極のところで読み取れます。')
        : P.kind === 1 ? T(tx`The two poles have merged. The pair of pieces has turned into \(1/x\) and \(1/x^2\).`, tx`2 つの極が 1 つになりました。2 つの部分は \(1/x\) と \(1/x^2\) に変わっています。`) : T('The poles have left the line, so nothing blows up. The logarithms have become one logarithm and an arctangent.', '極が直線から離れたので、どこも無限大になりません。2 つの対数は、1 つの対数と逆正接に変わりました。'));
    },
  };

  /* ================= 4. the length of a hanging chain (3D) ================= */
  const Z0 = 0.95, PITCH = 0.058;
  // centre and direction of every link, evenly spaced along the chain
  function linkPlaces(a) { const Lg = chainLen(a), N = Math.max(3, 2 * Math.round((Lg / PITCH - 1) / 2) + 1), p = Lg / N; return { N, p, at: L.seq(N, (i) => { const s = (i + 0.5) * p - Lg / 2, x = a * Math.asinh(s / a), t = s / a, c = Math.hypot(1, t); return { x, z: hang(a, x), dx: 1 / c, dz: t / c }; }) }; }
  function frame3(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
    const [a, b] = cols(st.frame); st.cap2 = L.h('p', 'lab-cap', a); st.g2 = L.h('div', '', a); st.cap3 = L.h('p', 'lab-cap', b); st.g3 = L.h('div', '', b); st.leg = L.h('div', '', st.frame);
  }
  D['it-arc'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, sag = clamp(v.sag, 0.04, 0.8), n = clamp(Math.round(v.n), 1, 16), a = catenary(sag), P = nodes(a, n), Lx = chainLen(a), Ln = chordLen(a, n), phone = (ctx.host.clientWidth || 900) < 560, i = n - 1, A = P[i], B = P[n], dx = B[0] - A[0], dz = B[1] - A[1], K = linkPlaces(a);
      frame3(ctx); const fact = (x) => Math.cosh(x / a);
      (st.capA = () => L.setText(st.cap1, T(tx`A steel chain between two posts \(2\,\mathrm m\) apart. The orange rods are ${n === 1 ? 'one straight piece' : `${n} straight pieces`} from pin to pin.${st.flat || isFlat() ? '' : ' Drag to look round.'}`, tx`\(2\,\mathrm m\) 離れた 2 本の柱の間に張った鋼の鎖です。オレンジ色の棒は、ピンからピンまでの ${n} 本のまっすぐな部分です。${st.flat || isFlat() ? '' : 'ドラッグで見回せます。'}`)))();
      L.setText(st.cap2, T(tx`The factor \(\sqrt{1+y'^2}\): how much longer the chain is than the ground below it. The area under the curve is its length, and each orange box is one straight piece.`, tx`倍率 \(\sqrt{1+y'^2}\) は、鎖が真下の地面の何倍の長さかを表します。曲線の下の面積が鎖の長さで、オレンジ色の長方形 1 つがまっすぐな部分 1 本です。`));
      L.setText(st.cap3, T(tx`Total length of the straight pieces, in meters. They always fall short of the chain, by less and less.`, tx`まっすぐな部分の長さの合計（メートル）です。鎖より必ず短く、その差はどんどん小さくなります。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      { const top = Math.max(1.35, fact(1) * 1.1), f = L.fig(st.g2, { x: [-1.05, 1.05], y: [0, top], aspect: 0.72, maxH: 300, xlabel: tx`\(x\)` }); f.area(L.sample(-1, 1, 160, (x) => [x, fact(x)]), { c: 'c1', fill: 'c1', fo: 0.2, base: 0 }); P.slice(1).forEach((q, k) => { const p = P[k], w = q[0] - p[0]; f.rect(p[0], 0, w, Math.hypot(w, q[1] - p[1]) / w, { c: 'c2', fill: 'c2', fo: k === i ? 0.34 : 0.13, w: 1.4 }); }); f.line(L.sample(-1, 1, 200, (x) => [x, fact(x)]), { c: 'c1', w: 2.8 }); }
      { const lo = 2, f = L.fig(st.g3, { x: [0, 16.8], y: [lo - (Lx - lo) * 0.08, Lx + (Lx - lo) * 0.16], aspect: 0.72, maxH: 300, xlabel: T('number of pieces', '部分の数') }); f.hline(Lx, { c: 'c1', w: 2.4 }); for (let k = 1; k <= 16; k++) f.dot(k, chordLen(a, k), { c: k === n ? 'hl' : 'c2', r: k === n ? 7 : 4.2 }); f.text(16.4, Lx, T('the chain', '鎖'), { anchor: 'end', dy: -7, small: true, c: 'c1' }); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('the chain', '鎖') }, { c: 'c2', label: T('straight pieces', 'まっすぐな部分') }]);
      ctx.readout([
        { k: T('last piece', '最後の部分'), v: m(tx`\sqrt{${nt(dx)}^2+${nt(dz)}^2}=${nt(Math.hypot(dx, dz))}\,\mathrm m`) },
        { k: T('all straight pieces', 'まっすぐな部分の合計'), v: m(tx`${nt(Ln, 4)}\,\mathrm m`) },
        { k: T('the chain', '鎖'), v: m(tx`${nt(Lx, 4)}\,\mathrm m`), tone: 'key' },
        { k: T('short by', '不足'), v: m(tx`${nt((Lx - Ln) * 1000, (Lx - Ln) < 0.01 ? 2 : 1)}\,\mathrm{mm}`), tone: 'good' },
        { k: T(tx`shape \(a\)`, tx`形を決める \(a\)`), v: m(tx`${nt(a)}\,\mathrm m`) },
      ], n === 1 ? T('One piece runs straight from post to post and misses the sag completely.', '1 本だけでは柱から柱へまっすぐ渡るので、たるみをまったく捉えられません。') : T('Twice as many pieces leave about a quarter of the shortfall.', '部分の数を 2 倍にすると、不足は約 4 分の 1 になります。'));
      const drawFlat = () => {
        st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-1.3, 1.3], y: [-0.06, 1.16], equal: true, axes: false, grid: false, maxH: 430 }); f.rect(-1.3, -0.06, 2.6, 0.06, { c: 'muted', fill: 'muted', fo: 0.35, w: 1 });
        for (const s of [-1, 1]) { f.rect(s * 1.055 - 0.032, 0, 0.064, 1.02, { c: 'ink', fill: 'ink', fo: 0.75, w: 1 }); f.circle(s * 1.055, 1.06, 0.05, { c: 'ink', fill: 'ink', fo: 0.75, w: 1 }); }
        K.at.forEach((q, k) => { const h = K.p * 0.62, w = k % 2 ? 0.006 : 0.016, u = [q.dx, q.dz], c = [q.x, q.z + Z0], N = 8, ring = []; for (const sd of [1, -1]) for (let j = 0; j <= N; j++) { const t = (sd > 0 ? -90 : 90) * (Math.PI / 180) + (j / N) * Math.PI, e = sd * (h - w) + w * Math.cos(t), g = w * Math.sin(t); ring.push([c[0] + u[0] * e - u[1] * g, c[1] + u[1] * e + u[0] * g]); } f.poly(ring, { c: 'c1', w: 2 }); });
        P.slice(1).forEach((q, k) => f.seg([P[k][0], P[k][1] + Z0], [q[0], q[1] + Z0], { c: 'c2', w: 2.6 })); P.forEach((q) => f.dot(q[0], q[1] + Z0, { c: 'hl', r: 4.5 }));
      };
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const TH = S.THREE, M = st.M ||= new TH.Matrix4(), X = new TH.Vector3(), Y = new TH.Vector3(), Zv = new TH.Vector3();
        const e = K.p / st.p0; st.links.count = K.N; K.at.forEach((q, k) => { X.set(q.dx * e, 0, q.dz * e); if (k % 2) { Y.set(0, 1, 0); Zv.set(-q.dz, 0, q.dx); } else { Y.set(-q.dz, 0, q.dx); Zv.set(0, -1, 0); } M.makeBasis(X, Y, Zv).setPosition(q.x, 0, q.z + Z0); st.links.setMatrixAt(k, M); }); st.links.instanceMatrix.needsUpdate = true;
        const W = (q) => [q[0], 0, q[1] + Z0]; st.ch.lay(P.slice(1).map((q, k) => [W(P[k]), W(q), 0.0075])); st.pin.lay(P.map((q) => [[q[0], -0.034, q[1] + Z0], [q[0], 0.034, q[1] + Z0], 0.012]));
        const cr = [B[0], A[1]], big = Math.abs(dz) > 0.05 && n > 1; st.tri.update(big ? [[W(A), W(cr)], [W(cr), W(B)]] : []); st.lx.set([(A[0] + B[0]) / 2, 0, A[1] + Z0 - 0.05]).show(big && dx > 0.18); st.lz.set([B[0] - 0.1, 0, (A[1] + B[1]) / 2 + Z0]).show(big && dz > 0.12); S.invalidate();
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.78 : 0.54, maxH: 540, camera: phone ? [0.8, -4.6, 1.55] : [0.75, -3.5, 1.3], target: [0, 0, 0.5], fov: 31,
        label: T('A steel chain hanging between two iron posts, with straight orange rods from pin to pin. Drag to rotate.', '2 本の鉄の柱の間に張った鋼の鎖と、ピンからピンまでのまっすぐなオレンジ色の棒の 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE, iron = S.mat(S.dark ? '#565b60' : '#2c3033', { metal: 0.55, rough: 0.45, coat: 0.25 }), steel = S.mat('#b9c0c6', { metal: 0.95, rough: 0.25, coat: 0.1 }), stone = S.mat(S.dark ? '#7d776b' : '#c9c2b4', { rough: 0.9, coat: 0 });
          const put = (g, mt, x, y, z, rx = 0, ry = 0) => { const q = new TH.Mesh(g, mt); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); q.castShadow = q.receiveShadow = true; S.add(q); return q; };
          for (let k = 0; k < 6; k++) for (let j = 0; j < 2; j++) put(new TH.BoxGeometry(0.437, 0.437, 0.05), stone, -1.1 + 0.44 * k, -0.22 + 0.44 * j, -0.025);
          for (const s of [-1, 1]) { const x = s * 1.055; put(new TH.CylinderGeometry(0.032, 0.036, 1.0, 40), iron, x, 0, 0.5, Math.PI / 2); put(new TH.CylinderGeometry(0.075, 0.085, 0.024, 40), iron, x, 0, 0.012, Math.PI / 2); put(new TH.CylinderGeometry(0.046, 0.046, 0.02, 40), iron, x, 0, 1.0, Math.PI / 2); put(new TH.SphereGeometry(0.05, 40, 28), iron, x, 0, 1.055); put(new TH.TorusGeometry(0.017, 0.0055, 14, 36), iron, s * 1.008, 0, Z0, Math.PI / 2); }
          // one link: 8 mm steel bent to a long oval; its inner length is the spacing of the links
          st.p0 = PITCH; const w = 0.0125, r = 0.004, hs = PITCH / 2 + r - w, C = []; for (const sd of [1, -1]) for (let j = 0; j <= 10; j++) { const t = (sd > 0 ? -Math.PI / 2 : Math.PI / 2) + (j / 10) * Math.PI; C.push(new TH.Vector3(sd * hs + w * Math.cos(t), w * Math.sin(t), 0)); }
          st.links = new TH.InstancedMesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(C, true, 'centripetal'), 72, r, 10, true), steel, 90); st.links.castShadow = true; st.links.frustumCulled = false; S.add(st.links);
          const rods = (max, mt) => { const im = new TH.InstancedMesh(new TH.CylinderGeometry(1, 1, 1, 18), mt, max), M = new TH.Matrix4(), q = new TH.Quaternion(), up = new TH.Vector3(0, 1, 0), d = new TH.Vector3(), c = new TH.Vector3(), sc = new TH.Vector3(); im.castShadow = true; im.frustumCulled = false; im.lay = (list) => { im.count = list.length; list.forEach(([p, e, rr], k) => { d.set(e[0] - p[0], e[1] - p[1], e[2] - p[2]); const l = d.length(); c.set((p[0] + e[0]) / 2, (p[1] + e[1]) / 2, (p[2] + e[2]) / 2); q.setFromUnitVectors(up, d.divideScalar(l)); im.setMatrixAt(k, M.compose(c, q, sc.set(rr, l, rr))); }); im.instanceMatrix.needsUpdate = true; }; S.add(im); return im; };
          st.ch = rods(16, S.mat('c2', { rough: 0.35 })); st.pin = rods(17, S.mat('hl', { rough: 0.3, metal: 0.3 }));
          st.tri = S.lines([], { c: 'c4', opacity: 1, w: 2.4 }); st.lx = S.label(tx`\(\Delta x\)`, [0, 0, 0], { c: 'c4', align: 'middle' }); st.lz = S.label(tx`\(\Delta y\)`, [0, 0, 0], { c: 'c4' }); S._floorZ = -0.06;
        },
        update(S) { apply(); S.fitStage?.(); },
        fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };
})();
