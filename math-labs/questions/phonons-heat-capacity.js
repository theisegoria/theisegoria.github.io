'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, U = 1.66053907e-27, R = 8.314462618, KB = 1.380649e-23, HB = 1.054571817e-34, C0 = 299792458;
  const AR = (PI ** 2 * KB ** 4) / (15 * HB ** 3 * C0 ** 3), LAW = ((12 * PI ** 4) / 5) * R;
  const MATS = [['Lead', '鉛', 105, 3.30e28], ['Gold', '金', 165, 5.90e28], ['Silver', '銀', 225, 5.85e28], ['Copper', '銅', 343, 8.45e28], ['Aluminum', 'アルミニウム', 428, 6.02e28], ['Silicon', 'ケイ素', 645, 4.99e28], ['Diamond', 'ダイヤモンド', 2230, 17.6e28]];
  const ATOMS = [['lithium', 'リチウム', 6.94], ['sodium', 'ナトリウム', 22.99], ['potassium', 'カリウム', 39.10], ['fluorine', 'フッ素', 19.00], ['chlorine', '塩素', 35.45], ['bromine', '臭素', 79.90], ['iodine', 'ヨウ素', 126.90], ['cesium', 'セシウム', 132.91]];
  const pair = (r) => { const a = r.pick(ATOMS.slice(0, 3).concat([ATOMS[7]])), b = r.pick(ATOMS.slice(3, 7)); return a[2] < b[2] ? [a, b] : [b, a]; };
  const disp = (q, mu) => { const s = 1 + 1 / mu, d = Math.sqrt(Math.max(0, s * s - (4 * Math.sin(q / 2) ** 2) / mu)); return [Math.sqrt(Math.max(0, s - d)), Math.sqrt(s + d)]; };
  const muSet = (mu) => Math.min(5, Math.max(1, Math.round(mu * 10) / 10));

  /* ---------------- phonon-chain ---------------- */
  Q['phonon-chain'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b] = pair(r), C = r.step(8, 40, 1), w = Math.sqrt((2 * C) / (b[2] * U));
        return {
          q: [`A chain alternates ${a[0]} (${a[2]} u) and ${b[0]} (${b[2]} u) atoms joined by springs of $C = ${C}$ N/m. What is the highest frequency of the acoustic branch, at the zone edge? In units of $10^{13}$ rad/s.`, `${a[1]}（${a[2]} u）と${b[1]}（${b[2]} u）の原子が交互に並び、$C = ${C}$ N/m のばねでつながった鎖があります。音響分枝の最も高い振動数（ゾーンの端の値）はいくらですか。$10^{13}$ rad/s を単位として答えてください。`],
          a: { type: 'num', v: w / 1e13, rel: 0.005 },
          hint: ['At the zone edge only the heavy atoms move, each between two springs.', 'ゾーンの端では重い原子だけが動き、それぞれ 2 本のばねの間にあります。'],
          sol: [[`$\\omega = \\sqrt{2C/M_2}$ $= \\sqrt{2 \\times ${C}/(${b[2]} \\times 1.6605 \\times 10^{-27})}$.`, `$\\omega = \\sqrt{2C/M_2}$ $= \\sqrt{2 \\times ${C}/(${b[2]} \\times 1.6605 \\times 10^{-27})}$ です。`], [`$\\omega = ${sig(w, 4)}$ rad/s $= ${n(w / 1e13, 3)} \\times 10^{13}$ rad/s.`, `$\\omega = ${sig(w, 4)}$ rad/s $= ${n(w / 1e13, 3)} \\times 10^{13}$ rad/s です。`]],
          set: { k: 1, mu: muSet(b[2] / a[2]), br: 0 },
        };
      }
      if (form === 1) {
        const m1 = r.int(1, 4), m2 = m1 * r.step(1.5, 5, 0.5), ratio = m1 / m2;
        return {
          q: [`In the optical mode at $k = 0$ of a chain with masses $M_1 = ${m1}$ u and $M_2 = ${n(m2, 1)}$ u, what is the amplitude of a heavy atom as a fraction of a light atom’s?`, `質量 $M_1 = ${m1}$ u と $M_2 = ${n(m2, 1)}$ u の鎖の、$k = 0$ の光学モードで、重い原子の振幅は軽い原子の振幅の何倍ですか。`],
          a: { type: 'num', v: ratio, tol: 0.002 },
          hint: ['At $k = 0$ the optical mode keeps the center of mass of each cell at rest.', '$k = 0$ の光学モードでは、各セルの重心は静止しています。'],
          sol: [[`$M_1u + M_2v = 0$, so $|v|/|u| = M_1/M_2 = ${m1}/${n(m2, 1)}$.`, `$M_1u + M_2v = 0$ なので $|v|/|u| = M_1/M_2 = ${m1}/${n(m2, 1)}$ です。`], [`The ratio is $${n(ratio, 3)}$, with the two atoms moving in opposite directions.`, `比は $${n(ratio, 3)}$ で、2 つの原子は逆向きに動きます。`]],
          set: { k: 0.2, mu: muSet(m2 / m1), br: 1 },
        };
      }
      const br = r.int(0, 1);
      return {
        q: [`At the edge of the Brillouin zone, on the ${br ? 'optical' : 'acoustic'} branch of a chain with $M_2 > M_1$, which atoms move?`, `$M_2 > M_1$ の鎖のブリルアンゾーンの端で、${br ? '光学' : '音響'}分枝では、どの原子が動きますか。`],
        a: { type: 'choice', opts: [['only the heavy atoms', '重い原子だけ'], ['only the light atoms', '軽い原子だけ'], ['both, in phase with equal amplitude', '両方が同じ位相、同じ振幅で'], ['both, against each other', '両方が互いに逆向きに']], v: br ? 1 : 0 },
        hint: ['At $ka = \\pi$ neighboring cells move in opposite directions.', '$ka = \\pi$ では隣り合うセルが逆向きに動きます。'],
        sol: [['With $ka = \\pi$, the two atoms on either side of any atom move oppositely, so their forces on it cancel and the two sublattices decouple.', '$ka = \\pi$ では、どの原子についても両側の 2 つの原子が逆向きに動くので、その原子にかかる力は打ち消し合い、2 つの副格子は切り離されます。'], [br ? 'The optical frequency $\\sqrt{2C/M_1}$ belongs to the light atoms vibrating between fixed heavy ones.' : 'The acoustic frequency $\\sqrt{2C/M_2}$ belongs to the heavy atoms vibrating between fixed light ones.', br ? '光学分枝の振動数 $\\sqrt{2C/M_1}$ は、止まった重い原子の間で軽い原子が振動するものです。' : '音響分枝の振動数 $\\sqrt{2C/M_2}$ は、止まった軽い原子の間で重い原子が振動するものです。']],
        set: { k: 1, br },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b] = pair(r), C = r.step(8, 40, 1), w = Math.sqrt(2 * C * (1 / (a[2] * U) + 1 / (b[2] * U))), f = w / (2 * PI);
        return {
          q: [`For a chain of ${a[0]} (${a[2]} u) and ${b[0]} (${b[2]} u) with springs $C = ${C}$ N/m, what is the frequency $f = \\omega/2\\pi$ of the optical mode at $k = 0$? In THz.`, `${a[1]}（${a[2]} u）と${b[1]}（${b[2]} u）からなり、ばねが $C = ${C}$ N/m の鎖で、$k = 0$ の光学モードの振動数 $f = \\omega/2\\pi$ はいくらですか。THz で答えてください。`],
          a: { type: 'num', v: f / 1e12, rel: 0.005, unit: ['THz', 'THz'] },
          hint: ['$\\omega^2 = 2C(1/M_1 + 1/M_2)$ at $k = 0$.', '$k = 0$ では $\\omega^2 = 2C(1/M_1 + 1/M_2)$ です。'],
          sol: [[`$1/M_1 + 1/M_2 = ${sig(1 / (a[2] * U) + 1 / (b[2] * U), 4)}$ kg$^{-1}$.`, `$1/M_1 + 1/M_2 = ${sig(1 / (a[2] * U) + 1 / (b[2] * U), 4)}$ kg$^{-1}$ です。`], [`$\\omega = ${sig(w, 4)}$ rad/s, so $f = ${n(f / 1e12, 3)}$ THz.`, `$\\omega = ${sig(w, 4)}$ rad/s なので $f = ${n(f / 1e12, 3)}$ THz です。`], [`That is light of wavelength $${n(C0 / f * 1e6, 0)}$ μm, in the far infrared, where such crystals absorb.`, `これは波長 $${n(C0 / f * 1e6, 0)}$ μm の遠赤外の光で、このような結晶はそこで吸収します。`]],
          set: { k: 0.2, mu: muSet(b[2] / a[2]), br: 1 },
        };
      }
      if (form === 1) {
        const [a, b] = pair(r), C = r.step(8, 40, 1), aa = r.step(0.4, 0.8, 0.02), v = aa * 1e-9 * Math.sqrt(C / (2 * (a[2] + b[2]) * U));
        return {
          q: [`A chain with cell length $a = ${n(aa, 2)}$ nm, masses ${a[2]} u and ${b[2]} u and springs $C = ${C}$ N/m. What is the speed of long-wavelength sound? In m/s.`, `セルの長さ $a = ${n(aa, 2)}$ nm、質量 ${a[2]} u と ${b[2]} u、ばね $C = ${C}$ N/m の鎖があります。波長の長い音の速さはいくらですか。m/s で答えてください。`],
          a: { type: 'num', v, rel: 0.005, unit: ['m/s', 'm/s'] },
          hint: ['$v_s = a\\sqrt{C/2(M_1 + M_2)}$.', '$v_s = a\\sqrt{C/2(M_1 + M_2)}$ です。'],
          sol: [[`$2(M_1 + M_2) = ${sig(2 * (a[2] + b[2]) * U, 4)}$ kg.`, `$2(M_1 + M_2) = ${sig(2 * (a[2] + b[2]) * U, 4)}$ kg です。`], [`$v_s = ${n(aa, 2)} \\times 10^{-9} \\times \\sqrt{${C}/${sig(2 * (a[2] + b[2]) * U, 4)}}$ $= ${n(v, 0)}$ m/s, a typical sound speed in a solid.`, `$v_s = ${n(aa, 2)} \\times 10^{-9} \\times \\sqrt{${C}/${sig(2 * (a[2] + b[2]) * U, 4)}}$ $= ${n(v, 0)}$ m/s で、固体の典型的な音速です。`]],
          set: { k: 0.2, mu: muSet(b[2] / a[2]), br: 0 },
        };
      }
      const mu = r.step(1.5, 5, 0.5), kk = r.pick([0.25, 0.4, 0.5, 0.6, 0.75]), br = r.int(0, 1), w = disp(kk * PI, mu)[br], s = 1 + 1 / mu, d = Math.sqrt(s * s - (4 * Math.sin((kk * PI) / 2) ** 2) / mu);
      return {
        q: [`With $M_2/M_1 = ${n(mu, 1)}$ and $ka = ${n(kk, 2)}\\pi$, what is the ${br ? 'optical' : 'acoustic'} frequency in units of $\\sqrt{C/M_1}$? Three decimals.`, `$M_2/M_1 = ${n(mu, 1)}$、$ka = ${n(kk, 2)}\\pi$ のとき、${br ? '光学' : '音響'}分枝の振動数は $\\sqrt{C/M_1}$ を単位としていくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: w, tol: 0.0006 },
        hint: ['In these units $\\omega^2 = s \\pm \\sqrt{s^2 - 4\\sin^2(ka/2)/\\mu}$ with $s = 1 + 1/\\mu$.', 'この単位では $s = 1 + 1/\\mu$ として $\\omega^2 = s \\pm \\sqrt{s^2 - 4\\sin^2(ka/2)/\\mu}$ です。'],
        sol: [[`$s = ${n(s, 4)}$ and $4\\sin^2(ka/2)/\\mu = ${n((4 * Math.sin((kk * PI) / 2) ** 2) / mu, 4)}$, so the root is $${n(d, 4)}$.`, `$s = ${n(s, 4)}$、$4\\sin^2(ka/2)/\\mu = ${n((4 * Math.sin((kk * PI) / 2) ** 2) / mu, 4)}$ なので、根号は $${n(d, 4)}$ です。`], [`$\\omega^2 = ${n(s, 4)} ${br ? '+' : '-'} ${n(d, 4)} = ${n(w * w, 4)}$, so $\\omega = ${n(w, 3)}$.`, `$\\omega^2 = ${n(s, 4)} ${br ? '+' : '-'} ${n(d, 4)} = ${n(w * w, 4)}$ なので $\\omega = ${n(w, 3)}$ です。`]],
        set: { k: kk, mu, br },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mu = r.step(1.5, 5, 0.1), ratio = Math.sqrt(mu + 1);
        return {
          q: [`Measured on a diatomic chain, the optical frequency at $k = 0$ is $${n(ratio, 4)}$ times the top of the acoustic branch. What is the mass ratio $M_2/M_1$?`, `ある 2 原子鎖で測ると、$k = 0$ の光学振動数は音響分枝の最高値の $${n(ratio, 4)}$ 倍でした。質量比 $M_2/M_1$ はいくらですか。`],
          a: { type: 'num', v: mu, tol: 0.01 },
          hint: ['Divide $\\sqrt{2C(1/M_1 + 1/M_2)}$ by $\\sqrt{2C/M_2}$.', '$\\sqrt{2C(1/M_1 + 1/M_2)}$ を $\\sqrt{2C/M_2}$ で割ります。'],
          sol: [['The ratio is $\\sqrt{M_2(1/M_1 + 1/M_2)} = \\sqrt{M_2/M_1 + 1}$.', '比は $\\sqrt{M_2(1/M_1 + 1/M_2)} = \\sqrt{M_2/M_1 + 1}$ です。'], [`So $M_2/M_1 = ${n(ratio, 4)}^2 - 1 = ${n(mu, 2)}$: spectroscopy of the two branches weighs the atoms.`, `したがって $M_2/M_1 = ${n(ratio, 4)}^2 - 1 = ${n(mu, 2)}$ です。2 本の分枝の分光で、原子の重さの比がわかります。`]],
          set: { k: 1, mu: muSet(mu), br: 1 },
        };
      }
      if (form === 1) {
        const br = r.int(0, 1);
        return {
          q: [`Set $M_1 = M_2$ and use units with $C = M_1 = 1$. Write the ${br ? 'optical' : 'acoustic'} frequency $\\omega$ as a function of $x = ka$ for $0 < x < \\pi$.`, `$M_1 = M_2$ とし、$C = M_1 = 1$ となる単位を使います。${br ? '光学' : '音響'}分枝の振動数 $\\omega$ を、$0 < x < \\pi$ の $x = ka$ の関数として書いてください。`],
          a: { type: 'expr', v: br ? '2*cos(x/4)' : '2*sin(x/4)', vars: ['x'], dom: { x: [0.2, 3] }, lhs: ['$\\omega =$', '$\\omega =$'] },
          hint: ['With $\\mu = 1$, $s = 2$ and the root is $2\\cos(x/2)$; then use a half-angle formula.', '$\\mu = 1$ では $s = 2$ で、根号は $2\\cos(x/2)$ です。そのあと半角の公式を使います。'],
          sol: [['$\\omega^2 = 2 \\pm 2\\cos(x/2)$.', '$\\omega^2 = 2 \\pm 2\\cos(x/2)$ です。'], [br ? '$2 + 2\\cos(x/2) = 4\\cos^2(x/4)$, so $\\omega = 2\\cos(x/4)$.' : '$2 - 2\\cos(x/2) = 4\\sin^2(x/4)$, so $\\omega = 2\\sin(x/4)$.', br ? '$2 + 2\\cos(x/2) = 4\\cos^2(x/4)$ なので $\\omega = 2\\cos(x/4)$ です。' : '$2 - 2\\cos(x/2) = 4\\sin^2(x/4)$ なので $\\omega = 2\\sin(x/4)$ です。'], ['These are the two halves of the monatomic chain’s $2\\sin(qb/2)$ with spacing $b = a/2$, folded back into the smaller zone: equal masses leave no gap.', 'これは、間隔 $b = a/2$ の単原子鎖の $2\\sin(qb/2)$ を、小さいゾーンに折り返した 2 つの半分です。質量が等しいとギャップはありません。']],
          set: { mu: 1, br, k: 0.5 },
        };
      }
      const mu = r.step(1.5, 5, 0.1), g = Math.sqrt(2) - Math.sqrt(2 / mu);
      return {
        q: [`The gap at the zone edge of a diatomic chain is $${n(g, 4)}$ in units of $\\sqrt{C/M_1}$, with $M_1$ the lighter mass. What is $M_2/M_1$?`, `2 原子鎖のゾーンの端のギャップが、$\\sqrt{C/M_1}$（$M_1$ は軽い方の質量）を単位として $${n(g, 4)}$ です。$M_2/M_1$ はいくらですか。`],
        a: { type: 'num', v: mu, tol: 0.01 },
        hint: ['The gap runs from $\\sqrt{2/\\mu}$ to $\\sqrt 2$.', 'ギャップは $\\sqrt{2/\\mu}$ から $\\sqrt 2$ までです。'],
        sol: [[`$\\sqrt{2/\\mu} = \\sqrt 2 - ${n(g, 4)} = ${n(Math.sqrt(2) - g, 4)}$.`, `$\\sqrt{2/\\mu} = \\sqrt 2 - ${n(g, 4)} = ${n(Math.sqrt(2) - g, 4)}$ です。`], [`$\\mu = 2/${n(Math.sqrt(2) - g, 4)}^2 = ${n(mu, 2)}$. The heavier the second atom, the wider the band of forbidden frequencies.`, `$\\mu = 2/${n(Math.sqrt(2) - g, 4)}^2 = ${n(mu, 2)}$ です。2 つ目の原子が重いほど、禁じられた振動数の帯は広くなります。`]],
        set: { k: 1, mu: muSet(mu) },
      };
    },
  ];

  /* ---------------- einstein-debye ---------------- */
  const cE = (x) => (x * x * Math.exp(x)) / Math.expm1(x) ** 2;
  Q['einstein-debye'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mol = r.step(0.5, 5, 0.5), dT = r.step(5, 60, 5), q = 3 * R * mol * dT;
        return {
          q: [`Well above its Debye temperature, how much heat warms $${n(mol, 1)}$ mol of a solid element by $${dT}$ K? In joules.`, `デバイ温度より十分高い温度で、固体元素 $${n(mol, 1)}$ mol を $${dT}$ K 温めるのに必要な熱はいくらですか。J で答えてください。`],
          a: { type: 'num', v: q, rel: 0.005, unit: ['J', 'J'] },
          hint: ['Dulong and Petit: $3R$ per mole of atoms.', 'デュロン・プティの法則：原子 1 モルあたり $3R$ です。'],
          sol: [[`$C = 3R = 24.94$ J/(mol K).`, `$C = 3R = 24.94$ J/(mol K) です。`], [`$Q = ${n(mol, 1)} \\times 24.94 \\times ${dT} = ${n(q, 0)}$ J.`, `$Q = ${n(mol, 1)} \\times 24.94 \\times ${dT} = ${n(q, 0)}$ J です。`]],
          set: { t: 1.5 },
        };
      }
      if (form === 1) {
        const mi = r.int(0, 6), m = MATS[mi], t = r.pick([0.01, 0.015, 0.02, 0.025, 0.03, 0.04, 0.05]), Tk = t * m[2], c = LAW * t ** 3;
        return {
          q: [`${m[0]} has $\\theta_D = ${m[2]}$ K. Use the Debye $T^3$ law to find its molar heat capacity at $${n(Tk, 3)}$ K. In J/(mol K).`, `${m[1]}は $\\theta_D = ${m[2]}$ K です。デバイの $T^3$ 則を使って、$${n(Tk, 3)}$ K でのモル比熱を求めてください。J/(mol K) で答えてください。`],
          a: { type: 'num', v: c, rel: 0.01, unit: ['J/(mol K)', 'J/(mol K)'] },
          hint: ['$C = 1944\\,(T/\\theta_D)^3$ J/(mol K).', '$C = 1944\\,(T/\\theta_D)^3$ J/(mol K) です。'],
          sol: [[`$T/\\theta_D = ${n(t, 3)}$.`, `$T/\\theta_D = ${n(t, 3)}$ です。`], [`$C = 1944 \\times ${n(t, 3)}^3 = ${sig(c, 3)}$ J/(mol K), a tiny fraction of $3R$.`, `$C = 1944 \\times ${n(t, 3)}^3 = ${sig(c, 3)}$ J/(mol K) で、$3R$ のごく一部です。`]],
          set: { mat: mi, t },
        };
      }
      return {
        q: ['As $T \\to 0$, how does the Einstein model’s heat capacity vanish?', '$T \\to 0$ で、アインシュタインのモデルの比熱はどのように消えますか。'],
        a: { type: 'choice', opts: [['exponentially, as $e^{-\\theta_E/T}$ times a power', '$e^{-\\theta_E/T}$ にべきを掛けた形で、指数関数的に'], ['as $T^3$', '$T^3$ のように'], ['linearly in $T$', '$T$ に比例して'], ['it stays at $3R$', '$3R$ のまま変わらない']], v: 0 },
        hint: ['All the oscillators share one frequency.', 'すべての振動子が一つの振動数を共有しています。'],
        sol: [['With one frequency, the chance of exciting even one quantum is about $e^{-\\hbar\\omega_E/k_BT}$.', '振動数が一つなら、量子を 1 個でも励起する確率は約 $e^{-\\hbar\\omega_E/k_BT}$ です。'], ['So $C_E \\approx 3R(\\theta_E/T)^2e^{-\\theta_E/T}$, which dies faster than any power. The $T^3$ law needs modes of arbitrarily low frequency.', 'したがって $C_E \\approx 3R(\\theta_E/T)^2e^{-\\theta_E/T}$ で、どんなべきより速く消えます。$T^3$ 則には、いくらでも低い振動数のモードが必要です。']],
        set: { t: 0.05 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const T1 = r.int(2, 8), k = r.pick([2, 3, 1.5, 2.5, 4]), T2 = T1 * k, ratio = k ** 3;
        return {
          q: [`Deep in the $T^3$ regime, a crystal’s heat capacity is measured at $${T1}$ K and at $${n(T2, 1)}$ K. By what factor is the second larger?`, `十分に $T^3$ 則の領域で、結晶の比熱を $${T1}$ K と $${n(T2, 1)}$ K で測ります。後者は前者の何倍ですか。`],
          a: { type: 'num', v: ratio, rel: 0.002 },
          hint: ['Only the ratio of temperatures matters.', '温度の比だけが効きます。'],
          sol: [[`$C_2/C_1 = (T_2/T_1)^3 = ${n(k, 2)}^3$.`, `$C_2/C_1 = (T_2/T_1)^3 = ${n(k, 2)}^3$ です。`], [`$= ${n(ratio, 3)}$, whatever the Debye temperature.`, `$= ${n(ratio, 3)}$ で、デバイ温度にはよりません。`]],
        };
      }
      if (form === 1) {
        const thE = r.step(100, 1400, 20), Tk = r.step(50, 600, 10), x = thE / Tk, c = 3 * R * cE(x);
        return {
          q: [`An Einstein solid has $\\theta_E = ${thE}$ K. What is its molar heat capacity at $${Tk}$ K? In J/(mol K).`, `$\\theta_E = ${thE}$ K のアインシュタイン固体の、$${Tk}$ K でのモル比熱はいくらですか。J/(mol K) で答えてください。`],
          a: { type: 'num', v: c, rel: 0.005, unit: ['J/(mol K)', 'J/(mol K)'] },
          hint: ['$C = 3R\\,x^2e^x/(e^x - 1)^2$ with $x = \\theta_E/T$.', '$x = \\theta_E/T$ として $C = 3R\\,x^2e^x/(e^x - 1)^2$ です。'],
          sol: [[`$x = ${thE}/${Tk} = ${n(x, 4)}$, $e^x = ${sig(Math.exp(x), 5)}$.`, `$x = ${thE}/${Tk} = ${n(x, 4)}$、$e^x = ${sig(Math.exp(x), 5)}$ です。`], [`$C/3R = ${n(cE(x), 4)}$, so $C = ${sig(c, 4)}$ J/(mol K).`, `$C/3R = ${n(cE(x), 4)}$ なので $C = ${sig(c, 4)}$ J/(mol K) です。`]],
          set: { t: Math.min(2, Math.max(0.01, Math.round((Tk / (thE / Math.sqrt(0.6))) / 0.005) * 0.005)) },
        };
      }
      const mi = r.int(0, 6), th = MATS[mi][2], Tk = r.step(2, 12, 1), c = Number(sig(LAW * (Tk / th) ** 3, 3).replace(' \\times 10^{', 'e').replace('}', '')), thFit = Tk * Math.cbrt(LAW / c);
      return {
        q: [`At $${Tk}$ K a solid’s lattice heat capacity is $${sig(c, 3)}$ J/(mol K). Using the $T^3$ law, what is its Debye temperature? In kelvin.`, `$${Tk}$ K で、ある固体の格子比熱は $${sig(c, 3)}$ J/(mol K) です。$T^3$ 則を使うと、デバイ温度はいくらですか。K で答えてください。`],
        a: { type: 'num', v: thFit, rel: 0.01, unit: ['K', 'K'] },
        hint: ['Invert $C = 1944\\,(T/\\theta_D)^3$.', '$C = 1944\\,(T/\\theta_D)^3$ を逆に解きます。'],
        sol: [[`$(T/\\theta_D)^3 = ${sig(c, 3)}/1944 = ${sig(c / LAW, 3)}$.`, `$(T/\\theta_D)^3 = ${sig(c, 3)}/1944 = ${sig(c / LAW, 3)}$ です。`], [`$\\theta_D = ${Tk}/${sig(Math.cbrt(c / LAW), 4)} = ${n(thFit, 0)}$ K; close to ${MATS[mi][0].toLowerCase()}’s ${th} K.`, `$\\theta_D = ${Tk}/${sig(Math.cbrt(c / LAW), 4)} = ${n(thFit, 0)}$ K で、${MATS[mi][1]}の ${th} K に近い値です。`]],
        set: { mat: mi },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the Einstein heat capacity per mole divided by $3R$ as a function of $x = \\theta_E/T$.', 'アインシュタインのモル比熱を $3R$ で割ったものを、$x = \\theta_E/T$ の関数として書いてください。'],
        a: { type: 'expr', v: 'x^2*exp(x)/(exp(x)-1)^2', vars: ['x'], dom: { x: [0.3, 5] }, lhs: ['$C_E/3R =$', '$C_E/3R =$'] },
        hint: ['Differentiate the mean energy $\\hbar\\omega/(e^{\\hbar\\omega/k_BT} - 1)$ with respect to $T$.', '平均エネルギー $\\hbar\\omega/(e^{\\hbar\\omega/k_BT} - 1)$ を $T$ で微分します。'],
        sol: [['Each oscillator holds $k_B\\theta_E/(e^x - 1)$, and $dx/dT = -x/T$.', '各振動子は $k_B\\theta_E/(e^x - 1)$ をもち、$dx/dT = -x/T$ です。'], ['$d/dT$ gives $k_B x^2e^x/(e^x - 1)^2$ per oscillator; there are $3N_A$ of them per mole.', '$T$ で微分すると振動子 1 個あたり $k_B x^2e^x/(e^x - 1)^2$ で、1 モルあたり $3N_A$ 個あります。'], ['So $C_E/3R = x^2e^x/(e^x - 1)^2$, which tends to 1 as $x \\to 0$ and to $x^2e^{-x}$ as $x \\to \\infty$.', 'したがって $C_E/3R = x^2e^x/(e^x - 1)^2$ で、$x \\to 0$ で 1 に、$x \\to \\infty$ で $x^2e^{-x}$ に近づきます。']],
      };
      if (form === 1) {
        const mi = r.int(0, 6), m = MATS[mi], p = r.pick([0.001, 0.002, 0.005, 0.01, 0.02]), t = Math.cbrt((p * 3 * R) / LAW), Tk = t * m[2];
        return {
          q: [`At what temperature does ${m[0].toLowerCase()} ($\\theta_D = ${m[2]}$ K) reach ${n(p * 100, 1)}% of the Dulong and Petit value, according to the $T^3$ law? In kelvin.`, `$T^3$ 則によると、${m[1]}（$\\theta_D = ${m[2]}$ K）の比熱がデュロン・プティの値の ${n(p * 100, 1)}% に達するのは何 K ですか。`],
          a: { type: 'num', v: Tk, rel: 0.005, unit: ['K', 'K'] },
          hint: ['Set $\\tfrac{12\\pi^4}{5}(T/\\theta_D)^3 = 3p$.', '$\\tfrac{12\\pi^4}{5}(T/\\theta_D)^3 = 3p$ とおきます。'],
          sol: [[`$(T/\\theta_D)^3 = 5p/4\\pi^4 = ${sig((5 * p) / (4 * PI ** 4), 3)}$.`, `$(T/\\theta_D)^3 = 5p/4\\pi^4 = ${sig((5 * p) / (4 * PI ** 4), 3)}$ です。`], [`$T/\\theta_D = ${n(t, 4)}$, so $T = ${n(Tk, 2)}$ K. The law holds there because $T/\\theta_D$ is well below about 0.1.`, `$T/\\theta_D = ${n(t, 4)}$ なので $T = ${n(Tk, 2)}$ K です。$T/\\theta_D$ がおよそ 0.1 より十分小さいので、そこでは 3 乗則が成り立ちます。`]],
          set: { mat: mi, t: Math.max(0.01, Math.round(t / 0.005) * 0.005) },
        };
      }
      const k = r.pick([2, 2.5, 3, 4, 5]), def = 100 / (20 * k * k);
      return {
        q: [`At high temperature $C_D \\approx 3R\\bigl[1 - \\tfrac1{20}(\\theta_D/T)^2\\bigr]$. By what percentage does a Debye solid fall short of $3R$ at $T = ${n(k, 1)}\\,\\theta_D$?`, `高温では $C_D \\approx 3R\\bigl[1 - \\tfrac1{20}(\\theta_D/T)^2\\bigr]$ です。$T = ${n(k, 1)}\\,\\theta_D$ で、デバイ固体の比熱は $3R$ より何パーセント小さいですか。`],
        a: { type: 'num', v: def, tol: 0.005, unit: ['%', '%'] },
        hint: ['Substitute $\\theta_D/T$ directly.', '$\\theta_D/T$ をそのまま代入します。'],
        sol: [[`$(\\theta_D/T)^2/20 = 1/(20 \\times ${n(k * k, 2)}) = ${n(def / 100, 5)}$.`, `$(\\theta_D/T)^2/20 = 1/(20 \\times ${n(k * k, 2)}) = ${n(def / 100, 5)}$ です。`], [`That is ${n(def, 2)}%. An Einstein solid with $\\theta_E = \\sqrt{3/5}\\,\\theta_D$ has the same shortfall, since its expansion is $1 - x^2/12$.`, `${n(def, 2)}% です。アインシュタイン固体の展開は $1 - x^2/12$ なので、$\\theta_E = \\sqrt{3/5}\\,\\theta_D$ なら同じだけ小さくなります。`]],
        set: { t: Math.min(2, k) },
      };
    },
  ];

  /* ---------------- phonon-photon-gas ---------------- */
  const lTset = (T) => Math.min(3.5, Math.max(0, Math.round(Math.log10(T) * 100) / 100));
  const vD = (m) => ((KB * m[2]) / HB) * Math.pow(6 * PI * PI * m[3], -1 / 3);
  Q['phonon-photon-gas'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Tk = r.pick([300, 500, 1000, 1500, 2000, 3000]), u = AR * Tk ** 4;
        return {
          q: [`What is the energy density of black-body radiation at $${Tk}$ K? Use $a = 7.566 \\times 10^{-16}$ J m$^{-3}$ K$^{-4}$. In J/m³.`, `$${Tk}$ K の黒体放射のエネルギー密度はいくらですか。$a = 7.566 \\times 10^{-16}$ J m$^{-3}$ K$^{-4}$ を使い、J/m³ で答えてください。`],
          a: { type: 'num', v: u, rel: 0.005, unit: ['J/m³', 'J/m³'] },
          hint: ['$u = aT^4$.', '$u = aT^4$ です。'],
          sol: [[`$T^4 = ${sig(Tk ** 4, 4)}$ K$^4$.`, `$T^4 = ${sig(Tk ** 4, 4)}$ K$^4$ です。`], [`$u = 7.566 \\times 10^{-16} \\times ${sig(Tk ** 4, 4)}$ $= ${sig(u, 3)}$ J/m³.`, `$u = 7.566 \\times 10^{-16} \\times ${sig(Tk ** 4, 4)}$ $= ${sig(u, 3)}$ J/m³ です。`]],
          set: { lT: lTset(Tk) },
        };
      }
      if (form === 1) {
        const k = r.pick([1.5, 2, 3, 4, 5, 10]), gas = r.int(0, 1);
        return {
          q: [`A ${gas ? 'cold crystal, well below its Debye temperature,' : 'cavity full of black-body radiation'} is heated from $T$ to $${n(k, 1)}T$. By what factor does its thermal energy density grow?`, `${gas ? 'デバイ温度よりずっと低温の冷たい結晶' : '黒体放射で満たされた空洞'}を $T$ から $${n(k, 1)}T$ まで加熱します。熱エネルギー密度は何倍になりますか。`],
          a: { type: 'num', v: k ** 4, rel: 0.002 },
          hint: ['Both gases follow the same law at low temperature.', '低温では、どちらの気体も同じ法則に従います。'],
          sol: [['$u \\propto T^4$ for photons at every temperature and for phonons while $T \\ll \\theta_D$.', '光子ではどの温度でも、フォノンでは $T \\ll \\theta_D$ の間、$u \\propto T^4$ です。'], [`The factor is $${n(k, 1)}^4 = ${n(k ** 4, 2)}$.`, `倍率は $${n(k, 1)}^4 = ${n(k ** 4, 2)}$ です。`]],
        };
      }
      return {
        q: ['Why does the phonon spectrum of a crystal stop at a highest frequency, while black-body radiation has no such limit?', '結晶のフォノンのスペクトルには最高の振動数があるのに、黒体放射にはそのような限界がないのはなぜですか。'],
        a: { type: 'choice', opts: [['a crystal of $N$ atoms has only $3N$ vibrational modes', '$N$ 個の原子の結晶には振動モードが $3N$ 個しかないから'], ['phonons are fermions', 'フォノンはフェルミ粒子だから'], ['sound is slower than light', '音は光より遅いから'], ['high-frequency phonons have zero energy', '高い振動数のフォノンはエネルギーがゼロだから']], v: 0 },
        hint: ['Count degrees of freedom.', '自由度を数えてください。'],
        sol: [['A wave shorter than twice the atomic spacing does not describe any new motion of the atoms.', '原子間隔の 2 倍より短い波は、原子の新しい運動を何も表しません。'], ['So there are exactly $3N$ modes, and Debye cuts the spectrum where they run out. The electromagnetic field in a cavity has no atoms to count, and no such limit.', 'したがってモードはちょうど $3N$ 個で、デバイはそれが尽きるところでスペクトルを切ります。空洞の電磁場には数えるべき原子がないので、そのような限界はありません。']],
      };
    },
    (r) => {
      const form = r.int(0, 2), mi = r.int(0, 6), m = MATS[mi], v = vD(m);
      if (form === 0) return {
        q: [`${m[0]} has $\\theta_D = ${m[2]}$ K and $n = ${sig(m[3], 3)}$ atoms/m³. What is its Debye sound speed $v = (k_B\\theta_D/\\hbar)(6\\pi^2n)^{-1/3}$? In m/s.`, `${m[1]}は $\\theta_D = ${m[2]}$ K、$n = ${sig(m[3], 3)}$ 個/m³ です。デバイ音速 $v = (k_B\\theta_D/\\hbar)(6\\pi^2n)^{-1/3}$ はいくらですか。m/s で答えてください。`],
        a: { type: 'num', v, rel: 0.005, unit: ['m/s', 'm/s'] },
        hint: ['$k_B\\theta_D/\\hbar$ is the Debye angular frequency; $(6\\pi^2n)^{1/3}$ is the Debye wavenumber.', '$k_B\\theta_D/\\hbar$ はデバイ角振動数、$(6\\pi^2n)^{1/3}$ はデバイ波数です。'],
        sol: [[`$\\omega_D = k_B\\theta_D/\\hbar = ${sig((KB * m[2]) / HB, 4)}$ rad/s.`, `$\\omega_D = k_B\\theta_D/\\hbar = ${sig((KB * m[2]) / HB, 4)}$ rad/s です。`], [`$k_D = (6\\pi^2n)^{1/3} = ${sig(Math.cbrt(6 * PI * PI * m[3]), 4)}$ m$^{-1}$.`, `$k_D = (6\\pi^2n)^{1/3} = ${sig(Math.cbrt(6 * PI * PI * m[3]), 4)}$ m$^{-1}$ です。`], [`$v = \\omega_D/k_D = ${n(v, 0)}$ m/s, an average over one longitudinal and two slower transverse sound waves.`, `$v = \\omega_D/k_D = ${n(v, 0)}$ m/s で、1 つの縦波と、より遅い 2 つの横波の平均です。`]],
        set: { mat: mi },
      };
      if (form === 1) {
        const t = r.pick([0.01, 0.02, 0.03, 0.05]), Tk = Math.round(t * m[2] * 10) / 10, u = ((3 * PI ** 4) / 5) * m[3] * KB * Tk ** 4 / m[2] ** 3;
        return {
          q: [`Use the low-temperature law $u = \\tfrac{3\\pi^4}{5}nk_BT^4/\\theta_D^3$ to find the phonon energy density of ${m[0].toLowerCase()} ($\\theta_D = ${m[2]}$ K, $n = ${sig(m[3], 3)}$ m$^{-3}$) at $${n(Tk, 1)}$ K. In J/m³.`, `低温の法則 $u = \\tfrac{3\\pi^4}{5}nk_BT^4/\\theta_D^3$ を使って、$${n(Tk, 1)}$ K での${m[1]}（$\\theta_D = ${m[2]}$ K、$n = ${sig(m[3], 3)}$ m$^{-3}$）のフォノンのエネルギー密度を求めてください。J/m³ で答えてください。`],
          a: { type: 'num', v: u, rel: 0.01, unit: ['J/m³', 'J/m³'] },
          hint: ['$3\\pi^4/5 = 58.45$.', '$3\\pi^4/5 = 58.45$ です。'],
          sol: [[`$nk_B = ${sig(m[3] * KB, 4)}$ J m$^{-3}$ K$^{-1}$ and $T^4/\\theta_D^3 = ${sig(Tk ** 4 / m[2] ** 3, 4)}$ K.`, `$nk_B = ${sig(m[3] * KB, 4)}$ J m$^{-3}$ K$^{-1}$、$T^4/\\theta_D^3 = ${sig(Tk ** 4 / m[2] ** 3, 4)}$ K です。`], [`$u = 58.45 \\times ${sig(m[3] * KB, 4)} \\times ${sig(Tk ** 4 / m[2] ** 3, 4)}$ $= ${sig(u, 3)}$ J/m³.`, `$u = 58.45 \\times ${sig(m[3] * KB, 4)} \\times ${sig(Tk ** 4 / m[2] ** 3, 4)}$ $= ${sig(u, 3)}$ J/m³ です。`]],
          set: { mat: mi, lT: lTset(Tk) },
        };
      }
      const vv = r.step(1000, 12000, 250), ratio = 1.5 * (C0 / vv) ** 3;
      return {
        q: [`In a cold crystal with average sound speed $${vv}$ m/s, how many times more energy does the phonon gas hold than black-body radiation at the same temperature?`, `平均音速が $${vv}$ m/s の冷たい結晶で、フォノン気体は、同じ温度の黒体放射の何倍のエネルギーをもちますか。`],
        a: { type: 'num', v: ratio, rel: 0.005 },
        hint: ['Three polarizations against two, and the density of modes goes as $1/v^3$.', '偏りは 3 つ対 2 つで、モードの密度は $1/v^3$ に比例します。'],
        sol: [[`$c/v = ${sig(C0 / vv, 5)}$, so $(c/v)^3 = ${sig((C0 / vv) ** 3, 4)}$.`, `$c/v = ${sig(C0 / vv, 5)}$ なので $(c/v)^3 = ${sig((C0 / vv) ** 3, 4)}$ です。`], [`The ratio is $\\tfrac32(c/v)^3 = ${sig(ratio, 3)}$: radiation is a negligible share of a solid’s heat.`, `比は $\\tfrac32(c/v)^3 = ${sig(ratio, 3)}$ です。固体の熱のうち、放射が占める割合は無視できます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), mi = r.int(0, 6), m = MATS[mi];
      if (form === 0) {
        const Tc = Math.cbrt((3 * m[3] * KB) / AR);
        return {
          q: [`Treating ${m[0].toLowerCase()}’s lattice as classical, $u \\approx 3nk_BT$ with $n = ${sig(m[3], 3)}$ m$^{-3}$, at what temperature would black-body radiation $aT^4$ hold as much energy? In kelvin.`, `${m[1]}の格子を古典的に扱い、$n = ${sig(m[3], 3)}$ m$^{-3}$ として $u \\approx 3nk_BT$ とします。黒体放射 $aT^4$ が同じだけのエネルギーをもつのは何 K ですか。`],
          a: { type: 'num', v: Tc, rel: 0.01, unit: ['K', 'K'] },
          hint: ['Solve $aT^4 = 3nk_BT$ for $T$.', '$aT^4 = 3nk_BT$ を $T$ について解きます。'],
          sol: [[`$T^3 = 3nk_B/a = ${sig((3 * m[3] * KB) / AR, 4)}$ K$^3$.`, `$T^3 = 3nk_B/a = ${sig((3 * m[3] * KB) / AR, 4)}$ K$^3$ です。`], [`$T = ${sig(Tc, 3)}$ K, like the core of the Sun: in any real solid the lattice holds almost all the heat.`, `$T = ${sig(Tc, 3)}$ K で、太陽の中心のような温度です。現実の固体では、熱のほとんどすべてを格子がもっています。`]],
          set: { mat: mi },
        };
      }
      if (form === 1) {
        const th = r.step(100, 2000, 20), nn = r.step(3, 15, 0.5) * 1e28, Tk = r.step(1, 6, 0.5), u = Number(sig(((3 * PI ** 4) / 5) * nn * KB * Tk ** 4 / th ** 3, 3).replace(' \\times 10^{', 'e').replace('}', '')), thFit = Math.cbrt((((3 * PI ** 4) / 5) * nn * KB * Tk ** 4) / u);
        return {
          q: [`A crystal with $n = ${sig(nn, 3)}$ atoms/m³ holds a lattice energy density of $${sig(u, 3)}$ J/m³ at $${n(Tk, 1)}$ K. Assuming the $T^4$ law, what is its Debye temperature? In kelvin.`, `$n = ${sig(nn, 3)}$ 個/m³ の結晶が、$${n(Tk, 1)}$ K で $${sig(u, 3)}$ J/m³ の格子エネルギー密度をもちます。$T^4$ 則を仮定すると、デバイ温度はいくらですか。K で答えてください。`],
          a: { type: 'num', v: thFit, rel: 0.01, unit: ['K', 'K'] },
          hint: ['Solve $u = \\tfrac{3\\pi^4}{5}nk_BT^4/\\theta_D^3$ for $\\theta_D$.', '$u = \\tfrac{3\\pi^4}{5}nk_BT^4/\\theta_D^3$ を $\\theta_D$ について解きます。'],
          sol: [[`$\\theta_D^3 = 58.45 \\times ${sig(nn * KB, 4)} \\times ${n(Tk, 1)}^4/${sig(u, 3)}$ $= ${sig(thFit ** 3, 4)}$ K$^3$.`, `$\\theta_D^3 = 58.45 \\times ${sig(nn * KB, 4)} \\times ${n(Tk, 1)}^4/${sig(u, 3)}$ $= ${sig(thFit ** 3, 4)}$ K$^3$ です。`], [`$\\theta_D = ${n(thFit, 0)}$ K. A stiffer, lighter lattice has a higher $\\theta_D$ and stores less energy at the same low temperature.`, `$\\theta_D = ${n(thFit, 0)}$ K です。硬く軽い格子ほど $\\theta_D$ が高く、同じ低温でたくわえるエネルギーは少なくなります。`]],
        };
      }
      const f = r.pick([1.5, 2, 2.5, 3, 4]), fac = 1 / f ** 3;
      return {
        q: [`Two crystals have the same number of atoms per cubic meter, but the second’s sound speed is $${n(f, 1)}$ times the first’s. At the same low temperature, what is the ratio of the second’s phonon energy density to the first’s?`, `2 つの結晶は 1 立方メートルあたりの原子数が同じですが、2 つ目の音速は 1 つ目の $${n(f, 1)}$ 倍です。同じ低温で、2 つ目のフォノンのエネルギー密度は 1 つ目の何倍ですか。`],
        a: { type: 'num', v: fac, rel: 0.005 },
        hint: ['At low temperature $u \\propto T^4/v^3$, and $\\theta_D \\propto v$ at fixed $n$.', '低温では $u \\propto T^4/v^3$ で、$n$ が一定なら $\\theta_D \\propto v$ です。'],
        sol: [['The number of modes below a given frequency falls as $1/v^3$ when sound is faster.', '音が速いと、ある振動数以下のモードの数は $1/v^3$ で減ります。'], [`So the ratio is $1/${n(f, 1)}^3 = ${n(fac, 4)}$. This is why diamond, with its very fast sound, has so little heat capacity at room temperature.`, `したがって比は $1/${n(f, 1)}^3 = ${n(fac, 4)}$ です。音がとても速いダイヤモンドの比熱が、室温でこれほど小さいのはこのためです。`]],
      };
    },
  ];
})();
