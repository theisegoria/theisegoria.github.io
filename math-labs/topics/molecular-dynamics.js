'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Lennard-Jones fluid in two dimensions, reduced units (sigma = epsilon = m = k = 1), truncated and shifted at 2.5,
   * periodic box, velocity Verlet; pair correlation g(r) from the second half of the run.
   * Gravitational N-body: Plummer sphere in Henon units (G = M = 1, E = -1/4), Plummer-softened forces,
   * kick-drift-kick leapfrog; Lagrangian radii and virial ratio.
   * Wave equation u_tt = u_xx on [0, 2 pi): every scheme is advanced exactly in time, mode by mode, so the only error is
   * the spatial one; finite differences replace k^2 by their modified wavenumber.
   */
  function rng(seed) {
    let a = (seed * 2654435761) >>> 0 || 1;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const gauss = (u) => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(TAU * u());

  /* ---- Lennard-Jones ---- */
  const RC = 2.5, UC = 4 * (Math.pow(RC, -12) - Math.pow(RC, -6));
  const ljU = (r) => (r >= RC ? 0 : 4 * (Math.pow(r, -12) - Math.pow(r, -6)) - UC);
  function ljForces(x, y, n, Lb, fx, fy) {
    fx.fill(0); fy.fill(0); let U = 0, vir = 0; const h = Lb / 2, rc2 = RC * RC;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      let dx = x[i] - x[j], dy = y[i] - y[j];
      if (dx > h) dx -= Lb; else if (dx < -h) dx += Lb; if (dy > h) dy -= Lb; else if (dy < -h) dy += Lb;
      const r2 = dx * dx + dy * dy; if (r2 >= rc2) continue;
      const i2 = 1 / r2, i6 = i2 * i2 * i2, f = 24 * i2 * i6 * (2 * i6 - 1);
      fx[i] += f * dx; fy[i] += f * dy; fx[j] -= f * dx; fy[j] -= f * dy; U += 4 * i6 * (i6 - 1) - UC; vir += f * r2;
    }
    return { U, vir };
  }
  function ljInit(n, rho, T0, seed) {
    const Lb = Math.sqrt(n / rho), m = Math.ceil(Math.sqrt(n)), a = Lb / m, u = rng(seed), x = new Float64Array(n), y = new Float64Array(n), vx = new Float64Array(n), vy = new Float64Array(n);
    for (let i = 0; i < n; i++) { x[i] = ((i % m) + 0.5 + ((Math.floor(i / m) % 2) ? 0.25 : -0.25)) * a; y[i] = (Math.floor(i / m) + 0.5) * a; vx[i] = gauss(u); vy[i] = gauss(u); }
    let px = 0, py = 0; for (let i = 0; i < n; i++) { px += vx[i]; py += vy[i]; } px /= n; py /= n;
    let K = 0; for (let i = 0; i < n; i++) { vx[i] -= px; vy[i] -= py; K += 0.5 * (vx[i] ** 2 + vy[i] ** 2); }
    const s = Math.sqrt((T0 * (n - 1)) / K); for (let i = 0; i < n; i++) { vx[i] *= s; vy[i] *= s; }
    return { n, Lb, x, y, vx, vy };
  }
  // run to time tEnd with step dt; frames every `every` time units; g(r) from the second half
  function ljRun(o) {
    const { n = 100, rho = 0.8, T0 = 0.8, dt = 0.005, tEnd = 20, seed = 1, every = 0.1, nb = 60 } = o;
    const S = ljInit(n, rho, T0, seed), { Lb, x, y, vx, vy } = S, fx = new Float64Array(n), fy = new Float64Array(n);
    const steps = Math.round(tEnd / dt), fEvery = Math.max(1, Math.round(every / dt)), rmax = Math.min(Lb / 2, 4), dr = rmax / nb, hist = new Float64Array(nb);
    let P = ljForces(x, y, n, Lb, fx, fy), samples = 0;
    const kin = () => { let K = 0; for (let i = 0; i < n; i++) K += 0.5 * (vx[i] * vx[i] + vy[i] * vy[i]); return K; };
    const E0 = kin() + P.U, ts = [], frames = [], Tlog = [];
    for (let s = 0; s <= steps; s++) {
      if (s % fEvery === 0) {
        const K = kin(); ts.push([s * dt, K / n, P.U / n, (K + P.U - E0) / n, K / (n - 1), (n * (K / (n - 1)) + 0.5 * P.vir) / (Lb * Lb)]);
        frames.push(Float32Array.from({ length: 2 * n }, (_, k) => (k < n ? ((x[k] % Lb) + Lb) % Lb : ((y[k - n] % Lb) + Lb) % Lb)));
        if (s >= steps / 2) {
          samples++;
          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { let dx = x[i] - x[j], dy = y[i] - y[j]; dx -= Lb * Math.round(dx / Lb); dy -= Lb * Math.round(dy / Lb); const r = Math.hypot(dx, dy); if (r < rmax) hist[Math.floor(r / dr)] += 2; }
        }
      }
      if (s === steps) break;
      for (let i = 0; i < n; i++) { vx[i] += 0.5 * dt * fx[i]; vy[i] += 0.5 * dt * fy[i]; x[i] += dt * vx[i]; y[i] += dt * vy[i]; }
      P = ljForces(x, y, n, Lb, fx, fy);
      for (let i = 0; i < n; i++) { vx[i] += 0.5 * dt * fx[i]; vy[i] += 0.5 * dt * fy[i]; }
      if (!Number.isFinite(P.U) || Math.abs(P.U) > 1e8) { ts.push([s * dt, NaN, NaN, NaN, NaN, NaN]); break; }
    }
    const rhoN = n / (Lb * Lb), g = L2.seq(nb, (k) => { const r = (k + 0.5) * dr; return [r, samples ? hist[k] / (samples * n * rhoN * TAU * r * dr) : 0]; });
    const tail = ts.slice(Math.floor(ts.length / 2)).filter((t) => Number.isFinite(t[1]));
    const avg = (k) => tail.reduce((a, t) => a + t[k], 0) / Math.max(1, tail.length);
    const dE = ts.filter((t) => Number.isFinite(t[3])).map((t) => Math.abs(t[3]));
    return { Lb, n, ts, frames, g, Tm: avg(4), Um: avg(2), Pm: avg(5), dEmax: Math.max(...dE), stable: ts.every((t) => Number.isFinite(t[1])), E0: E0 / n, x, y, vx, vy };
  }
  const L2 = { seq: (n, f) => Array.from({ length: n }, (_, i) => f(i)) };

  /* ---- gravitational N-body: Plummer sphere ---- */
  function plummer(n, seed) {
    const u = rng(seed), p = [], v = [], sc = (3 * PI) / 16;
    for (let i = 0; i < n; i++) {
      let r; do { r = 1 / Math.sqrt(Math.pow(Math.max(1e-12, u()), -2 / 3) - 1); } while (r > 12);
      const ct = 2 * u() - 1, st = Math.sqrt(1 - ct * ct), ph = TAU * u();
      p.push([r * st * Math.cos(ph) * sc, r * st * Math.sin(ph) * sc, r * ct * sc]);
      let q; do { q = u(); } while (0.1 * u() > q * q * Math.pow(1 - q * q, 3.5));
      const ve = Math.SQRT2 * Math.pow(1 + r * r, -0.25), vv = (q * ve) / Math.sqrt(sc), c2 = 2 * u() - 1, s2 = Math.sqrt(1 - c2 * c2), p2 = TAU * u();
      v.push([vv * s2 * Math.cos(p2), vv * s2 * Math.sin(p2), vv * c2]);
    }
    for (const A of [p, v]) { const m = [0, 0, 0]; for (const a of A) for (let k = 0; k < 3; k++) m[k] += a[k] / n; for (const a of A) for (let k = 0; k < 3; k++) a[k] -= m[k]; }
    return { p, v };
  }
  // positions and velocities as flat arrays [x0, y0, z0, x1, ...], equal masses 1/n
  function nbEnergy(P, V, eps) {
    const n = P.length / 3, m = 1 / n, e2 = eps * eps; let K = 0, W = 0;
    for (let i = 0; i < n; i++) {
      K += 0.5 * m * (V[3 * i] ** 2 + V[3 * i + 1] ** 2 + V[3 * i + 2] ** 2);
      for (let j = i + 1; j < n; j++) { const dx = P[3 * i] - P[3 * j], dy = P[3 * i + 1] - P[3 * j + 1], dz = P[3 * i + 2] - P[3 * j + 2]; W -= (m * m) / Math.sqrt(dx * dx + dy * dy + dz * dz + e2); }
    }
    return { K, W, E: K + W };
  }
  function nbAcc(P, eps, A) {
    const n = P.length / 3, m = 1 / n, e2 = eps * eps; A.fill(0);
    for (let i = 0; i < n; i++) {
      const xi = P[3 * i], yi = P[3 * i + 1], zi = P[3 * i + 2]; let ax = 0, ay = 0, az = 0;
      for (let j = i + 1; j < n; j++) {
        const dx = P[3 * j] - xi, dy = P[3 * j + 1] - yi, dz = P[3 * j + 2] - zi, r2 = dx * dx + dy * dy + dz * dz + e2, f = m / (r2 * Math.sqrt(r2));
        ax += f * dx; ay += f * dy; az += f * dz; A[3 * j] -= f * dx; A[3 * j + 1] -= f * dy; A[3 * j + 2] -= f * dz;
      }
      A[3 * i] += ax; A[3 * i + 1] += ay; A[3 * i + 2] += az;
    }
  }
  const lagr = (P, fr) => { const n = P.length / 3, r = Array.from({ length: n }, (_, i) => Math.hypot(P[3 * i], P[3 * i + 1], P[3 * i + 2])).sort((a, b) => a - b); return fr.map((f) => r[Math.min(n - 1, Math.floor(f * n))]); };
  function nbRun(o) {
    const { n = 128, Q = 0.5, eps = 0.05, dt = 0.01, tEnd = 12, seed = 1, every = 0.1 } = o;
    const pl = plummer(n, seed), P = Float64Array.from(pl.p.flat()), V = Float64Array.from(pl.v.flat());
    const e0 = nbEnergy(P, V, eps), s = Math.sqrt(Q / (e0.K / -e0.W)); for (let k = 0; k < 3 * n; k++) V[k] *= s;
    const A = new Float64Array(3 * n); nbAcc(P, eps, A);
    const steps = Math.round(tEnd / dt), fe = Math.max(1, Math.round(every / dt)), frames = [], ts = [];
    let E0 = null;
    for (let st = 0; st <= steps; st++) {
      if (st % fe === 0) {
        const en = nbEnergy(P, V, eps); if (E0 === null) E0 = en.E;
        const lr = lagr(P, [0.1, 0.5, 0.9]);
        ts.push([st * dt, lr[0], lr[1], lr[2], (2 * en.K) / -en.W, (en.E - E0) / Math.abs(E0)]);
        frames.push(Float32Array.from(P));
      }
      if (st === steps) break;
      for (let k = 0; k < 3 * n; k++) { V[k] += 0.5 * dt * A[k]; P[k] += dt * V[k]; }
      nbAcc(P, eps, A);
      for (let k = 0; k < 3 * n; k++) V[k] += 0.5 * dt * A[k];
    }
    const mom = [0, 1, 2].map((c) => { let t = 0; for (let i = 0; i < n; i++) t += V[3 * i + c]; return t / n; });
    return { n, ts, frames, E0, P, V, mom, init: pl, scale: s, maxErr: Math.max(...ts.map((t) => Math.abs(t[5]))) };
  }
  // the half-mass radius of a Plummer sphere in Henon units: a / sqrt(2^(2/3) - 1), a = 3 pi / 16
  const PLUMMER_RH = (3 * PI) / 16 / Math.sqrt(Math.pow(2, 2 / 3) - 1);
  // crossing time in Henon units, and the two-body relaxation time t_rh = 0.138 N r_h^(3/2) / ln(0.4 N) (G = M = 1)
  const tRelax = (n, rh) => (0.138 * n * Math.pow(rh, 1.5)) / Math.log(0.4 * n);

  /* ---- wave equation: spectral against finite differences ---- */
  // modified wavenumber squared for the second derivative on a grid of spacing h
  const kmod2 = (scheme, k, h) => (scheme === 0 ? k * k : scheme === 1 ? (2 - 2 * Math.cos(k * h)) / (h * h) : (30 - 32 * Math.cos(k * h) + 2 * Math.cos(2 * k * h)) / (12 * h * h));
  const pulse = (x, w) => { let s = 0; for (let m = -3; m <= 3; m++) s += Math.exp(-((x - PI - TAU * m) ** 2) / (2 * w * w)); return s; };
  const exactWave = (x, t, w) => 0.5 * (pulse(x - t, w) + pulse(x + t, w));
  // scheme 0 spectral, 1 second-order, 2 fourth-order; returns grid values at time t
  function waveSolve(scheme, N, w, t) {
    const h = TAU / N, xs = Array.from({ length: N }, (_, j) => j * h), u0 = xs.map((x) => pulse(x, w)), out = new Array(N).fill(0);
    for (let k = 0; k <= N / 2; k++) {
      let re = 0, im = 0; for (let j = 0; j < N; j++) { re += u0[j] * Math.cos(k * xs[j]); im -= u0[j] * Math.sin(k * xs[j]); }
      const wgt = k === 0 || k === N / 2 ? 1 / N : 2 / N, c = Math.cos(Math.sqrt(kmod2(scheme, k, h)) * t);
      for (let j = 0; j < N; j++) out[j] += wgt * c * (re * Math.cos(k * xs[j]) - im * Math.sin(k * xs[j]));
    }
    return { xs, u: out };
  }
  // largest error over a fine grid of M points, each numerical solution read through its own Fourier modes
  // (so a shift by a whole number of cells is not mistaken for an exact answer)
  function waveErr(scheme, N, w, t, Mf = 240) {
    const h = TAU / N, xs = Array.from({ length: N }, (_, j) => j * h), u0 = xs.map((x) => pulse(x, w)), modes = [];
    for (let k = 0; k <= N / 2; k++) {
      let re = 0, im = 0; for (let j = 0; j < N; j++) { re += u0[j] * Math.cos(k * xs[j]); im -= u0[j] * Math.sin(k * xs[j]); }
      const wgt = k === 0 || k === N / 2 ? 1 / N : 2 / N, c = Math.cos(Math.sqrt(kmod2(scheme, k, h)) * t);
      modes.push([k, wgt * c * re, wgt * c * im]);
    }
    let e = 0;
    for (let q = 0; q < Mf; q++) { const x = ((q + 0.37) * TAU) / Mf; let u = 0; for (const [k, a, b] of modes) u += k === N / 2 ? a * Math.cos(k * x) : a * Math.cos(k * x) - b * Math.sin(k * x); e = Math.max(e, Math.abs(u - exactWave(x, t, w))); }
    return e;
  }

  const M = { rng, RC, ljU, ljForces, ljInit, ljRun, plummer, nbEnergy, nbAcc, nbRun, lagr, PLUMMER_RH, tRelax, kmod2, pulse, exactWave, waveSolve, waveErr };
  (window.LabModels = window.LabModels || {})['molecular-dynamics'] = M;

  /* ================= 1. Lennard-Jones fluid ================= */
  const LJC = {};
  const ljOf = (rho, T0, dt, seed) => { const key = [rho, T0, dt, seed].join(':'); if (!LJC[key]) { const ks = Object.keys(LJC); if (ks.length > 16) delete LJC[ks[0]]; LJC[key] = ljRun({ rho, T0, dt, seed }); } return LJC[key]; };
  D['md-lennard-jones'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const R = ljOf(v.rho, v.T0, v.dt, Math.round(v.seed)), Lb = R.Lb, n = R.n, nf = R.frames.length;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`${n} Lennard-Jones atoms in a periodic box, drawn at their size \(\sigma\), started on a lattice with random velocities and left alone: no thermostat, only Newton's equations integrated by velocity Verlet. The gold atom leaves a trail. Play runs the simulation from the start.`, tx`周期的な箱の中の ${n} 個のレナード・ジョーンズ原子を、大きさ \(\sigma\) で描いています。格子からランダムな速度で始め、あとは放っておきます。熱浴はなく、速度ベルレ法で積分するニュートンの方程式だけです。金色の原子は軌跡を残します。再生するとシミュレーションを最初から追います。`));
      const f = L.fig(c1, { x: [-0.6, Lb + 0.6], y: [-0.6, Lb + 0.6], equal: true, maxH: 400, xlabel: tx`\(x/\sigma\)`, ylabel: tx`\(y/\sigma\)` });
      f.rect(0, 0, Lb, Lb, { c: 'muted', w: 1.2, dash: '5 4', layer: 'under' });
      const tl = L.h('p', 'lab-cap', c1);
      L.h('p', 'lab-cap', c2, T(tx`Kinetic and potential energy per atom. As the lattice melts, kinetic energy turns into potential energy until the two settle; the temperature is \(T=\langle K\rangle/(N-1)\).`, tx`原子あたりの運動エネルギーとポテンシャルエネルギーです。格子が融けるにつれて運動エネルギーがポテンシャルエネルギーに変わり、やがて両者が落ち着きます。温度は \(T=\langle K\rangle/(N-1)\) です。`));
      const ts = R.ts.filter((t) => Number.isFinite(t[1])), tEnd = R.ts[R.ts.length - 1][0];
      const ymin = Math.min(...ts.map((t) => t[2])) - 0.2, ymax = Math.max(...ts.map((t) => t[1])) + 0.2;
      const g1 = L.fig(c2, { x: [0, 20], y: [Math.floor(ymin * 2) / 2, Math.ceil(ymax * 2) / 2], aspect: 0.36, maxH: 170, xlabel: tx`\(t\)`, ylabel: T('energy per atom', '原子あたりのエネルギー') });
      g1.line(ts.map((t) => [t[0], t[1]]), { c: 'c2', w: 1.8 }); g1.line(ts.map((t) => [t[0], t[2]]), { c: 'c3', w: 1.8 });
      L.h('p', 'lab-cap', c2, T(tx`Drift of the total energy per atom from its starting value. Velocity Verlet is symplectic: the error stays bounded and shrinks as \(\Delta t^2\) for a smooth force, until the step is too large to resolve a collision.`, tx`原子あたりの全エネルギーの、最初の値からのずれです。速度ベルレ法はシンプレクティックなので、誤差は有界にとどまり、滑らかな力なら \(\Delta t^2\) に比例して小さくなります。ただし、衝突を分解できないほど刻みが大きいと崩れます。`));
      const dEm = Math.max(1e-6, ...ts.map((t) => Math.abs(t[3]))), sc = Math.pow(10, Math.floor(Math.log10(dEm)));
      const g2 = L.fig(c2, { x: [0, 20], y: [-1.2 * dEm / sc, 1.2 * dEm / sc], aspect: 0.32, maxH: 150, xlabel: tx`\(t\)`, ylabel: tx`\(\Delta E/N\ (\times10^{${Math.round(Math.log10(sc))}})\)` });
      g2.hline(0, { c: 'muted', w: 1 }); g2.line(ts.map((t) => [t[0], t[3] / sc]), { c: 'c1', w: 1.6 });
      L.h('p', 'lab-cap', c2, T(tx`The pair correlation \(g(r)\): the density of neighbors at distance \(r\) relative to an ideal gas. Its peaks are the shells of neighbors, and the potential \(U(r)\) (dashed, rescaled) shows why the first sits near \(2^{1/6}\sigma\).`, tx`対相関関数 \(g(r)\) は、距離 \(r\) にある隣の原子の密度を理想気体に対する比で表したものです。山は隣の原子の殻で、ポテンシャル \(U(r)\)（破線、縮尺変更）を見ると、最初の山が \(2^{1/6}\sigma\) の近くにある理由がわかります。`));
      const gmax = Math.max(3, ...R.g.map((p) => p[1])) * 1.08;
      const g3 = L.fig(c2, { x: [0, 4], y: [-0.6, gmax], aspect: 0.4, maxH: 180, xlabel: tx`\(r/\sigma\)`, ylabel: tx`\(g(r)\)` });
      g3.hline(1, { c: 'muted', dash: '4 4' }); g3.hline(0, { c: 'muted', w: 1 });
      g3.line(L.sample(0.95, 2.5, 120, (r) => [r, Math.max(-0.6, 0.6 * ljU(r))]), { c: 'muted', w: 1.4, dash: '5 4' });
      g3.area(R.g.filter((p) => p[0] < 4), { c: 'c4', fo: 0.15, base: 0 }); g3.line(R.g.filter((p) => p[0] < 4), { c: 'c4', w: 2.2 });
      L.legend(ctx.host, [{ c: 'c2', label: T('kinetic', '運動') }, { c: 'c3', label: T('potential', 'ポテンシャル') }, { c: 'c1', label: T('total energy drift', '全エネルギーのずれ') }, { c: 'c4', label: tx`\(g(r)\)` }]);
      const drawFrame = (k) => {
        const F = R.frames[k]; f.clear('over');
        for (let i = 0; i < n; i++) f.circle(F[i], F[n + i], 0.5, { c: i === 0 ? 'hl' : 'c1', w: 1, fill: true, fo: i === 0 ? 0.85 : 0.35, layer: 'over' });
        const tr = []; for (let q = Math.max(0, k - 40); q <= k; q++) tr.push([R.frames[q][0], R.frames[q][n]]);
        for (let q = 1; q < tr.length; q++) if (Math.hypot(tr[q][0] - tr[q - 1][0], tr[q][1] - tr[q - 1][1]) < Lb / 2) f.seg(tr[q - 1], tr[q], { c: 'hl', w: 1.6, op: 0.4 + (0.6 * q) / tr.length, layer: 'over' });
        L.setText(tl, T(tx`\(t=${fmt(R.ts[Math.min(k, R.ts.length - 1)][0], 1)}\) in units of \(\sigma\sqrt{m/\varepsilon}\)`, tx`\(t=${fmt(R.ts[Math.min(k, R.ts.length - 1)][0], 1)}\)（単位 \(\sigma\sqrt{m/\varepsilon}\)）`));
      };
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const k = Math.min(nf - 1, Math.floor((t / 8) * (nf - 1))); drawFrame(k); lab.textContent = ''; return t < 8; }, { autoplay: false, initialT: 8, duration: 8, once: true });
      const first = R.g.reduce((a, b) => (b[1] > a[1] ? b : a));
      ctx.readout([
        { k: T(tx`temperature \(T\)`, tx`温度 \(T\)`), v: fmt(R.Tm, 3), tone: 'key' },
        { k: T(tx`potential energy per atom \(\langle U\rangle/N\)`, tx`原子あたりのポテンシャルエネルギー \(\langle U\rangle/N\)`), v: fmt(R.Um, 3) },
        { k: T(tx`pressure \(P\) (virial)`, tx`圧力 \(P\)（ビリアル）`), v: fmt(R.Pm, 3) },
        { k: T(tx`largest energy drift \(|\Delta E|/N\)`, tx`全エネルギーの最大のずれ \(|\Delta E|/N\)`), v: R.stable ? tx`\(${fmt(R.dEmax / sc, 2)}\times10^{${Math.round(Math.log10(sc))}}\)` : T('blew up', '発散'), tone: R.stable && R.dEmax < 0.01 ? 'good' : 'warn' },
        { k: T(tx`first peak of \(g(r)\)`, tx`\(g(r)\) の最初の山`), v: tx`\(r=${fmt(first[0], 2)},\ g=${fmt(first[1], 2)}\)` },
      ], !R.stable || R.dEmax > 0.05
        ? T('The step is too large: atoms overlap within a single step, the repulsion throws them apart with energy that was never there, and the run is no longer a sample of anything.', '刻みが大きすぎます。原子が 1 ステップの間に重なり、もともとなかったエネルギーで反発して飛び散り、この試行はもはや何の標本にもなっていません。')
        : first[1] > 3.5
          ? T(tx`Sharp, split peaks in \(g(r)\) and atoms rattling in place: at this density and temperature the system has crystallized into a triangular lattice.`, tx`鋭く分かれた \(g(r)\) の山と、その場で震える原子。この密度と温度では、系は三角格子に結晶化しています。`)
          : T('One sharp first shell, a weaker second and then nothing: short-range order without long-range order, the signature of a liquid. At low density only the first peak survives, as in a gas.', '鋭い第 1 の殻、弱い第 2 の殻、その先は何もない。長距離の秩序のない短距離の秩序で、液体のしるしです。密度が低いと、気体のように最初の山だけが残ります。'));
    },
  };

  /* ================= 2. gravitational N-body: a cluster relaxing (3D) ================= */
  const NBC = {}, NB_N = 128, T_END = 12, HI = 7, AR = 1.6;   // star 7 carries the velocity handle
  const nbOf = (Q, eps, dt, seed) => { const key = [Q, eps, dt, seed].join(':'); if (!NBC[key]) { const ks = Object.keys(NBC); if (ks.length > 12) delete NBC[ks[0]]; NBC[key] = nbRun({ n: NB_N, Q, eps, dt, tEnd: T_END, seed }); } return NBC[key]; };
  function nbPanels(st, R, v) {
    st.g1.replaceChildren(); st.g2.replaceChildren(); st.g3.replaceChildren();
    const ts = R.ts, rmax = Math.min(6, Math.max(2, ...ts.map((t) => t[3])) * 1.1);
    const f = L.fig(st.g1, { x: [0, T_END], y: [0, rmax], aspect: 0.4, maxH: 180, xlabel: tx`\(t\)`, ylabel: T('radius', '半径') });
    f.line(ts.map((t) => [t[0], t[1]]), { c: 'c2', w: 2 }); f.line(ts.map((t) => [t[0], t[2]]), { c: 'c1', w: 2.2 }); f.line(ts.map((t) => [t[0], t[3]]), { c: 'c3', w: 2 });
    f.hline(PLUMMER_RH, { c: 'muted', dash: '4 4' });
    const g = L.fig(st.g2, { x: [0, T_END], y: [0, 2], aspect: 0.32, maxH: 150, xlabel: tx`\(t\)`, ylabel: tx`\(2K/|W|\)` });
    g.hline(1, { c: 'muted', dash: '4 4' }); g.line(ts.map((t) => [t[0], clamp(t[4], 0, 2)]), { c: 'c4', w: 2 });
    const h = L.fig(st.g3, { x: [0, T_END], y: [-9, 0.3], aspect: 0.32, maxH: 150, ticksY: [[-8, '10⁻⁸'], [-6, '10⁻⁶'], [-4, '10⁻⁴'], [-2, '10⁻²'], [0, '1']], xlabel: tx`\(t\)`, ylabel: tx`\(|\Delta E/E|\)` });
    h.line(ts.slice(1).map((t) => [t[0], clamp(Math.log10(Math.abs(t[5]) + 1e-12), -9, 0.3)]), { c: 'c1', w: 1.6 });
    st.leg.replaceChildren();
    L.legend(st.leg, [{ c: 'c2', label: T('10% mass radius', '質量 10% の半径') }, { c: 'c1', label: T('half-mass radius; energy error', '半質量半径、エネルギー誤差') }, { c: 'c3', label: T('90% mass radius', '質量 90% の半径') }, { c: 'c4', label: T('virial ratio', 'ビリアル比') }]);
  }
  D['md-nbody-cluster'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, R = nbOf(v.Q, v.eps, v.dt, Math.round(v.seed)); st.R = R;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`${NB_N} equal stars drawn from a Plummer sphere and followed under their mutual gravity, with every pair force softened over \(\varepsilon\). Orange stars started in the inner tenth of the mass, blue ones further out. The gold arrow is one star's starting velocity: drag its tip to scale every star's speed, and so the virial ratio, before the run.`, tx`プラマー球から引いた ${NB_N} 個の等しい星を、互いの重力のもとで追います。すべての対の力は \(\varepsilon\) の範囲でなまらせています。オレンジの星は質量の内側 10% から、青い星はそれより外から出発しました。金色の矢印は 1 つの星の最初の速度です。その先端をドラッグすると、試行の前にすべての星の速さを、したがってビリアル比を変えられます。`));
      L.setText(st.cap2, T(tx`Radii containing 10%, 50% and 90% of the mass. Two-body encounters let the core contract and the halo swell even in equilibrium; a cold start collapses and bounces in about a crossing time. Dashed: the Plummer half-mass radius.`, tx`質量の 10%、50%、90% を含む半径です。平衡状態でも、2 体の遭遇によって中心核は縮み、外側の部分は膨らみます。冷たい出発では、およそ 1 横断時間で崩壊して跳ね返ります。破線はプラマー球の半質量半径です。`));
      L.setText(st.cap3, T(tx`Virial ratio \(2K/|W|\), which settles to 1 in equilibrium, and the relative error in total energy, which a leapfrog step keeps bounded and which grows as \(\Delta t^2\).`, tx`平衡で 1 に落ち着くビリアル比 \(2K/|W|\) と、全エネルギーの相対誤差です。リープフロッグ法の刻みは誤差を有界に保ち、誤差は \(\Delta t^2\) に比例して大きくなります。`));
      nbPanels(st, R, v);
      const ts = R.ts, last = ts[ts.length - 1], rh0 = ts[0][2], trh = tRelax(NB_N, rh0);
      ctx.readout([
        { k: T(tx`initial virial ratio \(2K/|W|\)`, tx`最初のビリアル比 \(2K/|W|\)`), v: fmt(ts[0][4], 2), tone: 'key' },
        { k: T(tx`half-mass radius: start, end`, tx`半質量半径：最初、最後`), v: tx`\(${fmt(rh0, 3)},\ ${fmt(last[2], 3)}\)` },
        { k: T(tx`crossing time, relaxation time \(t_{\rm rh}\)`, tx`横断時間、緩和時間 \(t_{\rm rh}\)`), v: tx`\(${fmt(2 * Math.SQRT2, 2)},\ ${fmt(trh, 2)}\)` },
        { k: T(tx`largest \(|\Delta E/E|\)`, tx`最大の \(|\Delta E/E|\)`), v: tx`\(${fmt(R.maxErr * 1e4, 2)}\times10^{-4}\)`, tone: R.maxErr < 1e-3 ? 'good' : 'warn' },
        { k: T('total momentum', '全運動量'), v: tx`\(${fmt(Math.hypot(...R.mom) * 1e15, 2)}\times10^{-15}\)` },
      ], R.maxErr > 0.01
        ? T(tx`The energy is no longer conserved: with softening \(\varepsilon=${fmt(v.eps, 3)}\) the closest passes are faster than the step \(\Delta t=${fmt(v.dt, 3)}\) can follow, and each one kicks energy into the system. Raise the softening or shorten the step.`, tx`エネルギーはもはや保存されていません。ソフトニング \(\varepsilon=${fmt(v.eps, 3)}\) では、最も近い通過が刻み \(\Delta t=${fmt(v.dt, 3)}\) で追えないほど速く、通過のたびにエネルギーが系に注ぎ込まれます。ソフトニングを大きくするか、刻みを短くしてください。`)
        : v.Q < 0.3
        ? T('Started cold, the cluster falls in on itself, overshoots and rebounds. Violent relaxation, the changing mean field, brings the virial ratio to 1 within a couple of crossing times, far faster than encounters between stars could.', '冷たく出発した星団は自分自身の上に落ち込み、行き過ぎて跳ね返ります。平均場が変化することによる激しい緩和が、星どうしの遭遇よりはるかに速く、横断時間の数倍以内でビリアル比を 1 にします。')
        : v.Q > 0.6
          ? T('Started hot, the cluster has more kinetic energy than equilibrium allows: it expands and sheds its fastest stars until the virial ratio falls back to 1.', '熱く出発した星団は、平衡が許すより多くの運動エネルギーをもっています。膨張し、最も速い星を失いながら、ビリアル比が 1 に戻るまで落ち着きます。')
          : T(tx`In virial equilibrium the cluster keeps its size on average, but with only ${NB_N} stars the relaxation time is comparable to a crossing time, so encounters already push the core in and the halo out.`, tx`ビリアル平衡では星団は平均として大きさを保ちますが、星が ${NB_N} 個しかないので緩和時間は横断時間と同程度で、遭遇がすでに中心核を内へ、外側を外へ押しています。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.8, maxH: 540, camera: (ctx.host.clientWidth || 900) < 560 ? [5.6, -7.0, 4.2] : [4.6, -5.8, 3.4], target: [0, 0, 0], fov: 34,
        label: T('3D view of a star cluster evolving under gravity. Drag to rotate; drag the gold arrow tip to change the starting speeds.', '重力のもとで進化する星団の 3D 表示。ドラッグで回転し、金色の矢印の先端をドラッグすると最初の速さが変わります。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          st.cin = null; st.k = 0;
          st.pts = S.points(L.seq(NB_N, () => [0, 0, 0]), { colours: L.seq(NB_N, () => new TH.Color(1, 1, 1)), r: 0.045, max: NB_N, rough: 0.3, glow: 0.4 }); st.pts.castShadow = false;
          st.half = new TH.Mesh(new TH.SphereGeometry(1, 48, 24), S.mat('c1', { opacity: 0.1, rough: 0.6 })); st.half.castShadow = false; st.half.userData.noOcclude = true; S.add(st.half);
          st.arr = S.arrow([0, 0, 0], [1, 0, 0], { c: 'hl', r: 0.03 });
          st.tl = S.label('', [0, 0, 2.1], { small: true, align: 'middle' });
          st.hdl = S.handle([1, 0, 0], { r: 0.07, c: 'hl', facing: true, onDrag: (q) => {
            const P0 = st.R.frames[0], b = [P0[3 * HI], P0[3 * HI + 1], P0[3 * HI + 2]], d = st.dir, len = (q.x - b[0]) * d[0] + (q.y - b[1]) * d[1] + (q.z - b[2]) * d[2];
            const Qn = clamp(Math.round((st.Q * Math.pow(Math.max(0.05, len) / st.len, 2)) * 20) / 20, 0.05, 0.8); ctx.set('Q', Qn);
            return [b[0] + d[0] * Math.max(0.05, len), b[1] + d[1] * Math.max(0.05, len), b[2] + d[2] * Math.max(0.05, len)];
          } });
          S.animate((dt) => {
            if (S.reduced()) return false;
            st.k = (st.k + dt * 10) % st.R.frames.length; st.show?.(Math.floor(st.k)); return true;
          });
        },
        update(S, v2) {
          const TH = S.THREE, R2 = st.R, P0 = R2.frames[0];
          const r0 = L.seq(NB_N, (i) => Math.hypot(P0[3 * i], P0[3 * i + 1], P0[3 * i + 2])), cut = r0.slice().sort((a, b) => a - b)[Math.floor(0.1 * NB_N)];
          const ci = S.colour('c2'), co = S.colour('c1'), cols = r0.map((r) => new TH.Color().copy(r <= cut ? ci : co));
          st.show = (k) => {
            const F = R2.frames[k], pts = L.seq(NB_N, (i) => [F[3 * i], F[3 * i + 1], F[3 * i + 2]]);
            st.pts.update(pts, cols); const rh = R2.ts[k][2]; st.half.scale.setScalar(rh);
            st.tl.set(null, tx`\(t=${fmt(R2.ts[k][0], 1)}\)`); S.invalidate();
          };
          // the velocity arrow of star HI at t = 0, drawn AR time units long
          const vel = [0, 1, 2].map((c) => R2.init.v[HI][c] * R2.scale), sp = Math.hypot(...vel), b = [P0[3 * HI], P0[3 * HI + 1], P0[3 * HI + 2]];
          st.dir = vel.map((c) => c / sp); st.len = AR * sp; st.Q = v2.Q;
          st.arr.set(b, vel.map((c) => c * AR)); st.hdl.at([b[0] + vel[0] * AR, b[1] + vel[1] * AR, b[2] + vel[2] * AR]);
          st.show(S.reduced() ? R2.frames.length - 1 : Math.floor(st.k) % R2.frames.length);
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const F = R.frames[R.frames.length - 1], f2 = L.fig(st.v3, { x: [-3, 3], y: [-3, 3], equal: true, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
          for (let i = 0; i < NB_N; i++) f2.dot(F[3 * i], F[3 * i + 1], { c: 'c1', r: 2.4 });
          f2.circle(0, 0, R.ts[R.ts.length - 1][2], { c: 'c3', dash: true });
        },
      });
    },
  };

  /* ================= 3. spectral against finite differences for the wave equation ================= */
  const SCH = [['c1', 'spectral', 'スペクトル法'], ['c2', '2nd-order differences', '2 次の差分'], ['c4', '4th-order differences', '4 次の差分']];
  D['md-spectral-solver'] = {
    render(ctx, v) {
      const N = Math.round(v.N), w = v.w, t = v.tt * TAU, sols = [0, 1, 2].map((s) => waveSolve(s, N, w, t)), errs = [0, 1, 2].map((s) => waveErr(s, N, w, t));
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`A Gaussian pulse on a periodic string, \(u_{tt}=u_{xx}\), split into two pulses that have each travelled \(${fmt(v.tt, 2)}\) times round. Black: the exact solution. Dots: each method on its \(N=${N}\) grid points. Every method is advanced exactly in time, so what you see is purely the error of the space derivative: finite differences make short waves travel too slowly and leave a wake of ripples behind the pulse.`, tx`周期的な弦 \(u_{tt}=u_{xx}\) の上のガウス型パルスが 2 つに分かれ、それぞれ \(${fmt(v.tt, 2)}\) 周進んだところです。黒が厳密解、点がそれぞれの方法の \(N=${N}\) 個の格子点での値です。どの方法も時間方向は厳密に進めているので、見えているのは空間微分の誤差だけです。差分法は短い波を遅く進ませ、パルスの後ろにさざ波の跡を残します。`));
      const f = L.fig(c1, { x: [0, TAU], y: [-0.35, 1.05], aspect: 0.62, maxH: 380, piX: true, xlabel: tx`\(x\)`, ylabel: tx`\(u\)` });
      f.line(L.sample(0, TAU, 400, (x) => [x, exactWave(x, t, w)]), { c: 'ink', w: 2.2 });
      [2, 1, 0].forEach((s) => { const S2 = sols[s], pts = S2.xs.map((x, j) => [x, S2.u[j]]); if (s) f.line([...pts, [TAU, S2.u[0]]], { c: SCH[s][0], w: 1.4, op: 0.8 }); pts.forEach(([x, y]) => f.dot(x, clamp(y, -0.35, 1.05), { c: SCH[s][0], r: s === 0 ? 4 : 3, hollow: s === 0 })); });
      L.h('p', 'lab-cap', c2, T(tx`Largest error against the number of grid points, on logarithmic axes. Second- and fourth-order differences fall as straight lines of slope \(-2\) and \(-4\); the spectral error falls faster than any power until it reaches rounding error. Drag the gold marker to change \(N\).`, tx`格子点の数に対する最大誤差を、両対数で描いています。2 次と 4 次の差分は傾き \(-2\) と \(-4\) の直線で下がり、スペクトル法の誤差は丸め誤差に達するまで、どんなべきよりも速く下がります。金色の印をドラッグすると \(N\) が変わります。`));
      const Ns = []; for (let k = 8; k <= 128; k += 4) Ns.push(k);
      const lx = (n) => Math.log10(n), ly = (e) => clamp(Math.log10(e + 1e-17), -16, 1.5);
      const g = L.fig(c2, { x: [lx(8), lx(128)], y: [-16, 1.5], aspect: 0.7, maxH: 330, ticksX: [[lx(8), '8'], [lx(16), '16'], [lx(32), '32'], [lx(64), '64'], [lx(128), '128']], ticksY: [[0, '1'], [-4, '10⁻⁴'], [-8, '10⁻⁸'], [-12, '10⁻¹²'], [-16, '10⁻¹⁶']], xlabel: tx`\(N\)`, ylabel: T('largest error', '最大誤差') });
      [0, 1, 2].forEach((s) => { const pts = Ns.map((n) => [lx(n), ly(waveErr(s, n, w, t))]); g.line(pts, { c: SCH[s][0], w: 2.2 }); });
      g.vline(lx(N), { c: 'hl', dash: '3 3' }); [0, 1, 2].forEach((s) => g.dot(lx(N), ly(errs[s]), { c: SCH[s][0], r: 5 }));
      g.handle(lx(N), -15, { c: 'hl', axis: 'x', bounds: [lx(8), lx(128), -15, -15], label: tx`\(N\)`, onDrag: (x) => ctx.set('N', clamp(Math.round(Math.pow(10, x) / 4) * 4, 8, 128)) });
      L.legend(ctx.host, [{ c: 'ink', label: T('exact', '厳密解') }, ...SCH.map(([c, en, ja]) => ({ c, label: T(en, ja) }))]);
      const h = TAU / N, kk = 1 / w, sci = (e) => { const p = Math.floor(Math.log10(e + 1e-300)); return e < 1e-3 ? tx`${fmt(e / Math.pow(10, p), 2)}\times10^{${p}}` : fmt(e, 4); };
      ctx.readout([
        { k: T('largest error: spectral', '最大誤差：スペクトル法'), v: tx`\(${sci(errs[0])}\)`, tone: 'key' },
        { k: T('2nd-order, 4th-order differences', '2 次、4 次の差分'), v: tx`\(${sci(errs[1])},\ ${sci(errs[2])}\)` },
        { k: T(tx`grid points per pulse width \(w/h\)`, tx`パルス幅あたりの格子点 \(w/h\)`), v: fmt(w / h, 2) },
        { k: T(tx`speed error at \(k=1/w\): 2nd, 4th order`, tx`\(k=1/w\) での速さの誤差：2 次、4 次`), v: tx`\(${sci(1 - Math.sqrt(kmod2(1, kk, h)) / kk)},\ ${sci(1 - Math.sqrt(kmod2(2, kk, h)) / kk)}\)` },
      ], errs[0] > 1e-3
        ? T('Too few points even for the spectral method: the grid cannot represent the pulse, and every method fails. Spectral accuracy begins once the pulse is resolved.', 'スペクトル法でさえ点が少なすぎます。格子がパルスを表現できず、どの方法も失敗します。スペクトル法の精度は、パルスが分解されてから発揮されます。')
        : T(tx`The spectral method differentiates every resolved Fourier mode exactly, so once the pulse is resolved its error drops to roundoff, while second-order differences still err by \(${fmt(errs[1], 3)}\): each extra pass round the string adds more phase error.`, tx`スペクトル法は分解できたフーリエモードをすべて厳密に微分するので、パルスが分解されると誤差は丸め誤差まで下がります。一方、2 次の差分はまだ \(${fmt(errs[1], 3)}\) の誤差があり、弦を 1 周するたびに位相の誤差が積み重なります。`));
    },
  };
})();
