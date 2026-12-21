'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const A0 = 0.529177, EH = 27.2114, C2 = 1.438777, H = 6.62607015e-34, CL = 2.99792458e10, AMU = 1.66053907e-27, EVCM = 1.239842e-4;
  const lcao = (R) => { const S = Math.exp(-R) * (1 + R + (R * R) / 3), J = (1 - (1 + R) * Math.exp(-2 * R)) / R, K = (1 + R) * Math.exp(-R); return { S, J, K, b: 1 / R - (J + K) / (1 + S), a: 1 / R - (J - K) / (1 - S) }; };
  const MOLS = [
    { en: 'hydrogen', ja: '水素', tex: '\\mathrm{H_2}', we: 4401.21, wexe: 121.34, k: 0 },
    { en: 'hydrogen chloride', ja: '塩化水素', tex: '\\mathrm{HCl}', we: 2990.946, wexe: 52.8186, k: 1 },
    { en: 'carbon monoxide', ja: '一酸化炭素', tex: '\\mathrm{CO}', we: 2169.81358, wexe: 13.28831, k: 2 },
    { en: 'iodine', ja: 'ヨウ素', tex: '\\mathrm{I_2}', we: 214.5, wexe: 0.614, k: 3 },
  ];
  const ROT = [
    { en: 'hydrogen chloride', ja: '塩化水素', tex: '\\mathrm{H^{35}Cl}', B0: 10.4398, B1: 10.1326, nu0: 2885.31, mu: 0.979593, k: 0 },
    { en: 'carbon monoxide', ja: '一酸化炭素', tex: '\\mathrm{^{12}C^{16}O}', B0: 1.92253, B1: 1.90503, nu0: 2143.24, mu: 6.856209, k: 1 },
  ];

  /* ---------------- mol-h2plus ---------------- */
  Q['mol-h2plus'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const R = r.step(0.8, 6, 0.1), A = R * A0;
        return {
          q: [`Two protons are $${n(R, 1)}\\,a_0$ apart. With $a_0 = 0.5292$ Å, what is that in ångströms? Three decimals.`, `2 つの陽子が $${n(R, 1)}\\,a_0$ 離れています。$a_0 = 0.5292$ Å として、これは何 Å ですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: A, tol: 0.0015, unit: ['Å', 'Å'] },
          hint: ['Multiply by the Bohr radius.', 'ボーア半径を掛けます。'],
          sol: [[`$${n(R, 1)} \\times 0.5292 = ${n(A, 3)}$ Å.`, `$${n(R, 1)} \\times 0.5292 = ${n(A, 3)}$ Å です。`], [`Chemical bonds are 1 to 3 Å long, a few Bohr radii: atoms touch at about the size of their orbitals.`, `化学結合の長さは 1 から 3 Å で、ボーア半径の数倍です。原子は、軌道の大きさ程度の距離で接します。`]],
          set: { R },
        };
      }
      const R = r.step(1, 6, 0.5), S = lcao(R).S;
      return {
        q: [`The overlap of two hydrogen 1s orbitals $R$ apart (in $a_0$) is $S = e^{-R}(1 + R + R^2/3)$. What is $S$ at $R = ${n(R, 1)}$? Three decimals.`, `距離 $R$（$a_0$ 単位）離れた 2 つの水素 1s 軌道の重なり積分は $S = e^{-R}(1 + R + R^2/3)$ です。$R = ${n(R, 1)}$ での $S$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: S, tol: 0.0015 },
        hint: ['Evaluate the bracket first, then multiply by $e^{-R}$.', '先に括弧の中を計算し、それから $e^{-R}$ を掛けます。'],
        sol: [[`$1 + ${n(R, 1)} + ${n(R * R, 2)}/3 = ${n(1 + R + (R * R) / 3, 4)}$ and $e^{-${n(R, 1)}} = ${n(Math.exp(-R), 4)}$.`, `$1 + ${n(R, 1)} + ${n(R * R, 2)}/3 = ${n(1 + R + (R * R) / 3, 4)}$、$e^{-${n(R, 1)}} = ${n(Math.exp(-R), 4)}$ です。`], [`$S = ${n(S, 3)}$: ${S > 0.5 ? 'the orbitals overlap heavily' : S > 0.2 ? 'a substantial overlap, typical of a bond' : 'the orbitals barely touch'}.`, `$S = ${n(S, 3)}$ で、${S > 0.5 ? '軌道は大きく重なっています' : S > 0.2 ? '結合に典型的な、かなりの重なりです' : '軌道はほとんど触れていません'}。`]],
        set: { R },
      };
    },
    (r) => {
      const R = r.step(1.5, 6, 0.25), anti = r.chance(0.35), E = lcao(R), dE = anti ? E.a : E.b, num = anti ? E.J - E.K : E.J + E.K, den = anti ? 1 - E.S : 1 + E.S;
      return {
        q: [`At $R = ${n(R, 2)}\\,a_0$ the integrals are $S = ${n(E.S, 4)}$, $J = ${n(E.J, 4)}$ and $K = ${n(E.K, 4)}$ $E_h$. What is the ${anti ? 'antibonding' : 'bonding'} energy $E - E_{1s}$ of $\\mathrm{H_2^+}$, including the repulsion $1/R$? In eV ($1\\ E_h = 27.211$ eV), two decimals.`, `$R = ${n(R, 2)}\\,a_0$ で、積分は $S = ${n(E.S, 4)}$、$J = ${n(E.J, 4)}$、$K = ${n(E.K, 4)}$ $E_h$ です。陽子の反発 $1/R$ を含めて、$\\mathrm{H_2^+}$ の${anti ? '反結合性' : '結合性'}のエネルギー $E - E_{1s}$ はいくらですか。eV（$1\\ E_h = 27.211$ eV）で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: dE * EH, tol: 0.012, unit: ['eV', 'eV'] },
        hint: [`$E_\\pm - E_{1s} = 1/R - (J \\pm K)/(1 \\pm S)$.`, `$E_\\pm - E_{1s} = 1/R - (J \\pm K)/(1 \\pm S)$ です。`],
        sol: [[`$(J ${anti ? '-' : '+'} K)/(1 ${anti ? '-' : '+'} S) = ${n(num, 4)}/${n(den, 4)} = ${n(num / den, 4)}$.`, `$(J ${anti ? '-' : '+'} K)/(1 ${anti ? '-' : '+'} S) = ${n(num, 4)}/${n(den, 4)} = ${n(num / den, 4)}$ です。`], [`$1/R = ${n(1 / R, 4)}$, so $E - E_{1s} = ${n(dE, 4)}\\ E_h = ${n(dE * EH, 2)}$ eV.`, `$1/R = ${n(1 / R, 4)}$ なので、$E - E_{1s} = ${n(dE, 4)}\\ E_h = ${n(dE * EH, 2)}$ eV です。`], [dE < 0 ? 'Negative: the molecule is bound at this separation.' : 'Positive: the protons would fly apart from here.', dE < 0 ? '負なので、この距離で分子は束縛されています。' : '正なので、ここからは陽子が飛び離れていきます。']],
        set: { R, orb: anti ? 1 : 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const which = r.int(0, 1);
        return which === 0 ? {
          q: ['Differentiate the overlap $S(R) = e^{-R}(1 + R + R^2/3)$ with respect to $R$.', '重なり積分 $S(R) = e^{-R}(1 + R + R^2/3)$ を $R$ で微分してください。'],
          a: { type: 'expr', v: '-exp(-R)*(R + R^2)/3', vars: ['R'], dom: { R: [0.3, 5] }, lhs: ["$S'(R) =$", "$S'(R) =$"] },
          hint: ['Product rule; most terms cancel.', '積の微分を使います。多くの項が打ち消し合います。'],
          sol: [['$S\' = e^{-R}(1 + 2R/3) - e^{-R}(1 + R + R^2/3)$.', '$S\' = e^{-R}(1 + 2R/3) - e^{-R}(1 + R + R^2/3)$ です。'], ['$S\' = -\\tfrac13 R(1 + R)e^{-R}$, negative for every $R > 0$: the overlap only ever falls as the atoms separate, and its slope vanishes at $R = 0$.', '$S\' = -\\tfrac13 R(1 + R)e^{-R}$ で、どの $R > 0$ でも負です。原子が離れるにつれて重なりは減る一方で、傾きは $R = 0$ で 0 になります。']],
        } : {
          q: ['Differentiate the resonance integral $K(R) = (1 + R)e^{-R}$ with respect to $R$.', '共鳴積分 $K(R) = (1 + R)e^{-R}$ を $R$ で微分してください。'],
          a: { type: 'expr', v: '-R*exp(-R)', vars: ['R'], dom: { R: [0.3, 5] }, lhs: ["$K'(R) =$", "$K'(R) =$"] },
          hint: ['Product rule.', '積の微分を使います。'],
          sol: [['$K\' = e^{-R} - (1 + R)e^{-R}$.', '$K\' = e^{-R} - (1 + R)e^{-R}$ です。'], ['$K\' = -Re^{-R}$: the resonance integral, the part of the bond that exists only because the electron can be on both atoms, dies off exponentially with distance.', '$K\' = -Re^{-R}$ です。電子が両方の原子にいられるからこそ存在する結合の部分である共鳴積分は、距離とともに指数関数的に消えていきます。']],
        };
      }
      if (form === 1) {
        const R = r.step(2, 5, 0.5), E = lcao(R), ratio = E.a / -E.b;
        return {
          q: [`At $R = ${n(R, 1)}\\,a_0$, by what factor does the antibonding orbital raise the energy more than the bonding orbital lowers it? Compute $(E_- - E_{1s})/(E_{1s} - E_+)$ from the LCAO formulas. Two decimals.`, `$R = ${n(R, 1)}\\,a_0$ で、反結合性軌道がエネルギーを上げる量は、結合性軌道が下げる量の何倍ですか。LCAO の式から $(E_- - E_{1s})/(E_{1s} - E_+)$ を計算し、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: ratio, tol: 0.012 },
          hint: ['Compute $S$, $J$, $K$, then both energies, each including $1/R$.', '$S$、$J$、$K$ を計算し、それぞれ $1/R$ を含めて 2 つのエネルギーを求めます。'],
          sol: [[`$S = ${n(E.S, 4)}$, $J = ${n(E.J, 4)}$, $K = ${n(E.K, 4)}$.`, `$S = ${n(E.S, 4)}$、$J = ${n(E.J, 4)}$、$K = ${n(E.K, 4)}$ です。`], [`$E_+ - E_{1s} = ${n(E.b, 4)}$ and $E_- - E_{1s} = ${n(E.a, 4)}\\ E_h$.`, `$E_+ - E_{1s} = ${n(E.b, 4)}$、$E_- - E_{1s} = ${n(E.a, 4)}\\ E_h$ です。`], [`The ratio is $${n(ratio, 2)}$. Filling both orbitals, as two helium atoms would, costs more than it gains: no bond.`, `比は $${n(ratio, 2)}$ です。2 つのヘリウム原子のように両方の軌道を埋めると、得るより失う方が大きく、結合はできません。`]],
          set: { R, orb: 1 },
        };
      }
      const R = r.pick([0.7, 0.8, 1.0, 1.1, 1.8, 2.0, 2.5, 3.0, 4.0, 5.0]), b = lcao(R).b, bound = b < 0;
      return {
        q: [`In the LCAO model, is $\\mathrm{H_2^+}$ in its bonding orbital lower in energy than a hydrogen atom and a distant proton when the protons are $${n(R, 1)}\\,a_0$ apart?`, `LCAO モデルで、陽子が $${n(R, 1)}\\,a_0$ 離れているとき、結合性軌道にある $\\mathrm{H_2^+}$ は、水素原子と遠くの陽子の状態よりエネルギーが低いですか？`],
        a: { type: 'choice', opts: [['Yes, it is bound', 'はい、束縛されています'], ['No, the proton repulsion wins', 'いいえ、陽子の反発が勝ちます']], v: bound ? 0 : 1, fixed: true },
        hint: ['Compute $1/R - (J + K)/(1 + S)$ and look at its sign.', '$1/R - (J + K)/(1 + S)$ を計算し、その符号を見ます。'],
        sol: [[`$E_+ - E_{1s} = ${n(b, 4)}\\ E_h = ${n(b * EH, 2)}$ eV.`, `$E_+ - E_{1s} = ${n(b, 4)}\\ E_h = ${n(b * EH, 2)}$ eV です。`], [bound ? 'It is negative, so the shared electron more than pays for the repulsion of the protons.' : 'It is positive: so close together the repulsion $1/R$ outgrows everything the shared electron can give back.', bound ? '負なので、共有された電子が陽子の反発を十分に埋め合わせています。' : '正です。ここまで近いと、反発 $1/R$ が、共有された電子が取り戻せる分を上回ります。']],
        set: { R, orb: 0 },
      };
    },
  ];

  /* ---------------- mol-morse ---------------- */
  const G = (m, v) => m.we * (v + 0.5) - m.wexe * (v + 0.5) ** 2;
  Q['mol-morse'] = [
    (r) => {
      const m = r.pick(MOLS), form = r.int(0, 1);
      if (form === 0) {
        const De = (m.we * m.we) / (4 * m.wexe);
        return {
          q: [`For $${m.tex}$, $\\omega_e = ${n(m.we, 2)}$ and $\\omega_ex_e = ${n(m.wexe, 3)}$ cm⁻¹. What is the depth $D_e$ of the Morse well that fits them? In cm⁻¹, to the nearest 10.`, `$${m.tex}$ では $\\omega_e = ${n(m.we, 2)}$、$\\omega_ex_e = ${n(m.wexe, 3)}$ cm⁻¹ です。これに合うモースの井戸の深さ $D_e$ はいくらですか。cm⁻¹ で、10 の位まで答えてください。`],
          a: { type: 'num', v: De, tol: 6, unit: ['cm⁻¹', 'cm⁻¹'] },
          hint: ['$D_e = \\omega_e^2/4\\omega_ex_e$.', '$D_e = \\omega_e^2/4\\omega_ex_e$ です。'],
          sol: [[`$D_e = ${n(m.we, 2)}^2/(4 \\times ${n(m.wexe, 3)}) = ${n(De, 0)}$ cm⁻¹.`, `$D_e = ${n(m.we, 2)}^2/(4 \\times ${n(m.wexe, 3)}) = ${n(De, 0)}$ cm⁻¹ です。`], [`That is $${n(De * EVCM, 2)}$ eV, the energy of the bottom of the well below two separated atoms.`, `これは $${n(De * EVCM, 2)}$ eV で、離れた 2 つの原子に対する井戸の底の深さです。`]],
          set: { mol: m.k },
        };
      }
      const f = m.we - 2 * m.wexe;
      return {
        q: [`For $${m.tex}$, $\\omega_e = ${n(m.we, 2)}$ and $\\omega_ex_e = ${n(m.wexe, 3)}$ cm⁻¹. At what wavenumber is the fundamental, $v = 0 \\to 1$? In cm⁻¹, one decimal.`, `$${m.tex}$ では $\\omega_e = ${n(m.we, 2)}$、$\\omega_ex_e = ${n(m.wexe, 3)}$ cm⁻¹ です。基音 $v = 0 \\to 1$ は何 cm⁻¹ にありますか。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: f, tol: 0.06, unit: ['cm⁻¹', 'cm⁻¹'] },
        hint: ['$G(1) - G(0) = \\omega_e - 2\\omega_ex_e$.', '$G(1) - G(0) = \\omega_e - 2\\omega_ex_e$ です。'],
        sol: [[`$${n(m.we, 2)} - 2 \\times ${n(m.wexe, 3)} = ${n(f, 1)}$ cm⁻¹.`, `$${n(m.we, 2)} - 2 \\times ${n(m.wexe, 3)} = ${n(f, 1)}$ cm⁻¹ です。`], [`Slightly below $\\omega_e$: even the first step of the ladder feels the anharmonicity.`, `$\\omega_e$ より少し低くなります。はしごの最初の 1 段でさえ、非調和性の影響を受けています。`]],
        set: { mol: m.k, v: 0 },
      };
    },
    (r) => {
      const m = r.pick(MOLS), form = r.int(0, 2);
      if (form === 0) {
        const nb = Math.floor(m.we / (2 * m.wexe) - 0.5) + 1;
        return {
          q: [`How many bound vibrational levels does the Morse oscillator with $\\omega_e = ${n(m.we, 2)}$ and $\\omega_ex_e = ${n(m.wexe, 3)}$ cm⁻¹ have?`, `$\\omega_e = ${n(m.we, 2)}$、$\\omega_ex_e = ${n(m.wexe, 3)}$ cm⁻¹ のモース振動子には、束縛された振動準位がいくつありますか。`],
          a: { type: 'int', v: nb },
          hint: ['Levels exist while $G(v)$ still rises, that is while $v + \\tfrac12 < \\omega_e/2\\omega_ex_e$.', '準位は $G(v)$ がまだ増えている間、つまり $v + \\tfrac12 < \\omega_e/2\\omega_ex_e$ の間だけ存在します。'],
          sol: [[`$\\omega_e/2\\omega_ex_e = ${n(m.we / (2 * m.wexe), 3)}$, so $v \\le ${nb - 1}$.`, `$\\omega_e/2\\omega_ex_e = ${n(m.we / (2 * m.wexe), 3)}$ なので、$v \\le ${nb - 1}$ です。`], [`Counting $v = 0$, there are $${nb}$ levels; ${nb < 30 ? 'a light, stiff molecule has few' : 'a heavy or soft one has many, closely spaced'}.`, `$v = 0$ を含めて $${nb}$ 個です。${nb < 30 ? '軽くて硬い分子では少なく' : '重いか柔らかい分子では多く、間隔が詰まっています'}。`]],
          set: { mol: m.k, v: Math.min(80, nb - 1) },
        };
      }
      if (form === 1) {
        const o = 2 * m.we - 6 * m.wexe;
        return {
          q: [`With $\\omega_e = ${n(m.we, 2)}$ and $\\omega_ex_e = ${n(m.wexe, 3)}$ cm⁻¹, where is the first overtone $v = 0 \\to 2$? In cm⁻¹, one decimal.`, `$\\omega_e = ${n(m.we, 2)}$、$\\omega_ex_e = ${n(m.wexe, 3)}$ cm⁻¹ のとき、第 1 倍音 $v = 0 \\to 2$ は何 cm⁻¹ にありますか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: o, tol: 0.06, unit: ['cm⁻¹', 'cm⁻¹'] },
          hint: ['$G(2) - G(0)$ with $G(v) = \\omega_e(v + \\tfrac12) - \\omega_ex_e(v + \\tfrac12)^2$.', '$G(v) = \\omega_e(v + \\tfrac12) - \\omega_ex_e(v + \\tfrac12)^2$ を使って $G(2) - G(0)$ を求めます。'],
          sol: [[`$G(2) - G(0) = 2\\omega_e - 6\\omega_ex_e = ${n(2 * m.we, 2)} - ${n(6 * m.wexe, 3)}$.`, `$G(2) - G(0) = 2\\omega_e - 6\\omega_ex_e = ${n(2 * m.we, 2)} - ${n(6 * m.wexe, 3)}$ です。`], [`$${n(o, 1)}$ cm⁻¹, which is $${n(2 * m.wexe, 2)}$ cm⁻¹ short of twice the fundamental.`, `$${n(o, 1)}$ cm⁻¹ で、基音の 2 倍より $${n(2 * m.wexe, 2)}$ cm⁻¹ 低くなります。`]],
          set: { mol: m.k, v: 2 },
        };
      }
      const De = (m.we * m.we) / (4 * m.wexe), D0 = De - G(m, 0);
      return {
        q: [`For the Morse fit to $${m.tex}$ ($\\omega_e = ${n(m.we, 2)}$, $\\omega_ex_e = ${n(m.wexe, 3)}$ cm⁻¹), what is the dissociation energy from the lowest level, $D_0 = D_e - G(0)$? In eV ($1$ cm⁻¹ $= 1.2398 \\times 10^{-4}$ eV), two decimals.`, `$${m.tex}$ に合わせたモース関数（$\\omega_e = ${n(m.we, 2)}$、$\\omega_ex_e = ${n(m.wexe, 3)}$ cm⁻¹）で、最低準位からの解離エネルギー $D_0 = D_e - G(0)$ はいくらですか。eV（$1$ cm⁻¹ $= 1.2398 \\times 10^{-4}$ eV）で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: D0 * EVCM, tol: 0.006, unit: ['eV', 'eV'] },
        hint: ['$G(0) = \\omega_e/2 - \\omega_ex_e/4$ is the zero-point energy.', '$G(0) = \\omega_e/2 - \\omega_ex_e/4$ がゼロ点エネルギーです。'],
        sol: [[`$D_e = ${n(De, 0)}$ cm⁻¹ and $G(0) = ${n(G(m, 0), 1)}$ cm⁻¹.`, `$D_e = ${n(De, 0)}$ cm⁻¹、$G(0) = ${n(G(m, 0), 1)}$ cm⁻¹ です。`], [`$D_0 = ${n(D0, 0)}$ cm⁻¹ $= ${n(D0 * EVCM, 2)}$ eV. The molecule never sits at the bottom of the well, so breaking it takes less than $D_e$.`, `$D_0 = ${n(D0, 0)}$ cm⁻¹ $= ${n(D0 * EVCM, 2)}$ eV です。分子は井戸の底に止まることがないので、壊すのに必要なエネルギーは $D_e$ より小さくなります。`]],
        set: { mol: m.k, v: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const we = r.step(500, 3500, 0.5), wexe = r.step(3, 80, 0.05), f1 = we - 2 * wexe, f2 = 2 * we - 6 * wexe, ask = r.int(0, 1);
        return {
          q: [`A diatomic molecule absorbs at $${n(f1, 2)}$ cm⁻¹ (fundamental) and $${n(f2, 2)}$ cm⁻¹ (first overtone). Assuming a Morse oscillator, what is ${ask ? '$\\omega_ex_e$' : '$\\omega_e$'}? In cm⁻¹, two decimals.`, `ある二原子分子が $${n(f1, 2)}$ cm⁻¹（基音）と $${n(f2, 2)}$ cm⁻¹（第 1 倍音）で吸収します。モース振動子とすると、${ask ? '$\\omega_ex_e$' : '$\\omega_e$'} はいくらですか。cm⁻¹ で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: ask ? wexe : we, tol: 0.006, unit: ['cm⁻¹', 'cm⁻¹'] },
          hint: ['Fundamental $= \\omega_e - 2\\omega_ex_e$, overtone $= 2\\omega_e - 6\\omega_ex_e$; solve the pair.', '基音 $= \\omega_e - 2\\omega_ex_e$、倍音 $= 2\\omega_e - 6\\omega_ex_e$ の連立方程式を解きます。'],
          sol: [[`Twice the fundamental minus the overtone: $2\\omega_ex_e = ${n(2 * f1, 2)} - ${n(f2, 2)} = ${n(2 * wexe, 2)}$, so $\\omega_ex_e = ${n(wexe, 2)}$.`, `基音の 2 倍から倍音を引くと $2\\omega_ex_e = ${n(2 * f1, 2)} - ${n(f2, 2)} = ${n(2 * wexe, 2)}$ なので、$\\omega_ex_e = ${n(wexe, 2)}$ です。`], [`Then $\\omega_e = ${n(f1, 2)} + 2 \\times ${n(wexe, 2)} = ${n(we, 2)}$ cm⁻¹, and the well depth follows as $\\omega_e^2/4\\omega_ex_e = ${n((we * we) / (4 * wexe), 0)}$ cm⁻¹.`, `すると $\\omega_e = ${n(f1, 2)} + 2 \\times ${n(wexe, 2)} = ${n(we, 2)}$ cm⁻¹ で、井戸の深さは $\\omega_e^2/4\\omega_ex_e = ${n((we * we) / (4 * wexe), 0)}$ cm⁻¹ となります。`]],
        };
      }
      const m = r.pick(MOLS);
      return {
        q: [`Write the vibrational term $G(v)$ of $${m.tex}$ in cm⁻¹ as a formula in $v$, using $\\omega_e = ${n(m.we, 2)}$ and $\\omega_ex_e = ${n(m.wexe, 3)}$.`, `$\\omega_e = ${n(m.we, 2)}$、$\\omega_ex_e = ${n(m.wexe, 3)}$ を使って、$${m.tex}$ の振動項 $G(v)$ を cm⁻¹ 単位で $v$ の式として書いてください。`],
        a: { type: 'expr', v: `${m.we}*(v+0.5)-${m.wexe}*(v+0.5)^2`, vars: ['v'], dom: { v: [0, 10] }, lhs: ['$G(v) =$', '$G(v) =$'] },
        hint: ['The harmonic ladder minus a correction that grows as the square of $v + \\tfrac12$.', '調和振動子のはしごから、$v + \\tfrac12$ の 2 乗で増える補正を引きます。'],
        sol: [[`$G(v) = ${n(m.we, 2)}(v + \\tfrac12) - ${n(m.wexe, 3)}(v + \\tfrac12)^2$.`, `$G(v) = ${n(m.we, 2)}(v + \\tfrac12) - ${n(m.wexe, 3)}(v + \\tfrac12)^2$ です。`], [`Its slope $${n(m.we, 2)} - ${n(2 * m.wexe, 3)}(v + \\tfrac12)$ falls to zero at $v + \\tfrac12 = ${n(m.we / (2 * m.wexe), 2)}$, the top of the well.`, `傾き $${n(m.we, 2)} - ${n(2 * m.wexe, 3)}(v + \\tfrac12)$ は $v + \\tfrac12 = ${n(m.we / (2 * m.wexe), 2)}$ で 0 になり、そこが井戸の頂上です。`]],
        set: { mol: m.k, v: 3 },
      };
    },
  ];

  /* ---------------- mol-rovib ---------------- */
  Q['mol-rovib'] = [
    (r) => {
      const m = r.pick(ROT), form = r.int(0, 1);
      if (form === 0) {
        const gap = 2 * (m.B0 + m.B1);
        return {
          q: [`For $${m.tex}$, $B_0 = ${n(m.B0, 4)}$ and $B_1 = ${n(m.B1, 4)}$ cm⁻¹. How wide is the gap between the first R line, R(0), and the first P line, P(1)? In cm⁻¹, two decimals (ignore centrifugal distortion).`, `$${m.tex}$ では $B_0 = ${n(m.B0, 4)}$、$B_1 = ${n(m.B1, 4)}$ cm⁻¹ です。最初の R 線 R(0) と最初の P 線 P(1) の間の隙間はいくらですか。遠心力による歪みは無視して、cm⁻¹ で小数第 2 位まで答えてください。`],
          a: { type: 'num', v: gap, tol: 0.006, unit: ['cm⁻¹', 'cm⁻¹'] },
          hint: ['R(0) $= \\nu_0 + 2B_1$ and P(1) $= \\nu_0 - 2B_0$.', 'R(0) $= \\nu_0 + 2B_1$、P(1) $= \\nu_0 - 2B_0$ です。'],
          sol: [[`The gap is $2B_1 + 2B_0 = ${n(2 * m.B1, 4)} + ${n(2 * m.B0, 4)}$.`, `隙間は $2B_1 + 2B_0 = ${n(2 * m.B1, 4)} + ${n(2 * m.B0, 4)}$ です。`], [`$${n(gap, 2)}$ cm⁻¹, about $4B$: twice the ordinary line spacing, because the line that would sit in the middle, $\\Delta J = 0$, is missing.`, `$${n(gap, 2)}$ cm⁻¹ で、約 $4B$ です。真ん中にくるはずの $\\Delta J = 0$ の線がないので、普通の線の間隔の 2 倍になります。`]],
          set: { mol: m.k },
        };
      }
      const Tk = r.step(50, 1500, 10), jp = Math.sqrt(Tk / (2 * C2 * m.B0)) - 0.5, J = Math.round(jp);
      return {
        q: [`Which rotational level $J$ of $${m.tex}$ ($B = ${n(m.B0, 3)}$ cm⁻¹) is most populated at $${Tk}$ K? Use $J_{\\max} \\approx \\sqrt{kT/2hcB} - \\tfrac12$ with $hc/k = 1.4388$ cm K and round to the nearest integer.`, `$${Tk}$ K で、$${m.tex}$（$B = ${n(m.B0, 3)}$ cm⁻¹）の回転準位のうち最も占有数が多い $J$ はどれですか。$hc/k = 1.4388$ cm K として $J_{\\max} \\approx \\sqrt{kT/2hcB} - \\tfrac12$ を使い、最も近い整数に丸めてください。`],
        a: { type: 'int', v: J },
        hint: ['$kT/hc$ in cm⁻¹ is $T/1.4388$.', 'cm⁻¹ 単位の $kT/hc$ は $T/1.4388$ です。'],
        sol: [[`$kT/hc = ${n(Tk / C2, 1)}$ cm⁻¹, so $\\sqrt{${n(Tk / C2, 1)}/${n(2 * m.B0, 3)}} - 0.5 = ${n(jp, 2)}$.`, `$kT/hc = ${n(Tk / C2, 1)}$ cm⁻¹ なので、$\\sqrt{${n(Tk / C2, 1)}/${n(2 * m.B0, 3)}} - 0.5 = ${n(jp, 2)}$ です。`], [`$J = ${J}$, so the strongest lines are R(${J}) and P(${Math.max(1, J)}) or their neighbors.`, `$J = ${J}$ なので、最も強い線は R(${J}) と P(${Math.max(1, J)}) かその隣になります。`]],
        set: { mol: m.k, T: Tk },
      };
    },
    (r) => {
      const m = r.pick(ROT), form = r.int(0, 2);
      if (form === 0) {
        const br = r.pick(['R', 'P']), J = br === 'R' ? r.int(0, 12) : r.int(1, 12), nu = br === 'R' ? m.nu0 + m.B1 * (J + 1) * (J + 2) - m.B0 * J * (J + 1) : m.nu0 + m.B1 * (J - 1) * J - m.B0 * J * (J + 1);
        return {
          q: [`For $${m.tex}$, $\\nu_0 = ${n(m.nu0, 2)}$, $B_0 = ${n(m.B0, 4)}$ and $B_1 = ${n(m.B1, 4)}$ cm⁻¹. Where is the line ${br}(${J})? Treat each level as a rigid rotor, $F_v(J) = B_vJ(J + 1)$. In cm⁻¹, two decimals.`, `$${m.tex}$ では $\\nu_0 = ${n(m.nu0, 2)}$、$B_0 = ${n(m.B0, 4)}$、$B_1 = ${n(m.B1, 4)}$ cm⁻¹ です。線 ${br}(${J}) はどこにありますか。各準位を剛体回転子 $F_v(J) = B_vJ(J + 1)$ として、cm⁻¹ で小数第 2 位まで答えてください。`],
          a: { type: 'num', v: nu, tol: 0.006, unit: ['cm⁻¹', 'cm⁻¹'] },
          hint: [br === 'R' ? 'R($J$) goes from $J$ in $v = 0$ to $J + 1$ in $v = 1$.' : 'P($J$) goes from $J$ in $v = 0$ to $J - 1$ in $v = 1$.', br === 'R' ? 'R($J$) は $v = 0$ の $J$ から $v = 1$ の $J + 1$ への遷移です。' : 'P($J$) は $v = 0$ の $J$ から $v = 1$ の $J - 1$ への遷移です。'],
          sol: [[`Upper term $${n(m.B1, 4)} \\times ${br === 'R' ? (J + 1) * (J + 2) : (J - 1) * J} = ${n(m.B1 * (br === 'R' ? (J + 1) * (J + 2) : (J - 1) * J), 3)}$; lower term $${n(m.B0, 4)} \\times ${J * (J + 1)} = ${n(m.B0 * J * (J + 1), 3)}$.`, `上の項は $${n(m.B1, 4)} \\times ${br === 'R' ? (J + 1) * (J + 2) : (J - 1) * J} = ${n(m.B1 * (br === 'R' ? (J + 1) * (J + 2) : (J - 1) * J), 3)}$、下の項は $${n(m.B0, 4)} \\times ${J * (J + 1)} = ${n(m.B0 * J * (J + 1), 3)}$ です。`], [`$\\tilde\\nu = ${n(m.nu0, 2)} + ${n(m.B1 * (br === 'R' ? (J + 1) * (J + 2) : (J - 1) * J), 3)} - ${n(m.B0 * J * (J + 1), 3)} = ${n(nu, 2)}$ cm⁻¹, ${br === 'R' ? 'above' : 'below'} the band origin.`, `$\\tilde\\nu = ${n(m.nu0, 2)} + ${n(m.B1 * (br === 'R' ? (J + 1) * (J + 2) : (J - 1) * J), 3)} - ${n(m.B0 * J * (J + 1), 3)} = ${n(nu, 2)}$ cm⁻¹ で、バンド原点より${br === 'R' ? '上' : '下'}にあります。`]],
          set: { mol: m.k },
        };
      }
      if (form === 1) {
        const B = r.pick([m.B0, m.B1]), rr = Math.sqrt(H / (8 * Math.PI * Math.PI * CL * m.mu * AMU * B)) * 1e10;
        return {
          q: [`The rotational constant of $${m.tex}$ in one vibrational level is $B = ${n(B, 4)}$ cm⁻¹, and its reduced mass is $${n(m.mu, 4)}$ u. What is the bond length? Use $B = h/8\\pi^2c\\mu r^2$. In Å, four decimals.`, `ある振動準位での $${m.tex}$ の回転定数は $B = ${n(B, 4)}$ cm⁻¹、換算質量は $${n(m.mu, 4)}$ u です。$B = h/8\\pi^2c\\mu r^2$ を使うと、結合距離はいくらですか。Å で、小数第 4 位まで答えてください。`],
          a: { type: 'num', v: rr, tol: 0.0002, unit: ['Å', 'Å'] },
          hint: ['Work in SI units with $c$ in cm/s so that $B$ stays in cm⁻¹.', '$B$ を cm⁻¹ のまま使えるように、$c$ を cm/s にして SI 単位で計算します。'],
          sol: [[`$\\mu = ${n(m.mu, 4)} \\times 1.6605 \\times 10^{-27} = ${sig(m.mu * AMU, 4)}$ kg.`, `$\\mu = ${n(m.mu, 4)} \\times 1.6605 \\times 10^{-27} = ${sig(m.mu * AMU, 4)}$ kg です。`], [`$r^2 = h/(8\\pi^2c\\mu B) = ${sig((rr * 1e-10) ** 2, 4)}$ m², so $r = ${n(rr, 4)}$ Å.`, `$r^2 = h/(8\\pi^2c\\mu B) = ${sig((rr * 1e-10) ** 2, 4)}$ m² なので、$r = ${n(rr, 4)}$ Å です。`]],
          set: { mol: m.k },
        };
      }
      const Tk = r.step(100, 1000, 50), J = r.int(1, m.k ? 15 : 7), ratio = (2 * J + 1) * Math.exp((-C2 * m.B0 * J * (J + 1)) / Tk);
      return {
        q: [`In $${m.tex}$ gas at $${Tk}$ K ($B = ${n(m.B0, 4)}$ cm⁻¹), how many molecules are in rotational level $J = ${J}$ for each one in $J = 0$? Include the degeneracy. Three significant figures.`, `$${Tk}$ K の $${m.tex}$ の気体（$B = ${n(m.B0, 4)}$ cm⁻¹）で、$J = 0$ の分子 1 個あたり、回転準位 $J = ${J}$ にある分子はいくつですか。縮退度を含めて、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: ratio, rel: 0.004 },
        hint: ['$N_J/N_0 = (2J + 1)\\exp(-hcBJ(J + 1)/kT)$ with $hc/k = 1.4388$ cm K.', '$hc/k = 1.4388$ cm K として $N_J/N_0 = (2J + 1)\\exp(-hcBJ(J + 1)/kT)$ です。'],
        sol: [[`$hcBJ(J + 1)/kT = 1.4388 \\times ${n(m.B0, 4)} \\times ${J * (J + 1)}/${Tk} = ${n((C2 * m.B0 * J * (J + 1)) / Tk, 4)}$.`, `$hcBJ(J + 1)/kT = 1.4388 \\times ${n(m.B0, 4)} \\times ${J * (J + 1)}/${Tk} = ${n((C2 * m.B0 * J * (J + 1)) / Tk, 4)}$ です。`], [`$N_J/N_0 = ${2 * J + 1} \\times e^{-${n((C2 * m.B0 * J * (J + 1)) / Tk, 4)}} = ${sig(ratio, 3)}$: ${ratio > 1 ? 'the degeneracy outweighs the Boltzmann factor' : 'the Boltzmann factor wins'}.`, `$N_J/N_0 = ${2 * J + 1} \\times e^{-${n((C2 * m.B0 * J * (J + 1)) / Tk, 4)}} = ${sig(ratio, 3)}$ で、${ratio > 1 ? '縮退度がボルツマン因子に勝っています' : 'ボルツマン因子が勝っています'}。`]],
        set: { mol: m.k, T: Tk },
      };
    },
    (r) => {
      const m = r.pick(ROT), form = r.int(0, 2);
      if (form === 0) {
        const J = r.int(2, 9), d = 4 * m.B0 * (J + 0.5);
        const Rl = m.nu0 + m.B1 * J * (J + 1) - m.B0 * (J - 1) * J, Pl = Rl - d;
        return {
          q: [`In the $${m.tex}$ band the lines R(${J - 1}) and P(${J + 1}) are at $${n(Rl, 3)}$ and $${n(Pl, 3)}$ cm⁻¹. Both end on the same upper level. Find $B_0$, treating the molecule as a rigid rotor. In cm⁻¹, four decimals.`, `$${m.tex}$ のバンドで、R(${J - 1}) と P(${J + 1}) の線は $${n(Rl, 3)}$ と $${n(Pl, 3)}$ cm⁻¹ にあります。どちらも同じ上の準位で終わります。剛体回転子として $B_0$ を求め、cm⁻¹ で小数第 4 位まで答えてください。`],
          a: { type: 'num', v: m.B0, tol: 0.0003, unit: ['cm⁻¹', 'cm⁻¹'] },
          hint: [`The difference is $F_0(${J + 1}) - F_0(${J - 1}) = 4B_0(J + \\tfrac12)$ with $J = ${J}$.`, `差は $F_0(${J + 1}) - F_0(${J - 1}) = 4B_0(J + \\tfrac12)$ で、$J = ${J}$ です。`],
          sol: [[`$${n(Rl, 3)} - ${n(Pl, 3)} = ${n(d, 3)}$ cm⁻¹ is the spacing of two lower levels, ${J - 1} and ${J + 1}.`, `$${n(Rl, 3)} - ${n(Pl, 3)} = ${n(d, 3)}$ cm⁻¹ は、下の 2 つの準位 ${J - 1} と ${J + 1} の間隔です。`], [`$B_0 = ${n(d, 3)}/(4 \\times ${n(J + 0.5, 1)}) = ${n(m.B0, 4)}$ cm⁻¹. This combination difference removes the upper state entirely, which is how spectroscopists separate $B_0$ from $B_1$.`, `$B_0 = ${n(d, 3)}/(4 \\times ${n(J + 0.5, 1)}) = ${n(m.B0, 4)}$ cm⁻¹ です。この組み合わせ差は上の状態を完全に消すので、分光学者はこうして $B_0$ と $B_1$ を分けます。`]],
          set: { mol: m.k },
        };
      }
      if (form === 1) {
        const J = r.int(2, m.k ? 14 : 6), Tk = 2 * C2 * m.B0 * (J + 0.5) ** 2;
        return {
          q: [`In a $${m.tex}$ spectrum ($B = ${n(m.B0, 4)}$ cm⁻¹) the most populated level is $J = ${J}$ exactly (taking $J_{\\max} = \\sqrt{kT/2hcB} - \\tfrac12$). What is the temperature? $hc/k = 1.4388$ cm K. In K, to the nearest kelvin.`, `$${m.tex}$ のスペクトル（$B = ${n(m.B0, 4)}$ cm⁻¹）で、最も占有数の多い準位がちょうど $J = ${J}$ です（$J_{\\max} = \\sqrt{kT/2hcB} - \\tfrac12$ とします）。$hc/k = 1.4388$ cm K として、温度は何 K ですか。1 K の位まで答えてください。`],
          a: { type: 'num', v: Tk, tol: 0.6, unit: ['K', 'K'] },
          hint: ['Invert: $T = 2hcB(J + \\tfrac12)^2/k$.', '逆に解くと $T = 2hcB(J + \\tfrac12)^2/k$ です。'],
          sol: [[`$T = 2 \\times 1.4388 \\times ${n(m.B0, 4)} \\times ${n(J + 0.5, 1)}^2$.`, `$T = 2 \\times 1.4388 \\times ${n(m.B0, 4)} \\times ${n(J + 0.5, 1)}^2$ です。`], [`$T = ${n(Tk, 0)}$ K. The envelope of the band is a thermometer that needs no contact with the gas, which is how the temperatures of flames and planetary atmospheres are read.`, `$T = ${n(Tk, 0)}$ K です。バンドの包絡線は気体に触れずに使える温度計で、炎や惑星大気の温度はこうして読み取られます。`]],
          set: { mol: m.k, T: Math.min(1500, Math.max(20, Math.round(Tk / 10) * 10)) },
        };
      }
      const a0 = m.nu0 + 2 * m.B1, a1 = 3 * m.B1 - m.B0, a2 = m.B1 - m.B0;
      return {
        q: [`With rigid-rotor levels and $\\nu_0 = ${n(m.nu0, 2)}$, $B_0 = ${n(m.B0, 4)}$, $B_1 = ${n(m.B1, 4)}$ cm⁻¹ for $${m.tex}$, write the R-branch wavenumber $\\tilde\\nu_R$ as a function of the lower level $J$.`, `$${m.tex}$ について剛体回転子の準位と $\\nu_0 = ${n(m.nu0, 2)}$、$B_0 = ${n(m.B0, 4)}$、$B_1 = ${n(m.B1, 4)}$ cm⁻¹ を使い、R 枝の波数 $\\tilde\\nu_R$ を下の準位 $J$ の関数として書いてください。`],
        a: { type: 'expr', v: `${m.nu0}+${m.B1}*(J+1)*(J+2)-${m.B0}*J*(J+1)`, vars: ['J'], dom: { J: [0, 20] }, lhs: ['$\\tilde\\nu_R =$', '$\\tilde\\nu_R =$'] },
        hint: ['$\\tilde\\nu_R = \\nu_0 + B_1(J + 1)(J + 2) - B_0J(J + 1)$.', '$\\tilde\\nu_R = \\nu_0 + B_1(J + 1)(J + 2) - B_0J(J + 1)$ です。'],
        sol: [[`Expanding: $\\tilde\\nu_R = ${n(a0, 3)} + ${n(a1, 4)}J ${a2 < 0 ? '-' : '+'} ${n(Math.abs(a2), 4)}J^2$.`, `展開すると $\\tilde\\nu_R = ${n(a0, 3)} + ${n(a1, 4)}J ${a2 < 0 ? '-' : '+'} ${n(Math.abs(a2), 4)}J^2$ です。`], [`The negative $J^2$ term, $(B_1 - B_0)J^2$, makes the R lines close up and would eventually turn the branch back on itself at a band head near $J = ${n((3 * m.B1 - m.B0) / (2 * (m.B0 - m.B1)), 0)}$.`, `負の $J^2$ の項 $(B_1 - B_0)J^2$ のために R 線は詰まっていき、やがて $J = ${n((3 * m.B1 - m.B0) / (2 * (m.B0 - m.B1)), 0)}$ 付近のバンドヘッドで枝が折り返します。`]],
        set: { mol: m.k },
      };
    },
  ];
})();
