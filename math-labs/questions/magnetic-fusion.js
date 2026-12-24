'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, E = 1.602176634e-19, MD = 3.3435837768e-27, KEV = 1e3 * E;
  const SV = { 10: 1.136e-22, 15: 2.74e-22, 20: 4.33e-22, 30: 6.68e-22 };           // m^3/s
  const f2 = (x) => sig(x, 3);

  Q['mf-lawson'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Pf = r.pick([500, 300, 16, 150, 60]), Ph = r.pick([50, 24, 25, 40, 30]);
        return { q: [`A plasma gives $${Pf}$ MW of fusion power while $${Ph}$ MW of heating is fed in. What is its gain $Q$?`, `プラズマが $${Pf}$ MW の核融合出力を出し、外から $${Ph}$ MW の加熱を受けています。利得 $Q$ はいくらですか。`],
          a: { type: 'num', v: Pf / Ph, rel: 0.006 }, hint: ['Gain is power out of the reactions over heating power in.', '利得は、反応の出力を外からの加熱で割ったものです。'],
          sol: [[`$Q = ${Pf}/${Ph} = ${f2(Pf / Ph)}$.`, `$Q = ${Pf}/${Ph} = ${f2(Pf / Ph)}$ です。`], [Pf > Ph ? 'More comes out than goes in. A power station still needs a much larger gain, because heaters and generators waste energy.' : 'Less comes out than goes in: this plasma is below breakeven.', Pf > Ph ? '入れた以上の出力が得られます。ただし、加熱装置や発電機にも無駄があるので、発電所にはもっと大きな利得が必要です。' : '入れた分より出力が小さく、損益分岐点に届いていません。']] };
      }
      if (form === 1) {
        const T = r.pick([1, 2, 5, 8, 10, 15, 20, 26, 40]);
        return { q: [`Plasma temperatures are given in keV, and 1 keV is $11.6$ million degrees. How many million degrees is $${T}$ keV?`, `プラズマの温度は keV で表し、1 keV は $1160$ 万度です。$${T}$ keV は何百万度ですか。`],
          a: { type: 'num', v: 11.6 * T, rel: 0.005, unit: ['million degrees', '百万度'] }, hint: ['Multiply.', '掛け算をします。'], sol: [[`$${T}\\times11.6 = ${n(11.6 * T, 1)}$ million degrees.`, `$${T}\\times11.6 = ${n(11.6 * T, 1)}$ 百万度です。`], ['The center of the Sun is at about 15 million degrees.', '太陽の中心は約 1500 万度です。']], set: { lt: Number(Math.log10(T).toFixed(2)) } };
      }
      const nn = r.pick([0.5, 1, 2, 4]), tau = r.pick([0.2, 0.5, 1, 2, 3.7]);
      return { q: [`A plasma holds $${n(nn, 1)}\\times10^{20}$ nuclei per cubic meter and keeps its heat for $${n(tau, 1)}$ s. What is $n\\tau_E$, in units of $10^{20}$ s/m³?`, `プラズマの密度は 1 立方メートルあたり $${n(nn, 1)}\\times10^{20}$ 個で、熱を $${n(tau, 1)}$ 秒保ちます。$n\\tau_E$ は $10^{20}$ s/m³ を単位としていくらですか。`],
        a: { type: 'num', v: nn * tau, rel: 0.005 }, hint: ['Multiply density by time.', '密度と時間を掛けます。'], sol: [[`$${n(nn, 1)}\\times${n(tau, 1)} = ${n(nn * tau, 2)}$.`, `$${n(nn, 1)}\\times${n(tau, 1)} = ${n(nn * tau, 2)}$ です。`], [nn * tau >= 1.56 ? 'That can ignite if the temperature is right.' : 'Even at the best temperature ignition needs about 1.56, so this falls short.', nn * tau >= 1.56 ? '温度が適切なら、自己点火できます。' : '最もよい温度でも、自己点火には約 1.56 が必要なので、足りません。']], set: { ln: Number((20 + Math.log10(nn * tau)).toFixed(2)) } };
    },
    (r) => {
      const form = r.int(0, 1), T = r.pick([10, 15, 20, 30]);
      if (form === 0) {
        const nn = r.pick([0.8, 1, 1.5, 2, 3]), p = 0.25 * (nn * 1e20) ** 2 * SV[T] * 3520 * KEV / 1e6;
        return { q: [`At $${T}$ keV the reaction rate is $\\langle\\sigma v\\rangle = ${sig(SV[T], 3)}$ m³/s, and each helium nucleus carries $5.64\\times10^{-13}$ J. How strongly does fusion heat a plasma of $${n(nn, 1)}\\times10^{20}$ nuclei per m³, half of each fuel? In MW/m³.`, `$${T}$ keV での反応率は $\\langle\\sigma v\\rangle = ${sig(SV[T], 3)}$ m³/s で、ヘリウム原子核は 1 個あたり $5.64\\times10^{-13}$ J を運びます。燃料が半分ずつで 1 m³ あたり $${n(nn, 1)}\\times10^{20}$ 個のプラズマを、核融合はどれだけの強さで加熱しますか。MW/m³ で答えてください。`],
          a: { type: 'num', v: p, rel: 0.01, unit: ['MW/m³', 'MW/m³'] }, hint: ['$P_\\alpha=\\tfrac14n^2\\langle\\sigma v\\rangle E_\\alpha$: the quarter is half of the nuclei times half.', '$P_\\alpha=\\tfrac14n^2\\langle\\sigma v\\rangle E_\\alpha$ です。4 分の 1 は、半分ずつの積です。'],
          sol: [[`$\\tfrac14(${n(nn, 1)}\\times10^{20})^2 = ${sig(0.25 * (nn * 1e20) ** 2, 3)}$.`, `$\\tfrac14(${n(nn, 1)}\\times10^{20})^2 = ${sig(0.25 * (nn * 1e20) ** 2, 3)}$ です。`], [`Times the rate and the energy: $${f2(p * 1e6)}$ W/m³, or $${f2(p)}$ MW/m³. The neutrons carry four times as much out of the plasma.`, `反応率とエネルギーを掛けて $${f2(p * 1e6)}$ W/m³、つまり $${f2(p)}$ MW/m³ です。中性子は、その 4 倍をプラズマの外へ運び出します。`]], set: { lt: Number(Math.log10(T).toFixed(2)) } };
      }
      const nn = r.pick([0.5, 1, 1.5, 2]), tau = r.pick([0.5, 1, 2, 3]), p = 3 * nn * 1e20 * T * KEV / tau / 1e6;
      return { q: [`A plasma has $${n(nn, 1)}\\times10^{20}$ nuclei and as many electrons per m³, all at $${T}$ keV, and holds its heat for $${n(tau, 1)}$ s. How fast does heat leak, $3nT/\\tau_E$? In MW/m³ (1 keV is $1.602\\times10^{-16}$ J).`, `プラズマの中に、1 m³ あたり $${n(nn, 1)}\\times10^{20}$ 個の原子核と同数の電子があり、すべて $${T}$ keV で、閉じ込め時間は $${n(tau, 1)}$ 秒です。熱のもれ $3nT/\\tau_E$ はいくらですか。MW/m³ で答えてください（1 keV は $1.602\\times10^{-16}$ J です）。`],
        a: { type: 'num', v: p, rel: 0.01, unit: ['MW/m³', 'MW/m³'] }, hint: ['Each particle stores $\\tfrac32T$, and there are $2n$ particles.', '粒子 1 個が $\\tfrac32T$ を蓄え、粒子は $2n$ 個あります。'],
        sol: [[`Stored heat: $3nT = 3\\times${n(nn, 1)}\\times10^{20}\\times${T}\\times1.602\\times10^{-16} = ${sig(p * tau * 1e6, 3)}$ J/m³.`, `蓄えた熱：$3nT = 3\\times${n(nn, 1)}\\times10^{20}\\times${T}\\times1.602\\times10^{-16} = ${sig(p * tau * 1e6, 3)}$ J/m³ です。`], [`Divided by $${n(tau, 1)}$ s: $${f2(p)}$ MW/m³.`, `$${n(tau, 1)}$ 秒で割ると $${f2(p)}$ MW/m³ です。`]], set: { lt: Number(Math.log10(T).toFixed(2)), ln: Number((20 + Math.log10(nn * tau)).toFixed(2)) } };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const f = r.pick([0.5, 2 / 3, 0.75, 0.2, 0.8, 0.9]), v = 5 * f / (1 - f), fs = { 0.5: '1/2', 0.75: '3/4', 0.2: '1/5', 0.8: '4/5', 0.9: '9/10' }[f] || '2/3';
        return { q: [`The helium carries one fifth of the fusion power and keeps it in the plasma. If helium supplies the fraction $${fs}$ of all the heating, what is the gain $Q$?`, `ヘリウムは核融合出力の 5 分の 1 を受け持ち、プラズマの中に残します。加熱全体のうち $${fs}$ をヘリウムがまかなうとき、利得 $Q$ はいくらですか。`],
          a: { type: 'num', v, rel: 0.006 }, hint: ['Let the total heating be 1. Helium gives $f$, the heaters $1-f$, and the fusion power is $5f$.', '加熱の合計を 1 とします。ヘリウムが $f$、外からの加熱が $1-f$、核融合出力は $5f$ です。'],
          sol: [[`$Q = 5f/(1-f)$ with $f=${fs}$.`, `$f=${fs}$ として $Q = 5f/(1-f)$ です。`], [`$Q = ${n(5 * f, 3)}/${n(1 - f, 3)} = ${f2(v)}$. As $f$ nears 1 the gain runs away: that is ignition.`, `$Q = ${n(5 * f, 3)}/${n(1 - f, 3)} = ${f2(v)}$ です。$f$ が 1 に近づくと利得は限りなく大きくなります。それが自己点火です。`]] };
      }
      return { q: ['Ignoring X-rays, write the gain $Q$ in terms of $x$, the ratio of the density-time product to the value that ignites at the same temperature ($x<1$). Helium carries one fifth of the fusion power.', 'X 線を無視します。密度と閉じ込め時間の積が、同じ温度で自己点火する値の $x$ 倍（$x<1$）のとき、利得 $Q$ を $x$ で表してください。ヘリウムは核融合出力の 5 分の 1 を運びます。'],
        a: { type: 'expr', v: '5x/(1-x)', vars: ['x'], dom: { x: [0.05, 0.92] }, lhs: ['$Q$', '$Q$'] }, hint: ['At ignition the helium heating equals the leak, so in general it is $x$ times the leak.', '自己点火ではヘリウムの加熱がもれに等しくなります。一般には、もれの $x$ 倍です。'],
        sol: [['The leak is proportional to $1/\\tau_E$, so $P_\\alpha = x\\,P_{\\rm leak}$ and the heaters supply $(1-x)P_{\\rm leak}$.', 'もれは $1/\\tau_E$ に比例するので $P_\\alpha = x\\,P_{\\rm leak}$ で、外からの加熱は $(1-x)P_{\\rm leak}$ です。'], ['Fusion power is $5P_\\alpha$, so $Q = 5x/(1-x)$.', '核融合出力は $5P_\\alpha$ なので、$Q = 5x/(1-x)$ です。'], ['Breakeven needs only $x=1/6$; a gain of 10 needs $x=2/3$. The last third brings all the rest.', '損益分岐点には $x=1/6$ で足り、利得 10 には $x=2/3$ が必要です。残りの 3 分の 1 で、利得は限りなく大きくなります。']] };
    },
  ];

  Q['mf-torus'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const [a, b] = r.pick([[3, 1], [5, 2], [9, 4], [7, 3], [8, 3], [2, 1], [11, 4]]);
        return { q: [`A field line goes $${a}$ times round the ring the long way while it goes $${b}$ ${b > 1 ? 'times' : 'time'} round the short way. What is its $q$?`, `磁力線が、短い方向に $${b}$ 周する間に、長い方向に $${a}$ 周します。$q$ はいくらですか。`],
          a: { type: 'num', v: a / b, tol: 0.006 }, hint: ['Long turns divided by short turns.', '長い方向の周回数を、短い方向の周回数で割ります。'], sol: [[`$q = ${a}/${b} = ${n(a / b, 3)}$.`, `$q = ${a}/${b} = ${n(a / b, 3)}$ です。`], [`After $${a}$ long turns the line is back where it started, so in one slice it leaves just $${a}$ dots.`, `長い方向に $${a}$ 周すると出発点に戻るので、断面には $${a}$ 個の点しか残りません。`]], set: { snap: 1 } };
      }
      return { q: ['Which part of a tokamak makes the field that wraps round the short way?', 'トカマクで、短い方向に巻く磁場をつくっているのはどれですか。'], a: { type: 'choice', opts: [['The current flowing in the plasma', 'プラズマの中を流れる電流'], ['The D-shaped coils', 'D 字形のコイル'], ['The metal wall', '金属の壁'], ['The hot nuclei themselves, by their charge', '熱い原子核の電荷']], v: 0 },
        hint: ['A straight current makes a field that circles round it.', 'まっすぐな電流は、そのまわりを回る磁場をつくります。'], sol: [['The D-shaped coils make the field that runs the long way.', 'D 字形のコイルがつくるのは、長い方向の磁場です。'], ['A current along the ring makes a field that circles the ring’s tube. The coil in the middle drives that current.', '輪に沿う電流は、輪の管を取り巻く磁場をつくります。その電流を流すのが中心のコイルです。']] };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const I = r.pick([8, 10, 12, 18, 20, 24]), v = 2.797 * 15 / I;
        return { q: [`At 15 million amperes the edge of this plasma has $q = 2.80$. The coils are unchanged. What is $q$ at the edge at $${I}$ million amperes?`, `1500 万アンペアのとき、このプラズマの縁では $q = 2.80$ です。コイルはそのままで、電流を $${I * 100}$ 万アンペアにすると、縁の $q$ はいくらになりますか。`],
          a: { type: 'num', v, rel: 0.01 }, hint: ['The short-way field is proportional to the current, and $q$ to its inverse.', '短い方向の磁場は電流に比例し、$q$ は電流に反比例します。'], sol: [[`$q = 2.80\\times15/${I} = ${n(v, 2)}$.`, `$q = 2.80\\times15/${I} = ${n(v, 2)}$ です。`], [v < 2 ? 'That is below 2: this plasma would kink and be lost.' : 'That stays above the limit of 2.', v < 2 ? '2 を下回るので、プラズマは折れ曲がって失われます。' : '限度の 2 より上に保たれています。']], set: { I, rho: 1 } };
      }
      const a = r.pick([0.5, 1, 1.5, 2]), R = r.pick([1.5, 3, 5, 6.2]), B = r.pick([2, 3, 5.3]), I = r.pick([1, 2, 3, 5]), Bp = 4e-7 * PI * I * 1e6 / (2 * PI * a), q = a * B / (R * Bp);
      return { q: [`A thin round ring has tube radius $${n(a, 1)}$ m, ring radius $${n(R, 1)}$ m, a long-way field of $${n(B, 1)}$ T and $${I}$ million amperes of current. Find $q = aB/(RB_p)$ at the edge, with $B_p = \\mu_0I/2\\pi a$.`, `細くて丸い輪があります。管の半径は $${n(a, 1)}$ m、輪の半径は $${n(R, 1)}$ m、長い方向の磁場は $${n(B, 1)}$ T、電流は $${I * 100}$ 万アンペアです。$B_p = \\mu_0I/2\\pi a$ として、縁での $q = aB/(RB_p)$ を求めてください。`],
        a: { type: 'num', v: q, rel: 0.01 }, hint: ['$\\mu_0/2\\pi = 2\\times10^{-7}$.', '$\\mu_0/2\\pi = 2\\times10^{-7}$ です。'], sol: [[`$B_p = 2\\times10^{-7}\\times${I}\\times10^6/${n(a, 1)} = ${f2(Bp)}$ T.`, `$B_p = 2\\times10^{-7}\\times${I}\\times10^6/${n(a, 1)} = ${f2(Bp)}$ T です。`], [`$q = ${n(a, 1)}\\times${n(B, 1)}/(${n(R, 1)}\\times${f2(Bp)}) = ${f2(q)}$. Stretching the plasma tall, as real machines do, raises $q$ at the same current.`, `$q = ${n(a, 1)}\\times${n(B, 1)}/(${n(R, 1)}\\times${f2(Bp)}) = ${f2(q)}$ です。実際の装置のようにプラズマを縦に伸ばすと、同じ電流でも $q$ が大きくなります。`]] };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const r1 = r.pick([2, 2.9, 1.5, 3]), r2 = r.pick([8, 10.6, 9, 12]), k = 2 / Math.log(r2 / r1), top = Math.sqrt(r1 * r2);
        return { q: [`A bending-free coil has radius of curvature proportional to the distance $R$ from the axis, and its tangent turns by the same amount while $\\ln R$ grows from the inner leg to the top as from the top to the outside. Its inner leg is at $${n(r1, 1)}$ m and its outermost point at $${n(r2, 1)}$ m. At what $R$ is its highest point? In meters.`, `曲げの力を受けないコイルでは、曲率半径が中心軸からの距離 $R$ に比例します。内側の脚から頂上までと、頂上から外端までで、$\\ln R$ の増え方は等しくなります。内側の脚は $${n(r1, 1)}$ m、外端は $${n(r2, 1)}$ m にあります。最も高い点の $R$ はいくらですか。m で答えてください。`],
          a: { type: 'num', v: top, rel: 0.01, unit: ['m', 'm'] }, hint: ['Equal steps in $\\ln R$ mean equal ratios.', '$\\ln R$ の増え方が等しいとは、比が等しいということです。'], sol: [['With $\\rho=R/k$ and slope angle $\\alpha$, $dR/R = \\cos\\alpha\\,d\\alpha/k$, so $\\ln R$ changes by $1/k$ on each side of the top.', '$\\rho=R/k$、傾きの角を $\\alpha$ とすると $dR/R = \\cos\\alpha\\,d\\alpha/k$ なので、$\\ln R$ は頂上の両側でそれぞれ $1/k$ だけ変わります。'], [`So the top is at the geometric mean: $\\sqrt{${n(r1, 1)}\\times${n(r2, 1)}} = ${n(top, 2)}$ m (here $k=${n(k, 2)}$). It lies closer to the axis than halfway, which is what gives the D its shape.`, `したがって頂上は相乗平均の位置、$\\sqrt{${n(r1, 1)}\\times${n(r2, 1)}} = ${n(top, 2)}$ m です（$k=${n(k, 2)}$）。中間より軸に近いので、D の字の形になります。`]] };
      }
      return { q: ['For a thin round ring with uniform current density, the short-way field at radius $r$ is $B_p = b\\,r$. The long-way field is $B$ and the ring radius $R$. Write $q = rB/(RB_p)$ in terms of $B$, $R$ and $b$.', '細くて丸い輪で電流密度が一様なとき、半径 $r$ での短い方向の磁場は $B_p = b\\,r$ です。長い方向の磁場を $B$、輪の半径を $R$ として、$q = rB/(RB_p)$ を $B$、$R$、$b$ で表してください。'],
        a: { type: 'expr', v: 'B/(R b)', vars: ['B', 'R', 'b'], lhs: ['$q$', '$q$'] }, hint: ['Substitute and cancel $r$.', '代入して $r$ を約分します。'], sol: [['$q = rB/(R\\,b\\,r) = B/(Rb)$.', '$q = rB/(R\\,b\\,r) = B/(Rb)$ です。'], ['The radius drops out: every surface winds the same way. Real currents are peaked in the middle, which makes $q$ rise toward the edge and gives neighboring surfaces different twists.', '半径が消えるので、どの面も同じ巻き方になります。実際の電流は中心に集まるので、$q$ は縁へ向かって大きくなり、隣り合う面のねじれ方に差が生まれます。']] };
    },
  ];

  Q['mf-drift'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const B = r.pick([2, 2.5, 3, 5, 5.3]), Ek = r.pick([10, 20, 50, 100, 200]), v = Math.sqrt(2 * Ek * KEV / MD), rc = MD * v / (E * B) * 100;
        return { q: [`A deuteron (mass $3.344\\times10^{-27}$ kg) moves straight across a $${n(B, 1)}$ T field at $${sig(v, 3)}$ m/s. What is the radius of its circle? In cm.`, `重水素の原子核（質量 $3.344\\times10^{-27}$ kg）が、$${n(B, 1)}$ T の磁場を垂直に横切って $${sig(v, 3)}$ m/s で動いています。描く円の半径はいくらですか。cm で答えてください。`],
          a: { type: 'num', v: rc, rel: 0.01, unit: ['cm', 'cm'] }, hint: ['$r_c = mv/eB$ with $e = 1.602\\times10^{-19}$ C.', '$r_c = mv/eB$、$e = 1.602\\times10^{-19}$ C です。'], sol: [[`$r_c = 3.344\\times10^{-27}\\times${sig(v, 3)}/(1.602\\times10^{-19}\\times${n(B, 1)}) = ${sig(rc / 100, 3)}$ m.`, `$r_c = 3.344\\times10^{-27}\\times${sig(v, 3)}/(1.602\\times10^{-19}\\times${n(B, 1)}) = ${sig(rc / 100, 3)}$ m です。`], [`That is $${f2(rc)}$ cm, tiny beside a plasma meters across.`, `つまり $${f2(rc)}$ cm で、数メートルのプラズマに比べるとごく小さな円です。`]], ...(Ek >= 20 ? { set: { E: Ek } } : {}) };
      }
      return { q: ['In a plain ring a deuteron drifts upward. Which way does an electron drift?', '単なる輪の中で、重水素の原子核は上へずれます。電子はどちらへずれますか。'], a: { type: 'choice', opts: [['Downward', '下へ'], ['Upward', '上へ'], ['Outward', '外側へ'], ['It does not drift', 'ずれない']], v: 0 }, hint: ['An electron circles the other way round.', '電子は逆向きに回ります。'], sol: [['The drift comes from loops that are tighter on the inside. Circling the other way reverses the leftover step.', 'ずれは、内側で小さくなる輪から生まれます。逆向きに回れば、残りのずれも逆になります。'], ['So charge separates, an electric field builds up from top to bottom, and that field pushes everything outward.', 'そのため電荷が分かれ、上下の間に電場ができ、その電場がすべてを外側へ押します。']], set: { I: 0 } };
    },
    (r) => {
      const Ek = r.pick([20, 50, 100, 200, 300]), R = r.pick([3, 3.7, 1.7, 6.2]), B = r.pick([2, 3, 5]), th = r.pick([30, 45, 60, 90, 0]), v2 = 2 * Ek * KEV / MD, c = Math.cos(th * PI / 180) ** 2, k = c + (1 - c) / 2, vd = MD * v2 * k / (E * B * R) / 1000;
      return { q: [`A deuteron of $${Ek}$ keV flies at $${th}^\\circ$ to a $${n(B, 1)}$ T field at $${n(R, 1)}$ m from the axis of a plain ring. How fast does it drift? In km/s. Use $v_d = \\frac{m}{eBR}(v_\\parallel^2+\\tfrac12v_\\perp^2)$ and $mv^2 = 2E$.`, `$${Ek}$ keV の重水素原子核が、単なる輪の中心軸から $${n(R, 1)}$ m のところを、$${n(B, 1)}$ T の磁場に対して $${th}^\\circ$ の向きに飛んでいます。ずれの速さはいくらですか。$v_d = \\frac{m}{eBR}(v_\\parallel^2+\\tfrac12v_\\perp^2)$ と $mv^2 = 2E$ を使い、km/s で答えてください。`],
        a: { type: 'num', v: vd, rel: 0.01, unit: ['km/s', 'km/s'] }, hint: ['Dividing an energy in eV by $e$ leaves volts: $mv^2/e = 2\\times E$ in volts.', 'eV で表したエネルギーを $e$ で割るとボルトになります。$mv^2/e = 2\\times E$（ボルト）です。'],
        sol: [[`$mv^2/e = ${2 * Ek}000$ V and the angle factor is $\\cos^2\\theta+\\tfrac12\\sin^2\\theta = ${n(k, 3)}$.`, `$mv^2/e = ${2 * Ek}000$ V、角度の因子は $\\cos^2\\theta+\\tfrac12\\sin^2\\theta = ${n(k, 3)}$ です。`], [`$v_d = ${2 * Ek}000\\times${n(k, 3)}/(${n(B, 1)}\\times${n(R, 1)}) = ${sig(vd * 1000, 3)}$ m/s $= ${f2(vd)}$ km/s.`, `$v_d = ${2 * Ek}000\\times${n(k, 3)}/(${n(B, 1)}\\times${n(R, 1)}) = ${sig(vd * 1000, 3)}$ m/s $= ${f2(vd)}$ km/s です。`], [`It would cross one meter in $${n(1000 / vd, 0)}$ millionths of a second.`, `1 m を 100 万分の $${n(1000 / vd, 0)}$ 秒で横切ります。`]], set: { I: 0, E: Ek } };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const Ro = r.pick([3.68, 4, 7, 8, 2]), Ri = Number((Ro * r.pick([0.5, 0.6, 0.7, 0.755])).toFixed(2)), th = Math.asin(Math.sqrt(Ri / Ro)) * 180 / PI;
        return { q: [`The field falls as $1/R$. A particle starts at $R = ${n(Ro, 2)}$ m, and its line reaches in to $R = ${n(Ri, 2)}$ m. Above what angle to the field is it turned back? In degrees.`, `磁場は $1/R$ に比例します。粒子は $R = ${n(Ro, 2)}$ m から出発し、磁力線は $R = ${n(Ri, 2)}$ m まで入りこみます。磁場に対する角度が何度を超えると引き返しますか。度で答えてください。`],
          a: { type: 'num', v: th, tol: 0.3, unit: ['°', '°'] }, hint: ['$\\sin^2\\theta/B$ stays constant, and the particle turns where $\\sin^2\\theta = 1$.', '$\\sin^2\\theta/B$ は一定に保たれ、$\\sin^2\\theta = 1$ になったところで引き返します。'], sol: [[`$\\sin^2\\theta = B_{\\rm start}/B_{\\rm inside} = ${n(Ri, 2)}/${n(Ro, 2)} = ${n(Ri / Ro, 4)}$.`, `$\\sin^2\\theta = B_{\\rm start}/B_{\\rm inside} = ${n(Ri, 2)}/${n(Ro, 2)} = ${n(Ri / Ro, 4)}$ です。`], [`$\\theta = ${n(th, 1)}^\\circ$. Particles steeper than this move on banana paths; the others circle the ring.`, `$\\theta = ${n(th, 1)}^\\circ$ です。これより大きい角度の粒子はバナナ形の道筋を動き、ほかの粒子は輪を回り続けます。`]] };
      }
      return { q: ['Directions of motion are spread evenly over all angles. The field is $x$ times as strong at the start as on the inside ($x<1$). Write the fraction of particles that are turned back, in terms of $x$.', '粒子の進む向きは、あらゆる方向に一様に広がっています。出発点の磁場は、内側の $x$ 倍（$x<1$）です。引き返す粒子の割合を $x$ で表してください。'],
        a: { type: 'expr', v: 'sqrt(1-x)', vars: ['x'], dom: { x: [0.1, 0.95] } }, hint: ['For evenly spread directions $\\cos\\theta$ is spread evenly between $-1$ and $1$.', '向きが一様なら、$\\cos\\theta$ は $-1$ から $1$ まで一様に分布します。'], sol: [['A particle is turned back when $\\sin^2\\theta > x$, that is $|\\cos\\theta| < \\sqrt{1-x}$.', '$\\sin^2\\theta > x$、つまり $|\\cos\\theta| < \\sqrt{1-x}$ のとき引き返します。'], ['Since $\\cos\\theta$ is evenly spread, that fraction is $\\sqrt{1-x}$.', '$\\cos\\theta$ は一様に分布するので、その割合は $\\sqrt{1-x}$ です。'], [`For $x = 0.755$, halfway out in the ring of this experiment, it is $${n(Math.sqrt(0.245), 2)}$: about half of all particles.`, `この実験の輪で中間の深さにあたる $x = 0.755$ では $${n(Math.sqrt(0.245), 2)}$ で、粒子の約半分です。`]] };
    },
  ];
})();
