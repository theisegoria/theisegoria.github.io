'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI;
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));
  const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, s) => a.map((x) => x * s), dot = (a, b) => a.reduce((t, x, i) => t + x * b[i], 0), norm = (a) => Math.sqrt(dot(a, a));

  /* ================= models (SI units unless a name says otherwise) =================
   * 1. Four fields with sharp-edged sources of radius a = 2 cm, all exact:
   *    0 a ball of evenly spread charge Q, E = rho r/(3 eps0) inside and Q/(4 pi eps0 r^2) outside;
   *    1 an evenly magnetized ball of remanence Br, B = 2 Br/3 inside and a pure dipole outside;
   *    2 a long coil whose field rises at the rate G: E runs round the axis with curl -G inside, 0 outside;
   *    3 a long thick bar with current I: B runs round the axis with curl mu0 J inside, 0 outside.
   *    Fluxes and circulations are integrals over the six faces or four edges. The right sides come from the
   *    overlap of the box with the ball, or of the square with the disc, and use nothing of the field.
   * 2. A capacitor with round plates (radius Rp, gap d << Rp, edge field neglected) charged by a steady current I.
   *    The surface is a bag with the loop, radius rho, as its rim. Its base is above, between or below the plates.
   *    At radius rho the plate carries the radial current I (1 - rho^2/Rp^2), the charge still on its way out.
   * 3. dB/dt = dE/dx, eps dE/dt = (1/mu0) dB/dx - K(t) delta(x): E along z, B along y, one step after the other on
   *    a staggered grid (Yee). Exact answer: E = -(K(t - |x|/v)/2) mu0 v, B = sign(x) mu0 K(t - |x|/v)/2. */
  const EPS0 = 8.8541878128e-12, MU0 = 1.25663706212e-6, C0 = 299792458;
  const GX = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526], GW = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];
  const quad = (f, a, b, n = 12) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) s += GW[k] * f(a + h * (i + 0.5 + 0.5 * GX[k])); return (s * h) / 2; };
  const Ra = 0.02, Q0 = 1e-8, BR = 1.2, GB = 50, IB = 1000;
  const FIELD = [
    (p) => { const r = norm(p), k = Q0 / (4 * PI * EPS0) / Math.max(r, Ra) ** 3; return mul(p, k); },
    (p) => { const r = norm(p); if (r < Ra) return [0, 0, (2 * BR) / 3]; const n = mul(p, 1 / r), k = (BR / 3) * (Ra / r) ** 3; return [3 * n[2] * n[0] * k, 3 * n[2] * n[1] * k, (3 * n[2] * n[2] - 1) * k]; },
    (p) => { const r2 = Math.max(p[0] * p[0] + p[1] * p[1], 0), k = (-GB / 2) * (r2 < Ra * Ra ? 1 : (Ra * Ra) / r2); return [-p[1] * k, p[0] * k, 0]; },
    (p) => { const r2 = p[0] * p[0] + p[1] * p[1], k = (MU0 * IB) / (TAU * Math.max(r2, Ra * Ra)); return [-p[1] * k, p[0] * k, 0]; }];
  // faces of the box: right, left, front, back, top, bottom; edges of the square, walked counterclockwise: front, right, back, left
  const FACES = [[1, 0, 0], [-1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]];
  const EDGES = [[[0, -1, 0], [1, 0, 0]], [[1, 0, 0], [0, 1, 0]], [[0, 1, 0], [-1, 0, 0]], [[-1, 0, 0], [0, -1, 0]]];
  function parts(law, x, s, n = 12) { // metres in, one number for each face or edge out
    const F = FIELD[law], h = s / 2, c = [x, 0, 0];
    if (law < 2) return FACES.map((N) => { const i = N.findIndex((q) => q), a = (i + 1) % 3, b = (i + 2) % 3; return quad((u) => quad((w) => { const p = [0, 0, 0]; p[i] = N[i] * h; p[a] = u; p[b] = w; return F(add(c, p))[i] * N[i]; }, -h, h, n), -h, h, n); });
    return EDGES.map(([o, t]) => quad((u) => dot(F(add(c, add(mul(o, h), mul(t, u)))), t), -h, h, 4 * n));
  }
  const sum = (a) => a.reduce((p, q) => p + q, 0);
  // area shared by a centered square of side 2h and a centered disc of radius r
  const sqDisc = (r, h) => (r <= h ? PI * r * r : r >= h * Math.SQRT2 ? 4 * h * h : PI * r * r - 4 * (r * r * Math.acos(h / r) - h * Math.sqrt(r * r - h * h)));
  const over = (x, s, f) => { const a = Math.max(-Ra, x - s / 2), b = Math.min(Ra, x + s / 2); return a < b ? quad(f, a, b, 60) : 0; };
  const shareBall = (x, s) => over(x, s, (u) => sqDisc(Math.sqrt(Math.max(0, Ra * Ra - u * u)), s / 2)); // volume of the ball inside the box
  const shareDisc = (x, s) => over(x, s, (u) => 2 * Math.min(s / 2, Math.sqrt(Math.max(0, Ra * Ra - u * u))));
  const rhs = (law, x, s) => (law === 0 ? (Q0 * shareBall(x, s)) / ((4 / 3) * PI * Ra ** 3) / EPS0 : law === 1 ? 0 : law === 2 ? -GB * shareDisc(x, s) : (MU0 * IB * shareDisc(x, s)) / (PI * Ra * Ra));

  const CAP = { R: 0.1, d: 0.01 }; CAP.C = (EPS0 * PI * CAP.R ** 2) / CAP.d;
  function crossing(zone, rho, I) { // zone 0 above the plates, 1 between them, 2 below both. Counted downward and outward.
    const k = Math.min(1, (rho / CAP.R) ** 2), wire = zone === 1 ? 0 : I, plate = zone === 1 ? I * (1 - k) : 0, disp = zone === 1 ? I * k : 0;
    return { wire, plate, disp, total: wire + plate + disp };
  }
  const bWire = (rho, I) => (MU0 * I) / (TAU * rho), bGap = (rho, I) => ((MU0 * I) / TAU) * (rho < CAP.R ? rho / CAP.R ** 2 : 1 / rho);

  const KS = 1; // A/m, the crest of the sheet current
  const pulse = (t, w) => KS * Math.exp(-(((t - 2.5 * w) / w) ** 2));
  function yee(t, w, er, dx = 0.01, half = 4.6) {
    const n = Math.round((2 * half) / dx) + 1, m = (n - 1) / 2, E = new Float64Array(n), B = new Float64Array(n - 1), N = Math.max(1, Math.ceil((t * C0) / Math.sqrt(er) / dx / 0.995)), dt = t / N, a = dt / dx, b = dt / (EPS0 * er) / MU0 / dx, j = dt / (EPS0 * er) / dx;
    for (let i = 0; i < n - 1; i++) B[i] = 0;
    for (let k = 0; k < N; k++) {
      for (let i = 0; i < n - 1; i++) B[i] += a * (E[i + 1] - E[i]);                                  // Faraday, at half steps
      for (let i = 1; i < n - 1; i++) E[i] += b * (B[i] - B[i - 1]);                                    // Ampere and Maxwell
      E[m] -= j * pulse((k + 0.5) * dt, w);                                                            // the sheet of current
    }
    // bring B half a step forward so that both belong to the same moment
    const B1 = B.map((q, i) => q + 0.5 * a * (E[i + 1] - E[i])), x0 = -half, at = (A, off) => (x) => { const u = (x - x0) / dx - off, i = Math.floor(u); return i < 0 || i + 1 >= A.length ? 0 : A[i] + (u - i) * (A[i + 1] - A[i]); };
    return { E: at(E, 0), B: at(B1, 0.5), dt, N, raw: E, x0, dx };
  }
  const exact = (x, t, w, er) => { const v = C0 / Math.sqrt(er), k = pulse(t - Math.abs(x) / v, w); return { E: (-k / 2) * MU0 * v, B: (Math.sign(x) * MU0 * k) / 2 }; };
  function crest(g) { let i = Math.round(-g.x0 / g.dx) + 4, b = i; for (; i < g.raw.length - 1; i++) if (Math.abs(g.raw[i]) > Math.abs(g.raw[b])) b = i; const p = Math.abs(g.raw[b - 1]), q = Math.abs(g.raw[b]), r = Math.abs(g.raw[b + 1]), dd = p - 2 * q + r; return g.x0 + g.dx * (b + (dd ? (0.5 * (p - r)) / dd : 0)); }
  (window.LabModels = window.LabModels || {})['maxwell-equations'] = { EPS0, MU0, C0, Ra, Q0, BR, GB, IB, FIELD, parts, sum, rhs, shareBall, shareDisc, CAP, crossing, bWire, bGap, pulse, yee, exact, crest };

  /* ================= shared drawing ================= */
  const isFlat = () => /[?&]flat\b/.test(location.search);
  function frame(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.ah = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
    st.cap2 = L.h('p', 'lab-cap', c1); st.g2 = L.h('div', '', c1); st.cap3 = L.h('p', 'lab-cap', c2); st.g3 = L.h('div', '', c2);
    st.leg = L.h('div', '', st.frame);
  }
  // many arrows at once: list of [from, vector]
  function arrows(S, max, c, r, o = {}) {
    const TH = S.THREE, mat = S.mat(c, { rough: 0.35, coat: 0.5, ...o }), sh = new TH.InstancedMesh(new TH.CylinderGeometry(1, 1, 1, 10), mat, max), hd = new TH.InstancedMesh(new TH.ConeGeometry(1, 1, 14), mat, max);
    const M = new TH.Matrix4(), q = new TH.Quaternion(), up = new TH.Vector3(0, 1, 0), d = new TH.Vector3(), p = new TH.Vector3(), sc = new TH.Vector3(); for (const m of [sh, hd]) { m.frustumCulled = false; m.castShadow = !o.noShadow; S.add(m); }
    return { mat, lay(list) {
      const k = list.filter((a) => norm(a[1]) > 0.02).slice(0, max); sh.count = hd.count = k.length;
      k.forEach(([a, w], i) => { const l = norm(w), u = mul(w, 1 / l), hl = Math.min(0.45 * l, r * 6.5), rr = Math.min(r, l * 0.12); d.set(...u); q.setFromUnitVectors(up, d); p.set(...add(a, mul(u, (l - hl) / 2))); sh.setMatrixAt(i, M.compose(p, q, sc.set(rr, l - hl, rr))); p.set(...add(a, mul(u, l - hl / 2))); hd.setMatrixAt(i, M.compose(p, q, sc.set(rr * 2.6, hl, rr * 2.6))); });
      sh.instanceMatrix.needsUpdate = hd.instanceMatrix.needsUpdate = true; S.invalidate();
    } };
  }
  const cyl = (S, r, z0, z1, mat, o = {}) => { const TH = S.THREE, m = new TH.Mesh(new TH.CylinderGeometry(r, r, z1 - z0, o.k ?? 72, 1, !!o.open), mat); m.rotation.x = PI / 2; m.position.set(0, 0, (z0 + z1) / 2); m.castShadow = !o.ghost; m.receiveShadow = !o.ghost; return S.add(m) || m; };

  /* ================= 1. a box and a loop (3D) ================= */
  const UNIT = [[tx`\mathrm{V\,m}`, 1, 0], [tx`\mathrm{mWb}`, 1e3, 3], [tx`\mathrm{mV}`, 1e3, 2], [tx`\mathrm{\mu T\,m}`, 1e6, 0]];
  const PER = [[tx`\mathrm{MV/m^2}`, 1e-6], [tx`\mathrm{T/m}`, 1], [tx`\mathrm{V/m^2}`, 1], [tx`\mathrm{T/m}`, 1]];
  const FREF = [Q0 / (4 * PI * EPS0 * Ra * Ra), (2 * BR) / 3, (GB * Ra) / 2, (MU0 * IB) / (TAU * Ra)];
  const show = (law, q) => nt(q * UNIT[law][1], UNIT[law][2]);
  const len = (law, F) => 1.15 * Math.sqrt(norm(F) / FREF[law]); // arrow length in cm of the drawing
  const PTS = [1, 2, 3.05, 4.1, 5.3].flatMap((r, i) => L.seq([6, 12, 12, 12, 16][i], (k) => { const a = (TAU * (k + (i % 2) / 2)) / [6, 12, 12, 12, 16][i]; return [r * Math.cos(a), r * Math.sin(a)]; }));
  const fieldArrows = (law) => PTS.map(([u, w]) => { const p = law < 2 ? [u, 0, w] : [u, w, 0.03], F = FIELD[law](mul(p, 0.01)), n = norm(F); if (n < 1e-12) return [p, [0, 0, 0]]; const v = mul(F, len(law, F) / n); return [sub(p, mul(v, 0.5)), v]; }).filter(([a, v]) => Math.abs(a[0] + v[0] / 2) < 5.6 && Math.max(Math.abs(a[1] + v[1] / 2), Math.abs(a[2] + v[2] / 2)) < 4.3);
  const curveCache = {};
  const curve = (law, s) => (curveCache[`${law},${s}`] ??= L.seq(91, (i) => { const x = (i / 90) * 0.045; return [x * 100, sum(parts(law, x, s / 100, 8)) * UNIT[law][1], rhs(law, x, s / 100) * UNIT[law][1]]; }));
  D['mx-laws'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, law = clamp(Math.round(v.law), 0, 3), x = clamp(v.x, 0, 4.5), s = clamp(v.s, 0.5, 3), P = parts(law, x / 100, s / 100), tot = sum(P), R = rhs(law, x / 100, s / 100), box = law < 2, phone = (ctx.host.clientWidth || 900) < 560;
      frame(ctx);
      (st.capA = () => { const d = st.flat || isFlat() ? '' : T('Drag the gold ball to move it. ', '金色の玉をドラッグすると動きます。'); L.setText(st.cap1, [
        T(tx`A plastic ball of radius 2 cm with \(10\) nC of charge spread evenly through it, and a box. ${d}Orange arrows leave the box, blue ones enter it. Lengths grow like the square root of the strength.`, tx`半径 2 cm のプラスチックの球の全体に \(10\) nC の電荷が均一に入っています。${d}箱の橙の矢印は出ていく流れ、青は入ってくる流れです。矢印の長さは強さの平方根に比例します。`),
        T(tx`A round magnet of radius 2 cm, with a remanence of \(1.2\) T, and a box. ${d}Orange arrows leave the box, blue ones enter it. Lengths grow like the square root of the strength.`, tx`半径 2 cm、残留磁束密度 \(1.2\) T の球形の磁石です。${d}箱の橙の矢印は出ていく流れ、青は入ってくる流れです。矢印の長さは強さの平方根に比例します。`),
        T(tx`A long coil of radius 2 cm, cut open at the height of the loop. The field inside points up and grows by \(50\) tesla per second. The thin arrows are the electric field this makes. ${d}`, tx`半径 2 cm の長いコイルを、輪の高さで切り開いた図です。中の磁場は上向きで、毎秒 \(50\) テスラずつ強くなっています。細い矢印は、それが作る電場です。${d}`),
        T(tx`A long copper bar of radius 2 cm carrying \(1000\) A upward, cut open at the height of the loop. The thin arrows are the magnetic field. ${d}`, tx`半径 2 cm の長い銅の棒に上向きに \(1000\) A が流れています。輪の高さで切り開いた図で、細い矢印は磁場です。${d}`)][law]); })();
      L.setText(st.cap2, box ? T('The flow out through each face, their sum, and what the law says it must be.', '各面から出る流れ、その合計、そして法則が与える値です。') : T('The push along each edge, walking counterclockwise, their sum, and what the law says it must be.', '反時計回りに歩いたときの各辺での押し、その合計、そして法則が与える値です。'));
      L.setText(st.cap3, box ? T('The sum (line) and the right side of the law (rings), for every place of the box. Drag the point.', '箱の位置ごとの合計（線）と、法則の右辺（白丸）です。金色の点をドラッグできます。') : T('The sum (line) and the right side of the law (rings), for every place of the loop. Drag the point.', '輪の位置ごとの合計（線）と、法則の右辺（白丸）です。金色の点をドラッグできます。'));
      const U = UNIT[law], ps = P.map((q) => q * U[1]), t1 = tot * U[1], r1 = R * U[1];
      st.g2.replaceChildren(); st.g3.replaceChildren();
      { const n = ps.length, nm = box ? [T('right', '右'), T('left', '左'), T('front', '前'), T('back', '後'), T('top', '上'), T('bottom', '下')] : [T('front', '前'), T('right', '右'), T('back', '後'), T('left', '左')], big = Math.max(1e-6, ...ps.map(Math.abs), Math.abs(t1)) * 1.22, W = n + 2.5, xs = [...ps.map((_, i) => i + 0.5), n + 1, n + 2];
        const f = L.fig(st.g2, { x: [0, W], y: [-big, big], aspect: 0.72, maxH: 320, ylabel: `\\(${U[0]}\\)`, ticksX: [...nm, T('sum', '合計'), T('law', '法則')].map((q, i) => [xs[i], q]) }); f.hline(0, { c: 'muted', w: 1.2, dash: false }); f.vline(n + 0.25, { c: 'muted', w: 1 });
        [...ps, t1, r1].forEach((q, i) => { const c = i === n + 1 ? 'ink' : i === n ? 'hl' : q >= 0 ? 'c2' : 'c1'; if (Math.abs(q) > big * 1e-4) f.rect(xs[i] - 0.34, Math.min(0, q), 0.68, Math.abs(q), { c, fill: c, fo: i === n + 1 ? 0.12 : 0.5, w: 1.6, ...(i === n + 1 ? { dash: '4 3' } : {}) }); else f.seg([xs[i] - 0.34, 0], [xs[i] + 0.34, 0], { c, w: 3 }); }); }
      { const cv = curve(law, s), mx = law === 1 ? Math.max(...FACES.map((_, i) => Math.abs(parts(1, 0, s / 100)[i]))) * 1e3 : Math.max(...cv.map((q) => Math.abs(q[1]))), lo = law === 2 ? -1.2 * mx : law === 1 ? -1.2 * mx : -0.12 * mx, hi = law === 2 ? 0.12 * mx : 1.2 * mx;
        const f = L.fig(st.g3, { x: [0, 4.5], y: [lo, hi], aspect: 0.72, maxH: 320, xlabel: T('distance of its center from the axis (cm)', '中心の軸からの距離（cm）'), ylabel: `\\(${U[0]}\\)` }); f.vline(2, { c: 'muted', w: 1.2, dash: '4 4' }); f.line(cv.map((q) => [q[0], q[1]]), { c: 'c3', w: 2.6 }); cv.forEach((q, i) => { if (i % 6 === 0) f.dot(q[0], q[2], { c: 'ink', r: 2.6, hollow: true }); }); f.handle(x, t1, { c: 'hl', r: 8, axis: 'x', label: 'x', onDrag: (u) => ctx.set('x', u) }); }
      st.leg.replaceChildren(); L.legend(st.leg, box ? [{ c: 'c2', kind: 'fill', label: T('outward', '外向き') }, { c: 'c1', kind: 'fill', label: T('inward', '内向き') }, { c: 'c3', label: T('the field', '場') }] : [{ c: 'c2', kind: 'fill', label: T('along the walk', '歩く向き') }, { c: 'c1', kind: 'fill', label: T('against it', '逆向き') }, { c: 'c3', label: T('the field', '場') }]);
      const size = box ? (s / 100) ** 3 : (s / 100) ** 2, inside = law === 0 ? shareBall(x / 100, s / 100) / ((4 / 3) * PI * Ra ** 3) : law === 1 ? 0 : shareDisc(x / 100, s / 100) / (PI * Ra * Ra), whole = law === 1 ? 0 : (law === 0 ? shareBall(x / 100, s / 100) : shareDisc(x / 100, s / 100)) / size, zero = Math.abs(R) < 1e-15;
      ctx.readout([
        { k: box ? T('total flow out', '外へ出る流れの合計') : T('total round the loop', '輪 1 周の合計'), v: `\\(${show(law, tot)}\\ ${U[0]}\\)`, tone: 'key' },
        { k: [T('charge in the box', '箱の中の電荷'), T('magnetic charge in the box', '箱の中の磁荷'), T('rise of the flux through it', '輪を貫く磁束の増え方'), T('current through it', '輪を貫く電流')][law], v: [`\\(${nt(inside * 10, 3)}\\ \\mathrm{nC}\\)`, T('none', 'なし'), `\\(${nt(GB * shareDisc(x / 100, s / 100) * 1e3, 2)}\\ \\mathrm{mWb/s}\\)`, `\\(${nt(inside * IB, 1)}\\ \\mathrm{A}\\)`][law] },
        { k: T('the law says', '法則の値'), v: `\\(${show(law, R)}\\ ${U[0]}\\)` },
        { k: box ? T('total ÷ volume', '合計 ÷ 体積') : T('total ÷ area', '合計 ÷ 面積'), v: `\\(${nt((law === 1 ? 0 : tot / size) * PER[law][1], law === 3 ? 3 : law === 0 ? 2 : 1)}\\ ${PER[law][0]}\\)` },
      ], law === 1 ? T('Whatever goes in comes out, wherever the box is, even half inside the magnet.', '箱をどこに置いても、磁石に半分入れても、入ったものは必ず出ていきます。')
        : zero ? box ? T('No charge inside: strong flow through single faces, but the sum is zero.', '中に電荷はありません。1 つ 1 つの面には強い流れがあっても、合計は 0 です。') : T('Nothing passes through the loop, so the pushes on its edges cancel, although the field is not zero.', '輪を貫くものがないので、場が 0 でなくても、各辺での押しは打ち消し合います。')
          : whole > 1 - 1e-9 ? box ? T('The box lies wholly in the charge. Move it or shrink it: total ÷ volume stays the same.', '箱全体が電荷の中にあります。動かしても縮めても、合計 ÷ 体積は変わりません。') : T('The loop lies wholly inside. Move it or shrink it: total ÷ area stays the same.', '輪全体が中にあります。動かしても縮めても、合計 ÷ 面積は変わりません。')
            : T('Only the part of the source inside counts.', '数えられるのは、中に入っている源の部分だけです。'));
      const dens = P.map((q) => q / (box ? (s / 100) ** 2 : s / 100) / FREF[law]), tips = dens.map((q, i) => { const o = box ? FACES[i] : EDGES[i][0], t = box ? FACES[i] : EDGES[i][1], c = add([x, 0, box ? 0 : 0.05], mul(o, s / 2)), l = Math.min(1.5 * Math.sqrt(Math.abs(q)), box ? 9 : 0.85 * s); return box ? (q > 0 ? [c, mul(t, l)] : [add(c, mul(t, l)), mul(t, -l)]) : [sub(c, mul(t, (Math.sign(q) * l) / 2)), mul(t, Math.sign(q) * l)]; });
      const Q3 = (p) => (box ? [p[0] + p[1] * 0.38, p[2] + p[1] * 0.26] : [p[0] + p[1] * 0.3, p[1] * 0.62 + p[2]]);
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-5.7, 6.6], y: box ? [-4.4, 4.4] : [-3.4, 3.4], equal: true, axes: false, grid: false, maxH: 460 }); if (box) f.circle(0, 0, 2, { c: 'c4', fill: 'c4', fo: 0.18, w: 1.6 }); else f.poly(L.seq(60, (i) => Q3([2 * Math.cos((TAU * i) / 60), 2 * Math.sin((TAU * i) / 60), 0])), { c: 'c4', fill: 'c4', fo: 0.18, w: 1.6 });
        for (const [a, w] of fieldArrows(law)) if (norm(w) > 0.05) f.arrow(Q3(a), Q3(add(a, w)), { c: 'c3', w: 1.4, op: 0.75 }); const h = s / 2, cs = box ? [-h, h].flatMap((z) => [[-h, -h, z], [h, -h, z], [h, h, z], [-h, h, z]]) : [[-h, -h, 0], [h, -h, 0], [h, h, 0], [-h, h, 0]], W = cs.map((q) => Q3(add(q, [x, 0, 0]))); for (let k = 0; k < cs.length; k += 4) f.poly(W.slice(k, k + 4), { c: 'hl', w: 2.2, fill: 'hl', fo: 0.08 }); if (box) for (let i = 0; i < 4; i++) f.seg(W[i], W[i + 4], { c: 'hl', w: 2.2 }); tips.forEach(([a, w], i) => { if (norm(w) > 0.04) f.arrow(Q3(a), Q3(add(a, w)), { c: dens[i] >= 0 ? 'c2' : 'c1', w: 3.4 }); }); f.dot(...Q3([x, 0, 0]), { c: 'hl', r: 6 }); };
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return;
        if (st.law !== law) { st.law = law; st.src.forEach((g, i) => { g.visible = i === law; }); st.fa.lay(fieldArrows(law)); st.nm.forEach((q, i) => q.show(i === law)); S.look(...view(box, phone), true); }
        const h = s / 2; st.wire.update(box ? [-h, h].flatMap((a) => [-h, h].flatMap((b) => [[[x + a, b, -h], [x + a, b, h]], [[x + a, -h, b], [x + a, h, b]], [[x - h, a, b], [x + h, a, b]]])) : []);
        st.pan.forEach((m, i) => { m.visible = box ? true : i === 5; if (!m.visible) return; const N = box ? FACES[i] : [0, 0, -1]; m.position.set(...add([x, 0, box ? 0 : 0.03], mul(N, box ? h : 0))); m.scale.set(s, s, 1); const q = box ? clamp(dens[i], -1, 1) : 0; m.material.color.copy(S.colour(box ? (q >= 0 ? 'c2' : 'c1') : 'hl')); m.material.opacity = box ? 0.1 + 0.4 * Math.sqrt(Math.abs(q)) : 0.22; });
        st.edge.forEach((m, i) => { m.visible = !box; if (box) return; const [o, t] = EDGES[i], c = add([x, 0, 0.05], mul(o, h)); m.update([sub(c, mul(t, h)), add(c, mul(t, h))]); });
        st.tp.lay(tips.filter((_, i) => dens[i] > 0)); st.tn.lay(tips.filter((_, i) => dens[i] < 0)); st.hd.at([x, 0, box ? 0 : 0.05]); S.invalidate();
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.86 : 0.58, maxH: 540, camera: view(box, phone)[0], target: view(box, phone)[1], fov: 32,
        label: T('A source of a field with a small box or loop that can be moved through it. Drag to rotate; drag the gold ball.', '場の源と、その中を動かせる小さな箱または輪の 3D 図。ドラッグで回転、金色の玉もドラッグできます。'),
        init(S) {
          st.flat = false; st.S3 = S; st.law = -1; const TH = S.THREE, G = () => { const g = new TH.Group(); S.add(g); return g; }, put = (g, m) => { g.add(m); return m; };
          st.src = [G(), G(), G(), G()]; const ball = (mat) => { const m = new TH.Mesh(new TH.SphereGeometry(2, 72, 48), mat); m.castShadow = false; return m; };
          put(st.src[0], ball(S.mat('#b46a5a', { opacity: 0.32, rough: 0.3 }))); put(st.src[1], ball(S.mat('#aeb4ba', { opacity: 0.42, metal: 0.8, rough: 0.25 })));
          { const eq = L.seq(97, (i) => [2.01 * Math.cos((TAU * i) / 96), 2.01 * Math.sin((TAU * i) / 96), 0]); put(st.src[0], S.polyline(eq, { c: 'muted', opacity: 0.8, w: 1.2, add: false })); put(st.src[1], S.polyline(eq, { c: 'muted', opacity: 0.8, w: 1.2, add: false })); }
          const cu = S.mat('#b87333', { metal: 0.9, rough: 0.28 }), turns = 9; put(st.src[2], S.tube((t) => [2 * Math.cos(TAU * turns * t), 2 * Math.sin(TAU * turns * t), -2.3 + 2.1 * t], { n: turns * 40, r: 0.105, c: '#b87333', metal: 0.9, rough: 0.28, add: false, segments: turns * 40 }));
          put(st.src[2], S.polyline(L.seq(turns * 30, (i) => { const t = i / (turns * 30 - 1); return [2 * Math.cos(TAU * turns * t), 2 * Math.sin(TAU * turns * t), 0.15 + 2.1 * t]; }), { c: '#b87333', opacity: 0.28, w: 1.3, add: false })); put(st.src[2], S.arrow([0, 0, -1.9], [0, 0, 3.5], { c: 'c4', r: 0.05, add: false }));
          const rod = (z0, z1, mat, gh) => { const m = new TH.Mesh(new TH.CylinderGeometry(2, 2, z1 - z0, 72), mat); m.rotation.x = PI / 2; m.position.z = (z0 + z1) / 2; m.castShadow = !gh; return m; };
          put(st.src[3], rod(-2.3, 0, cu)); put(st.src[3], rod(0.01, 2.3, S.mat('#b87333', { opacity: 0.12, rough: 0.5 }), true)); put(st.src[3], S.arrow([0, 0, 0.1], [0, 0, 1.7], { c: 'c4', r: 0.05, add: false }));
          put(st.src[1], S.arrow([0, 0, -1.25], [0, 0, 2.5], { c: 'c4', r: 0.06, add: false }));
          st.nm = [S.label(tx`\(+\)`, [0, 0, 1.55], { c: 'c4' }), S.label('N', [0.1, 0, 1.6], { c: 'c4' }), S.label(tx`\(\mathbf B\)`, [0.12, 0, 1.6], { c: 'c4' }), S.label(tx`\(I\)`, [0.12, 0, 1.75], { c: 'c4' })];
          st.fa = arrows(S, 70, 'c3', 0.026, { noShadow: true }); st.tp = arrows(S, 6, 'c2', 0.055); st.tn = arrows(S, 6, 'c1', 0.055); st.wire = S.lines([], { c: 'hl', opacity: 1, w: 2.4 });
          st.pan = FACES.map((N) => { const m = new TH.Mesh(new TH.PlaneGeometry(1, 1), S.mat('c2', { opacity: 0.3, rough: 0.6, coat: 0 })); m.material.side = TH.DoubleSide; m.quaternion.setFromUnitVectors(new TH.Vector3(0, 0, 1), new TH.Vector3(...N)); m.castShadow = false; m.renderOrder = 3; S.add(m); return m; });
          st.edge = EDGES.map(() => S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.045, c: 'hl', segments: 2 }));
          st.hd = S.handle([x, 0, 0], { r: 0.1, plane: [[0, -1, 0], [0, 0, 0]], onDrag: (w) => { const q = clamp(Math.round(w.x * 10) / 10, 0, 4.5); ctx.set('x', q); return [q, 0, box ? 0 : 0.05]; } });
          S._floorZ = -4.6;
        },
        update() { apply(); }, fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };
  function view(box, phone) { return box ? (phone ? [[4.2, -20, 6.4], [0.5, 0, 0]] : [[3.8, -16.5, 5.4], [0.5, 0, 0]]) : (phone ? [[3.6, -17.4, 12.5], [0.5, 0, -0.3]] : [[3.2, -13.2, 9.4], [0.6, 0, -0.35]]); }

  /* ================= 2. the charging capacitor (3D) ================= */
  const Z = { loop: 1.75, top: 0.62, th: 0.1, low: -1.55, wire: 2.75 }, SC = 0.05; // one unit of the drawing is 5 cm across; the gap is drawn wider
  const baseZ = (b) => { let z = Z.loop - b * (Z.loop - Z.low); for (const [lo, hi] of [[Z.top, Z.top + Z.th], [-Z.top - Z.th, -Z.top]]) if (z > lo - 0.05 && z < hi + 0.05) z = z > (lo + hi) / 2 ? hi + 0.06 : lo - 0.06; return z; };
  const zoneOf = (z) => (z > Z.top ? 0 : z > -Z.top ? 1 : 2);
  D['mx-displacement'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, b = clamp(v.b, 0, 1), rho = clamp(v.rho, 2, 14), I = clamp(v.I, 0.2, 2) * 1e-3, zb = baseZ(b), zone = zoneOf(zb), X = crossing(zone, rho / 100, I), rd = rho / 5, phone = (ctx.host.clientWidth || 900) < 560; st.t = clamp(v.t, 0, 1);
      frame(ctx);
      (st.capA = () => L.setText(st.cap1, T(tx`A capacitor being charged${st.flat || isFlat() ? '' : ', with a quarter of each plate cut away'}. The gold ring is the loop and the violet bag is a surface whose rim is that loop. The plates have a radius of 10 cm; the 1 cm gap between them is drawn wider.${st.flat || isFlat() ? '' : ' Drag to look round.'}`, tx`充電中のコンデンサーです。${st.flat || isFlat() ? '' : '極板は 4 分の 1 を切り取って描いています。'}金色の輪が道、紫の袋がその道を縁とする面です。極板の半径は 10 cm で、1 cm のすき間は広げて描いています。${st.flat || isFlat() ? '' : 'ドラッグで見回せます。'}`)))();
      L.setText(st.cap2, T('What passes through the bag, sorted by kind. The sum never changes.', '袋を通り抜けるものを種類ごとに分けました。合計は変わりません。'));
      L.setText(st.cap3, T('The magnetic field on a ring of this radius: round the wire, and halfway between the plates. Drag the point.', 'この半径の輪の上の磁場です。導線のまわりと、極板の間の真ん中での値を示します。金色の点をドラッグできます。'));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      { const m = I * 1e3, f = L.fig(st.g2, { x: [0, 4.4], y: [0, m * 1.28], aspect: 0.72, maxH: 320, ylabel: 'mA', ticksX: [[0.5, T('wire', '導線')], [1.5, T('plate', '極板')], [2.5, T('changing E', 'E の変化')], [3.8, T('sum', '合計')]] }); f.vline(3.15, { c: 'muted', w: 1 });
        [[0.5, X.wire, 'c2'], [1.5, X.plate, 'c1'], [2.5, X.disp, 'c3'], [3.8, X.total, 'hl']].forEach(([x, q, c]) => { if (q > 1e-9) f.rect(x - 0.34, 0, 0.68, q * 1e3, { c, fill: c, fo: 0.5, w: 1.6 }); f.text(x, q * 1e3, `\\(${nt(q * 1e3, 2)}\\)`, { dy: -8, small: true, c }); }); }
      { const top = bWire(0.02, I) * 1e9 * 1.12, f = L.fig(st.g3, { x: [0, 14.5], y: [0, top], aspect: 0.72, maxH: 320, xlabel: tx`\(\rho\ (\mathrm{cm})\)`, ylabel: 'nT' }); f.vline(10, { c: 'muted', w: 1.2, dash: '4 4' }); f.line(L.sample(1.7, 14.5, 160, (x) => bWire(x / 100, I) * 1e9), { c: 'c2', w: 2.6 }); f.line(L.sample(0, 14.5, 200, (x) => (x < 1e-9 ? 0 : bGap(x / 100, I) * 1e9)), { c: 'c3', w: 2.6, dash: '6 4' }); f.handle(rho, bWire(rho / 100, I) * 1e9, { c: 'hl', r: 8, axis: 'x', label: 'ρ', onDrag: (u) => ctx.set('rho', u) }); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('current in the wire', '導線の電流') }, { c: 'c1', label: T('current in the plate', '極板の中の電流') }, { c: 'c3', label: T('changing electric field', '変化する電場') }, { c: 'c4', kind: 'fill', label: T('the surface', '面') }]);
      const read = () => { const q = I * st.t * 1e-6, E = q / (EPS0 * PI * CAP.R ** 2); ctx.readout([
        { k: T('current through the bag', '袋を通る電流'), v: `\\(${nt((X.wire + X.plate) * 1e3, 3)}\\ \\mathrm{mA}\\)`, tone: X.wire + X.plate < 1e-12 ? 'warn' : undefined },
        { k: tx`\(\varepsilon_0\,d\Phi_E/dt\)`, v: `\\(${nt(X.disp * 1e3, 3)}\\ \\mathrm{mA}\\)` },
        { k: T('sum', '合計'), v: `\\(${nt(X.total * 1e3, 3)}\\ \\mathrm{mA}\\)`, tone: 'key' },
        { k: T('field on the loop', '輪の上の磁場'), v: `\\(${nt(bWire(rho / 100, I) * 1e9, 2)}\\ \\mathrm{nT}\\)`, tone: 'key' },
        { k: T('charge, field in the gap', '電荷、すき間の電場'), v: `\\(${nt(q * 1e9, 2)}\\ \\mathrm{nC},\\ ${nt(E / 1e3, 2)}\\ \\mathrm{kV/m}\\)` },
      ], zone === 1 ? rho >= 10 ? T('No charge crosses the bag anywhere. Without the changing field the law would say that B is zero here, and it is not.', '袋を横切る電荷はどこにもありません。変化する電場を入れなければ、法則はここの B を 0 としてしまいますが、実際は 0 ではありません。') : T('The bag cuts through the upper plate, and there it catches the charge that is still spreading outward.', '袋は上の極板を突き抜け、外へ広がっていく途中の電荷をそこで拾います。')
        : zone === 0 ? T('The wire pierces the surface: the plain form of the law is enough.', '導線が面を貫いています。元の形の法則だけで足ります。') : T('The bag now holds the whole capacitor, and the wire pierces it at the bottom.', '袋はコンデンサー全体を包み、下の導線に貫かれています。')); };
      const eLen = () => 0.14 + 0.98 * st.t;
      const eList = () => [0.45, 0.95, 1.45, 1.86].flatMap((r, i) => L.seq([5, 9, 13, 17][i], (k) => { const a = (TAU * (k + 0.5)) / [5, 9, 13, 17][i], l = eLen(); return st.t < 0.004 || (!st.flat && Math.cos(a) > 0 && Math.sin(a) < 0) ? null : [[r * Math.cos(a), r * Math.sin(a), l / 2], [0, 0, -l]]; })).filter(Boolean);
      const nB = Math.max(5, Math.min(10, Math.round(6.5 * rd))), bList = () => L.seq(nB, (k) => { const a = (TAU * k) / nB, l = 0.75 * Math.sqrt((bWire(rho / 100, I) / bWire(0.1, 1e-3))); return [[rd * Math.cos(a), rd * Math.sin(a), Z.loop], mul([Math.sin(a), -Math.cos(a), 0], Math.min(clamp(l, 0.35, 1.1), (4.6 * rd) / nB))]; });
      const Q3 = (p) => [p[0] + p[1] * 0.28, p[2] + p[1] * 0.3];
      const ell = (r, z, n = 72) => L.seq(n, (i) => Q3([r * Math.cos((TAU * i) / n), r * Math.sin((TAU * i) / n), z]));
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-3.9, 3.9], y: [-3, 3], equal: true, axes: false, grid: false, maxH: 460 }); f.poly(ell(2, -Z.top), { c: 'ink', fill: 'muted', fo: 0.35, w: 1.4 }); f.seg([0, -Z.top], [0, -2.8], { c: 'c2', w: 5 }); for (const [a, w] of eList()) f.arrow(Q3(a), Q3(add(a, w)), { c: 'c3', w: 1.6 }); f.poly(ell(2, Z.top), { c: 'ink', fill: 'muted', fo: 0.35, w: 1.4 }); f.seg([0, Z.top], [0, 2.8], { c: 'c2', w: 5 }); f.poly(ell(rd, zb), { c: 'c4', fill: 'c4', fo: 0.22, w: 1.6 }); const e = 0; for (const s of [1, -1]) f.seg(Q3([s * rd, e, Z.loop]), Q3([s * rd, e, zb]), { c: 'c4', w: 1.8 }); f.poly(ell(rd, Z.loop), { c: 'hl', w: 4, fo: 0 }); for (const [a, w] of bList()) f.arrow(Q3(a), Q3(add(a, w)), { c: 'c1', w: 2 }); f.arrow([0.25, 2.75], [0.25, 2.2], { c: 'c2', w: 2.4 }); };
      const moving = () => { const S = st.S3; if (!S || st.flat) return; st.ea.lay(eList()); const n = Math.round(36 * st.t * I / 2e-3); const pos = L.seq(n, (i) => { const r = 1.85 * Math.sqrt((i + 0.5) / 36), a = i * 2.399963; return [r * Math.cos(a), r * Math.sin(a)]; }).filter(([x, y]) => !(x > 0 && y < 0)); st.qp.update(pos.map(([x, y]) => [x, y, Z.top - 0.03])); st.qn.update(pos.map(([x, y]) => [x, y, -Z.top + 0.03])); S.invalidate(); };
      const apply = () => { const S = st.S3; if (!S || st.flat) return; st.bag.geometry.dispose(); st.bag.geometry = lathe(S, rd, zb); st.ring.update(L.seq(72, (i) => [rd * Math.cos((TAU * i) / 72), rd * Math.sin((TAU * i) / 72), Z.loop])); st.ba.lay(bList()); st.bl.set([rd * 0.72 + 0.1, -rd * 0.72, Z.loop + 0.12]); moving(); };
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { st.t = Math.min(1, t / 4); ctx.set('t', st.t, true); read(); if (st.flat) drawFlat(); else moving(); } lab.textContent = T(`${st.t.toFixed(2)} µs after the switch`, `スイッチを入れて ${st.t.toFixed(2)} µs`); return t < 4; }, { autoplay: false, once: true, duration: 4, playLabel: T('Charge it', '充電する') });
      read();
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.98 : 0.66, maxH: 580, camera: phone ? [4.6, -14.2, 5.4] : [3.9, -11.4, 4.4], target: [0, 0, 0.1], fov: 32,
        label: T('A charging capacitor with a loop round its wire and a surface hanging from the loop. Drag to rotate.', '充電中のコンデンサー、導線を囲む輪、そこから垂れ下がる面の 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE, al = S.mat('#c7ccd2', { metal: 0.92, rough: 0.27 }), cu = S.mat('#b87333', { metal: 0.9, rough: 0.28 });
          for (const s of [1, -1]) { const sh = new TH.Shape(); sh.moveTo(0, 0); sh.absarc(0, 0, 2, 0, 1.5 * PI, false); sh.lineTo(0, 0); const g = new TH.ExtrudeGeometry(sh, { depth: Z.th - 0.02, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 72 }), m = new TH.Mesh(g, al); m.position.z = s > 0 ? Z.top + 0.01 : -Z.top - Z.th + 0.01; m.castShadow = m.receiveShadow = true; S.add(m); cyl(S, 0.075, s > 0 ? Z.top + Z.th : -Z.wire, s > 0 ? Z.wire : -Z.top - Z.th, cu, { k: 28 }); cyl(S, 0.2, s > 0 ? Z.top + Z.th : -Z.top - Z.th - 0.12, s > 0 ? Z.top + Z.th + 0.12 : -Z.top - Z.th, cu, { k: 40 }); }
          st.bag = new TH.Mesh(new TH.BufferGeometry(), S.mat('c4', { opacity: 0.3, rough: 0.5, coat: 0.2 })); st.bag.material.side = TH.DoubleSide; st.bag.castShadow = false; st.bag.frustumCulled = false; S.add(st.bag);
          st.ring = S.tube([[1, 0, 0], [0, 1, 0], [-1, 0, 0]], { r: 0.045, c: 'hl', closed: true, segments: 144 }); st.ea = arrows(S, 50, 'c3', 0.024); st.ba = arrows(S, 12, 'c1', 0.04);
          st.qp = S.points([], { c: 'c2', r: 0.05, max: 40 }); st.qn = S.points([], { c: 'c1', r: 0.05, max: 40 }); S.arrow([0.28, 0, 2.7], [0, 0, -0.75], { c: 'c2', r: 0.04 }); S.arrow([0.28, 0, -1.8], [0, 0, -0.75], { c: 'c2', r: 0.04 }); S.label(tx`\(I\)`, [0.42, 0, 2.45], { c: 'c2' }); st.bl = S.label(tx`\(\mathbf B\)`, [1, 0, 1], { c: 'c1' }); S.label(tx`\(\mathbf E\)`, [0.25, -0.35, 0.05], { c: 'c3' }); S._floorZ = -3.0;
        },
        update() { apply(); }, fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };
  // the bag: a straight wall from the loop down to a flat base with a rounded edge
  function lathe(S, r, zb) { const TH = S.THREE, h = Z.loop - zb, e = Math.min(0.12, h / 2, r / 3), P = [[0.001, zb]]; if (h < 0.02) P.push([r, zb]); else { for (let i = 0; i <= 8; i++) { const a = (PI / 2) * (i / 8); P.push([r - e + e * Math.sin(a), zb + e - e * Math.cos(a)]); } P.push([r, Z.loop]); } const g = new TH.LatheGeometry(P.map((q) => new TH.Vector2(q[0], q[1])), 96); g.rotateX(PI / 2); return g; }

  /* ================= 3. the pulse (3D) ================= */
  const EM = (MU0 * C0 * KS) / 2, BM = (MU0 * KS) / 2, HX = 3.6, AMP = 1.5;
  D['mx-wave'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, w = clamp(v.w, 0.4, 1.2) * 1e-9, er = clamp(v.er, 1, 9), u = clamp(v.u, 0.5, 5), vel = C0 / Math.sqrt(er), phone = (ctx.host.clientWidth || 900) < 560; st.t = clamp(v.t, 0, 16);
      frame(ctx);
      (st.capA = () => L.setText(st.cap1, T(tx`A copper sheet carries one short pulse of current. Orange arrows are \(\mathbf E\), blue ones \(\mathbf B\), drawn along one line; the same happens along every parallel line. The picture is 7 m long.${st.flat || isFlat() ? '' : ' Drag to look round.'}`, tx`銅の板に短い電流が 1 回だけ流れます。橙の矢印は \(\mathbf E\)、青の矢印は \(\mathbf B\) で、1 本の直線に沿って描いています。平行などの直線でも同じです。図の長さは 7 m です。${st.flat || isFlat() ? '' : 'ドラッグで見回せます。'}`)))();
      L.setText(st.cap2, T(tx`The same fields as curves. The lines were stepped from the two curl equations; the rings are the exact answer. The number \(1\) stands for \(188\) V/m and \(0.628\) µT.`, tx`同じ場を曲線で描きました。線は 2 つの回転の式から少しずつ計算したもの、白丸は正確な答えです。目盛りの \(1\) は \(188\) V/m と \(0.628\) µT を表します。`));
      L.setText(st.cap3, T(tx`Suppose a pulse moved with speed \(u\). Each law then demands its own ratio \(E/B\). They agree at one speed only. Drag the point.`, tx`パルスが速さ \(u\) で進むとします。すると 2 つの法則はそれぞれ \(E/B\) の比を決めます。両者が合う速さは 1 つだけです。金色の点をドラッグできます。`));
      const grid = () => (st.g = yee(Math.max(st.t, 0.01) * 1e-9, w, er));
      const side = () => {
        const g = st.g, f = L.fig((st.g2.replaceChildren(), st.g2), { x: [-HX, HX], y: [-1.25, 1.25], aspect: 0.72, maxH: 320, xlabel: tx`\(x\ (\mathrm m)\)`, ticksY: [[-1, '−1'], [0, '0'], [1, '1']] }); f.vline(0, { c: 'muted', w: 1.2 });
        f.line(L.sample(-HX, HX, 420, (x) => g.E(x) / EM), { c: 'c2', w: 5.5 }); f.line(L.sample(-HX, HX, 420, (x) => g.B(x) / BM), { c: 'c1', w: 2.2 }); L.seq(45, (i) => { const x = -HX + ((i + 0.5) / 45) * 2 * HX, q = exact(x, st.t * 1e-9, w, er); f.dot(x, q.E / EM, { c: 'c2', r: 2.2, hollow: true }); f.dot(x, q.B / BM, { c: 'c1', r: 2.2, hollow: true }); });
        const xc = crest(g), t0 = 2.5 * w, ok = st.t * 1e-9 > t0 + 1.2 * w && xc < 4.3, r1 = u * 1e8, r2 = (vel * vel) / (u * 1e8), pass = Math.abs(u * 1e8 / vel - 1) < 0.01;
        ctx.readout([
          { k: T('speed of the crest, measured', '山の速さ（測定値）'), v: ok ? `\\(${nt((xc / (st.t * 1e-9 - t0)) / 1e8, 3)}\\times10^8\\ \\mathrm{m/s}\\)` : T('wait for it to leave', '板を離れるまで待ちます'), tone: 'key' },
          { k: tx`\(1/\sqrt{\varepsilon_r\varepsilon_0\mu_0}\)`, v: `\\(${nt(vel / 1e8, 3)}\\times10^8\\ \\mathrm{m/s}\\)` },
          { k: T('crest', '山の高さ'), v: `\\(${nt((MU0 * vel * KS) / 2, 1)}\\ \\mathrm{V/m},\\ ${nt(BM * 1e6, 3)}\\ \\mathrm{\\mu T}\\)` },
          { k: tx`\(E/B\)`, v: `\\(${nt(vel / 1e8, 3)}\\times10^8\\ \\mathrm{m/s}\\)` },
        ], pass ? T('At this speed both laws ask for the same ratio, so the pulse can travel by itself.', 'この速さでは 2 つの法則が同じ比を求めるので、パルスはひとりで進めます。') : T(tx`At \(u=${nt(u, 2)}\times10^8\) m/s Faraday asks for \(E/B=${nt(r1 / 1e8, 2)}\times10^8\), Ampère and Maxwell for \(${nt(r2 / 1e8, 2)}\times10^8\): no such pulse.`, tx`\(u=${nt(u, 2)}\times10^8\) m/s では、ファラデーは \(E/B=${nt(r1 / 1e8, 2)}\times10^8\)、アンペールとマクスウェルは \(${nt(r2 / 1e8, 2)}\times10^8\) を求めます。そのようなパルスはありません。`));
      };
      { const f = L.fig((st.g3.replaceChildren(), st.g3), { x: [0, 5], y: [0, 6], aspect: 0.72, maxH: 320, xlabel: tx`\(u\ (10^8\,\mathrm{m/s})\)`, ylabel: tx`\(E/B\ (10^8\,\mathrm{m/s})\)` }), s = vel / 1e8; f.line([[0, 0], [5, 5]], { c: 'c4', w: 2.6 }); f.line(L.sample(s * s / 6.4, 5, 200, (x) => (s * s) / x), { c: 'c3', w: 2.6 }); f.dot(s, s, { c: 'ink', r: 6, hollow: true }); f.vline(u, { c: 'hl', w: 1.6, dash: '4 4' }); f.dot(u, Math.min(6, (s * s) / u), { c: 'c3', r: 5 }); f.handle(u, u, { c: 'hl', r: 8, axis: 'x', label: 'u', onDrag: (q) => ctx.set('u', q) }); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: tx`\(\mathbf E\)` }, { c: 'c1', label: tx`\(\mathbf B\)` }, { c: 'c4', label: T('Faraday', 'ファラデー') }, { c: 'c3', label: T('Ampère and Maxwell', 'アンペールとマクスウェル') }]);
      const NX = 58, xs = L.seq(NX, (i) => -HX + ((i + 0.5) / NX) * 2 * HX), eV = (x) => [0, 0, (AMP * st.g.E(x)) / EM], bV = (x) => [0, (AMP * st.g.B(x)) / BM, 0];
      const Q3 = (p) => [p[0] * 0.93 + p[1] * 0.42, p[2] + p[1] * 0.42 - p[0] * 0.12];
      const kNow = () => pulse(st.t * 1e-9, w) / KS;
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-3.9, 3.9], y: [-2.45, 2.45], equal: true, axes: false, grid: false, maxH: 440 }); f.poly([[0, -1.5, -1.5], [0, 1.5, -1.5], [0, 1.5, 1.5], [0, -1.5, 1.5]].map(Q3), { c: 'c2', fill: 'c2', fo: 0.14, w: 1.2 }); f.arrow(Q3([-HX, 0, 0]), Q3([HX, 0, 0]), { c: 'muted', w: 1.4 }); for (const x of xs) for (const [F, c] of [[bV, 'c1'], [eV, 'c2']]) { const q = F(x); if (norm(q) > 0.03) f.arrow(Q3([x, 0, 0]), Q3(add([x, 0, 0], q)), { c, w: 1.8 }); } for (const [F, c] of [[bV, 'c1'], [eV, 'c2']]) f.line(L.sample(-HX, HX, 260, (x) => Q3(add([x, 0, 0], F(x)))), { c, w: 2 }); };
      const moving = () => { const S = st.S3; if (!S || st.flat) return; st.ea.lay(xs.map((x) => [[x, 0, 0], eV(x)])); st.ba.lay(xs.map((x) => [[x, 0, 0], bV(x)])); const p = L.seq(241, (i) => -HX + (i / 240) * 2 * HX); st.ec.update(p.map((x) => add([x, 0, 0], eV(x)))); st.bc.update(p.map((x) => add([x, 0, 0], bV(x)))); const k = kNow(); st.ka.forEach((a, i) => a.set([0, -1.1 + i * 1.1, -0.65 * k], [0, 0, 1.3 * k > 0.03 ? 1.3 * k : 0])); const c = crest(st.g), on = c < HX - 0.25 && st.t * 1e-9 > 3.4 * w; st.nm.forEach((q) => q.show(on)); if (on) { st.nm[0].set([c, 0, eV(c)[2] - 0.42]); st.nm[1].set([c, bV(c)[1] + 0.12, 0]); } S.invalidate(); };
      const all = () => { grid(); side(); if (st.flat) drawFlat(); else moving(); };
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { st.t = Math.min(16, t * 2.2); ctx.set('t', st.t, true); all(); } lab.textContent = `${st.t.toFixed(1)} ns`; return st.t < Math.min(16, (2.5 * w + (HX + 0.4) / vel) * 1e9); }, { autoplay: false, once: true, duration: 7.3, playLabel: T('Send a pulse', 'パルスを送る') });
      grid(); side();
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.86 : 0.52, maxH: 520, camera: phone ? [6.4, -14.6, 6.6] : [3.9, -8.0, 4.0], target: [0, 0, -0.05], fov: phone ? 30 : 32,
        label: T('A pulse of electric and magnetic field leaving a sheet of current on both sides. Drag to rotate.', '電流の流れる板から両側へ出ていく電場と磁場のパルスの 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE, sh = new TH.Mesh(new TH.BoxGeometry(0.02, 3.4, 3.4), S.mat('#b87333', { opacity: 0.34, metal: 0.6, rough: 0.35 })); sh.castShadow = false; S.add(sh); const e = 1.7; S.lines([[[0, -e, -e], [0, e, -e]], [[0, e, -e], [0, e, e]], [[0, e, e], [0, -e, e]], [[0, -e, e], [0, -e, -e]]], { c: '#b87333', opacity: 1, w: 2 });
          S.arrow([-HX - 0.1, 0, 0], [2 * HX + 0.25, 0, 0], { c: 'muted', r: 0.012, noShadow: true }); S.label(tx`\(x\)`, [HX + 0.25, 0, 0.05], { c: 'muted' });
          st.ea = arrows(S, NX, 'c2', 0.02); st.ba = arrows(S, NX, 'c1', 0.02); st.ec = S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.022, c: 'c2', segments: 480 }); st.bc = S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.022, c: 'c1', segments: 480 }); st.ka = [0, 1, 2].map(() => S.arrow([0, 0, 0], [0, 0, 1], { c: 'hl', r: 0.035 }));
          st.nm = [S.label(tx`\(\mathbf E\)`, [0, 0, 0], { c: 'c2', align: 'middle' }), S.label(tx`\(\mathbf B\)`, [0, 0, 0], { c: 'c1' })]; S._floorZ = -2.05;
        },
        update() { moving(); }, fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };
})();
