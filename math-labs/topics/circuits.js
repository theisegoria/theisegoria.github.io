'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const ft = (x, d = 3) => { const a = Math.abs(x); if (a >= 1e5 || (a > 0 && a < 1e-3)) { const [m, e] = x.toExponential(2).split('e'); return m + '\\times10^{' + Number(e) + '}'; } return fmt(x, d).replace('−', '-'); };
  // a value with an SI prefix, as TeX
  const si = (x, unit, d = 3) => { const a = Math.abs(x); const P = [[1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, '\\mu '], [1e-9, 'n']]; for (const [k, p] of P) if (a >= k * 0.9995 || k === 1e-9) return `${ft(x / k, d)}\\ \\mathrm{${p}${unit}}`; return `${ft(x, d)}\\ \\mathrm{${unit}}`; };

  /* ---------------- models (no DOM) ---------------- */
  function solve(A, y) {
    const n = y.length, M2 = A.map((r, i) => [...r, y[i]]);
    for (let k = 0; k < n; k++) { let p = k; for (let i = k + 1; i < n; i++) if (Math.abs(M2[i][k]) > Math.abs(M2[p][k])) p = i; [M2[k], M2[p]] = [M2[p], M2[k]]; for (let i = k + 1; i < n; i++) { const f = M2[i][k] / M2[k][k]; for (let j = k; j <= n; j++) M2[i][j] -= f * M2[k][j]; } }
    const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M2[i][n]; for (let j = i + 1; j < n; j++) s -= M2[i][j] * x[j]; x[i] = s / M2[i][i]; }
    return x;
  }
  // nodal analysis: nodes 0..N-1, resistors [a, b, R], fixed potentials {node: volts}; returns node voltages, branch currents a -> b,
  // the conductance matrix G of the free nodes and its right-hand side
  function nodal(N, res, fixed) {
    const free = [], idx = new Array(N).fill(-1);
    for (let i = 0; i < N; i++) if (!(i in fixed)) { idx[i] = free.length; free.push(i); }
    const m = free.length, G = Array.from({ length: m }, () => new Array(m).fill(0)), rhs = new Array(m).fill(0);
    for (const [a, b, R] of res) {
      const g = 1 / R;
      for (const [p, q] of [[a, b], [b, a]]) { if (idx[p] < 0) continue; G[idx[p]][idx[p]] += g; if (idx[q] >= 0) G[idx[p]][idx[q]] -= g; else rhs[idx[p]] += g * fixed[q]; }
    }
    const x = m ? solve(G, rhs) : [], v = new Array(N).fill(0);
    for (let i = 0; i < N; i++) v[i] = idx[i] >= 0 ? x[idx[i]] : fixed[i];
    return { v, I: res.map(([a, b, R]) => (v[a] - v[b]) / R), G, rhs, free };
  }
  // the Wheatstone bridge: node 0 = ground, 1 = A (battery +), 2 = B, 3 = C. R1 A-B, R2 A-C, R3 B-0, R4 C-0, R5 B-C
  function bridge(V, R1, R2, R3, R4, R5) {
    const res = [[1, 2, R1], [1, 3, R2], [2, 0, R3], [3, 0, R4], [2, 3, R5]], S = nodal(4, res, { 0: 0, 1: V });
    const Is = S.I[0] + S.I[1], P = S.I.reduce((s, I, k) => s + I * I * res[k][2], 0);
    return { ...S, res, Is, Ps: V * Is, P, Req: V / Is, balance: (R2 * R3) / R1 };
  }

  /* 2. first-order transients */
  function transient(mode, R, C, Lh, V) {                                     // mode 0 RC charging, 1 RC discharging, 2 RL rise
    const tau = mode === 2 ? Lh / R : R * C;
    const x = (t) => (mode === 1 ? Math.exp(-t / tau) : 1 - Math.exp(-t / tau));
    if (mode === 2) return { tau, Iinf: V / R, i: (t) => (V / R) * x(t), vL: (t) => V * Math.exp(-t / tau), E: 0.5 * Lh * (V / R) ** 2 };
    return { tau, vC: (t) => V * x(t), vR: (t) => (mode === 0 ? V : -V) * Math.exp(-t / tau), i: (t) => (mode === 0 ? 1 : -1) * (V / R) * Math.exp(-t / tau), E: 0.5 * C * V * V };
  }
  // explicit Euler for dv/dt = (V - v)/tau, to compare with the exact exponential
  function eulerRC(V, tau, h, tEnd, v0 = 0) { let v = v0; const out = [[0, v]]; for (let t = h; t <= tEnd + 1e-12; t += h) { v += (h * (V - v)) / tau; out.push([t, v]); } return out; }

  /* 3. the series RLC circuit driven at frequency f */
  function rlc(R, Lh, C, f, V0 = 10) {
    const w = TAU * f, X = w * Lh - 1 / (w * C), Z = Math.hypot(R, X), I = V0 / Z, phi = Math.atan2(X, R), f0 = 1 / (TAU * Math.sqrt(Lh * C)), Q = Math.sqrt(Lh / C) / R;
    return { w, X, Z, I, phi, f0, Q, bw: f0 / Q, VR: I * R, VL: I * w * Lh, VC: I / (w * C), P: 0.5 * I * I * R, XL: w * Lh, XC: 1 / (w * C) };
  }
  const halfPower = (Q) => { const s = 1 / (2 * Q), r = Math.sqrt(1 + s * s); return [r - s, r + s]; };   // u = f/f0 where P falls to half

  const M = { solve, nodal, bridge, transient, eulerRC, rlc, halfPower };
  (window.LabModels = window.LabModels || {})['circuits'] = M;

  /* ---------------- schematic drawing ---------------- */
  const zig = (f, a, b, o = {}) => {                                           // a resistor between a and b
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux, body = Math.min(o.body ?? 0.9, len * 0.7), s0 = (len - body) / 2, amp = o.amp ?? 0.13, k = 6, pts = [a];
    pts.push([a[0] + ux * s0, a[1] + uy * s0]);
    for (let i = 0; i < k; i++) { const s = s0 + (body * (i + 0.5)) / k, sg = i % 2 ? -1 : 1; pts.push([a[0] + ux * s + nx * amp * sg, a[1] + uy * s + ny * amp * sg]); }
    pts.push([a[0] + ux * (s0 + body), a[1] + uy * (s0 + body)]); pts.push(b);
    f.line(pts, { c: o.c ?? 'ink', w: o.w ?? 2 });
  };
  const cap = (f, a, b, o = {}) => {                                           // a capacitor: two plates across the line a-b
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux, g = o.gap ?? 0.12, pl = o.plate ?? 0.32, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const p1 = [m[0] - ux * g / 2, m[1] - uy * g / 2], p2 = [m[0] + ux * g / 2, m[1] + uy * g / 2];
    f.seg(a, p1, { c: 'ink', w: 2 }); f.seg(p2, b, { c: 'ink', w: 2 });
    f.seg([p1[0] + nx * pl, p1[1] + ny * pl], [p1[0] - nx * pl, p1[1] - ny * pl], { c: 'ink', w: 3.2 }); f.seg([p2[0] + nx * pl, p2[1] + ny * pl], [p2[0] - nx * pl, p2[1] - ny * pl], { c: 'ink', w: 3.2 });
    return { p1, p2, n: [nx, ny], u: [ux, uy] };
  };
  const coil = (f, a, b, o = {}) => {                                          // an inductor: four loops
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux, body = Math.min(0.9, len * 0.7), s0 = (len - body) / 2, k = 4, r = body / (2 * k), pts = [a, [a[0] + ux * s0, a[1] + uy * s0]];
    for (let i = 0; i < k; i++) for (let j = 0; j <= 16; j++) { const t = PI - (PI * j) / 16, c = s0 + r * (2 * i + 1) + r * Math.cos(t), h = r * 1.3 * Math.sin(t); pts.push([a[0] + ux * c + nx * h, a[1] + uy * c + ny * h]); }
    pts.push(b); f.line(pts, { c: 'ink', w: 2 });
  };
  const cell = (f, a, b) => {                                                  // a battery between a (negative) and b (positive)
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const n1 = [m[0] - ux * 0.07, m[1] - uy * 0.07], p1 = [m[0] + ux * 0.07, m[1] + uy * 0.07];
    f.seg(a, n1, { c: 'ink', w: 2 }); f.seg(p1, b, { c: 'ink', w: 2 });
    f.seg([n1[0] + nx * 0.14, n1[1] + ny * 0.14], [n1[0] - nx * 0.14, n1[1] - ny * 0.14], { c: 'ink', w: 4 });
    f.seg([p1[0] + nx * 0.3, p1[1] + ny * 0.3], [p1[0] - nx * 0.3, p1[1] - ny * 0.3], { c: 'ink', w: 2 });
  };
  const wire = (f, pts) => f.line(pts, { c: 'ink', w: 2 });
  // an arrow showing a current I along the direction from a to b (reversed if I < 0), size growing with |I|
  const flow = (f, a, b, I, Imax, c = 'c2') => {
    if (Math.abs(I) < 1e-9 * (Imax || 1)) return;
    const s = I >= 0 ? 1 : -1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ux = (s * dx) / len, uy = (s * dy) / len, h = 0.16 + 0.3 * Math.min(1, Math.abs(I) / (Imax || 1));
    f.arrow([m[0] - ux * h, m[1] - uy * h], [m[0] + ux * h, m[1] + uy * h], { c, w: 1.6 + 3.2 * Math.min(1, Math.abs(I) / (Imax || 1)) });
  };

  /* ================= 1. Kirchhoff's laws on a bridge network, solved as a linear system ================= */
  const NA = [0, 2], NB = [-1.8, 0], NC = [1.8, 0], NG = [0, -2];
  D['ckt-kirchhoff'] = {
    render(ctx, v) {
      const V = clamp(v.V, 1, 12), Rs = [v.R1, v.R2, v.R3, v.R4, v.R5].map((r) => clamp(r, 10, 1000)), S = bridge(V, ...Rs), I5 = S.I[4];
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`A Wheatstone bridge: five resistors and a \(${fmt(V, 1)}\ \mathrm V\) battery. Node voltages come from Kirchhoff's current law at \(B\) and \(C\); arrows show each branch current, thicker for larger currents. When \(R_1/R_3=R_2/R_4\) no current crosses the bridge resistor \(R_5\).`, tx`ホイートストンブリッジです。5 つの抵抗と \(${fmt(V, 1)}\ \mathrm V\) の電池からなります。節点の電圧は \(B\) と \(C\) でのキルヒホッフの電流則から求まり、矢印は各枝の電流を示し、電流が大きいほど太くなります。\(R_1/R_3=R_2/R_4\) のとき、橋の抵抗 \(R_5\) には電流が流れません。`));
      const f = L.fig(c1, { x: [-4.6, 3.9], y: [-3.05, 3.05], equal: true, axes: false, grid: false, maxH: 440 });
      wire(f, [NA, [0, 2.6], [-3.5, 2.6], [-3.5, 0.55]]); cell(f, [-3.5, -0.55], [-3.5, 0.55]); wire(f, [[-3.5, -0.55], [-3.5, -2.6], [0, -2.6], NG]);
      const ends = [[NA, NB], [NA, NC], [NB, NG], [NC, NG], [NB, NC]], Imax = Math.max(...S.I.map(Math.abs), Math.abs(S.Is));
      ends.forEach(([a, b], k) => zig(f, a, b, { c: k === 4 ? 'c4' : 'ink', w: k === 4 ? 2.4 : 2 }));
      ends.forEach(([a, b], k) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), off = k === 4 ? [0, 0.42] : [(-dy / len) * (k % 2 ? -0.42 : 0.42), (dx / len) * (k % 2 ? -0.42 : 0.42)];
        flow(f, [a[0] + off[0], a[1] + off[1]], [b[0] + off[0], b[1] + off[1]], S.I[k], Imax, k === 4 ? 'c4' : 'c2');
        const m = [(a[0] + b[0]) / 2 - off[0] * (k === 4 ? 1.15 : 1.7), (a[1] + b[1]) / 2 - off[1] * (k === 4 ? 1.15 : 1.7)];
        f.text(m[0], m[1], tx`\(R_${k + 1}=${fmt(Rs[k], 0)}\,\Omega\)`, { anchor: 'middle', dy: k === 4 ? 18 : 5, small: true, c: k === 4 ? 'c4' : 'muted', layer: 'main' });
      });
      flow(f, [-3.15, -1.7], [-3.15, -0.9], S.Is, Imax, 'c2');
      f.text(-3.5, 0, tx`\(${fmt(V, 1)}\,\mathrm V\)`, { anchor: 'end', dx: -12, dy: 5, small: true, layer: 'main' });
      [[NA, 'A', S.v[1], 'start'], [NB, 'B', S.v[2], 'end'], [NC, 'C', S.v[3], 'start'], [NG, '0', 0, 'start']].forEach(([p, nm, vv, an]) => {
        f.dot(p[0], p[1], { c: 'hl', r: 5.5, layer: 'main' });
        f.text(p[0], p[1], tx`\(V_${nm}=${fmt(vv, 2)}\,\mathrm V\)`, { anchor: an, dx: an === 'end' ? -8 : 10, dy: nm === 'A' ? -6 : nm === '0' ? 16 : -14, small: true, layer: 'main' });
      });
      L.h('p', 'lab-cap', c2, T(tx`The current through the bridge, \(I_5\), as \(R_4\) is varied with the others fixed. It changes sign at the balance point \(R_4=R_2R_3/R_1=${fmt(S.balance, 0)}\,\Omega\): that is how a bridge measures an unknown resistance against three known ones. Drag the gold point.`, tx`ほかを固定して \(R_4\) を変えたときの、橋を流れる電流 \(I_5\) です。平衡点 \(R_4=R_2R_3/R_1=${fmt(S.balance, 0)}\,\Omega\) で符号が変わります。ブリッジはこうして、3 つの既知の抵抗と比べて未知の抵抗を測ります。金色の点をドラッグしてください。`));
      const curve = L.sample(1, 3, 160, (lx) => [lx, 1000 * bridge(V, Rs[0], Rs[1], Rs[2], Math.pow(10, lx), Rs[4]).I[4]]);
      let ym = 0.1; for (const p of curve) ym = Math.max(ym, Math.abs(p[1]));
      const g = L.fig(c2, { x: [1, 3], y: [-ym * 1.15, ym * 1.15], aspect: 0.62, maxH: 280, xlabel: T(tx`\(R_4\ (\Omega)\), logarithmic`, tx`\(R_4\ (\Omega)\)（対数目盛り）`), ylabel: tx`\(I_5\) (mA)`, ticksX: [[1, '10'], [1.5, '32'], [2, '100'], [2.5, '316'], [3, '1k']] });
      g.hline(0, { c: 'muted', w: 1 }); if (S.balance >= 10 && S.balance <= 1000) g.vline(Math.log10(S.balance), { c: 'c4', w: 1.2, dash: '4 4' });
      g.line(curve, { c: 'c4', w: 2.4 });
      g.handle(Math.log10(Rs[3]), 1000 * I5, { c: 'hl', axis: 'x', bounds: [1, 3, -ym * 2, ym * 2], label: T('R4', 'R4'), onDrag: (x) => ctx.set('R4', clamp(Math.round(Math.pow(10, x)), 10, 1000)) });
      const gm = (x) => fmt(1000 * x, 2);
      L.h('p', 'lab-cap', c2, T(tx`Kirchhoff's current law at the two unknown nodes, with conductances in mS and \(V_A=${fmt(V, 1)}\,\mathrm V\) known: \(\begin{pmatrix}${gm(S.G[0][0])}&${gm(S.G[0][1])}\\${gm(S.G[1][0])}&${gm(S.G[1][1])}\end{pmatrix}\begin{pmatrix}V_B\\V_C\end{pmatrix}=\begin{pmatrix}${gm(S.rhs[0])}\\${gm(S.rhs[1])}\end{pmatrix}\)`, tx`未知の 2 つの節点でのキルヒホッフの電流則です。コンダクタンスは mS、\(V_A=${fmt(V, 1)}\,\mathrm V\) は既知です：\(\begin{pmatrix}${gm(S.G[0][0])}&${gm(S.G[0][1])}\\${gm(S.G[1][0])}&${gm(S.G[1][1])}\end{pmatrix}\begin{pmatrix}V_B\\V_C\end{pmatrix}=\begin{pmatrix}${gm(S.rhs[0])}\\${gm(S.rhs[1])}\end{pmatrix}\)`));
      L.legend(ctx.host, [{ c: 'c2', label: T('branch currents', '枝の電流') }, { c: 'c4', label: T(tx`bridge resistor \(R_5\) and its current \(I_5\)`, tx`橋の抵抗 \(R_5\) とその電流 \(I_5\)`) }, { c: 'hl', kind: 'dot', label: T('nodes', '節点') }]);
      const bal = Math.abs(I5) < 1e-6 * Math.abs(S.Is) + 1e-12;
      ctx.readout([
        { k: T(tx`node voltages \(V_B\), \(V_C\)`, tx`節点の電圧 \(V_B\)、\(V_C\)`), v: tx`\(${fmt(S.v[2], 3)},\ ${fmt(S.v[3], 3)}\ \mathrm V\)` },
        { k: T(tx`bridge current \(I_5\) (B to C)`, tx`橋の電流 \(I_5\)（B から C）`), v: tx`\(${si(I5, 'A')}\)`, tone: 'key' },
        { k: T(tx`battery current, equivalent resistance \(R_{\rm eq}\)`, tx`電池の電流、合成抵抗 \(R_{\rm eq}\)`), v: tx`\(${si(S.Is, 'A')},\ ${fmt(S.Req, 1)}\,\Omega\)` },
        { k: T(tx`power: delivered \(VI\), dissipated \(\sum I^2R\)`, tx`電力：供給 \(VI\)、消費 \(\sum I^2R\)`), v: tx`\(${si(S.Ps, 'W')},\ ${si(S.P, 'W')}\)`, tone: 'good' },
      ], bal
        ? T('The bridge is balanced: B and C sit at the same potential, so the bridge resistor carries nothing and could be removed without changing any other current.', 'ブリッジは平衡しています。B と C が同じ電位にあるので、橋の抵抗には何も流れず、取り去ってもほかの電流は変わりません。')
        : T(tx`Kirchhoff's two laws are all there is: currents into each node sum to zero, voltages round each loop sum to zero. With Ohm's law they make a linear system, one equation per unknown node, and the power the battery delivers equals the power the resistors turn into heat.`, tx`あるのはキルヒホッフの 2 つの法則だけです。各節点に流れ込む電流の和は 0、各ループを一周する電圧の和は 0 です。オームの法則と合わせると、未知の節点ごとに 1 本の方程式からなる連立一次方程式になり、電池が供給する電力は抵抗が熱に変える電力に等しくなります。`));
    },
  };

  /* ================= 2. RC and RL transients ================= */
  const MODE = [['RC: charging', 'RC：充電'], ['RC: discharging', 'RC：放電'], ['RL: current rise', 'RL：電流の立ち上がり']];
  D['ckt-transients'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const mode = clamp(Math.round(v.mode), 0, 2), R = clamp(v.R, 100, 10000), C = clamp(v.C, 1, 1000) * 1e-6, Lh = clamp(v.Lh, 10, 1000) * 1e-3, V = clamp(v.V, 1, 12), tc = clamp(v.t, 0, 5);
      const X = transient(mode, R, C, Lh, V), tau = X.tau, rl = mode === 2;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), box1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), box2 = L.h('div', '', c2);
      L.setText(cap1, rl
        ? T(tx`A coil of inductance \(L=${si(Lh, 'H')}\) in series with \(R=${si(R, '\\Omega')}\), switched onto the battery at \(t=0\). The coil's back emf \(L\,di/dt\) opposes the change, so the current climbs gradually to \(V/R\).`, tx`インダクタンス \(L=${si(Lh, 'H')}\) のコイルと \(R=${si(R, '\\Omega')}\) を直列にし、\(t=0\) で電池につなぎます。コイルの逆起電力 \(L\,di/dt\) が変化に逆らうので、電流は \(V/R\) までゆっくり上がります。`)
        : T(tx`A capacitor \(C=${si(C, 'F')}\) ${mode === 0 ? 'charged from the battery' : 'discharged'} through \(R=${si(R, '\\Omega')}\) after the switch moves at \(t=0\). The charges on the plates and the current arrow are drawn at the gold time.`, tx`\(t=0\) でスイッチが切り替わったあと、コンデンサー \(C=${si(C, 'F')}\) を \(R=${si(R, '\\Omega')}\) を通して${mode === 0 ? '電池から充電' : '放電'}します。極板の電荷と電流の矢印は、金色の時刻での状態です。`));
      L.setText(cap2, rl
        ? T(tx`Current \(i(t)=I_\infty(1-e^{-t/\tau})\), \(I_\infty=V/R\), and coil voltage \(v_L=Ve^{-t/\tau}\), each as a fraction of its largest value, against time in units of \(\tau=L/R=${si(tau, 's')}\). The tangent at \(t=0\) reaches the final value at exactly \(t=\tau\). Drag the gold point along the curve.`, tx`電流 \(i(t)=I_\infty(1-e^{-t/\tau})\)（\(I_\infty=V/R\)）とコイルの電圧 \(v_L=Ve^{-t/\tau}\) を、それぞれ最大値に対する割合として、\(\tau=L/R=${si(tau, 's')}\) を単位とした時間に対して描いています。\(t=0\) での接線はちょうど \(t=\tau\) で最終値に届きます。金色の点を曲線に沿ってドラッグしてください。`)
        : T(tx`Capacitor voltage \(v_C(t)\) and resistor voltage \(v_R\) against time in units of \(\tau=RC=${si(tau, 's')}\). After one \(\tau\) the change is \(1-e^{-1}=63.2\%\) complete, after five \(\tau\) \(99.3\%\). The tangent at \(t=0\) reaches the final value at \(t=\tau\). Drag the gold point along the curve.`, tx`コンデンサーの電圧 \(v_C(t)\) と抵抗の電圧 \(v_R\) を、\(\tau=RC=${si(tau, 's')}\) を単位とした時間に対して描いています。\(\tau\) の後には変化の \(1-e^{-1}=63.2\%\) が、\(5\tau\) の後には \(99.3\%\) が終わっています。\(t=0\) での接線は \(t=\tau\) で最終値に届きます。金色の点を曲線に沿ってドラッグしてください。`));
      const yOf = (s) => (rl ? X.i(s * tau) / X.Iinf : X.vC(s * tau)), y2 = (s) => (rl ? X.vL(s * tau) / V : Math.abs(X.vR(s * tau))), ymax = rl ? 1 : V;
      const drawCircuit = (s) => {
        box1.replaceChildren();
        const f = L.fig(box1, { x: [-2.3, 2.3], y: [-1.75, 1.85], equal: true, axes: false, grid: false, maxH: 330 });
        // battery on the left, switch on top, R on the right, C or L at the bottom
        // a two-way switch: pivot P joins the right-hand loop either to the battery (A) or to a wire that bypasses it (B)
        const Pv = [0.1, 1.4], A = [-0.6, 1.4], B = [-0.6, 0.85], toA = mode !== 1;
        wire(f, [[-1.8, -0.4], [-1.8, -1.3], [-0.55, -1.3]]); cell(f, [-1.8, -0.4], [-1.8, 0.4]); wire(f, [[-1.8, 0.4], [-1.8, 1.4], A]);
        wire(f, [B, [-1.15, 0.85], [-1.15, -1.3]]);
        f.dot(-1.15, -1.3, { c: 'ink', r: 3, layer: 'main' });
        for (const q of [Pv, A, B]) f.dot(q[0], q[1], { c: 'ink', r: 3.2, layer: 'main' });
        f.seg(Pv, toA ? A : B, { c: 'ink', w: 2.6 });
        wire(f, [[0.1, 1.4], [1.6, 1.4], [1.6, 1.0]]); zig(f, [1.6, 1.0], [1.6, -0.3]); wire(f, [[1.6, -0.3], [1.6, -1.3], [0.55, -1.3]]);
        f.text(1.6, 0.35, tx`\(R\)`, { anchor: 'start', dx: 16, small: true, layer: 'main' });
        if (rl) { coil(f, [-0.55, -1.3], [0.55, -1.3]); f.text(0, -1.3, tx`\(L\)`, { anchor: 'middle', dy: 26, small: true, layer: 'main' }); }
        else {
          const g = cap(f, [-0.55, -1.3], [0.55, -1.3], { plate: 0.36, gap: 0.16 }), q = X.vC(s * tau) / V, nq = Math.round(5 * q);
          for (let j = 0; j < nq; j++) { const yy = -1.3 + 0.3 - (0.6 * (j + 0.5)) / 5; f.text(g.p1[0] - 0.12, yy, '+', { anchor: 'middle', dy: 4, small: true, c: 'pos', layer: 'main' }); f.text(g.p2[0] + 0.12, yy, '−', { anchor: 'middle', dy: 4, small: true, c: 'neg', layer: 'main' }); }
          f.text(0.4, -1.3, tx`\(C\)`, { anchor: 'start', dy: -14, small: true, layer: 'main' });
        }
        const i = X.i(s * tau), imax = V / R;
        if (Math.abs(i) > 1e-4 * imax) flow(f, [1.95, 0.9], [1.95, -0.2], i, imax, 'c2');
        f.text(-1.8, 0, tx`\(V\)`, { anchor: 'end', dx: -24, dy: 5, small: true, layer: 'main' });
        f.text(-0.25, 1.4, T(tx`switch thrown at \(t=0\)`, tx`\(t=0\) で切り替え`), { anchor: 'middle', dy: -14, small: true, c: 'muted', layer: 'main' });
      };
      const drawPlot = (s, upto) => {
        box2.replaceChildren();
        const g = L.fig(box2, { x: [0, 5], y: [0, ymax * 1.1], aspect: 0.62, maxH: 340, xlabel: tx`\(t/\tau\)`, ylabel: rl ? tx`\(i/I_\infty\), \(v_L/V\)` : tx`\(v\) (V)` });
        for (let k = 1; k <= 4; k++) g.vline(k, { c: 'muted', w: 1, dash: '2 4', layer: 'under' });
        const fin = mode === 1 ? 0 : ymax, start = mode === 1 ? ymax : 0;
        g.hline(fin, { c: 'muted', w: 1, dash: '4 4' }); g.seg([0, start], [1, fin], { c: 'c3', w: 1.4, dash: '6 4' });
        const mark = mode === 1 ? ymax * Math.exp(-1) : ymax * (1 - Math.exp(-1));
        g.seg([0, mark], [1, mark], { c: 'c3', w: 1, dash: '2 3' }); g.text(1.06, mark, mode === 1 ? '36.8%' : '63.2%', { anchor: 'start', dy: mode === 1 ? -6 : 15, small: true, c: 'c3', layer: 'main' });
        g.line(L.sample(0, upto, 200, y2), { c: 'c4', w: 1.8, dash: '6 4' });
        g.line(L.sample(0, upto, 240, yOf), { c: 'c1', w: 2.8 });
        g.handle(s, yOf(s), { c: 'hl', axis: 'x', bounds: [0, 5, 0, ymax * 1.1], label: T('time', '時刻'), onDrag: (x) => ctx.set('t', clamp(Math.round(x * 100) / 100, 0, 5)) });
      };
      drawCircuit(tc); drawPlot(tc, 5);
      L.legend(ctx.host, [{ c: 'c1', label: rl ? T(tx`current \(i\)`, tx`電流 \(i\)`) : T(tx`capacitor voltage \(v_C\)`, tx`コンデンサーの電圧 \(v_C\)`) }, { c: 'c4', dash: true, label: rl ? T(tx`coil voltage \(v_L\)`, tx`コイルの電圧 \(v_L\)`) : T(tx`resistor voltage \(|v_R|\)`, tx`抵抗の電圧 \(|v_R|\)`) }, { c: 'c3', dash: true, label: T(tx`initial tangent; the mark at \(t=\tau\)`, tx`初めの接線、\(t=\tau\) の目印`) }, { c: 'c2', label: T('current', '電流') }]);
      const t = tc * tau, iNow = X.i(t);
      ctx.readout([
        { k: T(tx`time constant \(\tau\)`, tx`時定数 \(\tau\)`), v: tx`\(${si(tau, 's')}\)`, tone: 'key' },
        { k: T(tx`at \(t=${fmt(tc, 2)}\,\tau=${si(t, 's')}\)`, tx`\(t=${fmt(tc, 2)}\,\tau=${si(t, 's')}\) で`), v: rl ? tx`\(i=${si(iNow, 'A')},\ v_L=${fmt(X.vL(t), 3)}\ \mathrm V\)` : tx`\(v_C=${fmt(X.vC(t), 3)}\ \mathrm V,\ i=${si(iNow, 'A')}\)` },
        { k: T('fraction of the change complete', '変化が終わった割合'), v: tx`\(1-e^{-${fmt(tc, 2)}}=${fmt(1 - Math.exp(-tc), 4)}\)` },
        { k: rl ? T(tx`energy stored at the end \(\tfrac12LI^2\)`, tx`最後に蓄えられるエネルギー \(\tfrac12LI^2\)`) : T(tx`energy \(\tfrac12CV^2\)`, tx`エネルギー \(\tfrac12CV^2\)`), v: tx`\(${si(X.E, 'J')}\)` },
      ], mode === 0
        ? T(tx`Charging a capacitor from a battery through any resistor wastes exactly as much energy as it stores, \(\tfrac12CV^2\): the battery delivers \(CV^2\), half ends up in the field between the plates and half as heat in \(R\), whatever the value of \(R\).`, tx`電池から抵抗を通してコンデンサーを充電すると、抵抗の値がいくらであっても、蓄えるのとちょうど同じだけのエネルギー \(\tfrac12CV^2\) が失われます。電池は \(CV^2\) を供給し、その半分が極板の間の場に、半分が \(R\) での熱になります。`)
        : mode === 1
          ? T(tx`Discharging, all the stored energy \(\tfrac12CV^2\) ends up as heat in the resistor. The voltage halves every \(\tau\ln2=${si(tau * Math.LN2, 's')}\), whatever the starting voltage: the signature of a first-order linear system.`, tx`放電では、蓄えたエネルギー \(\tfrac12CV^2\) がすべて抵抗での熱になります。電圧は、始めの電圧によらず \(\tau\ln2=${si(tau * Math.LN2, 's')}\) ごとに半分になります。これが 1 階線形系のしるしです。`)
          : T(tx`An inductor resists changes of current as a capacitor resists changes of voltage. Opening the switch suddenly would ask for \(di/dt\to\infty\), and the coil answers with a large voltage spike, which is why relays carry a diode across their coils.`, tx`インダクターは、コンデンサーが電圧の変化に逆らうように、電流の変化に逆らいます。スイッチを急に開くと \(di/dt\to\infty\) を求めることになり、コイルは大きな電圧のスパイクで応えます。リレーのコイルにダイオードを並列に入れるのはこのためです。`));
      ctx.state.anim = L.animator(ctx.host, (dt, tt, lab) => {
        const fin = tt >= 900, s = fin ? tc : Math.min(5, tt * 1.25); drawCircuit(s); drawPlot(s, fin ? 5 : Math.max(0.001, s));
        lab.textContent = T(`t = ${fmt(s, 2)} τ`, `t = ${fmt(s, 2)} τ`); return !fin && s < 5;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Throw the switch', 'スイッチを入れる') });
    },
  };

  /* ================= 3. the series RLC resonator ================= */
  const V0 = 10;
  D['ckt-rlc-resonance'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const R = clamp(v.R, 1, 200), Lh = clamp(v.Lh, 1, 100) * 1e-3, C = clamp(v.C, 0.1, 10) * 1e-6, u = clamp(v.u, 0.2, 3);
      const f0 = 1 / (TAU * Math.sqrt(Lh * C)), Z = rlc(R, Lh, C, u * f0, V0), Q = Z.Q, Imax = V0 / R, hp = halfPower(Q);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Phasors at \(f=${fmt(u, 2)}\,f_0\): the current \(I\) is common to all three elements; the voltage across \(R\) is in phase with it, across \(L\) a quarter turn ahead, across \(C\) a quarter turn behind. Their sum is the source voltage, \(${V0}\ \mathrm V\) in amplitude. Play turns the phasors; their horizontal shadows are the instantaneous voltages. The capacitor phasor is drawn beside the coil's, not on top of it.`, tx`\(f=${fmt(u, 2)}\,f_0\) でのフェーザーです。電流 \(I\) は 3 つの素子に共通で、\(R\) の電圧はそれと同位相、\(L\) の電圧は 4 分の 1 回転進み、\(C\) の電圧は 4 分の 1 回転遅れます。その和が振幅 \(${V0}\ \mathrm V\) の電源電圧です。再生するとフェーザーが回り、その水平方向の影が瞬間の電圧です。コンデンサーのフェーザーは、コイルのものに重ねずに横に並べて描いています。`));
      const sc = Math.max(V0, Z.VL, Z.VC) * 1.22;
      const box1 = L.h('div', '', c1);
      L.h('p', 'lab-cap', c1, T(tx`Source voltage and current against time over two periods. The current lags the voltage by \(\varphi\) above resonance (the circuit is inductive) and leads it below (capacitive).`, tx`2 周期分の電源電圧と電流の時間変化です。共振より上では電流は電圧より \(\varphi\) だけ遅れ（回路は誘導性）、下では進みます（容量性）。`));
      const box3 = L.h('div', '', c1);
      const draw = (wt) => {
        box1.replaceChildren();
        const f = L.fig(box1, { x: [-sc, sc], y: [-sc, sc], equal: true, axes: false, grid: false, maxH: 330 });
        f.circle(0, 0, V0, { c: 'muted', w: 1, dash: '3 4' }); f.seg([-sc, 0], [sc, 0], { c: 'muted', w: 0.8, op: 0.5 }); f.seg([0, -sc], [0, sc], { c: 'muted', w: 0.8, op: 0.5 });
        const rot = (x, y) => [x * Math.cos(wt) - y * Math.sin(wt), x * Math.sin(wt) + y * Math.cos(wt)];
        // the current along the reference direction; the source voltage leads it by phi
        const pR = rot(Z.VR, 0), pL = rot(0, Z.VL), pC = rot(0, -Z.VC), pS = rot(V0 * Math.cos(Z.phi), V0 * Math.sin(Z.phi)), iDir = rot(Z.I / Imax * V0 * 0.55, 0);
        const sh = rot(0.045 * sc, 0), tL = [pR[0] + pL[0], pR[1] + pL[1]], tC = [tL[0] + pC[0] + sh[0], tL[1] + pC[1] + sh[1]];
        f.arrow([0, 0], pR, { c: 'c1', w: 2.6 }); f.arrow(pR, tL, { c: 'c2', w: 2.6 }); f.arrow([tL[0] + sh[0], tL[1] + sh[1]], tC, { c: 'c3', w: 2.6 }); f.seg(tL, [tL[0] + sh[0], tL[1] + sh[1]], { c: 'muted', w: 1, dash: '2 2' });
        f.arrow([0, 0], pS, { c: 'ink', w: 2.2 }); f.arrow([0, 0], iDir, { c: 'hl', w: 2, dash: '5 3' });
        const lab = (p, s, c) => { const r = Math.hypot(p[0], p[1]) || 1; f.text(p[0], p[1], s, { anchor: p[0] >= 0 ? 'start' : 'end', dx: (p[0] / r) * 6, dy: (-p[1] / r) * 8 + 4, small: true, c, layer: 'main' }); };
        lab(pS, tx`\(V\)`, 'ink'); lab(iDir, tx`\(I\)`, 'hl'); lab(tL, tx`\(V_L\)`, 'c2'); lab(tC, tx`\(V_C\)`, 'c3');
        // time traces
        box3.replaceChildren();
        const g = L.fig(box3, { x: [0, 4 * PI], y: [-1.15, 1.15], aspect: 0.36, maxH: 170, xlabel: tx`\(\omega t\)`, piX: true });
        g.line(L.sample(0, 4 * PI, 200, (x) => [x, Math.cos(x + Z.phi)]), { c: 'ink', w: 2 });
        g.line(L.sample(0, 4 * PI, 200, (x) => [x, (Z.I / Imax) * Math.cos(x)]), { c: 'hl', w: 2.4 });
        const ph = ((wt % TAU) + TAU) % TAU; g.vline(ph, { c: 'muted', w: 1, dash: '3 3' }); g.vline(ph + TAU, { c: 'muted', w: 1, dash: '3 3' });
      };
      L.h('p', 'lab-cap', c2, T(tx`Current amplitude against frequency, as a fraction of its peak \(V/R\). The peak is at \(f_0=1/2\pi\sqrt{LC}=${si(f0, 'Hz')}\), where the reactances cancel; the half-power width (between the gold ticks) is \(f_0/Q\). Drag the gold point to tune.`, tx`周波数に対する電流の振幅を、ピーク \(V/R\) に対する割合で示します。ピークはリアクタンスが打ち消し合う \(f_0=1/2\pi\sqrt{LC}=${si(f0, 'Hz')}\) にあり、半値幅（金色の目盛りの間）は \(f_0/Q\) です。金色の点をドラッグして同調させてください。`));
      const amp = (x) => 1 / Math.sqrt(1 + Q * Q * (x - 1 / x) ** 2);
      const h = L.fig(c2, { x: [0.2, 3], y: [0, 1.1], aspect: 0.62, maxH: 290, xlabel: tx`\(f/f_0\)`, ylabel: tx`\(I/I_{\max}\)` });
      h.hline(Math.SQRT1_2, { c: 'muted', w: 1, dash: '3 4' }); h.text(2.95, Math.SQRT1_2, tx`\(1/\sqrt2\)`, { anchor: 'end', dy: -5, small: true, c: 'muted', layer: 'main' });
      for (const x of hp) if (x > 0.2 && x < 3) h.seg([x, 0], [x, 0.12], { c: 'hl', w: 2.4 });
      const us = [...L.sample(0.2, 3, 400, (x) => x), ...L.sample(Math.max(0.2, 1 - 8 / Q), Math.min(3, 1 + 8 / Q), 400, (x) => x)].map((p) => (Array.isArray(p) ? p[1] : p)).sort((a, b) => a - b);
      h.line(us.map((x) => [x, amp(x)]), { c: 'c4', w: 2.6 });
      h.handle(u, amp(u), { c: 'hl', axis: 'x', bounds: [0.2, 3, 0, 1.1], label: T('drive frequency', '駆動周波数'), onDrag: (x) => ctx.set('u', clamp(Math.round(x * 100) / 100, 0.2, 3)) });
      L.h('p', 'lab-cap', c2, T(tx`Phase \(\varphi\) of the voltage relative to the current. It passes through zero at resonance, steeply when \(Q\) is high.`, tx`電流に対する電圧の位相 \(\varphi\) です。共振で 0 を通り、\(Q\) が大きいほど急に変わります。`));
      const q = L.fig(c2, { x: [0.2, 3], y: [-PI / 2, PI / 2], aspect: 0.4, maxH: 190, xlabel: tx`\(f/f_0\)`, ylabel: tx`\(\varphi\)`, ticksY: [[-PI / 2, '−90°'], [0, '0'], [PI / 2, '90°']] });
      q.hline(0, { c: 'muted', w: 1 }); q.line(us.map((x) => [x, Math.atan(Q * (x - 1 / x))]), { c: 'c4', w: 2.2 }); q.dot(u, Z.phi, { c: 'hl', r: 5, layer: 'main' });
      draw(0);
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(V_R=IR\)` }, { c: 'c2', label: tx`\(V_L=I\omega L\)` }, { c: 'c3', label: tx`\(V_C=I/\omega C\)` }, { c: 'ink', label: T('source voltage', '電源電圧') }, { c: 'hl', label: T('current', '電流') }, { c: 'c4', label: T('resonance curve and phase', '共振曲線と位相') }]);
      ctx.readout([
        { k: T(tx`resonance \(f_0\), quality factor \(Q=\tfrac1R\sqrt{L/C}\)`, tx`共振周波数 \(f_0\)、Q 値 \(Q=\tfrac1R\sqrt{L/C}\)`), v: tx`\(${si(f0, 'Hz')},\ ${fmt(Q, 2)}\)`, tone: 'key' },
        { k: T(tx`drive \(f\); reactances \(X_L\), \(X_C\)`, tx`駆動 \(f\)、リアクタンス \(X_L\)、\(X_C\)`), v: tx`\(${si(u * f0, 'Hz')};\ ${fmt(Z.XL, 1)},\ ${fmt(Z.XC, 1)}\,\Omega\)` },
        { k: T(tx`impedance \(|Z|\), phase \(\varphi\)`, tx`インピーダンス \(|Z|\)、位相 \(\varphi\)`), v: tx`\(${fmt(Z.Z, 1)}\,\Omega,\ ${fmt((Z.phi * 180) / PI, 1)}^\circ\)` },
        { k: T(tx`amplitudes \(I\); \(V_R\), \(V_L\), \(V_C\)`, tx`振幅 \(I\)、\(V_R\)、\(V_L\)、\(V_C\)`), v: tx`\(${si(Z.I, 'A')};\ ${fmt(Z.VR, 2)},\ ${fmt(Z.VL, 2)},\ ${fmt(Z.VC, 2)}\ \mathrm V\)` },
        { k: T(tx`half-power bandwidth \(f_0/Q\)`, tx`半値幅 \(f_0/Q\)`), v: tx`\(${si(f0 / Q, 'Hz')}\)` },
      ], Math.abs(u - 1) < 0.02
        ? T(tx`At resonance the coil and capacitor voltages are equal and opposite, each \(Q\) times the source voltage: here \(${fmt(Z.VL, 1)}\ \mathrm V\) from a \(${V0}\ \mathrm V\) source. A radio tunes this way, picking one station by its resonance and amplifying it by \(Q\).`, tx`共振ではコイルとコンデンサーの電圧が大きさ等しく逆向きで、それぞれ電源電圧の \(Q\) 倍になります。ここでは \(${V0}\ \mathrm V\) の電源から \(${fmt(Z.VL, 1)}\ \mathrm V\) です。ラジオはこうして同調し、共振で 1 つの局を選び \(Q\) 倍に増幅します。`)
        : T(tx`Off resonance the reactances no longer cancel: \(|Z|=\sqrt{R^2+(\omega L-1/\omega C)^2}\) grows, the current falls and its phase swings toward \(\mp90^\circ\). The sharpness of the peak is set by \(Q\), the ratio of energy stored to energy lost per radian of oscillation.`, tx`共振から外れるとリアクタンスは打ち消し合わなくなり、\(|Z|=\sqrt{R^2+(\omega L-1/\omega C)^2}\) が大きくなって電流は下がり、位相は \(\mp90^\circ\) に向かいます。ピークの鋭さを決めるのは \(Q\) で、振動 1 ラジアンあたりに失うエネルギーに対する蓄えたエネルギーの比です。`));
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const wt = t * 1.6; draw(wt); lab.textContent = T('phasors turning at ω (slowed down)', 'ω で回るフェーザー（遅くして表示）'); return t < 8; }, { autoplay: false, once: true, initialT: 0, playLabel: T('Turn the phasors', 'フェーザーを回す') });
    },
  };
})();
