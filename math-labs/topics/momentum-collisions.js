'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const nt = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));
  const isFlat = () => /[?&]flat\b/.test(location.search);
  const G = 9.81;

  /* ================= models ================= */
  // cross-section of a part: a superellipse with half sizes a, b
  const sect = (a, b, n, k = 40) => L.seq(k, (i) => { const t = (2 * Math.PI * i) / k, c = Math.cos(t), s = Math.sin(t); return [a * Math.sign(c) * Math.abs(c) ** (2 / n), b * Math.sign(s) * Math.abs(s) ** (2 / n)]; });
  const area = (P) => P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  const blend = (P, Q, u) => P.map((p, i) => [p[0] + u * (Q[i][0] - p[0]), p[1] + u * (Q[i][1] - p[1])]);
  // volume and first moment along the length of a lofted solid, stations [s, section]
  function solid(st) { let V = 0, X = 0; for (let i = 0; i + 1 < st.length; i++) { const [s0, A] = st[i], [s1, B] = st[i + 1], h = s1 - s0, a0 = area(A), am = area(blend(A, B, 0.5)), a1 = area(B); V += (h * (a0 + 4 * am + a1)) / 6; X += (h * (a0 * s0 + 4 * am * ((s0 + s1) / 2) + a1 * s1)) / 6; } return { V, x: X / V }; }

  /* the hammer. Lengths in metres. The handle runs along s from its end (s = 0); the head sits across it. */
  const LEN = 0.33, EYE = 0.312, RHO_WOOD = 800, RHO_STEEL = 7850;
  const PROF = [[0, 0.0146], [0.03, 0.0172], [0.14, 0.0148], [0.34, 0.0164], [0.64, 0.0118], [1, 0.0112]];
  const width = (u) => { let i = 0; while (i < PROF.length - 2 && u > PROF[i + 1][0]) i++; const [a, p] = PROF[i], [b, q] = PROF[i + 1], w = clamp((u - a) / (b - a), 0, 1); return p + (q - p) * w * w * (3 - 2 * w); };
  const HANDLE = L.seq(49, (i) => { const u = i / 48, a = width(u); return [u * LEN, sect(a, 0.72 * a, 2.2)]; });
  const HEAD = [[-0.05, 0.0122, 0.0122, 2], [-0.048, 0.0138, 0.0138, 2], [-0.031, 0.0138, 0.0138, 2], [-0.028, 0.0112, 0.0112, 2.2], [-0.022, 0.0112, 0.0112, 2.6], [-0.0155, 0.015, 0.014, 7], [0.0155, 0.015, 0.014, 7], [0.021, 0.0136, 0.0138, 7], [0.0525, 0.0034, 0.0136, 7], [0.0542, 0.002, 0.0126, 7]].map(([w, a, b, n]) => [w, sect(a, b, n)]);
  const HS = solid(HANDLE), DS = solid(HEAD), MH = RHO_WOOD * HS.V, VEYE = 0.03 * Math.PI * 0.0113 * 0.0081;
  function hammer(M) {
    const V = M / RHO_STEEL + VEYE, s = Math.cbrt(V / DS.V), w = (V * s * DS.x) / (V - VEYE), m = M + MH;
    return { M, mh: MH, m, s, head: [EYE, w], handle: [HS.x, 0], c: [(M * EYE + MH * HS.x) / m, (M * w) / m] };
  }
  const V0 = 4.5, ANG = Math.PI / 3, VX = V0 * Math.cos(ANG), VZ = V0 * Math.sin(ANG), TF = (2 * VZ) / G, TH0 = 1.95;
  const cm = (t) => [VX * t, VZ * t - 0.5 * G * t * t], vcm = (t) => [VX, VZ - G * t];
  // where a point of the hammer is and how fast it moves, at time t. part: 'head', 'handle' or null; brk: the head flies off at tb
  function at(h, spin, t, q, part, brk) {
    const W = -2 * Math.PI * spin, th = (u) => TH0 + W * u, rot = (u, a, b) => { const c = Math.cos(th(u)), s = Math.sin(th(u)); return [a * c - b * s, a * s + b * c]; };
    const tb = TF / 2;
    if (!brk || t <= tb) { const r = rot(t, q[0] - h.c[0], q[1] - h.c[1]), c = cm(t), v = vcm(t); return { r: [c[0] + r[0], c[1] + r[1]], v: [v[0] - W * r[1], v[1] + W * r[0]], th: th(t) }; }
    const o = h[part], g = at(h, spin, tb, o, part, false), u = t - tb, r = rot(t, q[0] - o[0], q[1] - o[1]);
    return { r: [g.r[0] + g.v[0] * u + r[0], g.r[1] + g.v[1] * u - 0.5 * G * u * u + r[1]], v: [g.v[0] - W * r[1], g.v[1] - G * u + W * r[0]], th: th(t) };
  }
  const pz = (h, spin, t, brk) => { const a = h.M * at(h, spin, t, h.head, 'head', brk).v[1], b = h.mh * at(h, spin, t, h.handle, 'handle', brk).v[1]; return [a, b, a + b]; };

  /* two gliders. The bumpers push like a spring of stiffness KB while they are squeezed and like a stiffer one while they
     open again, so that the relative speed comes back multiplied by e. All times count from first contact. */
  const KB = 800, LG = 0.13, LB = 0.06;
  function bump(m1, m2, u1, u2, e) {
    const M = m1 + m2, mu = (m1 * m2) / M, V = (m1 * u1 + m2 * u2) / M, vr = u1 - u2, hit = vr > 1e-9, w = Math.sqrt(KB / mu), dm = hit ? vr / w : 0, tc = Math.PI / 2 / w, tr = e * tc, dr = dm * (1 - e * e), te = tc + tr;
    const del = (t) => (!hit || t <= 0 ? 0 : t < tc ? dm * Math.sin(w * t) : t < te ? dr + (dm - dr) * Math.cos((w * (t - tc)) / e) : dr);
    const rate = (t) => (!hit || t <= 0 ? vr : t < tc ? vr * Math.cos(w * t) : t < te ? -e * vr * Math.sin((w * (t - tc)) / e) : -e * vr); // closing speed
    const gap = (t) => LG + LB - (!hit || t <= 0 ? vr * t : t < te ? del(t) : dr - e * vr * (t - te));
    const v = (t) => { const q = rate(t); return [V + (m2 / M) * q, V - (m1 / M) * q]; }, x = (t) => { const s = gap(t); return [V * t - (m2 / M) * s, V * t + (m1 / M) * s]; };
    const ke = (t) => { const [a, b] = v(t); return 0.5 * m1 * a * a + 0.5 * m2 * b * b; };
    return { M, mu, V, vr, hit, w, dm, dr, tc, te, del, rate, gap, v, x, ke, fmax: KB * dm, kcm: 0.5 * M * V * V, after: hit ? [V - (m2 / M) * e * vr, V + (m1 / M) * e * vr] : [u1, u2] };
  }

  /* pool balls. Cue ball comes along +x at speed VC with no spin at the moment of contact; b is the offset in ball diameters. */
  const RB = 0.028575, MB = 0.17, VC = 2, MUS = 0.2, MUR = 0.01, BALL = [0.17, 0.767, 0.068];
  function glance(b, e, m2) {
    const f = Math.asin(b), n = [Math.cos(f), Math.sin(f)], mu = (MB * m2) / (MB + m2), J = (1 + e) * mu * VC * n[0];
    const v2 = [(J / m2) * n[0], (J / m2) * n[1]], v1 = [VC - (J / MB) * n[0], -(J / MB) * n[1]];
    const s1 = Math.hypot(...v1), s2 = Math.hypot(...v2), k0 = 0.5 * MB * VC * VC, k1 = 0.5 * MB * s1 * s1 + 0.5 * m2 * s2 * s2;
    return { f, n, J, v1, v2, s1, s2, k0, k1, kap: ((1 + e) * m2) / (MB + m2), open: s1 > 1e-9 && s2 > 1e-9 ? Math.acos(clamp((v1[0] * v2[0] + v1[1] * v2[1]) / (s1 * s2), -1, 1)) : null };
  }
  // distance, speed and turning angle of a ball that starts sliding at speed v without spin on cloth
  function slide(v, t) {
    if (t <= 0 || v < 1e-9) return { d: 0, v, a: 0 };
    const g = MUS * G, ts = (2 * v) / (7 * g);
    if (t <= ts) return { d: v * t - 0.5 * g * t * t, v: v - g * t, a: (1.25 * g * t * t) / RB };
    const v1 = (5 / 7) * v, d1 = v * ts - 0.5 * g * ts * ts, r = MUR * G, u = Math.min(t - ts, v1 / r), d2 = v1 * u - 0.5 * r * u * u;
    return { d: d1 + d2, v: v1 - r * u, a: (1.25 * g * ts * ts + d2) / RB };
  }
  function balls(q, t) {
    if (t <= 0) { const u = -t, g = MUS * G; return { c: [-2 * RB * q.n[0] - VC * u - 0.5 * g * u * u, -2 * RB * q.n[1]], o: [0, 0], vc: [VC + g * u, 0], vo: [0, 0], ac: (1.25 * g * u * u) / RB, ao: 0, dc: [1, 0], do: q.n }; }
    const a = slide(q.s1, t), b = slide(q.s2, t), d1 = q.s1 > 1e-9 ? q.v1.map((x) => x / q.s1) : [1, 0], d2 = q.s2 > 1e-9 ? q.v2.map((x) => x / q.s2) : q.n;
    return { c: [-2 * RB * q.n[0] + d1[0] * a.d, -2 * RB * q.n[1] + d1[1] * a.d], o: [d2[0] * b.d, d2[1] * b.d], vc: d1.map((x) => x * a.v), vo: d2.map((x) => x * b.v), ac: a.a, ao: b.a, dc: d1, do: d2 };
  }
  (window.LabModels = window.LabModels || {})['momentum-collisions'] = { G, hammer, at, cm, vcm, pz, TF, V0, VX, VZ, HANDLE, HEAD, HS, DS, MH, LEN, bump, KB, glance, balls, slide, RB, MB, VC, BALL };

  /* ================= shared pieces ================= */
  function frame(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.ah = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
    st.cap2 = L.h('p', 'lab-cap', c1); st.g2 = L.h('div', '', c1); st.cap3 = L.h('p', 'lab-cap', c2); st.g3 = L.h('div', '', c2);
    st.leg = L.h('div', '', st.frame);
  }
  const phoneOf = (ctx) => (ctx.host.clientWidth || 900) < 560;
  // a lofted mesh with crisp edges. rings: arrays of [x, y, z], all the same length
  function loft(TH, rings, crease = 0.72) {
    const k = rings[0].length, F = [], c = (R) => [0, 1, 2].map((j) => R.reduce((s, p) => s + p[j], 0) / k);
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < k; j++) { const a = rings[i][j], b = rings[i][(j + 1) % k], d = rings[i + 1][j], e = rings[i + 1][(j + 1) % k]; F.push([a, d, b], [b, d, e]); }
    const c0 = c(rings[0]), c1 = c(rings.at(-1)); for (let j = 0; j < k; j++) { F.push([c0, rings[0][j], rings[0][(j + 1) % k]], [c1, rings.at(-1)[(j + 1) % k], rings.at(-1)[j]]); }
    const nrm = F.map(([p, q, r]) => { const u = q.map((x, i) => x - p[i]), w = r.map((x, i) => x - p[i]); return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; }), len = nrm.map((n) => Math.hypot(...n) || 1e-12), by = new Map();
    F.forEach((f, i) => f.forEach((p) => { if (!by.has(p)) by.set(p, []); by.get(p).push(i); }));
    const pos = [], nor = []; F.forEach((f, i) => f.forEach((p) => { const s = [0, 0, 0]; for (const j of by.get(p)) if ((nrm[i][0] * nrm[j][0] + nrm[i][1] * nrm[j][1] + nrm[i][2] * nrm[j][2]) / (len[i] * len[j]) > crease) for (let q = 0; q < 3; q++) s[q] += nrm[j][q]; const l = Math.hypot(...s) || 1; pos.push(...p); nor.push(s[0] / l, s[1] / l, s[2] / l); }));
    const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); return g;
  }

  /* ================= 1. the thrown hammer (3D) ================= */
  const K1 = 2.4, NS = 7; // scene units per metre, number of exposures
  D['mc-hammer'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, brk = Math.round(v.brk) === 1, spin = clamp(v.spin, 0, 3), h = hammer(clamp(v.M, 0.2, 1)), phone = phoneOf(ctx), tb = TF / 2;
      frame(ctx); st.u = clamp(v.t, 0, 1);
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`A hammer thrown at \(4.5\ \mathrm{m/s}\), photographed ${NS} times during the flight. The gold ball marks its center of mass.${flat ? '' : ' Drag to look round.'}${brk ? ' At the top of the flight the head slips off.' : ''}`, tx`\(4.5\ \mathrm{m/s}\) で投げたハンマーを、飛んでいる間に ${NS} 回写した図です。金色の玉が質量中心です。${flat ? '' : 'ドラッグで見回せます。'}${brk ? '軌道の頂点で頭が柄から抜けます。' : ''}`)); })();
      L.setText(st.cap2, T('The same hammer seen by someone who flies along with the center of mass. Distances in meters.', '質量中心と一緒に飛ぶ人から見た同じハンマーです。距離の単位は m です。'));
      L.setText(st.cap3, T('Upward momentum of the head, of the handle, and of both together. Drag the gold line to move through the flight.', '頭、柄、そして両方を合わせた上向きの運動量です。金色の線をドラッグすると時刻が動きます。'));
      const outline = (part, t, off = [0, 0]) => { const pts = part === 'handle' ? [...HANDLE.map(([s, P]) => [s, Math.max(...P.map((p) => p[0]))]), ...HANDLE.slice().reverse().map(([s, P]) => [s, -Math.max(...P.map((p) => p[0]))])] : [...HEAD.map(([w, P]) => [EYE + h.s * Math.max(...P.map((p) => p[0])), h.s * w]), ...HEAD.slice().reverse().map(([w, P]) => [EYE - h.s * Math.max(...P.map((p) => p[0])), h.s * w])]; return pts.map((q) => { const r = at(h, spin, t, q, part, brk).r; return [r[0] - off[0], r[1] - off[1]]; }); };
      const trail = (q, part, n = 160) => L.seq(n + 1, (i) => at(h, spin, (TF * i) / n, q, part, brk).r);
      const side = () => {
        const t = st.u * TF, c = cm(t); st.g2.replaceChildren(); st.g3.replaceChildren();
        { const R = brk ? 0.92 : 0.42, f = L.fig(st.g2, { x: [-R, R], y: [-R * 0.9, R * 0.9], equal: true, maxH: 330 });
          for (const [q, part, k] of [[h.head, 'head', 'c2'], [[0, 0], 'handle', 'c1']]) f.line(L.seq(241, (i) => { const u = (TF * i) / 240, r = at(h, spin, u, q, part, brk).r, o = cm(u); return [r[0] - o[0], r[1] - o[1]]; }), { c: k, w: 1.8, op: 0.85 });
          f.poly(outline('handle', t, c), { c: 'c1', fill: 'c1', fo: 0.3, w: 1.4 }); f.poly(outline('head', t, c), { c: 'c2', fill: 'c2', fo: 0.5, w: 1.4 }); f.dot(0, 0, { c: 'hl', r: 6 }); }
        { const P = L.seq(161, (i) => [(TF * i) / 160, ...pz(h, spin, (TF * i) / 160, brk)]), hi = Math.max(...P.flatMap((p) => p.slice(1))), lo = Math.min(...P.flatMap((p) => p.slice(1))), pad = 0.1 * (hi - lo), f = L.fig(st.g3, { x: [0, TF], y: [lo - pad, hi + pad], aspect: 0.85, maxH: 330, xlabel: T('time (s)', '時刻 (s)'), ylabel: T('kg m/s', 'kg m/s') });
          if (brk) f.vline(tb, { c: 'muted', w: 1.2, dash: '3 4' });
          [['c2', 1], ['c1', 2], ['hl', 3]].forEach(([c, j]) => f.line(P.map((p) => [p[0], p[j]]), { c, w: j === 3 ? 3.4 : 2.2 }));
          f.vline(t, { c: 'hl', w: 1.6 }); f.handle(t, pz(h, spin, t, brk)[2], { c: 'hl', axis: 'x', label: T('time', '時刻'), onDrag: (x) => ctx.set('t', clamp(x / TF, 0, 1)) }); }
        const hv = at(h, spin, t, h.head, 'head', brk).v, p = pz(h, spin, t, brk);
        ctx.readout([
          { k: T('mass of head and handle', '頭と柄の質量'), v: `\\(${nt(h.M)}+${nt(h.mh, 3)}\\ \\mathrm{kg}\\)` },
          { k: T('center of mass, from the end of the handle', '柄の端から質量中心まで'), v: `\\(${nt(100 * h.c[0], 1)}\\ \\mathrm{cm}\\)`, tone: 'key' },
          { k: T('speed of the center of mass', '質量中心の速さ'), v: `\\(${nt(Math.hypot(...vcm(t)))}\\ \\mathrm{m/s}\\)` },
          { k: T('speed of the head', '頭の速さ'), v: `\\(${nt(Math.hypot(...hv))}\\ \\mathrm{m/s}\\)` },
          { k: T('upward momentum, head + handle', '上向きの運動量、頭＋柄'), v: `\\(${nt(p[0])}${p[1] < -0.005 ? '-' : '+'}${nt(Math.abs(p[1]))}=${nt(p[2])}\\ \\mathrm{kg\\,m/s}\\)`, tone: 'key' },
        ], brk && t > tb ? T('The two pieces now fly on parabolas of their own. The gold ball, their common center of mass, has not noticed.', '2 つの部分は、それぞれ別の放物線を描いて飛んでいます。共通の質量中心である金色の玉は、何の影響も受けていません。') : spin ? T('The head and the handle hand momentum back and forth. The total falls along a straight line, as it would for a stone.', '頭と柄は運動量をやり取りしています。合計は、石を投げたときと同じように一直線に減ります。') : T('Without spin every part moves with the center of mass.', '回転がなければ、どの部分も質量中心と同じ動きをします。'));
      };
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const P3 = (r) => [r[0] * K1, 0, r[1] * K1];
        const pose = (o, t) => { const a = at(h, spin, t, h.handle, 'handle', brk), b = at(h, spin, t, h.head, 'head', brk); o.a.position.set(...P3(a.r)); o.a.rotation.y = -a.th; const w0 = h.head[1], c = Math.cos(b.th), s = Math.sin(b.th); /* the head is modelled about its eye */ o.b.position.set((b.r[0] + w0 * s) * K1, 0, (b.r[1] - w0 * c) * K1); o.b.rotation.y = -b.th; o.b.scale.setScalar(h.s * K1); };
        pose(st.hm, st.u * TF); st.gh.forEach((g, i) => { const u = i / (NS - 1); pose(g, u * TF); const near = Math.abs(u - st.u) < 0.03; g.a.visible = g.b.visible = !near; });
        st.ball.at(P3(cm(st.u * TF))); st.pc.update(L.seq(61, (i) => P3(cm((TF * i) / 60)))); st.ph.update(trail(h.head, 'head').map(P3)); st.pe.update(trail([0, 0], 'handle').map(P3)); st.mk.update(L.seq(NS, (i) => P3(cm((TF * i) / (NS - 1)))));
        const key = `${brk}`; if (st.lookKey !== key) { st.lookKey = key; const c = brk ? [0.98, 0, 0.32] : [0.9, 0, 0.36], d = (brk ? (phone ? 1.2 : 1.1) : 1) * (phone ? 8.2 : 5.6); S.look([(c[0] + 0.12) * K1, -d, c[2] * K1 + 0.16 * d], c.map((x) => x * K1), true); }
        S.invalidate();
      };
      const drawFlat = () => {
        st.v3.replaceChildren(); const t = st.u * TF, f = L.fig(st.v3, { x: brk ? [-0.35, 2.35] : [-0.35, 2.15], y: brk ? [-0.6, 1.25] : [-0.42, 1.2], equal: true, maxH: 460, xlabel: T('meters', 'm') });
        for (let i = 0; i < NS; i++) { const u = (TF * i) / (NS - 1); for (const p of ['handle', 'head']) f.poly(outline(p, u), { c: p === 'head' ? 'c2' : 'c1', fill: p === 'head' ? 'c2' : 'c1', fo: 0.14, w: 1, op: 0.5 }); f.dot(...cm(u), { c: 'hl', r: 3.5, layer: 'main' }); }
        f.line(trail(h.head, 'head'), { c: 'c2', w: 1.4 }); f.line(trail([0, 0], 'handle'), { c: 'c1', w: 1.4 }); f.line(L.seq(61, (i) => cm((TF * i) / 60)), { c: 'hl', w: 3 });
        f.poly(outline('handle', t), { c: 'c1', fill: 'c1', fo: 0.75, w: 1.4 }); f.poly(outline('head', t), { c: 'c2', fill: 'c2', fo: 0.85, w: 1.4 }); f.dot(...cm(t), { c: 'hl', r: 7 });
      };
      const show = () => { side(); if (st.flat) drawFlat(); else apply(); };
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { st.u = clamp(t / (6 * TF), 0, 1); ctx.set('t', st.u, true); show(); } lab.textContent = T(`${nt(st.u * TF)} s, shown 6 times slower`, `${nt(st.u * TF)} 秒、6 倍ゆっくり`); return t < 6 * TF; }, { autoplay: false, once: true, duration: 6 * TF, playLabel: T('Throw', '投げる') });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', label: T('center of mass', '質量中心') }, { c: 'c2', label: T('head', '頭') }, { c: 'c1', label: T('end of the handle', '柄の端') }]);
      side();
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.62, maxH: 560, camera: [2, -9, 2], target: [2.1, 0, 0.8], fov: 34,
        label: T('A steel hammer with a wooden handle, spinning as it flies. Its center of mass, a gold ball, follows a parabola.', '木の柄の鋼のハンマーが回りながら飛ぶ 3D 図。金色の玉で示した質量中心は放物線を描きます。'),
        init(S) {
          st.flat = false; st.S3 = S; st.lookKey = null; const TH = S.THREE;
          const gA = loft(TH, HANDLE.map(([s, P]) => P.map((p) => [(s - HS.x) * K1, -p[1] * K1, p[0] * K1]))), gB = loft(TH, HEAD.map(([w, P]) => P.map((p) => [p[0], p[1], w])));
          const make = (mw, ms) => { const a = new TH.Mesh(gA, mw), b = new TH.Mesh(gB, ms); for (const m of [a, b]) { m.castShadow = (m.material.opacity ?? 1) > 0.6; S.add(m); } return { a, b }; };
          st.hm = make(S.mat('#b98445', { rough: 0.42, coat: 0.35 }), S.mat('#aab0b6', { metal: 0.92, rough: 0.27 }));
          const gw = S.mat('#b98445', { rough: 0.6, coat: 0.1, opacity: 0.42 }), gs = S.mat(S.dark ? '#aab0b6' : '#7f868d', { metal: 0.3, rough: 0.45, opacity: 0.45 }); st.gh = L.seq(NS, () => make(gw, gs));
          const z = [[0, 0, 0], [0.1, 0, 0], [0.2, 0, 0.1]]; st.pc = S.tube(z, { r: 0.017, c: 'hl', n: 60, glow: 0.2 }); st.ph = S.tube(z, { r: 0.0085, c: 'c2', n: 160 }); st.pe = S.tube(z, { r: 0.0085, c: 'c1', n: 160 });
          st.mk = S.points(L.seq(NS, () => [0, 0, 0]), { c: 'hl', r: 0.034 }); st.ball = S.sphere([0, 0, 0], 0.062, { c: 'hl', glow: 0.35 });
        },
        update(S) { apply(); S._floorZ = -0.42 * K1; S.fitStage?.(); }, fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };

  /* ================= 2. the air track (3D) ================= */
  const K2 = 3.4, TRK = 0.6, TL = -20, TR = 90; // window of the graphs in ms
  D['mc-track'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, m1 = v.m1, m2 = v.m2, e = clamp(v.e, 0, 1), q = bump(m1, m2, v.u1, v.u2, e), phone = phoneOf(ctx), ty = e > 0.75 ? 0 : e > 0.25 ? 1 : 2;
      frame(ctx); const lim = (s) => { let t = 0; while (Math.abs(t) < 2.2) { const x = q.x(t + s * 0.01); if (Math.abs(x[0]) > TRK - 0.1 || Math.abs(x[1]) > TRK - 0.1) break; t += s * 0.01; } return t; };
      const tA = q.hit ? lim(-1) : 0, tB = q.hit ? lim(1) : 1; st.t = v.t / 1000;
      const BN = [['Loops of spring steel', 'ばね鋼の輪'], ['Pads of rubber', 'ゴムのパッド'], ['Lumps of modeling clay', '粘土のかたまり']][ty];
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`Two gliders on a cushion of air, on a track \(1.2\) meters long. ${BN[0]} take the blow. The gold pointer marks the center of mass.${flat ? '' : ' Drag to look round.'}`, tx`長さ \(1.2\) m のレールの上で、空気の層に浮く 2 台の滑走体です。${BN[1]}が衝撃を受け止めます。金色の印が質量中心です。${flat ? '' : 'ドラッグで見回せます。'}`)); })();
      L.setText(st.cap2, T('Momentum during the impact. The clock starts at first contact. Drag the gold line.', '衝突の間の運動量です。時刻は触れた瞬間から測ります。金色の線をドラッグできます。'));
      L.setText(st.cap3, T('Kinetic energy at the same moments. The dashed line is the part that belongs to the motion of the center of mass.', '同じ時刻の運動エネルギーです。破線は、質量中心の運動がもつ分です。'));
      const side = () => {
        const t = clamp(st.t * 1000, TL, TR), ts = L.seq(221, (i) => TL + ((TR - TL) * i) / 220), P = ts.map((u) => { const w = q.v(u / 1000); return [u, m1 * w[0], m2 * w[1], q.M * q.V, 1000 * q.ke(u / 1000)]; }); st.g2.replaceChildren(); st.g3.replaceChildren();
        const all = P.flatMap((p) => p.slice(1, 4)), hi = Math.max(0.02, ...all), lo = Math.min(0, ...all), pad = 0.12 * (hi - lo), drag = (x) => ctx.set('t', Math.round(clamp(x, TL, TR)));
        { const f = L.fig(st.g2, { x: [TL, TR], y: [lo - pad, hi + pad], aspect: 0.8, maxH: 320, xlabel: T('time (ms)', '時刻 (ms)'), ylabel: 'kg m/s' }); if (q.hit) f.rect(0, lo - pad, 1000 * q.te, hi - lo + 2 * pad, { c: 'muted', fill: 'muted', fo: 0.12, nostroke: true, layer: 'under' }); [['c1', 1, 2.4], ['c2', 2, 2.4], ['c3', 3, 3.2]].forEach(([c, j, w]) => f.line(P.map((p) => [p[0], p[j]]), { c, w })); f.vline(t, { c: 'hl', w: 1.6 }); f.handle(t, q.M * q.V, { c: 'hl', axis: 'x', label: T('time', '時刻'), onDrag: drag }); }
        { const top = 1.12 * Math.max(1, ...P.map((p) => p[4])), f = L.fig(st.g3, { x: [TL, TR], y: [0, top], aspect: 0.8, maxH: 320, xlabel: T('time (ms)', '時刻 (ms)'), ylabel: 'mJ' }); if (q.hit) f.rect(0, 0, 1000 * q.te, top, { c: 'muted', fill: 'muted', fo: 0.12, nostroke: true, layer: 'under' }); f.hline(1000 * q.kcm, { c: 'c3', w: 1.8, dash: '6 5' }); f.line(P.map((p) => [p[0], p[4]]), { c: 'c4', w: 3 }); f.vline(t, { c: 'hl', w: 1.6 }); f.handle(t, 1000 * q.ke(t / 1000), { c: 'hl', axis: 'x', label: T('time', '時刻'), onDrag: drag }); }
        const k0 = q.ke(-1), k1 = q.ke(9), un = tx`\ \mathrm{m/s}`, tm = st.t;
        ctx.readout([
          { k: T('velocities before', '衝突前の速度'), v: `\\(${nt(v.u1)},\\ ${nt(v.u2)}${un}\\)` },
          ...(q.hit ? [
            { k: T('velocities after', '衝突後の速度'), v: `\\(${nt(q.after[0], 3)},\\ ${nt(q.after[1], 3)}${un}\\)`, tone: 'key' },
            { k: T('total momentum, before and after', '運動量の合計、前も後も'), v: `\\(${nt(q.M * q.V, 3)}\\ \\mathrm{kg\\,m/s}\\)`, tone: 'good' },
            { k: T('kinetic energy lost', '失われた運動エネルギー'), v: `\\(${nt(1000 * (k0 - k1), 1)}\\ \\mathrm{mJ}\\ (${nt((100 * (k0 - k1)) / k0, 0)}\\%)\\)`, tone: k0 - k1 > 1e-9 ? 'warn' : undefined },
            { k: T('contact lasts', '触れている時間'), v: `\\(${nt(1000 * q.te, 0)}\\ \\mathrm{ms}\\)` }, { k: T('largest force', '最大の力'), v: `\\(${nt(q.fmax, 1)}\\ \\mathrm{N}\\)` }] : []),
        ], !q.hit ? T('The second glider is not slower than the first, so they never meet. Lower its velocity.', '2 台目が 1 台目より遅くないので、衝突しません。2 台目の速度を下げてください。')
          : tm > 0 && tm < q.te ? T('Now the bumpers are squeezed. Kinetic energy is low, and momentum is on its way from one glider to the other.', 'いまバンパーが縮んでいます。運動エネルギーは小さくなり、運動量は一方からもう一方へ移っている途中です。')
            : e < 0.005 && tm >= q.te ? T('They stick and move on together, at the velocity of the center of mass.', '2 台はくっつき、質量中心の速度で一緒に進みます。') : tm <= 0 ? T('Before the impact. The arrows show the velocities.', '衝突の前です。矢印は速度を表します。') : T('After the impact. The arrows show the velocities, and the gold pointer still moves as before.', '衝突の後です。矢印は速度を表し、金色の印は前と同じ動きを続けています。'));
      };
      const geo = () => { const t = q.hit ? st.t : 0, x = q.hit ? q.x(t) : [-0.3, 0.2], w = q.hit ? q.v(t) : [v.u1, v.u2], half = LB / 2 - (q.hit ? q.del(t) / 2 : 0); return { x, w, half, c: q.hit ? q.V * t : (m1 * -0.3 + m2 * 0.2) / q.M }; };
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const g = geo(); st.gl.forEach((o, i) => {
          const m = [m1, m2][i], n = Math.round((m - 0.1) / 0.05), s = i ? -1 : 1; o.g.position.x = g.x[i] * K2; o.dk.forEach((d, j) => { d.visible = j < n; });
          o.bp.forEach((b, k) => { b.visible = k === ty; b.position.x = s * (LG / 2 + g.half / 2) * K2; b.scale.set(g.half * K2, (0.034 + 0.3 * (LB / 2 - g.half)) * K2, (k ? 0.026 : 0.014) * K2); });
          const a = g.w[i], big = Math.abs(a) > 0.012; o.ar.visible = big; if (big) o.ar.set([g.x[i] * K2, 0, (i ? 0.155 : 0.26) * K2], [a * 0.3 * K2, 0, 0]);
          o.lb.set([g.x[i] * K2, 0, (i ? 0.19 : 0.296) * K2], big ? `\\(${nt(a)}\\)` : `\\(0\\)`);
        });
        st.cm.position.x = g.c * K2; S.invalidate();
      };
      const drawFlat = () => {
        st.v3.replaceChildren(); const g = geo(), f = L.fig(st.v3, { x: [-0.64, 0.64], y: [-0.11, 0.29], equal: true, axes: false, grid: false, maxH: 330 }); f.rect(-0.6, -0.05, 1.2, 0.05, { c: 'muted', fill: 'muted', fo: 0.3 }); for (let i = 0; i <= 24; i++) f.seg([-0.6 + i / 20, -0.05], [-0.6 + i / 20, i % 2 ? -0.06 : -0.07], { c: 'ink', w: 1 });
        [0, 1].forEach((i) => { const c = i ? 'c2' : 'c1', s = i ? -1 : 1, hh = 0.045 + 0.09 * [m1, m2][i]; f.rect(g.x[i] - LG / 2, 0.004, LG, hh, { c, fill: c, fo: 0.5, w: 1.6 }); f.rect(s > 0 ? g.x[i] + LG / 2 : g.x[i] - LG / 2 - g.half, 0.018, g.half, 0.022, { c: 'ink', fill: 'ink', fo: 0.35, w: 1.2 }); if (Math.abs(g.w[i]) > 0.012) f.arrow([g.x[i], i ? 0.13 : 0.205], [g.x[i] + g.w[i] * 0.3, i ? 0.13 : 0.205], { c, w: 3 }); f.text(g.x[i], i ? 0.15 : 0.225, `\\(${nt(g.w[i])}\\)`, { c, anchor: 'middle', small: true }); }); f.dot(g.c, -0.02, { c: 'hl', r: 7 });
      };
      const show = () => { side(); if (st.flat) drawFlat(); else apply(); };
      // the clock runs at normal speed outside the impact and twenty times slower during it
      const s0 = -0.012, s1 = q.te + 0.02, A = s0 - tA, B = (s1 - s0) * 20, real = (u) => (u < A ? tA + u : u < A + B ? s0 + (u - A) / 20 : s1 + (u - A - B)), dur = q.hit ? A + B + Math.max(0, tB - s1) : 0.1;
      st.anim?.stop(); st.ah.replaceChildren();
      if (q.hit) st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { st.t = real(Math.min(t, dur)); show(); } const slow = t > A && t < A + B && t > 0; lab.textContent = T(`${nt(1000 * st.t, 0)} ms${slow ? ', 20 times slower' : ''}`, `${nt(1000 * st.t, 0)} ms${slow ? '、20 倍ゆっくり' : ''}`); return t < dur; }, { autoplay: false, once: true, duration: dur, playLabel: T('Let them collide', '衝突させる') });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('first glider', '1 台目') }, { c: 'c2', label: T('second glider', '2 台目') }, { c: 'c3', label: T('total, and the center of mass', '合計と質量中心') }, { c: 'c4', label: T('kinetic energy', '運動エネルギー') }]);
      side();
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.8 : 0.5, maxH: 500, camera: phone ? [1.3, -7.0, 2.9] : [1.0, -5.0, 2.0], target: [0, 0, 0.2], fov: 34,
        label: T('Two gliders with bumpers on an air track with a scale. Drag to rotate.', '目盛りの付いたエアトラックの上の、バンパー付き滑走体 2 台の 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE, al = S.mat('#c3c8cd', { metal: 0.85, rough: 0.34 }), dk = S.mat('#3b3d41', { rough: 0.6 }), put = (g, m, p, r) => { const o = new TH.Mesh(g, m); o.position.set(...p.map((x) => x * K2)); if (r) o.rotation.set(...r); o.castShadow = true; return o; };
          const prism = (pts, l) => loft(TH, [-l / 2, l / 2].map((x) => pts.map(([y, z]) => [x * K2, y * K2, z * K2])), 0.9);
          S.add(new TH.Mesh(prism([[-0.045, -0.045], [0.045, -0.045], [0, 0]], 2 * TRK), al)); // the rail: two faces at 45 degrees
          const n = 47, hole = new TH.InstancedMesh(new TH.CircleGeometry(0.0022 * K2, 10), dk, 2 * n), M = new TH.Matrix4(), Q = new TH.Quaternion(), one = new TH.Vector3(1, 1, 1); for (let i = 0; i < n; i++) for (const s of [0, 1]) { Q.setFromUnitVectors(new TH.Vector3(0, 0, 1), new TH.Vector3(0, s ? 1 : -1, 1).normalize()); M.compose(new TH.Vector3((-0.575 + (1.15 * i) / (n - 1)) * K2, (s ? 1 : -1) * 0.0228 * K2, -0.0222 * K2), Q, one); hole.setMatrixAt(2 * i + s, M); } hole.frustumCulled = false; S.add(hole);
          S.add(put(new TH.BoxGeometry(1.24 * K2, 0.11 * K2, 0.018 * K2), dk, [0, 0, -0.055])); for (const x of [-0.42, 0.42]) { S.add(put(new TH.BoxGeometry(0.05 * K2, 0.17 * K2, 0.02 * K2), dk, [x, 0, -0.074])); for (const y of [-0.07, 0.07]) S.add(put(new TH.CylinderGeometry(0.012 * K2, 0.015 * K2, 0.03 * K2, 20), al, [x, y, -0.097], [Math.PI / 2, 0, 0])); }
          for (const x of [-0.608, 0.608]) S.add(put(new TH.BoxGeometry(0.016 * K2, 0.1 * K2, 0.085 * K2), dk, [x, 0, -0.012]));
          S.add(put(new TH.BoxGeometry(1.2 * K2, 0.002 * K2, 0.016 * K2), S.mat('#efe8d6', { rough: 0.7 }), [0, -0.056, -0.055])); S.lines(L.seq(49, (i) => { const x = (-0.6 + i / 40) * K2; return [[x, -0.0575 * K2, -0.047 * K2], [x, -0.0575 * K2, (i % 4 ? (i % 2 ? -0.051 : -0.055) : -0.061) * K2]]; }), { c: '#2a2a2a', w: 1.3 });
          const band = new TH.CylinderGeometry(0.5, 0.5, 1, 40, 1, true); band.rotateX(Math.PI / 2); const pad = new TH.CylinderGeometry(0.5, 0.5, 1, 28); pad.rotateZ(Math.PI / 2); const lump = new TH.SphereGeometry(0.5, 28, 20), disc = new TH.CylinderGeometry(0.02 * K2, 0.02 * K2, 0.0047 * K2, 32);
          const steel = S.mat('#d5d9dd', { metal: 0.95, rough: 0.2 }); steel.side = TH.DoubleSide; const bm = [steel, S.mat('#26282b', { rough: 0.75, coat: 0.1 }), S.mat('#7f9c86', { rough: 0.95, coat: 0 })], brass = S.mat('#c7a45a', { metal: 0.9, rough: 0.3 });
          const t = 0.003, a = 0.052;
          st.gl = ['c1', 'c2'].map((c, i) => { const g = new TH.Group(), mt = S.mat(c, { rough: 0.35, metal: 0.35 }), tr = (Pq) => { const m = new TH.Mesh(prism(Pq, LG), mt); m.castShadow = true; g.add(m); };
            tr([[0, 0.0025], [0, 0.0068], [-a - t, 0.0025 - a + 0.0013], [-a, 0.0025 - a]]); tr([[0, 0.0025], [a, 0.0025 - a], [a + t, 0.0025 - a + 0.0013], [0, 0.0068]]);
            g.add(put(new TH.BoxGeometry(LG * K2, 0.02 * K2, 0.008 * K2), mt, [0, 0, 0.007]), put(new TH.CylinderGeometry(0.0025 * K2, 0.0025 * K2, 0.1 * K2, 14), steel, [0, 0, 0.055], [Math.PI / 2, 0, 0]), put(new TH.BoxGeometry(0.05 * K2, 0.002 * K2, 0.034 * K2), S.mat('#1f2125', { rough: 0.8 }), [0, 0, 0.115]));
            const d = L.seq(10, (j) => { const m = put(disc, brass, [0, (j % 2 ? 1 : -1) * (0.038 + 0.0053 * Math.floor(j / 2)), -0.012]); g.add(m); return m; });
            for (const y of [-1, 1]) g.add(put(new TH.CylinderGeometry(0.003 * K2, 0.003 * K2, 0.05 * K2, 12), steel, [0, y * 0.042, -0.012]));
            const bp = [band, pad, lump].map((gm, k) => { const m = new TH.Mesh(gm, bm[k]); m.position.z = 0.012 * K2; m.castShadow = true; g.add(m); return m; }); S.add(g);
            return { g, dk: d, bp, ar: S.arrow([0, 0, 0], [1, 0, 0], { c, r: 0.022 }), lb: S.label('', [0, 0, 0], { c, align: 'middle' }) }; });
          st.cm = new TH.Group(); const cone = new TH.Mesh(new TH.ConeGeometry(0.018 * K2, 0.045 * K2, 28), S.mat('hl', { glow: 0.3, rough: 0.3 })); cone.rotation.x = Math.PI / 2; cone.position.set(0, -0.085 * K2, -0.03 * K2); st.cm.add(cone); S.add(st.cm);
        },
        update(S) { apply(); S._floorZ = -0.113 * K2; S.fitStage?.(); }, fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };

  /* ================= 3. a glancing hit (3D) ================= */
  const K3 = 4, TP = 0.2;
  D['mc-pool'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, b = clamp(v.b, -0.95, 0.95), e = clamp(v.e, 0.5, 1), k = clamp(Math.round(v.ball), 0, 2), m2 = BALL[k], q = glance(b, e, m2), phone = phoneOf(ctx);
      frame(ctx); st.t = clamp(v.t, -200, 200) / 1000;
      const nm = T(...[['object ball', '的球'], ['steel ball', '鋼の球'], ['wooden ball', '木の球']][k]);
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`Part of a pool table, photographed every \(40\) milliseconds. The ${flat ? 'blue' : 'white'} cue ball arrives at \(2\ \mathrm{m/s}\).${flat ? '' : ' Drag to look round.'}`, tx`ビリヤード台の一部を \(40\) ミリ秒ごとに写した図です。${flat ? '青い' : '白い'}手球は \(2\ \mathrm{m/s}\) で当たります。${flat ? '' : 'ドラッグで見回せます。'}`)); })();
      L.setText(st.cap2, T('The moment of contact from above. Drag the cue ball up or down to change the offset.', '当たる瞬間を真上から見た図です。手球を上下にドラッグすると、ずれが変わります。'));
      L.setText(st.cap3, T('Momentum before and just after, tip to tail, in units of the momentum that came in. The end of the orange arrow always lies on the circle.', '衝突の前と直後の運動量をつないだ図です。入ってきた運動量を 1 とします。橙色の矢印の先は、いつも円の上にあります。'));
      const side = () => {
        st.g2.replaceChildren(); st.g3.replaceChildren(); const n = q.n;
        { const f = L.fig(st.g2, { x: [-2.05, 1.65], y: [-1.6, 1.6], equal: true, axes: false, grid: false, maxH: 330 }); f.seg([-2, 0], [1.6, 0], { c: 'muted', w: 1, dash: '4 4' }); f.seg([-n[0] * 1.7, -n[1] * 1.7], [n[0] * 1.5, n[1] * 1.5], { c: 'c2', w: 1.4, dash: '6 4' });
          f.circle(0, 0, 0.5, { c: 'c2', fill: 'c2', fo: 0.35, w: 2 }); f.circle(-n[0], -n[1], 0.5, { c: 'c1', fill: 'c1', fo: 0.2, w: 2 }); f.arrow([-n[0] - 0.95, -n[1]], [-n[0] - 0.12, -n[1]], { c: 'c1', w: 2.6 }); if (Math.abs(b) > 0.12) { f.seg([-1.9, 0], [-1.9, -b], { c: 'ink', w: 1.6 }); f.text(-1.9, -b / 2, tx`\(b\)`, { dx: 8, dy: 4, anchor: 'start' }); }
          f.dot(-n[0] / 2, -n[1] / 2, { c: 'ink', r: 3 }); f.handle(-n[0], -n[1], { c: 'hl', r: 7, label: T('cue ball', '手球'), onDrag: (x, y) => ctx.set('b', clamp(-y, -0.95, 0.95)) }); }
        { const f = L.fig(st.g3, { x: [-0.12, 1.78], y: [-0.92, 0.92], equal: true, maxH: 330 }), p2 = [q.kap * n[0] * n[0], q.kap * n[0] * n[1]]; f.circle(q.kap / 2, 0, q.kap / 2, { c: 'muted', w: 1.4, dash: '5 4' }); f.arrow([0, 0], [1, 0], { c: 'ink', w: 3 }); f.arrow([0, 0], p2, { c: 'c2', w: 3 }); if (Math.hypot(1 - p2[0], p2[1]) > 0.03) f.arrow(p2, [1, 0], { c: 'c1', w: 3 }); }
        const deg = (x) => (x * 180) / Math.PI;
        ctx.readout([
          { k: T('cue ball after', '手球の衝突直後'), v: `\\(${nt(q.s1)}\\ \\mathrm{m/s}\\)${q.s1 > 0.004 ? T(' at ', '、角度 ') + `\\(${nt(deg(Math.atan2(q.v1[1], q.v1[0])), 1)}^\\circ\\)` : ''}` },
          { k: T(`${nm} after`, `${nm}の衝突直後`), v: `\\(${nt(q.s2)}\\ \\mathrm{m/s}\\)${T(' at ', '、角度 ')}\\(${nt(deg(q.f), 1)}^\\circ\\)` },
          { k: T('angle between the paths', '2 つの道の間の角'), v: q.open === null || q.s1 < 0.004 ? T('none, the cue ball stops', 'なし（手球は止まる）') : `\\(${nt(deg(q.open), 1)}^\\circ\\)`, tone: 'key' },
          { k: T('kinetic energy kept', '残った運動エネルギー'), v: `\\(${nt((100 * q.k1) / q.k0, 1)}\\%\\)` },
        ], k === 0 ? e > 0.995 ? T('Equal masses, nothing lost: the circle has the incoming momentum as its diameter, so the triangle has a right angle.', '質量が等しく、何も失われないので、円の直径は入ってきた運動量です。だから三角形は直角をもちます。') : T('Equal masses: almost a right angle. The small loss in the hit closes it a little.', '質量が等しいので、ほぼ直角です。衝突でわずかに失われる分だけ、角が少し閉じます。')
          : k === 1 ? T('The heavy ball takes more momentum than came in along the line of centers, and the cue ball is thrown back: the angle is wider than a right angle.', '重い球は中心線の向きに、入ってきた分より多い運動量を受け取り、手球ははね返されます。角は直角より大きくなります。') : T('The light ball cannot stop the cue ball, which goes on nearly straight: the angle is smaller than a right angle.', '軽い球は手球を止められず、手球はほぼまっすぐ進みます。角は直角より小さくなります。'));
      };
      const NF = 11, tk = (i) => (-TP + (2 * TP * i) / (NF - 1));
      const lineOf = (w, a, c) => L.seq(41, (i) => balls(q, a + ((c - a) * i) / 40)[w]);
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const TH = S.THREE, s = balls(q, st.t), P = (p, z = RB) => [p[0] * K3, p[1] * K3, z * K3];
        const roll = (o, p, d, a) => { o.position.set(...P(p)); o.quaternion.setFromAxisAngle(new TH.Vector3(-d[1], d[0], 0).normalize(), a); };
        roll(st.cb, s.c, s.dc, s.ac); st.ob.forEach((o, i) => { o.visible = i === k; if (i === k) roll(o, s.o, s.do, s.ao); });
        const T0 = L.seq(NF, tk), far = (p, r) => Math.hypot(p[0] - r[0], p[1] - r[1]) > 0.02; st.gc.update(T0.map((t) => balls(q, t).c).filter((p) => far(p, s.c)).map((p) => P(p))); const g = T0.filter((t) => t > -1e-9).map((t) => balls(q, t).o).filter((p) => far(p, s.o)); st.go.update(g.map((p) => P(p)));
        st.lc.update([...lineOf('c', -TP, 0), ...lineOf('c', 0, TP)].map((p) => P(p, 0.0012))); st.lo.update(lineOf('o', 0, TP).map((p) => P(p, 0.0012)));
        [[st.ac, s.c, s.vc], [st.ao, s.o, s.vo]].forEach(([a, p, w]) => { const on = Math.hypot(...w) > 0.05; a.visible = on; if (on) a.set(P(p, 0.07), [w[0] * 0.085 * K3, w[1] * 0.085 * K3, 0]); });
        const lab = (o, p, up, t) => o.set(up ? P(p, 0.115) : P([p[0], p[1] - 0.066], 0), t); lab(st.n1, s.c, s.c[1] > s.o[1]); lab(st.n2, s.o, s.o[1] >= s.c[1], nm); S.invalidate();
      };
      const drawFlat = () => {
        st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-0.56, 0.62], y: [-0.36, 0.36], equal: true, maxH: 460, xlabel: T('meters', 'm') }), s = balls(q, st.t); f.line([...lineOf('c', -TP, 0), ...lineOf('c', 0, TP)], { c: 'c1', w: 1.6 }); f.line(lineOf('o', 0, TP), { c: 'c2', w: 1.6 });
        for (let i = 0; i < NF; i++) { const u = balls(q, tk(i)); f.circle(...u.c, RB, { c: 'c1', fill: 'c1', fo: 0.12, w: 1, op: 0.6 }); if (tk(i) > -1e-9) f.circle(...u.o, RB, { c: 'c2', fill: 'c2', fo: 0.12, w: 1, op: 0.6 }); } f.circle(...s.c, RB, { c: 'c1', fill: 'c1', fo: 0.7, w: 2 }); f.circle(...s.o, RB, { c: 'c2', fill: 'c2', fo: 0.8, w: 2 });
      };
      const show = () => { if (st.flat) drawFlat(); else apply(); };
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { st.t = Math.min(TP, -TP + t / 8); ctx.set('t', 1000 * st.t, true); show(); } lab.textContent = T(`${nt(1000 * st.t, 0)} ms, shown 8 times slower`, `${nt(1000 * st.t, 0)} ms、8 倍ゆっくり`); return t < 16 * TP; }, { autoplay: false, once: true, duration: 16 * TP, playLabel: T('Shoot', '撞く') });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('cue ball', '手球') }, { c: 'c2', label: nm }, { c: 'ink', label: T('momentum before', '衝突前の運動量') }]);
      side();
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.6, maxH: 540, camera: phone ? [-0.4, -7.7, 6.0] : [-0.2, -4.4, 3.6], target: [0.1, -0.05, 0], fov: 34,
        label: T('Pool balls on green cloth before, during and after a glancing hit. Drag to rotate.', '緑のクロスの上のビリヤード球が、かすめて当たる前後の 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE, box = (w, d, h, z, m) => { const o = new TH.Mesh(new TH.BoxGeometry(w * K3, d * K3, h * K3), m); o.position.set(0.03 * K3, 0, z * K3); o.receiveShadow = true; S.add(o); };
          box(1.18, 0.66, 0.004, -0.002, S.mat('#0f5c3a', { rough: 0.97, coat: 0, sheen: 0.4 })); box(1.18, 0.66, 0.026, -0.017, S.mat('#6d7278', { rough: 0.85, coat: 0 }));
          const sph = new TH.SphereGeometry(RB * K3, 48, 32), cap = new TH.SphereGeometry(RB * K3 * 1.003, 24, 6, 0, 2 * Math.PI, 0, 0.24), belt = new TH.SphereGeometry(RB * K3 * 1.002, 48, 16, 0, 2 * Math.PI, Math.PI / 2 - 0.5, 1.0), up = new TH.Vector3(0, 1, 0);
          const ball = (m, md, dirs, mb) => { const g = new TH.Group(), o = new TH.Mesh(sph, m); o.castShadow = true; g.add(o); if (mb) { const w = new TH.Mesh(belt, mb); g.add(w); } for (const d of dirs) { const c = new TH.Mesh(cap, md); c.quaternion.setFromUnitVectors(up, new TH.Vector3(...d).normalize()); g.add(c); } S.add(g); return g; };
          const six = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], ivory = S.mat('#f4eedd', { rough: 0.12, coat: 0.9 }), red = S.mat('#b3242c', { rough: 0.2, coat: 0.8 });
          st.cb = ball(ivory, red, six); st.ob = [ball(S.mat('#f1ead8', { rough: 0.12, coat: 0.9 }), S.mat('#d9822b', { rough: 0.2 }), [], S.mat('#d9822b', { rough: 0.14, coat: 0.9 })), ball(S.mat('#b9bec4', { metal: 0.96, rough: 0.12 }), S.mat('#5b6066', { metal: 0.6, rough: 0.5 }), six), ball(S.mat('#c99a5e', { rough: 0.55, coat: 0.2 }), S.mat('#8d6233', { rough: 0.6 }), six)];
          st.gc = S.points(L.seq(NF, () => [0, 0, 0]), { c: '#f4eedd', r: RB * K3, max: NF, opacity: 0.42, rough: 0.3 }); st.go = S.points(L.seq(NF, () => [0, 0, 0]), { c: '#e39a4b', r: RB * K3, max: NF, opacity: 0.45, rough: 0.3 });
          const z = [[0, 0, 0], [0.1, 0, 0]]; st.lc = S.polyline(z, { c: S.dark ? 'c1' : '#bcd6f5', w: 2.4 }); st.lo = S.polyline(z, { c: '#ffc07a', w: 2.4 }); st.ac = S.arrow([0, 0, 0], [1, 0, 0], { c: 'c1', r: 0.022 }); st.ao = S.arrow([0, 0, 0], [1, 0, 0], { c: 'c2', r: 0.022 });
          st.n1 = S.label(T('cue ball', '手球'), [0, 0, 0], { c: 'c1' }); st.n2 = S.label(nm, [0, 0, 0], { c: 'c2' });
        },
        update(S) { apply(); S._floorZ = -0.032 * K3; S.fitStage?.(); }, fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };
})();
