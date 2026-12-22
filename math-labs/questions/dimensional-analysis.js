'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const TAU = 2 * Math.PI;
  const agm = (a, b) => { for (let i = 0; i < 60 && Math.abs(a - b) > 1e-15 * a; i++) { const m = (a + b) / 2; b = Math.sqrt(a * b); a = m; } return (a + b) / 2; };
  const K = (k) => Math.PI / (2 * agm(1, Math.sqrt(1 - k * k)));
  const W = [['Earth', '地球', 9.81, 0], ['the Moon', '月', 1.62, 1], ['Mars', '火星', 3.71, 2], ['Jupiter', '木星', 24.79, 3]];
  const KNOT = 1852 / 3600, NU_SEA = 1.1892e-6, NU_FRESH = 1.1386e-6, G = 9.81;
  const ittc = (Re) => 0.075 / (Math.log10(Re) - 2) ** 2;
  // dimensions (M, L, T) of common quantities
  const QTY = [
    ['force', '力', [1, 1, -2]], ['pressure', '圧力', [1, -1, -2]], ['energy', 'エネルギー', [1, 2, -2]], ['power', '仕事率', [1, 2, -3]],
    ['density', '密度', [1, -3, 0]], ['dynamic viscosity', '粘性率', [1, -1, -1]], ['kinematic viscosity', '動粘性率', [0, 2, -1]],
    ['surface tension', '表面張力', [1, 0, -2]], ['acceleration', '加速度', [0, 1, -2]], ['momentum', '運動量', [1, 1, -1]],
  ];
  const DN = ['\\mathsf M', '\\mathsf L', '\\mathsf T'];
  const dimTeX = (d) => d.map((e, i) => (e === 0 ? '' : e === 1 ? DN[i] : `${DN[i]}^{${e}}`)).join('') || '1';
  // solve a 3x3 system by Cramer's rule
  const det3 = (A) => A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
  const solve3 = (A, b) => { const d = det3(A); return [0, 1, 2].map((k) => det3(A.map((row, i) => row.map((x, j) => (j === k ? b[i] : x)))) / d); };
  const REP = [
    { syms: ['\\rho', 'U', 'D'], dims: [[1, -3, 0], [0, 1, -1], [0, 1, 0]], en: 'density $\\rho$, speed $U$ and diameter $D$', ja: '密度 $\\rho$、速さ $U$、直径 $D$' },
    { syms: ['\\rho', 'g', 'D'], dims: [[1, -3, 0], [0, 1, -2], [0, 1, 0]], en: 'density $\\rho$, gravity $g$ and length $D$', ja: '密度 $\\rho$、重力加速度 $g$、長さ $D$' },
    { syms: ['\\mu', 'U', 'D'], dims: [[1, -1, -1], [0, 1, -1], [0, 1, 0]], en: 'viscosity $\\mu$, speed $U$ and diameter $D$', ja: '粘性率 $\\mu$、速さ $U$、直径 $D$' },
  ];

  /* ---------------- da-pendulum ---------------- */
  Q['da-pendulum'] = [
    (r) => {
      const form = r.int(0, 2), w = r.pick(W), len = r.pick([0.25, 0.5, 0.75, 1, 1.25, 1.5, 2]);
      if (form === 0) {
        const v = TAU * Math.sqrt(len / w[2]);
        return {
          q: [`Find the small-swing period $T_0=2\\pi\\sqrt{L/g}$ of a pendulum of length $${len}$ m on ${w[0]} ($g=${w[2]}$ m/s²). Give 3 decimals.`, `${w[1]}（$g=${w[2]}$ m/s²）で長さ $${len}$ m の振り子の、小さな振れの周期 $T_0=2\\pi\\sqrt{L/g}$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.001, unit: ['s', '秒'] },
          hint: ['Divide the length by $g$, take the square root, multiply by $2\\pi$.', '長さを $g$ で割り、平方根をとって $2\\pi$ を掛けます。'],
          sol: [[`$\\sqrt{L/g}=\\sqrt{${len}/${w[2]}}=${n(Math.sqrt(len / w[2]), 4)}$ s.`, `$\\sqrt{L/g}=\\sqrt{${len}/${w[2]}}=${n(Math.sqrt(len / w[2]), 4)}$ 秒です。`], [`$T_0=2\\pi\\times${n(Math.sqrt(len / w[2]), 4)}=${v.toFixed(3)}$ s: the only time scale that $L$ and $g$ can make, times $2\\pi$.`, `$T_0=2\\pi\\times${n(Math.sqrt(len / w[2]), 4)}=${v.toFixed(3)}$ 秒です。$L$ と $g$ から作れる唯一の時間に $2\\pi$ を掛けたものです。`]],
          set: { len, planet: w[3], th0: 5 },
        };
      }
      if (form === 1) {
        const T1 = r.real(1.2, 3.5, 2), m1 = r.pick([0.5, 1, 2]), m2 = r.pick([3, 4, 5]);
        return {
          q: [`A pendulum with a $${m1}$ kg bob has period $${T1}$ s. The bob is replaced by one of $${m2}$ kg; the length and amplitude are unchanged. What is the new period?`, `質量 $${m1}$ kg のおもりの振り子の周期は $${T1}$ 秒です。おもりを $${m2}$ kg のものに替えます。長さと振幅は変えません。新しい周期はいくつですか。`],
          a: { type: 'num', v: T1, tol: 0.005, unit: ['s', '秒'] },
          hint: ['Which variable is the only one with the dimension of mass?', '質量の次元をもつ変数はどれだけですか。'],
          sol: [['The mass is the only variable containing $\\mathsf M$, so no dimensionless group can contain it.', '$\\mathsf M$ を含む変数は質量だけなので、どの無次元数にも入れません。'], [`So the period is unchanged: $${T1}$ s, as Galileo found.`, `したがって周期は変わらず $${T1}$ 秒です。ガリレオが見つけたとおりです。`]],
        };
      }
      const k = r.pick([4, 9, 16, 1 / 4, 1 / 9]), v = Math.sqrt(k);
      return {
        q: [`A pendulum's length is multiplied by $${n(k, 4)}$, everything else unchanged. By what factor does its period change?`, `振り子の長さを $${n(k, 4)}$ 倍にし、ほかは変えません。周期は何倍になりますか。`],
        a: { type: 'num', v },
        hint: ['$T=\\sqrt{L/g}\\,\\Phi(\\theta_0)$.', '$T=\\sqrt{L/g}\\,\\Phi(\\theta_0)$ です。'],
        sol: [[`Only $\\sqrt{L}$ changes, by $\\sqrt{${n(k, 4)}}=${n(v, 4)}$.`, `変わるのは $\\sqrt{L}$ だけで、$\\sqrt{${n(k, 4)}}=${n(v, 4)}$ 倍です。`], ['This holds at every amplitude, since $\\Phi(\\theta_0)$ is the same function for all pendulums.', '$\\Phi(\\theta_0)$ はすべての振り子で同じ関数なので、これはどの振幅でも成り立ちます。']],
      };
    },
    (r) => {
      const form = r.int(0, 2), w = r.pick(W), len = r.pick([0.5, 1, 1.5, 2]);
      if (form === 0) {
        const d = r.pick([30, 60, 90, 120, 150]), Kv = K(Math.sin((d * Math.PI) / 360)), v = 4 * Math.sqrt(len / w[2]) * Kv;
        return {
          q: [`A $${len}$ m pendulum on ${w[0]} ($g=${w[2]}$ m/s²) is released from $${d}^\\circ$. Given $K(\\sin ${d / 2}^\\circ)=${Kv.toFixed(5)}$, find its exact period $T=4\\sqrt{L/g}\\,K(\\sin\\tfrac{\\theta_0}{2})$ to 3 decimals.`, `${w[1]}（$g=${w[2]}$ m/s²）で長さ $${len}$ m の振り子を $${d}^\\circ$ から放します。$K(\\sin ${d / 2}^\\circ)=${Kv.toFixed(5)}$ として、正確な周期 $T=4\\sqrt{L/g}\\,K(\\sin\\tfrac{\\theta_0}{2})$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.002, unit: ['s', '秒'] },
          hint: ['Compute $\\sqrt{L/g}$ first, then multiply by $4K$.', 'まず $\\sqrt{L/g}$ を計算し、$4K$ を掛けます。'],
          sol: [[`$\\sqrt{L/g}=${n(Math.sqrt(len / w[2]), 4)}$ s and $\\Phi=4K=${n(4 * Kv, 5)}$.`, `$\\sqrt{L/g}=${n(Math.sqrt(len / w[2]), 4)}$ 秒、$\\Phi=4K=${n(4 * Kv, 5)}$ です。`], [`$T=${v.toFixed(3)}$ s, which is $${n(((4 * Kv) / TAU - 1) * 100, 3)}\\%$ longer than the small-swing period.`, `$T=${v.toFixed(3)}$ 秒で、小さな振れの周期より $${n(((4 * Kv) / TAU - 1) * 100, 3)}\\%$ 長くなります。`]],
          set: { len, planet: w[3], th0: d },
        };
      }
      if (form === 1) {
        const w2 = r.pick(W.filter((x) => x !== w)), T1 = r.real(1.5, 4, 2), v = T1 * Math.sqrt(w[2] / w2[2]);
        return {
          q: [`A pendulum has period $${T1}$ s on ${w[0]} ($g=${w[2]}$ m/s²). What is its period on ${w2[0]} ($g=${w2[2]}$ m/s²), at the same amplitude?`, `ある振り子の周期は${w[1]}（$g=${w[2]}$ m/s²）で $${T1}$ 秒です。同じ振幅で、${w2[1]}（$g=${w2[2]}$ m/s²）での周期はいくつですか。`],
          a: { type: 'num', v, tol: 0.01, unit: ['s', '秒'] },
          hint: ['The period scales as $g^{-1/2}$.', '周期は $g^{-1/2}$ に比例します。'],
          sol: [[`$T\\propto1/\\sqrt g$ at fixed $L$ and $\\theta_0$, so $T_2=T_1\\sqrt{g_1/g_2}=${T1}\\sqrt{${w[2]}/${w2[2]}}$.`, `$L$ と $\\theta_0$ を固定すると $T\\propto1/\\sqrt g$ なので、$T_2=T_1\\sqrt{g_1/g_2}=${T1}\\sqrt{${w[2]}/${w2[2]}}$ です。`], [`$T_2=${v.toFixed(3)}$ s; $\\Phi(\\theta_0)$ cancels in the ratio.`, `$T_2=${v.toFixed(3)}$ 秒です。比では $\\Phi(\\theta_0)$ が打ち消し合います。`]],
          set: { len, planet: w2[3], th0: 30 },
        };
      }
      const d = r.pick([10, 15, 20, 25, 30]), th = (d * Math.PI) / 180, v = (th * th) / 16 * 100;
      return {
        q: [`Using $T\\approx T_0(1+\\theta_0^2/16)$, by what percentage does a swing of $${d}^\\circ$ lengthen the period? Give 2 decimals.`, `$T\\approx T_0(1+\\theta_0^2/16)$ を使うと、$${d}^\\circ$ の振れで周期は何パーセント長くなりますか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.01, unit: ['%', '%'] },
        hint: ['Convert the angle to radians first.', 'まず角度をラジアンに直します。'],
        sol: [[`$\\theta_0=${d}^\\circ=${n(th, 4)}$ rad, so $\\theta_0^2/16=${n((th * th) / 16, 4)}$.`, `$\\theta_0=${d}^\\circ=${n(th, 4)}$ rad なので $\\theta_0^2/16=${n((th * th) / 16, 4)}$ です。`], [`The period is $${v.toFixed(2)}\\%$ longer: small, which is why clocks treat the period as constant.`, `周期は $${v.toFixed(2)}\\%$ 長くなります。小さいので、時計は周期を一定とみなせるのです。`]],
        set: { th0: d },
      };
    },
    (r) => {
      const form = r.int(0, 2), w = r.pick(W);
      if (form === 0) {
        const Tt = r.pick([1, 1.5, 2, 2.5, 3]), v = (w[2] * Tt * Tt) / (TAU * TAU);
        return {
          q: [`What length must a pendulum have on ${w[0]} ($g=${w[2]}$ m/s²) for a small-swing period of $${Tt}$ s? Give 3 decimals.`, `${w[1]}（$g=${w[2]}$ m/s²）で小さな振れの周期を $${Tt}$ 秒にするには、振り子の長さをいくつにすればよいですか。小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.001, unit: ['m', 'm'] },
          hint: ['Invert $T_0=2\\pi\\sqrt{L/g}$.', '$T_0=2\\pi\\sqrt{L/g}$ を $L$ について解きます。'],
          sol: [['Squaring, $L=gT_0^2/4\\pi^2$.', '2 乗して $L=gT_0^2/4\\pi^2$ です。'], [`$L=${w[2]}\\cdot${Tt}^2/4\\pi^2=${v.toFixed(3)}$ m. ${Tt === 2 && w[3] === 0 ? 'This is the seconds pendulum, almost exactly a metre.' : 'The length grows with the square of the period.'}`, `$L=${w[2]}\\cdot${Tt}^2/4\\pi^2=${v.toFixed(3)}$ m です。${Tt === 2 && w[3] === 0 ? 'これは秒振り子で、ほぼちょうど 1 m です。' : '長さは周期の 2 乗に比例して増えます。'}`]],
          set: { len: Math.min(2, Math.max(0.25, Math.round(v * 20) / 20)), planet: w[3], th0: 5 },
        };
      }
      if (form === 1) {
        return {
          q: [`Write the small-swing period on ${w[0]} ($g=${w[2]}$ m/s²) as a function of the length $L$ in meters.`, `${w[1]}（$g=${w[2]}$ m/s²）での小さな振れの周期を、長さ $L$（m）の関数として書いてください。`],
          a: { type: 'expr', v: `2*pi*sqrt(L/${w[2]})`, vars: ['L'], dom: { L: [0.2, 3] }, lhs: ['$T_0(L)=$', '$T_0(L)=$'] },
          hint: ['Units force the form; the equation of motion supplies $2\\pi$.', '単位が形を決め、運動方程式が $2\\pi$ を与えます。'],
          sol: [['The only time made from $L$ and $g$ is $\\sqrt{L/g}$, so $T_0=C\\sqrt{L/g}$.', '$L$ と $g$ から作れる時間は $\\sqrt{L/g}$ だけなので、$T_0=C\\sqrt{L/g}$ です。'], [`Linearizing $\\ddot\\theta=-(g/L)\\theta$ gives $C=2\\pi$: $T_0=2\\pi\\sqrt{L/${w[2]}}$, a square-root law in the length.`, `$\\ddot\\theta=-(g/L)\\theta$ と線形化すると $C=2\\pi$ で、$T_0=2\\pi\\sqrt{L/${w[2]}}$ です。長さの平方根に比例します。`]],
          set: { planet: w[3] },
        };
      }
      const d = r.pick([60, 90, 120]), Ph = 4 * K(Math.sin((d * Math.PI) / 360)), len = r.pick([0.5, 1, 2]), Tm = Number((Math.sqrt(len / w[2]) * Ph).toFixed(3)), v = (len * Ph * Ph) / (Tm * Tm);
      return {
        q: [`On an unknown world a $${len}$ m pendulum released from $${d}^\\circ$ swings with period $${Tm}$ s. With $\\Phi(${d}^\\circ)=${Ph.toFixed(4)}$, find $g$ to 2 decimals.`, `ある未知の天体で、長さ $${len}$ m の振り子を $${d}^\\circ$ から放すと周期は $${Tm}$ 秒でした。$\\Phi(${d}^\\circ)=${Ph.toFixed(4)}$ として、$g$ を小数第 2 位まで求めてください。`],
        a: { type: 'num', v, tol: 0.02, unit: ['m/s²', 'm/s²'] },
        hint: ['Solve $T=\\sqrt{L/g}\\,\\Phi$ for $g$; using $2\\pi$ instead of $\\Phi$ is the classic mistake.', '$T=\\sqrt{L/g}\\,\\Phi$ を $g$ について解きます。$\\Phi$ の代わりに $2\\pi$ を使うのはよくある誤りです。'],
        sol: [['$g=L\\Phi^2/T^2$.', '$g=L\\Phi^2/T^2$ です。'], [`$g=${len}\\cdot${Ph.toFixed(4)}^2/${Tm}^2=${v.toFixed(2)}$ m/s²; with $2\\pi$ one would get $${((len * TAU * TAU) / (Tm * Tm)).toFixed(2)}$, wrong by the factor $(\\Phi/2\\pi)^2$.`, `$g=${len}\\cdot${Ph.toFixed(4)}^2/${Tm}^2=${v.toFixed(2)}$ m/s² です。$2\\pi$ を使うと $${((len * TAU * TAU) / (Tm * Tm)).toFixed(2)}$ となり、$(\\Phi/2\\pi)^2$ 倍だけ誤ります。`]],
        set: { len, th0: d },
      };
    },
  ];

  /* ---------------- da-nullspace ---------------- */
  Q['da-nullspace'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const q = r.pick(QTY), i = r.int(0, 2), v = q[2][i];
        return {
          q: [`The ${q[0]} has dimension $${dimTeX(q[2])}$. What is the exponent of $${DN[i]}$ in it?`, `${q[1]}の次元は $${dimTeX(q[2])}$ です。そこでの $${DN[i]}$ の指数はいくつですか。`],
          a: { type: 'int', v },
          hint: ['A missing base dimension has exponent 0.', '現れない基本次元の指数は 0 です。'],
          sol: [[`Read it off: $${dimTeX(q[2])}$ has $${DN[i]}$ to the power $${v}$.`, `読み取ると、$${dimTeX(q[2])}$ の $${DN[i]}$ の指数は $${v}$ です。`], ['This number is the entry of the dimension matrix in that row and this quantity\'s column.', 'この数が、次元行列のその行とこの量の列の成分です。']],
        };
      }
      const nn = r.int(4, 8), rr = r.int(1, Math.min(3, nn - 1)), v = nn - rr;
      return {
        q: [`A problem has $n=${nn}$ variables and its dimension matrix has rank $r=${rr}$. How many independent dimensionless groups are there?`, `ある問題には変数が $n=${nn}$ 個あり、次元行列の階数は $r=${rr}$ です。独立な無次元数はいくつありますか。`],
        a: { type: 'int', v },
        hint: ['The groups are the null space of the dimension matrix.', '無次元数は次元行列の零空間です。'],
        sol: [['By rank and nullity, $\\dim\\ker D=n-\\operatorname{rank}D$.', '階数と退化次数の関係から $\\dim\\ker D=n-\\operatorname{rank}D$ です。'], [`So there are $${nn}-${rr}=${v}$ groups, and the law is a relation among them.`, `したがって無次元数は $${nn}-${rr}=${v}$ 個で、法則はそれらの間の関係になります。`]],
      };
    },
    (r) => {
      const R = r.pick(REP), cand = QTY.filter((q) => !R.dims.some((d) => d.join() === q[2].join())), q = r.pick(cand);
      const A = [0, 1, 2].map((i) => R.dims.map((d) => d[i])), y = solve3(A, q[2].map((e) => -e)).map((e) => Math.round(e * 2) / 2 + 0);
      return {
        q: [`Find the exponents $(a,b,c)$ that make $Q\\,${R.syms[0]}^a${R.syms[1]}^b${R.syms[2]}^c$ dimensionless, where $Q$ is ${/^[aeiou]/.test(q[0]) ? 'an' : 'a'} ${q[0]} ($${dimTeX(q[2])}$) and the repeating variables are ${R.en}.`, `$Q$ を${q[1]}（$${dimTeX(q[2])}$）、繰り返し変数を${R.ja}として、$Q\\,${R.syms[0]}^a${R.syms[1]}^b${R.syms[2]}^c$ を無次元にする指数 $(a,b,c)$ を求めてください。`],
        a: { type: 'tuple', v: y, labels: ['$a$', '$b$', '$c$'], tol: 1e-9 },
        hint: ['Write one equation per base dimension: the exponents of M, L and T must each sum to zero.', '基本次元ごとに 1 つの式を書きます。M、L、T の指数の和がそれぞれ 0 になります。'],
        sol: [[`The columns are $${R.syms[0]}:(${R.dims[0].join(',')})$, $${R.syms[1]}:(${R.dims[1].join(',')})$, $${R.syms[2]}:(${R.dims[2].join(',')})$, and $Q:(${q[2].join(',')})$.`, `列は $${R.syms[0]}:(${R.dims[0].join(',')})$、$${R.syms[1]}:(${R.dims[1].join(',')})$、$${R.syms[2]}:(${R.dims[2].join(',')})$、$Q:(${q[2].join(',')})$ です。`],
          [`Solving $a\\,${R.syms[0]}+b\\,${R.syms[1]}+c\\,${R.syms[2]}=-Q$ row by row gives $(a,b,c)=(${y.join(',')})$.`, `$a\\,${R.syms[0]}+b\\,${R.syms[1]}+c\\,${R.syms[2]}=-Q$ を行ごとに解くと $(a,b,c)=(${y.join(',')})$ です。`],
          ['Because the three repeating columns are independent, the solution is unique: each extra variable contributes exactly one group.', '3 つの繰り返し変数の列が独立なので、解はただ一つです。余分な変数はそれぞれちょうど 1 つの無次元数を与えます。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const opts = [['U', 'the speed $U$', '速さ $U$', 2, 'F\\rho/\\mu^2'], ['\\rho', 'the density $\\rho$', '密度 $\\rho$', 1, 'F/\\mu UD'], ['\\mu', 'the viscosity $\\mu$', '粘性率 $\\mu$', 0, 'F/\\rho U^2D^2']], o = r.pick(opts);
        return {
          q: [`For drag on a sphere take $\\Pi_1=F/\\rho U^2D^2$ and $\\Pi_2=\\rho UD/\\mu$. Find $b$ so that $\\Pi_1\\Pi_2^{\\,b}$ does not contain ${o[1]}.`, `球の抗力で $\\Pi_1=F/\\rho U^2D^2$、$\\Pi_2=\\rho UD/\\mu$ とします。$\\Pi_1\\Pi_2^{\\,b}$ が${o[2]}を含まないような $b$ を求めてください。`],
          a: { type: 'int', v: o[3] },
          hint: [`Add up the powers of $${o[0]}$ in $\\Pi_1$ and $b$ copies of $\\Pi_2$.`, `$\\Pi_1$ と $\\Pi_2$ の $b$ 個分に含まれる $${o[0]}$ の指数を足します。`],
          sol: [[`The power of $${o[0]}$ is $${o[0] === 'U' ? '-2+b' : o[0] === '\\rho' ? '-1+b' : '-b'}$, which vanishes for $b=${o[3]}$.`, `$${o[0]}$ の指数は $${o[0] === 'U' ? '-2+b' : o[0] === '\\rho' ? '-1+b' : '-b'}$ で、$b=${o[3]}$ のとき 0 になります。`], [`The group is $${o[4]}$. ${o[0] === 'U' ? 'It suits a falling sphere, whose speed is the unknown.' : o[0] === '\\rho' ? 'It is the Stokes group: at low Reynolds number inertia drops out and $F=3\\pi\\mu UD$.' : 'It is the drag coefficient itself.'}`, `無次元数は $${o[4]}$ です。${o[0] === 'U' ? '速さが未知である落下する球に向いています。' : o[0] === '\\rho' ? 'これはストークスの無次元数で、低レイノルズ数では慣性が消えて $F=3\\pi\\mu UD$ となります。' : 'これは抗力係数そのものです。'}`]],
          set: { prob: 1, a: 1, b: o[3] },
        };
      }
      if (form === 1) {
        const R1 = r.int(60, 140), t1 = r.pick([5, 10, 16, 20]), kk = r.pick([2, 4, 8, 32]), v = R1 * kk ** 0.4;
        return {
          q: [`A blast wave has radius $${R1}$ m at $t=${t1}$ ms. Using $R=C(Et^2/\\rho)^{1/5}$, what is its radius at $t=${t1 * kk}$ ms? Give 1 decimal.`, `爆風の半径は $t=${t1}$ ms で $${R1}$ m です。$R=C(Et^2/\\rho)^{1/5}$ を使うと、$t=${t1 * kk}$ ms での半径はいくつですか。小数第 1 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.1, unit: ['m', 'm'] },
          hint: ['Only $t$ changes, and $R\\propto t^{2/5}$.', '変わるのは $t$ だけで、$R\\propto t^{2/5}$ です。'],
          sol: [[`The time grows by $${kk}$, so the radius grows by $${kk}^{2/5}=${n(kk ** 0.4, 4)}$.`, `時間は $${kk}$ 倍なので、半径は $${kk}^{2/5}=${n(kk ** 0.4, 4)}$ 倍です。`], [`$R=${R1}\\times${n(kk ** 0.4, 4)}=${v.toFixed(1)}$ m, and neither $E$ nor $C$ was needed.`, `$R=${R1}\\times${n(kk ** 0.4, 4)}=${v.toFixed(1)}$ m で、$E$ も $C$ も必要ありませんでした。`]],
          set: { prob: 2 },
        };
      }
      const kk = r.pick([2, 10, 32, 100, 1000]), v = kk ** 0.2;
      return {
        q: [`Two blasts are photographed at the same moment in the same air; one fireball is $${n(v, 4)}$ times wider. By what factor do their energies differ?`, `同じ空気中の 2 つの爆発を同じ時刻に撮影すると、一方の火球が $${n(v, 4)}$ 倍大きく写っていました。エネルギーは何倍違いますか。`],
        a: { type: 'num', v: kk, rel: 0.002 },
        hint: ['Invert $R\\propto E^{1/5}$ at fixed $t$ and $\\rho$.', '$t$ と $\\rho$ を固定した $R\\propto E^{1/5}$ を逆に解きます。'],
        sol: [['At fixed $t$ and $\\rho$, $R\\propto E^{1/5}$, so $E\\propto R^5$.', '$t$ と $\\rho$ を固定すると $R\\propto E^{1/5}$ なので $E\\propto R^5$ です。'], [`The energy ratio is $${n(v, 4)}^5\\approx${kk}$: radius is a very insensitive measure of yield, which is why Taylor's estimate needed only rough photographs.`, `エネルギーの比は $${n(v, 4)}^5\\approx${kk}$ です。半径は規模にきわめて鈍感なので、テイラーの見積もりには粗い写真で足りたのです。`]],
        set: { prob: 2 },
      };
    },
  ];

  /* ---------------- da-ship ---------------- */
  Q['da-ship'] = [
    (r) => {
      const form = r.int(0, 1), Ls = r.pick([100, 150, 200, 250, 300]), Vk = r.pick([12, 15, 18, 20, 24]), Us = Vk * KNOT;
      if (form === 0) {
        const v = Us / Math.sqrt(G * Ls);
        return {
          q: [`A $${Ls}$ m ship sails at $${Vk}$ knots ($${n(Us, 4)}$ m/s). Find its Froude number $\\mathrm{Fr}=U/\\sqrt{gL}$ to 3 decimals ($g=9.81$ m/s²).`, `長さ $${Ls}$ m の船が $${Vk}$ ノット（$${n(Us, 4)}$ m/s）で進みます。フルード数 $\\mathrm{Fr}=U/\\sqrt{gL}$ を小数第 3 位まで求めてください（$g=9.81$ m/s²）。`],
          a: { type: 'num', v, tol: 0.001 },
          hint: ['$\\sqrt{gL}$ is the speed of a deep-water wave about $2\\pi$ hull lengths long.', '$\\sqrt{gL}$ は、船の長さの約 $2\\pi$ 倍の波長をもつ深水波の速さです。'],
          sol: [[`$\\sqrt{gL}=\\sqrt{9.81\\cdot${Ls}}=${n(Math.sqrt(G * Ls), 4)}$ m/s.`, `$\\sqrt{gL}=\\sqrt{9.81\\cdot${Ls}}=${n(Math.sqrt(G * Ls), 4)}$ m/s です。`], [`$\\mathrm{Fr}=${v.toFixed(3)}$; ships cruise around $0.15$ to $0.3$, below the hump in wave resistance near $0.4$.`, `$\\mathrm{Fr}=${v.toFixed(3)}$ です。船はおよそ $0.15$ から $0.3$ で航行し、$0.4$ 付近の造波抵抗の山より下にいます。`]],
          set: { Ls, Vk },
        };
      }
      const lam = r.pick([16, 20, 25, 30, 36]), v = Us / Math.sqrt(lam);
      return {
        q: [`A ship sails at $${Vk}$ knots ($${n(Us, 4)}$ m/s). At what speed must a $1:${lam}$ model be towed to match its Froude number? Give 3 decimals.`, `船が $${Vk}$ ノット（$${n(Us, 4)}$ m/s）で進みます。$1:${lam}$ の模型をどの速さで曳航すればフルード数が一致しますか。小数第 3 位まで求めてください。`],
        a: { type: 'num', v, tol: 0.002, unit: ['m/s', 'm/s'] },
        hint: ['$U/\\sqrt{L}$ must be the same for model and ship.', '模型と船で $U/\\sqrt{L}$ が等しくなければなりません。'],
        sol: [[`$U_m/\\sqrt{L_m}=U_s/\\sqrt{L_s}$ with $L_m=L_s/${lam}$ gives $U_m=U_s/\\sqrt{${lam}}$.`, `$L_m=L_s/${lam}$ として $U_m/\\sqrt{L_m}=U_s/\\sqrt{L_s}$ から $U_m=U_s/\\sqrt{${lam}}$ です。`], [`$U_m=${n(Us, 4)}/${n(Math.sqrt(lam), 4)}=${v.toFixed(3)}$ m/s: models run slowly, at walking or jogging pace.`, `$U_m=${n(Us, 4)}/${n(Math.sqrt(lam), 4)}=${v.toFixed(3)}$ m/s です。模型は歩くか軽く走るくらいのゆっくりした速さで走ります。`]],
        set: { Ls, Vk, lam, Um: Math.min(5, Math.round(v * 100) / 100) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lam = r.pick([16, 25, 36, 49, 64, 100]), v = lam ** 1.5;
        return {
          q: [`A $1:${lam}$ model is towed at the Froude-matched speed in the same water as the ship. By what factor is its Reynolds number smaller?`, `$1:${lam}$ の模型を、船と同じ水の中でフルード数を合わせた速さで曳航します。レイノルズ数は何分の 1 になりますか。`],
          a: { type: 'num', v, rel: 0.001 },
          hint: ['Both $U$ and $L$ shrink.', '$U$ と $L$ の両方が小さくなります。'],
          sol: [[`$U$ shrinks by $\\sqrt{${lam}}=${n(Math.sqrt(lam))}$ and $L$ by $${lam}$, so $UL/\\nu$ shrinks by $${lam}^{3/2}$.`, `$U$ は $\\sqrt{${lam}}=${n(Math.sqrt(lam))}$ 分の 1、$L$ は $${lam}$ 分の 1 なので、$UL/\\nu$ は $${lam}^{3/2}$ 分の 1 になります。`], [`The factor is $${n(v)}$: the model's boundary layer is relatively much thicker, so its friction coefficient is too high.`, `その比は $${n(v)}$ です。模型の境界層は相対的にずっと厚く、摩擦係数は大きすぎます。`]],
          ...(lam <= 60 ? { set: { lam } } : {}),
        };
      }
      if (form === 1) {
        const k = r.int(6, 9), v = 0.075 / (k - 2) ** 2;
        return {
          q: [`Use the ITTC-1957 line $C_F=0.075/(\\log_{10}\\mathrm{Re}-2)^2$ to find $C_F$ at $\\mathrm{Re}=10^{${k}}$. Give 6 decimals.`, `ITTC-1957 の式 $C_F=0.075/(\\log_{10}\\mathrm{Re}-2)^2$ を使って、$\\mathrm{Re}=10^{${k}}$ での $C_F$ を小数第 6 位まで求めてください。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['$\\log_{10}10^k=k$.', '$\\log_{10}10^k=k$ です。'],
          sol: [[`$\\log_{10}\\mathrm{Re}-2=${k - 2}$, so $C_F=0.075/${(k - 2) ** 2}$.`, `$\\log_{10}\\mathrm{Re}-2=${k - 2}$ なので $C_F=0.075/${(k - 2) ** 2}$ です。`], [`$C_F=${v.toFixed(6)}$; friction coefficients fall slowly as the Reynolds number grows, which is why a small model's friction must be corrected.`, `$C_F=${v.toFixed(6)}$ です。摩擦係数はレイノルズ数とともにゆっくり下がるので、小さな模型の摩擦は補正しなければなりません。`]],
        };
      }
      const U = r.pick([1, 1.5, 2, 2.5, 3]), v = (2 * Math.PI * U * U) / G;
      return {
        q: [`A model moves at $${U}$ m/s. What is the wavelength $\\lambda_0=2\\pi U^2/g$ of the transverse waves along its track? Give 3 decimals.`, `模型が $${U}$ m/s で進みます。進路に沿った横波の波長 $\\lambda_0=2\\pi U^2/g$ はいくつですか。小数第 3 位まで求めてください。`],
        a: { type: 'num', v, tol: 0.002, unit: ['m', 'm'] },
        hint: ['A stationary deep-water wave travels at the hull speed, and $c^2=g\\lambda/2\\pi$.', '止まって見える深水波は船体と同じ速さで進み、$c^2=g\\lambda/2\\pi$ です。'],
        sol: [[`Setting the deep-water phase speed $\\sqrt{g\\lambda/2\\pi}$ equal to $U=${U}$ m/s gives $\\lambda_0=2\\pi U^2/g$.`, `深水波の位相速度 $\\sqrt{g\\lambda/2\\pi}$ を $U=${U}$ m/s に等しくおくと $\\lambda_0=2\\pi U^2/g$ です。`], [`$\\lambda_0=${v.toFixed(3)}$ m; relative to the hull it is $2\\pi\\mathrm{Fr}^2$, the same for model and ship at equal Froude numbers.`, `$\\lambda_0=${v.toFixed(3)}$ m です。船体の長さに対しては $2\\pi\\mathrm{Fr}^2$ で、フルード数が等しければ模型と船で同じです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lam = r.pick([16, 25, 36, 49]), v = NU_SEA * lam ** -1.5;
        return {
          q: [`To match both Froude and Reynolds numbers with a $1:${lam}$ model of a ship in sea water ($\\nu=1.189\\times10^{-6}$ m²/s), what kinematic viscosity would the tank liquid need?`, `海水（$\\nu=1.189\\times10^{-6}$ m²/s）中の船の $1:${lam}$ 模型でフルード数とレイノルズ数の両方を合わせるには、水槽の液体にどんな動粘性率が必要ですか。`],
          a: { type: 'num', v, rel: 0.005, unit: ['m²/s', 'm²/s'] },
          hint: ['Fix $U_m$ by Froude, then demand $U_mL_m/\\nu_m=U_sL_s/\\nu_s$.', 'フルード数で $U_m$ を決め、$U_mL_m/\\nu_m=U_sL_s/\\nu_s$ を要求します。'],
          sol: [[`$U_mL_m=U_sL_s\\,\\lambda^{-3/2}$, so $\\nu_m=\\nu_s\\,\\lambda^{-3/2}=1.189\\times10^{-6}/${n(lam ** 1.5)}$.`, `$U_mL_m=U_sL_s\\,\\lambda^{-3/2}$ なので $\\nu_m=\\nu_s\\,\\lambda^{-3/2}=1.189\\times10^{-6}/${n(lam ** 1.5)}$ です。`], [`$\\nu_m=${sig(v, 3)}$ m²/s, far below any practical liquid (mercury has about $1.1\\times10^{-7}$), so both cannot be matched.`, `$\\nu_m=${sig(v, 3)}$ m²/s で、実用になるどの液体よりはるかに小さく（水銀でも約 $1.1\\times10^{-7}$ です）、両方は合わせられません。`]],
          set: { lam },
        };
      }
      if (form === 1) {
        const Lm = r.pick([2, 4, 5, 6, 8]);
        return {
          q: [`Write the Froude number of a $${Lm}$ m model as a function of its towing speed $U$ in m/s ($g=9.81$ m/s²).`, `長さ $${Lm}$ m の模型のフルード数を、曳航速度 $U$（m/s）の関数として書いてください（$g=9.81$ m/s²）。`],
          a: { type: 'expr', v: `U/sqrt(9.81*${Lm})`, vars: ['U'], dom: { U: [0.3, 4] }, lhs: ['$\\mathrm{Fr}(U)=$', '$\\mathrm{Fr}(U)=$'] },
          hint: ['The length is fixed; only the speed varies.', '長さは固定で、変わるのは速さだけです。'],
          sol: [[`$\\mathrm{Fr}=U/\\sqrt{9.81\\cdot${Lm}}=U/${n(Math.sqrt(G * Lm), 4)}$.`, `$\\mathrm{Fr}=U/\\sqrt{9.81\\cdot${Lm}}=U/${n(Math.sqrt(G * Lm), 4)}$ です。`], ['It is linear in $U$, while $\\log\\mathrm{Re}$ is $\\log U$ plus a constant: that is the shape of the model curve in the chart.', '$U$ について線形で、$\\log\\mathrm{Re}$ は $\\log U$ に定数を足したものです。これが図の模型の曲線の形です。']],
        };
      }
      const Ls = r.pick([120, 150, 180, 240]), Fr = r.pick([0.2, 0.22, 0.25, 0.28]), v = (Fr * Math.sqrt(G * Ls)) / KNOT;
      return {
        q: [`At what speed in knots does a $${Ls}$ m ship reach $\\mathrm{Fr}=${Fr}$? (1 knot $=0.5144$ m/s.) Give 1 decimal.`, `長さ $${Ls}$ m の船は何ノットで $\\mathrm{Fr}=${Fr}$ に達しますか（1 ノット $=0.5144$ m/s）。小数第 1 位まで求めてください。`],
        a: { type: 'num', v, tol: 0.1, unit: ['knots', 'ノット'] },
        hint: ['Invert $\\mathrm{Fr}=U/\\sqrt{gL}$, then convert to knots.', '$\\mathrm{Fr}=U/\\sqrt{gL}$ を逆に解き、ノットに換算します。'],
        sol: [[`$U=\\mathrm{Fr}\\sqrt{gL}=${Fr}\\sqrt{9.81\\cdot${Ls}}=${n(Fr * Math.sqrt(G * Ls), 4)}$ m/s.`, `$U=\\mathrm{Fr}\\sqrt{gL}=${Fr}\\sqrt{9.81\\cdot${Ls}}=${n(Fr * Math.sqrt(G * Ls), 4)}$ m/s です。`], [`That is $${v.toFixed(1)}$ knots; a longer hull reaches the same Froude number only at a higher speed, which is why long ships are fast.`, `これは $${v.toFixed(1)}$ ノットです。長い船体ほど同じフルード数に達する速さが大きく、長い船が速いのはこのためです。`]],
        set: { Ls, Vk: Math.min(30, Math.round(v * 2) / 2) },
      };
    },
  ];
})();
