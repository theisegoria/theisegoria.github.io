'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, mat } = P.util;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const sgnCount = (xs, tol = 1e-9) => [xs.filter((x) => x > tol).length, xs.filter((x) => x < -tol).length, xs.filter((x) => Math.abs(x) <= tol).length];
  const eig2 = (a, b, c) => { const m = (a + c) / 2, r = Math.hypot((a - c) / 2, b); return [m + r, m - r]; };
  const q2 = (A, x) => A[0] * x[0] * x[0] + 2 * A[1] * x[0] * x[1] + A[2] * x[1] * x[1];
  const B2 = (A, x, y) => A[0] * x[0] * y[0] + A[1] * (x[0] * y[1] + x[1] * y[0]) + A[2] * x[1] * y[1];
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const onGrid = (x, lo, hi, step) => x >= lo - 1e-9 && x <= hi + 1e-9 && Math.abs(x / step - Math.round(x / step)) < 1e-9;
  const M2 = (A) => mat([[A[0], A[1]], [A[1], A[2]]]);
  const sigTex = (s) => `(${s[0]},${s[1]},${s[2]})`;
  // a x^2 + 2 b x y + c y^2 written out, plus an optional z term
  function polyTex(terms) {
    let s = '';
    for (const [k, v] of terms) {
      if (Math.abs(k) < 1e-12) continue;
      const m = Math.abs(k), sg = k < 0 ? '-' : s ? '+' : '';
      s += `${sg}${Math.abs(m - 1) < 1e-12 ? '' : n(m)}${v}`;
    }
    return s || '0';
  }
  const formXY = (A) => polyTex([[A[0], 'x^2'], [2 * A[1], 'xy'], [A[2], 'y^2']]);
  const diagForm = (l) => polyTex([[l[0], 'x^2'], [l[1], 'y^2'], [l[2], 'z^2']]);
  const KIND = {
    ellipsoid: ['an ellipsoid', '楕円面'], hyp1: ['a hyperboloid of one sheet', '一葉双曲面'], hyp2: ['a hyperboloid of two sheets', '二葉双曲面'],
    empty: ['the empty set', '空集合'], ecyl: ['an elliptic cylinder', '楕円柱面'], cone: ['an elliptic cone', '楕円錐面'],
  };
  // the surface l . x^2 = 1 for nonzero or one zero eigenvalue
  function surf1(l) {
    const [p, m, z] = sgnCount(l);
    if (z === 0) return p === 3 ? 'ellipsoid' : p === 2 ? 'hyp1' : p === 1 ? 'hyp2' : 'empty';
    if (z === 1 && p === 2) return 'ecyl';
    return null;
  }
  const kindOpts = (keys) => keys.map((k) => KIND[k]);
  const LEV = { '-1': 0, 0: 1, 1: 2 };
  const quadSet = (l, c, h = 0) => (l.every((x) => onGrid(x, -2, 2, 0.25)) && onGrid(h, -2, 2, 0.05) ? { set: { l1: l[0], l2: l[1], l3: l[2], lev: LEV[c], h } } : {});

  /* ---------------- bf-quadrics ---------------- */
  Q['bf-quadrics'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const l = [r.int(-2, 2), r.int(-2, 2), r.int(-2, 2)], s = sgnCount(l);
        return {
          q: [`What is the signature $(n_+,n_-,n_0)$ of the quadratic form $q=${diagForm(l)}$ on $\\mathbb R^3$?`, `$\\mathbb R^3$ 上の二次形式 $q=${diagForm(l)}$ の符号数 $(n_+,n_-,n_0)$ を求めてください。`],
          a: { type: 'tuple', v: s, labels: ['$n_+$', '$n_-$', '$n_0$'] },
          hint: ['The matrix is already diagonal: count the signs of the coefficients.', '行列はすでに対角です。係数の符号を数えます。'],
          sol: [[`The matrix of $q$ is $\\mathrm{diag}(${l.join(',')})$, so the eigenvalues are the coefficients.`, `$q$ の行列は $\\mathrm{diag}(${l.join(',')})$ なので、固有値は係数そのものです。`], [`${s[0]} positive, ${s[1]} negative and ${s[2]} zero give the signature $${sigTex(s)}$, which no change of basis can alter.`, `正が ${s[0]} 個、負が ${s[1]} 個、0 が ${s[2]} 個なので符号数は $${sigTex(s)}$ で、どんな基底変換でも変わりません。`]],
          ...quadSet(l, 1),
        };
      }
      if (form === 1) {
        let l; do { l = [r.pick([1, 2, -1, -2]), r.pick([1, 2, -1, -2]), r.pick([1, 2, -1, -2])]; } while (!surf1(l));
        const key = surf1(l), keys = ['ellipsoid', 'hyp1', 'hyp2', 'empty'], s = sgnCount(l);
        return {
          q: [`Which surface is $${diagForm(l)}=1$?`, `$${diagForm(l)}=1$ はどんな曲面ですか。`],
          a: { type: 'choice', opts: kindOpts(keys), v: keys.indexOf(key) },
          hint: ['Count the positive and negative coefficients.', '正の係数と負の係数を数えます。'],
          sol: [[`The signature is $${sigTex(s)}$.`, `符号数は $${sigTex(s)}$ です。`], [{ ellipsoid: ['All three positive: a bounded surface, an ellipsoid.', '三つとも正なので、有界な曲面である楕円面です。'], hyp1: ['Two positive and one negative: each slice across the negative axis is an ellipse that never vanishes, so the surface is one connected sheet.', '正が二つ、負が一つなので、負の軸に垂直な切り口はいつも消えない楕円で、曲面はつながった一葉双曲面です。'], hyp2: ['One positive and two negative: near the origin no point satisfies the equation, so the surface splits into two sheets.', '正が一つ、負が二つなので、原点の近くには方程式を満たす点がなく、曲面は二つの葉に分かれます。'], empty: ['All negative: the left side is never positive, so there are no real points.', 'すべて負なので左辺は正にならず、実の点はありません。'] }[key][0], { ellipsoid: ['All three positive: a bounded surface, an ellipsoid.', '三つとも正なので、有界な曲面である楕円面です。'], hyp1: ['Two positive and one negative: each slice across the negative axis is an ellipse that never vanishes, so the surface is one connected sheet.', '正が二つ、負が一つなので、負の軸に垂直な切り口はいつも消えない楕円で、曲面はつながった一葉双曲面です。'], hyp2: ['One positive and two negative: near the origin no point satisfies the equation, so the surface splits into two sheets.', '正が一つ、負が二つなので、原点の近くには方程式を満たす点がなく、曲面は二つの葉に分かれます。'], empty: ['All negative: the left side is never positive, so there are no real points.', 'すべて負なので左辺は正にならず、実の点はありません。'] }[key][1]]],
          ...quadSet(l, 1),
        };
      }
      const a = r.nz(-5, 5), k = r.nz(-9, 9), c = r.nz(-5, 5), m = r.int(-4, 4);
      return {
        q: [`The quadratic form $q=${polyTex([[a, 'x^2'], [k, 'xy'], [c, 'y^2'], [m, 'z^2']])}$ is $x^{\\mathsf T}Ax$ for a symmetric matrix $A$. What is the entry $A_{12}$?`, `二次形式 $q=${polyTex([[a, 'x^2'], [k, 'xy'], [c, 'y^2'], [m, 'z^2']])}$ を対称行列 $A$ で $x^{\\mathsf T}Ax$ と書きます。成分 $A_{12}$ はいくつですか。`],
        a: { type: 'num', v: k / 2 },
        hint: ['The cross term $xy$ appears twice in $x^{\\mathsf T}Ax$, once from $A_{12}$ and once from $A_{21}$.', '交差項 $xy$ は $x^{\\mathsf T}Ax$ の中に $A_{12}$ と $A_{21}$ から 2 回現れます。'],
        sol: [[`$x^{\\mathsf T}Ax$ contains $2A_{12}xy$, so $2A_{12}=${k}$.`, `$x^{\\mathsf T}Ax$ には $2A_{12}xy$ が含まれるので $2A_{12}=${k}$ です。`], [`Hence $A_{12}=A_{21}=${n(k / 2)}$; the diagonal entries are the square coefficients ${a}, ${c}, ${m}.`, `したがって $A_{12}=A_{21}=${n(k / 2)}$ です。対角成分は 2 乗の項の係数 ${a}、${c}、${m} です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const l = r.shuffle([r.pick([0.25, 0.5, 1]), r.pick([1, 2, 4]), r.pick([4, 9, 16])]), lo = Math.min(...l);
        return {
          q: [`How long is the longest semi-axis of the ellipsoid $${diagForm(l)}=1$?`, `楕円面 $${diagForm(l)}=1$ の最も長い半軸の長さを求めてください。`],
          a: { type: 'num', v: 1 / Math.sqrt(lo), show: Number.isInteger(1 / Math.sqrt(lo)) ? undefined : `1/\\sqrt{${n(lo)}}` },
          hint: ['On an axis, $\\lambda_i x_i^2=1$ gives $x_i=\\pm1/\\sqrt{\\lambda_i}$.', '軸の上では $\\lambda_i x_i^2=1$ から $x_i=\\pm1/\\sqrt{\\lambda_i}$ です。'],
          sol: [[`The semi-axes are $1/\\sqrt{\\lambda_i}$: ${l.map((x) => `$${n(1 / Math.sqrt(x), 4)}$`).join(', ')}.`, `半軸は $1/\\sqrt{\\lambda_i}$ で、${l.map((x) => `$${n(1 / Math.sqrt(x), 4)}$`).join('、')} です。`], [`The longest belongs to the smallest eigenvalue $${n(lo)}$: $1/\\sqrt{${n(lo)}}=${n(1 / Math.sqrt(lo), 4)}$. Small eigenvalues mean the form grows slowly, so the surface reaches far.`, `最も長いのは最小の固有値 $${n(lo)}$ に対応し、$1/\\sqrt{${n(lo)}}=${n(1 / Math.sqrt(lo), 4)}$ です。固有値が小さいと形式の増え方が遅く、曲面は遠くまで届きます。`]],
          ...quadSet(l, 1),
        };
      }
      if (form === 1) {
        const lam = r.pick([0.25, 0.5, 1, 2]), mu = r.pick([0.5, 1, 2]), c = r.pick([1, -1]);
        let h; do { h = r.pick([0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]); } while (c === -1 && mu * h * h <= 1);
        const rad = Math.sqrt((c + mu * h * h) / lam), l = [lam, lam, -mu];
        return {
          q: [`The plane $z=${n(h)}$ cuts the surface $${diagForm(l)}=${c}$ in a circle. What is its radius?`, `平面 $z=${n(h)}$ は曲面 $${diagForm(l)}=${c}$ を円で切ります。その半径を求めてください。`],
          a: { type: 'num', v: rad },
          hint: ['Put $z=h$ and solve for $x^2+y^2$.', '$z=h$ を代入して $x^2+y^2$ について解きます。'],
          sol: [[`With $z=${n(h)}$: $${n(lam)}(x^2+y^2)=${c}+${n(mu)}\\cdot${n(h)}^2=${n(c + mu * h * h)}$.`, `$z=${n(h)}$ を代入すると $${n(lam)}(x^2+y^2)=${c}+${n(mu)}\\cdot${n(h)}^2=${n(c + mu * h * h)}$ です。`], [`So $r=\\sqrt{${n(c + mu * h * h)}/${n(lam)}}=${n(rad, 4)}$. ${c === 1 ? 'On a hyperboloid of one sheet every horizontal slice is a circle, smallest at the waist $z=0$.' : 'On a hyperboloid of two sheets the slices exist only once $|z|\\ge1/\\sqrt{\\mu}$.'}`, `したがって $r=\\sqrt{${n(c + mu * h * h)}/${n(lam)}}=${n(rad, 4)}$ です。${c === 1 ? '一葉双曲面の水平な切り口はどれも円で、くびれ $z=0$ で最小です。' : '二葉双曲面の切り口は $|z|\\ge1/\\sqrt{\\mu}$ になってはじめて現れます。'}`]],
          ...quadSet(l, c, h),
        };
      }
      let a, b, c;
      do { a = r.int(-3, 3); b = r.nz(-3, 3); c = r.nz(-2, 2); } while (!surf1([a + b, a - b, c]) || a + b === 0 || a - b === 0);
      const ev = [a + b, a - b, c], key = surf1(ev), keys = ['ellipsoid', 'hyp1', 'hyp2', 'empty', 'cone'];
      return {
        q: [`Which surface is $${polyTex([[a, 'x^2'], [2 * b, 'xy'], [a, 'y^2'], [c, 'z^2']])}=1$?`, `$${polyTex([[a, 'x^2'], [2 * b, 'xy'], [a, 'y^2'], [c, 'z^2']])}=1$ はどんな曲面ですか。`],
        a: { type: 'choice', opts: kindOpts(keys), v: keys.indexOf(key) },
        hint: ['Find the eigenvalues of the matrix: the $x,y$ block $\\begin{pmatrix}a&b\\\\b&a\\end{pmatrix}$ has eigenvalues $a\\pm b$.', '行列の固有値を求めます。$x,y$ の部分 $\\begin{pmatrix}a&b\\\\b&a\\end{pmatrix}$ の固有値は $a\\pm b$ です。'],
        sol: [[`The matrix is $${mat([[a, b, 0], [b, a, 0], [0, 0, c]])}$ with eigenvalues $${a + b}$ (along $x=y$), $${a - b}$ (along $x=-y$) and $${c}$.`, `行列は $${mat([[a, b, 0], [b, a, 0], [0, 0, c]])}$ で、固有値は $${a + b}$（$x=y$ 方向）、$${a - b}$（$x=-y$ 方向）、$${c}$ です。`], [`In the rotated axes the equation is a diagonal form with signature $${sigTex(sgnCount(ev))}$, so the surface is ${KIND[key][0]}. The level is $1$, never $0$, so it cannot be a cone.`, `回した座標軸では方程式は符号数 $${sigTex(sgnCount(ev))}$ の対角形式になるので、曲面は${KIND[key][1]}です。右辺は 0 ではなく 1 なので、錐面にはなりません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lam = r.pick([0.5, 1, 2]), mu = r.pick([0.25, 0.5, 1, 2]), h0 = 1 / Math.sqrt(mu), hs = Math.min(2, Math.ceil(h0 / 0.05 - 1e-9) * 0.05), l = [lam, lam, -mu];
        return {
          q: [`For which smallest $h>0$ does the plane $z=h$ meet the surface $${diagForm(l)}=-1$?`, `平面 $z=h$ が曲面 $${diagForm(l)}=-1$ と交わる最小の $h>0$ を求めてください。`],
          a: { type: 'num', v: h0, show: `1/\\sqrt{${n(mu)}}` },
          hint: ['The slice is $\\lambda(x^2+y^2)=\\mu h^2-1$; it needs a right side that is not negative.', '切り口は $\\lambda(x^2+y^2)=\\mu h^2-1$ で、右辺が負でないことが必要です。'],
          sol: [[`At height $h$ the slice is $${n(lam)}(x^2+y^2)=${n(mu)}h^2-1$, which has points only when $${n(mu)}h^2\\ge1$.`, `高さ $h$ の切り口は $${n(lam)}(x^2+y^2)=${n(mu)}h^2-1$ で、点をもつのは $${n(mu)}h^2\\ge1$ のときだけです。`], [`So $h\\ge1/\\sqrt{${n(mu)}}=${n(h0, 4)}$: the vertex of the upper sheet. Between $\\pm${n(h0, 4)}$ there is a gap that splits the hyperboloid into two sheets.`, `したがって $h\\ge1/\\sqrt{${n(mu)}}=${n(h0, 4)}$ で、これは上の葉の頂点です。$\\pm${n(h0, 4)}$ の間にはすき間があり、双曲面を二つの葉に分けています。`]],
          ...quadSet(l, -1, hs),
        };
      }
      if (form === 1) {
        const lam = r.pick([0.25, 0.5, 1, 2]), mu = r.pick([0.5, 1, 2]), l = [lam, lam, -mu];
        return {
          q: [`The plane $z=h$ cuts $${diagForm(l)}=1$ in a circle of radius $r(h)$. Give $r(h)$.`, `平面 $z=h$ は $${diagForm(l)}=1$ を半径 $r(h)$ の円で切ります。$r(h)$ を求めてください。`],
          a: { type: 'expr', v: `sqrt((1+${mu}*h^2)/${lam})`, vars: ['h'], dom: { h: [-2, 2] }, lhs: ['$r(h)=$', '$r(h)=$'] },
          hint: ['Substitute $z=h$ and solve for $x^2+y^2=r^2$.', '$z=h$ を代入して $x^2+y^2=r^2$ について解きます。'],
          sol: [[`$${n(lam)}r^2-${n(mu)}h^2=1$, so $r^2=(1+${n(mu)}h^2)/${n(lam)}$.`, `$${n(lam)}r^2-${n(mu)}h^2=1$ なので $r^2=(1+${n(mu)}h^2)/${n(lam)}$ です。`], [`$r(h)=\\sqrt{(1+${n(mu)}h^2)/${n(lam)}}$, never zero: the waist has radius $1/\\sqrt{${n(lam)}}$, and for large $|h|$ the radius approaches the null cone's $\\sqrt{${n(mu)}/${n(lam)}}\\,|h|$.`, `$r(h)=\\sqrt{(1+${n(mu)}h^2)/${n(lam)}}$ で、0 にはなりません。くびれの半径は $1/\\sqrt{${n(lam)}}$ で、$|h|$ が大きいと半径は零錐の $\\sqrt{${n(mu)}/${n(lam)}}\\,|h|$ に近づきます。`]],
          ...quadSet(l, 1, 1),
        };
      }
      const h = r.pick([1, 2]), s3 = r.sign(), l3 = s3 / (h * h), l1 = r.pick([0.5, 1, 2]), l2 = -r.pick([0.5, 1, 2]), c = l3 * h * h, l = [l1, l2, l3];
      if (r.chance(0.5)) return {
        q: [`For which level $c$ is the slice $z=${h}$ of $${diagForm(l)}=c$ a pair of crossing lines?`, `$${diagForm(l)}=c$ の切り口 $z=${h}$ が交わる 2 直線になるのは、$c$ がいくつのときですか。`],
        a: { type: 'num', v: c },
        hint: ['The slice is $\\lambda_1x^2+\\lambda_2y^2=c-\\lambda_3h^2$; an indefinite form gives crossing lines exactly when the right side is $0$.', '切り口は $\\lambda_1x^2+\\lambda_2y^2=c-\\lambda_3h^2$ です。不定値の形式で交わる 2 直線になるのは、右辺が 0 のときです。'],
        sol: [[`At $z=${h}$: $${polyTex([[l1, 'x^2'], [l2, 'y^2']])}=c-${n(l3)}\\cdot${h}^2=c-(${n(c)})$.`, `$z=${h}$ では $${polyTex([[l1, 'x^2'], [l2, 'y^2']])}=c-${n(l3)}\\cdot${h}^2=c-(${n(c)})$ です。`], [`The left side has signature $(1,1,0)$, so its zero set is two lines through the axis; that needs $c=${n(c)}$. Any other level gives a hyperbola. At $c=${n(c)}$ the surface is a hyperboloid of one sheet, the plane is tangent to it at $(0,0,${h})$, and the two lines are the rulings of the surface through that point.`, `左辺の符号数は $(1,1,0)$ なので、零点集合は軸を通る 2 直線で、そのためには $c=${n(c)}$ が必要です。それ以外の値では双曲線になります。$c=${n(c)}$ のとき曲面は一葉双曲面で、平面は点 $(0,0,${h})$ で曲面に接し、2 直線はその点を通る曲面上の直線（母線）です。`]],
        ...quadSet(l, c, h),
      };
      return {
        q: [`The level set $${diagForm(l)}=${n(c)}$ is cut by the plane $z=h$. For which $h>0$ is the slice a pair of crossing lines?`, `等位集合 $${diagForm(l)}=${n(c)}$ を平面 $z=h$ で切ります。切り口が交わる 2 直線になる $h>0$ を求めてください。`],
        a: { type: 'num', v: h },
        hint: ['Crossing lines need $\\lambda_1x^2+\\lambda_2y^2=0$.', '交わる 2 直線になるには $\\lambda_1x^2+\\lambda_2y^2=0$ が必要です。'],
        sol: [[`The slice is $${polyTex([[l1, 'x^2'], [l2, 'y^2']])}=${n(c)}-${n(l3)}h^2$, and the left side is indefinite.`, `切り口は $${polyTex([[l1, 'x^2'], [l2, 'y^2']])}=${n(c)}-${n(l3)}h^2$ で、左辺は不定値です。`], [`So $${n(l3)}h^2=${n(c)}$, $h=${h}$: the surface is a hyperboloid of one sheet, the plane is tangent to it at $(0,0,${h})$, and the two lines are the rulings through that point.`, `したがって $${n(l3)}h^2=${n(c)}$ から $h=${h}$ です。曲面は一葉双曲面で、この平面は点 $(0,0,${h})$ で曲面に接し、2 直線はその点を通る母線です。`]],
        ...quadSet(l, c, h),
      };
    },
  ];

  /* ---------------- bf-inertia ---------------- */
  const KIND2 = [['positive definite', '正定値'], ['negative definite', '負定値'], ['indefinite', '不定値'], ['degenerate (semidefinite)', '退化（半定値）']];
  const kind2 = (A) => { const d = A[0] * A[2] - A[1] * A[1], t = A[0] + A[2]; return d > 0 ? (t > 0 ? 0 : 1) : d < 0 ? 2 : 3; };
  function pickForm(r, want) {
    for (let k = 0; k < 400; k++) {
      const A = [r.int(-2, 2), r.int(-2, 2), r.int(-2, 2)];
      if (A.every((x) => x === 0)) continue;
      if (want === undefined || kind2(A) === want) return A;
    }
    return [1, 0, want === 1 ? -1 : 1];
  }
  const abc = (A) => ({ a: A[0], b: A[1], c: A[2] });
  const whyKind = (A) => {
    const d = A[0] * A[2] - A[1] * A[1], t = A[0] + A[2], k = kind2(A);
    return [[`$\\det A=${n(A[0])}\\cdot${n(A[2])}-${n(A[1])}^2=${n(d)}$ and $\\operatorname{tr}A=${n(t)}$. The determinant is the product of the eigenvalues and the trace their sum.`, `$\\det A=${n(A[0])}\\cdot${n(A[2])}-${n(A[1])}^2=${n(d)}$、$\\operatorname{tr}A=${n(t)}$ です。行列式は固有値の積、トレースは和です。`],
      [[`A positive product with a positive sum: both eigenvalues are positive.`, `積が正で和も正なので、固有値は両方とも正です。`], [`A positive product with a negative sum: both eigenvalues are negative.`, `積が正で和が負なので、固有値は両方とも負です。`], [`A negative product: one eigenvalue of each sign.`, `積が負なので、固有値は正と負が一つずつです。`], [`A zero product: one eigenvalue is $0$, so the form is degenerate.`, `積が 0 なので固有値の一つは $0$ で、形式は退化しています。`]][k]];
  };
  Q['bf-inertia'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = pickForm(r); let p; do { p = [r.int(-3, 3), r.int(-3, 3)]; } while (!p[0] && !p[1]);
        const v = q2(A, p);
        return {
          q: [`For $A=${M2(A)}$, compute $q(p)=p^{\\mathsf T}Ap$ for $p=(${p[0]},${p[1]})$.`, `$A=${M2(A)}$ について、$p=(${p[0]},${p[1]})$ の $q(p)=p^{\\mathsf T}Ap$ を計算してください。`],
          a: { type: 'int', v },
          hint: ['$q(x,y)=ax^2+2bxy+cy^2$.', '$q(x,y)=ax^2+2bxy+cy^2$ です。'],
          sol: [[`$q=${n(A[0])}\\cdot${p[0]}^2+2\\cdot${n(A[1])}\\cdot(${p[0]})(${p[1]})+${n(A[2])}\\cdot${p[1]}^2$.`, `$q=${n(A[0])}\\cdot${p[0]}^2+2\\cdot${n(A[1])}\\cdot(${p[0]})(${p[1]})+${n(A[2])}\\cdot${p[1]}^2$ です。`], [`That is $${v}$: as a basis vector, $p$ would put $${v}$ on the diagonal of the new matrix.`, `これは $${v}$ です。$p$ を基底ベクトルにすると、新しい行列の対角に $${v}$ が並びます。`]],
          set: abc(A),
        };
      }
      const A = pickForm(r, r.int(0, 3)), k = kind2(A), E = eig2(...A), s = sgnCount(E, 1e-9);
      if (form === 1) return {
        q: [`Is the form $q=${formXY(A)}$ positive definite, negative definite, indefinite, or degenerate?`, `形式 $q=${formXY(A)}$ は正定値、負定値、不定値、退化のどれですか。`],
        a: { type: 'choice', opts: KIND2, v: k, fixed: true },
        hint: ['Use the determinant and the trace of its matrix.', '行列の行列式とトレースを使います。'],
        sol: whyKind(A),
        set: abc(A),
      };
      return {
        q: [`What is the signature $(n_+,n_-,n_0)$ of $q=${formXY(A)}$ on $\\mathbb R^2$?`, `$\\mathbb R^2$ 上の $q=${formXY(A)}$ の符号数 $(n_+,n_-,n_0)$ を求めてください。`],
        a: { type: 'tuple', v: s, labels: ['$n_+$', '$n_-$', '$n_0$'] },
        hint: ['The matrix is $\\begin{pmatrix}a&b\\\\b&c\\end{pmatrix}$ with $b$ half the $xy$ coefficient.', '行列は $\\begin{pmatrix}a&b\\\\b&c\\end{pmatrix}$ で、$b$ は $xy$ の係数の半分です。'],
        sol: [[`The matrix is $${M2(A)}$.`, `行列は $${M2(A)}$ です。`], ...whyKind(A), [`So the signature is $${sigTex(s)}$, and every diagonalization of $q$ has these sign counts.`, `したがって符号数は $${sigTex(s)}$ で、$q$ をどう対角化してもこの符号の個数になります。`]],
        set: abc(A),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let A, p1, p2, D1, D2;
        for (;;) {
          A = pickForm(r); if (A[0] * A[2] - A[1] * A[1] === 0) continue;
          p1 = [r.int(-2, 2), r.int(-2, 2)]; if (!p1[0] && !p1[1]) continue;
          const Ap = [A[0] * p1[0] + A[1] * p1[1], A[1] * p1[0] + A[2] * p1[1]], g = gcd(Ap[0], Ap[1]);
          if (!g) continue;
          p2 = [-Ap[1] / g, Ap[0] / g]; D1 = q2(A, p1); D2 = q2(A, p2);
          if (D1 !== 0) break;
        }
        return {
          q: [`Let $A=${M2(A)}$, $p_1=(${p1[0]},${p1[1]})$ and $p_2=(${p2[0]},${p2[1]})$, and $P=[p_1\\ p_2]$. Then $P^{\\mathsf T}AP$ is diagonal. Give its diagonal entries.`, `$A=${M2(A)}$、$p_1=(${p1[0]},${p1[1]})$、$p_2=(${p2[0]},${p2[1]})$、$P=[p_1\\ p_2]$ とします。$P^{\\mathsf T}AP$ は対角行列です。対角成分を求めてください。`],
          a: { type: 'tuple', v: [D1, D2], labels: ['$q(p_1)$', '$q(p_2)$'] },
          hint: ['The entries of $P^{\\mathsf T}AP$ are $B(p_i,p_j)$.', '$P^{\\mathsf T}AP$ の成分は $B(p_i,p_j)$ です。'],
          sol: [[`The off-diagonal entry is $B(p_1,p_2)=p_1^{\\mathsf T}Ap_2=0$: $p_2$ was chosen perpendicular to $Ap_1=(${A[0] * p1[0] + A[1] * p1[1]},${A[1] * p1[0] + A[2] * p1[1]})$.`, `非対角成分は $B(p_1,p_2)=p_1^{\\mathsf T}Ap_2=0$ です。$p_2$ は $Ap_1=(${A[0] * p1[0] + A[1] * p1[1]},${A[1] * p1[0] + A[2] * p1[1]})$ に垂直に選ばれています。`], [`The diagonal entries are $q(p_1)=${D1}$ and $q(p_2)=${D2}$. Their signs agree with the eigenvalues of $A$, as Sylvester's law demands, though the numbers themselves are not eigenvalues.`, `対角成分は $q(p_1)=${D1}$、$q(p_2)=${D2}$ です。シルベスターの法則のとおり符号は $A$ の固有値と一致しますが、値そのものは固有値ではありません。`]],
          set: abc(A),
        };
      }
      if (form === 1) {
        let A, p1, den;
        do { A = pickForm(r); p1 = [r.nz(-2, 2), r.int(-2, 2)]; den = A[0] * p1[0] + A[1] * p1[1]; } while (den === 0);
        const t = -(A[1] * p1[0] + A[2] * p1[1]) / den;
        return {
          q: [`For $A=${M2(A)}$ and $p_1=(${p1[0]},${p1[1]})$, find $t$ so that $p_2=(t,1)$ is $B$-orthogonal to $p_1$, that is $p_1^{\\mathsf T}Ap_2=0$.`, `$A=${M2(A)}$、$p_1=(${p1[0]},${p1[1]})$ について、$p_2=(t,1)$ が $p_1$ と $B$ 直交する、つまり $p_1^{\\mathsf T}Ap_2=0$ となる $t$ を求めてください。`],
          a: { type: 'num', v: t },
          hint: ['First compute the row vector $p_1^{\\mathsf T}A$.', 'まず行ベクトル $p_1^{\\mathsf T}A$ を計算します。'],
          sol: [[`$p_1^{\\mathsf T}A=(${den},${A[1] * p1[0] + A[2] * p1[1]})$, so the condition is $${den}t+${A[1] * p1[0] + A[2] * p1[1]}=0$.`, `$p_1^{\\mathsf T}A=(${den},${A[1] * p1[0] + A[2] * p1[1]})$ なので、条件は $${den}t+${A[1] * p1[0] + A[2] * p1[1]}=0$ です。`], [`$t=${n(t, 4)}$. In the basis $p_1,p_2$ the form has no cross term: this is the conjugate direction the figure draws as the teal line.`, `$t=${n(t, 4)}$ です。基底 $p_1,p_2$ では形式に交差項がありません。これが図の青緑の直線で描いた共役な方向です。`]],
          set: abc(A),
        };
      }
      const a = r.nz(-3, 3), b = r.int(-3, 3), c = r.int(-4, 4), d = c - (b * b) / a, s = sgnCount([a, d]);
      return {
        q: [`Complete the square: $${formXY([a, b, c])}=${a === 1 ? '' : a === -1 ? '-' : a}\\bigl(x+\\beta y\\bigr)^2+\\gamma y^2$. Find $\\gamma$.`, `平方完成します：$${formXY([a, b, c])}=${a === 1 ? '' : a === -1 ? '-' : a}\\bigl(x+\\beta y\\bigr)^2+\\gamma y^2$。$\\gamma$ を求めてください。`],
        a: { type: 'num', v: d, show: Number.isInteger(d) ? undefined : `\\frac{${a * c - b * b}}{${a}}` },
        hint: ['$\\beta=b/a$, and the square produces $(b^2/a)y^2$ that must be taken back.', '$\\beta=b/a$ で、平方から出る $(b^2/a)y^2$ を引き戻します。'],
        sol: [[`$${a}(x+\\tfrac{${b}}{${a}}y)^2=${formXY([a, b, (b * b) / a])}$, so $\\gamma=${c}-\\tfrac{${b * b}}{${a}}=${n(d, 4)}$.`, `$${a}(x+\\tfrac{${b}}{${a}}y)^2=${formXY([a, b, (b * b) / a])}$ なので $\\gamma=${c}-\\tfrac{${b * b}}{${a}}=${n(d, 4)}$ です。`], [`The form is $${polyTex([[a, 'X^2'], [d, 'Y^2']])}$ in the new variables, signature $${sigTex(s)}$. Note $\\gamma=\\det A/a$: completing squares is Gaussian elimination, and the pivots are $a$ and $\\det A/a$.`, `新しい変数では形式は $${polyTex([[a, 'X^2'], [d, 'Y^2']])}$ で、符号数は $${sigTex(s)}$ です。$\\gamma=\\det A/a$ に注意してください。平方完成はガウスの消去法で、ピボットは $a$ と $\\det A/a$ です。`]],
        ...(onGrid(a, -2, 2, 0.1) && onGrid(b, -2, 2, 0.1) && onGrid(c, -2, 2, 0.1) ? { set: { a, b, c } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const l21 = r.int(-2, 2), l31 = r.int(-2, 2), l32 = r.int(-2, 2), d = [r.nz(-3, 3), r.nz(-3, 3), r.nz(-3, 3)];
        const Lm = [[1, 0, 0], [l21, 1, 0], [l31, l32, 1]];
        const A = [0, 1, 2].map((i) => [0, 1, 2].map((j) => Lm[i][0] * d[0] * Lm[j][0] + Lm[i][1] * d[1] * Lm[j][1] + Lm[i][2] * d[2] * Lm[j][2]));
        const s = sgnCount(d);
        const lin1 = polyTex([[1, 'x'], [l21, 'y'], [l31, 'z']]), lin2 = polyTex([[1, 'y'], [l32, 'z']]);
        return {
          q: [`What is the signature $(n_+,n_-,n_0)$ of the form $x^{\\mathsf T}Ax$ with $A=${mat(A)}$?`, `$A=${mat(A)}$ に対する形式 $x^{\\mathsf T}Ax$ の符号数 $(n_+,n_-,n_0)$ を求めてください。`],
          a: { type: 'tuple', v: s, labels: ['$n_+$', '$n_-$', '$n_0$'] },
          hint: ['Eliminate symmetrically (complete squares): the pivots have the same signs as the eigenvalues.', '対称に消去（平方完成）します。ピボットの符号は固有値の符号と同じです。'],
          sol: [[`Elimination gives the pivots $${d[0]}$, $${d[1]}$, $${d[2]}$, so $q=${d[0]}(${lin1})^2${d[1] < 0 ? '' : '+'}${d[1]}(${lin2})^2${d[2] < 0 ? '' : '+'}${d[2]}z^2$.`, `消去法でピボット $${d[0]}$、$${d[1]}$、$${d[2]}$ が得られ、$q=${d[0]}(${lin1})^2${d[1] < 0 ? '' : '+'}${d[1]}(${lin2})^2${d[2] < 0 ? '' : '+'}${d[2]}z^2$ となります。`], [`The three brackets are independent linear forms, so by Sylvester's law the signature is $${sigTex(s)}$, the sign count of the eigenvalues, with no eigenvalue computed.`, `三つの括弧は独立な一次形式なので、シルベスターの法則により符号数は $${sigTex(s)}$ で、固有値の符号の個数に一致します。固有値を計算する必要はありません。`]],
        };
      }
      if (form === 1) {
        const a = r.pick([1, 2, 3, 4]), c = r.pick([1, 2, 4, 9]), Tm = Math.sqrt(a * c);
        return {
          q: [`The form $${a === 1 ? '' : a}x^2+2txy+${c === 1 ? '' : c}y^2$ is positive definite exactly when $|t|<T$. Find $T$.`, `形式 $${a === 1 ? '' : a}x^2+2txy+${c === 1 ? '' : c}y^2$ が正定値になるのは $|t|<T$ のときです。$T$ を求めてください。`],
          a: { type: 'num', v: Tm, show: Number.isInteger(Tm) ? undefined : `\\sqrt{${a * c}}` },
          hint: ['With a positive corner entry, positive definite means a positive determinant.', '左上の成分が正なら、正定値であることは行列式が正であることと同じです。'],
          sol: [[`The matrix is $\\begin{pmatrix}${a}&t\\\\t&${c}\\end{pmatrix}$ with $a=${a}>0$, so it is positive definite exactly when $${a * c}-t^2>0$.`, `行列は $\\begin{pmatrix}${a}&t\\\\t&${c}\\end{pmatrix}$ で $a=${a}>0$ なので、正定値であることは $${a * c}-t^2>0$ と同じです。`], [`So $T=\\sqrt{${a * c}}=${n(Tm, 4)}$. At $|t|=T$ the form is degenerate, signature $(1,0,1)$; beyond it, indefinite, $(1,1,0)$.`, `したがって $T=\\sqrt{${a * c}}=${n(Tm, 4)}$ です。$|t|=T$ では形式は退化して符号数 $(1,0,1)$、それを超えると不定値 $(1,1,0)$ になります。`]],
          ...(onGrid(Tm - 0.1, -2, 2, 0.1) && c <= 2 && a <= 2 ? { set: { a, b: Math.round((Tm - 0.1) * 10) / 10, c } } : {}),
        };
      }
      const d1 = r.nz(-6, 6), d2 = r.nz(-6, 6), k = r.pick([-3, -2, 2, 3]), dA = (d1 * d2) / (k * k);
      if (r.chance(0.5)) return {
        q: [`In the basis given by the columns of $P$, with $\\det P=${k}$, a form on $\\mathbb R^2$ has matrix $P^{\\mathsf T}AP=\\mathrm{diag}(${d1},${d2})$. What is $\\det A$?`, `$\\det P=${k}$ の行列 $P$ の列を基底にすると、$\\mathbb R^2$ 上のある形式の行列は $P^{\\mathsf T}AP=\\mathrm{diag}(${d1},${d2})$ です。$\\det A$ を求めてください。`],
        a: { type: 'num', v: dA },
        hint: ['$\\det(P^{\\mathsf T}AP)=(\\det P)^2\\det A$.', '$\\det(P^{\\mathsf T}AP)=(\\det P)^2\\det A$ です。'],
        sol: [[`$${d1 * d2}=(${k})^2\\det A$, so $\\det A=${d1 * d2}/${k * k}=${n(dA, 4)}$.`, `$${d1 * d2}=(${k})^2\\det A$ なので $\\det A=${d1 * d2}/${k * k}=${n(dA, 4)}$ です。`], [`The square $(\\det P)^2$ is positive, so the sign of the determinant is an invariant of the form: here ${dA > 0 ? 'positive, so both entries share a sign' : 'negative, so the form is indefinite in every basis'}.`, `$(\\det P)^2$ は正なので、行列式の符号は形式の不変量です。ここでは${dA > 0 ? '正なので、二つの成分は同じ符号です' : '負なので、形式はどの基底でも不定値です'}。`]],
      };
      return {
        q: [`A form has $\\det A=${n(dA, 4)}$. In a basis $P$ with $\\det P=${k}$ it becomes $\\mathrm{diag}(${d1},\\,d)$. Find $d$.`, `ある形式は $\\det A=${n(dA, 4)}$ です。$\\det P=${k}$ の基底 $P$ では $\\mathrm{diag}(${d1},\\,d)$ になります。$d$ を求めてください。`],
        a: { type: 'num', v: d2 },
        hint: ['$\\det(P^{\\mathsf T}AP)=(\\det P)^2\\det A$.', '$\\det(P^{\\mathsf T}AP)=(\\det P)^2\\det A$ です。'],
        sol: [[`$${d1}\\,d=(${k})^2\\cdot${n(dA, 4)}=${d1 * d2}$.`, `$${d1}\\,d=(${k})^2\\cdot${n(dA, 4)}=${d1 * d2}$ です。`], [`So $d=${d2}$. Its sign is forced: it must be ${dA > 0 ? 'the sign of' : 'opposite to'} $${d1}$, which is Sylvester's law seen through the determinant.`, `したがって $d=${d2}$ です。その符号は決まっていて、$${d1}$ と${dA > 0 ? '同じ' : '逆'}でなければなりません。行列式を通して見たシルベスターの法則です。`]],
      };
    },
  ];

  /* ---------------- bf-gram-schmidt ---------------- */
  const pdForm = (r) => { for (;;) { const A = [r.int(1, 2), r.int(-1, 1), r.int(1, 2)]; if (A[0] * A[2] - A[1] * A[1] > 0) return A; } };
  const vec = (r, lo = -2, hi = 2) => { for (;;) { const v = [r.int(lo, hi), r.int(lo, hi)]; if (v[0] || v[1]) return v; } };
  const gsSet = (A, v1, v2) => ({ a: A[0], b: A[1], c: A[2], v1x: v1[0], v1y: v1[1], v2x: v2[0], v2y: v2[1] });
  const sqrtShow = (x) => (Number.isInteger(Math.sqrt(x)) ? undefined : `\\sqrt{${n(x)}}`);
  Q['bf-gram-schmidt'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = pickForm(r), x = vec(r), y = vec(r), v = B2(A, x, y);
        return {
          q: [`With $B(x,y)=x^{\\mathsf T}Ay$ and $A=${M2(A)}$, compute $B(x,y)$ for $x=(${x[0]},${x[1]})$ and $y=(${y[0]},${y[1]})$.`, `$B(x,y)=x^{\\mathsf T}Ay$、$A=${M2(A)}$ とします。$x=(${x[0]},${x[1]})$、$y=(${y[0]},${y[1]})$ に対する $B(x,y)$ を計算してください。`],
          a: { type: 'int', v },
          hint: ['Compute $Ay$ first, then take the ordinary dot product with $x$.', 'まず $Ay$ を求め、次に $x$ との普通の内積をとります。'],
          sol: [[`$Ay=(${A[0] * y[0] + A[1] * y[1]},${A[1] * y[0] + A[2] * y[1]})$.`, `$Ay=(${A[0] * y[0] + A[1] * y[1]},${A[1] * y[0] + A[2] * y[1]})$ です。`], [`$x\\cdot Ay=${v}$. With $A=I$ this would be the dot product $${x[0] * y[0] + x[1] * y[1]}$; the matrix changes which vectors count as perpendicular.`, `$x\\cdot Ay=${v}$ です。$A=I$ なら普通の内積 $${x[0] * y[0] + x[1] * y[1]}$ になります。行列によって、どのベクトルが直交とみなされるかが変わります。`]],
          set: gsSet(A, x, y),
        };
      }
      if (form === 1) {
        const A = pdForm(r), v = vec(r), q = q2(A, v);
        return {
          q: [`The inner product $\\langle x,y\\rangle=x^{\\mathsf T}Ay$ with $A=${M2(A)}$ gives $v=(${v[0]},${v[1]})$ what length $\\|v\\|=\\sqrt{\\langle v,v\\rangle}$?`, `$A=${M2(A)}$ による内積 $\\langle x,y\\rangle=x^{\\mathsf T}Ay$ では、$v=(${v[0]},${v[1]})$ の長さ $\\|v\\|=\\sqrt{\\langle v,v\\rangle}$ はいくつですか。`],
          a: { type: 'num', v: Math.sqrt(q), show: sqrtShow(q) },
          hint: ['$\\langle v,v\\rangle=q(v)=ax^2+2bxy+cy^2$.', '$\\langle v,v\\rangle=q(v)=ax^2+2bxy+cy^2$ です。'],
          sol: [[`$q(v)=${q}$.`, `$q(v)=${q}$ です。`], [`$\\|v\\|=\\sqrt{${q}}=${n(Math.sqrt(q), 4)}$, against the Euclidean $${n(Math.hypot(...v), 4)}$. The vectors of length 1 form the ellipse $q=1$, not the unit circle.`, `$\\|v\\|=\\sqrt{${q}}=${n(Math.sqrt(q), 4)}$ で、ユークリッドの長さは $${n(Math.hypot(...v), 4)}$ です。長さ 1 のベクトルは単位円ではなく楕円 $q=1$ をなします。`]],
          set: gsSet(A, v, [0, 1]),
        };
      }
      const a = r.int(-4, 4) / 2, b = r.int(-4, 4) / 2, c = r.int(-4, 4) / 2, A = [a, b, c], yes = a > 0 && a * c - b * b > 0;
      return {
        q: [`Is $\\langle x,y\\rangle=x^{\\mathsf T}Ay$ with $A=${M2(A)}$ an inner product?`, `$A=${M2(A)}$ による $\\langle x,y\\rangle=x^{\\mathsf T}Ay$ は内積ですか。`],
        a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: yes ? 0 : 1, fixed: true },
        hint: ['Symmetry is given; it is an inner product exactly when $A$ is positive definite: $a>0$ and $\\det A>0$.', '対称性はあるので、内積であることは $A$ が正定値であること、つまり $a>0$ かつ $\\det A>0$ と同じです。'],
        sol: [[`$a=${n(a)}$ and $\\det A=${n(a * c - b * b)}$.`, `$a=${n(a)}$、$\\det A=${n(a * c - b * b)}$ です。`], [yes ? 'Both are positive, so $q(v)>0$ for every $v\\neq0$: an inner product, whose unit circle is an ellipse.' : `Not both positive, so some $v\\neq0$ has $q(v)\\le0$, ${a * c - b * b < 0 ? 'for instance along a null line,' : ''} and $\\sqrt{q(v)}$ is not a length.`, yes ? 'どちらも正なので、$v\\neq0$ ならいつも $q(v)>0$ です。内積で、その単位円は楕円です。' : `両方が正ではないので、$q(v)\\le0$ となる $v\\neq0$ があり${a * c - b * b < 0 ? '（たとえば零直線の上）' : ''}、$\\sqrt{q(v)}$ は長さになりません。`]],
        set: { a, b, c },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      let A, v1, v2;
      do { A = pdForm(r); v1 = vec(r); v2 = vec(r); } while (v1[0] * v2[1] - v1[1] * v2[0] === 0);
      const q1 = q2(A, v1), b12 = B2(A, v1, v2), w2 = [v2[0] - (b12 / q1) * v1[0], v2[1] - (b12 / q1) * v1[1]], qw = q2(A, v2) - (b12 * b12) / q1;
      const head = [`For the inner product $\\langle x,y\\rangle=x^{\\mathsf T}Ay$ with $A=${M2(A)}$, run Gram–Schmidt on $v_1=(${v1[0]},${v1[1]})$, $v_2=(${v2[0]},${v2[1]})$.`, `$A=${M2(A)}$ による内積 $\\langle x,y\\rangle=x^{\\mathsf T}Ay$ について、$v_1=(${v1[0]},${v1[1]})$、$v_2=(${v2[0]},${v2[1]})$ にグラム・シュミットの方法を使います。`];
      const s1 = [`$\\langle v_1,v_1\\rangle=${q1}$ and $\\langle v_2,v_1\\rangle=${b12}$.`, `$\\langle v_1,v_1\\rangle=${q1}$、$\\langle v_2,v_1\\rangle=${b12}$ です。`];
      if (form === 0) return {
        q: [`${head[0]} Find $w_2=v_2-\\frac{\\langle v_2,v_1\\rangle}{\\langle v_1,v_1\\rangle}v_1$ to 2 decimals.`, `${head[1]}$w_2=v_2-\\frac{\\langle v_2,v_1\\rangle}{\\langle v_1,v_1\\rangle}v_1$ を小数第 2 位まで求めてください。`],
        a: { type: 'tuple', v: w2, labels: ['$x$', '$y$'], tol: 0.01 },
        hint: ['Use the inner product $x^{\\mathsf T}Ay$ in both brackets, not the dot product.', '二つのかっこには普通の内積ではなく $x^{\\mathsf T}Ay$ を使います。'],
        sol: [s1, [`$w_2=(${v2[0]},${v2[1]})-\\frac{${b12}}{${q1}}(${v1[0]},${v1[1]})=(${n(w2[0], 4)},${n(w2[1], 4)})$.`, `$w_2=(${v2[0]},${v2[1]})-\\frac{${b12}}{${q1}}(${v1[0]},${v1[1]})=(${n(w2[0], 4)},${n(w2[1], 4)})$ です。`], [`Check: $\\langle w_2,v_1\\rangle=0$ for $A$, although the ordinary dot product $w_2\\cdot v_1=${n(w2[0] * v1[0] + w2[1] * v1[1], 4)}$ need not vanish.`, `確認：$A$ について $\\langle w_2,v_1\\rangle=0$ ですが、普通の内積 $w_2\\cdot v_1=${n(w2[0] * v1[0] + w2[1] * v1[1], 4)}$ は 0 とは限りません。`]],
        set: gsSet(A, v1, v2),
      };
      if (form === 1) return {
        q: [`${head[0]} What is $\\langle w_2,w_2\\rangle$, where $w_2$ is the part of $v_2$ orthogonal to $v_1$?`, `${head[1]}$w_2$ を $v_2$ の $v_1$ に直交する部分とするとき、$\\langle w_2,w_2\\rangle$ はいくつですか。`],
        a: { type: 'num', v: qw },
        hint: ['Pythagoras holds for any inner product: $\\langle v_2,v_2\\rangle=\\langle w_2,w_2\\rangle+\\frac{\\langle v_2,v_1\\rangle^2}{\\langle v_1,v_1\\rangle}$.', 'ピタゴラスの定理はどの内積でも成り立ちます：$\\langle v_2,v_2\\rangle=\\langle w_2,w_2\\rangle+\\frac{\\langle v_2,v_1\\rangle^2}{\\langle v_1,v_1\\rangle}$。'],
        sol: [s1, [`$\\langle v_2,v_2\\rangle=${q2(A, v2)}$, so $\\langle w_2,w_2\\rangle=${q2(A, v2)}-\\frac{${b12 * b12}}{${q1}}=${n(qw, 4)}$.`, `$\\langle v_2,v_2\\rangle=${q2(A, v2)}$ なので $\\langle w_2,w_2\\rangle=${q2(A, v2)}-\\frac{${b12 * b12}}{${q1}}=${n(qw, 4)}$ です。`], [`It also equals $\\det G/\\langle v_1,v_1\\rangle$ for the Gram matrix $G$: $${q1 * q2(A, v2) - b12 * b12}/${q1}$. Then $e_2=w_2/\\sqrt{${n(qw, 4)}}$.`, `これはグラム行列 $G$ を使って $\\det G/\\langle v_1,v_1\\rangle=${q1 * q2(A, v2) - b12 * b12}/${q1}$ とも書けます。そして $e_2=w_2/\\sqrt{${n(qw, 4)}}$ です。`]],
        set: gsSet(A, v1, v2),
      };
      const a = r.int(2, 20) / 10, c = r.int(2, 20) / 10, bmax = Math.floor(Math.sqrt(a * c) * 10 - 1e-9) / 10, b = Math.round(r.real(-bmax, bmax, 1) * 10) / 10, dA = a * c - b * b, A2 = [a, b, c];
      return {
        q: [`$e_1,e_2$ is an orthonormal basis for $\\langle x,y\\rangle=x^{\\mathsf T}Ay$, $A=${M2(A2)}$. What is the area of the parallelogram they span (to 3 decimals)?`, `$e_1,e_2$ は $A=${M2(A2)}$ による内積 $\\langle x,y\\rangle=x^{\\mathsf T}Ay$ の正規直交基底です。それらが張る平行四辺形の面積を小数第 3 位まで求めてください。`],
        a: { type: 'num', v: 1 / Math.sqrt(dA), tol: 0.0015 },
        hint: ['With $P=[e_1\\ e_2]$, orthonormality says $P^{\\mathsf T}AP=I$; take determinants.', '$P=[e_1\\ e_2]$ とすると、正規直交性は $P^{\\mathsf T}AP=I$ です。行列式をとります。'],
        sol: [[`$(\\det P)^2\\det A=1$ and $\\det A=${n(dA, 4)}$.`, `$(\\det P)^2\\det A=1$ で、$\\det A=${n(dA, 4)}$ です。`], [`The area is $|\\det P|=1/\\sqrt{${n(dA, 4)}}=${n(1 / Math.sqrt(dA), 4)}$, the same for every orthonormal basis: these are conjugate semi-diameters of the ellipse $q=1$, and Apollonius's theorem says their parallelogram has constant area.`, `面積は $|\\det P|=1/\\sqrt{${n(dA, 4)}}=${n(1 / Math.sqrt(dA), 4)}$ で、どの正規直交基底でも同じです。これらは楕円 $q=1$ の共役半径で、アポロニウスの定理により、その平行四辺形の面積は一定です。`]],
        set: { a, b, c },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [x, y, s] = r.pick([[2, 1, 1], [3, 1, 0.5], [3, 2, 0.5], [5, 3, 0.4], [5, 4, 0.4], [4, 1, 0.5]]), m = Math.sqrt(x * x - y * y);
        const e2 = [y / m, x / m];
        if (r.chance(0.5)) return {
          q: [`Run Gram–Schmidt for the Minkowski form $q=x^2-y^2$ (normalizing to $q=\\pm1$) on $v_1=(${x},${y})$, $v_2=(0,1)$. Find $e_2$.`, `ミンコフスキー形式 $q=x^2-y^2$ について（$q=\\pm1$ に正規化して）、$v_1=(${x},${y})$、$v_2=(0,1)$ にグラム・シュミットの方法を使います。$e_2$ を求めてください。`],
          a: { type: 'tuple', v: e2, labels: ['$x$', '$y$'] },
          hint: ['$e_1=v_1/\\sqrt{q(v_1)}$; then subtract $\\varepsilon_1B(v_2,e_1)e_1$ with $\\varepsilon_1=+1$, and divide by $\\sqrt{|q(w_2)|}$.', '$e_1=v_1/\\sqrt{q(v_1)}$ とし、$\\varepsilon_1=+1$ として $\\varepsilon_1B(v_2,e_1)e_1$ を引き、$\\sqrt{|q(w_2)|}$ で割ります。'],
          sol: [[`$q(v_1)=${x * x - y * y}>0$, so $e_1=(${x},${y})/\\sqrt{${x * x - y * y}}$ and $B(v_2,e_1)=-${y}/\\sqrt{${x * x - y * y}}$.`, `$q(v_1)=${x * x - y * y}>0$ なので $e_1=(${x},${y})/\\sqrt{${x * x - y * y}}$、$B(v_2,e_1)=-${y}/\\sqrt{${x * x - y * y}}$ です。`], [`$w_2=(0,1)+\\frac{${y}}{${x * x - y * y}}(${x},${y})=\\frac{${x}}{${x * x - y * y}}(${y},${x})$, with $q(w_2)=-\\frac{${x * x}}{${x * x - y * y}}<0$.`, `$w_2=(0,1)+\\frac{${y}}{${x * x - y * y}}(${x},${y})=\\frac{${x}}{${x * x - y * y}}(${y},${x})$ で、$q(w_2)=-\\frac{${x * x}}{${x * x - y * y}}<0$ です。`], [`$e_2=(${y},${x})/\\sqrt{${x * x - y * y}}=(${n(e2[0], 4)},${n(e2[1], 4)})$: the mirror image of $e_1$ in the null line $y=x$. The pair $e_1,e_2$ is a Lorentz boost of the standard basis.`, `$e_2=(${y},${x})/\\sqrt{${x * x - y * y}}=(${n(e2[0], 4)},${n(e2[1], 4)})$ で、零直線 $y=x$ に関する $e_1$ の鏡像です。組 $e_1,e_2$ は標準基底をローレンツ・ブーストしたものです。`]],
          set: { a: 1, b: 0, c: -1, v1x: Math.round(x * s * 100) / 100, v1y: Math.round(y * s * 100) / 100, v2x: 0, v2y: 1 },
        };
        return {
          q: [`For $q=x^2-y^2$, Gram–Schmidt on $v_1=(${x},${y})$, $v_2=(0,1)$ leaves $w_2=v_2-\\varepsilon_1B(v_2,e_1)e_1$. What is $q(w_2)$?`, `$q=x^2-y^2$ について、$v_1=(${x},${y})$、$v_2=(0,1)$ にグラム・シュミットの方法を使うと $w_2=v_2-\\varepsilon_1B(v_2,e_1)e_1$ が残ります。$q(w_2)$ はいくつですか。`],
          a: { type: 'num', v: -(x * x) / (x * x - y * y) },
          hint: ['The Gram determinant is preserved: $q(v_1)\\,q(w_2)=\\det G$ for $G=\\bigl(B(v_i,v_j)\\bigr)$.', 'グラム行列式は保たれます。$G=\\bigl(B(v_i,v_j)\\bigr)$ について $q(v_1)\\,q(w_2)=\\det G$ です。'],
          sol: [[`$G=\\begin{pmatrix}${x * x - y * y}&${-y}\\\\${-y}&-1\\end{pmatrix}$, $\\det G=-${x * x - y * y}-${y * y}=-${x * x}$.`, `$G=\\begin{pmatrix}${x * x - y * y}&${-y}\\\\${-y}&-1\\end{pmatrix}$、$\\det G=-${x * x - y * y}-${y * y}=-${x * x}$ です。`], [`So $q(w_2)=-${x * x}/${x * x - y * y}=${n(-(x * x) / (x * x - y * y), 4)}$: negative, so $e_2$ is spacelike while $e_1$ is timelike, the signature $(1,1,0)$ again.`, `したがって $q(w_2)=-${x * x}/${x * x - y * y}=${n(-(x * x) / (x * x - y * y), 4)}$ です。負なので、$e_1$ が時間的なのに対し $e_2$ は空間的で、符号数はやはり $(1,1,0)$ です。`]],
          set: { a: 1, b: 0, c: -1, v1x: Math.round(x * s * 100) / 100, v1y: Math.round(y * s * 100) / 100, v2x: 0, v2y: 1 },
        };
      }
      if (form === 1) {
        const A = pdForm(r), first = r.chance(0.5);
        const ex = first ? `(${A[0]}*t+${A[1]})/sqrt(${A[0]})` : `(${A[1]}+${A[2]}*t)/sqrt(${A[2]})`;
        const v1 = first ? '(1,0)' : '(0,1)', v2 = first ? '(t,1)' : '(1,t)';
        return {
          q: [`With $\\langle x,y\\rangle=x^{\\mathsf T}Ay$, $A=${M2(A)}$, take $v_1=${v1}$ and $v_2=${v2}$. Give the coefficient $\\langle v_2,e_1\\rangle$ of $e_1$ in $v_2$, as a function of $t$.`, `$A=${M2(A)}$ による $\\langle x,y\\rangle=x^{\\mathsf T}Ay$ で、$v_1=${v1}$、$v_2=${v2}$ とします。$v_2$ の $e_1$ 方向の係数 $\\langle v_2,e_1\\rangle$ を $t$ の関数として求めてください。`],
          a: { type: 'expr', v: ex, vars: ['t'], dom: { t: [-2, 2] }, lhs: ['$\\langle v_2,e_1\\rangle=$', '$\\langle v_2,e_1\\rangle=$'] },
          hint: ['$e_1=v_1/\\|v_1\\|$ and $\\|v_1\\|^2$ is a diagonal entry of $A$.', '$e_1=v_1/\\|v_1\\|$ で、$\\|v_1\\|^2$ は $A$ の対角成分です。'],
          sol: [[`$\\|v_1\\|^2=${first ? A[0] : A[2]}$, so $e_1=${v1}/\\sqrt{${first ? A[0] : A[2]}}$.`, `$\\|v_1\\|^2=${first ? A[0] : A[2]}$ なので $e_1=${v1}/\\sqrt{${first ? A[0] : A[2]}}$ です。`], [`$\\langle v_2,v_1\\rangle=${first ? `${A[0]}t+${A[1]}` : `${A[1]}+${A[2]}t`}$, so $\\langle v_2,e_1\\rangle=(${first ? `${A[0]}t+${A[1]}` : `${A[1]}+${A[2]}t`})/\\sqrt{${first ? A[0] : A[2]}}$. It is the entry $r_{12}$ of the triangular factor $R$, linear in $t$.`, `$\\langle v_2,v_1\\rangle=${first ? `${A[0]}t+${A[1]}` : `${A[1]}+${A[2]}t`}$ なので $\\langle v_2,e_1\\rangle=(${first ? `${A[0]}t+${A[1]}` : `${A[1]}+${A[2]}t`})/\\sqrt{${first ? A[0] : A[2]}}$ です。これは三角行列 $R$ の成分 $r_{12}$ で、$t$ の一次式です。`]],
        };
      }
      let v1, v2, a, b, s;
      do { v1 = vec(r); v2 = vec(r); a = r.int(1, 2); b = r.int(-1, 1); s = v1[1] * v2[1]; } while (s === 0 || v1[0] * v2[1] - v1[1] * v2[0] === 0);
      const c = -(a * v1[0] * v2[0] + b * (v1[0] * v2[1] + v1[1] * v2[0])) / s;
      return {
        q: [`For which $c$ are $v_1=(${v1[0]},${v1[1]})$ and $v_2=(${v2[0]},${v2[1]})$ orthogonal for $B(x,y)=x^{\\mathsf T}Ay$ with $A=\\begin{pmatrix}${a}&${b}\\\\${b}&c\\end{pmatrix}$?`, `$A=\\begin{pmatrix}${a}&${b}\\\\${b}&c\\end{pmatrix}$ による $B(x,y)=x^{\\mathsf T}Ay$ について、$v_1=(${v1[0]},${v1[1]})$ と $v_2=(${v2[0]},${v2[1]})$ が直交するのは $c$ がいくつのときですか。`],
        a: { type: 'num', v: c },
        hint: ['$B(v_1,v_2)$ is linear in $c$; set it to zero.', '$B(v_1,v_2)$ は $c$ の一次式なので、0 とおきます。'],
        sol: [[`$B(v_1,v_2)=${a}\\cdot(${v1[0] * v2[0]})+${b}\\cdot(${v1[0] * v2[1] + v1[1] * v2[0]})+c\\cdot(${s})$.`, `$B(v_1,v_2)=${a}\\cdot(${v1[0] * v2[0]})+${b}\\cdot(${v1[0] * v2[1] + v1[1] * v2[0]})+c\\cdot(${s})$ です。`], [`Setting it to $0$ gives $c=${n(c, 4)}$. ${a * c - b * b > 0 ? 'Then $A$ is positive definite, and $v_1,v_2$ are conjugate directions of the ellipse $q=1$.' : 'Then $A$ is not positive definite, so the two vectors are orthogonal for a form that is not an inner product.'}`, `0 とおくと $c=${n(c, 4)}$ です。${a * c - b * b > 0 ? 'このとき $A$ は正定値で、$v_1,v_2$ は楕円 $q=1$ の共役な方向です。' : 'このとき $A$ は正定値ではないので、二つのベクトルは内積ではない形式について直交しています。'}`]],
        ...(onGrid(c, -2, 2, 0.1) ? { set: gsSet([a, b, c], v1, v2) } : {}),
      };
    },
  ];
})();
