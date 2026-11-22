'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI;
  const pathEig = (N, k) => 2 - 2 * Math.cos((PI * k) / N), ringEig = (N, j) => 2 - 2 * Math.cos((2 * PI * j) / N);

  /* ---------------- graph-vibration-modes ---------------- */
  Q['graph-vibration-modes'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(1, 11), v = pathEig(12, k);
        return {
          q: [`The path of 12 beads has $\\lambda_k = 2 - 2\\cos(\\pi k/12)$. What is $\\lambda_{${k}}$? Four decimals.`, `12 個のビーズの道では $\\lambda_k = 2 - 2\\cos(\\pi k/12)$ です。$\\lambda_{${k}}$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00006 },
          hint: ['Substitute $k$ and use radians.', '$k$ を代入し、ラジアンで計算します。'],
          sol: [[`$\\cos(${k}\\pi/12) = ${n(Math.cos((PI * k) / 12), 4)}$.`, `$\\cos(${k}\\pi/12) = ${n(Math.cos((PI * k) / 12), 4)}$ です。`], [`$\\lambda_{${k}} = 2 - 2 \\times ${n(Math.cos((PI * k) / 12), 4)} = ${n(v, 4)}$, so the mode swings at $\\omega = ${n(Math.sqrt(v), 3)}$.`, `$\\lambda_{${k}} = 2 - 2 \\times ${n(Math.cos((PI * k) / 12), 4)} = ${n(v, 4)}$ で、このモードは $\\omega = ${n(Math.sqrt(v), 3)}$ で揺れます。`]],
          set: { graph: 0, k },
        };
      }
      if (form === 1) {
        const c = r.int(1, 6), N = c + r.int(3, 20);
        return {
          q: [`A graph with $${N}$ nodes has $${c}$ connected component${c > 1 ? 's' : ''}. How many of its Laplacian eigenvalues are zero?`, `$${N}$ 頂点のグラフに連結成分が $${c}$ 個あります。ラプラシアンの固有値のうち、0 であるものはいくつですか。`],
          a: { type: 'int', v: c },
          hint: ['A vector that is constant on one component stretches no spring.', '一つの成分の上で一定のベクトルは、どのばねも伸ばしません。'],
          sol: [['Each component can be raised on its own without stretching any spring, which gives one independent zero mode per component.', '各成分は、どのばねも伸ばさずに単独で持ち上げられるので、成分ごとに独立なゼロモードが一つあります。'], [`So the eigenvalue 0 occurs $${c}$ time${c > 1 ? 's' : ''}; the remaining $${N - c}$ eigenvalues are positive.`, `したがって固有値 0 は $${c}$ 個で、残りの $${N - c}$ 個は正です。`]],
        };
      }
      const d = r.int(2, 9), nb = r.int(1, d);
      return {
        q: [`Node $i$ has degree $${d}$. In row $i$ of $L = D - A$, what is the sum of all the entries?`, `頂点 $i$ の次数は $${d}$ です。$L = D - A$ の第 $i$ 行の成分をすべて足すといくらですか。`],
        a: { type: 'int', v: 0 },
        hint: ['The diagonal entry is the degree; each neighbour contributes $-1$.', '対角成分は次数で、隣の頂点ごとに $-1$ が入ります。'],
        sol: [[`The diagonal entry is $${d}$ and there are $${d}$ entries equal to $-1$, one per neighbour (${nb === d ? 'all' : 'whichever'} they are).`, `対角成分は $${d}$ で、隣の頂点ごとに $-1$ が $${d}$ 個あります。`], ['The sum is $0$ for every row, which says $L\\mathbf{1} = 0$: the constant vector is an eigenvector with eigenvalue 0.', 'どの行でも和は $0$ で、これは $L\\mathbf{1} = 0$、つまり定数ベクトルが固有値 0 の固有ベクトルであることを表します。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(-3, 3), b = r.int(-3, 3), c = r.int(-3, 3), d = r.int(-3, 3), e = (a - b) ** 2 + (b - c) ** 2 + (c - d) ** 2;
        return {
          q: [`A path of four nodes carries the values $u = (${a}, ${b}, ${c}, ${d})$ in order. What is $u^{\\mathsf T} L u$?`, `4 頂点の道の上に、順に $u = (${a}, ${b}, ${c}, ${d})$ という値があります。$u^{\\mathsf T} L u$ はいくらですか。`],
          a: { type: 'int', v: e },
          hint: ['$u^{\\mathsf T} L u = \\sum_{i \\sim j} (u_i - u_j)^2$, one term per edge.', '$u^{\\mathsf T} L u = \\sum_{i \\sim j} (u_i - u_j)^2$ で、辺ごとに 1 項です。'],
          sol: [[`The three edges give $(${a} - ${b < 0 ? `(${b})` : b})^2 + (${b} - ${c < 0 ? `(${c})` : c})^2 + (${c} - ${d < 0 ? `(${d})` : d})^2$.`, `3 本の辺から $(${a} - ${b < 0 ? `(${b})` : b})^2 + (${b} - ${c < 0 ? `(${c})` : c})^2 + (${c} - ${d < 0 ? `(${d})` : d})^2$ です。`], [`That is $${(a - b) ** 2} + ${(b - c) ** 2} + ${(c - d) ** 2} = ${e}$, the energy stored in the springs.`, `$${(a - b) ** 2} + ${(b - c) ** 2} + ${(c - d) ** 2} = ${e}$ で、ばねに蓄えられたエネルギーです。`]],
        };
      }
      if (form === 1) {
        const a = r.int(2, 7), b = r.int(2, 7), E = a * (b - 1) + b * (a - 1);
        return {
          q: [`What is the sum of all the Laplacian eigenvalues of the $${a} \\times ${b}$ grid graph?`, `$${a} \\times ${b}$ の格子グラフについて、ラプラシアンの固有値をすべて足すといくらですか。`],
          a: { type: 'int', v: 2 * E },
          hint: ['The sum of the eigenvalues is the trace, and the trace of $L$ is the sum of the degrees.', '固有値の和はトレースで、$L$ のトレースは次数の和です。'],
          sol: [[`The grid has $${a}(${b} - 1) + ${b}(${a} - 1) = ${E}$ edges.`, `格子の辺は $${a}(${b} - 1) + ${b}(${a} - 1) = ${E}$ 本です。`], [`Each edge adds 1 to two degrees, so $\\operatorname{tr} L = 2 \\times ${E} = ${2 * E}$.`, `各辺は 2 つの頂点の次数を 1 ずつ増やすので、$\\operatorname{tr} L = 2 \\times ${E} = ${2 * E}$ です。`]],
          ...(a === 5 && b === 5 ? { set: { graph: 2 } } : {}),
        };
      }
      const N = r.pick([8, 10, 12, 16, 20]), j = r.int(1, N / 2), lam = ringEig(N, j);
      return {
        q: [`A ring of $${N}$ beads has $\\lambda_j = 2 - 2\\cos(2\\pi j/${N})$. With $\\kappa/m = 1$, what is the angular frequency of the mode $j = ${j}$? Three decimals.`, `$${N}$ 個のビーズの輪では $\\lambda_j = 2 - 2\\cos(2\\pi j/${N})$ です。$\\kappa/m = 1$ のとき、$j = ${j}$ のモードの角振動数はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: Math.sqrt(lam), tol: 0.0006 },
        hint: ['$\\omega = \\sqrt{\\lambda}$; also $2 - 2\\cos\\theta = 4\\sin^2(\\theta/2)$.', '$\\omega = \\sqrt{\\lambda}$ です。$2 - 2\\cos\\theta = 4\\sin^2(\\theta/2)$ も使えます。'],
        sol: [[`$\\lambda_{${j}} = 2 - 2\\cos(${n((2 * PI * j) / N, 4)}) = ${n(lam, 4)}$.`, `$\\lambda_{${j}} = 2 - 2\\cos(${n((2 * PI * j) / N, 4)}) = ${n(lam, 4)}$ です。`], [`$\\omega = \\sqrt{${n(lam, 4)}} = 2\\sin(\\pi \\cdot ${j}/${N}) = ${n(Math.sqrt(lam), 3)}$.`, `$\\omega = \\sqrt{${n(lam, 4)}} = 2\\sin(\\pi \\cdot ${j}/${N}) = ${n(Math.sqrt(lam), 3)}$ です。`]],
        ...(N === 12 ? { set: { graph: 1 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.pick([6, 12, 18, 24, 30]), target = r.pick([1, 2, 3]), k = target === 1 ? N / 3 : target === 2 ? N / 2 : (2 * N) / 3;
        return {
          q: [`On the path of $${N}$ nodes, $\\lambda_k = 2 - 2\\cos(\\pi k/${N})$. Which mode $k$ has $\\lambda_k = ${target}$ exactly?`, `$${N}$ 頂点の道では $\\lambda_k = 2 - 2\\cos(\\pi k/${N})$ です。ちょうど $\\lambda_k = ${target}$ となるモード $k$ はどれですか。`],
          a: { type: 'int', v: k },
          hint: [`Solve $\\cos(\\pi k/${N}) = ${n(1 - target / 2, 1)}$.`, `$\\cos(\\pi k/${N}) = ${n(1 - target / 2, 1)}$ を解きます。`],
          sol: [[`$2 - 2\\cos\\theta = ${target}$ gives $\\cos\\theta = ${n(1 - target / 2, 1)}$, so $\\theta = ${target === 1 ? '\\pi/3' : target === 2 ? '\\pi/2' : '2\\pi/3'}$.`, `$2 - 2\\cos\\theta = ${target}$ から $\\cos\\theta = ${n(1 - target / 2, 1)}$ で、$\\theta = ${target === 1 ? '\\pi/3' : target === 2 ? '\\pi/2' : '2\\pi/3'}$ です。`], [`Then $k = ${N}\\theta/\\pi = ${k}$: the mode whose wavelength covers ${target === 2 ? 'four' : target === 1 ? 'six' : 'three'} beads.`, `したがって $k = ${N}\\theta/\\pi = ${k}$ で、波長がビーズ ${target === 2 ? 4 : target === 1 ? 6 : 3} 個分のモードです。`]],
          ...(N === 12 ? { set: { graph: 0, k } } : {}),
        };
      }
      if (form === 1) return {
        q: ['In the complete graph $K_n$ every pair of nodes is joined. Every eigenvector orthogonal to the constant vector has the same eigenvalue. Write it as a function of $n$.', '完全グラフ $K_n$ では、どの 2 頂点もつながっています。定数ベクトルに直交する固有ベクトルはすべて同じ固有値をもちます。それを $n$ の関数として書いてください。'],
        a: { type: 'expr', v: 'n', vars: ['n'], dom: { n: [3, 12] }, lhs: ['$\\lambda =$', '$\\lambda =$'] },
        hint: ['$L = nI - J$, where $J$ is the all-ones matrix, and $Ju = 0$ when the entries of $u$ sum to zero.', '$L = nI - J$（$J$ はすべての成分が 1 の行列）で、$u$ の成分の和が 0 なら $Ju = 0$ です。'],
        sol: [['Each node has degree $n - 1$ and is joined to all others, so $L = (n-1)I - (J - I) = nI - J$.', '各頂点の次数は $n - 1$ で、ほかのすべての頂点とつながっているので、$L = (n-1)I - (J - I) = nI - J$ です。'], ['If $\\sum u_i = 0$ then $Ju = 0$ and $Lu = nu$.', '$\\sum u_i = 0$ なら $Ju = 0$ で、$Lu = nu$ となります。'], ['So $\\lambda = n$ with multiplicity $n - 1$: the stiffest network on $n$ beads.', 'したがって $\\lambda = n$ が $n - 1$ 重で、$n$ 個のビーズの上で最も硬いネットワークです。']],
      };
      return {
        q: ['For the ring of $n$ beads, write the eigenvalue of the mode whose phase advances by $x$ radians from one bead to the next.', '$n$ 個のビーズの輪で、隣のビーズへ進むごとに位相が $x$ ラジアン進むモードの固有値を書いてください。'],
        a: { type: 'expr', v: '2-2*cos(x)', vars: ['x'], dom: { x: [0.2, 3] }, lhs: ['$\\lambda(x) =$', '$\\lambda(x) =$'] },
        hint: ['Apply $L$ to $u_i = e^{\\mathrm{i} x i}$: each bead has two neighbours.', '$u_i = e^{\\mathrm{i} x i}$ に $L$ を作用させます。各ビーズには隣が 2 つあります。'],
        sol: [['$(Lu)_i = 2u_i - u_{i-1} - u_{i+1} = (2 - e^{-\\mathrm{i}x} - e^{\\mathrm{i}x})u_i$.', '$(Lu)_i = 2u_i - u_{i-1} - u_{i+1} = (2 - e^{-\\mathrm{i}x} - e^{\\mathrm{i}x})u_i$ です。'], ['So $\\lambda = 2 - 2\\cos x = 4\\sin^2(x/2)$, with $x = 2\\pi j/n$ so that the wave closes up around the ring.', 'したがって $\\lambda = 2 - 2\\cos x = 4\\sin^2(x/2)$ で、波が輪を一周して閉じるように $x = 2\\pi j/n$ です。']],
      };
    },
  ];

  /* ---------------- fiedler-cut ---------------- */
  Q['fiedler-cut'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const cut = r.int(2, 14), vS = r.int(40, 110), vT = vS + r.int(1, 40), sw = r.chance(0.5), phi = cut / vS;
        return {
          q: [`A cut severs $${cut}$ edges. The two sides have volumes $${sw ? vT : vS}$ and $${sw ? vS : vT}$. What is its conductance? Four decimals.`, `あるカットが $${cut}$ 本の辺を切ります。両側の体積は $${sw ? vT : vS}$ と $${sw ? vS : vT}$ です。コンダクタンスはいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: phi, tol: 0.00006 },
          hint: ['Divide by the smaller volume.', '小さい方の体積で割ります。'],
          sol: [[`$\\phi = |E(S, \\bar S)| / \\min(\\operatorname{vol} S, \\operatorname{vol} \\bar S) = ${cut}/${vS}$.`, `$\\phi = |E(S, \\bar S)| / \\min(\\operatorname{vol} S, \\operatorname{vol} \\bar S) = ${cut}/${vS}$ です。`], [`$\\phi = ${n(phi, 4)}$: about ${n(100 * phi, 1)}% of the edge ends on the smaller side lead out of it.`, `$\\phi = ${n(phi, 4)}$ で、小さい側にある辺の端のうち約 ${n(100 * phi, 1)}% が外へ出ています。`]],
        };
      }
      const k = r.int(3, 6), degs = Array.from({ length: k }, () => r.int(1, 7)), vol = degs.reduce((a, b) => a + b, 0);
      return {
        q: [`A set $S$ holds $${k}$ nodes with degrees $${degs.join(', ')}$. What is $\\operatorname{vol} S$?`, `集合 $S$ には、次数が $${degs.join(', ')}$ の $${k}$ 個の頂点が入っています。$\\operatorname{vol} S$ はいくらですか。`],
        a: { type: 'int', v: vol },
        hint: ['The volume is the sum of the degrees.', '体積は次数の和です。'],
        sol: [[`$\\operatorname{vol} S = ${degs.join(' + ')} = ${vol}$.`, `$\\operatorname{vol} S = ${degs.join(' + ')} = ${vol}$ です。`], ['It counts edge ends inside $S$, so an edge with both ends in $S$ is counted twice.', 'これは $S$ の中にある辺の端の数で、両端が $S$ にある辺は 2 回数えます。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const nu = r.step(0.02, 0.6, 0.02), up = Math.sqrt(2 * nu);
        return {
          q: [`A graph has $\\nu_2 = ${n(nu, 2)}$. What conductance does Cheeger’s inequality guarantee the best sweep cut will not exceed? Three decimals.`, `あるグラフで $\\nu_2 = ${n(nu, 2)}$ です。チーガーの不等式は、最良の掃引カットのコンダクタンスがいくら以下であることを保証しますか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: up, tol: 0.0006 },
          hint: ['The upper bound is $\\sqrt{2\\nu_2}$.', '上界は $\\sqrt{2\\nu_2}$ です。'],
          sol: [[`$\\sqrt{2 \\times ${n(nu, 2)}} = ${n(up, 3)}$.`, `$\\sqrt{2 \\times ${n(nu, 2)}} = ${n(up, 3)}$ です。`], [`No cut of any kind can have conductance below $\\nu_2/2 = ${n(nu / 2, 3)}$, so the best cut lies between ${n(nu / 2, 3)} and ${n(up, 3)}.`, `どんなカットのコンダクタンスも $\\nu_2/2 = ${n(nu / 2, 3)}$ を下回れないので、最良のカットは ${n(nu / 2, 3)} と ${n(up, 3)} の間にあります。`]],
        };
      }
      if (form === 1) {
        const m = r.int(3, 9), vol = m * (m - 1) + 1, phi = 1 / vol;
        return {
          q: [`Two complete graphs $K_{${m}}$ are joined by a single edge. What is the conductance of the cut that separates them? Give a fraction or four decimals.`, `2 つの完全グラフ $K_{${m}}$ を 1 本の辺でつなぎます。この 2 つを分けるカットのコンダクタンスはいくらですか。分数か、小数第 4 位までで答えてください。`],
          a: { type: 'num', v: phi, tol: 0.00006, show: `\\tfrac{1}{${vol}}` },
          hint: ['One edge is cut. Count the degrees on one side, including the end of the bridge.', '切られる辺は 1 本です。橋の端も含めて、片側の次数を数えます。'],
          sol: [[`Inside $K_{${m}}$ each of the $${m}$ nodes has degree $${m - 1}$, and the bridge adds 1: $\\operatorname{vol} = ${m} \\times ${m - 1} + 1 = ${vol}$.`, `$K_{${m}}$ の中では $${m}$ 個の頂点それぞれの次数が $${m - 1}$ で、橋が 1 を加えます。$\\operatorname{vol} = ${m} \\times ${m - 1} + 1 = ${vol}$ です。`], [`$\\phi = 1/${vol} = ${n(phi, 4)}$: a bottleneck that gets narrower as the cliques grow.`, `$\\phi = 1/${vol} = ${n(phi, 4)}$ で、クリークが大きくなるほど細くなるくびれです。`]],
        };
      }
      const phi = r.step(0.05, 0.5, 0.05), lo = (phi * phi) / 2;
      return {
        q: [`The best cut of a graph has conductance $\\phi(G) = ${n(phi, 2)}$. What is the smallest value $\\nu_2$ can have? Four decimals.`, `あるグラフの最良のカットのコンダクタンスが $\\phi(G) = ${n(phi, 2)}$ です。$\\nu_2$ がとりうる最小の値はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: lo, tol: 0.00006 },
        hint: ['Turn $\\phi \\le \\sqrt{2\\nu_2}$ around.', '$\\phi \\le \\sqrt{2\\nu_2}$ を $\\nu_2$ について解きます。'],
        sol: [['Squaring $\\phi \\le \\sqrt{2\\nu_2}$ gives $\\nu_2 \\ge \\phi^2/2$.', '$\\phi \\le \\sqrt{2\\nu_2}$ を 2 乗すると $\\nu_2 \\ge \\phi^2/2$ です。'], [`$\\nu_2 \\ge ${n(phi, 2)}^2/2 = ${n(lo, 4)}$: a graph with no bottleneck cannot have a small second eigenvalue.`, `$\\nu_2 \\ge ${n(phi, 2)}^2/2 = ${n(lo, 4)}$ で、くびれのないグラフは小さな第 2 固有値をもてません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['For the complete graph $K_n$, write the second eigenvalue $\\nu_2$ of the normalised Laplacian as a function of $n$.', '完全グラフ $K_n$ について、正規化ラプラシアンの第 2 固有値 $\\nu_2$ を $n$ の関数として書いてください。'],
        a: { type: 'expr', v: 'n/(n-1)', vars: ['n'], dom: { n: [3, 12] }, lhs: ['$\\nu_2 =$', '$\\nu_2 =$'] },
        hint: ['Every degree is $n - 1$, so $N = L/(n-1)$, and $L$ has eigenvalue $n$.', 'すべての次数が $n - 1$ なので $N = L/(n-1)$ で、$L$ の固有値は $n$ です。'],
        sol: [['For a regular graph of degree $d$, $N = I - A/d = L/d$.', '次数 $d$ の正則グラフでは $N = I - A/d = L/d$ です。'], ['$K_n$ has $L$-eigenvalue $n$ on everything orthogonal to the constants and $d = n - 1$.', '$K_n$ では、定数に直交するすべてのベクトルに対して $L$ の固有値は $n$ で、$d = n - 1$ です。'], ['So $\\nu_2 = n/(n-1)$, above 1: there is no good cut at all.', 'したがって $\\nu_2 = n/(n-1)$ で、1 を超えます。良いカットはまったくありません。']],
      };
      if (form === 1) {
        const N = r.pick([6, 8, 10, 12, 16, 20, 24, 30, 40]), nu = 1 - Math.cos((2 * PI) / N), phi = 2 / (2 * Math.floor(N / 2));
        return {
          q: [`For the ring of $${N}$ nodes, $\\nu_2 = 1 - \\cos(2\\pi/${N})$, and the best cut splits it into two arcs of $${N / 2}$ nodes. By what factor does the true conductance exceed the lower bound $\\nu_2/2$? Two decimals.`, `$${N}$ 頂点の輪では $\\nu_2 = 1 - \\cos(2\\pi/${N})$ で、最良のカットは輪を $${N / 2}$ 頂点ずつの 2 つの弧に分けます。本当のコンダクタンスは、下界 $\\nu_2/2$ の何倍ですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: phi / (nu / 2), tol: 0.006 },
          hint: ['The cut severs 2 edges, and each arc has volume $2 \\times$ its number of nodes.', 'カットは 2 本の辺を切り、各弧の体積は頂点数の 2 倍です。'],
          sol: [[`$\\phi = 2/(2 \\times ${N / 2}) = ${n(phi, 4)}$.`, `$\\phi = 2/(2 \\times ${N / 2}) = ${n(phi, 4)}$ です。`], [`$\\nu_2/2 = ${n(nu / 2, 5)}$, so the ratio is $${n(phi / (nu / 2), 2)}$.`, `$\\nu_2/2 = ${n(nu / 2, 5)}$ なので、比は $${n(phi / (nu / 2), 2)}$ です。`], ['On a ring $\\phi \\sim 2/n$ but $\\nu_2 \\sim 2\\pi^2/n^2$: this is the case where the upper bound $\\sqrt{2\\nu_2}$ is the right size, not the lower one.', '輪では $\\phi \\sim 2/n$ ですが $\\nu_2 \\sim 2\\pi^2/n^2$ です。これは、下界ではなく上界 $\\sqrt{2\\nu_2}$ の方が正しい大きさを与える場合です。']],
        };
      }
      const zeros = r.int(1, 4), rest = Array.from({ length: r.int(2, 4) }, () => r.step(0.1, 1.9, 0.1)).sort((a, b) => a - b), list = [...Array(zeros).fill(0), ...rest];
      return {
        q: [`The normalised Laplacian of a graph has eigenvalues $${list.map((x) => n(x, 1)).join(',\\ ')}$. Which statement is true?`, `あるグラフの正規化ラプラシアンの固有値は $${list.map((x) => n(x, 1)).join(',\\ ')}$ です。正しいものはどれですか。`],
        a: { type: 'choice', v: 0, opts: [
          [`It has ${zeros} connected component${zeros > 1 ? 's' : ''}`, `連結成分は ${zeros} 個である`],
          [`It has ${zeros + 1} connected components`, `連結成分は ${zeros + 1} 個である`],
          [`It has ${list.length} connected components`, `連結成分は ${list.length} 個である`],
          ['The number of components cannot be read from the spectrum', 'スペクトルから成分の数は分からない'],
        ] },
        hint: ['Count the zeros.', '0 の個数を数えます。'],
        sol: [['Each connected component contributes exactly one eigenvalue 0.', '連結成分はそれぞれ、固有値 0 をちょうど一つ与えます。'], [`There ${zeros > 1 ? 'are' : 'is'} ${zeros} zero${zeros > 1 ? 's' : ''}, so there ${zeros > 1 ? 'are' : 'is'} ${zeros} component${zeros > 1 ? 's' : ''}${zeros > 1 ? ', and a cut between components has conductance 0' : ', and the graph is connected because the next eigenvalue is positive'}.`, `0 は ${zeros} 個なので、成分は ${zeros} 個です。${zeros > 1 ? '成分の間のカットのコンダクタンスは 0 です。' : '次の固有値が正なので、グラフは連結です。'}`]],
      };
    },
  ];

  /* ---------------- spectral-drawing ---------------- */
  Q['spectral-drawing'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const l1 = r.step(0.1, 0.9, 0.05), l2 = l1 + r.step(0, 0.5, 0.05), l3 = l2 + r.step(0, 0.5, 0.05);
        return {
          q: [`A graph has $\\lambda_1 = ${n(l1, 2)}$, $\\lambda_2 = ${n(l2, 2)}$, $\\lambda_3 = ${n(l3, 2)}$. What is the smallest energy a centred, orthonormal three-dimensional drawing can have?`, `あるグラフで $\\lambda_1 = ${n(l1, 2)}$、$\\lambda_2 = ${n(l2, 2)}$、$\\lambda_3 = ${n(l3, 2)}$ です。重心が原点にあり正規直交である 3 次元の描画がとりうる最小のエネルギーはいくらですか。`],
          a: { type: 'num', v: l1 + l2 + l3, tol: 0.006 },
          hint: ['Add the three eigenvalues.', '3 つの固有値を足します。'],
          sol: [['Each coordinate vector contributes its Rayleigh quotient, and the three smallest available values are $\\lambda_1, \\lambda_2, \\lambda_3$.', '各座標ベクトルはそのレイリー商だけ寄与し、とりうる最小の 3 つの値は $\\lambda_1, \\lambda_2, \\lambda_3$ です。'], [`$${n(l1, 2)} + ${n(l2, 2)} + ${n(l3, 2)} = ${n(l1 + l2 + l3, 2)}$.`, `$${n(l1, 2)} + ${n(l2, 2)} + ${n(l3, 2)} = ${n(l1 + l2 + l3, 2)}$ です。`]],
        };
      }
      const d = r.int(3, 9), ask = r.int(0, 1);
      return ask === 0 ? {
        q: [`The $${d}$-dimensional cube graph has $\\lambda_1 = 2$. How many independent eigenvectors share that eigenvalue?`, `$${d}$ 次元立方体のグラフでは $\\lambda_1 = 2$ です。この固有値を共有する独立な固有ベクトルはいくつありますか。`],
        a: { type: 'int', v: d },
        hint: ['One for each coordinate direction of the cube.', '立方体の座標の方向ごとに一つです。'],
        sol: [['The vector that is $+1$ on nodes whose $b$-th bit is 0 and $-1$ on the rest is stretched only across the edges that flip bit $b$.', '第 $b$ ビットが 0 の頂点で $+1$、それ以外で $-1$ のベクトルは、ビット $b$ を反転させる辺でだけ伸びます。'], [`There are $${d}$ bits, so $\\lambda_1 = 2$ has multiplicity $${d}$, and a three-dimensional drawing uses only three of them.`, `ビットは $${d}$ 個あるので、$\\lambda_1 = 2$ は $${d}$ 重で、3 次元の描画はそのうち 3 つだけを使います。`]],
        ...(d === 4 ? { set: { graph: 3, s: 1 } } : {}),
      } : {
        q: [`How many edges does the $${d}$-dimensional cube graph have?`, `$${d}$ 次元立方体のグラフには辺が何本ありますか。`],
        a: { type: 'int', v: d * 2 ** (d - 1) },
        hint: ['Each of the $2^d$ nodes has degree $d$.', '$2^d$ 個の頂点それぞれの次数が $d$ です。'],
        sol: [[`The degrees sum to $${d} \\times 2^{${d}} = ${d * 2 ** d}$.`, `次数の和は $${d} \\times 2^{${d}} = ${d * 2 ** d}$ です。`], [`Each edge is counted twice, so there are $${d * 2 ** (d - 1)}$ edges.`, `各辺は 2 回数えられるので、辺は $${d * 2 ** (d - 1)}$ 本です。`]],
        ...(d === 4 ? { set: { graph: 3, s: 1 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const a = r.int(3, 9), b = r.int(3, 9), m = Math.max(a, b), lam = 2 - 2 * Math.cos(PI / m);
        return {
          q: [`The eigenvalues of the $${a} \\times ${b}$ grid are the sums $\\bigl(2 - 2\\cos\\tfrac{\\pi p}{${a}}\\bigr) + \\bigl(2 - 2\\cos\\tfrac{\\pi q}{${b}}\\bigr)$. What is $\\lambda_1$? Four decimals.`, `$${a} \\times ${b}$ の格子の固有値は、和 $\\bigl(2 - 2\\cos\\tfrac{\\pi p}{${a}}\\bigr) + \\bigl(2 - 2\\cos\\tfrac{\\pi q}{${b}}\\bigr)$ です。$\\lambda_1$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: lam, tol: 0.00006 },
          hint: ['Take one index equal to 1 and the other 0, along the longer side.', '長い方の辺に沿って、一方の添字を 1、もう一方を 0 にします。'],
          sol: [[`The smallest non-zero value comes from the longer side, with $${m}$ nodes: $2 - 2\\cos(\\pi/${m})$.`, `0 でない最小の値は、$${m}$ 頂点ある長い方の辺から出ます。$2 - 2\\cos(\\pi/${m})$ です。`], [`$\\lambda_1 = ${n(lam, 4)}$${a === b ? ', and it is repeated because the two sides are equal' : ''}.`, `$\\lambda_1 = ${n(lam, 4)}$ です${a === b ? '。2 つの辺が等しいので縮退しています' : ''}。`]],
          ...(a === 6 && b === 6 ? { set: { graph: 2, s: 1 } } : {}),
        };
      }
      const N = r.int(3, 6), xs = Array.from({ length: N }, (_, i) => i - (N - 1) / 2), num = N - 1, den = xs.reduce((s, x) => s + x * x, 0), e = num / den, lam = 2 - 2 * Math.cos(PI / N);
      return {
        q: [`A path of $${N}$ nodes is drawn on a line at equally spaced points, centred, then scaled so its coordinate vector has length 1. What is its energy $\\sum_{i \\sim j}(x_i - x_j)^2$? Four decimals.`, `$${N}$ 頂点の道を、直線上の等間隔の点に、重心を原点にして描き、座標ベクトルの長さが 1 になるように拡大・縮小します。エネルギー $\\sum_{i \\sim j}(x_i - x_j)^2$ はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: e, tol: 0.00006 },
        hint: ['Use spacing 1 first, then divide by the squared length of the vector.', 'まず間隔を 1 として計算し、ベクトルの長さの 2 乗で割ります。'],
        sol: [[`With spacing 1 the coordinates are $${xs.map((x) => n(x, 1)).join(',\\ ')}$: the $${N - 1}$ edges give $${num}$, and $\\sum x_i^2 = ${n(den, 2)}$.`, `間隔 1 では座標は $${xs.map((x) => n(x, 1)).join(',\\ ')}$ で、$${N - 1}$ 本の辺から $${num}$、$\\sum x_i^2 = ${n(den, 2)}$ です。`], [`The energy is $${num}/${n(den, 2)} = ${n(e, 4)}$.`, `エネルギーは $${num}/${n(den, 2)} = ${n(e, 4)}$ です。`], [`That is ${Math.abs(e - lam) < 1e-9 ? 'exactly' : 'slightly above'} $\\lambda_1 = ${n(lam, 4)}$: the best one-dimensional drawing uses the eigenvector, a cosine, ${Math.abs(e - lam) < 1e-9 ? 'which here is the same' : 'which bunches the end nodes a little'}.`, `これは $\\lambda_1 = ${n(lam, 4)}$ ${Math.abs(e - lam) < 1e-9 ? 'にちょうど等しい値です' : 'よりわずかに大きい値です'}。最良の 1 次元の描画は固有ベクトル、つまり余弦を使い、${Math.abs(e - lam) < 1e-9 ? 'ここではそれと一致します' : '端の頂点を少し詰めます'}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['In the $d$-dimensional cube graph, an eigenvector built from $k$ of the bits has an eigenvalue that depends only on $k$. Write it.', '$d$ 次元立方体のグラフでは、$k$ 個のビットから作った固有ベクトルの固有値は $k$ だけで決まります。それを書いてください。'],
        a: { type: 'expr', v: '2*k', vars: ['k'], dom: { k: [0.5, 8] }, lhs: ['$\\lambda =$', '$\\lambda =$'] },
        hint: ['Take $u(v) = (-1)^{\\text{sum of the chosen bits of } v}$ and count the edges that change its sign.', '$u(v) = (-1)^{v \\text{ の選んだビットの和}}$ とし、符号が変わる辺を数えます。'],
        sol: [['Flipping one of the $k$ chosen bits changes the sign of $u$; flipping any other bit does not.', '選んだ $k$ 個のビットのどれかを反転させると $u$ の符号が変わり、ほかのビットでは変わりません。'], ['So $(Lu)(v) = d\\,u(v) - \\bigl[(d - k)u(v) - k\\,u(v)\\bigr] = 2k\\,u(v)$.', 'したがって $(Lu)(v) = d\\,u(v) - \\bigl[(d - k)u(v) - k\\,u(v)\\bigr] = 2k\\,u(v)$ です。'], ['$\\lambda = 2k$, with $\\binom{d}{k}$ such eigenvectors.', '$\\lambda = 2k$ で、このような固有ベクトルは $\\binom{d}{k}$ 個あります。']],
      };
      if (form === 1) return {
        q: ['Write $\\lambda_1$ of the path with $n$ nodes as a function of $n$.', '$n$ 頂点の道の $\\lambda_1$ を $n$ の関数として書いてください。'],
        a: { type: 'expr', v: '2-2*cos(pi/n)', vars: ['n'], dom: { n: [3, 14] }, lhs: ['$\\lambda_1(n) =$', '$\\lambda_1(n) =$'] },
        hint: ['The eigenvectors are cosines sampled at the nodes; the slowest one fits half a wave.', '固有ベクトルは頂点で標本化した余弦で、最もゆっくりしたものは半波長がちょうど入ります。'],
        sol: [['The modes are $u_k(i) = \\cos\\bigl(\\pi k (i + \\tfrac12)/n\\bigr)$ with $\\lambda_k = 2 - 2\\cos(\\pi k/n)$.', 'モードは $u_k(i) = \\cos\\bigl(\\pi k (i + \\tfrac12)/n\\bigr)$ で、$\\lambda_k = 2 - 2\\cos(\\pi k/n)$ です。'], ['With $k = 1$: $\\lambda_1 = 2 - 2\\cos(\\pi/n) \\approx \\pi^2/n^2$, so a long thin graph has a very small $\\lambda_1$.', '$k = 1$ として $\\lambda_1 = 2 - 2\\cos(\\pi/n) \\approx \\pi^2/n^2$ で、細長いグラフの $\\lambda_1$ はとても小さくなります。']],
      };
      const d = r.int(3, 8), dim = r.int(1, Math.min(3, d));
      return {
        q: [`The $${d}$-cube graph has $\\lambda_1 = 2$ with multiplicity $${d}$. What is the minimum energy of a centred, orthonormal drawing in $${dim}$ dimension${dim > 1 ? 's' : ''}?`, `$${d}$ 次元立方体のグラフでは $\\lambda_1 = 2$ が $${d}$ 重です。重心が原点にあり正規直交である $${dim}$ 次元の描画の最小のエネルギーはいくらですか。`],
        a: { type: 'int', v: 2 * dim },
        hint: ['Each coordinate can use its own eigenvector with eigenvalue 2.', '各座標は、固有値 2 の別々の固有ベクトルを使えます。'],
        sol: [[`Because the multiplicity $${d}$ is at least $${dim}$, all $${dim}$ coordinate vectors can be chosen in the eigenspace of $\\lambda_1 = 2$.`, `重複度 $${d}$ は $${dim}$ 以上なので、$${dim}$ 個の座標ベクトルすべてを $\\lambda_1 = 2$ の固有空間から選べます。`], [`The energy is $${dim} \\times 2 = ${2 * dim}$, the same in every direction, which is why the picture looks equally stretched along each axis.`, `エネルギーは $${dim} \\times 2 = ${2 * dim}$ で、どの方向でも同じです。そのため図はどの軸にも同じだけ伸びて見えます。`]],
        ...(d === 4 && dim === 3 ? { set: { graph: 3, s: 1 } } : {}),
      };
    },
  ];
})();
