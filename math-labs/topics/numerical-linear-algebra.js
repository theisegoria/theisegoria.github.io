'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rad = (d) => (d * PI) / 180, deg = (r) => (r * 180) / PI;

  /* ---------------- models (no DOM) ---------------- */
  // t-digit decimal arithmetic: round to t significant digits after every operation
  const fl = (x, t) => (x === 0 || !Number.isFinite(x) ? x : Number(x.toPrecision(t)));
  const exact2 = (e) => [1 / (1 - e), (1 - 2 * e) / (1 - e)];
  // solve [[e,1],[1,1]] x = [1,2] in t digits. method 0: no pivoting, 1: partial pivoting, 2: one Givens rotation (QR)
  function solve2(e, t, method) {
    const f = (x) => fl(x, t);
    if (method === 0) {
      const l = f(1 / e), u22 = f(1 - f(l * 1)), y2 = f(2 - f(l * 1)), x2 = f(y2 / u22), x1 = f(f(1 - x2) / e);
      return { x: [x1, x2], l, U: [e, 1, u22], growth: Math.max(Math.abs(e), 1, Math.abs(u22)) / 1 };
    }
    if (method === 1) {
      const l = f(e / 1), u22 = f(1 - f(l * 1)), y2 = f(1 - f(l * 2)), x2 = f(y2 / u22), x1 = f(f(2 - x2) / 1);
      return { x: [x1, x2], l, U: [1, 1, u22], growth: Math.max(1, Math.abs(u22)) / 1 };
    }
    const r = f(Math.sqrt(f(f(e * e) + 1))), c = f(e / r), s = f(1 / r);
    const r12 = f(f(c * 1) + f(s * 1)), r22 = f(f(-s * 1) + f(c * 1));
    const q1 = f(f(c * 1) + f(s * 2)), q2 = f(f(-s * 1) + f(c * 2));
    const x2 = f(q2 / r22), x1 = f(f(q1 - f(r12 * x2)) / r);
    return { x: [x1, x2], l: null, U: [r, r12, r22], growth: Math.max(Math.abs(r), Math.abs(r12), Math.abs(r22)) / 1 };
  }
  const relErr = (x, ex) => Math.max(Math.abs(x[0] - ex[0]), Math.abs(x[1] - ex[1])) / Math.max(Math.abs(ex[0]), Math.abs(ex[1]));
  const unitRound = (t) => 0.5 * Math.pow(10, 1 - t);

  // 2 x 2 matrix with singular values 1 and 1/kappa: A = U diag(1, 1/k) V^T, U = rot(th), V = rot(th + PHI)
  const PHI = rad(-35);
  const rot = (a) => [[Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]];
  const mv = (M, x) => [M[0][0] * x[0] + M[0][1] * x[1], M[1][0] * x[0] + M[1][1] * x[1]];
  const mT = (M) => [[M[0][0], M[1][0]], [M[0][1], M[1][1]]];
  function cond2(kappa, th) {
    const U = rot(th), V = rot(th + PHI), s = [1, 1 / kappa];
    const A = [[0, 0], [0, 0]];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) A[i][j] = U[i][0] * s[0] * V[j][0] + U[i][1] * s[1] * V[j][1];
    const solve = (b) => { const c = mv(mT(U), b); return mv(V, [c[0] / s[0], c[1] / s[1]]); };
    return { A, U, V, s, kappa, solve, u1: [U[0][0], U[1][0]], u2: [U[0][1], U[1][1]], v1: [V[0][0], V[1][0]], v2: [V[0][1], V[1][1]] };
  }
  const nrm = (x) => Math.hypot(...x);
  function amplification(C, b, db) { const x = C.solve(b), dx = C.solve(db); return (nrm(dx) / nrm(x)) / (nrm(db) / nrm(b)); }
  // singular values of a general 2 x 2 matrix
  function svals(A) {
    const a = A[0][0], b = A[0][1], c = A[1][0], d = A[1][1], s = a * a + b * b + c * c + d * d, det = Math.abs(a * d - b * c);
    const q = Math.sqrt(Math.max(0, s * s - 4 * det * det));
    return [Math.sqrt((s + q) / 2), Math.sqrt(Math.max(0, (s - q) / 2))];
  }

  // dense symmetric matrices as arrays of rows
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const matvec = (A, x) => (A.diag ? x.map((v, i) => A.diag[i] * v) : A.map((row) => dot(row, x)));
  const anorm = (A, e) => Math.sqrt(Math.max(0, dot(e, matvec(A, e))));
  // conjugate gradients and steepest descent for A x = b from x0; returns iterates and A-norm errors relative to e0
  function cg(A, b, x0, kmax, xs) {
    let x = x0.slice(), r = b.map((v, i) => v - matvec(A, x)[i]), p = r.slice(), rr = dot(r, r);
    const xsol = xs, e0 = anorm(A, x.map((v, i) => v - xsol[i])) || 1, X = [x.slice()], E = [1];
    for (let k = 0; k < kmax; k++) {
      if (rr < 1e-300) break;
      const Ap = matvec(A, p), a = rr / dot(p, Ap);
      x = x.map((v, i) => v + a * p[i]); r = r.map((v, i) => v - a * Ap[i]);
      const rr2 = dot(r, r), beta = rr2 / rr; p = r.map((v, i) => v + beta * p[i]); rr = rr2;
      X.push(x.slice()); E.push(anorm(A, x.map((v, i) => v - xsol[i])) / e0);
    }
    return { X, E };
  }
  function sd(A, b, x0, kmax, xs) {
    let x = x0.slice();
    const xsol = xs, e0 = anorm(A, x.map((v, i) => v - xsol[i])) || 1, X = [x.slice()], E = [1];
    for (let k = 0; k < kmax; k++) {
      const r = b.map((v, i) => v - matvec(A, x)[i]), rr = dot(r, r);
      if (rr < 1e-300) break;
      const a = rr / dot(r, matvec(A, r));
      x = x.map((v, i) => v + a * r[i]);
      X.push(x.slice()); E.push(anorm(A, x.map((v, i) => v - xsol[i])) / e0);
    }
    return { X, E };
  }
  const boundCG = (kappa, k) => 2 * Math.pow((Math.sqrt(kappa) - 1) / (Math.sqrt(kappa) + 1), k);
  const boundSD = (kappa, k) => Math.pow((kappa - 1) / (kappa + 1), k);
  // the 3 x 3 problem of the scene: eigenvalues 1, sqrt(kappa), kappa in a fixed rotated frame; solution at the origin
  function rotQ() {
    const a = rad(35), b = rad(50), c = rad(-20);
    const Rz = (t) => [[Math.cos(t), -Math.sin(t), 0], [Math.sin(t), Math.cos(t), 0], [0, 0, 1]];
    const Rx = (t) => [[1, 0, 0], [0, Math.cos(t), -Math.sin(t)], [0, Math.sin(t), Math.cos(t)]];
    const mm = (P, Q) => P.map((row) => [0, 1, 2].map((j) => row[0] * Q[0][j] + row[1] * Q[1][j] + row[2] * Q[2][j]));
    return mm(mm(Rz(a), Rx(b)), Rz(c));
  }
  const Q3 = rotQ();
  function problem3(kappa) {
    const lam = [1, Math.sqrt(kappa), kappa], A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) A[i][j] += Q3[i][k] * lam[k] * Q3[j][k];
    const axes = [0, 1, 2].map((k) => [Q3[0][k], Q3[1][k], Q3[2][k]]);
    return { A, lam, axes, R0: 2 };
  }
  // a point on the level surface x^T A x = R0^2 from longitude/latitude in the eigen frame
  function onLevel(P, az, el) {
    const s = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)], x = [0, 0, 0];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) x[i] += P.axes[k][i] * (P.R0 * s[k]) / Math.sqrt(P.lam[k]);
    return x;
  }
  function levelAngles(P, x) {
    const s = P.axes.map((q, k) => (dot(q, x) * Math.sqrt(P.lam[k])) / P.R0), m = Math.hypot(...s) || 1;
    return [Math.atan2(s[1], s[0]), Math.asin(clamp(s[2] / m, -1, 1))];
  }
  // the large comparison problem: diagonal, n eigenvalues spread evenly over [1, kappa], e0 = all ones
  function bigProblem(kappa, n = 200) {
    const diag = Array.from({ length: n }, (_, i) => 1 + ((kappa - 1) * i) / (n - 1)), A = { diag };
    const xs = new Array(n).fill(0), x0 = new Array(n).fill(1), b = new Array(n).fill(0);
    return { A, b, x0, xs };
  }
  const M = { fl, exact2, solve2, relErr, unitRound, cond2, amplification, svals, nrm, cg, sd, boundCG, boundSD, problem3, onLevel, levelAngles, bigProblem, anorm, matvec, dot, Q3 };
  (window.LabModels = window.LabModels || {})['numerical-linear-algebra'] = M;

  /* ================= 1. pivoting ================= */
  const METH = [
    { c: 'c2', en: 'no pivoting', ja: 'ピボット選択なし' },
    { c: 'c1', en: 'partial pivoting', ja: '部分ピボット選択' },
    { c: 'c3', en: tx`rotation, \(A=QR\)`, ja: tx`回転、\(A=QR\)` },
  ];
  D['nla-pivot'] = {
    render(ctx, v) {
      const t = Math.round(v.t), le = v.le, e = Math.pow(10, le), ex = exact2(e), u = unitRound(t);
      const S = [0, 1, 2].map((m) => solve2(e, t, m)), err = S.map((s) => relErr(s.x, ex));
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The two equations \(\varepsilon x_1+x_2=1\) and \(x_1+x_2=2\) as lines in the \((x_1,x_2)\) plane. They cross at a healthy angle near \((1,1)\): the problem is well conditioned. The dots are the solutions computed in \(t\)-digit arithmetic by the three methods.`, tx`2 つの方程式 \(\varepsilon x_1+x_2=1\) と \(x_1+x_2=2\) を \((x_1,x_2)\) 平面の直線として描いています。2 本は \((1,1)\) の近くで十分な角度で交わっていて、問題の条件は良好です。点は、3 つの方法で \(t\) 桁の演算により計算した解です。`));
      const f = L.fig(c1, { x: [-0.6, 2.6], y: [-0.4, 2.2], equal: true, maxH: 400, xlabel: tx`\(x_1\)`, ylabel: tx`\(x_2\)` });
      f.line(L.sample(-0.6, 2.6, 2, (x) => [x, 1 - e * x]), { c: 'c4', w: 2.2 });
      f.line(L.sample(-0.6, 2.6, 2, (x) => [x, 2 - x]), { c: 'muted', w: 2.2 });
      f.text(-0.5, 1 - e * -0.5, tx`\(\varepsilon x_1+x_2=1\)`, { small: true, anchor: 'start', dy: -8, c: 'c4', layer: 'main' });
      f.text(0.12, 1.88, tx`\(x_1+x_2=2\)`, { small: true, anchor: 'start', dx: 10, dy: -2, c: 'muted', layer: 'main' });
      f.dot(ex[0], ex[1], { c: 'ink', r: 9, hollow: true });
      const rs = [7.5, 5.5, 3.2];
      [0, 1, 2].forEach((m) => { const x = S[m].x, cx = clamp(x[0], -0.55, 2.55), cy = clamp(x[1], -0.35, 2.15); f.dot(cx, cy, { c: METH[m].c, r: rs[m] }); });
      if (err[0] > 0.05) f.text(clamp(S[0].x[0], -0.55, 2.55), clamp(S[0].x[1], -0.35, 2.15), T('no pivoting', 'ピボットなし'), { small: true, anchor: 'start', dx: 10, dy: 18, c: 'c2', layer: 'main' });

      L.h('p', 'lab-cap', c2, T(tx`Relative error of the computed solution against \(\varepsilon\), both on logarithmic scales, for \(t=${t}\) digits. The dotted line is the unit roundoff \(u\), the dashed line \(u/\varepsilon\). Drag the gold point along the axis to choose \(\varepsilon\).`, tx`計算した解の相対誤差を \(\varepsilon\) に対して、両対数で \(t=${t}\) 桁の場合について描いています。点線は単位丸め誤差 \(u\)、破線は \(u/\varepsilon\) です。金色の点を軸に沿ってドラッグして \(\varepsilon\) を選んでください。`));
      const Y0 = -14, Y1 = 1;
      const g = L.fig(c2, { x: [-12, -0.5], y: [Y0, Y1], aspect: 0.72, maxH: 380, xlabel: tx`\(\log_{10}\varepsilon\)`, ylabel: T(tx`\(\log_{10}\) relative error`, tx`相対誤差の \(\log_{10}\)`) });
      const lu = Math.log10(u);
      g.hline(lu, { c: 'muted', w: 1.4, dash: '2 4' });
      g.line(L.sample(-12, -0.5, 2, (x) => [x, clamp(lu - x, Y0, Y1 + 3)]), { c: 'muted', w: 1.4, dash: '6 4' });
      const curve = (m) => L.sample(-12, -0.5, 230, (x) => { const ee = Math.pow(10, x), r = relErr(solve2(ee, t, m).x, exact2(ee)); return [x, r > 0 ? clamp(Math.log10(r), Y0, Y1) : Y0]; });
      g.line(curve(1), { c: 'c1', w: 2.4 });
      g.line(curve(2), { c: 'c3', w: 2.2, dash: '5 3' });
      g.line(curve(0), { c: 'c2', w: 2.6 });
      g.vline(le, { c: 'hl', w: 1.6 });
      [0, 1, 2].forEach((m) => g.dot(le, err[m] > 0 ? clamp(Math.log10(err[m]), Y0, Y1) : Y0, { c: METH[m].c, r: 4.5 }));
      g.text(-11.8, lu, tx`\(u\)`, { small: true, anchor: 'start', dy: -6, c: 'muted', layer: 'main' });
      g.handle(le, Y0 + 0.6, { c: 'hl', axis: 'x', bounds: [-12, -0.5, Y0 + 0.6, Y0 + 0.6], label: tx`\(\varepsilon\)`, onDrag: (x) => ctx.set('le', clamp(Math.round(x * 10) / 10, -12, -0.5)) });
      L.legend(ctx.host, [...METH.map((m) => ({ c: m.c, label: T(m.en, m.ja), dash: m.c === 'c3' })), { c: 'ink', kind: 'dot', label: T('exact solution', '厳密解') }, { c: 'muted', dash: true, label: T(tx`\(u\) and \(u/\varepsilon\)`, tx`\(u\) と \(u/\varepsilon\)`) }]);
      const sx = (x) => tx`\((${fmt(x[0], t > 6 ? 6 : t)},\ ${fmt(x[1], t > 6 ? 6 : t)})\)`;
      const pe = (r) => (r > 0 ? tx`\(${fmt(r, 2)}\)` : '0');
      ctx.readout([
        { k: T(tx`multiplier \(\ell_{21}\) without pivoting`, tx`ピボットなしの乗数 \(\ell_{21}\)`), v: tx`\(${fmt(S[0].l, 4)}\)` },
        { k: T(tx`computed \(u_{22}\) without pivoting`, tx`ピボットなしで計算した \(u_{22}\)`), v: tx`\(${fmt(S[0].U[2], 4)}\)` },
        { k: T(tx`growth factor \(\rho\): none, partial, rotation`, tx`成長因子 \(\rho\)：なし、部分、回転`), v: tx`\(${fmt(S[0].growth, 3)},\ ${fmt(S[1].growth, 3)},\ ${fmt(S[2].growth, 3)}\)`, tone: S[0].growth > 100 ? 'warn' : 'key' },
        { k: T('computed x, no pivoting', '計算した x（ピボットなし）'), v: sx(S[0].x), tone: err[0] > 1e3 * u ? 'warn' : 'good' },
        { k: T('computed x, partial pivoting', '計算した x（部分ピボット選択）'), v: sx(S[1].x), tone: 'good' },
        { k: T('relative errors: none, partial, rotation', '相対誤差：なし、部分、回転'), v: tx`${pe(err[0])},\ ${pe(err[1])},\ ${pe(err[2])}` },
        { k: T(tx`unit roundoff \(u=\tfrac12 10^{1-t}\)`, tx`単位丸め誤差 \(u=\tfrac12 10^{1-t}\)`), v: tx`\(${fmt(u, 2)}\)` },
      ], err[0] >= 0.5
        ? T(tx`Without pivoting the multiplier \(1/\varepsilon\) swamps the data: \(1-1/\varepsilon\) and \(2-1/\varepsilon\) round to the same number, \(x_2=1\) exactly, and \(x_1=(1-x_2)/\varepsilon\) is lost completely. The pivoted and orthogonal solutions are accurate to about \(u\).`, tx`ピボット選択なしでは乗数 \(1/\varepsilon\) がデータを押し流します。\(1-1/\varepsilon\) と \(2-1/\varepsilon\) は同じ数に丸められ、\(x_2=1\) がちょうど求まり、\(x_1=(1-x_2)/\varepsilon\) は完全に失われます。ピボット選択した解と直交変換による解は、およそ \(u\) の精度で正確です。`)
        : T(tx`The error without pivoting is about \(u/\varepsilon\): the growth factor \(\rho\approx1/\varepsilon\) multiplies the rounding errors. Make \(\varepsilon\) smaller than \(10^{-t}\) to watch the answer collapse.`, tx`ピボット選択なしの誤差はおよそ \(u/\varepsilon\) です。成長因子 \(\rho\approx1/\varepsilon\) が丸め誤差を増幅します。\(\varepsilon\) を \(10^{-t}\) より小さくすると、答えが崩れるのが見えます。`));
    },
  };

  /* ================= 2. conditioning ================= */
  const ellipse = (c, a, b, n = 160) => L.sample(0, 2 * PI, n, (s) => [c[0] + a[0] * Math.cos(s) + b[0] * Math.sin(s), c[1] + a[1] * Math.cos(s) + b[1] * Math.sin(s)]);
  D['nla-condition'] = {
    render(ctx, v) {
      const kappa = Math.pow(10, v.lk), C = cond2(kappa, rad(v.th)), ba = rad(v.bang), da = rad(v.dang), r = v.r;
      const b = [Math.cos(ba), Math.sin(ba)], db = [r * Math.cos(da), r * Math.sin(da)];
      const x = C.solve(b), dx = C.solve(db), amp = amplification(C, b, db);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Data space. \(A\) maps the unit circle (dashed) onto the violet ellipse with semi-axes \(\sigma_1\mathbf u_1\) and \(\sigma_2\mathbf u_2\). Drag the blue point to choose \(b\) and the gold point to choose \(\delta b\) on the orange circle of radius \(r\|b\|\).`, tx`データの空間です。\(A\) は単位円（破線）を、半軸 \(\sigma_1\mathbf u_1\) と \(\sigma_2\mathbf u_2\) の紫の楕円に写します。青い点をドラッグして \(b\) を、金色の点をドラッグして半径 \(r\|b\|\) のオレンジの円の上の \(\delta b\) を選んでください。`));
      const R1 = 1.55, f = L.fig(c1, { x: [-R1, R1], y: [-R1, R1], equal: true, maxH: 380, xlabel: tx`\(b_1\)`, ylabel: tx`\(b_2\)` });
      f.line(L.sample(0, 2 * PI, 120, (s) => [Math.cos(s), Math.sin(s)]), { c: 'muted', w: 1.2, dash: '4 4' });
      f.poly(ellipse([0, 0], C.u1, C.u2.map((q) => q / kappa)), { c: 'c4', fill: 'c4', fo: 0.14, w: 1.8 });
      { const m1 = C.u1.map((q) => -q); f.arrow([0, 0], m1, { c: 'c4', w: 1.8 }); f.text(m1[0], m1[1], tx`\(-\sigma_1\mathbf u_1\)`, { small: true, c: 'c4', anchor: m1[0] >= 0 ? 'start' : 'end', dx: m1[0] >= 0 ? 6 : -6, dy: 4, layer: 'main' }); }
      f.seg([0, 0], C.u2.map((q) => q * 0.42), { c: 'c4', w: 1.2, dash: '3 3' }); f.text(C.u2[0] * 0.42, C.u2[1] * 0.42, tx`\(\mathbf u_2\)`, { small: true, c: 'c4', anchor: C.u2[0] >= 0 ? 'start' : 'end', dx: C.u2[0] >= 0 ? 5 : -5, layer: 'main' });
      f.arrow([0, 0], b, { c: 'c1', w: 2.6 });
      f.line(L.sample(0, 2 * PI, 80, (s) => [b[0] + r * Math.cos(s), b[1] + r * Math.sin(s)]), { c: 'c2', w: 1.6 });
      f.arrow(b, [b[0] + db[0], b[1] + db[1]], { c: 'hl', w: 2.2 });
      f.handle(b[0], b[1], { c: 'c1', label: tx`\(b\)`, onDrag: (X, Y) => { const a = (deg(Math.atan2(Y, X)) + 360) % 360; ctx.set('bang', Math.round(a) % 360); } });
      f.handle(b[0] + db[0], b[1] + db[1], { c: 'hl', label: tx`\(\delta b\)`, onDrag: (X, Y) => { const a = (deg(Math.atan2(Y - b[1], X - b[0])) + 360) % 360; ctx.set('dang', Math.round(a) % 360); } });

      L.h('p', 'lab-cap', c2, T(tx`Solution space. \(x=A^{-1}b\) in blue; every \(b+\delta b\) on the orange circle is solved to a point of the orange ellipse, whose long axis \(r\|b\|/\sigma_2\) lies along \(\mathbf v_2\). The gold point is \(x+\delta x\). The panel is rescaled to fit.`, tx`解の空間です。青は \(x=A^{-1}b\) です。オレンジの円の上のどの \(b+\delta b\) も、解くとオレンジの楕円の上の点になり、その長軸 \(r\|b\|/\sigma_2\) は \(\mathbf v_2\) の方向にあります。金色の点が \(x+\delta x\) です。この図は収まるように縮尺を変えます。`));
      const ea = C.v1.map((q) => (q * r) / C.s[0]), eb = C.v2.map((q) => (q * r) / C.s[1]);
      const ext = Math.max(1.2, (Math.max(Math.abs(x[0]), Math.abs(x[1])) + r / C.s[1]) * 1.12);
      const g = L.fig(c2, { x: [-ext, ext], y: [-ext, ext], equal: true, maxH: 380, xlabel: tx`\(x_1\)`, ylabel: tx`\(x_2\)` });
      g.line(L.sample(0, 2 * PI, 120, (s) => [Math.cos(s), Math.sin(s)]), { c: 'muted', w: 1.2, dash: '4 4' });
      g.seg([-ext * C.v2[0] * 2, -ext * C.v2[1] * 2], [ext * C.v2[0] * 2, ext * C.v2[1] * 2], { c: 'c4', w: 1, dash: '3 5', layer: 'under' });
      { const sg = C.v2[1] >= 0 ? -1 : 1; g.text(sg * ext * 0.72 * C.v2[0], sg * ext * 0.72 * C.v2[1], tx`\(\mathbf v_2\)`, { small: true, c: 'c4', anchor: 'start', dx: 7, layer: 'main' }); }
      g.poly(ellipse(x, ea, eb), { c: 'c2', fill: 'c2', fo: 0.16, w: 1.8 });
      g.arrow([0, 0], x, { c: 'c1', w: 2.6 });
      g.arrow(x, [x[0] + dx[0], x[1] + dx[1]], { c: 'hl', w: 2.2 });
      g.dot(x[0] + dx[0], x[1] + dx[1], { c: 'hl', r: 5 });
      g.text(x[0], x[1], tx`\(x\)`, { small: true, c: 'c1', anchor: 'start', dx: 8, dy: -6, layer: 'main' });
      L.legend(ctx.host, [{ c: 'c4', kind: 'fill', label: T(tx`image of the unit circle under \(A\)`, tx`単位円の \(A\) による像`) }, { c: 'c1', label: tx`\(b\), \(x=A^{-1}b\)` }, { c: 'c2', label: T(tx`all \(\delta b\) of size \(r\|b\|\), and their solutions`, tx`大きさ \(r\|b\|\) のすべての \(\delta b\) とその解`) }, { c: 'hl', label: tx`\(\delta b\), \(\delta x\)` }]);
      const rx = nrm(dx) / nrm(x);
      ctx.readout([
        { k: tx`\(\kappa=\sigma_1/\sigma_2\)`, v: tx`\(${fmt(kappa, 4)}\)`, tone: 'key' },
        { k: T(tx`relative change in data \(\|\delta b\|/\|b\|\)`, tx`データの相対変化 \(\|\delta b\|/\|b\|\)`), v: tx`\(${fmt(r, 3)}\)` },
        { k: T(tx`relative change in answer \(\|\delta x\|/\|x\|\)`, tx`答えの相対変化 \(\|\delta x\|/\|x\|\)`), v: tx`\(${fmt(rx, 4)}\)` },
        { k: T('amplification', '増幅率'), v: tx`\(${fmt(amp, 4)}\)`, tone: amp > 0.97 * kappa ? 'warn' : 'key' },
        { k: T(tx`digits at risk \(\log_{10}\kappa\)`, tx`危うい桁数 \(\log_{10}\kappa\)`), v: tx`\(${fmt(v.lk, 2)}\)` },
      ], amp > 0.97 * kappa
        ? T(tx`The worst case: \(b\) lies along \(\mathbf u_1\) and \(\delta b\) along \(\mathbf u_2\), and the amplification equals \(\kappa\).`, tx`最悪の場合です。\(b\) は \(\mathbf u_1\) の方向、\(\delta b\) は \(\mathbf u_2\) の方向にあり、増幅率は \(\kappa\) に等しくなります。`)
        : T(tx`The amplification always lies between \(1/\kappa\) and \(\kappa\). Turn \(b\) toward \(\mathbf u_1\) and \(\delta b\) toward \(\mathbf u_2\) to reach the bound.`, tx`増幅率はいつも \(1/\kappa\) と \(\kappa\) の間にあります。\(b\) を \(\mathbf u_1\) へ、\(\delta b\) を \(\mathbf u_2\) へ向けると上界に達します。`));
    },
  };

  /* ================= 3. conjugate gradients (3D) ================= */
  const SDMAX = 40, KBIG = 120;
  const densify = (pts, m = 10) => { const out = [pts[0]]; for (let i = 1; i < pts.length; i++) for (let j = 1; j <= m; j++) { const s = j / m; out.push([0, 1, 2].map((q) => pts[i - 1][q] + s * (pts[i][q] - pts[i - 1][q]))); } return out; };
  const partial = (X, s) => { const k = Math.floor(s), out = X.slice(0, Math.min(X.length, k + 1)); if (k + 1 < X.length && s > k) { const a = X[k], b = X[k + 1], w = s - k; out.push([0, 1, 2].map((q) => a[q] + w * (b[q] - a[q]))); } return out; };
  D['nla-cg'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      const kappa = Math.pow(10, v.lk), P = problem3(kappa), x0 = onLevel(P, rad(v.az), rad(v.el));
      const zero = [0, 0, 0], runCG = cg(P.A, zero, x0, 3, zero), runSD = sd(P.A, zero, x0, SDMAX, zero);
      const big = bigProblem(kappa), bCG = cg(big.A, big.b, big.x0, KBIG, big.xs), bSD = sd(big.A, big.b, big.x0, KBIG, big.xs);
      st.cur = { kappa, P, x0, runCG, runSD, bCG, bSD };
      if (st.prog == null) st.prog = 1;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.ah = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`The level surface \(x^{\mathsf T}Ax=4\) of \(f(x)=\tfrac12x^{\mathsf T}Ax\) for a \(3\times3\) matrix with eigenvalues \(1,\sqrt\kappa,\kappa\); the solution is the center. Steepest descent (orange) zigzags inward; conjugate gradients (blue) arrives in three steps. Drag the gold starting point over the surface.`, tx`固有値が \(1,\sqrt\kappa,\kappa\) の \(3\times3\) 行列について、\(f(x)=\tfrac12x^{\mathsf T}Ax\) の等位面 \(x^{\mathsf T}Ax=4\) を描いています。解は中心です。最急降下法（オレンジ）はジグザグに内側へ進み、共役勾配法（青）は 3 ステップで到着します。金色の出発点を曲面の上でドラッグしてください。`));
      L.setText(st.cap2, T(tx`Energy-norm error \(\|e_k\|_A/\|e_0\|_A\) against the step \(k\), on a log scale, for a \(200\times200\) matrix with eigenvalues spread evenly over \([1,\kappa]\) (lines) and for the \(3\times3\) problem in the scene (dots). Dashed: the bounds \(\bigl(\tfrac{\kappa-1}{\kappa+1}\bigr)^k\) and \(2\bigl(\tfrac{\sqrt\kappa-1}{\sqrt\kappa+1}\bigr)^k\).`, tx`エネルギーノルムの誤差 \(\|e_k\|_A/\|e_0\|_A\) をステップ \(k\) に対して対数目盛で描いています。線は固有値が \([1,\kappa]\) に等間隔に並ぶ \(200\times200\) の行列、点は 3D の図の \(3\times3\) の問題です。破線は上界 \(\bigl(\tfrac{\kappa-1}{\kappa+1}\bigr)^k\) と \(2\bigl(\tfrac{\sqrt\kappa-1}{\sqrt\kappa+1}\bigr)^k\) です。`));
      const Y0 = -12;
      const draw2D = (s) => {
        st.g2.replaceChildren();
        const c = st.cur, g = L.fig(st.g2, { x: [0, KBIG], y: [Y0, 0.6], aspect: 0.78, maxH: 400, xlabel: T(tx`step \(k\)`, tx`ステップ \(k\)`), ylabel: T(tx`\(\log_{10}\) error`, tx`誤差の \(\log_{10}\)`) });
        const lg = (e) => (e > 0 ? clamp(Math.log10(e), Y0, 1) : Y0);
        g.line(L.sample(0, KBIG, 121, (k) => [k, lg(boundSD(c.kappa, k))]), { c: 'c2', w: 1.4, dash: '6 4' });
        g.line(L.sample(0, KBIG, 121, (k) => [k, lg(boundCG(c.kappa, k))]), { c: 'c1', w: 1.4, dash: '6 4' });
        g.line(c.bSD.E.map((e, k) => [k, lg(e)]), { c: 'c2', w: 2.4 });
        g.line(c.bCG.E.map((e, k) => [k, lg(e)]).filter((p, i, a) => i === 0 || a[i - 1][1] > Y0), { c: 'c1', w: 2.6 });
        const kS = Math.floor(s);
        c.runSD.E.forEach((e, k) => { if (k <= kS) g.dot(k, lg(e), { c: 'c2', r: 2.6, hollow: true }); });
        c.runCG.E.forEach((e, k) => { if (k <= kS) g.dot(k, lg(e), { c: 'c1', r: 4, hollow: true }); });
        if (s < 1e3) g.vline(Math.min(KBIG, s), { c: 'hl', w: 1.4 });
      };
      const P3 = (X) => X.map((p) => p.slice());
      const apply = (s) => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const c = st.cur, pc = partial(c.runCG.X, Math.min(s, c.runCG.X.length - 1)), ps = partial(c.runSD.X, Math.min(s, c.runSD.X.length - 1));
        const safe = (q) => (q.length > 1 ? q : [q[0], q[0].map((z) => z + 1e-4)]);
        st.tCG.update(densify(safe(P3(pc)))); st.tSD.update(densify(safe(P3(ps)), 6));
        st.ptsSD.update(ps.slice(1, Math.floor(s) + 1).slice(0, SDMAX)); st.ptsCG.update(pc.slice(1, Math.floor(s) + 1));
        Sc.invalidate();
      };
      const drawFallback = (s) => {
        st.v3.replaceChildren();
        const c = st.cur, a = c.P.axes, pr = (p) => [dot(p, a[0]), dot(p, a[1])], R0 = 2.15;
        const f = L.fig(st.v3, { x: [-R0, R0], y: [-R0, R0], equal: true, maxH: 420, xlabel: T(tx`along the \(\lambda=1\) axis`, tx`\(\lambda=1\) の軸の方向`), ylabel: T(tx`along the \(\lambda=\sqrt\kappa\) axis`, tx`\(\lambda=\sqrt\kappa\) の軸の方向`) });
        f.poly(L.sample(0, 2 * PI, 120, (t) => [2 * Math.cos(t), (2 / Math.sqrt(c.P.lam[1])) * Math.sin(t)]), { c: 'c4', fill: 'c4', fo: 0.1, w: 1.4 });
        f.line(partial(c.runSD.X, Math.min(s, c.runSD.X.length - 1)).map(pr), { c: 'c2', w: 1.8 });
        f.line(partial(c.runCG.X, Math.min(s, c.runCG.X.length - 1)).map(pr), { c: 'c1', w: 2.6 });
        f.dot(...pr(c.x0), { c: 'hl', r: 6 }); f.dot(0, 0, { c: 'ink', r: 4 });
        L.setText(st.cap1, T(tx`The two iterations projected onto the plane of the two longest axes of the level ellipsoid (outline: its section by that plane).`, tx`2 つの反復を、等位楕円体の長い 2 本の軸が張る平面に射影したものです（輪郭はその平面による断面です）。`));
      };
      const nSD = runSD.X.length - 1, sEnd = Math.min(SDMAX, nSD);
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => {
        const s = Math.min(sEnd, t * 2.5); st.prog = s >= sEnd ? 1 : s / sEnd;
        draw2D(s); if (st.flat) drawFallback(s); else apply(s);
        lab.textContent = T(`step ${Math.floor(s)}`, `ステップ ${Math.floor(s)}`);
        return s < sEnd;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play: run the iterations', '再生：反復を進める') });

      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('conjugate gradients', '共役勾配法') }, { c: 'c2', label: T('steepest descent', '最急降下法') }, { c: 'muted', dash: true, label: T('convergence bounds (in the color of their method)', '収束の上界（各方法の色）') }, { c: 'hl', kind: 'dot', label: T('starting point', '出発点') }, { c: 'c4', kind: 'fill', label: T('level surface', '等位面') }]);
      const kCG = bCG.E.findIndex((e) => e < 1e-6), kSD = bSD.E.findIndex((e) => e < 1e-6);
      const rCG = (Math.sqrt(kappa) - 1) / (Math.sqrt(kappa) + 1), rSD = (kappa - 1) / (kappa + 1);
      ctx.readout([
        { k: tx`\(\kappa=\lambda_{\max}/\lambda_{\min}\)`, v: tx`\(${fmt(kappa, 4)}\)`, tone: 'key' },
        { k: T(tx`rates \((\kappa-1)/(\kappa+1)\), \((\sqrt\kappa-1)/(\sqrt\kappa+1)\)`, tx`係数 \((\kappa-1)/(\kappa+1)\)、\((\sqrt\kappa-1)/(\sqrt\kappa+1)\)`), v: tx`\(${fmt(rSD, 4)},\ ${fmt(rCG, 4)}\)` },
        { k: T(tx`\(200\times200\): steps to \(10^{-6}\), CG`, tx`\(200\times200\)：\(10^{-6}\) までのステップ（CG）`), v: kCG >= 0 ? String(kCG) : T(`more than ${KBIG}`, `${KBIG} より多い`), tone: 'good' },
        { k: T(tx`\(200\times200\): steps to \(10^{-6}\), steepest descent`, tx`\(200\times200\)：\(10^{-6}\) までのステップ（最急降下法）`), v: kSD >= 0 ? String(kSD) : T(`more than ${KBIG}`, `${KBIG} より多い`), tone: kSD < 0 ? 'warn' : 'key' },
        { k: T(tx`\(3\times3\): error after 3 CG steps`, tx`\(3\times3\)：CG 3 ステップ後の誤差`), v: tx`\(${fmt(runCG.E[Math.min(3, runCG.E.length - 1)], 2)}\)` },
        { k: T(tx`\(3\times3\): steepest descent after 3 steps`, tx`\(3\times3\)：最急降下法 3 ステップ後`), v: tx`\(${fmt(runSD.E[Math.min(3, runSD.E.length - 1)], 3)}\)` },
      ], T(tx`Both methods use one product with \(A\) per step. Conjugate gradients spends two more vectors of memory and gains a factor of about \(\sqrt\kappa\) in the number of steps.`, tx`どちらの方法も 1 ステップに \(A\) との積を 1 回使います。共役勾配法は 2 本多くベクトルを記憶し、ステップ数でおよそ \(\sqrt\kappa\) 倍得をします。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.85, maxH: 500, camera: [4.2, -4.8, 3.0], target: [0, 0, 0], fov: 32,
        label: T('A level ellipsoid of a quadratic in three dimensions with the conjugate gradient and steepest descent paths. Drag to rotate; drag the gold point to move the starting point.', '3 次元の 2 次関数の等位楕円体と、共役勾配法・最急降下法の道筋。ドラッグで回転でき、金色の点をドラッグすると出発点が動きます。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; st.kShown = null;
          st.ell = Sc.surface(() => [0, 0, 0], { u: [-PI, PI], v: [-PI / 2, PI / 2], nu: 72, nv: 40, c: 'c4', opacity: 0.17, rough: 0.35, wire: true, wireEvery: 6 });
          st.ell.castShadow = false;
          st.axesL = Sc.lines([], { c: 'muted', opacity: 0.55 });
          st.ctr = Sc.sphere([0, 0, 0], 0.05, { c: 'ink' });
          st.tCG = Sc.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c1', r: 0.026 });
          st.tSD = Sc.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', r: 0.017 });
          st.ptsSD = Sc.points([], { c: 'c2', r: 0.03, max: SDMAX + 2 });
          st.ptsCG = Sc.points([], { c: 'c1', r: 0.045, max: 6 });
          st.h = Sc.handle([1, 0, 0], { c: 'hl', r: 0.075, facing: true, label: tx`\(x_0\)`, onDrag: (p) => {
            const c = st.cur, q = [p.x, p.y, p.z], [az, el] = levelAngles(c.P, q);
            const azd = Math.round(deg(az)), eld = clamp(Math.round(deg(el)), -80, 80);
            st.ctx.set('az', azd, true); st.ctx.set('el', eld);
            return onLevel(c.P, rad(azd), rad(eld));
          } });
        },
        update(Sc) {
          const c = st.cur, P = c.P;
          if (st.kShown !== c.kappa) {
            st.kShown = c.kappa;
            st.ell.update((uu, w) => onLevel(P, uu, w));
            st.axesL.update(P.axes.map((q, k) => { const a = (P.R0 / Math.sqrt(P.lam[k])) * 1.18; return [q.map((z) => -a * z), q.map((z) => a * z)]; }));
          }
          st.h.at(c.x0);
          apply(st.prog >= 1 ? 1e9 : st.prog * sEnd);
        },
        fallback() { st.flat = true; drawFallback(1e9); },
      });
      draw2D(st.prog >= 1 ? 1e9 : st.prog * sEnd);
    },
  };
})();
