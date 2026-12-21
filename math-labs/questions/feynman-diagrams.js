'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180, ME = 0.51099895, HC = 197.327, RE = 2.8179403, SIGT = (8 * PI / 3) * RE * RE / 100;

  /* ---------------- fd-ee-mumu ---------------- */
  Q['fd-ee-mumu'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const rs = r.pick([10, 14, 22, 29, 35, 44, 58]), v = 86.8 / (rs * rs);
        return {
          q: [`Using $\\sigma = 86.8\\ \\mathrm{nb}/s$ with $s$ in GeV$^2$, what is the QED cross section for $e^+e^- \\to \\mu^+\\mu^-$ at $\\sqrt s = ${rs}$ GeV? In pb, to three significant figures.`, `$s$ を GeV$^2$ として $\\sigma = 86.8\\ \\mathrm{nb}/s$ を使うと、$\\sqrt s = ${rs}$ GeV での $e^+e^- \\to \\mu^+\\mu^-$ の QED の断面積はいくらですか。pb で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: v * 1000, rel: 0.004, unit: ['pb', 'pb'] },
          hint: ['Square the energy, divide, and convert: 1 nb = 1000 pb.', 'エネルギーを 2 乗して割り、1 nb = 1000 pb で換算します。'],
          sol: [[`$s = ${rs * rs}$ GeV$^2$, so $\\sigma = 86.8/${rs * rs} = ${sig(v, 3)}$ nb.`, `$s = ${rs * rs}$ GeV$^2$ なので $\\sigma = 86.8/${rs * rs} = ${sig(v, 3)}$ nb です。`], [`That is ${sig(v * 1000, 3)} pb; doubling the energy divides it by four.`, `これは ${sig(v * 1000, 3)} pb で、エネルギーを 2 倍にすると 4 分の 1 になります。`]],
          set: { rs, ew: 0 },
        };
      }
      const th = r.pick([0, 30, 45, 60, 90, 120, 150]), c = Math.cos(th * DEG), v = (1 + c * c) / 2;
      return {
        q: [`In pure QED, how large is $d\\sigma/d\\Omega$ at $\\theta = ${th}^\\circ$ compared with its value at $\\theta = 0$? Three decimals.`, `純粋な QED で、$\\theta = ${th}^\\circ$ での $d\\sigma/d\\Omega$ は $\\theta = 0$ での値の何倍ですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0006 },
        hint: ['The shape is $1 + \\cos^2\\theta$.', '形は $1 + \\cos^2\\theta$ です。'],
        sol: [[`$(1 + \\cos^2 ${th}^\\circ)/2 = (1 + ${n(c * c, 4)})/2$.`, `$(1 + \\cos^2 ${th}^\\circ)/2 = (1 + ${n(c * c, 4)})/2$ です。`], [`$= ${n(v, 3)}$; at $90^\\circ$ the pair is half as likely as along the beam.`, `$= ${n(v, 3)}$ です。$90^\\circ$ では、ビームに沿った方向の半分の確率です。`]],
        set: { th, ew: 0, rs: 30 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const A = r.pick([-0.35, -0.2, -0.1, 0.1, 0.3, 0.6]), part = r.int(0, 1), F = (1 + A) / 2;
        return {
          q: [`If $A_{FB} = ${A}$, what fraction of muons goes ${part ? 'backward' : 'forward'} (with $\\cos\\theta ${part ? '<' : '>'} 0$)? Three decimals.`, `$A_{FB} = ${A}$ のとき、${part ? '後ろ向き' : '前向き'}（$\\cos\\theta ${part ? '<' : '>'} 0$）に飛ぶミューオンの割合はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: part ? 1 - F : F, tol: 0.0006 },
          hint: ['$A_{FB} = (F - B)/(F + B)$ with $F + B = 1$.', '$F + B = 1$ として $A_{FB} = (F - B)/(F + B)$ です。'],
          sol: [[`$F = (1 + A_{FB})/2 = ${n(F, 3)}$ and $B = ${n(1 - F, 3)}$.`, `$F = (1 + A_{FB})/2 = ${n(F, 3)}$、$B = ${n(1 - F, 3)}$ です。`], [`The answer is ${n(part ? 1 - F : F, 3)}.`, `答えは ${n(part ? 1 - F : F, 3)} です。`]],
        };
      }
      const A0 = r.pick([1.05, 1.2, 1.5]), A1 = r.pick([-0.9, -0.5, -0.2, 0.3, 0.8]), v = (3 * A1) / (8 * A0);
      return {
        q: [`The angular distribution is $A_0(1 + \\cos^2\\theta) + A_1\\cos\\theta$ with $A_0 = ${A0}$ and $A_1 = ${A1}$. What is the forward-backward asymmetry? Three decimals.`, `角度分布が $A_0(1 + \\cos^2\\theta) + A_1\\cos\\theta$、$A_0 = ${A0}$、$A_1 = ${A1}$ です。前後方非対称はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0006 },
        hint: ['Integrate over each hemisphere: $\\int_0^1 (1 + c^2)\\,dc = 4/3$ and $\\int_0^1 c\\,dc = 1/2$.', '半球ごとに積分します。$\\int_0^1 (1 + c^2)\\,dc = 4/3$、$\\int_0^1 c\\,dc = 1/2$ です。'],
        sol: [[`$F - B = 2 \\times \\tfrac12 A_1 = A_1$ and $F + B = 2 \\times \\tfrac43 A_0 = \\tfrac83 A_0$.`, `$F - B = 2 \\times \\tfrac12 A_1 = A_1$、$F + B = 2 \\times \\tfrac43 A_0 = \\tfrac83 A_0$ です。`], [`$A_{FB} = 3A_1/8A_0 = ${n(v, 3)}$.`, `$A_{FB} = 3A_1/8A_0 = ${n(v, 3)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) return {
        q: ['Write $\\frac{1}{\\sigma}\\frac{d\\sigma}{d\\cos\\theta}$ for pure QED as a function of $c = \\cos\\theta$.', '純粋な QED の $\\frac{1}{\\sigma}\\frac{d\\sigma}{d\\cos\\theta}$ を $c = \\cos\\theta$ の関数として書いてください。'],
        a: { type: 'expr', v: '3/8*(1+c^2)', vars: ['c'], dom: { c: [-0.95, 0.95] }, lhs: ['$f(c) =$', '$f(c) =$'] },
        hint: ['Normalize $1 + c^2$ on $[-1, 1]$.', '$[-1, 1]$ で $1 + c^2$ を規格化します。'],
        sol: [['$\\int_{-1}^{1}(1 + c^2)\\,dc = 8/3$.', '$\\int_{-1}^{1}(1 + c^2)\\,dc = 8/3$ です。'], ['So $f(c) = \\tfrac38(1 + c^2)$, the dashed curve of the experiment.', 'したがって $f(c) = \\tfrac38(1 + c^2)$ で、実験の破線の曲線です。']],
        set: { ew: 0 },
      };
      const MZ = 91.1876, GZ = 2.4952, rs = r.pick([88, 89, 90, 92, 93, 95]), s = rs * rs, v = s / Math.hypot(s - MZ * MZ, MZ * GZ);
      return {
        q: [`What is $|\\chi| = s/|s - M_Z^2 + iM_Z\\Gamma_Z|$ at $\\sqrt s = ${rs}$ GeV, with $M_Z = 91.19$ GeV and $\\Gamma_Z = 2.495$ GeV? Two decimals.`, `$M_Z = 91.19$ GeV、$\\Gamma_Z = 2.495$ GeV のとき、$\\sqrt s = ${rs}$ GeV での $|\\chi| = s/|s - M_Z^2 + iM_Z\\Gamma_Z|$ はいくらですか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.012 },
        hint: ['Take the modulus of the complex denominator.', '複素数の分母の絶対値をとります。'],
        sol: [[`$s - M_Z^2 = ${n(s - MZ * MZ, 1)}$ and $M_Z\\Gamma_Z = ${n(MZ * GZ, 1)}$ GeV$^2$.`, `$s - M_Z^2 = ${n(s - MZ * MZ, 1)}$、$M_Z\\Gamma_Z = ${n(MZ * GZ, 1)}$ GeV$^2$ です。`], [`$|\\chi| = ${s}/${n(Math.hypot(s - MZ * MZ, MZ * GZ), 1)} = ${n(v, 2)}$, compared with ${n(MZ / GZ, 2)} on the peak: the resonance is only a few GeV wide.`, `$|\\chi| = ${s}/${n(Math.hypot(s - MZ * MZ, MZ * GZ), 1)} = ${n(v, 2)}$ で、ピークでの ${n(MZ / GZ, 2)} と比べられます。共鳴の幅は数 GeV しかありません。`]],
        set: { rs, ew: 1 },
      };
    },
  ];

  /* ---------------- fd-mott ---------------- */
  const kin = (T) => { const E = T + ME, p = Math.sqrt(E * E - ME * ME); return { E, p, b: p / E }; };
  Q['fd-mott'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const t1 = r.pick([20, 30, 45, 60]), t2 = r.pick([90, 120, 150]), v = Math.sin(t2 * DEG / 2) ** 4 / Math.sin(t1 * DEG / 2) ** 4;
        return {
          q: [`By what factor is Rutherford scattering at $${t1}^\\circ$ more likely than at $${t2}^\\circ$? Three significant figures.`, `ラザフォード散乱は、$${t1}^\\circ$ では $${t2}^\\circ$ の何倍起こりやすいですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v, rel: 0.004 },
          hint: ['The cross section goes as $1/\\sin^4(\\theta/2)$.', '断面積は $1/\\sin^4(\\theta/2)$ に比例します。'],
          sol: [[`Ratio $= \\sin^4 ${t2 / 2}^\\circ/\\sin^4 ${t1 / 2}^\\circ$.`, `比 $= \\sin^4 ${t2 / 2}^\\circ/\\sin^4 ${t1 / 2}^\\circ$ です。`], [`$= ${sig(v, 3)}$: the $1/q^4$ of the squared photon propagator.`, `$= ${sig(v, 3)}$ で、光子の伝播関数の 2 乗からの $1/q^4$ です。`]],
          set: { th: t1 },
        };
      }
      const th = r.pick([60, 90, 120, 150, 180]), v = 1 - Math.sin(th * DEG / 2) ** 2;
      return {
        q: [`For an ultrarelativistic electron, $\\beta \\to 1$, what is the Mott factor $1 - \\beta^2\\sin^2(\\theta/2)$ at $\\theta = ${th}^\\circ$? Three decimals.`, `超相対論的な電子（$\\beta \\to 1$）で、$\\theta = ${th}^\\circ$ でのモットの因子 $1 - \\beta^2\\sin^2(\\theta/2)$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0006 },
        hint: ['With $\\beta = 1$ it is $\\cos^2(\\theta/2)$.', '$\\beta = 1$ なら $\\cos^2(\\theta/2)$ です。'],
        sol: [[`$\\cos^2 ${th / 2}^\\circ = ${n(v, 3)}$.`, `$\\cos^2 ${th / 2}^\\circ = ${n(v, 3)}$ です。`], [th === 180 ? 'Zero: backscattering is forbidden by helicity conservation.' : `The electron scatters ${n(v, 3)} times as often as a spinless particle would.`, th === 180 ? 'ゼロです。ヘリシティの保存によって後方散乱は禁止されます。' : `電子は、スピンのない粒子の ${n(v, 3)} 倍の頻度で散乱されます。`]],
        set: { th, lT: 3 },
      };
    },
    (r) => {
      const form = r.int(0, 1), T = r.pick([20, 50, 100, 200, 500]), Z = r.pick([6, 13, 29, 79, 82]), th = r.pick([30, 45, 60, 90]), K = kin(T);
      const R = (Z * HC / 137.036 / (2 * K.p * K.b)) ** 2 / Math.sin(th * DEG / 2) ** 4, Mo = R * (1 - K.b ** 2 * Math.sin(th * DEG / 2) ** 2);
      if (form === 0) return {
        q: [`A ${T} MeV electron ($pc = ${n(K.p, 2)}$ MeV, $\\beta \\approx 1$) scatters off a nucleus with $Z = ${Z}$ at $${th}^\\circ$. What is the Mott cross section in mb/sr? Three significant figures; $\\hbar c = 197.3$ MeV fm, $\\alpha = 1/137.04$, 1 fm$^2$ = 10 mb.`, `${T} MeV の電子（$pc = ${n(K.p, 2)}$ MeV、$\\beta \\approx 1$）が $Z = ${Z}$ の原子核で $${th}^\\circ$ に散乱されます。モットの断面積は mb/sr でいくらですか。有効数字 3 桁で答えてください。$\\hbar c = 197.3$ MeV fm、$\\alpha = 1/137.04$、1 fm$^2$ = 10 mb です。`],
        a: { type: 'num', v: Mo * 10, rel: 0.006, unit: ['mb/sr', 'mb/sr'] },
        hint: ['Compute the length $Z\\alpha\\hbar c/2pc\\beta$, square it, divide by $\\sin^4(\\theta/2)$, multiply by $\\cos^2(\\theta/2)$.', '長さ $Z\\alpha\\hbar c/2pc\\beta$ を計算して 2 乗し、$\\sin^4(\\theta/2)$ で割り、$\\cos^2(\\theta/2)$ を掛けます。'],
        sol: [[`$Z\\alpha\\hbar c/2pc\\beta = ${n(Z * HC / 137.036 / (2 * K.p * K.b), 4)}$ fm, so Rutherford gives $${sig(R, 4)}$ fm$^2$/sr.`, `$Z\\alpha\\hbar c/2pc\\beta = ${n(Z * HC / 137.036 / (2 * K.p * K.b), 4)}$ fm なので、ラザフォードの式は $${sig(R, 4)}$ fm$^2$/sr を与えます。`], [`Times $${n(Mo / R, 4)}$: $${sig(Mo, 4)}$ fm$^2$/sr $= ${sig(Mo * 10, 3)}$ mb/sr.`, `$${n(Mo / R, 4)}$ を掛けて $${sig(Mo, 4)}$ fm$^2$/sr $= ${sig(Mo * 10, 3)}$ mb/sr です。`]],
        set: { lT: Math.round(Math.log10(T) * 100) / 100, Z, th },
      };
      const q = 2 * K.p * Math.sin(th * DEG / 2);
      return {
        q: [`A ${T} MeV electron ($pc = ${n(K.p, 2)}$ MeV) scatters through $${th}^\\circ$. What length scale $\\hbar/q$ does it probe, with $|\\mathbf q| = 2p\\sin(\\theta/2)$? In fm, three significant figures.`, `${T} MeV の電子（$pc = ${n(K.p, 2)}$ MeV）が $${th}^\\circ$ 散乱されます。$|\\mathbf q| = 2p\\sin(\\theta/2)$ として、探る長さのスケール $\\hbar/q$ はいくらですか。fm で、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: HC / q, rel: 0.004, unit: ['fm', 'fm'] },
        hint: ['Divide $\\hbar c = 197.3$ MeV fm by $qc$ in MeV.', '$\\hbar c = 197.3$ MeV fm を MeV 単位の $qc$ で割ります。'],
        sol: [[`$qc = 2 \\times ${n(K.p, 2)} \\times \\sin ${th / 2}^\\circ = ${n(q, 2)}$ MeV.`, `$qc = 2 \\times ${n(K.p, 2)} \\times \\sin ${th / 2}^\\circ = ${n(q, 2)}$ MeV です。`], [`$\\hbar/q = ${sig(HC / q, 3)}$ fm: ${HC / q < 7 ? 'smaller than a heavy nucleus, so its size shows in the data' : 'larger than a nucleus, which looks like a point'}.`, `$\\hbar/q = ${sig(HC / q, 3)}$ fm で、${HC / q < 7 ? '重い原子核より小さいので、その大きさがデータに現れます' : '原子核より大きいので、原子核は点のように見えます'}。`]],
        set: { lT: Math.round(Math.log10(T) * 100) / 100, th },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) return {
        q: ['For $\\beta = 1$, write the ratio of the Mott to the Rutherford cross section as a function of $\\theta$ (in radians).', '$\\beta = 1$ のとき、モットとラザフォードの断面積の比を $\\theta$（ラジアン）の関数として書いてください。'],
        a: { type: 'expr', v: 'cos(x/2)^2', vars: ['x'], dom: { x: [0.2, 3] }, lhs: ['$R(x) =$', '$R(x) =$'] },
        hint: ['$1 - \\sin^2 = \\cos^2$.', '$1 - \\sin^2 = \\cos^2$ です。'],
        sol: [['$1 - \\sin^2(\\theta/2) = \\cos^2(\\theta/2)$.', '$1 - \\sin^2(\\theta/2) = \\cos^2(\\theta/2)$ です。'], ['It is 1 at small angles, $\\tfrac12$ at $90^\\circ$ and 0 straight back.', '小さな角度では 1、$90^\\circ$ では $\\tfrac12$、真後ろでは 0 です。']],
        set: { lT: 3 },
      };
      const T = r.pick([0.05, 0.1, 0.2, 0.5, 1]), K = kin(T), v = 1 - K.b ** 2;
      return {
        q: [`An electron of kinetic energy ${T} MeV scatters straight back off a heavy nucleus. By what factor is this suppressed relative to Rutherford? Four decimals.`, `運動エネルギー ${T} MeV の電子が重い原子核で真後ろに散乱されます。ラザフォードの式に比べて何倍に抑えられますか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.00006 },
        hint: ['At $180^\\circ$ the factor is $1 - \\beta^2 = 1/\\gamma^2$.', '$180^\\circ$ では因子は $1 - \\beta^2 = 1/\\gamma^2$ です。'],
        sol: [[`$\\gamma = (${T} + 0.511)/0.511 = ${n(K.E / ME, 4)}$.`, `$\\gamma = (${T} + 0.511)/0.511 = ${n(K.E / ME, 4)}$ です。`], [`$1/\\gamma^2 = ${n(v, 4)}$: the mass lets a slow electron flip its helicity, which a fast one cannot.`, `$1/\\gamma^2 = ${n(v, 4)}$ です。質量のおかげで遅い電子はヘリシティを反転できますが、速い電子にはできません。`]],
        set: { lT: Math.round(Math.log10(T) * 100) / 100, th: 180 },
      };
    },
  ];

  /* ---------------- fd-compton ---------------- */
  const sigKN = (k) => { const l = Math.log(1 + 2 * k); return (2 * PI * RE * RE / 100) * (((1 + k) / (k * k)) * ((2 * (1 + k)) / (1 + 2 * k) - l / k) + l / (2 * k) - (1 + 3 * k) / (1 + 2 * k) ** 2); };
  const LINES = [[59.5, 'Am-241'], [122, 'Co-57'], [511, 'Na-22'], [662, 'Cs-137'], [1173, 'Co-60'], [1332, 'Co-60'], [2614, 'Tl-208']];
  Q['fd-compton'] = [
    (r) => {
      const [E, src] = r.pick(LINES), th = r.pick([45, 60, 90, 120, 180]), k = E / 511, Ep = E / (1 + k * (1 - Math.cos(th * DEG)));
      return {
        q: [`A ${E} keV gamma ray (${src}) Compton-scatters through $${th}^\\circ$ off a free electron. What energy does it keep? keV, one decimal; $m_ec^2 = 511$ keV.`, `${E} keV のガンマ線（${src}）が自由な電子でコンプトン散乱され、$${th}^\\circ$ 曲がります。残るエネルギーはいくらですか。keV で、小数第 1 位まで答えてください。$m_ec^2 = 511$ keV です。`],
        a: { type: 'num', v: Ep, tol: 0.06, unit: ['keV', 'keV'] },
        hint: ['$E\' = E/[1 + (E/m_ec^2)(1 - \\cos\\theta)]$.', '$E\' = E/[1 + (E/m_ec^2)(1 - \\cos\\theta)]$ です。'],
        sol: [[`$\\kappa = ${E}/511 = ${n(k, 4)}$ and $1 - \\cos ${th}^\\circ = ${n(1 - Math.cos(th * DEG), 4)}$.`, `$\\kappa = ${E}/511 = ${n(k, 4)}$、$1 - \\cos ${th}^\\circ = ${n(1 - Math.cos(th * DEG), 4)}$ です。`], [`$E' = ${E}/${n(1 + k * (1 - Math.cos(th * DEG)), 4)} = ${n(Ep, 1)}$ keV; the electron carries off ${n(E - Ep, 1)} keV.`, `$E' = ${E}/${n(1 + k * (1 - Math.cos(th * DEG)), 4)} = ${n(Ep, 1)}$ keV で、電子が ${n(E - Ep, 1)} keV を持ち去ります。`]],
        set: { lE: Math.round(Math.log10(E) * 100) / 100, th },
      };
    },
    (r) => {
      const form = r.int(0, 1), [E, src] = r.pick(LINES), k = E / 511;
      if (form === 0) {
        const T = (E * 2 * k) / (1 + 2 * k);
        return {
          q: [`Where is the Compton edge in the spectrum of ${E} keV gamma rays (${src}), the largest energy one scattering can give an electron? keV, one decimal.`, `${E} keV のガンマ線（${src}）のスペクトルで、1 回の散乱が電子に与えられる最大のエネルギー、コンプトン端はどこにありますか。keV で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: T, tol: 0.06, unit: ['keV', 'keV'] },
          hint: ['The electron gets most when the photon goes straight back, $\\theta = 180^\\circ$.', '光子が真後ろ（$\\theta = 180^\\circ$）に行くとき、電子は最も多く受け取ります。'],
          sol: [[`At $180^\\circ$, $E' = E/(1 + 2\\kappa) = ${E}/${n(1 + 2 * k, 4)} = ${n(E / (1 + 2 * k), 1)}$ keV.`, `$180^\\circ$ では $E' = E/(1 + 2\\kappa) = ${E}/${n(1 + 2 * k, 4)} = ${n(E / (1 + 2 * k), 1)}$ keV です。`], [`The edge is at $${E} - ${n(E / (1 + 2 * k), 1)} = ${n(T, 1)}$ keV.`, `コンプトン端は $${E} - ${n(E / (1 + 2 * k), 1)} = ${n(T, 1)}$ keV にあります。`]],
          set: { lE: Math.round(Math.log10(E) * 100) / 100, th: 180 },
        };
      }
      const s = sigKN(k);
      return {
        q: [`What is the Klein-Nishina cross section per electron for ${E} keV photons, as a fraction of the Thomson value $\\sigma_T = 0.6652$ b? Three decimals.`, `${E} keV の光子に対する電子 1 個あたりのクライン・仁科の断面積は、トムソンの値 $\\sigma_T = 0.6652$ b の何倍ですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: s / SIGT, tol: 0.0006 },
        hint: ['Use the closed form with $\\kappa = E/m_ec^2$; at low energy it tends to 1.', '$\\kappa = E/m_ec^2$ として閉じた式を使います。低エネルギーでは 1 に近づきます。'],
        sol: [[`$\\kappa = ${n(k, 4)}$ gives $\\sigma = ${n(s, 4)}$ b.`, `$\\kappa = ${n(k, 4)}$ から $\\sigma = ${n(s, 4)}$ b です。`], [`$\\sigma/\\sigma_T = ${n(s / SIGT, 3)}$.`, `$\\sigma/\\sigma_T = ${n(s / SIGT, 3)}$ です。`]],
        set: { lE: Math.round(Math.log10(E) * 100) / 100 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['In the Thomson limit, write $d\\sigma/d\\Omega$ in units of $r_e^2$ as a function of $\\theta$ (radians).', 'トムソンの極限で、$d\\sigma/d\\Omega$ を $r_e^2$ を単位として $\\theta$（ラジアン）の関数として書いてください。'],
        a: { type: 'expr', v: '(1+cos(x)^2)/2', vars: ['x'], dom: { x: [0.2, 3] }, lhs: ['$\\frac{1}{r_e^2}\\frac{d\\sigma}{d\\Omega} =$', '$\\frac{1}{r_e^2}\\frac{d\\sigma}{d\\Omega} =$'] },
        hint: ['Put $E\' = E$ in the Klein-Nishina formula.', 'クライン・仁科の公式で $E\' = E$ とおきます。'],
        sol: [['With $E\'/E = 1$: $\\tfrac12(1 + 1 - \\sin^2\\theta) = \\tfrac12(1 + \\cos^2\\theta)$.', '$E\'/E = 1$ とすると $\\tfrac12(1 + 1 - \\sin^2\\theta) = \\tfrac12(1 + \\cos^2\\theta)$ です。'], ['Forward and backward are equal, and $90^\\circ$ has half the forward value: unpolarized dipole radiation.', '前と後ろは等しく、$90^\\circ$ は前方の値の半分です。偏光していない双極子放射です。']],
        set: { lE: 0 },
      };
      if (form === 1) {
        const [E] = r.pick(LINES), k = E / 511, rb = 1 / (1 + 2 * k), v = rb * rb * (rb + 1 / rb) / 2;
        return {
          q: [`For ${E} keV photons, by what factor is backscattering ($\\theta = 180^\\circ$) reduced compared with the Thomson value $r_e^2$? Four decimals.`, `${E} keV の光子で、後方散乱（$\\theta = 180^\\circ$）はトムソンの値 $r_e^2$ に比べて何倍に下がりますか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.00006 },
          hint: ['At $180^\\circ$, $\\sin\\theta = 0$ and $E\'/E = 1/(1 + 2\\kappa)$.', '$180^\\circ$ では $\\sin\\theta = 0$、$E\'/E = 1/(1 + 2\\kappa)$ です。'],
          sol: [[`$E'/E = 1/${n(1 + 2 * k, 4)} = ${n(rb, 4)}$.`, `$E'/E = 1/${n(1 + 2 * k, 4)} = ${n(rb, 4)}$ です。`], [`$\\tfrac12(E'/E)^2(E'/E + E/E') = ${n(v, 4)}$ of $r_e^2$: high-energy photons rarely bounce back.`, `$\\tfrac12(E'/E)^2(E'/E + E/E') = ${n(v, 4)}$ で、$r_e^2$ のこの倍です。エネルギーの高い光子はめったに跳ね返りません。`]],
          set: { lE: Math.round(Math.log10(E) * 100) / 100, th: 180 },
        };
      }
      const Tq = r.pick([100, 200, 300, 400, 477]), E = 662, k = E / 511, Ep = E - Tq, c = 1 - (E / Ep - 1) / k, th = Math.acos(c) / DEG;
      return {
        q: [`In a detector, a 662 keV photon leaves ${Tq} keV with the electron it scatters. Through what angle was the photon scattered? Degrees, one decimal.`, `検出器の中で、662 keV の光子が散乱した電子に ${Tq} keV を残します。光子は何度曲がりましたか。度で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: th, tol: 0.25, unit: ['°', '°'] },
        hint: ['Find $E\' = E - T$, then solve the Compton formula for $\\cos\\theta$.', '$E\' = E - T$ を求め、コンプトンの公式を $\\cos\\theta$ について解きます。'],
        sol: [[`$E' = ${Ep}$ keV, so $1 - \\cos\\theta = (E/E' - 1)/\\kappa = ${n(1 - c, 4)}$.`, `$E' = ${Ep}$ keV なので、$1 - \\cos\\theta = (E/E' - 1)/\\kappa = ${n(1 - c, 4)}$ です。`], [`$\\theta = ${n(th, 1)}^\\circ$${Tq === 477 ? ', essentially straight back: this is the Compton edge' : ''}.`, `$\\theta = ${n(th, 1)}^\\circ$ です${Tq === 477 ? '。ほぼ真後ろで、これがコンプトン端です' : ''}。`]],
        set: { lE: 2.82, th: Math.min(180, Math.round(th)) },
      };
    },
  ];
})();
