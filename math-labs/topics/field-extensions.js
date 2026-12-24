'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. A number field given by generators and one relation each, Q[g_1, ..., g_r]/(g_i^{d_i} - red_i(g_i)), as a
   *    Q-vector space on the monomials (first generator most significant). Every product is computed exactly with
   *    integers. A tower Q < K < L is a subfield K with a basis d_i over Q and a basis e_j of L over K; the products
   *    d_i e_j are written in the monomial basis of L, and the determinant of that n x n coordinate matrix is non-zero,
   *    which is the tower law [L:Q] = [L:K][K:Q] made explicit. A primitive element has characteristic polynomial
   *    (of its multiplication matrix) equal to its minimal polynomial.
   * 2. GF(p^n) = F_p[x]/(f) for the first primitive monic f in lexicographic order: x generates the multiplicative
   *    group, so every non-zero element is g^i. Elements are integers sum c_k p^k (coefficients of 1, x, ..., x^{n-1}).
   *    Frobenius is i -> p i mod (q - 1) on exponents; its orbits are the roots of the irreducible factors of x^q - x.
   * 3. A cubic field Q(theta), theta^3 = s0 + s1 theta + s2 theta^2, as Q^3. For alpha = a + b theta + c theta^2 the
   *    vectors 1, alpha, alpha^2 span a parallelepiped of volume det[1, alpha, alpha^2], non-zero unless alpha is
   *    rational, and alpha^3 = r0 + r1 alpha + r2 alpha^2 is the first linear relation: the minimal polynomial.
   */
  function algebra(gens) {
    const dims = gens.map((g) => g.deg), n = dims.reduce((a, b) => a * b, 1);
    const exps = Array.from({ length: n }, (_, k) => { const e = new Array(dims.length); let r = k; for (let i = dims.length - 1; i >= 0; i--) { e[i] = r % dims[i]; r = Math.floor(r / dims[i]); } return e; });
    // pw[i][e]: g_i^e reduced to a polynomial of degree < d_i in g_i
    const pw = gens.map((g) => {
      const t = []; let cur = Array.from({ length: g.deg }, (_, k) => (k === 0 ? 1 : 0));
      for (let e = 0; e <= 2 * g.deg; e++) {
        t.push(cur.slice());
        const top = cur[g.deg - 1], nx = [0, ...cur.slice(0, g.deg - 1)];
        for (let k = 0; k < g.deg; k++) nx[k] += top * g.red[k];
        cur = nx;
      }
      return t;
    });
    const mul = (v, w) => {
      const out = new Array(n).fill(0);
      for (let a = 0; a < n; a++) {
        if (!v[a]) continue;
        for (let b = 0; b < n; b++) {
          if (!w[b]) continue;
          let terms = [[0, v[a] * w[b]]];
          for (let i = 0; i < dims.length; i++) {
            const r = pw[i][exps[a][i] + exps[b][i]], nt = [];
            for (const [ix, c] of terms) for (let k = 0; k < dims[i]; k++) if (r[k]) nt.push([ix * dims[i] + k, c * r[k]]);
            terms = nt;
          }
          for (const [ix, c] of terms) out[ix] += c;
        }
      }
      return out;
    };
    const unit = (k) => Array.from({ length: n }, (_, j) => (j === k ? 1 : 0));
    const one = unit(0);
    const pow = (v, k) => { let r = one; for (let i = 0; i < k; i++) r = mul(r, v); return r; };
    // the matrix of multiplication by v: column k is v times the k-th monomial
    const matrix = (v) => { const cols = Array.from({ length: n }, (_, k) => mul(v, unit(k))); return Array.from({ length: n }, (_, i) => cols.map((c) => c[i])); };
    return { n, dims, exps, mul, unit, one, pow, matrix };
  }
  const near0 = (x) => (Math.abs(x - Math.round(x)) < 1e-7 ? Math.round(x) + 0 : x);
  // Faddeev-LeVerrier: coefficients c[k] of x^k in det(xI - A)
  function charPoly(A) {
    const n = A.length, mm = (X, Y) => X.map((r) => Y[0].map((_, j) => r.reduce((s, x, k) => s + x * Y[k][j], 0)));
    const c = new Array(n + 1).fill(0); c[n] = 1;
    let Mk = A.map((r) => r.map(() => 0));
    for (let k = 1; k <= n; k++) {
      Mk = mm(A, Mk).map((r, i) => r.map((x, j) => x + (i === j ? c[n - k + 1] : 0)));
      const AM = mm(A, Mk); let tr = 0; for (let i = 0; i < n; i++) tr += AM[i][i];
      c[n - k] = -tr / k;
    }
    return c.map(near0);
  }
  function det(A) {
    const M = A.map((r) => r.slice()), n = M.length; let d = 1;
    for (let i = 0; i < n; i++) {
      let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
      if (Math.abs(M[p][i]) < 1e-12) return 0;
      if (p !== i) { [M[p], M[i]] = [M[i], M[p]]; d = -d; }
      d *= M[i][i];
      for (let r = i + 1; r < n; r++) { const f = M[r][i] / M[i][i]; for (let c = i; c < n; c++) M[r][c] -= f * M[i][c]; }
    }
    return near0(d);
  }
  const rank = (A) => {
    const M = A.map((r) => r.slice()), rows = M.length, cols = M[0].length; let rk = 0;
    for (let c = 0; c < cols && rk < rows; c++) {
      let p = rk; for (let r = rk + 1; r < rows; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-9) continue;
      [M[p], M[rk]] = [M[rk], M[p]];
      for (let r = rk + 1; r < rows; r++) { const f = M[r][c] / M[rk][c]; for (let k = c; k < cols; k++) M[r][k] -= f * M[rk][k]; }
      rk++;
    }
    return rk;
  };
  // polynomial c[k] x^k as TeX, highest power first
  function polyTex(c, v = 'x') {
    let s = '';
    for (let k = c.length - 1; k >= 0; k--) {
      const a = c[k]; if (!a) continue;
      const mono = k === 0 ? '' : k === 1 ? v : `${v}^{${k}}`, mag = Math.abs(a), coef = mono && mag === 1 ? '' : String(mag);
      s += (a < 0 ? '-' : s ? '+' : '') + coef + mono;
    }
    return s || '0';
  }
  function vecTex(v, mono) {
    let s = '';
    v.forEach((a, k) => {
      if (!a) return;
      const m = mono[k] === '1' ? '' : mono[k], mag = Math.abs(a), coef = m && mag === 1 ? '' : String(mag);
      s += (a < 0 ? '-' : s ? '+' : '') + coef + m;
    });
    return s || '0';
  }

  /* ---- 1. towers ---- */
  const el = (n, ...pairs) => { const v = new Array(n).fill(0); for (const [k, c] of pairs) v[k] += c; return v; };
  const FIELDS = [
    { tex: '\\mathbb Q(\\sqrt2,\\sqrt3)', gens: [{ deg: 2, red: [3, 0] }, { deg: 2, red: [2, 0] }], mono: ['1', '\\sqrt2', '\\sqrt3', '\\sqrt6'],
      prim: [[1, 1], [2, 1]], primTex: '\\sqrt2+\\sqrt3', edges: [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [3, 4]],
      subs: [
        { tex: '\\mathbb Q', pos: [0, 0] },
        { tex: '\\mathbb Q(\\sqrt2)', pos: [-1.05, 0.5], basis: [['1', [[0, 1]]], ['\\sqrt2', [[1, 1]]]], over: [['1', [[0, 1]]], ['\\sqrt3', [[2, 1]]]] },
        { tex: '\\mathbb Q(\\sqrt3)', pos: [0, 0.5], basis: [['1', [[0, 1]]], ['\\sqrt3', [[2, 1]]]], over: [['1', [[0, 1]]], ['\\sqrt2', [[1, 1]]]] },
        { tex: '\\mathbb Q(\\sqrt6)', pos: [1.05, 0.5], basis: [['1', [[0, 1]]], ['\\sqrt6', [[3, 1]]]], over: [['1', [[0, 1]]], ['\\sqrt2', [[1, 1]]]] },
        { tex: '\\mathbb Q(\\sqrt2,\\sqrt3)', pos: [0, 1] },
      ] },
    { tex: '\\mathbb Q(\\sqrt2,\\sqrt[3]{2})', gens: [{ deg: 6, red: [2, 0, 0, 0, 0, 0] }], mono: ['1', '\\sqrt[6]{2}', '\\sqrt[3]{2}', '\\sqrt2', '\\sqrt[3]{4}', '\\sqrt[6]{32}'],
      prim: [[3, 1], [2, 1]], primTex: '\\sqrt2+\\sqrt[3]{2}', edges: [[0, 1], [0, 2], [1, 3], [2, 3]],
      subs: [
        { tex: '\\mathbb Q', pos: [0, 0] },
        { tex: '\\mathbb Q(\\sqrt2)', pos: [-0.85, Math.log(2) / Math.log(6)], basis: [['1', [[0, 1]]], ['\\sqrt2', [[3, 1]]]], over: [['1', [[0, 1]]], ['\\sqrt[3]{2}', [[2, 1]]], ['\\sqrt[3]{4}', [[4, 1]]]] },
        { tex: '\\mathbb Q(\\sqrt[3]{2})', pos: [0.75, Math.log(3) / Math.log(6)], basis: [['1', [[0, 1]]], ['\\sqrt[3]{2}', [[2, 1]]], ['\\sqrt[3]{4}', [[4, 1]]]], over: [['1', [[0, 1]]], ['\\sqrt2', [[3, 1]]]] },
        { tex: '\\mathbb Q(\\sqrt2,\\sqrt[3]{2})', pos: [0, 1] },
      ] },
    { tex: '\\mathbb Q(\\sqrt[3]{2},\\omega)', gens: [{ deg: 3, red: [2, 0, 0] }, { deg: 2, red: [-1, -1] }], mono: ['1', '\\omega', '\\sqrt[3]{2}', '\\omega\\sqrt[3]{2}', '\\sqrt[3]{4}', '\\omega\\sqrt[3]{4}'],
      prim: [[2, 1], [1, 1]], primTex: '\\sqrt[3]{2}+\\omega', edges: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 5], [4, 5]],
      subs: [
        { tex: '\\mathbb Q', pos: [0, 0] },
        { tex: '\\mathbb Q(\\omega)', pos: [-1.3, Math.log(2) / Math.log(6)], basis: [['1', [[0, 1]]], ['\\omega', [[1, 1]]]], over: [['1', [[0, 1]]], ['\\sqrt[3]{2}', [[2, 1]]], ['\\sqrt[3]{4}', [[4, 1]]]] },
        { tex: '\\mathbb Q(\\sqrt[3]{2})', pos: [-0.3, Math.log(3) / Math.log(6)], basis: [['1', [[0, 1]]], ['\\sqrt[3]{2}', [[2, 1]]], ['\\sqrt[3]{4}', [[4, 1]]]], over: [['1', [[0, 1]]], ['\\omega', [[1, 1]]]] },
        { tex: '\\mathbb Q(\\omega\\sqrt[3]{2})', pos: [0.45, Math.log(3) / Math.log(6)], basis: [['1', [[0, 1]]], ['\\omega\\sqrt[3]{2}', [[3, 1]]], ['\\omega^2\\sqrt[3]{4}', [[4, -1], [5, -1]]]], over: [['1', [[0, 1]]], ['\\omega', [[1, 1]]]] },
        { tex: '\\mathbb Q(\\omega^2\\sqrt[3]{2})', pos: [1.2, Math.log(3) / Math.log(6)], basis: [['1', [[0, 1]]], ['\\omega^2\\sqrt[3]{2}', [[2, -1], [3, -1]]], ['\\omega\\sqrt[3]{4}', [[5, 1]]]], over: [['1', [[0, 1]]], ['\\omega', [[1, 1]]]] },
        { tex: '\\mathbb Q(\\sqrt[3]{2},\\omega)', pos: [0, 1] },
      ] },
    { tex: '\\mathbb Q(\\sqrt[4]{2})', gens: [{ deg: 4, red: [2, 0, 0, 0] }], mono: ['1', '\\sqrt[4]{2}', '\\sqrt2', '\\sqrt[4]{8}'],
      prim: [[1, 1]], primTex: '\\sqrt[4]{2}', edges: [[0, 1], [1, 2]],
      subs: [
        { tex: '\\mathbb Q', pos: [0, 0] },
        { tex: '\\mathbb Q(\\sqrt2)', pos: [0, 0.5], basis: [['1', [[0, 1]]], ['\\sqrt2', [[2, 1]]]], over: [['1', [[0, 1]]], ['\\sqrt[4]{2}', [[1, 1]]]] },
        { tex: '\\mathbb Q(\\sqrt[4]{2})', pos: [0, 1] },
      ] },
  ];
  FIELDS.forEach((F) => {
    F.A = algebra(F.gens); const n = F.A.n, all = F.mono.map((m, k) => [m, [[k, 1]]]);
    const top = F.subs.length - 1;
    F.subs[0].basis = [['1', [[0, 1]]]]; F.subs[0].over = all;
    F.subs[top].basis = all; F.subs[top].over = [['1', [[0, 1]]]];
    F.subs.forEach((S) => { S.deg = S.basis.length; S.B = S.basis.map(([t, pr]) => ({ tex: t, v: el(n, ...pr) })); S.O = S.over.map(([t, pr]) => ({ tex: t, v: el(n, ...pr) })); });
    F.primV = el(n, ...F.prim); F.minpoly = charPoly(F.A.matrix(F.primV));
  });
  const prodTex = (d, e) => (d === '1' ? e : e === '1' ? d : `${d}\\,${e}`);
  function tower(fi, ki) {
    const F = FIELDS[fi], K = F.subs[ki], A = F.A, n = A.n, cells = [];
    K.B.forEach((d, i) => K.O.forEach((e, j) => {
      const v = A.mul(d.v, e.v), naive = prodTex(d.tex, e.tex), simple = vecTex(v, F.mono);
      cells.push({ i, j, v, tex: naive, simple, same: naive === simple });
    }));
    const C = Array.from({ length: n }, (_, r) => cells.map((c) => c.v[r]));
    return { F, K, cells, C, det: det(C), b: K.deg, a: K.O.length, n };
  }

  /* ---- 2. finite fields ---- */
  const GF_LIST = [[2, 2], [2, 3], [3, 2], [2, 4], [5, 2], [3, 3], [2, 5], [7, 2]];
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const divisorsOf = (m) => { const d = []; for (let i = 1; i <= m; i++) if (m % i === 0) d.push(i); return d; };
  const mobius = (m) => { let r = 1; for (let p = 2; p * p <= m; p++) if (m % p === 0) { m /= p; if (m % p === 0) return 0; r = -r; } return m > 1 ? -r : r; };
  const irreducibleCount = (p, d) => divisorsOf(d).reduce((s, e) => s + mobius(d / e) * p ** e, 0) / d;
  const phi = (m) => { let r = 0; for (let k = 1; k <= m; k++) if (gcd(k, m) === 1) r++; return r; };
  function gf(p, n) {
    const q = p ** n, m = q - 1;
    const digits = (e) => { const d = []; for (let k = 0; k < n; k++) { d.push(e % p); e = Math.floor(e / p); } return d; };
    const code = (d) => d.reduceRight((s, x) => s * p + x, 0);
    const timesX = (d, c) => { const top = d[n - 1], nx = [0, ...d.slice(0, n - 1)]; return nx.map((x, k) => (((x - top * c[k]) % p) + p) % p); };
    for (let fc = 1; fc < q; fc++) {
      const c = digits(fc); if (c[0] === 0) continue;
      const exp = [], log = new Array(q).fill(-1); let d = digits(1), good = true;
      for (let i = 0; i < m; i++) { const e = code(d); if (log[e] >= 0) { good = false; break; } log[e] = i; exp.push(e); d = timesX(d, c); }
      if (!good || code(d) !== 1) continue;
      const add = (a, b) => { const x = digits(a), y = digits(b); return code(x.map((t, k) => (t + y[k]) % p)); };
      const neg = (a) => code(digits(a).map((t) => (p - t) % p));
      const mul = (a, b) => (a && b ? exp[(log[a] + log[b]) % m] : 0);
      const pow = (a, k) => (a ? exp[(((log[a] * k) % m) + m) % m] : k ? 0 : 1);
      const F = { p, n, q, m, f: [...c, 1], exp, log, digits, code, add, neg, mul, pow };
      F.frob = (i) => (p * i) % m;
      F.orbit = (i) => { const o = [i]; let j = F.frob(i); while (j !== i) { o.push(j); j = F.frob(j); } return o; };
      F.order = (i) => m / gcd(i, m);
      // minimal polynomial over F_p of the element e: product of (x - r) over its Frobenius conjugates
      F.minPoly = (e) => {
        if (e === 0) return [0, 1];
        let poly = [1];
        for (const i of F.orbit(log[e])) {
          const r = exp[i], nx = new Array(poly.length + 1).fill(0);
          for (let k = 0; k <= poly.length; k++) nx[k] = add(k ? poly[k - 1] : 0, k < poly.length ? neg(mul(r, poly[k])) : 0);
          poly = nx;
        }
        return poly;
      };
      F.orbits = () => { const seen = new Set(), out = []; for (let i = 0; i < m; i++) { if (seen.has(i)) continue; const o = F.orbit(i); o.forEach((j) => seen.add(j)); out.push(o); } return out; };
      F.subfield = (dd) => { const step = m / (p ** dd - 1), s = []; for (let i = 0; i < m; i += step) s.push(i); return s; };
      F.tex = (e) => polyTex(digits(e), '\\alpha');
      F.vecStr = (e) => digits(e).slice().reverse().join('');
      return F;
    }
    return null;
  }
  const GF_CACHE = new Map();
  const gfAt = (fi) => { if (!GF_CACHE.has(fi)) GF_CACHE.set(fi, gf(...GF_LIST[fi])); return GF_CACHE.get(fi); };

  /* ---- 3. cubic fields ---- */
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  // all complex roots of a monic polynomial c[k] x^k (Durand-Kerner), sorted by real part, largest first
  function roots(c) {
    const n = c.length - 1, ev = (z) => { let r = [1, 0]; for (let k = n - 1; k >= 0; k--) { r = cmul(r, z); r[0] += c[k]; } return r; };
    let z = Array.from({ length: n }, (_, k) => { let w = [1, 0]; for (let i = 0; i < k; i++) w = cmul(w, [0.4, 0.9]); return w; });
    for (let it = 0; it < 400; it++) {
      z = z.map((zk, k) => { let den = [1, 0]; z.forEach((zj, j) => { if (j !== k) den = cmul(den, [zk[0] - zj[0], zk[1] - zj[1]]); }); const d = cdiv(ev(zk), den); return [zk[0] - d[0], zk[1] - d[1]]; });
    }
    return z.map((w) => [w[0], Math.abs(w[1]) < 1e-9 ? 0 : w[1]]).sort((u, w) => w[0] - u[0] || w[1] - u[1]);
  }
  const CUBICS = [
    { tex: 'x^3-2', s: [2, 0, 0], th: '\\sqrt[3]{2}' },
    { tex: 'x^3-3x-1', s: [1, 3, 0], th: '2\\cos(\\pi/9)' },
    { tex: 'x^3-x-1', s: [1, 1, 0], th: '\\rho\\approx1.3247' },
  ].map((C) => { const f = [-C.s[0], -C.s[1], -C.s[2], 1]; return { ...C, A: algebra([{ deg: 3, red: C.s }]), f, roots: roots(f) }; });
  // discriminant of a cubic x^3 + b2 x^2 + b1 x + b0
  const disc3 = (c) => { const [d, cc, b] = c; return 18 * b * cc * d - 4 * b ** 3 * d + b * b * cc * cc - 4 * cc ** 3 - 27 * d * d; };
  function cubicElement(ci, a, b, c) {
    const C = CUBICS[ci], A = C.A, al = [a, b, c], P = [A.one, al, A.mul(al, al)];
    P.push(A.mul(P[2], al));
    const vol = det([0, 1, 2].map((i) => [P[0][i], P[1][i], P[2][i]]));
    const rational = b === 0 && c === 0, mp = rational ? [-a, 1] : charPoly(A.matrix(al));
    const rel = rational ? null : [-mp[0], -mp[1], -mp[2]];
    const conj = C.roots.map((t) => { const t2 = cmul(t, t); return [a + b * t[0] + c * t2[0], b * t[1] + c * t2[1]]; });
    return { al, P, vol, mp, rel, conj, deg: rational ? 1 : 3, rank: rank([0, 1, 2].map((i) => [P[0][i], P[1][i], P[2][i]])) };
  }

  const M = { algebra, charPoly, det, rank, polyTex, vecTex, FIELDS, tower, GF_LIST, gf, gfAt, gcd, mobius, irreducibleCount, phi, divisorsOf, CUBICS, roots, disc3, cubicElement };
  (window.LabModels = window.LabModels || {})['field-extensions'] = M;

  /* ================= 1. the tower law with explicit bases ================= */
  D['fe-tower'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const fi = clamp(Math.round(v.top), 0, FIELDS.length - 1), F = FIELDS[fi], top = F.subs.length - 1, ki = clamp(Math.round(v.mid), 0, top);
      const tw = tower(fi, ki), K = F.subs[ki], N = tw.cells.length, Ltex = F.tex, Ktex = K.tex, proper = ki > 0 && ki < top;
      const narrow = ctx.host.clientWidth < 560;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);

      /* the lattice of fields */
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The fields between \(\mathbb Q\) and \(L=${Ltex}\), drawn at the height of their degree over \(\mathbb Q\); each line is an inclusion, marked with its degree. Drag the gold point to choose the middle field \(K\): the gold path is the tower \(\mathbb Q\subset K\subset L\).`, tx`\(\mathbb Q\) と \(L=${Ltex}\) の間にある体を、\(\mathbb Q\) 上の次数の高さに描いています。線は包含関係で、その次数を添えてあります。金色の点をドラッグして中間の体 \(K\) を選んでください。金色の道が拡大の塔 \(\mathbb Q\subset K\subset L\) です。`));
      const xr = fi === 2 ? [-1.9, 2.25] : [-1.9, 1.95];
      const f = L.fig(L.h('div', '', c1), { x: xr, y: [-0.13, 1.15], axes: false, grid: false, aspect: narrow ? 0.9 : 0.78, maxH: 430 });
      const degs = [...new Set(F.subs.map((S) => S.deg))];
      f.seg([-1.72, 0], [-1.72, 1], { c: 'muted', w: 1, op: 0.5 });
      degs.forEach((d) => { const y = F.subs.find((S) => S.deg === d).pos[1]; f.seg([-1.76, y], [-1.68, y], { c: 'muted', w: 1 }); f.text(-1.6, y, String(d), { small: true, anchor: 'start', dy: 4, c: 'muted' }); });
      f.text(-1.72, 1.1, tx`\([K:\mathbb Q]\)`, { small: true, c: 'muted' });
      const onPath = (a, b) => proper && ((a === 0 && b === ki) || (a === ki && b === top));
      F.edges.forEach(([a, b]) => {
        const P = F.subs[a].pos, Q = F.subs[b].pos, gold = onPath(a, b), d = F.subs[b].deg / F.subs[a].deg;
        f.seg(P, Q, { c: gold ? 'hl' : 'muted', w: gold ? 4 : 1.4, op: gold ? 1 : 0.8, layer: 'under' });
        const tt = F.edges.length > 5 ? 0.62 : 0.5, mx = P[0] + tt * (Q[0] - P[0]), my = P[1] + tt * (Q[1] - P[1]);
        f.text(mx, my, String(d), { small: true, dx: Q[0] >= P[0] ? -9 : 9, dy: 4, c: gold ? 'ink' : 'muted', anchor: Q[0] >= P[0] ? 'end' : 'start' });
      });
      F.subs.forEach((S, j) => {
        const end = j === 0 || j === top;
        f.dot(S.pos[0], S.pos[1], { c: j === ki ? 'hl' : end ? 'ink' : 'c1', r: j === ki ? 7 : 5.5 });
        f.text(S.pos[0], S.pos[1], tx`\(${S.tex}\)`, { anchor: 'start', dx: 11, dy: j === top ? -4 : j === 0 ? 12 : 4, small: narrow && fi === 2 });
      });
      f.handle(K.pos[0], K.pos[1], { c: 'hl', label: T('the middle field K', '中間の体 K'), onDrag: (x, y) => {
        let best = 0, bd = Infinity; F.subs.forEach((S, j) => { const dd = Math.hypot(S.pos[0] - x, (S.pos[1] - y) * 1.6); if (dd < bd) { bd = dd; best = j; } });
        if (best !== ki) ctx.set('mid', best);
      } });

      /* the product basis and its coordinate matrix */
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Rows: a basis \(d_i\) of \(K\) over \(\mathbb Q\). Columns: a basis \(e_j\) of \(L\) over \(K\). Each cell is the product \(d_ie_j\), rewritten in the standard basis of \(L\) where that changes it.`, tx`行は \(K\) の \(\mathbb Q\) 上の基底 \(d_i\)、列は \(L\) の \(K\) 上の基底 \(e_j\) です。各セルは積 \(d_ie_j\) で、\(L\) の標準基底で書き直すと形が変わるものは書き直してあります。`));
      const rb = tw.b, ca = tw.a, lw = 17, hh = 9, chh = 15, cwid = (100 - lw) / ca, Hg = hh + rb * chh + 1;
      const g = L.stage(L.h('div', '', c2), { w: 100, h: Hg, maxH: narrow ? 340 : 300 });
      K.O.forEach((e, j) => {
        const x0 = lw + j * cwid;
        g.rect(x0 + 0.5, Hg - hh + 0.6, cwid - 1, hh - 1.2, { c: 'c3', fill: 'c3', fo: 0.2, w: 0.8, rx: 2, layer: 'under' });
        g.text(x0 + cwid / 2, Hg - hh / 2, tx`\(${e.tex}\)`, { dy: 4, small: true, layer: 'under' });
      });
      K.B.forEach((d, i) => {
        const y = Hg - hh - (i + 1) * chh;
        g.rect(0.5, y + 0.6, lw - 1.5, chh - 1.2, { c: 'c1', fill: 'c1', fo: 0.2, w: 0.8, rx: 2, layer: 'under' });
        g.text((lw - 1) / 2, y + chh / 2, tx`\(${d.tex}\)`, { dy: 4, small: true, layer: 'under' });
      });
      g.text((lw - 1) / 2, Hg - hh / 2, tx`\(d_i\,e_j\)`, { dy: 4, small: true, c: 'muted', layer: 'under' });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`Column \(k\) holds the coordinates of product \(k\) in the standard basis of \(L\) (warm positive, cool negative). A non-zero determinant means the ${N} products are linearly independent, so they are a basis of \(L\) over \(\mathbb Q\).`, tx`列 \(k\) は、積 \(k\) の \(L\) の標準基底での座標です（暖色が正、寒色が負）。行列式が 0 でなければ ${N} 個の積は一次独立で、\(L\) の \(\mathbb Q\) 上の基底になります。`));
      const n = tw.n, lw2 = 17, hh2 = 7, rh2 = narrow ? 9.5 : 8, cs = (100 - lw2) / n, H2 = hh2 + n * rh2 + 1;
      const mfig = L.stage(L.h('div', '', c2), { w: 100, h: H2, maxH: narrow ? 300 : 260 });
      F.mono.forEach((mo, r) => mfig.text(lw2 - 1.5, H2 - hh2 - (r + 0.5) * rh2, tx`\(${mo}\)`, { dy: 9, small: true, anchor: 'end', layer: 'under' }));
      for (let k = 0; k < N; k++) mfig.text(lw2 + (k + 0.5) * cs, H2 - hh2 / 2, String(k + 1), { dy: 4, small: true, c: 'muted', layer: 'under' });
      const ah = L.h('div', '', c2);

      const draw = (shown, cur) => {
        g.clear('main'); mfig.clear('main');
        tw.cells.forEach((cell, k) => {
          const x0 = lw + cell.j * cwid, y = Hg - hh - (cell.i + 1) * chh, on = k < shown;
          g.rect(x0 + 0.5, y + 0.6, cwid - 1, chh - 1.2, { c: k === cur ? 'hl' : 'muted', fill: k === cur ? 'hl' : 'plate', fo: k === cur ? 0.18 : 1, w: k === cur ? 2.2 : 0.8, rx: 2, layer: 'main' });
          g.text(x0 + 2, y + chh - 3.6, String(k + 1), { small: true, anchor: 'start', c: 'muted', layer: 'main' });
          if (!on) return;
          g.text(x0 + cwid / 2, y + chh * (cell.same ? 0.5 : 0.64), tx`\(${cell.tex}\)`, { dy: 4, small: true, layer: 'main' });
          if (!cell.same) g.text(x0 + cwid / 2, y + chh * 0.27, tx`\(=${cell.simple}\)`, { dy: 4, small: true, c: 'c2', layer: 'main' });
        });
        for (let k = 0; k < shown; k++) for (let r = 0; r < n; r++) {
          const val = tw.C[r][k], x0 = lw2 + k * cs, y = H2 - hh2 - (r + 1) * rh2;
          if (val) mfig.rect(x0 + 0.4, y + 0.4, cs - 0.8, rh2 - 0.8, { c: val > 0 ? 'pos' : 'neg', fill: val > 0 ? 'pos' : 'neg', fo: k === cur ? 0.75 : 0.45, w: 0.6, rx: 1.5, layer: 'main' });
          mfig.text(x0 + cs / 2, y + rh2 / 2, String(val).replace('-', '−'), { dy: 4, small: true, c: val ? 'ink' : 'muted', layer: 'main' });
        }
        if (cur >= 0) mfig.rect(lw2 + cur * cs + 0.1, 0.6, cs - 0.2, H2 - hh2 - 0.6, { c: 'hl', w: 2, rx: 2, layer: 'main' });
      };
      draw(N, -1);
      st.anim = L.animator(ah, (dt, t, lab) => {
        const k = Math.floor(t / 0.6);
        if (k >= N) { draw(N, -1); L.setText(lab, T(tx`\(${tw.b}\times${tw.a}=${N}\) products, determinant \(${tw.det}\)`, tx`\(${tw.b}\times${tw.a}=${N}\) 個の積、行列式 \(${tw.det}\)`)); return false; }
        draw(k + 1, k);
        lab.textContent = T(`product ${k + 1} of ${N}`, `${N} 個中 ${k + 1} 個目の積`);
        return true;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Multiply the two bases', '二つの基底を掛け合わせる') });

      L.legend(L.h('div', '', ctx.host), [{ c: 'hl', kind: 'line', label: T(tx`the tower \(\mathbb Q\subset K\subset L\)`, tx`拡大の塔 \(\mathbb Q\subset K\subset L\)`) }, { c: 'c1', kind: 'fill', label: T(tx`basis of \(K/\mathbb Q\)`, tx`\(K/\mathbb Q\) の基底`) }, { c: 'c3', kind: 'fill', label: T(tx`basis of \(L/K\)`, tx`\(L/K\) の基底`) }, { c: 'pos', kind: 'fill', label: T('positive coordinate', '正の座標') }, ...(tw.C.some((r) => r.some((q) => q < 0)) ? [{ c: 'neg', kind: 'fill', label: T('negative coordinate', '負の座標') }] : [])]);
      ctx.readout([
        { k: T('tower', '塔'), v: tx`\(\mathbb Q\subset ${Ktex}\subset ${Ltex}\)` },
        { k: tx`\([K:\mathbb Q]\)`, v: tx`\(${tw.b}\)` },
        { k: tx`\([L:K]\)`, v: tx`\(${tw.a}\)` },
        { k: tx`\([L:\mathbb Q]\)`, v: tx`\(${tw.a}\times${tw.b}=${n}\)`, tone: 'key' },
        { k: tx`\(\det C\)`, v: tx`\(${tw.det}\)`, tone: tw.det !== 0 ? 'good' : 'warn' },
        { k: T('primitive element', '原始元'), v: tx`\(\theta=${F.primTex}\)` },
        { k: tx`\(m_\theta(x)\)`, v: tx`\(${polyTex(F.minpoly)}\)` },
      ], proper
        ? T(tx`Every element of \(L\) is a combination of the \(e_j\) with coefficients in \(K\), and each coefficient is a combination of the \(d_i\) with rational coefficients, so the ${N} products \(d_ie_j\) span \(L\); the determinant \(${tw.det}\) shows they are also independent. The minimal polynomial of \(\theta\) has degree \(${n}=[L:\mathbb Q]\), so \(L=\mathbb Q(\theta)\).`, tx`\(L\) の元は係数が \(K\) の元である \(e_j\) の一次結合で、その各係数は有理数係数の \(d_i\) の一次結合なので、${N} 個の積 \(d_ie_j\) は \(L\) を張ります。行列式 \(${tw.det}\) から一次独立でもあります。\(\theta\) の最小多項式の次数は \(${n}=[L:\mathbb Q]\) なので \(L=\mathbb Q(\theta)\) です。`)
        : T(tx`With \(K=${ki === 0 ? '\\mathbb Q' : 'L'}\) the tower is trivial: one factor of the degree is 1. Drag the gold point to a field in between to see the degree split as a product.`, tx`\(K=${ki === 0 ? '\\mathbb Q' : 'L'}\) のときは自明な塔で、次数の一方の因子が 1 です。金色の点を途中の体へドラッグすると、次数が積に分かれる様子が見られます。`));
    },
  };

  /* ================= 2. finite fields ================= */
  D['fe-finite-field'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const fi = clamp(Math.round(v.fld), 0, GF_LIST.length - 1), F = gfAt(fi), { p, n, q, m } = F;
      const i = clamp(Math.round(v.a), 0, m - 1), j = clamp(Math.round(v.b), 0, m - 1), view = clamp(Math.round(v.view), 0, 2);
      const a = F.exp[i], b = F.exp[j], ab = F.mul(a, b), apb = F.add(a, b), ord = F.order(i), orb = F.orbit(i), mp = F.minPoly(a);
      const narrow = ctx.host.clientWidth < 560, Fq = `\\mathbb F_{${q}}`;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap = L.h('p', 'lab-cap', c1);
      L.setText(cap, view === 0
        ? T(tx`The ${m} non-zero elements of \(${Fq}\) are the powers \(g^k\) of one element \(g=\alpha\), placed clockwise from \(1\) at the top; \(0\) sits at the center. Multiplying by \(b=g^{j}\) turns the circle by \(j\) steps. The orange star joins \(1,a,a^2,\dots\): it closes after \(\operatorname{ord}(a)\) steps. Drag \(a\) and \(b\).`, tx`\(${Fq}\) の ${m} 個の 0 でない元は一つの元 \(g=\alpha\) の累乗 \(g^k\) で、上の \(1\) から時計回りに並べています。\(0\) は中心です。\(b=g^{j}\) を掛けると円が \(j\) 目盛り回ります。オレンジの星形は \(1,a,a^2,\dots\) を結び、\(\operatorname{ord}(a)\) 歩で閉じます。\(a\) と \(b\) をドラッグしてください。`)
        : view === 1
          ? T(tx`The Frobenius map \(x\mapsto x^{${p}}\) multiplies every exponent by \(${p}\). It is a field automorphism: \((x+y)^{${p}}=x^{${p}}+y^{${p}}\) in characteristic \(${p}\). Its fixed points (gold rings) are exactly \(\mathbb F_{${p}}\); its cycles are the sets of conjugate roots of one irreducible polynomial. Drag \(a\).`, tx`フロベニウス写像 \(x\mapsto x^{${p}}\) はすべての指数を \(${p}\) 倍します。標数 \(${p}\) では \((x+y)^{${p}}=x^{${p}}+y^{${p}}\) なので、これは体の自己同型です。固定点（金色の輪）はちょうど \(\mathbb F_{${p}}\) で、巡回は一つの既約多項式の共役な根の集まりです。\(a\) をドラッグしてください。`)
          : T(tx`A subfield \(\mathbb F_{${p}^d}\) exists exactly when \(d\mid ${n}\), and its non-zero elements are the powers of \(g^{(${m})/(${p}^d-1)}\): a regular polygon inscribed in the circle. Drag \(a\): the smallest subfield that contains it is \(\mathbb F_{${p}}(a)\).`, tx`部分体 \(\mathbb F_{${p}^d}\) が存在するのは \(d\mid ${n}\) のときに限り、その 0 でない元は \(g^{(${m})/(${p}^d-1)}\) の累乗、つまり円に内接する正多角形です。\(a\) をドラッグしてください。それを含む最小の部分体が \(\mathbb F_{${p}}(a)\) です。`));
      const fc = L.fig(L.h('div', '', c1), { x: [-1.48, 1.48], y: [-1.48, 1.48], equal: true, axes: false, grid: false, maxH: 470 });
      const ang = (k) => Math.PI / 2 - (2 * Math.PI * k) / m, P = (k, r = 1) => [r * Math.cos(ang(k)), r * Math.sin(ang(k))];
      const plate = L.cmaps.seq(0);
      fc.raster((x, y) => { const r = Math.hypot(x, y); return r < 0.95 || r > 1.05 ? plate : L.cmaps.phase(Math.PI / 2 - Math.atan2(y, x), 1); }, { res: 2 });
      const posOf = (e) => (e === 0 ? [0, 0] : P(F.log[e]));
      // letter labels, merged where elements coincide
      const tags = new Map(), tag = (e, s) => { const k = e === 0 ? -1 : F.log[e]; tags.set(k, [...(tags.get(k) || []), s]); };
      tag(a, 'a');
      if (view === 0) { tag(b, 'b'); tag(ab, 'ab'); tag(apb, 'a+b'); }
      for (let k = 0; k < m; k++) {
        fc.dot(...P(k), { c: 'ink', r: m > 30 ? 2.4 : 3.2, layer: 'main' });
        if (m <= 26 && !tags.has(k)) fc.text(...P(k, fc.small ? 1.24 : 1.17), F.vecStr(F.exp[k]), { small: true, c: 'muted', dy: 4, layer: 'main' });
      }
      fc.dot(0, 0, { c: 'ink', r: 3.2, layer: 'main' });
      if (!tags.has(-1)) fc.text(0, -0.1, '0', { small: true, c: 'muted', dy: 4, layer: 'main' });
      tags.forEach((list, k) => { const pos = k < 0 ? [0.0, -0.13] : P(k, fc.small ? 1.24 : 1.2); fc.text(pos[0], pos[1], tx`\(${list.join('=')}\)`, { dy: 9, c: 'ink', layer: 'main' }); });

      if (view === 0) {
        const star = (kmax) => {
          fc.clear('over');
          const pts = []; for (let k = 0; k <= kmax; k++) pts.push(P((i * k) % m));
          if (pts.length > 1) fc.line(pts, { c: 'c2', w: 2, op: 0.9, layer: 'over' });
          for (let k = 0; k < Math.min(kmax + 1, ord); k++) fc.dot(...P((i * k) % m), { c: 'c2', r: 4.6, layer: 'over' });
        };
        if (j > 0) {
          const arc = L.sample(0, 1, 80, (t) => P(i + j * t, 0.8));
          fc.line(arc, { c: 'c3', w: 2.2, arrow: true });
          fc.text(...P(i + j / 2, 0.66), tx`\(\times b\)`, { small: true, dy: 4, c: 'c3', layer: 'main' });
        }
        fc.circle(...posOf(ab), 0.075, { c: 'c3', w: 2.4 });
        fc.circle(...posOf(apb), 0.1, { c: 'c4', w: 2.2 });
        star(ord);
        st.anim = L.animator(L.h('div', '', c1), (dt, t, lab) => {
          const k = Math.floor(t / 0.4);
          if (k >= ord) { star(ord); L.setText(lab, T(tx`\(a^{${ord}}=1\): \(a\) has order \(${ord}\)`, tx`\(a^{${ord}}=1\)：\(a\) の位数は \(${ord}\)`)); return false; }
          star(k); L.setText(lab, tx`\(a^{${k}}=g^{${(i * k) % m}}\)`);
          return true;
        }, { autoplay: false, once: true, initialT: 999, playLabel: T('Walk through the powers of a', 'a の累乗をたどる') });
        fc.handle(...P(j), { c: 'c1', label: T('the element b', '元 b'), onDrag: (x, y) => { const k = nearestK(x, y); if (k !== j) ctx.set('b', k); } });
      } else if (view === 1) {
        const orbits = F.orbits(), inA = new Set(orb);
        for (const o of orbits) {
          const d = o.length;
          for (const k of o) {
            const t = F.frob(k), hot = inA.has(k);
            if (t === k) { fc.circle(...P(k), 0.075, { c: 'hl', w: 2.4 }); continue; }
            const A0 = P(k, 0.97), B0 = P(t, 0.97), L0 = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]), sh = Math.min(0.07, L0 * 0.25);
            const u = [(B0[0] - A0[0]) / L0, (B0[1] - A0[1]) / L0];
            fc.line([[A0[0] + u[0] * sh, A0[1] + u[1] * sh], [B0[0] - u[0] * sh, B0[1] - u[1] * sh]], { c: hot ? 'hl' : d === n ? 'c1' : 'c3', w: hot ? 2.6 : 1.3, op: hot ? 1 : 0.75, arrow: true, layer: hot ? 'over' : 'main' });
          }
        }
      } else {
        const divs = divisorsOf(n).filter((d) => d < n);
        divs.forEach((d) => {
          const logs = F.subfield(d), tok = d === 1 ? 'c4' : 'c3', pts = logs.map((k) => P(k));
          if (pts.length >= 3) fc.poly(pts, { c: tok, fill: tok, fo: 0.12, w: 2.2 });
          else if (pts.length === 2) fc.seg(pts[0], pts[1], { c: tok, w: 2.2 });
          pts.forEach((pt) => fc.circle(pt[0], pt[1], 0.08, { c: tok, w: 2.2 }));
        });
        const sub = F.subfield(orb.length);
        if (orb.length < n && sub.length >= 2) fc.line([...sub.map((k) => P(k)), P(sub[0])], { c: 'hl', w: 1.6, dash: '5 4', layer: 'over' });
      }
      function nearestK(x, y) { return ((Math.round(((Math.PI / 2 - Math.atan2(y, x)) * m) / (2 * Math.PI)) % m) + m) % m; }
      fc.handle(...P(i), { c: 'hl', label: T('the element a', '元 a'), onDrag: (x, y) => { const k = nearestK(x, y); if (k !== i) ctx.set('a', k); } });

      /* addition and multiplication tables, rows and columns in the order 0, 1, g, g^2, ... */
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Addition (top) and multiplication (bottom) tables of \(${Fq}\), with rows and columns in the order \(0,1,g,g^2,\dots\) and each entry colored by its exponent as on the ring (blank for \(0\)). In this order multiplication is a cyclic shift; addition is not, and the gold row, column and cell mark \(a\), \(b\) and the result.`, tx`\(${Fq}\) の加法表（上）と乗法表（下）です。行と列は \(0,1,g,g^2,\dots\) の順で、各成分は円環と同じく指数で色分けしています（\(0\) は空白）。この順序では乗法は巡回的なずらしですが、加法はそうなりません。金色の行・列・セルが \(a\)、\(b\) と結果を示します。`));
      const colOf = (e) => (e === 0 ? plate : L.cmaps.phase((2 * Math.PI * F.log[e]) / m, 1));
      const order = [0, ...F.exp], idx = (e) => (e === 0 ? 0 : F.log[e] + 1);
      const table = (op) => {
        const tf = L.fig(L.h('div', '', c2), { x: [0, q], y: [0, q], equal: true, axes: false, grid: false, maxH: narrow ? 300 : 236 });
        const cv = tf.raster(() => 0, { pixel: true, refine: false, res: 8 });
        cv.width = q; cv.height = q;
        const g2 = cv.getContext('2d'), img = g2.createImageData(q, q);
        for (let r = 0; r < q; r++) for (let c = 0; c < q; c++) { const col = colOf(op(order[r], order[c])), k = (r * q + c) * 4; img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = 255; }
        g2.putImageData(img, 0, 0);
        tf.rect(0, 0, q, q, { c: 'muted', w: 1 });
        const ra = idx(a), cb = idx(b);
        tf.rect(0, q - ra - 1, q, 1, { c: 'hl', w: 2.2 });
        tf.rect(cb, 0, 1, q, { c: 'hl', w: 2.2 });
        tf.rect(cb, q - ra - 1, 1, 1, { c: 'ink', w: 3 });
      };
      table(F.add);
      table(F.mul);

      const leg = view === 0
        ? [{ c: 'hl', kind: 'dot', label: tx`\(a\)` }, { c: 'c1', kind: 'dot', label: tx`\(b\)` }, { c: 'c2', kind: 'line', label: T(tx`powers of \(a\)`, tx`\(a\) の累乗`) }, { c: 'c3', kind: 'line', label: T(tx`\(a\mapsto ab\)`, tx`\(a\mapsto ab\)`) }, { c: 'c4', kind: 'dot', label: tx`\(a+b\)` }]
        : view === 1
          ? [{ c: 'hl', kind: 'line', label: T(tx`the conjugates of \(a\)`, tx`\(a\) の共役`) }, { c: 'c1', kind: 'line', label: T(tx`cycles of length ${n}`, tx`長さ ${n} の巡回`) }, ...(divisorsOf(n).length > 2 ? [{ c: 'c3', kind: 'line', label: T('shorter cycles', 'より短い巡回') }] : []), { c: 'hl', kind: 'dot', label: T(tx`fixed: \(\mathbb F_{${p}}^\times\)`, tx`固定点：\(\mathbb F_{${p}}^\times\)`) }]
          : [{ c: 'c4', kind: 'fill', label: tx`\(\mathbb F_{${p}}\)` }, ...divisorsOf(n).filter((d) => d > 1 && d < n).map((d) => ({ c: 'c3', kind: 'fill', label: tx`\(\mathbb F_{${p ** d}}\)` })), { c: 'hl', kind: 'line', label: T(tx`\(\mathbb F_{${p}}(a)\)`, tx`\(\mathbb F_{${p}}(a)\)`) }];
      L.legend(L.h('div', '', ctx.host), leg);
      const counts = divisorsOf(n).map((d) => ({ d, orbits: F.orbits().filter((o) => o.length === d).length + (d === 1 ? 1 : 0), irr: irreducibleCount(p, d) }));
      const items = [
        { k: T('field', '体'), v: tx`\(${Fq}=\mathbb F_{${p}}[\alpha]/(${polyTex(F.f, '\\alpha')})\)` },
        { k: tx`\(a\)`, v: tx`\(g^{${i}}=${F.tex(a)}\)`, tone: 'key' },
        { k: tx`\(\operatorname{ord}(a)\)`, v: tx`\(${m}/\gcd(${i},${m})=${ord}\)` },
      ];
      if (view === 0) items.push(
        { k: tx`\(b\)`, v: tx`\(g^{${j}}=${F.tex(b)}\)` },
        { k: tx`\(ab\)`, v: tx`\(g^{${(i + j) % m}}=${F.tex(ab)}\)` },
        { k: tx`\(a+b\)`, v: tx`\(${F.tex(apb)}\)` + (apb ? tx`\(\;=g^{${F.log[apb]}}\)` : '') },
      );
      items.push(
        { k: tx`\(a^{${p}}\)`, v: tx`\(g^{${F.frob(i)}}=${F.tex(F.pow(a, p))}\)` },
        { k: tx`\(m_a(x)\)`, v: tx`\(${polyTex(mp)}\)`, tone: 'good' },
        { k: T('primitive elements', '原始元の数'), v: tx`\(\varphi(${m})=${phi(m)}\)` },
      );
      if (view === 1) items.push({ k: T('cycles by length', '長さごとの巡回'), v: counts.map((c) => tx`\(${c.d}:${c.orbits}\)`).join(T(', ', '、')) });
      ctx.readout(items, view === 1
        ? T(tx`Counting the cycles of Frobenius on all of \(${Fq}\) (with \(0\)) gives the number of monic irreducible polynomials of each degree over \(\mathbb F_{${p}}\): ${counts.map((c) => `${c.irr} of degree ${c.d}`).join(', ')}, and \(${counts.map((c) => `${c.d}\\cdot${c.irr}`).join('+')}=${q}\).`, tx`フロベニウス写像の巡回を \(${Fq}\) 全体（\(0\) を含む）で数えると、\(\mathbb F_{${p}}\) 上の各次数のモニック既約多項式の数になります。${counts.map((c) => `次数 ${c.d} が ${c.irr} 個`).join('、')}で、\(${counts.map((c) => `${c.d}\\cdot${c.irr}`).join('+')}=${q}\) です。`)
        : T(tx`\(a\) has ${orb.length} distinct conjugates \(a,a^{${p}},\dots\), so its minimal polynomial over \(\mathbb F_{${p}}\) has degree ${orb.length} and \(\mathbb F_{${p}}(a)=\mathbb F_{${p ** orb.length}}\). ${ord === m ? tx`Its powers reach every non-zero element: \(a\) is a primitive element.` : tx`Its powers reach only ${ord} of the ${m} non-zero elements.`}`, tx`\(a\) の相異なる共役 \(a,a^{${p}},\dots\) は ${orb.length} 個なので、\(\mathbb F_{${p}}\) 上の最小多項式の次数は ${orb.length} で、\(\mathbb F_{${p}}(a)=\mathbb F_{${p ** orb.length}}\) です。${ord === m ? 'その累乗は 0 でないすべての元に届くので、\\(a\\) は原始元です。' : `その累乗が届くのは 0 でない ${m} 個の元のうち ${ord} 個だけです。`}`));
    },
  };

  /* ================= 3. minimal polynomials in a cubic field (3D) ================= */
  const VTOK = ['muted', 'hl', 'c1', 'c2'], VNAME = ['1', '\\alpha', '\\alpha^2', '\\alpha^3'], BASIS3 = ['1', '\\theta', '\\theta^2'], COORD = ['a', 'b', 'c'];
  const BOX = 3;
  const add3 = (u, w) => [u[0] + w[0], u[1] + w[1], u[2] + w[2]], sc3 = (u, k) => [u[0] * k, u[1] * k, u[2] * k];
  // the relation alpha^3 = r0 + r1 alpha + r2 alpha^2 as a path of three steps from the origin
  const relPath = (E) => { if (!E.rel) return null; const p0 = [0, 0, 0], p1 = sc3(E.P[0], E.rel[0]), p2 = add3(p1, sc3(E.P[1], E.rel[1])), p3 = add3(p2, sc3(E.P[2], E.rel[2])); return [p0, p1, p2, p3]; };
  const scaleOf = (E) => { const path = relPath(E) || []; const mx = Math.max(1, ...E.P.flat().map(Math.abs), ...path.flat().map(Math.abs)); return mx <= BOX ? 1 : 2 ** Math.ceil(Math.log2(mx / BOX)); };
  const fmtC = (z) => { const r = z[0].toFixed(4), im = Math.abs(z[1]).toFixed(4); return Math.abs(z[1]) < 1e-9 ? r : `${r}${z[1] < 0 ? '-' : '+'}${im}i`; };
  const cubeFaces = (u, w, x) => {
    const O = [0, 0, 0], V = [O, u, w, x, add3(u, w), add3(u, x), add3(w, x), add3(add3(u, w), x)];
    const quads = [[0, 1, 4, 2], [0, 2, 6, 3], [0, 3, 5, 1], [7, 5, 3, 6], [7, 6, 2, 4], [7, 4, 1, 5]];
    const edges = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 4], [2, 6], [3, 5], [3, 6], [4, 7], [5, 7], [6, 7]];
    return { V, quads, edges };
  };

  function drawSide(ctx, st) {
    const { E, ci } = st.cur, C = CUBICS[ci];
    st.g2.replaceChildren(); st.g3.replaceChildren();
    const re = E.conj.map((z) => z[0]), lo0 = Math.min(...re), hi0 = Math.max(...re), mid = (lo0 + hi0) / 2, half = Math.max(2, (hi0 - lo0) / 2 + 1);
    const lo = mid - half, hi = mid + half, mf = (x) => E.mp.reduceRight((s, k) => s * x + k, 0);
    const samples = L.sample(lo, hi, 240, (x) => [x, mf(x)]);
    const between = samples.filter((pt) => pt[0] >= lo0 - 0.6 && pt[0] <= hi0 + 0.6).map((pt) => Math.abs(pt[1]));
    const Y = Math.max(2, 1.25 * Math.max(...between));
    L.setText(st.cap2, T(tx`The graph of \(m_\alpha(x)\) on the real line. Its real roots are the real conjugates of \(\alpha\); gold is \(\alpha\) itself, with \(\theta=${C.th}\).`, tx`実数直線上の \(m_\alpha(x)\) のグラフです。実数の根は \(\alpha\) の実共役で、金色が \(\theta=${C.th}\) としたときの \(\alpha\) 自身です。`));
    const f = L.fig(st.g2, { x: [lo, hi], y: [-Y, Y], aspect: 0.62, maxH: 280, xlabel: tx`\(x\)`, ylabel: tx`\(m_\alpha(x)\)` });
    let seg = [];
    const flush = () => { if (seg.length > 1) f.line(seg, { c: 'c1', w: 2.2 }); seg = []; };
    for (const pt of samples) { if (Math.abs(pt[1]) <= 1.05 * Y) seg.push(pt); else flush(); }
    flush();
    f.hline(0, { c: 'muted', w: 1 });
    E.conj.forEach((z, k) => { if (Math.abs(z[1]) < 1e-9) f.dot(z[0], 0, { c: k === 0 ? 'hl' : 'c2', r: k === 0 ? 6.5 : 5 }); });
    f.hover((x) => ({ x, y: mf(x), text: tx`\(m_\alpha(${x.toFixed(2)})=${mf(x).toFixed(3)}\)` }));

    L.setText(st.cap3, T(tx`All three conjugates \(a+b\theta_k+c\theta_k^2\) in the complex plane, one for each root \(\theta_k\) of \(${C.tex}\): the roots of \(m_\alpha\).${E.deg === 1 ? ' For rational \\(\\alpha\\) they coincide.' : ''}`, tx`\(${C.tex}\) の根 \(\theta_k\) ごとの共役 \(a+b\theta_k+c\theta_k^2\) を複素平面に描いています。これが \(m_\alpha\) の根です。${E.deg === 1 ? '\\(\\alpha\\) が有理数なら三つは一致します。' : ''}`));
    const hy = Math.max(0.9, 1.6 * Math.max(...E.conj.map((z) => Math.abs(z[1]))));
    const g = L.fig(st.g3, { x: [lo, hi], y: [-hy, hy], equal: true, maxH: 230, xlabel: T('real part', '実部'), ylabel: T('imaginary part', '虚部') });
    g.hline(0, { c: 'muted', w: 1 }); g.vline(0, { c: 'muted', w: 1 });
    E.conj.slice().reverse().forEach((z, kk) => { const k = 2 - kk; g.dot(z[0], z[1], { c: k === 0 ? 'hl' : 'c2', r: k === 0 ? 6.5 : 5 }); });
    g.text(E.conj[0][0], E.conj[0][1], tx`\(\alpha\)`, { dy: -10, c: 'ink' });
  }

  function drawFlat(ctx, st) {
    const { E, s } = st.cur;
    st.v3.replaceChildren();
    const pr = (u) => [u[0] / s + 0.5 * (u[1] / s), u[2] / s + 0.32 * (u[1] / s)];
    const f = L.fig(st.v3, { x: [-3.4, 3.8], y: [-3.1, 3.4], equal: true, axes: false, grid: false, maxH: 460 });
    for (let k = 0; k < 3; k++) { const e = [0, 0, 0]; e[k] = BOX * s; f.seg(pr(sc3(e, -1)), pr(e), { c: 'muted', w: 1, op: 0.6 }); f.text(...pr(sc3(e, 1.08)), tx`\(${COORD[k]}\)`, { small: true, c: 'muted' }); }
    const { V, quads } = cubeFaces(E.P[0], E.P[1], E.P[2]);
    quads.forEach((qd) => f.poly(qd.map((k) => pr(V[k])), { c: 'c1', fill: 'c1', fo: 0.07, w: 0.8, op: 0.6 }));
    const path = relPath(E);
    if (path) for (let k = 0; k < 3; k++) f.arrow(pr(path[k]), pr(path[k + 1]), { c: 'c3', w: 2, dash: '5 3' });
    E.P.forEach((u, k) => { f.arrow([0, 0], pr(u), { c: VTOK[k], w: k === 1 ? 3 : 2.2 }); f.text(...pr(u), tx`\(${VNAME[k]}\)`, { dy: -8 }); });
    L.setText(st.cap1, T(tx`\(\mathbb Q(\theta)\) as a three-dimensional space over \(\mathbb Q\), in an oblique drawing (the 3D view is not available here), scale \(1:${s}\). The vectors \(1,\alpha,\alpha^2\) span the blue box; the dashed teal path \(r_0\cdot1+r_1\alpha+r_2\alpha^2\) lands on \(\alpha^3\).`, tx`\(\mathbb Q(\theta)\) を \(\mathbb Q\) 上の 3 次元空間として斜投影で描いています（ここでは 3D 表示が使えません）。縮尺は \(1:${s}\) です。ベクトル \(1,\alpha,\alpha^2\) が青い箱を張り、青緑の破線の道 \(r_0\cdot1+r_1\alpha+r_2\alpha^2\) が \(\alpha^3\) に届きます。`));
  }

  // Labels in the screen: each stands off its tip, away from the origin, and the angles between them are opened until no two crowd.
  // It runs on every drawn frame, so the labels keep their places while the view turns.
  function nearLabels(S, items, off, gap, ring = 0) {
    const w = S.canvas.clientWidth, h = S.canvas.clientHeight, cam = S.camera, V3 = S.THREE.Vector3; cam.updateMatrixWorld();
    const px = (p) => { const q = new V3(p[0], p[1], p[2]).project(cam); return [((q.x + 1) / 2) * w, ((1 - q.y) / 2) * h]; }, z0 = new V3(0, 0, 0).project(cam).z, o = px([0, 0, 0]);
    const ls = items.map(({ lab, tip }) => { const q = px(tip), x = q[0] - o[0], y = q[1] - o[1]; return { lab, r: Math.hypot(x, y), a: Math.atan2(y, x) }; }).sort((a, b) => a.a - b.a), n = ls.length, g = Math.min(gap, (1.9 * Math.PI) / n);
    if (n > 1) for (let k = 0; k < 80; k++) for (let i = 0; i < n; i++) { const A = ls[i], B = ls[(i + 1) % n], d = B.a - A.a + (i === n - 1 ? 2 * Math.PI : 0); if (d < g) { A.a -= (g - d) / 2; B.a += (g - d) / 2; } }
    for (const l of ls) { const r = Math.max(l.r + off, ring * h), x = Math.min(w - 22, Math.max(22, o[0] + r * Math.cos(l.a))), y = Math.min(h - 40, Math.max(x > w - 130 ? 58 : 18, o[1] + r * Math.sin(l.a))); l.lab.p = new V3((x / w) * 2 - 1, 1 - (y / h) * 2, z0).unproject(cam); }
  }
  // a camera along direction dir, set back and centered so that the points fill the given share of the frame (on a phone the frame is taller)
  function fitView(pts, dir, fov, aspect, fill = 0.86) {
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
    const n = unit(dir), r = unit(cross([0, 0, 1], n)), u = cross(n, r), asp = window.innerWidth <= 600 ? Math.max(aspect, 0.8) : aspect, ty = Math.tan(fov * Math.PI / 360), txx = ty / asp;
    let c = [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length), d = 3 * Math.max(...pts.map((p) => Math.hypot(...p.map((x, i) => x - c[i]))), 1e-3);
    for (let k = 0; k < 60; k++) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of pts) { const q = p.map((x, i) => x - c[i]), z = Math.max(0.05 * d, d - dot(q, n)), X = dot(q, r) / (z * txx), Y = dot(q, u) / (z * ty); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      const cx = (x0 + x1) / 2 * d * txx, cy = (y0 + y1) / 2 * d * ty; c = c.map((x, i) => x + 0.8 * (r[i] * cx + u[i] * cy));
      d *= 1 + 0.8 * (Math.max(x1 - x0, y1 - y0) / 2 / fill - 1);
    }
    return { camera: c.map((x, i) => x + n[i] * d), target: c };
  }
  // keep a changing figure in frame: refit along the reader's own line of sight when its size changes, never under a drag
  function keepFramed(S, st, key, pts, dir, fov, aspect, fill) {
    if (st.fitKey === key) return;
    if (S.wrap.classList.contains('is-dragging')) { if (!st.fitWait) { st.fitWait = true; S.canvas.addEventListener('pointerup', () => { st.fitWait = false; setTimeout(() => st.refit?.(), 30); }, { once: true }); } return; }
    const first = st.fitKey === undefined; st.fitKey = key; if (first) return;
    const cam = S.camera.position.clone(), tgt = S.controls.target.clone(), home = fitView(pts, dir, fov, aspect, fill), n = cam.clone().sub(tgt), w = fitView(pts, [n.x, n.y, n.z], fov, aspect, fill);
    S.look(home.camera, home.target, true); S.look(w.camera, w.target);
  }
  // what the scene must show at the current alpha: the four vectors, the box, the path, and the lattice while it is large
  const CDIR = [10.1, -12.2, 7.3];
  const cubicPts = ({ E, s }) => { const Q = E.P.map((u) => sc3(u, 1 / s)); return [[0, 0, 0], ...Q, ...cubeFaces(Q[0], Q[1], Q[2]).V, ...(relPath(E) || []).map((u) => sc3(u, 1 / s)), ...[-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [(2 * x) / s, (2 * y) / s, (2 * z) / s])))]; };
  D['fe-minimal-polynomial'] = {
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
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const ci = clamp(Math.round(v.fld), 0, CUBICS.length - 1), a = clamp(Math.round(v.a), -2, 2), b = clamp(Math.round(v.b), -2, 2), c = clamp(Math.round(v.c), -2, 2);
      const C = CUBICS[ci], E = cubicElement(ci, a, b, c), s = scaleOf(E);
      st.cur = { ci, a, b, c, E, s };
      drawSide(ctx, st);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'muted', label: tx`\(1\)` }, { c: 'hl', label: T(tx`\(\alpha\) (drag it)`, tx`\(\alpha\)（ドラッグできます）`) }, { c: 'c1', label: tx`\(\alpha^2\)` }, { c: 'c2', label: tx`\(\alpha^3\)` }, { c: 'c3', label: T(tx`\(r_0\cdot1+r_1\alpha+r_2\alpha^2\)`, tx`\(r_0\cdot1+r_1\alpha+r_2\alpha^2\)`) }, { c: 'c1', kind: 'fill', label: T(tx`box on \(1,\alpha,\alpha^2\)`, tx`\(1,\alpha,\alpha^2\) の張る箱`) }]);
      const Atex = vecTex(E.P[1], BASIS3);
      ctx.readout([
        { k: T('field', '体'), v: tx`\(\mathbb Q(\theta),\ ${C.tex.replace(/x/g, '\\theta')}=0\)` },
        { k: tx`\(\alpha\)`, v: tx`\(${Atex}\)`, tone: 'key' },
        { k: tx`\(\alpha^2\)`, v: tx`\(${vecTex(E.P[2], BASIS3)}\)` },
        { k: tx`\(\alpha^3\)`, v: tx`\(${vecTex(E.P[3], BASIS3)}\)` },
        { k: tx`\(\det[1,\alpha,\alpha^2]\)`, v: tx`\(${E.vol}\)`, tone: E.vol ? 'good' : 'warn' },
        { k: T('first relation', '最初の関係式'), v: E.rel ? tx`\(\alpha^3=${polyTex(E.rel, '\\alpha')}\)` : tx`\(\alpha=${a}\)` },
        { k: tx`\(m_\alpha(x)\)`, v: tx`\(${polyTex(E.mp)}\)`, tone: 'key' },
        { k: tx`\([\mathbb Q(\alpha):\mathbb Q]\)`, v: tx`\(${E.deg}\)` },
        { k: T('conjugates', '共役'), v: tx`\(${E.conj.map(fmtC).join(',\\ ')}\)` },
      ], E.deg === 3
        ? T(tx`Four vectors in a three-dimensional space are always dependent, so \(\alpha^3\) is a rational combination of \(1,\alpha,\alpha^2\). The box has volume \(${E.vol}\neq0\), so no smaller relation exists, and the relation is the minimal polynomial: it equals the characteristic polynomial of multiplication by \(\alpha\).`, tx`3 次元空間の 4 本のベクトルは必ず一次従属なので、\(\alpha^3\) は \(1,\alpha,\alpha^2\) の有理数係数の一次結合です。箱の体積は \(${E.vol}\neq0\) なので、より次数の低い関係はなく、この関係が最小多項式です。これは \(\alpha\) 倍写像の固有多項式と一致します。`)
        : T(tx`With \(b=c=0\) the element is rational: \(1\), \(\alpha\) and \(\alpha^2\) lie on one line, the box is flat, and already \(\alpha-${a}\cdot1=0\). Every non-rational element of a cubic field has degree 3, since the degree divides 3.`, tx`\(b=c=0\) なら元は有理数で、\(1\)、\(\alpha\)、\(\alpha^2\) は一直線上にあり、箱はつぶれ、すでに \(\alpha-${a}\cdot1=0\) です。次数は 3 を割り切るので、3 次体の有理数でない元の次数はすべて 3 です。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.9, maxH: 560, ...fitView(cubicPts(st.cur), CDIR, 26, 0.9, 0.8), fov: 26, minDistance: 1,
        label: T('The cubic field as a 3D space. Drag to turn the view; drag the gold handle to move alpha.', '3 次体を 3D 空間として描いています。ドラッグで視点が回り、金色のハンドルで α を動かせます。'),
        init(S) {
          st.flat = false; const THREE = S.THREE;
          st.fitKey = undefined; st.refit = () => ctx.redraw(); st.axes = S.lines([], { c: 'muted', opacity: 0.7, w: 1.4 });
          st.axLab = [0, 1, 2].map((k) => { const e = [0, 0, 0]; e[k] = BOX + 0.45; return S.label(tx`\(${COORD[k]}\)`, e, { small: true, c: 'muted', align: 'middle', dy: 8 }); });
          st.lat = S.points([], { c: 'muted', r: 0.026, max: 125 });
          st.box = new THREE.Mesh(new THREE.BufferGeometry(), S.mat('c1', { opacity: 0.17, rough: 0.5 }));
          st.box.material.side = THREE.DoubleSide; st.box.material.depthWrite = false; st.box.castShadow = false; st.box.userData.noOcclude = true; S.add(st.box);
          st.boxEdges = S.lines([], { c: 'c1', opacity: 0.8, w: 1.6 });
          st.arrO = [0, 1, 2, 3].map((k) => ({ c: VTOK[k], r: 0.03 })); st.rarrO = [0, 1, 2].map(() => ({ c: 'c3', r: 0.02 }));   // the radii follow the zoom
          st.arr = st.arrO.map((o) => S.arrow([0, 0, 0], [0, 0, 1], o)); st.rarr = st.rarrO.map((o) => S.arrow([0, 0, 0], [0, 0, 1], o));
          st.lab = [0, 1, 2, 3].map((k) => S.label(tx`\(${VNAME[k]}\)`, [0, 0, 0], { c: k ? VTOK[k] : 'ink', align: 'middle', dy: 8, to: [0, 0, 0] })); st.seen = [];
          st.hdl = S.handle([0, 0, 0], { c: 'hl', r: 0.085, facing: true, onDrag: (q) => {
            const cur = st.cur, x = clamp(Math.round(q.x * cur.s), -2, 2), y = clamp(Math.round(q.y * cur.s), -2, 2), z = clamp(Math.round(q.z * cur.s), -2, 2);
            if (x !== cur.a || y !== cur.b || z !== cur.c) { ctx.set('a', x, true); ctx.set('b', y, true); ctx.set('c', z); }
            const nc = st.cur; return sc3(nc.E.P[1], 1 / nc.s);
          } });
          S.animate(() => { nearLabels(S, st.seen, 30, 0.42); return false; });
          S.fitStage();
        },
        update(S) {
          const { E, s } = st.cur, THREE = S.THREE, P = E.P.map((u) => sc3(u, 1 / s));
          const all = cubicPts(st.cur), A = 1.08 * Math.max(...all.flat().map(Math.abs)), zoom = Math.min(1, A / 3.25);
          st.arrO.forEach((o, k) => { o.r = (k === 1 ? 0.034 : 0.028) * zoom; }); st.rarrO.forEach((o) => { o.r = 0.02 * zoom; }); st.hdl.scale.setScalar(0.085 * zoom);
          if (st.latS !== s || st.latZ !== zoom) {
            st.latS = s; st.latZ = zoom; const pts = [];
            for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) pts.push([x / s, y / s, z / s]);
            st.lat.update(pts, undefined, pts.map(() => Math.min(0.026 * zoom, 0.09 / s)));
          }
          const { V, quads, edges } = cubeFaces(P[0], P[1], P[2]), pos = [];
          quads.forEach(([q0, q1, q2, q3]) => { for (const k of [q0, q1, q2, q0, q2, q3]) pos.push(...V[k]); });
          st.box.geometry.dispose(); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); st.box.geometry = geo;
          st.boxEdges.update(edges.map(([u, w]) => [V[u], V[w]]));
          P.forEach((u, k) => { st.arr[k].set([0, 0, 0], u); st.lab[k].point(u).show(Math.hypot(...u) > 1e-9); });
          st.seen = P.map((u, k) => ({ lab: st.lab[k], tip: u })).filter((q) => Math.hypot(...q.tip) > 1e-9);
          const path = relPath(E);
          st.rarr.forEach((ar, k) => { if (path) ar.set(sc3(path[k], 1 / s), sc3(add3(path[k + 1], sc3(path[k], -1)), 1 / s)); else ar.set([0, 0, 0], [0, 0, 0]); });
          st.hdl.at(P[1]);
          const unit = (k, q) => [0, 1, 2].map((i) => (i === k ? q : 0));
          st.axes.update([0, 1, 2].map((k) => [unit(k, -A), unit(k, A)])); st.axLab.forEach((l, k) => l.set(unit(k, A * 1.07)));
          keepFramed(S, st, `${st.cur.ci}|${st.cur.a}|${st.cur.b}|${st.cur.c}`, all, CDIR, 26, 0.9, 0.8);
          S.invalidate();
        },
        fallback() { st.flat = true; drawFlat(ctx, st); },
      });
      if (st.flat) drawFlat(ctx, st);
      else L.setText(st.cap1, T(tx`\(\mathbb Q(\theta)\), \(${C.tex.replace(/x/g, '\\theta')}=0\), as a three-dimensional space over \(\mathbb Q\) whose axes are the coordinates \(a,b,c\) of \(a+b\theta+c\theta^2\)${s > 1 ? tx`, drawn at scale \(1:${s}\)` : ''}; gray points are the elements with integer coordinates from \(-2\) to \(2\), where \(\alpha\) can be placed. The vectors \(1,\alpha,\alpha^2\) span the blue box. The teal path \(r_0\cdot1+r_1\alpha+r_2\alpha^2\) ends exactly at \(\alpha^3\): that relation is the minimal polynomial. Drag the gold handle to move \(\alpha\) between lattice points.`, tx`\(\mathbb Q(\theta)\)（\(${C.tex.replace(/x/g, '\\theta')}=0\)）を、\(a+b\theta+c\theta^2\) の座標 \(a,b,c\) を軸とする \(\mathbb Q\) 上の 3 次元空間として描いています${s > 1 ? tx`（縮尺 \(1:${s}\)）` : ''}。灰色の点は座標が \(-2\) から \(2\) までの整数である元で、\(\alpha\) を置ける場所です。ベクトル \(1,\alpha,\alpha^2\) が青い箱を張ります。青緑の道 \(r_0\cdot1+r_1\alpha+r_2\alpha^2\) はちょうど \(\alpha^3\) で終わり、この関係が最小多項式です。金色のハンドルをドラッグすると、\(\alpha\) が格子点の間を動きます。`));
    },
  };
})();
