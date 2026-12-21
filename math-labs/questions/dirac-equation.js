'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const ME = 0.51099895, ALPHA = 7.2973525643e-3, RY = 13.605693;
  const PART = [['an electron', '電子', 0.51099895], ['a muon', 'ミュー粒子', 105.6584], ['a proton', '陽子', 938.2721], ['a pion', 'π 中間子', 139.5704]];
  const LET = ['s', 'p', 'd', 'f'], JT = (j) => `${2 * j}/2`;

  /* ---------------- dirac-mass-shell ---------------- */
  Q['dirac-mass-shell'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const pc = r.pick([0.3, 0.5, 0.8, 1, 1.2, 1.5, 2, 2.4]), E = Math.sqrt(pc * pc + ME * ME);
        return {
          q: [`An electron ($mc^2 = 0.511$ MeV) has momentum $pc = ${pc}$ MeV. What is its energy on the positive sheet, in MeV to three decimals?`, `電子（$mc^2 = 0.511$ MeV）の運動量が $pc = ${pc}$ MeV です。正の葉の上でのエネルギーは何 MeV ですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: E, tol: 0.0012, unit: ['MeV', 'MeV'] },
          hint: ['$E = \\sqrt{p^2c^2 + m^2c^4}$.', '$E = \\sqrt{p^2c^2 + m^2c^4}$ です。'],
          sol: [[`$E = \\sqrt{${pc}^2 + 0.511^2} = \\sqrt{${n(pc * pc + ME * ME, 4)}}$.`, `$E = \\sqrt{${pc}^2 + 0.511^2} = \\sqrt{${n(pc * pc + ME * ME, 4)}}$ です。`], [`$E = ${n(E, 3)}$ MeV; the plane wave with $E = -${n(E, 3)}$ MeV solves the Klein–Gordon equation just as well.`, `$E = ${n(E, 3)}$ MeV です。$E = -${n(E, 3)}$ MeV の平面波もクライン＝ゴルドン方程式を同じように満たします。`]],
          set: { px: pc, py: 0, sgn: 0, eta: 0 },
        };
      }
      if (form === 1) {
        const [en, ja, m] = r.pick(PART);
        return {
          q: [`How wide is the gap between the positive and negative energy sheets for ${en} ($mc^2 = ${m}$ MeV)?`, `${ja}（$mc^2 = ${m}$ MeV）では、正と負のエネルギーの葉の間の隙間はどれだけですか。`],
          a: { type: 'num', v: 2 * m, rel: 1e-4, unit: ['MeV', 'MeV'] },
          hint: ['At $p = 0$ the sheets sit at $E = \\pm mc^2$.', '$p = 0$ で 2 枚の葉は $E = \\pm mc^2$ にあります。'],
          sol: [[`From $-mc^2$ to $+mc^2$ is $2mc^2 = 2\\times${m}$.`, `$-mc^2$ から $+mc^2$ までは $2mc^2 = 2\\times${m}$ です。`], [`$${n(2 * m, 4)}$ MeV: the minimum energy needed to make a particle and its antiparticle.`, `$${n(2 * m, 4)}$ MeV です。粒子と反粒子を 1 組つくるのに必要な最小のエネルギーです。`]],
        };
      }
      const E = r.pick([-0.7, -1.2, -2, -0.6, 1.4, 0.9, 2.2]);
      return {
        q: [`A Klein–Gordon plane wave has $E = ${E}$ MeV and $mc^2 = 0.511$ MeV. What is the sign of its conserved density $\\rho = (E/mc^2)|\\phi|^2$?`, `クライン＝ゴルドン方程式の平面波が $E = ${E}$ MeV、$mc^2 = 0.511$ MeV です。保存される密度 $\\rho = (E/mc^2)|\\phi|^2$ の符号はどちらですか。`],
        a: { type: 'choice', opts: [['Positive', '正'], ['Negative', '負'], ['Zero', '0']], v: E > 0 ? 0 : 1, fixed: true },
        hint: ['$|\\phi|^2 > 0$, so the sign is that of $E$.', '$|\\phi|^2 > 0$ なので、符号は $E$ の符号です。'],
        sol: [[`$E/mc^2 = ${n(E / ME, 3)}$.`, `$E/mc^2 = ${n(E / ME, 3)}$ です。`], [E > 0 ? 'Positive: on the upper sheet the density looks like a probability.' : 'Negative: on the lower sheet the density cannot be a probability, which is the defect Dirac set out to cure.', E > 0 ? '正です。上の葉では密度は確率のように見えます。' : '負です。下の葉では密度は確率になりえず、これがディラックが直そうとした欠陥です。']],
        set: { sgn: E > 0 ? 0 : 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const pc = r.pick([0.2, 0.5, 1, 1.5, 2, 2.5]), E = Math.sqrt(pc * pc + ME * ME), vg = pc / E;
        return {
          q: [`An electron has $pc = ${pc}$ MeV. What is its speed $v/c = pc^2/Ec$? Four decimals.`, `電子の運動量が $pc = ${pc}$ MeV です。速さ $v/c = pc^2/Ec$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: vg, tol: 6e-5 },
          hint: ['The group velocity is the slope $dE/dp$ of the mass shell.', '群速度は質量殻の傾き $dE/dp$ です。'],
          sol: [[`$E = \\sqrt{${pc}^2 + 0.511^2} = ${n(E, 4)}$ MeV.`, `$E = \\sqrt{${pc}^2 + 0.511^2} = ${n(E, 4)}$ MeV です。`], [`$v/c = ${pc}/${n(E, 4)} = ${n(vg, 4)}$, below 1 however large $p$ is; the phase velocity $${n(1 / vg, 4)}c$ is its reciprocal.`, `$v/c = ${pc}/${n(E, 4)} = ${n(vg, 4)}$ で、$p$ がどれほど大きくても 1 より小さくなります。位相速度 $${n(1 / vg, 4)}c$ はその逆数です。`]],
          set: { px: pc, py: 0, sgn: 0, eta: 0 },
        };
      }
      if (form === 1) {
        const px = r.pick([0, 0.5, 1, -0.8]), eta = r.pick([0.5, 1, -0.6, 1.5, -1.2]), E = Math.sqrt(px * px + ME * ME), Eb = E * Math.cosh(eta) - px * Math.sinh(eta), pb = px * Math.cosh(eta) - E * Math.sinh(eta);
        return {
          q: [`An electron with $p_xc = ${px}$ MeV, $p_y = 0$, is boosted along $x$ with rapidity $\\eta = ${eta}$. What are $E'$ and $p_x'c$, in MeV to three decimals?`, `$p_xc = ${px}$ MeV、$p_y = 0$ の電子を、$x$ 方向にラピディティ $\\eta = ${eta}$ でブーストします。$E'$ と $p_x'c$ は何 MeV ですか。小数第 3 位まで答えてください。`],
          a: { type: 'tuple', v: [Eb, pb], labels: ["$E'$", "$p_x'c$"], tol: 0.0012 },
          hint: ['$E\' = E\\cosh\\eta - p_xc\\sinh\\eta$ and $p_x\'c = p_xc\\cosh\\eta - E\\sinh\\eta$.', '$E\' = E\\cosh\\eta - p_xc\\sinh\\eta$、$p_x\'c = p_xc\\cosh\\eta - E\\sinh\\eta$ です。'],
          sol: [[`$E = ${n(E, 4)}$ MeV, $\\cosh\\eta = ${n(Math.cosh(eta), 4)}$, $\\sinh\\eta = ${n(Math.sinh(eta), 4)}$.`, `$E = ${n(E, 4)}$ MeV、$\\cosh\\eta = ${n(Math.cosh(eta), 4)}$、$\\sinh\\eta = ${n(Math.sinh(eta), 4)}$ です。`], [`$E' = ${n(Eb, 3)}$ MeV and $p_x'c = ${n(pb, 3)}$ MeV; check: $E'^2 - p_x'^2c^2 = ${n(Eb * Eb - pb * pb, 4)} = 0.511^2$.`, `$E' = ${n(Eb, 3)}$ MeV、$p_x'c = ${n(pb, 3)}$ MeV です。確認すると $E'^2 - p_x'^2c^2 = ${n(Eb * Eb - pb * pb, 4)} = 0.511^2$ です。`]],
          set: { px, py: 0, eta, sgn: 0 },
        };
      }
      const pc = r.pick([0.4, 0.6, 0.8, 1, 1.3, 1.6]), E = Math.sqrt(pc * pc + ME * ME), eta = Math.atanh(pc / E);
      return {
        q: [`What rapidity $\\eta$ along its momentum brings an electron with $pc = ${pc}$ MeV to rest? Three decimals.`, `運動量の方向へどれだけのラピディティ $\\eta$ でブーストすると、$pc = ${pc}$ MeV の電子が静止しますか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: eta, tol: 0.0012 },
        hint: ['Set $p_x\' = 0$: $\\tanh\\eta = pc/E$.', '$p_x\' = 0$ とおくと $\\tanh\\eta = pc/E$ です。'],
        sol: [[`$E = ${n(E, 4)}$ MeV, so $\\tanh\\eta = ${n(pc / E, 4)}$.`, `$E = ${n(E, 4)}$ MeV なので $\\tanh\\eta = ${n(pc / E, 4)}$ です。`], [`$\\eta = ${n(eta, 3)}$, and then $E' = E/\\cosh\\eta = 0.511$ MeV: the rest frame is the bottom of the sheet.`, `$\\eta = ${n(eta, 3)}$ で、そのとき $E' = E/\\cosh\\eta = 0.511$ MeV です。静止系は葉の一番下にあたります。`]],
        set: { px: pc, py: 0, eta: Math.min(2, Math.round(eta * 20) / 20), sgn: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['For a free relativistic particle, write the phase velocity $v_p$ in units of $c$ as a function of the group velocity $v$ (also in units of $c$).', '自由な相対論的粒子について、位相速度 $v_p$（$c$ 単位）を群速度 $v$（$c$ 単位）の関数として書いてください。'],
        a: { type: 'expr', v: '1/v', vars: ['v'], dom: { v: [0.1, 0.95] }, lhs: ['$v_p =$', '$v_p =$'] },
        hint: ['$v = pc^2/E$ and $v_p = E/p$.', '$v = pc^2/E$、$v_p = E/p$ です。'],
        sol: [['Their product is $(pc^2/E)(E/p) = c^2$.', '積は $(pc^2/E)(E/p) = c^2$ です。'], ['So $v_p = c^2/v$, or $1/v$ in units of $c$: the slower the particle, the faster its phase moves, and no signal travels at $v_p$.', 'したがって $v_p = c^2/v$、$c$ 単位で $1/v$ です。粒子が遅いほど位相は速く動き、$v_p$ で伝わる信号はありません。']],
      };
      if (form === 1) return {
        q: ['A particle of rest energy $m$ (in MeV) is at rest. Write its energy $E\'$ after a boost of rapidity $h$, as a function of $m$ and $h$.', '静止エネルギー $m$（MeV）の粒子が静止しています。ラピディティ $h$ のブーストの後のエネルギー $E\'$ を、$m$ と $h$ の関数として書いてください。'],
        a: { type: 'expr', v: 'm*cosh(h)', vars: ['m', 'h'], dom: { m: [0.3, 2], h: [-1.5, 1.5] }, lhs: ["$E' =$", "$E' =$"] },
        hint: ['Start from $E = m$, $p = 0$ in $E\' = E\\cosh h - pc\\sinh h$.', '$E\' = E\\cosh h - pc\\sinh h$ に $E = m$、$p = 0$ を入れます。'],
        sol: [['$E\' = m\\cosh h$ and $p\'c = -m\\sinh h$.', '$E\' = m\\cosh h$、$p\'c = -m\\sinh h$ です。'], ['As $h$ runs over the reals, $(p\'c, E\')$ traces the whole hyperbola $E^2 - p^2c^2 = m^2$ on the upper sheet and never reaches the lower one.', '$h$ が実数全体を動くと $(p\'c, E\')$ は上の葉の双曲線 $E^2 - p^2c^2 = m^2$ 全体をたどり、下の葉には決して届きません。']],
        set: { px: 0, py: 0, eta: 1, sgn: 0 },
      };
      const [en, ja, m] = r.pick(PART), free = r.chance(0.5), E = free ? 4 * m : 2 * m;
      return {
        q: [free ? 'What is the least photon energy that can create an electron and a positron by striking a free electron at rest ($mc^2 = 0.511$ MeV)?' : `On a heavy nucleus, which absorbs momentum but no energy, what is the least photon energy that can create ${en} and its antiparticle ($mc^2 = ${m}$ MeV)?`, free ? `静止した自由電子に光子が当たって電子・陽電子対をつくるとき、光子の最小エネルギーはいくらですか（電子の $mc^2 = 0.511$ MeV）。` : `運動量は受け取るがエネルギーは受け取らない重い原子核の上で、${ja}とその反粒子（$mc^2 = ${m}$ MeV）を 1 組つくる光子の最小エネルギーはいくらですか。`],
        a: { type: 'num', v: free ? 4 * ME : E, rel: 1e-3, unit: ['MeV', 'MeV'] },
        hint: [free ? 'Use the invariant $s = (E_\\gamma + mc^2)^2 - E_\\gamma^2$, which must reach $(3mc^2)^2$.' : 'The gap between the sheets must be crossed: $2mc^2$.', free ? '不変量 $s = (E_\\gamma + mc^2)^2 - E_\\gamma^2$ が $(3mc^2)^2$ に達する必要があります。' : '葉の間の隙間 $2mc^2$ を越える必要があります。'],
        sol: free ? [['Three electrons at rest in the center-of-momentum frame need $s = 9m^2c^4$, and $s = m^2c^4 + 2E_\\gamma mc^2$.', '運動量中心系で 3 つの電子が静止するには $s = 9m^2c^4$ が必要で、$s = m^2c^4 + 2E_\\gamma mc^2$ です。'], [`$E_\\gamma = 4mc^2 = ${n(4 * ME, 3)}$ MeV: twice the gap, because momentum must also be conserved by light particles.`, `$E_\\gamma = 4mc^2 = ${n(4 * ME, 3)}$ MeV です。運動量も軽い粒子だけで保存しなければならないので、隙間の 2 倍になります。`]]
          : [[`The photon must lift a negative-energy state across the gap $2mc^2$.`, `光子は負のエネルギーの状態を隙間 $2mc^2$ を越えて持ち上げなければなりません。`], [`$E_\\gamma = 2\\times${m} = ${n(E, 4)}$ MeV.`, `$E_\\gamma = 2\\times${m} = ${n(E, 4)}$ MeV です。`]],
      };
    },
  ];

  /* ---------------- dirac-clifford ---------------- */
  const ETA = [1, -1, -1, -1];
  const sTex = (th) => {
    const c = Math.cos((th * Math.PI) / 360), s = Math.sin((th * Math.PI) / 360), f = (x) => (Math.abs(Math.abs(x) - 1) < 1e-9 ? '' : Math.abs(x) > 1e-9 ? '\\tfrac{1}{\\sqrt2}' : '0');
    const parts = [];
    if (Math.abs(c) > 1e-9) parts.push(`${c < 0 ? '-' : ''}${f(c)}I`);
    if (Math.abs(s) > 1e-9) parts.push(`${s > 0 ? '-' : '+'}${f(s)}i\\Sigma_3`);
    return parts.join(' ').replace(/^\+/, '');
  };
  Q['dirac-clifford'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const mu = r.int(0, 3), rep = r.int(0, 1);
        return {
          q: [`In the ${rep ? 'Weyl' : 'Dirac'} representation, $(\\gamma^{${mu}})^2 = cI$. What is $c$?`, `${rep ? 'ワイル' : 'ディラック'}表示で $(\\gamma^{${mu}})^2 = cI$ です。$c$ はいくつですか。`],
          a: { type: 'int', v: ETA[mu] },
          hint: ['Set $\\mu = \\nu$ in $\\{\\gamma^\\mu, \\gamma^\\nu\\} = 2\\eta^{\\mu\\nu}I$.', '$\\{\\gamma^\\mu, \\gamma^\\nu\\} = 2\\eta^{\\mu\\nu}I$ で $\\mu = \\nu$ とします。'],
          sol: [[`$2(\\gamma^{${mu}})^2 = 2\\eta^{${mu}${mu}}I$ with $\\eta^{${mu}${mu}} = ${ETA[mu]}$.`, `$2(\\gamma^{${mu}})^2 = 2\\eta^{${mu}${mu}}I$ で、$\\eta^{${mu}${mu}} = ${ETA[mu]}$ です。`], [`$c = ${ETA[mu]}$, in every representation: ${mu === 0 ? 'the time direction squares to $+1$' : 'space directions square to $-1$'}.`, `$c = ${ETA[mu]}$ で、どの表示でも同じです。${mu === 0 ? '時間の方向は 2 乗すると $+1$ です' : '空間の方向は 2 乗すると $-1$ です'}。`]],
          set: { mu, nu: mu, rep },
        };
      }
      const th = r.pick([60, 90, 120, 180, 240, 300, 360, 450, 540, 720]), v = Math.cos((th * Math.PI) / 360);
      return {
        q: [`A rotation by $\\theta = ${th}^\\circ$ about $z$ multiplies a spin-up component of $\\psi$ by $e^{-i\\theta/2}$. What is the real part of that factor? Three decimals.`, `$z$ 軸のまわりの $\\theta = ${th}^\\circ$ の回転は、$\\psi$ のスピン上向きの成分に $e^{-i\\theta/2}$ を掛けます。その因子の実部はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0012 },
        hint: ['The real part is $\\cos(\\theta/2)$.', '実部は $\\cos(\\theta/2)$ です。'],
        sol: [[`$\\theta/2 = ${th / 2}^\\circ$.`, `$\\theta/2 = ${th / 2}^\\circ$ です。`], [`$\\cos ${th / 2}^\\circ = ${n(v, 3)}$${th === 360 ? ': a full turn gives $-1$' : ''}.`, `$\\cos ${th / 2}^\\circ = ${n(v, 3)}$ です${th === 360 ? '。1 回転で $-1$ になります' : ''}。`]],
        set: { th },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const mu = r.int(0, 3), nu = r.int(0, 3), v = mu === nu ? 2 * ETA[mu] : 0, rep = r.int(0, 1);
        return {
          q: [`In the ${rep ? 'Weyl' : 'Dirac'} representation, the anticommutator $\\{\\gamma^{${mu}}, \\gamma^{${nu}}\\}$ equals $cI$. What is $c$?`, `${rep ? 'ワイル' : 'ディラック'}表示で、反交換子 $\\{\\gamma^{${mu}}, \\gamma^{${nu}}\\}$ は $cI$ に等しくなります。$c$ はいくつですか。`],
          a: { type: 'int', v },
          hint: ['$\\{\\gamma^\\mu, \\gamma^\\nu\\} = 2\\eta^{\\mu\\nu}I$ with $\\eta = \\operatorname{diag}(1,-1,-1,-1)$.', '$\\eta = \\operatorname{diag}(1,-1,-1,-1)$ として $\\{\\gamma^\\mu, \\gamma^\\nu\\} = 2\\eta^{\\mu\\nu}I$ です。'],
          sol: [[`$\\eta^{${mu}${nu}} = ${mu === nu ? ETA[mu] : 0}$.`, `$\\eta^{${mu}${nu}} = ${mu === nu ? ETA[mu] : 0}$ です。`], [`$c = ${v}$${mu === nu ? '' : ': different $\\gamma$ matrices anticommute'}.`, `$c = ${v}$ です${mu === nu ? '' : '。異なる $\\gamma$ 行列は反可換です'}。`]],
          set: { mu, nu, rep },
        };
      }
      const th = r.pick([90, 180, 270, 360, 450, 540, 630, 720]), k = th / 90;
      const opt = (th % 720 === 0) ? 0 : (th % 360 === 0) ? 1 : 2;
      return {
        q: [`What is the spinor rotation $S(\\theta) = \\cos\\tfrac\\theta2 I - i\\sin\\tfrac\\theta2\\Sigma_3$ at $\\theta = ${th}^\\circ$?`, `$\\theta = ${th}^\\circ$ でのスピノルの回転 $S(\\theta) = \\cos\\tfrac\\theta2 I - i\\sin\\tfrac\\theta2\\Sigma_3$ は何ですか。`],
        a: { type: 'choice', opts: [['$I$', '$I$'], ['$-I$', '$-I$'], ['A multiple of $\\Sigma_3$ or a mix', '$\\Sigma_3$ の倍数または混合']], v: opt, fixed: true },
        hint: ['Look at $\\cos(\\theta/2)$ and $\\sin(\\theta/2)$.', '$\\cos(\\theta/2)$ と $\\sin(\\theta/2)$ を見ます。'],
        sol: [[`$\\theta/2 = ${th / 2}^\\circ$: $\\cos = ${n(Math.cos((th * Math.PI) / 360), 3)}$, $\\sin = ${n(Math.sin((th * Math.PI) / 360), 3)}$.`, `$\\theta/2 = ${th / 2}^\\circ$ で、$\\cos = ${n(Math.cos((th * Math.PI) / 360), 3)}$、$\\sin = ${n(Math.sin((th * Math.PI) / 360), 3)}$ です。`], [opt === 0 ? 'So $S = I$: a spinor needs $4\\pi$ to return.' : opt === 1 ? 'So $S = -I$: one full turn reverses the sign of every spinor.' : `So $S = ${sTex(th)}$, neither $I$ nor $-I$.`, opt === 0 ? 'したがって $S = I$ です。スピノルが戻るには $4\\pi$ が必要です。' : opt === 1 ? 'したがって $S = -I$ です。1 回転ですべてのスピノルの符号が反転します。' : `したがって $S = ${sTex(th)}$ で、$I$ でも $-I$ でもありません。`]],
        set: { th },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mu = r.int(0, 3), nu = r.int(0, 3), v = mu === nu ? 4 * ETA[mu] : 0;
        return {
          q: [`Using only the Clifford algebra and $\\operatorname{tr}I = 4$, find $\\operatorname{tr}(\\gamma^{${mu}}\\gamma^{${nu}})$.`, `クリフォード代数と $\\operatorname{tr}I = 4$ だけを使って、$\\operatorname{tr}(\\gamma^{${mu}}\\gamma^{${nu}})$ を求めてください。`],
          a: { type: 'int', v },
          hint: ['The trace is cyclic, so $\\operatorname{tr}(\\gamma^\\mu\\gamma^\\nu) = \\tfrac12\\operatorname{tr}\\{\\gamma^\\mu, \\gamma^\\nu\\}$.', 'トレースは巡回的なので $\\operatorname{tr}(\\gamma^\\mu\\gamma^\\nu) = \\tfrac12\\operatorname{tr}\\{\\gamma^\\mu, \\gamma^\\nu\\}$ です。'],
          sol: [[`$\\tfrac12\\operatorname{tr}(2\\eta^{${mu}${nu}}I) = 4\\eta^{${mu}${nu}}$.`, `$\\tfrac12\\operatorname{tr}(2\\eta^{${mu}${nu}}I) = 4\\eta^{${mu}${nu}}$ です。`], [`$${v}$: traces like this are how cross sections are computed in quantum electrodynamics, without ever writing the matrices.`, `$${v}$ です。量子電磁力学ではこのようなトレースで、行列を書き下すことなく断面積を計算します。`]],
          set: { mu, nu },
        };
      }
      if (form === 1) {
        const d = r.pick([2, 3, 4, 5, 6]);
        return {
          q: [`The Clifford algebra of $${d}$ mutually anticommuting generators with nonzero squares is spanned by all their products. What is its dimension as a vector space?`, `2 乗が 0 でない、互いに反可換な $${d}$ 個の生成元のクリフォード代数は、それらのすべての積で張られます。ベクトル空間としての次元はいくつですか。`],
          a: { type: 'int', v: 2 ** d },
          hint: ['A product is fixed by which generators appear, each at most once.', '積は、どの生成元が現れるかで決まり、各生成元は高々 1 回現れます。'],
          sol: [[`Each of the $${d}$ generators is in or out of a product, in a fixed order up to sign.`, `$${d}$ 個の生成元はそれぞれ積に入るか入らないかで、順序は符号を除いて決まっています。`], [`$2^{${d}} = ${2 ** d}$${d === 4 ? ': for the Dirac matrices that is the 16 matrices $I, \\gamma^\\mu, \\gamma^\\mu\\gamma^\\nu, \\gamma^\\mu\\gamma^5, \\gamma^5$, a basis of all $4\\times4$ matrices' : ''}.`, `$2^{${d}} = ${2 ** d}$ です${d === 4 ? '。ディラック行列では $I, \\gamma^\\mu, \\gamma^\\mu\\gamma^\\nu, \\gamma^\\mu\\gamma^5, \\gamma^5$ の 16 個で、すべての $4\\times4$ 行列の基底になります' : ''}。`]],
        };
      }
      return {
        q: ['Write the real part of the factor $e^{-i\\theta/2}$ that a rotation by $t = \\theta$ applies to a spin-up component, as a function of $t$.', '角 $t = \\theta$ の回転がスピン上向きの成分に掛ける因子 $e^{-i\\theta/2}$ の実部を、$t$ の関数として書いてください。'],
        a: { type: 'expr', v: 'cos(t/2)', vars: ['t'], dom: { t: [0, 12] }, lhs: ['$\\mathrm{Re} =$', '$\\mathrm{Re} =$'] },
        hint: ['$e^{-i\\theta/2} = \\cos(\\theta/2) - i\\sin(\\theta/2)$.', '$e^{-i\\theta/2} = \\cos(\\theta/2) - i\\sin(\\theta/2)$ です。'],
        sol: [['The real part is $\\cos(t/2)$, which has period $4\\pi$.', '実部は $\\cos(t/2)$ で、周期は $4\\pi$ です。'], ['A vector component $\\cos t$ has period $2\\pi$; the doubled period is the mark of spin one half.', 'ベクトルの成分 $\\cos t$ の周期は $2\\pi$ です。周期が 2 倍であることがスピン 1/2 のしるしです。']],
        set: { th: 720 },
      };
    },
  ];

  /* ---------------- dirac-fine-structure ---------------- */
  const diracE = (nn, j, Z) => { const za = Z * ALPHA, k = j + 0.5, d = k - Math.sqrt(k * k - za * za); return 510998.95 / Math.sqrt(1 + (za / (nn - d)) ** 2); };
  Q['dirac-fine-structure'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Z = r.int(1, 10), nn = r.int(1, 4), E = RY * Z * Z / (nn * nn);
        return {
          q: [`In Bohr's formula, what is the binding energy of level $n = ${nn}$ of a hydrogen-like ion with $Z = ${Z}$? In eV, two decimals.`, `ボーアの公式で、$Z = ${Z}$ の水素様イオンの準位 $n = ${nn}$ の束縛エネルギーはいくらですか。eV で小数第 2 位まで答えてください。`],
          a: { type: 'num', v: E, tol: 0.006, unit: ['eV', 'eV'] },
          hint: ['$E_B = 13.606\\ \\mathrm{eV}\\cdot Z^2/n^2$.', '$E_B = 13.606\\ \\mathrm{eV}\\cdot Z^2/n^2$ です。'],
          sol: [[`$13.606\\times${Z * Z}/${nn * nn}$.`, `$13.606\\times${Z * Z}/${nn * nn}$ です。`], [`$${n(E, 2)}$ eV; the fine structure corrects this by a fraction of order $(Z\\alpha)^2 = ${n((Z * ALPHA) ** 2, 6)}$.`, `$${n(E, 2)}$ eV です。微細構造はこれを $(Z\\alpha)^2 = ${n((Z * ALPHA) ** 2, 6)}$ 程度の割合で補正します。`]],
          set: { Z },
        };
      }
      if (form === 1) {
        const Z = r.int(1, 137), za = Z * ALPHA;
        return {
          q: [`What is $Z\\alpha$ for $Z = ${Z}$, with $\\alpha = 1/137.036$? Four decimals.`, `$\\alpha = 1/137.036$ として、$Z = ${Z}$ の $Z\\alpha$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: za, tol: 6e-5 },
          hint: ['Divide $Z$ by $137.036$.', '$Z$ を $137.036$ で割ります。'],
          sol: [[`$${Z}/137.036 = ${n(za, 4)}$.`, `$${Z}/137.036 = ${n(za, 4)}$ です。`], [`This is roughly the speed of a $1s$ electron in units of $c$ in Bohr's model, so ${za > 0.3 ? 'relativity is far from a small correction here' : 'relativistic corrections are of relative size $(Z\\alpha)^2$'}.`, `これはボーア模型での $1s$ 電子のおよその速さ（$c$ 単位）なので、${za > 0.3 ? 'ここでは相対論は小さな補正どころではありません' : '相対論的補正は相対的に $(Z\\alpha)^2$ の大きさです'}。`]],
          set: { Z },
        };
      }
      const [nn, l, j] = r.pick([[2, 0, 0.5], [2, 1, 0.5], [3, 1, 1.5], [3, 2, 1.5], [3, 0, 0.5], [4, 2, 2.5], [4, 3, 2.5], [4, 1, 1.5]]);
      const partner = l === Math.round(j - 0.5) ? l + 1 : l - 1, name = (ll) => `${nn}${LET[ll]}_{${JT(j)}}`;
      const otherJ = (ll) => [ll - 0.5, ll + 0.5].filter((x) => x > 0 && Math.abs(x - j) > 1e-9);
      const wrong = [...otherJ(l).map((x) => `${nn}${LET[l]}_{${JT(x)}}`), ...otherJ(partner).map((x) => `${nn}${LET[partner]}_{${JT(x)}}`), `${nn + 1}${LET[partner]}_{${JT(j)}}`].slice(0, 2);
      return {
        q: [`In the Dirac theory, which level is exactly degenerate with $${name(l)}$?`, `ディラックの理論で、$${name(l)}$ と厳密に縮退している準位はどれですか。`],
        a: { type: 'choice', opts: [[`$${name(partner)}$`, `$${name(partner)}$`], [`$${wrong[0]}$`, `$${wrong[0]}$`], [`$${wrong[1]}$`, `$${wrong[1]}$`]], v: 0 },
        hint: ['The energy depends on $n$ and $j$ only.', 'エネルギーは $n$ と $j$ だけで決まります。'],
        sol: [[`Same $n = ${nn}$ and $j = ${JT(j)}$, with $l = j \\pm \\tfrac12$.`, `同じ $n = ${nn}$、$j = ${JT(j)}$ で、$l = j \\pm \\tfrac12$ です。`], [`$${name(partner)}$; only the Lamb shift of quantum electrodynamics separates the two.`, `$${name(partner)}$ です。2 つを引き離すのは量子電磁力学のラムシフトだけです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [nn, j] = r.pick([[1, 0.5], [2, 0.5], [2, 1.5], [3, 0.5], [3, 1.5], [3, 2.5]]), Z = r.pick([1, 2, 3, 6, 10]);
        const sh = -510998.95 * (Z * ALPHA) ** 4 / (2 * nn ** 4) * (nn / (j + 0.5) - 0.75) * 1e6;
        return {
          q: [`Using the leading-order formula, by how many $\\mu$eV is the level $n = ${nn}$, $j = ${JT(j)}$ of a hydrogen-like ion with $Z = ${Z}$ shifted from its Bohr value? (Negative means lower; three significant figures.)`, `最低次の公式を使うと、$Z = ${Z}$ の水素様イオンの準位 $n = ${nn}$、$j = ${JT(j)}$ はボーアの値から何 $\\mu$eV ずれていますか。（下がる場合は負で、有効数字 3 桁で答えてください。）`],
          a: { type: 'num', v: sh, rel: 0.004, unit: ['μeV', 'μeV'] },
          hint: ['$\\Delta E = -\\dfrac{mc^2(Z\\alpha)^4}{2n^4}\\Bigl(\\dfrac{n}{j+\\frac12} - \\dfrac34\\Bigr)$ with $mc^2(Z\\alpha)^4 = 1.449\\ \\mathrm{meV}\\cdot Z^4$.', '$mc^2(Z\\alpha)^4 = 1.449\\ \\mathrm{meV}\\cdot Z^4$ として $\\Delta E = -\\dfrac{mc^2(Z\\alpha)^4}{2n^4}\\Bigl(\\dfrac{n}{j+\\frac12} - \\dfrac34\\Bigr)$ です。'],
          sol: [[`$mc^2(Z\\alpha)^4 = ${n(510998.95 * (Z * ALPHA) ** 4 * 1e6, 4)}\\ \\mu\\mathrm{eV}$; the bracket is $${n(nn / (j + 0.5) - 0.75, 4)}$ and $2n^4 = ${2 * nn ** 4}$.`, `$mc^2(Z\\alpha)^4 = ${n(510998.95 * (Z * ALPHA) ** 4 * 1e6, 4)}\\ \\mu\\mathrm{eV}$、括弧は $${n(nn / (j + 0.5) - 0.75, 4)}$、$2n^4 = ${2 * nn ** 4}$ です。`], [`$\\Delta E = ${n(sh, 4)}\\ \\mu\\mathrm{eV}$: always downward, and least for the largest $j$.`, `$\\Delta E = ${n(sh, 4)}\\ \\mu\\mathrm{eV}$ です。いつも下向きで、$j$ が最大のとき最も小さくなります。`]],
          set: { Z },
        };
      }
      if (form === 1) {
        const Z = r.int(2, 12), v = 10.95 * Z ** 4;
        return {
          q: [`In hydrogen the $2p_{3/2}$–$2p_{1/2}$ splitting is $10.95$ GHz. Using the leading-order $Z^4$ scaling, what is it for a hydrogen-like ion with $Z = ${Z}$, in GHz?`, `水素の $2p_{3/2}$ と $2p_{1/2}$ の分裂は $10.95$ GHz です。最低次の $Z^4$ のスケーリングを使うと、$Z = ${Z}$ の水素様イオンでは何 GHz ですか。`],
          a: { type: 'num', v, rel: 0.004, unit: ['GHz', 'GHz'] },
          hint: ['The splitting is $mc^2(Z\\alpha)^4/32$, proportional to $Z^4$.', '分裂は $mc^2(Z\\alpha)^4/32$ で、$Z^4$ に比例します。'],
          sol: [[`$${Z}^4 = ${Z ** 4}$.`, `$${Z}^4 = ${Z ** 4}$ です。`], [`$10.95\\times${Z ** 4} = ${n(v, 4)}$ GHz; the exact Dirac value is larger by a factor $1 + O((Z\\alpha)^2)$.`, `$10.95\\times${Z ** 4} = ${n(v, 4)}$ GHz です。厳密なディラックの値は $1 + O((Z\\alpha)^2)$ 倍だけ大きくなります。`]],
          set: { Z },
        };
      }
      const Z = r.pick([10, 20, 26, 36, 50, 60, 79, 82, 92, 100]), b = (510998.95 - diracE(1, 0.5, Z)) / 1e3;
      return {
        q: [`Use the exact Dirac formula, $E_{1s} = mc^2\\sqrt{1 - (Z\\alpha)^2}$, to find the $1s$ binding energy $mc^2 - E_{1s}$ of a hydrogen-like ion with $Z = ${Z}$, in keV to two decimals. ($mc^2 = 511.00$ keV.)`, `厳密なディラックの公式 $E_{1s} = mc^2\\sqrt{1 - (Z\\alpha)^2}$ を使って、$Z = ${Z}$ の水素様イオンの $1s$ 束縛エネルギー $mc^2 - E_{1s}$ を keV で小数第 2 位まで求めてください。（$mc^2 = 511.00$ keV。）`],
        a: { type: 'num', v: b, tol: 0.012, unit: ['keV', 'keV'] },
        hint: ['For $n = 1$, $j = \\tfrac12$ the general formula reduces to $\\sqrt{1 - (Z\\alpha)^2}$.', '$n = 1$、$j = \\tfrac12$ では一般の公式は $\\sqrt{1 - (Z\\alpha)^2}$ になります。'],
        sol: [[`$Z\\alpha = ${n(Z * ALPHA, 5)}$, $\\sqrt{1 - (Z\\alpha)^2} = ${n(Math.sqrt(1 - (Z * ALPHA) ** 2), 6)}$.`, `$Z\\alpha = ${n(Z * ALPHA, 5)}$、$\\sqrt{1 - (Z\\alpha)^2} = ${n(Math.sqrt(1 - (Z * ALPHA) ** 2), 6)}$ です。`], [`Binding $= ${n(b, 2)}$ keV, against Bohr's $${n(13.6057e-3 * Z * Z, 2)}$ keV.`, `束縛エネルギーは $${n(b, 2)}$ keV で、ボーアの値は $${n(13.6057e-3 * Z * Z, 2)}$ keV です。`]],
        set: { Z },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const j = r.pick([0.5, 1.5, 2.5, 3.5]), k = j + 0.5, Zc = Math.floor(k / ALPHA);
        return {
          q: [`For a point nucleus, $\\sqrt{(j+\\tfrac12)^2 - (Z\\alpha)^2}$ must be real. What is the largest integer $Z$ for which the $j = ${JT(j)}$ levels exist?`, `点状の原子核では $\\sqrt{(j+\\tfrac12)^2 - (Z\\alpha)^2}$ が実数でなければなりません。$j = ${JT(j)}$ の準位が存在する最大の整数 $Z$ はいくつですか。`],
          a: { type: 'int', v: Zc },
          hint: ['Need $Z\\alpha \\le j + \\tfrac12$.', '$Z\\alpha \\le j + \\tfrac12$ が必要です。'],
          sol: [[`$Z \\le (j + \\tfrac12)/\\alpha = ${k}\\times137.036 = ${n(k / ALPHA, 2)}$.`, `$Z \\le (j + \\tfrac12)/\\alpha = ${k}\\times137.036 = ${n(k / ALPHA, 2)}$ です。`], [`$Z = ${Zc}$. ${j === 0.5 ? 'The $s_{1/2}$ and $p_{1/2}$ levels are the first to fail, which is why the critical charge is usually quoted as 137; a nucleus of finite size pushes it to about 170.' : 'Higher $j$ survives to larger $Z$, because the centrifugal barrier keeps the electron away from the singular center.'}`, `$Z = ${Zc}$ です。${j === 0.5 ? '最初に破綻するのは $s_{1/2}$ と $p_{1/2}$ の準位で、臨界電荷がふつう 137 とされるのはそのためです。原子核に大きさがあると約 170 まで押し上げられます。' : '$j$ が大きいほど遠心力の障壁が電子を特異な中心から遠ざけるので、より大きな $Z$ まで残ります。'}`]],
          ...(j === 0.5 ? { set: { Z: 137 } } : {}),
        };
      }
      if (form === 1) {
        const target = r.pick([1e-3, 1e-2, 0.1, 1, 5, 20]), Z = Math.round(Math.pow((32 * target) / (510998.95 * ALPHA ** 4), 0.25));
        const val = (z) => 510998.95 * (z * ALPHA) ** 4 / 32;
        return {
          q: [`Using the leading-order $mc^2(Z\\alpha)^4/32$, which integer $Z$ gives an $n = 2$ fine-structure splitting closest to $${n(target, 4)}$ eV?`, `最低次の $mc^2(Z\\alpha)^4/32$ を使うと、$n = 2$ の微細構造の分裂が $${n(target, 4)}$ eV に最も近くなる整数 $Z$ はいくつですか。`],
          a: { type: 'int', v: Z },
          hint: ['Solve $Z^4 = 32\\Delta E/(mc^2\\alpha^4)$ with $mc^2\\alpha^4 = 1.449\\times10^{-3}$ eV.', '$mc^2\\alpha^4 = 1.449\\times10^{-3}$ eV として $Z^4 = 32\\Delta E/(mc^2\\alpha^4)$ を解きます。'],
          sol: [[`$Z^4 = 32\\times${n(target, 4)}/${n(510998.95 * ALPHA ** 4, 4)} = ${n((32 * target) / (510998.95 * ALPHA ** 4), 4)}$, so $Z \\approx ${n(Math.pow((32 * target) / (510998.95 * ALPHA ** 4), 0.25), 3)}$.`, `$Z^4 = 32\\times${n(target, 4)}/${n(510998.95 * ALPHA ** 4, 4)} = ${n((32 * target) / (510998.95 * ALPHA ** 4), 4)}$ なので $Z \\approx ${n(Math.pow((32 * target) / (510998.95 * ALPHA ** 4), 0.25), 3)}$ です。`], [`$Z = ${Z}$, for which the formula gives $${n(val(Z), 4)}$ eV.`, `$Z = ${Z}$ で、公式は $${n(val(Z), 4)}$ eV を与えます。`]],
          set: { Z: Math.min(137, Math.max(1, Z)) },
        };
      }
      return {
        q: ['Write the $1s_{1/2}$ energy in units of $mc^2$ as a function of $z = Z\\alpha$.', '$1s_{1/2}$ のエネルギーを $mc^2$ を単位として、$z = Z\\alpha$ の関数として書いてください。'],
        a: { type: 'expr', v: 'sqrt(1-z^2)', vars: ['z'], dom: { z: [0.05, 0.95] }, lhs: ['$E/mc^2 =$', '$E/mc^2 =$'] },
        hint: ['Put $n = 1$, $j = \\tfrac12$ in the Dirac formula: $n - \\delta = \\sqrt{1 - z^2}$.', 'ディラックの公式に $n = 1$、$j = \\tfrac12$ を入れると $n - \\delta = \\sqrt{1 - z^2}$ です。'],
        sol: [['$E/mc^2 = [1 + z^2/(1 - z^2)]^{-1/2} = \\sqrt{1 - z^2}$.', '$E/mc^2 = [1 + z^2/(1 - z^2)]^{-1/2} = \\sqrt{1 - z^2}$ です。'], ['Expanding, $1 - z^2/2 - z^4/8$: Bohr\'s level and then the fine-structure term for $n = 1$. At $z = 1$ the energy reaches zero, the edge of the point-nucleus theory.', '展開すると $1 - z^2/2 - z^4/8$ で、ボーアの準位と $n = 1$ の微細構造項です。$z = 1$ でエネルギーは 0 に達し、点状の原子核の理論の限界になります。']],
        set: { Z: 92 },
      };
    },
  ];
})();
