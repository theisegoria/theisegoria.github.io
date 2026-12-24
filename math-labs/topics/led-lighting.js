'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * One mid-power blue LED chip under a phosphor.
   * Recombination in the chip follows the ABC model: carriers are lost through defects (A n), make light (B n^2) or are lost
   * to the Auger process (C n^3). With x = n / n_peak and q = sqrt(AC)/B the internal quantum efficiency is
   * 1 / (1 + q (x + 1/x)), highest at x = 1, and the current is I = I_pk x (q + x + q x^2) / (1 + 2q).
   * Forward voltage: V = 2.55 + 0.052 ln(1 + I / 0.1 mA) + 0.5 ohm I - 2 mV per kelvin above 25 C.
   * White light: a blue line at 452 nm plus phosphor bands; each phosphor photon costs one blue photon (quantum yield 0.9),
   * so conversion loses the energy difference. Colour from CIE 1931 matching functions (Wyman-Sloan-Shirley fit) and
   * McCamy's formula. Luminous efficacy of radiation = 683 * integral(S ybar) / integral(S).
   * Driver: full-wave rectifier, storage capacitor, and either a series resistor or a constant-power converter.
   * Heat: T_j = T_a + P_heat (R_sink + R_inner); life halves for every 12 K (LED) or 10 K (capacitor).
   */
  const Q = 1 / 18, IPK = 0.02, VPH = 1239.84 / 452;                               // q, peak-efficiency current (A), photon energy of 452 nm in eV
  const iOfX = (x) => (IPK * x * (Q + x + Q * x * x)) / (1 + 2 * Q);
  function xOfI(I) { let a = 0, b = 50; for (let k = 0; k < 70; k++) { const m = (a + b) / 2; if (iOfX(m) < I) a = m; else b = m; } return (a + b) / 2; }
  const iqe = (I) => { const x = xOfI(I); return x <= 0 ? 0 : 1 / (1 + Q * (x + 1 / x)); };
  const vf = (I, Tj = 25) => 2.55 + 0.052 * Math.log(1 + I / 1e-4) + 0.5 * I - 0.002 * (Tj - 25);
  const wpe = (I, Tj = 25) => (iqe(I) * 0.88 * VPH * (1 - 0.0015 * (Tj - 25))) / vf(I, Tj);       // blue light out per electrical watt in
  const G = (l, mu, s1, s2 = s1) => Math.exp(-0.5 * ((l - mu) / (l < mu ? s1 : s2)) ** 2);
  const xbar = (l) => 1.056 * G(l, 599.8, 37.9, 31.0) + 0.362 * G(l, 442.0, 16.0, 26.7) - 0.065 * G(l, 501.1, 20.4, 26.2);
  const ybar = (l) => 0.821 * G(l, 568.8, 46.9, 40.5) + 0.286 * G(l, 530.9, 16.3, 31.1);
  const zbar = (l) => 1.217 * G(l, 437.0, 11.8, 36.0) + 0.681 * G(l, 459.0, 26.0, 13.8);
  const blueLeak = (w) => 1.6 * (1 - w) + 0.35;
  const phos = (l, w) => (1 - w) * G(l, 555, 50) + w * G(l, 615, 48);
  const spec = (l, w) => blueLeak(w) * G(l, 452, 10) + phos(l, w);
  function white(w) {
    let X = 0, Y = 0, Z = 0, S = 0, cost = 0; for (let l = 380; l <= 780; l += 1) { const s = spec(l, w), p = phos(l, w); X += s * xbar(l); Y += s * ybar(l); Z += s * zbar(l); S += s; cost += blueLeak(w) * G(l, 452, 10) + (p * (l / 452)) / 0.9; }
    const x = X / (X + Y + Z), y = Y / (X + Y + Z), n = (x - 0.332) / (0.1858 - y);
    return { x, y, cct: 449 * n ** 3 + 3525 * n ** 2 + 6823.3 * n + 5520.33, ler: (683 * Y) / S, conv: S / cost };
  }
  const efficacy = (I, Tj, w) => { const q = white(w); return wpe(I, Tj) * q.conv * q.ler; };
  // driver simulation over the mains cycle; returns one settled half-cycle
  const MAINS = [{ v: 230, f: 50 }, { v: 120, f: 60 }];
  function driver(m, C, P, type) {
    const { v, f } = MAINS[m], vpk = v * Math.SQRT2, w = TAU * f, N = 2000, dt = 1 / (2 * f) / N, Vs = 0.62 * vpk, R = ((0.93 * vpk - Vs) * Vs) / P; let vc = vpk; const out = [];
    for (let h = 0; h < 4; h++) for (let k = 0; k < N; k++) {
      const t = k * dt, vin = vpk * Math.abs(Math.sin(w * t)), dvin = vpk * w * Math.cos(w * t) * Math.sign(Math.sin(w * t) || 1);
      let il, light; if (type === 0) { il = Math.max(0, (vc - Vs) / R); light = (il * Vs) / P; } else { const on = vc > 0.35 * vpk; il = on ? P / 0.9 / vc : 0; light = on ? 1 : 0; }
      let isrc = 0; if (vin >= vc) { vc = vin; isrc = Math.max(0, C * dvin + il); } else vc = Math.max(0, vc - (il / C) * dt);
      if (h === 3) out.push([t, vin, vc, light, isrc]);
    }
    let lmax = 0, lmin = Infinity, lsum = 0, vmin = Infinity, pin = 0, i2 = 0; for (const o of out) { lmax = Math.max(lmax, o[3]); lmin = Math.min(lmin, o[3]); lsum += o[3]; vmin = Math.min(vmin, o[2]); pin += o[1] * o[4]; i2 += o[4] * o[4]; }
    pin /= N; const irms = Math.sqrt(i2 / N);
    return { out, vpk, flicker: lmax + lmin > 0 ? (100 * (lmax - lmin)) / (lmax + lmin) : 0, mean: lsum / N, ripple: vpk - vmin, pin, irms, pf: irms > 0 ? pin / (v * irms) : 0, f2: 2 * f };
  }
  // heat and life
  const RIN = 1.8, HEATFRAC = 0.65;
  function thermal(P, Rsa, Ta) { const heat = P * HEATFRAC, ts = Ta + heat * Rsa, tb = ts + heat * 1.0, tj = tb + heat * 0.8; return { heat, ts, tb, tj, tcap: ts - 5, lifeLed: 50000 * 2 ** ((85 - tj) / 12), lifeCap: 5000 * 2 ** ((105 - (ts - 5)) / 10), out: 1 - 0.002 * (tj - 25) }; }
  const M = { Q, IPK, VPH, iOfX, xOfI, iqe, vf, wpe, xbar, ybar, zbar, spec, phos, blueLeak, white, efficacy, MAINS, driver, thermal, RIN, HEATFRAC };
  (window.LabModels = window.LabModels || {})['led-lighting'] = M;

  /* ---------------- geometry workshop: creased normals, rounded boxes, turned and lofted parts, one mesh per material ---------------- */
  // U is the size of a small detail in the units used: 1 for units of 10 mm or so, 10 when the parts are given in millimeters
  function shop(S, root, U = 1) {
    const TH = S.THREE, bins = new Map(), D2 = PI / 180;
    // normals averaged only across edges flatter than `deg`, so rounds are smooth and corners stay crisp
    const crease = (geo, deg = 35) => {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position.array, n = p.length / 3, F = new Float32Array(n), A = new Float32Array(n / 3), out = new Float32Array(n * 3), at = new Map(), keys = new Array(n), c = Math.cos(deg * D2), q = 2e4 / U;
      for (let i = 0; i < n; i += 3) {
        const a = 3 * i, ux = p[a + 3] - p[a], uy = p[a + 4] - p[a + 1], uz = p[a + 5] - p[a + 2], vx = p[a + 6] - p[a], vy = p[a + 7] - p[a + 1], vz = p[a + 8] - p[a + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; A[i / 3] = l; F[i] = x / l; F[i + 1] = y / l; F[i + 2] = z / l;
      }
      for (let i = 0; i < n; i++) { const k = keys[i] = `${Math.round(p[3 * i] * q)},${Math.round(p[3 * i + 1] * q)},${Math.round(p[3 * i + 2] * q)}`, h = at.get(k); if (h) h.push(i - (i % 3)); else at.set(k, [i - (i % 3)]); }
      for (let i = 0; i < n; i++) { const f = i - (i % 3); let x = 0, y = 0, z = 0; for (const j of at.get(keys[i])) if (F[j] * F[f] + F[j + 1] * F[f + 1] + F[j + 2] * F[f + 2] > c) { const w = A[j / 3]; x += w * F[j]; y += w * F[j + 1]; z += w * F[j + 2]; } const l = Math.hypot(x, y, z) || 1; out[3 * i] = x / l; out[3 * i + 1] = y / l; out[3 * i + 2] = z / l; }
      g.setAttribute('normal', new TH.BufferAttribute(out, 3)); return g;
    };
    // outline of a w x h rectangle with corner radius r, centered at (x, y); hole and bore cut openings
    const path = (P, w, h, r, x = 0, y = 0) => { const a = w / 2, b = h / 2; r = Math.max(1e-4, Math.min(r, a, b)); P.moveTo(x - a + r, y - b); P.lineTo(x + a - r, y - b); P.absarc(x + a - r, y - b + r, r, -PI / 2, 0); P.lineTo(x + a, y + b - r); P.absarc(x + a - r, y + b - r, r, 0, PI / 2); P.lineTo(x - a + r, y + b); P.absarc(x - a + r, y + b - r, r, PI / 2, PI); P.lineTo(x - a, y - b + r); P.absarc(x - a + r, y - b + r, r, PI, 1.5 * PI); return P; };
    const rr = (w, h, r = 0.05 * U, x = 0, y = 0) => path(new TH.Shape(), w, h, r, x, y);
    const poly = (pts) => new TH.Shape(pts.map((p) => new TH.Vector2(p[0], p[1])));
    const hole = (sh, w, h, r = 0.05 * U, x = 0, y = 0) => { sh.holes.push(path(new TH.Path(), w, h, r, x, y)); return sh; };
    const bore = (sh, r, x = 0, y = 0) => { const p = new TH.Path(); p.absarc(x, y, r, 0, TAU, true); sh.holes.push(p); return sh; };
    // a flat shape given thickness along z, from 0 to t, with a small rounded edge
    const slab = (sh, t, bev = 0.008 * U, seg = 10) => { const b = Math.min(bev, t * 0.45); const g = new TH.ExtrudeGeometry(sh, { depth: t - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: seg }); g.translate(0, 0, b); return crease(g); };
    // a box w (x) by d (y) by h (z), centered, with rounded upright edges and softened rims
    const rbox = (w, d, h, r = 0.03 * U, bev = 0.01 * U, seg = 6) => { const g = slab(rr(w, d, r), h, bev, seg); g.translate(0, 0, -h / 2); return g; };
    // a turned part about the z axis from a [radius, z] profile
    const turn = (pts, seg = 64, deg = 35) => crease(new TH.LatheGeometry(pts.map(([r, z]) => new TH.Vector2(Math.max(r, 1e-5), z)), seg).rotateX(PI / 2), deg);
    const rod = (r, h, seg = 32, ch = Math.min(0.012 * U, r * 0.2)) => turn([[0, -h / 2], [r - ch, -h / 2], [r, -h / 2 + ch], [r, h / 2 - ch], [r - ch, h / 2], [0, h / 2]], seg);
    const tube = (r1, r0, h, seg = 48, ch = 0.006 * U) => turn([[r0, -h / 2], [r1 - ch, -h / 2], [r1, -h / 2 + ch], [r1, h / 2 - ch], [r1 - ch, h / 2], [r0, h / 2], [r0, -h / 2]], seg);
    const wire = (pts, r = 0.02 * U, o = {}) => new TH.TubeGeometry(new TH.CatmullRomCurve3(pts.map((p) => new TH.Vector3(...p)), !!o.closed, 'centripetal'), o.n ?? pts.length * 10, r, o.k ?? 8, !!o.closed);
    // a skin over a stack of closed rings with equal numbers of points, ends closed
    const loft = (rings, deg = 35, caps = true) => { const m = rings[0].length, pos = [], tri = (...q) => q.forEach((p) => pos.push(...p)); for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < m; j++) { const a = rings[i][j], b = rings[i][(j + 1) % m], c = rings[i + 1][j], d = rings[i + 1][(j + 1) % m]; tri(a, b, c, c, b, d); } if (caps) for (const [r, s] of [[rings[0], 1], [rings.at(-1), 0]]) { const c = [0, 1, 2].map((k) => r.reduce((t, p) => t + p[k], 0) / m); for (let j = 0; j < m; j++) { const a = r[j], b = r[(j + 1) % m]; s ? tri(b, a, c) : tri(a, b, c); } } const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(pos), 3)); return crease(g, deg); };
    // collect geometry by parent and material; done() makes one mesh of each
    const put = (mat, geo, at = [0, 0, 0], rot, par = root) => {
      const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (rot) g.applyMatrix4(new TH.Matrix4().makeRotationFromEuler(new TH.Euler(...rot))); g.translate(...at);
      while (par !== root && par.userData.still) { par.updateMatrix(); g.applyMatrix4(par.matrix); par = par.parent; }                       // parts of a group that never moves join the rest
      let m = bins.get(par); if (!m) bins.set(par, (m = new Map())); if (!m.has(mat)) m.set(mat, []); m.get(mat).push(g); return g;
    };
    // a turned part with the wedge from angle a0 to a1 missing and its two cut faces closed; angles run from -y towards +x
    const sector = (pts, mat, capM, a0, a1, o = {}) => {
      const cl = [...pts, pts[0]], par = o.par ?? root, at = o.at ?? [0, 0, 0]; put(mat, crease(new TH.LatheGeometry(cl.map(([r, z]) => new TH.Vector2(Math.max(r, 1e-4), z)), o.seg ?? 72, a1, TAU - (a1 - a0)).rotateX(PI / 2), o.deg ?? 30), at, undefined, par);
      for (const a of [a0, a1]) { const g = new TH.ShapeGeometry(poly(pts)); g.applyMatrix4(new TH.Matrix4().makeBasis(new TH.Vector3(Math.sin(a), -Math.cos(a), 0), new TH.Vector3(0, 0, 1), new TH.Vector3(-Math.cos(a), -Math.sin(a), 0))); put(capM, g, at, undefined, par); }
    };
    // a smooth curve through [x, y] points, as n + 1 points
    const curve = (pts, n = 48) => new TH.CatmullRomCurve3(pts.map(([x, y]) => new TH.Vector3(x, y, 0)), false, 'centripetal').getPoints(n).map((p) => [p.x, p.y]);
    const done = () => {
      const made = []; for (const [par, m] of bins) for (const [mat, list] of m) {
        const n = list.reduce((s, g) => s + g.attributes.position.count, 0), geo = new TH.BufferGeometry();
        for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * w); let o = 0; for (const g of list) { if (g.attributes[k]) a.set(g.attributes[k].array, o); o += g.attributes.position.count * w; } geo.setAttribute(k, new TH.BufferAttribute(a, w)); }
        const mesh = new TH.Mesh(geo, mat); mesh.castShadow = (mat.opacity ?? 1) >= 0.6 && !(mat.transmission > 0.5); mesh.receiveShadow = true; par.add(mesh); made.push(mesh);
      }
      bins.clear(); return made;
    };
    return { TH, crease, rr, poly, hole, bore, slab, rbox, turn, rod, tube, wire, loft, sector, curve, put, done };
  }
  // names of parts inside a case go away while the case is between them and the eye: items are [label, point], boxes [x0, y0, z0, x1, y1, z1]
  function veil(S, items, boxes) {
    const TH = S.THREE, B = boxes.map((b) => new TH.Box3(new TH.Vector3(b[0], b[1], b[2]), new TH.Vector3(b[3], b[4], b[5]))), ray = new TH.Ray(), hit = new TH.Vector3();
    const go = () => { for (const [it, p] of items) { ray.origin.set(...p); ray.direction.copy(S.camera.position).sub(ray.origin).normalize(); it.show(!B.some((b) => ray.intersectBox(b, hit))); } };
    S.controls.addEventListener('change', go); go();
  }
  // y-axis caption set above the frame, so that no curve can run through it
  const PAD = (o = {}) => ({ l: 46, r: 14, t: 32, b: 44, ...o });
  const yTitle = (f, s) => { const t = f.text(f.x[0], f.y[1], s, { anchor: 'start', dx: 0, dy: -11, layer: 'over', c: 'muted' }); if (t.tagName === 'text') t.setAttribute('class', 'lab-axlabel lab-ylabel'); return t; };
  /* ================= 1. from current to white light ================= */
  D['led-efficacy'] = {
    render(ctx, v) {
      const I = 10 ** v.li / 1000, Tj = v.tj, w = v.w / 100, q = white(w), eff = efficacy(I, Tj, w), V = vf(I, Tj), li = Math.log10;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`How much of the electricity one LED chip turns into light, against the current through it. Too little current and most electrons are lost at defects; too much and they are lost by knocking into each other (droop), so the chip is at its best at a small current and is usually run well above it, because more current still gives more light. The dashed curve is the same chip at 25 °C. Drag the gold point.`, tx`LED チップ 1 個が電気のうちどれだけを光に変えるかを、流す電流に対して描いています。電流が少なすぎると電子の多くが欠陥で失われ、多すぎると電子どうしの衝突で失われます（ドループ）。そのためチップは小さな電流で最も効率が良くなりますが、電流を増やせば光は増えるので、普通はそれよりずっと大きな電流で使います。破線は 25 °C のときの同じチップです。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [0, 3], y: [0, 230], aspect: 0.82, maxH: 370, xlabel: T('current (mA)', '電流（mA）'), ticksX: [[0, '1'], [li(3), '3'], [1, '10'], [li(30), '30'], [2, '100'], [li(300), '300'], [3, '1000']], pad: PAD({ r: 22 }) }); yTitle(a, T('white light (lumens per watt)', '白色光（1 W あたりのルーメン）'));
      a.line(L.sample(0, 3, 160, (x) => efficacy(10 ** x / 1000, 25, w)), { c: 'muted', w: 1.6, dash: '5 4' });
      a.line(L.sample(0, 3, 160, (x) => efficacy(10 ** x / 1000, Tj, w)), { c: 'c1', w: 2.8 });
      a.area(L.sample(0, 3, 160, (x) => efficacy(10 ** x / 1000, Tj, w)), { c: 'c1', fo: 0.12, base: 0 }); a.vline(li(IPK * 1000), { c: 'c3', dash: '3 4', w: 1.6 }); a.text(li(IPK * 1000), 0, T('peak of the internal efficiency', '内部効率が最大'), { small: true, c: 'c3', dy: -12 });
      a.handle(v.li, eff, { c: 'hl', axis: 'x', bounds: [0, 3, 0, 230], label: T('current', '電流'), onDrag: (x) => ctx.set('li', clamp(Math.round(x * 50) / 50, 0, 3)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The light itself, in its own colors. The chip emits only blue; a phosphor coating absorbs part of it and re-emits it as a broad band of longer wavelengths, and the mixture looks white. More red phosphor gives a warmer white but turns more blue photons into lower-energy ones, and puts light where the eye (dashed) is less sensitive.`, tx`光そのものを、その色で描いています。チップが出すのは青だけです。蛍光体の層がその一部を吸収して、より長い波長の広い帯として出し直し、混ざった光が白く見えます。赤い蛍光体を増やすと暖かい白になりますが、より多くの青い光子をエネルギーの低い光子に変えることになり、目（破線）の感度が低いところに光が回ります。`));
      const b = L.fig(c2, { x: [400, 720], y: [0, 2.1], aspect: 0.82, maxH: 370, xlabel: T('wavelength (nm)', '波長（nm）'), pad: PAD({ l: 34 }) }); yTitle(b, T('power at each wavelength', '各波長のパワー'));
      { const pts = L.seq(129, (i) => 400 + i * 2.5), id = `led${(ctx.state.gid = (ctx.state.gid ?? 0) + 1)}`, NS = 'http://www.w3.org/2000/svg', gr = document.createElementNS(NS, 'linearGradient'); gr.setAttribute('id', id); gr.setAttribute('gradientUnits', 'userSpaceOnUse'); gr.setAttribute('x1', b.X(400)); gr.setAttribute('x2', b.X(720));
        for (const l of pts) { const X = xbar(l), Y = ybar(l), Z = zbar(l), lin = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z], k = lin.map((q) => Math.max(0, q)), m = Math.max(...k, 0.12), c = k.map((q) => Math.round(255 * clamp(q / m, 0, 1) ** (1 / 2.2) * clamp(0.55 + 0.45 * Math.min(1, (l - 395) / 40, (725 - l) / 60), 0, 1))), s = document.createElementNS(NS, 'stop'); s.setAttribute('offset', ((l - 400) / 320).toFixed(4)); s.setAttribute('stop-color', `rgb(${c})`); gr.append(s); }
        b.svg.querySelector('defs').append(gr); const e = b.area(pts.map((l) => [l, spec(l, w)]), { c: 'c1', fo: 0.85, base: 0 }); e.style.fill = `url(#${id})`; b.line(L.sample(400, 720, 200, (l) => phos(l, w)), { c: 'muted', w: 1.6, dash: '2 3' }); b.text(b.small && b.pw < 350 ? 640 : 600, phos(600, w), T('from the phosphor', '蛍光体から'), { small: true, dy: b.pw < 350 ? -20 : -14 }); b.text(452, spec(452, w), T('from the chip', 'チップから'), { small: true, anchor: 'start', dx: b.pw < 350 ? 6 : 14, dy: b.pw < 350 ? -8 : 8 }); }
      b.line(L.sample(400, 720, 240, (l) => spec(l, w)), { c: 'ink', w: 2.2 }); b.line(L.sample(400, 720, 200, (l) => ybar(l)), { c: 'c4', w: 2, dash: '6 4' });
      L.legend(ctx.host, [{ c: 'c1', label: T('this chip', 'このチップ') }, { c: 'muted', dash: true, label: T('the same chip at 25 °C', '25 °C の同じチップ') }, { c: 'c4', dash: true, label: T('sensitivity of the eye (largest = 1)', '目の感度（最大 = 1）') }]);
      ctx.readout([
        { k: T('voltage, power in', '電圧、入力電力'), v: tx`\(${fmt(V, 2)}\ \mathrm{V},\ ${fmt(V * I * 1000, 0)}\ \mathrm{mW}\)` },
        { k: T('electrons that make a photon', '光子を生む電子の割合'), v: tx`\(${fmt(100 * iqe(I), 0)}\,\%\)` },
        { k: T('blue light per electrical watt', '電力 1 W あたりの青い光'), v: tx`\(${fmt(100 * wpe(I, Tj), 0)}\,\%\)` },
        { k: T('kept through the phosphor; lumens per watt of light', '蛍光体を通って残る割合、光 1 W あたりのルーメン'), v: tx`\(${fmt(100 * q.conv, 0)}\,\%,\ ${fmt(q.ler, 0)}\ \mathrm{lm/W}\)` },
        { k: T('white light, color temperature', '白色光、色温度'), v: tx`\(${fmt(eff, 0)}\ \mathrm{lm/W},\ ${fmt(eff * V * I, 1)}\ \mathrm{lm},\ ${fmt(Math.round(q.cct / 50) * 50, 0)}\ \mathrm{K}\)`, tone: 'key' },
      ], T('An incandescent lamp gives about 15 lumens per watt and a compact fluorescent about 60. The best possible white light, with no losses at all, would give roughly 300 to 350.', '白熱電球は 1 W あたり約 15 ルーメン、電球形蛍光灯は約 60 ルーメンです。損失がまったくない理想的な白色光なら、およそ 300 から 350 ルーメンになります。'));
    },
  };

  /* ================= 2. the driver: from mains to steady light ================= */
  D['led-driver'] = {
    render(ctx, v) {
      const C = v.c * 1e-6, d = driver(v.mains, C, v.p, v.drv), m = MAINS[v.mains], ms = (t) => t * 1000;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`One half-cycle of the mains, \(${fmt(1000 / d.f2, 1)}\) ms. A bridge of four diodes flips the negative half so the voltage (gray) is always positive, and a capacitor (blue) is topped up at each peak and drained by the lamp in between. Current is drawn from the wall (orange, on a scale of its own) only in the short burst while the capacitor is being refilled.`, tx`電源の半周期、\(${fmt(1000 / d.f2, 1)}\) ms です。4 個のダイオードのブリッジが負の半分を反転させるので、電圧（灰色）は常に正です。コンデンサー（青）は、山ごとに充電され、その間はランプに放電します。壁のコンセントから電流（橙、目盛りは別）が流れるのは、コンデンサーが充電される短い間だけです。`));
      const a = L.fig(c1, { x: [0, 1000 / d.f2], y: [0, d.vpk * 1.12], aspect: 0.8, maxH: 350, xlabel: T('time (ms)', '時間（ms）'), pad: PAD({ l: 40 }) }); yTitle(a, T('voltage (V)', '電圧（V）'));
      // current from the wall, averaged over 1.5 per cent of the half-cycle so that the step of the simulation does not show
      const N = d.out.length, sum = [0]; for (const o of d.out) sum.push(sum.at(-1) + o[4]); const cur = d.out.map((o, i) => { const p = Math.max(0, i - 15), q = Math.min(N, i + 16); return (sum[q] - sum[p]) / (q - p); }), imax = Math.max(...cur, 1e-9), wall = d.out.map((o, i) => [ms(o[0]), (cur[i] / imax) * d.vpk * 0.45]);
      a.area(wall, { c: 'c2', fo: 0.24, base: 0 }); a.line(wall, { c: 'c2', w: 2 }); { const k = cur.indexOf(imax); a.text(wall[k][0], wall[k][1], T(tx`peak \(${fmt(imax * 1000, 0)}\) mA`, tx`最大 \(${fmt(imax * 1000, 0)}\) mA`), { small: true, c: 'c2', anchor: 'start', dx: 14, dy: 0 }); }
      a.line(d.out.map((o) => [ms(o[0]), o[1]]), { c: 'muted', w: 1.8 }); a.line(d.out.map((o) => [ms(o[0]), o[2]]), { c: 'c1', w: 2.8 });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Light output over the same half-cycle. With only a resistor to set the current, the LEDs follow every dip of the capacitor voltage, exaggerated, because an LED’s current rises steeply with voltage. A switching converter that holds the current constant removes the flicker for as long as the capacitor stays above its minimum.`, tx`同じ半周期での光の出力です。抵抗だけで電流を決める場合、LED はコンデンサーの電圧のへこみを、拡大して写し取ります。LED の電流は電圧に対して急に増えるからです。電流を一定に保つスイッチング式の変換器を使うと、コンデンサーの電圧が最低値を下回らない限り、ちらつきは消えます。`));
      const b = L.fig(c2, { x: [0, 1000 / d.f2], y: [0, 1.6], aspect: 0.8, maxH: 350, xlabel: T('time (ms)', '時間（ms）'), pad: PAD({ l: 38 }) }); yTitle(b, T('light (1 = rated)', '光（1 = 定格）'));
      b.hline(1, { c: 'muted', dash: '4 4' }); const lt = d.out.map((o) => [ms(o[0]), Math.min(1.6, o[3])]); b.area(lt, { c: 'hl', fo: 0.3, base: 0 }); b.line(lt, { c: 'hl', w: 2.8 });
      L.legend(ctx.host, [{ c: 'muted', label: T('rectified mains', '整流した電源電圧') }, { c: 'c1', label: T('capacitor voltage', 'コンデンサーの電圧') }, { c: 'c2', kind: 'fill', label: T('current from the wall', 'コンセントからの電流') }, { c: 'hl', label: T('light', '光') }]);
      ctx.readout([
        { k: T('flicker, at', 'ちらつき、その周波数'), v: tx`\(${fmt(d.flicker, 0)}\,\%,\ ${d.f2}\ \mathrm{Hz}\)`, tone: d.flicker < 8 ? 'good' : 'warn' },
        { k: T('capacitor ripple', 'コンデンサーのリップル'), v: tx`\(${fmt(d.ripple, 0)}\ \mathrm{V}\ \text{of}\ ${fmt(d.vpk, 0)}\ \mathrm{V}\)` },
        { k: T('mean light', '平均の光'), v: tx`\(${fmt(100 * d.mean, 0)}\,\%\)` },
        { k: T('power factor', '力率'), v: tx`\(${fmt(d.pf, 2)}\)`, tone: d.pf < 0.5 ? 'warn' : undefined },
        { k: T('current from the wall (rms) for the power used', '使う電力に対するコンセントからの電流（実効値）'), v: tx`\(${fmt(d.irms * 1000, 0)}\ \mathrm{mA},\ ${fmt(d.pin, 1)}\ \mathrm{W}\)` },
      ], T(tx`A bigger capacitor smooths the light but shortens the charging burst, which lowers the power factor: the lamp draws its energy in sharper spikes. Lamps above a few watts are required to correct this, usually with a converter that draws current in step with the mains voltage and stores the energy after the LEDs’ own regulator.`, tx`コンデンサーを大きくすると光は滑らかになりますが、充電の時間が短くなり、力率が下がります。ランプがより鋭いパルスでエネルギーを取り込むようになるからです。数ワットを超えるランプにはこれを補正することが求められ、普通は、電源電圧に合わせて電流を引き込む変換器を使います。`));
    },
  };

  /* ================= 3. inside the bulb: heat and life (3D) ================= */
  // color of a temperature, from cool blue-gray at 20 degrees to deep red at 130
  const THOT = [[20, [126, 150, 176]], [50, [214, 190, 150]], [80, [232, 150, 72]], [105, [208, 78, 44]], [130, [150, 24, 32]]];
  const hotRGB = (t) => { const q = clamp(t, 20, 130); let i = 0; while (i < THOT.length - 2 && q > THOT[i + 1][0]) i++; const [a, b] = [THOT[i], THOT[i + 1]], k = (q - a[0]) / (b[0] - a[0]); return a[1].map((c, j) => c + (b[1][j] - c) * k); };
  function buildBulb(S) {
    // an E27 lamp in millimeters, base down; the wedge facing the reader is cut out of the base, the body and the dome
    const root = new S.THREE.Group(), Q = shop(S, root, 10), { TH, rr, slab, rbox, turn, rod, tube, wire, sector, curve, put, crease } = Q, A0 = -0.42, A1 = 1.34, K = 0.1;
    const mt = {
      nickel: S.mat('#cfd1d3', { metal: 0.95, rough: 0.26, coat: 0.1 }), nickelCut: S.mat('#a9adb0', { metal: 0.5, rough: 0.6, coat: 0 }), black: S.mat('#1a1b1e', { rough: 0.4, coat: 0.4 }), shell: S.mat('#f1f1ee', { rough: 0.4, coat: 0.3 }), shellCut: S.mat('#d8b9a8', { rough: 0.8, coat: 0 }), alu: S.mat('#c6cacf', { metal: 0.85, rough: 0.4, coat: 0.05 }), hot: S.mat('#ffffff', { rough: 0.6, coat: 0.1 }), hotB: S.mat('#ffffff', { rough: 0.6, coat: 0.1 }),
      board: S.mat('#f6f6f3', { rough: 0.45, coat: 0.25 }), trace: S.mat('#d9dcd9', { rough: 0.45, coat: 0.3 }), pkg: S.mat('#f7f4ea', { rough: 0.5 }), phos: S.mat('#f4c430', { rough: 0.45, coat: 0.3, glow: 0.6, glowColour: '#ffe59a' }), tin: S.mat('#c9ccd0', { metal: 0.9, rough: 0.35 }),
      pcb: S.mat('#1f6a48', { rough: 0.42, coat: 0.5 }), sleeve: S.mat('#27344f', { rough: 0.35, coat: 0.6 }), stripe: S.mat('#c9ced6', { rough: 0.4 }), top: S.mat('#c9ccd0', { metal: 0.85, rough: 0.4 }), chip: S.mat('#1c1d20', { rough: 0.5, coat: 0.2 }), copper: S.mat('#c8713a', { metal: 0.9, rough: 0.3, coat: 0.3 }), ferrite: S.mat('#3a3b40', { rough: 0.7, coat: 0 }), tape: S.mat('#e2b93b', { rough: 0.5, coat: 0.3 }), film: S.mat('#b5452f', { rough: 0.4, coat: 0.5 }), blue: S.mat('#3f6fb0', { rough: 0.45, coat: 0.3 }), red: S.mat('#b3261e', { rough: 0.45 }), wire: S.mat('#26272a', { rough: 0.5 }),
      dome: S.mat('#fff6df', { rough: 0.55, coat: 0.25, opacity: 0.4, glow: 0.3, glowColour: '#ffe9b8' }), domeCut: S.mat('#fffaf0', { rough: 0.6, coat: 0, glow: 0.35, glowColour: '#fff0cc' }),
    };
    // --- screw base: a rolled thread of 3.62 mm pitch (a true helix), glass-black insulator and center contact
    { const P = 3.62, z0 = 5, z1 = 24, nj = 96, ni = 84, r = (z, a) => 12.75 + 0.62 * Math.cos(TAU * (z / P - a / TAU)) * clamp((z - z0) / 1.5, 0, 1) * clamp((z1 - z) / 1.5, 0, 1), pos = [], skin = (off) => { for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) { const v = (I, J) => { const z = z0 + ((z1 - z0) * I) / ni, a = A1 + ((TAU - A1 + A0) * J) / nj, R = r(z, a) - off; return [R * Math.sin(a), -R * Math.cos(a), z]; }, a = v(i, j), b = v(i, j + 1), c = v(i + 1, j), d = v(i + 1, j + 1); pos.push(...a, ...b, ...c, ...c, ...b, ...d); } }; skin(0); skin(0.45);
      for (const a of [A0, A1]) for (let i = 0; i < ni; i++) { const v = (I, off) => { const z = z0 + ((z1 - z0) * I) / ni, R = r(z, a) - off; return [R * Math.sin(a), -R * Math.cos(a), z]; }; pos.push(...v(i, 0), ...v(i + 1, 0), ...v(i, 0.45), ...v(i, 0.45), ...v(i + 1, 0), ...v(i + 1, 0.45)); }
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(pos), 3)); put(mt.nickel, crease(g, 40)); }
    sector([[12.35, 24], [12.8, 24], [13.3, 25.2], [13.3, 27.6], [12.85, 27.6], [12.85, 25.4]], mt.nickel, mt.nickelCut, A0, A1); sector([[9.2, 3.1], [11.6, 4.0], [12.75, 5], [12.3, 5], [11.4, 4.5], [9.2, 3.6]], mt.nickel, mt.nickelCut, A0, A1);
    sector([[4.4, 0.7], [6, 0.7], [9.4, 2.7], [9.4, 3.7], [4.4, 1.9]], mt.black, mt.chip, A0, A1); put(mt.nickel, turn([[0, -0.4], [2.6, -0.3], [4.2, 0.2], [4.7, 0.9], [4.7, 1.3], [0, 1.3]], 48));
    // --- body: white plastic shell over an aluminum cone; the cut face of the metal is colored by its temperature
    const so = curve([[13.6, 27.6], [14.6, 31], [17.4, 39], [21.6, 49], [25.8, 58], [28.6, 65], [29.2, 69]], 30), si = so.map(([r, z]) => [r - 1.1, z]), ci = si.map(([r, z]) => [r - 0.08, z]).filter(([, z]) => z > 30 && z < 66), cj = ci.map(([r, z]) => [r - 1.5, z]);
    sector([...so, ...si.slice().reverse()], mt.shell, mt.shellCut, A0, A1, { seg: 96, deg: 40 }); sector([...ci, [27.2, 66], [27.2, 66.6], [0.02, 66.6], [0.02, 65], [cj.at(-1)[0], 65], ...cj.slice(0, -1).reverse()], mt.alu, mt.hot, A0, A1, { seg: 96, deg: 40 });
    // --- LED board: an aluminum disc with a white mask, eighteen packages in two rings joined by copper tracks
    put(mt.board, turn([[0, 66.6], [25.6, 66.6], [25.7, 66.7], [25.7, 68], [25.6, 68.1], [0, 68.1]], 96)); for (const r of [17, 8]) put(mt.trace, new TH.TorusGeometry(r, 0.55, 6, 96).scale(1, 1, 0.12), [0, 0, 68.1]);
    const chip = (r, a) => { const at = (dx, dy) => [r * Math.cos(a) + dx * Math.cos(a) - dy * Math.sin(a), r * Math.sin(a) + dx * Math.sin(a) + dy * Math.cos(a)], R = [0, 0, a + PI / 2]; put(mt.tin, rbox(4.3, 2.0, 0.16, 0.1, 0.03, 2), [...at(0, 0), 68.18], R); put(mt.pkg, rbox(3.5, 2.8, 0.7, 0.18, 0.06, 3), [...at(0, 0), 68.55], R); put(mt.phos, slab(rr(2.7, 2.1, 0.45), 0.1, 0.03, 5), [...at(0, 0), 68.88], R); };
    for (let k = 0; k < 12; k++) chip(17, (k / 12) * TAU); for (let k = 0; k < 6; k++) chip(8, (k / 6) * TAU + 0.26); for (const [x, y] of [[11.8, 5.5], [-11.8, 5.5], [0, -12.6]]) { put(mt.tin, turn([[0, 0], [2.4, 0], [2.4, 0.5], [1.7, 1.2], [0, 1.4]], 28), [x, y, 68.1]); put(mt.chip, rbox(2.6, 0.45, 0.1, 0.05, 0.02, 2), [x, y, 69.46], [0, 0, 0.6]); }
    // --- frosted dome: a sphere 60 mm across, set into the rim of the shell
    { const zc = 80.4, R = 30, a0 = -Math.asin((zc - 68.6) / R), P = L.seq(49, (i) => { const t = a0 + ((PI / 2 - a0) * i) / 48; return [Math.max(0.02, R * Math.cos(t)), zc + R * Math.sin(t)]; }), I = P.map(([r, z]) => [Math.max(0.02, r * 0.96), zc + (z - zc) * 0.96]); sector([...P, ...I.reverse()], mt.dome, mt.domeCut, A0, A1, { seg: 128, deg: 60 }); }
    // --- driver board, standing on edge in the cone with its parts facing the reader: g's x runs across the board, -y out of it
    { const g = new TH.Group(); g.userData.still = true; g.rotation.z = 0.46; g.position.set(0, 3.2, 0); root.add(g); const p = (m, geo, at, r) => put(m, geo, at, r, g), UPX = [PI / 2, 0, 0], F = -0.8;
      p(mt.pcb, slab(Q.poly([[-7.4, 12], [7.4, 12], [7.4, 30], [12.4, 41], [12.4, 60], [-12.4, 60], [-12.4, 41], [-7.4, 30]]), 1.6, 0.12), [0, 0.8, 0], UPX);
      // storage capacitor, with its crimp, sleeve, stripe and vented top
      p(mt.sleeve, turn([[0, -9], [4.4, -9], [4.9, -8.6], [4.9, -7.4], [4.55, -6.9], [4.55, -6.6], [5, -6.1], [5, 8.4], [4.7, 9], [4.0, 9], [4.0, 8.8], [0, 8.8]], 48), [-6.2, F - 5.2, 50.4]); p(mt.top, rod(4.0, 0.3, 40, 0.05), [-6.2, F - 5.2, 59.3]); for (const a of [0.3, 0.3 + PI / 2]) p(mt.chip, rbox(5.4, 0.25, 0.06, 0.03, 0.01, 2), [-6.2, F - 5.2, 59.47], [0, 0, a]); p(mt.stripe, new TH.CylinderGeometry(5.03, 5.03, 13, 12, 1, true, -0.95, 0.55).rotateX(PI / 2), [-6.2, F - 5.2, 51]);
      // inductor: a ferrite spool wound with enameled wire
      for (const z of [39.2, 48.2]) p(mt.ferrite, rod(4.6, 1.6, 40, 0.2), [6, F - 5, z]); p(mt.copper, rod(3.6, 7.6, 40, 0.1), [6, F - 5, 43.7]); { const P = []; for (let i = 0; i <= 13 * 20; i++) { const t = i / 20; P.push([6 + 3.75 * Math.cos(t * TAU), F - 5 + 3.75 * Math.sin(t * TAU), 40.3 + t * 0.52]); } p(mt.copper, wire(P, 0.26, { n: 300, k: 6 })); }
      p(mt.chip, slab(rr(7, 6.4, 0.3), 2.6, 0.2, 4), [0.2, F, 34.8], UPX); for (const s of [-1, 1]) for (const z of [32.6, 37]) p(mt.tin, rbox(1.2, 0.3, 0.8, 0.1, 0.05, 2), [0.2 + 4 * s, F - 0.35, z]);                       // bridge
      p(mt.chip, slab(rr(4, 5, 0.25), 1.5, 0.15, 4), [6.6, F, 55], UPX); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p(mt.tin, rbox(1.1, 0.3, 0.45, 0.08, 0.04, 2), [6.6 + 2.4 * s, F - 0.3, 53.1 + k * 1.27]);                       // controller
      p(mt.film, slab(rr(7.2, 6, 1.2), 3.6, 0.8, 6), [0.4, F - 0.4, 25.4], UPX); p(mt.blue, turn([[0, -1.6], [2.4, -1.5], [3.4, -0.8], [3.4, 0.8], [2.4, 1.5], [0, 1.6]], 36), [0, F - 2.6, 16.8], UPX); for (const [x, z] of [[0.2, 41.5], [0.2, 44], [0.2, 46.5], [11, 52], [11, 55], [-1.2, 30]]) { p(mt.tin, rbox(1.9, 0.5, 1, 0.1, 0.05, 2), [x, F - 0.2, z]); p(mt.chip, rbox(1.2, 0.56, 1.02, 0.05, 0.03, 2), [x, F - 0.22, z]); }
      for (const [s, m] of [[-1, mt.red], [1, mt.wire]]) p(m, wire([[s * 1.5, F, 58.4], [s * 1.6, F - 1.6, 60.4], [s * 1.8, F - 2.2, 63], [s * 1.8, F - 2.2, 66.4]], 0.5, { n: 40, k: 8 }));
      p(mt.wire, wire([[-3, F, 13], [-3.4, F - 1.6, 10], [-2, F - 2.4, 5], [0, -3, 1.4]], 0.5, { n: 40, k: 8 })); p(mt.red, wire([[3, F, 13], [5, F - 2, 11.4], [8, F - 2, 12.6], [10.4, -1, 14]], 0.5, { n: 40, k: 8 })); }
    Q.done(); root.traverse((m) => { if (m.isMesh && (m.material === mt.dome)) { m.castShadow = false; m.renderOrder = 2; } }); root.scale.setScalar(K); S._floorZ = -0.05; S.add(root);
    // the heat leaving the outside of the body, as arrows whose length follows the heat flow
    const outs = [2.35, 3.0, -1.15, -1.8, -2.45].map((a) => ({ a, m: S.arrow([0, 0, 0], [0, 0, 1], { c: 'c2', r: 0.055, head: 0.34, noShadow: true }) })), C = new TH.Color();
    const tint = (m, t) => { const c = hotRGB(t); m.color.copy(C.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, TH.SRGBColorSpace)); };
    return { set(th, P) { tint(mt.hot, th.ts); mt.dome.emissiveIntensity = 0.06 + 0.026 * P; mt.domeCut.emissiveIntensity = 0.1 + 0.04 * P; mt.phos.emissiveIntensity = 0.25 + 0.09 * P; outs.forEach(({ a, m }) => { const l = 0.35 + 0.17 * th.heat, n = [0.88 * Math.sin(a), -0.88 * Math.cos(a), 0.47], p = [2.5 * Math.sin(a), -2.5 * Math.cos(a), 5.2]; m.set(p, n.map((q) => q * l)); }); S.invalidate(); } };
  }
  D['led-bulb-thermal'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, wide = (ctx.host.clientWidth || 900) >= 560; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.key = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame);
      }
      const P = v.p, Rsa = v.r, Ta = v.ta, th = thermal(P, Rsa, Ta), life = Math.min(th.lifeLed, th.lifeCap), lg = Math.log10;
      L.setText(st.cap1, T(tx`A household LED bulb, cut open. Eighteen chips sit on an aluminum-cored board under a frosted dome. The board is clamped to an aluminum cone that carries their heat out to the shell and the air (arrows, longer for more heat); its cut face is colored by its temperature. Inside the cone stands the driver: bridge rectifier, storage capacitor, inductor and controller.`, tx`家庭用の LED 電球の断面です。18 個のチップが、つや消しのドームの下でアルミニウム基板に載っています。基板はアルミニウムの円錐に固定され、円錐がチップの熱を外側の殻へ、さらに空気へと運びます。矢印は熱の流れで、多いほど長くなります。円錐の切り口は、温度に応じて色を付けています。円錐の内側には、ブリッジ整流器、平滑コンデンサー、インダクター、制御 IC からなる駆動回路が立っています。`));
      st.key.replaceChildren(); { const k = L.h('div', 'lab-legend', st.key); k.style.cssText = 'display:flex;flex-wrap:nowrap;white-space:nowrap;align-items:center;gap:9px;margin:6px 4px 10px;font-size:.82rem;color:var(--lab-muted)'; L.h('span', '', k, '20 °C'); const b = L.h('span', '', k); b.style.cssText = `flex:0 1 200px;min-width:60px;height:10px;border-radius:5px;background:linear-gradient(90deg,${L.seq(23, (i) => `rgb(${hotRGB(20 + i * 5).map(Math.round)})`).join(',')})`; L.h('span', '', k, '130 °C'); }
      L.setText(st.cap2, T(tx`Temperature along the path the heat takes, from the room air to the light-emitting junction. About \(${fmt(100 * HEATFRAC, 0)}\) per cent of the power becomes heat, and nearly all of the temperature rise is in the step from the air to the heat sink.`, tx`室内の空気から発光する接合部まで、熱が通る道に沿った温度です。電力の約 \(${fmt(100 * HEATFRAC, 0)}\) % が熱になり、温度上昇のほとんどは、空気とヒートシンクの間の段階で生じます。`));
      st.g2.replaceChildren();
      const pts = [[0, Ta], [1, th.ts], [2, th.tb], [3, th.tj]], top = Math.max(150, Math.ceil((th.tj + 25) / 50) * 50), a = L.fig(st.g2, { x: [-0.35, 3.35], y: [0, top], aspect: 0.6, maxH: 270, ticksX: [[0, T('air', '空気')], [1, T('heat sink', 'ヒートシンク')], [2, T('board', '基板')], [3, T('junction', '接合部')]], pad: PAD({ b: 30 }) }); yTitle(a, T('temperature (°C)', '温度（°C）'));
      a.hline(85, { c: 'c3', dash: '4 4' }); a.text(-0.35, 85, T('rated 85 °C', '定格 85 °C'), { small: true, c: 'c3', anchor: 'start', dx: 6, dy: -6 }); a.area(pts, { c: 'c2', fo: 0.16, base: 0 }); a.line(pts, { c: 'c2', w: 2.8 }); pts.forEach((q) => { const d = a.dot(q[0], q[1], { c: 'c2', r: 5 }); d.style.stroke = 'var(--lab-plate)'; d.style.strokeWidth = 1.4; a.text(q[0], q[1], fmt(q[1], 0), { small: true, dy: -12, anchor: 'middle' }); });
      L.setText(st.cap3, T(tx`Expected life against the temperature of the air round the bulb: the LEDs fading to 70 per cent of their light, and the storage capacitor drying out. Whichever comes first ends the bulb. Drag the gold point.`, tx`電球の周りの空気の温度に対する期待寿命です。LED の光が 70 % まで落ちる時間と、平滑コンデンサーが干上がる時間を示します。先に来たほうが電球の寿命です。金色の点をドラッグしてください。`));
      st.g3.replaceChildren();
      const b = L.fig(st.g3, { x: [10, 70], y: [2, 5.6], aspect: 0.62, maxH: 280, xlabel: T('air temperature round the bulb (°C)', '電球の周りの気温（°C）'), ticksY: [[2, '100'], [3, '1000'], [4, T('10 000', '1 万')], [5, T('100 000', '10 万')]], pad: PAD({ l: wide ? 58 : 68 }) }); yTitle(b, T('life (hours)', '寿命（時間）'));
      b.line(L.sample(10, 70, 60, (t) => lg(thermal(P, Rsa, t).lifeLed)), { c: 'c4', w: 2.6 }); b.line(L.sample(10, 70, 60, (t) => lg(thermal(P, Rsa, t).lifeCap)), { c: 'c1', w: 2.6 });
      b.handle(Ta, clamp(lg(life), 2, 5.6), { c: 'hl', axis: 'x', bounds: [10, 70, 2, 5.6], label: T('air temperature', '気温'), onDrag: (x) => ctx.set('ta', clamp(Math.round(x), 10, 70)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('temperature; heat leaving the bulb', '温度、電球から出ていく熱') }, { c: 'c4', label: T('LEDs, to 70 % of their light', 'LED の光が 70 % になるまで') }, { c: 'c1', label: T('capacitor', 'コンデンサー') }]);
      ctx.readout([
        { k: T('heat to get rid of', '逃がすべき熱'), v: tx`\(${fmt(th.heat, 1)}\ \mathrm{W}\ \text{${T('of', '／')}}\ ${fmt(P, 1)}\ \mathrm{W}\)` },
        { k: T('heat sink, junction', 'ヒートシンク、接合部'), v: tx`\(${fmt(th.ts, 0)},\ ${fmt(th.tj, 0)}\ ^\circ\mathrm{C}\)`, tone: th.tj > 85 ? 'warn' : 'good' },
        { k: T('light, compared with a cold start', '点灯直後と比べた光'), v: tx`\(${fmt(100 * th.out, 0)}\,\%\)` },
        { k: T('life: LEDs, capacitor', '寿命：LED、コンデンサー'), v: tx`\(${fmt(Math.round(th.lifeLed / 100) * 100, 0)},\ ${fmt(Math.round(th.lifeCap / 100) * 100, 0)}\ \mathrm{h}\)`, tone: 'key' },
        { k: T('at three hours a day', '1 日 3 時間使うと'), v: tx`\(${fmt(life / 1095, 1)}\ \text{${T('years', '年')}}\)`, tone: life / 1095 < 5 ? 'warn' : 'good' },
      ], T('A closed fitting traps the air round the bulb, which can easily reach 50 or 60 °C. That is why bulbs fail early in enclosed ceiling lights and why packaging says whether a bulb is rated for them.', '密閉型の器具は電球の周りの空気を閉じ込め、気温は簡単に 50 から 60 °C に達します。密閉型の天井灯で電球が早く切れるのも、電球の箱に密閉器具に対応しているかどうかが書かれているのも、そのためです。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 1.36, maxH: 620, maxPolar: 1.6, camera: [13.4, -27, 14], target: [0.05, 0, 5.35], fov: 23.8, scale: 7,
        label: T('3D cutaway of an LED light bulb. Drag to rotate.', 'LED 電球の 3D 断面。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.bulb = buildBulb(S); const inside = [], tag = (en, jp, p, to, o = {}) => { const it = S.label(T(en, jp), p, { small: true, to, ...o }); inside.push([it, to]); return it; }, E = { align: 'end' }, c = Math.cos(0.46), s = Math.sin(0.46), G = (x, y, z) => [x * c - y * s, 0.32 + x * s + y * c, z];
          S.label(T('diffuser', '拡散ドーム'), [-2.4, -0.6, 11.3], { small: true, align: 'end', to: [-1.9, -1.6, 9.9] }); tag('LED chips', 'LED チップ', [2.75, 0.6, 9.95], [1.47, -0.85, 6.92]); tag('storage capacitor', '平滑コンデンサー', [-2.4, -1.4, 2.7], G(-0.8, -1.02, 4.9), E); tag('inductor', 'インダクター', [2.6, 0.6, 2.7], G(0.8, -1.0, 4.3)); tag('heat sink', 'ヒートシンク', [3.3, 0.8, 4.0], [2.02, -0.42, 5.0]); S.label(T('screw base', '口金'), [-1.9, -1.2, 0.5], { small: true, align: 'end', to: [-0.95, -1.0, 1.5] });
          veil(S, inside, [[-2.4, 0.9, 3.4, 2.4, 1.1, 6.4], [-1.3, 0.75, 0.4, 1.3, 0.95, 3.2], [-2.5, 2.5, 6.6, 2.5, 2.7, 10], [-1.5, -1.6, 3.2, -1.45, 1, 6.4]]);
        },
        update() { st.bulb.set(th, P); },
        fallback() {
          st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-40, 40], y: [-5, 115], equal: true, maxH: 420, axes: false, grid: false });
          f2.poly([[-13.6, 0], [13.6, 0], [13.6, 28], [28.8, 62], [28.8, 66], [-28.8, 66], [-28.8, 62], [-13.6, 28]], { c: 'ink', fill: 'grid', fo: 0.5, w: 1.6 }); f2.line(L.sample(-0.42, PI + 0.42, 60, (q) => [30 * Math.cos(q), 78.5 + 30 * Math.sin(q)]), { c: 'hl', w: 2 });
        },
      });
    },
  };
})();
