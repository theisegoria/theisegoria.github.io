'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const pn = (x, p) => (p === Infinity ? Math.max(...x.map(Math.abs)) : x.reduce((s, t) => s + Math.abs(t) ** p, 0) ** (1 / p));
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const gamma = (z) => { if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z)); z -= 1; let a = LG[0]; const t = z + 7.5; for (let i = 1; i < 9; i++) a += LG[i] / (z + i); return Math.sqrt(2 * Math.PI) * t ** (z + 0.5) * Math.exp(-t) * a; };
  const pT = (p) => (p === Infinity ? '\\infty' : String(p));
  const vec = (x) => `(${x.join(', ')})`;
  const v3 = (k) => { if (k === 0) return Infinity; k = Math.abs(k); let c = 0; while (k % 3 === 0) { k /= 3; c++; } return c; };
  const igcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const r2 = (x) => Math.round(x * 100) / 100;

  /* ---------------- ms-balls ---------------- */
  Q['ms-balls'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = [r.nz(-6, 6), r.nz(-6, 6)], p = r.pick([1, Infinity]), v = pn(x, p);
        return {
          q: [`What is $\\lVert ${vec(x)}\\rVert_{${pT(p)}}$?`, `$\\lVert ${vec(x)}\\rVert_{${pT(p)}}$ はいくらですか。`],
          a: { type: 'int', v },
          hint: [p === 1 ? '$\\lVert x\\rVert_1$ adds the absolute values of the coordinates.' : '$\\lVert x\\rVert_\\infty$ is the largest absolute value of a coordinate.', p === 1 ? '$\\lVert x\\rVert_1$ は座標の絶対値の和です。' : '$\\lVert x\\rVert_\\infty$ は座標の絶対値の最大値です。'],
          sol: [[p === 1 ? `$|${x[0]}| + |${x[1]}| = ${Math.abs(x[0])} + ${Math.abs(x[1])} = ${v}$.` : `$\\max(|${x[0]}|, |${x[1]}|) = \\max(${Math.abs(x[0])}, ${Math.abs(x[1])}) = ${v}$.`, p === 1 ? `$|${x[0]}| + |${x[1]}| = ${Math.abs(x[0])} + ${Math.abs(x[1])} = ${v}$ です。` : `$\\max(|${x[0]}|, |${x[1]}|) = \\max(${Math.abs(x[0])}, ${Math.abs(x[1])}) = ${v}$ です。`], [p === 1 ? 'This is the distance a taxi drives on a square street grid.' : 'This is the number of moves a chess king needs to reach the point.', p === 1 ? 'これは碁盤の目の道を走るタクシーの距離です。' : 'これはチェスのキングがその点まで行くのに必要な手数です。']],
          ...(p === 1 ? { set: { p: 1 } } : {}),
        };
      }
      if (form === 1) {
        const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25]]), s1 = r.sign(), s2 = r.sign(), x = [s1 * a, s2 * b];
        return {
          q: [`What is the Euclidean norm $\\lVert ${vec(x)}\\rVert_2$?`, `ユークリッド・ノルム $\\lVert ${vec(x)}\\rVert_2$ はいくらですか。`],
          a: { type: 'int', v: c },
          hint: ['Square, add, take the square root.', '2 乗して足し、平方根をとります。'],
          sol: [[`$${a}^2 + ${b}^2 = ${a * a + b * b}$.`, `$${a}^2 + ${b}^2 = ${a * a + b * b}$ です。`], [`$\\sqrt{${a * a + b * b}} = ${c}$, the ordinary straight-line distance from the origin.`, `$\\sqrt{${a * a + b * b}} = ${c}$ で、原点からの普通の直線距離です。`]],
          set: { p: 2 },
        };
      }
      const p = r.pick([1, 2, 3, 4]), x = [r.int(2, 9) / 10, r.int(2, 9) / 10], v = pn(x, p), inside = v <= 1;
      return {
        q: [`Does the point $${vec(x)}$ lie in the closed unit ball of $\\ell^{${p}}$ in the plane?`, `点 $${vec(x)}$ は平面の $\\ell^{${p}}$ の閉単位球に入っていますか。`],
        a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: inside ? 0 : 1, fixed: true },
        hint: [`Compute $|x_1|^{${p}} + |x_2|^{${p}}$ and compare it with 1.`, `$|x_1|^{${p}} + |x_2|^{${p}}$ を計算し、1 と比べます。`],
        sol: [[`$${x[0]}^{${p}} + ${x[1]}^{${p}} = ${n(x[0] ** p + x[1] ** p, 4)}$, so $\\lVert x\\rVert_{${p}} = ${n(v, 4)}$.`, `$${x[0]}^{${p}} + ${x[1]}^{${p}} = ${n(x[0] ** p + x[1] ** p, 4)}$ なので、$\\lVert x\\rVert_{${p}} = ${n(v, 4)}$ です。`], [inside ? 'That is at most 1, so the point is in the ball.' : 'That exceeds 1, so the point is outside the ball, although it may lie inside the ball of a larger $p$.', inside ? '1 以下なので、点は球の中にあります。' : '1 を超えるので、点は球の外にあります。ただし、もっと大きい $p$ の球には入るかもしれません。']],
        set: { p, ax: x[0], ay: x[1] },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([3, 4]), x = [r.nz(-4, 4), r.nz(-4, 4)], v = pn(x, p);
        return {
          q: [`Compute $\\lVert ${vec(x)}\\rVert_{${p}}$ to three decimals.`, `$\\lVert ${vec(x)}\\rVert_{${p}}$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.0006 },
          hint: [`$\\lVert x\\rVert_p = (|x_1|^p + |x_2|^p)^{1/p}$.`, `$\\lVert x\\rVert_p = (|x_1|^p + |x_2|^p)^{1/p}$ です。`],
          sol: [[`$|${x[0]}|^{${p}} + |${x[1]}|^{${p}} = ${Math.abs(x[0]) ** p + Math.abs(x[1]) ** p}$.`, `$|${x[0]}|^{${p}} + |${x[1]}|^{${p}} = ${Math.abs(x[0]) ** p + Math.abs(x[1]) ** p}$ です。`], [`Its ${p === 3 ? 'cube' : 'fourth'} root is $${n(v, 3)}$, between $\\lVert x\\rVert_\\infty = ${Math.max(Math.abs(x[0]), Math.abs(x[1]))}$ and $\\lVert x\\rVert_2 = ${n(Math.hypot(x[0], x[1]), 3)}$, as the nesting of the balls predicts.`, `その ${p} 乗根は $${n(v, 3)}$ で、球の入れ子関係が示すとおり、$\\lVert x\\rVert_\\infty = ${Math.max(Math.abs(x[0]), Math.abs(x[1]))}$ と $\\lVert x\\rVert_2 = ${n(Math.hypot(x[0], x[1]), 3)}$ の間にあります。`]],
          set: { p },
        };
      }
      if (form === 1) {
        const x = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], y = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], dd = x.map((t, i) => t - y[i]);
        if (dd.every((t) => t === 0)) y[0] += 1, dd[0] -= 1;
        const p = r.pick([1, 2, Infinity]), v = pn(dd, p);
        return {
          q: [`In $\\mathbb R^3$, find $d_{${pT(p)}}(x, y) = \\lVert x - y\\rVert_{${pT(p)}}$ for $x = ${vec(x)}$ and $y = ${vec(y)}$.`, `$\\mathbb R^3$ で、$x = ${vec(x)}$、$y = ${vec(y)}$ に対する $d_{${pT(p)}}(x, y) = \\lVert x - y\\rVert_{${pT(p)}}$ を求めてください。`],
          a: p === 2 ? { type: 'num', v, show: `\\sqrt{${dd.reduce((s, t) => s + t * t, 0)}}` } : { type: 'int', v },
          hint: ['Subtract first, then take the norm of the difference.', 'まず差をとり、その差のノルムを求めます。'],
          sol: [[`$x - y = ${vec(dd)}$.`, `$x - y = ${vec(dd)}$ です。`], [p === 1 ? `The sum of absolute values is $${v}$.` : p === 2 ? `$\\sqrt{${dd.map((t) => `${t < 0 ? `(${t})` : t}^2`).join(' + ')}} = \\sqrt{${dd.reduce((s, t) => s + t * t, 0)}} = ${n(v, 4)}$.` : `The largest absolute coordinate is $${v}$.`, p === 1 ? `絶対値の和は $${v}$ です。` : p === 2 ? `$\\sqrt{${dd.map((t) => `${t < 0 ? `(${t})` : t}^2`).join(' + ')}} = \\sqrt{${dd.reduce((s, t) => s + t * t, 0)}} = ${n(v, 4)}$ です。` : `座標の絶対値の最大は $${v}$ です。`], ['A norm always gives a metric this way: $d(x, y) = \\lVert x - y\\rVert$.', 'ノルムからは、いつもこのように距離 $d(x, y) = \\lVert x - y\\rVert$ が得られます。']],
        };
      }
      const p = r.pick([0.5, 1, 2, 3, 4]), v = (2 * gamma(1 + 1 / p)) ** 2 / gamma(1 + 2 / p);
      return {
        q: [`The area of the unit ball of $\\ell^p$ in the plane is $\\dfrac{4\\,\\Gamma(1+1/p)^2}{\\Gamma(1+2/p)}$. Evaluate it for $p = ${p}$ to three decimals.`, `平面の $\\ell^p$ の単位球の面積は $\\dfrac{4\\,\\Gamma(1+1/p)^2}{\\Gamma(1+2/p)}$ です。$p = ${p}$ のときの値を小数第 3 位まで求めてください。`],
        a: { type: 'num', v, tol: 0.0006, ...(p === 2 ? { show: '\\pi' } : {}) },
        hint: ['$\\Gamma(1) = 1$, $\\Gamma(3/2) = \\sqrt\\pi/2$, $\\Gamma(n+1) = n!$.', '$\\Gamma(1) = 1$、$\\Gamma(3/2) = \\sqrt\\pi/2$、$\\Gamma(n+1) = n!$ です。'],
        sol: [[`$\\Gamma(1 + 1/${p}) = ${n(gamma(1 + 1 / p), 5)}$ and $\\Gamma(1 + 2/${p}) = ${n(gamma(1 + 2 / p), 5)}$.`, `$\\Gamma(1 + 1/${p}) = ${n(gamma(1 + 1 / p), 5)}$、$\\Gamma(1 + 2/${p}) = ${n(gamma(1 + 2 / p), 5)}$ です。`], [`The area is $4 \\times ${n(gamma(1 + 1 / p), 5)}^2 / ${n(gamma(1 + 2 / p), 5)} = ${n(v, 3)}$${p === 1 ? ', the diamond of side $\\sqrt2$' : p === 2 ? ', which is $\\pi$' : ''}.`, `面積は $4 \\times ${n(gamma(1 + 1 / p), 5)}^2 / ${n(gamma(1 + 2 / p), 5)} = ${n(v, 3)}$ です${p === 1 ? '（一辺 $\\sqrt2$ のひし形）' : p === 2 ? '（$\\pi$ に等しい）' : ''}。`], ['The area grows with $p$, from the diamond towards the square of area 4, because the balls are nested.', '球が入れ子になっているので、面積は $p$ とともに、ひし形から面積 4 の正方形へ向かって増えます。']],
        set: { p },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Let $a = (1, 0)$ and $b = (0, 1)$. Write $\\lVert a + b\\rVert_p$ as a function of $p > 0$; for which $p$ is it larger than $\\lVert a\\rVert_p + \\lVert b\\rVert_p = 2$?', '$a = (1, 0)$、$b = (0, 1)$ とします。$\\lVert a + b\\rVert_p$ を $p > 0$ の関数として書いてください。どの $p$ でそれが $\\lVert a\\rVert_p + \\lVert b\\rVert_p = 2$ より大きくなりますか。'],
        a: { type: 'expr', v: '2^(1/p)', vars: ['p'], dom: { p: [0.4, 4] }, lhs: ['$\\lVert a+b\\rVert_p =$', '$\\lVert a+b\\rVert_p =$'] },
        hint: ['$a + b = (1, 1)$.', '$a + b = (1, 1)$ です。'],
        sol: [['$\\lVert(1, 1)\\rVert_p = (1^p + 1^p)^{1/p} = 2^{1/p}$.', '$\\lVert(1, 1)\\rVert_p = (1^p + 1^p)^{1/p} = 2^{1/p}$ です。'], ['$2^{1/p} > 2$ exactly when $1/p > 1$, that is $p < 1$.', '$2^{1/p} > 2$ となるのは $1/p > 1$、つまり $p < 1$ のときだけです。'], ['So for $p < 1$ the triangle inequality fails and $\\lVert x - y\\rVert_p$ is not a metric; the non-convex ball shows the same failure.', 'したがって $p < 1$ では三角不等式が破れ、$\\lVert x - y\\rVert_p$ は距離関数になりません。凸でない球が同じ破れを示しています。']],
        set: { p: 0.5, ax: 1, ay: 0, bx: 0, by: 1 },
      };
      if (form === 1) {
        const d = r.pick([2, 3, 4, 5]);
        return {
          q: [`In $\\mathbb R^{${d}}$, the unit sphere of $\\ell^p$ meets the diagonal at $t(1, \\dots, 1)$. Write its Euclidean distance from the origin as a function of $p$.`, `$\\mathbb R^{${d}}$ で、$\\ell^p$ の単位球面は対角線と $t(1, \\dots, 1)$ で交わります。その点の原点からのユークリッド距離を $p$ の関数として書いてください。`],
          a: { type: 'expr', v: `${d}^(1/2-1/p)`, vars: ['p'], dom: { p: [0.6, 6] }, lhs: ['$r(p) =$', '$r(p) =$'] },
          hint: [`Solve $${d}\\,t^p = 1$, then the Euclidean length is $\\sqrt{${d}}\\,t$.`, `$${d}\\,t^p = 1$ を解きます。ユークリッドの長さは $\\sqrt{${d}}\\,t$ です。`],
          sol: [[`$\\lVert t(1, \\dots, 1)\\rVert_p = ${d}^{1/p} t = 1$ gives $t = ${d}^{-1/p}$.`, `$\\lVert t(1, \\dots, 1)\\rVert_p = ${d}^{1/p} t = 1$ から $t = ${d}^{-1/p}$ です。`], [`The Euclidean length is $\\sqrt{${d}}\\, t = ${d}^{1/2 - 1/p}$.`, `ユークリッドの長さは $\\sqrt{${d}}\\, t = ${d}^{1/2 - 1/p}$ です。`], [`It equals 1 at $p = 2$, rises towards $\\sqrt{${d}}$ (the corner of the cube) as $p \\to \\infty$, and falls below 1 for $p < 2$.`, `$p = 2$ で 1 に等しく、$p \\to \\infty$ で $\\sqrt{${d}}$（立方体の頂点）へ増え、$p < 2$ では 1 より小さくなります。`]],
          ...(d === 3 ? { set: { p: r.pick([1, 2, 4]) } } : {}),
        };
      }
      const d = r.int(2, 9), pair = r.int(0, 1);
      return {
        q: [pair ? `In $\\mathbb R^{${d}}$, what is the smallest constant $C$ with $\\lVert x\\rVert_1 \\le C\\lVert x\\rVert_2$ for every $x$?` : `In $\\mathbb R^{${d}}$, what is the smallest constant $C$ with $\\lVert x\\rVert_1 \\le C\\lVert x\\rVert_\\infty$ for every $x$?`, pair ? `$\\mathbb R^{${d}}$ で、すべての $x$ について $\\lVert x\\rVert_1 \\le C\\lVert x\\rVert_2$ となる最小の定数 $C$ はいくらですか。` : `$\\mathbb R^{${d}}$ で、すべての $x$ について $\\lVert x\\rVert_1 \\le C\\lVert x\\rVert_\\infty$ となる最小の定数 $C$ はいくらですか。`],
        a: pair ? { type: 'num', v: Math.sqrt(d), show: `\\sqrt{${d}}` } : { type: 'int', v: d },
        hint: [pair ? 'Use Cauchy–Schwarz on $\\sum 1\\cdot|x_i|$, and test the all-ones vector.' : 'Each $|x_i|$ is at most the largest one; test the all-ones vector.', pair ? '$\\sum 1\\cdot|x_i|$ にコーシー・シュワルツの不等式を使い、すべて 1 のベクトルで確かめます。' : '各 $|x_i|$ は最大値以下です。すべて 1 のベクトルで確かめます。'],
        sol: [[pair ? `$\\sum_i |x_i| \\le \\sqrt{${d}}\\,\\sqrt{\\sum_i x_i^2}$ by Cauchy–Schwarz, so $C = \\sqrt{${d}}$ works.` : `$\\sum_i |x_i| \\le ${d}\\max_i |x_i|$, so $C = ${d}$ works.`, pair ? `コーシー・シュワルツの不等式より $\\sum_i |x_i| \\le \\sqrt{${d}}\\,\\sqrt{\\sum_i x_i^2}$ なので、$C = \\sqrt{${d}}$ で成り立ちます。` : `$\\sum_i |x_i| \\le ${d}\\max_i |x_i|$ なので、$C = ${d}$ で成り立ちます。`], [`For $x = (1, \\dots, 1)$ equality holds, so no smaller $C$ will do.`, `$x = (1, \\dots, 1)$ で等号が成り立つので、これより小さい $C$ では成り立ちません。`], ['Constants like this make all norms on a finite-dimensional space equivalent: they have the same open sets and the same convergent sequences.', 'こうした定数があるので、有限次元空間のノルムはすべて同値で、開集合も収束する点列も同じです。']],
      };
    },
  ];

  /* ---------------- ms-contraction ---------------- */
  const steps = (q, d01, eps) => Math.ceil(Math.log((eps * (1 - q)) / d01) / Math.log(q));
  Q['ms-contraction'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.pick([0.5, 0.6, 0.75, 0.8, 0.9]), Dd = r.int(2, 12) / 2, th = r.int(10, 170);
        return {
          q: [`The map $f(x) = c + qR_\\theta(x - c)$ with $q = ${q}$ and $\\theta = ${th}^\\circ$ is applied to two points at distance $${Dd}$. How far apart are their images?`, `$q = ${q}$、$\\theta = ${th}^\\circ$ の写像 $f(x) = c + qR_\\theta(x - c)$ を、距離 $${Dd}$ の 2 点に施します。像どうしの距離はいくらですか。`],
          a: { type: 'num', v: q * Dd },
          hint: ['A rotation keeps distances; the factor $q$ scales them.', '回転は距離を保ち、倍率 $q$ が距離を伸縮します。'],
          sol: [[`$|f(x) - f(y)| = q\\,|R_\\theta(x - y)| = q\\,|x - y|$.`, `$|f(x) - f(y)| = q\\,|R_\\theta(x - y)| = q\\,|x - y|$ です。`], [`So the images are $${q} \\times ${Dd} = ${n(q * Dd, 4)}$ apart, whatever the angle: $f$ is a contraction with constant $${q}$.`, `したがって角度によらず、像の距離は $${q} \\times ${Dd} = ${n(q * Dd, 4)}$ で、$f$ は定数 $${q}$ の縮小写像です。`]],
          set: { map: 0, q, theta: th },
        };
      }
      if (form === 1) {
        const q = r.pick([0.5, 0.25, 0.75, 0.2, 0.4, 0.8]), b = r.nz(-6, 6), v = b / (1 - q);
        return {
          q: [`Find the fixed point of $f(x) = ${q}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ on $\\mathbb R$.`, `$\\mathbb R$ 上の $f(x) = ${q}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ の不動点を求めてください。`],
          a: { type: 'num', v },
          hint: ['Solve $x = f(x)$.', '$x = f(x)$ を解きます。'],
          sol: [[`$x = ${q}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ gives $(1 - ${q})x = ${b}$.`, `$x = ${q}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ から $(1 - ${q})x = ${b}$ です。`], [`$x^* = ${b}/${n(1 - q, 4)} = ${n(v, 4)}$. Since $|${q}| < 1$, every orbit converges to it.`, `$x^* = ${b}/${n(1 - q, 4)} = ${n(v, 4)}$ です。$|${q}| < 1$ なので、どの軌道もここへ収束します。`]],
        };
      }
      const k = r.pick([0.5, 0.3, 0.9]), opts = [[`$f(x) = ${k}x + 7$`, `$f(x) = ${k}x + 7$`], ['$f(x) = x + 1$', '$f(x) = x + 1$'], ['$f(x) = 2x - 3$', '$f(x) = 2x - 3$'], ['$f(x) = -x$', '$f(x) = -x$']];
      return {
        q: ['Which map of $\\mathbb R$ is a contraction?', '$\\mathbb R$ の写像のうち、縮小写像はどれですか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: ['A contraction must shrink every distance by one fixed factor $q < 1$.', '縮小写像は、すべての距離を一定の倍率 $q < 1$ で縮めなければなりません。'],
        sol: [[`For $f(x) = ax + b$, $|f(x) - f(y)| = |a|\\,|x - y|$, so it is a contraction exactly when $|a| < 1$.`, `$f(x) = ax + b$ では $|f(x) - f(y)| = |a|\\,|x - y|$ なので、縮小写像になるのは $|a| < 1$ のときだけです。`], [`Only $${k}x + 7$ qualifies. The translation $x + 1$ and the reflection $-x$ keep distances (the first has no fixed point at all), and $2x - 3$ doubles them.`, `条件を満たすのは $${k}x + 7$ だけです。平行移動 $x + 1$ と反転 $-x$ は距離を保ち（前者には不動点すらありません）、$2x - 3$ は距離を 2 倍にします。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.pick([0.5, 0.6, 0.7, 0.8, 0.9]), k = r.int(3, 12), d0 = r.int(1, 4), v = q ** k * d0;
        return {
          q: [`For the rotate-and-shrink map with $q = ${q}$, the start is at distance $d(x_0, x^*) = ${d0}$ from the fixed point. Find $d(x_{${k}}, x^*)$.`, `$q = ${q}$ の回転して縮める写像で、出発点と不動点の距離は $d(x_0, x^*) = ${d0}$ です。$d(x_{${k}}, x^*)$ を求めてください。`],
          a: { type: 'num', v },
          hint: ['Each step multiplies the distance to $x^*$ by exactly $q$, because $f(x^*) = x^*$.', '$f(x^*) = x^*$ なので、各ステップで $x^*$ までの距離はちょうど $q$ 倍になります。'],
          sol: [[`$d(x_{k+1}, x^*) = d(f(x_k), f(x^*)) = q\\, d(x_k, x^*)$.`, `$d(x_{k+1}, x^*) = d(f(x_k), f(x^*)) = q\\, d(x_k, x^*)$ です。`], [`So $d(x_{${k}}, x^*) = ${q}^{${k}} \\times ${d0} = ${n(v, 4)}$: the points on the right-hand plot fall on a straight line in the logarithmic scale.`, `したがって $d(x_{${k}}, x^*) = ${q}^{${k}} \\times ${d0} = ${n(v, 4)}$ で、右の図の点は対数目盛で直線に並びます。`]],
          set: { map: 0, q, n: Math.max(5, k) },
        };
      }
      if (form === 1) {
        const q = r.pick([0.5, 0.6, 0.75, 0.8, 0.9]), d01 = r.pick([0.5, 1, 2, 3]), e = r.int(3, 8), v = steps(q, d01, 10 ** -e);
        return {
          q: [`A contraction has constant $q = ${q}$ and its first step moves $d(x_0, x_1) = ${d01}$. How many steps $n$ does the estimate $d(x_n, x^*) \\le \\dfrac{q^n}{1 - q} d(x_0, x_1)$ need to guarantee an error at most $10^{-${e}}$?`, `縮小写像の定数は $q = ${q}$ で、最初のステップの移動は $d(x_0, x_1) = ${d01}$ です。評価 $d(x_n, x^*) \\le \\dfrac{q^n}{1 - q} d(x_0, x_1)$ で誤差 $10^{-${e}}$ 以下を保証するには、何ステップ $n$ が必要ですか。`],
          a: { type: 'int', v },
          hint: ['Solve $q^n \\le 10^{-k}(1 - q)/d(x_0, x_1)$ with logarithms; $\\log q < 0$ flips the inequality.', '$q^n \\le 10^{-k}(1 - q)/d(x_0, x_1)$ を対数で解きます。$\\log q < 0$ なので不等号の向きが変わります。'],
          sol: [[`We need $${q}^n \\le 10^{-${e}} \\times ${n(1 - q, 3)} / ${d01} = ${n((10 ** -e * (1 - q)) / d01, 3)}$.`, `$${q}^n \\le 10^{-${e}} \\times ${n(1 - q, 3)} / ${d01} = ${n((10 ** -e * (1 - q)) / d01, 3)}$ が必要です。`], [`$n \\ge \\ln(${n((10 ** -e * (1 - q)) / d01, 3)}) / \\ln ${q} = ${n(Math.log((10 ** -e * (1 - q)) / d01) / Math.log(q), 3)}$, so $n = ${v}$.`, `$n \\ge \\ln(${n((10 ** -e * (1 - q)) / d01, 3)}) / \\ln ${q} = ${n(Math.log((10 ** -e * (1 - q)) / d01) / Math.log(q), 3)}$ なので、$n = ${v}$ です。`], ['The count is known before the fixed point is: that is what makes the theorem a practical algorithm.', 'この回数は不動点を知る前に分かります。それがこの定理を実用的なアルゴリズムにしています。']],
        };
      }
      const q = r.pick([0.5, 0.25, 0.75]), b = r.nz(-4, 4), x0 = r.int(-5, 5), k = r.int(2, 4);
      let x = x0; for (let i = 0; i < k; i++) x = q * x + b;
      return {
        q: [`Iterate $f(x) = ${q}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ from $x_0 = ${x0}$. What is $x_{${k}}$?`, `$f(x) = ${q}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ を $x_0 = ${x0}$ から反復します。$x_{${k}}$ はいくらですか。`],
        a: { type: 'num', v: x },
        hint: ['Apply the map one step at a time.', '写像を 1 ステップずつ施します。'],
        sol: [[`The iterates are ${(() => { let y = x0; const out = [y]; for (let i = 0; i < k; i++) { y = q * y + b; out.push(n(y, 4)); } return out.map((t) => `$${t}$`).join(', '); })()}.`, `反復の値は ${(() => { let y = x0; const out = [y]; for (let i = 0; i < k; i++) { y = q * y + b; out.push(n(y, 4)); } return out.map((t) => `$${t}$`).join('、'); })()} です。`], [`They approach the fixed point $${n(b / (1 - q), 4)}$, the gap shrinking by the factor $${q}$ each time.`, `値は不動点 $${n(b / (1 - q), 4)}$ に近づき、差は毎回 $${q}$ 倍に縮みます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.pick([0.5, 0.25, 0.75, 0.2]), b = r.nz(-4, 4), x0 = r.int(-6, 6), xs = b / (1 - q), c0 = x0 - xs;
        return {
          q: [`For $f(x) = ${q}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ and $x_0 = ${x0}$, write $x_n$ as a function of $n$.`, `$f(x) = ${q}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$、$x_0 = ${x0}$ のとき、$x_n$ を $n$ の関数として書いてください。`],
          a: { type: 'expr', v: `${xs}+(${c0})*${q}^n`, vars: ['n'], dom: { n: [0, 8] }, lhs: ['$x_n =$', '$x_n =$'] },
          hint: ['Write $x_n = x^* + (x_n - x^*)$ and use $x_{n+1} - x^* = q(x_n - x^*)$.', '$x_n = x^* + (x_n - x^*)$ と書き、$x_{n+1} - x^* = q(x_n - x^*)$ を使います。'],
          sol: [[`The fixed point is $x^* = ${b}/(1 - ${q}) = ${n(xs, 4)}$.`, `不動点は $x^* = ${b}/(1 - ${q}) = ${n(xs, 4)}$ です。`], [`$x_n - x^* = ${q}^n (x_0 - x^*) = ${n(c0, 4)} \\cdot ${q}^n$.`, `$x_n - x^* = ${q}^n (x_0 - x^*) = ${n(c0, 4)} \\cdot ${q}^n$ です。`], [`So $x_n = ${n(xs, 4)} ${c0 < 0 ? '-' : '+'} ${n(Math.abs(c0), 4)} \\cdot ${q}^n$, a geometric approach to $x^*$.`, `したがって $x_n = ${n(xs, 4)} ${c0 < 0 ? '-' : '+'} ${n(Math.abs(c0), 4)} \\cdot ${q}^n$ で、$x^*$ へ幾何級数的に近づきます。`]],
        };
      }
      if (form === 1) {
        const q = r.int(30, 95) / 100, k = r.int(5, 20), d0 = r.int(1, 3), dn = q ** k * d0;
        return {
          q: [`A rotate-and-shrink map takes the start from distance $${d0}$ to distance $${n(dn, 5)}$ from its fixed point in $${k}$ steps. What is $q$? Two decimals.`, `回転して縮める写像で、不動点からの距離が $${k}$ ステップで $${d0}$ から $${n(dn, 5)}$ になりました。$q$ はいくらですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: q, tol: 0.006 },
          hint: ['$d_k = q^k d_0$; take the $k$-th root.', '$d_k = q^k d_0$ です。$k$ 乗根をとります。'],
          sol: [[`$q^{${k}} = ${n(dn, 5)} / ${d0} = ${n(dn / d0, 5)}$.`, `$q^{${k}} = ${n(dn, 5)} / ${d0} = ${n(dn / d0, 5)}$ です。`], [`$q = (${n(dn / d0, 5)})^{1/${k}} = ${n(q, 2)}$: on the logarithmic plot this is the slope of the line, $\\log_{10} q = ${n(Math.log10(q), 3)}$ per step.`, `$q = (${n(dn / d0, 5)})^{1/${k}} = ${n(q, 2)}$ です。対数目盛の図では、これは 1 ステップあたり $\\log_{10} q = ${n(Math.log10(q), 3)}$ の直線の傾きです。`]],
          set: { map: 0, q, n: Math.max(5, k) },
        };
      }
      const q = r.pick([0.5, 0.6, 0.8, 0.9]), last = r.int(1, 9) / 1000, v = (q / (1 - q)) * last;
      return {
        q: [`A contraction with $q = ${q}$ made a last step of length $d(x_{n-1}, x_n) = ${last}$. What is the best bound on $d(x_n, x^*)$ from $d(x_n, x^*) \\le \\dfrac{q}{1 - q}\\, d(x_{n-1}, x_n)$?`, `$q = ${q}$ の縮小写像で、最後のステップの長さは $d(x_{n-1}, x_n) = ${last}$ でした。$d(x_n, x^*) \\le \\dfrac{q}{1 - q}\\, d(x_{n-1}, x_n)$ から得られる $d(x_n, x^*)$ の上界はいくらですか。`],
        a: { type: 'num', v },
        hint: ['Sum the geometric series of all the remaining steps, each at most $q$ times the previous one.', '残りのすべてのステップの長さは、それぞれ直前の $q$ 倍以下なので、その等比級数を足します。'],
        sol: [[`The remaining steps are at most $q\\,d, q^2 d, \\dots$ with $d = ${last}$, and they add up to $\\frac{q}{1-q}d$.`, `残りのステップは $d = ${last}$ として高々 $q\\,d, q^2 d, \\dots$ で、その和は $\\frac{q}{1-q}d$ です。`], [`$\\frac{${q}}{${n(1 - q, 2)}} \\times ${last} = ${n(v, 5)}$. This stopping rule needs only the last step, not $x^*$.`, `$\\frac{${q}}{${n(1 - q, 2)}} \\times ${last} = ${n(v, 5)}$ です。この停止規則に必要なのは最後のステップだけで、$x^*$ は要りません。`]],
      };
    },
  ];

  /* ---------------- ms-completeness ---------------- */
  // continued-fraction convergents p/q of sqrt 2: p' = p + 2q, q' = p + q
  const conv = (k) => { let p = 1, q = 1; for (let i = 0; i < k; i++) [p, q] = [p + 2 * q, p + q]; return [p, q]; };
  Q['ms-completeness'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 4), m = r.pick([1, 2, 4, 5, 7, 8, 10, 11]), den = r.pick([1, 1, 2, 5, 7]), top = r.chance(0.5);
        const num = top ? m * 3 ** k : m, dd = top ? den : den * 3 ** k, g = igcd(num, dd), N0 = num / g, D0 = dd / g, v = 3 ** (v3(D0) - v3(N0));
        return {
          q: [`What is the 3-adic absolute value $\\left|${frac(N0, D0)}\\right|_3$?`, `3 進絶対値 $\\left|${frac(N0, D0)}\\right|_3$ はいくらですか。`],
          a: { type: 'num', v, show: v >= 1 ? String(v) : frac(1, 1 / v) },
          hint: ['$|x|_3 = 3^{-k}$ when $x = 3^k a/b$ with $a, b$ not divisible by 3.', '$a, b$ が 3 で割り切れないとき、$x = 3^k a/b$ なら $|x|_3 = 3^{-k}$ です。'],
          sol: [[`Count factors of 3: the numerator $${N0}$ has $${v3(N0)}$ and the denominator $${D0}$ has $${v3(D0)}$.`, `3 の因数を数えます。分子 $${N0}$ には $${v3(N0)}$ 個、分母 $${D0}$ には $${v3(D0)}$ 個あります。`], [`So $|x|_3 = 3^{${v3(D0) - v3(N0)}} = ${v >= 1 ? v : frac(1, 1 / v)}$: divisible by a high power of 3 means 3-adically small.`, `したがって $|x|_3 = 3^{${v3(D0) - v3(N0)}} = ${v >= 1 ? v : frac(1, 1 / v)}$ です。3 の高いべきで割り切れるほど、3 進的には小さくなります。`]],
        };
      }
      if (form === 1) {
        const a = r.int(1, 9), b = r.int(2, 9), c = r.int(2, 4), same = r.chance(0.5), x = [a * c, b * c], y = same ? [a, b] : [a + 1, b];
        const eq = x[0] * y[1] === y[0] * x[1];
        return {
          q: [`In the discrete metric on $\\mathbb Q$, what is $d\\left(\\tfrac{${x[0]}}{${x[1]}}, \\tfrac{${y[0]}}{${y[1]}}\\right)$?`, `$\\mathbb Q$ 上の離散距離で、$d\\left(\\tfrac{${x[0]}}{${x[1]}}, \\tfrac{${y[0]}}{${y[1]}}\\right)$ はいくらですか。`],
          a: { type: 'int', v: eq ? 0 : 1 },
          hint: ['The discrete metric is 0 for equal points and 1 otherwise.', '離散距離は、等しい点どうしなら 0、それ以外は 1 です。'],
          sol: [[`Cross-multiply: $${x[0]} \\times ${y[1]} = ${x[0] * y[1]}$ and $${y[0]} \\times ${x[1]} = ${y[0] * x[1]}$.`, `たすきがけをすると $${x[0]} \\times ${y[1]} = ${x[0] * y[1]}$、$${y[0]} \\times ${x[1]} = ${y[0] * x[1]}$ です。`], [eq ? 'They are the same rational number, so the distance is 0.' : 'They are different numbers, so the distance is 1, however close they are on the line.', eq ? '同じ有理数なので距離は 0 です。' : '異なる数なので、数直線上でどれほど近くても距離は 1 です。']],
        };
      }
      const m = r.int(0, 4), k = m + r.int(1, 3), [pk, qk] = conv(k), [pm, qm] = conv(m), num = Math.abs(pk * qm - pm * qk), den = qk * qm;
      return {
        q: [`The convergents of $\\sqrt2$ are $a_0 = 1$ and $a_{n+1} = \\frac{p_n + 2q_n}{p_n + q_n}$ for $a_n = \\frac{p_n}{q_n}$: $1, \\tfrac32, \\tfrac75, \\tfrac{17}{12}, \\dots$ Find $|a_{${k}} - a_{${m}}|$ as a fraction.`, `$\\sqrt2$ の近似分数は $a_0 = 1$、$a_n = \\frac{p_n}{q_n}$ に対して $a_{n+1} = \\frac{p_n + 2q_n}{p_n + q_n}$ で、$1, \\tfrac32, \\tfrac75, \\tfrac{17}{12}, \\dots$ と続きます。$|a_{${k}} - a_{${m}}|$ を分数で求めてください。`],
        a: { type: 'num', v: num / den, show: frac(num, den) },
        hint: ['Generate the terms up to the larger index, then subtract the fractions.', '大きい方の番号まで項を作り、分数を引きます。'],
        sol: [[`$a_{${k}} = ${frac(pk, qk)}$ and $a_{${m}} = ${frac(pm, qm)}$.`, `$a_{${k}} = ${frac(pk, qk)}$、$a_{${m}} = ${frac(pm, qm)}$ です。`], [`$|a_{${k}} - a_{${m}}| = \\frac{|${pk} \\cdot ${qm} - ${pm} \\cdot ${qk}|}{${qk} \\cdot ${qm}} = ${frac(num, den)}$${k === m + 1 ? `, exactly $1/(q_${m}q_${k})$ for neighbours` : ''}. The terms crowd together as the denominators grow.`, `$|a_{${k}} - a_{${m}}| = \\frac{|${pk} \\cdot ${qm} - ${pm} \\cdot ${qk}|}{${qk} \\cdot ${qm}} = ${frac(num, den)}$ です${k === m + 1 ? `（隣り合う項ではちょうど $1/(q_${m}q_${k})$）` : ''}。分母が大きくなるにつれて、項は寄り集まります。`]],
        set: { seq: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(2, 9), v = 3 ** -(k + 1);
        return {
          q: [`Let $a_n = 1 + 3 + 9 + \\cdots + 3^n$. Find $\\left|a_{${k}} - \\left(-\\tfrac12\\right)\\right|_3$.`, `$a_n = 1 + 3 + 9 + \\cdots + 3^n$ とします。$\\left|a_{${k}} - \\left(-\\tfrac12\\right)\\right|_3$ を求めてください。`],
          a: { type: 'num', v, show: `3^{-${k + 1}}` },
          hint: ['Sum the geometric series: $a_n = (3^{n+1} - 1)/2$.', '等比級数を足すと $a_n = (3^{n+1} - 1)/2$ です。'],
          sol: [[`$a_{${k}} + \\tfrac12 = \\tfrac{3^{${k + 1}} - 1}{2} + \\tfrac12 = \\tfrac{3^{${k + 1}}}{2}$.`, `$a_{${k}} + \\tfrac12 = \\tfrac{3^{${k + 1}} - 1}{2} + \\tfrac12 = \\tfrac{3^{${k + 1}}}{2}$ です。`], [`The 2 in the denominator is not divisible by 3, so the 3-adic size is $3^{-${k + 1}} = ${frac(1, 3 ** (k + 1))}$. It shrinks to 0: in $\\mathbb Q$ with the 3-adic metric, $a_n \\to -\\tfrac12$.`, `分母の 2 は 3 で割り切れないので、3 進の大きさは $3^{-${k + 1}} = ${frac(1, 3 ** (k + 1))}$ です。これは 0 に近づくので、3 進距離の $\\mathbb Q$ で $a_n \\to -\\tfrac12$ です。`]],
          set: { seq: 2 },
        };
      }
      if (form === 1) {
        const k = r.int(1, 4), half = r.chance(0.5), e = half ? -k - 0.5 : -k, eps = 10 ** e;
        let N = 0; const gap = (j) => { const [, q1] = conv(j), [, q2] = conv(j + 1); return 1 / (q1 * q2); }; while (gap(N) >= eps) N++;
        return {
          q: [`For the convergents $1, \\tfrac32, \\tfrac75, \\tfrac{17}{12}, \\tfrac{41}{29}, \\dots$ of $\\sqrt2$ in the usual metric, what is the smallest $N$ such that $|a_m - a_n| < 10^{${e}}$ for all $m, n \\ge N$?`, `$\\sqrt2$ の近似分数 $1, \\tfrac32, \\tfrac75, \\tfrac{17}{12}, \\tfrac{41}{29}, \\dots$ を通常の距離で考えます。すべての $m, n \\ge N$ について $|a_m - a_n| < 10^{${e}}$ となる最小の $N$ はいくらですか。`],
          a: { type: 'int', v: N },
          hint: ['The terms alternate around $\\sqrt2$ and every later term lies between $a_N$ and $a_{N+1}$, which differ by $1/(q_Nq_{N+1})$.', '項は $\\sqrt2$ の両側に交互に現れ、後の項はすべて $a_N$ と $a_{N+1}$ の間にあります。その差は $1/(q_Nq_{N+1})$ です。'],
          sol: [[`The widest gap in the tail from $a_N$ is $1/(q_Nq_{N+1})$, so we need $1/(q_Nq_{N+1}) < ${n(eps, 6)}$.`, `$a_N$ から先の尾部で最も大きい差は $1/(q_Nq_{N+1})$ なので、$1/(q_Nq_{N+1}) < ${n(eps, 6)}$ が必要です。`], [`$1/(q_{${N}}q_{${N + 1}}) = 1/(${conv(N)[1]} \\cdot ${conv(N + 1)[1]}) = ${n(gap(N), 3)}$${N > 0 ? ` but $1/(q_{${N - 1}}q_{${N}}) = ${n(gap(N - 1), 3)}$` : ''}, so $N = ${N}$, the corner the figure marks in gold.`, `$1/(q_{${N}}q_{${N + 1}}) = 1/(${conv(N)[1]} \\cdot ${conv(N + 1)[1]}) = ${n(gap(N), 3)}$${N > 0 ? ` ですが $1/(q_{${N - 1}}q_{${N}}) = ${n(gap(N - 1), 3)}$` : ''} なので $N = ${N}$ で、図が金色で示す角です。`]],
          set: { seq: 0, e, n: 16 },
        };
      }
      const a = r.int(-40, 40), d = r.pick([3, 6, 9, 12, 18, 27, 2, 4, 54, 81]) * r.sign(), b = a + d, v = 3 ** -v3(d);
      return {
        q: [`Find the 3-adic distance $|${a} - ${b < 0 ? `(${b})` : b}|_3$.`, `3 進距離 $|${a} - ${b < 0 ? `(${b})` : b}|_3$ を求めてください。`],
        a: { type: 'num', v, show: frac(1, 3 ** v3(d)) },
        hint: ['Compute the difference, then count its factors of 3.', '差を計算し、3 の因数を数えます。'],
        sol: [[`$${a} - ${b < 0 ? `(${b})` : b} = ${a - b}$, which is $3^{${v3(d)}}$ times a number prime to 3.`, `$${a} - ${b < 0 ? `(${b})` : b} = ${a - b}$ で、これは 3 と互いに素な数の $3^{${v3(d)}}$ 倍です。`], [`So the distance is $3^{-${v3(d)}} = ${frac(1, 3 ** v3(d))}$, however far apart the two integers are on the real line.`, `したがって距離は $3^{-${v3(d)}} = ${frac(1, 3 ** v3(d))}$ で、2 つの整数が実数直線上でどれほど離れていても変わりません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([1, 2, -1, -2, 4, -4]), j = r.int(1, 2), ratio = m * 3 ** j;
        return {
          q: [`In the 3-adic metric the partial sums of $\\sum_{k\\ge0} r^k$ with $r = ${ratio}$ converge. To which rational number?`, `3 進距離では、$r = ${ratio}$ のときの $\\sum_{k\\ge0} r^k$ の部分和が収束します。どの有理数に収束しますか。`],
          a: { type: 'num', v: 1 / (1 - ratio), show: frac(1, 1 - ratio) },
          hint: ['$\\sum_{k=0}^{n} r^k = \\dfrac{1 - r^{n+1}}{1 - r}$, and $|r^{n+1}|_3 \\to 0$.', '$\\sum_{k=0}^{n} r^k = \\dfrac{1 - r^{n+1}}{1 - r}$ で、$|r^{n+1}|_3 \\to 0$ です。'],
          sol: [[`$|r|_3 = 3^{-${j}} < 1$, so $|r^{n+1}|_3 = 3^{-${j}(n+1)} \\to 0$.`, `$|r|_3 = 3^{-${j}} < 1$ なので、$|r^{n+1}|_3 = 3^{-${j}(n+1)} \\to 0$ です。`], [`The partial sums differ from $\\tfrac{1}{1 - r}$ by $\\tfrac{r^{n+1}}{1 - r}$, which tends to 0, so the limit is $\\tfrac{1}{1 - (${ratio})} = ${frac(1, 1 - ratio)}$.`, `部分和と $\\tfrac{1}{1 - r}$ の差は $\\tfrac{r^{n+1}}{1 - r}$ で 0 に近づくので、極限は $\\tfrac{1}{1 - (${ratio})} = ${frac(1, 1 - ratio)}$ です。`], ['On the real line the same sums run off to infinity: convergence is a property of the metric.', '実数直線では同じ和が無限大へ発散します。収束は距離の性質です。']],
          ...(ratio === 3 ? { set: { seq: 2 } } : {}),
        };
      }
      if (form === 1) {
        const cases = [
          { s: ['$a_n = 3^n$', '$a_n = 3^n$'], m: ['3-adic', '3 進'], v: 0, why: ['$|3^m - 3^n|_3 = 3^{-\\min(m,n)} \\to 0$, so it is Cauchy, with limit 0.', '$|3^m - 3^n|_3 = 3^{-\\min(m,n)} \\to 0$ なのでコーシー列で、極限は 0 です。'] },
          { s: ['$a_n = 3^n$', '$a_n = 3^n$'], m: ['usual', '通常の'], v: 1, why: ['Consecutive terms differ by $2\\cdot3^n \\to \\infty$.', '隣り合う項の差は $2\\cdot3^n \\to \\infty$ です。'] },
          { s: ['$a_n = 1/n$', '$a_n = 1/n$'], m: ['discrete', '離散'], v: 1, why: ['The terms are all different, so every pair is at distance 1.', '項はすべて異なるので、どの組も距離 1 です。'] },
          { s: ['$a_n = 1/n$', '$a_n = 1/n$'], m: ['usual', '通常の'], v: 0, why: ['$|1/m - 1/n| < 1/N$ for $m, n \\ge N$, and the limit 0 is rational.', '$m, n \\ge N$ なら $|1/m - 1/n| < 1/N$ で、極限 0 は有理数です。'] },
          { s: ['$a_n = 1/3^n$', '$a_n = 1/3^n$'], m: ['3-adic', '3 進'], v: 1, why: ['$|3^{-n}|_3 = 3^n$ grows, and $|3^{-n-1} - 3^{-n}|_3 = 3^{n+1}$.', '$|3^{-n}|_3 = 3^n$ は増え、$|3^{-n-1} - 3^{-n}|_3 = 3^{n+1}$ です。'] },
          { s: ['$a_n = \\min(n, 5)$', '$a_n = \\min(n, 5)$'], m: ['discrete', '離散'], v: 0, why: ['From $n = 5$ on every term is 5, so all later distances are 0.', '$n = 5$ 以降の項はすべて 5 なので、その先の距離はすべて 0 です。'] },
        ];
        const c = r.pick(cases);
        return {
          q: [`Is ${c.s[0]} a Cauchy sequence in $\\mathbb Q$ with the ${c.m[0]} metric?`, `${c.s[1]} は、${c.m[1]}距離の $\\mathbb Q$ でコーシー列ですか。`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: c.v, fixed: true },
          hint: ['Ask whether $d(a_m, a_n)$ becomes small for all large $m$ and $n$ together.', '大きな $m$ と $n$ のすべての組について、$d(a_m, a_n)$ が小さくなるかを考えます。'],
          sol: [c.why, ['Being Cauchy depends on the metric: the same list of rationals can be Cauchy in one metric and not in another.', 'コーシー列かどうかは距離によります。同じ有理数の並びでも、ある距離ではコーシー列で、別の距離ではそうでないことがあります。']],
        };
      }
      const k = r.int(1, 3), v = Math.floor((4 * 10 ** k - 3) / 2) + 1;
      return {
        q: [`The Leibniz sums $a_n = 4\\sum_{k=0}^{n} \\frac{(-1)^k}{2k+1}$ satisfy $|a_n - \\pi| < \\frac{4}{2n+3}$. What is the smallest $n$ for which this bound guarantees $|a_n - \\pi| < 10^{-${k}}$?`, `ライプニッツの和 $a_n = 4\\sum_{k=0}^{n} \\frac{(-1)^k}{2k+1}$ は $|a_n - \\pi| < \\frac{4}{2n+3}$ を満たします。この上界で $|a_n - \\pi| < 10^{-${k}}$ が保証される最小の $n$ はいくらですか。`],
        a: { type: 'int', v },
        hint: ['Solve $\\frac{4}{2n+3} \\le 10^{-k}$ for $n$.', '$\\frac{4}{2n+3} \\le 10^{-k}$ を $n$ について解きます。'],
        sol: [[`$\\frac{4}{2n+3} \\le 10^{-${k}}$ means $2n + 3 \\ge ${4 * 10 ** k}$, so $n \\ge ${n((4 * 10 ** k - 3) / 2, 1)}$.`, `$\\frac{4}{2n+3} \\le 10^{-${k}}$ は $2n + 3 \\ge ${4 * 10 ** k}$ のことなので、$n \\ge ${n((4 * 10 ** k - 3) / 2, 1)}$ です。`], [`The smallest integer is $${v}$. Each extra decimal of $\\pi$ costs ten times as many terms, which is why the corner in the usual-metric square creeps in so slowly.`, `最小の整数は $${v}$ です。$\\pi$ の桁を 1 つ増やすごとに項は 10 倍必要になり、通常の距離の正方形で角がゆっくりとしか縮まないのはそのためです。`]],
        ...(k === 1 ? { set: { seq: 1, e: -1 } } : {}),
      };
    },
  ];
})();
