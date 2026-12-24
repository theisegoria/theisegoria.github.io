'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const VR = 5.8845e-3, VG = 4.733, H = 6.62607e-34, KB = 1.380649e-23, U = 1.6605391e-27;
  const pr = (d, s, N) => s / (1 + 2 * N * s + 4 * d * d);
  const ATOMS = [['rubidium-87', 'ルビジウム 87', 86.909, 780.2, 6.07], ['sodium-23', 'ナトリウム 23', 22.99, 589.2, 9.79], ['cesium-133', 'セシウム 133', 132.905, 852.3, 5.23], ['lithium-7', 'リチウム 7', 7.016, 671.0, 5.87]];

  Q['ca-molasses'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const v = r.step(10, 300, 10), N = Math.round(v / VR);
        return { q: [`Each photon changes the speed of a rubidium atom by $5.88$ mm/s. How many photons stop an atom moving at $${v}$ m/s? Answer to within 1%.`, `光子 1 個はルビジウム原子の速さを $5.88$ mm/s 変えます。$${v}$ m/s で動く原子を止めるには、光子が何個必要ですか。1% 以内で答えてください。`],
          a: { type: 'num', v: v / 5.88e-3, rel: 0.01 }, hint: ['Divide the speed by the kick of one photon, in the same units.', '単位をそろえて、速さを光子 1 個分の変化で割ります。'],
          sol: [[`$${v}/0.00588 = ${n(v / 5.88e-3, 0)}$.`, `$${v}/0.00588 = ${n(v / 5.88e-3, 0)}$ です。`], [`An atom can scatter up to $1.9\\times10^7$ photons a second, so this takes at least $${n((N / 1.906e7) * 1e3, 2)}$ ms.`, `原子は 1 秒に最大 $1.9\\times10^7$ 個の光子を散乱できるので、少なくとも $${n((N / 1.906e7) * 1e3, 2)}$ ms かかります。`]] };
      }
      const red = r.chance(0.5), right = r.chance(0.5), d = r.step(0.5, 2, 0.25);
      return { q: [`The laser is tuned $${n(d, 2)}$ linewidths ${red ? 'below' : 'above'} resonance. An atom moves slowly to the ${right ? 'right' : 'left'} between two opposed beams. Which way is the net force?`, `レーザーは共鳴より線幅の $${n(d, 2)}$ 倍だけ${red ? '低く' : '高く'}合わせてあります。向かい合う 2 本の光の間で、原子がゆっくり${right ? '右' : '左'}へ動きます。合力はどちら向きですか。`],
        a: { type: 'choice', fixed: true, opts: [['To the left', '左向き'], ['To the right', '右向き'], ['There is none', '力ははたらかない']], v: red === right ? 0 : 1 }, hint: ['Which beam does the atom see closer to resonance?', '原子には、どちらの光が共鳴に近く見えますか。'],
        sol: [['The beam the atom runs into is shifted up in frequency, the other one down.', '原子が向かっていく光の振動数は高く、もう一方は低く見えます。'], [red ? 'Below resonance, up means closer: the opposing beam wins and the atom slows.' : 'Above resonance, up means further away: the beam from behind wins and the atom speeds up.', red ? '共鳴より下では、高くなると共鳴に近づきます。向かい合う光が勝ち、原子は減速します。' : '共鳴より上では、高くなると共鳴から離れます。後ろからの光が勝ち、原子は加速します。']], set: { det: red ? -d : d, N: 1 } };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = r.pick(ATOMS), T = (H * A[4] * 1e6) / (2 * KB) * 1e6;
        return { q: [`The cooling transition of ${A[0]} has a linewidth $\\Gamma/2\\pi = ${n(A[4], 2)}$ MHz. What is its Doppler limit $\\hbar\\Gamma/2k_B$? In µK, to the nearest microkelvin.`, `${A[1]}の冷却遷移の線幅は $\\Gamma/2\\pi = ${n(A[4], 2)}$ MHz です。ドップラー限界 $\\hbar\\Gamma/2k_B$ はいくらですか。µK で、1 µK の位まで答えてください。`],
          a: { type: 'num', v: T, tol: 1.1, unit: ['µK', 'µK'] }, hint: ['$\\hbar\\Gamma = h \\times (\\Gamma/2\\pi)$.', '$\\hbar\\Gamma = h \\times (\\Gamma/2\\pi)$ です。'],
          sol: [[`$h\\,\\Gamma/2\\pi = 6.626\\times10^{-34} \\times ${n(A[4], 2)}\\times10^6 = ${sig(H * A[4] * 1e6, 4)}$ J.`, `$h\\,\\Gamma/2\\pi = 6.626\\times10^{-34} \\times ${n(A[4], 2)}\\times10^6 = ${sig(H * A[4] * 1e6, 4)}$ J です。`], [`Dividing by $2k_B$ gives $${n(T, 0)}$ µK. A narrower line cools further, but more slowly.`, `$2k_B$ で割ると $${n(T, 0)}$ µK です。線幅が狭いほど低温まで冷えますが、時間がかかります。`]] };
      }
      if (form === 1) {
        const A = r.pick(ATOMS), v = (H / (A[2] * U * A[3] * 1e-9)) * 1e3;
        return { q: [`By how much does one photon of $${n(A[3], 1)}$ nm change the speed of an atom of ${A[0]}, mass $${n(A[2], 2)}$ u? In mm/s, one decimal.`, `波長 $${n(A[3], 1)}$ nm の光子 1 個は、質量 $${n(A[2], 2)}$ u の${A[1]}原子の速さをどれだけ変えますか。mm/s で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.12, unit: ['mm/s', 'mm/s'] }, hint: ['A photon carries momentum $h/\\lambda$; $1$ u is $1.6605\\times10^{-27}$ kg.', '光子の運動量は $h/\\lambda$、$1$ u は $1.6605\\times10^{-27}$ kg です。'],
          sol: [[`$h/\\lambda = ${sig(H / (A[3] * 1e-9), 4)}$ kg m/s.`, `$h/\\lambda = ${sig(H / (A[3] * 1e-9), 4)}$ kg m/s です。`], [`Divided by the mass this is $${n(v, 1)}$ mm/s, small beside the hundreds of meters per second of a warm atom.`, `質量で割ると $${n(v, 1)}$ mm/s です。暖かい原子の毎秒数百メートルに比べると、ごくわずかです。`]] };
      }
      const d = r.step(0.5, 4, 0.25), v = d * VG;
      return { q: [`Rubidium light is detuned by $\\delta = -${n(d, 2)}\\,\\Gamma$, and $\\Gamma/k = 4.733$ m/s. At what speed is an atom in resonance with the beam it is moving toward? In m/s, one decimal.`, `ルビジウム用の光を $\\delta = -${n(d, 2)}\\,\\Gamma$ に離調します。$\\Gamma/k = 4.733$ m/s のとき、向かってくる光と共鳴する原子の速さはいくらですか。m/s で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.06, unit: ['m/s', 'm/s'] }, hint: ['The Doppler shift $kv$ must make up the detuning.', 'ドップラーシフト $kv$ が離調を埋めます。'],
        sol: [['Resonance means $kv = |\\delta|$.', '共鳴の条件は $kv = |\\delta|$ です。'], [`$v = ${n(d, 2)} \\times 4.733 = ${n(v, 1)}$ m/s, where the force curve is near its peak.`, `$v = ${n(d, 2)} \\times 4.733 = ${n(v, 1)}$ m/s で、力の曲線はこの近くで最大になります。`]], set: { det: -d } };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return { q: ['In weak light the temperature reached at detuning $\\delta = -x\\,\\Gamma/2$ is $T = \\dfrac{\\hbar\\Gamma}{4k_B}\\left(x + \\dfrac1x\\right)$. Write $T/T_D$ as a function of $x$, where $T_D = \\hbar\\Gamma/2k_B$.', '弱い光では、離調 $\\delta = -x\\,\\Gamma/2$ で達する温度は $T = \\dfrac{\\hbar\\Gamma}{4k_B}\\left(x + \\dfrac1x\\right)$ です。$T_D = \\hbar\\Gamma/2k_B$ として、$T/T_D$ を $x$ の関数で書いてください。'],
        a: { type: 'expr', v: '(x+1/x)/2', vars: ['x'], dom: { x: [0.3, 5] }, lhs: ['$T/T_D =$', '$T/T_D =$'] }, hint: ['Divide by $\\hbar\\Gamma/2k_B$.', '$\\hbar\\Gamma/2k_B$ で割ります。'],
        sol: [['$T/T_D = \\tfrac12(x + 1/x)$.', '$T/T_D = \\tfrac12(x + 1/x)$ です。'], ['It is least, equal to 1, at $x = 1$: a detuning of half a linewidth.', '$x = 1$、つまり線幅の半分の離調で最小値 1 になります。']], set: { det: -0.5, s: 0.05 } };
      if (form === 1) {
        const x = r.pick([2, 3, 4, 5]), f = (x + 1 / x) / 2;
        return { q: [`In weak light $T/T_D = \\tfrac12(x + 1/x)$ with $x = 2|\\delta|/\\Gamma$. How hot is rubidium ($T_D = 146$ µK) at $\\delta = -${n(x / 2, 1)}\\,\\Gamma$? In µK.`, `弱い光では $x = 2|\\delta|/\\Gamma$ として $T/T_D = \\tfrac12(x + 1/x)$ です。$\\delta = -${n(x / 2, 1)}\\,\\Gamma$ のとき、ルビジウム（$T_D = 146$ µK）は何 µK になりますか。`],
          a: { type: 'num', v: 146 * f, rel: 0.006, unit: ['µK', 'µK'] }, hint: [`Here $x = ${x}$.`, `ここでは $x = ${x}$ です。`],
          sol: [[`$\\tfrac12(${x} + 1/${x}) = ${n(f, 3)}$.`, `$\\tfrac12(${x} + 1/${x}) = ${n(f, 3)}$ です。`], [`$T = ${n(f, 3)} \\times 146 = ${n(146 * f, 0)}$ µK. Far detuning gives a wide reach in speed at the price of temperature.`, `$T = ${n(f, 3)} \\times 146 = ${n(146 * f, 0)}$ µK です。大きな離調は広い範囲の速さを捕まえますが、温度は高くなります。`]], set: { det: -x / 2, s: 0.05 } };
      }
      const d = r.pick([0.5, 1, 1.5]), s = r.pick([0.2, 0.5, 1]), a = pr(d - 1, s, 1), b = pr(d + 1, s, 1), v = a - b;
      return { q: [`One pair of beams with $s = ${n(s, 1)}$ is detuned by $\\delta = -${n(d, 1)}\\,\\Gamma$. An atom moves so fast that $kv = \\Gamma$. How large is the slowing force, in units of $\\hbar k\\Gamma/2$? Three decimals.`, `$s = ${n(s, 1)}$ の 1 組の光が $\\delta = -${n(d, 1)}\\,\\Gamma$ に離調されています。原子の速さは $kv = \\Gamma$ です。減速する力は $\\hbar k\\Gamma/2$ を単位としていくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0012 }, hint: ['Each beam contributes $s/(1 + 2s + 4x^2)$, with $x$ its detuning as the atom sees it, in linewidths.', '光 1 本の寄与は $s/(1 + 2s + 4x^2)$ で、$x$ は原子から見た離調（線幅単位）です。'],
        sol: [[`Opposing beam: $x = ${n(1 - d, 1)}$, giving $${n(a, 4)}$. Beam from behind: $x = ${n(-1 - d, 1)}$, giving $${n(b, 4)}$.`, `向かい合う光：$x = ${n(1 - d, 1)}$ で $${n(a, 4)}$、後ろからの光：$x = ${n(-1 - d, 1)}$ で $${n(b, 4)}$ です。`], [`The difference is $${n(v, 3)}$.`, `差は $${n(v, 3)}$ です。`]], set: { N: 1, det: -d, s } };
    },
  ];

  Q['ca-mot'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const g = r.step(5, 20, 1), z = r.step(1, 12, 1), B = (g * z) / 10;
        return { q: [`The field of a trap grows by $${g}$ G per centimeter along its axis. How strong is it $${z}$ mm from the center? In gauss.`, `トラップの磁場は、軸に沿って 1 cm あたり $${g}$ G ずつ強くなります。中心から $${z}$ mm の点では何 G ですか。`], a: { type: 'num', v: B, tol: 0.03, unit: ['G', 'G'] }, hint: ['The field is zero at the center and grows in proportion to distance.', '磁場は中心で 0 で、距離に比例して強くなります。'],
          sol: [[`$${g} \\times ${n(z / 10, 1)} = ${n(B, 1)}$ G.`, `$${g} \\times ${n(z / 10, 1)} = ${n(B, 1)}$ G です。`], [`Across the axis, at the same distance, it is half of that.`, `軸に垂直な方向では、同じ距離でその半分です。`]] };
      }
      const k = r.int(0, 2), I = r.pick([0.8, 1, 1.2, 1.6]);
      return { q: [k === 0 ? 'The trap is working. Then the current in both coils is reversed and the light is left alone. What happens to the cloud?' : k === 1 ? 'The trap is working. Then the current is switched off and the light stays on. What happens to the cloud?' : 'The trap is working. Then the laser is tuned from below resonance to above it. What happens to the cloud?', k === 0 ? 'トラップが働いています。光はそのままで、両方のコイルの電流を逆にします。雲はどうなりますか。' : k === 1 ? 'トラップが働いています。光はつけたまま、電流を切ります。雲はどうなりますか。' : 'トラップが働いています。レーザーを共鳴の下から上へ合わせ直します。雲はどうなりますか。'],
        a: { type: 'choice', fixed: true, opts: [['It is pushed outward from the center, still under friction', '摩擦を受けながら、中心から外へ押し出される'], ['It is still slowed, but spreads with nothing to hold it', '減速はされるが、留める力がなく広がる'], ['The light heats it and it flies apart', '光に熱せられて飛び散る'], ['Nothing changes', '何も変わらない']], v: k }, hint: ['The spring comes from field and polarization together, the friction from the detuning.', 'ばねは磁場と偏光の組み合わせから、摩擦は離調から生じます。'],
        sol: [['Friction needs red detuning. The spring needs red detuning and a field of the right sign.', '摩擦には赤い離調が必要です。ばねには、赤い離調と正しい向きの磁場が必要です。'], [k === 0 ? 'Only the sign of the field changed, so the spring turns into a push outward.' : k === 1 ? 'Without a field only the friction is left: this is molasses.' : 'With blue detuning both change sign: the light drives the atoms faster.', k === 0 ? '磁場の符号だけが変わったので、ばねが外向きの力に変わります。' : k === 1 ? '磁場がなければ摩擦だけが残ります。これは光の糖蜜です。' : '青い離調では両方の符号が変わり、光が原子を加速します。']], set: k === 0 ? { I: -I } : k === 1 ? { I: 0 } : { det: 1, I } };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.step(6, 20, 1), z = r.step(2, 12, 1), f = (1.3996 * g * z) / 10;
        return { q: [`The level shifts by $1.40$ MHz per gauss. In a gradient of $${g}$ G/cm, by how much is it shifted $${z}$ mm from the center? In MHz, one decimal.`, `準位は 1 G あたり $1.40$ MHz ずれます。勾配 $${g}$ G/cm のとき、中心から $${z}$ mm の点でのずれはいくらですか。MHz で、小数第 1 位まで答えてください。`], a: { type: 'num', v: f, tol: 0.06, unit: ['MHz', 'MHz'] }, hint: ['First find the field there.', 'まず、その点の磁場を求めます。'],
          sol: [[`The field is $${g} \\times ${n(z / 10, 1)} = ${n((g * z) / 10, 1)}$ G.`, `磁場は $${g} \\times ${n(z / 10, 1)} = ${n((g * z) / 10, 1)}$ G です。`], [`The shift is $1.40 \\times ${n((g * z) / 10, 1)} = ${n(f, 1)}$ MHz, to be compared with the linewidth of $6.07$ MHz.`, `ずれは $1.40 \\times ${n((g * z) / 10, 1)} = ${n(f, 1)}$ MHz です。線幅の $6.07$ MHz と比べます。`]] };
      }
      if (form === 1) {
        const g = r.step(6, 20, 1), d = r.step(0.8, 2.6, 0.2), z = (d * 6.0666) / (1.3996 * g);
        return { q: [`The laser is $${n(d, 1)}$ linewidths of $6.07$ MHz below resonance, the level shifts $1.40$ MHz per gauss, and the gradient is $${g}$ G/cm. How far from the center is an atom at rest exactly in resonance with the inward beam? In cm, two decimals.`, `レーザーは共鳴より線幅（$6.07$ MHz）の $${n(d, 1)}$ 倍低く、準位は 1 G あたり $1.40$ MHz ずれ、勾配は $${g}$ G/cm です。静止した原子が内向きの光とちょうど共鳴するのは、中心から何 cm のところですか。小数第 2 位まで答えてください。`], a: { type: 'num', v: z, tol: 0.011, unit: ['cm', 'cm'] }, hint: ['The Zeeman shift has to equal the detuning.', 'ゼーマンシフトが離調と等しくなります。'],
          sol: [[`The detuning is $${n(d, 1)} \\times 6.07 = ${n(d * 6.0666, 2)}$ MHz, which takes $${n((d * 6.0666) / 1.3996, 2)}$ G.`, `離調は $${n(d, 1)} \\times 6.07 = ${n(d * 6.0666, 2)}$ MHz で、必要な磁場は $${n((d * 6.0666) / 1.3996, 2)}$ G です。`], [`That field is reached at $${n(z, 2)}$ cm. The force is greatest near there; further out the trap lets go.`, `その磁場になるのは $${n(z, 2)}$ cm の点です。力はこの近くで最大で、さらに外ではトラップが弱まります。`]], set: { det: -d } };
      }
      const f = r.step(100, 500, 20), g = r.step(1000, 6000, 200), w = 2 * Math.PI * f, over = g > 2 * w;
      return { q: [`A cloud feels a spring with frequency $${f}$ Hz and friction with $\\alpha/m = ${g}\\ \\mathrm{s^{-1}}$. How does it return to the center?`, `雲には、振動数 $${f}$ Hz のばねと、$\\alpha/m = ${g}\\ \\mathrm{s^{-1}}$ の摩擦がはたらきます。どのように中心へ戻りますか。`], a: { type: 'choice', fixed: true, opts: [['It creeps back without passing the center', '中心を通り過ぎずに、じわじわ戻る'], ['It passes the center and swings with shrinking amplitude', '中心を通り過ぎ、小さくなりながら振動する']], v: over ? 0 : 1 }, hint: ['Compare $\\alpha/m$ with $2\\omega$.', '$\\alpha/m$ と $2\\omega$ を比べます。'],
        sol: [[`$2\\omega = 4\\pi \\times ${f} = ${n(2 * w, 0)}\\ \\mathrm{s^{-1}}$.`, `$2\\omega = 4\\pi \\times ${f} = ${n(2 * w, 0)}\\ \\mathrm{s^{-1}}$ です。`], [over ? 'The friction is larger, so the motion is overdamped.' : 'The friction is smaller, so the cloud overshoots.', over ? '摩擦の方が大きいので、過減衰です。' : '摩擦の方が小さいので、雲は行き過ぎます。']] };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return { q: ['Two coaxial coils of radius $R$ at heights $\\pm h$ carry opposite currents. Their gradient is proportional to $h/(R^2 + h^2)^{5/2}$. For $R = 1$, write the derivative of $\\ln\\dfrac{h}{(1 + h^2)^{5/2}}$ with respect to $h$.', '半径 $R$ の同軸コイルが高さ $\\pm h$ にあり、逆向きの電流が流れています。磁場勾配は $h/(R^2 + h^2)^{5/2}$ に比例します。$R = 1$ として、$\\ln\\dfrac{h}{(1 + h^2)^{5/2}}$ の $h$ による導関数を書いてください。'],
        a: { type: 'expr', v: '1/h-5h/(1+h^2)', vars: ['h'], dom: { h: [0.3, 2] } }, hint: ['Split the logarithm.', '対数を分けます。'],
        sol: [['$\\ln h - \\tfrac52\\ln(1 + h^2)$ has derivative $1/h - 5h/(1 + h^2)$.', '$\\ln h - \\tfrac52\\ln(1 + h^2)$ の導関数は $1/h - 5h/(1 + h^2)$ です。'], ['It vanishes at $h = 1/2$: for the steepest field, set the coils one radius apart.', 'これは $h = 1/2$ で 0 になります。最も急な磁場を得るには、コイルの間隔を半径と等しくします。']] };
      if (form === 1) {
        const q = r.pick([2, 3, 4]), up = r.chance(0.5);
        return { q: [`The spring constant of the trap is $\\kappa = \\alpha\\beta/k$, with $\\beta$ proportional to the current. The current is ${up ? 'raised' : 'cut'} by a factor $${q * q}$. By what factor does the oscillation frequency change?`, `トラップのばね定数は $\\kappa = \\alpha\\beta/k$ で、$\\beta$ は電流に比例します。電流を ${up ? `$${q * q}$ 倍にすると` : `$1/${q * q}$ にすると`}、振動数は何倍になりますか。`], a: { type: 'num', v: up ? q : 1 / q, rel: 0.004 }, hint: ['$\\omega = \\sqrt{\\kappa/m}$.', '$\\omega = \\sqrt{\\kappa/m}$ です。'],
          sol: [[`$\\kappa$ changes by ${up ? `$${q * q}$` : `$1/${q * q}$`}, and $\\omega$ by its square root.`, `$\\kappa$ は ${up ? `$${q * q}$` : `$1/${q * q}$`} 倍になり、$\\omega$ はその平方根です。`], [`The factor is ${up ? `$${q}$` : `$1/${q}$`}. The friction does not depend on the current.`, `答えは ${up ? `$${q}$` : `$1/${q}$`} 倍です。摩擦は電流によりません。`]] };
      }
      const T = r.step(150, 400, 10), k = r.pick([1, 2, 4, 5]), s = Math.sqrt((KB * T * 1e-6) / (k * 1e-19)) * 1e6;
      return { q: [`Independent atoms at $${T}$ µK sit in a trap with spring constant $${k}\\times10^{-19}$ N/m. What is the spread $\\sqrt{\\langle z^2\\rangle}$ of the cloud? In µm, to the nearest micrometer.`, `$${T}$ µK の互いに独立な原子が、ばね定数 $${k}\\times10^{-19}$ N/m のトラップに入っています。雲の広がり $\\sqrt{\\langle z^2\\rangle}$ はいくらですか。µm で、1 µm の位まで答えてください。`], a: { type: 'num', v: s, tol: 1.1, unit: ['µm', 'µm'] }, hint: ['$\\tfrac12\\kappa\\langle z^2\\rangle = \\tfrac12k_BT$.', '$\\tfrac12\\kappa\\langle z^2\\rangle = \\tfrac12k_BT$ です。'],
        sol: [[`$\\langle z^2\\rangle = 1.381\\times10^{-23} \\times ${T}\\times10^{-6}/${k}\\times10^{-19} = ${sig((KB * T * 1e-6) / (k * 1e-19), 3)}$ m$^2$.`, `$\\langle z^2\\rangle = 1.381\\times10^{-23} \\times ${T}\\times10^{-6}/${k}\\times10^{-19} = ${sig((KB * T * 1e-6) / (k * 1e-19), 3)}$ m$^2$ です。`], [`The spread is $${n(s, 0)}$ µm. Real clouds are wider, because the atoms push one another apart with the light they scatter.`, `広がりは $${n(s, 0)}$ µm です。実際の雲は、散乱した光が原子どうしを押し広げるので、もっと大きくなります。`]] };
    },
  ];

  const UJ = (s) => { const u = Math.sqrt(8 / Math.PI) * ((2 * Math.PI) / 852) * 5.3 * s ** 0.75, j = (4 / Math.sqrt(Math.PI)) * s ** 0.75 * Math.exp(-2 * Math.sqrt(s)); return u / j; };
  Q['ca-lattice'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const l = r.pick([852, 1064, 780, 532, 1030]);
        return { q: [`A standing wave is made of light of wavelength $${l}$ nm. How far apart are its wells? In nm.`, `波長 $${l}$ nm の光で定在波を作ります。くぼみの間隔は何 nm ですか。`], a: { type: 'num', v: l / 2, tol: 0.6, unit: ['nm', 'nm'] }, hint: ['The intensity goes as $\\cos^2kx$.', '強度は $\\cos^2kx$ に比例します。'],
          sol: [['$\\cos^2kx$ repeats whenever $kx$ grows by $\\pi$, that is every $\\lambda/2$.', '$\\cos^2kx$ は $kx$ が $\\pi$ 増えるごと、つまり $\\lambda/2$ ごとに繰り返します。'], [`$${l}/2 = ${n(l / 2, 0)}$ nm.`, `$${l}/2 = ${n(l / 2, 0)}$ nm です。`]] };
      }
      const s = r.pick([4, 6, 8, 20, 24, 28]), sf = s < 12;
      return { q: [`Rubidium atoms, one a well, sit in a lattice $${s}\\,E_r$ deep; the transition lies near $13\\,E_r$. The light is switched off. What does the cloud look like after $15$ ms?`, `ルビジウム原子が、深さ $${s}\\,E_r$ の格子に 1 か所 1 個ずつ入っています。転移は $13\\,E_r$ 付近です。光を消して $15$ ms 後、雲はどう見えますか。`], a: { type: 'choice', fixed: true, opts: [['Sharp separate peaks', '離れた鋭いピーク'], ['One smooth, wide hill', '広くなめらかな 1 つの丘'], ['The same lattice of wells as before', '元と同じくぼみの並び']], v: sf ? 0 : 1 }, hint: ['Do the atoms share a common phase at this depth?', 'この深さで、原子は共通の位相をもっていますか。'],
        sol: [[sf ? 'At this depth the atoms still hop, and the matter wave has one phase everywhere.' : 'At this depth each atom is locked in its own well and the common phase is gone.', sf ? 'この深さでは原子はまだ飛び移り、物質波の位相はどこでも同じです。' : 'この深さでは、原子はそれぞれのくぼみに閉じ込められ、共通の位相はありません。'], [sf ? 'The waves from all the wells interfere, giving sharp peaks.' : 'Intensities add instead of amplitudes, giving a smooth hill.', sf ? 'すべてのくぼみからの波が干渉し、鋭いピークを作ります。' : '振幅ではなく強度が足され、なめらかな丘になります。']], set: { s, t: 15 } };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const t = r.step(5, 20, 1), x = 10.78 * t;
        return { q: [`In a lattice of $852$ nm light the first side peak of rubidium moves at $2\\hbar k/m = 10.8$ mm/s. How far from the center is it after $${t}$ ms? In µm.`, `$852$ nm の光の格子では、ルビジウムの最初の側方ピークが $2\\hbar k/m = 10.8$ mm/s で動きます。$${t}$ ms 後、中心から何 µm のところにありますか。`], a: { type: 'num', v: x, rel: 0.008, unit: ['µm', 'µm'] }, hint: ['1 mm/s is 1 µm per millisecond.', '1 mm/s は 1 ミリ秒あたり 1 µm です。'],
          sol: [[`$10.8 \\times ${t} = ${n(10.8 * t, 0)}$ µm.`, `$10.8 \\times ${t} = ${n(10.8 * t, 0)}$ µm です。`], ['The wells were only $0.43$ µm apart: free flight magnifies the pattern until a camera can see it.', 'くぼみの間隔は $0.43$ µm しかありません。自由飛行が模様を拡大し、カメラで見えるようにします。']], set: { t } };
      }
      const l = r.pick([852, 1064, 780]), m = 86.909 * U, f = (H / (2 * m * (l * 1e-9) ** 2)) / 1e3;
      return { q: [`What is the recoil energy $E_r = h^2/2m\\lambda^2$ of rubidium-87 ($m = 1.443\\times10^{-25}$ kg) in light of $${l}$ nm, as a frequency $E_r/h$? In kHz, two decimals.`, `$${l}$ nm の光の中のルビジウム 87（$m = 1.443\\times10^{-25}$ kg）の反跳エネルギー $E_r = h^2/2m\\lambda^2$ を、振動数 $E_r/h$ で表すと何 kHz ですか。小数第 2 位まで答えてください。`], a: { type: 'num', v: f, tol: 0.012, unit: ['kHz', 'kHz'] }, hint: ['$E_r/h = h/2m\\lambda^2$.', '$E_r/h = h/2m\\lambda^2$ です。'],
        sol: [[`$h/2m\\lambda^2 = 6.626\\times10^{-34}/(2 \\times 1.443\\times10^{-25} \\times (${l}\\times10^{-9})^2)$.`, `$h/2m\\lambda^2 = 6.626\\times10^{-34}/(2 \\times 1.443\\times10^{-25} \\times (${l}\\times10^{-9})^2)$ です。`], [`$= ${n(f, 2)}$ kHz, or $${n((f * 1e3 * H) / KB * 1e9, 0)}$ nK as a temperature: only very cold atoms can feel such a lattice.`, `$= ${n(f, 2)}$ kHz、温度にすると $${n((f * 1e3 * H) / KB * 1e9, 0)}$ nK です。ごく冷たい原子だけが、このような格子を感じます。`]] };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return { q: ['For deep wells $J/E_r \\approx \\dfrac{4}{\\sqrt\\pi}\\,s^{3/4}e^{-2\\sqrt s}$ and $U/E_r = C\\,s^{3/4}$, with $s = V_0/E_r$. Write $U/J$ divided by $C\\sqrt\\pi/4$ as a function of $s$.', '深いくぼみでは、$s = V_0/E_r$ として $J/E_r \\approx \\dfrac{4}{\\sqrt\\pi}\\,s^{3/4}e^{-2\\sqrt s}$、$U/E_r = C\\,s^{3/4}$ です。$U/J$ を $C\\sqrt\\pi/4$ で割ったものを $s$ の関数で書いてください。'],
        a: { type: 'expr', v: 'exp(2*sqrt(s))', vars: ['s'], dom: { s: [1, 9] } }, hint: ['The powers of $s$ cancel.', '$s$ のべきは打ち消し合います。'],
        sol: [['$U/J = C\\,\\dfrac{\\sqrt\\pi}{4}\\,e^{2\\sqrt s}$.', '$U/J = C\\,\\dfrac{\\sqrt\\pi}{4}\\,e^{2\\sqrt s}$ です。'], ['So the factor is $e^{2\\sqrt s}$: turning up the light changes the balance of repulsion and hopping exponentially.', 'よって答えは $e^{2\\sqrt s}$ です。光を強くすると、反発と飛び移りのつり合いが指数関数的に変わります。']] };
      if (form === 1) {
        const s = r.pick([5, 6, 8, 10, 15, 16, 18]), q = UJ(s), sup = q < 34.97;
        return { q: [`With $\\lambda = 852$ nm and a scattering length of $5.3$ nm the lattice formulas give $U/J = 0.0277\\,e^{2\\sqrt s}$. Find $U/J$ at $s = ${s}$. (The atoms lose their common wave at $35$.)`, `$\\lambda = 852$ nm、散乱長 $5.3$ nm では、格子の公式から $U/J = 0.0277\\,e^{2\\sqrt s}$ です。$s = ${s}$ での $U/J$ を求めてください（$35$ で共通の波が失われます）。`], a: { type: 'num', v: q, rel: 0.012 }, hint: ['Find $2\\sqrt s$ first.', 'まず $2\\sqrt s$ を求めます。'],
          sol: [[`$2\\sqrt{${s}} = ${n(2 * Math.sqrt(s), 3)}$, so $e^{2\\sqrt s} = ${n(Math.exp(2 * Math.sqrt(s)), 1)}$.`, `$2\\sqrt{${s}} = ${n(2 * Math.sqrt(s), 3)}$ なので $e^{2\\sqrt s} = ${n(Math.exp(2 * Math.sqrt(s)), 1)}$ です。`], [`$U/J = ${n(q, q < 100 ? 1 : 0)}$, ${sup ? 'below 35: a superfluid' : 'above 35: a Mott insulator'}.`, `$U/J = ${n(q, q < 100 ? 1 : 0)}$ で、${sup ? '35 より小さいので超流動です' : '35 より大きいのでモット絶縁体です'}。`]], set: { s } };
      }
      const M = r.pick([5, 7, 9, 11, 21, 65]);
      return { q: [`Waves from $${M}$ equal wells arrive in phase at a peak. How many times higher is the density there than if the $${M}$ wells had no common phase?`, `$${M}$ 個の同じくぼみからの波が、ピークで同じ位相で重なります。共通の位相がない場合に比べて、密度は何倍になりますか。`], a: { type: 'int', v: M }, hint: ['In phase the amplitudes add; without a common phase the intensities add.', '位相がそろえば振幅が、そろわなければ強度が足されます。'],
        sol: [[`In phase: $${M}^2$ times one well. Without phase: $${M}$ times.`, `そろう場合はくぼみ 1 個の $${M}^2$ 倍、そろわない場合は $${M}$ 倍です。`], [`The ratio is $${M}$. The number of atoms is the same, so the peaks must be about $${M}$ times narrower than their spacing.`, `比は $${M}$ です。原子の数は同じなので、ピークの幅は間隔の約 $${M}$ 分の 1 でなければなりません。`]] };
    },
  ];

})();
