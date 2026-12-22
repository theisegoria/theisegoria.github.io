'use strict';
/* Black holes: timelike orbits in Schwarzschild (3D) with the effective potential, precession and the ISCO; a ray-traced
   image of the shadow and photon ring with the exact deflection angle; Hawking temperature, evaporation and its burst. */
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, tx = String.raw, D = window.LabDefs = window.LabDefs || {};
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const PI = Math.PI;

  /* ================= model (pure, no DOM), geometric units G = c = M = 1 unless stated ================= */
  // --- timelike orbits
  const veff = (r, Lm) => (1 - 2 / r) * (1 + (Lm * Lm) / (r * r));
  const circular = (Lm) => { const q = 1 - 12 / (Lm * Lm); if (q < -1e-12) return null; const s = Math.sqrt(Math.max(0, q)); return { stable: ((Lm * Lm) / 2) * (1 + s), unstable: ((Lm * Lm) / 2) * (1 - s) }; };
  // Binet form u'' + u = 1/L^2 + 3u^2 (u = M/r, phi the orbital angle), from a turning point r0 with u' = 0
  const orbit = (Lm, r0, maxPhi = 14 * PI, h = 0.004) => {
    const f = (u) => 1 / (Lm * Lm) + 3 * u * u - u;
    let u = 1 / r0, w = 0, phi = 0; const pts = [[r0, 0]], peri = [], apo = []; let fate = 'bound', prevW = 0;
    while (phi < maxPhi) {
      const k1u = w, k1w = f(u), k2u = w + (h / 2) * k1w, k2w = f(u + (h / 2) * k1u), k3u = w + (h / 2) * k2w, k3w = f(u + (h / 2) * k2u), k4u = w + h * k3w, k4w = f(u + h * k3u);
      const un = u + (h / 6) * (k1u + 2 * k2u + 2 * k3u + k4u), wn = w + (h / 6) * (k1w + 2 * k2w + 2 * k3w + k4w);
      phi += h;
      if (w > 0 && wn <= 0) peri.push(phi - (h * wn) / (wn - w)); else if (w < 0 && wn >= 0) apo.push(phi - (h * wn) / (wn - w));
      prevW = w; u = un; w = wn;
      if (u >= 0.5) { fate = 'plunge'; pts.push([2, phi]); break; }
      if (u <= 1 / 80) { fate = 'escape'; pts.push([80, phi]); break; }
      pts.push([1 / u, phi]);
    }
    return { pts, peri, apo, fate, E2: veff(r0, Lm), prevW };
  };
  // proper time along the orbit: d tau = r^2 / L d phi
  const properTimes = (o, Lm) => { const t = [0]; for (let i = 1; i < o.pts.length; i++) { const r = (o.pts[i][0] + o.pts[i - 1][0]) / 2; t.push(t[i - 1] + ((r * r) / Lm) * (o.pts[i][1] - o.pts[i - 1][1])); } return t; };
  // periapsis advance per radial period for a nearly circular orbit of radius r, and the weak-field value
  const precessCircular = (r) => 2 * PI * (1 / Math.sqrt(1 - 6 / r) - 1);
  const precessWeak = (Lm) => 6 * PI / (Lm * Lm);
  // --- light: exact deflection, alpha(b) = 2 * integral_0^u0 du / sqrt(1/b^2 - u^2 + 2u^3) - pi
  const BC = 3 * Math.sqrt(3);
  const GL = (() => { // 24-point Gauss-Legendre nodes and weights on [-1, 1]
    const n = 24, x = [], w = [];
    for (let i = 1; i <= n; i++) { let z = Math.cos((PI * (i - 0.25)) / (n + 0.5)), dp = 0; for (let it = 0; it < 100; it++) { let p1 = 1, p2 = 0; for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; } dp = (n * (z * p1 - p2)) / (z * z - 1); const z1 = z; z = z1 - p1 / dp; if (Math.abs(z - z1) < 1e-15) break; } x.push(z); w.push(2 / ((1 - z * z) * dp * dp)); }
    return { x, w };
  })();
  const quadGL = (f, a, b) => { let s = 0; for (let i = 0; i < GL.x.length; i++) s += GL.w[i] * f(((b - a) * GL.x[i] + (b + a)) / 2); return (s * (b - a)) / 2; };
  const turnU = (b) => { const g = (u) => 1 / (b * b) - u * u + 2 * u * u * u; let lo = 0, hi = 1 / 3; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; };
  const deflection = (b) => {
    if (b <= BC) return Infinity;
    const U = turnU(b), g = (u) => 1 / (b * b) - u * u + 2 * u * u * u;
    const h = (t) => { const v = g(U * (1 - t * t)); return v > 0 ? (2 * U * t) / Math.sqrt(v) : 2 * U / Math.sqrt(Math.max(1e-300, 2 * U - 6 * U * U)); };
    // u = U (1 - t^2) removes the square-root end point; split near t = 0 where near-critical rays linger
    const cuts = [0, 1e-4, 1e-3, 1e-2, 0.05, 0.2, 0.5, 1]; let I = 0;
    for (let k = 0; k < cuts.length - 1; k++) I += quadGL(h, cuts[k], cuts[k + 1]);
    return 2 * I - PI;
  };
  const deflectionStrong = (b) => -Math.log(b / BC - 1) + Math.log(216 * (7 - 4 * Math.sqrt(3))) - PI;
  const deflectionWeak = (b) => 4 / b + (15 * PI) / (4 * b * b) + 128 / (3 * b * b * b);
  // table in x = ln(b/b_c - 1) for fast lookups in the image
  const DX0 = Math.log(1e-7), DX1 = Math.log(80 / BC - 1), DN = 1200;
  let DTAB = null;
  const defTable = () => { if (DTAB) return DTAB; DTAB = new Float64Array(DN + 1); for (let i = 0; i <= DN; i++) DTAB[i] = deflection(BC * (1 + Math.exp(DX0 + ((DX1 - DX0) * i) / DN))); return DTAB; };
  const deflectionFast = (b) => {
    if (b <= BC) return Infinity;
    const x = Math.log(b / BC - 1);
    if (x <= DX0) return deflectionStrong(b);
    if (x >= DX1) return deflectionWeak(b);
    const tb = defTable(), s = ((x - DX0) / (DX1 - DX0)) * DN, i = Math.min(DN - 1, Math.floor(s)), f = s - i;
    return tb[i] + f * (tb[i + 1] - tb[i]);
  };
  // a light ray in the orbital plane: u'' + u = 3u^2 from u = 0, u' = 1/b
  const lightRay = (b, h = 0.002) => {
    let u = 0, w = 1 / b, phi = 0; const pts = []; let fate = 'escape';
    const f = (x) => 3 * x * x - x;
    for (let n = 0; n < 40000; n++) {
      const k1u = w, k1w = f(u), k2u = w + (h / 2) * k1w, k2w = f(u + (h / 2) * k1u), k3u = w + (h / 2) * k2w, k3w = f(u + (h / 2) * k2u), k4u = w + h * k3w, k4w = f(u + h * k3u);
      u += (h / 6) * (k1u + 2 * k2u + 2 * k3u + k4u); w += (h / 6) * (k1w + 2 * k2w + 2 * k3w + k4w); phi += h;
      if (u >= 0.5) { fate = 'capture'; pts.push([2, phi]); break; }
      if (u <= 0) { fate = 'escape'; break; }
      if (u > 1 / 60) pts.push([1 / u, phi]);
    }
    return { pts, fate, phiEnd: phi };
  };
  // --- Hawking radiation, SI units
  const HBAR = 1.054571817e-34, C = 299792458, G = 6.6743e-11, KB = 1.380649e-23, MSUN = 1.98892e30, YR = 3.15576e7, TCMB = 2.7255, AGE = 13.787e9 * YR;
  const hawkingT = (m) => (HBAR * C ** 3) / (8 * PI * G * m * KB);
  const evapTime = (m) => (5120 * PI * G * G * m ** 3) / (HBAR * C ** 4);
  const hawkingPower = (m) => (HBAR * C ** 6) / (15360 * PI * G * G * m * m);
  const schwarzschildR = (m) => (2 * G * m) / (C * C);
  const massForT = (t) => (HBAR * C ** 3) / (8 * PI * G * t * KB);
  const massForTime = (t) => Math.cbrt((t * HBAR * C ** 4) / (5120 * PI * G * G));

  const M = { veff, circular, orbit, properTimes, precessCircular, precessWeak, BC, deflection, deflectionStrong, deflectionWeak, deflectionFast, turnU, lightRay, HBAR, C, G, KB, MSUN, YR, TCMB, AGE, hawkingT, evapTime, hawkingPower, schwarzschildR, massForT, massForTime };
  (window.LabModels = window.LabModels || {})['black-holes'] = M;

  /* ================= 1. orbits, the effective potential and the ISCO (3D) ================= */
  const KS = 0.25;   // scene units per M
  const fateText = (f) => (f === 'plunge' ? T('falls through the horizon', '地平線を通って落ちる') : f === 'escape' ? T('escapes to infinity', '無限遠へ逃げる') : T('bound, precessing', '束縛され、歳差運動する'));
  D['bh-orbits'] = {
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
      const Lm = v.L, r0 = v.r0, o = orbit(Lm, r0), cr = circular(Lm), E2 = o.E2;
      const peri = (o.pts.length > 2 && o.pts[1][0] >= r0 ? [0] : []).concat(o.peri);
      const adv = peri.length > 1 ? peri[1] - peri[0] - 2 * PI : NaN;
      const rr = o.pts.map((p) => p[0]), rmin = Math.min(...rr), rmax = Math.max(...rr);
      st.o = o; st.Lm = Lm; st.tau = properTimes(o, Lm);
      L.setText(st.cap1, T(tx`A test particle released at radius \(r_0\) with angular momentum \(L\) per unit mass, around a black hole of mass \(M\) (horizon black, photon sphere glass, innermost stable circular orbit teal). The path comes from integrating the exact geodesic equation; the particle moves at its proper-time pace. Drag the gold marker to move \(r_0\).`, tx`質量 \(M\) のブラックホールのまわりで、単位質量あたりの角運動量 \(L\) をもつ試験粒子を半径 \(r_0\) から放します（地平線は黒、光子球はガラス、最内安定円軌道は青緑）。経路は厳密な測地線の方程式を積分したもので、粒子は固有時のペースで動きます。金色の目印をドラッグすると \(r_0\) が動きます。`));
      L.setText(st.cap2, T(tx`The effective potential \(V(r)=(1-2M/r)(1+L^2/r^2)\). The particle's energy \(E^2=V(r_0)\) is the gold line; it can only be where the line lies above the curve. Below \(L=\sqrt{12}\,M\) the well disappears and every orbit plunges.`, tx`有効ポテンシャル \(V(r)=(1-2M/r)(1+L^2/r^2)\) です。粒子のエネルギー \(E^2=V(r_0)\) が金色の線で、粒子は線が曲線より上にあるところにしかいられません。\(L=\sqrt{12}\,M\) より下ではくぼみが消え、どの軌道も落ち込みます。`));
      // potential
      st.g2.replaceChildren();
      const ylo = 0.78, yhi = 1.1, g = L.fig(st.g2, { x: [2, 30], y: [ylo, yhi], aspect: 0.8, maxH: 420, xlabel: T(tx`radius \(r/M\)`, tx`半径 \(r/M\)`), ylabel: tx`\(V,\ E^2\)` });
      g.hline(1, { c: 'muted', w: 1, dash: '3 3' });
      g.vline(6, { c: 'c3', w: 1.2, dash: '4 4', op: 0.8 });
      g.text(6, ylo, T('ISCO', 'ISCO'), { small: true, anchor: 'start', dx: 4, dy: -6, c: 'c3', layer: 'main' });
      const cl = (y) => clamp(y, ylo - 0.05, yhi + 0.05);
      g.line(L.sample(2.02, 30, 400, (r) => [r, cl(veff(r, Lm))]), { c: 'c1', w: 2.6 });
      const a = o.fate === 'bound' ? rmin : o.fate === 'plunge' ? 2 : rmin, bnd = o.fate === 'bound' ? rmax : o.fate === 'escape' ? 30 : Math.max(r0, rmax);
      if (E2 <= yhi) g.line([[Math.max(2, Math.min(a, r0)), E2], [Math.min(30, Math.max(bnd, r0)), E2]], { c: 'hl', w: 2.4 });
      if (cr) { if (cr.stable <= 30) g.dot(cr.stable, veff(cr.stable, Lm), { c: 'c3', r: 4 }); if (cr.unstable >= 2 && veff(cr.unstable, Lm) <= yhi) g.dot(cr.unstable, veff(cr.unstable, Lm), { c: 'c2', r: 4, hollow: true }); }
      g.handle(r0, clamp(E2, ylo, yhi), { c: 'hl', axis: 'x', bounds: [3, 30, ylo, yhi], label: tx`\(r_0\)`, onDrag: (x) => ctx.set('r0', clamp(Math.round(x * 10) / 10, 3, 30)) });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('effective potential', '有効ポテンシャル') }, { c: 'hl', label: T(tx`energy \(E^2\) and the orbit`, tx`エネルギー \(E^2\) と軌道`) }, { c: 'c3', kind: 'dot', label: T('stable circular orbit', '安定な円軌道') }, { c: 'c2', kind: 'dot', label: T('unstable circular orbit', '不安定な円軌道') }]);
      ctx.readout([
        { k: T(tx`energy per unit mass \(E\)`, tx`単位質量あたりのエネルギー \(E\)`), v: fmt(Math.sqrt(E2), 4), tone: 'key' },
        { k: T('fate', '行く末'), v: fateText(o.fate), tone: o.fate === 'bound' ? 'good' : 'warn' },
        { k: T('periapsis, apoapsis', '近点、遠点'), v: o.fate === 'bound' ? tx`\(${fmt(rmin, 3)}M,\ ${fmt(rmax, 3)}M\)` : '' },
        { k: T('periapsis advance per orbit', '1 周あたりの近点の前進'), v: Number.isFinite(adv) ? tx`\(${fmt((adv * 180) / PI, 3)}^\circ\)` : '' },
        { k: T(tx`weak-field estimate \(6\pi M^2/L^2\)`, tx`弱い場の見積もり \(6\pi M^2/L^2\)`), v: tx`\(${fmt((precessWeak(Lm) * 180) / PI, 3)}^\circ\)` },
      ], cr
        ? T(tx`Circular orbits at \(${fmt(cr.stable, 3)}M\) (stable) and \(${fmt(cr.unstable, 3)}M\) (unstable). Mercury's \(43''\) per century, about \(0.1''\) per orbit, is the same effect in a field millions of times weaker.`, tx`円軌道は \(${fmt(cr.stable, 3)}M\)（安定）と \(${fmt(cr.unstable, 3)}M\)（不安定）にあります。水星の 1 世紀あたり \(43''\)、1 周あたり約 \(0.1''\) は、何百万倍も弱い場での同じ効果です。`)
        : T(tx`With \(L<\sqrt{12}\,M=3.464M\) there is no circular orbit at all: whatever the start, the particle eventually falls in or escapes.`, tx`\(L<\sqrt{12}\,M=3.464M\) では円軌道は一つもありません。どこから始めても、粒子はいずれ落ちるか逃げます。`));
      const xy = (r, ph) => [r * KS * Math.cos(ph), r * KS * Math.sin(ph), 0];
      const narrow = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.9 : 0.85, maxH: 520, camera: narrow ? [1.2, -22.5, 15.5] : [0.8, -15.5, 10.5], target: [0.6, 0, -0.6], fov: 34,
        label: T('3D view of a test particle orbiting a black hole. Drag to rotate; drag the gold marker to set the release radius.', 'ブラックホールのまわりを回る試験粒子の 3D 表示。ドラッグで回転し、金色の目印をドラッグすると放す半径が決まります。'),
        init(S) {
          st.flat = false;
          S.sphere([0, 0, 0], 2 * KS, { c: '#050506', rough: 0.6, coat: 0.2 });
          S.add(new S.THREE.Mesh(new S.THREE.SphereGeometry(3 * KS, 48, 32), S.mat('#dfe6ee', { glass: true, thickness: 0.05, ior: 1.2 })));
          S.tube(L.seq(129, (k) => xy(6, (2 * PI * k) / 128)), { r: 0.018, c: 'c3', closed: true });
          S.floor({ size: 16, n: 16, z: -0.9 });
          st.path = S.tube([[0, 0, 0], [0.1, 0, 0]], { r: 0.028, c: 'c1' });
          st.ball = S.sphere(xy(r0, 0), 0.1, { c: 'hl', rough: 0.3 });
          st.h = S.handle(xy(r0, 0), { plane: [[0, 0, 1], [0, 0, 0]], c: 'hl', onDrag: (p) => { const r = clamp(Math.round((Math.hypot(p.x, p.y) / KS) * 10) / 10, 3, 30); ctx.set('r0', r); return xy(r, 0); } });
          st.t = 0;
          S.animate((dt) => {
            if (S.reduced()) return false;
            const tau = st.tau, oo = st.o; if (!tau || tau.length < 2) return true;
            const total = tau[tau.length - 1]; st.t = (st.t + Math.min(dt, 0.05) * 60) % (total + 30);
            let i = 0, lo = 0, hi = tau.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (tau[m] < st.t) lo = m + 1; else hi = m; } i = Math.min(lo, tau.length - 1);
            st.ball.at(xy(oo.pts[i][0], oo.pts[i][1])); return true;
          });
          S.settle(1500);
        },
        update() {
          const step = Math.max(1, Math.floor(st.o.pts.length / 1500)), P = st.o.pts.filter((_, i) => i % step === 0 || i === st.o.pts.length - 1).map((p) => xy(Math.min(p[0], 34), p[1]));
          st.path.update(P.length > 1 ? P : [[0, 0, 0], [0.01, 0, 0]]);
          st.ball.at(xy(r0, 0)); st.h.at(xy(r0, 0)); st.t = 0;
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const q = L.fig(st.v3, { x: [-32, 32], y: [-32, 32], equal: true, axes: false, grid: false, maxH: 420 });
          q.circle(0, 0, 2, { c: 'muted', fill: 'void', fo: 1, w: 1 }); q.circle(0, 0, 3, { c: 'muted', dash: true }); q.circle(0, 0, 6, { c: 'c3', dash: true });
          q.line(o.pts.filter((_, i) => i % 4 === 0).map((p) => [Math.min(p[0], 40) * Math.cos(p[1]), Math.min(p[0], 40) * Math.sin(p[1])]), { c: 'c1', w: 1.6 });
          q.dot(r0, 0, { c: 'hl', r: 5 });
        },
      });
    },
  };

  /* ================= 2. the photon sphere and the shadow ================= */
  const CELL = PI / 36, DOBS = 100;
  // the sky seen along the ray through image point (x, y), observer at distance DOBS: the ray leaves the observer at
  // polar angle th = b / DOBS from the line of sight and is turned toward the hole by alpha(b), so it ends at th - alpha.
  // Checkerboard in longitude and latitude, warm on the right of the sky, cool on the left.
  const skyColour = (x, y) => {
    const b = Math.hypot(x, y);
    if (b <= BC) return [0, 0, 0];
    const al = deflectionFast(b), th = Math.atan(b / DOBS) - al, s = Math.sin(th) / b, dx = s * x, dy = s * y, dz = -Math.cos(th);
    const lat = Math.asin(clamp(dy, -1, 1)), lon = Math.atan2(dx, -dz), chk = (Math.floor(lon / CELL) + Math.floor(lat / CELL)) & 1;
    const base = chk ? 0.62 : 0.9, warm = dx >= 0;
    const col = warm ? [255, 196, 140] : [150, 190, 255];
    const k = Math.abs(lat) < 0.015 ? 0.5 : base;
    return col.map((c) => Math.round(c * k));
  };
  D['bh-shadow'] = {
    render(ctx, v) {
      const b = v.b, fov = v.fov, al = b > BC ? deflection(b) : Infinity, ray = lightRay(b);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`What an observer at \(r=100M\) sees: every pixel is a ray traced back past the hole with the exact deflection, landing on a checkered sky in \(5^\circ\) squares (the right half of the sky warm, the left cool, the equator dark). Inside \(b=3\sqrt3\,M\) rays fall in and the image is black. Thin rings just outside are the sky seen after the light has circled the hole. Drag the gold point to choose a ray.`, tx`\(r=100M\) の観測者に見えるものです。各画素は、厳密な曲がり角でブラックホールのそばを逆にたどった光線で、\(5^\circ\) の升目の市松模様の空（空の右半分は暖色、左半分は寒色、赤道は暗い色）に行き着きます。\(b=3\sqrt3\,M\) より内側の光線は落ち込み、像は黒くなります。そのすぐ外の細い輪は、光がブラックホールを回ってから見た空です。金色の点をドラッグして光線を選んでください。`));
      const f = L.fig(c1, { x: [-fov, fov], y: [-fov, fov], equal: true, maxH: 460, xlabel: T(tx`impact parameter \(x/M\)`, tx`衝突パラメータ \(x/M\)`), ylabel: tx`\(y/M\)` });
      f.raster(skyColour, { res: 3 });
      f.circle(0, 0, BC, { c: 'hl', w: 1.2, dash: '4 4' });
      f.handle(b, 0, { c: 'hl', axis: 'x', bounds: [0.2, fov, -fov, fov], label: tx`\(b\)`, onDrag: (x) => ctx.set('b', clamp(Math.round(Math.abs(x) * 100) / 100, 2, 20)) });
      const cap2 = L.h('p', 'lab-cap', c2);
      L.setText(cap2, T(tx`Deflection angle against impact parameter. Far out it is \(4M/b\); approaching \(b_c=3\sqrt3\,M\) it grows without bound like \(-\ln(b/b_c-1)\), and a ray deflected by \(2\pi\) has gone once around.`, tx`衝突パラメータに対する曲がり角です。遠くでは \(4M/b\) ですが、\(b_c=3\sqrt3\,M\) に近づくと \(-\ln(b/b_c-1)\) のように限りなく大きくなり、\(2\pi\) 曲がった光線は 1 周しています。`));
      const g = L.fig(c2, { x: [4, 20], y: [0, 4 * PI], aspect: 0.6, maxH: 260, xlabel: tx`\(b/M\)`, ylabel: T(tx`deflection \(\alpha\)`, tx`曲がり角 \(\alpha\)`), ticksY: [[0, '0'], [PI, 'π'], [2 * PI, '2π'], [3 * PI, '3π'], [4 * PI, '4π']] });
      g.vline(BC, { c: 'ink', dash: '3 3', w: 1.2 });
      g.line(L.sample(5.5, 20, 120, (x) => [x, Math.min(4 * PI, deflectionWeak(x))]), { c: 'muted', w: 1.4, dash: '5 4' });
      g.line(L.sample(Math.log(1e-6), Math.log(20 / BC - 1), 300, (x) => { const bb = BC * (1 + Math.exp(x)); return [bb, Math.min(4 * PI + 1, deflectionFast(bb))]; }).filter((p) => p[1] <= 4 * PI), { c: 'c1', w: 2.6 });
      if (Number.isFinite(al) && al <= 4 * PI && b >= 4) g.dot(b, al, { c: 'hl', r: 5 });
      L.h('p', 'lab-cap', c2, T(tx`The chosen ray in the plane of its orbit: horizon black, photon sphere dashed at \(r=3M\).`, tx`選んだ光線を、その軌道面の中で描いたものです。地平線は黒、光子球は \(r=3M\) の破線です。`));
      const q = L.fig(c2, { x: [-16, 16], y: [-11, 11], equal: true, maxH: 300, axes: false, grid: false });
      q.circle(0, 0, 2, { c: 'muted', fill: 'void', fo: 1, w: 1 }); q.circle(0, 0, 3, { c: 'muted', dash: '3 3' });
      const pts = ray.pts.map((p) => [p[0] * Math.cos(p[1]), p[0] * Math.sin(p[1])]).filter((p) => Math.abs(p[0]) < 40 && Math.abs(p[1]) < 40);
      q.line([[40, b], ...pts], { c: 'c2', w: 2 });
      q.line([[16, b], [-16, b]], { c: 'muted', w: 1, dash: '2 4' });
      L.legend(ctx.host, [{ c: 'hl', dash: true, label: T(tx`shadow edge \(b_c=3\sqrt3\,M\)`, tx`影の縁 \(b_c=3\sqrt3\,M\)`) }, { c: 'c1', label: T('exact deflection', '厳密な曲がり角') }, { c: 'muted', dash: true, label: T(tx`weak field \(4M/b+15\pi M^2/4b^2\)`, tx`弱い場 \(4M/b+15\pi M^2/4b^2\)`) }, { c: 'c2', label: T('the chosen ray', '選んだ光線') }]);
      ctx.readout([
        { k: T(tx`impact parameter \(b\)`, tx`衝突パラメータ \(b\)`), v: tx`\(${fmt(b, 3)}M\)` },
        { k: T(tx`deflection \(\alpha\)`, tx`曲がり角 \(\alpha\)`), v: Number.isFinite(al) ? tx`\(${fmt(al, 4)}\ \mathrm{rad}=${fmt((al * 180) / PI, 4)}^\circ\)` : T('captured', '捕獲'), tone: 'key' },
        { k: T('angle swept around the hole, in turns', 'ブラックホールのまわりに回った角度（周）'), v: Number.isFinite(al) ? fmt((al + PI) / (2 * PI), 3) : '' },
        { k: T('closest approach', '最接近の距離'), v: Number.isFinite(al) ? tx`\(${fmt(1 / turnU(b), 4)}M\)` : '' },
        { k: T('shadow radius', '影の半径'), v: tx`\(3\sqrt3\,M=${fmt(BC, 4)}M\)` },
      ], b <= BC
        ? T(tx`This ray dips inside the photon sphere and spirals through the horizon. Every ray with \(b<3\sqrt3\,M\) does the same, which is why the shadow is 2.6 times wider than the horizon.`, tx`この光線は光子球の内側に入り、らせんを描いて地平線を通り抜けます。\(b<3\sqrt3\,M\) のすべての光線が同じなので、影は地平線より 2.6 倍広くなります。`)
        : T(tx`The ray passes within \(${fmt(1 / turnU(b), 3)}M\) of the center. For M87*, at 6.5 billion solar masses and 16.8 Mpc, the shadow subtends about 40 microarcseconds, the size the Event Horizon Telescope measured.`, tx`光線は中心から \(${fmt(1 / turnU(b), 3)}M\) のところを通ります。65 億太陽質量で 16.8 Mpc 先にある M87* では、影の見かけの直径は約 40 マイクロ秒角で、イベント・ホライズン・テレスコープが測った大きさです。`));
    },
  };

  /* ================= 3. Hawking temperature and evaporation ================= */
  const sci = (x, d = 3) => { if (!Number.isFinite(x)) return '∞'; const e = Math.floor(Math.log10(Math.abs(x))); if (e >= -2 && e < 4) return fmt(x, d); const m = x / 10 ** e; return tx`${fmt(m, d)}\times10^{${e}}`; };
  const timeStr = (s) => (s < 60 ? [tx`\(${sci(s)}\ \mathrm s\)`, tx`\(${sci(s)}\) 秒`] : s < YR ? [tx`\(${sci(s / 86400)}\) days`, tx`\(${sci(s / 86400)}\) 日`] : [tx`\(${sci(s / YR)}\) years`, tx`\(${sci(s / YR)}\) 年`]);
  D['bh-hawking'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const lm = v.lm, m = 10 ** lm, Th = hawkingT(m), tev = evapTime(m), P = hawkingPower(m), rs = schwarzschildR(m);
      const mC = massForT(TCMB), mA = massForTime(AGE);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Hawking temperature against mass, both on logarithmic scales: \(T\propto1/M\). Holes heavier than \(${sci(mC, 2)}\) kg, about the mass of the Moon, are colder than the cosmic microwave background (dashed) and grow by absorbing it. Drag the gold point to change the mass.`, tx`質量に対するホーキング温度を、どちらも対数目盛で描いています。\(T\propto1/M\) です。月の質量ほどの \(${sci(mC, 2)}\) kg より重いブラックホールは宇宙マイクロ波背景放射（破線）より冷たく、それを吸収して成長します。金色の点をドラッグすると質量が変わります。`));
      const f = L.fig(c1, { x: [5, 40], y: [-18, 19], aspect: 0.75, maxH: 400, xlabel: T(tx`mass \(\log_{10}(M/\mathrm{kg})\)`, tx`質量 \(\log_{10}(M/\mathrm{kg})\)`), ylabel: T(tx`\(\log_{10}(T/\mathrm K)\)`, tx`\(\log_{10}(T/\mathrm K)\)`) });
      f.hline(Math.log10(TCMB), { c: 'c3', dash: '5 4', w: 1.4 });
      f.vline(Math.log10(MSUN), { c: 'muted', dash: '2 4', w: 1 });
      f.text(Math.log10(MSUN), 19, T('Sun', '太陽'), { small: true, anchor: 'end', dx: -4, dy: 14, c: 'muted', layer: 'main' });
      f.line([[5, Math.log10(hawkingT(1e5))], [40, Math.log10(hawkingT(1e40))]], { c: 'c2', w: 2.6 });
      f.dot(Math.log10(mC), Math.log10(TCMB), { c: 'c3', r: 4 });
      f.handle(lm, Math.log10(Th), { c: 'hl', axis: 'x', bounds: [5, 40, -18, 19], label: T('mass', '質量'), onDrag: (x) => ctx.set('lm', clamp(Math.round(x * 20) / 20, 5, 40)) });
      L.h('p', 'lab-cap', c2, T(tx`Lifetime against mass: \(t\propto M^3\). A hole made with \(${sci(mA, 2)}\) kg in the early universe would be finishing now (age of the universe dashed). Play follows the hole you chose to its end: it shrinks slowly, then vanishes in a burst.`, tx`質量に対する寿命です。\(t\propto M^3\) です。初期宇宙で \(${sci(mA, 2)}\) kg でできたブラックホールは、ちょうどいま蒸発を終えるところです（宇宙年齢を破線で示します）。再生すると、選んだブラックホールを最期まで追います。ゆっくり縮み、それから爆発的に消えます。`));
      const g = L.fig(c2, { x: [5, 40], y: [-10, 100], aspect: 0.55, maxH: 260, xlabel: T(tx`mass \(\log_{10}(M/\mathrm{kg})\)`, tx`質量 \(\log_{10}(M/\mathrm{kg})\)`), ylabel: T(tx`\(\log_{10}(t/\mathrm{yr})\)`, tx`\(\log_{10}(t/\mathrm{yr})\)`) });
      g.hline(Math.log10(AGE / YR), { c: 'c3', dash: '5 4', w: 1.4 });
      g.line([[5, Math.log10(evapTime(1e5) / YR)], [40, Math.log10(evapTime(1e40) / YR)]], { c: 'c1', w: 2.6 });
      g.dot(Math.log10(mA), Math.log10(AGE / YR), { c: 'c3', r: 4 });
      g.dot(lm, Math.log10(tev / YR), { c: 'hl', r: 5 });
      // the evaporation history of the chosen hole: M(t) = M0 (1 - t/t_ev)^(1/3)
      const hHost = L.h('div', '', c2);
      const drawLife = (fr) => {
        hHost.replaceChildren();
        const h = L.fig(hHost, { x: [0, 1], y: [0, 1.05], aspect: 0.45, maxH: 200, xlabel: T(tx`time \(t/t_{\rm ev}\)`, tx`時間 \(t/t_{\rm ev}\)`), ylabel: tx`\(M/M_0\)` });
        h.line(L.sample(0, 1, 300, (t) => [t, Math.cbrt(1 - t)]), { c: 'muted', w: 1.2, dash: '4 3' });
        h.line(L.sample(0, fr, 300, (t) => [t, Math.cbrt(Math.max(0, 1 - t))]), { c: 'c1', w: 2.6 });
        h.dot(fr, Math.cbrt(Math.max(0, 1 - fr)), { c: 'hl', r: 5 });
        return h;
      };
      drawLife(1);
      ctx.state.anim = L.animator(c2, (dt, t, lab) => { const fr = Math.min(1, t / 6); drawLife(fr); const left = tev * (1 - fr), mm = m * Math.cbrt(Math.max(0, 1 - fr)); const lt = timeStr(left); L.setText(lab, fr < 1 ? T(`mass ${fmt((100 * mm) / m, 3)}% of the start, ${lt[0]} left`, `質量は最初の ${fmt((100 * mm) / m, 3)}%、残り ${lt[1]}`) : T('evaporated', '蒸発しました')); return fr < 1; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Evaporate', '蒸発させる') });
      L.legend(ctx.host, [{ c: 'c2', label: T('Hawking temperature', 'ホーキング温度') }, { c: 'c1', label: T('evaporation time', '蒸発時間') }, { c: 'c3', dash: true, label: T('cosmic microwave background, age of the universe', '宇宙マイクロ波背景放射、宇宙年齢') }]);
      const tt = timeStr(tev);
      ctx.readout([
        { k: T('mass', '質量'), v: tx`\(${sci(m)}\ \mathrm{kg}=${sci(m / MSUN)}\,M_\odot\)` },
        { k: T(tx`Hawking temperature \(T_H\)`, tx`ホーキング温度 \(T_H\)`), v: tx`\(${sci(Th)}\ \mathrm K\)`, tone: 'key' },
        { k: T(tx`Schwarzschild radius \(r_s\)`, tx`シュワルツシルト半径 \(r_s\)`), v: tx`\(${sci(rs)}\ \mathrm m\)` },
        { k: T('power radiated', '放射の出力'), v: tx`\(${sci(P)}\ \mathrm W\)` },
        { k: T(tx`evaporation time \(t_{\rm ev}\)`, tx`蒸発時間 \(t_{\rm ev}\)`), v: T(tt[0], tt[1]), tone: tev < AGE ? 'warn' : undefined },
      ], Th < TCMB
        ? T(tx`Colder than the \(2.7\) K background: today this hole absorbs more than it radiates and cannot evaporate until the universe has cooled below \(${sci(Th, 2)}\) K.`, tx`\(2.7\) K の背景放射より冷たいので、いまこのブラックホールは放射するより多くを吸収し、宇宙が \(${sci(Th, 2)}\) K より冷えるまで蒸発できません。`)
        : T(tx`Hotter than the background, so it loses mass, and as it shrinks it heats up: a black hole has negative heat capacity, which is why the end is a runaway.`, tx`背景放射より熱いので質量を失い、縮むにつれて熱くなります。ブラックホールの比熱は負で、そのため最期は暴走になります。`));
    },
  };
})();
