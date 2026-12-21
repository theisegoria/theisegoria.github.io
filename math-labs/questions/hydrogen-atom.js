'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const RY = 13.606, LET = ['s', 'p', 'd', 'f', 'g', 'h'];
  const lab = (k, l) => `${k}${LET[l]}`;

  /* ---------------- hatom-radial ---------------- */
  Q['hatom-radial'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const k = r.int(1, 6), E = -RY / (k * k);
        return {
          q: [`What is the energy of the hydrogen level $n = ${k}$, in eV to two decimals?`, `水素の準位 $n = ${k}$ のエネルギーはいくらですか。eV で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: E, tol: 0.006, unit: ['eV', 'eV'] },
          hint: ['$E_n = -13.606\\ \\mathrm{eV}/n^2$.', '$E_n = -13.606\\ \\mathrm{eV}/n^2$ です。'],
          sol: [[`$E_{${k}} = -13.606/${k * k}$.`, `$E_{${k}} = -13.606/${k * k}$ です。`], [`$E_{${k}} = ${n(E, 3)}$ eV: it takes ${n(-E, 2)} eV to free the electron from this level.`, `$E_{${k}} = ${n(E, 3)}$ eV です。この準位から電子を解き放つには ${n(-E, 2)} eV が必要です。`]],
          set: { n: Math.min(5, k), l: 0, E: Math.max(-15, Math.round(E * 100) / 100) },
        };
      }
      const k = r.int(1, 6), l = r.int(0, k - 1);
      return {
        q: [`How many radial nodes (zeros of $R_{nl}$ at $r > 0$) does the ${lab(k, l)} state have?`, `${lab(k, l)} 状態には、動径方向の節（$r > 0$ での $R_{nl}$ の零点）がいくつありますか。`],
        a: { type: 'int', v: k - l - 1 },
        hint: ['The principal number counts nodes plus $l + 1$.', '主量子数は、節の数に $l + 1$ を足したものです。'],
        sol: [[`$n = ${k}$ and $l = ${l}$, so the number of radial nodes is $n - l - 1 = ${k - l - 1}$.`, `$n = ${k}$、$l = ${l}$ なので、動径方向の節の数は $n - l - 1 = ${k - l - 1}$ です。`], ['Each extra node is one more half-wavelength of oscillation between the turning points, which costs energy.', '節が 1 つ増えるごとに、折り返し点の間の振動が半波長ぶん増え、その分エネルギーが高くなります。']],
        ...(k <= 5 ? { set: { n: k, l, E: Math.round((-RY / (k * k)) * 100) / 100 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 1), k = r.int(2, 5), l = r.int(1, k - 1), q = l * (l + 1);
      if (form === 0) {
        const s = k * Math.sqrt(k * k - q), a = k * k - s, b = k * k + s;
        return {
          q: [`Find the classical turning points of the ${lab(k, l)} state, where $-1/r + l(l+1)/2r^2 = E_n$ in atomic units. Give $r_-$ and $r_+$ in Bohr radii, two decimals.`, `${lab(k, l)} 状態の古典的な折り返し点を求めてください。原子単位でそこでは $-1/r + l(l+1)/2r^2 = E_n$ です。$r_-$ と $r_+$ をボーア半径で、小数第 2 位まで答えてください。`],
          a: { type: 'tuple', v: [a, b], labels: ['$r_-$', '$r_+$'], tol: 0.006 },
          hint: ['Multiply by $-2n^2r^2$ to get a quadratic in $r$.', '$-2n^2r^2$ を掛けると、$r$ の 2 次方程式になります。'],
          sol: [[`With $E_n = -1/${2 * k * k}$: $r^2 - ${2 * k * k}r + ${k * k * q} = 0$.`, `$E_n = -1/${2 * k * k}$ のとき、$r^2 - ${2 * k * k}r + ${k * k * q} = 0$ です。`], [`$r = n^2 \\pm n\\sqrt{n^2 - l(l+1)} = ${k * k} \\pm ${n(s, 3)}$.`, `$r = n^2 \\pm n\\sqrt{n^2 - l(l+1)} = ${k * k} \\pm ${n(s, 3)}$ です。`], [`$r_- = ${n(a, 2)}$ and $r_+ = ${n(b, 2)}$ Bohr radii: the electron oscillates between them classically, and quantum mechanically leaks a little outside.`, `$r_- = ${n(a, 2)}$、$r_+ = ${n(b, 2)}$ ボーア半径です。古典的には電子はこの間を往復し、量子力学的には少し外へしみ出します。`]],
          set: { n: k, l, E: Math.round((-RY / (k * k)) * 100) / 100 },
        };
      }
      const m = (3 * k * k - q) / 2;
      return {
        q: [`What is the mean distance $\\langle r\\rangle$ of the electron from the nucleus in the ${lab(k, l)} state, in Bohr radii?`, `${lab(k, l)} 状態で、電子の原子核からの平均距離 $\\langle r\\rangle$ はいくらですか。ボーア半径で答えてください。`],
        a: { type: 'num', v: m, tol: 0.01, unit: ['$a_0$', '$a_0$'] },
        hint: ['$\\langle r\\rangle = \\tfrac12[3n^2 - l(l+1)]\\,a_0$.', '$\\langle r\\rangle = \\tfrac12[3n^2 - l(l+1)]\\,a_0$ です。'],
        sol: [[`$\\langle r\\rangle = \\tfrac12(3\\cdot${k * k} - ${q}) = ${n(m, 1)}\\,a_0$.`, `$\\langle r\\rangle = \\tfrac12(3\\cdot${k * k} - ${q}) = ${n(m, 1)}\\,a_0$ です。`], [`That is $${n(m * 0.0529177, 3)}$ nm. States of the same $n$ with larger $l$ are rounder and sit slightly closer in on average.`, `これは $${n(m * 0.0529177, 3)}$ nm です。同じ $n$ で $l$ が大きい状態ほど丸く、平均するとわずかに内側にあります。`]],
        set: { n: k, l, E: Math.round((-RY / (k * k)) * 100) / 100 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['A circular state has the largest angular momentum allowed, $l = n - 1$. Write its mean radius $\\langle r\\rangle$ in Bohr radii as a function of $n$.', '円軌道状態は、許される最大の角運動量 $l = n - 1$ をもちます。その平均半径 $\\langle r\\rangle$ をボーア半径の単位で $n$ の関数として書いてください。'],
        a: { type: 'expr', v: 'n*(2*n+1)/2', vars: ['n'], dom: { n: [1, 6] }, lhs: ['$\\langle r\\rangle =$', '$\\langle r\\rangle =$'] },
        hint: ['Substitute $l = n - 1$ into $\\tfrac12[3n^2 - l(l+1)]$.', '$\\tfrac12[3n^2 - l(l+1)]$ に $l = n - 1$ を代入します。'],
        sol: [['$l(l+1) = (n-1)n = n^2 - n$.', '$l(l+1) = (n-1)n = n^2 - n$ です。'], ['$\\langle r\\rangle = \\tfrac12(3n^2 - n^2 + n) = n(2n+1)/2$.', '$\\langle r\\rangle = \\tfrac12(3n^2 - n^2 + n) = n(2n+1)/2$ です。'], ['For large $n$ this is close to $n^2$, the radius of the Bohr orbit: circular states are the most classical states of the atom.', '$n$ が大きいとこれは $n^2$、つまりボーア軌道の半径に近づきます。円軌道状態は、原子で最も古典的な状態です。']],
        set: { n: 3, l: 2, E: -1.51 },
      };
      if (form === 1) {
        const l = r.int(1, 4), q = l * (l + 1), Vm = -RY / q;
        return {
          q: [`For $l = ${l}$ the effective potential is $V_{\\rm eff} = -1/r + ${q / 2}/r^2$ hartree. What is its minimum value in eV? (1 hartree = 27.211 eV.)`, `$l = ${l}$ のとき、有効ポテンシャルは $V_{\\rm eff} = -1/r + ${q / 2}/r^2$ ハートリーです。その最小値は何 eV ですか。（1 ハートリー = 27.211 eV。）`],
          a: { type: 'num', v: Vm, rel: 0.003, unit: ['eV', 'eV'] },
          hint: ['Set the derivative to zero: the minimum is at $r = l(l+1)$.', '導関数を 0 とおくと、最小は $r = l(l+1)$ にあります。'],
          sol: [[`$dV_{\\rm eff}/dr = 1/r^2 - ${q}/r^3 = 0$ at $r = ${q}\\,a_0$.`, `$dV_{\\rm eff}/dr = 1/r^2 - ${q}/r^3 = 0$ となるのは $r = ${q}\\,a_0$ です。`], [`There $V_{\\rm eff} = -1/${q} + 1/${2 * q} = -1/${2 * q}$ hartree $= ${n(Vm, 3)}$ eV.`, `そこで $V_{\\rm eff} = -1/${q} + 1/${2 * q} = -1/${2 * q}$ ハートリー $= ${n(Vm, 3)}$ eV です。`], [`The lowest state with this $l$, $n = ${l + 1}$, sits at $${n(-RY / ((l + 1) * (l + 1)), 3)}$ eV, above the bottom of the well as it must.`, `この $l$ をもつ最低の状態 $n = ${l + 1}$ は $${n(-RY / ((l + 1) * (l + 1)), 3)}$ eV にあり、当然ながら井戸の底より上です。`]],
          set: { n: Math.min(5, l + 1), l, E: Math.max(-15, Math.round(Vm * 100) / 100) },
        };
      }
      const k = r.int(2, 6), l = r.int(0, k - 1), m = (3 * k * k - l * (l + 1)) / 2;
      return {
        q: [`A hydrogen state with $n = ${k}$ has mean radius $\\langle r\\rangle = ${n(m, 1)}\\,a_0$. What is its orbital quantum number $l$?`, `$n = ${k}$ の水素の状態の平均半径が $\\langle r\\rangle = ${n(m, 1)}\\,a_0$ です。方位量子数 $l$ はいくつですか。`],
        a: { type: 'int', v: l },
        hint: ['Solve $\\tfrac12[3n^2 - l(l+1)] = \\langle r\\rangle$ for $l(l+1)$.', '$\\tfrac12[3n^2 - l(l+1)] = \\langle r\\rangle$ を $l(l+1)$ について解きます。'],
        sol: [[`$l(l+1) = 3n^2 - 2\\langle r\\rangle = ${3 * k * k} - ${n(2 * m, 0)} = ${l * (l + 1)}$.`, `$l(l+1) = 3n^2 - 2\\langle r\\rangle = ${3 * k * k} - ${n(2 * m, 0)} = ${l * (l + 1)}$ です。`], [`So $l = ${l}$, the ${lab(k, l)} state; the mean radius alone tells the $l$ values of one level apart even though their energies are equal.`, `したがって $l = ${l}$ で、${lab(k, l)} 状態です。エネルギーが等しくても、平均半径だけで同じ準位の $l$ を区別できます。`]],
        ...(k <= 5 ? { set: { n: k, l, E: Math.round((-RY / (k * k)) * 100) / 100 } } : {}),
      };
    },
  ];

  /* ---------------- hatom-degeneracy ---------------- */
  const lpf = (l, b) => -0.5 + Math.sqrt((l + 0.5) * (l + 0.5) + 2 * b), dfc = (l, b) => l - lpf(l, b);
  Q['hatom-degeneracy'] = [
    (r) => {
      const form = r.int(0, 2), k = r.int(2, 7);
      if (form === 0) return {
        q: [`Ignoring spin, how many states $(l, m)$ share the energy of the hydrogen level $n = ${k}$?`, `スピンを無視すると、水素の準位 $n = ${k}$ と同じエネルギーをもつ状態 $(l, m)$ はいくつありますか。`],
        a: { type: 'int', v: k * k },
        hint: ['Add $2l + 1$ for every $l$ from $0$ to $n - 1$.', '$0$ から $n - 1$ までのすべての $l$ について $2l + 1$ を足します。'],
        sol: [[`$\\sum_{l=0}^{${k - 1}}(2l+1) = ${k}^2$.`, `$\\sum_{l=0}^{${k - 1}}(2l+1) = ${k}^2$ です。`], [`$${k * k}$ states, far more than the $2l+1$ that rotational symmetry alone would group together.`, `$${k * k}$ 個で、回転対称性だけがまとめる $2l+1$ 個よりずっと多くなります。`]],
        ...(k <= 6 ? { set: { n: k, l: 0, beta: 0 } } : {}),
      };
      if (form === 1) return {
        q: [`Counting both spin states, how many electron states have the energy of hydrogen's $n = ${k}$ level?`, `スピンの 2 つの状態も数えると、水素の $n = ${k}$ の準位のエネルギーをもつ電子の状態はいくつありますか。`],
        a: { type: 'int', v: 2 * k * k },
        hint: ['$n^2$ orbital states, each with two spin states.', '軌道の状態が $n^2$ 個あり、それぞれにスピンの状態が 2 つあります。'],
        sol: [[`$2n^2 = 2\\times${k * k} = ${2 * k * k}$.`, `$2n^2 = 2\\times${k * k} = ${2 * k * k}$ です。`], ['These numbers, 2, 8, 18, 32, are the lengths of the periods of the periodic table, once the order in which shells fill is taken into account.', 'この 2、8、18、32 という数は、殻が埋まる順序を考えに入れると、周期表の周期の長さになっています。']],
        ...(k <= 6 ? { set: { n: k, l: 0, beta: 0 } } : {}),
      };
      const l = r.int(0, 5);
      return {
        q: [`How many states with different $m$ does a level with $l = ${l}$ contain (without spin)?`, `$l = ${l}$ の準位には、$m$ の異なる状態がいくつ含まれますか（スピンなし）。`],
        a: { type: 'int', v: 2 * l + 1 },
        hint: ['$m$ runs from $-l$ to $l$.', '$m$ は $-l$ から $l$ まで動きます。'],
        sol: [[`$m = -${l}, \\dots, ${l}$ gives $2l + 1 = ${2 * l + 1}$ values.`, `$m = -${l}, \\dots, ${l}$ で、$2l + 1 = ${2 * l + 1}$ 個の値があります。`], ['This degeneracy comes from rotational symmetry alone and survives any central force, unlike the degeneracy between different $l$.', 'この縮退は回転対称性だけから来ていて、異なる $l$ の間の縮退と違い、どんな中心力でも残ります。']],
        set: { n: 6, l, beta: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const l = r.int(0, 3), b = r.pick([-0.1, -0.08, -0.06, -0.05, -0.04, -0.02, 0.05, 0.1, 0.2]), d = dfc(l, b);
        return {
          q: [`A term $\\beta/r^2$ with $\\beta = ${b}$ (atomic units) is added to the Coulomb potential. What is the quantum defect $\\delta_l = l + \\tfrac12 - \\sqrt{(l+\\tfrac12)^2 + 2\\beta}$ for $l = ${l}$? Four decimals.`, `クーロンポテンシャルに項 $\\beta/r^2$（$\\beta = ${b}$、原子単位）を加えます。$l = ${l}$ の量子欠損 $\\delta_l = l + \\tfrac12 - \\sqrt{(l+\\tfrac12)^2 + 2\\beta}$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: d, tol: 6e-5 },
          hint: ['The extra term just changes $l(l+1)$ to $l(l+1) + 2\\beta$.', '余分な項は、$l(l+1)$ を $l(l+1) + 2\\beta$ に変えるだけです。'],
          sol: [[`$(l+\\tfrac12)^2 + 2\\beta = ${n((l + 0.5) ** 2, 2)} ${b < 0 ? '-' : '+'} ${n(Math.abs(2 * b), 2)} = ${n((l + 0.5) ** 2 + 2 * b, 2)}$, whose square root is $${n(Math.sqrt((l + 0.5) ** 2 + 2 * b), 5)}$.`, `$(l+\\tfrac12)^2 + 2\\beta = ${n((l + 0.5) ** 2, 2)} ${b < 0 ? '-' : '+'} ${n(Math.abs(2 * b), 2)} = ${n((l + 0.5) ** 2 + 2 * b, 2)}$ で、その平方根は $${n(Math.sqrt((l + 0.5) ** 2 + 2 * b), 5)}$ です。`], [`$\\delta_${l} = ${n(l + 0.5, 1)} - ${n(Math.sqrt((l + 0.5) ** 2 + 2 * b), 5)} = ${n(d, 4)}$: ${b < 0 ? 'positive, the level is pulled down' : 'negative, the level is pushed up'}.`, `$\\delta_${l} = ${n(l + 0.5, 1)} - ${n(Math.sqrt((l + 0.5) ** 2 + 2 * b), 5)} = ${n(d, 4)}$ で、${b < 0 ? '正なので準位は引き下げられます' : '負なので準位は押し上げられます'}。`]],
          set: { n: 4, l, beta: b },
        };
      }
      const [el, ja, k, d] = r.pick([['sodium 3s', 'ナトリウムの 3s', 3, 1.373], ['sodium 3p', 'ナトリウムの 3p', 3, 0.884], ['sodium 4s', 'ナトリウムの 4s', 4, 1.357], ['potassium 4s', 'カリウムの 4s', 4, 2.230], ['lithium 2s', 'リチウムの 2s', 2, 0.412], ['lithium 2p', 'リチウムの 2p', 2, 0.041], ['rubidium 5s', 'ルビジウムの 5s', 5, 3.195]]);
      const E = -RY / Math.pow(k - d, 2);
      return {
        q: [`The ${el} level of the valence electron has quantum defect $\\delta = ${d}$. What is its energy, $-13.606\\ \\mathrm{eV}/(n - \\delta)^2$? In eV, three decimals.`, `${ja} 準位にある価電子の量子欠損は $\\delta = ${d}$ です。そのエネルギー $-13.606\\ \\mathrm{eV}/(n - \\delta)^2$ はいくらですか。eV で、小数第 3 位まで答えてください。`],
        a: { type: 'num', v: E, tol: 0.0006, unit: ['eV', 'eV'] },
        hint: ['Replace $n$ by the effective quantum number $n^* = n - \\delta$ in the Bohr formula.', 'ボーアの公式の $n$ を、有効量子数 $n^* = n - \\delta$ に置き換えます。'],
        sol: [[`$n^* = ${k} - ${d} = ${n(k - d, 3)}$.`, `$n^* = ${k} - ${d} = ${n(k - d, 3)}$ です。`], [`$E = -13.606/${n(k - d, 3)}^2 = ${n(E, 3)}$ eV, far below hydrogen's $${n(-RY / (k * k), 3)}$ eV because the electron penetrates the inner shells.`, `$E = -13.606/${n(k - d, 3)}^2 = ${n(E, 3)}$ eV で、電子が内殻に入り込むため、水素の $${n(-RY / (k * k), 3)}$ eV よりずっと低くなります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(3, 6), d = r.int(10, Math.min(320, 100 * k - 150)) / 100, E = RY / Math.pow(k - d, 2);
        return {
          q: [`The valence electron of an alkali atom in a level with $n = ${k}$ needs $${n(E, 4)}$ eV to be removed. What is the quantum defect of that level? Three decimals.`, `アルカリ原子の価電子が $n = ${k}$ の準位にあり、取り去るのに $${n(E, 4)}$ eV が必要です。その準位の量子欠損はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: d, tol: 0.0012 },
          hint: ['Find the effective quantum number from $|E| = 13.606/n^{*2}$, then $\\delta = n - n^*$.', '$|E| = 13.606/n^{*2}$ から有効量子数を求め、$\\delta = n - n^*$ とします。'],
          sol: [[`$n^* = \\sqrt{13.606/${n(E, 4)}} = ${n(k - d, 4)}$.`, `$n^* = \\sqrt{13.606/${n(E, 4)}} = ${n(k - d, 4)}$ です。`], [`$\\delta = ${k} - ${n(k - d, 4)} = ${n(d, 3)}$. A defect this ${d > 1 ? 'large means an $s$ or $p$ electron that dives deep inside the core' : 'size suggests an orbit that only partly penetrates the core'}.`, `$\\delta = ${k} - ${n(k - d, 4)} = ${n(d, 3)}$ です。${d > 1 ? 'これほど大きな欠損は、内殻の奥深くまで入り込む $s$ か $p$ の電子を示しています' : 'この大きさは、内殻に一部だけ入り込む軌道を示しています'}。`]],
        };
      }
      if (form === 1) {
        const l = r.int(0, 3), b = r.pick([-0.1, -0.08, -0.05, -0.03, 0.05, 0.1, 0.2, 0.3]), g = (lpf(l, b) + 0.5) / (l + 0.5), dp = 360 * (1 / g - 1);
        return {
          q: [`In the potential $-1/r + \\beta/r^2$ with $\\beta = ${b}$, a classical orbit has angular momentum $l + \\tfrac12$ with $l = ${l}$. By how many degrees does its perihelion turn per radial oscillation? One decimal, negative if it turns backwards.`, `$\\beta = ${b}$ のポテンシャル $-1/r + \\beta/r^2$ の中で、古典軌道が角運動量 $l + \\tfrac12$（$l = ${l}$）をもちます。動径方向の振動 1 回ごとに、近日点は何度回りますか。小数第 1 位まで、逆向きなら負で答えてください。`],
          a: { type: 'num', v: dp, tol: 0.06, unit: ['°', '°'] },
          hint: ['The orbit is $r = p/(1 + e\\cos\\gamma\\varphi)$ with $\\gamma = (l\' + \\tfrac12)/(l + \\tfrac12)$; one radial period takes $\\varphi = 2\\pi/\\gamma$.', '軌道は $r = p/(1 + e\\cos\\gamma\\varphi)$ で、$\\gamma = (l\' + \\tfrac12)/(l + \\tfrac12)$ です。動径方向の 1 周期は $\\varphi = 2\\pi/\\gamma$ です。'],
          sol: [[`$l\' + \\tfrac12 = \\sqrt{${n((l + 0.5) ** 2, 2)} ${b < 0 ? '-' : '+'} ${n(Math.abs(2 * b), 2)}} = ${n(lpf(l, b) + 0.5, 4)}$, so $\\gamma = ${n(g, 5)}$.`, `$l\' + \\tfrac12 = \\sqrt{${n((l + 0.5) ** 2, 2)} ${b < 0 ? '-' : '+'} ${n(Math.abs(2 * b), 2)}} = ${n(lpf(l, b) + 0.5, 4)}$ なので、$\\gamma = ${n(g, 5)}$ です。`], [`$\\Delta\\varphi = 360^\\circ(1/\\gamma - 1) = ${n(dp, 1)}^\\circ$. ${b < 0 ? 'Extra attraction makes the orbit swing round further before the next perihelion.' : 'Extra repulsion makes the perihelion come round early.'}`, `$\\Delta\\varphi = 360^\\circ(1/\\gamma - 1) = ${n(dp, 1)}^\\circ$ です。${b < 0 ? '余分な引力があると、次の近日点までに軌道はより大きく回り込みます。' : '余分な斥力があると、近日点が早めにやってきます。'}`]],
          set: { n: 5, l, beta: b },
        };
      }
      return {
        q: ['For $l = 0$, write the quantum defect $\\delta_0$ as a function of $b = \\beta$.', '$l = 0$ のとき、量子欠損 $\\delta_0$ を $b = \\beta$ の関数として書いてください。'],
        a: { type: 'expr', v: '1/2 - sqrt(1/4 + 2*b)', vars: ['b'], dom: { b: [-0.1, 0.3] }, lhs: ['$\\delta_0 =$', '$\\delta_0 =$'] },
        hint: ['Solve $l\'(l\'+1) = 2\\beta$ for $l\'$ and set $\\delta_0 = 0 - l\'$.', '$l\'(l\'+1) = 2\\beta$ を $l\'$ について解き、$\\delta_0 = 0 - l\'$ とします。'],
        sol: [['$l\'^2 + l\' - 2\\beta = 0$ has the root $l\' = -\\tfrac12 + \\sqrt{\\tfrac14 + 2\\beta}$ that tends to $0$ as $\\beta \\to 0$.', '$l\'^2 + l\' - 2\\beta = 0$ の根のうち、$\\beta \\to 0$ で $0$ に近づくのは $l\' = -\\tfrac12 + \\sqrt{\\tfrac14 + 2\\beta}$ です。'], ['$\\delta_0 = \\tfrac12 - \\sqrt{\\tfrac14 + 2\\beta}$, about $-2\\beta$ for small $\\beta$: a weak attraction lowers $s$ levels at first order, while for large $l$ the defect falls off like $\\beta/(l+\\tfrac12)$.', '$\\delta_0 = \\tfrac12 - \\sqrt{\\tfrac14 + 2\\beta}$ で、$\\beta$ が小さければおよそ $-2\\beta$ です。弱い引力は $s$ 準位を 1 次で引き下げ、$l$ が大きいと欠損は $\\beta/(l+\\tfrac12)$ のように小さくなります。']],
        set: { n: 4, l: 0, beta: -0.05 },
      };
    },
  ];

  /* ---------------- hatom-cloud ---------------- */
  const P1s = (R) => 1 - Math.exp(-2 * R) * (1 + 2 * R + 2 * R * R);
  const P2p = (R) => 1 - Math.exp(-R) * (1 + R + (R * R) / 2 + (R ** 3) / 6 + (R ** 4) / 24);
  Q['hatom-cloud'] = [
    (r) => {
      const form = r.int(0, 2), k = r.int(1, 4), l = r.int(0, k - 1), v = [k - 1, k - l - 1, l][form];
      const what = [['nodal surfaces in all', '節面の総数'], ['radial nodes (spheres)', '動径方向の節（球面）の数'], ['angular nodes (planes or cones)', '角度方向の節（平面または円錐）の数']][form];
      return {
        q: [`How many ${what[0]} does the ${lab(k, l)} wavefunction have?`, `${lab(k, l)} の波動関数の${what[1]}はいくつですか。`],
        a: { type: 'int', v },
        hint: ['Radial nodes: $n - l - 1$. Angular nodes: $l$. Together: $n - 1$.', '動径方向の節は $n - l - 1$、角度方向の節は $l$ で、合わせて $n - 1$ です。'],
        sol: [[`For ${lab(k, l)}: $n - l - 1 = ${k - l - 1}$ spheres and $l = ${l}$ angular surfaces.`, `${lab(k, l)} では、球面が $n - l - 1 = ${k - l - 1}$ 個、角度方向の面が $l = ${l}$ 個です。`], [`So the answer is $${v}$; no measurement ever finds the electron on these surfaces.`, `したがって答えは $${v}$ です。これらの面の上で電子が測定されることはありません。`]],
        set: { n: k, l, m: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick([0.5, 1, 1.5, 2, 2.5, 3]), v = P1s(R);
        return {
          q: [`In the $1s$ state, what is the probability of finding the electron within $R = ${R}\\,a_0$ of the nucleus? Three decimals.`, `$1s$ 状態で、原子核から $R = ${R}\\,a_0$ 以内に電子が見つかる確率はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0006 },
          hint: ['Integrate $P(r) = 4r^2e^{-2r}$ from $0$ to $R$: the result is $1 - e^{-2R}(1 + 2R + 2R^2)$.', '$P(r) = 4r^2e^{-2r}$ を $0$ から $R$ まで積分すると、$1 - e^{-2R}(1 + 2R + 2R^2)$ になります。'],
          sol: [[`$1 + 2R + 2R^2 = ${n(1 + 2 * R + 2 * R * R, 2)}$ and $e^{-2R} = ${n(Math.exp(-2 * R), 5)}$.`, `$1 + 2R + 2R^2 = ${n(1 + 2 * R + 2 * R * R, 2)}$、$e^{-2R} = ${n(Math.exp(-2 * R), 5)}$ です。`], [`$P(r<${R}) = ${n(v, 4)}$: the sphere's shaded area under the radial density.`, `$P(r<${R}) = ${n(v, 4)}$ で、動径密度の下の塗った面積にあたります。`]],
          set: { n: 1, l: 0, m: 0, R },
        };
      }
      if (form === 1) {
        const R = r.pick([2, 3, 4, 5, 6, 8, 10]), v = P2p(R);
        return {
          q: [`In a $2p$ state, $P(r) = r^4e^{-r}/24$. What is the probability that the electron is within $${R}\\,a_0$ of the nucleus? Three decimals.`, `$2p$ 状態では $P(r) = r^4e^{-r}/24$ です。電子が原子核から $${R}\\,a_0$ 以内にある確率はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0006 },
          hint: ['$\\int_0^R r^4e^{-r}dr/24 = 1 - e^{-R}\\sum_{k=0}^4 R^k/k!$.', '$\\int_0^R r^4e^{-r}dr/24 = 1 - e^{-R}\\sum_{k=0}^4 R^k/k!$ です。'],
          sol: [[`$\\sum_{k=0}^4 ${R}^k/k! = ${n(1 + R + R * R / 2 + R ** 3 / 6 + R ** 4 / 24, 4)}$ and $e^{-${R}} = ${n(Math.exp(-R), 5)}$.`, `$\\sum_{k=0}^4 ${R}^k/k! = ${n(1 + R + R * R / 2 + R ** 3 / 6 + R ** 4 / 24, 4)}$、$e^{-${R}} = ${n(Math.exp(-R), 5)}$ です。`], [`$P(r<${R}) = ${n(v, 4)}$. The median distance of a $2p$ electron is about $4.67\\,a_0$, a little beyond the peak at $4a_0$.`, `$P(r<${R}) = ${n(v, 4)}$ です。$2p$ 電子の距離の中央値は約 $4.67\\,a_0$ で、ピークの $4a_0$ の少し外側です。`]],
          set: { n: 2, l: 1, m: 0, R },
        };
      }
      const k = r.int(1, 4);
      return {
        q: [`For the circular state $l = n - 1$ with $n = ${k}$, $P(r) \\propto r^{2n}e^{-2r/n}$. At what radius is the electron most likely to be found, in Bohr radii?`, `$n = ${k}$ の円軌道状態 $l = n - 1$ では $P(r) \\propto r^{2n}e^{-2r/n}$ です。電子が最も見つかりやすい半径はボーア半径でいくらですか。`],
        a: { type: 'num', v: k * k, tol: 0.01, unit: ['$a_0$', '$a_0$'] },
        hint: ['Differentiate the logarithm: $2n/r - 2/n = 0$.', '対数を微分すると $2n/r - 2/n = 0$ です。'],
        sol: [[`$\\frac{d}{dr}\\ln P = \\frac{2n}{r} - \\frac{2}{n} = 0$ gives $r = n^2$.`, `$\\frac{d}{dr}\\ln P = \\frac{2n}{r} - \\frac{2}{n} = 0$ から $r = n^2$ です。`], [`$r = ${k * k}\\,a_0$, exactly the radius of Bohr's orbit number $${k}$.`, `$r = ${k * k}\\,a_0$ で、ボーアの第 $${k}$ 軌道の半径にちょうど一致します。`]],
        set: { n: k, l: k - 1, m: 0, R: k * k },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['The $1s$ wavefunction is $\\psi = e^{-r}/\\sqrt\\pi$ in atomic units. Write the radial probability density $P(r)$, the probability per unit distance from the nucleus.', '原子単位で $1s$ の波動関数は $\\psi = e^{-r}/\\sqrt\\pi$ です。原子核からの距離の単位長さあたりの確率である動径確率密度 $P(r)$ を書いてください。'],
        a: { type: 'expr', v: '4*r^2*exp(-2*r)', vars: ['r'], lhs: ['$P(r) =$', '$P(r) =$'] },
        hint: ['Multiply $|\\psi|^2$ by the area $4\\pi r^2$ of a sphere of radius $r$.', '$|\\psi|^2$ に半径 $r$ の球面の面積 $4\\pi r^2$ を掛けます。'],
        sol: [['A shell of radius $r$ and thickness $dr$ has volume $4\\pi r^2\\,dr$.', '半径 $r$、厚さ $dr$ の球殻の体積は $4\\pi r^2\\,dr$ です。'], ['$P(r) = 4\\pi r^2 \\cdot e^{-2r}/\\pi = 4r^2e^{-2r}$, which peaks at $r = 1$: the density $|\\psi|^2$ is largest at the nucleus, yet the most likely distance is one Bohr radius.', '$P(r) = 4\\pi r^2 \\cdot e^{-2r}/\\pi = 4r^2e^{-2r}$ で、$r = 1$ で最大になります。密度 $|\\psi|^2$ は原子核で最大なのに、最も起こりやすい距離はボーア半径 1 つ分です。']],
        set: { n: 1, l: 0, m: 0, R: 1 },
      };
      if (form === 1) {
        const Pv = r.pick([0.1, 0.2, 0.3, 0.5, 0.6, 0.8]), se = r.pick([0.005, 0.01, 0.02]), N = Math.ceil((Pv * (1 - Pv)) / (se * se));
        return {
          q: [`A region holds probability $${Pv}$. How many independent position measurements are needed for the standard error of the measured fraction to be at most $${se}$?`, `ある領域の確率が $${Pv}$ です。測定された割合の標準誤差を $${se}$ 以下にするには、独立な位置の測定が何回必要ですか。`],
          a: { type: 'int', v: N },
          hint: ['The count inside is binomial, so the fraction has standard error $\\sqrt{P(1-P)/N}$.', '内側の個数は二項分布に従うので、割合の標準誤差は $\\sqrt{P(1-P)/N}$ です。'],
          sol: [[`Need $\\sqrt{${Pv}\\times${n(1 - Pv, 1)}/N} \\le ${se}$, so $N \\ge ${n(Pv * (1 - Pv), 2)}/${n(se * se, 6)} = ${n((Pv * (1 - Pv)) / (se * se), 1)}$.`, `$\\sqrt{${Pv}\\times${n(1 - Pv, 1)}/N} \\le ${se}$ が必要なので、$N \\ge ${n(Pv * (1 - Pv), 2)}/${n(se * se, 6)} = ${n((Pv * (1 - Pv)) / (se * se), 1)}$ です。`], [`$N = ${N}$. Halving the error costs four times as many measurements, which is why the cloud sharpens only slowly.`, `$N = ${N}$ です。誤差を半分にするには 4 倍の測定が必要で、雲がゆっくりとしかくっきりしないのはそのためです。`]],
        };
      }
      return {
        q: ['The $2p$ radial function is $R_{21} = r e^{-r/2}/(2\\sqrt6)$ in atomic units. Write $P(r) = r^2R_{21}^2$.', '原子単位で $2p$ の動径関数は $R_{21} = r e^{-r/2}/(2\\sqrt6)$ です。$P(r) = r^2R_{21}^2$ を書いてください。'],
        a: { type: 'expr', v: 'r^4*exp(-r)/24', vars: ['r'], lhs: ['$P(r) =$', '$P(r) =$'] },
        hint: ['Square $R_{21}$ and multiply by $r^2$.', '$R_{21}$ を 2 乗して $r^2$ を掛けます。'],
        sol: [['$R_{21}^2 = r^2e^{-r}/24$.', '$R_{21}^2 = r^2e^{-r}/24$ です。'], ['$P(r) = r^4e^{-r}/24$, which integrates to $4!/24 = 1$ and peaks at $r = 4$, Bohr\'s second orbit.', '$P(r) = r^4e^{-r}/24$ で、積分すると $4!/24 = 1$ になり、ボーアの第 2 軌道 $r = 4$ で最大になります。']],
        set: { n: 2, l: 1, m: 0, R: 4 },
      };
    },
  ];
})();
