'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, G = 9.81, E = 200e9, Kst = (4 * E * 0.04 * 0.0013 ** 3) / 0.25 ** 3;
  const snap = (x, s) => Math.round(x / s) * s;

  /* ---------------- eb-shake ---------------- */
  Q['eb-shake'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.step(2, 12, 0.5), m = r.step(1, 6, 0.5), f = Math.sqrt((k * 1000) / m) / (2 * PI);
        return {
          q: [`A one-story frame has a floor of mass $${n(m, 1)}$ kg on columns of total stiffness $${n(k, 1)}$ kN/m. What is its natural frequency? In Hz, two decimals.`, `1 層の骨組で、質量 $${n(m, 1)}$ kg の床が、合計の剛性が $${n(k, 1)}$ kN/m の柱に載っています。固有振動数はいくらですか。Hz で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: f, tol: 0.006, unit: ['Hz', 'Hz'] },
          hint: ['$f=\\frac{1}{2\\pi}\\sqrt{k/m}$, with $k$ in N/m.', '$f=\\frac{1}{2\\pi}\\sqrt{k/m}$ で、$k$ は N/m で表します。'],
          sol: [[`$\\omega=\\sqrt{${n(k * 1000, 0)}/${n(m, 1)}}=${n(2 * PI * f, 2)}$ rad/s.`, `$\\omega=\\sqrt{${n(k * 1000, 0)}/${n(m, 1)}}=${n(2 * PI * f, 2)}$ rad/s です。`], [`$f=\\omega/2\\pi=${n(f, 2)}$ Hz, a period of $${n(1 / f, 3)}$ s.`, `$f=\\omega/2\\pi=${n(f, 2)}$ Hz、周期は $${n(1 / f, 3)}$ s です。`]],
        };
      }
      if (form === 1) {
        const q = r.pick([1.1, 1.2, 1.25, 1.5, 2, 0.5, 0.8]);
        return {
          q: [`The steel strips of a frame are made $${n(q, 2)}$ times as thick, with everything else unchanged. By what factor does each story’s stiffness change?`, `骨組の鋼の板ばねの厚さを $${n(q, 2)}$ 倍にし、ほかは変えません。各層の剛性は何倍になりますか。`],
          a: { type: 'num', v: q ** 3, rel: 0.006 },
          hint: ['The second moment of area of a strip goes as the cube of its thickness.', '板ばねの断面二次モーメントは厚さの 3 乗に比例します。'],
          sol: [[`$k=4Ebt^3/h^3$, so the factor is $${n(q, 2)}^3=${n(q ** 3, 3)}$.`, `$k=4Ebt^3/h^3$ なので、$${n(q, 2)}^3=${n(q ** 3, 3)}$ 倍です。`], [`The natural frequencies change by the square root of that, $${n(Math.sqrt(q ** 3), 3)}$.`, `固有振動数はその平方根の $${n(Math.sqrt(q ** 3), 3)}$ 倍になります。`]],
        };
      }
      const md = r.int(1, 5), F = [2.1486, 6.2719, 9.887, 12.7011, 14.4863];
      return {
        q: [`The table shakes the five-story frame steadily at $${n(F[md - 1], 2)}$ Hz, the natural frequency of mode ${md}. How many times does the leaning direction change between neighboring floors, going up from floor 1 to the roof?`, `振動台が 5 階建ての骨組を、${md} 次モードの固有振動数 $${n(F[md - 1], 2)}$ Hz で一定に揺らしています。1 階の床から屋上まで上がっていくとき、隣り合う床で動く向きは何回逆になりますか。`],
        a: { type: 'int', v: md - 1 },
        hint: ['Mode 1 has all floors moving together. Each higher mode adds one reversal.', '1 次モードではすべての床が同じ向きに動きます。次数が 1 つ上がるごとに、逆転が 1 回増えます。'],
        sol: [['In mode 1 every floor moves the same way, so there is no reversal.', '1 次モードではすべての床が同じ向きに動くので、逆転はありません。'], [`Each higher mode adds one still point, so mode ${md} has $${md - 1}$.`, `次数が 1 つ上がるごとに動かない場所が 1 つ増えるので、${md} 次モードでは $${md - 1}$ 回です。`]],
        set: { drive: 0, f: snap(F[md - 1], 0.05) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.int(2, 9), md = r.int(1, Math.min(3, N)), f0 = r.step(1, 8, 0.5), f = 2 * f0 * Math.sin(((2 * md - 1) * PI) / (2 * (2 * N + 1)));
        return {
          q: [`A frame has $${N}$ equal stories with $\\frac{1}{2\\pi}\\sqrt{k/m}=${n(f0, 1)}$ Hz. What is the natural frequency of mode ${md}? In Hz, two decimals.`, `同じ層が $${N}$ 個ある骨組で、$\\frac{1}{2\\pi}\\sqrt{k/m}=${n(f0, 1)}$ Hz です。${md} 次モードの固有振動数はいくらですか。Hz で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: f, tol: 0.006, unit: ['Hz', 'Hz'] },
          hint: ['Put $n$ and $N$ into $f_n=2f_0\\sin\\frac{(2n-1)\\pi}{2(2N+1)}$.', '$f_n=2f_0\\sin\\frac{(2n-1)\\pi}{2(2N+1)}$ に $n$ と $N$ を入れます。'],
          sol: [[`The angle is $\\frac{${2 * md - 1}\\pi}{${2 * (2 * N + 1)}}$, or $${n(((2 * md - 1) * 180) / (2 * (2 * N + 1)), 2)}^\\circ$.`, `角度は $\\frac{${2 * md - 1}\\pi}{${2 * (2 * N + 1)}}$、つまり $${n(((2 * md - 1) * 180) / (2 * (2 * N + 1)), 2)}^\\circ$ です。`], [`$f_{${md}}=2\\times${n(f0, 1)}\\times${n(f / 2 / f0, 4)}=${n(f, 2)}$ Hz.`, `$f_{${md}}=2\\times${n(f0, 1)}\\times${n(f / 2 / f0, 4)}=${n(f, 2)}$ Hz です。`]],
        };
      }
      if (form === 1) {
        const z = r.step(2, 10, 0.5), u = r.step(1, 6, 1), a = (1.2517 * u) / (2 * z / 100);
        return {
          q: [`At the first natural frequency the roof sways $\\Gamma_1/(2\\zeta)$ times as far as the table, with $\\Gamma_1=1.252$. The table moves $\\pm${u}$ mm and the damping ratio is $${n(z, 1)}\\%$. How far does the roof sway? In mm, to the nearest mm.`, `1 次の固有振動数では、屋上は台の $\\Gamma_1/(2\\zeta)$ 倍揺れ、$\\Gamma_1=1.252$ です。台は $\\pm${u}$ mm 動き、減衰比は $${n(z, 1)}\\%$ です。屋上の揺れは何 mm ですか。1 mm の位まで答えてください。`],
          a: { type: 'num', v: a, tol: 0.6, unit: ['mm', 'mm'] },
          hint: ['Write the damping ratio as a decimal before dividing.', '減衰比を小数に直してから割ります。'],
          sol: [[`$\\Gamma_1/(2\\zeta)=1.252/${n((2 * z) / 100, 3)}=${n(a / u, 1)}$.`, `$\\Gamma_1/(2\\zeta)=1.252/${n((2 * z) / 100, 3)}=${n(a / u, 1)}$ です。`], [`The roof sways $${n(a / u, 1)}\\times${u}=${n(a, 0)}$ mm to each side. Doubling the damping would halve it.`, `屋上は左右に $${n(a / u, 1)}\\times${u}=${n(a, 0)}$ mm ずつ揺れます。減衰を 2 倍にすれば半分になります。`]],
          set: { drive: 0, f: 2.15, zeta: z },
        };
      }
      const b = r.pick([30, 40, 50, 60]), t = r.step(1, 2.5, 0.1), h = r.pick([200, 250, 300]), k = (4 * E * (b / 1000) * (t / 1000) ** 3) / (h / 1000) ** 3;
      return {
        q: [`A story stands on four steel strips, each $${b}$ mm wide, $${n(t, 1)}$ mm thick and $${h}$ mm long, clamped at both ends. With $E=200$ GPa, what is its stiffness $k=4Ebt^3/h^3$? In kN/m, two decimals.`, `1 つの層が、幅 $${b}$ mm、厚さ $${n(t, 1)}$ mm、長さ $${h}$ mm の両端固定の鋼の板ばね 4 枚で立っています。$E=200$ GPa のとき、剛性 $k=4Ebt^3/h^3$ はいくらですか。kN/m で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: k / 1000, tol: 0.006, rel: 0.004, unit: ['kN/m', 'kN/m'] },
        hint: ['Put every length in meters.', '長さはすべて m に直します。'],
        sol: [[`$t^3/h^3=(${n(t, 1)}/${h})^3=${sig((t / h) ** 3, 4)}$.`, `$t^3/h^3=(${n(t, 1)}/${h})^3=${sig((t / h) ** 3, 4)}$ です。`], [`$k=4\\times2\\times10^{11}\\times${b / 1000}\\times${sig((t / h) ** 3, 4)}=${n(k, 0)}$ N/m, or $${n(k / 1000, 2)}$ kN/m.`, `$k=4\\times2\\times10^{11}\\times${b / 1000}\\times${sig((t / h) ** 3, 4)}=${n(k, 0)}$ N/m、つまり $${n(k / 1000, 2)}$ kN/m です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.step(30, 90, 5), share = (100 / s) / (100 / s + 4);
        return {
          q: [`Five stories act as springs in series under the same sideways force. The first has $${s}\\%$ of the stiffness of each of the others. What share of the total sway is in the first story? In percent, one decimal.`, `同じ水平力を受ける 5 つの層は、直列につながったばねとしてはたらきます。1 階の剛性は、ほかの各層の $${s}\\%$ です。全体の変形のうち、1 階が占める割合はいくらですか。パーセントで、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: 100 * share, tol: 0.06, unit: ['%', '%'] },
          hint: ['Each story stretches by force over stiffness.', '各層の変形は、力を剛性で割ったものです。'],
          sol: [[`Take the others’ drift as 1 each: the first story drifts $1/${n(s / 100, 2)}=${n(100 / s, 3)}$.`, `ほかの層の変形を 1 ずつとすると、1 階の変形は $1/${n(s / 100, 2)}=${n(100 / s, 3)}$ です。`], [`Its share is $${n(100 / s, 3)}/(${n(100 / s, 3)}+4)=${n(100 * share, 1)}\\%$; with equal stories it would be $20\\%$.`, `割合は $${n(100 / s, 3)}/(${n(100 / s, 3)}+4)=${n(100 * share, 1)}\\%$ です。各層が等しければ $20\\%$ です。`]],
          set: { drive: 2, soft: s },
        };
      }
      if (form === 1) return {
        q: ['A frame of $N$ equal stories has $\\omega_1=2\\omega_0\\sin\\frac{\\pi}{2(2N+1)}$ with $\\omega_0=\\sqrt{k/m}$. For a tall frame, what does the ratio of periods $T_1/T_0$ tend to, as a function of $N$? Write the leading term using $x=2N+1$.', '同じ層が $N$ 個ある骨組では $\\omega_1=2\\omega_0\\sin\\frac{\\pi}{2(2N+1)}$、$\\omega_0=\\sqrt{k/m}$ です。背の高い骨組で、周期の比 $T_1/T_0$ はどんな式に近づきますか。$x=2N+1$ を使って主要項を書いてください。'],
        a: { type: 'expr', v: 'x/pi', vars: ['x'], dom: { x: [20, 60] }, lhs: ['$T_1/T_0\\approx$', '$T_1/T_0\\approx$'] },
        hint: ['For a small angle, $\\sin\\theta\\approx\\theta$.', '角度が小さいとき、$\\sin\\theta\\approx\\theta$ です。'],
        sol: [['$\\omega_1\\approx2\\omega_0\\cdot\\frac{\\pi}{2x}=\\frac{\\pi\\omega_0}{x}$.', '$\\omega_1\\approx2\\omega_0\\cdot\\frac{\\pi}{2x}=\\frac{\\pi\\omega_0}{x}$ です。'], ['Periods are inverse to frequencies, so $T_1/T_0\\approx x/\\pi$.', '周期は振動数の逆数なので、$T_1/T_0\\approx x/\\pi$ です。'], ['The period grows in proportion to the number of stories, which is why tall buildings sway slowly.', '周期は階数に比例して長くなります。高い建物がゆっくり揺れるのはこのためです。']],
      };
      const c = r.int(3, 12), q = r.pick([0.5, 0.4, 0.3, 0.25, 0.6]), z = Math.log(1 / q) / (2 * PI * c);
      return {
        q: [`After the release the roof’s swing falls to $${n(q, 2)}$ of its size in $${c}$ cycles of mode 1. What is the damping ratio? In percent, two decimals. (Damping is small.)`, `手を離した後、屋上の揺れは 1 次モードの $${c}$ 周期で $${n(q, 2)}$ 倍に小さくなりました。減衰比はいくらですか。パーセントで、小数第 2 位まで答えてください（減衰は小さいとします）。`],
        a: { type: 'num', v: 100 * z, tol: 0.012, unit: ['%', '%'] },
        hint: ['Each cycle multiplies the swing by $e^{-2\\pi\\zeta}$.', '1 周期ごとに揺れは $e^{-2\\pi\\zeta}$ 倍になります。'],
        sol: [[`$e^{-2\\pi\\zeta\\cdot${c}}=${n(q, 2)}$, so $\\zeta=\\ln(1/${n(q, 2)})/(2\\pi\\times${c})$.`, `$e^{-2\\pi\\zeta\\cdot${c}}=${n(q, 2)}$ なので、$\\zeta=\\ln(1/${n(q, 2)})/(2\\pi\\times${c})$ です。`], [`$\\zeta=${n(Math.log(1 / q), 4)}/${n(2 * PI * c, 2)}=${n(100 * z, 2)}\\%$. This is how damping is measured on real buildings.`, `$\\zeta=${n(Math.log(1 / q), 4)}/${n(2 * PI * c, 2)}=${n(100 * z, 2)}\\%$ です。実際の建物の減衰もこうして測ります。`]],
        set: { drive: 2, zeta: Math.min(15, Math.max(2, snap(100 * z, 0.5))) },
      };
    },
  ];

  /* ---------------- eb-isolation ---------------- */
  Q['eb-isolation'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.step(0.5, 3, 0.05), T = 2 * PI * Math.sqrt(R / G);
        return {
          q: [`A building slides on dishes of radius $R=${n(R, 2)}$ m. What is its sliding period? In seconds, two decimals. ($g=9.81$ m/s$^2$)`, `建物が半径 $R=${n(R, 2)}$ m の皿の上を滑ります。滑りの周期はいくらですか。秒で、小数第 2 位まで答えてください（$g=9.81$ m/s$^2$）。`],
          a: { type: 'num', v: T, tol: 0.006, unit: ['s', '秒'] },
          hint: ['It is the period of a pendulum of length $R$.', '長さ $R$ の振り子の周期と同じです。'],
          sol: [[`$T=2\\pi\\sqrt{R/g}=2\\pi\\sqrt{${n(R, 2)}/9.81}$.`, `$T=2\\pi\\sqrt{R/g}=2\\pi\\sqrt{${n(R, 2)}/9.81}$ です。`], [`$T=${n(T, 2)}$ s, whatever the building weighs.`, `$T=${n(T, 2)}$ 秒で、建物の重さにはよりません。`]],
          set: { R: snap(R, 0.05) },
        };
      }
      if (form === 1) {
        const mu = r.step(0.02, 0.12, 0.01), W = r.step(5, 90, 5);
        return {
          q: [`A building of weight $${W}$ MN rests on sliders with friction $\\mu=${n(mu, 2)}$. What sideways force is needed to start it sliding from the center of the dishes? In MN, two decimals.`, `重さ $${W}$ MN の建物が、摩擦係数 $\\mu=${n(mu, 2)}$ のスライダーに載っています。皿の中央から滑り出させるのに必要な水平力はいくらですか。MN で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: mu * W, tol: 0.006, unit: ['MN', 'MN'] },
          hint: ['At the center the dish is level, so only friction resists.', '中央では皿は水平なので、抵抗するのは摩擦だけです。'],
          sol: [[`$F=\\mu W=${n(mu, 2)}\\times${W}=${n(mu * W, 2)}$ MN.`, `$F=\\mu W=${n(mu, 2)}\\times${W}=${n(mu * W, 2)}$ MN です。`], [`Until the ground accelerates at more than about $${n(mu, 2)}g$, a rigid building would not slide at all.`, `地面の加速度が約 $${n(mu, 2)}g$ を超えるまで、剛体の建物ならまったく滑りません。`]],
          set: { mu },
        };
      }
      const R = r.step(0.5, 3, 0.25), u = r.step(20, 100, 10), z = (u * u) / (2 * R * 1000);
      return {
        q: [`On a dish of radius $${n(R, 2)}$ m the slab has slid $${u}$ mm from the center. About how far has it been lifted? In mm, one decimal.`, `半径 $${n(R, 2)}$ m の皿の上で、床板が中央から $${u}$ mm 滑りました。およそどれだけ持ち上がっていますか。mm で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: z, tol: 0.06, unit: ['mm', 'mm'] },
        hint: ['For small slides $z\\approx u^2/2R$; keep both in mm.', '滑りが小さいとき $z\\approx u^2/2R$ です。どちらも mm で計算します。'],
        sol: [[`$z\\approx${u}^2/(2\\times${n(R * 1000, 0)})$.`, `$z\\approx${u}^2/(2\\times${n(R * 1000, 0)})$ です。`], [`$z=${n(z, 1)}$ mm: a tiny climb, but the whole weight of the building goes up it.`, `$z=${n(z, 1)}$ mm です。わずかな登りですが、建物の重さがすべてそこを登ります。`]],
        set: { R, view: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.step(0.5, 3, 0.25), mu = r.step(0.02, 0.12, 0.01), u = r.step(20, 100, 10), F = mu + u / 1000 / R;
        return {
          q: [`Dishes of radius $${n(R, 2)}$ m have friction $${n(mu, 2)}$. The slab is $${u}$ mm out and still moving outward. What is the bearings’ force on it, as a fraction of the weight? Three decimals.`, `半径 $${n(R, 2)}$ m、摩擦係数 $${n(mu, 2)}$ の皿の上で、床板が $${u}$ mm の位置にあり、まだ外へ動いています。支承が床板を押し戻す力は重さの何倍ですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: F, tol: 0.0006 },
          hint: ['Moving outward, friction and the slope of the dish pull the same way.', '外へ動いているときは、摩擦と皿の傾きが同じ向きに引きます。'],
          sol: [[`The slope gives $u/R=${n(u / 1000, 3)}/${n(R, 2)}=${n(u / 1000 / R, 4)}$.`, `傾きによる分は $u/R=${n(u / 1000, 3)}/${n(R, 2)}=${n(u / 1000 / R, 4)}$ です。`], [`$F/W=${n(u / 1000 / R, 4)}+${n(mu, 2)}=${n(F, 3)}$. On the way back it would be $${n(u / 1000 / R - mu, 3)}$.`, `$F/W=${n(u / 1000 / R, 4)}+${n(mu, 2)}=${n(F, 3)}$ です。戻るときは $${n(u / 1000 / R - mu, 3)}$ になります。`]],
          set: { R, mu },
        };
      }
      if (form === 1) {
        const mu = r.step(0.02, 0.12, 0.01), W = r.step(10, 90, 5), u = r.step(100, 400, 50), En = 4 * mu * W * u;
        return {
          q: [`A building of weight $${W}$ MN slides back and forth between $\\pm${u}$ mm on bearings with friction $${n(mu, 2)}$. How much energy does friction take out in one full cycle? In kJ.`, `重さ $${W}$ MN の建物が、摩擦係数 $${n(mu, 2)}$ の支承の上で $\\pm${u}$ mm の間を往復します。1 往復で摩擦が奪うエネルギーはいくらですか。kJ で答えてください。`],
          a: { type: 'num', v: En, rel: 0.005, unit: ['kJ', 'kJ'] },
          hint: ['The path in one cycle is $4u$. MN times mm gives kJ.', '1 往復の道のりは $4u$ です。MN と mm の積は kJ になります。'],
          sol: [[`$E=4\\mu Wu=4\\times${n(mu, 2)}\\times${W}\\times${u}$.`, `$E=4\\mu Wu=4\\times${n(mu, 2)}\\times${W}\\times${u}$ です。`], [`$E=${n(En, 0)}$ kJ, the area of the loop on the force graph.`, `$E=${n(En, 0)}$ kJ で、力のグラフのループの面積です。`]],
          set: { mu },
        };
      }
      const T = r.step(1.5, 3.4, 0.1), R = G * (T / (2 * PI)) ** 2;
      return {
        q: [`A designer wants a sliding period of $${n(T, 1)}$ s. What radius must the dishes have? In m, two decimals.`, `滑りの周期を $${n(T, 1)}$ 秒にしたいとします。皿の半径はいくらにすればよいですか。m で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: R, tol: 0.006, unit: ['m', 'm'] },
        hint: ['Solve $T=2\\pi\\sqrt{R/g}$ for $R$.', '$T=2\\pi\\sqrt{R/g}$ を $R$ について解きます。'],
        sol: [[`$R=g(T/2\\pi)^2=9.81\\times(${n(T, 1)}/6.2832)^2$.`, `$R=g(T/2\\pi)^2=9.81\\times(${n(T, 1)}/6.2832)^2$ です。`], [`$R=${n(R, 2)}$ m. Doubling the period takes four times the radius.`, `$R=${n(R, 2)}$ m です。周期を 2 倍にするには、半径を 4 倍にする必要があります。`]],
        set: { R: Math.min(3, Math.max(0.5, snap(R, 0.05))) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.step(0.5, 3, 0.25), mu = r.step(0.02, 0.12, 0.01), u = 1000 * mu * R;
        return {
          q: [`When the shaking stops, the slab can come to rest off center, held by friction. What is the farthest it can be left standing on dishes of radius $${n(R, 2)}$ m with friction $${n(mu, 2)}$? In mm, to the nearest mm.`, `揺れが止まったとき、床板は摩擦に支えられて中央からずれたまま止まることがあります。半径 $${n(R, 2)}$ m、摩擦係数 $${n(mu, 2)}$ の皿では、最大でどれだけずれて止まれますか。mm で、1 mm の位まで答えてください。`],
          a: { type: 'num', v: u, tol: 0.6, unit: ['mm', 'mm'] },
          hint: ['It stays put while the pull of the slope is no more than friction.', '傾きが引き戻す力が摩擦を超えない間は、止まったままです。'],
          sol: [['It can rest wherever $Wu/R\\le\\mu W$.', '$Wu/R\\le\\mu W$ である所なら、どこでも止まれます。'], [`$u=\\mu R=${n(mu, 2)}\\times${n(R * 1000, 0)}=${n(u, 0)}$ mm. A flatter dish gives a longer period but recenters less well.`, `$u=\\mu R=${n(mu, 2)}\\times${n(R * 1000, 0)}=${n(u, 0)}$ mm です。平たい皿ほど周期は長くなりますが、中央に戻る力は弱くなります。`]],
          set: { R, mu },
        };
      }
      if (form === 1) return {
        q: ['A slab slides between $\\pm u$ on dishes of radius $R$ with friction $\\mu$. The equivalent damping ratio is $\\zeta=E/(2\\pi k_{\\rm eff}u^2)$, with $E=4\\mu Wu$ and $k_{\\rm eff}=W(1/R+\\mu/u)$. Write $\\zeta$ in terms of $x=u/(\\mu R)$.', '床板が、半径 $R$、摩擦係数 $\\mu$ の皿の上で $\\pm u$ の間を滑ります。等価な減衰比は $\\zeta=E/(2\\pi k_{\\rm eff}u^2)$ で、$E=4\\mu Wu$、$k_{\\rm eff}=W(1/R+\\mu/u)$ です。$\\zeta$ を $x=u/(\\mu R)$ で表してください。'],
        a: { type: 'expr', v: '2/(pi*(1+x))', vars: ['x'], dom: { x: [0.4, 6] }, lhs: ['$\\zeta=$', '$\\zeta=$'] },
        hint: ['Divide top and bottom by $\\mu Wu$.', '分子と分母を $\\mu Wu$ で割ります。'],
        sol: [['$k_{\\rm eff}u^2=W(u^2/R+\\mu u)=\\mu Wu(1+x)$.', '$k_{\\rm eff}u^2=W(u^2/R+\\mu u)=\\mu Wu(1+x)$ です。'], ['$\\zeta=\\frac{4\\mu Wu}{2\\pi\\mu Wu(1+x)}=\\frac{2}{\\pi(1+x)}$.', '$\\zeta=\\frac{4\\mu Wu}{2\\pi\\mu Wu(1+x)}=\\frac{2}{\\pi(1+x)}$ です。'], ['Small slides are damped strongly and large ones less, so friction matters least just when the earthquake is worst.', '小さな滑りほど減衰が大きく、大きな滑りでは小さくなります。つまり、摩擦の効果は地震が最も激しいときに最も小さくなります。']],
      };
      return {
        q: ['A bank and a paper warehouse are built on identical sliding dishes. The warehouse is later filled and its weight doubles. What happens to its sliding period?', '銀行と紙の倉庫が、同じ滑り皿の上に建っています。あとで倉庫に荷物が入り、重さが 2 倍になりました。倉庫の滑りの周期はどうなりますか。'],
        a: { type: 'choice', opts: [['It stays the same', '変わらない'], ['It grows by a factor $\\sqrt2$', '$\\sqrt2$ 倍に長くなる'], ['It doubles', '2 倍になる'], ['It shrinks by a factor $\\sqrt2$', '$1/\\sqrt2$ 倍に短くなる']], v: 0 },
        hint: ['Both the restoring force and the mass come from the weight.', '復元力も質量も、重さから決まります。'],
        sol: [['The dish’s stiffness is $W/R$ and the mass is $W/g$, so both double.', '皿の剛性は $W/R$、質量は $W/g$ なので、どちらも 2 倍になります。'], ['Their ratio, and so $T=2\\pi\\sqrt{R/g}$, is unchanged. On rubber pads the stiffness would stay fixed, and the period would grow by $\\sqrt2$.', 'その比は変わらず、$T=2\\pi\\sqrt{R/g}$ も変わりません。ゴムの支承なら剛性は一定なので、周期は $\\sqrt2$ 倍に延びます。']],
        set: { R: r.pick([0.5, 1, 1.5, 2]) },
      };
    },
  ];

  /* ---------------- eb-tuned-mass ---------------- */
  Q['eb-tuned-mass'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const T = r.step(5, 7.6, 0.2), l = (G * T * T) / (4 * PI * PI);
        return {
          q: [`How long must a hanging weight’s cables be for it to swing with a period of $${n(T, 1)}$ s? In m, one decimal. ($g=9.81$ m/s$^2$)`, `吊ったおもりが周期 $${n(T, 1)}$ 秒で振れるには、ケーブルの長さはいくら必要ですか。m で、小数第 1 位まで答えてください（$g=9.81$ m/s$^2$）。`],
          a: { type: 'num', v: l, tol: 0.06, unit: ['m', 'm'] },
          hint: ['Solve $T=2\\pi\\sqrt{\\ell/g}$ for $\\ell$.', '$T=2\\pi\\sqrt{\\ell/g}$ を $\\ell$ について解きます。'],
          sol: [[`$\\ell=gT^2/4\\pi^2=9.81\\times${n(T * T, 2)}/39.478$.`, `$\\ell=gT^2/4\\pi^2=9.81\\times${n(T * T, 2)}/39.478$ です。`], [`$\\ell=${n(l, 1)}$ m, about ${n(l / 4.2, 0)} stories.`, `$\\ell=${n(l, 1)}$ m で、およそ ${n(l / 4.2, 0)} 階分です。`]],
          set: { len: Math.min(15, Math.max(9, snap(l, 0.05))) },
        };
      }
      const M1 = r.step(20, 90, 5), mu = r.pick([0.5, 1, 1.5, 2, 3]);
      return {
        q: [`$${M1}{,}000$ tonnes of a tower take part in its first mode. What mass of ball gives a mass ratio of $${n(mu, 1)}\\%$? In tonnes.`, `塔の 1 次モードでは $${M1}{,}000$ トンが動きます。質量比を $${n(mu, 1)}\\%$ にするには、球の質量は何トン必要ですか。`],
        a: { type: 'num', v: M1 * 10 * mu, rel: 0.005, unit: ['tonnes', 'トン'] },
        hint: ['The mass ratio is the ball’s mass over the moving mass of the tower.', '質量比は、球の質量を、塔の動く質量で割ったものです。'],
        sol: [[`$m=\\mu M=${n(mu / 100, 3)}\\times${M1}{,}000$.`, `$m=\\mu M=${n(mu / 100, 3)}\\times${M1}{,}000$ です。`], [`$m=${n(M1 * 10 * mu, 0)}$ tonnes. Steel weighs 7.85 tonnes per cubic meter, so this is a ball ${n(2 * Math.cbrt((3 * M1 * 10 * mu) / (4 * PI * 7.85)), 1)} m across.`, `$m=${n(M1 * 10 * mu, 0)}$ トンです。鋼は 1 立方メートルあたり 7.85 トンなので、直径 ${n(2 * Math.cbrt((3 * M1 * 10 * mu) / (4 * PI * 7.85)), 1)} m の球になります。`]],
        set: { mu },
      };
    },
    (r) => {
      const form = r.int(0, 2), mu = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]), m = mu / 100;
      if (form === 0) {
        const Ts = r.step(5, 8, 0.2), Td = Ts * (1 + m), l = (G * Td * Td) / (4 * PI * PI);
        return {
          q: [`A tower sways with a period of $${n(Ts, 1)}$ s and carries a ball with $\\mu=${n(mu, 1)}\\%$. The best tuning is $\\omega_d/\\omega_s=1/(1+\\mu)$. What cable length does that need? In m, two decimals.`, `周期 $${n(Ts, 1)}$ 秒で揺れる塔に、$\\mu=${n(mu, 1)}\\%$ の球を吊ります。最良の調整は $\\omega_d/\\omega_s=1/(1+\\mu)$ です。ケーブルの長さはいくら必要ですか。m で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: l, tol: 0.012, unit: ['m', 'm'] },
          hint: ['The ball’s period must be $(1+\\mu)$ times the tower’s.', '球の周期を、塔の周期の $(1+\\mu)$ 倍にします。'],
          sol: [[`$T_d=${n(Ts, 1)}\\times${n(1 + m, 3)}=${n(Td, 3)}$ s.`, `$T_d=${n(Ts, 1)}\\times${n(1 + m, 3)}=${n(Td, 3)}$ 秒です。`], [`$\\ell=gT_d^2/4\\pi^2=${n(l, 2)}$ m.`, `$\\ell=gT_d^2/4\\pi^2=${n(l, 2)}$ m です。`]],
          set: { mu, ...(Math.abs(Ts - 6.8) < 0.01 ? { len: Math.min(15, snap(l, 0.05)) } : {}) },
        };
      }
      if (form === 1) {
        const z = 100 * Math.sqrt((3 * m) / (8 * (1 + m)));
        return {
          q: [`What damping ratio $\\sqrt{3\\mu/8(1+\\mu)}$ is best for a ball with $\\mu=${n(mu, 1)}\\%$? In percent, one decimal.`, `$\\mu=${n(mu, 1)}\\%$ の球に最良の減衰比 $\\sqrt{3\\mu/8(1+\\mu)}$ はいくらですか。パーセントで、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: z, tol: 0.06, unit: ['%', '%'] },
          hint: ['Use $\\mu$ as a decimal.', '$\\mu$ は小数で使います。'],
          sol: [[`$\\frac{3\\times${n(m, 3)}}{8\\times${n(1 + m, 3)}}=${sig((3 * m) / (8 * (1 + m)), 4)}$.`, `$\\frac{3\\times${n(m, 3)}}{8\\times${n(1 + m, 3)}}=${sig((3 * m) / (8 * (1 + m)), 4)}$ です。`], [`The square root is $${n(z / 100, 4)}$, or $${n(z, 1)}\\%$. A heavier ball wants more damping.`, `平方根は $${n(z / 100, 4)}$、つまり $${n(z, 1)}\\%$ です。重い球ほど、大きな減衰が必要です。`]],
          set: { mu, zd: snap(z, 0.5) },
        };
      }
      const pk = Math.sqrt(1 + 2 / m);
      return {
        q: [`With the best tuning and damping, an undamped tower with a ball of $\\mu=${n(mu, 1)}\\%$ sways at most $\\sqrt{1+2/\\mu}$ times its static sway. How many times is that? One decimal.`, `最良の調整と減衰のとき、減衰のない塔に $\\mu=${n(mu, 1)}\\%$ の球を付けると、揺れは最大でも静的な変位の $\\sqrt{1+2/\\mu}$ 倍です。何倍ですか。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: pk, tol: 0.06 },
        hint: ['Use $\\mu$ as a decimal.', '$\\mu$ は小数で使います。'],
        sol: [[`$2/\\mu=2/${n(m, 3)}=${n(2 / m, 1)}$.`, `$2/\\mu=2/${n(m, 3)}=${n(2 / m, 1)}$ です。`], [`$\\sqrt{${n(1 + 2 / m, 1)}}=${n(pk, 1)}$. A tower with 1% damping and no ball would reach 50 times.`, `$\\sqrt{${n(1 + 2 / m, 1)}}=${n(pk, 1)}$ 倍です。減衰 1 % で球のない塔なら 50 倍になります。`]],
        set: { mu },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['With the best damping, the highest response of an undamped tower is $\\sqrt{1+2/\\mu}$. What damping ratio $\\zeta$ of the tower alone would give the same peak $1/(2\\zeta)$? Write it in terms of $m=\\mu$.', '最良の減衰のとき、減衰のない塔の応答の最大は $\\sqrt{1+2/\\mu}$ です。塔だけで同じ高さの山 $1/(2\\zeta)$ になる減衰比 $\\zeta$ を、$m=\\mu$ で表してください。'],
        a: { type: 'expr', v: '1/(2*sqrt(1+2/m))', vars: ['m'], dom: { m: [0.005, 0.1] }, lhs: ['$\\zeta=$', '$\\zeta=$'] },
        hint: ['Set the two peak heights equal.', '2 つの山の高さを等しいとおきます。'],
        sol: [['$\\frac{1}{2\\zeta}=\\sqrt{1+\\frac2m}$.', '$\\frac{1}{2\\zeta}=\\sqrt{1+\\frac2m}$ です。'], ['$\\zeta=\\frac{1}{2\\sqrt{1+2/m}}\\approx\\frac12\\sqrt{m/2}$.', '$\\zeta=\\frac{1}{2\\sqrt{1+2/m}}\\approx\\frac12\\sqrt{m/2}$ です。'], ['A ball with 1% of the mass is worth about 3.5% of extra damping, far more than the 1% a tall tower has by itself.', '質量比 1 % の球は、約 3.5 % の減衰を加えたのと同じ効果があります。高い塔が自分でもつ 1 % よりずっと大きな値です。']],
      };
      if (form === 1) {
        const pct = r.pick([2, 4, 5, 6, 8, 10]), up = r.chance(0.5), l0 = 11.7, l = l0 * (1 + ((up ? 1 : -1) * 2 * pct) / 100), T0 = 2 * PI * Math.sqrt(l0 / G), T = 2 * PI * Math.sqrt(l / G);
        return {
          q: [`The cable below the frame is changed from $11.70$ m to $${n(l, 2)}$ m. By how many seconds does the ball’s period change? Two decimals, with sign.`, `枠より下のケーブルを $11.70$ m から $${n(l, 2)}$ m に変えます。球の周期は何秒変わりますか。符号を付けて、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: T - T0, tol: 0.012, unit: ['s', '秒'] },
          hint: ['Work out $2\\pi\\sqrt{\\ell/g}$ for both lengths.', '両方の長さについて $2\\pi\\sqrt{\\ell/g}$ を計算します。'],
          sol: [[`Before: $2\\pi\\sqrt{11.70/9.81}=${n(T0, 3)}$ s. After: $2\\pi\\sqrt{${n(l, 2)}/9.81}=${n(T, 3)}$ s.`, `変更前は $2\\pi\\sqrt{11.70/9.81}=${n(T0, 3)}$ 秒、変更後は $2\\pi\\sqrt{${n(l, 2)}/9.81}=${n(T, 3)}$ 秒です。`], [`The change is $${n(T - T0, 2)}$ s. The period goes as the square root, so it changes by about half the percentage of the length.`, `変化は $${n(T - T0, 2)}$ 秒です。周期は長さの平方根に比例するので、変化の割合は長さの変化の約半分です。`]],
          set: { len: Math.min(15, Math.max(9, snap(l, 0.05))) },
        };
      }
      return {
        q: ['The dampers under the ball are made so stiff that the ball can no longer move relative to the tower. What does the response curve look like?', '球の下のダンパーを非常に強くして、球が塔に対してまったく動けなくなりました。応答の曲線はどうなりますか。'],
        a: { type: 'choice', opts: [['One tall peak, at a slightly longer period than without the ball', '高い山が 1 つで、球がないときより周期がわずかに長い'], ['No peak at all', '山がまったくない'], ['Two low peaks of equal height', '同じ高さの低い山が 2 つ'], ['Two very tall, sharp peaks', '非常に高く鋭い山が 2 つ']], v: 0 },
        hint: ['A locked ball is just extra mass.', '固定された球は、ただの余分な質量です。'],
        sol: [['With no relative motion the dampers turn no energy into heat.', '相対的な動きがなければ、ダンパーはエネルギーを熱に変えません。'], ['The tower and ball move as one mass $M(1+\\mu)$, so the old peak returns at a period longer by a factor $\\sqrt{1+\\mu}$. Damping works only if the ball is free to swing.', '塔と球は 1 つの質量 $M(1+\\mu)$ として動くので、もとの山が、$\\sqrt{1+\\mu}$ 倍長い周期に戻ってきます。減衰は、球が自由に振れてはじめて効きます。']],
        set: { zd: 25, mu: r.pick([1, 2, 3]) },
      };
    },
  ];
})();
