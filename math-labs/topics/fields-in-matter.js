'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, EPS0 = 8.8541878128e-12, MU0 = 1.25663706212e-6;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  const sci = (x, d = 2) => { if (!Number.isFinite(x)) return '\\infty'; if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); if (e >= -2 && e <= 3) return fmt(x, Math.max(0, d + 1 - Math.max(e, 0))); return `${fmt(x / 10 ** e, d)}\\times10^{${e}}`; };

  /* ---------------- models (no DOM) ----------------
   * 1. A parallel-plate capacitor, plates 10 cm by 10 cm, gap d = 1 cm, with a dielectric slab of relative permittivity er
   *    and thickness t d lying on the lower plate, pushed in a fraction ins of the way. Under the slab the gap is an air layer
   *    in series with the slab, elsewhere it is all air, and the two parts are in parallel. Fixed V: a 100 V battery stays
   *    connected. Fixed Q: the capacitor was charged to 100 V empty and then isolated.
   * 2. A plane interface between two linear dielectrics (er1 above, er2 below), and a long dielectric cylinder (er2) in a
   *    uniform field in a medium er1. Lengths in units of the radius a, fields in units of E0. Stream functions of D are
   *    continuous across the boundary, so their level sets are D lines whose density is |D|.
   * 3. A ferromagnetic ring under a winding: the Jiles-Atherton model, with the Lederer correction. */
  const CAP = { A: 0.01, Lx: 0.1, W: 0.1, d: 0.01, V0: 100 };
  function capSlab(ins, er, t, mode) {
    const d = CAP.d, deff = d * (1 - t) + (d * t) / er;
    const C0 = (EPS0 * CAP.A) / d, C = EPS0 * CAP.A * (ins / deff + (1 - ins) / d);
    const V = mode ? (C0 * CAP.V0) / C : CAP.V0, Q = C * V;
    const sF1 = (EPS0 * V) / deff, sF0 = (EPS0 * V) / d;
    const Eg = sF1 / EPS0, Es = sF1 / (EPS0 * er), E0 = V / d, P = EPS0 * (er - 1) * Es;
    const dCdx = EPS0 * CAP.W * (1 / deff - 1 / d);
    return { d, deff, C0, C, V, Q, sF1, sF0, Eg, Es, E0, P, sB: P, U: 0.5 * C * V * V, F: 0.5 * V * V * dCdx, dCdx, ins, er, t, mode };
  }
  // fields at height z above the lower plate, under the slab (s = 1) or beside it (s = 0); D and P returned divided by eps0
  function profile(c, z, s = 1) {
    if (!s || c.t === 0) return { E: c.E0, D: c.E0, P: 0 };
    const inSlab = z < c.t * c.d;
    return { E: inSlab ? c.Es : c.Eg, D: c.sF1 / EPS0, P: inSlab ? c.P / EPS0 : 0 };
  }
  // line integral of E from plate to plate (must equal V)
  const voltageAcross = (c) => c.Es * c.t * c.d + c.Eg * (1 - c.t) * c.d;

  // E1 has unit magnitude and makes angle th1 with the normal, pointing down from medium 1 (above) into medium 2
  function refract(e1, e2, th1) {
    const Et = Math.sin(th1), En1 = Math.cos(th1), En2 = (e1 / e2) * En1, th2 = Math.atan2(Et, En2);
    return { th2, Et, En1, En2, E2: Math.hypot(Et, En2), D1: e1, D2: e2 * Math.hypot(Et, En2), sigma: En1 * (e1 / e2 - 1) };
  }
  // complex helpers [re, im]
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const m = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m]; };
  // a cylinder of radius 1 (er2) in a medium er1, far field E0 = 1 along u = (sin th, -cos th). Complex potential F with V = Re F.
  function cylF(e1, e2, th, x, y) {
    const k = (e2 - e1) / (e2 + e1), u = [Math.sin(th), -Math.cos(th)], ub = [u[0], -u[1]], z = [x, y], r2 = x * x + y * y;
    if (r2 < 1) { const w = cmul(ub, z); return { V: -(1 - k) * w[0], psiE: -(1 - k) * w[1], psiD: -e2 * (1 - k) * w[1], inside: true }; }
    const a = cmul(ub, z), b = cdiv(u, z), w = [a[0] - k * b[0], a[1] - k * b[1]];
    return { V: -w[0], psiE: -w[1], psiD: -e1 * w[1], inside: false };
  }
  function cylE(e1, e2, th, x, y) {
    const k = (e2 - e1) / (e2 + e1), u = [Math.sin(th), -Math.cos(th)], r2 = x * x + y * y;
    if (r2 < 1) return [(1 - k) * u[0], (1 - k) * u[1]];
    const ur = u[0] * x + u[1] * y, r4 = r2 * r2;
    return [u[0] - k * (u[0] / r2 - (2 * ur * x) / r4), u[1] - k * (u[1] / r2 - (2 * ur * y) / r4)];
  }
  function flatF(e1, e2, th, x, y) {
    const E1 = [Math.sin(th), -Math.cos(th)], E2 = [Math.sin(th), -(e1 / e2) * Math.cos(th)], E = y >= 0 ? E1 : E2, e = y >= 0 ? e1 : e2;
    const V = -(E[0] * x + E[1] * y), Dx = e * E[0], Dy = e * E[1];
    return { V, psiE: E[0] * y - E[1] * x, psiD: Dx * y - Dy * x, inside: y < 0 };
  }
  const flatE = (e1, e2, th, x, y) => (y >= 0 ? [Math.sin(th), -Math.cos(th)] : [Math.sin(th), -(e1 / e2) * Math.cos(th)]);
  // polarization surface charge on the cylinder, in units of eps0 E0
  const cylSigma = (e1, e2, th, b) => { const k = (e2 - e1) / (e2 + e1), u = [Math.sin(th), -Math.cos(th)]; return 2 * k * (u[0] * Math.cos(b) + u[1] * Math.sin(b)); };

  // Jiles-Atherton
  const MATS = [
    { key: 'mild', Ms: 1.6e6, a: 1100, k: 400, c: 0.2, al: 1.6e-3, Href: 5000 },
    { key: 'steel', Ms: 1.7e6, a: 120, k: 60, c: 0.1, al: 1.5e-4, Href: 600 },
    { key: 'hard', Ms: 1.1e6, a: 9000, k: 12000, c: 0.05, al: 8e-3, Href: 45000 },
  ];
  const lang = (x) => (Math.abs(x) < 1e-4 ? x / 3 - (x * x * x) / 45 : 1 / Math.tanh(x) - 1 / x);
  // anhysteretic magnetization: M = Ms L((H + al M)/a), solved by fixed-point iteration
  function anhyst(p, H, M0 = 0) { let M = M0; for (let i = 0; i < 60; i++) { const Mn = p.Ms * lang((H + p.al * M) / p.a); if (Math.abs(Mn - M) < 1e-9 * p.Ms) return Mn; M = Mn; } return M; }
  function jaState(p) {
    const s = { H: 0, Mi: 0, M: 0 };
    const man = (H, Mi) => { let M = s.M; let Man = 0; for (let i = 0; i < 4; i++) { Man = p.Ms * lang((H + p.al * M) / p.a); M = p.c * Man + (1 - p.c) * Mi; } return Man; };
    s.to = (H1) => {
      const dH = H1 - s.H; if (dH === 0) return s;
      const d = Math.sign(dH), sub = Math.max(1, Math.ceil(Math.abs(dH) / (p.a * 0.02))), h = dH / sub;
      const der = (H, Mi) => { const dif = man(H, Mi) - Mi; if (dif * d <= 0) return 0; return dif / (d * p.k - p.al * dif); };
      for (let j = 0; j < sub; j++) { const k1 = der(s.H, s.Mi), k2 = der(s.H + h / 2, s.Mi + (h / 2) * k1); s.Mi += h * k2; s.H += h; const Man = man(s.H, s.Mi); s.M = p.c * Man + (1 - p.c) * s.Mi; }
      return s;
    };
    return s;
  }
  const jaCache = new Map();
  function jaLoop(p, Hm, n = 900) {
    const key = p.key + ':' + Hm + ':' + n; if (jaCache.has(key)) return jaCache.get(key);
    const s = jaState(p), virgin = [[0, 0]];
    for (let i = 1; i <= n; i++) { s.to((Hm * i) / n); virgin.push([s.H, s.M]); }
    let loop = [];
    for (let cyc = 0; cyc < 3; cyc++) { loop = []; for (let i = 0; i <= 2 * n; i++) { const H = Hm * Math.cos((PI * i) / n); s.to(H); loop.push([H, s.M]); } }
    const B = (h, m) => MU0 * (h + m);
    let Mr = 0, Hc = 0, MrU = 0, HcU = 0, area = 0;
    for (let i = 1; i < loop.length; i++) {
      const [h0, m0] = loop[i - 1], [h1, m1] = loop[i], b0 = B(h0, m0), b1 = B(h1, m1);
      area += 0.5 * (h0 + h1) * (b1 - b0);
      if (h0 > 0 && h1 <= 0) Mr = m0 + ((m1 - m0) * h0) / (h0 - h1);
      if (h0 < 0 && h1 >= 0) MrU = m0 + ((m1 - m0) * h0) / (h0 - h1);
      if (b0 > 0 && b1 <= 0) Hc = h0 - (b0 * (h1 - h0)) / (b1 - b0);
      if (b0 < 0 && b1 >= 0) HcU = h0 - (b0 * (h1 - h0)) / (b1 - b0);
    }
    const out = { virgin, loop, Mr, MrU, Br: MU0 * Mr, Hc: -Hc, HcU, area, Bmax: B(loop[0][0], loop[0][1]), Hm, n };
    if (jaCache.size > 40) jaCache.clear(); jaCache.set(key, out);
    return out;
  }
  // ring: mean radius 5 cm, 200 turns
  const RING = { R: 0.05, N: 200 };
  const currentFor = (H) => (H * TAU * RING.R) / RING.N;

  const M = { EPS0, MU0, CAP, capSlab, profile, voltageAcross, refract, cylF, cylE, flatF, flatE, cylSigma, MATS, lang, anhyst, jaState, jaLoop, RING, currentFor };
  (window.LabModels = window.LabModels || {})['fields-in-matter'] = M;

  /* ---------------- shared drawing helpers ---------------- */
  function contours(fn, x0, x1, y0, y1, nx, ny, levels) {
    const g = new Float64Array((nx + 1) * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) g[j * (nx + 1) + i] = fn(x0 + ((x1 - x0) * i) / nx, y0 + ((y1 - y0) * j) / ny);
    const out = [], dx = (x1 - x0) / nx, dy = (y1 - y0) / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const v = [g[j * (nx + 1) + i], g[j * (nx + 1) + i + 1], g[(j + 1) * (nx + 1) + i + 1], g[(j + 1) * (nx + 1) + i]];
      if (v.some((q) => !Number.isFinite(q))) continue;
      const lo = Math.min(...v), hi = Math.max(...v), X = x0 + i * dx, Y = y0 + j * dy;
      const P = [[X, Y], [X + dx, Y], [X + dx, Y + dy], [X, Y + dy]];
      for (const c of levels) {
        if (c < lo || c >= hi) continue;
        const pts = [];
        for (let e = 0; e < 4; e++) { const p = v[e] - c, q = v[(e + 1) % 4] - c; if ((p < 0) !== (q < 0)) { const t = p / (p - q); pts.push([P[e][0] + t * (P[(e + 1) % 4][0] - P[e][0]), P[e][1] + t * (P[(e + 1) % 4][1] - P[e][1])]); } }
        if (pts.length >= 2) { out.push(pts[0], pts[1], null); if (pts.length === 4) out.push(pts[2], pts[3], null); }
      }
    }
    return out;
  }
  // a low-discrepancy sequence in the unit square, so field lines thin out evenly as their number falls
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const HAL = Array.from({ length: 400 }, (_, i) => [halton(i + 1, 2), halton(i + 1, 3)]);
  const kV = (x) => x / 1000;

  /* The nearest camera that looks along -dir and keeps every point of pts inside a box of the frame, in normalized
     device coordinates [left, right, bottom, top]; it becomes the Reset view too. With `live` the reader's own
     direction is kept (and nothing moves once the reader has zoomed). */
  const frame = (S, pts, dir, box = [-0.86, 0.86, -0.78, 0.82], live = false) => {
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
    const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cam = S.camera, C = S.controls;
    const cur = [0, 1, 2].map((i) => cam.position.getComponent(i) - C.target.getComponent(i)), zoomed = S._fitD && Math.abs(Math.hypot(...cur) / S._fitD - 1) > 0.01;
    const ty = Math.tan((cam.fov * Math.PI) / 360), tw = (ty * (S.canvas.clientWidth || 5)) / (S.canvas.clientHeight || 4);
    if (S.canvas.clientHeight) { cam.aspect = S.canvas.clientWidth / S.canvas.clientHeight; cam.updateProjectionMatrix(); }
    const fit = (d, keep) => {
      const f = nrm(d.map((x) => -x)), r = nrm(crs(f, [0, 0, 1])), u = crs(r, f), q = pts.map((p) => [dot(p, r), dot(p, u), dot(p, f)]);
      const side = (k, lo, hi, t) => { let A = -Infinity, B = Infinity; for (const p of q) { A = Math.max(A, p[k] - hi * t * p[2]); B = Math.min(B, p[k] - lo * t * p[2]); } return { cz: (B - A) / ((hi - lo) * t), at: (z) => (A + hi * t * z + B + lo * t * z) / 2 }; };
      const X = side(0, box[0], box[1], tw), Y = side(1, box[2], box[3], ty), cz = Math.min(X.cz, Y.cz), cx = X.at(cz), cy = Y.at(cz), zs = q.map((p) => p[2]);
      const mid = (Math.min(...zs) + Math.max(...zs)) / 2, D = mid - cz, at = (z) => [0, 1, 2].map((i) => cx * r[i] + cy * u[i] + z * f[i]);
      C.minDistance = D * 0.35; C.maxDistance = D * 2.4; S._fitD = D; S.look(at(cz), at(mid), keep); cam.updateMatrixWorld();
    };
    const own = live && S._fitD, pos = cam.position.clone(), tgt = C.target.clone();
    fit(dir, true);
    if (own) { if (zoomed) S.look(pos, tgt); else fit(cur, false); }
    for (const t of [400, 1500, 4000]) setTimeout(() => S.invalidate(), t);      // labels are placed before each drawing: draw again once the view has settled
  };
  // the point level with the subject that appears at (nx, ny) of the present view: where a label can stand clear of the figure
  const spot = (S, nx, ny) => {
    const cam = S.camera, t = S.controls.target; cam.updateMatrixWorld(); const d = t.clone().project(cam).z, p = new S.THREE.Vector3(nx, ny, d).unproject(cam); return [p.x, p.y, p.z];
  };

  /* ================= 1. dielectric slab in a capacitor ================= */
  // scene units: 1 = 5 cm across the plates; the 1 cm gap is drawn as 0.8 (four times its true scale)
  const GAP = 0.8, PT = 0.07;
  D['fim-slab'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, mode = Math.round(v.mode), c = capSlab(v.ins, v.er, v.t, mode), c0 = capSlab(0, v.er, v.t, mode);
      st.c = c;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`Two aluminum plates, 10 cm square and 1 cm apart, with a dielectric slab of relative permittivity \(\varepsilon_r=${fmt(v.er, 1)}\) on the lower one. Drag the gold handle on the slab's end to push it in or pull it out. Field lines are drawn with density proportional to \(E\): over the slab some of the lines from the free charge on the top plate (large beads) end on the bound charge of the slab's surface (small beads) instead of crossing it. The gap is drawn four times its true height.`, tx`10 cm 四方、間隔 1 cm の 2 枚のアルミニウム板と、下の板の上に置いた比誘電率 \(\varepsilon_r=${fmt(v.er, 1)}\) の誘電体の板です。板の端の金色のハンドルをドラッグすると、誘電体を押し込んだり引き出したりできます。力線は \(E\) に比例する密度で描いています。誘電体の上では、上の極板の自由電荷（大きな玉）から出た力線の一部が、誘電体を横切らずにその表面の分極電荷（小さな玉）で終わります。間隔は実際の 4 倍の高さで描いています。`));
      L.setText(st.cap2, T(tx`The fields from the lower plate (\(z=0\)) to the upper one, under the slab. \(D\) is the same all the way across, because the only free charge is on the plates; \(E\) drops by the factor \(\varepsilon_r\) inside the slab, and the polarization \(P\) fills the difference, \(D=\varepsilon_0E+P\). The dotted line is \(E\) beside the slab.`, tx`誘電体の下の極板（\(z=0\)）から上の極板までの場です。自由電荷は極板にしかないので、\(D\) は全体で同じです。\(E\) は誘電体の中で \(\varepsilon_r\) 分の 1 になり、その差を分極 \(P\) が埋めます。\(D=\varepsilon_0E+P\) です。点線は誘電体の横での \(E\) です。`));
      L.setText(st.cap3, mode
        ? T(tx`Stored energy against how far the slab is in, with the charge fixed. The energy falls as the slab enters, so the slab is pulled in with force \(F=-dU/dx\), the slope of this curve. Drag the gold point.`, tx`電荷を一定にしたときの、蓄えられたエネルギーと誘電体の差し込み量の関係です。誘電体が入るほどエネルギーは下がるので、誘電体はこの曲線の傾き \(F=-dU/dx\) の力で引き込まれます。金色の点をドラッグできます。`)
        : T(tx`Stored energy against how far the slab is in, with the battery connected. The energy now rises as the slab enters, yet the slab is still pulled in: the battery supplies twice the energy the field gains, and the force is \(F=+dU/dx\) at fixed \(V\). Drag the gold point.`, tx`電池をつないだままにしたときの、蓄えられたエネルギーと差し込み量の関係です。こんどは誘電体が入るほどエネルギーは増えますが、それでも誘電体は引き込まれます。電池が、場の得るエネルギーの 2 倍を供給するからで、電圧一定のもとで力は \(F=+dU/dx\) です。金色の点をドラッグできます。`));

      // ---- profile across the gap ----
      st.g1.replaceChildren();
      const xmax = Math.max(kV(c.Eg), kV(c.sF1 / EPS0), kV(c.E0), kV(c.P / EPS0)) * 1.18 + 1;
      const f = L.fig(st.g1, { x: [0, xmax], y: [0, 10], aspect: 0.62, maxH: 300, xlabel: T('field (kV/m)', '場（kV/m）'), ylabel: T(tx`height \(z\) (mm)`, tx`高さ \(z\)（mm）`) });
      if (v.t > 0) f.rect(0, 0, xmax, 10 * v.t, { c: 'c2', fill: true, fo: 0.1, nostroke: true });
      if (v.t > 0 && v.t < 1) f.text(kV(c.Es), 10 * v.t, T('slab surface', '誘電体の表面'), { anchor: 'start', dx: 6, dy: -6, small: true, c: 'muted', layer: 'main' });
      const zs = L.seq(201, (i) => i / 20), prof = zs.map((z) => profile(c, z / 1000, 1));
      f.line(zs.map((z, i) => [kV(prof[i].E), z]), { c: 'c1', w: 2.6 });
      f.line(zs.map((z, i) => [kV(prof[i].D), z]), { c: 'c2', w: 2.2, dash: '6 4' });
      f.line(zs.map((z, i) => [kV(prof[i].P), z]), { c: 'c3', w: 2.2 });
      f.vline(kV(c.E0), { c: 'muted', w: 1.4, dash: '2 4' });
      f.text(kV(c.Eg), 10, tx`\(E\)`, { c: 'c1', anchor: 'middle', dy: 14, layer: 'main' });
      if (v.t > 0) f.text(kV(c.Es), 0, tx`\(E\)`, { c: 'c1', anchor: 'start', dx: 5, dy: -6, layer: 'main' });
      if (v.t > 0) f.text(kV(c.P / EPS0), 10 * v.t * 0.5, tx`\(P/\varepsilon_0\)`, { c: 'c3', anchor: 'start', dx: 5, layer: 'main' });
      f.text(kV(c.sF1 / EPS0), 10 * (v.t + 1) / 2, tx`\(D/\varepsilon_0\)`, { c: 'c2', anchor: 'end', dx: -5, layer: 'main' });

      // ---- energy against insertion ----
      st.g2.replaceChildren();
      const curve = L.sample(0, 1, 101, (s) => [s, capSlab(s, v.er, v.t, mode).U * 1e9]);
      let ulo = Infinity, uhi = -Infinity; for (const [, u] of curve) { ulo = Math.min(ulo, u); uhi = Math.max(uhi, u); }
      const pad = Math.max(0.05 * (uhi - ulo), 0.02 * uhi + 1e-3);
      const g = L.fig(st.g2, { x: [0, 1], y: [Math.max(0, ulo - pad), uhi + pad], aspect: 0.5, maxH: 240, xlabel: T('fraction of the slab inside', '差し込んだ割合'), ylabel: T('energy (nJ)', 'エネルギー（nJ）') });
      g.line(curve, { c: 'c4', w: 2.4 });
      const U = c.U * 1e9, slope = (mode ? -1 : 1) * c.F * CAP.Lx * 1e9;   // dU/d(ins) in nJ
      g.seg([Math.max(0, v.ins - 0.18), U - (v.ins - Math.max(0, v.ins - 0.18)) * slope], [Math.min(1, v.ins + 0.18), U + (Math.min(1, v.ins + 0.18) - v.ins) * slope], { c: 'hl', w: 1.4, dash: '4 3' });
      g.handle(v.ins, U, { c: 'hl', axis: 'x', bounds: [0, 1, 0, 1e9], label: T('insertion', '差し込み量'), onDrag: (x) => ctx.set('ins', clamp(Math.round(x * 100) / 100, 0, 1)) });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'pos', kind: 'dot', label: T('positive charge', '正の電荷') }, { c: 'neg', kind: 'dot', label: T('negative charge', '負の電荷') }, { c: 'c1', kind: 'line', label: T(tx`\(E\): field lines and profile`, tx`\(E\)：力線と分布`) }, { c: 'c2', dash: true, label: tx`\(D/\varepsilon_0\)` }, { c: 'c3', label: tx`\(P/\varepsilon_0\)` }, { c: 'c4', label: T(tx`energy \(U\)`, tx`エネルギー \(U\)`) }]);
      ctx.readout([
        { k: T(tx`capacitance \(C\)`, tx`静電容量 \(C\)`), v: tx`\(${fmt(c.C * 1e12, 2)}\ \mathrm{pF}=${fmt(c.C / c.C0, 3)}\,C_0\)`, tone: 'key' },
        { k: T(tx`voltage \(V\), charge \(Q\)`, tx`電圧 \(V\)、電荷 \(Q\)`), v: tx`\(${fmt(c.V, 1)}\ \mathrm V,\ ${fmt(c.Q * 1e9, 3)}\ \mathrm{nC}\)` },
        { k: T(tx`free charge \(\sigma_f\) over the slab`, tx`誘電体の上の自由電荷 \(\sigma_f\)`), v: tx`\(${fmt(c.sF1 * 1e9, 1)}\ \mathrm{nC/m^2}\)` },
        { k: T(tx`bound charge \(\sigma_b=P=\sigma_f(1-1/\varepsilon_r)\)`, tx`分極電荷 \(\sigma_b=P=\sigma_f(1-1/\varepsilon_r)\)`), v: tx`\(${fmt(c.sB * 1e9, 1)}\ \mathrm{nC/m^2}\)` },
        { k: T(tx`\(E\) in the slab, in the air above it`, tx`誘電体の中と上の空気の \(E\)`), v: tx`\(${fmt(kV(c.Es), 2)},\ ${fmt(kV(c.Eg), 2)}\ \mathrm{kV/m}\)` },
        { k: T(tx`force pulling the slab in`, tx`誘電体を引き込む力`), v: tx`\(${sci(c.F * 1e6, 3)}\ \mu\mathrm N\)`, tone: 'good' },
      ], mode
        ? T(tx`Charge fixed at \(Q=C_0V_0=${fmt(c0.Q * 1e9, 3)}\) nC: as the slab enters, \(C\) grows and \(V=Q/C\) falls.`, tx`電荷は \(Q=C_0V_0=${fmt(c0.Q * 1e9, 3)}\) nC で一定です。誘電体が入ると \(C\) が増え、\(V=Q/C\) が下がります。`)
        : T(tx`Battery connected, \(V=100\) V: as the slab enters, \(C\) grows and the battery pushes in more charge.`, tx`電池をつないだまま \(V=100\) V です。誘電体が入ると \(C\) が増え、電池がさらに電荷を送り込みます。`));

      // ---- the scene ----
      L.view3d(ctx, v, {
        host: st.v3, aspect: ctx.host.clientWidth < 520 ? 0.85 : 0.64, maxH: 520, camera: [0.6, -7.6, 2.6], target: [0.75, 0, 0.25], fov: 30,
        label: T('3D view of a parallel-plate capacitor with a dielectric slab, its field lines and charges. Drag the gold handle to slide the slab; drag elsewhere to turn the view.', '誘電体の板を入れた平行板コンデンサーと、その力線と電荷の 3D 表示。金色のハンドルで誘電体を動かし、それ以外の場所をドラッグすると視点が回ります。'),
        init(S) {
          st.flat = false;
          const alu = { metal: 0.95, rough: 0.24, coat: 0.3 };
          st.top = S.box([2, 2, PT], [0, 0, GAP + PT / 2], { c: '#c7ccd2', ...alu });
          st.bot = S.box([2, 2, PT], [0, 0, -PT / 2], { c: '#c7ccd2', ...alu });
          // terminal posts on the plates
          S.tube([[-1, -0.6, GAP + PT / 2], [-1.4, -0.6, GAP + PT / 2], [-1.4, -0.6, GAP + 0.45]], { r: 0.025, c: '#b87333', metal: 0.9, rough: 0.3 });
          S.tube([[-1, -0.6, -PT / 2], [-1.4, -0.6, -PT / 2], [-1.4, -0.6, -0.5]], { r: 0.025, c: '#b87333', metal: 0.9, rough: 0.3 });
          { const P = []; for (const y of [-1, 1]) for (const z of [-PT, GAP + PT]) P.push([-1, y, z], [1, y, z]); for (const y of [-1, 1]) P.push([3.12, y, 0], [3.12, y, 0.6 * GAP]); P.push([-1.5, -0.6, GAP + 0.75], [-1.5, -0.6, -0.65]); frame(S, P, [0.9, -7.6, 2.7], [-0.92, 0.92, -0.8, 0.84]); }
          st.lblV = S.label('', [-1.4, -0.6, GAP + 0.5], { c: 'pos', align: 'middle' });
          S.label(tx`\(0\ \mathrm V\)`, [-1.4, -0.6, -0.5], { c: 'neg', align: 'middle', dy: 24 });
          st.slab = S.box([2, 1.96, 1], [0, 0, 0.5], { c: '#e9dcc0', opacity: 0.5, rough: 0.35, coat: 0.6 });
          st.slab.castShadow = false;
          st.lines = S.lines([], { c: 'c1', w: 1.7, opacity: 0.9 });
          st.beads = S.points([], { max: 800, r: 0.03, colours: [], radii: [] });
          st.hdl = S.handle([3, -1, 0.2], { c: 'hl', r: 0.075, plane: [[0, 1, 0], [0, -1, 0]], onDrag: (q) => {
            const ins = clamp(Math.round(((3 - q.x) / 2) * 100) / 100, 0, 1); ctx.set('ins', ins); return [3 - 2 * ins, -1, (st.c.t * GAP) / 2];
          } });
          st.hdl.castShadow = false;
          st.lblE = S.label(tx`\(\varepsilon_r\)`, [2, -1, 0.2], { c: 'ink', align: 'middle', to: [2, 0, 0.2] });
        },
        update(S) {
          const cc = st.c, g2 = slabGeometry(cc), x0 = 1 - 2 * cc.ins, h = cc.t * GAP;
          st.slab.scale.set(1, 1, h); st.slab.position.set(x0 + 1, 0, h / 2);
          st.lines.update(g2.segs);
          const pc = S.colour('pos'), nc = S.colour('neg');
          st.beads.update(g2.beads.map((b) => b.p), g2.beads.map((b) => (b.q > 0 ? pc : nc)), g2.beads.map((b) => b.r));
          if (!S.wrap.classList.contains('is-dragging')) st.hdl.at([3 - 2 * cc.ins, -1, h / 2]);
          st.lblV.set(null, tx`\(${fmt(cc.V, 1)}\ \mathrm V\)`);
          const xe = Math.max(1.25, x0 + 1.6); st.lblE.set([xe + 0.1, 0.4, GAP + 0.62], tx`\(\varepsilon_r=${fmt(cc.er, 1)}\)`).point(cc.ins < 0.96 ? [xe, 0.1, h] : [0.99, -0.99, h * 0.6]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const cc = st.c, f = L.fig(st.v3, { x: [-1.2, 3.2], y: [-0.3, GAP + 0.3], equal: true, axes: false, grid: false, maxH: 360 });
          f.rect(-1, -PT, 2, PT, { c: 'muted', fill: true, fo: 0.6 }); f.rect(-1, GAP, 2, PT, { c: 'muted', fill: true, fo: 0.6 });
          const x0 = 1 - 2 * cc.ins, h = cc.t * GAP;
          f.rect(x0, 0, 2, h, { c: 'c2', fill: true, fo: 0.25 });
          for (const s of slabGeometry(cc).segs) f.seg([s[0][0], s[0][2]], [s[1][0], s[1][2]], { c: 'c1', w: 1.1, op: 0.55 });
          f.handle(x0 + 2, h / 2, { c: 'hl', axis: 'x', bounds: [1, 3, -1, 2], label: T('slab', '誘電体'), onDrag: (x) => ctx.set('ins', clamp(Math.round(((3 - x) / 2) * 100) / 100, 0, 1)) });
          L.h('p', 'lab-cap', st.v3, T('A side section through the plates: field lines in one slice, the slab shaded.', '極板の側面の断面です。一つの断面の力線と、陰をつけた誘電体を示します。'));
        },
      });
    },
  };
  // field lines (density proportional to E, from a fixed scale) and the free and bound charges they start and end on
  function slabGeometry(c) {
    const Eref = CAP.V0 / c.deff, kap = 64 / (4 * Eref);
    const x0 = 1 - 2 * c.ins, h = c.t * GAP, segs = [], beads = [], inset = 0.07;
    const put = (n, xa, xb) => Array.from({ length: Math.max(0, n) }, (_, i) => [xa + inset + (xb - xa - 2 * inset) * HAL[i][0], -1 + inset + (2 - 2 * inset) * HAL[i][1]]);
    // beside the slab
    const aB = 2 * (x0 + 1), nB = Math.round(kap * c.E0 * aB);
    for (const [x, y] of put(nB, -1, x0)) { segs.push([[x, y, GAP], [x, y, 0]]); beads.push({ p: [x, y, GAP + 0.004], q: 1, r: 0.03 }, { p: [x, y, -0.004], q: -1, r: 0.03 }); }
    // over the slab
    const aA = 2 * (1 - x0), nA = Math.round(kap * c.Eg * aA), nS = Math.round(kap * c.Es * aA);
    put(nA, x0, 1).forEach(([x, y], i) => {
      beads.push({ p: [x, y, GAP + 0.004], q: 1, r: 0.03 }, { p: [x, y, -0.004], q: -1, r: 0.03 });
      if (h < GAP - 1e-6) segs.push([[x, y, GAP], [x, y, h]]);
      if (i < nS) segs.push([[x, y, h], [x, y, 0]]);
      else { beads.push({ p: [x, y, h - 0.03], q: -1, r: 0.022 }, { p: [x, y, 0.03], q: 1, r: 0.022 }); }
    });
    return { segs, beads, nA, nS, nB };
  }

  /* ================= 2. refraction of field lines at a boundary ================= */
  const X2 = [-2.7, 2.7], Y2 = [-1.85, 1.85], DIAL = [-2.05, 1.2], DR = 0.42;
  D['fim-refraction'] = {
    render(ctx, v) {
      const mode = Math.round(v.mode), cyl = mode === 1, e1 = v.e1, e2 = v.e2, th = v.th * DEG;
      const F = cyl ? (x, y) => cylF(e1, e2, th, x, y) : (x, y) => flatF(e1, e2, th, x, y);
      const Ef = cyl ? (x, y) => cylE(e1, e2, th, x, y) : (x, y) => flatE(e1, e2, th, x, y);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), cyl
        ? T(tx`A long dielectric rod (\(\varepsilon_2\), seen end on) in a uniform field in a medium \(\varepsilon_1\). Blue lines are lines of \(D\), drawn as level curves of a stream function so that their density is \(|D|\); thin lines are equipotentials. Inside the rod the field is exactly uniform. Turn the dial to change the direction of the applied field, and drag the gold point around the surface: at every point the lines obey the same refraction law as at a flat boundary.`, tx`一様な場の中に置いた長い誘電体の棒（\(\varepsilon_2\)、端から見た図）で、まわりの媒質は \(\varepsilon_1\) です。青い線は \(D\) の線で、密度が \(|D|\) になるように流れ関数の等高線として描いています。細い線は等電位線です。棒の中の場はちょうど一様になります。ダイヤルを回すと加える場の向きが変わります。金色の点を表面に沿ってドラッグしてください。どの点でも、力線は平らな境界と同じ屈折の法則に従います。`)
        : T(tx`Two dielectrics meet at a plane: \(\varepsilon_1\) above, \(\varepsilon_2\) below. Blue lines are lines of \(D\), drawn as level curves of a stream function so that their density is \(|D|\); thin lines are equipotentials. At the gold point the field is split into the part along the boundary, which is the same on both sides, and the part across it, which jumps so that \(D_n\) is the same. Turn the dial to change the angle of incidence.`, tx`二つの誘電体が平面で接しています。上が \(\varepsilon_1\)、下が \(\varepsilon_2\) です。青い線は \(D\) の線で、密度が \(|D|\) になるように流れ関数の等高線として描いています。細い線は等電位線です。金色の点では、場を境界に沿った成分と境界を横切る成分に分けています。沿った成分は両側で等しく、横切る成分は \(D_n\) が等しくなるように跳びます。ダイヤルを回すと入射角が変わります。`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The refraction law \(\tan\theta_2/\tan\theta_1=\varepsilon_2/\varepsilon_1\): the angle of the field from the normal in medium 2 against the angle in medium 1. The gold point is the case in the figure. Unlike light, there is no critical angle: every line crosses.`, tx`屈折の法則 \(\tan\theta_2/\tan\theta_1=\varepsilon_2/\varepsilon_1\) です。媒質 2 での法線からの場の角度を、媒質 1 での角度に対して描いています。金色の点が図の場合です。光と違って臨界角はなく、どの線も境界を越えます。`));
      const f = L.fig(c1, { x: X2, y: Y2, equal: true, axes: false, grid: false, maxH: 470 });
      const tint = (e) => 0.04 + (0.3 * (e - 1)) / 9;
      if (cyl) { f.rect(X2[0], Y2[0], X2[1] - X2[0], Y2[1] - Y2[0], { c: 'c4', fill: true, fo: tint(e1), nostroke: true, layer: 'under' }); f.circle(0, 0, 1, { c: 'plate', fill: 'plate', fo: 1, w: 0, layer: 'under' }); f.circle(0, 0, 1, { c: 'c4', fill: 'c4', fo: tint(e2), w: 0, layer: 'under' }); }
      else { f.rect(X2[0], 0, X2[1] - X2[0], Y2[1], { c: 'c4', fill: true, fo: tint(e1), nostroke: true, layer: 'under' }); f.rect(X2[0], Y2[0], X2[1] - X2[0], -Y2[0], { c: 'c4', fill: true, fo: tint(e2), nostroke: true, layer: 'under' }); }
      // D lines and equipotentials as level sets
      const nx = f.small ? 110 : 170, ny = Math.round((nx * (Y2[1] - Y2[0])) / (X2[1] - X2[0]));
      const dpsi = 0.42 * e1;
      let lo = Infinity, hi = -Infinity;
      for (const x of [X2[0], 0, X2[1]]) for (const y of [Y2[0], 0, Y2[1]]) { const p = F(x, y).psiD; lo = Math.min(lo, p); hi = Math.max(hi, p); }
      const levels = []; for (let k = Math.floor(lo / dpsi) - 2; k <= Math.ceil(hi / dpsi) + 2; k++) levels.push((k + 0.5) * dpsi);
      let vlo = Infinity, vhi = -Infinity;
      for (const x of [X2[0], X2[1]]) for (const y of [Y2[0], Y2[1]]) { const p = F(x, y).V; vlo = Math.min(vlo, p); vhi = Math.max(vhi, p); }
      const vlev = []; for (let k = Math.floor(vlo / 0.4); k <= Math.ceil(vhi / 0.4); k++) vlev.push(k * 0.4 + 0.2);
      f.line(contours((x, y) => F(x, y).V, X2[0], X2[1], Y2[0], Y2[1], nx, ny, vlev), { c: 'ink', w: 0.8, op: 0.35, layer: 'under' });
      f.line(contours((x, y) => F(x, y).psiD, X2[0], X2[1], Y2[0], Y2[1], nx, ny, levels), { c: 'c1', w: 1.7, op: 0.9, layer: 'under' });
      if (cyl) f.circle(0, 0, 1, { c: 'ink', w: 1.4 }); else f.seg([X2[0], 0], [X2[1], 0], { c: 'ink', w: 1.4 });
      f.text(X2[1], Y2[1], tx`\(\varepsilon_1=${fmt(e1, 1)}\)`, { anchor: 'end', dx: -6, dy: 16, layer: 'main' });
      if (cyl) f.text(0, -0.45, tx`\(\varepsilon_2=${fmt(e2, 1)}\)`, { anchor: 'middle', layer: 'main' });
      else f.text(X2[1], Y2[0], tx`\(\varepsilon_2=${fmt(e2, 1)}\)`, { anchor: 'end', dx: -6, dy: -8, layer: 'main' });
      // the probe point and the field on either side of it
      const pb = v.pb * DEG, P = cyl ? [Math.cos(pb), Math.sin(pb)] : [0.55, 0], n = cyl ? P : [0, 1];
      const eps = 1e-6, Eo = Ef(P[0] + eps * n[0], P[1] + eps * n[1]), Ei = Ef(P[0] - eps * n[0], P[1] - eps * n[1]);
      const ang = (E) => Math.atan2(Math.abs(E[0] * n[1] - E[1] * n[0]), Math.abs(E[0] * n[0] + E[1] * n[1]));
      const tho = ang(Eo), thi = ang(Ei), out = Eo[0] * n[0] + Eo[1] * n[1] > 0, s = 0.95;
      f.seg([P[0] - 0.9 * n[0], P[1] - 0.9 * n[1]], [P[0] + 0.9 * n[0], P[1] + 0.9 * n[1]], { c: 'muted', dash: '3 3', w: 1.2 });
      // each field split into its parts along the boundary and along the normal
      const tg = [-n[1], n[0]], comp = (A, w, c) => { const a = w[0] * tg[0] + w[1] * tg[1], K = [A[0] + a * tg[0], A[1] + a * tg[1]]; f.seg(A, K, { c, dash: '3 3', w: 1.3, op: 0.85 }); f.seg(K, [A[0] + w[0], A[1] + w[1]], { c, dash: '3 3', w: 1.3, op: 0.85 }); };
      if (out) { comp(P, [s * Eo[0], s * Eo[1]], 'c2'); comp([P[0] - s * Ei[0], P[1] - s * Ei[1]], [s * Ei[0], s * Ei[1]], 'c3'); }
      else { comp([P[0] - s * Eo[0], P[1] - s * Eo[1]], [s * Eo[0], s * Eo[1]], 'c2'); comp(P, [s * Ei[0], s * Ei[1]], 'c3'); }
      if (!cyl) f.dot(P[0], P[1], { c: 'hl', r: 3.5, layer: 'under' });
      if (out) { f.arrow(P, [P[0] + s * Eo[0], P[1] + s * Eo[1]], { c: 'c2', w: 2.6 }); f.arrow([P[0] - s * Ei[0], P[1] - s * Ei[1]], P, { c: 'c3', w: 2.6 }); }
      else { f.arrow([P[0] - s * Eo[0], P[1] - s * Eo[1]], P, { c: 'c2', w: 2.6 }); f.arrow(P, [P[0] + s * Ei[0], P[1] + s * Ei[1]], { c: 'c3', w: 2.6 }); }
      const tip = (E, sg) => [P[0] + sg * s * E[0], P[1] + sg * s * E[1]];
      const to = tip(Eo, out ? 1 : -1), ti = tip(Ei, out ? -1 : 1);
      f.text(to[0], to[1], tx`\(\mathbf E_1\)`, { c: 'c2', anchor: 'middle', dy: (to[1] > P[1] ? -6 : 16), layer: 'main' });
      f.text(ti[0], ti[1], tx`\(\mathbf E_2\)`, { c: 'c3', anchor: 'middle', dy: (ti[1] > P[1] ? -6 : 16), layer: 'main' });
      if (cyl) f.handle(P[0], P[1], { c: 'hl', r: 7, label: T('point on the surface', '表面上の点'), onDrag: (x, y) => { let a = Math.round(Math.atan2(y, x) / DEG / 5) * 5; if (a < 0) a += 360; if (a >= 360) a -= 360; ctx.set('pb', a); } });

      // the dial for the applied field
      const u = [Math.sin(th), -Math.cos(th)];
      f.circle(DIAL[0], DIAL[1], DR + 0.1, { c: 'plate', fill: 'plate', fo: 0.85, w: 1, layer: 'over' });
      f.arrow([DIAL[0] - DR * u[0], DIAL[1] - DR * u[1]], [DIAL[0] + DR * u[0], DIAL[1] + DR * u[1]], { c: 'ink', w: 2.4, layer: 'over' });
      f.text(DIAL[0], DIAL[1] - DR - 0.1, cyl ? tx`\(\mathbf E_0\)` : T('incident field', '入射する場'), { anchor: 'middle', dy: 14, small: true, layer: 'over' });
      f.handle(DIAL[0] - DR * u[0], DIAL[1] - DR * u[1], { c: 'hl', r: 7, label: T('direction of the field', '場の向き'), onDrag: (x, y) => ctx.set('th', clamp(Math.round(Math.atan2(DIAL[0] - x, y - DIAL[1]) / DEG), 0, 80)) });

      // the law
      const g = L.fig(c2, { x: [0, 90], y: [0, 90], aspect: 0.9, maxH: 360, xlabel: T(tx`\(\theta_1\) (°)`, tx`\(\theta_1\)（°）`), ylabel: tx`\(\theta_2\) (°)`, ticksX: [0, 30, 60, 90].map((a) => [a, String(a)]), ticksY: [0, 30, 60, 90].map((a) => [a, String(a)]) });
      g.line([[0, 0], [90, 90]], { c: 'muted', dash: '4 4', w: 1 });
      g.line(L.sample(0, 89.9, 200, (a) => [a, Math.atan((e2 / e1) * Math.tan(a * DEG)) / DEG]), { c: 'c1', w: 2.4 });
      const t1 = (cyl ? tho : th) / DEG, t2 = (cyl ? thi : Math.atan2(Math.sin(th), (e1 / e2) * Math.cos(th))) / DEG;
      g.dot(t1, t2, { c: 'hl', r: 5.5 });
      if (!cyl) g.handle(t1, t2, { c: 'hl', axis: 'x', bounds: [0, 80, 0, 90], label: T('angle of incidence', '入射角'), onDrag: (x) => ctx.set('th', clamp(Math.round(x), 0, 80)) });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`lines of \(D\)`, tx`\(D\) の線`) }, { c: 'ink', label: T('equipotentials', '等電位線') }, { c: 'c2', label: T(tx`\(\mathbf E\) in medium 1`, tx`媒質 1 の \(\mathbf E\)`) }, { c: 'c3', label: T(tx`\(\mathbf E\) in medium 2`, tx`媒質 2 の \(\mathbf E\)`) }]);
      const Eom = Math.hypot(...Eo), Eim = Math.hypot(...Ei), Eon = Eo[0] * n[0] + Eo[1] * n[1], Ein = Ei[0] * n[0] + Ei[1] * n[1];
      const ratio = Math.abs(Math.tan(thi) / Math.tan(tho));
      ctx.readout([
        { k: tx`\(\theta_1,\ \theta_2\)`, v: tx`\(${fmt(t1, 1)}^\circ,\ ${fmt(t2, 1)}^\circ\)`, tone: 'key' },
        { k: tx`\(\tan\theta_2/\tan\theta_1\)`, v: Number.isFinite(ratio) && tho > 1e-6 ? tx`\(${fmt(ratio, 4)}\)` : T('both normal', '両方とも法線方向'), tone: 'good' },
        { k: tx`\(\varepsilon_2/\varepsilon_1\)`, v: tx`\(${fmt(e2 / e1, 4)}\)` },
        { k: T(tx`\(|\mathbf E_2|/|\mathbf E_1|\), \(|\mathbf D_2|/|\mathbf D_1|\)`, tx`\(|\mathbf E_2|/|\mathbf E_1|\)、\(|\mathbf D_2|/|\mathbf D_1|\)`), v: tx`\(${fmt(Eim / Eom, 3)},\ ${fmt((e2 * Eim) / (e1 * Eom), 3)}\)` },
        { k: T(tx`\(D_n\) on each side`, tx`両側の \(D_n\)`), v: tx`\(${fmt(e1 * Eon, 4)},\ ${fmt(e2 * Ein, 4)}\)` },
        { k: T(tx`surface charge \(\sigma_b/\varepsilon_0E_0\)`, tx`表面電荷 \(\sigma_b/\varepsilon_0E_0\)`), v: tx`\(${fmt(Eon - Ein, 4)}\)` },
      ], cyl
        ? T(tx`Inside the rod \(E=\frac{2\varepsilon_1}{\varepsilon_1+\varepsilon_2}E_0=${fmt((2 * e1) / (e1 + e2), 4)}\,E_0\), uniform and parallel to the applied field. The bound surface charge is \(\sigma_b=2\varepsilon_0E_0\frac{\varepsilon_2-\varepsilon_1}{\varepsilon_2+\varepsilon_1}\cos\beta\), with \(\beta\) measured from the applied field.`, tx`棒の中では \(E=\frac{2\varepsilon_1}{\varepsilon_1+\varepsilon_2}E_0=${fmt((2 * e1) / (e1 + e2), 4)}\,E_0\) で、一様で加えた場に平行です。分極による表面電荷は \(\sigma_b=2\varepsilon_0E_0\frac{\varepsilon_2-\varepsilon_1}{\varepsilon_2+\varepsilon_1}\cos\beta\) で、\(\beta\) は加えた場から測った角度です。`)
        : T(tx`Fields in units of the incident \(E_1\). With no free charge on the boundary, \(E_t\) and \(D_n\) are continuous, so \(E_t/E_n\) scales by \(\varepsilon_2/\varepsilon_1\) across it. The surface charge is the bound charge of both media together.`, tx`場の単位は入射する \(E_1\) です。境界に自由電荷がなければ \(E_t\) と \(D_n\) は連続なので、境界を越えると \(E_t/E_n\) は \(\varepsilon_2/\varepsilon_1\) 倍になります。表面電荷は両方の媒質の分極電荷を合わせたものです。`));
    },
  };

  /* ================= 3. magnetization and the B-H loop ================= */
  const MATNAME = [['mild steel', '軟鋼'], ['silicon steel', 'ケイ素鋼'], ['magnet steel', '磁石鋼']];
  const RR = 1, rr = 0.3, CUT = PI / 2, NT = 54;
  const FLUX = [[0, 0], ...L.seq(6, (i) => [0.12, (i * TAU) / 6]), ...L.seq(12, (i) => [0.22, ((i + 0.5) * TAU) / 12])];
  const loopAt = (lp, ph) => { const N = lp.loop.length - 1, x = ((((ph % 360) + 360) % 360) / 360) * N, i = Math.min(N - 1, Math.floor(x)), t = x - i, a = lp.loop[i], b = lp.loop[i + 1]; return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]; };
  D['fim-hysteresis'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop();
      const p = MATS[Math.round(v.mat)], Hm = v.amp * p.Href, lp = jaLoop(p, Hm);
      st.lp = lp; st.p = p; st.phase = v.ph;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.ah = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const nm = MATNAME[Math.round(v.mat)];
      L.setText(st.cap1, T(tx`A Rowland ring: a ring of ${nm[0]}, mean radius 5 cm, wound with 200 turns of copper wire (fewer are drawn). The current \(I\) makes a field \(H=NI/2\pi R\) around the ring, the metal's domains line up with it, and the flux density inside is \(B=\mu_0(H+M)\). A quarter of the ring is cut away to show the flux (blue, one line for each step of \(B\), arrows along \(B\)); the model is the closed ring.`, tx`ローランドリングです。平均半径 5 cm の${nm[1]}の環に、銅線を 200 回巻いてあります（図では巻き数を減らして描いています）。電流 \(I\) は環に沿って \(H=NI/2\pi R\) の場をつくり、金属の磁区がそれにそろい、内部の磁束密度は \(B=\mu_0(H+M)\) になります。内部の磁束（青。\(B\) の一定の大きさごとに 1 本、矢印は \(B\) の向き）が見えるように環の 4 分の 1 を切り取ってありますが、モデルは閉じた環です。`));
      L.setText(st.cap2, T(tx`The \(B\)-\(H\) loop as the current swings between \(\pm I_{\max}\) (Jiles–Atherton model). The dashed curve is the first magnetization from the demagnetized state. Where the loop crosses \(H=0\) the ring keeps the remanence \(B_r\) with no current at all; it takes the reverse field \(H_c\), the coercivity, to bring \(B\) back to zero. Drag the gold point around the loop.`, tx`電流を \(\pm I_{\max}\) の間で振ったときの \(B\)-\(H\) ループです（ジャイルズ・アサートン模型）。破線は、消磁した状態からの初磁化曲線です。ループが \(H=0\) を横切るところでは、電流がまったくなくても環に残留磁束密度 \(B_r\) が残ります。\(B\) を 0 に戻すには、逆向きの場 \(H_c\)、すなわち保磁力が必要です。金色の点をループに沿ってドラッグしてください。`));

      // ---- the loop ----
      st.g2.replaceChildren();
      const kA = (h) => h / 1000, Bof = (h, m) => MU0 * (h + m);
      const Bm = Math.max(...lp.loop.map(([h, m]) => Math.abs(Bof(h, m)))), Bx = Math.max(0.05, Bm * 1.14), Hx = kA(Hm) * 1.1;
      const g = L.fig(st.g2, { x: [-Hx, Hx], y: [-Bx, Bx], aspect: 0.8, maxH: 400, xlabel: T(tx`\(H\) (kA/m)`, tx`\(H\)（kA/m）`), ylabel: tx`\(B\) (T)` });
      g.hline(0, { c: 'muted', w: 1 }); g.vline(0, { c: 'muted', w: 1 });
      g.line(lp.virgin.map(([h, m]) => [kA(h), Bof(h, m)]), { c: 'muted', w: 1.6, dash: '5 4' });
      g.line(lp.loop.map(([h, m]) => [kA(h), Bof(h, m)]), { c: 'c1', w: 2.6 });
      g.dot(0, lp.Br, { c: 'c2', r: 4.5, layer: 'main' }); g.dot(0, -lp.Br, { c: 'c2', r: 4.5, layer: 'main' });
      g.text(0, lp.Br, tx`\(B_r\)`, { c: 'c2', anchor: 'end', dx: -12, dy: -12, layer: 'main' });
      g.dot(-kA(lp.Hc), 0, { c: 'c3', r: 4.5, layer: 'main' }); g.dot(kA(lp.Hc), 0, { c: 'c3', r: 4.5, layer: 'main' });
      g.text(-kA(lp.Hc), 0, tx`\(-H_c\)`, { c: 'c3', anchor: 'end', dx: -5, dy: 15, layer: 'main' });
      const pick = (x, y) => { let best = 0, bd = Infinity; lp.loop.forEach(([h, m], i) => { const d = ((kA(h) - x) / Hx) ** 2 + ((Bof(h, m) - y) / Bx) ** 2; if (d < bd) { bd = d; best = i; } }); return Math.round((best / (lp.loop.length - 1)) * 360) % 360; };
      const P0 = loopAt(lp, v.ph);
      g.handle(kA(P0[0]), Bof(P0[0], P0[1]), { c: 'hl', label: T('state of the ring', '環の状態'), onDrag: (x, y) => ctx.set('ph', pick(x, y)) });
      const drawPhase = (ph) => { g.clear('over'); const q = loopAt(lp, ph); g.dot(kA(q[0]), Bof(q[0], q[1]), { c: 'hl', r: 6, layer: 'over' }); };
      st.apply = (ph) => { st.phase = ph; if (st.S && !st.flat) st.upd(st.S); };
      st.anim = L.animator(st.ah, (dt, t, lab) => {
        const u = Math.min(1, t / 7), ph = v.ph + 360 * u; drawPhase(ph); st.apply(ph);
        const q = loopAt(lp, ph); L.setText(lab, tx`\(H=${(q[0] / 1000).toFixed(2)}\ \mathrm{kA/m}\)`); return u < 1;
      }, { autoplay: false, once: true, initialT: 99, playLabel: T('Run one cycle', '1 周期まわす') });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`hysteresis loop, and the flux \(B\)`, tx`ヒステリシスループと磁束 \(B\)`) }, { c: 'muted', dash: true, label: T('first magnetization', '初磁化曲線') }, { c: 'c2', kind: 'dot', label: T(tx`remanence \(B_r\)`, tx`残留磁束密度 \(B_r\)`) }, { c: 'c3', kind: 'dot', label: T(tx`coercivity \(H_c\)`, tx`保磁力 \(H_c\)`) }]);
      const H = P0[0], Bnow = Bof(P0[0], P0[1]);
      ctx.readout([
        { k: T(tx`field \(H\), current \(I\)`, tx`場 \(H\)、電流 \(I\)`), v: tx`\(${fmt(H / 1000, 3)}\ \mathrm{kA/m},\ ${fmt(currentFor(H), 3)}\ \mathrm A\)` },
        { k: T(tx`magnetization \(M\), flux density \(B\)`, tx`磁化 \(M\)、磁束密度 \(B\)`), v: tx`\(${fmt(P0[1] / 1e6, 3)}\ \mathrm{MA/m},\ ${fmt(Bnow, 3)}\ \mathrm T\)`, tone: 'key' },
        { k: T(tx`remanence \(B_r\), coercivity \(H_c\)`, tx`残留磁束密度 \(B_r\)、保磁力 \(H_c\)`), v: tx`\(${fmt(lp.Br, 3)}\ \mathrm T,\ ${fmt(lp.Hc, 0)}\ \mathrm{A/m}\)` },
        { k: T(tx`loss per cycle \(\oint H\,dB\)`, tx`1 周期あたりの損失 \(\oint H\,dB\)`), v: tx`\(${sci(lp.area, 3)}\ \mathrm{J/m^3}\)` },
        { k: T(tx`relative permeability \(B/\mu_0H\)`, tx`比透磁率 \(B/\mu_0H\)`), v: Math.abs(H) > 1e-6 * Hm ? tx`\(${sci(Bnow / (MU0 * H), 3)}\)` : tx`\(\infty\)` },
      ], T(tx`The loop's area is the energy turned to heat in each cubic meter of ${nm[0]} on every cycle; at 50 Hz multiply by 50 for watts per cubic meter. Soft materials (mild and silicon steel) have narrow loops and make transformer cores; a hard material with a wide loop keeps its magnetization and makes a permanent magnet.`, tx`ループの面積は、1 周期ごとに${nm[1]} 1 立方メートルあたりで熱に変わるエネルギーです。50 Hz なら 50 倍すると立方メートルあたりのワット数になります。軟鋼やケイ素鋼のような軟らかい材料はループが細く、変圧器の鉄心になります。ループの広い硬い材料は磁化を保ち、永久磁石になります。`));

      // ---- the scene ----
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 520, camera: [2.5, -3.4, 2.9], target: [0, 0, -0.05], fov: 30,
        label: T('3D view of a steel ring wound with copper wire, cut away to show the magnetic flux inside. Drag to turn the view.', '銅線を巻いた鋼の環の 3D 表示。内部の磁束が見えるように切り取ってあります。ドラッグで視点が回ります。'),
        init(S) {
          st.flat = false; st.S = S;
          const THREE = S.THREE;
          S.surface((u, w) => [(RR + rr * Math.cos(w)) * Math.cos(u), (RR + rr * Math.cos(w)) * Math.sin(u), rr * Math.sin(w)], { u: [CUT, TAU], v: [0, TAU], nu: 150, nv: 40, c: '#5d6168', metal: 0.75, rough: 0.42, coat: 0.15 });
          const face = { c: '#9aa0a8', metal: 0.9, rough: 0.28, opacity: 1, coat: 0.2 };
          S.disc([RR * Math.cos(CUT), RR * Math.sin(CUT), 0], [Math.sin(CUT), -Math.cos(CUT), 0], rr, face);
          S.disc([RR, 0, 0], [0, 1, 0], rr, face);
          const rw = rr + 0.028, u0 = CUT + 0.1, u1 = TAU - 0.1;
          S.tube((t) => { const u = u0 + (u1 - u0) * t, w = NT * TAU * t; return [(RR + rw * Math.cos(w)) * Math.cos(u), (RR + rw * Math.cos(w)) * Math.sin(u), rw * Math.sin(w)]; }, { n: NT * 26, r: 0.017, c: '#b87333', metal: 0.92, rough: 0.28 });
          st.flux = FLUX.map(([rho, a]) => S.tube((t) => { const u = -0.12 + (CUT + 0.24) * t; return [(RR + rho * Math.cos(a)) * Math.cos(u), (RR + rho * Math.cos(a)) * Math.sin(u), rho * Math.sin(a)]; }, { n: 50, r: 0.011, c: 'c1' }));
          const cg = new THREE.ConeGeometry(0.03, 0.085, 16), cm = S.mat('c1', { rough: 0.3 });
          st.cones = FLUX.map(([rho, a]) => { const m = new THREE.Mesh(cg, cm), u = CUT / 2; m.position.set((RR + rho * Math.cos(a)) * Math.cos(u), (RR + rho * Math.cos(a)) * Math.sin(u), rho * Math.sin(a)); S.add(m); return m; });
          { const P = [], q = rr + 0.05; for (let i = 0; i < 28; i++) for (let j = 0; j < 8; j++) { const u = (i / 28) * TAU, w = (j / 8) * TAU; P.push([(RR + q * Math.cos(w)) * Math.cos(u), (RR + q * Math.cos(w)) * Math.sin(u), q * Math.sin(w)]); } frame(S, P, [2.5, -3.4, 2.9], [-0.92, 0.92, -0.78, 0.68]); }
          st.lblB = S.label('', spot(S, 0.6, 0.64), { c: 'c1', align: 'middle', dy: 8, to: [RR * Math.cos(CUT * 0.62), RR * Math.sin(CUT * 0.62), 0.05] });
          const iu = 2.5; st.lblI = S.label('', spot(S, -0.55, 0.86), { c: 'c2', align: 'middle', dy: 8, to: [(RR + rr * 0.3) * Math.cos(iu), (RR + rr * 0.3) * Math.sin(iu), rr + 0.03] });
          st.upd = (S2) => {
            const q = loopAt(st.lp, st.phase), B = MU0 * (q[0] + q[1]), Bref = MU0 * (st.p.Ms + st.p.Href * 3), k = Math.round((FLUX.length * Math.abs(B)) / Bref);
            const tdir = new THREE.Vector3(-Math.sin(CUT / 2), Math.cos(CUT / 2), 0).multiplyScalar(B >= 0 ? 1 : -1);
            st.flux.forEach((m, i) => { m.visible = i < k; });
            st.cones.forEach((m, i) => { m.visible = i < k; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tdir); });
            st.lblB.set(null, tx`\(B=${fmt(B, 2)}\ \mathrm T\)`); st.lblI.set(null, tx`\(I=${fmt(currentFor(q[0]), 2)}\ \mathrm A\)`);
            S2.invalidate();
          };
        },
        update(S) { st.upd(S); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const q = loopAt(st.lp, st.phase), B = MU0 * (q[0] + q[1]), f = L.fig(st.v3, { x: [-1.5, 1.5], y: [-1.5, 1.5], equal: true, axes: false, grid: false, maxH: 380 });
          f.circle(0, 0, RR + rr, { c: 'muted', fill: true, fo: 0.35 }); f.circle(0, 0, RR - rr, { c: 'plate', fill: 'plate', fo: 1 });
          const k = Math.round((7 * Math.abs(B)) / (MU0 * (st.p.Ms + st.p.Href * 3)));
          for (let i = 0; i < k; i++) { const r0 = RR - rr * 0.8 + (1.6 * rr * (i + 0.5)) / 7; f.circle(0, 0, r0, { c: 'c1', w: 1.4 }); f.arrow([r0, 0], [r0, (B >= 0 ? 1 : -1) * 0.12], { c: 'c1', w: 1.4 }); }
          f.text(0, 0, `B = ${fmt(B, 2)} T`, { anchor: 'middle' });
          L.h('p', 'lab-cap', st.v3, T('The ring seen from above, with circles of flux inside the metal.', '上から見た環と、金属の中の磁束の円です。'));
        },
      });
    },
  };
})();
