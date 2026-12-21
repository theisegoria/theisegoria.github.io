'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { sig, frac } = P.util;
  const TC = 2 / Math.log(1 + Math.SQRT2);
  const onsager = (T) => Math.pow(1 - Math.pow(Math.sinh(2 / T), -4), 0.125);
  const mk = (K) => 0.5 * Math.log(Math.cosh(4 * K));
  const setT = (K) => { const Tk = Math.round(100 / K) / 100; return Tk >= 1.5 && Tk <= 3.5 ? { T: Tk } : undefined; };

  /* ---------------- cp-landau ---------------- */
  Q['cp-landau'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const t = -r.pick([0.04, 0.09, 0.16, 0.25, 0.36, 0.49, 0.64, 0.81]);
        return {
          q: [`For $f = \\tfrac12 t m^2 + \\tfrac14 m^4$ at $t = ${t}$, where is the positive minimum $m_0$?`, `$f = \\tfrac12 t m^2 + \\tfrac14 m^4$ で $t = ${t}$ のとき、正の極小 $m_0$ はどこにありますか。`],
          a: { type: 'num', v: Math.sqrt(-t), tol: 1e-3 },
          hint: ['Set $f\'(m) = tm + m^3 = 0$ and discard $m = 0$.', '$f\'(m) = tm + m^3 = 0$ とし、$m = 0$ を除きます。'],
          sol: [[`$f'(m) = m(t + m^2) = 0$ gives $m^2 = -t = ${-t}$.`, `$f'(m) = m(t + m^2) = 0$ から $m^2 = -t = ${-t}$ です。`], [`So $m_0 = \\sqrt{${-t}} = ${sig(Math.sqrt(-t), 3)}$: the order parameter grows like $(-t)^{1/2}$, which is $\\beta = \\tfrac12$.`, `したがって $m_0 = \\sqrt{${-t}} = ${sig(Math.sqrt(-t), 3)}$ です。秩序変数は $(-t)^{1/2}$ のように増え、これが $\\beta = \\tfrac12$ です。`]],
          set: { mode: 0, t, h: 0 },
        };
      }
      const t = r.pick([0.05, 0.1, 0.2, 0.25, 0.4, 0.5, 0.8]);
      return {
        q: [`For $f = \\tfrac12 t m^2 + \\tfrac14 m^4 - hm$ at $t = ${t}$, what is the zero-field susceptibility $\\chi = 1/f''(m_0)$?`, `$f = \\tfrac12 t m^2 + \\tfrac14 m^4 - hm$ で $t = ${t}$ のとき、外場 0 での感受率 $\\chi = 1/f''(m_0)$ はいくらですか。`],
        a: { type: 'num', v: 1 / t, tol: 1e-3 },
        hint: ['Above $T_c$ the minimum is at $m_0 = 0$.', '$T_c$ より上では極小は $m_0 = 0$ にあります。'],
        sol: [[`$f''(m) = t + 3m^2$, and at $m_0 = 0$ this is $t = ${t}$.`, `$f''(m) = t + 3m^2$ で、$m_0 = 0$ では $t = ${t}$ です。`], [`$\\chi = 1/${t} = ${sig(1 / t, 4)}$, diverging as $t^{-1}$: $\\gamma = 1$.`, `$\\chi = 1/${t} = ${sig(1 / t, 4)}$ で、$t^{-1}$ のように発散します。$\\gamma = 1$ です。`]],
        set: { mode: 0, t, h: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1), a = r.pick([0.5, 1, 2, 3]), b = r.pick([0.5, 1, 2, 4]), t = -r.pick([0.1, 0.2, 0.3, 0.5]);
      if (form === 0) {
        const depth = -(a * a * t * t) / (4 * b);
        return {
          q: [`With $f = \\tfrac12 a t m^2 + \\tfrac14 b m^4$, $a = ${a}$, $b = ${b}$ and $t = ${t}$, find the free energy at the minimum, $f(m_0)$.`, `$f = \\tfrac12 a t m^2 + \\tfrac14 b m^4$、$a = ${a}$、$b = ${b}$、$t = ${t}$ のとき、極小での自由エネルギー $f(m_0)$ を求めてください。`],
          a: { type: 'num', v: depth, rel: 0.005 },
          hint: ['First find $m_0^2 = -at/b$, then substitute.', 'まず $m_0^2 = -at/b$ を求め、代入します。'],
          sol: [[`$m_0^2 = -at/b = ${sig(-a * t / b, 4)}$.`, `$m_0^2 = -at/b = ${sig(-a * t / b, 4)}$ です。`], [`$f(m_0) = \\tfrac12 at\\,m_0^2 + \\tfrac14 b\\,m_0^4 = -\\dfrac{a^2t^2}{4b} = ${sig(depth, 4)}$. Its second derivative in $t$ jumps at $T_c$: the specific heat has a step, not a divergence, in mean field.`, `$f(m_0) = \\tfrac12 at\\,m_0^2 + \\tfrac14 b\\,m_0^4 = -\\dfrac{a^2t^2}{4b} = ${sig(depth, 4)}$ です。その $t$ による 2 階微分は $T_c$ で跳ぶので、平均場では比熱は発散せず段差をもちます。`]],
          set: a === 1 && b === 1 ? { mode: 0, t, h: 0 } : undefined,
        };
      }
      const chi = 1 / (2 * a * Math.abs(t));
      return {
        q: [`With $f = \\tfrac12 a t m^2 + \\tfrac14 b m^4$, $a = ${a}$, $b = ${b}$, find the susceptibility $\\chi = 1/f''(m_0)$ in the ordered phase at $t = ${t}$.`, `$f = \\tfrac12 a t m^2 + \\tfrac14 b m^4$、$a = ${a}$、$b = ${b}$ のとき、秩序相の $t = ${t}$ での感受率 $\\chi = 1/f''(m_0)$ を求めてください。`],
        a: { type: 'num', v: chi, rel: 0.005 },
        hint: ['$f\'\'(m) = at + 3bm^2$; use $m_0^2 = -at/b$.', '$f\'\'(m) = at + 3bm^2$ に $m_0^2 = -at/b$ を使います。'],
        sol: [[`$f''(m_0) = at + 3b(-at/b) = -2at = ${sig(-2 * a * t, 4)}$.`, `$f''(m_0) = at + 3b(-at/b) = -2at = ${sig(-2 * a * t, 4)}$ です。`], [`$\\chi = ${sig(chi, 4)}$, half of what the same $|t|$ gives above $T_c$; $b$ drops out.`, `$\\chi = ${sig(chi, 4)}$ で、同じ $|t|$ での $T_c$ より上の値の半分です。$b$ は消えます。`]],
        set: a === 1 && b === 1 ? { mode: 0, t, h: 0 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([1, 2]), b = r.pick([1, 2, 3]), c = r.pick([1, 2, 4]), t1 = (3 * b * b) / (16 * a * c);
        return {
          q: [`For $f = \\tfrac12 a t m^2 - \\tfrac14 b m^4 + \\tfrac16 c m^6$ with $a = ${a}$, $b = ${b}$, $c = ${c}$, at what $t$ do the ordered minima become as deep as $m = 0$?`, `$f = \\tfrac12 a t m^2 - \\tfrac14 b m^4 + \\tfrac16 c m^6$、$a = ${a}$、$b = ${b}$、$c = ${c}$ のとき、秩序のある極小が $m = 0$ と同じ深さになるのは $t$ がいくらのときですか。`],
          a: { type: 'num', v: t1, rel: 0.003, show: frac(3 * b * b, 16 * a * c) },
          hint: ['Require $f(m) = 0$ and $f\'(m) = 0$ at the same $m \\ne 0$; divide out powers of $m$.', '同じ $m \\ne 0$ で $f(m) = 0$ と $f\'(m) = 0$ を要求し、$m$ のべきで割ります。'],
          sol: [[`With $x = m^2$: $f/m^2 = \\tfrac12 at - \\tfrac14 bx + \\tfrac16 cx^2 = 0$ and $f'/m = at - bx + cx^2 = 0$.`, `$x = m^2$ とおくと、$f/m^2 = \\tfrac12 at - \\tfrac14 bx + \\tfrac16 cx^2 = 0$、$f'/m = at - bx + cx^2 = 0$ です。`], [`Subtracting twice the first from the second gives $-\\tfrac12 bx + \\tfrac23 cx^2 = 0$, so $x = 3b/4c$, and then $at = 3b^2/16c$.`, `2 番目から 1 番目の 2 倍を引くと $-\\tfrac12 bx + \\tfrac23 cx^2 = 0$ なので $x = 3b/4c$、そして $at = 3b^2/16c$ です。`], [`$t_1 = 3b^2/(16ac) = ${sig(t1, 4)}$, where $m$ jumps from $0$ to $\\sqrt{3b/4c} = ${sig(Math.sqrt(3 * b / (4 * c)), 3)}$: a first-order transition.`, `$t_1 = 3b^2/(16ac) = ${sig(t1, 4)}$ で、$m$ は $0$ から $\\sqrt{3b/4c} = ${sig(Math.sqrt(3 * b / (4 * c)), 3)}$ へ跳びます。1 次転移です。`]],
          set: a === 1 && b === 1 && c === 1 ? { mode: 1, t: 0.19, h: 0 } : undefined,
        };
      }
      if (form === 1) {
        const b = r.pick([1, 2, 3, 0.5]);
        return {
          q: [`At $t = 0$, $f = \\tfrac14 b m^4 - hm$ with $b = ${b}$. Give the equilibrium order parameter as a function of the field $h > 0$.`, `$t = 0$ で $f = \\tfrac14 b m^4 - hm$、$b = ${b}$ とします。平衡の秩序変数を外場 $h > 0$ の関数として答えてください。`],
          a: { type: 'expr', v: `(h/${b})^(1/3)`, vars: ['h'], dom: { h: [0.1, 2] }, lhs: ['$m_0(h) =$', '$m_0(h) =$'] },
          hint: ['Minimize: $f\'(m) = bm^3 - h = 0$.', '$f\'(m) = bm^3 - h = 0$ で最小化します。'],
          sol: [[`$bm^3 = h$ gives $m_0 = (h/${b})^{1/3}$.`, `$bm^3 = h$ から $m_0 = (h/${b})^{1/3}$ です。`], [`So $m \\propto h^{1/\\delta}$ with $\\delta = 3$ on the critical isotherm, the mean-field value (the two-dimensional Ising model has $\\delta = 15$).`, `したがって臨界等温線では $\\delta = 3$ として $m \\propto h^{1/\\delta}$ で、これが平均場の値です（2 次元イジング模型では $\\delta = 15$）。`]],
          set: b === 1 ? { mode: 0, t: 0, h: 0.2 } : undefined,
        };
      }
      const opts = [['Second order: $m_0$ grows continuously from zero', '2 次転移：$m_0$ が 0 から連続的に増える'], ['First order: $m_0$ jumps', '1 次転移：$m_0$ が跳ぶ'], ['No transition at any $t$', 'どの $t$ でも転移しない']];
      const kind = r.int(0, 2), bq = kind === 1 ? -r.pick([1, 2]) : r.pick([1, 2]), h = kind === 2 ? r.pick([0.1, 0.2]) : 0;
      const ftex = `f = \\tfrac12 t m^2 ${bq > 0 ? '+' : '-'} \\tfrac{${Math.abs(bq)}}{4} m^4 + \\tfrac16 m^6${h ? ` - ${h}\\,m` : ''}`;
      return {
        q: [`A Landau free energy $${ftex}$ is cooled through $t = 0$. What happens to the equilibrium $m_0$?`, `ランダウの自由エネルギー $${ftex}$ を $t = 0$ をまたいで冷やします。平衡の $m_0$ はどうなりますか。`],
        a: { type: 'choice', opts, v: kind, fixed: true },
        hint: ['Look at the sign of the quartic term and whether a field breaks the symmetry.', '4 次の項の符号と、外場が対称性を破っているかどうかを見ます。'],
        sol: [[kind === 2 ? `The field $h = ${h}$ makes $f$ asymmetric, so one minimum always wins and moves smoothly.` : kind === 1 ? `The quartic term is negative, so ordered minima appear at finite $m$ while $m = 0$ is still stable.` : `With a positive quartic term and no field, the minimum splits continuously when $t$ changes sign.`, kind === 2 ? `外場 $h = ${h}$ で $f$ は非対称になるので、常に一方の極小が勝ち、なめらかに動きます。` : kind === 1 ? `4 次の項が負なので、$m = 0$ がまだ安定なうちに有限の $m$ に秩序のある極小が現れます。` : `4 次の項が正で外場がなければ、$t$ の符号が変わるときに極小が連続的に分かれます。`], [kind === 2 ? 'There is no singularity: no transition.' : kind === 1 ? 'They overtake it at $t_1 > 0$ and $m_0$ jumps: first order.' : 'This is a second-order (continuous) transition at $t = 0$.', kind === 2 ? '特異性はなく、転移は起こりません。' : kind === 1 ? '$t_1 > 0$ でそれを追い越し、$m_0$ は跳びます。1 次転移です。' : 'これは $t = 0$ での 2 次（連続）転移です。']],
        set: kind === 1 && bq === -1 ? { mode: 1, t: 0.15, h: 0 } : undefined,
      };
    },
  ];

  /* ---------------- cp-exponents ---------------- */
  Q['cp-exponents'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const J = r.pick([5, 12, 20, 35, 60, 150]), Tc = TC * J;
        return {
          q: [`A layered magnet is modeled as a two-dimensional Ising model with $J/k_B = ${J}$ K. What critical temperature does Onsager's solution predict, in kelvin?`, `層状の磁石を $J/k_B = ${J}$ K の 2 次元イジング模型で表します。オンサーガーの解が予言する臨界温度は何ケルビンですか。`],
          a: { type: 'num', v: Tc, rel: 0.004, unit: ['K', 'K'] },
          hint: ['$k_BT_c = 2J/\\ln(1+\\sqrt2)$.', '$k_BT_c = 2J/\\ln(1+\\sqrt2)$ です。'],
          sol: [[`$2/\\ln(1+\\sqrt2) = 2/0.8814 = 2.269$.`, `$2/\\ln(1+\\sqrt2) = 2/0.8814 = 2.269$ です。`], [`$T_c = 2.269 \\times ${J} = ${sig(Tc, 4)}$ K, well below the mean-field estimate $zJ/k_B = ${4 * J}$ K, because fluctuations make order harder to sustain.`, `$T_c = 2.269 \\times ${J} = ${sig(Tc, 4)}$ K で、平均場の見積もり $zJ/k_B = ${4 * J}$ K よりずっと低くなります。揺らぎが秩序を保ちにくくするからです。`]],
        };
      }
      const Tk = r.pick([1.5, 1.8, 2.0, 2.1, 2.2, 2.25]), M = onsager(Tk);
      return {
        q: [`Use Onsager and Yang's formula $M = \\big(1 - \\sinh^{-4}(2J/k_BT)\\big)^{1/8}$ to find the spontaneous magnetization at $k_BT/J = ${Tk}$.`, `オンサーガーとヤンの式 $M = \\big(1 - \\sinh^{-4}(2J/k_BT)\\big)^{1/8}$ を使って、$k_BT/J = ${Tk}$ での自発磁化を求めてください。`],
        a: { type: 'num', v: M, tol: 2e-3 },
        hint: ['Compute $\\sinh(2/${Tk})$ first.'.replace('${Tk}', String(Tk)), `まず $\\sinh(2/${Tk})$ を計算します。`],
        sol: [[`$\\sinh(2/${Tk}) = ${sig(Math.sinh(2 / Tk), 4)}$, whose fourth power is $${sig(Math.sinh(2 / Tk) ** 4, 4)}$.`, `$\\sinh(2/${Tk}) = ${sig(Math.sinh(2 / Tk), 4)}$ で、その 4 乗は $${sig(Math.sinh(2 / Tk) ** 4, 4)}$ です。`], [`$M = (1 - 1/${sig(Math.sinh(2 / Tk) ** 4, 4)})^{1/8} = ${sig(M, 4)}$. The eighth root keeps $M$ high until very close to $T_c$, then drops it vertically: $\\beta = \\tfrac18$.`, `$M = (1 - 1/${sig(Math.sinh(2 / Tk) ** 4, 4)})^{1/8} = ${sig(M, 4)}$ です。8 乗根のため $M$ は $T_c$ のごく近くまで大きく保たれ、そこで垂直に落ちます。$\\beta = \\tfrac18$ です。`]],
        set: { T: Tk },
      };
    },
    (r) => {
      const form = r.int(0, 1), L1 = r.pick([8, 16, 32]), k = r.pick([2, 4, 8]), L2 = L1 * k;
      if (form === 0) {
        const m1 = r.pick([0.62, 0.66, 0.7, 0.74]), m2 = m1 * Math.pow(k, -1 / 8);
        return {
          q: [`At $T_c$ a $${L1}\\times${L1}$ Ising lattice has $\\langle|m|\\rangle = ${m1}$. Using $\\beta/\\nu = \\tfrac18$, predict $\\langle|m|\\rangle$ for $L = ${L2}$.`, `$T_c$ で $${L1}\\times${L1}$ のイジング格子の $\\langle|m|\\rangle = ${m1}$ です。$\\beta/\\nu = \\tfrac18$ を使って、$L = ${L2}$ での $\\langle|m|\\rangle$ を予想してください。`],
          a: { type: 'num', v: m2, tol: 2e-3 },
          hint: ['$\\langle|m|\\rangle \\propto L^{-\\beta/\\nu}$, so take the ratio of sizes to the power $-\\tfrac18$.', '$\\langle|m|\\rangle \\propto L^{-\\beta/\\nu}$ なので、大きさの比の $-\\tfrac18$ 乗をかけます。'],
          sol: [[`The size grows by $${k}$, so $\\langle|m|\\rangle$ is multiplied by $${k}^{-1/8} = ${sig(Math.pow(k, -1 / 8), 4)}$.`, `大きさは $${k}$ 倍になるので、$\\langle|m|\\rangle$ には $${k}^{-1/8} = ${sig(Math.pow(k, -1 / 8), 4)}$ がかかります。`], [`$\\langle|m|\\rangle \\approx ${sig(m2, 3)}$: an eightfold larger box barely reduces it, which is why a log-log fit is needed to see the exponent.`, `$\\langle|m|\\rangle \\approx ${sig(m2, 3)}$ です。箱を大きくしてもほとんど減らないので、指数を見るには両対数での当てはめが必要です。`]],
        };
      }
      const ratio = Math.pow(k, 7 / 4);
      return {
        q: [`At $T_c$, by what factor does $\\chi = L^2\\langle m^2\\rangle/T$ grow when the box goes from $L = ${L1}$ to $L = ${L2}$ ($\\gamma/\\nu = \\tfrac74$)?`, `$T_c$ で箱が $L = ${L1}$ から $L = ${L2}$ になると、$\\chi = L^2\\langle m^2\\rangle/T$ は何倍になりますか（$\\gamma/\\nu = \\tfrac74$）。`],
        a: { type: 'num', v: ratio, rel: 0.004 },
        hint: ['$\\chi \\propto L^{\\gamma/\\nu}$.', '$\\chi \\propto L^{\\gamma/\\nu}$ です。'],
        sol: [[`$\\chi_2/\\chi_1 = (${L2}/${L1})^{7/4} = ${k}^{7/4}$.`, `$\\chi_2/\\chi_1 = (${L2}/${L1})^{7/4} = ${k}^{7/4}$ です。`], [`That is $${sig(ratio, 4)}$; mean field would give $${k}^2 = ${k * k}$. The difference over a decade of sizes is what the fit resolves.`, `これは $${sig(ratio, 4)}$ で、平均場なら $${k}^2 = ${k * k}$ です。大きさを 1 桁変えたときのこの差を、当てはめが見分けます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const p = 2 - Math.SQRT2;
        const ask = r.int(0, 1);
        return {
          q: [ask ? `In Wolff's algorithm an aligned neighbor joins the cluster with probability $p = 1 - e^{-2J/k_BT}$. Find $p$ exactly at Onsager's $T_c$, as a number.` : `Show that at $T_c = 2J/k_B\\ln(1+\\sqrt2)$ the Wolff bond probability $p = 1 - e^{-2J/k_BT}$ is a simple surd, and give its value.`, ask ? `ウォルフ法では、向きのそろった隣は確率 $p = 1 - e^{-2J/k_BT}$ でクラスターに加わります。オンサーガーの $T_c$ での $p$ を厳密に、数で答えてください。` : `$T_c = 2J/k_B\\ln(1+\\sqrt2)$ では、ウォルフ法の結合確率 $p = 1 - e^{-2J/k_BT}$ が簡単な無理数になることを示し、その値を答えてください。`],
          a: { type: 'num', v: p, tol: 1e-3, show: '2-\\sqrt2' },
          hint: ['$2J/k_BT_c = \\ln(1+\\sqrt2)$.', '$2J/k_BT_c = \\ln(1+\\sqrt2)$ です。'],
          sol: [[`$e^{-2J/k_BT_c} = 1/(1+\\sqrt2) = \\sqrt2 - 1$.`, `$e^{-2J/k_BT_c} = 1/(1+\\sqrt2) = \\sqrt2 - 1$ です。`], [`So $p = 1 - (\\sqrt2 - 1) = 2 - \\sqrt2 \\approx ${sig(p, 4)}$. The clusters built with this $p$ percolate exactly at $T_c$: they are the critical droplets.`, `したがって $p = 1 - (\\sqrt2 - 1) = 2 - \\sqrt2 \\approx ${sig(p, 4)}$ です。この $p$ で作ったクラスターはちょうど $T_c$ でパーコレーションを起こし、臨界的な滴そのものになります。`]],
          set: { T: 2.27 },
        };
      }
      const L1 = r.pick([8, 16]), k = r.pick([4, 8]), L2 = L1 * k, x = r.pick([0.11, 0.12, 0.125, 0.13, 0.14]), m1 = r.pick([0.7, 0.72, 0.75]), m2 = Number((m1 * Math.pow(k, -x)).toPrecision(4)), est = Math.log(m1 / m2) / Math.log(k);
      return {
        q: [`A simulation at $T_c$ gives $\\langle|m|\\rangle = ${m1}$ for $L = ${L1}$ and $${m2}$ for $L = ${L2}$. Estimate $\\beta/\\nu$ from these two sizes.`, `$T_c$ でのシミュレーションで、$L = ${L1}$ では $\\langle|m|\\rangle = ${m1}$、$L = ${L2}$ では $${m2}$ が得られました。この 2 つの大きさから $\\beta/\\nu$ を見積もってください。`],
        a: { type: 'num', v: est, tol: 2e-3 },
        hint: ['The slope on a log-log plot through two points.', '両対数グラフ上の 2 点を通る直線の傾きです。'],
        sol: [[`$\\beta/\\nu = -\\dfrac{\\ln(${m2}/${m1})}{\\ln(${L2}/${L1})} = \\dfrac{${sig(Math.log(m1 / m2), 4)}}{${sig(Math.log(k), 4)}}$.`, `$\\beta/\\nu = -\\dfrac{\\ln(${m2}/${m1})}{\\ln(${L2}/${L1})} = \\dfrac{${sig(Math.log(m1 / m2), 4)}}{${sig(Math.log(k), 4)}}$ です。`], [`$\\beta/\\nu \\approx ${sig(est, 3)}$, ${Math.abs(est - 0.125) < 0.01 ? 'consistent with' : 'not far from'} Onsager's $0.125$ and far from mean field's $0.5$; with two sizes the error is large, so real studies fit many.`, `$\\beta/\\nu \\approx ${sig(est, 3)}$ で、オンサーガーの $0.125$ ${Math.abs(est - 0.125) < 0.01 ? 'と合っていて' : 'に近く'}、平均場の $0.5$ からは遠く離れています。2 つの大きさだけでは誤差が大きいので、実際の研究では多くの大きさで当てはめます。`]],
      };
    },
  ];

  /* ---------------- cp-block-spin ---------------- */
  Q['cp-block-spin'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const b = r.pick([2, 3]), n = r.int(1, 4), Ln = b === 3 ? 243 : 256, side = Ln / b ** n;
        return {
          q: [`A $${Ln}\\times${Ln}$ lattice is blocked with $${b}\\times${b}$ blocks ${n} time${n > 1 ? 's' : ''}. How many block spins remain?`, `$${Ln}\\times${Ln}$ の格子を $${b}\\times${b}$ のブロックで ${n} 回ブロック化します。ブロックスピンはいくつ残りますか。`],
          a: { type: 'int', v: side * side },
          hint: ['Each step divides the side by $b$.', '各段階で一辺が $b$ 分の 1 になります。'],
          sol: [[`The side becomes $${Ln}/${b}^{${n}} = ${side}$.`, `一辺は $${Ln}/${b}^{${n}} = ${side}$ になります。`], [`So $${side}^2 = ${side * side}$ block spins remain, each standing for $${b ** (2 * n)}$ original spins.`, `したがって $${side}^2 = ${side * side}$ 個のブロックスピンが残り、それぞれがもとの $${b ** (2 * n)}$ 個のスピンを代表します。`]],
        };
      }
      const K = r.pick([0.25, 0.28, 0.3, 0.32, 0.35, 0.4]), K1 = mk(K);
      return {
        q: [`Apply one step of the Migdal–Kadanoff recursion $K' = \\tfrac12\\ln\\cosh 4K$ to $K = ${K}$.`, `ミグダル・カダノフの漸化式 $K' = \\tfrac12\\ln\\cosh 4K$ を $K = ${K}$ に 1 回適用してください。`],
        a: { type: 'num', v: K1, tol: 1e-3 },
        hint: [`$\\cosh(${4 * K}) = ${sig(Math.cosh(4 * K), 5)}$.`, `$\\cosh(${4 * K}) = ${sig(Math.cosh(4 * K), 5)}$ です。`],
        sol: [[`$K' = \\tfrac12\\ln ${sig(Math.cosh(4 * K), 5)} = ${sig(K1, 4)}$.`, `$K' = \\tfrac12\\ln ${sig(Math.cosh(4 * K), 5)} = ${sig(K1, 4)}$ です。`], [`$K' ${K1 > K ? '>' : '<'} K$, so this coupling flows ${K1 > K ? 'towards strong coupling, the ordered phase' : 'towards zero, the disordered phase'}; it is on the ${K > 0.3047 ? 'ordered' : 'disordered'} side of $K^* = 0.305$.`, `$K' ${K1 > K ? '>' : '<'} K$ なので、この結合は${K1 > K ? '強結合、つまり秩序相' : '0、つまり無秩序相'}へ流れます。$K^* = 0.305$ の${K > 0.3047 ? '秩序' : '無秩序'}の側にあります。`]],
        set: setT(K),
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const b = r.pick([2, 3, 4]), lam = r.pick([1.5, 1.68, 2, 2.5, 3, 4]), nu = Math.log(b) / Math.log(lam);
        return {
          q: [`A renormalization map with scale factor $b = ${b}$ has, at its critical fixed point, the relevant eigenvalue $\\lambda = ${lam}$. What correlation-length exponent $\\nu$ does it predict?`, `尺度因子 $b = ${b}$ のくりこみ写像の臨界固定点で、関係する固有値が $\\lambda = ${lam}$ です。予言される相関長の指数 $\\nu$ はいくらですか。`],
          a: { type: 'num', v: nu, tol: 2e-3 },
          hint: ['A distance $\\delta K$ from the fixed point grows by $\\lambda$ per step while lengths shrink by $b$.', '固定点からのずれ $\\delta K$ は 1 段階ごとに $\\lambda$ 倍になり、長さは $b$ 分の 1 になります。'],
          sol: [[`After $n$ steps $\\delta K$ is $\\lambda^n\\delta K$; it becomes of order one when $\\lambda^n \\sim 1/\\delta K$, at which point $\\xi/b^n \\sim 1$.`, `$n$ 段階のあと $\\delta K$ は $\\lambda^n\\delta K$ になり、$\\lambda^n \\sim 1/\\delta K$ で 1 程度になります。そのとき $\\xi/b^n \\sim 1$ です。`], [`So $\\xi \\sim \\delta K^{-\\ln b/\\ln\\lambda}$ and $\\nu = \\ln ${b}/\\ln ${lam} = ${sig(nu, 4)}$.`, `したがって $\\xi \\sim \\delta K^{-\\ln b/\\ln\\lambda}$ で、$\\nu = \\ln ${b}/\\ln ${lam} = ${sig(nu, 4)}$ です。`]],
        };
      }
      const Ks = r.pick([0.29, 0.3047, 0.32]), lam = 2 * Math.tanh(4 * Ks);
      return {
        q: [`For $K' = \\tfrac12\\ln\\cosh 4K$, compute the slope $dK'/dK$ at $K = ${Ks}$.`, `$K' = \\tfrac12\\ln\\cosh 4K$ について、$K = ${Ks}$ での傾き $dK'/dK$ を計算してください。`],
        a: { type: 'num', v: lam, tol: 2e-3 },
        hint: ['$\\dfrac{d}{dK}\\tfrac12\\ln\\cosh 4K = 2\\tanh 4K$.', '$\\dfrac{d}{dK}\\tfrac12\\ln\\cosh 4K = 2\\tanh 4K$ です。'],
        sol: [[`$dK'/dK = 2\\tanh(4 \\times ${Ks}) = 2\\tanh ${sig(4 * Ks, 4)}$.`, `$dK'/dK = 2\\tanh(4 \\times ${Ks}) = 2\\tanh ${sig(4 * Ks, 4)}$ です。`], [`That is $${sig(lam, 4)}$. ${Ks === 0.3047 ? 'At the fixed point this is the eigenvalue $\\lambda$, and $\\nu = \\ln2/\\ln\\lambda \\approx 1.34$.' : 'It exceeds 1 near the fixed point, so deviations from it grow: the fixed point is unstable.'}`, `これは $${sig(lam, 4)}$ です。${Ks === 0.3047 ? '固定点ではこれが固有値 $\\lambda$ で、$\\nu = \\ln2/\\ln\\lambda \\approx 1.34$ です。' : '固定点の近くでは 1 を超えるので、そこからのずれは大きくなります。固定点は不安定です。'}`]],
        set: setT(Ks),
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const K = r.pick([0.5, 0.75, 1, 1.25, 1.5]), n = r.int(2, 4), th = Math.pow(Math.tanh(K), 2 ** n), Kn = Math.atanh(th);
        return {
          q: [`In one dimension, decimating every other spin gives $\\tanh K' = \\tanh^2 K$. Starting from $K = ${K}$, what is the coupling after ${n} decimations (a rescaling by $${2 ** n}$)?`, `1 次元では 1 つおきのスピンを消去すると $\\tanh K' = \\tanh^2 K$ となります。$K = ${K}$ から始めて ${n} 回消去したあと（$${2 ** n}$ 倍の尺度変換）の結合はいくらですか。`],
          a: { type: 'num', v: Kn, rel: 0.01 },
          hint: ['Iterating squares $\\tanh K$ each time, so $\\tanh K_n = (\\tanh K)^{2^n}$.', '反復のたびに $\\tanh K$ が 2 乗されるので、$\\tanh K_n = (\\tanh K)^{2^n}$ です。'],
          sol: [[`$\\tanh ${K} = ${sig(Math.tanh(K), 4)}$, and $(${sig(Math.tanh(K), 4)})^{${2 ** n}} = ${sig(th, 4)}$.`, `$\\tanh ${K} = ${sig(Math.tanh(K), 4)}$ で、$(${sig(Math.tanh(K), 4)})^{${2 ** n}} = ${sig(th, 4)}$ です。`], [`$K_${n} = \\operatorname{artanh}(${sig(th, 4)}) = ${sig(Kn, 3)}$. The coupling always shrinks: the chain is disordered on long scales, with correlation length $\\xi = -1/\\ln\\tanh K$ in lattice units.`, `$K_${n} = \\operatorname{artanh}(${sig(th, 4)}) = ${sig(Kn, 3)}$ です。結合は常に小さくなり、鎖は長いスケールで無秩序です。相関長は格子単位で $\\xi = -1/\\ln\\tanh K$ です。`]],
        };
      }
      const K0 = r.pick([0.3, 0.31, 0.32, 0.33]), Ks = 0.3046889, lam = 2 * Math.tanh(4 * Ks), d0 = K0 - Ks, n = Math.ceil(Math.log(0.1 / Math.abs(d0)) / Math.log(lam));
      return {
        q: [`Linearize the Migdal–Kadanoff flow at $K^* = 0.3047$, where $\\lambda = 1.679$. Starting from $K_0 = ${K0}$, after how many steps does the linear estimate $|K_n - K^*| = \\lambda^n|K_0 - K^*|$ first exceed $0.1$?`, `ミグダル・カダノフの流れを $K^* = 0.3047$（$\\lambda = 1.679$）で線形化します。$K_0 = ${K0}$ から始めて、線形の見積もり $|K_n - K^*| = \\lambda^n|K_0 - K^*|$ が初めて $0.1$ を超えるのは何段階目ですか。`],
        a: { type: 'int', v: n },
        hint: ['Solve $\\lambda^n|K_0 - K^*| > 0.1$ for the smallest integer $n$.', '$\\lambda^n|K_0 - K^*| > 0.1$ を満たす最小の整数 $n$ を求めます。'],
        sol: [[`$|K_0 - K^*| = ${sig(Math.abs(d0), 3)}$, so we need $n > \\ln(0.1/${sig(Math.abs(d0), 3)})/\\ln 1.679 = ${sig(Math.log(0.1 / Math.abs(d0)) / Math.log(lam), 3)}$.`, `$|K_0 - K^*| = ${sig(Math.abs(d0), 3)}$ なので、$n > \\ln(0.1/${sig(Math.abs(d0), 3)})/\\ln 1.679 = ${sig(Math.log(0.1 / Math.abs(d0)) / Math.log(lam), 3)}$ が必要です。`], [`So $n = ${n}$ steps, a rescaling by $2^{${n}} = ${2 ** n}$: roughly the correlation length in lattice units, since $\\xi \\sim |K_0 - K^*|^{-\\nu}$. The closer to $K^*$, the more steps the flow lingers.`, `したがって $n = ${n}$ 段階、尺度にして $2^{${n}} = ${2 ** n}$ 倍で、$\\xi \\sim |K_0 - K^*|^{-\\nu}$ なので、これはおよそ格子単位での相関長です。$K^*$ に近いほど、流れは多くの段階とどまります。`]],
        set: setT(K0),
      };
    },
  ];
})();
