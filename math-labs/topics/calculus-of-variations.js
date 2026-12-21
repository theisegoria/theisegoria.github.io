'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {}, tx = String.raw;
  const fig = (host, o) => { const f = L.fig(host, o); f.svg.setAttribute('data-ig-tex', 'off'); return f; };
  const PI = Math.PI, rad = (d) => d * PI / 180, deg = (r) => r * 180 / PI;
  // Composite Simpson rule on [a, b] with n (even) panels.
  const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const simpson = (fn, a, b, n = 400) => { const h = (b - a) / n; let s = fn(a) + fn(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * fn(a + i * h); return s * h / 3; };

  D['euler-lagrange'] = {
    render(ctx, v) {
      const g = 8, eps = v.bend, shape = Math.round(v.shape ?? 0);
      // variations eta(t) with eta(0) = eta(1) = 0, normalised to max |eta| = 1
      const ETA = [
        { f: (t) => Math.sin(PI * t), d: (t) => PI * Math.cos(PI * t), dd: (t) => -PI * PI * Math.sin(PI * t), th: 0.5 },
        { f: (t) => Math.sin(2 * PI * t), d: (t) => 2 * PI * Math.cos(2 * PI * t), dd: (t) => -4 * PI * PI * Math.sin(2 * PI * t), th: 0.25 },
        { f: (t) => 6.75 * t * t * (1 - t), d: (t) => 6.75 * (2 * t - 3 * t * t), dd: (t) => 6.75 * (2 - 6 * t), th: 2 / 3 },
      ][shape];
      const qs = (t) => 0.5 * g * t * (1 - t), qsd = (t) => 0.5 * g * (1 - 2 * t);
      const q = (t, e = eps) => qs(t) + e * ETA.f(t), qd = (t, e = eps) => qsd(t) + e * ETA.d(t);
      const S = (e) => simpson((t) => 0.5 * qd(t, e) ** 2 - g * q(t, e), 0, 1);
      const S0 = S(0), Se = S(eps), c2 = 0.5 * simpson((t) => ETA.d(t) ** 2, 0, 1);
      const row = L.h('div', 'lab-row', ctx.host);
      const col1 = L.h('div', 'lab-col', row), col2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', col1, T(tx`Height \(q(t)\) of a ball thrown up at \(t=0\) and caught at \(t=1\). Drag the orange handle to bend the trial path.`, tx`\(t=0\) で投げ上げ \(t=1\) で受け止めるボールの高さ \(q(t)\)。橙のハンドルで試行経路を曲げられます。`));
      const f = fig(col1, { x: [0, 1], y: [-1.15, 2.15], aspect: 0.72, maxH: 340, xlabel: tx`\(t\)`, ylabel: tx`\(q\)` });
      [-1, -0.5, 0.5, 1].forEach((e) => f.line(L.sample(0, 1, 80, (t) => q(t, e)), { c: 'muted', w: 1, op: 0.25, layer: 'under' }));
      f.line(L.sample(0, 1, 200, (t) => q(t, 0)), { c: 'c1', w: 2.6 });
      f.line(L.sample(0, 1, 200, (t) => q(t)), { c: 'hl', w: 3 });
      f.dot(0, 0, { c: 'ink', r: 5 }); f.dot(1, 0, { c: 'ink', r: 5 });
      f.text(0.5, qs(0.5), T('stationary path', '停留経路'), { c: 'c1', dy: eps > 0 ? 18 : -10, small: true });
      f.handle(ETA.th, q(ETA.th), { c: 'c2', label: T('Bend of the trial path', '試行経路の曲がり'), axis: 'y', bounds: [0, 1, -1.1, 2.1], onDrag: (x, y) => ctx.set('bend', (y - qs(ETA.th)) / ETA.f(ETA.th)) });
      // residual of the Euler-Lagrange equation along the trial path
      const rmax = Math.max(...L.seq(101, (i) => Math.abs(ETA.dd(i / 100)))) * 1.1;
      L.h('p', 'lab-cap', col1, T(tx`Euler–Lagrange residual \(\ddot q+g\) along the trial path (zero on the stationary path).`, tx`試行経路に沿ったオイラー・ラグランジュ方程式の残差 \(\ddot q+g\)（停留経路では \(0\)）。`));
      const r = fig(col1, { x: [0, 1], y: [-rmax, rmax], aspect: 0.3, minH: 140, maxH: 170, xlabel: tx`\(t\)`, ticksY: [[-Math.round(rmax * 0.8), fmt(-Math.round(rmax * 0.8), 0)], [0, '0'], [Math.round(rmax * 0.8), fmt(Math.round(rmax * 0.8), 0)]] });
      const res = L.sample(0, 1, 200, (t) => eps * ETA.dd(t));
      r.area(res, { c: 'c2', fo: 0.25 });
      r.line(res, { c: 'c2', w: 2 });
      // right: the action as a function of the bend
      L.h('p', 'lab-cap', col2, T(tx`The action \(S\) of every path in this one-parameter family.`, tx`この1パラメータ族の各経路の作用 \(S\)。`));
      const lo = S0 - 0.05 * c2, hi = S0 + c2 * 1.05;
      const a = fig(col2, { x: [-1, 1], y: [lo, hi], aspect: 0.9, maxH: 420, xlabel: T(tx`bend \(\varepsilon\)`, tx`曲がり \(\varepsilon\)`), ylabel: tx`\(S\)` });
      a.line(L.sample(-1, 1, 120, S), { c: 'ink', w: 2.2 });
      a.line([[-0.35, S0], [0.35, S0]], { c: 'c1', w: 1.6, dash: '5 4' });
      a.dot(0, S0, { c: 'c1', r: 6 });
      a.text(0, S0, tx`\(dS/d\varepsilon=0\)`, { dy: 20, c: 'c1', small: true });
      a.vline(eps, { c: 'hl', w: 1.2 });
      a.dot(eps, Se, { c: 'hl', r: 7 });
      a.hover((x) => (x < -1 || x > 1 ? null : { x, y: S(x), text: `ε = ${fmt(x, 2)}: S = ${fmt(S(x), 4)}` }));
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`Stationary path \(q^*(t)=4t(1-t)\)`, tx`停留経路 \(q^*(t)=4t(1-t)\)`) }, { c: 'hl', label: T(tx`Trial path \(q^*+\varepsilon\eta\)`, tx`試行経路 \(q^*+\varepsilon\eta\)`) }, { c: 'muted', label: T('Other members of the family', '族の他の経路') }, { kind: 'fill', c: 'c2', label: T(tx`Residual \(\ddot q+g\)`, tx`残差 \(\ddot q+g\)`) }]);
      ctx.readout([
        { k: tx`\(S[q^*]\)`, v: fmt(S0, 4), tone: 'good' },
        { k: tx`\(S[q^*+\varepsilon\eta]\)`, v: fmt(Se, 4), tone: 'key' },
        { k: tx`\(\Delta S\)`, v: fmt(Se - S0, 4) },
        { k: tx`\(\tfrac12\varepsilon^2\!\int\dot\eta^2dt\)`, v: fmt(eps * eps * c2, 4) },
      ], T(tx`With \(L=\tfrac12\dot q^2-gq\) and \(g=${g}\), the term linear in \(\varepsilon\) is \(-\varepsilon\int(\ddot q^*+g)\eta\,dt\), which vanishes because \(q^*\) solves the Euler–Lagrange equation \(\ddot q=-g\). What is left is the positive term \(\tfrac12\varepsilon^2\int\dot\eta^2dt\).`, tx`\(L=\tfrac12\dot q^2-gq\)、\(g=${g}\) では、\(\varepsilon\) の1次の項は \(-\varepsilon\int(\ddot q^*+g)\eta\,dt\) で、\(q^*\) がオイラー・ラグランジュ方程式 \(\ddot q=-g\) を満たすので消えます。残るのは正の項 \(\tfrac12\varepsilon^2\int\dot\eta^2dt\) です。`));
    },
  };

  // geodesic family on the unit sphere: latitude as a function of longitude, l in [-h, h]
  function geoModel(v) {
    const p0 = rad(v.latitude), dl = rad(v.arc), h = dl / 2;
    const A = Math.tan(p0) / Math.cos(h);
    const gc = (l) => Math.atan(A * Math.cos(l));
    // keep every path of the family on the sphere: it must not run past the pole
    const gap = Math.abs(gc(0) - p0), smax = gap > 1e-9 ? Math.min(2, 0.97 * (PI / 2 - Math.abs(p0)) / gap) : 2, s = Math.min(v.pull ?? 1, smax);
    const curve = (sv) => (l) => p0 + sv * (gc(l) - p0);
    const lenOf = (fn) => simpson((l) => { const e = 1e-5, d = (fn(l + e) - fn(l - e)) / (2 * e); return Math.sqrt(d * d + Math.cos(fn(l)) ** 2); }, -h, h, 200);
    const Lpar = dl * Math.cos(p0), Lgc = 2 * Math.asin(Math.min(1, Math.cos(p0) * Math.sin(h))), Ls = lenOf(curve(s));
    return { p0, dl, h, gc, smax, s, curve, lenOf, Lpar, Lgc, Ls, top: gc(0) };
  }
  // the globe with longitude 0 (the midpoint of the two cities) facing the -y direction
  const G3 = (l, p, r = 1) => [r * Math.cos(p) * Math.sin(l), -r * Math.cos(p) * Math.cos(l), r * Math.sin(p)];
  function geoFlatGlobe(host, M) {
    const { p0, h, gc, curve, s } = M;
    const gf = fig(host, { axes: false, x: [-1.15, 1.15], y: [-1.15, 1.15], equal: true, maxH: 360 });
    const tilt = L.clamp(p0 * 0.8, -1.1, 1.1);
    const proj = (l, p) => { const x = Math.cos(p) * Math.sin(l), y = Math.sin(p), z = Math.cos(p) * Math.cos(l); return [x, y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)]; };
    const draw3 = (pts, o) => { let seg = [], front = null; const flush = () => { if (seg.length > 1) gf.line(seg, Object.assign({}, o, front ? {} : { dash: '3 4', op: (o.op ?? 1) * 0.45 })); seg = []; }; pts.forEach(([l, p]) => { const [x, y, z] = proj(l, p), fr = z >= 0; if (front !== null && fr !== front) { seg.push([x, y]); flush(); } front = fr; seg.push([x, y]); }); flush(); };
    gf.circle(0, 0, 1, { c: 'muted', fill: true, fo: 0.05, w: 1.4 });
    for (let p = -60; p <= 60; p += 30) { const pts = L.sample(-PI, PI, 120, (l) => [l, rad(p)]); let seg = []; pts.forEach(([l, pp]) => { const [x, y, z] = proj(l, pp); if (z >= 0) seg.push([x, y]); else { if (seg.length > 1) gf.line(seg, { c: 'muted', w: 0.8, op: 0.4, layer: 'under' }); seg = []; } }); if (seg.length > 1) gf.line(seg, { c: 'muted', w: 0.8, op: 0.4, layer: 'under' }); }
    for (let l = -180; l < 180; l += 30) { const pts = L.sample(-PI / 2, PI / 2, 80, (pp) => [rad(l), pp]); let seg = []; pts.forEach(([ll, pp]) => { const [x, y, z] = proj(ll, pp); if (z >= 0) seg.push([x, y]); else { if (seg.length > 1) gf.line(seg, { c: 'muted', w: 0.8, op: 0.4, layer: 'under' }); seg = []; } }); if (seg.length > 1) gf.line(seg, { c: 'muted', w: 0.8, op: 0.4, layer: 'under' }); }
    const on = (fn) => L.sample(-h, h, 160, (l) => [l, fn(l)]);
    draw3(on(() => p0), { c: 'c2', w: 2.2, dash: '6 4' });
    draw3(on(gc), { c: 'c1', w: 2.6 });
    draw3(on(curve(s)), { c: 'hl', w: 2.6 });
    [-h, h].forEach((l) => { const [x, y] = proj(l, p0); gf.dot(x, y, { c: 'ink', r: 5.5 }); });
  }
  D.geodesic = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        L.h('p', 'lab-cap', st.c1, T('Longitude–latitude map. Drag the handle to vary the path between the two cities.', '経度・緯度の地図。ハンドルをドラッグして2都市間の経路を変えます。'));
        st.map = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, T('The same paths on the globe, with the plane of the great circle through the centre. Drag the gold point along its meridian, or drag elsewhere to turn the globe.', '同じ経路を地球儀上に表示し、中心を通る大円の平面も示します。金色の点は子午線に沿ってドラッグでき、それ以外の場所をドラッグすると地球儀が回ります。'));
        st.v3 = L.h('div', '', st.c2);
        st.lcap = L.h('p', 'lab-cap', st.frame, T('Length of the trial path as the pull varies: it is stationary, and smallest, at the great circle.', '引き寄せ量を変えたときの試行経路の長さ。大円で停留し、最小になります。'));
        st.len = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
      }
      const draw2d = (vv) => {
        const M = geoModel(vv), { p0, h, gc, smax, s, curve, lenOf, Lpar, Lgc, Ls, top } = M;
        st.map.replaceChildren(); st.len.replaceChildren(); st.leg.replaceChildren();
        const far = deg(curve(smax)(0)), ylo = L.clamp(Math.min(deg(p0), far) - 22, -90, 60), yhi = L.clamp(Math.max(deg(p0), far) + 22, -60, 90);
        const m = fig(st.map, { x: [-95, 95], y: [ylo, yhi], aspect: 0.8, maxH: 360, xlabel: T('longitude (°)', '経度（°）'), ylabel: T('latitude (°)', '緯度（°）'), ticksX: [-90, -45, 0, 45, 90].map((x) => [x, String(x).replace('-', '−')]), ticksY: [-90, -75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75, 90].filter((x) => x >= ylo && x <= yhi).map((x) => [x, String(x).replace('-', '−')]) });
        const inMap = (fn) => L.sample(-h, h, 160, (l) => [deg(l), deg(fn(l))]);
        [0, 0.5, 1.5, 2].filter((sv) => sv <= smax).forEach((sv) => m.line(inMap(curve(sv)), { c: 'muted', w: 1, op: 0.35 }));
        m.line(inMap(() => p0), { c: 'c2', w: 2.2, dash: '6 4' });
        m.line(inMap(gc), { c: 'c1', w: 2.6 });
        m.line(inMap(curve(s)), { c: 'hl', w: 2.6 });
        [-h, h].forEach((l) => m.dot(deg(l), deg(p0), { c: 'ink', r: 5.5 }));
        m.handle(0, deg(curve(s)(0)), { c: 'c2', axis: 'y', label: T('Trial path', '試行経路'), bounds: [-95, 95, ylo, yhi], onDrag: (x, y) => { if (Math.abs(top - p0) > 1e-6) ctx.set('pull', (rad(y) - p0) / (top - p0)); } });
        if (st.flat) { st.v3.replaceChildren(); geoFlatGlobe(st.v3, M); }
        const Ls_ = L.sample(0, smax, 60, (sv) => lenOf(curve(sv)));
        const ymin = Math.min(...Ls_.map((p) => p[1])), ymax = Math.max(...Ls_.map((p) => p[1]));
        const pad = Math.max(0.02, (ymax - ymin) * 0.15);
        const lf = fig(st.len, { x: [0, Math.max(smax, 1.2)], y: [ymin - pad, ymax + pad], aspect: 0.3, minH: 170, maxH: 220, xlabel: T(tx`pull toward the great circle (\(0\): parallel, \(1\): great circle)`, tx`大円への引き寄せ（\(0\)：緯線、\(1\)：大円）`), ylabel: T('length', '長さ') });
        lf.line(Ls_, { c: 'ink', w: 2 });
        lf.dot(0, Lpar, { c: 'c2', r: 5.5 }); lf.dot(1, Lgc, { c: 'c1', r: 6 }); lf.dot(s, Ls, { c: 'hl', r: 7 });
        L.legend(st.leg, [{ c: 'c2', dash: true, label: T('Parallel of latitude: straight on the map', '緯線：地図上では直線') }, { c: 'c1', label: T('Great circle: the geodesic', '大円：測地線') }, { c: 'hl', label: T('Trial path', '試行経路') }, { c: 'muted', label: T('Other paths in the family', '族の他の経路') }].concat(st.flat ? [] : [{ kind: 'fill', c: 'c1', label: T('Plane of the great circle, through the centre', '中心を通る大円の平面') }]));
        const km = (x) => `${fmt(x, 4)} (${Math.round(x * 6371).toLocaleString('en-US')} km)`;
        ctx.readout([
          { k: T('parallel', '緯線'), v: km(Lpar) },
          { k: T('great circle', '大円'), v: km(Lgc), tone: 'good' },
          { k: T('trial path', '試行経路'), v: km(Ls), tone: 'key' },
        ], (vv.pull > smax + 1e-9 ? T(tx`Pulls beyond \(${fmt(smax, 2)}\) would carry the path past the pole, so the family stops there. `, tx`\(${fmt(smax, 2)}\) を超える引き寄せでは経路が極を越えてしまうので、族はそこで止めます。`) : '') + (Math.abs(p0) < 1e-9 ? T('On the equator the parallel is itself a great circle, so every path in this family coincides.', '赤道では緯線自体が大円なので、この族の経路はすべて一致します。') : T('Lengths on the unit sphere, and on Earth with radius 6,371 km. The great circle bulges toward the nearer pole on the map, yet it is shorter.', '単位球面上の長さと、半径 6,371 km の地球上の長さです。大円は地図上では近い方の極へ膨らみますが、より短くなります。')));
        return M;
      };
      // look down from the pole side of the cities, a little off their meridian, so both arcs show their curvature
      const camFor = (vv) => G3(rad(-22), rad(L.clamp(vv.latitude + (vv.latitude >= 0 ? 38 : -38), -84, 84)), 4.6);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.9, maxH: 380, camera: camFor(v), target: [0, 0, 0], fov: 34,
        init(S) {
          st.flat = false;
          S.surface((l, p) => G3(l, p), { u: [-PI, PI], v: [-PI / 2, PI / 2], nu: 96, nv: 48, c: 'grid', rough: 0.85, coat: 0.1 });
          const segs = [];
          for (let p = -60; p <= 60; p += 30) for (let i = 0; i < 120; i++) segs.push([G3(-PI + L.TAU * i / 120, rad(p), 1.002), G3(-PI + L.TAU * (i + 1) / 120, rad(p), 1.002)]);
          for (let l = -180; l < 180; l += 30) for (let i = 0; i < 60; i++) segs.push([G3(rad(l), -PI / 2 + PI * i / 60, 1.002), G3(rad(l), -PI / 2 + PI * (i + 1) / 60, 1.002)]);
          S.lines(segs, { c: 'muted', opacity: S.dark ? 0.5 : 0.55 });
          S.label(T('N', '北極'), [0, 0, 1.12], { small: true, c: 'muted', align: 'middle', occlude: true });
          st.plane = S.disc([0, 0, 0], [0, 0, 1], 1.16, { c: 'c1', opacity: 0.12, rough: 0.9, coat: 0 });
          st.plane.userData.noOcclude = true;
          S.sphere([0, 0, 0], 0.03, { c: 'c1' });
          st.par = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', r: 0.011 });
          st.gct = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c1', r: 0.016 });
          st.tri = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.02, glow: 0.2 });
          st.cities = S.points([[0, 0, 0], [0, 0, 0]], { c: 'ink', r: 0.035, max: 2 });
          st.h = S.handle([0, 0, 1], { r: 0.05, sphere: [[0, 0, 0], 1.02], onDrag: (q) => {
            const M = st.M; if (!M) return null;
            const lat = Math.asin(L.clamp(q.z / 1.02, -1, 1));
            if (Math.abs(M.top - M.p0) > 1e-6) ctx.set('pull', (lat - M.p0) / (M.top - M.p0));
            const s = Math.min(ctx.state.__v3v?.pull ?? M.s, M.smax);
            return G3(0, M.curve(s)(0), 1.02);
          } });
          st.lat = `${v.latitude}|${v.arc}`;
        },
        update(S, vv) {
          const M = st.M = draw2d(vv), { p0, h, gc, curve, s } = M;
          const path = (fn, r) => L.sample(-h, h, 120, (l) => G3(l, fn(l), r));
          st.par.update(path(() => p0, 1.006));
          st.gct.update(path(gc, 1.008));
          st.tri.update(path(curve(s), 1.012));
          st.cities.update([G3(-h, p0, 1.01), G3(h, p0, 1.01)]);
          const nrm = cross3(G3(-h, p0), G3(h, p0));
          st.plane.lookAt(nrm[0], nrm[1], nrm[2]); S.invalidate();
          st.h.at(G3(0, curve(s)(0), 1.02));
          if (st.lat !== `${vv.latitude}|${vv.arc}`) { st.lat = `${vv.latitude}|${vv.arc}`; S.camera.position.set(...camFor(vv)); S.controls.update(); S.invalidate(); }
        },
        fallback(c, vv) { st.flat = true; st.cap2.textContent = T('The same paths on the globe (dashed where they pass behind).', '同じ経路を地球儀上に表示（裏側は破線）。'); draw2d(vv); },
      });
      if (!st.__v3 && !st.flat) draw2d(v);
    },
  };
  D['least-action'] = {
    render(ctx, v) {
      const spans = [PI / 2, 3 * PI / 4, 5 * PI / 4, 3 * PI / 2], TEX = [tx`\pi/2`, tx`3\pi/4`, tx`5\pi/4`, tx`3\pi/2`];
      const si = Math.round(v.span ?? 1), Tt = spans[si], k = Math.round(v.mode ?? 1), eps = v.amplitude;
      const qs = (t) => Math.sin(t) / Math.sin(Tt), qsd = (t) => Math.cos(t) / Math.sin(Tt);
      const eta = (kk) => (t) => Math.sin(kk * PI * t / Tt), etad = (kk) => (t) => kk * PI / Tt * Math.cos(kk * PI * t / Tt);
      const q = (t, e = eps, kk = k) => qs(t) + e * eta(kk)(t), qd = (t, e = eps, kk = k) => qsd(t) + e * etad(kk)(t);
      const S = (e, kk = k) => simpson((t) => 0.5 * (qd(t, e, kk) ** 2 - q(t, e, kk) ** 2), 0, Tt);
      const S0 = 0.5 / Math.tan(Tt), coef = (kk) => (Tt / 4) * ((kk * PI / Tt) ** 2 - 1);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`An oscillator, \(L=\tfrac12\dot q^2-\tfrac12q^2\), from \(q(0)=0\) to \(q(T)=1\) with \(T=${TEX[si]}\).`, tx`振動子 \(L=\tfrac12\dot q^2-\tfrac12q^2\) を \(q(0)=0\) から \(q(T)=1\) まで、\(T=${TEX[si]}\)。`));
      const yl = Math.max(1.6, Math.abs(1 / Math.sin(Tt)) + 1.2);
      const f = fig(c1, { x: [0, Tt], y: [-yl, yl], aspect: 0.8, maxH: 360, xlabel: tx`\(t\)`, ylabel: tx`\(q\)`, piX: true });
      [-1, -0.5, 0.5, 1].forEach((e) => f.line(L.sample(0, Tt, 100, (t) => q(t, e)), { c: 'muted', w: 1, op: 0.3, layer: 'under' }));
      f.line(L.sample(0, Tt, 200, (t) => q(t, 0)), { c: 'c1', w: 2.6 });
      f.line(L.sample(0, Tt, 200, (t) => q(t)), { c: 'hl', w: 3 });
      f.dot(0, 0, { c: 'ink', r: 5 }); f.dot(Tt, 1, { c: 'ink', r: 5 });
      // right: S(eps) - S* for the three modes
      L.h('p', 'lab-cap', c2, T(tx`Change of action \(\Delta S=S-S^*\) along three variations \(\eta_k=\sin(k\pi t/T)\).`, tx`3種類の変分 \(\eta_k=\sin(k\pi t/T)\) に沿った作用の変化 \(\Delta S=S-S^*\)。`));
      const cmax = Math.max(...[1, 2, 3].map((kk) => Math.abs(coef(kk))));
      const cmin = Math.min(0, ...[1, 2, 3].map(coef));
      const a = fig(c2, { x: [-1, 1], y: [cmin * 1.1 - 0.14 * cmax, cmax * 1.18], aspect: 0.8, maxH: 360, xlabel: T(tx`amplitude \(\varepsilon\)`, tx`振幅 \(\varepsilon\)`), ylabel: tx`\(\Delta S\)` });
      const MC = { 1: 'c2', 2: 'c3', 3: 'c4' };
      [1, 2, 3].forEach((kk) => a.line(L.sample(-1, 1, 100, (e) => e * e * coef(kk)), { c: MC[kk], w: kk === k ? 3 : 1.4, op: kk === k ? 1 : 0.55 }));
      [1, 2, 3].forEach((kk) => a.text(1, coef(kk), tx`\(k=${kk}\)`, { anchor: 'end', dx: -4, dy: coef(kk) >= 0 ? -6 : 16, small: true, c: MC[kk] }));
      a.hline(0, { c: 'c1', w: 1.4, dash: '5 4' });
      const dS = S(eps) - S0;
      a.dot(eps, dS, { c: 'hl', r: 7 });
      a.dot(0, 0, { c: 'c1', r: 5 });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`Classical path \(q^*=\sin t/\sin T\)`, tx`古典経路 \(q^*=\sin t/\sin T\)`) }, { c: 'hl', label: T(tx`Varied path \(q^*+\varepsilon\eta_${k}\)`, tx`変分した経路 \(q^*+\varepsilon\eta_${k}\)`) }, { c: 'c2', label: tx`\(k=1\)` }, { c: 'c3', label: tx`\(k=2\)` }, { c: 'c4', label: tx`\(k=3\)` }]);
      const saddle = Tt > PI;
      ctx.readout([
        { k: tx`\(S[q^*]=\tfrac12\cot T\)`, v: fmt(S0, 4) },
        { k: tx`\(S[q^*+\varepsilon\eta_k]\)`, v: fmt(S(eps), 4), tone: 'key' },
        { k: tx`\(\Delta S=\varepsilon^2\tfrac T4\big((k\pi/T)^2-1\big)\)`, v: fmt(eps * eps * coef(k), 4), tone: dS < -1e-9 ? 'warn' : undefined },
        { k: T('classical path is', '古典経路は'), v: saddle ? T('a saddle', '鞍点') : T('a minimum', '最小'), tone: saddle ? 'warn' : 'good' },
      ], saddle ? T(tx`\(T\) is longer than \(\pi\), past the first conjugate point, so the slow variation \(k=1\) lowers the action while faster ones raise it: the action is stationary but not least.`, tx`\(T\) が \(\pi\) より長く最初の共役点を越えているので、ゆっくりした変分 \(k=1\) は作用を下げ、速い変分は上げます。作用は停留しますが最小ではありません。`) : T(tx`For \(T<\pi\) every variation raises the action, so here the classical path really is a minimum.`, tx`\(T<\pi\) ではどの変分も作用を上げるので、ここでは古典経路は本当に最小です。`));
    },
  };
  /* ---------- models for the brachistochrone, the isoperimetric problem and the catenoid ---------- */
  const GRAV = 9.81;
  // cycloid from the origin, x = r(th - sin th), y = r(1 - cos th) with y measured downward, through (X, Y)
  function cycloidThrough(X, Y) {
    const k = X / Y; let lo = 1e-7, hi = 2 * PI - 1e-7;
    for (let i = 0; i < 120; i++) { const m = (lo + hi) / 2; if ((m - Math.sin(m)) / (1 - Math.cos(m)) < k) lo = m; else hi = m; }
    const th = (lo + hi) / 2, r = Y / (1 - Math.cos(th));
    return { th, r, T: th * Math.sqrt(r / GRAV), p: (s) => [r * (s * th - Math.sin(s * th)), r * (1 - Math.cos(s * th))], dp: (s) => [r * th * (1 - Math.cos(s * th)), r * th * Math.sin(s * th)] };
  }
  // descent time from rest along p(s), s in [0, 1], y downward: T = int |p'| / sqrt(2 g y) ds, with s = u^2 to remove the start singularity
  function travel(p, dp, n = 600) {
    const F = (u) => { const uu = Math.max(u, 1e-6), s = uu * uu, d = dp(s), y = p(s)[1]; return 2 * uu * Math.hypot(d[0], d[1]) / Math.sqrt(2 * GRAV * Math.max(y, 1e-15)); };
    const us = L.seq(n + 1, (i) => i / n), cum = [0];
    for (let i = 1; i <= n; i++) { const a = us[i - 1], b = us[i]; cum.push(cum[i - 1] + (b - a) / 6 * (F(a) + 4 * F((a + b) / 2) + F(b))); }
    return { T: cum[n], at: (t) => { if (t >= cum[n]) return p(1); let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= t) lo = m; else hi = m; } const w = (t - cum[lo]) / (cum[hi] - cum[lo] || 1), u = us[lo] + w * (us[hi] - us[lo]); return p(u * u); } };
  }
  const lineTime = (X, Y) => Math.hypot(X, Y) * Math.sqrt(2 / (GRAV * Y));
  const bez = (C, X, Y) => ({ p: (s) => [2 * s * (1 - s) * C[0] + s * s * X, 2 * s * (1 - s) * C[1] + s * s * Y], dp: (s) => [2 * (1 - 2 * s) * C[0] + 2 * s * X, 2 * (1 - 2 * s) * C[1] + 2 * s * Y] });

  // Dido's problem on [-1, 1]: the arc of radius R has length 2R asin(1/R) and encloses R^2 asin(1/R) - sqrt(R^2 - 1)
  const arcLen = (R) => 2 * R * Math.asin(1 / R), arcArea = (R) => R * R * Math.asin(1 / R) - Math.sqrt(R * R - 1);
  function arcR(len) { let lo = 1 + 1e-12, hi = 1e4; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (arcLen(m) > len) lo = m; else hi = m; } return (lo + hi) / 2; }
  const arcY = (R) => (x) => Math.sqrt(R * R - x * x) - Math.sqrt(R * R - 1), arcDY = (R) => (x) => -x / Math.sqrt(R * R - x * x);
  const ETAS_ISO = [
    { f: (x) => Math.sin(PI * x), d: (x) => PI * Math.cos(PI * x), x0: 0.5 },
    { f: (x) => Math.cos(1.5 * PI * x), d: (x) => -1.5 * PI * Math.sin(1.5 * PI * x), x0: 0 },
    { f: (x) => 0.65 * (1 - x * x) * (1 + x) ** 2, d: (x) => 0.65 * ((1 + x) ** 2 * (-2 * x) + 2 * (1 + x) * (1 - x * x)), x0: 0.5 },
  ];
  const corr = { f: (x) => Math.cos(PI * x / 2), d: (x) => -PI / 2 * Math.sin(PI * x / 2) };
  const lengthOf = (dy) => simpson((x) => Math.sqrt(1 + dy(x) ** 2), -1, 1, 400);
  // a length-preserving variation: y* + eps eta + delta(eps) eta2, with delta found by the secant method
  function isoTrial(R, shape, eps) {
    const len = arcLen(R), dy0 = arcDY(R), e = ETAS_ISO[shape];
    const lenAt = (dl) => lengthOf((x) => dy0(x) + eps * e.d(x) + dl * corr.d(x)) - len;
    let a = 0, b = 0.05 * Math.sign(eps || 1), fa = lenAt(a), fb = lenAt(b);
    for (let i = 0; i < 40 && Math.abs(fb) > 1e-12; i++) { const c = b - fb * (b - a) / ((fb - fa) || 1e-300); a = b; fa = fb; b = c; fb = lenAt(b); }
    const dl = b, y0 = arcY(R);
    return { delta: dl, y: (x) => y0(x) + eps * e.f(x) + dl * corr.f(x), dA: simpson((x) => eps * e.f(x) + dl * corr.f(x), -1, 1, 400), dLen: fb };
  }
  function parabolaOfLength(len) { let lo = 0, hi = 50; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (lengthOf((x) => -2 * m * x) < len) lo = m; else hi = m; } const c = (lo + hi) / 2; return { c, area: 4 * c / 3 }; }
  const tentOfLength = (len) => { const hgt = Math.sqrt((len / 2) ** 2 - 1); return { h: hgt, area: hgt }; };

  // catenoid between two coaxial rings of radius 1 at z = +-h: r = c cosh(z/c) with c cosh(h/c) = 1
  const USTAR = (() => { let lo = 0.5, hi = 2; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (m * Math.tanh(m) < 1) lo = m; else hi = m; } return (lo + hi) / 2; })();
  const HMAX = USTAR / Math.cosh(USTAR);
  function catSolve(h) {
    if (h > HMAX) return null;
    const g = (u) => u / Math.cosh(u) - h;
    let lo = 0, hi = USTAR; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (g(m) < 0) lo = m; else hi = m; }
    const u1 = (lo + hi) / 2; lo = USTAR; hi = 40; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; }
    const u2 = (lo + hi) / 2;
    return { stable: 1 / Math.cosh(u1), unstable: 1 / Math.cosh(u2), u1, u2 };
  }
  const catArea = (c, h) => PI * c * (2 * h + c * Math.sinh(2 * h / c));
  const GOLD = 2 * PI;
  const actionCoef = (T, k) => (T / 4) * ((k * PI / T) ** 2 - 1);
  window.LabModels = window.LabModels || {};
  window.LabModels['calculus-of-variations'] = { GRAV, cycloidThrough, travel, lineTime, bez, arcLen, arcArea, arcR, arcY, arcDY, lengthOf, isoTrial, parabolaOfLength, tentOfLength, USTAR, HMAX, catSolve, catArea, GOLD, actionCoef, simpson };

  /* ---------- 4. brachistochrone ---------- */
  D['cv-brachistochrone'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, X = v.bx, Y = v.by;
      st.c ||= [0.18, 0.95];   // control point of the trial curve, as fractions of (X, Y)
      const C = [st.c[0] * X, st.c[1] * Y];
      const cyc = cycloidThrough(X, Y), tc = travel(cyc.p, cyc.dp), bz = bez(C, X, Y), tb = travel(bz.p, bz.dp);
      const ln = { p: (s) => [s * X, s * Y], dp: () => [X, Y] }, tl = travel(ln.p, ln.dp);
      const depth = Math.max(Y, cyc.th > PI ? 2 * cyc.r : Y, C[1]);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Three wires from \(A\) to \(B\); beads start at rest and slide without friction. Drag \(B\), or the orange control point of the trial curve.`, tx`\(A\) から \(B\) への3本の針金。ビーズは静止から摩擦なしに滑ります。\(B\) や、試行曲線の橙の制御点をドラッグできます。`));
      const xr = Math.max(X, C[0]) + 0.35, f = L.fig(c1, { x: [-0.3, xr], y: [-depth - 0.3, 0.45], equal: true, maxH: 400, xlabel: tx`\(x\) (m)`, ylabel: T(tx`height (m)`, tx`高さ (m)`) });
      const P = (q) => [q[0], -q[1]];
      f.line(L.sample(0, 1, 240, (s) => P(cyc.p(s))), { c: 'c1', w: 3 });
      f.line([[0, 0], [X, -Y]], { c: 'c2', w: 2.2 });
      f.line(L.sample(0, 1, 160, (s) => P(bz.p(s))), { c: 'c3', w: 2.2, dash: '7 4' });
      f.line([[0, 0], P(C), [X, -Y]], { c: 'muted', w: 1, op: 0.5, dash: '2 4', layer: 'under' });
      f.dot(0, 0, { c: 'ink', r: 5, layer: 'main' }); f.text(0, 0, tx`\(A\)`, { dx: -10, dy: -6, anchor: 'end', layer: 'main' });
      f.text(X, -Y, tx`\(B\)`, { dx: 12, dy: 4, anchor: 'start', layer: 'main' });
      f.handle(X, -Y, { c: 'ink', label: T('End point B', '終点 B'), bounds: [0.5, 4, -2, -0.5], onDrag: (x, y) => { ctx.set('bx', x, true); ctx.set('by', -y); } });
      f.handle(C[0], -C[1], { c: 'c2', label: T('Control point of the trial curve', '試行曲線の制御点'), bounds: [0, xr, -depth - 0.2, 0], onDrag: (x, y) => { st.c = [L.clamp(x / X, 0, 1.2), L.clamp(-y / Y, 0, 2)]; ctx.redraw(); } });
      const beads = [[tc, 'c1'], [tl, 'c2'], [tb, 'c3']];
      const SLOW = 3, tEnd = Math.max(tc.T, tl.T, tb.T);
      L.h('p', 'lab-cap', c2, T('Descent times. The race below starts at the moment the cycloid bead arrives; press Play to run it from the start, three times slower than real time.', '降下時間。下の競争は、サイクロイドのビーズが着いた瞬間を表示しています。再生を押すと、実時間の3分の1の速さで最初から走ります。'));
      const g = L.fig(c2, { x: [0, 3], y: [0, tEnd * 1.18], aspect: 0.8, maxH: 330, ylabel: T(tx`time (s)`, tx`時間 (s)`), ticksX: [[0.5, T('cycloid', 'サイクロイド')], [1.5, T('line', '直線')], [2.5, T('trial', '試行')]] });
      [[tc.T, 'c1'], [tl.T, 'c2'], [tb.T, 'c3']].forEach(([tt, c], i) => { g.rect(i + 0.18, 0, 0.64, tt, { c, fill: c, fo: 0.75, nostroke: true }); g.text(i + 0.5, tt, `${fmt(tt, 3)} s`, { dy: -7, small: true }); });
      g.hline(tc.T, { c: 'c1', dash: '5 4', w: 1.2 });
      st.anim = L.animator(ctx.host, (dt, t, label) => {
        const tp = t / SLOW; f.clear('over');
        beads.forEach(([b, c]) => { const q = b.at(tp); f.dot(q[0], -q[1], { c, r: 7, layer: 'over' }); });
        L.setText(label, tx`\(t=${fmt(Math.min(tp, tEnd), 3)}\) s`);
        return tp < tEnd * 1.02;
      }, { autoplay: false, once: true, initialT: tc.T * SLOW, duration: tc.T * SLOW, playLabel: T('Play the race', '競争を再生') });
      L.legend(ctx.host, [{ c: 'c1', label: T('Cycloid, the brachistochrone', 'サイクロイド（最速降下曲線）') }, { c: 'c2', label: T('Straight line, the shortest path', '直線（最短経路）') }, { c: 'c3', dash: true, label: T('Trial curve (quadratic Bézier)', '試行曲線（2次ベジェ曲線）') }]);
      ctx.readout([
        { k: T(tx`cycloid \(\theta_B,\ r\)`, tx`サイクロイド \(\theta_B,\ r\)`), v: `${fmt(cyc.th, 3)}, ${fmt(cyc.r, 3)} m` },
        { k: tx`\(T_{\text{cycloid}}=\theta_B\sqrt{r/g}\)`, v: `${fmt(cyc.T, 4)} s`, tone: 'good' },
        { k: tx`\(T_{\text{line}}\)`, v: `${fmt(tl.T, 4)} s` },
        { k: tx`\(T_{\text{trial}}\)`, v: `${fmt(tb.T, 4)} s`, tone: 'key' },
      ], cyc.th > PI ? T(tx`Here \(X/Y>\pi/2\), so \(\theta_B>\pi\): the fastest wire dips below \(B\) and climbs back up to it.`, tx`ここでは \(X/Y>\pi/2\) なので \(\theta_B>\pi\) です。最速の針金は \(B\) より下まで下がってから \(B\) へ上り返します。`) : T('Every bead has the same speed at the same depth; the cycloid wins by dropping steeply first, gaining speed early.', '同じ深さではどのビーズも同じ速さです。サイクロイドは最初に急に落ちて早く速さを得ることで勝ちます。'));
    },
  };

  /* ---------- 5. isoperimetric problem with a multiplier ---------- */
  D['cv-isoperimetric'] = {
    render(ctx, v) {
      const len = v.len, shape = Math.round(v.shape ?? 0), eps = v.eps, R = arcR(len), y0 = arcY(R), dy0 = arcDY(R);
      const A0 = arcArea(R), tr = isoTrial(R, shape, eps), par = parabolaOfLength(len), tent = tentOfLength(len), e = ETAS_ISO[shape];
      const hTop = y0(0), ymax = Math.max(1.25, hTop + 0.35);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`A fence of fixed length \(\ell\) on the segment \([-1,1]\). Drag the top of the arc to change \(\ell\), and the orange point to vary the trial fence at the same length.`, tx`線分 \([-1,1]\) 上の長さ \(\ell\) が一定の柵。円弧の頂点をドラッグすると \(\ell\) が変わり、橙の点をドラッグすると同じ長さのまま試行の柵を変えられます。`));
      const f = L.fig(c1, { x: [-1.25, 1.25], y: [-0.55, ymax], equal: true, maxH: 360, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      f.area(L.sample(-1, 1, 200, (x) => [x, y0(x)]), { c: 'c1', fo: 0.14 });
      f.line(L.sample(-1, 1, 120, (x) => [x, par.c * (1 - x * x)]), { c: 'c2', w: 1.6, dash: '6 4' });
      f.line([[-1, 0], [0, tent.h], [1, 0]], { c: 'muted', w: 1.4, dash: '3 4' });
      f.line(L.sample(-1, 1, 240, (x) => [x, y0(x)]), { c: 'c1', w: 3 });
      f.line(L.sample(-1, 1, 240, (x) => [x, tr.y(x)]), { c: 'hl', w: 2.4 });
      f.seg([-1, 0], [1, 0], { c: 'ink', w: 2.6 });
      f.dot(-1, 0, { c: 'ink', r: 4.5 }); f.dot(1, 0, { c: 'ink', r: 4.5 });
      const cy = Math.sqrt(R * R - 1);
      if (cy < 0.45) { f.seg([0, -cy], [R * Math.sin(0.6), -cy + R * Math.cos(0.6)], { c: 'c1', w: 1.2, op: 0.6 }); f.text(0.5 * R * Math.sin(0.6), -cy + 0.5 * R * Math.cos(0.6), tx`\(R=\lambda\)`, { dx: 8, anchor: 'start', small: true, c: 'c1', layer: 'main' }); }
      f.handle(0, hTop, { c: 'c1', axis: 'y', label: T('Top of the arc: sets the length', '円弧の頂点（長さを決めます）'), bounds: [-1, 1, 0.2, 1.4], onDrag: (x, y) => { const hh = L.clamp(y, 0.2, 1.4), RR = (1 + hh * hh) / (2 * hh); ctx.set('len', arcLen(RR)); } });
      const x0 = e.x0, ytr = tr.y(x0);
      f.handle(x0, ytr, { c: 'c2', axis: 'y', label: T('Trial fence', '試行の柵'), bounds: [-1, 1, -0.5, ymax], onDrag: (x, y) => { const base = y0(x0) + tr.delta * corr.f(x0); ctx.set('eps', (y - base) / e.f(x0)); } });
      L.h('p', 'lab-cap', c1, T(tx`Legendre's quantity \(\partial^2F/\partial y'^2=\lambda/(1+y'^2)^{3/2}\) along the arc: positive everywhere.`, tx`円弧に沿ったルジャンドルの量 \(\partial^2F/\partial y'^2=\lambda/(1+y'^2)^{3/2}\)。至るところ正です。`));
      const leg = L.sample(-1, 1, 160, (x) => [x, R / (1 + dy0(x) ** 2) ** 1.5]);
      const lf = L.fig(c1, { x: [-1, 1], y: [0, Math.max(...leg.map((p) => p[1])) * 1.15], aspect: 0.28, minH: 120, maxH: 150, xlabel: tx`\(x\)` });
      lf.area(leg, { c: 'c3', fo: 0.25 }); lf.line(leg, { c: 'c3', w: 2 });
      // right: area change along the length-preserving family
      L.h('p', 'lab-cap', c2, T(tx`Area change \(\Delta A(\varepsilon)\) when the fence is varied at fixed length. It is flat at \(\varepsilon=0\) and bends down: a maximum.`, tx`長さを保って柵を変えたときの面積の変化 \(\Delta A(\varepsilon)\)。\(\varepsilon=0\) で平らで、下に曲がります。最大です。`));
      const es = L.seq(25, (i) => -0.3 + 0.6 * i / 24), dA = es.map((ee) => [ee, isoTrial(R, shape, ee).dA]);
      const lo = Math.min(...dA.map((p) => p[1]), tr.dA) * 1.15;
      const a = L.fig(c2, { x: [-0.3, 0.3], y: [lo, -lo * 0.25], aspect: 0.85, maxH: 380, xlabel: tx`\(\varepsilon\)`, ylabel: tx`\(\Delta A\)` });
      a.line(dA, { c: 'ink', w: 2.2 });
      a.hline(0, { c: 'c1', dash: '5 4', w: 1.4 });
      a.dot(0, 0, { c: 'c1', r: 5.5 });
      a.vline(eps, { c: 'hl', w: 1.2 });
      a.dot(eps, tr.dA, { c: 'hl', r: 7 });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`Circular arc of radius \(R\): the maximizer`, tx`半径 \(R\) の円弧（最大化するもの）`) }, { c: 'hl', label: T('Trial fence, same length', '試行の柵（同じ長さ）') }, { c: 'c2', dash: true, label: T('Parabola, same length', '放物線（同じ長さ）') }, { c: 'muted', dash: true, label: T('Two straight sides, same length', '2本の直線（同じ長さ）') }]);
      ctx.readout([
        { k: tx`\(\ell,\ R=\lambda\)`, v: `${fmt(len, 3)}, ${fmt(R, 4)}` },
        { k: tx`\(A_{\text{arc}}\)`, v: fmt(A0, 4), tone: 'good' },
        { k: tx`\(A_{\text{trial}}-A_{\text{arc}}\)`, v: fmt(tr.dA, 5), tone: 'key' },
        { k: T(tx`parabola, tent`, tx`放物線、山形`), v: `${fmt(par.area, 4)}, ${fmt(tent.area, 4)}` },
      ], T(tx`The multiplier is the radius: \(dA^*/d\ell=\lambda=R\), so one more unit of fence buys about \(${fmt(R, 3)}\) units of area.`, tx`乗数は半径です。\(dA^*/d\ell=\lambda=R\) なので、柵を1単位延ばすと面積は約 \(${fmt(R, 3)}\) 増えます。`));
    },
  };

  /* ---------- 6. the catenoid soap film ---------- */
  function catPanels(st, v) {
    const h = v.sep / 2, sol = catSolve(h), br = Math.round(v.branch ?? 0);
    st.p2.replaceChildren();
    L.h('p', 'lab-cap', st.p2, T(tx`Neck radius \(c\) against half-separation \(h=c\cosh^{-1}(1/c)\). Each \(h<h_{\max}\) gives two films.`, tx`首の半径 \(c\) と半分の間隔 \(h=c\cosh^{-1}(1/c)\)。\(h<h_{\max}\) ごとに膜が2つあります。`));
    const g = L.fig(st.p2, { x: [0, 1], y: [0, 0.78], aspect: 0.62, maxH: 250, xlabel: T(tx`neck radius \(c\)`, tx`首の半径 \(c\)`), ylabel: tx`\(h\)` });
    const cs = 1 / Math.cosh(USTAR);
    g.line(L.sample(0.004, cs, 120, (c) => [c, c * Math.acosh(1 / c)]), { c: 'c2', w: 2, dash: '6 4' });
    g.line(L.sample(cs, 1, 120, (c) => [c, c * Math.acosh(1 / c)]), { c: 'c1', w: 2.6 });
    g.hline(HMAX, { c: 'muted', dash: '3 4', w: 1 }); g.text(0.99, HMAX, tx`\(h_{\max}=${fmt(HMAX, 4)}\)`, { anchor: 'end', dy: 20, small: true, c: 'muted' });
    g.hline(h, { c: 'hl', w: 1.4 });
    if (sol) { g.dot(sol.stable, h, { c: 'c1', r: br === 0 ? 7 : 4.5 }); g.dot(sol.unstable, h, { c: 'c2', r: br === 1 ? 7 : 4.5 }); }
    L.h('p', 'lab-cap', st.p2, T(tx`Film area against \(h\), with the two flat discs \(2\pi\).`, tx`膜の面積と \(h\)。2枚の平らな円板の面積 \(2\pi\) も示します。`));
    const a = L.fig(st.p2, { x: [0, 0.75], y: [0, 9], aspect: 0.55, maxH: 230, xlabel: tx`\(h\)`, ylabel: tx`\(A\)` });
    const hs = L.sample(0.01, HMAX, 100, (x) => x);
    a.line(hs.map(([x]) => { const s = catSolve(x); return [x, catArea(s.stable, x)]; }), { c: 'c1', w: 2.4 });
    a.line(hs.map(([x]) => { const s = catSolve(x); return [x, Math.min(catArea(s.unstable, x), 9.5)]; }), { c: 'c2', w: 1.8, dash: '6 4' });
    a.hline(GOLD, { c: 'c3', w: 2 });
    a.vline(h, { c: 'hl', w: 1.2 });
    if (sol) a.dot(h, catArea(br ? sol.unstable : sol.stable, h), { c: 'hl', r: 6 }); else a.dot(h, GOLD, { c: 'hl', r: 6 });
    st.leg.replaceChildren();
    L.legend(st.leg, [{ c: 'c1', label: T('Stable catenoid (wide neck)', '安定なカテノイド（太い首）') }, { c: 'c2', dash: true, label: T('Unstable catenoid (thin neck)', '不安定なカテノイド（細い首）') }, { c: 'c3', dash: true, label: T(tx`Two flat discs, area \(2\pi\)`, tx`2枚の平らな円板（面積 \(2\pi\)）`) }]);
    const c = sol ? (br ? sol.unstable : sol.stable) : null, A = sol ? catArea(c, h) : GOLD;
    ctx_readout(st, h, sol, c, A, br);
    return { h, sol, c, br };
  }
  function ctx_readout(st, h, sol, c, A, br) {
    const ctx = st.ctx;
    ctx.readout([
      { k: tx`\(h\)`, v: fmt(h, 3) },
      { k: T(tx`neck radius \(c\)`, tx`首の半径 \(c\)`), v: sol ? fmt(c, 4) : T('none', 'なし'), tone: 'key' },
      { k: T(tx`film area \(A\)`, tx`膜の面積 \(A\)`), v: fmt(A, 4) },
      { k: T(tx`two discs \(2\pi\)`, tx`2枚の円板 \(2\pi\)`), v: fmt(GOLD, 4) },
    ], !sol ? T(tx`Past \(h_{\max}\approx${fmt(HMAX, 4)}\) no catenoid spans the rings: the film snaps and leaves a flat disc on each ring.`, tx`\(h_{\max}\approx${fmt(HMAX, 4)}\) を超えるとリングを張るカテノイドはなく、膜は切れて各リングに平らな円板が残ります。`)
      : br === 1 ? T('The thin-neck film is stationary but unstable: its second variation is negative along a pinching mode, so any disturbance sends it to the wide film or to the discs.', '細い首の膜は停留しますが不安定です。くびれる方向の第2変分が負なので、どんな乱れでも太い膜か円板へ移ります。')
        : A > GOLD ? T(tx`A local minimum, but the two discs have less area: this film is metastable until it snaps at \(h_{\max}\).`, tx`局所的な最小ですが、2枚の円板の方が面積が小さいので、この膜は準安定で、\(h_{\max}\) で切れます。`)
          : T('The wide film is the least-area surface spanning the rings.', '太い膜がリングを張る面積最小の曲面です。'));
  }
  function catFlat(st, v) {
    const h = v.sep / 2, sol = catSolve(h), br = Math.round(v.branch ?? 0), c = sol ? (br ? sol.unstable : sol.stable) : null;
    st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-1.4, 1.4], y: [-0.85, 0.85], equal: true, maxH: 380, xlabel: tx`\(r\)`, ylabel: tx`\(z\)` });
    [h, -h].forEach((z) => f.seg([-1, z], [1, z], { c: 'muted', w: 1.2, dash: '4 4' }));
    if (sol) [1, -1].forEach((s) => { f.line(L.sample(-h, h, 120, (z) => [s * c * Math.cosh(z / c), z]), { c: 'c3', w: 2.4 }); });
    else [h, -h].forEach((z) => f.seg([-1, z], [1, z], { c: 'c3', w: 3 }));
    [h, -h].forEach((z) => { f.dot(-1, z, { c: 'ink', r: 6 }); f.dot(1, z, { c: 'ink', r: 6 }); });
    if (sol) f.seg([-c, 0], [c, 0], { c: 'hl', w: 1.6, dash: '4 3' });
    f.handle(1, h, { c: 'c2', axis: 'y', label: T('Top ring', '上のリング'), bounds: [1, 1, 0.05, 0.75], onDrag: (x, y) => st.ctx.set('sep', 2 * L.clamp(y, 0.05, 0.75)) });
  }
  D['cv-catenoid'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap = L.h('p', 'lab-cap', st.c1, T('A soap film spanning two wire rings of radius 1. Drag the top ring up or down to change the separation; drag elsewhere to turn the view.', '半径1の2つの針金のリングに張った石けん膜。上のリングを上下にドラッグすると間隔が変わり、それ以外の場所をドラッグすると回転します。'));
        st.v3 = L.h('div', '', st.c1);
        st.p2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 440, camera: [2.7, -3.6, 1.55], target: [0, 0, -0.05], fov: 32,
        init(S) {
          st.flat = false;
          const wire = { c: '#b9bfc7', metal: 0.92, rough: 0.28, r: 0.028, closed: true };
          const circle = (z) => L.seq(97, (i) => [Math.cos(L.TAU * i / 96), Math.sin(L.TAU * i / 96), z]);
          st.circle = circle;
          st.top = S.tube(circle(0.5), wire); st.bot = S.tube(circle(-0.5), wire);
          st.film = S.surface((a, s) => [Math.cos(a), Math.sin(a), s], { u: [0, L.TAU], v: [-1, 1], nu: 96, nv: 56, c: '#dbe6f0', opacity: 0.5, iridescence: 1, rough: 0.08, coat: 1 });
          st.film.userData.noOcclude = true;
          st.discT = S.disc([0, 0, 0], [0, 0, 1], 1, { c: '#dbe6f0', opacity: 0.45, iridescence: 1, rough: 0.08 });
          st.discB = S.disc([0, 0, 0], [0, 0, 1], 1, { c: '#dbe6f0', opacity: 0.45, iridescence: 1, rough: 0.08 });
          st.neck = S.tube(circle(0), { c: 'hl', r: 0.012, closed: true });
          st.neckLab = S.label(T('neck', '首'), [0, 0, 0], { small: true, c: 'hl' });
          st.h = S.handle([1, 0, 0.5], { c: 'c2', r: 0.07, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => { const hh = L.clamp(q.z, 0.05, 0.75); ctx.set('sep', Math.round(2 * hh * 100) / 100); return [1, 0, hh]; } });
        },
        update(S, vv) {
          const r = catPanels(st, vv), { h, sol, c } = r;
          st.top.update(st.circle(h)); st.bot.update(st.circle(-h));
          st.h.at([1, 0, h]);
          st.film.visible = !!sol; st.neck.visible = !!sol; st.neckLab.show(!!sol);
          st.discT.visible = st.discB.visible = !sol;
          st.discT.position.set(0, 0, h); st.discB.position.set(0, 0, -h);
          if (sol) {
            st.film.update((a, s) => { const z = s * h, rr = c * Math.cosh(z / c); return [rr * Math.cos(a), rr * Math.sin(a), z]; });
            st.neck.update(L.seq(97, (i) => [c * Math.cos(L.TAU * i / 96), c * Math.sin(L.TAU * i / 96), 0]));
            st.neckLab.set([c * Math.cos(-1.1), c * Math.sin(-1.1), 0.04]);
          }
          S.invalidate();
        },
        fallback(c, vv) { st.flat = true; st.cap.textContent = T('Cross-section of the soap film through the axis. Drag the top ring up or down.', '軸を通る石けん膜の断面。上のリングを上下にドラッグできます。'); catFlat(st, vv); catPanels(st, vv); },
      });
      if (!st.__v3 && !st.flat) catPanels(st, v);
    },
  };
})();
