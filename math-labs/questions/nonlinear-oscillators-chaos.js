'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI;
  const f2 = (x) => n(x, 2), f3 = (x) => n(x, 3), f4 = (x) => n(x, 4);
  const yes = ['Yes', 'はい'], no = ['No', 'いいえ'];
  // harmonic-balance amplitudes of the Duffing oscillator (number of positive roots of the cubic in A^2)
  const hbCount = (b, d, g, w) => { const k = 1 - w * w, c3 = (0.75 * b) ** 2, c2 = 1.5 * b * k, c1 = k * k + (d * w) ** 2, c0 = -g * g, Pp = (s) => ((c3 * s + c2) * s + c1) * s + c0; let cnt = 0, prev = Pp(0); for (let i = 1; i <= 40000; i++) { const s = (i / 40000) * 40, v = Pp(s); if ((v < 0) !== (prev < 0)) cnt++; prev = v; } return cnt; };

  /* ---------------- noc-duffing ---------------- */
  Q['noc-duffing'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b = r.pick([0.2, 0.3, 0.5, 1]), A = r.pick([0.5, 1, 1.5, 2]), w = Math.sqrt(1 + 0.75 * b * A * A);
        return {
          q: [`For $\\ddot x + x + ${n(b)}x^3 = 0$, what is the backbone frequency $\\omega_b = \\sqrt{1 + \\tfrac34\\beta A^2}$ at amplitude $A = ${n(A)}$?`, `$\\ddot x + x + ${n(b)}x^3 = 0$ で、振幅 $A = ${n(A)}$ での背骨曲線の振動数 $\\omega_b = \\sqrt{1 + \\tfrac34\\beta A^2}$ はいくつですか。`],
          a: { type: 'num', v: w },
          hint: ['Substitute $\\beta$ and $A$.', '$\\beta$ と $A$ を代入します。'],
          sol: [[`$\\omega_b = \\sqrt{1 + 0.75\\times${n(b)}\\times${n(A * A)}} = \\sqrt{${f4(1 + 0.75 * b * A * A)}}$.`, `$\\omega_b = \\sqrt{1 + 0.75\\times${n(b)}\\times${n(A * A)}} = \\sqrt{${f4(1 + 0.75 * b * A * A)}}$ です。`], [`$= ${f4(w)}$: the stiffening spring oscillates faster at larger amplitude, which is why the resonance peak leans to the right.`, `$= ${f4(w)}$ です。硬くなるばねは大きな振幅で速く振動するので、共鳴の山は右へ傾きます。`]],
          set: { b },
        };
      }
      if (form === 1) {
        const d = r.pick([0.1, 0.2]), g = r.pick([0.1, 0.2, 0.25]), w = r.pick([0.6, 0.8, 1, 1.2, 1.5]), A = g / Math.hypot(1 - w * w, d * w);
        return {
          q: [`With no cubic term ($\\beta = 0$), $\\delta = ${n(d)}$ and $\\gamma = ${n(g)}$, what is the steady amplitude at $\\omega = ${n(w)}$?`, `3 次の項がなく（$\\beta = 0$）、$\\delta = ${n(d)}$、$\\gamma = ${n(g)}$ のとき、$\\omega = ${n(w)}$ での定常振幅はいくつですか。`],
          a: { type: 'num', v: A },
          hint: ['The linear resonance curve is $A = \\gamma/\\sqrt{(1-\\omega^2)^2 + (\\delta\\omega)^2}$.', '線形の共鳴曲線は $A = \\gamma/\\sqrt{(1-\\omega^2)^2 + (\\delta\\omega)^2}$ です。'],
          sol: [[`$(1 - ${n(w * w)})^2 + (${n(d * w)})^2 = ${f4((1 - w * w) ** 2 + (d * w) ** 2)}$.`, `$(1 - ${n(w * w)})^2 + (${n(d * w)})^2 = ${f4((1 - w * w) ** 2 + (d * w) ** 2)}$ です。`], [`$A = ${n(g)}/${f4(Math.hypot(1 - w * w, d * w))} = ${f3(A)}$.${w === 1 ? ' At $\\omega = 1$ only damping limits it: $A = \\gamma/\\delta$.' : ''}`, `$A = ${n(g)}/${f4(Math.hypot(1 - w * w, d * w))} = ${f3(A)}$ です。${w === 1 ? '$\\omega = 1$ では減衰だけが振幅を抑え、$A = \\gamma/\\delta$ です。' : ''}`]],
          set: { b: 0, d, g, w },
        };
      }
      return {
        q: ['In $\\cos^3u = a\\cos u + b\\cos3u$, what is $a$, the part that stays at the drive frequency in harmonic balance?', '$\\cos^3u = a\\cos u + b\\cos3u$ で、調和平衡で駆動の振動数に残る部分 $a$ はいくつですか。'],
        a: { type: 'num', v: 0.75, show: '3/4' },
        hint: ['Write $\\cos u = (e^{iu} + e^{-iu})/2$ and cube.', '$\\cos u = (e^{iu} + e^{-iu})/2$ と書いて 3 乗します。'],
        sol: [['$\\cos^3u = \\tfrac18(e^{3iu} + 3e^{iu} + 3e^{-iu} + e^{-3iu}) = \\tfrac34\\cos u + \\tfrac14\\cos3u$.', '$\\cos^3u = \\tfrac18(e^{3iu} + 3e^{iu} + 3e^{-iu} + e^{-3iu}) = \\tfrac34\\cos u + \\tfrac14\\cos3u$ です。'], ['So $a = 3/4$: the cubic force on $A\\cos u$ acts like an extra stiffness $\\tfrac34\\beta A^2$, which is where the backbone comes from.', 'したがって $a = 3/4$ です。$A\\cos u$ にかかる 3 次の力は余分な硬さ $\\tfrac34\\beta A^2$ のように働き、これが背骨曲線の由来です。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b = r.pick([0.3, 0.5]), d = 0.1, A = r.pick([0.5, 1, 1.5]), w = r.pick([1, 1.2, 1.4]), g = A * Math.sqrt((1 - w * w + 0.75 * b * A * A) ** 2 + (d * w) ** 2);
        return {
          q: [`For the Duffing oscillator with $\\beta = ${n(b)}$ and $\\delta = 0.1$, what drive amplitude $\\gamma$ gives a harmonic-balance response of amplitude $A = ${n(A)}$ at $\\omega = ${n(w)}$?`, `$\\beta = ${n(b)}$、$\\delta = 0.1$ のダフィング振動子で、$\\omega = ${n(w)}$ で調和平衡の応答の振幅を $A = ${n(A)}$ にする駆動の振幅 $\\gamma$ はいくつですか。`],
          a: { type: 'num', v: g },
          hint: ['Read the frequency response backward: $\\gamma = A\\sqrt{(1-\\omega^2+\\tfrac34\\beta A^2)^2 + (\\delta\\omega)^2}$.', '振動数応答を逆に読みます。$\\gamma = A\\sqrt{(1-\\omega^2+\\tfrac34\\beta A^2)^2 + (\\delta\\omega)^2}$ です。'],
          sol: [[`$1 - ${n(w * w)} + 0.75\\times${n(b)}\\times${n(A * A)} = ${f4(1 - w * w + 0.75 * b * A * A)}$ and $\\delta\\omega = ${n(d * w)}$.`, `$1 - ${n(w * w)} + 0.75\\times${n(b)}\\times${n(A * A)} = ${f4(1 - w * w + 0.75 * b * A * A)}$、$\\delta\\omega = ${n(d * w)}$ です。`], [`$\\gamma = ${n(A)}\\times${f4(Math.sqrt((1 - w * w + 0.75 * b * A * A) ** 2 + (d * w) ** 2))} = ${f4(g)}$. Unlike the linear case, the same $\\gamma$ may also allow other amplitudes at this $\\omega$.`, `$\\gamma = ${n(A)}\\times${f4(Math.sqrt((1 - w * w + 0.75 * b * A * A) ** 2 + (d * w) ** 2))} = ${f4(g)}$ です。線形の場合と違い、同じ $\\gamma$ でこの $\\omega$ にほかの振幅もありえます。`]],
        };
      }
      if (form === 1) {
        const b = r.pick([0.3, 0.5, 1]), d = r.pick([0.1, 0.2]), A = r.pick([1, 1.5, 2]), w = Math.sqrt(1 + 0.75 * b * A * A - (d * d) / 2);
        return {
          q: [`The response peak of a Duffing oscillator ($\\beta = ${n(b)}$, $\\delta = ${n(d)}$) reaches $A = ${n(A)}$. At what drive frequency is the peak? (At the peak, $\\omega^2 = 1 + \\tfrac34\\beta A^2 - \\tfrac12\\delta^2$.)`, `ダフィング振動子（$\\beta = ${n(b)}$、$\\delta = ${n(d)}$）の応答の山が $A = ${n(A)}$ に達します。山の駆動振動数はいくつですか（山では $\\omega^2 = 1 + \\tfrac34\\beta A^2 - \\tfrac12\\delta^2$ です）。`],
          a: { type: 'num', v: w },
          hint: ['The peak is where $A$ is stationary in $\\omega$ at fixed $A$: differentiate the bracket.', '山では $A$ を固定したとき括弧の中が $\\omega$ について停留します。括弧を微分します。'],
          sol: [[`$\\omega^2 = 1 + ${f4(0.75 * b * A * A)} - ${f4((d * d) / 2)} = ${f4(w * w)}$.`, `$\\omega^2 = 1 + ${f4(0.75 * b * A * A)} - ${f4((d * d) / 2)} = ${f4(w * w)}$ です。`], [`$\\omega = ${f4(w)}$, just left of the backbone $${f4(Math.sqrt(1 + 0.75 * b * A * A))}$: damping shifts the peak slightly down.`, `$\\omega = ${f4(w)}$ で、背骨曲線の $${f4(Math.sqrt(1 + 0.75 * b * A * A))}$ のすぐ左です。減衰が山をわずかに下げます。`]],
        };
      }
      const w = r.pick([0.8, 1.0, 1.25, 1.3, 1.6, 2.0]), cnt = hbCount(0.3, 0.1, 0.25, w);
      return {
        q: [`With $\\beta = 0.3$, $\\delta = 0.1$, $\\gamma = 0.25$, how many steady amplitudes does harmonic balance give at $\\omega = ${n(w)}$ (stable and unstable together)?`, `$\\beta = 0.3$、$\\delta = 0.1$、$\\gamma = 0.25$ で、$\\omega = ${n(w)}$ では調和平衡は定常振幅をいくつ与えますか（安定と不安定を合わせて）。`],
        a: { type: 'int', v: cnt },
        hint: ['Look at the figure: between the two folds the curve passes three times over the same $\\omega$.', '図を見てください。2 つの折れ目の間では、曲線は同じ $\\omega$ の上を 3 回通ります。'],
        sol: [[`The folds of this curve are near $\\omega \\approx 1.18$ and $1.33$.`, `この曲線の折れ目は $\\omega \\approx 1.18$ と $1.33$ の付近です。`], [cnt === 3 ? `$\\omega = ${n(w)}$ lies between them, so there are 3: two stable responses and the unstable one between them.` : `$\\omega = ${n(w)}$ lies outside them, so the cubic in $A^2$ has a single positive root: the response is unique.`, cnt === 3 ? `$\\omega = ${n(w)}$ はその間にあるので 3 つです。2 つの安定な応答とその間の不安定なものです。` : `$\\omega = ${n(w)}$ はその外にあるので、$A^2$ の 3 次式の正の根は 1 つで、応答はただ 1 つです。`]],
        set: { w, g: 0.25, b: 0.3, d: 0.1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b = r.pick([0.2, 0.4, 0.8]);
        return {
          q: [`For $\\ddot x + x + ${n(b)}x^3 = 0$, give the harmonic-balance frequency of free oscillation as a function of the amplitude $A$.`, `$\\ddot x + x + ${n(b)}x^3 = 0$ について、自由振動の調和平衡での振動数を振幅 $A$ の関数として答えてください。`],
          a: { type: 'expr', v: `sqrt(1+0.75*${b}*A^2)`, vars: ['A'], dom: { A: [0.2, 2] }, lhs: ['$\\omega_b(A) =$', '$\\omega_b(A) =$'] },
          hint: ['Put $x = A\\cos\\omega t$ and keep only the $\\cos\\omega t$ terms.', '$x = A\\cos\\omega t$ とおき、$\\cos\\omega t$ の項だけを残します。'],
          sol: [[`$-\\omega^2A + A + ${n(b)}\\cdot\\tfrac34A^3 = 0$ from the $\\cos\\omega t$ terms.`, `$\\cos\\omega t$ の項から $-\\omega^2A + A + ${n(b)}\\cdot\\tfrac34A^3 = 0$ です。`], [`$\\omega_b(A) = \\sqrt{1 + ${n(0.75 * b)}A^2}$, the backbone along which the driven resonance leans.`, `$\\omega_b(A) = \\sqrt{1 + ${n(0.75 * b)}A^2}$ で、駆動された共鳴が沿って傾く背骨曲線です。`]],
          set: { b },
        };
      }
      if (form === 1) {
        const d = r.pick([0.1, 0.2]), g = r.pick([0.1, 0.2, 0.3]), wD = r.pick([0.5, 0.8, 1.5]);
        return {
          q: [`With $\\beta = 0$, $\\delta = ${n(d)}$ and $\\gamma = ${n(g)}$, give the steady amplitude $A$ as a function of the drive frequency $\\omega$.`, `$\\beta = 0$、$\\delta = ${n(d)}$、$\\gamma = ${n(g)}$ のとき、定常振幅 $A$ を駆動振動数 $\\omega$ の関数として答えてください。`],
          a: { type: 'expr', v: `${g}/sqrt((1-w^2)^2+(${d}*w)^2)`, vars: ['w'], dom: { w: [0.3, 2] }, lhs: ['$A(\\omega) =$', '$A(\\omega) =$'] },
          hint: ['Try $x = \\mathrm{Re}(Ae^{i\\omega t})$ in the linear equation.', '線形の方程式に $x = \\mathrm{Re}(Ae^{i\\omega t})$ を試します。'],
          sol: [['$(1 - \\omega^2 + i\\delta\\omega)A = \\gamma$, so $|A| = \\gamma/|1 - \\omega^2 + i\\delta\\omega|$.', '$(1 - \\omega^2 + i\\delta\\omega)A = \\gamma$ なので $|A| = \\gamma/|1 - \\omega^2 + i\\delta\\omega|$ です。'], [`$A(\\omega) = ${n(g)}/\\sqrt{(1-\\omega^2)^2 + (${n(d)}\\omega)^2}$; at $\\omega = ${n(wD)}$ it is $${f3(g / Math.hypot(1 - wD * wD, d * wD))}$. With $\\beta > 0$ this symmetric peak bends.`, `$A(\\omega) = ${n(g)}/\\sqrt{(1-\\omega^2)^2 + (${n(d)}\\omega)^2}$ で、$\\omega = ${n(wD)}$ では $${f3(g / Math.hypot(1 - wD * wD, d * wD))}$ です。$\\beta > 0$ ではこの対称な山が曲がります。`]],
          set: { b: 0, d, g },
        };
      }
      const b = r.pick([0.3, 0.5]), d = 0.1, A = r.pick([1.5, 2, 2.5]), w2 = 1 + 0.75 * b * A * A - (d * d) / 2, g = A * d * Math.sqrt(w2 + (d * d) / 4);
      return {
        q: [`What drive amplitude $\\gamma$ makes the response peak of a Duffing oscillator with $\\beta = ${n(b)}$, $\\delta = 0.1$ reach $A = ${n(A)}$? (At the peak, $\\omega^2 = 1 + \\tfrac34\\beta A^2 - \\tfrac12\\delta^2$.)`, `$\\beta = ${n(b)}$、$\\delta = 0.1$ のダフィング振動子の応答の山を $A = ${n(A)}$ にする駆動の振幅 $\\gamma$ はいくつですか（山では $\\omega^2 = 1 + \\tfrac34\\beta A^2 - \\tfrac12\\delta^2$ です）。`],
        a: { type: 'num', v: g },
        hint: ['At the peak $1 - \\omega^2 + \\tfrac34\\beta A^2 = \\tfrac12\\delta^2$; substitute into the frequency response.', '山では $1 - \\omega^2 + \\tfrac34\\beta A^2 = \\tfrac12\\delta^2$ です。振動数応答に代入します。'],
        sol: [[`At the peak the response reads $\\gamma^2 = A^2\\big(\\tfrac14\\delta^4 + \\delta^2\\omega^2\\big) = A^2\\delta^2(\\omega^2 + \\tfrac14\\delta^2)$, with $\\omega^2 = ${f4(w2)}$.`, `山では応答は $\\gamma^2 = A^2\\big(\\tfrac14\\delta^4 + \\delta^2\\omega^2\\big) = A^2\\delta^2(\\omega^2 + \\tfrac14\\delta^2)$ となり、$\\omega^2 = ${f4(w2)}$ です。`], [`$\\gamma = ${n(A)}\\times0.1\\times\\sqrt{${f4(w2 + (d * d) / 4)}} = ${f4(g)}$: the peak height is set by damping alone, $A \\approx \\gamma/\\delta\\omega$, as in the linear case; the nonlinearity only moves it.`, `$\\gamma = ${n(A)}\\times0.1\\times\\sqrt{${f4(w2 + (d * d) / 4)}} = ${f4(g)}$ です。線形の場合と同じく、山の高さは減衰だけで $A \\approx \\gamma/\\delta\\omega$ と決まり、非線形性は山を動かすだけです。`]],
      };
    },
  ];

  /* ---------------- noc-pendulum ---------------- */
  const FEIG = 4.669201609;
  Q['noc-pendulum'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const wd = r.pick([0.5, 2 / 3, 0.75, 1.5]), lab = wd === 2 / 3 ? '2/3' : n(wd);
        return {
          q: [`A pendulum is driven at $\\omega_D = ${lab}$. How long is one drive period, the interval between Poincaré samples?`, `振り子を $\\omega_D = ${lab}$ で駆動します。駆動の 1 周期、つまりポアンカレ断面を取る間隔はどれだけですか。`],
          a: { type: 'num', v: (2 * PI) / wd },
          hint: ['$T_D = 2\\pi/\\omega_D$.', '$T_D = 2\\pi/\\omega_D$ です。'],
          sol: [[`$T_D = 2\\pi/${lab}$.`, `$T_D = 2\\pi/${lab}$ です。`], [`$= ${f4((2 * PI) / wd)}$, in units where the small-swing period is $2\\pi$.`, `$= ${f4((2 * PI) / wd)}$ で、小さな振れの周期を $2\\pi$ とする単位です。`]],
        };
      }
      if (form === 1) {
        const p = r.pick([1, 2, 4, 8]);
        return {
          q: [`A driven pendulum settles into a motion that repeats every $${p}$ drive period${p > 1 ? 's' : ''}. How many points does its Poincaré section show after the transients?`, `強制振り子が、駆動 $${p}$ 周期ごとにくり返す運動に落ち着きます。過渡の後、ポアンカレ断面には点がいくつ現れますか。`],
          a: { type: 'int', v: p },
          hint: ['The section samples the state once per drive period.', '断面は駆動 1 周期に 1 回状態を取り出します。'],
          sol: [['Each sample lands on the orbit at a later phase of its own cycle until the cycle closes.', '取り出すたびに軌道の自身の周期の先の位相に着き、周期が閉じるまで続きます。'], [`So there are exactly $${p}$ points, visited in turn: period ${p} in the Poincaré map.`, `したがって点はちょうど $${p}$ 個で、順番に訪れられます。ポアンカレ写像での周期 ${p} です。`]],
        };
      }
      const lam = r.pick([0.05, 0.1, 0.15, 0.2]), t = r.pick([10, 20, 30, 50]), v = Math.exp(lam * t);
      return {
        q: [`On a chaotic attractor with largest Lyapunov exponent $\\lambda = ${n(lam)}$, by what factor does a tiny error grow over a time $t = ${t}$?`, `最大リアプノフ指数 $\\lambda = ${n(lam)}$ のカオス的アトラクタで、小さな誤差は時間 $t = ${t}$ の間に何倍になりますか。`],
        a: { type: 'num', v, rel: 0.005 },
        hint: ['Separations grow as $e^{\\lambda t}$.', '間隔は $e^{\\lambda t}$ のように増えます。'],
        sol: [[`$e^{\\lambda t} = e^{${n(lam * t)}}$.`, `$e^{\\lambda t} = e^{${n(lam * t)}}$ です。`], [`$= ${f2(v)}$. Exponential growth is why chaos defeats long-term prediction even in a deterministic system.`, `$= ${f2(v)}$ です。この指数関数的な増大のために、決定論的な系でもカオスは長期の予測を不可能にします。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lam = r.pick([0.08, 0.1, 0.12]), eps = r.pick([1e-4, 1e-6, 1e-8]), TD = 3 * PI, t = Math.log(1 / eps) / lam;
        return {
          q: [`The driven pendulum at $F = 1.5$ has $\\lambda \\approx ${n(lam)}$ and drive period $T_D = 3\\pi$. An initial error of $${eps.toExponential().replace('e', '\\times10^{') + '}'}$ grows to order 1 after how many drive periods?`, `$F = 1.5$ の強制振り子は $\\lambda \\approx ${n(lam)}$、駆動周期 $T_D = 3\\pi$ です。最初の誤差 $${eps.toExponential().replace('e', '\\times10^{') + '}'}$ は駆動何周期で 1 程度になりますか。`],
          a: { type: 'num', v: t / TD, rel: 0.01 },
          hint: ['Solve $\\varepsilon e^{\\lambda t} = 1$ for $t$, then divide by $T_D$.', '$\\varepsilon e^{\\lambda t} = 1$ を $t$ について解き、$T_D$ で割ります。'],
          sol: [[`$t = \\ln(1/\\varepsilon)/\\lambda = ${f2(Math.log(1 / eps))}/${n(lam)} = ${f2(t)}$.`, `$t = \\ln(1/\\varepsilon)/\\lambda = ${f2(Math.log(1 / eps))}/${n(lam)} = ${f2(t)}$ です。`], [`That is $${f2(t)}/${f4(TD)} = ${f2(t / TD)}$ drive periods. Improving the initial accuracy a hundredfold buys only $\\ln100/\\lambda T_D \\approx ${f2(Math.log(100) / (lam * TD))}$ more periods.`, `これは駆動 $${f2(t)}/${f4(TD)} = ${f2(t / TD)}$ 周期です。最初の精度を 100 倍にしても、増えるのは $\\ln100/\\lambda T_D \\approx ${f2(Math.log(100) / (lam * TD))}$ 周期だけです。`]],
          set: { F: 1.5 },
        };
      }
      if (form === 1) {
        const F1 = r.pick([1.4, 1.42, 1.424]), F2 = F1 + r.pick([0.03, 0.036, 0.04]), v = F2 + (F2 - F1) / FEIG;
        return {
          q: [`In a period-doubling cascade, doublings occur at $F_1 = ${n(F1)}$ and $F_2 = ${n(F2)}$. Using Feigenbaum's ratio $\\delta = 4.669$, estimate the next doubling $F_3$.`, `周期倍分岐のカスケードで、倍分岐が $F_1 = ${n(F1)}$ と $F_2 = ${n(F2)}$ で起きます。ファイゲンバウムの比 $\\delta = 4.669$ を使って、次の倍分岐 $F_3$ を見積もってください。`],
          a: { type: 'num', v, tol: 0.0005 },
          hint: ['Each interval is $1/\\delta$ of the one before.', '各間隔は前の間隔の $1/\\delta$ です。'],
          sol: [[`$F_2 - F_1 = ${n(F2 - F1, 3)}$, so the next interval is about $${n(F2 - F1, 3)}/4.669 = ${f4((F2 - F1) / FEIG)}$.`, `$F_2 - F_1 = ${n(F2 - F1, 3)}$ なので、次の間隔は約 $${n(F2 - F1, 3)}/4.669 = ${f4((F2 - F1) / FEIG)}$ です。`], [`$F_3 \\approx ${f4(v)}$. The ratio is universal for smooth one-humped return maps, though the first steps of a real cascade only approach it.`, `$F_3 \\approx ${f4(v)}$ です。この比は滑らかな山 1 つの戻り写像について普遍的ですが、実際のカスケードの最初の数段はそれに近づいていくだけです。`]],
        };
      }
      const pick = r.pick([[0.9, 0, ['period 1', '周期 1']], [1.07, 1, ['period 2', '周期 2']], [1.35, 0, ['period 1 (rotating)', '周期 1（回転）']], [1.5, 3, ['chaotic', 'カオス']]]);
      return {
        q: [`For Baker and Gollub's pendulum ($q = 2$, $\\omega_D = 2/3$) at $F = ${n(pick[0])}$, what does the Poincaré section show after the transients? Use the figure.`, `ベイカーとゴラブの振り子（$q = 2$、$\\omega_D = 2/3$）で $F = ${n(pick[0])}$ のとき、過渡の後のポアンカレ断面には何が現れますか。図を使ってください。`],
        a: { type: 'choice', opts: [['One point', '1 点'], ['Two points', '2 点'], ['Four points', '4 点'], ['A fractal cloud of points', 'フラクタルな点の雲']], v: pick[1], fixed: true },
        hint: ['Set $F$ with the gold point on the bifurcation diagram and look at the section.', '分岐図の金色の点で $F$ を合わせ、断面を見てください。'],
        sol: [[`At $F = ${n(pick[0])}$ the motion is ${pick[2][0]}.`, `$F = ${n(pick[0])}$ では運動は${pick[2][1]}です。`], [pick[1] === 3 ? 'The strobe values never repeat and fill a folded fractal set: a strange attractor.' : `The strobe values repeat every ${pick[1] === 1 ? 'two periods' : 'period'}, so the section is ${pick[1] === 1 ? 'two points' : 'a single point'}.`, pick[1] === 3 ? 'ストロボの値は決してくり返さず、折りたたまれたフラクタルな集合を埋めます。ストレンジアトラクタです。' : `ストロボの値は${pick[1] === 1 ? '2 周期' : '1 周期'}ごとにくり返すので、断面は${pick[1] === 1 ? '2 点' : '1 点'}です。`]],
        set: { F: pick[0] },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const F1 = r.pick([1.424, 1.42]), F2 = r.pick([1.46, 1.462]), v = F2 + (F2 - F1) / (FEIG - 1);
        return {
          q: [`If doublings occur at $F_1 = ${n(F1)}$ and $F_2 = ${n(F2)}$ and every later interval shrinks by $\\delta = 4.669$, where does the cascade accumulate (the onset of chaos)?`, `倍分岐が $F_1 = ${n(F1)}$ と $F_2 = ${n(F2)}$ で起き、以後の間隔がすべて $\\delta = 4.669$ 倍ずつ縮むとすると、カスケードはどこに集積しますか（カオスの始まり）。`],
          a: { type: 'num', v, tol: 0.0005 },
          hint: ['Sum the geometric series of intervals after $F_2$.', '$F_2$ より後の間隔の等比級数を足します。'],
          sol: [[`$F_\\infty = F_2 + (F_2 - F_1)\\big(\\tfrac1\\delta + \\tfrac1{\\delta^2} + \\dots\\big) = F_2 + \\dfrac{F_2 - F_1}{\\delta - 1}$.`, `$F_\\infty = F_2 + (F_2 - F_1)\\big(\\tfrac1\\delta + \\tfrac1{\\delta^2} + \\dots\\big) = F_2 + \\dfrac{F_2 - F_1}{\\delta - 1}$ です。`], [`$F_\\infty \\approx ${n(F2)} + ${n(F2 - F1, 3)}/3.669 = ${f4(v)}$, close to where the diagram turns into a smear.`, `$F_\\infty \\approx ${n(F2)} + ${n(F2 - F1, 3)}/3.669 = ${f4(v)}$ で、分岐図が広がり始めるあたりです。`]],
          set: { F: 1.475 },
        };
      }
      if (form === 1) {
        const which = r.int(0, 1);
        return {
          q: [which === 0 ? 'Can an autonomous system of two first-order ODEs, $\\dot x = f(x, y)$, $\\dot y = g(x, y)$, with smooth $f, g$, be chaotic?' : 'Can a periodically driven one-degree-of-freedom oscillator, $\\ddot x = f(x, \\dot x, t)$ with $f$ periodic in $t$, be chaotic?', which === 0 ? '滑らかな $f, g$ をもつ 2 つの 1 階常微分方程式の自励系 $\\dot x = f(x, y)$、$\\dot y = g(x, y)$ はカオスになりえますか。' : '周期的に駆動される自由度 1 の振動子 $\\ddot x = f(x, \\dot x, t)$（$f$ は $t$ について周期的）はカオスになりえますか。'],
          a: { type: 'choice', opts: [yes, no], v: which === 0 ? 1 : 0, fixed: true },
          hint: ['Count the dimensions of the state space, including the drive phase if there is one.', '状態空間の次元を、駆動があればその位相も含めて数えます。'],
          sol: which === 0
            ? [['The state space is two-dimensional, and trajectories of a smooth flow cannot cross.', '状態空間は 2 次元で、滑らかな流れの軌道は交われません。'], ['By the Poincaré–Bendixson theorem a bounded orbit tends to a fixed point or a closed orbit: no chaos.', 'ポアンカレ・ベンディクソンの定理により、有界な軌道は不動点か閉軌道に近づきます。カオスにはなりません。']]
            : [['With the drive phase the state space is three-dimensional, $(x, \\dot x, \\omega_Dt)$.', '駆動の位相を入れると、状態空間は 3 次元 $(x, \\dot x, \\omega_Dt)$ です。'], ['That leaves room to stretch and fold, and the driven pendulum at $F = 1.5$ is an example of chaos.', '伸ばして折りたたむ余地があり、$F = 1.5$ の強制振り子がカオスの例です。']],
          ...(which === 1 ? { set: { F: 1.5 } } : {}),
        };
      }
      const q = r.pick([2, 4]), wd = r.pick([0.5, 2 / 3, 0.75]), den = Math.sqrt((1 - wd * wd) ** 2 + (wd / q) ** 2), lab = wd === 2 / 3 ? '2/3' : n(wd);
      return {
        q: [`For small swings the driven pendulum $\\ddot\\theta + \\dot\\theta/${q} + \\sin\\theta = F\\cos(${lab}\\,t)$ is linear. Give its steady amplitude as a function of $F$.`, `小さな振れでは強制振り子 $\\ddot\\theta + \\dot\\theta/${q} + \\sin\\theta = F\\cos(${lab}\\,t)$ は線形です。定常振幅を $F$ の関数として答えてください。`],
        a: { type: 'expr', v: `F/${den}`, vars: ['F'], dom: { F: [0.05, 0.3] }, lhs: ['$\\Theta(F) =$', '$\\Theta(F) =$'] },
        hint: ['Replace $\\sin\\theta$ by $\\theta$ and use the linear resonance formula with $\\delta = 1/q$.', '$\\sin\\theta$ を $\\theta$ に置きかえ、$\\delta = 1/q$ として線形の共鳴の式を使います。'],
        sol: [[`$\\Theta = F/\\sqrt{(1 - \\omega_D^2)^2 + (\\omega_D/q)^2}$ with $\\omega_D = ${lab}$, $q = ${q}$.`, `$\\omega_D = ${lab}$、$q = ${q}$ として $\\Theta = F/\\sqrt{(1 - \\omega_D^2)^2 + (\\omega_D/q)^2}$ です。`], [`The root is $${f4(den)}$, so $\\Theta = ${f4(1 / den)}F$. This linear response holds only while $\\Theta$ is small; the cascade of the figure lies far beyond it.`, `根号は $${f4(den)}$ なので $\\Theta = ${f4(1 / den)}F$ です。この線形応答は $\\Theta$ が小さい間だけ成り立ち、図のカスケードははるかにその先にあります。`]],
      };
    },
  ];

  /* ---------------- noc-standard-map ---------------- */
  Q['noc-standard-map'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const K = r.pick([0.5, 0.9, 1.2, 2]), th = r.pick([0.5, 1, 2, 3]), p = r.pick([0.2, 1, 1.5]), p1 = p + K * Math.sin(th), t1 = th + p1;
        return {
          q: [`Apply the standard map once with $K = ${n(K)}$ to $(\\theta, p) = (${n(th)}, ${n(p)})$ (no reduction mod $2\\pi$).`, `$K = ${n(K)}$ の標準写像を $(\\theta, p) = (${n(th)}, ${n(p)})$ に 1 回適用してください（$2\\pi$ を法とした還元はしません）。`],
          a: { type: 'tuple', v: [t1, p1], labels: ["$\\theta'$", "$p'$"], tol: 0.002 },
          hint: ['Update $p$ first, then use the new $p$ to update $\\theta$.', 'まず $p$ を更新し、新しい $p$ で $\\theta$ を更新します。'],
          sol: [[`$p' = ${n(p)} + ${n(K)}\\sin${n(th)} = ${f4(p1)}$.`, `$p' = ${n(p)} + ${n(K)}\\sin${n(th)} = ${f4(p1)}$ です。`], [`$\\theta' = ${n(th)} + ${f4(p1)} = ${f4(t1)}$. Using the new momentum is what makes the map exactly area preserving.`, `$\\theta' = ${n(th)} + ${f4(p1)} = ${f4(t1)}$ です。新しい運動量を使うことで、写像はちょうど面積を保ちます。`]],
          set: { K },
        };
      }
      if (form === 1) {
        const p = r.pick([0.5, 1, 2, PI, 4]), v = p / (2 * PI);
        return {
          q: [`At $K = 0$ an orbit of the standard map starts with $p = ${p === PI ? '\\pi' : n(p)}$. What is its rotation number, the mean advance of $\\theta$ per kick divided by $2\\pi$?`, `$K = 0$ で標準写像の軌道が $p = ${p === PI ? '\\pi' : n(p)}$ から始まります。回転数（1 回の蹴りあたりの $\\theta$ の平均の進みを $2\\pi$ で割ったもの）はいくつですか。`],
          a: { type: 'num', v, tol: 0.0005 },
          hint: ['With no kicks, $p$ never changes and $\\theta$ advances by $p$ each step.', '蹴りがなければ $p$ は変わらず、$\\theta$ は毎回 $p$ だけ進みます。'],
          sol: [['$\\theta_n = \\theta_0 + np$.', '$\\theta_n = \\theta_0 + np$ です。'], [`$\\rho = p/2\\pi = ${f4(v)}$: each line $p =$ const is an invariant circle, and KAM theory asks which survive when $K > 0$.`, `$\\rho = p/2\\pi = ${f4(v)}$ です。各直線 $p =$ 一定は不変円で、KAM 理論は $K > 0$ でどれが生き残るかを問います。`]],
          set: { K: 0 },
        };
      }
      const K = r.pick([0.5, 1, 2, 3, 5]);
      return {
        q: [`What is the trace of the Jacobian of the standard map at its fixed point $(\\pi, 0)$ when $K = ${K}$?`, `$K = ${K}$ のとき、標準写像の不動点 $(\\pi, 0)$ でのヤコビ行列のトレースはいくつですか。`],
        a: { type: 'num', v: 2 - K },
        hint: ['The Jacobian is $\\begin{pmatrix}1 + K\\cos\\theta & 1\\\\ K\\cos\\theta & 1\\end{pmatrix}$.', 'ヤコビ行列は $\\begin{pmatrix}1 + K\\cos\\theta & 1\\\\ K\\cos\\theta & 1\\end{pmatrix}$ です。'],
        sol: [['At $\\theta = \\pi$, $\\cos\\theta = -1$, so the trace is $1 - K + 1 = 2 - K$.', '$\\theta = \\pi$ では $\\cos\\theta = -1$ なので、トレースは $1 - K + 1 = 2 - K$ です。'], [`$= ${2 - K}$. With determinant 1, the point is elliptic (an island centre) when $|2 - K| < 2$: ${Math.abs(2 - K) < 2 ? 'here it is.' : 'here it is not, and the island has burst.'}`, `$= ${2 - K}$ です。行列式が 1 なので、$|2 - K| < 2$ のとき楕円的（島の中心）です。${Math.abs(2 - K) < 2 ? 'ここではそうです。' : 'ここではそうではなく、島ははじけています。'}`]],
        ...(K <= 2.5 ? { set: { K } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const K = r.pick([0.5, 1.5, 3.5, 4.5]), ell = Math.abs(2 - K) < 2;
        return {
          q: [`At $K = ${n(K)}$, is the fixed point $(\\pi, 0)$ of the standard map elliptic (surrounded by an island) or hyperbolic?`, `$K = ${n(K)}$ のとき、標準写像の不動点 $(\\pi, 0)$ は楕円的（島に囲まれる）ですか、双曲的ですか。`],
          a: { type: 'choice', opts: [['Elliptic', '楕円的'], ['Hyperbolic', '双曲的']], v: ell ? 0 : 1, fixed: true },
          hint: ['For an area-preserving map, compare $|\\mathrm{tr}\\,J|$ with 2.', '面積を保つ写像では $|\\mathrm{tr}\\,J|$ を 2 と比べます。'],
          sol: [[`The trace is $2 - K = ${n(2 - K)}$ and the determinant is 1, so the eigenvalues satisfy $\\lambda + 1/\\lambda = ${n(2 - K)}$.`, `トレースは $2 - K = ${n(2 - K)}$、行列式は 1 なので、固有値は $\\lambda + 1/\\lambda = ${n(2 - K)}$ を満たします。`], [ell ? 'Since $|2 - K| < 2$ the eigenvalues are complex on the unit circle: elliptic, and nearby orbits circle it.' : 'Since $|2 - K| > 2$ the eigenvalues are real, one inside and one outside the unit circle: hyperbolic.', ell ? '$|2 - K| < 2$ なので固有値は単位円上の複素数で、楕円的です。近くの軌道はそのまわりを回ります。' : '$|2 - K| > 2$ なので固有値は実数で、一方は単位円の内側、他方は外側にあり、双曲的です。']],
          ...(K <= 2.5 ? { set: { K, th0: 3.14, p0: 0.3 } } : {}),
        };
      }
      if (form === 1) {
        const K = r.pick([3, 4, 5, 6]), nk = r.pick([100, 400, 1000]), v = K * Math.sqrt(nk / 2);
        return {
          q: [`For large $K$ the momentum of the standard map diffuses, with variance growing by about $K^2/2$ per kick. At $K = ${K}$, what is the rms spread of $p$ after $${nk}$ kicks?`, `大きな $K$ では標準写像の運動量は拡散し、分散は 1 回の蹴りごとに約 $K^2/2$ 増えます。$K = ${K}$ で $${nk}$ 回蹴った後の $p$ の二乗平均平方根の広がりはいくつですか。`],
          a: { type: 'num', v, rel: 0.01 },
          hint: ['Each kick adds $K\\sin\\theta$ with $\\theta$ nearly random, and $\\langle\\sin^2\\theta\\rangle = 1/2$.', '各蹴りはほぼランダムな $\\theta$ で $K\\sin\\theta$ を加え、$\\langle\\sin^2\\theta\\rangle = 1/2$ です。'],
          sol: [[`Variance $\\approx \\tfrac12K^2n = ${n(0.5 * K * K * nk)}$.`, `分散 $\\approx \\tfrac12K^2n = ${n(0.5 * K * K * nk)}$ です。`], [`rms $= \\sqrt{${n(0.5 * K * K * nk)}} = ${f2(v)}$, about $${f2(v / (2 * PI))}$ periods of $2\\pi$: the kicked rotor heats up linearly in time.`, `二乗平均平方根は $\\sqrt{${n(0.5 * K * K * nk)}} = ${f2(v)}$ で、$2\\pi$ の約 $${f2(v / (2 * PI))}$ 周期分です。蹴られる回転子は時間に比例して熱くなります。`]],
        };
      }
      const K = r.pick([0.6, 0.8, 0.95, 1.0, 1.2, 1.6]), bounded = K < 0.971635;
      return {
        q: [`An orbit of the standard map starts in the chaotic layer near $(0, 0.05)$ at $K = ${n(K)}$. Is its momentum bounded forever?`, `$K = ${n(K)}$ で、標準写像の軌道が $(0, 0.05)$ の近くのカオスの層から始まります。その運動量は永久に有界ですか。`],
        a: { type: 'choice', opts: [yes, no], v: bounded ? 0 : 1, fixed: true },
        hint: ['Compare $K$ with Greene\'s threshold $K_c = 0.9716$ for the last rotational KAM circle.', '最後の回転的な KAM 円についてのグリーンのしきい値 $K_c = 0.9716$ と $K$ を比べます。'],
        sol: [[bounded ? `$K = ${n(K)} < K_c$, so rotational KAM circles still span the torus above and below the layer.` : `$K = ${n(K)} > K_c$, so no rotational KAM circle is left anywhere.`, bounded ? `$K = ${n(K)} < K_c$ なので、層の上と下にトーラスを横切る回転的な KAM 円がまだあります。` : `$K = ${n(K)} > K_c$ なので、回転的な KAM 円はどこにも残っていません。`], [bounded ? 'An invariant circle cannot be crossed, so $p$ stays bounded however chaotic the orbit looks.' : 'Nothing blocks the orbit, and over enough kicks $p$ wanders without bound.', bounded ? '不変円は越えられないので、軌道がどれほどカオス的に見えても $p$ は有界のままです。' : '軌道をさえぎるものはなく、十分に蹴れば $p$ は限りなくさまよいます。']],
        set: { K, th0: 0, p0: 0.05, n: 6000 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['The standard map has the period-2 orbit $(0, \\pi) \\to (\\pi, \\pi) \\to (2\\pi, \\pi)$. Give the trace of the Jacobian of the twice-iterated map along it as a function of $K$.', '標準写像には周期 2 の軌道 $(0, \\pi) \\to (\\pi, \\pi) \\to (2\\pi, \\pi)$ があります。それに沿った 2 回反復した写像のヤコビ行列のトレースを $K$ の関数として答えてください。'],
        a: { type: 'expr', v: '2-K^2', vars: ['K'], dom: { K: [0.2, 2] }, lhs: ['$\\mathrm{tr}(J_\\pi J_0) =$', '$\\mathrm{tr}(J_\\pi J_0) =$'] },
        hint: ['Multiply $J(\\pi) = \\begin{pmatrix}1-K & 1\\\\ -K & 1\\end{pmatrix}$ by $J(0) = \\begin{pmatrix}1+K & 1\\\\ K & 1\\end{pmatrix}$.', '$J(\\pi) = \\begin{pmatrix}1-K & 1\\\\ -K & 1\\end{pmatrix}$ に $J(0) = \\begin{pmatrix}1+K & 1\\\\ K & 1\\end{pmatrix}$ を掛けます。'],
        sol: [['The diagonal of the product is $(1-K)(1+K) + K$ and $-K + 1$.', '積の対角成分は $(1-K)(1+K) + K$ と $-K + 1$ です。'], ['Their sum is $2 - K^2$, so the orbit is elliptic for $K < 2$ and becomes hyperbolic at $K = 2$, one of the many islands that burst as $K$ grows.', '和は $2 - K^2$ なので、軌道は $K < 2$ で楕円的で、$K = 2$ で双曲的になります。$K$ が大きくなるとはじける多くの島の 1 つです。']],
        set: { K: 1.5, th0: 0, p0: 3.14 },
      };
      if (form === 1) {
        const K = r.pick([2, 3, 4]), m = r.pick([1, 2, 5]), nk = (2 * (2 * PI * m) ** 2) / (K * K);
        return {
          q: [`With quasilinear diffusion (variance $\\approx \\tfrac12K^2$ per kick) at $K = ${K}$, about how many kicks does it take for the rms momentum spread to reach $${m === 1 ? '' : m}${m === 1 ? '2\\pi' : '\\times2\\pi'}$?`, `準線形の拡散（1 回の蹴りあたり分散 $\\approx \\tfrac12K^2$）で $K = ${K}$ のとき、運動量の二乗平均平方根の広がりが $${m === 1 ? '' : m}${m === 1 ? '2\\pi' : '\\times2\\pi'}$ に達するには何回の蹴りが必要ですか。`],
          a: { type: 'num', v: nk, rel: 0.01 },
          hint: ['Set $\\tfrac12K^2n = (2\\pi m)^2$.', '$\\tfrac12K^2n = (2\\pi m)^2$ とおきます。'],
          sol: [[`$n = 2(2\\pi\\cdot${m})^2/K^2 = 2\\times${f2((2 * PI * m) ** 2)}/${K * K}$.`, `$n = 2(2\\pi\\cdot${m})^2/K^2 = 2\\times${f2((2 * PI * m) ** 2)}/${K * K}$ です。`], [`$n \\approx ${f2(nk)}$ kicks. Diffusion is slow in $p$: doubling the spread takes four times as long.`, `$n \\approx ${f2(nk)}$ 回です。$p$ の拡散は遅く、広がりを 2 倍にするには 4 倍の時間がかかります。`]],
        };
      }
      const k = r.pick([5, 6, 7, 8]), fib = [1, 1]; for (let i = 2; i < 12; i++) fib.push(fib[i - 1] + fib[i - 2]);
      const num = fib[k - 2], den = fib[k], v = num / den, rho = (3 - Math.sqrt(5)) / 2;
      return {
        q: [`The golden-mean rotation number $\\rho = (3 - \\sqrt5)/2$ is approximated by ratios of Fibonacci numbers $F_{n-2}/F_n$. How far is the approximation $${num}/${den}$ from $\\rho$? Give $|\\rho - ${num}/${den}|$.`, `黄金比の回転数 $\\rho = (3 - \\sqrt5)/2$ はフィボナッチ数の比 $F_{n-2}/F_n$ で近似されます。近似 $${num}/${den}$ は $\\rho$ からどれだけ離れていますか。$|\\rho - ${num}/${den}|$ を答えてください。`],
        a: { type: 'num', v: Math.abs(rho - v), rel: 0.01 },
        hint: ['$\\rho = 0.381966\\dots$', '$\\rho = 0.381966\\dots$ です。'],
        sol: [[`$${num}/${den} = ${n(v, 6)}$ and $\\rho = 0.381966$.`, `$${num}/${den} = ${n(v, 6)}$、$\\rho = 0.381966$ です。`], [`The gap is $${n(Math.abs(rho - v), 6)} \\approx ${n(Math.abs(rho - v) * den * den, 3)}/${den}^2$: about $1/(\\sqrt5\\,n^2)$, the slowest possible approach by fractions. Being so hard to approximate is why this circle is the last to break, at $K_c = 0.9716$.`, `差は $${n(Math.abs(rho - v), 6)} \\approx ${n(Math.abs(rho - v) * den * den, 3)}/${den}^2$ で、約 $1/(\\sqrt5\\,n^2)$ です。分数による近づき方としては最も遅いものです。これほど近似しにくいことが、この円が $K_c = 0.9716$ で最後に壊れる理由です。`]],
        set: { K: 0.97 },
      };
    },
  ];
})();
