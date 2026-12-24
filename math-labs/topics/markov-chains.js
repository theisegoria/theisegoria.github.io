'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');

  /* ================= models (pure mathematics, no DOM) ================= */
  const matMul = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => s + a * B[k][j], 0)));
  const vecMat = (v, P) => P[0].map((_, j) => v.reduce((s, a, k) => s + a * P[k][j], 0));
  function stationary(P, iters = 5000) {
    let v = P.map(() => 1 / P.length);
    for (let i = 0; i < iters; i++) { const w = vecMat(v, P); const d = w.reduce((s, x, j) => s + Math.abs(x - v[j]), 0); v = w; if (d < 1e-15) break; }
    return v;
  }
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  // communicating classes, which are closed (= recurrent, for a finite chain), and their periods
  function classify(P) {
    const n = P.length, R = P.map((row, i) => row.map((p, j) => p > 0 || i === j));
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) if (R[i][k]) for (let j = 0; j < n; j++) if (R[k][j]) R[i][j] = true;
    const cls = new Array(n).fill(-1), classes = [];
    for (let i = 0; i < n; i++) if (cls[i] < 0) { const c = []; for (let j = 0; j < n; j++) if (R[i][j] && R[j][i]) { cls[j] = classes.length; c.push(j); } classes.push(c); }
    const closed = classes.map((c) => c.every((i) => P[i].every((p, j) => p <= 0 || c.includes(j))));
    const period = classes.map((c) => {
      const lev = new Map([[c[0], 0]]), q = [c[0]];
      while (q.length) { const u = q.shift(); for (const v of c) if (P[u][v] > 0 && !lev.has(v)) { lev.set(v, lev.get(u) + 1); q.push(v); } }
      let g = 0;
      for (const u of c) for (const v of c) if (P[u][v] > 0) g = gcd(g, lev.get(u) + 1 - lev.get(v));
      return g;   // 0 means a single state with no self-loop: it is left at once and never returned to
    });
    return { cls, classes, closed, period };
  }
  // the four chains of the classification experiment, as functions of the bridge probability eps
  function preset(k, eps) {
    const Z = () => Array.from({ length: 6 }, () => new Array(6).fill(0));
    const P = Z(), set = (i, j, p) => { P[i - 1][j - 1] += p; };
    if (k === 0) {
      set(1, 1, 0.3); set(1, 2, 0.4); set(1, 3, 0.3); set(2, 1, 0.5); set(2, 5, 0.5);
      set(3, 4, 1); set(4, 3, 0.6); set(4, 4, 0.4); set(5, 6, 1 - eps); set(5, 1, eps); set(6, 5, 1);
    } else if (k === 1) {
      for (let i = 1; i <= 6; i++) { set(i, i % 6 + 1, (1 - eps) / 2); set(i, (i + 4) % 6 + 1, (1 - eps) / 2); if (eps > 0) set(i, i, eps); }
    } else if (k === 2) {
      set(1, 1, 1 - eps); set(1, 2, eps); set(6, 6, 1 - eps); set(6, 5, eps);
      for (let i = 2; i <= 5; i++) { set(i, i + 1, 0.5); set(i, i - 1, 0.5); }
    } else {
      set(1, 2, 1); set(2, 3, 1); set(3, 1, 1 - eps); if (eps > 0) set(3, 3, eps);
      set(4, 5, 0.5); set(4, 1, 0.5); set(5, 6, 0.5); set(5, 4, 0.5); set(6, 6, 0.5); set(6, 4, 0.5);
    }
    return P;
  }
  // two-state chain and gambler's ruin
  const seriesA = (a0, p, q, n) => { const out = [a0]; let a = a0; for (let k = 0; k < n; k++) { a = a * (1 - p) + (1 - a) * q; out.push(a); } return out; };
  const ruinH = (a, N, x) => { const r = (1 - a) / a; return Math.abs(a - 0.5) < 1e-12 ? x / N : (1 - r ** x) / (1 - r ** N); };
  // Polya: u_{2k} = P(S_{2k} = 0) for the simple random walk on Z^d, exact for small k and asymptotic beyond
  const LF = [0]; for (let i = 1; i <= 4200; i++) LF[i] = LF[i - 1] + Math.log(i);
  function u2k(d, k) {
    if (k === 0) return 1;
    const c1 = Math.exp(LF[2 * k] - 2 * LF[k] - 2 * k * Math.LN2);   // C(2k, k) / 4^k
    if (d === 1) return c1;
    if (d === 2) return c1 * c1;
    if (k > 260) return 2 * Math.pow(3 / (4 * Math.PI * k), 1.5) * (1 - 3 / (8 * k));
    let s = 0;
    for (let i = 0; i <= k; i++) for (let j = 0; i + j <= k; j++) { const l = k - i - j; s += Math.exp(2 * (LF[k] - LF[i] - LF[j] - LF[l]) - 2 * k * Math.log(3)); }
    return c1 * s;
  }
  const Ucache = {};
  function Gpartial(d, n) {   // expected number of visits to the origin up to step n, counting time 0
    const key = d; Ucache[key] ||= [1];
    const arr = Ucache[key];
    for (let k = arr.length; k <= Math.floor(n / 2); k++) arr.push(arr[k - 1] + u2k(d, k));
    return arr[Math.floor(n / 2)];
  }
  // G_3 to infinity: exact partial sum plus the asymptotic tail 2(3/4 pi)^{3/2} sum_{k>K} k^{-3/2}(1 - 3/8k)
  function G3inf() {
    const K = 2000, g = Gpartial(3, 2 * K), c = 2 * Math.pow(3 / (4 * Math.PI), 1.5);
    const tail = c * (2 / Math.sqrt(K + 0.5)) - c * 3 / 8 * (2 / 3) * Math.pow(K + 0.5, -1.5);
    return g + tail;
  }
  // seeded generator and walks
  const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  function walk(d, n, seed) {
    const rand = rng(seed * 7919 + d * 101 + 13), p = [0, 0, 0], pts = [p.slice()];
    let returns = 0; const retAt = [];
    for (let t = 1; t <= n; t++) {
      const k = Math.floor(rand() * 2 * d), ax = k >> 1; p[ax] += (k & 1) ? 1 : -1;
      pts.push(p.slice());
      if (!p[0] && !p[1] && !p[2]) { returns++; retAt.push(t); }
    }
    return { pts, returns, retAt };
  }
  // PageRank on a six-page web (page 6 has no outgoing links)
  const LINKS = [[1, 2], [2], [0], [0, 2, 4], [3, 5], []];
  function google(alpha, links = LINKS) {
    const N = links.length;
    return links.map((out) => Array.from({ length: N }, (_, j) => (out.length ? (out.includes(j) ? alpha / out.length : 0) : alpha / N) + (1 - alpha) / N));
  }
  const tv = (a, b) => 0.5 * a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0);
  function mixing(P, pi, eps = 0.25, nmax = 200) {   // max over starting states of the TV distance, and t_mix(eps)
    let rows = P.map((_, i) => P.map((__, j) => (i === j ? 1 : 0))), tmix = -1;
    const d = [];
    for (let n = 0; n <= nmax; n++) {
      const dn = Math.max(...rows.map((r) => tv(r, pi))); d.push(dn);
      if (tmix < 0 && dn <= eps) tmix = n;
      rows = matMul(rows, P);
    }
    return { d, tmix };
  }
  function surf(P, n, seed, start = 0) {   // visit frequencies of one long run
    const rand = rng(seed), cnt = P.map(() => 0); let s = start;
    for (let t = 0; t < n; t++) { let u = rand(), j = 0; while (j < P.length - 1 && u >= P[s][j]) { u -= P[s][j]; j++; } s = j; cnt[s]++; }
    return cnt.map((c) => c / n);
  }

  window.LabModels = window.LabModels || {};
  window.LabModels['markov-chains'] = { matMul, vecMat, stationary, classify, preset, seriesA, ruinH, u2k, Gpartial, G3inf, walk, LINKS, google, tv, mixing, surf, rng };

  const bez = (a, c, b, n = 40) => L.seq(n + 1, (i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });

  // A two-state transition diagram: node sizes show current mass, arrow widths show p and q.
  function diagram(host, p, q, mass, o = {}) {
    if (o.caption) L.h('p', 'lab-cap', host, o.caption);
    const f = L.fig(host, { axes: false, x: [0, 10], y: [0, 4.4], equal: true, maxH: 260 });
    const A = [2.7, 2.2], B = [7.3, 2.2];
    const r = (m) => 0.45 + 0.9 * Math.sqrt(Math.max(0, m));
    const rA = r(mass[0]), rB = r(mass[1]);
    const w = (x) => 1 + 7 * x;
    const head = (tip, dir, wpx, c) => {
      const l = Math.hypot(dir[0], dir[1]) || 1, u = [dir[0] / l, dir[1] / l], nn = [-u[1], u[0]];
      const h = 0.2 + 0.018 * wpx, hw = 0.1 + 0.012 * wpx;
      f.poly([tip, [tip[0] - h * u[0] + hw * nn[0], tip[1] - h * u[1] + hw * nn[1]], [tip[0] - h * u[0] - hw * nn[0], tip[1] - h * u[1] - hw * nn[1]]], { c, fill: true, fo: 0.9, w: 0 });
      return h;
    };
    const onRim = (P, rr, th) => [P[0] + rr * Math.cos(th), P[1] + rr * Math.sin(th)];
    const arc = (P, rP, Q, rQ, th0, th1, ctrl, x, c) => {
      const a = onRim(P, rP, th0), b = onRim(Q, rQ, th1), wp = w(x);
      const pts = bez(a, ctrl, b), last = pts[pts.length - 1], prev = pts[pts.length - 3];
      const dir = [last[0] - prev[0], last[1] - prev[1]], h = 0.2 + 0.018 * wp;
      const cut = pts.filter((pt) => Math.hypot(pt[0] - b[0], pt[1] - b[1]) > h * 0.8);
      f.line(cut, { c, w: wp, op: 0.85 });
      head(b, dir, wp, c);
    };
    if (p > 0) arc(A, rA, B, rB, 0.55, Math.PI - 0.55, [5, 4.4], p, 'c1');
    if (q > 0) arc(B, rB, A, rA, Math.PI + 0.55, -0.55, [5, 0], q, 'c2');
    const loop = (P, rr, side, stay, c) => {
      const rho = 0.42, d = 0.25, Dd = rr + d, cx = P[0] + side * Dd;
      const phi0 = Math.acos(L.clamp((rr * rr - Dd * Dd - rho * rho) / (2 * Dd * rho), -1, 1));
      const pt = (ph) => [cx + side * rho * Math.cos(ph), P[1] + rho * Math.sin(ph)];
      const wp = 1 + 4 * stay, h = 0.2 + 0.018 * wp;
      const dphi = h * 0.8 / rho;
      const pts = L.seq(41, (i) => pt(-phi0 + (2 * phi0 - dphi) * i / 40));
      f.line(pts, { c, w: wp, op: 0.6 });
      const tip = pt(phi0), tang = [-side * Math.sin(phi0), Math.cos(phi0)];
      head(tip, tang, wp, c);
      f.text(cx + side * 0.2, Math.min(P[1] - rho, P[1] - rr) - 0.05, tx`\(1-${side < 0 ? 'p' : 'q'}=${nm(stay, 2)}\)`, { c, small: true, dy: f.small ? 17 : 14 });
    };
    loop(A, rA, -1, 1 - p, 'c1');
    loop(B, rB, 1, 1 - q, 'c2');
    f.circle(A[0], A[1], rA, { c: 'c1', fill: true, fo: 0.22, w: 2 });
    f.circle(B[0], B[1], rB, { c: 'c2', fill: true, fo: 0.22, w: 2 });
    f.text(A[0], A[1], 'A', { math: true, dy: 5 });
    f.text(B[0], B[1], 'B', { math: true, dy: 5 });
    f.text(5, 3.95, tx`\(p=${nm(p, 2)}\)`, { c: 'c1', small: true, dy: -4 });
    f.text(5, 0.45, tx`\(q=${nm(q, 2)}\)`, { c: 'c2', small: true, dy: 16 });
    const pm = (m) => fmt(Math.round(m * 1000) / 1000, 3);
    f.text(A[0], A[1] + rA, pm(mass[0]), { small: true, dy: -6 });
    f.text(B[0], B[1] + rB, pm(mass[1]), { small: true, dy: -6 });
    return f;
  }

  D.transition = {
    render(ctx, v) {
      const { p, q } = v, n = Math.round(v.steps), a = seriesA(0.5, p, q, n), pi = p + q > 0 ? q / (p + q) : 0.5;
      const row = L.h('div', 'lab-row', ctx.host);
      const left = L.h('div', 'lab-col', row), right = L.h('div', 'lab-col', row);
      diagram(left, p, q, [a[n], 1 - a[n]], { caption: T(tx`After ${n} steps, starting from \(\tfrac12\) in each state. Circle area is probability; arrow width is transition probability.`, tx`各状態に \(\tfrac12\) ずつ置いて ${n} ステップ後。円の面積が確率、矢印の太さが遷移確率を表します。`) });
      L.h('p', 'lab-cap', right, T(tx`Probability in each state, step by step (blue \(A\), orange \(B\)).`, tx`各ステップでの各状態の確率（青が \(A\)、橙が \(B\)）。`));
      const N = Math.max(n, 6);
      const f = L.fig(right, { x: [-0.6, N + 0.6], y: [0, 1], aspect: 0.6, maxH: 300, xlabel: T(tx`step \(n\)`, tx`ステップ \(n\)`), ticksY: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']] });
      const bw = 0.72;
      for (let k = 0; k <= n; k++) {
        f.rect(k - bw / 2, 0, bw, a[k], { c: 'c1', fo: 0.55, w: 0, nostroke: true });
        f.rect(k - bw / 2, a[k], bw, 1 - a[k], { c: 'c2', fo: 0.28, w: 0, nostroke: true });
      }
      if (p + q > 0) f.hline(pi, { c: 'ink', dash: '5 4', w: 1.4 });
      if (p + q > 0) f.text(N + 0.5, pi, tx`\(\pi(A)=${nm(pi, 3)}\)`, { anchor: 'end', dy: pi > 0.85 ? 14 : -7, small: true });
      f.hover((x) => { const k = Math.round(x); if (k < 0 || k > n) return null; return { x: k, y: a[k], text: `n = ${k}: P(A) = ${fmt(a[k], 4)}` }; });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T(tx`mass in \(A\)`, tx`\(A\) にある確率`) }, { kind: 'fill', c: 'c2', label: T(tx`mass in \(B\)`, tx`\(B\) にある確率`) }, { c: 'ink', dash: true, label: T(tx`stationary share of \(A\)`, tx`\(A\) の定常確率`) }]);
      const lam = 1 - p - q;
      ctx.readout([{ k: tx`\(P(X_{${n}}=A)\)`, v: fmt(a[n], 4), tone: 'key' }, { k: tx`\(\pi(A)\)`, v: p + q > 0 ? fmt(pi, 4) : T('any', '任意') }, { k: T(tx`second eigenvalue \(1-p-q\)`, tx`第2固有値 \(1-p-q\)`), v: fmt(lam, 3), tone: Math.abs(lam) > 0.95 ? 'warn' : undefined }],
        Math.abs(lam) < 1e-9 ? T(tx`Here \(1-p-q=0\), so the chain forgets its start in a single step.`, tx`ここでは \(1-p-q=0\) なので、1ステップで初期状態を忘れます。`) : lam < 0 ? T('A negative eigenvalue makes the mass oscillate as it settles.', '固有値が負なので、確率は振動しながら落ち着きます。') : p + q === 0 ? T('With p = q = 0 nothing moves: every distribution is stationary.', 'p = q = 0 では何も動かず、どの分布も定常です。') : '');
    },
  };

  D.stationary = {
    render(ctx, v) {
      const { p, q } = v, n = Math.round(v.steps), N = Math.max(4, n), pi = q / (p + q);
      L.h('p', 'lab-cap', ctx.host, T(tx`\(P(X_n=A)\) against the step \(n\), for three starting distributions.`, tx`3通りの初期分布についての、ステップ \(n\) に対する \(P(X_n=A)\)。`));
      const f = L.fig(ctx.host, { x: [0, N], y: [0, 1], aspect: 0.5, xlabel: T(tx`step \(n\)`, tx`ステップ \(n\)`) });
      const starts = [[1, 'c1', T(tx`start in \(A\)`, tx`\(A\) から開始`)], [0, 'c2', T(tx`start in \(B\)`, tx`\(B\) から開始`)], [0.5, 'c4', T('start half and half', '半々で開始')]];
      f.hline(pi, { c: 'ink', w: 1.6, dash: '6 4' });
      f.text(0, pi, tx`\(\pi(A)=${nm(pi, 3)}\)`, { anchor: 'start', dx: 8, dy: pi > 0.85 ? 15 : -8, small: true });
      f.vline(n, { c: 'hl', w: 1.4, dash: '2 3' });
      for (const [a0, c] of starts) {
        const s = seriesA(a0, p, q, N);
        f.line(s.map((y, k) => [k, y]), { c, w: 2.2 });
        f.dot(n, s[n], { c });
      }
      const lam = 1 - p - q;
      f.area(L.seq(N + 1, (k) => [k, pi + Math.abs(lam) ** k * Math.max(pi, 1 - pi)]), { c: 'muted', fo: 0.06, base: pi });
      f.area(L.seq(N + 1, (k) => [k, pi - Math.abs(lam) ** k * Math.max(pi, 1 - pi)]), { c: 'muted', fo: 0.06, base: pi });
      f.hover((x) => { const k = Math.round(x); if (k < 0 || k > N) return null; return { x: k, text: `n = ${k}: ${starts.map(([a0]) => fmt(seriesA(a0, p, q, k)[k], 3)).join(' · ')}` }; });
      L.legend(ctx.host, starts.map(([, c, lab]) => ({ c, label: lab })).concat([{ c: 'ink', dash: true, label: T('stationary distribution', '定常分布') }, { kind: 'fill', c: 'muted', label: T(tx`envelope \(|1-p-q|^n\)`, tx`包絡線 \(|1-p-q|^n\)`) }]));
      const gap = Math.abs(lam) ** n, al = Math.abs(lam);
      ctx.readout([{ k: tx`\(\pi\)`, v: tx`\((${nm(pi, 3)},\ ${nm(1 - pi, 3)})\)`, tone: 'key' }, { k: tx`\(\lambda_2=1-p-q\)`, v: fmt(lam, 3) }, { k: T(`largest gap at n = ${n}`, `n = ${n} での最大の差`), v: fmt(gap * Math.max(pi, 1 - pi), 4) }, { k: T(tx`half-life \(\ln2/|\ln\lambda_2|\) (steps)`, tx`半減期 \(\ln2/|\ln\lambda_2|\)（ステップ）`), v: al < 1e-9 ? '0' : al >= 1 ? '∞' : fmt(Math.LN2 / Math.abs(Math.log(al)), 2) }],
        T(tx`The gap to \(\pi\) shrinks by the factor \(|\lambda_2|\) every step, so it halves every \(\ln2/|\ln\lambda_2|\) steps whatever the start.`, tx`\(\pi\) との差は毎ステップ \(|\lambda_2|\) 倍に縮むので、初期分布によらず \(\ln2/|\ln\lambda_2|\) ステップごとに半分になります。`));
    },
  };

  D.absorbing = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const a = v.alpha, N = Math.round(v.goal), i0 = Math.min(Math.round(v.fortune), N - 1);
      const h = (x) => ruinH(a, N, x);
      const row = L.h('div', 'lab-row', ctx.host);
      const left = L.h('div', 'lab-col', row), right = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', left, T(tx`Sample games, fortune against time: from fortune \(i\), each step wins \(1\) with probability \(\alpha\).`, tx`試行例（時間に対する資産）：資産 \(i\) から、各ステップで確率 \(\alpha\) で \(1\) 増えます。`));
      const rand = rng(Math.round(a * 1000) * 131 + i0 * 17 + N);
      const games = [];
      for (let k = 0; k < 24; k++) { let x = i0; const path = [[0, x]]; for (let t = 1; t < 4000 && x > 0 && x < N; t++) { x += rand() < a ? 1 : -1; path.push([t, x]); } games.push(path); }
      const TM = Math.max(20, Math.ceil(Math.max(...games.map((g) => g.length)) * 1.08));
      const f = L.fig(left, { x: [0, TM], y: [-0.6, N + 0.6], aspect: 0.62, maxH: 360, xlabel: T('time', '時間'), ticksY: L.ticks(0, N, 5).filter((y) => Number.isInteger(y)).map((y) => [y, String(y)]) });
      f.hline(N, { c: 'c3', dash: false, w: 2 }); f.hline(0, { c: 'c2', dash: false, w: 2 });
      f.text(TM, N, T(tx`goal \(N=${N}\)`, tx`目標 \(N=${N}\)`), { anchor: 'end', dx: -4, dy: -5, small: true, c: 'c3', layer: 'over' });
      f.text(TM, 0, T('ruin', '破産'), { anchor: 'end', dx: -4, dy: 13, small: true, c: 'c2', layer: 'over' });
      L.h('p', 'lab-cap', right, T(tx`Probability \(h_i\) of reaching \(N\) before \(0\).`, tx`\(0\) より先に \(N\) に到達する確率 \(h_i\)。`));
      const g2 = L.fig(right, { x: [0, N], y: [0, 1], aspect: 0.62, maxH: 360, xlabel: T(tx`initial fortune \(i\)`, tx`初期資産 \(i\)`), ylabel: tx`\(h_i\)` });
      g2.line(L.sample(0, N, 200, h), { c: 'c1', w: 2.4 });
      for (let x = 0; x <= N; x++) g2.dot(x, h(x), { c: 'c1', r: 3 });
      g2.dot(i0, h(i0), { c: 'hl', r: 6 });
      g2.text(i0, h(i0), tx`\(h_{${i0}}=${nm(h(i0), 3)}\)`, { dx: 12, dy: 14, anchor: 'start', small: true });
      const wins = games.filter((pth) => pth[pth.length - 1][1] === N).length;
      g2.dot(i0, wins / games.length, { c: 'c4', r: 5, hollow: true });
      g2.handle(i0, 0.04, { c: 'hl', axis: 'x', snap: 1, bounds: [1, Math.min(9, N - 1), 0, 1], label: T('Initial fortune', '初期資産'), onDrag: (x) => ctx.set('fortune', x) });
      ctx.state.anim = L.animator(left, (dt, t) => {
        f.clear('main');
        const shown = Math.min(games.length, Math.floor(t * 4) + 1);
        const head = t * 60;
        for (let k = 0; k < shown; k++) {
          const pth = games[k], lim = k < shown - 1 ? pth.length : Math.min(pth.length, Math.floor(head - (shown - 1) * 15) + 1);
          const part = pth.slice(0, Math.max(1, lim)), end = pth[pth.length - 1][1];
          const done = part.length === pth.length;
          f.line(part, { c: done ? (end === N ? 'c3' : 'c2') : 'ink', w: done ? 1.2 : 1.8, op: done ? 0.5 : 0.9 });
        }
        return shown < games.length || Math.floor(head - (shown - 1) * 15) + 1 < games[games.length - 1].length;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Replay the games', '試行を再生') });
      L.legend(ctx.host, [{ c: 'c3', label: T('reached the goal', '目標に到達') }, { c: 'c2', label: T('ruined', '破産') }, { c: 'c1', label: tx`\(h_i\)` }, { kind: 'dot', c: 'c4', label: T('share of the 24 sample games won', '24回の試行で到達した割合') }]);
      ctx.readout([{ k: tx`\(h_{${i0}}\)`, v: fmt(h(i0), 4), tone: 'key' }, { k: T('sample games won', '試行での到達'), v: `${wins} / ${games.length}` }, { k: T('ruin probability', '破産確率'), v: fmt(1 - h(i0), 4) }, { k: T(tx`expected duration (fair game: \(i(N-i)\))`, tx`期待される継続時間（公平なら \(i(N-i)\)）`), v: fmt(Math.abs(a - 0.5) < 1e-9 ? i0 * (N - i0) : (i0 - N * h(i0)) / (1 - 2 * a), 4) }]);
    },
  };

  /* a transition graph on a few states: curved arrows whose width is the probability, self-loops outside the node */
  function drawGraph(f, pos, P, o = {}) {
    const n = pos.length, R = o.r ?? (() => 0.42), col = o.colour ?? (() => 'c1');
    const cx = pos.reduce((s, p) => s + p[0], 0) / n, cy = pos.reduce((s, p) => s + p[1], 0) / n;
    const head = (tip, u, wpx, c) => {
      const nn = [-u[1], u[0]], h = 0.17 + 0.02 * wpx, hw = 0.08 + 0.012 * wpx;
      f.poly([tip, [tip[0] - h * u[0] + hw * nn[0], tip[1] - h * u[1] + hw * nn[1]], [tip[0] - h * u[0] - hw * nn[0], tip[1] - h * u[1] - hw * nn[1]]], { c, fill: true, fo: 0.9, w: 0 });
      return h;
    };
    const curves = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const p = P[i][j]; if (p <= 1e-12) continue;
      const wpx = 1 + 4 * p, c = o.edge ? o.edge(i, j) : 'muted';
      if (i === j) {
        let dx = pos[i][0] - cx, dy = pos[i][1] - cy; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
        const rr = R(i), rho = 0.3, ctr = [pos[i][0] + dx * (rr + rho * 0.75), pos[i][1] + dy * (rr + rho * 0.75)];
        const th0 = Math.atan2(-dy, -dx);
        const pts = L.seq(37, (k) => { const t = th0 + 0.75 + (2 * Math.PI - 1.5) * k / 36; return [ctr[0] + rho * Math.cos(t), ctr[1] + rho * Math.sin(t)]; });
        f.line(pts.slice(0, -3), { c, w: wpx, op: 0.75 });
        const a = pts[pts.length - 3], b = pts[pts.length - 1], u = [b[0] - a[0], b[1] - a[1]], ul = Math.hypot(...u);
        head(b, [u[0] / ul, u[1] / ul], wpx, c);
        continue;
      }
      const A = pos[i], B = pos[j], d = [B[0] - A[0], B[1] - A[1]], len = Math.hypot(...d), u = [d[0] / len, d[1] / len], nrm = [-u[1], u[0]];
      // bend each arrow just enough to pass clear of every other state (to its right only when no arrow comes back that way)
      const mid = (b) => [(A[0] + B[0]) / 2 + nrm[0] * b * len, (A[1] + B[1]) / 2 + nrm[1] * b * len];
      const clear = (b) => bez(A, mid(b), B, 40).every((q) => pos.every((c, k) => k === i || k === j || Math.hypot(q[0] - c[0], q[1] - c[1]) > R(k) + 0.14));
      const bend = [0.16, 0.5, -0.16, 0.3, -0.3].filter((b) => b > 0 || P[j][i] <= 1e-12).find(clear) ?? 0.16, ctrl = mid(bend), sgn = Math.sign(bend);
      const pts = bez(A, ctrl, B, 50).filter((q) => Math.hypot(q[0] - A[0], q[1] - A[1]) > R(i) + 0.02 && Math.hypot(q[0] - B[0], q[1] - B[1]) > R(j) + 0.02);
      if (pts.length < 3) continue;
      const tip = pts[pts.length - 1], pre = pts[pts.length - 3], uu = [tip[0] - pre[0], tip[1] - pre[1]], ul = Math.hypot(...uu);
      const hl = 0.17 + 0.02 * wpx;
      f.line(pts.filter((q) => Math.hypot(q[0] - tip[0], q[1] - tip[1]) > hl * 0.8), { c, w: wpx, op: 0.75 });
      head(tip, [uu[0] / ul, uu[1] / ul], wpx, c);
      curves.push({ p, sgn, nrm, pts: bez(A, ctrl, B, 20) });
    }
    // each probability sits beside its own arrow, at the first spot clear of the other arrows, states and numbers
    if (o.labels) {
      const put = [];
      for (const c of curves) {
        const room = (q) => Math.min(...curves.filter((k) => k !== c).flatMap((k) => k.pts.map((z) => Math.hypot(z[0] - q[0], z[1] - q[1]) - 0.17)), ...put.map((z) => Math.hypot(z[0] - q[0], z[1] - q[1]) - 0.36), ...pos.map((z, k) => Math.hypot(z[0] - q[0], z[1] - q[1]) - R(k) - 0.2));
        const spots = [10, 9, 11, 8, 12, 7, 13, 6, 14].flatMap((i) => [1, -1].map((s) => [c.pts[i][0] + s * c.sgn * c.nrm[0] * 0.2, c.pts[i][1] + s * c.sgn * c.nrm[1] * 0.2]));
        const q = spots.find((z) => room(z) >= 0) ?? spots.reduce((a, b) => (room(b) > room(a) ? b : a)); put.push(q);
        f.text(q[0], q[1], fmt(c.p, 2), { small: true, c: 'muted', dy: 4 });
      }
    }
    for (let i = 0; i < n; i++) {
      f.circle(pos[i][0], pos[i][1], R(i), { c: col(i), fill: o.fill ? o.fill(i) : true, fo: o.fo ? o.fo(i) : 0.25, w: 2, dash: o.dash ? o.dash(i) : false });
      f.text(pos[i][0], pos[i][1], o.name ? o.name(i) : String(i + 1), { dy: 5, small: !!o.smallNames });
    }
  }

  /* ---------- 4. classification of states ---------- */
  const POS6 = [[1.2, 3.2], [3.6, 3.6], [6.0, 3.2], [6.0, 0.9], [3.6, 0.5], [1.2, 0.9]];
  const POSRING = L.seq(6, (i) => [3.6 + 2.3 * Math.cos(Math.PI / 2 - i * Math.PI / 3), 2.05 + 1.65 * Math.sin(Math.PI / 2 - i * Math.PI / 3)]);
  const POSLINE = L.seq(6, (i) => [1.05 + i * 1.02, 2.05 + (i % 2 ? 0.65 : -0.65)]);
  const CCOL = ['c1', 'c2', 'c3', 'c4', 'muted', 'ink'];
  D['mc-classes'] = {
    render(ctx, v) {
      const k = Math.round(v.chain), eps = v.eps, s0 = Math.round(v.start) - 1;
      const P = preset(k, eps), C = classify(P), pos = k === 1 ? POSRING : k === 2 ? POSLINE : POS6;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T('The transition graph. Each communicating class has its own color; closed (recurrent) classes are filled, transient ones are drawn dashed.', '遷移グラフ。互いに到達可能な類ごとに色を変えています。閉じた（再帰的な）類は塗りつぶし、一時的な類は破線で描いています。'));
      const f = L.fig(c1, { axes: false, x: [-0.2, 7.4], y: [-0.3, 4.85], equal: true, maxH: 340 });
      drawGraph(f, pos, P, { colour: (i) => CCOL[C.cls[i]], edge: (i, j) => (C.cls[i] === C.cls[j] ? CCOL[C.cls[i]] : 'muted'), fo: (i) => (C.closed[C.cls[i]] ? 0.35 : 0.06), dash: (i) => (C.closed[C.cls[i]] ? false : '4 3'), labels: true });
      f.circle(pos[s0][0], pos[s0][1], 0.58, { c: 'hl', w: 2.5 });
      // P(X_n = j) as a heat map: states down, time across
      const NT = 24, rows = [P.map((_, j) => (j === s0 ? 1 : 0))];
      for (let t = 0; t < NT; t++) rows.push(vecMat(rows[t], P));
      L.h('p', 'lab-cap', c2, T(tx`\(P(X_n=j)\) starting from the gold state: darker is more probable.`, tx`金色の状態から出発したときの \(P(X_n=j)\)。濃いほど確率が高いことを表します。`));
      const g = L.fig(c2, { x: [-0.5, NT + 0.5], y: [0.5, 7.1], aspect: 0.7, maxH: 330, xlabel: T(tx`step \(n\)`, tx`ステップ \(n\)`), ylabel: T(tx`state \(j\)`, tx`状態 \(j\)`), ticksY: L.seq(6, (j) => [6 - j, String(j + 1)]), grid: false });
      for (let t = 0; t <= NT; t++) for (let j = 0; j < 6; j++) { const m = rows[t][j]; if (m > 1e-4) g.rect(t - 0.45, 6 - j - 0.45, 0.9, 0.9, { c: CCOL[C.cls[j]], fo: 0.12 + 0.85 * Math.sqrt(m), nostroke: true }); }
      g.hover((x, y) => { const t = Math.round(x), j = 6 - Math.round(y); if (t < 0 || t > NT || j < 0 || j > 5) return null; return { text: `n = ${t}, j = ${j + 1}: ${fmt(rows[t][j], 4)}` }; });
      const names = C.classes.map((c) => `{${c.map((i) => i + 1).join(', ')}}`);
      L.legend(ctx.host, C.classes.map((c, i) => ({ kind: 'fill', c: CCOL[i], label: `${names[i]}: ${C.closed[i] ? T('recurrent', '再帰的') : T('transient', '一時的')}${C.closed[i] || C.period[i] ? T(`, period ${C.period[i] || '·'}`, `、周期 ${C.period[i] || '·'}`) : ''}` })).concat([{ kind: 'dot', c: 'hl', label: T('starting state', '出発する状態') }]));
      const rec = C.classes.filter((_, i) => C.closed[i]).length;
      ctx.readout([
        { k: T('communicating classes', '互いに到達可能な類'), v: names.join('  '), tone: 'key' },
        { k: T('closed classes', '閉じた類'), v: String(rec) },
        { k: T('periods', '周期'), v: C.period.map((p) => p || '·').join(', ') },
        { k: T('irreducible', '既約'), v: C.classes.length === 1 ? T('yes', 'はい') : T('no', 'いいえ'), tone: C.classes.length === 1 ? 'good' : undefined },
      ], C.classes.length === 1 ? (C.period[0] > 1 ? T(tx`Irreducible but periodic: \(P(X_n=j)\) keeps oscillating, so \(P^n\) has no limit although the stationary distribution is unique.`, tx`既約ですが周期的です。\(P(X_n=j)\) は振動し続けるので、定常分布はただ1つなのに \(P^n\) は極限をもちません。`) : T(tx`Irreducible and aperiodic: \(P^n\) converges to the unique stationary distribution from every start.`, tx`既約かつ非周期的なので、\(P^n\) はどの出発点からもただ1つの定常分布に収束します。`))
        : T(tx`Mass leaves the transient classes for good and ends in the closed ones; a closed class of period \(d\) cycles through \(d\) groups of states.`, tx`確率は一時的な類から永久に去り、閉じた類に行き着きます。周期 \(d\) の閉じた類は \(d\) 個の状態の組を順にめぐります。`));
    },
  };

  /* The nearest camera that looks along -dir and keeps every point of pts inside a box of the frame, in normalized
     device coordinates [left, right, bottom, top]; it becomes the Reset view too. With `live` the reader's own
     direction is kept (and nothing moves once the reader has zoomed). */
  const frame = (S, pts, dir, box = [-0.86, 0.86, -0.78, 0.82], live = false) => {
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
    const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cam = S.camera, C = S.controls;
    const cur = [0, 1, 2].map((i) => cam.position.getComponent(i) - C.target.getComponent(i)), zoomed = S._fitD && Math.abs(Math.hypot(...cur) / S._fitD - 1) > 0.01;
    const ty = Math.tan((cam.fov * Math.PI) / 360), tw = (ty * (S.canvas.clientWidth || 5)) / (S.canvas.clientHeight || 4);
    if (S.canvas.clientHeight) { cam.aspect = S.canvas.clientWidth / S.canvas.clientHeight; cam.updateProjectionMatrix(); }
    const fit = (d, keep) => {
      const f = nrm(d.map((x) => -x)), r = nrm(crs(f, [0, 0, 1])), u = crs(r, f), q = pts.map((p) => [dot(p, r), dot(p, u), dot(p, f)]);
      const side = (k, lo, hi, t) => { let A = -Infinity, B = Infinity; for (const p of q) { A = Math.max(A, p[k] - hi * t * p[2]); B = Math.min(B, p[k] - lo * t * p[2]); } return { cz: (B - A) / ((hi - lo) * t), at: (z) => (A + hi * t * z + B + lo * t * z) / 2 }; };
      const X = side(0, box[0], box[1], tw), Y = side(1, box[2], box[3], ty), cz = Math.min(X.cz, Y.cz), cx = X.at(cz), cy = Y.at(cz), zs = q.map((p) => p[2]);
      const mid = (Math.min(...zs) + Math.max(...zs)) / 2, D = mid - cz, at = (z) => [0, 1, 2].map((i) => cx * r[i] + cy * u[i] + z * f[i]);
      C.minDistance = D * 0.35; C.maxDistance = D * 2.4; S._fitD = D; S.look(at(cz), at(mid), keep); cam.updateMatrixWorld();
    };
    const own = live && S._fitD, pos = cam.position.clone(), tgt = C.target.clone();
    fit(dir, true);
    if (own) { if (zoomed) S.look(pos, tgt); else fit(cur, false); }
    for (const t of [400, 1500, 4000]) setTimeout(() => S.invalidate(), t);      // labels are placed before each drawing: draw again once the view has settled
  };
  // the point level with the subject that appears at (nx, ny) of the present view: where a label can stand clear of the figure
  const spot = (S, nx, ny) => {
    const cam = S.camera, t = S.controls.target; cam.updateMatrixWorld(); const d = t.clone().project(cam).z, p = new S.THREE.Vector3(nx, ny, d).unproject(cam); return [p.x, p.y, p.z];
  };

  /* ---------- 5. Polya's theorem: recurrence in 1 and 2 dimensions, transience in 3 (3D) ---------- */
  const FRET = (d) => (d < 3 ? 1 : 1 - 1 / G3inf());
  const LOGT = [[1, '1'], [2, '2'], [5, '5'], [10, '10'], [20, '20'], [50, '50']];
  function polyaPanel(host, st, d, N) {
    host.replaceChildren();
    L.h('p', 'lab-cap', host, T(tx`Expected number of visits to the origin by step \(n\), \(G(n)=\sum_{k\le n}P(S_k=0)\) (log scale), with this walk's own count.`, tx`ステップ \(n\) までの原点への訪問回数の期待値 \(G(n)=\sum_{k\le n}P(S_k=0)\)（対数目盛）と、この歩行での実際の回数。`));
    const g = L.fig(host, { x: [0, N * 1.06], y: [0, Math.log10(60)], aspect: 0.78, maxH: 340, xlabel: T(tx`step \(n\)`, tx`ステップ \(n\)`), ticksY: LOGT.map(([v, s]) => [Math.log10(v), s]) });
    const cs = ['c2', 'c3', 'c1'];
    [1, 2, 3].forEach((dd) => g.line(L.sample(2, N, 160, (n) => [n, Math.log10(Gpartial(dd, Math.floor(n)))]), { c: cs[dd - 1], w: dd === d ? 3 : 1.4, op: dd === d ? 1 : 0.5 }));
    const g3 = G3inf();
    g.hline(Math.log10(g3), { c: 'c1', w: 1.2, dash: '5 4' });
    g.text(N, Math.log10(g3), tx`\(G_3(\infty)=${nm(g3, 4)}\)`, { anchor: 'end', dx: -4, dy: 18, small: true, c: 'c1' });
    const emp = [[0, 0]]; let c = 1; for (const t of st.w.retAt) { emp.push([t, Math.log10(c)]); c++; emp.push([t, Math.log10(c)]); } emp.push([N, Math.log10(c)]);
    g.line(emp, { c: 'hl', w: 2 });
    [1, 2, 3].forEach((dd) => g.text(N, Math.log10(Gpartial(dd, N)), `${dd}D`, { small: true, c: cs[dd - 1], anchor: 'end', dy: -7 }));
  }
  function polyaGeom(d, w, n, sc) {   // lattice walk to scene coordinates: space-time for d = 1, 2
    return (p, t) => (d === 3 ? [p[0] * sc, p[1] * sc, p[2] * sc] : d === 2 ? [p[0] * sc, p[1] * sc, -2 + 4 * t / n] : [p[0] * sc, 0, -2 + 4 * t / n]);
  }
  D['mc-polya'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, d = Math.round(v.dim), N = Math.round(v.steps), seed = Math.round(v.seed);
      st.tgt ||= { 1: [4, 0, 0], 2: [3, 2, 0], 3: [2, 1, 1] };
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null;
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        st.g2 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
      }
      const key = `${d}|${N}|${seed}`;
      if (st.key !== key) { st.w = walk(d, N, seed); st.key = key; }
      const w = st.w, tg = st.tgt[d];
      let maxa = 4; for (const p of w.pts) maxa = Math.max(maxa, Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[2]));
      maxa = Math.max(maxa, Math.abs(tg[0]) + 1, Math.abs(tg[1]) + 1, Math.abs(tg[2]) + 1);
      st.sc = 2 / maxa; st.geo = polyaGeom(d, w, N, st.sc); st.maxa = maxa;
      let hit = -1; for (let t = 0; t <= N; t++) { const p = w.pts[t]; if (p[0] === tg[0] && p[1] === tg[1] && p[2] === tg[2]) { hit = t; break; } }
      st.hit = hit;
      L.setText(st.cap1, d === 3 ? T('The walk in three dimensions, colored from blue at the start to green at the end. Gold beads mark returns to the origin; drag the orange target site.', '3次元の歩行で、出発時の青から終わりの緑へと色を変えています。金色の玉は原点への帰還です。橙色の目標の格子点をドラッグできます。')
        : T(`The ${d === 1 ? 'line' : 'plane'} walk drawn in space-time: ${d === 1 ? 'position across' : 'the lattice plane across'}, time upward. Gold beads are returns to the origin (on the dark vertical line); drag the orange target site at the bottom.`, `${d === 1 ? '直線' : '平面'}上の歩行を時空図として描いています。横が${d === 1 ? '位置' : '格子平面'}、上向きが時間です。金色の玉は原点（濃い縦線）への帰還です。下の橙色の目標の格子点をドラッグできます。`));
      polyaPanel(st.g2, st, d, N);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c2', label: '1D' }, { c: 'c3', label: '2D' }, { c: 'c1', label: '3D' }, { c: 'hl', label: T('visits to the origin in this walk, counting time 0', 'この歩行での原点への訪問（時刻 0 を含む）') }]);
      ctx.readout([
        { k: T('returns to the origin in this walk', 'この歩行での原点への帰還'), v: String(w.returns), tone: 'key' },
        { k: T(tx`expected visits \(G(${N})\)`, tx`訪問回数の期待値 \(G(${N})\)`), v: fmt(Gpartial(d, N), 4) },
        { k: T('probability of ever returning', 'いつか戻る確率'), v: d < 3 ? '1' : fmt(FRET(3), 4), tone: d < 3 ? 'good' : 'warn' },
        { k: T(tx`first visit to the target \((${tg.slice(0, d).join(', ')})\)`, tx`目標 \((${tg.slice(0, d).join(', ')})\) への初訪問`), v: hit >= 0 ? T(`step ${hit}`, `ステップ ${hit}`) : T(`not within ${N} steps`, `${N} ステップ以内ではなし`) },
      ], d < 3 ? T(tx`Recurrent: \(G(n)\to\infty\), so the walk returns infinitely often, though in 2D only logarithmically often, \(G(n)\approx\frac1\pi\ln n\).`, tx`再帰的です。\(G(n)\to\infty\) なので歩行は無限回戻ります。ただし2次元では対数的にしか戻らず、\(G(n)\approx\frac1\pi\ln n\) です。`)
        : T(tx`Transient: \(G(\infty)=1.5164\) is finite, so the walk returns only with probability \(1-1/G(\infty)\approx0.3405\) and then drifts away for good.`, tx`一時的です。\(G(\infty)=1.5164\) は有限なので、歩行が戻る確率は \(1-1/G(\infty)\approx0.3405\) だけで、その後は永久に離れていきます。`));
      const DUR = 6;
      const drawAt = (u) => {
        const k = Math.max(1, Math.round(L.clamp(u, 0, 1) * N)), geo = st.geo;
        if (st.S && !st.flat) {
          const S = st.S;
          if (st.pk !== `${key}|${st.sc}`) { st.pk = `${key}|${st.sc}`; st.path.lay(w.pts.map((p, t) => geo(p, t)), st.sc); }
          st.path.count = k;
          st.rets.update(w.retAt.filter((t) => t <= k).map((t) => geo([0, 0, 0], t)));
          st.head.at(geo(w.pts[k], k));
          S.invalidate();
        } else if (st.flatFig) {
          const f = st.flatFig; f.clear('over');
          const pr = (p, t) => (d === 1 ? [t, p[0]] : [p[0], p[1]]);
          f.line(w.pts.slice(0, k + 1).map((p, t) => pr(p, t)), { c: 'c1', w: 1, op: 0.7, layer: 'over' });
          w.retAt.filter((t) => t <= k).forEach((t) => { const q = pr([0, 0, 0], t); f.dot(q[0], q[1], { c: 'hl', r: 3.5 }); });
        }
      };
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { const u = Math.min(1, t / DUR); drawAt(u); lab.textContent = u < 1 ? T(`step ${Math.round(u * st.w.pts.length - 1)}`, `ステップ ${Math.round(u * st.w.pts.length - 1)}`) : ''; return t < DUR; }, { autoplay: false, once: true, duration: DUR, initialT: DUR, playLabel: T('Play the walk', '歩行を再生') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 470, camera: [4.2, -4.9, 2.9], target: [0, 0, 0], fov: 32,
        init(S) {
          st.flat = false; st.S = S; st.fk = null; st.pk = null;
          // the walk: one instanced rod per step, laid out once per walk; playing it only changes how many are drawn
          const TH = S.THREE, rod = new TH.CylinderGeometry(1, 1, 1, 7).rotateX(Math.PI / 2), bb = new TH.Box3(new TH.Vector3(-1, -1, -1), new TH.Vector3(1, 1, 1));
          rod.computeBoundingBox = () => { rod.boundingBox = bb.clone(); };
          st.path = new TH.InstancedMesh(rod, S.mat(new TH.Color(1, 1, 1), { rough: 0.45, coat: 0.25 }), 4000); st.path.frustumCulled = false; st.path.castShadow = true; S.add(st.path);
          st.path.lay = (P, sc) => {
            const M = new TH.Matrix4(), q = new TH.Quaternion(), z = new TH.Vector3(0, 0, 1), d3 = new TH.Vector3(), c = new TH.Vector3(), n = P.length - 1, r = L.clamp(0.15 * sc, 0.0085, 0.022);
            bb.makeEmpty();
            for (let t = 0; t < n; t++) {
              const a = P[t], b = P[t + 1]; d3.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = d3.length(); c.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); bb.expandByPoint(c);
              M.compose(c, q.setFromUnitVectors(z, d3.normalize()), new TH.Vector3(r, r, len + 1.6 * r)); st.path.setMatrixAt(t, M); st.path.setColorAt(t, S.cmap.seq(0.05 + 0.6 * t / n));
            }
            st.path.instanceMatrix.needsUpdate = true; st.path.instanceColor.needsUpdate = true;
          };
          st.rets = S.points([], { c: 'hl', r: 0.05, max: 400 });
          st.head = S.sphere([0, 0, 0], 0.07, { c: 'c3' });
          st.axis = S.polyline([[0, 0, -2], [0, 0, 2]], { c: 'ink', opacity: 0.8, w: 2.2 });
          st.origin = S.sphere([0, 0, 0], 0.07, { c: 'ink' });
          st.lo = S.label(T('origin', '原点'), [0, 0, 0], { small: true, align: 'end', to: [0, 0, 0] });
          st.lt = S.label(T('target', '目標'), [0, 0, 0], { small: true, c: 'c2', to: [0, 0, 0] });
          st.le = S.label('', [0, 0, 0], { small: true, c: 'c3', align: 'middle', to: [0, 0, 0] });
          st.floor = S.floor({ size: 2.2, n: 11, z: -2.3 });
          st.tline = S.polyline([[0, 0, -2], [0, 0, 2]], { c: 'c2', opacity: 0.55, w: 1.4 });
          st.th = S.handle([0, 0, -2], { c: 'c2', r: 0.08, facing: false, plane: [[0, 0, 1], [0, 0, -2]], bounds: [-2.2, 2.2, -2.2, 2.2], onDrag: (q) => {
            const dd = st.dim, sc = st.sc, m = Math.floor(st.maxa) - 1;
            const snap = (x) => L.clamp(Math.round(x / sc), -m, m);
            const t3 = st.tgt[dd];
            if (dd === 1) st.tgt[1] = [snap(q.x), 0, 0];
            else if (dd === 2) st.tgt[2] = [snap(q.x), snap(q.y), 0];
            else st.tgt[3] = [snap(q.x), snap(q.y), snap(q.z)];
            if (st.tgt[dd].join() !== t3.join()) ctx.redraw();
            return st.geo(st.tgt[dd], 0);
          } });
        },
        update(S) {
          const dd = d, geo = st.geo, tgt = st.tgt[dd];
          st.dim = dd;
          st.axis.visible = dd < 3; st.origin.visible = dd === 3;
          st.floor.visible = dd < 3;
          const base = geo(tgt, 0), org = dd === 3 ? [0, 0, 0] : [0, 0, -2];
          const fk = `${key}|${st.sc}`;
          if (st.fk !== fk) {
            const P = w.pts.filter((_, t) => t % 8 === 0).map((p, i) => geo(p, i * 8)); P.push(geo(w.pts[N], N), org, base);
            if (dd < 3) for (const x of [-2.2, 2.2]) for (const y of [-2.2, 2.2]) P.push([x, y, -2.3]);
            frame(S, P, dd === 3 ? [4.2, -4.9, 2.6] : dd === 2 ? [4.2, -4.9, 2.1] : [1.6, -5.6, 1.5], [-0.84, 0.84, -0.78, 0.8], st.fk?.[0] === fk[0]); st.fk = fk;
          }
          const beside = (it, q, dx, dy) => { const n = new S.THREE.Vector3(...q).project(S.camera); it.set(spot(S, L.clamp(n.x + dx, -0.9, 0.9), L.clamp(n.y + dy, -0.9, 0.9))).point(q); };
          S.camera.updateMatrixWorld();
          beside(st.lo, org, -0.2, 0.1); beside(st.lt, base, 0.2, dd === 3 ? -0.16 : -0.1); beside(st.le, geo(w.pts[N], N), 0.12, 0.13); st.le.set(null, T(`step ${N}`, `ステップ ${N}`));
          st.tline.visible = dd < 3;
          if (dd < 3) st.tline.update([geo(tgt, 0), geo(tgt, N)]);
          st.th.setPlane(dd === 3 ? [0, 0, 1] : [0, 0, 1], dd === 3 ? base : [0, 0, -2]);
          st.th.userData.handle.facing = dd === 3;
          st.th.at(base);
          st.anim?.redraw();
          S.invalidate();
        },
        fallback(c2, vv) {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, d === 1 ? T('Position against time.', '時間に対する位置。') : T(tx`The walk projected on the \((x,y)\) plane.`, tx`\((x,y)\) 平面へ射影した歩行。`));
          const m = st.maxa;
          st.flatFig = d === 1 ? L.fig(st.v3, { x: [0, N], y: [-m, m], aspect: 0.7, maxH: 400, xlabel: 'n', ylabel: tx`\(S_n\)` }) : L.fig(st.v3, { x: [-m, m], y: [-m, m], equal: true, maxH: 400, xlabel: 'x', ylabel: 'y' });
          void vv;
          st.anim?.redraw();
        },
      });
      st.anim?.redraw();
    },
  };

  /* ---------- 6. ergodic theorem, mixing time and PageRank ---------- */
  const POSWEB = [[1.0, 3.3], [3.6, 3.8], [3.2, 1.9], [0.9, 0.7], [3.6, 0.3], [6.0, 1.3]];
  const PAGE = ['A', 'B', 'C', 'D', 'E', 'F'];
  D['mc-pagerank'] = {
    render(ctx, v) {
      const st = ctx.state, alpha = v.alpha, n = Math.round(v.steps), s0 = Math.round(v.start) - 1;
      const G = google(alpha), pi = stationary(G);
      if (st.mixA !== alpha) { st.mix = mixing(G, pi, 0.25, 40); st.mixA = alpha; st.freq = surf(G, 20000, 7, 0); }
      const mu = [P0(s0)]; for (let k = 0; k < 40; k++) mu.push(vecMat(mu[k], G));
      const dn = mu.map((m) => tv(m, pi));
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Six linked pages; page \(F\) links nowhere. A surfer follows a random link with probability \(\alpha\) and otherwise jumps to a random page. Disc area: \(P(X_n=j)\) from the gold start; dashed ring: PageRank \(\pi_j\).`, tx`互いにリンクした6つのページで、ページ \(F\) はどこにもリンクしていません。閲覧者は確率 \(\alpha\) でリンクをランダムにたどり、それ以外はランダムなページへ跳びます。円の面積は金色の出発点からの \(P(X_n=j)\)、破線の輪はページランク \(\pi_j\) です。`));
      const f = L.fig(c1, { axes: false, x: [-0.2, 7.2], y: [-0.5, 4.7], equal: true, maxH: 330 });
      const rad = (m) => 0.16 + 0.95 * Math.sqrt(m);
      const S = LINKS.map((out, i) => PAGE.map((_, j) => (out.includes(j) ? 1 / out.length : 0)));
      drawGraph(f, POSWEB, S, { r: (i) => Math.max(rad(mu[n][i]), 0.3), colour: (i) => (i === s0 ? 'hl' : 'c1'), fo: () => 0.3, name: (i) => PAGE[i] });
      POSWEB.forEach((p, i) => f.circle(p[0], p[1], rad(pi[i]), { c: 'c2', w: 1.6, dash: '4 3' }));
      L.h('p', 'lab-cap', c2, T(tx`Total variation distance to \(\pi\) from the gold start (log scale), the bound \(\alpha^n\), and the worst start. Drag the gold handle to choose \(n\).`, tx`金色の出発点からの \(\pi\) までの全変動距離（対数目盛）、上界 \(\alpha^n\)、最悪の出発点。金色のハンドルで \(n\) を選びます。`));
      const ylo = -6, lg = (x) => Math.max(ylo, Math.log10(Math.max(x, 1e-9)));
      const g = L.fig(c2, { x: [0, 40], y: [ylo, 0.2], aspect: 0.55, maxH: 240, xlabel: T(tx`step \(n\)`, tx`ステップ \(n\)`), ticksY: [[0, '1'], [-2, '0.01'], [-4, '10⁻⁴'], [-6, '10⁻⁶']] });
      g.line(L.seq(41, (k) => [k, lg(alpha ** k)]), { c: 'muted', w: 1.4, dash: '5 4' });
      g.line(st.mix.d.map((x, k) => [k, lg(x)]), { c: 'c2', w: 1.6, op: 0.8 });
      g.line(dn.map((x, k) => [k, lg(x)]), { c: 'c1', w: 2.4 });
      g.hline(lg(0.25), { c: 'c3', w: 1, dash: '2 3' });
      if (st.mix.tmix >= 0) { g.vline(st.mix.tmix, { c: 'c3', w: 1.2, dash: '2 3' }); const near = n > st.mix.tmix && n - st.mix.tmix < 7; g.text(near ? n : st.mix.tmix, -4.75, tx`\(t_{\rm mix}=${st.mix.tmix}\)`, { small: true, c: 'c3', anchor: 'start', dx: near ? 14 : 6 }); }
      g.vline(n, { c: 'hl', w: 1.6 });
      g.dot(n, lg(dn[n]), { c: 'hl', r: 5 });
      g.handle(n, ylo + 0.35, { c: 'hl', axis: 'x', snap: 1, bounds: [0, 40, ylo, 0], label: T('Step n', 'ステップ n'), onDrag: (x) => ctx.set('steps', x) });
      L.h('p', 'lab-cap', c2, T('Ergodic theorem: the share of time one surfer spends on each page in 20 000 steps, against PageRank.', 'エルゴード定理：1人の閲覧者が 20 000 ステップの間に各ページで過ごす時間の割合と、ページランクの比較。'));
      const b = L.fig(c2, { x: [-0.6, 5.6], y: [0, 0.45], aspect: 0.4, maxH: 170, ticksX: PAGE.map((p, i) => [i, p]), ticksY: [[0, '0'], [0.2, '0.2'], [0.4, '0.4']] });
      pi.forEach((p, i) => { b.rect(i - 0.32, 0, 0.64, p, { c: 'c2', fo: 0.35, nostroke: true }); b.dot(i, st.freq[i], { c: 'c1', r: 4.5 }); });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(\|\mu_n-\pi\|_{TV}\) from the start, and the surfer's time shares`, tx`出発点からの \(\|\mu_n-\pi\|_{TV}\) と、閲覧者の時間の割合`) }, { c: 'c2', label: T('worst start; PageRank', '最悪の出発点・ページランク') }, { c: 'muted', dash: true, label: tx`\(\alpha^n\)` }]);
      const order = pi.map((p, i) => [p, i]).sort((a, c) => c[0] - a[0]);
      ctx.readout([
        { k: T('PageRank', 'ページランク'), v: order.map(([p, i]) => `${PAGE[i]} ${fmt(p, 3)}`).join(' · '), tone: 'key' },
        { k: tx`\(\|\mu_{${n}}-\pi\|_{TV}\)`, v: fmt(dn[n], 4) },
        { k: T(tx`mixing time \(t_{\rm mix}(1/4)\)`, tx`混合時間 \(t_{\rm mix}(1/4)\)`), v: st.mix.tmix >= 0 ? String(st.mix.tmix) : '> 40' },
        { k: T(tx`bound \(|\lambda_2|\le\alpha\)`, tx`上界 \(|\lambda_2|\le\alpha\)`), v: fmt(alpha, 2) },
      ], T(tx`The jump with probability \(1-\alpha\) makes the chain irreducible and aperiodic, and every step shrinks the distance to \(\pi\) by at least the factor \(\alpha\).`, tx`確率 \(1-\alpha\) の跳躍によって連鎖は既約かつ非周期的になり、各ステップで \(\pi\) までの距離は少なくとも \(\alpha\) 倍に縮みます。`));
    },
  };
  function P0(s) { return PAGE.map((_, j) => (j === s ? 1 : 0)); }
})();
