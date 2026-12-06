'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  // continued fractions from first principles (generators do not use the topic module)
  const cf = (p, q) => { const a = []; while (q) { const k = Math.floor(p / q); a.push(k); [p, q] = [q, p - k * q]; } return a; };
  const conv = (a) => { const p = [], q = []; let p1 = 1, p2 = 0, q1 = 0, q2 = 1; for (const k of a) { const pn = k * p1 + p2, qn = k * q1 + q2; p.push(pn); q.push(qn); p2 = p1; p1 = pn; q2 = q1; q1 = qn; } return { p, q }; };
  const value = (a) => { let v = a[a.length - 1]; for (let i = a.length - 2; i >= 0; i--) v = a[i] + 1 / v; return v; };
  const ratOf = (a) => { const { p, q } = conv(a); return [p[p.length - 1], q[q.length - 1]]; };
  const br = (a) => (a.length === 1 ? `[${a[0]}]` : `[${a[0]};${a.slice(1).join(',')}]`);
  const tableEn = (a, p, q) => `the recurrences $p_k = a_k p_{k-1} + p_{k-2}$, $q_k = a_k q_{k-1} + q_{k-2}$ (starting from $p_{-1} = 1, p_{-2} = 0$, $q_{-1} = 0, q_{-2} = 1$) give $p = ${p.join(', ')}$ and $q = ${q.join(', ')}$`;
  const tableJa = (a, p, q) => `漸化式 $p_k = a_k p_{k-1} + p_{k-2}$、$q_k = a_k q_{k-1} + q_{k-2}$（初期値 $p_{-1} = 1, p_{-2} = 0$、$q_{-1} = 0, q_{-2} = 1$）から $p = ${p.join(', ')}$、$q = ${q.join(', ')}$ となります`;
  const PI_CF = [3, 7, 15, 1, 292, 1, 1, 1, 2, 1, 3, 1, 14];
  const E_CF = [2, 1, 2, 1, 1, 4, 1, 1, 6, 1, 1, 8];
  const NAMED = [null, { en: 'the golden ratio $\\varphi = \\tfrac{1+\\sqrt5}{2}$', ja: '黄金比 $\\varphi = \\tfrac{1+\\sqrt5}{2}$', a: Array(12).fill(1) }, { en: '$1 + \\sqrt2$', ja: '$1 + \\sqrt2$', a: Array(12).fill(2) }, { en: '$e$', ja: '$e$', a: E_CF }, { en: '$\\pi$', ja: '$\\pi$', a: PI_CF }];
  // pairs (a1, a2) with a1 a2 + 1 dividing 1000, so that [a0; a1, a2] is a multiple of 0.001 and can be set on the slider
  const PAIRS = [[1, 3], [1, 4], [2, 2], [1, 7], [3, 3], [2, 12], [3, 8], [4, 6], [6, 4], [8, 3], [12, 2], [7, 7], [1, 9], [1, 24]];

  /* ---------------- cfrac-euclid ---------------- */
  Q['cfrac-euclid'] = [
    (r) => {
      const form = r.int(0, 2), a0 = r.int(1, 3);
      if (form === 0) {
        const [a1, a2] = r.pick(PAIRS), [p, q] = ratOf([a0, a1, a2]), rem = p - a0 * q;
        return {
          q: [`A rectangle measures $${p} \\times ${q}$. Cut off as many $${q} \\times ${q}$ squares as fit, then as many squares as fit across the strip that is left. How many squares are cut at this second level, that is, what is $a_1$ in the expansion of $${frac(p, q)}$?`, `$${p} \\times ${q}$ の長方形から、入るだけの $${q} \\times ${q}$ の正方形を切り取り、次に残った帯から入るだけの正方形を切り取ります。この二段目で切り取る正方形はいくつですか。つまり $${frac(p, q)}$ の展開の $a_1$ はいくらですか。`],
          a: { type: 'int', v: a1 },
          hint: ['After the first level the strip left is $(p - a_0 q) \\times q$; count how many squares of side $p - a_0 q$ fit along $q$.', '一段目のあとに残る帯は $(p - a_0 q) \\times q$ です。辺 $p - a_0 q$ の正方形が $q$ に沿っていくつ入るかを数えます。'],
          sol: [[`First level: $${p} = ${a0} \\cdot ${q} + ${rem}$, so $a_0 = ${a0}$ squares of side $${q}$ and a strip $${rem} \\times ${q}$ is left.`, `一段目：$${p} = ${a0} \\cdot ${q} + ${rem}$ なので、辺 $${q}$ の正方形が $a_0 = ${a0}$ 個とれ、$${rem} \\times ${q}$ の帯が残ります。`],
            [`Second level: $${q} = ${a1} \\cdot ${rem} + ${q - a1 * rem}$, so $a_1 = ${a1}$. This is Euclid's algorithm, and $${frac(p, q)} = ${br([a0, a1, a2])}$.`, `二段目：$${q} = ${a1} \\cdot ${rem} + ${q - a1 * rem}$ なので $a_1 = ${a1}$ です。これはユークリッドの互除法で、$${frac(p, q)} = ${br([a0, a1, a2])}$ です。`]],
          set: { num: 0, x: p / q, n: 1 },
        };
      }
      if (form === 1) {
        const a1 = r.pick([2, 4, 5, 8]), [p, q] = ratOf([a0, a1]);
        return {
          q: [`Evaluate the continued fraction $${br([a0, a1])} = ${a0} + \\cfrac{1}{${a1}}$.`, `連分数 $${br([a0, a1])} = ${a0} + \\cfrac{1}{${a1}}$ の値を求めてください。`],
          a: { type: 'num', v: p / q, show: frac(p, q) },
          hint: ['$[a_0; a_1] = a_0 + 1/a_1$.', '$[a_0; a_1] = a_0 + 1/a_1$ です。'],
          sol: [[`$${a0} + \\tfrac{1}{${a1}} = \\tfrac{${a0 * a1} + 1}{${a1}} = ${frac(p, q)}$.`, `$${a0} + \\tfrac{1}{${a1}} = \\tfrac{${a0 * a1} + 1}{${a1}} = ${frac(p, q)}$ です。`], [`A rectangle $${frac(p, q)} \\times 1$ takes $${a0}$ unit squares and then exactly $${a1}$ squares of side $\\tfrac1{${a1}}$: the algorithm stops because the number is rational.`, `$${frac(p, q)} \\times 1$ の長方形には単位正方形が $${a0}$ 個入り、そのあと辺 $\\tfrac1{${a1}}$ の正方形がちょうど $${a1}$ 個入ります。有理数なので、ここで止まります。`]],
          set: { num: 0, x: p / q, n: 1 },
        };
      }
      const [a1, a2] = r.pick(PAIRS), [p, q] = ratOf([a0, a1, a2]);
      return {
        q: [`Write $${br([a0, a1, a2])} = ${a0} + \\cfrac{1}{${a1} + \\cfrac{1}{${a2}}}$ as a fraction.`, `$${br([a0, a1, a2])} = ${a0} + \\cfrac{1}{${a1} + \\cfrac{1}{${a2}}}$ を分数で表してください。`],
        a: { type: 'num', v: p / q, show: frac(p, q) },
        hint: ['Work from the bottom up: first $' + a1 + ' + 1/' + a2 + '$.', '下から計算します。まず $' + a1 + ' + 1/' + a2 + '$ です。'],
        sol: [[`$${a1} + \\tfrac1{${a2}} = \\tfrac{${a1 * a2 + 1}}{${a2}}$, whose reciprocal is $\\tfrac{${a2}}{${a1 * a2 + 1}}$.`, `$${a1} + \\tfrac1{${a2}} = \\tfrac{${a1 * a2 + 1}}{${a2}}$ で、その逆数は $\\tfrac{${a2}}{${a1 * a2 + 1}}$ です。`], [`So the value is $${a0} + \\tfrac{${a2}}{${a1 * a2 + 1}} = ${frac(p, q)}$, the last convergent $p_2/q_2$ of its own expansion.`, `したがって値は $${a0} + \\tfrac{${a2}}{${a1 * a2 + 1}} = ${frac(p, q)}$ で、これは自身の展開の最後の近似分数 $p_2/q_2$ です。`]],
        set: { num: 0, x: p / q, n: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = [r.int(1, 4), r.int(1, 6), r.int(1, 6), r.int(2, 6)], { p, q } = conv(a);
        return {
          q: [`For $x = ${br(a)}$, what is the denominator $q_3$ of the convergent $p_3/q_3$?`, `$x = ${br(a)}$ について、近似分数 $p_3/q_3$ の分母 $q_3$ はいくらですか。`],
          a: { type: 'int', v: q[3] },
          hint: ['Use $q_k = a_k q_{k-1} + q_{k-2}$ with $q_{-1} = 0$ and $q_{-2} = 1$.', '$q_{-1} = 0$、$q_{-2} = 1$ として $q_k = a_k q_{k-1} + q_{k-2}$ を使います。'],
          sol: [[`With $a = (${a.join(', ')})$, ${tableEn(a, p, q)}.`, `$a = (${a.join(', ')})$ について、${tableJa(a, p, q)}。`], [`So $q_3 = ${q[3]}$ and $x = p_3/q_3 = ${frac(p[3], q[3])}$; consecutive convergents satisfy $p_3 q_2 - p_2 q_3 = ${p[3] * q[2] - p[2] * q[3]}$.`, `したがって $q_3 = ${q[3]}$ で、$x = p_3/q_3 = ${frac(p[3], q[3])}$ です。隣り合う近似分数は $p_3 q_2 - p_2 q_3 = ${p[3] * q[2] - p[2] * q[3]}$ を満たします。`]],
        };
      }
      if (form === 1) {
        const a = [r.int(1, 4), r.int(1, 5), r.int(1, 5), r.int(2, 5)], [p, q] = ratOf(a), tot = a.reduce((s, k) => s + k, 0);
        return {
          q: [`Euclid's algorithm cuts a $${p} \\times ${q}$ rectangle into squares, always the largest that fit. How many squares are there in all?`, `ユークリッドの互除法で、$${p} \\times ${q}$ の長方形を、入る最大の正方形で切り分けていきます。正方形は全部でいくつですか。`],
          a: { type: 'int', v: tot },
          hint: ['The number of squares at each level is a digit of the continued fraction of $' + frac(p, q) + '$.', '各段階の正方形の個数が $' + frac(p, q) + '$ の連分数の数字です。'],
          sol: [[`Euclid: ${cf(p, q).map((k, i, arr) => { const rr = [p, q]; for (let j = 0; j < i; j++) rr.push(rr[rr.length - 2] % rr[rr.length - 1]); const A = rr[rr.length - 2], B = rr[rr.length - 1]; return `$${A} = ${k} \\cdot ${B} + ${A - k * B}$`; }).join(', ')}.`, `互除法：${cf(p, q).map((k, i) => { const rr = [p, q]; for (let j = 0; j < i; j++) rr.push(rr[rr.length - 2] % rr[rr.length - 1]); const A = rr[rr.length - 2], B = rr[rr.length - 1]; return `$${A} = ${k} \\cdot ${B} + ${A - k * B}$`; }).join('、')}。`],
            [`So $${frac(p, q)} = ${br(a)}$ and the rectangle holds $${a.join(' + ')} = ${tot}$ squares; the last ones have side $\\gcd(${p}, ${q}) = 1$.`, `したがって $${frac(p, q)} = ${br(a)}$ で、長方形には $${a.join(' + ')} = ${tot}$ 個の正方形が入ります。最後の正方形の辺は $\\gcd(${p}, ${q}) = 1$ です。`]],
        };
      }
      const num = r.int(1, 4), k = r.int(2, 4), N = NAMED[num], { p, q } = conv(N.a.slice(0, k + 1));
      return {
        q: [`The continued fraction of ${N.en} begins $${br(N.a.slice(0, 6))}\\ldots$. What is the denominator $q_${k}$ of its convergent $p_${k}/q_${k}$?`, `${N.ja} の連分数は $${br(N.a.slice(0, 6))}\\ldots$ と始まります。近似分数 $p_${k}/q_${k}$ の分母 $q_${k}$ はいくらですか。`],
        a: { type: 'int', v: q[k] },
        hint: ['Run the recurrence $q_k = a_k q_{k-1} + q_{k-2}$ from $q_0 = 1$, $q_1 = a_1$.', '$q_0 = 1$、$q_1 = a_1$ から漸化式 $q_k = a_k q_{k-1} + q_{k-2}$ を回します。'],
        sol: [[`With digits $${N.a.slice(0, k + 1).join(', ')}$, ${tableEn(N.a, p, q)}.`, `数字 $${N.a.slice(0, k + 1).join(', ')}$ について、${tableJa(N.a, p, q)}。`], [`So $p_${k}/q_${k} = ${p[k]}/${q[k]}$, which is within $1/q_${k}^2 = ${n(1 / (q[k] * q[k]), 4)}$ of the number.`, `したがって $p_${k}/q_${k} = ${p[k]}/${q[k]}$ で、この数との差は $1/q_${k}^2 = ${n(1 / (q[k] * q[k]), 4)}$ より小さくなります。`]],
        set: { num, n: k },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(1, 6), v = (a + Math.sqrt(a * a + 4)) / 2;
        return {
          q: [`Find the number whose continued fraction is $[${a}; ${a}, ${a}, ${a}, \\ldots]$, all digits equal to $${a}$.`, `連分数がすべて $${a}$ の $[${a}; ${a}, ${a}, ${a}, \\ldots]$ である数を求めてください。`],
          a: { type: 'num', v, show: `\\tfrac{${a} + \\sqrt{${a * a + 4}}}{2}` },
          hint: ['The tail after the first digit is the number itself: $x = a + 1/x$.', '最初の数字のあとの部分は数そのものです：$x = a + 1/x$。'],
          sol: [[`The expansion repeats, so $x = ${a} + 1/x$, that is $x^2 - ${a}x - 1 = 0$.`, `展開が繰り返すので $x = ${a} + 1/x$、つまり $x^2 - ${a}x - 1 = 0$ です。`], [`The positive root is $x = \\tfrac{${a} + \\sqrt{${a * a + 4}}}{2} = ${n(v, 5)}$. A periodic expansion always gives a root of a quadratic: this is the easy half of Lagrange's theorem.`, `正の根は $x = \\tfrac{${a} + \\sqrt{${a * a + 4}}}{2} = ${n(v, 5)}$ です。周期的な展開は必ず二次方程式の根を与えます。これがラグランジュの定理のやさしい半分です。`]],
          ...(a <= 2 ? { set: { num: a, n: 5 } } : {}),
        };
      }
      if (form === 1) {
        const a0 = r.int(1, 4), a1 = r.int(1, 5);
        return {
          q: [`Write the continued fraction $[${a0}; ${a1}, t] = ${a0} + \\cfrac{1}{${a1} + \\cfrac{1}{t}}$ as a function of $t > 0$.`, `連分数 $[${a0}; ${a1}, t] = ${a0} + \\cfrac{1}{${a1} + \\cfrac{1}{t}}$ を $t > 0$ の関数として表してください。`],
          a: { type: 'expr', v: `${a0} + t/(${a1}*t + 1)`, vars: ['t'], lhs: ['$[' + a0 + ';' + a1 + ',t] =$', '$[' + a0 + ';' + a1 + ',t] =$'] },
          hint: ['Simplify $' + a1 + ' + 1/t$ first, then take the reciprocal.', 'まず $' + a1 + ' + 1/t$ を整理し、その逆数をとります。'],
          sol: [[`$${a1} + \\tfrac1t = \\tfrac{${a1}t + 1}{t}$, whose reciprocal is $\\tfrac{t}{${a1}t + 1}$.`, `$${a1} + \\tfrac1t = \\tfrac{${a1}t + 1}{t}$ で、その逆数は $\\tfrac{t}{${a1}t + 1}$ です。`], [`So $[${a0}; ${a1}, t] = ${a0} + \\tfrac{t}{${a1}t + 1}$. It is a Möbius transformation of $t$ with determinant $\\pm1$, the matrix $\\begin{pmatrix} p_1 & p_0 \\\\ q_1 & q_0 \\end{pmatrix} = \\begin{pmatrix} ${a0 * a1 + 1} & ${a0} \\\\ ${a1} & 1 \\end{pmatrix}$ of convergents.`, `したがって $[${a0}; ${a1}, t] = ${a0} + \\tfrac{t}{${a1}t + 1}$ です。これは行列式 $\\pm1$ の $t$ のメビウス変換で、近似分数の行列 $\\begin{pmatrix} p_1 & p_0 \\\\ q_1 & q_0 \\end{pmatrix} = \\begin{pmatrix} ${a0 * a1 + 1} & ${a0} \\\\ ${a1} & 1 \\end{pmatrix}$ に対応します。`]],
        };
      }
      const a = r.int(1, 5), s = Math.sqrt(a * a + 4), v = 1 / s;
      return {
        q: [`For $x = [${a}; ${a}, ${a}, \\ldots]$, what is the limit of $q_k^2\\,|x - p_k/q_k|$ as $k \\to \\infty$?`, `$x = [${a}; ${a}, ${a}, \\ldots]$ について、$k \\to \\infty$ のときの $q_k^2\\,|x - p_k/q_k|$ の極限はいくらですか。`],
        a: { type: 'num', v, show: `\\tfrac{1}{\\sqrt{${a * a + 4}}}` },
        hint: ['Use the exact formula $q_k^2|x - p_k/q_k| = 1/(x_{k+1} + q_{k-1}/q_k)$, where $x_{k+1}$ is the tail $[a_{k+1}; a_{k+2}, \\ldots]$.', '厳密な式 $q_k^2|x - p_k/q_k| = 1/(x_{k+1} + q_{k-1}/q_k)$ を使います。$x_{k+1}$ は残りの部分 $[a_{k+1}; a_{k+2}, \\ldots]$ です。'],
        sol: [[`Every tail equals $x = \\tfrac{${a} + \\sqrt{${a * a + 4}}}{2}$, and $q_{k-1}/q_k$ tends to $1/x$ because the $q_k$ grow by the factor $x$.`, `どの残りの部分も $x = \\tfrac{${a} + \\sqrt{${a * a + 4}}}{2}$ に等しく、$q_k$ は $x$ 倍ずつ増えるので $q_{k-1}/q_k$ は $1/x$ に近づきます。`], [`So the limit is $1/(x + 1/x) = 1/\\sqrt{${a * a + 4}} = ${n(v, 4)}$. ${a === 1 ? 'For the golden ratio this is $1/\\sqrt5$, the largest possible: no number is harder to approximate.' : 'Larger digits make the limit smaller: the number is easier to approximate than the golden ratio.'}`, `したがって極限は $1/(x + 1/x) = 1/\\sqrt{${a * a + 4}} = ${n(v, 4)}$ です。${a === 1 ? '黄金比ではこれが $1/\\sqrt5$ で、考えられる最大値です。これより近似しにくい数はありません。' : '数字が大きいほど極限は小さく、黄金比より近似しやすい数です。'}`]],
        ...(a <= 2 ? { set: { num: a, n: 8 } } : {}),
      };
    },
  ];

  /* ---------------- cfrac-ford ---------------- */
  const DEN = [2, 4, 5, 8, 10, 16, 20, 25];
  const zoomFor = (q) => Math.min(14, Math.max(0, Math.round(2 * Math.log2(q * q / 5)) / 2));
  // a pair of Farey neighbours a/b < c/d in (0, 1), reached by a random Stern-Brocot walk of the given depth
  const neighbours = (r, depth) => { let l = [0, 1], h = [1, 1]; for (let i = 0; i < depth; i++) { const m = [l[0] + h[0], l[1] + h[1]]; if (r.chance(0.5)) l = m; else h = m; } return [l, h]; };
  const walkTo = (p, q) => { const out = []; let l = [0, 1], h = [1, 1]; for (let i = 0; i < 400; i++) { const m = [l[0] + h[0], l[1] + h[1]], s = Math.sign(p * m[1] - m[0] * q); out.push(s === 0 ? '=' : s < 0 ? 'L' : 'R'); if (s === 0) break; if (s < 0) h = m; else l = m; } return out; };
  const randFrac = (r, qlo, qhi) => { for (;;) { const q = r.int(qlo, qhi), p = r.int(1, q - 1); if (gcd(p, q) === 1) return [p, q]; } };
  Q['cfrac-ford'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.pick(DEN); let p = r.int(1, q - 1); while (gcd(p, q) !== 1) p = r.int(1, q - 1);
        return {
          q: [`What is the radius of the Ford circle that stands on $${frac(p, q)}$?`, `$${frac(p, q)}$ の上に立つフォードの円の半径はいくらですか。`],
          a: { type: 'num', v: 1 / (2 * q * q), show: `\\tfrac{1}{${2 * q * q}}` },
          hint: ['The circle on $p/q$ in lowest terms has diameter $1/q^2$.', '既約分数 $p/q$ の上の円の直径は $1/q^2$ です。'],
          sol: [[`$${frac(p, q)}$ is in lowest terms with $q = ${q}$, so the diameter is $1/${q}^2 = 1/${q * q}$.`, `$${frac(p, q)}$ は既約で $q = ${q}$ なので、直径は $1/${q}^2 = 1/${q * q}$ です。`], [`The radius is half of that, $\\tfrac1{${2 * q * q}} = ${n(1 / (2 * q * q), 6)}$: fractions with large denominators carry tiny circles.`, `半径はその半分の $\\tfrac1{${2 * q * q}} = ${n(1 / (2 * q * q), 6)}$ です。分母の大きい分数ほど小さな円をもちます。`]],
          set: { num: 0, x: p / q, zoom: zoomFor(q) },
        };
      }
      if (form === 1) {
        const [l, h] = neighbours(r, r.int(1, 5)), m = [l[0] + h[0], l[1] + h[1]];
        return {
          q: [`The Ford circles of $${frac(...l)}$ and $${frac(...h)}$ touch. Which fraction carries the largest circle in the gap between them?`, `$${frac(...l)}$ と $${frac(...h)}$ のフォードの円は接しています。その間のすきまで最も大きい円をもつ分数はどれですか。`],
          a: { type: 'num', v: m[0] / m[1], show: frac(...m) },
          hint: ['Touching circles are Farey neighbours; the fraction between them with the smallest denominator is their mediant.', '接する円はファレイ隣接で、その間で分母が最小の分数は中間数です。'],
          sol: [[`Check: $${l[0]} \\cdot ${h[1]} - ${h[0]} \\cdot ${l[1]} = ${l[0] * h[1] - h[0] * l[1]}$, so they are neighbours.`, `確認：$${l[0]} \\cdot ${h[1]} - ${h[0]} \\cdot ${l[1]} = ${l[0] * h[1] - h[0] * l[1]}$ なので隣接しています。`], [`The mediant is $\\tfrac{${l[0]} + ${h[0]}}{${l[1]} + ${h[1]}} = ${frac(...m)}$, with radius $\\tfrac1{2 \\cdot ${m[1]}^2}$; it touches both circles, and every other fraction between them has a larger denominator.`, `中間数は $\\tfrac{${l[0]} + ${h[0]}}{${l[1]} + ${h[1]}} = ${frac(...m)}$ で、半径は $\\tfrac1{2 \\cdot ${m[1]}^2}$ です。両方の円に接し、その間の他の分数はどれも分母がこれより大きくなります。`]],
        };
      }
      let A, B, touch = r.chance(0.5);
      if (touch) [A, B] = neighbours(r, r.int(1, 5));
      else { do { A = randFrac(r, 2, 9); B = randFrac(r, 2, 9); } while (Math.abs(A[0] * B[1] - B[0] * A[1]) <= 1); if (A[0] / A[1] > B[0] / B[1]) [A, B] = [B, A]; }
      const det = A[0] * B[1] - B[0] * A[1];
      return {
        q: [`Do the Ford circles of $${frac(...A)}$ and $${frac(...B)}$ touch?`, `$${frac(...A)}$ と $${frac(...B)}$ のフォードの円は接しますか。`],
        a: { type: 'choice', opts: [['Yes, they touch', 'はい、接します'], ['No, there is a gap between them', 'いいえ、間にすきまがあります'], ['They overlap', '重なります']], v: touch ? 0 : 1, fixed: true },
        hint: ['Compute $ad - bc$ for $a/b$ and $c/d$.', '$a/b$ と $c/d$ について $ad - bc$ を計算します。'],
        sol: [[`$ad - bc = ${A[0]} \\cdot ${B[1]} - ${B[0]} \\cdot ${A[1]} = ${det}$.`, `$ad - bc = ${A[0]} \\cdot ${B[1]} - ${B[0]} \\cdot ${A[1]} = ${det}$ です。`], [touch ? 'It is $\\pm1$, so the distance between the centres equals the sum of the radii: the circles touch. Ford circles never overlap.' : `It is not $\\pm1$, so the distance between the centres exceeds the sum of the radii by a positive amount: there is a gap. Ford circles never overlap.`, touch ? '$\\pm1$ なので、中心間の距離は半径の和に等しく、円は接します。フォードの円が重なることはありません。' : '$\\pm1$ ではないので、中心間の距離は半径の和より大きく、すきまがあります。フォードの円が重なることはありません。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let p, q, x, cut, d;
        for (;;) {
          [p, q] = randFrac(r, 3, 12); const rad = 1 / (2 * q * q);
          x = Math.round((p / q + r.sign() * rad * r.real(0.2, 1.8, 3)) * 1e4) / 1e4; d = Math.abs(x - p / q);
          if (x > 0.001 && x < 0.999 && Math.abs(d - rad) > 0.1 * rad) { cut = d < rad; break; }
        }
        return {
          q: [`Does the vertical line through $x = ${n(x, 4)}$ cut the Ford circle of $${frac(p, q)}$?`, `$x = ${n(x, 4)}$ を通る縦の線は、$${frac(p, q)}$ のフォードの円を切りますか。`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: cut ? 0 : 1, fixed: true },
          hint: ['The line cuts the circle exactly when $|x - p/q| < 1/(2q^2)$.', '線が円を切るのは、ちょうど $|x - p/q| < 1/(2q^2)$ のときです。'],
          sol: [[`$|x - ${frac(p, q)}| = |${n(x, 4)} - ${n(p / q, 5)}| = ${n(d, 5)}$ and the radius is $1/(2 \\cdot ${q}^2) = ${n(1 / (2 * q * q), 5)}$.`, `$|x - ${frac(p, q)}| = |${n(x, 4)} - ${n(p / q, 5)}| = ${n(d, 5)}$ で、半径は $1/(2 \\cdot ${q}^2) = ${n(1 / (2 * q * q), 5)}$ です。`], [cut ? `The distance is smaller, so the line cuts the circle, and by Legendre's theorem $${frac(p, q)}$ is a convergent of $${n(x, 4)}$.` : `The distance is larger, so the line misses the circle: $${frac(p, q)}$ is not that close to $${n(x, 4)}$.`, cut ? `距離のほうが小さいので線は円を切り、ルジャンドルの定理により $${frac(p, q)}$ は $${n(x, 4)}$ の近似分数です。` : `距離のほうが大きいので、線は円を通りません。$${frac(p, q)}$ はそれほど $${n(x, 4)}$ に近くありません。`]],
          set: { num: 0, x, zoom: zoomFor(q) },
        };
      }
      if (form === 1) {
        let p, q; do { [p, q] = randFrac(r, 3, 30); } while (walkTo(p, q).length > 16);
        const a = cf(p, q), steps = walkTo(p, q).length, w = walkTo(p, q).join('').replace('=', '');
        return {
          q: [`The Stern–Brocot walk starts with the interval $[\\tfrac01, \\tfrac11]$ and keeps replacing one end by the mediant. How many mediants are formed, counting $${frac(p, q)}$ itself, before the walk reaches $${frac(p, q)}$?`, `スターン・ブロコ木の歩みは区間 $[\\tfrac01, \\tfrac11]$ から始まり、一方の端を中間数で置き換えていきます。$${frac(p, q)}$ 自身を含めて、$${frac(p, q)}$ に着くまでに中間数はいくつ作られますか。`],
          a: { type: 'int', v: steps },
          hint: ['Expand $' + frac(p, q) + ' = [0; a_1, \\ldots, a_m]$; the walk takes $a_1 + \\cdots + a_m - 1$ steps.', '$' + frac(p, q) + ' = [0; a_1, \\ldots, a_m]$ と展開します。歩みは $a_1 + \\cdots + a_m - 1$ 歩です。'],
          sol: [[`$${frac(p, q)} = ${br(a)}$, so the turns are ${w ? `$\\mathrm{${w}}$` : 'none'} and then the mediant equals $${frac(p, q)}$.`, `$${frac(p, q)} = ${br(a)}$ なので、曲がる向きは ${w ? `$\\mathrm{${w}}$` : 'なく'}、その次の中間数が $${frac(p, q)}$ です。`], [`That is $${a.slice(1).join(' + ')} - 1 = ${steps}$ mediants: runs of turns of lengths $a_1 - 1, a_2, \\ldots, a_{m-1}, a_m - 1$, plus the final arrival.`, `中間数は $${a.slice(1).join(' + ')} - 1 = ${steps}$ 個です。曲がる向きの長さが $a_1 - 1, a_2, \\ldots, a_{m-1}, a_m - 1$ で、最後に到着の一つが加わります。`]],
          ...(10000 % q === 0 ? { set: { num: 0, x: p / q, k: Math.min(15, steps - 1), zoom: 0 } } : {}),
        };
      }
      let l, h; do { [l, h] = neighbours(r, r.int(2, 6)); } while (l[1] === h[1]);
      const m = [l[0] + h[0], l[1] + h[1]], side = r.chance(0.5) ? l : h, dd = side[0] * m[1] - m[0] * side[1];
      return {
        q: [`Exactly two Ford circles with smaller denominators touch the circle of $${frac(...m)}$. One of them stands on a fraction with denominator $${side[1]}$. What is its numerator?`, `$${frac(...m)}$ の円に接し、分母がそれより小さいフォードの円はちょうど二つあります。その一つは分母が $${side[1]}$ の分数の上に立っています。その分子はいくらですか。`],
        a: { type: 'int', v: side[0] },
        hint: [`You need $a$ with $|${m[0]} \\cdot ${side[1]} - a \\cdot ${m[1]}| = 1$.`, `$|${m[0]} \\cdot ${side[1]} - a \\cdot ${m[1]}| = 1$ となる $a$ を求めます。`],
        sol: [[`Tangency means $|${m[0]} \\cdot ${side[1]} - a \\cdot ${m[1]}| = 1$, that is $${m[1]}a = ${m[0] * side[1]} \\pm 1$.`, `接するとは $|${m[0]} \\cdot ${side[1]} - a \\cdot ${m[1]}| = 1$、つまり $${m[1]}a = ${m[0] * side[1]} \\pm 1$ ということです。`], [`Only $${m[0] * side[1]} ${dd > 0 ? '+' : '-'} 1 = ${side[0] * m[1]} = ${m[1]} \\cdot ${side[0]}$ is a multiple of $${m[1]}$, so $a = ${side[0]}$: $${frac(...side)}$ is one of the two parents of $${frac(...m)}$ in the Stern–Brocot tree, and $${frac(...m)}$ is the mediant of $${frac(...l)}$ and $${frac(...h)}$.`, `$${m[1]}$ の倍数になるのは $${m[0] * side[1]} ${dd > 0 ? '+' : '-'} 1 = ${side[0] * m[1]} = ${m[1]} \\cdot ${side[0]}$ だけなので $a = ${side[0]}$ です。$${frac(...side)}$ はスターン・ブロコ木での $${frac(...m)}$ の二つの親の一方で、$${frac(...m)}$ は $${frac(...l)}$ と $${frac(...h)}$ の中間数です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = [0, r.int(1, 3), r.int(1, 3), r.int(1, 3), r.int(1, 3), r.int(1, 3), r.int(2, 4)], k = r.int(1, 3);
        if (r.chance(0.5)) a[k + 1] = 1;
        const { p, q } = conv(a), X = p[p.length - 1], Y = q[q.length - 1], pk = p[k], qk = q[k];
        const cut = 2 * qk * Math.abs(X * qk - pk * Y) < Y, c = (qk * Math.abs(X * qk - pk * Y)) / Y;
        return {
          q: [`Let $x = ${br(a)}$. Does the vertical line through $x$ cut the Ford circle of the convergent $p_${k}/q_${k} = ${frac(pk, qk)}$?`, `$x = ${br(a)}$ とします。$x$ を通る縦の線は、近似分数 $p_${k}/q_${k} = ${frac(pk, qk)}$ のフォードの円を切りますか。`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: cut ? 0 : 1, fixed: true },
          hint: ['The line cuts it when $q_k^2|x - p_k/q_k| < 1/2$, and $q_k^2|x - p_k/q_k| = 1/(x_{k+1} + q_{k-1}/q_k)$ is below $1/a_{k+1}$.', '$q_k^2|x - p_k/q_k| < 1/2$ のとき切ります。$q_k^2|x - p_k/q_k| = 1/(x_{k+1} + q_{k-1}/q_k)$ は $1/a_{k+1}$ より小さい値です。'],
          sol: [[a[k + 1] >= 2 ? `The next digit is $a_${k + 1} = ${a[k + 1]} \\ge 2$, so $q_${k}^2|x - p_${k}/q_${k}| < 1/a_${k + 1} \\le 1/2$ without further work.` : `The next digit is $a_${k + 1} = 1$, so the quick bound $1/a_${k + 1} = 1$ decides nothing and the exact value is needed.`, a[k + 1] >= 2 ? `次の数字は $a_${k + 1} = ${a[k + 1]} \\ge 2$ なので、計算するまでもなく $q_${k}^2|x - p_${k}/q_${k}| < 1/a_${k + 1} \\le 1/2$ です。` : `次の数字は $a_${k + 1} = 1$ なので、簡単な評価 $1/a_${k + 1} = 1$ では決まらず、厳密な値が必要です。`],
            [`Here $x = ${frac(X, Y)}$ and $q_${k}^2|x - p_${k}/q_${k}| = ${n(c, 4)}$, which is ${cut ? 'below' : 'above'} $\\tfrac12$.`, `ここで $x = ${frac(X, Y)}$ で、$q_${k}^2|x - p_${k}/q_${k}| = ${n(c, 4)}$ は $\\tfrac12$ より${cut ? '小さい' : '大きい'}値です。`],
            [cut ? 'So the line cuts the circle.' : 'So the line misses the circle; then the neighbouring convergent must be cut, since of two consecutive convergents at least one is.', cut ? 'したがって線は円を切ります。' : 'したがって線は円を通りません。連続する二つの近似分数の少なくとも一方は切られるので、隣の近似分数の円は切られます。']],
        };
      }
      if (form === 1) {
        let p, q; do { [p, q] = randFrac(r, 5, 40); } while (walkTo(p, q).length > 30);
        const w = walkTo(p, q), R = w.filter((d) => d === 'R').length, a = cf(p, q);
        return {
          q: [`On the Stern–Brocot walk from $[\\tfrac01, \\tfrac11]$ to $${frac(p, q)}$, how many times does the walk turn right (towards larger fractions)?`, `$[\\tfrac01, \\tfrac11]$ から $${frac(p, q)}$ へのスターン・ブロコ木の歩みで、右（大きい分数の方）に曲がるのは何回ですか。`],
          a: { type: 'int', v: R },
          hint: ['The turns are $\\mathrm L^{a_1 - 1}\\mathrm R^{a_2}\\mathrm L^{a_3}\\cdots$, with the last run one shorter.', '曲がる向きは $\\mathrm L^{a_1 - 1}\\mathrm R^{a_2}\\mathrm L^{a_3}\\cdots$ で、最後の連続は一つ短くなります。'],
          sol: [[`$${frac(p, q)} = ${br(a)}$, with $m = ${a.length - 1}$ digits after the $0$.`, `$${frac(p, q)} = ${br(a)}$ で、$0$ のあとの数字は $m = ${a.length - 1}$ 個です。`], [`The R runs have lengths $a_2, a_4, \\ldots$, the last run being one shorter: the turns are $\\mathrm{${w.join('').replace('=', '') || '\\varnothing'}}$, with $${R}$ R's.`, `R の連続の長さは $a_2, a_4, \\ldots$ で、最後の連続は一つ短くなります。曲がる向きは $\\mathrm{${w.join('').replace('=', '') || '\\varnothing'}}$ で、R は $${R}$ 回です。`]],
        };
      }
      const [l, h] = neighbours(r, r.int(1, 6)), s = l[1] + h[1];
      return {
        q: [`The Ford circles of $${frac(...l)}$ and $${frac(...h)}$ touch. What is the radius of the circle that touches both of them and the axis, between them?`, `$${frac(...l)}$ と $${frac(...h)}$ のフォードの円は接しています。その間にあって、両方と軸に接する円の半径はいくらですか。`],
        a: { type: 'num', v: 1 / (2 * s * s), show: `\\tfrac{1}{${2 * s * s}}` },
        hint: ['That circle is itself a Ford circle: the one of the mediant.', 'その円もフォードの円で、中間数の円です。'],
        sol: [[`The circle between two touching Ford circles that touches both is the Ford circle of their mediant $${frac(l[0] + h[0], s)}$.`, `接する二つのフォードの円の間で両方に接する円は、中間数 $${frac(l[0] + h[0], s)}$ のフォードの円です。`], [`Its radius is $1/(2 \\cdot ${s}^2) = \\tfrac1{${2 * s * s}} = ${n(1 / (2 * s * s), 6)}$. Repeating this forever fills the gaps with the circles of all the fractions, each appearing exactly once.`, `その半径は $1/(2 \\cdot ${s}^2) = \\tfrac1{${2 * s * s}} = ${n(1 / (2 * s * s), 6)}$ です。これを限りなく繰り返すと、すきまはすべての分数の円で埋まり、どの分数もちょうど一度ずつ現れます。`]],
      };
    },
  ];

  /* ---------------- cfrac-gauss ---------------- */
  const LN2 = Math.LN2;
  // exact digits of sqrt(D): a0 and one period, by the integer recurrence for (sqrt D + P)/Q
  function surd(D) {
    let a0 = Math.floor(Math.sqrt(D)); while (a0 * a0 > D) a0--; while ((a0 + 1) * (a0 + 1) <= D) a0++;
    let P = -a0, Qd = 1; const block = [];
    do { const Q1 = (D - P * P) / Qd, k = Math.floor((a0 - P) / Q1); block.push(k); P = -P - k * Q1; Qd = Q1; } while (!(P === -a0 && Qd === 1) && block.length < 200);
    return { a0, block };
  }
  function pellOf(D) {
    const { a0, block } = surd(D), l = block.length, a = [a0, ...block, ...block], { p, q } = conv(a.slice(0, 2 * l));
    return { a0, block, l, neg: l % 2 ? [p[l - 1], q[l - 1]] : null, pos: l % 2 ? [p[2 * l - 1], q[2 * l - 1]] : [p[l - 1], q[l - 1]] };
  }
  const PELL_D = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35];
  const START = { 2: 1, 3: 2, 7: 3, 13: 4 };
  Q['cfrac-gauss'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let p, q; do { q = r.pick([8, 10, 16, 20, 25, 40, 50, 80, 100, 125]); p = r.int(2, q - 1); } while (gcd(p, q) !== 1);
        const k = Math.floor(q / p), m = q % p;
        return {
          q: [`Compute $G(${frac(p, q)})$ for the Gauss map $G(x) = 1/x - \\lfloor 1/x \\rfloor$.`, `ガウス写像 $G(x) = 1/x - \\lfloor 1/x \\rfloor$ について、$G(${frac(p, q)})$ を求めてください。`],
          a: { type: 'num', v: m / p, show: frac(m, p) },
          hint: ['$1/x = ' + frac(q, p) + '$; remove its integer part.', '$1/x = ' + frac(q, p) + '$ で、その整数部分を取り除きます。'],
          sol: [[`$1/x = \\tfrac{${q}}{${p}} = ${k} + \\tfrac{${m}}{${p}}$, since $${q} = ${k} \\cdot ${p} + ${m}$.`, `$${q} = ${k} \\cdot ${p} + ${m}$ なので $1/x = \\tfrac{${q}}{${p}} = ${k} + \\tfrac{${m}}{${p}}$ です。`], [`So $G(${frac(p, q)}) = ${frac(m, p)}$ and the first digit is $a_1 = ${k}$: one step of Euclid's algorithm, with a smaller denominator each time until the orbit reaches $0$.`, `したがって $G(${frac(p, q)}) = ${frac(m, p)}$ で、最初の数字は $a_1 = ${k}$ です。これはユークリッドの互除法の一歩で、分母は毎回小さくなり、軌道はいずれ $0$ に達します。`]],
          set: { start: 0, x0: p / q },
        };
      }
      if (form === 1) {
        let x, k; do { x = r.int(15, 980) / 1000; k = Math.floor(1 / x); } while (Math.abs(1 / x - Math.round(1 / x)) < 0.02);
        return {
          q: [`The Gauss map is applied to $x = ${n(x, 3)}$. On which branch $k$, that is, what is the digit $a_1 = \\lfloor 1/x \\rfloor$?`, `ガウス写像を $x = ${n(x, 3)}$ に施します。どの枝 $k$ に乗りますか。つまり数字 $a_1 = \\lfloor 1/x \\rfloor$ はいくらですか。`],
          a: { type: 'int', v: k },
          hint: ['Branch $k$ covers $\\tfrac1{k+1} < x \\le \\tfrac1k$.', '枝 $k$ は $\\tfrac1{k+1} < x \\le \\tfrac1k$ を受けもちます。'],
          sol: [[`$1/${n(x, 3)} = ${n(1 / x, 4)}$, whose integer part is $${k}$.`, `$1/${n(x, 3)} = ${n(1 / x, 4)}$ で、整数部分は $${k}$ です。`], [`Indeed $\\tfrac1{${k + 1}} = ${n(1 / (k + 1), 4)} < ${n(x, 3)} \\le \\tfrac1{${k}} = ${n(1 / k, 4)}$, so the orbit is on branch $${k}$ and $G(x) = ${n(1 / x - k, 4)}$.`, `実際 $\\tfrac1{${k + 1}} = ${n(1 / (k + 1), 4)} < ${n(x, 3)} \\le \\tfrac1{${k}} = ${n(1 / k, 4)}$ なので軌道は枝 $${k}$ に乗り、$G(x) = ${n(1 / x - k, 4)}$ です。`]],
          set: { start: 0, x0: x },
        };
      }
      const t = r.int(0, 10) / 10, g = 1 / ((1 + t) * LN2);
      return {
        q: [`What is the Gauss density $g(x) = \\dfrac{1}{(1 + x)\\ln 2}$ at $x = ${n(t, 1)}$? Three decimals.`, `ガウス密度 $g(x) = \\dfrac{1}{(1 + x)\\ln 2}$ の $x = ${n(t, 1)}$ での値はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: g, tol: 0.0015 },
        hint: ['$\\ln 2 = 0.6931$.', '$\\ln 2 = 0.6931$ です。'],
        sol: [[`$g(${n(t, 1)}) = 1/(${n(1 + t, 1)} \\times 0.6931) = ${n(g, 3)}$.`, `$g(${n(t, 1)}) = 1/(${n(1 + t, 1)} \\times 0.6931) = ${n(g, 3)}$ です。`], [`The density falls from $1/\\ln2 = 1.443$ at $0$ to $1/(2\\ln2) = 0.721$ at $1$: typical orbits of $G$ spend twice as long near $0$, where large digits are made, as near $1$.`, `密度は $0$ での $1/\\ln2 = 1.443$ から $1$ での $1/(2\\ln2) = 0.721$ まで下がります。$G$ の典型的な軌道は、大きな数字が生まれる $0$ の近くに、$1$ の近くの 2 倍の時間とどまります。`]],
        set: { view: 0, n: 8 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const PTS = [[0, 1], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [1, 1]];
        let i = r.int(0, 5), j = r.int(i + 1, 6); const [a, b] = [PTS[i], PTS[j]], va = a[0] / a[1], vb = b[0] / b[1], m = Math.log2((1 + vb) / (1 + va));
        return {
          q: [`What is the Gauss measure $\\mu([\\alpha, \\beta]) = \\log_2\\dfrac{1 + \\beta}{1 + \\alpha}$ of the interval $[${frac(...a)}, ${frac(...b)}]$? Four decimals.`, `区間 $[${frac(...a)}, ${frac(...b)}]$ のガウス測度 $\\mu([\\alpha, \\beta]) = \\log_2\\dfrac{1 + \\beta}{1 + \\alpha}$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: m, tol: 0.00015 },
          hint: ['It is the integral of $1/((1 + x)\\ln 2)$ from $\\alpha$ to $\\beta$.', '$\\alpha$ から $\\beta$ までの $1/((1 + x)\\ln 2)$ の積分です。'],
          sol: [[`$\\dfrac{1 + ${frac(...b)}}{1 + ${frac(...a)}} = ${frac((b[1] + b[0]) * a[1], (a[1] + a[0]) * b[1])}$.`, `$\\dfrac{1 + ${frac(...b)}}{1 + ${frac(...a)}} = ${frac((b[1] + b[0]) * a[1], (a[1] + a[0]) * b[1])}$ です。`], [`$\\log_2$ of that is $${n(m, 4)}$, against a length of $${n(vb - va, 4)}$: the Gauss measure weights the left end more heavily.`, `その $\\log_2$ は $${n(m, 4)}$ で、長さ $${n(vb - va, 4)}$ と比べると、ガウス測度は左端の方を重く数えます。`]],
          set: { view: 0, n: 8 },
        };
      }
      if (form === 1) {
        const k = r.int(1, 9), v = -Math.log2(1 - 1 / ((k + 1) * (k + 1)));
        return {
          q: [`For almost every $x$, what fraction of the digits of its continued fraction equal $${k}$? Four decimals.`, `ほとんどすべての $x$ について、その連分数の数字のうち $${k}$ に等しいものの割合はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00015 },
          hint: ['The digit is $k$ when $x_n$ lies in $(\\tfrac1{k+1}, \\tfrac1k]$; by the ergodic theorem the frequency is the Gauss measure of that interval.', '数字が $k$ になるのは $x_n$ が $(\\tfrac1{k+1}, \\tfrac1k]$ にあるときで、エルゴード定理によりその頻度はこの区間のガウス測度です。'],
          sol: [[`$\\mu\\bigl((\\tfrac1{${k + 1}}, \\tfrac1{${k}}]\\bigr) = \\log_2\\dfrac{1 + 1/${k}}{1 + 1/${k + 1}} = -\\log_2\\Bigl(1 - \\dfrac{1}{${(k + 1) * (k + 1)}}\\Bigr)$.`, `$\\mu\\bigl((\\tfrac1{${k + 1}}, \\tfrac1{${k}}]\\bigr) = \\log_2\\dfrac{1 + 1/${k}}{1 + 1/${k + 1}} = -\\log_2\\Bigl(1 - \\dfrac{1}{${(k + 1) * (k + 1)}}\\Bigr)$ です。`], [`That is $${n(v, 4)}$, the Gauss–Kuzmin law. ${k === 1 ? 'About 41.5% of all digits are 1.' : `It falls off like $1/k^2$, so large digits are rare but keep occurring.`}`, `これは $${n(v, 4)}$ で、ガウス・クズミンの法則です。${k === 1 ? '数字全体のおよそ 41.5% が 1 です。' : 'およそ $1/k^2$ のように減るので、大きな数字はまれですが、現れ続けます。'}`]],
          set: { view: 1, n: 8 },
        };
      }
      const k = r.int(1, 8), v = (Math.sqrt(k * k + 4) - k) / 2;
      return {
        q: [`The branch $k = ${k}$ of the Gauss map, $G(x) = 1/x - ${k}$, crosses the diagonal $G(x) = x$ once. At which $x$?`, `ガウス写像の枝 $k = ${k}$、$G(x) = 1/x - ${k}$ は対角線 $G(x) = x$ と一度交わります。それはどの $x$ ですか。`],
        a: { type: 'num', v, show: `\\tfrac{\\sqrt{${k * k + 4}} - ${k}}{2}` },
        hint: ['Solve $x = 1/x - k$, that is $x^2 + kx - 1 = 0$, for the root in $(0, 1)$.', '$x = 1/x - k$、つまり $x^2 + kx - 1 = 0$ を $(0, 1)$ の根について解きます。'],
        sol: [[`$x^2 + ${k}x - 1 = 0$ gives $x = \\tfrac{-${k} + \\sqrt{${k * k + 4}}}{2} = ${n(v, 5)}$.`, `$x^2 + ${k}x - 1 = 0$ から $x = \\tfrac{-${k} + \\sqrt{${k * k + 4}}}{2} = ${n(v, 5)}$ です。`], [`A fixed point of $G$ has every digit equal to $${k}$: it is $[0; ${k}, ${k}, ${k}, \\ldots]$, a quadratic irrational, as Lagrange's theorem requires.${k === 1 ? ' For $k = 1$ it is $1/\\varphi = 0.618$.' : ''}`, `$G$ の不動点はすべての数字が $${k}$ で、$[0; ${k}, ${k}, ${k}, \\ldots]$ です。ラグランジュの定理のとおり二次無理数です。${k === 1 ? '$k = 1$ では $1/\\varphi = 0.618$ です。' : ''}`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const D = r.pick(PELL_D), P = pellOf(D), [x, y] = P.pos;
        return {
          q: [`Use the continued fraction of $\\sqrt{${D}}$ to find the smallest positive solution $(p, q)$ of Pell's equation $p^2 - ${D}q^2 = 1$.`, `$\\sqrt{${D}}$ の連分数を使って、ペル方程式 $p^2 - ${D}q^2 = 1$ の最小の正の解 $(p, q)$ を求めてください。`],
          a: { type: 'tuple', v: [x, y], labels: ['$p$', '$q$'], tol: 0.5 },
          hint: ['The expansion is $[a_0; \\overline{a_1, \\ldots, a_\\ell}]$. The convergent $p_{\\ell-1}/q_{\\ell-1}$ gives $p^2 - Dq^2 = (-1)^\\ell$; if $\\ell$ is odd, go one more period.', '展開は $[a_0; \\overline{a_1, \\ldots, a_\\ell}]$ です。近似分数 $p_{\\ell-1}/q_{\\ell-1}$ は $p^2 - Dq^2 = (-1)^\\ell$ を与えます。$\\ell$ が奇数なら、もう一周期進みます。'],
          sol: [[`$\\sqrt{${D}} = [${P.a0}; \\overline{${P.block.join(',')}}]$, with period $\\ell = ${P.l}$.`, `$\\sqrt{${D}} = [${P.a0}; \\overline{${P.block.join(',')}}]$ で、周期は $\\ell = ${P.l}$ です。`],
            [P.neg ? `The period is odd: $p_${P.l - 1}/q_${P.l - 1} = ${P.neg[0]}/${P.neg[1]}$ gives $${P.neg[0]}^2 - ${D} \\cdot ${P.neg[1]}^2 = -1$, so continue to the end of the second period.` : `The period is even, so the convergent at the end of the first period already gives $+1$.`, P.neg ? `周期は奇数です。$p_${P.l - 1}/q_${P.l - 1} = ${P.neg[0]}/${P.neg[1]}$ は $${P.neg[0]}^2 - ${D} \\cdot ${P.neg[1]}^2 = -1$ を与えるので、二周期目の終わりまで進みます。` : '周期は偶数なので、一周期目の終わりの近似分数がすでに $+1$ を与えます。'],
            [`$${x}^2 - ${D} \\cdot ${y}^2 = ${x * x} - ${D * y * y} = 1$, and every other solution comes from powers of $${x} + ${y}\\sqrt{${D}}$.`, `$${x}^2 - ${D} \\cdot ${y}^2 = ${x * x} - ${D * y * y} = 1$ で、他のすべての解は $${x} + ${y}\\sqrt{${D}}$ のべきから得られます。`]],
          ...(START[D] ? { set: { start: START[D] } } : {}),
        };
      }
      if (form === 1) {
        const D = r.pick(PELL_D), S = surd(D);
        return {
          q: [`The continued fraction of $\\sqrt{${D}}$ is eventually periodic. What is the length of its period?`, `$\\sqrt{${D}}$ の連分数はいずれ周期的になります。その周期の長さはいくらですか。`],
          a: { type: 'int', v: S.block.length },
          hint: ['Iterate $x \\mapsto 1/(x - \\lfloor x \\rfloor)$ exactly, writing each value as $(\\sqrt D + P)/Q$ with integers.', '各値を整数を使って $(\\sqrt D + P)/Q$ と書き、$x \\mapsto 1/(x - \\lfloor x \\rfloor)$ を厳密に繰り返します。'],
          sol: [[`$a_0 = ${S.a0}$, then the digits run $${S.block.join(', ')}$ and the pair $(P, Q)$ returns to $(-${S.a0}, 1)$.`, `$a_0 = ${S.a0}$ で、そのあと数字は $${S.block.join(', ')}$ と進み、組 $(P, Q)$ が $(-${S.a0}, 1)$ に戻ります。`], [`So $\\sqrt{${D}} = [${S.a0}; \\overline{${S.block.join(',')}}]$ with period $${S.block.length}$. The period always ends in $2a_0 = ${2 * S.a0}$ and is a palindrome before that.`, `したがって $\\sqrt{${D}} = [${S.a0}; \\overline{${S.block.join(',')}}]$ で、周期は $${S.block.length}$ です。周期は必ず $2a_0 = ${2 * S.a0}$ で終わり、その手前は回文になっています。`]],
          ...(START[D] ? { set: { start: START[D] } } : {}),
        };
      }
      const k = r.int(1, 6);
      if (r.chance(0.5)) {
        return {
          q: [`On branch $k = ${k}$ the Gauss map is $G(y) = 1/y - ${k}$. Write its inverse: the point $y$ with $G(y) = x$ and first digit $${k}$, as a function of $x$.`, `枝 $k = ${k}$ ではガウス写像は $G(y) = 1/y - ${k}$ です。その逆、つまり $G(y) = x$ で最初の数字が $${k}$ の点 $y$ を、$x$ の関数として書いてください。`],
          a: { type: 'expr', v: `1/(${k} + x)`, vars: ['x'], dom: { x: [0.05, 0.95] }, lhs: ['$y =$', '$y =$'] },
          hint: ['Solve $1/y - k = x$ for $y$.', '$1/y - k = x$ を $y$ について解きます。'],
          sol: [[`$1/y = ${k} + x$, so $y = \\dfrac{1}{${k} + x}$.`, `$1/y = ${k} + x$ なので $y = \\dfrac{1}{${k} + x}$ です。`], [`This puts the digit $${k}$ in front: if $x = [0; a_1, a_2, \\ldots]$ then $y = [0; ${k}, a_1, a_2, \\ldots]$. Summing over all branches gives the transfer operator $(\\mathcal P f)(x) = \\sum_k f\\bigl(\\tfrac1{k+x}\\bigr)\\tfrac{1}{(k+x)^2}$.`, `これは数字 $${k}$ を先頭に付け加えます。$x = [0; a_1, a_2, \\ldots]$ なら $y = [0; ${k}, a_1, a_2, \\ldots]$ です。すべての枝について足し合わせると、転送作用素 $(\\mathcal P f)(x) = \\sum_k f\\bigl(\\tfrac1{k+x}\\bigr)\\tfrac{1}{(k+x)^2}$ が得られます。`]],
        };
      }
      return {
        q: [`For $x_0$ uniform on $(0, 1)$, the part of the density of $x_1 = G(x_0)$ that comes from branch $k = ${k}$ is $|y'(x)|$, where $y(x) = 1/(${k} + x)$ is the inverse branch. Write it as a function of $x$.`, `$x_0$ が $(0, 1)$ 上で一様なとき、$x_1 = G(x_0)$ の密度のうち枝 $k = ${k}$ から来る部分は $|y'(x)|$ です。ここで $y(x) = 1/(${k} + x)$ は逆の枝です。これを $x$ の関数として書いてください。`],
        a: { type: 'expr', v: `1/(${k} + x)^2`, vars: ['x'], dom: { x: [0.05, 0.95] }, lhs: ['$|y\'(x)| =$', '$|y\'(x)| =$'] },
        hint: ['Differentiate $(k + x)^{-1}$.', '$(k + x)^{-1}$ を微分します。'],
        sol: [[`$y'(x) = -\\dfrac{1}{(${k} + x)^2}$, so $|y'(x)| = \\dfrac{1}{(${k} + x)^2}$.`, `$y'(x) = -\\dfrac{1}{(${k} + x)^2}$ なので $|y'(x)| = \\dfrac{1}{(${k} + x)^2}$ です。`], [`Adding all branches, $x_1$ has density $f_1(x) = \\sum_{k \\ge 1} \\dfrac{1}{(k + x)^2}$, equal to $\\pi^2/6$ at $0$ and $\\pi^2/6 - 1$ at $1$; it is already close to the Gauss density, and Kuzmin's theorem says $f_n$ converges to it.`, `すべての枝を足すと、$x_1$ の密度は $f_1(x) = \\sum_{k \\ge 1} \\dfrac{1}{(k + x)^2}$ で、$0$ で $\\pi^2/6$、$1$ で $\\pi^2/6 - 1$ です。これはすでにガウス密度に近く、クズミンの定理は $f_n$ がそれに収束することを述べています。`]],
        set: { view: 0, n: 1 },
      };
    },
  ];
})();
