'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const tx = String.raw, PI = Math.PI, TAU = 2 * PI;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const SRC = [0.9, 0.6];
  const FUN = [
    { u: (x, y) => x * x - y * y, tex: 'x^2-y^2' },
    { u: (x, y) => x * x * x - 3 * x * y * y, tex: 'x^3-3xy^2' },
    { u: (x, y) => Math.exp(x) * Math.cos(y), tex: 'e^x\\cos y' },
  ];
  const cz = (p, q) => { const im = q === 0 ? '' : `${q < 0 ? '-' : p === 0 ? '' : '+'}${Math.abs(q) === 1 ? '' : Math.abs(q)}i`; const t = (p === 0 && q !== 0 ? '' : String(p)) + im; return /[+-]/.test(t) ? `(${t})` : t; };
  const pn = (x) => (x < 0 ? `(${x})` : `${x}`);
  const pt = (x, y) => `(${n(x)},\\,${n(y)})`;
  // harmonic measure of the counterclockwise arc al..be at (x, y), with the argument in [0, 2 pi)
  const arcMeasure = (x, y, al, be) => {
    const ax = Math.cos(be) - x, ay = Math.sin(be) - y, bx = Math.cos(al) - x, by = Math.sin(al) - y;
    let t = Math.atan2(bx * ay - by * ax, bx * ax + by * ay); if (t < 0) t += TAU;
    return { t, w: t / PI - (be - al) / TAU };
  };
  const signed = (c, s, first) => (c === 0 ? '' : `${c < 0 ? '-' : first ? '' : '+'}${Math.abs(c) === 1 && s ? '' : n(Math.abs(c))}${s}`);
  const poly = (terms) => { let out = '', first = true; for (const [c, s] of terms) { const p = signed(c, s, first); if (p) { out += p; first = false; } } return out || '0'; };

  /* ---------------- hf-mean-value ---------------- */
  Q['hf-mean-value'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const i = r.int(0, 2), ax = r.int(-10, 10) / 10, ay = r.int(-10, 10) / 10, rad = r.int(2, 12) / 10, v = FUN[i].u(ax, ay);
        return {
          q: [`The function $u=${FUN[i].tex}$ is harmonic in the whole plane. What is the average of $u$ over the circle of center $${pt(ax, ay)}$ and radius $${n(rad)}$?`, `関数 $u=${FUN[i].tex}$ は平面全体で調和です。中心 $${pt(ax, ay)}$、半径 $${n(rad)}$ の円周上での $u$ の平均はいくつですか。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['Use the mean value property: no integral is needed.', '平均値の性質を使います。積分は必要ありません。'],
          sol: [[`A harmonic function equals its average over every circle in its domain, so the average is $u$ at the center.`, `調和関数はその定義域内のどの円周についても平均と中心の値が等しいので、平均は中心での $u$ の値です。`], [`$u${pt(ax, ay)}=${n(v, 4)}$, whatever the radius $${n(rad)}$.`, `半径 $${n(rad)}$ によらず、$u${pt(ax, ay)}=${n(v, 4)}$ です。`]],
          set: { fn: i, ax, ay, r: rad },
        };
      }
      if (form === 1) {
        const ax = r.int(-10, 10) / 10, ay = r.int(-10, 10) / 10, rad = r.int(2, 12) / 10, v = ax * ax + ay * ay + rad * rad;
        return {
          q: [`What is the average of $u=x^2+y^2$ over the circle of center $${pt(ax, ay)}$ and radius $${n(rad)}$?`, `中心 $${pt(ax, ay)}$、半径 $${n(rad)}$ の円周上での $u=x^2+y^2$ の平均はいくつですか。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['Write a point of the circle as $a+r(\\cos\\theta,\\sin\\theta)$ and expand: the cross terms average to zero.', '円周上の点を $a+r(\\cos\\theta,\\sin\\theta)$ と書いて展開します。交差項の平均は 0 です。'],
          sol: [[`$|a+re^{i\\theta}|^2=|a|^2+2r\\,\\mathrm{Re}(\\bar a e^{i\\theta})+r^2$, and the middle term averages to $0$.`, `$|a+re^{i\\theta}|^2=|a|^2+2r\\,\\mathrm{Re}(\\bar a e^{i\\theta})+r^2$ で、真ん中の項の平均は $0$ です。`], [`So the mean is $|a|^2+r^2=${n(ax * ax + ay * ay)}+${n(rad * rad)}=${n(v)}$, larger than $u(a)$ because $x^2+y^2$ is subharmonic, not harmonic.`, `よって平均は $|a|^2+r^2=${n(ax * ax + ay * ay)}+${n(rad * rad)}=${n(v)}$ です。$x^2+y^2$ は調和ではなく劣調和なので、$u(a)$ より大きくなります。`]],
          set: { fn: 4, ax, ay, r: rad },
        };
      }
      const c = r.int(-9, 9) || 4, rad = r.int(1, 5);
      return {
        q: [`$u$ is harmonic on a region containing the closed disc $|z-a|\\le ${rad}$, and $u(a)=${c}$. What is $\\displaystyle\\int_0^{2\\pi}u(a+${rad}e^{i\\theta})\\,d\\theta$?`, `$u$ は閉円板 $|z-a|\\le ${rad}$ を含む領域で調和で、$u(a)=${c}$ です。$\\displaystyle\\int_0^{2\\pi}u(a+${rad}e^{i\\theta})\\,d\\theta$ はいくつですか。`],
        a: { type: 'num', v: TAU * c, show: `${2 * c}\\pi` },
        hint: ['The integral is $2\\pi$ times the average over the circle.', 'この積分は円周上の平均の $2\\pi$ 倍です。'],
        sol: [[`By the mean value property the average over the circle is $u(a)=${c}$.`, `平均値の性質から、円周上の平均は $u(a)=${c}$ です。`], [`The integral over $\\theta$ is $2\\pi$ times that average: $2\\pi\\cdot${c}=${n(TAU * c, 4)}$. The radius ${rad} plays no role.`, `$\\theta$ についての積分はその平均の $2\\pi$ 倍で、$2\\pi\\cdot${c}=${n(TAU * c, 4)}$ です。半径 ${rad} は関係しません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const inside = r.chance(0.5);
        let ax, ay, rad, d;
        for (let k = 0; k < 50; k++) {
          ax = r.int(-12, 12) / 20; ay = r.int(-12, 12) / 20; rad = r.int(4, 24) / 20; d = Math.hypot(ax - SRC[0], ay - SRC[1]);
          if ((inside ? d < rad - 0.08 : d > rad + 0.08)) break;
        }
        const v = Math.log(Math.max(rad, d));
        return {
          q: [`Let $s=(0.9,\\,0.6)$ and $u(z)=\\log|z-s|$. What is the average of $u$ over the circle of center $${pt(ax, ay)}$ and radius $${n(rad)}$? Give 3 decimals.`, `$s=(0.9,\\,0.6)$、$u(z)=\\log|z-s|$ とします。中心 $${pt(ax, ay)}$、半径 $${n(rad)}$ の円周上での $u$ の平均を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['First decide whether $s$ lies inside the circle. $\\log|z-s|$ is harmonic everywhere except at $s$.', 'まず $s$ が円の内側にあるかどうかを確かめます。$\\log|z-s|$ は $s$ 以外のすべての点で調和です。'],
          sol: [[`The distance from the center to $s$ is $|a-s|=${n(d, 4)}$, ${d < rad ? 'less' : 'more'} than the radius $${n(rad)}$.`, `中心から $s$ までの距離は $|a-s|=${n(d, 4)}$ で、半径 $${n(rad)}$ より${d < rad ? '小さい' : '大きい'}です。`],
            d < rad ? [`$s$ is inside, so the mean value property does not apply. Jensen's formula gives the mean $\\log\\max(r,|a-s|)=\\log ${n(rad)}=${n(v, 4)}$.`, `$s$ は内側にあるので平均値の性質は使えません。イェンセンの公式から平均は $\\log\\max(r,|a-s|)=\\log ${n(rad)}=${n(v, 4)}$ です。`]
              : [`$u$ is harmonic on the closed disc, so the mean is $u(a)=\\log|a-s|=${n(v, 4)}$.`, `$u$ は閉円板上で調和なので、平均は $u(a)=\\log|a-s|=${n(v, 4)}$ です。`]],
          set: { fn: 3, ax, ay, r: rad },
        };
      }
      if (form === 1) {
        const A = r.nz(-3, 3), B = r.int(-4, 4), C = r.nz(-5, 5), Dd = r.int(-6, 6), p = r.int(-3, 3), q = r.int(-3, 3), rad = r.int(1, 6);
        const v = A * (p * p - q * q) + B * p * q + C * p + Dd;
        const tex = poly([[A, 'x^2'], [-A, 'y^2'], [B, 'xy'], [C, 'x'], [Dd, '']]);
        return {
          q: [`What is the average of $u=${tex}$ over the circle $|z-${cz(p, q)}|=${rad}$?`, `円周 $|z-${cz(p, q)}|=${rad}$ 上での $u=${tex}$ の平均はいくつですか。`],
          a: { type: 'num', v },
          hint: ['Check that $\\Delta u=0$ first.', 'まず $\\Delta u=0$ を確かめます。'],
          sol: [[`$u_{xx}+u_{yy}=${2 * A}+(${-2 * A})=0$, so $u$ is harmonic everywhere.`, `$u_{xx}+u_{yy}=${2 * A}+(${-2 * A})=0$ なので、$u$ は至る所で調和です。`], [`The mean value property gives the average $u(${p},${q})=${v}$, independent of the radius ${rad}.`, `平均値の性質から、平均は半径 ${rad} によらず $u(${p},${q})=${v}$ です。`]],
        };
      }
      const a = r.nz(-4, 4), b = r.int(-5, 5), d = r.nz(-4, 4), p = r.int(-2, 2), q = r.int(-2, 2), rad = r.int(1, 4);
      const c = -a, mean = a * p * p + b * p * q + c * q * q + d * p;
      return {
        q: [`For which $c$ is $u=${poly([[a, 'x^2'], [b, 'xy']])}+cy^2${poly([[d, 'x']]).startsWith('-') ? '' : '+'}${poly([[d, 'x']])}$ harmonic, and what is then its average $M$ over the circle of center $(${p},${q})$ and radius $${rad}$?`, `$u=${poly([[a, 'x^2'], [b, 'xy']])}+cy^2${poly([[d, 'x']]).startsWith('-') ? '' : '+'}${poly([[d, 'x']])}$ が調和になる $c$ と、そのときの中心 $(${p},${q})$、半径 $${rad}$ の円周上での平均 $M$ を求めてください。`],
        a: { type: 'tuple', v: [c, mean], labels: ['$c$', '$M$'] },
        hint: ['$\\Delta u=2a+2c$ for the quadratic part; the $xy$ and linear terms are harmonic already.', '2 次の部分では $\\Delta u=2a+2c$ です。$xy$ の項と 1 次の項はもともと調和です。'],
        sol: [[`$\\Delta u=${2 * a}+2c$, which vanishes for $c=${c}$.`, `$\\Delta u=${2 * a}+2c$ で、これは $c=${c}$ のとき 0 になります。`], [`Then the average is $u(${p},${q})=${a}\\cdot${p * p}+(${b})\\cdot${p * q}+(${c})\\cdot${q * q}+(${d})\\cdot${p}=${mean}$.`, `このとき平均は $u(${p},${q})=${a}\\cdot${p * p}+(${b})\\cdot${p * q}+(${c})\\cdot${q * q}+(${d})\\cdot${p}=${mean}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const al = r.nz(-3, 4), be = r.nz(-3, 4), p = r.int(-3, 3), q = r.int(-3, 3), rad = r.int(1, 4);
        const ua = al * p * p + be * q * q, v = ua + (al + be) * rad * rad / 2;
        return {
          q: [`$u=${poly([[al, 'x^2'], [be, 'y^2']])}$. What is the average of $u$ over the circle of center $(${p},${q})$ and radius $${rad}$?`, `$u=${poly([[al, 'x^2'], [be, 'y^2']])}$ とします。中心 $(${p},${q})$、半径 $${rad}$ の円周上での $u$ の平均はいくつですか。`],
          a: { type: 'num', v },
          hint: ['For constant $\\Delta u$ the circle mean is $u(a)+\\Delta u\\,r^2/4$.', '$\\Delta u$ が定数なら、円周平均は $u(a)+\\Delta u\\,r^2/4$ です。'],
          sol: [[`$\\Delta u=${2 * al}+${2 * be}=${2 * (al + be)}$ is constant, and $u(a)=${ua}$.`, `$\\Delta u=${2 * al}+${2 * be}=${2 * (al + be)}$ は定数で、$u(a)=${ua}$ です。`], [`$\\frac{d}{dr}M(r)=\\frac{r}{2}\\Delta u$ for constant $\\Delta u$, so $M(r)=u(a)+\\Delta u\\,r^2/4=${ua}+${2 * (al + be)}\\cdot${rad * rad}/4=${n(v)}$.`, `$\\Delta u$ が定数なら $\\frac{d}{dr}M(r)=\\frac{r}{2}\\Delta u$ なので、$M(r)=u(a)+\\Delta u\\,r^2/4=${ua}+${2 * (al + be)}\\cdot${rad * rad}/4=${n(v)}$ です。`], [al + be === 0 ? ['Here $\\Delta u=0$, so the answer is just $u(a)$: the mean value property.', 'ここでは $\\Delta u=0$ なので、答えは $u(a)$ そのもの、つまり平均値の性質です。'] : [`The gap ${n(v - ua)} from $u(a)$ measures how far $u$ is from harmonic.`, `$u(a)$ からのずれ ${n(v - ua)} は、$u$ が調和からどれだけ離れているかを表します。`]][0]],
        };
      }
      if (form === 1) {
        const k = r.int(0, 3), c = r.nz(-3, 3), m = r.int(2, 4);
        const opts = [
          { u: 'x^4', v: '3*r^4/8', s: 'r^4\\overline{\\cos^4\\theta}=\\tfrac38r^4' },
          { u: 'x^2y^2', v: 'r^4/8', s: 'r^4\\overline{\\cos^2\\theta\\sin^2\\theta}=\\tfrac18r^4' },
          { u: `(x${c < 0 ? '-' : '+'}${Math.abs(c)})^2`, v: `${c * c}+r^2/2`, s: `${c * c}+r^2\\overline{\\cos^2\\theta}=${c * c}+\\tfrac12r^2` },
          { u: `x^2+${m}y^2`, v: `${1 + m}*r^2/2`, s: `r^2(\\overline{\\cos^2\\theta}+${m}\\,\\overline{\\sin^2\\theta})=\\tfrac{${1 + m}}{2}r^2` },
        ][k];
        return {
          q: [`Find the average $M(r)$ of $u=${opts.u}$ over the circle $|z|=r$, as a function of $r$.`, `円周 $|z|=r$ 上での $u=${opts.u}$ の平均 $M(r)$ を $r$ の関数として求めてください。`],
          a: { type: 'expr', v: opts.v, vars: ['r'], dom: { r: [0.3, 2] }, lhs: ['$M(r)=$', '$M(r)=$'] },
          hint: ['Put $x=r\\cos\\theta$, $y=r\\sin\\theta$ and use $\\overline{\\cos^2}=\\tfrac12$, $\\overline{\\cos^4}=\\tfrac38$, $\\overline{\\cos^2\\sin^2}=\\tfrac18$ (averages over a period).', '$x=r\\cos\\theta$、$y=r\\sin\\theta$ とおき、1 周期での平均 $\\overline{\\cos^2}=\\tfrac12$、$\\overline{\\cos^4}=\\tfrac38$、$\\overline{\\cos^2\\sin^2}=\\tfrac18$ を使います。'],
          sol: [[`On the circle $u=${opts.u.replace(/x/g, '(r\\cos\\theta)').replace(/y/g, '(r\\sin\\theta)')}$; odd powers of $\\cos\\theta$ average to $0$.`, `円周上では $u=${opts.u.replace(/x/g, '(r\\cos\\theta)').replace(/y/g, '(r\\sin\\theta)')}$ です。$\\cos\\theta$ の奇数乗の平均は $0$ です。`], [`So $M(r)=${opts.s}$. It is not constant because $u$ is not harmonic; it grows because $u$ is subharmonic.`, `よって $M(r)=${opts.s}$ です。$u$ は調和でないので定数にならず、劣調和なので増加します。`]],
        };
      }
      if (form === 2) {
        const ax = r.int(-10, 10) / 10, ay = r.int(-10, 10) / 10, rad = r.int(3, 12) / 10;
        let best = -Infinity, bt = 0;
        for (let k = 0; k < 20000; k++) { const t = TAU * k / 20000, v = (ax + rad * Math.cos(t)) ** 2 - (ay + rad * Math.sin(t)) ** 2; if (v > best) { best = v; bt = t; } }
        return {
          q: [`What is the largest value of $u=x^2-y^2$ on the closed disc of center $${pt(ax, ay)}$ and radius $${n(rad)}$? Give 2 decimals.`, `中心 $${pt(ax, ay)}$、半径 $${n(rad)}$ の閉円板上での $u=x^2-y^2$ の最大値を小数第 2 位まで求めてください。`],
          a: { type: 'num', v: best, tol: 0.01 },
          hint: ['By the maximum principle you only need to search the boundary circle.', '最大値原理により、境界の円周だけを調べれば十分です。'],
          sol: [[`$u$ is harmonic, so its maximum over the closed disc is attained on the circle $x=${n(ax)}+${n(rad)}\\cos\\theta$, $y=${n(ay)}+${n(rad)}\\sin\\theta$.`, `$u$ は調和なので、閉円板上の最大値は円周 $x=${n(ax)}+${n(rad)}\\cos\\theta$、$y=${n(ay)}+${n(rad)}\\sin\\theta$ 上でとられます。`], [`There $u=${n(ax * ax - ay * ay)}+${n(2 * rad)}(${n(ax)}\\cos\\theta-(${n(ay)})\\sin\\theta)+${n(rad * rad)}\\cos2\\theta$, largest at $\\theta\\approx${n(bt, 3)}$.`, `そこでは $u=${n(ax * ax - ay * ay)}+${n(2 * rad)}(${n(ax)}\\cos\\theta-(${n(ay)})\\sin\\theta)+${n(rad * rad)}\\cos2\\theta$ で、$\\theta\\approx${n(bt, 3)}$ で最大になります。`], [`The maximum is $${n(best, 4)}$; the gold disc in the figure shows it on the rim, never inside.`, `最大値は $${n(best, 4)}$ です。図でも最大は縁にあり、内部には来ません。`]],
          set: { fn: 0, ax, ay, r: rad },
        };
      }
      const m = r.int(1, 9) / 10, rad = Math.exp(-m);
      return {
        q: [`$s$ lies inside the circle $|z-a|=r$, and the average of $\\log|z-s|$ over that circle is $-${n(m)}$. Find $r$ to 3 decimals.`, `$s$ は円 $|z-a|=r$ の内側にあり、その円周上での $\\log|z-s|$ の平均は $-${n(m)}$ です。$r$ を小数第 3 位まで求めてください。`],
        a: { type: 'num', v: rad, tol: 0.001 },
        hint: ['Jensen: the circle mean of $\\log|z-s|$ is $\\log\\max(r,|a-s|)$.', 'イェンセンの公式：$\\log|z-s|$ の円周平均は $\\log\\max(r,|a-s|)$ です。'],
        sol: [[`With $s$ inside, $|a-s|<r$, so the mean is $\\log r$, whatever the exact position of $s$.`, `$s$ が内側なら $|a-s|<r$ なので、$s$ の正確な位置によらず平均は $\\log r$ です。`], [`$\\log r=-${n(m)}$ gives $r=e^{-${n(m)}}=${n(rad, 4)}$.`, `$\\log r=-${n(m)}$ から $r=e^{-${n(m)}}=${n(rad, 4)}$ です。`]],
      };
    },
  ];

  /* ---------------- hf-poisson ---------------- */
  const PHIS = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 240, 270, 300, 315, 330];
  const trigData = (r) => {
    const A = r.int(-4, 4), B = r.nz(-3, 3), C = r.nz(-3, 3), useSin = r.chance(0.5);
    const tex = `${A === 0 ? '' : A}${B < 0 ? '-' : A === 0 ? '' : '+'}${Math.abs(B) === 1 ? '' : Math.abs(B)}\\cos\\theta${C < 0 ? '-' : '+'}${Math.abs(C) === 1 ? '' : Math.abs(C)}\\${useSin ? 'sin' : 'cos'}2\\theta`;
    return { A, B, C, useSin, tex, ext: (rho, ph) => A + B * rho * Math.cos(ph) + C * rho * rho * (useSin ? Math.sin(2 * ph) : Math.cos(2 * ph)) };
  };
  Q['hf-poisson'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const D = trigData(r);
        return {
          q: [`The harmonic function $u$ on the unit disc has boundary values $g(\\theta)=${D.tex}$. What is $u(0)$?`, `単位円板上の調和関数 $u$ の境界値が $g(\\theta)=${D.tex}$ です。$u(0)$ はいくつですか。`],
          a: { type: 'num', v: D.A },
          hint: ['The value at the center is the mean of the boundary data.', '中心での値は境界値の平均です。'],
          sol: [[`At $z=0$ the Poisson kernel is $1$, so $u(0)=\\frac1{2\\pi}\\int_0^{2\\pi}g\\,d\\theta$.`, `$z=0$ ではポアソン核は $1$ なので、$u(0)=\\frac1{2\\pi}\\int_0^{2\\pi}g\\,d\\theta$ です。`], [`$\\cos\\theta$ and $\\${D.useSin ? 'sin' : 'cos'}2\\theta$ average to $0$ over a period, leaving $u(0)=${D.A}$.`, `$\\cos\\theta$ と $\\${D.useSin ? 'sin' : 'cos'}2\\theta$ の 1 周期の平均は $0$ なので、$u(0)=${D.A}$ が残ります。`]],
        };
      }
      if (form === 1) {
        const rho = r.int(1, 18) / 20, phi = r.pick(PHIS), opp = r.chance(0.4), v = opp ? (1 - rho) / (1 + rho) : (1 + rho) / (1 - rho);
        return {
          q: [`For the probe $z_0=${n(rho)}e^{i\\varphi}$, what is the Poisson weight $P(z_0,\\theta)$ at the boundary point ${opp ? 'opposite to' : 'nearest to'} $z_0$, $\\theta=\\varphi${opp ? '+\\pi' : ''}$?`, `調べる点 $z_0=${n(rho)}e^{i\\varphi}$ に対して、$z_0$ に${opp ? '最も遠い' : '最も近い'}境界の点 $\\theta=\\varphi${opp ? '+\\pi' : ''}$ でのポアソンの重み $P(z_0,\\theta)$ はいくつですか。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['$P=\\dfrac{1-\\rho^2}{1-2\\rho\\cos(\\theta-\\varphi)+\\rho^2}$.', '$P=\\dfrac{1-\\rho^2}{1-2\\rho\\cos(\\theta-\\varphi)+\\rho^2}$ です。'],
          sol: [[`With $\\cos(\\theta-\\varphi)=${opp ? -1 : 1}$ the denominator is $(1${opp ? '+' : '-'}\\rho)^2$ and the numerator is $(1-\\rho)(1+\\rho)$.`, `$\\cos(\\theta-\\varphi)=${opp ? -1 : 1}$ なので分母は $(1${opp ? '+' : '-'}\\rho)^2$、分子は $(1-\\rho)(1+\\rho)$ です。`], [`So $P=\\frac{1${opp ? '-' : '+'}\\rho}{1${opp ? '+' : '-'}\\rho}=${n(v, 4)}$: ${opp ? 'the far side of the circle counts less than average' : 'the nearby boundary counts more than average'}.`, `よって $P=\\frac{1${opp ? '-' : '+'}\\rho}{1${opp ? '+' : '-'}\\rho}=${n(v, 4)}$ です。${opp ? '遠い側の境界は平均より軽く数えられます' : '近い境界は平均より重く数えられます'}。`]],
          set: { rho, phi },
        };
      }
      const three = r.chance(0.5), rho = r.int(2, 18) / 20, phi = r.pick(PHIS), ph = phi * PI / 180;
      const v = three ? rho ** 3 * Math.cos(3 * ph) : rho * Math.cos(ph);
      return {
        q: [`The boundary data are $g(\\theta)=\\cos ${three ? 3 : ''}\\theta$. What is the harmonic extension $u$ at $z_0=${n(rho)}e^{i\\cdot${phi}^\\circ}$?`, `境界値が $g(\\theta)=\\cos ${three ? 3 : ''}\\theta$ です。調和拡張 $u$ の $z_0=${n(rho)}e^{i\\cdot${phi}^\\circ}$ での値はいくつですか。`],
        a: { type: 'num', v, tol: 0.002 },
        hint: ['$r^n\\cos n\\theta=\\mathrm{Re}\\,z^n$ is harmonic and equals $\\cos n\\theta$ on $r=1$.', '$r^n\\cos n\\theta=\\mathrm{Re}\\,z^n$ は調和で、$r=1$ で $\\cos n\\theta$ に一致します。'],
        sol: [[`The extension is $u=r^{${three ? 3 : 1}}\\cos ${three ? 3 : ''}\\theta$, which is harmonic and has the right boundary values.`, `拡張は $u=r^{${three ? 3 : 1}}\\cos ${three ? 3 : ''}\\theta$ で、調和で正しい境界値をもちます。`], [`$u(z_0)=${n(rho)}^{${three ? 3 : 1}}\\cos(${three ? 3 * phi : phi}^\\circ)=${n(v, 4)}$.`, `$u(z_0)=${n(rho)}^{${three ? 3 : 1}}\\cos(${three ? 3 * phi : phi}^\\circ)=${n(v, 4)}$ です。`]],
        set: { mode: 0, data: three ? 4 : 1, rho, phi },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const D = trigData(r), rho = r.int(2, 18) / 20, phi = r.pick(PHIS), ph = phi * PI / 180, v = D.ext(rho, ph);
        return {
          q: [`Solve the Dirichlet problem on the unit disc with $g(\\theta)=${D.tex}$ and evaluate $u$ at $r=${n(rho)}$, $\\theta=${phi}^\\circ$. Give 3 decimals.`, `単位円板で境界値 $g(\\theta)=${D.tex}$ のディリクレ問題を解き、$r=${n(rho)}$、$\\theta=${phi}^\\circ$ での $u$ の値を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['Damp each harmonic of order $n$ by $r^n$.', '次数 $n$ の調和成分をそれぞれ $r^n$ 倍します。'],
          sol: [[`$u(r,\\theta)=${D.A}+${pn(D.B)}\\,r\\cos\\theta+${pn(D.C)}\\,r^2\\${D.useSin ? 'sin' : 'cos'}2\\theta$: each term is harmonic and the sum equals $g$ at $r=1$.`, `$u(r,\\theta)=${D.A}+${pn(D.B)}\\,r\\cos\\theta+${pn(D.C)}\\,r^2\\${D.useSin ? 'sin' : 'cos'}2\\theta$ です。各項は調和で、和は $r=1$ で $g$ に一致します。`], [`At $r=${n(rho)}$, $\\theta=${phi}^\\circ$: $${D.A}+${pn(D.B)}\\cdot${n(rho * Math.cos(ph), 4)}+${pn(D.C)}\\cdot${n(rho * rho * (D.useSin ? Math.sin(2 * ph) : Math.cos(2 * ph)), 4)}=${n(v, 4)}$.`, `$r=${n(rho)}$、$\\theta=${phi}^\\circ$ では $${D.A}+${pn(D.B)}\\cdot${n(rho * Math.cos(ph), 4)}+${pn(D.C)}\\cdot${n(rho * rho * (D.useSin ? Math.sin(2 * ph) : Math.cos(2 * ph)), 4)}=${n(v, 4)}$ です。`]],
        };
      }
      if (form === 1) {
        const vals = Array.from({ length: 8 }, () => r.int(-9, 9) / 10), mean = vals.reduce((s, x) => s + x, 0) / 8;
        const k = r.int(0, 7), wk = 1 / 8;
        return {
          q: [`Boundary data are constant on the 8 equal arcs of the circle, with values $${vals.map((x) => n(x)).join(',\\ ')}$. What is $u(0)$, and what is the harmonic measure at $0$ of one arc?`, `境界値は円周を 8 等分した弧の上でそれぞれ一定で、値は $${vals.map((x) => n(x)).join(',\\ ')}$ です。$u(0)$ と、1 つの弧の $0$ での調和測度を求めてください。`],
          a: { type: 'tuple', v: [mean, wk], labels: ['$u(0)$', '$\\omega$'], tol: 0.0005 },
          hint: ['Seen from the center every arc gets the same weight.', '中心から見ると、どの弧も同じ重みをもちます。'],
          sol: [[`At $0$ the Poisson weight is uniform, so each arc has harmonic measure $\\frac{2\\pi/8}{2\\pi}=\\frac18$.`, `$0$ ではポアソンの重みは一様なので、各弧の調和測度は $\\frac{2\\pi/8}{2\\pi}=\\frac18$ です。`], [`$u(0)=\\sum_k g_k\\,\\omega_k=\\frac18(${vals.map((x) => n(x)).join('+').replace(/\+-/g, '-')})=${n(mean, 4)}$.`, `$u(0)=\\sum_k g_k\\,\\omega_k=\\frac18(${vals.map((x) => n(x)).join('+').replace(/\+-/g, '-')})=${n(mean, 4)}$ です。`]],
        };
      }
      const c = r.int(2, 9), rho = r.int(2, 16) / 20, lo = c * (1 - rho) / (1 + rho), hi = c * (1 + rho) / (1 - rho);
      return {
        q: [`$u\\ge0$ is harmonic on the unit disc with $u(0)=${c}$. Harnack's inequality bounds $u$ on the circle $|z|=${n(rho)}$. Give the lower and upper bounds.`, `$u\\ge0$ は単位円板上の調和関数で、$u(0)=${c}$ です。ハルナックの不等式が円 $|z|=${n(rho)}$ 上の $u$ に与える下界と上界を求めてください。`],
        a: { type: 'tuple', v: [lo, hi], labels: ['$\\min$', '$\\max$'], tol: 0.005 },
        hint: ['The Poisson kernel lies between $\\frac{1-\\rho}{1+\\rho}$ and $\\frac{1+\\rho}{1-\\rho}$, and the data are non-negative.', 'ポアソン核は $\\frac{1-\\rho}{1+\\rho}$ と $\\frac{1+\\rho}{1-\\rho}$ の間にあり、境界値は非負です。'],
        sol: [[`$u(z)=\\frac1{2\\pi}\\int P(z,\\theta)g\\,d\\theta$ with $g\\ge0$, and $\\frac{1-\\rho}{1+\\rho}\\le P\\le\\frac{1+\\rho}{1-\\rho}$.`, `$u(z)=\\frac1{2\\pi}\\int P(z,\\theta)g\\,d\\theta$、$g\\ge0$ で、$\\frac{1-\\rho}{1+\\rho}\\le P\\le\\frac{1+\\rho}{1-\\rho}$ です。`], [`Multiplying by $\\frac1{2\\pi}\\int g=u(0)=${c}$: $${n(lo, 4)}\\le u\\le${n(hi, 4)}$ on $|z|=${n(rho)}$.`, `$\\frac1{2\\pi}\\int g=u(0)=${c}$ を掛けて、$|z|=${n(rho)}$ 上で $${n(lo, 4)}\\le u\\le${n(hi, 4)}$ です。`]],
        set: { rho },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 4);
        const opts = [
          { g: '\\cos^2\\theta', v: '1/2+(x^2-y^2)/2', s: '\\tfrac12+\\tfrac12\\cos2\\theta', u: '\\tfrac12+\\tfrac12(x^2-y^2)', data: 2 },
          { g: '\\sin^2\\theta', v: '1/2-(x^2-y^2)/2', s: '\\tfrac12-\\tfrac12\\cos2\\theta', u: '\\tfrac12-\\tfrac12(x^2-y^2)' },
          { g: '\\sin\\theta\\cos\\theta', v: 'x*y', s: '\\tfrac12\\sin2\\theta', u: '\\tfrac12\\cdot2xy=xy', data: 3 },
          { g: '\\cos^3\\theta', v: '(3*x+x^3-3*x*y^2)/4', s: '\\tfrac34\\cos\\theta+\\tfrac14\\cos3\\theta', u: '\\tfrac34x+\\tfrac14(x^3-3xy^2)' },
          { g: '\\sin^3\\theta', v: '(3*y-3*x^2*y+y^3)/4', s: '\\tfrac34\\sin\\theta-\\tfrac14\\sin3\\theta', u: '\\tfrac34y-\\tfrac14(3x^2y-y^3)' },
        ][k];
        return {
          q: [`Find the harmonic function $u(x,y)$ on the unit disc with boundary values $g=${opts.g}$, as a polynomial in $x$ and $y$.`, `単位円板上で境界値 $g=${opts.g}$ をもつ調和関数 $u(x,y)$ を、$x$ と $y$ の多項式として求めてください。`],
          a: { type: 'expr', v: opts.v, vars: ['x', 'y'], dom: { x: [-0.6, 0.6], y: [-0.6, 0.6] }, lhs: ['$u(x,y)=$', '$u(x,y)=$'] },
          hint: ['Rewrite $g$ with multiple angles, then use $r^n\\cos n\\theta=\\mathrm{Re}\\,z^n$ and $r^n\\sin n\\theta=\\mathrm{Im}\\,z^n$.', '$g$ を倍角で書き直し、$r^n\\cos n\\theta=\\mathrm{Re}\\,z^n$、$r^n\\sin n\\theta=\\mathrm{Im}\\,z^n$ を使います。'],
          sol: [[`$${opts.g}=${opts.s}$.`, `$${opts.g}=${opts.s}$ です。`], [`Replace each $\\cos n\\theta$, $\\sin n\\theta$ by $\\mathrm{Re}\\,z^n$, $\\mathrm{Im}\\,z^n$: $u=${opts.u}$, a harmonic polynomial equal to $g$ on the circle, and by uniqueness the solution.`, `各 $\\cos n\\theta$、$\\sin n\\theta$ を $\\mathrm{Re}\\,z^n$、$\\mathrm{Im}\\,z^n$ に置き換えると $u=${opts.u}$ です。円周上で $g$ に等しい調和多項式で、一意性によりこれが解です。`]],
          ...(opts.data ? { set: { mode: 0, data: opts.data } } : {}),
        };
      }
      if (form === 1) {
        const p = r.pick([0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9]), y = Math.tan(PI * (p - 0.5) / 2);
        return {
          q: [`The data are $g=1$ on the upper half of the circle and $g=0$ on the lower half. At which height $y$ on the segment from $0$ to $i$ does the solution equal $${n(p)}$? Give 3 decimals.`, `境界値は円周の上半分で $g=1$、下半分で $g=0$ です。$0$ から $i$ への線分上で解が $${n(p)}$ になる高さ $y$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v: y, tol: 0.002 },
          hint: ['The harmonic measure of an arc is $\\varphi/\\pi-|I|/2\\pi$, with $\\varphi$ the angle at $z$ between the chord ends.', '弧の調和測度は $\\varphi/\\pi-|I|/2\\pi$ で、$\\varphi$ は $z$ から見た弦の両端の間の角です。'],
          sol: [[`At $z=iy$ the endpoints $\\pm1$ are seen at an angle $\\varphi=\\pi+2\\arctan y$ (measured through the upper arc), so $u(iy)=\\frac12+\\frac2\\pi\\arctan y$.`, `$z=iy$ から端点 $\\pm1$ を見る角は（上の弧の側に測って）$\\varphi=\\pi+2\\arctan y$ なので、$u(iy)=\\frac12+\\frac2\\pi\\arctan y$ です。`], [`$\\frac12+\\frac2\\pi\\arctan y=${n(p)}$ gives $y=\\tan\\bigl(\\frac\\pi2(${n(p)}-\\tfrac12)\\bigr)=${n(y, 4)}$.`, `$\\frac12+\\frac2\\pi\\arctan y=${n(p)}$ から $y=\\tan\\bigl(\\frac\\pi2(${n(p)}-\\tfrac12)\\bigr)=${n(y, 4)}$ です。`]],
        };
      }
      const k = r.int(2, 9), rho = (k - 1) / (k + 1);
      return {
        q: [`For which radius $\\rho$ does Harnack's upper bound $u(z)\\le\\frac{1+\\rho}{1-\\rho}u(0)$ allow $u$ to reach $${k}$ times its central value?`, `ハルナックの上界 $u(z)\\le\\frac{1+\\rho}{1-\\rho}u(0)$ が $u$ に中心の値の $${k}$ 倍まで許すのは、半径 $\\rho$ がいくつのときですか。`],
        a: { type: 'num', v: rho, show: `\\tfrac{${k - 1}}{${k + 1}}` },
        hint: ['Solve $\\frac{1+\\rho}{1-\\rho}=k$ for $\\rho$.', '$\\frac{1+\\rho}{1-\\rho}=k$ を $\\rho$ について解きます。'],
        sol: [[`$1+\\rho=${k}(1-\\rho)$, so $\\rho=\\frac{${k}-1}{${k}+1}=\\frac{${k - 1}}{${k + 1}}$.`, `$1+\\rho=${k}(1-\\rho)$ なので $\\rho=\\frac{${k}-1}{${k}+1}=\\frac{${k - 1}}{${k + 1}}$ です。`], [`The bound is attained in the limit by data concentrated at the nearest boundary point: the kernel's peak at $\\theta=\\varphi$ is exactly $${k}$ there.`, `この上界は、最も近い境界点に集中した境界値の極限で達成されます。そこでの核の山 $\\theta=\\varphi$ はちょうど $${k}$ です。`]],
        ...(Math.abs(rho * 20 - Math.round(rho * 20)) < 1e-9 ? { set: { rho: Math.round(rho * 20) / 20 } } : {}),
      };
    },
  ];

  /* ---------------- hf-random-walk ---------------- */
  const arcOf = (w) => [PI / 2 - w * PI / 360, PI / 2 + w * PI / 360];
  Q['hf-random-walk'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const w = r.int(3, 33) * 10, v = w / 360;
        return {
          q: [`Brownian walkers start at the center of the unit disc. What fraction of them, in the long run, leave through an arc of ${w}°?`, `ブラウン運動するウォーカーが単位円板の中心から出発します。長い目で見て、${w}° の弧から出ていく割合はいくつですか。`],
          a: { type: 'num', v, tol: 0.001 },
          hint: ['From the center no direction is preferred.', '中心からはどの方向も特別ではありません。'],
          sol: [[`By rotational symmetry the exit point is uniform on the circle: the Poisson kernel at $0$ is $1$.`, `回転対称性から、出口の点は円周上で一様に分布します。$0$ でのポアソン核は $1$ です。`], [`The fraction is the arc's share of the circle, $${w}/360=${n(v, 4)}$: the harmonic measure of the arc seen from the center.`, `割合は弧が円周に占める割合 $${w}/360=${n(v, 4)}$ で、中心から見た弧の調和測度です。`]],
          set: { x0: 0, y0: 0, w },
        };
      }
      if (form === 1) {
        const N = r.int(2, 50) * 100, k = r.int(Math.round(N * 0.1), Math.round(N * 0.9)), v = k / N;
        return {
          q: [`${N} walkers are released from $z_0$; ${k} of them end on the hot arc where $g=1$, the rest where $g=0$. What is the Monte Carlo estimate of $u(z_0)$?`, `$z_0$ から ${N} 人のウォーカーを放したところ、${k} 人が $g=1$ の熱い弧で、残りが $g=0$ のところで止まりました。$u(z_0)$ のモンテカルロ推定値はいくつですか。`],
          a: { type: 'num', v, tol: 0.0005 },
          hint: ['$u(z_0)$ is the expected boundary value at the exit point.', '$u(z_0)$ は出口での境界値の期待値です。'],
          sol: [[`Each walker contributes its boundary value, $1$ or $0$, so the sample mean is the fraction of hot exits.`, `各ウォーカーは境界値 $1$ か $0$ を与えるので、標本平均は熱い弧に出た割合です。`], [`$\\hat u=${k}/${N}=${n(v, 4)}$.`, `$\\hat u=${k}/${N}=${n(v, 4)}$ です。`]],
        };
      }
      const p = r.int(1, 9) / 10, N = r.pick([100, 400, 900, 1600, 2500, 3600]), v = Math.sqrt(p * (1 - p) / N);
      return {
        q: [`The true hitting probability is $u=${n(p)}$. What is the standard error $\\sigma$ of the estimate from ${N} independent walkers?`, `真の到達確率は $u=${n(p)}$ です。${N} 人の独立なウォーカーによる推定の標準誤差 $\\sigma$ はいくつですか。`],
        a: { type: 'num', v, tol: 0.0002 },
        hint: ['Each walker is a Bernoulli trial.', '各ウォーカーはベルヌーイ試行です。'],
        sol: [[`One walker has variance $u(1-u)=${n(p * (1 - p))}$; the mean of $N$ independent ones has variance $u(1-u)/N$.`, `1 人のウォーカーの分散は $u(1-u)=${n(p * (1 - p))}$ で、独立な $N$ 人の平均の分散は $u(1-u)/N$ です。`], [`$\\sigma=\\sqrt{${n(p * (1 - p))}/${N}}=${n(v, 4)}$; the band in the figure is $\\pm2\\sigma$.`, `$\\sigma=\\sqrt{${n(p * (1 - p))}/${N}}=${n(v, 4)}$ です。図の帯は $\\pm2\\sigma$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const y = r.int(-8, 8) / 10, v = 0.5 + 2 / PI * Math.atan(y);
        return {
          q: [`The hot arc is the upper half of the circle. Walkers start at $z_0=${n(y)}i$. What fraction of them end on the hot arc? Give 3 decimals.`, `熱い弧は円周の上半分です。ウォーカーは $z_0=${n(y)}i$ から出発します。熱い弧で止まる割合を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['The answer is the harmonic measure of the upper arc at $z_0$; use the angle subtended by the chord from $-1$ to $1$.', '答えは $z_0$ での上の弧の調和測度です。$-1$ から $1$ への弦を見込む角を使います。'],
          sol: [[`The angle at $iy$ through the upper arc between the endpoints $\\pm1$ is $\\varphi=\\pi+2\\arctan y$, and $\\omega=\\varphi/\\pi-\\frac12$.`, `$iy$ から端点 $\\pm1$ を上の弧の側に見込む角は $\\varphi=\\pi+2\\arctan y$ で、$\\omega=\\varphi/\\pi-\\frac12$ です。`], [`$\\omega=\\frac12+\\frac2\\pi\\arctan(${n(y)})=${n(v, 4)}$.`, `$\\omega=\\frac12+\\frac2\\pi\\arctan(${n(y)})=${n(v, 4)}$ です。`]],
          set: { x0: 0, y0: y, w: 180 },
        };
      }
      if (form === 1) {
        const p = r.int(1, 9) / 10, e = r.pick([0.005, 0.01, 0.02]), N = Math.ceil(p * (1 - p) / (e * e) - 1e-9);
        return {
          q: [`The hitting probability is about $${n(p)}$. How many walkers are needed for a standard error of at most $${n(e)}$?`, `到達確率はおよそ $${n(p)}$ です。標準誤差を $${n(e)}$ 以下にするには何人のウォーカーが必要ですか。`],
          a: { type: 'int', v: N },
          hint: ['Solve $\\sqrt{u(1-u)/N}\\le e$ for $N$.', '$\\sqrt{u(1-u)/N}\\le e$ を $N$ について解きます。'],
          sol: [[`$N\\ge u(1-u)/e^2=${n(p * (1 - p))}/${n(e * e)}=${n(p * (1 - p) / (e * e), 5)}$.`, `$N\\ge u(1-u)/e^2=${n(p * (1 - p))}/${n(e * e)}=${n(p * (1 - p) / (e * e), 5)}$ です。`], [`So $N=${N}$. Halving the error costs four times the walkers: Monte Carlo converges like $1/\\sqrt N$.`, `よって $N=${N}$ です。誤差を半分にするには 4 倍のウォーカーが必要で、モンテカルロ法は $1/\\sqrt N$ のように収束します。`]],
        };
      }
      if (form === 2) {
        const m = r.int(4, 20), k = r.int(1, m - 1);
        return {
          q: [`A walker on $\\{0,1,\\dots,${m}\\}$ steps $\\pm1$ with equal probability and stops at $0$ or $${m}$. Starting at $${k}$, what is the probability of stopping at $${m}$?`, `$\\{0,1,\\dots,${m}\\}$ 上のウォーカーが等確率で $\\pm1$ ずつ動き、$0$ か $${m}$ で止まります。$${k}$ から出発したとき、$${m}$ で止まる確率はいくつですか。`],
          a: { type: 'num', v: k / m, show: `\\tfrac{${k}}{${m}}` },
          hint: ['$h(j)$ is the average of $h(j-1)$ and $h(j+1)$: discrete harmonic in one dimension means linear.', '$h(j)$ は $h(j-1)$ と $h(j+1)$ の平均です。1 次元の離散調和関数は 1 次関数です。'],
          sol: [[`$h(j)=\\tfrac12h(j-1)+\\tfrac12h(j+1)$ with $h(0)=0$, $h(${m})=1$, so $h$ is linear: $h(j)=j/${m}$.`, `$h(j)=\\tfrac12h(j-1)+\\tfrac12h(j+1)$、$h(0)=0$、$h(${m})=1$ なので $h$ は 1 次関数で、$h(j)=j/${m}$ です。`], [`$h(${k})=${k}/${m}=${n(k / m, 4)}$: the one-dimensional Dirichlet problem, solved by a straight line.`, `$h(${k})=${k}/${m}=${n(k / m, 4)}$ です。1 次元のディリクレ問題で、解は直線です。`]],
        };
      }
      const x0 = r.int(-6, 6) / 10, y0 = r.int(-6, 6) / 10, w = r.int(3, 30) * 10, [al, be] = arcOf(w), A = arcMeasure(x0, y0, al, be);
      return {
        q: [`The hot arc has length ${w}° and is centered at the top of the circle. Walkers start at $z_0=${pt(x0, y0)}$. Which fraction ends on the hot arc? Give 3 decimals.`, `熱い弧は長さ ${w}° で、円周の一番上を中心とします。ウォーカーは $z_0=${pt(x0, y0)}$ から出発します。熱い弧で止まる割合を小数第 3 位まで求めてください。`],
        a: { type: 'num', v: A.w, tol: 0.002 },
        hint: ['$\\omega(z,I)=\\varphi/\\pi-|I|/2\\pi$, where $\\varphi$ is the angle at $z$ from one end of the arc to the other, measured through the arc.', '$\\omega(z,I)=\\varphi/\\pi-|I|/2\\pi$ で、$\\varphi$ は $z$ から見た弧の一端から他端までの角（弧の側に測ります）です。'],
        sol: [[`The arc runs from $${n(al * 180 / PI, 4)}^\\circ$ to $${n(be * 180 / PI, 4)}^\\circ$; seen from $z_0$ its ends are $\\varphi=${n(A.t, 4)}$ radians apart.`, `弧は $${n(al * 180 / PI, 4)}^\\circ$ から $${n(be * 180 / PI, 4)}^\\circ$ までで、$z_0$ から見た両端の角は $\\varphi=${n(A.t, 4)}$ ラジアンです。`], [`$\\omega=${n(A.t, 4)}/\\pi-${w}/360=${n(A.w, 4)}$, the value the walkers converge to.`, `$\\omega=${n(A.t, 4)}/\\pi-${w}/360=${n(A.w, 4)}$ で、これがウォーカーの割合の収束先です。`]],
        set: { x0, y0, w },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const m = r.int(4, 30), k = r.int(1, m - 1);
        return {
          q: [`A simple random walk on $\\{0,\\dots,${m}\\}$ starts at $${k}$ and stops at $0$ or $${m}$. What is the expected number of steps?`, `$\\{0,\\dots,${m}\\}$ 上の単純ランダムウォークが $${k}$ から出発し、$0$ か $${m}$ で止まります。ステップ数の期待値はいくつですか。`],
          a: { type: 'int', v: k * (m - k) },
          hint: ['$T(j)=1+\\tfrac12T(j-1)+\\tfrac12T(j+1)$: a discrete Poisson equation $\\Delta T=-2$.', '$T(j)=1+\\tfrac12T(j-1)+\\tfrac12T(j+1)$ は離散ポアソン方程式 $\\Delta T=-2$ です。'],
          sol: [[`$T(j+1)-2T(j)+T(j-1)=-2$ with $T(0)=T(${m})=0$ is solved by the parabola $T(j)=j(${m}-j)$.`, `$T(j+1)-2T(j)+T(j-1)=-2$、$T(0)=T(${m})=0$ の解は放物線 $T(j)=j(${m}-j)$ です。`], [`$T(${k})=${k}\\cdot${m - k}=${k * (m - k)}$. In the disc the lattice walk likewise needs about $(1-|z|^2)/h^2$ steps.`, `$T(${k})=${k}\\cdot${m - k}=${k * (m - k)}$ です。円板上の格子のウォークも同様に、およそ $(1-|z|^2)/h^2$ ステップを要します。`]],
        };
      }
      if (form === 1) {
        const a = r.int(1, 3), b = a * r.int(3, 9), rr = r.int(a + 1, b - 1), v = Math.log(rr / a) / Math.log(b / a);
        return {
          q: [`A planar Brownian motion starts at distance $${rr}$ from the origin, between the circles $|z|=${a}$ and $|z|=${b}$. What is the probability that it hits the outer circle first? Give 3 decimals.`, `平面のブラウン運動が原点から距離 $${rr}$ の点、つまり円 $|z|=${a}$ と $|z|=${b}$ の間から出発します。外側の円に先に当たる確率を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['Find the radial harmonic function equal to $0$ on the inner circle and $1$ on the outer one.', '内側の円で $0$、外側の円で $1$ になる、半径だけに依存する調和関数を探します。'],
          sol: [[`Radial harmonic functions in the plane are $A+B\\log r$. With $h(${a})=0$, $h(${b})=1$: $h(r)=\\frac{\\log(r/${a})}{\\log(${b}/${a})}$.`, `平面で半径だけに依存する調和関数は $A+B\\log r$ です。$h(${a})=0$、$h(${b})=1$ から $h(r)=\\frac{\\log(r/${a})}{\\log(${b}/${a})}$ です。`], [`$h(${rr})=\\log ${n(rr / a, 4)}/\\log ${n(b / a, 4)}=${n(v, 4)}$. As the outer radius grows this tends to $0$: planar Brownian motion is recurrent.`, `$h(${rr})=\\log ${n(rr / a, 4)}/\\log ${n(b / a, 4)}=${n(v, 4)}$ です。外側の半径を大きくするとこれは $0$ に近づきます。平面のブラウン運動は再帰的です。`]],
        };
      }
      if (form === 2) {
        const a = r.int(1, 3), b = a * r.int(3, 9), rr = r.int(a + 1, b - 1), v = (1 / a - 1 / rr) / (1 / a - 1 / b);
        return {
          q: [`A Brownian motion in space starts at distance $${rr}$ from the origin, between the spheres of radius $${a}$ and $${b}$. What is the probability that it reaches the outer sphere first? Give 3 decimals.`, `空間のブラウン運動が原点から距離 $${rr}$ の点、つまり半径 $${a}$ と $${b}$ の球面の間から出発します。外側の球面に先に達する確率を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['Radial harmonic functions in three dimensions are $A+B/r$.', '3 次元で半径だけに依存する調和関数は $A+B/r$ です。'],
          sol: [[`$h(r)=\\frac{1/${a}-1/r}{1/${a}-1/${b}}$ is harmonic, $0$ at radius ${a} and $1$ at radius ${b}.`, `$h(r)=\\frac{1/${a}-1/r}{1/${a}-1/${b}}$ は調和で、半径 ${a} で $0$、半径 ${b} で $1$ です。`], [`$h(${rr})=${n(v, 4)}$. As $${b}\\to\\infty$ this tends to $1-${a}/${rr}$, not $1$: in space the walker may never come back.`, `$h(${rr})=${n(v, 4)}$ です。$${b}\\to\\infty$ でこれは $1$ ではなく $1-${a}/${rr}$ に近づきます。空間ではウォーカーは二度と戻らないことがあります。`]],
        };
      }
      const x0 = r.int(-6, 6) / 10, y0 = r.int(-6, 6) / 10, rho = Math.hypot(x0, y0), phi = Math.atan2(y0, x0);
      const th = r.pick([0, 45, 90, 135, 180, 225, 270, 315]) * PI / 180, d = (1 - rho * rho) / (1 - 2 * rho * Math.cos(th - phi) + rho * rho) / TAU;
      return {
        q: [`Walkers start at $z_0=${pt(x0, y0)}$. What is the density of their exit angles at $\\theta=${Math.round(th * 180 / PI)}^\\circ$ (per radian)? Give 3 decimals.`, `ウォーカーは $z_0=${pt(x0, y0)}$ から出発します。出口の角度の密度（1 ラジアンあたり）の $\\theta=${Math.round(th * 180 / PI)}^\\circ$ での値を小数第 3 位まで求めてください。`],
        a: { type: 'num', v: d, tol: 0.002 },
        hint: ['The exit law is harmonic measure, whose density is $P(z_0,\\theta)/2\\pi$.', '出口の分布は調和測度で、その密度は $P(z_0,\\theta)/2\\pi$ です。'],
        sol: [[`$\\rho=|z_0|=${n(rho, 4)}$, $\\varphi=\\arg z_0=${n(phi, 4)}$, so $P=\\frac{1-${n(rho * rho, 4)}}{1-2\\cdot${n(rho, 4)}\\cos(\\theta-\\varphi)+${n(rho * rho, 4)}}=${n(d * TAU, 4)}$.`, `$\\rho=|z_0|=${n(rho, 4)}$、$\\varphi=\\arg z_0=${n(phi, 4)}$ なので $P=\\frac{1-${n(rho * rho, 4)}}{1-2\\cdot${n(rho, 4)}\\cos(\\theta-\\varphi)+${n(rho * rho, 4)}}=${n(d * TAU, 4)}$ です。`], [`The density is $P/2\\pi=${n(d, 4)}$; the histogram of exit angles in the figure follows this curve.`, `密度は $P/2\\pi=${n(d, 4)}$ です。図の出口の角度のヒストグラムはこの曲線に従います。`]],
        set: { x0, y0 },
      };
    },
  ];
})();
