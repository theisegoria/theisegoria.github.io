'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180, C = 299.792458;   // c in m/us, so lambda (m) = C / f (MHz)
  const KL = 5.708e-54;   // e^2 / (6 pi eps0 c^3) in W s^4 / m^2
  const peak = (b) => Math.acos((Math.sqrt(1 + 15 * b * b) - 1) / (3 * b));

  /* ---------------- accelerated-charge ---------------- */
  Q['accelerated-charge'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b = r.step(0.1, 0.9, 0.02), g = 1 / Math.sqrt(1 - b * b);
        return {
          q: [`What is the Lorentz factor $\\gamma$ of a charge moving at $\\beta = ${n(b, 2)}$? Three decimals.`, `$\\beta = ${n(b, 2)}$ で動く電荷のローレンツ因子 $\\gamma$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: g, tol: 0.0006 },
          hint: ['$\\gamma = 1/\\sqrt{1 - \\beta^2}$.', '$\\gamma = 1/\\sqrt{1 - \\beta^2}$ です。'],
          sol: [[`$1 - \\beta^2 = ${n(1 - b * b, 4)}$.`, `$1 - \\beta^2 = ${n(1 - b * b, 4)}$ です。`], [`$\\gamma = ${n(g, 3)}$, so acceleration along the motion radiates $\\gamma^6 = ${sig(g ** 6, 3)}$ times the slow-charge power.`, `$\\gamma = ${n(g, 3)}$ で、運動方向の加速による放射は、遅い電荷の場合の $\\gamma^6 = ${sig(g ** 6, 3)}$ 倍になります。`]],
          set: { beta: b },
        };
      }
      if (form === 1) {
        const k = r.int(2, 9);
        return {
          q: [`A slow charge is shaken with $${k}$ times the acceleration. By what factor does the radiated power grow?`, `遅い電荷を $${k}$ 倍の加速度で揺らします。放射パワーは何倍になりますか。`],
          a: { type: 'int', v: k * k },
          hint: ['Larmor: $P \\propto a^2$.', 'ラーモアの式で $P \\propto a^2$ です。'],
          sol: [['The radiation field is proportional to the acceleration, and power goes as the field squared.', '放射場は加速度に比例し、パワーは場の 2 乗に比例します。'], [`$${k}^2 = ${k * k}$.`, `$${k}^2 = ${k * k}$ です。`]],
        };
      }
      const t = r.step(0.5, 20, 0.5), R = 0.299792458 * t;
      return {
        q: [`A charge is stopped abruptly. How far has the kink in its field lines travelled $${n(t, 1)}$ ns later? In metres, three significant figures.`, `電荷を急に止めます。$${n(t, 1)}$ ns 後に、力線の折れ目はどこまで進んでいますか。m で、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: R, rel: 0.005, unit: ['m', 'm'] },
        hint: ['The change spreads at $c = 0.2998$ m/ns.', '変化は $c = 0.2998$ m/ns で広がります。'],
        sol: [[`$R = ct = 0.2998 \\times ${n(t, 1)}$.`, `$R = ct = 0.2998 \\times ${n(t, 1)}$ です。`], [`$R = ${sig(R, 3)}$ m. Beyond that sphere the field still points at where the charge would have been.`, `$R = ${sig(R, 3)}$ m です。この球面の外では、場はまだ電荷がいたはずの位置を向いています。`]],
        set: { mode: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const e = r.int(15, 22), m = r.pick([1, 2, 3, 5, 8]), a = m * 10 ** e, Pw = KL * a * a;
        return {
          q: [`A slow electron has acceleration $${m} \\times 10^{${e}}\\ \\mathrm{m/s^2}$. Using $P = (5.708 \\times 10^{-54})\\,a^2$ W, what power does it radiate? Three significant figures.`, `遅い電子の加速度が $${m} \\times 10^{${e}}\\ \\mathrm{m/s^2}$ です。$P = (5.708 \\times 10^{-54})\\,a^2$ W を使うと、放射パワーはいくらですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: Pw, rel: 0.005, unit: ['W', 'W'] },
          hint: ['Square the acceleration first.', 'まず加速度を 2 乗します。'],
          sol: [[`$a^2 = ${m * m} \\times 10^{${2 * e}}\\ \\mathrm{m^2/s^4}$.`, `$a^2 = ${m * m} \\times 10^{${2 * e}}\\ \\mathrm{m^2/s^4}$ です。`], [`$P = 5.708 \\times 10^{-54} \\times ${m * m} \\times 10^{${2 * e}} = ${sig(Pw, 3)}$ W, the constant being $e^2/6\\pi\\varepsilon_0c^3$.`, `$P = 5.708 \\times 10^{-54} \\times ${m * m} \\times 10^{${2 * e}} = ${sig(Pw, 3)}$ W です。定数は $e^2/6\\pi\\varepsilon_0c^3$ です。`]],
        };
      }
      if (form === 1) {
        const b = r.step(0.05, 0.45, 0.01), th = peak(b) / DEG;
        return {
          q: [`A charge moving at $\\beta = ${n(b, 2)}$ is accelerated along its motion. The power per solid angle is $\\propto \\sin^2\\theta/(1 - \\beta\\cos\\theta)^5$, greatest where $\\cos\\theta = (\\sqrt{1 + 15\\beta^2} - 1)/3\\beta$. What is that angle? In degrees, one decimal.`, `$\\beta = ${n(b, 2)}$ で動く電荷を、運動の方向に加速します。立体角あたりのパワーは $\\propto \\sin^2\\theta/(1 - \\beta\\cos\\theta)^5$ で、$\\cos\\theta = (\\sqrt{1 + 15\\beta^2} - 1)/3\\beta$ のとき最大です。その角はいくらですか。度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: th, tol: 0.06, unit: ['°', '°'] },
          hint: ['Evaluate the square root, then take the inverse cosine.', '平方根を計算してから、逆余弦をとります。'],
          sol: [[`$\\sqrt{1 + 15 \\times ${n(b, 2)}^2} = ${n(Math.sqrt(1 + 15 * b * b), 4)}$, so $\\cos\\theta = ${n(Math.cos(peak(b)), 4)}$.`, `$\\sqrt{1 + 15 \\times ${n(b, 2)}^2} = ${n(Math.sqrt(1 + 15 * b * b), 4)}$ なので、$\\cos\\theta = ${n(Math.cos(peak(b)), 4)}$ です。`], [`$\\theta = ${n(th, 1)}^\\circ$: the lobes lean forward from $90^\\circ$ as the charge moves faster.`, `$\\theta = ${n(th, 1)}^\\circ$ です。電荷が速いほど、ローブは $90^\\circ$ から前へ傾きます。`]],
          set: { mode: 0, beta: Math.round(2 * b * 50) / 50 },
        };
      }
      const b = r.step(0.3, 0.9, 0.05), g6 = 1 / (1 - b * b) ** 3;
      return {
        q: [`For the same acceleration along its motion, how many times more power does a charge at $\\beta = ${n(b, 2)}$ radiate than a slow one? Three significant figures.`, `運動の方向に同じ加速度を与えるとき、$\\beta = ${n(b, 2)}$ の電荷は遅い電荷の何倍のパワーを放射しますか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: g6, rel: 0.005 },
        hint: ['The factor is $\\gamma^6 = (1 - \\beta^2)^{-3}$.', '倍率は $\\gamma^6 = (1 - \\beta^2)^{-3}$ です。'],
        sol: [[`$1 - \\beta^2 = ${n(1 - b * b, 4)}$.`, `$1 - \\beta^2 = ${n(1 - b * b, 4)}$ です。`], [`$\\gamma^6 = ${n(1 - b * b, 4)}^{-3} = ${sig(g6, 3)}$.`, `$\\gamma^6 = ${n(1 - b * b, 4)}^{-3} = ${sig(g6, 3)}$ です。`]],
        set: { beta: Math.round(b * 50) / 50 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['A charge moving at speed $b$ (in units of $c$) is accelerated along its motion, radiating $\\propto \\sin^2\\theta/(1 - b\\cos\\theta)^5$. Write $\\cos\\theta_{\\max}$ as a function of $b$.', '速さ $b$（$c$ を単位とする）で動く電荷を運動の方向に加速すると、$\\propto \\sin^2\\theta/(1 - b\\cos\\theta)^5$ で放射します。$\\cos\\theta_{\\max}$ を $b$ の関数として書いてください。'],
        a: { type: 'expr', v: '(sqrt(1+15*b^2)-1)/(3*b)', vars: ['b'], dom: { b: [0.1, 0.9] }, lhs: ['$\\cos\\theta_{\\max} =$', '$\\cos\\theta_{\\max} =$'] },
        hint: ['Differentiate with respect to $\\cos\\theta$ and solve the quadratic.', '$\\cos\\theta$ で微分し、2 次方程式を解きます。'],
        sol: [['With $x = \\cos\\theta$, maximise $(1 - x^2)(1 - bx)^{-5}$: the derivative vanishes when $-2x(1 - bx) + 5b(1 - x^2) = 0$.', '$x = \\cos\\theta$ として $(1 - x^2)(1 - bx)^{-5}$ を最大にします。導関数が 0 になるのは $-2x(1 - bx) + 5b(1 - x^2) = 0$ のときです。'], ['That is $3bx^2 + 2x - 5b = 0$, with the root $x = (\\sqrt{1 + 15b^2} - 1)/3b$ in $[0, 1]$.', 'これは $3bx^2 + 2x - 5b = 0$ で、$[0, 1]$ にある解は $x = (\\sqrt{1 + 15b^2} - 1)/3b$ です。'], ['As $b \\to 0$ it tends to 0 (broadside); as $b \\to 1$ it tends to 1 (straight ahead).', '$b \\to 0$ で 0（真横）、$b \\to 1$ で 1（正面）に近づきます。']],
      };
      if (form === 1) {
        const F = r.pick([2, 3, 5, 8, 10, 20, 50, 100, 200, 1000]), b = Math.sqrt(1 - Math.pow(F, -1 / 3));
        return {
          q: [`At what speed $\\beta$ does acceleration along the motion radiate $${F}$ times the slow-charge power? Three decimals.`, `運動方向の加速による放射が、遅い電荷の場合の $${F}$ 倍になるのは、速さ $\\beta$ がいくらのときですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: b, tol: 0.0006 },
          hint: ['Solve $(1 - \\beta^2)^{-3} = $ the factor.', '$(1 - \\beta^2)^{-3} = $ 倍率 を解きます。'],
          sol: [[`$1 - \\beta^2 = ${F}^{-1/3} = ${n(Math.pow(F, -1 / 3), 4)}$.`, `$1 - \\beta^2 = ${F}^{-1/3} = ${n(Math.pow(F, -1 / 3), 4)}$ です。`], [`$\\beta = ${n(b, 3)}$. The sixth power is why linear accelerators lose almost nothing to radiation until $\\gamma$ is enormous, while what they do lose rises steeply.`, `$\\beta = ${n(b, 3)}$ です。6 乗であるため、線形加速器は $\\gamma$ が非常に大きくなるまで放射でほとんど失いませんが、失う分は急に増えます。`]],
          ...(b <= 0.9 ? { set: { beta: Math.round(b * 50) / 50 } } : {}),
        };
      }
      const k = r.int(2, 6);
      return {
        q: [`The radiation shell from a brief acceleration has reached radius $r$. When it reaches $${k}r$, by what factor has the energy it carries per unit area of the shell changed? Give the factor as a fraction.`, `短い加速による放射の殻が半径 $r$ に達しています。殻が $${k}r$ に達したとき、殻の単位面積あたりに運ぶエネルギーは何倍になっていますか。分数で答えてください。`],
        a: { type: 'num', v: 1 / (k * k), rel: 0.002, show: `\\tfrac{1}{${k * k}}` },
        hint: ['The transverse field falls as $1/r$ and the energy density as its square.', '横向きの場は $1/r$ で弱まり、エネルギー密度はその 2 乗に比例します。'],
        sol: [[`The field is $1/${k}$ as strong, so the energy density is $1/${k * k}$.`, `場は $1/${k}$ になるので、エネルギー密度は $1/${k * k}$ です。`], [`The shell keeps its thickness and its area is $${k * k}$ times larger, so the total energy in it is unchanged: that is what distinguishes radiation from the $1/r^2$ field.`, `殻の厚さは変わらず、面積は $${k * k}$ 倍なので、殻の中の全エネルギーは変わりません。これが、放射を $1/r^2$ の場と区別する点です。`]],
      };
    },
  ];

  /* ---------------- dipole-pattern ---------------- */
  Q['dipole-pattern'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const f = r.step(20, 1000, 10), Lm = C / f / 2;
        return {
          q: [`How long is a half-wave dipole for $${f}$ MHz? In metres, three significant figures. Take $c = 299.8$ m per microsecond.`, `$${f}$ MHz 用の半波長ダイポールの長さはいくらですか。m で、有効数字 3 桁で答えてください。$c = 299.8$ m/μs とします。`],
          a: { type: 'num', v: Lm, rel: 0.004, unit: ['m', 'm'] },
          hint: ['$\\lambda = c/f$, and the antenna is half of that.', '$\\lambda = c/f$ で、アンテナはその半分です。'],
          sol: [[`$\\lambda = 299.8/${f} = ${sig(C / f, 4)}$ m.`, `$\\lambda = 299.8/${f} = ${sig(C / f, 4)}$ m です。`], [`$L = \\lambda/2 = ${sig(Lm, 3)}$ m.`, `$L = \\lambda/2 = ${sig(Lm, 3)}$ m です。`]],
          set: { len: 0.5, f },
        };
      }
      if (form === 1) {
        const l = r.step(0.02, 0.15, 0.01), R = 20 * PI * PI * l * l;
        return {
          q: [`A short dipole has length $L = ${n(l, 2)}\\lambda$. What is its radiation resistance $20\\pi^2(L/\\lambda)^2$? In ohms, three significant figures.`, `短いダイポールの長さが $L = ${n(l, 2)}\\lambda$ です。放射抵抗 $20\\pi^2(L/\\lambda)^2$ はいくらですか。Ω で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: R, rel: 0.005, unit: ['Ω', 'Ω'] },
          hint: ['$20\\pi^2 = 197.4$.', '$20\\pi^2 = 197.4$ です。'],
          sol: [[`$197.4 \\times ${n(l, 2)}^2 = ${sig(R, 3)}\\ \\Omega$.`, `$197.4 \\times ${n(l, 2)}^2 = ${sig(R, 3)}\\ \\Omega$ です。`], ['That is small beside the loss resistance of real wire and matching parts, which is why short antennas are inefficient.', 'これは実際の線や整合回路の損失抵抗に比べて小さく、短いアンテナの効率が低い理由です。']],
          ...(l >= 0.05 ? { set: { len: l } } : {}),
        };
      }
      const Dv = r.step(1.5, 20, 0.1), dbi = 10 * Math.log10(Dv);
      return {
        q: [`An antenna has directivity $${n(Dv, 1)}$. What is that in dBi? Two decimals.`, `あるアンテナの指向性は $${n(Dv, 1)}$ です。dBi ではいくらですか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: dbi, tol: 0.006, unit: ['dBi', 'dBi'] },
        hint: ['$10\\log_{10}D$.', '$10\\log_{10}D$ です。'],
        sol: [[`$10\\log_{10}${n(Dv, 1)} = ${n(dbi, 2)}$ dBi.`, `$10\\log_{10}${n(Dv, 1)} = ${n(dbi, 2)}$ dBi です。`], ['The reference is an imaginary antenna that radiates equally in every direction, 0 dBi.', '基準は、すべての方向へ等しく放射する仮想的なアンテナの 0 dBi です。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const th = r.step(20, 85, 5), F = Math.cos((PI / 2) * Math.cos(th * DEG)) / Math.sin(th * DEG);
        return {
          q: [`For a half-wave dipole, $F(\\theta) = \\cos(\\tfrac{\\pi}{2}\\cos\\theta)/\\sin\\theta$. What fraction of the broadside power per solid angle goes out at $\\theta = ${th}^\\circ$ from the wire? Three decimals.`, `半波長ダイポールでは $F(\\theta) = \\cos(\\tfrac{\\pi}{2}\\cos\\theta)/\\sin\\theta$ です。線から $\\theta = ${th}^\\circ$ の方向には、真横の方向の立体角あたりのパワーの何倍が出ますか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: F * F, tol: 0.0006 },
          hint: ['Broadside $F = 1$, so the answer is $F(\\theta)^2$.', '真横では $F = 1$ なので、答えは $F(\\theta)^2$ です。'],
          sol: [[`$\\tfrac{\\pi}{2}\\cos${th}^\\circ = ${n((PI / 2) * Math.cos(th * DEG), 4)}$ rad, whose cosine is ${n(Math.cos((PI / 2) * Math.cos(th * DEG)), 4)}.`, `$\\tfrac{\\pi}{2}\\cos${th}^\\circ = ${n((PI / 2) * Math.cos(th * DEG), 4)}$ rad で、その余弦は ${n(Math.cos((PI / 2) * Math.cos(th * DEG)), 4)} です。`], [`$F = ${n(F, 4)}$ and $F^2 = ${n(F * F, 3)}$, a little less than the $\\sin^2\\theta = ${n(Math.sin(th * DEG) ** 2, 3)}$ of a short dipole.`, `$F = ${n(F, 4)}$、$F^2 = ${n(F * F, 3)}$ で、短いダイポールの $\\sin^2\\theta = ${n(Math.sin(th * DEG) ** 2, 3)}$ より少し小さい値です。`]],
          set: { len: 0.5 },
        };
      }
      if (form === 1) {
        const Pt = r.pick([5, 10, 25, 50, 100, 500, 1000]), km = r.step(1, 30, 1), Dv = 1.641, S = (Pt * Dv) / (4 * PI * (km * 1000) ** 2);
        return {
          q: [`A half-wave dipole ($D = 1.641$) radiates $${Pt}$ W. What is the power per square metre $PD/4\\pi r^2$ broadside at $${km}$ km? Three significant figures.`, `半波長ダイポール（$D = 1.641$）が $${Pt}$ W を放射しています。真横の方向 $${km}$ km での 1 平方メートルあたりのパワー $PD/4\\pi r^2$ はいくらですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: S, rel: 0.005, unit: ['W/m²', 'W/m²'] },
          hint: ['Spread the power over a sphere, then multiply by the directivity.', 'パワーを球面に広げてから、指向性を掛けます。'],
          sol: [[`The sphere has area $4\\pi(${km * 1000})^2 = ${sig(4 * PI * (km * 1000) ** 2, 4)}\\ \\mathrm{m^2}$.`, `球面の面積は $4\\pi(${km * 1000})^2 = ${sig(4 * PI * (km * 1000) ** 2, 4)}\\ \\mathrm{m^2}$ です。`], [`$S = ${Pt} \\times 1.641 / ${sig(4 * PI * (km * 1000) ** 2, 4)} = ${sig(S, 3)}\\ \\mathrm{W/m^2}$.`, `$S = ${Pt} \\times 1.641 / ${sig(4 * PI * (km * 1000) ** 2, 4)} = ${sig(S, 3)}\\ \\mathrm{W/m^2}$ です。`]],
          set: { len: 0.5 },
        };
      }
      const f = r.pick([50, 100, 150, 200, 300, 400]), l = r.step(0.2, 2.4, 0.1), Lm = (l * C) / f;
      return {
        q: [`A wire antenna $${sig(Lm, 3)}$ m long is used at $${f}$ MHz. How many wavelengths long is it? Two decimals.`, `長さ $${sig(Lm, 3)}$ m の線状アンテナを $${f}$ MHz で使います。長さは何波長ですか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: l, tol: 0.012 },
        hint: ['Divide the length by $\\lambda = 299.8/f$.', '長さを $\\lambda = 299.8/f$ で割ります。'],
        sol: [[`$\\lambda = 299.8/${f} = ${sig(C / f, 4)}$ m.`, `$\\lambda = 299.8/${f} = ${sig(C / f, 4)}$ m です。`], [`$L/\\lambda = ${n(l, 2)}$${l > 1 ? ': longer than a wavelength, so the pattern has more than one lobe' : ': shorter than a wavelength, so the pattern is a single broadside lobe'}.`, `$L/\\lambda = ${n(l, 2)}$ です。${l > 1 ? '1 波長より長いので、パターンには複数のローブがあります。' : '1 波長より短いので、パターンは真横の一つのローブです。'}`]],
        set: { len: Math.round(l * 100) / 100, f },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the pattern factor $F$ of a half-wave dipole as a function of the angle $x$ from the wire (radians).', '半波長ダイポールのパターン係数 $F$ を、線からの角 $x$（ラジアン）の関数として書いてください。'],
        a: { type: 'expr', v: 'cos(pi/2*cos(x))/sin(x)', vars: ['x'], dom: { x: [0.3, 2.8] }, lhs: ['$F(x) =$', '$F(x) =$'] },
        hint: ['Put $kL/2 = \\pi/2$ into $[\\cos(\\tfrac{kL}{2}\\cos x) - \\cos\\tfrac{kL}{2}]/\\sin x$.', '$[\\cos(\\tfrac{kL}{2}\\cos x) - \\cos\\tfrac{kL}{2}]/\\sin x$ に $kL/2 = \\pi/2$ を入れます。'],
        sol: [['$L = \\lambda/2$ gives $kL/2 = \\pi/2$, and $\\cos(\\pi/2) = 0$.', '$L = \\lambda/2$ から $kL/2 = \\pi/2$ で、$\\cos(\\pi/2) = 0$ です。'], ['So $F(x) = \\cos(\\tfrac{\\pi}{2}\\cos x)/\\sin x$, equal to 1 broadside and 0 along the wire.', 'したがって $F(x) = \\cos(\\tfrac{\\pi}{2}\\cos x)/\\sin x$ で、真横で 1、線の方向で 0 です。']],
        set: { len: 0.5 },
      };
      if (form === 1) {
        const m = r.int(1, 4), l = m + 0.5, j = r.int(0, m - 1), c = (2 * j + 1) / (2 * m + 1), th = Math.acos(c) / DEG;
        return {
          q: [`A dipole of length $${n(l, 1)}\\lambda$ has $F(\\theta) = \\cos(${n(l, 1)}\\pi\\cos\\theta)/\\sin\\theta$. Counting from broadside towards the wire, at what angle $\\theta$ from the wire is null number $${j + 1}$? In degrees, one decimal.`, `長さ $${n(l, 1)}\\lambda$ のダイポールでは $F(\\theta) = \\cos(${n(l, 1)}\\pi\\cos\\theta)/\\sin\\theta$ です。真横から線の方へ数えて $${j + 1}$ 番目のヌルは、線から何度の角 $\\theta$ にありますか。度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: th, tol: 0.06, unit: ['°', '°'] },
          hint: ['The cosine in the numerator vanishes when its argument is an odd multiple of $\\pi/2$.', '分子の余弦は、引数が $\\pi/2$ の奇数倍のとき 0 になります。'],
          sol: [[`$${n(l, 1)}\\pi\\cos\\theta = (2j + 1)\\pi/2$ gives $\\cos\\theta = (2j + 1)/${2 * m + 1}$.`, `$${n(l, 1)}\\pi\\cos\\theta = (2j + 1)\\pi/2$ から $\\cos\\theta = (2j + 1)/${2 * m + 1}$ です。`], [`Null ${j + 1} from broadside has $\\cos\\theta = ${2 * j + 1}/${2 * m + 1}$, so $\\theta = ${n(th, 1)}^\\circ$.`, `真横から ${j + 1} 番目のヌルでは $\\cos\\theta = ${2 * j + 1}/${2 * m + 1}$ で、$\\theta = ${n(th, 1)}^\\circ$ です。`]],
          ...(l <= 2.5 ? { set: { len: l, scale: 1 } } : {}),
        };
      }
      const R = r.pick([0.5, 1, 2, 3, 5, 8, 10]), l = Math.sqrt(R / (20 * PI * PI));
      return {
        q: [`How long, in wavelengths, must a short dipole be for its radiation resistance $20\\pi^2(L/\\lambda)^2$ to reach $${R}\\ \\Omega$? Three decimals.`, `短いダイポールの放射抵抗 $20\\pi^2(L/\\lambda)^2$ が $${R}\\ \\Omega$ に達するには、長さは何波長必要ですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: l, tol: 0.0006 },
        hint: ['Solve for $L/\\lambda$.', '$L/\\lambda$ について解きます。'],
        sol: [[`$(L/\\lambda)^2 = ${R}/197.4 = ${n(R / (20 * PI * PI), 5)}$.`, `$(L/\\lambda)^2 = ${R}/197.4 = ${n(R / (20 * PI * PI), 5)}$ です。`], [`$L/\\lambda = ${n(l, 3)}$${l > 0.2 ? ', where the short-dipole formula is already only a rough guide' : ''}.`, `$L/\\lambda = ${n(l, 3)}$ です${l > 0.2 ? '。この長さでは、短いダイポールの式はすでに目安にすぎません' : ''}。`]],
        ...(l >= 0.05 ? { set: { len: Math.round(l * 100) / 100 } } : {}),
      };
    },
  ];

  /* ---------------- phased-array ---------------- */
  Q['phased-array'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const d = r.step(0.3, 0.8, 0.05), s = r.nz(-12, 12) * 5, ph = -360 * d * Math.sin(s * DEG);
        return {
          q: [`Sources $${n(d, 2)}\\lambda$ apart are to send their beam $${s}^\\circ$ from straight ahead. What phase step $-360^\\circ\\,(d/\\lambda)\\sin\\theta_0$ is needed between neighbours? In degrees, one decimal.`, `間隔 $${n(d, 2)}\\lambda$ の波源から、正面から $${s}^\\circ$ の方向へビームを出します。隣どうしに必要な位相差 $-360^\\circ\\,(d/\\lambda)\\sin\\theta_0$ はいくらですか。度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: ph, tol: 0.06, unit: ['°', '°'] },
          hint: ['The extra path to the next source is $d\\sin\\theta_0$.', '隣の波源までの経路の差は $d\\sin\\theta_0$ です。'],
          sol: [[`$\\sin(${s}^\\circ) = ${n(Math.sin(s * DEG), 4)}$.`, `$\\sin(${s}^\\circ) = ${n(Math.sin(s * DEG), 4)}$ です。`], [`$\\Delta\\varphi = -360 \\times ${n(d, 2)} \\times ${n(Math.sin(s * DEG), 4)} = ${n(ph, 1)}^\\circ$: each source is fed that much ${ph < 0 ? 'later' : 'earlier'} than the one before.`, `$\\Delta\\varphi = -360 \\times ${n(d, 2)} \\times ${n(Math.sin(s * DEG), 4)} = ${n(ph, 1)}^\\circ$ で、各波源は一つ前よりそれだけ${ph < 0 ? '遅く' : '早く'}給電されます。`]],
          set: { d, steer: s },
        };
      }
      const N = r.int(4, 16), g = r.pick([2.4, 3.5, 5.8, 10, 24, 28]), lam = 299.792458 / g, ap = N * 0.5 * lam;
      return {
        q: [`An array of $${N}$ sources half a wavelength apart works at $${g}$ GHz. How long is its aperture $Nd$? In millimetres, three significant figures.`, `半波長間隔の $${N}$ 個の波源からなるアレイを $${g}$ GHz で使います。開口 $Nd$ の長さはいくらですか。mm で、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: ap, rel: 0.005, unit: ['mm', 'mm'] },
        hint: ['$\\lambda = 299.8/f$ mm with $f$ in GHz.', '$f$ を GHz として $\\lambda = 299.8/f$ mm です。'],
        sol: [[`$\\lambda = 299.8/${g} = ${sig(lam, 4)}$ mm, so $d = ${sig(lam / 2, 4)}$ mm.`, `$\\lambda = 299.8/${g} = ${sig(lam, 4)}$ mm なので、$d = ${sig(lam / 2, 4)}$ mm です。`], [`$Nd = ${N} \\times ${sig(lam / 2, 4)} = ${sig(ap, 3)}$ mm.`, `$Nd = ${N} \\times ${sig(lam / 2, 4)} = ${sig(ap, 3)}$ mm です。`]],
        set: { n: N, d: 0.5 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const N = r.int(4, 16), d = r.step(0.4, 0.7, 0.05), s = r.int(0, 10) * 5, hp = (0.886 / (N * d * Math.cos(s * DEG))) / DEG;
        return {
          q: [`Estimate the half-power beamwidth $0.886\\,\\lambda/(Nd\\cos\\theta_0)$ of $${N}$ sources $${n(d, 2)}\\lambda$ apart steered to $${s}^\\circ$. In degrees, one decimal.`, `間隔 $${n(d, 2)}\\lambda$ の $${N}$ 個の波源を $${s}^\\circ$ に向けたときの半値幅 $0.886\\,\\lambda/(Nd\\cos\\theta_0)$ を見積もってください。度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: hp, tol: 0.06, unit: ['°', '°'] },
          hint: ['The formula gives radians; convert at the end.', '式の値はラジアンです。最後に度へ直します。'],
          sol: [[`$Nd\\cos\\theta_0 = ${N} \\times ${n(d, 2)} \\times ${n(Math.cos(s * DEG), 4)} = ${n(N * d * Math.cos(s * DEG), 3)}$ wavelengths.`, `$Nd\\cos\\theta_0 = ${N} \\times ${n(d, 2)} \\times ${n(Math.cos(s * DEG), 4)} = ${n(N * d * Math.cos(s * DEG), 3)}$ 波長です。`], [`$0.886/${n(N * d * Math.cos(s * DEG), 3)} = ${n(hp * DEG, 4)}$ rad $= ${n(hp, 1)}^\\circ$.`, `$0.886/${n(N * d * Math.cos(s * DEG), 3)} = ${n(hp * DEG, 4)}$ rad $= ${n(hp, 1)}^\\circ$ です。`]],
          set: { n: N, d, steer: s },
        };
      }
      const d = r.step(0.8, 1.5, 0.05), s = r.int(2, 12) * 5, sg = Math.sin(s * DEG) - 1 / d, g = Math.asin(sg) / DEG;
      return {
        q: [`Sources $${n(d, 2)}\\lambda$ apart are steered to $+${s}^\\circ$. At what angle is the grating lobe with $\\sin\\theta_g = \\sin\\theta_0 - \\lambda/d$? In degrees, one decimal.`, `間隔 $${n(d, 2)}\\lambda$ の波源を $+${s}^\\circ$ に向けます。$\\sin\\theta_g = \\sin\\theta_0 - \\lambda/d$ のグレーティングローブは何度に現れますか。度で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: g, tol: 0.06, unit: ['°', '°'] },
        hint: ['Compute the sine first, then invert it.', 'まず正弦を計算し、それから逆正弦をとります。'],
        sol: [[`$\\sin\\theta_g = ${n(Math.sin(s * DEG), 4)} - ${n(1 / d, 4)} = ${n(sg, 4)}$.`, `$\\sin\\theta_g = ${n(Math.sin(s * DEG), 4)} - ${n(1 / d, 4)} = ${n(sg, 4)}$ です。`], [`$\\theta_g = ${n(g, 1)}^\\circ$: in that direction each wavelet is exactly one wavelength late on its neighbour, so they add just as well as in the wanted beam.`, `$\\theta_g = ${n(g, 1)}^\\circ$ です。その方向では、各素元波が隣よりちょうど 1 波長遅れるので、望みのビームと同じようにそろって足し合わさります。`]],
        set: { d, steer: s },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the largest spacing, in wavelengths, for which no grating lobe appears when the beam is steered so that $|\\sin\\theta_0| = s$.', '$|\\sin\\theta_0| = s$ となるようにビームを振るとき、グレーティングローブが現れない最大の間隔を、波長を単位として書いてください。'],
        a: { type: 'expr', v: '1/(1+s)', vars: ['s'], dom: { s: [0.05, 0.95] }, lhs: ['$d_{\\max}/\\lambda =$', '$d_{\\max}/\\lambda =$'] },
        hint: ['The nearest grating lobe sits at $\\sin\\theta_g = s - \\lambda/d$; it becomes real when that reaches $-1$.', '最も近いグレーティングローブは $\\sin\\theta_g = s - \\lambda/d$ にあり、これが $-1$ に達すると実在の方向になります。'],
        sol: [['A direction is real only if $|\\sin\\theta| \\le 1$.', '方向が実在するのは $|\\sin\\theta| \\le 1$ のときだけです。'], ['The lobe at $s - \\lambda/d$ stays outside while $s - \\lambda/d < -1$, that is $d < \\lambda/(1 + s)$.', '$s - \\lambda/d$ のローブは、$s - \\lambda/d < -1$、つまり $d < \\lambda/(1 + s)$ の間は外にあります。'], ['Straight ahead that is a full wavelength; for scanning all the way to the side it is half a wavelength.', '正面では 1 波長、真横まで振るなら半波長です。']],
      };
      if (form === 1) {
        const hp = r.pick([1, 2, 3, 4, 5, 6, 8, 10]), N = Math.ceil(0.886 / (0.5 * hp * DEG));
        return {
          q: [`With half-wavelength spacing and the beam straight ahead, what is the smallest number of sources for which $0.886\\,\\lambda/(Nd)$ is no more than $${hp}^\\circ$?`, `半波長間隔でビームが正面を向いているとき、$0.886\\,\\lambda/(Nd)$ が $${hp}^\\circ$ 以下になる最小の波源の数はいくつですか。`],
          a: { type: 'int', v: N },
          hint: ['Convert the beamwidth to radians and solve for $N$, then round up.', '半値幅をラジアンに直して $N$ について解き、切り上げます。'],
          sol: [[`$${hp}^\\circ = ${n(hp * DEG, 5)}$ rad, so $N \\ge 0.886/(0.5 \\times ${n(hp * DEG, 5)}) = ${n(0.886 / (0.5 * hp * DEG), 2)}$.`, `$${hp}^\\circ = ${n(hp * DEG, 5)}$ rad なので、$N \\ge 0.886/(0.5 \\times ${n(hp * DEG, 5)}) = ${n(0.886 / (0.5 * hp * DEG), 2)}$ です。`], [`$N = ${N}$: a narrow beam is bought with aperture, about ${n(N / 2, 1)} wavelengths of it here.`, `$N = ${N}$ です。細いビームは開口で買うもので、ここでは約 ${n(N / 2, 1)} 波長分になります。`]],
          ...(N <= 16 ? { set: { n: N, d: 0.5, steer: 0 } } : {}),
        };
      }
      const dmm = r.step(5, 60, 5), s = r.int(1, 12) * 5, dt = (dmm * Math.sin(s * DEG)) / 0.299792458;
      return {
        q: [`Sources $${dmm}$ mm apart steer to $${s}^\\circ$ using true time delays rather than phase. What delay is needed between neighbours? In picoseconds, three significant figures.`, `間隔 $${dmm}$ mm の波源を、位相ではなく実際の時間の遅れを使って $${s}^\\circ$ に向けます。隣どうしに必要な遅れはいくらですか。ps で、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: dt, rel: 0.005, unit: ['ps', 'ps'] },
        hint: ['The extra path $d\\sin\\theta_0$ is covered at $c = 0.2998$ mm/ps.', '経路の差 $d\\sin\\theta_0$ を $c = 0.2998$ mm/ps で進みます。'],
        sol: [[`The extra path is $${dmm} \\times ${n(Math.sin(s * DEG), 4)} = ${sig(dmm * Math.sin(s * DEG), 4)}$ mm.`, `経路の差は $${dmm} \\times ${n(Math.sin(s * DEG), 4)} = ${sig(dmm * Math.sin(s * DEG), 4)}$ mm です。`], [`$\\Delta t = ${sig(dmm * Math.sin(s * DEG), 4)}/0.2998 = ${sig(dt, 3)}$ ps. A delay steers every frequency to the same angle, whereas a fixed phase step is right at only one frequency.`, `$\\Delta t = ${sig(dmm * Math.sin(s * DEG), 4)}/0.2998 = ${sig(dt, 3)}$ ps です。時間の遅れはすべての周波数を同じ角度へ向けますが、一定の位相差が正しいのは一つの周波数だけです。`]],
      };
    },
  ];
})();
