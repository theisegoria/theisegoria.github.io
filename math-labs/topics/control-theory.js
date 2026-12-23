'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, tx = String.raw;
  const tm = (x, d) => String(fmt(x, d)).replace(/−/g, '-');   // a number inside TeX

  /* ---------- model (pure, checked by verify.cjs) ---------- */
  // unit-gain second-order step response with poles sigma +/- i omega
  function step2(sig, om, t) {
    if (sig * sig + om * om < 1e-12) return 0;
    if (om < 1e-9) return 1 - Math.exp(sig * t) * (1 - sig * t);
    return 1 - Math.exp(sig * t) * (Math.cos(om * t) - (sig / om) * Math.sin(om * t));
  }
  // roots of a monic polynomial (coefficients highest first, leading 1) by Durand-Kerner
  function roots(c) {
    const n = c.length - 1; let z = Array.from({ length: n }, (_, k) => { const r = 0.9 + 0.4 * k / n, a = 2 * PI * k / n + 0.4; return [r * Math.cos(a), r * Math.sin(a)]; });
    const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
    const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1] || 1e-300; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
    const ev = (x) => c.reduce((acc, ck) => { const m = mul(acc, x); return [m[0] + ck, m[1]]; }, [0, 0]);
    for (let it = 0; it < 500; it++) {
      let moved = 0;
      z = z.map((zi, i) => { let den = [1, 0]; z.forEach((zj, j) => { if (i !== j) den = mul(den, [zi[0] - zj[0], zi[1] - zj[1]]); }); const d = div(ev(zi), den); moved = Math.max(moved, Math.hypot(d[0], d[1])); return [zi[0] - d[0], zi[1] - d[1]]; });
      if (moved < 1e-13) break;
    }
    return z;
  }
  // PID on G = 1/(s+1)^3, derivative on measurement, load disturbance d at plant input from tDist
  function simulatePID(kp, ki, kd, { tMax = 40, h = 0.01, dist = -0.5, tDist = 15 } = {}) {
    let x = [0, 0, 0], z = 0; const out = [];
    const f = (t, x, z) => {
      const y = x[2], yd = -x[2] + x[1], r = 1, u = kp * (r - y) + ki * z - kd * yd, d = t >= tDist ? dist : 0;
      return { dx: [-x[0] + u + d, -x[1] + x[0], -x[2] + x[1]], dz: r - y, u };
    };
    const N = Math.round(tMax / h);
    for (let i = 0; i <= N; i++) {
      const t = i * h, k1 = f(t, x, z);
      if (i % 4 === 0) out.push([t, x[2], k1.u]);
      const add = (x, dx, s) => x.map((v, j) => v + s * dx[j]);
      const k2 = f(t + h / 2, add(x, k1.dx, h / 2), z + h / 2 * k1.dz), k3 = f(t + h / 2, add(x, k2.dx, h / 2), z + h / 2 * k2.dz), k4 = f(t + h, add(x, k3.dx, h), z + h * k3.dz);
      x = x.map((v, j) => v + h / 6 * (k1.dx[j] + 2 * k2.dx[j] + 2 * k3.dx[j] + k4.dx[j])); z += h / 6 * (k1.dz + 2 * k2.dz + 2 * k3.dz + k4.dz);
      if (!x.every((v) => Math.abs(v) < 1e6)) break;
    }
    return out;
  }
  // with no integral action the integrator state is disconnected, and the loop is the cubic s^3 + 3s^2 + (3 + Kd)s + 1 + Kp
  const pidPoles = (kp, ki, kd) => (ki === 0 ? roots([1, 3, 3 + kd, 1 + kp]) : roots([1, 3, 3 + kd, 1 + kp, ki]));
  // loop L(i w) = K e^{-i w tau} / (1 + i w)^3
  const loopAt = (K, tau, w) => { const mag = K / Math.pow(1 + w * w, 1.5), ph = -3 * Math.atan(w) - w * tau; return [mag * Math.cos(ph), mag * Math.sin(ph), mag, ph]; };
  function margins(K, tau) {
    const wc = K > 1 ? Math.sqrt(Math.pow(K, 2 / 3) - 1) : null;
    const pm = wc === null ? Infinity : 180 + (-3 * Math.atan(wc) - wc * tau) * 180 / PI;
    let lo = 0, hi = 1e3; const g = (w) => 3 * Math.atan(w) + w * tau - PI;
    let w180 = null; if (g(hi) > 0) { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (g(m) > 0) hi = m; else lo = m; } w180 = (lo + hi) / 2; }
    const gm = w180 === null ? Infinity : Math.pow(1 + w180 * w180, 1.5) / K;
    return { wc, pm, w180, gm };
  }
  function encirclements(K, tau) {
    let prev = null, total = 0;
    for (let i = 0; i <= 40000; i++) { const w = Math.pow(10, -4 + 8 * i / 40000), [x, y] = loopAt(K, tau, w); const a = Math.atan2(y, x + 1); if (prev !== null) { let d = a - prev; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; total += d; } prev = a; }
    return Math.round(-total / PI); // clockwise encirclements over the full contour, counting both halves
  }
  (window.LabModels = window.LabModels || {})['control-theory'] = { step2, roots, simulatePID, pidPoles, loopAt, margins, encirclements };

  // a pole marker: an x drawn in figure pixels so it stays square
  function cross(f, x, y, c) { const px = f.X(x), py = f.Y(y), r = 6; [[-r, -r, r, r], [-r, r, r, -r]].forEach(([a, b, cc, d]) => f.line([[f.IX(px + a), f.IY(py + b)], [f.IX(px + cc), f.IY(py + d)]], { c, w: 3, layer: 'over' })); }

  /* ---------- 1. poles ---------- */
  const stepCap = T(tx`Step response \(y(t)\), with its envelope and the settling time`, tx`ステップ応答 \(y(t)\) と、その包絡線および整定時間`);
  D.poles = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null;
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, T(tx`\(\lvert H(s)\rvert\) over the \(s\)-plane, log scale, peaks cut off: each pole lifts the surface like a tent pole. The profile along the imaginary axis (gold) is the frequency response \(\lvert H(i\omega)\rvert\). Drag the upper pole.`, tx`\(s\) 平面上の \(\lvert H(s)\rvert\)（対数目盛、頂上は切り取り）。極はテントの支柱のように曲面を持ち上げます。虚軸に沿った断面（金）が周波数応答 \(\lvert H(i\omega)\rvert\) です。上の極をドラッグしてください。`));
        st.v3 = L.h('div', '', st.c1);
        L.h('p', 'lab-cap', st.c2, stepCap);
        st.p2 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
      }
      const YS = 0.45, A = 1.6, ZS = 0.75, X0 = -3.5, X1 = 1.5, W1 = 6.5, Z0 = -1.34;
      const logH = (sig, om, x, y) => { const n2 = sig * sig + om * om, d1 = Math.hypot(x - sig, y - om), d2 = Math.hypot(x - sig, y + om); return Math.log10(Math.max(1e-12, n2) / Math.max(1e-9, d1 * d2)); };
      const height = (sig, om, x, y) => ZS * A * Math.tanh(logH(sig, om, x, y) / A);
      const draw2d = (vv) => polesPanels(ctx, vv, st);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.74, maxH: 450, camera: [7.75, -5.35, 5.26], target: [0, -0.45, -0.39], fov: 32,
        init(S) {
          st.flat = false; st.key3 = null; S.backdrop();       // opaque paper behind the scene: a moving shadow leaves no trail
          st.surf = S.graph((x, y) => height(v.sigma, v.omega, x, y / YS), { x: [X0, X1], y: [-W1 * YS, W1 * YS], nu: 150, nv: 200, rough: 0.5, coat: 0.35 });
          // the sides of the relief, from the edge of the surface down to the base
          const P4 = [[X0, -W1], [X1, -W1], [X1, W1], [X0, W1], [X0, -W1]];
          st.rim = (sig, om) => (u, w) => { const k = Math.min(3, Math.floor(u)), t = u - k, x = P4[k][0] + (P4[k + 1][0] - P4[k][0]) * t, y = P4[k][1] + (P4[k + 1][1] - P4[k][1]) * t; return [x, y * YS, w > 0.5 ? height(sig, om, x, y) : Z0]; };
          st.side3 = S.surface(st.rim(v.sigma, v.omega), { u: [0, 4], v: [0, 1], nu: 320, nv: 1, c: S.colour('muted').clone().lerp(S.colour('plate'), S.dark ? 0.35 : 0.72), rough: 0.8, coat: 0, side: S.THREE.DoubleSide });
          S._floorZ = Z0 - 0.004;
          st.grid = S.lines([], { c: 'ink', opacity: S.dark ? 0.34 : 0.24, w: 1.1 });
          st.reAx = S.lines([], { c: 'ink', opacity: 0.8, w: 1.8 });
          st.prof = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.03 });
          st.ray = S.lines([], { c: 'c4', opacity: 0.95, w: 2.2 });
          st.mirror = S.sphere([0, 0, 0], 0.085, { c: 'c1' });
          st.rods = [0, 1].map(() => S.tube([], { c: '#c3c8ce', metal: 0.95, rough: 0.28, r: 0.014 }));   // the tent poles
          st.h = S.handle([0, 0, 0], { c: 'c1', r: 0.12, plane: [[0, 0, 1], [0, 0, 1.3]], bounds: [-3, 1, 0, 6 * YS], onDrag: (q) => { ctx.set('sigma', q.x, true); ctx.set('omega', q.y / YS, true); ctx.redraw(); } });
          S.label(T('stable', '安定'), [X0 + 0.2, -W1 * YS - 0.05, Z0 + 0.3], { small: true, c: 'c3', align: 'end', dy: 6 });
          S.label(T('unstable', '不安定'), [X1 + 0.1, W1 * YS + 0.1, Z0 + 0.35], { small: true, c: 'c2', dy: 6 });
          st.reLab = S.label(tx`\(\operatorname{Re}s\)`, [X1 + 0.2, 0, 0], { c: 'muted', dx: 8, dy: 20 });
          st.profLab = S.label(tx`\(\lvert H(i\omega)\rvert\)`, [0.35, 6.4 * YS, 0.7], { c: 'hl', to: [0, 0, 0] });
          st.poleLab = S.label('', [0, 0, 0], { c: 'c1', align: 'end', dx: -12, dy: 4 });
        },
        update(S, vv) {
          const sig = vv.sigma, om = vv.omega, key = `${sig}|${om}`;
          if (st.key3 !== key) {
            st.key3 = key;
            const pl = S.colour('plate'), k = S.dark ? 0.3 : 0, lo = S.colour('c1').clone().lerp(pl, 0.58 - k), hi = S.colour('c1').clone().lerp(pl, 0), warm = S.colour('c2').clone().lerp(pl, 0.44 - k), hot = S.colour('c2').clone().lerp(pl, 0.1);
            st.surf.update((x, y) => height(sig, om, x, y / YS), (x, y, p) => { const t = L.clamp((p[2] - Z0 * 0.7) / (ZS * A - Z0 * 0.7), 0, 1), e = t * t * (3 - 2 * t); return (x > 0 ? warm : lo).clone().lerp(x > 0 ? hot : hi, e); });
            st.side3.update(st.rim(sig, om));
            const up = 0.004, along = (a, b, n) => { const out = []; let prev = null; for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n, q = [x, y * YS, height(sig, om, x, y) + up]; if (prev) out.push([prev, q]); prev = q; } return out; };
            st.grid.update([...[-3, -2, -1, 1].flatMap((x) => along([x, -W1], [x, W1], 90)), ...[-6, -4, -2, 2, 4, 6].flatMap((y) => along([X0, y], [X1, y], 60))]);
            st.reAx.update(along([X0, 0], [X1, 0], 60)); st.reLab.set([X1 + 0.12, 0, height(sig, om, X1, 0)]);
            st.prof.update(L.seq(261, (i) => { const w = -W1 + 2 * W1 * i / 260; return [0, w * YS, height(sig, om, 0, w) + 0.02]; }));
            // the name of the gold profile stands over its far end, or over its middle when the pole is out there
            const wL = om > 3.6 ? 0.6 : 5.2, zL = height(sig, om, 0, wL); st.profLab.set([0.35, (wL + 1.2) * YS, zL + 1.05]); st.profLab.point([0, wL * YS, zL + 0.03]);
            const pz = height(sig, om, sig, om) + 0.06;
            st.h.at([sig, om * YS, pz]); st.h.userData.handle.plane = [[0, 0, 1], [0, 0, pz]];
            st.mirror.at([sig, -om * YS, height(sig, om, sig, -om) + 0.06]);
            st.mirror.visible = om > 1e-6;
            [om, -om].forEach((w, k) => st.rods[k].update(k && om < 1e-6 ? [] : [[sig, w * YS, 0], [sig, w * YS, pz]]));
            st.poleLab.set([sig, om * YS, pz + 0.1], tx`\(${tm(sig, 2)}${om > 1e-6 ? `+${tm(om, 2)}i` : ''}\)`);
            const wn = Math.hypot(sig, om), segs = [];
            if (sig < 0 && wn > 0.05) { const t1 = Math.min(3.5 / -sig * 0.98, 6.5 / Math.max(1e-6, om) * 0.98, 4); let prev = null; for (let i = 0; i <= 60; i++) { const t = t1 * i / 60, x = sig * t, y = om * t, q = [x, y * YS, height(sig, om, x, y) + 0.015]; if (prev) segs.push([prev, q]); prev = q; } }
            st.ray.update(segs);
          }
          draw2d(vv);
        },
        fallback(c, vv) { st.flat = true; draw2d(vv); },
      });
      if (!st.__v3 && !st.flat) draw2d(v);
    },
  };
  function polesPanels(ctx, v, st) {
    const sig = v.sigma, om = v.omega;
    st.anim?.stop(); st.p2.replaceChildren(); st.bar.replaceChildren(); st.leg.replaceChildren();
    const wn = Math.hypot(sig, om);
    if (st.flat) {
      st.c1.replaceChildren(); st.c2.replaceChildren(); st.c1.parentNode.classList.remove('is-wide'); L.h('p', 'lab-cap', st.c2, stepCap); st.p2 = L.h('div', '', st.c2);
      L.h('p', 'lab-cap', st.c1, T(tx`The \(s\)-plane: drag the upper pole`, tx`\(s\) 平面：上の極をドラッグしてください`));
      const f = L.fig(st.c1, { x: [-3.5, 1.5], y: [-6.5, 6.5], aspect: 1.1, maxH: 400, xlabel: tx`\(\operatorname{Re}s\)`, ylabel: tx`\(\operatorname{Im}s\)` });
      f.rect(-3.5, -6.5, 3.5, 13, { c: 'c3', fo: 0.07, nostroke: true, layer: 'under' });
      f.rect(0, -6.5, 1.5, 13, { c: 'c2', fo: 0.1, nostroke: true, layer: 'under' });
      f.text(-3.35, -6.0, T('stable', '安定'), { anchor: 'start', small: true, c: 'c3' });
      f.text(1.35, -6.0, T('unstable', '不安定'), { anchor: 'end', small: true, c: 'c2' });
      if (wn > 0.05) {
        f.line(L.seq(121, (i) => { const a = PI / 2 + PI * i / 120; return [wn * Math.cos(a), wn * Math.sin(a)]; }), { c: 'muted', w: 1, dash: '3 4' });
        if (sig < 0) f.seg([0, 0], [sig * 20 / wn, om * 20 / wn], { c: 'c4', w: 1.2, dash: '5 4' });
      }
      cross(f, sig, -om, 'c1');
      f.handle(sig, om, { c: 'c1', r: 9, label: T('Pole', '極'), bounds: [-3, 1, 0, 6], onDrag: (x, y) => { ctx.set('sigma', x, true); ctx.set('omega', y, true); ctx.redraw(); } });
    }
    const tMax = 10;
    const ys = L.sample(0, tMax, 600, (t) => step2(sig, om, t));
    const ymax = L.clamp(Math.max(1.3, ...ys.map((p) => p[1]).filter(Number.isFinite)) + 0.24, 1.3, 2.4);
    const g = L.fig(st.p2, { x: [0, tMax], y: [-0.6, ymax], aspect: st.flat ? 0.8 : 0.95, maxH: 400, xlabel: tx`\(t\)`, ylabel: tx`\(y\)` });
    g.hline(1, { c: 'ink', dash: '4 4' });
    if (sig < 0 && om > 1e-6) { const Am = Math.hypot(1, sig / om); for (const s of [1, -1]) g.line(L.sample(0, tMax, 200, (t) => 1 + s * Am * Math.exp(sig * t)), { c: 'c4', w: 1.2, dash: '3 3' }); }
    const os = sig < 0 && om > 1e-6 ? Math.exp(PI * sig / om) : null, ts = sig < 0 ? 4 / -sig : null;
    if (os !== null && PI / om < tMax) { g.dot(PI / om, 1 + os, { c: 'c2', r: 5, layer: 'main' }); g.text(PI / om, 1 + os, T(`overshoot ${fmt(os * 100, 1)}%`, `オーバーシュート ${fmt(os * 100, 1)}%`), { small: true, c: 'c2', dy: -10, anchor: 'start', dx: 8, layer: 'main' }); }
    if (ts !== null && ts < tMax) { g.vline(ts, { c: 'c3', dash: '2 3' }); const rt = ts < 0.62 * tMax; g.text(ts, -0.4, T(tx`settling \(\approx4/\lvert\sigma\rvert\)`, tx`整定 \(\approx4/\lvert\sigma\rvert\)`), { small: true, c: 'c3', dx: rt ? 6 : -6, anchor: rt ? 'start' : 'end', layer: 'main' }); }
    g.line(ys, { c: 'c1', w: 2.6 });
    st.anim = L.animator(st.bar, (dt, t) => { g.clear('over'); const tt = Math.min(tMax, t * 2.5); const y = step2(sig, om, tt); if (Number.isFinite(y) && y > -0.6 && y < ymax) g.dot(tt, y, { c: 'hl', r: 6.5 }); if (tt >= tMax) return false; }, { autoplay: false, once: true, initialT: 0, playLabel: T('Trace the response', '応答をたどる') });
    L.legend(st.leg, (st.flat ? [{ c: 'c1', label: T(tx`poles \(\sigma\pm i\omega\) and the response`, tx`極 \(\sigma\pm i\omega\) と応答`) }, { c: 'c4', dash: true, label: T(tx`envelope \(e^{\sigma t}\), and the constant-overshoot ray`, tx`包絡線 \(e^{\sigma t}\) と、オーバーシュート一定の半直線`) }, { c: 'muted', dash: true, label: T(tx`natural frequency \(\lvert s\rvert\)`, tx`固有振動数 \(\lvert s\rvert\)`) }]
      : [{ c: 'c1', label: T(tx`poles \(\sigma\pm i\omega\) and the step response`, tx`極 \(\sigma\pm i\omega\) とステップ応答`) }, { c: 'hl', label: T(tx`\(\lvert H(i\omega)\rvert\) along the imaginary axis`, tx`虚軸に沿った \(\lvert H(i\omega)\rvert\)`) }, { c: 'c4', dash: true, label: T(tx`envelope \(e^{\sigma t}\); on the surface, the constant-overshoot ray`, tx`包絡線 \(e^{\sigma t}\)。曲面上はオーバーシュート一定の半直線`) }]));
    const zeta = wn > 0 ? -sig / wn : 0;
    let pk = 0, wpk = 0; for (let i = 0; i <= 2000; i++) { const w = 8 * i / 2000, m = (sig * sig + om * om) / Math.hypot(sig, w - om) / Math.hypot(sig, w + om); if (m > pk) { pk = m; wpk = w; } }
    ctx.readout([{ k: T('poles', '極'), v: tx`\(${tm(sig, 2)}\pm${tm(om, 2)}i\)`, tone: 'key' }, { k: T(tx`damping ratio \(\zeta\)`, tx`減衰比 \(\zeta\)`), v: fmt(zeta, 3) }, { k: T('overshoot', 'オーバーシュート'), v: os === null ? (sig < 0 ? '0%' : '∞') : `${fmt(os * 100, 1)}%` }, { k: T('settling time', '整定時間'), v: ts === null ? '∞' : fmt(ts, 2), tone: sig >= 0 ? 'warn' : undefined }, { k: T(tx`peak of \(\lvert H(i\omega)\rvert\)`, tx`\(\lvert H(i\omega)\rvert\) の最大値`), v: sig >= 0 ? '∞' : T(tx`${fmt(pk, 3)} at \(\omega=${tm(wpk, 2)}\)`, tx`${fmt(pk, 3)}（\(\omega=${tm(wpk, 2)}\)）`) }],
      sig > 0 ? T(tx`A pole in the right half-plane: every disturbance grows like \(e^{\sigma t}\).`, tx`右半平面の極：あらゆる乱れが \(e^{\sigma t}\) のように増大します。`) : Math.abs(sig) < 1e-9 ? T(tx`On the imaginary axis the response oscillates forever without decaying, and \(\lvert H(i\omega)\rvert\) is infinite at the frequency of the pole.`, tx`虚軸上では応答は減衰せずに永遠に振動し、極の周波数で \(\lvert H(i\omega)\rvert\) は無限大になります。`) : om < 1e-9 ? T('Real poles: no oscillation, no overshoot.', '実数の極：振動もオーバーシュートもありません。') : T(tx`The closer the pole comes to the imaginary axis, the taller and sharper the resonance peak of \(\lvert H(i\omega)\rvert\), and the longer the response rings. Along the purple ray the overshoot stays fixed.`, tx`極が虚軸に近づくほど、\(\lvert H(i\omega)\rvert\) の共振のピークは高く鋭くなり、応答は長く鳴り続けます。紫の半直線に沿って動かすとオーバーシュートは一定です。`));
  }

  /* ---------- 2. PID ---------- */
  D.pid = {
    render(ctx, v) {
      const run = simulatePID(v.kp, v.ki, v.kd), P = pidPoles(v.kp, v.ki, v.kd);
      const maxRe = Math.max(...P.map((z) => z[0])), stable = maxRe < -1e-6, marginal = !stable && maxRe < 1e-6;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      c1.style.gridColumn = 'span 2';
      L.h('p', 'lab-cap', c1, T(tx`Output \(y\) and set-point \(r\) (top), control effort \(u\) (bottom); a load disturbance arrives at \(t=15\)`, tx`出力 \(y\) と目標値 \(r\)（上）、操作量 \(u\)（下）。\(t=15\) で負荷外乱が加わります`));
      const f = L.fig(c1, { x: [0, 40], y: [-0.4, 2], aspect: 0.4, maxH: 300 });
      f.rect(15, -0.4, 25, 2.4, { c: 'c2', fo: 0.05, nostroke: true, layer: 'under' });
      f.vline(15, { c: 'c2', dash: '3 3' }); f.text(15.3, 1.85, T('disturbance', '外乱'), { anchor: 'start', small: true, c: 'c2' });
      f.line([[0, 1], [40, 1]], { c: 'ink', w: 1.4, dash: '5 4' });
      f.line(run.map((p) => [p[0], p[1]]), { c: 'c1', w: 2.6 });
      const us = run.map((p) => p[2]).filter(Number.isFinite);
      const uLo = L.clamp(Math.min(-0.3, Math.min(...us) - 0.2), -6, 0), uHi = L.clamp(Math.max(1.6, Math.max(...us) + 0.2), 1.6, 8);
      const g = L.fig(c1, { x: [0, 40], y: [uLo, uHi], aspect: 0.22, minH: 130, maxH: 170, xlabel: tx`\(t\)` });
      g.line(run.map((p) => [p[0], p[2]]), { c: 'c2', w: 1.8 });
      L.h('p', 'lab-cap', c2, T('Closed-loop poles', '閉ループの極'));
      const hq = L.fig(c2, { x: [-3.5, 1], y: [-2.6, 2.6], aspect: 1.05, maxH: 440, xlabel: tx`\(\operatorname{Re}s\)`, ylabel: tx`\(\operatorname{Im}s\)` });
      hq.rect(0, -2.6, 1, 5.2, { c: 'c2', fo: 0.1, nostroke: true, layer: 'under' });
      P.forEach((z) => { const x = L.clamp(z[0], -3.4, 0.95), y = L.clamp(z[1], -2.5, 2.5); cross(hq, x, y, z[0] < 0 ? 'c1' : 'c2'); });
      const ys = run.map((p) => p[1]), pre = run.filter((p) => p[0] < 15), post = run.filter((p) => p[0] > 15);
      const peak = Math.max(...pre.map((p) => p[1])), os = Math.max(0, peak - 1);
      const errEnd = 1 - (run.at(-1)?.[1] ?? NaN), dip = 1 - Math.min(...post.map((p) => p[1]));
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`output \(y\)`, tx`出力 \(y\)`) }, { c: 'ink', dash: true, label: T(tx`set-point \(r=1\)`, tx`目標値 \(r=1\)`) }, { c: 'c2', label: T(tx`control effort \(u\)`, tx`操作量 \(u\)`) }]);
      void ys;
      const fin = (x, d) => (stable || marginal ? fmt(x, d) : '∞');
      ctx.readout([{ k: T('closed loop', '閉ループ'), v: stable ? T('stable', '安定') : marginal ? T('marginal', '安定限界') : T('unstable', '不安定'), tone: stable ? 'good' : 'warn' }, { k: T('overshoot', 'オーバーシュート'), v: stable || marginal ? `${fmt(os * 100, 1)}%` : '∞' }, { k: T('dip after disturbance', '外乱後の落ち込み'), v: fin(dip, 3) }, { k: T(tx`error at \(t=40\)`, tx`\(t=40\) での誤差`), v: fin(errEnd, 4), tone: 'key' }, { k: T('slowest pole', '最も遅い極'), v: fmt(maxRe, 3) }],
        marginal ? T(tx`A closed-loop pole sits at \(s=0\): with no integral action and no proportional gain nothing pulls the output back, so any offset stays or drifts.`, tx`閉ループの極が \(s=0\) にあります。積分動作も比例ゲインもないので出力を引き戻すものがなく、ずれは残るか漂います。`) : !stable ? T('A pair of poles has crossed into the right half-plane: the loop now amplifies its own oscillation.', '一対の極が右半平面に入りました。ループが自分自身の振動を増幅しています。') : v.ki === 0 ? T('With no integral action the disturbance leaves a permanent offset.', '積分動作がないと、外乱は恒久的なずれを残します。') : T('The integral term slowly removes the offset the disturbance caused; the derivative term damps the ringing.', '積分項が外乱によるずれをゆっくり取り除き、微分項が振動を抑えます。'));
    },
  };

  /* ---------- 3. Bode and Nyquist ---------- */
  D['bode-nyquist'] = {
    render(ctx, v) {
      const K = v.gain, tau = v.delay, M = margins(K, tau), N = encirclements(K, tau), stable = N === 0;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T('Bode plot: gain in decibels and phase in degrees', 'ボード線図：デシベルのゲインと度の位相'));
      const lw = (w) => Math.log10(w), decades = [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']];
      const gm = L.fig(c1, { x: [-2, 2], y: [-80, 42], aspect: 0.55, maxH: 230, ylabel: 'dB', ticksX: decades });
      gm.hline(0, { c: 'ink', dash: '4 4' });
      gm.line(L.sample(-2, 2, 400, (x) => 20 * Math.log10(loopAt(K, tau, Math.pow(10, x))[2])), { c: 'c1', w: 2.4 });
      const gp = L.fig(c1, { x: [-2, 2], y: [-540, 100], aspect: 0.55, maxH: 230, xlabel: tx`\(\omega\)`, ylabel: T('phase (°)', '位相（°）'), ticksX: decades, ticksY: [[0, '0'], [-180, '−180'], [-360, '−360'], [-540, '−540']] });
      gp.hline(-180, { c: 'c2', dash: '4 4' });
      gp.line(L.sample(-2, 2, 400, (x) => loopAt(K, tau, Math.pow(10, x))[3] * 180 / PI), { c: 'c3', w: 2.4 });
      if (M.wc !== null && M.wc > 0.01 && M.wc < 100) { gm.vline(lw(M.wc), { c: 'hl', dash: '3 3' }); gp.vline(lw(M.wc), { c: 'hl', dash: '3 3' }); const ph = loopAt(K, tau, M.wc)[3] * 180 / PI; if (Number.isFinite(M.pm)) { gp.seg([lw(M.wc), -180], [lw(M.wc), ph], { c: 'hl', w: 3.4 }); gp.text(lw(M.wc), -180, T(`PM ${fmt(M.pm, 0)}°`, `位相余裕 ${fmt(M.pm, 0)}°`), M.pm > 0 ? { small: true, c: 'hl', dx: -8, dy: 17, anchor: 'end' } : { small: true, c: 'hl', dx: 8, dy: -9, anchor: 'start' }); } }
      if (M.w180 !== null && M.w180 > 0.01 && M.w180 < 100) { gm.vline(lw(M.w180), { c: 'c2', dash: '3 3' }); gp.vline(lw(M.w180), { c: 'c2', dash: '3 3' }); const db = 20 * Math.log10(loopAt(K, tau, M.w180)[2]); gm.seg([lw(M.w180), 0], [lw(M.w180), db], { c: 'c2', w: 3.4 }); gm.text(lw(M.w180), Math.max(0, db), T(`GM ${fmt(-db, 1)} dB`, `ゲイン余裕 ${fmt(-db, 1)} dB`), { small: true, c: 'c2', dx: 8, dy: -9, anchor: 'start' }); }
      L.h('p', 'lab-cap', c2, T('Nyquist plot: the same function as one curve in the complex plane', 'ナイキスト線図：同じ関数を複素平面上の一本の曲線として'));
      const R = Math.max(2.4, 1.08 * K + 0.4);
      const nq = L.fig(c2, { x: [-R, R], y: [-R * 0.9, R * 0.9], equal: true, maxH: 440, xlabel: tx`\(\operatorname{Re}L\)`, ylabel: tx`\(\operatorname{Im}L\)` });
      nq.circle(0, 0, 1, { c: 'muted', w: 1, dash: '3 4' });
      const ws = L.seq(1600, (i) => Math.pow(10, -3 + 5 * i / 1599));
      const pts = ws.map((w) => loopAt(K, tau, w).slice(0, 2));
      nq.line(pts.map(([x, y]) => [x, -y]), { c: 'c1', w: 1.4, dash: '4 3', op: 0.6 });
      nq.line(pts, { c: 'c1', w: 2.6 });
      [0.3, 1, 3].forEach((w) => {
        const [x, y] = loopAt(K, tau, w); const [x2, y2] = loopAt(K, tau, w * 1.05); nq.arrow([x, y], [x2, y2], { c: 'c1', w: 2.6 });
        // label on the outer side of the spiral: push it away from the origin, in pixels
        const px = nq.X(x) - nq.X(0), py = nq.Y(y) - nq.Y(0), m = Math.hypot(px, py) || 1;
        if (m > 52) nq.text(x, y, tx`\(\omega=${w}\)`, { small: true, c: 'muted', dx: 16 * px / m, dy: 16 * py / m + 4, anchor: px < -0.3 * m ? 'end' : px > 0.3 * m ? 'start' : 'middle' });
      });
      nq.dot(-1, 0, { c: 'c2', r: 6 }); nq.text(-1, 0, tx`\(-1\)`, { small: true, c: 'c2', dy: 17, dx: -5, anchor: 'end' });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(L(i\omega)\), \(\omega>0\)`, tx`\(L(i\omega)\)、\(\omega>0\)`) }, { c: 'c1', dash: true, label: T(tx`its mirror, \(\omega<0\)`, tx`その鏡像、\(\omega<0\)`) }, { c: 'c3', label: T('phase', '位相') }, { c: 'hl', label: T('gain crossover and phase margin', 'ゲイン交差と位相余裕') }, { c: 'c2', label: T('phase crossover and gain margin', '位相交差とゲイン余裕') }]);
      ctx.readout([{ k: T('closed loop', '閉ループ'), v: stable ? T('stable', '安定') : T('unstable', '不安定'), tone: stable ? 'good' : 'warn' }, { k: T(tx`encirclements of \(-1\)`, tx`\(-1\) を囲む回数`), v: String(N), tone: 'key' }, { k: T('gain margin', 'ゲイン余裕'), v: Number.isFinite(M.gm) ? `×${fmt(M.gm, 3)}` : '∞' }, { k: T('phase margin', '位相余裕'), v: Number.isFinite(M.pm) ? `${fmt(M.pm, 1)}°` : '∞' }],
        tau > 0 ? T('Delay leaves the gain curve untouched and only pulls the phase down, so it eats the phase margin first.', '遅れはゲイン曲線を変えず位相だけを下げるので、まず位相余裕を食いつぶします。') : T(tx`Without delay the loop is stable for \(K<8\); watch the curve reach \(-1\) exactly as the gain margin reaches \(\times1\).`, tx`遅れがなければ \(K<8\) でループは安定です。ゲイン余裕が \(\times1\) に達するちょうどそのとき、曲線が \(-1\) に届きます。`));
    },
  };
})();

/* ---------- experiments 4 to 6: state space, LQR, and an inverted pendulum on a cart ---------- */
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, DEG = PI / 180, tx = String.raw;
  const M0 = window.LabModels['control-theory'];
  const fmT = (x, d) => String(fmt(x, d)).replace(/−/g, '-');

  /* ---------- small dense linear algebra ---------- */
  const zeros = (n, m = n) => Array.from({ length: n }, () => new Array(m).fill(0));
  const mm = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const tr = (A) => A[0].map((_, j) => A.map((r) => r[j]));
  const madd = (A, B, b = 1) => A.map((r, i) => r.map((x, j) => x + b * B[i][j]));
  const msc = (A, s) => A.map((r) => r.map((x) => x * s));
  const mv = (A, x) => A.map((r) => r.reduce((s, a, k) => s + a * x[k], 0));
  const solve = (A0, b0) => { // Gaussian elimination with partial pivoting
    const n = b0.length, A = A0.map((r, i) => [...r, b0[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]];
      if (Math.abs(A[c][c]) < 1e-14) return null;
      for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
    }
    return A.map((r, i) => r[n] / r[i]);
  };
  // Lyapunov equation A W + W A^T + M = 0 for 2x2 (W symmetric)
  const lyap2 = (A, Mq) => {
    const [[a, b], [c, d]] = A;
    const s = solve([[2 * a, 2 * b, 0], [c, a + d, b], [0, 2 * c, 2 * d]], [-Mq[0][0], -Mq[0][1], -Mq[1][1]]);
    return s ? [[s[0], s[1]], [s[1], s[2]]] : null;
  };
  const eigSym2 = (W) => { // eigenvalues (ascending) and unit eigenvectors of a symmetric 2x2
    const a = W[0][0], b = W[0][1], d = W[1][1], m = (a + d) / 2, r = Math.hypot((a - d) / 2, b);
    const l1 = m - r, l2 = m + r, th = 0.5 * Math.atan2(2 * b, a - d);
    return { l: [l1, l2], v: [[-Math.sin(th), Math.cos(th)], [Math.cos(th), Math.sin(th)]] };
  };
  // continuous algebraic Riccati equation A'P + PA - P B R^-1 B'P + Q = 0, single input, by integrating the Riccati flow
  // to its steady state with RK4 (P(0) = 0 converges for stabilizable, detectable pairs)
  const careCache = new Map();
  function care(A, B, Q, R) {
    const key = [A, B, Q, R].flat(3).join(","); if (careCache.has(key)) return careCache.get(key);
    const n = A.length, Bc = B.map((x) => [x]), At = tr(A);
    const f = (P) => { const PB = mm(P, Bc); return madd(madd(madd(mm(At, P), mm(P, A)), msc(mm(PB, tr(PB)), -1 / R)), Q); };
    let P = zeros(n), h = 0.002;
    for (let it = 0; it < 200000; it++) {
      const k1 = f(P), k2 = f(madd(P, k1, h / 2)), k3 = f(madd(P, k2, h / 2)), k4 = f(madd(P, k3, h));
      const dP = madd(madd(k1, k2, 2), madd(k3, k4, 0.5), 2).map((r) => r.map((x) => x * h / 6));
      P = madd(P, dP);
      const res = Math.max(...k1.flat().map(Math.abs));
      if (res < 1e-10) break;
      if (it % 4000 === 3999) h = Math.min(h * 1.5, 0.02);
    }
    P = madd(P, tr(P)).map((r) => r.map((x) => x / 2));
    const K = mv(tr(P), B).map((x) => x / R);
    const out = { P, K };
    if (careCache.size > 60) careCache.clear();
    careCache.set(key, out);
    return out;
  }
  // characteristic polynomial (Faddeev-LeVerrier), monic, highest power first
  function charpoly(A) {
    const n = A.length; let Mk = zeros(n); const c = [1];
    for (let k = 1; k <= n; k++) {
      Mk = madd(mm(A, Mk), A.map((r, i) => r.map((_, j) => (i === j ? c[k - 1] : 0))));
      c.push(-mm(A, Mk).reduce((s, r, i) => s + r[i], 0) / k);
    }
    return c;
  }
  const eigs = (A) => M0.roots(charpoly(A));

  /* ---------- 4. controllability and observability ---------- */
  const SS_A = [[-1, 0.8], [0, -2]];
  // eigenvectors of SS_A: e1 = (1, 0) for -1, (-0.8, 1) for -2
  const SS_EV = [[1, 0], [-0.8 / Math.hypot(0.8, 1), 1 / Math.hypot(0.8, 1)]];
  function ssModel(beta, gamma) {
    const B = [Math.cos(beta * DEG), Math.sin(beta * DEG)], C = [Math.cos(gamma * DEG), Math.sin(gamma * DEG)];
    const AB = mv(SS_A, B), CA = [C[0] * SS_A[0][0] + C[1] * SS_A[1][0], C[0] * SS_A[0][1] + C[1] * SS_A[1][1]];
    const detC = B[0] * AB[1] - B[1] * AB[0], detO = C[0] * CA[1] - C[1] * CA[0];
    const Wc = lyap2(SS_A, [[B[0] * B[0], B[0] * B[1]], [B[0] * B[1], B[1] * B[1]]]);
    const Wo = lyap2(tr(SS_A), [[C[0] * C[0], C[0] * C[1]], [C[0] * C[1], C[1] * C[1]]]);
    return { B, C, AB, CA, detC, detO, Wc, Wo, ec: eigSym2(Wc), eo: eigSym2(Wo) };
  }
  D['ct-state-space'] = {
    render(ctx, v) {
      const G = ssModel(v.beta, v.gamma), R = 1.36;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const base = (col, cap) => {
        L.h('p', 'lab-cap', col, cap);
        const f = L.fig(col, { x: [-R, R], y: [-R, R], equal: true, maxH: 340, xlabel: tx`\(x_1\)`, ylabel: tx`\(x_2\)` });
        SS_EV.forEach((e, k) => { const h = k ? 1.5 : 2; f.line([[-h * e[0], -h * e[1]], [h * e[0], h * e[1]]], { c: 'muted', w: 1.2, dash: '5 4', layer: 'under' }); });
        f.text(R - 0.04, 0, tx`\(\lambda=-1\)`, { anchor: 'end', dy: 17, small: true, c: 'muted', layer: 'over' });
        const e2 = SS_EV[1]; f.text(-1.4 * e2[0], -1.4 * e2[1], tx`\(\lambda=-2\)`, { anchor: 'end', dx: -9, dy: 4, small: true, c: 'muted', layer: 'over' });
        return f;
      };
      // left: unit-energy reachable set {x' Wc^-1 x <= 1} = Wc^(1/2) (unit disc)
      const f1 = base(c1, T(tx`Controllability: the states reachable with input energy \(\int u^2\,dt\le1\) fill the ellipse \(x^{\mathsf T}W_c^{-1}x\le1\). Drag the tip of \(B\).`, tx`可制御性：入力エネルギー \(\int u^2\,dt\le1\) で到達できる状態は楕円 \(x^{\mathsf T}W_c^{-1}x\le1\) を埋めます。\(B\) の先端をドラッグできます。`));
      const ell = (E, sc) => L.seq(181, (i) => { const a = L.TAU * i / 180, u = [Math.cos(a), Math.sin(a)]; const s0 = sc(E.l[0]), s1 = sc(E.l[1]); return [s0 * u[0] * E.v[0][0] + s1 * u[1] * E.v[1][0], s0 * u[0] * E.v[0][1] + s1 * u[1] * E.v[1][1]]; });
      const sqrtP = (l) => Math.sqrt(Math.max(0, l));
      const kc = 1.7; // scale the ellipse for visibility: drawn is kc times the unit-energy set
      f1.poly(ell(G.ec, (l) => kc * sqrtP(l)), { c: 'c1', fo: 0.18, w: 2 });
      f1.arrow([0, 0], [G.B[0], G.B[1]], { c: 'c2', w: 2.8 });
      f1.arrow([0, 0], [0.5 * G.AB[0], 0.5 * G.AB[1]], { c: 'c4', w: 2, dash: '4 3' });
      f1.text(G.B[0], G.B[1], tx`\(B\)`, { dx: G.B[0] >= 0 ? 10 : -10, anchor: G.B[0] >= 0 ? 'start' : 'end', dy: -6, c: 'c2' });
      f1.text(0.5 * G.AB[0], 0.5 * G.AB[1], tx`\(\tfrac12AB\)`, { dx: 8, dy: 14, anchor: 'start', small: true, c: 'c4' });
      f1.handle(G.B[0], G.B[1], { c: 'c2', label: tx`\(B\)`, onDrag: (x, y) => { let a = Math.atan2(y, x) / DEG; if (a < 0) a += 180; if (a > 180) a -= 180; ctx.set('beta', Math.round(a)); } });
      // right: unit output-energy states {x' Wo x = 1}; long axis = poorly observed
      const f2 = base(c2, T(tx`Observability: from each state on the curve \(x^{\mathsf T}W_ox=1\) the free response gives output energy \(\int y^2\,dt=1\). Drag the tip of \(C^{\mathsf T}\).`, tx`可観測性：曲線 \(x^{\mathsf T}W_ox=1\) 上のどの状態からも、自由応答の出力エネルギーは \(\int y^2\,dt=1\) です。\(C^{\mathsf T}\) の先端をドラッグできます。`));
      const ko = 0.25;
      const lo = G.eo.l[0];
      if (lo > 1e-9) f2.poly(ell(G.eo, (l) => ko / sqrtP(l)), { c: 'c3', fo: 0.16, w: 2 });
      else { // unobservable direction: the curve degenerates into two parallel lines
        const u = G.eo.v[0], w = G.eo.v[1], d = ko / sqrtP(G.eo.l[1]);
        [-1, 1].forEach((sg) => f2.line([[sg * d * w[0] - 3 * u[0], sg * d * w[1] - 3 * u[1]], [sg * d * w[0] + 3 * u[0], sg * d * w[1] + 3 * u[1]]], { c: 'c3', w: 2 }));
        const sg = u[0] > 0 ? -1 : 1; f2.text(sg * 0.72 * u[0], sg * 0.72 * u[1], T('unobservable direction', '観測できない方向'), { dx: Math.abs(u[1]) > 0.3 ? -8 : 0, dy: -8, anchor: Math.abs(u[1]) > 0.3 ? 'end' : 'middle', small: true, c: 'c2' });
      }
      f2.arrow([0, 0], [G.C[0], G.C[1]], { c: 'c2', w: 2.8 });
      f2.text(G.C[0], G.C[1], tx`\(C^{\mathsf T}\)`, { dx: G.C[0] >= 0 ? 10 : -10, anchor: G.C[0] >= 0 ? 'start' : 'end', dy: -6, c: 'c2' });
      f2.handle(G.C[0], G.C[1], { c: 'c2', label: tx`\(C^{\mathsf T}\)`, onDrag: (x, y) => { let a = Math.atan2(y, x) / DEG; if (a < 0) a += 180; if (a > 180) a -= 180; ctx.set('gamma', Math.round(a)); } });
      L.legend(ctx.host, [{ c: 'muted', dash: true, label: T(tx`eigenvector lines of \(A\) (the two modes)`, tx`\(A\) の固有ベクトルの直線（2つのモード）`) }, { kind: 'fill', c: 'c1', label: T(tx`reachable set, drawn \(1.7\times\) larger`, tx`到達可能集合（\(1.7\) 倍に拡大）`) }, { kind: 'fill', c: 'c3', label: T(tx`unit output energy, drawn at \(\tfrac14\) scale`, tx`出力エネルギー1の曲線（\(\tfrac14\) に縮小）`) }]);
      const cOK = Math.abs(G.detC) > 1e-3, oOK = Math.abs(G.detO) > 1e-3;
      ctx.readout([
        { k: tx`\(\det[B\ \ AB]\)`, v: fmt(G.detC, 3), tone: cOK ? 'good' : 'warn' },
        { k: T(tx`energy to reach the hardest unit state, \(1/\lambda_{\min}(W_c)\)`, tx`最も難しい単位状態に届くエネルギー \(1/\lambda_{\min}(W_c)\)`), v: G.ec.l[0] > 1e-9 ? fmt(1 / G.ec.l[0], 3) : '∞', tone: 'key' },
        { k: tx`\(\det\begin{bmatrix}C\\CA\end{bmatrix}\)`, v: fmt(G.detO, 3), tone: oOK ? 'good' : 'warn' },
        { k: T(tx`weakest output energy, \(\lambda_{\min}(W_o)\)`, tx`最小の出力エネルギー \(\lambda_{\min}(W_o)\)`), v: fmt(Math.max(0, G.eo.l[0]), 3) },
      ], (cOK ? T('Controllable: every state can be reached. ', '可制御：どの状態にも到達できます。') : T(tx`Not controllable: \(B\) lies on an eigenvector line, so the input only ever excites that one mode and the reachable set is a segment. `, tx`可制御ではありません：\(B\) が固有ベクトルの直線上にあるので、入力はそのモードしか励起せず、到達可能集合は線分になります。`))
        + (oOK ? T('Observable: the output distinguishes every initial state.', '可観測：出力からどの初期状態も区別できます。') : T(tx`Not observable: \(C\) is perpendicular to an eigenvector, so that mode never shows in \(y\).`, tx`可観測ではありません：\(C\) が固有ベクトルと直交するので、そのモードは \(y\) に決して現れません。`)));
    },
  };

  /* ---------- 5. LQR on the double integrator ---------- */
  // x' = v, v' = u, cost J = int (q x^2 + qv v^2 + u^2) dt; P = [[sqrt(q) p22, sqrt(q)], [sqrt(q), p22]], p22 = sqrt(qv + 2 sqrt(q))
  function lqr2(q, qv) {
    const p12 = Math.sqrt(q), p22 = Math.sqrt(qv + 2 * p12), p11 = p12 * p22;
    const K = [p12, p22], disc = p22 * p22 - 4 * p12;
    const poles = disc >= 0 ? [[(-p22 - Math.sqrt(disc)) / 2, 0], [(-p22 + Math.sqrt(disc)) / 2, 0]] : [[-p22 / 2, -Math.sqrt(-disc) / 2], [-p22 / 2, Math.sqrt(-disc) / 2]];
    return { P: [[p11, p12], [p12, p22]], K, poles, zeta: p22 / (2 * Math.sqrt(p12)), wn: Math.sqrt(p12) };
  }
  function simLQR(K, x0, v0, q, qv, tMax = 12, h = 0.005) {
    let x = x0, vv = v0, J = 0; const out = [];
    const f = (x, v) => [v, -K[0] * x - K[1] * v];
    const N = Math.round(tMax / h);
    for (let i = 0; i <= N; i++) {
      const u = -K[0] * x - K[1] * vv;
      if (i % 4 === 0) out.push([i * h, x, vv, u]);
      const run = (x, v) => q * x * x + qv * v * v + (K[0] * x + K[1] * v) ** 2;
      const k1 = f(x, vv), k2 = f(x + h / 2 * k1[0], vv + h / 2 * k1[1]), k3 = f(x + h / 2 * k2[0], vv + h / 2 * k2[1]), k4 = f(x + h * k3[0], vv + h * k3[1]);
      const xn = x + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), vn = vv + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      J += h / 2 * (run(x, vv) + run(xn, vn));
      x = xn; vv = vn;
    }
    return { out, J };
  }
  // The bowl z = x'Px over the (x, x') plane, cut at a level set. Each axis is scaled so that the rim stays in the frame.
  function bowl(P, V0) {
    const [[a, b], [, d]] = P, det = a * d - b * b, rim = Math.max(5 * a, 1.1 * V0), E = eigSym2(P);
    const sx = 1.55 * Math.sqrt(det / (rim * d)), sv = 1.55 * Math.sqrt(det / (rim * a)), H = 0.82;
    const V = (x, w) => a * x * x + 2 * b * x * w + d * w * w;
    const at = (x, w) => [x * sx, w * sv, H * V(x, w) / rim];
    const polar = (r, t) => { const c = r * Math.sqrt(rim / E.l[0]) * Math.cos(t), e = r * Math.sqrt(rim / E.l[1]) * Math.sin(t); return [c * E.v[0][0] + e * E.v[1][0], c * E.v[0][1] + e * E.v[1][1]]; };
    // the inner surface, moved a distance h along its upward normal
    const lift = (x, w, h) => { const p = at(x, w), gx = 2 * H * (a * x + b * w) / rim / sx, gy = 2 * H * (b * x + d * w) / rim / sv, m = Math.hypot(gx, gy, 1); return [p[0] - h * gx / m, p[1] - h * gy / m, p[2] + h / m]; };
    return { V, at, lift, polar, rim, sx, sv, H };
  }
  function lqrFlat(ctx, host, S, sim, Jp, x0, v0) {
    host.replaceChildren();
    const R = 2.4, f = L.fig(host, { x: [-R, R], y: [-R, R], equal: true, maxH: 360, xlabel: T(tx`position \(x\)`, tx`位置 \(x\)`), ylabel: T(tx`velocity \(\dot x\)`, tx`速度 \(\dot x\)`) });
    const E = eigSym2(S.P);
    [0.25, 0.5, 1, 2, 4].map((c) => c * Math.max(Jp, 1e-3)).forEach((lev, k) => f.line(L.seq(161, (i) => { const a = L.TAU * i / 160, s0 = Math.sqrt(lev / E.l[0]), s1 = Math.sqrt(lev / E.l[1]); return [s0 * Math.cos(a) * E.v[0][0] + s1 * Math.sin(a) * E.v[1][0], s0 * Math.cos(a) * E.v[0][1] + s1 * Math.sin(a) * E.v[1][1]]; }), { c: 'c4', w: k === 2 ? 1.8 : 1, op: k === 2 ? 0.9 : 0.45, layer: 'under' }));
    f.line(sim.out.map((r) => [r[1], r[2]]), { c: 'c1', w: 2.8, arrow: true });
    f.dot(0, 0, { c: 'ink', r: 4, layer: 'main' });
    f.handle(x0, v0, { c: 'hl', label: T('initial state', '初期状態'), bounds: [-2, 2, -2, 2], onDrag: (x, y) => { ctx.set('x0', Math.round(x * 20) / 20, true); ctx.set('v0', Math.round(y * 20) / 20, true); ctx.redraw(); } });
    return f;
  }
  D['ct-lqr'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, q = Math.pow(10, v.logq), qv = v.qv, S = lqr2(q, qv), x0 = v.x0, v0 = v.v0;
      const sim = simLQR(S.K, x0, v0, q, qv, L.clamp(14 / Math.max(0.1, -Math.max(...S.poles.map((z) => z[0]))), 12, 120)), Jp = S.P[0][0] * x0 * x0 + 2 * S.P[0][1] * x0 * v0 + S.P[1][1] * v0 * v0;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, ''); st.v3 = L.h('div', '', st.c1);
        L.h('p', 'lab-cap', st.c2, T(tx`Position \(x(t)\) and the control force \(u(t)=-K_1x-K_2\dot x\)`, tx`位置 \(x(t)\) と制御力 \(u(t)=-K_1x-K_2\dot x\)`));
        st.g2 = L.h('div', '', st.c2); st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ c: 'c1', label: T(tx`trajectory and \(x(t)\)`, tx`軌道と \(x(t)\)`) }, { c: 'c4', label: T(tx`levels of \(x^{\mathsf T}Px\); bold: the start`, tx`\(x^{\mathsf T}Px\) の等高線（太線は始点）`) }, { c: 'c2', dash: '5 3', label: T(tx`control \(u(t)\)`, tx`制御 \(u(t)\)`) }]);
      }
      st.g2.replaceChildren();
      const um = Math.max(2.2, ...sim.out.map((r) => Math.abs(r[3]))) * 1.08, seen = sim.out.filter((r) => r[0] <= 12);
      const g = L.fig(st.g2, { x: [0, 12], y: [-um, um], aspect: 0.8, maxH: 340, xlabel: T(tx`time \(t\)`, tx`時間 \(t\)`) });
      g.hline(0, { c: 'muted', w: 1 });
      g.line(seen.map((r) => [r[0], r[3]]), { c: 'c2', w: 1.8, dash: '5 3' });
      g.line(seen.map((r) => [r[0], r[1]]), { c: 'c1', w: 2.6 });
      const place = (t) => {
        const r = sim.out[Math.min(sim.out.length - 1, Math.round(t / 0.02))];
        g.clear('over'); if (t > 0) { g.seg([r[0], -um], [r[0], um], { c: 'hl', w: 1.4, dash: '4 3', layer: 'over' }); g.dot(r[0], r[3], { c: 'c2', r: 4.5, layer: 'over' }); } g.dot(r[0], r[1], { c: 'hl', r: 6, layer: 'over' });
        if (st.flat) { if (st.ff) { st.ff.clear('over'); if (t > 0) st.ff.dot(r[1], r[2], { c: 'c1', r: 6, layer: 'over' }); } }
        else if (st.B && st.hd) st.hd.at(st.B.lift(r[1], r[2], 0.075));
        const V = S.P[0][0] * r[1] * r[1] + 2 * S.P[0][1] * r[1] * r[2] + S.P[1][1] * r[2] * r[2];
        ctx.readout([
          { k: tx`\(K=[K_1,\ K_2]\)`, v: tx`\([${fmT(S.K[0], 3)},\ ${fmT(S.K[1], 3)}]\)`, tone: 'key' },
          { k: T(tx`damping \(\zeta\)`, tx`減衰比 \(\zeta\)`), v: fmt(S.zeta, 3) },
          { k: T(tx`cost \(x_0^{\mathsf T}Px_0\)`, tx`コスト \(x_0^{\mathsf T}Px_0\)`), v: fmt(Jp, 4), tone: 'key' },
          { k: T('cost by simulation', 'シミュレーションのコスト'), v: fmt(sim.J, 4), tone: Math.abs(sim.J - Jp) < 1e-3 * Math.max(1, Jp) ? 'good' : 'warn' },
          { k: T(tx`still to pay at \(t=${fmT(r[0], 1)}\)`, tx`\(t=${fmT(r[0], 1)}\) での残りコスト`), v: fmt(V, 3) },
        ], qv === 0 ? T(tx`With no weight on velocity the optimal damping is always \(\zeta=1/\sqrt2\approx0.707\), whatever \(q\): raising \(q\) only speeds the loop up, with \(\omega_n=q^{1/4}\).`, tx`速度に重みがないとき、最適な減衰比は \(q\) によらずいつも \(\zeta=1/\sqrt2\approx0.707\) です。\(q\) を上げてもループが速くなるだけで、\(\omega_n=q^{1/4}\) です。`)
          : T(tx`Weighting velocity adds damping: \(K_2=\sqrt{q_v+2\sqrt q}\) grows while \(K_1=\sqrt q\) does not change.`, tx`速度に重みをかけると減衰が増えます。\(K_1=\sqrt q\) は変わらず、\(K_2=\sqrt{q_v+2\sqrt q}\) が大きくなります。`));
      };
      st.anim?.stop(); st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, t) => { const s = Math.min(12, 1.4 * t); place(s); return s < 12; }, { autoplay: false, once: true, duration: 12 / 1.4, initialT: 0, playLabel: T('Release the state', '状態を放す') });
      const B = st.B = bowl(S.P, Jp);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.72, maxH: 470, camera: [-0.99, -3.22, 4.49], target: [0.24, 0.16, 0.2], fov: ctx.host.clientWidth < 520 ? 38 : 34.5,   // the long way of the bowl across the frame, its floor in view
        init(S3) {
          st.flat = false; S3.backdrop();
          L.setText(st.cap1, T(tx`The cost still to come, \(x^{\mathsf T}Px\), as a bowl over position \(x\) and velocity \(\dot x\). Under \(u=-Kx\) the state always runs downhill. Drag the gold start; the axes rescale with the weights.`, tx`残りのコスト \(x^{\mathsf T}Px\) を、位置 \(x\) と速度 \(\dot x\) の上の器として描いています。\(u=-Kx\) のもとで状態は必ず下り続けます。金色の始点をドラッグできます。軸の縮尺は重みに合わせて変わります。`));
          const pl = S3.colour('plate'), lo = S3.colour('c4').clone().lerp(pl, S3.dark ? 0.62 : 0.68), hi = S3.colour('c4').clone().lerp(pl, S3.dark ? 0.2 : 0.26), TH = 0.045, N = 144;
          st.inn = S3.surface(() => [0, 0, 0], { u: [0, 1], v: [0, L.TAU], nu: 56, nv: N, rough: 0.42, coat: 0.5, colour: (r) => lo.clone().lerp(hi, r * r) });
          st.out = S3.surface(() => [0, 0, 0], { u: [0, 1], v: [0, L.TAU], nu: 56, nv: N, c: hi, rough: 0.5, coat: 0.4 });
          st.lip = S3.surface(() => [0, 0, 0], { u: [0, 1], v: [0, L.TAU], nu: 6, nv: N, c: hi, rough: 0.35, coat: 0.6 });
          st.shape = (B) => {
            st.inn.update((r, t) => B.at(...B.polar(r, t)));
            st.out.update((r, t) => B.lift(...B.polar(r, t), -TH));
            // a rounded lip joins the two shells
            st.lip.update((u, t) => { const p = B.polar(1, t), a = B.at(...p), b = B.lift(...p, -TH), m = a.map((x, k) => (x + b[k]) / 2), n = a.map((x, k) => (x - b[k]) / 2), c = Math.cos(PI * u), e = Math.sin(PI * u); const rad = Math.hypot(a[0], a[1]) || 1; return [m[0] + c * n[0] + e * a[0] / rad * 0.008, m[1] + c * n[1] + e * a[1] / rad * 0.008, m[2] + c * n[2] + e * 0.022]; });
          };
          st.shape(st.B);                                   // real geometry before the first frame
          S3._floorZ = -TH - 0.002;
          st.rings = S3.lines([], { c: hi.clone().lerp(S3.colour('c4'), 0.75), opacity: 1, w: 1.4 });
          st.ring0 = S3.tube([], { c: 'c4', r: 0.012, closed: true });
          st.axes3 = S3.lines([], { c: hi.clone().lerp(S3.colour('ink'), 0.6), opacity: 1, w: 1.5 });
          st.path = S3.tube([], { c: 'c1', r: 0.02 });
          S3.sphere([0, 0, 0.03], 0.03, { c: 'ink' });
          st.xL = S3.label(tx`\(x\)`, [1.7, 0, 1], { c: 'muted', align: 'middle', dy: 10 }); st.vL = S3.label(tx`\(\dot x\)`, [0, 1.7, 1], { c: 'muted', align: 'middle', dy: 8 });
          st.pL = S3.label('', [0, 0, 1], { small: true, c: 'c4', align: 'middle' });
          st.hd = S3.handle([0, 0, 0], {
            c: 'hl', r: 0.075, plane: [[0, 0, 1], [0, 0, 0.5]],
            onDrag: (p) => {
              const W = st.B; let x = L.clamp(p.x / W.sx, -2, 2), w = L.clamp(p.y / W.sv, -2, 2); const k = W.V(x, w) / (0.95 * W.rim); if (k > 1) { x /= Math.sqrt(k); w /= Math.sqrt(k); }
              x = Math.round(x * 20) / 20; w = Math.round(w * 20) / 20; ctx.set('x0', x, true); ctx.set('v0', w, true); ctx.redraw(); return st.B.lift(x, w, 0.075);
            },
          });
        },
        update(S3) {
          const W = st.B; st.shape(W);
          const ring = (r, h = 0.004) => L.seq(145, (i) => W.lift(...W.polar(r, L.TAU * i / 144), h));
          const segs = [], add = (pts) => { for (let i = 1; i < pts.length; i++) segs.push([pts[i - 1], pts[i]]); };
          const r0 = Math.sqrt(Jp / W.rim);
          [0.25, 0.5, 0.75].forEach((k) => add(ring(Math.sqrt(k)))); st.rings.update(segs);
          st.ring0.update(Jp > 1e-3 ? ring(r0, 0.012).slice(0, 144) : []);
          const xm = Math.sqrt(W.rim / S.P[0][0]), vm = Math.sqrt(W.rim / S.P[1][1]), ax = [], line = (f, n = 60) => { let p = null; for (let i = 0; i <= n; i++) { const t = -1 + 2 * i / n, c = f(t); if (p) ax.push([p, c]); p = c; } };
          line((t) => W.lift(t * xm, 0, 0.005)); line((t) => W.lift(0, t * vm, 0.005)); st.axes3.update(ax);
          const X = W.at(xm, 0), Y = W.at(0, vm); st.xL.set([X[0] + 0.1, X[1], X[2] + 0.06]); st.vL.set([Y[0], Y[1] + 0.1, Y[2] + 0.1]);
          const pts = []; let last = null; for (const r of sim.out) { const p = W.lift(r[1], r[2], 0.02); if (!last || Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]) > 0.012) { pts.push(p); last = p; } } st.path.update(pts.length > 2 ? pts : []);
          const side = L.seq(48, (i) => W.at(...W.polar(r0, L.TAU * i / 48))).reduce((a, b) => (b[1] - 0.6 * b[0] > a[1] - 0.6 * a[0] ? b : a));
          st.pL.set([-0.95, 1.75, W.H + 0.12], tx`\(x^{\mathsf T}Px=${fmT(Jp, 3)}\)`); st.pL.point(Jp > 1e-3 ? side : null); st.pL.show(Jp > 1e-3);
          st.hd.userData.handle.plane = [[0, 0, 1], [0, 0, W.lift(x0, v0, 0.075)[2]]];
          place(0);
        },
        fallback() {
          st.flat = true;
          L.setText(st.cap1, T(tx`Phase plane of \(\ddot x=u\) under \(u=-Kx\). The ellipses are levels of the cost-to-go \(x^{\mathsf T}Px\); the trajectory crosses every one inward. Drag the start.`, tx`\(u=-Kx\) のもとでの \(\ddot x=u\) の相平面。楕円は残りコスト \(x^{\mathsf T}Px\) の等高線で、軌道はどの楕円も内向きに横切ります。始点をドラッグできます。`));
          st.ff = lqrFlat(ctx, st.v3, S, sim, Jp, x0, v0); place(0);
        },
      });
      if (!st.__v3 && !st.flat) place(0);
    },
  };

  /* ---------- 6. the inverted pendulum on a cart ---------- */
  const CP = { M: 1.0, m: 0.25, l: 0.5, g: 9.81 };
  const tm1 = (x) => String(x).replace('-', '−');
  const cpLin = () => {
    const { M, m, l, g } = CP;
    return { A: [[0, 1, 0, 0], [0, 0, -m * g / M, 0], [0, 0, 0, 1], [0, 0, (M + m) * g / (M * l), 0]], B: [0, 1 / M, 0, -1 / (M * l)] };
  };
  const CP_Q = [[1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 10, 0], [0, 0, 0, 0]];
  const cpGain = (logR) => { const { A, B } = cpLin(); return care(A, B, CP_Q, Math.pow(10, logR)); };
  // nonlinear cart-pole, point mass on a massless rod, frictionless; theta from upright, positive toward +x
  const cpDeriv = (s, u) => {
    const { M, m, l, g } = CP, [, xd, th, thd] = s, sn = Math.sin(th), cs = Math.cos(th);
    const xdd = (u + m * sn * (l * thd * thd - g * cs)) / (M + m * sn * sn);
    const thdd = (g * sn - xdd * cs) / l;
    return [xd, xdd, thd, thdd];
  };
  function simCart(theta0Deg, logR, on, tMax = 8, h = 0.002) {
    const K = on ? cpGain(logR).K : [0, 0, 0, 0];
    let s = [0, 0, theta0Deg * DEG, 0]; const out = []; let fell = false;
    const N = Math.round(tMax / h);
    for (let i = 0; i <= N; i++) {
      const u = -(K[0] * s[0] + K[1] * s[1] + K[2] * s[2] + K[3] * s[3]);
      if (i % 10 === 0) out.push([i * h, s[0], s[2], u]);
      if (Math.abs(s[2]) > PI / 2) { fell = true; break; }
      const ad = (a, b, c) => a.map((x, j) => x + c * b[j]);
      const k1 = cpDeriv(s, u), k2 = cpDeriv(ad(s, k1, h / 2), u), k3 = cpDeriv(ad(s, k2, h / 2), u), k4 = cpDeriv(ad(s, k3, h), u);
      s = s.map((x, j) => x + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    }
    return { out, fell, K };
  }
  // the rig, in meters: half length of the track, height of the pivot, gear module, teeth and pitch radius of the pinion
  const RIG = { half: 4.4, pz: 0.135, mod: 0.003, teeth: 16, yRack: -0.0955 };
  RIG.r = RIG.mod * RIG.teeth / 2; RIG.pitch = PI * RIG.mod;
  // straight-flanked teeth at a 20 degree pressure angle, thinned a little so that they mesh with clearance: half angles of a
  // pinion tooth at root and tip, root and tip radii, half widths of a rack tooth at root and tip
  const GEAR = (() => { const m = RIG.mod, k = m * Math.tan(20 * DEG), w = PI / 2 / RIG.teeth - 0.01; return { wr: w + k / RIG.r, wa: w - 1.3 * k / RIG.r, rr: RIG.r - 1.25 * m, ra: RIG.r + m, hb: RIG.pitch / 4 + 1.25 * k, ht: RIG.pitch / 4 - k, yRoot: RIG.yRack + 1.25 * m, yTip: RIG.yRack - m }; })();
  // the pinion rolls on the fixed rack without slipping: angle x / r, with a gap facing the rack tooth at x = 0
  const pinionAngle = (x) => x / RIG.r + PI / 2 + PI / RIG.teeth;
  function cartSide(ctx, st, sim, t) {
    if (!st.side || !st.side.svg.isConnected) {
      st.g2.replaceChildren();
      const thm = Math.max(10, ...sim.out.map((r) => Math.abs(r[2]) / DEG)) * 1.3;
      const a = st.side = L.fig(st.g2, { x: [0, 8], y: [-thm, thm], aspect: 0.48, maxH: 210, ylabel: T(tx`tilt \(\theta\) (°)`, tx`傾き \(\theta\)（°）`) });
      a.y0 = -thm; a.y1 = thm; a.hline(0, { c: 'muted', w: 1 });
      a.line(sim.out.map((r) => [r[0], r[2] / DEG]), { c: 'c1', w: 2.4 });
      const xm = Math.max(0.3, ...sim.out.map((r) => Math.abs(r[1]))) * 1.4;
      const b = st.side2 = L.fig(st.g2, { x: [0, 8], y: [-xm, xm], aspect: 0.48, maxH: 210, xlabel: T(tx`time \(t\) (s)`, tx`時間 \(t\)（s）`), ylabel: T(tx`cart \(x\) (m)`, tx`台車 \(x\)（m）`) });
      b.y0 = -xm; b.y1 = xm; b.hline(0, { c: 'muted', w: 1 });
      b.line(sim.out.map((r) => [r[0], r[1]]), { c: 'c3', w: 2.4 });
    }
    const rn = sim.out[Math.min(sim.out.length - 1, Math.round(t / 0.02))], tt = Math.min(t, 8);
    [[st.side, rn[2] / DEG], [st.side2, rn[1]]].forEach(([f, y]) => { f.clear('over'); if (t > 0) f.seg([tt, f.y0], [tt, f.y1], { c: 'hl', w: 1.4, dash: '4 3', layer: 'over' }); f.dot(tt, y, { c: 'hl', r: 5.5, layer: 'over' }); });
  }
  function cartReadout(ctx, sim, v, i) {
    const r = sim.out[Math.min(i, sim.out.length - 1)], umax = Math.max(...sim.out.map((q) => Math.abs(q[3])));
    const ev = Math.round(v.ctrl) === 0 ? eigs(madd(cpLin().A, cpLin().B.map((b) => sim.K.map((k) => -b * k)))) : null;
    ctx.readout([
      { k: T(tx`gains \(K\)`, tx`ゲイン \(K\)`), v: Math.round(v.ctrl) === 0 ? sim.K.map((k) => fmt(k, 3)).join(', ') : T('controller off', '制御なし'), tone: 'key' },
      { k: T(tx`slowest closed-loop pole`, tx`最も遅い閉ループの極`), v: ev ? fmt(Math.max(...ev.map((z) => z[0])), 3) : tx`\(+${fmT(Math.sqrt((CP.M + CP.m) * CP.g / (CP.M * CP.l)), 3)}\)` },
      { k: T(tx`peak force \(\lvert u\rvert\)`, tx`最大の力 \(\lvert u\rvert\)`), v: `${fmt(umax, 3)} N` },
      { k: T(tx`at \(t=${fmT(r[0], 2)}\) s`, tx`\(t=${fmT(r[0], 2)}\) s で`), v: tx`\(\theta=${fmT(r[2] / DEG, 1)}^\circ,\ x=${fmT(r[1], 2)}\)` },
    ], sim.fell ? T(tx`The pendulum falls. Without feedback the upright position is unstable: a pole at \(+\sqrt{(M+m)g/(M\ell)}\) doubles the tilt every fraction of a second.`, tx`振子は倒れます。フィードバックがないと直立状態は不安定で、\(+\sqrt{(M+m)g/(M\ell)}\) の極が傾きを一瞬ごとに倍にします。`)
      : T(tx`The cart first moves toward the lean to get under the pole, then brings both back. The gain is designed on the linearized model; the simulation is the full nonlinear one.`, tx`台車はまず傾いた方へ動いて振子の下に入り、それから両方を戻します。ゲインは線形化モデルで設計し、シミュレーションは非線形モデルそのものです。`));
  }
  D['ct-cart-pole'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, T(tx`The nonlinear simulation: tilt \(\theta(t)\) (top) and cart position \(x(t)\) (bottom).`, tx`非線形シミュレーション：傾き \(\theta(t)\)（上）と台車の位置 \(x(t)\)（下）。`));
        st.g2 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ c: 'c1', label: T(tx`pole tilt \(\theta\)`, tx`振子の傾き \(\theta\)`) }, { c: 'c3', label: T(tx`cart position \(x\)`, tx`台車の位置 \(x\)`) }, { c: 'hl', kind: 'dot', label: T('current time', '現在の時刻') }, { c: 'c2', label: T(tx`motor force \(u\) on the cart`, tx`台車にかかるモーターの力 \(u\)`) }]);
      }
      const sim = st.sim = simCart(v.theta0, v.logR, Math.round(v.ctrl) === 0);
      st.side = null;
      const Tend = sim.out[sim.out.length - 1][0];
      const pose = (t) => {
        const i = Math.min(sim.out.length - 1, Math.round(t / 0.02)), r = sim.out[i];
        st.t = t;
        if (st.flat) cartFlat(st, r);
        else if (st.cart) {
          const x = r[1], S = st.S;
          st.cart.position.x = x; st.pivot.rotation.y = r[2]; st.pinion.rotation.z = pinionAngle(x);
          st.hd.at([x + CP.l * Math.sin(r[2]), 0, RIG.pz + CP.l * Math.cos(r[2])]);
          const um = Math.max(1e-6, ...sim.out.map((q) => Math.abs(q[3]))), len = 0.3 * Math.abs(r[3]) / um, sg = Math.sign(r[3]) || 1;
          st.force.set([x + sg * 0.135, 0.02, 0.096], [sg * (len < 0.012 ? 0 : len), 0, 0]);
          st.fL.set([x + sg * Math.max(0.25, 0.135 + len / 2), 0.02, 0.14], len < 0.012 ? '' : tx`\(u=${fmT(r[3], 1)}\) N`);
          // the camera travels with the cart once it leaves the middle
          const fx = Math.sign(x) * Math.max(0, Math.abs(x) - 0.22), c = S.controls.target, dx = fx - c.x;
          if (Math.abs(dx) > 1e-6) { c.x += dx; S.camera.position.x += dx; S.controls.update(); }
          st.S?.invalidate();
        }
        cartSide(ctx, st, sim, t);
        cartReadout(ctx, sim, v, i);
      };
      st.anim?.stop(); st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, t) => { pose(Math.min(t, Tend)); return t < Tend; }, { autoplay: false, once: true, duration: Tend, initialT: 0, playLabel: T('Release the pendulum', '振子を放す') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.74, maxH: 460, camera: [0.62, -1.66, 0.7], target: [0, 0, 0.265], fov: 33,
        init(S) {
          st.flat = false; st.S = S; S.backdrop();
          const THREE = S.THREE, H = RIG.half, Lx = 2 * H;
          L.setText(st.cap1, T(tx`A cart driven along a rack by a motor and pinion, with a free pendulum on top: \(M=1\) kg, \(m=0.25\) kg, \(\ell=0.5\) m. Drag the brass bob to set the initial tilt, then press Play.`, tx`モーターとピニオンでラックに沿って走る台車と、その上で自由に振れる振子です（\(M=1\) kg、\(m=0.25\) kg、\(\ell=0.5\) m）。真鍮のおもりをドラッグして最初の傾きを決め、再生を押してください。`));
          const alu = S.mat('#c9ced4', { metal: 0.9, rough: 0.34 }), steel = S.mat('#dfe3e7', { metal: 0.98, rough: 0.16 }), black = S.mat('#24262a', { rough: 0.5, coat: 0.2 }), blue = S.mat('#2f62a3', { metal: 0.55, rough: 0.36 }), zinc = S.mat('#9aa1a9', { metal: 0.9, rough: 0.3 }), brass = S.mat('#d3a13a', { metal: 0.95, rough: 0.2 });
          const put = (g, geo, m, p) => { const o = new THREE.Mesh(geo, m); if (p) o.position.set(...p); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
          const box = (g, sz, m, p) => put(g, new THREE.BoxGeometry(...sz), m, p);
          const cyl = (g, r, h, m, p, ax = 'z', k = 32) => { const o = put(g, new THREE.CylinderGeometry(r, r, h, k), m, p); if (ax === 'z') o.rotation.x = PI / 2; if (ax === 'x') o.rotation.z = PI / 2; return o; };
          // the bed: an aluminum extrusion, 160 x 40 mm, with T-slots along its top and sides
          const rig = new THREE.Group(); S.add(rig);
          { const sh = new THREE.Shape(), w = 0.08, h = 0.04, a = 0.004, d = 0.009, P = [[-w, 0], [w, 0], [w, h / 2 - a], [w - d, h / 2 - a], [w - d, h / 2 + a], [w, h / 2 + a], [w, h]];
            for (const y of [0.02, -0.02]) P.push([y + a, h], [y + a, h - d], [y - a, h - d], [y - a, h]);
            P.push([-w, h]); P.forEach(([y, z], i) => (i ? sh.lineTo(y, z) : sh.moveTo(y, z))); sh.closePath();
            const geo = new THREE.ExtrudeGeometry(sh, { depth: Lx, bevelEnabled: false }); geo.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0))); geo.translate(-H, 0, 0); put(rig, geo, alu); }
          // two 16 mm hardened shafts on support blocks
          for (const y of [-0.055, 0.055]) cyl(rig, 0.008, Lx, steel, [0, y, 0.072], 'x', 28);
          { const n = Math.floor(Lx / 0.2), im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.026, 0.0245), zinc, 2 * (n + 1)), M4 = new THREE.Matrix4(); let k = 0; for (let i = 0; i <= n; i++) for (const y of [-0.055, 0.055]) im.setMatrixAt(k++, M4.makeTranslation(-H + 0.02 + i * (Lx - 0.04) / n, y, 0.0523)); im.castShadow = true; im.frustumCulled = false; rig.add(im); }
          // the rack, module 3, bolted to the front of the bed: a bar and its teeth
          const yP = RIG.yRack, { yRoot, yTip, hb, ht, rr, ra, wr, wa } = GEAR;
          box(rig, [Lx, -0.08 - yRoot, 0.014], zinc, [0, (-0.08 + yRoot) / 2, 0.027]);
          { const sh = new THREE.Shape(); sh.moveTo(-hb, yRoot); sh.lineTo(hb, yRoot); sh.lineTo(ht, yTip); sh.lineTo(-ht, yTip); sh.closePath();
            const n = Math.floor(H / RIG.pitch) - 1, im = new THREE.InstancedMesh(new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: false }), zinc, 2 * n + 1), M4 = new THREE.Matrix4(); for (let i = -n; i <= n; i++) im.setMatrixAt(i + n, M4.makeTranslation(i * RIG.pitch, 0, 0.02)); im.frustumCulled = false; rig.add(im); }
          for (const x of [-H - 0.004, H + 0.004]) box(rig, [0.008, 0.18, 0.1], black, [x, -0.005, 0.05]);
          // the carriage: a plate on four open linear bearings, the motor with its pinion, and the pivot
          const cart = st.cart = new THREE.Group();
          for (const x of [-0.085, 0.085]) for (const y of [-0.055, 0.055]) { box(cart, [0.05, 0.034, 0.0215], black, [x, y, 0.08125]); }
          box(cart, [0.25, 0.232, 0.008], blue, [0, -0.034, 0.096]);
          for (const x of [-0.085, 0.085]) for (const y of [-0.055, 0.055]) for (const d of [-0.014, 0.014]) cyl(cart, 0.0035, 0.003, steel, [x + d, y, 0.1015], 'z', 6);
          const yM = yP - RIG.r;
          cyl(cart, 0.021, 0.068, zinc, [0, yM, 0.134]); cyl(cart, 0.0215, 0.012, black, [0, yM, 0.174]); cyl(cart, 0.026, 0.006, black, [0, yM, 0.103]);
          cyl(cart, 0.004, 0.058, steel, [0, yM, 0.063]);
          { // the pinion, 16 teeth
            const z = RIG.teeth, sh = new THREE.Shape();
            for (let i = 0; i < z; i++) { const a = L.TAU * i / z; [[a - wr, rr], [a - wa, ra], [a + wa, ra], [a + wr, rr]].forEach(([t, r], k) => { const p = [r * Math.cos(t), r * Math.sin(t)]; if (i || k) sh.lineTo(...p); else sh.moveTo(...p); }); } sh.closePath();
            const bore = new THREE.Path(); bore.absarc(0, 0, 0.004, 0, L.TAU, true); sh.holes.push(bore);
            const g = st.pinion = new THREE.Group(); put(g, new THREE.ExtrudeGeometry(sh, { depth: 0.016, bevelEnabled: false }), brass, [0, 0, 0]); cyl(g, 0.0105, 0.012, brass, [0, 0, 0.022]); g.position.set(0, yM, 0.019); cart.add(g); }
          // the pivot: two cheeks with bearings, a steel shaft, and the encoder that measures the tilt
          for (const y of [-0.026, 0.026]) { box(cart, [0.042, 0.01, 0.056], alu, [0, y, 0.128]); cyl(cart, 0.012, 0.0022, black, [0, y + Math.sign(y) * 0.006, RIG.pz], 'y'); }
          cyl(cart, 0.004, 0.078, steel, [0, 0.0075, RIG.pz], 'y'); cyl(cart, 0.019, 0.026, black, [0, 0.0465, RIG.pz], 'y'); cyl(cart, 0.0194, 0.004, zinc, [0, 0.0585, RIG.pz], 'y');
          const piv = st.pivot = new THREE.Group(); piv.position.z = RIG.pz; cart.add(piv);
          cyl(piv, 0.011, 0.03, steel, [0, 0, 0], 'y'); cyl(piv, 0.0065, 0.026, steel, [0, 0, 0.022]);
          cyl(piv, 0.0038, CP.l - 0.053, S.dark ? S.mat('#b4bbc3', { metal: 0.85, rough: 0.3 }) : S.mat('#2a2c31', { rough: 0.35, coat: 0.7 }), [0, 0, (CP.l + 0.017) / 2]);   // a dark rod would be lost on the dark page
          S.add(cart);
          // a steel rule on the bench in front of the track, marked every 5 cm
          S._floorZ = 0;
          box(rig, [Lx, 0.05, 0.003], S.mat('#d9d6cc', { metal: 0.35, rough: 0.5, coat: 0.1 }), [0, -0.225, 0.0015]);
          { const n = Math.floor(H * 20), im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.0008), black, 2 * n + 1), M4 = new THREE.Matrix4();
            for (let i = -n; i <= n; i++) { const d = i % 10 === 0 ? 0.034 : i % 2 === 0 ? 0.02 : 0.012; M4.makeScale(i % 10 === 0 ? 0.0032 : 0.002, d, 1).setPosition(i / 20, -0.2 - d / 2, 0.0034); im.setMatrixAt(i + n, M4); }
            im.frustumCulled = false; rig.add(im); }
          for (let i = -8; i <= 8; i++) S.label(i % 2 ? `${tm1(i / 2)}` : `${tm1(i / 2)} m`, [i / 2, -0.26, 0], { small: true, c: 'muted', align: 'middle', dy: 18 });
          st.trail = S.tube([], { c: S.colour('c1').clone().lerp(S.colour('plate'), 0.25), r: 0.0022, radial: 8 });
          st.force = S.arrow([0, 0, 0], [0.1, 0, 0], { c: 'c2', r: 0.0075 }); st.fL = S.label('', [0, 0, 0], { small: true, c: 'c2', align: 'middle' });
          st.hd = S.handle([0, 0, RIG.pz + CP.l], {
            r: 0.0192, plane: [[0, 1, 0], [0, 0, 0]],               // 0.25 kg of brass is a ball of radius 19 mm
            onDrag: (p) => { const x = st.cart.position.x, d = Math.round(L.clamp(Math.atan2(p.x - x, p.z - RIG.pz) / DEG, -40, 40)); ctx.set('theta0', d); return [x + CP.l * Math.sin(d * DEG), 0, RIG.pz + CP.l * Math.cos(d * DEG)]; },
          });
          st.hd.material = brass; st.hd.children[0].scale.setScalar(2.3);
        },
        update() { const sm = st.sim, every = sm.out.filter((r, i) => i % 2 === 0); st.trail.update(every.map((r) => [r[1] + CP.l * Math.sin(r[2]), 0, RIG.pz + CP.l * Math.cos(r[2])])); pose(0); },
        fallback() {
          st.flat = true; st.fl = null;
          L.setText(st.cap1, T(tx`A cart on rails balancing a pole, \(M=1\) kg, \(m=0.25\) kg, \(\ell=0.5\) m, seen from the side. Set the initial tilt with the slider and press Play.`, tx`レール上の台車が棒を立てている様子を横から見た図（\(M=1\) kg、\(m=0.25\) kg、\(\ell=0.5\) m）。スライダーで最初の傾きを決め、再生を押してください。`));
          pose(0);
        },
      });
      if (!st.__v3 && !st.flat) pose(0);
    },
  };
  function cartFlat(st, r) {
    const xr = Math.max(1.1, 0.45 + Math.max(...st.sim.out.map((q) => Math.abs(q[1])))), pz = 0.17;
    if (!st.fl || !st.fl.svg.isConnected || st.xr !== xr) {
      st.v3.replaceChildren(); st.xr = xr; st.fl = L.fig(st.v3, { x: [-xr, xr], y: [-0.16, 0.86], equal: true, axes: false, maxH: 320 });
      st.fl.seg([-xr, 0], [xr, 0], { c: 'muted', w: 2, layer: 'under' });
      for (let k = Math.ceil(-xr * 2); k <= xr * 2; k++) st.fl.text(k / 2, -0.1, `${tm1(k / 2)} m`, { small: true, c: 'muted', layer: 'under' });
    }
    const f = st.fl; f.clear('main'); f.clear('over');
    f.line(st.sim.out.map((q) => [q[1] + CP.l * Math.sin(q[2]), pz + CP.l * Math.cos(q[2])]), { c: 'c1', w: 1.4, op: 0.5 });
    const x = r[1], th = r[2], tip = [x + CP.l * Math.sin(th), pz + CP.l * Math.cos(th)];
    f.rect(x - 0.125, 0.045, 0.25, 0.07, { c: 'muted', fo: 0.55, w: 1.2, layer: 'main' });
    [-0.085, 0.085].forEach((dx) => f.circle(x + dx, 0.024, 0.024, { c: 'ink', fill: true, fo: 0.8, layer: 'main' }));
    f.seg([x, 0.115], [x, pz], { c: 'ink', w: 6, op: 0.6, layer: 'main' });
    f.seg([x, pz], tip, { c: 'ink', w: 3, layer: 'main' });
    const um = Math.max(1e-6, ...st.sim.out.map((q) => Math.abs(q[3]))), len = 0.3 * r[3] / um; if (Math.abs(len) > 0.02) f.arrow([x + Math.sign(len) * 0.13, 0.08], [x + Math.sign(len) * 0.13 + len, 0.08], { c: 'c2', w: 3, layer: 'over' });
    f.dot(...tip, { c: 'hl', r: 8, layer: 'over' });
  }

  Object.assign(window.LabModels['control-theory'], { lyap2, eigSym2, care, charpoly, eigs, ssModel, lqr2, simLQR, cpLin, cpGain, cpDeriv, simCart, CP, RIG, GEAR, pinionAngle, bowl });
})();
