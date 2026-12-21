'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180;
  const QW = { u: [1, 1], d: [-1, 1], s: [0, -2] };
  const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));
  const dimPQ = (p, q) => ((p + 1) * (q + 1) * (p + q + 2)) / 2;
  const MN = 938.272, MPI = 139.570, MD = 1232, G0 = 117, HC = 197.327;
  const kcm = (W) => Math.sqrt((W * W - (MN + MPI) ** 2) * (W * W - (MN - MPI) ** 2)) / (2 * W);
  const K0 = kcm(MD), width = (W) => G0 * (kcm(W) / K0) ** 3 * (MD / W);
  const TAU_S = 0.8954e-10, TAU_L = 5.116e-8, XK = 0.5293e10 * TAU_S, GL = TAU_S / TAU_L, CTS = 2.6844, BKS = 0.692;
  const pFlip = (t) => 0.25 * (Math.exp(-t) + Math.exp(-GL * t) - 2 * Math.exp(-(1 + GL) * t / 2) * Math.cos(XK * t));
  const pSame = (t) => 0.25 * (Math.exp(-t) + Math.exp(-GL * t) + 2 * Math.exp(-(1 + GL) * t / 2) * Math.cos(XK * t));
  const fracTeX = (num, den) => (den === 1 ? `${num}` : `${num < 0 ? '-' : ''}\\tfrac{${Math.abs(num)}}{${den}}`);
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const third = (k) => { const g = gcd(Math.abs(k), 3) || 3; return fracTeX(k / g, 3 / g); };   // k/3 as TeX
  const half = (k) => fracTeX(k % 2 ? k : k / 2, k % 2 ? 2 : 1);

  /* ---------------- qm-multiplets ---------------- */
  Q['qm-multiplets'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const p = r.int(0, 4), q = r.int(0, 3), D = dimPQ(p, q);
        return {
          q: [`What is the dimension of the SU(3) multiplet with highest weight $(p, q) = (${p}, ${q})$?`, `最高ウェイト $(p, q) = (${p}, ${q})$ の SU(3) 多重項の次元はいくらですか。`],
          a: { type: 'int', v: D },
          hint: ['Use $\\tfrac12(p + 1)(q + 1)(p + q + 2)$.', '$\\tfrac12(p + 1)(q + 1)(p + q + 2)$ を使います。'],
          sol: [[`$\\tfrac12 \\times ${p + 1} \\times ${q + 1} \\times ${p + q + 2} = ${D}$.`, `$\\tfrac12 \\times ${p + 1} \\times ${q + 1} \\times ${p + q + 2} = ${D}$ です。`], [`So the multiplet has ${D} states${p === q ? ', and since $p = q$ it is its own conjugate' : ''}.`, `したがって多重項は ${D} 個の状態をもちます${p === q ? '。$p = q$ なので、自分自身の共役です' : ''}。`]],
        };
      }
      const fl = r.sample(['u', 'u', 'd', 'd', 's', 's'], 3), a = fl.reduce((s, f) => s + QW[f][0], 0), b = fl.reduce((s, f) => s + QW[f][1], 0), Qc = a / 2 + b / 6;
      return {
        q: [`What is the electric charge of the baryon $${fl.join('')}$, from $Q = I_3 + \\tfrac12 Y$?`, `$Q = I_3 + \\tfrac12 Y$ から、バリオン $${fl.join('')}$ の電荷はいくらですか。`],
        a: { type: 'int', v: Math.round(Qc) },
        hint: ['Add the weights: $u$ is $(\\tfrac12, \\tfrac13)$, $d$ is $(-\\tfrac12, \\tfrac13)$ and $s$ is $(0, -\\tfrac23)$.', 'ウェイトを足します。$u$ は $(\\tfrac12, \\tfrac13)$、$d$ は $(-\\tfrac12, \\tfrac13)$、$s$ は $(0, -\\tfrac23)$ です。'],
        sol: [[`$I_3 = ${half(a)}$ and $Y = ${third(b)}$.`, `$I_3 = ${half(a)}$、$Y = ${third(b)}$ です。`], [`$Q = ${half(a)} + \\tfrac12(${third(b)}) = ${Math.round(Qc)}$, the sum of the quark charges.`, `$Q = ${half(a)} + \\tfrac12(${third(b)}) = ${Math.round(Qc)}$ で、クォークの電荷の和です。`]],
        set: { prod: 2, a, b },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const opts = [[3, 0, 0], [2, 1, 0], [2, 0, 1], [1, 1, 1], [0, 2, 1], [1, 0, 2], [0, 1, 2], [0, 0, 3], [0, 3, 0]], [nu, nd, ns] = r.pick(opts), cnt = fact(3) / (fact(nu) * fact(nd) * fact(ns));
        const a = nu - nd, b = nu + nd - 2 * ns, name = 'u'.repeat(nu) + 'd'.repeat(nd) + 's'.repeat(ns);
        return {
          q: [`In $\\mathbf 3 \\otimes \\mathbf 3 \\otimes \\mathbf 3$, how many of the 27 ordered states have the weight of $${name}$?`, `$\\mathbf 3 \\otimes \\mathbf 3 \\otimes \\mathbf 3$ の 27 個の順序のついた状態のうち、$${name}$ のウェイトをもつものはいくつですか。`],
          a: { type: 'int', v: cnt },
          hint: ['Only this flavor content has this weight; count its distinct orderings.', 'このウェイトをもつのはこのフレーバーの中身だけです。異なる並べ方を数えます。'],
          sol: [[`The orderings of ${nu} $u$, ${nd} $d$ and ${ns} $s$ number $3!/(${nu}!\\,${nd}!\\,${ns}!) = ${cnt}$.`, `${nu} 個の $u$、${nd} 個の $d$、${ns} 個の $s$ の並べ方は $3!/(${nu}!\\,${nd}!\\,${ns}!) = ${cnt}$ 通りです。`], [`So ${cnt} state${cnt > 1 ? 's' : ''} sit at this weight, shared among the multiplets of $\\mathbf{10} \\oplus \\mathbf 8 \\oplus \\mathbf 8 \\oplus \\mathbf 1$.`, `このウェイトには ${cnt} 個の状態があり、$\\mathbf{10} \\oplus \\mathbf 8 \\oplus \\mathbf 8 \\oplus \\mathbf 1$ の多重項で分け合っています。`]],
          set: { prod: 2, a, b },
        };
      }
      if (form === 1) {
        const N = r.int(2, 6), sym = (N * (N + 1)) / 2, asy = (N * (N - 1)) / 2, ask = r.int(0, 1);
        return {
          q: [`With ${N} quark flavors, two quarks have $${N}^2 = ${N * N}$ flavor states. How many of them are ${ask ? 'antisymmetric' : 'symmetric'} under exchange?`, `クォークのフレーバーが ${N} 種類のとき、クォーク二つのフレーバー状態は $${N}^2 = ${N * N}$ 個です。そのうち入れ替えについて${ask ? '反対称' : '対称'}なものはいくつですか。`],
          a: { type: 'int', v: ask ? asy : sym },
          hint: ['Symmetric states: unordered pairs with repetition; antisymmetric: pairs of different flavors.', '対称な状態は重複を許す順序のない組、反対称な状態は異なるフレーバーの組です。'],
          sol: [[`Symmetric: $${N}(${N} + 1)/2 = ${sym}$; antisymmetric: $${N}(${N} - 1)/2 = ${asy}$; together $${N * N}$.`, `対称：$${N}(${N} + 1)/2 = ${sym}$、反対称：$${N}(${N} - 1)/2 = ${asy}$ で、合わせて $${N * N}$ です。`], [`The answer is ${ask ? asy : sym}${N === 3 ? (ask ? ', the $\\bar{\\mathbf 3}$ of $\\mathbf 3 \\otimes \\mathbf 3$' : ', the $\\mathbf 6$ of $\\mathbf 3 \\otimes \\mathbf 3$') : ''}.`, `答えは ${ask ? asy : sym} です${N === 3 ? (ask ? '。$\\mathbf 3 \\otimes \\mathbf 3$ の $\\bar{\\mathbf 3}$ です' : '。$\\mathbf 3 \\otimes \\mathbf 3$ の $\\mathbf 6$ です') : ''}。`]],
          set: N === 3 ? { prod: 1 } : undefined,
        };
      }
      const fl = r.sample(['u', 'd', 's', 'u', 'd', 's'], 2), anti = r.pick(['u', 'd', 's']);
      const a = QW[fl[0]][0] + QW[fl[1]][0] - QW[anti][0], b = QW[fl[0]][1] + QW[fl[1]][1] - QW[anti][1];
      return {
        q: [`What is the weight $(I_3, Y)$ of the state $${fl.join('')}\\bar ${anti}$?`, `状態 $${fl.join('')}\\bar ${anti}$ のウェイト $(I_3, Y)$ はいくらですか。`],
        a: { type: 'tuple', v: [a / 2, b / 3], labels: ['$I_3$', '$Y$'], tol: 0.002 },
        hint: ['An antiquark has minus the weight of its quark.', '反クォークのウェイトは、対応するクォークのウェイトにマイナスをつけたものです。'],
        sol: [[`Add $I_3$: $${half(a)}$; add $Y$: $${third(b)}$.`, `$I_3$ を足すと $${half(a)}$、$Y$ を足すと $${third(b)}$ です。`], [`So $(I_3, Y) = (${half(a)}, ${third(b)})$, a weight of $\\mathbf 3 \\otimes \\mathbf 3 \\otimes \\bar{\\mathbf 3}$ with charge $${n(a / 2 + b / 6, 3)}$.`, `したがって $(I_3, Y) = (${half(a)}, ${third(b)})$ で、電荷 $${n(a / 2 + b / 6, 3)}$ の $\\mathbf 3 \\otimes \\mathbf 3 \\otimes \\bar{\\mathbf 3}$ のウェイトです。`]],
        set: { prod: 3, a, b },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the dimension of the self-conjugate SU(3) multiplet $(p, q) = (x, x)$ as a function of $x$.', '自己共役な SU(3) 多重項 $(p, q) = (x, x)$ の次元を、$x$ の関数として書いてください。'],
        a: { type: 'expr', v: '(x+1)^3', vars: ['x'], dom: { x: [0.3, 4] }, lhs: ['$\\dim(x, x) =$', '$\\dim(x, x) =$'] },
        hint: ['Put $p = q = x$ into the dimension formula.', '次元の公式に $p = q = x$ を入れます。'],
        sol: [['$\\tfrac12(x + 1)(x + 1)(2x + 2) = (x + 1)^3$.', '$\\tfrac12(x + 1)(x + 1)(2x + 2) = (x + 1)^3$ です。'], ['It gives 1, 8, 27, 64: the singlet, the octet, and the 27-plet that appears in $\\mathbf 8 \\otimes \\mathbf 8$.', '1、8、27、64 となり、一重項、八重項、そして $\\mathbf 8 \\otimes \\mathbf 8$ に現れる 27 重項です。']],
      };
      if (form === 1) {
        const N = r.int(2, 6), D = (N * (N + 1) * (N + 2)) / 6;
        return {
          q: [`With ${N} quark flavors, how many flavor states of three quarks are fully symmetric under exchange (the analogue of the decuplet)?`, `クォークのフレーバーが ${N} 種類のとき、クォーク三つのフレーバー状態のうち、入れ替えについて完全に対称なもの（十重項に当たるもの）はいくつですか。`],
          a: { type: 'int', v: D },
          hint: ['Fully symmetric states are multisets of three flavors chosen from the available ones.', '完全に対称な状態は、使えるフレーバーから三つを重複を許して選ぶ組です。'],
          sol: [[`The number of multisets of size 3 from ${N} kinds is $\\binom{${N} + 2}{3} = ${N}\\cdot${N + 1}\\cdot${N + 2}/6$.`, `${N} 種類から大きさ 3 の重複組を選ぶ数は $\\binom{${N} + 2}{3} = ${N}\\cdot${N + 1}\\cdot${N + 2}/6$ です。`], [`That is ${D}${N === 3 ? ', the decuplet' : N === 2 ? ', the four $\\Delta$ states' : N === 4 ? ', the 20-plet of SU(4) with charm' : ''}.`, `これは ${D} で${N === 3 ? '、十重項です' : N === 2 ? '、4 つの $\\Delta$ の状態です' : N === 4 ? '、チャームを含む SU(4) の 20 重項です' : 'す'}。`]],
          set: N === 3 ? { prod: 2, a: 3, b: 3 } : undefined,
        };
      }
      const p = r.int(1, 7), D = ((p + 1) * (p + 2)) / 2;
      return {
        q: [`A multiplet with $q = 0$ has ${D} states. What is $p$?`, `$q = 0$ の多重項が ${D} 個の状態をもちます。$p$ はいくらですか。`],
        a: { type: 'int', v: p },
        hint: ['With $q = 0$ the dimension is $(p + 1)(p + 2)/2$, a triangular number.', '$q = 0$ のとき、次元は三角数 $(p + 1)(p + 2)/2$ です。'],
        sol: [[`Solve $(p + 1)(p + 2)/2 = ${D}$: $(p + 1)(p + 2) = ${2 * D} = ${p + 1}\\times${p + 2}$.`, `$(p + 1)(p + 2)/2 = ${D}$ を解きます。$(p + 1)(p + 2) = ${2 * D} = ${p + 1}\\times${p + 2}$ です。`], [`So $p = ${p}$: the multiplet is the fully symmetric product of ${p} quark${p > 1 ? 's' : ''}, a triangle with ${p + 1} weights on a side.`, `したがって $p = ${p}$ で、多重項は ${p} 個のクォークの完全に対称な積であり、1 辺に ${p + 1} 個のウェイトが並ぶ三角形です。`]],
      };
    },
  ];

  /* ---------------- qm-isospin-delta ---------------- */
  // fraction of I = 3/2 in pion-nucleon channels, [name, I3 as twice its value, fraction num, den]
  const CH = [['\\pi^+ p', 3, 1, 1], ['\\pi^0 p', 1, 2, 3], ['\\pi^+ n', 1, 1, 3], ['\\pi^- p', -1, 1, 3], ['\\pi^0 n', -1, 2, 3], ['\\pi^- n', -3, 1, 1]];
  Q['qm-isospin-delta'] = [
    (r) => {
      const form = r.int(0, 1), [name, i3, nu, de] = r.pick(CH);
      if (form === 0) return {
        q: [`What is the total $I_3$ of the pion-nucleon state $${name}$?`, `パイ中間子と核子の状態 $${name}$ の全 $I_3$ はいくらですか。`],
        a: { type: 'num', v: i3 / 2, show: half(i3) },
        hint: ['Pions have $I_3 = +1, 0, -1$ for $\\pi^+, \\pi^0, \\pi^-$; the proton has $+\\tfrac12$ and the neutron $-\\tfrac12$.', 'パイ中間子の $I_3$ は $\\pi^+, \\pi^0, \\pi^-$ で $+1, 0, -1$、陽子は $+\\tfrac12$、中性子は $-\\tfrac12$ です。'],
        sol: [[`Add the two third components: $I_3 = ${half(i3)}$.`, `二つの第 3 成分を足すと $I_3 = ${half(i3)}$ です。`], [Math.abs(i3) === 3 ? 'Only $I = \\tfrac32$ can have this component, so the channel is pure $I = \\tfrac32$.' : 'Both $I = \\tfrac32$ and $I = \\tfrac12$ have this component, so the channel is a mixture.', Math.abs(i3) === 3 ? 'この成分をもてるのは $I = \\tfrac32$ だけなので、このチャンネルは純粋に $I = \\tfrac32$ です。' : '$I = \\tfrac32$ と $I = \\tfrac12$ のどちらもこの成分をもつので、このチャンネルは混合です。']],
      };
      return {
        q: [`What fraction of the state $${name}$ is total isospin $I = \\tfrac32$ (the squared Clebsch-Gordan coefficient)?`, `状態 $${name}$ のうち、全アイソスピン $I = \\tfrac32$ の割合（クレブシュ・ゴルダン係数の 2 乗）はいくらですか。`],
        a: { type: 'num', v: nu / de, show: fracTeX(nu, de) },
        hint: ['Combine isospin 1 and $\\tfrac12$: the stretched states are pure; the others split $\\tfrac13 : \\tfrac23$.', 'アイソスピン 1 と $\\tfrac12$ を合成します。端の状態は純粋で、それ以外は $\\tfrac13 : \\tfrac23$ に分かれます。'],
        sol: [[`For $1 \\otimes \\tfrac12$ the table gives $|\\langle \\tfrac32, ${half(i3)} | ${name} \\rangle|^2 = ${fracTeX(nu, de)}$.`, `$1 \\otimes \\tfrac12$ の表から $|\\langle \\tfrac32, ${half(i3)} | ${name} \\rangle|^2 = ${fracTeX(nu, de)}$ です。`], [`So ${n(nu / de, 3)} of the channel sees the $\\Delta$ resonance, and ${n(1 - nu / de, 3)} is $I = \\tfrac12$.`, `したがって、このチャンネルの ${n(nu / de, 3)} が $\\Delta$ 共鳴を感じ、${n(1 - nu / de, 3)} が $I = \\tfrac12$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const W = r.int(1120, 1420), k = kcm(W);
        return {
          q: [`A pion and a proton collide with center-of-mass energy $W = ${W}$ MeV. What is the pion momentum $k$ in that frame? $m_N = 938.27$, $m_\\pi = 139.57$ MeV. Give MeV to one decimal.`, `パイ中間子と陽子が重心系のエネルギー $W = ${W}$ MeV で衝突します。その系でのパイ中間子の運動量 $k$ はいくらですか。$m_N = 938.27$、$m_\\pi = 139.57$ MeV です。MeV で小数第 1 位まで答えてください。`],
          a: { type: 'num', v: k, tol: 0.06, unit: ['MeV', 'MeV'] },
          hint: ['$k = \\sqrt{[W^2 - (m_N + m_\\pi)^2][W^2 - (m_N - m_\\pi)^2]}/(2W)$.', '$k = \\sqrt{[W^2 - (m_N + m_\\pi)^2][W^2 - (m_N - m_\\pi)^2]}/(2W)$ です。'],
          sol: [[`$W^2 - (m_N + m_\\pi)^2 = ${sig(W * W - (MN + MPI) ** 2, 5)}$ and $W^2 - (m_N - m_\\pi)^2 = ${sig(W * W - (MN - MPI) ** 2, 5)}$ MeV$^2$.`, `$W^2 - (m_N + m_\\pi)^2 = ${sig(W * W - (MN + MPI) ** 2, 5)}$、$W^2 - (m_N - m_\\pi)^2 = ${sig(W * W - (MN - MPI) ** 2, 5)}$ MeV$^2$ です。`], [`$k = ${n(k, 1)}$ MeV, so $1/k = ${n(HC / k, 3)}$ fm sets the size of the cross sections.`, `$k = ${n(k, 1)}$ MeV なので、$1/k = ${n(HC / k, 3)}$ fm が断面積の大きさを決めます。`]],
          set: { W, d1: 0 },
        };
      }
      if (form === 1) {
        const k = r.int(150, 330), sg = 8 * PI * (HC / k) ** 2 * 10;
        return {
          q: [`What is the unitarity limit $8\\pi/k^2$ of a spin-$\\tfrac32$ pion-nucleon wave at $k = ${k}$ MeV? Use $\\hbar c = 197.3$ MeV fm and give millibarns (1 fm$^2$ = 10 mb).`, `$k = ${k}$ MeV でのスピン $\\tfrac32$ のパイ中間子と核子の波のユニタリー性の限界 $8\\pi/k^2$ はいくらですか。$\\hbar c = 197.3$ MeV fm を使い、ミリバーンで答えてください（1 fm$^2$ = 10 mb）。`],
          a: { type: 'num', v: sg, rel: 0.005, unit: ['mb', 'mb'] },
          hint: ['Convert $1/k$ to fm with $\\hbar c$, square, multiply by $8\\pi$.', '$\\hbar c$ で $1/k$ を fm に直し、2 乗して $8\\pi$ を掛けます。'],
          sol: [[`$1/k = 197.3/${k} = ${n(HC / k, 4)}$ fm.`, `$1/k = 197.3/${k} = ${n(HC / k, 4)}$ fm です。`], [`$8\\pi \\times ${n((HC / k) ** 2, 4)} = ${n(sg / 10, 3)}$ fm$^2$ $= ${n(sg, 1)}$ mb, the largest a single partial wave can scatter.`, `$8\\pi \\times ${n((HC / k) ** 2, 4)} = ${n(sg / 10, 3)}$ fm$^2$ $= ${n(sg, 1)}$ mb で、一つの部分波が散乱できる最大の値です。`]],
        };
      }
      const sp = r.int(150, 210), ask = r.int(0, 1), v = ask ? (2 * sp) / 9 : sp / 3;
      return {
        q: [`At the $\\Delta$ peak $\\sigma(\\pi^+ p) = ${sp}$ mb. If the $I = \\tfrac12$ amplitude is negligible, what is ${ask ? '$\\sigma(\\pi^- p \\to \\pi^0 n)$' : 'the total $\\pi^- p$ cross section'}? In mb, one decimal.`, `$\\Delta$ のピークで $\\sigma(\\pi^+ p) = ${sp}$ mb です。$I = \\tfrac12$ の振幅が無視できるなら、${ask ? '$\\sigma(\\pi^- p \\to \\pi^0 n)$' : '$\\pi^- p$ の全断面積'} はいくらですか。mb で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.06, unit: ['mb', 'mb'] },
        hint: ['$\\pi^- p$ is $\\tfrac13$ $I = \\tfrac32$; it comes back as $\\pi^- p$ with weight $\\tfrac13$ and as $\\pi^0 n$ with weight $\\tfrac23$.', '$\\pi^- p$ は $I = \\tfrac32$ を $\\tfrac13$ 含み、$\\pi^- p$ として $\\tfrac13$、$\\pi^0 n$ として $\\tfrac23$ の重みで戻ってきます。'],
        sol: [[`Elastic: $\\tfrac13 \\times \\tfrac13 = \\tfrac19$; charge exchange: $\\tfrac13 \\times \\tfrac23 = \\tfrac29$ of $\\sigma(\\pi^+ p)$.`, `弾性散乱は $\\tfrac13 \\times \\tfrac13 = \\tfrac19$、荷電交換は $\\tfrac13 \\times \\tfrac23 = \\tfrac29$ が $\\sigma(\\pi^+ p)$ に対する割合です。`], [`So the answer is $${ask ? '\\tfrac29' : '\\tfrac13'} \\times ${sp} = ${n(v, 1)}$ mb.`, `したがって答えは $${ask ? '\\tfrac29' : '\\tfrac13'} \\times ${sp} = ${n(v, 1)}$ mb です。`]],
        set: { W: 1232, d1: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d1 = r.pick([-25, -20, -15, -10, 10, 15, 20, 25]), f1 = [Math.sin(d1 * DEG) * Math.cos(d1 * DEG), Math.sin(d1 * DEG) ** 2];
        const el = (f1[0] * 2) ** 2 + (1 + 2 * f1[1]) ** 2, cex = 2 * (f1[0] ** 2 + (1 - f1[1]) ** 2), ratio = 9 / (el + cex);
        return {
          q: [`At $W = M_\\Delta$, where $f_{3/2} = i$, the $I = \\tfrac12$ wave has phase shift $\\delta_{1/2} = ${d1}^\\circ$. What is $\\sigma(\\pi^+ p)/\\sigma_{\\rm tot}(\\pi^- p)$? Three decimals.`, `$f_{3/2} = i$ となる $W = M_\\Delta$ で、$I = \\tfrac12$ の波の位相のずれが $\\delta_{1/2} = ${d1}^\\circ$ です。$\\sigma(\\pi^+ p)/\\sigma_{\\rm tot}(\\pi^- p)$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: ratio, tol: 0.0006 },
          hint: ['Form $f_{1/2} = e^{i\\delta}\\sin\\delta$ and use $|f_{3/2} + 2f_{1/2}|^2/9$ and $2|f_{3/2} - f_{1/2}|^2/9$.', '$f_{1/2} = e^{i\\delta}\\sin\\delta$ を作り、$|f_{3/2} + 2f_{1/2}|^2/9$ と $2|f_{3/2} - f_{1/2}|^2/9$ を使います。'],
          sol: [[`$f_{1/2} = ${n(f1[0], 4)} + ${n(f1[1], 4)}i$.`, `$f_{1/2} = ${n(f1[0], 4)} + ${n(f1[1], 4)}i$ です。`], [`$|i + 2f_{1/2}|^2 = ${n(el, 4)}$ and $2|i - f_{1/2}|^2 = ${n(cex, 4)}$, so $\\sigma_{\\rm tot}(\\pi^- p)/\\sigma(\\pi^+ p) = ${n((el + cex) / 9, 4)}$.`, `$|i + 2f_{1/2}|^2 = ${n(el, 4)}$、$2|i - f_{1/2}|^2 = ${n(cex, 4)}$ なので、$\\sigma_{\\rm tot}(\\pi^- p)/\\sigma(\\pi^+ p) = ${n((el + cex) / 9, 4)}$ です。`], [`The ratio is ${n(ratio, 3)}: the interference terms of the two channels cancel exactly in the sum, which is $3 + 6\\sin^2\\delta_{1/2}$, so the ratio is $3/(1 + 2\\sin^2\\delta_{1/2})$.`, `比は ${n(ratio, 3)} です。二つのチャンネルの干渉項は和の中で正確に打ち消し合い、和は $3 + 6\\sin^2\\delta_{1/2}$ となるので、比は $3/(1 + 2\\sin^2\\delta_{1/2})$ です。`]],
          set: { W: 1232, d1 },
        };
      }
      if (form === 1) {
        const W = r.int(1150, 1400), k = kcm(W), G = width(W);
        return {
          q: [`The $\\Delta$ width is $\\Gamma(W) = \\Gamma_0 (k/k_0)^3 M/W$ with $\\Gamma_0 = 117$ MeV, $M = 1232$ MeV and $k_0 = 227.2$ MeV. At $W = ${W}$ MeV, where $k = ${n(k, 1)}$ MeV, what is $\\Gamma$? MeV, one decimal.`, `$\\Delta$ の幅は $\\Gamma(W) = \\Gamma_0 (k/k_0)^3 M/W$ で、$\\Gamma_0 = 117$ MeV、$M = 1232$ MeV、$k_0 = 227.2$ MeV です。$k = ${n(k, 1)}$ MeV となる $W = ${W}$ MeV で、$\\Gamma$ はいくらですか。MeV で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: G, rel: 0.003, unit: ['MeV', 'MeV'] },
          hint: ['A p wave has to tunnel through a centrifugal barrier, which gives the cube of the momentum.', 'p 波は遠心力の障壁を通り抜けなければならず、それが運動量の 3 乗を与えます。'],
          sol: [[`$(k/k_0)^3 = (${n(k, 1)}/227.2)^3 = ${n((k / K0) ** 3, 4)}$ and $M/W = ${n(MD / W, 4)}$.`, `$(k/k_0)^3 = (${n(k, 1)}/227.2)^3 = ${n((k / K0) ** 3, 4)}$、$M/W = ${n(MD / W, 4)}$ です。`], [`$\\Gamma = 117 \\times ${n((k / K0) ** 3, 4)} \\times ${n(MD / W, 4)} = ${n(G, 1)}$ MeV: the resonance is ${W < MD ? 'narrower on its low side, which skews the peak' : 'broader on its high side, which skews the peak'}.`, `$\\Gamma = 117 \\times ${n((k / K0) ** 3, 4)} \\times ${n(MD / W, 4)} = ${n(G, 1)}$ MeV です。共鳴は${W < MD ? '低い側で狭くなり' : '高い側で広くなり'}、ピークを片寄らせます。`]],
          set: { W, d1: 0 },
        };
      }
      const target = r.pick([30, 45, 60, 120, 135, 150]), tn = Math.tan(target * DEG);
      let lo = 1090, hi = 1420;
      const fdelta = (W) => Math.atan2(width(W) / 2, MD - W) / DEG - target;
      for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (fdelta(mid) < 0) lo = mid; else hi = mid; }
      const Wx = (lo + hi) / 2;
      return {
        q: [`At what energy $W$ does the $\\Delta$ phase shift $\\delta_{3/2}$, with $\\tan\\delta_{3/2} = \\Gamma(W)/2(M - W)$, pass through $${target}^\\circ$? Give MeV to the nearest MeV.`, `$\\tan\\delta_{3/2} = \\Gamma(W)/2(M - W)$ で与えられる $\\Delta$ の位相のずれ $\\delta_{3/2}$ が $${target}^\\circ$ を通るのは、どのエネルギー $W$ ですか。MeV の単位で、整数で答えてください。`],
        a: { type: 'num', v: Wx, tol: 1.2, unit: ['MeV', 'MeV'] },
        hint: [`Solve $M - W = \\Gamma(W)/(2\\tan ${target}^\\circ)$ numerically; the width itself depends on $W$.`, `$M - W = \\Gamma(W)/(2\\tan ${target}^\\circ)$ を数値的に解きます。幅そのものが $W$ によります。`],
        sol: [[`$\\tan ${target}^\\circ = ${n(tn, 4)}$, so we need $M - W = \\Gamma(W)/${n(2 * tn, 4)}$; ${target < 90 ? 'below' : 'above'} the resonance.`, `$\\tan ${target}^\\circ = ${n(tn, 4)}$ なので、$M - W = \\Gamma(W)/${n(2 * tn, 4)}$ が必要で、共鳴より${target < 90 ? '下' : '上'}にあります。`], [`Bisection gives $W = ${n(Wx, 1)}$ MeV, where $\\Gamma = ${n(width(Wx), 1)}$ MeV. The amplitude point is then at angle $${2 * target}^\\circ$ round the unitarity circle.`, `二分法で $W = ${n(Wx, 1)}$ MeV となり、そこで $\\Gamma = ${n(width(Wx), 1)}$ MeV です。このとき振幅の点は、ユニタリー円を $${2 * target}^\\circ$ 回った位置にあります。`]],
        set: { W: Math.round(Wx), d1: 0 },
      };
    },
  ];

  /* ---------------- qm-kaon-cp ---------------- */
  Q['qm-kaon-cp'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const pg = r.step(0.5, 20, 0.5), Lc = pg * CTS;
        return {
          q: [`A $K_S$ moves with $\\beta\\gamma = ${n(pg, 1)}$. How far does it travel in one mean lifetime, with $c\\tau_S = 2.684$ cm? In cm, two decimals.`, `$K_S$ が $\\beta\\gamma = ${n(pg, 1)}$ で動いています。平均寿命の間に進む距離はいくらですか。$c\\tau_S = 2.684$ cm です。cm で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: Lc, tol: 0.006, unit: ['cm', 'cm'] },
          hint: ['Time dilation stretches the lifetime by $\\gamma$; the distance is $\\beta\\gamma c\\tau$.', '時間の遅れで寿命は $\\gamma$ 倍に伸び、距離は $\\beta\\gamma c\\tau$ です。'],
          sol: [[`$L = \\beta\\gamma c\\tau_S = ${n(pg, 1)} \\times 2.684$ cm.`, `$L = \\beta\\gamma c\\tau_S = ${n(pg, 1)} \\times 2.684$ cm です。`], [`$L = ${n(Lc, 2)}$ cm; a $K_L$ of the same speed goes 571 times farther, ${n(Lc * 5.714, 1)} m, which is how a pure $K_L$ beam is made.`, `$L = ${n(Lc, 2)}$ cm です。同じ速さの $K_L$ は 571 倍遠く、${n(Lc * 5.714, 1)} m 進みます。純粋な $K_L$ のビームはこうして作られます。`]],
        };
      }
      if (form === 1) {
        const which = r.pick([['P', 0], ['C', 1], ['CP', 2]]);
        const opts = [['$\\nu_R$, a right-handed neutrino', '$\\nu_R$、右巻きのニュートリノ'], ['$\\bar\\nu_L$, a left-handed antineutrino', '$\\bar\\nu_L$、左巻きの反ニュートリノ'], ['$\\bar\\nu_R$, a right-handed antineutrino', '$\\bar\\nu_R$、右巻きの反ニュートリノ'], ['$\\nu_L$ itself', '$\\nu_L$ そのもの']];
        return {
          q: [`What does $${which[0]}$ turn a left-handed neutrino $\\nu_L$ into?`, `$${which[0]}$ は左巻きのニュートリノ $\\nu_L$ を何に変えますか。`],
          a: { type: 'choice', opts, v: which[1] },
          hint: ['$P$ reverses momentum but not spin, so it flips handedness; $C$ swaps particle and antiparticle and keeps handedness.', '$P$ は運動量を逆にしますがスピンは変えないので、巻き方を反転します。$C$ は粒子と反粒子を入れ替え、巻き方を保ちます。'],
          sol: [[`$${which[0]}\\,\\nu_L$ is ${opts[which[1]][0]}.`, `$${which[0]}\\,\\nu_L$ は ${opts[which[1]][1]}です。`], [which[1] === 2 ? 'This one does exist and feels the weak force: CP survives where C and P separately fail.' : 'That state is never produced by the weak force, so this symmetry is violated maximally.', which[1] === 2 ? 'この状態は実在し、弱い力を感じます。C と P がそれぞれ破れるところでも、CP は生き残ります。' : 'この状態は弱い力では決して作られないので、この対称性は最大限に破れています。']],
          set: { view: 0 },
        };
      }
      const state = r.pick([['\\pi^+\\pi^-', 1, 0], ['\\pi^0\\pi^0', 1, 0], ['\\pi^+\\pi^-\\pi^0 \\text{ with } \\ell = 0', -1, 1], ['\\pi^0\\pi^0\\pi^0', -1, 1]]);
      return {
        q: [`What is the CP eigenvalue of the final state $${state[0]}$ from the decay of a spinless kaon at rest?`, `静止したスピン 0 の K 中間子の崩壊でできる終状態 $${state[0]}$ の CP 固有値はいくらですか。`],
        a: { type: 'choice', opts: [['$CP = +1$', '$CP = +1$'], ['$CP = -1$', '$CP = -1$']], v: state[2], fixed: true },
        hint: ['Each pion has $P = -1$; a two-pion state from spin 0 has $\\ell = 0$ and $C = +1$.', 'パイ中間子はそれぞれ $P = -1$ です。スピン 0 からの二つのパイ中間子の状態は $\\ell = 0$、$C = +1$ です。'],
        sol: [[state[1] > 0 ? 'Two pions: $P = (-1)^2(-1)^\\ell = +1$ and $C = +1$.' : 'Three pions: $P = (-1)^3 = -1$ with no orbital angular momentum, and $C = +1$.', state[1] > 0 ? '二つのパイ中間子では $P = (-1)^2(-1)^\\ell = +1$、$C = +1$ です。' : '三つのパイ中間子では、軌道角運動量がなければ $P = (-1)^3 = -1$、$C = +1$ です。'], [`So $CP = ${state[1] > 0 ? '+1' : '-1'}$: ${state[1] > 0 ? 'a CP-even state, the natural decay of $K_1$' : 'a CP-odd state, the natural decay of $K_2$'}.`, `したがって $CP = ${state[1] > 0 ? '+1' : '-1'}$ で、${state[1] > 0 ? 'CP が偶の状態、$K_1$ の自然な崩壊です' : 'CP が奇の状態、$K_2$ の自然な崩壊です'}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = r.step(0.5, 15, 0.5), ask = r.int(0, 1), v = ask ? pSame(t) : pFlip(t);
        return {
          q: [`A beam starts as pure $K^0$. What is the probability of finding ${ask ? '$K^0$' : '$\\bar K^0$'} at $t = ${n(t, 1)}\\,\\tau_S$? Use $\\Delta m\\,\\tau_S = 0.474$ and $\\tau_S/\\tau_L = 0.00175$; four decimals.`, `ビームが純粋な $K^0$ として出発します。$t = ${n(t, 1)}\\,\\tau_S$ で ${ask ? '$K^0$' : '$\\bar K^0$'} を見いだす確率はいくらですか。$\\Delta m\\,\\tau_S = 0.474$、$\\tau_S/\\tau_L = 0.00175$ を使い、小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0004 },
          hint: [`$\\tfrac14[e^{-t} + e^{-\\Gamma_L t} ${ask ? '+' : '-'} 2e^{-(1 + \\Gamma_L/\\Gamma_S)t/2}\\cos(\\Delta m\\,t)]$ with $t$ in units of $\\tau_S$.`, `$t$ を $\\tau_S$ 単位として $\\tfrac14[e^{-t} + e^{-\\Gamma_L t} ${ask ? '+' : '-'} 2e^{-(1 + \\Gamma_L/\\Gamma_S)t/2}\\cos(\\Delta m\\,t)]$ です。`],
          sol: [[`$e^{-t} = ${n(Math.exp(-t), 5)}$, $e^{-\\Gamma_L t} = ${n(Math.exp(-GL * t), 5)}$, and the beat term is $2 \\times ${n(Math.exp(-(1 + GL) * t / 2), 5)} \\times \\cos ${n(XK * t, 4)} = ${n(2 * Math.exp(-(1 + GL) * t / 2) * Math.cos(XK * t), 5)}$.`, `$e^{-t} = ${n(Math.exp(-t), 5)}$、$e^{-\\Gamma_L t} = ${n(Math.exp(-GL * t), 5)}$ で、うなりの項は $2 \\times ${n(Math.exp(-(1 + GL) * t / 2), 5)} \\times \\cos ${n(XK * t, 4)} = ${n(2 * Math.exp(-(1 + GL) * t / 2) * Math.cos(XK * t), 5)}$ です。`], [`The probability is ${n(v, 4)}; at late times both tend to ${n(0.25 * Math.exp(-GL * t), 4)}, half of the surviving $K_L$.`, `確率は ${n(v, 4)} です。遅い時刻ではどちらも、生き残った $K_L$ の半分である ${n(0.25 * Math.exp(-GL * t), 4)} に近づきます。`]],
          set: { view: 1 },
        };
      }
      if (form === 1) {
        const e3 = r.step(0.5, 5, 0.25), eta = e3 * 1e-3, tc = (-2 * Math.log(eta)) / (1 - GL);
        return {
          q: [`If $|\\eta_{+-}| = ${n(e3, 2)} \\times 10^{-3}$, at what time (in units of $\\tau_S$) do the $K_S$ and $K_L$ two-pion terms become equal? Use $\\tau_S/\\tau_L = 0.00175$; two decimals.`, `$|\\eta_{+-}| = ${n(e3, 2)} \\times 10^{-3}$ のとき、$K_S$ と $K_L$ の二つのパイ中間子の項が等しくなる時刻（$\\tau_S$ 単位）はいくらですか。$\\tau_S/\\tau_L = 0.00175$ を使い、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: tc, tol: 0.012 },
          hint: ['Set $e^{-t} = |\\eta|^2 e^{-0.00175t}$ and take logarithms.', '$e^{-t} = |\\eta|^2 e^{-0.00175t}$ とおき、対数をとります。'],
          sol: [[`$-t = 2\\ln|\\eta| - 0.00175t$, so $t = -2\\ln(${n(e3, 2)} \\times 10^{-3})/0.99825$.`, `$-t = 2\\ln|\\eta| - 0.00175t$ なので、$t = -2\\ln(${n(e3, 2)} \\times 10^{-3})/0.99825$ です。`], [`$t = ${n(tc, 2)}\\,\\tau_S$, where the interference between the two decays is largest.`, `$t = ${n(tc, 2)}\\,\\tau_S$ で、ここで二つの崩壊の干渉が最も大きくなります。`]],
          set: { eta: e3, view: 0 },
        };
      }
      const dmEv = (XK / TAU_S) * 6.582119569e-16;
      return {
        q: ['The $K^0$ beam turns through $\\Delta m\\,\\tau_S = 0.474$ radians per short lifetime, $\\tau_S = 0.8954 \\times 10^{-10}$ s. What is the mass difference $\\Delta m$ of $K_L$ and $K_S$ in units of $10^{-6}$ eV? Use $\\hbar = 6.582 \\times 10^{-16}$ eV s; three decimals.', '$K^0$ のビームは短い寿命 1 つあたり $\\Delta m\\,\\tau_S = 0.474$ ラジアン回ります。$\\tau_S = 0.8954 \\times 10^{-10}$ s です。$K_L$ と $K_S$ の質量差 $\\Delta m$ は $10^{-6}$ eV を単位としていくらですか。$\\hbar = 6.582 \\times 10^{-16}$ eV s を使い、小数第 3 位まで答えてください。'],
        a: { type: 'num', v: dmEv * 1e6, rel: 0.004 },
        hint: ['The angular frequency is $\\Delta m/\\hbar$; multiply by $\\hbar$.', '角周波数は $\\Delta m/\\hbar$ です。$\\hbar$ を掛けます。'],
        sol: [[`$\\Delta m/\\hbar = 0.474/(0.8954 \\times 10^{-10}\\ \\mathrm s) = ${sig(XK / TAU_S, 4)}\\ \\mathrm s^{-1}$.`, `$\\Delta m/\\hbar = 0.474/(0.8954 \\times 10^{-10}\\ \\mathrm s) = ${sig(XK / TAU_S, 4)}\\ \\mathrm s^{-1}$ です。`], [`$\\Delta m = ${n(dmEv * 1e6, 3)} \\times 10^{-6}$ eV, about $7 \\times 10^{-15}$ of the kaon mass, measured through a clock that ticks once every few centimeters.`, `$\\Delta m = ${n(dmEv * 1e6, 3)} \\times 10^{-6}$ eV で、K 中間子の質量の約 $7 \\times 10^{-15}$ です。数センチメートルごとに刻む時計で測られています。`]],
        set: { view: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Ignoring the decay of $K_L$ (set $\\Gamma_L = 0$), write $P(K^0 \\to K^0) + P(K^0 \\to \\bar K^0)$ as a function of $x = t/\\tau_S$.', '$K_L$ の崩壊を無視して（$\\Gamma_L = 0$ として）、$P(K^0 \\to K^0) + P(K^0 \\to \\bar K^0)$ を $x = t/\\tau_S$ の関数として書いてください。'],
        a: { type: 'expr', v: '(exp(-x)+1)/2', vars: ['x'], dom: { x: [0.2, 8] }, lhs: ['$P_{\\rm sum}(x) =$', '$P_{\\rm sum}(x) =$'] },
        hint: ['Add the two formulas: the beat terms cancel.', '二つの式を足します。うなりの項は打ち消し合います。'],
        sol: [['The sum is $\\tfrac12[e^{-x} + e^{-\\Gamma_L t}]$, and with $\\Gamma_L = 0$ it is $\\tfrac12(e^{-x} + 1)$.', '和は $\\tfrac12[e^{-x} + e^{-\\Gamma_L t}]$ で、$\\Gamma_L = 0$ なら $\\tfrac12(e^{-x} + 1)$ です。'], ['Half of the beam is $K_S$, which decays away, and the other half, $K_L$, survives: the oscillation only moves probability between $K^0$ and $\\bar K^0$.', 'ビームの半分は崩壊して消える $K_S$、残りの半分は生き残る $K_L$ です。振動は $K^0$ と $\\bar K^0$ の間で確率を移すだけです。']],
        set: { view: 1 },
      };
      if (form === 1) {
        const br = r.step(0.15, 0.3, 0.01), eta = Math.sqrt((br / 100) * GL / BKS);
        return {
          q: [`Suppose $B(K_L \\to \\pi^+\\pi^-) = ${n(br, 2)}\\%$. With $\\tau_L/\\tau_S = 571.4$ and $B(K_S \\to \\pi^+\\pi^-) = 0.692$, what is $|\\eta_{+-}|$? In units of $10^{-3}$, three decimals.`, `$B(K_L \\to \\pi^+\\pi^-) = ${n(br, 2)}\\%$ とします。$\\tau_L/\\tau_S = 571.4$、$B(K_S \\to \\pi^+\\pi^-) = 0.692$ のとき、$|\\eta_{+-}|$ はいくらですか。$10^{-3}$ を単位として、小数第 3 位まで答えてください。`],
          a: { type: 'num', v: eta * 1e3, tol: 0.003 },
          hint: ['$|\\eta_{+-}|^2$ is the ratio of the partial widths $\\Gamma(K_L \\to \\pi^+\\pi^-)/\\Gamma(K_S \\to \\pi^+\\pi^-)$; turn branching fractions into widths with the lifetimes.', '$|\\eta_{+-}|^2$ は部分幅の比 $\\Gamma(K_L \\to \\pi^+\\pi^-)/\\Gamma(K_S \\to \\pi^+\\pi^-)$ です。寿命を使って分岐比を幅に直します。'],
          sol: [[`$|\\eta_{+-}|^2 = \\dfrac{B_L/\\tau_L}{B_S/\\tau_S} = \\dfrac{${sig(br / 100, 3)}}{571.4 \\times 0.692} = ${sig(eta * eta, 4)}$.`, `$|\\eta_{+-}|^2 = \\dfrac{B_L/\\tau_L}{B_S/\\tau_S} = \\dfrac{${sig(br / 100, 3)}}{571.4 \\times 0.692} = ${sig(eta * eta, 4)}$ です。`], [`$|\\eta_{+-}| = ${n(eta * 1e3, 3)} \\times 10^{-3}$: a CP-violating amplitude of about two parts in a thousand.`, `$|\\eta_{+-}| = ${n(eta * 1e3, 3)} \\times 10^{-3}$ で、CP を破る振幅はおよそ 1000 分の 2 です。`]],
          set: { eta: Math.min(6, Math.round(eta * 1e3 / 0.05) * 0.05), view: 0 },
        };
      }
      const tNo = PI / XK;
      let best = [0, 0]; for (let t = 0; t < 12; t += 0.001) { const p = pFlip(t); if (p > best[1]) best = [t, p]; }
      const ask = r.int(0, 1);
      return {
        q: [ask ? 'Without decay, $P(K^0 \\to \\bar K^0) = \\sin^2(\\Delta m\\,t/2)$ would first reach 1 at $t = \\pi/\\Delta m$. With $\\Delta m\\,\\tau_S = 0.474$, when is that, in units of $\\tau_S$? Two decimals.' : 'With decay included, at what time (in units of $\\tau_S$) does $P(K^0 \\to \\bar K^0)$ reach its maximum? Use $\\Delta m\\,\\tau_S = 0.474$ and $\\tau_S/\\tau_L = 0.00175$; two decimals.', ask ? '崩壊がなければ、$P(K^0 \\to \\bar K^0) = \\sin^2(\\Delta m\\,t/2)$ は $t = \\pi/\\Delta m$ で初めて 1 になります。$\\Delta m\\,\\tau_S = 0.474$ のとき、それは $\\tau_S$ 単位でいつですか。小数第 2 位まで答えてください。' : '崩壊を含めると、$P(K^0 \\to \\bar K^0)$ が最大になるのは $\\tau_S$ 単位でいつですか。$\\Delta m\\,\\tau_S = 0.474$、$\\tau_S/\\tau_L = 0.00175$ を使い、小数第 2 位まで答えてください。'],
        a: { type: 'num', v: ask ? tNo : best[0], tol: 0.012 },
        hint: [ask ? 'Set $\\Delta m\\,t = \\pi$.' : 'Differentiate the formula, or scan it: the $K_S$ part dies before the half period is reached.', ask ? '$\\Delta m\\,t = \\pi$ とおきます。' : '式を微分するか、走査します。$K_S$ の部分は半周期に達する前に消えていきます。'],
        sol: [[ask ? `$t = \\pi/0.474 = ${n(tNo, 2)}\\,\\tau_S$.` : `Scanning $\\tfrac14[e^{-t} + e^{-0.00175t} - 2e^{-0.500875t}\\cos 0.474t]$ gives the peak at $t = ${n(best[0], 2)}\\,\\tau_S$, where $P = ${n(best[1], 3)}$.`, ask ? `$t = \\pi/0.474 = ${n(tNo, 2)}\\,\\tau_S$ です。` : `$\\tfrac14[e^{-t} + e^{-0.00175t} - 2e^{-0.500875t}\\cos 0.474t]$ を走査すると、ピークは $t = ${n(best[0], 2)}\\,\\tau_S$ にあり、そこで $P = ${n(best[1], 3)}$ です。`], [`Without decay the beam would turn completely into $\\bar K^0$ at ${n(tNo, 2)}; because $K_S$ dies on the way, the real peak comes earlier, at ${n(best[0], 2)}, and reaches only ${n(best[1], 3)}.`, `崩壊がなければ、ビームは ${n(tNo, 2)} で完全に $\\bar K^0$ になるはずです。途中で $K_S$ が消えるので、実際のピークはそれより早い ${n(best[0], 2)} に来て、${n(best[1], 3)} にしか達しません。`]],
        set: { view: 1 },
      };
    },
  ];
})();
