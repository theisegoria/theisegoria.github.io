'use strict';
(() => {
  const W = typeof window !== 'undefined' ? window : globalThis;
  const L = W.Lab, T = L ? L.T : (a) => a, D = (W.LabDefs = W.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * 1. Smith normal form over Z. A finitely generated abelian group is presented as Z^n / A Z^m: the rows of A stand for the
   *    generators y_1..y_n and each column is one relation sum_i A_ij y_i = 0. Row operations change the generators, column
   *    operations change the relations, and both are invertible over Z (swaps, negations, adding an integer multiple). The
   *    algorithm keeps U A V = M with U, V unimodular and records every elementary operation, until M = diag(d_1, d_2, ...)
   *    with d_1 | d_2 | ... . The determinantal divisors Delta_k = gcd of the k x k minors never change, and
   *    d_k = Delta_k / Delta_{k-1}, so the result does not depend on the route.
   * 2. A sublattice Lambda = A Z^2 of Z^2. If U A V = diag(d_1, d_2) then x -> U x induces Z^2 / Lambda = Z/d_1 + Z/d_2, the
   *    index is |det A| = d_1 d_2, and a half-open fundamental parallelogram holds exactly |det A| integer points.
   * 3. Q^3 as a Q[x]-module through x v = A v. The annihilator of v is the monic generator of {p : p(A) v = 0}; it divides the
   *    minimal polynomial m, and Q[x] v = span(v, A v, A^2 v, ...) has dimension deg ann(v). The structure theorem over
   *    the PID Q[x] gives V = Q[x]/(d_1) + ... with d_1 | d_2 | ...: the rational canonical form. For every divisor d of m,
   *    dim ker d(A) = sum_i deg gcd(d, d_i).
   */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => (a && b ? Math.abs(a * b) / gcd(a, b) : 0);
  const clone = (M) => M.map((r) => r.slice());
  const eye = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
  const mul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const mulVec = (A, v) => A.map((r) => r.reduce((s, x, k) => s + x * v[k], 0));
  // exact integer determinant (Bareiss), for small matrices
  function det(M0) {
    const n = M0.length; if (!n) return 1; const M = clone(M0); let sign = 1, prev = 1;
    for (let k = 0; k < n - 1; k++) {
      if (M[k][k] === 0) { let r = k + 1; while (r < n && M[r][k] === 0) r++; if (r === n) return 0; [M[k], M[r]] = [M[r], M[k]]; sign = -sign; }
      for (let i = k + 1; i < n; i++) for (let j = k + 1; j < n; j++) M[i][j] = (M[i][j] * M[k][k] - M[i][k] * M[k][j]) / prev;
      prev = M[k][k];
    }
    return sign * M[n - 1][n - 1];
  }
  const combos = (n, k) => { const out = []; const rec = (s, acc) => { if (acc.length === k) { out.push(acc.slice()); return; } for (let i = s; i < n; i++) { acc.push(i); rec(i + 1, acc); acc.pop(); } }; rec(0, []); return out; };
  // Delta_k = gcd of all k x k minors, k = 1..min(m, n)
  function detDivisors(A) {
    const m = A.length, n = A[0].length, out = [];
    for (let k = 1; k <= Math.min(m, n); k++) {
      let g = 0; for (const R of combos(m, k)) for (const C of combos(n, k)) g = gcd(g, det(R.map((i) => C.map((j) => A[i][j]))));
      out.push(g);
    }
    return out;
  }
  function rank(A0) {
    const A = clone(A0), m = A.length, n = A[0].length; let r = 0;
    for (let c = 0; c < n && r < m; c++) {
      let p = r; while (p < m && A[p][c] === 0) p++; if (p === m) continue;
      [A[r], A[p]] = [A[p], A[r]];
      for (let i = r + 1; i < m; i++) { const f = A[i][c], g = A[r][c]; if (f) for (let j = c; j < n; j++) A[i][j] = A[i][j] * g - A[r][j] * f; const h = A[i].reduce((s, x) => gcd(s, x), 0); if (h > 1) for (let j = c; j < n; j++) A[i][j] /= h; }
      r++;
    }
    return r;
  }
  /* Smith normal form with every elementary operation recorded.
   * op: {t:'rs'|'cs', i, j} swap; {t:'rn'|'cn', i} negate; {t:'ra', i, j, q}: R_i <- R_i + q R_j; {t:'ca', i, j, q}: C_i <- C_i + q C_j */
  function snf(A) {
    const m = A.length, n = A[0].length, M = clone(A), U = eye(m), V = eye(n);
    let done = 0;
    const steps = [{ M: clone(M), U: clone(U), V: clone(V), op: null, done }];
    const rec = (op) => steps.push({ M: clone(M), U: clone(U), V: clone(V), op, done });
    const rowSwap = (i, j) => { [M[i], M[j]] = [M[j], M[i]]; [U[i], U[j]] = [U[j], U[i]]; rec({ t: 'rs', i, j }); };
    const colSwap = (i, j) => { for (const R of M) [R[i], R[j]] = [R[j], R[i]]; for (const R of V) [R[i], R[j]] = [R[j], R[i]]; rec({ t: 'cs', i, j }); };
    const rowNeg = (i) => { M[i] = M[i].map((x) => -x || 0); U[i] = U[i].map((x) => -x || 0); rec({ t: 'rn', i }); };
    const rowAdd = (i, j, q) => { for (let c = 0; c < n; c++) M[i][c] += q * M[j][c]; for (let c = 0; c < m; c++) U[i][c] += q * U[j][c]; rec({ t: 'ra', i, j, q }); };
    const colAdd = (i, j, q) => { for (const R of M) R[i] += q * R[j]; for (const R of V) R[i] += q * R[j]; rec({ t: 'ca', i, j, q }); };
    for (let t = 0; t < Math.min(m, n); t++) {
      let guard = 0;
      for (;;) {
        if (guard++ > 60) throw new Error('snf did not converge');
        let bi = -1, bj = -1;
        for (let i = t; i < m; i++) for (let j = t; j < n; j++) if (M[i][j] && (bi < 0 || Math.abs(M[i][j]) < Math.abs(M[bi][bj]))) { bi = i; bj = j; }
        if (bi < 0) { t = n + m; break; }
        if (bi !== t) rowSwap(t, bi);
        if (bj !== t) colSwap(t, bj);
        if (M[t][t] < 0) rowNeg(t);
        const p = M[t][t];
        let clean = true;
        for (let i = t + 1; i < m; i++) { const q = Math.floor(M[i][t] / p); if (q) rowAdd(i, t, -q); if (M[i][t]) clean = false; }
        for (let j = t + 1; j < n; j++) { const q = Math.floor(M[t][j] / p); if (q) colAdd(j, t, -q); if (M[t][j]) clean = false; }
        if (!clean) continue;
        let bad = -1;
        for (let i = t + 1; i < m && bad < 0; i++) for (let j = t + 1; j < n; j++) if (M[i][j] % p) { bad = i; break; }
        if (bad < 0) break;
        rowAdd(t, bad, 1);
      }
      if (t < Math.min(m, n)) { done = t + 1; steps[steps.length - 1].done = done; }
    }
    const last = steps[steps.length - 1];
    last.done = Math.min(m, n);
    const d = []; for (let i = 0; i < Math.min(m, n); i++) d.push(M[i][i]);
    return { D: M, U, V, d, steps };
  }
  // the group Z^n / A Z^m: torsion invariant factors (> 1) and free rank
  function quotient(A) {
    const { d } = snf(A), n = A.length;
    const nz = d.filter((x) => x !== 0);
    return { tors: nz.filter((x) => x > 1), rank: n - nz.length, d };
  }
  const groupTeX = (A) => {
    const q = quotient(A), parts = q.tors.map((x) => `\\mathbb Z/${x}`);
    if (q.rank) parts.push(q.rank === 1 ? '\\mathbb Z' : `\\mathbb Z^{${q.rank}}`);
    return parts.length ? parts.join('\\oplus ') : '0';
  };
  const groupOrder = (A) => { const q = quotient(A); return q.rank ? Infinity : q.tors.reduce((s, x) => s * x, 1); };

  /* 2. lattices in Z^2: columns of A = [[a, b], [c, d]] are v1 = (a, c), v2 = (b, d) */
  const latMat = (a, b, c, d) => [[a, b], [c, d]];
  function latInfo(A) {
    const s = snf(A), d1 = s.d[0], d2 = s.d[1];
    return { U: s.U, d1, d2, det: det(A) };
  }
  // class of the integer point x in Z/d1 + Z/d2 (a coordinate is an integer when its d is 0)
  function classOf(info, x) {
    const y = mulVec(info.U, x), red = (u, dd) => (dd ? ((u % dd) + dd) % dd : u);
    return [red(y[0], info.d1), red(y[1], info.d2)];
  }
  function orderOf(info, x) {
    const [u, w] = classOf(info, x);
    if ((!info.d1 && u) || (!info.d2 && w)) return Infinity;
    const o1 = info.d1 ? info.d1 / gcd(info.d1, u) : 1, o2 = info.d2 ? info.d2 / gcd(info.d2, w) : 1;
    return lcm(o1, o2);
  }
  // integer points in the half-open parallelogram {s v1 + t v2 : 0 <= s, t < 1}
  function halfOpenPoints(A) {
    const dt = det(A); if (!dt) return [];
    const [[a, b], [c, d]] = A, xs = [0, a, b, a + b], ys = [0, c, d, c + d], out = [];
    for (let x = Math.min(...xs); x <= Math.max(...xs); x++) for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const s = (d * x - b * y) / dt, t = (-c * x + a * y) / dt;
      if (s >= -1e-12 && s < 1 - 1e-12 && t >= -1e-12 && t < 1 - 1e-12) out.push([x, y]);
    }
    return out;
  }
  const inLattice = (A, x) => { const dt = det(A); if (dt) { const [[a, b], [c, d]] = A; return (d * x[0] - b * x[1]) % dt === 0 && (-c * x[0] + a * x[1]) % dt === 0; } const info = latInfo(A), k = classOf(info, x); return k[0] === 0 && k[1] === 0; };

  /* 3. Q^3 as a Q[x]-module. Polynomials are integer coefficient arrays, constant term first. */
  const pTrim = (p) => { const q = p.slice(); while (q.length > 1 && q[q.length - 1] === 0) q.pop(); return q; };
  const pMul = (p, q) => { const r = new Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return pTrim(r); };
  const pPow = (p, e) => { let r = [1]; for (let k = 0; k < e; k++) r = pMul(r, p); return r; };
  const pDeg = (p) => pTrim(p).length - 1;
  const pEq = (p, q) => { const a = pTrim(p), b = pTrim(q); return a.length === b.length && a.every((x, i) => x === b[i]); };
  function pEvalMat(p, A) { const n = A.length; let R = A.map((r) => r.map(() => 0)); for (let k = p.length - 1; k >= 0; k--) { R = mul(R, A); for (let i = 0; i < n; i++) R[i][i] += p[k]; } return R; }
  // characteristic polynomial det(xI - A) by Faddeev-LeVerrier (exact for integer matrices)
  function charPoly(A) {
    const n = A.length, c = new Array(n + 1).fill(0); c[n] = 1; let Mk = A.map((r) => r.map(() => 0));
    for (let k = 1; k <= n; k++) { Mk = mul(A, Mk); for (let i = 0; i < n; i++) Mk[i][i] += c[n - k + 1]; const AM = mul(A, Mk); let tr = 0; for (let i = 0; i < n; i++) tr += AM[i][i]; c[n - k] = -tr / k; }
    return c.map((x) => x || 0);
  }
  const X = [0, 1], XM1 = [-1, 1], XP1 = [1, 1], X2P1 = [1, 0, 1], X2PX1 = [1, 1, 1];
  const FTEX = new Map([[X, 'x'], [XM1, '(x-1)'], [XP1, '(x+1)'], [X2P1, '(x^2+1)'], [X2PX1, '(x^2+x+1)']]);
  // each preset: the matrix, the irreducible factors over Q, the invariant factors as exponent vectors
  const PRE3 = [
    { A: [[1, 0, 0], [0, 1, 0], [0, 0, -1]], f: [XM1, XP1], inv: [[1, 0], [1, 1]], jt: '\\operatorname{diag}(1,1,-1)' },
    { A: [[1, 1, 0], [0, 1, 0], [0, 0, -1]], f: [XM1, XP1], inv: [[2, 1]], jt: 'J_2(1)\\oplus(-1)' },
    { A: [[0, -1, 0], [1, 0, 0], [0, 0, 1]], f: [X2P1, XM1], inv: [[1, 1]], jt: '\\operatorname{diag}(i,-i,1)' },
    { A: [[0, 1, 0], [0, 0, 1], [0, 0, 0]], f: [X], inv: [[3]], jt: 'J_3(0)' },
    { A: [[0, 1, 0], [0, 0, 0], [0, 0, 0]], f: [X], inv: [[1], [2]], jt: 'J_2(0)\\oplus(0)' },
    { A: [[0, 0, 1], [1, 0, 0], [0, 1, 0]], f: [XM1, X2PX1], inv: [[1, 1]], jt: '\\operatorname{diag}(1,\\omega,\\bar\\omega)' },
  ];
  const polyOf = (P, e) => e.reduce((acc, k, i) => pMul(acc, pPow(P.f[i], k)), [1]);
  const minExp = (P) => P.inv[P.inv.length - 1];
  // all monic divisors of the minimal polynomial, as exponent vectors, by degree
  function divisors(P) {
    const top = minExp(P); let out = [[]];
    top.forEach((e) => { out = out.flatMap((v) => Array.from({ length: e + 1 }, (_, k) => [...v, k])); });
    return out.map((e) => ({ e, p: polyOf(P, e) })).sort((u, w) => pDeg(u.p) - pDeg(w.p));
  }
  const isZeroVec = (v) => v.every((x) => x === 0);
  // annihilator of an integer vector v: the divisor of m of least degree with d(A) v = 0
  function annVec(P, v) { for (const dv of divisors(P)) if (isZeroVec(mulVec(pEvalMat(dv.p, P.A), v))) return dv; return null; }
  const krylovDim = (A, v) => rank([v, mulVec(A, v), mulVec(A, mulVec(A, v))]);
  const kerDim = (P, p) => P.A.length - rank(pEvalMat(p, P.A));
  // dim ker d(A) predicted by the structure theorem: sum over invariant factors of deg gcd(d, d_i)
  const kerDimPredicted = (P, e) => P.inv.reduce((s, ei) => s + ei.reduce((t, k, j) => t + Math.min(k, e[j]) * pDeg(P.f[j]), 0), 0);
  const polyTeX = (P, e) => { const s = e.map((k, i) => (k ? FTEX.get(P.f[i]) + (k > 1 ? `^{${k}}` : '') : '')).join(''); return s || '1'; };
  const polyTeXExpanded = (p) => {
    const q = pTrim(p); let s = '';
    for (let k = q.length - 1; k >= 0; k--) {
      const a = q[k]; if (!a) continue;
      const mon = k === 0 ? '' : k === 1 ? 'x' : `x^{${k}}`, abs = Math.abs(a), coef = mon && abs === 1 ? '' : String(abs);
      s += (s ? (a < 0 ? '-' : '+') : a < 0 ? '-' : '') + coef + mon;
    }
    return s || '0';
  };
  // rational canonical form: block diagonal of companion matrices of the invariant factors
  function rationalForm(P) {
    const n = P.A.length, R = eye(n).map((r) => r.map(() => 0)); let o = 0;
    for (const e of P.inv) { const p = polyOf(P, e), k = pDeg(p); for (let i = 1; i < k; i++) R[o + i][o + i - 1] = 1; for (let i = 0; i < k; i++) R[o + i][o + k - 1] = -p[i] || 0; o += k; }
    return R;
  }
  const matTeX = (M) => `\\begin{pmatrix}${M.map((r) => r.join('&')).join('\\\\')}\\end{pmatrix}`;

  /* lab 1 presets */
  const PRE1 = [
    [[2, 4, 4], [-6, 6, 12], [10, -4, -16]],
    [[6, 0, 0], [0, 10, 0], [0, 0, 15]],
    [[3, 0, 0], [0, 4, 0], [0, 0, 5]],
    [[1, 2, 3], [4, 5, 6], [7, 8, 9]],
    [[4, 6, 2], [6, 4, 8], [2, 8, -4]],
    [[2, 1, 0], [4, 2, 0], [0, 0, 0]],
  ];
  const SNF1 = PRE1.map(snf);

  const M = { gcd, lcm, det, rank, detDivisors, snf, quotient, groupTeX, groupOrder, latMat, latInfo, classOf, orderOf, halfOpenPoints, inLattice, mul, mulVec, eye,
    pMul, pPow, pDeg, pEq, pEvalMat, charPoly, polyOf, divisors, annVec, krylovDim, kerDim, kerDimPredicted, rationalForm, minExp, PRE1, SNF1, PRE3, polyTeX, polyTeXExpanded, matTeX };
  (W.LabModels = W.LabModels || {}).modules = M;
  if (!L) return;

  const num = (x) => (x < 0 ? '−' + -x : String(x));
  // draw an integer matrix in stage coordinates (y up); tone(i, j) -> [token, opacity] or null
  function drawMat(f, Mx, x0, yTop, cs, o = {}) {
    const n = Mx.length, m = Mx[0].length, Wd = m * cs, H = n * cs, b = cs * 0.22;
    for (const [xa, s] of [[x0, 1], [x0 + Wd, -1]]) f.line([[xa + s * b, yTop], [xa, yTop], [xa, yTop - H], [xa + s * b, yTop - H]], { c: 'ink', w: 1.4 });
    Mx.forEach((r, i) => r.forEach((x, j) => {
      const x1 = x0 + j * cs, y1 = yTop - (i + 1) * cs, tone = o.tone ? o.tone(i, j) : null;
      if (tone) f.rect(x1 + cs * 0.06, y1 + cs * 0.06, cs * 0.88, cs * 0.88, { c: tone[0], fill: tone[0], fo: tone[1], w: 0.8, rx: 2 });
      const s = num(x), t = f.text(x1 + cs / 2, y1 + cs / 2, s, { dy: o.small ? 4 : 5, small: !!o.small, c: x === 0 ? 'muted' : 'ink' });
      if (t && t.style && s.length > (o.small ? 3 : 2)) t.style.fontSize = `${Math.max(8, (o.small ? 12 : 16) - 1.6 * (s.length - 2))}px`;
    }));
  }
  const RC = (t) => (t[0] === 'r' ? 'R' : 'C');
  function opTeX(op) {
    if (!op) return '';
    const L1 = RC(op.t), i = op.i + 1, j = op.j + 1;
    if (op.t[1] === 's') return `${L1}_${i}\\leftrightarrow ${L1}_${j}`;
    if (op.t[1] === 'n') return `${L1}_${i}\\leftarrow -${L1}_${i}`;
    const q = op.q, mag = Math.abs(q) === 1 ? '' : Math.abs(q);
    return `${L1}_${i}\\leftarrow ${L1}_${i}${q < 0 ? '-' : '+'}${mag}${L1}_${j}`;
  }
  function opWords(op) {
    if (!op) return ['the presentation as given', '与えられた表示'];
    const row = op.t[0] === 'r';
    if (op.t[1] === 's') return row ? ['swap two generators', '生成元を入れ替える'] : ['swap two relations', '関係式を入れ替える'];
    if (op.t[1] === 'n') return row ? ['replace a generator by its negative', '生成元を符号反転する'] : ['negate a relation', '関係式を符号反転する'];
    return row ? ['change of generators', '生成元の取り替え'] : ['combine two relations', '関係式どうしを組み合わせる'];
  }
  // a relation sum_i a_i y_i = 0 as TeX
  function relTeX(col) {
    let s = '';
    col.forEach((a, i) => { if (!a) return; const abs = Math.abs(a), c = abs === 1 ? '' : abs; s += (s ? (a < 0 ? '-' : '+') : a < 0 ? '-' : '') + `${c}y_${i + 1}`; });
    return s ? `${s}=0` : '0=0';
  }
  const PRE1_NAMES = [
    ['a relation matrix with large entries', '成分の大きい関係行列'],
    [tx`\(\mathbb Z/6\oplus\mathbb Z/10\oplus\mathbb Z/15\)`, tx`\(\mathbb Z/6\oplus\mathbb Z/10\oplus\mathbb Z/15\)`],
    [tx`\(\mathbb Z/3\oplus\mathbb Z/4\oplus\mathbb Z/5\)`, tx`\(\mathbb Z/3\oplus\mathbb Z/4\oplus\mathbb Z/5\)`],
    ['a singular matrix', '特異な行列'],
    ['a singular matrix with even entries', '成分が偶数の特異な行列'],
    ['a relation that repeats another', '別の関係式の繰り返しを含む行列'],
  ];

  /* ================= 1. Smith normal form, step by step ================= */
  D['mod-smith'] = {
    render(ctx, v) {
      const st = ctx.state, pi = clamp(Math.round(v.m), 0, PRE1.length - 1), run = SNF1[pi], N = run.steps.length - 1;
      const k = clamp(Math.round(v.k), 0, N);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.g1 = L.h('div', '', st.c1); st.ah = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      st.cur = { pi, k, N, run };
      L.setText(st.cap1, T(tx`The relation matrix \(A\) of the group \(\mathbb Z^3/A\mathbb Z^3\): row \(i\) belongs to the generator \(y_i\), and column \(j\) is the relation \(\sum_i a_{ij}y_i=0\). Each step is one invertible integer operation: a row operation (orange) changes the generators, a column operation (blue) changes the relations, and the pivot entries already settled are teal. Drag the gold marker along the bar, or press Play.`,
        tx`群 \(\mathbb Z^3/A\mathbb Z^3\) の関係行列 \(A\) です。第 \(i\) 行は生成元 \(y_i\) に対応し、第 \(j\) 列は関係式 \(\sum_i a_{ij}y_i=0\) です。各段階は整数上で可逆な基本変形を 1 回行います。行の変形（オレンジ）は生成元を取り替え、列の変形（青）は関係式を取り替えます。確定した対角成分は青緑です。金色の印を帯に沿ってドラッグするか、再生を押してください。`));
      L.setText(st.cap2, T(tx`The same group read as generators and relations. The relations are the columns of the current matrix \(M=UAV\); when \(M\) is diagonal they read \(d_iy_i=0\), and the group falls apart into cyclic pieces. Below, the unimodular matrices \(U\) and \(V\) (determinant \(\pm1\)) that record the row and column operations so far.`,
        tx`同じ群を生成元と関係式で読んだものです。関係式は現在の行列 \(M=UAV\) の列です。\(M\) が対角になると関係式は \(d_iy_i=0\) となり、群は巡回群に分解します。下は、ここまでの行と列の変形を記録したユニモジュラ行列 \(U\) と \(V\)（行列式 \(\pm1\)）です。`));

      const draw = (kk) => {
        const s = run.steps[kk], op = s.op, isRow = op && op.t[0] === 'r';
        st.g1.replaceChildren();
        const f = L.stage(st.g1, { w: 100, h: 82, maxH: 400 });
        f.text(50, 77, op ? tx`\(${opTeX(op)}\)` : T('the given matrix', '与えられた行列'), { c: op ? (isRow ? 'c2' : 'c1') : 'muted' });
        f.text(50, 70.5, T(opWords(op)[0], opWords(op)[1]), { small: true, c: 'muted' });
        const cs = 16, x0 = 50 - 1.5 * cs;
        const touched = (i, j) => {
          if (!op) return false;
          if (op.t[0] === 'r') return i === op.i || (op.t === 'rs' && i === op.j);
          return j === op.i || (op.t === 'cs' && j === op.j);
        };
        const src = (i, j) => op && (op.t === 'ra' ? i === op.j : op.t === 'ca' ? j === op.j : false);
        drawMat(f, s.M, x0, 64, cs, { tone: (i, j) => (i === j && i < s.done && (kk === N || !touched(i, j)) ? ['c3', 0.26] : touched(i, j) ? [isRow ? 'c2' : 'c1', 0.24] : src(i, j) ? [isRow ? 'c2' : 'c1', 0.08] : null) });
        f.text(x0 - 4, 64 - 1.5 * cs, kk === N ? tx`\(D=\)` : tx`\(M=\)`, { anchor: 'end', dy: 5 });
        // the timeline with a draggable marker
        const xa = 10, xb = 90, yb = 8, xs = (j) => xa + ((xb - xa) * j) / Math.max(1, N);
        f.seg([xa, yb], [xb, yb], { c: 'muted', w: 2 });
        for (let j = 0; j <= N; j++) { const sj = run.steps[j]; f.dot(xs(j), yb, { c: !sj.op ? 'muted' : sj.op.t[0] === 'r' ? 'c2' : 'c1', r: 3.2 }); }
        f.text(xa, yb + 4.2, T('start', '開始'), { small: true, anchor: 'start', c: 'muted' });
        f.text(xb, yb + 4.2, T('Smith form', 'スミス標準形'), { small: true, anchor: 'end', c: 'muted' });
        f.handle(xs(kk), yb, { c: 'hl', axis: 'x', bounds: [xa, xb, yb, yb], label: T('step of the reduction', '簡約の段階'), onDrag: (x) => { st.kDraw = null; ctx.set('k', clamp(Math.round(((x - xa) / (xb - xa)) * N), 0, N)); } });

        st.g2.replaceChildren();
        const g = L.stage(st.g2, { w: 100, h: 82, maxH: 400 });
        g.text(50, 77, T(tx`relations among \(y_1,y_2,y_3\)`, tx`\(y_1,y_2,y_3\) の関係式`), { small: true, c: 'muted' });
        s.M[0].forEach((_, j) => {
          const col = s.M.map((r) => r[j]), on = op && op.t[0] === 'c' && (j === op.i || (op.t === 'cs' && j === op.j));
          g.text(50, 69 - 7 * j, tx`\(${relTeX(col)}\)`, { c: on ? 'c1' : 'ink' });
        });
        const cs2 = 9.5;
        g.text(25, 41, tx`\(U\)`, { c: 'c2' }); g.text(75, 41, tx`\(V\)`, { c: 'c1' });
        drawMat(g, s.U, 25 - 1.5 * cs2, 37, cs2, { small: true, tone: (i) => (op && op.t[0] === 'r' && (i === op.i || (op.t === 'rs' && i === op.j)) ? ['c2', 0.2] : null) });
        drawMat(g, s.V, 75 - 1.5 * cs2, 37, cs2, { small: true, tone: (i, j) => (op && op.t[0] === 'c' && (j === op.i || (op.t === 'cs' && j === op.j)) ? ['c1', 0.2] : null) });
        g.text(50, 3, tx`\(UAV=${kk === N ? 'D' : 'M'}\)`, { small: true, c: 'muted' });
      };
      st.draw = draw;
      draw(st.kDraw ?? k);

      L.legend(st.leg, [{ c: 'c2', kind: 'fill', label: T('row operation: new generators', '行の変形：生成元の取り替え') }, { c: 'c1', kind: 'fill', label: T('column operation: new relations', '列の変形：関係式の取り替え') }, { c: 'c3', kind: 'fill', label: T('settled diagonal entry', '確定した対角成分') }, { c: 'hl', kind: 'dot', label: T('current step', '現在の段階') }]);

      const s = run.steps[k], dd = detDivisors(s.M), d0 = detDivisors(PRE1[pi]), q = quotient(PRE1[pi]), ord = groupOrder(PRE1[pi]);
      const inv = run.d.filter((x) => x !== 1);
      ctx.readout([
        { k: T('step', '段階'), v: tx`\(${k}\ /\ ${N}\)` },
        { k: T(tx`\(\Delta_1,\Delta_2,\Delta_3\) of \(M\) (gcd of minors)`, tx`\(M\) の \(\Delta_1,\Delta_2,\Delta_3\)（小行列式の gcd）`), v: tx`\(${dd.join(',\\ ')}\)`, tone: dd.every((x, i) => x === d0[i]) ? 'good' : 'warn' },
        { k: T(tx`invariant factors \(d_k=\Delta_k/\Delta_{k-1}\)`, tx`単因子 \(d_k=\Delta_k/\Delta_{k-1}\)`), v: tx`\(${run.d.join(',\\ ')}\)` },
        { k: T('the group', '群'), v: tx`\(\mathbb Z^3/A\mathbb Z^3\cong ${groupTeX(PRE1[pi])}\)`, tone: 'key' },
        { k: T('order', '位数'), v: ord === Infinity ? tx`\(\infty\)` : tx`\(${ord}\)` },
      ], k < N
        ? T(tx`Every elementary operation multiplies \(A\) on the left or right by an integer matrix of determinant \(\pm1\), so the gcd of the \(k\times k\) minors is the same at every step: \(${dd.join(',\\ ')}\). That is why the diagonal reached at the end is determined by \(A\) alone.`, tx`どの基本変形も \(A\) に行列式 \(\pm1\) の整数行列を左か右から掛けるだけなので、\(k\times k\) 小行列式の gcd はどの段階でも同じ \(${dd.join(',\\ ')}\) です。だから最後に得られる対角成分は \(A\) だけで決まります。`)
        : T(tx`The Smith normal form \(D=\operatorname{diag}(${run.d.join(',')})\), with each entry dividing the next. The relations now read \(d_iy_i=0\) separately, so \(\mathbb Z^3/A\mathbb Z^3\cong ${groupTeX(PRE1[pi])}\)${q.rank ? tx`: a zero on the diagonal leaves a free summand \(\mathbb Z\) (the relations have rank ${3 - q.rank})` : ''}${inv.length < run.d.length ? tx`; a \(1\) on the diagonal kills its generator` : ''}.`, tx`スミス標準形 \(D=\operatorname{diag}(${run.d.join(',')})\) で、各成分は次の成分を割り切ります。関係式は別々の \(d_iy_i=0\) になったので、\(\mathbb Z^3/A\mathbb Z^3\cong ${groupTeX(PRE1[pi])}\) です${q.rank ? tx`。対角の 0 は自由な直和成分 \(\mathbb Z\) を残します（関係式の階数は ${3 - q.rank} です）` : ''}${inv.length < run.d.length ? tx`。対角の \(1\) はその生成元を消します` : ''}。`));

      st.anim?.stop(); st.ah.replaceChildren();
      let played = false;
      st.anim = L.animator(st.ah, (dt, tt, lab) => {
        const c = st.cur, per = 0.75, dur = c.N * per + 0.6, done = tt >= dur;
        if (!done) played = true;
        st.kDraw = done ? null : Math.min(c.N, Math.floor(tt / per));
        st.draw(st.kDraw ?? c.k);
        lab.textContent = T(`step ${st.kDraw ?? c.k} of ${c.N}`, `段階 ${st.kDraw ?? c.k} / ${c.N}`);
        if (done && played) { played = false; if (c.k < c.N) setTimeout(() => ctx.set('k', c.N), 0); }
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Run the reduction', '簡約を実行') });
    },
  };

  /* ================= 2. Z^2 modulo a sublattice: the torus of cosets ================= */
  // clip the segment p + t u, t in [t0, t1], to the box; returns [a, b] or null (Liang-Barsky)
  function clipSeg(p, u, t0, t1, box) {
    const [x0, x1, y0, y1] = box; let a = t0, b = t1;
    for (const [pp, uu, lo, hi] of [[p[0], u[0], x0, x1], [p[1], u[1], y0, y1]]) {
      if (Math.abs(uu) < 1e-12) { if (pp < lo || pp > hi) return null; continue; }
      let ta = (lo - pp) / uu, tb = (hi - pp) / uu; if (ta > tb) [ta, tb] = [tb, ta];
      a = Math.max(a, ta); b = Math.min(b, tb); if (a > b) return null;
    }
    return [[p[0] + a * u[0], p[1] + a * u[1]], [p[0] + b * u[0], p[1] + b * u[1]]];
  }
  const vecTeX = (x) => `(${x[0]},${x[1]})`;
  D['mod-lattice'] = {
    render(ctx, v) {
      const st = ctx.state;
      const a = clamp(Math.round(v.a), -4, 4), b = clamp(Math.round(v.b), -4, 4), c = clamp(Math.round(v.c), -4, 4), d = clamp(Math.round(v.d), -4, 4);
      const px = clamp(Math.round(v.px), -6, 6), py = clamp(Math.round(v.py), -4, 4), x = [px, py];
      const A = latMat(a, b, c, d), info = latInfo(A), dt = info.det, idx = Math.abs(dt), cls = classOf(info, x), ord = orderOf(info, x);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The lattice \(\mathbb Z^2\) and its sublattice \(\Lambda=A\mathbb Z^2\) spanned by \(v_1\) and \(v_2\) (blue points). The teal parallelogram is a fundamental domain: its translates by \(\Lambda\) tile the plane (thin lines), and it holds one point of every coset. The gold point \(x\) and all of its coset \(x+\Lambda\) are gold. Drag \(v_1\), \(v_2\) and \(x\).`,
        tx`格子 \(\mathbb Z^2\) と、\(v_1\)、\(v_2\) が張る部分格子 \(\Lambda=A\mathbb Z^2\)（青い点）です。青緑の平行四辺形は基本領域で、その \(\Lambda\) による平行移動が平面を敷き詰め（細い線）、各剰余類の点をちょうど一つずつ含みます。金色の点 \(x\) とその剰余類 \(x+\Lambda\) 全体を金色で示しています。\(v_1\)、\(v_2\)、\(x\) をドラッグしてください。`));
      const g1 = L.h('div', '', c1);
      const cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);
      const box = [-6.6, 6.6, -4.6, 4.6];
      const f = L.fig(g1, { x: [box[0], box[1]], y: [box[2], box[3]], equal: true, maxH: 440, axes: false, grid: false });
      const v1 = [a, c], v2 = [b, d];
      if (idx) {
        // the tiling by translates of the fundamental parallelogram
        const K = 14;
        for (let k = -K; k <= K; k++) {
          for (const [base, dir] of [[[k * v2[0], k * v2[1]], v1], [[k * v1[0], k * v1[1]], v2]]) {
            const sgm = clipSeg(base, dir, -40, 40, box); if (sgm) f.seg(sgm[0], sgm[1], { c: 'c1', w: 0.8, op: 0.35, layer: 'under' });
          }
        }
        f.poly([[0, 0], v1, [a + b, c + d], v2], { c: 'c3', fill: 'c3', fo: 0.2, w: 1.6, layer: 'under' });
      } else {
        // a degenerate lattice spans at most a line
        const dir = (a || c) ? v1 : v2;
        if (dir[0] || dir[1]) { const sgm = clipSeg([0, 0], dir, -40, 40, box); if (sgm) f.seg(sgm[0], sgm[1], { c: 'c1', w: 1.6, op: 0.6, layer: 'under' }); }
      }
      const inside = new Set(halfOpenPoints(A).map((p) => p.join(',')));
      for (let i = Math.ceil(box[0]); i <= Math.floor(box[1]); i++) for (let j = Math.ceil(box[2]); j <= Math.floor(box[3]); j++) {
        const k = classOf(info, [i, j]), same = k[0] === cls[0] && k[1] === cls[1], zero = k[0] === 0 && k[1] === 0;
        if (same && !(i === px && j === py)) f.dot(i, j, { c: 'hl', r: 4.6 });
        else if (zero) f.dot(i, j, { c: 'c1', r: 4.2 });
        else f.dot(i, j, { c: 'muted', r: 2.2, op: 0.7 });
        if (inside.has(`${i},${j}`)) f.dot(i, j, { c: 'c3', r: 7, hollow: true });
      }
      f.dot(0, 0, { c: 'ink', r: 2.4, layer: 'over' });
      f.arrow([0, 0], v1, { c: 'c1', w: 2.6 }); f.arrow([0, 0], v2, { c: 'c1', w: 2.6 });
      const lab = (p, s) => { const n = Math.hypot(p[0], p[1]) || 1; f.text(p[0], p[1], s, { dx: (12 * p[0]) / n, dy: (-12 * p[1]) / n + 5, c: 'c1', math: true }); };
      lab(v1, tx`\(v_1\)`); lab(v2, tx`\(v_2\)`);
      const hb = [-4, 4, -4, 4];
      f.handle(a, c, { c: 'c1', label: T('tip of v1', 'v1 の先端'), bounds: hb, onDrag: (X, Y) => { ctx.set('a', Math.round(X), true); ctx.set('c', Math.round(Y)); } });
      f.handle(b, d, { c: 'c1', label: T('tip of v2', 'v2 の先端'), bounds: hb, onDrag: (X, Y) => { ctx.set('b', Math.round(X), true); ctx.set('d', Math.round(Y)); } });
      f.handle(px, py, { c: 'hl', label: T('the point x', '点 x'), bounds: [-6, 6, -4, 4], onDrag: (X, Y) => { ctx.set('px', Math.round(X), true); ctx.set('py', Math.round(Y)); } });
      f.text(px, py, tx`\(x\)`, { dx: 10, dy: -8, c: 'hl', math: true });

      // the quotient group drawn as a torus of cosets
      const d1 = info.d1, d2 = info.d2;
      const g = L.stage(g2, { w: 100, h: 74, maxH: 400 });
      const X0 = 14, X1 = 92, Y0 = info.d1 === 1 ? 24 : 10, Y1 = info.d1 === 1 ? 46 : 62;
      const shown2 = d2 ? d2 : 9, shown1 = d1 ? d1 : 7;
      const off2 = d2 ? 0 : cls[1] - 4, off1 = d1 ? 0 : cls[0] - 3;
      const gx = (j) => X0 + ((X1 - X0) * (j - off2 + 0.5)) / shown2, gy = (i) => Y0 + ((Y1 - Y0) * (i - off1 + 0.5)) / shown1;
      g.rect(X0, Y0, X1 - X0, Y1 - Y0, { c: 'c3', fill: 'c3', fo: 0.1, w: 1.4 });
      // identified edges: single arrows left/right (when the factor is finite), double arrows top/bottom
      const mark = (p, q, k) => { for (let s = 0; s < k; s++) { const t = 0.5 + (s - (k - 1) / 2) * 0.06; const m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], u = [(q[0] - p[0]) * 0.035, (q[1] - p[1]) * 0.035]; g.arrow([m[0] - u[0], m[1] - u[1]], [m[0] + u[0], m[1] + u[1]], { c: 'c3', w: 1.6 }); } };
      if (d2) { mark([X0, Y0], [X0, Y1], 1); mark([X1, Y0], [X1, Y1], 1); }
      if (d1) { mark([X0, Y0], [X1, Y0], 2); mark([X0, Y1], [X1, Y1], 2); }
      const dense = shown1 * shown2 > 60;
      for (let i = off1; i < off1 + shown1; i++) for (let j = off2; j < off2 + shown2; j++) {
        const here = i === cls[0] && j === cls[1], zero = i === 0 && j === 0;
        g.dot(gx(j), gy(i), { c: here ? 'hl' : zero ? 'c1' : 'muted', r: here ? 6 : zero ? 4.6 : dense ? 2.2 : 3 });
      }
      const e1 = classOf(info, [1, 0]), e2 = classOf(info, [0, 1]);
      const inWin = (k) => k[0] >= off1 && k[0] < off1 + shown1 && k[1] >= off2 && k[1] < off2 + shown2;
      if (inWin(e1)) { g.dot(gx(e1[1]), gy(e1[0]), { c: 'c2', r: 8, hollow: true }); g.text(gx(e1[1]), gy(e1[0]), tx`\([e_1]\)`, { dy: -12, small: true, c: 'c2' }); }
      if (inWin(e2)) { g.dot(gx(e2[1]), gy(e2[0]), { c: 'c4', r: 10, hollow: true }); g.text(gx(e2[1]), gy(e2[0]), tx`\([e_2]\)`, { dy: 24, small: true, c: 'c4' }); }
      g.text((X0 + X1) / 2, Y1 + 5, d2 ? tx`\(\mathbb Z/${d2}\)` : tx`\(\mathbb Z\ (\text{window})\)`, { c: 'ink' });
      if (d1 !== 1) g.text(X0 - 3, (Y0 + Y1) / 2, d1 ? tx`\(\mathbb Z/${d1}\)` : tx`\(\mathbb Z\)`, { anchor: 'end', dy: 5 });
      if (!d2) { g.text(X0 + 1, Y0 - 5, '⋯', { anchor: 'start', c: 'muted' }); g.text(X1 - 1, Y0 - 5, '⋯', { anchor: 'end', c: 'muted' }); }
      L.setText(cap2, idx
        ? T(tx`The quotient \(\mathbb Z^2/\Lambda\cong${d1 === 1 ? '' : `\mathbb Z/${d1}\oplus`}\mathbb Z/${d2}\), one dot per coset, laid out on a rectangle whose opposite sides are glued (arrows): a torus with \(${idx}\) points. The coordinates of a coset are \(Ux\) reduced mod \((d_1,d_2)\), where \(UAV=\operatorname{diag}(d_1,d_2)\). The rings mark the classes of \(e_1\) and \(e_2\), which generate the group.`, tx`商 \(\mathbb Z^2/\Lambda\cong${d1 === 1 ? '' : `\mathbb Z/${d1}\oplus`}\mathbb Z/${d2}\) を、剰余類ごとに 1 点ずつ、向かい合う辺を貼り合わせた（矢印）長方形の上に並べたものです。\(${idx}\) 個の点をもつトーラスです。剰余類の座標は、\(UAV=\operatorname{diag}(d_1,d_2)\) として \(Ux\) を \((d_1,d_2)\) を法として簡約したものです。輪は \(e_1\) と \(e_2\) の類を示し、これらが群を生成します。`)
        : T(tx`Here \(\det A=0\), so \(\Lambda\) does not have full rank and the quotient \(\mathbb Z^2/\Lambda\cong ${d1 ? (d1 > 1 ? `\\mathbb Z/${d1}\\oplus` : '') + '\\mathbb Z' : '\\mathbb Z^2'}\) is infinite: a cylinder of cosets rather than a torus. Only a window of it is drawn, centered on the class of \(x\).`, tx`ここでは \(\det A=0\) なので \(\Lambda\) は階数が足りず、商 \(\mathbb Z^2/\Lambda\cong ${d1 ? (d1 > 1 ? `\\mathbb Z/${d1}\\oplus` : '') + '\\mathbb Z' : '\\mathbb Z^2'}\) は無限群です。剰余類はトーラスではなく円柱をなします。\(x\) の類を中心とする一部分だけを描いています。`));

      L.legend(leg, [{ c: 'c1', kind: 'dot', label: T(tx`\(\Lambda\), the class \(0\)`, tx`\(\Lambda\)、類 \(0\)`) }, { c: 'hl', kind: 'dot', label: T(tx`the coset \(x+\Lambda\)`, tx`剰余類 \(x+\Lambda\)`) }, { c: 'c3', kind: 'fill', label: T(tx`fundamental domain: \(|\det A|\) points`, tx`基本領域：\(|\det A|\) 個の点`) }]);
      const qTeX = idx ? (d1 === 1 ? `\\mathbb Z/${d2}` : `\\mathbb Z/${d1}\\oplus\\mathbb Z/${d2}`) : d1 ? (d1 > 1 ? `\\mathbb Z/${d1}\\oplus\\mathbb Z` : '\\mathbb Z') : '\\mathbb Z^2';
      ctx.readout([
        { k: tx`\(A=(v_1\ v_2)\)`, v: tx`\(${matTeX(A)}\)` },
        { k: T(tx`index \([\mathbb Z^2:\Lambda]=|\det A|\)`, tx`指数 \([\mathbb Z^2:\Lambda]=|\det A|\)`), v: idx ? tx`\(${idx}\)` : tx`\(\infty\)`, tone: 'key' },
        { k: T('points in the domain', '基本領域の点'), v: idx ? tx`\(${inside.size}\)` : tx`\(-\)` },
        { k: T(tx`Smith form \((d_1,d_2)\)`, tx`スミス標準形 \((d_1,d_2)\)`), v: tx`\((${d1},${d2})\)` },
        { k: tx`\(\mathbb Z^2/\Lambda\)`, v: tx`\(${qTeX}\)` },
        { k: T(tx`class of \(x=${vecTeX(x)}\)`, tx`\(x=${vecTeX(x)}\) の類`), v: tx`\(${vecTeX(cls)}\)` },
        { k: T(tx`order of \(x+\Lambda\)`, tx`\(x+\Lambda\) の位数`), v: ord === Infinity ? tx`\(\infty\)` : tx`\(${ord}\)`, tone: 'good' },
      ], !idx ? T(tx`The two vectors are dependent, so they span at most a line and infinitely many cosets remain. Move a handle off the line to get a lattice of finite index.`, tx`2 つのベクトルが一次従属なので、張るのはたかだか直線で、剰余類は無限に残ります。ハンドルを直線から外すと、有限指数の格子になります。`)
        : d1 === 1 ? T(tx`Since \(d_1=\gcd(a,b,c,d)=1\), the quotient is cyclic of order ${idx}: walking along any primitive direction visits every coset. The order of \(x+\Lambda\) is the least \(n\ge1\) with \(nx\in\Lambda\).`, tx`\(d_1=\gcd(a,b,c,d)=1\) なので、商は位数 ${idx} の巡回群です。適当な方向に一歩ずつ進めば、すべての剰余類を訪れます。\(x+\Lambda\) の位数は、\(nx\in\Lambda\) となる最小の \(n\ge1\) です。`)
          : T(tx`Every entry of \(A\) is divisible by \(d_1=${d1}\), so \(\Lambda\subset${d1}\mathbb Z^2\) and the quotient is not cyclic: it is \(\mathbb Z/${d1}\oplus\mathbb Z/${d2}\), and no element has order more than \(${d2}\). The order of \(x+\Lambda\) is the least \(n\ge1\) with \(nx\in\Lambda\).`, tx`\(A\) のどの成分も \(d_1=${d1}\) で割り切れるので \(\Lambda\subset${d1}\mathbb Z^2\) となり、商は巡回群ではありません。\(\mathbb Z/${d1}\oplus\mathbb Z/${d2}\) で、位数が \(${d2}\) を超える元はありません。\(x+\Lambda\) の位数は、\(nx\in\Lambda\) となる最小の \(n\ge1\) です。`));
    },
  };

  /* ================= 3. Q[x]-modules: cyclic submodules and the structure theorem (3D) ================= */
  const CUBE_Q = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
  const CUBE_E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const corners = (a, b, c) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [0, 1, 2].map((k) => (i & 1 ? a[k] : 0) + (i & 2 ? b[k] : 0) + (i & 4 ? c[k] : 0)));
  const PRE3_NAMES = [
    ['a reflection', '鏡映'], ['a shear and a flip', 'せん断と反転'], ['a quarter turn and the identity', '4 分の 1 回転と恒等写像'],
    ['a nilpotent shift', '冪零なずらし'], ['two nilpotent blocks', '2 つの冪零ブロック'], ['a third of a turn about the diagonal', '対角線のまわりの 3 分の 1 回転'],
  ];
  const r1 = (x) => Math.round(x * 10) / 10;
  const norm = (p) => Math.hypot(p[0], p[1], p[2]);
  const sub = (p, q) => p.map((x, i) => x - q[i]);
  const dot3 = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const unit = (p) => { const n = norm(p) || 1; return p.map((x) => x / n); };
  const pr = (p) => [p[0] + 0.48 * p[1], p[2] + 0.3 * p[1]];

  // the lattice of divisors of the minimal polynomial: positions in a 100 x 80 stage
  function hasse(P) {
    const top = minExp(P), divs = divisors(P), nf = top.length;
    const levels = Math.max(...divs.map((d) => d.e.reduce((s, k) => s + k, 0)));
    return divs.map((dv) => {
      const lev = dv.e.reduce((s, k) => s + k, 0);
      const xpos = nf === 1 ? 50 : 50 + (dv.e[0] - dv.e[1] - (top[0] - top[1]) / 2) * 17;
      return { ...dv, x: xpos, y: 9 + (62 * lev) / Math.max(1, levels) };
    });
  }
  function drawHasse(host, P, ann) {
    host.replaceChildren();
    const g = L.stage(host, { w: 100, h: 84, maxH: 360 }), H = hasse(P);
    const divides = (e, f) => e.every((k, i) => k <= f[i]);
    for (const u of H) for (const w of H) if (w.e.reduce((s, k, i) => s + Math.abs(k - u.e[i]), 0) === 1 && divides(u.e, w.e)) {
      const on = ann && divides(ann.e, u.e);
      g.seg([u.x, u.y], [w.x, w.y], { c: on ? 'c3' : 'muted', w: on ? 2.2 : 1.2, op: on ? 0.9 : 0.6 });
    }
    for (const u of H) {
      const isAnn = ann && u.e.every((k, i) => k === ann.e[i]), kills = ann && divides(ann.e, u.e);
      g.dot(u.x, u.y, isAnn ? { c: 'hl', r: 7.5 } : kills ? { c: 'c3', r: 5.5 } : { c: 'muted', r: 5, hollow: true });
      const right = u.x >= 50;
      g.text(u.x, u.y, tx`\(${polyTeX(P, u.e)}\)`, { anchor: right ? 'start' : 'end', dx: right ? 11 : -11, dy: 1, c: isAnn ? 'hl' : 'ink' });
      g.text(u.x, u.y, `${kerDim(P, u.p)}`, { anchor: right ? 'start' : 'end', dx: right ? 11 : -11, dy: 15, small: true, c: 'c3' });
    }
    return g;
  }
  const annTeXOf = (P, ann) => (ann ? polyTeX(P, ann.e) : '1');

  D['mod-cyclic'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const pi = clamp(Math.round(v.A), 0, PRE3.length - 1), P = PRE3[pi];
      const vec = [v.v1, v.v2, v.v3].map((x) => clamp(r1(x), -1.5, 1.5)), vi = vec.map((x) => Math.round(x * 10));
      const ann = annVec(P, vi), dim = krylovDim(P.A, vi), Av = mulVec(P.A, vec), A2v = mulVec(P.A, Av);
      const m = polyOf(P, minExp(P)), cyc = P.inv.length === 1;
      st.cur = { pi, P, vec, ann, dim, Av, A2v };
      const aT = annTeXOf(P, ann), invT = P.inv.map((e) => polyTeX(P, e));
      L.setText(st.cap1, T(tx`\(\mathbb Q^3\) as a module over \(\mathbb Q[x]\), with \(x\) acting as \(A\) (${PRE3_NAMES[pi][0]}). Gold is \(v\), orange \(Av\), violet \(A^2v\). The cyclic submodule \(\mathbb Q[x]v=\operatorname{span}(v,Av,A^2v,\dots)\) is teal: a line, a plane, or all of space, and the box spanned by \(v,Av,A^2v\) (blue) flattens whenever it is not all of space. Drag the gold handle to move \(v\); drag elsewhere to turn the view.`,
        tx`\(x\) が \(A\)（${PRE3_NAMES[pi][1]}）として作用する \(\mathbb Q[x]\) 加群 \(\mathbb Q^3\) です。金色が \(v\)、オレンジが \(Av\)、紫が \(A^2v\) です。巡回部分加群 \(\mathbb Q[x]v=\operatorname{span}(v,Av,A^2v,\dots)\) を青緑で示します。直線か平面か空間全体のどれかで、\(v,Av,A^2v\) が張る箱（青）は、それが空間全体でないかぎりつぶれます。金色のハンドルをドラッグすると \(v\) が動き、それ以外の場所をドラッグすると視点が回ります。`));
      L.setText(st.cap2, T(tx`The monic divisors of the minimal polynomial \(m=${polyTeX(P, minExp(P))}\), each joined to its multiples by one more factor. The small teal number at \(d\) is \(\dim\ker d(A)\), which the structure theorem predicts as \(\sum_i\deg\gcd(d,d_i)\) from the invariant factors \(${invT.join('\\mid ')}\). Gold is the annihilator \(\operatorname{ann}(v)\); the teal nodes are the \(d\) with \(d(A)v=0\), exactly its multiples.`,
        tx`最小多項式 \(m=${polyTeX(P, minExp(P))}\) のモニックな約数を、因子が 1 つ多い倍数と線で結んだものです。\(d\) の小さな青緑の数は \(\dim\ker d(A)\) で、構造定理は単因子 \(${invT.join('\\mid ')}\) からこれを \(\sum_i\deg\gcd(d,d_i)\) と予言します。金色が零化イデアルの生成元 \(\operatorname{ann}(v)\) で、青緑の点は \(d(A)v=0\) となる \(d\)、つまりちょうどその倍数です。`));
      drawHasse(st.g2, P, ann);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'hl', label: tx`\(v\)` }, { c: 'c2', label: tx`\(Av\)` }, { c: 'c4', label: tx`\(A^2v\)` }, { c: 'c3', kind: 'fill', label: T(tx`\(\mathbb Q[x]v\), and the \(d\) with \(d(A)v=0\)`, tx`\(\mathbb Q[x]v\) と、\(d(A)v=0\) となる \(d\)`) }, { c: 'c1', kind: 'fill', label: T(tx`box spanned by \(v,Av,A^2v\)`, tx`\(v,Av,A^2v\) が張る箱`) }]);
      const vol = det([vi, mulVec(P.A, vi), mulVec(P.A, mulVec(P.A, vi))]) / 1000;
      ctx.readout([
        { k: tx`\(A\)`, v: tx`\(${matTeX(P.A)}\)` },
        { k: T('invariant factors', '単因子'), v: tx`\(${invT.join(',\\ ')}\)` },
        { k: T(tx`\(\operatorname{ann}(v)\)`, tx`\(\operatorname{ann}(v)\)`), v: tx`\(${aT}\)`, tone: 'key' },
        { k: T(tx`\(\dim\mathbb Q[x]v=\deg\operatorname{ann}(v)\)`, tx`\(\dim\mathbb Q[x]v=\deg\operatorname{ann}(v)\)`), v: tx`\(${dim}\)`, tone: 'good' },
        { k: tx`\(\det(v,Av,A^2v)\)`, v: tx`\(${fmt(vol, 3)}\)` },
        { k: T('rational canonical form', '有理標準形'), v: tx`\(${matTeX(rationalForm(P))}\)` },
        { k: T(tx`Jordan form over \(\mathbb C\)`, tx`\(\mathbb C\) 上のジョルダン標準形`), v: tx`\(${P.jt}\)` },
      ], dim === 0 ? T(tx`\(v=0\) is killed by every polynomial: \(\operatorname{ann}(0)=(1)\).`, tx`\(v=0\) はどの多項式でも消えます。\(\operatorname{ann}(0)=(1)\) です。`)
        : cyc && dim === 3 ? T(tx`\(v\) generates the whole module: \(\mathbb Q[x]v=\mathbb Q^3\cong\mathbb Q[x]/(${polyTeX(P, minExp(P))})\), and in the basis \(v,Av,A^2v\) the matrix of \(A\) is the companion matrix of \(m=${polyTeXExpanded(m)}\). Almost every \(v\) does this, because the module is cyclic: it has a single invariant factor.`, tx`\(v\) は加群全体を生成します。\(\mathbb Q[x]v=\mathbb Q^3\cong\mathbb Q[x]/(${polyTeX(P, minExp(P))})\) で、基底 \(v,Av,A^2v\) での \(A\) の行列は \(m=${polyTeXExpanded(m)}\) のコンパニオン行列です。この加群は単因子が 1 つだけの巡回加群なので、ほとんどすべての \(v\) がこうなります。`)
          : !cyc ? T(tx`No \(v\) can generate this module: it has two invariant factors \(${invT.join('\\mid ')}\), so \(\deg\operatorname{ann}(v)\le\deg m=${pDeg(m)}<3\) for every \(v\), and the box is always flat. Here \(\operatorname{ann}(v)=${aT}\) and \(\mathbb Q[x]v\cong\mathbb Q[x]/(${aT})\) has dimension ${dim}.`, tx`この加群はどの \(v\) でも生成できません。単因子が \(${invT.join('\\mid ')}\) の 2 つなので、すべての \(v\) で \(\deg\operatorname{ann}(v)\le\deg m=${pDeg(m)}<3\) となり、箱はいつも平らです。ここでは \(\operatorname{ann}(v)=${aT}\) で、\(\mathbb Q[x]v\cong\mathbb Q[x]/(${aT})\) は ${dim} 次元です。`)
            : T(tx`This module is cyclic, but this \(v\) lies in the proper submodule \(\ker d(A)\) for \(d=${aT}\): \(\operatorname{ann}(v)=${aT}\) is a proper divisor of \(m\), and \(\mathbb Q[x]v\) has dimension ${dim}. Move \(v\) off that subspace and it generates everything.`, tx`この加群は巡回加群ですが、この \(v\) は \(d=${aT}\) に対する真の部分加群 \(\ker d(A)\) に入っています。\(\operatorname{ann}(v)=${aT}\) は \(m\) の真の約数で、\(\mathbb Q[x]v\) は ${dim} 次元です。\(v\) をこの部分空間から外すと全体を生成します。`));

      const drawFlat = () => {
        st.v3.replaceChildren();
        const c = st.cur, f = L.fig(st.v3, { x: [-3.6, 4.6], y: [-3, 3.4], equal: true, axes: false, maxH: 440 });
        [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((e, i) => { f.arrow(pr(e.map((x) => -1.8 * x)), pr(e.map((x) => 2.2 * x)), { c: 'muted', w: 1 }); f.text(...pr(e.map((x) => 2.35 * x)), ['x', 'y', 'z'][i], { small: true, c: 'muted' }); });
        if (c.dim === 1) { const u = unit(c.vec); f.seg(pr(u.map((x) => -2.6 * x)), pr(u.map((x) => 2.6 * x)), { c: 'c3', w: 3 }); }
        const Pc = corners(c.vec, c.Av, c.A2v).map(pr);
        for (const q of CUBE_Q) f.poly(q.map((i) => Pc[i]), { c: 'c1', fill: 'c1', fo: 0.06, w: 0.6 });
        [[c.vec, 'hl', tx`\(v\)`], [c.Av, 'c2', tx`\(Av\)`], [c.A2v, 'c4', tx`\(A^2v\)`]].forEach(([p, col, s]) => { if (norm(p) > 1e-9) { f.arrow([0, 0], pr(p), { c: col, w: 2.8 }); f.text(...pr(p), s, { c: col, dx: 8, dy: -6, anchor: 'start' }); } });
        f.handle(...pr(c.vec), { c: 'hl', label: T('the vector v (in the xz-plane of the drawing)', 'ベクトル v（図の xz 平面内）'), onDrag: (X, Y) => { const y0 = c.vec[1]; ctx.set('v1', clamp(r1(X - 0.48 * y0), -1.5, 1.5), true); ctx.set('v3', clamp(r1(Y - 0.3 * y0), -1.5, 1.5)); } });
        L.setText(st.cap1, T(tx`The vectors \(v\), \(Av\), \(A^2v\) in an oblique projection (the 3D view is not available here), with the box they span. Drag the gold point to move \(v\) in its \(x\) and \(z\) coordinates.`, tx`ベクトル \(v\)、\(Av\)、\(A^2v\) と、それらが張る箱を斜投影で描いたものです（ここでは 3D 表示が使えません）。金色の点をドラッグすると、\(v\) の \(x\) 座標と \(z\) 座標が動きます。`));
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: ctx.host.clientWidth < 560 ? 0.95 : 0.82, maxH: 520, camera: [4.9, -5.9, 3.7], target: [0.3, 0, 0.1], fov: 33,
        label: T('A vector, its images under A and the cyclic submodule they span, in 3D. Drag to turn the view; drag the gold handle to move v.', 'ベクトルと A による像、それらが張る巡回部分加群の 3D 図。ドラッグで視点が回り、金色のハンドルをドラッグすると v が動きます。'),
        init(S) {
          st.flat = false; const THREE = S.THREE;
          S.floor({ size: 9, n: 18, z: -2.4 });
          S.axes({ len: 2.2 });
          st.line = S.tube([[0, 0, -1], [0, 0, 1]], { r: 0.03, c: 'c3' });
          st.sheet = S.surface((u, w) => [u, w, 0], { u: [-1, 1], v: [-1, 1], nu: 2, nv: 2, c: 'c3', opacity: 0.22 });
          st.spanLab = S.label('', [0, 0, 0], { math: true, small: true, c: 'c3' });
          const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(36 * 3), 3));
          st.cell = new THREE.Mesh(geo, S.mat('c1', { opacity: 0.28 })); st.cell.castShadow = false; S.add(st.cell);
          st.cellEdges = S.lines(CUBE_E.map(() => [[0, 0, 0], [0, 0, 0]]), { c: 'c1', opacity: 0.9, w: 1.6 });
          st.arr = ['hl', 'c2', 'c4'].map((c, g) => S.arrow([0, 0, 0], [0, 0, 1], { c, r: g ? 0.035 : 0.045 }));
          st.arrLab = [tx`\(v\)`, tx`\(Av\)`, tx`\(A^2v\)`].map((s, g) => S.label(s, [0, 0, 0], { math: true, c: ['hl', 'c2', 'c4'][g], dx: [0, 16, -16][g], dy: [-16, 4, -4][g], align: g === 2 ? 'end' : undefined }));
          st.hdl = S.handle(st.cur.vec, { c: 'hl', r: 0.09, facing: true, onDrag: (q) => {
            const p = [q.x, q.y, q.z].map((x) => clamp(r1(x), -1.5, 1.5));
            ctx.set('v1', p[0], true); ctx.set('v2', p[1], true); ctx.set('v3', p[2]);
            return p;
          } });
          S.fitStage?.();
        },
        update(S) {
          const c = st.cur;
          // keep the whole box in view: step the camera distance in factors of 1.25, along the current viewing direction
          {
            const P = corners(c.vec, c.Av, c.A2v); let R = 0; for (const q of P) R = Math.max(R, norm(q));
            const lev = Math.max(0, Math.ceil(Math.log(Math.max(1, R / 3.4)) / Math.log(1.25) - 1e-9));
            if (st.camLev !== lev) {
              const t0 = st.camTg || [0.3, 0, 0.1], tg = lev ? [0, 1, 2].map((k) => P.reduce((sm, q) => sm + q[k], 0) / 8) : [0.3, 0, 0.1], cp = S.camera.position, d = [cp.x - t0[0], cp.y - t0[1], cp.z - t0[2]], dn = norm(d) || 1; st.camTg = tg;
              const dist = 8.3 * 1.25 ** lev, pos = [0, 1, 2].map((k) => tg[k] + (d[k] / dn) * dist);
              S.look(pos, tg, st.camLev === undefined || lev === 0); st.camLev = lev;
            }
          }
          const P8 = corners(c.vec, c.Av, c.A2v), pos = st.cell.geometry.attributes.position; let t = 0;
          for (const q of CUBE_Q) for (const i of [q[0], q[1], q[2], q[0], q[2], q[3]]) pos.setXYZ(t++, P8[i][0], P8[i][1], P8[i][2]);
          pos.needsUpdate = true; st.cell.geometry.computeVertexNormals(); st.cell.geometry.computeBoundingSphere();
          st.cellEdges.update(CUBE_E.map(([a, b]) => [P8[a], P8[b]]));
          st.cell.visible = c.dim > 0;
          [c.vec, c.Av, c.A2v].forEach((p, g) => { const on = norm(p) > 1e-9; st.arr[g].set([0, 0, 0], on ? p : [0, 0, 1e-6]); st.arr[g].visible = on; st.arrLab[g].set(p.map((x) => x * 1.1)); st.arrLab[g].show(on); });
          st.line.visible = c.dim === 1; st.sheet.visible = c.dim === 2; st.spanLab.show(c.dim === 1 || c.dim === 2);
          if (c.dim === 1) { const u = unit(c.vec); st.line.update([u.map((x) => -2.6 * x), u.map((x) => 2.6 * x)]); st.spanLab.set(u.map((x) => -2.3 * x), tx`\(\mathbb Q[x]v\)`); }
          if (c.dim === 2) {
            const e1 = unit(c.vec); let w = norm(cross(c.vec, c.Av)) > 1e-9 ? c.Av : c.A2v; w = sub(w, e1.map((x) => x * dot3(w, e1))); const e2 = unit(w);
            st.sheet.update((s, r) => [0, 1, 2].map((k) => 2.5 * (s * e1[k] + r * e2[k])));
            st.spanLab.set([0, 1, 2].map((k) => 2.4 * (-e1[k] + e2[k])), tx`\(\mathbb Q[x]v\)`);
          }
          st.hdl.at(c.vec);
          S.invalidate();
        },
        fallback() { st.flat = true; setTimeout(() => drawFlat(), 0); },
      });
      if (st.flat) drawFlat();
    },
  };
})();
