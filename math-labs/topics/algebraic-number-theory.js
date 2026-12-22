'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. Binary quadratic forms (a, b, c) of discriminant D = b^2 - 4ac < 0: the primitive reduced forms (|b| <= a <= c,
   *    b >= 0 when |b| = a or a = c) number h(D); reduction; Dirichlet composition (Cox, Primes of the form x^2 + ny^2,
   *    Lemma 3.2) followed by reduction makes them the form class group; orders and the invariant factors of that group;
   *    the root tau = (-b + sqrt(D))/(2a) of each form in the upper half-plane; Dirichlet's class number formula.
   * 2. The pure cubic field K = Q(alpha), alpha^3 = m, m in {2, 3, 5, 6} (squarefree, m^2 != 1 mod 9, so O_K = Z[alpha]
   *    and D = -27 m^2). Minkowski embedding beta -> (sigma1(beta), sigma2(beta)) in R x C, the norm
   *    a^3 + m b^3 + m^2 c^3 - 3mabc, the body |x| + 2|w| <= t of volume pi t^3/6, the prime ideals
   *    (p, alpha - r) and (p, alpha^2 + r alpha + r^2) by Dedekind's criterion, and a search for generators.
   * 3. Quadratic fields Q(sqrt d) with fundamental discriminant D: the Kronecker symbol (D/p) decides whether p splits,
   *    stays inert or ramifies; whether a split prime has a generator is whether the principal form represents +-p.
   */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const isPrime = (n) => { if (n < 2 || n % 1) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const mod = (a, m) => ((a % m) + m) % m;
  const powmod = (b, e, m) => { let r = 1; b = mod(b, m); while (e > 0) { if (e & 1) r = (r * b) % m; b = (b * b) % m; e = Math.floor(e / 2); } return r; };
  const squarefree = (n) => { n = Math.abs(n); for (let d = 2; d * d <= n; d++) if (n % (d * d) === 0) return false; return true; };
  const isDisc = (D) => D < 0 && (mod(D, 4) === 0 || mod(D, 4) === 1);
  const isFund = (D) => (mod(D, 4) === 1 ? squarefree(D) : mod(D, 4) === 0 && [2, 3].includes(mod(D / 4, 4)) && squarefree(D / 4));
  const reducedForms = (D) => {
    const out = [];
    for (let a = 1; 3 * a * a <= -D; a++) for (let b = -a + 1; b <= a; b++) {
      if ((b * b - D) % (4 * a)) continue;
      const c = (b * b - D) / (4 * a);
      if (c < a || (b < 0 && a === c)) continue;
      if (gcd(gcd(a, b), c) !== 1) continue;
      out.push([a, b, c]);
    }
    return out;
  };
  const classNumber = (D) => reducedForms(D).length;
  const reduce = (f) => {
    let [a, b] = f; const D = f[1] * f[1] - 4 * f[0] * f[2];
    for (let it = 0; it < 200; it++) {
      let r = mod(b, 2 * a); if (r > a) r -= 2 * a;
      b = r; const c = (b * b - D) / (4 * a);
      if (a > c) { a = c; b = -b; continue; }
      if (a === c && b < 0) b = -b;
      return [a, b, c];
    }
    return null;
  };
  const sameF = (f, g) => f[0] === g[0] && f[1] === g[1] && f[2] === g[2];
  const disc = (f) => f[1] * f[1] - 4 * f[0] * f[2];
  // Gauss composition (Cohen, A Course in Computational Algebraic Number Theory, Algorithm 5.4.7), then reduction
  const egcd = (a, b) => { let [r0, r1, s0, s1, t0, t1] = [a, b, 1, 0, 0, 1]; while (r1) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; [t0, t1] = [t1, t0 - q * t1]; } return r0 < 0 ? [-s0, -t0, -r0] : [s0, t0, r0]; };
  const compose = (f, g) => {
    if (f[0] > g[0]) [f, g] = [g, f];
    const D = disc(f), [a1, b1] = f, [a2, b2, c2] = g, s = (b1 + b2) / 2, n = b2 - s;
    let y1, d;
    if (a2 % a1 === 0) { y1 = 0; d = a1; } else { const [u, , dd] = egcd(a2, a1); y1 = u; d = dd; }
    let x2, y2, d1;
    if (s % d === 0) { y2 = -1; x2 = 0; d1 = d; } else { const [xx, yy, dd] = egcd(s, d); x2 = xx; y2 = -yy; d1 = dd; }
    const v1 = a1 / d1, v2 = a2 / d1, r = mod(y1 * y2 * n - x2 * c2, v1), b3 = b2 + 2 * v2 * r, a3 = v1 * v2;
    return reduce([a3, b3, (b3 * b3 - D) / (4 * a3)]);
  };
  const identity = (D) => reduce([1, mod(D, 2), (mod(D, 2) - D) / 4]);
  const inverse = (f) => reduce([f[0], -f[1], f[2]]);
  const powers = (f) => { const D = disc(f), e = identity(D), out = [f]; let g = f; for (let k = 0; k < 400 && !sameF(g, e); k++) { g = compose(g, f); out.push(g); } return out; };
  const orderOf = (f) => powers(f).length;
  const primeFactors = (n) => { const o = []; for (let d = 2; d * d <= n; d++) if (n % d === 0) { o.push(d); while (n % d === 0) n /= d; } if (n > 1) o.push(n); return o; };
  // invariant factors from the number of elements killed by p^k
  function groupStructure(D) {
    const F = reducedForms(D), h = F.length; if (h === 1) return [];
    const ords = F.map(orderOf), parts = [];
    for (const p of primeFactors(h)) {
      let e = 0, hh = h; while (hh % p === 0) { hh /= p; e++; }
      const c = []; for (let k = 0; k <= e; k++) c.push(Math.round(Math.log(ords.filter((o) => (p ** k) % o === 0 || false).length) / Math.log(p)));
      // c[k] = sum_i min(k, e_i); the number of cyclic factors of order >= p^k is c[k] - c[k-1]
      const ge = []; for (let k = 1; k <= e; k++) ge.push(c[k] - c[k - 1]);
      const exps = []; for (let k = 1; k <= e; k++) { const n = ge[k - 1] - (ge[k] || 0); for (let j = 0; j < n; j++) exps.push(k); }
      parts.push(exps.map((k) => p ** k));
    }
    // combine p-parts into invariant factors n1 | n2 | ...
    const len = Math.max(...parts.map((x) => x.length)), inv = [];
    for (let i = 0; i < len; i++) { let n = 1; for (const pp of parts) { const s = pp.slice().sort((x, y) => y - x); if (i < s.length) n *= s[i]; } inv.push(n); }
    return inv.sort((x, y) => x - y);
  }
  const tauOf = ([a, b], D) => [-b / (2 * a), Math.sqrt(-D) / (2 * a)];
  const kronP = (D, p) => (p === 2 ? (mod(D, 2) === 0 ? 0 : [1, 7].includes(mod(D, 8)) ? 1 : -1) : mod(D, p) === 0 ? 0 : powmod(D, (p - 1) / 2, p) === 1 ? 1 : -1);
  const kron = (D, n) => { let s = 1; for (let d = 2; d * d <= n; d++) while (n % d === 0) { s *= kronP(D, d); n /= d; } if (n > 1) s *= kronP(D, n); return s; };
  // Dirichlet: h(D) = -(1/|D|) sum_{a=1}^{|D|-1} chi(a) a for fundamental D < -4
  const dirichletH = (D) => { let s = 0; for (let a = 1; a < -D; a++) s += kron(D, a) * a; return -s / -D; };
  const DISCS = []; for (let D = -3; D >= -400; D--) if (isDisc(D)) DISCS.push(D);

  /* --- 2. pure cubic fields --- */
  const CUBIC_M = [2, 3, 5, 6];
  const SQ3 = Math.sqrt(3);
  const cubic = (m) => {
    const al = Math.cbrt(m), D = -27 * m * m;
    return { m, al, D, M: (8 / (9 * Math.PI)) * Math.sqrt(-D) };
  };
  const cnorm = (m, [a, b, c]) => a * a * a + m * b * b * b + m * m * c * c * c - 3 * m * a * b * c;
  const embed = (K, [a, b, c]) => { const s = b * K.al, q = c * K.al * K.al; return [a + s + q, a - (s + q) / 2, (SQ3 / 2) * (s - q)]; };
  const gaugeOf = (e) => Math.abs(e[0]) + 2 * Math.hypot(e[1], e[2]);
  const bodyVol = (t) => (Math.PI * t * t * t) / 6;
  const covol = (K, NI = 1) => (NI * Math.sqrt(-K.D)) / 2;
  const tStar = (K, NI = 1) => Math.cbrt((24 * NI * Math.sqrt(-K.D)) / Math.PI);
  const cubeRoots = (m, p) => { const r = []; for (let x = 0; x < p; x++) if (mod(x * x * x - m, p) === 0) r.push(x); return r; };
  // prime ideals above p: {p, f: residue degree, e, r, kind:'lin'|'quad', N}
  function primesAbove(m, p) {
    const R = cubeRoots(m, p);
    if (m % p === 0) return [{ p, r: 0, kind: 'lin', e: 3, f: 1, N: p }];
    if (p === 3) return [{ p, r: R[0], kind: 'lin', e: 3, f: 1, N: 3 }];
    if (R.length === 3) return R.map((r) => ({ p, r, kind: 'lin', e: 1, f: 1, N: p }));
    if (R.length === 1) return [{ p, r: R[0], kind: 'lin', e: 1, f: 1, N: p }, { p, r: R[0], kind: 'quad', e: 1, f: 2, N: p * p }];
    return [{ p, kind: 'cub', e: 1, f: 3, N: p * p * p }];
  }
  const inIdeal = (P, [a, b, c]) => {
    const p = P.p, r = P.r;
    if (P.kind === 'lin') return mod(a + b * r + c * r * r, p) === 0;
    if (P.kind === 'quad') return mod(b - c * r, p) === 0 && mod(a - c * r * r, p) === 0;
    return mod(a, p) === 0 && mod(b, p) === 0 && mod(c, p) === 0;
  };
  // lattice points of O_K with gauge <= G (box from inverting the embedding)
  function latticePoints(K, G) {
    const out = [], A = Math.floor(G / 3), B = Math.floor(G / (3 * K.al)), C = Math.floor(G / (3 * K.al * K.al));
    for (let a = -A; a <= A; a++) for (let b = -B; b <= B; b++) for (let c = -C; c <= C; c++) {
      const v = [a, b, c], e = embed(K, v), g = gaugeOf(e);
      if (g <= G + 1e-9) out.push({ v, e, g, N: cnorm(K.m, v) });
    }
    return out;
  }
  function findGenerator(K, P, G = 26) {
    let best = null;
    for (const q of latticePoints(K, G)) if (Math.abs(q.N) === P.N && inIdeal(P, q.v) && (!best || q.g < best.g)) best = q;
    return best;
  }
  function classOneProof(m) {
    const K = cubic(m), rows = [];
    for (let p = 2; p <= K.M; p++) if (isPrime(p)) for (const P of primesAbove(m, p)) if (P.N <= K.M) rows.push({ P, gen: findGenerator(K, P) });
    return { K, rows, h1: rows.every((r) => r.gen) };
  }

  /* --- 3. quadratic fields --- */
  const QFIELDS = [
    { d: -1, D: -4 }, { d: -3, D: -3 }, { d: -5, D: -20 }, { d: -23, D: -23 }, { d: 2, D: 8 }, { d: 5, D: 5 },
  ];
  // basis 1, tau of O_K; the norm form x^2 + xy*tr + y^2*N(tau)
  const qField = (D) => (mod(D, 4) === 1 ? { D, tr: 1, nt: (1 - D) / 4 } : { D, tr: 0, nt: -D / 4 });
  const qnorm = (F, x, y) => x * x + F.tr * x * y + F.nt * y * y;
  const splitType = (D, p) => { const k = kronP(D, p); return k === 0 ? 'ramified' : k > 0 ? 'split' : 'inert'; };
  // does the principal form represent +-n? (definite: finite search; indefinite: search a fundamental box, enough for n <= 200 here)
  function represents(F, n) {
    const out = [];
    if (F.D < 0) {
      const Y = Math.ceil(Math.sqrt((4 * n) / -F.D)) + 1;
      for (let y = -Y; y <= Y; y++) for (let x = -Math.ceil(Math.sqrt(n)) - Y; x <= Math.ceil(Math.sqrt(n)) + Y; x++) if (qnorm(F, x, y) === n) out.push([x, y]);
      return out;
    }
    for (let y = -40; y <= 40; y++) for (let x = -80; x <= 80; x++) if (Math.abs(qnorm(F, x, y)) === n) out.push([x, y]);
    return out;
  }
  // complex embedding of x + y tau (imaginary) or the pair of real embeddings (real)
  const qEmbed = (F, x, y) => {
    const s = Math.sqrt(Math.abs(F.D));
    if (F.D < 0) return F.tr ? [x + y / 2, (y * s) / 2] : [x, (y * s) / 2];
    return F.tr ? [x + (y * (1 + s)) / 2, x + (y * (1 - s)) / 2] : [x + (y * s) / 2, x - (y * s) / 2];
  };
  // behaviour of p: 'ramified', 'inert', 'splitP' (a generator of norm +-p exists), 'splitN' (split, no element of norm +-p)
  const behaviour = (D, p) => { const t = splitType(D, p); if (t !== 'split') return t; return represents(qField(D), p).length ? 'splitP' : 'splitN'; };
  const PRIMES = []; for (let n = 2; n <= 400; n++) if (isPrime(n)) PRIMES.push(n);

  const M = { gcd, isPrime, mod, powmod, squarefree, isDisc, isFund, reducedForms, classNumber, reduce, sameF, disc, egcd, compose, identity, inverse, powers, orderOf, groupStructure, tauOf, kronP, kron, dirichletH, DISCS,
    CUBIC_M, cubic, cnorm, embed, gaugeOf, bodyVol, covol, tStar, cubeRoots, primesAbove, inIdeal, latticePoints, findGenerator, classOneProof,
    QFIELDS, qField, qnorm, splitType, represents, qEmbed, behaviour, PRIMES };
  (window.LabModels = window.LabModels || {})['algebraic-number-theory'] = M;

  /* ---------------- shared helpers ---------------- */
  function snapTo(val, prev, list) {
    if (list.includes(val)) return val;
    const up = list.filter((n) => n > val), dn = list.filter((n) => n < val);
    if (val >= prev && up.length) return up[0];
    if (val < prev && dn.length) return dn[dn.length - 1];
    return up.length ? up[0] : dn[dn.length - 1];
  }
  function snapKey(ctx, st, key, val, list) {
    const v0 = Math.round(val), prev = st['prev_' + key] ?? v0, s = snapTo(v0, prev, list);
    st['prev_' + key] = s;
    if (s !== v0) setTimeout(() => ctx.set(key, s, true), 0);
    return s;
  }
  const nearestIn = (val, list) => list.reduce((b, n) => (Math.abs(n - val) < Math.abs(b - val) ? n : b), list[0]);
  const fTeX = (f) => `(${f[0]},${f[1]},${f[2]})`;
  const fPlain = (f) => `(${f[0]}, ${String(f[1]).replace('-', '−')}, ${f[2]})`;
  const grpTeX = (inv) => (inv.length ? inv.map((n) => tx`\mathbb Z/${n}`).join(tx`\times`) : tx`\{1\}`);

  /* ================= 1. class groups from reduced forms ================= */
  const VALID = DISCS.map((d) => -d);
  const LN = Math.log;
  D['ant-class-forms'] = {
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop();
      const n = snapKey(ctx, st, 'd', v.d, VALID), Dd = -n;
      if (st.dKey !== Dd) { st.dKey = Dd; st.F = reducedForms(Dd); st.ords = st.F.map(orderOf); st.grp = groupStructure(Dd); st.sel = null; }
      const F = st.F, h = F.length, ords = st.ords;
      let si = st.sel ? F.findIndex((f) => sameF(f, st.sel)) : -1;
      if (si < 0) { si = 0; F.forEach((f, i) => { if (ords[i] > ords[si] || (ords[i] === ords[si] && f[1] > F[si][1] && f[0] === F[si][0])) si = i; }); st.sel = F[si]; }
      const sel = F[si], e = identity(Dd), cyc = [e, ...powers(sel)], K = cyc.length - 1;
      const fund = isFund(Dd);

      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The fundamental domain of \(\mathrm{SL}_2(\mathbb Z)\) (blue) and the roots \(\tau=\frac{-b+\sqrt{D}}{2a}\) of the ${h} reduced forms of discriminant \(D=${Dd}\), one in each class. A form with first coefficient \(a\) sits at height \(\operatorname{Im}\tau=\sqrt{|D|}/2a\); the height is on a logarithmic scale, which is hyperbolic distance. Inverse classes \((a,\pm b,c)\) are mirror images. Drag the gold point to choose a form; the teal arrows follow its powers under composition back to the principal form (violet).`,
        tx`\(\mathrm{SL}_2(\mathbb Z)\) の基本領域（青）と、判別式 \(D=${Dd}\) の ${h} 個の簡約形式の根 \(\tau=\frac{-b+\sqrt{D}}{2a}\) を描いています。各類に一つずつです。第 1 係数が \(a\) の形式は高さ \(\operatorname{Im}\tau=\sqrt{|D|}/2a\) にあります。高さは対数目盛で、これは双曲距離です。逆の類 \((a,\pm b,c)\) は鏡像の位置にあります。金色の点をドラッグして形式を選ぶと、青緑の矢印が合成によるその累乗をたどり、主形式（紫）に戻ります。`));
      const g1 = L.h('div', '', c1), ah = L.h('div', '', c1), lg1 = L.h('div', '', c1);
      const lo = LN(0.8), top = Math.sqrt(n) / 2, hi = Math.max(LN(top) + 0.38, LN(1.7));
      const ticksY = [0.866, 1, 2, 5, 10].filter((y) => LN(y) > lo && LN(y) < hi - 0.12).map((y) => [LN(y), y === 0.866 ? tx`√3/2` : String(y)]);
      const f = L.fig(g1, { x: [-0.7, 0.7], y: [lo, hi], aspect: 1.02, maxH: 480, grid: false, xlabel: tx`\(\operatorname{Re}\tau\)`, ylabel: T(tx`\(\operatorname{Im}\tau\) (log scale)`, tx`\(\operatorname{Im}\tau\)（対数目盛）`), ticksX: [[-0.5, '−1/2'], [0, '0'], [0.5, '1/2']], ticksY });
      const arc = (x0, x1) => L.sample(x0, x1, 60, (x) => [x, LN(Math.sqrt(1 - x * x))]);
      f.poly([[-0.5, hi], ...arc(-0.5, 0.5), [0.5, hi]], { c: 'c1', fill: 'c1', fo: 0.07, w: 1.4, layer: 'under' });
      f.line(arc(-0.6, -0.5), { c: 'c1', dash: '4 3', w: 1.1, op: 0.7 }); f.line(arc(0.5, 0.6), { c: 'c1', dash: '4 3', w: 1.1, op: 0.7 });
      const plotH = 480, pxPer = plotH / (hi - lo);
      let lastY = Infinity;
      [...new Set(F.map((q) => q[0]))].sort((a, b) => a - b).forEach((a) => {
        const y = LN(top / a);
        f.hline(y, { c: 'muted', w: 0.8, dash: '2 4', op: 0.6, layer: 'under' });
        if ((lastY - y) * pxPer > 15) { f.text(0.69, y, tx`\(a=${a}\)`, { anchor: 'end', dy: -4, small: true, c: 'muted', layer: 'main' }); lastY = y; }
      });
      const pos = (q) => { const t = tauOf(q, Dd); return [t[0], LN(t[1])]; };
      F.forEach((q) => { if (!sameF(q, sel)) { const [x, y] = pos(q); f.dot(x, y, { c: sameF(q, e) ? 'c4' : 'c1', r: sameF(q, e) ? 5.5 : 4.6, layer: 'main' }); } });
      const pe = pos(e), ps = pos(sel);
      if (!sameF(sel, e)) f.text(pe[0], pe[1], tx`\(${fTeX(e)}\)`, { anchor: pe[0] > 0.1 ? 'end' : 'start', dx: pe[0] > 0.1 ? -10 : 10, dy: -8, small: true, c: 'c4', layer: 'main' });
      f.text(ps[0], ps[1], tx`\(${fTeX(sel)}\)`, { anchor: ps[0] > 0.05 ? 'end' : 'start', dx: ps[0] > 0.05 ? -12 : 12, dy: 16, small: true, layer: 'main' });
      f.handle(ps[0], ps[1], { c: 'hl', r: 7, label: T('the selected form: drag to another class', '選んだ形式：ドラッグで別の類へ'), bounds: [-0.68, 0.68, lo + 0.02, hi - 0.02], onDrag: (x, y) => {
        let bi = 0, bd = Infinity;
        F.forEach((q, i) => { const [qx, qy] = pos(q), d2 = ((qx - x) / 0.25) ** 2 + ((qy - y) / ((hi - lo) / 4)) ** 2; if (d2 < bd) { bd = d2; bi = i; } });
        if (!sameF(F[bi], st.sel)) { st.sel = F[bi]; ctx.redraw(); }
      } });
      f.hover((x, y) => {
        let best = null, bd = Infinity;
        for (const q of F) { const [qx, qy] = pos(q), d2 = ((qx - x) / 0.06) ** 2 + ((qy - y) / ((hi - lo) / 18)) ** 2; if (d2 < bd) { bd = d2; best = q; } }
        if (!best || bd > 1) return null;
        const [qx, qy] = pos(best), k = ords[F.findIndex((q) => sameF(q, best))];
        return { x: qx, y: qy, text: `${fPlain(best)} · ${T(`order ${k}`, `位数 ${k}`)}` };
      });
      const drawPow = (k) => {
        f.clear('over');
        for (let j = 0; j < k; j++) { const a = pos(cyc[j]), b = pos(cyc[j + 1]); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-9) f.arrow(a, b, { c: 'c3', w: 1.9, layer: 'over' }); }
        const c = pos(cyc[k]); f.dot(c[0], c[1], { c: 'c3', r: 9, hollow: true, layer: 'over' });
      };
      drawPow(K);
      L.legend(lg1, [{ c: 'c1', kind: 'dot', label: T('reduced forms, one per class', '簡約形式（各類に一つ）') }, { c: 'c4', kind: 'dot', label: T(tx`the principal form \(${fTeX(e)}\)`, tx`主形式 \(${fTeX(e)}\)`) }, { c: 'c3', label: T('powers of the selected form', '選んだ形式の累乗') }]);
      st.anim = L.animator(ah, (dt, tt, lab) => {
        const per = 0.8, done = tt >= per * (K + 0.5), k = done ? K : Math.min(K, Math.floor(tt / per));
        drawPow(k);
        L.setText(lab, k === 0 ? T(tx`\(f^0=${fTeX(e)}\)`, tx`\(f^0=${fTeX(e)}\)`) : tx`\(f^{${k}}=${fTeX(cyc[k])}\)`);
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Compose the powers', '累乗を合成する') });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`The class number \(h(D)\) for every discriminant \(-400\le D<0\): blue for fundamental discriminants (\(D\) is the discriminant of \(\mathbb Q(\sqrt D)\)), gray rings for the others. The dashed curve is \(\sqrt{|D|}/\pi\): for fundamental \(D<-4\), Dirichlet's formula is \(h(D)=\frac{\sqrt{|D|}}{\pi}L(1,\chi_D)\). Drag the gold point to choose \(D\).`,
        tx`\(-400\le D<0\) のすべての判別式について類数 \(h(D)\) を示しています。青は基本判別式（\(D\) が \(\mathbb Q(\sqrt D)\) の判別式であるもの）、灰色の輪はそれ以外です。破線は \(\sqrt{|D|}/\pi\) です。基本判別式 \(D<-4\) では、ディリクレの公式は \(h(D)=\frac{\sqrt{|D|}}{\pi}L(1,\chi_D)\) です。金色の点をドラッグして \(D\) を選んでください。`));
      const g2 = L.h('div', '', c2), lg2 = L.h('div', '', c2);
      const f2 = L.fig(g2, { x: [0, 410], y: [0, 21], aspect: 0.86, maxH: 480, xlabel: tx`\(|D|\)`, ylabel: tx`\(h(D)\)` });
      f2.line(L.sample(1, 410, 120, (x) => Math.sqrt(x) / Math.PI), { c: 'c2', dash: '5 4', w: 1.4, layer: 'under' });
      if (!st.hAll) st.hAll = DISCS.map((d) => [-d, classNumber(d), isFund(d)]);
      for (const [x, hh, fu] of st.hAll) if (x !== n) f2.dot(x, hh, fu ? { c: 'c1', r: 2.7, layer: 'main' } : { c: 'muted', r: 2.3, hollow: true, layer: 'main' });
      f2.handle(n, h, { c: 'hl', r: 6.5, label: T('the discriminant D: drag along the axis', '判別式 D：横にドラッグ'), bounds: [3, 400, 0, 21], onDrag: (x) => {
        const nn = nearestIn(Math.round(x), VALID);
        if (nn !== st.prev_d) { st.prev_d = nn; ctx.set('d', nn); }
      } });
      f2.text(n, h, tx`\(${Dd}\)`, { anchor: n > 300 ? 'end' : 'start', dx: n > 300 ? -11 : 11, dy: -9, small: true, layer: 'main' });
      L.legend(lg2, [{ c: 'c1', kind: 'dot', label: T('fundamental discriminant', '基本判別式') }, { c: 'muted', kind: 'dot', label: T('non-fundamental', '基本でない判別式') }, { c: 'c2', dash: true, label: tx`\(\sqrt{|D|}/\pi\)` }]);

      const items = [
        { k: tx`\(D\)`, v: tx`\(${Dd}\)${fund ? '' : T(' (not fundamental)', '（基本でない）')}` },
        { k: T(tx`reduced forms \(h(D)\)`, tx`簡約形式の個数 \(h(D)\)`), v: tx`\(${h}\)`, tone: 'key' },
        { k: T('class group', '類群'), v: tx`\(${grpTeX(st.grp)}\)` },
        { k: T('selected form, order', '選んだ形式と位数'), v: tx`\(${fTeX(sel)}\), \(${K}\)` },
      ];
      if (fund && Dd < -4) items.push({ k: tx`\(-\frac1{|D|}\sum_{a<|D|}\chi_D(a)\,a\)`, v: tx`\(${dirichletH(Dd)}\)`, tone: 'good' }, { k: tx`\(L(1,\chi_D)=\pi h/\sqrt{|D|}\)`, v: tx`\(${(Math.PI * h / Math.sqrt(n)).toFixed(3)}\)` });
      const cyclic = st.grp.length <= 1;
      ctx.readout(items, h === 1
        ? T(tx`Every form of discriminant \(${Dd}\) reduces to \(${fTeX(e)}\), so the class group is trivial${fund ? tx` and \(\mathbb Q(\sqrt{${Dd}})\) has unique factorization` : ''}. For fundamental discriminants this happens only for \(D=-3,-4,-7,-8,-11,-19,-43,-67,-163\) (Heegner, Baker, Stark).`, tx`判別式 \(${Dd}\) の形式はすべて \(${fTeX(e)}\) に簡約されるので、類群は自明です${fund ? tx`。\(\mathbb Q(\sqrt{${Dd}})\) では素因数分解が一意的です` : ''}。基本判別式でこうなるのは \(D=-3,-4,-7,-8,-11,-19,-43,-67,-163\) のときだけです（ヘーグナー、ベイカー、スターク）。`)
        : T(tx`Composition makes the ${h} classes a group with identity \(${fTeX(e)}\); the inverse of \((a,b,c)\) is \((a,-b,c)\). The selected form has order \(${K}\)${cyclic ? tx`, and the group \(${grpTeX(st.grp)}\) is cyclic` : tx`; no class has order \(${h}\), so the group \(${grpTeX(st.grp)}\) is not cyclic`}.${fund ? ' Dirichlet\'s sum gives the same count without listing a single form.' : ''}`,
          tx`合成によって ${h} 個の類は単位元 \(${fTeX(e)}\) をもつ群になり、\((a,b,c)\) の逆元は \((a,-b,c)\) です。選んだ形式の位数は \(${K}\) です${cyclic ? tx`。群 \(${grpTeX(st.grp)}\) は巡回群です` : tx`。位数 \(${h}\) の類はないので、群 \(${grpTeX(st.grp)}\) は巡回群ではありません`}。${fund ? 'ディリクレの和は、形式を一つも書き出さずに同じ個数を与えます。' : ''}`));
    },
  };

  /* ================= 2. the Minkowski bound in a pure cubic field (3D) ================= */
  const IDEAL_P = [1, 2, 3, 5];
  const aTeX = (v) => {
    const parts = [[v[0], ''], [v[1], tx`\alpha`], [v[2], tx`\alpha^2`]].filter(([c]) => c);
    if (!parts.length) return '0';
    return parts.map(([c, s], i) => { const sgn = c < 0 ? '-' : i ? '+' : '', a = Math.abs(c); return sgn + (s && a === 1 ? '' : String(a)) + s; }).join('');
  };
  const idealTeX = (P) => (P.kind === 'lin' ? (P.r ? tx`(${P.p},\ \alpha-${P.r})` : tx`(${P.p},\ \alpha)`) : P.kind === 'quad' ? tx`(${P.p},\ \alpha^2+${P.r}\alpha+${P.r * P.r})` : tx`(${P.p})`);
  const factorTeX = (m, p) => {
    const ps = primesAbove(m, p);
    if (ps.length === 1 && ps[0].e === 3) return tx`(${p})=\mathfrak p^3`;
    if (ps.length === 3) return tx`(${p})=\mathfrak p\mathfrak p'\mathfrak p''`;
    if (ps.length === 2) return tx`(${p})=\mathfrak p\mathfrak q,\ N\mathfrak q=${p * p}`;
    return tx`(${p})\ \text{inert}`;
  };
  function cubicData(mi, ii) {
    const m = CUBIC_M[mi], K = cubic(m), p = IDEAL_P[ii], P = p === 1 ? null : primesAbove(m, p)[0], NI = p === 1 ? 1 : P.N;
    const ts = tStar(K, NI), tMax = 1.6 * ts, pts = latticePoints(K, tMax * 1.0001).filter((q) => q.v.some((c) => c));
    for (const q of pts) q.inI = P ? inIdeal(P, q.v) : true;
    return { m, K, p, P, NI, ts, tMax, pts, proof: classOneProof(m) };
  }
  D['ant-minkowski-cubic'] = {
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
      const mi = clamp(Math.round(v.m), 0, 3), ii = clamp(Math.round(v.ideal), 0, 3), lam = clamp(v.lam, 0.5, 1.6);
      const key = mi + ':' + ii;
      if (st.key !== key) { st.key = key; st.Dt = cubicData(mi, ii); st.dirty = true; }
      const Dt = st.Dt, { m, K, P, NI, ts, tMax } = Dt, t = lam * ts, sc = 2.55 / tMax;
      const inside = Dt.pts.filter((q) => q.inI && q.g <= t + 1e-9);
      let best = null; for (const q of inside) if (!best || Math.abs(q.N) < Math.abs(best.N) || (Math.abs(q.N) === Math.abs(best.N) && q.g < best.g - 1e-9)) best = q;
      const Iname = P ? tx`\mathfrak p_{${Dt.p}}` : tx`\mathcal O_K`;
      const Idef = P ? tx`\mathfrak p_{${Dt.p}}=${idealTeX(P)}` : tx`\mathcal O_K=\mathbb Z[\alpha]`;

      L.setText(st.cap1, T(tx`\(K=\mathbb Q(\alpha)\), \(\alpha=\sqrt[3]{${m}}\), placed in \(\mathbb R\times\mathbb C\) by its real embedding \(\sigma_1\) (vertical) and its complex embedding \(\sigma_2\) (horizontal). Blue points are the lattice of \(${Idef}\), gray points the rest of \(\mathcal O_K\), and the teal double cone is the body \(|\sigma_1|+2|\sigma_2|\le t\), of volume \(\pi t^3/6\). Orange points are inside it. Drag the gold apex to change \(t\).`,
        tx`\(K=\mathbb Q(\alpha)\)、\(\alpha=\sqrt[3]{${m}}\) を、実埋め込み \(\sigma_1\)（縦）と複素埋め込み \(\sigma_2\)（横）によって \(\mathbb R\times\mathbb C\) に置いています。青い点は \(${Idef}\) の格子、灰色の点は \(\mathcal O_K\) の残りの点で、青緑の二重円錐は体積 \(\pi t^3/6\) の凸体 \(|\sigma_1|+2|\sigma_2|\le t\) です。その内部の点は橙です。金色の頂点をドラッグすると \(t\) が変わります。`));
      L.setText(st.cap2, T(tx`Every nonzero point of \(${Iname}\), at its gauge \(g=|\sigma_1|+2|\sigma_2|\) and \(|N(\beta)|^{1/3}\). By the inequality of arithmetic and geometric means, \(|N(\beta)|=|\sigma_1||\sigma_2|^2\le(g/3)^3\), so all points lie under the line of slope \(\tfrac13\). Minkowski: once \(t\ge t^*\), where \(\pi t^{*3}/6=2^3\operatorname{covol}\), the body holds a point, of norm at most \((t^*/3)^3=M_K\,N(${Iname})\).`,
        tx`\(${Iname}\) の 0 でない点を、ゲージ \(g=|\sigma_1|+2|\sigma_2|\) と \(|N(\beta)|^{1/3}\) の位置に描いています。相加平均と相乗平均の不等式により \(|N(\beta)|=|\sigma_1||\sigma_2|^2\le(g/3)^3\) なので、すべての点は傾き \(\tfrac13\) の直線の下にあります。ミンコフスキーの定理により、\(\pi t^{*3}/6=2^3\operatorname{covol}\) となる \(t^*\) 以上の \(t\) では凸体が点を含み、そのノルムは高々 \((t^*/3)^3=M_K\,N(${Iname})\) です。`));

      const draw2D = () => {
        st.g2.replaceChildren();
        const yMax = (tMax / 3) * 1.08;
        const f = L.fig(st.g2, { x: [0, tMax * 1.03], y: [0, yMax], aspect: 0.92, maxH: 470, xlabel: T(tx`gauge \(g=|\sigma_1|+2|\sigma_2|\)`, tx`ゲージ \(g=|\sigma_1|+2|\sigma_2|\)`), ylabel: tx`\(|N(\beta)|^{1/3}\)` });
        f.rect(0, 0, t, yMax, { fill: 'c3', fo: 0.08, nostroke: true, layer: 'under' });
        f.line([[0, 0], [tMax * 1.03, (tMax * 1.03) / 3]], { c: 'ink', dash: '5 4', w: 1.2 });
        f.text(tMax * 0.22, (tMax * 0.22) / 3, tx`\(|N|^{1/3}=g/3\)`, { anchor: 'end', dx: -4, dy: -6, small: true, layer: 'main' });
        f.hline(ts / 3, { c: 'c4', dash: '3 3', w: 1.3 });
        f.text(0, ts / 3, tx`\((M_KN)^{1/3}\)`, { anchor: 'start', dx: 6, dy: -6, small: true, c: 'c4', layer: 'main' });
        f.vline(ts, { c: 'c4', dash: '3 3', w: 1.1, op: 0.8 });
        f.text(ts, 0, tx`\(t^*\)`, { anchor: 'start', dx: 5, dy: -6, small: true, c: 'c4', layer: 'main' });
        if (best) f.dot(best.g, Math.cbrt(Math.abs(best.N)), { c: 'c2', r: 8, hollow: true, layer: 'main' });
        const seen = new Set();
        for (const q of Dt.pts) {
          if (!q.inI) continue;
          const k = q.g.toFixed(4) + ':' + Math.abs(q.N); if (seen.has(k)) continue; seen.add(k);
          const y = Math.cbrt(Math.abs(q.N)), inB = q.g <= t + 1e-9;
          f.dot(q.g, y, { c: inB ? 'c2' : 'c1', r: inB ? 4 : 3, op: inB ? 1 : 0.75, layer: 'main' });
        }
        f.vline(t, { c: 'hl', w: 2 });
        f.handle(t, yMax * 0.9, { c: 'hl', r: 6.5, label: T('the size t of the body: drag sideways', '凸体の大きさ t：横にドラッグ'), bounds: [0.5 * ts, 1.6 * ts, yMax * 0.9, yMax * 0.9], onDrag: (x) => { ctx.set('lam', Math.round((x / ts) * 100) / 100); } });
        f.text(t, yMax * 0.9, tx`\(t\)`, { anchor: 'start', dx: 11, dy: 4, layer: 'main' });
      };
      draw2D();
      L.legend(st.leg, [{ c: 'c1', kind: 'dot', label: T(tx`points of \(${Iname}\)`, tx`\(${Iname}\) の点`) }, { c: 'c2', kind: 'dot', label: T(tx`inside the body \(|\sigma_1|+2|\sigma_2|\le t\)`, tx`凸体 \(|\sigma_1|+2|\sigma_2|\le t\) の内部`) }, { c: 'c4', dash: true, label: T(tx`Minkowski's threshold \(t^*\)`, tx`ミンコフスキーのしきい値 \(t^*\)`) }, { c: 'hl', kind: 'dot', label: T('the size of the body, drag to change', '凸体の大きさ（ドラッグで変更）') }]);

      // readout
      const vol = (Math.PI * t ** 3) / 6, cv = covol(K, NI), principal = best && Math.abs(best.N) === NI;
      const proofEn = Dt.proof.rows.map((r) => tx`\(${idealTeX(r.P)}=(${aTeX(r.gen.v)})\)`).join(', ');
      const items = [
        { k: T('field, discriminant', '体と判別式'), v: tx`\(\mathbb Q(\sqrt[3]{${m}})\), \(D=${K.D}\)` },
        { k: tx`\(M_K=\frac{4}{\pi}\cdot\frac{3!}{3^3}\sqrt{|D|}\)`, v: tx`\(${K.M.toFixed(3)}\)` },
        { k: tx`\(N(${Iname})\)`, v: tx`\(${NI}\)` },
        { k: tx`\(\pi t^3/6\) vs \(8\operatorname{covol}\)`, v: tx`\(${vol.toFixed(1)}\) vs \(${(8 * cv).toFixed(1)}\)`, tone: vol >= 8 * cv ? 'good' : 'warn' },
        { k: T('lattice points in the body', '凸体内の格子点'), v: tx`\(${inside.length}\)` },
        { k: T(tx`smallest \(|N(\beta)|\) there`, tx`そこでの最小の \(|N(\beta)|\)`), v: best ? tx`\(|N(${aTeX(best.v)})|=${Math.abs(best.N)}\)` : T('none', 'なし'), tone: principal ? 'key' : undefined },
      ];
      const head = !best
        ? T(tx`The body is too small to be forced to contain a point of \(${Iname}\) (its volume is below \(2^3\operatorname{covol}=${(8 * cv).toFixed(1)}\)), and here it contains none.`, tx`凸体は \(${Iname}\) の点を含むことが保証されるほど大きくなく（体積が \(2^3\operatorname{covol}=${(8 * cv).toFixed(1)}\) 未満）、実際ここには点がありません。`)
        : principal
          ? T(tx`The body holds \(\beta=${aTeX(best.v)}\in ${Iname}\) with \(|N(\beta)|=${NI}=N(${Iname})\), so the ideal \((\beta)\subseteq ${Iname}\) has the same index \(${NI}\) and \(${Iname}=(\beta)\) is principal.`, tx`凸体は \(|N(\beta)|=${NI}=N(${Iname})\) となる \(\beta=${aTeX(best.v)}\in ${Iname}\) を含むので、\((\beta)\subseteq ${Iname}\) の指数は等しく、\(${Iname}=(\beta)\) は単項イデアルです。`)
          : T(tx`The body holds \(\beta=${aTeX(best.v)}\in ${Iname}\) with \(|N(\beta)|=${Math.abs(best.N)}\le(t/3)^3=${((t / 3) ** 3).toFixed(2)}\).`, tx`凸体は \(|N(\beta)|=${Math.abs(best.N)}\le(t/3)^3=${((t / 3) ** 3).toFixed(2)}\) となる \(\beta=${aTeX(best.v)}\in ${Iname}\) を含みます。`);
      ctx.readout(items, head + ' ' + T(tx`Every ideal class contains an ideal of norm at most \(M_K=${K.M.toFixed(2)}\), and those are products of the primes ${Dt.proof.rows.length ? proofEn : ''}, all principal: \(h(\mathbb Q(\sqrt[3]{${m}}))=1\).`, tx`どのイデアル類もノルムが \(M_K=${K.M.toFixed(2)}\) 以下のイデアルを含み、それらは素イデアル ${Dt.proof.rows.length ? proofEn : ''} の積で、どれも単項です。よって \(h(\mathbb Q(\sqrt[3]{${m}}))=1\) です。`));

      const drawFallback = () => {
        st.v3.replaceChildren();
        const ff = L.fig(st.v3, { x: [-tMax * 1.05, tMax * 1.05], y: [0, tMax * 0.62], equal: true, maxH: 440, xlabel: tx`\(\sigma_1\)`, ylabel: tx`\(|\sigma_2|\)` });
        ff.poly([[-t, 0], [0, t / 2], [t, 0]], { c: 'c3', fill: 'c3', fo: 0.14, w: 1.5, layer: 'under' });
        for (const q of Dt.pts) { const r = Math.hypot(q.e[1], q.e[2]); if (q.inI) ff.dot(q.e[0], r, { c: q.g <= t + 1e-9 ? 'c2' : 'c1', r: 3.6, layer: 'main' }); else ff.dot(q.e[0], r, { c: 'muted', r: 2.2, layer: 'main' }); }
        if (best) ff.dot(best.e[0], Math.hypot(best.e[1], best.e[2]), { c: 'c2', r: 8, hollow: true, layer: 'main' });
        L.setText(st.cap1, T(tx`\(K=\mathbb Q(\sqrt[3]{${m}})\) in \(\mathbb R\times\mathbb C\), seen through \((\sigma_1,|\sigma_2|)\): the body \(|\sigma_1|+2|\sigma_2|\le t\) becomes the teal triangle, blue points are \(${Iname}\) and orange ones lie in the body.`, tx`\(K=\mathbb Q(\sqrt[3]{${m}})\) を \(\mathbb R\times\mathbb C\) に置き、\((\sigma_1,|\sigma_2|)\) で見ています。凸体 \(|\sigma_1|+2|\sigma_2|\le t\) は青緑の三角形になり、青い点が \(${Iname}\)、橙の点が凸体の内部の点です。`));
      };

      const P3 = (e) => [sc * e[1], sc * e[2], sc * e[0]];
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return;
        if (st.built !== st.key) {
          st.built = st.key;
          const ip = Dt.pts.filter((q) => q.inI), op = Dt.pts.filter((q) => !q.inI);
          st.ipts = ip; st.oPts.update(op.length ? op.map((q) => P3(q.e)) : [[0, 0, -100]]); st.oPts.visible = op.length > 0;
          const ext = tMax * sc * 0.62;
          st.axes.update([[[-ext, 0, 0], [ext, 0, 0]], [[0, -ext, 0], [0, ext, 0]], [[0, 0, -tMax * sc * 1.04], [0, 0, tMax * sc * 1.04]]]);
          st.lS1.set([0, 0, tMax * sc * 1.0]); st.lRe.set([ext + 0.15, 0, 0]); st.lIm.set([0, ext + 0.15, 0]);
        }
        const tt = t * sc;
        st.cone.update((u, w) => { const z = u * tt, r = ((1 - Math.abs(u)) * tt) / 2; return [r * Math.cos(w), r * Math.sin(w), z]; });
        const ring = L.seq(97, (k) => { const a = (k / 96) * 2 * Math.PI; return [(tt / 2) * Math.cos(a), (tt / 2) * Math.sin(a), 0]; });
        st.ring.update(ring);
        const mer = []; for (let k = 0; k < 8; k++) { const a = (k / 8) * 2 * Math.PI, q = [(tt / 2) * Math.cos(a), (tt / 2) * Math.sin(a), 0]; mer.push([[0, 0, tt], q], [q, [0, 0, -tt]]); }
        st.mer.update(mer);
        const cols = st.ipts.map((q) => S.colour(q.g <= t + 1e-9 ? 'c2' : 'c1')), rad = st.ipts.map((q) => (q.g <= t + 1e-9 ? 0.085 : 0.055));
        st.iPts.update(st.ipts.map((q) => P3(q.e)), cols, rad);
        if (best) { st.best.visible = true; st.best.at(P3(best.e)); st.lBest.show(true); st.lBest.set(P3(best.e), tx`\(${aTeX(best.v)}\)`); } else { st.best.visible = false; st.lBest.show(false); }
        st.hdl.at([0, 0, tt]);
        S.invalidate();
      };

      const narrow = ctx.host.clientWidth < 620;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 1.05 : 0.95, maxH: 540, camera: [7.2, -6.0, 3.6], target: [0, 0, 0], fov: 33,
        label: T('The lattice of the ideal in R x C with the double cone |sigma1| + 2|sigma2| <= t. Drag to rotate; drag the gold apex to resize the body.', 'R×C の中のイデアルの格子と二重円錐 |σ1| + 2|σ2| ≤ t の 3D 図。ドラッグで回転、金色の頂点をドラッグすると凸体の大きさが変わります。'),
        init(S) {
          st.flat = false; st.S3 = S; st.built = null;
          st.cone = S.surface(() => [0, 0, 0], { u: [-1, 1], v: [0, 2 * Math.PI], nu: 2, nv: 64, c: 'c3', opacity: 0.2, rough: 0.5 });
          st.ring = S.polyline([[0, 0, 0], [0, 0, 0.01]], { c: 'c3', w: 2, opacity: 0.9 });
          st.mer = S.lines([[[0, 0, 0], [0, 0, 0.01]]], { c: 'c3', w: 1.2, opacity: 0.5 });
          st.axes = S.lines([[[0, 0, 0], [1, 0, 0]]], { c: 'muted', w: 1.4, opacity: 0.8 });
          st.lS1 = S.label(tx`\(\sigma_1\)`, [0, 0, 1], { math: true, dx: 12 });
          st.lRe = S.label(tx`\(\operatorname{Re}\sigma_2\)`, [1, 0, 0], { small: true });
          st.lIm = S.label(tx`\(\operatorname{Im}\sigma_2\)`, [0, 1, 0], { small: true });
          st.oPts = S.points([], { c: 'muted', r: 0.032, max: 900 });
          st.iPts = S.points([], { colours: [], r: 0.06, max: 900 });
          S.sphere([0, 0, 0], 0.05, { c: 'ink' });
          st.best = S.sphere([0, 0, 0], 0.13, { c: 'c2', opacity: 0.35 });
          st.lBest = S.label('', [0, 0, 0], { math: true, small: true, dx: 12, dy: -10 });
          st.hdl = S.handle([0, 0, 1], { c: 'hl', r: 0.12, facing: true, onDrag: (q) => {
            const z = clamp(q.z, 0.5 * ts * sc, 1.6 * ts * sc), l = Math.round((z / (ts * sc)) * 100) / 100;
            ctx.set('lam', l);
            return [0, 0, l * ts * sc];
          } });
          st.hdl.castShadow = false;
          apply(); S.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
      if (st.S3 && !st.flat) apply();
    },
  };

  /* ================= 3. how primes split in quadratic fields ================= */
  const P199 = PRIMES.filter((p) => p <= 199);
  const FIELD_INFO = [
    { tau: tx`i`, ring: tx`\mathbb Z[i]` },
    { tau: tx`\tfrac{1+\sqrt{-3}}2`, ring: tx`\mathbb Z\big[\tfrac{1+\sqrt{-3}}2\big]` },
    { tau: tx`\sqrt{-5}`, ring: tx`\mathbb Z[\sqrt{-5}]` },
    { tau: tx`\tfrac{1+\sqrt{-23}}2`, ring: tx`\mathbb Z\big[\tfrac{1+\sqrt{-23}}2\big]` },
    { tau: tx`\sqrt2`, ring: tx`\mathbb Z[\sqrt2]` },
    { tau: tx`\tfrac{1+\sqrt5}2`, ring: tx`\mathbb Z\big[\tfrac{1+\sqrt5}2\big]` },
  ];
  const BCOL = { splitP: 'c1', splitN: 'c3', inert: 'c2', ramified: 'c4' };
  const BNAME = { splitP: ['splits, into principal ideals', '分解（単項イデアルに）'], splitN: ['splits, into non-principal ideals', '分解（単項でないイデアルに）'], inert: ['stays prime (inert)', '素のまま（惰性）'], ramified: ['ramifies', '分岐'] };
  // x + y tau as TeX
  const qTeX = (F, d, x, y) => {
    const sq = d === -1 ? 'i' : tx`\sqrt{${d}}`;
    if (!F.tr) { if (!y) return String(x); const b = Math.abs(y) === 1 ? '' : String(Math.abs(y)); return (x ? String(x) + (y < 0 ? '-' : '+') : y < 0 ? '-' : '') + b + sq; }
    const A = 2 * x + y, B = y;
    if (B % 2 === 0) return qTeX({ tr: 0 }, d, A / 2, B / 2);
    return tx`\tfrac{${A}${B < 0 ? '-' : '+'}${Math.abs(B) === 1 ? '' : Math.abs(B)}${sq}}{2}`;
  };
  // the root r of the minimal polynomial of tau modulo p, giving the prime ideal (p, tau - r)
  const tauRoot = (F, p) => { for (let r = 0; r < p; r++) if (mod(r * r - F.tr * r + F.nt, p) === 0) return r; return null; };
  D['ant-prime-splitting'] = {
    render(ctx, v) {
      const st = ctx.state;
      const fi = clamp(Math.round(v.field), 0, 5), Q = QFIELDS[fi], d = Q.d, Dd = Q.D, F = qField(Dd), info = FIELD_INFO[fi];
      const p = snapKey(ctx, st, 'p', v.p, P199);
      const beh = behaviour(Dd, p), real = Dd > 0, r = beh === 'inert' ? null : tauRoot(F, p);
      const inP = (x, y) => (r === null ? mod(x, p) === 0 && mod(y, p) === 0 : mod(x + y * r, p) === 0);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2);
      const pIdeal = r === null ? tx`(${p})` : tx`(${p},\ \tau-${r})`.replace('-0)', ')');

      // left: the lattice O_K and the ideal p
      const reps = represents(F, p);
      const R = real ? Math.max(6, 2.3 * Math.sqrt(p)) : Math.max(6, 1.45 * Math.sqrt(p) + 1.2);
      const f = L.fig(g1, { x: [-R, R], y: [-R, R], equal: true, maxH: 470, grid: false, xlabel: real ? tx`\(\sigma_1\)` : tx`\(\operatorname{Re}\)`, ylabel: real ? tx`\(\sigma_2\)` : tx`\(\operatorname{Im}\)` });
      const s = Math.sqrt(Math.abs(Dd)), Ymax = real ? Math.ceil(R / s + 1) * 1 + 2 : Math.ceil((2 * R) / s) + 1;
      const pts = [], small = [];
      for (let y = -Ymax * (real ? 6 : 1); y <= Ymax * (real ? 6 : 1); y++) for (let x = -Math.ceil(R * 3) - 4; x <= Math.ceil(R * 3) + 4; x++) {
        const [u, w] = qEmbed(F, x, y);
        if (Math.abs(u) > R || Math.abs(w) > R) continue;
        (inP(x, y) ? pts : small).push([u, w, x, y]);
      }
      const col = BCOL[beh];
      if (real) {
        for (const sg of [1, -1]) for (const br of [1, -1]) f.line(L.sample(p / R, R, 120, (x) => [br * x, (sg * br * p) / x]), { c: col, w: 1.5, dash: beh === 'splitN' || beh === 'inert' ? '5 4' : false, op: 0.85, layer: 'under' });
      } else f.circle(0, 0, Math.sqrt(p), { c: col, w: 1.6, dash: beh === 'splitN' || beh === 'inert' ? '5 4' : false, fill: false, layer: 'under' });
      const dotR = (R > 14 ? 1.6 : R > 9 ? 2 : 2.4);
      for (const [u, w] of small) f.dot(u, w, { c: 'muted', r: dotR, op: 0.7, layer: 'main' });
      for (const [u, w] of pts) f.dot(u, w, { c: col, r: dotR + 1.2, layer: 'main' });
      const onCurve = pts.filter(([, , x, y]) => Math.abs(qnorm(F, x, y)) === p);
      for (const [u, w] of onCurve) f.dot(u, w, { c: col, r: dotR + 4.2, hollow: true, layer: 'main' });
      f.dot(0, 0, { c: 'ink', r: dotR + 0.6, layer: 'main' });
      const ha = real ? [Math.sqrt(p) * 1.0, Math.sqrt(p)] : [Math.sqrt(p) * Math.SQRT1_2, Math.sqrt(p) * Math.SQRT1_2];
      f.handle(ha[0], ha[1], { c: 'hl', r: 6.5, label: T(tx`the curve of norm p: drag to change p`, tx`ノルム p の曲線：ドラッグで p を変えます`), bounds: [0.3, R * 0.97, 0.3, R * 0.97], onDrag: (x, y) => {
        const q = nearestIn(real ? Math.abs(x * y) : x * x + y * y, P199);
        if (q !== st.prev_p) { st.prev_p = q; ctx.set('p', q); }
      } });
      f.text(ha[0], ha[1], real ? tx`\(\sigma_1\sigma_2=\pm${p}\)` : tx`\(|z|^2=${p}\)`, { anchor: 'start', dx: 11, dy: -9, small: true, layer: 'main' });
      L.setText(cap1, T(tx`The ring \(\mathcal O_K=${info.ring}\) (gray) ${real ? tx`placed in the plane by its two real embeddings \((\sigma_1,\sigma_2)\)` : 'in the complex plane'}, with \(\tau=${info.tau}\). The colored points are the ideal \(\mathfrak p=${pIdeal}\), a sublattice of index \(${beh === 'inert' ? p * p : p}\). ${real ? tx`The hyperbolas \(\sigma_1\sigma_2=\pm${p}\) carry` : tx`The circle \(|z|^2=${p}\) carries`} the elements of norm \(\pm${p}\)${beh === 'inert' ? tx`; since \(${p}\) is inert there are none, and \(\mathfrak p=(${p})\) has norm \(${p * p}\).` : tx`: \(\mathfrak p\) has norm \(${p}\) and is principal exactly when ${real ? 'they meet' : 'it meets'} one of its points (ringed).`} Drag the gold point to change \(p\).`,
        tx`環 \(\mathcal O_K=${info.ring}\)（灰色）を${real ? tx`二つの実埋め込み \((\sigma_1,\sigma_2)\) で平面に` : '複素平面に'}置いています。\(\tau=${info.tau}\) です。色のついた点はイデアル \(\mathfrak p=${pIdeal}\) で、指数 \(${beh === 'inert' ? p * p : p}\) の部分格子です。${real ? tx`双曲線 \(\sigma_1\sigma_2=\pm${p}\)` : tx`円 \(|z|^2=${p}\)`} の上にはノルム \(\pm${p}\) の元が乗ります。${beh === 'inert' ? tx`\(${p}\) は惰性なのでそのような元はなく、\(\mathfrak p=(${p})\) のノルムは \(${p * p}\) です。` : tx`\(\mathfrak p\) のノルムは \(${p}\) で、\(\mathfrak p\) が単項であるのは、その上に \(\mathfrak p\) の点（輪で囲んだ点）があるときちょうどです。`}金色の点をドラッグすると \(p\) が変わります。`));

      // right: the wheel of residues mod |D|
      const n = Math.abs(Dd);
      const ang = (k) => Math.PI / 2 - (2 * Math.PI * k) / n, rad = (q) => 0.2 + 0.8 * Math.sqrt(q / 400);
      const w = L.fig(g2, { x: [-1.22, 1.22], y: [-1.22, 1.22], equal: true, axes: false, grid: false, maxH: 470 });
      w.circle(0, 0, 1.0, { c: 'muted', w: 0.8, op: 0.5, fill: false, layer: 'under' });
      for (let k = 0; k < n; k++) {
        const a = ang(k), co = gcd(k, n) === 1;
        w.seg([0.2 * Math.cos(a), 0.2 * Math.sin(a)], [1.0 * Math.cos(a), 1.0 * Math.sin(a)], { c: 'muted', w: co ? 0.9 : 0.5, op: co ? 0.55 : 0.25, layer: 'under' });
        w.text(1.1 * Math.cos(a), 1.1 * Math.sin(a), String(k), { anchor: 'middle', dy: 4, small: true, c: co ? 'ink' : 'muted', layer: 'main' });
      }
      const pr = PRIMES.filter((q) => q <= 400);
      if (!st.bc || st.bcKey !== Dd) { st.bcKey = Dd; st.bc = new Map(pr.map((q) => [q, behaviour(Dd, q)])); }
      for (const q of pr) { const a = ang(q % n), b = st.bc.get(q); w.dot(rad(q) * Math.cos(a), rad(q) * Math.sin(a), { c: BCOL[b], r: 2.9, layer: 'main' }); }
      const ap = ang(p % n);
      w.dot(rad(p) * Math.cos(ap), rad(p) * Math.sin(ap), { c: 'hl', r: 7, hollow: true, layer: 'main' });
      w.text(0, 0, tx`\(\text{mod}\ ${n}\)`, { anchor: 'middle', dy: 5, small: true, layer: 'main' });
      L.setText(cap2, T(tx`Every prime \(q\le 400\), placed on the spoke of its residue \(q\bmod |D|=${n}\) at radius growing with \(q\). The splitting type depends only on the spoke: \((D/q)\) is a character modulo \(|D|\), by quadratic reciprocity.${fi === 3 ? tx` But which split primes have a generator is not decided by any congruence: here blue and teal share spokes, and for \(q\ne23\), \(q=x^2+xy+6y^2\) exactly when \(x^3-x-1\) has three roots modulo \(q\).` : ''}`,
        tx`\(400\) 以下のすべての素数 \(q\) を、剰余 \(q\bmod |D|=${n}\) のスポーク上に、\(q\) とともに大きくなる半径で置いています。分解の型はスポークだけで決まります。平方剰余の相互法則により、\((D/q)\) は \(|D|\) を法とする指標だからです。${fi === 3 ? tx`しかし、分解する素数のうちどれが生成元をもつかは合同条件では決まりません。ここでは青と青緑が同じスポークに混在し、\(q\ne23\) について \(q=x^2+xy+6y^2\) となるのは \(x^3-x-1\) が \(q\) を法として三つの根をもつときちょうどです。` : ''}`));
      const lg = L.h('div', '', ctx.host);
      const present = new Set(st.bc.values());
      L.legend(lg, ['splitP', 'splitN', 'inert', 'ramified'].filter((b) => present.has(b)).map((b) => ({ c: BCOL[b], kind: 'dot', label: T(BNAME[b][0], BNAME[b][1]) })).concat([{ c: 'hl', kind: 'dot', label: T(tx`the prime \(p=${p}\)`, tx`素数 \(p=${p}\)`) }]));

      const k = kronP(Dd, p), rep = reps.length ? reps.slice().sort((a, b) => Math.abs(a[0]) + Math.abs(a[1]) - Math.abs(b[0]) - Math.abs(b[1]) || b[0] - a[0] || b[1] - a[1])[0] : null;
      const piTeX = rep ? qTeX(F, d, rep[0], rep[1]) : null, Nrep = rep ? qnorm(F, rep[0], rep[1]) : 0;
      const fact = beh === 'inert' ? tx`(${p})\ \text{prime}` : beh === 'ramified' ? tx`(${p})=\mathfrak p^2` : tx`(${p})=\mathfrak p\bar{\mathfrak p}`;
      const items = [
        { k: T('field', '体'), v: tx`\(\mathbb Q(\sqrt{${d}})\), \(D=${Dd}\)` },
        { k: tx`\(\left(\frac{D}{${p}}\right)\)`, v: tx`\(${k > 0 ? '+1' : k < 0 ? '-1' : '0'}\)`, tone: 'key' },
        { k: T('factorization', '分解'), v: tx`\(${fact}\)` },
        { k: T(tx`element of norm \(\pm${p}\)`, tx`ノルム \(\pm${p}\) の元`), v: rep ? tx`\(N(${piTeX})=${Nrep}\)` : T('none', 'なし'), tone: beh === 'splitN' ? 'warn' : rep ? 'good' : undefined },
      ];
      const note = {
        splitP: T(tx`\((D/${p})=+1\), so the minimal polynomial of \(\tau\) has a root \(${r}\) modulo \(${p}\) and \((${p})=\mathfrak p\bar{\mathfrak p}\) with \(\mathfrak p=${pIdeal}\). Here \(\mathfrak p=(${piTeX})\) is principal.`, tx`\((D/${p})=+1\) なので、\(\tau\) の最小多項式は \(${p}\) を法として根 \(${r}\) をもち、\(\mathfrak p=${pIdeal}\) として \((${p})=\mathfrak p\bar{\mathfrak p}\) となります。ここでは \(\mathfrak p=(${piTeX})\) は単項です。`),
        splitN: T(tx`\((D/${p})=+1\), so \((${p})=\mathfrak p\bar{\mathfrak p}\) splits, yet no element has norm \(\pm${p}\): the ideal \(\mathfrak p=${pIdeal}\) of index \(${p}\) is not principal. Its shortest vectors are longer than \(\sqrt{${p}}\), and it lies in a nontrivial ideal class.`, tx`\((D/${p})=+1\) なので \((${p})=\mathfrak p\bar{\mathfrak p}\) と分解しますが、ノルム \(\pm${p}\) の元はありません。指数 \(${p}\) のイデアル \(\mathfrak p=${pIdeal}\) は単項ではありません。その最短ベクトルは \(\sqrt{${p}}\) より長く、自明でないイデアル類に属します。`),
        inert: T(tx`\((D/${p})=-1\): the minimal polynomial of \(\tau\) has no root modulo \(${p}\), so \((${p})\) stays prime, with \(\mathcal O_K/(${p})\) a field of \(${p * p}\) elements. No element has norm \(\pm${p}\).`, tx`\((D/${p})=-1\) なので、\(\tau\) の最小多項式は \(${p}\) を法として根をもたず、\((${p})\) は素イデアルのままで、\(\mathcal O_K/(${p})\) は \(${p * p}\) 元の体です。ノルム \(\pm${p}\) の元はありません。`),
        ramified: T(tx`\(${p}\) divides \(D=${Dd}\): the minimal polynomial of \(\tau\) has a double root modulo \(${p}\) and \((${p})=\mathfrak p^2\). ${rep ? tx`Here \(\mathfrak p=(${piTeX})\).` : tx`Here \(\mathfrak p\) is not principal, but \(\mathfrak p^2=(${p})\) is.`}`, tx`\(${p}\) は \(D=${Dd}\) を割るので、\(\tau\) の最小多項式は \(${p}\) を法として重根をもち、\((${p})=\mathfrak p^2\) です。${rep ? tx`ここでは \(\mathfrak p=(${piTeX})\) です。` : tx`ここでは \(\mathfrak p\) は単項ではありませんが、\(\mathfrak p^2=(${p})\) は単項です。`}`),
      }[beh];
      ctx.readout(items, note);
    },
  };
})();
