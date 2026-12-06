'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX and labels: fixed decimals, never an exponent
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '–'; const a = Number(x.toFixed(d)); return (a < 0 ? '−' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * Angular momentum quantum numbers j, m are integers or half-integers; |j, m> has J^2 = j(j+1) hbar^2, J_z = m hbar.
   * 1. Wigner's d-matrix d^j_{m'm}(beta) = <j m'| exp(-i beta J_y) |j m>, by Wigner's formula. A Stern-Gerlach analyzer
   *    whose field axis makes the angle beta with the axis along which the state |j, m> was prepared finds m' with
   *    probability |d^j_{m'm}(beta)|^2. For m = j this is the binomial law C(2j, j+m') cos^{2(j+m')}(beta/2) sin^{2(j-m')}(beta/2),
   *    which for j = 1/2 is cos^2(beta/2) and sin^2(beta/2).
   * 2. The same matrix as a function of beta: rows are probability distributions, d^j(2 pi) = (-1)^{2j} I, <J_z'> = m cos beta,
   *    Var J_z' = (j(j+1) - m^2) sin^2(beta) / 2, which is exactly the variance of the classical vector model: a vector of
   *    length sqrt(j(j+1)) on a cone about the old axis, projected on the new one, with the arcsine density.
   * 3. Clebsch-Gordan coefficients <j1 m1 j2 m2 | J M> by Racah's formula, exactly: the square is a rational number, computed
   *    with BigInt factorials, and the sign comes from the alternating sum. The coupled basis exists for
   *    |j1 - j2| <= J <= j1 + j2, and (2 j1 + 1)(2 j2 + 1) = sum_J (2J + 1). */
  const FACT = [1]; for (let i = 1; i <= 80; i++) FACT[i] = FACT[i - 1] * i;
  const fac = (n) => FACT[Math.round(n)];
  const isInt = (x) => Math.abs(x - Math.round(x)) < 1e-9;
  const mValues = (j) => { const out = []; for (let k = 0; k <= Math.round(2 * j); k++) out.push(j - k); return out; };
  const binom = (n, k) => (k < 0 || k > n ? 0 : fac(n) / (fac(k) * fac(n - k)));
  function wignerd(j, mp, m, b) {
    if (Math.abs(mp) > j + 1e-9 || Math.abs(m) > j + 1e-9) return 0;
    const c = Math.cos(b / 2), s = Math.sin(b / 2);
    const kmin = Math.max(0, Math.round(m - mp)), kmax = Math.min(Math.round(j + m), Math.round(j - mp));
    const pre = Math.sqrt(fac(j + mp) * fac(j - mp) * fac(j + m) * fac(j - m));
    let sum = 0;
    for (let k = kmin; k <= kmax; k++) {
      const e = Math.round(k - m + mp), sg = Math.abs(e) % 2 === 0 ? 1 : -1;
      const den = fac(j + m - k) * fac(k) * fac(j - k - mp) * fac(k - m + mp);
      sum += (sg * Math.pow(c, Math.round(2 * j + m - mp - 2 * k)) * Math.pow(s, Math.round(2 * k - m + mp))) / den;
    }
    return pre * sum;
  }
  const dMatrix = (j, b) => { const ms = mValues(j); return ms.map((mp) => ms.map((m) => wignerd(j, mp, m, b))); };
  const probs = (j, m, b) => mValues(j).map((mp) => wignerd(j, mp, m, b) ** 2);
  // the binomial law for a state prepared with m = j (or m = -j)
  const topLaw = (j, mp, b) => binom(Math.round(2 * j), Math.round(j + mp)) * Math.cos(b / 2) ** (2 * (j + mp)) * Math.sin(b / 2) ** (2 * (j - mp));
  const meanJz = (j, m, b) => mValues(j).reduce((s, mp) => s + mp * wignerd(j, mp, m, b) ** 2, 0);
  const varJz = (j, m, b) => { const mu = meanJz(j, m, b); return mValues(j).reduce((s, mp) => s + (mp - mu) ** 2 * wignerd(j, mp, m, b) ** 2, 0); };
  const varClassical = (j, m, b) => ((j * (j + 1) - m * m) * Math.sin(b) ** 2) / 2;
  // the classical vector model: projection z = c + A cos(phi) with phi uniform
  function classical(j, m, b) {
    const R = Math.sqrt(j * (j + 1)), c = m * Math.cos(b), A = Math.sqrt(Math.max(0, R * R - m * m)) * Math.abs(Math.sin(b));
    return { R, c, A, density: (z) => (A < 1e-12 || Math.abs(z - c) >= A ? 0 : 1 / (PI * Math.sqrt(A * A - (z - c) ** 2))) };
  }
  /* A chain of Stern-Gerlach analyzers with their field axes in one plane, at angles 0 (the first), th2 and th3 (radians).
   * The first passes only m = +j; the optional second passes m = s (s = +j or -j); the third sends every m' to the screen.
   * Fractions are of the atoms that leave the first analyzer (the oven delivers 1/(2j+1) of its atoms to that channel). */
  function chain(j, mid, th2, keepTop, th3) {
    const ms = mValues(j);
    const s = mid ? (keepTop ? j : -j) : j;
    const p2 = mid ? wignerd(j, s, j, th2) ** 2 : 1;
    const rel = mid ? th3 - th2 : th3;
    const final = ms.map((mp) => p2 * wignerd(j, mp, s, rel) ** 2);
    const direct = ms.map((mp) => wignerd(j, mp, j, th3) ** 2);
    const mid2 = mid ? ms.map((mp) => wignerd(j, mp, j, th2) ** 2) : null;
    return { ms, s, p2, rel, final, direct, mid2, total: final.reduce((a, b) => a + b, 0), fromOven: 1 / (2 * j + 1) };
  }

  /* ---- exact Clebsch-Gordan coefficients ---- */
  const BF = [1n]; for (let i = 1; i <= 60; i++) BF[i] = BF[i - 1] * BigInt(i);
  const bf = (n) => BF[Math.round(n)];
  const babs = (a) => (a < 0n ? -a : a);
  const bgcd = (a, b) => { a = babs(a); b = babs(b); while (b) { [a, b] = [b, a % b]; } return a; };
  function bisqrt(n) { if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; }
  function cg(j1, m1, j2, m2, J, M) {
    const zero = { s: 0, n: 0n, d: 1n, v: 0 };
    if (Math.abs(m1 + m2 - M) > 1e-9 || J < Math.abs(j1 - j2) - 1e-9 || J > j1 + j2 + 1e-9 || Math.abs(M) > J + 1e-9 || Math.abs(m1) > j1 + 1e-9 || Math.abs(m2) > j2 + 1e-9) return zero;
    if (!isInt(j1 + j2 + J) || !isInt(j1 - m1) || !isInt(j2 - m2) || !isInt(J - M)) return zero;
    const A = BigInt(Math.round(2 * J + 1)) * bf(J + j1 - j2) * bf(J - j1 + j2) * bf(j1 + j2 - J) * bf(J + M) * bf(J - M) * bf(j1 - m1) * bf(j1 + m1) * bf(j2 - m2) * bf(j2 + m2);
    const B = bf(j1 + j2 + J + 1);
    const kmin = Math.max(0, Math.round(j2 - J - m1), Math.round(j1 - J + m2)), kmax = Math.min(Math.round(j1 + j2 - J), Math.round(j1 - m1), Math.round(j2 + m2));
    let sn = 0n, sd = 1n;
    for (let k = kmin; k <= kmax; k++) {
      const den = bf(k) * bf(j1 + j2 - J - k) * bf(j1 - m1 - k) * bf(j2 + m2 - k) * bf(J - j2 + m1 + k) * bf(J - j1 - m2 + k);
      sn = sn * den + (k % 2 === 0 ? sd : -sd); sd *= den;
      const g = bgcd(sn, sd) || 1n; sn /= g; sd /= g;
    }
    if (sn === 0n) return zero;
    let n = A * sn * sn, d = B * sd * sd; const g = bgcd(n, d); n /= g; d /= g;
    const s = sn > 0n ? 1 : -1;
    return { s, n, d, v: s * Math.sqrt(Number(n) / Number(d)) };
  }
  // TeX of an exact coefficient: 1, 1/2, -sqrt(2/3), ...
  function cgTeX(c, tfrac = true) {
    if (!c.s) return '0';
    const fr = (a, b) => (b === 1n ? String(a) : `${tfrac ? '\\tfrac' : '\\frac'}{${a}}{${b}}`);
    const rn = bisqrt(c.n), rd = bisqrt(c.d), sg = c.s < 0 ? '-' : '';
    if (rn * rn === c.n && rd * rd === c.d) return sg + fr(rn, rd);
    return sg + (c.d === 1n ? `\\sqrt{${c.n}}` : `\\sqrt{${fr(c.n, c.d)}}`);
  }
  const allowedJ = (j1, j2) => { const out = []; for (let J = j1 + j2; J >= Math.abs(j1 - j2) - 1e-9; J -= 1) out.push(Math.round(J * 2) / 2); return out; };
  const dimCount = (j1, j2) => allowedJ(j1, j2).reduce((s, J) => s + 2 * J + 1, 0);
  // the L-shaped shell of the (m1, m2) grid counted with J (a counting device: each diagonal M = m1 + m2 holds one state
  // for every J >= |M|)
  const shellJ = (j1, m1, j2, m2) => j1 + j2 - Math.min(Math.round(j1 - m1), Math.round(j2 - m2));
  // <J^2> in the product state |j1 m1> |j2 m2>
  const j2Product = (j1, m1, j2, m2) => j1 * (j1 + 1) + j2 * (j2 + 1) + 2 * m1 * m2;
  // the classical angle between J1 and J2 when they add up to J (vector model, lengths sqrt(j(j+1)))
  const vecAngle = (j1, j2, J) => Math.acos(clamp((J * (J + 1) - j1 * (j1 + 1) - j2 * (j2 + 1)) / (2 * Math.sqrt(j1 * (j1 + 1) * j2 * (j2 + 1))), -1, 1));
  // the total angular momentum operators on the product space, for the checks: J^2 as a matrix in the basis (m1, m2)
  function j2Matrix(j1, j2) {
    const b = []; for (const m1 of mValues(j1)) for (const m2 of mValues(j2)) b.push([m1, m2]);
    const n = b.length, Mx = Array.from({ length: n }, () => new Array(n).fill(0));
    const jp = (j, m) => Math.sqrt(j * (j + 1) - m * (m + 1)), jm = (j, m) => Math.sqrt(j * (j + 1) - m * (m - 1));
    const idx = (m1, m2) => b.findIndex((q) => Math.abs(q[0] - m1) < 1e-9 && Math.abs(q[1] - m2) < 1e-9);
    b.forEach(([m1, m2], i) => {
      Mx[i][i] += j1 * (j1 + 1) + j2 * (j2 + 1) + 2 * m1 * m2;
      // J1+ J2- + J1- J2+
      const a = idx(m1 + 1, m2 - 1); if (a >= 0) Mx[a][i] += jp(j1, m1) * jm(j2, m2);
      const c = idx(m1 - 1, m2 + 1); if (c >= 0) Mx[c][i] += jm(j1, m1) * jp(j2, m2);
    });
    return { basis: b, M: Mx };
  }
  // TeX of a half-integer: 3/2 -> \tfrac32, with an explicit sign when asked
  const half = (x, plus = false) => { const t = Math.round(2 * x); const a = Math.abs(t); const s = t < 0 ? '-' : plus && t > 0 ? '+' : ''; return s + (a % 2 === 0 ? String(a / 2) : `\\tfrac{${a}}{2}`); };

  const M = { fac, binom, isInt, mValues, wignerd, dMatrix, probs, topLaw, meanJz, varJz, varClassical, classical, chain, cg, cgTeX, allowedJ, dimCount, shellJ, j2Product, vecAngle, j2Matrix, half };
  (window.LabModels = window.LabModels || {})['angular-momentum-spin'] = M;

  // a small seeded random source for the atoms in the apparatus (the same picture every time for the same settings)
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r());
  const pickIndex = (r, ps) => { const tot = ps.reduce((a, b) => a + b, 0); let u = r() * tot; for (let i = 0; i < ps.length; i++) { u -= ps[i]; if (u <= 0) return i; } return ps.length - 1; };

  /* ---------------- 1. Stern-Gerlach analyzers in a row ----------------
   * Units of the drawing: the atoms move at unit speed along +x, so time and distance along the beam are the same number.
   * In a magnet of length len the force is constant, acc (m/j) along the field axis n, so the path bends as a parabola and
   * leaves along a straight line. The deflection is exaggerated about a thousand times and scaled by 1/j so that every j
   * fits the same gap; the probabilities are exact. */
  const Z3 = [0, 0, 0];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => mul(a, 1 / Math.hypot(a[0], a[1], a[2]));
  const SG = { x0: -4.7, tCol: [0.45, 0.85], tM: [1.4, 3.8, 6.2], len: 1.2, tStop: [3.25, 5.65], tScreen: 9.1, acc: 0.13 };
  const RING = 1.9;                                   // radius of the drag circle about the beam
  // the field frame of a magnet whose entrance velocity is v, rolled by th about the beam: n = cos th u + sin th s
  const fieldFrame = (v, th) => { const d = unit(v), u = unit(sub([0, 0, 1], mul(d, d[2]))), s = cross(u, d); return { d, u, s, n: add(mul(u, Math.cos(th)), mul(s, Math.sin(th))), th }; };
  function sgFrames(mid, th2, keepTop, th3) {
    let p = [SG.x0, 0, 0], v = [1, 0, 0], t = 0;
    const adv = (t1, a) => { const dt = t1 - t; p = add(add(p, mul(v, dt)), mul(a, 0.5 * dt * dt)); v = add(v, mul(a, dt)); t = t1; };
    const ang = [0, th2, th3], mags = [], stops = [];
    for (let k = 0; k < 3; k++) {
      adv(SG.tM[k], Z3);
      if (k === 1 && !mid) { mags.push(null); stops.push(null); continue; }
      const F = fieldFrame(v, ang[k]); F.t0 = SG.tM[k]; F.p0 = p.slice(); F.v0 = v.slice(); F.O = add(p, mul(F.d, SG.len / 2));
      mags.push(F);
      if (k < 2) { adv(SG.tM[k] + SG.len, mul(F.n, SG.acc * (k === 1 && !keepTop ? -1 : 1))); adv(SG.tStop[k], Z3); stops.push({ p: p.slice(), d: unit(v) }); }
    }
    const F3 = mags[2], C = add(F3.p0, mul(F3.v0, SG.tScreen - F3.t0));
    return { mags, stops, screen: { p: C, d: F3.d, u: F3.u, s: F3.s } };
  }
  // one atom's path for the factors f[k] = m/j in magnet k, ending on the plate after magnet `end` (0, 1) or on the screen (2)
  function sgPath(fr, f, end) {
    let p = [SG.x0, 0, 0], v = [1, 0, 0], t = 0; const segs = [];
    const go = (t1, a) => { if (t1 <= t) return; segs.push({ t0: t, t1, p: p.slice(), v: v.slice(), a }); const dt = t1 - t; p = add(add(p, mul(v, dt)), mul(a, 0.5 * dt * dt)); v = add(v, mul(a, dt)); t = t1; };
    const toPlane = (pl) => go(t + dot(sub(pl.p, p), pl.d) / dot(v, pl.d), Z3);
    let k = 0;
    for (; k < 3; k++) {
      const F = fr.mags[k]; if (!F) continue;
      go(F.t0, Z3); go(F.t0 + SG.len, mul(F.n, SG.acc * f[k]));
      if (end < 2 && k === end) { toPlane(fr.stops[k]); break; }
    }
    if (k === 3) toPlane(fr.screen);
    const pos = (tt) => { let sg = segs[segs.length - 1]; for (const q of segs) if (tt <= q.t1) { sg = q; break; } const dt = Math.min(tt, sg.t1) - sg.t0; return add(add(sg.p, mul(sg.v, dt)), mul(sg.a, 0.5 * dt * dt)); };
    return { segs, tEnd: t, end: p.slice(), pos, sample: (a, b, n = 28) => L.seq(n + 1, (i) => pos(a + ((b - a) * i) / n)) };
  }
  const RATE = 210, SPEED = 3.4, NATOM = 1150, JIT = 0.02;
  function sgModel(j, mid, th2, keepTop, th3) {
    const ch = chain(j, mid, th2, keepTop, th3), fr = sgFrames(mid, th2, keepTop, th3), ms = ch.ms, n = ms.length, s = keepTop ? 1 : -1;
    const stage1 = ms.map((m1, i) => (i === 0 ? null : sgPath(fr, [m1 / j, 0, 0], 0)));
    const keep2 = mid ? ms.findIndex((m2) => Math.abs(m2 / j - s) < 1e-9) : -1;
    const stage2 = mid ? ms.map((m2, i) => (i === keep2 ? null : sgPath(fr, [1, m2 / j, 0], 1))) : null;
    const finals = ms.map((m3) => sgPath(fr, [1, mid ? s : 0, m3 / j], 2));
    const t1 = fr.mags[0].t0, t2 = mid ? fr.mags[1].t0 : null, t3 = fr.mags[2].t0, I0 = 1 / n;
    const tubes = [{ pts: finals[0].sample(0, t1, 6), I: 1 }];
    stage1.forEach((pa) => pa && tubes.push({ pts: pa.sample(t1, pa.tEnd), I: I0 }));
    tubes.push({ pts: finals[0].sample(t1, mid ? t2 : t3, 30), I: I0 });
    if (mid) { stage2.forEach((pa, i) => pa && tubes.push({ pts: pa.sample(t2, pa.tEnd), I: I0 * ch.mid2[i] })); tubes.push({ pts: finals[0].sample(t2, t3, 24), I: I0 * ch.p2 }); }
    finals.forEach((pa, i) => tubes.push({ pts: pa.sample(t3, pa.tEnd), I: I0 * ch.final[i], fin: true }));
    // screen coordinates as seen from the oven: across = -(r . s), up = r . u
    const sc = fr.screen, toScreen = (P) => { const r = sub(P, sc.p); return [-dot(r, sc.s), dot(r, sc.u)]; };
    const spots = finals.map((pa) => toScreen(pa.end));
    // the atoms: each one is given its outcomes in turn, with the quantum probabilities
    const r = rng(1009 + Math.round(1000 * j) + 7 * Math.round(th2 / DEG) + 131 * Math.round(th3 / DEG) + (mid ? 5 : 0) + (keepTop ? 0 : 3));
    const atoms = [], w3 = mid ? ch.final : ch.direct;
    for (let i = 0; i < NATOM; i++) {
      const a = { t0: i / RATE, land: null, i3: -1, pass1: false };
      const i1 = Math.floor(r() * n);
      if (i1 !== 0) a.path = stage1[i1];
      else {
        a.pass1 = true;
        const i2 = mid ? pickIndex(r, ch.mid2) : -1;
        if (mid && i2 !== keep2) a.path = stage2[i2];
        else {
          a.i3 = pickIndex(r, w3); a.path = finals[a.i3];
          const g1 = JIT * gauss(r), g2 = JIT * gauss(r);
          a.land = add(add(a.path.end, mul(sc.s, g1)), add(mul(sc.u, g2), mul(sc.d, -0.022)));
          a.land2 = toScreen(a.land);
        }
      }
      atoms.push(a);
    }
    const tEndAll = NATOM / RATE + Math.max(...finals.map((q) => q.tEnd)) / SPEED + 0.2;
    return { j, mid, th2, th3, keepTop, ch, fr, ms, n, stage1, stage2, finals, tubes, spots, atoms, tEndAll, keep2 };
  }
  // the state of the run at animation time tau
  function sgState(md, tau) {
    const fly = [], dep = [], dep2 = [], cnt = new Array(md.n).fill(0); let done1 = 0, sent = 0;
    for (const a of md.atoms) {
      const tm = (tau - a.t0) * SPEED;
      if (tm < 0) break;
      sent++;
      if (tm < a.path.tEnd) { if (fly.length < 420) fly.push(a.path.pos(tm)); continue; }
      if (a.pass1) done1++;
      if (a.land) { dep.push(a.land); dep2.push(a.land2); cnt[a.i3]++; }
    }
    return { fly, dep, dep2, cnt, done1, sent };
  }

  /* ---- the apparatus in 3D ---- */
  // a Stern-Gerlach magnet in its own frame: beam along x, field axis z. A knife-edge pole piece above and a grooved pole
  // piece below make the field much stronger near the edge, so dB_z/dz is large where the atoms pass; a C-shaped iron yoke
  // closes the flux at the back (+y), and copper windings round the yoke's back limb drive it.
  function buildMagnet(S) {
    const TH = S.THREE, g = new TH.Group(), Lm = SG.len;
    const iron = S.mat('#8f959c', { metal: 0.55, rough: 0.42, coat: 0.1 });
    const paint = S.mat('#34465a', { metal: 0.15, rough: 0.42, coat: 0.6 });
    const copper = S.mat('#b8723c', { metal: 0.95, rough: 0.28, coat: 0.1 });
    const yz = (pts) => pts.map(([y, z]) => [z, -y]);         // S.sweep sections are (along z, along -y) for a path along x
    const along = (u) => [-Lm / 2 + Lm * u, 0, 0];
    const knife = [[-0.42, 0.98], [-0.42, 0.5], [-0.07, 0.17], [-0.025, 0.15], [0.025, 0.15], [0.07, 0.17], [0.42, 0.5], [0.42, 0.98]];
    const groove = [[-0.42, -0.98], [0.42, -0.98], [0.42, -0.17], [0.2, -0.17]];
    for (let i = 0; i <= 12; i++) { const a = -PI * (i / 12); groove.push([0.2 * Math.cos(a), -0.17 + 0.16 * Math.sin(a)]); }
    groove.push([-0.42, -0.17]);
    for (const sec of [knife, groove]) { const m = S.sweep(along, () => yz(sec), { n: 1, caps: true, add: false, up: [0, 0, 1] }); m.material = iron; g.add(m); }
    const box = (size, c, mat) => { const m = new TH.Mesh(new TH.BoxGeometry(...size), mat); m.position.set(...c); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    box([Lm, 1.75, 0.38], [0, 0.42, 1.17], paint); box([Lm, 1.75, 0.38], [0, 0.42, -1.17], paint); box([Lm * 0.92, 0.42, 2.72], [0, 1.08, 0], paint);
    const tor = new TH.TorusGeometry(0.36, 0.05, 10, 40);
    for (let i = 0; i < 13; i++) { const m = new TH.Mesh(tor, copper); m.position.set(0, 1.08, -0.72 + (1.44 * i) / 12); m.scale.set(1.05, 0.62, 1); m.castShadow = true; g.add(m); }
    return g;
  }
  // put a group with local axes (x, y, z) -> (d, n x d, n) at O
  function placeFrame(S, obj, F, O) {
    const TH = S.THREE, d = F.d, n = F.n, y = cross(n, d);
    const m = new TH.Matrix4().makeBasis(new TH.Vector3(...d), new TH.Vector3(...y), new TH.Vector3(...n));
    obj.quaternion.setFromRotationMatrix(m); obj.position.set(...O); obj.updateMatrixWorld();
  }
  // a thin plate with a round hole in its centre, in the local (y, z) plane, thickness along x
  function holePlate(S, w, h, hole, mat) {
    const TH = S.THREE, sh = new TH.Shape();
    sh.moveTo(-w / 2, -h / 2); sh.lineTo(w / 2, -h / 2); sh.lineTo(w / 2, h / 2); sh.lineTo(-w / 2, h / 2); sh.lineTo(-w / 2, -h / 2);
    if (hole > 0) { const p = new TH.Path(); p.absarc(0, 0, hole, 0, TAU, true); sh.holes.push(p); }
    const geo = new TH.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: false, curveSegments: 24 });
    geo.translate(0, 0, -0.0175); geo.rotateY(PI / 2);       // shape (x, y) -> (z?, y): thickness now along x
    const m = new TH.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
    const g = new TH.Group(); g.add(m); S.add(g); return g;
  }
  function buildSG(S, st, ctx) {
    const TH = S.THREE;
    st.flat = false;
    const steel = S.mat('#c3c8ce', { metal: 0.92, rough: 0.26, coat: 0.2 }), dark = S.mat('#3a3d42', { metal: 0.6, rough: 0.4, coat: 0.3 });
    // the oven: a stainless crucible wound with a glowing heater wire, a nozzle facing the beam line
    const ov = new TH.Group();
    const body = new TH.Mesh(new TH.CylinderGeometry(0.3, 0.3, 0.7, 40), steel); body.rotation.z = PI / 2; body.castShadow = true; ov.add(body);
    const cap = new TH.Mesh(new TH.CylinderGeometry(0.33, 0.33, 0.06, 40), steel); cap.rotation.z = PI / 2; cap.position.x = 0.36; ov.add(cap);
    const noz = new TH.Mesh(new TH.CylinderGeometry(0.035, 0.06, 0.16, 20), steel); noz.rotation.z = -PI / 2; noz.position.x = 0.46; ov.add(noz);
    const helix = L.seq(260, (i) => { const a = (i / 259) * 9 * TAU, x = -0.3 + (0.6 * i) / 259; return [x, 0.315 * Math.cos(a), 0.315 * Math.sin(a)]; });
    const wire = S.tube(helix, { c: '#ff7a2e', r: 0.016, glow: 0.7, add: false }); ov.add(wire);
    ov.position.set(SG.x0 - 0.55, 0, 0); S.add(ov);
    // two collimating apertures
    for (const t of SG.tCol) { const p = holePlate(S, 0.62, 0.62, 0.03, steel); p.position.set(SG.x0 + t, 0, 0); }
    // three magnets, two beam stops, the glass plate
    st.mag = [0, 1, 2].map(() => { const g = buildMagnet(S); S.add(g); return g; });
    st.stop = [0, 1].map(() => holePlate(S, 0.95, 0.95, 0.035, dark));
    st.screen = new TH.Group();
    const glass = new TH.Mesh(new TH.BoxGeometry(0.03, 1.05, 1.05), S.mat('#dfe9ef', { glass: true, thickness: 0.03, ior: 1.5 })); st.screen.add(glass);
    const frameM = S.mat('#c3c8ce', { metal: 0.9, rough: 0.3 });
    for (const [sy, sz, y, z] of [[1.12, 0.05, 0, 0.55], [1.12, 0.05, 0, -0.55], [0.05, 1.12, 0.55, 0], [0.05, 1.12, -0.55, 0]]) { const b = new TH.Mesh(new TH.BoxGeometry(0.06, sy, sz), frameM); b.position.set(0, y, z); b.castShadow = true; st.screen.add(b); }
    S.add(st.screen);
    // the beams (drawn: atoms are invisible) and the atoms themselves
    st.tubes = L.seq(18, () => S.tube([[0, 0, 0], [0.01, 0, 0]], { c: 'c1', r: 0.021, opacity: 0.55, glow: 0.45 }));
    st.fly3 = S.points([], { c: 'c2', r: 0.017, max: 420, glow: 0.5 });
    st.dep3 = S.points([], { c: 'hl', r: 0.0125, max: NATOM, glow: 0.35 });
    // drag circles and handles for the roll of analyzers 2 and 3
    st.rings = [1, 2].map(() => S.tube(L.seq(96, (i) => [0, RING * Math.cos((TAU * i) / 96), RING * Math.sin((TAU * i) / 96)]), { c: 'muted', r: 0.009, opacity: 0.7, closed: true }));
    st.hd = [1, 2].map((k) => S.handle([0, 0, 0], {
      c: 'hl', r: 0.11, label: k === 1 ? tx`\(\theta_2\)` : tx`\(\theta_3\)`,
      onDrag: (q) => {
        const F = st.model.fr.mags[k]; if (!F) return null;
        const rr = sub([q.x, q.y, q.z], F.O), base = fieldFrame(F.v0, 0);
        let a = Math.atan2(dot(rr, base.s), dot(rr, base.u)) / DEG; a = Math.round(((a % 360) + 360) % 360);
        if (a === 360) a = 0;
        ctx.set(k === 1 ? 'th2' : 'th3', a);
        const n = add(mul(base.u, Math.cos(a * DEG)), mul(base.s, Math.sin(a * DEG)));
        return add(F.O, mul(n, RING));
      },
    }));
    st.lab3 = {
      oven: S.label(T('oven', 'オーブン'), [SG.x0 - 0.85, 0, 0.45], { small: true }),
      m1: S.label(T('analyzer 1', '分析器 1'), [0, 0, 0], { small: true, align: 'middle', dy: 18 }),
      m2: S.label(T('analyzer 2', '分析器 2'), [0, 0, 0], { small: true, align: 'middle', dy: 18 }),
      m3: S.label(T('analyzer 3', '分析器 3'), [0, 0, 0], { small: true, align: 'middle', dy: 18 }),
      sc: S.label(T('glass plate', 'ガラス板'), [0, 0, 0], { small: true, align: 'end' }),
    };
    st.draw3d = (s) => { st.fly3.update(s.fly); st.dep3.update(s.dep); S.invalidate(); };
  }
  function updateSG(S, st) {
    const md = st.model, fr = md.fr;
    fr.mags.forEach((F, k) => { const g = st.mag[k]; g.visible = !!F; if (F) placeFrame(S, g, F, F.O); });
    fr.stops.forEach((sp, k) => { const g = st.stop[k]; g.visible = !!sp; if (sp) placeFrame(S, g, fieldFrame(sp.d, 0), sp.p); });
    placeFrame(S, st.screen, fieldFrame(fr.screen.d, 0), fr.screen.p);
    st.tubes.forEach((tb, i) => {
      const q = md.tubes[i];
      if (!q || q.I < 1e-5) { tb.visible = false; return; }
      tb.update(q.pts); tb.visible = true; tb.material.opacity = 0.3 + 0.65 * Math.sqrt(q.I);
    });
    [1, 2].forEach((k, i) => {
      const F = fr.mags[k], hd = st.hd[i], rg = st.rings[i];
      hd.enable(!!F); rg.visible = !!F;
      if (!F) return;
      hd.setPlane(F.d, F.O); hd.at(add(F.O, mul(F.n, RING)));
      placeFrame(S, rg, fieldFrame(F.v0, 0), F.O);
    });
    const top = (F) => add(F.O, mul(fieldFrame(F.v0, 0).u, -1.62));
    st.lab3.m1.set(top(fr.mags[0])); st.lab3.m3.set(add(top(fr.mags[2]), [0, 0, 0.0]));
    if (fr.mags[1]) { st.lab3.m2.set(top(fr.mags[1])); st.lab3.m2.show(true); } else st.lab3.m2.show(false);
    st.lab3.sc.set(add(fr.screen.p, [0, 0, 0.72]));
    st.anim?.redraw();
    S.invalidate();
  }

  const mLabel = (m) => (m > 0 ? '+' : m < 0 ? '−' : '') + (isInt(m) ? String(Math.abs(m)) : `${Math.round(Math.abs(2 * m))}/2`);
  const mTeX = (m) => half(m, true);
  function sgShell(ctx) {
    const st = ctx.state;
    if (st.frame && st.frame.isConnected) return st;
    st.anim?.stop(); st.anim = null;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    st.row = L.h('div', 'lab-row is-wide', st.frame);
    st.c1 = L.h('div', 'lab-col', st.row); st.c2 = L.h('div', 'lab-col', st.row);
    st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
    st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
    st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
    st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
    return st;
  }
  // the beam line seen from the side (x, z), for browsers without 3D
  function sgSide(st) {
    const md = st.model; st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-5.7, 4.9], y: [-1.7, 2.5], aspect: 0.5, axes: false, grid: false, maxH: 420 });
    f.rect(SG.x0 - 0.9, -0.3, 0.7, 0.6, { c: 'muted', fill: 'muted', fo: 0.35 });
    f.text(SG.x0 - 0.55, 0.55, T('oven', 'オーブン'), { anchor: 'middle', small: true });
    for (const t of SG.tCol) f.seg([SG.x0 + t, -0.31], [SG.x0 + t, 0.31], { c: 'ink', w: 2 });
    md.fr.mags.forEach((F, k) => {
      if (!F) return;
      const x = F.O[0], z = F.O[2], h = 0.16 + 0.5 * Math.abs(Math.cos(F.th));
      f.rect(x - SG.len / 2, z + 0.16, SG.len, 0.95, { c: 'muted', fill: 'muted', fo: 0.3 });
      f.rect(x - SG.len / 2, z - 1.11, SG.len, 0.95, { c: 'muted', fill: 'muted', fo: 0.3 });
      f.text(x, z + 1.32, T(`analyzer ${k + 1}`, `分析器 ${k + 1}`), { anchor: 'middle', small: true });
      void h;
    });
    md.fr.stops.forEach((sp) => sp && f.seg([sp.p[0], sp.p[2] - 0.45], [sp.p[0], sp.p[2] + 0.45], { c: 'ink', w: 3 }));
    const sc = md.fr.screen.p; f.seg([sc[0], sc[2] - 0.55], [sc[0], sc[2] + 0.55], { c: 'c3', w: 4 });
    f.text(sc[0], sc[2] + 0.7, T('glass plate', 'ガラス板'), { anchor: 'middle', small: true });
    for (const q of md.tubes) if (q.I > 1e-5) f.line(q.pts.map((p) => [p[0], p[2]]), { c: 'c1', w: 1.8, op: 0.25 + 0.7 * Math.sqrt(q.I) });
    return f;
  }
  D['angmom-stern-gerlach'] = {
    three: true,
    render(ctx, v) {
      const st = sgShell(ctx);
      const j = v.j, mid = v.mid === 1, keepTop = v.keep === 0, th2 = v.th2 * DEG, th3 = v.th3 * DEG;
      const key = [j, v.mid, v.th2, v.keep, v.th3].join('|');
      if (st.key !== key || !st.model) { st.key = key; st.model = sgModel(j, mid, th2, keepTop, th3); }
      const md = st.model, ch = md.ch, ms = md.ms, n = md.n;
      L.setText(st.cap1, st.flat
        ? T('The beam line seen from the side. Deflections are exaggerated about a thousand times.', 'ビームラインを横から見た図です。偏向は約 1000 倍に誇張しています。')
        : T(tx`Atoms with angular momentum \(j\) leave the oven, pass two apertures and enter analyzer 1, whose field axis is vertical; its beam stop passes only \(m=+j\). Drag the gold knobs to roll analyzers 2 and 3 about the beam. Deflections are exaggerated about a thousand times, and the vacuum chamber and supports are not drawn.`, tx`角運動量 \(j\) をもつ原子がオーブンを出て 2 つの絞りを通り、磁場の軸が鉛直な分析器 1 に入ります。そのビーム止めは \(m=+j\) だけを通します。金色のつまみをドラッグすると、分析器 2 と 3 をビームのまわりに回せます。偏向は約 1000 倍に誇張し、真空槽と支持台は省いています。`));
      L.setText(st.cap2, T('The glass plate seen from the oven, with the atoms that have landed. Rings mark the predicted spots.', 'オーブン側から見たガラス板と、たどり着いた原子です。輪は予測される斑点の位置です。'));
      L.setText(st.cap3, mid
        ? T(tx`Fraction of the atoms leaving analyzer 1 that land in each spot: predicted (outline), counted (solid), and without analyzer 2 (dashed).`, tx`分析器 1 を出た原子のうち各斑点に届く割合です。予測（枠）、計数（塗り）、分析器 2 がない場合（破線）を示します。`)
        : T(tx`Fraction of the atoms leaving analyzer 1 that land in each spot: predicted (outline) and counted (solid).`, tx`分析器 1 を出た原子のうち各斑点に届く割合です。予測（枠）と計数（塗り）を示します。`));
      // the plate, face on
      st.g2.replaceChildren();
      const fp = L.fig(st.g2, { x: [-0.56, 0.56], y: [-0.56, 0.56], equal: true, axes: false, grid: false, maxH: 250 });
      fp.rect(-0.525, -0.525, 1.05, 1.05, { c: 'muted', w: 1.4, fill: 'plate', fo: 1, layer: 'under' });
      const nx = -Math.sin(th3), ny = Math.cos(th3);
      fp.seg([-0.5 * nx, -0.5 * ny], [0.5 * nx, 0.5 * ny], { c: 'muted', w: 1, dash: '3 4', layer: 'under' });
      fp.arrow([0.3 * nx, 0.3 * ny], [0.45 * nx, 0.45 * ny], { c: 'muted', w: 1.3 });
      fp.text(0.42 * nx + 0.08 * ny, 0.42 * ny - 0.08 * nx, tx`\(\mathbf n_3\)`, { anchor: 'middle', small: true, c: 'muted' });
      md.spots.forEach(([x, y], i) => {
        if (ch.final[i] < 1e-6) return;
        fp.circle(x, y, 0.05, { c: 'c1', w: 1.3, op: 0.8 });
        fp.text(x + 0.11 * ny, y - 0.11 * nx, tx`\(${mTeX(ms[i])}\)`, { anchor: 'middle', small: true });
      });
      const dots = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      dots.setAttribute('style', 'fill:none;stroke:var(--lab-hl);stroke-width:3.2;stroke-linecap:round');
      fp.group('over').appendChild(dots);
      // predicted, counted and without-analyzer-2 bars
      st.g3.replaceChildren();
      const yMax = Math.max(0.3, ...ch.final, ...(mid ? ch.direct : [])) * 1.18;
      const fb = L.fig(st.g3, { x: [-j - 0.75, j + 0.75], y: [0, yMax], aspect: 0.62, maxH: 260, xlabel: T(tx`\(m'\) along \(\mathbf n_3\)`, tx`\(\mathbf n_3\) 方向の \(m'\)`), ylabel: T('fraction', '割合'), ticksX: ms.map((m) => [m, mLabel(m)]) });
      ms.forEach((m, i) => {
        fb.rect(m - 0.32, 0, 0.64, ch.final[i], { c: 'c1', w: 1.4, fill: 'c1', fo: 0.14 });
        if (mid && ch.direct[i] > 1e-6) fb.line([[m - 0.4, 0], [m - 0.4, ch.direct[i]], [m + 0.4, ch.direct[i]], [m + 0.4, 0]], { c: 'c2', w: 1.4, dash: '4 3' });
      });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'line', label: T('beams (drawn), brighter where more atoms travel', 'ビーム（描画）、原子が多いほど明るい') }, { c: 'c2', kind: 'dot', label: T('atoms in flight', '飛行中の原子') }, { c: 'hl', kind: 'dot', label: T('atoms on the plate', '板の上の原子') }].concat(mid ? [{ c: 'c2', dash: true, label: T('without analyzer 2', '分析器 2 がない場合') }] : []));
      const draw2 = (s) => {
        let d = ''; for (const [x, y] of s.dep2) d += `M${fp.X(x).toFixed(1)} ${fp.Y(y).toFixed(1)}h0`;
        dots.setAttribute('d', d);
        fb.clear('over');
        if (s.done1 > 0) ms.forEach((m, i) => { const fr = s.cnt[i] / s.done1; if (fr > 0) fb.rect(m - 0.17, 0, 0.34, fr, { c: 'c1', fill: 'c1', fo: 0.9, nostroke: true, layer: 'over' }); });
      };
      // readout
      const lst = ms.map((m, i) => `${mLabel(m)}: ${fmt(ch.final[i], 3)}`).join(', ');
      const items = [{ k: T('spots', '斑点の数'), v: tx`\(2j+1=${n}\)`, tone: 'key' }];
      if (mid) items.push({ k: T('passing analyzer 2', '分析器 2 を通る割合'), v: fmt(ch.p2, 4) });
      items.push({ k: T(tx`\(P(m')\) on the plate`, tx`板の上の \(P(m')\)`), v: lst, tone: 'good' });
      if (mid) items.push({ k: T(tx`without analyzer 2, \(P(m'=-j)\)`, tx`分析器 2 がない場合の \(P(m'=-j)\)`), v: fmt(ch.direct[n - 1], 4), tone: 'warn' });
      const memory = mid && ch.final[n - 1] > ch.direct[n - 1] + 1e-6;
      ctx.readout(items, memory
        ? T(tx`Analyzer 1 left no atoms with \(m=-j\) along the vertical, yet some arrive in the \(-j\) spot: analyzer 2 measured along its own axis and erased the earlier result.`, tx`分析器 1 は鉛直方向に \(m=-j\) をもつ原子を残していないのに、\(-j\) の斑点に原子が届きます。分析器 2 が自分の軸で測ったことで、前の結果が消えたのです。`)
        : T(tx`For a state prepared with \(m=+j\), an analyzer at angle \(\beta\) finds \(m'\) with probability \(\binom{2j}{j+m'}\cos^{2(j+m')}\tfrac\beta2\,\sin^{2(j-m')}\tfrac\beta2\).`, tx`\(m=+j\) で準備した状態を角度 \(\beta\) の分析器で測ると、\(m'\) が見つかる確率は \(\binom{2j}{j+m'}\cos^{2(j+m')}\tfrac\beta2\,\sin^{2(j-m')}\tfrac\beta2\) です。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.9 : 0.8, maxH: 560, camera: (ctx.host.clientWidth || 900) < 560 ? [0.4, -17.5, 7.0] : [0.6, -13.2, 5.0], target: [-0.4, 0, 0.2], fov: 32,
        init(S) { buildSG(S, st, ctx); },
        update(S) { updateSG(S, st); },
        fallback() { st.flat = true; st.row.classList.remove('is-wide'); sgSide(st); },
      });
      st.anim?.stop(); st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, t, lb) => {
        const tau = Math.min(t, md.tEndAll), s = sgState(md, tau);
        draw2(s); st.draw3d?.(s);
        lb.textContent = T(`${s.sent} atoms from the oven`, `オーブンから出た原子 ${s.sent} 個`);
        return t < md.tEndAll;
      }, { autoplay: false, once: true, initialT: 1e4, playLabel: T('Play: open the oven shutter', '再生：オーブンのシャッターを開ける') });
    },
  };

  /* ---------------- 2. Rotating a spin: Wigner's d-matrix ---------------- */
  const validM = (j, k) => j - Math.min(Math.round(k), Math.round(2 * j));
  D['angmom-rotation'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const j = v.j, m = validM(j, v.k), b0 = v.beta, ms = mValues(j), n = ms.length;
      const narrowScr = (ctx.host.clientWidth || 900) < 560;
      // cumulative probabilities, m' = +j at the top, for every whole degree from 0 to 360
      const cum = L.seq(361, (ib) => { const ps = probs(j, m, ib * DEG); const c = [1]; let s = 1; for (const p of ps) { s -= p; c.push(Math.max(0, s)); } return c; });
      // band colours from cool (m' = -j) to warm (m' = +j), straight between the two tokens so both themes read
      const cc = L.colours(), bandCol = ms.map((q) => { const t = n > 1 ? (q + j) / (2 * j) : 1; return cc.neg.map((a, i) => a + (cc.pos[i] - a) * t); });
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Turn the state \(|j,m\rangle\) through \(\beta\) about the \(y\) axis and measure \(J_z\). Each band is one outcome \(m'\), warm for \(m'>0\) and cool for \(m'<0\); its height is the probability \(|d^{\,j}_{m'm}(\beta)|^2\). Drag the gold point.`, tx`状態 \(|j,m\rangle\) を \(y\) 軸のまわりに \(\beta\) だけ回してから \(J_z\) を測ります。各帯が一つの結果 \(m'\) で、\(m'>0\) は暖色、\(m'<0\) は寒色です。帯の高さが確率 \(|d^{\,j}_{m'm}(\beta)|^2\) です。金色の点をドラッグしてください。`));
      const f1 = L.fig(c1, { x: [0, 360], y: [0, 1], aspect: narrowScr ? 0.7 : 0.66, maxH: 330, xlabel: tx`\(\beta\) (°)`, ticksX: [0, 90, 180, 270, 360].map((d) => [d, String(d)]), ticksY: [[0, '0'], [0.5, '0.5'], [1, '1']] });
      f1.raster((x, y) => {
        const c = cum[clamp(Math.round(x), 0, 360)];
        let i = 0; while (i < n - 1 && y < c[i + 1] - 1e-12) i++;
        return bandCol[i];
      }, { res: 2 });
      if (n <= 13) for (let i = 1; i < n; i++) f1.line(L.seq(361, (ib) => [ib, cum[ib][i]]), { c: 'plate', w: 0.8, op: 0.9 });
      f1.text(10, 0.62, tx`\(m'=${mTeX(m)}\)`, { anchor: 'start', small: true, layer: 'main' });
      f1.text(180, 0.62, tx`\(m'=${mTeX(-m)}\)`, { anchor: 'middle', small: true, layer: 'main' });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The outcomes at the current angle (bars) and the classical vector model (curve): a vector of length \(\sqrt{j(j+1)}\) spread round a cone, projected on the new axis.`, tx`現在の角度での結果（棒）と古典的なベクトル模型（曲線）です。長さ \(\sqrt{j(j+1)}\) のベクトルを円錐のまわりに広げ、新しい軸に射影したものです。`));
      const host2 = L.h('div', '', c2);
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The amplitude to stay in the same state, \(d^{\,j}_{mm}(\beta)\), over two full turns. After \(360^\circ\) every amplitude is multiplied by \((-1)^{2j}\): a half-integer spin comes back as minus itself, which no measurement of one spin can see.`, tx`同じ状態にとどまる振幅 \(d^{\,j}_{mm}(\beta)\) を 2 回転にわたって描きます。\(360^\circ\) 回すとすべての振幅に \((-1)^{2j}\) がかかります。半整数のスピンは自分自身の符号を変えた状態に戻りますが、1 個のスピンの測定ではそれは見えません。`));
      const f3 = L.fig(ctx.host, { x: [0, 720], y: [-1.12, 1.12], aspect: narrowScr ? 0.5 : 0.24, maxH: 240, xlabel: tx`\(\beta\) (°)`, ylabel: tx`\(d^{\,j}_{mm}\)`, ticksX: [0, 180, 360, 540, 720].map((d) => [d, String(d)]), ticksY: [[-1, '−1'], [0, '0'], [1, '1']] });
      f3.hline(0, { c: 'muted', w: 1, dash: '3 4', layer: 'under' });
      f3.vline(360, { c: 'muted', w: 1, dash: '3 4', layer: 'under' });
      f3.line(L.sample(0, 720, 720, (x) => wignerd(j, m, m, x * DEG)), { c: 'c1', w: 2.2 });
      const sg = Math.round(2 * j) % 2 === 0 ? 1 : -1;
      f3.dot(360, sg, { c: 'c4', r: 5, layer: 'main' }); f3.dot(720, 1, { c: 'c4', r: 5, layer: 'main' });
      f3.text(360, sg > 0 ? 0.78 : -0.78, sg > 0 ? tx`\(+1\)` : tx`\(-1\)`, { anchor: 'middle', small: true, c: 'c4', dx: 16, layer: 'main' });
      const drawAt = (beta) => {
        const b = beta * DEG, bm = ((beta % 360) + 360) % 360, ps = probs(j, m, b), cl = classical(j, m, b);
        f1.clear('over'); f3.clear('over');
        f1.vline(bm, { c: 'hl', w: 2, layer: 'over' });
        f3.vline(beta, { c: 'hl', w: 1.6, layer: 'over' }); f3.dot(beta, wignerd(j, m, m, b), { c: 'hl', r: 5, layer: 'over' });
        host2.replaceChildren();
        const yMax = Math.min(1.08, Math.max(0.3, ...ps) * 1.2);
        const f2 = L.fig(host2, { x: [-j - 0.8, j + 0.8], y: [0, yMax], aspect: narrowScr ? 0.7 : 0.66, maxH: 330, xlabel: tx`\(m'\)`, ylabel: T('probability', '確率'), ticksX: ms.filter((q, i) => i % Math.ceil(n / 9) === 0).map((q) => [q, mLabel(q)]) });
        ms.forEach((q, i) => f2.rect(q - 0.36, 0, 0.72, ps[i], { c: 'c1', fill: 'c1', fo: 0.55, w: 1.2 }));
        if (cl.A > 0.03) {
          // the arcsine density, broken where it leaves the frame near its edges
          const pts = L.sample(cl.c - cl.A + 1e-5, cl.c + cl.A - 1e-5, 400, (z) => cl.density(z));
          let seg = [];
          for (const q of pts) { if (q[1] <= yMax) seg.push(q); else { if (seg.length > 1) f2.line(seg, { c: 'c2', w: 2 }); seg = []; } }
          if (seg.length > 1) f2.line(seg, { c: 'c2', w: 2 });
        } else f2.arrow([cl.c, 0], [cl.c, yMax * 0.92], { c: 'c2', w: 2 });
        f2.vline(cl.c, { c: 'hl', w: 1.6, dash: '5 4' });
        return { ps, cl };
      };
      f1.handle(((b0 % 360) + 360) % 360, 0.25, { c: 'hl', axis: 'x', bounds: [0, 360, 0.25, 0.25], label: T('Rotation angle', '回転角'), onDrag: (x) => ctx.set('beta', Math.round(x) + (b0 > 360 ? 360 : 0)) });
      f3.handle(b0, wignerd(j, m, m, b0 * DEG), { c: 'hl', axis: 'x', label: T('Rotation angle', '回転角'), onDrag: (x) => ctx.set('beta', Math.round(clamp(x, 0, 720))) });
      L.legend(ctx.host, [{ c: 'pos', kind: 'fill', label: tx`\(m'>0\)` }, { c: 'neg', kind: 'fill', label: tx`\(m'<0\)` }, { c: 'c1', kind: 'fill', label: T(tx`quantum \(|d^{\,j}_{m'm}|^2\)`, tx`量子力学の \(|d^{\,j}_{m'm}|^2\)`) }, { c: 'c2', label: T('classical vector model', '古典的なベクトル模型') }, { c: 'hl', dash: true, label: tx`\(\langle J_z\rangle=m\cos\beta\)` }, { c: 'c4', kind: 'dot', label: tx`\((-1)^{2j}\)` }]);
      const res = drawAt(b0), b = b0 * DEG;
      const mu = meanJz(j, m, b), va = varJz(j, m, b);
      ctx.readout([
        { k: tx`\(j,\ m\)`, v: tx`\(${half(j)},\ ${half(m)}\)`, tone: 'key' },
        { k: T(tx`\(P(m'=m)\)`, tx`\(P(m'=m)\)`), v: fmt(res.ps[ms.indexOf(m)], 4) },
        { k: tx`\(\langle J_z\rangle\)`, v: tx`\(${fmt(mu, 4).replace('−', '-')}=${half(m)}\cos ${b0}^\circ\)` },
        { k: tx`\(\Delta J_z\)`, v: tx`\(${fmt(Math.sqrt(Math.max(0, va)), 4)}\)` },
        { k: tx`\(d^{\,j}_{mm}(\beta)\)`, v: fmt(wignerd(j, m, m, b), 4) },
        { k: T(tx`after \(360^\circ\)`, tx`\(360^\circ\) 後`), v: tx`\((-1)^{2j}=${sg > 0 ? '+1' : '-1'}\)`, tone: sg > 0 ? 'good' : 'warn' },
      ], T(tx`The spread \((\Delta J_z)^2=\tfrac12\,[\,j(j+1)-m^2\,]\sin^2\beta\) is exactly the spread of the classical cone; the quantum bars are what the cone becomes when only whole steps of \(\hbar\) are allowed.`, tx`ばらつき \((\Delta J_z)^2=\tfrac12\,[\,j(j+1)-m^2\,]\sin^2\beta\) は古典的な円錐のばらつきとちょうど一致します。量子力学の棒は、\(\hbar\) の整数倍の段しか許されないときに円錐がなる姿です。`));
      ctx.state.anim = L.animator(ctx.host, (dt, t, lb) => {
        const beta = t * 80;
        if (beta >= 720) { drawAt(b0); lb.textContent = ''; return false; }
        drawAt(beta); L.setText(lb, tx`\(\beta=${Math.round(beta)}^\circ\)`);
        return true;
      }, { autoplay: false, once: true, initialT: 1e4, playLabel: T('Play: turn through 720°', '再生：720° 回す') });
    },
  };

  /* ---------------- 3. Adding two angular momenta: the Clebsch-Gordan table ---------------- */
  const snapM = (j, x) => j - Math.round(j - clamp(x, -j, j));
  const ket = (a, b) => tx`|${half(a, true)},${half(b, true)}\rangle`;
  D['angmom-coupling'] = {
    render(ctx, v) {
      const j1 = v.j1, j2 = v.j2, m1 = snapM(j1, v.m1), m2 = snapM(j2, v.m2), Mt = m1 + m2;
      const Js = allowedJ(j1, j2), Jok = Js.filter((J) => J >= Math.abs(Mt) - 1e-9);
      const J = Jok.reduce((a, b) => (Math.abs(b - v.J) < Math.abs(a - v.J) ? b : a), Jok[0]);
      const narrowScr = (ctx.host.clientWidth || 900) < 560;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The \((2j_1+1)(2j_2+1)\) product states \(|m_1,m_2\rangle\). Each diagonal \(m_1+m_2=M\) holds one state for every \(J\ge|M|\), so peeling the grid into L-shaped shells of \(2J+1\) dots counts the coupled multiplets. Drag the gold point to choose a product state.`, tx`\((2j_1+1)(2j_2+1)\) 個の積状態 \(|m_1,m_2\rangle\) です。各対角線 \(m_1+m_2=M\) には \(J\ge|M|\) をみたす \(J\) ごとに一つずつ状態があるので、格子を \(2J+1\) 個の点からなる L 字形の殻にはがしていくと、結合した多重項が数えられます。金色の点をドラッグして積状態を選んでください。`));
      const pad = 0.95;
      const f = L.fig(c1, { x: [-j1 - pad, j1 + pad], y: [-j2 - pad, j2 + pad], equal: true, maxH: narrowScr ? 340 : 380, xlabel: tx`\(m_1\)`, ylabel: tx`\(m_2\)`, grid: false, ticksX: mValues(j1).map((q) => [q, mLabel(q)]), ticksY: mValues(j2).map((q) => [q, mLabel(q)]) });
      // diagonals of constant M
      for (let Mv = j1 + j2; Mv >= -j1 - j2 - 1e-9; Mv -= 1) {
        const a = [Math.max(-j1, Mv - j2), 0], b = [Math.min(j1, Mv + j2), 0]; a[1] = Mv - a[0]; b[1] = Mv - b[0];
        const on = Math.abs(Mv - Mt) < 1e-9, e = 0.32, dx = 1 / Math.SQRT2 * e;
        f.seg([a[0] - dx, a[1] + dx], [b[0] + dx, b[1] - dx], { c: on ? 'c2' : 'muted', w: on ? 2 : 1, dash: on ? false : '2 4', layer: 'under' });
      }
      // the L-shaped shells
      Js.forEach((Jv, k) => {
        const cx = j1 - k, cy = j2 - k, col = Math.abs(Jv - J) < 1e-9 ? 'hl' : k % 2 ? 'c3' : 'c1';
        const pts = [[cx, -j2], [cx, cy], [-j1, cy]];
        f.line(pts, { c: col, w: 15, op: Math.abs(Jv - J) < 1e-9 ? 0.32 : 0.16, layer: 'under' });
        for (const q of mValues(j2)) if (q <= cy + 1e-9) f.dot(cx, q, { c: col, r: 5 });
        for (const q of mValues(j1)) if (q < cx - 1e-9) f.dot(q, cy, { c: col, r: 5 });
        f.text(cx + 0.24, cy + 0.3, tx`\(J=${half(Jv)}\)`, { anchor: 'start', small: true, c: col === 'hl' ? 'ink' : col });
      });
      f.handle(m1, m2, { c: 'c2', r: 9, bounds: [-j1, j1, -j2, j2], label: T('Product state', '積状態'), onDrag: (x, y) => { ctx.set('m1', snapM(j1, x), true); ctx.set('m2', snapM(j2, y)); } });
      // the block of the table with this M
      const rows = []; for (let a = Math.min(j1, Mt + j2); a >= Math.max(-j1, Mt - j2) - 1e-9; a -= 1) rows.push([a, Mt - a]);
      const cols = Jok, nr = rows.length, nc = cols.length;
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The Clebsch–Gordan coefficients \(\langle j_1 m_1\, j_2 m_2|J\,M\rangle\) for \(M=${half(Mt)}\), exactly. Each column is a coupled state written in product states, each row a product state written in coupled states; both have unit length, because the table is an orthogonal matrix. Colour shows the sign, depth the square.`, tx`\(M=${half(Mt)}\) のクレブシュ–ゴルダン係数 \(\langle j_1 m_1\, j_2 m_2|J\,M\rangle\) の厳密な値です。各列は結合状態を積状態で書いたもの、各行は積状態を結合状態で書いたもので、表が直交行列なのでどちらも長さ 1 です。色が符号を、濃さが 2 乗を表します。`));
      // the table as HTML, so that the exact values are typeset at full size
      const col = L.colours(), rgba = (c, a) => `rgba(${c.map((x) => Math.round(x)).join(',')},${a.toFixed(3)})`;
      const wrap = L.h('div', '', c2); wrap.style.overflowX = 'auto';
      const tb = L.h('table', '', wrap);
      tb.style.cssText = 'border-collapse:separate;border-spacing:4px;margin:6px auto 0;font-size:15px;color:var(--lab-ink)';
      const hr = L.h('tr', '', tb); L.h('th', '', hr);
      const ci = cols.findIndex((Jv) => Math.abs(Jv - J) < 1e-9);
      cols.forEach((Jv, cj) => { const th = L.h('th', '', hr); L.setText(th, tx`\(J=${half(Jv)}\)`); th.style.cssText = `padding:4px 6px;font-weight:normal;color:var(--lab-${cj === ci ? 'ink' : 'muted'});border-bottom:3px solid ${cj === ci ? 'var(--lab-hl)' : 'transparent'}`; });
      rows.forEach(([a, b]) => {
        const sel = Math.abs(a - m1) < 1e-9, tr = L.h('tr', '', tb), th = L.h('th', '', tr);
        L.setText(th, tx`\(${ket(a, b)}\)`);
        th.style.cssText = `padding:4px 8px 4px 2px;text-align:right;font-weight:normal;white-space:nowrap;color:var(--lab-${sel ? 'c2' : 'muted'})`;
        cols.forEach((Jv, cj) => {
          const c = cg(j1, a, j2, b, Jv, Mt), sq = c.v * c.v, td = L.h('td', '', tr);
          L.setText(td, tx`\(\displaystyle ${cgTeX(c, false)}\)`);
          const sh = []; if (cj === ci) sh.push('inset 0 0 0 2.5px var(--lab-hl)'); if (sel) sh.push('inset 0 -3px 0 var(--lab-c2)');
          td.style.cssText = `padding:7px 8px;min-width:58px;text-align:center;border-radius:5px;background:${c.s ? rgba(c.s > 0 ? col.pos : col.neg, 0.12 + 0.6 * sq) : rgba(col.muted, 0.06)};${sh.length ? 'box-shadow:' + sh.join(',') : ''}`;
        });
      });
      L.legend(ctx.host, [{ c: 'c2', label: T(tx`chosen product state and its diagonal \(M\)`, tx`選んだ積状態とその対角線 \(M\)`) }, { c: 'hl', kind: 'fill', label: T(tx`chosen \(J\)`, tx`選んだ \(J\)`) }, { c: 'pos', kind: 'fill', label: T('positive coefficient', '正の係数') }, { c: 'neg', kind: 'fill', label: T('negative coefficient', '負の係数') }]);
      const c = cg(j1, m1, j2, m2, J, Mt), n1 = Math.round(2 * j1 + 1), n2 = Math.round(2 * j2 + 1);
      const sum = Js.map((Jv) => String(Math.round(2 * Jv + 1))).join('+');
      ctx.readout([
        { k: T('dimension', '次元'), v: tx`\(${n1}\times${n2}=${n1 * n2}=${sum}\)`, tone: 'key' },
        { k: T(tx`allowed \(J\)`, tx`許される \(J\)`), v: tx`\(${Js.map((q) => half(q)).join(',\\ ')}\)` },
        { k: tx`\(\langle ${half(j1)}\,${half(m1, true)}\ ${half(j2)}\,${half(m2, true)}|${half(J)}\,${half(Mt, true)}\rangle\)`, v: tx`\(${cgTeX(c, false)}\approx${fmt(c.v, 4).replace('−', '-')}\)`, tone: 'good' },
        { k: T(tx`probability of \(J=${half(J)}\)`, tx`\(J=${half(J)}\) の確率`), v: fmt(c.v * c.v, 4) },
        { k: T(tx`\(\langle J^2\rangle/\hbar^2\) in \(${ket(m1, m2)}\)`, tx`\(${ket(m1, m2)}\) での \(\langle J^2\rangle/\hbar^2\)`), v: fmt(j2Product(j1, m1, j2, m2), 4) },
        { k: T(tx`classical angle between \(\mathbf J_1,\mathbf J_2\)`, tx`\(\mathbf J_1,\mathbf J_2\) の古典的な角度`), v: `${fmt(vecAngle(j1, j2, J) / DEG, 1)}°` },
      ], Math.abs(J - v.J) > 1e-9 ? T(tx`The chosen \(J\) was moved to an allowed value: \(J\) runs from \(|j_1-j_2|\) to \(j_1+j_2\) in whole steps and must be at least \(|M|\).`, tx`選んだ \(J\) を許される値に移しました。\(J\) は \(|j_1-j_2|\) から \(j_1+j_2\) まで 1 ずつ変わり、\(|M|\) 以上でなければなりません。`)
        : T(tx`A product state has definite \(J_z\) but not definite \(J^2\): \(\langle J^2\rangle=j_1(j_1+1)+j_2(j_2+1)+2m_1m_2\) is the average of \(J(J+1)\) weighted by the squares in its row.`, tx`積状態は \(J_z\) は確定していますが \(J^2\) は確定していません。\(\langle J^2\rangle=j_1(j_1+1)+j_2(j_2+1)+2m_1m_2\) は、その行の 2 乗を重みとした \(J(J+1)\) の平均です。`));
    },
  };
})();
