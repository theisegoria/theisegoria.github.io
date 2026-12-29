'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw, PI = Math.PI, TAU = 2 * PI;
  const D = (window.LabDefs = window.LabDefs || {});
  const nt = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d)).replace('-', '−');
  const s3 = (x) => { const a = Math.abs(x); return nt(x, a >= 1000 ? 0 : a >= 100 ? 1 : a >= 10 ? 2 : 3); };
  const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, s) => a.map((x) => x * s), dot = (a, b) => a.reduce((t, x, i) => t + x * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a) => Math.sqrt(dot(a, a)), unit = (a) => { const n = norm(a); return n > 1e-12 ? mul(a, 1 / n) : [0, 0, 0]; };

  /* ================= models: lengths in cm, currents in A, B in microtesla ================= */
  // mu0/4pi = 1e-7 T m/A = 10 microtesla cm/A
  const KM = 10, MU0 = 4e-7 * PI;
  const SHAPES = [
    { n: 240, d0: 2, at: (t) => [-2, 0, -6 + 12 * t], len: 12 },                                                                    // 12 cm of straight wire
    { n: 240, R: 3, at: (t) => [-3 * Math.cos(TAU * t), -3 * Math.sin(TAU * t), 0], len: TAU * 3 },                                // one turn of radius 3 cm
    { n: 1440, R: 2, N: 12, h: 6, at: (t) => [-2 * Math.cos(TAU * 12 * t), -2 * Math.sin(TAU * 12 * t), -3 + 6 * t], len: Math.hypot(TAU * 24, 6) }, // 12 turns, 6 cm long
  ];
  // the pieces of a wire: midpoints and vectors dl
  const PIECES = SHAPES.map((s) => L.seq(s.n, (i) => { const a = s.at(i / s.n), b = s.at((i + 1) / s.n); return [mul(add(a, b), 0.5), sub(b, a)]; }));
  const dB = (I, piece, P) => { const r = sub(P, piece[0]), d = norm(r); return mul(cross(piece[1], r), (KM * I) / (d * d * d)); };
  function biot(sh, I, P, keep) { let x = 0, y = 0, z = 0; const run = keep ? [[0, 0, 0]] : null; for (const [m, d] of PIECES[sh]) { const a = P[0] - m[0], b = P[1] - m[1], c = P[2] - m[2], k = (KM * I) / Math.pow(a * a + b * b + c * c, 1.5); x += (d[1] * c - d[2] * b) * k; y += (d[2] * a - d[0] * c) * k; z += (d[0] * b - d[1] * a) * k; if (keep) run.push([x, y, z]); } return keep ? { B: [x, y, z], run } : [x, y, z]; }
  // hold the point at least 3 mm away from the middle of the wire
  function off(sh, x, z) {
    if (sh === 1) { const a = x - 3, r = Math.hypot(a, z); if (r < 0.3) { const u = r > 1e-6 ? [a / r, z / r] : [-1, 0]; return [3 + 0.3 * u[0], 0, 0.3 * u[1]]; } }
    if (sh === 2 && Math.abs(z) < 3.3 && Math.abs(x - 2) < 0.3) return [x < 2 ? 1.7 : 2.3, 0, z];
    return [x, 0, z];
  }
  const straight = (I, d, z, h = 6) => ((KM * I) / d) * ((h - z) / Math.hypot(h - z, d) + (h + z) / Math.hypot(h + z, d));
  const loopAxis = (I, R, z) => (KM * TAU * I * R * R) / Math.pow(R * R + z * z, 1.5);
  const coilAxis = (I, R, N, h, z) => KM * TAU * (N / h) * I * ((h / 2 - z) / Math.hypot(h / 2 - z, R) + (h / 2 + z) / Math.hypot(h / 2 + z, R));

  // two long round rods of radius RW at x = -XW and x = XW with the current spread evenly over the section
  const XW = 2.5, RW = 0.5;
  function rodB(I, x0, x, y) { const u = x - x0, r2 = u * u + y * y, k = (2 * KM * I) / Math.max(r2, RW * RW); return [-y * k, u * k]; }
  const pairB = (I1, I2, x, y) => { const a = rodB(I1, -XW, x, y), b = rodB(I2, XW, x, y); return [a[0] + b[0], a[1] + b[1]]; };
  const RAD = [() => 1, (q) => 1 / Math.max(Math.abs(Math.cos(q)), Math.abs(Math.sin(q))), (q) => 1 + 0.22 * Math.cos(3 * q) + 0.1 * Math.sin(2 * q)];
  const loopPt = (k, cx, cy, R, q) => { const r = R * RAD[k](q); return [cx + r * Math.cos(q), cy + r * Math.sin(q)]; };
  function circulation(I1, I2, k, cx, cy, R, n = 1440) { // the integral in microtesla metres, with the samples for the graph
    let sum = 0, s = 0; const pts = []; let a = loopPt(k, cx, cy, R, 0);
    for (let i = 1; i <= n; i++) { const b = loopPt(k, cx, cy, R, (TAU * i) / n), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), F = pairB(I1, I2, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), w = F[0] * dx + F[1] * dy; sum += w; pts.push([s + l / 2, w / l]); s += l; a = b; }
    return { C: sum / 100, len: s, pts };
  }
  // the part of a rod's section that the path goes round, counted on evenly spread points (a sunflower pattern)
  function share(x0, k, cx, cy, R) { let c = 0; const N = 9000; for (let i = 0; i < N; i++) { const r = RW * Math.sqrt((i + 0.5) / N), q = i * 2.399963229728653, u = x0 + r * Math.cos(q) - cx, w = r * Math.sin(q) - cy; if (Math.hypot(u, w) < R * RAD[k](Math.atan2(w, u))) c++; } return c / N; }

  // a long solenoid of radius a with n = 10 turns per cm. B in millitesla, A in microtesla metres, flux in microweber
  const NT = 1000;
  const solB = (I) => MU0 * NT * I * 1e3;
  const solA = (I, a, r) => solB(I) * 10 * (r < a ? r / 2 : (a * a) / (2 * r)); // mT cm = 10 microtesla metres
  function lens(a, R, d) { // area shared by two circles
    if (d >= a + R) return 0; if (d <= Math.abs(a - R)) return PI * Math.min(a, R) ** 2;
    const c1 = clamp((d * d + a * a - R * R) / (2 * d * a), -1, 1), c2 = clamp((d * d + R * R - a * a) / (2 * d * R), -1, 1);
    return a * a * Math.acos(c1) + R * R * Math.acos(c2) - 0.5 * Math.sqrt(Math.max(0, (-d + a + R) * (d + a - R) * (d - a + R) * (d + a + R)));
  }
  const flux = (I, a, R, d) => solB(I) * lens(a, R, d) * 0.1; // mT cm^2 = 0.1 microweber
  function circA(I, a, cx, cy, R, n = 1440) { let s = 0; for (let i = 0; i < n; i++) { const q = (TAU * (i + 0.5)) / n, x = cx + R * Math.cos(q), y = cy + R * Math.sin(q), r = Math.hypot(x, y), A = solA(I, a, r); if (r > 1e-9) s += A * ((-y * -Math.sin(q) + x * Math.cos(q)) / r); } return (s * TAU * R) / n / 100; }
  (window.LabModels = window.LabModels || {}).magnetostatics = { SHAPES, PIECES, dB, biot, off, straight, loopAxis, coilAxis, XW, RW, rodB, pairB, RAD, loopPt, circulation, share, solB, solA, lens, flux, circA };

  /* ================= shared drawing ================= */
  const isFlat = () => /[?&]flat\b/.test(location.search), COPPER = '#c07a45';
  function frame(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.ah = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
    st.cap2 = L.h('p', 'lab-cap', c1); st.g2 = L.h('div', '', c1); st.cap3 = L.h('p', 'lab-cap', c2); st.g3 = L.h('div', '', c2);
    st.leg = L.h('div', '', st.frame);
  }
  const uT = (x) => `\\(${s3(x)}\\ \\mathrm{\\mu T}\\)`;
  const fcur = (x) => `\\(${nt(x, Math.abs(x - Math.round(x)) < 0.005 ? 0 : 2)}\\ \\mathrm{A}\\)`;

  /* ================= 1. Biot-Savart (3D) ================= */
  const K1 = 0.5, BREF = [50, 105, 1050]; // the field that is drawn 3 cm long
  D['ms-biot-savart'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, sh = clamp(Math.round(v.shape), 0, 2), W = SHAPES[sh], I = v.I, s = clamp(v.s, 0, 1), P = off(sh, v.x, v.z), phone = (ctx.host.clientWidth || 900) < 560;
      frame(ctx); const { B, run } = biot(sh, I, P, true), Bn = norm(B), bu = unit(B), N = W.n, k = clamp(Math.round(s * N), 0, N), pc = PIECES[sh][Math.min(k, N - 1)], f = Math.min(3 / BREF[sh], 4.4 / Math.max(Bn, ...run.map(norm))), short = f < 3 / BREF[sh] * 0.999;
      const tip = (b) => add(P, mul(b, f)), du = unit(dB(I, pc, P));
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`${['12 cm of straight copper wire.', 'One turn of copper wire, 6 cm across. Its two leads lie side by side and cancel each other.', 'A coil of 12 turns, 4 cm across and 6 cm long.'][sh]} The grid squares are 1 cm.${flat ? '' : ' Drag the gold ball within the grid, or drag the background to look round.'} The orange arrow is the chosen piece of wire, and the violet arrow shows the direction of what it adds.${short ? ' The field arrows are drawn smaller here so that they fit.' : ''}`, tx`${['長さ 12 cm のまっすぐな銅線です。', '直径 6 cm の銅線 1 巻きです。2 本の引き出し線は並んでいるので、互いに打ち消し合います。', '直径 4 cm、長さ 6 cm の 12 回巻きのコイルです。'][sh]}方眼は 1 cm です。${flat ? '' : '金色の玉は方眼の面の中でドラッグでき、背景をドラッグすると見回せます。'}オレンジの矢印が選んだ小片、紫の矢印がその小片が加える分の向きです。${short ? 'ここでは磁場の矢印を、はみ出さないように縮めて描いています。' : ''}`)); })();
      L.setText(st.cap2, T('The sum as you go along the wire, measured in the direction of the final field.', '導線に沿って足していったときの和です。最終的な磁場の向きに測っています。'));
      L.setText(st.cap3, T(tx`Field strength along the horizontal line through the gold point. Drag the point.${sh ? '' : ' Dashed: a wire without end.'}`, tx`金色の点を通る水平な線に沿った磁場の強さです。点をドラッグできます。${sh ? '' : '破線は限りなく長い導線の場合です。'}`));
      const side = (q) => {
        const kk = clamp(Math.round(q * N), 0, N), cum = run.map((b, i) => [(W.len * i) / N, dot(b, bu)]), lo = Math.min(0, ...cum.map((c) => c[1])), hi = Math.max(...cum.map((c) => c[1]));
        st.g2.replaceChildren(); const g = L.fig(st.g2, { x: [0, W.len], y: [lo - 0.06 * (hi - lo), hi + 0.16 * (hi - lo)], aspect: 0.72, maxH: 300, xlabel: T('distance along the wire (cm)', '導線に沿った距離 (cm)'), ylabel: T('sum so far (µT)', 'ここまでの和 (µT)') });
        g.hline(Bn, { c: 'hl', w: 1.8, dash: '5 4' }); g.line(cum, { c: 'muted', w: 1.6 }); g.line(cum.slice(0, kk + 1), { c: 'c3', w: 3 }); g.dot(cum[kk][0], cum[kk][1], { c: 'c2', r: 6.5 });
        const ym = (BREF[sh] * I * (sh === 2 ? 1.5 : 2.4)) / 5; st.g3.replaceChildren(); const h = L.fig(st.g3, { x: [-1.5, 5], y: [0, ym], aspect: 0.72, maxH: 300, xlabel: T('position x (cm)', '位置 x (cm)'), ylabel: T('field (µT)', '磁場 (µT)') });
        if (!sh) h.line(L.sample(-1.5, 5, 140, (x) => (2 * KM * I) / (x + 2)).filter((p) => p[1] <= ym), { c: 'muted', w: 1.8, dash: '6 5' });
        let seg = []; const segs = []; for (let i = 0; i <= 130; i++) { const x = -1.5 + 0.05 * i, q2 = off(sh, x, v.z), bad = Math.abs(q2[0] - x) > 1e-9 || Math.abs(q2[2] - v.z) > 1e-9, y = bad ? 1e9 : norm(biot(sh, I, q2)); if (y <= ym) seg.push([x, y]); else if (seg.length) { segs.push(seg); seg = []; } } if (seg.length) segs.push(seg); for (const g2 of segs) h.line(g2, { c: 'c1', w: 2.6 });
        h.handle(P[0], Math.min(Bn, ym * 0.97), { c: 'hl', r: 8, label: 'x', onDrag: (x) => ctx.set('x', x) });
        ctx.readout([
          { k: T('field at the point', '点での磁場'), v: uT(Bn), tone: 'key' },
          sh ? { k: T('part along the axis', '軸方向の成分'), v: uT(B[2]) } : { k: T('distance from the wire', '導線からの距離'), v: `\\(${nt(P[0] + 2, 1)}\\ \\mathrm{cm}\\)` },
          { k: T('from the pieces so far', 'ここまでの小片の分'), v: `\\(${nt((100 * cum[kk][1]) / Bn, 0)}\\,\\%\\)` },
          { k: T('compared with the Earth’s field', '地磁気との比'), v: tx`\(${nt(Bn / 50, Bn > 500 ? 0 : 1)}\times\)` },
        ], sh === 0 ? T(tx`A wire without end would give \(${s3((2 * KM * I) / (P[0] + 2))}\ \mathrm{\mu T}\) at this distance. These 12 cm already give \(${nt((100 * Bn * (P[0] + 2)) / (2 * KM * I), 0)}\,\%\) of it.`, tx`限りなく長い導線なら、この距離で \(${s3((2 * KM * I) / (P[0] + 2))}\ \mathrm{\mu T}\) です。この 12 cm だけで、その \(${nt((100 * Bn * (P[0] + 2)) / (2 * KM * I), 0)}\,\%\) になります。`)
          : sh === 1 ? Math.abs(P[0]) < 0.05 ? T('On the axis the sideways parts of opposite pieces cancel, and only the part along the axis is left.', '軸の上では、向かい合う小片の横向きの成分が打ち消し合い、軸方向の成分だけが残ります。') : T('Off the axis the near side of the loop counts for more, so the field leans.', '軸から外れると、近い側の導線の寄与が大きくなり、磁場は傾きます。')
            : Math.abs(P[0]) < 1.75 && Math.abs(P[2]) < 2 ? T(tx`Inside, every turn pushes the same way. The rule for a long coil, \(\mu_0nI\), would give \(${s3(TAU * 2 * KM * 2 * I)}\ \mathrm{\mu T}\).`, tx`内側では、どの巻きも同じ向きに働きます。長いコイルの公式 \(\mu_0nI\) なら \(${s3(TAU * 2 * KM * 2 * I)}\ \mathrm{\mu T}\) です。`) : T('Outside, the near and far sides of each turn nearly cancel, and the field is weak.', '外側では、各巻きの近い側と遠い側がほとんど打ち消し合い、磁場は弱くなります。'));
      };
      side(s);
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', label: T('field of the whole wire', '導線全体の磁場') }, { c: 'c3', label: T('sum of the pieces so far', 'ここまでの小片の和') }, { c: 'c2', label: T('the chosen piece', '選んだ小片') }, { c: 'c4', label: T('direction it adds', 'それが加える向き') }]);
      const sc = (p) => mul(p, K1), Q3 = (p) => [p[0] * 0.95 + p[1] * 0.45, p[2] * 0.95 + p[1] * 0.3 - p[0] * 0.06];
      const chain = (kk) => { const st0 = Math.max(1, Math.ceil(kk / 260)), out = []; for (let i = 0; i <= kk; i += st0) out.push(tip(run[i])); if (kk % st0) out.push(tip(run[kk])); return out; };
      const drawFlat = () => {
        st.v3.replaceChildren(); const g = L.fig(st.v3, { x: sh ? [-5, 6.4] : [-3.6, 7.6], y: [-6.6, 6.6], equal: true, axes: false, grid: false, maxH: 460 });
        for (let i = -1; i <= 5; i++) g.seg(Q3([i, 0, -5]), Q3([i, 0, 5]), { c: 'muted', w: 0.7, op: 0.4 }); for (let i = -5; i <= 5; i++) g.seg(Q3([-1.5, 0, i]), Q3([5, 0, i]), { c: 'muted', w: 0.7, op: 0.4 });
        g.line(L.seq((sh === 2 ? 600 : 90) + 1, (i) => Q3(W.at(i / (sh === 2 ? 600 : 90)))), { c: 'ink', w: 3, op: 0.6 }); const e = unit(pc[1]); g.seg(Q3(pc[0]), Q3(P), { c: 'muted', w: 1.2, dash: '4 4' }); g.arrow(Q3(sub(pc[0], mul(e, 0.7))), Q3(add(pc[0], mul(e, 0.7))), { c: 'c2', w: 5 });
        g.arrow(Q3(P), Q3(tip(B)), { c: 'hl', w: 3.2 }); g.line(chain(k).map(Q3), { c: 'c3', w: 4 }); const t0 = tip(run[k]); g.arrow(Q3(t0), Q3(add(t0, mul(du, 0.9))), { c: 'c4', w: 2.6 }); g.dot(...Q3(P), { c: 'hl', r: 7 });
      };
      const apply = (q) => { const S = st.S3; if (!S || st.flat) return; const kk = clamp(Math.round(q * N), 0, N), pp = PIECES[sh][Math.min(kk, N - 1)], e = unit(pp[1]), t0 = tip(run[kk]), d = unit(dB(I, pp, P)); st.wr.forEach((g, i) => { g.visible = i === sh; });
        st.pa.set(sc(sub(pp[0], mul(e, 0.75))), sc(mul(e, 1.5))); st.rl.update([[sc(pp[0]), sc(P)]]); st.ch.update(chain(kk).map(sc)); st.db.set(sc(t0), sc(mul(d, 1.1))); st.ba.set(sc(P), sc(mul(B, f))); st.ph.at(sc(P)); st.bl.set(sc(add(tip(B), [-0.55 * (sh ? 1 : -1), 0, 0.35]))); st.pl.set(sc(add(pp[0], [0, 0, sh ? -1.15 : 0]).map((x, i) => (sh ? x * (i < 2 ? 1.12 : 1) : i ? x : x - 0.6)))); S.invalidate(); };
      st.go = (q) => { side(q); if (st.flat) drawFlat(); else apply(q); };
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { const q = Math.min(1, t / 7); ctx.set('s', q, true); st.go(q); lab.textContent = `${Math.round(100 * q)} %`; } return t < 7; }, { autoplay: false, once: true, duration: 7, playLabel: T('Add the pieces', '小片を足す') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.05 : 0.66, maxH: 580, camera: phone ? [4.0, -11.6, 4.2] : [3.5, -9.7, 3.7], target: [phone ? 0.2 : 0.35, 0, 0.16], fov: 34,
        label: T('A copper wire, a gold point beside it, and the field at that point put together from the pieces of the wire. Drag to rotate.', '銅線とそのそばの金色の点、そして導線の小片から組み立てたその点の磁場の 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE, cu = { c: COPPER, metal: 0.95, rough: 0.28, coat: 0.4 };
          st.wr = SHAPES.map((w, i) => { const g = new TH.Group(); const put = (pts, o) => { const m = S.tube(pts, { ...cu, r: 0.055, radial: 14, ...o, add: false }); g.add(m); }; if (i === 0) put([[-2, 0, -6], [-2, 0, 0], [-2, 0, 6]].map(sc), { segments: 4 }); else if (i === 1) { put(L.seq(121, (j) => { const q = 0.05 + (TAU - 0.1) * (j / 120); return sc([-3 * Math.cos(q), -3 * Math.sin(q), 0]); }), { segments: 240 }); for (const y of [-0.15, 0.15]) put([[-2.98, y, 0], [-3.6, y, 0], [-4.4, y, 0]].map(sc), { segments: 4 }); } else put(L.seq(12 * 40 + 1, (j) => sc(w.at(j / 480))), { segments: 1100, r: 0.05 }); S.add(g); return g; });
          const e = []; for (let i = -1; i <= 5; i++) e.push([sc([i, 0, -5]), sc([i, 0, 5])]); for (let i = -5; i <= 5; i++) e.push([sc([-1.5, 0, i]), sc([5, 0, i])]); S.lines(e, { c: 'muted', opacity: 0.32, w: 1 });
          st.pa = S.arrow([0, 0, 0], [0, 0, 1], { c: 'c2', r: 0.072, head: 0.3 }); st.rl = S.lines([], { c: 'ink', opacity: 0.7, w: 1.5 }); st.ch = S.tube([[0, 0, 0], [0, 0, 1]], { c: 'c3', r: 0.05, segments: 260 }); st.ba = S.arrow([0, 0, 0], [0, 0, 1], { c: 'hl', r: 0.034, head: 0.26 }); st.db = S.arrow([0, 0, 0], [0, 0, 1], { c: 'c4', r: 0.036 });
          st.ph = S.handle(sc(P), { c: 'hl', r: 0.1, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (w) => { const x = clamp(Math.round((w.x / K1) * 10) / 10, -1.5, 5), z = clamp(Math.round((w.z / K1) * 10) / 10, -5, 5); ctx.set('x', x, true); ctx.set('z', z); return sc(off(Math.round(ctx.state.sh ?? 1), x, z)); } });
          st.bl = S.label(tx`\(\mathbf B\)`, [0, 0, 0], { c: 'hl' }); st.pl = S.label(tx`\(I\,d\boldsymbol\ell\)`, [0, 0, 0], { c: 'c2' });
        },
        update(S) { st.sh = sh; apply(s); S._floorZ = -3.35; S.fitStage?.(); S.invalidate(); },
        fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };

  /* ================= 2. Ampère's law (3D) ================= */
  const K2 = 0.5, ZP = 0.5; // the path floats 5 mm above the board
  D['ms-ampere'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, I1 = v.I1, I2 = v.I2, k = clamp(Math.round(v.path), 0, 2), R = v.R, cx = v.cx, cy = v.cy, phone = (ctx.host.clientWidth || 900) < 560;
      frame(ctx); st.ah.replaceChildren(); const C = circulation(I1, I2, k, cx, cy, R), w1 = share(-XW, k, cx, cy, R), w2 = share(XW, k, cx, cy, R), enc = w1 * I1 + w2 * I2, mx = Math.max(1e-6, ...C.pts.map((p) => Math.abs(p[1])));
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`Two long copper rods, 1 cm thick, pass through a board of compasses 1 cm apart. The needles show only the direction of the field. The Earth’s field is left out.${flat ? '' : ' Drag the gold ball to move the path.'}`, tx`太さ 1 cm の長い銅の棒 2 本が、1 cm おきに方位磁針を並べた板を貫いています。針が示すのは磁場の向きだけです。地磁気は除いてあります。${flat ? '' : '金色の玉をドラッグすると経路が動きます。'}`)); })();
      L.setText(st.cap2, T('The part of the field along the path, once round. The area above zero minus the area below is the total.', '経路を 1 周するときの、経路に沿った磁場の成分です。0 より上の面積から下の面積を引いたものが合計です。'));
      L.setText(st.cap3, T('The field across the line through both rods. It grows inside a rod and fades outside. The shaded bands are the rods.', '2 本の棒を通る直線上で、その直線に垂直な磁場です。棒の中では大きくなり、外では弱まります。網かけの帯が棒です。'));
      { const ym = mx * 1.15; st.g2.replaceChildren(); const f = L.fig(st.g2, { x: [0, C.len], y: [-ym, ym], aspect: 0.72, maxH: 300, xlabel: T('distance along the path (cm)', '経路に沿った距離 (cm)'), ylabel: T('field along it (µT)', '経路方向の磁場 (µT)') }); const q = C.pts.filter((_, i) => i % 4 === 0); f.area(q.map((p) => [p[0], Math.max(0, p[1])]), { c: 'pos', base: 0, fo: 0.35 }); f.area(q.map((p) => [p[0], Math.min(0, p[1])]), { c: 'neg', base: 0, fo: 0.35 }); f.line(q, { c: 'ink', w: 1.8 }); f.hline(0, { c: 'muted', w: 1.2, dash: false }); }
      { const pts = L.sample(-6, 6, 480, (x) => pairB(I1, I2, x, 0)[1]), ym = Math.max(20, ...pts.map((p) => Math.abs(p[1]))) * 1.1; st.g3.replaceChildren(); const f = L.fig(st.g3, { x: [-6, 6], y: [-ym, ym], aspect: 0.72, maxH: 300, xlabel: T('position x (cm)', '位置 x (cm)'), ylabel: T('field (µT)', '磁場 (µT)') }); for (const x of [-XW, XW]) f.rect(x - RW, -ym, 2 * RW, 2 * ym, { c: 'c2', fill: 'c2', fo: 0.18, nostroke: true, layer: 'under' }); f.hline(0, { c: 'muted', w: 1.2, dash: false }); f.line(pts, { c: 'c1', w: 2.4 }); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'pos', label: T('field along the path', '磁場が経路と同じ向き') }, { c: 'neg', label: T('field against the path', '磁場が経路と逆向き') }]);
      const part = [w1, w2].some((w) => w > 0.001 && w < 0.999);
      ctx.readout([
        { k: tx`\(\oint\mathbf B\cdot d\boldsymbol\ell\)`, v: `\\(${nt(C.C, 2)}\\ \\mathrm{\\mu T\\,m}\\)`, tone: 'key' },
        { k: T('current inside the path', '経路の内側の電流'), v: fcur(enc) },
        { k: tx`\(\mu_0I_{\text{in}}\)`, v: `\\(${nt(MU0 * 1e6 * enc, 2)}\\ \\mathrm{\\mu T\\,m}\\)`, tone: 'good' },
        { k: T('strongest field along the path', '経路方向の磁場の最大'), v: uT(mx) },
      ], part ? T('The path cuts through a rod, so only the part of its current that runs inside counts.', '経路が棒を横切っているので、内側を流れる分の電流だけが数えられます。')
        : w1 + w2 < 0.001 ? T('No current passes through the path. The field on it is not zero, but what is gained on one stretch is lost on another.', '経路の内側に電流はありません。経路の上の磁場は 0 ではありませんが、ある区間で増えた分が別の区間で失われます。')
          : w1 + w2 > 1.999 ? Math.abs(enc) < 1e-9 ? T('The two currents cancel, so the total is zero although the field is not.', '2 つの電流が打ち消し合うので、磁場は 0 でなくても合計は 0 です。') : T('Both rods are inside, so their currents are added with their signs.', '2 本とも内側にあるので、電流を符号つきで足します。') : T('Move the path or change its shape: as long as it goes round the same rod once, the total stays the same.', '経路を動かしたり形を変えたりしてみてください。同じ棒を 1 周しているかぎり、合計は変わりません。'));
      const sc = (x, y, z = 0) => [x * K2, y * K2, z * K2], pt = (q, z = ZP) => { const p = loopPt(k, cx, cy, R, q); return sc(p[0], p[1], z); };
      const comp = []; for (let i = -6; i <= 6; i++) for (let j = -4; j <= 4; j++) { if (Math.min(Math.hypot(i + XW, j), Math.hypot(i - XW, j)) < RW + 0.42) continue; const b = pairB(I1, I2, i, j), n = Math.hypot(...b); comp.push([i, j, n > 0.01 ? Math.atan2(b[1], b[0]) : null]); }
      const Q3 = (x, y, z = 0) => [x + 0.32 * y, 0.5 * y + z * 0.85];
      const drawFlat = () => {
        st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-8.6, 8.6], y: [-4.2, 4.6], equal: true, axes: false, grid: false, maxH: 440 }); f.poly([[-6.7, -4.7], [6.7, -4.7], [6.7, 4.7], [-6.7, 4.7]].map((p) => Q3(...p)), { c: 'muted', fill: 'muted', fo: 0.1, w: 1 });
        for (const [x, I] of [[-XW, I1], [XW, I2]]) { f.seg(Q3(x, 0, -3.4), Q3(x, 0, 3.4), { c: 'c2', w: 13, op: 0.75 }); if (I) f.arrow(Q3(x, 0, I > 0 ? -1.4 : 1.6), Q3(x, 0, I > 0 ? 3 : -2.8), { c: 'ink', w: 2.4 }); }
        for (const [x, y, q] of comp) if (q !== null) { const u = [0.4 * Math.cos(q), 0.4 * Math.sin(q)]; f.seg(Q3(x - u[0], y - u[1]), Q3(x, y), { c: 'muted', w: 3 }); f.seg(Q3(x, y), Q3(x + u[0], y + u[1]), { c: 'pos', w: 3 }); } else f.dot(...Q3(x, y), { c: 'muted', r: 2 });
        const n = C.pts.length; for (let i = 0; i < 120; i++) { const a = loopPt(k, cx, cy, R, (TAU * i) / 120), b = loopPt(k, cx, cy, R, (TAU * (i + 1)) / 120); f.seg(Q3(...a), Q3(...b), { c: C.pts[Math.floor((i + 0.5) * (n / 120))][1] >= 0 ? 'pos' : 'neg', w: 4.5 }); }
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.6, maxH: 560, camera: phone ? [2.3, -11.9, 8.1] : [1.8, -8.2, 5.4], target: [0, 0, -0.1], fov: 33,
        label: T('Two current-carrying copper rods through a board of compass needles, with a closed path drawn round one of them. Drag to rotate; drag the gold ball to move the path.', '方位磁針を並べた板を貫く 2 本の銅の棒と、その 1 本を囲む閉じた経路の 3D 図。ドラッグで回転、金色の玉で経路を動かせます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE; S.box([6.7, 4.7, 0.08], [0, 0, -0.04], { c: S.dark ? '#4a443b' : '#e6dcc8', rough: 0.75, coat: 0.1 });
          for (const x of [-XW, XW]) { const m = new TH.Mesh(new TH.CylinderGeometry(RW * K2, RW * K2, 3.6, 40), S.mat(COPPER, { metal: 0.95, rough: 0.3, coat: 0.3 })); m.rotation.x = PI / 2; m.position.set(x * K2, 0, 0); m.castShadow = true; S.add(m); }
          st.ia = [-XW, XW].map((x) => S.arrow([x * K2, 0, 1.8], [0, 0, 0.6], { c: 'c2', r: 0.07, head: 0.28 })); st.il = [-XW, XW].map((x, i) => S.label(`\\(I_${i + 1}\\)`, [x * K2 + 0.22, 0, 2.1], { c: 'c2' }));
          // compasses: a white dial in a dark rim, a brass pin and a two-colored needle
          const n = 117, inst = (geo, mat) => { const m = new TH.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = true; S.add(m); return m; };
          const dial = new TH.CylinderGeometry(0.2, 0.2, 0.02, 28); dial.rotateX(PI / 2); dial.translate(0, 0, 0.012); const rim = new TH.TorusGeometry(0.2, 0.014, 8, 32); rim.translate(0, 0, 0.022); const pin = new TH.CylinderGeometry(0.012, 0.016, 0.05, 10); pin.rotateX(PI / 2); pin.translate(0, 0, 0.045);
          const half = (sg) => { const g = new TH.BufferGeometry(), a = 0.17 * sg, w = 0.036, h = 0.014, z = 0.062, P0 = [[0, w, z], [0, -w, z], [a, 0, z], [0, 0, z + h], [0, 0, z - h]], F = [[0, 3, 2], [3, 1, 2], [1, 4, 2], [4, 0, 2]], q = []; for (const t of F) for (const i of sg > 0 ? t : [t[1], t[0], t[2]]) q.push(...P0[i]); g.setAttribute('position', new TH.Float32BufferAttribute(q, 3)); g.computeVertexNormals(); return g; };
          st.im = [inst(dial, S.mat(S.dark ? '#cfcac0' : '#fbfaf6', { rough: 0.6, coat: 0.2 })), inst(rim, S.mat('#8d8a84', { metal: 0.9, rough: 0.3 })), inst(pin, S.mat('#b08d3c', { metal: 0.9, rough: 0.3 })), inst(half(1), S.mat('#c22f2a', { rough: 0.35 })), inst(half(-1), S.mat('#3b4148', { rough: 0.35, metal: 0.4 }))];
          st.col = { p: S.colour('pos').clone(), n: S.colour('neg').clone(), m: S.colour('muted').clone() };
          st.pa = S.sweep(() => [0, 0, 0], () => S.ring(0.045, 10), { n: 180, rough: 0.35, colour: () => st.col.m });
          st.dir = S.arrow([0, 0, 0], [1, 0, 0], { c: 'ink', r: 0.05, head: 0.2 });
          st.ph = S.handle([0, 0, 0], { c: 'hl', r: 0.1, plane: [[0, 0, 1], [0, 0, ZP * K2]], onDrag: (w) => { const q = st.hq, r = st.hr, x = clamp(Math.round((w.x / K2 - r * Math.cos(q)) * 10) / 10, -4, 4), y = clamp(Math.round((w.y / K2 - r * Math.sin(q)) * 10) / 10, -2.5, 2.5); ctx.set('cx', x, true); ctx.set('cy', y); return sc(x + r * Math.cos(q), y + r * Math.sin(q), ZP); } });
        },
        update(S) {
          const TH = S.THREE, M = new TH.Matrix4(), q = new TH.Quaternion(), z = new TH.Vector3(0, 0, 1), one = new TH.Vector3(1, 1, 1); comp.forEach(([x, y, a], i) => { q.setFromAxisAngle(z, a ?? 0); M.compose(new TH.Vector3(x * K2, y * K2, 0), q, one); st.im.forEach((m) => m.setMatrixAt(i, M)); }); st.im.forEach((m) => { m.count = comp.length; m.instanceMatrix.needsUpdate = true; });
          const n = C.pts.length; st.pa.update((u) => pt(TAU * u), () => S.ring(0.045, 10), (u) => { const b = C.pts[Math.min(n - 1, Math.floor(u * n))][1] / mx, c = st.col.m.clone(); return c.lerp(b >= 0 ? st.col.p : st.col.n, Math.min(1, 0.35 + 2 * Math.abs(b))); });
          [I1, I2].forEach((I, i) => { const x = (i ? XW : -XW) * K2, l = 0.35 + 0.35 * Math.min(1, Math.abs(I) / 20); st.ia[i].visible = !!I; if (I) st.ia[i].set([x, 0, I > 0 ? 1.8 : 1.87 + l], [0, 0, I > 0 ? l : -l]); st.il[i].set([x + 0.3, 0, 2.15], I ? undefined : `\\(I_${i + 1}=0\\)`); if (I) st.il[i].set([x + 0.3, 0, 2.15], `\\(I_${i + 1}\\)`); });
          st.hq = -PI / 2; st.hr = R * RAD[k](st.hq); st.ph.at(pt(st.hq)); const a = pt(-0.5), b = pt(-0.42), d = unit(sub(b, a)); st.dir.set(a, mul(d, 0.34)); S._floorZ = -1.85; S.fitStage?.(); S.invalidate();
        },
        fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };

  /* ================= 3. the vector potential of a solenoid (3D) ================= */
  const K3 = 0.6;
  D['ms-potential'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, I = v.I, a = v.a, R = v.R, cx = v.cx, cy = v.cy, d = Math.hypot(cx, cy), phone = (ctx.host.clientWidth || 900) < 560;
      frame(ctx); st.ah.replaceChildren(); const B = solB(I), C = circA(I, a, cx, cy, R), F = flux(I, a, R, d), Fa = flux(I, a, 99, 0), out = d >= a + R - 1e-9, round = d + a <= R + 1e-9;
      const far = [cx, cy].map((x) => (d > 1e-9 ? x * (1 + R / d) : x)), rq = d > 1e-9 ? d + R : R, Bq = rq > a ? 0 : B;
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`A long coil with 10 turns per cm, cut open at the level of the ring so that you can look inside. Blue arrows are \(\mathbf B\), orange arrows are \(\mathbf A\), each drawn to its own scale.${flat ? '' : ' Drag the gold ball to move the ring.'}`, tx`1 cm あたり 10 回巻きの長いコイルを、中が見えるように輪の高さで切って描いています。青い矢印は \(\mathbf B\)、オレンジの矢印は \(\mathbf A\) で、それぞれ別の縮尺です。${flat ? '' : '金色の玉をドラッグすると輪が動きます。'}`)); })();
      L.setText(st.cap2, T(tx`\(B\) and \(A\) against the distance from the axis, each as a share of its largest value. \(B\) stops at the wire. \(A\) goes on.`, tx`軸からの距離に対する \(B\) と \(A\) です。それぞれ最大値に対する割合で示します。\(B\) は導線の所で終わりますが、\(A\) は続きます。`));
      L.setText(st.cap3, T('What the ring collects when its center is moved away from the axis. Drag the point.', '輪の中心を軸から離していったときに、輪に沿って集まる量です。点をドラッグできます。'));
      { st.g2.replaceChildren(); const f = L.fig(st.g2, { x: [0, 6], y: [0, 1.18], aspect: 0.72, maxH: 300, xlabel: T('distance from the axis (cm)', '軸からの距離 (cm)'), ylabel: T('share of maximum', '最大値に対する割合') }); f.rect(0, 0, a, 1.18, { c: 'c1', fill: 'c1', fo: 0.08, nostroke: true, layer: 'under' }); f.line([[0, 1], [a, 1], [a, 0], [6, 0]], { c: 'c1', w: 2.6 }); f.line(L.sample(0, 6, 300, (r) => (r < a ? r / a : a / r)), { c: 'c2', w: 2.6 }); }
      { const ym = Math.max(0.2, Math.abs(flux(I, a, R, 0))) * 1.2, sg = I < 0 ? -1 : 1; st.g3.replaceChildren(); const f = L.fig(st.g3, { x: [0, 5], y: sg > 0 ? [-0.08 * ym, ym] : [-ym, 0.08 * ym], aspect: 0.72, maxH: 300, xlabel: T('center of the ring from the axis (cm)', '輪の中心の軸からの距離 (cm)'), ylabel: T('total round the ring (µWb)', '輪 1 周の合計 (µWb)') }); f.hline(0, { c: 'muted', w: 1.2, dash: false }); f.line(L.sample(0, 5, 260, (x) => flux(I, a, R, x)), { c: 'hl', w: 2.8 }); f.handle(d, C, { c: 'hl', r: 8, label: 'd', axis: 'x', onDrag: (x) => { const u = d > 1e-6 ? [cx / d, cy / d] : [1, 0], t = clamp(x, 0, 4.4); ctx.set('cx', clamp(u[0] * t, -4, 4), true); ctx.set('cy', clamp(u[1] * t, -2, 2)); } }); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T(tx`magnetic field \(\mathbf B\)`, tx`磁場 \(\mathbf B\)`) }, { c: 'c2', label: T(tx`vector potential \(\mathbf A\)`, tx`ベクトルポテンシャル \(\mathbf A\)`) }, { c: 'hl', label: T('the ring', '輪') }]);
      ctx.readout([
        { k: T('field inside the coil', 'コイルの中の磁場'), v: `\\(${nt(B, 2)}\\ \\mathrm{mT}\\)` },
        { k: tx`\(\oint\mathbf A\cdot d\boldsymbol\ell\)`, v: `\\(${nt(C, 3)}\\ \\mathrm{\\mu Wb}\\)`, tone: 'key' },
        { k: T('flux through the ring', '輪を貫く磁束'), v: `\\(${nt(F, 3)}\\ \\mathrm{\\mu Wb}\\)`, tone: 'good' },
        { k: T(tx`\(B\) and \(A\) at the far side of the ring`, tx`輪の最も外側での \(B\) と \(A\)`), v: `\\(${nt(Bq, 2)}\\ \\mathrm{mT},\\ ${nt(solA(I, a, rq), 1)}\\ \\mathrm{\\mu T\\,m}\\)` },
      ], !I ? T('Without a current there is neither field nor potential.', '電流がなければ、磁場もベクトルポテンシャルもありません。') : out ? T('The ring does not go round the coil. It meets the arrows forwards on one side and backwards on the other, and the total is zero.', '輪はコイルを囲んでいません。一方の側では矢印に沿い、反対側では逆らうので、合計は 0 です。') : round ? T(tx`The ring goes round the whole coil. \(\mathbf B\) is zero everywhere on the ring, yet the total equals all the flux inside, \(${nt(Fa, 3)}\ \mathrm{\mu Wb}\).`, tx`輪はコイル全体を囲んでいます。輪の上ではどこでも \(\mathbf B\) は 0 ですが、合計は中の磁束の全部 \(${nt(Fa, 3)}\ \mathrm{\mu Wb}\) に等しくなります。`) : T('Only the part of the flux that passes through the ring counts.', '輪を貫く分の磁束だけが数えられます。'));
      const arrA = () => { const o = [], sA = 1.25 / solA(3, a, a); for (const r of [0.5 * a, a + 0.35, a + 1.15, a + 2.1, a + 3.2]) { const n = r < a ? 6 : Math.round(5 + 3.1 * r); for (let i = 0; i < n && o.length < 80; i++) { const q = (TAU * (i + 0.5 * (n % 2))) / n, l = solA(I, a, r) * sA, u = [-Math.sin(q), Math.cos(q)]; o.push([[r * Math.cos(q) - (u[0] * l) / 2, r * Math.sin(q) - (u[1] * l) / 2], [u[0] * l, u[1] * l]]); } } return o; };
      const spots = [[0, 0], ...L.seq(6, (i) => [0.62 * a * Math.cos((TAU * i) / 6 + 0.3), 0.62 * a * Math.sin((TAU * i) / 6 + 0.3)])], lb = (B / 3.77) * 1.0;
      const inter = () => { const e = d > 1e-9 ? [cx / d, cy / d] : [1, 0], lo = Math.max(-a, d - R), hi = Math.min(a, d + R); if (hi - lo < 1e-6) return null; const m = mul(e, (lo + hi) / 2), ray = (o, r, u) => { const b = o[0] * u[0] + o[1] * u[1], c = o[0] * o[0] + o[1] * o[1] - r * r; return -b + Math.sqrt(Math.max(0, b * b - c)); }; return (q) => { const u = [Math.cos(q), Math.sin(q)], t = Math.min(ray(m, a, u), ray(sub(m, [cx, cy]), R, u)); return [m[0] + t * u[0], m[1] + t * u[1], m]; }; };
      const sc = (x, y, z = 0) => [x * K3, y * K3, z * K3], Q3 = (x, y, z = 0) => [x + 0.25 * y, 0.52 * y + 0.8 * z];
      const drawFlat = () => {
        st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-6.6, 6.6], y: [-4.2, 4.2], equal: true, axes: false, grid: false, maxH: 440 }), circ = (x, y, r, z = 0, q0 = 0, q1 = TAU) => L.seq(73, (i) => { const q = q0 + ((q1 - q0) * i) / 72; return Q3(x + r * Math.cos(q), y + r * Math.sin(q), z); });
        for (let i = 11; i >= 1; i--) f.line(circ(0, 0, a, -i * 0.25, PI, TAU), { c: 'c2', w: 2, op: 0.55 }); f.poly(circ(0, 0, a), { c: 'c1', fill: 'c1', fo: 0.12, w: 2 }); const g = inter(); if (g) f.poly(L.seq(72, (i) => { const p = g((TAU * i) / 72); return Q3(p[0], p[1]); }), { c: 'hl', fill: 'hl', fo: 0.3, w: 0.5 });
        if (I) { for (const [p, l] of arrA()) { const u = [1.3 * l[0], 1.3 * l[1]], q = Q3(...u); if (Math.hypot(...q) > 0.3) f.arrow(Q3(...p), Q3(p[0] + u[0], p[1] + u[1]), { c: 'c2', w: 2 }); } for (const p of spots) f.arrow(Q3(...p), Q3(p[0], p[1], lb), { c: 'c1', w: 2.6 }); } f.line(circ(cx, cy, R), { c: 'hl', w: 4.5 });
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.92 : 0.6, maxH: 560, camera: phone ? [2.2, -10.8, 7.4] : [1.7, -7.4, 5.1], target: [0, 0, -0.3], fov: 34,
        label: T('A long coil cut open, with the field inside it, the vector potential circling round it and a gold ring. Drag to rotate; drag the gold ball to move the ring.', '切り開いた長いコイルと、その中の磁場、まわりを回るベクトルポテンシャル、金色の輪の 3D 図。ドラッグで回転、金色の玉で輪を動かせます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE; st.co = S.tube([[0, 0, 0], [0, 0, 1]], { c: COPPER, metal: 0.95, rough: 0.3, coat: 0.3, r: 0.029, radial: 8, segments: 1300 });
          st.fm = S.surface((u, w) => [u, w, 0], { u: [0, 1], v: [0, 1], nu: 1, nv: 72, c: S.dark ? '#8f8a80' : '#efe9db', rough: 0.7, coat: 0.1 });
          st.ov = S.surface((u, w) => [u, w, 0], { u: [0, 1], v: [0, 1], nu: 2, nv: 96, c: 'hl', opacity: 0.4, rough: 0.7, coat: 0 }); st.ov.castShadow = false;
          st.ba = L.seq(7, () => S.arrow([0, 0, 0], [0, 0, 1], { c: 'c1', r: 0.035, head: 0.2 })); st.aa = L.seq(80, () => S.arrow([0, 0, 0], [1, 0, 0], { c: 'c2', r: 0.026, head: 0.17 }));
          st.rg = S.tube([[0, 0, 0], [0, 0, 1]], { c: 'hl', r: 0.035, closed: true, segments: 160, metal: 0.5, rough: 0.25 });
          st.ph = S.handle([0, 0, 0], { c: 'hl', r: 0.11, plane: [[0, 0, 1], [0, 0, 0.06]], onDrag: (w) => { const r = st.R, x = clamp(Math.round((w.x / K3) * 10) / 10, -4, 4), y = clamp(Math.round((w.y / K3 + r) * 10) / 10, -2, 2); ctx.set('cx', x, true); ctx.set('cy', y); return sc(x, y - r, 0.1); } });
          st.lb = S.label(tx`\(\mathbf B\)`, [0, 0, 1], { c: 'c1' }); st.la = S.label(tx`\(\mathbf A\)`, [2, 0, 0], { c: 'c2' }); void TH;
        },
        update(S) {
          st.R = R; const key = a; if (st.key !== key || st.kS !== S) { st.key = key; st.kS = S; const H = 3.2, n = H * 10; st.co.update(L.seq(n * 24 + 1, (i) => { const q = (TAU * i) / 24; return sc((a + 0.05) * Math.cos(q), (a + 0.05) * Math.sin(q), -H + (H - 0.05) * (i / (n * 24))); })); st.fm.update((u, w) => sc((a - 0.01) * Math.cos(TAU * w), (a - 0.01) * Math.sin(TAU * w), -H - 0.1 + (H + 0.1) * u)); }
          const g = inter(); st.ov.visible = !!g && !!I; if (g) st.ov.update((u, w) => { const p = g(TAU * w), m = p[2]; return sc(m[0] + u * (p[0] - m[0]), m[1] + u * (p[1] - m[1]), 0.0); });
          st.ba.forEach((m, i) => { m.visible = !!I; if (I) m.set(sc(...spots[i], lb > 0 ? 0 : -lb), sc(0, 0, lb)); }); const L0 = I ? arrA() : []; st.aa.forEach((m, i) => { if (L0[i]) m.set(sc(...L0[i][0], 0.06), sc(...L0[i][1])); else m.visible = false; });
          st.rg.update(L.seq(120, (i) => sc(cx + R * Math.cos((TAU * i) / 120), cy + R * Math.sin((TAU * i) / 120), 0.1))); st.ph.at(sc(cx, cy - R, 0.1));
          st.lb.show(!!I).set(sc(0, 0, Math.abs(lb) + 0.35)); st.la.show(!!I).set(sc((a + 3.2) * 0.74 + 0.3, (a + 3.2) * 0.74, 0.3)); S._floorZ = -3.35 * K3; S.fitStage?.(); S.invalidate();
        },
        fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };
})();
