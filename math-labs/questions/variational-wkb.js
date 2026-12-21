'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, TAU = 2 * PI;
  const gE = (a, lam) => a / 4 + 1 / (4 * a) + (3 * lam) / (4 * a * a);
  const aOpt = (lam) => { let lo = 0.5, hi = 10; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (0.25 - 1 / (4 * m * m) - (3 * lam) / (2 * m ** 3) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
  const lnG = (z) => { const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; z -= 1; let x = c[0]; for (let i = 1; i < 9; i++) x += c[i] / (z + i); const t = z + 7.5; return 0.5 * Math.log(TAU) + (z + 0.5) * Math.log(t) - t + Math.log(x); };
  const Inu = (nu) => Math.exp(lnG(1 / nu) + lnG(1.5) - lnG(1 / nu + 1.5)) / nu;
  const wkbE = (nu, k) => Math.pow((PI * (k + 0.5)) / (2 * Math.SQRT2 * Inu(nu)), (2 * nu) / (nu + 2));

  /* ---------------- vwkb-variational ---------------- */
  Q['vwkb-variational'] = [
    (r) => {
      const form = r.int(0, 1), a = r.step(0.4, 4, 0.1);
      if (form === 0) return {
        q: [`For the trial function $\\psi = e^{-ax^2/2}$ with $a = ${n(a, 1)}$, what is $\\langle x^2\\rangle$? Four decimals.`, `試行関数 $\\psi = e^{-ax^2/2}$（$a = ${n(a, 1)}$）について、$\\langle x^2\\rangle$ はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: 1 / (2 * a), tol: 6e-5 },
        hint: ['$|\\psi|^2 = e^{-ax^2}$ is a normal density with variance $1/2a$.', '$|\\psi|^2 = e^{-ax^2}$ は分散 $1/2a$ の正規分布の密度です。'],
        sol: [[`$\\langle x^2\\rangle = 1/(2a) = 1/${n(2 * a, 1)}$.`, `$\\langle x^2\\rangle = 1/(2a) = 1/${n(2 * a, 1)}$ です。`], [`$\\langle x^2\\rangle = ${n(1 / (2 * a), 4)}$: a larger $a$ squeezes the particle, lowering the potential energy and raising the kinetic.`, `$\\langle x^2\\rangle = ${n(1 / (2 * a), 4)}$ です。$a$ が大きいと粒子は押し縮められ、位置エネルギーが下がり運動エネルギーが上がります。`]],
        set: { mode: 0, lam: 0, a, b: 0 },
      };
      const E = gE(a, 0);
      return {
        q: [`For $H = \\tfrac12p^2 + \\tfrac12x^2$ the Gaussian trial energy is $E(a) = a/4 + 1/4a$. Evaluate it at $a = ${n(a, 1)}$, four decimals.`, `$H = \\tfrac12p^2 + \\tfrac12x^2$ では、ガウス関数の試行エネルギーは $E(a) = a/4 + 1/4a$ です。$a = ${n(a, 1)}$ での値を小数第 4 位まで答えてください。`],
        a: { type: 'num', v: E, tol: 6e-5 },
        hint: ['Kinetic $a/4$ plus potential $1/4a$.', '運動エネルギー $a/4$ と位置エネルギー $1/4a$ の和です。'],
        sol: [[`$E = ${n(a, 1)}/4 + 1/${n(4 * a, 1)} = ${n(a / 4, 4)} + ${n(1 / (4 * a), 4)}$.`, `$E = ${n(a, 1)}/4 + 1/${n(4 * a, 1)} = ${n(a / 4, 4)} + ${n(1 / (4 * a), 4)}$ です。`], [`$E = ${n(E, 4)}$, ${Math.abs(a - 1) < 1e-9 ? 'exactly the ground-state energy, since at $a = 1$ the trial function is the true ground state' : 'above the true $\\tfrac12$, as the variational principle demands; it reaches $\\tfrac12$ only at $a = 1$'}.`, `$E = ${n(E, 4)}$ です。${Math.abs(a - 1) < 1e-9 ? '$a = 1$ では試行関数が真の基底状態なので、ちょうど基底エネルギーになります' : '変分原理の要求どおり真の値 $\\tfrac12$ より上で、$\\tfrac12$ になるのは $a = 1$ のときだけです'}。`]],
        set: { mode: 0, lam: 0, a, b: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const lam = r.step(0.1, 2, 0.05), a = r.step(0.8, 3, 0.1), E = gE(a, lam);
        return {
          q: [`For $V = \\tfrac12x^2 + \\lambda x^4$ with $\\lambda = ${n(lam, 2)}$, what is the energy of the Gaussian $e^{-ax^2/2}$ with $a = ${n(a, 1)}$? Four decimals.`, `$\\lambda = ${n(lam, 2)}$ の $V = \\tfrac12x^2 + \\lambda x^4$ で、$a = ${n(a, 1)}$ のガウス関数 $e^{-ax^2/2}$ のエネルギーはいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: E, tol: 6e-5 },
          hint: ['Use $\\langle p^2\\rangle = a/2$, $\\langle x^2\\rangle = 1/2a$, $\\langle x^4\\rangle = 3/4a^2$.', '$\\langle p^2\\rangle = a/2$、$\\langle x^2\\rangle = 1/2a$、$\\langle x^4\\rangle = 3/4a^2$ を使います。'],
          sol: [[`$E = \\tfrac a4 + \\tfrac1{4a} + \\tfrac{3\\lambda}{4a^2} = ${n(a / 4, 4)} + ${n(1 / (4 * a), 4)} + ${n((3 * lam) / (4 * a * a), 4)}$.`, `$E = \\tfrac a4 + \\tfrac1{4a} + \\tfrac{3\\lambda}{4a^2} = ${n(a / 4, 4)} + ${n(1 / (4 * a), 4)} + ${n((3 * lam) / (4 * a * a), 4)}$ です。`], [`$E = ${n(E, 4)}$, an upper bound on the true ground-state energy for this $\\lambda$.`, `$E = ${n(E, 4)}$ で、この $\\lambda$ での真の基底エネルギーの上界です。`]],
          set: { mode: 0, lam, a, b: 0 },
        };
      }
      const c = r.pick([0.5, 1, 2, 3, 4]), a = Math.cbrt(6 * c), E = (3 * a) / 8;
      return {
        q: [`For $V = ${c}x^4$ the Gaussian energy is $a/4 + 3\\cdot${c}/(4a^2)$. Minimise it over $a$: what is the best upper bound on $E_0$? Four decimals.`, `$V = ${c}x^4$ では、ガウス関数のエネルギーは $a/4 + 3\\cdot${c}/(4a^2)$ です。$a$ について最小化すると、$E_0$ の最良の上界はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: E, tol: 6e-5 },
        hint: ['Set the derivative to zero: $a^3 = 6c$.', '導関数を 0 とおくと $a^3 = 6c$ です。'],
        sol: [[`$\\tfrac14 - \\tfrac{3c}{2a^3} = 0$ gives $a = (6\\times${c})^{1/3} = ${n(a, 4)}$.`, `$\\tfrac14 - \\tfrac{3c}{2a^3} = 0$ から $a = (6\\times${c})^{1/3} = ${n(a, 4)}$ です。`], [`Then the potential term is half the kinetic, $E = 3a/8 = ${n(E, 4)}$, about 2% above the exact value.`, `このとき位置エネルギーの項は運動エネルギーの半分で、$E = 3a/8 = ${n(E, 4)}$ です。厳密な値より約 2% 上です。`]],
        ...(c === 1 ? { set: { mode: 1, a: Math.round(a * 100) / 100, b: 0 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lam = r.step(0.1, 2, 0.1);
        return {
          q: [`Write the Gaussian trial energy $E(a)$ for $H = \\tfrac12p^2 + \\tfrac12x^2 + ${n(lam, 1)}x^4$.`, `$H = \\tfrac12p^2 + \\tfrac12x^2 + ${n(lam, 1)}x^4$ について、ガウス関数の試行エネルギー $E(a)$ を書いてください。`],
          a: { type: 'expr', v: `a/4 + 1/(4*a) + 3*${lam}/(4*a^2)`, vars: ['a'], dom: { a: [0.3, 4] }, lhs: ['$E(a) =$', '$E(a) =$'] },
          hint: ['Add the kinetic and the two potential expectation values for $\\psi = e^{-ax^2/2}$.', '$\\psi = e^{-ax^2/2}$ について、運動エネルギーと 2 つの位置エネルギーの期待値を足します。'],
          sol: [['$\\langle\\tfrac12p^2\\rangle = a/4$, $\\langle\\tfrac12x^2\\rangle = 1/4a$, $\\langle x^4\\rangle = 3/4a^2$.', '$\\langle\\tfrac12p^2\\rangle = a/4$、$\\langle\\tfrac12x^2\\rangle = 1/4a$、$\\langle x^4\\rangle = 3/4a^2$ です。'], [`$E(a) = a/4 + 1/4a + ${n(3 * lam, 1)}/4a^2$; the quartic term pushes the best $a$ above 1, a narrower wavefunction.`, `$E(a) = a/4 + 1/4a + ${n(3 * lam, 1)}/4a^2$ です。4 次の項が最良の $a$ を 1 より大きく、つまり波動関数を細くします。`]],
          set: { mode: 0, lam, a: 1.6, b: 0 },
        };
      }
      if (form === 1) {
        const lam = r.step(0.1, 2, 0.05), a = aOpt(lam);
        return {
          q: [`For $\\lambda = ${n(lam, 2)}$, find the width $a$ that minimises $E(a) = a/4 + 1/4a + 3\\lambda/4a^2$. Three decimals.`, `$\\lambda = ${n(lam, 2)}$ のとき、$E(a) = a/4 + 1/4a + 3\\lambda/4a^2$ を最小にする幅 $a$ を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: a, tol: 6e-4 },
          hint: ['Solve $\\tfrac14 - \\tfrac1{4a^2} - \\tfrac{3\\lambda}{2a^3} = 0$, i.e. $a^3 - a - 6\\lambda = 0$.', '$\\tfrac14 - \\tfrac1{4a^2} - \\tfrac{3\\lambda}{2a^3} = 0$、つまり $a^3 - a - 6\\lambda = 0$ を解きます。'],
          sol: [[`Multiply by $4a^3$: $a^3 - a - ${n(6 * lam, 2)} = 0$.`, `$4a^3$ を掛けると $a^3 - a - ${n(6 * lam, 2)} = 0$ です。`], [`Its positive root is $a = ${n(a, 3)}$, giving $E = ${n(gE(a, lam), 4)}$, the best Gaussian bound.`, `その正の根は $a = ${n(a, 3)}$ で、最良のガウス関数の上界 $E = ${n(gE(a, lam), 4)}$ を与えます。`]],
          set: { mode: 0, lam, a: Math.round(a * 100) / 100, b: 0 },
        };
      }
      return {
        q: ['A trial function gives $E = 0.8125$ for a Hamiltonian whose true ground-state energy is unknown. What can be concluded?', '真の基底エネルギーが未知のハミルトニアンで、ある試行関数が $E = 0.8125$ を与えました。何が結論できますか。'],
        a: { type: 'choice', opts: [['$E_0 \\le 0.8125$', '$E_0 \\le 0.8125$'], ['$E_0 \\ge 0.8125$', '$E_0 \\ge 0.8125$'], ['$E_0 = 0.8125$ to within 1%', '$E_0 = 0.8125$ が 1% 以内で成り立つ'], ['the trial function is within 1% of the ground state', '試行関数が基底状態と 1% 以内で一致する']], v: 0 },
        hint: ['Every trial energy is an average of eigenvalues.', 'どの試行エネルギーも固有値の平均です。'],
        sol: [['An average of the eigenvalues cannot be below the smallest, so $E_0 \\le E[\\psi]$.', '固有値の平均は最小値より下にはなりえないので、$E_0 \\le E[\\psi]$ です。'], ['The principle gives only this one-sided bound; how close it is, and how good the wavefunction is, needs other information.', '原理が与えるのはこの片側の上界だけで、どれだけ近いか、波動関数がどれだけ良いかには、別の情報が必要です。']],
        set: { mode: 0, lam: 1, a: 2, b: 0 },
      };
    },
  ];

  /* ---------------- vwkb-quantization ---------------- */
  Q['vwkb-quantization'] = [
    (r) => {
      const form = r.int(0, 1), k = r.int(0, 9);
      if (form === 0) return {
        q: [`By the Bohr–Sommerfeld rule, what phase-space area $\\oint p\\,dx$ does the orbit of level $n = ${k}$ enclose, in units of $\\hbar$? Three decimals.`, `ボーア・ゾンマーフェルトの規則によれば、準位 $n = ${k}$ の軌道が囲む位相空間の面積 $\\oint p\\,dx$ は、$\\hbar$ を単位としていくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: TAU * (k + 0.5), tol: 6e-4 },
        hint: ['$\\oint p\\,dx = 2\\pi\\hbar(n + \\tfrac12)$.', '$\\oint p\\,dx = 2\\pi\\hbar(n + \\tfrac12)$ です。'],
        sol: [[`$2\\pi(${k} + \\tfrac12) = ${n(k + 0.5, 1)}\\times2\\pi$.`, `$2\\pi(${k} + \\tfrac12) = ${n(k + 0.5, 1)}\\times2\\pi$ です。`], [`$\\oint p\\,dx = ${n(TAU * (k + 0.5), 3)}\\,\\hbar$: each level adds one more cell of area $h = 2\\pi\\hbar$.`, `$\\oint p\\,dx = ${n(TAU * (k + 0.5), 3)}\\,\\hbar$ です。準位が 1 つ上がるごとに、面積 $h = 2\\pi\\hbar$ のセルが 1 つ加わります。`]],
        set: { nu: 4, n: k },
      };
      const E = Math.SQRT2 * (k + 0.5);
      return {
        q: [`For $H = \\tfrac12p^2 + x^2$ (an oscillator of frequency $\\sqrt2$), what energy does the WKB rule give for level $n = ${k}$? Four decimals.`, `$H = \\tfrac12p^2 + x^2$（角振動数 $\\sqrt2$ の振動子）について、WKB の規則が準位 $n = ${k}$ に与えるエネルギーはいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: E, tol: 6e-5 },
        hint: ['The orbit is an ellipse of area $2\\pi E/\\omega$.', '軌道は面積 $2\\pi E/\\omega$ の楕円です。'],
        sol: [[`$2\\pi E/\\sqrt2 = 2\\pi(n + \\tfrac12)$, so $E = \\sqrt2(${k} + \\tfrac12)$.`, `$2\\pi E/\\sqrt2 = 2\\pi(n + \\tfrac12)$ なので $E = \\sqrt2(${k} + \\tfrac12)$ です。`], [`$E = ${n(E, 4)}$, which is exact: for the oscillator WKB makes no error at all.`, `$E = ${n(E, 4)}$ で、これは厳密です。振動子では WKB はまったく誤差を生みません。`]],
        set: { nu: 2, n: k },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const k = r.int(0, 9), E = Math.pow((3 * PI * (k + 0.5)) / (4 * Math.SQRT2), 2 / 3);
        return {
          q: [`For the V-shaped well $V = |x|$ ($\\hbar = m = 1$), $\\oint p\\,dx = \\tfrac{8\\sqrt2}{3}E^{3/2}$. What is the WKB energy of level $n = ${k}$? Four decimals.`, `V 字形の井戸 $V = |x|$（$\\hbar = m = 1$）では $\\oint p\\,dx = \\tfrac{8\\sqrt2}{3}E^{3/2}$ です。準位 $n = ${k}$ の WKB エネルギーはいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: E, tol: 6e-5 },
          hint: ['Set the area equal to $2\\pi(n + \\tfrac12)$ and solve for $E$.', '面積を $2\\pi(n + \\tfrac12)$ に等しいとおいて $E$ について解きます。'],
          sol: [[`$E^{3/2} = \\dfrac{3\\cdot2\\pi(n + \\frac12)}{8\\sqrt2} = \\dfrac{3\\pi(${n(k + 0.5, 1)})}{4\\sqrt2} = ${n(Math.pow(E, 1.5), 4)}$.`, `$E^{3/2} = \\dfrac{3\\cdot2\\pi(n + \\frac12)}{8\\sqrt2} = \\dfrac{3\\pi(${n(k + 0.5, 1)})}{4\\sqrt2} = ${n(Math.pow(E, 1.5), 4)}$ です。`], [`$E = ${n(E, 4)}$${k === 0 ? ', about 9.5% above the exact 0.8086' : ''}; the levels grow like $(n + \\tfrac12)^{2/3}$, closer together than the oscillator's.`, `$E = ${n(E, 4)}$ です${k === 0 ? '。厳密な 0.8086 より約 9.5% 高くなっています' : ''}。準位は $(n + \\tfrac12)^{2/3}$ のように増え、振動子より間隔が詰まっています。`]],
          set: { nu: 1, n: k },
        };
      }
      const nu = r.pick([1, 2, 4, 6, 8]), ex = (2 * nu) / (nu + 2), k = r.int(3, 9), ratio = Math.pow((k + 0.5) / 0.5, ex);
      return {
        q: [`In the well $|x|^{${nu}}$ the WKB levels grow like $(n + \\tfrac12)^{2\\nu/(\\nu+2)}$. What is $E_{${k}}/E_0$ according to WKB? Three significant figures.`, `井戸 $|x|^{${nu}}$ では、WKB の準位は $(n + \\tfrac12)^{2\\nu/(\\nu+2)}$ のように増えます。WKB による $E_{${k}}/E_0$ はいくらですか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: ratio, rel: 0.003 },
        hint: [`The exponent is $2\\nu/(\\nu+2) = ${n(ex, 4)}$.`, `指数は $2\\nu/(\\nu+2) = ${n(ex, 4)}$ です。`],
        sol: [[`$E_${k}/E_0 = (${n(k + 0.5, 1)}/0.5)^{${n(ex, 4)}} = ${k * 2 + 1}^{${n(ex, 4)}}$.`, `$E_${k}/E_0 = (${n(k + 0.5, 1)}/0.5)^{${n(ex, 4)}} = ${k * 2 + 1}^{${n(ex, 4)}}$ です。`], [`$E_${k}/E_0 = ${n(ratio, 3)}$. As $\\nu \\to \\infty$ the exponent tends to 2, the square-well law.`, `$E_${k}/E_0 = ${n(ratio, 3)}$ です。$\\nu \\to \\infty$ では指数は 2 に近づき、箱形の井戸の法則になります。`]],
        set: { nu, n: k },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['A particle is in a box $0 < x < 1$ with hard walls ($\\hbar = m = 1$). Each hard wall reflects with a phase of $\\pi$ instead of $\\pi/2$, so $\\oint p\\,dx = 2\\pi(n + 1)$. Write the resulting energy $E_n$ as a function of $n$.', '硬い壁をもつ箱 $0 < x < 1$ の中の粒子（$\\hbar = m = 1$）を考えます。硬い壁は $\\pi/2$ ではなく $\\pi$ の位相で反射するので、$\\oint p\\,dx = 2\\pi(n + 1)$ です。得られるエネルギー $E_n$ を $n$ の関数として書いてください。'],
        a: { type: 'expr', v: '4.934802200544679*(n+1)^2', vars: ['n'], dom: { n: [0, 6] }, lhs: ['$E_n =$', '$E_n =$'] },
        hint: ['In the box $p = \\sqrt{2E}$ is constant and the orbit is a rectangle of area $2\\sqrt{2E}$.', '箱の中では $p = \\sqrt{2E}$ は一定で、軌道は面積 $2\\sqrt{2E}$ の長方形です。'],
        sol: [['$2\\sqrt{2E} = 2\\pi(n + 1)$ gives $E = \\pi^2(n + 1)^2/2$.', '$2\\sqrt{2E} = 2\\pi(n + 1)$ から $E = \\pi^2(n + 1)^2/2$ です。'], ['This is the exact spectrum of the box: with the right phase at each wall, the WKB rule is exact here too.', 'これは箱の厳密なスペクトルです。各壁で正しい位相をとれば、ここでも WKB の規則は厳密になります。']],
        set: { nu: 8, n: 2 },
      };
      if (form === 1) {
        const nu = r.pick([1.5, 3, 4, 5, 6]), k = r.int(0, 6), E = wkbE(nu, k), A = TAU * (k + 0.5);
        return {
          q: [`In the well $V = |x|^{${nu}}$ a classical orbit at energy $E = ${n(E, 4)}$ has turning points at $\\pm E^{1/\\nu}$. Which level $n$ does it belong to by the Bohr–Sommerfeld rule, given that its area is $${n(A, 3)}$?`, `井戸 $V = |x|^{${nu}}$ で、エネルギー $E = ${n(E, 4)}$ の古典軌道の折り返し点は $\\pm E^{1/\\nu}$ にあります。その面積が $${n(A, 3)}$ のとき、ボーア・ゾンマーフェルトの規則ではどの準位 $n$ にあたりますか。`],
          a: { type: 'int', v: k },
          hint: ['Divide the area by $2\\pi$ and subtract $\\tfrac12$.', '面積を $2\\pi$ で割り、$\\tfrac12$ を引きます。'],
          sol: [[`$${n(A, 3)}/2\\pi = ${n(k + 0.5, 3)}$.`, `$${n(A, 3)}/2\\pi = ${n(k + 0.5, 3)}$ です。`], [`$n = ${n(k + 0.5, 1)} - \\tfrac12 = ${k}$: the orbit is the ${k === 0 ? 'ground state' : `level with ${k} node${k > 1 ? 's' : ''}`}.`, `$n = ${n(k + 0.5, 1)} - \\tfrac12 = ${k}$ で、${k === 0 ? '基底状態' : `節が ${k} 個の準位`}の軌道です。`]],
          set: { nu, n: k },
        };
      }
      const nu = r.pick([1, 3, 4, 6, 8]), ex = (2 * nu) / (nu + 2);
      return {
        q: [`For the well $|x|^{${nu}}$, at what power of $(n + \\tfrac12)$ do the WKB energies grow? Give the exponent $2\\nu/(\\nu + 2)$ to four decimals.`, `井戸 $|x|^{${nu}}$ で、WKB のエネルギーは $(n + \\tfrac12)$ の何乗で増えますか。指数 $2\\nu/(\\nu + 2)$ を小数第 4 位まで答えてください。`],
        a: { type: 'num', v: ex, tol: 6e-5 },
        hint: ['The area scales as $E^{(\\nu+2)/2\\nu}$: half from the momentum, $1/\\nu$ from the width.', '面積は $E^{(\\nu+2)/2\\nu}$ のようにふるまいます。運動量から $\\tfrac12$、幅から $1/\\nu$ です。'],
        sol: [[`$\\oint p\\,dx \\propto \\sqrt E\\cdot E^{1/\\nu} = E^{(\\nu+2)/2\\nu}$, set equal to $2\\pi(n + \\tfrac12)$.`, `$\\oint p\\,dx \\propto \\sqrt E\\cdot E^{1/\\nu} = E^{(\\nu+2)/2\\nu}$ を $2\\pi(n + \\tfrac12)$ に等しいとおきます。`], [`$E \\propto (n + \\tfrac12)^{${n(ex, 4)}}$: ${nu < 2 ? 'levels crowd together in a soft well' : nu === 2 ? 'evenly spaced, the oscillator' : 'levels spread apart as the walls stiffen'}.`, `$E \\propto (n + \\tfrac12)^{${n(ex, 4)}}$ です。${nu < 2 ? '柔らかい井戸では準位が詰まります' : nu === 2 ? '等間隔で、振動子です' : '壁が硬くなるほど準位は離れていきます'}。`]],
        set: { nu, n: 5 },
      };
    },
  ];

  /* ---------------- vwkb-double-well ---------------- */
  Q['vwkb-double-well'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const dE = r.pick([0.002, 0.005, 0.01, 0.0135, 0.02, 0.05]), T = TAU / dE;
        return {
          q: [`The two lowest levels of a double well are split by $\\Delta E = ${dE}\\,\\hbar\\omega$. After what time, in units of $1/\\omega$, does a particle started in one well first return to it?`, `二重井戸の最も低い 2 つの準位が $\\Delta E = ${dE}\\,\\hbar\\omega$ だけ分裂しています。一方の井戸から出発した粒子が初めてそこに戻るのは、$1/\\omega$ を単位としてどれだけ後ですか。`],
          a: { type: 'num', v: T, rel: 0.003 },
          hint: ['The relative phase $\\Delta E\\,t/\\hbar$ must advance by $2\\pi$.', '相対位相 $\\Delta E\\,t/\\hbar$ が $2\\pi$ 進む必要があります。'],
          sol: [[`$T = 2\\pi\\hbar/\\Delta E = 2\\pi/${dE}$.`, `$T = 2\\pi\\hbar/\\Delta E = 2\\pi/${dE}$ です。`], [`$T = ${n(T, 0)}$: it spends half of that, $${n(T / 2, 0)}$, reaching the other well.`, `$T = ${n(T, 0)}$ です。その半分の $${n(T / 2, 0)}$ で、もう一方の井戸に到達します。`]],
        };
      }
      const a = r.step(2.6, 4.2, 0.1), V0 = (a * a) / 8;
      return {
        q: [`For $V = (x^2 - a^2)^2/8a^2$ with $a = ${n(a, 1)}$, what is the barrier height $V_0 = V(0)$ in units of $\\hbar\\omega$? Four decimals.`, `$a = ${n(a, 1)}$ の $V = (x^2 - a^2)^2/8a^2$ で、障壁の高さ $V_0 = V(0)$ は $\\hbar\\omega$ を単位としていくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: V0, tol: 6e-5 },
        hint: ['Substitute $x = 0$.', '$x = 0$ を代入します。'],
        sol: [[`$V(0) = a^4/8a^2 = a^2/8 = ${n(a * a, 2)}/8$.`, `$V(0) = a^4/8a^2 = a^2/8 = ${n(a * a, 2)}/8$ です。`], [`$V_0 = ${n(V0, 4)}$, ${V0 > 0.5 ? 'above' : 'below'} the zero-point energy $\\tfrac12$ of each well.`, `$V_0 = ${n(V0, 4)}$ で、各井戸の零点エネルギー $\\tfrac12$ より${V0 > 0.5 ? '高く' : '低く'}なっています。`]],
        set: { a: Math.round(a * 20) / 20 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const S = r.step(2, 9, 0.1), dE = Math.exp(-S) / PI;
        return {
          q: [`The barrier action at the ground-state energy is $S = ${n(S, 1)}$. Estimate the splitting $\\Delta E \\approx (\\hbar\\omega/\\pi)e^{-S}$, in units of $\\hbar\\omega$, to three significant figures.`, `基底エネルギーでの障壁の作用が $S = ${n(S, 1)}$ です。分裂 $\\Delta E \\approx (\\hbar\\omega/\\pi)e^{-S}$ を $\\hbar\\omega$ を単位として、有効数字 3 桁で見積もってください。`],
          a: { type: 'num', v: dE, rel: 0.003 },
          hint: ['Compute $e^{-S}$ first.', 'まず $e^{-S}$ を計算します。'],
          sol: [[`$e^{-${n(S, 1)}} = ${n(Math.exp(-S), 6)}$.`, `$e^{-${n(S, 1)}} = ${n(Math.exp(-S), 6)}$ です。`], [`$\\Delta E \\approx ${n(Math.exp(-S), 6)}/\\pi = ${n(dE, 6)}$: each extra unit of action cuts it by a factor of $e$.`, `$\\Delta E \\approx ${n(Math.exp(-S), 6)}/\\pi = ${n(dE, 6)}$ です。作用が 1 増えるごとに $e$ 分の 1 になります。`]],
        };
      }
      const f = r.pick([23.87, 23.87, 0.8, 5, 12]), T = 1 / (2 * f * 1e9) * 1e12;
      return {
        q: [`A two-well system tunnels with splitting $\\Delta E/h = ${f}$ GHz${f === 23.87 ? ' (the ammonia inversion line)' : ''}. How long does the particle take to cross from one well to the other, in picoseconds?`, `ある 2 井戸系が分裂 $\\Delta E/h = ${f}$ GHz でトンネルします${f === 23.87 ? '（アンモニアの反転線）' : ''}。粒子が一方の井戸から他方へ渡るのにかかる時間は何ピコ秒ですか。`],
        a: { type: 'num', v: T, rel: 0.003, unit: ['ps', 'ps'] },
        hint: ['Crossing takes half a period, $\\pi\\hbar/\\Delta E = 1/(2\\Delta E/h)$.', '渡るのには半周期 $\\pi\\hbar/\\Delta E = 1/(2\\Delta E/h)$ かかります。'],
        sol: [[`$t = 1/(2\\times${f}\\times10^9)$ s.`, `$t = 1/(2\\times${f}\\times10^9)$ s です。`], [`$t = ${n(T, 1)}$ ps${f === 23.87 ? ': the nitrogen atom of an ammonia molecule swings through the plane of the hydrogens and back 23.87 billion times a second' : ''}.`, `$t = ${n(T, 1)}$ ps です${f === 23.87 ? '。アンモニア分子の窒素原子は、毎秒 238.7 億回、水素の平面を通り抜けて往復しています' : ''}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const dE = r.pick([1e-3, 5e-4, 1e-4, 1e-5, 2e-3]), S = -Math.log(PI * dE);
        return {
          q: [`What barrier action $S$ gives a splitting $\\Delta E = ${dE}\\,\\hbar\\omega$ by the WKB estimate $(\\hbar\\omega/\\pi)e^{-S}$? Three decimals.`, `WKB の見積もり $(\\hbar\\omega/\\pi)e^{-S}$ で分裂 $\\Delta E = ${dE}\\,\\hbar\\omega$ を与える障壁の作用 $S$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: S, tol: 6e-4 },
          hint: ['Take logarithms: $S = -\\ln(\\pi\\Delta E/\\hbar\\omega)$.', '対数をとると $S = -\\ln(\\pi\\Delta E/\\hbar\\omega)$ です。'],
          sol: [[`$\\pi\\Delta E = ${n(PI * dE, 7)}$.`, `$\\pi\\Delta E = ${n(PI * dE, 7)}$ です。`], [`$S = ${n(S, 3)}$: the tunnelling rate depends on the barrier only through this one number.`, `$S = ${n(S, 3)}$ です。トンネル率は、障壁にこの一つの数を通してのみ依存します。`]],
        };
      }
      if (form === 1) {
        const dS = r.step(0.5, 6, 0.5), fct = Math.exp(dS);
        return {
          q: [`Raising a barrier increases its action $S$ by $${n(dS, 1)}$. By what factor does the tunnelling period grow? Three significant figures.`, `障壁を高くすると、その作用 $S$ が $${n(dS, 1)}$ 増えます。トンネルの周期は何倍になりますか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: fct, rel: 0.003 },
          hint: ['The period is $2\\pi\\hbar/\\Delta E$ and $\\Delta E \\propto e^{-S}$.', '周期は $2\\pi\\hbar/\\Delta E$ で、$\\Delta E \\propto e^{-S}$ です。'],
          sol: [['The period is proportional to $e^{S}$.', '周期は $e^{S}$ に比例します。'], [`Factor $e^{${n(dS, 1)}} = ${n(fct, 3)}$, which is why tunnelling times range from femtoseconds to the age of the universe.`, `倍率は $e^{${n(dS, 1)}} = ${n(fct, 3)}$ です。トンネルの時間がフェムト秒から宇宙の年齢まで広がるのはそのためです。`]],
        };
      }
      const dE = r.pick([0.01, 0.0135, 0.02, 0.05]);
      return {
        q: [`A particle starts fully in the left well; the splitting is $\\Delta E = ${dE}$ ($\\hbar = 1$). Write the probability $P_R(t)$ of finding it in the right well.`, `粒子は完全に左の井戸から出発し、分裂は $\\Delta E = ${dE}$（$\\hbar = 1$）です。右の井戸に見つかる確率 $P_R(t)$ を書いてください。`],
        a: { type: 'expr', v: `sin(${dE}*t/2)^2`, vars: ['t'], dom: { t: [1, TAU / dE] }, lhs: ['$P_R(t) =$', '$P_R(t) =$'] },
        hint: ['Write the state as $(\\psi_0 + \\psi_1)/\\sqrt2$ and project onto the right-well state $(\\psi_0 - \\psi_1)/\\sqrt2$.', '状態を $(\\psi_0 + \\psi_1)/\\sqrt2$ と書き、右の井戸の状態 $(\\psi_0 - \\psi_1)/\\sqrt2$ に射影します。'],
        sol: [['The amplitude is $\\tfrac12(e^{-iE_0t} - e^{-iE_1t})$, whose modulus squared is $\\tfrac12(1 - \\cos\\Delta E\\,t)$.', '振幅は $\\tfrac12(e^{-iE_0t} - e^{-iE_1t})$ で、その絶対値の 2 乗は $\\tfrac12(1 - \\cos\\Delta E\\,t)$ です。'], [`$P_R(t) = \\sin^2(${dE}\\,t/2)$, reaching 1 at $t = \\pi/${dE} = ${n(PI / dE, 0)}$: a complete, coherent transfer.`, `$P_R(t) = \\sin^2(${dE}\\,t/2)$ で、$t = \\pi/${dE} = ${n(PI / dE, 0)}$ で 1 に達します。完全で、位相のそろった移動です。`]],
        set: { a: 3 },
      };
    },
  ];
})();
