'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const MP = 938.272, MA = 3727.379, DEG = 180 / Math.PI;
  const MIP = [{ en: 'water', ja: '水', S: 1.981, rho: 1.0 }, { en: 'silicon', ja: 'シリコン', S: 1.664, rho: 2.329 }, { en: 'lead', ja: '鉛', S: 1.122, rho: 11.35 }];
  const SH = [{ en: 'lead', ja: '鉛', X0: 0.5612, Ec: 7.43 }, { en: 'lead tungstate', ja: 'タングステン酸鉛', X0: 0.8903, Ec: 9.64 }, { en: 'cesium iodide', ja: 'ヨウ化セシウム', X0: 1.86, Ec: 11.17 }, { en: 'water', ja: '水', X0: 36.08, Ec: 78.33 }];
  const PART = [{ en: 'electron', ja: '電子', tex: 'e', M: 0.511 }, { en: 'muon', ja: 'ミュー粒子', tex: '\\mu', M: 105.66 }, { en: 'pion', ja: 'パイ中間子', tex: '\\pi', M: 139.57 }, { en: 'kaon', ja: 'K 中間子', tex: 'K', M: 493.68 }, { en: 'proton', ja: '陽子', tex: 'p', M: 938.27 }];
  const MED = [{ en: 'water', ja: '水', n: 1.333 }, { en: 'mineral oil', ja: '鉱油', n: 1.47 }, { en: 'C4F10 gas', ja: 'C4F10 気体', n: 1.00137 }];
  const AL = 0.0022, PW = 1.77;   // Bragg-Kleeman rule for protons in water: R = AL * E^PW (cm, MeV)
  const betaOfT = (T, M) => { const g = 1 + T / M; return Math.sqrt(1 - 1 / (g * g)); };

  /* ---------------- 1. Bethe and Bragg ---------------- */
  Q['pim-bethe'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const k = r.int(0, 2), m = MIP[k], d = r.pick([0.03, 0.3, 0.5, 1, 2, 5, 10]), v = m.S * m.rho * d;
        return {
          q: [`A minimum-ionizing muon loses $${m.S}$ MeV cm²/g in ${m.en} (density $${m.rho}$ g/cm³). How much energy does it lose crossing $${d}$ cm? Answer in MeV.`, `最小電離のミュー粒子は${m.ja}（密度 $${m.rho}$ g/cm³）中で $${m.S}$ MeV cm²/g を失います。$${d}$ cm を横切るときに失うエネルギーは何 MeV ですか。`],
          a: { type: 'num', v, unit: ['MeV', 'MeV'] },
          hint: ['Multiply the mass stopping power by the density and the thickness.', '質量阻止能に密度と厚さを掛けます。'],
          sol: [[`$${m.S} \\times ${m.rho} = ${n(m.S * m.rho, 4)}$ MeV/cm.`, `$${m.S} \\times ${m.rho} = ${n(m.S * m.rho, 4)}$ MeV/cm です。`], [`Over $${d}$ cm: $${n(v, 4)}$ MeV, the same for any singly charged particle near $\\beta\\gamma \\approx 3.5$.`, `$${d}$ cm では $${n(v, 4)}$ MeV で、$\\beta\\gamma \\approx 3.5$ 付近の電荷 1 の粒子ならどれも同じです。`]],
          set: { mat: k },
        };
      }
      const T = r.int(50, 250), g = 1 + T / MP, b = Math.sqrt(1 - 1 / (g * g));
      return {
        q: [`What is the speed $\\beta$ of a proton with kinetic energy $${T}$ MeV ($m_pc^2 = 938.27$ MeV)? Give three decimals.`, `運動エネルギー $${T}$ MeV の陽子（$m_pc^2 = 938.27$ MeV）の速さ $\\beta$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: b, tol: 0.0015 },
        hint: ['$\\gamma = 1 + T/mc^2$ and $\\beta = \\sqrt{1 - 1/\\gamma^2}$.', '$\\gamma = 1 + T/mc^2$、$\\beta = \\sqrt{1 - 1/\\gamma^2}$ です。'],
        sol: [[`$\\gamma = 1 + ${T}/938.27 = ${n(g, 4)}$.`, `$\\gamma = 1 + ${T}/938.27 = ${n(g, 4)}$ です。`], [`$\\beta = \\sqrt{1 - 1/${n(g, 4)}^2} = ${n(b, 4)}$: well below the minimum-ionizing speed, so this proton is on the steep $1/\\beta^2$ side of the curve.`, `$\\beta = \\sqrt{1 - 1/${n(g, 4)}^2} = ${n(b, 4)}$ です。最小電離の速さよりずっと遅いので、この陽子は曲線の急な $1/\\beta^2$ 側にあります。`]],
        set: { E: T },
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const E = r.int(60, 240), R = AL * E ** PW;
        return {
          q: [`Using the Bragg–Kleeman rule $R = 0.0022\\,E^{1.77}$ (cm, MeV), what is the range of a $${E}$ MeV proton in water?`, `ブラッグ・クリーマンの規則 $R = 0.0022\\,E^{1.77}$（cm、MeV）を使うと、$${E}$ MeV の陽子の水中の飛程はいくらですか。`],
          a: { type: 'num', v: R, unit: ['cm', 'cm'] },
          hint: ['Raise the energy to the power $1.77$ and multiply by $0.0022$.', 'エネルギーを $1.77$ 乗して $0.0022$ を掛けます。'],
          sol: [[`$${E}^{1.77} = ${n(E ** PW, 5)}$.`, `$${E}^{1.77} = ${n(E ** PW, 5)}$ です。`], [`$R = 0.0022 \\times ${n(E ** PW, 5)} = ${n(R, 3)}$ cm; the Bragg peak sits just short of this depth.`, `$R = 0.0022 \\times ${n(E ** PW, 5)} = ${n(R, 3)}$ cm で、ブラッグピークはこの深さのすぐ手前にあります。`]],
          set: { E },
        };
      }
      const T1 = r.int(40, 120), T2 = r.int(150, 250), b1 = betaOfT(T1, MP), b2 = betaOfT(T2, MP), v = (b2 * b2) / (b1 * b1);
      return {
        q: [`Ignoring the slowly varying logarithm in the Bethe formula, by what factor is the energy loss of a $${T1}$ MeV proton larger than that of a $${T2}$ MeV proton?`, `ベーテの式のゆっくり変わる対数を無視すると、$${T1}$ MeV の陽子のエネルギー損失は $${T2}$ MeV の陽子の何倍ですか。`],
        a: { type: 'num', v, rel: 0.01 },
        hint: ['At fixed charge and material the loss scales as $1/\\beta^2$.', '電荷と物質が同じなら損失は $1/\\beta^2$ に比例します。'],
        sol: [[`$\\beta^2 = ${n(b1 * b1, 4)}$ at $${T1}$ MeV and $${n(b2 * b2, 4)}$ at $${T2}$ MeV.`, `$\\beta^2$ は $${T1}$ MeV で $${n(b1 * b1, 4)}$、$${T2}$ MeV で $${n(b2 * b2, 4)}$ です。`], [`Ratio $${n(b2 * b2, 4)}/${n(b1 * b1, 4)} = ${n(v, 3)}$: slower protons lose energy faster, which builds the Bragg peak.`, `比は $${n(b2 * b2, 4)}/${n(b1 * b1, 4)} = ${n(v, 3)}$ です。遅い陽子ほど速くエネルギーを失い、それがブラッグピークを作ります。`]],
        set: { E: T2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.int(4, 30), E = (d / AL) ** (1 / PW);
        return {
          q: [`A tumor lies $${d}$ cm deep in water-like tissue. Using $R = 0.0022\\,E^{1.77}$ (cm, MeV), what proton energy puts the end of the range at that depth?`, `腫瘍が水に近い組織の深さ $${d}$ cm にあります。$R = 0.0022\\,E^{1.77}$（cm、MeV）を使うと、飛程の終わりをその深さに置く陽子のエネルギーはいくらですか。`],
          a: { type: 'num', v: E, unit: ['MeV', 'MeV'] },
          hint: ['Invert the power law: $E = (R/0.0022)^{1/1.77}$.', 'べき乗則を逆に解きます。$E = (R/0.0022)^{1/1.77}$ です。'],
          sol: [[`$R/0.0022 = ${n(d / AL, 5)}$.`, `$R/0.0022 = ${n(d / AL, 5)}$ です。`], [`$E = ${n(d / AL, 5)}^{1/1.77} = ${n(E, 4)}$ MeV. Doubling the depth needs only $2^{1/1.77} \\approx 1.48$ times the energy.`, `$E = ${n(d / AL, 5)}^{1/1.77} = ${n(E, 4)}$ MeV です。深さを 2 倍にするのに必要なエネルギーは $2^{1/1.77} \\approx 1.48$ 倍だけです。`]],
          ...(E >= 50 && E <= 250 ? { set: { E: Math.round(E) } } : {}),
        };
      }
      if (form === 1) {
        const T = r.int(20, 200), Ta = (T * MA) / MP, ratio = MA / MP / 4;
        return {
          q: [`An alpha particle ($m_\\alpha c^2 = 3727.4$ MeV, $z = 2$) moves at the same speed as a $${T}$ MeV proton. What is its kinetic energy? (Its range then comes out at $\\tfrac{m_\\alpha}{4m_p} \\approx 0.993$ times the proton's.)`, `アルファ粒子（$m_\\alpha c^2 = 3727.4$ MeV、$z = 2$）が $${T}$ MeV の陽子と同じ速さで進みます。その運動エネルギーはいくらですか（このとき飛程は陽子の $\\tfrac{m_\\alpha}{4m_p} \\approx 0.993$ 倍になります）。`],
          a: { type: 'num', v: Ta, unit: ['MeV', 'MeV'] },
          hint: ['At equal speed, kinetic energy is proportional to mass.', '速さが等しければ運動エネルギーは質量に比例します。'],
          sol: [[`Same $\\gamma$, so $T_\\alpha = T_p\\,m_\\alpha/m_p = ${T} \\times ${n(MA / MP, 4)} = ${n(Ta, 4)}$ MeV.`, `$\\gamma$ が同じなので $T_\\alpha = T_p\\,m_\\alpha/m_p = ${T} \\times ${n(MA / MP, 4)} = ${n(Ta, 4)}$ MeV です。`], [`Its loss rate is $z^2 = 4$ times larger but it carries $${n(MA / MP, 3)}$ times the energy, so the range ratio is $${n(MA / MP, 3)}/4 = ${n(ratio, 4)}$.`, `損失の割合は $z^2 = 4$ 倍ですが、エネルギーは $${n(MA / MP, 3)}$ 倍なので、飛程の比は $${n(MA / MP, 3)}/4 = ${n(ratio, 4)}$ です。`]],
        };
      }
      return {
        q: ['From the Bragg–Kleeman rule $R = 0.0022\\,E^{1.77}$, find the stopping power $S = dE/dr$ (MeV/cm) of a proton as a function of its residual range $r$ (cm).', 'ブラッグ・クリーマンの規則 $R = 0.0022\\,E^{1.77}$ から、陽子の阻止能 $S = dE/dr$（MeV/cm）を残りの飛程 $r$（cm）の関数として求めてください。'],
        a: { type: 'expr', v: '(1/(1.77*0.0022))*(r/0.0022)^(1/1.77-1)', vars: ['r'], dom: { r: [0.2, 30] }, lhs: ['$S(r) =$', '$S(r) =$'] },
        hint: ['Write the energy left as a function of the range left, $E = (r/0.0022)^{1/1.77}$, and differentiate.', '残りのエネルギーを残りの飛程の関数 $E = (r/0.0022)^{1/1.77}$ として書き、微分します。'],
        sol: [['$E(r) = (r/0.0022)^{1/1.77}$, since a proton with residual range $r$ has exactly the energy that has that range.', '残りの飛程が $r$ の陽子は、ちょうどその飛程をもつエネルギーをもつので $E(r) = (r/0.0022)^{1/1.77}$ です。'], ['$S = \\frac{dE}{dr} = \\frac{1}{1.77 \\cdot 0.0022}\\,(r/0.0022)^{1/1.77 - 1}$.', '$S = \\frac{dE}{dr} = \\frac{1}{1.77 \\cdot 0.0022}\\,(r/0.0022)^{1/1.77 - 1}$ です。'], ['The exponent $1/1.77 - 1 = -0.435$ makes $S$ grow without bound as $r \\to 0$: this is the Bragg peak, cut off in reality by straggling.', '指数 $1/1.77 - 1 = -0.435$ のため $r \\to 0$ で $S$ は限りなく大きくなります。これがブラッグピークで、実際にはふらつきによって頭打ちになります。']],
      };
    },
  ];

  /* ---------------- 2. electromagnetic showers ---------------- */
  const eTxt = (E) => (E >= 1000 ? `${n(E / 1000, 3)}\\ \\mathrm{TeV}` : `${n(E, 3)}\\ \\mathrm{GeV}`);
  Q['pim-shower'] = [
    (r) => {
      const k = r.int(0, 3), m = SH[k];
      if (r.int(0, 1) === 0) {
        const lE = r.step(0, 3, 0.05), E = 10 ** lE, v = (E * 1000) / m.Ec;
        return {
          q: [`In Heitler's model, roughly how many particles are in a $${eTxt(E)}$ electron shower in ${m.en} ($E_c = ${m.Ec}$ MeV) at its maximum?`, `ハイトラーの模型で、${m.ja}（$E_c = ${m.Ec}$ MeV）中の $${eTxt(E)}$ の電子シャワーの最大時の粒子数はおよそいくつですか。`],
          a: { type: 'num', v, rel: 0.01 },
          hint: ['Multiplication stops when the energy per particle reaches $E_c$.', '粒子あたりのエネルギーが $E_c$ に達すると増殖が止まります。'],
          sol: [[`$N_{\\max} \\approx E_0/E_c = ${n(E * 1000, 5)}\\ \\mathrm{MeV} / ${m.Ec}\\ \\mathrm{MeV}$.`, `$N_{\\max} \\approx E_0/E_c = ${n(E * 1000, 5)}\\ \\mathrm{MeV} / ${m.Ec}\\ \\mathrm{MeV}$ です。`], [`That is about $${sig(v, 3)}$ particles: the size of the shower is proportional to the energy, which is why counting its particles measures the energy.`, `約 $${sig(v, 3)}$ 個です。シャワーの大きさはエネルギーに比例するので、粒子を数えればエネルギーが測れます。`]],
          set: { lE: Math.round(lE * 100) / 100, mat: k },
        };
      }
      const t = r.int(3, 30), v = t * m.X0;
      return {
        q: [`How long, in cm, is $${t}$ radiation lengths of ${m.en} ($X_0 = ${m.X0}$ cm)?`, `${m.ja}（$X_0 = ${m.X0}$ cm）の放射長 $${t}$ 個分は何 cm ですか。`],
        a: { type: 'num', v, unit: ['cm', 'cm'] },
        hint: ['Multiply by $X_0$.', '$X_0$ を掛けます。'],
        sol: [[`$${t} \\times ${m.X0} = ${n(v, 4)}$ cm.`, `$${t} \\times ${m.X0} = ${n(v, 4)}$ cm です。`], [`The same shower needs ${k === 3 ? 'meters of water but only centimeters of lead' : `about $${n(v / 36.08, 3)}$ times less length than in water`}, because $X_0$ falls roughly as $1/Z^2$.`, `$X_0$ はおよそ $1/Z^2$ のように短くなるので、同じシャワーでも${k === 3 ? '水なら何メートルも必要ですが、鉛なら数センチメートルで済みます' : `水の約 $${n(36.08 / m.X0, 3)}$ 分の 1 の長さで済みます`}。`]],
        set: { mat: k, L: Math.min(40, Math.max(5, t)) },
      };
    },
    (r) => {
      const k = r.int(0, 3), m = SH[k];
      if (r.int(0, 1) === 0) {
        const lE = r.step(0, 3, 0.05), E = 10 ** lE, ph = r.chance(0.5), tm = Math.log((E * 1000) / m.Ec) + (ph ? 0.5 : -0.5), v = tm * m.X0;
        return {
          q: [`At what depth, in cm, does a $${eTxt(E)}$ ${ph ? 'photon' : 'electron'} shower in ${m.en} ($X_0 = ${m.X0}$ cm, $E_c = ${m.Ec}$ MeV) reach its maximum? Use $t_{\\max} = \\ln(E_0/E_c) ${ph ? '+' : '-'} 0.5$.`, `${m.ja}（$X_0 = ${m.X0}$ cm、$E_c = ${m.Ec}$ MeV）中の $${eTxt(E)}$ の${ph ? '光子' : '電子'}シャワーは何 cm の深さで最大になりますか。$t_{\\max} = \\ln(E_0/E_c) ${ph ? '+' : '-'} 0.5$ を使ってください。`],
          a: { type: 'num', v, unit: ['cm', 'cm'], rel: 0.01 },
          hint: ['Find $t_{\\max}$ in radiation lengths, then multiply by $X_0$.', '放射長単位で $t_{\\max}$ を求め、$X_0$ を掛けます。'],
          sol: [[`$E_0/E_c = ${n((E * 1000) / m.Ec, 5)}$, $\\ln = ${n(Math.log((E * 1000) / m.Ec), 4)}$, so $t_{\\max} = ${n(tm, 4)}$.`, `$E_0/E_c = ${n((E * 1000) / m.Ec, 5)}$、$\\ln = ${n(Math.log((E * 1000) / m.Ec), 4)}$ なので $t_{\\max} = ${n(tm, 4)}$ です。`], [`Depth $${n(tm, 4)} \\times ${m.X0} = ${n(v, 4)}$ cm.`, `深さは $${n(tm, 4)} \\times ${m.X0} = ${n(v, 4)}$ cm です。`]],
          set: { lE: Math.round(lE * 100) / 100, mat: k, part: ph ? 1 : 0 },
        };
      }
      const v = (21.2 * m.X0) / m.Ec;
      return {
        q: [`What is the Molière radius $R_M = 21.2\\ \\mathrm{MeV}\\,X_0/E_c$ of ${m.en} ($X_0 = ${m.X0}$ cm, $E_c = ${m.Ec}$ MeV)?`, `${m.ja}（$X_0 = ${m.X0}$ cm、$E_c = ${m.Ec}$ MeV）のモリエール半径 $R_M = 21.2\\ \\mathrm{MeV}\\,X_0/E_c$ はいくらですか。`],
        a: { type: 'num', v, unit: ['cm', 'cm'] },
        hint: ['Substitute directly; the MeV cancel.', 'そのまま代入します。MeV は約分されます。'],
        sol: [[`$R_M = 21.2 \\times ${m.X0} / ${m.Ec} = ${n(v, 4)}$ cm.`, `$R_M = 21.2 \\times ${m.X0} / ${m.Ec} = ${n(v, 4)}$ cm です。`], [`A cylinder of radius $2R_M = ${n(2 * v, 3)}$ cm around the shower axis contains about 95 percent of the energy, which sets the size of calorimeter cells.`, `シャワーの軸のまわりの半径 $2R_M = ${n(2 * v, 3)}$ cm の円柱にエネルギーの約 95 パーセントが収まり、これがカロリメータのセルの大きさを決めます。`]],
        set: { mat: k },
      };
    },
    (r) => {
      const form = r.int(0, 2), k = r.int(0, 3), m = SH[k];
      if (form === 0) {
        const t = r.int(4, 12), E = (m.Ec * Math.exp(t + 0.5)) / 1000;
        return {
          q: [`For what electron energy, in GeV, does the shower maximum in ${m.en} ($E_c = ${m.Ec}$ MeV) sit at $t_{\\max} = ${t}$ radiation lengths? Use $t_{\\max} = \\ln(E_0/E_c) - 0.5$.`, `${m.ja}（$E_c = ${m.Ec}$ MeV）中で、シャワーの最大が $t_{\\max} = ${t}$ 放射長に来る電子のエネルギーは何 GeV ですか。$t_{\\max} = \\ln(E_0/E_c) - 0.5$ を使ってください。`],
          a: { type: 'num', v: E, unit: ['GeV', 'GeV'] },
          hint: ['Solve for $E_0$: $E_0 = E_c\\,e^{t_{\\max} + 0.5}$.', '$E_0$ について解きます。$E_0 = E_c\\,e^{t_{\\max} + 0.5}$ です。'],
          sol: [[`$E_0 = ${m.Ec}\\ \\mathrm{MeV} \\times e^{${t + 0.5}} = ${n(E * 1000, 5)}$ MeV.`, `$E_0 = ${m.Ec}\\ \\mathrm{MeV} \\times e^{${t + 0.5}} = ${n(E * 1000, 5)}$ MeV です。`], [`That is $${n(E, 4)}$ GeV: each extra radiation length of depth multiplies the energy by $e \\approx 2.7$.`, `つまり $${n(E, 4)}$ GeV です。深さが放射長一つ分増えるごとにエネルギーは $e \\approx 2.7$ 倍になります。`]],
        };
      }
      if (form === 1) {
        const f = r.pick([2, 3, 5, 10, 20, 100, 1000]), v = Math.log(f);
        return {
          q: [`By how many radiation lengths does the shower maximum move when the electron energy is multiplied by $${f}$?`, `電子のエネルギーを $${f}$ 倍にすると、シャワーの最大は放射長いくつ分動きますか。`],
          a: { type: 'num', v, tol: 0.01 },
          hint: ['$t_{\\max}$ depends on the energy only through $\\ln E_0$.', '$t_{\\max}$ がエネルギーに依存するのは $\\ln E_0$ を通じてだけです。'],
          sol: [[`$\\Delta t_{\\max} = \\ln(${f}E_0/E_c) - \\ln(E_0/E_c) = \\ln ${f}$.`, `$\\Delta t_{\\max} = \\ln(${f}E_0/E_c) - \\ln(E_0/E_c) = \\ln ${f}$ です。`], [`$\\ln ${f} = ${n(v, 4)}$ radiation lengths, independent of the material: a fixed calorimeter covers a wide energy range.`, `$\\ln ${f} = ${n(v, 4)}$ 放射長で、物質によりません。長さの決まったカロリメータが広いエネルギー範囲をこなせるのはこのためです。`]],
        };
      }
      const lE = r.step(0, 3, 0.05), E = 10 ** lE, ng = Math.log2((E * 1000) / m.Ec), v = m.X0 * Math.log((E * 1000) / m.Ec);
      return {
        q: [`In Heitler's model a $${eTxt(E)}$ electron in ${m.en} ($X_0 = ${m.X0}$ cm, $E_c = ${m.Ec}$ MeV) splits every $X_0\\ln2$. At what depth, in cm, does the energy per particle reach $E_c$?`, `ハイトラーの模型では、${m.ja}（$X_0 = ${m.X0}$ cm、$E_c = ${m.Ec}$ MeV）中の $${eTxt(E)}$ の電子は $X_0\\ln2$ ごとに分かれます。粒子あたりのエネルギーが $E_c$ に達するのは何 cm の深さですか。`],
        a: { type: 'num', v, unit: ['cm', 'cm'] },
        hint: ['Count the halvings $n = \\log_2(E_0/E_c)$ and multiply by the step $X_0\\ln2$.', '半分になる回数 $n = \\log_2(E_0/E_c)$ を数え、一段の長さ $X_0\\ln2$ を掛けます。'],
        sol: [[`$n = \\log_2(${n(E * 1000, 5)}/${m.Ec}) = ${n(ng, 4)}$ halvings.`, `半分になる回数は $n = \\log_2(${n(E * 1000, 5)}/${m.Ec}) = ${n(ng, 4)}$ です。`], [`Depth $n\\,X_0\\ln2 = X_0\\ln(E_0/E_c) = ${n(v, 4)}$ cm: the $\\ln2$ of the step cancels the base of the logarithm.`, `深さは $n\\,X_0\\ln2 = X_0\\ln(E_0/E_c) = ${n(v, 4)}$ cm です。一段の $\\ln2$ が対数の底と打ち消し合います。`]],
        set: { lE: Math.round(lE * 100) / 100, mat: k, part: 0 },
      };
    },
  ];

  /* ---------------- 3. Cherenkov light ---------------- */
  const theta = (p, M, nn) => { const b = p / Math.hypot(p, M), c = 1 / (nn * b); return c < 1 ? Math.acos(c) : null; };
  Q['pim-cherenkov'] = [
    (r) => {
      const k = r.int(0, 2), m = MED[k];
      if (r.int(0, 1) === 0) return {
        q: [`What is the threshold speed $\\beta$ for Cherenkov light in ${m.en} ($n = ${m.n}$)?`, `${m.ja}（$n = ${m.n}$）中でチェレンコフ光が出るしきい値の速さ $\\beta$ はいくらですか。`],
        a: { type: 'num', v: 1 / m.n, rel: 1e-4 },
        hint: ['Light is emitted only when the particle outruns light in the medium, $\\beta > 1/n$.', '粒子が媒質中の光を追い越すとき、つまり $\\beta > 1/n$ のときだけ光が出ます。'],
        sol: [[`$\\beta_{\\mathrm{thr}} = 1/n = 1/${m.n}$.`, `$\\beta_{\\mathrm{thr}} = 1/n = 1/${m.n}$ です。`], [`$= ${n(1 / m.n, 5)}$: at this speed the cone closes to zero angle.`, `$= ${n(1 / m.n, 5)}$ で、この速さで円錐の角度は 0 に閉じます。`]],
        set: { med: k },
      };
      const v = Math.acos(1 / m.n) * DEG;
      return {
        q: [`What is the largest possible Cherenkov angle, in degrees, in ${m.en} ($n = ${m.n}$)?`, `${m.ja}（$n = ${m.n}$）中でのチェレンコフ角の最大値は何度ですか。`],
        a: { type: 'num', v, tol: 0.02, unit: ['°', '°'] },
        hint: ['Let $\\beta \\to 1$ in $\\cos\\theta_c = 1/(n\\beta)$.', '$\\cos\\theta_c = 1/(n\\beta)$ で $\\beta \\to 1$ とします。'],
        sol: [[`$\\cos\\theta_{\\max} = 1/${m.n} = ${n(1 / m.n, 5)}$.`, `$\\cos\\theta_{\\max} = 1/${m.n} = ${n(1 / m.n, 5)}$ です。`], [`$\\theta_{\\max} = ${n(v, 3)}^\\circ$, approached by every particle at high momentum.`, `$\\theta_{\\max} = ${n(v, 3)}^\\circ$ で、運動量が大きければどの粒子もこれに近づきます。`]],
        set: { med: k },
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        let k, j, lp, th;
        for (;;) { k = r.int(0, 2); j = r.int(0, 4); lp = r.step(-1, 1, 0.01); th = theta(1000 * 10 ** lp, PART[j].M, MED[k].n); if (th !== null && th > 0.004) break; }
        const p = 10 ** lp, P0 = PART[j], m = MED[k], b = (1000 * p) / Math.hypot(1000 * p, P0.M);
        return {
          q: [`A ${P0.en} ($mc^2 = ${P0.M}$ MeV) of momentum $${n(p, 4)}$ GeV/$c$ crosses ${m.en} ($n = ${m.n}$). What is its Cherenkov angle in degrees?`, `運動量 $${n(p, 4)}$ GeV/$c$ の${P0.ja}（$mc^2 = ${P0.M}$ MeV）が${m.ja}（$n = ${m.n}$）を横切ります。チェレンコフ角は何度ですか。`],
          a: { type: 'num', v: th * DEG, tol: 0.03, unit: ['°', '°'] },
          hint: ['Find $\\beta = pc/\\sqrt{(pc)^2 + (mc^2)^2}$, then $\\cos\\theta_c = 1/(n\\beta)$.', '$\\beta = pc/\\sqrt{(pc)^2 + (mc^2)^2}$ を求め、$\\cos\\theta_c = 1/(n\\beta)$ を使います。'],
          sol: [[`$\\beta = ${n(1000 * p, 5)}/\\sqrt{${n(1000 * p, 5)}^2 + ${P0.M}^2}$ $= ${n(b, 6)}$.`, `$\\beta = ${n(1000 * p, 5)}/\\sqrt{${n(1000 * p, 5)}^2 + ${P0.M}^2}$ $= ${n(b, 6)}$ です。`], [`$\\cos\\theta_c = 1/(${m.n} \\times ${n(b, 6)}) = ${n(1 / (m.n * b), 6)}$, so $\\theta_c = ${n(th * DEG, 3)}^\\circ$.`, `$\\cos\\theta_c = 1/(${m.n} \\times ${n(b, 6)}) = ${n(1 / (m.n * b), 6)}$ なので $\\theta_c = ${n(th * DEG, 3)}^\\circ$ です。`]],
          set: { lp: Math.round(lp * 100) / 100, part: j, med: k },
        };
      }
      const thd = r.int(5, 45), s2 = Math.sin(thd / DEG) ** 2, dE = r.pick([1.5, 2, 2.5, 3]), v = 369.81 * dE * s2;
      return {
        q: [`A particle radiates at $\\theta_c = ${thd}^\\circ$. Using $\\frac{dN}{dx} \\approx 370\\,\\sin^2\\theta_c$ photons per cm per eV, how many photons per cm does it emit in a band $${dE}$ eV wide?`, `粒子が $\\theta_c = ${thd}^\\circ$ で光を出します。$\\frac{dN}{dx} \\approx 370\\,\\sin^2\\theta_c$（1 cm、1 eV あたりの光子数）を使うと、幅 $${dE}$ eV の帯域で 1 cm あたり何個の光子を出しますか。`],
        a: { type: 'num', v, rel: 0.01 },
        hint: ['Multiply $370\\,\\sin^2\\theta_c$ by the width of the band in eV.', '$370\\,\\sin^2\\theta_c$ に帯域の幅（eV）を掛けます。'],
        sol: [[`$\\sin^2 ${thd}^\\circ = ${n(s2, 4)}$.`, `$\\sin^2 ${thd}^\\circ = ${n(s2, 4)}$ です。`], [`$370 \\times ${n(s2, 4)} \\times ${dE} \\approx ${n(v, 4)}$ photons per cm: a few hundred at most, so detectors need efficient photon sensors.`, `$370 \\times ${n(s2, 4)} \\times ${dE} \\approx ${n(v, 4)}$ 個/cm です。多くても数百個なので、検出器には効率の良い光センサーが必要です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 2), j = r.int(1, 4), m = MED[k], P0 = PART[j], v = P0.M / Math.sqrt(m.n * m.n - 1);
        return {
          q: [`What is the threshold momentum, in MeV/$c$, for a ${P0.en} ($mc^2 = ${P0.M}$ MeV) to emit Cherenkov light in ${m.en} ($n = ${m.n}$)?`, `${P0.ja}（$mc^2 = ${P0.M}$ MeV）が${m.ja}（$n = ${m.n}$）中でチェレンコフ光を出すしきい運動量は何 MeV/$c$ ですか。`],
          a: { type: 'num', v, unit: ['MeV/c', 'MeV/c'] },
          hint: ['At threshold $\\beta = 1/n$, so $\\beta\\gamma = 1/\\sqrt{n^2 - 1}$ and $p = m\\beta\\gamma c$.', 'しきい値では $\\beta = 1/n$ なので $\\beta\\gamma = 1/\\sqrt{n^2 - 1}$、$p = m\\beta\\gamma c$ です。'],
          sol: [[`$\\sqrt{n^2 - 1} = \\sqrt{${m.n}^2 - 1} = ${n(Math.sqrt(m.n * m.n - 1), 5)}$.`, `$\\sqrt{n^2 - 1} = \\sqrt{${m.n}^2 - 1} = ${n(Math.sqrt(m.n * m.n - 1), 5)}$ です。`], [`$p_{\\mathrm{thr}} = ${P0.M}/${n(Math.sqrt(m.n * m.n - 1), 5)} = ${n(v, 4)}$ MeV/$c$; heavier particles need proportionally more momentum, which is how threshold counters separate them.`, `$p_{\\mathrm{thr}} = ${P0.M}/${n(Math.sqrt(m.n * m.n - 1), 5)} = ${n(v, 4)}$ MeV/$c$ です。重い粒子ほど比例して大きな運動量が要り、しきい値型の検出器はこれで粒子を見分けます。`]],
          set: { part: j, med: k },
        };
      }
      if (form === 1) {
        let j, p, th;
        for (;;) { j = r.int(1, 4); p = r.pick([0.5, 0.8, 1, 1.5, 2, 3]); th = theta(1000 * p, PART[j].M, 1.333); if (th !== null && th * DEG > 5) break; }
        const thd = Math.round(th * DEG * 100) / 100, c = Math.cos(thd / DEG), v = 1000 * p * Math.sqrt(1.333 * 1.333 * c * c - 1);
        return {
          q: [`A track of momentum $${p}$ GeV/$c$ in water ($n = 1.333$) shows a Cherenkov angle of $${thd}^\\circ$. What is the particle's mass, in MeV/$c^2$?`, `水（$n = 1.333$）中で運動量 $${p}$ GeV/$c$ の飛跡のチェレンコフ角が $${thd}^\\circ$ でした。粒子の質量は何 MeV/$c^2$ ですか。`],
          a: { type: 'num', v, rel: 0.03, unit: ['MeV/c²', 'MeV/c²'] },
          hint: ['$\\beta = 1/(n\\cos\\theta_c)$, then $m = p\\sqrt{1/\\beta^2 - 1}/c$.', '$\\beta = 1/(n\\cos\\theta_c)$ から $m = p\\sqrt{1/\\beta^2 - 1}/c$ を求めます。'],
          sol: [[`$\\beta = 1/(1.333 \\times \\cos ${thd}^\\circ) = ${n(1 / (1.333 * c), 5)}$.`, `$\\beta = 1/(1.333 \\times \\cos ${thd}^\\circ) = ${n(1 / (1.333 * c), 5)}$ です。`], [`$m = ${p * 1000}\\sqrt{n^2\\cos^2\\theta_c - 1} = ${n(v, 4)}$ MeV/$c^2$, so the particle is a ${PART[j].en}.`, `$m = ${p * 1000}\\sqrt{n^2\\cos^2\\theta_c - 1} = ${n(v, 4)}$ MeV/$c^2$ なので、粒子は${PART[j].ja}です。`], ['Near saturation a small error in the angle becomes a large error in the mass, which is why angle resolution limits particle identification at high momentum.', '飽和に近いと角度のわずかな誤差が質量の大きな誤差になります。高い運動量での粒子識別が角度分解能で制限されるのはこのためです。']],
          set: { lp: Math.round(Math.log10(p) * 100) / 100, part: j, med: 0 },
        };
      }
      const p = r.pick([4, 5, 6, 8, 10]), tp = theta(1000 * p, PART[2].M, 1.00137), tk = theta(1000 * p, PART[3].M, 1.00137), v = (tp - (tk ?? 0)) * DEG;
      return {
        q: [`In C4F10 gas ($n = 1.00137$), what is the difference in Cherenkov angle, in degrees, between a pion ($139.57$ MeV) and a kaon ($493.68$ MeV) of momentum $${p}$ GeV/$c$? Count an angle as $0$ below threshold.`, `C4F10 気体（$n = 1.00137$）中で、運動量 $${p}$ GeV/$c$ のパイ中間子（$139.57$ MeV）と K 中間子（$493.68$ MeV）のチェレンコフ角の差は何度ですか。しきい値未満なら角度は $0$ とします。`],
        a: { type: 'num', v, tol: 0.03, unit: ['°', '°'] },
        hint: ['Compute each $\\beta$ and $\\cos\\theta_c = 1/(n\\beta)$; check whether the kaon is above threshold.', 'それぞれの $\\beta$ と $\\cos\\theta_c = 1/(n\\beta)$ を計算し、K 中間子がしきい値を超えているか確かめます。'],
        sol: [[`Pion: $\\theta_c = ${n(tp * DEG, 4)}^\\circ$. Kaon: ${tk ? `$\\theta_c = ${n(tk * DEG, 4)}^\\circ$` : 'below threshold, no light'}.`, `パイ中間子：$\\theta_c = ${n(tp * DEG, 4)}^\\circ$。K 中間子：${tk ? `$\\theta_c = ${n(tk * DEG, 4)}^\\circ$` : 'しきい値未満で光なし'}。`], [`The difference is $${n(v, 3)}^\\circ$; ${tk ? 'it shrinks as the momentum grows, which sets the upper limit of separation.' : 'in this window the gas acts as a threshold counter: light means pion.'}`, `差は $${n(v, 3)}^\\circ$ です。${tk ? '運動量が大きくなると差は縮み、これが識別できる上限を決めます。' : 'この範囲では気体はしきい値型の検出器として働き、光が出ればパイ中間子です。'}`]],
        set: { lp: Math.round(Math.log10(p) * 100) / 100, part: 2, med: 2 },
      };
    },
  ];
})();
