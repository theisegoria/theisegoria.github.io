'use strict';
(() => {
  const L = window.Lab, T = L && L.T, fmt = L && L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM) ----------------
   * A generic 20-tonne crawler excavator in its digging plane (x forward from the swing axis, z up from the ground).
   * Three relative joint angles: boom q1 (boom line from horizontal), arm q2 (arm line from the boom line), bucket q3
   * (bucket line, pivot to tooth tip, from the arm line). Every cylinder joins two bodies on either side of one joint, so
   * its length depends on that joint alone, and virtual work gives its force exactly: F_k = (dV/dq_k) / (dL_k/dq_k).
   * The bucket is driven through a four-bar linkage (side link and H-link). Hydraulics: F = pA, v = Q/A, power = pQ.
   */
  const G = 9.81;
  const GEO = {
    B0: [0.25, 2.05], C0: [-0.27, 1.08],                      // boom foot pin, boom cylinder base pin (upper frame)
    L1: 5.7, L2: 2.925, R3: 1.5,                            // boom, arm (pin to pin), bucket pivot to tooth tip
    bRod: [2.35, -0.55], aBase: [2.5, 0.62],                // on the boom: boom cylinder rod pin, arm cylinder base pin
    aRod: [-0.62, 0.5], kBase: [0.4, 0.45], A: [2.55, 0.12], // on the arm: arm cylinder rod pin (tail), bucket cylinder base, side-link pivot
    Bk: [0.02, 0.42], side: 0.62, hlink: 0.6,               // on the bucket: H-link pin; link lengths
    m: { boom: 1900, arm: 950, bucket: 750 }, cg: { boom: [2.6, 0.25], arm: [1.0, 0.12], bucket: [0.75, 0.25] },
    bore: { boom: 0.12, arm: 0.135, bucket: 0.115 }, rod: { boom: 0.085, arm: 0.095, bucket: 0.08 }, n: { boom: 2, arm: 1, bucket: 1 },
    q1: [-45, 55], q2: [-145, -38], q3: [-165, 10],       // joint limits (degrees) set by the cylinder strokes
  };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (a) => Math.hypot(a[0], a[1]);
  const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const area = (k) => { const r = GEO.bore[k] / 2, rr = GEO.rod[k] / 2; return { cap: GEO.n[k] * PI * r * r, ann: GEO.n[k] * PI * (r * r - rr * rr) }; };
  // forward kinematics: every pin in world coordinates (angles in radians)
  function fk(q1, q2, q3) {
    const g = GEO, a1 = q1, a2 = q1 + q2, a3 = q1 + q2 + q3, B0 = g.B0;
    const onBoom = (p) => add(B0, rot(p, a1)), B1 = onBoom([g.L1, 0]);
    const onArm = (p) => add(B1, rot(p, a2)), W = onArm([g.L2, 0]);
    const onBkt = (p) => add(W, rot(p, a3)), tip = onBkt([g.R3, 0]), Bk = onBkt(g.Bk);
    const A = onArm(g.A), J = linkJoint(A, Bk, g.side, g.hlink, a2);
    return { a1, a2, a3, B0, B1, W, tip, Bk, A, J, C0: g.C0, bRod: onBoom(g.bRod), aBase: onBoom(g.aBase), aRod: onArm(g.aRod), kBase: onArm(g.kBase), onBoom, onArm, onBkt,
      cg: { boom: onBoom(g.cg.boom), arm: onArm(g.cg.arm), bucket: onBkt(g.cg.bucket) } };
  }
  // the four-bar joint: J is at distance r1 from A and r2 from Bk, on the side away from the arm
  function linkJoint(A, Bk, r1, r2, aArm) {
    const d = len(sub(Bk, A)), dd = clamp(d, Math.abs(r1 - r2) + 1e-9, r1 + r2 - 1e-9), a = (r1 * r1 - r2 * r2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    const u = [(Bk[0] - A[0]) / d, (Bk[1] - A[1]) / d], P = add(A, [u[0] * a, u[1] * a]), n = [-u[1], u[0]];
    const J1 = add(P, [n[0] * h, n[1] * h]), J2 = sub(P, [n[0] * h, n[1] * h]), up = [-Math.sin(aArm), Math.cos(aArm)];
    return (J1[0] - A[0]) * up[0] + (J1[1] - A[1]) * up[1] > (J2[0] - A[0]) * up[0] + (J2[1] - A[1]) * up[1] ? J1 : J2;
  }
  function cylLengths(q1, q2, q3) { const P = fk(q1, q2, q3); return { boom: len(sub(P.bRod, P.C0)), arm: len(sub(P.aRod, P.aBase)), bucket: len(sub(P.J, P.kBase)) }; }
  // cylinder stroke range from the joint limits (each length is monotone in its own joint)
  const STROKE = (() => {
    const mid = [10 * DEG, -90 * DEG, -70 * DEG], out = {};
    const rng = (k, i, lim) => { const qa = [...mid], qb = [...mid]; qa[i] = lim[0] * DEG; qb[i] = lim[1] * DEG; const a = cylLengths(...qa)[k], b = cylLengths(...qb)[k]; return [Math.min(a, b), Math.max(a, b)]; };
    out.boom = rng('boom', 0, GEO.q1); out.arm = rng('arm', 1, GEO.q2); out.bucket = rng('bucket', 2, GEO.q3); return out;
  })();
  // potential energy of the front attachment plus payload (J)
  function potential(q1, q2, q3, pay) { const P = fk(q1, q2, q3); return G * (GEO.m.boom * P.cg.boom[1] + GEO.m.arm * P.cg.arm[1] + (GEO.m.bucket + pay) * P.cg.bucket[1]); }
  // cylinder forces (N, positive pushing) and pressures (Pa) holding a pose against gravity
  function statics(q, pay) {
    const h = 1e-5, keys = ['boom', 'arm', 'bucket'], out = {};
    keys.forEach((k, i) => {
      const qp = [...q], qm = [...q]; qp[i] += h; qm[i] -= h;
      const dV = (potential(...qp, pay) - potential(...qm, pay)) / (2 * h), dL = (cylLengths(...qp)[k] - cylLengths(...qm)[k]) / (2 * h);
      const F = dV / dL, A = area(k), Lc = cylLengths(...q)[k];
      out[k] = { F, dL, dV, p: F >= 0 ? F / A.cap : -F / A.ann, side: F >= 0 ? 'cap' : 'rod', L: Lc, stroke: (Lc - STROKE[k][0]) / (STROKE[k][1] - STROKE[k][0]) };
    });
    return out;
  }
  // inverse kinematics: tooth tip (x, z) with the bucket line at absolute angle phi (radians) -> joint angles, or null
  function ik(x, z, phi) {
    const g = GEO, W = [x - g.R3 * Math.cos(phi), z - g.R3 * Math.sin(phi)], d = sub(W, g.B0), r = len(d);
    if (r > g.L1 + g.L2 - 1e-9 || r < Math.abs(g.L1 - g.L2) + 1e-9) return null;
    const c2 = (r * r - g.L1 * g.L1 - g.L2 * g.L2) / (2 * g.L1 * g.L2), q2 = -Math.acos(clamp(c2, -1, 1));
    const q1 = Math.atan2(d[1], d[0]) - Math.atan2(g.L2 * Math.sin(q2), g.L1 + g.L2 * Math.cos(q2)), q3 = phi - q1 - q2;
    const q3w = Math.atan2(Math.sin(q3), Math.cos(q3));
    return [q1, q2, q3w];
  }
  const inLimits = (q) => q && q[0] >= GEO.q1[0] * DEG && q[0] <= GEO.q1[1] * DEG && q[1] >= GEO.q2[0] * DEG && q[1] <= GEO.q2[1] * DEG && q[2] >= GEO.q3[0] * DEG && q[2] <= GEO.q3[1] * DEG;
  // digging forces at the tooth tip at a relief pressure p (ISO 6015 definitions): the cylinder's cap side at p
  function bucketForce(q3, p) { const h = 1e-5, dL = (cylLengths(0, -90 * DEG, q3 + h).bucket - cylLengths(0, -90 * DEG, q3 - h).bucket) / (2 * h); return (p * area('bucket').cap * Math.abs(dL)) / GEO.R3; }
  function armForce(q2, q3, p) { const h = 1e-5, dL = (cylLengths(0, q2 + h, q3).arm - cylLengths(0, q2 - h, q3).arm) / (2 * h), P = fk(0, q2, q3); return (p * area('arm').cap * Math.abs(dL)) / len(sub(P.tip, P.B1)); }
  // hydraulic power: a fixed pump with a relief valve, and a load-sensing pump
  const HYD = { Qp: 260, pr: 34.3, dLS: 2.0, bore: 0.12, rod: 0.085 };
  function circuit(Fk, Qv, ls) {
    const A = PI * (HYD.bore / 2) ** 2, pL = (Fk * 1000) / A / 1e6, stall = pL > HYD.pr, Q = stall ? 0 : Math.min(Qv, HYD.Qp), q = Q / 60000;   // MPa, m3/s
    const pp = ls ? Math.min(HYD.pr, pL + HYD.dLS) : HYD.pr, Qpump = ls ? (stall ? 0 : Q) : HYD.Qp;
    const Pin = pp * 1e6 * (Qpump / 60000), Puse = stall ? 0 : pL * 1e6 * q, thr = stall ? 0 : (pp - pL) * 1e6 * q, rel = ls ? 0 : HYD.pr * 1e6 * ((HYD.Qp - Q) / 60000);
    return { A, pL, stall, Q, v: q / A, pp, Qpump, Pin, Puse, thr, rel, eff: Pin > 0 ? Puse / Pin : 0, F: Fk * 1000 };
  }
  const M = { GEO, fk, linkJoint, cylLengths, STROKE, potential, statics, ik, inLimits, bucketForce, armForce, area, HYD, circuit, G };
  (window.LabModels = window.LabModels || {})['hydraulic-excavators'] = M;
  if (!L) return;

  // a reachable pose for a tip target: straight IK if possible, otherwise the furthest reachable point on the segment
  // from a known good tip towards the target (bisection)
  function reach(x, z, phi, from = [7, 0.3]) {
    const tryAt = (p) => { const q = ik(p[0], p[1], phi); return inLimits(q) ? q : null; };
    let q = tryAt([x, z]); if (q) return { q, x, z, clamped: false };
    let a = 0, b = 1, best = tryAt(from) ? from : null;
    if (!best) { for (const cand of [[7, 0.3], [6, 1], [5, 2], [7.5, -1]]) if (tryAt(cand)) { best = cand; break; } }
    if (!best) return null;
    const P = (t) => [lerp(best[0], x, t), lerp(best[1], z, t)];
    for (let i = 0; i < 30; i++) { const m = 0.5 * (a + b); if (tryAt(P(m))) a = m; else b = m; }
    const p = P(a); return { q: tryAt(p), x: p[0], z: p[1], clamped: true };
  }
  M.reach = reach;
  // inverse kinematics with the bucket fixed relative to the arm (q3): arm and bucket act as one link
  function ikCurl(x, z, q3) {
    const g = GEO, tl = add([g.L2, 0], rot([g.R3, 0], q3)), l2 = len(tl), dl = Math.atan2(tl[1], tl[0]), d = sub([x, z], g.B0), r = len(d);
    if (r > g.L1 + l2 || r < Math.abs(g.L1 - l2)) return null;
    const c2 = clamp((r * r - g.L1 * g.L1 - l2 * l2) / (2 * g.L1 * l2), -1, 1);
    for (const sgn of [-1, 1]) { const qq = sgn * Math.acos(c2), q1 = Math.atan2(d[1], d[0]) - Math.atan2(l2 * Math.sin(qq), g.L1 + l2 * Math.cos(qq)), q2 = qq - dl; const q = [q1, Math.atan2(Math.sin(q2), Math.cos(q2)), q3]; if (inLimits(q)) return q; }
    return null;
  }
  M.ikCurl = ikCurl;
  // the boundary of the working range with the bucket fixed relative to the arm: images of the joint-limit rectangle
  function envelope(q3, n = 40) {
    const [a0, a1] = GEO.q1.map((d) => d * DEG), [b0, b1] = GEO.q2.map((d) => d * DEG), out = [];
    const tip = (a, b) => fk(a, b, q3).tip;
    for (let i = 0; i <= n; i++) out.push(tip(a1, lerp(b1, b0, i / n)));
    for (let i = 0; i <= n; i++) out.push(tip(lerp(a1, a0, i / n), b0));
    for (let i = 0; i <= n; i++) out.push(tip(a0, lerp(b0, b1, i / n)));
    for (let i = 0; i <= n; i++) out.push(tip(lerp(a0, a1, i / n), b1));
    return out;
  }
  M.envelope = envelope;

  /* ================= 1. the digging arm (3D) ================= */
  const YB = -0.35;   // the digging plane sits right of the machine's centre line; the cab is on the left
  const KEYS = ['boom', 'arm', 'bucket'], KCOL = { boom: 'c1', arm: 'c2', bucket: 'c3' };
  const PRELIEF = 34.3;
  const names = () => ({ boom: T('boom', 'ブーム'), arm: T('arm', 'アーム'), bucket: T('bucket', 'バケット') });
  D['excavator-arm'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const phi = v.bk * DEG, R = reach(v.x, v.z, phi, st.good) || { q: ik(7, 0.3, -90 * DEG), x: 7, z: 0.3, clamped: true };
      st.good = [R.x, R.z]; st.R = R;
      const q = R.q, S0 = statics(q, v.pay), nm = names(); st.S0 = S0;
      L.setText(st.cap1, T(tx`A 20-tonne crawler excavator. Three hydraulic cylinders drive the boom, the arm and (through a four-bar linkage) the bucket. Drag the gold ball at the bucket teeth: the joint angles follow by inverse kinematics, every cylinder lengthens or shortens, and the pressure it needs to hold the load follows from \(F=pA\).`, tx`20 トン級のクローラ式油圧ショベルです。3 本の油圧シリンダーが、ブーム、アーム、そして（4 節リンクを介して）バケットを動かします。バケットの爪にある金色の球をドラッグすると、逆運動学で関節の角度が決まり、各シリンダーが伸び縮みし、荷重を支えるのに必要な圧力が \(F=pA\) から決まります。`));
      L.setText(st.cap2, T(tx`Holding pressure in each cylinder now, against the relief setting. A bar to the right of zero is pressure on the full piston face (the cylinder pushes); to the left, on the smaller rod-side annulus (it pulls).`, tx`いま各シリンダーが荷重を支えるのに必要な圧力を、リリーフ設定と比べています。0 より右の棒はピストンの全面にかかる圧力（シリンダーが押している）、左の棒は小さいロッド側の環状面にかかる圧力（引いている）です。`));
      L.setText(st.cap3, T(tx`The same pressures as the teeth move horizontally at this height and bucket angle (gaps are outside the working range). Reaching out lengthens the load's lever arms, but lowering the boom also lengthens the boom cylinder's own lever arm, so its pressure changes less than you might expect, while the arm cylinder goes from pushing to pulling.`, tx`同じ高さとバケット角度のまま、爪先を水平に動かしたときの同じ圧力です（途切れたところは作業範囲の外です）。遠くへ伸ばすと荷重のてこの腕は長くなりますが、ブームを下げるとブームシリンダー自身のてこの腕も長くなるので、その圧力は思ったほど変わりません。一方、アームシリンダーは押す側から引く側に変わります。`));
      // 2D: the bars, and pressure against reach
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const sgnP = (s) => (s.side === 'cap' ? 1 : -1) * s.p / 1e6;
      const f = L.fig(st.g2, { x: [-40, 40], y: [-0.5, 3.5], aspect: 0.62, maxH: 260, xlabel: T('pressure (MPa): rod side ← → piston side', '圧力（MPa）：ロッド側 ← → ピストン側'), ticksY: KEYS.map((k, i) => [2.6 - i * 1.1, '']), grid: false });
      f.vline(0, { c: 'ink', w: 1.2 }); f.vline(PRELIEF, { c: 'ink', dash: '5 4' }); f.vline(-PRELIEF, { c: 'ink', dash: '5 4' });
      f.text(PRELIEF, 3.4, T('relief', 'リリーフ'), { small: true, anchor: 'end', dx: -4, c: 'ink' });
      KEYS.forEach((k, i) => { const y = 2.6 - i * 1.1, pv = clamp(sgnP(S0[k]), -40, 40); f.rect(Math.min(0, pv), y - 0.32, Math.abs(pv), 0.64, { c: KCOL[k], fill: KCOL[k], fo: 0.6, w: 1.2 }); f.text(pv >= 0 ? -1.5 : 1.5, y, nm[k], { small: true, anchor: pv >= 0 ? 'end' : 'start', layer: 'main' }); f.text(pv, y, tx`\(${fmt(Math.abs(S0[k].F) / 1000, 0)}\ \mathrm{kN}\)`, { small: true, anchor: pv >= 0 ? 'start' : 'end', dx: pv >= 0 ? 4 : -4, layer: 'main' }); });
      const xs = L.seq(61, (i) => 2.5 + (8.5 * i) / 60), curves = { boom: [], arm: [], bucket: [] };
      for (const x of xs) { const qq = ik(x, R.z, phi); if (!inLimits(qq)) { KEYS.forEach((k) => curves[k].push(null)); continue; } const Sx = statics(qq, v.pay); KEYS.forEach((k) => curves[k].push([x, sgnP(Sx[k])])); }
      const g = L.fig(st.g3, { x: [2.5, 11], y: [-25, 40], aspect: 0.62, maxH: 260, xlabel: T(tx`reach of the teeth \(x\) (m)`, tx`爪の到達距離 \(x\)（m）`), ylabel: tx`\(p\) (MPa)` });
      g.hline(0, { c: 'ink', w: 1 }); g.hline(PRELIEF, { c: 'ink', dash: '5 4' });
      KEYS.forEach((k) => { let seg = []; const flush = () => { if (seg.length > 1) g.line(seg, { c: KCOL[k], w: 2.4 }); seg = []; }; curves[k].forEach((pt) => { if (pt) seg.push([pt[0], clamp(pt[1], -25, 40)]); else flush(); }); flush(); g.dot(R.x, clamp(sgnP(S0[k]), -25, 40), { c: k === 'boom' ? 'hl' : KCOL[k], r: 5 }); });
      st.leg.replaceChildren(); L.legend(st.leg, KEYS.map((k) => ({ c: KCOL[k], label: T(`${k} cylinder`, { boom: 'ブームシリンダー', arm: 'アームシリンダー', bucket: 'バケットシリンダー' }[k]) })).concat([{ c: 'ink', dash: true, label: T('relief pressure', 'リリーフ圧') }]));
      const over = KEYS.some((k) => S0[k].p / 1e6 > PRELIEF);
      ctx.readout([
        { k: T(tx`joint angles \(q_1,q_2,q_3\)`, tx`関節角 \(q_1,q_2,q_3\)`), v: tx`\(${fmt(q[0] / DEG, 1)}^\circ,\ ${fmt(q[1] / DEG, 1)}^\circ,\ ${fmt(q[2] / DEG, 1)}^\circ\)` },
        { k: T('cylinder lengths: boom, arm, bucket', 'シリンダー長：ブーム、アーム、バケット'), v: tx`\(${fmt(S0.boom.L, 3)},\ ${fmt(S0.arm.L, 3)},\ ${fmt(S0.bucket.L, 3)}\ \mathrm{m}\)` },
        { k: T('forces (+ push, − pull)', '力（+ 押す、− 引く）'), v: tx`\(${fmt(S0.boom.F / 1000, 0)},\ ${fmt(S0.arm.F / 1000, 0)},\ ${fmt(S0.bucket.F / 1000, 0)}\ \mathrm{kN}\)` },
        { k: T(tx`boom pressure \(p=F/A\)`, tx`ブームの圧力 \(p=F/A\)`), v: tx`\(${fmt(S0.boom.p / 1e6, 1)}\ \mathrm{MPa}\)`, tone: S0.boom.p / 1e6 > PRELIEF ? 'warn' : 'key' },
        { k: T('tooth tip', '爪先'), v: tx`\(x=${fmt(R.x, 2)},\ z=${fmt(R.z, 2)}\ \mathrm{m}\)`, tone: R.clamped ? 'warn' : undefined },
      ], over
        ? T('One cylinder would need more than the relief pressure to hold this pose: the relief valve opens and the attachment sinks. Bring the load closer or lighten it.', 'この姿勢を保つには、どれかのシリンダーがリリーフ圧を超える圧力を必要とします。リリーフ弁が開き、作業機は下がってしまいます。荷重を近づけるか、軽くしてください。')
        : R.clamped ? T('That point is outside the working range: a cylinder would have to go past the end of its stroke. The teeth stop at the edge of the range.', 'その点は作業範囲の外です。どれかのシリンダーがストロークの端を越えなければなりません。爪先は範囲の端で止まります。')
          : T('The cylinders never see the load directly: each one feels only the torque about its own joint, divided by how fast its length changes with that joint angle. That ratio is its lever arm.', 'シリンダーが荷重を直接受けることはありません。各シリンダーが感じるのは、自分の関節まわりのトルクを、その関節角に対する自分の長さの変化率で割ったものだけです。その比がシリンダーのてこの腕です。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.85 : 0.5, maxH: 540, camera: (ctx.host.clientWidth || 900) < 560 ? [7.5, -21, 7] : [5.6, -15.5, 5.6], target: [3.6, 0, 1.4], fov: 32,
        label: T('3D excavator with boom, arm and bucket cylinders. Drag to rotate; drag the gold ball at the bucket teeth to move the arm.', 'ブーム、アーム、バケットのシリンダーをもつ 3D の油圧ショベル。ドラッグで回転でき、バケットの爪にある金色の球をドラッグすると作業機が動きます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const paint = S.mat('#e3a91c', { rough: 0.38, coat: 0.6 }), dark = S.mat('#2c2f33', { metal: 0.6, rough: 0.5, coat: 0.2 }), steel = S.mat('#8b9096', { metal: 0.9, rough: 0.35 });
          const chrome = S.mat('#e4e7ea', { metal: 1, rough: 0.1 }), barrelM = S.mat('#d39b17', { rough: 0.35, coat: 0.7 }), glass = S.mat('#2a3542', { metal: 0.3, rough: 0.06, coat: 1 }), wear = S.mat('#55595e', { metal: 0.85, rough: 0.45 });
          const P3 = (p, y = YB) => new TH.Vector3(p[0], y, p[1]);
          const rod = (mat, r) => { const m = new TH.Mesh(new TH.CylinderGeometry(r, r, 1, 24), mat); m.castShadow = true; S.add(m); m.set = (a, b) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize()); m.scale.set(1, Math.max(l, 1e-3), 1); }; return m; };
          const box = (sx, sy, sz, x, y, z, mat, parent) => { const m = new TH.Mesh(new TH.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent ?? S.scene).add(m); return m; };
          S.floor({ size: 9, n: 18, z: 0 });
          // undercarriage: two crawler tracks with sprocket, idler, rollers and grousers
          const loop = (u) => { const r = 0.4, a = 1.85, per = 4 * a + 2 * PI * r, s = u * per; if (s < 2 * a) return [a - s, r * 2 + 0.02 - r + r, 0]; let t = s - 2 * a; if (t < PI * r) { const th = t / r; return [-a - r * Math.sin(th), 0.42 + r * Math.cos(th), 1]; } t -= PI * r; if (t < 2 * a) return [-a + t, 0.02, 2]; t -= 2 * a; const th = t / r; return [a + r * Math.sin(th), 0.42 - r * Math.cos(th), 3]; };
          for (const ys of [1.0, -1.0]) {
            S.sweep((u) => { const p = loop(u); return [p[0], ys, p[1]]; }, () => [[-0.3, -0.045], [0.3, -0.045], [0.3, 0.045], [-0.3, 0.045]], { n: 160, up: [0, 1, 0], c: '#33363a', metal: 0.7, rough: 0.55, coat: 0.1 });
            const nG = 46, im = new TH.InstancedMesh(new TH.BoxGeometry(0.06, 0.6, 0.07), dark, nG), mx = new TH.Matrix4(), qt = new TH.Quaternion(), sc = new TH.Vector3(1, 1, 1);
            for (let i = 0; i < nG; i++) { const u = i / nG, p = loop(u), p2 = loop(u + 1e-3), ang = Math.atan2(p2[1] - p[1], p2[0] - p[0]), nx = Math.sin(ang), nz = -Math.cos(ang); qt.setFromAxisAngle(new TH.Vector3(0, 1, 0), -ang); mx.compose(new TH.Vector3(p[0] + nx * 0.06, ys, p[1] + nz * 0.06), qt, sc); im.setMatrixAt(i, mx); }
            im.castShadow = true; S.add(im);
            box(3.5, 0.42, 0.42, 0, ys * 0.98, 0.44, paint);
            for (const [x, r] of [[-1.85, 0.36], [1.85, 0.34]]) { const w = new TH.Mesh(new TH.CylinderGeometry(r, r, 0.5, 40), steel); w.position.set(x, ys, 0.42); S.add(w); const hub = new TH.Mesh(new TH.CylinderGeometry(0.16, 0.16, 0.56, 24), dark); hub.position.copy(w.position); S.add(hub); }
            for (let k = 0; k < 6; k++) { const w = new TH.Mesh(new TH.CylinderGeometry(0.1, 0.1, 0.42, 20), steel); w.position.set(-1.35 + k * 0.54, ys, 0.17); S.add(w); }
          }
          box(1.4, 1.2, 0.36, 0, 0, 0.62, paint);
          const bear = new TH.Mesh(new TH.CylinderGeometry(0.85, 0.85, 0.14, 48).rotateX(PI / 2), dark); bear.position.set(0, 0, 0.88); S.add(bear);
          // upper structure: deck, engine hood, counterweight, cab
          box(3.6, 2.5, 0.24, -0.55, 0, 1.06, dark);
          box(2.0, 1.55, 0.95, -1.35, -0.42, 1.65, paint);
          const cw = S.sweep((u) => [-2.55, -1.24 + 2.48 * u, 1.18], () => { const pts = []; for (let i = 0; i <= 12; i++) { const a = PI / 2 + (PI * i) / 12; pts.push([0.55 * Math.cos(a) * 0.95, 0.5 * Math.sin(a)]); } for (let i = 0; i <= 12; i++) { const a = -PI / 2 + (PI * i) / 12; pts.push([0.55 * Math.cos(a) * 0.95 + 0.25, 0.5 * Math.sin(a)]); } return pts; }, { n: 2, up: [0, 0, 1], c: '#e3a91c', rough: 0.38, coat: 0.6, caps: true });
          cw.position.z += 0.48;
          const cab = new TH.Group(); S.add(cab);
          box(1.5, 0.95, 1.55, -0.12, 0.72, 1.95, glass, cab);
          box(1.56, 1.01, 0.08, -0.12, 0.72, 2.75, paint, cab);
          for (const [x, y] of [[0.63, 0.24], [0.63, 1.2], [-0.87, 0.24], [-0.87, 1.2]]) box(0.07, 0.07, 1.55, x, y, 1.95, paint, cab);
          box(0.06, 0.95, 0.08, 0.63, 0.72, 1.55, paint, cab);
          const exh = new TH.Mesh(new TH.CylinderGeometry(0.06, 0.06, 0.5, 16).rotateX(PI / 2), dark); exh.position.set(-1.7, -0.9, 2.35); S.add(exh);
          // boom: bent box section in its own frame (x along the pin-to-pin line, z up)
          const rect = (w, h) => { const r = Math.min(w, h) * 0.25, pts = []; for (const [cx, cy, a0] of [[w - r, h - r, 0], [-w + r, h - r, PI / 2], [-w + r, -h + r, PI], [w - r, -h + r, 1.5 * PI]]) for (let i = 0; i <= 3; i++) { const a = a0 + (PI / 2) * (i / 3); pts.push([cy + r * Math.sin(a), cx + r * Math.cos(a)]); } return pts; };
          const bodyMesh = (path, w, h, n = 40) => S.sweep(path, (u) => rect(w(u), h(u)), { n, up: [0, 0, 1], c: '#e3a91c', rough: 0.38, coat: 0.6, caps: true, add: false });
          st.boom = new TH.Group(); S.add(st.boom);
          const bq = (u) => { const A = [0, 0], K = [2.85, 0.78], B = [GEO.L1, 0], a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; return [a * A[0] + b * K[0] + c * B[0], 0, a * A[1] + b * K[1] + c * B[1]]; };
          st.boom.add(bodyMesh(bq, () => 0.28, (u) => 0.22 + 0.2 * Math.sin(PI * u), 50));
          st.arm = new TH.Group(); S.add(st.arm);
          st.arm.add(bodyMesh((u) => [lerp(-0.72, GEO.L2 + 0.02, u), 0, lerp(0.38, 0, u) * (u < 0.25 ? 1 : 1) + (u < 0.2 ? 0.1 * (1 - u / 0.2) : 0)], () => 0.21, (u) => lerp(0.34, 0.17, u), 30));
          // bucket: side plates, curved back shell, cutting edge and teeth, in its own frame (x towards the teeth)
          st.bucket = new TH.Group(); S.add(st.bucket);
          const prof = [[0.28, -0.24], [0.0, -0.02], [0.02, 0.5], [0.45, 0.64], [0.95, 0.54], [1.3, 0.3], [1.5, 0.0]];
          const backCurve = (u) => { const pts = prof.slice(1); const s = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(s)), t = s - i; return [lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]; };
          const shell = S.surface((u, w) => { const p = backCurve(u); return [p[0], lerp(-0.52, 0.52, w), p[1]]; }, { u: [0, 1], v: [0, 1], nu: 40, nv: 2, c: '#d9a01a', rough: 0.4, coat: 0.5 });
          S.scene.remove(shell); st.bucket.add(shell);
          for (const ys of [-0.53, 0.53]) { const sh = new TH.Shape(prof.map(([a, b]) => new TH.Vector2(a, b))); const m = new TH.Mesh(new TH.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }).rotateX(PI / 2), paint); m.position.y = ys + 0.015; m.castShadow = true; st.bucket.add(m); }
          const edge = new TH.Mesh(new TH.BoxGeometry(0.16, 1.08, 0.04), wear); edge.position.set(1.43, 0, -0.03); edge.rotation.y = 0.5; st.bucket.add(edge);
          for (let k = 0; k < 5; k++) { const t = new TH.Mesh(new TH.ConeGeometry(0.06, 0.24, 4).rotateZ(-PI / 2), wear); t.position.set(1.58, -0.42 + k * 0.21, -0.03); t.rotation.y = 0.35; t.castShadow = true; st.bucket.add(t); }
          for (const ys of [-0.2, 0.2]) { const e = box(0.18, 0.05, 0.6, 0.06, ys, 0.25, paint, st.bucket); e.castShadow = true; }
          // pins
          st.pins = L.seq(8, () => { const m = new TH.Mesh(new TH.CylinderGeometry(0.075, 0.075, 0.74, 20), steel); S.add(m); return m; });
          // cylinders: barrel and chromed rod; the boom has a pair
          const mk = (rb, rr) => ({ barrel: rod(barrelM, rb), rod: rod(chrome, rr), cap: rod(dark, rb * 1.08) });
          st.cyl = { boom: [mk(0.085, 0.045), mk(0.085, 0.045)], arm: [mk(0.095, 0.05)], bucket: [mk(0.085, 0.042)] };
          st.cylY = { boom: [YB - 0.4, YB + 0.4], arm: [YB], bucket: [YB] };
          st.links = { side: [rod(steel, 0.045), rod(steel, 0.045)], h: [rod(paint, 0.05), rod(paint, 0.05)] };
          st.P3 = P3;
          st.hdl = S.handle([7, YB - 0.62, 0.3], { c: 'hl', r: 0.17, plane: [[0, 1, 0], [0, YB - 0.62, 0]], label: T('bucket teeth', 'バケットの爪'), onDrag: (p) => {
            const Rr = reach(p.x, p.z, st.ctx && st.phi != null ? st.phi : phi, st.good); if (!Rr) return null;
            st.ctx.set('x', Math.round(Rr.x * 20) / 20, true); st.ctx.set('z', Math.round(Rr.z * 20) / 20);
            return [Rr.x, YB - 0.62, Rr.z];
          } });
          S.label(T('boom cylinders', 'ブームシリンダー'), [2.1, YB - 0.8, 1.05], { small: true });
          S.label(T('arm cylinder', 'アームシリンダー'), [4.0, YB, 5.2], { small: true });
          S.label(T('bucket linkage', 'バケットリンク'), [0, 0, 0], { small: true, align: 'end' });
          st.lkLab = S.labels[S.labels.length - 1];
        },
        update(S) {
          const TH = S.THREE, P3 = st.P3, q2 = st.R.q, Pp = fk(...q2); st.phi = v.bk * DEG;
          st.boom.position.copy(P3(Pp.B0)); st.boom.rotation.set(0, -Pp.a1, 0);
          st.arm.position.copy(P3(Pp.B1)); st.arm.rotation.set(0, -Pp.a2, 0);
          st.bucket.position.copy(P3(Pp.W)); st.bucket.rotation.set(0, -Pp.a3, 0);
          [Pp.B0, Pp.B1, Pp.W, Pp.C0, Pp.A, Pp.J, Pp.Bk, Pp.kBase].forEach((p, i) => { st.pins[i].position.copy(P3(p)); });
          const setCyl = (c, base, end, Lmin, y) => { const a = P3(base, y), b = P3(end, y), d = b.clone().sub(a), Lc = d.length(), u = d.clone().normalize(), lb = Math.min(Lc - 0.12, Lmin * 0.9); c.barrel.set(a, a.clone().addScaledVector(u, lb)); c.cap.set(a.clone().addScaledVector(u, lb - 0.06), a.clone().addScaledVector(u, lb + 0.02)); c.rod.set(a.clone().addScaledVector(u, lb - 0.2), b); };
          st.cylY.boom.forEach((y, i) => setCyl(st.cyl.boom[i], Pp.C0, Pp.bRod, STROKE.boom[0], y));
          setCyl(st.cyl.arm[0], Pp.aBase, Pp.aRod, STROKE.arm[0], YB); setCyl(st.cyl.bucket[0], Pp.kBase, Pp.J, STROKE.bucket[0], YB);
          [-0.27, 0.27].forEach((dy, i) => { st.links.side[i].set(P3(Pp.A, YB + dy), P3(Pp.J, YB + dy)); st.links.h[i].set(P3(Pp.J, YB + dy * 0.8), P3(Pp.Bk, YB + dy * 0.8)); });
          st.hdl.at([Pp.tip[0], YB - 0.62, Pp.tip[1]]);
          st.lkLab.set([Pp.J[0] - 0.35, YB - 0.3, Pp.J[1] + 0.35]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-3, 11.5], y: [-6.8, 9.5], equal: true, axes: false, grid: false, maxH: 420 });
          drawSide(f2, R.q, { handle: (x, z) => { const Rr = reach(x, z, phi, st.good); if (Rr) { ctx.set('x', Math.round(Rr.x * 20) / 20, true); ctx.set('z', Math.round(Rr.z * 20) / 20); } } });
        },
      });
    },
  };
  // a 2D side elevation of the machine at pose q (shared by the fallback and lab 2)
  function drawSide(f, q, o = {}) {
    const P = fk(...q);
    f.hline(0, { c: 'muted', w: 1.2 });
    f.rect(-2.25, 0, 4.5, 0.85, { c: 'ink', fill: 'muted', fo: 0.35, w: 1.2 });
    f.rect(-3.1, 1.0, 4.1, 1.1, { c: 'ink', fill: 'muted', fo: 0.25, w: 1.2 }); f.rect(-0.95, 1.0, 1.55, 1.85, { c: 'ink', fill: 'muted', fo: 0.12, w: 1.2 });
    const thick = (a, b, c, w) => f.seg(a, b, { c, w });
    thick(P.B0, P.onBoom([2.85, 0.6]), 'c4', 9); thick(P.onBoom([2.85, 0.6]), P.B1, 'c4', 8);
    thick(P.aRod, P.W, 'c4', 6);
    const bk = [[0.28, -0.24], [0.0, -0.02], [0.02, 0.5], [0.45, 0.64], [0.95, 0.54], [1.3, 0.3], [1.5, 0.0]].map((p) => P.onBkt(p));
    f.poly(bk, { c: 'ink', fill: 'c4', fo: 0.35, w: 1.4 });
    for (const [a, b, c] of [[P.C0, P.bRod, 'c1'], [P.aBase, P.aRod, 'c2'], [P.kBase, P.J, 'c3']]) thick(a, b, c, 4);
    thick(P.A, P.J, 'ink', 2.5); thick(P.J, P.Bk, 'ink', 2.5);
    for (const p of [P.B0, P.B1, P.W, P.J]) f.dot(p[0], p[1], { c: 'ink', r: 3, layer: 'main' });
    if (o.handle) f.handle(P.tip[0], P.tip[1], { c: 'hl', bounds: [-3, 11.5, -6.8, 9.5], label: T('bucket teeth', 'バケットの爪'), onDrag: o.handle });
    return P;
  }

  /* ================= 2. digging forces over the working range ================= */
  function reachCurl(x, z, q3, from) {
    let q = ikCurl(x, z, q3); if (q) return { q, x, z, clamped: false };
    let best = null; for (const c of [from, [6.5, -2], [6, 0], [5, 1], [7, -3], [4, -4], [8, 2]]) if (c && ikCurl(c[0], c[1], q3)) { best = c; break; }
    if (!best) return null;
    let a = 0, b = 1; const P = (t) => [lerp(best[0], x, t), lerp(best[1], z, t)];
    for (let i = 0; i < 30; i++) { const m = 0.5 * (a + b); if (ikCurl(...P(m), q3)) a = m; else b = m; }
    const p = P(a); return { q: ikCurl(p[0], p[1], q3), x: p[0], z: p[1], clamped: true };
  }
  M.reachCurl = reachCurl;
  D['digging-force'] = {
    render(ctx, v) {
      const st = ctx.state, q3 = v.curl * DEG, p = v.pr * 1e6;
      const R = reachCurl(v.tx, v.tz, q3, st.good) || reachCurl(6.5, -2, -60 * DEG); st.good = [R.x, R.z];
      const q = R.q, Fb = bucketForce(q3, p), Fa = armForce(q[1], q3, p);
      let FaMax = 0; for (let b = GEO.q2[0]; b <= GEO.q2[1]; b += 0.5) FaMax = Math.max(FaMax, armForce(b * DEG, q3, p));
      let FbMax = 0; for (let c = GEO.q3[0]; c <= GEO.q3[1]; c += 0.5) FbMax = Math.max(FbMax, bucketForce(c * DEG, p));
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The working range with the bucket held at this angle to the arm, shaded by the arm crowd force the teeth can exert with the arm cylinder at relief pressure. The force is greatest where the arm cylinder meets the arm at right angles and fades near the ends of its stroke. Drag the teeth.`, tx`バケットをアームに対してこの角度に保ったときの作業範囲を、アームシリンダーをリリーフ圧にしたとき爪先が出せるアーム掘削力で色分けしています。力は、アームシリンダーがアームと直角に交わるところで最大となり、ストロークの両端に近づくと弱まります。爪先をドラッグしてください。`));
      const f = L.fig(c1, { x: [-3.5, 11.5], y: [-7, 9.6], equal: true, maxH: 470, xlabel: T(tx`reach \(x\) (m)`, tx`到達距離 \(x\)（m）`), ylabel: tx`\(z\) (m)` });
      const fCache = new Map();
      f.raster((x, z) => { const qq = ikCurl(x, z, q3); if (!qq) return 0; const k = Math.round(qq[1] / DEG * 4); let F = fCache.get(k); if (F === undefined) { F = armForce(k / 4 * DEG, q3, p); fCache.set(k, F); } return 0.12 + 0.88 * (F / Math.max(1, FaMax)); }, { cmap: 'seq', res: 4 });
      f.line(envelope(q3), { c: 'c1', w: 1.6 });
      drawSide(f, q, { handle: (x, z) => { const Rr = reachCurl(x, z, q3, st.good); if (Rr) { ctx.set('tx', Math.round(Rr.x * 20) / 20, true); ctx.set('tz', Math.round(Rr.z * 20) / 20); } } });
      L.h('p', 'lab-cap', c2, T(tx`Bucket digging force at the teeth against the bucket's angle to the arm (bucket cylinder at relief). It depends on that angle alone, through the four-bar linkage. Drag the gold point.`, tx`バケットのアームに対する角度に対する、爪先でのバケット掘削力です（バケットシリンダーはリリーフ圧）。4 節リンクを通じて、その角度だけで決まります。金色の点をドラッグしてください。`));
      const yMax = Math.max(160, FbMax / 1000 * 1.15, FaMax / 1000 * 1.15);
      const g = L.fig(c2, { x: GEO.q3, y: [0, yMax], aspect: 0.55, maxH: 220, xlabel: T(tx`bucket angle \(q_3\) (°)`, tx`バケットの角度 \(q_3\)（°）`), ylabel: 'kN' });
      g.line(L.seq(141, (i) => { const c = lerp(GEO.q3[0], GEO.q3[1], i / 140); return [c, bucketForce(c * DEG, p) / 1000]; }), { c: 'c3', w: 2.6 });
      g.handle(v.curl, Fb / 1000, { c: 'hl', axis: 'x', bounds: [GEO.q3[0], GEO.q3[1], 0, yMax], label: T('bucket angle', 'バケットの角度'), onDrag: (x) => ctx.set('curl', clamp(Math.round(x), GEO.q3[0], GEO.q3[1])) });
      L.h('p', 'lab-cap', c2, T(tx`Arm crowd force at the teeth against the arm's angle to the boom, for this bucket angle; the dot is the pose on the left.`, tx`このバケット角度での、アームのブームに対する角度に対するアーム掘削力です。点は左の図の姿勢です。`));
      const h = L.fig(c2, { x: GEO.q2, y: [0, yMax], aspect: 0.55, maxH: 220, xlabel: T(tx`arm angle \(q_2\) (°)`, tx`アームの角度 \(q_2\)（°）`), ylabel: 'kN' });
      h.line(L.seq(141, (i) => { const b = lerp(GEO.q2[0], GEO.q2[1], i / 140); return [b, armForce(b * DEG, q3, p) / 1000]; }), { c: 'c2', w: 2.6 });
      h.dot(q[1] / DEG, Fa / 1000, { c: 'hl', r: 5.5 });
      L.legend(ctx.host, [{ c: 'c3', label: T('bucket digging force', 'バケット掘削力') }, { c: 'c2', label: T('arm crowd force', 'アーム掘削力') }, { c: 'c1', label: T('edge of the working range', '作業範囲の境界') }, { kind: 'fill', c: 'c1', label: T('arm force (darker is stronger)', 'アーム掘削力（濃いほど強い）') }]);
      const dLb = (cylLengths(0, -90 * DEG, q3 + 1e-5).bucket - cylLengths(0, -90 * DEG, q3 - 1e-5).bucket) / 2e-5, dLa = (cylLengths(0, q[1] + 1e-5, q3).arm - cylLengths(0, q[1] - 1e-5, q3).arm) / 2e-5;
      ctx.readout([
        { k: T(tx`bucket digging force \(pA\,|dL/dq_3|/R\)`, tx`バケット掘削力 \(pA\,|dL/dq_3|/R\)`), v: tx`\(${fmt(Fb / 1000, 1)}\ \mathrm{kN}\)`, tone: 'key' },
        { k: T('arm crowd force at this pose', 'この姿勢でのアーム掘削力'), v: tx`\(${fmt(Fa / 1000, 1)}\ \mathrm{kN}\)` },
        { k: T('greatest bucket and arm forces', 'バケットとアームの最大掘削力'), v: tx`\(${fmt(FbMax / 1000, 1)},\ ${fmt(FaMax / 1000, 1)}\ \mathrm{kN}\)` },
        { k: T(tx`cylinder lever arms \(|dL/dq|\): bucket, arm`, tx`シリンダーのてこの腕 \(|dL/dq|\)：バケット、アーム`), v: tx`\(${fmt(Math.abs(dLb), 3)},\ ${fmt(Math.abs(dLa), 3)}\ \mathrm{m}\)` },
        { k: T('tooth tip', '爪先'), v: tx`\(x=${fmt(R.x, 2)},\ z=${fmt(R.z, 2)}\ \mathrm{m}\)`, tone: R.clamped ? 'warn' : undefined },
      ], T('Rated digging forces are quoted at the single best pose. Away from it the same pressure gives much less, which is why an operator curls the bucket and moves the arm in a coordinated sweep rather than pushing with one cylinder at the end of its stroke.', 'カタログの掘削力は、最も有利な一つの姿勢での値です。そこから外れると同じ圧力でもずっと小さな力しか出ないので、オペレーターは、ストロークの端で一本のシリンダーで押すのではなく、バケットを巻き込みながらアームを協調させて動かします。'));
    },
  };

  /* ================= 3. pump, valve and cylinder ================= */
  D['hydraulic-circuit'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const ls = Math.round(v.ls) === 1, C = circuit(v.F, v.Q, ls), kW = 1e-3;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`A pump, a control valve and a 120 mm cylinder lifting a load. Flow sets the speed, \(v=Q/A\); the load sets the pressure, \(p=F/A\). ${ls ? 'The load-sensing pump makes only the flow the valve asks for, at just above the load pressure.' : 'The fixed pump always delivers its full flow; whatever the valve does not pass escapes over the relief valve at full pressure.'}`, tx`ポンプ、制御弁、そして荷重を持ち上げる 120 mm のシリンダーです。流量が速さ \(v=Q/A\) を、荷重が圧力 \(p=F/A\) を決めます。${ls ? 'ロードセンシングポンプは、弁が求める流量だけを、負荷圧力よりわずかに高い圧力で送ります。' : '固定容量ポンプは常に全流量を送り出し、弁が通さない分は、全圧でリリーフ弁から逃げていきます。'}`));
      const f = L.fig(c1, { x: [0, 10], y: [0, 7.6], equal: true, axes: false, grid: false, maxH: 440 });
      // tank, pump, relief valve, directional valve, cylinder with its load
      f.rect(0.4, 0.3, 2.2, 0.8, { c: 'c1', fill: 'c1', fo: 0.12, w: 1.4 }); f.text(1.5, 0.7, T('tank', 'タンク'), { small: true, layer: 'main' });
      const pump = [1.5, 2.6]; f.circle(pump[0], pump[1], 0.5, { c: 'ink', fill: 'plate', w: 2 }); f.poly([[1.5, 3.0], [1.2, 2.5], [1.8, 2.5]], { c: 'ink', fill: 'ink', w: 1 });
      if (ls) f.arrow([0.9, 2.0], [2.1, 3.2], { c: 'c4', w: 1.6 });
      f.text(2.15, 2.45, ls ? T('variable pump', '可変ポンプ') : T('fixed pump', '固定ポンプ'), { small: true, anchor: 'start', layer: 'main' });
      const rv = [4.0, 1.6]; f.rect(rv[0] - 0.35, rv[1] - 0.45, 0.7, 0.9, { c: 'ink', fill: 'plate', w: 1.6 }); f.arrow([rv[0] - 0.2, rv[1] - 0.3], [rv[0] + 0.2, rv[1] + 0.3], { c: 'ink', w: 1.2 });
      f.line([[rv[0] + 0.35, rv[1] + 0.1], [rv[0] + 0.5, rv[1] + 0.2], [rv[0] + 0.6, rv[1]], [rv[0] + 0.7, rv[1] + 0.2], [rv[0] + 0.8, rv[1]]], { c: 'ink', w: 1.2 });
      f.text(rv[0] + 0.5, rv[1] - 0.6, ls ? T('relief (closed)', 'リリーフ弁（閉）') : T('relief valve', 'リリーフ弁'), { small: true, anchor: 'start', layer: 'main' });
      const dv = [5.6, 4.3]; for (let k = 0; k < 3; k++) f.rect(dv[0] - 1.05 + k * 0.7, dv[1] - 0.35, 0.7, 0.7, { c: 'ink', fill: 'plate', w: 1.4 });
      f.arrow([dv[0] - 0.2, dv[1] - 0.25], [dv[0] - 0.2, dv[1] + 0.25], { c: 'ink', w: 1.2 }); f.arrow([dv[0] + 0.2, dv[1] + 0.25], [dv[0] + 0.2, dv[1] - 0.25], { c: 'ink', w: 1.2 });
      f.text(dv[0], dv[1] - 0.65, T('control valve', '制御弁'), { small: true, layer: 'main' });
      const cy = { x: 8.2, y0: 1.0, y1: 3.6, w: 0.8 };
      f.rect(cy.x - cy.w / 2, cy.y0, cy.w, cy.y1 - cy.y0, { c: 'ink', fill: 'plate', w: 2 });
      // lines: pump to valve (pressure), valve to cylinder cap, rod side back to tank, relief to tank
      const pl = [[pump[0], 3.1], [pump[0], 4.3], [dv[0] - 1.05, 4.3]], vc = [[dv[0] + 1.05, 4.3], [7.0, 4.3], [7.0, 0.9], [cy.x, 0.9], [cy.x, cy.y0]];
      const rt = [[cy.x + cy.w / 2, cy.y1 - 0.25], [9.5, cy.y1 - 0.25], [9.5, 0.1], [2.6, 0.1], [2.6, 0.5]], rl = [[pump[0], 3.7], [rv[0], 3.7], [rv[0], rv[1] + 0.45]], rd = [[rv[0], rv[1] - 0.45], [rv[0], 0.7], [2.6, 0.7]];
      f.line([[pump[0], 1.1], [pump[0], 2.1]], { c: 'c1', w: 2 });
      f.line(pl, { c: 'c2', w: 1.5 + 2.5 * (C.pp / 34.3) }); f.line(vc, { c: 'c2', w: 1.5 + 2.5 * (C.pL / 34.3) }); f.line(rt, { c: 'c1', w: 1.6 });
      f.line(rl, { c: 'c2', w: 1.5 + 2.5 * (C.pp / 34.3) }); f.line(rd, { c: C.rel > 0 ? 'c4' : 'muted', w: C.rel > 0 ? 2.6 : 1.2, dash: C.rel > 0 ? undefined : '4 3' });
      f.text(1.7, 4.55, tx`\(${fmt(C.pp, 1)}\ \mathrm{MPa}\)`, { small: true, anchor: 'start', layer: 'main' }); f.text(6.9, 2.6, tx`\(${fmt(C.pL, 1)}\ \mathrm{MPa}\)`, { small: true, anchor: 'end', layer: 'main' });
      // moving parts: piston and rod with the load, and oil parcels on the lines
      const stroke = cy.y1 - cy.y0 - 0.6, rodLen = stroke + 0.25, Tfull = (1.2 / Math.max(C.v, 1e-6)), pathLen = (pts) => pts.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), 0);
      const along = (pts, s) => { let d = s % pathLen(pts); for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= l) return [lerp(pts[i - 1][0], pts[i][0], d / l), lerp(pts[i - 1][1], pts[i][1], d / l)]; d -= l; } return pts[pts.length - 1]; };
      const frame = (t) => {
        f.clear('over');
        const x = C.stall ? 0 : clamp(t / 4, 0, 1), yp = cy.y0 + 0.2 + stroke * x;
        f.rect(cy.x - cy.w / 2 + 0.05, cy.y0 + 0.05, cy.w - 0.1, yp - cy.y0 - 0.05, { c: 'c2', fill: 'c2', fo: 0.3, nostroke: true, layer: 'over' });
        f.rect(cy.x - cy.w / 2 + 0.04, yp, cy.w - 0.08, 0.22, { c: 'ink', fill: 'muted', fo: 0.9, w: 1, layer: 'over' });
        f.rect(cy.x - 0.12, yp + 0.22, 0.24, rodLen, { c: 'ink', fill: 'muted', fo: 0.5, w: 1, layer: 'over' });
        const top = yp + 0.22 + rodLen;
        f.rect(cy.x - 0.75, top, 1.5, 0.75, { c: 'ink', fill: 'c4', fo: 0.35, w: 1.4, layer: 'over' });
        f.text(cy.x, top + 0.38, tx`\(${fmt(v.F, 0)}\ \mathrm{kN}\)`, { small: true, layer: 'over' });
        const flow = [[pl, C.Qpump, 'c2'], [vc, C.Q, 'c2'], [rt, C.Q * (1 - (HYD.rod / HYD.bore) ** 2), 'c1'], [rd, (C.Qpump - C.Q) * (C.rel > 0 ? 1 : 0), 'c4']];
        for (const [pts, Q, col] of flow) { if (Q <= 0) continue; const Lp = pathLen(pts), n = Math.max(2, Math.round(Lp * 1.4)), sp = 0.15 + Q / 120; for (let k = 0; k < n; k++) { const pt = along(pts, (k / n) * Lp + t * sp); f.dot(pt[0], pt[1], { c: col, r: 2.6, layer: 'over' }); } }
      };
      L.h('p', 'lab-cap', c2, T(tx`Where the pump's power goes, on pressure against flow. Each rectangle is a power \(pQ\): the green one lifts the load, the others become heat. Drag the gold point to change the load and the flow the valve asks for.`, tx`ポンプの動力の行き先を、圧力と流量の図に描いています。それぞれの長方形が動力 \(pQ\) で、緑の長方形が荷重を持ち上げ、ほかは熱になります。金色の点をドラッグすると、荷重と、弁が求める流量が変わります。`));
      const g = L.fig(c2, { x: [0, 280], y: [0, 40], aspect: 0.85, maxH: 420, xlabel: T(tx`flow \(Q\) (L/min)`, tx`流量 \(Q\)（L/min）`), ylabel: tx`\(p\) (MPa)` });
      const Qv = C.Q, rect = (x0, y0, x1, y1, c, label) => { if (x1 - x0 <= 0 || y1 - y0 <= 0) return; g.rect(x0, y0, x1 - x0, y1 - y0, { c, fill: c, fo: 0.35, w: 1 }); if (label && (x1 - x0) > 30 && (y1 - y0) > 3.5) g.text((x0 + x1) / 2, (y0 + y1) / 2, label, { small: true, layer: 'main' }); };
      rect(0, 0, Qv, Math.min(C.pL, 40), 'c3', tx`\(${fmt(C.Puse * kW, 1)}\ \mathrm{kW}\)`);
      rect(0, C.pL, Qv, C.pp, 'c2', tx`\(${fmt(C.thr * kW, 1)}\ \mathrm{kW}\)`);
      if (!ls) rect(Qv, 0, HYD.Qp, HYD.pr, 'c4', tx`\(${fmt(C.rel * kW, 1)}\ \mathrm{kW}\)`);
      g.rect(0, 0, C.Qpump, C.pp, { c: 'ink', w: 1.8 });
      g.hline(HYD.pr, { c: 'ink', dash: '5 4' }); g.text(275, HYD.pr, T('relief setting', 'リリーフ設定'), { small: true, anchor: 'end', dy: -6, c: 'ink' });
      g.vline(HYD.Qp, { c: 'muted', dash: '4 4' });
      const A = C.A;
      g.handle(Qv > 0 ? Qv : v.Q, Math.min(C.pL, 39.5), { c: 'hl', bounds: [10, 260, 0, 39.5], label: T('load and flow', '荷重と流量'), onDrag: (x, y) => { ctx.set('Q', clamp(Math.round(x / 5) * 5, 10, 260), true); ctx.set('F', clamp(Math.round((y * 1e6 * A) / 1000 / 5) * 5, 0, 400)); } });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c3', label: T('useful work on the load', '荷重への有効な仕事') }, { kind: 'fill', c: 'c2', label: T('lost across the valve', '弁での損失') }, { kind: 'fill', c: 'c4', label: T('lost over the relief valve', 'リリーフ弁での損失') }, { c: 'ink', label: T('pump input power', 'ポンプの入力動力') }]);
      ctx.readout([
        { k: T(tx`load pressure \(p=F/A\)`, tx`負荷圧力 \(p=F/A\)`), v: tx`\(${fmt(C.pL, 1)}\ \mathrm{MPa}\)`, tone: C.stall ? 'warn' : undefined },
        { k: T(tx`speed \(v=Q/A\)`, tx`速さ \(v=Q/A\)`), v: tx`\(${fmt(C.v, 3)}\ \mathrm{m/s}\)` },
        { k: T('pump: pressure, flow', 'ポンプ：圧力、流量'), v: tx`\(${fmt(C.pp, 1)}\ \mathrm{MPa},\ ${fmt(C.Qpump, 0)}\ \mathrm{L/min}\)` },
        { k: T('power: pump, useful', '動力：ポンプ、有効'), v: tx`\(${fmt(C.Pin * kW, 1)},\ ${fmt(C.Puse * kW, 1)}\ \mathrm{kW}\)` },
        { k: T('efficiency', '効率'), v: tx`\(${fmt(100 * C.eff, 1)}\%\)`, tone: 'key' },
      ], C.stall
        ? T('The load needs more than the relief pressure: the cylinder cannot move it, and the whole pump flow goes over the relief valve as heat.', '荷重がリリーフ圧より大きな圧力を必要とします。シリンダーは荷重を動かせず、ポンプの全流量が熱としてリリーフ弁から逃げます。')
        : ls ? T('The pump tracks the load: it delivers just the flow the valve asks for, at a fixed margin above the load pressure. Only that margin is lost.', 'ポンプは負荷に追従します。弁が求める流量だけを、負荷圧力より一定の差だけ高い圧力で送り出し、失われるのはその差の分だけです。')
          : T('A fixed pump with a relief valve wastes power twice: the valve throttles the oil from relief pressure down to load pressure, and the flow nobody asked for is dumped over the relief valve at full pressure.', 'リリーフ弁つきの固定容量ポンプは、二重に動力を無駄にします。弁が油をリリーフ圧から負荷圧力まで絞り、だれも求めていない流量は全圧のままリリーフ弁から捨てられます。'));
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { frame(t); lab.textContent = C.stall ? T('stalled', '停止') : T(`${fmt(Math.min(t / 4, 1) * Tfull, 1)} s of ${fmt(Tfull, 1)} s to lift 1.2 m`, `1.2 m 持ち上げるまで ${fmt(Tfull, 1)} s のうち ${fmt(Math.min(t / 4, 1) * Tfull, 1)} s`); return t < 4; }, { autoplay: false, once: true, initialT: 4, duration: 4 });
    },
  };
})();
