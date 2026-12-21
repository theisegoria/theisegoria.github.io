'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, E = 1.602176634e-19, ME = 9.1093837015e-31, HB = 1.054571817e-34, KB = 1.380649e-23, RG = 8.314462618;
  const MET = [['sodium', 'ナトリウム', 2.65e28, 4.77e-8, 1, 158, 1.38], ['potassium', 'カリウム', 1.40e28, 7.20e-8, 1, 91, 2.08], ['copper', '銅', 8.47e28, 1.678e-8, 1, 343, 0.695], ['silver', '銀', 5.86e28, 1.587e-8, 1, 225, 0.646], ['gold', '金', 5.90e28, 2.214e-8, 1, 165, 0.729], ['aluminum', 'アルミニウム', 18.1e28, 2.65e-8, 3, 428, 1.35]];
  const kF = (nn) => Math.cbrt(3 * PI * PI * nn), EFj = (nn) => (HB * HB * kF(nn) ** 2) / (2 * ME);
  const gFree = (m) => ((PI * PI) / 2) * m[4] * RG / (EFj(m[2]) / KB) * 1000, bLat = (m) => (((12 * PI ** 4) / 5) * RG) / m[5] ** 3 * 1000;
  const num = (s) => Number(String(s).replace(' \\times 10^{', 'e').replace('}', ''));

  /* ---------------- drude-hall ---------------- */
  Q['drude-hall'] = [
    (r) => {
      const form = r.int(0, 2), mi = r.int(0, 5), m = MET[mi];
      if (form === 0) {
        const t = ME / (m[3] * m[2] * E * E);
        return {
          q: [`${m[0][0].toUpperCase() + m[0].slice(1)} has $n = ${sig(m[2], 3)}$ m$^{-3}$ and resistivity $${sig(m[3], 4)}\\ \\Omega$ m. What is the Drude relaxation time $\\tau = m/\\rho ne^2$? In units of $10^{-14}$ s.`, `${m[1]}は $n = ${sig(m[2], 3)}$ m$^{-3}$、抵抗率 $${sig(m[3], 4)}\\ \\Omega$ m です。ドルーデの緩和時間 $\\tau = m/\\rho ne^2$ はいくらですか。$10^{-14}$ s を単位として答えてください。`],
          a: { type: 'num', v: t * 1e14, rel: 0.005 },
          hint: ['$e^2 = 2.567 \\times 10^{-38}$ C².', '$e^2 = 2.567 \\times 10^{-38}$ C² です。'],
          sol: [[`$\\rho ne^2 = ${sig(m[3] * m[2] * E * E, 4)}$.`, `$\\rho ne^2 = ${sig(m[3] * m[2] * E * E, 4)}$ です。`], [`$\\tau = 9.109 \\times 10^{-31}/${sig(m[3] * m[2] * E * E, 4)}$ $= ${sig(t, 3)}$ s.`, `$\\tau = 9.109 \\times 10^{-31}/${sig(m[3] * m[2] * E * E, 4)}$ $= ${sig(t, 3)}$ s です。`]],
          set: { mat: mi },
        };
      }
      if (form === 1) {
        const rh = -1 / (m[2] * E);
        return {
          q: [`In the Drude model, what is the Hall coefficient $R_H = -1/ne$ of ${m[0]} ($n = ${sig(m[2], 3)}$ m$^{-3}$)? In units of $10^{-11}$ m³/C.`, `ドルーデ模型で、${m[1]}（$n = ${sig(m[2], 3)}$ m$^{-3}$）のホール係数 $R_H = -1/ne$ はいくらですか。$10^{-11}$ m³/C を単位として答えてください。`],
          a: { type: 'num', v: rh * 1e11, rel: 0.005 },
          hint: ['Multiply $n$ by the electron charge first.', 'まず $n$ に電気素量を掛けます。'],
          sol: [[`$ne = ${sig(m[2] * E, 4)}$ C/m³.`, `$ne = ${sig(m[2] * E, 4)}$ C/m³ です。`], [`$R_H = ${sig(rh, 3)}$ m³/C; negative, because the carriers are electrons.`, `$R_H = ${sig(rh, 3)}$ m³/C で、キャリアが電子なので負です。`]],
          set: { mat: mi },
        };
      }
      const pos = r.int(0, 1);
      return {
        q: [`A Hall measurement gives a ${pos ? 'positive' : 'negative'} Hall coefficient. In the Drude picture, what are the carriers?`, `ホール測定で${pos ? '正' : '負'}のホール係数が得られました。ドルーデの描像では、キャリアは何ですか。`],
        a: { type: 'choice', opts: [['negative charges, such as electrons', '電子のような負の電荷'], ['positive charges', '正の電荷'], ['equal numbers of both', '両方が同数'], ['the sign cannot be told', '符号はわからない']], v: pos ? 1 : 0 },
        hint: ['$R_H = 1/nq$ carries the sign of $q$.', '$R_H = 1/nq$ は $q$ の符号をもちます。'],
        sol: [['Both signs of carrier are pushed to the same edge by $q\\mathbf v\\times\\mathbf B$, so the edge charge has the carriers’ sign.', 'どちらの符号のキャリアも $q\\mathbf v\\times\\mathbf B$ で同じ端へ押されるので、端にたまる電荷はキャリアの符号をもちます。'], [pos ? 'A positive coefficient, as in aluminum at high field, needs band theory: the carriers act as positive holes.' : 'A negative coefficient means negative carriers: electrons.', pos ? '強磁場のアルミニウムのような正の係数には、バンド理論が必要です。キャリアは正の正孔としてふるまいます。' : '負の係数は負のキャリア、つまり電子を意味します。']],
      };
    },
    (r) => {
      const form = r.int(0, 2), mi = r.int(0, 5), m = MET[mi], Ef = r.step(0.05, 1, 0.05), t = ME / (m[3] * m[2] * E * E);
      if (form === 0) {
        const vd = (E * Ef * t) / ME;
        return {
          q: [`In ${m[0]} the relaxation time is $${sig(t, 3)}$ s. What drift speed does a field of $${n(Ef, 2)}$ V/m give? In mm/s.`, `${m[1]}の緩和時間は $${sig(t, 3)}$ s です。$${n(Ef, 2)}$ V/m の電場で生じるドリフト速度はいくらですか。mm/s で答えてください。`],
          a: { type: 'num', v: vd * 1000, rel: 0.01, unit: ['mm/s', 'mm/s'] },
          hint: ['$v_d = eE\\tau/m$.', '$v_d = eE\\tau/m$ です。'],
          sol: [[`$v_d = 1.602 \\times 10^{-19} \\times ${n(Ef, 2)} \\times ${sig(t, 3)}/9.109 \\times 10^{-31}$.`, `$v_d = 1.602 \\times 10^{-19} \\times ${n(Ef, 2)} \\times ${sig(t, 3)}/9.109 \\times 10^{-31}$ です。`], [`$v_d = ${sig(vd, 3)}$ m/s $= ${n(vd * 1000, 3)}$ mm/s: slower than a snail.`, `$v_d = ${sig(vd, 3)}$ m/s $= ${n(vd * 1000, 3)}$ mm/s で、カタツムリより遅いです。`]],
          set: { mat: mi, Ef },
        };
      }
      if (form === 1) {
        const j = Ef / m[3];
        return {
          q: [`What current density does a field of $${n(Ef, 2)}$ V/m drive through ${m[0]} (resistivity $${sig(m[3], 4)}\\ \\Omega$ m)? In A/mm².`, `抵抗率 $${sig(m[3], 4)}\\ \\Omega$ m の${m[1]}に $${n(Ef, 2)}$ V/m の電場をかけると、電流密度はいくらですか。A/mm² で答えてください。`],
          a: { type: 'num', v: j / 1e6, rel: 0.005, unit: ['A/mm²', 'A/mm²'] },
          hint: ['$j = E/\\rho$, and 1 mm² is $10^{-6}$ m².', '$j = E/\\rho$ で、1 mm² は $10^{-6}$ m² です。'],
          sol: [[`$j = ${n(Ef, 2)}/${sig(m[3], 4)} = ${sig(j, 4)}$ A/m².`, `$j = ${n(Ef, 2)}/${sig(m[3], 4)} = ${sig(j, 4)}$ A/m² です。`], [`That is $${n(j / 1e6, 3)}$ A/mm².`, `$${n(j / 1e6, 3)}$ A/mm² です。`]],
          set: { mat: mi, Ef },
        };
      }
      const nn = r.step(1, 20, 0.5) * 1e28, rh = -1 / (nn * E), rhs = num(sig(rh, 3)), nfit = -1 / (rhs * E);
      return {
        q: [`A metal’s Hall coefficient is $${sig(rhs, 3)}$ m³/C. What carrier density does the Drude model infer? In units of $10^{28}$ m$^{-3}$.`, `ある金属のホール係数は $${sig(rhs, 3)}$ m³/C です。ドルーデ模型から求まるキャリア密度はいくらですか。$10^{28}$ m$^{-3}$ を単位として答えてください。`],
        a: { type: 'num', v: nfit / 1e28, rel: 0.005 },
        hint: ['Invert $R_H = -1/ne$.', '$R_H = -1/ne$ を逆に解きます。'],
        sol: [[`$n = -1/(R_He) = 1/(${sig(-rhs, 3)} \\times 1.602 \\times 10^{-19})$.`, `$n = -1/(R_He) = 1/(${sig(-rhs, 3)} \\times 1.602 \\times 10^{-19})$ です。`], [`$n = ${sig(nfit, 3)}$ m$^{-3}$; dividing by the density of atoms gives the electrons per atom.`, `$n = ${sig(nfit, 3)}$ m$^{-3}$ です。原子の密度で割ると、原子 1 個あたりの電子の数がわかります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Ef = r.step(0.1, 1, 0.1), vd = r.step(0.2, 5, 0.1) * 1e-3, t = (vd * ME) / (E * Ef);
        return {
          q: [`A field of $${n(Ef, 1)}$ V/m gives electrons a drift of $${n(vd * 1000, 1)}$ mm/s. What is the relaxation time? In units of $10^{-14}$ s.`, `$${n(Ef, 1)}$ V/m の電場で、電子のドリフトは $${n(vd * 1000, 1)}$ mm/s です。緩和時間はいくらですか。$10^{-14}$ s を単位として答えてください。`],
          a: { type: 'num', v: t * 1e14, rel: 0.005 },
          hint: ['$\\tau = mv_d/eE$.', '$\\tau = mv_d/eE$ です。'],
          sol: [[`$\\tau = 9.109 \\times 10^{-31} \\times ${sig(vd, 3)}/(1.602 \\times 10^{-19} \\times ${n(Ef, 1)})$.`, `$\\tau = 9.109 \\times 10^{-31} \\times ${sig(vd, 3)}/(1.602 \\times 10^{-19} \\times ${n(Ef, 1)})$ です。`], [`$\\tau = ${sig(t, 3)}$ s.`, `$\\tau = ${sig(t, 3)}$ s です。`]],
        };
      }
      if (form === 1) {
        const mi = r.int(0, 5), m = MET[mi], I = r.step(0.5, 5, 0.5), B = r.step(0.2, 2, 0.1), th = r.pick([10, 20, 50, 100]) * 1e-6, V = (I * B) / (m[2] * E * th);
        return {
          q: [`A ${m[0]} foil $${n(th * 1e6, 0)}$ μm thick carries $${n(I, 1)}$ A in a perpendicular field of $${n(B, 1)}$ T. What Hall voltage appears across it? In μV.`, `厚さ $${n(th * 1e6, 0)}$ μm の${m[1]}箔に $${n(I, 1)}$ A を流し、垂直に $${n(B, 1)}$ T の磁場をかけます。現れるホール電圧はいくらですか。μV で答えてください。`],
          a: { type: 'num', v: V * 1e6, rel: 0.005, unit: ['μV', 'μV'] },
          hint: ['$V_H = IB/(net)$, independent of the foil’s width.', '$V_H = IB/(net)$ で、箔の幅にはよりません。'],
          sol: [[`$net = ${sig(m[2] * E * th, 4)}$ C/m².`, `$net = ${sig(m[2] * E * th, 4)}$ C/m² です。`], [`$V_H = ${n(I, 1)} \\times ${n(B, 1)}/${sig(m[2] * E * th, 4)}$ $= ${n(V * 1e6, 3)}$ μV: tiny, because metals have so many carriers.`, `$V_H = ${n(I, 1)} \\times ${n(B, 1)}/${sig(m[2] * E * th, 4)}$ $= ${n(V * 1e6, 3)}$ μV です。金属はキャリアが非常に多いので、とても小さくなります。`]],
          set: { mat: mi, B },
        };
      }
      return {
        q: ['A field is switched on at $t = 0$. In the Drude model, write the mean velocity as a fraction of the final drift, as a function of $x = t/\\tau$.', '$t = 0$ で電場を入れます。ドルーデ模型で、平均速度を最終的なドリフトに対する割合として、$x = t/\\tau$ の関数で書いてください。'],
        a: { type: 'expr', v: '1-exp(-x)', vars: ['x'], dom: { x: [0.1, 4] }, lhs: ['$\\langle v\\rangle/v_d =$', '$\\langle v\\rangle/v_d =$'] },
        hint: ['Solve $m\\,dv/dt = -eE - mv/\\tau$ from $v = 0$.', '$v = 0$ から $m\\,dv/dt = -eE - mv/\\tau$ を解きます。'],
        sol: [['The equation is linear with rate $1/\\tau$ and steady state $v_d$.', '方程式は割合 $1/\\tau$ の線形で、定常状態は $v_d$ です。'], ['So $\\langle v\\rangle = v_d(1 - e^{-t/\\tau})$: the drift is reached within a few $\\tau$, about $10^{-13}$ s.', 'したがって $\\langle v\\rangle = v_d(1 - e^{-t/\\tau})$ で、ドリフトは数 $\\tau$、約 $10^{-13}$ s で達成されます。']],
      };
    },
  ];

  /* ---------------- fermi-sphere ---------------- */
  const C0 = (HB * HB * (3 * PI * PI * 1e28) ** (2 / 3)) / (2 * ME * E);
  Q['fermi-sphere'] = [
    (r) => {
      const form = r.int(0, 2), mi = r.int(0, 5), m = MET[mi];
      if (form === 0) return {
        q: [`What is the Fermi wavenumber $k_F = (3\\pi^2n)^{1/3}$ of ${m[0]} ($n = ${sig(m[2], 3)}$ m$^{-3}$)? In Å$^{-1}$.`, `${m[1]}（$n = ${sig(m[2], 3)}$ m$^{-3}$）のフェルミ波数 $k_F = (3\\pi^2n)^{1/3}$ はいくらですか。Å$^{-1}$ で答えてください。`],
        a: { type: 'num', v: kF(m[2]) * 1e-10, rel: 0.005, unit: ['Å⁻¹', 'Å⁻¹'] },
        hint: ['$1$ Å$^{-1} = 10^{10}$ m$^{-1}$.', '$1$ Å$^{-1} = 10^{10}$ m$^{-1}$ です。'],
        sol: [[`$3\\pi^2n = ${sig(3 * PI * PI * m[2], 4)}$ m$^{-3}$.`, `$3\\pi^2n = ${sig(3 * PI * PI * m[2], 4)}$ m$^{-3}$ です。`], [`Its cube root is $${sig(kF(m[2]), 4)}$ m$^{-1}$ $= ${n(kF(m[2]) * 1e-10, 3)}$ Å$^{-1}$.`, `その立方根は $${sig(kF(m[2]), 4)}$ m$^{-1}$ $= ${n(kF(m[2]) * 1e-10, 3)}$ Å$^{-1}$ です。`]],
        set: { mat: mi },
      };
      if (form === 1) {
        const f = r.pick([2, 3, 0.5, 8, 1.5]);
        return {
          q: [`If the electron density is multiplied by $${f}$, by what factor does the Fermi energy change?`, `電子密度を $${f}$ 倍にすると、フェルミエネルギーは何倍になりますか。`],
          a: { type: 'num', v: f ** (2 / 3), rel: 0.003 },
          hint: ['$E_F \\propto k_F^2 \\propto n^{2/3}$.', '$E_F \\propto k_F^2 \\propto n^{2/3}$ です。'],
          sol: [[`$E_F \\propto n^{2/3}$, so the factor is $${f}^{2/3}$.`, `$E_F \\propto n^{2/3}$ なので、倍率は $${f}^{2/3}$ です。`], [`$= ${n(f ** (2 / 3), 3)}$.`, `$= ${n(f ** (2 / 3), 3)}$ です。`]],
        };
      }
      const R = r.step(10, 60, 5), N = 2 * (4 / 3) * PI * R ** 3;
      return {
        q: [`Allowed wavevectors form a lattice with spacing $2\\pi/L$. Roughly how many electrons fill a Fermi sphere of radius $${R}$ spacings? Use the volume, and two electrons per point.`, `許される波数ベクトルは間隔 $2\\pi/L$ の格子をつくります。半径が間隔の $${R}$ 倍のフェルミ球を満たす電子は、およそ何個ですか。体積を使い、1 点に電子 2 個としてください。`],
        a: { type: 'num', v: N, rel: 0.005 },
        hint: ['Points inside $\\approx \\tfrac43\\pi R^3$.', '内側の点の数 $\\approx \\tfrac43\\pi R^3$ です。'],
        sol: [[`$\\tfrac43\\pi \\times ${R}^3 = ${n((4 / 3) * PI * R ** 3, 0)}$ points.`, `$\\tfrac43\\pi \\times ${R}^3 = ${n((4 / 3) * PI * R ** 3, 0)}$ 個の点です。`], [`Twice that: about $${n(N, 0)}$ electrons.`, `その 2 倍で、約 $${n(N, 0)}$ 個の電子です。`]],
        set: { R: 5.5 },
      };
    },
    (r) => {
      const form = r.int(0, 2), mi = r.int(0, 5), m = MET[mi], ef = EFj(m[2]);
      if (form === 0) return {
        q: [`What is the free-electron Fermi energy of ${m[0]} ($n = ${sig(m[2], 3)}$ m$^{-3}$)? In eV.`, `${m[1]}（$n = ${sig(m[2], 3)}$ m$^{-3}$）の自由電子のフェルミエネルギーはいくらですか。eV で答えてください。`],
        a: { type: 'num', v: ef / E, rel: 0.005, unit: ['eV', 'eV'] },
        hint: ['$E_F = \\hbar^2(3\\pi^2n)^{2/3}/2m$.', '$E_F = \\hbar^2(3\\pi^2n)^{2/3}/2m$ です。'],
        sol: [[`$k_F = ${sig(kF(m[2]), 4)}$ m$^{-1}$.`, `$k_F = ${sig(kF(m[2]), 4)}$ m$^{-1}$ です。`], [`$E_F = \\hbar^2k_F^2/2m = ${sig(ef, 4)}$ J $= ${n(ef / E, 2)}$ eV.`, `$E_F = \\hbar^2k_F^2/2m = ${sig(ef, 4)}$ J $= ${n(ef / E, 2)}$ eV です。`]],
        set: { mat: mi },
      };
      if (form === 1) {
        const e = r.step(2, 12, 0.5), v = Math.sqrt((2 * e * E) / ME);
        return {
          q: [`A metal has $E_F = ${n(e, 1)}$ eV. What is the Fermi speed? In units of $10^6$ m/s.`, `ある金属は $E_F = ${n(e, 1)}$ eV です。フェルミ速度はいくらですか。$10^6$ m/s を単位として答えてください。`],
          a: { type: 'num', v: v / 1e6, rel: 0.005 },
          hint: ['$\\tfrac12mv_F^2 = E_F$.', '$\\tfrac12mv_F^2 = E_F$ です。'],
          sol: [[`$v_F = \\sqrt{2E_F/m}$ $= \\sqrt{2 \\times ${sig(e * E, 4)}/9.109 \\times 10^{-31}}$.`, `$v_F = \\sqrt{2E_F/m}$ $= \\sqrt{2 \\times ${sig(e * E, 4)}/9.109 \\times 10^{-31}}$ です。`], [`$v_F = ${sig(v, 3)}$ m/s, about 0.5% of the speed of light, even at absolute zero.`, `$v_F = ${sig(v, 3)}$ m/s で、絶対零度でも光速の約 0.5% です。`]],
        };
      }
      return {
        q: [`What is the Fermi temperature $T_F = E_F/k_B$ of ${m[0]}, whose Fermi energy is $${n(ef / E, 2)}$ eV? In thousands of kelvin.`, `フェルミエネルギーが $${n(ef / E, 2)}$ eV の${m[1]}のフェルミ温度 $T_F = E_F/k_B$ はいくらですか。千ケルビン単位で答えてください。`],
        a: { type: 'num', v: ef / KB / 1000, rel: 0.005 },
        hint: ['$1$ eV corresponds to $11\\,605$ K.', '$1$ eV は $11\\,605$ K に相当します。'],
        sol: [[`$T_F = ${n(ef / E, 2)} \\times 11\\,605$ K.`, `$T_F = ${n(ef / E, 2)} \\times 11\\,605$ K です。`], [`$= ${n(ef / KB, 0)}$ K, far above the melting point: the electron gas is always deeply degenerate.`, `$= ${n(ef / KB, 0)}$ K で、融点よりはるかに高く、電子気体は常に強く縮退しています。`]],
        set: { mat: mi },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const e = r.step(2, 12, 0.5), nn = ((2 * ME * e * E) / (HB * HB)) ** 1.5 / (3 * PI * PI);
        return {
          q: [`A metal’s Fermi energy is $${n(e, 1)}$ eV. What free-electron density does that imply? In units of $10^{28}$ m$^{-3}$.`, `ある金属のフェルミエネルギーは $${n(e, 1)}$ eV です。それに対応する自由電子密度はいくらですか。$10^{28}$ m$^{-3}$ を単位として答えてください。`],
          a: { type: 'num', v: nn / 1e28, rel: 0.005 },
          hint: ['$k_F = \\sqrt{2mE_F}/\\hbar$, then $n = k_F^3/3\\pi^2$.', '$k_F = \\sqrt{2mE_F}/\\hbar$ を求め、$n = k_F^3/3\\pi^2$ とします。'],
          sol: [[`$k_F = ${sig(Math.sqrt(2 * ME * e * E) / HB, 4)}$ m$^{-1}$.`, `$k_F = ${sig(Math.sqrt(2 * ME * e * E) / HB, 4)}$ m$^{-1}$ です。`], [`$n = k_F^3/3\\pi^2 = ${sig(nn, 3)}$ m$^{-3}$.`, `$n = k_F^3/3\\pi^2 = ${sig(nn, 3)}$ m$^{-3}$ です。`]],
        };
      }
      if (form === 1) return {
        q: ['Write the free-electron Fermi energy in eV as a function of $x$, the electron density in units of $10^{28}$ m$^{-3}$.', '自由電子のフェルミエネルギー（eV）を、$10^{28}$ m$^{-3}$ を単位とする電子密度 $x$ の関数として書いてください。'],
        a: { type: 'expr', v: `${C0.toFixed(5)}*x^(2/3)`, vars: ['x'], dom: { x: [0.5, 20] }, lhs: ['$E_F =$', '$E_F =$'] },
        hint: ['Evaluate $\\hbar^2(3\\pi^2n)^{2/3}/2m$ at $n = 10^{28}$ m$^{-3}$, then scale as $n^{2/3}$.', '$n = 10^{28}$ m$^{-3}$ で $\\hbar^2(3\\pi^2n)^{2/3}/2m$ を求め、$n^{2/3}$ で縮尺します。'],
        sol: [[`At $n = 10^{28}$ m$^{-3}$, $E_F = ${n(C0, 4)}$ eV.`, `$n = 10^{28}$ m$^{-3}$ では $E_F = ${n(C0, 4)}$ eV です。`], [`So $E_F = ${n(C0, 4)}\\,x^{2/3}$ eV; copper, $x = 8.47$, gives $${n(C0 * 8.47 ** (2 / 3), 2)}$ eV.`, `したがって $E_F = ${n(C0, 4)}\\,x^{2/3}$ eV で、銅（$x = 8.47$）では $${n(C0 * 8.47 ** (2 / 3), 2)}$ eV です。`]],
      };
      const nat = r.step(2.5, 9, 0.1) * 1e28, z = r.pick([1, 2, 3]), e = EFj(z * nat) / E, es = Number(n(e, 2)), zfit = ((2 * ME * es * E) / (HB * HB)) ** 1.5 / (3 * PI * PI) / nat;
      return {
        q: [`A metal has $${sig(nat, 3)}$ atoms per cubic meter and a free-electron Fermi energy of $${n(es, 2)}$ eV. How many conduction electrons does each atom give?`, `ある金属は 1 立方メートルあたり $${sig(nat, 3)}$ 個の原子をもち、自由電子のフェルミエネルギーは $${n(es, 2)}$ eV です。各原子は何個の伝導電子を出していますか。`],
        a: { type: 'num', v: zfit, tol: 0.03 },
        hint: ['Find $n$ from $E_F$, then divide by the density of atoms.', '$E_F$ から $n$ を求め、原子の密度で割ります。'],
        sol: [[`$n = (2mE_F)^{3/2}/(3\\pi^2\\hbar^3) = ${sig(zfit * nat, 3)}$ m$^{-3}$.`, `$n = (2mE_F)^{3/2}/(3\\pi^2\\hbar^3) = ${sig(zfit * nat, 3)}$ m$^{-3}$ です。`], [`$n/n_{\\rm atoms} = ${n(zfit, 2)}$, so the valence is ${z}.`, `$n/n_{\\rm atoms} = ${n(zfit, 2)}$ なので、価数は ${z} です。`]],
      };
    },
  ];

  /* ---------------- electron-heat ---------------- */
  Q['electron-heat'] = [
    (r) => {
      const form = r.int(0, 2), mi = r.int(0, 5), m = MET[mi];
      if (form === 0) {
        const T = r.step(0.5, 5, 0.25), c = m[6] * T;
        return {
          q: [`${m[0][0].toUpperCase() + m[0].slice(1)} has $\\gamma = ${m[6]}$ mJ/(mol K²). What is its electronic heat capacity at $${n(T, 2)}$ K? In mJ/(mol K).`, `${m[1]}は $\\gamma = ${m[6]}$ mJ/(mol K²) です。$${n(T, 2)}$ K での電子比熱はいくらですか。mJ/(mol K) で答えてください。`],
          a: { type: 'num', v: c, rel: 0.005, unit: ['mJ/(mol K)', 'mJ/(mol K)'] },
          hint: ['$C_{\\rm el} = \\gamma T$.', '$C_{\\rm el} = \\gamma T$ です。'],
          sol: [[`$C_{\\rm el} = ${m[6]} \\times ${n(T, 2)}$.`, `$C_{\\rm el} = ${m[6]} \\times ${n(T, 2)}$ です。`], [`$= ${n(c, 3)}$ mJ/(mol K).`, `$= ${n(c, 3)}$ mJ/(mol K) です。`]],
          set: { mat: mi, T },
        };
      }
      if (form === 1) {
        const T = r.pick([77, 300, 500, 1000]), tf = EFj(m[2]) / KB;
        return {
          q: [`Roughly what fraction of the conduction electrons in ${m[0]} ($T_F = ${n(tf, 0)}$ K) can be thermally excited at $${T}$ K? Estimate it as $T/T_F$.`, `${m[1]}（$T_F = ${n(tf, 0)}$ K）の伝導電子のうち、$${T}$ K で熱的に励起できるのはおよそどれだけの割合ですか。$T/T_F$ として見積もってください。`],
          a: { type: 'num', v: T / tf, rel: 0.005 },
          hint: ['Only electrons within about $k_BT$ of $E_F$ have empty states to move to.', '移れる空の状態があるのは、$E_F$ から約 $k_BT$ 以内の電子だけです。'],
          sol: [[`$T/T_F = ${T}/${n(tf, 0)}$.`, `$T/T_F = ${T}/${n(tf, 0)}$ です。`], [`$= ${sig(T / tf, 3)}$: well under a percent.`, `$= ${sig(T / tf, 3)}$ で、1% を大きく下回ります。`]],
          set: { mat: mi, Th: Math.min(3000, Math.max(50, T)) },
        };
      }
      return {
        q: ['Why do conduction electrons add so little to a metal’s heat capacity at room temperature?', '室温で、伝導電子が金属の比熱にほとんど寄与しないのはなぜですか。'],
        a: { type: 'choice', opts: [['the Pauli principle leaves only electrons near the Fermi energy free to take up heat', 'パウリの原理のため、熱を受け取れるのはフェルミエネルギー付近の電子だけだから'], ['there are too few conduction electrons', '伝導電子が少なすぎるから'], ['electrons are much lighter than atoms', '電子は原子よりずっと軽いから'], ['electrons collide too often', '電子が頻繁に衝突しすぎるから']], v: 0 },
        hint: ['Where could a deep electron go if it gained $k_BT$?', '深い電子が $k_BT$ を得たら、どこへ移れるでしょうか。'],
        sol: [['A deep electron gaining $k_BT \\approx 0.025$ eV would land in a state that is already full.', '深い電子が $k_BT \\approx 0.025$ eV を得ても、移る先の状態はすでに埋まっています。'], ['Only a fraction near $T/T_F$, under 1%, can be excited, so the electronic heat capacity is about 1% of the classical guess.', '励起できるのは $T/T_F$ 程度、1% 未満の割合だけなので、電子比熱は古典的な予想の約 1% です。']],
      };
    },
    (r) => {
      const form = r.int(0, 2), mi = r.int(0, 5), m = MET[mi], gf = gFree(m), b = bLat(m);
      if (form === 0) {
        const tf = EFj(m[2]) / KB;
        return {
          q: [`${m[0][0].toUpperCase() + m[0].slice(1)} has ${m[4]} conduction electron${m[4] > 1 ? 's' : ''} per atom and $T_F = ${n(tf, 0)}$ K. What is the free-electron $\\gamma = \\tfrac{\\pi^2}{2}zR/T_F$? In mJ/(mol K²).`, `${m[1]}は原子 1 個あたり ${m[4]} 個の伝導電子をもち、$T_F = ${n(tf, 0)}$ K です。自由電子の $\\gamma = \\tfrac{\\pi^2}{2}zR/T_F$ はいくらですか。mJ/(mol K²) で答えてください。`],
          a: { type: 'num', v: gf, rel: 0.005, unit: ['mJ/(mol K²)', 'mJ/(mol K²)'] },
          hint: ['$\\pi^2/2 = 4.935$ and $R = 8.314$ J/(mol K).', '$\\pi^2/2 = 4.935$、$R = 8.314$ J/(mol K) です。'],
          sol: [[`$\\gamma = 4.935 \\times ${m[4]} \\times 8.314/${n(tf, 0)}$ J/(mol K²).`, `$\\gamma = 4.935 \\times ${m[4]} \\times 8.314/${n(tf, 0)}$ J/(mol K²) です。`], [`$= ${n(gf, 3)}$ mJ/(mol K²), against a measured $${m[6]}$.`, `$= ${n(gf, 3)}$ mJ/(mol K²) で、測定値は $${m[6]}$ です。`]],
          set: { mat: mi },
        };
      }
      if (form === 1) return {
        q: [`For ${m[0]}, $\\gamma = ${m[6]}$ mJ/(mol K²) and the lattice gives $\\beta = ${sig(b, 3)}$ mJ/(mol K⁴). At what temperature are the electronic and lattice heat capacities equal? In K.`, `${m[1]}は $\\gamma = ${m[6]}$ mJ/(mol K²) で、格子は $\\beta = ${sig(b, 3)}$ mJ/(mol K⁴) を与えます。電子比熱と格子比熱が等しくなるのは何 K ですか。`],
        a: { type: 'num', v: Math.sqrt(m[6] / num(sig(b, 3))), rel: 0.005, unit: ['K', 'K'] },
        hint: ['Set $\\gamma T = \\beta T^3$.', '$\\gamma T = \\beta T^3$ とおきます。'],
        sol: [[`$T^2 = \\gamma/\\beta = ${m[6]}/${sig(b, 3)}$.`, `$T^2 = \\gamma/\\beta = ${m[6]}/${sig(b, 3)}$ です。`], [`$T = ${n(Math.sqrt(m[6] / num(sig(b, 3))), 3)}$ K; below it the electrons dominate.`, `$T = ${n(Math.sqrt(m[6] / num(sig(b, 3))), 3)}$ K で、これより低温では電子が支配します。`]],
        set: { mat: mi },
      };
      const T = r.step(1, 5, 0.5), C = m[6] * T + num(sig(b, 3)) * T ** 3;
      return {
        q: [`With $\\gamma = ${m[6]}$ mJ/(mol K²) and $\\beta = ${sig(b, 3)}$ mJ/(mol K⁴), what is the total heat capacity of ${m[0]} at $${n(T, 1)}$ K? In mJ/(mol K).`, `$\\gamma = ${m[6]}$ mJ/(mol K²)、$\\beta = ${sig(b, 3)}$ mJ/(mol K⁴) のとき、$${n(T, 1)}$ K での${m[1]}の全比熱はいくらですか。mJ/(mol K) で答えてください。`],
        a: { type: 'num', v: C, rel: 0.005, unit: ['mJ/(mol K)', 'mJ/(mol K)'] },
        hint: ['$C = \\gamma T + \\beta T^3$.', '$C = \\gamma T + \\beta T^3$ です。'],
        sol: [[`Electrons $${n(m[6] * T, 4)}$, lattice $${n(num(sig(b, 3)) * T ** 3, 4)}$ mJ/(mol K).`, `電子は $${n(m[6] * T, 4)}$、格子は $${n(num(sig(b, 3)) * T ** 3, 4)}$ mJ/(mol K) です。`], [`Total $${n(C, 4)}$ mJ/(mol K).`, `合計は $${n(C, 4)}$ mJ/(mol K) です。`]],
        set: { mat: mi, T },
      };
    },
    (r) => {
      const form = r.int(0, 2), mi = r.int(0, 5), m = MET[mi];
      if (form === 0) {
        const gf = gFree(m);
        return {
          q: [`For ${m[0]} the free-electron $\\gamma$ is $${n(gf, 3)}$ mJ/(mol K²) and the measured one $${m[6]}$. What thermal effective mass $m^*/m = \\gamma_{\\rm obs}/\\gamma_{\\rm free}$ does that imply?`, `${m[1]}の自由電子の $\\gamma$ は $${n(gf, 3)}$ mJ/(mol K²)、測定値は $${m[6]}$ です。熱的有効質量 $m^*/m = \\gamma_{\\rm obs}/\\gamma_{\\rm free}$ はいくらですか。`],
          a: { type: 'num', v: m[6] / Number(n(gf, 3)), rel: 0.005 },
          hint: ['$\\gamma \\propto g(E_F) \\propto m$ at fixed density.', '密度が一定なら $\\gamma \\propto g(E_F) \\propto m$ です。'],
          sol: [[`$m^*/m = ${m[6]}/${n(gf, 3)}$.`, `$m^*/m = ${m[6]}/${n(gf, 3)}$ です。`], [`$= ${n(m[6] / Number(n(gf, 3)), 3)}$: band structure and electron-phonon coupling make the electrons heavier than free ones.`, `$= ${n(m[6] / Number(n(gf, 3)), 3)}$ です。バンド構造と電子・フォノン結合が、電子を自由電子より重くします。`]],
          set: { mat: mi },
        };
      }
      if (form === 1) {
        const g = r.step(0.5, 2.5, 0.05), b = r.step(0.02, 0.6, 0.01), T1 = r.step(1, 2, 0.5), T2 = r.step(3, 5, 0.5), y1 = g + b * T1 * T1, y2 = g + b * T2 * T2;
        return {
          q: [`$C/T$ is measured as $${n(y1, 3)}$ mJ/(mol K²) at $${n(T1, 1)}$ K and $${n(y2, 3)}$ at $${n(T2, 1)}$ K. Assuming $C/T = \\gamma + \\beta T^2$, what is $\\gamma$? In mJ/(mol K²).`, `$C/T$ を測ると、$${n(T1, 1)}$ K で $${n(y1, 3)}$ mJ/(mol K²)、$${n(T2, 1)}$ K で $${n(y2, 3)}$ でした。$C/T = \\gamma + \\beta T^2$ とすると、$\\gamma$ はいくらですか。mJ/(mol K²) で答えてください。`],
          a: { type: 'num', v: g, tol: 0.003, unit: ['mJ/(mol K²)', 'mJ/(mol K²)'] },
          hint: ['Two points fix the straight line in $T^2$; extrapolate to $T^2 = 0$.', '2 点で $T^2$ に対する直線が決まります。$T^2 = 0$ に外挿します。'],
          sol: [[`Slope $\\beta = (${n(y2, 3)} - ${n(y1, 3)})/(${n(T2 * T2, 2)} - ${n(T1 * T1, 2)}) = ${n(b, 3)}$.`, `傾き $\\beta = (${n(y2, 3)} - ${n(y1, 3)})/(${n(T2 * T2, 2)} - ${n(T1 * T1, 2)}) = ${n(b, 3)}$ です。`], [`$\\gamma = ${n(y1, 3)} - ${n(b, 3)} \\times ${n(T1 * T1, 2)} = ${n(g, 3)}$ mJ/(mol K²).`, `$\\gamma = ${n(y1, 3)} - ${n(b, 3)} \\times ${n(T1 * T1, 2)} = ${n(g, 3)}$ mJ/(mol K²) です。`]],
        };
      }
      const g = r.step(0.5, 2.5, 0.05), b = r.step(0.02, 0.6, 0.01);
      return {
        q: [`A metal has $\\gamma = ${n(g, 2)}$ mJ/(mol K²) and $\\beta = ${n(b, 2)}$ mJ/(mol K⁴). Write $C/T$ as a function of $x = T^2$.`, `ある金属は $\\gamma = ${n(g, 2)}$ mJ/(mol K²)、$\\beta = ${n(b, 2)}$ mJ/(mol K⁴) です。$C/T$ を $x = T^2$ の関数として書いてください。`],
        a: { type: 'expr', v: `${g}+${b}*x`, vars: ['x'], dom: { x: [0.5, 25] }, lhs: ['$C/T =$', '$C/T =$'] },
        hint: ['Divide $\\gamma T + \\beta T^3$ by $T$.', '$\\gamma T + \\beta T^3$ を $T$ で割ります。'],
        sol: [['$C/T = \\gamma + \\beta T^2$.', '$C/T = \\gamma + \\beta T^2$ です。'], [`So $C/T = ${n(g, 2)} + ${n(b, 2)}x$: a straight line whose intercept is the electrons’ share and whose slope is the lattice’s.`, `したがって $C/T = ${n(g, 2)} + ${n(b, 2)}x$ で、切片が電子の分、傾きが格子の分の直線です。`]],
      };
    },
  ];
})();
