'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const PI = Math.PI, D = PI / 180;
  const F = [1]; for (let i = 1; i <= 40; i++) F[i] = F[i - 1] * i;
  const fac = (x) => F[Math.round(x)];
  const C = (a, b) => (b < 0 || b > a ? 0 : fac(a) / (fac(b) * fac(a - b)));
  // Wigner's formula for d^j_{m'm}(b) = <j m'| exp(-i b J_y) |j m>
  function d(j, mp, m, b) {
    const c = Math.cos(b / 2), s = Math.sin(b / 2), k0 = Math.max(0, Math.round(m - mp)), k1 = Math.min(Math.round(j + m), Math.round(j - mp));
    let sum = 0;
    for (let k = k0; k <= k1; k++) sum += ((Math.abs(Math.round(k - m + mp)) % 2 ? -1 : 1) * c ** Math.round(2 * j + m - mp - 2 * k) * s ** Math.round(2 * k - m + mp)) / (fac(j + m - k) * fac(k) * fac(j - k - mp) * fac(k - m + mp));
    return Math.sqrt(fac(j + mp) * fac(j - mp) * fac(j + m) * fac(j - m)) * sum;
  }
  // half-integers in TeX: 3/2 -> \tfrac{3}{2}; with plus = true an explicit + sign
  const h = (x, plus = false) => { const t = Math.round(2 * x), a = Math.abs(t), sg = t < 0 ? '-' : plus && t > 0 ? '+' : ''; return sg + (a % 2 ? `\\tfrac{${a}}{2}` : String(a / 2)); };
  const ket = (a, b) => `|${h(a, true)},${h(b, true)}\\rangle`;
  const JS = [0.5, 1, 1.5, 2];
  const deg = (x) => `${x}^\\circ`;

  /* ---------------- angmom-stern-gerlach ---------------- */
  Q['angmom-stern-gerlach'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const j = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 3.5]), N = Math.round(2 * j + 1);
        return {
          q: [`A beam of atoms whose angular momentum quantum number is $j = ${h(j)}$ passes through one Stern–Gerlach magnet. How many separate spots appear on the plate?`, `角運動量の量子数が $j = ${h(j)}$ の原子のビームが 1 台のシュテルン–ゲルラッハ磁石を通ります。板の上には別々の斑点がいくつ現れますか。`],
          a: { type: 'int', v: N },
          hint: ['Count the allowed values of $m$, from $-j$ to $+j$ in whole steps.', '$-j$ から $+j$ まで 1 ずつ変わる $m$ の値を数えます。'],
          sol: [[`$m$ takes the values $${h(j)}, ${h(j - 1)}, \\dots, ${h(-j)}$.`, `$m$ は $${h(j)}, ${h(j - 1)}, \\dots, ${h(-j)}$ の値をとります。`], [`That is $2j + 1 = ${N}$ values, one spot for each: a classical magnet needle would instead smear the beam into one continuous band.`, `これは $2j + 1 = ${N}$ 個の値で、それぞれに斑点が一つできます。古典的な磁針ならビームは一続きの帯に広がるはずです。`]],
          set: j <= 2 ? { j, mid: 0, th3: 0 } : undefined,
        };
      }
      if (form === 1) {
        const N = r.int(2, 8), j = (N - 1) / 2;
        return {
          q: [`A Stern–Gerlach experiment shows $${N}$ equally spaced spots. What is the angular momentum quantum number $j$ of the atoms?`, `シュテルン–ゲルラッハの実験で、等間隔の斑点が $${N}$ 個見えました。原子の角運動量の量子数 $j$ はいくらですか。`],
          a: { type: 'num', v: j, show: h(j) },
          hint: ['The number of spots is $2j + 1$.', '斑点の数は $2j + 1$ です。'],
          sol: [[`$2j + 1 = ${N}$ gives $j = ${h(j)}$.`, `$2j + 1 = ${N}$ から $j = ${h(j)}$ です。`], [N % 2 === 0 ? 'An even number of spots means a half-integer $j$, which no orbital motion can produce: it is the mark of spin.' : 'An odd number of spots means an integer $j$, which orbital angular momentum can also give.', N % 2 === 0 ? '斑点の数が偶数なら $j$ は半整数で、軌道運動からは生じません。スピンのしるしです。' : '斑点の数が奇数なら $j$ は整数で、軌道角運動量でも生じます。']],
          set: N <= 5 ? { j, mid: 0, th3: 0 } : undefined,
        };
      }
      const th = r.pick([30, 45, 60, 90, 120, 135, 150, 180]), up = r.chance(0.5), p = up ? Math.cos((th * D) / 2) ** 2 : Math.sin((th * D) / 2) ** 2;
      return {
        q: [`Spin-$\\tfrac12$ atoms leave analyzer 1 with $m = +\\tfrac12$ along $z$. The next analyzer has its field axis at $${deg(th)}$ to $z$. What fraction of the atoms land in its $${up ? '+' : '-'}\\tfrac12$ spot?`, `スピン $\\tfrac12$ の原子が $z$ 方向に $m = +\\tfrac12$ で分析器 1 を出ます。次の分析器の磁場の軸は $z$ から $${deg(th)}$ 傾いています。その $${up ? '+' : '-'}\\tfrac12$ の斑点に届く原子の割合はいくらですか。`],
        a: { type: 'num', v: p, tol: 0.002 },
        hint: ['For spin $\\tfrac12$ the probabilities are $\\cos^2(\\theta/2)$ and $\\sin^2(\\theta/2)$: half the angle, not the angle.', 'スピン $\\tfrac12$ では確率は $\\cos^2(\\theta/2)$ と $\\sin^2(\\theta/2)$ です。角度そのものではなく半分の角度です。'],
        sol: [[`The probability is $${up ? '\\cos' : '\\sin'}^2(${th}^\\circ/2) = ${n(p, 4)}$.`, `確率は $${up ? '\\cos' : '\\sin'}^2(${th}^\\circ/2) = ${n(p, 4)}$ です。`], [`At $90^\\circ$ the two outcomes are equally likely, and only at $180^\\circ$ is the result certain again: half angles are the fingerprint of spin $\\tfrac12$.`, `$90^\\circ$ では二つの結果は同じ確率で、$180^\\circ$ でようやく再び確実になります。半分の角度はスピン $\\tfrac12$ の特徴です。`]],
        set: { j: 0.5, mid: 0, th3: th },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t2 = r.pick([30, 45, 60, 90, 120]), t3 = r.pick([0, 30, 60, 90, 135, 180].filter((x) => x !== t2)), up = r.chance(0.5);
        const p2 = Math.cos((t2 * D) / 2) ** 2, rel = ((t3 - t2) * D) / 2, p3 = up ? Math.cos(rel) ** 2 : Math.sin(rel) ** 2, v = p2 * p3;
        return {
          q: [`Three analyzers for spin-$\\tfrac12$ atoms: the first along $z$ passes $+\\tfrac12$, the second at $${deg(t2)}$ passes its $+\\tfrac12$ beam, the third is at $${deg(t3)}$. What fraction of the atoms leaving the first analyzer land in the third analyzer's $${up ? '+' : '-'}\\tfrac12$ spot?`, `スピン $\\tfrac12$ の原子用の分析器が 3 台あります。1 台目は $z$ 方向で $+\\tfrac12$ を通し、2 台目は $${deg(t2)}$ でその $+\\tfrac12$ のビームを通し、3 台目は $${deg(t3)}$ です。1 台目を出た原子のうち、3 台目の $${up ? '+' : '-'}\\tfrac12$ の斑点に届く割合はいくらですか。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['Multiply: the chance of passing the second analyzer, then the chance at the third, which depends only on the angle between the second and third axes.', '2 台目を通る確率と、3 台目での確率を掛けます。後者は 2 台目と 3 台目の軸の間の角度だけで決まります。'],
          sol: [[`Passing the second: $\\cos^2(${t2}^\\circ/2) = ${n(p2, 4)}$.`, `2 台目を通る確率は $\\cos^2(${t2}^\\circ/2) = ${n(p2, 4)}$ です。`], [`The third analyzer is $${Math.abs(t3 - t2)}^\\circ$ from the second, so the chance is $${up ? '\\cos' : '\\sin'}^2(${Math.abs(t3 - t2)}^\\circ/2) = ${n(p3, 4)}$.`, `3 台目は 2 台目から $${Math.abs(t3 - t2)}^\\circ$ 離れているので、確率は $${up ? '\\cos' : '\\sin'}^2(${Math.abs(t3 - t2)}^\\circ/2) = ${n(p3, 4)}$ です。`], [`The fraction is $${n(p2, 4)} \\times ${n(p3, 4)} = ${n(v, 4)}$; the first analyzer's axis no longer matters once the second has measured.`, `割合は $${n(p2, 4)} \\times ${n(p3, 4)} = ${n(v, 4)}$ です。2 台目が測った後では、1 台目の軸はもう関係ありません。`]],
          set: { j: 0.5, mid: 1, th2: t2, keep: 0, th3: t3 },
        };
      }
      if (form === 1) {
        const j = r.pick([1, 1.5, 2]), th = r.pick([30, 45, 60, 90, 120]), mp = r.pick([j, j - 1, -j]), b = th * D;
        const k = Math.round(j + mp), p = C(Math.round(2 * j), k) * Math.cos(b / 2) ** (2 * (j + mp)) * Math.sin(b / 2) ** (2 * (j - mp));
        return {
          q: [`Atoms with $j = ${h(j)}$ leave analyzer 1 with $m = +j$ along $z$. The next analyzer is turned through $${deg(th)}$. What is the probability of the spot $m' = ${h(mp, true)}$?`, `$j = ${h(j)}$ の原子が $z$ 方向に $m = +j$ で分析器 1 を出ます。次の分析器は $${deg(th)}$ 回してあります。斑点 $m' = ${h(mp, true)}$ の確率はいくらですか。`],
          a: { type: 'num', v: p, tol: 0.002 },
          hint: ['For a state with $m = j$: $P(m\') = \\binom{2j}{j+m\'}\\cos^{2(j+m\')}\\tfrac\\theta2\\,\\sin^{2(j-m\')}\\tfrac\\theta2$.', '$m = j$ の状態では $P(m\') = \\binom{2j}{j+m\'}\\cos^{2(j+m\')}\\tfrac\\theta2\\,\\sin^{2(j-m\')}\\tfrac\\theta2$ です。'],
          sol: [[`Here $2j = ${Math.round(2 * j)}$, $j + m' = ${k}$, $j - m' = ${Math.round(j - mp)}$, and the binomial coefficient is $${C(Math.round(2 * j), k)}$.`, `ここで $2j = ${Math.round(2 * j)}$、$j + m' = ${k}$、$j - m' = ${Math.round(j - mp)}$ で、二項係数は $${C(Math.round(2 * j), k)}$ です。`], [`$P = ${C(Math.round(2 * j), k)}\\cos^{${Math.round(2 * (j + mp))}}${th / 2}^\\circ\\,\\sin^{${Math.round(2 * (j - mp))}}${th / 2}^\\circ = ${n(p, 4)}$.`, `$P = ${C(Math.round(2 * j), k)}\\cos^{${Math.round(2 * (j + mp))}}${th / 2}^\\circ\\,\\sin^{${Math.round(2 * (j - mp))}}${th / 2}^\\circ = ${n(p, 4)}$ です。`], ['A spin $j$ in the state $m = j$ behaves like $2j$ spin-$\\tfrac12$ particles all pointing up, each flipping independently with $\\sin^2(\\theta/2)$: hence the binomial law.', '$m = j$ の状態のスピン $j$ は、すべて上を向いた $2j$ 個のスピン $\\tfrac12$ の粒子のようにふるまい、それぞれが独立に確率 $\\sin^2(\\theta/2)$ で反転します。だから二項分布になります。']],
          set: { j, mid: 0, th3: th },
        };
      }
      const t2 = r.pick([30, 45, 60, 90, 120, 150]), keepTop = r.chance(0.6), b = t2 * D;
      const p2 = keepTop ? Math.cos(b / 2) ** 2 : Math.sin(b / 2) ** 2, p3 = keepTop ? Math.sin(b / 2) ** 2 : Math.cos(b / 2) ** 2, v = p2 * p3;
      return {
        q: [`Spin-$\\tfrac12$ atoms leave analyzer 1 with $m = +\\tfrac12$ along $z$, so none has $-\\tfrac12$ along $z$. Analyzer 2 at $${deg(t2)}$ passes only its ${keepTop ? 'upper' : 'lower'} beam, and analyzer 3 points along $z$ again. What fraction of the atoms leaving analyzer 1 land in the $-\\tfrac12$ spot?`, `スピン $\\tfrac12$ の原子が $z$ 方向に $m = +\\tfrac12$ で分析器 1 を出るので、$z$ 方向に $-\\tfrac12$ をもつ原子はありません。$${deg(t2)}$ の分析器 2 は${keepTop ? '上' : '下'}のビームだけを通し、分析器 3 は再び $z$ 方向です。分析器 1 を出た原子のうち $-\\tfrac12$ の斑点に届く割合はいくらですか。`],
        a: { type: 'num', v, tol: 0.002 },
        hint: ['The atoms that pass analyzer 2 have forgotten $z$: they are in a definite state along the axis of analyzer 2.', '分析器 2 を通った原子は $z$ のことを忘れています。分析器 2 の軸の方向に確定した状態にあります。'],
        sol: [[`Passing analyzer 2 (${keepTop ? 'upper' : 'lower'} beam): $${keepTop ? '\\cos' : '\\sin'}^2(${t2}^\\circ/2) = ${n(p2, 4)}$.`, `分析器 2（${keepTop ? '上' : '下'}のビーム）を通る確率は $${keepTop ? '\\cos' : '\\sin'}^2(${t2}^\\circ/2) = ${n(p2, 4)}$ です。`], [`From that state, the chance of $-\\tfrac12$ along $z$ is $${keepTop ? '\\sin' : '\\cos'}^2(${t2}^\\circ/2) = ${n(p3, 4)}$.`, `その状態から $z$ 方向に $-\\tfrac12$ が出る確率は $${keepTop ? '\\sin' : '\\cos'}^2(${t2}^\\circ/2) = ${n(p3, 4)}$ です。`], [`So $${n(v, 4)}$ of the atoms reach a spot that was empty without analyzer 2: measuring along another axis erases the earlier result.`, `したがって原子の $${n(v, 4)}$ が、分析器 2 がなければ空だった斑点に届きます。別の軸で測ると前の結果が消えるのです。`]],
        set: { j: 0.5, mid: 1, th2: t2, keep: keepTop ? 0 : 1, th3: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const j = r.pick([0.5, 1]);
        const v = j === 0.5 ? 'sin(x)^2/4' : 'sin(x)^4/16';
        return {
          q: [`Atoms with $j = ${h(j)}$ leave analyzer 1 with $m = +j$ along $z$. Analyzer 2, at angle $x$ (radians) to $z$, passes only $m = +j$ along its axis; analyzer 3 points along $z$. Find, as a function of $x$, the fraction of the atoms leaving analyzer 1 that land in the $m' = -j$ spot.`, `$j = ${h(j)}$ の原子が $z$ 方向に $m = +j$ で分析器 1 を出ます。$z$ から角度 $x$（ラジアン）の分析器 2 はその軸方向の $m = +j$ だけを通し、分析器 3 は $z$ 方向です。分析器 1 を出た原子のうち斑点 $m' = -j$ に届く割合を $x$ の関数で求めてください。`],
          a: { type: 'expr', v, vars: ['x'], dom: { x: [0.2, 3] } },
          hint: ['Both factors are the binomial law at its ends: $\\cos^{4j}(x/2)$ to pass, $\\sin^{4j}(x/2)$ to flip all the way.', 'どちらの因子も二項分布の端の値です。通る確率は $\\cos^{4j}(x/2)$、完全に反転する確率は $\\sin^{4j}(x/2)$ です。'],
          sol: [[`Passing analyzer 2 has probability $\\cos^{${4 * j}}(x/2)$; then $m' = -j$ along $z$, at angle $x$ from the new axis, has probability $\\sin^{${4 * j}}(x/2)$.`, `分析器 2 を通る確率は $\\cos^{${4 * j}}(x/2)$ です。次に、新しい軸から角度 $x$ の $z$ 方向で $m' = -j$ が出る確率は $\\sin^{${4 * j}}(x/2)$ です。`], [`Their product is $(\\tfrac12\\sin x)^{${4 * j}}$ by $\\sin x = 2\\sin\\tfrac x2\\cos\\tfrac x2$, that is $${j === 0.5 ? '\\tfrac14\\sin^2 x' : '\\tfrac1{16}\\sin^4 x'}$.`, `積は $\\sin x = 2\\sin\\tfrac x2\\cos\\tfrac x2$ により $(\\tfrac12\\sin x)^{${4 * j}}$、すなわち $${j === 0.5 ? '\\tfrac14\\sin^2 x' : '\\tfrac1{16}\\sin^4 x'}$ です。`], [`It is largest at $x = \\pi/2$, ${j === 0.5 ? 'a quarter' : 'one sixteenth'} of the atoms, and zero at $x = 0$ and $x = \\pi$, where analyzer 2 measures along the same line as the others.`, `$x = \\pi/2$ で最大の ${j === 0.5 ? '4 分の 1' : '16 分の 1'} になり、分析器 2 が他と同じ直線上で測る $x = 0$ と $x = \\pi$ では 0 です。`]],
          set: { j, mid: 1, th2: 90, keep: 0, th3: 0 },
        };
      }
      if (form === 1) {
        const [pt, pj, p] = r.pick([['\\tfrac34', '\\tfrac34', 0.75], ['\\tfrac14', '\\tfrac14', 0.25], ['\\tfrac12', '\\tfrac12', 0.5], ['0.9', '0.9', 0.9], ['0.1', '0.1', 0.1], ['0.6', '0.6', 0.6]]);
        const th = (2 * Math.acos(Math.sqrt(p))) / D;
        return {
          q: [`Spin-$\\tfrac12$ atoms leave analyzer 1 with $m = +\\tfrac12$ along $z$. Through what angle $\\theta$ between $0^\\circ$ and $180^\\circ$ must the next analyzer be turned so that a fraction $${pt}$ of them land in its $+\\tfrac12$ spot? In degrees.`, `スピン $\\tfrac12$ の原子が $z$ 方向に $m = +\\tfrac12$ で分析器 1 を出ます。次の分析器を $0^\\circ$ から $180^\\circ$ の間のどの角度 $\\theta$ だけ回せば、その $+\\tfrac12$ の斑点に原子の $${pj}$ が届きますか。度で答えてください。`],
          a: { type: 'num', v: th, tol: 0.1, unit: ['°', '°'] },
          hint: ['Solve $\\cos^2(\\theta/2) = p$.', '$\\cos^2(\\theta/2) = p$ を解きます。'],
          sol: [[`$\\cos(\\theta/2) = \\sqrt{${pt}} = ${n(Math.sqrt(p), 4)}$, so $\\theta/2 = ${n(th / 2, 4)}^\\circ$.`, `$\\cos(\\theta/2) = \\sqrt{${pt}} = ${n(Math.sqrt(p), 4)}$ なので $\\theta/2 = ${n(th / 2, 4)}^\\circ$ です。`], [`$\\theta = ${n(th, 4)}^\\circ$. A classical magnet would give the average $\\cos\\theta$ instead; quantum mechanics gives the same average, $2p - 1 = \\cos\\theta$, but only two outcomes.`, `$\\theta = ${n(th, 4)}^\\circ$ です。古典的な磁石なら平均値 $\\cos\\theta$ が得られます。量子力学でも平均は $2p - 1 = \\cos\\theta$ と同じですが、結果は二つしかありません。`]],
          set: { j: 0.5, mid: 0, th3: Math.round(th) },
        };
      }
      const N = r.int(2, 10), v = Math.cos(PI / (2 * N)) ** (2 * N);
      return {
        q: [`Spin-$\\tfrac12$ atoms prepared with $m = +\\tfrac12$ along $z$ pass $${N}$ analyzers in a row, each turned a further $180^\\circ/${N}$ from the one before and each passing only its upper beam. The last one points along $-z$. What fraction of the atoms come out, now with spin reversed?`, `$z$ 方向に $m = +\\tfrac12$ で準備したスピン $\\tfrac12$ の原子が、$${N}$ 台の分析器を順に通ります。各分析器は前のものからさらに $180^\\circ/${N}$ 回してあり、上のビームだけを通します。最後の分析器は $-z$ 方向を向いています。スピンが反転して出てくる原子の割合はいくらですか。`],
        a: { type: 'num', v, tol: 0.002 },
        hint: ['Each step passes $\\cos^2$ of half the step angle, independently of the steps before.', '各段階は、それまでの段階に関係なく、段階の角度の半分の $\\cos^2$ の割合を通します。'],
        sol: [[`Each analyzer is $${n(180 / N, 4)}^\\circ$ from the previous state, so it passes $\\cos^2(${n(90 / N, 4)}^\\circ) = ${n(Math.cos(PI / (2 * N)) ** 2, 4)}$.`, `各分析器は直前の状態から $${n(180 / N, 4)}^\\circ$ 離れているので、$\\cos^2(${n(90 / N, 4)}^\\circ) = ${n(Math.cos(PI / (2 * N)) ** 2, 4)}$ を通します。`], [`After $${N}$ steps: $\\cos^{${2 * N}}(90^\\circ/${N}) = ${n(v, 4)}$.`, `$${N}$ 段階の後は $\\cos^{${2 * N}}(90^\\circ/${N}) = ${n(v, 4)}$ です。`], ['A single analyzer along $-z$ would pass none; many small turns approach all of them, because the loss per step falls like the square of the step.', '$-z$ 方向の分析器 1 台なら何も通しませんが、小さく何度も回すとほとんどすべてが通ります。1 段階あたりの損失が段階の角度の 2 乗のように小さくなるからです。']],
        set: N === 2 ? { j: 0.5, mid: 1, th2: 90, keep: 0, th3: 180 } : undefined,
      };
    },
  ];

  /* ---------------- angmom-rotation ---------------- */
  const stateSet = (j, m, beta) => (j <= 8 ? { j, k: Math.round(j - m), beta } : undefined);
  Q['angmom-rotation'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const j = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4]), half = Math.round(2 * j) % 2 === 1;
        return {
          q: [`A state $|j, m\\rangle$ with $j = ${h(j)}$ is rotated through $360^\\circ$ about any axis. What becomes of the state vector?`, `$j = ${h(j)}$ の状態 $|j, m\\rangle$ を任意の軸のまわりに $360^\\circ$ 回します。状態ベクトルはどうなりますか。`],
          a: { type: 'choice', fixed: true, opts: [['It returns exactly to itself', 'まったく元のベクトルに戻る'], ['It returns as minus itself', '符号が反転したベクトルに戻る'], ['It becomes a different state with another $m$', '別の $m$ をもつ別の状態になる']], v: half ? 1 : 0 },
          hint: ['$d^{\\,j}(2\\pi) = (-1)^{2j}$ times the identity.', '$d^{\\,j}(2\\pi)$ は単位行列の $(-1)^{2j}$ 倍です。'],
          sol: [[`Every amplitude is multiplied by $(-1)^{2j} = (-1)^{${Math.round(2 * j)}} = ${half ? '-1' : '+1'}$.`, `すべての振幅に $(-1)^{2j} = (-1)^{${Math.round(2 * j)}} = ${half ? '-1' : '+1'}$ がかかります。`], [half ? 'A half-integer spin comes back as minus itself and needs $720^\\circ$ to return exactly; the sign is invisible in one spin, but shows in interference with an unrotated beam, as in neutron interferometry.' : 'An integer angular momentum returns exactly after one turn, as any classical rotating object does.', half ? '半整数のスピンは符号が反転した状態に戻り、正確に戻るには $720^\\circ$ が必要です。この符号は 1 個のスピンでは見えませんが、中性子干渉計のように回していないビームとの干渉で現れます。' : '整数の角運動量は、古典的な回転体と同じく 1 回転で正確に元に戻ります。']],
          set: stateSet(j, j, 360),
        };
      }
      if (form === 1) {
        const j = r.pick([1, 1.5, 2, 2.5, 3]), m = j - r.int(0, Math.round(2 * j)), b = r.pick([30, 45, 60, 90, 120, 135, 150]), v = m * Math.cos(b * D);
        return {
          q: [`The state $|j, m\\rangle = |${h(j)}, ${h(m)}\\rangle$ is rotated through $${deg(b)}$ about the $y$ axis. What is the mean value of $J_z/\\hbar$ in the rotated state?`, `状態 $|j, m\\rangle = |${h(j)}, ${h(m)}\\rangle$ を $y$ 軸のまわりに $${deg(b)}$ 回します。回した状態での $J_z/\\hbar$ の平均値はいくらですか。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['The mean value turns like a classical vector: $\\langle J_z\\rangle = m\\cos\\beta$.', '平均値は古典的なベクトルのように回ります。$\\langle J_z\\rangle = m\\cos\\beta$ です。'],
          sol: [[`$\\langle J_z\\rangle/\\hbar = ${h(m)}\\cos ${b}^\\circ = ${n(v, 4)}$.`, `$\\langle J_z\\rangle/\\hbar = ${h(m)}\\cos ${b}^\\circ = ${n(v, 4)}$ です。`], ['Each single measurement still gives one of the values $j, j-1, \\dots, -j$; only their average follows the classical projection.', '1 回ごとの測定は $j, j-1, \\dots, -j$ のどれかの値を与えます。古典的な射影に従うのは平均だけです。']],
          set: stateSet(j, m, b),
        };
      }
      const j = r.pick([1.5, 2, 2.5, 3, 4, 5, 6.5]), N = Math.round(2 * j + 1);
      return {
        q: [`A spin with $j = ${h(j)}$ is rotated by some angle and $J_z$ is measured. How many different results are possible?`, `$j = ${h(j)}$ のスピンをある角度だけ回してから $J_z$ を測ります。何通りの結果がありえますか。`],
        a: { type: 'int', v: N },
        hint: ['Rotation mixes the states $|j, m\\rangle$ of one $j$ among themselves; it never changes $j$.', '回転は同じ $j$ の状態 $|j, m\\rangle$ どうしを混ぜるだけで、$j$ は変えません。'],
        sol: [[`The results are $m'\\hbar$ with $m' = ${h(j)}, \\dots, ${h(-j)}$.`, `結果は $m'\\hbar$ で、$m' = ${h(j)}, \\dots, ${h(-j)}$ です。`], [`That is $2j + 1 = ${N}$ results; the $d$-matrix is a $${N} \\times ${N}$ matrix.`, `これは $2j + 1 = ${N}$ 通りで、$d$ 行列は $${N} \\times ${N}$ の行列です。`]],
        set: stateSet(j, j, 60),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const j = r.pick([0.5, 1, 1.5, 2, 3]), b = r.pick([30, 45, 60, 90, 120]), v = Math.cos((b * D) / 2) ** (4 * j);
        return {
          q: [`The state $|${h(j)}, ${h(j)}\\rangle$ is rotated through $${deg(b)}$. What is the probability that $J_z$ still gives $m' = ${h(j)}$?`, `状態 $|${h(j)}, ${h(j)}\\rangle$ を $${deg(b)}$ 回します。$J_z$ がまだ $m' = ${h(j)}$ を与える確率はいくらですか。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['$d^{\\,j}_{jj}(\\beta) = \\cos^{2j}(\\beta/2)$; square it.', '$d^{\\,j}_{jj}(\\beta) = \\cos^{2j}(\\beta/2)$ を 2 乗します。'],
          sol: [[`$P = \\cos^{${Math.round(4 * j)}}(${b / 2}^\\circ) = ${n(v, 4)}$.`, `$P = \\cos^{${Math.round(4 * j)}}(${b / 2}^\\circ) = ${n(v, 4)}$ です。`], ['The larger $j$, the faster this falls with the angle: a big spin behaves more like a classical arrow that is plainly no longer pointing up.', '$j$ が大きいほど角度とともに速く下がります。大きなスピンほど、もう上を向いていないことがはっきりした古典的な矢印に近くなります。']],
          set: stateSet(j, j, b),
        };
      }
      if (form === 1) {
        const b = r.pick([30, 45, 60, 90, 120, 135, 150]), c = Math.cos(b * D), s = Math.sin(b * D), sub = r.int(0, 2);
        const cases = [
          ['1', '0', s * s / 2, `\\tfrac12\\sin^2\\beta = \\tfrac12\\sin^2 ${b}^\\circ`, 1],
          ['1', '-1', ((1 - c) / 2) ** 2, `\\bigl(\\tfrac{1-\\cos\\beta}{2}\\bigr)^2 = \\bigl(\\tfrac{1-\\cos ${b}^\\circ}{2}\\bigr)^2`, 1],
          ['0', '0', c * c, `\\cos^2\\beta = \\cos^2 ${b}^\\circ`, 0],
        ];
        const [mt, mpt, v, expr, mm] = cases[sub];
        return {
          q: [`For $j = 1$, the state $|1, ${mt}\\rangle$ is rotated through $${deg(b)}$ about $y$. What is the probability of finding $m' = ${mpt}$?`, `$j = 1$ の状態 $|1, ${mt}\\rangle$ を $y$ 軸のまわりに $${deg(b)}$ 回します。$m' = ${mpt}$ が見つかる確率はいくらですか。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['$d^{1}_{11} = \\tfrac{1+\\cos\\beta}{2}$, $d^{1}_{01} = \\tfrac{\\sin\\beta}{\\sqrt2}$, $d^{1}_{-11} = \\tfrac{1-\\cos\\beta}{2}$, $d^{1}_{00} = \\cos\\beta$.', '$d^{1}_{11} = \\tfrac{1+\\cos\\beta}{2}$、$d^{1}_{01} = \\tfrac{\\sin\\beta}{\\sqrt2}$、$d^{1}_{-11} = \\tfrac{1-\\cos\\beta}{2}$、$d^{1}_{00} = \\cos\\beta$ です。'],
          sol: [[`$P = ${expr} = ${n(v, 4)}$.`, `$P = ${expr} = ${n(v, 4)}$ です。`], [`The three probabilities for one starting state add to one, since the rows of $d^{1}$ are unit vectors.`, `$d^{1}$ の行は単位ベクトルなので、一つの初めの状態に対する 3 つの確率の和は 1 です。`]],
          set: { j: 1, k: 1 - mm, beta: b },
        };
      }
      const j = r.pick([1, 1.5, 2, 3, 4]), m = j - r.int(0, Math.round(j)), b = r.pick([30, 45, 60, 90, 120]);
      const va = ((j * (j + 1) - m * m) * Math.sin(b * D) ** 2) / 2, v = Math.sqrt(va);
      return {
        q: [`The state $|${h(j)}, ${h(m)}\\rangle$ is rotated through $${deg(b)}$. What is the spread $\\Delta J_z/\\hbar$ (the standard deviation) of the results?`, `状態 $|${h(j)}, ${h(m)}\\rangle$ を $${deg(b)}$ 回します。結果のばらつき $\\Delta J_z/\\hbar$（標準偏差）はいくらですか。`],
        a: { type: 'num', v, tol: 0.002 },
        hint: ['$(\\Delta J_z)^2 = \\tfrac12\\,[\\,j(j+1) - m^2\\,]\\sin^2\\beta$ in units of $\\hbar^2$.', '$\\hbar^2$ を単位として $(\\Delta J_z)^2 = \\tfrac12\\,[\\,j(j+1) - m^2\\,]\\sin^2\\beta$ です。'],
        sol: [[`$j(j+1) - m^2 = ${n(j * (j + 1), 4)} - ${n(m * m, 4)} = ${n(j * (j + 1) - m * m, 4)}$.`, `$j(j+1) - m^2 = ${n(j * (j + 1), 4)} - ${n(m * m, 4)} = ${n(j * (j + 1) - m * m, 4)}$ です。`], [`$(\\Delta J_z)^2 = \\tfrac12 \\times ${n(j * (j + 1) - m * m, 4)} \\times \\sin^2 ${b}^\\circ = ${n(va, 4)}$, so $\\Delta J_z = ${n(v, 4)}\\,\\hbar$.`, `$(\\Delta J_z)^2 = \\tfrac12 \\times ${n(j * (j + 1) - m * m, 4)} \\times \\sin^2 ${b}^\\circ = ${n(va, 4)}$ なので $\\Delta J_z = ${n(v, 4)}\\,\\hbar$ です。`], ['The components perpendicular to $z$ were never zero: even $|j, j\\rangle$ has $\\langle J_x^2\\rangle = j/2$, and rotation brings that spread into view.', '$z$ に垂直な成分はもともと 0 ではありません。$|j, j\\rangle$ でさえ $\\langle J_x^2\\rangle = j/2$ で、回転するとそのばらつきが見えてきます。']],
        set: stateSet(j, m, b),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const sub = r.int(0, 3);
        const cases = [
          ['1', '1', '0', 'sin(x)^2/2', '\\tfrac12\\sin^2 x', 1, 1],
          ['1', '1', '1', '(1+cos(x))^2/4', '\\tfrac14(1+\\cos x)^2', 1, 1],
          ['\\tfrac12', '\\tfrac12', '-\\tfrac12', 'sin(x/2)^2', '\\sin^2\\tfrac x2', 0.5, 0.5],
          ['1', '0', '0', 'cos(x)^2', '\\cos^2 x', 1, 0],
        ];
        const [jt, mt, mpt, v, tex, j, m] = cases[sub];
        return {
          q: [`The state $|${jt}, ${mt}\\rangle$ is rotated through an angle $x$ (radians) about $y$. Write the probability of finding $m' = ${mpt}$ as a function of $x$.`, `状態 $|${jt}, ${mt}\\rangle$ を $y$ 軸のまわりに角度 $x$（ラジアン）回します。$m' = ${mpt}$ が見つかる確率を $x$ の関数で書いてください。`],
          a: { type: 'expr', v, vars: ['x'], dom: { x: [0.2, 3] } },
          hint: ['Square the matrix element of $d^{\\,j}(x)$; for $j = 1$ use the half-angle forms $\\tfrac{1\\pm\\cos x}{2}$ and $\\tfrac{\\sin x}{\\sqrt2}$.', '$d^{\\,j}(x)$ の行列要素を 2 乗します。$j = 1$ では $\\tfrac{1\\pm\\cos x}{2}$ と $\\tfrac{\\sin x}{\\sqrt2}$ を使います。'],
          sol: [[`The amplitude is $d^{\\,${jt}}_{${mpt},${mt}}(x)$, and its square is $${tex}$.`, `振幅は $d^{\\,${jt}}_{${mpt},${mt}}(x)$ で、その 2 乗は $${tex}$ です。`], ['At $x = 0$ the result is certain ($m\' = m$) or impossible, and the probabilities for all $m\'$ add to one at every angle.', '$x = 0$ では結果は確実（$m\' = m$）か不可能で、どの角度でもすべての $m\'$ の確率の和は 1 です。']],
          set: { j, k: Math.round(j - m), beta: 90 },
        };
      }
      if (form === 1) {
        const j = r.pick([0.5, 1, 1.5, 2, 3, 4]), v = (2 * Math.acos(2 ** (-1 / (4 * j)))) / D;
        return {
          q: [`Through what angle $\\beta$ (between $0^\\circ$ and $180^\\circ$) must the state $|${h(j)}, ${h(j)}\\rangle$ be rotated so that $m' = ${h(j)}$ is found with probability exactly $\\tfrac12$? In degrees.`, `状態 $|${h(j)}, ${h(j)}\\rangle$ を（$0^\\circ$ から $180^\\circ$ の間の）どの角度 $\\beta$ だけ回せば、$m' = ${h(j)}$ が見つかる確率がちょうど $\\tfrac12$ になりますか。度で答えてください。`],
          a: { type: 'num', v, tol: 0.1, unit: ['°', '°'] },
          hint: ['Solve $\\cos^{4j}(\\beta/2) = \\tfrac12$.', '$\\cos^{4j}(\\beta/2) = \\tfrac12$ を解きます。'],
          sol: [[`$\\cos(\\beta/2) = 2^{-1/${Math.round(4 * j)}} = ${n(2 ** (-1 / (4 * j)), 5)}$.`, `$\\cos(\\beta/2) = 2^{-1/${Math.round(4 * j)}} = ${n(2 ** (-1 / (4 * j)), 5)}$ です。`], [`$\\beta = 2\\arccos(${n(2 ** (-1 / (4 * j)), 5)}) = ${n(v, 4)}^\\circ$. For large $j$ the angle shrinks like $1/\\sqrt j$: a large spin is knocked out of its state by a smaller turn.`, `$\\beta = 2\\arccos(${n(2 ** (-1 / (4 * j)), 5)}) = ${n(v, 4)}^\\circ$ です。$j$ が大きいとこの角度は $1/\\sqrt j$ のように小さくなります。大きなスピンほど小さな回転で状態から外れます。`]],
          set: stateSet(j, j, Math.round(v)),
        };
      }
      const j = r.pick([2, 5, 10, 50, 200, 1000]), v = Math.sqrt(j / 2) / Math.sqrt(j * (j + 1));
      return {
        q: [`The state $|j, j\\rangle$ with $j = ${j}$ is rotated through $90^\\circ$. Its spread $\\Delta J_z$ is how large a fraction of the length $\\sqrt{j(j+1)}\\,\\hbar$ of the angular momentum?`, `$j = ${j}$ の状態 $|j, j\\rangle$ を $90^\\circ$ 回します。そのばらつき $\\Delta J_z$ は角運動量の長さ $\\sqrt{j(j+1)}\\,\\hbar$ の何倍ですか。`],
        a: { type: 'num', v, rel: 0.005 },
        hint: ['At $90^\\circ$ with $m = j$: $(\\Delta J_z)^2 = \\tfrac12\\,[\\,j(j+1) - j^2\\,] = j/2$.', '$90^\\circ$、$m = j$ では $(\\Delta J_z)^2 = \\tfrac12\\,[\\,j(j+1) - j^2\\,] = j/2$ です。'],
        sol: [[`$\\Delta J_z = \\sqrt{j/2}\\,\\hbar = ${n(Math.sqrt(j / 2), 4)}\\,\\hbar$ and the length is $${n(Math.sqrt(j * (j + 1)), 5)}\\,\\hbar$.`, `$\\Delta J_z = \\sqrt{j/2}\\,\\hbar = ${n(Math.sqrt(j / 2), 4)}\\,\\hbar$、長さは $${n(Math.sqrt(j * (j + 1)), 5)}\\,\\hbar$ です。`], [`The ratio is $${n(v, 4)}$, falling like $1/\\sqrt{2j}$: for large $j$ the direction of the angular momentum becomes sharp, and the classical arrow emerges.`, `比は $${n(v, 4)}$ で、$1/\\sqrt{2j}$ のように小さくなります。$j$ が大きいと角運動量の向きがはっきりし、古典的な矢印が現れます。`]],
        set: j <= 8 ? { j, k: 0, beta: 90 } : undefined,
      };
    },
  ];

  /* ---------------- angmom-coupling ---------------- */
  const pickJ = (r) => r.pick(JS);
  const states = (j) => { const o = []; for (let k = 0; k <= Math.round(2 * j); k++) o.push(j - k); return o; };
  const cset = (j1, j2, m1, m2, J) => ({ j1, j2, m1, m2, J });
  Q['angmom-coupling'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const j1 = r.pick([0.5, 1, 1.5, 2, 2.5, 3]), j2 = r.pick([0.5, 1, 1.5, 2]), N = Math.round((2 * j1 + 1) * (2 * j2 + 1));
        return {
          q: [`Two angular momenta $j_1 = ${h(j1)}$ and $j_2 = ${h(j2)}$ are combined. How many states $|m_1, m_2\\rangle$ does the product basis have?`, `二つの角運動量 $j_1 = ${h(j1)}$ と $j_2 = ${h(j2)}$ を合成します。積の基底 $|m_1, m_2\\rangle$ には状態がいくつありますか。`],
          a: { type: 'int', v: N },
          hint: ['Each factor has $2j + 1$ states.', 'それぞれの因子には $2j + 1$ 個の状態があります。'],
          sol: [[`$(2j_1 + 1)(2j_2 + 1) = ${Math.round(2 * j1 + 1)} \\times ${Math.round(2 * j2 + 1)} = ${N}$.`, `$(2j_1 + 1)(2j_2 + 1) = ${Math.round(2 * j1 + 1)} \\times ${Math.round(2 * j2 + 1)} = ${N}$ です。`], ['The coupled basis must have the same number of states, since it spans the same space.', '結合した基底も同じ空間を張るので、状態の数は同じです。']],
          set: j1 <= 2 ? cset(j1, j2, j1, j2, j1 + j2) : undefined,
        };
      }
      if (form === 1) {
        const j1 = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]), j2 = r.pick([0.5, 1, 1.5, 2]), lo = r.chance(0.5), v = lo ? Math.abs(j1 - j2) : j1 + j2;
        return {
          q: [`Combining $j_1 = ${h(j1)}$ with $j_2 = ${h(j2)}$, what is the ${lo ? 'smallest' : 'largest'} possible total angular momentum $J$?`, `$j_1 = ${h(j1)}$ と $j_2 = ${h(j2)}$ を合成するとき、全角運動量 $J$ の${lo ? '最小' : '最大'}値はいくらですか。`],
          a: { type: 'num', v, show: h(v) },
          hint: ['$J$ runs from $|j_1 - j_2|$ to $j_1 + j_2$ in whole steps.', '$J$ は $|j_1 - j_2|$ から $j_1 + j_2$ まで 1 ずつ変わります。'],
          sol: [[`$J_{\\min} = |${h(j1)} - ${h(j2)}| = ${h(Math.abs(j1 - j2))}$ and $J_{\\max} = ${h(j1 + j2)}$.`, `$J_{\\min} = |${h(j1)} - ${h(j2)}| = ${h(Math.abs(j1 - j2))}$、$J_{\\max} = ${h(j1 + j2)}$ です。`], ['These are the triangle conditions: in the vector model the three lengths must close into a triangle, with the extremes parallel and antiparallel.', 'これは三角形の条件です。ベクトル模型では三つの長さが三角形を閉じなければならず、両端は平行と反平行に当たります。']],
          set: j1 <= 2 ? cset(j1, j2, j1, j2 - Math.round(2 * j2) * (lo ? 1 : 0), v) : undefined,
        };
      }
      const j1 = pickJ(r), j2 = pickJ(r), Mv = r.pick(states(j1 + j2)), N = states(j1).filter((a) => Math.abs(Mv - a) <= j2 + 1e-9).length;
      const m1 = Math.min(j1, Mv + j2);
      return {
        q: [`For $j_1 = ${h(j1)}$ and $j_2 = ${h(j2)}$, how many product states $|m_1, m_2\\rangle$ have $M = m_1 + m_2 = ${h(Mv)}$?`, `$j_1 = ${h(j1)}$、$j_2 = ${h(j2)}$ のとき、$M = m_1 + m_2 = ${h(Mv)}$ となる積状態 $|m_1, m_2\\rangle$ はいくつありますか。`],
        a: { type: 'int', v: N },
        hint: ['List the $m_1$ with $|M - m_1| \\le j_2$; the diagonal of the grid through that $M$ shows them.', '$|M - m_1| \\le j_2$ となる $m_1$ を数えます。格子のその $M$ の対角線に並んでいます。'],
        sol: [[`$m_1$ runs from $${h(Math.min(j1, Mv + j2))}$ down to $${h(Math.max(-j1, Mv - j2))}$, which is $${N}$ values.`, `$m_1$ は $${h(Math.min(j1, Mv + j2))}$ から $${h(Math.max(-j1, Mv - j2))}$ まで変わり、$${N}$ 個の値です。`], [`So $${N}$ coupled states share this $M$: one for each $J$ with $J \\ge |M|$.`, `したがってこの $M$ をもつ結合状態も $${N}$ 個で、$J \\ge |M|$ の $J$ ごとに一つずつです。`]],
        set: cset(j1, j2, m1, Mv - m1, Math.max(Math.abs(Mv), Math.abs(j1 - j2))),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const sub = r.int(0, 3);
        const cases = [
          [0.5, -0.5, 1, 1 / Math.SQRT2, '\\tfrac{1}{\\sqrt2}'], [0.5, -0.5, 0, 1 / Math.SQRT2, '\\tfrac{1}{\\sqrt2}'], [-0.5, 0.5, 0, -1 / Math.SQRT2, '-\\tfrac{1}{\\sqrt2}'], [-0.5, 0.5, 1, 1 / Math.SQRT2, '\\tfrac{1}{\\sqrt2}'],
        ];
        const [a, b, J, v, show] = cases[sub];
        return {
          q: [`Two spin-$\\tfrac12$ particles. What is the Clebsch–Gordan coefficient $\\langle \\tfrac12\\,${h(a, true)}\\ \\tfrac12\\,${h(b, true)}|${J}\\,0\\rangle$ (Condon–Shortley signs)?`, `二つのスピン $\\tfrac12$ の粒子です。クレブシュ–ゴルダン係数 $\\langle \\tfrac12\\,${h(a, true)}\\ \\tfrac12\\,${h(b, true)}|${J}\\,0\\rangle$（コンドン–ショートレーの符号）はいくらですか。`],
          a: { type: 'num', v, show, tol: 0.002 },
          hint: ['The triplet state with $M = 0$ is $\\tfrac{1}{\\sqrt2}(|{\\uparrow\\downarrow}\\rangle + |{\\downarrow\\uparrow}\\rangle)$, the singlet $\\tfrac{1}{\\sqrt2}(|{\\uparrow\\downarrow}\\rangle - |{\\downarrow\\uparrow}\\rangle)$.', '$M = 0$ の三重項状態は $\\tfrac{1}{\\sqrt2}(|{\\uparrow\\downarrow}\\rangle + |{\\downarrow\\uparrow}\\rangle)$、一重項状態は $\\tfrac{1}{\\sqrt2}(|{\\uparrow\\downarrow}\\rangle - |{\\downarrow\\uparrow}\\rangle)$ です。'],
          sol: [[`Lowering $|{\\uparrow\\uparrow}\\rangle$ with $J_- = J_{1-} + J_{2-}$ gives the triplet $\\tfrac{1}{\\sqrt2}(|{\\uparrow\\downarrow}\\rangle + |{\\downarrow\\uparrow}\\rangle)$; the singlet is the orthogonal combination, with the first-particle-up term positive.`, `$|{\\uparrow\\uparrow}\\rangle$ に $J_- = J_{1-} + J_{2-}$ を作用させると三重項 $\\tfrac{1}{\\sqrt2}(|{\\uparrow\\downarrow}\\rangle + |{\\downarrow\\uparrow}\\rangle)$ が得られます。一重項はそれに直交する組み合わせで、1 個目が上向きの項を正にとります。`], [`So the coefficient is $${show}$: the singlet is antisymmetric under exchange, the triplet symmetric.`, `したがって係数は $${show}$ です。一重項は入れ替えについて反対称、三重項は対称です。`]],
          set: cset(0.5, 0.5, a, b, J),
        };
      }
      if (form === 1) {
        const j1 = pickJ(r), j2 = pickJ(r), m1 = r.pick(states(j1)), m2 = r.pick(states(j2)), J = j1 + j2, Mv = m1 + m2;
        const p = Math.round(C(Math.round(2 * j1), Math.round(j1 + m1)) * C(Math.round(2 * j2), Math.round(j2 + m2))), q = Math.round(C(Math.round(2 * J), Math.round(J + Mv)));
        return {
          q: [`For $j_1 = ${h(j1)}$, $j_2 = ${h(j2)}$, what is the probability that the coupled state $|J, M\\rangle = |${h(J)}, ${h(Mv)}\\rangle$ is found in the product state $${ket(m1, m2)}$?`, `$j_1 = ${h(j1)}$、$j_2 = ${h(j2)}$ のとき、結合状態 $|J, M\\rangle = |${h(J)}, ${h(Mv)}\\rangle$ が積状態 $${ket(m1, m2)}$ に見つかる確率はいくらですか。`],
          a: { type: 'num', v: p / q, show: frac(p, q), tol: 0.002 },
          hint: ['For the largest $J = j_1 + j_2$: $|\\langle j_1 m_1\\, j_2 m_2|J\\,M\\rangle|^2 = \\binom{2j_1}{j_1+m_1}\\binom{2j_2}{j_2+m_2}\\big/\\binom{2J}{J+M}$.', '最大の $J = j_1 + j_2$ では $|\\langle j_1 m_1\\, j_2 m_2|J\\,M\\rangle|^2 = \\binom{2j_1}{j_1+m_1}\\binom{2j_2}{j_2+m_2}\\big/\\binom{2J}{J+M}$ です。'],
          sol: [[`$\\binom{${Math.round(2 * j1)}}{${Math.round(j1 + m1)}}\\binom{${Math.round(2 * j2)}}{${Math.round(j2 + m2)}} = ${p}$ and $\\binom{${Math.round(2 * J)}}{${Math.round(J + Mv)}} = ${q}$.`, `$\\binom{${Math.round(2 * j1)}}{${Math.round(j1 + m1)}}\\binom{${Math.round(2 * j2)}}{${Math.round(j2 + m2)}} = ${p}$、$\\binom{${Math.round(2 * J)}}{${Math.round(J + Mv)}} = ${q}$ です。`], [`The probability is $${frac(p, q)}$. The stretched multiplet is $2J$ spin-$\\tfrac12$ arrows shared out symmetrically, so the weights are counts of arrangements.`, `確率は $${frac(p, q)}$ です。最も伸びた多重項は $2J$ 本のスピン $\\tfrac12$ の矢印を対称に分け合ったものなので、重みは並べ方の数になります。`]],
          set: cset(j1, j2, m1, m2, J),
        };
      }
      const j1 = pickJ(r), j2 = pickJ(r), m1 = r.pick(states(j1)), m2 = r.pick(states(j2)), v = j1 * (j1 + 1) + j2 * (j2 + 1) + 2 * m1 * m2;
      return {
        q: [`In the product state $${ket(m1, m2)}$ of $j_1 = ${h(j1)}$ and $j_2 = ${h(j2)}$, what is the mean value of $J^2/\\hbar^2$?`, `$j_1 = ${h(j1)}$ と $j_2 = ${h(j2)}$ の積状態 $${ket(m1, m2)}$ で、$J^2/\\hbar^2$ の平均値はいくらですか。`],
        a: { type: 'num', v, tol: 0.002 },
        hint: ['$J^2 = J_1^2 + J_2^2 + 2J_{1z}J_{2z} + J_{1+}J_{2-} + J_{1-}J_{2+}$, and the last two terms have zero mean in a product state.', '$J^2 = J_1^2 + J_2^2 + 2J_{1z}J_{2z} + J_{1+}J_{2-} + J_{1-}J_{2+}$ で、最後の二項は積状態では平均が 0 です。'],
        sol: [[`$j_1(j_1+1) + j_2(j_2+1) = ${n(j1 * (j1 + 1), 4)} + ${n(j2 * (j2 + 1), 4)}$ and $2m_1m_2 = ${n(2 * m1 * m2, 4)}$.`, `$j_1(j_1+1) + j_2(j_2+1) = ${n(j1 * (j1 + 1), 4)} + ${n(j2 * (j2 + 1), 4)}$、$2m_1m_2 = ${n(2 * m1 * m2, 4)}$ です。`], [`$\\langle J^2\\rangle/\\hbar^2 = ${n(v, 4)}$, the average of $J(J+1)$ over the coupled states, weighted by the squares in this row of the table.`, `$\\langle J^2\\rangle/\\hbar^2 = ${n(v, 4)}$ で、表のこの行の 2 乗を重みとした結合状態の $J(J+1)$ の平均です。`]],
        set: cset(j1, j2, m1, m2, j1 + j2),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const j1 = r.pick([1, 1.5, 2, 2.5, 3, 4]), Mv = r.pick(states(j1 + 0.5).slice(1, -1)), up = r.chance(0.5), hiJ = r.chance(0.6);
        const pHi = up ? (2 * j1 + 2 * Mv + 1) / (2 * (2 * j1 + 1)) : (2 * j1 - 2 * Mv + 1) / (2 * (2 * j1 + 1));
        const v = hiJ ? pHi : 1 - pHi, J = hiJ ? j1 + 0.5 : j1 - 0.5, m1 = up ? Mv - 0.5 : Mv + 0.5, m2 = up ? 0.5 : -0.5;
        const num = Math.round((hiJ ? 1 : 0) * (up ? 2 * j1 + 2 * Mv + 1 : 2 * j1 - 2 * Mv + 1) + (hiJ ? 0 : 1) * (up ? 2 * j1 - 2 * Mv + 1 : 2 * j1 + 2 * Mv + 1)), den = Math.round(2 * (2 * j1 + 1));
        return {
          q: [`An electron spin $\\tfrac12$ is added to an orbital angular momentum $\\ell = ${h(j1)}$. The product state $|m_\\ell, m_s\\rangle = ${ket(m1, m2)}$ is measured for $J^2$. What is the probability of $J = ${h(J)}$?`, `電子のスピン $\\tfrac12$ を軌道角運動量 $\\ell = ${h(j1)}$ に加えます。積状態 $|m_\\ell, m_s\\rangle = ${ket(m1, m2)}$ で $J^2$ を測ります。$J = ${h(J)}$ となる確率はいくらですか。`],
          a: { type: 'num', v, show: frac(num, den), tol: 0.002 },
          hint: ['For $j_2 = \\tfrac12$: $|\\langle \\ell,\\, M\\mp\\tfrac12;\\ \\tfrac12,\\, \\pm\\tfrac12\\,|\\,\\ell+\\tfrac12,\\, M\\rangle|^2 = \\dfrac{\\ell \\pm M + \\tfrac12}{2\\ell + 1}$, and the two values of $J$ share the probability.', '$j_2 = \\tfrac12$ では $|\\langle \\ell,\\, M\\mp\\tfrac12;\\ \\tfrac12,\\, \\pm\\tfrac12\\,|\\,\\ell+\\tfrac12,\\, M\\rangle|^2 = \\dfrac{\\ell \\pm M + \\tfrac12}{2\\ell + 1}$ で、二つの $J$ の値が確率を分け合います。'],
          sol: [[`Here $M = m_\\ell + m_s = ${h(Mv)}$ and the spin is ${up ? 'up' : 'down'}, so $P(J = \\ell + \\tfrac12) = \\dfrac{${h(j1)} ${up ? '+' : '-'} ${h(Mv)} + \\tfrac12}{${Math.round(2 * j1 + 1)}} = ${n(pHi, 4)}$.`, `ここで $M = m_\\ell + m_s = ${h(Mv)}$、スピンは${up ? '上' : '下'}向きなので $P(J = \\ell + \\tfrac12) = \\dfrac{${h(j1)} ${up ? '+' : '-'} ${h(Mv)} + \\tfrac12}{${Math.round(2 * j1 + 1)}} = ${n(pHi, 4)}$ です。`], [hiJ ? `So $P(J = ${h(J)}) = ${frac(num, den)}$.` : `So $P(J = ${h(J)}) = 1 - ${n(pHi, 4)} = ${frac(num, den)}$, since only two values of $J$ are possible.`, hiJ ? `したがって $P(J = ${h(J)}) = ${frac(num, den)}$ です。` : `$J$ は二つの値しかとれないので $P(J = ${h(J)}) = 1 - ${n(pHi, 4)} = ${frac(num, den)}$ です。`], ['This is why spin–orbit coupling mixes the simple orbital-times-spin states: fine-structure levels are these coupled states, not the product states.', 'スピン軌道相互作用が軌道とスピンの単純な積状態を混ぜるのはこのためです。微細構造の準位はこれらの結合状態であり、積状態ではありません。']],
          set: j1 <= 2 ? cset(j1, 0.5, m1, m2, J) : undefined,
        };
      }
      if (form === 1) {
        const j1 = pickJ(r), j2 = pickJ(r), Js = []; for (let J = j1 + j2; J >= Math.abs(j1 - j2) - 1e-9; J--) Js.push(J);
        const J = r.pick(Js), c = (J * (J + 1) - j1 * (j1 + 1) - j2 * (j2 + 1)) / (2 * Math.sqrt(j1 * (j1 + 1) * j2 * (j2 + 1))), v = Math.acos(Math.max(-1, Math.min(1, c))) / D;
        return {
          q: [`In the vector model, $\\mathbf J_1$ ($j_1 = ${h(j1)}$) and $\\mathbf J_2$ ($j_2 = ${h(j2)}$) have lengths $\\sqrt{j(j+1)}\\,\\hbar$ and add up to $\\mathbf J$ with $J = ${h(J)}$. What is the angle between $\\mathbf J_1$ and $\\mathbf J_2$? In degrees.`, `ベクトル模型では、$\\mathbf J_1$（$j_1 = ${h(j1)}$）と $\\mathbf J_2$（$j_2 = ${h(j2)}$）の長さは $\\sqrt{j(j+1)}\\,\\hbar$ で、和が $J = ${h(J)}$ の $\\mathbf J$ になります。$\\mathbf J_1$ と $\\mathbf J_2$ の間の角度は何度ですか。`],
          a: { type: 'num', v, tol: 0.1, unit: ['°', '°'] },
          hint: ['Square $\\mathbf J = \\mathbf J_1 + \\mathbf J_2$: $J(J+1) = j_1(j_1+1) + j_2(j_2+1) + 2\\sqrt{j_1(j_1+1)\\,j_2(j_2+1)}\\cos\\theta$.', '$\\mathbf J = \\mathbf J_1 + \\mathbf J_2$ を 2 乗すると $J(J+1) = j_1(j_1+1) + j_2(j_2+1) + 2\\sqrt{j_1(j_1+1)\\,j_2(j_2+1)}\\cos\\theta$ です。'],
          sol: [[`$\\cos\\theta = \\dfrac{${n(J * (J + 1), 4)} - ${n(j1 * (j1 + 1), 4)} - ${n(j2 * (j2 + 1), 4)}}{2\\sqrt{${n(j1 * (j1 + 1), 4)} \\times ${n(j2 * (j2 + 1), 4)}}} = ${n(c, 4)}$.`, `$\\cos\\theta = \\dfrac{${n(J * (J + 1), 4)} - ${n(j1 * (j1 + 1), 4)} - ${n(j2 * (j2 + 1), 4)}}{2\\sqrt{${n(j1 * (j1 + 1), 4)} \\times ${n(j2 * (j2 + 1), 4)}}} = ${n(c, 4)}$ です。`], [`$\\theta = ${n(v, 4)}^\\circ$. Even for the largest $J$ the two vectors are not parallel, because each has a length greater than its largest projection.`, `$\\theta = ${n(v, 4)}^\\circ$ です。最大の $J$ でも二つのベクトルは平行になりません。どちらも長さが最大の射影より大きいからです。`]],
          set: cset(j1, j2, j1, j2 - Math.round(j1 + j2 - J), J),
        };
      }
      const j1 = r.pick([1, 1.5, 2, 2.5, 3]), m1 = r.pick(states(j1)), Mv = m1 + 0.5, num = Math.round(2 * j1 + 2 * Mv + 1), den = Math.round(2 * (2 * j1 + 1));
      return {
        q: [`An orbital angular momentum $\\ell = ${h(j1)}$ and a spin $\\tfrac12$ are coupled to $J = \\ell + \\tfrac12 = ${h(j1 + 0.5)}$. In the state $|J, M\\rangle$ the spin is found pointing up with probability $${frac(num, den)}$. What is $M$?`, `軌道角運動量 $\\ell = ${h(j1)}$ とスピン $\\tfrac12$ を $J = \\ell + \\tfrac12 = ${h(j1 + 0.5)}$ に結合します。状態 $|J, M\\rangle$ でスピンが上向きに見つかる確率は $${frac(num, den)}$ です。$M$ はいくらですか。`],
        a: { type: 'num', v: Mv, show: h(Mv), tol: 0.01 },
        hint: ['Invert $P(m_s = +\\tfrac12) = \\dfrac{\\ell + M + \\tfrac12}{2\\ell + 1}$.', '$P(m_s = +\\tfrac12) = \\dfrac{\\ell + M + \\tfrac12}{2\\ell + 1}$ を逆に解きます。'],
        sol: [[`$\\ell + M + \\tfrac12 = ${frac(num, den)} \\times ${Math.round(2 * j1 + 1)} = ${h(j1 + Mv + 0.5)}$.`, `$\\ell + M + \\tfrac12 = ${frac(num, den)} \\times ${Math.round(2 * j1 + 1)} = ${h(j1 + Mv + 0.5)}$ です。`], [`So $M = ${h(j1 + Mv + 0.5)} - ${h(j1)} - \\tfrac12 = ${h(Mv)}$, and the spin-up part has $m_\\ell = M - \\tfrac12 = ${h(m1)}$. The probability climbs from $0$ at $M = -J$ to $1$ at $M = +J$, where both arrows point up.`, `したがって $M = ${h(j1 + Mv + 0.5)} - ${h(j1)} - \\tfrac12 = ${h(Mv)}$ で、スピンが上向きの部分は $m_\\ell = M - \\tfrac12 = ${h(m1)}$ です。確率は $M = -J$ での $0$ から、二つの矢印がともに上を向く $M = +J$ での $1$ まで増えます。`]],
        set: j1 <= 2 ? cset(j1, 0.5, m1, 0.5, j1 + 0.5) : undefined,
      };
    },
  ];
})();
