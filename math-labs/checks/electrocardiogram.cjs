// The electrocardiogram: anatomy of the model against published chamber sizes; no vector when all cells agree; the volume sum equals the
// front written as a surface; order and duration of excitation; vector sizes and directions inside the 2nd to 98th percentiles of 660
// healthy young adults (Scherptong and others 2008); Einthoven's identities; the axis read back from I and aVF; intervals; block patterns.
module.exports = (M, { ok, near }) => {
  const { dot, len, unit } = M, az = (d) => Math.atan2(d[1], d[0]) * 180 / Math.PI, el = (d) => Math.atan2(-d[2], Math.hypot(d[0], d[1])) * 180 / Math.PI, inside = (x, a, b, s) => ok(x >= a && x <= b, `${s}: ${x}`);
  // the body frame: a right-handed set of unit axes, and heart() undoes body()
  for (const [a, b] of [[M.W, M.R], [M.R, M.Q], [M.Q, M.W]]) { near(dot(a, b), 0, 1e-12); near(len(a), 1, 1e-12); near(len(b), 1, 1e-12); }
  { const q = M.heart(...M.body(11, -7, 23)); near(q[0], 11, 1e-9); near(q[1], -7, 1e-9); near(q[2], 23, 1e-9); }
  // left ventricle at the end of filling: inner diameter 42 to 58.4 mm (men) or 37.8 to 52.2 (women), wall 6 to 10 mm (Lang and others 2015)
  { const edge = (f, w) => { let r = 0; while (f(r, 0, w) < 0) r += 0.01; return r; }, i = edge(M.lvIn, 14), o = edge(M.lvOut, 14); inside(2 * i, 42, 52.2, 'left ventricular diameter'); inside(o - i, 6, 10, 'wall'); const V = (2 / 3) * Math.PI * i * i * 66 / 1000 + (() => { let s = 0; for (let w = 0; w < 14; w += 0.1) { const r = i * Math.sqrt(1 - ((w - 14) / 66) ** 2); s += Math.PI * r * r * 0.1; } return s / 1000; })(); inside(V, 62, 150, 'end-diastolic volume, mL'); }
  // the action potential: rises, stays, falls; the duration follows the cube root of the beat interval
  ok(M.ap(-1, 280) === 0 && M.ap(150, 280) > 0.99 && M.ap(400, 280) < 0.001, 'action potential'); near(M.stretch(60), 1, 1e-12); near(M.stretch(120) ** 3, 0.5, 1e-12);
  // normal beat
  const B = M.beat({ hr: 60 }), V = M.ventricleVector(0, 60), at = M.atria();
  near(B.qrs, 82.5, 0.1); near(B.pr, 170.1, 0.1); near(B.qt, 400, 0.5); near(B.avArrive, 45.1, 0.1); inside(B.pr, 120, 200, 'PR'); inside(B.qrs, 70, 100, 'QRS'); inside(B.p, 80, 120, 'P'); near(B.pr, B.avArrive + 80 + M.HV, 1e-9);
  // all excited, or all at rest: the vector vanishes
  ok(len(B.at(340)) < 1e-3 * 0.45, 'flat ST segment'); ok(len(B.at(-5)) === 0 && len(B.at(900)) === 0, 'flat at rest'); ok(len(B.at(B.pr - 10)) < 0.005, 'flat before the QRS');
  // the sum of steps over the cubes is a front with normals: on a closed set of cubes a constant potential, and any constant added to it, gives nothing
  { const a = M.activation(0), v = (m, c) => c + (a.t[m] < 30 ? 1 : 0), D = (c) => { const d = [0, 0, 0], p = a.pairs; for (let i = 0; i < p.length; i += 3) d[p[i + 2]] -= (v(p[i + 1], c) - v(p[i], c)); return d; }, d0 = D(0), d1 = D(7); for (let k = 0; k < 3; k++) near(d0[k], d1[k], 1e-6); ok(len(d0) > 0, 'a front gives a vector'); }
  // order: septum first and from left to right, right ventricle a few ms later, the base at the back last; travel times obey the speed limit
  { const early = V.find((r) => r[0] >= 6); ok(early[1] < 0 && early[2] < 0, 'first vector points to the right and forward'); ok(M.activation(0).last[2] < 20, 'the base is last'); }
  // sizes and directions, 2nd to 98th percentile, women and men together
  { const m = M.meanOver(V, 0, B.qrs).map((x) => x * M.MV()), T = [0, 0, 0]; let G = [0, 0, 0]; for (let i = 1; i < V.length; i++) for (let k = 0; k < 3; k++) { const x = (V[i][0] - V[i - 1][0]) * V[i][k + 1] * M.MV(); G[k] += x; if (V[i][0] > B.qrs + 20) T[k] += x; }
    near(len(m), 0.45, 1e-9); inside(az(m), -16, 96, 'QRS azimuth, toward the back'); inside(el(m), 1, 57, 'QRS elevation'); inside(Math.acos(dot(unit(m), unit(T))) * 180 / Math.PI, 20, 130, 'QRS to T angle'); inside(len(G), 39, 187, 'ventricular gradient, mV ms'); inside(az(G), -52, 20, 'gradient azimuth'); }
  // leads: Einthoven and Goldberger at every instant
  for (let t = 0; t < 640; t += 37) { const d = B.at(t), v = (k) => dot(d, M.LEADS[k]); near(v('I') + v('III'), v('II'), 1e-12); near(v('aVR') + v('aVL') + v('aVF'), 0, 1e-12); near(v('aVF'), v('II') - v('I') / 2, 1e-12); near(v('aVL'), v('I') - v('II') / 2, 1e-12); }
  for (const k in M.CHEST) near(len(M.LEADS[k]), 1, 1e-12);
  // the axis comes back from I and aVF for an arrow at any angle, and turning the heart turns the axis by the same angle
  for (let a = -170; a <= 180; a += 25) { const d = [Math.cos(a * Math.PI / 180), 0.3, -Math.sin(a * Math.PI / 180)]; near(M.axisOf(dot(d, M.LEADS.I), dot(d, M.LEADS.aVF)), a, 1e-9); }
  { const m = M.meanOver(V, 0, B.qrs), ax = (r) => { const d = M.turn(m, r); return M.axisOf(dot(d, M.LEADS.I), dot(d, M.LEADS.aVF)); }; near(ax(0), 31.5, 0.05); near(ax(-75), -43.5, 0.05); near(ax(40) - ax(0), 40, 1e-9); }
  ok(M.zone(0) === 0 && M.zone(-31) === 1 && M.zone(91) === 2 && M.zone(-91) === 3, 'zones of the axis');
  // worked example of the first experiment
  { const d = B.at(204); near(d[0], 0.943, 1e-3); near(d[1], 0.667, 1e-3); near(d[2], -0.561, 1e-3); near(dot(d, M.LEADS.II), 0.957, 2e-3); near(len(d) / M.MV() / 100, 18.1, 0.1); }
  // normal chest progression: the upward share of the QRS grows from V1 to V6, septal q in V6, T upright in I, II and V3 to V6
  { const ext = (b, k) => { let r = 0, s = 0; for (let t = b.pr; t < b.pr + b.qrs + 8; t++) { const v = dot(b.at(t), M.LEADS[k]); r = Math.max(r, v); s = Math.min(s, v); } return [r, s]; }; let p = -1; for (const k of ['V1', 'V2', 'V3', 'V4', 'V5', 'V6']) { const [r, s] = ext(B, k), f = r / (r - s); ok(f > p, 'R wave progression ' + k); p = f; } ok(ext(B, 'V1')[1] < -1 && ext(B, 'V6')[0] > 1, 'V1 down, V6 up'); ok(dot(B.at(B.pr + 6), M.LEADS.V6) < 0, 'septal q in V6'); for (const k of ['I', 'II', 'V3', 'V4', 'V5', 'V6']) { let m = 0; for (let t = 420; t < 590; t += 5) { const v = dot(B.at(t), M.LEADS[k]); if (Math.abs(v) > Math.abs(m)) m = v; } ok(m > 0, 'T upright in ' + k); }
    // complete blocks: 120 ms or more; the last part of the QRS points toward the late side; the PR interval does not change
    const R = M.beat({ block: 1 }), Lb = M.beat({ block: 2 }); near(R.qrs, 140.6, 0.1); near(Lb.qrs, 152.5, 0.1); near(R.pr, B.pr, 1e-9); near(Lb.pr, B.pr, 1e-9);
    const late = (b) => { const d = [0, 0, 0]; for (let t = b.pr + 95; t < b.pr + b.qrs; t += 3) b.at(t).forEach((x, k) => (d[k] += x)); return d; }, r = late(R), l = late(Lb); ok(r[0] < 0 && dot(r, M.LEADS.V1) > 0 && dot(r, M.LEADS.V6) < 0, 'right block: late, rightward and forward'); ok(l[0] > 0 && dot(l, M.LEADS.V1) < 0 && dot(l, M.LEADS.V6) > 0, 'left block: late, leftward and back');
    // the pattern of each block in V1 and V6, after the AHA/ACCF/HRS criteria (part III, 2009)
    const trace = (b, L) => { const o = { R: 0, at: 0, S: 0, late: 0, T: 0 }; for (let t = 0; t < b.qrs + 10; t++) { const x = dot(b.at(b.pr + t), M.LEADS[L]); if (x > o.R) { o.R = x; o.at = t; } o.S = Math.min(o.S, x); if (t > 45 && x < -0.03) o.late++; } for (let t = b.qrs + 50; t < 600; t += 2) { const x = dot(b.at(b.pr + t), M.LEADS[L]); if (Math.abs(x) > Math.abs(o.T)) o.T = x; } return o; };
    const n6 = trace(B, 'V6'), r1 = trace(R, 'V1'), l1 = trace(Lb, 'V1');
    for (const L of ['I', 'V6']) { const a = trace(R, L), n = trace(B, L), c = trace(Lb, L); ok(a.R > 0.85 * n.R && Math.abs(a.at - n.at) <= 4 && a.late > 40 && a.T > 0 && a.T < 0.6 * a.R, 'right block, ' + L + ': early R kept, S longer than 40 ms, T below R'); ok(c.at > 60 && c.S > -0.1 && c.T < 0, 'left block, ' + L + ': broad late R, almost no dip before it, T opposite'); }
    ok(r1.at > 50 && r1.R > 0.2, 'right block, V1: late second R'); ok(l1.S < -1 && l1.T > 0 && n6.R > 1, 'left block, V1: deep and broad, T opposite'); }
  // time and rate
  near(M.bazett(400, 1000), 400, 1e-12); near(M.fridericia(400, 1000), 400, 1e-12); near(M.bazett(354, 600), 457, 0.1); near(M.fridericia(354, 600), 419.7, 0.1); { const b = M.beat({ hr: 100 }); near(b.qt, 354.2, 0.2); ok(M.bazett(b.qt, b.rr) - 400 > 2 * (M.fridericia(b.qt, b.rr) - 400), 'Bazett drifts more'); }
  { const q = [40, 90, 150].map((hr) => [M.stretch(hr), M.beat({ hr }).qt]), k = (q[0][1] - q[2][1]) / (q[0][0] - q[2][0]); near(q[2][1] + k * (q[1][0] - q[2][0]), q[1][1], 1.5); }      // QT is a straight line in the cube root, which the graph uses
  near(M.beat({ ah: 230 }).pr - B.pr, 150, 1e-9); near(M.beat({ ah: 230 }).qrs, B.qrs, 1e-12);
  near(M.frontAt(2455, 110, 150), 0.955, 1e-3); near(M.frontAt(1000, 100, 100) / M.frontAt(1000, 100, 200), 4, 1e-12); ok(at.list.length > 1000, 'atria');
};
