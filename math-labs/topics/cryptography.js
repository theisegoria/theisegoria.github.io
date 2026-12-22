'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Modular arithmetic below 2^26, so every product is exact in double precision.
   * Diffie-Hellman in Z_p^* for safe primes p = 2q + 1 with the smallest primitive root g; baby-step giant-step finds a
   * with g^a = A in about 2 sqrt(p) group operations.
   * Miller-Rabin: n - 1 = 2^s d; a is a strong liar if a^d = 1 or a^(2^r d) = -1 for some r < s (Rabin: at most phi(n)/4
   * liars for odd composite n > 9). Pollard's rho with x -> x^2 + c and Floyd's cycle finding.
   * LLL (Lenstra, Lenstra, Lovasz 1982) with parameter delta, and the subset-sum lattice of Coster, Joux, LaMacchia,
   * Odlyzko, Schnorr and Stern (CJLOSS), scaled by 2 so that it is integral.
   */
  const mod = (a, n) => ((a % n) + n) % n;
  function modpow(b, e, n) { let r = 1 % n, x = mod(b, n); while (e > 0) { if (e & 1) r = (r * x) % n; x = (x * x) % n; e = Math.floor(e / 2); } return r; }
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const factors = (n) => { const f = []; for (let d = 2; d * d <= n; d++) while (n % d === 0) { if (!f.includes(d)) f.push(d); n /= d; } if (n > 1 && !f.includes(n)) f.push(n); return f; };
  const primRoot = (p) => { const fs = factors(p - 1); for (let g = 2; g < p; g++) if (fs.every((q) => modpow(g, (p - 1) / q, p) !== 1)) return g; return null; };
  const safePrime = (from) => { for (let p = from | 1; ; p += 2) if (isPrime(p) && isPrime((p - 1) / 2)) return p; };
  const PRIMES = [100, 250, 600, 1000, 2500, 5000, 10000, 20000].map(safePrime);
  function bsgs(g, A, p) {
    const m = Math.ceil(Math.sqrt(p - 1)), baby = new Map(), bs = [];
    let e = 1; for (let j = 0; j < m; j++) { if (!baby.has(e)) baby.set(e, j); bs.push(e); e = (e * g) % p; }
    const step = modpow(g, p - 1 - (m % (p - 1)), p), gs = [];
    let y = A % p;
    for (let i = 0; i <= m; i++) { gs.push(y); if (baby.has(y)) return { m, x: i * m + baby.get(y), i, j: baby.get(y), baby: bs, giant: gs, ops: m + i }; y = (y * step) % p; }
    return { m, x: null, baby: bs, giant: gs, ops: 2 * m };
  }
  // Miller-Rabin for one base: 'liar' (passes), 'witness'
  function mrBase(n, a) {
    let d = n - 1, s = 0; while (d % 2 === 0) { d /= 2; s++; }
    let x = modpow(a, d, n);
    if (x === 1 || x === n - 1) return true;
    for (let r = 1; r < s; r++) { x = (x * x) % n; if (x === n - 1) return true; if (x === 1) return false; }
    return false;
  }
  const fermatBase = (n, a) => modpow(a, n - 1, n) === 1;
  const phi = (n) => { let r = n; for (const q of factors(n)) r = (r / q) * (q - 1); return r; };
  function liars(n) {
    let strong = 0, fermat = 0;
    for (let a = 1; a < n; a++) { if (fermatBase(n, a)) fermat++; if (mrBase(n, a)) strong++; }
    return { strong, fermat, phi: phi(n) };
  }
  // Pollard's rho with Floyd's tortoise and hare on x -> x^2 + c, x0 = 2
  function rho(n, c = 1, x0 = 2, cap = 100000) {
    let x = x0, y = x0, d = 1, k = 0;
    const f = (v) => (v * v + c) % n;
    while (d === 1 && k < cap) { x = f(x); y = f(f(y)); d = gcd(x - y, n); k++; }
    return { d, k, found: d > 1 && d < n };
  }
  // the sequence modulo a prime p: tail length mu and cycle length lambda (the shape of the letter rho)
  function rhoShape(p, c = 1, x0 = 2) {
    const seen = new Map(), seq = []; let x = x0 % p;
    while (!seen.has(x)) { seen.set(x, seq.length); seq.push(x); x = (x * x + c) % p; }
    const mu = seen.get(x); return { seq, mu, lam: seq.length - mu };
  }
  /* LLL on integer row vectors (numbers), returning the reduced basis and the number of swaps */
  function gso(B) {
    const n = B.length, Bs = [], mu = B.map(() => new Array(n).fill(0)), nrm = [];
    for (let i = 0; i < n; i++) {
      let v = B[i].slice();
      for (let j = 0; j < i; j++) { mu[i][j] = dotv(B[i], Bs[j]) / nrm[j]; v = v.map((x, k) => x - mu[i][j] * Bs[j][k]); }
      Bs.push(v); nrm.push(dotv(v, v));
    }
    return { Bs, mu, nrm };
  }
  const dotv = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  function lll(B0, delta = 0.75, maxSwaps = 5000) {
    const B = B0.map((r) => r.slice()), n = B.length; let swaps = 0, k = 1;
    let G = gso(B);
    while (k < n && swaps < maxSwaps) {
      for (let j = k - 1; j >= 0; j--) {
        const q = Math.round(G.mu[k][j]);
        if (q) { B[k] = B[k].map((x, t) => x - q * B[j][t]); G = gso(B); }
      }
      if (G.nrm[k] >= (delta - G.mu[k][k - 1] ** 2) * G.nrm[k - 1]) k++;
      else { [B[k], B[k - 1]] = [B[k - 1], B[k]]; swaps++; G = gso(B); k = Math.max(k - 1, 1); }
    }
    return { B, swaps, G };
  }
  const det3 = (B) => B[0][0] * (B[1][1] * B[2][2] - B[1][2] * B[2][1]) - B[0][1] * (B[1][0] * B[2][2] - B[1][2] * B[2][0]) + B[0][2] * (B[1][0] * B[2][1] - B[1][1] * B[2][0]);
  // orthogonality defect prod |b_i| / |det B|: 1 exactly for an orthogonal basis
  const defect = (B) => B.reduce((s, r) => s * Math.hypot(...r), 1) / Math.abs(det3(B));
  /* subset sum: weights from a seeded generator, the CJLOSS lattice, and the attack */
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  function knapsack(nBits = 10, bits = 16, seed = 7) {
    const R = rng(seed), w = []; for (let i = 0; i < nBits; i++) w.push(2 ** (bits - 1) + Math.floor(R() * 2 ** (bits - 1)));
    return w;
  }
  function knapsackAttack(w, x, delta = 0.99) {
    const n = w.length, s = w.reduce((t, a, i) => t + a * x[i], 0), N = Math.ceil(Math.sqrt(n)) + 1;
    const B = w.map((a, i) => { const r = new Array(n + 1).fill(0); r[i] = 2; r[n] = N * a; return r; });
    B.push([...new Array(n).fill(1), N * s]);
    const red = lll(B, delta, 20000);
    let sol = null;
    for (const v of red.B) {
      if (v[n] !== 0 || !v.slice(0, n).every((e) => Math.abs(e) === 1)) continue;
      for (const sg of [1, -1]) { const y = v.slice(0, n).map((e) => (1 - sg * e) / 2); if (y.reduce((t, b, i) => t + b * w[i], 0) === s) sol = y; }
      if (sol) break;
    }
    return { s, sol, ok: !!sol && sol.every((b, i) => b === x[i]), swaps: red.swaps, density: n / Math.log2(Math.max(...w)), B, red: red.B };
  }
  const M = { mod, modpow, gcd, isPrime, factors, primRoot, safePrime, PRIMES, bsgs, mrBase, fermatBase, phi, liars, rho, rhoShape, gso, lll, det3, defect, knapsack, knapsackAttack };
  (window.LabModels = window.LabModels || {}).cryptography = M;

  /* ================= 1. Diffie-Hellman and baby-step giant-step ================= */
  const effSecret = (s, p) => { const e = s % (p - 1); return e < 2 ? e + 2 : e; };
  D['crypt-diffie-hellman'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const p = PRIMES[v.pi], g = primRoot(p), a = effSecret(v.a, p), b = effSecret(v.b, p);
      const A = modpow(g, a, p), B = modpow(g, b, p), K = modpow(B, a, p), K2 = modpow(A, b, p), bs = bsgs(g, A, p);
      // discrete logarithms of every residue (only the figure may know them)
      const lg = new Int32Array(p); { let e = 1; for (let i = 0; i < p - 1; i++) { lg[e] = i; e = (e * g) % p; } }
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The one-way function: exponent \(x\) against \(g^x\bmod p\). Going right is fast by repeated squaring; reading the graph backwards, from a value to its exponent, is the discrete logarithm problem. Alice publishes \(A=g^a\), Bob \(B=g^b\), and both compute \(K=g^{ab}\).`, tx`一方向関数：指数 \(x\) に対する \(g^x\bmod p\) です。右へ進むのは繰り返し 2 乗で速く計算できますが、グラフを逆に、値から指数へ読むのが離散対数問題です。アリスは \(A=g^a\)、ボブは \(B=g^b\) を公開し、2 人とも \(K=g^{ab}\) を計算します。`));
      const f = L.fig(c1, { x: [0, p - 1], y: [0, p], aspect: 0.8, maxH: 330, xlabel: T(tx`exponent \(x\)`, tx`指数 \(x\)`), ylabel: tx`\(g^x\bmod p\)` });
      if (p < 1100) { let e = 1; for (let x = 0; x < p - 1; x++) { f.dot(x, e, { c: 'muted', r: 1.6 }); e = (e * g) % p; } }
      else {
        const G = 120, cnt = new Float32Array(G * G); let e = 1;
        for (let x = 0; x < p - 1; x++) { const i = Math.min(G - 1, Math.floor((x / (p - 1)) * G)), j = Math.min(G - 1, Math.floor((e / p) * G)); cnt[j * G + i]++; e = (e * g) % p; }
        const mx = Math.max(...cnt);
        f.raster((X, Y) => { const i = Math.min(G - 1, Math.floor((X / (p - 1)) * G)), j = Math.min(G - 1, Math.floor((Y / p) * G)); return 0.85 * Math.sqrt(cnt[j * G + i] / mx); }, { cmap: 'seq', pixel: true, res: 3 });
      }
      f.dot(a, A, { c: 'c1', r: 5.5 }); f.text(a, A, tx`\(A\)`, { dy: -9, layer: 'main' });
      f.dot(b, B, { c: 'c2', r: 5.5 }); f.text(b, B, tx`\(B\)`, { dy: -9, layer: 'main' });
      const ab = (a * b) % (p - 1); f.dot(ab, K, { c: 'hl', r: 6 }); f.text(ab, K, tx`\(K\)`, { dy: -9, layer: 'main' });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Baby-step giant-step, drawn on the circle of exponents (the figure places each residue at its logarithm, which an attacker does not know). Baby steps \(g^j\), \(j<m\), fill an arc; giant steps \(Ag^{-im}\) jump back by \(m\) until one lands in the arc. Play runs the search.`, tx`ベビーステップ・ジャイアントステップを指数の円の上に描いています（図は各剰余をその対数の位置に置いていますが、攻撃者はそれを知りません）。ベビーステップ \(g^j\)（\(j<m\)）が弧を埋め、ジャイアントステップ \(Ag^{-im}\) は弧に入るまで \(m\) ずつ戻ります。再生すると探索が進みます。`));
      const h = L.fig(c2, { x: [-1.3, 1.3], y: [-1.3, 1.3], equal: true, axes: false, grid: false, maxH: 330 });
      const P = (y, r = 1) => { const t = (TAU * lg[y]) / (p - 1); return [r * Math.sin(t), r * Math.cos(t)]; };
      h.line(L.sample(0, TAU, 200, (t) => [Math.sin(t), Math.cos(t)]), { c: 'muted', w: 1 });
      const arcEnd = (TAU * bs.m) / (p - 1);
      h.line(L.sample(0, arcEnd, 80, (t) => [Math.sin(t), Math.cos(t)]), { c: 'c1', w: 7, op: 0.45 });
      for (const y of bs.baby) h.dot(...P(y), { c: 'c1', r: 2.2, layer: 'main' });
      h.text(0, 1.12, tx`\(g^0=1\)`, { small: true, layer: 'main' });
      const DUR = 4, nG = bs.giant.length;
      const draw = (u) => {
        h.clear('over');
        const k = Math.max(1, Math.min(nG, Math.ceil(u * nG)));
        for (let i = 0; i < k; i++) { const q = P(bs.giant[i]); h.dot(...q, { c: 'c2', r: 3.2 }); if (i) h.seg(P(bs.giant[i - 1], 0.97), [q[0] * 0.97, q[1] * 0.97], { c: 'c2', w: 1.2, op: 0.6, layer: 'over' }); }
        h.dot(...P(A), { c: 'c2', r: 5 }); h.text(...P(A, 1.13), tx`\(A\)`, { small: true });
        if (k === nG && bs.x !== null) { h.dot(...P(bs.giant[nG - 1]), { c: 'hl', r: 6.5 }); }
      };
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const u = Math.min(1, t / DUR); draw(u); lab.textContent = u < 1 ? T(`giant step ${Math.max(1, Math.ceil(u * nG))} of ${nG}`, `ジャイアントステップ ${Math.max(1, Math.ceil(u * nG))} / ${nG}`) : ''; return t < DUR; }, { autoplay: false, once: true, duration: DUR, initialT: DUR });
      L.legend(ctx.host, [{ c: 'c1', kind: 'dot', label: T(tx`Alice's \(A=g^a\); baby steps`, tx`アリスの \(A=g^a\)、ベビーステップ`) }, { c: 'c2', kind: 'dot', label: T(tx`Bob's \(B=g^b\); giant steps`, tx`ボブの \(B=g^b\)、ジャイアントステップ`) }, { c: 'hl', kind: 'dot', label: T(tx`shared key \(K\); the collision`, tx`共有鍵 \(K\)、衝突`) }]);
      ctx.readout([
        { k: T(tx`prime \(p\) and generator \(g\)`, tx`素数 \(p\) と生成元 \(g\)`), v: tx`\(p=${p},\ g=${g}\)` },
        { k: T(tx`secrets \(a,b\) (mod \(p-1\)); public \(A,B\)`, tx`秘密 \(a,b\)（\(p-1\) を法とする）、公開値 \(A,B\)`), v: tx`\(a=${a},\ b=${b};\ A=${A},\ B=${B}\)` },
        { k: T(tx`shared key \(B^a=A^b\)`, tx`共有鍵 \(B^a=A^b\)`), v: tx`\(${K}=${K2}\)`, tone: 'key' },
        { k: T(tx`baby-step giant-step: \(m=\lceil\sqrt{p-1}\rceil\), operations, recovered \(a\)`, tx`ベビーステップ・ジャイアントステップ：\(m=\lceil\sqrt{p-1}\rceil\)、演算回数、復元した \(a\)`), v: tx`\(${bs.m},\ ${bs.ops},\ ${bs.x}\)`, tone: bs.x === a ? 'warn' : undefined },
      ], T(`Brute force needs about ${Math.round((p - 1) / 2)} trials on average; baby-step giant-step needs about ${2 * bs.m}. Real systems use primes of 2048 bits or more, where even √p operations are out of reach.`, `総当たりでは平均で約 ${Math.round((p - 1) / 2)} 回の試行が必要ですが、ベビーステップ・ジャイアントステップでは約 ${2 * bs.m} 回です。実際のシステムは 2048 ビット以上の素数を使い、そこでは √p 回の演算でさえ手が届きません。`).replace('√p', tx`\(\sqrt p\)`));
    },
  };

  /* ================= 2. Miller-Rabin witnesses and Pollard's rho ================= */
  const NS = [561, 1105, 1729, 2047, 3277, 4033, 8911, 1003, 8051, 10403, 997, 7919];
  const classCache = new Map();
  function baseClasses(n) {
    if (classCache.has(n)) return classCache.get(n);
    const cls = new Uint8Array(n);   // 0 shares a factor with n, 1 Fermat witness, 2 Fermat liar caught by Miller-Rabin, 3 strong liar
    for (let a = 1; a < n; a++) cls[a] = gcd(a, n) > 1 ? 0 : !fermatBase(n, a) ? 1 : !mrBase(n, a) ? 2 : 3;
    classCache.set(n, cls); return cls;
  }
  D['crypt-primality'] = {
    render(ctx, v) {
      const n = NS[v.ni], c = v.c, prime = isPrime(n), fs = factors(n), cls = baseClasses(n);
      const cnt = [0, 0, 0, 0]; for (let a = 1; a < n; a++) cnt[cls[a]]++;
      const ph = phi(n), r = rho(n, c), rp = r.found ? r.d : fs[0], shape = rhoShape(rp, c);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Every base \(1\le a<n\), in rows. Gold: strong liars, which pass Miller–Rabin although \(n\) is composite. Orange: Fermat liars, \(a^{n-1}\equiv1\), that Miller–Rabin still catches. Blue: Fermat witnesses. Gray: bases sharing a factor with \(n\).`, tx`すべての底 \(1\le a<n\) を行に並べています。金：\(n\) が合成数なのにミラー・ラビン判定を通ってしまう強い偽証者です。オレンジ：\(a^{n-1}\equiv1\) となるフェルマーの偽証者で、ミラー・ラビン判定では見抜かれるものです。青：フェルマーの証人です。灰：\(n\) と共通の因数をもつ底です。`));
      const W = Math.ceil(Math.sqrt(n)), H = Math.ceil(n / W);
      const f = L.fig(c1, { x: [0, W], y: [0, H], equal: true, axes: false, grid: false, maxH: 330 });
      const col = L.colours(), pal = [col.muted, col.c1, col.c2, col.hl];
      f.raster((X, Y) => { const i = Math.floor(X), j = Math.floor(H - Y), a = j * W + i; if (a < 1 || a >= n) return col.plate; return prime ? col.c3 : pal[cls[a]]; }, { pixel: true, res: 2 });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Pollard's rho: the sequence \(x_{i+1}=x_i^2+c\) taken modulo the hidden prime factor \(p\) must repeat after about \(\sqrt p\) steps, closing into the shape of the letter \(\rho\). Floyd's tortoise \(x_i\) and hare \(x_{2i}\) meet on the loop, and then \(\gcd(x_i-x_{2i},n)\) reveals \(p\).`, tx`ポラードのロー法：数列 \(x_{i+1}=x_i^2+c\) を隠れた素因数 \(p\) を法として見ると、約 \(\sqrt p\) 回で繰り返し、文字 \(\rho\) の形に閉じます。フロイドの亀 \(x_i\) とうさぎ \(x_{2i}\) はループの上で出会い、そのとき \(\gcd(x_i-x_{2i},n)\) が \(p\) を明かします。`));
      const { seq, mu, lam } = shape, Rr = Math.max(1, lam / (2 * PI)) * 0.9, sp = 0.9;
      const pos = seq.map((_, i) => (i < mu ? [0, -(mu - i) * sp] : (() => { const t = ((i - mu) / lam) * TAU; return [Rr * Math.sin(t), Rr - Rr * Math.cos(t)]; })()));
      const xs = pos.map((q) => q[0]), ys = pos.map((q) => q[1]), pad = 1.1;
      const xr = [Math.min(...xs) - pad, Math.max(...xs) + pad], yr = [Math.min(...ys) - pad, Math.max(...ys) + pad], span = Math.max(xr[1] - xr[0], yr[1] - yr[0]);
      const cx = (xr[0] + xr[1]) / 2, cy = (yr[0] + yr[1]) / 2;
      const g = L.fig(c2, { x: [cx - span / 2, cx + span / 2], y: [cy - span / 2, cy + span / 2], equal: true, axes: false, grid: false, maxH: 330 });
      const meet = Math.max(1, Math.ceil(mu / lam) * lam);   // Floyd meets at the first multiple of lambda that is at least mu
      for (let i = 0; i < seq.length; i++) { const j = i + 1 < seq.length ? i + 1 : mu; g.arrow(pos[i], pos[j], { c: i < mu ? 'c4' : 'c1', w: 1.4, op: 0.8 }); }
      const labels = seq.length <= 40;
      seq.forEach((x, i) => { g.dot(...pos[i], { c: i === 0 ? 'ink' : i === mu + ((meet - mu) % lam) ? 'hl' : i < mu ? 'c4' : 'c1', r: i === mu + ((meet - mu) % lam) ? 6 : 3.4 }); if (labels) g.text(...pos[i], String(x), { small: true, dy: -8 }); });
      L.legend(ctx.host, [{ c: 'hl', kind: 'dot', label: T('strong liar; where tortoise and hare meet', '強い偽証者、亀とうさぎが出会う点') }, { c: 'c2', kind: 'dot', label: T('Fermat liar caught by Miller–Rabin', 'ミラー・ラビンが見抜くフェルマーの偽証者') }, { c: 'c1', kind: 'dot', label: T('Fermat witness; the cycle', 'フェルマーの証人、周期') }, { c: 'c4', kind: 'dot', label: T('the tail', '尾') }, ...(prime ? [{ c: 'c3', kind: 'dot', label: T(tx`every base passes: \(n\) is prime`, tx`すべての底が通る：\(n\) は素数`) }] : [])]);
      const facTx = fs.length > 1 || fs[0] !== n ? (() => { let m = n; const parts = []; for (const q of fs) { let e = 0; while (m % q === 0) { m /= q; e++; } parts.push(e > 1 ? `${q}^{${e}}` : String(q)); } return parts.join('\\cdot '); })() : T('prime', '素数');
      ctx.readout([
        { k: tx`\(n\)`, v: prime ? tx`\(${n}\)` + T(' (prime)', '（素数）') : tx`\(${n}=${facTx}\)`, tone: 'key' },
        { k: T(tx`strong liars against Rabin's bound \(\varphi(n)/4\)`, tx`強い偽証者の数とラビンの上界 \(\varphi(n)/4\)`), v: prime ? T('every base passes', 'すべての底が通ります') : tx`\(${cnt[3]}\le${fmt(ph / 4, 4)}\)`, tone: prime ? undefined : 'good' },
        { k: T(tx`Fermat liars (coprime \(a\) with \(a^{n-1}\equiv1\))`, tx`フェルマーの偽証者（\(a^{n-1}\equiv1\) となる互いに素な \(a\)）`), v: prime ? tx`\(${n - 1}\)` : tx`\(${cnt[2] + cnt[3]}\)` + (cnt[2] + cnt[3] === ph ? T(', every coprime base: a Carmichael number', '、互いに素なすべての底：カーマイケル数') : '') },
        { k: T(tx`rho with \(c=${c}\): factor, steps; tail \(\mu\), cycle \(\lambda\) mod \(p=${rp}\)`, tx`\(c=${c}\) のロー法：因数、ステップ数、\(p=${rp}\) を法とした尾 \(\mu\)、周期 \(\lambda\)`), v: r.found ? tx`\(${r.d},\ ${r.k};\ \mu=${mu},\ \lambda=${lam}\)` : T(tx`no factor: the gcd reached \(n\); try another \(c\)`, tx`因数なし：gcd が \(n\) に達しました。別の \(c\) を試してください`), tone: r.found ? 'key' : 'warn' },
      ], prime ? T(tx`For a prime every base passes, as it must, and the rho sequence closes only modulo \(n\) itself, so no factor appears.`, tx`素数では、当然ながらすべての底が通ります。ロー法の数列は \(n\) 自身を法としてしか閉じないので、因数は現れません。`)
        : T('With k random bases the chance that a composite survives Miller–Rabin is at most 4⁻ᵏ; Carmichael numbers fool the Fermat test for every coprime base, but not Miller–Rabin.', 'ランダムな底を k 個使うと、合成数がミラー・ラビン判定を通り抜ける確率は 4⁻ᵏ 以下です。カーマイケル数は互いに素なすべての底でフェルマー判定を欺きますが、ミラー・ラビン判定は欺けません。').replace('4⁻ᵏ', tx`\(4^{-k}\)`).replace(/ k /, tx` \(k\) `));
    },
  };

  /* ================= 3. lattices and LLL (3D), and the knapsack attack ================= */
  const B1 = [2, 3, 1], B2 = [3, 5, 2], SC = 0.3, KW = knapsack(10, 16, 7);
  const segsBox = (a, b, c) => {
    const P = (i, j, k) => [SC * (i * a[0] + j * b[0] + k * c[0]), SC * (i * a[1] + j * b[1] + k * c[1]), SC * (i * a[2] + j * b[2] + k * c[2])], s = [];
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { s.push([P(i, j, 0), P(i, j, 1)]); s.push([P(i, 0, j), P(i, 1, j)]); s.push([P(0, i, j), P(1, i, j)]); }
    return s;
  };
  const len = (u) => Math.hypot(...u);
  D['crypt-lattice-lll'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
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
      const B3 = [v.x, v.y, v.z], B = [B1, B2, B3], det = det3(B), dep = det === 0;
      const red = dep ? { B, swaps: 0 } : lll(B, v.delta), R = red.B;
      const bits = Array.from({ length: KW.length }, (_, i) => (v.msg >> i) & 1), ks = knapsackAttack(KW, bits, 0.99);
      L.setText(st.cap1, T(tx`The lattice spanned by \(\mathbf b_1=(2,3,1)\), \(\mathbf b_2=(3,5,2)\) and \(\mathbf b_3\): long, nearly parallel vectors (orange) that hide a lattice with a short, nearly orthogonal basis (blue), which LLL finds. Both cells have the same volume \(|\det B|\). Drag the gold tip of \(\mathbf b_3\); it snaps to integer points.`, tx`\(\mathbf b_1=(2,3,1)\)、\(\mathbf b_2=(3,5,2)\)、\(\mathbf b_3\) が張る格子です。長くほぼ平行なベクトル（オレンジ）が、短くほぼ直交する基底（青）をもつ格子を隠しており、LLL がそれを見つけます。2 つの胞の体積はどちらも \(|\det B|\) です。\(\mathbf b_3\) の金色の先端をドラッグすると、整数点にくっつきながら動きます。`));
      L.setText(st.cap2, T(tx`Lengths of the basis vectors before (orange) and after (blue) reduction.`, tx`簡約前（オレンジ）と簡約後（青）の基底ベクトルの長さです。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const lb = B.map(len), lr = R.map(len), top = Math.max(...lb, ...lr) * 1.15;
      const f = L.fig(st.g2, { x: [0, 3], y: [0, top], aspect: 0.45, maxH: 190, ticksX: [[0.5, 'b1'], [1.5, 'b2'], [2.5, 'b3']], ylabel: T('length', '長さ') });
      for (let i = 0; i < 3; i++) { f.rect(i + 0.12, 0, 0.36, lb[i], { c: 'c2', fill: true, fo: 0.85, nostroke: true }); f.rect(i + 0.52, 0, 0.36, lr[i], { c: 'c1', fill: true, fo: 0.85, nostroke: true }); }
      L.setText(st.cap3, T(tx`A knapsack (subset-sum) cipher with ten 16-bit weights hides the bits of a message in the sum \(s=\sum a_ix_i\). LLL on an 11-dimensional lattice finds the vector \((2x_i-1,\,0)\) and reads the message back: top row sent, bottom row recovered.`, tx`10 個の 16 ビットの重みをもつナップサック（部分和）暗号は、メッセージのビットを和 \(s=\sum a_ix_i\) に隠します。11 次元の格子に LLL を使うとベクトル \((2x_i-1,\,0)\) が見つかり、メッセージが読み戻されます。上の行が送った内容、下の行が復元した内容です。`));
      const g = L.fig(st.g3, { x: [0, 10], y: [-0.2, 2.2], aspect: 0.25, maxH: 120, axes: false, grid: false });
      bits.forEach((bt, i) => { g.rect(i + 0.1, 1.15, 0.8, 0.8, { c: 'c2', fill: bt ? true : false, fo: bt ? 0.85 : 0, w: 1.4 }); const y = ks.sol ? ks.sol[i] : 0; g.rect(i + 0.1, 0.1, 0.8, 0.8, { c: ks.ok ? 'c1' : 'muted', fill: y ? true : false, fo: y ? 0.85 : 0, w: 1.4 }); });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c2', label: T(tx`given basis \(\mathbf b_1,\mathbf b_2,\mathbf b_3\); message bits`, tx`与えられた基底 \(\mathbf b_1,\mathbf b_2,\mathbf b_3\)、メッセージのビット`) }, { c: 'c1', label: T('LLL-reduced basis; recovered bits', 'LLL で簡約した基底、復元したビット') }, { c: 'muted', kind: 'dot', label: T('lattice points', '格子点') }]);
      ctx.readout([
        { k: T(tx`\(\det B\) (cell volume)`, tx`\(\det B\)（胞の体積）`), v: dep ? T('0: the vectors are dependent', '0：ベクトルが一次従属です') : tx`\(${det}\)`, tone: dep ? 'warn' : undefined },
        { k: T(tx`orthogonality defect \(\prod|\mathbf b_i|/|\det B|\): before, after`, tx`直交性の欠陥 \(\prod|\mathbf b_i|/|\det B|\)：前、後`), v: dep ? tx`\(\infty\)` : tx`\(${fmt(defect(B), 4)}\to${fmt(defect(R), 4)}\)`, tone: 'key' },
        { k: T(tx`shortest reduced vector; swaps at \(\delta=${fmt(v.delta, 2)}\)`, tx`簡約後の最短ベクトル、\(\delta=${fmt(v.delta, 2)}\) での交換回数`), v: dep ? tx`\(\cdots\)` : tx`\((${R[0].join(',')}),\ |\mathbf b_1|=${fmt(lr[0], 4)};\ ${red.swaps}\)` },
        { k: T(tx`knapsack: density, sum \(s\), message recovered`, tx`ナップサック：密度、和 \(s\)、メッセージの復元`), v: tx`\(${fmt(ks.density, 3)},\ ${ks.s}\)` + T(ks.ok ? ', yes' : ', no', ks.ok ? '、成功' : '、失敗'), tone: ks.ok ? 'good' : 'warn' },
      ], T('A lattice has infinitely many bases; finding a short one is easy in dimension 2 or 3 and believed hard in dimension 500, which is why the same problem both broke knapsack ciphers and now underlies post-quantum encryption.', '格子には無数の基底があります。短い基底を見つけるのは 2 次元や 3 次元ではやさしく、500 次元では難しいと信じられています。同じ問題がナップサック暗号を破り、今では耐量子暗号の土台になっているのはそのためです。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.85, maxH: 520, camera: [5.2, -6.4, 4.4], target: [0.9, 1.2, 0.8], fov: 34,
        label: T('3D lattice with its given and reduced bases. Drag to rotate.', '与えられた基底と簡約した基底をもつ 3D の格子。ドラッグで回転できます。'),
        init(S) {
          st.flat = false;
          st.pts = S.points([[0, 0, 0]], { max: 400, c: 'muted', r: 0.045, rough: 0.4 });
          st.box0 = S.lines([], { c: 'c2', opacity: 0.55, w: 1.3 });
          st.box1 = S.lines([], { c: 'c1', opacity: 0.9, w: 2.2 });
          st.a0 = [0, 1, 2].map(() => S.arrow([0, 0, 0], [0.1, 0, 0], { c: 'c2', r: 0.022 }));
          st.a1 = [0, 1, 2].map(() => S.arrow([0, 0, 0], [0.1, 0, 0], { c: 'c1', r: 0.03 }));
          st.lab = [1, 2, 3].map((i) => S.label(tx`\(\mathbf b_${i}\)`, [0, 0, 0], { small: true }));
          S.sphere([0, 0, 0], 0.06, { c: 'ink' });
          st.hdl = S.handle([0, 0, 0], { r: 0.09, c: 'hl', facing: true, onDrag: (q) => {
            const r3 = [q.x, q.y, q.z].map((t) => clamp(Math.round(t / SC), -8, 8));
            if (r3[0] !== ctx.state.cx || r3[1] !== ctx.state.cy || r3[2] !== ctx.state.cz) { ctx.set('x', r3[0], true); ctx.set('y', r3[1], true); ctx.set('z', r3[2]); }
            return r3.map((t) => t * SC);
          } });
        },
        update(S) {
          st.cx = B3[0]; st.cy = B3[1]; st.cz = B3[2];
          const pts = [];
          if (!dep) for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) {
            const p = [0, 1, 2].map((t) => i * R[0][t] + j * R[1][t] + k * R[2][t]);
            if (p.every((t) => Math.abs(t) <= 4) && pts.length < 400) pts.push(p.map((t) => t * SC));
          }
          st.pts.update(pts.length ? pts : [[0, 0, 0]]);
          st.box0.update(dep ? [] : segsBox(...B)); st.box1.update(dep ? [] : segsBox(...R));
          B.forEach((b, i) => { st.a0[i].set([0, 0, 0], b.map((t) => t * SC)); st.lab[i].set(b.map((t) => t * SC * 1.07)); });
          R.forEach((b, i) => { st.a1[i].visible = !dep; st.a1[i].set([0, 0, 0], b.map((t) => t * SC)); });
          st.hdl.at(B3.map((t) => t * SC));
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const h = L.fig(st.v3, { x: [-1, 8], y: [-1, 8], equal: true, maxH: 360, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
          L.setText(L.h('p', 'lab-cap', st.v3), T(tx`Projection on the \(xy\) plane.`, tx`\(xy\) 平面への射影です。`));
          B.forEach((b) => h.arrow([0, 0], [b[0], b[1]], { c: 'c2', w: 2 }));
          if (!dep) R.forEach((b) => h.arrow([0, 0], [b[0], b[1]], { c: 'c1', w: 2.6 }));
        },
      });
    },
  };
})();
