'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const PI = Math.PI, rad = (d) => (d * PI) / 180, deg = (x) => (x * 180) / PI;
  const mul = (z, w) => [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]];
  // a + bi in TeX, without 1i, +-, or zero parts
  const cx = (z, d = 4) => {
    const a = Number(z[0].toFixed(d)), b = Number(z[1].toFixed(d)), im = Math.abs(b) === 1 ? 'i' : `${n(Math.abs(b), d)}i`;
    if (b === 0) return n(a, d); if (a === 0) return (b < 0 ? '-' : '') + im; return `${n(a, d)} ${b < 0 ? '-' : '+'} ${im}`;
  };
  const par = (z) => `(${cx(z)})`, sg = (x) => (x < 0 ? `(${x})` : String(x));
  const LR = [['real part', '実部'], ['imaginary part', '虚部']];

  /* ---------------- 1. multiplying ---------------- */
  Q['cn-multiply'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const z = [r.nz(-4, 4), r.nz(-4, 4)], w = [r.nz(-4, 4), r.nz(-4, 4)], q = mul(z, w);
        return { q: [`Multiply $${par(z)}${par(w)}$.`, `$${par(z)}${par(w)}$ を計算してください。`], a: { type: 'tuple', v: q, labels: LR },
          hint: ['Multiply out the brackets and replace $i^2$ by $-1$.', '括弧を展開し、$i^2$ を $-1$ に置き換えます。'],
          sol: [[`The real part is $${sg(z[0])}\\cdot${sg(w[0])} - ${sg(z[1])}\\cdot${sg(w[1])} = ${q[0]}$.`, `実部は $${sg(z[0])}\\cdot${sg(w[0])} - ${sg(z[1])}\\cdot${sg(w[1])} = ${q[0]}$ です。`], [`The imaginary part is $${sg(z[0])}\\cdot${sg(w[1])} + ${sg(z[1])}\\cdot${sg(w[0])} = ${q[1]}$.`, `虚部は $${sg(z[0])}\\cdot${sg(w[1])} + ${sg(z[1])}\\cdot${sg(w[0])} = ${q[1]}$ です。`]],
          ...(Math.max(...z.map(Math.abs), ...w.map(Math.abs)) <= 2 ? { set: { a: z[0], b: z[1], c: w[0], d: w[1] } } : {}) };
      }
      if (form === 1) {
        const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [20, 21, 29]]), z = r.chance(0.5) ? [a * r.sign(), b * r.sign()] : [b * r.sign(), a * r.sign()];
        return { q: [`What is the length $|${cx(z)}|$?`, `長さ $|${cx(z)}|$ はいくつですか。`], a: { type: 'int', v: c }, hint: ['Pythagoras, with the two parts as the short sides.', '実部と虚部を 2 辺とする直角三角形に、三平方の定理を使います。'],
          sol: [[`$|z|^2 = ${z[0] ** 2} + ${z[1] ** 2} = ${c * c}$, so $|z| = ${c}$.`, `$|z|^2 = ${z[0] ** 2} + ${z[1] ** 2} = ${c * c}$ なので、$|z| = ${c}$ です。`], ['The signs of the two parts do not matter for the length, only for the direction.', '実部と虚部の符号は長さには関係せず、向きだけを変えます。']] };
      }
      const k = r.int(5, 60), v = [[1, 0], [0, 1], [-1, 0], [0, -1]], tx = ['1', 'i', '-1', '-i'], m = k % 4;
      return { q: [`What is $i^{${k}}$?`, `$i^{${k}}$ はどれですか。`], a: { type: 'choice', opts: tx.map((s) => [`$${s}$`, `$${s}$`]), v: m, fixed: true }, hint: ['Four quarter turns bring you back.', '4 分の 1 回転を 4 回行うと元に戻ります。'],
        sol: [[`$${k} = 4\\cdot${(k - m) / 4} + ${m}$, and $i^4 = 1$, so only $${m}$ quarter turns are left over.`, `$${k} = 4\\cdot${(k - m) / 4} + ${m}$ で $i^4 = 1$ なので、残るのは 4 分の 1 回転 $${m}$ 回分です。`], [`So $i^{${k}} = i^{${m}} = ${tx[m]}$.`, `したがって $i^{${k}} = i^{${m}} = ${tx[m]}$ です。`]], set: { a: v[m][0], b: v[m][1] } };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = [r.nz(-3, 3), r.nz(-3, 3)], w = [r.nz(-3, 3), r.nz(-3, 3)], z = mul(q, w), m = w[0] ** 2 + w[1] ** 2, t = mul(z, [w[0], -w[1]]);
        return { q: [`Divide: $\\dfrac{${cx(z)}}{${cx(w)}}$.`, `割り算をしてください：$\\dfrac{${cx(z)}}{${cx(w)}}$`], a: { type: 'tuple', v: q, labels: LR },
          hint: [`Multiply above and below by the mirror image $${cx([w[0], -w[1]])}$.`, `分母と分子に共役 $${cx([w[0], -w[1]])}$ を掛けます。`],
          sol: [[`Below: $${par(w)}${par([w[0], -w[1]])} = ${w[0] ** 2} + ${w[1] ** 2} = ${m}$.`, `分母は $${par(w)}${par([w[0], -w[1]])} = ${w[0] ** 2} + ${w[1] ** 2} = ${m}$ です。`], [`Above: $${z[1] === 0 ? cx(z) + '\\,' : par(z)}${par([w[0], -w[1]])} = ${cx(t)}$.`, `分子は $${z[1] === 0 ? cx(z) + '\\,' : par(z)}${par([w[0], -w[1]])} = ${cx(t)}$ です。`], [`Dividing both parts by $${m}$ gives $${cx(q)}$.`, `実部と虚部をそれぞれ $${m}$ で割ると $${cx(q)}$ です。`]] };
      }
      if (form === 1) {
        const A = r.step(-170, 170, 10), B = r.step(-170, 170, 10), R1 = r.pick([1, 1.5, 2, 3]), R2 = r.pick([0.5, 1, 2, 4]); let s = A + B; if (s > 180) s -= 360; if (s <= -180) s += 360;
        return { q: [`$z$ has length $${R1}$ and angle $${A}^\\circ$; $w$ has length $${R2}$ and angle $${B}^\\circ$. Give the length and the angle of $zw$, with the angle between $-180^\\circ$ and $180^\\circ$.`, `$z$ は長さ $${R1}$、角 $${A}^\\circ$、$w$ は長さ $${R2}$、角 $${B}^\\circ$ です。$zw$ の長さと角を求めてください。角は $-180^\\circ$ から $180^\\circ$ の間で答えてください。`],
          a: { type: 'tuple', v: [R1 * R2, s], labels: [['length', '長さ'], ['angle in degrees', '角（度）']] }, hint: ['Lengths multiply, angles add. Take away a full turn if the sum is too large.', '長さは掛け、角は足します。和が大きすぎれば 1 回転分を引きます。'],
          sol: [[`The length is $${R1}\\cdot${R2} = ${n(R1 * R2)}$.`, `長さは $${R1}\\cdot${R2} = ${n(R1 * R2)}$ です。`], [`The angles add to $${A + B}^\\circ$${s === A + B ? '' : `, which is the same direction as $${s}^\\circ$`}.`, `角の和は $${A + B}^\\circ$${s === A + B ? '' : `で、$${s}^\\circ$ と同じ向き`}です。`]] };
      }
      const z = [r.nz(-3, 3), r.nz(-3, 3)], k = r.pick([2, 3]), c = r.pick([[90, [0, k]], [-90, [0, -k]], [180, [-k, 0]]]), v = mul(z, c[1]);
      return { q: [`The arrow from $0$ to $${cx(z)}$ is turned by $${c[0]}^\\circ$ and made ${k === 2 ? 'twice' : 'three times'} as long. Where does its tip end up?`, `$0$ から $${cx(z)}$ への矢印を $${c[0]}^\\circ$ 回し、長さを $${k}$ 倍にしました。矢印の先はどこに来ますか。`], a: { type: 'tuple', v, labels: LR },
        hint: ['Find the one number that turns and stretches like this, then multiply.', 'この回転と拡大を行う 1 つの数を見つけて、掛けます。'],
        sol: [[`Turning by $${c[0]}^\\circ$ and stretching by $${k}$ is multiplying by $${cx(c[1])}$.`, `$${c[0]}^\\circ$ 回して $${k}$ 倍にすることは、$${cx(c[1])}$ を掛けることと同じです。`], [`$${cx(c[1])}\\cdot${par(z)} = ${cx(v)}$.`, `$${cx(c[1])}\\cdot${par(z)} = ${cx(v)}$ です。`]], ...(k === 2 && Math.max(Math.abs(z[0]), Math.abs(z[1])) <= 2 ? { set: { a: c[1][0], b: c[1][1], c: z[0], d: z[1] } } : {}) };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = [r.int(-3, 3), r.int(-3, 3)], d = r.pick([[2, 0], [0, 2], [4, 0], [2, 2], [4, 2], [-2, 4]]), q = [p[0] + d[0], p[1] + d[1]], w = [0.5, Math.sqrt(3) / 2], t = mul(d, w), v = [p[0] + t[0], p[1] + t[1]];
        return { q: [`Two corners of an equilateral triangle are $A = ${cx(p)}$ and $B = ${cx(q)}$. The third corner $C$ lies to the left of the line from $A$ to $B$. Where is it? (three decimals)`, `正三角形の 2 つの頂点は $A = ${cx(p)}$ と $B = ${cx(q)}$ です。3 つ目の頂点 $C$ は、$A$ から $B$ へ向かって左側にあります。どこにありますか（小数第 3 位まで）。`],
          a: { type: 'tuple', v, labels: LR, tol: 0.002 }, hint: ['Turn the arrow from $A$ to $B$ by $60^\\circ$ about $A$.', '$A$ から $B$ への矢印を、$A$ のまわりに $60^\\circ$ 回します。'],
          sol: [[`The arrow from $A$ to $B$ is $${cx(d)}$.`, `$A$ から $B$ への矢印は $${cx(d)}$ です。`], [`Turning by $60^\\circ$ is multiplying by $\\tfrac12 + \\tfrac{\\sqrt3}2 i$, which gives $${cx(t, 3)}$.`, `$60^\\circ$ 回すことは $\\tfrac12 + \\tfrac{\\sqrt3}2 i$ を掛けることで、$${cx(t, 3)}$ となります。`], [`Add it to $A$: $C = ${cx(v, 3)}$.`, `これを $A$ に足して、$C = ${cx(v, 3)}$ です。`]] };
      }
      if (form === 1) {
        const [a, b, c, d] = r.pick([[2, 1, 3, 1], [2, 1, 3, 2], [4, 1, 3, 2], [5, 2, 3, 1], [4, 1, 5, 2], [6, 1, 2, 1], [5, 4, 2, 1]]), N = (a * a + b * b) * (c * c + d * d), x = Math.abs(a * c - b * d), y = a * d + b * c;
        return { q: [`$${a * a + b * b} = ${a}^2 + ${b}^2$ and $${c * c + d * d} = ${c}^2 + ${d}^2$. Multiply $${par([a, b])}${par([c, d])}$ to write $${N}$ as a sum of two squares. Give the larger of the two whole numbers that are squared.`, `$${a * a + b * b} = ${a}^2 + ${b}^2$、$${c * c + d * d} = ${c}^2 + ${d}^2$ です。$${par([a, b])}${par([c, d])}$ を計算して、$${N}$ を 2 つの平方数の和で表してください。2 乗される 2 つの整数のうち、大きいほうを答えてください。`],
          a: { type: 'int', v: Math.max(x, y) }, hint: ['Lengths multiply, so $|zw|^2 = |z|^2|w|^2$.', '長さは掛け算になるので $|zw|^2 = |z|^2|w|^2$ です。'],
          sol: [[`$${par([a, b])}${par([c, d])} = ${cx([a * c - b * d, y])}$.`, `$${par([a, b])}${par([c, d])} = ${cx([a * c - b * d, y])}$ です。`], [`Its length squared is the product of the two lengths squared: $${x}^2 + ${y}^2 = ${a * a + b * b}\\cdot${c * c + d * d} = ${N}$.`, `長さの 2 乗は 2 つの長さの 2 乗の積なので、$${x}^2 + ${y}^2 = ${a * a + b * b}\\cdot${c * c + d * d} = ${N}$ です。`], [`The larger one is $${Math.max(x, y)}$. So a product of two sums of two squares is again a sum of two squares.`, `大きいほうは $${Math.max(x, y)}$ です。2 つの平方数の和どうしを掛けると、いつもまた 2 つの平方数の和になります。`]] };
      }
      const [p, q2] = r.pick([[[2, 1], [3, 1]], [[3, 2], [5, 1]], [[4, 3], [7, 1]], [[1, 2], [1, 3]], [[3, 1], [1, 3]], [[2, 1], [1, 2]], [[3, 5], [5, 3]], [[4, 1], [5, 3]], [[2, 3], [1, 5]]]), w = mul(p, q2), v = deg(Math.atan2(w[1], w[0])), g = P.util.gcd(w[0], w[1]);
      return { q: [`What is $\\arctan ${frac(p[1], p[0])} + \\arctan ${frac(q2[1], q2[0])}$, in degrees? Use one multiplication and no calculator.`, `$\\arctan ${frac(p[1], p[0])} + \\arctan ${frac(q2[1], q2[0])}$ は何度ですか。電卓を使わず、掛け算 1 回で求めてください。`], a: { type: 'num', v, tol: 0.06, unit: ['°', '°'] },
        hint: [`The number $${cx(p)}$ has the first angle and $${cx(q2)}$ the second.`, `$${cx(p)}$ の角が 1 つ目の角、$${cx(q2)}$ の角が 2 つ目の角です。`],
        sol: [[`The product $${par(p)}${par(q2)} = ${cx(w)}$ has the sum of the two angles.`, `積 $${par(p)}${par(q2)} = ${cx(w)}$ の角は、2 つの角の和です。`], [`It points the same way as $${cx([w[0] / g, w[1] / g])}$, so the angle is $${n(v, 2)}^\\circ$ exactly.`, `これは $${cx([w[0] / g, w[1] / g])}$ と同じ向きなので、角はちょうど $${n(v, 2)}^\\circ$ です。`]] };
    },
  ];

  /* ---------------- 2. Euler's formula ---------------- */
  const SPEC = [[30, '\\pi/6', '\\tfrac{\\sqrt3}2', '\\tfrac12'], [45, '\\pi/4', '\\tfrac{\\sqrt2}2', '\\tfrac{\\sqrt2}2'], [60, '\\pi/3', '\\tfrac12', '\\tfrac{\\sqrt3}2'], [90, '\\pi/2', '0', '1'], [120, '2\\pi/3', '-\\tfrac12', '\\tfrac{\\sqrt3}2'], [135, '3\\pi/4', '-\\tfrac{\\sqrt2}2', '\\tfrac{\\sqrt2}2'], [180, '\\pi', '-1', '0'], [210, '7\\pi/6', '-\\tfrac{\\sqrt3}2', '-\\tfrac12'], [270, '3\\pi/2', '0', '-1'], [300, '5\\pi/3', '\\tfrac12', '-\\tfrac{\\sqrt3}2']];
  Q['cn-euler'] = [
    (r) => {
      if (r.chance(0.6)) {
        const [d, t, c, s] = r.pick(SPEC), v = [Math.cos(rad(d)), Math.sin(rad(d))].map((x) => (Math.abs(x) < 1e-12 ? 0 : x)), m = r.pick([1, 1, 2, 3]);
        return { q: [`Write $${m === 1 ? '' : m}e^{i${t.includes('/') || t !== '\\pi' ? '\\,' : ''}${t}}$ as $a + bi$.`, `$${m === 1 ? '' : m}e^{i\\,${t}}$ を $a + bi$ の形に書いてください。`], a: { type: 'tuple', v: v.map((x) => m * x), labels: ['$a$', '$b$'], tol: 0.006 },
          hint: ['Go round the unit circle by this angle and read off the two coordinates.', '単位円をこの角だけ進み、2 つの座標を読みます。'], sol: [[`The angle is $${t} = ${d}^\\circ$.`, `角は $${t} = ${d}^\\circ$ です。`], [`$\\cos ${d}^\\circ = ${c}$ and $\\sin ${d}^\\circ = ${s}$${m === 1 ? '' : `, each taken $${m}$ times`}.`, `$\\cos ${d}^\\circ = ${c}$、$\\sin ${d}^\\circ = ${s}$ です${m === 1 ? '' : `。それぞれ $${m}$ 倍します`}。`]], set: { t: Number(rad(d).toFixed(2)), s: 0 } };
      }
      const z = [r.nz(-5, 5), r.nz(-5, 5)], v = [Math.hypot(...z), deg(Math.atan2(z[1], z[0]))];
      return { q: [`Write $${cx(z)}$ as $R\\,e^{i\\theta}$. Give $R$ and $\\theta$ in degrees between $-180$ and $180$, to one decimal or better.`, `$${cx(z)}$ を $R\\,e^{i\\theta}$ の形に書きます。$R$ と、$-180$ から $180$ の間の $\\theta$（度）を、小数第 1 位以上まで求めてください。`], a: { type: 'tuple', v, labels: ['$R$', ['$\\theta$ in degrees', '$\\theta$（度）']], tol: 0.06 },
        hint: ['Pythagoras for $R$. For the angle, look first at which quarter of the plane the point is in.', '$R$ は三平方の定理で求めます。角は、まず点が平面のどの 4 分の 1 にあるかを見ます。'],
        sol: [[`$R = \\sqrt{${z[0] ** 2} + ${z[1] ** 2}} = ${n(v[0], 3)}$.`, `$R = \\sqrt{${z[0] ** 2} + ${z[1] ** 2}} = ${n(v[0], 3)}$ です。`], [`The point lies ${z[0] > 0 ? 'to the right' : 'to the left'} and ${z[1] > 0 ? 'above' : 'below'}, so $\\theta = ${n(v[1], 1)}^\\circ$.`, `点は${z[0] > 0 ? '右' : '左'}${z[1] > 0 ? '上' : '下'}にあるので、$\\theta = ${n(v[1], 1)}^\\circ$ です。`]] };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [z, R2, d, tx] = r.pick([[[1, 1], 2, 45, '\\sqrt2'], [[1, -1], 2, -45, '\\sqrt2'], [[-1, 1], 2, 135, '\\sqrt2'], [[1, Math.sqrt(3)], 4, 60, '2'], [[Math.sqrt(3), 1], 4, 30, '2'], [[Math.sqrt(3), -1], 4, -30, '2']]), k = r.pick([4, 6, 8, 10, 12]), R = R2 ** (k / 2), a = ((((d * k) % 360) + 540) % 360) - 180, v = [R * Math.cos(rad(a)), R * Math.sin(rad(a))].map((x) => (Math.abs(x) < 1e-6 ? 0 : x));
        const nm = Number.isInteger(z[0]) && Number.isInteger(z[1]) ? cx(z) : Number.isInteger(z[0]) ? '1 + \\sqrt3\\,i' : `\\sqrt3 ${z[1] < 0 ? '-' : '+'} i`;
        return { q: [`Work out $(${nm})^{${k}}$.`, `$(${nm})^{${k}}$ を計算してください。`], a: { type: 'tuple', v, labels: LR, rel: 0.003 }, hint: ['Write it as $R\\,e^{i\\theta}$ first. The power multiplies the angle.', 'まず $R\\,e^{i\\theta}$ の形に書きます。累乗すると角はその回数倍になります。'],
          sol: [[`$${nm}$ has length $${tx}$ and angle $${d}^\\circ$.`, `$${nm}$ の長さは $${tx}$、角は $${d}^\\circ$ です。`], [`So the power has length $${n(R)}$ and angle $${d * k}^\\circ$, the same direction as $${a}^\\circ$.`, `累乗の長さは $${n(R)}$、角は $${d * k}^\\circ$ で、$${a}^\\circ$ と同じ向きです。`], [`That is $${cx(v, 3)}$. Multiplying out ${k} brackets would have taken much longer.`, `したがって $${cx(v, 3)}$ です。${k} 個の括弧を展開するよりずっと早く求まります。`]] };
      }
      if (form === 1) {
        const [A, B, R] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10], [8, 15, 17], [1, 1, Math.SQRT2], [2, 1, Math.sqrt(5)]]), ph = deg(Math.atan2(B, A));
        return { q: [`The sum $${A === 1 ? '' : A}\\cos t + ${B === 1 ? '' : B}\\sin t$ is one single wave $R\\cos(t - \\varphi)$. Find $R$ and $\\varphi$ in degrees.`, `$${A === 1 ? '' : A}\\cos t + ${B === 1 ? '' : B}\\sin t$ は 1 つの波 $R\\cos(t - \\varphi)$ です。$R$ と $\\varphi$（度）を求めてください。`], a: { type: 'tuple', v: [R, ph], labels: ['$R$', ['$\\varphi$ in degrees', '$\\varphi$（度）']], tol: 0.06 },
          hint: [`It is the real part of $(${A} - ${B}i)\\,e^{it}$.`, `これは $(${A} - ${B}i)\\,e^{it}$ の実部です。`],
          sol: [[`$(${cx([A, -B])})(\\cos t + i\\sin t)$ has real part $${A === 1 ? '' : A}\\cos t + ${B === 1 ? '' : B}\\sin t$.`, `$(${cx([A, -B])})(\\cos t + i\\sin t)$ の実部は $${A === 1 ? '' : A}\\cos t + ${B === 1 ? '' : B}\\sin t$ です。`], [`The number $${cx([A, -B])}$ has length $${n(R)}$ and angle $-${n(ph, 2)}^\\circ$, so the real part is $${n(R)}\\cos(t - ${n(ph, 2)}^\\circ)$.`, `$${cx([A, -B])}$ の長さは $${n(R)}$、角は $-${n(ph, 2)}^\\circ$ なので、実部は $${n(R)}\\cos(t - ${n(ph, 2)}^\\circ)$ です。`]] };
      }
      const s = -r.pick([0.05, 0.1, 0.15, 0.2, 0.25]), k = r.pick([1, 2]), v = Math.exp(s * 2 * PI * k);
      return { q: [`A swinging door follows the real part of $e^{(${s} + i)t}$. By what factor has the swing shrunk after ${k === 1 ? 'one full swing' : 'two full swings'}?`, `揺れる扉の動きは $e^{(${s} + i)t}$ の実部です。${k === 1 ? '1 往復' : '2 往復'}したあと、振れは何倍になっていますか。`], a: { type: 'num', v, rel: 0.01 }, hint: ['One full swing takes the time $2\\pi$.', '1 往復にかかる時間は $2\\pi$ です。'],
        sol: [[`The factor $e^{it}$ only turns; the size is $e^{${s}t}$.`, `$e^{it}$ は回すだけで、大きさは $e^{${s}t}$ です。`], [`At $t = ${2 * k}\\pi$ this is $e^{${n(s * 2 * PI * k, 4)}} = ${n(v, 4)}$.`, `$t = ${2 * k}\\pi$ では $e^{${n(s * 2 * PI * k, 4)}} = ${n(v, 4)}$ です。`]], set: { s, t: Number((2 * PI * k).toFixed(2)) > 12.56 ? 12.56 : Number((2 * PI * k).toFixed(2)) } };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const k = r.pick([2, 3]), c = r.chance(0.5), v = { '2true': '2x^2-1', '3true': '4x^3-3x', '3false': '3x-4x^3', '2false': '1-2x^2' }[k + String(c)];
        const what = k === 2 ? '\\cos 2t' : c ? '\\cos 3t' : '\\sin 3t', x = c ? '\\cos t' : '\\sin t';
        return { q: [`Expand $(\\cos t + i\\sin t)^${k}$ and write $${what}$ in terms of $x = ${x}$.`, `$(\\cos t + i\\sin t)^${k}$ を展開して、$${what}$ を $x = ${x}$ で表してください。`], a: { type: 'expr', v, vars: ['x'], dom: { x: [-0.95, 0.95] }, lhs: [`$${what} =$`, `$${what} =$`] },
          hint: [`$(e^{it})^${k} = e^{${k}it}$. Compare the ${what.includes('cos') ? 'real' : 'imaginary'} parts, then use $\\cos^2 t + \\sin^2 t = 1$.`, `$(e^{it})^${k} = e^{${k}it}$ です。${what.includes('cos') ? '実部' : '虚部'}を比べ、$\\cos^2 t + \\sin^2 t = 1$ を使います。`],
          sol: k === 2 ? [['The real part of the square is $\\cos^2 t - \\sin^2 t$, and it equals $\\cos 2t$.', '2 乗の実部は $\\cos^2 t - \\sin^2 t$ で、これが $\\cos 2t$ です。'], [c ? 'With $\\sin^2 t = 1 - x^2$ this is $2x^2 - 1$.' : 'With $\\cos^2 t = 1 - x^2$ this is $1 - 2x^2$.', c ? '$\\sin^2 t = 1 - x^2$ を使うと $2x^2 - 1$ です。' : '$\\cos^2 t = 1 - x^2$ を使うと $1 - 2x^2$ です。']]
            : [[c ? 'The real part of the cube is $\\cos^3 t - 3\\cos t\\sin^2 t$.' : 'The imaginary part of the cube is $3\\cos^2 t\\sin t - \\sin^3 t$.', c ? '3 乗の実部は $\\cos^3 t - 3\\cos t\\sin^2 t$ です。' : '3 乗の虚部は $3\\cos^2 t\\sin t - \\sin^3 t$ です。'], [c ? 'With $\\sin^2 t = 1 - x^2$ this is $x^3 - 3x(1 - x^2) = 4x^3 - 3x$.' : 'With $\\cos^2 t = 1 - x^2$ this is $3(1 - x^2)x - x^3 = 3x - 4x^3$.', c ? '$\\sin^2 t = 1 - x^2$ を使うと $x^3 - 3x(1 - x^2) = 4x^3 - 3x$ です。' : '$\\cos^2 t = 1 - x^2$ を使うと $3(1 - x^2)x - x^3 = 3x - 4x^3$ です。']] };
      }
      if (form === 1) {
        const m = r.int(2, 9), neg = r.chance(0.5), k = r.pick([1, 2, 3]), im = (neg ? PI : PI / 2) + (neg ? 2 * PI * (k - 1) : 2 * PI * (k - 1)), w = neg ? `-${m}` : `${m}i`;
        return { q: [`$e^z = ${w}$ has infinitely many solutions. Give the one whose imaginary part is the ${['smallest', 'second smallest', 'third smallest'][k - 1]} positive one.`, `$e^z = ${w}$ には解が無数にあります。虚部が正のもののうち、虚部が${['最も小さい', '2 番目に小さい', '3 番目に小さい'][k - 1]}解を求めてください。`], a: { type: 'tuple', v: [Math.log(m), im], labels: LR },
          hint: ['If $z = x + iy$, then $e^z$ has length $e^x$ and angle $y$.', '$z = x + iy$ なら、$e^z$ の長さは $e^x$、角は $y$ です。'],
          sol: [[`The length must be $${m}$, so $x = \\ln ${m} = ${n(Math.log(m))}$.`, `長さが $${m}$ でなければならないので、$x = \\ln ${m} = ${n(Math.log(m))}$ です。`], [`The angle of $${w}$ is $${neg ? '\\pi' : '\\tfrac{\\pi}2'}$, up to multiples of $2\\pi$. The one asked for is $${n(im)}$.`, `$${w}$ の角は $${neg ? '\\pi' : '\\tfrac{\\pi}2'}$ に $2\\pi$ の倍数を足したものです。求めるものは $${n(im)}$ です。`]] };
      }
      if (form === 2) {
        const nn = r.pick([2, 4, 5, 8, 10]), t = r.pick([1, 2, 3]), v = (1 + (t / nn) ** 2) ** (nn / 2);
        return { q: [`The chain $\\bigl(1 + \\tfrac{${t}i}{${nn}}\\bigr)^{${nn}}$ should be close to $e^{${t}i}$, which has length $1$. How long is it really?`, `$\\bigl(1 + \\tfrac{${t}i}{${nn}}\\bigr)^{${nn}}$ は、長さ $1$ の $e^{${t}i}$ に近いはずです。実際の長さはいくつですか。`], a: { type: 'num', v }, hint: ['Every factor has the same length, and lengths multiply.', '因子の長さはすべて同じで、長さは掛け算になります。'],
          sol: [[`One factor has length $\\sqrt{1 + (${t}/${nn})^2} = ${n(Math.hypot(1, t / nn))}$.`, `1 つの因子の長さは $\\sqrt{1 + (${t}/${nn})^2} = ${n(Math.hypot(1, t / nn))}$ です。`], [`The product of ${nn} of them has length $${n(v)}$. It is always more than $1$, and it falls towards $1$ like $1 + \\tfrac{t^2}{2n}$.`, `${nn} 個の積の長さは $${n(v)}$ です。いつも $1$ より大きく、$n$ を増やすと $1 + \\tfrac{t^2}{2n}$ のように $1$ へ近づきます。`]], set: { t, n: nn, s: 0 } };
      }
      const a = r.int(1, 4), b = r.int(1, 5);
      return { q: [`Integrate $e^{(-${a} + ${b}i)t}$ from $0$ to $\\infty$, and so find $\\displaystyle\\int_0^\\infty e^{-${a === 1 ? '' : a}t}\\cos ${b === 1 ? '' : b}t\\,dt$ without integrating by parts.`, `$e^{(-${a} + ${b}i)t}$ を $0$ から $\\infty$ まで積分し、部分積分を使わずに $\\displaystyle\\int_0^\\infty e^{-${a === 1 ? '' : a}t}\\cos ${b === 1 ? '' : b}t\\,dt$ を求めてください。`], a: { type: 'num', v: a / (a * a + b * b), show: frac(a, a * a + b * b) }, hint: ['The integral of $e^{ct}$ is $e^{ct}/c$, also when $c$ is complex. Take the real part at the end.', '$c$ が複素数でも $e^{ct}$ の積分は $e^{ct}/c$ です。最後に実部をとります。'],
        sol: [[`$\\int_0^\\infty e^{ct}dt = -\\tfrac1c$ with $c = -${a} + ${b}i$, because $e^{ct}$ dies away.`, `$c = -${a} + ${b}i$ のとき $e^{ct}$ は $0$ に近づくので、$\\int_0^\\infty e^{ct}dt = -\\tfrac1c$ です。`], [`$\\dfrac1{${a} - ${b}i} = \\dfrac{${a} + ${b}i}{${a * a + b * b}}$.`, `$\\dfrac1{${a} - ${b}i} = \\dfrac{${a} + ${b}i}{${a * a + b * b}}$ です。`], [`The real part, $${frac(a, a * a + b * b)}$, is the integral with the cosine. The imaginary part is the one with the sine.`, `実部 $${frac(a, a * a + b * b)}$ が余弦の積分、虚部が正弦の積分です。`]] };
    },
  ];

  /* ---------------- 3. roots ---------------- */
  Q['cn-roots'] = [
    (r) => {
      const form = r.int(0, 2), k = r.int(3, 8);
      const rhs = r.pick(['5', '-3', '2i', '1 + i']);
      if (form === 0) return { q: [`How many degrees apart are neighboring solutions of $z^{${k}} = ${rhs}$?`, `$z^{${k}} = ${rhs}$ の隣り合う解は、角で何度離れていますか。`], a: { type: 'num', v: 360 / k, unit: ['°', '°'], tol: 0.06 }, hint: ['There are as many solutions as the power says, evenly spaced.', '解は指数と同じ個数だけあり、等間隔に並びます。'], sol: [[`There are $${k}$ solutions, spread evenly round a circle.`, `解は $${k}$ 個あり、円の上に等間隔に並びます。`], [`So neighbors are $360^\\circ/${k} = ${n(360 / k, 2)}^\\circ$ apart, whatever the number on the right is.`, `右辺の数によらず、隣どうしは $360^\\circ/${k} = ${n(360 / k, 2)}^\\circ$ 離れています。`]], set: { n: k } };
      if (form === 1) {
        const b = r.pick([2, 3, 5]), m = r.int(3, 5), a = b ** m, sn = r.chance(0.5) ? '-' : '';
        return { q: [`What is the length of each solution of $z^{${m}} = ${sn}${a}i$?`, `$z^{${m}} = ${sn}${a}i$ の解の長さはいくつですか。`], a: { type: 'int', v: b }, hint: ['The length of $z^m$ is the length of $z$ to the power $m$.', '$z^m$ の長さは、$z$ の長さの $m$ 乗です。'], sol: [[`$|z|^{${m}} = ${a}$, and $|z|$ is a positive real number.`, `$|z|^{${m}} = ${a}$ で、$|z|$ は正の実数です。`], [`So $|z| = \\sqrt[${m}]{${a}} = ${b}$.`, `したがって $|z| = \\sqrt[${m}]{${a}} = ${b}$ です。`]] };
      }
      const pos = r.chance(0.5), v = k % 2 ? 1 : pos ? 2 : 0;
      return { q: [`How many of the solutions of $z^{${k}} = ${pos ? '' : '-'}7$ are real?`, `$z^{${k}} = ${pos ? '' : '-'}7$ の解のうち、実数は何個ありますか。`], a: { type: 'int', v }, hint: ['The solutions stand evenly on a circle. Which of them hit the angles $0^\\circ$ and $180^\\circ$?', '解は円の上に等間隔に並びます。角が $0^\\circ$ か $180^\\circ$ になるのはどれでしょうか。'],
        sol: [[`The angles are $${pos ? '' : '180^\\circ/' + k + ' + '}360^\\circ j/${k}$.`, `角は $${pos ? '' : '180^\\circ/' + k + ' + '}360^\\circ j/${k}$ です。`], [v === 1 ? `With an odd power exactly one of them points along the real line, at $${pos ? 0 : 180}^\\circ$.` : v === 2 ? 'With an even power and a positive number both $0^\\circ$ and $180^\\circ$ occur.' : 'With an even power and a negative number neither $0^\\circ$ nor $180^\\circ$ occurs.', v === 1 ? `奇数乗なので、実数の直線を向くのは $${pos ? 0 : 180}^\\circ$ の 1 つだけです。` : v === 2 ? '偶数乗で右辺が正なので、$0^\\circ$ と $180^\\circ$ の両方が現れます。' : '偶数乗で右辺が負なので、$0^\\circ$ も $180^\\circ$ も現れません。']], set: { n: k, g: pos ? 0 : 180 } };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const [nn, b, g, w] = r.pick([[3, 2, 90, '8i'], [3, 2, 180, '-8'], [4, 2, 180, '-16'], [3, 1, 90, 'i'], [2, 2, 90, '4i'], [2, 3, -90, '-9i'], [3, 3, -90, '-27i'], [4, 3, 180, '-81'], [6, 1, 180, '-1'], [2, 1, 90, 'i']]), t = rad(g) / nn, all = Array.from({ length: nn }, (_, k) => t + (2 * PI * k) / nn).map((u) => [b * Math.cos(u), b * Math.sin(u)]), v = all.reduce((p, q) => (q[0] > p[0] + 1e-9 || (Math.abs(q[0] - p[0]) < 1e-9 && q[1] > p[1]) ? q : p));
        return { q: [`Find the solution of $z^${nn} = ${w}$ that lies furthest to the right. If two tie, give the upper one.`, `$z^${nn} = ${w}$ の解のうち、最も右にあるものを求めてください。2 つが並ぶときは上のほうを答えてください。`], a: { type: 'tuple', v: v.map((x) => (Math.abs(x) < 1e-9 ? 0 : x)), labels: LR, tol: 0.006 }, hint: ['Find the common length, then the angles, spaced evenly.', 'まず共通の長さを求め、次に等間隔に並ぶ角を求めます。'],
          sol: [[`The length is $${b}$. The angles are $${n(g / nn, 2)}^\\circ$ plus multiples of $${n(360 / nn, 2)}^\\circ$.`, `長さは $${b}$ です。角は $${n(g / nn, 2)}^\\circ$ に $${n(360 / nn, 2)}^\\circ$ の倍数を足したものです。`], [`The one furthest to the right has the angle $${n(deg(Math.atan2(v[1], v[0])), 2)}^\\circ$ and is $${cx(v)}$.`, `最も右にある解の角は $${n(deg(Math.atan2(v[1], v[0])), 2)}^\\circ$ で、$${cx(v)}$ です。`]], ...(b === 1 ? { set: { n: nn, r: 1, g } } : {}) };
      }
      const nn = r.int(3, 8), k = r.int(1, nn - 1), j = r.int(nn, 3 * nn), v = (k * j) % nn;
      return { q: [`Let $\\omega = e^{2\\pi i/${nn}}$. Which power $\\omega^m$ with $0 \\le m < ${nn}$ equals $(\\omega^{${k}})^{${j}}$?`, `$\\omega = e^{2\\pi i/${nn}}$ とします。$(\\omega^{${k}})^{${j}}$ に等しい $\\omega^m$（$0 \\le m < ${nn}$）の $m$ を求めてください。`], a: { type: 'int', v }, hint: [`$\\omega^{${nn}} = 1$, so only the remainder counts.`, `$\\omega^{${nn}} = 1$ なので、余りだけが効きます。`], sol: [[`The exponent is $${k}\\cdot${j} = ${k * j}$.`, `指数は $${k}\\cdot${j} = ${k * j}$ です。`], [`Full turns drop out: $${k * j} = ${nn}\\cdot${(k * j - v) / nn} + ${v}$, so $m = ${v}$.`, `1 回転分は消えます。$${k * j} = ${nn}\\cdot${(k * j - v) / nn} + ${v}$ なので $m = ${v}$ です。`]], set: { n: nn, r: 1, g: 0 } };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const nn = r.int(3, 8);
        return { q: [`A regular polygon with $${nn}$ corners is drawn in a circle of radius $1$. Multiply the distances from one corner to all the others. What do you get?`, `半径 $1$ の円に正 $${nn}$ 角形を内接させます。1 つの頂点からほかのすべての頂点までの距離を掛け合わせると、いくつになりますか。`], a: { type: 'num', v: nn, tol: 0.01, show: String(nn) }, hint: [`Put the corners at the solutions of $z^{${nn}} = 1$ and divide $z^{${nn}} - 1$ by $z - 1$.`, `頂点を $z^{${nn}} = 1$ の解に置き、$z^{${nn}} - 1$ を $z - 1$ で割ります。`],
          sol: [[`$\\dfrac{z^{${nn}} - 1}{z - 1} = 1 + z + \\dots + z^{${nn - 1}}$ is the product of $z - \\omega^k$ over the other corners.`, `$\\dfrac{z^{${nn}} - 1}{z - 1} = 1 + z + \\dots + z^{${nn - 1}}$ は、ほかの頂点についての $z - \\omega^k$ の積です。`], [`Put $z = 1$: the right side is $${nn}$, and the product of the lengths is $${nn}$.`, `$z = 1$ とすると右辺は $${nn}$ なので、長さの積も $${nn}$ です。`]], set: { n: nn, r: 1, g: 0 } };
      }
      if (form === 1) {
        const m = r.pick([1, 2, 3]), a = 4 * m ** 4, s = 2 * m, c = 2 * m * m;
        return { q: [`$z^4 + ${a}$ has no real roots, yet it splits into two quadratics with real coefficients: $(z^2 + bz + c)(z^2 - bz + c)$. Find $b > 0$ and $c$.`, `$z^4 + ${a}$ に実数の根はありませんが、実数係数の 2 次式 2 つに分かれます：$(z^2 + bz + c)(z^2 - bz + c)$。$b > 0$ と $c$ を求めてください。`], a: { type: 'tuple', v: [s, c], labels: ['$b$', '$c$'] }, hint: ['Find the four roots and pair each with its mirror image.', '4 つの根を求め、それぞれを共役な根と組にします。'],
          sol: [[`The roots have length $\\sqrt[4]{${a}} = ${n(Math.SQRT2 * m)}$ and angles $\\pm45^\\circ$, $\\pm135^\\circ$: they are $\\pm${m === 1 ? 1 : m} \\pm ${m === 1 ? '' : m}i$.`, `根の長さは $\\sqrt[4]{${a}} = ${n(Math.SQRT2 * m)}$、角は $\\pm45^\\circ$ と $\\pm135^\\circ$ で、$\\pm${m === 1 ? 1 : m} \\pm ${m === 1 ? '' : m}i$ です。`], [`The pair $${m} \\pm ${m === 1 ? '' : m}i$ has sum $${s}$ and product $${c}$, so it gives $z^2 - ${s}z + ${c}$. The other pair gives $z^2 + ${s}z + ${c}$.`, `組 $${m} \\pm ${m === 1 ? '' : m}i$ は和が $${s}$、積が $${c}$ なので $z^2 - ${s}z + ${c}$ となります。もう 1 組は $z^2 + ${s}z + ${c}$ です。`]] };
      }
      if (form === 2) {
        const nn = r.int(2, 8), m = r.int(1, nn - 1), ex = r.chance(0.5), start = r.int(0, nn - 1), v = (start + (ex ? m : nn)) % nn, turns = ex ? m : nn;
        return { q: [`The number $a$ is carried ${turns === 1 ? 'once' : `$${turns}$ times`} round zero, counterclockwise, back to where it started. You follow the root $z_{${start}}$ of $z^{${nn}} = a$ without letting go. On which root $z_m$ do you end? Give $m$ between $0$ and $${nn - 1}$.`, `数 $a$ を $0$ のまわりに反時計回りに $${turns}$ 周させて、元の場所に戻します。$z^{${nn}} = a$ の根 $z_{${start}}$ を目で追い続けると、最後はどの根 $z_m$ にいますか。$m$ を $0$ から $${nn - 1}$ の間で答えてください。`], a: { type: 'int', v }, hint: [`Each trip round adds $360^\\circ/${nn}$ to the angle of the root.`, `1 周ごとに、根の角は $360^\\circ/${nn}$ 増えます。`],
          sol: [[`One trip moves every root on to the next one.`, `1 周すると、どの根も次の根に移ります。`], [`After $${turns}$ ${turns === 1 ? 'trip' : 'trips'} you have gone from $${start}$ to $${start} + ${turns} = ${start + turns}$, which is $${v}$ after taking away full rounds of $${nn}$.`, `$${turns}$ 周で $${start}$ から $${start} + ${turns} = ${start + turns}$ へ進み、$${nn}$ ずつ引くと $${v}$ です。`]], set: { n: nn, g: 360 } };
      }
      const nn = r.int(3, 9), m = r.int(1, nn - 1), pr = r.chance(0.4), e = pr ? nn * r.int(1, 3) : m;
      return { q: [`Let $\\omega = e^{2\\pi i/${nn}}$. What is $\\displaystyle\\sum_{k=0}^{${nn - 1}} \\omega^{${e}k}$?`, `$\\omega = e^{2\\pi i/${nn}}$ とします。$\\displaystyle\\sum_{k=0}^{${nn - 1}} \\omega^{${e}k}$ はいくつですか。`], a: { type: 'int', v: e % nn === 0 ? nn : 0 }, hint: ['It is a geometric series. Is its ratio equal to $1$?', '等比級数です。公比は $1$ でしょうか。'],
        sol: [[`The ratio is $\\omega^{${e}}$, which ${e % nn === 0 ? 'is' : 'is not'} $1$.`, `公比は $\\omega^{${e}}$ で、$1$ ${e % nn === 0 ? 'です' : 'ではありません'}。`], [e % nn === 0 ? `Every term is $1$, so the sum is $${nn}$.` : `So the sum is $\\dfrac{\\omega^{${e * nn}} - 1}{\\omega^{${e}} - 1} = 0$: the terms go round the circle and cancel.`, e % nn === 0 ? `どの項も $1$ なので、和は $${nn}$ です。` : `したがって和は $\\dfrac{\\omega^{${e * nn}} - 1}{\\omega^{${e}} - 1} = 0$ です。項が円を回って打ち消し合います。`], ['This is the fact that lets the discrete Fourier transform pick out one frequency.', '離散フーリエ変換が 1 つの周波数だけを取り出せるのは、この性質のおかげです。']] };
    },
  ];
})();
