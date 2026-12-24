'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const fig = (host, o) => L.fig(host, o);
  const tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');
  const PI = Math.PI, TAU = 2 * PI, rad = (d) => d * PI / 180;

  // ---------- 1. curvature of a plane curve ----------
  const CURVES = [
    (b) => (t) => { const x = -PI + TAU * t; return [x, 2 * b * Math.sin(x)]; },
    (b) => (t) => [1.6 * Math.cos(TAU * t), 1.6 * (1 - 0.65 * b) * Math.sin(TAU * t)],
    (b) => (t) => { const th = TAU * t, r = (1 + 2 * b * Math.cos(th)) * 1.9 / (1 + b); return [r * Math.cos(th) - 0.75 * b, r * Math.sin(th)]; },
  ];
  D.curvature = {
    render(ctx, v) {
      const kind = Math.round(v.curve ?? 0), b = v.bend, c = CURVES[kind](b), at = v.at ?? 0.3, closed = kind > 0;
      const h = 1e-4;
      const d1 = (t) => { const p = c(t + h), m = c(t - h); return [(p[0] - m[0]) / (2 * h), (p[1] - m[1]) / (2 * h)]; };
      const d2 = (t) => { const p = c(t + h), o = c(t), m = c(t - h); return [(p[0] - 2 * o[0] + m[0]) / (h * h), (p[1] - 2 * o[1] + m[1]) / (h * h)]; };
      const kap = (t) => { const a = d1(t), bb = d2(t); return (a[0] * bb[1] - a[1] * bb[0]) / Math.pow(a[0] ** 2 + a[1] ** 2, 1.5); };
      const N = 600, ts = L.seq(N + 1, (i) => i / N), P = ts.map(c);
      const sArr = [0]; for (let i = 1; i <= N; i++) sArr.push(sArr[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      const K = ts.map(kap), total = sArr[N];
      const turning = K.reduce((acc, k, i) => (i ? acc + 0.5 * (k + K[i - 1]) * (sArr[i] - sArr[i - 1]) : 0), 0);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T('The curve with its curvature comb and the osculating circle at the chosen point. Drag the point along the curve.', '曲率の櫛と、選んだ点での接触円。点は曲線に沿ってドラッグできます。'));
      const f = fig(c1, { axes: false, x: [-3.5, 3.5], y: [-2.3, 2.3], equal: true, maxH: 380 });
      const kmax = Math.max(1e-6, ...K.map(Math.abs)), sc = 0.7 / Math.max(1, kmax);
      const tip = [];
      for (let i = 0; i <= N; i += 6) {
        const a = d1(ts[i]), l = Math.hypot(...a), n = [-a[1] / l, a[0] / l], p = P[i], q = [p[0] - n[0] * K[i] * sc, p[1] - n[1] * K[i] * sc];
        f.line([p, q], { c: K[i] >= 0 ? 'pos' : 'neg', w: 1, op: 0.55, layer: 'under' });
        tip.push(q);
      }
      f.line(tip, { c: 'muted', w: 1, op: 0.6, layer: 'under' });
      f.line(P, { c: 'ink', w: 2.6 });
      const p = c(at), a = d1(at), l = Math.hypot(...a), tg = [a[0] / l, a[1] / l], nn = [-tg[1], tg[0]], k = kap(at);
      if (Math.abs(k) > 1e-3) {
        const R = 1 / k, ctr = [p[0] + nn[0] * R, p[1] + nn[1] * R];
        f.circle(ctr[0], ctr[1], Math.abs(R), { c: 'hl', w: 1.8, dash: '6 4' });
        f.dot(ctr[0], ctr[1], { c: 'hl', r: 4 });
        f.line([p, ctr], { c: 'hl', w: 1, op: 0.6 });
      }
      f.arrow(p, [p[0] + tg[0] * 0.8, p[1] + tg[1] * 0.8], { c: 'c1', w: 2.4 });
      f.arrow(p, [p[0] + nn[0] * 0.6, p[1] + nn[1] * 0.6], { c: 'c3', w: 2.4 });
      f.text(p[0] + tg[0] * 1.02, p[1] + tg[1] * 1.02, tx`\(\mathbf T\)`, { c: 'c1', anchor: 'middle', dy: 5 });
      f.text(p[0] + nn[0] * 0.8, p[1] + nn[1] * 0.8, tx`\(\mathbf N\)`, { c: 'c3', anchor: 'middle', dy: 5 });
      f.handle(p[0], p[1], { c: 'c2', label: T('Point on the curve', '曲線上の点'), onDrag: (x, y) => { let best = 0, bd = Infinity; P.forEach((q, i) => { const dd = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (dd < bd) { bd = dd; best = i; } }); ctx.set('at', ts[best] >= 1 && closed ? 0 : ts[best]); } });
      // right: kappa against arc length
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Signed curvature \(\kappa\) against arc length \(s\). The area under the graph is the total turning of the tangent.`, tx`弧長 \(s\) に対する符号付き曲率 \(\kappa\)。グラフの下の面積が接線の総回転角です。`));
      const ky = Math.max(0.5, kmax) * 1.15;
      const g = fig(c2, { x: [0, total], y: [-ky, ky], aspect: 0.8, maxH: 380, xlabel: T(tx`arc length \(s\)`, tx`弧長 \(s\)`), ylabel: tx`\(\kappa\)` });
      const KS = K.map((kk, i) => [sArr[i], kk]);
      g.area(KS.map(([s, kk]) => [s, Math.max(0, kk)]), { c: 'pos', fo: 0.25 });
      g.area(KS.map(([s, kk]) => [s, Math.min(0, kk)]), { c: 'neg', fo: 0.25 });
      g.line(KS, { c: 'ink', w: 2 });
      const iAt = Math.round(at * N), si = sArr[iAt];
      let running = 0; for (let i = 1; i <= iAt; i++) running += 0.5 * (K[i] + K[i - 1]) * (sArr[i] - sArr[i - 1]);
      g.vline(si, { c: 'hl', w: 1.2 }); g.dot(si, k, { c: 'hl', r: 6.5 });
      g.hover((x) => { let i = sArr.findIndex((s) => s >= x); if (i < 0) return null; return { x: sArr[i], y: K[i], text: `s = ${fmt(sArr[i], 2)}: κ = ${fmt(K[i], 3)}` }; });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`unit tangent \(\mathbf T\)`, tx`単位接ベクトル \(\mathbf T\)`) }, { c: 'c3', label: T(tx`unit normal \(\mathbf N\) (\(\mathbf T\) turned \(90^\circ\) counterclockwise)`, tx`単位法線 \(\mathbf N\)（\(\mathbf T\) を反時計回りに \(90^\circ\) 回転）`) }, { c: 'hl', dash: true, label: T(tx`osculating circle, radius \(1/|\kappa|\)`, tx`接触円（半径 \(1/|\kappa|\)）`) }, { kind: 'fill', c: 'pos', label: T(tx`\(\kappa>0\): turning left`, tx`\(\kappa>0\)：左に曲がる`) }, { kind: 'fill', c: 'neg', label: T(tx`\(\kappa<0\): turning right`, tx`\(\kappa<0\)：右に曲がる`) }]);
      ctx.readout([
        { k: tx`\(\kappa\)`, v: fmt(k, 3), tone: 'key' },
        { k: T(tx`radius \(1/|\kappa|\)`, tx`半径 \(1/|\kappa|\)`), v: Math.abs(k) < 1e-3 ? tx`\(\infty\)` : fmt(1 / Math.abs(k), 3) },
        closed ? { k: tx`\(\oint\kappa\,ds\)`, v: tx`\(${nm(turning, 3)}=${nm(turning / TAU, 2)}\times2\pi\)` } : { k: T(tx`\(\int_0^s\kappa\,ds\) up to the point`, tx`点までの \(\int_0^s\kappa\,ds\)`), v: `${fmt(running, 3)} rad` },
      ], closed ? T(tx`For a closed curve the total turning is \(2\pi\) times the number of times the tangent goes round, however the curve is bent.`, tx`閉曲線では、曲げ方によらず総回転角は接線が回る回数の \(2\pi\) 倍になります。`) : T(tx`Where the curve is straightest the osculating circle grows without bound; at an inflection \(\kappa\) changes sign.`, tx`曲線がまっすぐに近いほど接触円は大きくなり、変曲点で \(\kappa\) の符号が変わります。`));
    },
  };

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

  // ---------- 2. geodesics on a torus ----------
  const TR = 2, Tr = 0.8;
  const rho = (vv) => TR + Tr * Math.cos(vv);
  const Kt = (vv) => Math.cos(vv) / (Tr * rho(vv));
  const wrap = (x) => { x = ((x + PI) % TAU + TAU) % TAU - PI; return x; };
  const wrapU = (x) => ((x % TAU) + TAU) % TAU;
  function geodesic(u0, v0, psi, len, ds = 0.02) {
    let y = [u0, v0, Math.cos(psi) / rho(v0), Math.sin(psi) / Tr];
    const F = ([u, vv, up, vp]) => { const rr = rho(vv); return [up, vp, 2 * Tr * Math.sin(vv) / rr * up * vp, -rr * Math.sin(vv) / Tr * up * up]; };
    const out = [y.slice()];
    for (let s = 0; s < len; s += ds) {
      const k1 = F(y), k2 = F(y.map((x, i) => x + ds / 2 * k1[i])), k3 = F(y.map((x, i) => x + ds / 2 * k2[i])), k4 = F(y.map((x, i) => x + ds * k3[i]));
      y = y.map((x, i) => x + ds / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      out.push(y.slice());
    }
    return out;
  }
  function geoRender(ctx, v, st) {
      const v0 = rad(v.latitude), psi = rad(v.heading ?? 35), len = 36 * v.arc;
      const G = geodesic(0, v0, psi, len);
      const up0 = Math.cos(psi) / rho(v0), vp0 = Math.sin(psi) / Tr;
      const C = G.map(([u, vv]) => [u, vv]), Cl = G.map((_, i) => [up0 * i * 0.02, v0 + vp0 * i * 0.02]);
      const clair = G.map(([, vv, up]) => rho(vv) ** 2 * up), c0 = clair[0], drift = Math.max(...clair.map((x) => Math.abs(x - c0)));
      const c1 = st.c1, c2 = st.c2;
      c2.replaceChildren(); st.leg.replaceChildren();
      st.draw3d(G, Cl, v0);
      if (st.flat) { c1.replaceChildren(); L.h('p', 'lab-cap', c1, T('The torus, seen from above at an angle, shaded by Gaussian curvature.', '斜め上から見たトーラス。ガウス曲率で塗り分けています。')); }
      const f = st.flat ? fig(c1, { axes: false, x: [-3.05, 3.05], y: [-2.8, 2.8], equal: true, maxH: 400 }) : null;
      if (f) {
      const el = rad(52), dv = [0, -Math.cos(el), Math.sin(el)];
      const X3 = (u, vv) => [rho(vv) * Math.cos(u), rho(vv) * Math.sin(u), Tr * Math.sin(vv)];
      const P2 = ([x, y, z]) => [x, y * Math.sin(el) + z * Math.cos(el)];
      const depth = ([x, y, z]) => x * dv[0] + y * dv[1] + z * dv[2];
      const nrm = (u, vv) => [Math.cos(vv) * Math.cos(u), Math.cos(vv) * Math.sin(u), Math.sin(vv)];
      const facing = (u, vv) => { const n = nrm(u, vv); return n[0] * dv[0] + n[1] * dv[1] + n[2] * dv[2] > 0; };
      const NU = 48, NV = 24, quads = [];
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
        const u = TAU * i / NU, u1 = TAU * (i + 1) / NU, vv = -PI + TAU * j / NV, v1 = -PI + TAU * (j + 1) / NV;
        const pts = [X3(u, vv), X3(u1, vv), X3(u1, v1), X3(u, v1)];
        quads.push({ d: pts.reduce((s, p) => s + depth(p), 0) / 4, pts: pts.map(P2), k: Kt((vv + v1) / 2), face: facing((u + u1) / 2, (vv + v1) / 2) });
      }
      quads.sort((a, b) => a.d - b.d);
      quads.forEach((q) => { const e = f.poly(q.pts, { c: q.k >= 0 ? 'pos' : 'neg', fo: 0.12 + 0.45 * Math.min(1, Math.abs(q.k) / 1.05) * (q.face ? 1 : 0.5), w: 0.4, op: 1, layer: 'under' }); e.style.stroke = 'var(--lab-plate)'; e.style.strokeOpacity = '0.5'; });
      const draw3 = (pts, o) => { let seg = [], fr = null; const flush = () => { if (seg.length > 1) f.line(seg, Object.assign({}, o, fr ? {} : { dash: '2 4', op: 0.5 })); seg = []; }; pts.forEach(([u, vv]) => { const ff = facing(u, vv), q = P2(X3(u, vv)); if (fr !== null && ff !== fr) { seg.push(q); flush(); } fr = ff; seg.push(q); }); flush(); };
      draw3(Cl, { c: 'c2', w: 2 });
      draw3(C, { c: 'hl', w: 2.6 });
      const s0 = P2(X3(0, v0));
      f.dot(s0[0], s0[1], { c: 'ink', r: 5.5 });
      }
      // right: the coordinate chart
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The same curves in the chart, \(u\) across and \(v\) upward, where \(v\) is the angle around the tube. The coordinate line is straight here; the geodesic is not.`, tx`同じ曲線の座標表示です。横が \(u\)、縦が管のまわりの角 \(v\) です。座標直線はここでは直線ですが、測地線は曲がります。`));
      const g = fig(c2, { x: [0, TAU], y: [-PI, PI], aspect: 0.8, maxH: 380, xlabel: T(tx`\(u\) (around the axis)`, tx`\(u\)（軸のまわり）`), ticksX: [[0, '0'], [PI / 2, 'π/2'], [PI, 'π'], [3 * PI / 2, '3π/2'], [TAU, '2π']], ticksY: [[-PI, '−π'], [-PI / 2, '−π/2'], [0, '0'], [PI / 2, 'π/2'], [PI, 'π']] });
      g.raster((x, y) => Kt(y) / 1.05 * 0.8, { cmap: 'div', res: 4 });
      const chart = (pts, o) => { let seg = [], last = null; pts.forEach(([u, vv]) => { const q = [wrapU(u), wrap(vv)]; if (last && (Math.abs(q[0] - last[0]) > PI || Math.abs(q[1] - last[1]) > PI)) { if (seg.length > 1) g.line(seg, o); seg = []; } seg.push(q); last = q; }); if (seg.length > 1) g.line(seg, o); };
      if (Math.abs(c0) > TR - Tr) { const vb = Math.acos(L.clamp((Math.abs(c0) - TR) / Tr, -1, 1)); [vb, -vb].forEach((y) => g.hline(y, { c: 'ink', w: 1, dash: '3 4', op: 0.6 })); }
      chart(Cl, { c: 'c2', w: 2 });
      chart(C, { c: 'hl', w: 2.6 });
      g.dot(0, v0, { c: 'ink', r: 5.5 });
      g.text(TAU, 0, T('outer equator', '外側の赤道'), { anchor: 'end', small: true, c: 'ink', dx: -4, dy: -5 });
      g.text(TAU, -PI, T('inner equator', '内側の赤道'), { anchor: 'end', small: true, c: 'ink', dx: -4, dy: -5 });
      const aU = 2 * (-Tr * Math.sin(v0) / rho(v0)) * up0 * vp0, aV = rho(v0) * Math.sin(v0) / Tr * up0 * up0;
      const kg = Math.hypot(rho(v0) * aU, Tr * aV);
      L.legend(st.leg, [{ c: 'hl', label: T(tx`geodesic: solves \(\nabla_{\dot\gamma}\dot\gamma=0\)`, tx`測地線：\(\nabla_{\dot\gamma}\dot\gamma=0\) の解`) }, { c: 'c2', label: T('coordinate straight line, same start and direction', '座標直線（同じ出発点と向き）') }, { kind: 'fill', c: 'pos', label: T(tx`\(K>0\) (outer half)`, tx`\(K>0\)（外側）`) }, { kind: 'fill', c: 'neg', label: T(tx`\(K<0\) (inner half)`, tx`\(K<0\)（内側）`) }].concat(Math.abs(c0) > TR - Tr ? [{ c: 'ink', dash: true, label: T(tx`Clairaut band: \(\rho(v)=|c|\)`, tx`クレローの帯：\(\rho(v)=|c|\)`) }] : []));
      ctx.readout([
        { k: T(tx`Clairaut \(c=\rho\cos\psi\)`, tx`クレロー定数 \(c=\rho\cos\psi\)`), v: fmt(c0, 4), tone: 'key' },
        { k: T(tx`drift of \(c\) along the geodesic`, tx`測地線に沿った \(c\) のずれ`), v: fmt(drift, 2), tone: 'good' },
        { k: T(tx`\(|\nabla_{\dot\gamma}\dot\gamma|\) of the coordinate line at the start`, tx`出発点での座標直線の \(|\nabla_{\dot\gamma}\dot\gamma|\)`), v: fmt(kg, 3), tone: kg > 1e-3 ? 'warn' : undefined },
      ], T(tx`\(R=${TR}\), \(r=${Tr}\); the outer equator is \(v=0\). \(\rho=R+r\cos v\) is the distance from the axis, and \(\psi\) the angle with the parallel.`, tx`\(R=${TR}\)、\(r=${Tr}\) で、外側の赤道が \(v=0\) です。\(\rho=R+r\cos v\) は軸からの距離、\(\psi\) は緯線とのなす角です。`) + (Math.abs(c0) > TR - Tr ? T(tx` Since \(|c|>R-r\), the geodesic cannot reach the inner equator and oscillates between the dashed lines.`, tx` \(|c|>R-r\) なので測地線は内側の赤道に届かず、破線の間を振動します。`) : T(tx` Since \(|c|<R-r\), the geodesic winds through the hole.`, tx` \(|c|<R-r\) なので、測地線は穴をくぐって巻き付きます。`)));
  }

  function geoFrame(ctx) {
    const st = ctx.state;
    if (!st.frame || !st.frame.isConnected) {
      ctx.host.replaceChildren();
      st.frame = L.h('div', '', ctx.host);
      const row = L.h('div', 'lab-row', st.frame);
      st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
      st.cap1 = L.h('p', 'lab-cap', st.c1, T('The torus in 3D, colored by Gaussian curvature. Drag to turn it.', '3D のトーラス。ガウス曲率で色分けしています。ドラッグで回転できます。'));
      st.v3 = L.h('div', '', st.c1);
      st.leg = L.h('div', '', st.frame);
    }
    return st;
  }
  const X3 = (u, vv, lift = 0) => { const r = rho(vv) + lift * Math.cos(vv); return [r * Math.cos(u), r * Math.sin(u), (Tr + lift) * Math.sin(vv)]; };
  D['geodesic-surface'] = {
    three: true,
    render(ctx, v) {
      const st = geoFrame(ctx);
      st.draw3d = () => {};
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 420, camera: [5.2, -6.4, 6.4], fov: 32,
        init(S) {
          st.flat = false; st.fk = null;
          S.surface((u, vv) => X3(u, vv), { u: [0, TAU], v: [-PI, PI], nu: 160, nv: 72, colour: (u, vv) => S.cmap.div(Kt(vv) / 1.05 * 0.9), rough: 0.55, coat: 0.2, wire: true, wireEvery: 8, wireEveryV: 6 });
          st.geo = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.042, glow: 0.2 });
          st.coord = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', r: 0.03 });
          st.start = S.sphere([0, 0, 0], 0.085, { c: 'ink' });
          st.lo = S.label(T(tx`outer equator, \(K>0\)`, tx`外側の赤道、\(K>0\)`), [0, 0, 0], { small: true, align: 'middle', dy: 8, to: X3(rad(-44), 0, 0.02) });
          st.li = S.label(T(tx`inner equator, \(K<0\)`, tx`内側の赤道、\(K<0\)`), [0, 0, 0], { small: true, align: 'middle', dy: 8, to: X3(rad(128), PI, 0.02) });
          st.draw3d = (G, Cl, v0) => {
            st.geo.update(G.map(([u, vv]) => X3(u, vv, 0.035)));
            st.coord.update(Cl.map(([u, vv]) => X3(u, vv, 0.03)));
            st.start.at(X3(0, v0, 0.04));
          };
        },
        update(S, vv) {
          if (!st.fk) { st.fk = 1; const P = []; for (let i = 0; i < 24; i++) for (let j = 0; j < 8; j++) P.push(X3(TAU * i / 24, TAU * j / 8, 0.08)); frame(S, P, [4.6, -5.6, 5.6], [-0.92, 0.92, -0.72, 0.7]); st.lo.set(spot(S, 0.42, -0.86)); st.li.set(spot(S, -0.3, 0.86)); }
          geoRender(ctx, vv, st);
        },
        fallback(c, vv) { st.flat = true; st.draw3d = () => {}; geoRender(c, vv, st); },
      });
      if (!ctx.state.__v3 && !st.flat) geoRender(ctx, v, st);
    },
  };

  // ---------- 3. Gaussian curvature of a graph ----------
  const gz = (b) => (x, y) => 0.5 * (x * x + b * y * y);
  const gK = (b) => (x, y) => b / (1 + x * x + b * b * y * y) ** 2;
  function gaussQuantities(b, px, py) {
    const a = 1, fx = a * px, fy = b * py, W = Math.sqrt(1 + fx * fx + fy * fy);
    const E = 1 + fx * fx, F = fx * fy, Gg = 1 + fy * fy, Lf = a / W, M = 0, Nf = b / W;
    const Kp = (Lf * Nf - M * M) / (E * Gg - F * F), Hm = (E * Nf - 2 * F * M + Gg * Lf) / (2 * (E * Gg - F * F));
    const disc = Math.sqrt(Math.max(0, Hm * Hm - Kp));
    return { E, F, Gg, Lf, M, Nf, Kp, Hm, k1: Hm + disc, k2: Hm - disc };
  }
  const GR = 1.2;
  function gaussFlat(f, b, px, py, turn, ctx) {
    const z = gz(b), K = gK(b);
    const az = rad(turn), el = rad(28);
    const P = (x, y, zz) => { const xr = x * Math.cos(az) - y * Math.sin(az), yr = x * Math.sin(az) + y * Math.cos(az); return { p: [xr, yr * Math.sin(el) + zz * Math.cos(el)], d: -yr * Math.cos(el) + zz * Math.sin(el) }; };
    const n = 16, quads = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x0 = -GR + 2 * GR * i / n, x1 = -GR + 2 * GR * (i + 1) / n, y0 = -GR + 2 * GR * j / n, y1 = -GR + 2 * GR * (j + 1) / n;
      const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => P(x, y, z(x, y)));
      quads.push({ d: c.reduce((s2, q) => s2 + q.d, 0) / 4, pts: c.map((q) => q.p), k: K((x0 + x1) / 2, (y0 + y1) / 2) });
    }
    quads.sort((p1, p2) => p1.d - p2.d);
    quads.forEach((q) => { const e = f.poly(q.pts, { c: Math.abs(q.k) < 1e-9 ? 'muted' : q.k > 0 ? 'pos' : 'neg', fo: 0.18 + 0.5 * Math.min(1, Math.abs(q.k)), w: 0.8, op: 1, layer: 'under' }); e.style.stroke = 'var(--lab-ink)'; e.style.strokeOpacity = '0.25'; });
    f.line(L.sample(-GR, GR, 60, (x) => P(x, py, z(x, py)).p), { c: 'c1', w: 2.4 });
    f.line(L.sample(-GR, GR, 60, (y) => P(px, y, z(px, y)).p), { c: 'c3', w: 2.4 });
    const pp = P(px, py, z(px, py)).p;
    f.dot(pp[0], pp[1], { c: 'hl', r: 6.5 });
    f.svg.style.cursor = 'grab';
    f.svg.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const d0 = { x: e.clientX, t: ctx.state.turn ?? 35 };
      const move = (ev) => { ctx.state.turn = ((d0.t + (ev.clientX - d0.x) * 0.6 + 540) % 360) - 180; ctx.redraw(); };
      const end = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end); };
      document.addEventListener('pointermove', move); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
    });
  }
  D.gaussian = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, b = -v.saddle;
      st.p ||= [0.45, 0.3];
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        L.setText(st.cap1, T(tx`The surface \(z=\tfrac12(x^2+by^2)\) in 3D, colored by \(K\). Drag the gold point along the surface; drag elsewhere to turn it.`, tx`3D の曲面 \(z=\tfrac12(x^2+by^2)\)。\(K\) で色分けしています。金色の点は曲面に沿ってドラッグでき、それ以外の場所をドラッグすると回転します。`));
        st.v3 = L.h('div', '', st.c1);
        st.leg = L.h('div', '', st.frame);
      }
      const draw2d = () => {
        const [px, py] = st.p, z = gz(b), K = gK(b);
        const q = gaussQuantities(b, px, py);
        st.c2.replaceChildren(); st.leg.replaceChildren();
        if (st.flat) {
          st.c1.replaceChildren();
          L.setText(L.h('p', 'lab-cap', st.c1), T(tx`The surface \(z=\tfrac12(x^2+by^2)\), shaded by the sign of \(K\). Drag across the picture to turn it.`, tx`曲面 \(z=\tfrac12(x^2+by^2)\)。\(K\) の符号で塗り分けています。図をドラッグすると回転します。`));
          gaussFlat(fig(st.c1, { axes: false, x: [-1.9, 1.9], y: [-1.45, 2.15], equal: true, maxH: 380 }), b, px, py, st.turn ?? 35, ctx);
        }
        L.setText(L.h('p', 'lab-cap', st.c2), T(tx`Gaussian curvature \(K(x,y)\) from above, with contours of height. Drag the gold point.`, tx`上から見たガウス曲率 \(K(x,y)\) と高さの等高線。金色の点をドラッグできます。`));
        const g = fig(st.c2, { x: [-GR, GR], y: [-GR, GR], equal: true, maxH: 360, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
        g.raster((x, y) => K(x, y) * 0.85, { cmap: 'div', res: 3 });
        for (const c of [-0.6, -0.4, -0.2, 0.2, 0.4, 0.6]) {
          [1, -1].forEach((sg) => { const pts = L.sample(-GR, GR, 120, (y) => { const qq = (2 * c - b * y * y); return qq >= 0 ? [sg * Math.sqrt(qq), y] : [NaN, NaN]; }); g.line(pts, { c: 'ink', w: 0.9, op: 0.45 }); });
        }
        g.line([[-GR, py], [GR, py]], { c: 'c1', w: 1.6, dash: '5 4' });
        g.line([[px, -GR], [px, GR]], { c: 'c3', w: 1.6, dash: '5 4' });
        g.handle(px, py, { c: 'hl', label: T('Point on the surface', '曲面上の点'), onDrag: (x, y) => { st.p = [x, y]; ctx.redraw(); } });
        L.legend(st.leg, [{ kind: 'fill', c: 'pos', label: T(tx`\(K>0\): bowl-like`, tx`\(K>0\)：鉢型`) }, { kind: 'fill', c: 'neg', label: T(tx`\(K<0\): saddle-like`, tx`\(K<0\)：鞍型`) }, { c: 'c1', label: T(tx`curve \(y=\text{const}\) through the point`, tx`点を通る \(y=\text{一定}\) の曲線`) }, { c: 'c3', label: T(tx`curve \(x=\text{const}\) through the point`, tx`点を通る \(x=\text{一定}\) の曲線`) }, { c: 'ink', label: T(tx`contours of \(z\)`, tx`\(z\) の等高線`) }]);
        ctx.readout([
          { k: tx`\(E,F,G\)`, v: `${fmt(q.E, 3)}, ${fmt(q.F, 3)}, ${fmt(q.Gg, 3)}` },
          { k: tx`\(L,M,N\)`, v: `${fmt(q.Lf, 3)}, ${fmt(q.M, 3)}, ${fmt(q.Nf, 3)}` },
          { k: tx`\(K=\frac{LN-M^2}{EG-F^2}\)`, v: fmt(q.Kp, 4), tone: 'key' },
          { k: tx`\(\kappa_1,\kappa_2\)`, v: `${fmt(q.k1, 3)}, ${fmt(q.k2, 3)}` },
          { k: T(tx`\(K\) at the origin \(=b\)`, tx`原点での \(K=b\)`), v: fmt(b, 3) },
        ], Math.abs(b) < 1e-9 ? T(tx`With \(b=0\) the surface is a parabolic cylinder: one principal curvature vanishes, \(K=0\) everywhere, and the surface can be unrolled onto a plane without stretching.`, tx`\(b=0\) では曲面は放物柱面で、主曲率の一方が \(0\) になり、至るところ \(K=0\) です。伸縮なしに平面へ展開できます。`) : b > 0 ? T('Both principal curvatures have the same sign: the surface bends the same way in every direction.', '2つの主曲率が同符号なので、どの方向にも同じ向きに曲がります。') : T('The principal curvatures have opposite signs: the surface bends up in one direction and down in the other.', '主曲率が異符号なので、一方の方向には上に、他方には下に曲がります。'));
        return { z };
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 420, camera: [3.0, -4.6, 3.1], target: [0, 0, 0.15], fov: 32,
        init(S) {
          st.flat = false; st.b = b; st.fk = null;
          st.surf = S.graph(gz(b), { x: [-GR, GR], y: [-GR, GR], nu: 90, nv: 90, colour: (u, w) => S.cmap.div(gK(st.b)(u, w) * 1.9), rough: 0.5, coat: 0.45, wire: true, wireEvery: 9, wireEveryV: 9 });
          st.cx = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c1', r: 0.022 });
          st.cy = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c3', r: 0.022 });
          st.n = S.arrow([0, 0, 0], [0, 0, 0.5], { c: 'ink', r: 0.017 });
          st.h = S.handle([0, 0, 0], { r: 0.075, plane: [[0, 0, 1], [0, 0, 0]], bounds: [-GR, GR, -GR, GR], onDrag: (q) => { st.p = [q.x, q.y]; ctx.redraw(); return [q.x, q.y, gz(st.b)(q.x, q.y) + 0.02]; } });
          st.lab = S.label(tx`\(K\)`, [0, 0, 0], { small: true, align: 'middle' });
        },
        update(S, vv) {
          const bb = -vv.saddle, z = gz(bb);
          if (st.b !== bb) { st.b = bb; st.surf.update(z); }
          if (st.fk !== bb) {
            const P = []; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const x = GR * (i / 4 - 1), y = GR * (j / 4 - 1); P.push([x, y, z(x, y)]); }
            P.push([0.45, 0.3, z(0.45, 0.3) + 0.75]);
            frame(S, P, [2.7, -4.4, 3.5], [-0.88, 0.88, -0.74, 0.8], st.fk !== null); st.fk = bb;
          }
          const [px, py] = st.p, lift = 0.012;
          st.cx.update(L.sample(-GR, GR, 80, (x) => [x, py, z(x, py) + lift]).map((q) => q));
          st.cy.update(L.sample(-GR, GR, 80, (y) => [px, y, z(px, y) + lift]).map((q) => q));
          const fx = px, fy = bb * py, W = Math.hypot(1, fx, fy);
          const nx = -fx / W, ny = -fy / W, nz = 1 / W;
          st.n.set([px, py, z(px, py)], [nx * 0.6, ny * 0.6, nz * 0.6]);
          st.h.at([px, py, z(px, py) + 0.02]);
          st.lab.set([px + nx * 0.62, py + ny * 0.62, z(px, py) + nz * 0.62], tx`\(K=${nm(gaussQuantities(bb, px, py).Kp, 3)}\)`);
          draw2d();
        },
        fallback() { st.flat = true; draw2d(); },
      });
      if (!st.__v3 && !st.flat) draw2d();
    },
  };

  /* ================= models for experiments 4 to 6 (pure mathematics, no DOM) ================= */
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len3 = (a) => Math.sqrt(dot3(a, a)), unit = (a) => mul(a, 1 / (len3(a) || 1));
  // 4. space curves r(t) on [t0, t1]
  const HA = 1, HB = 0.35;
  const SPACE = [
    { r: (t) => [HA * Math.cos(t), HA * Math.sin(t), HB * t], t: [-2 * PI, 2 * PI] },
    { r: (t) => [0.6 * (2 + Math.cos(3 * t)) * Math.cos(2 * t), 0.6 * (2 + Math.cos(3 * t)) * Math.sin(2 * t), 0.6 * Math.sin(3 * t)], t: [0, TAU] },
    { r: (t) => [0.8 * (1 + Math.cos(t)) - 0.8, 0.8 * Math.sin(t), 1.6 * Math.sin(t / 2)], t: [0, 2 * TAU] },
  ];
  // Frenet frame, curvature and torsion from the first three derivatives
  const frenet = (r, t) => {
    const h = 2e-3, p = r(t), d1 = mul(sub(r(t + h), r(t - h)), 1 / (2 * h)), d2 = mul(add(sub(r(t + h), mul(p, 2)), r(t - h)), 1 / (h * h));
    const d3 = mul(add(sub(sub(r(t + 2 * h), mul(r(t + h), 2)), mul(r(t - h), -2)), mul(r(t - 2 * h), -1)), 1 / (2 * h ** 3));
    const c = cross(d1, d2), sp = len3(d1), kap = len3(c) / sp ** 3, tau = dot3(c, d3) / dot3(c, c);
    const T3 = unit(d1), B3 = unit(c), N3 = cross(B3, T3);
    return { p, T: T3, N: N3, B: B3, kap, tau, speed: sp };
  };
  // 5. surfaces x(u, v): ellipsoid, torus, hyperboloid of one sheet; fundamental forms by central differences
  const SURF = [
    { x: (u, v) => [1.6 * Math.cos(v) * Math.cos(u), 1.1 * Math.cos(v) * Math.sin(u), 0.8 * Math.sin(v)], v: (s) => s * 1.35 },
    { x: (u, v) => [(1.5 + 0.6 * Math.cos(v)) * Math.cos(u), (1.5 + 0.6 * Math.cos(v)) * Math.sin(u), 0.6 * Math.sin(v)], v: (s) => s * PI },
    { x: (u, v) => [0.8 * Math.cosh(v) * Math.cos(u), 0.8 * Math.cosh(v) * Math.sin(u), 0.8 * Math.sinh(v)], v: (s) => s * 1.2 },
  ];
  const forms = (X, u, v) => {
    const h = 1e-3, p = X(u, v);
    const xu = mul(sub(X(u + h, v), X(u - h, v)), 1 / (2 * h)), xv = mul(sub(X(u, v + h), X(u, v - h)), 1 / (2 * h));
    const xuu = mul(add(sub(X(u + h, v), mul(p, 2)), X(u - h, v)), 1 / (h * h)), xvv = mul(add(sub(X(u, v + h), mul(p, 2)), X(u, v - h)), 1 / (h * h));
    const xuv = mul(add(sub(X(u + h, v + h), X(u + h, v - h)), sub(X(u - h, v - h), X(u - h, v + h))), 1 / (4 * h * h));
    const n = unit(cross(xu, xv)), E = dot3(xu, xu), F = dot3(xu, xv), G = dot3(xv, xv), Lf = dot3(xuu, n), M = dot3(xuv, n), N = dot3(xvv, n);
    const det = E * G - F * F, K = (Lf * N - M * M) / det, H = (E * N - 2 * F * M + G * Lf) / (2 * det), disc = Math.sqrt(Math.max(0, H * H - K)), k1 = H + disc, k2 = H - disc;
    // principal directions: kernel of II - k I in (u, v) coordinates, mapped to 3D
    const dirOf = (k) => { const a = Lf - k * E, b = M - k * F, c = N - k * G; let du, dv; if (Math.abs(a) + Math.abs(b) > Math.abs(b) + Math.abs(c)) { du = -b; dv = a; } else { du = -c; dv = b; } if (Math.abs(du) + Math.abs(dv) < 1e-12) { du = 1; dv = 0; } return unit(add(mul(xu, du), mul(xv, dv))); };
    let e1 = dirOf(k1), e2 = cross(n, e1);
    if (disc < 1e-6) { e1 = unit(xu); e2 = cross(n, e1); }
    return { p, n, xu, xv, E, F, G, L: Lf, M, N, K, H, k1, k2, e1, e2 };
  };
  // the normal section: the curve that the plane through p spanned by n and w cuts from the surface, traced both ways
  // from p on the implicit equation of each surface (predictor step along the curve, Newton correction back onto it)
  const IMPL = [
    { F: ([x, y, z]) => x * x / 2.56 + y * y / 1.21 + z * z / 0.64 - 1, g: ([x, y, z]) => [x / 1.28, y / 0.605, z / 0.32] },
    { F: ([x, y, z]) => (Math.hypot(x, y) - 1.5) ** 2 + z * z - 0.36, g: ([x, y, z]) => { const r = Math.hypot(x, y) || 1e-9, k = 2 * (r - 1.5) / r; return [k * x, k * y, 2 * z]; } },
    { F: ([x, y, z]) => x * x + y * y - z * z - 0.64, g: ([x, y, z]) => [2 * x, 2 * y, -2 * z], zMax: 0.8 * Math.sinh(1.2) },
  ];
  const normalSection = (si, p, n, w, len = 12, h = 0.025) => {
    const I = IMPL[si], at = (a, b) => add(p, add(mul(w, a), mul(n, b))), G = (a, b) => { const g = I.g(at(a, b)); return [dot3(g, w), dot3(g, n)]; };
    const run = (sg) => {
      let a = 0, b = 0, d = [sg, 0]; const out = [];
      for (let s = 0; s < len; s += h) {
        const g = G(a, b), l = Math.hypot(g[0], g[1]) || 1e-9; let t = [-g[1] / l, g[0] / l]; if (t[0] * d[0] + t[1] * d[1] < 0) t = [-t[0], -t[1]]; d = t;
        a += h * t[0]; b += h * t[1];
        for (let k = 0; k < 4; k++) { const e = I.F(at(a, b)), q = G(a, b), m = q[0] * q[0] + q[1] * q[1] || 1e-9; a -= e * q[0] / m; b -= e * q[1] / m; }
        const P = at(a, b); if (I.zMax && Math.abs(P[2]) > I.zMax) break;
        out.push(P); if (s > 6 * h && Math.hypot(a, b) < 0.75 * h) return { pts: out, closed: true };
      }
      return { pts: out, closed: false };
    };
    const A = run(1); if (A.closed) return { pts: [p, ...A.pts.slice(0, -1)], closed: true };
    return { pts: [...run(-1).pts.reverse(), p, ...A.pts], closed: false };
  };
  const euler = (k1, k2, th) => k1 * Math.cos(th) ** 2 + k2 * Math.sin(th) ** 2;
  // 6. geodesic triangles on a sphere of radius R: angles from tangent vectors, area from the excess and from Van Oosterom and Strackee
  const triAngles = (A, B, C) => { const ang = (P, Q, Rr) => { const t1 = unit(sub(Q, mul(P, dot3(P, Q)))), t2 = unit(sub(Rr, mul(P, dot3(P, Rr)))); return Math.acos(Math.max(-1, Math.min(1, dot3(t1, t2)))); }; return [ang(A, B, C), ang(B, C, A), ang(C, A, B)]; };
  const triExcess = (A, B, C) => 2 * Math.atan2(Math.abs(dot3(A, cross(B, C))), 1 + dot3(A, B) + dot3(B, C) + dot3(C, A));
  const slerp = (P, Q, s) => { const w = Math.acos(Math.max(-1, Math.min(1, dot3(P, Q)))); if (w < 1e-9) return P; return add(mul(P, Math.sin((1 - s) * w) / Math.sin(w)), mul(Q, Math.sin(s * w) / Math.sin(w))); };

  window.LabModels = window.LabModels || {};
  window.LabModels['differential-geometry'] = { geodesic, rho, Kt, TR, Tr, gaussQuantities, SPACE, HA, HB, frenet, SURF, forms, IMPL, normalSection, euler, triAngles, triExcess, slerp, dot3, cross, unit };

  /* ---------- 4. the Frenet-Serret frame of a space curve (3D) ---------- */
  const CNAME = [['helix', 'らせん'], ['trefoil knot', '三葉結び目'], ["Viviani's curve", 'ヴィヴィアーニの曲線']];
  function curveSamples(ci) {
    const C = SPACE[ci], n = 600, ts = L.seq(n + 1, (i) => C.t[0] + (C.t[1] - C.t[0]) * i / n), P = ts.map(C.r), s = [0];
    for (let i = 1; i <= n; i++) s.push(s[i - 1] + len3(sub(P[i], P[i - 1])));
    const F = ts.map((t) => frenet(C.r, t));
    return { ts, P, s, F };
  }
  D['dg-frenet'] = {
    three: true,
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, ci = Math.round(v.curve), at = v.at;
      if (st.ci !== ci) { st.ci = ci; st.cs = curveSamples(ci); }
      const CS = st.cs, C = SPACE[ci], t = C.t[0] + (C.t[1] - C.t[0]) * at, Fr = frenet(C.r, t), i0 = Math.round(at * 600);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, '');
        st.g2 = L.h('div', '', st.c2);
        st.animHost = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`The ${CNAME[ci][0]} with its moving frame \(\mathbf T,\mathbf N,\mathbf B\), the osculating plane and the osculating circle. Drag the gold point along the curve.`, tx`${CNAME[ci][1]}と動標構 \(\mathbf T,\mathbf N,\mathbf B\)、接触平面、接触円。金色の点を曲線に沿ってドラッグしてください。`));
      L.setText(st.cap2, T(tx`Curvature \(\kappa\) and torsion \(\tau\) against arc length \(s\)`, tx`弧長 \(s\) に対する曲率 \(\kappa\) と捩率 \(\tau\)`));
      const side = (k) => {
        st.g2.replaceChildren();
        const K = CS.F.map((q) => q.kap), Tq = CS.F.map((q) => q.tau), top = Math.max(...K, ...Tq.map(Math.abs)) * 1.15, bot = Math.min(0, ...Tq) * 1.15;
        const g = L.fig(st.g2, { x: [0, CS.s[600]], y: [bot - 0.05, top], aspect: 0.78, maxH: 360, xlabel: tx`\(s\)` });
        g.hline(0, { c: 'ink', w: 1, op: 0.5, layer: 'under' });
        g.line(CS.s.map((s, i) => [s, K[i]]), { c: 'c4', w: 2.4 });
        g.line(CS.s.map((s, i) => [s, Tq[i]]), { c: 'c2', w: 2.4, dash: '6 4' });
        g.vline(CS.s[k], { c: 'hl', w: 1.4 });
        g.dot(CS.s[k], K[k], { c: 'hl', r: 5.5 }); g.dot(CS.s[k], Tq[k], { c: 'hl', r: 5.5 });
      };
      side(i0);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`tangent \(\mathbf T\)`, tx`接ベクトル \(\mathbf T\)`) }, { c: 'c3', label: T(tx`normal \(\mathbf N\)`, tx`主法線 \(\mathbf N\)`) }, { c: 'c2', label: T(tx`binormal \(\mathbf B\); torsion \(\tau\) (dashed, right)`, tx`従法線 \(\mathbf B\)、捩率 \(\tau\)（右の破線）`) }, { c: 'c4', label: T(tx`curvature \(\kappa\) (right)`, tx`曲率 \(\kappa\)（右）`) }, { c: 'hl', label: T('osculating circle', '接触円') }]);
      ctx.readout([
        { k: tx`\(\kappa\)`, v: fmt(Fr.kap, 4), tone: 'key' },
        { k: tx`\(\tau\)`, v: fmt(Fr.tau, 4), tone: 'key' },
        { k: T(tx`radius of curvature \(1/\kappa\)`, tx`曲率半径 \(1/\kappa\)`), v: Fr.kap > 1e-6 ? fmt(1 / Fr.kap, 3) : tx`\(\infty\)` },
        { k: T(tx`arc length \(s\)`, tx`弧長 \(s\)`), v: fmt(CS.s[i0], 3) },
      ].concat(ci === 0 ? [{ k: T(tx`helix: \(\frac{a}{a^2+b^2}\), \(\frac{b}{a^2+b^2}\)`, tx`らせん：\(\frac{a}{a^2+b^2}\)、\(\frac{b}{a^2+b^2}\)`), v: `${fmt(HA / (HA * HA + HB * HB), 4)}, ${fmt(HB / (HA * HA + HB * HB), 4)}` }] : []),
      ci === 0 ? T('A helix is the only curve with constant nonzero curvature and torsion: the frame turns at a steady rate everywhere.', 'らせんは曲率と捩率がどちらも一定で0でない唯一の曲線で、標構はどこでも一定の速さで回ります。')
        : ci === 1 ? T(tx`The torsion changes sign where the knot passes from rising to falling: \(\tau\) measures how fast the osculating plane twists.`, tx`結び目が上りから下りに変わる所で捩率の符号が変わります。\(\tau\) は接触平面のねじれの速さを測ります。`)
          : T(tx`Viviani's curve lies on a sphere of radius \(1.6\) and on a cylinder; the frame shows how it leaves every plane.`, tx`ヴィヴィアーニの曲線は半径 \(1.6\) の球面と円柱面の上にあります。標構はこの曲線がどの平面からも離れていく様子を示します。`));
      const place = (k, S) => {
        const q = CS.F[k], p = q.p, sc = 0.85;
        st.aT.set(p, mul(q.T, sc)); st.aN.set(p, mul(q.N, sc)); st.aB.set(p, mul(q.B, sc));
        const R = 1 / Math.max(q.kap, 1e-6), ctr = add(p, mul(q.N, R));
        st.circ.update(q.kap > 0.05 ? L.seq(97, (j) => { const a = j / 96 * TAU; return add(ctr, add(mul(q.N, -R * Math.cos(a)), mul(q.T, R * Math.sin(a)))); }) : [p, add(p, mul(q.T, 0.01))]);
        st.plane.position.set(...p); st.plane.lookAt(...add(p, q.B));
        st.lT.set(add(p, mul(q.T, sc + 0.13))); st.lN.set(add(p, mul(q.N, sc + 0.13))); st.lB.set(add(p, mul(q.B, sc + 0.13)));
        st.h.at(p);
        S.invalidate();
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 480, camera: [4.2, -5.2, 3.2], target: [0, 0, 0], fov: 34,
        init(S) {
          st.flat = false; st.S = S; st.cid = -1;
          st.curve = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'ink', r: 0.034, radial: 16 });
          st.aT = S.arrow([0, 0, 0], [1, 0, 0], { c: 'c1', r: 0.026 }); st.aN = S.arrow([0, 0, 0], [0, 1, 0], { c: 'c3', r: 0.026 }); st.aB = S.arrow([0, 0, 0], [0, 0, 1], { c: 'c2', r: 0.026 });
          const lab = (s, c) => S.label(s, [0, 0, 0], { align: 'middle', dy: 8, c });
          st.lT = lab(tx`\(\mathbf T\)`, 'c1'); st.lN = lab(tx`\(\mathbf N\)`, 'c3'); st.lB = lab(tx`\(\mathbf B\)`, 'c2');
          st.circ = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.018 });
          st.plane = S.disc([0, 0, 0], [0, 0, 1], 1, { c: 'c3', opacity: 0.2, coat: 0 });
          [st.aT, st.aN, st.aB, st.circ].forEach((g) => g.traverse((m) => { m.castShadow = false; }));   // only the curve, which stays put, casts a shadow
          st.h = S.handle([0, 0, 0], { c: 'hl', r: 0.07, facing: true, onDrag: (q) => { let best = 0, bd = Infinity; st.cs.P.forEach((P, i) => { const d = (P[0] - q.x) ** 2 + (P[1] - q.y) ** 2 + (P[2] - q.z) ** 2; if (d < bd) { bd = d; best = i; } }); ctx.set('at', best / 600); return st.cs.P[best]; } });
        },
        update(S) {
          if (st.cid !== ci) { st.cid = ci; st.curve.update(CS.P); const P = CS.P.filter((_, i) => i % 10 === 0); CS.F.forEach((q, i) => { if (i % 60 === 30) P.push(add(q.p, mul(q.T, 0.9)), add(q.p, mul(q.B, 0.9))); }); frame(S, P, [[4.6, -1.0, 3.5], [2.6, -3.4, 5.2], [4.6, -3.6, 2.7]][ci], [-0.8, 0.8, -0.8, 0.84]); }
          place(i0, S);
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f = L.fig(st.v3, { x: [-2.6, 2.6], y: [-2.6, 2.6], equal: true, maxH: 400, axes: false });
          const pr = (p) => [p[0] * 0.94 - p[1] * 0.34, p[2] * 0.94 + (p[0] * 0.34 + p[1] * 0.94) * 0.3];
          f.line(CS.P.map(pr), { c: 'ink', w: 2.2 });
          const q = CS.F[i0], p0 = pr(q.p);
          [[q.T, 'c1'], [q.N, 'c3'], [q.B, 'c2']].forEach(([w, c]) => f.arrow(p0, pr(add(q.p, mul(w, 0.7))), { c, w: 2.4 }));
          f.dot(p0[0], p0[1], { c: 'hl', r: 6 });
        },
      });
      st.animHost.replaceChildren();
      st.anim = L.animator(st.animHost, (dt, tt) => {
        if (!st.S || st.flat || !st.aT) return false;
        const k = Math.min(600, Math.round(tt * 60)); place(k, st.S); side(k);
        if (k >= 600) { place(i0, st.S); side(i0); return false; }
        return true;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Run the frame along the curve', '標構を曲線に沿って動かす') });
    },
  };

  /* ---------- 5. principal curvatures and Euler's formula on a surface (3D) ---------- */
  const SNAME = [['ellipsoid', '楕円面'], ['torus', 'トーラス'], ['hyperboloid of one sheet', '一葉双曲面']];
  D['dg-principal'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, si = Math.round(v.surface), Sf = SURF[si], u = rad(v.u), vv = Sf.v(v.lat), th = rad(v.dir);
      const Q = forms(Sf.x, u, vv), w = add(mul(Q.e1, Math.cos(th)), mul(Q.e2, Math.sin(th))), kn = euler(Q.k1, Q.k2, th);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, '');
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`The ${SNAME[si][0]}, colored by Gaussian curvature, with the normal \(\mathbf n\), the principal directions \(\mathbf e_1,\mathbf e_2\) and a direction at angle \(\theta\) from \(\mathbf e_1\). The normal plane cuts the surface along the dark curve, the normal section; the gold circle is its circle of curvature at the point.`, tx`${SNAME[si][1]}（ガウス曲率で色分け）と法線 \(\mathbf n\)、主方向 \(\mathbf e_1,\mathbf e_2\)、\(\mathbf e_1\) から角 \(\theta\) の方向。法平面が曲面を切る濃い色の曲線が法断面で、金色の円はその点での曲率円です。`));
      L.setText(st.cap2, T(tx`Euler's formula: the normal curvature \(\kappa_n(\theta)=\kappa_1\cos^2\theta+\kappa_2\sin^2\theta\) lies between the principal curvatures`, tx`オイラーの公式：法曲率 \(\kappa_n(\theta)=\kappa_1\cos^2\theta+\kappa_2\sin^2\theta\) は2つの主曲率の間にあります`));
      st.g2.replaceChildren();
      const lo = Math.min(0, Q.k2) - 0.15, hi = Math.max(0, Q.k1) + 0.15;
      const g = L.fig(st.g2, { x: [0, 180], y: [lo, hi], aspect: 0.78, maxH: 360, xlabel: T(tx`direction \(\theta\) (degrees)`, tx`方向 \(\theta\)（度）`), ylabel: tx`\(\kappa_n\)`, ticksX: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [180, '180']] });
      g.hline(0, { c: 'ink', w: 1, op: 0.5, layer: 'under' });
      g.hline(Q.k1, { c: 'c1', w: 1.4, dash: '5 4' }); g.hline(Q.k2, { c: 'c3', w: 1.4, dash: '5 4' });
      g.line(L.sample(0, 180, 181, (d) => euler(Q.k1, Q.k2, rad(d))), { c: 'hl', w: 2.6 });
      g.dot(v.dir, kn, { c: 'hl', r: 6 });
      g.text(178, Q.k1, tx`\(\kappa_1\)`, { anchor: 'end', dy: -6, small: true, c: 'c1', layer: 'main' });
      g.text(92, Q.k2, tx`\(\kappa_2\)`, { anchor: 'start', dy: Q.k2 < lo + 0.2 ? -6 : 14, small: true, c: 'c3', layer: 'main' });
      g.handle(v.dir, kn, { c: 'hl', axis: 'x', bounds: [0, 180, lo, hi], label: T('Direction', '方向'), onDrag: (x) => ctx.set('dir', x) });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'ink', label: T(tx`unit normal \(\mathbf n\), and the normal section`, tx`単位法線 \(\mathbf n\) と法断面`) }, { c: 'c1', label: T(tx`principal direction \(\mathbf e_1\), curvature \(\kappa_1\)`, tx`主方向 \(\mathbf e_1\)、曲率 \(\kappa_1\)`) }, { c: 'c3', label: T(tx`principal direction \(\mathbf e_2\), curvature \(\kappa_2\)`, tx`主方向 \(\mathbf e_2\)、曲率 \(\kappa_2\)`) }, { c: 'hl', label: T(tx`direction \(\theta\), its circle of curvature and \(\kappa_n(\theta)\)`, tx`方向 \(\theta\)、その曲率円と \(\kappa_n(\theta)\)`) }, { kind: 'fill', c: 'pos', label: tx`\(K>0\)` }, { kind: 'fill', c: 'neg', label: tx`\(K<0\)` }]);
      ctx.readout([
        { k: tx`\(E,F,G\)`, v: `${fmt(Q.E, 3)}, ${fmt(Q.F, 3)}, ${fmt(Q.G, 3)}` },
        { k: tx`\(L,M,N\)`, v: `${fmt(Q.L, 3)}, ${fmt(Q.M, 3)}, ${fmt(Q.N, 3)}` },
        { k: tx`\(\kappa_1,\kappa_2\)`, v: `${fmt(Q.k1, 3)}, ${fmt(Q.k2, 3)}`, tone: 'key' },
        { k: tx`\(K=\kappa_1\kappa_2\), \(H=\tfrac12(\kappa_1+\kappa_2)\)`, v: `${fmt(Q.K, 3)}, ${fmt(Q.H, 3)}` },
        { k: tx`\(\kappa_n(\theta)\)`, v: fmt(kn, 3) },
      ], Q.K > 1e-6 ? T('Elliptic point: every normal section bends the same way, toward or away from the normal.', '楕円点です。どの法断面も法線に対して同じ側に曲がります。') : Q.K < -1e-6 ? T(tx`Hyperbolic point: \(\kappa_n\) changes sign, and vanishes in the two asymptotic directions \(\tan^2\theta=-\kappa_1/\kappa_2\).`, tx`双曲点です。\(\kappa_n\) は符号を変え、2つの漸近方向 \(\tan^2\theta=-\kappa_1/\kappa_2\) で \(0\) になります。`) : T('Parabolic point: one principal curvature is zero.', '放物点です。主曲率の一方が0です。'));
      const draw = (S) => {
        const s = 0.75, tip = (d, k) => add(Q.p, mul(d, k + 0.12)), out = add(Q.p, mul(Q.n, 0.015));
        st.an.set(Q.p, mul(Q.n, s)); st.a1.set(out, mul(Q.e1, s)); st.a2.set(out, mul(Q.e2, s)); st.aw.set(out, mul(w, s * 1.15));
        st.ln.set(tip(Q.n, s)); st.l1.set(tip(Q.e1, s)); st.l2.set(tip(Q.e2, s));
        // the circle of curvature in the normal plane; a nearly straight section gets a long arc of it instead
        const R = Math.abs(kn) > 1e-3 ? 1 / kn : 0, span = R ? Math.min(PI, 1.35 / Math.abs(R)) : 0;
        const oc = R ? L.seq(121, (j) => { const a = (j / 60 - 1) * span; return add(Q.p, add(mul(Q.n, R * (1 - Math.cos(a))), mul(w, Math.abs(R) * Math.sin(a)))); }) : [add(Q.p, mul(w, -1.35)), add(Q.p, mul(w, 1.35))];
        const big = Math.abs(R) > 1.7 || !R, ring = big ? oc : L.seq(121, (j) => { const a = j / 120 * TAU; return add(Q.p, add(mul(Q.n, R * (1 - Math.cos(a))), mul(w, Math.abs(R) * Math.sin(a)))); });
        st.oc.update(ring); st.ocg.update(ring);
        const sec = normalSection(si, Q.p, Q.n, w), sp = sec.closed ? [...sec.pts, sec.pts[0]] : sec.pts;
        st.sec.update(sp); st.secg.update(sp);
        st.plane.position.set(...Q.p); st.plane.lookAt(...add(Q.p, cross(Q.n, w)));
        st.pt.at(Q.p); S.invalidate();
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 480, camera: [5.6, -2.4, 3.2], target: [0, 0, 0], fov: 34,
        init(S) {
          st.flat = false; st.sid = -1;
          st.surf = S.surface((a, b) => [0, 0, 0], { u: [0, TAU], v: [-1, 1], nu: 144, nv: 90, colour: () => S.colour('muted'), rough: 0.5, coat: 0.3, wire: true, wireEvery: 9, wireEveryV: 9, wireOpacity: S.dark ? 0.16 : 0.12 });
          st.an = S.arrow([0, 0, 0], [0, 0, 1], { c: 'ink', r: 0.02 }); st.a1 = S.arrow([0, 0, 0], [1, 0, 0], { c: 'c1', r: 0.022 }); st.a2 = S.arrow([0, 0, 0], [0, 1, 0], { c: 'c3', r: 0.022 }); st.aw = S.arrow([0, 0, 0], [1, 0, 0], { c: 'hl', r: 0.022 });
          const lab = (s, c) => S.label(s, [0, 0, 0], { align: 'middle', dy: 8, c });
          st.ln = lab(tx`\(\mathbf n\)`, 'ink'); st.l1 = lab(tx`\(\mathbf e_1\)`, 'c1'); st.l2 = lab(tx`\(\mathbf e_2\)`, 'c3');
          // the part of each curve inside or behind the surface shows through as a pale copy
          const ghost = (c, r, op) => { const m = S.tube([[0, 0, 0], [0, 0, 0.01]], { c, r, opacity: op, coat: 0 }); m.material.depthTest = false; m.renderOrder = 4; return m; };
          st.ocg = ghost('hl', 0.013, 0.32); st.secg = ghost('ink', 0.009, 0.16);
          st.oc = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.02 });
          st.sec = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'ink', r: 0.015, segments: 500 });
          st.plane = S.add(new S.THREE.Mesh(new S.THREE.CircleGeometry(0.98, 64), S.mat('hl', { opacity: 0.16, coat: 0 })));
          st.pt = S.sphere([0, 0, 0], 0.055, { c: 'hl' });
        },
        update(S) {
          if (st.sid !== si) {
            st.sid = si; const ks = [];
            for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) ks.push(Math.abs(forms(Sf.x, TAU * i / 12, Sf.v(-1 + 2 * j / 12)).K));
            const km = Math.max(...ks) || 1;
            // the ellipsoid is drawn right up to its poles, where (u, v) coordinates degenerate, so K is read just beside them
            const Vv = si === 0 ? (b) => b * PI / 2 : Sf.v, Vk = si === 0 ? (b) => L.clamp(b * PI / 2, -1.5, 1.5) : Sf.v;
            st.surf.update((a, b) => Sf.x(a, Vv(b)), (a, b) => { const k = forms(Sf.x, a, Vk(b)).K / km; return S.cmap.div(0.95 * Math.sign(k) * Math.pow(Math.abs(k), 0.45)); });
            const P = []; for (let i = 0; i < 24; i++) for (let j = 0; j <= 8; j++) P.push(Sf.x(TAU * i / 24, Vv(j / 4 - 1)));
            // seen from beside the default point, well off the normal plane, so that the section and its circle open up
            const r0 = forms(Sf.x, rad(30), Sf.v(0.3)), w0 = add(mul(r0.e1, Math.cos(rad(30))), mul(r0.e2, 0.5)), k0 = 1 / euler(r0.k1, r0.k2, rad(30)); let m0 = cross(r0.n, w0); if (m0[2] < 0) m0 = mul(m0, -1);
            P.push(add(r0.p, mul(r0.n, 0.95))); if (Math.abs(k0) < 1.7) for (let j = 0; j < 12; j++) P.push(add(r0.p, add(mul(r0.n, k0 * (1 - Math.cos(j * PI / 6))), mul(w0, k0 * Math.sin(j * PI / 6)))));
            frame(S, P, add(add(mul(r0.n, 0.5), mul(m0, 0.75)), [0, 0, 0.12]), [-0.88, 0.88, -0.8, 0.86]);
          }
          draw(S);
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f = L.fig(st.v3, { x: [0, 360], y: [-1, 1], aspect: 0.6, maxH: 360, xlabel: tx`\(u\) (degrees)`, ylabel: T('latitude', '緯度') });
          f.raster((a, b) => { const K = forms(Sf.x, rad(a), Sf.v(b)).K; return Math.max(-1, Math.min(1, K)); }, { cmap: 'div', res: 6 });
          f.dot(v.u, v.lat, { c: 'hl', r: 6 });
        },
      });
    },
  };

  /* ---------- 6. Gauss-Bonnet: a geodesic triangle on a sphere (3D) ---------- */
  D['dg-gauss-bonnet'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, R = v.R;
      st.V ||= [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(unit);
      const [A, B, C] = st.V, ang = triAngles(A, B, C), sum = ang[0] + ang[1] + ang[2], ex = triExcess(A, B, C), area = R * R * ex;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, '');
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`A triangle of great-circle arcs on a sphere of radius \(R=${nm(R, 1)}\), where \(K=1/R^2\). Drag the three gold corners.`, tx`半径 \(R=${nm(R, 1)}\) の球面上の大円の弧でできた三角形。ここで \(K=1/R^2\) です。金色の3つの頂点をドラッグしてください。`));
      L.setText(st.cap2, T(tx`Angle excess \(\alpha+\beta+\gamma-\pi\) against \(\iint K\,dA=\text{area}/R^2\): every geodesic triangle lies on the diagonal`, tx`角の超過 \(\alpha+\beta+\gamma-\pi\) と \(\iint K\,dA=\text{面積}/R^2\)：どの測地三角形も対角線上にあります`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [0, TAU], y: [0, TAU], equal: true, maxH: 340, xlabel: tx`\(\iint K\,dA\)`, ylabel: tx`\(\alpha+\beta+\gamma-\pi\)`, ticksX: [[0, '0'], [PI / 2, 'π/2'], [PI, 'π'], [3 * PI / 2, '3π/2'], [TAU, '2π']], ticksY: [[0, '0'], [PI / 2, 'π/2'], [PI, 'π'], [3 * PI / 2, '3π/2'], [TAU, '2π']] });
      g.line([[0, 0], [TAU, TAU]], { c: 'muted', w: 1.6, dash: '6 4' });
      g.dot(area / (R * R), sum - PI, { c: 'hl', r: 7 });
      g.text(TAU, TAU, T('Gauss–Bonnet', 'ガウス・ボンネ'), { anchor: 'end', dx: -10, dy: 16, small: true, c: 'muted', layer: 'main' });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'hl', label: T('geodesic triangle and its corners', '測地三角形とその頂点') }, { kind: 'fill', c: 'c1', label: T('the enclosed region', '囲まれた領域') }, { c: 'muted', dash: true, label: T(tx`\(\alpha+\beta+\gamma-\pi=\iint K\,dA\)`, tx`\(\alpha+\beta+\gamma-\pi=\iint K\,dA\)`) }]);
      const deg = (x) => fmt(x * 180 / PI, 4);
      ctx.readout([
        { k: tx`\(\alpha,\beta,\gamma\)`, v: `${deg(ang[0])}°, ${deg(ang[1])}°, ${deg(ang[2])}°` },
        { k: tx`\(\alpha+\beta+\gamma\)`, v: `${deg(sum)}°`, tone: 'key' },
        { k: T('area', '面積'), v: fmt(area, 4) },
        { k: tx`\(\iint K\,dA=\text{area}/R^2\)`, v: fmt(ex, 4), tone: 'good' },
        { k: tx`\(\iint_{S^2}K\,dA=4\pi=2\pi\chi\)`, v: fmt(4 * PI, 4) },
      ], T(tx`The excess does not depend on \(R\): shrinking the sphere shrinks the area by \(R^2\) and raises \(K\) by the same factor. On a plane, \(K=0\) and the angles add to exactly \(\pi\).`, tx`超過は \(R\) によりません。球を縮めると面積は \(R^2\) 倍に減り、\(K\) は同じ倍率で増えるからです。平面では \(K=0\) で、角の和はちょうど \(\pi\) です。`));
      const arc = (P, Q2) => L.seq(41, (j) => mul(slerp(P, Q2, j / 40), R * 1.005));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 460, camera: [3.5, 2.7, 2.7], target: [0, 0, 0], fov: 36, keyDir: [0.7, 0.15, 1.35],
        init(S) {
          st.flat = false; st.R = null; st.fk = null;
          const pale = S.colour('plate').clone().lerp(S.colour('muted'), S.dark ? 0.34 : 0.26);
          st.sph = S.sphere([0, 0, 0], 1, { c: pale, rough: 0.4, coat: 0.45 });
          st.sph.geometry.dispose(); st.sph.geometry = new S.THREE.SphereGeometry(1, 160, 96);
          const G = [], ll = (a, b) => [1.0015 * Math.cos(b) * Math.cos(a), 1.0015 * Math.cos(b) * Math.sin(a), 1.0015 * Math.sin(b)];
          for (let i = 0; i < 12; i++) for (let j = 0; j < 60; j++) G.push([ll(TAU * i / 12, PI * (j / 60 - 0.5)), ll(TAU * i / 12, PI * ((j + 1) / 60 - 0.5))]);
          for (let k = -2; k <= 2; k++) for (let j = 0; j < 96; j++) G.push([ll(TAU * j / 96, k * PI / 6), ll(TAU * (j + 1) / 96, k * PI / 6)]);
          st.net = S.lines(G, { c: 'ink', opacity: S.dark ? 0.2 : 0.14, w: 1.1 });
          st.sides = [0, 1, 2].map(() => S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.02 }));
          st.arcs = [0, 1, 2].map(() => S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'ink', r: 0.011 }));
          st.fill = S.surface((a, b) => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 48, nv: 48, c: 'c1', opacity: 0.62, rough: 0.4, coat: 0.45 });
          st.hs = [0, 1, 2].map((i) => S.handle(mul(st.V[i], R), { c: 'hl', r: 0.06, sphere: [[0, 0, 0], R], onDrag: (q) => { const p = unit([q.x, q.y, q.z]); st.V[i] = p; ctx.redraw(); return mul(p, R * 1.01); } }));
          st.labs = [0, 1, 2].map(() => S.label('', [0, 0, 0], { align: 'middle', to: [0, 0, 0] }));
        },
        update(S) {
          if (st.R !== R) { st.R = R; st.sph.scale.setScalar(R); st.net.scale.setScalar(R); st.hs.forEach((h) => { h.userData.handle.sphere = [[0, 0, 0], R]; }); }
          if (st.fk !== R) {   // the camera backs off only part of the way as R grows, so the sphere is seen to grow and still fits
            const P = [], q = 0.7 + 0.6 * R, first = st.fk === null; st.fk = R; for (let i = 0; i < 24; i++) for (let j = 0; j <= 8; j++) { const a = TAU * i / 24, b = PI * (j / 8 - 0.5); P.push([q * Math.cos(b) * Math.cos(a), q * Math.cos(b) * Math.sin(a), q * Math.sin(b)]); }
            frame(S, P, [3.5, 2.7, 2.6], [-0.92, 0.92, -0.9, 0.9], !first);
          }
          const V = st.V;
          V.forEach((p, i) => {   // the arc that marks each angle, drawn at a fixed angular distance from its corner
            const a = V[(i + 1) % 3], b = V[(i + 2) % 3], t1 = unit(sub(a, mul(p, dot3(p, a)))), t2 = sub(b, mul(p, dot3(p, b))), e2 = unit(sub(t2, mul(t1, dot3(t2, t1)))), e = 0.2;
            st.arcs[i].update(L.seq(25, (j) => { const h = ang[i] * j / 24; return mul(add(mul(p, Math.cos(e)), mul(add(mul(t1, Math.cos(h)), mul(e2, Math.sin(h))), Math.sin(e))), R * 1.006); }));
          });
          [[0, 1], [1, 2], [2, 0]].forEach(([i, j], k) => st.sides[k].update(arc(V[i], V[j])));
          // fill: map the unit triangle (a, b) onto the spherical triangle and push it to the sphere
          st.fill.update((a, b) => { const p = add(add(mul(V[0], 1 - a), mul(V[1], a * (1 - b))), mul(V[2], a * b)); return mul(unit(p), R * 1.002); });
          V.forEach((p, i) => { st.hs[i].at(mul(p, R * 1.01)); st.labs[i].set(mul(unit(sub(p, mul(unit(add(add(V[0], V[1]), V[2])), 0.28))), R * 1.24), tx`\(${['\\alpha', '\\beta', '\\gamma'][i]}=${nm(ang[i] * 180 / PI, 1)}^\circ\)`).point(mul(p, R * 1.03)); });
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f = L.fig(st.v3, { x: [-1.2, 1.2], y: [-1.2, 1.2], equal: true, maxH: 380, axes: false });
          f.circle(0, 0, 1, { c: 'ink', w: 1.5 });
          const pr = (p) => [p[0] * 0.8 - p[1] * 0.6, p[2] * 0.9 + (p[0] * 0.6 + p[1] * 0.8) * 0.3];
          [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => f.line(L.seq(41, (k) => pr(slerp(st.V[i], st.V[j], k / 40))), { c: 'hl', w: 2.4 }));
          st.V.forEach((p) => { const q = pr(p); f.dot(q[0], q[1], { c: 'hl', r: 6 }); });
        },
      });
    },
  };
})();
