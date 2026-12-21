'use strict';
(() => {
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const smooth = (s) => { const t = clamp(s, 0, 1); return t * t * (3 - 2 * t); };

  /* ---------------- models (no DOM) ----------------
   * A difference engine stores f(x) and its forward differences D_j = Delta^j f(x) in columns of decimal figure wheels.
   * One machine cycle replaces D_j by D_j + D_{j+1} for j = 0..n-1 (the lower column first, so each addition uses the old
   * value above it) and so steps x by one: f is tabulated by addition alone. For a polynomial of degree n the n-th
   * difference is constant, so the table is exact; for anything else the engine is running Newton's forward-difference
   * formula truncated after the n-th term, and the error grows like the first neglected term, binom(m, n+1) Delta^{n+1} f.
   * Addition on a column happens in two stages, as on Babbage's engines: every wheel turns forward by its own digit of the
   * addend (a wheel that passes 9 to 0 sets a carry warning), then the carries are made. Done one digit after another
   * (successive carriage, as in Difference Engine No. 2) the carries take up to N - 1 steps for N digits; Babbage's
   * anticipating carriage for the Analytical Engine detects runs of nines in advance and carries them all at once.
   */
  const POLYS = [
    { f: (x) => x * x + x + 41, tex: 'x^2+x+41' },
    { f: (x) => x * x, tex: 'x^2' },
    { f: (x) => (x * (x + 1)) / 2, tex: 'x(x+1)/2' },
  ];
  function diffs(f, k, x0 = 0, h = 1) {          // [f, Delta f, ..., Delta^k f] at x0 from exact values
    let row = Array.from({ length: k + 1 }, (_, i) => f(x0 + i * h)); const out = [row[0]];
    for (let j = 1; j <= k; j++) { row = row.slice(1).map((v, i) => v - row[i]); out.push(row[0]); }
    return out;
  }
  function step(Dv) { const d = Dv.slice(); for (let j = 0; j < d.length - 1; j++) d[j] += d[j + 1]; return d; }
  function run(Dv, m) { let d = Dv.slice(); const out = [d.slice()]; for (let i = 0; i < m; i++) { d = step(d); out.push(d.slice()); } return out; }
  const binom = (m, j) => { let c = 1; for (let i = 0; i < j; i++) c = (c * (m - i)) / (i + 1); return c; };
  const newton = (Dv, m) => Dv.reduce((s, d, j) => s + binom(m, j) * d, 0);
  const digitsOf = (v, N) => Array.from({ length: N }, (_, i) => Math.floor(Math.abs(v) / 10 ** i) % 10);
  function addDigits(a, b, N) {                   // digits, digit sums and the carry into each place
    const A = digitsOf(a, N), B = digitsOf(b, N), raw = [], cin = [], out = []; let c = 0;
    for (let i = 0; i < N; i++) { cin.push(c); const s = A[i] + B[i] + c; raw.push((A[i] + B[i]) % 10); out.push(s % 10); c = s >= 10 ? 1 : 0; }
    return { A, B, raw, cin, out, warn: A.map((x, i) => x + B[i] >= 10) };
  }
  const isPrime = (n) => { if (n < 2 || n % 1) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  // the engine after a real number of crank turns t: wheel positions in digit units (continuous) for every column,
  // and the carry warnings still standing. Half a turn adds Delta^1 into f, the other half Delta^2 into Delta^1.
  function engineAt(pi, t, N = 4) {
    const P = POLYS[pi], n = Math.floor(t), p = t - n, base = diffs((x) => P.f(x), 2, n), cols = base.map((v) => digitsOf(v, N));
    const warn = cols.map((c) => c.map(() => false));
    if (p >= 0.5) cols[0] = digitsOf(base[0] + base[1], N);   // the first half has already moved the table on
    const half = p < 0.5 ? 0 : 1, s = half === 0 ? 2 * p : 2 * p - 1, tgt = half, src = half + 1;
    const ad = addDigits(base[tgt], base[src], N), sA = smooth(s / 0.55), sC = clamp((s - 0.6) / 0.38, 0, 1) * N;
    cols[tgt] = ad.A.map((a, i) => a + sA * ad.B[i] + clamp(sC - i, 0, 1) * ad.cin[i]);
    // a warning stands on the wheel that passed from 9 to 0 until its carry has been made into the next place:
    // set at the end of the turning stage, or, for a nine pushed over by an incoming carry, when that carry arrives
    warn[tgt] = ad.A.map((a, i) => i + 1 < N && ad.cin[i + 1] === 1 && sC < i + 1.5 && (a + ad.B[i] >= 10 ? sA > 0.98 : sC >= i + 0.5));
    const val = (j) => (j === tgt && s > 0 ? null : base[j]);
    return { n, p, half, s, base, cols, warn, value: val, x: n };
  }
  // carries: successive (one place per step) against anticipating (runs of nines found in advance)
  function carryDigits(A, B) {                    // digit arrays, units first (exact for any width)
    const N = A.length, raw = [], cin = [], out = []; let c = 0;
    for (let i = 0; i < N; i++) { cin.push(c); const s = A[i] + B[i] + c; raw.push((A[i] + B[i]) % 10); out.push(s % 10); c = s >= 10 ? 1 : 0; }
    return { A, B, raw, cin, out };
  }
  // successive carriage: every warning standing is carried in one step, and a 9 that receives a carry raises a new
  // warning for the next step; tau[i] is the step at which the carry into place i is made (0 if none)
  function carryTimes(A, B) {
    const ad = carryDigits(A, B), N = A.length, tau = new Array(N).fill(0);
    for (let i = 1; i < N; i++) if (ad.cin[i]) tau[i] = A[i - 1] + B[i - 1] >= 10 ? 1 : tau[i - 1] + 1;
    const any = ad.cin.some((c) => c);
    return { ...ad, tau, ripple: Math.max(0, ...tau), anticipating: any ? 1 : 0 };
  }
  // the successive-carriage time for random N-digit addends, averaged over a fixed pseudo-random sample
  function meanLongest(N, trials = 600, seed = 12345) {
    let s = seed >>> 0; const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    let tot = 0;
    for (let k = 0; k < trials; k++) { const A = [], B = []; for (let i = 0; i < N; i++) { A.push(Math.floor(rnd() * 10)); B.push(Math.floor(rnd() * 10)); } tot += carryTimes(A, B).ripple; }
    return tot / trials;
  }
  const FUNCS = [
    { f: (x) => x * x * x - 2 * x, x0: 0, tex: 'x^3-2x' },
    { f: (x) => Math.sin(x), x0: 0.5, tex: '\\sin x' },
    { f: (x) => Math.log10(x), x0: 1, tex: '\\log_{10}x' },
  ];
  function tabulate(fi, k, h, m) {
    const F = FUNCS[fi], Dv = diffs(F.f, k, F.x0, h), R = run(Dv, m), D1 = diffs(F.f, k + 1, F.x0, h)[k + 1];
    return R.map((d, i) => { const x = F.x0 + i * h, tr = F.f(x); return { i, x, v: d[0], tr, err: d[0] - tr, lead: binom(i, k + 1) * D1 }; });
  }
  const M = { POLYS, FUNCS, diffs, step, run, binom, newton, digitsOf, addDigits, carryDigits, isPrime, engineAt, carryTimes, meanLongest, tabulate };
  (window.LabModels = window.LabModels || {})['difference-engine'] = M;
  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt;

  /* ================= 1. the engine, cranked (3D) ================= */
  const NDIG = 4, RW = 0.42, HW = 0.26, PITCH = 0.36, Z0 = 0.52, COLX = [-1.5, 0, 1.5], CRANK = [2.55, -0.95, 0.78], ARM = 0.5;
  const wheelZ = (i) => Z0 + i * PITCH;
  function numeralTexture(S) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 104;
    const g = cv.getContext('2d'), grd = g.createLinearGradient(0, 0, 0, 104);
    grd.addColorStop(0, '#8d6a35'); grd.addColorStop(0.18, '#c99d5a'); grd.addColorStop(0.5, '#e2bd7c'); grd.addColorStop(0.82, '#c99d5a'); grd.addColorStop(1, '#8d6a35');
    g.fillStyle = grd; g.fillRect(0, 0, 1024, 104);
    g.strokeStyle = 'rgba(70,45,15,0.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 6); g.lineTo(1024, 6); g.moveTo(0, 98); g.lineTo(1024, 98); g.stroke();
    g.fillStyle = '#2b1c0b'; g.font = 'bold 70px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let k = 0; k <= 10; k++) g.fillText(String(k % 10), (k / 10) * 1024, 55);
    const t = new S.THREE.CanvasTexture(cv); t.colorSpace = S.THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function buildEngine(S) {
    const TH = S.THREE, iron = S.mat('#33373c', { metal: 0.7, rough: 0.5, coat: 0.2 }), steel = S.mat('#c3c8ce', { metal: 1, rough: 0.22, coat: 0.3 });
    const brass = S.mat('#c8a060', { metal: 1, rough: 0.3, coat: 0.3 }), wood = S.mat('#6b4528', { rough: 0.6, coat: 0.4 });
    const add = (m) => { m.castShadow = true; m.receiveShadow = true; S.add(m); return m; };
    const box = (sz, c, mat) => { const m = new TH.Mesh(new TH.BoxGeometry(...sz), mat); m.position.set(...c); return add(m); };
    const cylZ = (r, z0, z1, x, y, mat, seg = 32) => { const m = new TH.Mesh(new TH.CylinderGeometry(r, r, z1 - z0, seg).rotateX(PI / 2), mat); m.position.set(x, y, (z0 + z1) / 2); return add(m); };
    const zTop = wheelZ(NDIG - 1) + 0.42;
    box([4.7, 1.7, 0.16], [0.35, 0, 0.08], iron); box([4.3, 1.4, 0.1], [0.15, 0, zTop + 0.05], iron);
    for (const x of [-2.15, 2.45]) for (const y of [-0.6, 0.6]) { cylZ(0.065, 0.16, zTop, x, y, iron); cylZ(0.1, 0.16, 0.32, x, y, iron); }
    const tex = numeralTexture(S), face = S.mat('#ffffff', { map: tex, metal: 0.85, rough: 0.32, coat: 0.35 });
    const wheels = COLX.map((x) => {
      cylZ(0.05, 0.16, zTop, x, 0, steel);
      return Array.from({ length: NDIG }, (_, i) => {
        const g = new TH.Group(); g.position.set(x, 0, wheelZ(i));
        const rim = new TH.Mesh(new TH.CylinderGeometry(RW, RW, HW, 80, 1, true).rotateX(PI / 2), face);
        const cap = new TH.Mesh(new TH.CylinderGeometry(RW * 0.985, RW * 0.985, HW * 0.96, 80).rotateX(PI / 2), brass);
        const hub = new TH.Mesh(new TH.CylinderGeometry(0.1, 0.1, HW + 0.06, 24).rotateX(PI / 2), steel);
        for (const m of [rim, cap, hub]) { m.castShadow = true; m.receiveShadow = true; g.add(m); }
        for (let k = 0; k < 6; k++) { const sp = new TH.Mesh(new TH.BoxGeometry(0.035, RW * 0.8, 0.02), brass); sp.rotation.z = (k * PI) / 3; sp.position.z = HW / 2 + 0.002; g.add(sp); }
        S.add(g); return g;
      });
    });
    // carry warning levers beside each wheel, and the column of carry sectors between columns
    const warnOff = S.mat('#8a9097', { metal: 0.9, rough: 0.35 }), warnOn = S.mat('hl', { glow: 0.9, metal: 0.3, rough: 0.3 });
    const levers = COLX.map((x) => Array.from({ length: NDIG }, (_, i) => { const m = new TH.Mesh(new TH.BoxGeometry(0.07, 0.07, 0.24), warnOff); m.position.set(x - RW - 0.12, -0.18, wheelZ(i)); return add(m); }));
    COLX.forEach((x) => cylZ(0.035, 0.16, zTop, x - RW - 0.12, 0.12, steel));
    // the crank: a shaft through a bearing on the front plate, an arm and a turned wooden handle
    const crank = new TH.Group(); crank.position.set(...CRANK);
    const shaft = new TH.Mesh(new TH.CylinderGeometry(0.06, 0.06, 0.5, 24), steel); shaft.position.y = 0.25; crank.add(shaft);
    const arm = new TH.Mesh(new TH.BoxGeometry(0.1, 0.06, ARM + 0.1), steel); arm.position.set(0, -0.02, ARM / 2); crank.add(arm);
    const grip = new TH.Mesh(new TH.CylinderGeometry(0.06, 0.075, 0.34, 24), wood); grip.position.set(0, -0.2, ARM); crank.add(grip);
    crank.children.forEach((m) => { m.castShadow = true; });
    S.add(crank);
    box([0.24, 0.3, 0.24], [CRANK[0], CRANK[1] + 0.32, CRANK[2]], iron);
    box([0.18, 0.95, 0.12], [CRANK[0], CRANK[1] + 0.92, 0.22], iron);
    return { wheels, levers, warnOn, warnOff, crank, zTop };
  }
  D['difference-engine-3d'] = {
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
      const pi = Math.round(v.poly), P = POLYS[pi], E = engineAt(pi, v.t, NDIG), n = E.n, Dn = E.base;
      st.E = E; st.t = v.t; st.tAcc ??= v.t; if (Math.abs(st.tAcc - v.t) > 0.02) st.tAcc = v.t;
      L.setText(st.cap1, T(tx`Three columns of figure wheels hold \(f(x)\), \(\Delta f\) and \(\Delta^2 f\), units at the bottom. Turn the crank: in the first half of each turn every wheel of the \(f\) column turns forward by the digit beside it in the \(\Delta f\) column, in the second half \(\Delta f\) takes in \(\Delta^2 f\). A wheel that passes from 9 to 0 raises its gold warning lever, and the carries are then made one place after another. Drag the wooden handle.`, tx`3 列の数字車が \(f(x)\)、\(\Delta f\)、\(\Delta^2 f\) を保持しています。一の位がいちばん下です。クランクを回してください。各回転の前半では、\(f\) の列のどの車も、\(\Delta f\) の列の同じ位の数字だけ進みます。後半では \(\Delta f\) が \(\Delta^2 f\) を受け取ります。9 から 0 へ進んだ車は金色の警告レバーを上げ、その後、繰り上がりが 1 桁ずつ行われます。木の取っ手をドラッグしてください。`));
      L.setText(st.cap2, T(tx`The table the engine is printing, one row per turn. Only additions are made: each entry is the one above it plus its right-hand neighbor.`, tx`エンジンが印刷している表で、1 回転ごとに 1 行です。行われるのは足し算だけで、各項は 1 つ上の項にその右隣を足したものです。`));
      L.setText(st.cap3, T(tx`The values tabulated so far. For \(x^2+x+41\) every value up to \(x=39\) is prime (teal), as Euler noticed; the first composite is \(f(40)=1681=41^2\).`, tx`これまでに作表した値です。\(x^2+x+41\) では、オイラーが気づいたとおり \(x=39\) までのすべての値が素数（青緑）で、最初の合成数は \(f(40)=1681=41^2\) です。`));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren();
      const tb = L.fig(st.g1, { x: [0, 4], y: [0, 7], axes: false, grid: false, aspect: 0.5, maxH: 220 });
      [tx`\(x\)`, tx`\(f(x)\)`, tx`\(\Delta f\)`, tx`\(\Delta^2 f\)`].forEach((s, j) => tb.text(j + 0.5, 6.4, s, { small: true }));
      tb.seg([0.1, 5.85], [3.9, 5.85], { c: 'muted', w: 1 });
      const r0 = Math.max(0, n - 4);
      for (let x = r0, k = 0; x <= n + 1; x++, k++) {
        const y = 5.2 - k * 0.92, d = diffs(P.f, 2, x), cur = x === n, fut = x > n;
        if (cur) tb.rect(0.08, y - 0.4, 3.84, 0.8, { c: 'hl', fill: true, fo: 0.2, nostroke: true, layer: 'under' });
        [x, d[0], d[1], d[2]].forEach((val, j) => tb.text(j + 0.5, y, String(val), { c: fut ? 'muted' : j === 0 ? 'muted' : 'ink', dy: 4 }));
      }
      const xm = Math.max(40, Math.ceil((n + 5) / 10) * 10), ym = P.f(xm) * 1.06, pl = L.fig(st.g2, { x: [0, xm], y: [0, ym], aspect: 0.55, maxH: 240, xlabel: tx`\(x\)`, ylabel: tx`\(f(x)\)` });
      pl.line(L.sample(0, xm, 120, (x) => [x, P.f(x)]), { c: 'muted', w: 1.2, dash: '4 4', layer: 'under' });
      for (let x = 0; x <= n; x++) { const y = P.f(x); pl.dot(x, y, { c: isPrime(y) ? 'c3' : 'c2', r: 3.2, layer: 'main' }); }
      pl.dot(n, P.f(n), { c: 'hl', r: 6 });
      L.legend(st.leg, [{ c: 'c3', kind: 'dot', label: T('prime value', '素数の値') }, { c: 'c2', kind: 'dot', label: T('composite value', '合成数の値') }, { c: 'hl', label: T('current row; carry warning raised', '現在の行、上がった繰り上がり警告') }]);
      const fx = P.f(n), half = E.half === 0 ? T(tx`adding \(\Delta f\) into \(f\)`, tx`\(\Delta f\) を \(f\) に加算中`) : T(tx`adding \(\Delta^2 f\) into \(\Delta f\)`, tx`\(\Delta^2 f\) を \(\Delta f\) に加算中`);
      ctx.readout([
        { k: T('crank turns', 'クランクの回転数'), v: fmt(v.t, 2) },
        { k: tx`\(x\)`, v: String(n) },
        { k: tx`\(f(x)=${P.tex}\)`, v: String(fx), tone: 'key' },
        { k: tx`\(\Delta f,\ \Delta^2 f\)`, v: tx`\(${Dn[1]},\ ${Dn[2]}\)` },
        { k: T('additions made', '行った加算'), v: String(2 * n + (E.p >= 0.5 ? 1 : 0)) },
        { k: T('now', '現在'), v: E.p < 0.01 ? T('at rest', '静止') : half },
      ], pi === 0 && n === 40
        ? T(tx`At \(x=40\) the engine prints \(1681=41\times41\), the first composite value of Euler’s polynomial. Babbage used this very table to show visitors that a machine can follow a law for a long time and then change.`, tx`\(x=40\) でエンジンは \(1681=41\times41\) を印刷します。オイラーの多項式の最初の合成数です。バベッジはまさにこの表を使って、機械がある法則に長い間従い、そして変わることを来客に見せました。`)
        : T(tx`Each turn makes two additions and no multiplications, and the constant second difference keeps the table exact for ever: \(f(x+1)=f(x)+\Delta f(x)\), \(\Delta f(x+1)=\Delta f(x)+\Delta^2 f\).`, tx`1 回転で 2 回の足し算を行い、掛け算は 1 回もしません。2 階の差分が一定なので、表はいつまでも正確です。\(f(x+1)=f(x)+\Delta f(x)\)、\(\Delta f(x+1)=\Delta f(x)+\Delta^2 f\) です。`));
      const DEGW = TAU / 10;
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.72 : 0.78, maxH: 520, camera: (ctx.host.clientWidth || 900) < 560 ? [1.0, -10.6, 3.9] : [0.9, -8.8, 3.4], target: [0.4, 0, 1.0], fov: 30,
        label: T('3D difference engine with three columns of figure wheels and a crank. Drag to rotate; drag the wooden handle to turn the crank.', '3 列の数字車とクランクをもつ 3D の階差機関。ドラッグで回転、木の取っ手をドラッグするとクランクが回ります。'),
        init(S) {
          st.flat = false; st.eng = buildEngine(S);
          const z = st.eng.zTop + 0.25;
          [tx`\(f(x)\)`, tx`\(\Delta f\)`, tx`\(\Delta^2 f\)`].forEach((s, j) => S.label(s, [COLX[j], 0, z], { align: 'middle' }));
          S.label(T('units', '一の位'), [COLX[0] - RW - 0.2, -0.3, wheelZ(0)], { small: true, align: 'end' });
          S.label(T('crank', 'クランク'), [CRANK[0] + 0.25, CRANK[1], CRANK[2] - 0.45], { small: true });
          const hp = () => { const a = st.t * TAU; return [CRANK[0] + ARM * Math.sin(a), CRANK[1] - 0.2, CRANK[2] + ARM * Math.cos(a)]; };
          st.knob = S.handle(hp(), { c: 'hl', r: 0.085, plane: [[0, 1, 0], [0, CRANK[1] - 0.2, 0]], onDrag: (q) => {
            const a = Math.atan2(q.x - CRANK[0], q.z - CRANK[2]), prev = (st.tAcc * TAU) % TAU;
            let da = a - prev; da = ((da + PI) % TAU + TAU) % TAU - PI;
            st.tAcc = clamp(st.tAcc + da / TAU, 0, 60);
            ctx.set('t', Math.round(st.tAcc * 100) / 100);
            const b = st.tAcc * TAU; return [CRANK[0] + ARM * Math.sin(b), CRANK[1] - 0.2, CRANK[2] + ARM * Math.cos(b)];
          } });
          st.hp = hp;
          S.settle(3000);
        },
        update(S) {
          const Ec = st.E, eng = st.eng;
          eng.wheels.forEach((col, j) => col.forEach((g, i) => { g.rotation.z = -Ec.cols[j][i] * DEGW; }));
          eng.levers.forEach((col, j) => col.forEach((m, i) => { const on = Ec.warn[j][i]; m.material = on ? eng.warnOn : eng.warnOff; m.rotation.x = on ? -0.6 : 0; m.position.z = wheelZ(i) + (on ? 0.06 : 0); }));
          eng.crank.rotation.y = st.t * TAU;
          st.knob.at(st.hp()); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-2.4, 2.4], y: [0, 2.4], equal: true, axes: false, maxH: 380 });
          E.cols.forEach((col, j) => col.forEach((pos, i) => {
            const x = COLX[j], y = wheelZ(i), d = ((Math.round(pos) % 10) + 10) % 10;
            f2.rect(x - RW, y - HW / 2, 2 * RW, HW, { c: E.warn[j][i] ? 'hl' : 'c2', fill: true, fo: 0.35 });
            f2.text(x, y, String(d), { dy: 5 });
          }));
          [tx`\(f(x)\)`, tx`\(\Delta f\)`, tx`\(\Delta^2 f\)`].forEach((s, j) => f2.text(COLX[j], wheelZ(NDIG - 1) + 0.4, s));
        },
      });
    },
  };

  /* ================= 2. finite differences and Newton's forward formula ================= */
  D['forward-differences'] = {
    render(ctx, v) {
      const fi = Math.round(v.fn), F = FUNCS[fi], k = Math.round(v.k), h = v.h, m = Math.round(v.steps);
      const tab = tabulate(fi, k, h, m), last = tab[m];
      const top = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', top), c2 = L.h('div', 'lab-col', top);
      L.h('p', 'lab-cap', c1, T(tx`The difference table of \(f(x)=${F.tex}\) at spacing \(h\): each column is the differences of the one to its left. For a polynomial of degree \(n\) the \(n\)-th column is constant and the next is zero; this is what the engine stores in its columns. The gold column is the last one the engine keeps.`, tx`間隔 \(h\) での \(f(x)=${F.tex}\) の差分表です。各列は左隣の列の差分です。\(n\) 次の多項式では \(n\) 番目の列が一定で、その次はゼロになります。エンジンが列に保持するのはこれです。金色の列は、エンジンが保持する最後の列です。`));
      const rows = 7, cols = 6, t = L.fig(c1, { x: [0, cols + 0.6], y: [0, rows + 1.2], axes: false, grid: false, aspect: 0.72, maxH: 330 });
      t.text(0.55, rows + 0.6, tx`\(x\)`, { small: true });
      for (let j = 0; j < cols - 1; j++) t.text(j + 1.6, rows + 0.6, j === 0 ? tx`\(f\)` : tx`\(\Delta^{${j}}\)`, { small: true, c: j === k ? 'hl' : 'ink' });
      t.rect(k + 1.12, 0.1, 0.96, rows + 0.1, { c: 'hl', fill: true, fo: 0.16, nostroke: true, layer: 'under' });
      let col = Array.from({ length: rows + cols }, (_, i) => F.f(F.x0 + i * h));
      for (let j = 0; j < cols - 1; j++) {
        for (let i = 0; i < rows - j; i++) { const val = col[i], s = Math.abs(val) < 5e-13 ? '0' : Math.abs(val) >= 1e-3 ? fmt(val, 4) : fmt(val, 3); t.text(j + 1.6, rows - 0.45 - i - j * 0.5, s, { small: true, c: j > k ? 'muted' : 'ink' }); }
        col = col.slice(1).map((x, i) => x - col[i]);
      }
      for (let i = 0; i < rows; i++) t.text(0.55, rows - 0.45 - i, fmt(F.x0 + i * h, 2), { small: true, c: 'muted' });
      L.h('p', 'lab-cap', c2, T(tx`The engine started from the first entries of each column and run for \(m\) steps (blue dots) against the true function (gray). Only the columns up to \(\Delta^{${k}}\) are kept, so the engine is computing a polynomial of degree ${k}.`, tx`各列の最初の値から始めて \(m\) ステップ動かしたエンジンの出力（青い点）と、本当の関数（灰色）です。\(\Delta^{${k}}\) までの列しか保持しないので、エンジンは ${k} 次の多項式を計算していることになります。`));
      const xs = tab.map((r) => r.x), ys = tab.map((r) => r.tr).concat(tab.map((r) => r.v)), y0 = Math.min(...ys), y1 = Math.max(...ys), pad = (y1 - y0) * 0.08 || 1;
      const g = L.fig(c2, { x: [xs[0], xs[m]], y: [y0 - pad, y1 + pad], aspect: 0.5, maxH: 220, xlabel: tx`\(x\)`, ylabel: tx`\(f(x)\)` });
      g.line(L.sample(xs[0], xs[m], 200, (x) => [x, F.f(x)]), { c: 'muted', w: 2 });
      tab.forEach((r) => g.dot(r.x, r.v, { c: 'c1', r: m > 50 ? 2 : 3 }));
      g.handle(last.x, last.v, { c: 'hl', axis: 'x', bounds: [xs[0] + 5 * h, xs[0] + 120 * h, y0 - pad, y1 + pad], label: T('steps', 'ステップ数'), onDrag: (x) => ctx.set('steps', clamp(Math.round((x - F.x0) / h), 5, 120)) });
      L.h('p', 'lab-cap', c2, T(tx`Size of the error after each step, on a logarithmic scale, and the first neglected term of Newton’s formula, \(\binom{m}{${k + 1}}\Delta^{${k + 1}}f\) (dashed): the error grows like \(m^{${k + 1}}\).`, tx`各ステップの後の誤差の大きさを対数目盛りで描き、ニュートンの公式で最初に捨てた項 \(\binom{m}{${k + 1}}\Delta^{${k + 1}}f\)（破線）と比べています。誤差は \(m^{${k + 1}}\) のように増えます。`));
      const lg = (e) => Math.log10(Math.max(1e-16, Math.abs(e))), errs = tab.slice(1).map((r) => [r.i, lg(r.err)]), leads = tab.slice(1).map((r) => [r.i, lg(r.lead)]);
      const ly1 = Math.max(0, Math.ceil(Math.max(...errs.map((p) => p[1]), ...leads.map((p) => p[1])))), ly0 = Math.max(-16, Math.min(ly1 - 4, Math.floor(Math.min(...errs.map((p) => p[1])))));
      const ticks = []; for (let e = ly0; e <= ly1; e += Math.max(1, Math.ceil((ly1 - ly0) / 6))) ticks.push([e, `1e${e}`]);
      const eg = L.fig(c2, { x: [0, m], y: [ly0, ly1], aspect: 0.5, maxH: 220, xlabel: T(tx`step \(m\)`, tx`ステップ \(m\)`), ylabel: T('|error|', '|誤差|'), ticksY: ticks });
      eg.line(errs, { c: 'c1', w: 2.2 }); eg.line(leads.filter((p) => p[1] > ly0), { c: 'c2', w: 1.8, dash: '5 4' });
      eg.dot(m, lg(last.err), { c: 'hl', r: 5 });
      L.legend(ctx.host, [{ c: 'c1', label: T('engine output; its error', 'エンジンの出力、その誤差') }, { c: 'muted', label: T('true function', '本当の関数') }, { c: 'c2', dash: true, label: T('first neglected term', '最初に捨てた項') }, { c: 'hl', label: T('last column kept', '保持する最後の列') }]);
      const exact = Math.abs(last.err) < 1e-9 * Math.max(1, Math.abs(last.tr));
      ctx.readout([
        { k: T('columns kept', '保持する列'), v: T(tx`\(\Delta^0\) to \(\Delta^{${k}}\)`, tx`\(\Delta^0\) から \(\Delta^{${k}}\) まで`) },
        { k: tx`\(x_m\)`, v: fmt(last.x, 3) },
        { k: T('engine, true value', 'エンジン、本当の値'), v: tx`\(${fmt(last.v, 6)},\ ${fmt(last.tr, 6)}\)` },
        { k: T('error after the last step', '最後のステップの後の誤差'), v: fmt(last.err, 3), tone: exact ? 'good' : 'warn' },
      ], exact
        ? T('The function is a polynomial of degree no higher than the last column kept: its next difference is zero and the engine is exact at every step, however long it runs.', '関数は保持する最後の列の次数以下の多項式です。次の差分がゼロなので、エンジンはどれだけ長く動かしても、すべてのステップで正確です。')
        : T('The neglected difference is small but not zero, and the engine adds it up step after step. Babbage’s remedy for tables of logarithms and sines was to restart the engine with fresh differences every few dozen rows, and to carry many more digits than are printed.', '捨てた差分は小さいもののゼロではなく、エンジンはそれをステップごとに積み重ねます。対数や正弦の表に対するバベッジの対策は、数十行ごとに新しい差分でエンジンを始め直し、印刷するよりずっと多くの桁を保持することでした。'));
    },
  };

  /* ================= 3. the carry: successive against anticipating ================= */
  function addends(mode, N, seed) {
    if (mode === 0) return [Array(N).fill(9), Array.from({ length: N }, (_, i) => (i === 0 ? 1 : 0))];
    let s = (seed * 2654435761 + 97) >>> 0; const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    const A = [], B = [];
    if (mode === 1) { for (let i = 0; i < N; i++) { A.push(Math.floor(rnd() * 10)); B.push(Math.floor(rnd() * 10)); } return [A, B]; }
    const L9 = Math.min(N - 2, 3 + (seed % Math.max(1, N - 4)));
    for (let i = 0; i < N; i++) { const r1 = Math.floor(rnd() * 5), r2 = Math.floor(rnd() * 4); A.push(i === 0 ? 7 : i <= L9 ? 9 : r1); B.push(i === 0 ? 5 : i <= L9 ? 0 : r2); }
    return [A, B];
  }
  D['anticipating-carriage'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const N = Math.round(v.N), mode = Math.round(v.mode), [a, b] = addends(mode, N, Math.round(v.seed)), C = carryTimes(a, b), Tr = Math.max(1, C.ripple);
      const top = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', top), c2 = L.h('div', 'lab-col', top);
      L.h('p', 'lab-cap', c1, T(tx`One addition of two ${N}-digit numbers, units on the right. After the wheels turn, a gold mark stands over every place that owes a carry. Above: successive carriage makes the carries one place at a time, so a carry that lands on a 9 must wait for the next step. Below: anticipating carriage finds the run of nines first and makes every carry in one step.`, tx`2 つの ${N} 桁の数の 1 回の加算で、一の位が右です。車が回った後、繰り上がりを受け取るべきすべての位に金色の印が立ちます。上：逐次繰り上げは 1 桁ずつ繰り上がりを行うので、9 に届いた繰り上がりは次のステップを待たなければなりません。下：先回り繰り上げは、9 の並びを先に見つけ、すべての繰り上がりを 1 ステップで行います。`));
      const W = N + 1.2, f = L.fig(c1, { x: [-0.6, W], y: [0, 6.4], axes: false, grid: false, aspect: Math.min(0.62, 7 / W), maxH: 320 });
      const X = (i) => N - 1 - i + 0.5;
      const gR = f.group('main');
      const drawRow = (y, stepNow, antic) => {
        const ad = C, shown = ad.raw, done = ad.cin.map((c, i) => c && (antic ? stepNow >= 1 : stepNow >= ad.tau[i]));
        for (let i = 0; i < N; i++) {
          const pend = ad.cin[i] && !done[i], d = done[i] ? ad.out[i] : shown[i];
          gR.appendChild(f.rect(X(i) - 0.42, y - 0.42, 0.84, 0.84, { c: pend ? 'hl' : done[i] ? 'c3' : 'c2', fill: true, fo: pend ? 0.45 : 0.2, w: 1, layer: 'main' }));
          gR.appendChild(f.text(X(i), y, String(d), { dy: 5, layer: 'main' }));
        }
      };
      f.text(-0.5, 5.6, T('A', 'A'), { small: true, anchor: 'start', c: 'muted' }); f.text(-0.5, 4.8, T('B', 'B'), { small: true, anchor: 'start', c: 'muted' });
      for (let i = 0; i < N; i++) { f.text(X(i), 5.6, String(C.A[i]), { small: true, c: 'muted' }); f.text(X(i), 4.8, String(C.B[i]), { small: true, c: 'muted' }); }
      f.seg([0, 4.35], [N, 4.35], { c: 'muted', w: 1 });
      const lab1 = f.text(-0.5, 3.75, '', { small: true, anchor: 'start', c: 'c1', layer: 'main' }), lab2 = f.text(-0.5, 1.75, '', { small: true, anchor: 'start', c: 'c4', layer: 'main' });
      const frame = (tt) => {
        gR.replaceChildren();
        const sR = Math.min(Tr, Math.floor(tt)), sA = Math.min(1, Math.floor(tt));
        drawRow(3.0, sR, false); drawRow(1.0, sA, true);
        lab1.textContent = T(`successive: step ${sR} of ${C.ripple}`, `逐次：ステップ ${sR}／${C.ripple}`);
        lab2.textContent = T(`anticipating: step ${sA} of ${C.anticipating}`, `先回り：ステップ ${sA}／${C.anticipating}`);
      };
      frame(1e9);
      L.h('p', 'lab-cap', c2, T(tx`Carry steps needed for one addition against the number of digits. Successive carriage needs one step, plus one more for every 9 that a carry has to pass through: \(N-1\) in the worst case, fewer than two on average for random numbers. Anticipating carriage always needs one. Drag the gold point to change the width of the column.`, tx`1 回の加算に必要な繰り上げのステップ数を、桁数に対して描いています。逐次繰り上げには 1 ステップに加えて、繰り上がりが通り抜けなければならない 9 の数だけステップが必要です。最悪の場合は \(N-1\)、でたらめな数では平均 2 ステップ未満です。先回り繰り上げは常に 1 ステップです。金色の点をドラッグすると列の桁数が変わります。`));
      st.ml ??= {}; const ml = (n) => (st.ml[n] ??= meanLongest(n));
      const g = L.fig(c2, { x: [2, 32], y: [0, 32], aspect: 0.75, maxH: 330, xlabel: T(tx`digits \(N\)`, tx`桁数 \(N\)`), ylabel: T('carry steps', '繰り上げのステップ数') });
      g.line([[2, 1], [32, 31]], { c: 'c1', w: 2.2 });
      g.line(L.seq(31, (i) => [i + 2, ml(i + 2)]), { c: 'c1', w: 2, dash: '5 4' });
      g.line([[2, 1], [32, 1]], { c: 'c4', w: 2.2 });
      g.dot(N, C.ripple, { c: 'c1', r: 4.5 });
      g.handle(N, N - 1, { c: 'hl', axis: 'x', bounds: [4, 31, 0, 32], label: T('digits', '桁数'), onDrag: (x) => ctx.set('N', clamp(Math.round(x), 4, 31)) });
      g.text(31, 29.5, T('worst case', '最悪の場合'), { small: true, anchor: 'end', c: 'c1' }); g.text(31, ml(31) + 4.4, T('random numbers, average', 'でたらめな数、平均'), { small: true, anchor: 'end', c: 'c1' }); g.text(16, 2.9, T('anticipating', '先回り'), { small: true, anchor: 'end', c: 'c4' });
      L.legend(ctx.host, [{ c: 'c2', kind: 'fill', label: T('digit after the wheels turn', '車が回った後の数字') }, { c: 'hl', kind: 'fill', label: T('carry still owed', 'まだ受け取っていない繰り上がり') }, { c: 'c3', kind: 'fill', label: T('carry made', '行われた繰り上がり') }, { c: 'c1', label: T('successive carriage', '逐次繰り上げ') }, { c: 'c4', label: T('anticipating carriage', '先回り繰り上げ') }]);
      ctx.readout([
        { k: T('places receiving a carry', '繰り上がりを受け取る位'), v: String(C.cin.reduce((s, c) => s + c, 0)) },
        { k: T('longest chain through nines', '9 を通る最も長い連鎖'), v: String(Math.max(0, C.ripple - 1)), tone: 'key' },
        { k: T('steps: successive, anticipating', 'ステップ数：逐次、先回り'), v: tx`\(${C.ripple},\ ${C.anticipating}\)` },
      ], mode === 0
        ? T(tx`Adding 1 to a row of nines is the worst case: every place carries into the next, and done one place at a time it takes \(N-1\) steps. On a 31-digit column, the width of Babbage’s Difference Engine No. 2, that is 30 steps for one addition.`, tx`9 の並びに 1 を足すのが最悪の場合です。どの位も次の位に繰り上がり、1 桁ずつ行うと \(N-1\) ステップかかります。バベッジの階差機関 2 号の幅である 31 桁の列では、1 回の加算に 30 ステップです。`)
        : T('With ordinary numbers the runs of carries are short, because a carry passes through a place only when its two digits sum to 9. The worst case, not the average, sets the length of a machine cycle, which is why Babbage spent years on carrying.', 'ふつうの数では繰り上がりの連鎖は短くなります。繰り上がりがある位を通り抜けるのは、その位の 2 つの数字の和が 9 のときだけだからです。機械の 1 サイクルの長さを決めるのは平均ではなく最悪の場合で、バベッジが繰り上げに何年も費やしたのはそのためです。'));
      st.anim = L.animator(ctx.host, (dt, tt, lab) => { frame(tt * 1.4); lab.textContent = T('carry steps, slowed for viewing', '繰り上げのステップ、見やすいように遅くして表示'); return tt * 1.4 < Tr + 1; }, { autoplay: false, once: true, initialT: 1e4, playLabel: T('Make the carries', '繰り上げを行う') });
    },
  };
})();
