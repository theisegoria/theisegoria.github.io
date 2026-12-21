'use strict';
/* Soft condensed matter: a freely jointed chain under force (3D) with Langevin and Gaussian force-extension and rubber
   stress; DLVO interaction of two colloidal spheres, Fuchs stability ratio and the critical coagulation concentration;
   a Lebwohl-Lasher nematic (3D Monte Carlo of 1000 rods) against Maier-Saupe mean field. */
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, tx = String.raw, D = window.LabDefs = window.LabDefs || {};
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ================= model (pure, no DOM) ================= */
  const KB = 1.380649e-23, TROOM = 298.15, KT = KB * TROOM, QE = 1.602176634e-19, NAV = 6.02214076e23, EPS0 = 8.8541878128e-12;
  const mulberry = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const simpson = (f, a, b, n) => { n += n % 2; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };
  // --- polymers: freely jointed chain under a constant force f along +x, x = f b / kT
  const POLY = [
    { en: 'Polyisoprene (natural rubber)', ja: 'ポリイソプレン（天然ゴム）', b: 0.82e-9 },
    { en: 'Polyethylene', ja: 'ポリエチレン', b: 1.4e-9 },
    { en: 'Polystyrene', ja: 'ポリスチレン', b: 1.8e-9 },
    { en: 'Double-stranded DNA', ja: '二本鎖 DNA', b: 100e-9 },
  ];
  const langevin = (x) => (Math.abs(x) < 1e-3 ? x / 3 - x ** 3 / 45 + (2 * x ** 5) / 945 : 1 / Math.tanh(x) - 1 / x);
  const invLangevin = (y) => { if (y <= 0) return 0; if (y >= 1) return Infinity; let lo = 0, hi = 1 / (1 - y) + 3; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (langevin(m) < y) lo = m; else hi = m; } return (lo + hi) / 2; };
  // exact inverse-CDF sampling of cos(theta) from p(c) proportional to exp(x c) on [-1, 1]
  const cosBond = (u, x) => (x < 1e-9 ? 2 * u - 1 : 1 + Math.log(u + (1 - u) * Math.exp(-2 * x)) / x);
  const NB = 60;
  const BOND_U = (() => { const r = mulberry(20261221), a = []; for (let i = 0; i < NB; i++) a.push([r(), r()]); return a; })();
  const chain = (x, b = 1, us = BOND_U) => { const P = [[0, 0, 0]]; let p = [0, 0, 0]; for (const [u1, u2] of us) { const c = cosBond(u1, x), s = Math.sqrt(Math.max(0, 1 - c * c)), ph = 2 * Math.PI * u2; p = [p[0] + b * c, p[1] + b * s * Math.cos(ph), p[2] + b * s * Math.sin(ph)]; P.push(p); } return P; };
  const forcePN = (x, b) => ((x * KT) / b) * 1e12;
  const rubber = (lam) => lam - lam ** -2;
  // --- colloids: two equal spheres, exact Hamaker attraction plus the linear-superposition double layer
  const COL = { a: 100e-9, A: 1e-20, epsr: 78.4, hmin: 0.3e-9 };
  const EPSW = COL.epsr * EPS0;
  const kappa = (c, z) => Math.sqrt((2 * z * z * QE * QE * NAV * c * 1000) / (EPSW * KT));   // c in mol/L
  const VvdW = (h, a = COL.a, A = COL.A) => { const r = 2 * a + h, r2 = r * r, d = 4 * a * a; return (-A / 6) * ((2 * a * a) / (r2 - d) + (2 * a * a) / r2 + Math.log((r2 - d) / r2)); };
  const Vdl = (h, psi, c, z, a = COL.a) => { const g = Math.tanh((z * QE * psi) / (4 * KT)), r = 2 * a + h; return 64 * Math.PI * EPSW * (KT / (z * QE)) ** 2 * g * g * ((a * a) / r) * Math.exp(-kappa(c, z) * h); };
  const Vtot = (h, psi, c, z) => (VvdW(h) + Vdl(h, psi, c, z)) / KT;     // in kT
  const barrier = (psi, c, z) => { let best = -Infinity, hb = COL.hmin; const n = 500, l0 = Math.log(COL.hmin), l1 = Math.log(200e-9); for (let i = 0; i <= n; i++) { const h = Math.exp(l0 + ((l1 - l0) * i) / n), v = Vtot(h, psi, c, z); if (v > best) { best = v; hb = h; } } return { v: best, h: hb }; };
  // Fuchs stability ratio W = 2a times the integral of exp(V/kT)/r^2 dr from contact (no hydrodynamic correction), as log10 W
  const log10W = (psi, c, z, n = 1200) => { const a = COL.a, l0 = Math.log(COL.hmin), l1 = Math.log(2000 * a), h = (l1 - l0) / n; let mx = -Infinity; const vs = []; for (let i = 0; i <= n; i++) { const hh = Math.exp(l0 + i * h), v = Vtot(hh, psi, c, z) + Math.log((2 * a * hh) / (2 * a + hh) ** 2); vs.push(v); if (v > mx) mx = v; } let s = 0; for (let i = 0; i <= n; i++) s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.exp(vs[i] - mx); return (Math.log((s * h) / 3) + mx) / Math.LN10; };
  // critical coagulation concentration: the salt at which the barrier just reaches zero (bisection in log c)
  const ccc = (psi, z) => { let lo = -7, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (barrier(psi, 10 ** m, z).v > 0) lo = m; else hi = m; } return 10 ** ((lo + hi) / 2); };
  // Derjaguin, nonretarded flat-plate limit: V = B exp(-kh) - A a/(12 h); V = V' = 0 at kh = 1
  const cccDerjaguin = (psi, z) => { const g = Math.tanh((z * QE * psi) / (4 * KT)), k = (384 * Math.PI * EPSW * (KT / (z * QE)) ** 2 * g * g) / (Math.E * COL.A); return (k * k * EPSW * KT) / (2 * z * z * QE * QE * NAV * 1000); };
  // --- nematics: Lebwohl-Lasher lattice, E = -eps sum over neighbor pairs of P2(u_i . u_j), T in units of eps/k
  const P2 = (c) => 1.5 * c * c - 0.5;
  const LN = 10;
  const llNew = (seed, ordered) => { const r = mulberry(seed), N = LN ** 3, u = new Float64Array(3 * N); for (let i = 0; i < N; i++) { if (ordered) { u[3 * i + 2] = 1; continue; } const z = 2 * r() - 1, ph = 2 * Math.PI * r(), s = Math.sqrt(1 - z * z); u[3 * i] = s * Math.cos(ph); u[3 * i + 1] = s * Math.sin(ph); u[3 * i + 2] = z; } return { u, r, acc: 0, tries: 0, delta: 0.35 }; };
  const nbr = (() => { const N = LN ** 3, nb = new Int32Array(6 * N), w = (a) => (a + LN) % LN; for (let x = 0; x < LN; x++) for (let y = 0; y < LN; y++) for (let z = 0; z < LN; z++) { const i = x + LN * (y + LN * z); [[w(x + 1), y, z], [w(x - 1), y, z], [x, w(y + 1), z], [x, w(y - 1), z], [x, y, w(z + 1)], [x, y, w(z - 1)]].forEach(([a, b2, c2], k) => { nb[6 * i + k] = a + LN * (b2 + LN * c2); }); } return nb; })();
  // one Metropolis sweep: each rod in turn tries a small random turn (isotropic, so the proposal is symmetric)
  const llSweep = (st, T) => {
    const u = st.u, r = st.r, N = LN ** 3, d = st.delta; let acc = 0;
    for (let i = 0; i < N; i++) {
      const i3 = 3 * i;
      let ax, ay, az, q; do { ax = 2 * r() - 1; ay = 2 * r() - 1; az = 2 * r() - 1; q = ax * ax + ay * ay + az * az; } while (q > 1);
      let nx = u[i3] + d * ax, ny = u[i3 + 1] + d * ay, nz = u[i3 + 2] + d * az; const nn = Math.hypot(nx, ny, nz); nx /= nn; ny /= nn; nz /= nn;
      let dE = 0;
      for (let k = 0; k < 6; k++) { const j3 = 3 * nbr[6 * i + k]; const co = u[i3] * u[j3] + u[i3 + 1] * u[j3 + 1] + u[i3 + 2] * u[j3 + 2], cn = nx * u[j3] + ny * u[j3 + 1] + nz * u[j3 + 2]; dE -= 1.5 * (cn * cn - co * co); }
      if (dE <= 0 || r() < Math.exp(-dE / T)) { u[i3] = nx; u[i3 + 1] = ny; u[i3 + 2] = nz; acc++; }
    }
    st.acc += acc; st.tries += N;
    const ratio = acc / N; st.delta = Math.min(1.2, Math.max(0.05, d * (ratio > 0.5 ? 1.05 : 0.95)));
    return ratio;
  };
  const sym3 = (m) => { // eigen-decomposition of a symmetric 3x3 [xx, xy, xz, yy, yz, zz] by Jacobi rotations; largest eigenpair
    const a = [[m[0], m[1], m[2]], [m[1], m[3], m[4]], [m[2], m[4], m[5]]], v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let sw = 0; sw < 30; sw++) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) { if (Math.abs(a[p][q]) < 1e-15) continue; const th = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]), c = Math.cos(th), s = Math.sin(th); for (let k = 0; k < 3; k++) { const akp = a[k][p], akq = a[k][q]; a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq; } for (let k = 0; k < 3; k++) { const apk = a[p][k], aqk = a[q][k]; a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk; } for (let k = 0; k < 3; k++) { const vkp = v[k][p], vkq = v[k][q]; v[k][p] = c * vkp - s * vkq; v[k][q] = s * vkp + c * vkq; } }
    let j = 0; for (let k = 1; k < 3; k++) if (a[k][k] > a[j][j]) j = k; return { lam: a[j][j], vec: [v[0][j], v[1][j], v[2][j]], all: [a[0][0], a[1][1], a[2][2]] };
  };
  // order parameter S = largest eigenvalue of Q = <(3 u u - I)/2>, director n = its eigenvector
  const llOrder = (st) => { const u = st.u, N = u.length / 3, m = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < N; i++) { const x = u[3 * i], y = u[3 * i + 1], z = u[3 * i + 2]; m[0] += x * x; m[1] += x * y; m[2] += x * z; m[3] += y * y; m[4] += y * z; m[5] += z * z; } const Q = m.map((s, k) => (1.5 * s) / N - (k === 0 || k === 3 || k === 5 ? 0.5 : 0)); const e = sym3(Q); return { S: e.lam, n: e.vec, Q }; };
  const llEnergy = (st) => { const u = st.u, N = u.length / 3; let E = 0; for (let i = 0; i < N; i++) for (const k of [0, 2, 4]) { const j = nbr[6 * i + k]; E -= P2(u[3 * i] * u[3 * j] + u[3 * i + 1] * u[3 * j + 1] + u[3 * i + 2] * u[3 * j + 2]); } return E / N; };
  // Maier-Saupe mean field for the same lattice (z = 6 neighbors): S = <P2> in the field m = z S / T
  const ZC = 6;
  const msZ = (m) => simpson((c) => Math.exp(m * P2(c)), 0, 1, 400);
  const msS = (m) => simpson((c) => P2(c) * Math.exp(m * P2(c)), 0, 1, 400) / msZ(m);
  const msFree = (S, T) => (ZC / 2) * S * S - T * Math.log(msZ((ZC * S) / T));
  const msTransition = () => { let lo = 1.5, hi = 2.5; const g = (m) => Math.log(msZ(m)) - (m * msS(m)) / 2; for (let i = 0; i < 80; i++) { const md = (lo + hi) / 2; if (g(md) < 0) lo = md; else hi = md; } const m = (lo + hi) / 2, S = msS(m); return { T: (ZC * S) / m, S, m }; };
  const MS_C = msTransition();
  // stable branch: below T_NI the nematic root with m above m_c (T = z S(m)/m falls monotonically there)
  const msOrder = (T) => { if (T >= MS_C.T) return 0; let lo = MS_C.m, hi = 400; for (let i = 0; i < 70; i++) { const md = (lo + hi) / 2; if ((ZC * msS(md)) / md > T) lo = md; else hi = md; } return msS((lo + hi) / 2); };
  // the same by brute minimization of the free energy (slow; used by the checks)
  const msOrderFree = (T) => { let best = 0, fb = 0; for (let i = 1; i <= 400; i++) { const s = (i / 400) * 0.999, f = msFree(s, T); if (f < fb) { fb = f; best = s; } } return best; };
  const T_NI_MC = 1.1232;   // Fabbri and Zannoni (1986), extrapolated to large lattices
  // equilibrium order of this 10^3 periodic lattice, cooled from T = 1.6: 1500 sweeps to equilibrate, 3000 to average (seed 7)
  const MC_TABLE = [[1.6, 0.048, -0.446], [1.5, 0.051, -0.488], [1.4, 0.058, -0.542], [1.3, 0.071, -0.609], [1.25, 0.081, -0.655], [1.2, 0.105, -0.712], [1.17, 0.158, -0.782], [1.15, 0.184, -0.826], [1.14, 0.292, -0.937], [1.13, 0.324, -0.983], [1.12, 0.361, -1.037], [1.11, 0.397, -1.09], [1.1, 0.479, -1.218], [1.09, 0.488, -1.256], [1.08, 0.516, -1.301], [1.06, 0.548, -1.389], [1.04, 0.581, -1.465], [1, 0.626, -1.595], [0.95, 0.668, -1.724], [0.9, 0.704, -1.841], [0.8, 0.76, -2.027], [0.7, 0.801, -2.183], [0.6, 0.837, -2.327], [0.5, 0.869, -2.453]];
  const mcEq = (T) => { const t = MC_TABLE.slice().sort((a, b) => a[0] - b[0]); if (T <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (T <= t[i][0]) { const f = (T - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return t[i - 1][1] + f * (t[i][1] - t[i - 1][1]); } return t[t.length - 1][1]; };

  const M = { KT, POLY, langevin, invLangevin, cosBond, NB, BOND_U, chain, forcePN, rubber, COL, kappa, VvdW, Vdl, Vtot, barrier, log10W, ccc, cccDerjaguin, P2, LN, llNew, llSweep, llOrder, llEnergy, sym3, msZ, msS, msFree, msTransition, msOrder, msOrderFree, MS_C, T_NI_MC, MC_TABLE, mcEq, mulberry, simpson };
  (window.LabModels = window.LabModels || {})['soft-matter'] = M;

  /* ================= 1. a freely jointed chain under force (3D) ================= */
  const BS = 0.12, RB = 0.42, ZAX = -1.15;          // scene length of one Kuhn segment, bead radius, height of the guide axis
  const fmtF = (f) => (f < 0.1 ? fmt(f, 3) : f < 10 ? fmt(f, 2) : fmt(f, 1));
  const snapX = (x) => clamp(Math.round(x / 0.05) * 0.05, 0, 20);
  D['soft-polymer-chain'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const x = v.x, pol = POLY[Math.round(v.poly)], lam = v.lam;
      const P = chain(x, 1), ext = P[NB][0] / NB, mean = langevin(x), fpn = forcePN(x, pol.b);
      L.setText(st.cap1, T(tx`A chain of \(N=${NB}\) Kuhn segments, each pointing at random except for the pull: a segment's angle \(\theta\) to the force is drawn from \(e^{x\cos\theta}\) with the same random numbers at every force, so the coil unrolls smoothly. Drag the gold marker to set the mean extension. The chain is a phantom: it may cross itself and the beads.`, tx`\(N=${NB}\) 個のクーン線分からなる鎖です。各線分は引っ張りを除けば無作為な向きを向き、力となす角 \(\theta\) は \(e^{x\cos\theta}\) から抜き出します。どの力でも同じ乱数を使うので、糸まりはなめらかにほどけます。金色の目印をドラッグすると平均の伸びが決まります。鎖は幻の鎖で、自分自身やビーズを通り抜けることがあります。`));
      L.setText(st.cap2, T(tx`Force against extension. The freely jointed chain follows the Langevin function and can never pass its contour length \(Nb\); the Gaussian coil is the straight line \(fb/kT=3\langle X\rangle/Nb\), right only for small pulls. The hollow dot is the chain drawn on the left.`, tx`力と伸びの関係です。自由連結鎖はランジュバン関数に従い、輪郭長 \(Nb\) を超えることはありません。ガウス鎖は直線 \(fb/kT=3\langle X\rangle/Nb\) で、小さな引っ張りでだけ正しくなります。白抜きの点は左に描いた鎖です。`));
      L.setText(st.cap3, T(tx`A rubber band is a network of such chains. Stretched by \(\lambda\) at constant volume, its true stress is \(nkT(\lambda^2-\lambda^{-1})\) and its nominal stress \(\sigma=nkT(\lambda-\lambda^{-2})\), drawn here; the dashed line is Hooke's law with Young's modulus \(3nkT\). Drag the point.`, tx`輪ゴムはこのような鎖の網目です。体積を変えずに \(\lambda\) 倍に伸ばすと、真応力は \(nkT(\lambda^2-\lambda^{-1})\)、公称応力は \(\sigma=nkT(\lambda-\lambda^{-2})\) で、ここに描いたのは後者です。破線はヤング率 \(3nkT\) のフックの法則です。点をドラッグしてください。`));
      st.g1.replaceChildren();
      const f = L.fig(st.g1, { x: [0, 1], y: [0, 20], aspect: 0.62, maxH: 300, xlabel: T(tx`extension \(\langle X\rangle/Nb\)`, tx`伸び \(\langle X\rangle/Nb\)`), ylabel: tx`\(fb/kT\)` });
      f.vline(1, { c: 'muted', dash: '4 4', w: 1.1 });
      f.line([[0, 0], [1, 3]], { c: 'c2', w: 2, dash: '6 4' });
      f.line(L.sample(0, 20, 260, (s) => [langevin(s), s]), { c: 'c1', w: 2.6 });
      if (ext >= 0) f.dot(ext, x, { c: "c3", r: 4.5, hollow: true });
      f.handle(mean, x, { c: 'hl', axis: 'x', bounds: [0, 0.951, 0, 20], label: T('mean extension', '平均の伸び'), onDrag: (X) => ctx.set('x', snapX(invLangevin(clamp(X, 0, 0.9505)))) });
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [0.5, 4], y: [-3.6, 4.2], aspect: 0.62, maxH: 300, xlabel: T(tx`stretch \(\lambda\)`, tx`伸長比 \(\lambda\)`), ylabel: tx`\(\sigma/nkT\)` });
      g.hline(0, { c: 'muted', w: 1 });
      g.line(L.sample(0.5, 2.4, 60, (l) => [l, 3 * (l - 1)]), { c: 'muted', w: 1.4, dash: '5 4' });
      g.line(L.sample(0.5, 4, 220, (l) => [l, rubber(l)]), { c: 'c4', w: 2.6 });
      g.handle(lam, rubber(lam), { c: 'hl', axis: 'x', bounds: [0.5, 4, -3.6, 4.2], label: T('stretch', '伸長'), onDrag: (X) => ctx.set('lam', clamp(Math.round(X / 0.05) * 0.05, 0.5, 4)) });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('freely jointed chain (Langevin)', '自由連結鎖（ランジュバン）') }, { c: 'c2', dash: true, label: T('Gaussian coil', 'ガウス鎖') }, { c: 'c3', kind: 'dot', label: T('the chain drawn', '描いた鎖') }, { c: 'c4', label: T('rubber, affine network', 'ゴム、アフィン網目') }]);
      const sig = rubber(lam);
      ctx.readout([
        { k: T(tx`force \(f\) on ${pol.en.replace(/^\w/, (ch) => ch.toLowerCase())}`, tx`${pol.ja}にかかる力 \(f\)`), v: tx`\(${fmtF(fpn)}\ \mathrm{pN}\)`, tone: 'key' },
        { k: T(tx`Langevin \(\langle X\rangle/Nb=\mathcal L(x)\)`, tx`ランジュバン \(\langle X\rangle/Nb=\mathcal L(x)\)`), v: fmt(mean, 3), tone: 'key' },
        { k: T(tx`Gaussian \(x/3\)`, tx`ガウス \(x/3\)`), v: fmt(x / 3, 3), tone: x / 3 > 1 ? 'warn' : undefined },
        { k: T('this chain', 'この鎖'), v: fmt(ext, 3) },
        { k: T(tx`rubber \(\sigma\) at \(\lambda=${fmt(lam, 2)}\)`, tx`ゴムの \(\sigma\)（\(\lambda=${fmt(lam, 2)}\)）`), v: tx`\(${fmt(sig, 3)}\,nkT=${fmt(0.4 * sig, 3)}\ \mathrm{MPa}\)` },
      ], x / 3 > 1
        ? T(tx`The Gaussian coil now claims an extension longer than the chain itself. Real chains stiffen sharply as they approach full length, which is why stretched rubber hardens.`, tx`ガウス鎖はいま、鎖そのものより長い伸びを主張しています。実際の鎖は全長に近づくと急に硬くなります。伸ばしたゴムが硬くなるのはこのためです。`)
        : T(tx`For the force, \(kT=4.116\) pN nm at 25 °C and \(b=${fmt(pol.b * 1e9, pol.b > 1e-8 ? 0 : 2)}\) nm. Stress in MPa is for natural rubber with \(nkT=0.4\) MPa.`, tx`力の計算には 25 °C での \(kT=4.116\) pN nm と \(b=${fmt(pol.b * 1e9, pol.b > 1e-8 ? 0 : 2)}\) nm を使っています。MPa の応力は \(nkT=0.4\) MPa の天然ゴムの値です。`));
      const pts = P.map((p) => [p[0] * BS, p[1] * BS, p[2] * BS]), end = pts[NB];
      const narrow = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.62 : 0.7, maxH: 520, camera: [3.7, -12.2, 4.6], target: [3.6, 0, -0.4], fov: 33,
        label: T('3D view of a polymer chain held between a fixed bead and a bead pulled to the right. Drag to rotate; drag the gold marker to set the mean extension.', '固定したビーズと右へ引かれるビーズの間の高分子鎖の 3D 表示。ドラッグで回転し、金色の目印をドラッグすると平均の伸びが決まります。'),
        init(S) {
          st.flat = false;
          S.sphere([-RB, 0, 0], RB, { c: '#c9ccd1', rough: 0.45, coat: 0.3 });
          st.trap = S.sphere([end[0] + RB, end[1], end[2]], RB, { c: '#efede7', rough: 0.3, coat: 0.6 });
          st.tube = S.tube(pts, { r: 0.028, c: 'c1' });
          st.joints = S.points(pts, { r: 0.05, c: 'c1', max: NB + 1 });
          st.arrow = S.arrow([end[0] + 2 * RB, end[1], end[2]], [0.3, 0, 0], { c: 'c2', r: 0.035 });
          const Lc = NB * BS;
          S.lines([[[0, 0, ZAX], [Lc, 0, ZAX]], [[0, 0, ZAX - 0.1], [0, 0, ZAX + 0.1]], [[Lc, 0, ZAX - 0.1], [Lc, 0, ZAX + 0.1]]], { c: 'muted', opacity: 0.7 });
          S.label(T("contour length Nb", "輪郭長 Nb"), [Lc - 1.1, 0, ZAX - 0.4], { small: true, align: 'middle' });
          st.flab = S.label(T('force', '力'), [end[0] + 2 * RB, 0, 0.32], { small: true, align: 'middle' });
          st.h = S.handle([mean * Lc, 0, ZAX], { plane: [[0, 0, 1], [0, 0, ZAX]], c: 'hl', onDrag: (p) => { const xx = snapX(invLangevin(clamp(p.x / Lc, 0, 0.9505))); ctx.set('x', xx); return [langevin(xx) * Lc, 0, ZAX]; } });
          S.settle(1500);
        },
        update(S) {
          const Lc = NB * BS, alen = 0.15 + 0.05 * x;
          st.tube.update(pts); st.joints.update(pts);
          st.trap.at([end[0] + RB, end[1], end[2]]);
          st.arrow.set([end[0] + 2 * RB, end[1], end[2]], [alen, 0, 0]);
          st.flab.set([end[0] + 2 * RB + alen / 2, end[1], end[2] + 0.3]);
          st.h.at([mean * Lc, 0, ZAX]);
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const Lc = NB * BS, q = L.fig(st.v3, { x: [-1, Lc + 2], y: [-1.8, 1.6], equal: true, axes: false, grid: false, maxH: 340 });
          q.circle(-RB, 0, RB, { c: 'muted', fill: true, fo: 0.4 });
          q.line(pts.map((p) => [p[0], p[2]]), { c: 'c1', w: 2 });
          q.circle(end[0] + RB, end[2], RB, { c: 'ink', fill: true, fo: 0.12 });
          q.arrow([end[0] + 2 * RB, end[2]], [end[0] + 2 * RB + 0.15 + 0.05 * x, end[2]], { c: 'c2', w: 2 });
          q.seg([0, ZAX], [Lc, ZAX], { c: 'muted' }); q.dot(mean * Lc, ZAX, { c: 'hl', r: 5 });
        },
      });
    },
  };

  /* ================= 2. DLVO: when colloids stick ================= */
  const ZCOL = ['c1', 'c2', 'c3'];
  const WMAX = 30;
  D['soft-dlvo-colloids'] = {
    render(ctx, v) {
      const lc = v.lc, z = Math.round(v.z), psi = v.psi / 1000, c = 10 ** lc / 1000;
      const k = kappa(c, z), bar = barrier(psi, c, z), lw = log10W(psi, c, z);
      const cc = [1, 2, 3].map((zz) => ccc(psi, zz));
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Interaction energy of two spheres of radius \(a=100\) nm in water (Hamaker constant \(A=10^{-20}\) J) against the gap \(h\) between their surfaces. The attraction is the exact Hamaker sum for spheres; the repulsion is the screened double layer, which decays as \(e^{-\kappa h}\).`, tx`水中の半径 \(a=100\) nm の 2 つの球（ハマカー定数 \(A=10^{-20}\) J）の相互作用エネルギーを、表面の間のすき間 \(h\) に対して描いています。引力は球についての厳密なハマカーの和、斥力は遮蔽された電気二重層で、\(e^{-\kappa h}\) のように減衰します。`));
      const vt = (h) => Vtot(h * 1e-9, psi, c, z), vA = (h) => VvdW(h * 1e-9) / KT, vR = (h) => Vdl(h * 1e-9, psi, c, z) / KT;
      const top = Math.max(12, Math.min(160, bar.v * 1.25 + 4)), bot = -Math.max(10, Math.min(60, top * 0.6));
      const f = L.fig(c1, { x: [0, 20], y: [bot, top], aspect: 0.72, maxH: 400, xlabel: T(tx`gap \(h\) (nm)`, tx`すき間 \(h\)（nm）`), ylabel: tx`\(V/kT\)` });
      const cl = (y) => clamp(y, bot - 5, top + 5);
      f.hline(0, { c: 'muted', w: 1 });
      f.line(L.sample(0.3, 20, 300, (h) => [h, cl(vA(h))]), { c: 'c1', w: 1.6, dash: '5 4' });
      f.line(L.sample(0.3, 20, 300, (h) => [h, cl(vR(h))]), { c: 'c2', w: 1.6, dash: '5 4' });
      f.line(L.sample(0.3, 20, 400, (h) => [h, cl(vt(h))]), { c: 'c4', w: 2.8 });
      f.vline(1e9 / k, { c: 'muted', w: 1, dash: '2 3' });
      f.text(1e9 / k, bot, tx`\(\kappa^{-1}\)`, { small: true, anchor: "start", dx: 4, dy: -6, c: 'muted', layer: 'main' });
      if (bar.v > 0.05 && bar.h * 1e9 < 19) { f.dot(bar.h * 1e9, bar.v, { c: 'hl', r: 5 }); f.text(bar.h * 1e9, bar.v, T('barrier', '障壁'), { small: true, anchor: 'start', dx: 8, dy: -6, layer: 'main' }); }
      f.hover((h) => (h < 0.3 || h > 20 ? null : { x: h, y: clamp(vt(h), bot, top), text: tx`\(h=${fmt(h, 2)}\) nm, \(V=${fmt(vt(h), 2)}\,kT\)` }));
      L.h('p', 'lab-cap', c2, T(tx`Fuchs stability ratio \(W\), the factor by which the barrier slows doublet formation, against salt concentration for 1:1, 2:2 and 3:3 salts at the same surface potential. Each curve plunges to \(W\approx1\) at its critical coagulation concentration (dashed). Drag the gold point.`, tx`障壁が二量体の形成を遅らせる割合であるフックスの安定度比 \(W\) を、同じ表面電位での 1:1、2:2、3:3 塩の濃度に対して描いています。どの曲線も臨界凝集濃度（破線）で \(W\approx1\) まで急落します。金色の点をドラッグしてください。`));
      const g = L.fig(c2, { x: [-1, 3], y: [-0.5, WMAX], aspect: 0.72, maxH: 400, xlabel: T(tx`salt \(c\) (mM)`, tx`塩濃度 \(c\)（mM）`), ylabel: tx`\(\log_{10}W\)`, ticksX: [[-1, '0.1'], [0, '1'], [1, '10'], [2, "100"]] });
      [1, 2, 3].forEach((zz, i) => {
        const raw = L.seq(65, (j) => { const l = -1 + (4 * j) / 64; return [l, log10W(psi, 10 ** l / 1000, zz, 500)]; }), pts = [];
        raw.forEach((p, j) => { if (p[1] > WMAX) return; if (j > 0 && raw[j - 1][1] > WMAX) { const q = raw[j - 1], t = (WMAX - q[1]) / (p[1] - q[1]); pts.push([q[0] + t * (p[0] - q[0]), WMAX]); } pts.push(p); });
        if (pts.length > 1) g.line(pts, { c: ZCOL[i], w: zz === z ? 2.8 : 1.6, op: zz === z ? 1 : 0.65 });
        const lcc = Math.log10(cc[i] * 1000);
        if (lcc > -1 && lcc < 3) g.vline(lcc, { c: ZCOL[i], dash: '4 4', w: 1.1, op: 0.8 });
      });
      g.handle(lc, Math.min(lw, WMAX), { c: 'hl', axis: 'x', bounds: [-1, 3, -0.5, WMAX], label: T('salt', '塩'), onDrag: (X) => ctx.set('lc', clamp(Math.round(X / 0.05) * 0.05, -1, 3)) });
      L.legend(c1, [{ c: 'c4', label: T('total DLVO energy', 'DLVO エネルギーの合計') }, { c: 'c1', dash: true, label: T('van der Waals', 'ファンデルワールス') }, { c: 'c2', dash: true, label: T('double layer', '電気二重層') }]);
      L.legend(c2, [{ c: 'c1', label: T('1:1 salt', '1:1 塩') }, { c: 'c2', label: T('2:2 salt', '2:2 塩') }, { c: 'c3', label: T('3:3 salt', '3:3 塩') }, { c: 'muted', dash: true, label: T('critical coagulation concentration', '臨界凝集濃度') }]);
      const r2 = cc[1] / cc[0], r3 = cc[2] / cc[0];
      ctx.readout([
        { k: T(tx`Debye length \(\kappa^{-1}\)`, tx`デバイ長 \(\kappa^{-1}\)`), v: tx`\(${fmt(1e9 / k, 3)}\ \mathrm{nm}\)` },
        { k: T('barrier', '障壁'), v: bar.v > 0 ? tx`\(${fmt(bar.v, 3)}\,kT\)` : T('none', 'なし'), tone: 'key' },
        { k: T(tx`stability ratio \(W\)`, tx`安定度比 \(W\)`), v: lw > 3 ? tx`\(10^{${fmt(lw, 3)}}\)` : fmt(10 ** lw, 3), tone: lw > 1 ? 'good' : 'warn' },
        { k: T(tx`CCC for ${z}:${z} salt`, tx`${z}:${z} 塩の臨界凝集濃度`), v: tx`\(${fmt(cc[z - 1] * 1000, 3)}\ \mathrm{mM}\)` },
        { k: T('CCC ratios 1 : 2 : 3', '臨界凝集濃度の比 1 : 2 : 3'), v: tx`\(1:${fmt(r2, 3)}:${fmt(r3, 3)}\)` },
      ], T(tx`Here the critical concentration falls as \(z^{-p}\) with \(p\approx${fmt(-Math.log(r3) / Math.log(3), 2)}\). Schulze and Hardy's \(z^{-6}\) needs \(\tanh(ze\psi_0/4kT)\to1\), a high potential; at low potential the rule tends to \(z^{-2}\).`, tx`ここでは臨界濃度は \(z^{-p}\)、\(p\approx${fmt(-Math.log(r3) / Math.log(3), 2)}\) のように減ります。シュルツェ・ハーディの \(z^{-6}\) には \(\tanh(ze\psi_0/4kT)\to1\)、つまり高い電位が必要で、低い電位では規則は \(z^{-2}\) に近づきます。`));
    },
  };

  /* ================= 3. the nematic-isotropic transition (3D Monte Carlo) ================= */
  const NSW = 400, SPS = 80, SP = 0.5, SEED = 4242;   // sweeps in a quench, sweeps per second while playing, rod spacing in the scene
  let MF_CURVE = null;
  const mfCurve = () => { // the mean-field nematic branch, parametrized by the field m (stable above m_c, metastable below)
    if (MF_CURVE) return MF_CURVE;
    const st = [], meta = [];
    for (let i = 0; i <= 160; i++) { const m = MS_C.m * (1 + (i / 160) ** 2 * 7), S = msS(m); st.push([(ZC * S) / m, S]); }
    for (let i = 0; i <= 30; i++) { const m = 1.2 + ((MS_C.m - 1.2) * i) / 30, S = msS(m); meta.push([(ZC * S) / m, S]); }
    return (MF_CURVE = { st, meta });
  };
  D['soft-nematic-order'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.animHost = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
      }
      const Tm = v.T;
      if (st.Tq !== Tm) { st.Tq = Tm; st.mc = null; }
      L.setText(st.cap1, T(tx`A \(10\times10\times10\) lattice of rod-like molecules with periodic edges, quenched from random orientations to temperature \(T\) and run for ${NSW} Monte Carlo sweeps. Each rod gains energy \(-\varepsilon P_2(\cos\theta_{ij})\) for every neighbor; color shows how well a rod lines up with the director, the gold line.`, tx`周期的な端をもつ \(10\times10\times10\) の格子に並んだ棒状分子を、無作為な向きから温度 \(T\) へ急冷し、${NSW} モンテカルロスイープだけ動かしたものです。各棒は隣の棒ごとにエネルギー \(-\varepsilon P_2(\cos\theta_{ij})\) を得ます。色は、棒が配向ベクトル（金色の線）にどれだけそろっているかを示します。`));
      L.setText(st.cap2, T(tx`Order parameter against temperature. Mean field (Maier and Saupe) jumps from \(S=0\) to \(S=${fmt(MS_C.S, 3)}\) at \(T=${fmt(MS_C.T, 4)}\); the simulation on this lattice and the large-lattice value \(T_{NI}=1.1232\) show that fluctuations lower the transition. Drag the gold point to set \(T\).`, tx`温度に対する秩序変数です。平均場（マイヤー・ザウペ）は \(T=${fmt(MS_C.T, 4)}\) で \(S=0\) から \(S=${fmt(MS_C.S, 3)}\) へ跳びます。この格子のシミュレーションと大きな格子での値 \(T_{NI}=1.1232\) から、ゆらぎが転移温度を下げることがわかります。金色の点をドラッグすると \(T\) が決まります。`));
      L.setText(st.cap3, T(tx`The quench: \(S\) against Monte Carlo sweeps. Below the transition, local domains form at once and then slowly merge; above it, order never grows. The dashed line is this lattice's equilibrium value.`, tx`急冷の経過です。\(S\) をモンテカルロスイープに対して描いています。転移より下では局所的なドメインがすぐにでき、それからゆっくり合体します。転移より上では秩序は育ちません。破線はこの格子の平衡値です。`));
      // S(T): static curves once per render, the current point in the 'over' layer
      st.g1.replaceChildren();
      const mf = mfCurve();
      const f = L.fig(st.g1, { x: [0.4, 1.8], y: [0, 1], aspect: 0.62, maxH: 300, xlabel: T(tx`temperature \(kT/\varepsilon\)`, tx`温度 \(kT/\varepsilon\)`), ylabel: tx`\(S\)` });
      f.vline(T_NI_MC, { c: 'c1', dash: '3 3', w: 1.1, op: 0.8 });
      f.vline(MS_C.T, { c: 'c2', dash: '3 3', w: 1.1, op: 0.8 });
      f.line(mf.st.filter((p) => p[0] >= 0.4), { c: 'c2', w: 2.4 });
      f.line(mf.meta, { c: 'c2', w: 1.3, dash: '4 4', op: 0.7 });
      f.line([[MS_C.T, 0], [1.8, 0]], { c: 'c2', w: 2.4 });
      f.line([[MS_C.T, 0], [MS_C.T, MS_C.S]], { c: 'c2', w: 1, op: 0.6 });
      const tab = MC_TABLE.slice().sort((a, b) => a[0] - b[0]);
      f.line(tab.map((p) => [p[0], p[1]]), { c: 'c1', w: 1.8 });
      tab.forEach((p) => f.dot(p[0], p[1], { c: 'c1', r: 2.6, layer: 'main' }));
      f.text(T_NI_MC, 0.06, tx`\(T_{NI}\)`, { small: true, anchor: 'end', dx: -4, c: 'c1', layer: 'main' });
      f.handle(Tm, mcEq(Tm), { c: 'hl', axis: 'x', bounds: [0.4, 1.8, 0, 1], label: T('temperature', '温度'), onDrag: (X) => ctx.set('T', clamp(Math.round(X / 0.01) * 0.01, 0.4, 1.8)) });
      const drawTrace = () => {
        st.g2.replaceChildren();
        const g = L.fig(st.g2, { x: [0, NSW], y: [0, 1], aspect: 0.5, maxH: 240, xlabel: T('Monte Carlo sweeps', 'モンテカルロスイープ'), ylabel: tx`\(S\)` });
        g.hline(mcEq(Tm), { c: 'c1', dash: '5 4', w: 1.3 });
        if (st.trace && st.trace.length > 1) g.line(st.trace, { c: 'c4', w: 2.4 });
        if (st.trace) { const lp = st.trace[st.trace.length - 1]; g.dot(lp[0], lp[1], { c: 'hl', r: 4.5 }); }
      };
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`Monte Carlo, \(10^3\) rods`, tx`モンテカルロ、\(10^3\) 本の棒`) }, { c: 'c2', label: T('Maier-Saupe mean field', 'マイヤー・ザウペの平均場') }, { c: 'c4', label: T('this quench', 'この急冷') }]);
      const readout = () => {
        const S = st.ord ? st.ord.S : 0, sMF = msOrder(Tm), sEq = mcEq(Tm);
        ctx.readout([
          { k: T(tx`temperature \(kT/\varepsilon\)`, tx`温度 \(kT/\varepsilon\)`), v: fmt(Tm, 3) },
          { k: T(tx`order \(S\) after ${st.done ?? 0} sweeps`, tx`${st.done ?? 0} スイープ後の秩序 \(S\)`), v: fmt(S, 3), tone: 'key' },
          { k: T(tx`equilibrium \(S\), this lattice`, tx`平衡の \(S\)（この格子）`), v: fmt(sEq, 3) },
          { k: T(tx`mean field \(S\)`, tx`平均場の \(S\)`), v: fmt(sMF, 3) },
          { k: T(tx`acceptance`, tx`採択率`), v: st.mc && st.mc.tries ? fmt(st.mc.acc / st.mc.tries, 2) : '' },
        ], Tm > T_NI_MC && Tm < MS_C.T
          ? T(tx`Between \(T_{NI}=1.1232\) and \(${fmt(MS_C.T, 4)}\) mean field predicts a nematic, but fluctuations of the rods' neighbors destroy it: the simulated liquid stays isotropic.`, tx`\(T_{NI}=1.1232\) と \(${fmt(MS_C.T, 4)}\) の間では、平均場はネマチックを予言しますが、隣の棒のゆらぎがそれを壊します。シミュレーションの液体は等方的なままです。`)
          : Tm < T_NI_MC
            ? T(tx`Nematic: the rods share a direction but not positions. Small \(S\) in the first sweeps is many domains pointing different ways; they merge as the run goes on.`, tx`ネマチックです。棒は向きをそろえますが、位置はそろえません。最初のスイープで \(S\) が小さいのは、違う向きを向いた多くのドメインがあるからで、それらは計算が進むにつれて合体します。`)
            : T(tx`Isotropic: orientations are random. A finite sample of 1000 rods still shows \(S\approx0.05\), the size of a random fluctuation.`, tx`等方相です。向きは無作為です。1000 本という有限の試料では、無作為なゆらぎの大きさである \(S\approx0.05\) が残ります。`));
      };
      const place = () => {
        if (st.flat) { st.drawFlat?.(); return; }
        if (!st.rods || !st.mc) return;
        const S3 = st.S3, TH = S3.THREE, u = st.mc.u, n = st.ord.n, Mx = new TH.Matrix4(), Q = new TH.Quaternion(), Y = new TH.Vector3(0, 1, 0), U = new TH.Vector3(), Pp = new TH.Vector3(), One = new TH.Vector3(1, 1, 1), off = ((LN - 1) * SP) / 2;
        for (let i = 0; i < LN ** 3; i++) {
          const x = i % LN, y = Math.floor(i / LN) % LN, z = Math.floor(i / (LN * LN));
          U.set(u[3 * i], u[3 * i + 1], u[3 * i + 2]); Q.setFromUnitVectors(Y, U); Pp.set(x * SP - off, y * SP - off, z * SP - off);
          Mx.compose(Pp, Q, One); st.rods.setMatrixAt(i, Mx);
          const al = Math.abs(U.x * n[0] + U.y * n[1] + U.z * n[2]);
          st.rods.setColorAt(i, S3.cmap.seq(al * al));
        }
        st.rods.instanceMatrix.needsUpdate = true; if (st.rods.instanceColor) st.rods.instanceColor.needsUpdate = true;
        const R = 3.9;
        st.dir.update([[-n[0] * R, -n[1] * R, -n[2] * R], [n[0] * R, n[1] * R, n[2] * R]]);
        st.dlab.set([n[0] * (R + 0.35), n[1] * (R + 0.35), n[2] * (R + 0.35)]);
        S3.invalidate();
      };
      const step = (dt, t, lab) => {
        const target = Math.min(NSW, Math.floor(t * SPS));
        if (!st.mc || target < st.done) { st.mc = llNew(SEED, false); st.done = 0; st.trace = [[0, llOrder(st.mc).S]]; }
        while (st.done < target) { llSweep(st.mc, Tm); st.done++; if (st.done % 4 === 0 || st.done === target) st.trace.push([st.done, llOrder(st.mc).S]); }
        st.ord = llOrder(st.mc);
        drawTrace(); place(); readout();
        if (lab) lab.textContent = T(`${st.done} sweeps`, `${st.done} スイープ`);
        return target < NSW;
      };
      st.animHost.replaceChildren();
      st.anim = L.animator(st.animHost, step, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Quench from random', '無作為な向きから急冷') });
      const narrow = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.95 : 0.85, maxH: 540, camera: narrow ? [12.4, -15, 9.8] : [9.5, -11.5, 7.5], target: [0, 0, -0.2], fov: 30,
        label: T('3D view of a thousand rod-like molecules on a cubic lattice after a quench. Drag to rotate.', '急冷後の立方格子上の 1000 本の棒状分子の 3D 表示。ドラッグで回転します。'),
        init(S) {
          st.flat = false; st.S3 = S;
          const TH = S.THREE, geo = new TH.CapsuleGeometry(0.055, 0.3, 3, 10);
          st.rods = new TH.InstancedMesh(geo, S.mat(new TH.Color(1, 1, 1), { rough: 0.35, coat: 0.6 }), LN ** 3);
          st.rods.frustumCulled = false; st.rods.castShadow = true;
          S.add(st.rods);
          st.dir = S.tube([[0, 0, -3], [0, 0, 3]], { r: 0.06, c: "hl" });
          st.dlab = S.label(T('director', '配向ベクトル'), [0, 0, 3.4], { small: true, align: 'middle' });
          place(); S.settle(2000);
        },
        update() { place(); },
        fallback() {
          st.flat = true;
          st.drawFlat = () => {
            st.v3.replaceChildren();
            if (!st.mc) return;
            const q = L.fig(st.v3, { x: [-0.8, LN - 0.2], y: [-0.8, LN - 0.2], equal: true, axes: false, grid: false, maxH: 420 }), u = st.mc.u, n = st.ord.n;
            for (let x = 0; x < LN; x++) for (let z = 0; z < LN; z++) { const i = x + LN * LN * z, ux = u[3 * i], uz = u[3 * i + 2], al = Math.abs(ux * n[0] + u[3 * i + 1] * n[1] + uz * n[2]); q.seg([x - 0.42 * ux, z - 0.42 * uz], [x + 0.42 * ux, z + 0.42 * uz], { c: al > 0.8 ? 'c1' : al > 0.5 ? 'c3' : 'muted', w: 3 }); }
          };
          st.drawFlat();
        },
      });
    },
  };
})();
