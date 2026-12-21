'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI;
  const H2 = (p) => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
  const vec = (r) => { const x = r.step(-0.6, 0.6, 0.05), y = r.step(-0.5, 0.5, 0.05), z = r.step(-0.6, 0.6, 0.05); return [x, y, z]; };
  const len = (v) => Math.hypot(v[0], v[1], v[2]);
  const rv = (v) => `(${n(v[0], 2)},\\ ${n(v[1], 2)},\\ ${n(v[2], 2)})`;

  /* ---------------- dmd-bloch-ball ---------------- */
  Q['dmd-bloch-ball'] = [
    (r) => {
      const form = r.int(0, 1), v = vec(r), R = len(v);
      if (form === 0) return {
        q: [`A qubit has Bloch vector $\\mathbf r = ${rv(v)}$. What is its purity $\\mathrm{Tr}\\,\\rho^2$? Three decimals.`, `ある量子ビットのブロッホベクトルは $\\mathbf r = ${rv(v)}$ です。純度 $\\mathrm{Tr}\\,\\rho^2$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: (1 + R * R) / 2, tol: 0.0015 },
        hint: ['$\\mathrm{Tr}\\,\\rho^2 = (1 + |\\mathbf r|^2)/2$.', '$\\mathrm{Tr}\\,\\rho^2 = (1 + |\\mathbf r|^2)/2$ です。'],
        sol: [[`$|\\mathbf r|^2 = ${n(R * R, 4)}$.`, `$|\\mathbf r|^2 = ${n(R * R, 4)}$ です。`], [`$\\mathrm{Tr}\\,\\rho^2 = ${n((1 + R * R) / 2, 3)}$, between $\\tfrac12$ (center of the ball) and 1 (surface).`, `$\\mathrm{Tr}\\,\\rho^2 = ${n((1 + R * R) / 2, 3)}$ で、$\\tfrac12$（球の中心）と 1（表面）の間にあります。`]],
        set: { x: v[0], y: v[1], z: v[2] },
      };
      return {
        q: [`A qubit has Bloch vector $\\mathbf r = ${rv(v)}$. What is the probability $\\rho_{00}$ of finding it in $|0\\rangle$? Three decimals.`, `ある量子ビットのブロッホベクトルは $\\mathbf r = ${rv(v)}$ です。$|0\\rangle$ に見いだす確率 $\\rho_{00}$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: (1 + v[2]) / 2, tol: 0.0015 },
        hint: ['Only $z$ matters for the populations: $\\rho_{00} = (1 + z)/2$.', '占有数に効くのは $z$ だけで、$\\rho_{00} = (1 + z)/2$ です。'],
        sol: [[`$\\rho_{00} = (1 + ${n(v[2], 2)})/2 = ${n((1 + v[2]) / 2, 3)}$.`, `$\\rho_{00} = (1 + ${n(v[2], 2)})/2 = ${n((1 + v[2]) / 2, 3)}$ です。`], ['$x$ and $y$ live in the off-diagonal coherence, which a measurement along $z$ cannot see.', '$x$ と $y$ は非対角のコヒーレンスに入っていて、$z$ 方向の測定では見えません。']],
        set: { x: v[0], y: v[1], z: v[2] },
      };
    },
    (r) => {
      const form = r.int(0, 2), v = vec(r), R = len(v);
      if (form === 0) return {
        q: [`What is the larger eigenvalue of the density matrix with Bloch vector $${rv(v)}$? Three decimals.`, `ブロッホベクトルが $${rv(v)}$ の密度行列の、大きい方の固有値はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: (1 + R) / 2, tol: 0.0015 },
        hint: ['$\\lambda_\\pm = (1 \\pm |\\mathbf r|)/2$.', '$\\lambda_\\pm = (1 \\pm |\\mathbf r|)/2$ です。'],
        sol: [[`$|\\mathbf r| = ${n(R, 4)}$.`, `$|\\mathbf r| = ${n(R, 4)}$ です。`], [`$\\lambda_+ = ${n((1 + R) / 2, 3)}$: the weight of the pure state at the tip of $\\mathbf r$ in the eigen-decomposition.`, `$\\lambda_+ = ${n((1 + R) / 2, 3)}$ で、固有値分解における $\\mathbf r$ の先の純粋状態の重みです。`]],
        set: { x: v[0], y: v[1], z: v[2], chi: 0 },
      };
      if (form === 1) {
        const R2 = r.step(0, 0.95, 0.05), S = H2((1 + R2) / 2);
        return {
          q: [`A qubit's Bloch vector has length $${n(R2, 2)}$. What is its von Neumann entropy in bits? Three decimals.`, `ある量子ビットのブロッホベクトルの長さは $${n(R2, 2)}$ です。フォン・ノイマン・エントロピーは何ビットですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: S, tol: 0.0015, unit: ['bit', 'ビット'] },
          hint: ['Use the eigenvalues: $S = -\\sum \\lambda \\log_2 \\lambda$.', '固有値を使います。$S = -\\sum \\lambda \\log_2 \\lambda$ です。'],
          sol: [[`$\\lambda_\\pm = ${n((1 + R2) / 2, 3)},\\ ${n((1 - R2) / 2, 3)}$.`, `$\\lambda_\\pm = ${n((1 + R2) / 2, 3)},\\ ${n((1 - R2) / 2, 3)}$ です。`], [`$S = ${n(S, 3)}$ bit: ${R2 < 0.3 ? 'almost complete ignorance' : R2 > 0.8 ? 'nearly pure' : 'partly mixed'}.`, `$S = ${n(S, 3)}$ ビットで、${R2 < 0.3 ? 'ほぼ完全な無知です' : R2 > 0.8 ? 'ほぼ純粋です' : '部分的に混合しています'}。`]],
          set: { x: 0, y: 0, z: R2 },
        };
      }
      const p00 = r.step(0.1, 0.9, 0.05), lim = Math.sqrt(p00 * (1 - p00)) * 0.95, a = r.step(-0.3, 0.3, 0.05) * (lim / 0.3), b = r.step(-0.3, 0.3, 0.05) * (lim / 0.3), x = 2 * a, y = -2 * b, z = 2 * p00 - 1;
      return {
        q: [`A density matrix has $\\rho_{00} = ${n(p00, 2)}$ and $\\rho_{01} = ${n(a, 3)} ${b < 0 ? '-' : '+'} ${n(Math.abs(b), 3)}i$. What is its Bloch vector?`, `ある密度行列は $\\rho_{00} = ${n(p00, 2)}$、$\\rho_{01} = ${n(a, 3)} ${b < 0 ? '-' : '+'} ${n(Math.abs(b), 3)}i$ です。ブロッホベクトルはいくらですか。`],
        a: { type: 'tuple', v: [x, y, z], labels: ['$x$', '$y$', '$z$'], tol: 0.003 },
        hint: ['$\\rho_{01} = (x - iy)/2$ and $\\rho_{00} = (1 + z)/2$.', '$\\rho_{01} = (x - iy)/2$、$\\rho_{00} = (1 + z)/2$ です。'],
        sol: [[`$x = 2\\,\\mathrm{Re}\\,\\rho_{01} = ${n(x, 3)}$, $y = -2\\,\\mathrm{Im}\\,\\rho_{01} = ${n(y, 3)}$.`, `$x = 2\\,\\mathrm{Re}\\,\\rho_{01} = ${n(x, 3)}$、$y = -2\\,\\mathrm{Im}\\,\\rho_{01} = ${n(y, 3)}$ です。`], [`$z = 2\\rho_{00} - 1 = ${n(z, 3)}$, so $|\\mathbf r| = ${n(len([x, y, z]), 3)}$, inside the ball as it must be.`, `$z = 2\\rho_{00} - 1 = ${n(z, 3)}$ なので $|\\mathbf r| = ${n(len([x, y, z]), 3)}$ で、当然ながら球の内側にあります。`]],
        set: { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, z: Math.round(z * 100) / 100 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const z0 = r.step(0.1, 0.9, 0.05), th = (Math.acos(z0) * 180) / PI;
        return {
          q: [`The state $\\mathbf r = (0, 0, ${n(z0, 2)})$ is to be made as an equal mixture of two pure states placed symmetrically about the $z$ axis in the $x$-$z$ plane. At what polar angle from $|0\\rangle$ must they sit? In degrees, one decimal.`, `状態 $\\mathbf r = (0, 0, ${n(z0, 2)})$ を、$x$-$z$ 平面で $z$ 軸に対称に置いた 2 つの純粋状態の等しい混合として作ります。それらは $|0\\rangle$ から何度の極角に置けばよいですか。度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: th, tol: 0.06, unit: ['°', '°'] },
          hint: ['The midpoint of $(\\pm\\sin\\theta, 0, \\cos\\theta)$ is $(0, 0, \\cos\\theta)$.', '$(\\pm\\sin\\theta, 0, \\cos\\theta)$ の中点は $(0, 0, \\cos\\theta)$ です。'],
          sol: [[`$\\cos\\theta = ${n(z0, 2)}$.`, `$\\cos\\theta = ${n(z0, 2)}$ です。`], [`$\\theta = ${n(th, 1)}^\\circ$. The same density matrix is also $${n((1 + z0) / 2, 3)}$ of $|0\\rangle$ plus $${n((1 - z0) / 2, 3)}$ of $|1\\rangle$, and no experiment can tell the two recipes apart.`, `$\\theta = ${n(th, 1)}^\\circ$ です。同じ密度行列は、$|0\\rangle$ を $${n((1 + z0) / 2, 3)}$、$|1\\rangle$ を $${n((1 - z0) / 2, 3)}$ 混ぜたものでもあり、どんな実験でも 2 つの作り方は区別できません。`]],
          set: { x: 0, y: 0, z: z0, chi: 90 },
        };
      }
      if (form === 1) {
        const p00 = r.step(0.1, 0.9, 0.05), c = r.step(0.05, 0.5, 0.01), valid = c * c <= p00 * (1 - p00);
        return {
          q: [`Is $\\begin{pmatrix} ${n(p00, 2)} & ${n(c, 2)} \\\\ ${n(c, 2)} & ${n(1 - p00, 2)} \\end{pmatrix}$ a valid density matrix?`, `$\\begin{pmatrix} ${n(p00, 2)} & ${n(c, 2)} \\\\ ${n(c, 2)} & ${n(1 - p00, 2)} \\end{pmatrix}$ は正当な密度行列ですか？`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No: it has a negative eigenvalue', 'いいえ、負の固有値があります']], v: valid ? 0 : 1, fixed: true },
          hint: ['Unit trace is automatic here; positivity needs $|\\rho_{01}|^2 \\le \\rho_{00}\\rho_{11}$.', 'ここでは跡が 1 なのは自動的です。正値性には $|\\rho_{01}|^2 \\le \\rho_{00}\\rho_{11}$ が必要です。'],
          sol: [[`$|\\rho_{01}|^2 = ${n(c * c, 4)}$ and $\\rho_{00}\\rho_{11} = ${n(p00 * (1 - p00), 4)}$.`, `$|\\rho_{01}|^2 = ${n(c * c, 4)}$、$\\rho_{00}\\rho_{11} = ${n(p00 * (1 - p00), 4)}$ です。`], [valid ? `It satisfies the bound: its Bloch vector has length $${n(Math.sqrt((2 * c) ** 2 + (2 * p00 - 1) ** 2), 3)} \\le 1$.` : `It breaks the bound: the Bloch vector would have length $${n(Math.sqrt((2 * c) ** 2 + (2 * p00 - 1) ** 2), 3)} > 1$, outside the ball.`, valid ? `条件を満たしています。ブロッホベクトルの長さは $${n(Math.sqrt((2 * c) ** 2 + (2 * p00 - 1) ** 2), 3)} \\le 1$ です。` : `条件を破っています。ブロッホベクトルの長さは $${n(Math.sqrt((2 * c) ** 2 + (2 * p00 - 1) ** 2), 3)} > 1$ となり、球の外になります。`]],
        };
      }
      const w = r.step(0.1, 0.9, 0.05), R = Math.hypot(w, 1 - w), pur = (1 + R * R) / 2;
      return {
        q: [`A source emits $|0\\rangle$ with probability $${n(w, 2)}$ and $|{+}\\rangle$ otherwise. What is the purity of the resulting state? Three decimals.`, `ある光源が確率 $${n(w, 2)}$ で $|0\\rangle$ を、それ以外は $|{+}\\rangle$ を出します。得られる状態の純度はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: pur, tol: 0.0015 },
        hint: ['Mix the Bloch vectors: $w(0,0,1) + (1 - w)(1,0,0)$.', 'ブロッホベクトルを混ぜます。$w(0,0,1) + (1 - w)(1,0,0)$ です。'],
        sol: [[`$\\mathbf r = (${n(1 - w, 2)}, 0, ${n(w, 2)})$, $|\\mathbf r|^2 = ${n(R * R, 4)}$.`, `$\\mathbf r = (${n(1 - w, 2)}, 0, ${n(w, 2)})$、$|\\mathbf r|^2 = ${n(R * R, 4)}$ です。`], [`$\\mathrm{Tr}\\,\\rho^2 = ${n(pur, 3)}$: mixing two non-orthogonal pure states loses less purity than mixing $|0\\rangle$ with $|1\\rangle$.`, `$\\mathrm{Tr}\\,\\rho^2 = ${n(pur, 3)}$ です。直交しない 2 つの純粋状態を混ぜると、$|0\\rangle$ と $|1\\rangle$ を混ぜるより純度の損失が小さくなります。`]],
        set: { x: Math.round((1 - w) * 100) / 100, y: 0, z: w },
      };
    },
  ];

  /* ---------------- dmd-t1-t2 ---------------- */
  const T2of = (T1, Tp) => 1 / (1 / (2 * T1) + 1 / Tp);
  Q['dmd-t1-t2'] = [
    (r) => {
      const form = r.int(0, 1), T1 = r.int(5, 200), Tp = r.int(5, 400), T2 = T2of(T1, Tp);
      if (form === 0) return {
        q: [`A qubit has $T_1 = ${T1}\\ \\mu$s and a pure dephasing time $T_\\phi = ${Tp}\\ \\mu$s. What is $T_2$? In μs, one decimal.`, `ある量子ビットは $T_1 = ${T1}\\ \\mu$s、純粋な位相緩和時間 $T_\\phi = ${Tp}\\ \\mu$s です。$T_2$ はいくらですか。μs で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: T2, tol: 0.06, unit: ['μs', 'μs'] },
        hint: ['Rates add: $1/T_2 = 1/2T_1 + 1/T_\\phi$.', '速さが足し合わされます。$1/T_2 = 1/2T_1 + 1/T_\\phi$ です。'],
        sol: [[`$1/T_2 = 1/${2 * T1} + 1/${Tp} = ${sig(1 / T2, 4)}\\ \\mu\\mathrm s^{-1}$.`, `$1/T_2 = 1/${2 * T1} + 1/${Tp} = ${sig(1 / T2, 4)}\\ \\mu\\mathrm s^{-1}$ です。`], [`$T_2 = ${n(T2, 1)}\\ \\mu$s, ${T2 > T1 ? 'longer than' : 'shorter than'} $T_1$ and below the ceiling $2T_1 = ${2 * T1}\\ \\mu$s.`, `$T_2 = ${n(T2, 1)}\\ \\mu$s で、$T_1$ より${T2 > T1 ? '長く' : '短く'}、上限 $2T_1 = ${2 * T1}\\ \\mu$s より短くなります。`]],
        set: { T1, Tphi: Tp },
      };
      const t = r.int(1, 200), T2b = r.int(10, 150), c = Math.exp(-t / T2b);
      return {
        q: [`A qubit with $T_2 = ${T2b}\\ \\mu$s starts on the equator of its Bloch ball. What fraction of its coherence $|\\rho_{01}|$ remains after $${t}\\ \\mu$s? Three decimals.`, `$T_2 = ${T2b}\\ \\mu$s の量子ビットが、ブロッホ球の赤道から出発します。$${t}\\ \\mu$s 後に、コヒーレンス $|\\rho_{01}|$ はどれだけの割合で残っていますか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: c, tol: 0.0015 },
        hint: ['$|\\rho_{01}(t)| = |\\rho_{01}(0)|e^{-t/T_2}$.', '$|\\rho_{01}(t)| = |\\rho_{01}(0)|e^{-t/T_2}$ です。'],
        sol: [[`$e^{-${t}/${T2b}} = e^{-${n(t / T2b, 3)}}$.`, `$e^{-${t}/${T2b}} = e^{-${n(t / T2b, 3)}}$ です。`], [`$${n(c, 3)}$ of the coherence is left.`, `コヒーレンスは $${n(c, 3)}$ 残っています。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const T1 = r.int(5, 200), t = r.int(1, 300), p1 = Math.exp(-t / T1);
        return {
          q: [`A qubit prepared in $|1\\rangle$ has $T_1 = ${T1}\\ \\mu$s. What is the probability that it is still in $|1\\rangle$ after $${t}\\ \\mu$s? Three decimals.`, `$|1\\rangle$ に用意された量子ビットの $T_1$ は $${T1}\\ \\mu$s です。$${t}\\ \\mu$s 後にまだ $|1\\rangle$ にある確率はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: p1, tol: 0.0015 },
          hint: ['$z$ relaxes as $1 - 2e^{-t/T_1}$ from $z = -1$; the population of $|1\\rangle$ is $(1 - z)/2$.', '$z = -1$ からは $z$ は $1 - 2e^{-t/T_1}$ のように緩和します。$|1\\rangle$ の占有数は $(1 - z)/2$ です。'],
          sol: [[`$P_1 = e^{-t/T_1} = e^{-${n(t / T1, 3)}}$.`, `$P_1 = e^{-t/T_1} = e^{-${n(t / T1, 3)}}$ です。`], [`$P_1 = ${n(p1, 3)}$.`, `$P_1 = ${n(p1, 3)}$ です。`]],
          set: { T1, th0: 180 },
        };
      }
      if (form === 1) {
        const T1 = r.int(20, 200), T2 = r.int(5, 2 * T1 - 5), Tp = 1 / (1 / T2 - 1 / (2 * T1));
        return {
          q: [`Measurements give $T_1 = ${T1}\\ \\mu$s and $T_2 = ${T2}\\ \\mu$s. What is the pure dephasing time $T_\\phi$? In μs, one decimal.`, `測定から $T_1 = ${T1}\\ \\mu$s、$T_2 = ${T2}\\ \\mu$s が得られました。純粋な位相緩和時間 $T_\\phi$ はいくらですか。μs で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: Tp, rel: 0.002, unit: ['μs', 'μs'] },
          hint: ['$1/T_\\phi = 1/T_2 - 1/2T_1$.', '$1/T_\\phi = 1/T_2 - 1/2T_1$ です。'],
          sol: [[`$1/T_\\phi = 1/${T2} - 1/${2 * T1} = ${sig(1 / Tp, 4)}\\ \\mu\\mathrm s^{-1}$.`, `$1/T_\\phi = 1/${T2} - 1/${2 * T1} = ${sig(1 / Tp, 4)}\\ \\mu\\mathrm s^{-1}$ です。`], [`$T_\\phi = ${n(Tp, 1)}\\ \\mu$s: ${Tp < T1 ? 'frequency noise, not energy loss, limits this qubit' : 'energy loss is the main limit on its coherence'}.`, `$T_\\phi = ${n(Tp, 1)}\\ \\mu$s で、${Tp < T1 ? 'この量子ビットを制限しているのは、エネルギー損失ではなく周波数の雑音です' : 'コヒーレンスの主な制限はエネルギー損失です'}。`]],
          set: Tp <= 1000 ? { T1, Tphi: Math.max(1, Math.round(Tp)) } : { T1 },
        };
      }
      const T1 = r.int(20, 150), Tp = r.int(10, 300), T2 = T2of(T1, Tp), t = r.int(5, 150), x = Math.exp(-t / T2), z = 1 - Math.exp(-t / T1), pur = (1 + x * x + z * z) / 2;
      return {
        q: [`A qubit starts in $|{+}\\rangle$ with $T_1 = ${T1}\\ \\mu$s and $T_\\phi = ${Tp}\\ \\mu$s, and relaxes to $|0\\rangle$. What is its purity after $${t}\\ \\mu$s? Three decimals.`, `量子ビットが $T_1 = ${T1}\\ \\mu$s、$T_\\phi = ${Tp}\\ \\mu$s で $|{+}\\rangle$ から出発し、$|0\\rangle$ へ緩和します。$${t}\\ \\mu$s 後の純度はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: pur, tol: 0.0015 },
        hint: ['Transverse length $e^{-t/T_2}$, $z = 1 - e^{-t/T_1}$, purity $(1 + |\\mathbf r|^2)/2$.', '横の長さは $e^{-t/T_2}$、$z = 1 - e^{-t/T_1}$、純度は $(1 + |\\mathbf r|^2)/2$ です。'],
        sol: [[`$T_2 = ${n(T2, 2)}\\ \\mu$s, so the transverse length is $${n(x, 4)}$ and $z = ${n(z, 4)}$.`, `$T_2 = ${n(T2, 2)}\\ \\mu$s なので、横の長さは $${n(x, 4)}$、$z = ${n(z, 4)}$ です。`], [`$|\\mathbf r|^2 = ${n(x * x + z * z, 4)}$ and the purity is $${n(pur, 3)}$. It dips and then recovers as the qubit settles into the pure state $|0\\rangle$.`, `$|\\mathbf r|^2 = ${n(x * x + z * z, 4)}$ で、純度は $${n(pur, 3)}$ です。純度はいったん下がり、量子ビットが純粋状態 $|0\\rangle$ に落ち着くにつれて回復します。`]],
        set: { T1, Tphi: Tp, th0: 90 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const T1 = r.int(10, 100), T2 = r.pick([r.int(5, 2 * T1), r.int(2 * T1 + 5, 3 * T1)]), okk = T2 <= 2 * T1;
        return {
          q: [`A paper reports a qubit with $T_1 = ${T1}\\ \\mu$s and $T_2 = ${T2}\\ \\mu$s (both measured the usual way). Is that physically possible?`, `ある論文が、$T_1 = ${T1}\\ \\mu$s、$T_2 = ${T2}\\ \\mu$s の量子ビットを報告しています（どちらも通常の方法で測定）。これは物理的にありうることですか？`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No, T2 cannot exceed 2 T1', 'いいえ、T2 は 2 T1 を超えられません']], v: okk ? 0 : 1, fixed: true },
          hint: ['$1/T_2 = 1/2T_1 + 1/T_\\phi$ with $1/T_\\phi \\ge 0$.', '$1/T_\\phi \\ge 0$ として $1/T_2 = 1/2T_1 + 1/T_\\phi$ です。'],
          sol: [[`$2T_1 = ${2 * T1}\\ \\mu$s.`, `$2T_1 = ${2 * T1}\\ \\mu$s です。`], [okk ? `$T_2 = ${T2}\\ \\mu$s is within the limit, leaving $T_\\phi = ${T2 === 2 * T1 ? '\\infty' : n(1 / (1 / T2 - 1 / (2 * T1)), 1)}\\ \\mu$s for pure dephasing.` : `$T_2 = ${T2}\\ \\mu$s would need a negative dephasing rate: impossible.`, okk ? `$T_2 = ${T2}\\ \\mu$s は限界の内側で、純粋な位相緩和は $T_\\phi = ${T2 === 2 * T1 ? '\\infty' : n(1 / (1 / T2 - 1 / (2 * T1)), 1)}\\ \\mu$s です。` : `$T_2 = ${T2}\\ \\mu$s には負の位相緩和の速さが必要になり、不可能です。`]],
          set: { T1 },
        };
      }
      if (form === 1) {
        const T1 = r.int(10, 100), Tp = r.int(10, 200);
        return {
          q: [`With $T_1 = ${T1}\\ \\mu$s and $T_\\phi = ${Tp}\\ \\mu$s, write the length of the transverse Bloch vector, $\\sqrt{x^2 + y^2}$, as a function of $t$ in μs for a qubit that starts on the equator.`, `$T_1 = ${T1}\\ \\mu$s、$T_\\phi = ${Tp}\\ \\mu$s のとき、赤道から出発する量子ビットのブロッホベクトルの横の長さ $\\sqrt{x^2 + y^2}$ を、μs 単位の $t$ の関数として書いてください。`],
          a: { type: 'expr', v: `exp(-t*(1/${2 * T1}+1/${Tp}))`, vars: ['t'], dom: { t: [0, 150] }, lhs: ['$\\sqrt{x^2 + y^2} =$', '$\\sqrt{x^2 + y^2} =$'] },
          hint: ['It decays as $e^{-t/T_2}$; find $1/T_2$.', '$e^{-t/T_2}$ で減衰します。$1/T_2$ を求めます。'],
          sol: [[`$1/T_2 = 1/${2 * T1} + 1/${Tp} = ${sig(1 / T2of(T1, Tp), 4)}$.`, `$1/T_2 = 1/${2 * T1} + 1/${Tp} = ${sig(1 / T2of(T1, Tp), 4)}$ です。`], [`$\\sqrt{x^2 + y^2} = e^{-${sig(1 / T2of(T1, Tp), 4)}\\,t}$, independent of the detuning, which only turns the vector.`, `$\\sqrt{x^2 + y^2} = e^{-${sig(1 / T2of(T1, Tp), 4)}\\,t}$ で、離調にはよりません。離調はベクトルを回すだけです。`]],
          set: { T1, Tphi: Tp, th0: 90 },
        };
      }
      const T1 = r.int(5, 200), th = Math.log(2) * T1;
      return {
        q: [`A qubit starts in $|1\\rangle$ with $T_1 = ${T1}\\ \\mu$s. After how long is it equally likely to be found in $|0\\rangle$ or $|1\\rangle$? In μs, one decimal.`, `$T_1 = ${T1}\\ \\mu$s の量子ビットが $|1\\rangle$ から出発します。$|0\\rangle$ と $|1\\rangle$ に見いだす確率が等しくなるのは何 μs 後ですか。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: th, tol: 0.06, unit: ['μs', 'μs'] },
        hint: ['Equal populations means $z = 0$, i.e. $e^{-t/T_1} = \\tfrac12$.', '占有数が等しいとは $z = 0$、つまり $e^{-t/T_1} = \\tfrac12$ のことです。'],
        sol: [[`$t = T_1\\ln2 = ${T1} \\times 0.6931$.`, `$t = T_1\\ln2 = ${T1} \\times 0.6931$ です。`], [`$t = ${n(th, 1)}\\ \\mu$s. At that moment the vector is at the center of the ball, the maximally mixed state, and from there it rises to $|0\\rangle$.`, `$t = ${n(th, 1)}\\ \\mu$s です。その瞬間ベクトルは球の中心、つまり最大混合状態にあり、そこから $|0\\rangle$ へ上っていきます。`]],
        set: { T1, th0: 180 },
      };
    },
  ];

  /* ---------------- dmd-environment ---------------- */
  Q['dmd-environment'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const g = r.step(0.2, 1, 0.05), t = r.step(0.1, 3, 0.05), c = Math.abs(Math.cos(2 * g * t));
        return {
          q: [`A qubit couples to a single unpolarized environment spin with strength $g = ${n(g, 2)}$. What is its coherence $|r| = |\\cos 2gt|$ at $t = ${n(t, 2)}$? Three decimals.`, `量子ビットが、偏極していない環境のスピン 1 個と強さ $g = ${n(g, 2)}$ で結合しています。$t = ${n(t, 2)}$ でのコヒーレンス $|r| = |\\cos 2gt|$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: c, tol: 0.0015 },
          hint: ['Angles in radians.', '角度はラジアンです。'],
          sol: [[`$2gt = ${n(2 * g * t, 3)}$ rad.`, `$2gt = ${n(2 * g * t, 3)}$ rad です。`], [`$|r| = ${n(c, 3)}$; one spin's record comes and goes periodically.`, `$|r| = ${n(c, 3)}$ です。スピン 1 個の記録は、周期的に現れては消えます。`]],
        };
      }
      const N = r.int(2, 60), tau = 1 / Math.sqrt(2 * N);
      return {
        q: [`$N = ${N}$ unpolarized environment spins all couple with the same strength $g$. What is the decoherence time $\\tau_D = (2\\sum g_k^2)^{-1/2}$, in units of $1/g$? Three decimals.`, `偏極していない $N = ${N}$ 個の環境のスピンが、すべて同じ強さ $g$ で結合しています。デコヒーレンス時間 $\\tau_D = (2\\sum g_k^2)^{-1/2}$ は、$1/g$ を単位としていくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: tau, tol: 0.0015 },
        hint: ['$\\sum g_k^2 = Ng^2$.', '$\\sum g_k^2 = Ng^2$ です。'],
        sol: [[`$\\tau_D = 1/(g\\sqrt{2N}) = 1/(g\\sqrt{${2 * N}})$.`, `$\\tau_D = 1/(g\\sqrt{2N}) = 1/(g\\sqrt{${2 * N}})$ です。`], [`$\\tau_D = ${n(tau, 3)}/g$: it shrinks as $1/\\sqrt N$, so a macroscopic environment decoheres almost instantly.`, `$\\tau_D = ${n(tau, 3)}/g$ で、$1/\\sqrt N$ のように縮むので、巨視的な環境はほぼ瞬時にデコヒーレンスを起こします。`]],
        set: { N, pol: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const gs = [r.step(0.2, 1, 0.05), r.step(0.2, 1, 0.05), r.step(0.2, 1, 0.05)], t = r.step(0.1, 1.2, 0.05), fs = gs.map((g) => Math.cos(2 * g * t)), prod = Math.abs(fs[0] * fs[1] * fs[2]);
        return {
          q: [`Three unpolarized spins couple with $g_k = ${n(gs[0], 2)}, ${n(gs[1], 2)}, ${n(gs[2], 2)}$. What is the qubit's coherence $|r(t)|$ at $t = ${n(t, 2)}$? Three decimals.`, `偏極していない 3 個のスピンが $g_k = ${n(gs[0], 2)}, ${n(gs[1], 2)}, ${n(gs[2], 2)}$ で結合しています。$t = ${n(t, 2)}$ での量子ビットのコヒーレンス $|r(t)|$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: prod, tol: 0.0015 },
          hint: ['Multiply one factor $\\cos 2g_kt$ per spin.', 'スピン 1 個につき 1 つの因子 $\\cos 2g_kt$ を掛け合わせます。'],
          sol: [[`The factors are $${fs.map((x) => n(x, 4)).join(',\\ ')}$.`, `因子は $${fs.map((x) => n(x, 4)).join(',\\ ')}$ です。`], [`$|r| = ${n(prod, 3)}$: each spin knows a little, and together they know more.`, `$|r| = ${n(prod, 3)}$ です。それぞれのスピンが少しずつ知っていて、合わせるともっと多くを知っています。`]],
        };
      }
      if (form === 1) {
        const s2 = r.step(0.5, 20, 0.5), t = r.step(0.05, 1, 0.05), tau = 1 / Math.sqrt(2 * s2), gss = Math.exp(-((t / tau) ** 2));
        return {
          q: [`An unpolarized environment has $\\sum g_k^2 = ${n(s2, 1)}$. Using the Gaussian estimate $e^{-(t/\\tau_D)^2}$, what coherence is left at $t = ${n(t, 2)}$? Four decimals.`, `偏極していない環境で $\\sum g_k^2 = ${n(s2, 1)}$ です。ガウス型の見積もり $e^{-(t/\\tau_D)^2}$ を使うと、$t = ${n(t, 2)}$ でコヒーレンスはどれだけ残っていますか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: gss, tol: 0.00015 },
          hint: ['$(t/\\tau_D)^2 = 2t^2\\sum g_k^2$.', '$(t/\\tau_D)^2 = 2t^2\\sum g_k^2$ です。'],
          sol: [[`$2 \\times ${n(t, 2)}^2 \\times ${n(s2, 1)} = ${n(2 * t * t * s2, 4)}$.`, `$2 \\times ${n(t, 2)}^2 \\times ${n(s2, 1)} = ${n(2 * t * t * s2, 4)}$ です。`], [`$e^{-${n(2 * t * t * s2, 4)}} = ${n(gss, 4)}$.`, `$e^{-${n(2 * t * t * s2, 4)}} = ${n(gss, 4)}$ です。`]],
        };
      }
      const R = r.step(0, 0.95, 0.05), S = H2((1 + R) / 2);
      return {
        q: [`The qubit's coherence has fallen to $|r| = ${n(R, 2)}$ (its populations are still $\\tfrac12$ each). How entangled is it with the environment, measured by its entropy in bits? Three decimals.`, `量子ビットのコヒーレンスは $|r| = ${n(R, 2)}$ まで下がりました（占有数はまだそれぞれ $\\tfrac12$ です）。エントロピー（ビット）で測ると、環境とどれだけもつれていますか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: S, tol: 0.0015, unit: ['bit', 'ビット'] },
        hint: ['The whole system is pure, so the qubit\u2019s entropy is the entanglement entropy; its eigenvalues are $(1 \\pm |r|)/2$.', '全体の系は純粋なので、量子ビットのエントロピーがもつれのエントロピーです。固有値は $(1 \\pm |r|)/2$ です。'],
        sol: [[`$\\lambda_\\pm = ${n((1 + R) / 2, 3)},\\ ${n((1 - R) / 2, 3)}$.`, `$\\lambda_\\pm = ${n((1 + R) / 2, 3)},\\ ${n((1 - R) / 2, 3)}$ です。`], [`$S = ${n(S, 3)}$ bit of entanglement with the environment.`, `環境とのもつれは $S = ${n(S, 3)}$ ビットです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.pick([0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 1]), tr = PI / (2 * g);
        return {
          q: [`A qubit couples to one unpolarized spin with $g = ${n(g, 2)}$. At what time $t > 0$ does its coherence first return completely? Three decimals.`, `量子ビットが、偏極していないスピン 1 個と $g = ${n(g, 2)}$ で結合しています。コヒーレンスが最初に完全に戻るのは、$t > 0$ のどの時刻ですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: tr, tol: 0.0015, show: `\\pi/${n(2 * g, 2)}` },
          hint: ['$|\\cos 2gt| = 1$ again when $2gt = \\pi$.', '$2gt = \\pi$ のとき、$|\\cos 2gt| = 1$ に戻ります。'],
          sol: [[`$2gt = \\pi$ gives $t = \\pi/${n(2 * g, 2)}$.`, `$2gt = \\pi$ から $t = \\pi/${n(2 * g, 2)}$ です。`], [`$t = ${n(tr, 3)}$: the environment spin has swung all the way round, so its two conditional states coincide again (up to sign) and the record is erased.`, `$t = ${n(tr, 3)}$ です。環境のスピンが一回りして 2 つの条件つき状態が（符号を除いて）再び一致し、記録が消されます。`]],
          set: { N: 1, pol: 0 },
        };
      }
      if (form === 1) return {
        q: ['How does the decoherence time depend on the environment\u2019s polarization $p$? Write $\\tau_D(p)/\\tau_D(0)$ as a function of $p$.', '環境の偏極 $p$ によって、デコヒーレンス時間はどう変わりますか。$\\tau_D(p)/\\tau_D(0)$ を $p$ の関数として書いてください。'],
        a: { type: 'expr', v: '1/sqrt(1-p^2)', vars: ['p'], dom: { p: [0, 0.95] }, lhs: ['$\\tau_D(p)/\\tau_D(0) =$', '$\\tau_D(p)/\\tau_D(0) =$'] },
        hint: ['$|\\cos x + ip\\sin x|^2 = 1 - (1 - p^2)\\sin^2 x$.', '$|\\cos x + ip\\sin x|^2 = 1 - (1 - p^2)\\sin^2 x$ です。'],
        sol: [['For short times each factor is about $e^{-2(1 - p^2)g_k^2t^2}$, so $\\tau_D \\propto (1 - p^2)^{-1/2}$.', '短い時間では各因子はほぼ $e^{-2(1 - p^2)g_k^2t^2}$ なので、$\\tau_D \\propto (1 - p^2)^{-1/2}$ です。'], ['$\\tau_D(p)/\\tau_D(0) = 1/\\sqrt{1 - p^2}$, infinite at $p = 1$: an environment that cannot change cannot record.', '$\\tau_D(p)/\\tau_D(0) = 1/\\sqrt{1 - p^2}$ で、$p = 1$ では無限大です。変われない環境は記録できません。']],
        set: { pol: 0.5 },
      };
      const gt = r.pick([0.1, 0.15, 0.2, 0.25, 0.3]), Nn = Math.ceil(Math.log(0.01) / Math.log(Math.cos(2 * gt)));
      return {
        q: [`Identical unpolarized spins each couple with strength $g$. What is the smallest number of them that pushes the qubit's coherence below $0.01$ by the time $gt = ${n(gt, 2)}$?`, `同じ強さ $g$ で結合する、偏極していない同一のスピンがあります。$gt = ${n(gt, 2)}$ までに量子ビットのコヒーレンスを $0.01$ 未満にするには、最少で何個必要ですか。`],
        a: { type: 'int', v: Nn },
        hint: ['Solve $\\cos(2gt)^N < 0.01$.', '$\\cos(2gt)^N < 0.01$ を解きます。'],
        sol: [[`$\\cos ${n(2 * gt, 2)} = ${n(Math.cos(2 * gt), 5)}$, so $N > \\ln 0.01/\\ln ${n(Math.cos(2 * gt), 5)} = ${n(Math.log(0.01) / Math.log(Math.cos(2 * gt)), 2)}$.`, `$\\cos ${n(2 * gt, 2)} = ${n(Math.cos(2 * gt), 5)}$ なので、$N > \\ln 0.01/\\ln ${n(Math.cos(2 * gt), 5)} = ${n(Math.log(0.01) / Math.log(Math.cos(2 * gt)), 2)}$ です。`], [`$N = ${Nn}$ spins. Each one alone barely notices the qubit, but together they record it almost perfectly.`, `$N = ${Nn}$ 個です。1 個ずつではほとんど量子ビットに気づきませんが、全体ではほぼ完全に記録します。`]],
        set: { N: Math.min(60, Nn), pol: 0, t: gt },
      };
    },
  ];
})();
