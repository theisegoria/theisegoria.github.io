'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const RINGS = [-1, -2, -3, -5, -6, -7, -11, -15, -19, -43];
  const MZ = [-1, -2, -3, -7, -11, -19, -43];
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const mod = (x, m) => ((x % m) + m) % m;
  function ring(d) {
    const D = -d, one = mod(d, 4) === 1, k = one ? (1 + D) / 4 : D, h = one ? Math.sqrt(D) / 2 : Math.sqrt(D);
    const t1 = one ? 1 : 0, t0 = one ? -k : d;
    const R = {
      d, D, one, k, h,
      norm: (a, b) => (one ? a * a + a * b + k * b * b : a * a + D * b * b),
      mul: (x, y) => [x[0] * y[0] + t0 * x[1] * y[1], x[0] * y[1] + x[1] * y[0] + t1 * x[1] * y[1]],
      conj: (x) => (one ? [x[0] + x[1], -x[1]] : [x[0], -x[1]]),
      emb: (a, b) => [a + (one ? b / 2 : 0), b * h],
    };
    R.tau = d === -1 ? 'i' : d === -3 ? '\\omega' : one ? '\\theta' : `\\sqrt{${d}}`;
    R.tex = d === -1 ? '\\mathbb Z[i]' : d === -3 ? '\\mathbb Z[\\omega]' : one ? `\\mathbb Z[\\theta]` : `\\mathbb Z[\\sqrt{${d}}]`;
    R.def = d === -1 ? '' : d === -3 ? ', $\\omega=\\frac{1+\\sqrt{-3}}{2}$' : one ? `, $\\theta=\\frac{1+\\sqrt{${d}}}{2}$` : '';
    R.M = one ? (1 + D) ** 2 / (16 * D) : (1 + D) / 4;
    R.Mtex = one ? frac((1 + D) ** 2, 16 * D) : frac(1 + D, 4);
    R.units = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (R.norm(a, b) === 1) R.units.push([a, b]);
    R.hole = one ? (() => { const y = (h * h - 0.25) / (2 * h), t = y / h; return [0.5 - t / 2, t]; })() : [0.5, 0.5];
    return R;
  }
  const elt = (R, a, b) => {
    if (!b) return String(a);
    const bt = b === 1 ? R.tau : b === -1 ? '-' + R.tau : b + R.tau;
    return a ? `${a}${b > 0 ? '+' : '-'}${Math.abs(b) === 1 ? R.tau : Math.abs(b) + R.tau}` : bt;
  };
  // the lattice coordinates (s, t) of alpha / beta, exactly as fractions over N(beta)
  function quotient(R, al, be) { const N = R.norm(be[0], be[1]), w = R.mul(al, R.conj(be)); return { N, A: w[0], B: w[1] }; }
  function nearestQ(R, s, t) {
    const [x, y] = R.emb(s, t), b0 = Math.round(t); let best = null, bd = Infinity, tie = false;
    for (let b = b0 - 2; b <= b0 + 2; b++) for (let a = Math.round(x - (R.one ? b / 2 : 0)) - 2; a <= Math.round(x - (R.one ? b / 2 : 0)) + 2; a++) {
      const [qx, qy] = R.emb(a, b), dd = (x - qx) ** 2 + (y - qy) ** 2;
      if (dd < bd - 1e-9) { bd = dd; best = [a, b]; tie = false; } else if (Math.abs(dd - bd) <= 1e-9) tie = true;
    }
    return { q: best, m: bd, tie };
  }
  const cellSet = (s, t) => ({ s: Math.round(mod(s, 1) * 100) / 100, t: Math.round(mod(t, 1) * 100) / 100 });
  const key = (R, x, u) => { const N = R.norm(u[0], u[1]), w = R.mul(x, R.conj(u)); return mod(w[0], N) * N + mod(w[1], N); };
  const covered = (R, u) => { const s = new Set([key(R, [0, 0], u)]); for (const e of R.units) s.add(key(R, e, u)); return s.size; };
  const YN = [['Yes', 'はい'], ['No', 'いいえ']];

  /* polynomials, constant term first */
  const shift = (f, a) => { const c = f.slice(), m = c.length - 1; for (let i = 0; i < m; i++) for (let j = m - 1; j >= i; j--) c[j] += a * c[j + 1]; return c; };
  const texPoly = (f) => {
    const parts = [];
    for (let k = f.length - 1; k >= 0; k--) {
      const c = f[k]; if (!c) continue;
      const mon = k === 0 ? '' : k === 1 ? 'x' : `x^{${k}}`, a = Math.abs(c), body = (a === 1 && k > 0 ? '' : String(a)) + mon;
      parts.push(parts.length ? (c < 0 ? '-' : '+') + body : (c < 0 ? '-' : '') + body);
    }
    return parts.join('') || '0';
  };
  const exprPoly = (f) => f.map((c, k) => (c ? `(${c})*x^${k}` : '')).filter(Boolean).join('+') || '0';
  const evalP = (f, x) => f.reduceRight((s, c) => s * x + c, 0);
  const vp = (c, p) => { if (!c) return Infinity; let v = 0; c = Math.abs(c); while (c % p === 0) { c /= p; v++; } return v; };
  const eis = (f, p) => { const m = f.length - 1; return f[m] % p !== 0 && f.slice(0, m).every((c) => c % p === 0) && f[0] % (p * p) !== 0; };
  const POLYS = [[1, 0, 0, 0, 1], [-2, 0, 0, 1], [1, 1, 1, 1, 1], [-1, -3, 0, 1], [1, 0, -10, 0, 1], [4, 0, 0, 0, 1], [-1, -1, 0, 0, 0, 1], [1, 0, 0, 1, 0, 0, 1], [3, 15, 9, 6]];
  const PSEL = [2, 3, 5, 7, 11, 13];
  const ord = (p, m) => { let k = 1, x = p % m; while (x !== 1) { x = (x * p) % m; k++; } return k; };

  /* ---------------- fd-norm-euclid ---------------- */
  Q['fd-norm-euclid'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const di = r.int(0, RINGS.length - 1), R = ring(RINGS[di]), a = r.nz(-5, 5), b = r.nz(-3, 3), N = R.norm(a, b);
        return {
          q: [`In $${R.tex}$${R.def}, compute the norm $N(${elt(R, a, b)})$.`, `$${R.tex}$${R.def} で、ノルム $N(${elt(R, a, b)})$ を計算してください。`],
          a: { type: 'int', v: N },
          hint: [R.one ? `For $a+b${R.tau}$ the norm is $a^2+ab+${R.k}b^2$.` : `For $a+b${R.tau}$ the norm is $a^2+${R.D}b^2$.`, R.one ? `$a+b${R.tau}$ のノルムは $a^2+ab+${R.k}b^2$ です。` : `$a+b${R.tau}$ のノルムは $a^2+${R.D}b^2$ です。`],
          sol: [[R.one ? `$N = ${a}^2+(${a})(${b})+${R.k}\\cdot${b}^2 = ${a * a}${a * b < 0 ? '' : '+'}${a * b}+${R.k * b * b} = ${N}$.` : `$N = ${a}^2+${R.D}\\cdot${b}^2 = ${a * a}+${R.D * b * b} = ${N}$.`, R.one ? `$N = ${a}^2+(${a})(${b})+${R.k}\\cdot${b}^2 = ${a * a}${a * b < 0 ? '' : '+'}${a * b}+${R.k * b * b} = ${N}$ です。` : `$N = ${a}^2+${R.D}\\cdot${b}^2 = ${a * a}+${R.D * b * b} = ${N}$ です。`], [`This is the squared distance from $0$ to the lattice point in the plane, the quantity whose unit discs the experiment draws.`, `これは平面上で $0$ からその格子点までの距離の 2 乗で、実験が単位円板で描いている量です。`]],
          set: { d: di },
        };
      }
      if (form === 1) {
        const di = r.int(0, RINGS.length - 1), R = ring(RINGS[di]), yes = R.M < 1;
        return {
          q: [`Is $${R.tex}$${R.def} norm-Euclidean, that is, does every $z$ in the plane lie at distance less than $1$ from some lattice point?`, `$${R.tex}$${R.def} はノルムユークリッド環ですか。つまり、平面のどの $z$ も、ある格子点から距離 1 未満にありますか。`],
          a: { type: 'choice', opts: YN, v: yes ? 0 : 1, fixed: true },
          hint: ['Find the deepest hole of one cell and compare its squared distance with $1$.', '一つの基本領域で最も深い穴を求め、その距離の 2 乗を $1$ と比べます。'],
          sol: [[`The deepest hole is at squared distance $M = ${R.Mtex} \\approx ${n(R.M, 3)}$ from the lattice.`, `最も深い穴は格子から距離の 2 乗で $M = ${R.Mtex} \\approx ${n(R.M, 3)}$ のところにあります。`], [yes ? `Since $M<1$, every quotient has a lattice point within distance $1$: the ring is norm-Euclidean.` : `Since $M\\ge1$, a quotient at the hole has no lattice point within distance $1$: the norm is not a Euclidean function.`, yes ? `$M<1$ なので、どの商にも距離 1 未満の格子点があり、この環はノルムユークリッド環です。` : `$M\\ge1$ なので、穴にある商には距離 1 未満の格子点がなく、ノルムはユークリッド関数ではありません。`]],
          set: { d: di, ...cellSet(R.hole[0], R.hole[1]) },
        };
      }
      const pool = [1, 2, 4, 6, 9], di = r.pick(pool), R = ring(RINGS[di]);
      return {
        q: [`Compute the Euclidean minimum $M=\\max_z\\min_q|z-q|^2$ of $${R.tex}$${R.def}.`, `$${R.tex}$${R.def} のユークリッド最小値 $M=\\max_z\\min_q|z-q|^2$ を計算してください。`],
        a: { type: 'num', v: R.M, show: R.Mtex },
        hint: [R.one ? 'The lattice is made of triangles $0,1,\\theta$; the deepest point is the circumcenter of one.' : 'The lattice is made of rectangles $1\\times\\sqrt{|d|}$; the deepest point is the center of one.', R.one ? '格子は三角形 $0,1,\\theta$ からできています。最も深い点はその外心です。' : '格子は $1\\times\\sqrt{|d|}$ の長方形からできています。最も深い点はその中心です。'],
        sol: R.one
          ? [[`The triangle $0,1,\\theta$ has sides $1$, $|\\theta|=\\sqrt{${R.k}}$, $|\\theta-1|=\\sqrt{${R.k}}$ and height $\\tfrac{\\sqrt{${R.D}}}{2}$; its circumradius squared is $\\tfrac{(1+${R.D})^2}{16\\cdot${R.D}}$.`, `三角形 $0,1,\\theta$ の辺は $1$、$|\\theta|=\\sqrt{${R.k}}$、$|\\theta-1|=\\sqrt{${R.k}}$ で、高さは $\\tfrac{\\sqrt{${R.D}}}{2}$ です。外接円の半径の 2 乗は $\\tfrac{(1+${R.D})^2}{16\\cdot${R.D}}$ です。`], [`So $M = ${R.Mtex} \\approx ${n(R.M, 4)}$, ${R.M < 1 ? 'below $1$: norm-Euclidean' : 'at least $1$: not norm-Euclidean'}.`, `したがって $M = ${R.Mtex} \\approx ${n(R.M, 4)}$ で、${R.M < 1 ? '$1$ 未満なのでノルムユークリッド環です' : '$1$ 以上なのでノルムユークリッド環ではありません'}。`]]
          : [[`The center $\\tfrac12+\\tfrac12\\sqrt{${R.d}}$ of the rectangle is at squared distance $\\tfrac14+\\tfrac{${R.D}}{4}$ from all four corners.`, `長方形の中心 $\\tfrac12+\\tfrac12\\sqrt{${R.d}}$ は 4 つの角から距離の 2 乗が $\\tfrac14+\\tfrac{${R.D}}{4}$ です。`], [`So $M = ${R.Mtex}$, ${R.M < 1 ? 'below $1$: norm-Euclidean' : 'at least $1$: not norm-Euclidean'}.`, `したがって $M = ${R.Mtex}$ で、${R.M < 1 ? '$1$ 未満なのでノルムユークリッド環です' : '$1$ 以上なのでノルムユークリッド環ではありません'}。`]],
        set: { d: di, ...cellSet(R.hole[0], R.hole[1]) },
      };
    },
    (r) => {
      const form = r.int(0, 1), di = form === 0 ? 0 : r.pick([1, 2, 5, 6]), R = ring(RINGS[di]);
      let al, be, qq, Q0;
      for (let tries = 0; tries < 60; tries++) {
        be = [r.int(1, 3), r.nz(-2, 2)]; al = [r.int(-9, 9), r.int(-5, 5)];
        Q0 = quotient(R, al, be); qq = nearestQ(R, Q0.A / Q0.N, Q0.B / Q0.N);
        if (!qq.tie && Q0.A % Q0.N !== 0) break;
      }
      const qb = R.mul(qq.q, be), rem = [al[0] - qb[0], al[1] - qb[1]], Nr = R.norm(rem[0], rem[1]), s = Q0.A / Q0.N, t = Q0.B / Q0.N;
      const setv = { d: di, ...cellSet(s, t) };
      if (form === 0) return {
        q: [`In $\\mathbb Z[i]$ divide $\\alpha=${elt(R, al[0], al[1])}$ by $\\beta=${elt(R, be[0], be[1])}$, taking $q$ to be the Gaussian integer nearest to $\\alpha/\\beta$. What is $N(r)$ for the remainder $r=\\alpha-q\\beta$?`, `$\\mathbb Z[i]$ で $\\alpha=${elt(R, al[0], al[1])}$ を $\\beta=${elt(R, be[0], be[1])}$ で割ります。$q$ は $\\alpha/\\beta$ に最も近いガウス整数とします。余り $r=\\alpha-q\\beta$ のノルム $N(r)$ はいくつですか。`],
        a: { type: 'int', v: Nr },
        hint: ['Write $\\alpha/\\beta=\\alpha\\bar\\beta/N(\\beta)$ and round each coordinate.', '$\\alpha/\\beta=\\alpha\\bar\\beta/N(\\beta)$ と書き、各座標を丸めます。'],
        sol: [[`$\\alpha\\bar\\beta = ${elt(R, Q0.A, Q0.B)}$ and $N(\\beta)=${Q0.N}$, so $\\alpha/\\beta = ${frac(Q0.A, Q0.N)}${Q0.B < 0 ? '-' : '+'}${frac(Math.abs(Q0.B), Q0.N)}\\,i$.`, `$\\alpha\\bar\\beta = ${elt(R, Q0.A, Q0.B)}$、$N(\\beta)=${Q0.N}$ なので、$\\alpha/\\beta = ${frac(Q0.A, Q0.N)}${Q0.B < 0 ? '-' : '+'}${frac(Math.abs(Q0.B), Q0.N)}\\,i$ です。`], [`Rounding gives $q=${elt(R, qq.q[0], qq.q[1])}$ and $r=\\alpha-q\\beta=${elt(R, rem[0], rem[1])}$.`, `丸めると $q=${elt(R, qq.q[0], qq.q[1])}$、$r=\\alpha-q\\beta=${elt(R, rem[0], rem[1])}$ です。`], [`$N(r)=${Nr}<N(\\beta)=${Q0.N}$, as it must be: $N(r)=N(\\beta)\\,|\\alpha/\\beta-q|^2$ and $|\\alpha/\\beta-q|^2\\le\\tfrac12$.`, `$N(r)=${Nr}<N(\\beta)=${Q0.N}$ で、そうなるはずです。$N(r)=N(\\beta)\\,|\\alpha/\\beta-q|^2$ で、$|\\alpha/\\beta-q|^2\\le\\tfrac12$ だからです。`]],
        set: setv,
      };
      return {
        q: [`In $${R.tex}$${R.def}, let $\\alpha=${elt(R, al[0], al[1])}$ and $\\beta=${elt(R, be[0], be[1])}$. Write the lattice point $q=a+b${R.tau}$ nearest to $\\alpha/\\beta$. Give $a$ and $b$.`, `$${R.tex}$${R.def} で $\\alpha=${elt(R, al[0], al[1])}$、$\\beta=${elt(R, be[0], be[1])}$ とします。$\\alpha/\\beta$ に最も近い格子点 $q=a+b${R.tau}$ の $a$ と $b$ を答えてください。`],
        a: { type: 'tuple', v: qq.q, labels: ['$a$', '$b$'] },
        hint: [`Compute $\\alpha\\bar\\beta$ and divide by $N(\\beta)$ to get coordinates in the basis $1,${R.tau}$; then compare nearby lattice points by distance.`, `$\\alpha\\bar\\beta$ を計算して $N(\\beta)$ で割り、基底 $1,${R.tau}$ での座標を求めます。それから近くの格子点と距離を比べます。`],
        sol: [[`$\\alpha\\bar\\beta = ${elt(R, Q0.A, Q0.B)}$ and $N(\\beta) = ${Q0.N}$, so $\\alpha/\\beta = ${frac(Q0.A, Q0.N)}+(${frac(Q0.B, Q0.N)})${R.tau}$.`, `$\\alpha\\bar\\beta = ${elt(R, Q0.A, Q0.B)}$、$N(\\beta) = ${Q0.N}$ なので、$\\alpha/\\beta = ${frac(Q0.A, Q0.N)}+(${frac(Q0.B, Q0.N)})${R.tau}$ です。`], [`The nearest lattice point is $q=${elt(R, qq.q[0], qq.q[1])}$, at squared distance $${n(qq.m, 4)}$, so $r=\\alpha-q\\beta=${elt(R, rem[0], rem[1])}$ has $N(r)=${Nr}<${Q0.N}=N(\\beta)$.`, `最も近い格子点は $q=${elt(R, qq.q[0], qq.q[1])}$ で、距離の 2 乗は $${n(qq.m, 4)}$ です。したがって $r=\\alpha-q\\beta=${elt(R, rem[0], rem[1])}$ は $N(r)=${Nr}<${Q0.N}=N(\\beta)$ を満たします。`]],
        set: setv,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const one = r.chance(0.5);
        return {
          q: [one ? 'For squarefree $d<0$ with $d\\equiv1\\pmod 4$, the ring of integers is $\\mathbb Z[\\theta]$, $\\theta=\\frac{1+\\sqrt d}{2}$. Write its Euclidean minimum $M$ as a function of $D=|d|$.' : 'For squarefree $d<0$ with $d\\equiv2,3\\pmod 4$, the ring of integers is $\\mathbb Z[\\sqrt d]$. Write its Euclidean minimum $M$ as a function of $D=|d|$.', one ? '$d\\equiv1\\pmod 4$ をみたす平方因子をもたない $d<0$ について、整数環は $\\mathbb Z[\\theta]$（$\\theta=\\frac{1+\\sqrt d}{2}$）です。そのユークリッド最小値 $M$ を $D=|d|$ の式で表してください。' : '$d\\equiv2,3\\pmod 4$ をみたす平方因子をもたない $d<0$ について、整数環は $\\mathbb Z[\\sqrt d]$ です。そのユークリッド最小値 $M$ を $D=|d|$ の式で表してください。'],
          a: { type: 'expr', v: one ? '(D+1)^2/(16*D)' : '(D+1)/4', vars: ['D'], dom: { D: [3, 60] }, lhs: ['$M=$', '$M=$'] },
          hint: [one ? 'Find the circumcenter of the triangle $0$, $1$, $\\theta$, which lies on the line $\\mathrm{Re}\\,z=\\tfrac12$.' : 'The deepest point of a $1\\times\\sqrt D$ rectangle is its center.', one ? '三角形 $0$、$1$、$\\theta$ の外心を求めます。外心は直線 $\\mathrm{Re}\\,z=\\tfrac12$ の上にあります。' : '$1\\times\\sqrt D$ の長方形で最も深い点は中心です。'],
          sol: one
            ? [['Put the center at $\\tfrac12+iy$ with $h=\\tfrac{\\sqrt D}{2}$ the height of $\\theta$. Equal distances to $0$ and $\\theta$ give $\\tfrac14+y^2=(h-y)^2$, so $y=\\frac{h^2-1/4}{2h}$.', '中心を $\\tfrac12+iy$ とし、$h=\\tfrac{\\sqrt D}{2}$ を $\\theta$ の高さとします。$0$ と $\\theta$ からの距離が等しいことから $\\tfrac14+y^2=(h-y)^2$、つまり $y=\\frac{h^2-1/4}{2h}$ です。'], ['Then $M=\\tfrac14+y^2=\\frac{(D+1)^2}{16D}$, which is below $1$ only for $D<7+4\\sqrt3\\approx13.9$: the norm-Euclidean cases $D=3,7,11$.', 'すると $M=\\tfrac14+y^2=\\frac{(D+1)^2}{16D}$ で、これが $1$ 未満になるのは $D<7+4\\sqrt3\\approx13.9$ のときだけです。ノルムユークリッドなのは $D=3,7,11$ です。']]
            : [['The center $\\tfrac12+\\tfrac{\\sqrt D}{2}i$ is at squared distance $\\tfrac14+\\tfrac D4$ from all four corners.', '中心 $\\tfrac12+\\tfrac{\\sqrt D}{2}i$ は 4 つの角から距離の 2 乗が $\\tfrac14+\\tfrac D4$ です。'], ['So $M=\\frac{D+1}{4}$, below $1$ only for $D<3$: of these rings only $\\mathbb Z[i]$ and $\\mathbb Z[\\sqrt{-2}]$ are norm-Euclidean.', 'したがって $M=\\frac{D+1}{4}$ で、$1$ 未満になるのは $D<3$ のときだけです。この形の環でノルムユークリッドなのは $\\mathbb Z[i]$ と $\\mathbb Z[\\sqrt{-2}]$ だけです。']],
        };
      }
      if (form === 1) {
        const one = r.chance(0.5);
        return {
          q: [one ? 'The Euclidean minimum of $\\mathbb Z[\\frac{1+\\sqrt d}{2}]$, $d=-D\\equiv1\\pmod 4$, is $\\frac{(D+1)^2}{16D}$. Find the largest real $D_0$ such that $M<1$ for all $3\\le D<D_0$.' : 'The Euclidean minimum of $\\mathbb Z[\\sqrt{-D}]$ is $\\frac{D+1}{4}$. Find the real $D_0$ such that $M<1$ exactly when $D<D_0$.', one ? '$\\mathbb Z[\\frac{1+\\sqrt d}{2}]$（$d=-D\\equiv1\\pmod 4$）のユークリッド最小値は $\\frac{(D+1)^2}{16D}$ です。$3\\le D<D_0$ のすべてで $M<1$ となる最大の実数 $D_0$ を求めてください。' : '$\\mathbb Z[\\sqrt{-D}]$ のユークリッド最小値は $\\frac{D+1}{4}$ です。$D<D_0$ のとき、そしてそのときに限り $M<1$ となる実数 $D_0$ を求めてください。'],
          a: one ? { type: 'num', v: 7 + 4 * Math.sqrt(3), show: '7+4\\sqrt3' } : { type: 'num', v: 3 },
          hint: [one ? 'Solve $(D+1)^2=16D$.' : 'Solve $D+1=4$.', one ? '$(D+1)^2=16D$ を解きます。' : '$D+1=4$ を解きます。'],
          sol: one
            ? [['$(D+1)^2<16D$ means $D^2-14D+1<0$, whose roots are $7\\pm4\\sqrt3$.', '$(D+1)^2<16D$ は $D^2-14D+1<0$ で、その根は $7\\pm4\\sqrt3$ です。'], ['So $D_0=7+4\\sqrt3\\approx13.93$; the squarefree $D\\equiv3\\pmod 4$ below it are $3,7,11$, and $D=15,19,\\ldots$ all fail.', 'したがって $D_0=7+4\\sqrt3\\approx13.93$ です。これより小さい平方因子をもたない $D\\equiv3\\pmod 4$ は $3,7,11$ で、$D=15,19,\\ldots$ はすべて失敗します。']]
            : [['$\\frac{D+1}{4}<1$ means $D<3$.', '$\\frac{D+1}{4}<1$ は $D<3$ と同じです。'], ['So $D_0=3$: only $D=1,2$ work, and $\\mathbb Z[\\sqrt{-5}]$, with $M=\\tfrac32$, is far from norm-Euclidean.', 'したがって $D_0=3$ で、うまくいくのは $D=1,2$ だけです。$M=\\tfrac32$ の $\\mathbb Z[\\sqrt{-5}]$ はノルムユークリッドからほど遠い環です。']],
          set: { d: one ? 6 : 1 },
        };
      }
      const D0 = r.pick([5, 6]), R = ring(-D0), a = 2 * r.int(-2, 2) + 1, b = r.pick([-1, 1]), di = RINGS.indexOf(-D0);
      const best = 4 * R.M;
      return {
        q: [`In $\\mathbb Z[\\sqrt{-${D0}}]$ let $\\alpha=${elt(R, a, b)}$ and $\\beta=2$. What is the smallest value of $N(\\alpha-q\\beta)$ over all $q\\in\\mathbb Z[\\sqrt{-${D0}}]$?`, `$\\mathbb Z[\\sqrt{-${D0}}]$ で $\\alpha=${elt(R, a, b)}$、$\\beta=2$ とします。$q\\in\\mathbb Z[\\sqrt{-${D0}}]$ 全体にわたる $N(\\alpha-q\\beta)$ の最小値はいくつですか。`],
        a: { type: 'int', v: best },
        hint: ['$N(\\alpha-q\\beta)=N(\\beta)\\,|\\alpha/\\beta-q|^2$, and $\\alpha/\\beta$ sits at a deepest hole.', '$N(\\alpha-q\\beta)=N(\\beta)\\,|\\alpha/\\beta-q|^2$ で、$\\alpha/\\beta$ は最も深い穴にあります。'],
        sol: [[`$\\alpha/2$ has both coordinates in $\\tfrac12+\\mathbb Z$, the center of a $1\\times\\sqrt{${D0}}$ rectangle, at squared distance $\\tfrac14+\\tfrac{${D0}}{4}=${R.Mtex}$ from the nearest lattice points.`, `$\\alpha/2$ は両方の座標が $\\tfrac12+\\mathbb Z$ にあり、$1\\times\\sqrt{${D0}}$ の長方形の中心です。最も近い格子点までの距離の 2 乗は $\\tfrac14+\\tfrac{${D0}}{4}=${R.Mtex}$ です。`], [`So the least remainder norm is $4\\cdot${R.Mtex}=${best}>4=N(\\beta)$: no division with smaller remainder exists, and the norm is not a Euclidean function here.`, `したがって余りのノルムの最小値は $4\\cdot${R.Mtex}=${best}>4=N(\\beta)$ です。余りが小さくなる割り算は存在せず、ここではノルムはユークリッド関数ではありません。`]],
        set: { d: di, s: 0.5, t: 0.5 },
      };
    },
  ];

  /* ---------------- fd-side-divisor ---------------- */
  const pickU = (r, R) => { let u; do { u = [r.int(-3, 3), r.int(-3, 3)]; } while (R.norm(u[0], u[1]) <= 1); return u; };
  Q['fd-side-divisor'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const ri = r.int(0, MZ.length - 1), R = ring(MZ[ri]), u = pickU(r, R), N = R.norm(u[0], u[1]);
        return {
          q: [`In $${R.tex}$${R.def}, how many residue classes does $${R.tex}/(u)$ have for $u=${elt(R, u[0], u[1])}$?`, `$${R.tex}$${R.def} で $u=${elt(R, u[0], u[1])}$ とするとき、$${R.tex}/(u)$ には剰余類がいくつありますか。`],
          a: { type: 'int', v: N },
          hint: ['The ideal $(u)$ is a sublattice whose cell has $N(u)$ times the area of a cell of the ring.', 'イデアル $(u)$ は部分格子で、その基本領域の面積は環の基本領域の $N(u)$ 倍です。'],
          sol: [[`$|${R.tex}/(u)|=N(u)$, because multiplication by $u$ scales areas by $|u|^2=N(u)$.`, `$u$ を掛けると面積が $|u|^2=N(u)$ 倍になるので、$|${R.tex}/(u)|=N(u)$ です。`], [`Here $N(${elt(R, u[0], u[1])})=${N}$, so there are ${N} classes, as many as lattice points in one dashed cell.`, `ここでは $N(${elt(R, u[0], u[1])})=${N}$ なので、類は ${N} 個あります。破線の基本領域一つに入る格子点の数と同じです。`]],
          set: { r: ri, ua: u[0], ub: u[1] },
        };
      }
      if (form === 1) {
        const ri = r.int(0, MZ.length - 1), R = ring(MZ[ri]), w = R.units.length;
        return {
          q: [`How many units does $${R.tex}$${R.def} have?`, `$${R.tex}$${R.def} の単元はいくつありますか。`],
          a: { type: 'int', v: w },
          hint: ['A unit is an element of norm $1$.', '単元はノルム $1$ の元です。'],
          sol: [[R.one ? `Solve $a^2+ab+${R.k}b^2=1$.` : `Solve $a^2+${R.D}b^2=1$.`, R.one ? `$a^2+ab+${R.k}b^2=1$ を解きます。` : `$a^2+${R.D}b^2=1$ を解きます。`], [w === 4 ? 'The solutions are $\\pm1,\\pm i$: four units.' : w === 6 ? 'The solutions are $\\pm1,\\pm\\omega,\\pm\\omega^2$: six units, the sixth roots of unity.' : `Only $b=0$, $a=\\pm1$ works: two units, $\\pm1$.`, w === 4 ? '解は $\\pm1,\\pm i$ で、単元は 4 個です。' : w === 6 ? '解は $\\pm1,\\pm\\omega,\\pm\\omega^2$ で、単元は 1 の 6 乗根の 6 個です。' : `$b=0$、$a=\\pm1$ だけが解で、単元は $\\pm1$ の 2 個です。`]],
          set: { r: ri },
        };
      }
      const ri = r.int(3, 6), R = ring(MZ[ri]);
      let m = 0; for (let n0 = 2; n0 < 40 && !m; n0++) for (let a = -8; a <= 8 && !m; a++) for (let b = -8; b <= 8; b++) if (R.norm(a, b) === n0) { m = n0; break; }
      return {
        q: [`What is the smallest norm $N(x)>1$ of an element $x$ of $${R.tex}$${R.def}?`, `$${R.tex}$${R.def} の元 $x$ のノルムで、$N(x)>1$ となる最小の値はいくつですか。`],
        a: { type: 'int', v: m },
        hint: [`$N(a+b\\theta)=a^2+ab+${R.k}b^2$; try $b=0$ first, then note that $b\\ne0$ forces $N\\ge${R.k}-\\tfrac14$.`, `$N(a+b\\theta)=a^2+ab+${R.k}b^2$ です。まず $b=0$ を試し、$b\\ne0$ なら $N\\ge${R.k}-\\tfrac14$ となることに注目します。`],
        sol: [[`With $b=0$ the norms are the squares $a^2=1,4,9,\\ldots$. With $b\\ne0$, $N=(a+\\tfrac b2)^2+(${R.k}-\\tfrac14)b^2\\ge${R.k}-\\tfrac14$, so $N\\ge${R.k}$.`, `$b=0$ ならノルムは平方数 $a^2=1,4,9,\\ldots$ です。$b\\ne0$ なら $N=(a+\\tfrac b2)^2+(${R.k}-\\tfrac14)b^2\\ge${R.k}-\\tfrac14$ なので $N\\ge${R.k}$ です。`], [m <= 3 ? `So the smallest norm above $1$ is $${m}=${R.k}$, attained by $\\theta$: an element of norm at most $3$ exists, the size a universal side divisor needs.` : `So the smallest norm above $1$ is $${m}$, the norm of $2$: the values $2$ and $3$ never occur, so no element is small enough to be a universal side divisor.`, m <= 3 ? `したがって $1$ より大きい最小のノルムは $${m}=${R.k}$ で、$\\theta$ がそれを与えます。普遍側約数に必要な、ノルム $3$ 以下の元が存在します。` : `したがって $1$ より大きい最小のノルムは $2$ のノルム $${m}$ です。$2$ と $3$ は決して現れないので、普遍側約数になれるほど小さい元はありません。`]],
        set: { r: ri, ua: 2, ub: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2), ri = r.int(0, MZ.length - 1), R = ring(MZ[ri]), u = pickU(r, R), N = R.norm(u[0], u[1]), cv = covered(R, u), usd = cv === N;
      const intro = [`In $${R.tex}$${R.def}, let $u=${elt(R, u[0], u[1])}$, with $N(u)=${N}$.`, `$${R.tex}$${R.def} で $u=${elt(R, u[0], u[1])}$ とします。$N(u)=${N}$ です。`];
      const unitsTex = R.units.length === 4 ? '\\pm1,\\pm i' : R.units.length === 6 ? '\\pm1,\\pm\\omega,\\pm\\omega^2' : '\\pm1';
      const sol0 = [`The candidates are $0$ and the ${R.units.length} units $${unitsTex}$; their classes mod $u$ are found from $x\\bar u$ modulo $N(u)$.`, `候補は $0$ と ${R.units.length} 個の単元 $${unitsTex}$ です。$u$ を法とする類は、$x\\bar u$ を $N(u)$ で割った余りから求めます。`];
      if (form === 0) return {
        q: [`${intro[0]} How many of the ${N} residue classes mod $u$ contain $0$ or a unit?`, `${intro[1]}$u$ を法とする ${N} 個の剰余類のうち、$0$ か単元を含むものはいくつありますか。`],
        a: { type: 'int', v: cv },
        hint: ['Two elements are in the same class exactly when their difference is a multiple of $u$.', '二つの元が同じ類に入るのは、差が $u$ の倍数のときに限ります。'],
        sol: [sol0, [`They fill ${cv} distinct classes${usd ? ', which is all of them: $u$ is a universal side divisor' : `, leaving ${N - cv} class${N - cv > 1 ? 'es' : ''} with neither`}.`, `それらは ${cv} 個の異なる類を占めます${usd ? '。これは全部の類なので、$u$ は普遍側約数です' : `。どちらも含まない類が ${N - cv} 個残ります`}。`]],
        set: { r: ri, ua: u[0], ub: u[1] },
      };
      if (form === 1) return {
        q: [`${intro[0]} Is $u$ a universal side divisor, that is, does every residue class mod $u$ contain $0$ or a unit?`, `${intro[1]}$u$ は普遍側約数ですか。つまり、$u$ を法とするどの剰余類も $0$ か単元を含みますか。`],
        a: { type: 'choice', opts: YN, v: usd ? 0 : 1, fixed: true },
        hint: [`There are $N(u)=${N}$ classes, and only ${R.units.length + 1} candidates.`, `類は $N(u)=${N}$ 個あり、候補は ${R.units.length + 1} 個しかありません。`],
        sol: [sol0, [usd ? `They cover all ${N} classes, so $u$ is a universal side divisor.` : `They cover only ${cv} of the ${N} classes, so $u$ is not a universal side divisor.`, usd ? `${N} 個の類をすべて占めるので、$u$ は普遍側約数です。` : `${N} 個の類のうち ${cv} 個しか占めないので、$u$ は普遍側約数ではありません。`]],
        set: { r: ri, ua: u[0], ub: u[1] },
      };
      return {
        q: [`${intro[0]} How many residue classes mod $u$ contain neither $0$ nor a unit?`, `${intro[1]}$u$ を法とする剰余類のうち、$0$ も単元も含まないものはいくつありますか。`],
        a: { type: 'int', v: N - cv },
        hint: ['Count the classes of $0$ and of the units, then subtract from $N(u)$.', '$0$ と単元の類を数え、$N(u)$ から引きます。'],
        sol: [sol0, [`They occupy ${cv} classes, so $${N}-${cv}=${N - cv}$ classes are left gray in the figure.`, `それらは ${cv} 個の類を占めるので、図で灰色に残る類は $${N}-${cv}=${N - cv}$ 個です。`]],
        set: { r: ri, ua: u[0], ub: u[1] },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const D0 = r.pick([19, 43, 67, 163]), k = (1 + D0) / 4;
        return {
          q: [`In $\\mathbb Z[\\theta]$, $\\theta=\\frac{1+\\sqrt{-${D0}}}{2}$, the norm is $N(a+b\\theta)=a^2+ab+${k}b^2$. What is the smallest value of $N$ over the elements with $b\\ne0$?`, `$\\mathbb Z[\\theta]$（$\\theta=\\frac{1+\\sqrt{-${D0}}}{2}$）のノルムは $N(a+b\\theta)=a^2+ab+${k}b^2$ です。$b\\ne0$ の元についての $N$ の最小値はいくつですか。`],
          a: { type: 'int', v: k },
          hint: ['Complete the square in $a$.', '$a$ について平方完成します。'],
          sol: [[`$N=(a+\\tfrac b2)^2+\\tfrac{${D0}}{4}b^2\\ge\\tfrac{${D0}}{4}$ for $b\\ne0$, and $a^2+ab$ is an integer, so $N\\ge${k}$, attained at $b=1$, $a=0$ or $a=-1$.`, `$b\\ne0$ なら $N=(a+\\tfrac b2)^2+\\tfrac{${D0}}{4}b^2\\ge\\tfrac{${D0}}{4}$ で、$a^2+ab$ は整数なので $N\\ge${k}$ です。$b=1$、$a=0$ または $a=-1$ で等号が成り立ちます。`], [`So the only norms below ${k} are the squares $1$ and $4$${k > 9 ? ', $9$' : ''}: the values $2$ and $3$ that a universal side divisor would need never occur, and $\\mathbb Z[\\theta]$ is not Euclidean, though it is a PID.`, `したがって ${k} 未満のノルムは平方数 $1$、$4$${k > 9 ? '、$9$' : ''} だけです。普遍側約数に必要な値 $2$ と $3$ は決して現れず、$\\mathbb Z[\\theta]$ は単項イデアル整域ですがユークリッド整域ではありません。`]],
          ...(D0 <= 43 ? { set: { r: D0 === 19 ? 5 : 6, ua: 0, ub: 1 } } : {}),
        };
      }
      if (form === 1) {
        const ri = r.int(0, MZ.length - 1), R = ring(MZ[ri]), w = R.units.length;
        return {
          q: [`In $${R.tex}$${R.def}, what is the largest possible norm $N(u)$ of a universal side divisor $u$?`, `$${R.tex}$${R.def} で、普遍側約数 $u$ のノルム $N(u)$ としてありうる最大の値はいくつですか。`],
          a: { type: 'int', v: 1 + w },
          hint: ['Every class must contain $0$ or a unit, and there are $N(u)$ classes.', 'どの類も $0$ か単元を含まなければならず、類は $N(u)$ 個あります。'],
          sol: [[`The ${w} units and $0$ can fill at most $${w + 1}$ classes, so $N(u)=|R/(u)|\\le${w + 1}$.`, `${w} 個の単元と $0$ が占められる類は高々 $${w + 1}$ 個なので、$N(u)=|R/(u)|\\le${w + 1}$ です。`], [`So a universal side divisor has norm at most $${w + 1}$; this finite search is what makes Motzkin's test decisive.`, `したがって普遍側約数のノルムは高々 $${w + 1}$ です。この有限の探索で済むことが、モツキンの判定法を決定的にしています。`]],
          set: { r: ri },
        };
      }
      const ri = r.int(0, 4), R = ring(MZ[ri]), lim = 1 + R.units.length, nn = r.int(2, lim);
      let cnt = 0, any = 0;
      for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (R.norm(a, b) === nn) { any++; if (covered(R, [a, b]) === nn) cnt++; }
      return {
        q: [`In $${R.tex}$${R.def}, how many elements of norm $${nn}$ are universal side divisors?`, `$${R.tex}$${R.def} で、ノルム $${nn}$ の元のうち普遍側約数はいくつありますか。`],
        a: { type: 'int', v: cnt },
        hint: ['List the elements of that norm (there may be none), then test one from each set of associates and conjugates: the property is unchanged by multiplying by a unit or conjugating.', 'そのノルムの元を列挙し（ないこともあります）、単元倍と共役で移り合うものから一つずつ調べます。この性質は単元を掛けても共役をとっても変わりません。'],
        sol: [[any ? `There are ${any} elements of norm $${nn}$.` : `No element has norm $${nn}$.`, any ? `ノルム $${nn}$ の元は ${any} 個あります。` : `ノルム $${nn}$ の元はありません。`], [any ? `${cnt === any ? 'Each' : cnt ? `${cnt} of them` : 'None of them'} ${cnt === 1 ? 'has' : 'have'} the residue classes mod $u$ filled by $0$ and the units, so the answer is ${cnt}.` : 'So the answer is 0.', any ? `そのうち ${cnt} 個で、$u$ を法とする類が $0$ と単元で埋まります。答えは ${cnt} です。` : 'したがって答えは 0 です。']],
        set: { r: ri },
      };
    },
  ];

  /* ---------------- fd-irreducible ---------------- */
  // all partitions of m into parts (descending)
  const partitions = (m, max = m) => { if (m === 0) return [[]]; const out = []; for (let k = Math.min(m, max); k >= 1; k--) for (const p of partitions(m - k, k)) out.push([k, ...p]); return out; };
  // can the multiset `fine` be grouped into blocks with sums `coarse`?
  function refines(fine, coarse) {
    const go = (i, sums) => { if (i === fine.length) return sums.every((s, j) => s === coarse[j]); const seen = new Set(); for (let j = 0; j < coarse.length; j++) { if (sums[j] + fine[i] > coarse[j] || seen.has(coarse[j] - sums[j])) continue; seen.add(coarse[j] - sums[j]); sums[j] += fine[i]; if (go(i + 1, sums)) return true; sums[j] -= fine[i]; } return false; };
    return go(0, coarse.map(() => 0));
  }
  Q['fd-irreducible'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.int(2, 6), m = r.int(2, 4), g = Array.from({ length: m + 1 }, () => r.int(-6, 6)); g[m] = r.nz(1, 5);
        let gg = 0; g.forEach((x) => { gg = gcd(gg, x); }); const prim = g.map((x) => x / gg), f = prim.map((x) => c * x);
        return {
          q: [`What is the content (the gcd of the coefficients, taken positive) of $f(x)=${texPoly(f)}$?`, `$f(x)=${texPoly(f)}$ の容量（係数の最大公約数、正にとる）はいくつですか。`],
          a: { type: 'int', v: c },
          hint: ['Take the gcd of all the coefficients.', 'すべての係数の最大公約数をとります。'],
          sol: [[`The gcd of $${f.filter((x) => x).map(Math.abs).join(',')}$ is ${c}, so $f=${c}\\,(${texPoly(prim)})$ with a primitive second factor.`, `$${f.filter((x) => x).map(Math.abs).join(',')}$ の最大公約数は ${c} なので、$f=${c}\\,(${texPoly(prim)})$ で、後ろの因数は原始多項式です。`], [`Gauss's lemma says a product of primitive polynomials is primitive; so in $\\mathbb Z[x]$ the non-unit ${c} is a genuine factor of $f$, while over $\\mathbb Q$ it is a unit.`, `ガウスの補題によれば原始多項式の積は原始多項式です。$\\mathbb Z[x]$ では単元でない ${c} が $f$ の本物の因数ですが、$\\mathbb Q$ 上では単元です。`]],
        };
      }
      if (form === 1) {
        const p = r.pick([2, 3, 5, 7]), m = r.int(2, 5), kind = r.int(0, 3);
        const f = Array.from({ length: m + 1 }, () => p * r.int(-3, 3)); f[m] = r.pick([1, 2, 3, 4, 5, 6].filter((x) => x % p)) * r.sign();
        f[0] = p * r.pick([1, 2, 3, 4, 5, 6, 7].filter((x) => x % p)) * r.sign();
        if (kind === 1) f[0] = p * p * r.nz(-2, 2);
        if (kind === 2) { const j = r.int(1, m - 1); f[j] = p * r.int(-2, 2) + r.pick([1, -1]); }
        if (kind === 3) f[m] = p * r.nz(-2, 2);
        const yes = eis(f, p);
        const why = f[m] % p === 0 ? [`$${p}$ divides the leading coefficient`, `$${p}$ が最高次の係数を割り切ります`] : !f.slice(0, m).every((c) => c % p === 0) ? [`some lower coefficient is not divisible by $${p}$`, `$${p}$ で割り切れない低次の係数があります`] : f[0] % (p * p) === 0 ? [`$${p}^2$ divides the constant term`, `$${p}^2$ が定数項を割り切ります`] : [`all three conditions hold`, `三つの条件がすべて成り立ちます`];
        return {
          q: [`Is $f(x)=${texPoly(f)}$ Eisenstein at $p=${p}$?`, `$f(x)=${texPoly(f)}$ は $p=${p}$ でアイゼンシュタイン多項式ですか。`],
          a: { type: 'choice', opts: YN, v: yes ? 0 : 1, fixed: true },
          hint: ['Check: $p$ does not divide the leading coefficient, $p$ divides every other coefficient, $p^2$ does not divide the constant term.', '最高次の係数を $p$ が割り切らないこと、ほかのすべての係数を $p$ が割り切ること、定数項を $p^2$ が割り切らないことを確かめます。'],
          sol: [[`Here ${why[0]}.`, `ここでは${why[1]}。`], [yes ? `So $f$ is Eisenstein at $${p}$, and therefore irreducible over $\\mathbb Q$: its ${p}-adic Newton polygon is the single segment from $(0,1)$ to $(${m},0)$.` : `So the criterion does not apply at $${p}$; that says nothing about whether $f$ is irreducible.`, yes ? `したがって $f$ は $${p}$ でアイゼンシュタイン多項式で、$\\mathbb Q$ 上既約です。その ${p} 進ニュートン多角形は $(0,1)$ から $(${m},0)$ への一本の線分です。` : `したがって $${p}$ ではこの判定法は使えません。これは $f$ が既約かどうかについて何も言いません。`]],
        };
      }
      const pi = r.int(0, 7), pj = r.int(0, PSEL.length - 1), p = PSEL[pj], f = POLYS[pi];
      let roots = 0; for (let x = 0; x < p; x++) if (mod(evalP(f, x), p) === 0) roots++;
      return {
        q: [`How many roots does $${texPoly(f)}$ have in $\\mathbb F_{${p}}$, counted without multiplicity?`, `$${texPoly(f)}$ は $\\mathbb F_{${p}}$ に根をいくつもちますか（重複は数えません）。`],
        a: { type: 'int', v: roots },
        hint: [`Evaluate at $x=0,1,\\ldots,${p - 1}$ modulo $${p}$.`, `$x=0,1,\\ldots,${p - 1}$ を代入し、$${p}$ で割った余りを調べます。`],
        sol: [[`The values mod $${p}$ at $x=0,\\ldots,${p - 1}$ are $${Array.from({ length: p }, (_, x) => mod(evalP(f, x), p)).join(',')}$.`, `$x=0,\\ldots,${p - 1}$ での値を $${p}$ で割った余りは $${Array.from({ length: p }, (_, x) => mod(evalP(f, x), p)).join(',')}$ です。`], [`So there ${roots === 1 ? 'is 1 root' : `are ${roots} roots`}, and that many distinct linear factors in the factorization mod $${p}$ shown in the figure.`, `したがって根は ${roots} 個で、図の $${p}$ を法とする分解には、それだけの異なる 1 次因数があります。`]],
        set: { poly: pi, p: pj, a: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b = r.int(-4, 4), c = r.nz(-5, 5), e = r.int(-3, 3), a = r.nz(-3, 3), f = [c, b, e, 1], g = shift(f, a);
        return {
          q: [`Let $f(x)=${texPoly(f)}$. Write out $f(x${a > 0 ? '+' : '-'}${Math.abs(a)})$ as a polynomial in $x$.`, `$f(x)=${texPoly(f)}$ とします。$f(x${a > 0 ? '+' : '-'}${Math.abs(a)})$ を $x$ の多項式として展開してください。`],
          a: { type: 'expr', v: exprPoly(g), vars: ['x'], dom: { x: [-2, 2] }, lhs: [`$f(x${a > 0 ? '+' : '-'}${Math.abs(a)})=$`, `$f(x${a > 0 ? '+' : '-'}${Math.abs(a)})=$`] },
          hint: ['The new constant term is $f(a)$; the new coefficients are $f^{(k)}(a)/k!$.', '新しい定数項は $f(a)$、新しい係数は $f^{(k)}(a)/k!$ です。'],
          sol: [[`$f(${a})=${g[0]}$, $f'(${a})=${g[1]}$, $f''(${a})/2=${g[2]}$, and the leading coefficient stays $1$.`, `$f(${a})=${g[0]}$、$f'(${a})=${g[1]}$、$f''(${a})/2=${g[2]}$ で、最高次の係数は $1$ のままです。`], [`So $f(x${a > 0 ? '+' : '-'}${Math.abs(a)})=${texPoly(g)}$. A shift does not change irreducibility, which is why Eisenstein's criterion may be tried on every shift.`, `したがって $f(x${a > 0 ? '+' : '-'}${Math.abs(a)})=${texPoly(g)}$ です。ずらしても既約性は変わらないので、アイゼンシュタインの判定法はどのずらしにも試せます。`]],
        };
      }
      if (form === 1) {
        const p = r.pick([3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41]), cnt = p % 8 === 1 ? 4 : 2, pj = PSEL.indexOf(p);
        return {
          q: [`Into how many irreducible factors does $x^4+1$ split modulo $p=${p}$?`, `$x^4+1$ は $p=${p}$ を法としていくつの既約因数に分かれますか。`],
          a: { type: 'int', v: cnt },
          hint: ['A root of $x^4+1$ is an element of order $8$ in $\\mathbb F_{p^k}^\\times$, a cyclic group of order $p^k-1$.', '$x^4+1$ の根は $\\mathbb F_{p^k}^\\times$ の位数 $8$ の元で、この群は位数 $p^k-1$ の巡回群です。'],
          sol: [[`$p^2-1$ is divisible by $8$ for every odd $p$, so all roots lie in $\\mathbb F_{p^2}$ and every factor has degree $1$ or $2$.`, `奇素数 $p$ ではいつも $p^2-1$ が $8$ で割り切れるので、根はすべて $\\mathbb F_{p^2}$ にあり、因数の次数は $1$ か $2$ です。`], [p % 8 === 1 ? `Since $${p}\\equiv1\\pmod 8$, the roots already lie in $\\mathbb F_{${p}}$: four linear factors.` : `Since $${p}\\equiv${p % 8}\\pmod 8$, no root lies in $\\mathbb F_{${p}}$: two quadratic factors. So $x^4+1$, irreducible over $\\mathbb Q$, is reducible mod every prime.`, p % 8 === 1 ? `$${p}\\equiv1\\pmod 8$ なので、根はすでに $\\mathbb F_{${p}}$ にあり、1 次因数が 4 個です。` : `$${p}\\equiv${p % 8}\\pmod 8$ なので $\\mathbb F_{${p}}$ に根はなく、2 次因数が 2 個です。$\\mathbb Q$ 上既約な $x^4+1$ は、どの素数を法としても可約なのです。`]],
          ...(pj >= 0 ? { set: { poly: 0, p: pj, a: 1 } } : {}),
        };
      }
      const which = r.int(0, 1), m = which ? 9 : 5, deg0 = which ? 6 : 4;
      const p = r.pick([2, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43].filter((x) => x % m && x !== 3 && x !== 5)), o = ord(p, m), pj = PSEL.indexOf(p);
      return {
        q: [`Into how many irreducible factors does the cyclotomic polynomial $\\Phi_{${m}}(x)=${which ? 'x^6+x^3+1' : 'x^4+x^3+x^2+x+1'}$ split modulo $p=${p}$?`, `円分多項式 $\\Phi_{${m}}(x)=${which ? 'x^6+x^3+1' : 'x^4+x^3+x^2+x+1'}$ は $p=${p}$ を法としていくつの既約因数に分かれますか。`],
        a: { type: 'int', v: deg0 / o },
        hint: [`Each factor has degree equal to the order of $p$ modulo ${m}.`, `どの因数の次数も、${m} を法とする $p$ の位数に等しくなります。`],
        sol: [[`The roots are the primitive ${m}th roots of unity; one lies in $\\mathbb F_{p^k}$ exactly when $${m}\\mid p^k-1$. The order of $${p}$ mod $${m}$ is ${o}.`, `根は 1 の原始 ${m} 乗根で、それが $\\mathbb F_{p^k}$ に入るのは $${m}\\mid p^k-1$ のときに限ります。$${m}$ を法とする $${p}$ の位数は ${o} です。`], [`So every factor has degree ${o}, and there are $${deg0}/${o}=${deg0 / o}$ of them.`, `したがってどの因数も次数 ${o} で、因数は $${deg0}/${o}=${deg0 / o}$ 個です。`]],
        ...(pj >= 0 ? { set: { poly: which ? 7 : 2, p: pj, a: 1 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        // an Eisenstein quadratic or cubic, disguised by a shift; find the shift back
        for (let tries = 0; ; tries++) {
          const p = r.pick([2, 3, 5]), m = r.int(2, 3), a0 = r.int(0, p - 1);
          const g = Array.from({ length: m + 1 }, () => p * r.int(-2, 2)); g[m] = 1; g[0] = p * r.pick([1, -1, 2, -2, 3].filter((x) => x % p));
          const f = shift(g, -a0), good = [];
          for (let a = 0; a < p; a++) if (eis(shift(f, a), p)) good.push(a);
          if ((good.length === 1 && a0 > 0 && f.slice(0, m).some((c) => c % p)) || tries > 40) {
            const ga = shift(f, good[0]);
            return {
              q: [`Find the shift $a\\in\\{0,1,\\ldots,${p - 1}\\}$ for which $f(x+a)$ is Eisenstein at $p=${p}$, where $f(x)=${texPoly(f)}$.`, `$f(x)=${texPoly(f)}$ とします。$f(x+a)$ が $p=${p}$ でアイゼンシュタイン多項式になるずらし $a\\in\\{0,1,\\ldots,${p - 1}\\}$ を求めてください。`],
              a: { type: 'int', v: good[0] },
              hint: ['Modulo $p$, an Eisenstein polynomial is $x^m$; so $f(x)\\equiv(x-a)^m$ and $a$ is the root of $f$ mod $p$.', '$p$ を法とすると、アイゼンシュタイン多項式は $x^m$ です。したがって $f(x)\\equiv(x-a)^m$ で、$a$ は $p$ を法とする $f$ の根です。'],
              sol: [[`Modulo $${p}$, $f(x)\\equiv(x-${good[0]})^{${m}}$, so the only candidate is $a=${good[0]}$.`, `$${p}$ を法とすると $f(x)\\equiv(x-${good[0]})^{${m}}$ なので、候補は $a=${good[0]}$ だけです。`], [`Indeed $f(x+${good[0]})=${texPoly(ga)}$: the lower coefficients are multiples of $${p}$ and the constant term $${ga[0]}$ is not a multiple of $${p * p}$. So $f$ is irreducible over $\\mathbb Q$.`, `実際 $f(x+${good[0]})=${texPoly(ga)}$ で、低次の係数は $${p}$ の倍数、定数項 $${ga[0]}$ は $${p * p}$ の倍数ではありません。したがって $f$ は $\\mathbb Q$ 上既約です。`]],
            };
          }
        }
      }
      if (form === 1) {
        let b, c, Dl;
        do { b = r.nz(-6, 6); c = r.nz(-6, 6); Dl = -4 * b ** 3 - 27 * c * c; } while (Dl === 0);
        const sq = Dl > 0 && Number.isInteger(Math.sqrt(Dl));
        return {
          q: [`Compute the discriminant $\\Delta=-4b^3-27c^2$ of $f(x)=${texPoly([c, b, 0, 1])}$.`, `$f(x)=${texPoly([c, b, 0, 1])}$ の判別式 $\\Delta=-4b^3-27c^2$ を計算してください。`],
          a: { type: 'int', v: Dl },
          hint: [`Here $b=${b}$ and $c=${c}$.`, `ここでは $b=${b}$、$c=${c}$ です。`],
          sol: [[`$\\Delta=-4(${b})^3-27(${c})^2=${-4 * b ** 3}-${27 * c * c}=${Dl}$.`, `$\\Delta=-4(${b})^3-27(${c})^2=${-4 * b ** 3}-${27 * c * c}=${Dl}$ です。`], [`The primes dividing $\\Delta$ are where a factor repeats mod $p$.${sq ? ' $\\Delta$ is a square, so if $f$ is irreducible its Galois group is cyclic and only the patterns $[1,1,1]$ and $[3]$ occur.' : ' $\\Delta$ is not a square, so if $f$ is irreducible its Galois group is $S_3$ and the pattern $[1,2]$ appears for about half the primes.'}`, `$\\Delta$ を割り切る素数では、$p$ を法として因数が重複します。${sq ? '$\\Delta$ は平方数なので、$f$ が既約ならガロア群は巡回群で、パターンは $[1,1,1]$ と $[3]$ だけです。' : '$\\Delta$ は平方数でないので、$f$ が既約ならガロア群は $S_3$ で、パターン $[1,2]$ がおよそ半分の素数で現れます。'}`]],
        };
      }
      const m = r.pick([4, 5, 6]), parts = partitions(m), pick2 = () => r.pick(parts);
      const A = pick2(), B = pick2();
      const compat = parts.filter((c) => refines(A, c) && refines(B, c));
      const irr = compat.length === 1;
      const fmtP = (x) => `[${x.join(',')}]`;
      return {
        q: [`A monic $f\\in\\mathbb Z[x]$ of degree $${m}$ factors modulo $3$ with degrees $${fmtP(A)}$ and modulo $5$ with degrees $${fmtP(B)}$ (both squarefree). What can you conclude over $\\mathbb Q$?`, `次数 $${m}$ のモニックな $f\\in\\mathbb Z[x]$ が、$3$ を法として次数 $${fmtP(A)}$、$5$ を法として次数 $${fmtP(B)}$ に分解します（どちらも重複なし）。$\\mathbb Q$ 上について何が結論できますか。`],
        a: { type: 'choice', opts: [['$f$ is irreducible', '$f$ は既約'], ['$f$ is reducible', '$f$ は可約'], ['These patterns do not decide it', 'これらのパターンでは決まらない']], v: irr ? 0 : 2, fixed: true },
        hint: ['A factorization over $\\mathbb Z$ reduces to one mod $p$, so each factor degree over $\\mathbb Z$ must be a sum of some of the degrees mod $p$, for both primes at once.', '$\\mathbb Z$ 上の因数分解は $p$ を法として還元されるので、$\\mathbb Z$ 上の各因数の次数は、どちらの素数についても $p$ を法とする次数のいくつかの和でなければなりません。'],
        sol: [[`The degree patterns over $\\mathbb Z$ compatible with both are ${compat.map((c) => '$' + fmtP(c) + '$').join(', ')}.`, `両方と両立する $\\mathbb Z$ 上の次数のパターンは ${compat.map((c) => '$' + fmtP(c) + '$').join('、')} です。`], [irr ? `Only $[${m}]$ survives, so $f$ is irreducible.` : `More than $[${m}]$ survives, so these two primes cannot prove irreducibility; and no pattern mod $p$ can ever prove reducibility (think of $x^4+1$).`, irr ? `残るのは $[${m}]$ だけなので、$f$ は既約です。` : `$[${m}]$ 以外も残るので、この二つの素数では既約性を示せません。また、$p$ を法とするパターンから可約性が示されることは決してありません（$x^4+1$ を思い出してください）。`]],
      };
    },
  ];
})();
