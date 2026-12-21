'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI;

  /* ---------------- md-lennard-jones ---------------- */
  Q['md-lennard-jones'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const at = r.pick([['argon', 'アルゴン', 3.405], ['neon', 'ネオン', 2.75], ['krypton', 'クリプトン', 3.65], ['xenon', 'キセノン', 4.1], ['methane', 'メタン', 3.73]]), rm = Math.pow(2, 1 / 6) * at[2];
        return {
          q: [`For ${at[0]}, the Lennard-Jones parameter is $\\sigma = ${at[2]}$ Å. At what separation is the pair potential lowest? In Å.`, `${at[1]}のレナード・ジョーンズのパラメータは $\\sigma = ${at[2]}$ Å です。対ポテンシャルが最小になる距離はいくらですか。Å で答えてください。`],
          a: { type: 'num', v: rm, rel: 0.003, unit: ['Å', 'Å'] },
          hint: ['Set $dU/dr = 0$: the minimum is at $2^{1/6}\\sigma$.', '$dU/dr = 0$ とおくと、最小は $2^{1/6}\\sigma$ にあります。'],
          sol: [[`$2^{1/6} = ${n(Math.pow(2, 1 / 6), 4)}$.`, `$2^{1/6} = ${n(Math.pow(2, 1 / 6), 4)}$ です。`], [`$r_{\\min} = ${n(Math.pow(2, 1 / 6), 4)}\\times${at[2]} = ${n(rm, 3)}$ Å, where $U = -\\varepsilon$; the first peak of $g(r)$ sits close to it.`, `$r_{\\min} = ${n(Math.pow(2, 1 / 6), 4)}\\times${at[2]} = ${n(rm, 3)}$ Å で、そこでは $U = -\\varepsilon$ です。$g(r)$ の最初の山はその近くにあります。`]],
        };
      }
      const rr = r.pick([0.95, 1, 1.05, 1.1, 1.2, 1.3, 1.5, 1.8, 2, 2.2]), U = 4 * (Math.pow(rr, -12) - Math.pow(rr, -6));
      return {
        q: [`In reduced units, what is the Lennard-Jones energy $U = 4(r^{-12} - r^{-6})$ at $r = ${rr}$?`, `換算単位で、$r = ${rr}$ でのレナード・ジョーンズのエネルギー $U = 4(r^{-12} - r^{-6})$ はいくらですか。`],
        a: { type: 'num', v: U, tol: Math.max(0.0005, Math.abs(U) * 0.003) },
        hint: ['Compute $r^{-6}$ first and square it for $r^{-12}$.', '先に $r^{-6}$ を求め、それを 2 乗して $r^{-12}$ にします。'],
        sol: [[`$r^{-6} = ${n(Math.pow(rr, -6), 4)}$ and $r^{-12} = ${n(Math.pow(rr, -12), 4)}$.`, `$r^{-6} = ${n(Math.pow(rr, -6), 4)}$、$r^{-12} = ${n(Math.pow(rr, -12), 4)}$ です。`], [`$U = ${n(U, 4)}$: ${U > 0 ? 'repulsive, the atoms are pushed apart' : 'attractive, inside the well'}.`, `$U = ${n(U, 4)}$ で、${U > 0 ? '反発の領域で、原子は押し離されます' : '井戸の中の引力の領域です'}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const N = r.pick([64, 100, 144, 256]), Tt = r.step(0.4, 1.6, 0.05), K = Tt * (N - 1);
        return {
          q: [`A two-dimensional simulation of $N = ${N}$ atoms (total momentum zero) has total kinetic energy $K = ${n(K, 2)}\\,\\varepsilon$. With $K = (N - 1)k_BT$ in two dimensions, what is the temperature in units of $\\varepsilon/k_B$?`, `運動量の合計がゼロの、$N = ${N}$ 個の原子の 2 次元シミュレーションで、運動エネルギーの合計が $K = ${n(K, 2)}\\,\\varepsilon$ です。2 次元では $K = (N - 1)k_BT$ なので、温度は $\\varepsilon/k_B$ を単位としていくらですか。`],
          a: { type: 'num', v: Tt, tol: 0.002 },
          hint: ['Each atom has two degrees of freedom worth $\\tfrac12k_BT$ each; fixing the total momentum removes two.', '各原子は 2 つの自由度をもち、それぞれ $\\tfrac12k_BT$ です。全運動量を固定すると 2 つ減ります。'],
          sol: [[`$T = K/(N - 1) = ${n(K, 2)}/${N - 1}$.`, `$T = K/(N - 1) = ${n(K, 2)}/${N - 1}$ です。`], [`$T = ${n(Tt, 3)}$; for argon ($\\varepsilon/k_B = 120$ K) that is $${n(Tt * 120, 0)}$ K.`, `$T = ${n(Tt, 3)}$ で、アルゴン（$\\varepsilon/k_B = 120$ K）なら $${n(Tt * 120, 0)}$ K です。`]],
        };
      }
      const k = r.pick([1, 2, 4]), x0 = r.pick([1, 0.5, -0.8]), v0 = r.pick([0, 0.5, -0.4]), dt = r.pick([0.1, 0.2]);
      const vh = v0 + 0.5 * dt * (-k * x0), x1 = x0 + dt * vh, v1 = vh + 0.5 * dt * (-k * x1);
      return {
        q: [`A particle of unit mass on a spring $F = -${k}x$ is at $x = ${x0}$ with $v = ${v0}$. Take one velocity Verlet step of $\\Delta t = ${dt}$. What are the new position and velocity?`, `ばね $F = -${k}x$ につながれた質量 1 の粒子が、$x = ${x0}$、$v = ${v0}$ にあります。$\\Delta t = ${dt}$ の速度ベルレ法を 1 ステップ進めると、新しい位置と速度はいくらですか。`],
        a: { type: 'tuple', v: [x1, v1], labels: ['$x_1$', '$v_1$'], tol: 0.0006 },
        hint: ['Half kick with the old force, drift, then half kick with the new force.', '古い力で半分の蹴り、移動、新しい力でもう半分の蹴りです。'],
        sol: [[`$v_{1/2} = ${v0} + \\tfrac{${dt}}{2}(${n(-k * x0, 3)}) = ${n(vh, 4)}$, then $x_1 = ${x0} + ${dt}\\times${n(vh, 4)} = ${n(x1, 4)}$.`, `$v_{1/2} = ${v0} + \\tfrac{${dt}}{2}(${n(-k * x0, 3)}) = ${n(vh, 4)}$、続いて $x_1 = ${x0} + ${dt}\\times${n(vh, 4)} = ${n(x1, 4)}$ です。`], [`The new force is $${n(-k * x1, 4)}$, so $v_1 = ${n(vh, 4)} + \\tfrac{${dt}}{2}(${n(-k * x1, 4)}) = ${n(v1, 4)}$.`, `新しい力は $${n(-k * x1, 4)}$ なので、$v_1 = ${n(vh, 4)} + \\tfrac{${dt}}{2}(${n(-k * x1, 4)}) = ${n(v1, 4)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d0 = r.pick([2, 4, 6, 8]), dt0 = r.pick([0.004, 0.005, 0.01]), f = r.pick([2, 0.5, 4]), d1 = d0 * f * f;
        return {
          q: [`With $\\Delta t = ${dt0}$ the total energy of a run fluctuates by $${d0}\\times10^{-4}\\,\\varepsilon$ per atom. Velocity Verlet's error scales as $\\Delta t^2$. What fluctuation do you expect with $\\Delta t = ${n(dt0 * f, 4)}$? In units of $10^{-4}\\,\\varepsilon$.`, `$\\Delta t = ${dt0}$ では、試行の全エネルギーが原子あたり $${d0}\\times10^{-4}\\,\\varepsilon$ ゆらぎます。速度ベルレ法の誤差は $\\Delta t^2$ に比例します。$\\Delta t = ${n(dt0 * f, 4)}$ ではどれだけのゆらぎが予想されますか。$10^{-4}\\,\\varepsilon$ を単位として答えてください。`],
          a: { type: 'num', v: d1, rel: 0.005 },
          hint: ['Multiply by the square of the step ratio.', '刻みの比の 2 乗を掛けます。'],
          sol: [[`The step changes by a factor $${f}$, so the error changes by $${f}^2 = ${f * f}$.`, `刻みは $${f}$ 倍になるので、誤差は $${f}^2 = ${f * f}$ 倍になります。`], [`$${d0}\\times${f * f} = ${n(d1, 2)}$, in units of $10^{-4}\\,\\varepsilon$, as long as the step still resolves collisions.`, `$10^{-4}\\,\\varepsilon$ を単位として $${d0}\\times${f * f} = ${n(d1, 2)}$ です。ただし刻みがまだ衝突を分解できる限りです。`]],
          set: { dt: Math.min(0.025, Math.max(0.002, Math.round(dt0 * f * 1000) / 1000)) },
        };
      }
      if (form === 1) return {
        q: ['In reduced units the Lennard-Jones potential is $U = 4(r^{-12} - r^{-6})$. Write the radial force $F(r) = -dU/dr$.', '換算単位で、レナード・ジョーンズ・ポテンシャルは $U = 4(r^{-12} - r^{-6})$ です。動径方向の力 $F(r) = -dU/dr$ を書いてください。'],
        a: { type: 'expr', v: '48*r^(-13)-24*r^(-7)', vars: ['r'], dom: { r: [0.9, 2.5] }, lhs: ['$F(r) =$', '$F(r) =$'] },
        hint: ['Differentiate each power and change the sign.', 'それぞれのべきを微分し、符号を変えます。'],
        sol: [['$dU/dr = 4(-12r^{-13} + 6r^{-7})$.', '$dU/dr = 4(-12r^{-13} + 6r^{-7})$ です。'], ['$F = 48r^{-13} - 24r^{-7}$, which vanishes at $r^6 = 2$, the bottom of the well, and is repulsive inside it.', '$F = 48r^{-13} - 24r^{-7}$ で、井戸の底 $r^6 = 2$ でゼロになり、その内側では反発になります。']],
      };
      const rho = r.pick([0.5, 0.7, 0.8]), rr = r.pick([1.1, 1.2]), dr = 0.05, g = r.pick([2.5, 3, 3.5]), m = rho * 2 * PI * rr * dr * g;
      return {
        q: [`In a 2D fluid at density $\\rho = ${rho}$, $g(r) = ${g}$ at $r = ${rr}$. How many neighbors does an atom have, on average, in the ring from $r$ to $r + ${dr}$?`, `密度 $\\rho = ${rho}$ の 2 次元流体で、$r = ${rr}$ で $g(r) = ${g}$ です。$r$ から $r + ${dr}$ の輪の中に、原子は平均していくつの隣の原子をもちますか。`],
        a: { type: 'num', v: m, rel: 0.01 },
        hint: ['An ideal gas would have $\\rho\\,2\\pi r\\,dr$; multiply by $g(r)$.', '理想気体なら $\\rho\\,2\\pi r\\,dr$ です。それに $g(r)$ を掛けます。'],
        sol: [[`$\\rho\\,2\\pi r\\,dr = ${rho}\\times2\\pi\\times${rr}\\times${dr} = ${n(rho * 2 * PI * rr * dr, 4)}$.`, `$\\rho\\,2\\pi r\\,dr = ${rho}\\times2\\pi\\times${rr}\\times${dr} = ${n(rho * 2 * PI * rr * dr, 4)}$ です。`], [`Times $g = ${g}$: $${n(m, 3)}$ neighbors, ${g} times what an uncorrelated gas would put there.`, `$g = ${g}$ を掛けて $${n(m, 3)}$ 個で、相関のない気体の ${g} 倍です。`]],
        set: { rho: rho },
      };
    },
  ];

  /* ---------------- md-nbody-cluster ---------------- */
  const tRh = (N, rh) => (0.138 * N * Math.pow(rh, 1.5)) / Math.log(0.4 * N);
  Q['md-nbody-cluster'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const W = -r.step(0.3, 1.2, 0.05), K = -W / 2;
        return {
          q: [`A star cluster in virial equilibrium has potential energy $W = ${n(W, 2)}$. What is its kinetic energy $K$?`, `ビリアル平衡にある星団のポテンシャルエネルギーが $W = ${n(W, 2)}$ です。運動エネルギー $K$ はいくらですか。`],
          a: { type: 'num', v: K, tol: 0.001 },
          hint: ['The virial theorem: $2K + W = 0$.', 'ビリアル定理は $2K + W = 0$ です。'],
          sol: [[`$K = -W/2 = ${n(K, 3)}$.`, `$K = -W/2 = ${n(K, 3)}$ です。`], [`The total energy is $E = K + W = ${n(K + W, 3)} = W/2$: a bound cluster has negative energy, and losing energy makes it shrink and heat up.`, `全エネルギーは $E = K + W = ${n(K + W, 3)} = W/2$ です。束縛された星団のエネルギーは負で、エネルギーを失うと縮んで熱くなります。`]],
          set: { Q: 0.5 },
        };
      }
      const rr = r.pick([0.02, 0.05, 0.1, 0.2]), e = r.pick([0.01, 0.05, 0.1]), f = Math.pow(rr, 3) / Math.pow(rr * rr + e * e, 1.5);
      return {
        q: [`With softening $\\varepsilon = ${e}$, the pair force is $r/(r^2 + \\varepsilon^2)^{3/2}$ instead of $1/r^2$. At $r = ${rr}$, what fraction of the Newtonian force remains?`, `ソフトニング $\\varepsilon = ${e}$ では、対の力は $1/r^2$ ではなく $r/(r^2 + \\varepsilon^2)^{3/2}$ です。$r = ${rr}$ では、ニュートンの力のどれだけの割合が残りますか。`],
        a: { type: 'num', v: f, rel: 0.005 },
        hint: ['Divide the two: the ratio is $r^3/(r^2 + \\varepsilon^2)^{3/2}$.', '2 つを割ると、比は $r^3/(r^2 + \\varepsilon^2)^{3/2}$ です。'],
        sol: [[`$r^3 = ${sig(Math.pow(rr, 3), 4)}$ and $(r^2 + \\varepsilon^2)^{3/2} = ${sig(Math.pow(rr * rr + e * e, 1.5), 4)}$.`, `$r^3 = ${sig(Math.pow(rr, 3), 4)}$、$(r^2 + \\varepsilon^2)^{3/2} = ${sig(Math.pow(rr * rr + e * e, 1.5), 4)}$ です。`], [`The ratio is $${n(f, 4)}$: ${f > 0.9 ? 'beyond a few softening lengths gravity is almost Newtonian' : 'inside the softening length close encounters are strongly weakened'}.`, `比は $${n(f, 4)}$ です。${f > 0.9 ? 'ソフトニングの長さの数倍より外では、重力はほぼニュートンのとおりです' : 'ソフトニングの長さの内側では、近接遭遇は大きく弱められます'}。`]],
        set: { eps: e },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const E = -r.pick([0.25, 0.2, 0.3, 0.125]), t = 1 / Math.pow(-2 * E, 1.5);
        return {
          q: [`In units with $G = M = 1$, a cluster has total energy $E = ${E}$. What is its crossing time $t_{\\rm cr} = GM^{5/2}/(-2E)^{3/2}$?`, `$G = M = 1$ の単位で、ある星団の全エネルギーが $E = ${E}$ です。横断時間 $t_{\\rm cr} = GM^{5/2}/(-2E)^{3/2}$ はいくらですか。`],
          a: { type: 'num', v: t, rel: 0.005 },
          hint: ['$-2E$ first, then its $3/2$ power.', '先に $-2E$ を求め、その $3/2$ 乗をとります。'],
          sol: [[`$-2E = ${n(-2 * E, 3)}$ and $(-2E)^{3/2} = ${n(Math.pow(-2 * E, 1.5), 4)}$.`, `$-2E = ${n(-2 * E, 3)}$、$(-2E)^{3/2} = ${n(Math.pow(-2 * E, 1.5), 4)}$ です。`], [`$t_{\\rm cr} = ${n(t, 3)}$: ${E === -0.25 ? 'the standard $2\\sqrt2$ of Hénon units' : 'a more tightly bound cluster is faster'}.`, `$t_{\\rm cr} = ${n(t, 3)}$ です。${E === -0.25 ? 'エノン単位での標準の値 $2\\sqrt2$ です' : '強く束縛された星団ほど速く動きます'}。`]],
        };
      }
      if (form === 1) {
        const N = r.pick([128, 1000, 1e4, 1e5, 1e6]), rh = r.pick([0.77, 0.8]), t = tRh(N, rh);
        return {
          q: [`Estimate the half-mass relaxation time $t_{\\rm rh} = 0.138\\,N r_h^{3/2}/\\ln(0.4N)$ for $N = ${sig(N, 3)}$ stars with $r_h = ${rh}$ (units $G = M = 1$).`, `星が $N = ${sig(N, 3)}$ 個、$r_h = ${rh}$（単位 $G = M = 1$）のときの半質量緩和時間 $t_{\\rm rh} = 0.138\\,N r_h^{3/2}/\\ln(0.4N)$ を見積もってください。`],
          a: { type: 'num', v: t, rel: 0.01 },
          hint: ['Use the natural logarithm.', '自然対数を使います。'],
          sol: [[`$r_h^{3/2} = ${n(Math.pow(rh, 1.5), 4)}$ and $\\ln(0.4N) = ${n(Math.log(0.4 * N), 3)}$.`, `$r_h^{3/2} = ${n(Math.pow(rh, 1.5), 4)}$、$\\ln(0.4N) = ${n(Math.log(0.4 * N), 3)}$ です。`], [`$t_{\\rm rh} \\approx ${sig(t, 3)}$, or $${sig(t / (2 * Math.SQRT2), 3)}$ crossing times: ${N <= 1000 ? 'small clusters relax quickly' : 'large systems are effectively collisionless'}.`, `$t_{\\rm rh} \\approx ${sig(t, 3)}$ で、横断時間の $${sig(t / (2 * Math.SQRT2), 3)}$ 倍です。${N <= 1000 ? '小さな星団は速く緩和します' : '大きな系は実質的に無衝突です'}。`]],
        };
      }
      const a = r.pick([0.5, 0.589, 1, 2]), rh = a / Math.sqrt(Math.pow(2, 2 / 3) - 1);
      return {
        q: [`A Plummer sphere with scale radius $a = ${a}$ has enclosed mass $M(r) = Mr^3/(r^2 + a^2)^{3/2}$. What is its half-mass radius?`, `スケール半径 $a = ${a}$ のプラマー球の、内側の質量は $M(r) = Mr^3/(r^2 + a^2)^{3/2}$ です。半質量半径はいくらですか。`],
        a: { type: 'num', v: rh, rel: 0.005 },
        hint: ['Solve $r^3/(r^2 + a^2)^{3/2} = 1/2$ by raising both sides to the $2/3$ power.', '両辺を $2/3$ 乗して $r^3/(r^2 + a^2)^{3/2} = 1/2$ を解きます。'],
        sol: [['$r^2/(r^2 + a^2) = 2^{-2/3}$, so $r^2(2^{2/3} - 1) = a^2$.', '$r^2/(r^2 + a^2) = 2^{-2/3}$ なので、$r^2(2^{2/3} - 1) = a^2$ です。'], [`$r_h = a/\\sqrt{2^{2/3} - 1} = 1.305a = ${n(rh, 3)}$.`, `$r_h = a/\\sqrt{2^{2/3} - 1} = 1.305a = ${n(rh, 3)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) return {
        q: ['For a Plummer sphere with $a = 1$ and total mass 1, write the enclosed mass $M(r)$.', '$a = 1$、全質量 1 のプラマー球について、内側の質量 $M(r)$ を書いてください。'],
        a: { type: 'expr', v: 'r^3/(r^2+1)^(3/2)', vars: ['r'], dom: { r: [0.2, 4] }, lhs: ['$M(r) =$', '$M(r) =$'] },
        hint: ['The density is $\\rho = \\tfrac{3}{4\\pi}(1 + r^2)^{-5/2}$; integrate $4\\pi r^2\\rho$, or use the potential $-1/\\sqrt{1 + r^2}$ and $M = r^2\\,d\\Phi/dr$.', '密度は $\\rho = \\tfrac{3}{4\\pi}(1 + r^2)^{-5/2}$ です。$4\\pi r^2\\rho$ を積分するか、ポテンシャル $-1/\\sqrt{1 + r^2}$ と $M = r^2\\,d\\Phi/dr$ を使います。'],
        sol: [['$d\\Phi/dr = r(1 + r^2)^{-3/2}$.', '$d\\Phi/dr = r(1 + r^2)^{-3/2}$ です。'], ['$M(r) = r^2\\,d\\Phi/dr = r^3/(1 + r^2)^{3/2}$, which tends to 1 far out and grows as $r^3$ near the center of a nearly uniform core.', '$M(r) = r^2\\,d\\Phi/dr = r^3/(1 + r^2)^{3/2}$ で、遠方で 1 に近づき、ほぼ一様な中心核の近くでは $r^3$ に比例して増えます。']],
      };
      const f = r.pick([2, 3, 4, 10]), e0 = r.pick([1, 2, 5]) * 1e-4, e1 = e0 / (f * f);
      return {
        q: [`A leapfrog run conserves energy to a relative error of $${sig(e0, 1)}$. If the time step is divided by $${f}$, what relative energy error do you expect?`, `リープフロッグ法の試行が、エネルギーを相対誤差 $${sig(e0, 1)}$ で保存しています。時間刻みを $${f}$ 分の 1 にすると、どれだけの相対エネルギー誤差が予想されますか。`],
        a: { type: 'num', v: e1, rel: 0.01 },
        hint: ['Second-order method: error $\\propto \\Delta t^2$; cost $\\propto$ number of steps.', '2 次の方法なので、誤差 $\\propto \\Delta t^2$、手間 $\\propto$ ステップ数です。'],
        sol: [[`Error: $${sig(e0, 1)}/${f}^2 = ${sig(e1, 3)}$.`, `誤差：$${sig(e0, 1)}/${f}^2 = ${sig(e1, 3)}$ です。`], [`Cost: $${f}$ times as many steps. A fourth-order integrator would gain $${f}^4$, which is why production codes use higher-order or adaptive steps.`, `手間：ステップ数が $${f}$ 倍です。4 次の積分法なら $${f}^4$ 倍の得があり、実用のコードが高次の方法や適応的な刻みを使うのはこのためです。`]],
      };
    },
  ];

  /* ---------------- md-spectral-solver ---------------- */
  Q['md-spectral-solver'] = [
    (r) => {
      const form = r.int(0, 1), N = r.pick([16, 24, 32, 48, 64, 96, 128]);
      if (form === 0) return {
        q: [`A periodic domain of length $2\\pi$ is divided into $N = ${N}$ equal intervals. What is the grid spacing $h$?`, `長さ $2\\pi$ の周期的な領域を $N = ${N}$ 個の等しい区間に分けます。格子間隔 $h$ はいくらですか。`],
        a: { type: 'num', v: (2 * PI) / N, rel: 0.003, show: `\\tfrac{\\pi}{${N / 2}}` },
        hint: ['$h = 2\\pi/N$.', '$h = 2\\pi/N$ です。'],
        sol: [[`$h = 2\\pi/${N} = \\pi/${N / 2}$.`, `$h = 2\\pi/${N} = \\pi/${N / 2}$ です。`], [`$h = ${n((2 * PI) / N, 4)}$.`, `$h = ${n((2 * PI) / N, 4)}$ です。`]],
        set: { N },
      };
      return {
        q: [`On $N = ${N}$ points over a period $2\\pi$, what is the largest wavenumber the grid can represent (the Nyquist wavenumber)?`, `周期 $2\\pi$ にわたる $N = ${N}$ 点の格子で、表現できる最大の波数（ナイキスト波数）はいくらですか。`],
        a: { type: 'int', v: N / 2 },
        hint: ['The shortest wave on the grid alternates sign from point to point.', '格子上の最も短い波は、点ごとに符号が入れ替わります。'],
        sol: [['The shortest wave has wavelength $2h$, so $k_{\\max} = \\pi/h$.', '最も短い波の波長は $2h$ なので、$k_{\\max} = \\pi/h$ です。'], [`$k_{\\max} = \\pi/(2\\pi/${N}) = ${N / 2}$; any content beyond it is aliased onto smaller wavenumbers.`, `$k_{\\max} = \\pi/(2\\pi/${N}) = ${N / 2}$ です。それを超える成分は、より小さな波数に折り返されます。`]],
        set: { N },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const N = r.pick([16, 32, 64]), k = r.pick([2, 3, 4, 6, 8]), h = (2 * PI) / N, kt = (2 / h) * Math.sin((k * h) / 2), ratio = kt / k;
        return {
          q: [`With second-order differences on $N = ${N}$ points ($h = 2\\pi/${N}$), a mode $e^{ikx}$ with $k = ${k}$ travels at $c\\,\\tilde k/k$, where $\\tilde k = (2/h)\\sin(kh/2)$. What is $\\tilde k/k$? Four decimals.`, `$N = ${N}$ 点（$h = 2\\pi/${N}$）の 2 次の差分では、$k = ${k}$ のモード $e^{ikx}$ は $c\\,\\tilde k/k$ で進みます。ここで $\\tilde k = (2/h)\\sin(kh/2)$ です。$\\tilde k/k$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: ratio, tol: 0.00006 },
          hint: ['Compute $kh/2$ first.', '先に $kh/2$ を求めます。'],
          sol: [[`$kh/2 = ${n((k * h) / 2, 4)}$ and $\\sin(kh/2) = ${n(Math.sin((k * h) / 2), 5)}$.`, `$kh/2 = ${n((k * h) / 2, 4)}$、$\\sin(kh/2) = ${n(Math.sin((k * h) / 2), 5)}$ です。`], [`$\\tilde k/k = \\sin(kh/2)/(kh/2) = ${n(ratio, 4)}$: this mode lags by $${n((1 - ratio) * 100, 2)}$% of the wave speed.`, `$\\tilde k/k = \\sin(kh/2)/(kh/2) = ${n(ratio, 4)}$ で、このモードは波の速さの $${n((1 - ratio) * 100, 2)}$% だけ遅れます。`]],
          set: { N },
        };
      }
      const p = r.pick([2, 4]), e0 = r.pick([0.08, 0.05, 0.02]), f = r.pick([2, 4]), e1 = e0 / Math.pow(f, p);
      return {
        q: [`A method of order $${p}$ has error $${e0}$ on a grid. What error do you expect after refining the grid by a factor of $${f}$?`, `次数 $${p}$ の方法が、ある格子で誤差 $${e0}$ をもちます。格子を $${f}$ 倍細かくすると、どれだけの誤差が予想されますか。`],
        a: { type: 'num', v: e1, rel: 0.005 },
        hint: ['The error scales as $h^p$.', '誤差は $h^p$ に比例します。'],
        sol: [[`$h$ shrinks by $${f}$, so the error shrinks by $${f}^${p} = ${Math.pow(f, p)}$.`, `$h$ は $${f}$ 分の 1 になるので、誤差は $${f}^${p} = ${Math.pow(f, p)}$ 分の 1 になります。`], [`$${e0}/${Math.pow(f, p)} = ${sig(e1, 3)}$, once the grid resolves the solution; a spectral method would gain far more.`, `格子が解を分解できていれば $${e0}/${Math.pow(f, p)} = ${sig(e1, 3)}$ です。スペクトル法なら、はるかに大きな得があります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) return {
        q: ['For the second-order difference $(u_{j+1} - 2u_j + u_{j-1})/h^2$ applied to $e^{ikx}$, write $h^2\\tilde k^2$ as a function of $t = kh$.', '2 次の差分 $(u_{j+1} - 2u_j + u_{j-1})/h^2$ を $e^{ikx}$ に当てはめたとき、$h^2\\tilde k^2$ を $t = kh$ の関数で書いてください。'],
        a: { type: 'expr', v: '2-2*cos(t)', vars: ['t'], dom: { t: [0.1, 3] }, lhs: ['$h^2\\tilde k^2 =$', '$h^2\\tilde k^2 =$'] },
        hint: ['$e^{ik(x \\pm h)} = e^{ikx}e^{\\pm ikh}$.', '$e^{ik(x \\pm h)} = e^{ikx}e^{\\pm ikh}$ です。'],
        sol: [['The stencil gives $e^{ikx}(e^{ikh} - 2 + e^{-ikh})/h^2 = e^{ikx}(2\\cos kh - 2)/h^2$.', '差分は $e^{ikx}(e^{ikh} - 2 + e^{-ikh})/h^2 = e^{ikx}(2\\cos kh - 2)/h^2$ を与えます。'], ['So $h^2\\tilde k^2 = 2 - 2\\cos t = 4\\sin^2(t/2)$, which equals $t^2 - t^4/12 + \\dots$: exact only as $kh \\to 0$.', 'よって $h^2\\tilde k^2 = 2 - 2\\cos t = 4\\sin^2(t/2)$ で、これは $t^2 - t^4/12 + \\dots$ に等しく、$kh \\to 0$ でしか厳密になりません。']],
      };
      const N = r.pick([16, 32]), k = r.pick([3, 4, 5]), turns = r.pick([1, 2, 5]), h = (2 * PI) / N, kt = (2 / h) * Math.sin((k * h) / 2), lag = 2 * PI * turns * (1 - kt / k);
      return {
        q: [`With second-order differences on $N = ${N}$ points, the mode $k = ${k}$ travels at $\\tilde k/k = ${n(kt / k, 5)}$ of the true speed. After the wave has gone round the $2\\pi$ domain $${turns}$ time${turns > 1 ? 's' : ''}, how far behind the exact wave is this mode? In units of length.`, `$N = ${N}$ 点の 2 次の差分では、モード $k = ${k}$ は真の速さの $\\tilde k/k = ${n(kt / k, 5)}$ 倍で進みます。波が長さ $2\\pi$ の領域を $${turns}$ 周したとき、このモードは厳密な波からどれだけ遅れていますか。長さの単位で答えてください。`],
        a: { type: 'num', v: lag, rel: 0.01 },
        hint: ['The distance travelled is $2\\pi$ times the number of turns; the lag is that times $1 - \\tilde k/k$.', '進んだ距離は周回数の $2\\pi$ 倍で、遅れはそれに $1 - \\tilde k/k$ を掛けたものです。'],
        sol: [[`Distance $2\\pi\\times${turns} = ${n(2 * PI * turns, 3)}$, and $1 - \\tilde k/k = ${sig(1 - kt / k, 4)}$.`, `距離は $2\\pi\\times${turns} = ${n(2 * PI * turns, 3)}$、$1 - \\tilde k/k = ${sig(1 - kt / k, 4)}$ です。`], [`The lag is $${n(lag, 4)}$, ${lag > 2 * PI / k / 4 ? 'more than a quarter wavelength, enough to wreck the pulse shape' : 'a small but steadily growing phase error'}.`, `遅れは $${n(lag, 4)}$ で、${lag > 2 * PI / k / 4 ? '4 分の 1 波長を超え、パルスの形を壊すのに十分です' : '小さいものの、着実に大きくなる位相の誤差です'}。`]],
        set: { N, tt: turns },
      };
    },
  ];
})();
