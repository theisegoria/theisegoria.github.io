'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, SH = Math.sqrt(16 * (PI / 4) * (1 - PI / 4)), SM = Math.sqrt(32 / 3 - PI * PI);
  const erfc = (x) => { const z = Math.abs(x), t = 1 / (1 + 0.5 * z), r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? r : 2 - r; };
  const Qn = (x) => { if (x < 5) return 0.5 * erfc(x / Math.SQRT2); let f = x; for (let k = 40; k >= 1; k--) f = x + k / f; return Math.exp(-x * x / 2) / Math.sqrt(2 * PI) / f; };
  const TC = 2 / Math.log(1 + Math.SQRT2);

  /* ---------------- mcm-sqrt-n ---------------- */
  Q['mcm-sqrt-n'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const k = r.pick([4, 9, 16, 25, 100]);
        return {
          q: [`A Monte Carlo estimate uses $N$ samples. By what factor does its standard error shrink if you use $${k}N$ samples instead?`, `モンテカルロ推定が $N$ 個の標本を使っています。代わりに $${k}N$ 個の標本を使うと、標準誤差は何分の 1 になりますか。`],
          a: { type: 'num', v: Math.sqrt(k), rel: 0.005 },
          hint: ['The standard error is $\\sigma/\\sqrt N$.', '標準誤差は $\\sigma/\\sqrt N$ です。'],
          sol: [[`$\\sigma/\\sqrt{${k}N} = (\\sigma/\\sqrt N)/\\sqrt{${k}}$.`, `$\\sigma/\\sqrt{${k}N} = (\\sigma/\\sqrt N)/\\sqrt{${k}}$ です。`], [`It shrinks by $\\sqrt{${k}} = ${n(Math.sqrt(k), 3)}$: ${k} times the work for only ${n(Math.sqrt(k), 3)} times the accuracy.`, `$\\sqrt{${k}} = ${n(Math.sqrt(k), 3)}$ 分の 1 になります。仕事は ${k} 倍なのに、精度は ${n(Math.sqrt(k), 3)} 倍にしかなりません。`]],
        };
      }
      const N = r.pick([100, 400, 1000, 2500, 10000]), hits = Math.round(N * (PI / 4 + r.real(-0.02, 0.02, 3))), est = (4 * hits) / N;
      return {
        q: [`Out of $${N}$ points thrown uniformly into the unit square, $${hits}$ land inside the quarter circle $x^2 + y^2 \\le 1$. What is the hit-or-miss estimate of $\\pi$?`, `単位正方形に一様に投げた $${N}$ 個の点のうち、$${hits}$ 個が 4 分の 1 円 $x^2 + y^2 \\le 1$ の内側に入りました。当たり外れ法による $\\pi$ の推定値はいくらですか。`],
        a: { type: 'num', v: est, tol: 0.0005 },
        hint: ['The quarter circle covers $\\pi/4$ of the square.', '4 分の 1 円は正方形の $\\pi/4$ を占めます。'],
        sol: [[`The hit fraction is $${hits}/${N} = ${n(hits / N, 4)}$, an estimate of $\\pi/4$.`, `当たりの割合は $${hits}/${N} = ${n(hits / N, 4)}$ で、$\\pi/4$ の推定値です。`], [`$\\hat\\pi = 4 \\times ${n(hits / N, 4)} = ${n(est, 4)}$, off by $${n(est - PI, 4)}$, compared with a standard error of $${n(SH / Math.sqrt(N), 4)}$.`, `$\\hat\\pi = 4 \\times ${n(hits / N, 4)} = ${n(est, 4)}$ で、ずれは $${n(est - PI, 4)}$ です。標準誤差 $${n(SH / Math.sqrt(N), 4)}$ と比べてください。`]],
        set: { method: 0, logN: Math.round(Math.log10(N) * 10) / 10 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const meth = r.int(0, 1), N = r.pick([1e3, 1e4, 1e5, 1e6]), sg = meth === 0 ? SH : SM;
        return {
          q: [`The ${meth === 0 ? 'hit-or-miss' : 'sample-mean'} estimator of $\\pi$ has per-sample standard deviation $\\sigma = ${n(sg, 3)}$. What is its standard error after $N = ${sig(N, 1)}$ samples? Four significant figures.`, `${meth === 0 ? '当たり外れ法' : '標本平均法'}による $\\pi$ の推定量は、1 標本あたりの標準偏差が $\\sigma = ${n(sg, 3)}$ です。$N = ${sig(N, 1)}$ 個の標本の後の標準誤差はいくらですか。有効数字 4 桁で答えてください。`],
          a: { type: 'num', v: sg / Math.sqrt(N), rel: 0.003 },
          hint: ['Divide by the square root of the number of samples.', '標本数の平方根で割ります。'],
          sol: [[`$\\sqrt N = ${n(Math.sqrt(N), 2)}$.`, `$\\sqrt N = ${n(Math.sqrt(N), 2)}$ です。`], [`$\\sigma/\\sqrt N = ${sig(sg / Math.sqrt(N), 4)}$: about 95% of runs land within twice this of $\\pi$.`, `$\\sigma/\\sqrt N = ${sig(sg / Math.sqrt(N), 4)}$ です。試行のおよそ 95% は、$\\pi$ からこの 2 倍以内に入ります。`]],
          set: { method: meth, logN: Math.log10(N) },
        };
      }
      const eps = r.pick([0.01, 0.005, 0.002, 0.001]), meth = r.int(0, 1), sg = meth === 0 ? SH : SM, N = (sg / eps) ** 2;
      return {
        q: [`How many samples does the ${meth === 0 ? 'hit-or-miss' : 'sample-mean'} estimator of $\\pi$ ($\\sigma = ${n(sg, 4)}$) need for a standard error of $${eps}$?`, `${meth === 0 ? '当たり外れ法' : '標本平均法'}による $\\pi$ の推定量（$\\sigma = ${n(sg, 4)}$）で標準誤差を $${eps}$ にするには、標本はいくつ必要ですか。`],
        a: { type: 'num', v: N, rel: 0.01 },
        hint: ['Solve $\\sigma/\\sqrt N = \\varepsilon$ for $N$.', '$\\sigma/\\sqrt N = \\varepsilon$ を $N$ について解きます。'],
        sol: [[`$N = (\\sigma/\\varepsilon)^2 = (${n(sg, 4)}/${eps})^2$.`, `$N = (\\sigma/\\varepsilon)^2 = (${n(sg, 4)}/${eps})^2$ です。`], [`$N \\approx ${n(N, 0)}$; halving the error would need four times as many.`, `$N \\approx ${n(N, 0)}$ です。誤差を半分にするには、その 4 倍が必要です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['The hit-or-miss estimator of $\\pi$ averages $4\\cdot\\mathbf 1[\\text{hit}]$, where a hit has probability $p$. Write the per-sample variance of $4\\cdot\\mathbf 1[\\text{hit}]$ in terms of $p$.', '当たり外れ法では、確率 $p$ の当たりを数えて $4\\cdot\\mathbf 1[\\text{当たり}]$ を平均します。$4\\cdot\\mathbf 1[\\text{当たり}]$ の 1 標本あたりの分散を $p$ で書いてください。'],
        a: { type: 'expr', v: '16*p*(1-p)', vars: ['p'], dom: { p: [0.05, 0.95] }, lhs: ['$\\mathrm{Var} =$', '$\\mathrm{Var} =$'] },
        hint: ['An indicator is a Bernoulli variable.', '指示関数はベルヌーイ変数です。'],
        sol: [['$\\mathbf 1[\\text{hit}]$ is Bernoulli with variance $p(1 - p)$.', '$\\mathbf 1[\\text{当たり}]$ は分散 $p(1 - p)$ のベルヌーイ変数です。'], ['Multiplying by 4 multiplies the variance by 16: $16p(1 - p)$, which at $p = \\pi/4$ is $2.697$, $\\sigma = 1.642$.', '4 倍すると分散は 16 倍になり、$16p(1 - p)$ です。$p = \\pi/4$ では $2.697$、$\\sigma = 1.642$ です。']],
        set: { method: 0 },
      };
      if (form === 1) {
        const d = r.pick([4, 6, 10, 20]), h = r.pick([0.1, 0.05]), Ng = Math.pow(1 / h, d), Nmc = Math.pow(h * h, -2);
        return {
          q: [`A midpoint grid with spacing $h = ${h}$ has error about $h^2$. In $d = ${d}$ dimensions it needs $h^{-d}$ points. How many Monte Carlo samples (error $1/\\sqrt N$, taking $\\sigma = 1$) give the same error $h^2$?`, `間隔 $h = ${h}$ の中点格子の誤差はおよそ $h^2$ で、$d = ${d}$ 次元では $h^{-d}$ 個の点が必要です。モンテカルロ法（誤差 $1/\\sqrt N$、$\\sigma = 1$ とする）で同じ誤差 $h^2$ を得るには、標本はいくつ必要ですか。`],
          a: { type: 'num', v: Nmc, rel: 0.005 },
          hint: ['Set $1/\\sqrt N = h^2$.', '$1/\\sqrt N = h^2$ とおきます。'],
          sol: [[`$N = h^{-4} = ${sig(Nmc, 3)}$, in any dimension.`, `どの次元でも $N = h^{-4} = ${sig(Nmc, 3)}$ です。`], [`The grid needs $${h}^{-${d}} = ${sig(Ng, 3)}$ points, so ${Ng > Nmc ? 'Monte Carlo wins by a factor of ' + sig(Ng / Nmc, 2) : 'the grid is still cheaper here'}.`, `格子は $${h}^{-${d}} = ${sig(Ng, 3)}$ 個の点が必要なので、${Ng > Nmc ? 'モンテカルロ法が ' + sig(Ng / Nmc, 2) + ' 倍有利です' : 'ここではまだ格子の方が安上がりです'}。`]],
        };
      }
      const N1 = r.pick([1000, 4000, 10000]), z = r.pick([2.5, 3, 3.5, 4]), err = (z * SH) / Math.sqrt(N1);
      return {
        q: [`A hit-or-miss run with $N = ${N1}$ points ($\\sigma = 1.642$) is off from $\\pi$ by $${n(err, 4)}$. How many standard errors is that?`, `$N = ${N1}$ 点の当たり外れ法の試行（$\\sigma = 1.642$）が、$\\pi$ から $${n(err, 4)}$ ずれました。これは標準誤差の何倍ですか。`],
        a: { type: 'num', v: z, tol: 0.03 },
        hint: ['Divide the error by $\\sigma/\\sqrt N$.', '誤差を $\\sigma/\\sqrt N$ で割ります。'],
        sol: [[`The standard error is $1.642/\\sqrt{${N1}} = ${n(SH / Math.sqrt(N1), 4)}$.`, `標準誤差は $1.642/\\sqrt{${N1}} = ${n(SH / Math.sqrt(N1), 4)}$ です。`], [`$${n(err, 4)}/${n(SH / Math.sqrt(N1), 4)} = ${n(z, 2)}$ standard errors; a deviation that large happens with probability about $${n(2 * Qn(z), 4)}$, so ${z >= 3.5 ? 'it suggests a bug or a bad generator' : 'it is unusual but not alarming'}.`, `標準誤差の $${n(err, 4)}/${n(SH / Math.sqrt(N1), 4)} = ${n(z, 2)}$ 倍です。これほど大きなずれが起こる確率は約 $${n(2 * Qn(z), 4)}$ なので、${z >= 3.5 ? 'バグか悪い乱数生成器を疑うべきです' : '珍しいものの、心配するほどではありません'}。`]],
        set: { method: 0 },
      };
    },
  ];

  /* ---------------- mcm-ising-autocorr ---------------- */
  const onsager = (T) => (T >= TC ? 0 : Math.pow(1 - Math.pow(Math.sinh(2 / T), -4), 1 / 8));
  Q['mcm-ising-autocorr'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const N = r.pick([1000, 2000, 5000, 10000]), tau = r.pick([0.5, 2, 5, 12.5, 25, 50, 100]), ne = N / (2 * tau);
        return {
          q: [`A Markov chain run of $N = ${N}$ sweeps has integrated autocorrelation time $\\tau = ${tau}$ sweeps. About how many independent samples does it contain?`, `$N = ${N}$ スイープのマルコフ連鎖の試行で、積分自己相関時間が $\\tau = ${tau}$ スイープです。独立な標本はおよそいくつ含まれますか。`],
          a: { type: 'num', v: ne, rel: 0.005 },
          hint: ['Independent samples are about $2\\tau$ sweeps apart.', '独立な標本は約 $2\\tau$ スイープずつ離れています。'],
          sol: [[`$N/(2\\tau) = ${N}/${n(2 * tau, 1)}$.`, `$N/(2\\tau) = ${N}/${n(2 * tau, 1)}$ です。`], [`About $${n(ne, 1)}$ independent samples${tau === 0.5 ? ': every sweep is independent' : ''}.`, `独立な標本はおよそ $${n(ne, 1)}$ 個です${tau === 0.5 ? '。すべてのスイープが独立です' : ''}。`]],
        };
      }
      const T = r.step(1.5, 3.5, 0.1), dE = r.pick([4, 8]), pa = Math.exp(-dE / T);
      return {
        q: [`At temperature $T = ${n(T, 1)}$ (with $J = k = 1$), Metropolis proposes a flip that raises the energy by $\\Delta E = ${dE}$. With what probability is it accepted?`, `温度 $T = ${n(T, 1)}$（$J = k = 1$）で、メトロポリス法がエネルギーを $\\Delta E = ${dE}$ 上げる反転を提案します。受け入れられる確率はいくらですか。`],
        a: { type: 'num', v: pa, rel: 0.005 },
        hint: ['Accept with probability $\\min(1, e^{-\\Delta E/T})$.', '確率 $\\min(1, e^{-\\Delta E/T})$ で受け入れます。'],
        sol: [[`$e^{-${dE}/${n(T, 1)}} = e^{-${n(dE / T, 4)}}$.`, `$e^{-${dE}/${n(T, 1)}} = e^{-${n(dE / T, 4)}}$ です。`], [`$${n(pa, 4)}$: flips that lower the energy are always accepted, and this one ${pa > 0.1 ? 'often' : 'rarely'} is.`, `$${n(pa, 4)}$ です。エネルギーを下げる反転は常に受け入れられ、この反転は${pa > 0.1 ? 'しばしば' : 'まれにしか'}受け入れられません。`]],
        set: { T: Math.round(T * 100) / 100, algo: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const s = r.pick([0.05, 0.1, 0.2]), N = r.pick([2000, 5000, 10000]), tau = r.pick([3, 8, 20, 50]), e = s * Math.sqrt((2 * tau) / N);
        return {
          q: [`A series of $N = ${N}$ sweeps of $|m|$ has standard deviation $\\sigma = ${s}$ and $\\tau = ${tau}$ sweeps. What is the true standard error of its mean? Four decimals.`, `$|m|$ の $N = ${N}$ スイープの系列が、標準偏差 $\\sigma = ${s}$、$\\tau = ${tau}$ スイープをもちます。その平均の真の標準誤差はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: e, tol: 0.00006 },
          hint: ['Use $\\sigma\\sqrt{2\\tau/N}$, not $\\sigma/\\sqrt N$.', '$\\sigma/\\sqrt N$ ではなく $\\sigma\\sqrt{2\\tau/N}$ を使います。'],
          sol: [[`$\\sigma\\sqrt{2\\tau/N} = ${s}\\sqrt{${2 * tau}/${N}}$.`, `$\\sigma\\sqrt{2\\tau/N} = ${s}\\sqrt{${2 * tau}/${N}}$ です。`], [`$= ${n(e, 4)}$, which is $${n(Math.sqrt(2 * tau), 2)}$ times the naive $${n(s / Math.sqrt(N), 4)}$.`, `$= ${n(e, 4)}$ で、素朴な値 $${n(s / Math.sqrt(N), 4)}$ の $${n(Math.sqrt(2 * tau), 2)}$ 倍です。`]],
        };
      }
      const T = r.step(1.6, 2.2, 0.05), m = onsager(T);
      return {
        q: [`What is Onsager's spontaneous magnetization $m = \\bigl(1 - \\sinh^{-4}(2/T)\\bigr)^{1/8}$ of the 2D Ising model at $T = ${n(T, 2)}$? Three decimals.`, `2 次元イジング模型の、$T = ${n(T, 2)}$ でのオンサーガーの自発磁化 $m = \\bigl(1 - \\sinh^{-4}(2/T)\\bigr)^{1/8}$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: m, tol: 0.0006 },
        hint: ['Compute $\\sinh(2/T)$ first.', '先に $\\sinh(2/T)$ を計算します。'],
        sol: [[`$\\sinh(2/${n(T, 2)}) = ${n(Math.sinh(2 / T), 4)}$, whose fourth power is $${n(Math.sinh(2 / T) ** 4, 4)}$.`, `$\\sinh(2/${n(T, 2)}) = ${n(Math.sinh(2 / T), 4)}$ で、その 4 乗は $${n(Math.sinh(2 / T) ** 4, 4)}$ です。`], [`$m = (1 - 1/${n(Math.sinh(2 / T) ** 4, 4)})^{1/8} = ${n(m, 3)}$; the simulated $|m|$ should settle near this value.`, `$m = (1 - 1/${n(Math.sinh(2 / T) ** 4, 4)})^{1/8} = ${n(m, 3)}$ です。シミュレーションの $|m|$ はこの値の近くに落ち着くはずです。`]],
        set: { T: Math.round(T * 100) / 100 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const L1 = r.pick([8, 16]), k = r.pick([2, 4]), t1 = r.pick([5, 10, 20]), t2 = t1 * Math.pow(k, 2.17);
        return {
          q: [`At $T_c$, Metropolis has $\\tau = ${t1}$ sweeps on an $${L1}\\times${L1}$ lattice. With $\\tau \\propto L^{z}$, $z = 2.17$, what is $\\tau$ on a $${L1 * k}\\times${L1 * k}$ lattice?`, `$T_c$ で、メトロポリス法は $${L1}\\times${L1}$ 格子で $\\tau = ${t1}$ スイープです。$\\tau \\propto L^{z}$、$z = 2.17$ とすると、$${L1 * k}\\times${L1 * k}$ 格子での $\\tau$ はいくらですか。`],
          a: { type: 'num', v: t2, rel: 0.01, unit: ['sweeps', 'スイープ'] },
          hint: ['Multiply by $(L_2/L_1)^{z}$.', '$(L_2/L_1)^{z}$ を掛けます。'],
          sol: [[`$(${k})^{2.17} = ${n(Math.pow(k, 2.17), 3)}$.`, `$(${k})^{2.17} = ${n(Math.pow(k, 2.17), 3)}$ です。`], [`$\\tau \\approx ${n(t2, 0)}$ sweeps, and each sweep also costs $${k * k}$ times more: the total cost grows as $L^{4.17}$. This is why cluster algorithms matter.`, `$\\tau \\approx ${n(t2, 0)}$ スイープで、しかも 1 スイープの手間も $${k * k}$ 倍になるので、全体の手間は $L^{4.17}$ で増えます。クラスター法が重要なのはこのためです。`]],
        };
      }
      if (form === 1) return {
        q: ['In the Wolff algorithm a neighbor with the same spin joins the cluster with probability $P_{\\rm add}$. Write $P_{\\rm add}$ as a function of $b = J/kT$.', 'ウォルフ法では、同じ向きの隣のスピンが確率 $P_{\\rm add}$ でクラスターに加わります。$P_{\\rm add}$ を $b = J/kT$ の関数で書いてください。'],
        a: { type: 'expr', v: '1-exp(-2*b)', vars: ['b'], dom: { b: [0.2, 1.2] }, lhs: ['$P_{\\rm add} =$', '$P_{\\rm add} =$'] },
        hint: ['Flipping the cluster changes the energy only through the bonds on its boundary; each unflipped aligned bond across it costs $2J$.', 'クラスターを反転させたときのエネルギー変化は境界のボンドだけで決まり、境界を横切る、加えなかったそろったボンドは 1 本あたり $2J$ かかります。'],
        sol: [['Detailed balance requires the ratio of the probabilities of not adding the boundary bonds, $(1 - P_{\\rm add})^{n - m}$, to equal the Boltzmann factor $e^{-2b(n - m)}$.', '詳細つり合いのためには、境界のボンドを加えない確率の比 $(1 - P_{\\rm add})^{n - m}$ が、ボルツマン因子 $e^{-2b(n - m)}$ に等しくなる必要があります。'], ['So $1 - P_{\\rm add} = e^{-2b}$ and $P_{\\rm add} = 1 - e^{-2b}$; with this choice every cluster flip is accepted.', 'よって $1 - P_{\\rm add} = e^{-2b}$、$P_{\\rm add} = 1 - e^{-2b}$ です。この選び方では、クラスターの反転はすべて受け入れられます。']],
        set: { algo: 1 },
      };
      const rho = r.pick([0.5, 0.8, 0.9, 0.95, 0.98]), tau = (1 + rho) / (2 * (1 - rho));
      return {
        q: [`A chain's autocorrelation is exactly $C(t) = ${rho}^{t}$. What is its integrated autocorrelation time $\\tau = \\tfrac12 + \\sum_{t \\ge 1} C(t)$?`, `ある連鎖の自己相関がちょうど $C(t) = ${rho}^{t}$ です。積分自己相関時間 $\\tau = \\tfrac12 + \\sum_{t \\ge 1} C(t)$ はいくらですか。`],
        a: { type: 'num', v: tau, rel: 0.005, unit: ['steps', 'ステップ'] },
        hint: ['Sum the geometric series.', '等比級数を足します。'],
        sol: [[`$\\sum_{t \\ge 1} ${rho}^{t} = ${rho}/(1 - ${rho}) = ${n(rho / (1 - rho), 3)}$.`, `$\\sum_{t \\ge 1} ${rho}^{t} = ${rho}/(1 - ${rho}) = ${n(rho / (1 - rho), 3)}$ です。`], [`$\\tau = ${n(tau, 3)}$, close to the exponential time $-1/\\ln ${rho} = ${n(-1 / Math.log(rho), 3)}$ when correlations are long.`, `$\\tau = ${n(tau, 3)}$ で、相関が長いときは指数的な時間 $-1/\\ln ${rho} = ${n(-1 / Math.log(rho), 3)}$ に近くなります。`]],
      };
    },
  ];

  /* ---------------- mcm-importance ---------------- */
  Q['mcm-importance'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const mu = r.step(1, 5, 0.5), x = mu + r.step(-1, 1.5, 0.5), w = Math.exp(-mu * x + (mu * mu) / 2);
        return {
          q: [`With target $N(0,1)$ and proposal $N(${n(mu, 1)},1)$, what is the weight $w = \\varphi(x)/\\varphi(x - \\mu)$ of a draw at $x = ${n(x, 1)}$?`, `目標 $N(0,1)$、提案分布 $N(${n(mu, 1)},1)$ のとき、$x = ${n(x, 1)}$ での抽出の重み $w = \\varphi(x)/\\varphi(x - \\mu)$ はいくらですか。`],
          a: { type: 'num', v: w, rel: 0.005 },
          hint: ['The ratio of the two Gaussians is $e^{-\\mu x + \\mu^2/2}$.', '2 つのガウス関数の比は $e^{-\\mu x + \\mu^2/2}$ です。'],
          sol: [[`$-\\mu x + \\mu^2/2 = ${n(-mu * x + (mu * mu) / 2, 3)}$.`, `$-\\mu x + \\mu^2/2 = ${n(-mu * x + (mu * mu) / 2, 3)}$ です。`], [`$w = ${sig(w, 4)}$: draws in the tail are worth much less than one target sample each, which is how the estimator corrects for oversampling there.`, `$w = ${sig(w, 4)}$ です。裾の抽出は、目標分布の標本 1 個分よりずっと小さな価値しかもたず、こうして推定量はそこでの過剰な抽出を補正します。`]],
          set: { mu: mu },
        };
      }
      const a = r.pick([2, 2.5, 3, 3.5, 4]), N = r.pick([1000, 10000, 100000]), p = Qn(a);
      return {
        q: [`Plain sampling draws $N = ${N}$ standard normals to estimate $p = P(X > ${a}) = ${sig(p, 4)}$. How many draws are expected to land beyond $${a}$?`, `そのままの抽出で、$p = P(X > ${a}) = ${sig(p, 4)}$ を推定するために $N = ${N}$ 個の標準正規乱数を引きます。$${a}$ を超えると期待される抽出はいくつですか。`],
        a: { type: 'num', v: N * p, rel: 0.005 },
        hint: ['Each draw is a hit with probability $p$.', '各抽出は確率 $p$ で当たりになります。'],
        sol: [[`$Np = ${N}\\times${sig(p, 4)}$.`, `$Np = ${N}\\times${sig(p, 4)}$ です。`], [`$= ${n(N * p, 2)}$${N * p < 5 ? ': too few to estimate anything' : ''}.`, `$= ${n(N * p, 2)}$ です${N * p < 5 ? '。これでは少なすぎて何も推定できません' : ''}。`]],
        set: { a, mu: 0, logN: Math.log10(N) },
      };
    },
    (r) => {
      const form = r.int(0, 1), a = r.pick([2, 3, 4, 5]), p = Qn(a);
      if (form === 0) {
        const rel = Math.sqrt((1 - p) / p), Nn = (rel / 0.01) ** 2;
        return {
          q: [`Plain sampling estimates $p = P(X > ${a}) = ${sig(p, 4)}$ by the hit fraction. How many draws give a relative standard error of 1%?`, `そのままの抽出で、当たりの割合から $p = P(X > ${a}) = ${sig(p, 4)}$ を推定します。相対標準誤差を 1% にするには何回の抽出が必要ですか。`],
          a: { type: 'num', v: Nn, rel: 0.01 },
          hint: ['The relative error is $\\sqrt{(1 - p)/(pN)}$.', '相対誤差は $\\sqrt{(1 - p)/(pN)}$ です。'],
          sol: [[`$\\sqrt{(1 - p)/p} = ${n(rel, 2)}$ per draw.`, `1 回あたり $\\sqrt{(1 - p)/p} = ${n(rel, 2)}$ です。`], [`$N = (${n(rel, 2)}/0.01)^2 = ${sig(Nn, 3)}$ draws, about $100^2/p$.`, `$N = (${n(rel, 2)}/0.01)^2 = ${sig(Nn, 3)}$ 回で、ほぼ $100^2/p$ です。`]],
          set: { a, mu: 0 },
        };
      }
      const mu = a, q2 = Qn(a + mu), v = Math.exp(mu * mu) * q2 - p * p, rel = Math.sqrt(v) / p;
      return {
        q: [`For $p = Q(${a}) = ${sig(p, 4)}$ with proposal $N(${a},1)$, the per-draw variance is $e^{\\mu^2}Q(a + \\mu) - p^2$ with $Q(${2 * a}) = ${sig(q2, 4)}$. What is the relative error per draw, $\\sqrt{\\mathrm{Var}}/p$?`, `$p = Q(${a}) = ${sig(p, 4)}$ を提案分布 $N(${a},1)$ で推定するとき、1 回あたりの分散は $e^{\\mu^2}Q(a + \\mu) - p^2$ で、$Q(${2 * a}) = ${sig(q2, 4)}$ です。1 回あたりの相対誤差 $\\sqrt{\\mathrm{Var}}/p$ はいくらですか。`],
        a: { type: 'num', v: rel, rel: 0.01 },
        hint: [`$e^{\\mu^2} = e^{${a * a}}$.`, `$e^{\\mu^2} = e^{${a * a}}$ です。`],
        sol: [[`$e^{${a * a}}\\times${sig(q2, 4)} = ${sig(Math.exp(mu * mu) * q2, 4)}$ and $p^2 = ${sig(p * p, 4)}$.`, `$e^{${a * a}}\\times${sig(q2, 4)} = ${sig(Math.exp(mu * mu) * q2, 4)}$、$p^2 = ${sig(p * p, 4)}$ です。`], [`$\\sqrt{\\mathrm{Var}}/p = ${n(rel, 3)}$, against $${n(Math.sqrt((1 - p) / p), 1)}$ for plain sampling.`, `$\\sqrt{\\mathrm{Var}}/p = ${n(rel, 3)}$ で、そのままの抽出では $${n(Math.sqrt((1 - p) / p), 1)}$ です。`]],
        set: { a, mu: Math.min(7, a) },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const mu = r.pick([1, 2, 3, 4]);
        return {
          q: [`Target $N(0,1)$, proposal $N(${mu},1)$. Write the weight $w(x) = \\varphi(x)/\\varphi(x - ${mu})$ as a function of $x$.`, `目標 $N(0,1)$、提案分布 $N(${mu},1)$ です。重み $w(x) = \\varphi(x)/\\varphi(x - ${mu})$ を $x$ の関数で書いてください。`],
          a: { type: 'expr', v: `exp(-${mu}*x+${(mu * mu) / 2})`, vars: ['x'], dom: { x: [0.5, 5] }, lhs: ['$w(x) =$', '$w(x) =$'] },
          hint: ['Subtract the exponents $-x^2/2$ and $-(x - \\mu)^2/2$.', '指数 $-x^2/2$ と $-(x - \\mu)^2/2$ の差をとります。'],
          sol: [[`$-\\tfrac{x^2}{2} + \\tfrac{(x - ${mu})^2}{2} = -${mu}x + ${n((mu * mu) / 2, 1)}$.`, `$-\\tfrac{x^2}{2} + \\tfrac{(x - ${mu})^2}{2} = -${mu}x + ${n((mu * mu) / 2, 1)}$ です。`], [`$w(x) = e^{-${mu}x + ${n((mu * mu) / 2, 1)}}$, an exponential tilt: large where the target dominates, small far out where the proposal does.`, `$w(x) = e^{-${mu}x + ${n((mu * mu) / 2, 1)}}$ で、指数的傾斜です。目標が優勢なところで大きく、提案分布が優勢な遠方で小さくなります。`]],
          set: { mu },
        };
      }
      const s2 = r.pick([0.25, 0.4, 0.5, 0.75, 2, 4]), fin = s2 > 0.5;
      return {
        q: [`To estimate $E[f(X)]$ for $X \\sim N(0,1)$ with bounded $f$ you sample from $N(0, ${s2})$ and weight by $\\varphi(x)/q(x)$. Is the variance of the weights finite?`, `有界な $f$ について $X \\sim N(0,1)$ の $E[f(X)]$ を推定するために、$N(0, ${s2})$ から抽出して $\\varphi(x)/q(x)$ で重み付けします。重みの分散は有限ですか。`],
        a: { type: 'choice', opts: [[fin ? 'Yes: the proposal variance exceeds 1/2' : 'No: the proposal is narrower than the target allows', fin ? 'はい。提案分布の分散が 1/2 を超えています' : 'いいえ。提案分布が許されるより狭すぎます'], [fin ? 'No: the proposal variance must equal 1' : 'Yes: any normal proposal has finite variance', fin ? 'いいえ。提案分布の分散は 1 でなければなりません' : 'はい。正規分布の提案ならどれも分散は有限です'], ['Only if the proposal mean is shifted', '提案分布の平均をずらした場合だけ']], v: 0 },
        hint: ['$E_q[w^2] = \\int \\varphi^2/q\\,dx$; check whether the integrand decays.', '$E_q[w^2] = \\int \\varphi^2/q\\,dx$ です。被積分関数が減衰するか調べます。'],
        sol: [[`$\\varphi^2/q \\propto e^{-x^2 + x^2/(2\\cdot${s2})}$, which decays only if $1/(2\\cdot${s2}) < 1$, i.e. $\\sigma_q^2 > 1/2$.`, `$\\varphi^2/q \\propto e^{-x^2 + x^2/(2\\cdot${s2})}$ で、これが減衰するのは $1/(2\\cdot${s2}) < 1$、つまり $\\sigma_q^2 > 1/2$ のときだけです。`], [fin ? `Here $${s2} > 1/2$, so it is finite; proposals with heavier tails than the target are safe.` : `Here $${s2} \\le 1/2$, so it is infinite: the rare draws far out carry enormous weights, and the estimate can look stable for a long time before jumping.`, fin ? `ここでは $${s2} > 1/2$ なので有限です。目標より裾の重い提案分布は安全です。` : `ここでは $${s2} \\le 1/2$ なので無限大です。遠方のまれな抽出が巨大な重みをもち、推定値は長い間安定に見えてから急に跳ぶことがあります。`]],
      };
    },
  ];
})();
