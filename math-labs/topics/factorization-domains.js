'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Imaginary quadratic orders O_d for squarefree d < 0, as lattices in C with basis 1, tau:
   *   d = 2, 3 mod 4: tau = sqrt(d), tau^2 = d, N(a + b tau) = a^2 + |d| b^2
   *   d = 1 mod 4:    tau = (1 + sqrt(d))/2, tau^2 = tau - k with k = (1 - d)/4, N(a + b tau) = a^2 + a b + k b^2
   * 1. Norm-Euclidean test. m(z) = min over q in O of |z - q|^2 is the norm of the best remainder for the quotient z;
   *    O is norm-Euclidean exactly when M = max m < 1. M = (1 + D)/4 (deep hole at the center of the rectangle) for
   *    d = 2, 3 mod 4 and M = (1 + D)^2/(16 D) (circumcenter of the triangle 0, 1, tau) for d = 1 mod 4, D = |d|.
   * 2. Motzkin's universal side divisors. In a Euclidean domain that is not a field, an element u of least Euclidean
   *    size among the non-units has every residue class mod u containing 0 or a unit. Residues mod u are read off
   *    from x conj(u), whose two coordinates are taken mod N(u). For d = -19 and -43 the only units are +-1 and no
   *    element has norm 2 or 3, so no u works and the ring is not Euclidean for any size function.
   * 3. Polynomials over Z (coefficient arrays, constant first): shifts f(x + a), contents, Eisenstein and the
   *    p-adic Newton polygon, discriminants (exact, BigInt), and the factorization pattern of f mod p for degree <= 6:
   *    linear factors by roots, quadratic factors through gcd(x^(p^2) - x, g), and for a remaining sextic with no
   *    factor of degree <= 2 the test gcd(x^(p^3) - x, g) separates [3, 3] from [6].
   */
  const RINGS = [-1, -2, -3, -5, -6, -7, -11, -15, -19, -43];
  const CLASSNO = { '-1': 1, '-2': 1, '-3': 1, '-5': 2, '-6': 2, '-7': 1, '-11': 1, '-15': 2, '-19': 1, '-43': 1 };
  function ring(d) {
    const D0 = -d, one = ((d % 4) + 4) % 4 === 1, k = one ? (1 + D0) / 4 : D0;
    const h = one ? Math.sqrt(D0) / 2 : Math.sqrt(D0);
    const t1 = one ? 1 : 0, t0 = one ? -k : d;
    const R = {
      d, D: D0, one, k, h, cls: CLASSNO[String(d)] ?? null,
      // complex embedding of a + b tau
      emb: (a, b) => [a + (one ? b / 2 : 0), b * h],
      norm: (a, b) => (one ? a * a + a * b + k * b * b : a * a + D0 * b * b),
      mul: (x, y) => [x[0] * y[0] + t0 * x[1] * y[1], x[0] * y[1] + x[1] * y[0] + t1 * x[1] * y[1]],
      conj: (x) => (one ? [x[0] + x[1], -x[1]] : [x[0], -x[1]]),
      // lattice coordinates (s, t) of a point z = s + t tau of the plane
      coords: (x, y) => { const t = y / h; return [x - (one ? t / 2 : 0), t]; },
    };
    R.tex = d === -1 ? '\\mathbb Z[i]' : one ? `\\mathbb Z\\bigl[\\tfrac{1+\\sqrt{${d}}}{2}\\bigr]` : `\\mathbb Z[\\sqrt{${d}}]`;
    R.texShort = d === -1 ? '\\mathbb Z[i]' : d === -3 ? '\\mathbb Z[\\omega]' : one ? `\\mathcal O_{${d}}` : `\\mathbb Z[\\sqrt{${d}}]`;
    R.tau = d === -1 ? 'i' : d === -3 ? '\\omega' : one ? '\\theta' : `\\sqrt{${d}}`;
    R.M = one ? (1 + D0) ** 2 / (16 * D0) : (1 + D0) / 4;
    R.Mfrac = one ? [(1 + D0) ** 2, 16 * D0] : [1 + D0, 4];
    // a deepest hole: the circumcenter of 0, 1, tau, or the center of the rectangle
    R.hole = one ? [0.5, (h * h - 0.25) / (2 * h)] : [0.5, h / 2];
    R.units = [];
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (R.norm(a, b) === 1) R.units.push([a, b]);
    return R;
  }
  const RING = new Map(RINGS.map((d) => [d, ring(d)]));
  const getRing = (d) => RING.get(d) || ring(d);
  // nearest lattice point to the plane point (x, y) and the squared distance (a norm when z is a quotient)
  function nearest(R, x, y) {
    const b0 = Math.round(y / R.h);
    let best = null, bd = Infinity;
    for (let b = b0 - 1; b <= b0 + 1; b++) {
      const off = R.one ? b / 2 : 0, a0 = Math.round(x - off);
      for (let a = a0 - 1; a <= a0 + 1; a++) {
        const [qx, qy] = R.emb(a, b), dd = (x - qx) ** 2 + (y - qy) ** 2;
        if (dd < bd - 1e-12) { bd = dd; best = [a, b]; }
      }
    }
    return { q: best, m: bd };
  }
  const minNorm = (R, x, y) => nearest(R, x, y).m;
  // numerical maximum of m over the fundamental cell (a check on the closed form)
  function euclidMinNumeric(R, n = 160) {
    let best = 0, at = null;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const s = i / n, t = j / n, [x, y] = R.emb(s, t), m = minNorm(R, x, y);
      if (m > best) { best = m; at = [s, t]; }
    }
    return { M: best, at };
  }
  // division with remainder: alpha = q beta + r with q the nearest lattice point to alpha / beta
  function divide(R, al, be) {
    const N = R.norm(be[0], be[1]), num = R.mul(al, R.conj(be));
    const s = num[0] / N, t = num[1] / N, [x, y] = R.emb(s, t), { q } = nearest(R, x, y);
    const qb = R.mul(q, be), r = [al[0] - qb[0], al[1] - qb[1]];
    return { q, r, Nr: R.norm(r[0], r[1]), Nb: N, quot: [s, t] };
  }
  function euclidGcd(R, al, be, maxSteps = 40) {
    const steps = []; let a = al, b = be;
    while ((b[0] || b[1]) && steps.length < maxSteps) { const st = divide(R, a, b); steps.push({ a, b, ...st }); a = b; b = st.r; }
    return { g: a, steps };
  }

  /* residues modulo u and universal side divisors */
  const mod = (x, n) => ((x % n) + n) % n;
  function residueKey(R, x, u) {
    const N = R.norm(u[0], u[1]), w = R.mul(x, R.conj(u));
    return mod(w[0], N) * N + mod(w[1], N);
  }
  function sideDivisor(R, u) {
    const N = R.norm(u[0], u[1]);
    if (N === 0) return { N, unit: false, zero: true };
    if (N === 1) return { N, unit: true };
    const keys = new Set([residueKey(R, [0, 0], u)]);
    for (const e of R.units) keys.add(residueKey(R, e, u));
    return { N, unit: false, covered: keys.size, usd: keys.size === N, keys };
  }
  // all u with |a|, |b| <= B that are universal side divisors
  function sideDivisors(R, B = 4) {
    const out = [];
    for (let a = -B; a <= B; a++) for (let b = -B; b <= B; b++) { const s = sideDivisor(R, [a, b]); if (s.usd) out.push([a, b]); }
    return out;
  }
  // which values 1..nmax the norm form takes on non-zero elements
  function normValues(R, nmax = 16) {
    const hit = new Set(), B = Math.ceil(Math.sqrt(4 * nmax)) + 2;
    for (let a = -B; a <= B; a++) for (let b = -B; b <= B; b++) { const n = R.norm(a, b); if (n > 0 && n <= nmax) hit.add(n); }
    return hit;
  }
  // the number of residue classes, by brute force over a box (checks |O/(u)| = N(u))
  function countClasses(R, u, B = 30) {
    const s = new Set();
    for (let a = -B; a <= B; a++) for (let b = -B; b <= B; b++) s.add(residueKey(R, [a, b], u));
    return s.size;
  }

  /* ---------- polynomials over Z and over F_p (arrays, constant term first) ---------- */
  const trimZ = (a) => { const b = a.slice(); while (b.length > 1 && b[b.length - 1] === 0) b.pop(); return b; };
  const deg = (a) => trimZ(a).length - 1;
  const gcdInt = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const content = (f) => f.reduce((g, c) => gcdInt(g, c), 0) * Math.sign(f[f.length - 1] || 1);
  const primitive = (f) => { const c = content(f); return f.map((x) => x / c); };
  const polyMul = (a, b) => { const r = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] += x * y; })); return trimZ(r); };
  // f(x + a), by repeated synthetic division (Taylor shift)
  function shift(f, a) {
    const c = f.slice(), n = c.length - 1;
    for (let i = 0; i < n; i++) for (let j = n - 1; j >= i; j--) c[j] += a * c[j + 1];
    return c;
  }
  const evalZ = (f, x) => f.reduceRight((s, c) => s * x + c, 0);
  const vp = (c, p) => { if (c === 0) return Infinity; let v = 0; c = Math.abs(c); while (c % p === 0) { c /= p; v++; } return v; };
  function eisenstein(f, p) {
    const n = f.length - 1;
    const lead = f[n] % p !== 0, mids = f.slice(0, n).every((c) => c % p === 0), last = f[0] % (p * p) !== 0;
    return { ok: lead && mids && last, lead, mids, last };
  }
  // lower convex hull of the points (k, v_p(c_k)); returns the vertices left to right
  function newton(f, p) {
    const pts = f.map((c, k) => [k, vp(c, p)]).filter((q) => Number.isFinite(q[1]));
    const hull = [];
    for (const q of pts) {
      while (hull.length >= 2) {
        const [a, b] = [hull[hull.length - 2], hull[hull.length - 1]];
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) <= 0) hull.pop(); else break;
      }
      hull.push(q);
    }
    return { pts, hull };
  }
  // discriminant (-1)^(n(n-1)/2) Res(f, f') / a_n, exact with BigInt Bareiss elimination
  function discriminant(f) {
    const n = f.length - 1; if (n < 1) return 0n;
    const df = f.slice(1).map((c, i) => c * (i + 1)), m = n - 1, S = n + m;
    const A = Array.from({ length: S }, () => new Array(S).fill(0n));
    const F = f.slice().reverse().map(BigInt), G = df.slice().reverse().map(BigInt);
    for (let i = 0; i < m; i++) F.forEach((c, j) => { A[i][i + j] = c; });
    for (let i = 0; i < n; i++) G.forEach((c, j) => { A[m + i][i + j] = c; });
    let sign = 1n, prev = 1n;
    for (let k = 0; k < S - 1; k++) {
      if (A[k][k] === 0n) {
        let r = k + 1; while (r < S && A[r][k] === 0n) r++;
        if (r === S) return 0n;
        [A[k], A[r]] = [A[r], A[k]]; sign = -sign;
      }
      for (let i = k + 1; i < S; i++) for (let j = k + 1; j < S; j++) A[i][j] = (A[i][j] * A[k][k] - A[i][k] * A[k][j]) / prev;
      prev = A[k][k];
    }
    const res = sign * A[S - 1][S - 1], s = (n * (n - 1) / 2) % 2 ? -1n : 1n;
    return (s * res) / BigInt(f[n]);
  }
  /* F_p arithmetic */
  const powMod = (b, e, p) => { let r = 1, x = ((b % p) + p) % p; while (e > 0) { if (e & 1) r = (r * x) % p; x = (x * x) % p; e = Math.floor(e / 2); } return r; };
  const invMod = (a, p) => powMod(a, p - 2, p);
  const trimP = (a) => { const b = a.slice(); while (b.length > 1 && b[b.length - 1] === 0) b.pop(); return b; };
  const redP = (f, p) => trimP(f.map((c) => ((c % p) + p) % p));
  const isZeroP = (a) => a.length === 1 && a[0] === 0;
  function divmodP(a, b, p) {
    a = trimP(a.slice()); b = trimP(b);
    const db = b.length - 1, inv = invMod(b[db], p), q = new Array(Math.max(1, a.length - db)).fill(0);
    for (let i = a.length - 1; i >= db; i--) {
      const c = (a[i] * inv) % p; if (!c) continue;
      q[i - db] = c;
      for (let j = 0; j <= db; j++) a[i - db + j] = (((a[i - db + j] - c * b[j]) % p) + p) % p;
    }
    return { q: trimP(q), r: trimP(a.slice(0, Math.max(1, db))) };
  }
  const monicP = (a, p) => { const inv = invMod(a[a.length - 1], p); return a.map((c) => (c * inv) % p); };
  function gcdP(a, b, p) {
    a = trimP(a); b = trimP(b);
    while (!isZeroP(b)) { const r = divmodP(a, b, p).r; a = b; b = r; }
    return isZeroP(a) ? a : monicP(a, p);
  }
  function mulModP(a, b, g, p) {
    const r = new Array(a.length + b.length - 1).fill(0);
    a.forEach((x, i) => { if (x) b.forEach((y, j) => { r[i + j] = (r[i + j] + x * y) % p; }); });
    return divmodP(r, g, p).r;
  }
  // x^e mod g over F_p
  function powXModP(e, g, p) {
    let r = [1], x = divmodP([0, 1], g, p).r;
    while (e > 0) { if (e % 2) r = mulModP(r, x, g, p); x = mulModP(x, x, g, p); e = Math.floor(e / 2); }
    return r;
  }
  const subX = (a, p) => { const b = a.slice(); while (b.length < 2) b.push(0); b[1] = (b[1] - 1 + p) % p; return trimP(b); };
  /* degrees of the irreducible factors of f mod p, with multiplicity (deg f <= 6); null if p divides the leading coefficient */
  function factorDegrees(f, p) {
    let g = redP(f, p);
    if (g.length - 1 < f.length - 1) return null;
    g = monicP(g, p);
    const out = [];
    for (let r = 0; r < p && g.length > 1; r++) {
      while (g.length > 1 && evalZ(g, r) % p === 0) { g = divmodP(g, [(p - r) % p, 1], p).q; out.push(1); }
    }
    if (g.length - 1 >= 4) {
      const d2 = gcdP(subX(powXModP(p * p, g, p), p), g, p);
      if (d2.length > 1) {
        let dd = gcdP(g, d2, p);
        while (dd.length > 1) { const k = dd.length - 1; g = divmodP(g, dd, p).q; for (let i = 0; i < k / 2; i++) out.push(2); dd = gcdP(g, d2, p); }
      }
    }
    const n = g.length - 1;
    if (n === 6) { const d3 = gcdP(subX(powXModP(p * p * p, g, p), p), g, p); if (d3.length > 1) out.push(3, 3); else out.push(6); } else if (n > 0) out.push(n);
    return out.sort((a, b) => a - b);
  }
  const PRIMES = []; for (let n = 2; n < 100; n++) if ([...Array(n).keys()].slice(2).every((k) => n % k)) PRIMES.push(n);
  // the polynomials of the third experiment (constant term first)
  const POLYS = [
    { f: [1, 0, 0, 0, 1], tex: 'x^4+1' },
    { f: [-2, 0, 0, 1], tex: 'x^3-2' },
    { f: [1, 1, 1, 1, 1], tex: 'x^4+x^3+x^2+x+1' },
    { f: [-1, -3, 0, 1], tex: 'x^3-3x-1' },
    { f: [1, 0, -10, 0, 1], tex: 'x^4-10x^2+1' },
    { f: [4, 0, 0, 0, 1], tex: 'x^4+4' },
    { f: [-1, -1, 0, 0, 0, 1], tex: 'x^5-x-1' },
    { f: [1, 0, 0, 1, 0, 0, 1], tex: 'x^6+x^3+1' },
    { f: [3, 15, 9, 6], tex: '6x^3+9x^2+15x+3' },
  ];
  const texPoly = (f, v = 'x') => {
    const n = f.length - 1, parts = [];
    for (let k = n; k >= 0; k--) {
      const c = f[k]; if (!c) continue;
      const mon = k === 0 ? '' : k === 1 ? v : `${v}^{${k}}`, a = Math.abs(c);
      const body = (a === 1 && k > 0 ? '' : String(a)) + mon;
      parts.push(parts.length ? (c < 0 ? '-' : '+') + body : (c < 0 ? '-' : '') + body);
    }
    return parts.join('') || '0';
  };
  // mod p patterns for all good primes below 100
  const PATCACHE = new Map();
  function patterns(pi) {
    if (PATCACHE.has(pi)) return PATCACHE.get(pi);
    const f = POLYS[pi].f, disc = discriminant(f);
    const out = PRIMES.map((p) => { const degs = factorDegrees(f, p); return { p, degs, lc: f[f.length - 1] % p === 0, ram: disc % BigInt(p) === 0n }; });
    PATCACHE.set(pi, out);
    return out;
  }

  const M = {
    RINGS, ring, getRing, nearest, minNorm, euclidMinNumeric, divide, euclidGcd, residueKey, sideDivisor, sideDivisors, normValues, countClasses,
    trimZ, deg, content, primitive, polyMul, shift, evalZ, vp, eisenstein, newton, discriminant, factorDegrees, PRIMES, POLYS, patterns, texPoly, gcdInt,
  };
  (window.LabModels = window.LabModels || {})['factorization-domains'] = M;

  /* ================= shared drawing helpers ================= */
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  // a + b tau in TeX
  function texElem(R, a, b) {
    if (!b) return String(a);
    const t = R.tau, bt = b === 1 ? t : b === -1 ? '-' + t : b + t;
    if (!a) return bt;
    return `${a}${b > 0 ? '+' : '-'}${Math.abs(b) === 1 ? t : Math.abs(b) + t}`;
  }
  const fracTex = (p, q) => { const g = gcdInt(p, q); p /= g; q /= g; return q === 1 ? String(p) : `\\tfrac{${p}}{${q}}`; };
  const dTex = (d) => (d === -1 ? 'i' : `\\sqrt{${d}}`);
  const tauDef = (R) => (R.d === -1 ? 'i=\\sqrt{-1}' : R.d === -3 ? `\\omega=\\tfrac{1+\\sqrt{-3}}{2}` : R.one ? `\\theta=\\tfrac{1+\\sqrt{${R.d}}}{2}` : `\\tau=\\sqrt{${R.d}}`);
  // a window of the plane that holds one fundamental cell with a margin, at least 2.3 wide
  function planeWindow(R) {
    const Y = R.h, ya = -0.32 * Y - 0.28, yb = 1.32 * Y + 0.28, half = Math.max(1.15, 0.42 * (yb - ya));
    return { x: [0.5 - half, 0.5 + half], y: [ya, yb] };
  }
  function latticeIn(R, win, pad = 1.2) {
    const out = [], b0 = Math.floor((win.y[0] - pad) / R.h), b1 = Math.ceil((win.y[1] + pad) / R.h);
    for (let b = b0; b <= b1; b++) {
      const off = R.one ? b / 2 : 0;
      for (let a = Math.floor(win.x[0] - pad - off); a <= Math.ceil(win.x[1] + pad - off); a++) out.push([a, b]);
    }
    return out;
  }
  const inWin = (win, x, y, m = 0) => x >= win.x[0] - m && x <= win.x[1] + m && y >= win.y[0] - m && y <= win.y[1] + m;

  /* ================= 1. norm-Euclidean rings (3D) ================= */
  function lab1State(v) {
    const d = RINGS[clamp(Math.round(v.d), 0, RINGS.length - 1)], R = getRing(d);
    const s = clamp(v.s, 0, 1), t = clamp(v.t, 0, 1), [zx, zy] = R.emb(s, t), nr = nearest(R, zx, zy);
    return { R, s, t, zx, zy, q: nr.q, m: nr.m, win: planeWindow(R) };
  }
  function drawPlane(ctx, host, c, heat) {
    const { R, win } = c, col = L.colours();
    const f = L.fig(host, { x: win.x, y: win.y, equal: true, maxH: 520, xlabel: tx`\(\mathrm{Re}\,z\)`, ylabel: tx`\(\mathrm{Im}\,z\)`, grid: false });
    if (heat) {
      // the height map m(z), with the level m = 1 as a sharp change of hue
      f.raster((x, y) => { const m = minNorm(R, x, y); return m < 1 ? mixc(col.plate, col.c1, 0.08 + 0.62 * m) : mixc(col.c2, col.hl, clamp((m - 1) / 1.6, 0, 1)); }, { res: 3 });
    } else {
      f.raster((x, y) => { const m = minNorm(R, x, y); return m < 1 ? mixc(col.plate, col.c1, 0.07 + 0.3 * m) : mixc(col.plate, col.c2, 0.5 + 0.3 * clamp((m - 1) / 1.5, 0, 1)); }, { res: 3 });
    }
    const pts = latticeIn(R, win);
    if (!heat) for (const [a, b] of pts) { const [x, y] = R.emb(a, b); if (inWin(win, x, y, 1.05)) f.circle(x, y, 1, { c: 'c1', w: 1.1, op: 0.7 }); }
    const cell = [R.emb(0, 0), R.emb(1, 0), R.emb(1, 1), R.emb(0, 1)];
    f.poly(cell, { c: 'ink', w: 1.2, dash: '5 4', fill: false, op: 0.7 });
    for (const [a, b] of pts) { const [x, y] = R.emb(a, b); if (inWin(win, x, y)) f.dot(x, y, { c: 'ink', r: 2.8 }); }
    f.text(0, 0, '0', { dx: -9, dy: 15, small: true });
    f.text(1, 0, '1', { dx: 8, dy: 15, small: true });
    const tp = R.emb(0, 1); f.text(tp[0], tp[1], tx`\(${R.tau}\)`, { dx: -12, dy: -8, small: true });
    // the deepest hole of the cell
    const [hx, hy] = R.hole; f.dot(hx, hy, { c: 'c2', r: 5, hollow: true, w: 2 });
    // the remainder r = z - q
    const [qx, qy] = R.emb(c.q[0], c.q[1]);
    f.seg([qx, qy], [c.zx, c.zy], { c: 'hl', w: 2.6 });
    f.dot(qx, qy, { c: 'hl', r: 4.5 });
    f.text(qx, qy, tx`\(q\)`, { dx: 10, dy: 14, small: true });
    f.handle(c.zx, c.zy, { c: 'hl', label: T('the quotient z', '商 z'), bounds: [win.x[0], win.x[1], win.y[0], win.y[1]], onDrag: (x, y) => {
      const [s, t] = R.coords(x, y); ctx.set('s', clamp(s, 0, 1), true); ctx.set('t', clamp(t, 0, 1));
    } });
    f.text(c.zx, c.zy, tx`\(z\)`, { dx: -16, dy: -4, small: true });
    return f;
  }
  function lab1Readout(ctx, c) {
    const { R } = c, eu = R.M < 1, [p, q] = R.Mfrac;
    ctx.readout([
      { k: T('ring', '環'), v: tx`\(${R.tex}\)` },
      { k: T(tx`Euclidean minimum \(M\)`, tx`ユークリッド最小値 \(M\)`), v: tx`\(${fracTex(p, q)}\approx${R.M.toFixed(4)}\)`, tone: 'key' },
      { k: T('norm-Euclidean', 'ノルムユークリッド'), v: eu ? T(tx`yes, \(M<1\)`, tx`はい、\(M<1\)`) : T(tx`no, \(M\ge1\)`, tx`いいえ、\(M\ge1\)`), tone: eu ? 'good' : 'warn' },
      { k: T(tx`class number \(h\)`, tx`類数 \(h\)`), v: tx`\(${R.cls}\)` + (R.cls === 1 ? T(' (a PID)', '（単項イデアル整域）') : T(' (not a UFD)', '（一意分解整域でない）')) },
      { k: tx`\(z\)`, v: tx`\(${c.s.toFixed(2)}+${c.t.toFixed(2)}\,${R.tau}\)` },
      { k: T(tx`nearest \(q\)`, tx`最も近い \(q\)`), v: tx`\(${texElem(R, c.q[0], c.q[1])}\)` },
      { k: tx`\(N(z-q)\)`, v: tx`\(${c.m.toFixed(3)}\)`, tone: c.m < 1 ? 'good' : 'warn' },
    ], eu
      ? T(tx`Every point of the plane lies within distance 1 of the lattice, so every division \(\alpha/\beta\) leaves a remainder \(r=\beta(z-q)\) with \(N(r)=N(\beta)N(z-q)<N(\beta)\). The worst quotient is the orange ring, at \(N=${R.M.toFixed(3)}\).`, tx`平面のどの点も格子から距離 1 未満にあるので、どの割り算 \(\alpha/\beta\) でも \(N(r)=N(\beta)N(z-q)<N(\beta)\) となる余り \(r=\beta(z-q)\) が残ります。最悪の商はオレンジの輪で、\(N=${R.M.toFixed(3)}\) です。`)
      : R.cls === 1
        ? T(tx`The orange gaps are quotients with no lattice point within distance 1, so the norm cannot drive a Euclidean algorithm. The ring is still a PID (class number 1); the next experiment shows that no other size function works either.`, tx`オレンジのすき間は、距離 1 以内に格子点のない商です。したがってノルムではユークリッドの互除法を動かせません。それでもこの環は単項イデアル整域（類数 1）です。ほかのどんな大きさの関数でもうまくいかないことは、次の実験で示します。`)
        : T(tx`The orange gaps are quotients with no lattice point within distance 1. Here the failure is deeper: the class number is ${R.cls}, so the ring is not even a UFD.`, tx`オレンジのすき間は、距離 1 以内に格子点のない商です。ここでは失敗はもっと深く、類数が ${R.cls} なので、この環は一意分解整域ですらありません。`));
  }

  const ZS = 1.15, ZCAP = 1.7; // vertical scale of the norm landscape, and the height where it is cut off
  D['fd-norm-euclid'] = {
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
      const c = lab1State(v); st.cur = c;
      const { R, win } = c;
      L.setText(st.cap2, T(tx`The plane of quotients for \(${R.tex}\), \(${tauDef(R)}\). Blue discs of radius 1 sit on the lattice points; orange marks the quotients \(z\) that lie at distance at least 1 from every lattice point. The dashed parallelogram is one cell, the orange ring its deepest hole. Drag \(z\): the gold segment is the remainder \(z-q\) to the nearest lattice point \(q\).`, tx`\(${R.tex}\)（\(${tauDef(R)}\)）の商の平面です。格子点に半径 1 の青い円板を置いています。オレンジは、どの格子点からも距離 1 以上離れた商 \(z\) です。破線の平行四辺形が一つの基本領域、オレンジの輪がその最も深い穴です。\(z\) をドラッグしてください。金色の線分が、最も近い格子点 \(q\) までの余り \(z-q\) です。`));
      st.g2.replaceChildren();
      drawPlane(ctx, st.g2, c, false);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T(tx`covered: some \(q\) has \(N(z-q)<1\)`, tx`覆われている：\(N(z-q)<1\) となる \(q\) がある`) }, { c: 'c2', kind: 'fill', label: T(tx`uncovered: \(N(z-q)\ge1\) for every \(q\)`, tx`覆われていない：すべての \(q\) で \(N(z-q)\ge1\)`) }, { c: 'hl', kind: 'line', label: T(tx`the remainder \(z-q\)`, tx`余り \(z-q\)`) }]);
      lab1Readout(ctx, c);
      const sc = 4 / Math.max(win.x[1] - win.x[0], win.y[1] - win.y[0]), cx = (win.x[0] + win.x[1]) / 2, cy = (win.y[0] + win.y[1]) / 2;
      const P3 = (x, y, z) => [(x - cx) * sc, (y - cy) * sc, z];
      const H3 = (m) => ZS * Math.min(m, ZCAP);
      st.P3 = P3; st.H3 = H3;
      L.setText(st.cap1, T(tx`The landscape \(m(z)=\min_q N(z-q)\) over the same window: one paraboloid cup per lattice point, the translucent sheet at height \(m=1\). The ring is norm-Euclidean exactly when no part of the landscape rises through the sheet. Heights above ${ZCAP} are cut off flat. Drag the gold point along the landscape.`, tx`同じ範囲の上の地形 \(m(z)=\min_q N(z-q)\) です。格子点ごとに放物面のくぼみが一つあり、半透明の板が高さ \(m=1\) です。地形のどこも板を突き抜けないとき、そしてそのときに限り、環はノルムユークリッド環です。高さ ${ZCAP} を超える部分は平らに切っています。金色の点を地形に沿ってドラッグしてください。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 520, camera: [3.9, -5.6, 4.6], target: [0, 0, 0.45], fov: 33,
        label: T('The norm landscape in 3D. Drag to turn the view; drag the gold point to move the quotient.', '3D のノルムの地形です。ドラッグで視点が回り、金色の点をドラッグすると商が動きます。'),
        init(S) {
          st.flat = false; st.S = S; st.ringKey = null;
          st.surf = S.surface(() => [0, 0, 0], { nu: 150, nv: 150, c: 'c1', rough: 0.42, coat: 0.3 });
          st.sheet = S.surface((u, w) => [-2 + 4 * u, -2 + 4 * w, ZS], { nu: 2, nv: 2, c: 'muted', opacity: 0.3, rough: 0.2 });
          st.sheet.castShadow = false; st.sheet.userData.noOcclude = true;
          st.rim = S.polyline([[-2, -2, ZS], [2, -2, ZS], [2, 2, ZS], [-2, 2, ZS], [-2, -2, ZS]], { c: 'muted', opacity: 0.8 });
          st.sheetLab = S.label(tx`\(m=1\)`, [2, -2, ZS], { math: true, small: true });
          st.dots = S.points([], { c: 'ink', r: 0.045, max: 260 });
          st.hole = S.sphere([0, 0, 0], 0.07, { c: 'c2' });
          st.rem = S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.022, c: 'hl', glow: 0.25 });
          st.qdot = S.sphere([0, 0, 0], 0.075, { c: 'hl' });
          st.qLab = S.label(tx`\(q\)`, [0, 0, 0], { math: true });
          st.hdl = S.handle([0, 0, 0], { c: 'hl', r: 0.1, label: tx`\(z\)`, onDrag: (p) => {
            const k = st.cur, s3 = st.sc3, x = p.x / s3.sc + s3.cx, y = p.y / s3.sc + s3.cy, [s, t] = k.R.coords(x, y);
            ctx.set('s', clamp(s, 0, 1), true); ctx.set('t', clamp(t, 0, 1));
            const k2 = st.cur; return st.P3(k2.zx, k2.zy, st.H3(k2.m) + 0.03);
          } });
          S.fitStage();
        },
        update(S) {
          const k = st.cur, KR = k.R;
          st.sc3 = { sc, cx, cy };
          if (st.ringKey !== KR.d) {
            st.ringKey = KR.d;
            const cP = S.colour('plate'), c1 = S.colour('c1'), c2 = S.colour('c2'), tmp = new S.THREE.Color();
            const surfFn = (u, w) => { const x = win.x[0] + (win.x[1] - win.x[0]) * u, y = win.y[0] + (win.y[1] - win.y[0]) * w; return P3(x, y, H3(minNorm(KR, x, y))); };
            st.surf.update(surfFn, (u, w, p) => { const m = p[2] / ZS; return tmp.copy(cP).lerp(c1, 0.3 + 0.6 * Math.min(m, 1)).lerp(c2, clamp((m - 0.985) / 0.03, 0, 1)); });
            const xs = [(win.x[0] - cx) * sc, (win.x[1] - cx) * sc], ys = [(win.y[0] - cy) * sc, (win.y[1] - cy) * sc];
            st.sheet.update((u, w) => [xs[0] + (xs[1] - xs[0]) * u, ys[0] + (ys[1] - ys[0]) * w, ZS]);
            st.rim.update([[xs[0], ys[0], ZS], [xs[1], ys[0], ZS], [xs[1], ys[1], ZS], [xs[0], ys[1], ZS], [xs[0], ys[0], ZS]]);
            st.sheetLab.set([xs[1], ys[0], ZS]);
            st.dots.update(latticeIn(KR, win, 0).map(([a, b]) => R3(KR, a, b)).filter(Boolean));
            st.hole.at(P3(KR.hole[0], KR.hole[1], H3(KR.M) + 0.02));
          }
          const [qx, qy] = KR.emb(k.q[0], k.q[1]);
          const seg = Array.from({ length: 41 }, (_, i) => { const x = qx + (k.zx - qx) * i / 40, y = qy + (k.zy - qy) * i / 40; return P3(x, y, H3(minNorm(KR, x, y)) + 0.02); });
          const remLen = Math.hypot(k.zx - qx, k.zy - qy);
          st.rem.visible = remLen > 1e-3; if (remLen > 1e-3) st.rem.update(seg);
          st.qdot.at(P3(qx, qy, 0.03)); st.qLab.set(P3(qx, qy, 0.03));
          const hz = H3(k.m) + 0.03;
          st.hdl.at(P3(k.zx, k.zy, hz)); st.hdl.setPlane([0, 0, 1], [0, 0, hz]);
          S.invalidate();
        },
        fallback() { st.flat = true; drawFlat(); },
      });
      function R3(KR, a, b) { const [x, y] = KR.emb(a, b); return inWin(win, x, y) ? P3(x, y, 0.02) : null; }
      function drawFlat() {
        st.v3.replaceChildren();
        drawPlane(ctx, st.v3, st.cur, true);
        L.setText(st.cap1, T(tx`The landscape \(m(z)=\min_q N(z-q)\) as a height map (the 3D view is not available here): darker blue is higher, orange is above the level \(m=1\). The ring is norm-Euclidean exactly when there is no orange.`, tx`地形 \(m(z)=\min_q N(z-q)\) を高さの地図で描いています（ここでは 3D 表示が使えません）。青が濃いほど高く、オレンジは高さ \(m=1\) より上です。オレンジがないとき、そしてそのときに限り、環はノルムユークリッド環です。`));
      }
      if (st.flat) drawFlat();
    },
  };

  /* ================= 2. universal side divisors ================= */
  const MZ = [-1, -2, -3, -7, -11, -19, -43];
  const HIER = [
    { y: 66.5, names: ['\\mathbb Z[\\sqrt{-5}]', '\\mathbb Z[\\sqrt{-3}]'] },
    { y: 54.5, names: ['\\mathbb Z[x]', 'k[x,y]'] },
    { y: 43, names: ['\\mathcal O_{-19}', '\\mathcal O_{-43}', '\\mathcal O_{-67}', '\\mathcal O_{-163}'], d: [-19, -43] },
    { y: 26, names: ['\\mathbb Z', 'k[x]', '\\mathbb Z[i]', '\\mathbb Z[\\sqrt{-2}]'], d: [null, null, -1, -2] },
    { y: 16, names: ['\\mathbb Z[\\omega]', '\\mathcal O_{-7}', '\\mathcal O_{-11}'], d: [-3, -7, -11] },
  ];
  function drawHierarchy(host, d) {
    const f = L.stage(host, { w: 100, h: 74, maxH: 330 });
    const boxes = [[2, 2, 96, 70, T('integral domains', '整域')], [6, 5, 88, 56, T('UFDs', '一意分解整域')], [10, 8, 80, 41, T('PIDs', '単項イデアル整域')], [14, 11, 72, 25, T('Euclidean domains', 'ユークリッド整域')]];
    const tones = ['muted', 'c3', 'c4', 'c1'];
    boxes.forEach(([x, y, w, h, lab], i) => {
      f.rect(x, y, w, h, { c: tones[i], fill: tones[i], fo: 0.06 + 0.03 * i, w: 1.3, rx: 6 });
      f.text(x + 2.5, y + h - 3.2, lab, { anchor: 'start', small: true, c: tones[i] === 'muted' ? 'ink' : tones[i] });
    });
    HIER.forEach((row) => {
      const x0 = row.y > 60 ? 42 : row.y > 50 ? 48 : row.y > 40 ? 45 : 30, step = row.y > 60 ? 14 : 13;
      row.names.forEach((nm, j) => {
        const x = x0 + step * j + (row.y < 25 ? 6 : 0), y = row.y - (row.y > 40 ? 0 : 0), on = row.d && row.d[j] === d;
        if (on) f.circle(x, y - 1, 6.2, { c: 'hl', fill: 'hl', fo: 0.25, w: 2 });
        f.text(x, y, tx`\(${nm}\)`, { dy: 4, small: true });
      });
    });
    return f;
  }
  function drawNormStrip(host, R, Nu) {
    const hit = normValues(R, 16), lim = 1 + R.units.length;
    const f = L.fig(host, { x: [0.3, 16.7], y: [-0.9, 1.25], aspect: 0.16, maxH: 120, axes: false, grid: false });
    f.rect(0.5, -0.55, lim, 1.6, { c: 'hl', fill: 'hl', fo: 0.14, w: 0.8, nostroke: true });
    for (let n = 1; n <= 16; n++) {
      const on = hit.has(n);
      f.rect(n - 0.36, 0.02, 0.72, 0.72, { c: on ? 'c1' : 'muted', fill: on ? 'c1' : 'plate', fo: on ? 0.55 : 1, w: 1, rx: 2 });
      f.text(n, -0.3, String(n), { small: true, dy: 4 });
      if (n === Nu) f.circle(n, 0.38, 0.62, { c: 'hl', w: 2.4 });
    }
    return f;
  }
  D['fd-side-divisor'] = {
    render(ctx, v) {
      const d = MZ[clamp(Math.round(v.r), 0, MZ.length - 1)], R = getRing(d);
      const u = [clamp(Math.round(v.ua), -3, 3), clamp(Math.round(v.ub), -3, 3)], sd = sideDivisor(R, u), Nu = sd.N;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The lattice \(${R.tex}\) colored by residue class modulo \(u\): blue is the class of \(0\), the ideal \((u)\), whose cell (dashed) has \(N(u)\) times the area of a cell of the ring; teal marks classes that contain a unit; gray rings are the other classes. Drag \(u\).`, tx`剰余類で色分けした格子 \(${R.tex}\) です。法は \(u\) です。青は \(0\) の類、つまりイデアル \((u)\) で、その基本領域（破線）の面積は環の基本領域の \(N(u)\) 倍です。青緑は単元を含む類、灰色の輪はそれ以外の類です。\(u\) をドラッグしてください。`));
      const Yw = Math.max(2.7, 1.25 * R.h + 0.5), win = { x: [-3.4, 3.4], y: [-Yw, Yw] };
      const f = L.fig(L.h('div', '', c1), { x: win.x, y: win.y, equal: true, maxH: 470, axes: false, grid: false });
      f.hline(0, { c: 'muted', w: 0.8, dash: false, op: 0.5 }); f.vline(0, { c: 'muted', w: 0.8, dash: false, op: 0.5 });
      const pts = latticeIn(R, win, 0).filter(([a, b]) => { const [x, y] = R.emb(a, b); return inWin(win, x, y, -0.15); });
      const good = Nu > 1 ? sd.keys : null, k0 = Nu > 1 ? residueKey(R, [0, 0], u) : null;
      if (Nu > 1) {
        const ut = R.mul(u, [0, 1]), corner = (m, n) => R.emb(m * u[0] + n * ut[0], m * u[1] + n * ut[1]);
        f.poly([corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)], { c: 'c1', fill: 'c1', fo: 0.08, w: 1.4, dash: '5 4' });
      }
      for (const [a, b] of pts) {
        const [x, y] = R.emb(a, b);
        if (Nu === 0) { f.dot(x, y, { c: 'muted', r: 3.2, hollow: true }); continue; }
        if (Nu === 1) { f.dot(x, y, { c: 'c1', r: 3.6 }); continue; }
        const key = residueKey(R, [a, b], u);
        if (key === k0) f.dot(x, y, { c: 'c1', r: 4.2 });
        else if (good.has(key)) f.dot(x, y, { c: 'c3', r: 4.2 });
        else f.dot(x, y, { c: 'muted', r: 3.4, hollow: true, w: 1.6 });
      }
      for (const [a, b, s] of [[0, 0, '0'], [1, 0, '1'], [-1, 0, '-1']]) { const [x, y] = R.emb(a, b); f.text(x, y, tx`\(${s}\)`, { dx: a < 0 ? -10 : 10, dy: 15, small: true }); }
      const [ux, uy] = R.emb(u[0], u[1]);
      f.handle(ux, uy, { c: 'hl', label: T('the divisor u', '法 u'), bounds: [win.x[0], win.x[1], win.y[0], win.y[1]], onDrag: (x, y) => {
        const [s, t] = R.coords(x, y), b = clamp(Math.round(t), -3, 3), a = clamp(Math.round(s), -3, 3);
        if (a !== u[0] || b !== u[1]) { ctx.set('ua', a, true); ctx.set('ub', b); }
      } });
      f.text(ux, uy, tx`\(u\)`, { dx: 12, dy: -10 });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`Where \(${R.texShort}\) sits among the classes of rings. Below: the values \(1\) to \(16\) taken by the norm on non-zero elements (blue). A universal side divisor needs \(N(u)\le1+|R^\times|=${1 + R.units.length}\), the gold band.`, tx`環の分類の中での \(${R.texShort}\) の位置です。下は、0 でない元のノルムがとる \(1\) から \(16\) までの値（青）です。普遍側約数には \(N(u)\le1+|R^\times|=${1 + R.units.length}\)（金色の帯）が必要です。`));
      drawHierarchy(L.h('div', '', c2), d);
      drawNormStrip(L.h('div', '', c2), R, Nu);
      L.legend(ctx.host, [{ c: 'c1', kind: 'dot', label: T(tx`the class of \(0\): the ideal \((u)\)`, tx`\(0\) の類：イデアル \((u)\)`) }, { c: 'c3', kind: 'dot', label: T('classes that contain a unit', '単元を含む類') }, { c: 'muted', kind: 'dot', label: T('classes with neither', 'どちらも含まない類') }]);

      const usds = sideDivisors(R, 3), small = [...normValues(R, 12)].filter((n) => n > 1).sort((x, y) => x - y).slice(0, 5);
      const items = [
        { k: T('ring', '環'), v: tx`\(${R.tex}\)` },
        { k: T(tx`units \(|R^\times|\)`, tx`単元 \(|R^\times|\)`), v: tx`\(${R.units.length}\)` },
        { k: tx`\(u\)`, v: tx`\(${texElem(R, u[0], u[1])}\)` },
        { k: tx`\(N(u)=|R/(u)|\)`, v: tx`\(${Nu}\)`, tone: 'key' },
      ];
      if (Nu > 1) items.push({ k: T('classes with 0 or a unit', '0 か単元を含む類'), v: tx`\(${sd.covered}\)` + T(' of ', '／') + tx`\(${Nu}\)`, tone: sd.usd ? 'good' : 'warn' });
      items.push({ k: T(tx`smallest norms \(>1\)`, tx`1 より大きい最小のノルム`), v: tx`\(${small.join(',\\ ')},\ldots\)` });
      items.push({ k: T('Euclidean', 'ユークリッド整域'), v: usds.length ? T('yes', 'はい') : T('no, for any size function', 'いいえ（どんな大きさの関数でも）'), tone: usds.length ? 'good' : 'warn' });
      const note = Nu === 0 ? T(tx`Choose a non-zero \(u\).`, tx`0 でない \(u\) を選んでください。`) : Nu === 1
        ? T(tx`\(u\) is a unit, so \((u)\) is the whole ring and there is only one class. A universal side divisor must be a non-unit.`, tx`\(u\) は単元なので \((u)\) は環全体で、類は一つしかありません。普遍側約数は単元でない元でなければなりません。`)
        : sd.usd ? T(tx`Every residue class mod \(u\) contains \(0\) or a unit: \(u\) is a universal side divisor, as an element of least size among the non-units must be in a Euclidean domain.`, tx`\(u\) を法とするどの剰余類も \(0\) か単元を含みます。\(u\) は普遍側約数です。ユークリッド整域では、単元でない元のうち大きさが最小のものは必ずそうなります。`)
          : usds.length ? T(tx`${Nu - sd.covered} class${Nu - sd.covered > 1 ? 'es' : ''} mod \(u\) contain${Nu - sd.covered > 1 ? '' : 's'} neither \(0\) nor a unit, so this \(u\) is not a universal side divisor. Other choices are: try an element of norm ${R.norm(usds[0][0], usds[0][1])}.`, tx`\(u\) を法とする類のうち ${Nu - sd.covered} 個は \(0\) も単元も含まないので、この \(u\) は普遍側約数ではありません。ほかの選び方ならうまくいきます。ノルム ${R.norm(usds[0][0], usds[0][1])} の元を試してください。`)
            : T(tx`${Nu - sd.covered} class${Nu - sd.covered > 1 ? 'es' : ''} mod \(u\) contain${Nu - sd.covered > 1 ? '' : 's'} neither \(0\) nor a unit. The units are \(\pm1\), so a universal side divisor would need norm 2 or 3, and the norm never takes those values: no \(u\) works, so this PID is not a Euclidean domain.`, tx`\(u\) を法とする類のうち ${Nu - sd.covered} 個は \(0\) も単元も含みません。単元は \(\pm1\) だけなので、普遍側約数のノルムは 2 か 3 でなければなりませんが、ノルムはその値をとりません。どの \(u\) もうまくいかないので、この単項イデアル整域はユークリッド整域ではありません。`);
      ctx.readout(items, note);
    },
  };

  /* ================= 3. irreducibility: Eisenstein, Newton polygons, reduction mod p ================= */
  const PSEL = [2, 3, 5, 7, 11, 13];
  // what is true over Q, stated for the readout (the checks file confirms the factorization of x^4 + 4)
  const TRUTH = [
    { irr: true, why: ['irreducible over \\(\\mathbb Q\\), yet reducible mod every prime', '\\(\\mathbb Q\\) 上既約ですが、どの素数を法としても可約です'] },
    { irr: true, why: ['irreducible: Eisenstein at 2', '既約：2 でアイゼンシュタイン'] },
    { irr: true, why: ['irreducible: the cyclotomic polynomial \\(\\Phi_5\\)', '既約：円分多項式 \\(\\Phi_5\\)'] },
    { irr: true, why: ['irreducible, with cyclic Galois group: only the patterns \\([1,1,1]\\) and \\([3]\\) occur', '既約で、ガロア群は巡回群：パターンは \\([1,1,1]\\) と \\([3]\\) だけです'] },
    { irr: true, why: ['irreducible (the minimal polynomial of \\(\\sqrt2+\\sqrt3\\)), yet reducible mod every prime', '既約（\\(\\sqrt2+\\sqrt3\\) の最小多項式）ですが、どの素数を法としても可約です'] },
    { irr: false, why: ['reducible: \\((x^2+2x+2)(x^2-2x+2)\\)', '可約：\\((x^2+2x+2)(x^2-2x+2)\\)'] },
    { irr: true, why: ['irreducible: irreducible mod 3 and mod 5', '既約：3 と 5 を法として既約'] },
    { irr: true, why: ['irreducible: the cyclotomic polynomial \\(\\Phi_9\\)', '既約：円分多項式 \\(\\Phi_9\\)'] },
    { irr: true, why: ['irreducible over \\(\\mathbb Q\\), but in \\(\\mathbb Z[x]\\) it is \\(3\\cdot(2x^3+3x^2+5x+1)\\)', '\\(\\mathbb Q\\) 上既約ですが、\\(\\mathbb Z[x]\\) では \\(3\\cdot(2x^3+3x^2+5x+1)\\) です'] },
  ];
  const DEGC = (k, n) => (k === n ? 'hl' : k === 1 ? 'c1' : k === 2 ? 'c3' : k === 3 ? 'c4' : 'c2');
  const patTex = (degs) => `[${degs.join(',')}]`;
  function drawNewton(host, g, p) {
    const n = g.length - 1, NP = newton(g, p), vmax = Math.max(1, ...NP.pts.map((q) => q[1]));
    const top = Math.min(6, vmax) + 1.3;
    const wide = g.some((c) => Math.abs(c) >= 100), f = L.fig(host, { x: [wide ? -1.7 : -1.0, n + 0.6], y: [-0.4, top], aspect: 0.62, maxH: 340, xlabel: tx`\(k\)`, ylabel: tx`\(v_{${p}}(c_k)\)`, ticksX: Array.from({ length: n + 1 }, (_, k) => [k, String(k)]), ticksY: Array.from({ length: Math.floor(top) + 1 }, (_, k) => [k, String(k)]) });
    const ei = eisenstein(g, p).ok;
    f.line([[0, 1], [n, 0]], { c: 'hl', w: ei ? 5 : 2, dash: ei ? false : '5 4', op: ei ? 0.55 : 0.8 });
    f.line(NP.hull.map(([k, v2]) => [k, Math.min(v2, 6)]), { c: 'c4', w: 2.4 });
    for (const [k, v2] of NP.pts) {
      const capped = v2 > 6, y = Math.min(v2, 6);
      f.dot(k, y, { c: 'c1', r: 5 });
      if (capped) f.arrow([k, 5.6], [k, 6.4], { c: 'c1', w: 1.6 });
    }
    g.forEach((c, k) => { if (c === 0) f.dot(k, 0, { c: 'muted', r: 3.5, hollow: true }); f.text(k, top - 0.35, String(c), { small: true, dy: 4, c: c === 0 ? 'muted' : 'ink' }); });
    return f;
  }
  D['fd-irreducible'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const pi = clamp(Math.round(v.poly), 0, POLYS.length - 1), a = clamp(Math.round(v.a), -3, 3), p = PSEL[clamp(Math.round(v.p), 0, PSEL.length - 1)];
      const P0 = POLYS[pi], f0 = P0.f, n = f0.length - 1, g = shift(f0, a), E = eisenstein(g, p), pats = patterns(pi), NP = newton(g, p);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const gTex = a === 0 ? `f(x)=${texPoly(g)}` : `f(x${a > 0 ? '+' : '-'}${Math.abs(a)})=${texPoly(g)}`;
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The \(${p}\)-adic Newton polygon of \(${gTex}\): a dot at \((k,v_{${p}}(c_k))\) for each non-zero coefficient (its value printed above), and the lower convex hull in violet. Eisenstein's criterion holds exactly when the hull is the gold segment from \((0,1)\) to \((${n},0)\).`, tx`\(${gTex}\) の \(${p}\) 進ニュートン多角形です。0 でない係数ごとに点 \((k,v_{${p}}(c_k))\) を打ち（係数の値を上に書いています）、下側の凸包を紫で描いています。アイゼンシュタインの判定法が成り立つのは、凸包が \((0,1)\) から \((${n},0)\) への金色の線分になるときに限ります。`));
      drawNewton(L.h('div', '', c1), g, p);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`\(f\bmod p\) for every prime \(p<100\): each bar is split into the degrees of the irreducible factors over \(\mathbb F_p\). A gold bar means \(f\) stays irreducible mod \(p\); a marked prime divides the discriminant \(\Delta\), so a factor repeats. Press Play to factor the primes one by one.`, tx`\(p<100\) のすべての素数について \(f\bmod p\) を分解しています。各棒は \(\mathbb F_p\) 上の既約因数の次数に分けてあります。金色の棒は \(p\) を法として既約のままであることを表します。印のついた素数は判別式 \(\Delta\) を割り切り、因数が重複します。再生を押すと、素数を一つずつ分解していきます。`));
      const per = 13, rows = per, cw = 50, rh = 6.4, Ht = rows * rh + 2;
      const fs = L.stage(L.h('div', '', c2), { w: 100, h: Ht, maxH: 430 });
      const drawRow = (i, cur) => {
        const r = pats[i], colI = Math.floor(i / per), x0 = colI * cw, y = Ht - 2 - (i % per + 1) * rh;
        fs.text(x0 + 6, y + rh / 2, String(r.p), { dy: 4, small: true, anchor: 'end', c: cur ? 'hl' : 'ink', layer: 'main' });
        const bx = x0 + 8, bw = 30;
        if (!r.degs) { fs.rect(bx, y + 1, bw, rh - 2, { c: 'muted', fill: 'plate', fo: 1, w: 1, dash: '3 3', rx: 2, layer: 'main' }); fs.text(bx + bw + 1.5, y + rh / 2, tx`\(p\mid a_n\)`, { dy: 4, small: true, anchor: 'start', c: 'muted', layer: 'main' }); return; }
        let x = bx;
        for (const k of r.degs) {
          const w = (bw * k) / n, col = DEGC(k, n);
          fs.rect(x + 0.25, y + 1, w - 0.5, rh - 2, { c: col, fill: col, fo: r.ram ? 0.22 : 0.55, w: cur ? 2.2 : 1, rx: 2, layer: 'main' });
          x += w;
        }
        if (r.ram) fs.text(bx + bw + 1.5, y + rh / 2, tx`\(p\mid\Delta\)`, { dy: 4, small: true, anchor: 'start', c: 'muted', layer: 'main' });
      };
      const drawUpTo = (k) => { fs.clear('main'); for (let i = 0; i < Math.min(k, pats.length); i++) drawRow(i, i === k - 1 && k < pats.length); };
      st.anim = L.animator(L.h('div', '', c2), (dt, t) => { const k = Math.min(pats.length, 1 + Math.floor(t * 5)); drawUpTo(k); return k < pats.length; }, { initialT: 100, once: true, autoplay: false });
      drawUpTo(pats.length);
      L.legend(ctx.host, [{ c: 'c1', kind: 'fill', label: T('linear factors', '1 次の因数') }, { c: 'c3', kind: 'fill', label: T('quadratic', '2 次') }, { c: 'c4', kind: 'fill', label: T('cubic', '3 次') }, { c: 'c2', kind: 'fill', label: T('degree 4 or 5', '4 次または 5 次') }, { c: 'hl', kind: 'fill', label: T(tx`irreducible mod \(p\)`, tx`\(p\) を法として既約`) }, { c: 'c4', kind: 'line', label: T('Newton polygon', 'ニュートン多角形') }]);

      // tallies of the patterns at the good primes
      const good = pats.filter((r) => r.degs && !r.ram), tally = new Map();
      for (const r of good) { const k = patTex(r.degs); tally.set(k, (tally.get(k) || 0) + 1); }
      const tallyTex = [...tally.entries()].sort((x, y) => y[1] - x[1]).map(([k, c]) => `${k}{:}\\,${c}`).join(',\\ ');
      const irrAt = good.filter((r) => r.degs.length === 1).map((r) => r.p);
      const cont = content(f0), segs = NP.hull.length - 1, last = NP.hull[NP.hull.length - 1], first = NP.hull[0];
      const oneSeg = segs === 1 && first[0] === 0 && last[0] === n && last[1] === 0 && first[1] > 0, dumas = oneSeg && gcdInt(first[1], n) === 1;
      const why = !E.lead ? T(tx`fails: \(${p}\mid c_${n}\)`, tx`不成立：\(${p}\mid c_${n}\)`) : !E.mids ? T(tx`fails: \(${p}\nmid\) some middle coefficient`, tx`不成立：\(${p}\) で割り切れない途中の係数があります`) : !E.last ? T(tx`fails: \(${p}^2\mid c_0\)`, tx`不成立：\(${p}^2\mid c_0\)`) : T(tx`holds at \(p=${p}\)`, tx`\(p=${p}\) で成立`);
      ctx.readout([
        { k: tx`\(f\)`, v: tx`\(${P0.tex}\)` },
        { k: T('content, Gauss', '容量（ガウス）'), v: cont === 1 ? T('1: primitive', '1：原始多項式') : tx`\(${cont}\)` + T(tx`: \(f=${cont}\cdot(${texPoly(primitive(f0))})\)`, tx`：\(f=${cont}\cdot(${texPoly(primitive(f0))})\)`) },
        { k: T(tx`Eisenstein for \(f(x${a ? (a > 0 ? '+' : '-') + Math.abs(a) : ''})\)`, tx`\(f(x${a ? (a > 0 ? '+' : '-') + Math.abs(a) : ''})\) のアイゼンシュタイン`), v: why, tone: E.ok ? 'good' : 'warn' },
        { k: T('Newton polygon', 'ニュートン多角形'), v: oneSeg ? T(tx`one segment, slope \(-${first[1]}/${n}\)`, tx`線分一本、傾き \(-${first[1]}/${n}\)`) + (dumas ? T(': irreducible', '：既約') : '') : (first[1] === 0 && segs === 1 ? T('flat: no information at this prime', '平ら：この素数からは情報なし') : T(tx`${segs} segment${segs > 1 ? 's' : ''}`, tx`${segs} 本の線分`)), tone: dumas ? 'good' : undefined },
        { k: tx`\(\Delta\)`, v: tx`\(${String(discriminant(f0))}\)` },
        { k: T(tx`irreducible mod \(p\)`, tx`\(p\) を法として既約`), v: irrAt.length ? tx`\(p=${irrAt.slice(0, 6).join(',')}${irrAt.length > 6 ? ',\ldots' : ''}\)` : T('never', 'なし'), tone: irrAt.length ? 'good' : 'warn' },
        { k: T('patterns (good primes)', 'パターン（良い素数）'), v: tx`\(${tallyTex}\)` },
        { k: T(tx`over \(\mathbb Q\)`, tx`\(\mathbb Q\) 上`), v: T(TRUTH[pi].why[0], TRUTH[pi].why[1]), tone: TRUTH[pi].irr ? 'good' : 'warn' },
      ], E.ok || dumas
        ? T(tx`The Newton polygon is a single segment with no lattice point inside, so \(f\) cannot factor even over the \(${p}\)-adic numbers, let alone over \(\mathbb Q\).`, tx`ニュートン多角形は内部に格子点のない一本の線分なので、\(f\) は \(${p}\) 進数体上ですら因数分解できず、まして \(\mathbb Q\) 上では因数分解できません。`)
        : irrAt.length ? T(tx`Irreducible mod \(${irrAt[0]}\) with the full degree, so any factorization over \(\mathbb Z\) would survive reduction: \(f\) is irreducible over \(\mathbb Q\) by Gauss's lemma.`, tx`\(${irrAt[0]}\) を法として次数を保ったまま既約なので、\(\mathbb Z\) 上の因数分解があれば還元しても残るはずです。ガウスの補題により \(f\) は \(\mathbb Q\) 上既約です。`)
          : T(tx`No prime below 100 keeps \(f\) irreducible. That proves nothing either way: try another shift or prime for Eisenstein, or compare the patterns, which must all be refinements of one factorization over \(\mathbb Z\).`, tx`100 未満のどの素数でも \(f\) は既約になりません。これはどちらの結論も示しません。アイゼンシュタインのずらしや素数を変えるか、パターンを比べてください。どのパターンも \(\mathbb Z\) 上の一つの因数分解を細かくしたものでなければなりません。`));
    },
  };
})();
