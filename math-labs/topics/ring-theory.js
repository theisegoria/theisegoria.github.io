'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, SQ5 = Math.sqrt(5);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * 1. The Gaussian integers Z[i]. The principal ideal (alpha) is the lattice spanned by alpha and i alpha, a square of area
   *    N(alpha) = a^2 + b^2, so [Z[i] : (alpha)] = N(alpha); the integer points z = s alpha + t i alpha with s, t in [0, 1)
   *    are one from each residue class. Factorisation: 2 = -i (1 + i)^2 ramifies, p = 3 mod 4 stays prime (inert),
   *    p = 1 mod 4 splits as p = (x + yi)(x - yi) = (x + yi)(y + xi)(-i).
   * 2. Z/m x Z/n and the Chinese remainder map k -> (k mod m, k mod n). The orbit of 1 closes after lcm(m, n) steps, so the
   *    map is a bijection exactly when gcd(m, n) = 1. Units, zero divisors and idempotents are read coordinatewise.
   * 3. The order Z[sqrt -5]. An ideal is a sublattice of Z^2 (basis 1, sqrt -5) with Hermite normal form {A, B + C sqrt -5},
   *    C | A, C | B, norm N(I) = AC = index. Its norm form (A/C) x^2 + (2B/C) xy + ((B^2 + 5C^2)/(AC)) y^2 has discriminant
   *    -20 and reduces to x^2 + 5y^2 (principal) or 2x^2 + 2xy + 3y^2 (not principal): the class group has order 2. Prime
   *    ideals: p2 = (2, 1 + sqrt -5) with p2^2 = (2); p5 = (sqrt -5); p splits when -5 is a square mod p, inert otherwise.
   */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  const mod = (a, m) => ((a % m) + m) % m;
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const factorInt = (n) => { const out = []; n = Math.abs(n); for (let p = 2; p * p <= n; p++) if (n % p === 0) { let e = 0; while (n % p === 0) { n /= p; e++; } out.push([p, e]); } if (n > 1) out.push([n, 1]); return out; };
  const vp = (n, p) => { n = Math.abs(n); if (!n) return Infinity; let k = 0; while (n % p === 0) { n /= p; k++; } return k; };
  const egcd = (a, b) => { let [r0, r1, s0, s1, t0, t1] = [a, b, 1, 0, 0, 1]; while (r1) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; [t0, t1] = [t1, t0 - q * t1]; } return [r0, s0, t0]; };
  const inv = (a, m) => { const [g, s] = egcd(mod(a, m), m); return g === 1 ? mod(s, m) : null; };
  const phi = (n) => factorInt(n).reduce((acc, [p, e]) => acc * (p - 1) * p ** (e - 1), 1);

  /* ---- 1. Gaussian integers ---- */
  const gnorm = (a, b) => a * a + b * b;
  const gmul = (z, w) => [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]];
  // exact quotient z / w, or null when w does not divide z
  const gdiv = (z, w) => { const n = gnorm(w[0], w[1]), re = z[0] * w[0] + z[1] * w[1], im = z[1] * w[0] - z[0] * w[1]; return re % n || im % n ? null : [re / n + 0, im / n + 0]; };
  const twoSquares = (p) => { for (let y = 1; 2 * y * y < p; y++) { const x = Math.round(Math.sqrt(p - y * y)); if (x * x + y * y === p) return [x, y]; } return null; };
  const splitType = (p) => (p === 2 ? 'ramified' : p % 4 === 1 ? 'split' : 'inert');
  const isGaussPrime = (x, y) => { x = Math.abs(x); y = Math.abs(y); if (x === 0 || y === 0) { const q = x + y; return isPrime(q) && q % 4 === 3; } return isPrime(x * x + y * y); };
  // alpha = unit * prod pi^e with every pi in the first quadrant (re > 0, im >= 0)
  function gaussFactor(a, b) {
    const N = gnorm(a, b); if (!N) return null;
    let z = [a, b]; const fs = [];
    const strip = (pi) => { let k = 0, q; while ((q = gdiv(z, pi))) { z = q; k++; } return k; };
    for (const [p] of factorInt(N)) {
      if (p === 2) fs.push({ pi: [1, 1], e: strip([1, 1]), p, kind: 'ramified' });
      else if (p % 4 === 3) fs.push({ pi: [p, 0], e: strip([p, 0]), p, kind: 'inert' });
      else { const [x, y] = twoSquares(p); for (const pi of [[x, y], [y, x]]) { const e = strip(pi); if (e) fs.push({ pi, e, p, kind: 'split' }); } }
    }
    return { unit: z, factors: fs };
  }
  // the integer points of the half-open square spanned by alpha and i alpha: one representative of each class mod alpha
  function cosetReps(a, b) {
    const N = gnorm(a, b), out = []; if (!N) return out;
    const xs = [0, a, -b, a - b], ys = [0, b, a, a + b];
    for (let x = Math.min(...xs); x <= Math.max(...xs); x++) for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const s = x * a + y * b, t = y * a - x * b;
      if (s >= 0 && s < N && t >= 0 && t < N) out.push([x, y]);
    }
    return out;
  }
  // nearest-multiple reduction z mod alpha (a canonical remainder of norm < N(alpha))
  const gmod = (z, w) => { const n = gnorm(w[0], w[1]), re = z[0] * w[0] + z[1] * w[1], im = z[1] * w[0] - z[0] * w[1]; const q = [Math.round(re / n), Math.round(im / n)]; const p = gmul(q, w); return [z[0] - p[0], z[1] - p[1]]; };
  const inGaussIdeal = (z, w) => gdiv(z, w) !== null;

  /* ---- 2. Z/m x Z/n ---- */
  const crt = (r, m, s, n) => { const g = gcd(m, n); if (mod(r - s, g)) return null; const l = (m / g) * n; for (let k = mod(r, m); k < l; k += m) if (mod(k, n) === mod(s, n)) return k; return null; };
  const zstatus = (k, N) => { k = mod(k, N); return { unit: gcd(k, N) === 1, zero: k === 0, idem: (k * k) % N === k, nilp: factorInt(N).every(([p]) => k % p === 0) }; };
  const pairStatus = (r, m, s, n) => ({ unit: gcd(r, m) === 1 && gcd(s, n) === 1, zero: mod(r, m) === 0 && mod(s, n) === 0, idem: mod(r * r - r, m) === 0 && mod(s * s - s, n) === 0 });
  const orbitOne = (m, n) => { const l = (m / gcd(m, n)) * n, out = []; for (let k = 0; k < l; k++) out.push([k % m, k % n]); return out; };
  const idemCount = (N) => 2 ** factorInt(N).length;
  // a non-zero annihilator of a non-unit (r, s): (m / gcd(r, m), 0) or (0, n / gcd(s, n))
  const annihilator = (r, m, s, n) => (gcd(r, m) > 1 ? [m / gcd(r, m) % m, 0] : gcd(s, n) > 1 ? [0, n / gcd(s, n) % n] : null);

  /* ---- 3. Z[sqrt -5] ---- */
  const qnorm = (x, y) => x * x + 5 * y * y;
  const qmul = (u, w) => [u[0] * w[0] - 5 * u[1] * w[1], u[0] * w[1] + u[1] * w[0]];
  // Hermite normal form {A, B + C sqrt -5} of the ideal generated by the given elements, or null for the zero ideal
  function idealHNF(gens) {
    let rows = [];
    for (const [x, y] of gens) if (x || y) { rows.push([x, y]); rows.push([-5 * y, x]); }
    if (!rows.length) return null;
    for (let it = 0; it < 200; it++) {
      rows = rows.filter((q) => q[0] || q[1]);
      const nz = rows.filter((q) => q[1] !== 0);
      if (nz.length <= 1) break;
      nz.sort((p, q) => Math.abs(p[1]) - Math.abs(q[1]));
      const pv = nz[0];
      for (const q of rows) if (q !== pv && q[1] !== 0) { const k = Math.trunc(q[1] / pv[1]); q[0] -= k * pv[0]; q[1] -= k * pv[1]; }
    }
    const pv = rows.find((q) => q[1] !== 0); let A = 0;
    for (const q of rows) if (q[1] === 0) A = gcd(A, q[0]);
    if (!pv || !A) return null;
    let B = pv[0], C = pv[1]; if (C < 0) { B = -B; C = -C; }
    return { A, B: mod(B, A), C };
  }
  const idealNorm = (I) => I.A * I.C;
  const inIdeal = (I, [x, y]) => mod(y, I.C) === 0 && mod(x - (y / I.C) * I.B, I.A) === 0;
  const idealEq = (I, J) => !!I && !!J && I.A === J.A && I.B === J.B && I.C === J.C;
  const idealMul = (g1, g2) => { const out = []; for (const u of g1) for (const w of g2) out.push(qmul(u, w)); return out; };
  const idealGens = (I) => [[I.A, 0], [I.B, I.C]];
  const normForm = (I) => [I.A / I.C, (2 * I.B) / I.C, (I.B * I.B + 5 * I.C * I.C) / (I.A * I.C)];
  function reduceForm(a, b, c) {
    const D = b * b - 4 * a * c;
    for (let it = 0; it < 200; it++) {
      if (b > a || b <= -a) { const k = Math.floor((a - b) / (2 * a)); b += 2 * a * k; c = (b * b - D) / (4 * a); }
      if (a > c) { const t = a; a = c; c = t; b = -b; continue; }
      if (a === c && b < 0) b = -b;
      return [a, b, c];
    }
    return [a, b, c];
  }
  const isPrincipalForm = (f) => f[0] === 1;
  // tau = (B + i C sqrt 5) / A, the shape of the lattice, moved into the fundamental domain of SL2(Z) step by step
  function tauPath(I) {
    let x = I.B / I.A, y = (I.C * SQ5) / I.A; const path = [[x, y]];
    for (let it = 0; it < 60; it++) {
      const k = Math.round(x); if (k) { x -= k; path.push([x, y]); }
      const r2 = x * x + y * y;
      if (r2 < 1 - 1e-9) { x = -x / r2; y = y / r2; path.push([x, y]); continue; }
      break;
    }
    if (x > 0.5 - 1e-9) { x -= 1; path.push([x, y]); }
    return path;
  }
  // an element of norm N(I) in I, if there is one (then I is generated by it)
  function principalGen(I) {
    const N = idealNorm(I), Y = Math.floor(Math.sqrt(N / 5) + 1e-9);
    for (let v = 0; v * I.C <= Y; v++) for (const sv of v ? [1, -1] : [1]) {
      const y = sv * v * I.C, rest = N - 5 * y * y, xr = Math.round(Math.sqrt(Math.max(0, rest)));
      if (xr * xr !== rest) continue;
      for (const x of xr ? [xr, -xr] : [0]) if (inIdeal(I, [x, y])) return [x, y];
    }
    return null;
  }
  const sqrtMod5 = (p) => { const t = mod(-5, p); for (let r = 1; r < p; r++) if ((r * r) % p === t) return r; return null; };
  const repByPrincipal = (p) => { for (let y = 0; 5 * y * y <= p; y++) { const x = Math.round(Math.sqrt(p - 5 * y * y)); if (x * x + 5 * y * y === p) return true; } return false; };
  // the prime ideals over p: {p, kind, sign, r, norm, principal}
  function primesOver(p) {
    if (p === 2) return [{ p, kind: 'ramified', sign: 1, r: 1, norm: 2, principal: false }];
    if (p === 5) return [{ p, kind: 'ramified', sign: 1, r: 0, norm: 5, principal: true }];
    const r = sqrtMod5(p);
    if (r === null) return [{ p, kind: 'inert', sign: 1, r: 0, norm: p * p, principal: true }];
    const pr = repByPrincipal(p);
    return [{ p, kind: 'split', sign: 1, r, norm: p, principal: pr }, { p, kind: 'split', sign: -1, r, norm: p, principal: pr }];
  }
  function valElem([x, y], q) {
    if (!x && !y) return Infinity;
    const p = q.p;
    if (q.kind === 'ramified') return vp(qnorm(x, y), p);
    const t = Math.min(vp(x, p), vp(y, p));
    if (q.kind === 'inert') return t;
    const P = p ** t, x1 = x / P, y1 = y / P;
    return t + (mod(x1 - q.r * q.sign * y1, p) === 0 ? vp(qnorm(x1, y1), p) : 0);
  }
  // prime ideal factorisation of the ideal generated by gens
  function idealFactor(gens) {
    const I = idealHNF(gens); if (!I) return null;
    const out = [];
    for (const [p] of factorInt(idealNorm(I))) for (const q of primesOver(p)) {
      const e = Math.min(...gens.filter((g) => g[0] || g[1]).map((g) => valElem(g, q)));
      if (e > 0) out.push({ ...q, e });
    }
    return out;
  }
  const classParity = (fac) => fac.reduce((s, q) => s + (q.principal ? 0 : q.e), 0) % 2;
  // Lagrange-Gauss reduction of the lattice basis (A, 0), (B, C sqrt 5) in the plane
  function reducedBasis(I) {
    let u = [I.A, 0], w = [I.B, I.C * SQ5];
    const d = (p, q) => p[0] * q[0] + p[1] * q[1];
    for (let it = 0; it < 60; it++) {
      if (d(w, w) < d(u, u)) { const t = u; u = w; w = t; }
      const mu = Math.round(d(u, w) / d(u, u)); if (!mu) break;
      w = [w[0] - mu * u[0], w[1] - mu * u[1]];
    }
    if (u[0] * w[1] - u[1] * w[0] < 0) w = [-w[0], -w[1]];
    return [u, w];
  }

  const M = { gcd, mod, isPrime, factorInt, vp, inv, phi, gnorm, gmul, gdiv, twoSquares, splitType, isGaussPrime, gaussFactor, cosetReps, gmod, inGaussIdeal,
    crt, zstatus, pairStatus, orbitOne, idemCount, annihilator,
    qnorm, qmul, idealHNF, idealNorm, inIdeal, idealEq, idealMul, idealGens, normForm, reduceForm, isPrincipalForm, tauPath, principalGen, sqrtMod5, primesOver, valElem, idealFactor, classParity, reducedBasis };
  (window.LabModels = window.LabModels || {})['ring-theory'] = M;

  /* ---------------- TeX helpers ---------------- */
  const coefTeX = (x, y, unit) => { if (!y) return String(x); const im = (Math.abs(y) === 1 ? '' : Math.abs(y)) + unit; if (!x) return (y < 0 ? '-' : '') + im; return x + (y < 0 ? '-' : '+') + im; };
  const gTeX = (x, y) => coefTeX(x, y, 'i');
  const qTeX = (x, y) => coefTeX(x, y, '\\sqrt{-5}');
  const powTeX = (base, e, paren) => (paren ? `(${base})` : base) + (e > 1 ? `^{${e}}` : '');
  const unitTeX = (u) => (u[0] === 1 ? '' : u[0] === -1 ? '-' : u[1] === 1 ? 'i' : '-i');
  const gaussFactorTeX = (fz) => { if (!fz.factors.length) return gTeX(fz.unit[0], fz.unit[1]); const u = unitTeX(fz.unit), parts = fz.factors.map((f) => powTeX(gTeX(f.pi[0], f.pi[1]), f.e, f.pi[1] !== 0 && !(fz.factors.length === 1 && f.e === 1 && u === ''))); return u + (u.endsWith('i') && fz.factors[0].pi[1] === 0 ? '\\cdot ' : '') + parts.join('\\,'); };
  const primeLabel = (q) => (q.kind === 'inert' ? `(${q.p})` : q.kind === 'split' && q.sign < 0 ? `\\bar{\\mathfrak p}_{${q.p}}` : `\\mathfrak p_{${q.p}}`);
  const primeGens = (q) => (q.kind === 'inert' ? `(${q.p})` : q.p === 2 ? '(2,\\,1+\\sqrt{-5})' : q.p === 5 ? '(\\sqrt{-5})' : `(${q.p},\\,${q.r}${q.sign > 0 ? '+' : '-'}\\sqrt{-5})`);
  const factorTeX = (fac) => (fac.length ? fac.map((q) => primeLabel(q) + (q.e > 1 ? `^{${q.e}}` : '')).join('\\,') : '(1)');

  /* ================= 1. Gaussian integers: ideals as sublattices ================= */
  const KINDG = { split: ['splits', '分解'], inert: ['inert', '惰性'], ramified: ['ramifies', '分岐'] };
  D['ring-gaussian'] = {
    render(ctx, v) {
      const a = clamp(Math.round(v.a), -4, 4), b = clamp(Math.round(v.b), -4, 4), N = gnorm(a, b), W = 8.6, WP = 7.6;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The Gaussian integers \(\mathbb Z[i]\) are the integer points of the plane. Blue points are the multiples of \(\alpha\), the principal ideal \((\alpha)=\alpha\,\mathbb Z[i]\): the whole lattice turned and scaled by \(\alpha\). The gold square has sides \(\alpha\) and \(i\alpha\). The orange points inside it are one from each residue class mod \(\alpha\). Drag \(\alpha\).`, tx`ガウス整数 \(\mathbb Z[i]\) は平面の格子点です。青い点は \(\alpha\) の倍数で、単項イデアル \((\alpha)=\alpha\,\mathbb Z[i]\) をなします。これは格子全体を \(\alpha\) によって回転・拡大したものです。金色の正方形の 2 辺は \(\alpha\) と \(i\alpha\) で、その中のオレンジ色の点は、\(\alpha\) を法とする剰余類から一つずつ選んだ代表です。\(\alpha\) をドラッグしてください。`));
      const g1 = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The Gaussian primes with \(|x|,|y|\le 7\). The prime factors of \(\alpha\) are ringed in gold (with their multiplicity when it is more than 1; the factorisation is in the readout), and the dashed circle has radius \(\sqrt{N(\alpha)}\). On the real axis only the primes \(p\equiv 3\pmod 4\) survive; \(2\) and the primes \(p\equiv1\pmod 4\) factor.`, tx`\(|x|,|y|\le 7\) の範囲のガウス素数です。\(\alpha\) の素因数を金色の輪で囲み（重複度が 1 より大きいときはそれも示し、分解そのものは読み取り欄にあります）、破線の円の半径は \(\sqrt{N(\alpha)}\) です。実軸上に残る素数は \(p\equiv 3\pmod 4\) のものだけで、\(2\) と \(p\equiv1\pmod 4\) の素数は分解します。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const f = L.fig(g1, { x: [-W, W], y: [-W, W], equal: true, maxH: 470, xlabel: tx`\(\operatorname{Re}\)`, ylabel: tx`\(\operatorname{Im}\)` });
      const reps = cosetReps(a, b), repSet = new Set(reps.map((q) => q.join(',')));
      if (N) {
        // the ideal's own square grid, then its fundamental square
        const K = Math.ceil((W * 1.5) / Math.sqrt(N)) + 1, ia = [-b, a];
        for (let k = -K; k <= K; k++) {
          f.line([[k * a - K * ia[0], k * b - K * ia[1]], [k * a + K * ia[0], k * b + K * ia[1]]], { c: 'c1', w: 0.8, op: 0.35, layer: 'under' });
          f.line([[k * ia[0] - K * a, k * ia[1] - K * b], [k * ia[0] + K * a, k * ia[1] + K * b]], { c: 'c1', w: 0.8, op: 0.35, layer: 'under' });
        }
        f.poly([[0, 0], [a, b], [a - b, a + b], [-b, a]], { c: 'hl', w: 2, fill: 'hl', fo: 0.16, layer: 'under' });
      }
      for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) {
        const inI = N ? inGaussIdeal([x, y], [a, b]) : x === 0 && y === 0;
        if (inI) f.dot(x, y, { c: 'c1', r: 4.6 });
        else if (repSet.has(x + ',' + y)) f.dot(x, y, { c: 'c2', r: 4.2 });
        else f.dot(x, y, { c: 'muted', r: 1.9, op: 0.75 });
      }
      if (N) {
        f.arrow([0, 0], [a, b], { c: 'ink', w: 1.8, layer: 'main' });
        f.arrow([0, 0], [-b, a], { c: 'ink', w: 1.4, dash: '4 3', layer: 'main' });
        const ua = [a / Math.sqrt(N), b / Math.sqrt(N)];
        f.text(-b, a, tx`\(i\alpha\)`, { dx: -ua[0] * 16 - ua[1] * 4, dy: ua[1] * 16 - 4, small: true, layer: 'main' });
      }
      f.handle(a, b, { c: 'hl', label: T('the generator alpha', '生成元 α'), bounds: [-4, 4, -4, 4], snap: 1, onDrag: (x, y) => { ctx.set('a', x, true); ctx.set('b', y); } });
      f.text(a, b, tx`\(\alpha\)`, { dx: 12, dy: -12, layer: 'over' });

      // Gaussian primes
      const fp = L.fig(g2, { x: [-WP, WP], y: [-WP, WP], equal: true, maxH: 470, xlabel: tx`\(\operatorname{Re}\)`, ylabel: tx`\(\operatorname{Im}\)` });
      for (let x = -7; x <= 7; x++) for (let y = -7; y <= 7; y++) if (isGaussPrime(x, y)) fp.dot(x, y, { c: 'c1', r: 3.6 });
      const fz = N ? gaussFactor(a, b) : null;
      if (N) {
        fp.line(L.sample(0, TAU, 160, (t) => [Math.sqrt(N) * Math.cos(t), Math.sqrt(N) * Math.sin(t)]), { c: 'muted', w: 1.3, dash: '4 4' });
        fp.dot(a, b, { c: 'c2', r: 4.6, layer: 'main' });
        fp.text(a, b, tx`\(\alpha\)`, { dx: 10, dy: 14, small: true, layer: 'main' });
        fz.factors.forEach((q, i) => {
          fp.dot(q.pi[0], q.pi[1], { c: 'hl', r: 8.5, hollow: true, layer: 'main' });
          if (q.e > 1) fp.text(q.pi[0], q.pi[1], tx`\(\times${q.e}\)`, { anchor: 'start', dx: 11, dy: -9, small: true, layer: 'main' });
        });
      }
      L.legend(leg, [{ c: 'c1', kind: 'dot', label: T(tx`left: the ideal \((\alpha)\); right: Gaussian primes`, tx`左：イデアル \((\alpha)\)、右：ガウス素数`) }, { c: 'c2', kind: 'dot', label: T(tx`one representative of each class of \(\mathbb Z[i]/(\alpha)\)`, tx`\(\mathbb Z[i]/(\alpha)\) の各類の代表`) }, { c: 'hl', kind: 'fill', label: T(tx`fundamental square, area \(N(\alpha)\)`, tx`基本正方形、面積 \(N(\alpha)\)`) }, { c: 'hl', kind: 'dot', label: T(tx`prime factors of \(\alpha\)`, tx`\(\alpha\) の素因数`) }]);

      if (!N) { ctx.readout([{ k: tx`\(\alpha\)`, v: tx`\(0\)`, tone: 'warn' }], T(tx`The zero ideal \((0)=\{0\}\) has infinite index: it is the only ideal that is not a lattice of full rank. Move \(\alpha\) away from the origin.`, tx`零イデアル \((0)=\{0\}\) の指数は無限大です。全階数の格子にならない唯一のイデアルです。\(\alpha\) を原点から動かしてください。`)); return; }
      const ps = fz.factors.filter((q, i, arr) => arr.findIndex((w) => w.p === q.p) === i).map((q) => q.p);
      const prime = fz.factors.length === 1 && fz.factors[0].e === 1;
      ctx.readout([
        { k: tx`\(\alpha\)`, v: tx`\(${gTeX(a, b)}\)` },
        { k: T(tx`norm \(N(\alpha)=a^2+b^2\)`, tx`ノルム \(N(\alpha)=a^2+b^2\)`), v: tx`\(${a * a}+${b * b}=${N}\)` },
        { k: T(tx`index \([\mathbb Z[i]:(\alpha)]\) (orange points)`, tx`指数 \([\mathbb Z[i]:(\alpha)]\)（オレンジの点）`), v: tx`\(${reps.length}\)`, tone: 'good' },
        { k: T('factorisation', '素因数分解'), v: tx`\(${gTeX(a, b)}=${gaussFactorTeX(fz)}\)`, tone: 'key' },
        { k: T(tx`rational primes \(p\mid N(\alpha)\)`, tx`有理素数 \(p\mid N(\alpha)\)`), v: ps.map((p) => tx`\(${p}\)` + T(` ${KINDG[splitType(p)][0]}`, `：${KINDG[splitType(p)][1]}`)).join(T(', ', '、')) },
      ], N === 1 ? T(tx`\(\alpha\) is a unit: \((\alpha)\) is the whole ring, every point is blue and there is one residue class.`, tx`\(\alpha\) は単元です。\((\alpha)\) は環全体で、すべての点が青になり、剰余類は一つだけです。`)
        : prime ? T(tx`\(\alpha\) is a Gaussian prime, so \((\alpha)\) is a maximal ideal and \(\mathbb Z[i]/(\alpha)\) is a field with ${N} elements. ${b === 0 || a === 0 ? `It is a rational prime \\(p\\equiv3\\pmod 4\\) up to a unit: \\(p\\) stays prime and the field has \\(p^2\\) elements.` : `Its norm ${N} is a rational prime, which ${N === 2 ? 'ramifies' : 'splits'} as \\(\\alpha\\bar\\alpha\\).`}`, tx`\(\alpha\) はガウス素数なので、\((\alpha)\) は極大イデアルで、\(\mathbb Z[i]/(\alpha)\) は元が ${N} 個の体です。${b === 0 || a === 0 ? '単元倍を除いて有理素数 \\(p\\equiv3\\pmod 4\\) なので、\\(p\\) は素数のままで、体の元の個数は \\(p^2\\) です。' : `ノルム ${N} は有理素数で、\\(\\alpha\\bar\\alpha\\) と${N === 2 ? '分岐' : '分解'}します。`}`)
          : T(tx`The norm is multiplicative, \(N(\beta\gamma)=N(\beta)N(\gamma)\), so the factorisation of \(N(\alpha)=${N}\) in \(\mathbb Z\) tells you the norms of the prime factors of \(\alpha\). The index of \((\alpha)\) is \(N(\alpha)\) because the gold square has that area and tiles the plane.`, tx`ノルムは乗法的で \(N(\beta\gamma)=N(\beta)N(\gamma)\) が成り立つので、\(\mathbb Z\) での \(N(\alpha)=${N}\) の分解から \(\alpha\) の素因数のノルムがわかります。\((\alpha)\) の指数が \(N(\alpha)\) になるのは、金色の正方形の面積がちょうどそれで、平面を敷き詰めるからです。`));
    },
  };

  /* ================= 2. Z/m x Z/n on a torus: the Chinese remainder theorem (3D) ================= */
  const TR = 2.3, Tr = 0.92;
  const torusPt = (u, w, lift = 0) => { const rr = Tr + lift, q = TR + rr * Math.cos(w); return [q * Math.cos(u), q * Math.sin(u), rr * Math.sin(w)]; };
  // residue i mod m runs around the tube, residue j mod n around the hole
  const cellPt = (i, j, m, n, lift = 0) => torusPt((TAU * j) / n, (TAU * i) / m, lift);
  D['ring-crt'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.ah = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const m = clamp(Math.round(v.m), 2, 9), n = clamp(Math.round(v.n), 2, 9), r = mod(Math.round(v.r), m), s = mod(Math.round(v.s), n);
      const g = gcd(m, n), l = (m / g) * n, k = crt(r, m, s, n), ps = pairStatus(r, m, s, n);
      st.cur = { m, n, r, s, g, l };
      L.setText(st.cap1, T(tx`The ring \(\mathbb Z/${m}\times\mathbb Z/${n}\) drawn on a torus: the residue mod ${m} runs around the tube, the residue mod ${n} around the hole. The teal curve is the path of \(1=(1,1)\): each step adds \((1,1)\). Drag the gold point to pick an element; drag elsewhere to turn the torus.`, tx`環 \(\mathbb Z/${m}\times\mathbb Z/${n}\) をトーラスの上に描いています。${m} を法とする剰余は管のまわりを、${n} を法とする剰余は穴のまわりを回ります。青緑の曲線は \(1=(1,1)\) の道筋で、1 歩ごとに \((1,1)\) を足します。金色の点をドラッグすると元を選べ、それ以外の場所をドラッグするとトーラスが回ります。`));
      L.setText(st.cap2, T(tx`The same torus cut open into an \(${m}\times${n}\) grid. The number in a cell is the \(k\) in \(\mathbb Z/${m * n}\) with \(k\equiv\) row \(\pmod{${m}}\) and \(k\equiv\) column \(\pmod{${n}}\), when there is one. Press Play to walk \(k=0,1,2,\dots\) along the diagonal.`, tx`同じトーラスを切り開いた \(${m}\times${n}\) の格子です。マスの数は、\(k\equiv\) 行 \(\pmod{${m}}\)、\(k\equiv\) 列 \(\pmod{${n}}\) となる \(\mathbb Z/${m * n}\) の \(k\) で、存在するときだけ書いてあります。再生を押すと、\(k=0,1,2,\dots\) が対角線に沿って進みます。`));

      // the cut-open grid
      st.g2.replaceChildren(); st.ah.replaceChildren();
      const f = L.fig(st.g2, { x: [-0.62, n - 0.38], y: [-0.62, m - 0.38], equal: true, maxH: 430, grid: false, xlabel: tx`\(k \bmod ${n}\)`, ylabel: tx`\(k \bmod ${m}\)`, ticksX: L.seq(n, (j) => [j, String(j)]), ticksY: L.seq(m, (i) => [i, String(i)]) });
      for (let i = 0; i <= m; i++) f.seg([-0.5, i - 0.5], [n - 0.5, i - 0.5], { c: 'muted', w: 0.8, op: 0.6 });
      for (let j = 0; j <= n; j++) f.seg([j - 0.5, -0.5], [j - 0.5, m - 0.5], { c: 'muted', w: 0.8, op: 0.6 });
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
        const q = pairStatus(i, m, j, n), kk = crt(i, m, j, n), col = q.unit ? 'c1' : 'c2';
        if (q.idem) f.circle(j, i, 0.34, { c: 'ink', w: 1, layer: 'main' });
        if (kk === null) f.dot(j, i, { c: col, r: 3.2, op: 0.55 });
        else f.text(j, i, String(kk), { c: col, dy: 4.5, small: m > 6 || n > 6, layer: 'main' });
      }
      const pathSeg = (kk) => {
        const i = kk % m, j = kk % n, mx = j + 0.5, my = i + 0.5, wx = j + 1 === n ? n : 0, wy = i + 1 === m ? m : 0;
        return [[[j, i], [mx, my]], [[mx - wx, my - wy], [(kk + 1) % n, (kk + 1) % m]]];
      };
      const drawPath = (upto, layer) => { for (let kk = 0; kk < upto; kk++) for (const sg of pathSeg(kk)) f.seg(sg[0], sg[1], { c: 'c3', w: 2, op: 0.55, layer }); };
      drawPath(l, 'under');
      f.handle(s, r, { c: 'hl', r: 7, label: T('the chosen element', '選んだ元'), bounds: [0, n - 1, 0, m - 1], snap: 1, onDrag: (x, y) => { ctx.set('s', x, true); ctx.set('r', y); } });
      const dur = Math.max(4, 0.32 * l);
      st.anim = L.animator(st.ah, (dt, t, lab) => {
        f.clear('under'); f.clear('over');
        const fr = t / dur;
        if (fr >= 1) { drawPath(l, 'under'); lab.textContent = T(`the path closes after lcm(${m}, ${n}) = ${l} steps`, `道筋は lcm(${m}, ${n}) = ${l} 歩で閉じます`); return false; }
        const kk = Math.min(l - 1, Math.floor(fr * l));
        drawPath(kk, 'under');
        f.dot(kk % n, kk % m, { c: 'hl', r: 13, hollow: true, layer: 'over' });
        lab.textContent = `k = ${kk}: (${kk % m}, ${kk % n})`;
        return true;
      }, { autoplay: false, once: true, initialT: 1e4, playLabel: T('Walk the path of 1', '1 の道筋をたどる') });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'dot', label: T('unit (both coordinates are units)', '単元（両方の成分が単元）') }, { c: 'c2', kind: 'dot', label: T('zero divisor or zero', '零因子または 0') }, { c: 'ink', kind: 'dot', label: T(tx`idempotent \(e^2=e\) (ringed)`, tx`冪等元 \(e^2=e\)（輪で囲む）`) }, { c: 'c3', label: T(tx`path of \(1\): the image of \(\mathbb Z/${m * n}\)`, tx`\(1\) の道筋：\(\mathbb Z/${m * n}\) の像`) }, { c: 'hl', kind: 'dot', label: T('the chosen element', '選んだ元') }]);

      const ir = inv(r, m), is = inv(s, n), ann = annihilator(r, m, s, n);
      const statusV = ps.unit ? T(tx`unit, inverse \((${ir},${is})\)`, tx`単元、逆元 \((${ir},${is})\)`) + (k !== null ? tx`\(\ \leftrightarrow\ ${crt(ir, m, is, n)}\)` : '')
        : ps.zero ? T('zero', '0') : T(tx`zero divisor: \((${r},${s})\cdot(${ann[0]},${ann[1]})=(0,0)\)`, tx`零因子：\((${r},${s})\cdot(${ann[0]},${ann[1]})=(0,0)\)`);
      ctx.readout([
        { k: T(tx`\(\gcd(m,n)\), \(\operatorname{lcm}(m,n)\)`, tx`\(\gcd(m,n)\)、\(\operatorname{lcm}(m,n)\)`), v: tx`\(${g},\ ${l}\)`, tone: g === 1 ? 'good' : 'warn' },
        { k: T('chosen element', '選んだ元'), v: tx`\((${r},${s})\)` + (k !== null ? tx`\(\ \leftrightarrow\ k=${k}\)` : T(tx`, no \(k\): \(${r}\not\equiv${s}\pmod{${g}}\)`, tx`、\(k\) なし：\(${r}\not\equiv${s}\pmod{${g}}\)`)), tone: 'key' },
        { k: T('status', '種類'), v: statusV + (ps.idem ? T(', idempotent', '、冪等元') : '') },
        { k: T(tx`units \(\varphi(${m})\varphi(${n})\) vs \(\varphi(${m * n})\)`, tx`単元の数 \(\varphi(${m})\varphi(${n})\) と \(\varphi(${m * n})\)`), v: T(tx`\(${phi(m) * phi(n)}\ \text{vs}\ ${phi(m * n)}\)`, tx`\(${phi(m) * phi(n)}\)、\(${phi(m * n)}\)`) },
        { k: T(tx`idempotents, product vs \(\mathbb Z/${m * n}\)`, tx`冪等元の数：直積と \(\mathbb Z/${m * n}\)`), v: T(tx`\(${idemCount(m) * idemCount(n)}\ \text{vs}\ ${idemCount(m * n)}\)`, tx`\(${idemCount(m) * idemCount(n)}\)、\(${idemCount(m * n)}\)`) },
      ], g === 1 ? T(tx`\(\gcd(${m},${n})=1\): the path of \(1\) visits all ${m * n} cells before it closes, so \(k\mapsto(k\bmod ${m},\,k\bmod ${n})\) is a bijection, and since it respects \(+\) and \(\times\) it is a ring isomorphism \(\mathbb Z/${m * n}\cong\mathbb Z/${m}\times\mathbb Z/${n}\). Units, zero divisors and idempotents can be read off coordinatewise.`, tx`\(\gcd(${m},${n})=1\) なので、\(1\) の道筋は閉じる前に ${m * n} 個のマスをすべて訪れます。したがって \(k\mapsto(k\bmod ${m},\,k\bmod ${n})\) は全単射で、\(+\) と \(\times\) を保つので環同型 \(\mathbb Z/${m * n}\cong\mathbb Z/${m}\times\mathbb Z/${n}\) です。単元、零因子、冪等元は成分ごとに読み取れます。`)
        : T(tx`\(\gcd(${m},${n})=${g}\): the path of \(1\) closes after only ${l} of the ${m * n} cells, and the faint teal curves are the ${g - 1 === 1 ? 'other coset' : `other ${g - 1} cosets`} it never reaches. The map \(k\mapsto(k\bmod ${m},\,k\bmod ${n})\) is not onto, and \(\mathbb Z/${m * n}\not\cong\mathbb Z/${m}\times\mathbb Z/${n}\): in the product every element has additive order dividing ${l}, but \(1\in\mathbb Z/${m * n}\) has order ${m * n}.`, tx`\(\gcd(${m},${n})=${g}\) なので、\(1\) の道筋は ${m * n} 個のうち ${l} 個のマスを回っただけで閉じます。薄い青緑の曲線は、道筋が決して届かない残りの ${g - 1} 個の剰余類です。写像 \(k\mapsto(k\bmod ${m},\,k\bmod ${n})\) は全射ではなく、\(\mathbb Z/${m * n}\not\cong\mathbb Z/${m}\times\mathbb Z/${n}\) です。直積ではどの元の加法的位数も ${l} を割りますが、\(\mathbb Z/${m * n}\) の \(1\) の位数は ${m * n} だからです。`));

      const drawClock = () => {
        st.v3.replaceChildren();
        const N = m * n, fc = L.fig(st.v3, { x: [-1.32, 1.32], y: [-1.32, 1.32], equal: true, axes: false, grid: false, maxH: 440 });
        fc.circle(0, 0, 1, { c: 'muted', w: 1.2 });
        const ang = (q) => PI / 2 - (TAU * q) / N;
        for (let q = 0; q < N; q++) {
          const z = zstatus(q, N), x = Math.cos(ang(q)), y = Math.sin(ang(q));
          if (z.idem) fc.circle(x, y, 0.07, { c: 'ink', w: 1.2 });
          fc.dot(x, y, { c: q === k ? 'hl' : z.unit ? 'c1' : 'c2', r: q === k ? 7 : 4.2 });
          if (N <= 36 || q % 2 === 0) fc.text(1.16 * x, 1.16 * y, String(q), { small: true, dy: 4, c: 'muted' });
        }
        L.setText(st.cap1, T(tx`The clock \(\mathbb Z/${N}\): blue residues are units, orange ones are zero divisors, ringed ones are idempotents. The gold point is the chosen element when it comes from some \(k\).`, tx`時計 \(\mathbb Z/${N}\) です。青い剰余は単元、オレンジは零因子、輪で囲んだものは冪等元です。金色の点は、選んだ元がある \(k\) から来ているときのその \(k\) です。`));
      };

      const narrow = ctx.host.clientWidth > 0 && ctx.host.clientWidth < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 1.02 : 0.86, maxH: 520, camera: narrow ? [0.6, -10.6, 8.4] : [0.5, -9.4, 7.4], target: [0, 0, -0.35], fov: 34,
        label: T('3D torus carrying the ring Z/m x Z/n. Drag to rotate, drag the gold point to choose an element.', '環 Z/m×Z/n をのせた 3D のトーラス。ドラッグで回転、金色の点をドラッグすると元を選べます。'),
        init(S) {
          st.flat = false; st.S = S; st.key = null;
          st.torus = S.surface((u, w) => torusPt(u, w), { u: [0, TAU], v: [0, TAU], nu: 128, nv: 48, c: 'plate', rough: 0.55, coat: 0.35 });
          st.grid = S.lines([], { c: 'ink', opacity: 0.32, w: 1.1 });
          st.cos = S.lines([], { c: 'c3', opacity: 0.4, w: 1.6 });
          st.path = S.tube([[0, 0, 0], [0, 0, 1e-3]], { r: 0.045, c: 'c3', closed: true, rough: 0.3 });
          st.pts = S.points([], { max: 81, colours: [], r: 0.1 });
          st.l0 = S.label('0', [0, 0, 0], { small: true, occlude: true }); st.l1 = S.label('1', [0, 0, 0], { small: true, occlude: true });
          st.hlab = S.label(tx`\((${r},${s})\)`, cellPt(r, s, m, n, 0.12), { math: true, dx: 16, dy: -14 });
          st.hdl = S.handle(cellPt(r, s, m, n, 0.12), { c: 'hl', r: 0.15, facing: true, label: '', onDrag: (q) => {
            const c = st.cur, u = Math.atan2(q.y, q.x), w = Math.atan2(q.z, Math.hypot(q.x, q.y) - TR);
            const j = mod(Math.round((u * c.n) / TAU), c.n), i = mod(Math.round((w * c.m) / TAU), c.m);
            if (i !== c.r || j !== c.s) { ctx.set('r', i, true); ctx.set('s', j); }
            st.hlab.set(cellPt(i, j, c.m, c.n, 0.12)); return cellPt(i, j, c.m, c.n, 0.12);
          } });
          st.hdl.castShadow = false;
        },
        update(S) {
          const c = st.cur, key = c.m + ':' + c.n;
          if (st.key !== key) {
            const first = st.key === null; st.key = key;
            const segs = [];
            for (let j = 0; j < c.n; j++) { const u = (TAU * j) / c.n; for (let q = 0; q < 56; q++) segs.push([torusPt(u, (TAU * q) / 56, 0.006), torusPt(u, (TAU * (q + 1)) / 56, 0.006)]); }
            for (let i = 0; i < c.m; i++) { const w = (TAU * i) / c.m; for (let q = 0; q < 112; q++) segs.push([torusPt((TAU * q) / 112, w, 0.006), torusPt((TAU * (q + 1)) / 112, w, 0.006)]); }
            st.grid.update(segs);
            const NS = Math.min(1600, c.l * 20), path = [];
            for (let q = 0; q < NS; q++) { const t = (q * c.l) / NS; path.push(torusPt((TAU * t) / c.n, (TAU * t) / c.m, 0.035)); }
            st.path.update(path);
            const cs = [];
            for (let j = 1; j < c.g; j++) for (let q = 0; q < NS; q++) { const t0 = (q * c.l) / NS, t1 = ((q + 1) * c.l) / NS; cs.push([torusPt((TAU * t0) / c.n, (TAU * (t0 + j)) / c.m, 0.02), torusPt((TAU * t1) / c.n, (TAU * (t1 + j)) / c.m, 0.02)]); }
            st.cos.update(cs);
            const pts = [], cols = [], rad = [];
            for (let i = 0; i < c.m; i++) for (let j = 0; j < c.n; j++) {
              const q = pairStatus(i, c.m, j, c.n);
              pts.push(cellPt(i, j, c.m, c.n, 0.03)); cols.push(S.colour(q.unit ? 'c1' : 'c2')); rad.push(q.idem ? 0.15 : 0.095);
            }
            st.pts.update(pts, cols, rad);
            st.l0.set(cellPt(0, 0, c.m, c.n, 0.2)); st.l1.set(cellPt(1, 1, c.m, c.n, 0.2));
            if (first) S.fitStage();
          }
          st.hdl.at(cellPt(c.r, c.s, c.m, c.n, 0.12)); st.hlab.set(cellPt(c.r, c.s, c.m, c.n, 0.12), tx`\((${c.r},${c.s})\)`);
          S.invalidate();
        },
        fallback() { st.flat = true; drawClock(); },
      });
      if (st.flat) drawClock();
    },
  };

  /* ================= 3. Z[sqrt -5]: ideals as sublattices and the class group ================= */
  const FORM_TEX = (f) => (f[0] === 1 ? 'x^2+5y^2' : '2x^2+2xy+3y^2');
  D['ring-ideals'] = {
    render(ctx, v) {
      const a1 = clamp(Math.round(v.a1), -6, 6), b1 = clamp(Math.round(v.b1), -2, 2), a2 = clamp(Math.round(v.a2), -6, 6), b2 = clamp(Math.round(v.b2), -2, 2);
      const al = [a1, b1], be = [a2, b2], I = idealHNF([al, be]);
      const WX = 7.6, WY = 5.5;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The ring \(\mathbb Z[\sqrt{-5}]\) as the lattice of points \(x+y\sqrt{-5}\), drawn at \((x,\ y\sqrt5)\). Blue points form the ideal \(I=(\alpha,\beta)\) of all combinations \(\alpha\rho+\beta\sigma\). The gold cell is a reduced basis of \(I\); its area is \(N(I)\) times the area \(\sqrt5\) of a cell of the whole ring. Drag \(\alpha\) and \(\beta\).`, tx`環 \(\mathbb Z[\sqrt{-5}]\) を、点 \(x+y\sqrt{-5}\) を \((x,\ y\sqrt5)\) に置いた格子として描いています。青い点は、組み合わせ \(\alpha\rho+\beta\sigma\) 全体からなるイデアル \(I=(\alpha,\beta)\) です。金色の平行四辺形は \(I\) の簡約基底で、その面積は環全体の基本領域の面積 \(\sqrt5\) の \(N(I)\) 倍です。\(\alpha\) と \(\beta\) をドラッグしてください。`));
      const g1 = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The shape of \(I\): its basis rescaled so that the first vector is \(1\), and the second vector \(\tau\) moved into the fundamental domain (shaded) by \(\tau\mapsto\tau+1\) and \(\tau\mapsto-1/\tau\). Every ideal lands on one of only two points: the ideal class group has order 2.`, tx`\(I\) の形です。基底を最初のベクトルが \(1\) になるように縮め、2 番目のベクトル \(\tau\) を \(\tau\mapsto\tau+1\) と \(\tau\mapsto-1/\tau\) で基本領域（網かけ）に移します。どのイデアルも、たった二つの点のどちらかに行き着きます。イデアル類群の位数は 2 です。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const f = L.fig(g1, { x: [-WX, WX], y: [-WY, WY], equal: true, maxH: 470, xlabel: tx`\(x\)`, ylabel: tx`\(y\sqrt5\)`, ticksY: [-2, -1, 0, 1, 2].map((q) => [q * SQ5, q ? `${q}√5`.replace('1√5', '√5') : '0']) });
      let red = null;
      if (I) {
        red = reducedBasis(I);
        const [u, w] = red;
        f.poly([[0, 0], u, [u[0] + w[0], u[1] + w[1]], w], { c: 'hl', w: 2, fill: 'hl', fo: 0.16, layer: 'under' });
      }
      for (let x = -7; x <= 7; x++) for (let y = -2; y <= 2; y++) {
        const inI = I ? inIdeal(I, [x, y]) : x === 0 && y === 0;
        f.dot(x, y * SQ5, inI ? { c: 'c1', r: 4.8 } : { c: 'muted', r: 2.1, op: 0.8 });
      }
      const handle = (p, key, name) => {
        f.handle(p[0], p[1] * SQ5, { c: 'c2', label: name, bounds: [-6, 6, -2 * SQ5, 2 * SQ5], onDrag: (x, y) => {
          const xa = clamp(Math.round(x), -6, 6), yb = clamp(Math.round(y / SQ5), -2, 2);
          ctx.set('a' + key, xa, true); ctx.set('b' + key, yb);
        } });
      };
      handle(al, '1', T('alpha', 'α')); handle(be, '2', T('beta', 'β'));
      const same = a1 === a2 && b1 === b2;
      f.text(a1, b1 * SQ5, tx`\(\alpha\)`, { anchor: 'start', dx: 12, dy: 18, layer: 'over' });
      if (!same) f.text(a2, b2 * SQ5, tx`\(\beta\)`, { anchor: 'start', dx: 12, dy: -12, layer: 'over' });

      // the shape panel
      const fs = L.fig(g2, { x: [-1.2, 1.3], y: [0, 2.75], equal: true, maxH: 470, xlabel: tx`\(\operatorname{Re}\tau\)`, ylabel: tx`\(\operatorname{Im}\tau\)` });
      const arc = L.sample(PI / 3, (2 * PI) / 3, 60, (t) => [Math.cos(t), Math.sin(t)]);
      fs.poly([[0.5, 2.75], ...arc, [-0.5, 2.75]], { c: 'c1', fill: 'c1', fo: 0.08, w: 0, layer: 'under' });
      fs.line(L.sample(0, PI, 120, (t) => [Math.cos(t), Math.sin(t)]), { c: 'muted', w: 1.2 });
      fs.seg([0.5, Math.sqrt(3) / 2], [0.5, 2.75], { c: 'muted', w: 1.2 }); fs.seg([-0.5, Math.sqrt(3) / 2], [-0.5, 2.75], { c: 'muted', w: 1.2 });
      const CP = [[0, SQ5], [-0.5, SQ5 / 2]];
      fs.dot(CP[0][0], CP[0][1], { c: 'ink', r: 5, hollow: true, layer: 'main' }); fs.dot(CP[1][0], CP[1][1], { c: 'ink', r: 5, hollow: true, layer: 'main' });
      fs.text(CP[0][0], CP[0][1], T('principal', '単項'), { anchor: 'start', dx: 10, dy: -10, small: true, layer: 'main' });
      fs.text(CP[1][0], CP[1][1], T('not principal', '非単項'), { anchor: 'end', dx: -10, dy: 18, small: true, layer: 'main' });
      let path = null, fr = null, fac = null, gen = null;
      if (I) {
        path = tauPath(I); fr = reduceForm(...normForm(I)); fac = idealFactor([al, be]); gen = principalGen(I);
        const t = path[path.length - 1];
        fs.poly([[0, 0], [1, 0], [1 + t[0], t[1]], t], { c: 'hl', w: 1.6, fill: 'hl', fo: 0.14, layer: 'under' });
        for (let i = 0; i + 1 < path.length; i++) fs.arrow(path[i], path[i + 1], { c: 'c2', w: 1.5, dash: '4 3', layer: 'main' });
        fs.dot(path[0][0], path[0][1], { c: 'c2', r: 4.5 });
        fs.dot(t[0], t[1], { c: 'hl', r: 7, layer: 'over' });
      }
      L.legend(leg, [{ c: 'c1', kind: 'dot', label: T(tx`the ideal \(I=(\alpha,\beta)\)`, tx`イデアル \(I=(\alpha,\beta)\)`) }, { c: 'hl', kind: 'fill', label: T('reduced basis cell, and its shape', '簡約基底の平行四辺形とその形') }, { c: 'c2', kind: 'line', label: T(tx`\(\tau\) of the normal form basis and its reduction`, tx`標準形の基底から得た \(\tau\) とその簡約`) }, { c: 'muted', kind: 'line', label: T(tx`boundary of the fundamental domain of \(\mathrm{SL}_2(\mathbb Z)\)`, tx`\(\mathrm{SL}_2(\mathbb Z)\) の基本領域の境界`) }]);

      if (!I) { ctx.readout([{ k: tx`\(I\)`, v: tx`\((0)\)`, tone: 'warn' }], T('Both generators are zero, so the ideal is the zero ideal. Drag a handle away from the origin.', '二つの生成元がどちらも 0 なので、イデアルは零イデアルです。ハンドルを原点から動かしてください。')); return; }
      const N = idealNorm(I), principal = isPrincipalForm(fr);
      const sixNote = fac.length === 1 && fac[0].e === 1 && !fac[0].principal;
      ctx.readout([
        { k: tx`\(\alpha,\ \beta\)`, v: tx`\(${qTeX(a1, b1)},\ ${qTeX(a2, b2)}\)` + T(tx` (norms \(${qnorm(a1, b1)},\ ${qnorm(a2, b2)}\))`, tx`（ノルム \(${qnorm(a1, b1)},\ ${qnorm(a2, b2)}\)）`) },
        { k: T(tx`\(\mathbb Z\)-basis of \(I\)`, tx`\(I\) の \(\mathbb Z\) 基底`), v: tx`\(\{${I.A},\ ${qTeX(I.B, I.C)}\}\)` },
        { k: T(tx`norm \(N(I)=[\mathbb Z[\sqrt{-5}]:I]\)`, tx`ノルム \(N(I)=[\mathbb Z[\sqrt{-5}]:I]\)`), v: tx`\(${I.A}\cdot${I.C}=${N}\)` },
        { k: T('prime ideals', '素イデアル分解'), v: tx`\(I=${factorTeX(fac)}\)`, tone: 'key' },
        { k: T('principal?', '単項？'), v: principal ? T(tx`yes, \(I=(${qTeX(gen[0], gen[1])})\)`, tx`はい、\(I=(${qTeX(gen[0], gen[1])})\)`) : T(tx`no: no element has norm ${N}`, tx`いいえ：ノルム ${N} の元がありません`), tone: principal ? 'good' : 'warn' },
        { k: T('reduced norm form', '簡約されたノルム形式'), v: tx`\(${FORM_TEX(fr)}\)` },
      ], N === 1 ? T(tx`\(I\) is the whole ring: \(\alpha\) and \(\beta\) have no common factor, even at the level of ideals. In \(\mathbb Z[\sqrt{-5}]\) that does not make them coprime in the old sense of elements: \(2\) and \(1+\sqrt{-5}\) have no common element factor, yet \((2,1+\sqrt{-5})\ne(1)\).`, tx`\(I\) は環全体です。\(\alpha\) と \(\beta\) には、イデアルの意味でも共通因子がありません。なお \(\mathbb Z[\sqrt{-5}]\) では、元としての共通因子がないことはこれと同じではありません。\(2\) と \(1+\sqrt{-5}\) には元としての共通因子がありませんが、\((2,1+\sqrt{-5})\ne(1)\) です。`)
        : sixNote ? T(tx`A prime ideal that is not principal. This is what repairs unique factorisation: with \(\mathfrak p_2=(2,1+\sqrt{-5})\), \(\mathfrak p_3=(3,1+\sqrt{-5})\) and \(\bar{\mathfrak p}_3=(3,1-\sqrt{-5})\), the two factorisations \(6=2\cdot3=(1+\sqrt{-5})(1-\sqrt{-5})\) are two groupings of the same product \(\mathfrak p_2^2\,\mathfrak p_3\,\bar{\mathfrak p}_3\): \((2)=\mathfrak p_2^2\), \((3)=\mathfrak p_3\bar{\mathfrak p}_3\), \((1\pm\sqrt{-5})=\mathfrak p_2\mathfrak p_3\) or \(\mathfrak p_2\bar{\mathfrak p}_3\).`, tx`単項でない素イデアルです。一意分解を修復するのはこれです。\(\mathfrak p_2=(2,1+\sqrt{-5})\)、\(\mathfrak p_3=(3,1+\sqrt{-5})\)、\(\bar{\mathfrak p}_3=(3,1-\sqrt{-5})\) とおくと、二つの分解 \(6=2\cdot3=(1+\sqrt{-5})(1-\sqrt{-5})\) は、同じ積 \(\mathfrak p_2^2\,\mathfrak p_3\,\bar{\mathfrak p}_3\) の二通りのまとめ方です。\((2)=\mathfrak p_2^2\)、\((3)=\mathfrak p_3\bar{\mathfrak p}_3\)、\((1\pm\sqrt{-5})=\mathfrak p_2\mathfrak p_3\) または \(\mathfrak p_2\bar{\mathfrak p}_3\) となります。`)
          : principal ? T(tx`\(I\) is principal: its reduced cell is a copy of the rectangle of the whole ring, turned and scaled by the generator, and its shape lands on \(\tau=i\sqrt5\). The non-principal prime factors, if any, occur an even number of times in total.`, tx`\(I\) は単項です。簡約基底の平行四辺形は、環全体の長方形を生成元で回転・拡大したもので、その形は \(\tau=i\sqrt5\) に行き着きます。単項でない素因子があれば、その個数は合計で偶数です。`)
            : T(tx`\(I\) is not principal: its reduced cell has the other shape, \(\tau=\tfrac{-1+i\sqrt5}{2}\), which no rescaled copy of the ring has. The non-principal prime factors occur an odd number of times in total; multiplying by \(\mathfrak p_2\) would make it principal.`, tx`\(I\) は単項ではありません。簡約基底の平行四辺形はもう一方の形 \(\tau=\tfrac{-1+i\sqrt5}{2}\) をしていて、環を拡大・回転したものはこの形になりません。単項でない素因子は合計で奇数個あり、\(\mathfrak p_2\) を掛けると単項になります。`));
    },
  };
})();
