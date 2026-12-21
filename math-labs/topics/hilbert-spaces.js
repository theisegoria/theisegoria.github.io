'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, SQ2 = Math.SQRT2;
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));
  const sci = (x, d = 2) => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); if (e >= -3) return nt(x, Math.max(d, -e + d - 1)); return `${(x / 10 ** e).toFixed(d - 1)}\\times10^{${e}}`; };

  /* ================= 1. orthonormal bases of L^2[-1, 1] ================= */
  const GL = [[-0.9739065285171717, 0.0666713443086881], [-0.8650633666889845, 0.1494513491505806], [-0.6794095682990244, 0.2190863625159820], [-0.4333953941292472, 0.2692667193099963], [-0.1488743389816312, 0.2955242247147529], [0.1488743389816312, 0.2955242247147529], [0.4333953941292472, 0.2692667193099963], [0.6794095682990244, 0.2190863625159820], [0.8650633666889845, 0.1494513491505806], [0.9739065285171717, 0.0666713443086881]];
  // 128 equal panels with 10 Gauss-Legendre nodes each: every knot (multiples of 1/4), the jump at 0 and every Haar
  // breakpoint used (multiples of 1/32) are panel edges, so the integrands are smooth on each panel
  const PANELS = 128, NMAX = 64, QX = [], QW = [];
  for (let p = 0; p < PANELS; p++) { const m = -1 + (2 * p + 1) / PANELS, h = 1 / PANELS; for (const [x, w] of GL) { QX.push(m + h * x); QW.push(h * w); } }
  const BASES = 3; // 0 Fourier, 1 Legendre, 2 Haar
  // the first N basis functions at x, as an array: e_0, ..., e_{N-1}
  function basisRow(kind, x, N = NMAX) {
    const r = new Float64Array(N);
    if (kind === 0) { r[0] = 1 / SQ2; for (let j = 1; j < N; j++) { const k = Math.ceil(j / 2); r[j] = j % 2 ? Math.cos(k * PI * x) : Math.sin(k * PI * x); } }
    else if (kind === 1) { let p0 = 1, p1 = x; r[0] = Math.sqrt(0.5); if (N > 1) r[1] = Math.sqrt(1.5) * x; for (let j = 2; j < N; j++) { const p2 = ((2 * j - 1) * x * p1 - (j - 1) * p0) / j; p0 = p1; p1 = p2; r[j] = Math.sqrt((2 * j + 1) / 2) * p2; } }
    else { const t = (x + 1) / 2; r[0] = 1 / SQ2; for (let j = 1; j < N; j++) { const l = Math.floor(Math.log2(j) + 1e-12), m = j - 2 ** l, s = 2 ** l * t - m; r[j] = s >= 0 && s < 1 ? ((s < 0.5 ? 1 : -1) * 2 ** (l / 2)) / SQ2 : 0; } }
    return r;
  }
  const haarLevel = (j) => (j < 1 ? -1 : Math.floor(Math.log2(j) + 1e-12));
  const inner = (f, g) => { let s = 0; for (let i = 0; i < QX.length; i++) s += QW[i] * f(QX[i]) * g(QX[i]); return s; };
  const normSq = (f) => inner(f, f);
  function coeffs(kind, f, N = NMAX) {
    const c = new Float64Array(N);
    for (let i = 0; i < QX.length; i++) { const fx = f(QX[i]) * QW[i]; if (!fx) continue; const r = basisRow(kind, QX[i], N); for (let j = 0; j < N; j++) c[j] += fx * r[j]; }
    return c;
  }
  // ||f - P_N f||^2 = ||f||^2 - sum_{j<N} c_j^2, for N = 0..len (Pythagoras)
  function residuals(nf, c) { const r = [nf]; let s = 0; for (let j = 0; j < c.length; j++) { s += c[j] * c[j]; r.push(Math.max(0, nf - s)); } return r; }
  const project = (kind, c, N, x) => { const r = basisRow(kind, x, N); let s = 0; for (let j = 0; j < N; j++) s += c[j] * r[j]; return s; };
  const KX = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];
  const fnStep = (x) => (x > 0 ? 1 : x < 0 ? -1 : 0);
  const fnTent = (x) => Math.abs(x);
  const polygon = (ys) => (x) => { const j = clamp(Math.floor((x + 1) * 4), 0, 7), u = (x - KX[j]) * 4; return ys[j] + (ys[j + 1] - ys[j]) * u; };

  /* ================= 2. compact integral operators ================= */
  const KER = [(x, y) => Math.min(x, y) - x * y, (x, y) => Math.min(x, y)];
  const KMAX = [0.25, 1];
  const freq = (ker, k) => (ker ? k - 0.5 : k) * PI;
  const exactLam = (ker, k) => 1 / freq(ker, k) ** 2;
  const exactFn = (ker, k, x) => SQ2 * Math.sin(freq(ker, k) * x);
  const exactTrace = (ker) => (ker ? 0.5 : 1 / 6);
  // cyclic Jacobi for a symmetric matrix: eigenvalues and orthonormal eigenvectors (columns of V)
  function jacobi(A0) {
    const n = A0.length, A = A0.map((r) => Float64Array.from(r)), V = Array.from({ length: n }, (_, i) => { const r = new Float64Array(n); r[i] = 1; return r; });
    let scale = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) scale += A[i][j] ** 2;
    for (let sweep = 0; sweep < 80; sweep++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2;
      if (off <= 1e-30 * scale) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        const apq = A[p][q]; if (Math.abs(apq) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * apq), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; }
        for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; }
        for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; }
      }
    }
    return { vals: Array.from({ length: n }, (_, i) => A[i][i]), vec: (i) => Array.from({ length: n }, (_, k) => V[k][i]) };
  }
  // Nystrom (midpoint) discretization A_ij = K(x_i, x_j)/n; eigenvalues in decreasing order, and the eigenvectors scaled to
  // grid functions u_k = sqrt(n) v_k (discrete L^2 norm 1), signed so that u_k is positive at the first node
  function nystrom(ker, n) {
    const xs = Array.from({ length: n }, (_, i) => (i + 0.5) / n), K = KER[ker];
    const A = xs.map((x) => xs.map((y) => K(x, y) / n)), J = jacobi(A);
    const order = J.vals.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
    const lam = order.map((o) => o[0]), U = order.map((o) => { const v = J.vec(o[1]), s = v[0] < 0 ? -1 : 1; return v.map((c) => s * Math.sqrt(n) * c); });
    return { ker, n, xs, A, lam, U };
  }
  // the Nystrom extension of the k-th discrete eigenvector (k from 0): e(x) = (1/(lambda n)) sum_j K(x, x_j) u_j
  const extend = (sys, k, x) => { const K = KER[sys.ker]; let s = 0; for (let j = 0; j < sys.n; j++) s += K(x, sys.xs[j]) * sys.U[k][j]; return s / (sys.lam[k] * sys.n); };
  // Mercer partial sum sum_{k<m} lambda_k e_k(x) e_k(y) from the computed eigenpairs
  const mercer = (sys, m, x, y) => { let s = 0; for (let k = 0; k < Math.min(m, sys.n); k++) s += sys.lam[k] * extend(sys, k, x) * extend(sys, k, y); return s; };
  const nystromTrace = (ker, n) => { let s = 0; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n; s += KER[ker](x, x); } return s / n; };

  /* ================= 3. weak convergence ================= */
  const en = (n, x) => SQ2 * Math.sin(n * PI * x);
  // <e_n, g> for g = 1_[a,b]/(b - a), the Riesz representer of the average over [a, b]
  const pairing = (n, a, b) => (SQ2 * (Math.cos(n * PI * a) - Math.cos(n * PI * b))) / (n * PI * (b - a));
  const gNormSq = (a, b) => 1 / (b - a);
  const parsevalPartial = (a, b, N) => { let s = 0; for (let n = 1; n <= N; n++) s += pairing(n, a, b) ** 2; return s; };
  const pairingQuad = (n, a, b, panels = 400) => { let s = 0; const h = (b - a) / panels; for (let p = 0; p < panels; p++) { const m = a + (p + 0.5) * h; for (const [x, w] of GL) s += (h / 2) * w * en(n, m + (h / 2) * x); } return s / (b - a); };

  const M = { GL, QX, QW, NMAX, basisRow, haarLevel, inner, normSq, coeffs, residuals, project, KX, fnStep, fnTent, polygon, KER, exactLam, exactFn, exactTrace, jacobi, nystrom, extend, mercer, nystromTrace, en, pairing, gNormSq, parsevalPartial, pairingQuad };
  (window.LabModels = window.LabModels || {})['hilbert-spaces'] = M;

  /* ================= lab 1: Bessel and Parseval in three bases ================= */
  const BC = ['c1', 'c2', 'c3'], BN = [T('Fourier', 'フーリエ'), T('Legendre', 'ルジャンドル'), T('Haar', 'ハール')];
  const YS0 = [0.15, 0.62, 0.9, 0.55, -0.1, -0.55, -0.35, 0.3, 0.75];
  const LOGMIN = -8;
  D['hs-parseval'] = {
    render(ctx, v) {
      const st = ctx.state, kind = clamp(Math.round(v.basis), 0, 2), N = clamp(Math.round(v.N), 1, NMAX), fk = clamp(Math.round(v.fn), 0, 2);
      if (!st.ys) st.ys = YS0.slice();
      const f = fk === 0 ? fnStep : fk === 1 ? fnTent : polygon(st.ys), key = fk === 2 ? 'p' + st.ys.join(',') : 'f' + fk;
      if (st.key !== key) { st.key = key; st.nf = normSq(f); st.C = [0, 1, 2].map((b) => coeffs(b, f)); st.R = st.C.map((c) => residuals(st.nf, c)); }
      const C = st.C[kind], R = st.R[kind], nf = st.nf, rN = R[N], bessel = nf - rN;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`The function \(f\) (black; drag the gold knots to draw your own polygon) and its orthogonal projection \(P_Nf=\sum_{j<N}\langle f,e_j\rangle e_j\) onto the first \(N=${N}\) functions of the ${BN[kind]} basis of \(L^2[-1,1]\).`,
        tx`関数 \(f\)（黒。金色の節点をドラッグすると自分の折れ線を描けます）と、\(L^2[-1,1]\) の${BN[kind]}基底の最初の \(N=${N}\) 個の関数への直交射影 \(P_Nf=\sum_{j<N}\langle f,e_j\rangle e_j\) です。`));
      L.setText(cap2, T(tx`The relative residual \(\|f-P_Nf\|^2/\|f\|^2=1-\sum_{j<N}|c_j|^2/\|f\|^2\) in the three bases, on a log scale. It only decreases (Bessel), and tends to \(0\) because each basis is complete (Parseval). Drag the gold point to change \(N\).`,
        tx`3 つの基底での相対残差 \(\|f-P_Nf\|^2/\|f\|^2=1-\sum_{j<N}|c_j|^2/\|f\|^2\) を対数目盛で示します。減る一方で（ベッセル）、どの基底も完全なので \(0\) に近づきます（パーセバル）。金色の点をドラッグして \(N\) を変えてください。`));
      const fg = L.fig(g1, { x: [-1, 1], y: [-1.6, 1.6], aspect: 0.78, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      fg.hline(0, { c: 'muted', w: 1 });
      const xs = []; for (let i = 0; i <= 1024; i++) xs.push(-1 + (2 * i) / 1024);
      const pf = xs.map((x) => [x, clamp(project(kind, C, N, x), -1.58, 1.58)]);
      fg.line(xs.map((x) => [x, f(x)]), { c: 'ink', w: 2.4 });
      fg.line(pf, { c: BC[kind], w: 2 });
      KX.forEach((x, i) => fg.handle(x, fk === 0 ? fnStep(x) : fk === 1 ? fnTent(x) : st.ys[i], { c: 'hl', axis: 'y', bounds: [x, x, -1.5, 1.5], label: T(`knot ${i + 1} of f`, `f の節点 ${i + 1}`), onDrag: (X, Y) => {
        if (fk !== 2) { st.ys = KX.map((xx) => (fk === 0 ? fnStep(xx) : fnTent(xx))); }
        st.ys[i] = Math.round(clamp(Y, -1.5, 1.5) * 50) / 50;
        if (fk !== 2) ctx.set('fn', 2); else ctx.redraw();
      } }));
      const rel = (r) => Math.max(LOGMIN, Math.log10(Math.max(r / nf, 1e-300)));
      const fr = L.fig(g2, { x: [1, NMAX], y: [LOGMIN, 0.9], aspect: 0.78, maxH: 380, xlabel: tx`\(N\)`, ylabel: T('relative residual (log scale)', '相対残差（対数目盛）'), ticksY: [[0, '1'], [-2, '0.01'], [-4, '1e−4'], [-6, '1e−6'], [-8, '1e−8']] });
      for (let b = 0; b < BASES; b++) { if (b === kind) continue; fr.line(st.R[b].slice(1).map((r, j) => [j + 1, rel(r)]), { c: BC[b], w: 1.4, op: 0.7 }); }
      fr.line(R.slice(1).map((r, j) => [j + 1, rel(r)]), { c: BC[kind], w: 2.6 });
      fr.handle(N, rel(rN), { c: 'hl', axis: 'x', bounds: [1, NMAX, LOGMIN, 0.9], label: T('the number of terms N', '項数 N'), onDrag: (X) => { const k = clamp(Math.round(X), 1, NMAX); ctx.set('N', k); return [k, rel(R[k])]; } });
      fr.text(N, rel(rN), rN / nf < 1e-8 ? T('exact', '厳密') : tx`\(${nt((100 * rN) / nf, 3)}\%\)`, { anchor: N > NMAX * 0.6 ? 'end' : 'start', dx: N > NMAX * 0.6 ? -10 : 10, dy: -10, c: 'hl', layer: 'main' });
      L.legend(leg, [{ c: 'ink', label: tx`\(f\)` }, { c: 'c1', label: T(tx`Fourier: \(\tfrac1{\sqrt2},\cos k\pi x,\sin k\pi x\)`, tx`フーリエ：\(\tfrac1{\sqrt2},\cos k\pi x,\sin k\pi x\)`) }, { c: 'c2', label: T(tx`Legendre: \(\sqrt{(2j+1)/2}\,P_j\)`, tx`ルジャンドル：\(\sqrt{(2j+1)/2}\,P_j\)`) }, { c: 'c3', label: T('Haar wavelets', 'ハールウェーブレット') }, { c: 'hl', kind: 'dot', label: T(tx`knots of \(f\); the current \(N\)`, tx`\(f\) の節点、現在の \(N\)`) }]);
      ctx.readout([
        { k: tx`\(\|f\|^2=\int_{-1}^1|f|^2\)`, v: tx`\(${nt(nf, 5)}\)`, tone: 'key' },
        { k: tx`\(\sum_{j<${N}}|c_j|^2\)`, v: tx`\(${nt(bessel, 5)}\le\|f\|^2\)`, tone: 'good' },
        { k: tx`\(\|f-P_{${N}}f\|^2\)`, v: tx`\(${sci(rN, 3)}\)` },
        { k: T(tx`last coefficient \(c_{${N - 1}}\)`, tx`最後の係数 \(c_{${N - 1}}\)`), v: tx`\(${sci(C[N - 1], 3)}\)` },
        { k: T('residual in the other bases', 'ほかの基底での残差'), v: [0, 1, 2].filter((b) => b !== kind).map((b) => `${BN[b]} ` + tx`\(${sci(st.R[b][N], 2)}\)`).join(', ') },
      ], kind === 2 && fk === 0 && N >= 2 ? T(tx`The step jumps at the dyadic point \(0\), so the single wavelet \(e_1\), with coefficient \(-\sqrt2\), already carries all of \(\|f\|^2=2\): the Haar sum is exact from \(N=2\) on, while the Fourier and Legendre residuals fall only like \(1/N\).`, tx`階段関数は 2 進点 \(0\) で跳ぶので、係数 \(-\sqrt2\) のウェーブレット \(e_1\) ひとつで \(\|f\|^2=2\) をすべて担います。ハールの和は \(N=2\) から厳密で、フーリエとルジャンドルの残差は \(1/N\) のようにしか減りません。`)
        : T(tx`Pythagoras: \(\|f\|^2=\sum_{j<N}|c_j|^2+\|f-P_Nf\|^2\), so the sum \(\sum|c_j|^2\) can only rise toward \(\|f\|^2\). How fast it gets there depends on how well the basis matches the features of \(f\): jumps, kinks or smoothness.`, tx`ピタゴラスの定理により \(\|f\|^2=\sum_{j<N}|c_j|^2+\|f-P_Nf\|^2\) なので、\(\sum|c_j|^2\) は \(\|f\|^2\) に向かって増えるだけです。どれだけ速く近づくかは、基底が \(f\) の特徴（跳び、折れ目、滑らかさ）にどれだけ合っているかで決まります。`));
    },
  };

  /* ================= lab 2: a compact self-adjoint integral operator (3D) ================= */
  const NG = 56, HZ = 1.1, KC = ['c1', 'c3', 'c4'];
  const KNAME = [tx`\(\min(x,y)-xy\)`, tx`\(\min(x,y)\)`];
  D['hs-compact'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, ker = clamp(Math.round(v.ker), 0, 1), n = clamp(Math.round(v.n), 4, 64), m = clamp(Math.round(v.m), 1, 12), mm = Math.min(m, n);
      if (st.x0 === undefined) { st.x0 = 0.5; st.y0 = 0.3; }
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const sk = ker + ':' + n;
      if (st.sk !== sk) { st.sk = sk; st.sys = nystrom(ker, n); st.ek = null; }
      const sys = st.sys, K = KER[ker];
      // the computed eigenfunctions (Nystrom extension) on the surface grid, for k < 12
      if (!st.ek) st.ek = Array.from({ length: Math.min(12, n) }, (_, k) => Array.from({ length: NG + 1 }, (_, i) => extend(sys, k, i / NG)));
      const Km = (i, j) => { let s = 0; for (let k = 0; k < mm; k++) s += sys.lam[k] * st.ek[k][i] * st.ek[k][j]; return s; };
      let sup = 0; for (let i = 0; i <= NG; i++) for (let j = 0; j <= NG; j++) sup = Math.max(sup, Math.abs(K(i / NG, j / NG) - Km(i, j)));
      const x0 = st.x0, y0 = st.y0, kv = K(x0, y0), kmv = mercer(sys, mm, x0, y0);
      st.cur = { ker, n, mm, Km, x0, y0, kv, kmv };
      L.setText(st.cap1, T(tx`Mercer's partial sum \(K_m(x,y)=\sum_{k\le m}\lambda_ke_k(x)e_k(y)\) with \(m=${mm}\), from the eigenpairs of the \(${n}\times${n}\) Nyström matrix (colored surface), over the true kernel \(K=${KNAME[ker].slice(2, -2)}\) (orange mesh) on \([0,1]^2\). Drag the gold point, which sits on \(K_m\); the orange bead below or above it marks \(K\) at the same \((x,y)\). Heights are scaled to fit.`,
        tx`ナイストローム行列（\(${n}\times${n}\)）の固有対から作ったマーサーの部分和 \(K_m(x,y)=\sum_{k\le m}\lambda_ke_k(x)e_k(y)\)（\(m=${mm}\)、色付きの曲面）と、\([0,1]^2\) 上の真の核 \(K=${KNAME[ker].slice(2, -2)}\)（オレンジの網目）です。\(K_m\) の上にある金色の点をドラッグしてください。その上下のオレンジの玉が、同じ \((x,y)\) での \(K\) を示します。高さは収まるように縮尺しています。`));
      L.setText(st.cap2, T(tx`The eigenvalues of the matrix \(A_{ij}=K(x_i,x_j)/n\) (blue stems) against the exact \(\lambda_k=${ker ? tx`1/((k-\tfrac12)\pi)^2` : tx`1/(k\pi)^2`}\) (orange rings). They accumulate only at \(0\); the gold stems are the \(m\) used in \(K_m\).`,
        tx`行列 \(A_{ij}=K(x_i,x_j)/n\) の固有値（青い線）と厳密な \(\lambda_k=${ker ? tx`1/((k-\tfrac12)\pi)^2` : tx`1/(k\pi)^2`}\)（オレンジの輪）です。集積するのは \(0\) だけです。金色の線は \(K_m\) に使う \(m\) 個です。`));
      L.setText(st.cap3, T(tx`The first three eigenfunctions: the computed ones (solid, through the grid values) against the exact \(e_k=\sqrt2\sin(${ker ? tx`(k-\tfrac12)` : 'k'}\pi x)\) (wide gray bands under them).`,
        tx`最初の 3 つの固有関数です。計算したもの（実線、格子点の値を通ります）と厳密な \(e_k=\sqrt2\sin(${ker ? tx`(k-\tfrac12)` : 'k'}\pi x)\)（下の太い灰色の帯）を比べています。`));
      // the spectrum
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const l1 = exactLam(ker, 1), fs = L.fig(st.g2, { x: [0.3, n + 0.7], y: [0, 1.15 * l1], aspect: 0.5, maxH: 230, xlabel: tx`\(k\)`, ylabel: tx`\(\lambda_k\)` });
      for (let k = 1; k <= n; k++) { const lk = sys.lam[k - 1]; fs.seg([k, 0], [k, lk], { c: k <= mm ? 'hl' : 'c1', w: n > 40 ? 1.6 : 2.4 }); fs.dot(k, lk, { c: k <= mm ? 'hl' : 'c1', r: n > 40 ? 2 : 3, layer: 'main' }); fs.dot(k, exactLam(ker, k), { c: 'c2', r: n > 40 ? 2.6 : 4, hollow: true, layer: 'main' }); }
      fs.text(1, sys.lam[0], tx`\(\lambda_1\approx${nt(sys.lam[0], 4)}\)`, { anchor: 'start', dx: 12, dy: 4, c: 'ink', small: true, layer: 'main' });
      const fe = L.fig(st.g3, { x: [0, 1], y: [-1.7, 1.7], aspect: 0.5, maxH: 230, xlabel: tx`\(x\)`, ylabel: tx`\(e_k(x)\)` });
      fe.hline(0, { c: 'muted', w: 1 });
      for (let k = 0; k < Math.min(3, n); k++) {
        fe.line(L.sample(0, 1, 200, (x) => [x, exactFn(ker, k + 1, x)]), { c: 'muted', w: 4.5, op: 0.4 });
        fe.line(L.sample(0, 1, 200, (x) => [x, extend(sys, k, x)]), { c: KC[k], w: 2.2 });
        if (n <= 40) sys.xs.forEach((x, i) => fe.dot(x, sys.U[k][i], { c: KC[k], r: 2.4, layer: 'main' }));
      }
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('computed eigenvalues', '計算した固有値') }, { c: 'c2', kind: 'dot', label: T(tx`exact eigenvalues; the true kernel \(K\)`, tx`厳密な固有値、真の核 \(K\)`) }, { c: 'hl', label: T(tx`the \(m\) terms of \(K_m\); the point \((x,y)\)`, tx`\(K_m\) の \(m\) 項、点 \((x,y)\)`) }, { c: 'c3', label: T(tx`\(e_1,e_2,e_3\) (blue, teal, violet)`, tx`\(e_1,e_2,e_3\)（青、青緑、紫）`) }]);
      const tr = sys.lam.reduce((a, b) => a + b, 0);
      ctx.readout([
        { k: tx`\(\lambda_1,\lambda_2,\lambda_3\)`, v: tx`\(${sys.lam.slice(0, 3).map((x) => nt(x, 5)).join(',\ ')}\)`, tone: 'key' },
        { k: T('exact', '厳密値'), v: tx`\(${[1, 2, 3].map((k) => nt(exactLam(ker, k), 5)).join(',\ ')}\)` },
        { k: tx`\(\operatorname{tr}A=\sum\lambda_k\)`, v: tx`\(${nt(tr, 5)}\)`, tone: 'good' },
        { k: tx`\(\int_0^1K(x,x)\,dx\)`, v: tx`\(${ker ? '1/2' : '1/6'}=${nt(exactTrace(ker), 5)}\)` },
        { k: tx`\(K,\ K_{${mm}}\ \text{at}\ (${nt(x0, 2)},${nt(y0, 2)})\)`, v: tx`\(${nt(kv, 4)},\ ${nt(kmv, 4)}\)` },
        { k: tx`\(\sup|K-K_{${mm}}|\)`, v: tx`\(${nt(sup, 4)}\)` },
      ], T(tx`The operator is a diagonal matrix in the basis \(e_k\) with entries \(\lambda_k\to0\): a norm limit of the finite-rank truncations, whose error is \(\|T-T_m\|=\lambda_{m+1}\approx${nt(exactLam(ker, mm + 1), 4)}\). The trace matches \(\int K(x,x)\,dx\) up to \(${nt(tr - exactTrace(ker), 6)}\)${ker ? '' : tx`, exactly \(1/(12n^2)\)`}.`,
        tx`この作用素は基底 \(e_k\) で対角成分 \(\lambda_k\to0\) の対角行列であり、有限階数の切り捨ての作用素ノルム極限です。その誤差は \(\|T-T_m\|=\lambda_{m+1}\approx${nt(exactLam(ker, mm + 1), 4)}\) です。トレースは \(\int K(x,x)\,dx\) と \(${nt(tr - exactTrace(ker), 6)}\) の差で一致します${ker ? '' : tx`（ちょうど \(1/(12n^2)\) です）`}。`));

      const P3 = (x, y, z) => [2 * x - 1, 2 * y - 1, (HZ * z) / KMAX[ker]];
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const c = st.cur, key = c.ker + ':' + c.n + ':' + c.mm;
        if (st.drawn !== key) {
          st.drawn = key;
          st.surf.update((X, Y) => (HZ * c.Km(Math.round(((X + 1) / 2) * NG), Math.round(((Y + 1) / 2) * NG))) / KMAX[c.ker]);
          const segs = [], G = 10, S = 40;
          for (let a = 0; a <= G; a++) for (let b = 0; b < S; b++) {
            const u = a / G, s0 = b / S, s1 = (b + 1) / S;
            segs.push([P3(u, s0, KER[c.ker](u, s0)), P3(u, s1, KER[c.ker](u, s1))], [P3(s0, u, KER[c.ker](s0, u)), P3(s1, u, KER[c.ker](s1, u))]);
          }
          st.truth.update(segs);
        }
        st.stick.update([P3(c.x0, c.y0, 0), P3(c.x0, c.y0, Math.max(c.kv, c.kmv))]);
        st.dotK.at(P3(c.x0, c.y0, c.kv)); const hp = P3(c.x0, c.y0, c.kmv); st.hdl.setPlane([0, 0, 1], hp); st.hdl.at(hp);
        Sc.invalidate();
      };
      const drawFallback = () => {
        st.v3.replaceChildren();
        L.setText(L.h('p', 'lab-cap', st.v3), T(tx`Without 3D, \(K_m\) is shown as a map: the color is its height over \([0,1]^2\), and the gold point can be dragged.`, tx`3D が使えないので、\(K_m\) を地図として示します。色が \([0,1]^2\) 上の高さで、金色の点はドラッグできます。`));
        const c = st.cur, f = L.fig(st.v3, { x: [0, 1], y: [0, 1], equal: true, maxH: 420, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
        f.raster((x, y) => c.Km(Math.round(x * NG), Math.round(y * NG)) / KMAX[c.ker], { cmap: 'seq', res: 4 });
        f.handle(c.x0, c.y0, { c: 'hl', bounds: [0, 1, 0, 1], label: T('the point (x, y)', '点 (x, y)'), onDrag: (X, Y) => { st.x0 = Math.round(clamp(X, 0, 1) * 100) / 100; st.y0 = Math.round(clamp(Y, 0, 1) * 100) / 100; setTimeout(() => ctx.redraw(), 0); return [st.x0, st.y0]; } });
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 520, camera: [2.9, -3.6, 2.6], target: [0, 0, 0.35], fov: 34,
        label: T('A symmetric kernel K(x, y) on the unit square drawn as an orange mesh, and the colored surface of its truncated eigenfunction expansion. Drag the gold point, which rides on the surface; drag elsewhere to rotate.', '単位正方形上の対称な核 K(x, y) をオレンジの網目で、その固有関数展開の部分和を色付きの曲面で描いた 3D 図。曲面に乗った金色の点をドラッグでき、それ以外のドラッグで回転します。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; st.drawn = null;
          Sc.box([2.12, 2.12, 0.05], [0, 0, -0.03], { c: 'muted', rough: 0.55 });
          st.surf = Sc.graph(() => 0, { x: [-1, 1], y: [-1, 1], nu: NG, nv: NG, zRange: [0, HZ], cmap: 'seq', rough: 0.58, coat: 0.12 });
          st.truth = Sc.lines([], { c: 'c2', opacity: 0.95, w: 1.6 });
          st.stick = Sc.tube([[0, 0, 0], [0, 0, 0.1]], { c: 'hl', r: 0.012 });
          st.dotK = Sc.sphere([0, 0, 0], 0.045, { c: 'c2' });
          Sc.label(tx`\(x\)`, [1.2, -1.08, 0], { math: true, c: 'muted', occlude: true });
          Sc.label(tx`\(y\)`, [-1.12, 1.2, 0], { math: true, c: 'muted', occlude: true });
          st.hdl = Sc.handle([0, 0, 0], { c: 'hl', r: 0.065, bounds: [-1, 1, -1, 1], onDrag: (q) => {
            st.x0 = Math.round(clamp((q.x + 1) / 2, 0, 1) * 100) / 100; st.y0 = Math.round(clamp((q.y + 1) / 2, 0, 1) * 100) / 100;
            ctx.redraw();
            return [2 * st.x0 - 1, 2 * st.y0 - 1, (HZ * mercer(st.sys, st.cur.mm, st.x0, st.y0)) / KMAX[st.cur.ker]];
          } });
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };

  /* ================= lab 3: weak against strong convergence; Riesz representation ================= */
  const NW = 60;
  D['hs-weak'] = {
    render(ctx, v) {
      const st = ctx.state, n = clamp(Math.round(v.n), 1, NW);
      let a = clamp(v.a, 0, 0.95), b = clamp(v.b, 0.05, 1);
      if (b - a < 0.05) { if (a + 0.05 <= 1) b = a + 0.05; else a = b - 0.05; }
      st.anim?.stop();
      const h = 1 / (b - a), gn2 = gNormSq(a, b), part = parsevalPartial(a, b, n);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`The unit vector \(e_n=\sqrt2\sin(n\pi x)\) and the Riesz representer \(g=\mathbf 1_{[a,b]}/(b-a)\) of the average \(\varphi(f)=\frac1{b-a}\int_a^bf\) (drag the gold ends \(a\) and \(b\)). The shaded area is \(\langle e_n,g\rangle=\varphi(e_n)\): positive (warm) and negative (cool) lobes of \(e_ng\) cancel more and more as \(n\) grows.`,
        tx`単位ベクトル \(e_n=\sqrt2\sin(n\pi x)\) と、平均 \(\varphi(f)=\frac1{b-a}\int_a^bf\) のリース表現 \(g=\mathbf 1_{[a,b]}/(b-a)\) です（金色の端 \(a\)、\(b\) をドラッグできます）。影の面積が \(\langle e_n,g\rangle=\varphi(e_n)\) です。\(n\) が大きくなるにつれて、\(e_ng\) の正（暖色）と負（寒色）の山がますます打ち消し合います。`));
      L.setText(cap2, T(tx`The pairings \(\langle e_k,g\rangle\) for \(k\le${NW}\) (stems), inside the envelope \(\pm2\sqrt2/(k\pi(b-a))\) (dashed): they tend to \(0\), so \(e_k\rightharpoonup0\) weakly, while \(\|e_k\|=1\) for every \(k\) (the gray line at the top).`,
        tx`\(k\le${NW}\) についての \(\langle e_k,g\rangle\)（縦線）と包絡線 \(\pm2\sqrt2/(k\pi(b-a))\)（破線）です。これは \(0\) に近づくので \(e_k\rightharpoonup0\)（弱収束）ですが、どの \(k\) でも \(\|e_k\|=1\) です（上の灰色の線）。`));
      const yT = 1.5 * Math.max(h, 1.05), f = L.fig(g1, { x: [0, 1], y: [-yT, yT], aspect: 0.78, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      f.hline(0, { c: 'muted', w: 1 });
      f.line([[0, 0], [a, 0], [a, h], [b, h], [b, 0], [1, 0]], { c: 'c2', w: 2.4, layer: 'main' });
      const drawN = (k) => {
        f.clear('over');
        const NS = 500;
        const pts = L.sample(a, b, NS, (x) => [x, en(k, x) * h]);
        // the product e_k g, split into its positive and negative parts
        f.area(pts.map(([x, y]) => [x, Math.max(0, y)]), { base: 0, c: 'pos', fo: 0.32, layer: 'over' });
        f.area(pts.map(([x, y]) => [x, Math.min(0, y)]), { base: 0, c: 'neg', fo: 0.32, layer: 'over' });
        f.line(L.sample(0, 1, 40 * k + 200, (x) => [x, en(k, x)]), { c: 'c1', w: 1.8, layer: 'over' });
        f.handle(a, h, { c: 'hl', axis: 'x', bounds: [0, 0.95, 0, yT], label: T('left end a', '左端 a'), onDrag: (X) => { const x = Math.round(clamp(X, 0, Math.min(0.95, b - 0.05)) * 100) / 100; ctx.set('a', x); return [x, h]; } });
        f.handle(b, h, { c: 'hl', axis: 'x', bounds: [0.05, 1, 0, yT], label: T('right end b', '右端 b'), onDrag: (X) => { const x = Math.round(clamp(X, Math.max(0.05, a + 0.05), 1) * 100) / 100; ctx.set('b', x); return [x, h]; } });
        f.text(0.02, -0.9 * yT, tx`\(\langle e_{${k}},g\rangle=${nt(pairing(k, a, b), 4)}\)`, { anchor: 'start', c: 'ink', layer: 'over' });
        fp.clear('over');
        fp.dot(k, pairing(k, a, b), { c: 'hl', r: 6, layer: 'over' });
      };
      const env = (k) => (2 * SQ2) / (k * PI * (b - a)), yP = Math.min(1.3, Math.max(...Array.from({ length: NW }, (_, k) => Math.abs(pairing(k + 1, a, b)))) * 1.25);
      const fp = L.fig(g2, { x: [-2, NW + 1], y: [-yP, 1.1 * Math.max(yP, 1.12)], aspect: 0.78, maxH: 380, xlabel: tx`\(k\)`, ylabel: tx`\(\langle e_k,g\rangle\)` });
      fp.hline(0, { c: 'muted', w: 1 });
      fp.hline(1, { c: 'muted', w: 1.6, dash: '2 3' });
      fp.text(NW, 1, tx`\(\|e_k\|=1\)`, { anchor: 'end', dy: -6, c: 'muted', small: true, layer: 'main' });
      fp.line(L.sample(1, NW, 200, (k) => [k, Math.min(env(k), yP)]), { c: 'c4', w: 1.3, dash: '5 4' });
      fp.line(L.sample(1, NW, 200, (k) => [k, Math.max(-env(k), -yP)]), { c: 'c4', w: 1.3, dash: '5 4' });
      for (let k = 1; k <= NW; k++) { const p = pairing(k, a, b); fp.seg([k, 0], [k, p], { c: 'c1', w: 2, op: k <= n ? 1 : 0.35 }); fp.dot(k, p, { c: 'c1', r: 2.6, op: k <= n ? 1 : 0.35, layer: 'main' }); }
      drawN(n);
      st.anim = L.animator(ah, (dt, t, lab) => { const k = Math.min(n, 1 + Math.floor(t / 0.45)); drawN(k); lab.textContent = T(`n = ${k}: the pairing is ${nt(pairing(k, a, b), 4)}`, `n = ${k}：内積は ${nt(pairing(k, a, b), 4)} です`); return k < n; }, { autoplay: false, once: true, initialT: 999, playLabel: T('Run n up from 1', 'n を 1 から増やす') });
      L.legend(leg, [{ c: 'c1', label: tx`\(e_n=\sqrt2\sin(n\pi x)\)` }, { c: 'c2', label: T(tx`\(g=\mathbf 1_{[a,b]}/(b-a)\)`, tx`\(g=\mathbf 1_{[a,b]}/(b-a)\)`) }, { c: 'pos', kind: 'fill', label: T(tx`\(e_ng\) above and below \(0\)`, tx`\(0\) より上と下の \(e_ng\)`) }, { c: 'c4', dash: true, label: T('envelope of the pairings', '内積の包絡線') }, { c: 'hl', kind: 'dot', label: T(tx`the ends \(a,b\); the current \(n\)`, tx`端 \(a,b\)、現在の \(n\)`) }]);
      ctx.readout([
        { k: tx`\(\langle e_{${n}},g\rangle\)`, v: tx`\(${nt(pairing(n, a, b), 5)}\)`, tone: 'key' },
        { k: tx`\(\|e_{${n}}\|,\ \|e_{${n}}-e_{${n + 1}}\|\)`, v: tx`\(1,\ \sqrt2\)` },
        { k: T(tx`\(\|\varphi\|=\|g\|=1/\sqrt{b-a}\)`, tx`\(\|\varphi\|=\|g\|=1/\sqrt{b-a}\)`), v: tx`\(${nt(Math.sqrt(gn2), 4)}\)` },
        { k: tx`\(\sum_{k\le${n}}|\langle e_k,g\rangle|^2\)`, v: tx`\(${nt(part, 4)}\le\|g\|^2=${nt(gn2, 4)}\)`, tone: 'good' },
        { k: T(tx`compact \(T\) of experiment 2: \(\|Te_{${n}}\|\)`, tx`実験 2 のコンパクトな \(T\)：\(\|Te_{${n}}\|\)`), v: tx`\(1/(${n}\pi)^2=${sci(1 / (n * PI) ** 2, 3)}\)` },
      ], T(tx`Bessel forces \(\langle e_k,g\rangle\to0\) for every \(g\), and every bounded functional is \(\langle\cdot,g\rangle\) (Riesz), so \(e_k\rightharpoonup0\). The norm does not follow: \(\|0\|<\liminf\|e_k\|=1\). A compact operator closes that gap, \(\|Te_k\|=1/(k\pi)^2\to0\).`,
        tx`ベッセルの不等式によりどの \(g\) でも \(\langle e_k,g\rangle\to0\) で、有界な汎関数はすべて \(\langle\cdot,g\rangle\) の形なので（リース）、\(e_k\rightharpoonup0\) です。ノルムはついてきません。\(\|0\|<\liminf\|e_k\|=1\) です。コンパクト作用素はこの差を埋め、\(\|Te_k\|=1/(k\pi)^2\to0\) となります。`));
    },
  };
})();
