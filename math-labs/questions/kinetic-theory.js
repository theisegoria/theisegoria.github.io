'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, kB = 1.380649e-23, AMU = 1.66053906660e-27;
  // gas, molar mass (g/mol), hard-sphere diameter (nm), index of the gas control
  const GASES = [['helium', 'ヘリウム', 4.003, 0.216, 0], ['nitrogen', '窒素', 28.01, 0.370, 1], ['argon', 'アルゴン', 39.95, 0.359, 2], ['xenon', 'キセノン', 131.3, 0.478, 3], ['oxygen', '酸素', 32.00, 0.360, -1], ['carbon dioxide', '二酸化炭素', 44.01, 0.454, -1], ['hydrogen', '水素', 2.016, 0.273, -1]];
  const kg = (M) => M * AMU;
  const erfc = (x) => { const t = 1 / (1 + 0.5 * Math.abs(x)), y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : 2 - y; };
  const setGas = (g, extra) => (g[4] >= 0 ? { gas: g[4], ...extra } : extra);

  /* ---------------- mb-relaxation ---------------- */
  Q['mb-relaxation'] = [
    (r) => {
      const form = r.int(0, 1), g = r.pick(GASES), T = r.step(100, 1000, 10);
      if (form === 0) {
        const v = Math.sqrt((3 * kB * T) / kg(g[2]));
        return {
          q: [`What is the r.m.s. speed of ${g[0]} molecules ($M = ${g[2]}$ g/mol) at $${T}$ K? In m/s, to the nearest meter per second.`, `$${T}$ K の${g[1]}分子（$M = ${g[2]}$ g/mol）の 2 乗平均速さはいくらですか。m/s で、1 m/s の位まで答えてください。`],
          a: { type: 'num', v, tol: 0.6, unit: ['m/s', 'm/s'] },
          hint: ['$v_{\\rm rms} = \\sqrt{3kT/m}$ with $m$ the mass of one molecule.', '$v_{\\rm rms} = \\sqrt{3kT/m}$ で、$m$ は分子 1 個の質量です。'],
          sol: [[`$m = ${g[2]} \\times 1.6605 \\times 10^{-27} = ${sig(kg(g[2]), 4)}$ kg.`, `$m = ${g[2]} \\times 1.6605 \\times 10^{-27} = ${sig(kg(g[2]), 4)}$ kg です。`], [`$v_{\\rm rms} = \\sqrt{3 \\times 1.3806 \\times 10^{-23} \\times ${T}/${sig(kg(g[2]), 4)}} = ${n(v, 0)}$ m/s.`, `$v_{\\rm rms} = \\sqrt{3 \\times 1.3806 \\times 10^{-23} \\times ${T}/${sig(kg(g[2]), 4)}} = ${n(v, 0)}$ m/s です。`]],
          set: setGas(g, { T }),
        };
      }
      const E = 1.5 * kB * T;
      return {
        q: [`What is the mean translational kinetic energy of a gas molecule at $${T}$ K? In units of $10^{-21}$ J, three significant figures.`, `$${T}$ K での気体分子の並進運動エネルギーの平均はいくらですか。$10^{-21}$ J を単位として、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: E * 1e21, rel: 0.003 },
        hint: ['It is $\\tfrac32kT$, whatever the gas.', '気体の種類によらず $\\tfrac32kT$ です。'],
        sol: [[`$\\tfrac32kT = 1.5 \\times 1.3806 \\times 10^{-23} \\times ${T}$.`, `$\\tfrac32kT = 1.5 \\times 1.3806 \\times 10^{-23} \\times ${T}$ です。`], [`$= ${n(E * 1e21, 3)} \\times 10^{-21}$ J, the same for a helium atom and a xenon atom: the heavier one simply moves more slowly.`, `$= ${n(E * 1e21, 3)} \\times 10^{-21}$ J で、ヘリウム原子でもキセノン原子でも同じです。重い方がゆっくり動くだけです。`]],
        set: { T },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b] = r.sample(GASES, 2), ratio = Math.sqrt(b[2] / a[2]);
        return {
          q: [`At the same temperature, how many times faster on average is a ${a[0]} molecule ($M = ${a[2]}$) than a ${b[0]} molecule ($M = ${b[2]}$)? Three significant figures.`, `同じ温度で、${a[1]}分子（$M = ${a[2]}$）は${b[1]}分子（$M = ${b[2]}$）の平均で何倍速いですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: ratio, rel: 0.003 },
          hint: ['Every characteristic speed goes as $1/\\sqrt m$ at fixed $T$.', '$T$ が一定なら、どの代表的な速さも $1/\\sqrt m$ に比例します。'],
          sol: [[`$\\bar v_1/\\bar v_2 = \\sqrt{M_2/M_1} = \\sqrt{${b[2]}/${a[2]}}$.`, `$\\bar v_1/\\bar v_2 = \\sqrt{M_2/M_1} = \\sqrt{${b[2]}/${a[2]}}$ です。`], [`$= ${n(ratio, 3)}$. ${ratio > 1 ? 'Lighter molecules effuse through small holes faster in the same ratio, the basis of gaseous isotope separation.' : 'The heavier molecule is the slower one; through a small hole it also leaks out more slowly, in the same ratio.'}`, `$= ${n(ratio, 3)}$ です。${ratio > 1 ? '軽い分子は同じ比で小さな穴から速く漏れ出し、これが気体拡散による同位体分離の原理です。' : '重い分子の方が遅く、小さな穴から漏れ出すのも同じ比で遅くなります。'}`]],
        };
      }
      if (form === 1) {
        const g = r.pick(GASES), v = r.step(300, 2000, 50), T = (kg(g[2]) * v * v) / (3 * kB);
        return {
          q: [`At what temperature is the r.m.s. speed of ${g[0]} ($M = ${g[2]}$ g/mol) equal to $${v}$ m/s? In kelvin, to the nearest kelvin.`, `${g[1]}（$M = ${g[2]}$ g/mol）の 2 乗平均速さが $${v}$ m/s になるのは何 K のときですか。1 K の位まで答えてください。`],
          a: { type: 'num', v: T, tol: 0.6, unit: ['K', 'K'] },
          hint: ['Invert $v_{\\rm rms}^2 = 3kT/m$.', '$v_{\\rm rms}^2 = 3kT/m$ を逆に解きます。'],
          sol: [[`$T = m v_{\\rm rms}^2/3k = ${sig(kg(g[2]), 4)} \\times ${v}^2/(3 \\times 1.3806 \\times 10^{-23})$.`, `$T = m v_{\\rm rms}^2/3k = ${sig(kg(g[2]), 4)} \\times ${v}^2/(3 \\times 1.3806 \\times 10^{-23})$ です。`], [`$T = ${n(T, 0)}$ K.`, `$T = ${n(T, 0)}$ K です。`]],
          set: g[4] >= 0 && T >= 100 && T <= 1000 ? { gas: g[4], T: Math.round(T / 10) * 10 } : undefined,
        };
      }
      const T1 = r.step(200, 400, 10), k = r.pick([1.5, 2, 2.5, 3, 4]), T2 = T1 * Math.pow(k, 2 / 3);
      return {
        q: [`A monatomic ideal gas at $${T1}$ K is compressed slowly, with no heat exchanged, to $1/${k}$ of its volume. What is its new temperature? In kelvin, to the nearest kelvin.`, `$${T1}$ K の単原子理想気体を、熱の出入りなしにゆっくり体積の $1/${k}$ まで圧縮します。新しい温度は何 K ですか。1 K の位まで答えてください。`],
        a: { type: 'num', v: T2, tol: 0.6, unit: ['K', 'K'] },
        hint: ['For a reversible adiabat $TV^{\\gamma - 1}$ is constant, and $\\gamma - 1 = 2/3$ for a monatomic gas.', '可逆断熱変化では $TV^{\\gamma - 1}$ が一定で、単原子気体では $\\gamma - 1 = 2/3$ です。'],
        sol: [[`$T_2 = T_1 (V_1/V_2)^{2/3} = ${T1} \\times ${k}^{2/3}$.`, `$T_2 = T_1 (V_1/V_2)^{2/3} = ${T1} \\times ${k}^{2/3}$ です。`], [`$${k}^{2/3} = ${n(Math.pow(k, 2 / 3), 4)}$, so $T_2 = ${n(T2, 0)}$ K: each bounce off the advancing piston returns a molecule a little faster.`, `$${k}^{2/3} = ${n(Math.pow(k, 2 / 3), 4)}$ なので $T_2 = ${n(T2, 0)}$ K です。前進するピストンで跳ね返るたびに、分子は少しずつ速くなって戻ります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the Maxwell-Boltzmann speed density as a function of $x = v/v_p$, where $v_p = \\sqrt{2kT/m}$ (so that it integrates to 1 over $x$).', '$v_p = \\sqrt{2kT/m}$ として、マクスウェル・ボルツマンの速さの密度を $x = v/v_p$ の関数として書いてください（$x$ について積分すると 1 になるようにします）。'],
        a: { type: 'expr', v: '4/sqrt(pi)*x^2*exp(-x^2)', vars: ['x'], dom: { x: [0.1, 2.5] }, lhs: ['$g(x) =$', '$g(x) =$'] },
        hint: ['Substitute $v = v_p x$ into $f(v)$ and multiply by $dv/dx = v_p$.', '$f(v)$ に $v = v_p x$ を代入し、$dv/dx = v_p$ を掛けます。'],
        sol: [['$mv^2/2kT = x^2$ and $(m/2\\pi kT)^{3/2} = 1/(\\pi^{3/2}v_p^3)$.', '$mv^2/2kT = x^2$、$(m/2\\pi kT)^{3/2} = 1/(\\pi^{3/2}v_p^3)$ です。'], ['$g(x) = f(v_p x)\\,v_p = 4\\pi \\cdot \\frac{1}{\\pi^{3/2}v_p^3} \\cdot v_p^2x^2e^{-x^2} \\cdot v_p = \\frac{4}{\\sqrt\\pi}x^2e^{-x^2}$.', '$g(x) = f(v_p x)\\,v_p = 4\\pi \\cdot \\frac{1}{\\pi^{3/2}v_p^3} \\cdot v_p^2x^2e^{-x^2} \\cdot v_p = \\frac{4}{\\sqrt\\pi}x^2e^{-x^2}$ です。'], ['One curve serves every gas at every temperature; it peaks at $x = 1$.', 'すべての気体、すべての温度に 1 本の曲線で足り、$x = 1$ で最大になります。']],
      };
      if (form === 1) {
        const k = r.pick([1.5, 2, 2.5, 3]), F = erfc(k) + ((2 * k) / Math.sqrt(PI)) * Math.exp(-k * k);
        return {
          q: [`What fraction of the molecules in a Maxwell-Boltzmann gas move faster than $${k}\\,v_p$? Four decimals.`, `マクスウェル・ボルツマン分布の気体で、$${k}\\,v_p$ より速く動く分子の割合はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: F, tol: 0.00006 },
          hint: ['Integrate $\\frac{4}{\\sqrt\\pi}x^2e^{-x^2}$ from $x = k$ to infinity by parts: $\\mathrm{erfc}\\,k + \\frac{2k}{\\sqrt\\pi}e^{-k^2}$.', '$\\frac{4}{\\sqrt\\pi}x^2e^{-x^2}$ を $x = k$ から無限大まで部分積分すると $\\mathrm{erfc}\\,k + \\frac{2k}{\\sqrt\\pi}e^{-k^2}$ です。'],
          sol: [[`$\\mathrm{erfc}\\,${k} = ${n(erfc(k), 5)}$ and $\\frac{2 \\times ${k}}{\\sqrt\\pi}e^{-${n(k * k, 2)}} = ${n(F - erfc(k), 5)}$.`, `$\\mathrm{erfc}\\,${k} = ${n(erfc(k), 5)}$、$\\frac{2 \\times ${k}}{\\sqrt\\pi}e^{-${n(k * k, 2)}} = ${n(F - erfc(k), 5)}$ です。`], [`The fraction is $${n(F, 4)}$: a thin but important tail, since fast molecules are the ones that react or escape.`, `割合は $${n(F, 4)}$ です。細いけれど重要な裾で、反応したり逃げ出したりするのは速い分子だからです。`]],
        };
      }
      const [nm, ja, M] = r.pick([['hydrogen', '水素', 2.016], ['helium', 'ヘリウム', 4.003], ['nitrogen', '窒素', 28.01], ['oxygen', '酸素', 32.0]]), ve = r.pick([[11186, 'Earth', '地球'], [5027, 'Mars', '火星'], [2380, 'the Moon', '月']]), fr = r.pick([1 / 6, 1 / 4]), v = ve[0] * fr, T = (kg(M) * v * v) / (3 * kB);
      return {
        q: [`A rule of thumb says a planet keeps a gas for billions of years only if its r.m.s. speed is below about ${fr === 0.25 ? 'a quarter' : 'a sixth'} of the escape speed. At what temperature does ${nm} ($M = ${M}$) reach that limit on ${ve[1]} ($v_{\\rm esc} = ${ve[0]}$ m/s)? In kelvin, to the nearest kelvin.`, `ある目安によれば、惑星が気体を数十億年保てるのは、その 2 乗平均速さが脱出速度のおよそ ${fr === 0.25 ? '4 分の 1' : '6 分の 1'} より小さいときだけです。${ve[2]}（$v_{\\rm esc} = ${ve[0]}$ m/s）で、${ja}（$M = ${M}$）がその限界に達するのは何 K のときですか。1 K の位まで答えてください。`],
        a: { type: 'num', v: T, tol: 0.6, unit: ['K', 'K'] },
        hint: ['Set $\\sqrt{3kT/m}$ equal to the limiting speed and solve for $T$.', '$\\sqrt{3kT/m}$ を限界の速さに等しいとおいて $T$ について解きます。'],
        sol: [[`The limit is $v = ${n(v, 0)}$ m/s.`, `限界は $v = ${n(v, 0)}$ m/s です。`], [`$T = mv^2/3k = ${sig(kg(M), 4)} \\times ${n(v, 0)}^2/(3 \\times 1.3806 \\times 10^{-23}) = ${n(T, 0)}$ K.`, `$T = mv^2/3k = ${sig(kg(M), 4)} \\times ${n(v, 0)}^2/(3 \\times 1.3806 \\times 10^{-23}) = ${n(T, 0)}$ K です。`], [`An upper atmosphere hotter than this loses ${nm} through the fast tail of the distribution.`, `上層大気がこれより熱ければ、${ja}は分布の速い裾から失われていきます。`]],
      };
    },
  ];

  /* ---------------- mean-free-path ---------------- */
  const lamOf = (dnm, p, T) => (kB * T) / (Math.SQRT2 * PI * (dnm * 1e-9) ** 2 * p);
  const vbar = (M, T) => Math.sqrt((8 * kB * T) / (PI * kg(M)));
  Q['mean-free-path'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const lp = r.pick([5, 4, 3, 2, 0, -2, -4]), p = Math.pow(10, lp), T = r.step(200, 600, 10), nn = p / (kB * T);
        return {
          q: [`How many gas molecules per cubic meter are there at $${sig(p, 3)}$ Pa and $${T}$ K? Give the answer to three significant figures (you may type it as, for example, 2.45e25).`, `$${sig(p, 3)}$ Pa、$${T}$ K の気体には、1 立方メートルあたり何個の分子がありますか。有効数字 3 桁で答えてください（たとえば 2.45e25 のように入力できます）。`],
          a: { type: 'num', v: nn, rel: 0.003 },
          hint: ['The ideal gas law per molecule: $p = nkT$.', '分子 1 個あたりの理想気体の法則は $p = nkT$ です。'],
          sol: [[`$n = p/kT = ${sig(p, 3)}/(1.3806 \\times 10^{-23} \\times ${T})$.`, `$n = p/kT = ${sig(p, 3)}/(1.3806 \\times 10^{-23} \\times ${T})$ です。`], [`$n = ${sig(nn, 3)}\\ \\mathrm{m^{-3}}$, whatever the gas.`, `$n = ${sig(nn, 3)}\\ \\mathrm{m^{-3}}$ で、気体の種類によりません。`]],
          set: { lp, T },
        };
      }
      const g = r.pick(GASES), T = r.step(200, 600, 10), lam = r.pick([30, 50, 70, 100, 200]) * 1e-9, vb = vbar(g[2], T), z = vb / lam;
      return {
        q: [`${g[0][0].toUpperCase() + g[0].slice(1)} molecules at $${T}$ K ($\\bar v = ${n(vb, 0)}$ m/s) have a mean free path of $${n(lam * 1e9, 0)}$ nm. How many collisions does each make per second? In units of $10^9\\ \\mathrm{s^{-1}}$, two decimals.`, `$${T}$ K の${g[1]}分子（$\\bar v = ${n(vb, 0)}$ m/s）の平均自由行程は $${n(lam * 1e9, 0)}$ nm です。各分子は毎秒何回衝突しますか。$10^9\\ \\mathrm{s^{-1}}$ を単位として、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: z / 1e9, tol: 0.006 },
        hint: ['$z = \\bar v/\\lambda$.', '$z = \\bar v/\\lambda$ です。'],
        sol: [[`$z = ${n(vb, 0)}/(${n(lam * 1e9, 0)} \\times 10^{-9})$.`, `$z = ${n(vb, 0)}/(${n(lam * 1e9, 0)} \\times 10^{-9})$ です。`], [`$z = ${n(z / 1e9, 2)} \\times 10^9\\ \\mathrm{s^{-1}}$: a collision every $${n(1e12 / z, 0)}$ ps.`, `$z = ${n(z / 1e9, 2)} \\times 10^9\\ \\mathrm{s^{-1}}$ で、$${n(1e12 / z, 0)}$ ps ごとに 1 回の衝突です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), g = r.pick(GASES), T = r.step(200, 600, 10);
      if (form === 0) {
        const lp = r.pick([5, 4, 3, 2, 1, 0]), p = Math.pow(10, lp), lam = lamOf(g[3], p, T);
        return {
          q: [`Treating ${g[0]} as hard spheres of diameter $${g[3]}$ nm, what is its mean free path at $${sig(p, 3)}$ Pa and $${T}$ K? In micrometers, three significant figures.`, `${g[1]}を直径 $${g[3]}$ nm の剛体球とすると、$${sig(p, 3)}$ Pa、$${T}$ K での平均自由行程はいくらですか。マイクロメートルで、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: lam * 1e6, rel: 0.003, unit: ['µm', 'µm'] },
          hint: ['$\\lambda = kT/(\\sqrt2\\pi d^2p)$.', '$\\lambda = kT/(\\sqrt2\\pi d^2p)$ です。'],
          sol: [[`$\\pi d^2 = \\pi \\times (${g[3]} \\times 10^{-9})^2 = ${sig(PI * (g[3] * 1e-9) ** 2, 4)}\\ \\mathrm{m^2}$.`, `$\\pi d^2 = \\pi \\times (${g[3]} \\times 10^{-9})^2 = ${sig(PI * (g[3] * 1e-9) ** 2, 4)}\\ \\mathrm{m^2}$ です。`], [`$\\lambda = 1.3806 \\times 10^{-23} \\times ${T}/(\\sqrt2 \\times ${sig(PI * (g[3] * 1e-9) ** 2, 4)} \\times ${sig(p, 3)}) = ${sig(lam * 1e6, 3)}\\ \\mu$m.`, `$\\lambda = 1.3806 \\times 10^{-23} \\times ${T}/(\\sqrt2 \\times ${sig(PI * (g[3] * 1e-9) ** 2, 4)} \\times ${sig(p, 3)}) = ${sig(lam * 1e6, 3)}\\ \\mu$m です。`]],
          set: setGas(g, { lp, T }),
        };
      }
      if (form === 1) {
        const Lm = r.pick([0.001, 0.01, 0.1, 0.5, 1]), p = (kB * T) / (Math.SQRT2 * PI * (g[3] * 1e-9) ** 2 * Lm);
        return {
          q: [`Below what pressure does the mean free path of ${g[0]} ($d = ${g[3]}$ nm) at $${T}$ K exceed $${Lm * 100}$ cm, so that the flow in a vessel that size becomes free-molecular? In pascals, three significant figures.`, `$${T}$ K の${g[1]}（$d = ${g[3]}$ nm）の平均自由行程が $${Lm * 100}$ cm を超え、その大きさの容器での流れが自由分子流になるのは、圧力が何 Pa より低いときですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: p, rel: 0.003, unit: ['Pa', 'Pa'] },
          hint: ['Set $\\lambda = L$ and solve for $p$.', '$\\lambda = L$ とおいて $p$ について解きます。'],
          sol: [[`$p = kT/(\\sqrt2\\pi d^2L)$ with $L = ${Lm}$ m.`, `$L = ${Lm}$ m として $p = kT/(\\sqrt2\\pi d^2L)$ です。`], [`$p = ${sig(p, 3)}$ Pa, about $${sig(p / 101325, 2)}$ of an atmosphere.`, `$p = ${sig(p, 3)}$ Pa で、大気圧のおよそ $${sig(p / 101325, 2)}$ 倍です。`]],
          set: g[4] >= 0 && p >= 1e-5 && p <= 1e5 ? { gas: g[4], lp: Math.round(Math.log10(p) * 20) / 20, T } : undefined,
        };
      }
      const fp = r.pick([2, 3, 4, 5, 10, 0.5, 0.25]), fT = r.pick([0.5, 1, 1.5, 2, 3]), ratio = fT / fp;
      return {
        q: [`A gas is heated to $${fT}$ times its absolute temperature while its pressure is changed by a factor of $${fp}$. By what factor does its mean free path change? Three significant figures.`, `気体の絶対温度を $${fT}$ 倍にし、同時に圧力を $${fp}$ 倍にします。平均自由行程は何倍になりますか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: ratio, rel: 0.003 },
        hint: ['$\\lambda \\propto T/p$ for hard spheres: it depends only on the number density.', '剛体球では $\\lambda \\propto T/p$ で、数密度だけで決まります。'],
        sol: [['$\\lambda = 1/(\\sqrt2 n\\sigma)$ and $n = p/kT$.', '$\\lambda = 1/(\\sqrt2 n\\sigma)$、$n = p/kT$ です。'], [`So $\\lambda$ changes by $${fT}/${fp} = ${n(ratio, 3)}$; the speeds change too, but they do not enter.`, `したがって $\\lambda$ は $${fT}/${fp} = ${n(ratio, 3)}$ 倍になります。速さも変わりますが、それは効きません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 2), opts = [['because the other molecules move: what matters is the relative speed, whose mean is $\\sqrt2\\,\\bar v$', 'ほかの分子も動いていて、効くのは平均が $\\sqrt2\\,\\bar v$ の相対速度だから'], ['because a molecule collides with targets on both sides of its path', '分子が道筋の両側の標的と衝突するから'], ['because the cross-section is $\\pi d^2/\\sqrt2$, not $\\pi d^2$', '断面積が $\\pi d^2$ ではなく $\\pi d^2/\\sqrt2$ だから']];
        return {
          q: ['Why is the mean free path in a gas $1/(\\sqrt2 n\\sigma)$ rather than $1/(n\\sigma)$?', '気体の平均自由行程が $1/(n\\sigma)$ ではなく $1/(\\sqrt2 n\\sigma)$ になるのはなぜですか。'],
          a: { type: 'choice', opts: [opts[0], opts[1], opts[2], ['because molecules spend part of the time in collisions', '分子が時間の一部を衝突に費やすから']], v: 0 },
          hint: ['Collisions per second depend on how fast molecules approach each other.', '毎秒の衝突の数は、分子どうしが近づく速さで決まります。'],
          sol: [['Against fixed targets the collision rate per second would be $n\\sigma\\bar v$.', '止まった標的に対しては、毎秒の衝突の数は $n\\sigma\\bar v$ です。'], ['With moving targets it is $n\\sigma\\langle v_{\\rm rel}\\rangle = \\sqrt2\\,n\\sigma\\bar v$, since the difference of two Maxwellian velocities has twice the variance.', '標的も動いていると $n\\sigma\\langle v_{\\rm rel}\\rangle = \\sqrt2\\,n\\sigma\\bar v$ です。2 つのマクスウェル分布の速度の差は分散が 2 倍だからです。'], [`Dividing $\\bar v$ by this rate gives $\\lambda = 1/(\\sqrt2 n\\sigma)$.${k > 3 ? '' : ''}`, `$\\bar v$ をこの頻度で割ると $\\lambda = 1/(\\sqrt2 n\\sigma)$ になります。`]],
        };
      }
      if (form === 1) {
        const x = r.pick([0.5, 1, 1.5, 2, 3, 4]), frac = Math.exp(-x);
        return {
          q: [`What fraction of molecules travel more than $${x}$ mean free paths without a collision? Four decimals.`, `衝突せずに平均自由行程の $${x}$ 倍より遠くまで進む分子の割合はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: frac, tol: 0.00006 },
          hint: ['Every stretch $dx$ ends in a collision with probability $dx/\\lambda$, independently of the past.', 'どの区間 $dx$ も、過去とは無関係に確率 $dx/\\lambda$ で衝突で終わります。'],
          sol: [['The surviving fraction obeys $dP/dx = -P/\\lambda$, so $P(x) = e^{-x/\\lambda}$.', '生き残る割合は $dP/dx = -P/\\lambda$ に従うので、$P(x) = e^{-x/\\lambda}$ です。'], [`$P = e^{-${x}} = ${n(frac, 4)}$: free paths several times the mean are common, which is why a mean free path is only a scale, not a fixed step.`, `$P = e^{-${x}} = ${n(frac, 4)}$ です。平均の数倍の自由行程も珍しくなく、平均自由行程は決まった歩幅ではなく、尺度にすぎません。`]],
        };
      }
      const g = r.pick(GASES.slice(0, 4)), T = 300, Lm = r.pick([0.5, 1, 2]), keep = r.pick([0.5, 0.8, 0.9, 0.95]), lam = Lm / Math.log(1 / keep), p = (kB * T) / (Math.SQRT2 * PI * (g[3] * 1e-9) ** 2 * lam);
      return {
        q: [`A molecular beam must cross $${Lm}$ m of residual ${g[0]} ($d = ${g[3]}$ nm, 300 K) with at least $${keep * 100}$% of its molecules unscattered. Using the gas's mean free path, what is the highest pressure allowed? In pascals, three significant figures.`, `分子線が、残留した${g[1]}（$d = ${g[3]}$ nm、300 K）の中を $${Lm}$ m 進み、少なくとも $${keep * 100}$% の分子が散乱されずに残らなければなりません。気体の平均自由行程を使うと、許される最大の圧力はいくらですか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: p, rel: 0.003, unit: ['Pa', 'Pa'] },
        hint: ['Require $e^{-L/\\lambda} = ' + keep + '$, then convert $\\lambda$ into a pressure.', '$e^{-L/\\lambda} = ' + keep + '$ を要求し、$\\lambda$ を圧力に直します。'],
        sol: [[`$\\lambda = L/\\ln(1/${keep}) = ${n(lam, 3)}$ m.`, `$\\lambda = L/\\ln(1/${keep}) = ${n(lam, 3)}$ m です。`], [`$p = kT/(\\sqrt2\\pi d^2\\lambda) = ${sig(p, 3)}$ Pa: beam experiments need high vacuum.`, `$p = kT/(\\sqrt2\\pi d^2\\lambda) = ${sig(p, 3)}$ Pa で、分子線の実験には高真空が必要です。`]],
        set: p >= 1e-5 ? { gas: g[4], lp: Math.round(Math.log10(p) * 20) / 20, T } : undefined,
      };
    },
  ];

  /* ---------------- transport-layers ---------------- */
  Q['transport-layers'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const [nm, ja, eta] = r.pick([['air', '空気', 18.5], ['nitrogen', '窒素', 17.9], ['argon', 'アルゴン', 22.7], ['helium', 'ヘリウム', 19.9]]), U = r.step(0.5, 20, 0.5), Lmm = r.pick([0.1, 0.2, 0.5, 1, 2, 5]), tau = (eta * 1e-6 * U) / (Lmm * 1e-3);
        return {
          q: [`A plate slides at $${U}$ m/s over a layer of ${nm} $${Lmm}$ mm thick ($\\eta = ${eta}\\ \\mu$Pa s) at ordinary pressure. What shear stress does it feel? In pascals, three significant figures.`, `板が、常圧の${ja}の層（厚さ $${Lmm}$ mm、$\\eta = ${eta}\\ \\mu$Pa s）の上を $${U}$ m/s で滑ります。板が受けるせん断応力はいくらですか。Pa で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: tau, rel: 0.003, unit: ['Pa', 'Pa'] },
          hint: ['Couette flow: the profile is linear, $\\tau = \\eta U/L$.', 'クエット流では分布は直線で、$\\tau = \\eta U/L$ です。'],
          sol: [[`$\\tau = ${eta} \\times 10^{-6} \\times ${U}/(${Lmm} \\times 10^{-3})$.`, `$\\tau = ${eta} \\times 10^{-6} \\times ${U}/(${Lmm} \\times 10^{-3})$ です。`], [`$\\tau = ${sig(tau, 3)}$ Pa.`, `$\\tau = ${sig(tau, 3)}$ Pa です。`]],
        };
      }
      const rho = r.pick([0.164, 1.14, 1.62, 5.33]), vb = r.step(220, 1300, 10), lam = r.step(40, 200, 5), eta = (rho * vb * lam * 1e-9) / 3;
      return {
        q: [`A gas has density $${rho}\\ \\mathrm{kg/m^3}$, mean speed $${vb}$ m/s and mean free path $${lam}$ nm. What viscosity does the elementary estimate $\\tfrac13\\rho\\bar v\\lambda$ give? In $\\mu$Pa s, one decimal.`, `密度 $${rho}\\ \\mathrm{kg/m^3}$、平均の速さ $${vb}$ m/s、平均自由行程 $${lam}$ nm の気体があります。初等的な見積もり $\\tfrac13\\rho\\bar v\\lambda$ では、粘性率はいくらですか。$\\mu$Pa s で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: eta * 1e6, tol: 0.06, unit: ['µPa s', 'µPa s'] },
        hint: ['Multiply, remembering that 1 nm is $10^{-9}$ m.', '1 nm が $10^{-9}$ m であることに注意して掛け合わせます。'],
        sol: [[`$\\tfrac13 \\times ${rho} \\times ${vb} \\times ${lam} \\times 10^{-9} = ${sig(eta, 3)}$ Pa s.`, `$\\tfrac13 \\times ${rho} \\times ${vb} \\times ${lam} \\times 10^{-9} = ${sig(eta, 3)}$ Pa s です。`], [`That is $${n(eta * 1e6, 1)}\\ \\mu$Pa s; the proper Chapman-Enskog value is $15\\pi/32 = 1.47$ times larger.`, `$${n(eta * 1e6, 1)}\\ \\mu$Pa s です。正しいチャップマン・エンスコグの値は、その $15\\pi/32 = 1.47$ 倍です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), g = r.pick(GASES), T = r.step(200, 800, 50);
      if (form === 0) {
        const m = kg(g[2]), d = g[3] * 1e-9, eta = (5 / 16) * Math.sqrt(PI * m * kB * T) / (PI * d * d);
        return {
          q: [`Using the Chapman-Enskog formula $\\eta = \\frac{5}{16}\\sqrt{\\pi mkT}/(\\pi d^2)$, what is the viscosity of ${g[0]} ($M = ${g[2]}$, $d = ${g[3]}$ nm) at $${T}$ K? In $\\mu$Pa s, one decimal.`, `チャップマン・エンスコグの式 $\\eta = \\frac{5}{16}\\sqrt{\\pi mkT}/(\\pi d^2)$ を使うと、$${T}$ K の${g[1]}（$M = ${g[2]}$、$d = ${g[3]}$ nm）の粘性率はいくらですか。$\\mu$Pa s で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: eta * 1e6, tol: 0.06, unit: ['µPa s', 'µPa s'] },
          hint: ['No pressure appears: compute $\\sqrt{\\pi mkT}$ and divide by the cross-section.', '圧力は現れません。$\\sqrt{\\pi mkT}$ を計算して断面積で割ります。'],
          sol: [[`$\\sqrt{\\pi \\times ${sig(m, 4)} \\times 1.3806 \\times 10^{-23} \\times ${T}} = ${sig(Math.sqrt(PI * m * kB * T), 4)}$.`, `$\\sqrt{\\pi \\times ${sig(m, 4)} \\times 1.3806 \\times 10^{-23} \\times ${T}} = ${sig(Math.sqrt(PI * m * kB * T), 4)}$ です。`], [`$\\eta = \\frac{5}{16} \\times ${sig(Math.sqrt(PI * m * kB * T), 4)}/${sig(PI * d * d, 4)} = ${n(eta * 1e6, 1)}\\ \\mu$Pa s, rising as $\\sqrt T$: a hot gas is more viscous, unlike a liquid.`, `$\\eta = \\frac{5}{16} \\times ${sig(Math.sqrt(PI * m * kB * T), 4)}/${sig(PI * d * d, 4)} = ${n(eta * 1e6, 1)}\\ \\mu$Pa s で、$\\sqrt T$ に比例して増えます。液体と違い、熱い気体ほど粘っこいのです。`]],
        };
      }
      if (form === 1) {
        const [nm, ja, M, f, eta] = r.pick([['argon', 'アルゴン', 39.95, 3, 22.7], ['helium', 'ヘリウム', 4.003, 3, 19.9], ['neon', 'ネオン', 20.18, 3, 31.8], ['nitrogen', '窒素', 28.01, 5, 17.9], ['oxygen', '酸素', 32.0, 5, 20.7]]), R = 8.314 / (M * 1e-3), kap = eta * 1e-6 * R * (f / 2 + 9 / 4);
        return {
          q: [`Use Eucken's relation $\\kappa = \\eta\\,(c_v + \\tfrac94R/M)$ to estimate the thermal conductivity of ${nm} ($\\eta = ${eta}\\ \\mu$Pa s, $M = ${M}$ g/mol, $c_v = ${f === 3 ? '\\tfrac32' : '\\tfrac52'}R/M$). In mW/(m K), one decimal.`, `オイケンの関係式 $\\kappa = \\eta\\,(c_v + \\tfrac94R/M)$ を使って、${ja}（$\\eta = ${eta}\\ \\mu$Pa s、$M = ${M}$ g/mol、$c_v = ${f === 3 ? '\\tfrac32' : '\\tfrac52'}R/M$）の熱伝導率を見積もってください。mW/(m K) で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: kap * 1e3, tol: 0.06, unit: ['mW/(m K)', 'mW/(m K)'] },
          hint: ['$R/M$ is $8.314/M$ with $M$ in kg/mol; the bracket is then a multiple of $R/M$.', '$R/M$ は $M$ を kg/mol にして $8.314/M$ です。かっこの中は $R/M$ の倍数になります。'],
          sol: [[`$R/M = 8.314/${n(M * 1e-3, 5)} = ${n(R, 1)}$ J/(kg K), and the bracket is $${f / 2 + 9 / 4}\\,R/M$.`, `$R/M = 8.314/${n(M * 1e-3, 5)} = ${n(R, 1)}$ J/(kg K) で、かっこの中は $${f / 2 + 9 / 4}\\,R/M$ です。`], [`$\\kappa = ${eta} \\times 10^{-6} \\times ${f / 2 + 9 / 4} \\times ${n(R, 1)} = ${n(kap * 1e3, 1)}$ mW/(m K).`, `$\\kappa = ${eta} \\times 10^{-6} \\times ${f / 2 + 9 / 4} \\times ${n(R, 1)} = ${n(kap * 1e3, 1)}$ mW/(m K) です。`]],
          set: nm === 'nitrogen' ? { mode: 1, gas: 1 } : nm === 'argon' ? { mode: 1, gas: 2 } : nm === 'helium' ? { mode: 1, gas: 0 } : undefined,
        };
      }
      const lamU = r.pick([10, 20, 50, 100, 200, 500]), Lu = r.pick([100, 200, 500, 1000, 2000]), zeta = 0.982 * lamU, ratio = Lu / (Lu + 2 * zeta);
      return {
        q: [`Gas with mean free path $${lamU}\\ \\mu$m is sheared between plates $${Lu}\\ \\mu$m apart. Taking a slip length $\\zeta = 0.98\\,\\lambda$ at each wall, what fraction of the continuum drag $\\eta U/L$ does the moving plate feel? Three decimals.`, `平均自由行程 $${lamU}\\ \\mu$m の気体を、$${Lu}\\ \\mu$m 離れた板の間でずらします。各壁ですべり長を $\\zeta = 0.98\\,\\lambda$ とすると、動く板は連続体の抵抗 $\\eta U/L$ のどれだけの割合を受けますか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: ratio, tol: 0.0006 },
        hint: ['Slip at both walls acts as if the gap were $L + 2\\zeta$.', '両方の壁でのすべりは、すき間が $L + 2\\zeta$ であるかのように働きます。'],
        sol: [[`$\\zeta = 0.98 \\times ${lamU} = ${n(zeta, 1)}\\ \\mu$m, so the effective gap is $${Lu} + ${n(2 * zeta, 1)} = ${n(Lu + 2 * zeta, 1)}\\ \\mu$m.`, `$\\zeta = 0.98 \\times ${lamU} = ${n(zeta, 1)}\\ \\mu$m なので、実効的なすき間は $${Lu} + ${n(2 * zeta, 1)} = ${n(Lu + 2 * zeta, 1)}\\ \\mu$m です。`], [`$\\tau/\\tau_{\\rm continuum} = ${Lu}/${n(Lu + 2 * zeta, 1)} = ${n(ratio, 3)}$ (Knudsen number $${n(lamU / Lu, 3)}$).`, `$\\tau/\\tau_{\\rm continuum} = ${Lu}/${n(Lu + 2 * zeta, 1)} = ${n(ratio, 3)}$ です（クヌーセン数 $${n(lamU / Lu, 3)}$）。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 1);
        return {
          q: [k === 0 ? 'At ordinary pressures, what happens to a gas\'s viscosity if its pressure is doubled at constant temperature?' : 'At ordinary pressures, what happens to a gas\'s thermal conductivity if its pressure is halved at constant temperature?', k === 0 ? '常圧付近で、温度を一定にして気体の圧力を 2 倍にすると、粘性率はどうなりますか。' : '常圧付近で、温度を一定にして気体の圧力を半分にすると、熱伝導率はどうなりますか。'],
          a: { type: 'choice', opts: [['it stays the same', '変わらない'], [k === 0 ? 'it doubles' : 'it halves', k === 0 ? '2 倍になる' : '半分になる'], [k === 0 ? 'it halves' : 'it doubles', k === 0 ? '半分になる' : '2 倍になる'], [k === 0 ? 'it rises by a factor of $\\sqrt2$' : 'it falls by a factor of $\\sqrt2$', k === 0 ? '$\\sqrt2$ 倍になる' : '$\\sqrt2$ 分の 1 になる']], v: 0 },
          hint: ['The transport coefficient is proportional to $n\\lambda$, and $\\lambda \\propto 1/n$.', '輸送係数は $n\\lambda$ に比例し、$\\lambda \\propto 1/n$ です。'],
          sol: [[`${k === 0 ? 'Doubling' : 'Halving'} the pressure ${k === 0 ? 'doubles' : 'halves'} the number of carriers $n$ and ${k === 0 ? 'halves' : 'doubles'} the distance $\\lambda$ each carries its momentum or energy.`, `圧力を${k === 0 ? '2 倍' : '半分'}にすると、運び手の数 $n$ は${k === 0 ? '2 倍' : '半分'}になり、各分子が運動量やエネルギーを運ぶ距離 $\\lambda$ は${k === 0 ? '半分' : '2 倍'}になります。`], ['The product $n\\lambda$ is unchanged, so the coefficient is too, as long as $\\lambda$ stays much smaller than the apparatus.', '積 $n\\lambda$ は変わらないので、係数も変わりません。ただし、$\\lambda$ が装置よりずっと小さい間に限ります。']],
          set: { lp: k === 0 ? 4 : 3 },
        };
      }
      if (form === 1) {
        const g = r.pick(GASES.slice(0, 4)), Lmm = r.pick([0.1, 0.5, 1, 2, 5]), T = 300, lam = (Lmm * 1e-3) / (2 * 0.982), p = (kB * T) / (Math.SQRT2 * PI * (g[3] * 1e-9) ** 2 * lam);
        return {
          q: [`Between plates $${Lmm}$ mm apart in ${g[0]} ($d = ${g[3]}$ nm, 300 K), at what pressure is the drag half its continuum value? Use a slip length $\\zeta = 0.982\\,\\lambda$ at each wall. In pascals, three significant figures.`, `${g[1]}（$d = ${g[3]}$ nm、300 K）の中で $${Lmm}$ mm 離れた板の間の抵抗が、連続体の値の半分になるのは何 Pa のときですか。各壁ですべり長を $\\zeta = 0.982\\,\\lambda$ とし、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: p, rel: 0.003, unit: ['Pa', 'Pa'] },
          hint: ['Half the drag means $L = 2\\zeta$.', '抵抗が半分ということは $L = 2\\zeta$ です。'],
          sol: [[`$L/(L + 2\\zeta) = \\tfrac12$ gives $\\zeta = L/2$, so $\\lambda = L/(2 \\times 0.982) = ${sig(lam * 1e6, 3)}\\ \\mu$m.`, `$L/(L + 2\\zeta) = \\tfrac12$ から $\\zeta = L/2$ で、$\\lambda = L/(2 \\times 0.982) = ${sig(lam * 1e6, 3)}\\ \\mu$m です。`], [`$p = kT/(\\sqrt2\\pi d^2\\lambda) = ${sig(p, 3)}$ Pa.`, `$p = kT/(\\sqrt2\\pi d^2\\lambda) = ${sig(p, 3)}$ Pa です。`]],
          set: { mode: 0, gas: g[4], lp: Math.round(Math.log10(p) * 20) / 20, L: Lmm },
        };
      }
      const T0 = r.pick([273, 300]);
      return {
        q: [`For hard spheres, write $\\eta(T)/\\eta(${T0}\\ \\mathrm{K})$ as a function of $x = T$ in kelvin.`, `剛体球について、$\\eta(T)/\\eta(${T0}\\ \\mathrm{K})$ を、ケルビン単位の $x = T$ の関数として書いてください。`],
        a: { type: 'expr', v: `sqrt(x/${T0})`, vars: ['x'], dom: { x: [100, 1500] }, lhs: [`$\\eta(T)/\\eta(${T0}) =$`, `$\\eta(T)/\\eta(${T0}) =$`] },
        hint: ['In $\\eta = \\tfrac13\\rho\\bar v\\lambda$, the density cancels against $\\lambda$; what is left?', '$\\eta = \\tfrac13\\rho\\bar v\\lambda$ では密度と $\\lambda$ が打ち消し合います。何が残りますか。'],
        sol: [['$\\rho\\lambda = nm/(\\sqrt2 n\\sigma) = m/(\\sqrt2\\sigma)$ does not depend on $T$ or $p$.', '$\\rho\\lambda = nm/(\\sqrt2 n\\sigma) = m/(\\sqrt2\\sigma)$ は $T$ にも $p$ にもよりません。'], ['What remains is $\\bar v \\propto \\sqrt T$, so $\\eta(T)/\\eta(T_0) = \\sqrt{T/T_0}$.', '残るのは $\\bar v \\propto \\sqrt T$ なので、$\\eta(T)/\\eta(T_0) = \\sqrt{T/T_0}$ です。'], ['Real gases rise a little faster, roughly as $T^{0.7}$, because their molecules look smaller to faster collisions.', '実際の気体は、速い衝突ほど分子が小さく見えるので、$T^{0.7}$ 程度とやや速く増えます。']],
      };
    },
  ];
})();
