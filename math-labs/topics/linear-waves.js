'use strict';
(() => {
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI, tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ======================= model (pure; checked by checks/linear-waves.cjs) ======================= */

  /* ---- 1. Two strings under the same tension, joined at x = 0 ----
     Impedance Z = sqrt(T mu) = T / c, so with equal tension z = Z2 / Z1 = c1 / c2 = sqrt(mu2 / mu1).
     The incident wave travels at c1 = 1. end: 0 joined string, 1 fixed end (z -> infinity), 2 free end (z -> 0). */
  const refl = (z) => (1 - z) / (1 + z);
  const trans = (z) => 2 / (1 + z);
  const powerR = (z) => refl(z) ** 2;
  const powerT = (z) => z * trans(z) ** 2;
  const swr = (z) => { const a = Math.abs(refl(z)); return (1 + a) / (1 - a); };
  const RT = (end, z) => (end === 1 ? { R: -1, T: 0 } : end === 2 ? { R: 1, T: 2 } : { R: refl(z), T: trans(z) });
  // an asymmetric pulse: steep front (s > 0, the leading side when it moves right) and a long tail
  const pulse = (s) => (s >= 0 ? Math.exp(-0.5 * (s / 0.42) ** 2) : Math.exp(-0.5 * (s / 1.15) ** 2));
  const X0 = -6; // centre of the incident pulse at t = 0
  // d'Alembert on each side: incident + reflected on the left, transmitted (speed c2 = 1/z) on the right
  function junctionY(x, t, end, z) {
    const { R, T } = RT(end, z);
    if (x <= 0) return pulse(x - X0 - t) + R * pulse(-x - X0 - t);
    return end === 0 ? T * pulse(z * x - X0 - t) : NaN;
  }
  // a steady sinusoid of wavenumber k arriving from the left (omega = k because c1 = 1)
  function standY(x, t, end, z, k) {
    const { R, T } = RT(end, z);
    if (x <= 0) return Math.cos(k * x - k * t) + R * Math.cos(-k * x - k * t);
    return end === 0 ? T * Math.cos(k * z * x - k * t) : NaN;
  }
  // its envelope: |e^{ikx} + R e^{-ikx}| on the left, |T| on the right
  function standEnv(x, end, z, k) {
    const { R, T } = RT(end, z);
    if (x <= 0) return Math.sqrt(Math.max(0, 1 + R * R + 2 * R * Math.cos(2 * k * x)));
    return end === 0 ? Math.abs(T) : NaN;
  }

  /* ---- 2. Dispersion: a Gaussian packet built from plane waves ----
     Units are chosen so that every relation gives v_g = 1 at k = 4 except Klein-Gordon (v_g = 0.8). */
  const G = 16, MU = 3, ALPHA = 0.125;
  const DISP = [
    { w: (k) => k, d: () => 1, d2: () => 0 },                                                         // string
    { w: (k) => Math.sqrt(G * Math.abs(k)), d: (k) => 0.5 * Math.sqrt(G / Math.abs(k)), d2: (k) => -0.25 * Math.sqrt(G) * Math.abs(k) ** -1.5 }, // deep water
    { w: (k) => Math.sqrt(k * k + MU * MU), d: (k) => k / Math.sqrt(k * k + MU * MU), d2: (k) => (MU * MU) / (k * k + MU * MU) ** 1.5 },         // Klein-Gordon
    { w: (k) => ALPHA * k * k, d: (k) => 2 * ALPHA * k, d2: () => 2 * ALPHA },                        // free Schrodinger
  ];
  const omega = (mode, k) => DISP[mode].w(k);
  const vPhase = (mode, k) => DISP[mode].w(k) / k;
  const vGroup = (mode, k) => DISP[mode].d(k);
  /* psi(x, 0) = exp(-x^2 / 4 s0^2) e^{i k0 x}, whose |psi|^2 has standard deviation s0. Its spectrum is
     (s0 / sqrt(pi)) exp(-s0^2 (k - k0)^2); the integral over k is a sum over n points spaced dk apart, so the
     sum repeats every 2 pi / dk in x (157 units for dk = 0.04, far wider than the figure). */
  function packetSpec(mode, k0, s0, dk = 0.04) {
    const half = 3.4 / s0, n = 2 * Math.ceil(half / dk) + 1, h = (2 * half) / (n - 1);
    const ks = new Float64Array(n), a = new Float64Array(n), w = new Float64Array(n);
    for (let j = 0; j < n; j++) { const k = k0 - half + h * j; ks[j] = k; a[j] = (s0 / Math.sqrt(PI)) * Math.exp(-s0 * s0 * (k - k0) ** 2) * h; w[j] = omega(mode, k); }
    return { mode, k0, s0, ks, a, w, n, period: TAU / h };
  }
  function packetAt(sp, x, t) {
    let re = 0, im = 0;
    for (let j = 0; j < sp.n; j++) { const ph = sp.ks[j] * x - sp.w[j] * t; re += sp.a[j] * Math.cos(ph); im += sp.a[j] * Math.sin(ph); }
    return [re, im];
  }
  // psi on x0, x0 + dx, ... (nx points) at time t; each plane wave is advanced along x by one complex rotation per step
  function packetRow(sp, t, x0, dx, nx, re, im) {
    re.fill(0); im.fill(0);
    for (let j = 0; j < sp.n; j++) {
      const ph = sp.ks[j] * x0 - sp.w[j] * t, sr = Math.cos(sp.ks[j] * dx), si = Math.sin(sp.ks[j] * dx);
      let cr = sp.a[j] * Math.cos(ph), ci = sp.a[j] * Math.sin(ph);
      for (let i = 0; i < nx; i++) { re[i] += cr; im[i] += ci; const nr = cr * sr - ci * si; ci = cr * si + ci * sr; cr = nr; }
    }
  }
  // centre, rms width and peak of |psi|^2 on a grid
  function packetStats(sp, t, x0, dx, nx) {
    const re = new Float64Array(nx), im = new Float64Array(nx);
    packetRow(sp, t, x0, dx, nx, re, im);
    let s = 0, sx = 0, sxx = 0, pk = 0, xp = x0;
    for (let i = 0; i < nx; i++) { const x = x0 + i * dx, p = re[i] * re[i] + im[i] * im[i]; s += p; sx += p * x; sxx += p * x * x; if (p > pk) { pk = p; xp = x; } }
    const mean = sx / s;
    return { mean, width: Math.sqrt(Math.max(0, sxx / s - mean * mean)), peak: Math.sqrt(pk), xPeak: xp, re, im };
  }
  // the width predicted by the quadratic term of omega(k) (exact for Schrodinger)
  const widthEstimate = (mode, k0, s0, t) => s0 * Math.sqrt(1 + ((DISP[mode].d2(k0) * t) / (2 * s0 * s0)) ** 2);

  /* ---- 3. A circular drumhead of radius 1 and wave speed 1 ----
     Modes J_m(j_mn r) cos m(theta - theta_s), frequencies omega = j_mn. Bessel functions by Miller's backward recurrence. */
  function besselJn(x, M) {
    const out = new Float64Array(M + 1);
    if (x === 0) { out[0] = 1; return out; }
    const N = 2 * Math.ceil((Math.max(M, x) + 16 + Math.sqrt(40 * Math.max(x, 1))) / 2);
    let jp1 = 0, j = 1e-30, sum = 0;
    for (let k = N; k >= 1; k--) {
      const jm1 = ((2 * k) / x) * j - jp1;             // J_{k-1}
      jp1 = j; j = jm1;
      if (k - 1 <= M) out[k - 1] = j;
      if (k - 1 > 0 && (k - 1) % 2 === 0) sum += 2 * j;
      if (Math.abs(j) > 1e200) { j *= 1e-200; jp1 *= 1e-200; sum *= 1e-200; for (let q = k - 1; q <= M; q++) out[q] *= 1e-200; }
    }
    sum += j;                                          // J_0 + 2 (J_2 + J_4 + ...) = 1
    for (let q = 0; q <= M; q++) out[q] /= sum;
    return out;
  }
  const besselJ = (m, x) => besselJn(Math.abs(x), m)[m] * (x < 0 && m % 2 ? -1 : 1);
  const JMAX = 56;
  let ZT = null, MODES = null;
  // ZT[m] = the zeros j_m1 < j_m2 < ... of J_m below JMAX
  function drumZeros() {
    if (ZT) return ZT;
    ZT = [];
    for (let m = 0; ; m++) {
      const zs = []; let a = m + 0.5, fa = besselJ(m, a);
      for (let x = a + 0.1; x <= JMAX; x += 0.1) {
        const fb = besselJ(m, x);
        if (fa * fb < 0) { let lo = x - 0.1, hi = x, flo = fa; for (let it = 0; it < 48; it++) { const mid = 0.5 * (lo + hi), fm = besselJ(m, mid); if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; } } zs.push(0.5 * (lo + hi)); }
        fa = fb;
      }
      if (!zs.length) break;
      ZT.push(zs);
    }
    return ZT;
  }
  // every mode below JMAX, sorted by frequency, with its norm  N = integral of (J_m cos m theta)^2 over the disc
  function drumModes() {
    if (MODES) return MODES;
    MODES = [];
    drumZeros().forEach((zs, m) => zs.forEach((j, i) => MODES.push({ m, n: i + 1, j, N: ((m === 0 ? TAU : PI) * besselJ(m + 1, j) ** 2) / 2 })));
    MODES.sort((a, b) => a.j - b.j);
    MODES.forEach((q, i) => { q.idx = i; });
    return MODES;
  }
  /* A mallet strike: initial velocity v0 = exp(-|x - x_s|^2 / w^2) centred at radius r0, displacement zero; the lab keeps
     r0 <= 1 - 2.5 w so the bump lies on the head, where the projection below is exact.
     A Gaussian average of a Helmholtz eigenfunction is its value times exp(-k^2 w^2 / 4), so the projection is
     pi w^2 J_m(j r0) e^{-j^2 w^2/4}; u = sum b_mn J_m(j r) cos m theta sin(j t) / j, and mode energy is b^2 N / 2. */
  function strike(r0, w) {
    const out = [], jcut = Math.min(JMAX, 6.5 / w); let E = 0;
    for (const md of drumModes()) {
      if (md.j > jcut) break;
      const b = (PI * w * w * besselJ(md.m, md.j * r0) * Math.exp(-(md.j * md.j * w * w) / 4)) / md.N, e = 0.5 * b * b * md.N;
      out.push({ ...md, b, E: e }); E += e;
    }
    out.forEach((q) => { q.frac = q.E / E; });
    return { r0, w, modes: out, E, E0: (PI * w * w) / 4 };     // E0 = (1/2) integral of v0^2
  }
  const drumU = (sk, r, th, t) => sk.modes.reduce((s, q) => s + (q.b * besselJ(q.m, q.j * r) * Math.cos(q.m * th) * Math.sin(q.j * t)) / q.j, 0);
  const drumV = (sk, r, th, t) => sk.modes.reduce((s, q) => s + q.b * besselJ(q.m, q.j * r) * Math.cos(q.m * th) * Math.cos(q.j * t), 0);
  // J_m(j r_i) for every mode on the radial grid r_i = i / NR
  const TABS = {};
  function radialTable(NR) {
    if (TABS[NR]) return TABS[NR];
    return (TABS[NR] = drumModes().map((q) => Float64Array.from({ length: NR + 1 }, (_, i) => besselJ(q.m, (q.j * i) / NR))));
  }
  // displacement on the polar grid (NR + 1) x (NTH + 1), angle measured from the strike direction th0
  function drumField(sk, NR, NTH, t, th0, out) {
    const tab = radialTable(NR), mMax = sk.modes.reduce((a, q) => Math.max(a, q.m), 0), A = new Float64Array((mMax + 1) * (NR + 1));
    for (const q of sk.modes) {
      const c = (q.b * Math.sin(q.j * t)) / q.j; if (!c) continue;
      const row = tab[q.idx], base = q.m * (NR + 1);
      for (let i = 0; i <= NR; i++) A[base + i] += c * row[i];
    }
    for (let k = 0; k <= NTH; k++) {
      const th = (TAU * k) / NTH - th0, c1 = Math.cos(th);
      for (let i = 0; i <= NR; i++) {
        let cm1 = 1, cm = c1, s = A[i];
        for (let m = 1; m <= mMax; m++) { s += A[m * (NR + 1) + i] * cm; const nx = 2 * c1 * cm - cm1; cm1 = cm; cm = nx; }
        out[i * (NTH + 1) + k] = s;
      }
    }
    return out;
  }
  // the drum used for the hertz readouts: a 14-inch head (a = 0.1778 m), polyester film 0.19 mm thick, 3000 N/m
  const DRUM = { a: 0.1778, tension: 3000, sigma: 0.264 };
  const drumHz = (j) => (j * Math.sqrt(DRUM.tension / DRUM.sigma)) / (TAU * DRUM.a);

  (window.LabModels = window.LabModels || {})['linear-waves'] = {
    refl, trans, powerR, powerT, swr, RT, pulse, X0, junctionY, standY, standEnv,
    G, MU, ALPHA, DISP, omega, vPhase, vGroup, packetSpec, packetAt, packetRow, packetStats, widthEstimate,
    besselJn, besselJ, drumZeros, drumModes, strike, drumU, drumV, radialTable, drumField, DRUM, drumHz, JMAX,
  };

  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt;

  /* ======================= 1. superposition at a junction ======================= */
  const K1 = TAU / 4;                                  // the steady wave has wavelength 4 on the first string
  const T1 = 12.5;                                     // time of the finished frame
  const zTicks = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20];
  D['linwave-junction'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const end = Math.round(v.end), z = v.z, { R, T: TR } = RT(end, z), host = ctx.host;
      const zs = fmt(z, 2), joined = end === 0;
      // (a) the pulse
      const capA = L.h('p', 'lab-cap', host);
      L.setText(capA, joined
        ? T(tx`A pulse with a steep front runs in from the left along a string of impedance \(Z_1\) and meets a second string with \(Z_2=${zs}\,Z_1\) at \(x=0\) (the thicker line is the heavier string; the tension is the same on both). It splits into a reflected pulse of height \(R=${fmt(R, 3)}\) and a transmitted one of height \(T=${fmt(TR, 3)}\), which moves at \(c_2=c_1/${zs}\) and is ${z > 1 ? 'squeezed' : 'stretched'} by the same factor. The reflection is a mirror image: its steep front now faces left. The dashed outline is the pulse at \(t=0\).`, tx`急な前面をもつパルスが、インピーダンス \(Z_1\) の弦を左から進み、\(x=0\) で \(Z_2=${zs}\,Z_1\) の第 2 の弦に出会います（太い線が重い弦で、張力はどちらも同じです）。パルスは高さ \(R=${fmt(R, 3)}\) の反射パルスと高さ \(T=${fmt(TR, 3)}\) の透過パルスに分かれます。透過パルスは \(c_2=c_1/${zs}\) で進み、同じ比率で${z > 1 ? '縮み' : '伸び'}ます。反射は鏡像なので、急な前面が左を向きます。破線は \(t=0\) のパルスです。`)
        : end === 1
          ? T(tx`The string is tied to a wall at \(x=0\). The end cannot move, so the reflected pulse must cancel the incident one there: it comes back upside down, \(R=-1\), and mirror-reversed. The dashed outline is the pulse at \(t=0\).`, tx`弦は \(x=0\) で壁に結ばれています。端は動けないので、反射パルスはそこで入射パルスを打ち消さなければなりません。反射パルスは上下逆さま（\(R=-1\)）で、前後も反転して戻ってきます。破線は \(t=0\) のパルスです。`)
          : T(tx`The string ends in a weightless ring that slides on a smooth rod at \(x=0\). The rod exerts no vertical force, so the slope there stays zero: the pulse comes back the right way up, \(R=+1\), mirror-reversed, and while it reflects the ring rises to twice the pulse height. The dashed outline is the pulse at \(t=0\).`, tx`弦の端は、\(x=0\) のなめらかな棒の上を滑る質量のない輪につながっています。棒は縦向きの力を及ぼさないので、そこでの傾きは 0 のままです。パルスは上下そのまま（\(R=+1\)）で前後が反転して戻り、反射の間、輪はパルスの高さの 2 倍まで上がります。破線は \(t=0\) のパルスです。`));
      const yHi = Math.max(1.05, joined ? TR : end === 2 ? 2 : 1) + 0.3, yLo = Math.min(-0.25, R) - 0.25;
      const fa = L.fig(host, { x: [-10, 10], y: [yLo, yHi], aspect: 0.3, maxH: 290, xlabel: T(tx`position \(x\)`, tx`位置 \(x\)`), ylabel: tx`\(y\)` });
      fa.line(L.sample(-10, 0, 300, (x) => [x, pulse(x - X0)]), { c: 'muted', w: 1.3, dash: '4 3' });
      fa.hline(0, { c: 'muted', w: 0.8, op: 0.5 });
      if (end === 1) {
        fa.rect(0, yLo, 0.5, yHi - yLo, { c: 'muted', fill: true, fo: 0.28, nostroke: true });
        for (let y = yLo; y < yHi - 0.2; y += 0.28) fa.seg([0, y], [0.5, y + 0.25], { c: 'muted', w: 1 });
        fa.vline(0, { c: 'ink', w: 2 });
      } else if (end === 2) {
        fa.vline(0, { c: 'muted', w: 3.5, op: 0.7 });
      } else {
        fa.vline(0, { c: 'muted', w: 1, dash: '2 3' });
        fa.text(0, yHi, tx`\(x=0\)`, { anchor: 'start', dx: 4, dy: 22, small: true, c: 'muted', layer: 'main' });
      }
      fa.text(-9, yHi, T(tx`string 1, \(Z_1\)`, tx`弦 1、\(Z_1\)`), { anchor: 'start', dx: 6, dy: 22, small: true, c: 'c1', layer: 'main' });
      if (joined) fa.text(10, yHi, T(tx`string 2, \(Z_2=${zs}\,Z_1\)`, tx`弦 2、\(Z_2=${zs}\,Z_1\)`), { anchor: 'end', dx: -6, dy: 22, small: true, c: 'c3', layer: 'main' });
      const w2 = clamp(2.4 * Math.pow(z, 0.35), 1.1, 6);
      const drawA = (t) => {
        fa.clear('over');
        fa.line(L.sample(-10, 0, 420, (x) => [x, junctionY(x, t, end, z)]), { c: 'c1', w: 2.4, layer: 'over' });
        if (joined) fa.line(L.sample(0, 10, 600, (x) => [x, junctionY(x, t, end, z)]), { c: 'c3', w: w2, layer: 'over' });
        const xi = X0 + t, xr = -X0 - t, xt = (t + X0) / z;
        if (xi < -1.2) fa.text(xi, 1, T('incident', '入射'), { anchor: 'middle', dy: -8, small: true, c: 'c1', layer: 'over' });
        if (xr < -1.2) fa.text(xr, R, T(tx`reflected, \(R=${fmt(R, 2)}\)`, tx`反射、\(R=${fmt(R, 2)}\)`), { anchor: 'middle', dy: R >= 0 ? -8 : 18, small: true, c: 'c2', layer: 'over' });
        if (joined && xt > 1.2 && xt < 8.5 && TR > 0.02) fa.text(xt, TR, T(tx`transmitted, \(T=${fmt(TR, 2)}\)`, tx`透過、\(T=${fmt(TR, 2)}\)`), { anchor: xt > 6 ? 'end' : 'middle', dy: -8, small: true, c: 'c3', layer: 'over' });
        if (end === 2) fa.dot(0, junctionY(0, t, end, z), { r: 6, hollow: true, c: 'ink', layer: 'over' });
        fa.text(10, yLo, tx`\(t=${fmt(t, 1)}\)`, { anchor: 'end', dx: -6, dy: -6, small: true, c: 'muted', layer: 'over' });
      };
      const bar = L.h('div', '', host);
      // (b) the steady wave and (c) R, T against z
      const row = L.h('div', 'lab-row', host), cl = L.h('div', 'lab-col', row), cr = L.h('div', 'lab-col', row);
      const capC = L.h('p', 'lab-cap', cl);
      L.setText(capC, T(tx`A steady wave of wavelength 4 arriving from the left. Faint curves are eight moments of one period, the bold curve their envelope \(\pm\sqrt{1+R^2+2R\cos 2kx}\), with its minima marked in orange. Incident and reflected waves add to a partial standing wave whose minima, ${Math.abs(R) > 0.97 ? 'true nodes,' : tx`of height \(1-|R|\),`} sit half a wavelength apart, with ${R < 0 ? 'a minimum' : 'a maximum'} at the junction.`, tx`左から来る波長 4 の定常な波です。薄い曲線は 1 周期の中の 8 つの瞬間、太い曲線はその包絡線 \(\pm\sqrt{1+R^2+2R\cos 2kx}\) で、極小を橙で示します。入射波と反射波が足し合わされて部分的な定在波になり、その極小は${Math.abs(R) > 0.97 ? '本当の節で、' : tx`高さ \(1-|R|\) で、`}半波長ごとに並び、接合点には${R < 0 ? '極小' : '極大'}が来ます。`));
      const fc = L.fig(cl, { x: [-10, 6], y: [-2.25, 2.25], aspect: 0.62, maxH: 300, xlabel: T(tx`position \(x\)`, tx`位置 \(x\)`), ylabel: tx`\(y\)` });
      fc.hline(0, { c: 'muted', w: 0.8, op: 0.5 });
      for (let q = 0; q < 8; q++) {
        const t = (q / 8) * 4;
        fc.line(L.sample(-10, 0, 220, (x) => [x, standY(x, t, end, z, K1)]), { c: 'c1', w: 1, op: 0.28 });
        if (joined) fc.line(L.sample(0, 6, 260, (x) => [x, standY(x, t, end, z, K1)]), { c: 'c3', w: 1, op: 0.28 });
      }
      for (const s of [1, -1]) {
        fc.line(L.sample(-10, 0, 300, (x) => [x, s * standEnv(x, end, z, K1)]), { c: 'ink', w: 2 });
        if (joined) fc.line([[0, s * Math.abs(TR)], [6, s * Math.abs(TR)]], { c: 'ink', w: 2 });
      }
      if (end === 1) fc.rect(0, -2.25, 0.35, 4.5, { c: 'muted', fill: true, fo: 0.3, nostroke: true });
      if (end === 2) fc.vline(0, { c: 'muted', w: 3.5, op: 0.7 });
      if (Math.abs(R) > 0.03) {
        // envelope minima: at x = 0, -2, -4, ... when R < 0 and at x = -1, -3, ... when R > 0 (half a wavelength is 2)
        const mn = 1 - Math.abs(R);
        for (let q = 0; q < 6; q++) { const x = R < 0 ? -2 * q : -1 - 2 * q; if (x < -10) break; fc.dot(x, mn, { r: 4.5, c: 'c2', layer: 'main' }); fc.dot(x, -mn, { r: 4.5, c: 'c2', layer: 'main' }); }
      }
      const drawC = (t) => {
        fc.clear('over');
        fc.line(L.sample(-10, 0, 300, (x) => [x, standY(x, t, end, z, K1)]), { c: 'c1', w: 2.2, layer: 'over' });
        if (joined) fc.line(L.sample(0, 6, 360, (x) => [x, standY(x, t, end, z, K1)]), { c: 'c3', w: 2.2, layer: 'over' });
      };
      const capB = L.h('p', 'lab-cap', cr);
      L.setText(capB, T(tx`Reflection and transmission against \(z=Z_2/Z_1\) (log scale). \(R\) runs from \(+1\) (free end) to \(-1\) (fixed end); \(T=1+R\) always, so the string stays joined. The dashed curve is the transmitted share of the power, \(zT^2\). Drag the gold point.`, tx`反射と透過を \(z=Z_2/Z_1\)（対数目盛）に対して描いています。\(R\) は \(+1\)（自由端）から \(-1\)（固定端）まで変わり、常に \(T=1+R\) なので弦はつながったままです。破線は透過するパワーの割合 \(zT^2\) です。金色の点をドラッグしてください。`));
      const lz = Math.log10, fb = L.fig(cr, { x: [lz(0.05), lz(20)], y: [-1.12, 2.12], aspect: 0.62, maxH: 300, xlabel: tx`\(z=Z_2/Z_1\)`, ticksX: zTicks.map((q) => [lz(q), String(q)]) });
      fb.hline(0, { c: 'muted', w: 0.8, op: 0.5 }); fb.hline(1, { c: 'muted', w: 0.6, op: 0.35, dash: '2 3' }); fb.hline(-1, { c: 'muted', w: 0.6, op: 0.35, dash: '2 3' });
      fb.vline(0, { c: 'muted', w: 0.8, op: 0.4, dash: '2 3' });
      const zs2 = (x) => 10 ** x;
      fb.line(L.sample(lz(0.05), lz(20), 200, (x) => [x, powerT(zs2(x))]), { c: 'c4', w: 1.8, dash: '5 4' });
      fb.line(L.sample(lz(0.05), lz(20), 200, (x) => [x, trans(zs2(x))]), { c: 'c3', w: 2.4 });
      fb.line(L.sample(lz(0.05), lz(20), 200, (x) => [x, refl(zs2(x))]), { c: 'c2', w: 2.4 });
      fb.text(lz(0.3), trans(0.3), tx`\(T\)`, { anchor: 'middle', dy: -9, c: 'c3' });
      fb.text(lz(0.3), refl(0.3), tx`\(R\)`, { anchor: 'middle', dy: 20, c: 'c2' });
      fb.text(lz(1), 1, tx`\(zT^2\)`, { anchor: 'middle', dy: -8, small: true, c: 'c4' });
      fb.text(lz(0.05), -1.12, T('free end', '自由端'), { anchor: 'start', dx: 4, dy: -6, small: true, c: 'muted' });
      fb.text(lz(20), 2.12, T('fixed end', '固定端'), { anchor: 'end', dx: -4, dy: 14, small: true, c: 'muted' });
      const zc = joined ? z : end === 1 ? 20 : 0.05, xh = lz(zc);
      fb.dot(xh, joined ? TR : trans(zc), { r: 4.5, c: 'c3', layer: 'over' });
      fb.handle(xh, joined ? R : refl(zc), { c: 'hl', axis: 'x', bounds: [lz(0.05), lz(20), -1.12, 2.12], label: T('impedance ratio', 'インピーダンス比'),
        onDrag: (x) => { ctx.set('end', 0, true); ctx.set('z', clamp(Math.round(zs2(x) / 0.05) * 0.05, 0.05, 20)); } });
      L.legend(host, [{ c: 'c1', label: T('string 1: incident and reflected', '弦 1：入射と反射') }, { c: 'c3', label: T('string 2: transmitted', '弦 2：透過') }, { c: 'c2', label: T(tx`reflection coefficient \(R\); minima`, tx`反射係数 \(R\)、極小`) }, { c: 'c4', dash: true, label: T(tx`transmitted power \(zT^2\)`, tx`透過パワー \(zT^2\)`) }, { c: 'ink', label: T('envelope', '包絡線') }]);
      ctx.state.anim = L.animator(bar, (dt, tt, lab) => {
        const t = Math.min(T1, tt * 2.4);
        drawA(t); drawC(t * 0.9);
        lab.textContent = '';
        return t < T1;
      }, { autoplay: false, once: true, initialT: 1e4, playLabel: T('Play: send the pulse', '再生：パルスを送る') });
      const sw = joined ? swr(z) : Infinity;
      ctx.readout([
        { k: T(tx`reflection \(R=\frac{Z_1-Z_2}{Z_1+Z_2}\)`, tx`反射 \(R=\frac{Z_1-Z_2}{Z_1+Z_2}\)`), v: fmt(R, 4), tone: 'key' },
        { k: T(tx`transmission \(T=\frac{2Z_1}{Z_1+Z_2}\)`, tx`透過 \(T=\frac{2Z_1}{Z_1+Z_2}\)`), v: fmt(TR, 4) },
        { k: T(tx`power: reflected \(R^2\), transmitted \(zT^2\)`, tx`パワー：反射 \(R^2\)、透過 \(zT^2\)`), v: joined ? tx`\(${fmt(R * R, 4)}+${fmt(powerT(z), 4)}=1\)` : tx`\(1+0=1\)` },
        { k: T(tx`standing-wave ratio \(\frac{1+|R|}{1-|R|}\)`, tx`定在波比 \(\frac{1+|R|}{1-|R|}\)`), v: Number.isFinite(sw) ? fmt(sw, 3) : tx`\(\infty\)` },
        { k: T('at the junction', '接合点'), v: Math.abs(R) < 1e-9 ? T('no reflection', '反射なし') : R < 0 ? T('a minimum of the envelope', '包絡線の極小') : T('a maximum of the envelope', '包絡線の極大'), tone: Math.abs(R) < 1e-9 ? 'good' : undefined },
      ], joined
        ? (Math.abs(z - 1) < 1e-9 ? T('Matched impedances: nothing is reflected, and the junction is invisible to the wave.', 'インピーダンスが整合しているので何も反射せず、波にとって接合点は見えません。') : T(tx`With equal tension, \(z=\sqrt{\mu_2/\mu_1}=c_1/c_2\). The standing-wave ratio equals ${z > 1 ? tx`\(z\)` : tx`\(1/z\)`}, so measuring it gives the impedance ratio.`, tx`張力が等しいとき \(z=\sqrt{\mu_2/\mu_1}=c_1/c_2\) です。定在波比は ${z > 1 ? tx`\(z\)` : tx`\(1/z\)`} に等しいので、それを測ればインピーダンス比がわかります。`))
        : T('A total reflection: the incident and reflected waves have equal amplitude, so the minima are true nodes and no energy passes.', '全反射です。入射波と反射波の振幅が等しいので、極小は本当の節になり、エネルギーは通り抜けません。'));
    },
  };

  /* ======================= 2. dispersion: phase and group velocity ======================= */
  const XL = -12, XR = 60, TM = 40, NXG = 800, NTG = 161, RATE = 6;
  const NAMES = [[tx`a string, \(\omega=ck\)`, tx`弦、\(\omega=ck\)`], [tx`deep water, \(\omega=\sqrt{gk}\)`, tx`深水波、\(\omega=\sqrt{gk}\)`], [tx`Klein–Gordon, \(\omega=\sqrt{c^2k^2+\mu^2}\)`, tx`クライン–ゴルドン、\(\omega=\sqrt{c^2k^2+\mu^2}\)`], [tx`free Schrödinger, \(\omega=\alpha k^2\)`, tx`自由シュレーディンガー、\(\omega=\alpha k^2\)`]];
  const RELN = [tx`\(c=1\)`, tx`\(g=16\)`, tx`\(c=1,\ \mu=3\)`, tx`\(\alpha=1/8\)`];
  // Re psi on a grid that moves with the group velocity: x' = x - v_g t in [-XW, XW], t in [0, TM]
  const XW = 15, NXC = 600;
  function spaceTime(sp, vg) {
    const g = new Float32Array(NXC * NTG), re = new Float64Array(NXC), im = new Float64Array(NXC), dx = (2 * XW) / (NXC - 1);
    for (let r = 0; r < NTG; r++) { const t = (r * TM) / (NTG - 1); packetRow(sp, t, -XW + vg * t, dx, NXC, re, im); for (let i = 0; i < NXC; i++) g[r * NXC + i] = re[i]; }
    return g;
  }
  D['linwave-dispersion'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const mode = Math.round(v.mode), k0 = v.k0, s0 = v.s0, key = `${mode}|${k0}|${s0}`;
      if (st.key !== key) { st.sp = packetSpec(mode, k0, s0); st.grid = spaceTime(st.sp, vGroup(mode, k0)); st.key = key; }
      const sp = st.sp, grid = st.grid, w0 = omega(mode, k0), vp = vPhase(mode, k0), vg = vGroup(mode, k0), lam = TAU / k0, host = ctx.host;
      const capA = L.h('p', 'lab-cap', host);
      L.setText(capA, T(tx`A wave packet on ${NAMES[mode][0]} (${RELN[mode]}), built from about ${sp.n} sine waves with wavenumbers near \(k_0=${fmt(k0, 1)}\). The blue curve is the real part of the wave, the orange curves its envelope \(\pm|\psi|\). The gold crest moves at the phase velocity \(v_p=\omega/k=${fmt(vp, 3)}\); the envelope, and the energy with it, moves at the group velocity \(v_g=d\omega/dk=${fmt(vg, 3)}\). ${mode === 0 ? 'Here the two agree and the packet keeps its shape.' : vp > vg ? 'Crests are born at the back of the packet, run through it and die at the front.' : 'Crests are born at the front, drift backwards through the packet and die at the back.'}`, tx`${NAMES[mode][1]}（${RELN[mode]}）の上の波束です。波数 \(k_0=${fmt(k0, 1)}\) 付近の約 ${sp.n} 個の正弦波から作っています。青い曲線は波の実部、橙の曲線は包絡線 \(\pm|\psi|\) です。金色の山は位相速度 \(v_p=\omega/k=${fmt(vp, 3)}\) で動き、包絡線とそれに伴うエネルギーは群速度 \(v_g=d\omega/dk=${fmt(vg, 3)}\) で動きます。${mode === 0 ? 'ここでは二つが一致し、波束は形を保ちます。' : vp > vg ? '山は波束の後ろで生まれ、波束の中を走り抜けて前で消えます。' : '山は波束の前で生まれ、波束の中を後ろへ下がって後ろで消えます。'}`));
      const fa = L.fig(host, { x: [XL, XR], y: [-1.22, 1.22], aspect: 0.27, maxH: 260, xlabel: T(tx`position \(x\)`, tx`位置 \(x\)`), ylabel: tx`\(\operatorname{Re}\psi\)` });
      fa.hline(0, { c: 'muted', w: 0.8, op: 0.5 });
      fa.vline(0, { c: 'muted', w: 0.8, op: 0.5, dash: '2 3' });
      const bar = L.h('div', '', host);
      const row = L.h('div', 'lab-row', host), cl = L.h('div', 'lab-col', row), cr = L.h('div', 'lab-col', row);
      const capB = L.h('p', 'lab-cap', cl);
      L.setText(capB, T(tx`Space–time picture of \(\operatorname{Re}\psi\), time upwards, seen by an observer moving with the group velocity, so the envelope stays in the middle. Crests are the stripes: ${mode === 0 ? 'here they stand still, because every component moves at the same speed' : vp > vg ? 'they lean to the right, overtaking the envelope at \\(v_p-v_g\\)' : 'they lean to the left, falling behind the envelope at \\(v_g-v_p\\)'}. ${mode === 0 ? '' : 'The packet also widens as time goes on.'} The thin line marks the moment shown above.`, tx`\(\operatorname{Re}\psi\) の時空図で、時間は上向きです。群速度で動く観測者から見ているので、包絡線は真ん中にとどまります。縞が山です。${mode === 0 ? 'ここではすべての成分が同じ速さで動くので、縞は止まっています' : vp > vg ? '縞は右に傾き、\\(v_p-v_g\\) で包絡線を追い越していきます' : '縞は左に傾き、\\(v_g-v_p\\) で包絡線から遅れていきます'}。${mode === 0 ? '' : '時間とともに波束は広がってもいきます。'}細い線は上の図の時刻です。`));
      const fb = L.fig(cl, { x: [-XW, XW], y: [0, TM], aspect: 0.66, maxH: 330, xlabel: T(tx`position relative to the envelope, \(x-v_gt\)`, tx`包絡線に対する位置 \(x-v_gt\)`), ylabel: T(tx`time \(t\)`, tx`時間 \(t\)`) });
      const dxg = (2 * XW) / (NXC - 1), dtg = TM / (NTG - 1);
      fb.raster((x, t) => {
        const fx = clamp((x + XW) / dxg, 0, NXC - 1.001), ft = clamp(t / dtg, 0, NTG - 1.001), i = Math.floor(fx), r = Math.floor(ft), a = fx - i, b = ft - r;
        const p = grid[r * NXC + i] * (1 - a) + grid[r * NXC + i + 1] * a, q = grid[(r + 1) * NXC + i] * (1 - a) + grid[(r + 1) * NXC + i + 1] * a;
        return clamp((p * (1 - b) + q * b) * 1.5, -1, 1);
      }, { cmap: 'div', res: 1.5 });
      fb.vline(0, { c: 'hl', w: 2.2, dash: '10 5' });
      fb.text(0, TM, T('envelope peak', '包絡線の頂点'), { anchor: 'start', dx: 6, dy: 14, small: true, c: 'hl', layer: 'main' });
      const dv = vp - vg;
      if (Math.abs(dv) > 1e-9) {
        const tE = Math.min(TM, (0.9 * XW) / Math.abs(dv));
        fb.seg([0, 0], [dv * tE, tE], { c: 'ink', w: 2, dash: '6 4' });
        fb.text(dv * tE, tE, T(tx`a crest, slope \(v_p-v_g\)`, tx`山の軌跡、傾き \(v_p-v_g\)`), { anchor: dv > 0 ? 'end' : 'start', dx: dv > 0 ? -6 : 6, dy: tE > TM * 0.9 ? 16 : -6, small: true, c: 'ink', layer: 'main' });
      }
      const capC = L.h('p', 'lab-cap', cr);
      L.setText(capC, T(tx`The dispersion relation \(\omega(k)\). The chord from the origin has slope \(v_p\), the tangent has slope \(v_g\); the shaded band is the spread of wavenumbers in the packet. Drag the gold point to change \(k_0\).`, tx`分散関係 \(\omega(k)\) です。原点からの弦の傾きが \(v_p\)、接線の傾きが \(v_g\) です。網掛けの帯は波束に含まれる波数の広がりです。金色の点をドラッグすると \(k_0\) が変わります。`));
      const wTop = Math.max(omega(mode, 10), 10) * 1.05;
      const fc = L.fig(cr, { x: [0, 10], y: [0, wTop], aspect: 0.66, maxH: 330, xlabel: T(tx`wavenumber \(k\)`, tx`波数 \(k\)`), ylabel: T(tx`angular frequency \(\omega\)`, tx`角周波数 \(\omega\)`) });
      fc.rect(k0 - 1 / s0, 0, 2 / s0, wTop, { c: 'hl', fill: true, fo: 0.12, nostroke: true, layer: 'under' });
      if (mode === 2) { fc.line([[0, 0], [wTop, wTop]], { c: 'muted', w: 1, dash: '3 3' }); fc.text(wTop * 0.7, wTop * 0.7, tx`\(\omega=ck\)`, { anchor: 'start', dx: 6, dy: 12, small: true, c: 'muted' }); }
      fc.line(L.sample(mode === 1 ? 0.01 : 0, 10, 240, (k) => [k, omega(mode, k)]), { c: 'c1', w: 2.6 });
      const kc = Math.min(10, (wTop * 0.98) / vp);
      fc.seg([0, 0], [kc, vp * kc], { c: 'ink', w: 1.6, dash: '6 4' });
      const ka = Math.max(0, k0 - 3), kb = Math.min(10, k0 + 3);
      fc.line(L.sample(ka, kb, 2, (k) => [k, w0 + vg * (k - k0)]).filter((p) => p[1] >= 0 && p[1] <= wTop), { c: 'hl', w: 2.2 });
      const kq = k0 * 0.45;
      fc.text(kq, vp * kq, T(tx`slope \(v_p\)`, tx`傾き \(v_p\)`), { anchor: 'end', dx: -8, dy: -2, small: true, c: 'ink' });
      const kt = Math.min(kb - 0.2, k0 + 2.2), ktR = kt > 7.4;
      fc.text(kt, w0 + vg * (kt - k0), T(tx`slope \(v_g\)`, tx`傾き \(v_g\)`), { anchor: ktR ? 'end' : 'start', dx: ktR ? -4 : 6, dy: ktR ? -10 : 14, small: true, c: 'hl' });
      fc.handle(k0, w0, { c: 'hl', axis: 'x', bounds: [3, 8, 0, wTop], label: tx`\(k_0\)`, onDrag: (k) => ctx.set('k0', clamp(Math.round(k * 10) / 10, 3, 8)) });
      L.legend(host, [{ c: 'c1', label: T(tx`\(\operatorname{Re}\psi\); dispersion relation`, tx`\(\operatorname{Re}\psi\)、分散関係`) }, { c: 'c2', label: T(tx`envelope \(\pm|\psi|\)`, tx`包絡線 \(\pm|\psi|\)`) }, { c: 'ink', dash: true, label: T('phase velocity', '位相速度') }, { c: 'hl', label: T('group velocity; a tracked crest', '群速度、追跡する山') }]);
      // the snapshot at time t
      const NS = 1200, dxs = (XR - XL) / (NS - 1), re = new Float64Array(NS), im = new Float64Array(NS);
      const drawT = (t) => {
        packetRow(sp, t, XL, dxs, NS, re, im);
        fa.clear('over');
        const env = L.seq(NS, (i) => Math.hypot(re[i], im[i]));
        let ip = 0; for (let i = 1; i < NS; i++) if (env[i] > env[ip]) ip = i;
        const xc = XL + ip * dxs;
        fa.line(L.seq(NS, (i) => [XL + i * dxs, env[i]]), { c: 'c2', w: 1.4, layer: 'over' });
        fa.line(L.seq(NS, (i) => [XL + i * dxs, -env[i]]), { c: 'c2', w: 1.4, layer: 'over' });
        fa.line(L.seq(NS, (i) => [XL + i * dxs, re[i]]), { c: 'c1', w: 1.7, layer: 'over' });
        if (xc > XL + 1 && xc < XR - 1 && env[ip] > 0.05) {
          // the crest nearest the centre of the packet
          let ic = ip, best = -Infinity; const span = Math.round((0.6 * lam) / dxs);
          for (let i = Math.max(1, ip - span); i < Math.min(NS - 1, ip + span); i++) if (re[i] > best && re[i] >= re[i - 1] && re[i] >= re[i + 1]) { best = re[i]; ic = i; }
          fa.seg([xc, -1.22], [xc, 1.22], { c: 'c2', w: 1.2, dash: '3 3', layer: 'over' });
          fa.dot(XL + ic * dxs, re[ic], { c: 'hl', r: 5.5, layer: 'over' });
          fa.text(xc, -env[ip], T('envelope peak', '包絡線の頂点'), { anchor: 'middle', dy: 16, small: true, c: 'c2', layer: 'over' });
        }
        const xg = vg * t;
        if (xg > XR - 1) fa.text((XL + XR) / 2, 0.55, T(tx`The packet has left the frame: its centre is now at \(x=v_gt=${fmt(xg, 1)}\).`, tx`波束は図の外に出ました。中心はいま \(x=v_gt=${fmt(xg, 1)}\) にあります。`), { anchor: 'middle', small: true, c: 'muted', layer: 'over' });
        fa.text(XR, 1.22, tx`\(t=${fmt(t, 1)}\)`, { anchor: 'end', dx: -6, dy: 14, small: true, c: 'muted', layer: 'over' });
        fb.clear('over');
        fb.hline(t, { c: 'ink', w: 1, op: 0.7, layer: 'over' });
      };
      st.anim = L.animator(bar, (dt, tt, lab) => {
        const t = Math.min(TM, tt * RATE);
        drawT(t);
        lab.textContent = '';
        if (dt > 0) ctx.set('t', Math.round(t * 2) / 2, true);
        return t < TM;
      }, { autoplay: false, once: true, restart: true, initialT: v.t / RATE, playLabel: T('Play', '再生') });
      const ws = packetStats(sp, v.t, XL, dxs, NS).width, we = widthEstimate(mode, k0, s0, v.t);
      ctx.readout([
        { k: T(tx`\(\omega(k_0)\)`, tx`\(\omega(k_0)\)`), v: fmt(w0, 4) },
        { k: T(tx`phase velocity \(v_p=\omega/k\)`, tx`位相速度 \(v_p=\omega/k\)`), v: fmt(vp, 4) },
        { k: T(tx`group velocity \(v_g=d\omega/dk\)`, tx`群速度 \(v_g=d\omega/dk\)`), v: fmt(vg, 4), tone: 'key' },
        { k: tx`\(v_g/v_p\)`, v: fmt(vg / vp, 4) },
        { k: T(tx`width at \(t=${fmt(v.t, 1)}\): computed, and \(\sigma_0\sqrt{1+(\omega''t/2\sigma_0^2)^2}\)`, tx`\(t=${fmt(v.t, 1)}\) での幅：計算値と \(\sigma_0\sqrt{1+(\omega''t/2\sigma_0^2)^2}\)`), v: tx`\(${fmt(ws, 3)},\ ${fmt(we, 3)}\)` },
      ], [T('No dispersion: every component travels at the same speed, so the packet moves without changing shape.', '分散がありません。すべての成分が同じ速さで進むので、波束は形を変えずに動きます。'),
        T(tx`Gravity waves on deep water: \(v_g=v_p/2\). A boat’s wake and a swell from a distant storm both travel at half the speed of their crests.`, tx`深水の重力波では \(v_g=v_p/2\) です。船の航跡も、遠くの嵐から来るうねりも、山の半分の速さで進みます。`),
        T(tx`Klein–Gordon: \(v_pv_g=c^2\), so the crests outrun light while the packet, which carries the energy and any signal, stays slower than \(c\).`, tx`クライン–ゴルドンでは \(v_pv_g=c^2\) です。山は光より速く進みますが、エネルギーや信号を運ぶ波束は \(c\) より遅いままです。`),
        T(tx`Free quantum particle: \(v_g=2v_p\), and \(v_g=\hbar k/m\) is the classical velocity. The width grows exactly as \(\sigma_0\sqrt{1+(\alpha t/\sigma_0^2)^2}\).`, tx`自由な量子粒子では \(v_g=2v_p\) で、\(v_g=\hbar k/m\) が古典的な速度です。幅は正確に \(\sigma_0\sqrt{1+(\alpha t/\sigma_0^2)^2}\) で広がります。`)][mode]);
    },
  };

  /* ======================= 3. a struck drumhead (3D) ======================= */
  const NR = 40, NTH = 120, J01 = 2.404825557695773, P01 = TAU / J01, XMS = 6.5;
  function drumFrame(ctx) {
    const st = ctx.state;
    if (st.frame && st.frame.isConnected) return st;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame);
    st.row = L.h('div', 'lab-row is-wide', st.frame);
    st.c1 = L.h('div', 'lab-col', st.row); st.c2 = L.h('div', 'lab-col', st.row);
    st.v3 = L.h('div', '', st.c1);
    st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
    st.leg = L.h('div', '', st.frame);
    return st;
  }
  const modeTag = (q) => `(${q.m}, ${q.n})`;
  function drumSpectrum(st, single, m, n, jmn) {
    st.g2.replaceChildren();
    const all = drumModes().filter((q) => q.j / J01 <= XMS);
    const bars = single ? [] : st.sk.modes.filter((q) => q.j / J01 <= XMS);
    const ymax = single ? 1.18 : Math.max(...bars.map((q) => q.frac)) * 1.22;
    const f = L.fig(st.g2, { x: [0, XMS], y: [0, ymax], aspect: 0.82, maxH: 360, xlabel: T(tx`frequency \(f/f_{01}\)`, tx`周波数 \(f/f_{01}\)`), ylabel: single ? T('amplitude', '振幅') : T('share of the energy', 'エネルギーの割合'), ticksX: L.seq(7, (i) => [i, String(i)]) });
    for (let h = 1; h <= 6; h++) f.vline(h, { c: 'muted', w: 0.8, dash: '3 4', op: 0.5 });
    all.forEach((q) => f.seg([q.j / J01, 0], [q.j / J01, ymax * 0.035], { c: 'muted', w: 1.2 }));
    if (single) {
      const x = jmn / J01;
      f.seg([x, 0], [x, 1], { c: m === 0 ? 'c3' : 'c1', w: 6 });
      f.text(x, 1, `(${m}, ${n})`, { anchor: 'middle', dy: -8, small: true });
    } else {
      bars.forEach((q) => { if (q.frac > ymax * 0.003) f.seg([q.j / J01, 0], [q.j / J01, q.frac], { c: q.m === 0 ? 'c3' : 'c1', w: 4.5 }); });
      const done = [];
      [...bars].sort((a, b) => b.frac - a.frac).slice(0, 6).forEach((q) => {
        const x = q.j / J01;
        if (done.length >= 4 || done.some((d) => Math.abs(d[0] - x) < 0.55 && Math.abs(d[1] - q.frac) < 0.16 * ymax)) return;
        done.push([x, q.frac]); f.text(x, q.frac, modeTag(q), { anchor: 'middle', dy: -7, small: true, c: q.m === 0 ? 'c3' : 'c1' });
      });
      const Zt = drumZeros();
      // a nodal line through the strike point: a nodal circle within 0.012a of it, or the centre for m >= 1
      bars.forEach((q) => { const r0 = st.sk.r0, hit = (q.m > 0 && r0 < 0.012) || Zt[q.m].slice(0, q.n - 1).some((z) => Math.abs((z / q.j) - r0) < 0.012); if (hit) f.dot(q.j / J01, ymax * 0.07, { r: 3.5, hollow: true, c: 'c2' }); });
    }
    f.hover((x) => {
      let best = null; for (const q of all) if (!best || Math.abs(q.j / J01 - x) < Math.abs(best.j / J01 - x)) best = q;
      if (!best || Math.abs(best.j / J01 - x) > 0.08) return null;
      const s = single ? null : st.sk.modes.find((q) => q.idx === best.idx);
      return { x: best.j / J01, text: `${modeTag(best)}  f/f01 = ${fmt(best.j / J01, 3)}${s ? T(`, energy ${fmt(100 * s.frac, 2)}%`, `、エネルギー ${fmt(100 * s.frac, 2)}%`) : ''}` };
    });
  }
  D['linwave-drum'] = {
    three: true,
    render(ctx, v) {
      const st = drumFrame(ctx);
      const single = Math.round(v.mode) === 1, w = v.w, rMax = Math.floor((1 - 2.5 * w) * 100 + 1e-9) / 100, r0 = Math.min(v.r0, rMax);
      st.rMax = rMax;
      const Z = drumZeros(), m = clamp(Math.round(v.m), 0, 6), n = clamp(Math.round(v.n), 1, 4), jmn = Z[m][n - 1];
      if (st.th0 === undefined) st.th0 = -0.55;
      const skKey = `${r0}|${w}`;
      if (st.skKey !== skKey) {
        const sk = strike(r0, w);
        // the largest displacement over six time units, at the strike point, its mirror point and the centre
        const pts = [[r0, 0], [r0, PI], [0, 0], [0.5 * r0, 0]].map(([r, th]) => sk.modes.map((q) => (q.b * besselJ(q.m, q.j * r) * Math.cos(q.m * th)) / q.j));
        let mx = 1e-9;
        for (let s = 1; s <= 120; s++) { const t = s * 0.05; for (const cf of pts) { let u = 0; sk.modes.forEach((q, i) => { u += cf[i] * Math.sin(q.j * t); }); mx = Math.max(mx, Math.abs(u)); } }
        st.sk = sk; st.skKey = skKey; st.kStrike = 0.26 / mx;
      }
      const prof = Float64Array.from({ length: NR + 1 }, (_, i) => besselJ(m, (jmn * i) / NR));
      const kSingle = 0.14 / Math.max(...Array.from(prof, Math.abs));
      Object.assign(st, { single, m, n, jmn, r0, K: single ? kSingle : st.kStrike });
      st.fieldAt = (t, out) => {
        if (!st.single) return drumField(st.sk, NR, NTH, t, st.th0, out);
        const c = Math.cos(st.jmn * t);
        for (let k = 0; k <= NTH; k++) { const a = Math.cos(st.m * ((TAU * k) / NTH - st.th0)) * c; for (let i = 0; i <= NR; i++) out[i * (NTH + 1) + k] = prof[i] * a; }
        return out;
      };
      st.tStatic = () => (st.single ? 0 : 0.55);
      const ratio = jmn / J01;
      L.setText(st.cap2, single
        ? T(tx`Frequencies of every mode up to \(6.5f_{01}\) (ticks on the axis), with the chosen one drawn as a bar. The dashed lines are whole multiples of \(f_{01}\): the modes of a membrane fall between them.`, tx`\(6.5f_{01}\) までのすべてのモードの周波数（軸上の目盛り）で、選んだモードを棒で示します。破線は \(f_{01}\) の整数倍で、膜のモードはその間に落ちます。`)
        : T(tx`Share of the strike’s energy in each mode, placed at its frequency. Teal bars are the axisymmetric modes \((0,n)\). The dashed lines are whole multiples of \(f_{01}\): the overtones fall between them, which is why a drum has a vaguer pitch than a string. Hollow circles mark modes with a nodal line through the strike point, which it cannot excite.`, tx`打撃のエネルギーが各モードに分かれる割合を、その周波数の位置に描いています。青緑の棒は軸対称なモード \((0,n)\) です。破線は \(f_{01}\) の整数倍で、倍音はその間に落ちます。そのため太鼓の音程は弦よりあいまいです。白抜きの円は打点を節線が通るモードで、打撃では励起できません。`));
      drumSpectrum(st, single, m, n, jmn);
      st.leg.replaceChildren();
      L.legend(st.leg, single
        ? [{ c: 'pos', kind: 'fill', label: T('displaced up', '上へ変位') }, { c: 'neg', kind: 'fill', label: T('displaced down', '下へ変位') }, { c: 'ink', label: T('nodal lines', '節線') }, { c: m === 0 ? 'c3' : 'c1', label: T('the chosen mode', '選んだモード') }]
        : [{ c: 'pos', kind: 'fill', label: T('displaced up', '上へ変位') }, { c: 'neg', kind: 'fill', label: T('displaced down', '下へ変位') }, { c: 'c3', label: T(tx`axisymmetric modes \((0,n)\)`, tx`軸対称なモード \((0,n)\)`) }, { c: 'c1', label: T(tx`modes with \(m\ge1\)`, tx`\(m\ge1\) のモード`) }, { kind: 'dot', c: 'c2', label: T('not excited', '励起されない') }, { kind: 'dot', c: 'hl', label: T('strike point (drag)', '打点（ドラッグ）') }]);
      if (single) {
        ctx.readout([
          { k: T('mode', 'モード'), v: `(${m}, ${n})`, tone: 'key' },
          { k: tx`\(j_{${m}${n}}\)`, v: fmt(jmn, 4) },
          { k: tx`\(f_{${m}${n}}/f_{01}=j_{${m}${n}}/j_{01}\)`, v: fmt(ratio, 4) },
          { k: T('frequency on a 14-inch head at 3000 N/m', '14 インチ、3000 N/m のヘッドでの周波数'), v: `${fmt(drumHz(jmn), 0)} Hz` },
          { k: T('nodal lines', '節線'), v: T(`${m} diameter${m === 1 ? '' : 's'}, ${n - 1} circle${n === 2 ? '' : 's'} inside the rim`, `直径 ${m} 本、縁の内側の円 ${n - 1} 本`) },
        ], T(tx`The nodal circles sit at \(r=j_{${m}k}/j_{${m}${n}}\) for \(k<${n}\); the nodal diameters are where \(\cos ${m}\theta=0\).`, tx`節円は \(k<${n}\) について \(r=j_{${m}k}/j_{${m}${n}}\) にあり、節直径は \(\cos ${m}\theta=0\) となる所です。`));
      } else {
        const ms = st.sk.modes, top = [...ms].sort((a, b) => b.frac - a.frac), over = top.find((q) => q.idx !== 0);
        let acc = 0, cnt = 0; for (const q of top) { acc += q.frac; cnt++; if (acc >= 0.99) break; }
        ctx.readout([
          { k: T(tx`fundamental \(f_{01}\), 14-inch head at 3000 N/m`, tx`基本振動 \(f_{01}\)（14 インチ、3000 N/m）`), v: `${fmt(drumHz(J01), 0)} Hz` },
          { k: T(tx`energy in the fundamental \((0,1)\)`, tx`基本振動 \((0,1)\) のエネルギー`), v: `${fmt(100 * ms[0].frac, 1)}%`, tone: 'key' },
          { k: T('strongest other mode', '最も強い他のモード'), v: over ? tx`\(${modeTag(over)}\), \(f/f_{01}=${fmt(over.j / J01, 3)}\), ${fmt(100 * over.frac, 1)}%` : '' },
          { k: T('modes holding 99% of the energy', 'エネルギーの 99% をもつモード数'), v: String(cnt) },
          { k: T(tx`energy in all modes / energy of the strike \(\tfrac12\!\int v_0^2\)`, tx`全モードのエネルギー / 打撃のエネルギー \(\tfrac12\!\int v_0^2\)`), v: fmt(st.sk.E / st.sk.E0, 5), tone: Math.abs(st.sk.E / st.sk.E0 - 1) < 1e-3 ? 'good' : 'warn' },
        ], v.r0 > rMax + 1e-9
          ? T(tx`A mallet of width \(w=${fmt(w, 2)}a\) must land at least \(2.5w\) inside the hoop, so the strike is made at \(r_0=${fmt(rMax, 2)}a\).`, tx`幅 \(w=${fmt(w, 2)}a\) のマレットはフープから \(2.5w\) 以上内側に当てる必要があるので、\(r_0=${fmt(rMax, 2)}a\) で打っています。`)
          : r0 < 0.005
          ? T(tx`Struck at the centre, every mode with \(m\ge1\) has a nodal diameter through the strike point, so only the axisymmetric modes \((0,n)\) ring.`, tx`中心を打つと、\(m\ge1\) のモードはすべて打点を通る節直径をもつので、軸対称なモード \((0,n)\) だけが鳴ります。`)
          : T(tx`Each mode keeps the energy the strike gave it for ever (there is no damping here), so the total stays fixed while the shape of the head changes without repeating.`, tx`各モードは打撃で受け取ったエネルギーをずっと保ちます（ここでは減衰はありません）。そのため合計は一定のまま、ヘッドの形は繰り返すことなく変わり続けます。`));
      }
      L.setText(st.cap1, single
        ? T(tx`A 14-inch drum with its head vibrating in the single mode \((${m},${n})\), \(J_{${m}}(j_{${m}${n}}r)${m ? tx`\cos ${m}\theta` : ''}\cos\omega t\): ${m} nodal diameter${m === 1 ? '' : 's'} and ${n - 1} nodal circle${n === 2 ? '' : 's'} inside the rim (black lines) stay still while the rest of the head moves up and down at \(${fmt(ratio, 3)}f_{01}\). The motion is greatly exaggerated and slowed so that the fundamental would take 3 s per cycle. Drag to turn the drum.`, tx`14 インチの太鼓のヘッドが単一のモード \((${m},${n})\)、\(J_{${m}}(j_{${m}${n}}r)${m ? tx`\cos ${m}\theta` : ''}\cos\omega t\) で振動しています。節直径 ${m} 本と縁の内側の節円 ${n - 1} 本（黒い線）は静止したままで、残りの部分が \(${fmt(ratio, 3)}f_{01}\) で上下に動きます。動きは大きく誇張し、基本振動なら 1 周期 3 秒になるよう遅くしています。ドラッグで太鼓を回せます。`)
        : T(tx`A 14-inch drum struck by a mallet at the gold point, \(r_0=${fmt(r0, 2)}a\). The head’s motion is the sum of its ${st.sk.modes.length} modes \(J_m(j_{mn}r)\cos m\theta\), each ringing at its own frequency, with amplitudes computed exactly from the strike. The ripple spreads from the strike point, reflects from the hoop and focuses again on the far side, and because the frequencies are not multiples of one another the pattern never repeats. Displacement is greatly exaggerated; time is slowed so the fundamental would take 3 s per cycle, and the drum is struck again every 12 s. Drag the gold point to strike elsewhere; drag elsewhere to turn the drum.`, tx`金色の点 \(r_0=${fmt(r0, 2)}a\) をマレットで打った 14 インチの太鼓です。ヘッドの動きは ${st.sk.modes.length} 個のモード \(J_m(j_{mn}r)\cos m\theta\) の和で、各モードは自分の周波数で鳴り、その振幅は打撃から厳密に計算しています。波紋は打点から広がり、フープで反射して反対側でふたたび集まります。周波数が互いの整数倍ではないので、模様は決して繰り返しません。変位は大きく誇張し、基本振動なら 1 周期 3 秒になるよう時間を遅くしていて、12 秒ごとに打ち直します。金色の点をドラッグすると打つ場所が変わり、他の場所をドラッグすると太鼓を回せます。`));
      const ph = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: ph ? 0.9 : 0.8, maxH: 520, camera: ph ? [2.6, -3.5, 2.7] : [2.25, -3.05, 2.2], target: [0, 0, -0.22], fov: 32,
        label: T('3D drum. Drag the gold point to choose where the mallet strikes; drag elsewhere to rotate.', '3D の太鼓。金色の点をドラッグすると打つ場所を選べ、他の場所をドラッグすると回転します。'),
        init(S) {
          st.flat = false; st.clock = 0;
          const TH = S.THREE, head = S.colour('#efebe1'), posC = S.colour('pos'), negC = S.colour('neg'), tmp = new TH.Color();
          const chrome = { c: '#dde1e6', metal: 1, rough: 0.13 };
          st.buf = new Float64Array((NR + 1) * (NTH + 1));
          // the batter head (coated polyester film), its collar over the bearing edge, and a resonant head below
          st.mem = S.surface((r, th) => [r * Math.cos(th), r * Math.sin(th), 0], { u: [0, 1], v: [0, TAU], nu: NR, nv: NTH, colour: () => head, rough: 0.74, coat: 0.06 });
          S.surface((u, th) => { const a = (u * PI) / 2, rr = 1 + 0.03 * Math.sin(a); return [rr * Math.cos(th), rr * Math.sin(th), -0.03 * (1 - Math.cos(a))]; }, { u: [0, 1], v: [0, TAU], nu: 4, nv: NTH, c: '#e7e2d6', rough: 0.72, coat: 0.05 });
          S.surface((r, th) => [r * Math.cos(th), r * Math.sin(th), -0.66], { u: [0, 1.02], v: [0, TAU], nu: 2, nv: 60, c: '#d9d5c9', rough: 0.6 });
          // the shell: lacquered maple plies, a little inside the hoops
          S.surface((th, zz) => [Math.cos(th), Math.sin(th), zz], { u: [0, TAU], v: [-0.64, -0.03], nu: 120, nv: 2, c: '#8a2a1c', rough: 0.24, coat: 0.9 });
          const circ = (r, zz) => L.seq(97, (i) => [r * Math.cos((TAU * i) / 96), r * Math.sin((TAU * i) / 96), zz]);
          S.tube(circ(1.045, 0.02), { r: 0.026, closed: true, ...chrome });       // counterhoop, top
          S.tube(circ(1.05, -0.035), { r: 0.016, closed: true, ...chrome });      // its flange
          S.tube(circ(1.045, -0.68), { r: 0.026, closed: true, ...chrome });      // counterhoop, bottom
          S.tube(circ(1.05, -0.625), { r: 0.016, closed: true, ...chrome });
          for (let i = 0; i < 8; i++) {
            const a = ((i + 0.5) * TAU) / 8, c = Math.cos(a), s = Math.sin(a), P = (r, zz) => [r * c, r * s, zz];
            S.tube([P(1.072, -0.5), P(1.072, -0.2)], { r: 0.023, ...chrome });                                  // tube lug
            S.tube([P(1.04, 0.052), P(1.068, 0.056), P(1.086, 0.04), P(1.086, -0.06), P(1.086, -0.21)], { r: 0.0075, ...chrome });   // tension rod and claw
            S.tube([P(1.086, -0.49), P(1.086, -0.64), P(1.086, -0.7), P(1.068, -0.712), P(1.04, -0.708)], { r: 0.0075, ...chrome });
          }
          st.nodal = S.fatLines('ink', 0.9, 2.4); S.add(st.nodal);
          st.hdl = S.handle([r0 * Math.cos(st.th0), r0 * Math.sin(st.th0), 0.03], { r: 0.05, plane: [[0, 0, 1], [0, 0, 0.03]], label: T('strike point', '打点'), onDrag: (q) => {
            const a = Math.atan2(q.y, q.x), rc = clamp(Math.round(Math.hypot(q.x, q.y) * 100) / 100, 0, st.rMax);
            st.th0 = a; st.clock = 0; ctx.set('r0', rc);
            return [rc * Math.cos(a), rc * Math.sin(a), 0.03];
          } });
          st.drawAt = (t) => {
            st.fieldAt(t, st.buf);
            const K = st.K, b = st.buf;
            st.mem.update((r, th) => { const u = K * b[Math.round(r * NR) * (NTH + 1) + Math.round((th / TAU) * NTH)]; return [r * Math.cos(th), r * Math.sin(th), u]; },
              (r, th, p) => tmp.copy(head).lerp(p[2] >= 0 ? posC : negC, 0.85 * Math.min(1, Math.abs(p[2]) / 0.07)));
          };
          S.animate((dt) => {
            if (S.reduced()) { st.drawAt(st.tStatic()); return false; }
            st.clock += Math.min(dt, 0.05);
            st.drawAt(((st.single ? st.clock : st.clock % 12) * P01) / 3);
            return true;
          });
        },
        update(S) {
          const hp = [st.r0 * Math.cos(st.th0), st.r0 * Math.sin(st.th0), 0.03];
          st.hdl.at(hp); st.hdl.visible = !st.single; st.hdl.enable?.(!st.single);
          const seg = [];
          if (st.single) {
            const Zm = drumZeros()[st.m];
            for (let k = 0; k < st.n - 1; k++) { const rk = Zm[k] / st.jmn; for (let i = 0; i < 96; i++) { const a = (TAU * i) / 96, b2 = (TAU * (i + 1)) / 96; seg.push(rk * Math.cos(a), rk * Math.sin(a), 0.006, rk * Math.cos(b2), rk * Math.sin(b2), 0.006); } }
            for (let l = 0; l < st.m; l++) { const a = st.th0 + (PI * (2 * l + 1)) / (2 * st.m); seg.push(-Math.cos(a), -Math.sin(a), 0.006, Math.cos(a), Math.sin(a), 0.006); }
          }
          st.nodal.seg(seg);
          st.drawAt(S.reduced() ? st.tStatic() : ((st.single ? st.clock : st.clock % 12) * P01) / 3);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.row.classList.remove('is-wide'); st.v3.replaceChildren();
          const buf = st.fieldAt(st.tStatic(), new Float64Array((NR + 1) * (NTH + 1))), K = st.K, pl = L.colours().plate;
          const f = L.fig(st.v3, { x: [-1.08, 1.08], y: [-1.08, 1.08], equal: true, axes: false, grid: false, maxH: 380 });
          f.raster((x, y) => {
            const r = Math.hypot(x, y); if (r > 1) return pl;
            const th = ((Math.atan2(y, x) % TAU) + TAU) % TAU;
            return clamp((K * buf[Math.round(r * NR) * (NTH + 1) + Math.round((th / TAU) * NTH)]) / 0.1, -1, 1);
          }, { cmap: 'div', res: 2 });
          f.circle(0, 0, 1, { c: 'ink', w: 2.5 });
          if (st.single) {
            const Zm = drumZeros()[st.m];
            for (let k = 0; k < st.n - 1; k++) f.circle(0, 0, Zm[k] / st.jmn, { c: 'ink', w: 1.8 });
            for (let l = 0; l < st.m; l++) { const a = st.th0 + (PI * (2 * l + 1)) / (2 * st.m); f.seg([-Math.cos(a), -Math.sin(a)], [Math.cos(a), Math.sin(a)], { c: 'ink', w: 1.8 }); }
          } else {
            f.handle(st.r0 * Math.cos(st.th0), st.r0 * Math.sin(st.th0), { c: 'hl', label: T('strike point', '打点'), bounds: [-st.rMax, st.rMax, -st.rMax, st.rMax], onDrag: (x, y) => { st.th0 = Math.atan2(y, x); ctx.set('r0', clamp(Math.round(Math.hypot(x, y) * 100) / 100, 0, st.rMax)); } });
          }
          L.h('p', 'lab-cap', st.v3, T('The drumhead seen from above at one moment, coloured by displacement.', 'ある瞬間のドラムヘッドを上から見た図で、変位で色分けしています。'));
        },
      });
    },
  };
})();
