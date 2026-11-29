'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, deg = (r) => r * 180 / PI, rad = (d) => d * PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const nf = (x, d = 2) => (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d);

  /* ================= models (no DOM) ================= */
  // the right circular cone of base radius r and perpendicular height h
  const slant = (r, h) => Math.hypot(r, h);
  const halfAngle = (r, h) => Math.atan2(r, h);                         // between the axis and a generator
  const sectorAngle = (r, h) => TAU * r / slant(r, h);                  // of the unrolled lateral surface
  const baseArea = (r) => PI * r * r;
  const lateral = (r, h) => PI * r * slant(r, h);
  const totalArea = (r, h) => baseArea(r) + lateral(r, h);
  const volume = (r, h) => PI * r * r * h / 3;
  const sectorArea = (l, theta) => 0.5 * l * l * theta;
  // the same two quantities as integrals, by the midpoint rule
  const lateralIntegral = (r, h, n = 4000) => { const l = slant(r, h); let a = 0; for (let i = 0; i < n; i++) { const s = (i + 0.5) * l / n; a += TAU * (r * s / l) * (l / n); } return a; };
  const sliceRadius = (r, h, z) => r * (1 - z / h);
  const sliceArea = (r, h, z) => PI * sliceRadius(r, h, z) ** 2;
  const volumeIntegral = (r, h, n = 4000) => { let v = 0; for (let i = 0; i < n; i++) v += sliceArea(r, h, (i + 0.5) * h / n) * (h / n); return v; };
  // n discs of thickness h/n: 'upper' takes each radius at the bottom of its slab (outside the cone),
  // 'lower' at the top (inside it), 'mid' halfway
  const discSum = (r, h, n, kind = 'upper') => { const o = kind === 'upper' ? 0 : kind === 'lower' ? 1 : 0.5; let v = 0; for (let k = 0; k < n; k++) v += sliceArea(r, h, (k + o) * h / n) * (h / n); return v; };
  const discSumClosed = (r, h, n, kind = 'upper') => PI * r * r * h * (kind === 'upper' ? (n + 1) * (2 * n + 1) / (6 * n * n) : kind === 'lower' ? (n - 1) * (2 * n - 1) / (6 * n * n) : (4 * n * n - 1) / (12 * n * n));
  // frustum with radii R (bottom), rt (top) and height hh
  const frustum = (R, rt, hh) => PI * hh * (R * R + R * rt + rt * rt) / 3;
  const frustumLateral = (R, rt, hh) => PI * (R + rt) * Math.hypot(R - rt, hh);
  // a plane parallel to the base at height z cuts a similar cone off the top, scale k = 1 - z/H
  const cutCone = (R, H, z) => { const k = 1 - z / H; return { k, rt: R * k, top: volume(R * k, H * k), frustum: frustum(R, R * k, z), topLateral: lateral(R * k, H * k), frustumLateral: frustumLateral(R, R * k, z) }; };
  // three funnel-fuls into the cylinder: p in [0, 3] cone volumes poured. The funnel is the cone apex down, so the
  // water left in it is a similar cone and its depth goes as the cube root of the volume left.
  const pourState = (R, H, p) => {
    p = clamp(p, 0, 3);
    const done = p >= 3 - 1e-12, whole = Math.floor(p + 1e-12), fr = done ? 1 : p - whole, left = done ? 0 : 1 - fr;
    return { index: done ? 3 : whole + 1, left, depth: H * Math.cbrt(left), level: H * p / 3, pouring: !done && fr > 1e-9 };
  };

  /* The lateral surface between the cone and its net. Material coordinates (s, a): distance s from the apex and angle a
     in the flat sector, -theta/2..theta/2, a = 0 on the hinge generator. Every stage is a piece of a right circular cone
     of half-angle beta, placed by a rigid motion, so every stage is isometric to the flat sector.
     Stage 1 (u <= UA): the closed cone tips over about the tangent to its rim at the hinge until it lies on a generator.
     Stage 2: lying on that generator, the cone opens, beta from beta0 to 90 degrees, and the paper comes to rest flat. */
  const UA = 0.3;
  const stage = (r, h, u) => {
    const l = slant(r, h), b0 = Math.asin(r / l);
    u = clamp(u, 0, 1);
    if (u <= UA) return { l, b0, theta: TAU * r / l, beta: b0, rho: (u / UA) * (b0 + PI / 2) };
    const beta = b0 + (u - UA) / (1 - UA) * (PI / 2 - b0);
    return { l, b0, theta: TAU * r / l, beta, rho: beta + PI / 2 };
  };
  const rot = (xe, z, rho) => [xe * Math.cos(rho) + z * Math.sin(rho), -xe * Math.sin(rho) + z * Math.cos(rho)];
  const netPoint = (r, h, u, s, a, g = stage(r, h, u)) => {
    const m = Math.sin(g.beta), cb = Math.cos(g.beta), phi = a / m;
    const [xe, z] = rot(-m * g.l + s * m * Math.cos(phi), (g.l - s) * cb, g.rho);
    return [r + xe, s * m * Math.sin(phi), z];
  };
  const netNormal = (r, h, u, s, a, g = stage(r, h, u)) => {       // outward unit normal of the closed cone, carried along
    const m = Math.sin(g.beta), cb = Math.cos(g.beta), phi = a / m;
    const [ne, nz] = rot(cb * Math.cos(phi), m, g.rho);
    return [ne, cb * Math.sin(phi), nz];
  };

  // a cone rolled from a sector of radius l and angle theta
  const sectorCone = (l, theta) => { const r = l * theta / TAU, h = Math.sqrt(Math.max(0, l * l - r * r)); return { r, h, V: volume(r, h) }; };
  const sectorVolume = (l, theta) => sectorCone(l, theta).V;
  const THETA_OPT = TAU * Math.sqrt(2 / 3);
  const twoConeVolume = (l, theta) => sectorVolume(l, theta) + sectorVolume(l, TAU - theta);
  const argmax = (f, a, b, it = 200) => { const g = (Math.sqrt(5) - 1) / 2; let c = b - g * (b - a), d = a + g * (b - a); for (let i = 0; i < it; i++) { if (f(c) > f(d)) { b = d; d = c; c = b - g * (b - a); } else { a = c; c = d; d = a + g * (b - a); } } return (a + b) / 2; };
  // the cone of height hc inscribed in a sphere of radius Rs (apex and base circle on the sphere)
  const inscribedCone = (Rs, hc) => { const r = Math.sqrt(Math.max(0, hc * (2 * Rs - hc))); return { r, V: volume(r, hc) }; };

  /* geodesics: the cone of half-angle alpha with generators of length Lg, apex up, base on z = 0 */
  const wrap = (x) => { x = (x + PI) % TAU; if (x < 0) x += TAU; return x - PI; };
  const conePoint = (alpha, Lg, s, phi, off = 0) => {
    const sa = Math.sin(alpha), ca = Math.cos(alpha), rho = s * sa + off * ca;
    return [rho * Math.cos(phi), rho * Math.sin(phi), Lg * ca - s * ca + off * sa];
  };
  const geoLength = (alpha, sA, phiA, sB, phiB) => { const da = Math.sin(alpha) * Math.abs(wrap(phiB - phiA)); return Math.sqrt(Math.max(0, sA * sA + sB * sB - 2 * sA * sB * Math.cos(da))); };
  // the straight segment of the net, carried back to the cone: a list of [s, phi]
  const geoPath = (alpha, sA, phiA, sB, phiB, n = 96) => {
    const m = Math.sin(alpha), d = wrap(phiB - phiA), da = m * d, bx = sB * Math.cos(da), by = sB * Math.sin(da), out = [];
    for (let i = 0; i <= n; i++) { const t = i / n, x = sA + (bx - sA) * t, y = by * t; out.push([Math.hypot(x, y), phiA + Math.atan2(y, x) / m]); }
    return out;
  };
  // the guess: change s and phi at constant rates
  const naivePath = (sA, phiA, sB, phiB, n = 96) => { const d = wrap(phiB - phiA), out = []; for (let i = 0; i <= n; i++) { const t = i / n; out.push([sA + (sB - sA) * t, phiA + d * t]); } return out; };
  const pathLength = (alpha, Lg, path) => { let len = 0, q = null; for (const [s, phi] of path) { const p = conePoint(alpha, Lg, s, phi); if (q) len += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); q = p; } return len; };
  // a loop round the cone through a knot at distance s from the apex: straight on the net when the net is narrower than 180 degrees
  const lasso = (alpha, s) => { const theta = TAU * Math.sin(alpha), holds = theta < PI - 1e-9; return { theta, holds, length: holds ? 2 * s * Math.sin(theta / 2) : 2 * s, closest: holds ? s * Math.cos(theta / 2) : 0 }; };
  const lassoPath = (alpha, s, phiP, n = 120) => {
    const m = Math.sin(alpha), th = TAU * m, out = [];
    for (let i = 0; i <= n; i++) { const t = i / n, x = s * Math.cos(th / 2), y = s * Math.sin(th / 2) * (2 * t - 1); out.push([Math.hypot(x, y), phiP + PI + Math.atan2(y, x) / m]); }
    return out;
  };
  // where a ray from o along d first meets the cone surface, as [s, phi], or null
  const rayCone = (alpha, Lg, o, d) => {
    const hh = Lg * Math.cos(alpha), k2 = Math.tan(alpha) ** 2, wz = o[2] - hh;
    const A = d[0] * d[0] + d[1] * d[1] - k2 * d[2] * d[2], B = 2 * (o[0] * d[0] + o[1] * d[1] - k2 * wz * d[2]), C = o[0] * o[0] + o[1] * o[1] - k2 * wz * wz;
    const disc = B * B - 4 * A * C; if (disc < 0 || Math.abs(A) < 1e-12) return null;
    const ts = [(-B - Math.sqrt(disc)) / (2 * A), (-B + Math.sqrt(disc)) / (2 * A)].filter((t) => t > 0).sort((a, b) => a - b);
    for (const t of ts) { const z = o[2] + t * d[2]; if (z >= 0 && z <= hh) return [(hh - z) / Math.cos(alpha), Math.atan2(o[1] + t * d[1], o[0] + t * d[0])]; }
    return null;
  };

  const M = { slant, halfAngle, sectorAngle, baseArea, lateral, totalArea, volume, sectorArea, lateralIntegral, sliceRadius, sliceArea, volumeIntegral, discSum, discSumClosed, frustum, frustumLateral, cutCone, pourState, UA, stage, netPoint, netNormal, sectorCone, sectorVolume, THETA_OPT, twoConeVolume, argmax, inscribedCone, wrap, conePoint, geoLength, geoPath, naivePath, pathLength, lasso, lassoPath, rayCone };
  (window.LabModels = window.LabModels || {})['cone-dimensions'] = M;

  /* ================= shared layout and 3D helpers ================= */
  function frame(ctx, caps) {
    const st = ctx.state;
    st.ctx = ctx;
    if (st.frame && st.frame.isConnected) return st;
    st.anim?.stop(); st.anim = null;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    const row = L.h('div', 'lab-row is-wide', st.frame);
    st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
    st.cap1 = L.h('p', 'lab-cap', st.c1); L.setText(st.cap1, caps[0]);
    st.v3 = L.h('div', '', st.c1);
    st.cap2 = L.h('p', 'lab-cap', st.c2); L.setText(st.cap2, caps[1]);
    st.g2 = L.h('div', '', st.c2);
    st.bar = L.h('div', '', st.frame);
    st.leg = L.h('div', '', st.frame);
    return st;
  }
  const phone = (ctx) => ctx.host.clientWidth < 520;

  // rods, arrowheads and engineering dimension lines built from unit meshes, so moving them never rebuilds geometry
  function kit3(S) {
    const TH = S.THREE, Yv = new TH.Vector3(0, 1, 0), v3 = (p) => new TH.Vector3(p[0], p[1], p[2]);
    const cyl = new TH.CylinderGeometry(1, 1, 1, 20, 1), con = new TH.ConeGeometry(1, 1, 24, 1);
    const mk = (geo, mat, parent, o = {}) => { const m = new TH.Mesh(geo, mat); m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; parent?.add(m); return m; };
    const rod = (mat, parent, r0 = 0.03, o) => {
      const m = mk(cyl, mat, parent, o);
      m.set = (a, b, r = r0) => { const A = v3(a), d = v3(b).sub(A), len = d.length(); if (len < 1e-6) { m.visible = false; return m; } m.visible = true; m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Yv, d.normalize()); m.scale.set(r, len, r); return m; };
      return m;
    };
    const head = (mat, parent) => {
      const m = mk(con, mat, parent, { cast: false });
      m.set = (tip, dir, len, r) => { const d = v3(dir).normalize(); m.position.copy(v3(tip)).addScaledVector(d, -len / 2); m.quaternion.setFromUnitVectors(Yv, d); m.scale.set(r, len, r); return m; };
      return m;
    };
    /* a dimension as on a drawing: two extension lines that start clear of the part and run just past the
       dimension line, the dimension line with an arrowhead at each end, and its figure */
    const dim = (parent, mat, o = {}) => {
      const g = new TH.Group(); parent.add(g);
      const e1 = rod(mat, g, 0.014, { cast: false }), e2 = rod(mat, g, 0.014, { cast: false }), ln = rod(mat, g, 0.018, { cast: false }), h1 = head(mat, g), h2 = head(mat, g);
      const lab = S.label('', [0, 0, 0], { align: o.align ?? 'middle', dy: o.dy ?? -4, dx: o.dx ?? 0 });
      const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
      return {
        g,
        // P1, P2: the points measured; Q1, Q2: the ends of the dimension line, Q - P the same vector at both ends
        set(P1, P2, Q1, Q2, text, sc = 1, lift = [0, 0, 0]) {
          const off = [Q1[0] - P1[0], Q1[1] - P1[1], Q1[2] - P1[2]], ol = Math.hypot(...off) || 1, ou = off.map((x) => x / ol);
          const d = [Q2[0] - Q1[0], Q2[1] - Q1[1], Q2[2] - Q1[2]], dl = Math.hypot(...d) || 1, du = d.map((x) => x / dl);
          const gap = Math.min(0.12 * sc, ol * 0.3), over = 0.14 * sc, hl = Math.min(0.26 * sc, dl * 0.3), hr = hl * 0.3;
          e1.set(add(P1, ou, gap), add(Q1, ou, over), 0.014 * sc); e2.set(add(P2, ou, gap), add(Q2, ou, over), 0.014 * sc);
          ln.set(add(Q1, du, hl * 0.9), add(Q2, du, -hl * 0.9), 0.018 * sc);
          h1.set(Q1, du.map((x) => -x), hl, hr); h2.set(Q2, du, hl, hr);
          lab.set([(Q1[0] + Q2[0]) / 2 + lift[0], (Q1[1] + Q2[1]) / 2 + lift[1], (Q1[2] + Q2[2]) / 2 + lift[2]], text);
        },
        show(on) { g.visible = !!on; lab.show(!!on); },
      };
    };
    return { TH, v3, mk, rod, head, dim };
  }
  // keep the framing in step with the controls until the reader turns the view by hand
  function follow(S, st, pos, tgt) {
    const P = S.camera.position;
    if (!st.camLast || P.distanceTo(st.camLast) < 1e-3 * (1 + P.length())) { S.look(pos, tgt, true); st.camLast = S.camera.position.clone(); }
  }
  const camAt = (tgt, dist, elev, az) => [tgt[0] + dist * Math.cos(elev) * Math.cos(az), tgt[1] + dist * Math.cos(elev) * Math.sin(az), tgt[2] + dist * Math.sin(elev)];
  // a 2D dimension in the same style
  function dim2(f, P1, P2, Q1, Q2, text, o = {}) {
    const c = o.c || 'ink';
    const ext = (P, Q) => { const d = [Q[0] - P[0], Q[1] - P[1]], l = Math.hypot(d[0], d[1]) || 1, e = (o.over ?? 0.12); f.seg([P[0] + d[0] / l * (o.gap ?? 0.1), P[1] + d[1] / l * (o.gap ?? 0.1)], [Q[0] + d[0] / l * e, Q[1] + d[1] / l * e], { c, w: 1, op: 0.8 }); };
    ext(P1, Q1); ext(P2, Q2);
    const mid = [(Q1[0] + Q2[0]) / 2, (Q1[1] + Q2[1]) / 2];
    f.arrow(mid, Q1, { c, w: 1.3 }); f.arrow(mid, Q2, { c, w: 1.3 });
    f.text(mid[0], mid[1], text, { dx: o.dx ?? 0, dy: o.dy ?? -8, anchor: o.anchor ?? 'middle', c });
  }

  /* ================= 1. the cone and its net ================= */
  const TF = 0.03;                                  // thickness of the sheet
  const NU = 192, NV = 2;
  function filmIndex() {
    const idx = [], NO = (NU + 1) * (NV + 1);
    const o = (i, j) => i * (NV + 1) + j, n = (i, j) => NO + i * (NV + 1) + j;
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
      idx.push(o(i, j), o(i, j + 1), o(i + 1, j), o(i + 1, j), o(i, j + 1), o(i + 1, j + 1));
      idx.push(n(i, j), n(i + 1, j), n(i, j + 1), n(i + 1, j), n(i + 1, j + 1), n(i, j + 1));
    }
    const R0 = 2 * NO, R1 = R0 + NU + 1, A0 = R1 + NU + 1, A1 = A0 + NV + 1, B0 = A1 + NV + 1, B1 = B0 + NV + 1;
    for (let i = 0; i < NU; i++) idx.push(R0 + i, R1 + i, R0 + i + 1, R0 + i + 1, R1 + i, R1 + i + 1);
    for (let j = 0; j < NV; j++) { idx.push(A0 + j, A0 + j + 1, A1 + j, A1 + j, A0 + j + 1, A1 + j + 1); idx.push(B0 + j, B1 + j, B0 + j + 1, B1 + j, B1 + j + 1, B0 + j + 1); }
    return { idx, count: B1 + NV + 1, NO, R0, R1, A0, A1, B0, B1 };
  }
  function filmFill(pos, nor, top, r, h, u) {
    const g = stage(r, h, u);
    const put = (k, p, n, sg = 1) => { pos[3 * k] = p[0]; pos[3 * k + 1] = p[1]; pos[3 * k + 2] = p[2]; nor[3 * k] = sg * n[0]; nor[3 * k + 1] = sg * n[1]; nor[3 * k + 2] = sg * n[2]; };
    for (let i = 0; i <= NU; i++) {
      const a = (-0.5 + i / NU) * g.theta;
      const a0 = netPoint(r, h, u, 0, a, g), a1 = netPoint(r, h, u, g.l, a, g), gen = [(a1[0] - a0[0]) / g.l, (a1[1] - a0[1]) / g.l, (a1[2] - a0[2]) / g.l];   // along the generator
      for (let j = 0; j <= NV; j++) {
        const s = g.l * j / NV, p = netPoint(r, h, u, s, a, g), nn = netNormal(r, h, u, s, a, g), q = [p[0] - TF * nn[0], p[1] - TF * nn[1], p[2] - TF * nn[2]];
        const k = i * (NV + 1) + j;
        put(k, p, nn); put(top.NO + k, q, nn, -1);
        if (j === NV) { put(top.R0 + i, p, gen); put(top.R1 + i, q, gen); }
        if (i === 0 || i === NU) {
          const tn = [gen[1] * nn[2] - gen[2] * nn[1], gen[2] * nn[0] - gen[0] * nn[2], gen[0] * nn[1] - gen[1] * nn[0]], sg = i === 0 ? 1 : -1;   // across the cut edge
          if (i === 0) { put(top.A0 + j, p, tn, sg); put(top.A1 + j, q, tn, sg); } else { put(top.B0 + j, p, tn, sg); put(top.B1 + j, q, tn, sg); }
        }
      }
    }
    return g;
  }
  // the net drawn flat: the sector as a share r/l of the disc of radius l, with the base circle touching its arc
  function drawNet(host, r, h) {
    const l = slant(r, h), th = sectorAngle(r, h), pad = 0.2 * l + 0.3;
    const f = L.fig(host, { x: [-l - pad, l + pad], y: [-l - 2 * r - pad, l + pad], equal: true, axes: false, maxH: 400 });
    f.line(L.sample(0, TAU, 160, (a) => [l * Math.cos(a), l * Math.sin(a)]), { c: 'muted', dash: '4 4', w: 1.2 });
    const arc = L.sample(-th / 2, th / 2, 160, (a) => [l * Math.sin(a), -l * Math.cos(a)]);
    f.poly([[0, 0], ...arc], { c: 'c1', fill: true, fo: 0.2, w: 1.8 });
    f.line(arc, { c: 'c2', w: 3.2 });
    f.poly(L.sample(0, TAU, 120, (a) => [r * Math.cos(a), -l - r + r * Math.sin(a)]), { c: 'c2', fill: 'c3', fo: 0.2, w: 3.2 });
    const e = [l * Math.sin(th / 2), -l * Math.cos(th / 2)];
    f.seg([0, 0], e, { c: 'c3', w: 3 });
    f.text(e[0] * 0.55, e[1] * 0.55, tx`\(l\)`, { dx: 14 * Math.cos(th / 2), dy: -14 * Math.sin(th / 2) + 5, c: 'c3' });
    const ra = Math.min(0.3 * l, 1.4);
    f.line(L.sample(-th / 2, th / 2, 60, (a) => [ra * Math.sin(a), -ra * Math.cos(a)]), { c: 'ink', w: 1.2 });
    if (th < 1.5) f.text(-0.5 * l * Math.tan(th / 2), -0.5 * l, tx`\(\theta=${nf(deg(th), 1)}^\circ\)`, { anchor: 'end', dx: -8, dy: 4 }); else f.text(0, -Math.max(0.55 * l, ra + 0.5), tx`\(\theta=${nf(deg(th), 1)}^\circ\)`, { dy: 4 });
    { const a = Math.min(th / 2, 1.25) * 0.72; f.text(l * Math.sin(a), -l * Math.cos(a), tx`\(2\pi r\)`, { dx: 20 * Math.sin(a) + 6, dy: 16 * Math.cos(a) + 4, c: 'c2' }); }
    f.seg([0, -l - r], [r, -l - r], { c: 'c2', w: 2 });
    f.dot(0, -l - r, { c: 'ink', r: 2.5 });
    if (r / l < 0.34) f.text(r, -l - r, tx`\(\pi r^2\)`, { anchor: 'start', dx: 9, dy: 5 });
    else { f.text(r / 2, -l - r, tx`\(r\)`, { dy: -6, c: 'c2' }); f.text(0, -l - r, tx`\(\pi r^2\)`, { dy: 22 }); }
    f.text(0, l, T(tx`whole disc \(\pi l^2\)`, tx`円全体 \(\pi l^2\)`), { small: true, c: 'muted', dy: -6 });
    return f;
  }
  // every cone rolled from a sector lies on one curve: V / l^3 against the sector angle
  function drawSectorCurve(host, r, h) {
    const l = slant(r, h), th = sectorAngle(r, h);
    const f = L.fig(host, { x: [0, 360], y: [0, 0.56], aspect: 0.52, minH: 200, maxH: 250, xlabel: T(tx`sector angle \(\theta\) (°)`, tx`扇形の中心角 \(\theta\)（°）`), ylabel: tx`\(V/l^3\)`, ticksX: [0, 90, 180, 270, 360].map((x) => [x, String(x)]), ticksY: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map((y) => [y, String(y)]) });
    f.line(L.sample(0, 360, 240, (d) => twoConeVolume(1, rad(d))), { c: 'c4', w: 1.8, dash: '5 4' });
    f.line(L.sample(0, 360, 240, (d) => sectorVolume(1, rad(d))), { c: 'c1', w: 2.6 });
    f.vline(deg(THETA_OPT), { c: 'c2' });
    f.text(deg(THETA_OPT), 0.05, tx`\(293.9^\circ\)`, { anchor: 'end', dx: -5, c: 'c2', small: true });
    f.dot(deg(THETA_OPT), sectorVolume(1, THETA_OPT), { c: 'c2', r: 4, hollow: true });
    f.dot(deg(th), volume(r, h) / l ** 3, { c: 'hl', r: 6 });
    return f;
  }
  // the axial section, with both handles: the 2D stand-in for the scene
  function drawSection(host, ctx, r, h) {
    const l = slant(r, h);
    const f = L.fig(host, { x: [-5.6, 5.6], y: [-1.5, 8.9], equal: true, axes: false, maxH: 500 });
    f.poly([[-r, 0], [r, 0], [0, h]], { c: 'c1', fill: true, fo: 0.14, w: 2 });
    f.poly([[0, 0], [r, 0], [0, h]], { c: 'c3', fill: 'hl', fo: 0.16, w: 0.5 });
    f.seg([0, 0], [0, h], { c: 'hl', w: 3 }); f.seg([0, 0], [r, 0], { c: 'c2', w: 3 }); f.seg([0, h], [r, 0], { c: 'c3', w: 3 });
    f.line([[0.3, 0], [0.3, 0.3], [0, 0.3]], { c: 'ink', w: 1 });
    dim2(f, [0, h], [-r, 0], [-r - 0.7, h], [-r - 0.7, 0], tx`\(h=${nf(h, 1)}\)`, { dx: -6, dy: 4, anchor: 'end' });
    dim2(f, [0, 0], [r, 0], [0, -0.75], [r, -0.75], tx`\(r=${nf(r, 1)}\)`, { dy: 18 });
    const n = [h / l, r / l];
    dim2(f, [0, h], [r, 0], [n[0] * 0.7, h + n[1] * 0.7], [r + n[0] * 0.7, n[1] * 0.7], tx`\(l=${nf(l)}\)`, { dx: 8, dy: -4, anchor: 'start' });
    f.handle(0, h, { c: 'hl', label: T('apex: height', '頂点：高さ'), axis: 'y', bounds: [0, 0, 1, 8], onDrag: (x, y) => ctx.set('h', y) });
    f.handle(r, 0, { c: 'c2', label: T('rim: radius', '底面の縁：半径'), axis: 'x', bounds: [1, 4, 0, 0], onDrag: (x) => ctx.set('r', x) });
    return f;
  }

  D['cone-net'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx, [
        T(tx`A cone of clear film standing on a card disc. Drag the gold point to change the height \(h\) and the orange point to change the radius \(r\); the right triangle \(r\), \(h\), \(l\) is inside. Then unroll: the cone tips onto one generator and opens flat without stretching.`, tx`厚紙の円板の上に立つ、透明フィルムの円錐です。金色の点で高さ \(h\) を、橙の点で半径 \(r\) を変えられます。中には直角三角形 \(r\)、\(h\)、\(l\) があります。次に開いてみてください。円錐は一本の母線の上に倒れ、伸び縮みせずに平らに開きます。`),
        T(tx`The net. The curved surface is a sector of radius \(l\) whose arc is the base circumference \(2\pi r\), so it is the share \(r/l\) of the whole disc: \(\tfrac{r}{l}\cdot\pi l^2=\pi r l\).`, tx`展開図です。側面は半径 \(l\) の扇形で、弧の長さは底面の円周 \(2\pi r\) です。したがって円全体の \(r/l\) にあたり、面積は \(\tfrac{r}{l}\cdot\pi l^2=\pi r l\) です。`),
      ]);
      const r = v.r ?? 3, h = v.h ?? 4, u = v.u ?? 0;
      const l = slant(r, h), th = sectorAngle(r, h);
      const draw2d = () => {
        st.g2.replaceChildren(); st.leg.replaceChildren();
        drawNet(st.g2, r, h);
        L.setText(L.h('p', 'lab-cap', st.g2), T(tx`Every cone rolled from a sector of a disc of radius \(l\) lies on the blue curve. The gold point is this cone.`, tx`半径 \(l\) の円板から切った扇形を丸めた円錐は、すべて青い曲線の上にあります。金色の点がこの円錐です。`));
        drawSectorCurve(st.g2, r, h);
        L.legend(st.leg, [
          { c: 'c1', label: T(tx`curved surface, \(\pi r l\)`, tx`側面 \(\pi r l\)`) }, { c: 'c2', label: T(tx`rim and base edge, both \(2\pi r\)`, tx`縁と底面の周、どちらも \(2\pi r\)`) }, { c: 'c3', label: T(tx`slant height \(l\)`, tx`母線 \(l\)`) },
          { c: 'c4', dash: true, label: T('volume with the offcut rolled into a second cone', '切れ端も円錐にしたときの体積の和') }, { kind: 'dot', c: 'hl', label: T('this cone', 'この円錐') },
        ]);
        ctx.readout([
          { k: tx`\(r\)`, v: fmt(r, 2) }, { k: tx`\(h\)`, v: fmt(h, 2) }, { k: tx`\(l=\sqrt{r^2+h^2}\)`, v: fmt(l, 3), tone: 'key' },
          { k: T('half-angle at the apex', '頂点の半頂角'), v: fmt(deg(halfAngle(r, h)), 1) + '°' },
          { k: tx`\(\theta=360^\circ\cdot r/l\)`, v: fmt(deg(th), 1) + '°', tone: 'key' },
          { k: T(tx`base \(\pi r^2\)`, tx`底面積 \(\pi r^2\)`), v: fmt(baseArea(r), 2) }, { k: T(tx`curved \(\pi r l\)`, tx`側面積 \(\pi r l\)`), v: fmt(lateral(r, h), 2), tone: 'key' },
          { k: T('total area', '表面積'), v: fmt(totalArea(r, h), 2) }, { k: T(tx`volume \(\tfrac13\pi r^2 h\)`, tx`体積 \(\tfrac13\pi r^2 h\)`), v: fmt(volume(r, h), 2), tone: 'key' },
        ], u <= 0 ? T('Closed. The slant height is the hypotenuse of the triangle inside the cone, so it is always longer than the height.', '閉じた状態です。母線は円錐の中の直角三角形の斜辺なので、いつも高さより長くなります。')
          : u < UA ? T('Tipping over about the tangent to the rim. Nothing has changed shape yet: this is a rigid motion.', '底面の縁の接線を軸に倒れているところです。まだ形は何も変わっていません。剛体の運動です。')
            : u < 1 ? T('Opening. Each stage is a piece of a wider cone with the same generators, so no length on the sheet changes.', '開いているところです。どの段階も、同じ母線をもつ、より開いた円錐の一部なので、シート上の長さは何も変わりません。')
              : T('Flat. The rim has become the arc of the sector and still measures the circumference of the base it touches.', '平らになりました。縁は扇形の弧になり、接している底面の円周と同じ長さのままです。'));
      };
      if (!st.anim) {
        st.anim = L.animator(st.bar, (dt, t) => {
          if (dt === 0) return;
          const uu = Math.min(1, t / 8);
          st.ctx.set('u', uu);
          if (uu >= 1) return false;
        }, { initialT: 0, autoplay: false, playLabel: T('Unroll the cone', '円錐を開く') });
      }
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 1 : 0.96, maxH: 640, camera: [3, -19, 7], target: [0, 0, 2], fov: 30,
        init(S) {
          st.flat = false; st.S = S; st.camLast = null; S._floorZ = -0.035;
          const K = kit3(S), TH = S.THREE, g = new TH.Group();
          st.top = filmIndex();
          const geo = new TH.BufferGeometry();
          st.pos = new Float32Array(st.top.count * 3); st.nor = new Float32Array(st.top.count * 3);
          geo.setIndex(st.top.idx); geo.setAttribute('position', new TH.BufferAttribute(st.pos, 3)); geo.setAttribute('normal', new TH.BufferAttribute(st.nor, 3));
          st.film = new TH.Mesh(geo, S.mat('c1', { glass: true, thickness: 0.05, ior: 1.49, rough: 0.05, opacity: 0.3 }));
          st.film.frustumCulled = false; g.add(st.film);
          const card = S.mat('#fbf8f0', { rough: 0.85, coat: 0.05 });
          st.disc = K.mk(new TH.CylinderGeometry(1, 1, 1, 144).rotateX(PI / 2).translate(0, 0, 0.5), card, g);
          const ink = S.mat('ink', { rough: 0.6, coat: 0.1 });
          st.rim = S.tube([[0, 0, 0], [0, 0, 1]], { r: 0.04, c: 'c2', add: false, radial: 8 }); g.add(st.rim);
          st.edge = S.tube([[0, 0, 0], [0, 0, 1]], { r: 0.04, c: 'c2', add: false, radial: 8, closed: true }); g.add(st.edge);
          st.seamA = K.rod(ink, g, 0.03); st.seamB = K.rod(ink, g, 0.03);
          st.rodL = K.rod(S.mat('c3', { rough: 0.4 }), g, 0.045);
          st.tri = new TH.Group(); g.add(st.tri);
          st.rodH = K.rod(S.mat('hl', { rough: 0.4 }), st.tri, 0.045); st.rodR = K.rod(S.mat('c2', { rough: 0.4 }), st.tri, 0.045);
          st.sq1 = K.rod(ink, st.tri, 0.018, { cast: false }); st.sq2 = K.rod(ink, st.tri, 0.018, { cast: false });
          st.dH = K.dim(g, ink, { align: 'end', dx: -8, dy: 6 }); st.dR = K.dim(g, ink, { dy: 22 }); st.dL = K.dim(g, ink, { align: 'start', dx: 8, dy: 2 });
          S.add(g);
          st.lL = S.label(tx`\(l\)`, [0, 0, 0], { c: 'c3' });
          st.lArc = S.label(tx`\(2\pi r\)`, [0, 0, 0], { c: 'c2' });
          st.lTh = S.label('', [0, 0, 0], { align: 'end', dy: -12 });
          st.hA = S.handle([0, 0, 4], { facing: true, r: 0.16, c: 'hl', onDrag: (q) => { const hh = Math.round(clamp(q.z, 1, 8) * 10) / 10; st.ctx.set('h', hh); return [0, 0, hh]; } });
          st.hR = S.handle([3, 0, 0], { plane: [[0, 0, 1], [0, 0, 0]], r: 0.16, c: 'c2', onDrag: (q) => { const rr = Math.round(clamp(q.x, 1, 4) * 20) / 20; st.ctx.set('r', rr); return [rr, 0, 0.02]; } });
        },
        update(S) {
          const g = filmFill(st.pos, st.nor, st.top, r, h, u);
          const geo = st.film.geometry; geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true; geo.computeBoundingSphere(); geo.computeBoundingBox();
          const sc = clamp(Math.hypot(2 * r, h) / 7, 0.75, 1.5);
          const mid = (s, a, k = 0.5) => { const p = netPoint(r, h, u, s, a, g), n = netNormal(r, h, u, s, a, g); return [p[0] - k * TF * n[0], p[1] - k * TF * n[1], p[2] - k * TF * n[2]]; };
          st.disc.scale.set(r - TF, r - TF, TF);
          st.edge.update(L.seq(96, (i) => [(r - TF) * Math.cos(TAU * i / 96), (r - TF) * Math.sin(TAU * i / 96), TF]));
          st.rim.update(L.seq(169, (i) => mid(g.l, (-0.5 + i / 168) * g.theta)));
          const open = u > 0.002;
          st.seamA.visible = st.seamB.visible = open;
          if (open) { st.seamA.set(mid(0, -g.theta / 2), mid(g.l, -g.theta / 2)); st.seamB.set(mid(0, g.theta / 2), mid(g.l, g.theta / 2)); }
          st.rodL.set(mid(0.02, 0, 2.5), mid(g.l, 0, 2.5), 0.04 * sc);
          st.tri.visible = !open;
          st.rodH.set([0, 0, TF], [0, 0, h - 0.06], 0.04 * sc); st.rodR.set([0, 0, TF + 0.04 * sc], [r - 0.08, 0, TF + 0.04 * sc], 0.04 * sc);
          const q = 0.34 * sc; st.sq1.set([q, 0, TF + 0.02], [q, 0, q]); st.sq2.set([q, 0, q], [0, 0, q]);
          const o = 0.75 * sc, n = [h / l, 0, r / l];
          st.dH.set([0, 0, h], [-r, 0, 0], [-r - o, 0, h], [-r - o, 0, 0], tx`\(h=${nf(h, 1)}\)`, sc);
          st.dR.set([0, -r, 0.02], [r, 0, 0.02], [0, -r - o, 0.02], [r, -r - o, 0.02], tx`\(r=${nf(r, 2)}\)`, sc);
          st.dL.set([0, 0, h], [r, 0, 0], [n[0] * o, 0, h + n[2] * o], [r + n[0] * o, 0, n[2] * o], tx`\(l=${nf(l)}\)`, sc);
          // the extension line of r that starts at the rim point runs along the floor from the rim
          for (const dd of [st.dH, st.dR, st.dL]) dd.show(!open);
          st.lL.show(open); st.lArc.show(u > 0.05); st.lTh.show(u > 0.9);
          const pm = mid(g.l * 0.5, 0, 0); st.lL.set([pm[0], pm[1], pm[2] + 0.15]);
          const pa = mid(g.l, g.theta * 0.3, 0); st.lArc.set([pa[0], pa[1], pa[2] + 0.1]);
          const pt = mid(0, 0, 0); st.lTh.set([pt[0], pt[1], pt[2] + 0.1], tx`\(\theta=${nf(deg(g.theta), 1)}^\circ\)`);
          st.hA.enable(!open); st.hR.enable(!open);
          if (!open) { st.hA.at([0, 0, h]); st.hR.at([r, 0, 0.02]); }
          // framing: the closed cone fills the view; as it opens the camera rises and backs off to hold the whole net
          const w = clamp(u / UA, 0, 1), e = w * w * (3 - 2 * w);
          const xmax = r + l + l * Math.max(0, -Math.cos(th / 2)), yext = th / 2 >= PI / 2 ? l : l * Math.sin(th / 2);
          const R0 = 0.5 * Math.hypot(2 * r + 2.4 * sc, h + 1.9 * sc), R1 = Math.max(R0, 0.5 * Math.hypot(xmax + r, 2 * yext) * 1.06);
          const tgt = [e * (xmax - r) / 2 - (1 - e) * 0.25 * sc, 0, (1 - e) * (h * 0.43) + e * 0.2], Rb = R0 + (R1 - R0) * e;
          follow(S, st, camAt(tgt, Rb / Math.sin(rad(15)) * (phone(ctx) ? 1.12 : 1), rad(14 + 36 * e), rad(-90 + 9)), tgt);
          S.fitStage?.(); S.invalidate(); draw2d();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          drawSection(st.v3, ctx, r, h);
          draw2d();
        },
      });
      if (!st.__v3 && !st.flat) draw2d();
    },
  };

  /* ================= 2. why one third ================= */
  const R2 = 3, H2 = 6, V2 = volume(R2, H2);
  // a stack of n slabs: each ring of the profile is drawn at the slab's bottom size, so the stack contains the solid
  function stairs(TH, segs, n, H, s0, hi, cols) {
    const pos = [], nor = [], col = [], idx = [];
    const quad = (pts, ns, c) => { const b = pos.length / 3; for (let i = 0; i < 4; i++) { pos.push(...pts[i]); nor.push(...ns[i]); col.push(c.r, c.g, c.b); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    const up = [0, 0, 1];
    for (let k = 0; k < n; k++) {
      const z0 = k * H / n, z1 = (k + 1) * H / n, sa = s0 * (1 - k / n), sb = s0 * (1 - (k + 1) / n), c = k === hi ? cols[2] : cols[k % 2];
      for (const [p0, p1, n0, n1] of segs) {
        quad([[sa * p0[0], sa * p0[1], z0], [sa * p1[0], sa * p1[1], z0], [sa * p1[0], sa * p1[1], z1], [sa * p0[0], sa * p0[1], z1]], [[n0[0], n0[1], 0], [n1[0], n1[1], 0], [n1[0], n1[1], 0], [n0[0], n0[1], 0]], c);
        quad([[sa * p0[0], sa * p0[1], z1], [sa * p1[0], sa * p1[1], z1], [sb * p1[0], sb * p1[1], z1], [sb * p0[0], sb * p0[1], z1]], [up, up, up, up], c);
      }
    }
    const g = new TH.BufferGeometry();
    g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3));
    return g;
  }
  const CIRC = L.seq(144, (i) => { const a = TAU * i / 144, b = TAU * (i + 1) / 144; return [[Math.cos(a), Math.sin(a)], [Math.cos(b), Math.sin(b)], [Math.cos(a), Math.sin(a)], [Math.cos(b), Math.sin(b)]]; });
  const SQUARE = [[[1, -1], [1, 1], [1, 0]], [[1, 1], [-1, 1], [0, 1]], [[-1, 1], [-1, -1], [-1, 0]], [[-1, -1], [1, -1], [0, -1]]].map(([a, b, n]) => [a, b, n, n]);
  const HALF = R2 * Math.sqrt(PI) / 2;             // half-side of the square with the area of the base circle

  function pourGraph(host, p) {
    const f = L.fig(host, { x: [0, 3], y: [0, 1.18], aspect: 1.02, maxH: 470, xlabel: T('cone volumes poured', '注いだ量（円錐何杯分か）'), ylabel: T(tx`depth \(/\,h\)`, tx`深さ \(/\,h\)`), ticksX: [0, 1, 2, 3].map((x) => [x, String(x)]), ticksY: [[0, '0'], [1 / 3, '1/3'], [2 / 3, '2/3'], [1, '1']] });
    for (let i = 0; i < 3; i++) f.line(L.sample(i, i + 1, 80, (x) => Math.cbrt(Math.max(0, 1 - (x - i)))), { c: 'c2', w: 2.2 });
    f.line([[0, 0], [3, 1]], { c: 'c1', w: 2.8 });
    const s = pourState(R2, H2, p);
    f.vline(p, { c: 'muted' });
    f.dot(p, s.level / H2, { c: 'c1', r: 6 }); f.dot(p, s.depth / H2, { c: 'c2', r: 6 });
    return f;
  }
  function sliceGraph(host, n, z) {
    const A0 = baseArea(R2);
    const f = L.fig(host, { x: [0, H2], y: [0, 35], aspect: 0.62, maxH: 300, xlabel: T(tx`height \(z\)`, tx`高さ \(z\)`), ylabel: T(tx`area of the slice \(A(z)\)`, tx`切り口の面積 \(A(z)\)`) });
    const hi = Math.min(n - 1, Math.floor(z / H2 * n));
    for (let k = 0; k < n; k++) f.rect(k * H2 / n, 0, H2 / n, sliceArea(R2, H2, k * H2 / n), { c: k === hi ? 'hl' : 'c2', fo: k === hi ? 0.7 : 0.22, w: n > 30 ? 0.4 : 0.8 });
    f.hline(A0, { c: 'muted' });
    f.text(H2 * 0.98, A0, T(tx`cylinder: \(\pi r^2\) at every height`, tx`円柱：どの高さでも \(\pi r^2\)`), { anchor: 'end', dy: -7, small: true, c: 'muted' });
    f.line(L.sample(0, H2, 120, (x) => sliceArea(R2, H2, x)), { c: 'c1', w: 2.8 });
    return f;
  }
  function errGraph(host, n) {
    const lg = Math.log10;
    const f = L.fig(host, { x: [0, 1.85], y: [-4.3, 1.5], aspect: 0.6, maxH: 260, minH: 200, pad: { l: 58, r: 14, t: 14, b: 44 }, xlabel: T(tx`number of discs \(n\)`, tx`円板の枚数 \(n\)`), ylabel: T('error, as a share of the volume', '誤差（体積に対する割合）'), ticksX: [1, 2, 5, 10, 20, 60].map((x) => [lg(x), String(x)]), ticksY: [[-4, '0.01%'], [-3, '0.1%'], [-2, '1%'], [-1, '10%'], [0, '100%']] });
    const up = (k) => 3 / (2 * k) + 1 / (2 * k * k), lo = (k) => 3 / (2 * k) - 1 / (2 * k * k), mi = (k) => 1 / (4 * k * k);
    f.line(L.seq(60, (i) => [lg(i + 1), lg(up(i + 1))]), { c: 'c2', w: 2.4 });
    f.line(L.seq(60, (i) => [lg(i + 1), lg(lo(i + 1))]), { c: 'c3', w: 2.4 });
    f.line(L.seq(60, (i) => [lg(i + 1), lg(mi(i + 1))]), { c: 'c4', w: 2.4 });
    f.dot(lg(n), lg(up(n)), { c: 'c2', r: 5.5 }); f.dot(lg(n), lg(lo(n)), { c: 'c3', r: 5.5 }); f.dot(lg(n), lg(mi(n)), { c: 'c4', r: 5.5 });
    return f;
  }
  function cutGraph(host, z) {
    const f = L.fig(host, { x: [0, H2], y: [0, 1.16], aspect: 1.0, maxH: 460, xlabel: T(tx`height of the cut \(z\)`, tx`切る高さ \(z\)`), ylabel: T('share of the whole cone', '円錐全体に対する割合') });
    const k = 1 - z / H2;
    f.line(L.sample(0, H2, 100, (x) => 1 - x / H2), { c: 'c1', w: 2.4 });
    f.line(L.sample(0, H2, 100, (x) => (1 - x / H2) ** 2), { c: 'c2', w: 2.4 });
    f.line(L.sample(0, H2, 100, (x) => (1 - x / H2) ** 3), { c: 'c3', w: 2.4 });
    f.line(L.sample(0, H2, 100, (x) => 1 - (1 - x / H2) ** 3), { c: 'c4', w: 2, dash: '5 4' });
    f.vline(z, { c: 'muted' });
    f.dot(z, k, { c: 'c1', r: 5.5 }); f.dot(z, k * k, { c: 'c2', r: 5.5 }); f.dot(z, k ** 3, { c: 'c3', r: 5.5 }); f.dot(z, 1 - k ** 3, { c: 'c4', r: 5.5 });
    return f;
  }
  // side elevations, for browsers without 3D
  function side2d(host, ctx, mode, p, n, z) {
    if (mode === 0) {
      const s = pourState(R2, H2, p), f = L.fig(host, { x: [-5, 5], y: [-0.6, 14.8], equal: true, axes: false, maxH: 540 });
      const za = 7;
      if (s.level > 0) f.poly([[-R2, 0], [R2, 0], [R2, s.level], [-R2, s.level]], { c: 'c1', fill: true, fo: 0.55, w: 0 });
      f.line([[-R2, H2], [-R2, 0], [R2, 0], [R2, H2]], { c: 'ink', w: 2.4 });
      const rr = R2 * s.depth / H2;
      if (s.depth > 0) f.poly([[0, za], [rr, za + s.depth], [-rr, za + s.depth]], { c: 'c1', fill: true, fo: 0.55, w: 0 });
      f.line([[-R2, za + H2], [0, za], [R2, za + H2]], { c: 'ink', w: 2.4 });
      if (s.pouring) f.seg([0, za], [0, s.level], { c: 'c1', w: 3 });
      for (const k of [1, 2]) { f.seg([-R2, k * H2 / 3], [-R2 + 0.5, k * H2 / 3], { c: 'ink', w: 1.2 }); f.text(-R2 - 0.2, k * H2 / 3, tx`\(\tfrac${k}3\)`, { anchor: 'end', dy: 5 }); }
      dim2(f, [R2, 0], [R2, H2], [R2 + 0.9, 0], [R2 + 0.9, H2], tx`\(h\)`, { dx: 10, dy: 4, anchor: 'start' });
      dim2(f, [R2, za], [R2, za + H2], [R2 + 0.9, za], [R2 + 0.9, za + H2], tx`\(h\)`, { dx: 10, dy: 4, anchor: 'start' });
      dim2(f, [0, za + H2], [R2, za + H2], [0, za + H2 + 0.7], [R2, za + H2 + 0.7], tx`\(r\)`, {});
      return;
    }
    if (mode === 1) {
      const f = L.fig(host, { x: [-7.2, 7.2], y: [-0.8, 7], equal: true, axes: false, maxH: 420 }), hi = Math.min(n - 1, Math.floor(z / H2 * n));
      for (const [cx, s0] of [[-3.6, R2], [3.6, HALF]]) {
        for (let k = 0; k < n; k++) { const a = s0 * (1 - k / n); f.rect(cx - a, k * H2 / n, 2 * a, H2 / n, { c: k === hi ? 'hl' : 'c2', fo: k === hi ? 0.8 : 0.3, w: n > 30 ? 0.3 : 0.8 }); }
        f.line([[cx - s0, 0], [cx, H2], [cx + s0, 0]], { c: 'c1', w: 1.8 });
      }
      f.text(-3.6, 0, T('cone', '円錐'), { dy: 20, small: true }); f.text(3.6, 0, T('pyramid of the same base area', '底面積の等しい角錐'), { dy: 20, small: true });
      return;
    }
    const f = L.fig(host, { x: [-6.9, 8.2], y: [-1.4, 7.2], equal: true, axes: false, maxH: 440 }), c = cutCone(R2, H2, z), xc = -1.6, xs = xc + R2 + 1 + c.rt;
    f.poly([[xc - R2, 0], [xc + R2, 0], [xc + c.rt, z], [xc - c.rt, z]], { c: 'c2', fill: true, fo: 0.3, w: 2 });
    f.line([[xc - c.rt, z], [xc, H2], [xc + c.rt, z]], { c: 'muted', dash: '4 4', w: 1.2 });
    f.poly([[xs - c.rt, 0], [xs + c.rt, 0], [xs, H2 * c.k]], { c: 'c3', fill: true, fo: 0.3, w: 2 });
    dim2(f, [xc - R2, 0], [xc - c.rt, z], [xc - R2 - 0.7, 0], [xc - R2 - 0.7, z], tx`\(z=${nf(z, 1)}\)`, { dx: -6, dy: 4, anchor: 'end' });
    dim2(f, [xc, 0], [xc + R2, 0], [xc, -0.7], [xc + R2, -0.7], tx`\(R=3\)`, { dy: 18 });
    dim2(f, [xs, 0], [xs + c.rt, 0], [xs, -0.7], [xs + c.rt, -0.7], tx`\(kR\)`, { dy: 18 });
    f.handle(xc + c.rt, z, { c: 'hl', label: T('height of the cut', '切る高さ'), bounds: [-9, 9, 0.3, 5.7], onDrag: (x, y) => ctx.set('z', y) });
  }

  D['cone-third'] = {
    three: true,
    render(ctx, v) {
      const mode = Math.round(v.mode ?? 0), p = v.pour ?? 1.4, n = Math.round(v.n ?? 8), z = v.z ?? 3;
      const st = frame(ctx, ['', '']);
      L.setText(st.cap1, [
        T(tx`A conical glass funnel drains into a glass cylinder with the same radius \(r\) and the same height \(h\). Each funnel-full raises the level by exactly \(h/3\). The water left in the funnel is itself a cone similar to the whole one, so its depth falls as the cube root of what is left.`, tx`円錐形のガラスの漏斗から、半径 \(r\) も高さ \(h\) も同じガラスの円柱へ水が落ちます。漏斗一杯ごとに、水位はちょうど \(h/3\) 上がります。漏斗に残った水は全体と相似な円錐なので、深さは残りの量の立方根に比例して下がります。`),
        T(tx`A cone and a square pyramid with the same base area and height, each sawn into \(n\) slabs and standing in a glass case of that base and height. At every height the two slices have the same area \(A(z)=\pi r^2(1-z/h)^2\), so the two solids have the same volume (Cavalieri). The gold slabs are one such pair.`, tx`底面積と高さの等しい円錐と四角錐を、それぞれ \(n\) 枚の板に切り分け、同じ底面と高さのガラスの箱の中に立てたものです。どの高さでも二つの切り口の面積は同じ \(A(z)=\pi r^2(1-z/h)^2\) なので、二つの立体の体積は等しくなります（カヴァリエリの原理）。金色の板はその一組です。`),
        T(tx`A turned wooden cone sawn parallel to its base at height \(z\). The piece cut off stands beside the frustum: it is the whole cone scaled by \(k=1-z/h\), so its lengths are \(k\) times, its areas \(k^2\) times and its volume \(k^3\) times those of the whole. Drag the gold point on the cut.`, tx`ろくろで挽いた木の円錐を、高さ \(z\) で底面に平行に切ったものです。切り取った部分を円錐台の横に立ててあります。これは全体を \(k=1-z/h\) 倍に縮めた円錐なので、長さは \(k\) 倍、面積は \(k^2\) 倍、体積は \(k^3\) 倍です。切り口の金色の点をドラッグしてください。`),
      ][mode]);
      L.setText(st.cap2, [
        T('Depth of water in the cylinder (blue) and in the funnel (orange) against the amount poured. Equal volumes move the cylinder level equally; the funnel empties slowly at first and fast at the end.', '注いだ量に対する、円柱の水深（青）と漏斗の水深（橙）です。同じ体積なら円柱の水位は同じだけ上がります。漏斗の水位は、はじめはゆっくり、終わりに急に下がります。'),
        T(tx`The area of the slice against height. The volume is the area under the blue curve, \(\int_0^h A(z)\,dz\), and that is one third of the rectangle under the dashed line. Below: the error of \(n\) discs.`, tx`高さに対する切り口の面積です。体積は青い曲線の下の面積 \(\int_0^h A(z)\,dz\) で、破線の下の長方形の三分の一になります。下の図は \(n\) 枚の円板による誤差です。`),
        T(tx`How the piece cut off compares with the whole cone as the cut moves up: lengths (blue), areas (orange), volume (teal). Dashed: the share of the volume left in the frustum.`, tx`切る位置を上げたとき、切り取った部分が全体に対してどう変わるかを示します。長さ（青）、面積（橙）、体積（青緑）です。破線は円錐台に残る体積の割合です。`),
      ][mode]);
      const draw2d = () => {
        st.g2.replaceChildren(); st.leg.replaceChildren();
        if (mode === 0) {
          const s = pourState(R2, H2, p);
          pourGraph(st.g2, p);
          L.legend(st.leg, [{ c: 'c1', label: T(tx`cylinder level, \(h\cdot p/3\)`, tx`円柱の水位 \(h\cdot p/3\)`) }, { c: 'c2', label: T(tx`funnel depth, \(h\,(\text{share left})^{1/3}\)`, tx`漏斗の水深 \(h\,(\text{残りの割合})^{1/3}\)`) }]);
          ctx.readout([
            { k: T('funnel', '漏斗'), v: s.index > 3 ? T('all three poured', '三杯とも注ぎ終わり') : T(`number ${s.index} of 3`, `3 杯中 ${s.index} 杯目`) },
            { k: T('share left in the funnel', '漏斗に残る割合'), v: fmt(s.left, 3) }, { k: T('funnel depth', '漏斗の水深'), v: fmt(s.depth, 2), tone: 'key' },
            { k: T('cylinder level', '円柱の水位'), v: fmt(s.level, 2), tone: 'key' }, { k: T(tx`poured, in units of \(\tfrac13\pi r^2 h\)`, tx`注いだ量（\(\tfrac13\pi r^2 h\) を単位として）`), v: fmt(p, 2) },
            { k: T(tx`cone \(\tfrac13\pi r^2 h\)`, tx`円錐 \(\tfrac13\pi r^2 h\)`), v: fmt(V2, 2) }, { k: T(tx`cylinder \(\pi r^2 h\)`, tx`円柱 \(\pi r^2 h\)`), v: fmt(3 * V2, 2) },
          ], p >= 3 ? T('Three cones of water fill the cylinder exactly to the brim.', '円錐三杯の水で、円柱はちょうど縁までいっぱいになります。') : T(tx`With half its water gone, the funnel is still \(0.5^{1/3}=79\%\) deep: most of a cone's volume is near its wide end.`, tx`水が半分になっても、漏斗の水深はまだ \(0.5^{1/3}=79\%\) あります。円錐の体積の大部分は、広い側に集まっているからです。`));
        } else if (mode === 1) {
          sliceGraph(st.g2, n, z); errGraph(st.g2, n);
          const up = discSum(R2, H2, n, 'upper'), lo = discSum(R2, H2, n, 'lower');
          L.legend(st.leg, [{ c: 'c1', label: tx`\(A(z)=\pi r^2(1-z/h)^2\)` }, { kind: 'fill', c: 'c2', label: T(tx`\(n\) discs outside the cone (error \(\approx 3/2n\))`, tx`円錐の外側の円板 \(n\) 枚（誤差 \(\approx 3/2n\)）`) }, { c: 'c3', label: T('discs inside the cone', '円錐の内側の円板') }, { c: 'c4', label: T(tx`midpoint discs (error \(1/4n^2\))`, tx`中点の円板（誤差 \(1/4n^2\)）`) }]);
          ctx.readout([
            { k: tx`\(n\)`, v: String(n) }, { k: T('discs inside', '内側の円板の和'), v: fmt(lo, 3) }, { k: T(tx`exact \(\tfrac13\pi r^2 h=18\pi\)`, tx`正確な値 \(\tfrac13\pi r^2 h=18\pi\)`), v: fmt(V2, 3), tone: 'key' }, { k: T('discs outside', '外側の円板の和'), v: fmt(up, 3) },
            { k: T('error of the outside stack', '外側の和の誤差'), v: fmt(up - V2, 3), tone: 'warn' }, { k: T(tx`error \(\times\, n\)`, tx`誤差 \(\times\, n\)`), v: fmt((up - V2) * n, 2) },
            { k: T(tx`slice area at \(z=${nf(z, 1)}\)`, tx`\(z=${nf(z, 1)}\) での切り口の面積`), v: fmt(sliceArea(R2, H2, z), 3) },
          ], T(tx`The true volume is trapped between the two stacks, and the gap between them is exactly \(\pi r^2 h/n\), one bottom disc. Error times \(n\) settles at \(\tfrac12\pi r^2 h=${nf(PI * R2 * R2 * H2 / 2, 2)}\).`, tx`正確な体積は二つの和の間にあり、その差はちょうど \(\pi r^2 h/n\)、いちばん下の円板一枚分です。誤差に \(n\) を掛けた値は \(\tfrac12\pi r^2 h=${nf(PI * R2 * R2 * H2 / 2, 2)}\) に落ち着きます。`));
        } else {
          const c = cutCone(R2, H2, z);
          cutGraph(st.g2, z);
          L.legend(st.leg, [{ c: 'c1', label: T(tx`lengths, \(k\)`, tx`長さ \(k\)`) }, { c: 'c2', label: T(tx`areas, \(k^2\)`, tx`面積 \(k^2\)`) }, { c: 'c3', label: T(tx`volume, \(k^3\)`, tx`体積 \(k^3\)`) }, { c: 'c4', dash: true, label: T(tx`frustum, \(1-k^3\)`, tx`円錐台 \(1-k^3\)`) }]);
          ctx.readout([
            { k: tx`\(k=1-z/h\)`, v: fmt(c.k, 3), tone: 'key' }, { k: T(tx`top radius \(kR\)`, tx`上面の半径 \(kR\)`), v: fmt(c.rt, 2) }, { k: tx`\(k^2\)`, v: fmt(c.k ** 2, 3) }, { k: tx`\(k^3\)`, v: fmt(c.k ** 3, 3) },
            { k: T('small cone', '小さい円錐'), v: fmt(c.top, 2) }, { k: T(tx`frustum \(\tfrac13\pi z(R^2+Rr+r^2)\)`, tx`円錐台 \(\tfrac13\pi z(R^2+Rr+r^2)\)`), v: fmt(c.frustum, 2), tone: 'key' }, { k: T('sum', '合計'), v: fmt(c.top + c.frustum, 2) + ' = ' + fmt(V2, 2), tone: 'good' },
          ], T(tx`Cut halfway up and the small cone has half the height, a quarter of the curved area and one eighth of the volume: the frustum keeps \(7/8\).`, tx`高さの半分で切ると、小さい円錐は高さが半分、側面積が四分の一、体積が八分の一になり、円錐台に \(7/8\) が残ります。`));
        }
      };
      if (!st.anim) {
        st.anim = L.animator(st.bar, (dt, t) => {
          if (dt === 0) return;
          const pp = Math.min(3, t / 4);
          st.ctx.set('mode', 0, true); st.ctx.set('pour', pp);
          if (pp >= 3) return false;
        }, { initialT: 0, autoplay: false, playLabel: T('Pour three cones', '円錐三杯を注ぐ') });
      }
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 1.1 : 0.9, maxH: 620, camera: [5, -30, 9], target: [0, 0.4, 6.9], fov: 30,
        init(S) {
          st.flat = false; st.S = S; st.camLast = null; st.key = null; st.modeCam = -1; S._floorZ = -0.004;
          const K = kit3(S), TH = S.THREE;
          const glass = S.mat('#dcecf4', { glass: true, thickness: 0.12, ior: 1.5, rough: 0.03, opacity: 0.22 });
          const water = S.mat('#1f72c4', { rough: 0.06, coat: 1, coatRough: 0.03 });
          const steel = S.mat('#cdd0d4', { metal: 0.95, rough: 0.24 }), iron = S.mat('#2b2e34', { metal: 0.35, rough: 0.55 }), white = S.mat('#f3f2ee', { rough: 0.7, coat: 0 });
          const ink = S.mat('ink', { rough: 0.6, coat: 0.1 });
          const lathe = (pts, seg = 144) => new TH.LatheGeometry(pts.map((q) => new TH.Vector2(q[0], q[1])), seg).rotateX(PI / 2);
          /* --- pour: stand, funnel, cylinder --- */
          const gP = st.gP = new TH.Group(), z0 = 0.22, zc = z0 + 0.12, za = zc + H2 + 1.0, zr = za + 4;
          st.zc = zc; st.za = za;
          K.mk(new TH.BoxGeometry(8.4, 9.4, z0), iron, gP).position.set(0, 0.75, z0 / 2);
          K.mk(lathe([[0, 0], [3.12, 0], [3.12, H2 + 0.12], [3.0, H2 + 0.12], [3.0, 0.12], [0, 0.12]]), glass, gP).position.z = z0;
          for (const k of [1, 2]) K.mk(new TH.TorusGeometry(3.125, 0.014, 8, 144), white, gP, { cast: false }).position.z = zc + k * H2 / 3;
          st.cylWater = K.mk(new TH.CylinderGeometry(2.992, 2.992, 1, 144).rotateX(PI / 2).translate(0, 0, 0.5), water, gP, { cast: false }); st.cylWater.position.z = zc;
          K.mk(lathe([[0.1, 0.2], [0.2, 0.2], [3.1, H2], [3.0, H2], [0.1, 0.2]]), glass, gP).position.z = za;
          st.funWater = K.mk(new TH.ConeGeometry(2.99, H2 - 0.02, 144, 1).translate(0, -(H2 - 0.02) / 2, 0).rotateX(-PI / 2), water, gP, { cast: false }); st.funWater.position.z = za + 0.02;
          st.stream = K.rod(water, gP, 0.06, { cast: false });
          // the ring and its arm are high above the table: their shadow would land far behind the stand, detached from anything
          K.mk(new TH.TorusGeometry(2.1 + 0.075, 0.075, 16, 120), steel, gP, { cast: false }).position.z = zr - 0.04;
          K.rod(steel, gP, 0.075, { cast: false }).set([0, 2.17, zr - 0.04], [0, 4.3, zr - 0.04]);
          K.rod(steel, gP, 0.14).set([0, 4.3, z0], [0, 4.3, zr + 0.8]);
          K.mk(new TH.BoxGeometry(0.46, 0.46, 0.5), iron, gP, { cast: false }).position.set(0, 4.3, zr - 0.04);
          st.pd = [K.dim(gP, ink, { align: 'end', dx: -8, dy: 6 }), K.dim(gP, ink, { align: 'end', dx: -8, dy: 6 }), K.dim(gP, ink, { dy: -6 }), K.dim(gP, ink, { dy: 22 })];
          st.pd[0].set([-3.12, 0, zc], [-3.12, 0, zc + H2], [-4.1, 0, zc], [-4.1, 0, zc + H2], tx`\(h\)`, 1.3);
          st.pd[1].set([0, 0, za], [-3.1, 0, za + H2], [-4.1, 0, za], [-4.1, 0, za + H2], tx`\(h\)`, 1.3);
          st.pd[2].set([0, 0, za + H2], [3, 0, za + H2], [0, 0, za + H2 + 0.9], [3, 0, za + H2 + 0.9], tx`\(r\)`, 1.3);
          st.pd[3].set([0, -3.12, z0 + 0.03], [3, -3.12, z0 + 0.03], [0, -3.85, z0 + 0.03], [3, -3.85, z0 + 0.03], tx`\(r\)`, 1.3);
          st.pl = [S.label(tx`\(\tfrac13 h\)`, [3.2, -0.6, zc + 2], { dx: 10, dy: 9 }), S.label(tx`\(\tfrac23 h\)`, [3.2, -0.6, zc + 4], { dx: 10, dy: 9 })];
          S.add(gP);
          /* --- slices: cone and pyramid stacks in their cases --- */
          const gS = st.gS = new TH.Group();
          st.woodCols = [new TH.Color('#d2a66c'), new TH.Color('#9a693d'), S.colour('hl').clone()];
          const wood = S.mat('c1', { vertexColors: true, rough: 0.5, coat: 0.3 });
          st.stackC = K.mk(new TH.BufferGeometry(), wood, gS); st.stackC.position.x = -3.6;
          st.stackP = K.mk(new TH.BufferGeometry(), wood, gS); st.stackP.position.x = 3.6;
          K.mk(lathe([[3.05, 0], [3.12, 0], [3.12, H2], [3.05, H2], [3.05, 0]]), glass, gS).position.x = -3.6;
          const sh = new TH.Shape(), a1 = HALF + 0.12, a0 = HALF + 0.05, hole = new TH.Path();
          sh.moveTo(-a1, -a1); sh.lineTo(a1, -a1); sh.lineTo(a1, a1); sh.lineTo(-a1, a1); sh.closePath();
          hole.moveTo(-a0, -a0); hole.lineTo(-a0, a0); hole.lineTo(a0, a0); hole.lineTo(a0, -a0); hole.closePath(); sh.holes.push(hole);
          K.mk(new TH.ExtrudeGeometry(sh, { depth: H2, bevelEnabled: false }), glass, gS).position.x = 3.6;
          st.sl = [S.label(T('cone', '円錐'), [-3.6, -3.2, 0], { small: true, align: 'middle', dy: 20 }), S.label(T('pyramid, same base area', '角錐（底面積は同じ）'), [3.6, -2.9, 0], { small: true, align: 'middle', dy: 20 })];
          S.add(gS);
          /* --- cut: frustum and the similar cone sawn off it --- */
          const gC = st.gC = new TH.Group();
          st.xc = -1.7;
          /* The cone is turned from one block of beech whose growth rings are centred well off the axis. The grain seen on
             the taper is where the surface cuts those rings; on the sawn face it is the rings themselves. */
          const ringAt = (x, y, z) => { const d = Math.hypot(x - 7.5, y + 3.2) * 4.2 + 0.9 * S.noise.fbm3(x * 0.7, y * 0.7, z * 0.25, 3); const t = d - Math.floor(d); return t * t; };
          const woodRGB = (x, y, z) => { const k = 0.55 * ringAt(x, y, z) + 0.16 * S.noise.fbm3(x * 9, y * 9, z * 0.6, 3); return [214 - 62 * k, 166 - 60 * k, 108 - 50 * k]; };
          const sideTex = S.canvasTexture(768, 384, (uu, vv) => { const z = (1 - vv) * H2, rho = R2 * (1 - z / H2), a = TAU * uu; return woodRGB(rho * Math.sin(a), rho * Math.cos(a), z); });
          const endTex = S.canvasTexture(512, 512, (uu, vv) => woodRGB((2 * uu - 1) * R2, (1 - 2 * vv) * R2, 0).map((c) => Math.min(255, c + 14)));
          st.texA = sideTex; st.texB = sideTex.clone(); st.texB.needsUpdate = true; st.texE = endTex;
          st.woodSide = S.mat('#ffffff', { rough: 0.42, coat: 0.5, coatRough: 0.2, map: st.texA }); st.woodSmall = S.mat('#ffffff', { rough: 0.42, coat: 0.5, coatRough: 0.2, map: st.texB });
          st.woodEnd = S.mat('#ffffff', { rough: 0.62, coat: 0.15, map: st.texE });
          st.fr = K.mk(new TH.BufferGeometry(), [st.woodSide, st.woodEnd, st.woodEnd], gC); st.fr.position.x = st.xc;
          st.small = K.mk(new TH.ConeGeometry(R2, H2, 160, 1).rotateX(PI / 2).translate(0, 0, H2 / 2), [st.woodSmall, st.woodEnd], gC);
          st.ghost = S.lines([[[0, 0, 0], [0, 0, 0]]], { c: 'muted', opacity: 0.7, w: 1.3, add: false }); gC.add(st.ghost);
          st.cd = [K.dim(gC, ink, { align: 'end', dx: -8, dy: 6 }), K.dim(gC, ink, { dy: 22 }), K.dim(gC, ink, { dy: -6 }), K.dim(gC, ink, { dy: 22 }), K.dim(gC, ink, { align: 'start', dx: 8, dy: 6 })];
          S.add(gC);
          st.hZ = S.handle([0, 0, 3], { facing: true, r: 0.17, c: 'hl', onDrag: (q) => { const zz = Math.round(clamp(q.z, 0.3, 5.7) * 10) / 10; st.ctx.set('z', zz); return [st.xc + R2 * (1 - zz / H2), 0, zz]; } });
        },
        update(S) {
          const TH = S.THREE;
          st.gP.visible = mode === 0; st.gS.visible = mode === 1; st.gC.visible = mode === 2;
          st.pd.forEach((d) => d.show(mode === 0)); st.pl.forEach((d) => d.show(mode === 0)); st.sl.forEach((d) => d.show(mode === 1)); st.cd.forEach((d) => d.show(mode === 2));
          st.hZ.enable(mode === 2);
          if (mode === 0) {
            const s = pourState(R2, H2, p);
            st.cylWater.visible = s.level > 1e-4; st.cylWater.scale.z = Math.max(1e-4, s.level);
            st.funWater.visible = s.depth > 0.03; st.funWater.scale.setScalar(Math.max(1e-3, s.depth / H2));
            st.stream.visible = s.pouring; if (s.pouring) st.stream.set([0, 0, st.za + 0.3], [0, 0, st.zc + s.level + 0.01]);
          } else if (mode === 1) {
            const hi = Math.min(n - 1, Math.floor(z / H2 * n)), key = n + ':' + hi;
            if (st.key !== key) {
              st.key = key;
              st.stackC.geometry.dispose(); st.stackC.geometry = stairs(TH, CIRC, n, H2, R2, hi, st.woodCols);
              st.stackP.geometry.dispose(); st.stackP.geometry = stairs(TH, SQUARE, n, H2, HALF, hi, st.woodCols);
            }
          } else {
            const c = cutCone(R2, H2, z), xc = st.xc, xs = xc + R2 + 1.1 + c.rt;
            st.fr.geometry.dispose(); st.fr.geometry = new TH.CylinderGeometry(c.rt, R2, z, 160, 1).rotateX(PI / 2).translate(0, 0, z / 2);
            st.small.scale.setScalar(c.k); st.small.position.set(xs, 0, 0);
            // each piece shows its own part of the block: the frustum the lower z/h of the grain, the small cone the rest
            st.texA.repeat.set(1, z / H2); st.texA.offset.set(0, 0); st.texB.repeat.set(1, c.k); st.texB.offset.set(0, z / H2); st.texE.repeat.set(c.k, c.k); st.texE.offset.set((1 - c.k) / 2, (1 - c.k) / 2);
            const segs = [];
            for (let i = 0; i < 16; i++) { const a = TAU * i / 16; segs.push([[xc + c.rt * Math.cos(a), c.rt * Math.sin(a), z], [xc, 0, H2]]); }
            st.ghost.update(segs);
            st.hZ.at([xc + c.rt, 0, z]);
            st.cd[0].set([xc - R2, 0, 0], [xc - c.rt, 0, z], [xc - R2 - 0.8, 0, 0], [xc - R2 - 0.8, 0, z], tx`\(z=${nf(z, 1)}\)`, 1.2);
            st.cd[1].set([xc, -R2, 0.02], [xc + R2, 0, 0.02], [xc, -R2 - 0.8, 0.02], [xc + R2, -R2 - 0.8, 0.02], tx`\(R=3\)`, 1.2);
            st.cd[2].set([xc - c.rt, 0, z], [xc, 0, z], [xc - c.rt, 0, z + 0.75], [xc, 0, z + 0.75], tx`\(kR=${nf(c.rt)}\)`, 1.2);
            st.cd[3].set([xs, -c.rt, 0.02], [xs + c.rt, 0, 0.02], [xs, -c.rt - 0.8, 0.02], [xs + c.rt, -c.rt - 0.8, 0.02], tx`\(kR\)`, 1.2);
            st.cd[4].set([xs + c.rt, 0, 0], [xs, 0, H2 * c.k], [xs + c.rt + 0.8, 0, 0], [xs + c.rt + 0.8, 0, H2 * c.k], tx`\(kh=${nf(H2 * c.k)}\)`, 1.2);
          }
          if (st.modeCam !== mode) { st.modeCam = mode; st.camLast = null; }
          {
            // the cut scene widens as the piece sawn off grows, so its framing follows the cut
            const ck = 1 - z / H2, left = st.xc - R2 - 1.7, right = st.xc + R2 + 1.1 + 2 * R2 * ck + 2.3;
            const [tgt, Rb, el] = [[[0, 0.6, 6.9], 9.3, 9], [[0, 0, 2.7], 7.3, 24], [[(left + right) / 2, 0, 2.7], Math.max(6.2, 0.47 * (right - left)), 17]][mode];
            follow(S, st, camAt(tgt, Rb / Math.sin(rad(15)) * (phone(ctx) ? 1.1 : 1), rad(el), rad(-90 + (mode === 0 ? 14 : 10))), tgt);
          }
          S.fitStage?.(); S.invalidate(); draw2d();
        },
        fallback() { st.flat = true; st.v3.replaceChildren(); side2d(st.v3, ctx, mode, p, n, z); draw2d(); },
      });
      if (!st.__v3 && !st.flat) draw2d();
    },
  };

  /* ================= 3. shortest paths by unrolling ================= */
  const LG = 4;                                    // length of the generators
  D['cone-geodesic'] = {
    three: true,
    render(ctx, v) {
      const mode = Math.round(v.mode ?? 0), alpha = rad(v.alpha ?? 20), m = Math.sin(alpha), th = TAU * m;
      const st = frame(ctx, ['', '']);
      L.setText(st.cap1, mode === 0
        ? T(tx`A cord pulled tight between two pins on an anodised cone. Drag \(A\) and \(B\) over the surface. The pale line is the tempting guess, climbing and turning at constant rates; it is always longer.`, tx`アルマイト仕上げの円錐の上で、二本のピンの間にひもをぴんと張ったものです。\(A\) と \(B\) を面の上でドラッグしてください。淡い線は、登りと回りを一定の割合で進むという、もっともらしい予想です。こちらのほうが必ず長くなります。`)
        : T(tx`A lasso: a loop round the cone with its knot at \(P\), pulled straight down the slope. Drag \(P\), then widen the cone. Past a half-angle of \(30^\circ\) there is no loop for the cord to settle into, and it slides off over the apex.`, tx`投げ縄です。結び目を \(P\) に置いて円錐に一周かけ、斜面に沿ってまっすぐ下へ引きます。\(P\) をドラッグし、次に円錐を広げてみてください。半頂角が \(30^\circ\) を超えると、ひもが落ち着ける輪がなくなり、頂点を越えて抜けてしまいます。`));
      L.setText(st.cap2, mode === 0
        ? T(tx`The same cone cut along the dark generator and laid flat. Unrolling keeps every length, so the tight cord is the straight segment \(A'B'\), and its length is the law of cosines with the angle \(\sin\alpha\cdot\Delta\varphi\).`, tx`同じ円錐を、濃い色の母線で切って平らに広げたものです。広げても長さは変わらないので、張ったひもは線分 \(A'B'\) になり、その長さは角 \(\sin\alpha\cdot\Delta\varphi\) についての余弦定理で求まります。`)
        : T(tx`Cut through the knot, so \(P\) appears on both edges. The loop is the straight chord between the two copies, and it lies on the paper only while the net angle \(\theta=360^\circ\sin\alpha\) is less than \(180^\circ\).`, tx`結び目を通る母線で切ったので、\(P\) は両方の縁に現れます。輪は二つの \(P\) を結ぶまっすぐな弦で、これが紙の上にあるのは、展開図の中心角 \(\theta=360^\circ\sin\alpha\) が \(180^\circ\) より小さい間だけです。`));
      st.A ||= { s: 3.3, phi: rad(-135) }; st.B ||= { s: 1.7, phi: rad(-20) }; st.P ||= { s: 2.6, phi: rad(-70) };
      const A = st.A, B = st.B, P = st.P;
      // the cut: opposite the middle of the cord, moved only when the cord comes near it
      const dAB = wrap(B.phi - A.phi), midPhi = A.phi + dAB / 2;
      if (st.seam === undefined || Math.abs(wrap(st.seam - midPhi)) < Math.abs(dAB) / 2 + 0.45) st.seam = wrap(midPhi + PI);
      const centre = mode === 0 ? st.seam + PI : P.phi + PI;
      const toNet = (s, phi) => { const a = m * wrap(phi - centre); return [s * Math.sin(a), -s * Math.cos(a)]; };
      const gp = geoPath(alpha, A.s, A.phi, B.s, B.phi), np = naivePath(A.s, A.phi, B.s, B.phi), las = lasso(alpha, P.s);
      const lenG = geoLength(alpha, A.s, A.phi, B.s, B.phi), lenN = pathLength(alpha, LG, np);
      const draw2d = () => {
        st.g2.replaceChildren(); st.leg.replaceChildren();
        const f = L.fig(st.g2, { x: [-4.5, 4.5], y: [-4.75, Math.max(0.7, -LG * Math.cos(th / 2) + 0.5)], equal: true, axes: false, maxH: 480 });
        const arc = (s) => L.sample(-th / 2, th / 2, 120, (a) => [s * Math.sin(a), -s * Math.cos(a)]);
        f.poly([[0, 0], ...arc(LG)], { c: 'c1', fill: true, fo: 0.16, w: 1.6 });
        for (const s of [1, 2, 3]) f.line(arc(s), { c: 'muted', w: 0.8, op: 0.7 });
        const e1 = [LG * Math.sin(th / 2), -LG * Math.cos(th / 2)], e0 = [-e1[0], e1[1]];
        f.seg([0, 0], e0, { c: 'ink', w: 2.2 }); f.seg([0, 0], e1, { c: 'ink', w: 2.2 });
        const ra = 0.5; f.line(L.sample(-th / 2, th / 2, 60, (a) => [ra * Math.sin(a), -ra * Math.cos(a)]), { c: 'ink', w: 1 });
        f.text(0, -LG, tx`\(\theta=${nf(deg(th), 1)}^\circ\)`, { dy: 20 });
        if (mode === 0) {
          const a = toNet(A.s, A.phi), b = toNet(B.s, B.phi);
          f.line(np.map(([s, phi]) => toNet(s, phi)), { c: 'muted', w: 2 });
          f.seg(a, b, { c: 'c2', w: 3.2 });
          const drag = (pt) => (x, y) => { const s = clamp(Math.hypot(x, y), 0.4, LG), an = clamp(Math.atan2(x, -y), -th / 2 * 0.985, th / 2 * 0.985); pt.s = s; pt.phi = wrap(centre + an / m); ctx.redraw(); };
          f.handle(a[0], a[1], { c: 'hl', label: 'A', onDrag: drag(A) }); f.handle(b[0], b[1], { c: 'hl', label: 'B', onDrag: drag(B) });
          f.text(a[0], a[1], tx`\(A'\)`, { dx: -14, dy: -10 }); f.text(b[0], b[1], tx`\(B'\)`, { dx: 14, dy: -10 });
          L.legend(st.leg, [{ c: 'c2', label: T('the tight cord: straight on the net', '張ったひも：展開図では直線') }, { c: 'muted', label: T('constant-rate guess: curved on the net', '一定の割合で進む予想：展開図では曲線') }, { c: 'ink', label: T('the cut', '切り口') }]);
          ctx.readout([
            { k: T(tx`half-angle \(\alpha\)`, tx`半頂角 \(\alpha\)`), v: fmt(deg(alpha), 1) + '°' }, { k: tx`\(\theta=360^\circ\sin\alpha\)`, v: fmt(deg(th), 1) + '°' },
            { k: tx`\(s_A,\ s_B\)`, v: fmt(A.s, 2) + ', ' + fmt(B.s, 2) }, { k: T(tx`turn \(\Delta\varphi\) round the axis`, tx`軸まわりの角 \(\Delta\varphi\)`), v: fmt(deg(Math.abs(dAB)), 1) + '°' }, { k: T(tx`angle on the net \(\sin\alpha\cdot\Delta\varphi\)`, tx`展開図での角 \(\sin\alpha\cdot\Delta\varphi\)`), v: fmt(deg(m * Math.abs(dAB)), 1) + '°' },
            { k: T('tight cord', '張ったひも'), v: fmt(lenG, 3), tone: 'key' }, { k: T('constant-rate path', '一定の割合の経路'), v: fmt(lenN, 3), tone: 'warn' },
          ], T('The cord bulges towards the apex: by climbing a little it crosses where the cone is narrower, and saves more than the climb costs.', 'ひもは頂点の側へふくらみます。少し登れば円錐の細いところを横切れて、登る分より多く節約できるからです。'));
        } else {
          const p1 = [-P.s * Math.sin(th / 2), -P.s * Math.cos(th / 2)], p2 = [-p1[0], p1[1]];
          f.seg(p1, e0, { c: 'c3', w: 3 }); f.seg(p2, e1, { c: 'c3', w: 3 });
          if (las.holds) f.seg(p1, p2, { c: 'c2', w: 3.2 });
          else { f.seg(p1, p2, { c: 'c2', w: 2, dash: '6 5' }); f.line([p1, [0, 0], p2], { c: 'c2', w: 3.2 }); f.text(0, f.y[1], T('the dashed chord is off the paper', '破線の弦は紙の外です'), { dy: 16, small: true, c: 'c2' }); }
          f.handle(p2[0], p2[1], { c: 'hl', label: 'P', onDrag: (x, y) => { P.s = clamp(Math.hypot(x, y), 0.8, 3.8); ctx.redraw(); } });
          f.dot(p1[0], p1[1], { c: 'hl', r: 6 });
          f.text(p1[0], p1[1], tx`\(P\)`, { dx: -14, dy: 4 }); f.text(p2[0], p2[1], tx`\(P\)`, { dx: 14, dy: 4 });
          L.legend(st.leg, [{ c: 'c2', label: T('the loop', '輪') }, { c: 'c3', label: T('the pull, down the generator', '引く向き（母線に沿って下）') }, { c: 'ink', label: T('the cut, through the knot', '切り口（結び目を通る）') }]);
          ctx.readout([
            { k: T(tx`half-angle \(\alpha\)`, tx`半頂角 \(\alpha\)`), v: fmt(deg(alpha), 1) + '°', tone: 'key' }, { k: tx`\(\theta=360^\circ\sin\alpha\)`, v: fmt(deg(th), 1) + '°', tone: las.holds ? 'good' : 'warn' },
            { k: T(tx`knot from the apex, \(s\)`, tx`頂点から結び目まで \(s\)`), v: fmt(P.s, 2) },
            { k: T(tx`loop \(2s\sin(\theta/2)\)`, tx`輪の長さ \(2s\sin(\theta/2)\)`), v: las.holds ? fmt(las.length, 3) : T('none', 'なし'), tone: 'key' },
            { k: T(tx`nearest the apex, \(s\cos(\theta/2)\)`, tx`頂点への最接近 \(s\cos(\theta/2)\)`), v: las.holds ? fmt(las.closest, 3) : '0' },
            { k: T('circle through the knot', '結び目を通る水平な円'), v: fmt(TAU * P.s * m, 3) },
          ], las.holds ? T('The lasso holds. The loop is shorter than the horizontal circle through the knot, and it rides up towards the apex on the far side.', '投げ縄はかかります。輪は結び目を通る水平な円より短く、向こう側で頂点のほうへせり上がります。')
            : T('The lasso slips off. On the net the straight chord between the two copies of the knot passes outside the paper, so the cord can always shorten by moving up, all the way to the apex.', '投げ縄は抜けます。展開図では、二つの結び目を結ぶ弦が紙の外を通るので、ひもは上へずれることでいくらでも短くなり、頂点まで行ってしまいます。'));
        }
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 1 : 0.82, maxH: 560, camera: [5, -15, 7.5], target: [0, 0, 1.6], fov: 30,
        init(S) {
          st.flat = false; st.S = S; st.key = null; st.camLast = null; S._floorZ = -0.004;
          const TH = S.THREE;
          st.coneM = new TH.Mesh(new TH.BufferGeometry(), S.mat('#2e63a6', { metal: 0.82, rough: 0.34, coat: 0.25, coatRough: 0.3 }));
          st.coneM.castShadow = true; st.coneM.receiveShadow = true; S.add(st.coneM);
          st.etch = S.lines([[[0, 0, 0], [0, 0, 0]]], { c: '#e9eef5', opacity: 0.26, w: 1.6 });
          st.cut = S.lines([[[0, 0, 0], [0, 0, 0]]], { c: '#0b1420', opacity: 0.9, w: 2.4 });
          st.cord = S.tube([[0, 0, 0], [0, 0, 1]], { r: 0.042, c: 'c2', rough: 0.75, coat: 0.05, radial: 10 });
          st.guess = S.tube([[0, 0, 0], [0, 0, 1]], { r: 0.022, c: '#d7dbe1', rough: 0.8, coat: 0, radial: 8 });
          st.tail = S.tube([[0, 0, 0], [0, 0, 1]], { r: 0.042, c: 'c3', rough: 0.75, coat: 0.05, radial: 10 });
          const pick = (pt, q) => {
            const o = S.camera.position, hit = rayCone(st.alpha, LG, [o.x, o.y, o.z], [q.x - o.x, q.y - o.y, q.z - o.z]);
            if (hit) { pt.s = clamp(hit[0], 0.4, LG); pt.phi = hit[1]; } else { pt.phi = Math.atan2(q.y, q.x); pt.s = clamp((LG * Math.cos(st.alpha) - q.z) / Math.cos(st.alpha), 0.4, LG); }
            st.ctx.redraw(); return conePoint(st.alpha, LG, pt.s, pt.phi, 0.05);
          };
          st.hA = S.handle([0, 0, 0], { facing: true, r: 0.13, c: 'hl', label: 'A', onDrag: (q) => pick(st.A, q) });
          st.hB = S.handle([0, 0, 0], { facing: true, r: 0.13, c: 'hl', label: 'B', onDrag: (q) => pick(st.B, q) });
          st.hP = S.handle([0, 0, 0], { facing: true, r: 0.13, c: 'hl', label: 'P', onDrag: (q) => { st.P.s = clamp((LG * Math.cos(st.alpha) - q.z) / Math.cos(st.alpha), 0.8, 3.8); st.ctx.redraw(); return conePoint(st.alpha, LG, st.P.s, st.P.phi, 0.05); } });
        },
        update(S) {
          const TH = S.THREE, hh = LG * Math.cos(alpha), rr = LG * m;
          st.alpha = alpha;
          if (st.key !== alpha) {
            st.key = alpha;
            st.coneM.geometry.dispose(); st.coneM.geometry = new TH.ConeGeometry(rr, hh, 200, 28).rotateX(PI / 2).translate(0, 0, hh / 2);
            const segs = [];
            for (const s of [1, 2, 3]) for (let i = 0; i < 120; i++) segs.push([conePoint(alpha, LG, s, TAU * i / 120, 0.012), conePoint(alpha, LG, s, TAU * (i + 1) / 120, 0.012)]);
            for (let i = 0; i < 12; i++) segs.push([conePoint(alpha, LG, 0.05, TAU * i / 12, 0.012), conePoint(alpha, LG, LG, TAU * i / 12, 0.012)]);
            st.etch.update(segs);
            follow(S, st, camAt([0, 0, hh * 0.42], 0.5 * Math.hypot(2 * rr + 0.8, hh + 0.6) / Math.sin(rad(15)) * (phone(ctx) ? 1.15 : 1.02), rad(24), rad(-90 + 12)), [0, 0, hh * 0.42]);
          }
          const on = (path, off) => path.map(([s, phi]) => conePoint(alpha, LG, s, phi, off));
          st.hA.enable(mode === 0); st.hB.enable(mode === 0); st.hP.enable(mode === 1);
          st.guess.visible = mode === 0; st.tail.visible = mode === 1;
          if (mode === 0) {
            st.cord.update(on(gp, 0.042)); st.guess.update(on(np, 0.022));
            st.hA.at(conePoint(alpha, LG, A.s, A.phi, 0.05)); st.hB.at(conePoint(alpha, LG, B.s, B.phi, 0.05));
            st.cut.update([[conePoint(alpha, LG, 0, st.seam, 0.016), conePoint(alpha, LG, LG, st.seam, 0.016)]]);
          } else {
            st.cord.update(las.holds ? on(lassoPath(alpha, P.s, P.phi), 0.042) : [conePoint(alpha, LG, P.s, P.phi, 0.042), conePoint(alpha, LG, P.s * 0.5, P.phi, 0.042), conePoint(alpha, LG, 0.02, P.phi, 0.042)]);
            st.tail.update([conePoint(alpha, LG, P.s, P.phi, 0.042), conePoint(alpha, LG, (P.s + LG) / 2, P.phi, 0.042), conePoint(alpha, LG, LG, P.phi, 0.042)]);
            st.hP.at(conePoint(alpha, LG, P.s, P.phi, 0.05));
            st.cut.update([[conePoint(alpha, LG, 0.03, P.phi, 0.016), conePoint(alpha, LG, P.s, P.phi, 0.016)]]);
          }
          S.fitStage?.(); S.invalidate(); draw2d();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          L.h('p', 'lab-cap', st.v3, T('3D graphics are not available here. The net on the right carries the whole experiment: drag the points on it.', 'ここでは 3D 表示を使えません。右の展開図だけで実験できます。図の上の点をドラッグしてください。'));
          draw2d();
        },
      });
      if (!st.__v3 && !st.flat) draw2d();
    },
  };
})();
