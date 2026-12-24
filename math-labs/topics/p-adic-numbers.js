'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const seq = (n, f) => { const a = new Array(n); for (let i = 0; i < n; i++) a[i] = f(i); return a; };

  /* ---------------- models (no DOM) ----------------
   * v_p(n) is the exponent of p in n, |n|_p = p^(-v_p(n)), |0|_p = 0. The p-adic digits of an integer (negative ones too)
   * come from repeated division with remainder in 0..p-1, so -1 = ...(p-1)(p-1)(p-1).
   * A rational a/b with p not dividing b has digits d_k = A_k b^(-1) mod p, A_(k+1) = (A_k - d_k b)/p; the numerators
   * A_k end up in [-b, 0] and repeat, so the expansion is eventually periodic, with period ord_b(p).
   * Hensel: a simple root of f mod p lifts uniquely to Z_p; for f = x^2 - u that is any unit square root when p is odd,
   * and for p = 2 a root mod 4 of a u = 1 mod 8. Newton's step x - f/f' doubles the number of correct digits.
   */
  const PRIMES = [2, 3, 5, 7], HPRIMES = [2, 3, 5, 7, 11, 13], DEPTH = { 2: 5, 3: 4, 5: 3, 7: 3 };
  const big = (x) => BigInt(x);
  const bmod = (a, m) => ((a % m) + m) % m;
  const mod = (a, m) => ((a % m) + m) % m;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  function vp(n, p) { let x = big(n); if (x === 0n) return Infinity; const P = big(p); let v = 0; while (x % P === 0n) { x /= P; v++; } return v; }
  const absP = (n, p) => (big(n) === 0n ? 0 : Math.pow(p, -vp(n, p)));
  function digits(n, p, K) { let x = big(n); const P = big(p), d = []; for (let k = 0; k < K; k++) { const r = bmod(x, P); d.push(Number(r)); x = (x - r) / P; } return d; }
  function inv(a, m) {   // BigInt inverse of a modulo m, or null
    let r0 = m, r1 = bmod(big(a), m), s0 = 0n, s1 = 1n;
    while (r1 !== 0n) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; }
    return r0 === 1n ? bmod(s0, m) : null;
  }
  const digitChar = (d) => (d < 10 ? String(d) : String.fromCharCode(55 + d));
  const digitString = (ds) => ds.slice().reverse().map(digitChar).join('');
  // multiplicative order of p modulo b (b > 1, gcd(b, p) = 1)
  function ord(p, b) { if (b <= 1) return 1; let x = p % b, k = 1; while (x !== 1 % b) { x = (x * p) % b; k++; if (k > b) return NaN; } return k; }

  /* the tree of Z_p drawn as nested discs: the disc of level k holding residue r has radius q^k, and its p children sit
     on a circle inside it, in the direction 2 pi d / p for the next digit d (turned a quarter per level when p = 2) */
  function layout(p) {
    const s = Math.sin(PI / p), q = p === 2 ? 0.44 : (0.88 * s) / (1 + s), dl = 1 - q - 0.03, phi = p === 2 ? PI / 2 : 0, base = PI / 2;
    return { p, q, dl, phi, base, radius: (k) => Math.pow(q, k) };
  }
  const treeCache = {};
  function tree(p) {
    if (treeCache[p]) return treeCache[p];
    const K = DEPTH[p], Lt = layout(p), C = [[[0, 0]]];
    for (let k = 0; k < K; k++) {
      const pk = p ** k, R = Lt.radius(k), next = new Array(pk * p);
      for (let r = 0; r < pk; r++) for (let d = 0; d < p; d++) {
        const a = Lt.base + (TAU * d) / p + k * Lt.phi;
        next[r + d * pk] = [C[k][r][0] + Lt.dl * R * Math.cos(a), C[k][r][1] + Lt.dl * R * Math.sin(a)];
      }
      C.push(next);
    }
    return (treeCache[p] = { p, K, C, R: Lt.radius, q: Lt.q, dl: Lt.dl });
  }
  function nearestLeaf(Tr, x, y) {
    const lv = Tr.C[Tr.K]; let best = 0, bd = Infinity;
    for (let r = 0; r < lv.length; r++) { const d = (lv[r][0] - x) ** 2 + (lv[r][1] - y) ** 2; if (d < bd) { bd = d; best = r; } }
    return best;
  }
  // the three distances of a triangle and whether the two largest agree (the ultrametric inequality)
  function triangle(x, y, z, p) {
    const d = [absP(x - y, p), absP(y - z, p), absP(x - z, p)], s = d.slice().sort((a, b) => b - a);
    return { d, isosceles: s[0] === s[1] };
  }

  /* square roots of u modulo p (u a unit), ascending */
  function sqrtModP(u, p) { const out = []; for (let x = 1; x < p; x++) if (mod(x * x - u, p) === 0) out.push(x); return out; }
  /* lift a square root of a in Z_p digit by digit. Returns rows {k, x (mod p^k), digit, res = v_p(x^2 - u)} */
  function henselSqrt(a, p, N, branch = 0) {
    if (a === 0) return { ok: false, why: 'zero' };
    const v = vp(a, p);
    if (v % 2) return { ok: false, why: 'odd', v };
    const m = v / 2, u = a / p ** v, P = big(p), U = big(u);
    let x0, k0;
    if (p === 2) { if (mod(u, 8) !== 1) return { ok: false, why: 'mod8', v, m, u }; x0 = branch ? 3 : 1; k0 = 2; }
    else { const rts = sqrtModP(u, p); if (!rts.length) return { ok: false, why: 'qnr', v, m, u, rts }; x0 = rts[branch ? rts.length - 1 : 0]; k0 = 1; }
    const shift = p === 2 ? 2n : 1n;   // x mod p^k is fixed by x^2 = u mod p^(k+1) (mod 2^(k+2) when p = 2)
    let X = big(x0); const rows = [{ k: k0, x: X, digit: null, res: vp(X * X - U, p) }];
    for (let k = k0; k < N; k++) {
      const pk = P ** big(k), M = P ** (big(k) + shift);
      let t = 0n; for (; t < P; t++) if (bmod((X + t * pk) ** 2n - U, M) === 0n) break;
      X = X + t * pk;
      rows.push({ k: k + 1, x: X, digit: Number(t), res: vp(X * X - U, p) });
    }
    return { ok: true, v, m, u, x0, k0, rows, x: X, digits: digits(X, p, N) };
  }
  /* Newton's method x -> x - (x^2 - u)/(2x) in Z/p^M, and the number of digits each iterate shares with the root */
  function newtonSqrt(u, p, x0, steps, M = 80) {
    const P = big(p), PM = P ** big(M), U = big(u);
    const root = henselSqrt(u, p, M, 0), alt = root.ok ? bmod(-root.x, PM) : 0n;
    let x = big(x0); const it = [x];
    for (let n = 0; n < steps; n++) {
      if (p === 2) x = bmod(x - ((x * x - U) / 2n) * inv(x, PM), PM);
      else x = bmod(x - (x * x - U) * inv(2n * x, PM), PM);
      it.push(x);
    }
    if (!root.ok) return { it, correct: it.map(() => 0) };
    // compare with whichever of the two roots the start is near
    const target = vp(it[0] - root.x, p) >= vp(it[0] - alt, p) ? root.x : alt;
    return { it, correct: it.map((y) => Math.min(M - 2, vp(y - target, p))) };
  }

  /* p-adic expansion of num/den: r = p^v * (a/b) with p not dividing b; digits of a/b, preperiod and period */
  function expansion(num, den, p, N) {
    if (den === 0) den = 1;
    if (num === 0) return { zero: true, v: 0, a: 0, b: 1, digits: seq(N, () => 0), pre: 0, period: 1 };
    let a = num, b = den; const g = gcd(a, b); a /= g; b /= g; if (b < 0) { a = -a; b = -b; }
    let v = 0; while (b % p === 0) { b /= p; v--; }
    const ib = Number(inv(big(b), big(p))), seen = new Map(), d = [];
    let pre = -1, period = 0, A = a;
    for (let k = 0; k < 4000; k++) {
      if (pre < 0) { if (seen.has(A)) { pre = seen.get(A); period = k - pre; } else seen.set(A, k); }
      if (k >= N && pre >= 0) break;
      const dk = mod(A * ib, p); d.push(dk); A = (A - dk * b) / p;
    }
    return { zero: false, v, a, b, digits: d, pre, period };   // at least N digits, and at least pre + period
  }
  /* partial sums S_k = p^v sum_{i<k} d_i p^i; real and p-adic distance to r */
  function partial(E, p, k) {
    const P = big(p); let Tk = 0n;
    for (let i = 0; i < k; i++) Tk += big(E.digits[i]) * P ** big(i);
    const diff = Tk * big(E.b) - big(E.a);   // (S_k - r) = p^v diff / b
    const scale = Math.pow(p, E.v);
    const real = Math.abs(Number(diff) / E.b) * scale;
    const val = diff === 0n ? Infinity : vp(diff, p) + E.v;
    return { Tk, diff, real, val, padic: diff === 0n ? 0 : Math.pow(p, -val) };
  }
  function rationalOfDigits(E, p) {   // value of the expansion recomputed from its digits: preperiod plus geometric series
    // a/b = sum_{i<pre} d_i p^i + p^pre * (sum_{i<per} d_{pre+i} p^i) / (1 - p^per)
    const P = big(p); let n0 = 0n, n1 = 0n;
    for (let i = 0; i < E.pre; i++) n0 += big(E.digits[i]) * P ** big(i);
    for (let i = 0; i < E.period; i++) n1 += big(E.digits[E.pre + i]) * P ** big(i);
    const den = 1n - P ** big(E.period);
    return [n0 * den + P ** big(E.pre) * n1, den];
  }

  const M = { PRIMES, HPRIMES, DEPTH, vp, absP, digits, inv, ord, layout, tree, nearestLeaf, triangle, sqrtModP, henselSqrt, newtonSqrt, expansion, partial, rationalOfDigits, digitString };
  (window.LabModels = window.LabModels || {})['p-adic-numbers'] = M;

  const PT = ['hl', 'c1', 'c3'], KEYS = ['x', 'y', 'z'];
  const powTex = (p, e) => (e === Infinity ? '0' : e === 0 ? '1' : `${p}^{-${e}}`);

  /* ================= 1. the ultrametric tree of Z_p (3D) and its nested discs ================= */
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
  D['padic-ultrametric'] = {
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
      const p = PRIMES[clamp(Math.round(v.p), 0, 3)], Tr = tree(p), K = Tr.K, PK = p ** K;
      const pts = KEYS.map((k) => Math.round(v[k])), leaf = pts.map((n) => mod(n, PK));
      const vxy = vp(pts[0] - pts[1], p), vxz = vp(pts[0] - pts[2], p), vyz = vp(pts[1] - pts[2], p);
      const tri = triangle(pts[0], pts[1], pts[2], p);
      st.cur = { p, Tr, K, PK, pts, leaf, vxy };
      L.setText(st.cap1, T(tx`The tree of \(\mathbb Z_{${p}}\), ${K} levels deep. A node on level \(k\) is a residue class mod \(${p}^k\), that is a disc \(\{t:|t-c|_{${p}}\le ${p}^{-k}\}\), and its ${p} children are the classes mod \(${p}^{k+1}\) inside it, one per next digit. An integer runs down the tree reading its base-\(${p}\) digits from the last one; two integers travel together exactly as long as their digits agree, and the level where their paths part is \(v_{${p}}(x-y)\). The scale on the left gives the radius \(${p}^{-k}\) of the discs on each level. Drag the colored beads on the bottom row.`, tx`\(\mathbb Z_{${p}}\) の木を ${K} 段まで描いています。段 \(k\) の節点は \(${p}^k\) を法とする剰余類、つまり円板 \(\{t:|t-c|_{${p}}\le ${p}^{-k}\}\) で、その ${p} 個の子は、その中にある \(${p}^{k+1}\) を法とする類です。次の桁ごとに一つずつあります。整数は \(${p}\) 進表示の桁を末尾から読みながら木を下っていきます。二つの整数は桁が一致するあいだだけ同じ道を進み、道が分かれる段が \(v_{${p}}(x-y)\) です。左の目盛りは、各段の円板の半径 \(${p}^{-k}\) を表します。最下段の色つきの玉をドラッグしてください。`));
      L.setText(st.cap2, T(tx`The same tree seen from below: every disc holds ${p} smaller discs, down to the ${PK} classes mod \(${p}^{${K}}\). The orange disc is the smallest one containing both \(x\) and \(y\); its radius is \(|x-y|_{${p}}\), and it is centered on every one of its points.`, tx`同じ木を下から見た図です。どの円板も ${p} 個の小さな円板を含み、最後は \(${p}^{${K}}\) を法とする ${PK} 個の類になります。オレンジの円板は \(x\) と \(y\) をともに含む最小の円板で、半径は \(|x-y|_{${p}}\) です。この円板は、そのどの点を中心と見ても同じ円板です。`));

      /* nested discs: the whole of Z_p, and a magnified view of the smallest disc holding x, y and z */
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const kz = Math.min(vxy, vxz, vyz, K - 1), base = mod(pts[0], p ** kz), kc = Math.min(vxy, K), cxy = Tr.C[kc][mod(pts[0], p ** kc)];
      const discs = (host, k0, maxH, live) => {
        const c0 = Tr.C[k0][mod(base, p ** k0)], R0 = Tr.R(k0), pad = 1.06 * R0;
        const f = L.fig(host, { x: [c0[0] - pad, c0[0] + pad], y: [c0[1] - pad, c0[1] + pad], equal: true, axes: false, grid: false, maxH });
        const b0 = mod(base, p ** k0);
        f.circle(c0[0], c0[1], R0, { c: 'muted', w: 1.6 });
        for (let k = k0 + 1; k <= K; k++) {
          const n = p ** (k - k0), many = n > 130, w = Math.max(0.5, 1.6 - 0.32 * (k - k0));
          for (let j = 0; j < n; j++) {
            const c = Tr.C[k][b0 + j * p ** k0];
            if (k === K && many) f.dot(c[0], c[1], { c: 'muted', r: 1.4, op: 0.8 });
            else f.circle(c[0], c[1], Tr.R(k), { c: 'muted', w, op: k === K ? 0.6 : 0.85, layer: 'under' });
          }
        }
        if (kc >= k0) f.circle(cxy[0], cxy[1], Tr.R(kc), { c: 'c2', w: 2.6, fill: 'c2', fo: 0.14 });
        if (!live && kz > 0) { const cz = Tr.C[kz][base]; f.circle(cz[0], cz[1], Tr.R(kz) * 1.08, { c: 'ink', w: 1.4, dash: '4 3' }); }
        pts.forEach((nn, j) => {
          const c = Tr.C[K][leaf[j]];
          if (live) f.handle(c[0], c[1], { c: PT[j], r: 7, label: KEYS[j], onDrag: (X, Y) => ctx.set(KEYS[j], nearestLeaf(Tr, X, Y)) });
          else f.dot(c[0], c[1], { c: PT[j], r: kz > 0 ? 3.6 : 5 });
        });
        return f;
      };
      if (kz > 0) {
        discs(st.g2, 0, 250, false);
        L.setText(st.cap3, T(tx`Magnified: the disc \(${base}+${p}^{${kz}}\mathbb Z_{${p}}\) of radius \(${p}^{-${kz}}\) (dashed above), the smallest one holding all three points. It looks exactly like the whole picture: every disc of \(\mathbb Z_{${p}}\) is a scaled copy of \(\mathbb Z_{${p}}\).`, tx`拡大図：3 点すべてを含む最小の円板 \(${base}+${p}^{${kz}}\mathbb Z_{${p}}\)（半径 \(${p}^{-${kz}}\)、上の図の破線）です。全体の図とまったく同じに見えます。\(\mathbb Z_{${p}}\) のどの円板も \(\mathbb Z_{${p}}\) を縮小した写しです。`));
        discs(st.g3, kz, 300, true);
      } else {
        L.setText(st.cap3, '');
        discs(st.g2, 0, 470, true);
      }
      st.leg.replaceChildren();
      L.legend(st.leg, [
        { c: 'hl', kind: 'dot', label: tx`\(x=${pts[0]}\)` }, { c: 'c1', kind: 'dot', label: tx`\(y=${pts[1]}\)` }, { c: 'c3', kind: 'dot', label: tx`\(z=${pts[2]}\)` },
        { c: 'c2', kind: 'fill', label: T(tx`smallest disc holding \(x\) and \(y\)`, tx`\(x\) と \(y\) を含む最小の円板`) },
      ]);
      const dg = (n) => tx`\(\dots${digitString(digits(n, p, K + 1))}_{(${p})}\)`;
      ctx.readout([
        { k: T(tx`last digits of \(x\), \(y\), \(z\)`, tx`\(x\)、\(y\)、\(z\) の末尾の桁`), v: `${dg(pts[0])}, ${dg(pts[1])}, ${dg(pts[2])}` },
        { k: tx`\(v_{${p}}(x-y)\)`, v: vxy === Infinity ? '∞' : String(vxy) },
        { k: tx`\(|x-y|_{${p}}\)`, v: tx`\(${powTex(p, vxy)}\)`, tone: 'key' },
        { k: tx`\(|y-z|_{${p}},\ |x-z|_{${p}}\)`, v: tx`\(${powTex(p, vyz)},\ ${powTex(p, vxz)}\)` },
        { k: T('two largest sides equal', '長い 2 辺が等しい'), v: tri.isosceles ? T('yes', 'はい') : T('no', 'いいえ'), tone: tri.isosceles ? 'good' : 'warn' },
      ], vxy >= K && vxy !== Infinity
        ? T(tx`\(x\) and \(y\) agree in their last ${K} digits, so they share a leaf here; they part at level ${vxy}, below the bottom of the drawing.`, tx`\(x\) と \(y\) は末尾 ${K} 桁が一致するので、ここでは同じ葉に入ります。分かれるのは段 ${vxy} で、図の最下段より下です。`)
        : T(tx`Every triangle is isosceles: \(|x-z|_{${p}}\le\max(|x-y|_{${p}},|y-z|_{${p}})\), with equality whenever the two on the right differ.`, tx`どの三角形も二等辺三角形です。\(|x-z|_{${p}}\le\max(|x-y|_{${p}},|y-z|_{${p}})\) が成り立ち、右辺の二つが異なれば等号になります。`));

      const W = 1.4, Z0 = 1.45, H = 2.9, perp = [0.78, 0.63], RX = -W * 1.5, RY = W * 0.55;
      // level heights: the drop below level k is proportional to sqrt(q^k), so every subtree is a similar, narrower cone
      const drops = seq(K, (i) => Math.sqrt(Tr.R(i))), dsum = drops.reduce((a, b) => a + b, 0), ZL = [Z0];
      for (let i = 0; i < K; i++) ZL.push(ZL[i] - (H * drops[i]) / dsum);
      const P3 = (k, r, j = 1) => { const c = Tr.C[k][r], o = 0.05 * Math.sqrt(Tr.R(k)) * (j - 1); return [W * c[0] + o * perp[0], W * c[1] + o * perp[1], ZL[k]]; };
      st.P3 = P3;
      const pathPts = (n, j) => {
        const out = [];
        for (let k = 0; k < K; k++) {
          const a = P3(k, mod(n, p ** k), j), b = P3(k + 1, mod(n, p ** (k + 1)), j);
          for (let s = 0; s < 6; s++) out.push([a[0] + ((b[0] - a[0]) * s) / 6, a[1] + ((b[1] - a[1]) * s) / 6, a[2] + ((b[2] - a[2]) * s) / 6]);
        }
        out.push(P3(K, mod(n, PK), j)); return out;
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.92, maxH: 540, ...fitView([...seq(12, (i) => [W * Math.cos(i * Math.PI / 6), W * Math.sin(i * Math.PI / 6), Z0 - H]), [0, 0, Z0 + 0.12], [RX - 0.42, RY, Z0], [RX - 0.3, RY, Z0 - H], [0.4, -1.1, Z0 - H - 0.34]], [0.63, -0.78, 0.2], 24, 0.92, 0.9), fov: 24,
        label: T('3D tree of the p-adic integers with three highlighted paths. Drag to rotate.', '3 本の道を強調した p 進整数の 3D の木。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S = S;
          S.floor({ size: 2.2, n: 11, z: -1.6 });
          st.ruler = S.lines([], { c: 'muted', opacity: 0.9, w: 1.4 });
          st.edges = S.lines([], { c: 'muted', opacity: 0.55, w: 1.2 });
          st.nodes = S.points(seq(400, () => [0, 0, 0]), { c: 'muted', r: 0.02, max: 400, rough: 0.4 });
          st.tubes = PT.map((c) => S.tube([[0, 0, 0], [0, 0, 0.001]], { c, r: 0.02, glow: c === 'hl' ? 0.25 : 0 }));
          st.split = S.sphere([0, 0, 0], 0.055, { c: 'c2' });
          st.splitLab = S.label('', [0, 0, 0], { c: 'c2', align: 'middle', to: [0, 0, 0] }); st.leafLab = KEYS.map((key, j) => S.label(tx`\(${key}\)`, [0, 0, 0], { c: PT[j], align: 'middle', dy: 8, to: [0, 0, 0] }));
          st.lev = seq(6, () => S.label('', [0, 0, 0], { small: true, c: 'muted', align: 'end', dy: 8 }));
          st.hd = KEYS.map((key, j) => S.handle([0, 0, -1.45], {
            c: PT[j], r: 0.05, plane: [[0, 0, 1], [0, 0, -1.45]],
            onDrag: (q) => { const c = st.cur, r = nearestLeaf(c.Tr, q.x / W, q.y / W); ctx.set(key, r); return st.P3(c.K, r, j); },
          }));
        },
        update(S) {
          const c = st.cur, segs = [], nodes = [], radii = [];
          for (let k = 0; k <= c.K; k++) for (let r = 0; r < c.p ** k; r++) {
            nodes.push(P3(k, r)); radii.push(k === c.K ? 0.024 : 0.032 - 0.003 * k);
            if (k < c.K) for (let d = 0; d < c.p; d++) segs.push([P3(k, r), P3(k + 1, r + d * c.p ** k)]);
          }
          st.edges.update(segs); st.nodes.update(nodes, undefined, radii);
          const along = c.leaf.map((r, j) => { const q = P3(c.K, r, j); return q[0] * perp[0] + q[1] * perp[1]; }), slot = along.map((s, j) => along.filter((t, i) => t < s || (t === s && i < j)).length - 1);   // letters in the order of their beads
          c.pts.forEach((n, j) => { st.tubes[j].update(pathPts(n, j)); const q = P3(c.K, c.leaf[j], j); st.hd[j].at(q); st.leafLab[j].point([q[0], q[1], q[2] - 0.04]).set([q[0] + 0.3 * slot[j] * perp[0], q[1] + 0.3 * slot[j] * perp[1], q[2] - 0.3]); });
          const ks = Math.min(c.vxy, c.K), sp = P3(ks, mod(c.pts[0], c.p ** ks));
          st.split.at(sp); st.splitLab.point(sp).set([1.02 * perp[0], 1.02 * perp[1], Math.min(Z0 - 0.3, sp[2] + 1.3)], tx`\(|x-y|_{${c.p}}=${powTex(c.p, c.vxy)}\)`);
          st.lev.forEach((lb, k) => { const on = k <= 2 || k === c.K; lb.show(on); if (on) lb.set([RX - 0.05, RY, ZL[k]], tx`\(${powTex(c.p, k)}\)`); });
          const rs = [[[RX, RY, Z0], [RX, RY, Z0 - H]]]; for (let k = 0; k <= c.K; k++) { const z = ZL[k]; rs.push([[RX - 0.06, RY, z], [RX + 0.06, RY, z]]); }
          st.ruler.update(rs);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          // the tree drawn flat: level k at height -k, a node at the digit-reversed position sum d_i p^(-i-1)
          const X = (k, r) => { const d = digits(r, p, k); let s = 0; for (let i = 0; i < k; i++) s += d[i] * p ** (-i - 1); return s + 0.5 * p ** -k; };
          const g = L.fig(st.v3, { x: [-0.04, 1.04], y: [-K - 0.4, 0.4], aspect: 0.8, axes: false, grid: false, maxH: 420 });
          for (let k = 0; k < K; k++) for (let r = 0; r < p ** k; r++) for (let d = 0; d < p; d++) g.seg([X(k, r), -k], [X(k + 1, r + d * p ** k), -k - 1], { c: 'muted', w: 0.8, op: 0.7 });
          pts.forEach((n, j) => { const line = seq(K + 1, (k) => [X(k, mod(n, p ** k)) + (j - 1) * 0.006 * Math.sqrt(p ** -k), -k]); g.line(line, { c: PT[j], w: 2.6 - 0.5 * j }); g.dot(line[K][0], -K, { c: PT[j], r: 5 }); });
        },
      });
    },
  };

  /* ================= 2. Hensel lifting of a square root, digit by digit, and Newton's doubling ================= */
  D['padic-hensel'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const p = HPRIMES[clamp(Math.round(v.p), 0, 5)], a = Math.round(v.a), br = Math.round(v.root), N = clamp(Math.round(v.n), 2, 12);
      const H = henselSqrt(a, p, N, br);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), box1 = L.h('div', '', c1);
      const unitTex = H.ok && H.m > 0 ? tx` Here \(a=${p}^{${2 * H.m}}\cdot${H.u}\), so the ladder lifts \(\sqrt{${H.u}}\) and the root of \(a\) is \(${p}^{${H.m}}\) times it.` : '';
      const unitTexJ = H.ok && H.m > 0 ? tx`ここでは \(a=${p}^{${2 * H.m}}\cdot${H.u}\) なので、はしごは \(\sqrt{${H.u}}\) を持ち上げ、\(a\) の根はその \(${p}^{${H.m}}\) 倍です。` : '';
      L.setText(cap1, T(tx`Solving \(x^2\equiv a\) modulo \(${p},\ ${p}^2,\ ${p}^3,\dots\). Each row is the solution mod \(${p}^k\) written in base ${p}${p > 10 ? ' (A = 10, B = 11, C = 12)' : ''}; going down a row keeps every digit already found and adds one new one (gold), because the step \(x\mapsto x+t\,${p}^k\) only touches digit \(k\). The right column is \(v_{${p}}(x_k^2-a)\), at least \(k\) on row \(k\).${unitTex}`, tx`\(x^2\equiv a\) を \(${p},\ ${p}^2,\ ${p}^3,\dots\) を法として解いていきます。各行は \(${p}^k\) を法とする解を ${p} 進法で書いたもの${p > 10 ? '（A = 10、B = 11、C = 12）' : ''}です。一行下がるとき、すでに求めた桁はすべてそのまま残り、新しい桁（金色）が一つ加わります。\(x\mapsto x+t\,${p}^k\) という一歩は第 \(k\) 桁にしか触れないからです。右の列は \(v_{${p}}(x_k^2-a)\) で、行 \(k\) では \(k\) 以上になります。${unitTexJ}`));
      const cap2 = L.h('p', 'lab-cap', c2), box2 = L.h('div', '', c2), cap3 = L.h('p', 'lab-cap', c2), box3 = L.h('div', '', c2);

      /* squares strip: residues mod p (mod 8 when p = 2) */
      const m8 = p === 2 ? 8 : p, uu = H.u ?? a / p ** (vp(a, p) === Infinity ? 0 : vp(a, p)), res = mod(H.ok || H.why === 'qnr' || H.why === 'mod8' ? uu : a, m8);
      L.setText(cap3, p === 2
        ? T(tx`Odd squares mod 8 (teal). An odd \(u\) is a square in \(\mathbb Z_2\) exactly when \(u\equiv1\pmod 8\); the gold frame is \(u\bmod 8\).`, tx`8 を法とする奇数の平方（青緑）です。奇数 \(u\) が \(\mathbb Z_2\) で平方数になるのは、ちょうど \(u\equiv1\pmod 8\) のときです。金色の枠は \(u\bmod 8\) です。`)
        : T(tx`Nonzero squares mod ${p} (teal). A unit \(u\) has a square root in \(\mathbb Z_{${p}}\) exactly when \(u\bmod ${p}\) is one of them; the gold frame is \(u\bmod ${p}\).`, tx`${p} を法とする 0 でない平方（青緑）です。単数 \(u\) が \(\mathbb Z_{${p}}\) に平方根をもつのは、ちょうど \(u\bmod ${p}\) がこのどれかであるときです。金色の枠は \(u\bmod ${p}\) です。`));
      const sq = new Set(); for (let x = 1; x < m8; x++) if (p !== 2 || x % 2) sq.add(mod(x * x, m8));
      const fs = L.fig(box3, { x: [-0.6, m8 - 0.4], y: [-0.75, 0.75], equal: true, axes: false, grid: false, maxH: 90 });
      for (let r = 0; r < m8; r++) {
        const isSq = sq.has(r);
        fs.rect(r - 0.42, -0.42, 0.84, 0.84, { c: isSq ? 'c3' : 'muted', fill: isSq ? 'c3' : 'plate', fo: isSq ? 0.3 : 1, w: 1, rx: 3 });
        fs.text(r, -0.16, String(r), { c: 'ink' });
      }
      if (vp(a, p) !== Infinity) fs.rect(res - 0.5, -0.5, 1, 1, { c: 'hl', fill: false, w: 3, rx: 4 });

      if (!H.ok) {
        const msg = {
          zero: [tx`\(a=0\): the only root is \(0\).`, tx`\(a=0\) の根は \(0\) だけです。`],
          odd: [tx`\(v_{${p}}(a)=${H.v}\) is odd, so \(a\) is not a square in \(\mathbb Q_{${p}}\): a square has even valuation.`, tx`\(v_{${p}}(a)=${H.v}\) は奇数なので、\(a\) は \(\mathbb Q_{${p}}\) で平方数ではありません。平方数の付値は偶数です。`],
          qnr: [tx`\(${H.u}\equiv${mod(H.u, p)}\pmod{${p}}\) is not a square mod ${p}, so there is nothing to lift: no solution already mod \(${p}\).`, tx`\(${H.u}\equiv${mod(H.u, p)}\pmod{${p}}\) は ${p} を法として平方ではないので、持ち上げるものがありません。\(${p}\) を法とした段階で解がありません。`],
          mod8: [tx`\(${H.u}\equiv${mod(H.u, 8)}\pmod 8\). Every odd square is \(1\bmod 8\), so there is no root: Hensel's lemma needs more than one digit when \(p=2\), since \(f'(x)=2x\) is never a unit.`, tx`\(${H.u}\equiv${mod(H.u, 8)}\pmod 8\) です。奇数の平方はどれも 8 を法として 1 なので、根はありません。\(p=2\) では \(f'(x)=2x\) が単数にならないので、ヘンゼルの補題には 1 桁より多くの情報が必要です。`],
        }[H.why];
        const fz = L.fig(box1, { x: [0, 10], y: [0, 3], axes: false, grid: false, aspect: 0.3, maxH: 160 });
        fz.text(5, 1.5, T(tx`\(x^2\equiv ${a}\pmod{${p}}\)`, tx`\(x^2\equiv ${a}\pmod{${p}}\)`), { c: 'c2' });
        L.setText(cap2, T(msg[0], msg[1]));
        ctx.readout([{ k: tx`\(v_{${p}}(a)\)`, v: H.v === undefined ? '∞' : String(H.v) }, { k: T('square root in', '平方根の存在'), v: tx`\(\sqrt{${a}}\notin\mathbb Q_{${p}}\)`, tone: 'warn' }], T(msg[0], msg[1]));
        return;
      }

      /* the digit ladder */
      const rows = H.rows, k0 = H.k0;
      const fl = L.fig(box1, { x: [-N - 2.6, 2.4], y: [-N - 0.6, 1.1], equal: true, axes: false, grid: false, maxH: 460 });
      for (let i = 0; i < N; i++) fl.text(-i, 0.3, String(i), { c: 'muted', small: true, layer: 'main' });
      fl.text(-N - 1.5, 0.3, 'k', { c: 'muted', small: true, math: true, layer: 'main' });
      fl.text(1.5, 0.3, tx`\(v_{${p}}\)`, { c: 'muted', small: true, layer: 'main' });
      const drawRow = (R, fresh) => {
        const y = -R.k + 0.15, ds = digits(R.x, p, R.k);
        fl.text(-N - 1.5, y - 0.16, String(R.k), { c: 'muted', layer: 'over' });
        for (let i = 0; i < R.k; i++) {
          const isNew = fresh && (R.digit === null ? true : i === R.k - 1);
          fl.rect(-i - 0.42, y - 0.42, 0.84, 0.84, { c: isNew ? 'hl' : 'c1', fill: isNew ? 'hl' : 'c1', fo: isNew ? 0.45 : 0.14, w: 1, rx: 3, layer: 'over' });
          fl.text(-i, y - 0.16, digitChar(ds[i]), { c: 'ink', layer: 'over' });
        }
        fl.text(1.5, y - 0.16, String(R.res === Infinity ? '∞' : R.res), { c: R.res >= R.k ? 'c3' : 'c2', layer: 'over' });
      };
      ctx.state.anim = L.animator(c1, (dt, t, lab) => {
        const shown = clamp(Math.floor(t / 0.7) + 1, 1, rows.length);
        fl.clear('over');
        for (let j = 0; j < shown; j++) drawRow(rows[j], j === shown - 1 || j === 0 && shown === 1);
        L.setText(lab, T(tx`mod \(${p}^{${rows[shown - 1].k}}\)`, tx`\(${p}^{${rows[shown - 1].k}}\) を法として`));
        return shown < rows.length;
      }, { initialT: 1e3, once: true, playLabel: T('Lift digit by digit', '1 桁ずつ持ち上げる') });

      /* Newton against digit by digit */
      const steps = 5, Nw = newtonSqrt(H.u, p, H.x0, steps), Hd = henselSqrt(H.u, p, 40, br);
      const dig = seq(steps + 1, (n) => Math.min(40, vp(Hd.rows[n].x - Hd.x, p)));
      L.setText(cap2, T(tx`Correct digits after \(n\) steps. Digit by digit gains one per step; Newton's step \(x_{n+1}=x_n-\frac{x_n^2-a}{2x_n}\), computed in \(\mathbb Z_{${p}}\), ${p === 2 ? tx`turns \(e\) correct digits into \(2e-1\)` : 'doubles them'}, exactly as Newton's method does over the reals.`, tx`\(n\) 歩後に正しい桁の数です。1 桁ずつの方法では 1 歩ごとに 1 桁増えます。\(\mathbb Z_{${p}}\) の中で計算したニュートン法の一歩 \(x_{n+1}=x_n-\frac{x_n^2-a}{2x_n}\) は${p === 2 ? tx`、正しい桁数 \(e\) を \(2e-1\) にします` : '、正しい桁数を 2 倍にします'}。実数でのニュートン法とまったく同じです。`));
      const top = Math.max(...Nw.correct) + 3;
      const g = L.fig(box2, { x: [-0.3, steps + 0.3], y: [0, top], aspect: 0.62, maxH: 260, xlabel: T(tx`step \(n\)`, tx`歩数 \(n\)`), ylabel: T('correct digits', '正しい桁数'), ticksX: seq(steps + 1, (i) => [i, String(i)]) });
      g.line(dig.map((d, n) => [n, d]), { c: 'c1', w: 2.2 }); dig.forEach((d, n) => g.dot(n, d, { c: 'c1', r: 4 }));
      g.line(Nw.correct.map((d, n) => [n, d]), { c: 'c2', w: 2.2 }); Nw.correct.forEach((d, n) => g.dot(n, d, { c: 'c2', r: 4.5 }));
      g.text(steps, Nw.correct[steps], String(Nw.correct[steps]), { c: 'c2', dx: -14, dy: -2 });
      L.legend(ctx.host, [{ c: 'c1', label: T('digit by digit', '1 桁ずつ') }, { c: 'c2', label: T("Newton's method", 'ニュートン法') }, { c: 'hl', kind: 'fill', label: T('the digit found on this row', 'その行で求めた桁') }]);
      const rootDigits = seq(H.m, () => 0).concat(H.digits).slice(0, N);
      const xN = H.x, shown = xN < 10n ** 15n ? xN.toString() : '';
      ctx.readout([
        { k: T(tx`\(\sqrt{${a}}\) in \(\mathbb Z_{${p}}\)`, tx`\(\mathbb Z_{${p}}\) での \(\sqrt{${a}}\)`), v: tx`\(\dots${digitString(rootDigits)}_{(${p})}\)`, tone: 'key' },
        ...(shown ? [{ k: T(tx`\(x\bmod ${p}^{${N}}\) (for \(\sqrt u\))`, tx`\(x\bmod ${p}^{${N}}\)（\(\sqrt u\) について）`), v: shown }] : []),
        { k: tx`\(v_{${p}}(x^2-u)\)`, v: String(rows[rows.length - 1].res), tone: 'good' },
        { k: T(tx`the other root`, tx`もう一つの根`), v: tx`\(-x=\dots${digitString(digits(-xN, p, N))}_{(${p})}\)` },
        { k: T('Newton, correct digits after 5 steps', 'ニュートン法、5 歩後の正しい桁数'), v: String(Nw.correct[steps]) },
      ], p === 2
        ? T(tx`For \(p=2\) the derivative \(2x\) is never a unit, so a root mod 2 does not decide the 2-adic root: the lift starts from a root mod 4 of \(u\equiv1\pmod8\), and each further digit is fixed by working one power of 2 higher.`, tx`\(p=2\) では導関数 \(2x\) が決して単数にならないので、2 を法とする根だけでは 2 進の根は決まりません。\(u\equiv1\pmod8\) の 4 を法とする根から始め、その先の各桁は 2 のべきを一つ余分にとって決めます。`)
        : T(tx`At each step \(t\equiv-\frac{(x_k^2-u)/${p}^k}{2x_k}\pmod{${p}}\) has exactly one solution because \(f'(x_k)=2x_k\) is a unit: that is Hensel's lemma.`, tx`各段で \(t\equiv-\frac{(x_k^2-u)/${p}^k}{2x_k}\pmod{${p}}\) の解がちょうど一つあるのは、\(f'(x_k)=2x_k\) が単数だからです。これがヘンゼルの補題です。`));
    },
  };

  /* ================= 3. expansions of rationals: one series, two absolute values ================= */
  const KMAX = 20;
  D['padic-expansions'] = {
    render(ctx, v) {
      const p = PRIMES[clamp(Math.round(v.p), 0, 3)], num = Math.round(v.num), den = Math.max(1, Math.round(v.den)), k = clamp(Math.round(v.k), 1, KMAX);
      const E = expansion(num, den, p, KMAX + 4), NS = (ctx.host.clientWidth || 900) < 560 ? 10 : 16;
      const g0 = gcd(num, den) || 1, rn = num / g0, rd = den / g0;
      const rTex = rd === 1 ? String(rn) : tx`${rn < 0 ? '-' : ''}\tfrac{${Math.abs(rn)}}{${rd}}`;
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The ${p}-adic digits of \(r=${rTex}\), lowest on the right${E.v < 0 ? ', with the point after the digit of \\(p^{0}\\)' : ''}. Teal blocks are the repeating part, alternately shaded so each period stands out; gold frames mark the \(k=${k}\) digits in the partial sum \(S_k\).`, tx`\(r=${rTex}\) の ${p} 進の桁で、右端がいちばん下の桁です${E.v < 0 ? '。\\(p^{0}\\) の桁の後ろに小数点があります' : ''}。青緑のブロックがくり返し部分で、周期ごとに濃淡を交互にしています。金色の枠は部分和 \(S_k\) に入る \(k=${k}\) 個の桁です。`));
      /* digit strip: digit i of a/b sits at position i + v */
      const fd = L.fig(ctx.host, { x: [-NS - 1.2, 1.2], y: [-0.9, 1.2], equal: true, axes: false, grid: false, maxH: 120 });
      fd.text(-NS - 0.55, -0.15, '…', { c: 'muted' });
      for (let i = 0; i < NS; i++) {
        const X = -i, pos = i + E.v, inPer = !E.zero && i >= E.pre, blk = inPer ? Math.floor((i - E.pre) / E.period) % 2 : 0;
        fd.rect(X - 0.44, -0.44, 0.88, 0.88, { c: inPer ? 'c3' : 'muted', fill: inPer ? 'c3' : 'plate', fo: inPer ? (blk ? 0.38 : 0.16) : 1, w: 1, rx: 3 });
        fd.text(X, -0.17, digitChar(E.digits[i]), { c: 'ink' });
        if (i < k) fd.rect(X - 0.5, -0.5, 1, 1, { c: 'hl', fill: false, w: 2.6, rx: 4 });
        if (i % 2 === 0 || NS < 12) fd.text(X, 0.72, String(pos), { c: 'muted', small: true });
        if (pos === 0 && E.v < 0) fd.dot(X + 0.5, -0.42, { c: 'ink', r: 3 });
      }

      /* the two distances */
      const P = seq(KMAX, (j) => partial(E, p, j + 1)), cur = P[k - 1];
      const lr = P.map((q) => (q.real > 0 ? Math.log10(q.real) : null)), lp = P.map((q) => (q.padic > 0 ? Math.log10(q.padic) : null));
      const finite = [...lr, ...lp].filter((x) => x !== null);
      const Y = Math.max(3, Math.ceil(Math.max(...finite.map(Math.abs), 1)) + 1);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Real distance \(|S_k-r|\), which grows like \(${p}^k\): in the ordinary sense the partial sums run off to infinity.`, tx`実数の距離 \(|S_k-r|\) は \(${p}^k\) のように大きくなります。普通の意味では、部分和は無限大へ逃げていきます。`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`${p}-adic distance \(|S_k-r|_{${p}}\le ${p}^{-k${E.v ? (E.v < 0 ? `+${-E.v}` : `-${E.v}`) : ''}}\): the same partial sums close in on \(r\). Drag the gold point in either plot.`, tx`${p} 進の距離 \(|S_k-r|_{${p}}\le ${p}^{-k${E.v ? (E.v < 0 ? `+${-E.v}` : `-${E.v}`) : ''}}\) です。同じ部分和が \(r\) に近づいていきます。どちらの図の金色の点もドラッグできます。`));
      const tstep = Y > 12 ? 5 : Y > 6 ? 2 : 1, ticks = []; for (let t = Math.ceil(-Y / tstep) * tstep; t <= Y; t += tstep) ticks.push([t, String(t).replace('-', '−')]);
      const plot = (host, ls, c, ylabel, ref) => {
        const f = L.fig(host, { x: [0, KMAX + 1], y: [-Y, Y], aspect: 0.78, maxH: 330, xlabel: T(tx`terms \(k\)`, tx`項の数 \(k\)`), ylabel, ticksY: ticks });
        f.hline(0, { c: 'muted' });
        f.line(L.sample(1, KMAX, 2, (x) => [x, ref(x)]), { c: 'muted', dash: '5 4', w: 1.3 });
        const pts = []; ls.forEach((y, j) => { if (y !== null) pts.push([j + 1, y]); });
        if (pts.length > 1) f.line(pts, { c, w: 2.2 });
        pts.forEach(([x, y]) => f.dot(x, y, { c, r: 3.2 }));
        const hy = ls[k - 1] === null ? -Y + 0.4 : clamp(ls[k - 1], -Y, Y);
        f.vline(k, { c: 'hl', w: 1.2 });
        f.handle(k, hy, { c: 'hl', axis: 'x', bounds: [1, KMAX, -Y, Y], label: T('number of terms', '項の数'), onDrag: (x) => ctx.set('k', clamp(Math.round(x), 1, KMAX)) });
        if (ls[k - 1] === null) f.text(k, -Y + 1.2, T('exact', '一致'), { c: 'hl', small: true });
        return f;
      };
      const l10 = Math.log10(p);
      plot(c1, lr, 'c1', tx`\(\log_{10}|S_k-r|\)`, (x) => (x + E.v) * l10);
      plot(c2, lp, 'c2', tx`\(\log_{10}|S_k-r|_{${p}}\)`, (x) => -(x + E.v) * l10);
      L.legend(ctx.host, [{ c: 'c1', label: T('real absolute value', '実数の絶対値') }, { c: 'c2', label: T(tx`\(${p}\)-adic absolute value`, tx`\(${p}\) 進絶対値`) }, { c: 'muted', dash: true, label: tx`\(\pm\log_{10}${p}^{\,k}\)` }, { c: 'c3', kind: 'fill', label: T('repeating block', 'くり返しのブロック') }]);

      const u = E.zero ? 0 : E.a / E.b, pure = !E.zero && E.pre === 0, Sk = E.v < 0 ? tx`\tfrac{${cur.Tk}}{${p}^{${-E.v}}}` : E.v > 0 ? `${cur.Tk * big(p) ** big(E.v)}` : `${cur.Tk}`;
      const per = E.zero ? '' : digitString(E.digits.slice(E.pre, E.pre + E.period)), preS = E.zero ? '0' : digitString(E.digits.slice(0, E.pre));
      ctx.readout([
        { k: T('expansion', '展開'), v: E.zero ? tx`\(0\)` : tx`\(\overline{${per}}${preS}${E.v < 0 ? '' : ''}_{(${p})}${E.v ? tx`\times ${p}^{${E.v}}` : ''}\)`, tone: 'key' },
        { k: T('preperiod, period', '前周期、周期'), v: E.zero ? '0, 1' : `${E.pre}, ${E.period}` + (E.b > 1 ? T(tx` \(=\operatorname{ord}_{${E.b}}${p}\)`, tx` \(=\operatorname{ord}_{${E.b}}${p}\)`) : '') },
        { k: tx`\(S_{${k}}\)`, v: tx`\(${Sk}\)` },
        { k: tx`\(|S_{${k}}-r|\)`, v: cur.real === 0 ? '0' : fmt(cur.real, 4) },
        { k: tx`\(|S_{${k}}-r|_{${p}}\)`, v: tx`\(${powTex(p, cur.val)}\)`, tone: 'good' },
      ], E.zero ? T('Every digit of 0 is 0.', '0 の桁はすべて 0 です。') : pure
        ? T(tx`The digits repeat from the start. For a rational in \(\mathbb Z_{${p}}\) that happens exactly when \(-1\le ${E.v ? 'u' : 'r'}\le0\)${E.v ? tx` (here \(u=r/${p}^{${E.v}}=${fmt(u, 4)}\))` : ''}.`, tx`桁は最初からくり返しています。\(\mathbb Z_{${p}}\) の有理数でこうなるのは、ちょうど \(-1\le ${E.v ? 'u' : 'r'}\le0\) のときです${E.v ? tx`（ここでは \(u=r/${p}^{${E.v}}=${fmt(u, 4)}\)）` : ''}。`)
        : E.period === 1 && E.digits[E.pre] === 0 ? T(tx`The expansion stops: \(r\) is a non-negative integer, so \(S_k=r\) as soon as \(k\ge${E.pre}\) and both distances vanish.`, tx`展開は有限で終わります。\(r\) は 0 以上の整数なので、\(k\ge${E.pre}\) になると \(S_k=r\) となり、二つの距離はどちらも 0 になります。`)
        : T(tx`After ${E.pre} digit${E.pre > 1 ? 's' : ''} the numerators fall into \([-b,0]\) and repeat, so the tail is a geometric series \(c/(1-${p}^{${E.period}})\). It converges in \(\mathbb Q_{${p}}\) because \(|${p}^{${E.period}}|_{${p}}<1\).`, tx`${E.pre} 桁の後、分子は \([-b,0]\) に入ってくり返すので、残りは等比級数 \(c/(1-${p}^{${E.period}})\) になります。\(|${p}^{${E.period}}|_{${p}}<1\) なので、これは \(\mathbb Q_{${p}}\) で収束します。`));
    },
  };
})();
