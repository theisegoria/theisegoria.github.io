'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, TAU = 2 * PI;
  const S1 = (y, xb) => y * y + (xb - y) ** 2;

  /* ---------------- pi-free-sum ---------------- */
  Q['pi-free-sum'] = [
    (r) => {
      const form = r.int(0, 1), xb = r.step(-2, 2, 0.1);
      if (form === 0) {
        const y = r.step(-2.5, 2.5, 0.1), S = S1(y, xb);
        return {
          q: [`A free particle of unit mass goes from $x = 0$ at $t = 0$ to $x_b = ${n(xb, 1)}$ at $t = 1$ along two straight legs meeting at $x = ${n(y, 1)}$ when $t = \\tfrac12$. What is the action $S = y^2 + (x_b - y)^2$? Three decimals.`, `質量 1 の自由粒子が、$t = 0$ に $x = 0$ から $t = 1$ に $x_b = ${n(xb, 1)}$ へ、$t = \\tfrac12$ で $x = ${n(y, 1)}$ で折れる 2 本の直線に沿って進みます。作用 $S = y^2 + (x_b - y)^2$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: S, tol: 6e-4 },
          hint: ['Each leg contributes $\\tfrac12 m v^2 \\times \\tfrac12$, with $v$ twice the displacement.', '各区間は $\\tfrac12 m v^2 \\times \\tfrac12$ を寄与し、$v$ は変位の 2 倍です。'],
          sol: [[`$S = ${n(y, 1)}^2 + (${n(xb, 1)} - ${n(y, 1)})^2 = ${n(y * y, 3)} + ${n((xb - y) ** 2, 3)}$.`, `$S = ${n(y, 1)}^2 + (${n(xb, 1)} - ${n(y, 1)})^2 = ${n(y * y, 3)} + ${n((xb - y) ** 2, 3)}$ です。`], [`$S = ${n(S, 3)}$, compared with $S_{\\rm cl} = x_b^2/2 = ${n((xb * xb) / 2, 3)}$ for the straight path.`, `$S = ${n(S, 3)}$ で、まっすぐな経路の $S_{\\rm cl} = x_b^2/2 = ${n((xb * xb) / 2, 3)}$ と比べられます。`]],
          set: { xb, y },
        };
      }
      return {
        q: [`For the same family of paths with $x_b = ${n(xb, 1)}$, where is the kink of the classical path, and what is its action? Give $(y_{\\rm cl}, S_{\\rm cl})$.`, `同じ経路の族で $x_b = ${n(xb, 1)}$ のとき、古典的な経路の折れ目はどこにあり、その作用はいくらですか。$(y_{\\rm cl}, S_{\\rm cl})$ を答えてください。`],
        a: { type: 'tuple', v: [xb / 2, (xb * xb) / 2], labels: ['$y_{\\rm cl}$', '$S_{\\rm cl}$'], tol: 0.002 },
        hint: ['Set $dS/dy = 0$.', '$dS/dy = 0$ とおきます。'],
        sol: [[`$dS/dy = 2y - 2(x_b - y) = 0$ gives $y = x_b/2 = ${n(xb / 2, 2)}$: no kink at all.`, `$dS/dy = 2y - 2(x_b - y) = 0$ より $y = x_b/2 = ${n(xb / 2, 2)}$ で、まったく折れていません。`], [`$S_{\\rm cl} = 2(x_b/2)^2 = ${n((xb * xb) / 2, 3)}$.`, `$S_{\\rm cl} = 2(x_b/2)^2 = ${n((xb * xb) / 2, 3)}$ です。`]],
        set: { xb, y: Math.round(50 * xb) / 100 },
      };
    },
    (r) => {
      const form = r.int(0, 2), h = r.step(0.05, 1, 0.01);
      if (form === 0) {
        const xb = r.step(-2, 2, 0.1), dy = r.step(0.1, 2, 0.05) * r.sign(), y = xb / 2 + dy, ph = (2 * dy * dy) / h;
        return {
          q: [`With $\\hbar = ${n(h, 2)}$ and $x_b = ${n(xb, 1)}$, by how many radians is the arrow of the path with kink $y = ${n(y, 2)}$ turned relative to the classical arrow? Two decimals.`, `$\\hbar = ${n(h, 2)}$、$x_b = ${n(xb, 1)}$ のとき、折れ目が $y = ${n(y, 2)}$ の経路の矢印は、古典的な経路の矢印から何ラジアン回っていますか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: ph, tol: 0.006, unit: ['rad', 'rad'] },
          hint: ['$S - S_{\\rm cl} = 2(y - x_b/2)^2$.', '$S - S_{\\rm cl} = 2(y - x_b/2)^2$ です。'],
          sol: [[`$S - S_{\\rm cl} = 2 \\times ${n(dy, 2)}^2 = ${n(2 * dy * dy, 4)}$.`, `$S - S_{\\rm cl} = 2 \\times ${n(dy, 2)}^2 = ${n(2 * dy * dy, 4)}$ です。`], [`Divided by $\\hbar$: $${n(ph, 2)}$ rad, ${n(ph / TAU, 2)} of a turn.`, `$\\hbar$ で割ると $${n(ph, 2)}$ rad で、${n(ph / TAU, 2)} 回転です。`]],
          set: Math.abs(y) <= 3 ? { h, xb, y: Math.round(y * 100) / 100 } : { h, xb },
        };
      }
      if (form === 1) return {
        q: [`With $\\hbar = ${n(h, 2)}$, how far either side of the classical kink do the arrows stay within a quarter turn of the classical one? Three decimals.`, `$\\hbar = ${n(h, 2)}$ のとき、古典的な経路の折れ目の両側どこまで、矢印は古典的な経路の矢印から 4 分の 1 回転以内にとどまりますか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: Math.sqrt((PI * h) / 4), tol: 6e-4, show: '\\sqrt{\\pi\\hbar/4}' },
        hint: ['Solve $2\\,\\delta y^2/\\hbar = \\pi/2$.', '$2\\,\\delta y^2/\\hbar = \\pi/2$ を解きます。'],
        sol: [[`$\\delta y^2 = \\pi\\hbar/4 = ${n((PI * h) / 4, 4)}$.`, `$\\delta y^2 = \\pi\\hbar/4 = ${n((PI * h) / 4, 4)}$ です。`], [`$\\delta y = ${n(Math.sqrt((PI * h) / 4), 3)}$: the band that does the adding up.`, `$\\delta y = ${n(Math.sqrt((PI * h) / 4), 3)}$ で、これが足し合わせを担う帯です。`]],
        set: { h },
      };
      const v = Math.sqrt((PI * h) / 2);
      return {
        q: [`What is the length of the sum of all arrows, $\\left|\\int e^{i(S - S_{\\rm cl})/\\hbar}dy\\right|$, for $\\hbar = ${n(h, 2)}$? Three decimals.`, `$\\hbar = ${n(h, 2)}$ のとき、すべての矢印の和の長さ $\\left|\\int e^{i(S - S_{\\rm cl})/\\hbar}dy\\right|$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 6e-4, show: '\\sqrt{\\pi\\hbar/2}' },
        hint: ['$\\int e^{i a u^2}du = \\sqrt{\\pi/a}\\,e^{i\\pi/4}$ for $a > 0$.', '$a > 0$ のとき $\\int e^{i a u^2}du = \\sqrt{\\pi/a}\\,e^{i\\pi/4}$ です。'],
        sol: [[`Here $a = 2/\\hbar = ${n(2 / h, 3)}$.`, `ここでは $a = 2/\\hbar = ${n(2 / h, 3)}$ です。`], [`Length $\\sqrt{\\pi/a} = \\sqrt{\\pi\\hbar/2} = ${n(v, 3)}$; it shrinks as $\\sqrt\\hbar$.`, `長さは $\\sqrt{\\pi/a} = \\sqrt{\\pi\\hbar/2} = ${n(v, 3)}$ で、$\\sqrt\\hbar$ のように小さくなります。`]],
        set: { h },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const xb = r.step(-2, 2, 0.2);
        return {
          q: [`For $x_b = ${n(xb, 1)}$, write $S(y) - S_{\\rm cl}$ as a function of the kink height $y$.`, `$x_b = ${n(xb, 1)}$ のとき、$S(y) - S_{\\rm cl}$ を折れ目の高さ $y$ の関数として書いてください。`],
          a: { type: 'expr', v: `2*(y - (${xb / 2}))^2`, vars: ['y'], dom: { y: [-2, 2] }, lhs: ['$S - S_{\\rm cl} =$', '$S - S_{\\rm cl} =$'] },
          hint: ['Expand $y^2 + (x_b - y)^2$ and complete the square.', '$y^2 + (x_b - y)^2$ を展開して平方完成します。'],
          sol: [[`$y^2 + (x_b - y)^2 = 2y^2 - 2x_by + x_b^2 = 2(y - x_b/2)^2 + x_b^2/2$.`, `$y^2 + (x_b - y)^2 = 2y^2 - 2x_by + x_b^2 = 2(y - x_b/2)^2 + x_b^2/2$ です。`], [`So $S - S_{\\rm cl} = 2(y - ${n(xb / 2, 2)})^2$: a parabola with zero slope at the classical path, which is what stationary means.`, `したがって $S - S_{\\rm cl} = 2(y - ${n(xb / 2, 2)})^2$ です。古典的な経路で傾きが 0 の放物線で、これが停留の意味です。`]],
          set: { xb },
        };
      }
      if (form === 1) {
        const h = r.step(0.05, 0.5, 0.01), xb = r.step(-2, 2, 0.1), d = Math.sqrt(PI * h);
        return {
          q: [`With $\\hbar = ${n(h, 2)}$ and $x_b = ${n(xb, 1)}$, find the kink height above the classical one at which the arrow has turned exactly one full turn. Three decimals.`, `$\\hbar = ${n(h, 2)}$、$x_b = ${n(xb, 1)}$ のとき、矢印がちょうど 1 回転する、古典的な経路より上の折れ目の高さを求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: xb / 2 + d, tol: 6e-4 },
          hint: ['Set $2(y - x_b/2)^2/\\hbar = 2\\pi$.', '$2(y - x_b/2)^2/\\hbar = 2\\pi$ とおきます。'],
          sol: [[`$(y - x_b/2)^2 = \\pi\\hbar = ${n(PI * h, 4)}$, so $y - x_b/2 = ${n(d, 4)}$.`, `$(y - x_b/2)^2 = \\pi\\hbar = ${n(PI * h, 4)}$ なので $y - x_b/2 = ${n(d, 4)}$ です。`], [`$y = ${n(xb / 2, 2)} + ${n(d, 4)} = ${n(xb / 2 + d, 3)}$.`, `$y = ${n(xb / 2, 2)} + ${n(d, 4)} = ${n(xb / 2 + d, 3)}$ です。`]],
          set: xb / 2 + d <= 3 ? { h, xb, y: Math.round((xb / 2 + d) * 100) / 100 } : { h, xb },
        };
      }
      const k = r.pick([4, 9, 16, 25, 100]);
      return {
        q: [`If $\\hbar$ is made $${k}$ times smaller, by what factor does the band of contributing kink heights narrow?`, `$\\hbar$ を $${k}$ 分の 1 にすると、寄与する折れ目の高さの帯は何分の 1 に狭まりますか。`],
        a: { type: 'num', v: Math.sqrt(k), rel: 0.002 },
        hint: ['The band half-width is $\\sqrt{\\pi\\hbar/4}$.', '帯の半幅は $\\sqrt{\\pi\\hbar/4}$ です。'],
        sol: [['The width scales as $\\sqrt\\hbar$.', '幅は $\\sqrt\\hbar$ に比例します。'], [`So it narrows by $\\sqrt{${k}} = ${n(Math.sqrt(k), 3)}$: halving the band needs $\\hbar$ four times smaller.`, `したがって $\\sqrt{${k}} = ${n(Math.sqrt(k), 3)}$ 分の 1 になります。帯を半分にするには $\\hbar$ を 4 分の 1 にする必要があります。`]],
      };
    },
  ];

  /* ---------------- pi-oscillator ---------------- */
  const xcl = (Tt, xa, xb, t) => (xa * Math.sin(Tt - t) + xb * Math.sin(t)) / Math.sin(Tt);
  Q['pi-oscillator'] = [
    (r) => {
      const form = r.int(0, 1), Tt = r.step(0.2, 3, 0.05);
      if (form === 0) {
        const N = r.int(2, 64);
        return {
          q: [`A time $T = ${n(Tt, 2)}$ is cut into $N = ${N}$ slices. How long is each slice, and how many intermediate positions are integrated over? Give $(\\varepsilon, N - 1)$.`, `時間 $T = ${n(Tt, 2)}$ を $N = ${N}$ 個に刻みます。各刻みの長さと、積分する中間の位置の数はいくらですか。$(\\varepsilon, N - 1)$ を答えてください。`],
          a: { type: 'tuple', v: [Tt / N, N - 1], labels: ['$\\varepsilon$', '$N - 1$'], tol: 0.0006 },
          hint: ['The end points are fixed; only the positions at the inner slice times are integrated.', '端点は固定されていて、積分するのは内側の刻みの時刻での位置だけです。'],
          sol: [[`$\\varepsilon = T/N = ${n(Tt, 2)}/${N} = ${n(Tt / N, 4)}$.`, `$\\varepsilon = T/N = ${n(Tt, 2)}/${N} = ${n(Tt / N, 4)}$ です。`], [`There are $${N - 1}$ inner times, one integral each.`, `内側の時刻は $${N - 1}$ 個あり、それぞれに積分が 1 つあります。`]],
          set: { T: Tt, N },
        };
      }
      const m = 1 / Math.sqrt(TAU * Math.sin(Tt));
      return {
        q: [`In units $m = \\hbar = \\omega = 1$, what is $|K| = (2\\pi\\sin T)^{-1/2}$ for the oscillator at $T = ${n(Tt, 2)}$? Four decimals.`, `$m = \\hbar = \\omega = 1$ の単位で、$T = ${n(Tt, 2)}$ での振動子の $|K| = (2\\pi\\sin T)^{-1/2}$ はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: m, tol: 6e-5 },
        hint: ['Use radians for the sine.', '正弦はラジアンで計算します。'],
        sol: [[`$\\sin ${n(Tt, 2)} = ${n(Math.sin(Tt), 5)}$.`, `$\\sin ${n(Tt, 2)} = ${n(Math.sin(Tt), 5)}$ です。`], [`$|K| = (2\\pi \\times ${n(Math.sin(Tt), 5)})^{-1/2} = ${n(m, 4)}$, the same at every end point.`, `$|K| = (2\\pi \\times ${n(Math.sin(Tt), 5)})^{-1/2} = ${n(m, 4)}$ で、どの終点でも同じです。`]],
        set: { T: Tt },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N0 = r.pick([4, 6, 8]), e0 = r.step(0.02, 0.08, 0.001), N1 = N0 * r.pick([2, 3, 4, 8]), e1 = e0 * (N0 / N1) ** 2;
        return {
          q: [`With $N = ${N0}$ slices the propagator is off by $${n(e0, 3)}$ (relative). Assuming second-order convergence, what is the error with $N = ${N1}$? Three significant figures.`, `$N = ${N0}$ 個の刻みで、伝播関数の相対誤差は $${n(e0, 3)}$ です。2 次の収束を仮定すると、$N = ${N1}$ での誤差はいくらですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: e1, rel: 0.006 },
          hint: ['Error $\\propto 1/N^2$.', '誤差は $1/N^2$ に比例します。'],
          sol: [[`The factor is $(${N0}/${N1})^2 = ${n((N0 / N1) ** 2, 5)}$.`, `倍率は $(${N0}/${N1})^2 = ${n((N0 / N1) ** 2, 5)}$ です。`], [`Error $= ${sig(e1, 3)}$.`, `誤差は $${sig(e1, 3)}$ です。`]],
          set: N1 <= 64 ? { N: N1 } : undefined,
        };
      }
      if (form === 1) {
        const Tt = r.step(0.5, 2.5, 0.05), xa = r.step(-2, 2, 0.1), xb = r.step(-3, 3, 0.1), t = Tt / 2, v = xcl(Tt, xa, xb, t);
        return {
          q: [`The oscillator ($\\omega = 1$) goes from $x_a = ${n(xa, 1)}$ to $x_b = ${n(xb, 1)}$ in time $T = ${n(Tt, 2)}$. Where is it on the classical path at $t = T/2$? Three decimals.`, `振動子（$\\omega = 1$）が、時間 $T = ${n(Tt, 2)}$ で $x_a = ${n(xa, 1)}$ から $x_b = ${n(xb, 1)}$ へ行きます。$t = T/2$ で古典的な経路のどこにありますか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 6e-4 },
          hint: ['$x(t) = [x_a\\sin(T - t) + x_b\\sin t]/\\sin T$.', '$x(t) = [x_a\\sin(T - t) + x_b\\sin t]/\\sin T$ です。'],
          sol: [[`At $t = T/2$ both sines equal $\\sin(T/2) = ${n(Math.sin(t), 5)}$.`, `$t = T/2$ では、2 つの正弦はどちらも $\\sin(T/2) = ${n(Math.sin(t), 5)}$ です。`], [`$x = (${n(xa, 1)} + ${n(xb, 1)})\\sin(T/2)/\\sin T = ${n(v, 3)}$.`, `$x = (${n(xa, 1)} + ${n(xb, 1)})\\sin(T/2)/\\sin T = ${n(v, 3)}$ です。`]],
          set: { T: Tt, xa, xb },
        };
      }
      const Tt = r.step(0.3, 2.8, 0.05), a = Math.cos(Tt) / (2 * Math.sin(Tt));
      return {
        q: [`In the exact oscillator propagator, the phase contains $\\alpha x_b^2$. What is $\\alpha$ at $T = ${n(Tt, 2)}$ ($m = \\hbar = \\omega = 1$)? Four decimals.`, `厳密な振動子の伝播関数の位相には $\\alpha x_b^2$ が含まれます。$T = ${n(Tt, 2)}$ での $\\alpha$ はいくらですか（$m = \\hbar = \\omega = 1$）。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: a, tol: 6e-5 },
        hint: ['$\\alpha = \\cos T/(2\\sin T)$.', '$\\alpha = \\cos T/(2\\sin T)$ です。'],
        sol: [[`$\\cos ${n(Tt, 2)} = ${n(Math.cos(Tt), 5)}$, $\\sin ${n(Tt, 2)} = ${n(Math.sin(Tt), 5)}$.`, `$\\cos ${n(Tt, 2)} = ${n(Math.cos(Tt), 5)}$、$\\sin ${n(Tt, 2)} = ${n(Math.sin(Tt), 5)}$ です。`], [`$\\alpha = ${n(a, 4)}$${a < 0 ? ', negative beyond a quarter period' : ''}.`, `$\\alpha = ${n(a, 4)}$ です。${a < 0 ? '4 分の 1 周期を超えると負になります。' : ''}`]],
        set: { T: Tt },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the coefficient $\\alpha(T)$ of $x_b^2$ in the phase of the exact oscillator propagator ($m = \\hbar = \\omega = 1$).', '厳密な振動子の伝播関数の位相での $x_b^2$ の係数 $\\alpha(T)$ を書いてください（$m = \\hbar = \\omega = 1$）。'],
        a: { type: 'expr', v: 'cos(T)/(2*sin(T))', vars: ['T'], dom: { T: [0.3, 2.8] }, lhs: ['$\\alpha(T) =$', '$\\alpha(T) =$'] },
        hint: ['The classical action is $\\frac{1}{2\\sin T}[(x_a^2 + x_b^2)\\cos T - 2x_ax_b]$.', '古典的な作用は $\\frac{1}{2\\sin T}[(x_a^2 + x_b^2)\\cos T - 2x_ax_b]$ です。'],
        sol: [['The phase is $S_{\\rm cl}/\\hbar$, read off the $x_b^2$ term.', '位相は $S_{\\rm cl}/\\hbar$ で、その $x_b^2$ の項を読み取ります。'], ['$\\alpha = \\cos T/(2\\sin T) = \\tfrac12\\cot T$; as $T \\to 0$ it becomes $1/2T$, the free particle.', '$\\alpha = \\cos T/(2\\sin T) = \\tfrac12\\cot T$ で、$T \\to 0$ では自由粒子の $1/2T$ になります。']],
      };
      if (form === 1) {
        const e4 = r.step(0.03, 0.09, 0.001), tgt = r.pick([1e-2, 3e-3, 1e-3, 3e-4]), N = Math.ceil(4 * Math.sqrt(e4 / tgt));
        return {
          q: [`With 4 slices the error is $${n(e4, 3)}$. How many slices are needed to bring it below $${n(tgt, 4)}$, assuming the error falls as $1/N^2$?`, `4 個の刻みで誤差は $${n(e4, 3)}$ です。誤差が $1/N^2$ のように減るとすると、$${n(tgt, 4)}$ より小さくするには刻みがいくつ必要ですか。`],
          a: { type: 'int', v: N },
          hint: ['Solve $e_4 (4/N)^2 < $ target and round up.', '$e_4 (4/N)^2 < $ 目標 を解いて切り上げます。'],
          sol: [[`$N > 4\\sqrt{${n(e4, 3)}/${n(tgt, 4)}} = ${n(4 * Math.sqrt(e4 / tgt), 3)}$.`, `$N > 4\\sqrt{${n(e4, 3)}/${n(tgt, 4)}} = ${n(4 * Math.sqrt(e4 / tgt), 3)}$ です。`], [`So $N = ${N}$ slices.`, `したがって刻みは $N = ${N}$ 個です。`]],
          set: N <= 64 ? { N } : undefined,
        };
      }
      const t1 = r.step(0.1, 1, 0.05), t2 = r.step(0.1, 1, 0.05), a = 1 / (2 * (t1 + t2));
      return {
        q: [`Compose two free-particle kernels of durations $${n(t1, 2)}$ and $${n(t2, 2)}$ by integrating over the middle point. What is the coefficient of $x_b^2$ in the phase of the result ($m = \\hbar = 1$)? Four decimals.`, `長さ $${n(t1, 2)}$ と $${n(t2, 2)}$ の自由粒子の 2 つの核を、中間の点について積分してつなぎます。結果の位相での $x_b^2$ の係数はいくらですか（$m = \\hbar = 1$）。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: a, tol: 6e-5 },
        hint: ['The free kernel over time $t$ has phase $(x_b - x_a)^2/2t$, and composing two must give the kernel over the total time.', '時間 $t$ の自由粒子の核の位相は $(x_b - x_a)^2/2t$ で、2 つをつなぐと全体の時間の核になるはずです。'],
        sol: [[`The Gaussian integral over the middle point gives the free kernel for $T = ${n(t1, 2)} + ${n(t2, 2)} = ${n(t1 + t2, 2)}$.`, `中間の点についてのガウス積分は、$T = ${n(t1, 2)} + ${n(t2, 2)} = ${n(t1 + t2, 2)}$ の自由粒子の核を与えます。`], [`Coefficient $1/2T = ${n(a, 4)}$: the composition law of the path integral.`, `係数は $1/2T = ${n(a, 4)}$ で、経路積分の合成則です。`]],
      };
    },
  ];

  /* ---------------- pi-classical-limit ---------------- */
  const S3 = (y1, y2) => 1.5 * (y1 * y1 + (y2 - y1) ** 2 + (1 - y2) ** 2);
  Q['pi-classical-limit'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const y1 = r.step(-1, 2.5, 0.1), y2 = r.step(-1, 2.5, 0.1), S = S3(y1, y2);
        return {
          q: [`A free path (unit mass) runs from $x = 0$ at $t = 0$ to $x = 1$ at $t = 1$ with corners at $x = ${n(y1, 1)}$ ($t = \\tfrac13$) and $x = ${n(y2, 1)}$ ($t = \\tfrac23$). What is its action $\\tfrac32[y_1^2 + (y_2 - y_1)^2 + (1 - y_2)^2]$? Three decimals.`, `質量 1 の自由な経路が、$t = 0$ に $x = 0$ から $t = 1$ に $x = 1$ へ、$x = ${n(y1, 1)}$（$t = \\tfrac13$）と $x = ${n(y2, 1)}$（$t = \\tfrac23$）に角をもって進みます。作用 $\\tfrac32[y_1^2 + (y_2 - y_1)^2 + (1 - y_2)^2]$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: S, tol: 6e-4 },
          hint: ['Each third of the journey contributes $\\tfrac12 v^2 \\times \\tfrac13$ with $v = 3\\,\\Delta x$.', '行程の 3 分の 1 ずつが $\\tfrac12 v^2 \\times \\tfrac13$ を寄与し、$v = 3\\,\\Delta x$ です。'],
          sol: [[`$y_1^2 + (y_2 - y_1)^2 + (1 - y_2)^2 = ${n(y1 * y1, 3)} + ${n((y2 - y1) ** 2, 3)} + ${n((1 - y2) ** 2, 3)} = ${n(S / 1.5, 3)}$.`, `$y_1^2 + (y_2 - y_1)^2 + (1 - y_2)^2 = ${n(y1 * y1, 3)} + ${n((y2 - y1) ** 2, 3)} + ${n((1 - y2) ** 2, 3)} = ${n(S / 1.5, 3)}$ です。`], [`$S = 1.5 \\times ${n(S / 1.5, 3)} = ${n(S, 3)}$, against $S_{\\rm cl} = 0.5$.`, `$S = 1.5 \\times ${n(S / 1.5, 3)} = ${n(S, 3)}$ で、$S_{\\rm cl} = 0.5$ と比べられます。`]],
          set: { grav: 0, p1: y1, p2: y2 },
        };
      }
      return {
        q: ['For the free two-corner paths from $x = 0$ to $x = 1$ in unit time, where are the corners of the path of stationary action? Give $(y_1, y_2)$.', '単位時間で $x = 0$ から $x = 1$ へ行く、2 つの角をもつ自由な経路について、作用が停留する経路の角はどこにありますか。$(y_1, y_2)$ を答えてください。'],
        a: { type: 'tuple', v: [1 / 3, 2 / 3], labels: ['$y_1$', '$y_2$'], tol: 0.002 },
        hint: ['Set both partial derivatives of $S$ to zero.', '$S$ の 2 つの偏導関数をどちらも 0 とおきます。'],
        sol: [['$\\partial S/\\partial y_1 = 3(2y_1 - y_2) = 0$ and $\\partial S/\\partial y_2 = 3(2y_2 - y_1 - 1) = 0$.', '$\\partial S/\\partial y_1 = 3(2y_1 - y_2) = 0$、$\\partial S/\\partial y_2 = 3(2y_2 - y_1 - 1) = 0$ です。'], ['So $y_1 = \\tfrac13$, $y_2 = \\tfrac23$: the corners sit on the straight line, and the path has no corners at all.', 'したがって $y_1 = \\tfrac13$、$y_2 = \\tfrac23$ で、角は直線の上にあり、経路にはまったく角がありません。']],
        set: { grav: 0, p1: 0.33, p2: 0.67 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const d1 = r.step(-1, 1, 0.1), d2 = r.step(-1, 1, 0.1), h = r.step(0.1, 2, 0.05), dS = 3 * (d1 * d1 - d1 * d2 + d2 * d2), ph = dS / h;
        return {
          q: [`A free path's corners are displaced from the classical ones by $\\delta_1 = ${n(d1, 1)}$, $\\delta_2 = ${n(d2, 1)}$. With $\\hbar = ${n(h, 2)}$, what is the phase difference $(S - S_{\\rm cl})/\\hbar$? In radians, two decimals.`, `自由な経路の角が、古典的な角から $\\delta_1 = ${n(d1, 1)}$、$\\delta_2 = ${n(d2, 1)}$ だけずれています。$\\hbar = ${n(h, 2)}$ のとき、位相差 $(S - S_{\\rm cl})/\\hbar$ はいくらですか。ラジアンで、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: ph, tol: 0.006, unit: ['rad', 'rad'] },
          hint: ['$S - S_{\\rm cl} = 3(\\delta_1^2 - \\delta_1\\delta_2 + \\delta_2^2)$.', '$S - S_{\\rm cl} = 3(\\delta_1^2 - \\delta_1\\delta_2 + \\delta_2^2)$ です。'],
          sol: [[`$S - S_{\\rm cl} = 3(${n(d1 * d1, 2)} - (${n(d1 * d2, 2)}) + ${n(d2 * d2, 2)}) = ${n(dS, 3)}$.`, `$S - S_{\\rm cl} = 3(${n(d1 * d1, 2)} - (${n(d1 * d2, 2)}) + ${n(d2 * d2, 2)}) = ${n(dS, 3)}$ です。`], [`Divided by $\\hbar$: $${n(ph, 2)}$ rad.`, `$\\hbar$ で割ると $${n(ph, 2)}$ rad です。`]],
          set: { grav: 0, h, p1: Math.round((1 / 3 + d1) * 100) / 100, p2: Math.round((2 / 3 + d2) * 100) / 100 },
        };
      }
      const g = r.step(1, 12, 0.5), x1 = 1 / 3 + (g / 2) * (2 / 9), x2 = 2 / 3 + (g / 2) * (2 / 9);
      return {
        q: [`In uniform gravity $g = ${n(g, 1)}$ (force $-g$ per unit mass), a particle goes from $x = 0$ to $x = 1$ in unit time. Where is it at $t = \\tfrac13$ and $t = \\tfrac23$? Give $(x_1, x_2)$, three decimals.`, `一様な重力 $g = ${n(g, 1)}$（単位質量あたりの力 $-g$）の中で、粒子が単位時間で $x = 0$ から $x = 1$ へ行きます。$t = \\tfrac13$ と $t = \\tfrac23$ でどこにありますか。$(x_1, x_2)$ を小数第 3 位まで答えてください。`],
        a: { type: 'tuple', v: [x1, x2], labels: ['$x_1$', '$x_2$'], tol: 6e-4 },
        hint: ['$x(t) = t + \\tfrac g2\\,t(1 - t)$ meets both end conditions.', '$x(t) = t + \\tfrac g2\\,t(1 - t)$ は両端の条件を満たします。'],
        sol: [[`$t(1 - t) = \\tfrac29$ at both times, so each point is lifted by $\\tfrac g2\\cdot\\tfrac29 = ${n(g / 9, 4)}$.`, `どちらの時刻でも $t(1 - t) = \\tfrac29$ なので、各点は $\\tfrac g2\\cdot\\tfrac29 = ${n(g / 9, 4)}$ だけ持ち上がります。`], [`$(x_1, x_2) = (${n(x1, 3)}, ${n(x2, 3)})$: exactly where the bottom of the action bowl moves.`, `$(x_1, x_2) = (${n(x1, 3)}, ${n(x2, 3)})$ で、作用のお椀の底がちょうどそこに移ります。`]],
        set: g === 6 ? { grav: 1, p1: 1, p2: 1.33 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.pick([-1, 0, 1, 2]), k = 3 * (1 - c + c * c);
        return {
          q: [`Move away from the classical corners along $\\delta_2 = ${c}\\,\\delta_1$ with $\\delta_1 = s$. Write $S - S_{\\rm cl}$ as a function of $s$ (free particle).`, `古典的な角から $\\delta_1 = s$、$\\delta_2 = ${c}\\,\\delta_1$ の向きに離れます。$S - S_{\\rm cl}$ を $s$ の関数として書いてください（自由粒子）。`],
          a: { type: 'expr', v: `${k}*s^2`, vars: ['s'], dom: { s: [-1, 1] }, lhs: ['$S - S_{\\rm cl} =$', '$S - S_{\\rm cl} =$'] },
          hint: ['Substitute into $3(\\delta_1^2 - \\delta_1\\delta_2 + \\delta_2^2)$.', '$3(\\delta_1^2 - \\delta_1\\delta_2 + \\delta_2^2)$ に代入します。'],
          sol: [[`$3\\bigl(1 - (${c}) + (${c})^2\\bigr)s^2 = 3 \\times ${1 - c + c * c}\\,s^2$.`, `$3\\bigl(1 - (${c}) + (${c})^2\\bigr)s^2 = 3 \\times ${1 - c + c * c}\\,s^2$ です。`], [`$S - S_{\\rm cl} = ${k}s^2$: ${c === 1 ? 'the shallowest direction of the bowl, where paths stay coherent longest.' : c === -1 ? 'the steepest direction of the bowl.' : 'an intermediate direction.'}`, `$S - S_{\\rm cl} = ${k}s^2$ です。${c === 1 ? 'お椀の最も緩やかな向きで、経路の位相が最も長くそろいます。' : c === -1 ? 'お椀の最も急な向きです。' : '中間の向きです。'}`]],
        };
      }
      if (form === 1) {
        const h = r.step(0.1, 2, 0.05), s = Math.sqrt((PI * h) / 6);
        return {
          q: [`Moving along $\\delta_1 = s$, $\\delta_2 = 0$, at what $s$ does the phase $(S - S_{\\rm cl})/\\hbar$ reach a quarter turn, for $\\hbar = ${n(h, 2)}$? Three decimals.`, `$\\delta_1 = s$、$\\delta_2 = 0$ に沿って動くとき、$\\hbar = ${n(h, 2)}$ で位相 $(S - S_{\\rm cl})/\\hbar$ が 4 分の 1 回転に達する $s$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: s, tol: 6e-4, show: '\\sqrt{\\pi\\hbar/6}' },
          hint: ['Along this line $S - S_{\\rm cl} = 3s^2$.', 'この線に沿って $S - S_{\\rm cl} = 3s^2$ です。'],
          sol: [[`$3s^2/\\hbar = \\pi/2$, so $s^2 = \\pi\\hbar/6 = ${n((PI * h) / 6, 4)}$.`, `$3s^2/\\hbar = \\pi/2$ なので、$s^2 = \\pi\\hbar/6 = ${n((PI * h) / 6, 4)}$ です。`], [`$s = ${n(s, 3)}$: the coherent patch has a size proportional to $\\sqrt\\hbar$.`, `$s = ${n(s, 3)}$ で、位相のそろった領域の大きさは $\\sqrt\\hbar$ に比例します。`]],
          set: { grav: 0, h, p1: Math.round((1 / 3 + s) * 100) / 100, p2: 0.67 },
        };
      }
      return {
        q: ['As $\\hbar \\to 0$, which paths still contribute to the sum?', '$\\hbar \\to 0$ のとき、和に寄与し続けるのはどの経路ですか。'],
        a: { type: 'choice', opts: [['Only paths ever closer to the one of stationary action', '停留作用の経路にますます近い経路だけ'], ['Only paths of least kinetic energy', '運動エネルギーが最小の経路だけ'], ['All paths equally, since each has the same size', 'どの経路も同じ大きさなので、すべてが等しく'], ['Only the straight line between the end points', '端点を結ぶ直線だけ']], v: 0 },
        hint: ['Look at where the phase changes slowly from one path to the next.', '位相が経路ごとにゆっくりとしか変わらないところを見ます。'],
        sol: [['Away from a stationary point, the phase changes by more and more turns between neighboring paths as $\\hbar$ shrinks, so they cancel.', '停留点から離れたところでは、$\\hbar$ が小さくなるにつれ、隣り合う経路の位相がますます多く回転して異なるので、打ち消し合います。'], ['Only a bundle of width $\\propto\\sqrt\\hbar$ around the stationary path survives; with gravity that path is a parabola, not a straight line.', '停留する経路の周りの幅 $\\propto\\sqrt\\hbar$ の束だけが残ります。重力があると、その経路は直線ではなく放物線です。']],
        set: { h: 0.1 },
      };
    },
  ];
})();
