'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PRIMES = [5, 13, 17, 29, 37, 41];
  const v2 = (p) => `(${n(p[0])}, ${n(p[1])})`;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1], cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const sqrtTeX = (k) => { const r = Math.round(Math.sqrt(k)); return r * r === k ? String(r) : `\\sqrt{${k}}`; };
  function gauss(b1, b2) {
    b1 = [...b1]; b2 = [...b2]; const ops = [];
    if (dot(b1, b1) > dot(b2, b2)) { [b1, b2] = [b2, b1]; ops.push(['swap']); }
    for (let it = 0; it < 100; it++) {
      const m = Math.round(dot(b1, b2) / dot(b1, b1) + 1e-12);
      if (m !== 0) { b2 = [b2[0] - m * b1[0], b2[1] - m * b1[1]]; ops.push(['sub', m]); }
      if (dot(b2, b2) < dot(b1, b1)) { [b1, b2] = [b2, b1]; ops.push(['swap']); } else break;
    }
    return { b1, b2, ops };
  }
  // a random integer basis inside the controls' range with 1 <= |det| <= dmax that is not already reduced
  function badBasis(r, dmax = 6) {
    for (;;) {
      const b1 = [r.int(-4, 4), r.int(-3, 3)], b2 = [r.int(-4, 4), r.int(-3, 3)], d = Math.abs(cross(b1, b2));
      if (d < 1 || d > dmax) continue;
      const g = gauss(b1, b2); if (g.ops.length >= 2) return { b1, b2, d, g };
    }
  }
  const sqrtM1 = (p) => { for (let u = 2; u < p; u++) if ((u * u + 1) % p === 0) return u; return 0; };
  function twoSq(p) { for (let a = 1; a * a < p; a++) { const b = Math.round(Math.sqrt(p - a * a)); if (b * b === p - a * a && a <= b) return [a, b]; } return null; }

  /* ---------------- geonum-minkowski ---------------- */
  Q['geonum-minkowski'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let b1, b2, d; do { b1 = [r.int(-3, 3), r.int(-3, 3)]; b2 = [r.int(-3, 3), r.int(-3, 3)]; d = cross(b1, b2); } while (d === 0);
        return {
          q: [`A lattice in the plane has basis $b_1 = ${v2(b1)}$ and $b_2 = ${v2(b2)}$. What is its determinant $\\det L$ (the area of a fundamental cell)?`, `平面の格子の基底が $b_1 = ${v2(b1)}$、$b_2 = ${v2(b2)}$ です。行列式 $\\det L$（基本網目の面積）はいくらですか。`],
          a: { type: 'int', v: Math.abs(d) },
          hint: ['The area of the parallelogram spanned by $(a,b)$ and $(c,d)$ is $|ad - bc|$.', '$(a,b)$ と $(c,d)$ が張る平行四辺形の面積は $|ad - bc|$ です。'],
          sol: [[`$ad - bc = ${n(b1[0])}\\cdot${n(b2[1])} - ${n(b1[1])}\\cdot${n(b2[0])} = ${d}$.`, `$ad - bc = ${n(b1[0])}\\cdot${n(b2[1])} - ${n(b1[1])}\\cdot${n(b2[0])} = ${d}$ です。`],
            [`The determinant is the absolute value, $${Math.abs(d)}$: every basis of the same lattice gives this same area.`, `行列式はその絶対値 $${Math.abs(d)}$ です。同じ格子のどの基底でも、この面積は変わりません。`]],
          set: { mode: 0, b1x: b1[0], b1y: b1[1], b2x: b2[0], b2y: b2[1] },
        };
      }
      if (form === 1) {
        const p = r.int(1, 3), q = r.int(1, 3), s = r.int(-2, 2), D = p * q;
        return {
          q: [`The lattice spanned by $(${p}, 0)$ and $(${s}, ${q})$ has determinant $${D}$. A centrally symmetric convex body $K$ in the plane is certain to contain a nonzero lattice point once its area exceeds what number?`, `$(${p}, 0)$ と $(${s}, ${q})$ が張る格子の行列式は $${D}$ です。平面の中心対称な凸体 $K$ は、面積がいくつを超えれば必ず 0 でない格子点を含みますか。`],
          a: { type: 'num', v: 4 * D },
          hint: ['Minkowski\'s theorem in dimension $n$ needs volume above $2^n \\det L$.', '$n$ 次元のミンコフスキーの定理では、体積が $2^n \\det L$ を超えることが必要です。'],
          sol: [[`In the plane $n = 2$, so the bound is $2^2 \\det L = 4 \\cdot ${D}$.`, `平面では $n = 2$ なので、限界は $2^2 \\det L = 4 \\cdot ${D}$ です。`], [`Any such body with area above $${4 * D}$ holds a nonzero lattice point; the factor 4 comes from shrinking $K$ by $\\tfrac12$ before folding it into a cell.`, `面積が $${4 * D}$ を超えるそのような凸体は、0 でない格子点を含みます。4 という因子は、網目に集める前に $K$ を $\\tfrac12$ 倍に縮めることから来ます。`]],
          set: { mode: 0, b1x: p, b1y: 0, b2x: s, b2y: q },
        };
      }
      const a = r.step(1.5, 3.5, 0.5), b = r.step(0.5, 1.5, 0.25), D = r.pick([1, 1.5, 2, 2.5]), area = Math.PI * a * b, forced = area > 4 * D;
      return {
        q: [`An ellipse centered at the origin has semi-axes $${n(a)}$ and $${n(b)}$. For a lattice with $\\det L = ${n(D)}$, does Minkowski's theorem force a nonzero lattice point inside it?`, `原点を中心とする楕円の半軸が $${n(a)}$ と $${n(b)}$ です。$\\det L = ${n(D)}$ の格子について、ミンコフスキーの定理はその内部に 0 でない格子点があることを保証しますか。`],
        a: { type: 'choice', fixed: true, opts: [['Yes: its area exceeds $4\\det L$', 'はい：面積が $4\\det L$ を超える'], ['No: its area is at most $4\\det L$, so the theorem says nothing', 'いいえ：面積が $4\\det L$ 以下なので、定理からは何も言えない']], v: forced ? 0 : 1 },
        hint: ['Compare $\\pi ab$ with $4\\det L$.', '$\\pi ab$ と $4\\det L$ を比べます。'],
        sol: [[`$\\pi ab = \\pi\\cdot${n(a)}\\cdot${n(b)} \\approx ${n(area, 3)}$ and $4\\det L = ${n(4 * D)}$.`, `$\\pi ab = \\pi\\cdot${n(a)}\\cdot${n(b)} \\approx ${n(area, 3)}$、$4\\det L = ${n(4 * D)}$ です。`],
          [forced ? 'The area is larger, so a nonzero lattice point is forced, whatever the lattice looks like.' : 'The area is not larger, so nothing is forced; the ellipse may or may not contain a lattice point, depending on the lattice.', forced ? '面積のほうが大きいので、格子の形によらず 0 でない格子点が必ず入ります。' : '面積は大きくないので、何も保証されません。楕円が格子点を含むかどうかは格子しだいです。']],
        set: { mode: 0, b1x: 1, b1y: 0, b2x: 0, b2y: D, ea: a, eb: b, eang: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const D = r.pick([1, 2, 3, 4, 5, 6]), rho = 2 * Math.sqrt(D / Math.PI);
        return {
          q: [`A lattice has $\\det L = ${D}$. What is the smallest radius $\\rho$ for which Minkowski's theorem guarantees a nonzero lattice point in the closed disc $x^2 + y^2 \\le \\rho^2$? Three decimals.`, `格子の行列式が $\\det L = ${D}$ です。閉円板 $x^2 + y^2 \\le \\rho^2$ に 0 でない格子点があることをミンコフスキーの定理が保証する最小の半径 $\\rho$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: rho, tol: 0.0015, show: `2\\sqrt{${D}/\\pi}` },
          hint: ['For a compact body, area equal to $4\\det L$ is already enough.', 'コンパクトな凸体なら、面積がちょうど $4\\det L$ でも十分です。'],
          sol: [[`Set $\\pi\\rho^2 = 4\\det L = ${4 * D}$.`, `$\\pi\\rho^2 = 4\\det L = ${4 * D}$ とおきます。`], [`Then $\\rho = 2\\sqrt{${D}/\\pi} \\approx ${n(rho, 4)}$. So every lattice of determinant $${D}$ has a nonzero vector no longer than this: a bound on $\\lambda_1$.`, `すると $\\rho = 2\\sqrt{${D}/\\pi} \\approx ${n(rho, 4)}$ です。行列式 $${D}$ のどの格子にも、これより長くない 0 でないベクトルがあります。$\\lambda_1$ の上界です。`]],
        };
      }
      if (form === 1) {
        const p = r.int(1, 3), q = r.int(1, 3), s = r.int(-2, 2), D = p * q, a = r.pick([2, 2.5, 3, 3.5, 4]), b = 4 * D / (Math.PI * a);
        return {
          q: [`The lattice is spanned by $(${p}, 0)$ and $(${s}, ${q})$. An ellipse centered at $0$ has one semi-axis $a = ${n(a)}$. How long must the other semi-axis $b$ be, at least, for Minkowski's theorem to force a nonzero lattice point into the closed ellipse? Three decimals.`, `格子は $(${p}, 0)$ と $(${s}, ${q})$ で張られています。$0$ を中心とする楕円の一方の半軸は $a = ${n(a)}$ です。閉じた楕円に 0 でない格子点があることをミンコフスキーの定理が保証するには、もう一方の半軸 $b$ は少なくともいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: b, tol: 0.0015 },
          hint: ['First find $\\det L$, then solve $\\pi ab = 4\\det L$.', 'まず $\\det L$ を求め、次に $\\pi ab = 4\\det L$ を解きます。'],
          sol: [[`$\\det L = ${p}\\cdot${q} - 0\\cdot${s} = ${D}$, so we need $\\pi ab \\ge ${4 * D}$.`, `$\\det L = ${p}\\cdot${q} - 0\\cdot${s} = ${D}$ なので、$\\pi ab \\ge ${4 * D}$ が必要です。`],
            [`$b = ${4 * D}/(\\pi\\cdot${n(a)}) \\approx ${n(b, 4)}$. Stretching the ellipse further in one direction lets it be thinner in the other: only the area matters.`, `$b = ${4 * D}/(\\pi\\cdot${n(a)}) \\approx ${n(b, 4)}$ です。一方向に長くすれば、もう一方向は細くてかまいません。効くのは面積だけです。`]],
          set: { mode: 0, b1x: p, b1y: 0, b2x: s, b2y: q, ea: a, eb: Math.min(4, Math.ceil(b * 20) / 20), eang: 0 },
        };
      }
      const k = r.int(0, PRIMES.length - 1), p = PRIMES[k], u = sqrtM1(p);
      return {
        q: [`To write $p = ${p}$ as a sum of two squares, the proof uses an integer $u$ with $u^2 \\equiv -1 \\pmod{${p}}$. What is the smallest such $u$ with $1 < u < ${p}$?`, `$p = ${p}$ を二つの平方の和で書くために、証明では $u^2 \\equiv -1 \\pmod{${p}}$ を満たす整数 $u$ を使います。$1 < u < ${p}$ でそのような最小の $u$ はいくらですか。`],
        a: { type: 'int', v: u },
        hint: ['Try $u = 2, 3, 4, \\dots$ and check whether $u^2 + 1$ is divisible by $p$.', '$u = 2, 3, 4, \\dots$ と順に試し、$u^2 + 1$ が $p$ で割り切れるかを調べます。'],
        sol: [[`$${u}^2 + 1 = ${u * u + 1} = ${(u * u + 1) / p}\\cdot${p}$, and no smaller $u > 1$ works.`, `$${u}^2 + 1 = ${u * u + 1} = ${(u * u + 1) / p}\\cdot${p}$ で、これより小さい $u > 1$ ではうまくいきません。`],
          [`So $u = ${u}$, and the lattice $\\{(x, y): y \\equiv ${u}x \\pmod{${p}}\\}$ has determinant $${p}$ and $x^2 + y^2 \\equiv 0 \\pmod{${p}}$ at every point. Such a $u$ exists because $p \\equiv 1 \\pmod 4$.`, `したがって $u = ${u}$ で、格子 $\\{(x, y): y \\equiv ${u}x \\pmod{${p}}\\}$ の行列式は $${p}$、どの点でも $x^2 + y^2 \\equiv 0 \\pmod{${p}}$ です。このような $u$ が存在するのは $p \\equiv 1 \\pmod 4$ だからです。`]],
        set: { mode: 1, pk: k },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const pool = [5, 13, 17, 29, 37, 41, 53, 61, 73, 89, 97], p = r.pick(pool), [a, b] = twoSq(p), k = PRIMES.indexOf(p);
        return {
          q: [`The prime $${p}$ is $1 \\bmod 4$, so the disc $x^2 + y^2 < ${2 * p}$ must contain a nonzero point of the lattice $y \\equiv ux \\pmod{${p}}$, $u^2 \\equiv -1$. Find integers $0 < a \\le b$ with $a^2 + b^2 = ${p}$.`, `素数 $${p}$ は 4 で割って 1 余るので、円板 $x^2 + y^2 < ${2 * p}$ は格子 $y \\equiv ux \\pmod{${p}}$（$u^2 \\equiv -1$）の 0 でない点を必ず含みます。$a^2 + b^2 = ${p}$ を満たす整数 $0 < a \\le b$ を求めてください。`],
          a: { type: 'tuple', v: [a, b], labels: ['$a$', '$b$'], tol: 1e-9 },
          hint: ['The point found has $0 < x^2 + y^2 < 2p$ and $x^2 + y^2$ divisible by $p$.', '見つかる点では $0 < x^2 + y^2 < 2p$ で、$x^2 + y^2$ は $p$ で割り切れます。'],
          sol: [[`The disc has area $${2 * p}\\pi > 4\\cdot${p} = 4\\det L$, so it holds a nonzero lattice point $(x, y)$.`, `円板の面積は $${2 * p}\\pi > 4\\cdot${p} = 4\\det L$ なので、0 でない格子点 $(x, y)$ を含みます。`],
            [`For it $x^2 + y^2 \\equiv x^2(1 + u^2) \\equiv 0 \\pmod{${p}}$ and $0 < x^2 + y^2 < ${2 * p}$, so $x^2 + y^2 = ${p}$.`, `その点では $x^2 + y^2 \\equiv x^2(1 + u^2) \\equiv 0 \\pmod{${p}}$ かつ $0 < x^2 + y^2 < ${2 * p}$ なので、$x^2 + y^2 = ${p}$ です。`],
            [`Searching gives $${p} = ${a}^2 + ${b}^2$: the theorem promised that such a pair exists, and Lagrange-Gauss reduction finds it quickly.`, `探すと $${p} = ${a}^2 + ${b}^2$ が見つかります。定理はそのような組の存在を保証し、ラグランジュ・ガウスの簡約がそれを速く見つけます。`]],
          ...(k >= 0 ? { set: { mode: 1, pk: k } } : {}),
        };
      }
      if (form === 1) {
        const D = r.pick([1, 2, 3, 5, 8, 27]);
        return {
          q: [`A lattice in $\\mathbb R^3$ has determinant $${D}$. The cube $[-s, s]^3$ is compact, convex and centrally symmetric. What is the smallest $s$ for which Minkowski's theorem guarantees a nonzero lattice point in it? Three decimals.`, `$\\mathbb R^3$ の格子の行列式が $${D}$ です。立方体 $[-s, s]^3$ はコンパクトで凸、中心対称です。この立方体に 0 でない格子点があることをミンコフスキーの定理が保証する最小の $s$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: Math.cbrt(D), tol: 0.0015, show: Number.isInteger(Math.cbrt(D) + 1e-12) ? undefined : `\\sqrt[3]{${D}}` },
          hint: ['In dimension 3 the threshold is $2^3 \\det L$.', '3 次元での限界は $2^3 \\det L$ です。'],
          sol: [[`The cube has volume $(2s)^3 = 8s^3$, and the theorem needs $8s^3 \\ge 2^3\\cdot${D}$.`, `立方体の体積は $(2s)^3 = 8s^3$ で、定理には $8s^3 \\ge 2^3\\cdot${D}$ が必要です。`],
            [`So $s^3 \\ge ${D}$ and $s = \\sqrt[3]{${D}} \\approx ${n(Math.cbrt(D), 4)}$: some nonzero lattice vector has every coordinate at most this in absolute value.`, `したがって $s^3 \\ge ${D}$、$s = \\sqrt[3]{${D}} \\approx ${n(Math.cbrt(D), 4)}$ です。ある 0 でない格子ベクトルの各座標の絶対値はこれ以下です。`]],
        };
      }
      const which = r.int(0, 2);
      const bodies = [
        { en: 'the closed disc $x^2 + y^2 \\le \\rho^2$', ja: '閉円板 $x^2 + y^2 \\le \\rho^2$', v: '2*sqrt(D/pi)', areaEn: '\\pi\\rho^2', s1: '\\rho = 2\\sqrt{D/\\pi}' },
        { en: 'the closed square $|x| \\le \\rho,\\ |y| \\le \\rho$', ja: '閉正方形 $|x| \\le \\rho,\\ |y| \\le \\rho$', v: 'sqrt(D)', areaEn: '4\\rho^2', s1: '\\rho = \\sqrt D' },
        { en: 'the closed diamond $|x| + |y| \\le \\rho$', ja: '閉じたひし形 $|x| + |y| \\le \\rho$', v: 'sqrt(2*D)', areaEn: '2\\rho^2', s1: '\\rho = \\sqrt{2D}' },
      ][which];
      return {
        q: [`For a plane lattice of determinant $D$, Minkowski's theorem applied to ${bodies.en} gives a nonzero lattice point once $\\rho$ reaches a certain $\\rho(D)$. Find $\\rho(D)$.`, `行列式 $D$ の平面格子に ${bodies.ja} についてミンコフスキーの定理を使うと、$\\rho$ がある値 $\\rho(D)$ に達したところで 0 でない格子点が保証されます。$\\rho(D)$ を求めてください。`],
        a: { type: 'expr', v: bodies.v, vars: ['D'], dom: { D: [0.5, 6] }, lhs: ['$\\rho(D) =$', '$\\rho(D) =$'] },
        hint: ['Write the area of the body in terms of $\\rho$ and set it equal to $4D$.', '凸体の面積を $\\rho$ で表し、$4D$ と等しいとおきます。'],
        sol: [[`The body is compact, convex and symmetric about $0$, with area $${bodies.areaEn}$.`, `この凸体はコンパクトで凸、$0$ について対称で、面積は $${bodies.areaEn}$ です。`],
          [`Setting the area equal to $4D$ gives $${bodies.s1}$. Each body measures length in its own norm, so each gives a different bound on the shortest vector in that norm.`, `面積を $4D$ とおくと $${bodies.s1}$ です。凸体ごとに長さの測り方（ノルム）が違うので、そのノルムでの最短ベクトルについて異なる上界が得られます。`]],
      };
    },
  ];

  /* ---------------- geonum-reduction ---------------- */
  const setB = (b1, b2) => ({ b1x: b1[0], b1y: b1[1], b2x: b2[0], b2y: b2[1] });
  Q['geonum-reduction'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form <= 1) {
        let b1, b2, mu;
        for (;;) { b1 = [r.nz(-3, 3), r.int(-2, 2)]; b2 = [r.int(-4, 4), r.int(-3, 3)]; mu = dot(b1, b2) / dot(b1, b1); const fr = Math.abs(mu - Math.trunc(mu)); if (cross(b1, b2) !== 0 && Math.abs(mu) > 0.6 && Math.abs(fr - 0.5) > 0.04) break; }
        const m = Math.round(mu), nb = [b2[0] - m * b1[0], b2[1] - m * b1[1]];
        const s1 = [`$b_1\\cdot b_2 = ${dot(b1, b2)}$ and $|b_1|^2 = ${dot(b1, b1)}$, so $\\mu = ${dot(b1, b2)}/${dot(b1, b1)} \\approx ${n(mu, 3)}$.`, `$b_1\\cdot b_2 = ${dot(b1, b2)}$、$|b_1|^2 = ${dot(b1, b1)}$ なので、$\\mu = ${dot(b1, b2)}/${dot(b1, b1)} \\approx ${n(mu, 3)}$ です。`];
        if (form === 0) return {
          q: [`In Lagrange-Gauss reduction with $b_1 = ${v2(b1)}$ and $b_2 = ${v2(b2)}$, the step subtracts $m\\,b_1$ from $b_2$, where $m$ is the integer nearest to $\\mu = b_1\\cdot b_2/|b_1|^2$. What is $m$?`, `$b_1 = ${v2(b1)}$、$b_2 = ${v2(b2)}$ のラグランジュ・ガウスの簡約では、$b_2$ から $m\\,b_1$ を引きます。$m$ は $\\mu = b_1\\cdot b_2/|b_1|^2$ にもっとも近い整数です。$m$ はいくらですか。`],
          a: { type: 'int', v: m },
          hint: ['$\\mu\\,b_1$ is the projection of $b_2$ onto the line of $b_1$.', '$\\mu\\,b_1$ は $b_2$ を $b_1$ の直線に射影したものです。'],
          sol: [s1, [`The nearest integer is $m = ${m}$. Subtracting $${m}\\,b_1$ leaves the part of $b_2$ that is as close to perpendicular to $b_1$ as a lattice vector can be.`, `もっとも近い整数は $m = ${m}$ です。$${m}\\,b_1$ を引くと、格子ベクトルとして可能な範囲で $b_1$ にもっとも垂直に近い $b_2$ の部分が残ります。`]],
          set: setB(b1, b2),
        };
        return {
          q: [`Take $b_1 = ${v2(b1)}$ and $b_2 = ${v2(b2)}$. Replace $b_2$ by $b_2 - m\\,b_1$ with $m$ the integer nearest to $b_1\\cdot b_2/|b_1|^2$. What is the new $b_2$?`, `$b_1 = ${v2(b1)}$、$b_2 = ${v2(b2)}$ とします。$m$ を $b_1\\cdot b_2/|b_1|^2$ にもっとも近い整数として、$b_2$ を $b_2 - m\\,b_1$ に置きかえます。新しい $b_2$ は何ですか。`],
          a: { type: 'tuple', v: nb, labels: ['$x$', '$y$'], tol: 1e-9 },
          hint: ['Compute $\\mu$, round it, and subtract that many copies of $b_1$.', '$\\mu$ を計算して丸め、その個数だけ $b_1$ を引きます。'],
          sol: [s1, [`So $m = ${m}$ and $b_2 - ${m < 0 ? `(${m})` : m}\\,b_1 = ${v2(b2)} - ${v2([m * b1[0], m * b1[1]])} = ${v2(nb)}$.`, `したがって $m = ${m}$ で、$b_2 - ${m < 0 ? `(${m})` : m}\\,b_1 = ${v2(b2)} - ${v2([m * b1[0], m * b1[1]])} = ${v2(nb)}$ です。`],
            [`The lattice is unchanged (the change of basis has determinant $1$), but the new $b_2$ is shorter: $|b_2|^2$ went from $${dot(b2, b2)}$ to $${dot(nb, nb)}$.`, `格子は変わりません（基底変換の行列式は $1$）が、新しい $b_2$ は短くなりました。$|b_2|^2$ は $${dot(b2, b2)}$ から $${dot(nb, nb)}$ になりました。`]],
          set: setB(b1, b2),
        };
      }
      let b1, b2;
      for (;;) { b1 = [r.int(-3, 3), r.int(-3, 3)]; b2 = [r.int(-4, 4), r.int(-3, 3)]; if (cross(b1, b2) !== 0 && dot(b1, b1) > 0) break; }
      const n1 = dot(b1, b1), n2 = dot(b2, b2), mu = dot(b1, b2) / n1, v = n1 > n2 ? 2 : Math.abs(mu) > 0.5 ? 1 : 0;
      return {
        q: [`Is the basis $b_1 = ${v2(b1)}$, $b_2 = ${v2(b2)}$ Lagrange-Gauss reduced?`, `基底 $b_1 = ${v2(b1)}$、$b_2 = ${v2(b2)}$ はラグランジュ・ガウスの意味で簡約されていますか。`],
        a: { type: 'choice', fixed: true, opts: [['Yes: $|b_1| \\le |b_2|$ and $|b_1\\cdot b_2| \\le \\tfrac12|b_1|^2$', 'はい：$|b_1| \\le |b_2|$ かつ $|b_1\\cdot b_2| \\le \\tfrac12|b_1|^2$'], ['No: $|b_1\\cdot b_2| > \\tfrac12|b_1|^2$, so subtracting a multiple of $b_1$ shortens $b_2$', 'いいえ：$|b_1\\cdot b_2| > \\tfrac12|b_1|^2$ なので、$b_1$ の倍数を引くと $b_2$ が短くなる'], ['No: $|b_1| > |b_2|$, so the vectors must be swapped first', 'いいえ：$|b_1| > |b_2|$ なので、まず入れかえる必要がある']], v },
        hint: ['Check the two conditions in order: lengths first, then the projection.', '二つの条件を順に確かめます。まず長さ、次に射影です。'],
        sol: [[`$|b_1|^2 = ${n1}$, $|b_2|^2 = ${n2}$ and $b_1\\cdot b_2 = ${dot(b1, b2)}$, so $\\mu = ${n(mu, 3)}$.`, `$|b_1|^2 = ${n1}$、$|b_2|^2 = ${n2}$、$b_1\\cdot b_2 = ${dot(b1, b2)}$ なので、$\\mu = ${n(mu, 3)}$ です。`],
          [v === 0 ? 'Both conditions hold: $b_1$ is a shortest nonzero vector of the lattice, and no step of the algorithm changes anything.' : v === 1 ? 'The lengths are in order but $|\\mu| > \\tfrac12$: the algorithm would subtract a multiple of $b_1$ next.' : 'The first vector is the longer one, so the algorithm starts by swapping them.',
            v === 0 ? '二つの条件がどちらも成り立ちます。$b_1$ は格子の最短の 0 でないベクトルで、アルゴリズムのどの手順も何も変えません。' : v === 1 ? '長さの順は正しいのですが $|\\mu| > \\tfrac12$ なので、アルゴリズムは次に $b_1$ の倍数を引きます。' : '一つ目のベクトルのほうが長いので、アルゴリズムはまず入れかえます。']],
        set: setB(b1, b2),
      };
    },
    (r) => {
      const form = r.int(0, 2), B = badBasis(r), R1 = B.g.b1, R2 = B.g.b2, l2 = dot(R1, R1);
      if (form === 0) return {
        q: [`Run Lagrange-Gauss reduction on $b_1 = ${v2(B.b1)}$, $b_2 = ${v2(B.b2)}$. What is the length $\\lambda_1$ of a shortest nonzero vector of the lattice?`, `$b_1 = ${v2(B.b1)}$、$b_2 = ${v2(B.b2)}$ にラグランジュ・ガウスの簡約を行います。格子の最短の 0 でないベクトルの長さ $\\lambda_1$ はいくらですか。`],
        a: { type: 'num', v: Math.sqrt(l2), show: sqrtTeX(l2) },
        hint: ['Alternate: swap so that $|b_1| \\le |b_2|$, then subtract the nearest integer multiple of $b_1$ from $b_2$, until nothing changes.', '$|b_1| \\le |b_2|$ になるよう入れかえ、$b_2$ からもっとも近い整数倍の $b_1$ を引く、を何も変わらなくなるまでくり返します。'],
        sol: [[`The steps are ${B.g.ops.map((o) => (o[0] === 'swap' ? 'swap' : `$b_2 \\leftarrow b_2 - (${o[1]})\\,b_1$`)).join(', ')}.`, `手順は ${B.g.ops.map((o) => (o[0] === 'swap' ? '入れかえ' : `$b_2 \\leftarrow b_2 - (${o[1]})\\,b_1$`)).join('、')} です。`],
          [`They end at $b_1 = ${v2(R1)}$, $b_2 = ${v2(R2)}$, which satisfy $|b_1| \\le |b_2|$ and $|b_1\\cdot b_2| \\le \\tfrac12|b_1|^2$.`, `最後は $b_1 = ${v2(R1)}$、$b_2 = ${v2(R2)}$ で、$|b_1| \\le |b_2|$ と $|b_1\\cdot b_2| \\le \\tfrac12|b_1|^2$ を満たします。`],
          [`For a reduced basis $b_1$ is a shortest vector, so $\\lambda_1 = \\sqrt{${l2}} \\approx ${n(Math.sqrt(l2), 4)}$.`, `簡約された基底では $b_1$ が最短ベクトルなので、$\\lambda_1 = \\sqrt{${l2}} \\approx ${n(Math.sqrt(l2), 4)}$ です。`]],
        set: setB(B.b1, B.b2),
      };
      if (form === 1) {
        const t = [dot(B.b1, B.b2) / dot(B.b1, B.b1), B.d / dot(B.b1, B.b1)];
        return {
          q: [`Write the basis $b_1 = ${v2(B.b1)}$, $b_2 = ${v2(B.b2)}$ as one complex number $\\tau = b_2/b_1$ in the upper half plane: $\\operatorname{Re}\\tau = b_1\\cdot b_2/|b_1|^2$, $\\operatorname{Im}\\tau = |\\det(b_1, b_2)|/|b_1|^2$. Give $\\tau$ to three decimals.`, `基底 $b_1 = ${v2(B.b1)}$、$b_2 = ${v2(B.b2)}$ を上半平面の一つの複素数 $\\tau = b_2/b_1$ で表します。$\\operatorname{Re}\\tau = b_1\\cdot b_2/|b_1|^2$、$\\operatorname{Im}\\tau = |\\det(b_1, b_2)|/|b_1|^2$ です。$\\tau$ を小数第 3 位まで答えてください。`],
          a: { type: 'tuple', v: t, labels: ['$\\operatorname{Re}\\tau$', '$\\operatorname{Im}\\tau$'], tol: 0.0015 },
          hint: ['Divide the dot product and the area by $|b_1|^2$.', '内積と面積を $|b_1|^2$ で割ります。'],
          sol: [[`$|b_1|^2 = ${dot(B.b1, B.b1)}$, $b_1\\cdot b_2 = ${dot(B.b1, B.b2)}$, $|\\det| = ${B.d}$.`, `$|b_1|^2 = ${dot(B.b1, B.b1)}$、$b_1\\cdot b_2 = ${dot(B.b1, B.b2)}$、$|\\det| = ${B.d}$ です。`],
            [`So $\\tau \\approx ${n(t[0], 3)} + ${n(t[1], 3)}i$. ${Math.abs(t[0]) > 0.5 || Math.hypot(...t) < 1 ? 'It lies outside the fundamental domain $|\\operatorname{Re}\\tau| \\le \\tfrac12$, $|\\tau| \\ge 1$, so the basis is not reduced.' : 'It lies in the fundamental domain, so the basis is already reduced.'}`, `したがって $\\tau \\approx ${n(t[0], 3)} + ${n(t[1], 3)}i$ です。${Math.abs(t[0]) > 0.5 || Math.hypot(...t) < 1 ? '基本領域 $|\\operatorname{Re}\\tau| \\le \\tfrac12$、$|\\tau| \\ge 1$ の外にあるので、基底は簡約されていません。' : '基本領域の中にあるので、基底はすでに簡約されています。'}`]],
          set: setB(B.b1, B.b2),
        };
      }
      const df = Math.sqrt(dot(R1, R1) * dot(R2, R2)) / B.d, df0 = Math.sqrt(dot(B.b1, B.b1) * dot(B.b2, B.b2)) / B.d;
      return {
        q: [`The orthogonality defect of a basis is $|b_1||b_2|/\\det L$, which is $1$ exactly for a perpendicular basis. Reduce $b_1 = ${v2(B.b1)}$, $b_2 = ${v2(B.b2)}$ and give the defect of the reduced basis, to three decimals.`, `基底の直交性の欠損は $|b_1||b_2|/\\det L$ で、直交する基底でちょうど $1$ になります。$b_1 = ${v2(B.b1)}$、$b_2 = ${v2(B.b2)}$ を簡約し、簡約後の基底の欠損を小数第 3 位まで答えてください。`],
        a: { type: 'num', v: df, tol: 0.0015 },
        hint: ['$\\det L$ does not change during the reduction; only the lengths do.', '簡約の間 $\\det L$ は変わりません。変わるのは長さだけです。'],
        sol: [[`The reduction ends at $b_1 = ${v2(R1)}$, $b_2 = ${v2(R2)}$, and $\\det L = ${B.d}$ throughout.`, `簡約は $b_1 = ${v2(R1)}$、$b_2 = ${v2(R2)}$ で終わり、$\\det L = ${B.d}$ はずっと同じです。`],
          [`Defect $= \\sqrt{${dot(R1, R1)}\\cdot${dot(R2, R2)}}/${B.d} \\approx ${n(df, 4)}$, down from $${n(df0, 3)}$ for the original basis. A reduced plane basis always has defect at most $2/\\sqrt3 \\approx 1.155$.`, `欠損 $= \\sqrt{${dot(R1, R1)}\\cdot${dot(R2, R2)}}/${B.d} \\approx ${n(df, 4)}$ で、もとの基底の $${n(df0, 3)}$ から下がりました。簡約された平面の基底の欠損は、いつも $2/\\sqrt3 \\approx 1.155$ 以下です。`]],
        set: setB(B.b1, B.b2),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([1, 1.2, 1.4, 1.6, 1.8, 2, 2.4, 2.8, 3]), h = Math.sqrt(3) / 2 * a;
        return {
          q: [`Consider the basis $b_1 = (${n(a)}, 0)$, $b_2 = (${n(a / 2)}, h)$ with $h > 0$. What is the smallest $h$ for which $b_1$ is a shortest nonzero vector of the lattice? Three decimals.`, `基底 $b_1 = (${n(a)}, 0)$、$b_2 = (${n(a / 2)}, h)$（$h > 0$）を考えます。$b_1$ が格子の最短の 0 でないベクトルになる最小の $h$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: h, tol: 0.0015, show: `\\tfrac{\\sqrt3}{2}\\cdot${n(a)}` },
          hint: ['Here $\\mu = \\tfrac12$ already, so the basis is reduced exactly when $|b_2| \\ge |b_1|$.', 'ここではすでに $\\mu = \\tfrac12$ なので、基底が簡約されるのはちょうど $|b_2| \\ge |b_1|$ のときです。'],
          sol: [[`$b_1\\cdot b_2/|b_1|^2 = \\tfrac12$, which is allowed, so the only condition is $|b_2|^2 = ${n(a * a / 4)} + h^2 \\ge ${n(a * a)}$.`, `$b_1\\cdot b_2/|b_1|^2 = \\tfrac12$ で、これは許されるので、条件は $|b_2|^2 = ${n(a * a / 4)} + h^2 \\ge ${n(a * a)}$ だけです。`],
            [`So $h \\ge \\tfrac{\\sqrt3}{2}\\cdot${n(a)} \\approx ${n(h, 4)}$. At equality $b_1$, $b_2$ and $b_2 - b_1$ all have the same length: the hexagonal lattice, where $\\tau = e^{i\\pi/3}$ is the corner of the fundamental domain.`, `したがって $h \\ge \\tfrac{\\sqrt3}{2}\\cdot${n(a)} \\approx ${n(h, 4)}$ です。等号では $b_1$、$b_2$、$b_2 - b_1$ がすべて同じ長さになります。六角格子で、$\\tau = e^{i\\pi/3}$ は基本領域の角です。`]],
          set: { b1x: a, b1y: 0, b2x: a / 2, b2y: Math.round(h * 10 + 0.4999) / 10 },
        };
      }
      if (form === 1) {
        const a = r.pick([1, 1.5, 2, 2.5, 3]);
        return {
          q: [`The rectangular lattice with basis $(${n(a)}, 0)$, $(0, h)$, $h \\ge ${n(a)}$, carries discs of diameter $\\lambda_1$ centered at its points. Express the packing density (the fraction of the plane covered) as a function of $h$.`, `基底 $(${n(a)}, 0)$、$(0, h)$（$h \\ge ${n(a)}$）の長方形格子の各点に、直径 $\\lambda_1$ の円板を置きます。充塡密度（平面が覆われる割合）を $h$ の関数で表してください。`],
          a: { type: 'expr', v: `pi*${a}/(4*h)`, vars: ['h'], dom: { h: [a, a + 3] }, lhs: ['$\\Delta(h) =$', '$\\Delta(h) =$'] },
          hint: ['Each disc owns one cell of area $\\det L$.', '各円板は面積 $\\det L$ の網目を一つずつもちます。'],
          sol: [[`Since $h \\ge ${n(a)}$ the shortest vector is $(${n(a)}, 0)$, so $\\lambda_1 = ${n(a)}$ and each disc has area $\\pi\\cdot${n(a * a)}/4$.`, `$h \\ge ${n(a)}$ なので最短ベクトルは $(${n(a)}, 0)$、$\\lambda_1 = ${n(a)}$ で、各円板の面積は $\\pi\\cdot${n(a * a)}/4$ です。`],
            [`One disc per cell of area $${n(a)}h$ gives $\\Delta = \\pi\\cdot${n(a)}/(4h)$. It is largest, $\\pi/4$, for the square lattice; shearing the rows into the hollows reaches $\\pi/\\sqrt{12}$.`, `面積 $${n(a)}h$ の網目に円板一つなので、$\\Delta = \\pi\\cdot${n(a)}/(4h)$ です。最大は正方格子での $\\pi/4$ で、列をずらしてくぼみに入れると $\\pi/\\sqrt{12}$ に達します。`]],
        };
      }
      const D = r.pick([1, 2, 3, 4, 5, 6]), lam = Math.sqrt(2 * D / Math.sqrt(3));
      return {
        q: [`Every plane lattice of determinant $D$ has $\\lambda_1^2 \\le \\tfrac{2}{\\sqrt3}D$, with equality only for the hexagonal lattice. For $D = ${D}$, what is the largest possible $\\lambda_1$? Three decimals.`, `行列式 $D$ のどの平面格子でも $\\lambda_1^2 \\le \\tfrac{2}{\\sqrt3}D$ で、等号は六角格子のときだけです。$D = ${D}$ のとき、$\\lambda_1$ の最大値はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: lam, tol: 0.0015, show: `\\sqrt{2\\cdot${D}/\\sqrt3}` },
        hint: ['For a reduced basis $\\operatorname{Im}\\tau \\ge \\sqrt3/2$, and $\\det L = |b_1|^2\\operatorname{Im}\\tau$.', '簡約された基底では $\\operatorname{Im}\\tau \\ge \\sqrt3/2$ で、$\\det L = |b_1|^2\\operatorname{Im}\\tau$ です。'],
        sol: [[`$D = \\lambda_1^2\\operatorname{Im}\\tau \\ge \\lambda_1^2\\sqrt3/2$, so $\\lambda_1^2 \\le 2\\cdot${D}/\\sqrt3 \\approx ${n(lam * lam, 4)}$.`, `$D = \\lambda_1^2\\operatorname{Im}\\tau \\ge \\lambda_1^2\\sqrt3/2$ なので、$\\lambda_1^2 \\le 2\\cdot${D}/\\sqrt3 \\approx ${n(lam * lam, 4)}$ です。`],
          [`So $\\lambda_1 \\le ${n(lam, 4)}$, reached by the hexagonal lattice of that minimal distance: the densest circle packing, density $\\pi/\\sqrt{12}$.`, `したがって $\\lambda_1 \\le ${n(lam, 4)}$ で、その最小距離の六角格子で達成されます。もっとも密な円充塡で、密度は $\\pi/\\sqrt{12}$ です。`]],
      };
    },
  ];

  /* ---------------- geonum-packing ---------------- */
  const PN = [['the simple cubic packing (SC)', '単純立方格子の充塡（SC）'], ['the body-centered cubic packing (BCC)', '体心立方格子の充塡（BCC）'], ['the face-centered cubic packing (FCC)', '面心立方格子の充塡（FCC）'], ['the hexagonal close packing (HCP)', '六方最密充塡（HCP）']];
  const KISS = [6, 8, 12, 12], DENS = [Math.PI / 6, Math.PI * Math.sqrt(3) / 8, Math.PI / Math.sqrt(18), Math.PI / Math.sqrt(18)];
  const DTEX = ['\\pi/6', '\\pi\\sqrt3/8', '\\pi/\\sqrt{18}', '\\pi/\\sqrt{18}'];
  Q['geonum-packing'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lat = r.int(0, 3);
        const why = [['each sphere touches two along each of the three axes', '各球は 3 本の軸のそれぞれに沿って 2 個ずつと接する'], ['each sphere touches the 8 at the corners of the cube around it', '各球は、まわりの立方体の頂点にある 8 個と接する'], ['6 in its own layer, 3 in the hollows above and 3 below', '同じ層に 6 個、上のくぼみに 3 個、下に 3 個'], ['6 in its own layer, 3 in the hollows above and 3 below', '同じ層に 6 個、上のくぼみに 3 個、下に 3 個']][lat];
        return {
          q: [`In ${PN[lat][0]} of equal spheres, how many spheres touch each sphere (the kissing number)?`, `等しい球の${PN[lat][1]}で、各球に接する球はいくつですか（接触数）。`],
          a: { type: 'int', v: KISS[lat] },
          hint: ['Count the neighbors at the smallest distance $d$ between centers.', '中心間の最小距離 $d$ にある隣を数えます。'],
          sol: [[`In this packing ${why[0]}.`, `この充塡では、${why[1]}。`], [`So the kissing number is $${KISS[lat]}$.${lat >= 2 ? ' Twelve is the most possible in three dimensions, as Newton claimed against Gregory.' : ''}`, `したがって接触数は $${KISS[lat]}$ です。${lat >= 2 ? '3 次元では 12 が最大で、これはニュートンがグレゴリーに対して主張したとおりです。' : ''}`]],
          set: { lat, show: 0, rf: 1 },
        };
      }
      if (form === 1) {
        const which = r.int(0, 1);
        return {
          q: [`Hexagonal layers of spheres are stacked in the order ${which ? '$ABCABC\\dots$' : '$ABAB\\dots$'}, each layer in the hollows of the one below. Which packing is this?`, `球の六角形の層を、各層が下の層のくぼみに入るように ${which ? '$ABCABC\\dots$' : '$ABAB\\dots$'} の順に積みます。これはどの充塡ですか。`],
          a: { type: 'choice', opts: [['Hexagonal close packing (HCP)', '六方最密充塡（HCP）'], ['Face-centered cubic (FCC)', '面心立方格子（FCC）'], ['Body-centered cubic (BCC)', '体心立方格子（BCC）']], v: which },
          hint: ['In one of them every third layer sits over the hollows the first two left open.', '一方では、3 層目が最初の 2 層の残したくぼみの上に乗ります。'],
          sol: [[which ? 'The third layer goes over the hollows of the first layer that the second did not use, position $C$.' : 'The third layer goes straight over the first, back to position $A$.', which ? '3 層目は、2 層目が使わなかった 1 層目のくぼみ、つまり位置 $C$ の上に乗ります。' : '3 層目は 1 層目の真上、位置 $A$ に戻ります。'],
            [which ? 'That is FCC: the hexagonal layers are planes perpendicular to a body diagonal of the cube. Both stackings have density $\\pi/\\sqrt{18}$.' : 'That is HCP, which is not a lattice. Both stackings have density $\\pi/\\sqrt{18}$.', which ? 'これが FCC で、六角形の層は立方体の体対角線に垂直な面です。どちらの積み方も密度は $\\pi/\\sqrt{18}$ です。' : 'これが HCP で、格子ではありません。どちらの積み方も密度は $\\pi/\\sqrt{18}$ です。']],
          set: { lat: which ? 2 : 3, layers: 3, show: 0 },
        };
      }
      const lat = r.pick([0, 2]), d = r.pick([1, 1.5, 2, 2.5, 3, 4]), V = lat === 0 ? d ** 3 : d ** 3 / Math.SQRT2;
      return {
        q: [`Spheres of diameter $d = ${n(d)}$ cm form ${PN[lat][0]}. What volume of space does each sphere own (the volume of its Voronoi cell), in cm$^3$?`, `直径 $d = ${n(d)}$ cm の球が${PN[lat][1]}をつくっています。各球がもつ空間の体積（ボロノイ胞の体積）は何 cm$^3$ ですか。`],
        a: { type: 'num', v: V, unit: ['cm³', 'cm³'] },
        hint: [lat === 0 ? 'The cell is a cube of side $d$.' : 'The lattice is $D_3$ scaled so its minimal vector has length $d$: determinant $d^3/\\sqrt2$.', lat === 0 ? '胞は一辺 $d$ の立方体です。' : '格子は最小ベクトルの長さが $d$ になるように拡大した $D_3$ で、行列式は $d^3/\\sqrt2$ です。'],
        sol: [[lat === 0 ? `The Voronoi cell is a cube of side $d$, volume $d^3 = ${n(d)}^3$.` : `The volume per sphere is the determinant $d^3/\\sqrt2 = ${n(d)}^3/\\sqrt2$.`, lat === 0 ? `ボロノイ胞は一辺 $d$ の立方体で、体積は $d^3 = ${n(d)}^3$ です。` : `球一つあたりの体積は行列式 $d^3/\\sqrt2 = ${n(d)}^3/\\sqrt2$ です。`],
          [`That is $${n(V, 4)}$ cm$^3$, of which the sphere fills $\\tfrac{\\pi}{6}d^3 = ${n(Math.PI / 6 * d ** 3, 4)}$ cm$^3$, a fraction $${DTEX[lat]}$.`, `これは $${n(V, 4)}$ cm$^3$ で、そのうち球が占めるのは $\\tfrac{\\pi}{6}d^3 = ${n(Math.PI / 6 * d ** 3, 4)}$ cm$^3$、割合は $${DTEX[lat]}$ です。`]],
        set: { lat, show: 1, rf: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lat = r.int(0, 2);
        const cfg = [[1, 'an edge', '辺', 'a = 2r', '1'], [2, 'a body diagonal', '体対角線', '\\sqrt3\\,a = 4r', '\\sqrt3/4'], [4, 'a face diagonal', '面対角線', '\\sqrt2\\,a = 4r', '\\sqrt2/4']][lat];
        return {
          q: [`The cubic cell of side $a$ of ${PN[lat][0]} holds ${cfg[0]} sphere${cfg[0] > 1 ? 's' : ''} in total, and neighboring spheres touch along ${cfg[1]}. What fraction of space do the spheres fill? Four decimals.`, `${PN[lat][1]}の一辺 $a$ の立方体の単位胞には、合計 ${cfg[0]} 個の球が入り、隣り合う球は${cfg[2]}に沿って接します。球が空間を占める割合はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: DENS[lat], tol: 0.00015, show: DTEX[lat] },
          hint: ['Find the sphere radius $r$ in terms of $a$ from the touching condition.', '接する条件から、球の半径 $r$ を $a$ で表します。'],
          sol: [[`Touching along ${cfg[1]} means $${cfg[3]}$, so $r/a = ${lat === 0 ? '1/2' : cfg[4]}$.`, `${cfg[2]}に沿って接するので $${cfg[3]}$、つまり $r/a = ${lat === 0 ? '1/2' : cfg[4]}$ です。`],
            [`Density $= ${cfg[0]}\\cdot\\tfrac43\\pi r^3/a^3 = ${DTEX[lat]} \\approx ${n(DENS[lat], 4)}$.`, `密度 $= ${cfg[0]}\\cdot\\tfrac43\\pi r^3/a^3 = ${DTEX[lat]} \\approx ${n(DENS[lat], 4)}$ です。`]],
          set: { lat, show: 0, rf: 1 },
        };
      }
      if (form === 1) {
        const lat = r.int(0, 3), f = r.step(0.5, 0.95, 0.05), v = f ** 3 * DENS[lat];
        return {
          q: [`In ${PN[lat][0]}, every sphere is shrunk about its center to ${n(f * 100)}% of its radius. What fraction of space is now filled? Four decimals.`, `${PN[lat][1]}で、すべての球を中心のまわりに半径の ${n(f * 100)}% に縮めます。いま空間の何割が埋まっていますか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00015 },
          hint: ['Volume scales as the cube of the radius; the cells do not change.', '体積は半径の 3 乗に比例し、胞は変わりません。'],
          sol: [[`The full density is $${DTEX[lat]} \\approx ${n(DENS[lat], 4)}$.`, `もとの密度は $${DTEX[lat]} \\approx ${n(DENS[lat], 4)}$ です。`],
            [`Each ball loses a factor $${n(f)}^3 = ${n(f ** 3, 4)}$ of its volume while the cells stay the same, so the filled fraction is $${n(v, 4)}$.`, `胞はそのままで、各球の体積が $${n(f)}^3 = ${n(f ** 3, 4)}$ 倍になるので、埋まる割合は $${n(v, 4)}$ です。`]],
          set: { lat, show: 0, rf: f },
        };
      }
      const d = r.pick([2, 4, 5, 6, 8, 10, 12]), h = d * Math.sqrt(2 / 3);
      return {
        q: [`Steel balls of diameter $${d}$ mm are stacked in a close packing of hexagonal layers. How far apart are the planes of centers of consecutive layers, in mm?`, `直径 $${d}$ mm の鋼球を六角形の層で最密に積みます。隣り合う層の中心がのる平面どうしの距離は何 mm ですか。`],
        a: { type: 'num', v: h, unit: ['mm', 'mm'], show: `${d}\\sqrt{2/3}` },
        hint: ['A ball and the three it rests on form a regular tetrahedron of edge $d$.', '一つの球と、それが乗る 3 個の球は、辺 $d$ の正四面体をつくります。'],
        sol: [[`The three supporting centers form an equilateral triangle of side $d$, with circumradius $d/\\sqrt3$.`, `下の 3 個の中心は一辺 $d$ の正三角形で、外接円の半径は $d/\\sqrt3$ です。`],
          [`The height of the regular tetrahedron is $\\sqrt{d^2 - d^2/3} = d\\sqrt{2/3} = ${n(h, 4)}$ mm, less than $d$: the layers nest into each other, which is where the extra density comes from.`, `正四面体の高さは $\\sqrt{d^2 - d^2/3} = d\\sqrt{2/3} = ${n(h, 4)}$ mm で、$d$ より小さくなります。層どうしが入りこむことが、密度が高くなる理由です。`]],
        set: { lat: r.pick([2, 3]), layers: 2, show: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lat = r.int(0, 2), k = [1, 2, 4][lat], xmax = [0.5, Math.sqrt(3) / 4, Math.SQRT2 / 4][lat], top = [0.45, 0.4, 0.33][lat];
        return {
          q: [`Put spheres of radius $r$ at the points of ${PN[lat][0]} built on a cube of side $a$ (${k} sphere${k > 1 ? 's' : ''} per cube), with $r$ small enough that they do not overlap. Express the filled fraction as a function of $x = r/a$.`, `一辺 $a$ の立方体からつくる${PN[lat][1]}の点に（立方体一つあたり ${k} 個）、重ならない程度に小さい半径 $r$ の球を置きます。埋まる割合を $x = r/a$ の関数で表してください。`],
          a: { type: 'expr', v: `${k}*4*pi*x^3/3`, vars: ['x'], dom: { x: [0.05, top] }, lhs: ['$\\Delta(x) =$', '$\\Delta(x) =$'] },
          hint: ['Count the ball volume in one cube and divide by $a^3$.', '立方体一つの中の球の体積を数え、$a^3$ で割ります。'],
          sol: [[`One cube holds ${k} ball${k > 1 ? 's' : ''} of volume $\\tfrac43\\pi r^3$, so $\\Delta = ${k}\\cdot\\tfrac43\\pi r^3/a^3 = ${k === 1 ? '' : k}\\tfrac{4}{3}\\pi x^3$.`, `立方体一つに体積 $\\tfrac43\\pi r^3$ の球が ${k} 個入るので、$\\Delta = ${k}\\cdot\\tfrac43\\pi r^3/a^3 = ${k === 1 ? '' : k}\\tfrac{4}{3}\\pi x^3$ です。`],
            [`The spheres first touch at $x = ${['1/2', '\\sqrt3/4', '\\sqrt2/4'][lat]} \\approx ${n(xmax, 4)}$, where $\\Delta = ${DTEX[lat]}$.`, `球が初めて接するのは $x = ${['1/2', '\\sqrt3/4', '\\sqrt2/4'][lat]} \\approx ${n(xmax, 4)}$ で、そのとき $\\Delta = ${DTEX[lat]}$ です。`]],
          set: { lat, show: 0, rf: 0.5 },
        };
      }
      if (form === 1) {
        const lat = r.int(0, 2), cnt = [12, 6, 6][lat], dist = ['\\sqrt2\\,d', '2d/\\sqrt3', '\\sqrt2\\,d'][lat];
        const how = [['the face diagonals of the unit squares, $(\\pm1, \\pm1, 0)$ and its permutations', '単位正方形の面対角線、$(\\pm1, \\pm1, 0)$ とその並べかえ'], ['the centers of the neighboring cubes, one cube edge $2d/\\sqrt3$ away along each axis', '各軸に沿って立方体の一辺 $2d/\\sqrt3$ だけ離れた、隣の立方体の中心'], ['the vectors $(\\pm2, 0, 0)$ and their permutations in the $D_3$ picture, a cube edge away', '$D_3$ で見たベクトル $(\\pm2, 0, 0)$ とその並べかえで、立方体の一辺だけ離れた点']][lat];
        return {
          q: [`In ${PN[lat][0]} with nearest distance $d$, how many centers lie at the second smallest distance from a given center?`, `最近接距離 $d$ の${PN[lat][1]}で、ある中心から 2 番目に小さい距離にある中心はいくつですか。`],
          a: { type: 'int', v: cnt },
          hint: ['Write the lattice in cube coordinates and list the vectors just longer than the shortest ones.', '格子を立方体の座標で書き、最短のものの次に短いベクトルを数えます。'],
          sol: [[`The second shell is at distance $${dist}$: ${how[0]}.`, `2 番目の殻は距離 $${dist}$ にあり、${how[1]}です。`], [`That gives $${cnt}$ centers. ${lat === 1 ? 'These 6 cut the square faces of the truncated octahedron; the 8 nearest cut its hexagons.' : 'They do not touch the sphere, but they still help shape its Voronoi cell.'}`, `これで $${cnt}$ 個です。${lat === 1 ? 'この 6 個が切頂八面体の正方形の面を、最近接の 8 個が六角形の面を切り出します。' : 'これらは球に接しませんが、ボロノイ胞の形には関わります。'}`]],
          set: { lat, show: 1, rf: 1 },
        };
      }
      const lat = r.int(0, 2), xs = ['1/2', '\\sqrt3/4', '\\sqrt2/4'], xv = [0.5, Math.sqrt(3) / 4, Math.SQRT2 / 4];
      return {
        q: [`Spheres of radius $r$ sit at the points of ${PN[lat][0]} on a cube of side $a$. Find the largest ratio $r/a$ for which they do not overlap. Four decimals.`, `一辺 $a$ の立方体からつくる${PN[lat][1]}の点に半径 $r$ の球を置きます。球が重ならない最大の比 $r/a$ を求めてください。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: xv[lat], tol: 0.00015, show: xs[lat] },
        hint: ['The spheres first touch along the shortest lattice vector; find its length in terms of $a$.', '球はもっとも短い格子ベクトルに沿って初めて接します。その長さを $a$ で表します。'],
        sol: [[`The shortest lattice vector is ${['an edge, length $a$', 'half a body diagonal, length $\\sqrt3\\,a/2$', 'half a face diagonal, length $a/\\sqrt2$'][lat]}.`, `最短の格子ベクトルは${['辺で、長さは $a$', '体対角線の半分で、長さは $\\sqrt3\\,a/2$', '面対角線の半分で、長さは $a/\\sqrt2$'][lat]}です。`],
          [`Touching means $2r$ equals that length, so $r/a = ${xs[lat]} \\approx ${n(xv[lat], 4)}$, and the density there is $${DTEX[lat]}$.`, `接するのは $2r$ がその長さに等しいときなので、$r/a = ${xs[lat]} \\approx ${n(xv[lat], 4)}$ で、そのときの密度は $${DTEX[lat]}$ です。`]],
        set: { lat, show: 0, rf: 1 },
      };
    },
  ];
})();
