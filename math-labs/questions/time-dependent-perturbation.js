'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, TAU = 2 * PI;
  const RY = 13.605693122994 / (1 + 1 / 1836.15267343), HC = 1239.84198;   // eV, eV nm
  const lam = (a, b) => HC / (RY * (1 / (b * b) - 1 / (a * a)));
  const LL = 'spdfg', st = (nn, l) => `${nn}${LL[l]}`;

  /* ---------------- 1. Rabi oscillations ---------------- */
  Q['tdp-rabi'] = [
    (r) => {
      const form = r.int(0, 1), f = r.step(0.2, 2, 0.05);
      if (form === 0) return {
        q: [`A two-level atom is driven on resonance with Rabi frequency $\\Omega/2\\pi = ${n(f, 2)}$ MHz. How long is a $\\pi$-pulse, in $\\mu$s?`, `二準位原子を共鳴でラビ振動数 $\\Omega/2\\pi = ${n(f, 2)}$ MHz で駆動します。$\\pi$ パルスの長さは何 $\\mu$s ですか。`],
        a: { type: 'num', v: 1 / (2 * f), rel: 0.005, unit: ['μs', 'μs'] },
        hint: ['A $\\pi$-pulse turns the Bloch vector by $\\pi$ about an equatorial axis: $\\Omega t = \\pi$.', '$\\pi$ パルスはブロッホベクトルを赤道上の軸のまわりに $\\pi$ だけ回します。$\\Omega t = \\pi$ です。'],
        sol: [[`$\\Omega = 2\\pi \\times ${n(f, 2)}\\ \\mathrm{rad/\\mu s}$.`, `$\\Omega = 2\\pi \\times ${n(f, 2)}\\ \\mathrm{rad/\\mu s}$ です。`], [`$t_\\pi = \\pi/\\Omega = 1/(2 \\times ${n(f, 2)}) = ${n(1 / (2 * f), 4)}\\ \\mu$s, after which the atom is fully in $|e\\rangle$.`, `$t_\\pi = \\pi/\\Omega = 1/(2 \\times ${n(f, 2)}) = ${n(1 / (2 * f), 4)}\\ \\mu$s で、そのあと原子は完全に $|e\\rangle$ にあります。`]],
        set: { om: f, det: 0, t: Math.min(4, Math.round(100 / (2 * f)) / 100) },
      };
      const d = r.step(-3, 3, 0.05) || 0.5, pm = (f * f) / (f * f + d * d);
      return {
        q: [`With $\\Omega/2\\pi = ${n(f, 2)}$ MHz and detuning $\\Delta/2\\pi = ${n(d, 2)}$ MHz, what is the largest excited-state probability the drive can reach?`, `$\\Omega/2\\pi = ${n(f, 2)}$ MHz、離調 $\\Delta/2\\pi = ${n(d, 2)}$ MHz のとき、駆動で到達できる励起状態の確率の最大値はいくらですか。`],
        a: { type: 'num', v: pm, tol: 0.001 },
        hint: ['The Bloch vector circles the axis $(\\Omega, 0, -\\Delta)$.', 'ブロッホベクトルは軸 $(\\Omega, 0, -\\Delta)$ のまわりを回ります。'],
        sol: [[`$P_{\\max} = \\Omega^2/(\\Omega^2 + \\Delta^2) = ${n(f * f, 4)}/(${n(f * f, 4)} + ${n(d * d, 4)})$; the factors $2\\pi$ cancel.`, `$P_{\\max} = \\Omega^2/(\\Omega^2 + \\Delta^2) = ${n(f * f, 4)}/(${n(f * f, 4)} + ${n(d * d, 4)})$ で、$2\\pi$ は約分されます。`], [`$P_{\\max} = ${n(pm, 4)}$: the farther from resonance, the more the axis tilts toward the pole and the smaller the swing.`, `$P_{\\max} = ${n(pm, 4)}$ です。共鳴から遠いほど軸が極へ傾き、振れが小さくなります。`]],
        set: { om: f, det: d },
      };
    },
    (r) => {
      const f = r.step(0.4, 1.6, 0.05), d = r.step(-1.5, 1.5, 0.05), t = r.step(0.1, 2, 0.01), W = Math.hypot(f, d), p = ((f * f) / (W * W)) * Math.sin(PI * W * t) ** 2;
      return {
        q: [`$\\Omega/2\\pi = ${n(f, 2)}$ MHz, $\\Delta/2\\pi = ${n(d, 2)}$ MHz, starting in $|g\\rangle$. What is $P_e$ after a pulse of $${n(t, 2)}\\ \\mu$s? Three decimals.`, `$\\Omega/2\\pi = ${n(f, 2)}$ MHz、$\\Delta/2\\pi = ${n(d, 2)}$ MHz で、$|g\\rangle$ から出発します。$${n(t, 2)}\\ \\mu$s のパルスのあとの $P_e$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: p, tol: 0.0015 },
        hint: ['Use $P_e = \\frac{\\Omega^2}{\\Omega^2+\\Delta^2}\\sin^2(\\tfrac12\\sqrt{\\Omega^2+\\Delta^2}\\,t)$ with angular frequencies.', '角振動数で $P_e = \\frac{\\Omega^2}{\\Omega^2+\\Delta^2}\\sin^2(\\tfrac12\\sqrt{\\Omega^2+\\Delta^2}\\,t)$ を使います。'],
        sol: [[`Generalized Rabi frequency $\\sqrt{${n(f, 2)}^2 + ${n(Math.abs(d), 2)}^2} = ${n(W, 4)}$ MHz, so the phase is $\\tfrac12 \\cdot 2\\pi \\cdot ${n(W, 4)} \\cdot ${n(t, 2)} = ${n(PI * W * t, 4)}$ rad.`, `一般化ラビ振動数は $\\sqrt{${n(f, 2)}^2 + ${n(Math.abs(d), 2)}^2} = ${n(W, 4)}$ MHz なので、位相は $\\tfrac12 \\cdot 2\\pi \\cdot ${n(W, 4)} \\cdot ${n(t, 2)} = ${n(PI * W * t, 4)}$ rad です。`], [`$P_e = ${n((f * f) / (W * W), 4)} \\times \\sin^2(${n(PI * W * t, 4)}) = ${n(p, 4)}$.`, `$P_e = ${n((f * f) / (W * W), 4)} \\times \\sin^2(${n(PI * W * t, 4)}) = ${n(p, 4)}$ です。`]],
        set: { om: f, det: d, t },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const f = r.step(0.3, 1.5, 0.05), pm = r.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 0.9]), d = f * Math.sqrt(1 / pm - 1);
        return {
          q: [`With $\\Omega/2\\pi = ${n(f, 2)}$ MHz, at what detuning $|\\Delta|/2\\pi$ (MHz) does the largest excited-state probability drop to $${pm}$?`, `$\\Omega/2\\pi = ${n(f, 2)}$ MHz のとき、離調 $|\\Delta|/2\\pi$（MHz）がいくらになると、励起状態の確率の最大値が $${pm}$ に下がりますか。`],
          a: { type: 'num', v: d, rel: 0.004, unit: ['MHz', 'MHz'] },
          hint: ['Solve $\\Omega^2/(\\Omega^2 + \\Delta^2) = P$ for $\\Delta$.', '$\\Omega^2/(\\Omega^2 + \\Delta^2) = P$ を $\\Delta$ について解きます。'],
          sol: [[`$\\Delta^2 = \\Omega^2(1/P - 1) = ${n(f * f, 4)} \\times ${n(1 / pm - 1, 4)}$.`, `$\\Delta^2 = \\Omega^2(1/P - 1) = ${n(f * f, 4)} \\times ${n(1 / pm - 1, 4)}$ です。`], [`$|\\Delta|/2\\pi = ${n(d, 4)}$ MHz. ${pm === 0.5 ? 'Half inversion at $|\\Delta| = \\Omega$: the half-width of the power-broadened line.' : 'The resonance has half-width $\\Omega$, set by the drive strength.'}`, `$|\\Delta|/2\\pi = ${n(d, 4)}$ MHz です。${pm === 0.5 ? '$|\\Delta| = \\Omega$ で半分の反転になり、これがパワー広がりした線の半値半幅です。' : '共鳴の半値半幅は駆動の強さで決まる $\\Omega$ です。'}`]],
          set: { om: f, det: Math.min(3, Math.round(d * 20) / 20) },
        };
      }
      const f = r.step(0.5, 1.5, 0.1), d = r.step(0.2, 1.2, 0.1), W = Math.hypot(f, d), a = (f * f) / (W * W), b = PI * W;
      return {
        q: [`Write $P_e(t)$ for $\\Omega/2\\pi = ${n(f, 1)}$ MHz and $\\Delta/2\\pi = ${n(d, 1)}$ MHz, with $t$ in $\\mu$s. Use decimals for the constants.`, `$\\Omega/2\\pi = ${n(f, 1)}$ MHz、$\\Delta/2\\pi = ${n(d, 1)}$ MHz のときの $P_e(t)$ を書いてください（$t$ は $\\mu$s）。定数は小数で書いてください。`],
        a: { type: 'expr', v: `${a}*sin(${b}*t)^2`, vars: ['t'], dom: { t: [0.05, 2] }, lhs: ['$P_e(t) =$', '$P_e(t) =$'] },
        hint: ['Amplitude $\\Omega^2/(\\Omega^2+\\Delta^2)$; the sine argument is $\\pi \\sqrt{f_\\Omega^2 + f_\\Delta^2}\\, t$ in MHz and $\\mu$s.', '振幅は $\\Omega^2/(\\Omega^2+\\Delta^2)$、サインの引数は MHz と $\\mu$s で $\\pi \\sqrt{f_\\Omega^2 + f_\\Delta^2}\\, t$ です。'],
        sol: [[`Amplitude $${n(f * f, 3)}/${n(W * W, 3)} = ${n(a, 4)}$; generalized frequency $${n(W, 4)}$ MHz.`, `振幅は $${n(f * f, 3)}/${n(W * W, 3)} = ${n(a, 4)}$、一般化振動数は $${n(W, 4)}$ MHz です。`], [`$P_e(t) = ${n(a, 4)}\\,\\sin^2(${n(b, 4)}\\,t)$, oscillating with period $${n(1 / W, 4)}\\ \\mu$s.`, `$P_e(t) = ${n(a, 4)}\\,\\sin^2(${n(b, 4)}\\,t)$ で、周期 $${n(1 / W, 4)}\\ \\mu$s で振動します。`]],
        set: { om: f, det: d },
      };
    },
  ];

  /* ---------------- 2. Fermi's golden rule ---------------- */
  Q['tdp-golden-rule'] = [
    (r) => {
      const form = r.int(0, 1), V = r.step(0.01, 0.1, 0.005), d = r.step(0.05, 0.4, 0.01);
      if (form === 0) {
        const G = (TAU * V * V) / d;
        return {
          q: [`A level is coupled with $|V| = ${n(V, 3)}$ to a quasi-continuum of spacing $\\delta = ${n(d, 2)}$ (units with $\\hbar = 1$). What is the golden-rule rate $\\Gamma$?`, `準位が結合 $|V| = ${n(V, 3)}$ で間隔 $\\delta = ${n(d, 2)}$ の準連続体とつながっています（$\\hbar = 1$ の単位系）。黄金律の遷移率 $\\Gamma$ はいくらですか。`],
          a: { type: 'num', v: G, rel: 0.005 },
          hint: ['$\\Gamma = 2\\pi|V|^2\\rho$ with $\\rho = 1/\\delta$.', '$\\rho = 1/\\delta$ として $\\Gamma = 2\\pi|V|^2\\rho$ です。'],
          sol: [[`$\\rho = 1/${n(d, 2)} = ${n(1 / d, 4)}$.`, `$\\rho = 1/${n(d, 2)} = ${n(1 / d, 4)}$ です。`], [`$\\Gamma = 2\\pi \\times ${n(V * V, 6)} \\times ${n(1 / d, 4)} = ${n(G, 5)}$, a lifetime $1/\\Gamma = ${n(1 / G, 4)}$.`, `$\\Gamma = 2\\pi \\times ${n(V * V, 6)} \\times ${n(1 / d, 4)} = ${n(G, 5)}$ で、寿命は $1/\\Gamma = ${n(1 / G, 4)}$ です。`]],
          set: { V, delta: d },
        };
      }
      return {
        q: [`Levels are spaced $\\delta = ${n(d, 2)}$ apart ($\\hbar = 1$). What is the Heisenberg time $t_H = 2\\pi\\hbar\\rho$, after which the discreteness shows?`, `準位の間隔は $\\delta = ${n(d, 2)}$ です（$\\hbar = 1$）。離散性が現れるハイゼンベルク時間 $t_H = 2\\pi\\hbar\\rho$ はいくらですか。`],
        a: { type: 'num', v: TAU / d, rel: 0.005 },
        hint: ['$\\rho = 1/\\delta$.', '$\\rho = 1/\\delta$ です。'],
        sol: [[`$t_H = 2\\pi/\\delta = 2\\pi/${n(d, 2)} = ${n(TAU / d, 4)}$.`, `$t_H = 2\\pi/\\delta = 2\\pi/${n(d, 2)} = ${n(TAU / d, 4)}$ です。`], ['At that time the peak $4\\pi/t$ is only two level spacings wide, so it no longer sees a continuum.', 'そのとき山の幅 $4\\pi/t$ は準位間隔の 2 倍しかなく、もはや連続体とはみなせません。']],
        set: { delta: d, tt: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const t = r.int(4, 40);
        return {
          q: [`At time $t = ${t}$ ($\\hbar = 1$), how wide is the central peak of $\\sin^2(\\omega t/2)/(\\omega/2)^2$, measured between its first zeros?`, `時刻 $t = ${t}$（$\\hbar = 1$）で、$\\sin^2(\\omega t/2)/(\\omega/2)^2$ の中央の山の幅は、最初の零点のあいだで測るといくらですか。`],
          a: { type: 'num', v: (4 * PI) / t, rel: 0.005 },
          hint: ['The first zeros are where $\\omega t/2 = \\pm\\pi$.', '最初の零点は $\\omega t/2 = \\pm\\pi$ のところです。'],
          sol: [[`Zeros at $\\omega = \\pm 2\\pi/t = \\pm${n(TAU / t, 4)}$.`, `零点は $\\omega = \\pm 2\\pi/t = \\pm${n(TAU / t, 4)}$ です。`], [`Width $4\\pi/t = ${n((4 * PI) / t, 4)}$, while the height is $t^2 = ${t * t}$: area $2\\pi t$ grows linearly.`, `幅は $4\\pi/t = ${n((4 * PI) / t, 4)}$、高さは $t^2 = ${t * t}$ で、面積 $2\\pi t$ は時間に比例して増えます。`]],
        };
      }
      const V = r.step(0.01, 0.05, 0.005), d = r.step(0.1, 0.4, 0.01), G = (TAU * V * V) / d, t = r.step(1, 0.5 / G, 0.5);
      return {
        q: [`With $|V| = ${n(V, 3)}$, spacing $\\delta = ${n(d, 2)}$ and $\\hbar = 1$, what does the golden rule predict for the probability of having decayed at $t = ${n(t, 1)}$?`, `$|V| = ${n(V, 3)}$、間隔 $\\delta = ${n(d, 2)}$、$\\hbar = 1$ のとき、$t = ${n(t, 1)}$ で崩壊している確率を黄金律はいくらと予言しますか。`],
        a: { type: 'num', v: G * t, rel: 0.005 },
        hint: ['First order with a constant rate: $P = \\Gamma t$.', '一定の遷移率の一次近似では $P = \\Gamma t$ です。'],
        sol: [[`$\\Gamma = 2\\pi V^2/\\delta = ${n(G, 5)}$.`, `$\\Gamma = 2\\pi V^2/\\delta = ${n(G, 5)}$ です。`], [`$P = \\Gamma t = ${n(G * t, 4)}$; since this is below $0.5$, the exact $1 - e^{-\\Gamma t} = ${n(1 - Math.exp(-G * t), 4)}$ is still close.`, `$P = \\Gamma t = ${n(G * t, 4)}$ です。0.5 より小さいので、厳密な $1 - e^{-\\Gamma t} = ${n(1 - Math.exp(-G * t), 4)}$ にまだ近い値です。`]],
        set: { V, delta: d, tt: Math.max(0.01, Math.min(1.2, Math.round((t * d) / TAU * 100) / 100)) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const V = r.step(0.02, 0.1, 0.01), w = r.step(0.2, 1.5, 0.1);
        return {
          q: [`A single final level is detuned by $\\omega = ${n(w, 1)}$ and coupled with $|V| = ${n(V, 2)}$ ($\\hbar = 1$). Give the first-order transition probability $P(t)$.`, `終状態の準位が一つだけあり、離調は $\\omega = ${n(w, 1)}$、結合は $|V| = ${n(V, 2)}$ です（$\\hbar = 1$）。一次の遷移確率 $P(t)$ を答えてください。`],
          a: { type: 'expr', v: `${V * V}*sin(${w / 2}*t)^2/${(w / 2) ** 2}`, vars: ['t'], dom: { t: [0.2, 6] }, lhs: ['$P(t) =$', '$P(t) =$'] },
          hint: ['$|c^{(1)}|^2 = |V|^2 \\sin^2(\\omega t/2)/(\\omega/2)^2$.', '$|c^{(1)}|^2 = |V|^2 \\sin^2(\\omega t/2)/(\\omega/2)^2$ です。'],
          sol: [[`$c^{(1)}(t) = -i V \\int_0^t e^{i\\omega t'}dt' = -V (e^{i\\omega t} - 1)/\\omega$.`, `$c^{(1)}(t) = -i V \\int_0^t e^{i\\omega t'}dt' = -V (e^{i\\omega t} - 1)/\\omega$ です。`], [`$|c^{(1)}|^2 = ${n(V * V, 4)}\\,\\sin^2(${n(w / 2, 2)}\\,t)/${n((w / 2) ** 2, 4)}$: it oscillates and never exceeds $4V^2/\\omega^2 = ${n((4 * V * V) / (w * w), 4)}$, so a single level gives no steady rate.`, `$|c^{(1)}|^2 = ${n(V * V, 4)}\\,\\sin^2(${n(w / 2, 2)}\\,t)/${n((w / 2) ** 2, 4)}$ で、振動して $4V^2/\\omega^2 = ${n((4 * V * V) / (w * w), 4)}$ を超えないので、準位一つでは一定の遷移率は生じません。`]],
        };
      }
      if (form === 1) {
        const d = r.step(0.05, 0.4, 0.01), lim = r.pick([0.05, 0.1, 0.2]), V = Math.sqrt((lim * d) / (TAU * 20));
        const t = lim / ((TAU * V * V) / d);
        return {
          q: [`Levels spaced $\\delta = ${n(d, 2)}$ ($\\hbar = 1$). What coupling $|V|$ makes $\\Gamma t = ${lim}$ at $t = 20$? Four decimals.`, `間隔 $\\delta = ${n(d, 2)}$ の準位があります（$\\hbar = 1$）。$t = 20$ で $\\Gamma t = ${lim}$ となる結合 $|V|$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: V, tol: 0.00006 },
          hint: ['Set $2\\pi V^2 t/\\delta$ equal to the target and solve for $V$.', '$2\\pi V^2 t/\\delta$ を目標値と等しくおき、$V$ について解きます。'],
          sol: [[`$V^2 = ${lim}\\,\\delta/(2\\pi \\cdot 20) = ${n(V * V, 7)}$.`, `$V^2 = ${lim}\\,\\delta/(2\\pi \\cdot 20) = ${n(V * V, 7)}$ です。`], [`$|V| = ${n(V, 5)}$ (check: $t = ${n(t, 3)}$). Weaker coupling keeps first order valid for longer, but the time must also stay below $t_H = ${n(TAU / d, 3)}$.`, `$|V| = ${n(V, 5)}$ です（確かめ：$t = ${n(t, 3)}$）。結合が弱いほど一次の近似は長く成り立ちますが、時間は $t_H = ${n(TAU / d, 3)}$ より短くなければなりません。`]],
        };
      }
      const which = r.int(0, 1);
      return {
        q: [which ? 'Why does the exact decay probability of a level coupled to equally spaced levels partly come back near $t = 2\\pi\\hbar\\rho$?' : 'Why does first-order perturbation theory overestimate the decay probability once $\\Gamma t$ is not small?', which ? '等間隔の準位とつながった準位の厳密な崩壊確率が、$t = 2\\pi\\hbar\\rho$ 付近で一部戻ってくるのはなぜですか。' : '$\\Gamma t$ が小さくないとき、一次の摂動論が崩壊確率を過大評価するのはなぜですか。'],
        a: { type: 'choice', v: 0, opts: which ? [['All the phases $e^{-iE_kt}$ of equally spaced levels realign after one period $2\\pi/\\delta$, so the amplitude rebuilds', '等間隔の準位の位相 $e^{-iE_kt}$ が周期 $2\\pi/\\delta$ のあとにすべてそろい直すので、振幅が戻る'], ['Energy is not conserved at long times', '長い時間ではエネルギーが保存しない'], ['The golden rule rate changes sign', '黄金律の遷移率の符号が変わる']] : [['It ignores the depletion of the initial state: the rate acts on an amplitude that is itself shrinking', '始状態が減ることを無視している。遷移率がかかる振幅そのものが小さくなっている'], ['It uses the wrong density of states', '状態密度を間違えている'], ['The rotating-wave approximation fails', '回転波近似が破れる']] },
        hint: [which ? 'Write the survival amplitude as a sum over eigenvalues.' : 'First order assumes $c_i(t) \\approx 1$ throughout.', which ? '生存振幅を固有値についての和で書きます。' : '一次の近似は、ずっと $c_i(t) \\approx 1$ を仮定しています。'],
        sol: [[which ? 'The survival amplitude is $\\sum_k w_k e^{-iE_kt}$ over nearly equally spaced $E_k$.' : 'Feeding $c_i \\approx 1$ into the equation for $c_f$ gives $P = \\Gamma t$, which grows without bound.', which ? '生存振幅はほぼ等間隔の $E_k$ についての和 $\\sum_k w_k e^{-iE_kt}$ です。' : '$c_f$ の方程式に $c_i \\approx 1$ を入れると $P = \\Gamma t$ となり、限りなく増えます。'], [which ? 'Such a sum is nearly periodic with period $2\\pi/\\delta = 2\\pi\\hbar\\rho$: the decay is a dephasing that undoes itself, which a true continuum never does.' : 'Keeping $c_i$ self-consistently gives $\\dot c_i = -\\tfrac\\Gamma2 c_i$, so $P = 1 - e^{-\\Gamma t} < \\Gamma t$.', which ? 'このような和は周期 $2\\pi/\\delta = 2\\pi\\hbar\\rho$ のほぼ周期関数です。崩壊は自らもとに戻る位相のずれで、本物の連続体ではそうはなりません。' : '$c_i$ を自己無撞着に残すと $\\dot c_i = -\\tfrac\\Gamma2 c_i$ となり、$P = 1 - e^{-\\Gamma t} < \\Gamma t$ です。']],
        set: which ? { V: 0.03, delta: 0.1, tt: 1.05 } : { V: 0.05, delta: 0.1, tt: 0.3 },
      };
    },
  ];

  /* ---------------- 3. selection rules ---------------- */
  const level = (r, nmin, nmax) => { const nn = r.int(nmin, nmax); return [nn, r.int(0, Math.min(3, nn - 1))]; };
  Q['tdp-selection'] = [
    (r) => {
      const up = level(r, 2, 5), lo = level(r, 1, up[0] - 1);
      const okk = Math.abs(up[1] - lo[1]) === 1;
      return {
        q: [`Is the hydrogen transition $${st(...up)} \\to ${st(...lo)}$ allowed for electric-dipole radiation?`, `水素の遷移 $${st(...up)} \\to ${st(...lo)}$ は電気双極子放射で許されますか。`],
        a: { type: 'choice', fixed: true, v: okk ? 0 : 1, opts: [['Allowed', '許される'], ['Forbidden', '禁止される']] },
        hint: ['Only $\\Delta\\ell = \\pm1$ is allowed; $\\Delta n$ may be anything.', '$\\Delta\\ell = \\pm1$ だけが許されます。$\\Delta n$ は何でもかまいません。'],
        sol: [[`$\\ell$ goes from $${up[1]}$ to $${lo[1]}$: $\\Delta\\ell = ${lo[1] - up[1]}$.`, `$\\ell$ は $${up[1]}$ から $${lo[1]}$ へ変わり、$\\Delta\\ell = ${lo[1] - up[1]}$ です。`], [okk ? 'That is $\\pm1$, so the photon can carry off the angular momentum and the parities are opposite: allowed.' : 'That is not $\\pm1$: either the parity does not change or the photon cannot carry the angular momentum, so the dipole matrix element vanishes.', okk ? 'これは $\\pm1$ なので、光子が角運動量を持ち去ることができ、パリティも逆です。許されます。' : 'これは $\\pm1$ ではありません。パリティが変わらないか、光子が角運動量を運べないので、双極子の行列要素は 0 です。']],
        set: { nu: up[0], lu: up[1], nl: lo[0], ll: lo[1] },
      };
    },
    (r) => {
      const form = r.int(0, 1), a = r.int(2, 6), b = r.int(1, a - 1), L0 = lam(a, b);
      if (form === 0) return {
        q: [`What is the vacuum wavelength of the hydrogen line $n = ${a} \\to ${b}$, in nm? Use $R_H\\,hc = 13.5983$ eV and $hc = 1239.84$ eV nm.`, `水素の線 $n = ${a} \\to ${b}$ の真空中の波長は何 nm ですか。$R_H\\,hc = 13.5983$ eV、$hc = 1239.84$ eV nm を使ってください。`],
        a: { type: 'num', v: L0, rel: 0.002, unit: ['nm', 'nm'] },
        hint: ['$E = 13.5983\\,(1/n_f^2 - 1/n_i^2)$ eV and $\\lambda = hc/E$.', '$E = 13.5983\\,(1/n_f^2 - 1/n_i^2)$ eV、$\\lambda = hc/E$ です。'],
        sol: [[`$E = 13.5983\\,(1/${b * b} - 1/${a * a}) = ${n(RY * (1 / (b * b) - 1 / (a * a)), 5)}$ eV.`, `$E = 13.5983\\,(1/${b * b} - 1/${a * a}) = ${n(RY * (1 / (b * b) - 1 / (a * a)), 5)}$ eV です。`], [`$\\lambda = 1239.84/${n(RY * (1 / (b * b) - 1 / (a * a)), 5)} = ${n(L0, 5)}$ nm${b === 1 ? ', in the Lyman (ultraviolet) series' : b === 2 ? ', in the Balmer series' : ', in the infrared'}.`, `$\\lambda = 1239.84/${n(RY * (1 / (b * b) - 1 / (a * a)), 5)} = ${n(L0, 5)}$ nm です${b === 1 ? '（ライマン系列、紫外）' : b === 2 ? '（バルマー系列）' : '（赤外）'}。`]],
        set: a <= 5 ? { nu: a, lu: 1, nl: b, ll: 0 } : undefined,
      };
      const up = level(r, 2, 6); let cnt = 0; const lst = [];
      for (let n2 = 1; n2 < up[0]; n2++) for (const l2 of [up[1] - 1, up[1] + 1]) if (l2 >= 0 && l2 < n2) { cnt++; lst.push(st(n2, l2)); }
      return {
        q: [`Into how many lower levels $(n', \\ell')$ can the hydrogen state $${st(...up)}$ decay by one electric-dipole photon (ignoring spin)?`, `水素の状態 $${st(...up)}$ は、電気双極子光子一つの放出で、いくつの下の準位 $(n', \\ell')$ に崩壊できますか（スピンは無視します）。`],
        a: { type: 'int', v: cnt },
        hint: [`Need $n' < ${up[0]}$, $\\ell' = ${up[1]} \\pm 1$ and $\\ell' < n'$.`, `$n' < ${up[0]}$、$\\ell' = ${up[1]} \\pm 1$、$\\ell' < n'$ が必要です。`],
        sol: [[`Candidates with $\\ell' = ${up[1]} \\pm 1 \\ge 0$ and $\\ell' \\le n' - 1$: ${cnt ? lst.map((s) => `$${s}$`).join(', ') : 'none'}.`, `$\\ell' = ${up[1]} \\pm 1 \\ge 0$ かつ $\\ell' \\le n' - 1$ の候補：${cnt ? lst.map((s) => `$${s}$`).join('、') : 'なし'}。`], [cnt ? `$${cnt}$ channels; the lifetime is the reciprocal of the sum of their rates.` : 'None: this state is metastable and decays only by much slower processes.', cnt ? `経路は $${cnt}$ 本で、寿命はそれらの遷移率の和の逆数です。` : 'ありません。この状態は準安定で、はるかに遅い過程でしか崩壊しません。']],
        set: up[0] <= 5 ? { nu: up[0], lu: up[1] } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        // published rates of 3p (s^-1): to 1s 1.6725e8, to 2s 2.2449e7; of 4p: to 1s 6.8186e7, 2s 9.6680e6, 3s 3.0650e6, 3d 3.4754e5
        const cases = [{ s: '3p', ch: [['1s', 1.6725e8], ['2s', 2.2449e7]] }, { s: '4p', ch: [['1s', 6.8186e7], ['2s', 9.668e6], ['3s', 3.065e6], ['3d', 3.4754e5]] }, { s: '3d', ch: [['2p', 6.4651e7]] }, { s: '4d', ch: [['2p', 2.0625e7], ['3p', 7.0376e6]] }];
        const c = r.pick(cases), k = r.int(0, c.ch.length - 1), tot = c.ch.reduce((a, x) => a + x[1], 0), ask = r.int(0, 1);
        const list = c.ch.map(([f, A]) => `$A(${c.s}\\to${f}) = ${sig(A / 10 ** Math.floor(Math.log10(A)), 5)}\\times10^{${Math.floor(Math.log10(A))}}\\ \\mathrm{s^{-1}}$`).join(', ');
        return {
          q: [ask ? `The dipole decay rates of hydrogen $${c.s}$ are ${list}. What is its lifetime, in ns?` : `The dipole decay rates of hydrogen $${c.s}$ are ${list}. What fraction of its decays go to $${c.ch[k][0]}$? In percent.`, ask ? `水素の $${c.s}$ の双極子崩壊率は ${list} です。寿命は何 ns ですか。` : `水素の $${c.s}$ の双極子崩壊率は ${list} です。崩壊のうち $${c.ch[k][0]}$ へ行く割合は何 % ですか。`],
          a: ask ? { type: 'num', v: 1e9 / tot, rel: 0.003, unit: ['ns', 'ns'] } : { type: 'num', v: (100 * c.ch[k][1]) / tot, rel: 0.003, unit: ['%', '%'] },
          hint: ['Rates of independent channels add.', '独立な経路の遷移率は足し合わされます。'],
          sol: [[`Total rate $\\sum A = ${sig(tot, 5)}\\ \\mathrm{s^{-1}}$.`, `遷移率の合計は $\\sum A = ${sig(tot, 5)}\\ \\mathrm{s^{-1}}$ です。`], [ask ? `$\\tau = 1/\\sum A = ${n(1e9 / tot, 4)}$ ns.` : `Branching ratio $${sig(c.ch[k][1], 5)}/${sig(tot, 5)} = ${n((100 * c.ch[k][1]) / tot, 3)}\\%$.`, ask ? `$\\tau = 1/\\sum A = ${n(1e9 / tot, 4)}$ ns です。` : `分岐比は $${sig(c.ch[k][1], 5)}/${sig(tot, 5)} = ${n((100 * c.ch[k][1]) / tot, 3)}\\%$ です。`]],
          set: { nu: +c.s[0], lu: c.s[1] === 'p' ? 1 : 2, nl: +c.ch[k][0][0], ll: 'spdf'.indexOf(c.ch[k][0][1]) },
        };
      }
      const w = r.pick([0.5, 2, 3, 4, 1.5]);
      return {
        q: [`Two dipole transitions have the same $|\\langle f|\\mathbf r|i\\rangle|^2$, but the second photon has ${w} times the frequency of the first. What is the ratio $A_2/A_1$ of their spontaneous emission rates?`, `二つの双極子遷移の $|\\langle f|\\mathbf r|i\\rangle|^2$ は同じですが、二つ目の光子の振動数は一つ目の ${w} 倍です。自然放出率の比 $A_2/A_1$ はいくらですか。`],
        a: { type: 'num', v: w ** 3, rel: 0.002 },
        hint: ['$A \\propto \\omega^3 |\\langle f|\\mathbf r|i\\rangle|^2$: the density of photon modes grows as $\\omega^2$ and the coupling brings one more $\\omega$.', '$A \\propto \\omega^3 |\\langle f|\\mathbf r|i\\rangle|^2$ です。光子のモード密度が $\\omega^2$ で増え、結合がさらに $\\omega$ を一つもたらします。'],
        sol: [[`$A_2/A_1 = (\\omega_2/\\omega_1)^3 = ${w}^3$.`, `$A_2/A_1 = (\\omega_2/\\omega_1)^3 = ${w}^3$ です。`], [`$= ${n(w ** 3, 4)}$. This $\\omega^3$ is why ultraviolet Lyman lines decay much faster than infrared ones with similar dipoles.`, `$= ${n(w ** 3, 4)}$ です。この $\\omega^3$ のため、双極子が同程度でも紫外のライマン線は赤外の線よりはるかに速く崩壊します。`]],
      };
    },
  ];
})();
