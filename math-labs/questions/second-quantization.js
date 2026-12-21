'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, HBARC = 1.054571817e-34 * 299792458, KC = (PI * PI * HBARC) / 240;
  const ket = (ns) => `|${ns.join(',')}\\rangle`;
  const fact = (k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; };
  const sqrtTeX = (x) => (Number.isInteger(Math.sqrt(x)) ? String(Math.sqrt(x)) : `\\sqrt{${x}}`);
  const occ = (r, max) => [0, 1, 2, 3].map(() => r.int(0, max));
  const setOf = (ns, j, stat) => ({ n1: ns[0], n2: ns[1], n3: ns[2], n4: ns[3], j: j + 1, stat });

  /* ---------------- sq-fock-ladder ---------------- */
  Q['sq-fock-ladder'] = [
    (r) => {
      const form = r.int(0, 1), ns = occ(r, 5), j = r.int(0, 3);
      if (form === 0) {
        const cre = r.chance(0.5); if (!cre && ns[j] === 0) ns[j] = r.int(1, 5);
        const amp2 = cre ? ns[j] + 1 : ns[j], op = cre ? `a_${j + 1}^\\dagger` : `a_${j + 1}`, out = ns.slice(); out[j] += cre ? 1 : -1;
        return {
          q: [`For bosons, $${op}${ket(ns)} = c\\,${ket(out)}$. What is $c$?`, `ボース粒子で $${op}${ket(ns)} = c\\,${ket(out)}$ です。$c$ はいくらですか。`],
          a: { type: 'num', v: Math.sqrt(amp2), show: sqrtTeX(amp2) },
          hint: [cre ? 'Creation multiplies by the square root of the new occupation.' : 'Annihilation multiplies by the square root of the old occupation.', cre ? '生成演算子は、新しい占有数の平方根を掛けます。' : '消滅演算子は、元の占有数の平方根を掛けます。'],
          sol: [[`Mode ${j + 1} holds $n_${j + 1} = ${ns[j]}$, and $${op}$ gives the factor $\\sqrt{${cre ? `n+1` : 'n'}} = ${sqrtTeX(amp2)}$.`, `モード ${j + 1} には $n_${j + 1} = ${ns[j]}$ 個あり、$${op}$ は因子 $\\sqrt{${cre ? `n+1` : 'n'}} = ${sqrtTeX(amp2)}$ を与えます。`], [`So $c = ${sqrtTeX(amp2)} \\approx ${n(Math.sqrt(amp2), 4)}$; the other modes are untouched.`, `したがって $c = ${sqrtTeX(amp2)} \\approx ${n(Math.sqrt(amp2), 4)}$ で、ほかのモードは変わりません。`]],
          set: setOf(ns, j, 0),
        };
      }
      const N = ns.reduce((s, x) => s + x, 0);
      return {
        q: [`What eigenvalue does the total number operator $\\hat N = \\sum_k a_k^\\dagger a_k$ have on $${ket(ns)}$?`, `全粒子数演算子 $\\hat N = \\sum_k a_k^\\dagger a_k$ は、$${ket(ns)}$ に対してどんな固有値をもちますか。`],
        a: { type: 'int', v: N },
        hint: ['Each $a_k^\\dagger a_k$ returns $n_k$.', '各 $a_k^\\dagger a_k$ は $n_k$ を返します。'],
        sol: [[`$a_k^\\dagger a_k$ multiplies the state by $n_k$, so $\\hat N$ multiplies it by $${ns.join(' + ')}$.`, `$a_k^\\dagger a_k$ は状態に $n_k$ を掛けるので、$\\hat N$ は $${ns.join(' + ')}$ を掛けます。`], [`$N = ${N}$ quanta in all.`, `全部で $N = ${N}$ 個の量子です。`]],
        set: setOf(ns, r.int(0, 3), 0),
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const ns = occ(r, 4), j = r.int(0, 3), m = r.int(2, 3), amp2 = L2(ns[j], m);
        const out = ns.slice(); out[j] += m;
        return {
          q: [`Bosons: $(a_${j + 1}^\\dagger)^${m}${ket(ns)} = c\\,${ket(out)}$. Find $c$ (four significant figures).`, `ボース粒子で $(a_${j + 1}^\\dagger)^${m}${ket(ns)} = c\\,${ket(out)}$ です。$c$ を有効数字 4 桁で求めてください。`],
          a: { type: 'num', v: Math.sqrt(amp2), show: sqrtTeX(amp2) },
          hint: ['Apply the operator one step at a time; each step multiplies by the square root of the occupation it creates.', '演算子を 1 回ずつ作用させます。各段階で、生じる占有数の平方根が掛かります。'],
          sol: [[`The factors are $${Array.from({ length: m }, (_, i) => `\\sqrt{${ns[j] + 1 + i}}`).join('\\cdot')}$.`, `因子は $${Array.from({ length: m }, (_, i) => `\\sqrt{${ns[j] + 1 + i}}`).join('\\cdot')}$ です。`], [`$c = \\sqrt{${amp2}} = ${n(Math.sqrt(amp2), 4)}$: each added boson makes the next one more likely.`, `$c = \\sqrt{${amp2}} = ${n(Math.sqrt(amp2), 4)}$ です。ボース粒子を 1 つ加えるごとに、次の 1 つが加わりやすくなります。`]],
          set: setOf(ns, j, 0),
        };
      }
      const ns = occ(r, 1), j = r.int(1, 3), cre = r.chance(0.5); ns[j] = r.chance(0.5) ? 1 : 0; const before = ns.slice(0, j).reduce((s, x) => s + x, 0);
      const allowed = cre ? ns[j] === 0 : ns[j] === 1, v = !allowed ? 0 : before % 2 ? -1 : 1, out = ns.slice(); out[j] = cre ? 1 : 0;
      const op = cre ? `c_${j + 1}^\\dagger` : `c_${j + 1}`;
      return {
        q: [`Fermions, with the modes ordered $1,2,3,4$: what is $${op}${ket(ns)}$?`, `フェルミ粒子で、モードを $1,2,3,4$ の順に並べます。$${op}${ket(ns)}$ は何ですか。`],
        a: { type: 'choice', opts: [[`$+${ket(out)}$`, `$+${ket(out)}$`], [`$-${ket(out)}$`, `$-${ket(out)}$`], ['$0$', '$0$']], v: v === 1 ? 0 : v === -1 ? 1 : 2, fixed: true },
        hint: ['Check whether the move is allowed, then count the occupied modes in front of mode ' + (j + 1) + '.', 'まず操作が許されるかを確かめ、次にモード ' + (j + 1) + ' より手前の占有されたモードを数えます。'],
        sol: !allowed ? [[cre ? `Mode ${j + 1} is already occupied, and $(c_${j + 1}^\\dagger)^2 = 0$.` : `Mode ${j + 1} is empty, so there is nothing to remove.`, cre ? `モード ${j + 1} はすでに占有されていて、$(c_${j + 1}^\\dagger)^2 = 0$ です。` : `モード ${j + 1} は空なので、取り去るものがありません。`], ['The result is the zero vector.', '結果は零ベクトルです。']]
          : [[`${before} occupied mode${before === 1 ? '' : 's'} stand${before === 1 ? 's' : ''} in front of mode ${j + 1}, giving $(-1)^{${before}}$.`, `モード ${j + 1} の手前に占有されたモードが ${before} 個あるので、$(-1)^{${before}}$ が付きます。`], [`So the result is $${v > 0 ? '+' : '-'}${ket(out)}$: the sign records the order of the fermions.`, `したがって結果は $${v > 0 ? '+' : '-'}${ket(out)}$ です。符号がフェルミ粒子の順序を記録しています。`]],
        set: setOf(ns, j, 1),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(2, 3), poly = m === 2 ? '(n+1)*(n+2)' : '(n+1)*(n+2)*(n+3)';
        return {
          q: [`For a bosonic mode, $(a^\\dagger)^${m}|n\\rangle = c(n)\\,|n+${m}\\rangle$. Write $c(n)$.`, `ボース粒子のモードで $(a^\\dagger)^${m}|n\\rangle = c(n)\\,|n+${m}\\rangle$ です。$c(n)$ を書いてください。`],
          a: { type: 'expr', v: `sqrt(${poly})`, vars: ['n'], dom: { n: [0, 6] }, lhs: ['$c(n) =$', '$c(n) =$'] },
          hint: ['Multiply the square-root factors of each step.', '各段階の平方根の因子を掛け合わせます。'],
          sol: [[`The steps give $\\sqrt{n+1}$, $\\sqrt{n+2}$${m === 3 ? ', $\\sqrt{n+3}$' : ''}.`, `各段階は $\\sqrt{n+1}$、$\\sqrt{n+2}$${m === 3 ? '、$\\sqrt{n+3}$' : ''} を与えます。`], [`So $c(n) = \\sqrt{${poly.replace(/\*/g, '')}}$, which grows with $n$: stimulated emission compounds.`, `したがって $c(n) = \\sqrt{${poly.replace(/\*/g, '')}}$ で、$n$ とともに増えます。誘導放出が積み重なるのです。`]],
        };
      }
      if (form === 1) {
        const k = r.int(2, 6);
        return {
          q: [`The normalized state is $|${k}\\rangle = c\\,(a^\\dagger)^${k}|0\\rangle$. Find $c$ (four significant figures).`, `規格化された状態は $|${k}\\rangle = c\\,(a^\\dagger)^${k}|0\\rangle$ です。$c$ を有効数字 4 桁で求めてください。`],
          a: { type: 'num', v: 1 / Math.sqrt(fact(k)), show: `1/\\sqrt{${fact(k)}}` },
          hint: ['First find what $(a^\\dagger)^k|0\\rangle$ equals.', 'まず $(a^\\dagger)^k|0\\rangle$ が何になるかを求めます。'],
          sol: [[`$(a^\\dagger)^${k}|0\\rangle = \\sqrt{1\\cdot2\\cdots${k}}\\,|${k}\\rangle = \\sqrt{${fact(k)}}\\,|${k}\\rangle$.`, `$(a^\\dagger)^${k}|0\\rangle = \\sqrt{1\\cdot2\\cdots${k}}\\,|${k}\\rangle = \\sqrt{${fact(k)}}\\,|${k}\\rangle$ です。`], [`So $c = 1/\\sqrt{${k}!} = ${n(1 / Math.sqrt(fact(k)), 5)}$.`, `したがって $c = 1/\\sqrt{${k}!} = ${n(1 / Math.sqrt(fact(k)), 5)}$ です。`]],
          set: { n1: Math.min(6, k), j: 1, stat: 0 },
        };
      }
      const Nc = r.int(3, 9);
      return {
        q: [`Represent $a$ by its matrix on the states $|0\\rangle,\\dots,|${Nc}\\rangle$ only. What is the last diagonal entry of $aa^\\dagger - a^\\dagger a$?`, `$a$ を状態 $|0\\rangle,\\dots,|${Nc}\\rangle$ だけの上の行列で表します。$aa^\\dagger - a^\\dagger a$ の最後の対角成分はいくらですか。`],
        a: { type: 'int', v: -Nc },
        hint: ['In the cut-off space, $a^\\dagger$ cannot raise the top state.', '切り詰めた空間では、$a^\\dagger$ は一番上の状態を上げられません。'],
        sol: [[`On $|${Nc}\\rangle$, $a^\\dagger a$ gives $${Nc}$, but $a^\\dagger|${Nc}\\rangle$ would leave the space, so the truncated $aa^\\dagger$ gives $0$.`, `$|${Nc}\\rangle$ に対して $a^\\dagger a$ は $${Nc}$ を与えますが、$a^\\dagger|${Nc}\\rangle$ は空間の外に出るので、切り詰めた $aa^\\dagger$ は $0$ を与えます。`], [`The entry is $0 - ${Nc} = ${-Nc}$; the trace of a commutator of finite matrices is zero, so $[a,a^\\dagger] = 1$ cannot hold in any finite space.`, `成分は $0 - ${Nc} = ${-Nc}$ です。有限行列の交換子のトレースは 0 なので、$[a,a^\\dagger] = 1$ はどんな有限次元の空間でも成り立ちません。`]],
        set: { stat: 0 },
      };
    },
  ];
  function L2(n0, m) { let p = 1; for (let i = 1; i <= m; i++) p *= n0 + i; return p; }

  /* ---------------- sq-photon-statistics ---------------- */
  Q['sq-photon-statistics'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.step(1, 8, 0.5), k = r.int(0, Math.min(10, Math.round(m) + 3)), Pk = Math.exp(-m) * m ** k / fact(k);
        return {
          q: [`A coherent state has mean photon number $\\bar n = ${n(m, 1)}$. What is the probability of counting exactly $${k}$ photons? Four decimals.`, `平均光子数 $\\bar n = ${n(m, 1)}$ のコヒーレント状態があります。光子をちょうど $${k}$ 個数える確率はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: Pk, tol: 6e-5 },
          hint: ['Coherent light has a Poisson distribution.', 'コヒーレントな光はポアソン分布に従います。'],
          sol: [[`$P(${k}) = e^{-${n(m, 1)}}\\,${n(m, 1)}^{${k}}/${k}!$.`, `$P(${k}) = e^{-${n(m, 1)}}\\,${n(m, 1)}^{${k}}/${k}!$ です。`], [`$= ${n(Math.exp(-m), 5)} \\times ${n(m ** k / fact(k), 4)} = ${n(Pk, 4)}$.`, `$= ${n(Math.exp(-m), 5)} \\times ${n(m ** k / fact(k), 4)} = ${n(Pk, 4)}$ です。`]],
          set: { nbar: m, kind: 1 },
        };
      }
      if (form === 1) {
        const m = r.step(0.5, 9, 0.5);
        return {
          q: [`Thermal light has $\\bar n = ${n(m, 1)}$. What is the probability that no photon is counted? Four decimals.`, `熱的な光の平均光子数は $\\bar n = ${n(m, 1)}$ です。光子が 1 つも数えられない確率はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: 1 / (m + 1), tol: 6e-5 },
          hint: ['$P(n) = \\bar n^n/(\\bar n+1)^{n+1}$.', '$P(n) = \\bar n^n/(\\bar n+1)^{n+1}$ です。'],
          sol: [[`At $n = 0$ the formula gives $1/(\\bar n + 1)$.`, `$n = 0$ では、式は $1/(\\bar n + 1)$ を与えます。`], [`$P(0) = 1/${n(m + 1, 1)} = ${n(1 / (m + 1), 4)}$, the largest of all the $P(n)$.`, `$P(0) = 1/${n(m + 1, 1)} = ${n(1 / (m + 1), 4)}$ で、すべての $P(n)$ の中で最大です。`]],
          set: { nbar: m, kind: 2 },
        };
      }
      const kind = r.int(0, 2), m = kind === 0 ? r.int(1, 8) : r.step(1, 8, 0.5), g2 = kind === 0 ? 1 - 1 / m : kind === 1 ? 1 : 2;
      return {
        q: [`What is $g^{(2)}(0)$ for ${['the number state $|' + m + '\\rangle$', 'a coherent state with $\\bar n = ' + n(m, 1) + '$', 'thermal light with $\\bar n = ' + n(m, 1) + '$'][kind]}? Three decimals.`, `${['数状態 $|' + m + '\\rangle$', '$\\bar n = ' + n(m, 1) + '$ のコヒーレント状態', '$\\bar n = ' + n(m, 1) + '$ の熱的な光'][kind]}の $g^{(2)}(0)$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: g2, tol: 6e-4 },
        hint: ['$g^{(2)}(0) = \\langle n(n-1)\\rangle/\\bar n^2$.', '$g^{(2)}(0) = \\langle n(n-1)\\rangle/\\bar n^2$ です。'],
        sol: [[['For $|n\\rangle$, $\\langle n(n-1)\\rangle = n(n-1)$.', 'For Poisson counts $\\langle n(n-1)\\rangle = \\bar n^2$.', 'For a geometric distribution $\\langle n(n-1)\\rangle = 2\\bar n^2$.'][kind], ['$|n\\rangle$ では $\\langle n(n-1)\\rangle = n(n-1)$ です。', 'ポアソン分布では $\\langle n(n-1)\\rangle = \\bar n^2$ です。', '幾何分布では $\\langle n(n-1)\\rangle = 2\\bar n^2$ です。'][kind]], [`So $g^{(2)}(0) = ${n(g2, 3)}$${kind === 0 ? ', below 1: antibunched, nonclassical light.' : kind === 1 ? ', independent arrivals.' : ', bunched arrivals.'}`, `したがって $g^{(2)}(0) = ${n(g2, 3)}$ です。${kind === 0 ? '1 より小さいのでアンチバンチングで、非古典的な光です。' : kind === 1 ? '到着は互いに独立です。' : '到着は集群します。'}`]],
        set: { nbar: m, kind },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.step(0.5, 10, 0.5), v = m + m * m;
        return {
          q: [`Thermal light with $\\bar n = ${n(m, 1)}$: what is the variance of the photon number, and Mandel's $Q = (\\mathrm{Var}\\,n - \\bar n)/\\bar n$?`, `$\\bar n = ${n(m, 1)}$ の熱的な光について、光子数の分散と、マンデルの $Q = (\\mathrm{Var}\\,n - \\bar n)/\\bar n$ を求めてください。`],
          a: { type: 'tuple', v: [v, m], labels: ['$\\mathrm{Var}\\,n$', '$Q$'], tol: 0.01 },
          hint: ['For the geometric distribution the variance is $\\bar n + \\bar n^2$.', '幾何分布の分散は $\\bar n + \\bar n^2$ です。'],
          sol: [[`$\\mathrm{Var}\\,n = ${n(m, 1)} + ${n(m * m, 2)} = ${n(v, 2)}$.`, `$\\mathrm{Var}\\,n = ${n(m, 1)} + ${n(m * m, 2)} = ${n(v, 2)}$ です。`], [`$Q = ${n(m * m, 2)}/${n(m, 1)} = ${n(m, 2)}$: far noisier than Poisson.`, `$Q = ${n(m * m, 2)}/${n(m, 1)} = ${n(m, 2)}$ で、ポアソン分布よりはるかに雑音が大きいのです。`]],
          set: { nbar: m, kind: 2 },
        };
      }
      if (form === 1) {
        const al = r.step(0.5, 3.4, 0.1), m = al * al, p0 = Math.exp(-m);
        return {
          q: [`A laser pulse is in the coherent state $|\\alpha\\rangle$ with $|\\alpha| = ${n(al, 1)}$. What is the probability that it contains no photon at all? Four decimals.`, `レーザーパルスがコヒーレント状態 $|\\alpha\\rangle$ にあり、$|\\alpha| = ${n(al, 1)}$ です。光子を 1 つも含まない確率はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: p0, tol: 6e-5 },
          hint: ['The mean photon number is $|\\alpha|^2$.', '平均光子数は $|\\alpha|^2$ です。'],
          sol: [[`$\\bar n = |\\alpha|^2 = ${n(m, 2)}$.`, `$\\bar n = |\\alpha|^2 = ${n(m, 2)}$ です。`], [`$P(0) = |\\langle 0|\\alpha\\rangle|^2 = e^{-\\bar n} = ${n(p0, 4)}$.`, `$P(0) = |\\langle 0|\\alpha\\rangle|^2 = e^{-\\bar n} = ${n(p0, 4)}$ です。`]],
          set: { nbar: Math.min(12, Math.round(m * 2) / 2), kind: 1 },
        };
      }
      const nn = r.int(1, 10), x = Math.sqrt(nn + 0.5);
      return {
        q: [`In the units where the vacuum has $\\Delta x = 1/\\sqrt2$, what is the spread $\\Delta x$ of the field quadrature in the number state $|${nn}\\rangle$? Three decimals.`, `真空が $\\Delta x = 1/\\sqrt2$ となる単位で、数状態 $|${nn}\\rangle$ の場の直交成分の広がり $\\Delta x$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: x, tol: 6e-4, show: `\\sqrt{${nn}+\\tfrac12}` },
        hint: ['$\\langle x\\rangle = 0$ and $\\langle x^2\\rangle = \\tfrac12\\langle aa^\\dagger + a^\\dagger a\\rangle$.', '$\\langle x\\rangle = 0$ で、$\\langle x^2\\rangle = \\tfrac12\\langle aa^\\dagger + a^\\dagger a\\rangle$ です。'],
        sol: [[`$\\langle x^2\\rangle = \\tfrac12(${nn + 1} + ${nn}) = ${n(nn + 0.5, 1)}$ and the mean is zero.`, `$\\langle x^2\\rangle = \\tfrac12(${nn + 1} + ${nn}) = ${n(nn + 0.5, 1)}$ で、平均は 0 です。`], [`$\\Delta x = \\sqrt{${n(nn + 0.5, 1)}} = ${n(x, 3)}$: more photons, a wider ring, but still no average field.`, `$\\Delta x = \\sqrt{${n(nn + 0.5, 1)}} = ${n(x, 3)}$ です。光子が多いほど輪は広がりますが、平均の場は依然として 0 です。`]],
        set: { nbar: nn, kind: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(1, 2), num = k === 1 ? 'x' : 'x^2', den = k === 1 ? '(x+1)^2' : '(x+1)^3';
        return {
          q: [`For thermal light with mean photon number $x$, write the probability of exactly $${k}$ photon${k > 1 ? 's' : ''}.`, `平均光子数 $x$ の熱的な光で、光子がちょうど $${k}$ 個である確率を書いてください。`],
          a: { type: 'expr', v: `${num}/${den}`, vars: ['x'], dom: { x: [0.2, 8] }, lhs: [`$P(${k}) =$`, `$P(${k}) =$`] },
          hint: ['The distribution is geometric with ratio $\\bar n/(\\bar n + 1)$.', '分布は公比 $\\bar n/(\\bar n + 1)$ の幾何分布です。'],
          sol: [[`$P(n) = \\bar n^n/(\\bar n + 1)^{n+1}$ normalizes to 1 and has mean $\\bar n$.`, `$P(n) = \\bar n^n/(\\bar n + 1)^{n+1}$ は和が 1 で、平均が $\\bar n$ です。`], [`With $n = ${k}$: $P(${k}) = ${num}/${den}$, largest when $x = ${k}$.`, `$n = ${k}$ とすると $P(${k}) = ${num}/${den}$ で、$x = ${k}$ のとき最大です。`]],
        };
      }
      if (form === 1) {
        const p = r.step(0.02, 0.6, 0.01), m = -Math.log(p);
        return {
          q: [`A coherent pulse is found empty with probability $${n(p, 2)}$. What is its mean photon number? Three decimals.`, `コヒーレントなパルスが確率 $${n(p, 2)}$ で空であることがわかりました。平均光子数はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: m, tol: 6e-4 },
          hint: ['Invert $P(0) = e^{-\\bar n}$.', '$P(0) = e^{-\\bar n}$ を逆に解きます。'],
          sol: [[`$\\bar n = -\\ln P(0) = -\\ln ${n(p, 2)}$.`, `$\\bar n = -\\ln P(0) = -\\ln ${n(p, 2)}$ です。`], [`$\\bar n = ${n(m, 3)}$, so $|\\alpha| = ${n(Math.sqrt(m), 3)}$.`, `$\\bar n = ${n(m, 3)}$ なので、$|\\alpha| = ${n(Math.sqrt(m), 3)}$ です。`]],
          set: { nbar: Math.min(12, Math.round(m * 2) / 2), kind: 1 },
        };
      }
      const which = r.int(0, 2), g = [r.step(0.3, 0.9, 0.05), 1, r.step(1.6, 2, 0.1)][which];
      return {
        q: [`A Hanbury Brown and Twiss measurement gives $g^{(2)}(0) = ${n(g, 2)}$. Which statement is right?`, `ハンブリー・ブラウンとトウィスの測定で $g^{(2)}(0) = ${n(g, 2)}$ が得られました。正しいのはどれですか。`],
        a: { type: 'choice', opts: [['Nonclassical: no classical field gives $g^{(2)}(0) < 1$', '非古典的：古典的な場で $g^{(2)}(0) < 1$ となるものはない'], ['Consistent with an ideal laser: independent arrivals', '理想的なレーザーと矛盾しない：到着は独立'], ['Bunched light, such as thermal light', '熱的な光のような集群した光']], v: which, fixed: true },
        hint: ['Compare with 1 and with 2.', '1 や 2 と比べます。'],
        sol: [['For any classical intensity $I(t)$, $\\langle I^2\\rangle \\ge \\langle I\\rangle^2$, so $g^{(2)}(0) \\ge 1$.', 'どんな古典的な強度 $I(t)$ でも $\\langle I^2\\rangle \\ge \\langle I\\rangle^2$ なので、$g^{(2)}(0) \\ge 1$ です。'], [[`$${n(g, 2)} < 1$ is therefore impossible classically: single photons.`, `$${n(g, 2)} = 1$ is the Poisson value of coherent light.`, `$${n(g, 2)} > 1$: the intensity fluctuates and photons arrive in bunches.`][which], [`$${n(g, 2)} < 1$ は古典的には不可能で、単一光子です。`, `$${n(g, 2)} = 1$ はコヒーレントな光のポアソン値です。`, `$${n(g, 2)} > 1$ なので強度がゆらぎ、光子は群れて到着します。`][which]]],
        set: { kind: which === 0 ? 0 : which },
      };
    },
  ];

  /* ---------------- sq-casimir ---------------- */
  const Pc = (aum) => KC / (aum * 1e-6) ** 4;
  Q['sq-casimir'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const a = r.step(0.1, 2, 0.05), p = Pc(a);
        return {
          q: [`Ideal plates stand $${n(a, 2)}\\ \\mu$m apart. What is the Casimir pressure $\\pi^2\\hbar c/240a^4$, with $\\hbar c = 3.1615\\times10^{-26}$ J m? In Pa, three significant figures.`, `理想的な板が $${n(a, 2)}\\ \\mu$m 離れています。$\\hbar c = 3.1615\\times10^{-26}$ J m として、カシミール圧 $\\pi^2\\hbar c/240a^4$ はいくらですか。Pa で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: p, rel: 0.006, unit: ['Pa', 'Pa'] },
          hint: ['$\\pi^2\\hbar c/240 = 1.300\\times10^{-27}$ J m.', '$\\pi^2\\hbar c/240 = 1.300\\times10^{-27}$ J m です。'],
          sol: [[`$a^4 = (${n(a, 2)}\\times10^{-6})^4 = ${sig((a * 1e-6) ** 4, 4)}$ m$^4$.`, `$a^4 = (${n(a, 2)}\\times10^{-6})^4 = ${sig((a * 1e-6) ** 4, 4)}$ m$^4$ です。`], [`$P = 1.300\\times10^{-27}/${sig((a * 1e-6) ** 4, 4)} = ${sig(p, 3)}$ Pa.`, `$P = 1.300\\times10^{-27}/${sig((a * 1e-6) ** 4, 4)} = ${sig(p, 3)}$ Pa です。`]],
          set: { a },
        };
      }
      const k = r.pick([2, 3, 4, 5, 10]), closer = r.chance(0.5), f = closer ? k ** 4 : 1 / k ** 4;
      return {
        q: [`The gap between Casimir plates is ${closer ? 'divided' : 'multiplied'} by $${k}$. By what factor does the pressure change?`, `カシミール板のすき間を $${k}$ ${closer ? 'で割り' : '倍にし'}ます。圧力は何倍になりますか。`],
        a: { type: 'num', v: f, rel: 0.002, show: closer ? `${k}^4` : `1/${k}^4` },
        hint: ['$P \\propto a^{-4}$.', '$P \\propto a^{-4}$ です。'],
        sol: [[`The pressure goes as $a^{-4}$, so the factor is $${closer ? k : `1/${k}`}$ to the fourth power.`, `圧力は $a^{-4}$ に比例するので、倍率は $${closer ? k : `1/${k}`}$ の 4 乗です。`], [`Factor $= ${sig(f, 4)}$.`, `倍率は $${sig(f, 4)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1), a = r.step(0.1, 2, 0.05), p = Pc(a);
      if (form === 0) {
        const s = r.int(1, 20), F = p * (s * 1e-3) ** 2;
        return {
          q: [`Square plates of side $${s}$ mm face each other $${n(a, 2)}\\ \\mu$m apart. What is the Casimir force? In N, three significant figures.`, `一辺 $${s}$ mm の正方形の板が $${n(a, 2)}\\ \\mu$m 離れて向かい合っています。カシミール力はいくらですか。N で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: F, rel: 0.006, unit: ['N', 'N'] },
          hint: ['Force is pressure times area.', '力は圧力に面積を掛けたものです。'],
          sol: [[`$P = 1.300\\times10^{-27}/(${n(a, 2)}\\times10^{-6})^4 = ${sig(p, 4)}$ Pa.`, `$P = 1.300\\times10^{-27}/(${n(a, 2)}\\times10^{-6})^4 = ${sig(p, 4)}$ Pa です。`], [`$A = (${s}\\times10^{-3})^2 = ${sig((s * 1e-3) ** 2, 3)}$ m$^2$, so $F = ${sig(F, 3)}$ N.`, `$A = (${s}\\times10^{-3})^2 = ${sig((s * 1e-3) ** 2, 3)}$ m$^2$ なので、$F = ${sig(F, 3)}$ N です。`]],
          set: { a, side: s },
        };
      }
      const E = -(PI * PI * HBARC) / (720 * (a * 1e-6) ** 3);
      return {
        q: [`What is the Casimir energy per unit area $-\\pi^2\\hbar c/720a^3$ at $a = ${n(a, 2)}\\ \\mu$m? In J/m$^2$, three significant figures.`, `$a = ${n(a, 2)}\\ \\mu$m でのカシミールエネルギーの単位面積あたりの値 $-\\pi^2\\hbar c/720a^3$ はいくらですか。J/m$^2$ で、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: E, rel: 0.006, unit: ['J/m²', 'J/m²'] },
        hint: ['$\\pi^2\\hbar c/720 = 4.334\\times10^{-28}$ J m.', '$\\pi^2\\hbar c/720 = 4.334\\times10^{-28}$ J m です。'],
        sol: [[`$a^3 = ${sig((a * 1e-6) ** 3, 4)}$ m$^3$.`, `$a^3 = ${sig((a * 1e-6) ** 3, 4)}$ m$^3$ です。`], [`$E/A = -4.334\\times10^{-28}/${sig((a * 1e-6) ** 3, 4)} = ${sig(E, 3)}$ J/m$^2$; it falls as the plates close, which is why they attract.`, `$E/A = -4.334\\times10^{-28}/${sig((a * 1e-6) ** 3, 4)} = ${sig(E, 3)}$ J/m$^2$ です。板が近づくほど下がるので、板は引き合います。`]],
        set: { a },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([0.01, 0.1, 1, 10, 100, 1000]), a = Math.pow(KC / p, 0.25) * 1e6;
        return {
          q: [`At what gap does the Casimir pressure between ideal plates reach $${p}$ Pa? In $\\mu$m, three significant figures.`, `理想的な板の間のカシミール圧が $${p}$ Pa に達するのは、すき間がいくらのときですか。$\\mu$m で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: a, rel: 0.006, unit: ['μm', 'μm'] },
          hint: ['Solve $1.300\\times10^{-27}/a^4 = P$ for $a$.', '$1.300\\times10^{-27}/a^4 = P$ を $a$ について解きます。'],
          sol: [[`$a = (1.300\\times10^{-27}/${p})^{1/4}$ m.`, `$a = (1.300\\times10^{-27}/${p})^{1/4}$ m です。`], [`$a = ${sig(a, 3)}\\ \\mu$m: the fourth root makes the gap change slowly while the pressure changes by powers of ten.`, `$a = ${sig(a, 3)}\\ \\mu$m です。4 乗根なので、圧力が 10 倍ずつ変わってもすき間はゆっくりとしか変わりません。`]],
          set: a >= 0.1 && a <= 2 ? { a: Math.round(a * 100) / 100 } : undefined,
        };
      }
      if (form === 1) return {
        q: ['In units with $\\pi^2\\hbar c = 1$, the energy per unit area is $E(a) = -1/(720a^3)$. Write the magnitude of the attractive pressure $|dE/da|$.', '$\\pi^2\\hbar c = 1$ となる単位では、単位面積あたりのエネルギーは $E(a) = -1/(720a^3)$ です。引き合う圧力の大きさ $|dE/da|$ を書いてください。'],
        a: { type: 'expr', v: '1/(240*a^4)', vars: ['a'], dom: { a: [0.5, 2] }, lhs: ['$|P| =$', '$|P| =$'] },
        hint: ['Differentiate $a^{-3}$.', '$a^{-3}$ を微分します。'],
        sol: [['$dE/da = -\\tfrac{1}{720}\\cdot(-3)a^{-4} = \\tfrac{3}{720}a^{-4}$.', '$dE/da = -\\tfrac{1}{720}\\cdot(-3)a^{-4} = \\tfrac{3}{720}a^{-4}$ です。'], ['$|P| = 1/(240a^4)$; the energy rises with $a$, so the force pulls the plates together.', '$|P| = 1/(240a^4)$ です。エネルギーは $a$ とともに増えるので、力は板を引き寄せます。']],
      };
      const e = r.pick([0.5, 0.2, 0.1, 0.05]), s = Math.exp(-e) / (1 - Math.exp(-e)) ** 2, d = s - 1 / (e * e);
      return {
        q: [`With the cutoff $\\varepsilon = ${e}$, $\\sum_{n\\ge1} n e^{-\\varepsilon n} = ${n(s, 4)}$. Subtract the continuum part $1/\\varepsilon^2$. What remains? Four decimals.`, `切断 $\\varepsilon = ${e}$ のとき $\\sum_{n\\ge1} n e^{-\\varepsilon n} = ${n(s, 4)}$ です。連続体の部分 $1/\\varepsilon^2$ を引くと何が残りますか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: d, tol: 2e-4 },
        hint: ['$1/\\varepsilon^2 = ' + n(1 / (e * e), 4) + '$.', '$1/\\varepsilon^2 = ' + n(1 / (e * e), 4) + '$ です。'],
        sol: [[`$${n(s, 4)} - ${n(1 / (e * e), 4)} = ${n(d, 4)}$.`, `$${n(s, 4)} - ${n(1 / (e * e), 4)} = ${n(d, 4)}$ です。`], [`This is already close to $-1/12 = -0.0833$, the limit as $\\varepsilon \\to 0$: the finite part that gives the force.`, `これはすでに $\\varepsilon \\to 0$ での極限 $-1/12 = -0.0833$ に近く、力を生む有限の部分です。`]],
      };
    },
  ];
})();
