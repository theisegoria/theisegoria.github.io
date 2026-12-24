'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, RHO = 1.225;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Actuator disc (Rankine-Froude): axial induction a, C_P = 4a(1 - a)^2 (Betz maximum 16/27 at a = 1/3), C_T = 4a(1 - a),
   * far-wake speed U(1 - 2a), wake area A(1 - a)/(1 - 2a). On the axis the velocity is U[1 - a(1 + x/sqrt(x^2 + R^2))]
   * (a uniformly loaded disc), used here for the shape of the stream tube by continuity.
   * Glauert's optimum rotor with wake rotation: C_P,max(lambda) = (24/lambda^2) int_{1/4}^{a2} [(1 - a)(1 - 2a)(1 - 4a)/(1 - 3a)]^2 da,
   * with lambda^2 = (1 - a2)(1 - 4 a2)^2/(1 - 3 a2) at the tip.
   * Blade element momentum for a three-bladed rotor designed for lambda_d = 7 (Betz-optimum chord and twist), thin-airfoil
   * lift with stall, Prandtl tip loss, Glauert's correction for heavily loaded annuli.
   */
  const cp = (a) => 4 * a * (1 - a) ** 2, ct = (a) => 4 * a * (1 - a);
  const axialSpeed = (x, a, R = 1) => 1 - a * (1 + x / Math.hypot(x, R));
  const tubeRadius = (x, a, R = 1) => R * Math.sqrt((1 - a) / Math.max(1e-6, axialSpeed(x, a, R)));
  function glauertCp(lam) {
    // tip value a2 in (1/4, 1/3) solving lam^2 = (1 - a)(1 - 4a)^2/(1 - 3a), by bisection
    const g = (a) => ((1 - a) * (1 - 4 * a) ** 2) / (1 - 3 * a) - lam * lam;
    let lo = 0.25, hi = 1 / 3 - 1e-12; for (let i = 0; i < 100; i++) { const m = 0.5 * (lo + hi); if (g(m) < 0) lo = m; else hi = m; }
    // the integrand grows like (1 - 3a)^-2 near the tip value, so integrate in s = -ln(1 - 3a), da = e^-s/3 ds
    const a2 = 0.5 * (lo + hi), s0 = Math.log(4), s2 = -Math.log(1 - 3 * a2), N = 2000, h = (s2 - s0) / N;
    const f = (s) => { const a = (1 - Math.exp(-s)) / 3; return ((((1 - a) * (1 - 2 * a) * (1 - 4 * a)) / (1 - 3 * a)) ** 2 * Math.exp(-s)) / 3; };
    let sum = f(s0) + f(s2); for (let i = 1; i < N; i++) sum += f(s0 + i * h) * (i % 2 ? 4 : 2);
    return (24 / (lam * lam)) * ((sum * h) / 3);
  }
  // the design: three blades, design tip-speed ratio 7, design lift coefficient 1.0 at 6 degrees
  const B = 3, LD = 7, CLD = 1.0, AD = 6 * DEG;
  const designPhi = (r) => (2 / 3) * Math.atan(1 / (LD * r));                       // r = radius / R
  const chord = (r) => Math.min(0.085, (8 * PI * r * (1 - Math.cos(designPhi(r)))) / (B * CLD));   // chord / R, capped at the root
  const twist = (r) => designPhi(r) - AD;                                              // section angle relative to the rotor plane at zero pitch
  function polar(al) {   // thin-airfoil lift with a soft stall at about 12 degrees, and a simple drag polar
    const d = al / DEG, cl = d < 12 ? 2 * PI * (al + 2 * DEG) * 0.9 : Math.max(0.6, 2 * PI * (14 * DEG) * 0.9 - 0.05 * (d - 12));
    return { cl: d < -10 ? -0.8 : cl, cd: 0.008 + 0.012 * (d / 10) ** 2 + (d > 12 ? 0.02 * (d - 12) : 0) };
  }
  // BEM: returns C_P, C_T and per-annulus results at tip-speed ratio lam and pitch (radians)
  function bem(lam, pitch = 0, n = 30) {
    let cpS = 0, ctS = 0; const out = [];
    for (let i = 0; i < n; i++) {
      const r = 0.15 + (0.85 * (i + 0.5)) / n, dr = 0.85 / n, lr = lam * r, sigma = (B * chord(r)) / (2 * PI * r);
      let a = 0.3, ap = 0.0, phi = 0, al = 0, P = null, F = 1;
      for (let k = 0; k < 200; k++) {
        phi = Math.atan2(1 - a, lr * (1 + ap)); al = phi - twist(r) - pitch; P = polar(al);
        const cn = P.cl * Math.cos(phi) + P.cd * Math.sin(phi), cT = P.cl * Math.sin(phi) - P.cd * Math.cos(phi);
        const f = (B / 2) * (1 - r) / (r * Math.max(1e-4, Math.sin(phi))); F = Math.max(1e-3, (2 / PI) * Math.acos(Math.min(1, Math.exp(-f))));
        let an = 1 / ((4 * F * Math.sin(phi) ** 2) / (sigma * cn) + 1);
        if (an > 0.4) {   // Glauert correction (Buhl's form) for heavily loaded annuli
          const CTl = (sigma * (1 - a) ** 2 * cn) / Math.sin(phi) ** 2;
          an = (18 * F - 20 - 3 * Math.sqrt(Math.max(0, CTl * (50 - 36 * F) + 12 * F * (3 * F - 4)))) / (36 * F - 50);
        }
        const apn = 1 / ((4 * F * Math.sin(phi) * Math.cos(phi)) / (sigma * cT) - 1);
        const da = an - a, dap = apn - ap; a += 0.4 * da; ap += 0.4 * dap;
        if (Math.abs(da) < 1e-7 && Math.abs(dap) < 1e-7) break;
      }
      const W2 = ((1 - a) ** 2 + (lr * (1 + ap)) ** 2), cT = P.cl * Math.sin(phi) - P.cd * Math.cos(phi), cn = P.cl * Math.cos(phi) + P.cd * Math.sin(phi);
      // power and thrust coefficients from the blade forces: dC_P = (B c W^2 cT lam r dr)/(pi R^2 ...) in units R = U = 1
      cpS += (B * chord(r) * W2 * cT * lam * r * dr) / PI;
      ctS += (B * chord(r) * W2 * cn * dr) / PI;
      out.push({ r, a, ap, alpha: al, phi, F });
    }
    return { cp: cpS, ct: ctS, ann: out };
  }
  // Smoke released at equal time intervals: x(t) along the tube solves dx/dt = u(x) (rotor radii per R/U). The tube is drawn up to
  // xb, and never wider than rMax (the ground, for heavily loaded discs)
  function drift(a, xa, xb, rMax = Infinity, n = 600) {
    let end = xb; if (tubeRadius(xb, a) > rMax) { let lo = xa, hi = xb; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (tubeRadius(m, a) < rMax) lo = m; else hi = m; } end = lo; }
    const xs = [xa], ts = [0], h = (end - xa) / n;
    for (let i = 0; i < n; i++) { const x = xa + i * h; ts.push(ts[i] + (h / 6) * (1 / axialSpeed(x, a) + 4 / axialSpeed(x + h / 2, a) + 1 / axialSpeed(x + h, a))); xs.push(x + h); }
    const at = (t) => { let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ts[m] <= t) lo = m; else hi = m; } return xs[lo] + ((xs[hi] - xs[lo]) * (t - ts[lo])) / (ts[hi] - ts[lo]); };
    return { end, T: ts[n], at };
  }
  // the tip vortex shed by a blade: at distance s (in R) behind the rotor it left the tip s/(1 - a) R/U ago, when the blade stood
  // lam s/(1 - a) radians further back; position (y, z) relative to the hub for a blade now at angle th (0 at the top, about +x)
  const vortexAt = (s, th, lam, a = 1 / 3) => { const q = th - (lam * s) / (1 - a), r = tubeRadius(s, a); return [-r * Math.sin(q), r * Math.cos(q)]; };
  const M = { cp, ct, axialSpeed, tubeRadius, drift, vortexAt, glauertCp, chord, twist, designPhi, polar, bem, B, LD };
  (window.LabModels = window.LabModels || {})['wind-turbines'] = M;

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

  /* ---------------- a realistic three-bladed upwind turbine (shared by the 3D labs) ----------------
   * Proportions of a land-based machine of the 3 to 4 MW class with a 130 m rotor on a 110 m tower (the IEA Wind 3.4 MW
   * reference turbine, NREL/TP-5000-73492): hub height 1.69 R, blade root diameter 0.04 R. The chord and twist are the ones
   * of experiment 2. Tower diameters 0.085 R to 0.05 R; nacelle 0.19 R long. Drawn without shaft tilt or coning. */
  const HUB = 1.69, OVER = 0.085;   // hub height and rotor overhang in rotor radii
  function buildTurbine(S, o = {}) {
    const TH = S.THREE, R = o.R ?? 1.6, hubH = HUB * R, g = new TH.Group(), k = R / 1.6;
    const mesh = (geo, mat, p, parent) => { const m = new TH.Mesh(geo, mat); if (p) m.position.set(...p); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
    const paint = S.mat('#eceeef', { rough: 0.38, coat: 0.5, coatRough: 0.22 }), shade = S.mat('#b9bfc4', { rough: 0.45, coat: 0.3 }), steel = S.mat('#8d949a', { rough: 0.42, metal: 0.7, coat: 0.1 }), conc = S.mat('#aaa79f', { rough: 0.9, coat: 0 });
    // foundation, base flange, and a tapered tubular tower bolted together from four sections
    mesh(new TH.CylinderGeometry(0.19 * k, 0.215 * k, 0.035 * k, 72).rotateX(PI / 2), conc, [0, 0, 0.0175 * k], g);
    const zt = hubH - 0.062 * k, rT = (u) => (0.068 - 0.028 * u) * k;
    g.add(S.sweep((u) => [0, 0, 0.035 * k + u * (zt - 0.035 * k)], (u) => S.ring(rT(u), 56), { n: 24, c: '#e8ebec', rough: 0.4, coat: 0.45, coatRough: 0.25, add: false }));
    mesh(new TH.CylinderGeometry(0.08 * k, 0.08 * k, 0.014 * k, 56).rotateX(PI / 2), steel, [0, 0, 0.042 * k], g);
    for (const u of [0.25, 0.5, 0.75]) mesh(new TH.CylinderGeometry(rT(u) + 0.0014 * k, rT(u) + 0.0014 * k, 0.007 * k, 56).rotateX(PI / 2), shade, [0, 0, 0.035 * k + u * (zt - 0.035 * k)], g);
    const door = new TH.Group(); door.rotation.z = -2.2; g.add(door);
    mesh(new TH.BoxGeometry(0.006 * k, 0.034 * k, 0.074 * k), steel, [0.0665 * k, 0, 0.1 * k], door);
    for (let i = 0; i < 4; i++) mesh(new TH.BoxGeometry(0.012 * k, 0.04 * k, 0.006 * k), steel, [(0.078 + 0.012 * i) * k, 0, (0.062 - 0.008 * i) * k], door);
    // nacelle: a rounded box (superellipse sections) on its yaw bearing; the turbine faces the wind, which blows along +x
    const nac = new TH.Group(); nac.position.set(0, 0, hubH); g.add(nac);
    mesh(new TH.CylinderGeometry(0.045 * k, 0.042 * k, 0.018 * k, 48).rotateX(PI / 2), steel, [0, 0, -0.058 * k], nac);
    const box = (w, h, n = 44) => L.seq(n, (i) => { const t = (i / n) * TAU, c = Math.cos(t), q = Math.sin(t), e = 0.42; return [Math.sign(q) * Math.abs(q) ** e * h, Math.sign(c) * Math.abs(c) ** e * w]; });
    const X0 = -0.085 * k, X1 = 0.225 * k, grow = (u) => { const d = Math.min(u / 0.1, (1 - u) / 0.05, 1); return 0.72 + 0.28 * Math.sqrt(1 - (1 - d) ** 2); };
    nac.add(S.sweep((u) => [X0 + (X1 - X0) * u, 0, 0.004 * k - 0.004 * k * u], (u) => box(0.052 * k * grow(u), (0.056 - 0.008 * Math.max(0, u - 0.55)) * k * grow(u)), { n: 60, up: [0, 0, 1], c: '#e9ebec', rough: 0.4, coat: 0.5, coatRough: 0.22, caps: true, add: false }));
    mesh(new TH.BoxGeometry(0.012 * k, 0.086 * k, 0.046 * k), shade, [0.205 * k, 0, 0.078 * k], nac);                       // the radiator that stands across the rear of the roof
    for (let i = 0; i < 7; i++) mesh(new TH.BoxGeometry(0.0145 * k, 0.004 * k, 0.04 * k), steel, [0.205 * k, (-0.036 + 0.012 * i) * k, 0.078 * k], nac);
    for (const y of [-0.03, 0.03]) mesh(new TH.CylinderGeometry(0.0016 * k, 0.0016 * k, 0.05 * k, 8).rotateX(PI / 2), steel, [0.165 * k, y * k, 0.079 * k], nac);
    mesh(new TH.SphereGeometry(0.006 * k, 16, 12), S.mat('#c43d2c', { rough: 0.3 }), [0.13 * k, 0, 0.061 * k], nac);          // aviation light
    // rotor: hub in its spinner, and three blades; the group turns about +x, clockwise as the wind sees it
    const rotor = new TH.Group(); rotor.position.set(-OVER * R - 0.02 * k, 0, 0); nac.add(rotor);
    const prof = []; for (let i = 0; i <= 40; i++) { const t = i / 40, x = -0.098 + 0.15 * t; prof.push(new TH.Vector2((x < -0.012 ? 0.058 * Math.sqrt(Math.max(0, 1 - ((x + 0.012) / 0.086) ** 2)) : 0.058 - 0.1 * Math.max(0, x - 0.03)) * k, x * k)); }
    mesh(new TH.LatheGeometry(prof, 64).rotateZ(-PI / 2), paint, null, rotor);
    // one blade, along +z of its arm: a round root that turns into cambered airfoils. The blade at the top moves toward -y, so the
    // leading edge is on the -y side, twisted upwind by the section angle, and the suction side faces downwind (+x)
    const r0 = 0.03 * R, rootR = 0.02 * R;
    const sec = (u) => {
      const rr = (r0 + (R - r0) * u) / R, taper = rr > 0.965 ? Math.sqrt(Math.max(0.02, 1 - ((rr - 0.965) / 0.035) ** 2)) : 1, c = chord(Math.max(rr, 0.2)) * R * taper, tw = twist(Math.max(rr, 0.2));
      const th = clamp(0.4 - 1.1 * (rr - 0.18), 0.16, 0.4), foil = S.naca(th, 0.03, 0.4, 20), q = clamp((rr - 0.055) / 0.16, 0, 1), bl = q * q * (3 - 2 * q);
      return foil.map(([x, y], j) => {
        const ang = (j / foil.length) * TAU, px = (1 - bl) * rootR * Math.cos(ang) + bl * (x - 0.3) * c, py = (1 - bl) * rootR * Math.sin(ang) + bl * y * c;
        const ca = Math.cos(tw), sa = Math.sin(tw);
        return [px * sa + py * ca, px * ca - py * sa];
      });
    };
    const red = new TH.Color('#c8452f'), wht = new TH.Color('#f0f1f2'), blades = [];
    for (let b = 0; b < 3; b++) {
      const arm = new TH.Group(); arm.rotation.x = (b * TAU) / 3; rotor.add(arm);
      const pitchG = new TH.Group(); arm.add(pitchG);
      const m = S.sweep((u) => [0, 0, r0 + (R - r0) * u], sec, { n: 100, up: [1, 0, 0], colour: (u) => { const rr = 0.03 + 0.97 * u; return rr > 0.9 && rr < 0.965 ? red : wht; }, rough: 0.34, coat: 0.6, coatRough: 0.18, caps: true, add: false });
      m.receiveShadow = true; pitchG.add(m); blades.push(pitchG);
    }
    S.add(g);
    return { group: g, rotor, blades, hubPos: [rotor.position.x, 0, hubH], setPitch: (p) => blades.forEach((q) => { q.rotation.z = -p; }) };
  }

  /* ================= 1. Betz: the stream tube (3D) ================= */
  const XA = -2.6, XB = 4.8;   // stream tube extent, in rotor radii
  D['betz-streamtube'] = {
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
      const a = v.a, Cp = cp(a), Ct = ct(a), A = PI * v.R * v.R, P = 0.5 * RHO * A * v.U ** 3 * Cp;
      L.setText(st.cap1, T(tx`A three-bladed turbine in a steady wind \(U\) from the left. The translucent tube holds exactly the air that passes through the rotor: it slows from \(U\) to \(U(1-a)\) at the disc and \(U(1-2a)\) far behind, so by continuity the tube widens. The streaks are released at equal intervals and move at the local speed, so they shorten and crowd together as the air slows. Drag the slider \(a\), or the gold point on the graph below. The rotor turns at tip-speed ratio 7 and is drawn without the few degrees of shaft tilt of real machines.`, tx`左から一定の風 \(U\) を受ける 3 枚羽根の風車です。半透明の管は、ちょうどローターを通り抜ける空気を囲んでいます。空気は円盤で \(U\) から \(U(1-a)\) に、はるか後ろで \(U(1-2a)\) に遅くなるので、連続の式によって管は太くなります。筋は等しい時間間隔で放たれ、局所的な速さで動くので、空気が遅くなると短くなって混み合います。スライダー \(a\) か、下のグラフの金色の点をドラッグしてください。ローターは周速比 7 で回り、実機にある数度の軸の傾きは省いて描いています。`));
      L.setText(st.cap2, T(tx`Power and thrust coefficients against the induction factor. Extracting power needs the air slowed, but slowing it too much diverts it around the rotor: the best compromise, \(a=1/3\), captures \(16/27\) of the wind’s power.`, tx`誘導係数に対するパワー係数と推力係数です。パワーを取り出すには空気を遅くする必要がありますが、遅くしすぎると空気はローターを避けて流れます。最良の折り合い \(a=1/3\) で、風のパワーの \(16/27\) を取り込みます。`));
      L.setText(st.cap3, T(tx`Wind speed along the axis of the stream tube. Half the slowing happens before the air reaches the rotor: \(u=U[1-a(1+x/\sqrt{x^2+R^2})].\)`, tx`流管の軸に沿った風速です。減速の半分は、空気がローターに達する前に起こります：\(u=U[1-a(1+x/\sqrt{x^2+R^2})]\)`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [0, 0.5], y: [0, 1.05], aspect: 0.62, maxH: 280, xlabel: T(tx`axial induction \(a\)`, tx`軸方向誘導係数 \(a\)`), ylabel: T('coefficient', '係数') });
      f.line(L.sample(0, 0.5, 200, (x) => [x, cp(x)]), { c: 'c1', w: 2.6 }); f.line(L.sample(0, 0.5, 200, (x) => [x, ct(x)]), { c: 'c2', w: 2.2 });
      f.hline(16 / 27, { c: 'c3', dash: '5 4' }); f.text(0.02, 16 / 27, T(tx`Betz limit \(16/27\)`, tx`ベッツの限界 \(16/27\)`), { small: true, anchor: 'start', dy: -7, c: 'c3' });
      f.handle(a, Cp, { c: 'hl', axis: 'x', bounds: [0, 0.5, 0, 1], label: T('induction factor', '誘導係数'), onDrag: (x) => ctx.set('a', clamp(Math.round(x * 100) / 100, 0, 0.5)) });
      const g = L.fig(st.g3, { x: [-4, 7], y: [0, 1.05], aspect: 0.62, maxH: 280, xlabel: T(tx`distance from the rotor \(x/R\)`, tx`ローターからの距離 \(x/R\)`), ylabel: tx`\(u/U\)` });
      g.line(L.sample(-4, 7, 200, (x) => [x, axialSpeed(x, a)]), { c: 'c1', w: 2.6 }); g.vline(0, { c: 'ink', dash: null, w: 3 });
      g.hline(1 - 2 * a, { c: 'muted', dash: '4 4' }); g.text(6.9, 1 - 2 * a, tx`\(1-2a\)`, { small: true, anchor: 'end', dy: -6 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: tx`\(C_P=4a(1-a)^2\)` }, { c: 'c2', label: tx`\(C_T=4a(1-a)\)` }, { c: 'c3', dash: true, label: T('Betz limit', 'ベッツの限界') }]);
      ctx.readout([
        { k: tx`\(C_P\), \(C_T\)`, v: tx`\(${fmt(Cp, 4)},\ ${fmt(Ct, 4)}\)`, tone: Math.abs(a - 1 / 3) < 0.006 ? 'good' : undefined },
        { k: T(tx`speed at the disc and far behind, \(U(1-a)\), \(U(1-2a)\)`, tx`円盤とはるか後ろでの速さ \(U(1-a)\)、\(U(1-2a)\)`), v: tx`\(${fmt(v.U * (1 - a), 3)},\ ${fmt(v.U * (1 - 2 * a), 3)}\ \mathrm{m/s}\)` },
        { k: T(tx`wake area ratio \((1-a)/(1-2a)\)`, tx`後流の面積比 \((1-a)/(1-2a)\)`), v: a < 0.5 ? fmt((1 - a) / (1 - 2 * a), 3) : '∞' },
        { k: T(tx`power \(\tfrac12\rho AU^3C_P\)`, tx`パワー \(\tfrac12\rho AU^3C_P\)`), v: tx`\(${fmt(P / 1e6, 4)}\ \mathrm{MW}\)`, tone: 'key' },
      ], (a > 0.4 ? T(tx`Above \(a\approx0.4\) the stream-tube theory no longer describes a real rotor: the wake turns turbulent and mixes with the air outside. `, tx`\(a\approx0.4\) を超えると、流管の理論は実際のローターに当てはまらなくなります。後流は乱れて、外の空気と混ざるからです。`) : '') + T('A turbine cannot stop the wind: the air must keep moving to leave the rotor. At most 59.3% of the kinetic energy flowing through the rotor area can be extracted by any turbine, however it is built.', '風車は風を止められません。空気はローターから出ていくために動き続けなければならないからです。どんな作り方をしても、ローターの面積を流れる運動エネルギーのうち取り出せるのは最大 59.3% です。'));
      const SC = 1.6, HZ = HUB * SC, UA = 0.42;   // display units per rotor radius; wind speed on screen, in R per second
      const narrow = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.85 : 0.5, maxH: 520, camera: [-7.2, -10.2, 6.4], target: [1.6, 0, 2.5], fov: 28,
        label: T('3D wind turbine with its stream tube and streaks of air. Drag to rotate.', '流管と空気の筋をもつ 3D の風車。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S = S; st.fk = null; st.lk = null;
          st.T = buildTurbine(S, { R: SC });
          st.tube = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: 120, nv: 72, c: '#7fb3d8', opacity: S.dark ? 0.13 : 0.12, rough: 0.25, coat: 0.5 });
          st.tube.castShadow = false;
          st.rings = S.lines([], { c: '#5d93bf', opacity: 0.55, w: 1.3 });
          // streaks: capsules along the flow on 20 stream lines of the tube wall and 10 at half its radius
          const TH = S.THREE, NL = 30, NP = 40;
          st.lines = L.seq(NL, (i) => (i < 20 ? { th: (i / 20) * TAU, f: 0.985 } : { th: ((i - 19.5) / 10) * TAU, f: 0.5 }));
          st.smoke = new TH.InstancedMesh(new TH.SphereGeometry(1, 8, 6), S.mat(new TH.Color(1, 1, 1), { rough: 0.55, coat: 0.15 }), NL * NP); st.smoke.frustumCulled = false; st.smoke.castShadow = false; S.add(st.smoke);
          const c1 = S.colour('c1'), pale = c1.clone().lerp(S.colour('plate'), 0.62), M4 = new TH.Matrix4(), Q = new TH.Quaternion(), ex = new TH.Vector3(1, 0, 0), dir = new TH.Vector3(), P = new TH.Vector3(), Z = new TH.Vector3(), col = new TH.Color();
          st.place = () => {
            const W = st.D, aa = st.a, x0 = st.T.hubPos[0]; let n = 0; const dT = W.T / NP;
            st.lines.forEach((ln, i) => {
              const off = ((i * 0.6180339887) % 1) * dT;
              for (let j = 0; j < NP; j++) {
                const t = (((st.clock * UA + off + j * dT) % W.T) + W.T) % W.T, x = W.at(t), uu = axialSpeed(x, aa), e = 0.02, r = tubeRadius(x, aa) * ln.f, r2 = tubeRadius(x + e, aa) * ln.f;
                const fade = Math.min(1, t / (0.35 * dT) , (W.T - t) / (0.35 * dT)), len = 0.085 * uu * fade, cy = Math.cos(ln.th), sz = Math.sin(ln.th);
                dir.set(e, (r2 - r) * cy, (r2 - r) * sz).normalize(); Q.setFromUnitVectors(ex, dir);
                M4.compose(P.set(x0 + x * SC, r * SC * cy, HZ + r * SC * sz), Q, Z.set(Math.max(1e-4, len * SC), 0.02 * Math.max(0.05, fade), 0.02 * Math.max(0.05, fade)));
                st.smoke.setMatrixAt(n, M4); st.smoke.setColorAt(n++, col.copy(c1).lerp(pale, clamp(1 - uu, 0, 1)));
              }
            });
            st.smoke.count = n; st.smoke.instanceMatrix.needsUpdate = true; st.smoke.instanceColor.needsUpdate = true;
          };
          st.ar = [0, 1, 2].map(() => S.arrow([0, 0, 0], [0.5, 0, 0], { c: 'ink', r: 0.024, noShadow: true }));
          st.al = [tx`\(U\)`, tx`\(U(1-a)\)`, tx`\(U(1-2a)\)`].map((q) => S.label(q, [0, 0, 0], { align: 'middle', to: [0, 0, 0] }));
          st.clock = 0;
          S.animate((dt) => {
            if (S.reduced()) return false;
            const d = Math.min(dt, 0.05); st.clock += d;
            st.T.rotor.rotation.x = (st.T.rotor.rotation.x + d * 7 * UA) % TAU;
            st.place(); return true;
          });
        },
        update(S) {
          const aa = v.a, hz = HZ, x0 = st.T.hubPos[0];
          st.a = aa; st.D = drift(aa, XA, XB, HUB - 0.03);
          const xe = st.D.end;
          st.tube.update((u, th) => { const xm = XA + (xe - XA) * u, rr = tubeRadius(xm, aa, 1) * SC; return [x0 + xm * SC, rr * Math.cos(th), hz + rr * Math.sin(th)]; });
          const ringSegs = []; for (const xm of [XA, -2, -1, 0, 1, 2, 3, 4, xe]) { if (xm > xe) continue; const rr = tubeRadius(xm, aa, 1) * SC; for (let k = 0; k < 96; k++) { const t1 = (k / 96) * TAU, t2 = ((k + 1) / 96) * TAU; ringSegs.push([[x0 + xm * SC, rr * Math.cos(t1), hz + rr * Math.sin(t1)], [x0 + xm * SC, rr * Math.cos(t2), hz + rr * Math.sin(t2)]]); } }
          st.rings.update(ringSegs);
          if (!st.fk) {   // framed for the Betz optimum; the tube then changes width inside a steady view
            st.fk = 1; const P = [[0.25, 0, 0], [-0.25, 0, 0], [0, -0.25, 0]]; for (const x of [XA, 0, 2, XB]) for (let j = 0; j < 16; j++) { const t = (j / 16) * TAU, r = tubeRadius(x, 1 / 3); P.push([x0 + x * SC, r * SC * Math.cos(t), hz + r * SC * Math.sin(t)]); } P.push([x0 + (XA - 0.3) * SC, -0.42 * SC, hz]);
            frame(S, P, narrow ? [-5.4, -11, 4.6] : [-5.6, -11, 3.6], narrow ? [-0.94, 0.94, -0.8, 0.72] : [-0.94, 0.94, -0.88, 0.76]);
          }
          // the wind speed as arrows to one scale: far ahead, at the disc, far behind; the last stands at the end of the drawn tube
          const at = [[XA - 0.3, 1], [0.14, 1 - aa], [Math.min(xe, XB) - 1.05, 1 - 2 * aa]], y = -0.42 * SC; S.camera.updateMatrixWorld();
          at.forEach(([x, q], i) => {
            const p = [x0 + x * SC, y, hz + 0.0 * SC], len = 1.5 * q; st.ar[i].set(p, [Math.max(1e-7, len), 0, 0]);
            const n = new S.THREE.Vector3(p[0] + len / 2, p[1], p[2]).project(S.camera); st.al[i].set(null).point([p[0] + len / 2, p[1], p[2]]);
            if (!st.lk || st.lk !== aa) st.al[i].set(spot(S, clamp(n.x + [0.0, 0.12, 0.05][i], -0.92, 0.92), narrow ? (i === 2 ? 0.7 : 0.84) : 0.88));
          });
          st.lk = aa;
          st.place();
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [XA, XB], y: [-3, 3], aspect: 0.4, maxH: 260, axes: false, grid: false });
          f2.area([...L.sample(XA, XB, 120, (x) => [x, tubeRadius(x, a)]), ...L.sample(XB, XA, 120, (x) => [x, -tubeRadius(x, a)])], { c: 'c1', fo: 0.2 });
          f2.seg([0, -1], [0, 1], { c: 'ink', w: 4 });
        },
      });
    },
  };

  /* ================= 2. blade element momentum: the real rotor ================= */
  const cpCache = {};
  function cpCurve(pitch) { const k = pitch.toFixed(2); return (cpCache[k] ||= L.sample(1.5, 13, 47, (l) => [l, Math.max(0, bem(l, pitch * DEG).cp)])); }
  D['bem-blade'] = {
    render(ctx, v) {
      const lam = v.lam, pitchR = v.pitch * DEG, Rb = bem(lam, pitchR), curve = cpCurve(v.pitch);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The blade, designed for tip-speed ratio 7, drawn to scale from the hub on the left to the tip, with stalled sections in orange (Betz-optimum chord, capped near the root). Below it: the section angle \(\beta\), and the angle of attack \(\alpha\) that each section sees at the current \(\lambda\) and pitch, from blade element momentum theory.`, tx`周速比 7 で設計したブレードを、左のハブから翼端まで実際の比率で描いています。失速した断面は橙色です（翼弦はベッツ最適の形で、根もとは上限で切っています）。その下は断面の角 \(\beta\) と、現在の \(\lambda\) とピッチで各断面が受ける迎角 \(\alpha\) で、翼素運動量理論で求めています。`));
      // the blade itself, to one scale, seen square to its flat side: each strip orange where the section is stalled
      const pf = L.fig(c1, { x: [0, 1.01], y: [-0.075, 0.075], equal: true, axes: false, grid: false, maxH: 90 });
      const n = Rb.ann.length, tp = (r) => (r > 0.965 ? Math.sqrt(Math.max(0, 1 - ((r - 0.965) / 0.035) ** 2)) : 1), le = (r) => 0.3 * chord(Math.max(r, 0.15)) * tp(r), te = (r) => -0.7 * chord(Math.max(r, 0.15)) * tp(r), edge = [...L.seq(80, (i) => 0.15 + 0.815 * i / 79), ...L.seq(16, (i) => 0.965 + 0.035 * Math.sin((i + 1) / 16 * PI / 2))];
      Rb.ann.forEach((q) => { const h = 0.425 / n, ra = q.r - h, rb = Math.min(q.r + h, 0.993), st = q.alpha / DEG > 12; pf.poly([[ra, le(ra)], [rb, le(rb)], [rb, te(rb)], [ra, te(ra)]], { c: st ? 'c2' : 'c1', fill: true, fo: st ? 0.6 : 0.22, w: 0, nostroke: true }); });
      const sm = (u) => u * u * (3 - 2 * u), root = L.seq(13, (i) => i / 12);
      const top = [...root.map((u) => [0.03 + 0.12 * u, 0.02 + (le(0.15) - 0.02) * sm(u)]), ...edge.map((r) => [r, le(r)])], bot = [...root.map((u) => [0.03 + 0.12 * u, -0.02 + (te(0.15) + 0.02) * sm(u)]), ...edge.map((r) => [r, te(r)])];
      pf.poly([...top, ...bot.reverse()], { c: 'ink', w: 1.6, fill: false, fo: 0 });
      pf.rect(0, -0.03, 0.03, 0.06, { c: 'muted', fo: 0.5, w: 1 });
      const f = L.fig(c1, { x: [0, 1.01], y: [-6, 32], aspect: 0.62, maxH: 280, xlabel: T(tx`radius \(r/R\)`, tx`半径 \(r/R\)`), ylabel: T('degrees', '度') });
      f.line(L.sample(0.15, 1, 100, (r) => [r, (twist(r) + pitchR) / DEG]), { c: 'c4', w: 2.2 });
      f.line(Rb.ann.map((q) => [q.r, q.alpha / DEG]), { c: 'c1', w: 2.6 });
      f.hline(12, { c: 'c2', dash: '4 4' }); f.text(0.99, 12, T('stall above 12°', '12° を超えると失速'), { small: true, anchor: 'end', dy: -6, c: 'c2' });
      L.h('p', 'lab-cap', c2, T(tx`Power coefficient against tip-speed ratio \(\lambda=\Omega R/U\) for this blade, with the Betz limit and Glauert’s ideal rotor (which includes the loss to wake rotation). Drag the gold point to change \(\lambda\).`, tx`このブレードの周速比 \(\lambda=\Omega R/U\) に対するパワー係数と、ベッツの限界、グラウアートの理想ローター（後流の回転による損失を含む）です。金色の点をドラッグして \(\lambda\) を変えてください。`));
      const g = L.fig(c2, { x: [1.5, 13], y: [0, 0.7], aspect: 0.86, maxH: 380, xlabel: T(tx`tip-speed ratio \(\lambda\)`, tx`周速比 \(\lambda\)`), ylabel: tx`\(C_P\)` });
      g.hline(16 / 27, { c: 'c3', dash: '5 4' });
      g.line(L.sample(1.5, 13, 60, (l) => [l, glauertCp(l)]), { c: 'c3', w: 1.8 });
      g.line(curve, { c: 'c1', w: 2.6 });
      g.handle(lam, Math.max(0, Rb.cp), { c: 'hl', axis: 'x', bounds: [1.5, 13, 0, 0.7], label: T('tip-speed ratio', '周速比'), onDrag: (x) => ctx.set('lam', clamp(Math.round(x * 10) / 10, 1.5, 13)) });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c2', label: T('stalled sections', '失速した断面') }, { c: 'c4', label: T(tx`section angle \(\beta\) (twist + pitch)`, tx`断面の角 \(\beta\)（ねじり + ピッチ）`) }, { c: 'c1', label: T(tx`angle of attack \(\alpha\); \(C_P(\lambda)\)`, tx`迎角 \(\alpha\)、\(C_P(\lambda)\)`) }, { c: 'c3', label: T(tx`Glauert ideal rotor; Betz \(16/27\) (dashed)`, tx`グラウアートの理想ローター、ベッツ \(16/27\)（破線）`) }]);
      const best = curve.reduce((m, p) => (p[1] > m[1] ? p : m), [0, 0]), P = 0.5 * RHO * PI * 60 ** 2 * v.U ** 3 * Math.max(0, Rb.cp);
      ctx.readout([
        { k: T(tx`\(C_P\) at this \(\lambda\) and pitch`, tx`この \(\lambda\) とピッチでの \(C_P\)`), v: fmt(Math.max(0, Rb.cp), 4), tone: 'key' },
        { k: T(tx`best \(C_P\) of this blade, at \(\lambda\)`, tx`このブレードの最良の \(C_P\)、そのときの \(\lambda\)`), v: T(tx`\(${fmt(best[1], 3)}\) at \(\lambda=${fmt(best[0], 3)}\)`, tx`\(${fmt(best[1], 3)}\)、\(\lambda=${fmt(best[0], 3)}\)`) },
        { k: T(tx`Glauert ideal \(C_{P,\max}(\lambda)\)`, tx`グラウアートの理想 \(C_{P,\max}(\lambda)\)`), v: fmt(glauertCp(lam), 4) },
        { k: T(tx`rotor speed and power for \(R=60\) m at \(U\)`, tx`\(U\) での \(R=60\) m のローターの回転数とパワー`), v: tx`\(${fmt((60 * lam * v.U) / (TAU * 60), 3)}\ \mathrm{rpm},\ ${fmt(P / 1e6, 3)}\ \mathrm{MW}\)` },
      ], T('Below the design λ the sections meet the air at too steep an angle and stall from the root outward; above it the angle falls and drag dominates. Pitching the blades to feather is how a turbine sheds power in a gale.', '設計の λ より低いと、断面は急すぎる角度で空気に当たり、根もとから外へ向かって失速します。高いと迎角が下がり、抗力が支配的になります。強風のときは、ブレードをフェザー側へピッチを変えてパワーを逃がします。').replace(/ λ /g, tx` \(\lambda\) `));
    },
  };

  /* ================= 3. tip-speed ratio and the helical wake (3D) ================= */
  D['tip-vortex-wake'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const lam = v.lam, a = 1 / 3, pitchLen = (TAU * (1 - a)) / lam;          // helix advance per turn, in rotor radii
      const rpm = (60 * lam * v.U) / (TAU * v.R);
      L.setText(st.cap1, T(tx`Each blade tip sheds a vortex that the wind carries downstream at about \(U(1-a)\) while the rotor turns, so the three vortices wind into helices. Their spacing along the wind is \(2\pi(1-a)R/(B\lambda)\): at high tip-speed ratio the helices pack tightly. The vortex of one blade is drawn in blue; the wake widens as the stream tube of experiment 1 does, for the Betz induction \(a=1/3\).`, tx`各ブレードの翼端は渦を放ち、ローターが回る間に風がそれを約 \(U(1-a)\) で下流へ運ぶので、三本の渦はらせんに巻きます。風の向きのらせんの間隔は \(2\pi(1-a)R/(B\lambda)\) で、周速比が高いとらせんは密に詰まります。1 枚のブレードの渦を青で示しています。後流はベッツの誘導 \(a=1/3\) で、実験 1 の流管と同じように広がります。`));
      L.setText(st.cap2, T(tx`Glauert’s ideal rotor: a rotor that turns slowly must exert more torque, and leaves more energy behind in the swirl of its wake, so the best \(C_P\) falls below \(16/27\) at low \(\lambda\).`, tx`グラウアートの理想ローターです。ゆっくり回るローターは大きなトルクを出さなければならず、後流の旋回により多くのエネルギーを残すので、\(\lambda\) が低いと最良の \(C_P\) は \(16/27\) を下回ります。`));
      L.setText(st.cap3, T(tx`Why big turbines turn slowly: at fixed \(\lambda\) and wind speed, the rotor speed falls as \(1/R\).`, tx`大きな風車がゆっくり回る理由：\(\lambda\) と風速が一定なら、回転数は \(1/R\) に比例して下がります。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const g = L.fig(st.g2, { x: [0.5, 12], y: [0, 0.7], aspect: 0.55, maxH: 240, xlabel: T(tx`tip-speed ratio \(\lambda\)`, tx`周速比 \(\lambda\)`), ylabel: tx`\(C_{P,\max}\)` });
      g.hline(16 / 27, { c: 'c3', dash: '5 4' }); g.line(L.sample(0.5, 12, 80, (l) => [l, glauertCp(l)]), { c: 'c1', w: 2.6 });
      g.handle(lam, glauertCp(lam), { c: 'hl', axis: 'x', bounds: [0.5, 12, 0, 0.7], label: T('tip-speed ratio', '周速比'), onDrag: (x) => ctx.set('lam', clamp(Math.round(x * 10) / 10, 0.5, 12)) });
      const h = L.fig(st.g3, { x: [5, 130], y: [0, 120], aspect: 0.55, maxH: 240, xlabel: T(tx`rotor radius \(R\) (m)`, tx`回転半径 \(R\)（m）`), ylabel: 'rpm' });
      h.line(L.sample(5, 130, 120, (R) => [R, Math.min(120, (60 * lam * v.U) / (TAU * R))]), { c: 'c2', w: 2.4 });
      h.dot(v.R, Math.min(120, rpm), { c: 'hl', r: 5.5 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T(tx`Glauert ideal \(C_{P,\max}(\lambda)\)`, tx`グラウアートの理想 \(C_{P,\max}(\lambda)\)`) }, { c: 'c3', dash: true, label: T(tx`Betz \(16/27\)`, tx`ベッツ \(16/27\)`) }, { c: 'c2', label: T(tx`rotor speed \(60\lambda U/2\pi R\)`, tx`回転数 \(60\lambda U/2\pi R\)`) }]);
      ctx.readout([
        { k: T(tx`helix spacing \(2\pi(1-a)/(B\lambda)\)`, tx`らせんの間隔 \(2\pi(1-a)/(B\lambda)\)`), v: tx`\(${fmt(pitchLen / 3, 3)}\,R\)` },
        { k: T(tx`Glauert \(C_{P,\max}\)`, tx`グラウアートの \(C_{P,\max}\)`), v: fmt(glauertCp(lam), 4), tone: 'key' },
        { k: T('rotor speed', '回転数'), v: tx`\(${fmt(rpm, 3)}\ \mathrm{rpm}\)` },
        { k: T('tip speed', '翼端の速さ'), v: tx`\(${fmt(lam * v.U, 3)}\ \mathrm{m/s}\)` },
      ], T('Tip speed is held near 80 to 90 m/s by noise and erosion of the leading edge, so a 120 m blade turns only about seven times a minute.', '翼端の速さは騒音と前縁の浸食のため 80 から 90 m/s 程度に抑えられるので、長さ 120 m のブレードは毎分約 7 回しか回りません。'));
      const SC = 1.6, HZ = HUB * SC, UA = 0.25;
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.9 : 0.78, maxH: 520, camera: [-6.2, -7.2, 5.0], target: [2.6, 0, 2.6], fov: 30,
        label: T('3D turbine with its helical tip vortices. Drag to rotate.', 'らせん状の翼端渦をもつ 3D の風車。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.fk = null; st.lamDrawn = null;
          st.T = buildTurbine(S, { R: SC });
          // the three vortices keep their shape and turn with the rotor, which is what carries the coils downstream
          const TH = S.THREE; st.wake = new TH.Group(); st.wake.position.set(...st.T.hubPos); S.add(st.wake);
          st.mk = (b, lamb) => {
            const LW = 4.1, turns = (lamb * LW) / ((2 / 3) * TAU), n = Math.round(clamp(turns * 56, 160, 760)), k = 8, pos = [], col = [], idx = [], nor = [];
            const c0 = b === 0 ? S.colour('c1').clone() : S.colour('#8fa1ae').clone(), th = (b * TAU) / 3, P = (s) => { const [y, z] = vortexAt(s, th, lamb); return new TH.Vector3(s * SC, y * SC, z * SC); };
            for (let i = 0; i <= n; i++) {
              const s = (i / n) * LW, p = P(s), t = P(s + 1e-3).sub(P(Math.max(0, s - 1e-3))).normalize(), e1 = new TH.Vector3(1, 0, 0).addScaledVector(t, -t.x).normalize(), e2 = t.clone().cross(e1);
              const r = 0.0085 + 0.0135 * Math.sqrt(s / LW), al = clamp((LW - s) / (0.62 * LW), 0, 1) ** 1.2;       // the core spreads as the square root of its age, and the coils fade out
              for (let j = 0; j < k; j++) { const g = (j / k) * TAU, d = e1.clone().multiplyScalar(Math.cos(g)).addScaledVector(e2, Math.sin(g)); pos.push(p.x + r * SC * d.x, p.y + r * SC * d.y, p.z + r * SC * d.z); nor.push(d.x, d.y, d.z); col.push(c0.r, c0.g, c0.b, al); }
            }
            for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const p = i * k + j, q = i * k + ((j + 1) % k); idx.push(p, p + k, q, q, p + k, q + k); }
            const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new TH.Float32BufferAttribute(col, 4)); geo.setIndex(idx);
            return geo;
          };
          st.vort = [0, 1, 2].map(() => { const m = S.mat('#ffffff', { vertexColors: true, rough: 0.6, coat: 0.1, side: TH.FrontSide }); m.transparent = true; m.depthWrite = true; const q = new TH.Mesh(new TH.BufferGeometry(), m); st.wake.add(q); return q; });
          st.sp = S.label('', [0, 0, 0], { align: 'middle', to: [0, 0, 0] });
          st.gap = S.lines([], { c: 'ink', opacity: 0.9, w: 2 });
          st.tv = S.label(T('tip vortex', '翼端渦'), [0, 0, 0], { small: true, align: 'middle', to: [0, 0, 0] });
          st.phase = 0;
          S.animate((dt) => { if (S.reduced()) return false; st.phase = (st.phase + Math.min(dt, 0.05) * st.lam * UA) % TAU; st.T.rotor.rotation.x = st.wake.rotation.x = st.phase; return true; });
        },
        update(S) {
          st.lam = lam;
          if (st.lamDrawn !== lam) { st.lamDrawn = lam; st.vort.forEach((m, b) => { m.geometry.dispose(); m.geometry = st.mk(b, lam); }); }
          const [x0, , hz] = st.T.hubPos;
          if (!st.fk) {
            st.fk = 1; const P = [[0.25, 0, 0], [-0.25, 0, 0]]; for (const x of [0, 1, 3.6]) for (let j = 0; j < 16; j++) { const t = (j / 16) * TAU, r = tubeRadius(x, 1 / 3); P.push([x0 + x * SC, r * SC * Math.cos(t), hz + r * SC * Math.sin(t)]); }
            frame(S, P, [-6.6, -9, 3.9], [-0.9, 0.93, -0.8, 0.7]);
          }
          // the spacing of neighboring coils along the wind, measured where they pass above the hub, two gaps behind the rotor or more
          const gap = pitchLen / 3, m0 = Math.max(1, Math.ceil(0.9 / gap)), sA = m0 * gap, sB = sA + gap, top = (s) => [x0 + s * SC, 0, hz + tubeRadius(s, 1 / 3) * SC];
          const show = sB < 3.4, zt = hz + tubeRadius(sB, 1 / 3) * SC + 0.16; st.gap.visible = show; st.sp.show(show);
          if (show) {
            st.gap.update([[[top(sA)[0], 0, zt], [top(sB)[0], 0, zt]], [top(sA), [top(sA)[0], 0, zt + 0.07]], [top(sB), [top(sB)[0], 0, zt + 0.07]]]);
            const c = [(top(sA)[0] + top(sB)[0]) / 2, 0, zt]; S.camera.updateMatrixWorld(); const q = new S.THREE.Vector3(...c).project(S.camera);
            st.sp.set(spot(S, clamp(q.x, -0.6, 0.6), 0.86), tx`\(${nm(gap, 2)}\,R\)`).point(c);
          }
          const [ty, tz] = vortexAt(0.35 * gap, TAU / 3, lam), tp = [x0 + 0.35 * gap * SC, ty * SC, hz + tz * SC]; void tp;
          st.tv.show(false);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f = L.fig(st.v3, { x: [0, 8], y: [-2, 2], aspect: 0.4, maxH: 260, axes: false, grid: false });
          for (let b = 0; b < 3; b++) f.line(L.sample(0, 7.5, 400, (s) => [s, Math.cos((s / pitchLen) * TAU + (b * TAU) / 3) * 1.1]), { c: 'c1', w: 1.4 });
        },
      });
    },
  };
})();
