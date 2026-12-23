'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac, gcd } = P.util;
  const PI = Math.PI, DEG = 180 / PI;
  const pt = (z) => `(${n(z[0])}, ${n(z[1])})`;
  const r2 = (z) => z[0] * z[0] + z[1] * z[1];
  // cosh d = 1 + 2|z - w|^2 / ((1 - |z|^2)(1 - |w|^2)) in the Poincare disk
  const coshD = (z, w) => 1 + 2 * ((z[0] - w[0]) ** 2 + (z[1] - w[1]) ** 2) / ((1 - r2(z)) * (1 - r2(w)));
  const distD = (z, w) => Math.acosh(coshD(z, w));
  const piFrac = (num, den) => { const g = gcd(num, den) || 1; const a = num / g, b = den / g; if (b === 1) return a === 1 ? '\\pi' : `${a}\\pi`; return `\\tfrac{${a === 1 ? '' : a}\\pi}{${b}}`; };

  /* ---------- 1. distance, lines and the angle of parallelism ---------- */
  Q['poincare-distance'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [x, ratio] = r.pick([[0.2, '3/2'], [0.5, '3'], [0.6, '4'], [0.75, '7'], [0.8, '9'], [0.9, '19']]);
        const d = Math.log((1 + x) / (1 - x)), sgn = r.sign(), axis = r.int(0, 1);
        const Qp = axis ? [0, sgn * x] : [sgn * x, 0];
        return {
          q: [`In the Poincaré disk, how far is the point $${pt(Qp)}$ from the center $0$, in hyperbolic length?`, `ポアンカレ円板で、点 $${pt(Qp)}$ は中心 $0$ から双曲的な長さでどれだけ離れていますか。`],
          a: { type: 'num', v: d, show: `\\ln ${ratio.includes('/') ? '\\tfrac32' : ratio}` },
          hint: ['Along a diameter, $ds = 2\\,dr/(1 - r^2)$; integrate from $0$.', '直径に沿っては $ds = 2\\,dr/(1 - r^2)$ です。$0$ から積分してください。'],
          sol: [[`$d = \\int_0^{${n(x)}} \\dfrac{2\\,dr}{1 - r^2} = \\ln\\dfrac{1 + ${n(x)}}{1 - ${n(x)}} = \\ln ${ratio.includes('/') ? '\\tfrac32' : ratio} = ${n(d, 4)}$.`, `$d = \\int_0^{${n(x)}} \\dfrac{2\\,dr}{1 - r^2} = \\ln\\dfrac{1 + ${n(x)}}{1 - ${n(x)}} = \\ln ${ratio.includes('/') ? '\\tfrac32' : ratio} = ${n(d, 4)}$ です。`], [`The Euclidean radius is only ${n(x)}, but the hyperbolic distance is ${n(d / x, 3)} times larger: lengths near the rim are drawn ever smaller.`, `ユークリッド的な半径は ${n(x)} にすぎませんが、双曲距離はその ${n(d / x, 3)} 倍です。縁に近いほど長さが小さく描かれるからです。`]],
          set: { px: 0, py: 0, qx: Qp[0], qy: Qp[1] },
        };
      }
      if (form === 1) {
        const d = r.pick([0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5]);
        const Pi = 2 * Math.atan(Math.exp(-d)) * DEG;
        const y = Math.tanh(d / 2), ys = Math.round(y * 100) / 100;
        return {
          q: [`A point $R$ is at hyperbolic distance $d = ${n(d)}$ from a line. Find the angle of parallelism $\\Pi(d)$ in degrees, to two decimals.`, `点 $R$ が直線から双曲距離 $d = ${n(d)}$ のところにあります。平行角 $\\Pi(d)$ を度で、小数第2位まで求めてください。`],
          a: { type: 'num', v: Pi, tol: 0.006, unit: ['°', '°'] },
          hint: ['Lobachevsky\'s formula: $\\Pi(d) = 2\\arctan e^{-d}$.', 'ロバチェフスキーの公式 $\\Pi(d) = 2\\arctan e^{-d}$ を使います。'],
          sol: [[`$e^{-${n(d)}} = ${n(Math.exp(-d), 5)}$, so $\\Pi = 2\\arctan ${n(Math.exp(-d), 5)} = ${n(Pi, 3)}^\\circ$.`, `$e^{-${n(d)}} = ${n(Math.exp(-d), 5)}$ なので $\\Pi = 2\\arctan ${n(Math.exp(-d), 5)} = ${n(Pi, 3)}^\\circ$ です。`], [`In Euclidean geometry the answer would be $90^\\circ$ at every distance; here the limiting parallels lean in by $${n(90 - Pi, 2)}^\\circ$.`, `ユークリッド幾何なら距離によらず $90^\\circ$ ですが、ここでは極限平行線が $${n(90 - Pi, 2)}^\\circ$ 内側に傾きます。`]],
          set: { px: -0.6, py: 0, qx: 0.6, qy: 0, rx: 0, ry: ys },
        };
      }
      const [d, show, x] = r.pick([[Math.log(3), '\\ln 3', 0.5], [Math.log(9), '\\ln 9', 0.8], [Math.log(4), '\\ln 4', 0.6], [Math.log(19), '\\ln 19', 0.9], [1, '1', Math.tanh(0.5)], [2, '2', Math.tanh(1)]]);
      return {
        q: [`At what Euclidean distance from the center of the Poincaré disk is a point whose hyperbolic distance from the center is $${show}$? Give three decimals.`, `ポアンカレ円板の中心からの双曲距離が $${show}$ である点は、中心からユークリッド距離でどれだけのところにありますか。小数第3位まで答えてください。`],
        a: { type: 'num', v: x, tol: 6e-4 },
        hint: ['Invert $d = 2\\,\\operatorname{artanh} r$.', '$d = 2\\,\\operatorname{artanh} r$ を逆に解きます。'],
        sol: [[`$r = \\tanh(d/2) = \\dfrac{e^d - 1}{e^d + 1}$.`, `$r = \\tanh(d/2) = \\dfrac{e^d - 1}{e^d + 1}$ です。`], [`With $d = ${show}$: $r = ${n(x, 4)}$. However large $d$ grows, $r$ stays below $1$: the rim is infinitely far away.`, `$d = ${show}$ では $r = ${n(x, 4)}$ です。$d$ をいくら大きくしても $r$ は $1$ 未満で、縁は無限に遠くにあります。`]],
        set: Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 ? { px: 0, py: 0, qx: x, qy: 0 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let A, B;
        do {
          A = [r.step(-0.7, 0.7, 0.1), r.step(-0.7, 0.7, 0.1)];
          B = [r.step(-0.7, 0.7, 0.1), r.step(-0.7, 0.7, 0.1)];
        } while (r2(A) > 0.64 || r2(B) > 0.64 || Math.hypot(A[0] - B[0], A[1] - B[1]) < 0.35);
        const c = coshD(A, B), d = Math.acosh(c), e2 = (A[0] - B[0]) ** 2 + (A[1] - B[1]) ** 2;
        return {
          q: [`Find the hyperbolic distance between $P = ${pt(A)}$ and $Q = ${pt(B)}$ in the Poincaré disk. Give three decimals.`, `ポアンカレ円板の $P = ${pt(A)}$ と $Q = ${pt(B)}$ の双曲距離を、小数第3位まで求めてください。`],
          a: { type: 'num', v: d, tol: 0.0015 },
          hint: ['$\\cosh d = 1 + \\dfrac{2|P - Q|^2}{(1 - |P|^2)(1 - |Q|^2)}$.', '$\\cosh d = 1 + \\dfrac{2|P - Q|^2}{(1 - |P|^2)(1 - |Q|^2)}$ を使います。'],
          sol: [[`$|P - Q|^2 = ${n(e2)}$, $1 - |P|^2 = ${n(1 - r2(A))}$, $1 - |Q|^2 = ${n(1 - r2(B))}$.`, `$|P - Q|^2 = ${n(e2)}$、$1 - |P|^2 = ${n(1 - r2(A))}$、$1 - |Q|^2 = ${n(1 - r2(B))}$ です。`], [`$\\cosh d = 1 + \\dfrac{2 \\cdot ${n(e2)}}{${n(1 - r2(A))} \\cdot ${n(1 - r2(B))}} = ${n(c, 5)}$, so $d = \\operatorname{arcosh} ${n(c, 5)} = ${n(d, 4)}$.`, `$\\cosh d = 1 + \\dfrac{2 \\cdot ${n(e2)}}{${n(1 - r2(A))} \\cdot ${n(1 - r2(B))}} = ${n(c, 5)}$ より $d = \\operatorname{arcosh} ${n(c, 5)} = ${n(d, 4)}$ です。`], [`The Euclidean gap is ${n(Math.sqrt(e2), 3)}; the hyperbolic one is ${n(d / Math.sqrt(e2), 2)} times as long, which is the readout's ratio.`, `ユークリッド距離は ${n(Math.sqrt(e2), 3)} で、双曲距離はその ${n(d / Math.sqrt(e2), 2)} 倍です。読み取り欄の比がこれです。`]],
          set: { px: A[0], py: A[1], qx: B[0], qy: B[1] },
        };
      }
      if (form === 1) {
        const [a, ratio] = r.pick([[0.2, '3/2'], [0.5, '3'], [0.6, '4'], [0.8, '9'], [0.75, '7']]);
        const vert = r.chance(0.5), d = 2 * Math.log((1 + a) / (1 - a));
        const A = vert ? [0, -a] : [-a, 0], B = vert ? [0, a] : [a, 0];
        const lr = ratio === '3/2' ? '\\tfrac32' : ratio;
        return {
          q: [`Find the hyperbolic distance between $${pt(A)}$ and $${pt(B)}$. Give an exact value or four decimals.`, `$${pt(A)}$ と $${pt(B)}$ の双曲距離を求めてください。厳密値か小数第4位までの値で答えてください。`],
          a: { type: 'num', v: d, tol: 6e-5, show: `2\\ln ${lr}` },
          hint: ['Both points lie on a diameter, symmetric about the center: add the two distances from $0$.', '二点は中心に関して対称に直径上にあります。$0$ からの距離を足してください。'],
          sol: [[`Each point is at distance $\\ln\\dfrac{1 + ${n(a)}}{1 - ${n(a)}} = \\ln ${lr}$ from $0$, and the diameter is a geodesic through $0$.`, `どちらの点も $0$ から距離 $\\ln\\dfrac{1 + ${n(a)}}{1 - ${n(a)}} = \\ln ${lr}$ にあり、直径は $0$ を通る測地線です。`], [`$d = 2\\ln ${lr} = ${n(d, 4)}$, against a Euclidean distance of ${n(2 * a)}.`, `$d = 2\\ln ${lr} = ${n(d, 4)}$ で、ユークリッド距離 ${n(2 * a)} に対する値です。`]],
          set: { px: A[0], py: A[1], qx: B[0], qy: B[1] },
        };
      }
      const y = r.step(0.1, 0.85, 0.05), d = Math.log((1 + y) / (1 - y)), Pi = 2 * Math.atan((1 - y) / (1 + y)) * DEG;
      return {
        q: [`The line is the horizontal diameter and $R = (0, ${n(y)})$. Find the angle of parallelism at $R$ in degrees, to two decimals.`, `直線は水平な直径で、$R = (0, ${n(y)})$ です。$R$ における平行角を度で、小数第2位まで求めてください。`],
        a: { type: 'num', v: Pi, tol: 0.006, unit: ['°', '°'] },
        hint: ['First find the hyperbolic distance from $R$ to the diameter; the perpendicular is the vertical diameter.', 'まず $R$ から直径までの双曲距離を求めます。垂線は垂直な直径です。'],
        sol: [[`$d = \\ln\\dfrac{1 + ${n(y)}}{1 - ${n(y)}} = ${n(d, 5)}$.`, `$d = \\ln\\dfrac{1 + ${n(y)}}{1 - ${n(y)}} = ${n(d, 5)}$ です。`], [`$\\Pi = 2\\arctan e^{-d} = 2\\arctan\\dfrac{1 - ${n(y)}}{1 + ${n(y)}} = ${n(Pi, 3)}^\\circ$.`, `$\\Pi = 2\\arctan e^{-d} = 2\\arctan\\dfrac{1 - ${n(y)}}{1 + ${n(y)}} = ${n(Pi, 3)}^\\circ$ です。`], ['Every line through $R$ leaving within $\\Pi$ of the perpendicular meets the diameter; the rest of the fan never does.', '$R$ を通り垂線から $\\Pi$ 以内の向きに出る直線は直径と交わり、残りの扇の直線はけっして交わりません。']],
        set: { px: -0.6, py: 0, qx: 0.6, qy: 0, rx: 0, ry: y },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const th = r.pick([20, 30, 40, 45, 50, 60, 70, 75, 80]);
        const d = -Math.log(Math.tan(th / 2 / DEG)), y = Math.tanh(d / 2);
        return {
          q: [`How far from a line must a point be for its angle of parallelism to be $${th}^\\circ$? Give the hyperbolic distance to three decimals.`, `平行角が $${th}^\\circ$ になるのは、直線からどれだけ離れた点ですか。双曲距離を小数第3位まで答えてください。`],
          a: { type: 'num', v: d, tol: 6e-4 },
          hint: ['Solve $2\\arctan e^{-d} = \\Pi$ for $d$.', '$2\\arctan e^{-d} = \\Pi$ を $d$ について解きます。'],
          sol: [[`$e^{-d} = \\tan(\\Pi/2) = \\tan ${n(th / 2)}^\\circ = ${n(Math.tan(th / 2 / DEG), 5)}$.`, `$e^{-d} = \\tan(\\Pi/2) = \\tan ${n(th / 2)}^\\circ = ${n(Math.tan(th / 2 / DEG), 5)}$ です。`], [`$d = -\\ln ${n(Math.tan(th / 2 / DEG), 5)} = ${n(d, 4)}$.`, `$d = -\\ln ${n(Math.tan(th / 2 / DEG), 5)} = ${n(d, 4)}$ です。`], [`With the horizontal diameter as the line, that is $R = (0, ${n(y, 3)})$. Distance and angle determine each other: hyperbolic geometry has an absolute unit of length.`, `水平な直径を直線とすると $R = (0, ${n(y, 3)})$ です。距離と角が互いを決めるので、双曲幾何には絶対的な長さの単位があります。`]],
          set: { px: -0.6, py: 0, qx: 0.6, qy: 0, rx: 0, ry: Math.round(y * 100) / 100 },
        };
      }
      if (form === 1) {
        const H = [[0, 0, 1], [2, 2, 3], [2, -2, 3], [-2, 2, 3], [-2, -2, 3], [4, 8, 9], [8, 4, 9], [-4, 8, 9], [8, -4, 9], [6, 18, 19], [-18, 6, 19]];
        let a, b; do { [a, b] = r.sample(H, 2); } while (a[2] * b[2] - a[0] * b[0] - a[1] * b[1] <= 1);
        const c = a[2] * b[2] - a[0] * b[0] - a[1] * b[1], d = Math.acosh(c);
        const disc = (h) => [h[0] / (1 + h[2]), h[1] / (1 + h[2])];
        const A = disc(a), B = disc(b);
        const onGrid = (z) => z.every((x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 && Math.abs(x) <= 0.9);
        return {
          q: [`On the hyperboloid $t^2 - x^2 - y^2 = 1$, $t > 0$, find the hyperbolic distance between $(x, y, t) = (${a.join(', ')})$ and $(${b.join(', ')})$. Give three decimals.`, `双曲面 $t^2 - x^2 - y^2 = 1$、$t > 0$ の上で、$(x, y, t) = (${a.join(', ')})$ と $(${b.join(', ')})$ の双曲距離を小数第3位まで求めてください。`],
          a: { type: 'num', v: d, tol: 6e-4, show: `\\operatorname{arcosh} ${c}` },
          hint: ['On the hyperboloid, $\\cosh d = t_1t_2 - x_1x_2 - y_1y_2$, the Minkowski product with its sign reversed.', '双曲面上では $\\cosh d = t_1t_2 - x_1x_2 - y_1y_2$ で、符号を反転したミンコフスキー内積です。'],
          sol: [[`$\\cosh d = ${a[2]}\\cdot${b[2]} - (${a[0]})(${b[0]}) - (${a[1]})(${b[1]}) = ${c}$.`, `$\\cosh d = ${a[2]}\\cdot${b[2]} - (${a[0]})(${b[0]}) - (${a[1]})(${b[1]}) = ${c}$ です。`], [`$d = \\operatorname{arcosh} ${c} = \\ln(${c} + \\sqrt{${c * c - 1}}) = ${n(d, 4)}$.`, `$d = \\operatorname{arcosh} ${c} = \\ln(${c} + \\sqrt{${c * c - 1}}) = ${n(d, 4)}$ です。`], [`Projecting from $(0, 0, -1)$, $(x, y, t) \\mapsto (x, y)/(1 + t)$, sends the points to $${pt(A)}$ and $${pt(B)}$ in the disk, where the disk formula gives the same distance.`, `$(0, 0, -1)$ から射影する $(x, y, t) \\mapsto (x, y)/(1 + t)$ により、二点は円板の $${pt(A)}$ と $${pt(B)}$ に写り、円板の公式でも同じ距離になります。`]],
          set: onGrid(A) && onGrid(B) ? { px: A[0], py: A[1], qx: B[0], qy: B[1] } : undefined,
        };
      }
      const k = r.int(0, 2);
      if (k === 0) {
        return {
          q: ['Write the hyperbolic distance $d(r)$ from the center of the Poincaré disk to a point at Euclidean radius $r$.', 'ポアンカレ円板の中心から、ユークリッド半径 $r$ の点までの双曲距離 $d(r)$ を式で表してください。'],
          a: { type: 'expr', v: 'ln((1+r)/(1-r))', vars: ['r'], dom: { r: [0.05, 0.9] }, lhs: ['$d(r) =$', '$d(r) =$'] },
          hint: ['Integrate the metric $2\\,dr/(1 - r^2)$ along the radius.', '計量 $2\\,dr/(1 - r^2)$ を半径に沿って積分します。'],
          sol: [['Partial fractions: $\\dfrac{2}{1 - r^2} = \\dfrac{1}{1 - r} + \\dfrac{1}{1 + r}$.', '部分分数分解すると $\\dfrac{2}{1 - r^2} = \\dfrac{1}{1 - r} + \\dfrac{1}{1 + r}$ です。'], ['$d(r) = \\ln\\dfrac{1 + r}{1 - r} = 2\\,\\operatorname{artanh} r$, which diverges as $r \\to 1$: the boundary circle is at infinite distance.', '$d(r) = \\ln\\dfrac{1 + r}{1 - r} = 2\\,\\operatorname{artanh} r$ で、$r \\to 1$ で発散します。境界の円は無限に遠いのです。']],
          set: { px: 0, py: 0 },
        };
      }
      if (k === 1) {
        return {
          q: ['The line is the horizontal diameter and $R = (0, y)$ with $0 < y < 1$. Write the angle of parallelism at $R$, in radians, as a function of $y$.', '直線は水平な直径で、$R = (0, y)$（$0 < y < 1$）です。$R$ における平行角をラジアンで、$y$ の式で表してください。'],
          a: { type: 'expr', v: 'pi/2 - 2*arctan(y)', vars: ['y'], dom: { y: [0.05, 0.9] }, lhs: ['$\\Pi(y) =$', '$\\Pi(y) =$'] },
          hint: ['Combine $d = \\ln\\frac{1 + y}{1 - y}$ with $\\Pi = 2\\arctan e^{-d}$, then simplify.', '$d = \\ln\\frac{1 + y}{1 - y}$ と $\\Pi = 2\\arctan e^{-d}$ を組み合わせて簡単にします。'],
          sol: [['$e^{-d} = \\dfrac{1 - y}{1 + y}$, so $\\Pi = 2\\arctan\\dfrac{1 - y}{1 + y}$.', '$e^{-d} = \\dfrac{1 - y}{1 + y}$ なので $\\Pi = 2\\arctan\\dfrac{1 - y}{1 + y}$ です。'], ['Since $\\dfrac{1 - y}{1 + y} = \\tan(\\pi/4 - \\arctan y)$, $\\Pi = \\dfrac{\\pi}{2} - 2\\arctan y$.', '$\\dfrac{1 - y}{1 + y} = \\tan(\\pi/4 - \\arctan y)$ なので $\\Pi = \\dfrac{\\pi}{2} - 2\\arctan y$ です。'], ['In the picture: the limiting parallels through $R$ make the angle $2\\arctan y$ with the horizontal, and they meet the diameter at its ideal ends.', '図では、$R$ を通る極限平行線は水平線と $2\\arctan y$ の角をなし、直径の理想端点で直径に出会います。']],
          set: { px: -0.6, py: 0, qx: 0.6, qy: 0, rx: 0, ry: 0.5 },
        };
      }
      return {
        q: ['Near the point at Euclidean radius $r$, a short Euclidean segment of length $\\varepsilon$ has hyperbolic length $\\lambda(r)\\,\\varepsilon$. Find the scale factor $\\lambda(r)$.', 'ユークリッド半径 $r$ の点の近くで、長さ $\\varepsilon$ の短いユークリッド線分の双曲的な長さは $\\lambda(r)\\,\\varepsilon$ です。倍率 $\\lambda(r)$ を求めてください。'],
        a: { type: 'expr', v: '2/(1-r^2)', vars: ['r'], dom: { r: [0.05, 0.9] }, lhs: ['$\\lambda(r) =$', '$\\lambda(r) =$'] },
        hint: ['Differentiate $d(r) = \\ln\\frac{1 + r}{1 - r}$, and remember the model is conformal, so the factor is the same in every direction.', '$d(r) = \\ln\\frac{1 + r}{1 - r}$ を微分します。このモデルは等角なので倍率はどの方向にも同じです。'],
        sol: [['$\\dfrac{d}{dr}\\ln\\dfrac{1 + r}{1 - r} = \\dfrac{1}{1 + r} + \\dfrac{1}{1 - r} = \\dfrac{2}{1 - r^2}$.', '$\\dfrac{d}{dr}\\ln\\dfrac{1 + r}{1 - r} = \\dfrac{1}{1 + r} + \\dfrac{1}{1 - r} = \\dfrac{2}{1 - r^2}$ です。'], ['Because the metric $ds = 2|dz|/(1 - |z|^2)$ is a multiple of the Euclidean one, the factor $\\lambda = 2/(1 - r^2)$ holds in every direction. It is $2$ at the center and grows without bound at the rim, which is why the 0.5 tick marks crowd together there.', '計量 $ds = 2|dz|/(1 - |z|^2)$ はユークリッド計量の定数倍なので、倍率 $\\lambda = 2/(1 - r^2)$ はどの方向にも成り立ちます。中心で $2$、縁で限りなく大きくなるので、0.5 ごとの目盛りが縁で詰まって見えます。']],
      };
    },
  ];

  /* ---------- 2. triangles: Gauss-Bonnet ---------- */
  const DEGS = [10, 15, 20, 25, 30, 36, 40, 45, 50, 60, 72, 75, 80, 90];
  Q['hyperbolic-triangle'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let a; do { a = r.sample(DEGS, 3); } while (a[0] + a[1] + a[2] >= 175);
        const s = a[0] + a[1] + a[2], area = PI - s / DEG;
        return {
          q: [`A hyperbolic triangle (curvature $-1$) has angles $${a[0]}^\\circ$, $${a[1]}^\\circ$ and $${a[2]}^\\circ$. What is its area?`, `双曲三角形（曲率 $-1$）の角が $${a[0]}^\\circ$、$${a[1]}^\\circ$、$${a[2]}^\\circ$ です。面積はいくつですか。`],
          a: { type: 'num', v: area, show: piFrac(180 - s, 180) },
          hint: ['Gauss-Bonnet: area $= \\pi - (\\alpha + \\beta + \\gamma)$.', 'ガウス・ボンネの定理により、面積 $= \\pi - (\\alpha + \\beta + \\gamma)$ です。'],
          sol: [[`The angle sum is $${s}^\\circ$, short of $180^\\circ$ by $${180 - s}^\\circ$.`, `角の和は $${s}^\\circ$ で、$180^\\circ$ に $${180 - s}^\\circ$ 足りません。`], [`In radians: area $= ${piFrac(180 - s, 180)} = ${n(area, 4)}$. The defect is the area.`, `ラジアンでは、面積 $= ${piFrac(180 - s, 180)} = ${n(area, 4)}$ です。欠損がそのまま面積です。`]],
        };
      }
      if (form === 1) {
        const ideal = r.int(1, 2);
        let a; do { a = r.sample(DEGS, 3 - ideal); } while (a.reduce((x, y) => x + y, 0) >= 175);
        const s = a.reduce((x, y) => x + y, 0), area = PI - s / DEG;
        const list = a.map((x) => `$${x}^\\circ$`).join(ideal === 1 ? ' and ' : ''), listJ = a.map((x) => `$${x}^\\circ$`).join(ideal === 1 ? 'と' : '');
        return {
          q: [ideal === 1 ? `A triangle has one vertex on the boundary circle (an ideal vertex) and angles ${list} at the other two. What is its area?` : `A triangle has two ideal vertices on the boundary circle and the angle ${list} at the third. What is its area?`, ideal === 1 ? `一つの頂点が境界の円上（理想頂点）にあり、他の二つの頂点の角が ${listJ} の三角形の面積はいくつですか。` : `二つの頂点が境界の円上の理想頂点で、残りの頂点の角が ${listJ} の三角形の面積はいくつですか。`],
          a: { type: 'num', v: area, show: piFrac(180 - s, 180) },
          hint: ['Two sides meeting at an ideal vertex are asymptotically parallel: the angle there is $0$.', '理想頂点で出会う二辺は漸近的に平行なので、そこでの角は $0$ です。'],
          sol: [[`The ideal angle${ideal > 1 ? 's are' : ' is'} $0$, so the angle sum is $${s}^\\circ$.`, `理想頂点の角は $0$ なので、角の和は $${s}^\\circ$ です。`], [`Area $= \\pi - ${piFrac(s, 180)} = ${piFrac(180 - s, 180)} = ${n(area, 4)}$: finite, although the triangle reaches infinity.`, `面積 $= \\pi - ${piFrac(s, 180)} = ${piFrac(180 - s, 180)} = ${n(area, 4)}$ です。三角形は無限遠まで届くのに、面積は有限です。`]],
        };
      }
      const ok = r.sample(DEGS.filter((x) => x <= 60), 3); while (ok[0] + ok[1] + ok[2] >= 180) ok[2] = 10;
      const sum180 = r.pick([[60, 60, 60], [90, 45, 45], [30, 60, 90], [50, 60, 70], [40, 60, 80]]);
      const over = r.pick([[90, 90, 30], [80, 70, 60], [100, 50, 45], [90, 60, 45]]);
      const neg = r.pick([[0, 0, 0], [90, 90, 0]]);
      const fmtT = (t) => `$${t[0]}^\\circ, ${t[1]}^\\circ, ${t[2]}^\\circ$`;
      return {
        q: ['Which of these angle triples can belong to a triangle in the hyperbolic plane (with all three vertices in the plane)?', '次の角の組のうち、双曲平面の三角形（三つの頂点がすべて平面内にあるもの）の角になりうるのはどれですか。'],
        a: { type: 'choice', opts: [[fmtT(ok), fmtT(ok)], [fmtT(sum180), fmtT(sum180)], [fmtT(over), fmtT(over)], [fmtT(neg), fmtT(neg)]], v: 0 },
        hint: ['The area is $\\pi$ minus the angle sum and must be positive; a vertex inside the plane has a positive angle.', '面積は $\\pi$ から角の和を引いたもので、正でなければなりません。平面内の頂点の角は正です。'],
        sol: [[`${fmtT(ok)} sums to $${ok[0] + ok[1] + ok[2]}^\\circ < 180^\\circ$, so the area $\\pi - (\\alpha + \\beta + \\gamma)$ is positive.`, `${fmtT(ok)} の和は $${ok[0] + ok[1] + ok[2]}^\\circ < 180^\\circ$ なので、面積 $\\pi - (\\alpha + \\beta + \\gamma)$ は正です。`], ['A sum of exactly $180^\\circ$ is a Euclidean triangle, and a sum above $180^\\circ$ belongs on a sphere. Zero angles occur only at ideal vertices on the boundary circle.', '和がちょうど $180^\\circ$ ならユークリッドの三角形、$180^\\circ$ を超えるなら球面の三角形です。角 $0$ は境界の円上の理想頂点でしか起こりません。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b = r.step(0.3, 0.8, 0.1), c = r.step(0.3, 0.8, 0.1);
        const lb = 2 * Math.atanh(b), lc = 2 * Math.atanh(c);
        const B = Math.atan(Math.tanh(lc) / Math.sinh(lb)), C = Math.atan(Math.tanh(lb) / Math.sinh(lc));
        const area = PI / 2 - B - C;
        return {
          q: [`The triangle has vertices $A = (0, 0)$, $B = (${n(b)}, 0)$, $C = (0, ${n(c)})$ in the Poincaré disk. Find its area to three decimals.`, `ポアンカレ円板の三角形の頂点が $A = (0, 0)$、$B = (${n(b)}, 0)$、$C = (0, ${n(c)})$ です。面積を小数第3位まで求めてください。`],
          a: { type: 'num', v: area, tol: 6e-4 },
          hint: ['The angle at the center is a Euclidean right angle. For a hyperbolic right triangle, $\\tan B = \\tanh(\\text{opposite leg})/\\sinh(\\text{adjacent leg})$.', '中心での角はユークリッド的にも直角です。双曲直角三角形では $\\tan B = \\tanh(\\text{対辺})/\\sinh(\\text{隣辺})$ です。'],
          sol: [[`Legs: $|AB| = 2\\,\\operatorname{artanh} ${n(b)} = ${n(lb, 4)}$ and $|AC| = 2\\,\\operatorname{artanh} ${n(c)} = ${n(lc, 4)}$; the angle at $A$ is $90^\\circ$.`, `脚の長さは $|AB| = 2\\,\\operatorname{artanh} ${n(b)} = ${n(lb, 4)}$、$|AC| = 2\\,\\operatorname{artanh} ${n(c)} = ${n(lc, 4)}$ で、$A$ の角は $90^\\circ$ です。`], [`$\\tan B = \\tanh ${n(lc, 4)}/\\sinh ${n(lb, 4)}$ gives $B = ${n(B * DEG, 3)}^\\circ$; likewise $C = ${n(C * DEG, 3)}^\\circ$.`, `$\\tan B = \\tanh ${n(lc, 4)}/\\sinh ${n(lb, 4)}$ より $B = ${n(B * DEG, 3)}^\\circ$、同様に $C = ${n(C * DEG, 3)}^\\circ$ です。`], [`Area $= \\pi - \\tfrac{\\pi}{2} - B - C = ${n(area, 4)}$, which the readout's integral confirms.`, `面積 $= \\pi - \\tfrac{\\pi}{2} - B - C = ${n(area, 4)}$ で、読み取り欄の積分でも確かめられます。`]],
          set: { ax: 0, ay: 0, bx: b, by: 0, cx: 0, cy: c },
        };
      }
      if (form === 1) {
        const C = r.pick([1.5, 2, 2.5, 3, 4, 5]);
        const al = Math.acos(C / (1 + C)), area = PI - 3 * al;
        return {
          q: [`An equilateral hyperbolic triangle has sides of length $a$ with $\\cosh a = ${n(C)}$. Find its area to three decimals.`, `一辺の長さ $a$ が $\\cosh a = ${n(C)}$ を満たす正三角形（双曲的）の面積を、小数第3位まで求めてください。`],
          a: { type: 'num', v: area, tol: 6e-4 },
          hint: ['Use the hyperbolic law of cosines with all three sides equal.', '三辺が等しい場合の双曲余弦定理を使います。'],
          sol: [['$\\cos\\alpha = \\dfrac{\\cosh^2 a - \\cosh a}{\\sinh^2 a} = \\dfrac{\\cosh a}{\\cosh a + 1}$.', '$\\cos\\alpha = \\dfrac{\\cosh^2 a - \\cosh a}{\\sinh^2 a} = \\dfrac{\\cosh a}{\\cosh a + 1}$ です。'], [`$\\cos\\alpha = ${n(C)}/${n(C + 1)}$, so $\\alpha = ${n(al * DEG, 3)}^\\circ$.`, `$\\cos\\alpha = ${n(C)}/${n(C + 1)}$ より $\\alpha = ${n(al * DEG, 3)}^\\circ$ です。`], [`Area $= \\pi - 3\\alpha = ${n(area, 4)}$. Bigger triangles have smaller angles, the reverse of a sphere.`, `面積 $= \\pi - 3\\alpha = ${n(area, 4)}$ です。大きな三角形ほど角が小さく、球面とは逆です。`]],
        };
      }
      let p, q, s; do { [p, q, s] = [r.pick([2, 2, 3]), r.int(3, 6), r.int(4, 10)]; } while (1 / p + 1 / q + 1 / s >= 1);
      const num = p * q * s - q * s - p * s - p * q, den = p * q * s;
      return {
        q: [`A hyperbolic triangle has angles $\\pi/${p}$, $\\pi/${q}$, $\\pi/${s}$. What is its area?`, `角が $\\pi/${p}$、$\\pi/${q}$、$\\pi/${s}$ の双曲三角形の面積はいくつですか。`],
        a: { type: 'num', v: PI * num / den, show: piFrac(num, den) },
        hint: ['Area $= \\pi(1 - 1/p - 1/q - 1/r)$.', '面積 $= \\pi(1 - 1/p - 1/q - 1/r)$ です。'],
        sol: [[`$1 - \\tfrac1{${p}} - \\tfrac1{${q}} - \\tfrac1{${s}} = ${frac(num, den)}$.`, `$1 - \\tfrac1{${p}} - \\tfrac1{${q}} - \\tfrac1{${s}} = ${frac(num, den)}$ です。`], [`Area $= ${piFrac(num, den)} = ${n(PI * num / den, 4)}$. Reflections in the sides of this triangle tile the whole plane, and ${p === 2 && q === 3 && s === 7 ? 'with $(2, 3, 7)$ this is the smallest area any such triangle can have' : 'every copy has exactly this area'}.`, `この三角形の辺での鏡映を繰り返すと平面全体が敷き詰められ、${p === 2 && q === 3 && s === 7 ? '$(2, 3, 7)$ はそのような三角形のなかで面積が最小のものです' : 'どの複製もちょうどこの面積をもちます'}。面積 $= ${piFrac(num, den)} = ${n(PI * num / den, 4)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        return {
          q: ['The triangle with vertices $0$, $(r, 0)$ and $(0, r)$ in the Poincaré disk: write its area as a function of $r$.', 'ポアンカレ円板で頂点が $0$、$(r, 0)$、$(0, r)$ の三角形の面積を、$r$ の式で表してください。'],
          a: { type: 'expr', v: 'pi/2 - 2*arctan((1-r^2)/(1+r^2))', vars: ['r'], dom: { r: [0.1, 0.9] }, lhs: ['$\\text{Area}(r) =$', '$\\text{Area}(r) =$'] },
          hint: ['Both legs have length $\\ell = 2\\,\\operatorname{artanh} r$, so $\\tanh\\ell = 2r/(1 + r^2)$ and $\\sinh\\ell = 2r/(1 - r^2)$.', '両脚の長さは $\\ell = 2\\,\\operatorname{artanh} r$ なので、$\\tanh\\ell = 2r/(1 + r^2)$、$\\sinh\\ell = 2r/(1 - r^2)$ です。'],
          sol: [['The right angle is at $0$; each base angle $B$ satisfies $\\tan B = \\tanh\\ell/\\sinh\\ell = (1 - r^2)/(1 + r^2)$.', '直角は $0$ にあり、底角 $B$ は $\\tan B = \\tanh\\ell/\\sinh\\ell = (1 - r^2)/(1 + r^2)$ を満たします。'], ['Area $= \\pi - \\tfrac{\\pi}{2} - 2B = \\tfrac{\\pi}{2} - 2\\arctan\\dfrac{1 - r^2}{1 + r^2}$.', '面積 $= \\pi - \\tfrac{\\pi}{2} - 2B = \\tfrac{\\pi}{2} - 2\\arctan\\dfrac{1 - r^2}{1 + r^2}$ です。'], ['As $r \\to 0$ the area vanishes like $2r^2$, four times the Euclidean $r^2/2$ because the metric is doubled at the center; as $r \\to 1$ the base angles close to $0$ and the area tends to $\\pi/2$.', '$r \\to 0$ では面積は $2r^2$ のように消えます。中心で計量が2倍なのでユークリッドの $r^2/2$ の4倍です。$r \\to 1$ では底角が $0$ に閉じ、面積は $\\pi/2$ に近づきます。']],
          set: { ax: 0, ay: 0, bx: 0.6, by: 0, cx: 0, cy: 0.6 },
        };
      }
      if (form === 1) {
        const th = r.pick([20, 30, 36, 40, 45, 50, 54]);
        const c = Math.cos(th / DEG), C = c / (1 - c), a = Math.acosh(C);
        return {
          q: [`How long must the sides of an equilateral hyperbolic triangle be for each angle to equal $${th}^\\circ$? Give the side length to three decimals.`, `双曲的な正三角形の各角が $${th}^\\circ$ になるには、辺の長さはいくつでなければなりませんか。小数第3位まで答えてください。`],
          a: { type: 'num', v: a, tol: 6e-4 },
          hint: ['Invert $\\cos\\alpha = \\cosh a/(\\cosh a + 1)$.', '$\\cos\\alpha = \\cosh a/(\\cosh a + 1)$ を逆に解きます。'],
          sol: [[`$\\cosh a = \\dfrac{\\cos\\alpha}{1 - \\cos\\alpha} = \\dfrac{${n(c, 5)}}{${n(1 - c, 5)}} = ${n(C, 5)}$.`, `$\\cosh a = \\dfrac{\\cos\\alpha}{1 - \\cos\\alpha} = \\dfrac{${n(c, 5)}}{${n(1 - c, 5)}} = ${n(C, 5)}$ です。`], [`$a = \\operatorname{arcosh} ${n(C, 5)} = ${n(a, 4)}$, and the area is $\\pi - 3\\cdot${th}^\\circ = ${n(PI - 3 * th / DEG, 4)}$.`, `$a = \\operatorname{arcosh} ${n(C, 5)} = ${n(a, 4)}$ で、面積は $\\pi - 3\\cdot${th}^\\circ = ${n(PI - 3 * th / DEG, 4)}$ です。`], ['The angle fixes the size: there is no smaller or larger copy with the same angles, unlike in the Euclidean plane.', '角が大きさを決めます。ユークリッド平面と違い、同じ角をもつ大きさの違う複製はありません。']],
        };
      }
      const k = r.pick([1, 4, 9, 0.25]);
      const s = r.sample([30, 40, 45, 50, 60], 3); const sum = s[0] + s[1] + s[2], area = (PI - sum / DEG) / k;
      return {
        q: [`On a surface of constant curvature $K = -${n(k)}$, a geodesic triangle has angles $${s[0]}^\\circ$, $${s[1]}^\\circ$, $${s[2]}^\\circ$. What is its area?`, `一定の曲率 $K = -${n(k)}$ の曲面上で、測地三角形の角が $${s[0]}^\\circ$、$${s[1]}^\\circ$、$${s[2]}^\\circ$ です。面積はいくつですか。`],
        a: { type: 'num', v: area, show: k >= 1 ? piFrac(180 - sum, 180 * k) : piFrac((180 - sum) * Math.round(1 / k), 180) },
        hint: ['Gauss-Bonnet for a geodesic triangle: $\\iint K\\,dA = \\alpha + \\beta + \\gamma - \\pi$.', '測地三角形のガウス・ボンネの定理は $\\iint K\\,dA = \\alpha + \\beta + \\gamma - \\pi$ です。'],
        sol: [[`$K \\cdot \\text{Area} = ${piFrac(sum, 180)} - \\pi = -${piFrac(180 - sum, 180)}$.`, `$K \\cdot \\text{面積} = ${piFrac(sum, 180)} - \\pi = -${piFrac(180 - sum, 180)}$ です。`], [`Area $= ${piFrac(180 - sum, 180)}/${n(k)} = ${n(area, 4)}$. Stronger curvature packs the same angle defect into a smaller triangle; the disk picture is the case $K = -1$.`, `面積 $= ${piFrac(180 - sum, 180)}/${n(k)} = ${n(area, 4)}$ です。曲率が強いほど、同じ角の不足がより小さな三角形に収まります。円板の図は $K = -1$ の場合です。`]],
      };
    },
  ];

  /* ---------- 3. regular tilings {p, q} ---------- */
  const hyp = (p, q) => (p - 2) * (q - 2) > 4;
  const pickHyp = (r, pr = [3, 10], qr = [3, 10]) => { let p, q; do { p = r.int(pr[0], pr[1]); q = r.int(qr[0], qr[1]); } while (!hyp(p, q)); return [p, q]; };
  Q['hyperbolic-tiling'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const kind = r.int(0, 2);
        const [p, q] = kind === 0 ? r.pick([[3, 3], [3, 4], [4, 3], [3, 5], [5, 3]]) : kind === 1 ? r.pick([[4, 4], [3, 6], [6, 3]]) : pickHyp(r);
        const v = (p - 2) * (q - 2) < 4 ? 0 : (p - 2) * (q - 2) === 4 ? 1 : 2;
        return {
          q: [`Regular $${p}$-gons, $${q}$ at each corner: does $\\{${p}, ${q}\\}$ tile the sphere, the flat plane or the hyperbolic plane?`, `正 $${p}$ 角形を各頂点に $${q}$ 枚ずつ集めた $\\{${p}, ${q}\\}$ は、球面・平面・双曲平面のどれを敷き詰めますか。`],
          a: { type: 'choice', opts: [['the sphere', '球面'], ['the flat plane', '平面'], ['the hyperbolic plane', '双曲平面']], v, fixed: true },
          hint: ['Compare $1/p + 1/q$ with $1/2$.', '$1/p + 1/q$ と $1/2$ を比べてください。'],
          sol: [[`$1/${p} + 1/${q} = ${frac(p + q, p * q)}$, which is ${['more than', 'exactly', 'less than'][v]} $1/2$.`, `$1/${p} + 1/${q} = ${frac(p + q, p * q)}$ は $1/2$ ${['より大きい', 'にちょうど等しい', 'より小さい'][v]}です。`], [['Flat $p$-gons have corners too small to fill $360^\\circ$, so the corners bend outward into a polyhedron on the sphere.', 'Flat corners fit exactly: $q$ corners of $(p-2)180^\\circ/p$ make $360^\\circ$.', 'Flat corners are too wide for $q$ of them to fit; only a negatively curved plane lets the polygon shrink its corners to $360^\\circ/q$.'][v], ['平面の正多角形の角は小さすぎて $360^\\circ$ を埋められないので、角が外に曲がって球面上の多面体になります。', '平面の角がちょうど収まります。$(p-2)180^\\circ/p$ の角 $q$ 個で $360^\\circ$ になります。', '平面の角は広すぎて $q$ 個収まりません。負に曲がった平面でだけ、多角形の角を $360^\\circ/q$ まで小さくできます。'][v]]],
          set: { p, q },
        };
      }
      if (form === 1) {
        const [p, q] = pickHyp(r);
        const flat = (p - 2) * 180 / p, hypA = 360 / q;
        return {
          q: [`In the hyperbolic tiling $\\{${p}, ${q}\\}$, what is each corner angle of a tile, in degrees? And how does it compare with a flat regular $${p}$-gon?`, `双曲タイリング $\\{${p}, ${q}\\}$ で、タイルの各頂点の角は何度ですか。平面の正 $${p}$ 角形の角とも比べてください。`],
          a: { type: 'num', v: hypA, tol: 0.01, unit: ['°', '°'] },
          hint: ['$q$ equal corners share the $360^\\circ$ around a vertex.', '頂点のまわりの $360^\\circ$ を $q$ 個の等しい角で分け合います。'],
          sol: [[`$360^\\circ/${q} = ${n(hypA, 3)}^\\circ$.`, `$360^\\circ/${q} = ${n(hypA, 3)}^\\circ$ です。`], [`A flat regular $${p}$-gon has corners of $${n(flat, 3)}^\\circ$. The hyperbolic tile is ${n(flat - hypA, 3)}° narrower at each corner, and that shortfall is paid for by its area.`, `平面の正 $${p}$ 角形の角は $${n(flat, 3)}^\\circ$ です。双曲タイルは各頂点で ${n(flat - hypA, 3)}° 狭く、その不足分が面積として現れます。`]],
          set: { p, q },
        };
      }
      const p = r.int(3, 10), qmin = Math.floor(2 * p / (p - 2)) + 1;
      return {
        q: [`For $p = ${p}$, what is the smallest $q$ for which $\\{${p}, q\\}$ tiles the hyperbolic plane?`, `$p = ${p}$ のとき、$\\{${p}, q\\}$ が双曲平面を敷き詰める最小の $q$ はいくつですか。`],
        a: { type: 'int', v: qmin },
        hint: ['You need $(p - 2)(q - 2) > 4$.', '$(p - 2)(q - 2) > 4$ が必要です。'],
        sol: [[`$(${p} - 2)(q - 2) > 4$ means $q > 2 + ${frac(4, p - 2)}$.`, `$(${p} - 2)(q - 2) > 4$ は $q > 2 + ${frac(4, p - 2)}$ を意味します。`], [`The smallest integer is $q = ${qmin}$${(p - 2) * (qmin - 3) === 4 ? `; $q = ${qmin - 1}$ would tile the flat plane` : ''}.`, `最小の整数は $q = ${qmin}$ です${(p - 2) * (qmin - 3) === 4 ? `。$q = ${qmin - 1}$ では平面を敷き詰めます` : ''}。`]],
        set: { p, q: qmin },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      const [p, q] = pickHyp(r);
      if (form === 0) {
        const num = (p - 2) * q - 2 * p, area = PI * num / q;
        return {
          q: [`What is the area of one tile of the regular tiling $\\{${p}, ${q}\\}$ (curvature $-1$)? Give an exact value or four decimals.`, `正則タイリング $\\{${p}, ${q}\\}$（曲率 $-1$）のタイル一枚の面積はいくつですか。厳密値か小数第4位までの値で答えてください。`],
          a: { type: 'num', v: area, tol: 6e-5, show: piFrac(num, q) },
          hint: ['Gauss-Bonnet for a polygon: area $= (p - 2)\\pi - (\\text{sum of the angles})$.', '多角形のガウス・ボンネ：面積 $= (p - 2)\\pi - (\\text{角の和})$ です。'],
          sol: [[`Each of the $${p}$ corners is $2\\pi/${q}$, so the angles add up to $${piFrac(2 * p, q)}$.`, `$${p}$ 個の頂点の角はどれも $2\\pi/${q}$ なので、角の和は $${piFrac(2 * p, q)}$ です。`], [`Area $= ${p - 2}\\pi - ${piFrac(2 * p, q)} = ${piFrac(num, q)} = ${n(area, 4)}$, the readout's tile area. Every tile has exactly this area, however small it looks near the rim.`, `面積 $= ${p - 2}\\pi - ${piFrac(2 * p, q)} = ${piFrac(num, q)} = ${n(area, 4)}$ で、読み取り欄のタイルの面積です。縁の近くでどれほど小さく見えても、どのタイルもちょうどこの面積です。`]],
          set: { p, q },
        };
      }
      if (form === 1) {
        const c = 1 / (Math.tan(PI / p) * Math.tan(PI / q)), R = Math.acosh(c);
        return {
          q: [`Find the hyperbolic distance from the center of a tile of $\\{${p}, ${q}\\}$ to one of its corners. Give three decimals.`, `$\\{${p}, ${q}\\}$ のタイルの中心から頂点までの双曲距離を、小数第3位まで求めてください。`],
          a: { type: 'num', v: R, tol: 6e-4 },
          hint: ['Split the tile into $2p$ right triangles with angles $\\pi/p$ at the center and $\\pi/q$ at the corner; for a right triangle, $\\cosh(\\text{hypotenuse}) = \\cot A \\cot B$.', 'タイルを、中心の角 $\\pi/p$、頂点の角 $\\pi/q$ の直角三角形 $2p$ 個に分けます。直角三角形では $\\cosh(\\text{斜辺}) = \\cot A \\cot B$ です。'],
          sol: [[`$\\cosh R = \\cot(\\pi/${p})\\cot(\\pi/${q}) = ${n(1 / Math.tan(PI / p), 5)} \\times ${n(1 / Math.tan(PI / q), 5)} = ${n(c, 5)}$.`, `$\\cosh R = \\cot(\\pi/${p})\\cot(\\pi/${q}) = ${n(1 / Math.tan(PI / p), 5)} \\times ${n(1 / Math.tan(PI / q), 5)} = ${n(c, 5)}$ です。`], [`$R = \\operatorname{arcosh} ${n(c, 5)} = ${n(R, 4)}$, the readout's center-to-corner distance. In the disk picture the corner sits at Euclidean radius $\\tanh(R/2) = ${n(Math.tanh(R / 2), 4)}$.`, `$R = \\operatorname{arcosh} ${n(c, 5)} = ${n(R, 4)}$ で、読み取り欄の「中心から頂点まで」の値です。円板の図では頂点はユークリッド半径 $\\tanh(R/2) = ${n(Math.tanh(R / 2), 4)}$ にあります。`]],
          set: { p, q },
        };
      }
      const num = p * q - 2 * p - 2 * q, den = 2 * p * q;
      return {
        q: [`Each tile of $\\{${p}, ${q}\\}$ is cut into $2p$ congruent triangles with angles $\\pi/${p}$, $\\pi/${q}$, $\\pi/2$. What is the area of one of them?`, `$\\{${p}, ${q}\\}$ のタイルは、角が $\\pi/${p}$、$\\pi/${q}$、$\\pi/2$ の合同な三角形 $2p$ 個に分かれます。その一つの面積はいくつですか。`],
        a: { type: 'num', v: PI * num / den, tol: 1e-5, show: piFrac(num, den) },
        hint: ['Apply area $= \\pi - (\\alpha + \\beta + \\gamma)$ to the small triangle.', '小さな三角形に、面積 $= \\pi - (\\alpha + \\beta + \\gamma)$ を当てはめます。'],
        sol: [[`$\\pi - \\tfrac{\\pi}{${p}} - \\tfrac{\\pi}{${q}} - \\tfrac{\\pi}{2} = ${piFrac(num, den)} = ${n(PI * num / den, 5)}$.`, `$\\pi - \\tfrac{\\pi}{${p}} - \\tfrac{\\pi}{${q}} - \\tfrac{\\pi}{2} = ${piFrac(num, den)} = ${n(PI * num / den, 5)}$ です。`], [`Check: $${2 * p}$ of them make $${piFrac(2 * p * num, den)}$, the area of a tile. The two shades in the figure are these triangles and their mirror images.`, `確認：$${2 * p}$ 個で $${piFrac(2 * p * num, den)}$ となり、タイルの面積に一致します。図の二つの濃淡がこの三角形とその鏡像です。`]],
        set: { p, q },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [p, q] = pickHyp(r);
        const num = (p - 2) * q - 2 * p;
        return {
          q: [`A regular tiling with $${p}$-gons has tiles of area $${piFrac(num, q)}$. How many tiles meet at each corner?`, `正 $${p}$ 角形による正則タイリングのタイルの面積が $${piFrac(num, q)}$ です。各頂点に何枚のタイルが集まりますか。`],
          a: { type: 'int', v: q },
          hint: ['Set $(p - 2)\\pi - 2\\pi p/q$ equal to the area and solve for $q$.', '$(p - 2)\\pi - 2\\pi p/q$ を面積と等しいとおき、$q$ について解きます。'],
          sol: [[`$${p - 2}\\pi - \\dfrac{${2 * p}\\pi}{q} = ${piFrac(num, q)}$, so $\\dfrac{${2 * p}}{q} = ${p - 2} - ${frac(num, q)} = ${frac(2 * p, q)}$.`, `$${p - 2}\\pi - \\dfrac{${2 * p}\\pi}{q} = ${piFrac(num, q)}$ より $\\dfrac{${2 * p}}{q} = ${p - 2} - ${frac(num, q)} = ${frac(2 * p, q)}$ です。`], [`$q = ${q}$: the area alone determines the tiling, because in the hyperbolic plane a regular polygon's size and its angles fix each other.`, `$q = ${q}$ です。双曲平面では正多角形の大きさと角が互いを決めるので、面積だけでタイリングが決まります。`]],
          set: { p, q },
        };
      }
      if (form === 1) {
        const [p, q] = pickHyp(r);
        const c = Math.cos(PI / p) / Math.sin(PI / q), e = 2 * Math.acosh(c);
        return {
          q: [`Find the hyperbolic length of one edge of a tile in $\\{${p}, ${q}\\}$. Give three decimals.`, `$\\{${p}, ${q}\\}$ のタイルの辺一本の双曲的な長さを、小数第3位まで求めてください。`],
          a: { type: 'num', v: e, tol: 6e-4 },
          hint: ['In the right triangle with angles $\\pi/p$ (center), $\\pi/q$ (corner), $\\pi/2$ (edge midpoint), $\\cos A = \\cosh a \\sin B$ for the side $a$ opposite $A$.', '角が $\\pi/p$（中心）、$\\pi/q$（頂点）、$\\pi/2$（辺の中点）の直角三角形で、角 $A$ の対辺 $a$ について $\\cos A = \\cosh a \\sin B$ が成り立ちます。'],
          sol: [[`The half-edge lies opposite the center angle $\\pi/${p}$: $\\cosh\\tfrac{e}{2} = \\dfrac{\\cos(\\pi/${p})}{\\sin(\\pi/${q})} = ${n(c, 5)}$.`, `辺の半分は中心の角 $\\pi/${p}$ の対辺なので $\\cosh\\tfrac{e}{2} = \\dfrac{\\cos(\\pi/${p})}{\\sin(\\pi/${q})} = ${n(c, 5)}$ です。`], [`$e = 2\\operatorname{arcosh} ${n(c, 5)} = ${n(e, 4)}$. Unlike in the plane, the edge length cannot be chosen: it is forced by $p$ and $q$.`, `$e = 2\\operatorname{arcosh} ${n(c, 5)} = ${n(e, 4)}$ です。平面と違い、辺の長さは自由に選べず、$p$ と $q$ で決まります。`]],
          set: { p, q },
        };
      }
      const p = r.int(3, 8);
      return {
        q: [`Keep $p = ${p}$ fixed and let $q$ vary over the values that give hyperbolic tilings. Write the tile area as a function of $q$, and think about its limit as $q \\to \\infty$.`, `$p = ${p}$ を固定し、双曲タイリングになる範囲で $q$ を動かします。タイルの面積を $q$ の式で表し、$q \\to \\infty$ の極限も考えてください。`],
        a: { type: 'expr', v: `${p - 2}*pi - ${2 * p}*pi/q`, vars: ['q'], dom: { q: [7, 20] }, lhs: ['$A(q) =$', '$A(q) =$'] },
        hint: ['The $p$ corners each have angle $2\\pi/q$.', '$p$ 個の頂点の角はどれも $2\\pi/q$ です。'],
        sol: [[`$A(q) = (${p} - 2)\\pi - ${p}\\cdot\\dfrac{2\\pi}{q} = ${p - 2}\\pi - \\dfrac{${2 * p}\\pi}{q}$.`, `$A(q) = (${p} - 2)\\pi - ${p}\\cdot\\dfrac{2\\pi}{q} = ${p - 2}\\pi - \\dfrac{${2 * p}\\pi}{q}$ です。`], [`As $q \\to \\infty$ the corners close to angle $0$ and run out to the boundary circle: the tile becomes an ideal $${p}$-gon of area $${p - 2}\\pi$, the largest a $${p}$-gon can have.`, `$q \\to \\infty$ では頂点の角が $0$ に閉じて境界の円まで伸び、タイルは面積 $${p - 2}\\pi$ の理想 $${p}$ 角形になります。これは $${p}$ 角形がとりうる最大の面積です。`]],
        set: { p, q: 10 },
      };
    },
  ];

  /* ---------- 4. the upper half-plane and PSL(2, R) ---------- */
  const mat = (M) => `\\begin{pmatrix}${n(M[0])} & ${n(M[1])}\\\\ ${n(M[2])} & ${n(M[3])}\\end{pmatrix}`;
  const cpl = (x, y) => (x === 0 ? `${y === 1 ? '' : n(y)}i` : `${n(x)} ${y < 0 ? '-' : '+'} ${Math.abs(y) === 1 ? '' : n(Math.abs(y))}i`);
  const dH = (z, w) => Math.acosh(1 + ((z[0] - w[0]) ** 2 + (z[1] - w[1]) ** 2) / (2 * z[1] * w[1]));
  // integer matrices of determinant 1, by type (0 elliptic, 1 parabolic, 2 hyperbolic)
  const MATS = [[0, -1, 1, 0], [1, -1, 1, 0], [0, -1, 1, 1], [1, -2, 1, -1], [2, -5, 1, -2], [1, 1, 0, 1], [1, -3, 0, 1], [1, 0, 2, 1], [3, -4, 1, -1], [-1, 1, -4, 3], [2, 1, 1, 1], [3, 2, 1, 1], [1, 2, 1, 3], [3, 1, 2, 1], [2, 3, 1, 2], [4, 3, 1, 1]];
  const typeOf = (M) => { const t = Math.abs(M[0] + M[3]); return t < 2 ? 0 : t === 2 ? 1 : 2; };
  Q['hyp-half-plane'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const M = r.pick(MATS), ty = typeOf(M), t = M[0] + M[3];
        return {
          q: [`Which type of motion of the half-plane does the matrix $${mat(M)}$ give?`, `行列 $${mat(M)}$ は上半平面のどの型の運動を与えますか。`],
          a: { type: 'choice', opts: [['Elliptic: a turn about a point', '楕円型：一点のまわりの回転'], ['Parabolic: one fixed point on the boundary', '放物型：境界に不動点が1つ'], ['Hyperbolic: a slide along a line', '双曲型：直線に沿った平行移動']], v: ty, fixed: true },
          hint: ['Compare $|\\operatorname{tr}M|$ with $2$.', '$|\\operatorname{tr}M|$ を $2$ と比べます。'],
          sol: [[`The determinant is $1$ and the trace is $${n(M[0])} ${M[3] < 0 ? '-' : '+'} ${n(Math.abs(M[3]))} = ${n(t)}$.`, `行列式は $1$、トレースは $${n(M[0])} ${M[3] < 0 ? '-' : '+'} ${n(Math.abs(M[3]))} = ${n(t)}$ です。`], [[`$|${n(t)}| < 2$, so the map is elliptic: its fixed points are a conjugate pair, one of them inside the half-plane.`, `$|${n(t)}| < 2$ なので楕円型です。不動点は共役な複素数の組で、その一方が上半平面の中にあります。`], [`$|${n(t)}| = 2$, so the map is parabolic: its two fixed points have merged into one on the boundary.`, `$|${n(t)}| = 2$ なので放物型です。2つの不動点が境界上の1点に重なっています。`], [`$|${n(t)}| > 2$, so the map is hyperbolic: it has two fixed points on the boundary, the ends of its axis.`, `$|${n(t)}| > 2$ なので双曲型です。境界に2つの不動点があり、それが軸の両端です。`]][ty]],
          set: { kind: ty },
        };
      }
      const y = r.pick([1, 2, 3, 0.5]), k = r.pick([2, 3, 4, 5, 8, 10]), d = Math.log(k);
      return {
        q: [`In the upper half-plane, what is the distance from $${cpl(0, y)}$ to $${cpl(0, y * k)}$?`, `上半平面で、$${cpl(0, y)}$ から $${cpl(0, y * k)}$ までの距離はいくつですか。`],
        a: { type: 'num', v: d, show: `\\ln ${k}` },
        hint: ['The vertical segment is a geodesic, and a step $dy$ on it has length $dy/y$.', '垂直な線分は測地線で、その上の一歩 $dy$ の長さは $dy/y$ です。'],
        sol: [[`$\\int_{${n(y)}}^{${n(y * k)}} \\frac{dy}{y} = \\ln\\frac{${n(y * k)}}{${n(y)}} = \\ln ${k} = ${n(d, 4)}$.`, `$\\int_{${n(y)}}^{${n(y * k)}} \\frac{dy}{y} = \\ln\\frac{${n(y * k)}}{${n(y)}} = \\ln ${k} = ${n(d, 4)}$ です。`], ['Only the ratio of the heights matters: climbing from $1$ to $10$ is as far as climbing from $0.1$ to $1$.', '効くのは高さの比だけです。$1$ から $10$ へ登るのは、$0.1$ から $1$ へ登るのと同じ距離です。']],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const [k, s] = r.pick([[2, '2'], [3, '3'], [1.5, '1.5'], [4, '4'], [2.5, '2.5']]), tr = k + 1 / k, d = 2 * Math.log(k), c = r.int(-3, 3), M = [k, c, 0, 1 / k];
        return {
          q: [`A motion has matrix $\\begin{pmatrix}${s} & ${c}\\\\ 0 & 1/${s}\\end{pmatrix}$. How far does it move points along its axis?`, `ある運動の行列は $\\begin{pmatrix}${s} & ${c}\\\\ 0 & 1/${s}\\end{pmatrix}$ です。軸に沿って点をどれだけ動かしますか。`],
          a: { type: 'num', v: d, show: `2\\ln ${s}` },
          hint: ['For a hyperbolic motion $|\\operatorname{tr}M| = 2\\cosh(t/2)$, where $t$ is the distance.', '双曲型の運動では $|\\operatorname{tr}M| = 2\\cosh(t/2)$ で、$t$ がその距離です。'],
          sol: [[`The trace is $${s} + 1/${s} = ${n(tr, 4)}$, so $\\cosh(t/2) = ${n(tr / 2, 4)}$.`, `トレースは $${s} + 1/${s} = ${n(tr, 4)}$ なので $\\cosh(t/2) = ${n(tr / 2, 4)}$ です。`], [`$t/2 = \\ln ${s}$, so $t = 2\\ln ${s} = ${n(d, 4)}$. The entry $${M[1]}$ only decides where the axis stands, not how far the points move.`, `$t/2 = \\ln ${s}$ なので $t = 2\\ln ${s} = ${n(d, 4)}$ です。成分 $${M[1]}$ は軸の位置を決めるだけで、動く距離には影響しません。`]],
          set: { kind: 2, t: Math.min(3, Math.round(d * 20) / 20) },
        };
      }
      const M = r.pick([[0, -1, 1, 0], [1, -1, 1, 0], [2, 1, 1, 1], [1, 0, 1, 1], [1, 2, 1, 3], [1, 1, -1, 0]]), z = [r.int(-2, 2), r.pick([1, 2, 3])];
      const den = (M[2] * z[0] + M[3]) ** 2 + (M[2] * z[1]) ** 2, im = z[1] / den;
      return {
        q: [`The matrix $${mat(M)}$ moves the point $z = ${cpl(z[0], z[1])}$. What is the imaginary part of the image?`, `行列 $${mat(M)}$ が点 $z = ${cpl(z[0], z[1])}$ を動かします。像の虚部はいくつですか。`],
        a: { type: 'num', v: im },
        hint: ['$\\operatorname{Im}\\dfrac{az+b}{cz+d} = \\dfrac{\\operatorname{Im}z}{|cz+d|^2}$ when $ad-bc=1$.', '$ad-bc=1$ のとき $\\operatorname{Im}\\dfrac{az+b}{cz+d} = \\dfrac{\\operatorname{Im}z}{|cz+d|^2}$ です。'],
        sol: [[`$cz + d = ${cpl(M[2] * z[0] + M[3], M[2] * z[1])}$, so $|cz+d|^2 = ${den}$.`, `$cz + d = ${cpl(M[2] * z[0] + M[3], M[2] * z[1])}$ なので $|cz+d|^2 = ${den}$ です。`], [`The imaginary part is $${z[1]}/${den} = ${n(im, 4)}$. It is positive, as it must be: the map keeps the upper half-plane in place.`, `虚部は $${z[1]}/${den} = ${n(im, 4)}$ です。必ず正になります。この写像は上半平面を上半平面へ移すからです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.int(-2, 3), R = r.pick([1, 2, 3, 4]), a = c - R, b = c + R;
        return {
          q: [`A hyperbolic motion fixes $${n(a)}$ and $${n(b)}$ on the boundary. What is the highest point of its axis?`, `ある双曲型の運動は境界の点 $${n(a)}$ と $${n(b)}$ を固定します。軸の最も高い点を求めてください。`],
          a: { type: 'tuple', v: [c, R], labels: ['$x$', '$y$'] },
          hint: ['The axis is the half-circle centered on the boundary that ends at the two fixed points.', '軸は、2つの不動点を両端とし、境界の上に中心をもつ半円です。'],
          sol: [[`The center is $\\tfrac{${n(a)} + ${b < 0 ? `(${n(b)})` : n(b)}}2 = ${n(c)}$ and the radius is $\\tfrac{${n(b)} - ${a < 0 ? `(${n(a)})` : n(a)}}2 = ${n(R)}$.`, `中心は $\\tfrac{${n(a)} + ${b < 0 ? `(${n(b)})` : n(b)}}2 = ${n(c)}$、半径は $\\tfrac{${n(b)} - ${a < 0 ? `(${n(a)})` : n(a)}}2 = ${n(R)}$ です。`], [`The top is $${cpl(c, R)}$. Every point of the axis stays on it; the motion slides them all toward the same end.`, `頂点は $${cpl(c, R)}$ です。軸の上の点は軸の上にとどまり、すべて同じ端へ向かって動きます。`]],
          set: R <= 3 ? { kind: 2, m: c, r: R } : undefined,
        };
      }
      if (form === 1) {
        const w = r.pick([1, 2, 3, 4]);
        return {
          q: [`The shift $z\\mapsto z+${w}$ is parabolic. Write the distance $D(y)$ it moves the point $iy$, as a function of $y$.`, `平行移動 $z\\mapsto z+${w}$ は放物型です。点 $iy$ が動く距離 $D(y)$ を $y$ の関数で表してください。`],
          a: { type: 'expr', v: `arcosh(1+${w * w}/(2*y^2))`, vars: ['y'], dom: { y: [0.4, 4] }, lhs: ['$D(y) =$', '$D(y) =$'] },
          hint: ['$\\cosh d = 1 + \\dfrac{|z-w|^2}{2\\operatorname{Im}z\\operatorname{Im}w}$; $\\operatorname{arcosh}$ and $\\operatorname{arsinh}$ are typed as arcosh and arsinh.', '$\\cosh d = 1 + \\dfrac{|z-w|^2}{2\\operatorname{Im}z\\operatorname{Im}w}$ です。$\\operatorname{arcosh}$ と $\\operatorname{arsinh}$ は arcosh、arsinh と入力します。'],
          sol: [[`$\\cosh D = 1 + \\dfrac{${w * w}}{2y^2}$, so $D(y) = \\operatorname{arcosh}\\bigl(1 + \\tfrac{${w * w}}{2y^2}\\bigr) = 2\\operatorname{arsinh}\\tfrac{${w}}{2y}$.`, `$\\cosh D = 1 + \\dfrac{${w * w}}{2y^2}$ なので $D(y) = \\operatorname{arcosh}\\bigl(1 + \\tfrac{${w * w}}{2y^2}\\bigr) = 2\\operatorname{arsinh}\\tfrac{${w}}{2y}$ です。`], ['As $y\\to\\infty$ it tends to $0$ without reaching it: a parabolic motion has no shortest step, which is what separates it from the other two types.', '$y\\to\\infty$ で $0$ に近づきますが、$0$ にはなりません。最短の一歩がないことが、放物型をほかの2つの型から区別します。']],
          set: { kind: 1 },
        };
      }
      const M = r.pick([[0, -1, 1, 0], [1, -2, 1, -1], [2, -5, 1, -2], [1, -5, 1, -4], [3, -13, 1, -4], [1, -1, 1, 0], [2, -3, 1, -1]]), [a, , c2, d] = M, t = a + d, x = (a - d) / (2 * c2), y = Math.sqrt(4 - t * t) / (2 * Math.abs(c2));
      if (Math.abs(t) >= 2) {   // the hyperbolic ones: ask for the sum of the two fixed points
        return {
          q: [`The motion $${mat(M)}$ is hyperbolic. What is the midpoint of its two fixed points on the boundary?`, `運動 $${mat(M)}$ は双曲型です。境界にある2つの不動点の中点はどこですか。`],
          a: { type: 'num', v: x },
          hint: ['Fixed points solve $cz^2 + (d-a)z - b = 0$.', '不動点は $cz^2 + (d-a)z - b = 0$ の解です。'],
          sol: [[`The equation is $z^2 ${d - a < 0 ? '-' : '+'} ${Math.abs(d - a)}z ${-M[1] < 0 ? '-' : '+'} ${Math.abs(M[1])} = 0$.`, `方程式は $z^2 ${d - a < 0 ? '-' : '+'} ${Math.abs(d - a)}z ${-M[1] < 0 ? '-' : '+'} ${Math.abs(M[1])} = 0$ です。`], [`The roots add up to $${n(a - d)}$, so their midpoint is $${n(x)}$: the axis is a half-circle centered there.`, `解の和は $${n(a - d)}$ なので中点は $${n(x)}$ です。軸はそこを中心とする半円です。`]],
        };
      }
      return {
        q: [`The motion $${mat(M)}$ is elliptic. Which point $x + iy$ of the half-plane does it fix?`, `運動 $${mat(M)}$ は楕円型です。上半平面のどの点 $x + iy$ を固定しますか。`],
        a: { type: 'tuple', v: [x, y], labels: ['$x$', '$y$'], tol: 0.003 },
        hint: ['Solve $cz^2 + (d-a)z - b = 0$ and keep the root with $y > 0$.', '$cz^2 + (d-a)z - b = 0$ を解き、$y > 0$ の解を選びます。'],
        sol: [[`The equation is $z^2 ${d - a < 0 ? '-' : '+'} ${Math.abs(d - a)}z ${-M[1] < 0 ? '-' : '+'} ${Math.abs(M[1])} = 0$, with discriminant $\\operatorname{tr}^2 - 4 = ${n(t * t - 4)}$.`, `方程式は $z^2 ${d - a < 0 ? '-' : '+'} ${Math.abs(d - a)}z ${-M[1] < 0 ? '-' : '+'} ${Math.abs(M[1])} = 0$ で、判別式は $\\operatorname{tr}^2 - 4 = ${n(t * t - 4)}$ です。`], [`The root in the half-plane is $x = ${n(x)}$, $y = ${n(y, 4)}$. The motion turns the plane about it by the angle $t$ with $2\\cos(t/2) = ${n(t)}$ up to sign.`, `上半平面にある解は $x = ${n(x)}$、$y = ${n(y, 4)}$ です。運動は、符号を除いて $2\\cos(t/2) = ${n(t)}$ となる角 $t$ だけ、この点のまわりに平面を回します。`]],
      };
    },
  ];

  /* ---------- 5. the hyperboloid, Klein and Poincare ---------- */
  Q['hyp-hyperboloid'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const [a, b, t] = r.pick([[2, 2, 3], [4, 4, 5.744562646538029], [1, 1, Math.sqrt(3)], [2, 1, Math.sqrt(6)], [3, 1, Math.sqrt(11)], [0, 1, Math.SQRT2], [1, 2, Math.sqrt(6)], [2, 3, Math.sqrt(14)], [2, 0, Math.sqrt(5)], [3, 0, Math.sqrt(10)], [4, 8, 9], [6, 6, Math.sqrt(73)]]), s1 = r.sign(), s2 = r.sign();
        return {
          q: [`The point $(${n(s1 * a)},\\ ${n(s2 * b)},\\ t)$ lies on the sheet $x^2+y^2-t^2=-1$ with $t>0$. Find $t$.`, `点 $(${n(s1 * a)},\\ ${n(s2 * b)},\\ t)$ は $t>0$ の曲面 $x^2+y^2-t^2=-1$ の上にあります。$t$ を求めてください。`],
          a: { type: 'num', v: Math.sqrt(1 + a * a + b * b) },
          hint: ['$t^2 = 1 + x^2 + y^2$.', '$t^2 = 1 + x^2 + y^2$ です。'],
          sol: [[`$t^2 = 1 + ${a * a} + ${b * b} = ${1 + a * a + b * b}$, so $t = ${n(Math.sqrt(1 + a * a + b * b), 4)}$.`, `$t^2 = 1 + ${a * a} + ${b * b} = ${1 + a * a + b * b}$ なので $t = ${n(Math.sqrt(1 + a * a + b * b), 4)}$ です。`], [`Its distance from the lowest point is $\\operatorname{arcosh}t = ${n(Math.acosh(Math.sqrt(1 + a * a + b * b)), 3)}$.`, `最下点からの距離は $\\operatorname{arcosh}t = ${n(Math.acosh(Math.sqrt(1 + a * a + b * b)), 3)}$ です。`]],
        };
      }
      const kl = r.chance(0.5);
      return {
        q: kl ? ['Which camera position gives the disk model in which every line is a straight chord?', 'どの直線もまっすぐな弦になる円板モデルを与えるカメラの位置はどれですか。'] : ['Which camera position gives the disk model that shows angles truly?', '角度を正しく表す円板モデルを与えるカメラの位置はどれですか。'],
        a: { type: 'choice', opts: [['At $O=(0,0,0)$, onto the plate $t=1$', '$O=(0,0,0)$ から板 $t=1$ へ'], ['At $S=(0,0,-1)$, onto the plate $t=0$', '$S=(0,0,-1)$ から板 $t=0$ へ'], ['Infinitely high above, straight down', '無限の高さから真下へ'], ['At the lowest point $(0,0,1)$', '最下点 $(0,0,1)$ から']], v: kl ? 0 : 1 },
        hint: kl ? ['Lines are cuts by planes through $O$.', '直線は $O$ を通る平面による切り口です。'] : ['It is the counterpart of stereographic projection of a sphere, taken from the far pole.', '球面の立体射影に当たるもので、反対側の極から射影します。'],
        sol: kl ? [['A plane through $O$ stays a plane when projected from $O$, and it meets $t=1$ in a straight line.', '$O$ を通る平面は $O$ から射影しても同じ平面で、$t=1$ と直線で交わります。'], ['So the projection from $O$ is the Klein disk. It pays with its angles: only those at the center are right.', 'したがって $O$ からの射影がクライン円板です。その代わり角度は正しくなく、正しいのは中心での角だけです。']]
          : [['Projecting from $S=(0,0,-1)$ is stereographic projection, which preserves angles.', '$S=(0,0,-1)$ からの射影は立体射影で、角度を保ちます。'], ['It gives the Poincaré disk, where lines are arcs that meet the rim at right angles.', 'これがポアンカレ円板で、直線は縁と直角に交わる円弧になります。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rho = r.pick([0.5, 1, 1.5, 2, 0.8, 1.2, 2.5]), kl = r.chance(0.5), v = Math.tanh(kl ? rho : rho / 2);
        return {
          q: [`A point lies at hyperbolic distance $${n(rho)}$ from the center. At what Euclidean radius does it appear in the ${kl ? 'Klein' : 'Poincaré'} disk?`, `ある点が中心から双曲距離 $${n(rho)}$ にあります。${kl ? 'クライン' : 'ポアンカレ'}円板ではユークリッド半径いくつの位置に現れますか。`],
          a: { type: 'num', v },
          hint: [kl ? 'The point is $(\\sinh\\rho, 0, \\cosh\\rho)$; divide by $t$.' : 'The point is $(\\sinh\\rho, 0, \\cosh\\rho)$; divide by $1+t$.', kl ? '点は $(\\sinh\\rho, 0, \\cosh\\rho)$ です。$t$ で割ります。' : '点は $(\\sinh\\rho, 0, \\cosh\\rho)$ です。$1+t$ で割ります。'],
          sol: [[kl ? `$\\dfrac{\\sinh\\rho}{\\cosh\\rho} = \\tanh ${n(rho)} = ${n(v, 4)}$.` : `$\\dfrac{\\sinh\\rho}{1+\\cosh\\rho} = \\tanh\\tfrac{\\rho}{2} = \\tanh ${n(rho / 2)} = ${n(v, 4)}$.`, kl ? `$\\dfrac{\\sinh\\rho}{\\cosh\\rho} = \\tanh ${n(rho)} = ${n(v, 4)}$ です。` : `$\\dfrac{\\sinh\\rho}{1+\\cosh\\rho} = \\tanh\\tfrac{\\rho}{2} = \\tanh ${n(rho / 2)} = ${n(v, 4)}$ です。`], [`In the ${kl ? 'Poincaré' : 'Klein'} disk the same point sits at $${n(Math.tanh(kl ? rho / 2 : rho), 4)}$, ${kl ? 'nearer the center' : 'nearer the rim'}.`, `${kl ? 'ポアンカレ' : 'クライン'}円板では、同じ点は $${n(Math.tanh(kl ? rho / 2 : rho), 4)}$ にあり、${kl ? '中心' : '縁'}に近くなります。`]],
        };
      }
      if (form === 1) {
        const P0 = r.pick([[0, 0, 1], [2, 2, 3], [-2, 2, 3], [2, -2, 3], [4, 8, 9]]), P1 = r.pick([[8, 4, 9], [-4, 8, 9], [-2, -2, 3], [6, 6, Math.sqrt(73)], [0, 0, 1]].filter((q) => q[0] !== P0[0] || q[1] !== P0[1])), c = P0[2] * P1[2] - P0[0] * P1[0] - P0[1] * P1[1], d = Math.acosh(c), s = (q) => `(${n(q[0])}, ${n(q[1])}, ${Number.isInteger(q[2]) ? q[2] : '\\sqrt{73}'})`;
        return {
          q: [`Find the hyperbolic distance between $X = ${s(P0)}$ and $Y = ${s(P1)}$ on the sheet.`, `曲面上の点 $X = ${s(P0)}$ と $Y = ${s(P1)}$ の双曲距離を求めてください。`],
          a: { type: 'num', v: d },
          hint: ['$\\cosh d = t_Xt_Y - x_Xx_Y - y_Xy_Y$.', '$\\cosh d = t_Xt_Y - x_Xx_Y - y_Xy_Y$ です。'],
          sol: [[`$\\cosh d = ${n(c, 4)}$.`, `$\\cosh d = ${n(c, 4)}$ です。`], [`$d = \\operatorname{arcosh}${n(c, 4)} = ${n(d, 4)}$. One product replaces the long formula of the disk model.`, `$d = \\operatorname{arcosh}${n(c, 4)} = ${n(d, 4)}$ です。円板モデルの長い式が、積ひとつで済みます。`]],
        };
      }
      const p = r.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75]), k = 2 * p / (1 + p * p);
      return {
        q: [`A point sits at radius $${n(p)}$ in the Poincaré disk. At what radius is the same point in the Klein disk?`, `ポアンカレ円板で半径 $${n(p)}$ にある点は、クライン円板では半径いくつの位置にありますか。`],
        a: { type: 'num', v: k },
        hint: ['$\\tanh\\rho = \\dfrac{2\\tanh(\\rho/2)}{1+\\tanh^2(\\rho/2)}$.', '$\\tanh\\rho = \\dfrac{2\\tanh(\\rho/2)}{1+\\tanh^2(\\rho/2)}$ です。'],
        sol: [[`$k = \\dfrac{2p}{1+p^2} = \\dfrac{${n(2 * p)}}{${n(1 + p * p)}} = ${n(k, 4)}$.`, `$k = \\dfrac{2p}{1+p^2} = \\dfrac{${n(2 * p)}}{${n(1 + p * p)}} = ${n(k, 4)}$ です。`], ['The direction from the center does not change, so this one formula turns any Poincaré picture into a Klein picture.', '中心からの向きは変わらないので、この式ひとつでポアンカレの図をクラインの図に変えられます。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const dl = r.pick([0.4, 0.6, 0.8, 1, 1.2]), v = 2 * Math.acos(Math.tanh(dl)) * DEG;
        return {
          q: [`A line passes at hyperbolic distance $${n(dl)}$ from the center of the Klein disk. How many degrees of the rim lie between its two ends, on the short side?`, `ある直線がクライン円板の中心から双曲距離 $${n(dl)}$ のところを通ります。両端の間にある縁の短いほうの弧は何度ですか。`],
          a: { type: 'num', v, tol: 0.3, unit: ['°', '°'] },
          hint: ['The chord lies at Euclidean distance $\\tanh\\delta$ from the center of a circle of radius $1$.', '弦は、半径 $1$ の円の中心からユークリッド距離 $\\tanh\\delta$ のところにあります。'],
          sol: [[`$\\tanh ${n(dl)} = ${n(Math.tanh(dl), 4)}$ is the distance from the center to the chord.`, `$\\tanh ${n(dl)} = ${n(Math.tanh(dl), 4)}$ が中心から弦までの距離です。`], [`Half the arc is $\\arccos ${n(Math.tanh(dl), 4)} = ${n(v / 2, 2)}^\\circ$, so the arc is $${n(v, 2)}^\\circ$. Half of it is the angle of parallelism of the center.`, `弧の半分は $\\arccos ${n(Math.tanh(dl), 4)} = ${n(v / 2, 2)}^\\circ$ なので、弧は $${n(v, 2)}^\\circ$ です。その半分が、中心での平行角です。`]],
          set: { delta: dl },
        };
      }
      if (form === 1) {
        return {
          q: ['Write the Klein radius $k$ of a point as a function of its height $t$ on the sheet.', '点のクライン円板での半径 $k$ を、曲面上の高さ $t$ の関数で表してください。'],
          a: { type: 'expr', v: 'sqrt(1-1/t^2)', vars: ['t'], dom: { t: [1.1, 6] }, lhs: ['$k(t) =$', '$k(t) =$'] },
          hint: ['The point at height $t$ is at Euclidean distance $\\sqrt{t^2-1}$ from the axis.', '高さ $t$ の点は軸からユークリッド距離 $\\sqrt{t^2-1}$ にあります。'],
          sol: [['Similar triangles with apex $O$ give $k = \\sqrt{t^2-1}/t$.', '$O$ を頂点とする相似な三角形から $k = \\sqrt{t^2-1}/t$ です。'], ['$k(t) = \\sqrt{1 - 1/t^2}$. In relativity this is the speed of a particle whose clock runs slow by the factor $t$: the Klein disk is the disk of velocities.', '$k(t) = \\sqrt{1 - 1/t^2}$ です。相対性理論では、これは時計が $t$ 倍遅れる粒子の速さです。クライン円板は速度の円板なのです。']],
        };
      }
      const a = r.pick([0.3, 0.5, 0.6, 0.8, -0.5, -0.3]), b = r.pick([0.2, 0.4, 0.5, 0.7]), v = (a + b) / (1 + a * b);
      return {
        q: [`A Lorentz transformation along the $x$-axis carries the center of the Klein disk to $(${n(b)}, 0)$. Where does it carry the point $(${n(a)}, 0)$? Give the $x$-coordinate.`, `$x$ 軸方向のローレンツ変換が、クライン円板の中心を $(${n(b)}, 0)$ に移します。点 $(${n(a)}, 0)$ はどこに移りますか。$x$ 座標を答えてください。`],
        a: { type: 'num', v },
        hint: ['Distances along the axis add, and the Klein radius is $\\tanh\\rho$.', '軸に沿った距離は足し算になり、クラインの半径は $\\tanh\\rho$ です。'],
        sol: [['The addition formula is $\\tanh(\\alpha+\\beta) = \\dfrac{\\tanh\\alpha+\\tanh\\beta}{1+\\tanh\\alpha\\tanh\\beta}$.', '加法公式は $\\tanh(\\alpha+\\beta) = \\dfrac{\\tanh\\alpha+\\tanh\\beta}{1+\\tanh\\alpha\\tanh\\beta}$ です。'], [`$\\dfrac{${n(a)} + ${n(b)}}{1 ${a < 0 ? '-' : '+'} ${n(Math.abs(a * b))}} = ${n(v, 4)}$, always inside the disk. It is the addition of velocities in special relativity.`, `$\\dfrac{${n(a)} + ${n(b)}}{1 ${a < 0 ? '-' : '+'} ${n(Math.abs(a * b))}} = ${n(v, 4)}$ で、必ず円板の中に収まります。特殊相対性理論の速度の合成則そのものです。`]],
      };
    },
  ];

  /* ---------- 6. horocycles, area and the pseudosphere ---------- */
  Q['hyp-horocycle'] = [
    (r) => {
      const h = r.pick([1.25, 1.5, 2, 2.5, 3, 4, 5]);
      if (r.int(0, 1) === 0) {
        const len = r.chance(0.5), v = 2 * PI / h;
        return {
          q: [`On the pseudosphere, what is the ${len ? 'length of the horocycle' : 'area of the horn beyond the horocycle'} $y = ${n(h)}$?`, `擬球面で、ホロサイクル $y = ${n(h)}$ ${len ? 'の長さ' : 'より先の面積'}はいくつですか。`],
          a: { type: 'num', v },
          hint: [len ? 'A step $dx$ at height $y$ has length $dx/y$, and $x$ runs over $2\\pi$.' : 'Integrate $dx\\,dy/y^2$ over the strip of width $2\\pi$ above $y = h$.', len ? '高さ $y$ での一歩 $dx$ の長さは $dx/y$ で、$x$ は $2\\pi$ だけ動きます。' : '幅 $2\\pi$ の帯の $y = h$ より上で $dx\\,dy/y^2$ を積分します。'],
          sol: [[len ? `The length is $2\\pi/${n(h)} = ${n(v, 4)}$.` : `$\\int_{${n(h)}}^\\infty \\frac{2\\pi\\,dy}{y^2} = \\frac{2\\pi}{${n(h)}} = ${n(v, 4)}$.`, len ? `長さは $2\\pi/${n(h)} = ${n(v, 4)}$ です。` : `$\\int_{${n(h)}}^\\infty \\frac{2\\pi\\,dy}{y^2} = \\frac{2\\pi}{${n(h)}} = ${n(v, 4)}$ です。`], ['Length and area agree for every horocycle of a surface with curvature $-1$ that narrows to a cusp.', '曲率 $-1$ で先が尖っていく面では、どのホロサイクルでも長さと面積が一致します。']],
          set: { h },
        };
      }
      return {
        q: [`How far, in hyperbolic length, is the horocycle $y = ${n(h)}$ from the rim $y = 1$?`, `ホロサイクル $y = ${n(h)}$ は縁 $y = 1$ から双曲的な長さでどれだけ離れていますか。`],
        a: { type: 'num', v: Math.log(h), show: `\\ln ${n(h)}` },
        hint: ['Go straight up: $ds = dy/y$.', 'まっすぐ上へ進みます。$ds = dy/y$ です。'],
        sol: [[`$\\int_1^{${n(h)}} dy/y = \\ln ${n(h)} = ${n(Math.log(h), 4)}$.`, `$\\int_1^{${n(h)}} dy/y = \\ln ${n(h)} = ${n(Math.log(h), 4)}$ です。`], ['Every point of the horocycle is at this same distance, which is why it stays a circle on the horn.', 'ホロサイクルのどの点も同じ距離にあります。だからホルンの上で円のままなのです。']],
        set: { h },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.pick([0.5, 1, 1.5, 2, 3]), L0 = r.pick([1, 2, 4, 5, 10]);
        return {
          q: [`A horocycle arc has length $${L0}$. You move up the cusp by a distance $${n(d)}$ to the next parallel horocycle. How long is the arc between the same two vertical geodesics there?`, `長さ $${L0}$ のホロサイクルの弧があります。先細りの方向へ距離 $${n(d)}$ だけ進んだ平行なホロサイクルで、同じ2本の垂直な測地線にはさまれた弧の長さはいくつですか。`],
          a: { type: 'num', v: L0 * Math.exp(-d) },
          hint: ['Climbing by $d$ multiplies $y$ by $e^d$.', '距離 $d$ だけ登ると $y$ は $e^d$ 倍になります。'],
          sol: [[`The length $w/y$ is divided by $e^{${n(d)}}$: $${L0}\\,e^{-${n(d)}} = ${n(L0 * Math.exp(-d), 4)}$.`, `長さ $w/y$ は $e^{${n(d)}}$ で割られ、$${L0}\\,e^{-${n(d)}} = ${n(L0 * Math.exp(-d), 4)}$ です。`], [`The band between the two arcs has area $${L0} - ${n(L0 * Math.exp(-d), 4)} = ${n(L0 * (1 - Math.exp(-d)), 4)}$, the difference of the lengths.`, `2つの弧にはさまれた帯の面積は、長さの差 $${L0} - ${n(L0 * Math.exp(-d), 4)} = ${n(L0 * (1 - Math.exp(-d)), 4)}$ です。`]],
        };
      }
      if (form === 1) {
        const R = r.pick([1.5, 2, 2.5, 3, 4, 5]), v = Math.sqrt(R * R - 1) / PI;
        return {
          q: [`A geodesic of the horn climbs from the rim $y = 1$ to $y = ${n(R)}$ and comes back. How many times does it go around?`, `ホルンの測地線が縁 $y = 1$ から $y = ${n(R)}$ まで登って戻ります。何周しますか。`],
          a: { type: 'num', v, tol: 0.005 },
          hint: ['In the strip it is the half-circle of radius $R$; find its width at height $1$.', '帯の中では半径 $R$ の半円です。高さ $1$ での幅を求めます。'],
          sol: [[`At height $1$ the half-circle is $2\\sqrt{R^2-1} = 2\\sqrt{${n(R * R - 1)}} = ${n(2 * Math.sqrt(R * R - 1), 4)}$ wide.`, `高さ $1$ での半円の幅は $2\\sqrt{R^2-1} = 2\\sqrt{${n(R * R - 1)}} = ${n(2 * Math.sqrt(R * R - 1), 4)}$ です。`], [`Dividing by $2\\pi$ gives $${n(v, 3)}$ turns${v > 1 ? ', so the geodesic crosses itself.' : '.'}`, `$2\\pi$ で割ると $${n(v, 3)}$ 周です。${v > 1 ? '1周を超えるので、測地線は自分自身と交わります。' : ''}`]],
          set: { top: R },
        };
      }
      const A = r.pick([1, 2, 3, 0.5, 4, 5]);
      return {
        q: [`Beyond which horocycle $y = h$ does the horn have area exactly $${n(A)}$?`, `ホルンの面積がちょうど $${n(A)}$ になるのは、どのホロサイクル $y = h$ より先ですか。`],
        a: { type: 'num', v: 2 * PI / A },
        hint: ['The area beyond $y = h$ is $2\\pi/h$.', '$y = h$ より先の面積は $2\\pi/h$ です。'],
        sol: [[`$2\\pi/h = ${n(A)}$ gives $h = 2\\pi/${n(A)} = ${n(2 * PI / A, 4)}$.`, `$2\\pi/h = ${n(A)}$ から $h = 2\\pi/${n(A)} = ${n(2 * PI / A, 4)}$ です。`], [`That is a distance $\\ln h = ${n(Math.log(2 * PI / A), 3)}$ up from the rim.`, `縁から距離 $\\ln h = ${n(Math.log(2 * PI / A), 3)}$ だけ登ったところです。`]],
        set: 2 * PI / A <= 5 ? { h: Math.round(2 * PI / A * 50) / 50 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        return {
          q: ['A circle of hyperbolic radius $\\rho$ has area $2\\pi(\\cosh\\rho - 1)$ and circumference $2\\pi\\sinh\\rho$. Write the ratio area over circumference as a function of $\\rho$, written $r$.', '双曲的な半径 $\\rho$ の円の面積は $2\\pi(\\cosh\\rho - 1)$、円周は $2\\pi\\sinh\\rho$ です。面積と円周の比を、$\\rho$ を $r$ と書いて $r$ の関数で表してください。'],
          a: { type: 'expr', v: '(cosh(r)-1)/sinh(r)', vars: ['r'], dom: { r: [0.3, 4] }, lhs: ['$\\dfrac{A}{C} =$', '$\\dfrac{A}{C} =$'] },
          hint: ['It simplifies to a single hyperbolic function of $r/2$.', '$r/2$ の双曲線関数ひとつにまとまります。'],
          sol: [['$\\dfrac{\\cosh r - 1}{\\sinh r} = \\dfrac{2\\sinh^2(r/2)}{2\\sinh(r/2)\\cosh(r/2)} = \\tanh\\tfrac r2$.', '$\\dfrac{\\cosh r - 1}{\\sinh r} = \\dfrac{2\\sinh^2(r/2)}{2\\sinh(r/2)\\cosh(r/2)} = \\tanh\\tfrac r2$ です。'], ['For small $r$ this is $r/2$, as in Euclid. For large $r$ it tends to $1$: a huge circle is nearly a horocycle, whose area equals its length.', '$r$ が小さいとユークリッドと同じ $r/2$ です。大きいと $1$ に近づきます。巨大な円はほとんどホロサイクルで、ホロサイクルでは面積と長さが等しいからです。']],
        };
      }
      if (form === 1) {
        const w = r.pick([1, 2, 1.5]), R = w / 2, al = 2, v = PI - 2 * Math.acos(R / al), th = Math.acos(R / al);
        return {
          q: [`Two vertical geodesics $x = ${n(-R)}$ and $x = ${n(R)}$ and the half-circle $x^2 + y^2 = 4$ bound a triangle with one vertex at infinity. What is its area?`, `2本の垂直な測地線 $x = ${n(-R)}$、$x = ${n(R)}$ と半円 $x^2 + y^2 = 4$ が、1つの頂点を無限遠にもつ三角形を囲みます。その面積はいくつですか。`],
          a: { type: 'num', v },
          hint: ['Either integrate $dx/y$ along the half-circle, or use $\\pi$ minus the angle sum; the angle at infinity is $0$.', '半円に沿って $dx/y$ を積分するか、$\\pi$ から角の和を引きます。無限遠での角は $0$ です。'],
          sol: [[`The two equal base angles satisfy $\\cos\\alpha = ${n(R)}/2$, so $\\alpha = ${n(th, 4)}$.`, `等しい2つの底角は $\\cos\\alpha = ${n(R)}/2$ を満たすので $\\alpha = ${n(th, 4)}$ です。`], [`The area is $\\pi - 2\\alpha - 0 = ${n(v, 4)}$. The integral $\\int_{${n(-R)}}^{${n(R)}} dx/\\sqrt{4-x^2} = 2\\arcsin(${n(R)}/2)$ gives the same number.`, `面積は $\\pi - 2\\alpha - 0 = ${n(v, 4)}$ です。積分 $\\int_{${n(-R)}}^{${n(R)}} dx/\\sqrt{4-x^2} = 2\\arcsin(${n(R)}/2)$ も同じ値になります。`]],
        };
      }
      const y = r.pick([2, 3, 4]);
      return {
        q: ['The horn at height $y$ of the strip is a circle of radius $1/y$, and its slanted profile has length element $dy/y$. Write its Euclidean slope angle through $\\sin\\psi = \\dfrac{|dr|}{ds}$ as a function of $y$.', '帯の高さ $y$ でホルンは半径 $1/y$ の円で、断面の線素は $dy/y$ です。断面の傾きを表す $\\sin\\psi = \\dfrac{|dr|}{ds}$ を $y$ の関数で表してください。'],
        a: { type: 'expr', v: '1/y', vars: ['y'], dom: { y: [1.1, 6] }, lhs: ['$\\sin\\psi =$', '$\\sin\\psi =$'] },
        hint: ['$r = 1/y$ gives $|dr| = dy/y^2$.', '$r = 1/y$ から $|dr| = dy/y^2$ です。'],
        sol: [['$\\dfrac{|dr|}{ds} = \\dfrac{dy/y^2}{dy/y} = \\dfrac1y$.', '$\\dfrac{|dr|}{ds} = \\dfrac{dy/y^2}{dy/y} = \\dfrac1y$ です。'], [`At $y = 1$ it is $1$: the surface lies flat at the rim and cannot go on. At $y = ${y}$ it is $1/${y}$, equal to the radius, so the tangent from the horn to its axis always has length $1$. That is the defining property of the tractrix.`, `$y = 1$ では $1$ で、面は縁で水平になり、その先へは続きません。$y = ${y}$ では $1/${y}$ で半径に等しいので、ホルンから軸までの接線の長さはいつも $1$ です。これがトラクトリックスの定義です。`]],
        set: { h: y },
      };
    },
  ];
})();
