'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const DEG = Math.PI / 180;
  // exact-looking TeX for a number: integers, fractions with small denominators, else 3 decimals
  const fx = (x) => {
    if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
    for (let q = 2; q <= 64; q++) {
      const p = Math.round(x * q);
      if (Math.abs(x - p / q) < 1e-9 && gcd(p, q) === 1) return `${p < 0 ? '-' : ''}\\tfrac{${Math.abs(p)}}{${q}}`;
    }
    return n(x, 3);
  };
  const pt = (X) => `(${fx(X[0])},${fx(X[1])})`;
  const sq = (v) => `\\sqrt{${v}}`;
  // |x| as TeX: an integer, or a sqrt of an integer or rational, else decimals
  const rootTeX = (x2) => {
    if (Math.abs(Math.sqrt(x2) - Math.round(Math.sqrt(x2))) < 1e-9) return String(Math.round(Math.sqrt(x2)));
    for (let q = 1; q <= 64; q++) {
      const p = Math.round(x2 * q * q);
      if (Math.abs(x2 - p / (q * q)) < 1e-9) {
        let o = 1, i = p; for (let f = 2; f * f <= i; f++) while (i % (f * f) === 0) { i /= f * f; o *= f; }
        const g = gcd(o, q), oo = o / g, qq = q / g, rad = i === 1 ? '' : sq(i), num = (oo === 1 && rad ? '' : String(oo)) + rad;
        return qq === 1 ? num : `\\frac{${num}}{${qq}}`;
      }
    }
    return n(Math.sqrt(x2), 4);
  };
  const apx = (x2) => (Math.abs(Math.sqrt(x2) - Math.round(Math.sqrt(x2))) < 1e-9 ? '' : ` \\approx ${n(Math.sqrt(x2), 4)}`);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, s) => [a[0] * s, a[1] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const area2 = (A, B, C) => (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
  const circum = (A, B, C) => {
    const D = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])), a2 = dot(A, A), b2 = dot(B, B), c2 = dot(C, C);
    return [(a2 * (B[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - B[1])) / D, (a2 * (C[0] - B[0]) + b2 * (A[0] - C[0]) + c2 * (B[0] - A[0])) / D];
  };
  const randTri = (r, lo = -4, hi = 4, minA = 6) => {
    for (;;) {
      const A = [r.int(lo, hi), r.int(lo, hi)], B = [r.int(lo, hi), r.int(lo, hi)], C = [r.int(lo, hi), r.int(lo, hi)];
      if (Math.abs(area2(A, B, C)) >= minA) return [A, B, C];
    }
  };
  const triSet = (A, B, C, mode = 0) => ({ mode, ax: A[0], ay: A[1], bx: B[0], by: B[1], cx: C[0], cy: C[1] });
  // Heron triangles (a, b, c) with integer area; placed with a vertex at the origin when coordinates are integer
  const HERON = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [13, 14, 15], [5, 5, 6], [5, 5, 8], [10, 13, 13], [9, 10, 17], [7, 15, 20], [8, 15, 17], [11, 13, 20], [12, 16, 20]];
  const heron = ([a, b, c]) => { const s = (a + b + c) / 2, K = Math.sqrt(s * (s - a) * (s - b) * (s - c)); return { a, b, c, s, K, R: (a * b * c) / (4 * K), r: K / s }; };

  /* ---------------- eg-triangle-centers ---------------- */
  Q['eg-triangle-centers'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let A, B, C;
        do { [A, B, C] = randTri(r); } while ((A[0] + B[0] + C[0]) % 3 !== 0 || (A[1] + B[1] + C[1]) % 3 !== 0);
        const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
        return {
          q: [`Find the centroid $G$ of the triangle with vertices $A${pt(A)}$, $B${pt(B)}$, $C${pt(C)}$.`, `頂点が $A${pt(A)}$、$B${pt(B)}$、$C${pt(C)}$ の三角形の重心 $G$ を求めてください。`],
          a: { type: 'tuple', v: G, labels: ['$x$', '$y$'], tol: 0.01 },
          hint: ['The centroid is the average of the three vertices.', '重心は 3 頂点の平均です。'],
          sol: [[`$G = \\tfrac13(A+B+C) = \\tfrac13(${A[0] + B[0] + C[0]},${A[1] + B[1] + C[1]}) = ${pt(G)}$.`, `$G = \\tfrac13(A+B+C) = \\tfrac13(${A[0] + B[0] + C[0]},${A[1] + B[1] + C[1]}) = ${pt(G)}$ です。`], ['It lies two thirds of the way along each median from the vertex, where the three medians meet.', '各中線を頂点から $2:1$ に分ける点で、3 本の中線はここで交わります。']],
          set: triSet(A, B, C),
        };
      }
      if (form === 1) {
        const p = r.int(3, 8), q = r.int(3, 8), A = [-p / 2, -q / 2], B = [p / 2, -q / 2], C = [-p / 2, q / 2], h2 = p * p + q * q;
        return {
          q: [`A right triangle has legs $${p}$ and $${q}$. What is the radius $R$ of its circumcircle?`, `直角をはさむ 2 辺が $${p}$ と $${q}$ の直角三角形があります。外接円の半径 $R$ はいくつですか。`],
          a: { type: 'num', v: Math.sqrt(h2) / 2, show: `\\frac{${rootTeX(h2)}}{2}` },
          hint: ['Thales: the hypotenuse of a right triangle is a diameter of its circumcircle.', 'ターレスの定理：直角三角形の斜辺は外接円の直径です。'],
          sol: [[`The hypotenuse is $\\sqrt{${p}^2+${q}^2}=${rootTeX(h2)}$.`, `斜辺は $\\sqrt{${p}^2+${q}^2}=${rootTeX(h2)}$ です。`], [`The right angle sees the hypotenuse at $90^\\circ$, so the hypotenuse is a diameter and $R = ${rootTeX(h2)}/2 \\approx ${n(Math.sqrt(h2) / 2, 3)}$; the circumcenter is the midpoint of the hypotenuse.`, `直角の頂点から斜辺を見込む角は $90^\\circ$ なので斜辺は直径で、$R = ${rootTeX(h2)}/2 \\approx ${n(Math.sqrt(h2) / 2, 3)}$ です。外心は斜辺の中点です。`]],
          set: triSet(A, B, C),
        };
      }
      const O = [r.int(-3, 3), r.int(-3, 3)], G = [O[0] + r.nz(-2, 2), O[1] + r.nz(-2, 2)], H = [3 * G[0] - 2 * O[0], 3 * G[1] - 2 * O[1]], ask = r.int(0, 1);
      return ask === 0 ? {
        q: [`A triangle has circumcenter $O${pt(O)}$ and centroid $G${pt(G)}$. Where is its orthocenter $H$?`, `ある三角形の外心は $O${pt(O)}$、重心は $G${pt(G)}$ です。垂心 $H$ はどこにありますか。`],
        a: { type: 'tuple', v: H, labels: ['$x$', '$y$'], tol: 0.01 },
        hint: ['$O$, $G$, $H$ lie on the Euler line with $\\vec{GH} = 2\\,\\vec{OG}$.', '$O$、$G$、$H$ はオイラー線上にあり、$\\vec{GH} = 2\\,\\vec{OG}$ です。'],
        sol: [[`$H = G + 2(G - O) = 3G - 2O = ${pt(H)}$.`, `$H = G + 2(G - O) = 3G - 2O = ${pt(H)}$ です。`], ['The centroid divides $OH$ in the ratio $1:2$, which is the Euler line relation.', '重心は $OH$ を $1:2$ に分けます。これがオイラー線の関係です。']],
      } : {
        q: [`A triangle has circumcenter $O${pt(O)}$ and orthocenter $H${pt(H)}$. Where is the center $N$ of its nine-point circle?`, `ある三角形の外心は $O${pt(O)}$、垂心は $H${pt(H)}$ です。九点円の中心 $N$ はどこにありますか。`],
        a: { type: 'tuple', v: [(O[0] + H[0]) / 2, (O[1] + H[1]) / 2], labels: ['$x$', '$y$'], tol: 0.01 },
        hint: ['The nine-point center is the midpoint of $OH$.', '九点円の中心は $OH$ の中点です。'],
        sol: [[`$N = \\tfrac12(O+H) = ${pt([(O[0] + H[0]) / 2, (O[1] + H[1]) / 2])}$.`, `$N = \\tfrac12(O+H) = ${pt([(O[0] + H[0]) / 2, (O[1] + H[1]) / 2])}$ です。`], ['The homothety with center $H$ and ratio $\\tfrac12$ takes the circumcircle to the nine-point circle, so it takes $O$ to $N$.', '$H$ を中心とする比 $\\tfrac12$ の相似拡大は外接円を九点円へ移すので、$O$ を $N$ へ移します。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form < 2) {
        const [A, B, C] = randTri(r, -4, 4, 8), O = circum(A, B, C), H = sub(add(add(A, B), C), mul(O, 2));
        const intro = [`the triangle with vertices $A${pt(A)}$, $B${pt(B)}$, $C${pt(C)}$`, `頂点が $A${pt(A)}$、$B${pt(B)}$、$C${pt(C)}$ の三角形`];
        if (form === 0) return {
          q: [`Find the circumcenter $O$ of ${intro[0]}.`, `${intro[1]}の外心 $O$ を求めてください。`],
          a: { type: 'tuple', v: O, labels: ['$x$', '$y$'], tol: 0.01 },
          hint: ['$O$ is equidistant from the three vertices: solve $|OA|^2=|OB|^2$ and $|OA|^2=|OC|^2$, two linear equations.', '$O$ は 3 頂点から等距離です。$|OA|^2=|OB|^2$ と $|OA|^2=|OC|^2$ という二つの一次方程式を解きます。'],
          sol: [[`$|OA|^2=|OB|^2$ gives $${fx(2 * (B[0] - A[0]))}x+${fx(2 * (B[1] - A[1]))}y=${fx(dot(B, B) - dot(A, A))}$, the perpendicular bisector of $AB$; likewise $${fx(2 * (C[0] - A[0]))}x+${fx(2 * (C[1] - A[1]))}y=${fx(dot(C, C) - dot(A, A))}$ for $AC$.`.replace(/\+-/g, '-'), `$|OA|^2=|OB|^2$ から $AB$ の垂直二等分線 $${fx(2 * (B[0] - A[0]))}x+${fx(2 * (B[1] - A[1]))}y=${fx(dot(B, B) - dot(A, A))}$ が、同様に $AC$ について $${fx(2 * (C[0] - A[0]))}x+${fx(2 * (C[1] - A[1]))}y=${fx(dot(C, C) - dot(A, A))}$ が得られます。`.replace(/\+-/g, '-')], [`Solving, $O = ${pt(O)}$, and $R=|OA|=${rootTeX(dot(sub(A, O), sub(A, O)))}$ is the circumradius.`, `これを解くと $O = ${pt(O)}$ で、外接円の半径は $R=|OA|=${rootTeX(dot(sub(A, O), sub(A, O)))}$ です。`]],
          set: triSet(A, B, C),
        };
        return {
          q: [`The circumcenter of ${intro[0]} is $O${pt(O)}$. Find its orthocenter $H$.`, `${intro[1]}の外心は $O${pt(O)}$ です。垂心 $H$ を求めてください。`],
          a: { type: 'tuple', v: H, labels: ['$x$', '$y$'], tol: 0.01 },
          hint: ['With the circumcenter as origin, $H = A + B + C$. In general $H = A + B + C - 2O$.', '外心を原点にとると $H = A + B + C$ です。一般には $H = A + B + C - 2O$ です。'],
          sol: [[`$A+B+C = ${pt(add(add(A, B), C))}$, so $H = A+B+C-2O = ${pt(H)}$.`, `$A+B+C = ${pt(add(add(A, B), C))}$ なので $H = A+B+C-2O = ${pt(H)}$ です。`], [`Check: $(H-A)\\cdot(C-B) = ${fx(dot(sub(H, A), sub(C, B)))}$, so $AH$ is perpendicular to $BC$; $H$ is on the altitude from $A$, and likewise on the other two.`, `確認：$(H-A)\\cdot(C-B) = ${fx(dot(sub(H, A), sub(C, B)))}$ なので $AH$ は $BC$ に垂直で、$H$ は $A$ からの垂線上にあります。ほかの 2 本についても同様です。`]],
          set: triSet(A, B, C),
        };
      }
      const t = heron(r.pick(HERON)), which = r.int(0, 1);
      return which === 0 ? {
        q: [`A triangle has sides $${t.a}$, $${t.b}$, $${t.c}$. Find its inradius $r$.`, `3 辺が $${t.a}$、$${t.b}$、$${t.c}$ の三角形の内接円の半径 $r$ を求めてください。`],
        a: { type: 'num', v: t.r, show: fx(t.r) },
        hint: ['Area $=rs$, where $s$ is the semiperimeter. Find the area with Heron\'s formula.', '面積 $=rs$（$s$ は周の半分）です。面積はヘロンの公式で求めます。'],
        sol: [[`$s = ${fx(t.s)}$ and Heron gives $K=\\sqrt{s(s-a)(s-b)(s-c)} = ${fx(t.K)}$.`, `$s = ${fx(t.s)}$ で、ヘロンの公式から $K=\\sqrt{s(s-a)(s-b)(s-c)} = ${fx(t.K)}$ です。`], [`So $r = K/s = ${fx(t.r)}$: the three triangles $IBC$, $ICA$, $IAB$ have heights $r$ and add up to the whole area.`, `したがって $r = K/s = ${fx(t.r)}$ です。三つの三角形 $IBC$、$ICA$、$IAB$ は高さ $r$ をもち、合わせると全体の面積になります。`]],
      } : {
        q: [`A triangle has sides $${t.a}$, $${t.b}$, $${t.c}$. Find the radius of its nine-point circle.`, `3 辺が $${t.a}$、$${t.b}$、$${t.c}$ の三角形の九点円の半径を求めてください。`],
        a: { type: 'num', v: t.R / 2, show: fx(t.R / 2) },
        hint: ['The nine-point circle has radius $R/2$, and $R = abc/4K$.', '九点円の半径は $R/2$ で、$R = abc/4K$ です。'],
        sol: [[`Heron: $K = ${fx(t.K)}$, so $R = \\frac{abc}{4K} = \\frac{${t.a * t.b * t.c}}{${4 * t.K}} = ${fx(t.R)}$.`, `ヘロンの公式から $K = ${fx(t.K)}$ なので $R = \\frac{abc}{4K} = \\frac{${t.a * t.b * t.c}}{${4 * t.K}} = ${fx(t.R)}$ です。`], [`The nine-point circle is the circumcircle shrunk by $\\tfrac12$ from $H$, so its radius is $R/2 = ${fx(t.R / 2)}$.`, `九点円は外接円を $H$ から $\\tfrac12$ に縮めたものなので、半径は $R/2 = ${fx(t.R / 2)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form < 3) {
        const t = heron(r.pick(HERON.filter((h) => h[0] !== h[1] || h[1] !== h[2])));
        if (form === 0) {
          const v2 = t.R * (t.R - 2 * t.r);
          return {
            q: [`A triangle has sides $${t.a}$, $${t.b}$, $${t.c}$. Find the distance $|OI|$ between its circumcenter and its incenter.`, `3 辺が $${t.a}$、$${t.b}$、$${t.c}$ の三角形の外心と内心の距離 $|OI|$ を求めてください。`],
            a: { type: 'num', v: Math.sqrt(v2), show: rootTeX(v2) },
            hint: ['Euler\'s formula: $|OI|^2 = R(R-2r)$.', 'オイラーの公式 $|OI|^2 = R(R-2r)$ を使います。'],
            sol: [[`Heron gives $K=${fx(t.K)}$, so $R = abc/4K = ${fx(t.R)}$ and $r = K/s = ${fx(t.r)}$.`, `ヘロンの公式から $K=${fx(t.K)}$ なので $R = abc/4K = ${fx(t.R)}$、$r = K/s = ${fx(t.r)}$ です。`], [`$|OI|^2 = R(R-2r) = ${fx(t.R)}\\cdot${fx(t.R - 2 * t.r)} = ${fx(v2)}$, so $|OI| = ${rootTeX(v2)}${apx(v2)}$.`, `$|OI|^2 = R(R-2r) = ${fx(t.R)}\\cdot${fx(t.R - 2 * t.r)} = ${fx(v2)}$ なので $|OI| = ${rootTeX(v2)}${apx(v2)}$ です。`], ['Since $|OI|^2 \\ge 0$, this also proves $R \\ge 2r$, with equality only when $O = I$, for the equilateral triangle.', '$|OI|^2 \\ge 0$ なので $R \\ge 2r$ も示されます。等号は $O = I$ のとき、つまり正三角形のときだけです。']],
          };
        }
        if (form === 1) {
          const s2 = t.a ** 2 + t.b ** 2 + t.c ** 2, v2 = 9 * t.R ** 2 - s2;
          return {
            q: [`A triangle has sides $${t.a}$, $${t.b}$, $${t.c}$. Find the length of the segment $OH$ of its Euler line, from the circumcenter to the orthocenter.`, `3 辺が $${t.a}$、$${t.b}$、$${t.c}$ の三角形について、オイラー線上の外心から垂心までの長さ $|OH|$ を求めてください。`],
            a: { type: 'num', v: Math.sqrt(v2), show: rootTeX(v2) },
            hint: ['With $O$ as origin, $H = A+B+C$ and $|A|=|B|=|C|=R$. Expand $|A+B+C|^2$ and use $|A-B|^2 = c^2$.', '$O$ を原点にとると $H = A+B+C$、$|A|=|B|=|C|=R$ です。$|A+B+C|^2$ を展開し、$|A-B|^2 = c^2$ を使います。'],
            sol: [[`$|A+B+C|^2 = 3R^2 + 2(A\\cdot B + B\\cdot C + C\\cdot A)$, and $2A\\cdot B = 2R^2 - c^2$, so $|OH|^2 = 9R^2 - (a^2+b^2+c^2)$.`, `$|A+B+C|^2 = 3R^2 + 2(A\\cdot B + B\\cdot C + C\\cdot A)$ で、$2A\\cdot B = 2R^2 - c^2$ なので $|OH|^2 = 9R^2 - (a^2+b^2+c^2)$ です。`], [`Here $R = ${fx(t.R)}$ and $a^2+b^2+c^2 = ${s2}$, so $|OH|^2 = ${fx(9 * t.R ** 2)} - ${s2} = ${fx(v2)}$ and $|OH| = ${rootTeX(v2)}${apx(v2)}$.`, `ここで $R = ${fx(t.R)}$、$a^2+b^2+c^2 = ${s2}$ なので $|OH|^2 = ${fx(9 * t.R ** 2)} - ${s2} = ${fx(v2)}$、$|OH| = ${rootTeX(v2)}${apx(v2)}$ です。`]],
          };
        }
        return {
          q: [`A triangle has sides $${t.a}$, $${t.b}$, $${t.c}$. Its incircle touches its nine-point circle (Feuerbach). How far apart are their centers $N$ and $I$?`, `3 辺が $${t.a}$、$${t.b}$、$${t.c}$ の三角形の内接円は九点円に接します（フォイエルバッハの定理）。中心 $N$ と $I$ の距離はいくつですか。`],
          a: { type: 'num', v: t.R / 2 - t.r, show: fx(t.R / 2 - t.r) },
          hint: ['Two circles that touch internally have centers $|\\rho_1-\\rho_2|$ apart.', '内接する二つの円の中心間の距離は、半径の差 $|\\rho_1-\\rho_2|$ です。'],
          sol: [[`$R = ${fx(t.R)}$, so the nine-point circle has radius $R/2 = ${fx(t.R / 2)}$; the inradius is $r = ${fx(t.r)}$.`, `$R = ${fx(t.R)}$ なので九点円の半径は $R/2 = ${fx(t.R / 2)}$、内接円の半径は $r = ${fx(t.r)}$ です。`], [`The incircle lies inside the nine-point circle and touches it, so $|NI| = R/2 - r = ${fx(t.R / 2 - t.r)}$.`, `内接円は九点円の内側にあって接するので、$|NI| = R/2 - r = ${fx(t.R / 2 - t.r)}$ です。`]],
        };
      }
      // where is H?
      const kind = r.int(0, 2);
      let A, B, C;
      for (;;) {
        [A, B, C] = randTri(r, -4, 4, 8);
        const dA = dot(sub(B, A), sub(C, A)), dB = dot(sub(A, B), sub(C, B)), dC = dot(sub(A, C), sub(B, C));
        const k0 = dA === 0 || dB === 0 || dC === 0 ? 1 : dA < 0 || dB < 0 || dC < 0 ? 2 : 0;
        if (k0 === kind) break;
      }
      const opts = [['Inside the triangle', '三角形の内部'], ['At a vertex', '頂点'], ['Outside the triangle', '三角形の外部'], ['On a side, between two vertices', '辺の上（頂点以外）']];
      const why = [['all three angles are acute, so each altitude meets the opposite side inside the triangle and the three cross inside', '三つの角がすべて鋭角なので、各垂線は対辺と三角形の内部で交わり、3 本は内部で交わります'], ['one angle is a right angle, so the two legs are themselves altitudes and meet at the right-angle vertex', '一つの角が直角なので、直角をはさむ 2 辺がそのまま垂線になり、直角の頂点で交わります'], ['one angle is obtuse, so two of the altitudes meet the extensions of the sides, and $H$ lies beyond the obtuse vertex', '一つの角が鈍角なので、2 本の垂線は辺の延長と交わり、$H$ は鈍角の頂点の向こう側にあります']][kind];
      return {
        q: [`Where is the orthocenter of the triangle $A${pt(A)}$, $B${pt(B)}$, $C${pt(C)}$?`, `三角形 $A${pt(A)}$、$B${pt(B)}$、$C${pt(C)}$ の垂心はどこにありますか。`],
        a: { type: 'choice', opts, v: kind, fixed: true },
        hint: ['Look at the signs of $(B-A)\\cdot(C-A)$ and the two similar dot products: they tell you which angles are acute, right or obtuse.', '$(B-A)\\cdot(C-A)$ と、同様の二つの内積の符号を見ます。角が鋭角・直角・鈍角のどれかがわかります。'],
        sol: [[`The dot products at $A$, $B$, $C$ are $${dot(sub(B, A), sub(C, A))}$, $${dot(sub(A, B), sub(C, B))}$, $${dot(sub(A, C), sub(B, C))}$.`, `$A$、$B$、$C$ での内積は $${dot(sub(B, A), sub(C, A))}$、$${dot(sub(A, B), sub(C, B))}$、$${dot(sub(A, C), sub(B, C))}$ です。`], [`So ${why[0]}.`, `したがって、${why[1]}。`]],
        set: triSet(A, B, C),
      };
    },
  ];

  /* ---------------- eg-inversion ---------------- */
  const KS = [1, 1.5, 2];
  Q['eg-inversion'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick(KS);
        let X; do { X = [r.int(-3, 3), r.int(-3, 3)]; } while (X[0] === 0 && X[1] === 0);
        const q2 = dot(X, X), Y = mul(X, (k * k) / q2);
        return {
          q: [`Invert the point $P${pt(X)}$ in the circle of radius $${fx(k)}$ centered at the origin.`, `点 $P${pt(X)}$ を、原点を中心とする半径 $${fx(k)}$ の円に関して反転してください。`],
          a: { type: 'tuple', v: Y, labels: ['$x$', '$y$'], tol: 0.01 },
          hint: ['$P\'$ lies on the ray $OP$ with $|OP|\\,|OP\'| = k^2$, so $P\' = k^2P/|P|^2$.', '$P\'$ は半直線 $OP$ 上にあり $|OP|\\,|OP\'| = k^2$ なので、$P\' = k^2P/|P|^2$ です。'],
          sol: [[`$|P|^2 = ${q2}$ and $k^2 = ${fx(k * k)}$, so $P' = \\frac{${fx(k * k)}}{${q2}}${pt(X)} = ${pt(Y)}$.`, `$|P|^2 = ${q2}$、$k^2 = ${fx(k * k)}$ なので $P' = \\frac{${fx(k * k)}}{${q2}}${pt(X)} = ${pt(Y)}$ です。`], [q2 > k * k ? 'The point was outside the circle, so its image is inside, on the same ray.' : q2 < k * k ? 'The point was inside the circle, so its image is outside, on the same ray.' : 'The point was on the circle, so it is fixed.', q2 > k * k ? '点は円の外にあったので、像は同じ半直線上の円の内部にあります。' : q2 < k * k ? '点は円の内部にあったので、像は同じ半直線上の円の外にあります。' : '点は円周上にあったので、動きません。']],
          set: { k },
        };
      }
      if (form === 1) {
        const k = r.pick([2, 3, 4, 5, 6]), d = r.pick([1, 2, 3, 4, 5, 8, 9, 10, 12].filter((x) => x !== k));
        return {
          q: [`Under inversion in a circle of radius $${k}$, a point at distance $${d}$ from the center goes to a point at what distance from the center?`, `半径 $${k}$ の円に関する反転で、中心から距離 $${d}$ の点は、中心からどれだけの距離の点へ移りますか。`],
          a: { type: 'num', v: (k * k) / d, show: fx((k * k) / d) },
          hint: ['$|OP|\\,|OP\'| = k^2$.', '$|OP|\\,|OP\'| = k^2$ です。'],
          sol: [[`$|OP'| = k^2/|OP| = ${k * k}/${d} = ${fx((k * k) / d)}$.`, `$|OP'| = k^2/|OP| = ${k * k}/${d} = ${fx((k * k) / d)}$ です。`], [d < k ? 'Points close to the center are thrown far away; the center itself goes to the point at infinity.' : 'Far points come close to the center; points on the circle stay where they are.', d < k ? '中心に近い点は遠くへ飛ばされます。中心自身は無限遠点へ移ります。' : '遠い点は中心の近くへ来ます。円周上の点は動きません。']],
        };
      }
      const t = r.int(0, 3);
      const objs = [['a line that does not pass through $O$', '$O$ を通らない直線'], ['a line through $O$', '$O$ を通る直線'], ['a circle through $O$', '$O$ を通る円'], ['a circle that does not pass through $O$', '$O$ を通らない円']];
      const opts = [['A circle through $O$', '$O$ を通る円'], ['The same line', '同じ直線'], ['A line not through $O$', '$O$ を通らない直線'], ['A circle not through $O$', '$O$ を通らない円']];
      const why = [['the line misses $O$, so none of its points goes to infinity, while its own point at infinity goes to $O$: the image is a bounded curve through $O$', '直線は $O$ を通らないので無限遠へ行く点はなく、直線の無限遠点は $O$ へ移ります。像は $O$ を通る有界な曲線です'], ['each ray from $O$ is mapped onto itself', '$O$ から出る各半直線は自分自身へ移ります'], ['$O$ goes to the point at infinity, so the image is unbounded: a line, perpendicular to the diameter through $O$', '$O$ は無限遠点へ移るので像は有界でなく、$O$ を通る直径に垂直な直線になります'], ['no point goes to infinity and none comes from it, so the image is a bounded circle', '無限遠点へ行く点も無限遠点から来る点もないので、像は有界な円です']][t];
      const sets = [{ phi: 0, d: 1.5 }, { phi: 30, d: 0 }, { ox: 1, oy: 0, rr: 1 }, { ox: 2, oy: 0.5, rr: 0.8 }][t];
      return {
        q: [`What is the image of ${objs[t][0]} under inversion in a circle centered at $O$?`, `$O$ を中心とする円に関する反転で、${objs[t][1]}の像は何ですか。`],
        a: { type: 'choice', opts, v: t, fixed: true },
        hint: ['Ask where the point at infinity goes, and whether the curve passes through $O$.', '無限遠点がどこへ行くか、曲線が $O$ を通るかどうかを考えます。'],
        sol: [[`Inversion swaps $O$ and the point at infinity and maps "circles or lines" to "circles or lines".`, `反転は $O$ と無限遠点を入れ替え、「円または直線」を「円または直線」へ移します。`], [`Here ${why[0]}.`, `ここでは${why[1]}。`]],
        set: sets,
      };
    },
    (r) => {
      const form = r.int(0, 2), k = r.pick(KS);
      if (form === 0) {
        let h, rho; do { h = r.pick([1, 1.5, 2, 2.5, 3, -1.5, -2]); rho = r.pick([0.5, 1, 1.5, 2]); } while (Math.abs(Math.abs(h) - rho) < 0.4);
        const q = h * h - rho * rho, c = (k * k * h) / q, R = (k * k * rho) / Math.abs(q);
        return {
          q: [`Invert the circle with center $(${fx(h)},0)$ and radius $${fx(rho)}$ in the circle of radius $${fx(k)}$ about the origin. Give the center $(x,0)$ and the radius of the image circle.`, `中心 $(${fx(h)},0)$、半径 $${fx(rho)}$ の円を、原点を中心とする半径 $${fx(k)}$ の円に関して反転します。像の円の中心 $(x,0)$ と半径を答えてください。`],
          a: { type: 'tuple', v: [c, R], labels: ['$x$', '$\\rho\'$'], tol: 0.01 },
          hint: ['The image circle is symmetric about the $x$-axis: invert the two ends of the diameter on that axis.', '像の円は $x$ 軸に関して対称です。その軸上にある直径の両端を反転します。'],
          sol: [[`The diameter on the axis runs from $${fx(h - rho)}$ to $${fx(h + rho)}$; they go to $${fx((k * k) / (h - rho))}$ and $${fx((k * k) / (h + rho))}$ (each $x \\mapsto ${fx(k * k)}/x$).`, `軸上の直径は $${fx(h - rho)}$ から $${fx(h + rho)}$ までで、それぞれ $${fx((k * k) / (h - rho))}$ と $${fx((k * k) / (h + rho))}$ へ移ります（$x \\mapsto ${fx(k * k)}/x$）。`], [`Their midpoint is $x = ${fx(c)}$ and half their distance is $\\rho' = ${fx(R)}$, in agreement with $\\frac{k^2h}{h^2-\\rho^2}$ and $\\frac{k^2\\rho}{|h^2-\\rho^2|}$. The image center is not the image of the center.`, `その中点が $x = ${fx(c)}$、距離の半分が $\\rho' = ${fx(R)}$ で、$\\frac{k^2h}{h^2-\\rho^2}$ と $\\frac{k^2\\rho}{|h^2-\\rho^2|}$ に一致します。像の中心は中心の像ではありません。`]],
          set: { k, ox: h, oy: 0, rr: rho },
        };
      }
      if (form === 1) {
        const d = r.pick([0.5, 1, 1.5, 2, 2.5, -1, -2]), R = (k * k) / (2 * Math.abs(d));
        return {
          q: [`The line $x=${fx(d)}$ is inverted in the circle of radius $${fx(k)}$ about the origin. Its image is a circle through the origin: give its center $(x,0)$ and its radius.`, `直線 $x=${fx(d)}$ を、原点を中心とする半径 $${fx(k)}$ の円に関して反転します。像は原点を通る円です。中心 $(x,0)$ と半径を答えてください。`],
          a: { type: 'tuple', v: [(k * k) / (2 * d), R], labels: ['$x$', '$\\rho\'$'], tol: 0.01 },
          hint: ['The point of the line closest to $O$ goes to the point of the image farthest from $O$.', '直線上で $O$ に最も近い点は、像の円で $O$ から最も遠い点へ移ります。'],
          sol: [[`The foot $(${fx(d)},0)$ goes to $(${fx((k * k) / d)},0)$, and the point at infinity goes to $O$: these are the ends of a diameter.`, `足 $(${fx(d)},0)$ は $(${fx((k * k) / d)},0)$ へ、無限遠点は $O$ へ移り、これらが直径の両端です。`], [`So the center is $(${fx((k * k) / (2 * d))},0)$ and the radius is $k^2/(2|d|) = ${fx(R)}$.`, `したがって中心は $(${fx((k * k) / (2 * d))},0)$、半径は $k^2/(2|d|) = ${fx(R)}$ です。`]],
          set: { k, phi: 0, d },
        };
      }
      const rho = r.pick([0.5, 1, 1.5, 2, 2.5]), D = (k * k) / (2 * rho);
      return {
        q: [`A circle of radius $${fx(rho)}$ passes through the center $O$ of the circle of inversion, whose radius is $${fx(k)}$. Its image is a line. How far is that line from $O$?`, `半径 $${fx(rho)}$ の円が、半径 $${fx(k)}$ の反転の円の中心 $O$ を通ります。その像は直線です。その直線は $O$ からどれだけ離れていますか。`],
        a: { type: 'num', v: D, show: fx(D) },
        hint: ['The point of the circle diametrically opposite $O$ is the farthest point; its image is the closest point of the line.', '円の上で $O$ の正反対にある点が最も遠い点で、その像が直線上で最も近い点です。'],
        sol: [[`The opposite point is at distance $2\\rho = ${fx(2 * rho)}$ from $O$.`, `正反対の点は $O$ から距離 $2\\rho = ${fx(2 * rho)}$ にあります。`], [`Its image is at distance $k^2/(2\\rho) = ${fx(k * k)}/${fx(2 * rho)} = ${fx(D)}$, and the line is perpendicular to that diameter there.`, `その像は距離 $k^2/(2\\rho) = ${fx(k * k)}/${fx(2 * rho)} = ${fx(D)}$ にあり、直線はそこでその直径に垂直です。`]],
        set: { k, ox: rho, oy: 0, rr: rho },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const nn = r.int(3, 12), s = Math.sin(Math.PI / nn), a = (1 - s) / (1 + s);
        return {
          q: [`A ring of $${nn}$ equal circles fits between two concentric circles, each circle touching both and its two neighbors. The outer circle has radius $1$. What is the radius of the inner one?`, `$${nn}$ 個の等しい円が二つの同心円の間に輪になって並び、それぞれが両方の同心円と両隣に接しています。外側の円の半径は $1$ です。内側の円の半径はいくつですか。`],
          a: { type: 'num', v: a, tol: 0.001 },
          hint: ['Each ring circle has radius $\\rho=(1-a)/2$ and its center is at distance $m=(1+a)/2$ from the middle; neighbors touch when $\\rho = m\\sin(\\pi/n)$.', '輪の円の半径は $\\rho=(1-a)/2$、中心は真ん中から距離 $m=(1+a)/2$ にあります。両隣が接する条件は $\\rho = m\\sin(\\pi/n)$ です。'],
          sol: [[`Neighboring centers are $2m\\sin(\\pi/${nn})$ apart, and that must equal $2\\rho$: $\\frac{1-a}{1+a} = \\sin\\frac{\\pi}{${nn}} \\approx ${n(s, 4)}$.`, `隣り合う中心の距離は $2m\\sin(\\pi/${nn})$ で、これが $2\\rho$ に等しいので $\\frac{1-a}{1+a} = \\sin\\frac{\\pi}{${nn}} \\approx ${n(s, 4)}$ です。`], [`So $a = \\frac{1-\\sin(\\pi/${nn})}{1+\\sin(\\pi/${nn})} \\approx ${n(a, 4)}$. Inverting this ring in a circle centered inside the inner circle gives every Steiner chain of $${nn}$ circles.`, `したがって $a = \\frac{1-\\sin(\\pi/${nn})}{1+\\sin(\\pi/${nn})} \\approx ${n(a, 4)}$ です。この輪を内側の円の内部に中心をもつ円で反転すると、$${nn}$ 個の円のシュタイナーの円鎖がすべて得られます。`]],
          set: { n: nn, e: 0, th: 0 },
        };
      }
      if (form === 1) {
        let nn, R, rr, t2, d2;
        do { nn = r.pick([4, 6]); R = r.pick([6, 8, 9, 10, 12]); rr = r.int(1, 3); t2 = nn === 4 ? 1 : 1 / 3; d2 = (R - rr) ** 2 - 4 * R * rr * t2; } while (d2 <= 0.5);
        return {
          q: [`Two circles of radii $R=${R}$ and $r=${rr}$, the small one inside the large one, carry a closed Steiner chain of $${nn}$ circles. How far apart are their centers?`, `半径 $R=${R}$ と $r=${rr}$ の二つの円があり、小さい円は大きい円の内部にあります。この間に $${nn}$ 個の円からなる閉じたシュタイナーの円鎖があります。二つの中心の距離はいくつですか。`],
          a: { type: 'num', v: Math.sqrt(d2), show: rootTeX(d2) },
          hint: ['Steiner\'s condition: $(R-r)^2 - d^2 = 4Rr\\tan^2(\\pi/n)$.', 'シュタイナーの条件 $(R-r)^2 - d^2 = 4Rr\\tan^2(\\pi/n)$ を使います。'],
          sol: [[`$\\tan^2(\\pi/${nn}) = ${fx(t2)}$, so $4Rr\\tan^2(\\pi/${nn}) = ${fx(4 * R * rr * t2)}$.`, `$\\tan^2(\\pi/${nn}) = ${fx(t2)}$ なので $4Rr\\tan^2(\\pi/${nn}) = ${fx(4 * R * rr * t2)}$ です。`], [`$d^2 = (R-r)^2 - ${fx(4 * R * rr * t2)} = ${(R - rr) ** 2} - ${fx(4 * R * rr * t2)} = ${fx(d2)}$, so $d = ${rootTeX(d2)}${apx(d2)}$.`, `$d^2 = (R-r)^2 - ${fx(4 * R * rr * t2)} = ${(R - rr) ** 2} - ${fx(4 * R * rr * t2)} = ${fx(d2)}$ なので $d = ${rootTeX(d2)}${apx(d2)}$ です。`], ['The ratio of $(R-r)^2-d^2$ to $4Rr$ is unchanged by inversion (it is the inversive distance of the two circles, less one, halved), which is why the condition does not depend on where the chain starts.', '量 $(R-r)^2-d^2$ と $4Rr$ の比は反転で変わりません。だから条件は鎖の始め方によりません。']],
        };
      }
      if (form === 2) {
        const k = r.pick([1, 2, 3]);
        let X, Y; do { X = [r.int(-3, 3), r.int(-3, 3)]; Y = [r.int(-3, 3), r.int(-3, 3)]; } while (dot(X, X) === 0 || dot(Y, Y) === 0 || (X[0] === Y[0] && X[1] === Y[1]));
        const pq2 = dot(sub(X, Y), sub(X, Y)), op2 = dot(X, X), oq2 = dot(Y, Y), v2 = (k ** 4 * pq2) / (op2 * oq2);
        return {
          q: [`Points $P${pt(X)}$ and $Q${pt(Y)}$ are inverted in the circle of radius $${k}$ about the origin. How far apart are their images $P'$ and $Q'$?`, `点 $P${pt(X)}$ と $Q${pt(Y)}$ を、原点を中心とする半径 $${k}$ の円に関して反転します。像 $P'$ と $Q'$ の距離はいくつですか。`],
          a: { type: 'num', v: Math.sqrt(v2), show: rootTeX(v2) },
          hint: ['Triangles $OPQ$ and $OQ\'P\'$ are similar, which gives $|P\'Q\'| = \\frac{k^2|PQ|}{|OP|\\,|OQ|}$.', '三角形 $OPQ$ と $OQ\'P\'$ は相似で、$|P\'Q\'| = \\frac{k^2|PQ|}{|OP|\\,|OQ|}$ が得られます。'],
          sol: [[`$|PQ| = ${rootTeX(pq2)}$, $|OP| = ${rootTeX(op2)}$, $|OQ| = ${rootTeX(oq2)}$.`, `$|PQ| = ${rootTeX(pq2)}$、$|OP| = ${rootTeX(op2)}$、$|OQ| = ${rootTeX(oq2)}$ です。`], [`So $|P'Q'| = \\frac{${k * k}\\cdot${rootTeX(pq2)}}{${rootTeX(op2)}\\cdot${rootTeX(oq2)}} = ${rootTeX(v2)}${apx(v2)}$. Applied to four points, this formula turns the triangle inequality for $P'$, $Q'$, $R'$ into Ptolemy's inequality.`, `したがって $|P'Q'| = \\frac{${k * k}\\cdot${rootTeX(pq2)}}{${rootTeX(op2)}\\cdot${rootTeX(oq2)}} = ${rootTeX(v2)}${apx(v2)}$ です。4 点に当てはめると、$P'$、$Q'$、$R'$ の三角不等式がトレミーの不等式になります。`]],
        };
      }
      const rho = r.pick([1, 1.5, 2]), del = r.pick([0, 0.25, 0.5, 0.75, 1, 1.25, 1.5].filter((x) => x < rho)), h = r.pick([1.5, 2]), d = h - del, th = Math.acos(del / rho) / DEG;
      return {
        q: [`The circle with center $(${fx(h)},0)$ and radius $${fx(rho)}$ crosses the line $x=${fx(d)}$. Both are inverted in the circle of radius $1.2$ about the origin. At what angle (in degrees, between $0^\\circ$ and $90^\\circ$) do the two images cross?`, `中心 $(${fx(h)},0)$、半径 $${fx(rho)}$ の円が直線 $x=${fx(d)}$ と交わります。両方を、原点を中心とする半径 $1.2$ の円に関して反転します。二つの像は何度で交わりますか（$0^\\circ$ から $90^\\circ$ の角で答えてください）。`],
        a: { type: 'num', v: th, tol: 0.5 },
        hint: ['Inversion preserves angles, so compute the angle between the original circle and line.', '反転は角を保つので、もとの円と直線のなす角を計算します。'],
        sol: [[`The angle between a line and a circle at a crossing is the angle between their normals. The line's normal is $(1,0)$ and the circle's normal at a crossing makes $\\cos\\theta = \\delta/\\rho$ with it, where $\\delta = ${fx(del)}$ is the distance from the center to the line.`, `交点での直線と円のなす角は、法線どうしのなす角です。直線の法線は $(1,0)$ で、交点での円の法線とのなす角は $\\cos\\theta = \\delta/\\rho$ を満たします。$\\delta = ${fx(del)}$ は中心から直線までの距離です。`], [`So $\\theta = \\arccos(${fx(del / rho)}) \\approx ${n(th, 2)}^\\circ$, and the images cross at the same angle, whatever the radius of inversion.`, `したがって $\\theta = \\arccos(${fx(del / rho)}) \\approx ${n(th, 2)}^\\circ$ で、反転の円の半径によらず、像も同じ角で交わります。`]],
        set: { k: 1.2, ox: h, oy: 0, rr: rho, phi: 0, d },
      };
    },
  ];

  /* ---------------- eg-reflections ---------------- */
  // a mirror is [normal angle in degrees, d]: the line x cos a + y sin a = d
  const refl = ([a, d], X) => { const nv = [Math.cos(a * DEG), Math.sin(a * DEG)], s = dot(X, nv) - d; return sub(X, mul(nv, 2 * s)); };
  const clean = (X) => X.map((x) => (Math.abs(x - Math.round(x * 1e6) / 1e6) < 1e-9 ? Math.round(x * 1e6) / 1e6 : x)).map((x) => (Object.is(x, -0) ? 0 : x));
  const lineTeX = (k, c) => [`x=${fx(c)}`, `y=${fx(c)}`, 'y=x', 'y=-x'][k];
  const lineAD = (k, c) => [[0, c], [90, c], [135, 0], [45, 0]][k];
  const par = (x) => (x < 0 ? `(${fx(x)})` : fx(x));
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const KINDS = [['the identity', '恒等変換'], ['a rotation', '回転'], ['a translation', '平行移動'], ['a reflection', '鏡映'], ['a glide reflection', '映進']];
  Q['eg-reflections'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 3), c = k < 2 ? r.int(-2, 2) : 0, X = [r.int(-3, 3), r.int(-3, 3)], Y = clean(refl(lineAD(k, c), X));
        return {
          q: [`Reflect the point $P${pt(X)}$ in the line $${lineTeX(k, c)}$.`, `点 $P${pt(X)}$ を直線 $${lineTeX(k, c)}$ に関して折り返してください。`],
          a: { type: 'tuple', v: Y, labels: ['$x$', '$y$'], tol: 0.01 },
          hint: ['The mirror is the perpendicular bisector of $PP\'$.', '鏡は $PP\'$ の垂直二等分線です。'],
          sol: [[k === 0 ? `Only $x$ changes: $x \\mapsto 2\\cdot${par(c)} - x$.` : k === 1 ? `Only $y$ changes: $y \\mapsto 2\\cdot${par(c)} - y$.` : k === 2 ? 'Reflection in $y=x$ swaps the coordinates: $(x,y)\\mapsto(y,x)$.' : 'Reflection in $y=-x$ swaps the coordinates and changes both signs: $(x,y)\\mapsto(-y,-x)$.', k === 0 ? `$x$ だけが変わり、$x \\mapsto 2\\cdot${par(c)} - x$ です。` : k === 1 ? `$y$ だけが変わり、$y \\mapsto 2\\cdot${par(c)} - y$ です。` : k === 2 ? '$y=x$ に関する鏡映は座標を入れ替えます：$(x,y)\\mapsto(y,x)$。' : '$y=-x$ に関する鏡映は座標を入れ替えて両方の符号を変えます：$(x,y)\\mapsto(-y,-x)$。'], [`So $P' = ${pt(Y)}$, and the midpoint of $PP'$ lies on the mirror.`, `したがって $P' = ${pt(Y)}$ で、$PP'$ の中点は鏡の上にあります。`]],
          set: { m: 1, a1: lineAD(k, c)[0], d1: lineAD(k, c)[1] },
        };
      }
      if (form === 1) {
        const al = r.pick([15, 20, 30, 40, 45, 60, 75, 90]);
        return {
          q: [`Two mirrors pass through the origin and the angle from the first to the second is $${al}^\\circ$. Reflecting in the first and then in the second is a rotation about the origin by what angle (in degrees, counterclockwise)?`, `二つの鏡が原点を通り、1 枚目から 2 枚目への角は $${al}^\\circ$ です。1 枚目、続いて 2 枚目で折り返すと、原点のまわりの何度の回転（反時計回り、度）になりますか。`],
          a: { type: 'num', v: 2 * al, tol: 0.01 },
          hint: ['Follow a point on the first mirror: the first reflection leaves it alone.', '1 枚目の鏡の上の点を追いかけます。1 回目の鏡映ではその点は動きません。'],
          sol: [['A point on the first mirror is fixed by the first reflection; the second reflection sends it to the line at angle $2\\alpha$ from the first mirror.', '1 枚目の鏡上の点は 1 回目の鏡映で動かず、2 回目の鏡映で 1 枚目の鏡から角 $2\\alpha$ の直線上へ移ります。'], [`The composite preserves orientation and fixes the origin, so it is the rotation by $2\\alpha = ${2 * al}^\\circ$.`, `合成は向きを保ち原点を動かさないので、$2\\alpha = ${2 * al}^\\circ$ の回転です。`]],
          set: { m: 2, a1: 0, d1: 0, a2: al, d2: 0 },
        };
      }
      const c1 = r.int(-3, 2), c2 = r.int(c1 + 1, 3);
      return {
        q: [`Reflect in the line $x=${c1}$ and then in the line $x=${c2}$. The result is a translation: how long is its vector?`, `直線 $x=${c1}$、続いて直線 $x=${c2}$ で折り返します。結果は平行移動です。その移動の長さはいくつですか。`],
        a: { type: 'int', v: 2 * (c2 - c1) },
        hint: ['Twice the distance between the mirrors.', '鏡の間の距離の 2 倍です。'],
        sol: [[`The mirrors are $\\delta = ${c2 - c1}$ apart. Any point moves by $2\\delta$ to the right: $x \\mapsto 2\\cdot${par(c1)} - x \\mapsto 2\\cdot${par(c2)} - (2\\cdot${par(c1)} - x) = x + ${2 * (c2 - c1)}$.`, `鏡の間の距離は $\\delta = ${c2 - c1}$ です。どの点も右へ $2\\delta$ 動きます：$x \\mapsto 2\\cdot${par(c1)} - x \\mapsto 2\\cdot${par(c2)} - (2\\cdot${par(c1)} - x) = x + ${2 * (c2 - c1)}$。`], [`So the translation has length $${2 * (c2 - c1)}$, perpendicular to the mirrors, from the first towards the second.`, `したがって平行移動の長さは $${2 * (c2 - c1)}$ で、向きは鏡に垂直、1 枚目から 2 枚目へ向かいます。`]],
        set: { m: 2, a1: 0, d1: c1, a2: 0, d2: c2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(-3, 2), b = r.pick([-3, -2, -1, 0, 1, 2, 3].filter((x) => x !== a)), X = [r.int(-3, 3), r.int(-2, 2)], Y = [X[0] + 2 * (b - a), X[1]];
        return {
          q: [`Reflect $P${pt(X)}$ in the line $x=${a}$, then reflect the result in $x=${b}$. Where does $P$ end up?`, `$P${pt(X)}$ を直線 $x=${a}$ で折り返し、その結果を $x=${b}$ で折り返します。$P$ はどこへ移りますか。`],
          a: { type: 'tuple', v: Y, labels: ['$x$', '$y$'], tol: 0.01 },
          hint: ['Two reflections in parallel mirrors make a translation by twice the gap, from the first mirror towards the second.', '平行な二つの鏡での折り返しは、1 枚目から 2 枚目の向きへ、間隔の 2 倍の平行移動です。'],
          sol: [[`The first reflection gives $(${2 * a - X[0]},${X[1]})$, the second $(${2 * b - (2 * a - X[0])},${X[1]})$.`, `1 回目で $(${2 * a - X[0]},${X[1]})$、2 回目で $(${2 * b - (2 * a - X[0])},${X[1]})$ になります。`], [`That is the translation by $2(b-a) = ${2 * (b - a)}$ along the $x$-axis, the same for every starting point.`, `これは $x$ 軸方向に $2(b-a) = ${2 * (b - a)}$ の平行移動で、どの点から始めても同じです。`]],
          set: { m: 2, a1: 0, d1: a, a2: 0, d2: b },
        };
      }
      if (form === 1) {
        const be = r.pick([30, 45, 60, 90, 120, 135]), X = [r.nz(-3, 3), r.int(-3, 3)], th = 2 * be * DEG;
        const Y = clean([Math.cos(th) * X[0] - Math.sin(th) * X[1], Math.sin(th) * X[0] + Math.cos(th) * X[1]]);
        return {
          q: [`Reflect $P${pt(X)}$ in the $x$-axis, then in the line through the origin at angle $${be}^\\circ$ to the $x$-axis. Where does $P$ end up?`, `$P${pt(X)}$ を $x$ 軸で折り返し、続いて原点を通り $x$ 軸と $${be}^\\circ$ の角をなす直線で折り返します。$P$ はどこへ移りますか。`],
          a: { type: 'tuple', v: Y, labels: ['$x$', '$y$'], tol: 0.01 },
          hint: ['The two reflections make the rotation about the origin by twice the angle between the mirrors.', '二つの鏡映の合成は、原点のまわりに鏡のなす角の 2 倍だけ回す回転です。'],
          sol: [[`The composite is the rotation by $2\\cdot${be}^\\circ = ${2 * be}^\\circ$ about the origin.`, `合成は原点のまわりの $2\\cdot${be}^\\circ = ${2 * be}^\\circ$ の回転です。`], [`Rotating $${pt(X)}$ by $${2 * be}^\\circ$: $(x\\cos\\theta - y\\sin\\theta,\\ x\\sin\\theta + y\\cos\\theta) = ${pt(Y.map((x) => Math.round(x * 1000) / 1000))}$.`, `$${pt(X)}$ を $${2 * be}^\\circ$ 回すと $(x\\cos\\theta - y\\sin\\theta,\\ x\\sin\\theta + y\\cos\\theta) = ${pt(Y.map((x) => Math.round(x * 1000) / 1000))}$ です。`]],
          set: { m: 2, a1: 90, d1: 0, a2: be + 90, d2: 0 },
        };
      }
      const t = r.int(0, 4), p = r.int(-2, 2), q = r.pick([-2, -1, 1, 2, 3].filter((x) => x !== p));
      const cases = [
        [[`$x=${p}$`, `$x=${p}$`], [[0, p], [0, p]], `\\sigma_{x=${p}}\\sigma_{x=${p}}`, ['the same mirror twice: the second reflection undoes the first', '同じ鏡で 2 回折り返すので、2 回目が 1 回目を打ち消します']],
        [[`$y=x$`, `$y=-x$`], [[135, 0], [45, 0]], '', ['two mirrors crossing at right angles at the origin: the rotation by $180^\\circ$, a half turn', '原点で直交する二つの鏡なので、$180^\\circ$ の回転、つまり半回転です']],
        [[`$x=${p}$`, `$x=${q}$`], [[0, p], [0, q]], '', [`two parallel mirrors $${Math.abs(q - p)}$ apart: the translation by $${2 * Math.abs(q - p)}$`, `間隔 $${Math.abs(q - p)}$ の平行な鏡なので、長さ $${2 * Math.abs(q - p)}$ の平行移動です`]],
        [[`$x=0$`, `$y=x$`, `$y=-x$`], [[0, 0], [135, 0], [45, 0]], '', ['three mirrors through one point: the first two make a rotation, which can be rewritten with its first mirror equal to the third, and the two copies cancel', '三つの鏡が 1 点を通ります。最初の二つの合成は回転で、これを 2 枚目が 3 枚目と一致するように書き直すと、重なった 2 枚が打ち消し合います']],
        [[`$y=${p}$`, `$x=0$`, `$x=${q}$`], [[90, p], [0, 0], [0, q]], '', [`a reflection in $y=${p}$ followed by a translation by $${2 * Math.abs(q)}$ along that mirror: a glide reflection`, `$y=${p}$ での鏡映のあとに、その鏡に沿った長さ $${2 * Math.abs(q)}$ の平行移動が続くので、映進です`]],
      ][t];
      const list = [cases[0].join(', then '), cases[0].join('、続いて ')];
      const set = { m: cases[1].length }; cases[1].forEach(([a, d], i) => { set[`a${i + 1}`] = a; set[`d${i + 1}`] = d; });
      return {
        q: [`What is the composite of the reflections in ${list[0]} (in that order)?`, `${list[1]}での鏡映を（この順に）合成すると何になりますか。`],
        a: { type: 'choice', opts: KINDS, v: t, fixed: true },
        hint: ['An even number of reflections preserves orientation (rotation, translation or identity); an odd number reverses it.', '偶数回の鏡映は向きを保ち（回転、平行移動、恒等変換）、奇数回は向きを反転します。'],
        sol: [[`There are ${cases[1].length} reflections, so the composite ${cases[1].length % 2 ? 'reverses' : 'preserves'} orientation.`, `鏡映は ${cases[1].length} 回なので、合成は向きを${cases[1].length % 2 ? '反転します' : '保ちます'}。`], [`Here we have ${cases[3][0]}.`, `ここでは、${cases[3][1]}。`]],
        set,
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const c = r.int(-2, 2), a = r.int(-3, 2), b = r.pick([-3, -2, -1, 0, 1, 2, 3].filter((x) => x !== a)), tt = 2 * (b - a);
        return {
          q: [`Reflect in $y=${c}$, then in $x=${a}$, then in $x=${b}$. The composite is a glide reflection along a horizontal axis $y=c$, moving points by $t$ in the $x$ direction. Find $t$ and $c$.`, `$y=${c}$、続いて $x=${a}$、さらに $x=${b}$ で折り返します。合成は水平な軸 $y=c$ に沿った映進で、点を $x$ 方向に $t$ だけ動かします。$t$ と $c$ を求めてください。`],
          a: { type: 'tuple', v: [tt, c], labels: ['$t$', '$c$'], tol: 0.01 },
          hint: ['Group the last two reflections: they are parallel, so they make a translation along the first mirror.', '後の二つの鏡映をまとめます。平行なので、1 枚目の鏡に沿った平行移動になります。'],
          sol: [[`Reflections in $x=${a}$ and $x=${b}$ compose to the translation by $2(${b}-${a}) = ${tt}$ along the $x$-axis.`.replace(/-(-)/g, '+'), `$x=${a}$ と $x=${b}$ での鏡映を合成すると、$x$ 軸方向に $2(${b}-${a}) = ${tt}$ の平行移動になります。`.replace(/-(-)/g, '+')], [`That translation is parallel to the first mirror $y=${c}$, so reflecting in $y=${c}$ and then translating by $${tt}$ along it is a glide reflection with axis $y=${c}$: $t=${tt}$, $c=${c}$.`, `この平行移動は 1 枚目の鏡 $y=${c}$ に平行なので、$y=${c}$ で折り返してからそれに沿って $${tt}$ だけ動かす映進で、軸は $y=${c}$ です。$t=${tt}$、$c=${c}$。`], ['A glide has no fixed points, yet its square is the translation by $2t$: the two flips cancel.', '映進は不動点をもちませんが、2 回繰り返すと $2t$ の平行移動になります。2 回の折り返しが打ち消し合うからです。']],
          set: { m: 3, a1: 90, d1: c, a2: 0, d2: a, a3: 0, d3: b },
        };
      }
      if (form === 1) {
        const Pp = [r.int(-3, 3), r.int(-3, 3)]; let Qq; do { Qq = [r.int(-3, 3), r.int(-3, 3)]; } while (Qq[0] === Pp[0] && Qq[1] === Pp[1]);
        const v = mul(sub(Qq, Pp), 2);
        return {
          q: [`Turn the plane by $180^\\circ$ about $P${pt(Pp)}$, then by $180^\\circ$ about $Q${pt(Qq)}$. The composite is a translation: find its vector.`, `平面を $P${pt(Pp)}$ のまわりに $180^\\circ$ 回し、続いて $Q${pt(Qq)}$ のまわりに $180^\\circ$ 回します。合成は平行移動です。そのベクトルを求めてください。`],
          a: { type: 'tuple', v, labels: ['$v_x$', '$v_y$'], tol: 0.01 },
          hint: ['Write each half turn as two reflections, choosing the mirror through $P$ and the mirror through $Q$ that are perpendicular to $PQ$ next to each other, so they meet in the middle; or just compute $X \\mapsto 2P - X \\mapsto 2Q - (2P - X)$.', '各半回転を二つの鏡映で書き、$PQ$ に垂直で $P$ を通る鏡と $Q$ を通る鏡が真ん中で隣り合うようにします。あるいは $X \\mapsto 2P - X \\mapsto 2Q - (2P - X)$ と計算します。'],
          sol: [['A half turn about $P$ is $X \\mapsto 2P - X$. Following it with the half turn about $Q$ gives $X \\mapsto 2Q - (2P - X) = X + 2(Q - P)$.', '$P$ のまわりの半回転は $X \\mapsto 2P - X$ です。続けて $Q$ のまわりの半回転を行うと $X \\mapsto 2Q - (2P - X) = X + 2(Q - P)$ です。'], [`So the vector is $2(Q-P) = ${pt(v)}$: two rotations whose angles add to $360^\\circ$ make a translation.`, `したがってベクトルは $2(Q-P) = ${pt(v)}$ です。角の和が $360^\\circ$ になる二つの回転の合成は平行移動になります。`]],
        };
      }
      if (form === 2) {
        const p = r.int(-2, 2), c = r.int(-2, 2);
        return {
          q: [`Reflect in the line $x=${p}$, then in the line $y=x${c ? (c > 0 ? '+' : '') + c : ''}$. The composite is a rotation. Find its center.`, `直線 $x=${p}$、続いて直線 $y=x${c ? (c > 0 ? '+' : '') + c : ''}$ で折り返します。合成は回転です。その中心を求めてください。`],
          a: { type: 'tuple', v: [p, p + c], labels: ['$x$', '$y$'], tol: 0.01 },
          hint: ['Both reflections fix the point where the mirrors cross, so the composite does too.', 'どちらの鏡映も鏡の交点を動かさないので、合成もそこを動かしません。'],
          sol: [[`The mirrors meet where $x=${p}$ and $y=${p}${c ? (c > 0 ? '+' : '') + c : ''}=${p + c}$, at $(${p},${p + c})$.`, `鏡は $x=${p}$、$y=${p}${c ? (c > 0 ? '+' : '') + c : ''}=${p + c}$、つまり $(${p},${p + c})$ で交わります。`], ['The angle from the vertical mirror to the second one is $-45^\\circ$ (or $135^\\circ$), so the rotation is by $-90^\\circ$: a clockwise quarter turn about that point.', '縦の鏡から 2 枚目の鏡への角は $-45^\\circ$（または $135^\\circ$）なので、回転角は $-90^\\circ$、つまりその点のまわりの時計回りの 4 分の 1 回転です。']],
        };
      }
      const t = r.int(0, 3), a = r.int(-3, 0), b = r.int(1, 3), c = r.int(-2, 2);
      const cases = [
        [[`x=${a}`, 'x=0', `x=${b}`], [[0, a], [0, 0], [0, b]], 0, [`three parallel mirrors: the first two make a translation by $${-2 * a}$, which equals the reflections in $x=${b - (0 - a)}$ then $x=${b}$, so the composite is the reflection in $x=${a + b}$`, `三つの鏡が平行です。最初の二つは長さ $${-2 * a}$ の平行移動で、これは $x=${b - (0 - a)}$、続いて $x=${b}$ での鏡映と同じなので、合成は $x=${a + b}$ での鏡映です`]],
        [['y=x', `y=${c}`, `x=${c}`], [[135, 0], [90, c], [0, c]], 0, [`three mirrors through the point $(${c},${c})$: the composite fixes it and reverses orientation, and an orientation-reversing isometry with a fixed point is a reflection`, `三つの鏡が点 $(${c},${c})$ を通ります。合成はこの点を動かさず向きを反転します。不動点をもち向きを反転する等長変換は鏡映です`]],
        [[`x=${a}`, `x=${b}`, `y=${c}`], [[0, a], [0, b], [90, c]], 1, [`a translation by $${2 * (b - a)}$ along the third mirror followed by the reflection in it: a glide reflection with no fixed point`, `3 枚目の鏡に沿った長さ $${2 * (b - a)}$ の平行移動のあとにその鏡での鏡映が続くので、不動点のない映進です`]],
        [[`x=${a}`, `x=${b}`, 'y=x'], [[0, a], [0, b], [135, 0]], 1, [`a translation by $${2 * (b - a)}$ along the $x$-axis and then a reflection in $y=x$; the translation is not perpendicular to that mirror, so a part of it survives along the axis: a glide reflection`, `$x$ 軸方向に長さ $${2 * (b - a)}$ の平行移動のあと $y=x$ での鏡映が続きます。平行移動は鏡に垂直ではないので、その一部が軸に沿って残り、映進になります`]],
      ][t];
      const set = { m: 3 }; cases[1].forEach(([aa, d], i) => { set[`a${i + 1}`] = aa; set[`d${i + 1}`] = d; });
      return {
        q: [`Is the composite of the reflections in $${cases[0][0]}$, $${cases[0][1]}$ and $${cases[0][2]}$ (in that order) a reflection or a glide reflection?`, `$${cases[0][0]}$、$${cases[0][1]}$、$${cases[0][2]}$ での鏡映を（この順に）合成したものは、鏡映ですか、映進ですか。`],
        a: { type: 'choice', opts: [['A reflection', '鏡映'], ['A glide reflection', '映進'], ['A rotation', '回転'], ['A translation', '平行移動']], v: cases[2], fixed: true },
        hint: ['Three reflections reverse orientation, so only a reflection or a glide is possible. Look for a fixed point, or group two of the mirrors.', '3 回の鏡映は向きを反転するので、鏡映か映進のどちらかです。不動点を探すか、二つの鏡をまとめます。'],
        sol: [['An odd number of reflections reverses orientation, which rules out rotations and translations.', '奇数回の鏡映は向きを反転するので、回転と平行移動はありえません。'], [`${cap(cases[3][0])}.`, `ここでは、${cases[3][1]}。`]],
        set,
      };
    },
  ];
})();
