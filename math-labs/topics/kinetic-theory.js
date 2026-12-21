'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Hard-sphere gases. Molecular diameters are the hard-sphere values that reproduce each gas's measured viscosity at
   * 300 K through the Chapman-Enskog result eta = (5/16) sqrt(pi m k T) / (pi d^2). Mean free path among moving molecules
   * lambda = kT / (sqrt2 pi d^2 p); collision rate z = vbar / lambda. Elementary transport: eta = (1/3) n m vbar lambda;
   * the first Chapman-Enskog approximation multiplies it by 15 pi / 32. Thermal conductivity by Eucken's relation
   * kappa = eta (c_v + 9R/4M). Between plates a gap L apart, shear stress tau = eta U / (L + 2 zeta) and heat flux
   * q = kappa dT / (L + 2 zeta_T), with slip and jump lengths chosen so that L -> 0 gives the free-molecular values with
   * diffuse walls, tau = rho vbar U / 4 and q = (gamma+1)/(gamma-1) p vbar dT / (8T).
   */
  const kB = 1.380649e-23, AMU = 1.66053906660e-27, NA = 6.02214076e23;
  const GAS = [
    { name: ['helium', 'ヘリウム'], M: 4.0026, eta300: 19.9e-6, f: 3 },
    { name: ['nitrogen', '窒素'], M: 28.013, eta300: 17.9e-6, f: 5 },
    { name: ['argon', 'アルゴン'], M: 39.948, eta300: 22.7e-6, f: 3 },
    { name: ['xenon', 'キセノン'], M: 131.29, eta300: 23.2e-6, f: 3 },
  ];
  GAS.forEach((g) => { g.m = g.M * AMU; g.d = Math.sqrt((5 / 16) * Math.sqrt(PI * g.m * kB * 300) / (PI * g.eta300)); g.gamma = (g.f + 2) / g.f; });
  const speeds = (m, T) => ({ vp: Math.sqrt((2 * kB * T) / m), vbar: Math.sqrt((8 * kB * T) / (PI * m)), vrms: Math.sqrt((3 * kB * T) / m) });
  const mbPdf = (v, m, T) => { const a = m / (2 * kB * T); return 4 * PI * Math.pow(a / PI, 1.5) * v * v * Math.exp(-a * v * v); };
  function gasState(g, p, T) {
    const n = p / (kB * T), sig = PI * g.d * g.d, s = speeds(g.m, T), lam = 1 / (Math.SQRT2 * n * sig), z = s.vbar / lam, rho = n * g.m;
    const etaEl = (n * g.m * s.vbar * lam) / 3, eta = etaEl * (15 * PI) / 32, R = kB / g.m, cv = (g.f / 2) * R, kappa = eta * (cv + (9 / 4) * R);
    return { n, sig, ...s, lam, z, tau: 1 / z, rho, etaEl, eta, kappa, cv, R };
  }
  // shear stress and heat flux between plates a gap Lg apart, over their continuum values
  function plates(g, p, T, Lg) {
    const S = gasState(g, p, T), zeta = (2 * S.eta) / (S.rho * S.vbar), zt = (4 * S.kappa * T * (g.gamma - 1)) / ((g.gamma + 1) * p * S.vbar);
    return { ...S, zeta, zt, tauRatio: Lg / (Lg + 2 * zeta), qRatio: Lg / (Lg + 2 * zt), Kn: S.lam / Lg };
  }

  // a small seeded generator
  const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
  /* hard-sphere gas in a box [0,1] x [0,1] x [0,h], equal masses, elastic collisions; the lid at z = h can move with speed u.
     Returns the state and a step(dt, hTarget) that advances it, counting the impulse delivered to the walls. */
  function makeGas(N = 300, d = 0.05, seed = 7) {
    const r = rng(seed), P = new Float64Array(3 * N), V = new Float64Array(3 * N), R = d / 2;
    // place on a jittered lattice so nothing overlaps, every speed 1 in a random direction
    const k = Math.ceil(Math.cbrt(N)), a = 1 / k;
    for (let i = 0; i < N; i++) {
      const ix = i % k, iy = Math.floor(i / k) % k, iz = Math.floor(i / (k * k));
      P[3 * i] = (ix + 0.5) * a + (r() - 0.5) * (a - d) * 0.8; P[3 * i + 1] = (iy + 0.5) * a + (r() - 0.5) * (a - d) * 0.8; P[3 * i + 2] = (iz + 0.5) * a + (r() - 0.5) * (a - d) * 0.8;
      const c = 2 * r() - 1, ph = TAU * r(), s = Math.sqrt(1 - c * c); V[3 * i] = s * Math.cos(ph); V[3 * i + 1] = s * Math.sin(ph); V[3 * i + 2] = c;
    }
    const G = { N, d, R, P, V, h: 1, t: 0, imp: 0, impT: 0, area: 0, cols: 0 };
    const nc = 10, cell = new Int32Array(N), head = new Int32Array(nc * nc * nc), next = new Int32Array(N);
    G.step = (dt, hT = G.h) => {
      // lid: moves toward its target at no more than 0.15 of the r.m.s. molecular speed
      const du = clamp(hT - G.h, -0.15 * dt, 0.15 * dt), u = du / dt; G.h += du;
      for (let i = 0; i < 3 * N; i++) P[i] += V[i] * dt;
      let imp = 0;
      for (let i = 0; i < N; i++) {
        for (let ax = 0; ax < 2; ax++) { const j = 3 * i + ax; if (P[j] < R && V[j] < 0) { V[j] = -V[j]; imp += 2 * V[j]; } else if (P[j] > 1 - R && V[j] > 0) { imp += 2 * V[j]; V[j] = -V[j]; } }
        const j = 3 * i + 2; if (P[j] < R && V[j] < 0) { V[j] = -V[j]; imp += 2 * V[j]; } else if (P[j] > G.h - R && V[j] > u) { imp += 2 * (V[j] - u); V[j] = 2 * u - V[j]; P[j] = Math.min(P[j], G.h - R); }
      }
      // pairs, through a cell list
      head.fill(-1);
      for (let i = 0; i < N; i++) { const cx = clamp(Math.floor(P[3 * i] * nc), 0, nc - 1), cy = clamp(Math.floor(P[3 * i + 1] * nc), 0, nc - 1), cz = clamp(Math.floor(P[3 * i + 2] * nc), 0, nc - 1), c = (cx * nc + cy) * nc + cz; cell[i] = c; next[i] = head[c]; head[c] = i; }
      for (let i = 0; i < N; i++) {
        const c = cell[i], cx = Math.floor(c / (nc * nc)), cy = Math.floor(c / nc) % nc, cz = c % nc;
        for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) for (let oz = -1; oz <= 1; oz++) {
          const x = cx + ox, y = cy + oy, z = cz + oz; if (x < 0 || y < 0 || z < 0 || x >= nc || y >= nc || z >= nc) continue;
          for (let j = head[(x * nc + y) * nc + z]; j >= 0; j = next[j]) {
            if (j <= i) continue;
            const dx = P[3 * j] - P[3 * i], dy = P[3 * j + 1] - P[3 * i + 1], dz = P[3 * j + 2] - P[3 * i + 2], r2 = dx * dx + dy * dy + dz * dz;
            if (r2 >= d * d || r2 === 0) continue;
            const dvx = V[3 * j] - V[3 * i], dvy = V[3 * j + 1] - V[3 * i + 1], dvz = V[3 * j + 2] - V[3 * i + 2], b = dvx * dx + dvy * dy + dvz * dz;
            if (b >= 0) continue;                       // already separating
            const q = b / r2;                           // exchange the normal components of the velocities
            V[3 * i] += q * dx; V[3 * i + 1] += q * dy; V[3 * i + 2] += q * dz; V[3 * j] -= q * dx; V[3 * j + 1] -= q * dy; V[3 * j + 2] -= q * dz; G.cols++;
          }
        }
      }
      G.t += dt; G.imp += imp; G.impT += dt; G.area = 2 + 4 * G.h;
      return G;
    };
    G.speeds = () => { const s = new Float64Array(N); for (let i = 0; i < N; i++) s[i] = Math.hypot(V[3 * i], V[3 * i + 1], V[3 * i + 2]); return s; };
    G.moments = () => { let m2 = 0, m4 = 0; const s = G.speeds(); for (const x of s) { m2 += x * x; m4 += x ** 4; } m2 /= N; m4 /= N; return { v2: m2, kurt: m4 / (m2 * m2) }; };
    G.energy = () => { let e = 0; for (let i = 0; i < 3 * N; i++) e += V[i] * V[i]; return e / 2; };
    G.pressure = () => { const p = G.impT > 0 ? G.imp / (G.impT * G.area) : 0; G.imp = 0; G.impT = 0; return p; };
    return G;
  }
  /* a molecule crossing a field of fixed hard-sphere targets (a Lorentz gas) of number density n and diameter d;
     returns the collision points and free-path lengths, measured by ray casting through a periodic box */
  function lorentzFlight(nSigma = 1, d = 0.3, box = 16, nPaths = 1500, seed = 3) {
    const r = rng(seed), sig = PI * d * d, n = nSigma / sig, Nt = Math.round(n * box ** 3), nc = Math.floor(box), cs = box / nc;
    const cells = Array.from({ length: nc ** 3 }, () => []);
    const tg = new Float64Array(3 * Nt);
    for (let i = 0; i < Nt; i++) { for (let a = 0; a < 3; a++) tg[3 * i + a] = r() * box; const c = (Math.floor(tg[3 * i] / cs) * nc + Math.floor(tg[3 * i + 1] / cs)) * nc + Math.floor(tg[3 * i + 2] / cs); cells[c].push(i); }
    let pos = [box / 2, box / 2, box / 2]; const pts = [[0, 0, 0]], paths = []; let acc = [0, 0, 0];
    const dir = () => { const c = 2 * r() - 1, ph = TAU * r(), s = Math.sqrt(1 - c * c); return [s * Math.cos(ph), s * Math.sin(ph), c]; };
    let u = dir(), last = -1;
    for (let k = 0; k < nPaths; k++) {
      // march cell by cell (with periodic images) until a target lies within d of the ray
      let best = Infinity, hit = -1, hp = null; const step = cs * 0.5;
      for (let sdist = 0; sdist < 40 / nSigma + 30; sdist += step) {
        const q = [pos[0] + u[0] * sdist, pos[1] + u[1] * sdist, pos[2] + u[2] * sdist];
        const ci = q.map((x) => Math.floor((((x % box) + box) % box) / cs));
        for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) for (let oz = -1; oz <= 1; oz++) {
          const cx = (ci[0] + ox + nc) % nc, cy = (ci[1] + oy + nc) % nc, cz = (ci[2] + oz + nc) % nc;
          for (const i of cells[(cx * nc + cy) * nc + cz]) {
            if (i === last) continue;
            // nearest periodic image of the target to q
            const t = [0, 1, 2].map((a) => { let x = tg[3 * i + a]; x += Math.round((q[a] - x) / box) * box; return x; });
            const w = [t[0] - pos[0], t[1] - pos[1], t[2] - pos[2]], along = w[0] * u[0] + w[1] * u[1] + w[2] * u[2];
            if (along <= 0) continue;
            const perp2 = w[0] ** 2 + w[1] ** 2 + w[2] ** 2 - along * along; if (perp2 >= d * d) continue;
            const sHit = along - Math.sqrt(d * d - perp2); if (sHit > 0 && sHit < best) { best = sHit; hit = i; hp = t; }
          }
        }
        if (best < sdist - 2 * cs) break;
      }
      if (hit < 0) break;
      paths.push(best); acc = [acc[0] + u[0] * best, acc[1] + u[1] * best, acc[2] + u[2] * best]; pts.push(acc.slice());
      pos = [pos[0] + u[0] * best, pos[1] + u[1] * best, pos[2] + u[2] * best];
      // hard-sphere scattering is isotropic in the centre-of-mass frame of a fixed target
      u = dir(); last = hit;
    }
    return { pts, paths, mean: paths.reduce((s, x) => s + x, 0) / Math.max(1, paths.length), lam0: 1 / nSigma };
  }
  const M = { kB, AMU, NA, GAS, speeds, mbPdf, gasState, plates, rng, makeGas, lorentzFlight };
  (window.LabModels = window.LabModels || {})['kinetic-theory'] = M;

  /* ================= 1. a hard-sphere gas relaxing to the Maxwell-Boltzmann distribution (3D) ================= */
  const DT = 0.004, RELAX = 6;
  function drawHist(st, ctx, v) {
    const G = st.G, g = GAS[clamp(Math.round(v.gas), 0, 3)], s = G.speeds(), mom = G.moments();
    // reduced units: the start has <v^2> = 1 at the temperature on the slider, so 1 reduced unit is sqrt(3kT0/m)
    const unit = Math.sqrt((3 * kB * v.T) / g.m), Tnow = v.T * mom.v2, vmax = 2.6 * unit * Math.sqrt(Math.max(1, mom.v2)), nb = 26, w = vmax / nb, bins = new Array(nb).fill(0);
    for (const x of s) { const b = Math.floor((x * unit) / w); if (b < nb) bins[b]++; }
    st.g2.replaceChildren();
    const ymax = 1.25 * Math.max(...L.sample(0, vmax, 60, (x) => mbPdf(x, g.m, Tnow)).map((q) => q[1]), ...bins.map((b) => b / (G.N * w)));
    const f = L.fig(st.g2, { x: [0, vmax], y: [0, ymax], aspect: 0.62, maxH: 250, xlabel: T(tx`speed \(v\) (m/s)`, tx`速さ \(v\)（m/s）`), ylabel: tx`\(f(v)\)`, ticksY: [[0, '0']] });
    bins.forEach((b, i) => f.rect(i * w, 0, w * 0.92, b / (G.N * w), { c: 'c1', fill: 'c1', fo: 0.45, w: 0.8 }));
    f.line(L.sample(0, vmax, 140, (x) => [x, mbPdf(x, g.m, Tnow)]), { c: 'c2', w: 2.6 });
    f.vline(unit * Math.sqrt(mom.v2), { c: 'muted', dash: '4 4' });
    st.g3.replaceChildren();
    const hk = st.kurt, tmax = Math.max(RELAX, hk.length ? hk[hk.length - 1][0] : 1);
    const k = L.fig(st.g3, { x: [0, tmax], y: [0.9, 1.8], aspect: 0.42, maxH: 170, xlabel: T('collisions per molecule', '分子 1 個あたりの衝突回数'), ylabel: tx`\(\langle v^4\rangle/\langle v^2\rangle^2\)` });
    k.hline(5 / 3, { c: 'c2', dash: '5 4' }); if (hk.length > 1) k.line(hk, { c: 'c1', w: 2.2 }); if (hk.length) k.dot(hk[hk.length - 1][0], hk[hk.length - 1][1], { c: 'hl', r: 4.5 });
    const p = G.lastP ?? 0, pIdeal = (G.N * mom.v2) / (3 * G.h);
    ctx.readout([
      { k: T('temperature from the mean kinetic energy', '平均運動エネルギーから求めた温度'), v: tx`\(${fmt(Tnow, 0)}\ \mathrm{K}\)`, tone: 'key' },
      { k: T(tx`speeds \(v_p,\ \bar v,\ v_{\rm rms}\)`, tx`速さ \(v_p,\ \bar v,\ v_{\rm rms}\)`), v: (() => { const q = speeds(g.m, Tnow); return tx`\(${fmt(q.vp, 0)},\ ${fmt(q.vbar, 0)},\ ${fmt(q.vrms, 0)}\ \mathrm{m/s}\)`; })() },
      { k: T(tx`flatness \(\langle v^4\rangle/\langle v^2\rangle^2\) (Maxwell: \(5/3\))`, tx`平坦度 \(\langle v^4\rangle/\langle v^2\rangle^2\)（マクスウェル分布では \(5/3\)）`), v: fmt(mom.kurt, 3) },
      { k: T(tx`wall pressure over \(NkT/V\)`, tx`壁の圧力と \(NkT/V\) の比`), v: pIdeal > 0 && p > 0 ? fmt(p / pIdeal, 3) : '…' },
      { k: T('volume', '体積'), v: tx`\(${fmt(G.h, 2)}\,V_0\)` },
    ], mom.kurt < 1.4
      ? T('Every molecule started with the same speed in a random direction. Collisions share energy unevenly, so the spread of speeds grows until it matches Maxwell and Boltzmann.', 'どの分子も同じ速さで、向きだけばらばらに出発しました。衝突はエネルギーを不均等に分け合うので、速さの広がりはマクスウェル・ボルツマン分布に一致するまで大きくなっていきます。')
      : T('Relaxed: the histogram follows the Maxwell-Boltzmann curve at the temperature set by the mean kinetic energy. Push the piston down and the molecules bouncing off it come back faster: the gas heats as it is compressed.', '緩和しました。ヒストグラムは、平均運動エネルギーで決まる温度のマクスウェル・ボルツマン曲線に従っています。ピストンを押し下げると、それに当たって跳ね返る分子は速くなって戻り、気体は圧縮されて温まります。'));
  }
  D['mb-relaxation'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
        const b = L.h('button', 'lab-play', st.bar, T('Start again: equal speeds', '最初から：すべて同じ速さ')); b.type = 'button';
        b.addEventListener('click', () => { st.G = null; st.kurt = null; ctx.redraw(); });
      }
      if (!st.G) {
        st.G = makeGas(300, 0.05, 7); st.G.h = v.h; st.kurt = [[0, st.G.moments().kurt]];
        if (L.reduced()) while ((2 * st.G.cols) / st.G.N < RELAX) { st.G.step(DT, v.h); const tc = (2 * st.G.cols) / st.G.N; if (tc - st.kurt[st.kurt.length - 1][0] > 0.2) st.kurt.push([tc, st.G.moments().kurt]); }
      }
      L.setText(st.cap1, T(tx`Three hundred hard spheres in a box with a piston for a lid, coloured by speed (slow blue, fast gold). They started with equal speeds in random directions; only collisions between them change a speed, since the walls reflect them like mirrors. Drag the gold knob on the piston rod to compress or expand the gas. The spheres are drawn much larger than molecules, so they collide often enough to watch.`, tx`ピストンをふたにした箱の中の 300 個の剛体球で、速さで色分けしています（遅いと青、速いと金色）。最初は同じ速さで、向きだけばらばらでした。壁は鏡のように跳ね返すだけなので、速さを変えるのは球どうしの衝突だけです。ピストン棒の金色のつまみをドラッグすると、気体を圧縮したり膨張させたりできます。球は分子よりずっと大きく描いていて、観察できる程度に頻繁に衝突します。`));
      L.setText(st.cap2, T(tx`Histogram of the molecules' speeds against the Maxwell-Boltzmann distribution \(f(v)\) at the temperature their mean kinetic energy defines. The dashed line is the r.m.s. speed.`, tx`分子の速さのヒストグラムを、平均運動エネルギーで決まる温度のマクスウェル・ボルツマン分布 \(f(v)\) と比べています。破線は 2 乗平均速さです。`));
      L.setText(st.cap3, T(tx`The flatness \(\langle v^4\rangle/\langle v^2\rangle^2\) of the speed distribution: 1 when every speed is equal, \(5/3\) for Maxwell-Boltzmann. It gets there after about five collisions per molecule, and then fluctuates about it because there are only 300 molecules.`, tx`速さの分布の平坦度 \(\langle v^4\rangle/\langle v^2\rangle^2\) です。すべての速さが等しいときは 1、マクスウェル・ボルツマン分布では \(5/3\) です。分子 1 個あたり約 5 回の衝突でそこに達し、その後は分子が 300 個しかないので、そのまわりでゆらぎます。`));
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T('simulated molecules', 'シミュレーションの分子') }, { c: 'c2', label: T('Maxwell-Boltzmann', 'マクスウェル・ボルツマン分布') }, { c: 'muted', dash: true, label: tx`\(v_{\rm rms}\)` }]);
      drawHist(st, ctx, v);
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.82, maxH: 520, camera: [2.5, -2.95, 2.35], target: [0.5, 0.5, 0.62], fov: 34,
        label: T('3D box of gas molecules with a piston. Drag the gold knob to move the piston.', 'ピストン付きの箱に入った気体分子の 3D 図。金色のつまみをドラッグするとピストンが動きます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const steel = S.mat('#aeb4bb', { metal: 0.92, rough: 0.28 }), glassM = S.mat('#e8eef2', { rough: 0.08, coat: 0.3, opacity: 0.12 });
          const base = new TH.Mesh(new TH.BoxGeometry(1.16, 1.16, 0.06), S.mat('#3a3f46', { metal: 0.6, rough: 0.4 })); base.position.set(0.5, 0.5, -0.03); S.add(base);
          const walls = new TH.Mesh(new TH.BoxGeometry(1.02, 1.02, 1.12), glassM); walls.position.set(0.5, 0.5, 0.56); S.add(walls);
          const frame = []; for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) frame.push([[x, y, 0], [x, y, 1.12]]);
          for (const z of [0, 1.12]) frame.push([[0, 0, z], [1, 0, z]], [[1, 0, z], [1, 1, z]], [[1, 1, z], [0, 1, z]], [[0, 1, z], [0, 0, z]]);
          S.lines(frame, { c: 'ink', w: 1.4, opacity: 0.55 });
          st.piston = new TH.Group(); S.add(st.piston);
          const plate = new TH.Mesh(new TH.BoxGeometry(0.99, 0.99, 0.05), steel); plate.position.set(0.5, 0.5, 0.025); st.piston.add(plate);
          const rod = new TH.Mesh(new TH.CylinderGeometry(0.035, 0.035, 0.9, 24).rotateX(PI / 2), S.mat('#e4e7ea', { metal: 1, rough: 0.1 })); rod.position.set(0.5, 0.5, 0.5); st.piston.add(rod);
          st.pts = S.points(L.seq(st.G.N, () => [0, 0, 0]), { colours: L.seq(st.G.N, () => new TH.Color(1, 1, 1)), r: st.G.R, max: st.G.N, rough: 0.35 });
          st.hd = S.handle([0.5, 0.5, st.G.h + 0.95], { c: 'hl', r: 0.05, facing: true, label: T('piston', 'ピストン'), onDrag: (p) => { const hh = clamp(Math.round((p.z - 0.95) * 100) / 100, 0.4, 1); ctx.set('h', hh); return [0.5, 0.5, hh + 0.95]; } });
          let acc = 0, frames = 0, pAcc = 0;
          const place = () => {
            const G = st.G, sp = G.speeds(), P = [], C = [];
            for (let i = 0; i < G.N; i++) { P.push([G.P[3 * i], G.P[3 * i + 1], G.P[3 * i + 2]]); C.push(S.cmap.seq(clamp(sp[i] / 2, 0, 1))); }
            st.pts.update(P, C); st.piston.position.z = G.h; st.hd.at([0.5, 0.5, G.h + 0.95]);
          };
          st.place = place;
          S.animate((dt) => {
            if (S.reduced()) return false;
            const G = st.G; acc += Math.min(dt, 0.05) * 0.6;
            while (acc > DT) { G.step(DT, st.v.h); acc -= DT; }
            if (++frames % 8 === 0) {
              const tc = (G.cols * 2) / G.N; if (tc < 12 && (!st.kurt.length || tc - st.kurt[st.kurt.length - 1][0] > 0.05)) st.kurt.push([tc, G.moments().kurt]);
              if (++pAcc % 6 === 0) G.lastP = G.pressure();
              drawHist(st, ctx, st.v);
            }
            place(); return true;
          });
        },
        update(S) { st.place(); S.invalidate(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          while ((2 * st.G.cols) / st.G.N < RELAX) st.G.step(DT, v.h);
          const f2 = L.fig(st.v3, { x: [0, 1], y: [0, 1], equal: true, axes: false, grid: false, maxH: 340 }), sp = st.G.speeds();
          f2.rect(0, 0, 1, 1, { c: 'ink', fill: 'plate', w: 1.5 });
          for (let i = 0; i < st.G.N; i++) f2.circle(st.G.P[3 * i], st.G.P[3 * i + 1], st.G.R, { c: sp[i] > 1.2 ? 'hl' : 'c1', fill: true, fo: 0.7, w: 0.5 });
          drawHist(st, ctx, v);
        },
      });
    },
  };

  /* ================= 2. mean free path and collision rate against pressure ================= */
  let FLIGHT = null;
  const lenTex = (x) => { const u = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, '\\mu m'], [1e-9, 'nm']].find(([s]) => x >= s) || [1e-9, 'nm']; return tx`${fmt(x / u[0], x / u[0] < 10 ? 2 : x / u[0] < 100 ? 1 : 0)}\ \mathrm{${u[1]}}`; };
  D['mean-free-path'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      FLIGHT = FLIGHT || lorentzFlight(1, 0.3, 16, 1500, 3);
      const g = GAS[clamp(Math.round(v.gas), 0, 3)], p = Math.pow(10, v.lp), S = gasState(g, p, v.T);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`A molecule threading its way through others, seen from above: the path of a sphere of diameter \(d\) through spheres held fixed at number density \(n\). It travels straight until its centre comes within \(d\) of another centre, so it sweeps out collisions at a rate set by the cross-section \(\sigma=\pi d^2\). Free paths of the static field average \(1/n\sigma\); in a real gas the others move too, and the mean free path is shorter by \(\sqrt2\).`, tx`ほかの分子のあいだを縫って進む分子を上から見た図です。直径 \(d\) の球が、数密度 \(n\) で固定された球のあいだを進む道筋です。中心どうしが \(d\) まで近づくまではまっすぐ進むので、衝突の頻度は断面積 \(\sigma=\pi d^2\) で決まります。静止した分子の中での自由行程の平均は \(1/n\sigma\) ですが、実際の気体ではほかの分子も動いているので、平均自由行程は \(\sqrt2\) 分の 1 になります。`));
      const pts = FLIGHT.pts.slice(0, 41), xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, half = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + 0.6;
      const f = L.fig(c1, { x: [cx - half, cx + half], y: [cy - half * 0.7, cy + half * 0.7], equal: true, axes: false, grid: false, maxH: 300 });
      const bar = [cx - half + 0.4, cy - half * 0.7 + 0.35];
      f.seg(bar, [bar[0] + 1, bar[1]], { c: 'ink', w: 3, layer: 'main' }); f.text(bar[0] + 0.5, bar[1], tx`\(1/n\sigma=${lenTex(Math.SQRT2 * S.lam)}\)`, { small: true, dy: -8, layer: 'main' });
      L.h('p', 'lab-cap', c1, T(tx`Lengths of 1500 free paths measured on that flight, against the exponential law \(e^{-x/\ell}/\ell\) with \(\ell=1/n\sigma\): every stretch of path is equally likely to end in a collision, so the gas has no memory.`, tx`その飛行で測った 1500 本の自由行程の長さを、\(\ell=1/n\sigma\) とした指数法則 \(e^{-x/\ell}/\ell\) と比べています。道筋のどの区間でも衝突で終わる確率は同じなので、気体には記憶がありません。`));
      const nb = 24, xm = 4, w = xm / nb, bins = new Array(nb).fill(0); for (const x of FLIGHT.paths) { const b = Math.floor(x / w); if (b < nb) bins[b]++; }
      const h = L.fig(c1, { x: [0, xm], y: [0, 1.1], aspect: 0.42, maxH: 170, xlabel: T(tx`free path \(x\) (units of \(1/n\sigma\))`, tx`自由行程 \(x\)（\(1/n\sigma\) 単位）`), ylabel: T('density', '密度') });
      bins.forEach((b, i) => h.rect(i * w, 0, w * 0.9, b / (FLIGHT.paths.length * w), { c: 'c1', fill: 'c1', fo: 0.45, w: 0.8 }));
      h.line(L.sample(0, xm, 100, (x) => [x, Math.exp(-x)]), { c: 'c2', w: 2.4 }); h.vline(FLIGHT.mean, { c: 'hl', w: 2 });
      L.h('p', 'lab-cap', c2, T(tx`Mean free path \(\lambda=kT/\sqrt2\pi d^2p\) against pressure, on logarithmic scales. Halve the pressure and the molecules are twice as far apart along any line, so the path doubles. Drag the gold point.`, tx`圧力に対する平均自由行程 \(\lambda=kT/\sqrt2\pi d^2p\) を、両対数目盛りで描いています。圧力を半分にすると、どの直線に沿っても分子の間隔が 2 倍になるので、行程は 2 倍になります。金色の点をドラッグしてください。`));
      const lamAt = (lp) => Math.log10(gasState(g, Math.pow(10, lp), v.T).lam);
      const ticksY = [[-8, '10 nm'], [-6, '1 µm'], [-3, '1 mm'], [0, '1 m'], [3, '1 km']], ticksX = [[-4, '0.0001'], [-2, '0.01'], [0, '1'], [2, '100'], [4, '10000']];
      const k = L.fig(c2, { x: [-5, 5.3], y: [-8.6, 4.6], aspect: 0.78, maxH: 380, xlabel: T('pressure (Pa)', '圧力（Pa）'), ylabel: tx`\(\lambda\)`, ticksX, ticksY });
      for (const [lp, en, ja] of [[Math.log10(101325), 'sea level', '海面'], [Math.log10(0.032), '100 km up', '高度 100 km'], [-4, 'high vacuum', '高真空']]) { k.vline(lp, { c: 'muted', w: 1, dash: '3 4', layer: 'under' }); k.text(lp, 4.1, T(en, ja), { small: true, anchor: lp > 4 ? 'end' : 'start', dx: lp > 4 ? -4 : 4, c: 'muted', layer: 'main' }); }
      k.hline(-1, { c: 'c3', w: 1.2, dash: '5 4', layer: 'under' }); k.text(-4.8, -1, T('a 10 cm vessel', '10 cm の容器'), { small: true, anchor: 'start', dy: -6, c: 'c3', layer: 'main' });
      k.line(L.sample(-5, 5.3, 80, (x) => [x, lamAt(x)]), { c: 'c1', w: 2.6 });
      k.handle(v.lp, Math.log10(S.lam), { c: 'hl', axis: 'x', bounds: [-5, 5, -9, 5], label: T('pressure', '圧力'), onDrag: (x) => ctx.set('lp', clamp(Math.round(x * 20) / 20, -5, 5)) });
      L.legend(ctx.host, [{ c: 'c1', kind: 'fill', label: T('measured free paths', '測った自由行程') }, { c: 'c2', label: T('exponential law', '指数法則') }, { c: 'hl', label: T('their mean; present pressure', 'その平均、いまの圧力') }, { c: 'c3', dash: true, label: T(tx`\(\lambda\) equal to the vessel: free-molecular flow below`, tx`\(\lambda\) が容器と同じ大きさ：これより低圧では自由分子流`) }]);
      ctx.readout([
        { k: T(tx`number density \(n=p/kT\)`, tx`数密度 \(n=p/kT\)`), v: tx`\(${fmt(S.n, 3)}\ \mathrm{m^{-3}}\)` },
        { k: T(tx`mean free path \(\lambda\)`, tx`平均自由行程 \(\lambda\)`), v: tx`\(${lenTex(S.lam)}\)`, tone: 'key' },
        { k: T(tx`mean speed \(\bar v\)`, tx`平均の速さ \(\bar v\)`), v: tx`\(${fmt(S.vbar, 0)}\ \mathrm{m/s}\)` },
        { k: T(tx`collision rate \(z=\bar v/\lambda\)`, tx`衝突頻度 \(z=\bar v/\lambda\)`), v: tx`\(${fmt(S.z, 3)}\ \mathrm{s^{-1}}\)` },
        { k: T(tx`spacing \(n^{-1/3}\) over diameter \(d\)`, tx`間隔 \(n^{-1/3}\) と直径 \(d\) の比`), v: fmt(Math.cbrt(1 / S.n) / g.d, 1) },
      ], S.lam > 0.1
        ? T('Free-molecular regime: in an ordinary apparatus the molecules hit the walls far more often than each other, so pressure no longer spreads through the gas the usual way.', '自由分子流の領域です。普通の装置では、分子どうしよりも壁にずっと頻繁にぶつかるので、圧力はもはや通常のしかたで気体中を伝わりません。')
        : T(tx`Even at atmospheric pressure a molecule travels several hundred diameters between collisions, but it still collides billions of times a second: that is why a gas is both dilute and a fluid.`, tx`大気圧でも、分子は衝突と衝突の間に直径の数百倍進みますが、それでも毎秒数十億回衝突します。気体が希薄でありながら流体でもあるのはそのためです。`));
      // Play: the flight drawn segment by segment; the static frame is the whole flight
      const NSEG = 40;
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => {
        f.clear('over'); const m = Math.min(NSEG, Math.floor(t * 6));
        for (let i = 0; i < m; i++) f.seg([pts[i][0], pts[i][1]], [pts[i + 1][0], pts[i + 1][1]], { c: 'c1', w: 1.8, layer: 'over' });
        for (let i = 1; i <= m; i++) f.circle(pts[i][0], pts[i][1], 0.08, { c: 'c2', fill: 'c2', fo: 0.7, w: 0.8, layer: 'over' });
        f.dot(pts[m][0], pts[m][1], { c: 'hl', r: 5 });
        lab.textContent = m < NSEG ? T(`${m} collisions`, `衝突 ${m} 回`) : '';
        return m < NSEG;
      }, { autoplay: false, once: true, initialT: 100, duration: NSEG / 6, playLabel: T('Replay the flight', '飛行を再生') });
    },
  };

  /* ================= 3. viscosity and heat conduction: what molecules carry between layers ================= */
  function gapSim(seed, Kn, zeta) {
    const r = rng(seed), N = 160, W = 2.4, S = { N, W, x: new Float64Array(N), y: new Float64Array(N), vx: new Float64Array(N), vy: new Float64Array(N), q: new Float64Array(N) };
    const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r());
    const prof = (y) => (y + zeta) / (1 + 2 * zeta);
    for (let i = 0; i < N; i++) { S.x[i] = r() * W; S.y[i] = 0.02 + 0.96 * r(); S.vx[i] = gauss(); S.vy[i] = gauss(); S.q[i] = prof(S.y[i]); }
    const NB = 8, mean = new Float64Array(NB), cnt = new Float64Array(NB);
    S.step = (dt) => {
      mean.fill(0); cnt.fill(0);
      for (let i = 0; i < N; i++) { const b = Math.min(NB - 1, Math.floor(S.y[i] * NB)); mean[b] += S.q[i]; cnt[b]++; }
      for (let b = 0; b < NB; b++) mean[b] = cnt[b] ? mean[b] / cnt[b] : prof((b + 0.5) / NB);
      for (let i = 0; i < N; i++) {
        S.x[i] = (((S.x[i] + S.vx[i] * dt) % W) + W) % W; S.y[i] += S.vy[i] * dt;
        // diffuse walls: leave with the wall's value and a fresh velocity directed into the gas
        if (S.y[i] < 0) { S.y[i] = -S.y[i]; S.vy[i] = Math.abs(gauss()) + 0.05; S.vx[i] = gauss(); S.q[i] = 0; }
        if (S.y[i] > 1) { S.y[i] = 2 - S.y[i]; S.vy[i] = -(Math.abs(gauss()) + 0.05); S.vx[i] = gauss(); S.q[i] = 1; }
        // a collision with the gas: a new velocity, and the local mean of what the molecules there carry
        const sp = Math.hypot(S.vx[i], S.vy[i]);
        if (r() < (sp * dt) / Math.max(Kn, 1e-4)) { S.vx[i] = gauss(); S.vy[i] = gauss(); S.q[i] = mean[Math.min(NB - 1, Math.floor(clamp(S.y[i], 0, 0.999) * NB))]; }
      }
      S.mean = mean; return S;
    };
    S.prof = prof; S.step(0.001);
    return S;
  }
  D['transport-layers'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const mode = Math.round(v.mode), g = GAS[clamp(Math.round(v.gas), 0, 3)], Lg = v.L * 1e-3, p = Math.pow(10, v.lp), Tm = 300, P = plates(g, p, Tm, Lg);
      const ratio = mode ? P.qRatio : P.tauRatio, zl = mode ? P.zt : P.zeta, Kd = Math.min(P.Kn, 30);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, mode
        ? T(tx`Gas between a cold plate (below) and a hot one (above), \(${fmt(v.L, 2)}\) mm apart. Each molecule's arrow is the extra energy it carries; it picks up the local value at each collision and the wall's value when it bounces off a wall. Molecules crossing a layer upward carry more energy than those crossing downward: that net flow is heat conduction. The gold line is the temperature profile, with a jump at each wall when \(\lambda\) is not small.`, tx`下の冷たい板と上の熱い板の間、\(${fmt(v.L, 2)}\) mm の気体です。各分子の矢印は、その分子が運ぶ余分なエネルギーです。衝突のたびにその場所の値を受け取り、壁で跳ね返るときは壁の値を受け取ります。ある層を上向きに横切る分子は、下向きに横切る分子より多くのエネルギーを運びます。その差し引きの流れが熱伝導です。金色の線は温度分布で、\(\lambda\) が小さくないときは各壁のところで温度が跳びます。`)
        : T(tx`Gas between a fixed plate (below) and one sliding to the right (above), \(${fmt(v.L, 2)}\) mm apart. Each molecule's arrow is the sideways momentum it carries; it picks up the local value at each collision and the wall's value when it bounces off a wall. Molecules crossing a layer downward bring more forward momentum than those crossing upward take away: that transfer is the viscous stress. The gold line is the velocity profile, which slips at the walls when \(\lambda\) is not small.`, tx`下の止まった板と右へ滑る上の板の間、\(${fmt(v.L, 2)}\) mm の気体です。各分子の矢印は、その分子が運ぶ横向きの運動量です。衝突のたびにその場所の値を受け取り、壁で跳ね返るときは壁の値を受け取ります。ある層を下向きに横切る分子は、上向きに横切る分子が持ち去るより多くの前向きの運動量を運び込みます。その受け渡しが粘性応力です。金色の線は速度分布で、\(\lambda\) が小さくないときは壁のところで滑ります。`));
      const f = L.fig(c1, { x: [-0.05, 2.45], y: [-0.12, 1.12], equal: true, axes: false, grid: false, maxH: 330 });
      f.rect(-0.05, -0.12, 2.5, 0.1, { c: 'ink', fill: mode ? 'c1' : 'muted', fo: 0.6, w: 1 }); f.rect(-0.05, 1.02, 2.5, 0.1, { c: 'ink', fill: mode ? 'c2' : 'muted', fo: 0.6, w: 1 });
      if (!mode) f.arrow([1.9, 1.07], [2.3, 1.07], { c: 'ink', w: 2.4, layer: 'main' });
      const zd = Math.min(zl / Lg, 30), prof = (y) => (y + zd) / (1 + 2 * zd);
      // profile drawn at the right edge: horizontal offset proportional to the carried quantity
      const X0 = 1.75, SW = 0.6;
      f.seg([X0, 0], [X0, 1], { c: 'muted', w: 1, dash: '3 3', layer: 'under' });
      f.line(L.sample(0, 1, 30, (y) => [X0 + SW * prof(y), y]), { c: 'hl', w: 3, layer: 'main' });
      L.h('p', 'lab-cap', c2, mode
        ? T(tx`Heat flux at this gap over the continuum value \(\kappa\,\Delta T/L\), against pressure. Above about \(\lambda=L\) the conductivity does not depend on pressure at all; below it the flux falls in proportion to the number of molecules. Drag the gold point.`, tx`このすき間での熱流束を、連続体の値 \(\kappa\,\Delta T/L\) で割って圧力に対して描いています。おおよそ \(\lambda=L\) より高圧では、熱伝導率は圧力にまったくよりません。それより低圧では、流束は分子の数に比例して下がります。金色の点をドラッグしてください。`)
        : T(tx`Drag on the moving plate over the continuum value \(\eta U/L\), against pressure. Maxwell's surprise: above about \(\lambda=L\) the viscosity does not depend on pressure, because fewer molecules each carry momentum farther. Below it the drag falls with the number of molecules. Drag the gold point.`, tx`動く板にかかる抵抗を、連続体の値 \(\eta U/L\) で割って圧力に対して描いています。マクスウェルを驚かせた結果です。おおよそ \(\lambda=L\) より高圧では、粘性は圧力によりません。分子の数が減っても、1 個 1 個がそのぶん遠くまで運動量を運ぶからです。それより低圧では、抵抗は分子の数とともに下がります。金色の点をドラッグしてください。`));
      const ratioAt = (lp) => { const Q = plates(g, Math.pow(10, lp), Tm, Lg); return mode ? Q.qRatio : Q.tauRatio; };
      const k = L.fig(c2, { x: [-2, 5], y: [0, 1.08], aspect: 0.62, maxH: 300, xlabel: T('pressure (Pa)', '圧力（Pa）'), ylabel: mode ? tx`\(q/q_{\rm continuum}\)` : tx`\(\tau/\tau_{\rm continuum}\)`, ticksX: [[-2, '0.01'], [0, '1'], [2, '100'], [4, '10000']] });
      const lpKn1 = Math.log10((kB * Tm) / (Math.SQRT2 * PI * g.d * g.d * Lg));
      k.vline(lpKn1, { c: 'muted', dash: '4 4' }); k.text(lpKn1, 0.06, tx`\(\lambda=L\)`, { small: true, dx: 4, anchor: 'start', layer: 'main' });
      k.hline(1, { c: 'muted', w: 1 });
      k.line(L.sample(-2, 5, 140, (x) => [x, ratioAt(x)]), { c: 'c1', w: 2.6 });
      k.handle(v.lp, ratio, { c: 'hl', axis: 'x', bounds: [-2, 5, 0, 1.1], label: T('pressure', '圧力'), onDrag: (x) => ctx.set('lp', clamp(Math.round(x * 20) / 20, -2, 5)) });
      L.legend(ctx.host, [{ c: 'c2', label: T(mode ? 'energy carried by a molecule' : 'momentum carried by a molecule', mode ? '分子が運ぶエネルギー' : '分子が運ぶ運動量') }, { c: 'hl', label: T(mode ? 'temperature profile' : 'velocity profile', mode ? '温度分布' : '速度分布') }, { c: 'c1', label: T('flux over its continuum value', '連続体の値に対する流束') }]);
      ctx.readout([
        { k: T(tx`mean free path \(\lambda\), Knudsen number \(\lambda/L\)`, tx`平均自由行程 \(\lambda\)、クヌーセン数 \(\lambda/L\)`), v: tx`\(${lenTex(P.lam)},\ ${fmt(P.Kn, 3)}\)` },
        mode ? { k: T(tx`conductivity \(\kappa\) (Eucken)`, tx`熱伝導率 \(\kappa\)（オイケン）`), v: tx`\(${fmt(P.kappa * 1e3, 1)}\ \mathrm{mW/(m\,K)}\)`, tone: 'key' } : { k: T(tx`viscosity \(\eta\) (elementary \(\tfrac13\rho\bar v\lambda\))`, tx`粘性率 \(\eta\)（初等理論 \(\tfrac13\rho\bar v\lambda\)）`), v: tx`\(${fmt(P.eta * 1e6, 1)}\ (${fmt(P.etaEl * 1e6, 1)})\ \mu\mathrm{Pa\,s}\)`, tone: 'key' },
        { k: mode ? T(tx`temperature-jump length \(\zeta_T\)`, tx`温度跳躍長 \(\zeta_T\)`) : T(tx`slip length \(\zeta\)`, tx`すべり長 \(\zeta\)`), v: tx`\(${lenTex(zl)}\)` },
        mode ? { k: T(tx`heat flux for \(\Delta T=1\) K`, tx`\(\Delta T=1\) K での熱流束`), v: tx`\(${fmt((P.kappa * ratio) / Lg, 3)}\ \mathrm{W/m^2}\)` } : { k: T(tx`shear stress for \(U=1\) m/s`, tx`\(U=1\) m/s でのせん断応力`), v: tx`\(${fmt((P.eta * ratio) / Lg, 3)}\ \mathrm{Pa}\)` },
        { k: T('flux over its continuum value', '連続体の値に対する流束'), v: fmt(ratio, 3) },
      ], P.Kn > 1
        ? T('Free-molecular: molecules fly from wall to wall without meeting each other, so the flux is simply proportional to how many hit the walls, and so to the pressure.', '自由分子流です。分子は互いに出会うことなく壁から壁へ飛ぶので、流束は壁に当たる分子の数、つまり圧力に単純に比例します。')
        : T(tx`Viscosity and conductivity depend on temperature and on the molecule, not on the pressure. The elementary model gives \(\tfrac13\rho\bar v\lambda\); the Chapman-Enskog theory, which follows the velocity distribution properly, multiplies it by \(15\pi/32\).`, tx`粘性率と熱伝導率は温度と分子の種類によって決まり、圧力にはよりません。初等モデルでは \(\tfrac13\rho\bar v\lambda\) ですが、速度分布をきちんと追うチャップマン・エンスコグ理論では、それに \(15\pi/32\) が掛かります。`));
      // the molecules: a steady state is drawn first; Play lets it run
      const sim = gapSim(11, Kd, zd); for (let i = 0; i < 700; i++) sim.step(0.004);
      const draw = () => {
        f.clear('over');
        for (let i = 0; i < sim.N; i++) {
          const x = sim.x[i] * (1.55 / sim.W), y = sim.y[i];
          f.circle(x, y, 0.017, { c: 'c1', fill: 'c1', fo: 0.8, w: 0.5, layer: 'over' });
          if (sim.q[i] > 0.04) f.seg([x, y], [x + 0.16 * sim.q[i], y], { c: 'c2', w: 1.6, layer: 'over' });
        }
        for (let b = 0; b < 8; b++) f.circle(X0 + SW * sim.mean[b], (b + 0.5) / 8, 0.022, { c: 'hl', fill: 'plate', w: 1.6, layer: 'over' });
      };
      ctx.state.anim = L.animator(ctx.host, (dt) => { if (dt > 0) for (let i = 0; i < 4; i++) sim.step(dt / 8); draw(); return true; }, { autoplay: false, initialT: 0, playLabel: T('Let the molecules move', '分子を動かす') });
    },
  };
})();
