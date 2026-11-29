'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180, KE = 1.44, HC = 197.3;
  const TG = [[79, 197, 'gold', '金', 0, 'a'], [47, 108, 'silver', '銀', 1, 'a'], [29, 63, 'copper', '銅', 2, 'a'], [13, 27, 'aluminium', 'アルミニウム', 3, 'an']];
  const R12 = (A) => 1.2 * Math.cbrt(A);

  /* ---------------- rutherford-orbits ---------------- */
  Q['rutherford-orbits'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = r.pick(TG), E = r.step(4, 30, 0.5), d = (KE * 2 * t[0]) / E;
        return {
          q: [`Alpha particles ($Z_1 = 2$) of $${n(E, 1)}$ MeV approach ${t[5]} ${t[2]} nucleus ($Z_2 = ${t[0]}$). How close does one get if aimed head-on? Use $e^2/4\\pi\\varepsilon_0 = 1.44$ MeV fm; in fm, three significant figures.`, `$${n(E, 1)}$ MeV のアルファ粒子（$Z_1 = 2$）が${t[3]}の原子核（$Z_2 = ${t[0]}$）に近づきます。正面から狙ったとき、どこまで近づきますか。$e^2/4\\pi\\varepsilon_0 = 1.44$ MeV fm を使い、fm で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: d, rel: 0.005, unit: ['fm', 'fm'] },
          hint: ['All the kinetic energy turns into Coulomb energy: $E = Z_1Z_2e^2/4\\pi\\varepsilon_0 d$.', '運動エネルギーがすべてクーロンエネルギーに変わります。$E = Z_1Z_2e^2/4\\pi\\varepsilon_0 d$ です。'],
          sol: [[`$d = 1.44 \\times 2 \\times ${t[0]}/${n(E, 1)}$.`, `$d = 1.44 \\times 2 \\times ${t[0]}/${n(E, 1)}$ です。`], [`$d = ${sig(d, 3)}$ fm. Every orbit at this energy is a copy of the others scaled by $d$.`, `$d = ${sig(d, 3)}$ fm です。このエネルギーでの軌道はすべて、$d$ で伸び縮みさせた同じ形です。`]],
          set: { tgt: t[4], E, b: 0 },
        };
      }
      if (form === 1) {
        const th = r.pick([30, 45, 60, 90, 120, 150]), x = 1 / Math.tan((th * DEG) / 2) / 2;
        return {
          q: [`For Rutherford scattering, what impact parameter, as a multiple of $d$, gives a deflection of $${th}^\\circ$? Three significant figures.`, `ラザフォード散乱で、曲がる角が $${th}^\\circ$ になる衝突パラメーターは $d$ の何倍ですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: x, rel: 0.005 },
          hint: ['$b = (d/2)\\cot(\\theta/2)$.', '$b = (d/2)\\cot(\\theta/2)$ です。'],
          sol: [[`$\\cot ${th / 2}^\\circ = ${n(2 * x, 4)}$.`, `$\\cot ${th / 2}^\\circ = ${n(2 * x, 4)}$ です。`], [`$b/d = ${sig(x, 3)}$: ${th > 90 ? 'backward scattering needs a near miss, closer than $d/2$' : 'the larger the miss, the smaller the deflection'}.`, `$b/d = ${sig(x, 3)}$ です。${th > 90 ? '後方への散乱には、$d/2$ より近いニアミスが必要です' : 'ずれが大きいほど、曲がる角は小さくなります'}。`]],
        };
      }
      const [a1, a2] = r.sample([20, 30, 45, 60, 90, 120, 150], 2).sort((p, q) => p - q), ratio = (Math.sin((a2 * DEG) / 2) / Math.sin((a1 * DEG) / 2)) ** 4;
      return {
        q: [`By what factor is Rutherford's cross-section at $${a1}^\\circ$ larger than at $${a2}^\\circ$? Three significant figures.`, `ラザフォードの断面積は、$${a1}^\\circ$ では $${a2}^\\circ$ の何倍ですか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: ratio, rel: 0.005 },
        hint: ['$d\\sigma/d\\Omega \\propto 1/\\sin^4(\\theta/2)$.', '$d\\sigma/d\\Omega \\propto 1/\\sin^4(\\theta/2)$ です。'],
        sol: [[`$\\sin ${a1 / 2}^\\circ = ${n(Math.sin((a1 * DEG) / 2), 4)}$, $\\sin ${a2 / 2}^\\circ = ${n(Math.sin((a2 * DEG) / 2), 4)}$.`, `$\\sin ${a1 / 2}^\\circ = ${n(Math.sin((a1 * DEG) / 2), 4)}$、$\\sin ${a2 / 2}^\\circ = ${n(Math.sin((a2 * DEG) / 2), 4)}$ です。`], [`The ratio of fourth powers is $${sig(ratio, 3)}$, so counts fall steeply with angle.`, `4 乗の比は $${sig(ratio, 3)}$ で、数は角度とともに急に減ります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      const t = r.pick(TG), E = r.step(5, 20, 0.5), d = (KE * 2 * t[0]) / E;
      if (form === 0) {
        const b = r.step(2, 40, 0.5), th = (2 * Math.atan(d / (2 * b))) / DEG;
        return {
          q: [`A $${n(E, 1)}$ MeV alpha particle passes ${t[5]} ${t[2]} nucleus ($Z = ${t[0]}$) with impact parameter $${n(b, 1)}$ fm. Through what angle is it deflected? Use $1.44$ MeV fm; degrees, one decimal.`, `$${n(E, 1)}$ MeV のアルファ粒子が、${t[3]}の原子核（$Z = ${t[0]}$）のそばを衝突パラメーター $${n(b, 1)}$ fm で通ります。何度曲げられますか。$1.44$ MeV fm を使い、度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: th, tol: 0.15, unit: ['°', '°'] },
          hint: ['Find $d$ first, then $\\theta = 2\\arctan(d/2b)$.', 'まず $d$ を求め、$\\theta = 2\\arctan(d/2b)$ を使います。'],
          sol: [[`$d = 1.44 \\times ${2 * t[0]}/${n(E, 1)} = ${n(d, 2)}$ fm.`, `$d = 1.44 \\times ${2 * t[0]}/${n(E, 1)} = ${n(d, 2)}$ fm です。`], [`$\\theta = 2\\arctan(${n(d, 2)}/${n(2 * b, 1)}) = ${n(th, 1)}^\\circ$.`, `$\\theta = 2\\arctan(${n(d, 2)}/${n(2 * b, 1)}) = ${n(th, 1)}^\\circ$ です。`]],
          set: { tgt: t[4], E, b },
        };
      }
      if (form === 1) {
        const b = r.step(2, 40, 0.5), rm = d / 2 + Math.sqrt((d * d) / 4 + b * b);
        return {
          q: [`A $${n(E, 1)}$ MeV alpha particle passes ${t[5]} ${t[2]} nucleus ($Z = ${t[0]}$) with impact parameter $${n(b, 1)}$ fm. What is its distance of closest approach? Use $1.44$ MeV fm; fm, three significant figures.`, `$${n(E, 1)}$ MeV のアルファ粒子が、${t[3]}の原子核（$Z = ${t[0]}$）のそばを衝突パラメーター $${n(b, 1)}$ fm で通ります。最接近距離はいくらですか。$1.44$ MeV fm を使い、fm で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: rm, rel: 0.005, unit: ['fm', 'fm'] },
          hint: ['Energy and angular momentum conservation give $r_{\\min} = d/2 + \\sqrt{d^2/4 + b^2}$.', 'エネルギーと角運動量の保存から $r_{\\min} = d/2 + \\sqrt{d^2/4 + b^2}$ です。'],
          sol: [[`$d = ${n(d, 2)}$ fm.`, `$d = ${n(d, 2)}$ fm です。`], [`$r_{\\min} = ${n(d / 2, 2)} + \\sqrt{${n((d * d) / 4, 1)} + ${n(b * b, 2)}} = ${sig(rm, 3)}$ fm, always more than $d$ unless the aim is dead centre.`, `$r_{\\min} = ${n(d / 2, 2)} + \\sqrt{${n((d * d) / 4, 1)} + ${n(b * b, 2)}} = ${sig(rm, 3)}$ fm です。真正面でない限り、必ず $d$ より大きくなります。`]],
          set: { tgt: t[4], E, b },
        };
      }
      const th = r.pick([30, 45, 60, 90, 120, 150, 170]), ds = ((d / 4) ** 2 / Math.sin((th * DEG) / 2) ** 4) / 100;
      return {
        q: [`What is Rutherford's $d\\sigma/d\\Omega$ at $${th}^\\circ$ for $${n(E, 1)}$ MeV alpha particles on ${t[2]} ($Z = ${t[0]}$)? Use $1.44$ MeV fm and $1\\ \\mathrm{b} = 100\\ \\mathrm{fm^2}$; in b/sr, three significant figures.`, `${t[3]}（$Z = ${t[0]}$）に当てた $${n(E, 1)}$ MeV のアルファ粒子について、$${th}^\\circ$ でのラザフォードの $d\\sigma/d\\Omega$ はいくらですか。$1.44$ MeV fm と $1\\ \\mathrm{b} = 100\\ \\mathrm{fm^2}$ を使い、b/sr で、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: ds, rel: 0.006, unit: ['b/sr', 'b/sr'] },
        hint: ['$(d/4)^2/\\sin^4(\\theta/2)$ with $d$ in fm gives fm$^2$/sr.', '$d$ を fm で入れると $(d/4)^2/\\sin^4(\\theta/2)$ は fm$^2$/sr になります。'],
        sol: [[`$d = ${n(d, 3)}$ fm, so $(d/4)^2 = ${n((d / 4) ** 2, 3)}\\ \\mathrm{fm^2}$.`, `$d = ${n(d, 3)}$ fm なので、$(d/4)^2 = ${n((d / 4) ** 2, 3)}\\ \\mathrm{fm^2}$ です。`], [`$\\sin^4 ${th / 2}^\\circ = ${n(Math.sin((th * DEG) / 2) ** 4, 4)}$, giving $${sig(ds * 100, 4)}\\ \\mathrm{fm^2/sr} = ${sig(ds, 3)}$ b/sr.`, `$\\sin^4 ${th / 2}^\\circ = ${n(Math.sin((th * DEG) / 2) ** 4, 4)}$ で、$${sig(ds * 100, 4)}\\ \\mathrm{fm^2/sr} = ${sig(ds, 3)}$ b/sr です。`]],
        set: { tgt: t[4], E },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const D = r.pick([10, 20, 24, 30, 40]);
        return {
          q: [`With $d = ${D}$ fm, write Rutherford's $d\\sigma/d\\Omega$ (in fm$^2$/sr) as a function of the angle $t$ in radians.`, `$d = ${D}$ fm のとき、ラザフォードの $d\\sigma/d\\Omega$（fm$^2$/sr）を、ラジアンで表した角度 $t$ の関数として書いてください。`],
          a: { type: 'expr', v: `(${D}/4)^2/sin(t/2)^4`, vars: ['t'], dom: { t: [0.4, 3] }, lhs: ['$d\\sigma/d\\Omega =$', '$d\\sigma/d\\Omega =$'] },
          hint: ['Differentiate $b = (d/2)\\cot(t/2)$ and use $d\\sigma/d\\Omega = (b/\\sin t)|db/dt|$.', '$b = (d/2)\\cot(t/2)$ を微分し、$d\\sigma/d\\Omega = (b/\\sin t)|db/dt|$ を使います。'],
          sol: [[`$|db/dt| = (d/4)/\\sin^2(t/2)$ and $\\sin t = 2\\sin(t/2)\\cos(t/2)$.`, `$|db/dt| = (d/4)/\\sin^2(t/2)$、$\\sin t = 2\\sin(t/2)\\cos(t/2)$ です。`], [`$(b/\\sin t)|db/dt| = \\dfrac{(d/2)\\cos(t/2)/\\sin(t/2)}{2\\sin(t/2)\\cos(t/2)}\\cdot\\dfrac{d/4}{\\sin^2(t/2)} = (d/4)^2/\\sin^4(t/2)$.`, `$(b/\\sin t)|db/dt| = \\dfrac{(d/2)\\cos(t/2)/\\sin(t/2)}{2\\sin(t/2)\\cos(t/2)}\\cdot\\dfrac{d/4}{\\sin^2(t/2)} = (d/4)^2/\\sin^4(t/2)$ です。`], [`With $d = ${D}$ the prefactor is $${n((D / 4) ** 2, 2)}$ fm$^2$; the cosines cancel, which is why the law is so clean.`, `$d = ${D}$ では前の係数は $${n((D / 4) ** 2, 2)}$ fm$^2$ です。余弦が打ち消し合うので、法則がこれほど簡潔になります。`]],
        };
      }
      if (form === 1) {
        const E = r.step(5, 9, 0.1), tum = r.pick([0.2, 0.4, 0.6, 1]), th0 = r.pick([60, 90, 120]), d = (KE * 158) / E, b0 = (d / 2) / Math.tan((th0 * DEG) / 2), f = PI * (b0 * 1e-15) ** 2 * 5.9e28 * tum * 1e-6;
        return {
          q: [`A gold foil $${n(tum, 1)}$ μm thick ($5.9 \\times 10^{28}$ nuclei per m$^3$) is hit by $${n(E, 1)}$ MeV alpha particles. What fraction is scattered beyond $${th0}^\\circ$? Use $1.44$ MeV fm; three significant figures.`, `厚さ $${n(tum, 1)}$ μm の金箔（1 m$^3$ あたり $5.9 \\times 10^{28}$ 個の原子核）に $${n(E, 1)}$ MeV のアルファ粒子を当てます。$${th0}^\\circ$ を超えて散乱される割合はいくらですか。$1.44$ MeV fm を使い、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: f, rel: 0.008 },
          hint: ['Everything beyond $\\theta_0$ comes from $b < b_0 = (d/2)\\cot(\\theta_0/2)$; the fraction is $\\pi b_0^2 n t$.', '$\\theta_0$ を超えるものはすべて $b < b_0 = (d/2)\\cot(\\theta_0/2)$ から来ます。割合は $\\pi b_0^2 n t$ です。'],
          sol: [[`$d = 1.44 \\times 158/${n(E, 1)} = ${n(d, 2)}$ fm and $b_0 = ${n(b0, 2)}$ fm.`, `$d = 1.44 \\times 158/${n(E, 1)} = ${n(d, 2)}$ fm、$b_0 = ${n(b0, 2)}$ fm です。`], [`$\\pi b_0^2 = ${sig(PI * (b0 * 1e-15) ** 2, 3)}\\ \\mathrm{m^2}$, times $n t = ${sig(5.9e28 * tum * 1e-6, 3)}\\ \\mathrm{m^{-2}}$.`, `$\\pi b_0^2 = ${sig(PI * (b0 * 1e-15) ** 2, 3)}\\ \\mathrm{m^2}$ に $n t = ${sig(5.9e28 * tum * 1e-6, 3)}\\ \\mathrm{m^{-2}}$ を掛けます。`], [`The fraction is $${sig(f, 3)}$, about one in $${Math.round(1 / f).toLocaleString('en')}$: rare, but impossible for a smeared-out atom.`, `割合は $${sig(f, 3)}$、およそ $${Math.round(1 / f).toLocaleString('en')}$ 個に 1 個です。まれですが、電荷が広がった原子では起こりえません。`]],
          set: { tgt: 0, E },
        };
      }
      const t = r.pick(TG), Rc = R12(t[1]) + R12(4), E = (KE * 2 * t[0]) / Rc;
      return {
        q: [`Above what alpha energy does a head-on collision with ${t[2]} ($Z = ${t[0]}$, $A = ${t[1]}$) bring the surfaces into contact, so that Rutherford's law must fail? Take radii $1.2A^{1/3}$ fm for both nuclei and $1.44$ MeV fm; MeV, three significant figures.`, `${t[3]}（$Z = ${t[0]}$、$A = ${t[1]}$）との正面衝突で表面どうしが接し、ラザフォードの法則が破れるのは、アルファ粒子のエネルギーがいくらを超えたときですか。どちらの原子核も半径を $1.2A^{1/3}$ fm とし、$1.44$ MeV fm を使い、MeV で、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: E, rel: 0.006, unit: ['MeV', 'MeV'] },
        hint: ['Set $d$ equal to the sum of the two radii and solve for $E$.', '$d$ を 2 つの半径の和に等しいとおき、$E$ を求めます。'],
        sol: [[`$R = 1.2(${t[1]}^{1/3} + 4^{1/3}) = ${n(Rc, 2)}$ fm.`, `$R = 1.2(${t[1]}^{1/3} + 4^{1/3}) = ${n(Rc, 2)}$ fm です。`], [`$E = 1.44 \\times ${2 * t[0]}/${n(Rc, 2)} = ${sig(E, 3)}$ MeV. Light targets are touched at much lower energy, which is where the first anomalies were seen.`, `$E = 1.44 \\times ${2 * t[0]}/${n(Rc, 2)} = ${sig(E, 3)}$ MeV です。軽い標的ほどずっと低いエネルギーで接触し、最初の異常はそこで見つかりました。`]],
        ...(E <= 40 ? { set: { tgt: t[4], E: Math.round(E * 10) / 10, b: 0 } } : {}),
      };
    },
  ];

  /* ---------------- partial-waves ---------------- */
  // s-wave phase shift of the square well, principal value, units a = 1
  const d0 = (k, g) => { const K = Math.hypot(k, g); let d = Math.atan((k / K) * Math.tan(K)) - k; while (d > PI / 2) d -= PI; while (d <= -PI / 2) d += PI; return d; };
  Q['partial-waves'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.step(1, 8, 0.5), s = (4 * PI * a * a) / 100;
        return {
          q: [`Slow neutrons scatter from an impenetrable sphere of radius $${n(a, 1)}$ fm. What is the cross-section at very low energy? In barns ($1\\ \\mathrm{b} = 100\\ \\mathrm{fm^2}$), three significant figures.`, `遅い中性子が、半径 $${n(a, 1)}$ fm の入り込めない球で散乱されます。非常に低いエネルギーでの断面積はいくらですか。バーン（$1\\ \\mathrm{b} = 100\\ \\mathrm{fm^2}$）で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: s, rel: 0.005, unit: ['b', 'b'] },
          hint: ['At low energy a hard sphere scatters $4\\pi a^2$.', '低いエネルギーでは剛体球は $4\\pi a^2$ を散乱します。'],
          sol: [[`$4\\pi a^2 = 4\\pi \\times ${n(a * a, 2)} = ${sig(4 * PI * a * a, 4)}\\ \\mathrm{fm^2}$.`, `$4\\pi a^2 = 4\\pi \\times ${n(a * a, 2)} = ${sig(4 * PI * a * a, 4)}\\ \\mathrm{fm^2}$ です。`], [`That is $${sig(s, 3)}$ b, four times the geometric shadow $\\pi a^2$.`, `これは $${sig(s, 3)}$ b で、幾何学的な影 $\\pi a^2$ の 4 倍です。`]],
          set: { mode: 1, k: 0.02 },
        };
      }
      if (form === 1) {
        const k = r.step(0.1, 2.5, 0.05);
        return {
          q: [`What is the s-wave phase shift $\\delta_0$ of a hard sphere at $ka = ${n(k, 2)}$? In radians, three decimals.`, `$ka = ${n(k, 2)}$ での剛体球の s 波の位相のずれ $\\delta_0$ はいくらですか。ラジアンで、小数第 3 位まで答えてください。`],
          a: { type: 'num', v: -k, tol: 0.0006, unit: ['rad', 'rad'] },
          hint: ['Outside, $u_0 = \\sin(kr + \\delta_0)$ must vanish at $r = a$.', '外側の $u_0 = \\sin(kr + \\delta_0)$ は $r = a$ で 0 にならなければなりません。'],
          sol: [['$\\sin(ka + \\delta_0) = 0$, so $\\delta_0 = -ka$.', '$\\sin(ka + \\delta_0) = 0$ なので $\\delta_0 = -ka$ です。'], [`$\\delta_0 = ${n(-k, 3)}$: the wave is pushed outward by exactly the radius.`, `$\\delta_0 = ${n(-k, 3)}$ です。波はちょうど半径の分だけ外へ押し出されます。`]],
          set: { mode: 1, k, l: 0 },
        };
      }
      const l = r.int(0, 3), ka = r.step(0.2, 3, 0.1), cap = 4 * (2 * l + 1) / (ka * ka);
      return {
        q: [`What is the most that the partial wave $l = ${l}$ can scatter at $ka = ${n(ka, 1)}$, in units of $\\pi a^2$? Three significant figures.`, `$ka = ${n(ka, 1)}$ で、部分波 $l = ${l}$ が散乱できる最大の断面積は $\\pi a^2$ の何倍ですか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: cap, rel: 0.005 },
        hint: ['$\\sigma_l = \\frac{4\\pi}{k^2}(2l+1)\\sin^2\\delta_l$, and $\\sin^2 \\le 1$.', '$\\sigma_l = \\frac{4\\pi}{k^2}(2l+1)\\sin^2\\delta_l$ で、$\\sin^2 \\le 1$ です。'],
        sol: [[`The ceiling is $4\\pi(2l+1)/k^2 = \\pi a^2 \\times 4 \\times ${2 * l + 1}/${n(ka * ka, 2)}$.`, `上限は $4\\pi(2l+1)/k^2 = \\pi a^2 \\times 4 \\times ${2 * l + 1}/${n(ka * ka, 2)}$ です。`], [`$${sig(cap, 3)}\\,\\pi a^2$, reached only when $\\delta_l = \\pi/2$, at a resonance.`, `$${sig(cap, 3)}\\,\\pi a^2$ で、これに達するのは共鳴で $\\delta_l = \\pi/2$ となるときだけです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.step(0.5, 4, 0.1), k = r.step(0.2, 2, 0.1), d = d0(k, g), s = (4 * Math.sin(d) ** 2) / (k * k), K = Math.hypot(k, g);
        return {
          q: [`A square well with $K_0a = ${n(g, 1)}$ is probed at $ka = ${n(k, 1)}$. Using $\\tan(ka + \\delta_0) = (k/K)\\tan Ka$, find the s-wave cross-section $4\\pi\\sin^2\\delta_0/k^2$ in units of $\\pi a^2$. Three significant figures.`, `$K_0a = ${n(g, 1)}$ の井戸型ポテンシャルを $ka = ${n(k, 1)}$ で調べます。$\\tan(ka + \\delta_0) = (k/K)\\tan Ka$ を使い、s 波の断面積 $4\\pi\\sin^2\\delta_0/k^2$ を $\\pi a^2$ を単位として求めてください。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: s, rel: 0.006 },
          hint: ['$Ka = \\sqrt{(ka)^2 + (K_0a)^2}$; any branch of the arctangent gives the same $\\sin^2\\delta_0$.', '$Ka = \\sqrt{(ka)^2 + (K_0a)^2}$ です。逆正接のどの枝をとっても $\\sin^2\\delta_0$ は同じです。'],
          sol: [[`$Ka = ${n(K, 4)}$ and $(k/K)\\tan Ka = ${n((k / K) * Math.tan(K), 4)}$.`, `$Ka = ${n(K, 4)}$、$(k/K)\\tan Ka = ${n((k / K) * Math.tan(K), 4)}$ です。`], [`$\\delta_0 = ${n(d, 4)}$ (mod $\\pi$), so $\\sin^2\\delta_0 = ${n(Math.sin(d) ** 2, 4)}$.`, `$\\delta_0 = ${n(d, 4)}$（$\\pi$ を法として）なので $\\sin^2\\delta_0 = ${n(Math.sin(d) ** 2, 4)}$ です。`], [`$\\sigma_0 = 4 \\times ${n(Math.sin(d) ** 2, 4)}/${n(k * k, 2)} = ${sig(s, 3)}\\,\\pi a^2$.`, `$\\sigma_0 = 4 \\times ${n(Math.sin(d) ** 2, 4)}/${n(k * k, 2)} = ${sig(s, 3)}\\,\\pi a^2$ です。`]],
          set: { mode: 0, g, k, l: 0 },
        };
      }
      if (form === 1) {
        let g = r.step(0.3, 4.3, 0.1); if (Math.abs(Math.cos(g)) < 0.15) g += 0.3;
        const as = 1 - Math.tan(g) / g, s = 4 * as * as;
        return {
          q: [`For a square well with $K_0a = ${n(g, 1)}$, find the scattering length $a_s = a(1 - \\tan K_0a/K_0a)$ and give the zero-energy cross-section $4\\pi a_s^2$ in units of $\\pi a^2$. Three significant figures.`, `$K_0a = ${n(g, 1)}$ の井戸型ポテンシャルについて、散乱長 $a_s = a(1 - \\tan K_0a/K_0a)$ を求め、エネルギー 0 での断面積 $4\\pi a_s^2$ を $\\pi a^2$ を単位として答えてください。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: s, rel: 0.006 },
          hint: ['At $k \\to 0$ only the s wave scatters, $\\delta_0 \\approx -ka_s$.', '$k \\to 0$ では s 波だけが散乱し、$\\delta_0 \\approx -ka_s$ です。'],
          sol: [[`$\\tan ${n(g, 1)} = ${n(Math.tan(g), 4)}$, so $a_s/a = ${n(as, 4)}$.`, `$\\tan ${n(g, 1)} = ${n(Math.tan(g), 4)}$ なので $a_s/a = ${n(as, 4)}$ です。`], [`$\\sigma = 4(a_s/a)^2\\,\\pi a^2 = ${sig(s, 3)}\\,\\pi a^2$. ${as < 0 ? 'A negative $a_s$ means the well attracts but is too shallow to bind.' : g > PI / 2 ? 'A bound state exists, and $a_s$ is positive.' : 'The well is too shallow to bind.'}`, `$\\sigma = 4(a_s/a)^2\\,\\pi a^2 = ${sig(s, 3)}\\,\\pi a^2$ です。${as < 0 ? '$a_s$ が負なのは、引力はあるが束縛するには浅すぎることを意味します。' : g > PI / 2 ? '束縛状態があり、$a_s$ は正です。' : '井戸は束縛するには浅すぎます。'}`]],
          set: { mode: 0, g, k: 0.02, l: 0 },
        };
      }
      const g = r.step(0.2, 6.9, 0.1), nb = [0.5, 1.5, 2.5, 3.5].filter((m) => g > m * PI).length;
      return {
        q: [`A square well has $K_0a = ${n(g, 1)}$. By Levinson's theorem, what is the s-wave phase shift at zero energy, $\\delta_0(0)$, in units of $\\pi$ (with $\\delta_0 \\to 0$ at high energy)?`, `井戸型ポテンシャルの $K_0a = ${n(g, 1)}$ です。レビンソンの定理によれば、エネルギー 0 での s 波の位相のずれ $\\delta_0(0)$ は $\\pi$ の何倍ですか（高エネルギーで $\\delta_0 \\to 0$ とします）。`],
        a: { type: 'int', v: nb },
        hint: ['Count the s-wave bound states: one appears each time $K_0a$ passes $\\pi/2, 3\\pi/2, \\dots$', 's 波の束縛状態を数えます。$K_0a$ が $\\pi/2, 3\\pi/2, \\dots$ を越えるたびに一つ現れます。'],
        sol: [[`$K_0a/\\pi = ${n(g / PI, 3)}$, so ${nb} of the thresholds $(m - \\tfrac12)\\pi$ lie below it.`, `$K_0a/\\pi = ${n(g / PI, 3)}$ なので、しきい値 $(m - \\tfrac12)\\pi$ のうち ${nb} 個がそれより下にあります。`], [`The well binds ${nb} s state${nb === 1 ? '' : 's'}, so $\\delta_0(0) = ${nb}\\pi$: each bound state adds a half-wavelength inside the well.`, `井戸は s 状態を ${nb} 個束縛するので、$\\delta_0(0) = ${nb}\\pi$ です。束縛状態が一つ増えるごとに、井戸の中に半波長が一つ加わります。`]],
        set: { mode: 0, g, l: 0, k: 0.02 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['For an attractive square well of radius $a = 1$, write the scattering length $a_s$ as a function of the well strength $g = K_0a$.', '半径 $a = 1$ の引力の井戸型ポテンシャルについて、散乱長 $a_s$ を井戸の強さ $g = K_0a$ の関数として書いてください。'],
        a: { type: 'expr', v: '1 - tan(g)/g', vars: ['g'], dom: { g: [0.2, 1.4] }, lhs: ['$a_s =$', '$a_s =$'] },
        hint: ['At zero energy the inside solution is $\\sin(gr)$ and the outside one is the straight line $r - a_s$; match $u\'/u$ at $r = 1$.', 'エネルギー 0 では内側の解は $\\sin(gr)$、外側の解は直線 $r - a_s$ です。$r = 1$ で $u\'/u$ をそろえます。'],
        sol: [['Inside $u\'/u = g\\cot g$; outside $u\'/u = 1/(1 - a_s)$.', '内側では $u\'/u = g\\cot g$、外側では $u\'/u = 1/(1 - a_s)$ です。'], ['Equating, $1 - a_s = \\tan g/g$, so $a_s = 1 - \\tan g/g$.', '等しいとおくと $1 - a_s = \\tan g/g$ なので、$a_s = 1 - \\tan g/g$ です。'], ['It diverges at $g = \\pi/2$, exactly where the first bound state appears.', 'これは $g = \\pi/2$ で発散し、そこはちょうど最初の束縛状態が現れるところです。']],
        set: { mode: 0, l: 0, k: 0.02 },
      };
      if (form === 1) {
        const Er = r.step(0.2, 2, 0.1), G = r.step(0.05, 0.4, 0.05), l = r.int(0, 2), E = Math.round((Er + r.pick([-1, -0.5, 0, 0.5, 1]) * G) * 1000) / 1000, k2 = E;
        const s = (4 / k2) * (2 * l + 1) * ((G * G) / 4) / ((E - Er) ** 2 + (G * G) / 4);
        return {
          q: [`A resonance in the partial wave $l = ${l}$ sits at $E_r = ${n(Er, 1)}$ with width $\\Gamma = ${n(G, 2)}$ (units $\\hbar^2/2ma^2$, so $E = (ka)^2$). What is $\\sigma_l$ at $E = ${n(E, 3)}$ in units of $\\pi a^2$, by the Breit–Wigner formula? Three significant figures.`, `部分波 $l = ${l}$ の共鳴が $E_r = ${n(Er, 1)}$ にあり、幅は $\\Gamma = ${n(G, 2)}$ です（単位 $\\hbar^2/2ma^2$、したがって $E = (ka)^2$）。ブライト・ウィグナーの式で、$E = ${n(E, 3)}$ での $\\sigma_l$ は $\\pi a^2$ の何倍ですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: s, rel: 0.006 },
          hint: ['$\\sigma_l = \\frac{4\\pi}{k^2}(2l+1)\\frac{\\Gamma^2/4}{(E - E_r)^2 + \\Gamma^2/4}$.', '$\\sigma_l = \\frac{4\\pi}{k^2}(2l+1)\\frac{\\Gamma^2/4}{(E - E_r)^2 + \\Gamma^2/4}$ です。'],
          sol: [[`$(ka)^2 = ${n(E, 3)}$ and the Lorentzian factor is $${n(((G * G) / 4) / ((E - Er) ** 2 + (G * G) / 4), 4)}$.`, `$(ka)^2 = ${n(E, 3)}$、ローレンツ型の因子は $${n(((G * G) / 4) / ((E - Er) ** 2 + (G * G) / 4), 4)}$ です。`], [`$\\sigma_l = 4 \\times ${2 * l + 1}/${n(E, 3)} \\times$ that $= ${sig(s, 3)}\\,\\pi a^2$; ${Math.abs(E - Er) < 1e-9 ? 'here, at the peak, it is the full ceiling.' : 'off the peak it falls as a Lorentzian.'}`, `$\\sigma_l = 4 \\times ${2 * l + 1}/${n(E, 3)} \\times$ その因子 $= ${sig(s, 3)}\\,\\pi a^2$ です。${Math.abs(E - Er) < 1e-9 ? 'ここはピークなので、上限そのものです。' : 'ピークから離れると、ローレンツ型で下がります。'}`]],
        };
      }
      const l = r.int(1, 2), aFm = r.step(1.5, 4, 0.5), x = l === 1 ? PI : 4.493409457909064, V = (HC * HC * x * x) / (2 * 939.6 * aFm * aFm);
      return {
        q: [`How deep must a square well of radius $${n(aFm, 1)}$ fm be to just bind a neutron ($mc^2 = 939.6$ MeV) in a state with $l = ${l}$? A bound state with angular momentum $l$ appears when $j_{l-1}(K_0a) = 0$. Use $\\hbar c = 197.3$ MeV fm; MeV, three significant figures.`, `半径 $${n(aFm, 1)}$ fm の井戸型ポテンシャルが、中性子（$mc^2 = 939.6$ MeV）を $l = ${l}$ の状態にちょうど束縛するには、どれだけの深さが必要ですか。角運動量 $l$ の束縛状態は $j_{l-1}(K_0a) = 0$ のときに現れます。$\\hbar c = 197.3$ MeV fm を使い、MeV で、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: V, rel: 0.006, unit: ['MeV', 'MeV'] },
        hint: [l === 1 ? 'The first zero of $j_0(x) = \\sin x/x$ is $x = \\pi$.' : 'The first zero of $j_1(x)$ is $x = 4.4934$.', l === 1 ? '$j_0(x) = \\sin x/x$ の最初の零点は $x = \\pi$ です。' : '$j_1(x)$ の最初の零点は $x = 4.4934$ です。'],
        sol: [[`$K_0a = ${n(x, 4)}$, and $V_0 = \\hbar^2K_0^2/2m = (\\hbar c)^2(K_0a)^2/(2mc^2a^2)$.`, `$K_0a = ${n(x, 4)}$ で、$V_0 = \\hbar^2K_0^2/2m = (\\hbar c)^2(K_0a)^2/(2mc^2a^2)$ です。`], [`$V_0 = 197.3^2 \\times ${n(x * x, 3)}/(2 \\times 939.6 \\times ${n(aFm * aFm, 2)}) = ${sig(V, 3)}$ MeV. Slightly shallower, the state survives as a resonance behind the centrifugal barrier.`, `$V_0 = 197.3^2 \\times ${n(x * x, 3)}/(2 \\times 939.6 \\times ${n(aFm * aFm, 2)}) = ${sig(V, 3)}$ MeV です。少し浅いと、この状態は遠心力の障壁の内側の共鳴として残ります。`]],
        set: { mode: 0, l, g: Math.round((x - 0.06) * 100) / 100 },
      };
    },
  ];

  /* ---------------- born-form-factor ---------------- */
  Q['born-form-factor'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const E = r.step(100, 1000, 10), th = r.step(5, 120, 5), k = E / HC, q = 2 * k * Math.sin((th * DEG) / 2);
        return {
          q: [`An electron of $${E}$ MeV scatters through $${th}^\\circ$. What is the momentum transfer $q = 2k\\sin(\\theta/2)$ with $k = E/\\hbar c$? Use $\\hbar c = 197.3$ MeV fm; in fm$^{-1}$, three significant figures.`, `$${E}$ MeV の電子が $${th}^\\circ$ 散乱されます。運動量移行 $q = 2k\\sin(\\theta/2)$（$k = E/\\hbar c$）はいくらですか。$\\hbar c = 197.3$ MeV fm を使い、fm$^{-1}$ で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: q, rel: 0.005, unit: ['fm⁻¹', 'fm⁻¹'] },
          hint: ['For an ultra-relativistic electron $pc = E$.', '超相対論的な電子では $pc = E$ です。'],
          sol: [[`$k = ${E}/197.3 = ${n(k, 4)}$ fm$^{-1}$.`, `$k = ${E}/197.3 = ${n(k, 4)}$ fm$^{-1}$ です。`], [`$q = 2 \\times ${n(k, 4)} \\times \\sin ${n(th / 2, 1)}^\\circ = ${sig(q, 3)}$ fm$^{-1}$.`, `$q = 2 \\times ${n(k, 4)} \\times \\sin ${n(th / 2, 1)}^\\circ = ${sig(q, 3)}$ fm$^{-1}$ です。`]],
          set: { E },
        };
      }
      if (form === 1) {
        const q1 = r.step(0.5, 2.5, 0.05), R = 4.4934 / q1;
        return {
          q: [`The form factor of a uniformly charged sphere first vanishes at $q_1 = ${n(q1, 2)}$ fm$^{-1}$. What is its radius? In fm, three significant figures.`, `一様に帯電した球の形状因子が、最初に $q_1 = ${n(q1, 2)}$ fm$^{-1}$ で 0 になります。半径はいくらですか。fm で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: R, rel: 0.005, unit: ['fm', 'fm'] },
          hint: ['The first zero is at $q_1R = 4.4934$, the first root of $\\tan x = x$.', '最初の零点は $q_1R = 4.4934$ で、$\\tan x = x$ の最初の解です。'],
          sol: [[`$R = 4.4934/${n(q1, 2)}$.`, `$R = 4.4934/${n(q1, 2)}$ です。`], [`$R = ${sig(R, 3)}$ fm: a larger object puts its first zero at smaller $q$.`, `$R = ${sig(R, 3)}$ fm です。大きな物体ほど、最初の零点は小さな $q$ に来ます。`]],
          ...(R >= 1.5 && R <= 9 ? { set: { shape: 0, R: Math.round(R * 20) / 20 } } : {}),
        };
      }
      const R = r.step(2, 8, 0.1), rms = Math.sqrt(0.6) * R;
      return {
        q: [`What is the rms radius $\\sqrt{\\langle r^2\\rangle}$ of a uniformly charged sphere of radius $${n(R, 1)}$ fm? In fm, three significant figures.`, `半径 $${n(R, 1)}$ fm の一様に帯電した球の rms 半径 $\\sqrt{\\langle r^2\\rangle}$ はいくらですか。fm で、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: rms, rel: 0.005, unit: ['fm', 'fm'] },
        hint: ['$\\langle r^2\\rangle = \\int_0^R r^4\\,dr \\big/ \\int_0^R r^2\\,dr$.', '$\\langle r^2\\rangle = \\int_0^R r^4\\,dr \\big/ \\int_0^R r^2\\,dr$ です。'],
        sol: [['$\\langle r^2\\rangle = (R^5/5)/(R^3/3) = \\tfrac35R^2$.', '$\\langle r^2\\rangle = (R^5/5)/(R^3/3) = \\tfrac35R^2$ です。'], [`$\\sqrt{0.6} \\times ${n(R, 1)} = ${sig(rms, 3)}$ fm, the radius that fixes how fast $F$ falls from 1 at small $q$.`, `$\\sqrt{0.6} \\times ${n(R, 1)} = ${sig(rms, 3)}$ fm です。小さな $q$ で $F$ が 1 からどれだけ速く下がるかを決めるのは、この半径です。`]],
        set: { shape: 0, R },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const E = r.step(200, 800, 50), R = r.step(3, 7.5, 0.5), q1 = 4.4934 / R, k = E / HC, th = (2 * Math.asin(q1 / (2 * k))) / DEG;
        return {
          q: [`Electrons of $${E}$ MeV scatter from a uniformly charged sphere of radius $${n(R, 1)}$ fm. At what angle is the first diffraction minimum? Use $\\hbar c = 197.3$ MeV fm; degrees, one decimal.`, `$${E}$ MeV の電子が、半径 $${n(R, 1)}$ fm の一様に帯電した球で散乱されます。最初の回折の極小は何度に現れますか。$\\hbar c = 197.3$ MeV fm を使い、度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: th, tol: 0.06, unit: ['°', '°'] },
          hint: ['First zero at $q_1 = 4.4934/R$; then invert $q = 2k\\sin(\\theta/2)$.', '最初の零点は $q_1 = 4.4934/R$ です。次に $q = 2k\\sin(\\theta/2)$ を逆に解きます。'],
          sol: [[`$q_1 = ${n(q1, 4)}$ fm$^{-1}$, $k = ${n(k, 4)}$ fm$^{-1}$.`, `$q_1 = ${n(q1, 4)}$ fm$^{-1}$、$k = ${n(k, 4)}$ fm$^{-1}$ です。`], [`$\\theta_1 = 2\\arcsin(${n(q1, 4)}/${n(2 * k, 4)}) = ${n(th, 1)}^\\circ$.`, `$\\theta_1 = 2\\arcsin(${n(q1, 4)}/${n(2 * k, 4)}) = ${n(th, 1)}^\\circ$ です。`]],
          set: { shape: 0, R, E },
        };
      }
      if (form === 1) {
        const mu = r.step(0.2, 2, 0.1), q = r.step(0.2, 3, 0.1), ratio = ((q * q) / (q * q + mu * mu)) ** 2;
        return {
          q: [`In the Born approximation a Yukawa potential $V_0e^{-\\mu r}/r$ with $\\mu = ${n(mu, 1)}$ fm$^{-1}$ scatters like a screened Coulomb potential. At $q = ${n(q, 1)}$ fm$^{-1}$, what is the ratio of its $d\\sigma/d\\Omega$ to the unscreened Rutherford value with the same $V_0$? Three significant figures.`, `ボルン近似では、$\\mu = ${n(mu, 1)}$ fm$^{-1}$ の湯川ポテンシャル $V_0e^{-\\mu r}/r$ は遮蔽されたクーロンポテンシャルのように散乱します。$q = ${n(q, 1)}$ fm$^{-1}$ で、同じ $V_0$ の遮蔽のないラザフォードの値に対する $d\\sigma/d\\Omega$ の比はいくらですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: ratio, rel: 0.005 },
          hint: ['$f_{\\rm B} \\propto 1/(q^2 + \\mu^2)$, against $1/q^2$ for Coulomb.', '$f_{\\rm B} \\propto 1/(q^2 + \\mu^2)$ で、クーロンでは $1/q^2$ です。'],
          sol: [[`The amplitude ratio is $q^2/(q^2 + \\mu^2) = ${n(q * q, 2)}/${n(q * q + mu * mu, 2)}$.`, `振幅の比は $q^2/(q^2 + \\mu^2) = ${n(q * q, 2)}/${n(q * q + mu * mu, 2)}$ です。`], [`Squared, $${sig(ratio, 3)}$: screening matters only for $q \\lesssim \\mu$, that is at small angles.`, `2 乗して $${sig(ratio, 3)}$ です。遮蔽が効くのは $q \\lesssim \\mu$、つまり小さい角度のときだけです。`]],
        };
      }
      const R = r.step(1.5, 4, 0.1), q = r.step(0.2, 1.5, 0.1), s2 = (R * R) / 5, F = Math.exp(-(q * q * s2) / 2), rms = Math.sqrt(0.6) * R;
      return {
        q: [`A Gaussian charge distribution has rms radius $${n(rms, 3)}$ fm. Its form factor is $F = e^{-q^2\\langle r^2\\rangle/6}$. What is $|F|^2$ at $q = ${n(q, 1)}$ fm$^{-1}$? Three significant figures.`, `ガウス型の電荷分布の rms 半径は $${n(rms, 3)}$ fm です。形状因子は $F = e^{-q^2\\langle r^2\\rangle/6}$ です。$q = ${n(q, 1)}$ fm$^{-1}$ での $|F|^2$ はいくらですか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: F * F, rel: 0.005 },
        hint: ['$|F|^2 = e^{-q^2\\langle r^2\\rangle/3}$.', '$|F|^2 = e^{-q^2\\langle r^2\\rangle/3}$ です。'],
        sol: [[`$q^2\\langle r^2\\rangle/3 = ${n(q * q, 2)} \\times ${n(rms * rms, 3)}/3 = ${n((q * q * rms * rms) / 3, 4)}$.`, `$q^2\\langle r^2\\rangle/3 = ${n(q * q, 2)} \\times ${n(rms * rms, 3)}/3 = ${n((q * q * rms * rms) / 3, 4)}$ です。`], [`$|F|^2 = ${sig(F * F, 3)}$. It never reaches zero: there is no edge to diffract from.`, `$|F|^2 = ${sig(F * F, 3)}$ です。0 にはなりません。回折を起こす縁がないからです。`]],
        set: { shape: 2, R },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the form factor of a uniformly charged sphere as a function of $x = qR$, normalised so that $F(0) = 1$.', '一様に帯電した球の形状因子を、$F(0) = 1$ と規格化して、$x = qR$ の関数として書いてください。'],
        a: { type: 'expr', v: '3*(sin(x)-x*cos(x))/x^3', vars: ['x'], dom: { x: [0.5, 6] }, lhs: ['$F =$', '$F =$'] },
        hint: ['$F = \\frac{3}{R^3}\\int_0^R \\frac{\\sin qr}{qr}r^2\\,dr$; integrate $r\\sin qr$ by parts.', '$F = \\frac{3}{R^3}\\int_0^R \\frac{\\sin qr}{qr}r^2\\,dr$ です。$r\\sin qr$ を部分積分します。'],
        sol: [['$\\int_0^R r\\sin(qr)\\,dr = (\\sin qR - qR\\cos qR)/q^2$.', '$\\int_0^R r\\sin(qr)\\,dr = (\\sin qR - qR\\cos qR)/q^2$ です。'], ['Multiplying by $3/(qR^3)$ gives $F = 3(\\sin x - x\\cos x)/x^3 = 3j_1(x)/x$.', '$3/(qR^3)$ を掛けると $F = 3(\\sin x - x\\cos x)/x^3 = 3j_1(x)/x$ です。'], ['Near zero it is $1 - x^2/10$, and its zeros are the roots of $\\tan x = x$.', '0 の近くでは $1 - x^2/10$ で、零点は $\\tan x = x$ の解です。']],
        set: { shape: 0 },
      };
      if (form === 1) {
        const A = r.pick([12, 16, 40, 58, 90, 120, 197, 208]), R = R12(A), th = r.pick([20, 30, 40, 50, 60]), q1 = 4.4934 / R, E = (q1 * HC) / (2 * Math.sin((th * DEG) / 2));
        return {
          q: [`Treat a nucleus with $A = ${A}$ as a uniform sphere of radius $1.2A^{1/3}$ fm. What electron energy puts the first diffraction minimum at $${th}^\\circ$? Use $\\hbar c = 197.3$ MeV fm; MeV, three significant figures.`, `$A = ${A}$ の原子核を、半径 $1.2A^{1/3}$ fm の一様な球とみなします。最初の回折の極小を $${th}^\\circ$ に置くには、電子のエネルギーをいくらにすればよいですか。$\\hbar c = 197.3$ MeV fm を使い、MeV で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: E, rel: 0.006, unit: ['MeV', 'MeV'] },
          hint: ['Set $2k\\sin(\\theta/2) = 4.4934/R$ and solve for $E = \\hbar ck$.', '$2k\\sin(\\theta/2) = 4.4934/R$ とおき、$E = \\hbar ck$ を求めます。'],
          sol: [[`$R = 1.2 \\times ${A}^{1/3} = ${n(R, 3)}$ fm, so $q_1 = ${n(q1, 4)}$ fm$^{-1}$.`, `$R = 1.2 \\times ${A}^{1/3} = ${n(R, 3)}$ fm なので、$q_1 = ${n(q1, 4)}$ fm$^{-1}$ です。`], [`$k = q_1/(2\\sin ${th / 2}^\\circ) = ${n(q1 / (2 * Math.sin((th * DEG) / 2)), 4)}$ fm$^{-1}$.`, `$k = q_1/(2\\sin ${th / 2}^\\circ) = ${n(q1 / (2 * Math.sin((th * DEG) / 2)), 4)}$ fm$^{-1}$ です。`], [`$E = 197.3k = ${sig(E, 3)}$ MeV: lighter nuclei need harder beams.`, `$E = 197.3k = ${sig(E, 3)}$ MeV です。軽い原子核ほど高いエネルギーのビームが必要です。`]],
          ...(E >= 100 && E <= 1000 ? { set: { shape: 0, R: Math.round(R * 20) / 20, E: Math.round(E / 10) * 10 } } : {}),
        };
      }
      const mu = r.step(0.5, 3, 0.5);
      return {
        q: [`In the Born approximation (units $2m/\\hbar^2 = 1$) a Yukawa potential $V_0e^{-\\mu r}/r$ with $V_0 = 1$ and $\\mu = ${n(mu, 1)}$ has amplitude $f(q) = -\\frac1q\\int_0^\\infty rV(r)\\sin(qr)\\,dr$. Write $f$ as a function of $q$.`, `ボルン近似（単位 $2m/\\hbar^2 = 1$）で、$V_0 = 1$、$\\mu = ${n(mu, 1)}$ の湯川ポテンシャル $V_0e^{-\\mu r}/r$ の振幅は $f(q) = -\\frac1q\\int_0^\\infty rV(r)\\sin(qr)\\,dr$ です。$f$ を $q$ の関数として書いてください。`],
        a: { type: 'expr', v: `-1/(q^2+${mu * mu})`, vars: ['q'], dom: { q: [0.3, 3] }, lhs: ['$f =$', '$f =$'] },
        hint: ['$\\int_0^\\infty e^{-\\mu r}\\sin(qr)\\,dr = q/(\\mu^2 + q^2)$.', '$\\int_0^\\infty e^{-\\mu r}\\sin(qr)\\,dr = q/(\\mu^2 + q^2)$ です。'],
        sol: [['$rV(r) = e^{-\\mu r}$, so the integral is $q/(\\mu^2 + q^2)$.', '$rV(r) = e^{-\\mu r}$ なので、積分は $q/(\\mu^2 + q^2)$ です。'], [`$f = -1/(q^2 + ${n(mu * mu, 2)})$. As $\\mu \\to 0$ it becomes $-1/q^2$, whose square is Rutherford's law.`, `$f = -1/(q^2 + ${n(mu * mu, 2)})$ です。$\\mu \\to 0$ で $-1/q^2$ となり、その 2 乗がラザフォードの法則です。`]],
      };
    },
  ];
})();
