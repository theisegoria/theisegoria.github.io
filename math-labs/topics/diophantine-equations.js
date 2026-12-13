'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  // integers with thin spaces in groups of three, for TeX
  const big = (x) => { const s = String(x), neg = s[0] === '-', u = neg ? s.slice(1) : s; return (neg ? '-' : '') + (u.length > 4 ? u.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : u); };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

  /* ---------------- models (no DOM) ----------------
   * 1. Rational points on the circle. The line through (-1, 0) with slope t meets x^2 + y^2 = 1 again at
   *    P(t) = ((1 - t^2)/(1 + t^2), 2t/(1 + t^2)); t = m/n gives the triple (n^2 - m^2, 2mn, n^2 + m^2), divided by its gcd
   *    (1, or 2 when m and n are both odd). Primitive triples with a odd form one ternary tree under the Berggren matrices,
   *    which preserve a^2 + b^2 - c^2; the parent of (a, b, c) is (|a + 2b - 2c|, |2a + b - 2c|, 3c - 2a - 2b), which has a
   *    smaller hypotenuse, so every primitive triple descends to (3, 4, 5).
   * 2. Pell's equation x^2 - d y^2 = 1. The continued fraction of sqrt d is periodic, [a0; a1, ..., ar] with ar = 2 a0; the
   *    convergent p_{r-1}/q_{r-1} has norm (-1)^r. The fundamental unit eps = x1 + y1 sqrt d generates every solution.
   *    The elements alpha = p + q sqrt d > 0 of norm |N| <= K, plotted at (log alpha, N), repeat with period log eps,
   *    because multiplying by eps preserves the norm.
   * 3. Markov triples x^2 + y^2 + z^2 = 3xyz. Fixing two coordinates, the third is a root of T^2 - 3xy T + x^2 + y^2,
   *    and the other root 3xy - z = (x^2 + y^2)/z is again a positive integer (Vieta jumping). Jumping the largest coordinate
   *    lowers it, except at (1, 1, 1), so every triple descends to (1, 1, 1); read upward, this is the Markov tree.
   */
  /* ---- 1 ---- */
  const MMAX = 12, R0 = 2.2;
  const ptOnCircle = (t) => [(1 - t * t) / (1 + t * t), (2 * t) / (1 + t * t)];
  const slopeOf = (x, y) => y / (x + 1);
  function tripleMN(m, n) { const a = n * n - m * m, b = 2 * m * n, c = n * n + m * m, g = gcd(gcd(a, b), c) || 1; return [a / g, b / g, c / g]; }
  const BERG = { A: [[1, -2, 2], [2, -1, 2], [2, -2, 3]], B: [[1, 2, 2], [2, 1, 2], [2, 2, 3]], C: [[-1, 2, 2], [-2, 1, 2], [-2, 2, 3]] };
  const mul3 = (M, v) => M.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const lorentz = (v) => v[0] * v[0] + v[1] * v[1] - v[2] * v[2];
  // parent of a positive primitive triple with a odd, other than (3, 4, 5), and the Berggren matrix that leads back down to it
  function bergParent([a, b, c]) {
    const x = a + 2 * b - 2 * c, y = 2 * a + b - 2 * c, z = 3 * c - 2 * a - 2 * b;
    return { letter: x > 0 && y < 0 ? 'A' : x > 0 && y > 0 ? 'B' : 'C', parent: [Math.abs(x), Math.abs(y), z] };
  }
  // the chain from (3, 4, 5) (or (4, 3, 5) when a is even) up to the triple, and the address in the tree
  function bergPath(tr) {
    let [a, b, c] = tr.map(Math.abs); const sw = a % 2 === 0; if (sw) [a, b] = [b, a];
    const chain = [[a, b, c]], letters = [];
    for (let i = 0; i < 80 && c > 5; i++) { const { letter, parent } = bergParent([a, b, c]); letters.unshift(letter); [a, b, c] = parent; chain.unshift([a, b, c]); }
    return { letters: letters.join(''), chain: sw ? chain.map(([x, y, z]) => [y, x, z]) : chain, ok: a === 3 && b === 4 && c === 5 };
  }
  // all primitive triples (a odd) with hypotenuse at most cmax, generated from the root by the three matrices
  function primitives(cmax) {
    const out = [], stack = [[3, 4, 5]];
    while (stack.length) { const v = stack.pop(); if (v[2] > cmax) continue; out.push(v); for (const k of 'ABC') stack.push(mul3(BERG[k], v)); }
    return out.sort((u, w) => u[2] - w[2] || u[0] - w[0]);
  }
  const angleOf = (m, n) => 2 * Math.atan2(m, n);
  // the fraction m/n with 1 <= m, n <= MMAX whose point on the circle is closest in angle to th
  function bestFrac(th) {
    th = clamp(th < 0 ? (th < -PI / 2 ? PI : 0) : th, angleOf(1, MMAX), angleOf(MMAX, 1));
    let best = [1, 1], bd = Infinity;
    for (let n = 1; n <= MMAX; n++) for (let m = 1; m <= MMAX; m++) { if (gcd(m, n) !== 1) continue; const e = Math.abs(angleOf(m, n) - th); if (e < bd - 1e-12) { bd = e; best = [m, n]; } }
    return best;
  }

  /* ---- 2 ---- */
  const DS = [2, 3, 7, 13, 19, 29];
  function cfSqrt(d) {
    const a0 = Math.floor(Math.sqrt(d)); if (a0 * a0 === d) return { a0, period: [] };
    let m = 0, q = 1, a = a0; const period = [];
    do { m = a * q - m; q = (d - m * m) / q; a = Math.floor((a0 + m) / q); period.push(a); } while (a !== 2 * a0 && period.length < 1000);
    return { a0, period };
  }
  // convergents p_k/q_k of sqrt d and their norms, exact (BigInt)
  function convergents(d, count) {
    const { a0, period } = cfSqrt(d), r = period.length, D2 = BigInt(d);
    let p0 = 1n, q0 = 0n, p1 = BigInt(a0), q1 = 1n;
    const out = [{ k: 0, a: a0, p: p1, q: q1, N: p1 * p1 - D2 * q1 * q1 }];
    for (let k = 1; k < count && r; k++) {
      const a = BigInt(period[(k - 1) % r]);
      [p0, p1] = [p1, a * p1 + p0]; [q0, q1] = [q1, a * q1 + q0];
      out.push({ k, a: Number(a), p: p1, q: q1, N: p1 * p1 - D2 * q1 * q1 });
    }
    return out;
  }
  function pellFund(d) {
    const { period } = cfSqrt(d), r = period.length; if (!r) return null;
    const cv = convergents(d, 2 * r), k = r % 2 === 0 ? r - 1 : 2 * r - 1;
    return { x: cv[k].p, y: cv[k].q, r, k, neg: r % 2 ? { x: cv[r - 1].p, y: cv[r - 1].q } : null };
  }
  // eps^j = x_j + y_j sqrt d, exact
  function unitPower(d, j) {
    const f = pellFund(d), D2 = BigInt(d); let x = 1n, y = 0n;
    for (let i = 0; i < j; i++) [x, y] = [x * f.x + D2 * y * f.y, x * f.y + y * f.x];
    return [x, y];
  }
  // every alpha = p + q sqrt d with 1 <= alpha < eps and |N(alpha)| <= K
  function normPoints(d, K) {
    const f = pellFund(d), s = Math.sqrt(d), eps = Number(f.x) + Number(f.y) * s, Q = Math.ceil((eps + K) / (2 * s)) + 1, pts = [];
    for (let q = -Q; q <= Q; q++) {
      const lo = d * q * q - K, hi = d * q * q + K, pmin = Math.ceil(Math.sqrt(Math.max(0, lo)) - 1e-9), pmax = Math.floor(Math.sqrt(hi) + 1e-9);
      for (let p = pmin; p <= pmax; p++) for (const sp of p === 0 ? [0] : [p, -p]) {
        const N = sp * sp - d * q * q; if (Math.abs(N) > K || N === 0) continue;
        const al = sp + q * s; if (al >= 1 - 1e-9 && al < eps * (1 - 1e-12)) pts.push({ p: sp, q, N, la: Math.log(al) });
      }
    }
    return { eps, le: Math.log(eps), pts };
  }
  const normK = (d) => Math.floor(2 * Math.sqrt(d)) + 1;

  /* ---- 3 ---- */
  const sortT = (t) => t.slice().sort((a, b) => a - b);
  const isMarkov = ([x, y, z]) => x * x + y * y + z * z === 3 * x * y * z;
  // replace coordinate j (of the sorted triple) by the other root of its quadratic
  function jumpAt(t, j) { const o = [0, 1, 2].filter((i) => i !== j), u = t.slice(); u[j] = 3 * t[o[0]] * t[o[1]] - t[j]; return sortT(u); }
  function markovTree(maxDepth = 6) {
    const nodes = [{ t: [1, 1, 1], parent: -1, depth: 0, kids: [], kind: 0 }];
    for (let i = 0; i < nodes.length; i++) {
      const nd = nodes[i]; if (nd.depth >= maxDepth) continue;
      const kids = nd.depth === 0 ? [[[1, 1, 2], 0]] : nd.depth === 1 ? [[[1, 2, 5], 0]] : [[jumpAt(nd.t, 1), 1], [jumpAt(nd.t, 0), 2]];
      for (const [t, kind] of kids) { nd.kids.push(nodes.length); nodes.push({ t, parent: i, depth: nd.depth + 1, kids: [], kind }); }
    }
    // layout: leaves equally spaced, parents at the mean of their children
    let leaf = 0;
    const place = (i) => { const nd = nodes[i]; nd.x = nd.depth; if (!nd.kids.length) { nd.y = leaf++; return nd.y; } const ys = nd.kids.map(place); nd.y = ys.reduce((a, b) => a + b, 0) / ys.length; return nd.y; };
    place(0);
    return nodes;
  }
  // the chain of triples from t down to (1, 1, 1), each step jumping the largest coordinate
  function descend(t) {
    const out = [sortT(t)];
    for (let i = 0; i < 200; i++) { const u = out[out.length - 1]; if (u[2] === 1) break; const w = jumpAt(u, 2); if (w[2] >= u[2]) break; out.push(w); }
    return out;
  }
  const lagrange = (m) => Math.sqrt(9 * m * m - 4) / m;

  const M = { gcd, ptOnCircle, slopeOf, tripleMN, BERG, mul3, lorentz, bergParent, bergPath, primitives, bestFrac, angleOf, MMAX,
    DS, cfSqrt, convergents, pellFund, unitPower, normPoints, normK, sortT, isMarkov, jumpAt, markovTree, descend, lagrange };
  (window.LabModels = window.LabModels || {})['diophantine-equations'] = M;

  /* ================= 1. rational points on the circle, triples on the cone (3D) ================= */
  const PRIMS = primitives(320);
  const sgn = (x) => (x < 0 ? -1 : 1);
  const tripTeX = (t) => tx`(${t[0]},\,${t[1]},\,${t[2]})`;
  const addrTeX = (s) => (s.length ? s.split('').join('\\,') : '\\varnothing');
  // all rational points of the upper and lower semicircle with 1 <= m, n <= MMAX, and the four axis points
  const RAT = (() => {
    const out = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]];
    for (let n = 1; n <= MMAX; n++) for (let m = 1; m <= MMAX; m++) {
      if (gcd(m, n) !== 1 || m === n) continue;
      const [a, b, c] = tripleMN(m, n); out.push([a / c, b / c, c], [a / c, -b / c, c]);
    }
    return out;
  })();
  D['dio-circle'] = {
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
      const m0 = clamp(Math.round(v.m), 1, MMAX), n0 = clamp(Math.round(v.n), 1, MMAX), g0 = gcd(m0, n0), m = m0 / g0, n = n0 / g0;
      const t = m / n, P = ptOnCircle(t), tr = tripleMN(m, n), [a, b, c] = tr, degen = a === 0;
      const halved = m % 2 === 1 && n % 2 === 1 && !degen;
      const H = [30, 100, 320].find((h) => c * 1.12 <= h) ?? 320, k3 = R0 / H, sx = sgn(a);
      const path = degen ? null : bergPath([Math.abs(a), b, c]);
      st.cur = { m, n, t, P, tr, H, k3, sx, path, degen };

      L.setText(st.cap1, T(tx`The cone \(a^2+b^2=c^2\) and its integer points, the Pythagorean triples (blue beads, every sign and order). Each bead lies on a ray from the apex, and the ray meets the level \(c=1\) in a rational point of the unit circle. Thin lines join each primitive triple to its three Berggren children; the orange path climbs from \((3,4,5)\) to the gold triple. Drag the gold point around the rim. Cone height ${H}.`,
        tx`円錐 \(a^2+b^2=c^2\) と、その上の整数点、つまりピタゴラス数（青い玉、符号と順序をすべて含みます）です。どの玉も頂点からの半直線の上にあり、その半直線は高さ \(c=1\) で単位円の有理点と交わります。細い線は原始ピタゴラス数とそのベルグレンの 3 つの子を結び、オレンジの道は \((3,4,5)\) から金色の 3 数まで登ります。縁の金色の点をドラッグしてください。円錐の高さは ${H} です。`));
      L.setText(st.cap2, T(tx`The unit circle and the line through \((-1,0)\) with slope \(t=m/n\). It meets the circle again at a rational point \(P\), and every rational point arises this way. Dots are the rational points with \(m,n\le 12\), larger for smaller denominators. Drag \(P\).`,
        tx`単位円と、\((-1,0)\) を通る傾き \(t=m/n\) の直線です。直線は円ともう一度、有理点 \(P\) で交わり、すべての有理点がこうして得られます。点は \(m,n\le 12\) の有理点で、分母が小さいほど大きく描いています。\(P\) をドラッグしてください。`));

      const pick = (x, y) => { const [m1, n1] = bestFrac(Math.atan2(y, x)); if (m1 !== st.cur.m || n1 !== st.cur.n) { ctx.set('m', m1, true); ctx.set('n', n1, true); ctx.redraw(); } };
      const draw2D = () => {
        const cu = st.cur; st.g2.replaceChildren();
        const ticks = [[-1, '−1'], [0, '0'], [1, '1']];
        const f = L.fig(st.g2, { x: [-1.5, 1.5], y: [-1.3, 1.5], equal: true, maxH: 470, grid: false, ticksX: ticks, ticksY: ticks, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
        f.circle(0, 0, 1, { c: 'ink', w: 1.5, op: 0.8 });
        for (const [x, y, cc] of RAT) f.dot(x, y, { c: 'c1', r: 1.3 + 5.2 / Math.sqrt(cc), op: 0.7, layer: 'under' });
        const xe = Math.min(1.5, 1.45 / Math.max(cu.t, 1e-9) - 1);
        f.seg([-1, 0], [xe, cu.t * (xe + 1)], { c: 'c2', w: 2.2 });
        if (cu.t <= 1.35) { f.dot(0, cu.t, { c: 'c2', r: 4.5, layer: 'main' }); f.text(0, cu.t, tx`\((0,\,t)\)`, { anchor: 'start', dx: 8, dy: 18, c: 'c2', small: true }); }
        f.dot(-1, 0, { c: 'ink', r: 5, layer: 'main' });
        f.text(-1, 0, tx`\((-1,0)\)`, { anchor: 'end', dx: -6, dy: 20, small: true });
        const [A2, B2, C2] = cu.tr, lx = 0.42, ly = -0.5;
        f.text(lx, ly, cu.degen ? tx`\(P=(0,1)\)` : tx`\(P=\bigl(\tfrac{${A2}}{${C2}},\tfrac{${B2}}{${C2}}\bigr)\)`, { anchor: 'middle', dy: 6, c: 'ink' });
        f.handle(cu.P[0], cu.P[1], { c: 'hl', r: 7, label: T('the second intersection point P', '2 つ目の交点 P'), bounds: [-1.5, 1.5, -1.3, 1.5], onDrag: (x, y) => pick(x, y) });
      };
      draw2D();

      L.legend(st.leg, [{ c: 'c1', kind: 'dot', label: T('rational points and Pythagorean triples', '有理点とピタゴラス数') }, { c: 'c2', label: T(tx`the line of slope \(t\) through \((-1,0)\), and the descent path`, tx`\((-1,0)\) を通る傾き \(t\) の直線と、降下の道`) }, { c: 'hl', kind: 'dot', label: T(tx`the current point \(P\) and its triple`, tx`現在の点 \(P\) とその 3 数`) }]);

      const steps = path ? path.letters.length : 0;
      const items = [
        { k: T(tx`slope \(t\)`, tx`傾き \(t\)`), v: tx`\(t=\tfrac{${m}}{${n}}\)` },
        { k: T(tx`primitive triple \((a,b,c)\)`, tx`原始ピタゴラス数 \((a,b,c)\)`), v: tx`\(${tripTeX(tr)}\)`, tone: 'key' },
        { k: tx`\(a^2+b^2=c^2\)`, v: tx`\(${a * a}+${b * b}=${c * c}\)` },
        { k: T('Berggren address from the root', '根からのベルグレン番地'), v: degen ? tx`\(\text{-}\)` : tx`\(${addrTeX(path.letters)}\)` },
        { k: T('descent steps to the root', '根までの降下の段数'), v: degen ? tx`\(\text{-}\)` : tx`\(${steps}\)` },
      ];
      let note;
      if (degen) note = T(tx`Slope \(t=1\) gives \(P=(0,1)\) and the degenerate solution \((0,1,1)\), which is not a triangle. Every other slope gives a genuine triangle.`, tx`傾き \(t=1\) では \(P=(0,1)\) となり、三角形にならない退化した解 \((0,1,1)\) が得られます。ほかのどの傾きでも本物の三角形が得られます。`);
      else if (halved) note = T(tx`Here \(m=${m}\) and \(n=${n}\) are both odd, so \((n^2-m^2,\,2mn,\,n^2+m^2)=(${n * n - m * m},\,${2 * m * n},\,${n * n + m * m})\) is even and halves to \(${tripTeX(tr)}\), with the even leg first. Same point, smaller triple: the point fixes the triple only up to scaling.`, tx`ここでは \(m=${m}\) と \(n=${n}\) がともに奇数なので、\((n^2-m^2,\,2mn,\,n^2+m^2)=(${n * n - m * m},\,${2 * m * n},\,${n * n + m * m})\) は偶数で、2 で割ると偶数の辺が先に来る \(${tripTeX(tr)}\) になります。点は同じで、3 数が小さくなります。点が決めるのは、倍率を除いた 3 数だけです。`);
      else note = T(tx`Each step down the orange path applies the inverse of a Berggren matrix, and the hypotenuse falls (${path.chain.map((u) => u[2]).reverse().join(', ')}). It cannot fall forever, so every primitive triple descends to \((3,4,5)\) or \((4,3,5)\): that is why one tree holds them all.`, tx`オレンジの道を 1 段下るごとにベルグレン行列の逆を施し、斜辺は ${path.chain.map((u) => u[2]).reverse().join(', ')} と減っていきます。無限に減り続けることはできないので、どの原始ピタゴラス数も \((3,4,5)\) か \((4,3,5)\) に降りてきます。これが、1 本の木にすべてが入る理由です。`);
      ctx.readout(items, note);

      const drawFallback = () => {
        const cu = st.cur; st.v3.replaceChildren();
        const W = cu.H * 1.05, ff = L.fig(st.v3, { x: [-W, W], y: [-W, W], equal: true, maxH: 440, grid: false, xlabel: tx`\(a\)`, ylabel: tx`\(b\)` });
        ff.circle(0, 0, cu.H, { c: 'muted', w: 1.2 });
        for (const [p, q, r] of PRIMS) { if (r > cu.H) continue; for (const [x, y] of [[p, q], [q, p]]) for (const s1 of [1, -1]) for (const s2 of [1, -1]) ff.dot(s1 * x, s2 * y, { c: 'c1', r: 2.4, op: 0.8 }); }
        if (cu.path) { const ch = cu.path.chain.map(([x, y]) => [cu.sx * x, y]); ff.line(ch, { c: 'c2', w: 2.4 }); }
        ff.dot(cu.tr[0], cu.tr[1], { c: 'hl', r: 6, layer: 'main' });
        L.setText(st.cap1, T(tx`The cone \(a^2+b^2=c^2\) seen from above: each triple sits at \((a,b)\), on the circle of radius \(c\). The orange path is the descent to \((3,4,5)\).`, tx`円錐 \(a^2+b^2=c^2\) を真上から見た図です。各 3 数は点 \((a,b)\)、つまり半径 \(c\) の円の上にあります。オレンジの道は \((3,4,5)\) への降下です。`));
      };

      const apply = () => {
        const S = st.S; if (!S || st.flat) return;
        const cu = st.cur, k = cu.k3, P3 = (x, y, z) => [x * k, y * k, z * k];
        if (st.Hk !== cu.H) {
          st.Hk = cu.H;
          const beads = [];
          for (const [p, q, r] of PRIMS) { if (r > cu.H) continue; for (const [x, y] of [[p, q], [q, p]]) for (const s1 of [1, -1]) for (const s2 of [1, -1]) beads.push(P3(s1 * x, s2 * y, r)); }
          for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) beads.push(P3(x, y, 1));
          st.beads.update(beads);
          st.lH.set([-R0 * 1.03, 0, R0], tx`\(c=${cu.H}\)`);
        }
        if (st.sxk !== `${cu.sx},${cu.H}`) {
          st.sxk = `${cu.sx},${cu.H}`;
          const segs = [];
          for (const v0 of PRIMS) { if (v0[2] > cu.H || v0[2] === 5) continue; const pa = bergParent(v0).parent; segs.push([P3(cu.sx * pa[0], pa[1], pa[2]), P3(cu.sx * v0[0], v0[1], v0[2])], [P3(cu.sx * pa[1], pa[0], pa[2]), P3(cu.sx * v0[1], v0[0], v0[2])]); }
          st.edges.update(segs);
        }
        const [a1, b1, c1] = cu.tr, bead = P3(a1, b1, c1), rim = [R0 * (a1 / c1), R0 * (b1 / c1), R0];
        st.bead.at(bead); st.ray.update([[0, 0, 0], rim]); st.hdl.at(rim);
        st.level.update(L.seq(97, (i) => [c1 * k * Math.cos((TAU * i) / 96), c1 * k * Math.sin((TAU * i) / 96), c1 * k]));
        const segs = []; if (cu.path) { const ch = cu.path.chain.map(([x, y, z]) => P3(cu.sx * x, y, z)); for (let i = 0; i + 1 < ch.length; i++) segs.push([ch[i], ch[i + 1]]); }
        st.path.update(segs); st.path.visible = segs.length > 0;
        st.lBead.set(bead, tx`\(${tripTeX(cu.tr)}\)`);
        S.invalidate();
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.92, maxH: 540, camera: [6.2, -6.8, 4.6], target: [0, 0, 1.05], fov: 32,
        label: T('The light cone a squared plus b squared equals c squared with its integer points and the Berggren tree. Drag to rotate; drag the gold point around the rim.', '円錐 a² + b² = c² とその整数点、ベルグレンの木の 3D 図。ドラッグで回転、縁の金色の点をドラッグできます。'),
        init(S) {
          st.flat = false; st.S = S; st.Hk = null; st.sxk = null;
          S.surface((u, w) => [R0 * w * Math.cos(u), R0 * w * Math.sin(u), R0 * w], { u: [0, TAU], v: [0, 1], nu: 120, nv: 30, c: 'c3', opacity: 0.2, rough: 0.45 });
          S.tube((u) => [R0 * Math.cos(TAU * u), R0 * Math.sin(TAU * u), R0], { t: [0, 1], n: 160, r: 0.012, c: '#9aa1a8', metal: 0.85, rough: 0.3, closed: true });
          const rul = []; for (let i = 0; i < 24; i++) { const th = (TAU * i) / 24; rul.push([[0, 0, 0], [R0 * Math.cos(th), R0 * Math.sin(th), R0]]); }
          S.lines(rul, { c: 'muted', w: 1, opacity: 0.35 });
          S.lines([[[-R0 * 1.1, 0, 0], [R0 * 1.1, 0, 0]], [[0, -R0 * 1.1, 0], [0, R0 * 1.1, 0]], [[0, 0, 0], [0, 0, R0 * 1.12]]], { c: 'ink', w: 1.3, opacity: 0.6 });
          S.label(tx`\(a\)`, [R0 * 1.14, 0, 0], { math: true }); S.label(tx`\(b\)`, [0, R0 * 1.14, 0], { math: true }); S.label(tx`\(c\)`, [0, 0, R0 * 1.16], { math: true });
          st.beads = S.points([], { c: 'c1', r: 0.028, max: 900 });
          st.edges = S.lines([], { c: 'c1', w: 1.2, opacity: 0.5 });
          st.path = S.lines([], { c: 'c2', w: 3.4, opacity: 1 });
          st.level = S.polyline([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', w: 1.6, opacity: 0.75 });
          st.ray = S.tube([[0, 0, 0], [0, 0, 1]], { r: 0.012, c: 'hl', glow: 0.25 });
          st.bead = S.sphere([0, 0, 0], 0.06, { c: 'hl' });
          st.hdl = S.handle([0, 0, R0], { c: 'hl', r: 0.085, plane: [[0, 0, 1], [0, 0, R0]], onDrag: (q) => {
            const [m1, n1] = bestFrac(Math.atan2(q.y, q.x)), th = angleOf(m1, n1);
            if (m1 !== st.cur.m || n1 !== st.cur.n) { ctx.set('m', m1, true); ctx.set('n', n1, true); ctx.redraw(); }
            return [R0 * Math.cos(th), R0 * Math.sin(th), R0];
          } });
          st.hdl.castShadow = false;
          st.lBead = S.label('', [0, 0, 0], { math: true, small: true, dx: 10, dy: -8 });
          st.lH = S.label('', [0, 0, 0], { math: true, small: true, align: 'end' });
          S.label(tx`\(a^2+b^2=c^2\)`, [-R0 * 0.95, R0 * 0.55, R0 * 1.02], { math: true, small: true, align: 'end' });
          apply(); S.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };

  /* ================= 2. Pell's equation: the unit and the convergent walk ================= */
  const pellCache = {};
  function pellData(d) {
    if (pellCache[d]) return pellCache[d];
    const cf = cfSqrt(d), f = pellFund(d), K = normK(d), np = normPoints(d, K), s = Math.sqrt(d);
    const cv = convergents(d, 6 * cf.period.length + 4).map((c) => ({ ...c, la: Math.log(Number(c.p) + Number(c.q) * s), Nn: Number(c.N) }));
    return (pellCache[d] = { d, cf, f, K, ...np, cv });
  }
  const cfTeX = (cf) => tx`[${cf.a0};\,\overline{${cf.period.join(',')}}]`;
  D['dio-pell'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const di = clamp(Math.round(v.d), 0, DS.length - 1), d = DS[di], span = clamp(Math.round(v.span), 1, 3);
      const P = pellData(d), W = span * P.le, x0 = -0.05 * W, x1 = W * 1.06;
      const walk = P.cv.filter((c) => c.la <= W * 1.03), kmax = walk.length - 1, kSel = clamp(Math.round(v.k), 0, kmax);
      ctx.host.replaceChildren();
      const cap1 = L.h('p', 'lab-cap', ctx.host);
      L.setText(cap1, T(tx`Every element \(\alpha=p+q\sqrt{${d}}>0\) of norm \(|N(\alpha)|\le ${P.K}\), plotted at its size \(\log\alpha\) and its norm \(N(\alpha)=p^2-${d}q^2\). Multiplying by the fundamental unit \(\varepsilon\) moves every point \(\log\varepsilon=${fmt(P.le, 3)}\) to the right and keeps its norm, so the pattern repeats. The solutions of Pell's equation are the gold points on the line \(N=1\). The teal walk joins the convergents \(p_k/q_k\) of \(\sqrt{${d}}\), alternating above and below.`,
        tx`ノルムが \(|N(\alpha)|\le ${P.K}\) の元 \(\alpha=p+q\sqrt{${d}}>0\) をすべて、大きさ \(\log\alpha\) とノルム \(N(\alpha)=p^2-${d}q^2\) の位置に描いています。基本単数 \(\varepsilon\) を掛けると、どの点もノルムを保ったまま右へ \(\log\varepsilon=${fmt(P.le, 3)}\) だけ動くので、模様がくり返します。ペル方程式の解は直線 \(N=1\) 上の金色の点です。青緑の歩みは \(\sqrt{${d}}\) の近似分数 \(p_k/q_k\) を結び、上下を交互にたどります。`));
      const g1 = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host);
      const cap2 = L.h('p', 'lab-cap', ctx.host);
      L.setText(cap2, T(tx`The continued fraction \(\sqrt{${d}}=${cfTeX(P.cf)}\): the partial quotients \(a_k\) (top) and the norms \(N_k=p_k^2-${d}q_k^2\) of the convergents (bottom), up to the fundamental solution. The period has length \(r=${P.f.r}\).`,
        tx`連分数 \(\sqrt{${d}}=${cfTeX(P.cf)}\) です。上の段は部分商 \(a_k\)、下の段は近似分数のノルム \(N_k=p_k^2-${d}q_k^2\) で、基本解まで並べています。周期の長さは \(r=${P.f.r}\) です。`));
      const g2 = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);

      const K = P.K;
      const narrow = (ctx.host.clientWidth || 800) < 560;
      const f = L.fig(g1, { x: [x0, x1], y: [-K - 0.7, K + 1.3], aspect: narrow ? 0.9 : 0.52, maxH: 430, xlabel: tx`\(\log\alpha\)`, ylabel: tx`\(N(\alpha)\)` });
      f.hline(0, { c: 'muted', w: 1 });
      f.hline(1, { c: 'hl', w: 1.2, dash: '4 4', op: 0.7, layer: 'under' });
      f.hline(-1, { c: 'c4', w: 1.2, dash: '4 4', op: 0.6, layer: 'under' });
      for (let j = 0; j <= span; j++) {
        f.vline(j * P.le, { c: 'muted', w: 1, dash: '3 5', layer: 'under' });
        
      }
      for (let j = -1; j <= span; j++) for (const pt of P.pts) {
        const x = pt.la + j * P.le; if (x < x0 || x > x1) continue;
        if (pt.N === 1) f.dot(x, 1, { c: 'hl', r: 6.2, layer: 'main' });
        else if (pt.N === -1) f.dot(x, -1, { c: 'c4', r: 5.6, layer: 'main' });
        else f.dot(x, pt.N, { c: 'muted', r: 3, op: 0.85 });
      }
      // Pell solutions eps^j labelled with their coordinates
      for (let j = 0; j <= span; j++) {
        const [xj, yj] = unitPower(d, j), nm = j === 0 ? '1' : j === 1 ? '\\varepsilon' : `\\varepsilon^{${j}}`;
        if (j === 0) continue;
        const lab = narrow && d > 3 ? tx`\(${nm}\)` : tx`\(${nm}=(${big(xj)},\,${big(yj)})\)`, last = j === span;
        f.text(j * P.le, K + 1.3, lab, { anchor: last && j > 0 ? 'end' : 'start', dx: last && j > 0 ? -6 : 6, dy: 15, small: true, c: 'ink', layer: 'main' });
      }
      if (P.f.neg) for (let j = 0; j < span; j++) {
        const nx = P.f.neg.x, ny = P.f.neg.y, D2 = BigInt(d), [ux, uy] = unitPower(d, j), ex = nx * ux + D2 * ny * uy, ey = nx * uy + ny * ux;
        if (j === 0 || span <= 2) f.text((j + 0.5) * P.le, -1, tx`\((${big(ex)},\,${big(ey)})\)`, { anchor: 'middle', dy: 20, small: true, c: 'c4', layer: 'main' });
      }
      const pts = walk.map((c) => [c.la, c.Nn]);
      f.line(pts, { c: 'c3', w: 1.3, op: 0.4 });
      const drawWalk = (kk) => {
        f.clear('over');
        const g = Math.min(kk, kmax);
        if (g > 0) f.line(pts.slice(0, g + 1), { c: 'c3', w: 2.6, layer: 'over' });
        for (let i = 0; i <= g; i++) f.dot(pts[i][0], pts[i][1], { c: 'c3', r: i === g ? 5.5 : 3.6, layer: 'over' });
        const cg = walk[g];
        if (Math.abs(cg.Nn) !== 1) f.text(cg.la, cg.Nn, tx`\(\tfrac{${big(cg.p)}}{${big(cg.q)}}\)`, { anchor: cg.la > W * 0.8 ? 'end' : 'start', dx: cg.la > W * 0.8 ? -9 : 9, dy: cg.Nn >= 0 ? 4 : 14, c: 'c3', layer: 'over' });
      };
      drawWalk(kSel);

      // the continued-fraction strip
      const ncol = Math.min(P.f.k + 1, walk.length), fs = L.fig(g2, { x: [-1.4, ncol - 0.5], y: [0, 2], axes: false, grid: false, aspect: 0.14 + 0.5 / Math.max(ncol, 4), maxH: 130 });
      fs.text(-0.95, 1.5, tx`\(a_k\)`, { anchor: 'middle', dy: 5, layer: 'main' }); fs.text(-0.95, 0.5, tx`\(N_k\)`, { anchor: 'middle', dy: 5, layer: 'main' });
      const drawStrip = (kk) => {
        fs.clear('over');
        for (let i = 0; i < ncol; i++) {
          const c = walk[i], on = i === kk;
          fs.rect(i - 0.45, 1.05, 0.9, 0.9, { c: on ? 'hl' : 'muted', w: on ? 2.2 : 1, fill: on ? 'hl' : false, fo: 0.18, layer: 'over' });
          fs.rect(i - 0.45, 0.05, 0.9, 0.9, { c: on ? 'hl' : 'muted', w: on ? 2.2 : 1, fill: c.Nn === 1 ? 'hl' : c.Nn === -1 ? 'c4' : false, fo: 0.28, layer: 'over' });
          fs.text(i, 1.5, String(c.a), { anchor: 'middle', dy: 5, layer: 'over' });
          fs.text(i, 0.5, String(c.Nn).replace('-', '−'), { anchor: 'middle', dy: 5, c: c.Nn > 0 ? 'pos' : 'neg', layer: 'over' });
        }
      };
      drawStrip(kSel);

      L.legend(leg, [{ c: 'hl', kind: 'dot', label: T(tx`solutions of \(x^2-${d}y^2=1\), the powers \(\varepsilon^n\)`, tx`\(x^2-${d}y^2=1\) の解、つまり \(\varepsilon^n\)`) }, { c: 'c4', kind: 'dot', label: T(tx`solutions of \(x^2-${d}y^2=-1\)`, tx`\(x^2-${d}y^2=-1\) の解`) }, { c: 'muted', kind: 'dot', label: T('other elements of small norm', 'ノルムの小さいほかの元') }, { c: 'c3', label: T(tx`the walk of convergents \(p_k+q_k\sqrt{${d}}\)`, tx`近似分数の歩み \(p_k+q_k\sqrt{${d}}\)`) }]);

      const cs = walk[kSel];
      ctx.readout([
        { k: tx`\(\sqrt{${d}}\)`, v: tx`\(${cfTeX(P.cf)}\)` },
        { k: T(tx`fundamental unit \(\varepsilon\)`, tx`基本単数 \(\varepsilon\)`), v: tx`\(${big(P.f.x)}+${big(P.f.y)}\sqrt{${d}}\)`, tone: 'key' },
        { k: tx`\(\log\varepsilon\)`, v: tx`\(${fmt(P.le, 4)}\)` },
        { k: T(tx`convergent \(k=${kSel}\)`, tx`近似分数 \(k=${kSel}\)`), v: tx`\(\tfrac{${big(cs.p)}}{${big(cs.q)}},\ N_k=${cs.Nn}\)` },
        { k: T(tx`\(x^2-${d}y^2=-1\) solvable`, tx`\(x^2-${d}y^2=-1\) の可解性`), v: P.f.neg ? T(tx`yes, \((${P.f.neg.x},\,${P.f.neg.y})\)`, tx`可解、\((${P.f.neg.x},\,${P.f.neg.y})\)`) : T('no', '解なし'), tone: P.f.neg ? 'good' : 'warn' },
      ], P.f.neg
        ? T(tx`The period \(r=${P.f.r}\) is odd, so the convergent at the end of the first period has norm \(-1\): \(\eta=${P.f.neg.x}+${P.f.neg.y}\sqrt{${d}}\) solves the negative equation, and \(\varepsilon=\eta^2\). Solutions of \(N=\pm1\) alternate at spacing \(\tfrac12\log\varepsilon\).`, tx`周期 \(r=${P.f.r}\) が奇数なので、1 周期目の終わりの近似分数のノルムは \(-1\) です。\(\eta=${P.f.neg.x}+${P.f.neg.y}\sqrt{${d}}\) が負の方程式を解き、\(\varepsilon=\eta^2\) です。\(N=\pm1\) の解は \(\tfrac12\log\varepsilon\) の間隔で交互に並びます。`)
        : T(tx`The period \(r=${P.f.r}\) is even, so the first period already ends at norm \(+1\) and the equation \(x^2-${d}y^2=-1\) has no solution. Every solution of Pell's equation is \(\pm\varepsilon^n\): the gold points are evenly spaced, and nothing lies between them on the line \(N=1\).`, tx`周期 \(r=${P.f.r}\) が偶数なので、1 周期目がすでにノルム \(+1\) で終わり、方程式 \(x^2-${d}y^2=-1\) には解がありません。ペル方程式の解はすべて \(\pm\varepsilon^n\) で、金色の点は等間隔に並び、直線 \(N=1\) 上でその間には何もありません。`));

      let played = false;
      const dt0 = 0.6;
      st.anim = L.animator(ah, (dt, tt, lab) => {
        const done = tt >= (kmax + 1) * dt0, kk = done ? kSel : Math.min(kmax, Math.floor(tt / dt0));
        if (!done) played = true;
        drawWalk(kk); drawStrip(kk);
        lab.textContent = T(`k = ${kk}`, `k = ${kk}`);
        if (done && played) { played = false; setTimeout(() => ctx.set('k', kmax), 0); }
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Walk the convergents', '近似分数をたどる') });
    },
  };

  /* ================= 3. Markov triples: Vieta jumping and the Markov tree ================= */
  const TREE = markovTree(6);
  const JN = [2, 1, 0]; // control value -> index in the sorted triple: largest, middle, smallest
  const findNode = (t) => TREE.findIndex((nd) => nd.t[0] === t[0] && nd.t[1] === t[1] && nd.t[2] === t[2]);
  const pathToRoot = (i) => { const out = [i]; while (TREE[out[out.length - 1]].parent >= 0) out.push(TREE[out[out.length - 1]].parent); return out; };
  D['dio-markov'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const node = clamp(Math.round(v.node), 0, TREE.length - 1), jc = clamp(Math.round(v.jump), 0, 2);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1);
      const cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2);
      const ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`Vieta jumping. Keep two coordinates \(x,y\) of a solution of \(x^2+y^2+z^2=3xyz\); then \(z\) is a root of \(f(T)=T^2-3xy\,T+x^2+y^2\). The other root \(z'\) is its mirror image in the axis \(T=\tfrac{3xy}{2}\), an integer because \(z+z'=3xy\), and positive because \(zz'=x^2+y^2\). The horizontal axis is scaled by \(S=3xy\).`,
        tx`ヴィエタ・ジャンプです。\(x^2+y^2+z^2=3xyz\) の解の 2 つの座標 \(x,y\) を固定すると、\(z\) は \(f(T)=T^2-3xy\,T+x^2+y^2\) の根です。もう一つの根 \(z'\) は軸 \(T=\tfrac{3xy}{2}\) に関する鏡像で、\(z+z'=3xy\) なので整数、\(zz'=x^2+y^2\) なので正です。横軸は \(S=3xy\) で割って縮めています。`));
      L.setText(cap2, T(tx`The Markov tree, to depth 6. Each node is a solution, labelled by its largest coordinate, a Markov number; its two children come from jumping the smaller coordinates. Jumping the largest coordinate goes back to the parent, so the orange path of jumps always ends at \((1,1,1)\). Drag the gold point to another node.`,
        tx`深さ 6 までのマルコフの木です。各節点は解で、最大の座標、つまりマルコフ数を書いています。2 つの子は小さい方の座標をジャンプさせて得られます。最大の座標をジャンプさせると親に戻るので、オレンジのジャンプの道は必ず \((1,1,1)\) で終わります。金色の点をほかの節点へドラッグしてください。`));

      const ys = TREE.map((nd) => nd.y), ymax = Math.max(...ys);
      const drawAll = (cur, showPath, jj = jc) => {
        g1.replaceChildren(); g2.replaceChildren();
        const t = TREE[cur].t, j = JN[jj], o = [0, 1, 2].filter((i) => i !== j), X = t[o[0]], Y = t[o[1]], S = 3 * X * Y, z = t[j], z2 = S - z;
        const s1 = z / S, s2 = z2 / S, Pn = (X * X + Y * Y) / (S * S);
        const f = L.fig(g1, { x: [-0.08, 1.08], y: [-0.3, 0.4], aspect: 0.86, maxH: 440, xlabel: tx`\(T/S\)`, ylabel: tx`\(f(T)/S^2\)`, ticksX: [[0, '0'], [0.5, S < 1e5 ? String(S / 2) : L.fmt(S / 2, 3)], [1, S < 1e5 ? String(S) : L.fmt(S, 3)]], ticksY: [[0, '0']] });
        f.hline(0, { c: 'muted', w: 1 });
        f.vline(0.5, { c: 'muted', w: 1.2, dash: '5 4' });
        f.text(0.5, 0.4, tx`\(T=\tfrac{3xy}{2}\)`, { dy: 16, dx: 6, anchor: 'start', small: true, c: 'muted' });
        f.line(L.sample(-0.08, 1.08, 240, (s) => s * s - s + Pn), { c: 'c1', w: 2.4 });
        const yv = Pn - 0.25;
        f.dot(0.5, yv, { c: 'c1', r: 3.5 });
        const lo = Math.min(s1, s2), hi = Math.max(s1, s2), ya = 0.14;
        if (hi - lo > 0.04) f.arrow([s1, ya], [s2, ya], { c: 'c2', w: 2 });
        f.dot(s1, 0, { c: 'c1', r: 6, layer: 'main' }); f.dot(s2, 0, { c: 'c2', r: 6, layer: 'main' });
        const lab = (s, str, c) => f.text(s, 0, str, { anchor: s < 0.5 ? 'start' : 'end', dx: s < 0.5 ? 9 : -9, dy: -9, c, layer: 'main' });
        lab(s1, tx`\(z=${big(z)}\)`, 'c1', true); lab(s2, tx`\(z'=${big(z2)}\)`, 'c2', true);
        f.text(-0.06, 0.4, tx`\(x=${big(X)},\ y=${big(Y)}\)`, { dy: 36, anchor: 'start', small: true, layer: 'main' });

        const ft = L.fig(g2, { x: [-0.5, 7.75], y: [-0.9, ymax + 0.9], aspect: 1.02, maxH: 470, axes: false, grid: false });
        for (let i = 1; i < TREE.length; i++) { const nd = TREE[i], pa = TREE[nd.parent]; ft.seg([pa.x, pa.y], [nd.x, nd.y], { c: nd.kind === 1 ? 'c1' : nd.kind === 2 ? 'c3' : 'muted', w: 1.6, op: 0.75, layer: 'under' }); }
        const pth = pathToRoot(cur);
        if (showPath && pth.length > 1) ft.line(pth.map((i) => [TREE[i].x, TREE[i].y]), { c: 'c2', w: 4, op: 0.85 });
        const tgt = findNode(jumpAt(t, j));
        if (tgt >= 0 && tgt !== cur) ft.arrow([TREE[cur].x, TREE[cur].y], [TREE[tgt].x, TREE[tgt].y], { c: 'c2', w: 2.4, dash: '5 3', layer: 'over' });
        TREE.forEach((nd, i) => {
          ft.dot(nd.x, nd.y, { c: i === tgt ? 'c2' : 'ink', r: i === tgt ? 5.5 : 3.4, layer: 'main' });
          const leafy = nd.depth === 6;
          ft.text(nd.x, nd.y, String(nd.t[2]), { anchor: leafy ? 'start' : 'middle', dx: leafy ? 7 : 0, dy: leafy ? 4 : -8, small: true, c: i === cur ? 'ink' : 'muted' });
        });
        ft.handle(TREE[cur].x, TREE[cur].y, { c: 'hl', r: 7, label: T('the current Markov triple', '現在のマルコフ数の 3 つ組'), bounds: [-0.4, 6.4, -0.6, ymax + 0.6], onDrag: (x, y) => {
          let bi = cur, bd = Infinity; TREE.forEach((nd, i) => { const dd = (nd.x - x) ** 2 + ((nd.y - y) * 0.45) ** 2; if (dd < bd) { bd = dd; bi = i; } });
          if (bi !== node) ctx.set('node', bi);
        } });
        return { t, X, Y, S, z, z2, tgt };
      };
      const r0 = drawAll(node, true);

      L.legend(leg, [{ c: 'c1', label: T(tx`\(f(T)\) and the coordinate that jumps; tree edges that replace the middle coordinate`, tx`\(f(T)\) とジャンプする座標、中央の座標を置きかえる木の辺`) }, { c: 'c3', label: T('tree edges that replace the smallest coordinate', '最小の座標を置きかえる木の辺') }, { c: 'c2', label: T(tx`the other root \(z'\), the jump, and the descent path to \((1,1,1)\)`, tx`もう一つの根 \(z'\)、ジャンプ、\((1,1,1)\) への降下の道`) }, { c: 'hl', kind: 'dot', label: T('the current triple: drag it', '現在の 3 つ組：ドラッグできます') }]);

      const t = r0.t, newT = jumpAt(t, JN[jc]), down = newT[2] < t[2], depth = TREE[node].depth, m = t[2];
      ctx.readout([
        { k: T(tx`triple \((x,y,z)\)`, tx`3 つ組 \((x,y,z)\)`), v: tx`\((${big(t[0])},\,${big(t[1])},\,${big(t[2])})\)`, tone: 'key' },
        { k: tx`\(x^2+y^2+z^2=3xyz\)`, v: tx`\(${big(t[0] * t[0] + t[1] * t[1] + t[2] * t[2])}\)` },
        { k: T(tx`roots: \(z+z'\), \(zz'\)`, tx`根：\(z+z'\)、\(zz'\)`), v: tx`\(${big(r0.S)},\ ${big(r0.X * r0.X + r0.Y * r0.Y)}\)` },
        { k: T('after the jump', 'ジャンプの後'), v: tx`\((${big(newT[0])},\,${big(newT[1])},\,${big(newT[2])})\)`, tone: down ? 'good' : undefined },
        { k: T('jumps down to (1, 1, 1)', '(1, 1, 1) までのジャンプ数'), v: tx`\(${depth}\)` },
        { k: T(tx`Markov constant \(\sqrt{9m^2-4}/m\)`, tx`マルコフ定数 \(\sqrt{9m^2-4}/m\)`), v: tx`\(${fmt(lagrange(m), 6)}\)` },
      ], node === 0 ? T(tx`At \((1,1,1)\) all three coordinates are equal and every jump gives \(3-1=2\): the only move is up, to \((1,1,2)\). This is where every descent stops.`, tx`\((1,1,1)\) では 3 つの座標が等しく、どのジャンプでも \(3-1=2\) になるので、動けるのは上の \((1,1,2)\) だけです。どの降下もここで止まります。`)
        : down ? T(tx`Jumping the largest coordinate \(z=${big(t[2])}\) gives \(z'=(x^2+y^2)/z=${big(r0.z2)}\), smaller than \(z\) because \(x^2+y^2<z^2\) once \(z>y\). Every solution therefore descends, in ${depth} jumps here, to \((1,1,1)\). This is Fermat's infinite descent made into an algorithm.`, tx`最大の座標 \(z=${big(t[2])}\) をジャンプさせると \(z'=(x^2+y^2)/z=${big(r0.z2)}\) となり、\(z>y\) なら \(x^2+y^2<z^2\) なので \(z\) より小さくなります。したがってどの解も、ここでは ${depth} 回のジャンプで \((1,1,1)\) へ降りていきます。フェルマーの無限降下法をアルゴリズムにしたものです。`)
        : T(tx`Jumping a smaller coordinate goes up the tree: the new number \(${big(newT[2])}=3\cdot${big(r0.X)}\cdot${big(r0.Y)}-${big(r0.z)}\) is the largest of the new triple, a new Markov number. The two upward jumps and the one downward jump are the three edges at every node.`, tx`小さい方の座標をジャンプさせると木を登ります。新しい数 \(${big(newT[2])}=3\cdot${big(r0.X)}\cdot${big(r0.Y)}-${big(r0.z)}\) は新しい 3 つ組の最大の数で、新しいマルコフ数です。上への 2 つのジャンプと下への 1 つのジャンプが、各節点から出る 3 本の辺です。`));

      const pth = pathToRoot(node), stepT = 1.1;
      let played = false;
      st.anim = L.animator(ah, (dt, tt, labEl) => {
        const done = tt >= pth.length * stepT, i = done ? 0 : Math.min(pth.length - 1, Math.floor(tt / stepT));
        if (!done) played = true;
        if (!done) drawAll(pth[i], true, 0); else if (played) { played = false; drawAll(node, true); }
        labEl.textContent = done ? '' : T(`jump ${i} of ${pth.length - 1}`, `ジャンプ ${i} / ${pth.length - 1}`);
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Descend by jumps', 'ジャンプで降りる') });
    },
  };
})();
