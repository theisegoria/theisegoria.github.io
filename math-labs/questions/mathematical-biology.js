'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI;
  const finalSize = (R0, p = 0) => {
    const s0 = 1 - p; if (R0 * s0 <= 1) return 0;
    let z = s0; for (let i = 0; i < 100; i++) z -= (z - s0 * (1 - Math.exp(-R0 * z))) / (1 - s0 * R0 * Math.exp(-R0 * z));
    return z;
  };

  /* ---------------- mbio-predator-prey ---------------- */
  Q['mbio-predator-prey'] = [
    (r) => {
      const form = r.int(0, 2), a = r.step(0.5, 2, 0.1), g = r.step(0.4, 1.6, 0.1);
      if (form === 0) return {
        q: [`For $\\dot x=${n(a, 1)}x-xy$, $\\dot y=xy-${n(g, 1)}y$, where is the coexistence equilibrium $(x_*,y_*)$?`, `$\\dot x=${n(a, 1)}x-xy$、$\\dot y=xy-${n(g, 1)}y$ の共存平衡点 $(x_*,y_*)$ はどこですか。`],
        a: { type: 'tuple', v: [g, a], labels: ['$x_*$', '$y_*$'], tol: 0.005 },
        hint: ['Set each bracket to zero: $\\alpha-y=0$ and $x-\\gamma=0$.', '各かっこを 0 とおきます。$\\alpha-y=0$ と $x-\\gamma=0$ です。'],
        sol: [[`$\\dot x=x(${n(a, 1)}-y)$ vanishes with $x>0$ when $y=${n(a, 1)}$.`, `$\\dot x=x(${n(a, 1)}-y)$ は $x>0$ では $y=${n(a, 1)}$ で 0 になります。`], [`$\\dot y=y(x-${n(g, 1)})$ vanishes when $x=${n(g, 1)}$, so $(x_*,y_*)=(${n(g, 1)},${n(a, 1)})$: the prey level is set by the predators' death rate.`, `$\\dot y=y(x-${n(g, 1)})$ は $x=${n(g, 1)}$ で 0 になるので $(x_*,y_*)=(${n(g, 1)},${n(a, 1)})$ です。被食者の水準を決めるのは捕食者の死亡率です。`]],
        set: { model: 0, alpha: a, gamma: g },
      };
      if (form === 1) {
        const Tp = (2 * PI) / Math.sqrt(a * g);
        return {
          q: [`What is the period of small Lotka–Volterra cycles when $\\alpha=${n(a, 1)}$ and $\\gamma=${n(g, 1)}$?`, `$\\alpha=${n(a, 1)}$、$\\gamma=${n(g, 1)}$ のとき、ロトカ・ヴォルテラ系の小さな周期軌道の周期はいくらですか。`],
          a: { type: 'num', v: Tp, rel: 0.005 },
          hint: ['The eigenvalues at the equilibrium are $\\pm i\\sqrt{\\alpha\\gamma}$.', '平衡点での固有値は $\\pm i\\sqrt{\\alpha\\gamma}$ です。'],
          sol: [[`The angular frequency is $\\sqrt{${n(a, 1)}\\times${n(g, 1)}}=${n(Math.sqrt(a * g), 4)}$.`, `角振動数は $\\sqrt{${n(a, 1)}\\times${n(g, 1)}}=${n(Math.sqrt(a * g), 4)}$ です。`], [`$T=2\\pi/${n(Math.sqrt(a * g), 4)}=${n(Tp, 4)}$; larger cycles take longer.`, `$T=2\\pi/${n(Math.sqrt(a * g), 4)}=${n(Tp, 4)}$ です。大きな周期軌道ほど長くかかります。`]],
          set: { model: 0, alpha: a, gamma: g, x0: Math.min(4, Math.round(g * 1.05 * 20) / 20), y0: Math.min(4, a) },
        };
      }
      const K = r.step(3, 12, 1), ys = a * (1 - g / K);
      return {
        q: [`With logistic prey, $\\dot x=${n(a, 1)}x(1-x/${K})-xy$, $\\dot y=xy-${n(g, 1)}y$. What is the predator level $y_*$ at the coexistence equilibrium?`, `ロジスティックな被食者 $\\dot x=${n(a, 1)}x(1-x/${K})-xy$、$\\dot y=xy-${n(g, 1)}y$ で、共存平衡点での捕食者の水準 $y_*$ はいくらですか。`],
        a: { type: 'num', v: ys, tol: 0.0005 },
        hint: ['The predator equation still forces $x_*=\\gamma$.', '捕食者の式から、やはり $x_*=\\gamma$ です。'],
        sol: [[`$x_*=${n(g, 1)}$ from $\\dot y=0$.`, `$\\dot y=0$ から $x_*=${n(g, 1)}$ です。`], [`Then $y_*=\\alpha(1-x_*/K)=${n(a, 1)}(1-${n(g, 1)}/${K})=${n(ys, 4)}$: limiting the prey supports fewer predators.`, `すると $y_*=\\alpha(1-x_*/K)=${n(a, 1)}(1-${n(g, 1)}/${K})=${n(ys, 4)}$ です。被食者を制限すると、養える捕食者は減ります。`]],
        set: { model: 1, alpha: a, gamma: g, K },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.step(0.6, 1.6, 0.2), g = r.step(0.6, 1.4, 0.2), K = r.step(3, 10, 1);
        const ys = a * (1 - g / K), tr = (-a * g) / K, det = g * ys;
        return {
          q: [`Logistic prey with $\\alpha=${n(a, 1)}$, $\\gamma=${n(g, 1)}$, $K=${K}$. What is the real part of the eigenvalues at the coexistence equilibrium?`, `$\\alpha=${n(a, 1)}$、$\\gamma=${n(g, 1)}$、$K=${K}$ のロジスティックな被食者の場合、共存平衡点での固有値の実部はいくらですか。`],
          a: { type: 'num', v: tr / 2, tol: 0.0005 },
          hint: ['The Jacobian is $\\begin{pmatrix}-\\alpha x_*/K&-x_*\\\\y_*&0\\end{pmatrix}$; complex eigenvalues have real part $\\operatorname{tr}/2$.', 'ヤコビ行列は $\\begin{pmatrix}-\\alpha x_*/K&-x_*\\\\y_*&0\\end{pmatrix}$ です。複素固有値の実部は $\\operatorname{tr}/2$ です。'],
          sol: [[`The trace is $-\\alpha\\gamma/K=${n(tr, 4)}$ and the determinant $\\gamma y_*=${n(det, 4)}$.`, `トレースは $-\\alpha\\gamma/K=${n(tr, 4)}$、行列式は $\\gamma y_*=${n(det, 4)}$ です。`], [`Since $\\operatorname{tr}^2<4\\det$ the eigenvalues are complex with real part $${n(tr / 2, 4)}$: a stable spiral.`, `$\\operatorname{tr}^2<4\\det$ なので固有値は複素数で、実部は $${n(tr / 2, 4)}$ です。安定ならせん点です。`]],
          set: { model: 1, alpha: a, gamma: g, K },
        };
      }
      if (form === 1) {
        const a = r.step(0.8, 1.6, 0.1), g = r.step(0.5, 1.2, 0.1), h = r.step(0.1, 0.4, 0.05);
        return {
          q: [`In the Lotka–Volterra model with $\\alpha=${n(a, 1)}$, $\\gamma=${n(g, 1)}$, both species are harvested at the extra rate $h=${n(h, 2)}$. What is the average prey population over a cycle?`, `$\\alpha=${n(a, 1)}$、$\\gamma=${n(g, 1)}$ のロトカ・ヴォルテラ模型で、両方の種を余分の率 $h=${n(h, 2)}$ で取り除きます。1 周期にわたる被食者の平均個体数はいくらですか。`],
          a: { type: 'num', v: g + h, tol: 0.001 },
          hint: ['Integrate $\\dot y/y=x-(\\gamma+h)$ over one period.', '$\\dot y/y=x-(\\gamma+h)$ を 1 周期積分します。'],
          sol: [['Over a period $\\ln y$ returns to its value, so $\\int(x-\\gamma-h)\\,dt=0$.', '1 周期で $\\ln y$ はもとの値に戻るので $\\int(x-\\gamma-h)\\,dt=0$ です。'], [`The average prey is $\\gamma+h=${n(g + h, 3)}$, higher than without harvesting: Volterra's principle.`, `被食者の平均は $\\gamma+h=${n(g + h, 3)}$ で、取り除かないときより多くなります。ヴォルテラの原理です。`]],
          set: { model: 0, alpha: Math.round((a - h) * 20) / 20, gamma: Math.round((g + h) * 20) / 20 },
        };
      }
      const a = r.step(0.6, 1.6, 0.2), g = r.step(0.6, 1.4, 0.2), x0 = r.step(1.5, 3, 0.5), y0 = r.step(0.5, 1, 0.5);
      const H = (x, y) => x - g * Math.log(x) + y - a * Math.log(y), H0 = H(x0, y0);
      return {
        q: [`For $\\alpha=${n(a, 1)}$, $\\gamma=${n(g, 1)}$, compute the conserved quantity $H=x-\\gamma\\ln x+y-\\alpha\\ln y$ at the start $(${n(x0, 1)},${n(y0, 1)})$. Four decimals.`, `$\\alpha=${n(a, 1)}$、$\\gamma=${n(g, 1)}$ のとき、出発点 $(${n(x0, 1)},${n(y0, 1)})$ での保存量 $H=x-\\gamma\\ln x+y-\\alpha\\ln y$ を求めてください。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: H0, tol: 0.00006 },
        hint: ['Substitute; $H$ is then the same at every later time.', '代入します。$H$ はその後のどの時刻でも同じ値です。'],
        sol: [[`$${n(x0, 1)}-${n(g, 1)}\\ln${n(x0, 1)}+${n(y0, 1)}-${n(a, 1)}\\ln${n(y0, 1)}$.`, `$${n(x0, 1)}-${n(g, 1)}\\ln${n(x0, 1)}+${n(y0, 1)}-${n(a, 1)}\\ln${n(y0, 1)}$ です。`], [`$H=${n(H0, 4)}$; its minimum, at the equilibrium, is $${n(H(g, a), 4)}$, and the orbit is the level curve $H=${n(H0, 4)}$.`, `$H=${n(H0, 4)}$ です。平衡点での最小値は $${n(H(g, a), 4)}$ で、軌道は等高線 $H=${n(H0, 4)}$ です。`]],
        set: { model: 0, alpha: a, gamma: g, x0, y0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.step(0.6, 1.6, 0.2), g = r.step(0.4, 1.2, 0.2);
        return {
          q: [`Along Lotka–Volterra orbits with $\\alpha=${n(a, 1)}$, $\\gamma=${n(g, 1)}$, write the slope $dy/dx$ as a function of $x$ and $y$.`, `$\\alpha=${n(a, 1)}$、$\\gamma=${n(g, 1)}$ のロトカ・ヴォルテラ系の軌道に沿った傾き $dy/dx$ を $x$ と $y$ の関数として書いてください。`],
          a: { type: 'expr', v: `y*(x-${g})/(x*(${a}-y))`, vars: ['x', 'y'], dom: { x: [0.3, 2.5], y: [a + 0.3, a + 1.5] }, lhs: ['$dy/dx=$', '$dy/dx=$'] },
          hint: ['Divide $\\dot y$ by $\\dot x$.', '$\\dot y$ を $\\dot x$ で割ります。'],
          sol: [[`$dy/dx=\\dot y/\\dot x=y(x-${n(g, 1)})/\\big(x(${n(a, 1)}-y)\\big)$.`, `$dy/dx=\\dot y/\\dot x=y(x-${n(g, 1)})/\\big(x(${n(a, 1)}-y)\\big)$ です。`], ['The variables separate: $(1-\\gamma/x)\\,dx=-(1-\\alpha/y)\\,dy$, and integrating gives the conserved $H$.', '変数が分離できて $(1-\\gamma/x)\\,dx=-(1-\\alpha/y)\\,dy$ となり、積分すると保存量 $H$ が得られます。']],
        };
      }
      if (form === 1) {
        const a = r.step(0.6, 2, 0.2), g = r.step(0.5, 1.5, 0.1), Kc = (g + Math.sqrt(g * g + a * g)) / 2;
        return {
          q: [`Logistic prey with $\\alpha=${n(a, 1)}$, $\\gamma=${n(g, 1)}$. Above which carrying capacity $K$ does the coexistence equilibrium become a spiral rather than a node?`, `$\\alpha=${n(a, 1)}$、$\\gamma=${n(g, 1)}$ のロジスティックな被食者で、環境収容力 $K$ がいくらを超えると、共存平衡点は結節点ではなくらせん点になりますか。`],
          a: { type: 'num', v: Kc, rel: 0.003 },
          hint: ['Spiral when $\\operatorname{tr}^2<4\\det$, with $\\operatorname{tr}=-\\alpha\\gamma/K$ and $\\det=\\alpha\\gamma(1-\\gamma/K)$.', '$\\operatorname{tr}^2<4\\det$ のときらせんです。$\\operatorname{tr}=-\\alpha\\gamma/K$、$\\det=\\alpha\\gamma(1-\\gamma/K)$ です。'],
          sol: [['$\\alpha^2\\gamma^2/K^2<4\\alpha\\gamma(1-\\gamma/K)$ simplifies to $4K^2-4\\gamma K-\\alpha\\gamma>0$.', '$\\alpha^2\\gamma^2/K^2<4\\alpha\\gamma(1-\\gamma/K)$ を整理すると $4K^2-4\\gamma K-\\alpha\\gamma>0$ です。'], [`The positive root is $K_c=\\tfrac12\\big(\\gamma+\\sqrt{\\gamma^2+\\alpha\\gamma}\\big)=${n(Kc, 4)}$.`, `正の根は $K_c=\\tfrac12\\big(\\gamma+\\sqrt{\\gamma^2+\\alpha\\gamma}\\big)=${n(Kc, 4)}$ です。`], ['Just above $K=\\gamma$ the predators barely survive and the approach is monotone; with more room for the prey the system overshoots and oscillates as it settles.', '$K=\\gamma$ の少し上では捕食者はかろうじて生き残り、近づき方は単調です。被食者に余裕があるほど行き過ぎが起こり、振動しながら落ち着きます。']],
        };
      }
      const a = r.step(0.6, 1.6, 0.2), g = r.step(0.6, 1.4, 0.2), K = r.step(3, 10, 1), xs = g, x = r.pick([xs + 0.5, xs + 1, Math.max(0.1, xs - 0.3)]);
      return {
        q: [`Logistic prey, $\\alpha=${n(a, 1)}$, $\\gamma=${n(g, 1)}$, $K=${K}$. At a state with $x=${n(x, 2)}$, how fast is the Lyapunov function $V$ falling, $-\\dot V$?`, `$\\alpha=${n(a, 1)}$、$\\gamma=${n(g, 1)}$、$K=${K}$ のロジスティックな被食者で、$x=${n(x, 2)}$ の状態でリャプノフ関数 $V$ はどれだけの速さで減っていますか（$-\\dot V$）。`],
        a: { type: 'num', v: (a / K) * (x - xs) ** 2, rel: 0.003 },
        hint: ['$\\dot V=-(\\alpha/K)(x-x_*)^2$, whatever $y$ is.', '$y$ によらず $\\dot V=-(\\alpha/K)(x-x_*)^2$ です。'],
        sol: [[`$x_*=\\gamma=${n(xs, 1)}$, so $x-x_*=${n(x - xs, 2)}$.`, `$x_*=\\gamma=${n(xs, 1)}$ なので $x-x_*=${n(x - xs, 2)}$ です。`], [`$-\\dot V=(${n(a, 1)}/${K})(${n(x - xs, 2)})^2=${n((a / K) * (x - xs) ** 2, 4)}$; $V$ stops falling only on the line $x=x_*$, which no orbit can stay on except at the equilibrium.`, `$-\\dot V=(${n(a, 1)}/${K})(${n(x - xs, 2)})^2=${n((a / K) * (x - xs) ** 2, 4)}$ です。$V$ が減らないのは直線 $x=x_*$ の上だけで、平衡点以外ではどの軌道もそこにとどまれません。`]],
        set: { model: 1, alpha: a, gamma: g, K },
      };
    },
  ];

  /* ---------------- mbio-sir ---------------- */
  Q['mbio-sir'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R0 = r.pick([1.5, 2, 2.5, 3, 4, 5, 6]), pc = 1 - 1 / R0;
        return {
          q: [`An infection has $R_0=${n(R0, 1)}$. What fraction of the population must be immune for herd immunity? In percent.`, `ある感染症の $R_0=${n(R0, 1)}$ です。集団免疫に必要な免疫保有者の割合はいくらですか。パーセントで答えてください。`],
          a: { type: 'num', v: 100 * pc, tol: 0.05, unit: ['%', '%'] },
          hint: ['Each case must infect fewer than one: $R_0(1-p)<1$.', '1 人あたりの感染者が 1 人未満になればよいので $R_0(1-p)<1$ です。'],
          sol: [[`$p_c=1-1/R_0=1-1/${n(R0, 1)}$.`, `$p_c=1-1/R_0=1-1/${n(R0, 1)}$ です。`], [`$p_c=${n(100 * pc, 2)}\\%$: above this, chains of transmission die out on average.`, `$p_c=${n(100 * pc, 2)}\\%$ です。これを超えると、感染の連鎖は平均して途絶えます。`]],
          set: { R0, p: Math.min(0.95, Math.ceil(pc * 100) / 100) },
        };
      }
      if (form === 1) {
        const b = r.step(0.2, 0.8, 0.05), Dd = r.step(3, 12, 1), R0 = b * Dd;
        return {
          q: [`The transmission rate is $\\beta=${n(b, 2)}$ per day and people are infectious for $D=${Dd}$ days on average. What is $R_0$?`, `感染率は 1 日あたり $\\beta=${n(b, 2)}$ で、感染期間は平均 $D=${Dd}$ 日です。$R_0$ はいくらですか。`],
          a: { type: 'num', v: R0, tol: 0.005 },
          hint: ['$R_0=\\beta/\\gamma=\\beta D$.', '$R_0=\\beta/\\gamma=\\beta D$ です。'],
          sol: [[`$R_0=${n(b, 2)}\\times${Dd}=${n(R0, 3)}$.`, `$R_0=${n(b, 2)}\\times${Dd}=${n(R0, 3)}$ です。`], R0 > 1 ? ['It exceeds $1$, so an outbreak in a susceptible population grows.', '$1$ を超えるので、感受性者の集団では流行が拡大します。'] : ['It is at most $1$, so an outbreak dies out.', '$1$ 以下なので、流行は消えます。']],
          ...(R0 >= 0.5 && R0 <= 6 ? { set: { R0: Math.round(R0 * 20) / 20, D: Dd } } : {}),
        };
      }
      const R0 = r.step(1.5, 4, 0.5), Dd = r.step(4, 10, 1), g = (R0 - 1) / Dd;
      return {
        q: [`With $R_0=${n(R0, 1)}$ and an infectious period of $${Dd}$ days, how many days does the number of cases take to double early in the outbreak?`, `$R_0=${n(R0, 1)}$、感染期間 $${Dd}$ 日のとき、流行の初期に感染者数が 2 倍になるのに何日かかりますか。`],
        a: { type: 'num', v: Math.log(2) / g, rel: 0.005, unit: ['days', '日'] },
        hint: ['Early on $\\dot I\\approx(\\beta-\\gamma)I=\\tfrac{R_0-1}{D}I$.', '初期には $\\dot I\\approx(\\beta-\\gamma)I=\\tfrac{R_0-1}{D}I$ です。'],
        sol: [[`The growth rate is $(${n(R0, 1)}-1)/${Dd}=${n(g, 4)}$ per day.`, `増加率は 1 日あたり $(${n(R0, 1)}-1)/${Dd}=${n(g, 4)}$ です。`], [`Doubling time $\\ln2/${n(g, 4)}=${n(Math.log(2) / g, 3)}$ days: the same $R_0$ spreads faster when people are infectious for a shorter time.`, `倍加時間は $\\ln2/${n(g, 4)}=${n(Math.log(2) / g, 3)}$ 日です。同じ $R_0$ でも、感染期間が短いほど速く広がります。`]],
        set: { R0, D: Dd, p: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R0 = r.step(1.5, 5, 0.5), z = finalSize(R0);
        return {
          q: [`With $R_0=${n(R0, 1)}$ and no vaccination, what fraction of the population is infected over the whole epidemic? Three decimals.`, `$R_0=${n(R0, 1)}$ でワクチンがないとき、流行全体で人口のどれだけが感染しますか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: z, tol: 0.0015 },
          hint: ['Solve $z=1-e^{-R_0z}$ for its positive root, by iterating or by Newton\'s method.', '$z=1-e^{-R_0z}$ の正の根を、反復かニュートン法で求めます。'],
          sol: [[`Iterating $z\\mapsto1-e^{-${n(R0, 1)}z}$ from $z=1$ converges to the positive root.`, `$z=1$ から $z\\mapsto1-e^{-${n(R0, 1)}z}$ を反復すると正の根に収束します。`], [`$z=${n(z, 4)}$, more than the herd-immunity level $${n(1 - 1 / R0, 4)}$: the epidemic overshoots.`, `$z=${n(z, 4)}$ で、集団免疫の水準 $${n(1 - 1 / R0, 4)}$ を上回ります。流行は行き過ぎるのです。`]],
          set: { R0, p: 0 },
        };
      }
      if (form === 1) {
        const R0 = r.step(1.5, 5, 0.5), pk = 1 - 1 / R0 - Math.log(R0) / R0;
        return {
          q: [`With $R_0=${n(R0, 1)}$, a tiny seed and no vaccination, what is the largest fraction infectious at one time? Three decimals.`, `$R_0=${n(R0, 1)}$、ごくわずかな初期感染者、ワクチンなしのとき、同時に感染している人の割合の最大値はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: pk, tol: 0.0015 },
          hint: ['$S+I-\\ln S/R_0$ is constant, and the peak is at $S=1/R_0$.', '$S+I-\\ln S/R_0$ は一定で、山は $S=1/R_0$ にあります。'],
          sol: [['At the start $S=1$, $I=0$, so the invariant equals $1$.', 'はじめは $S=1$、$I=0$ なので不変量は $1$ です。'], [`At the peak $I_{\\max}=1-1/R_0-\\ln R_0/R_0=1-${n(1 / R0, 4)}-${n(Math.log(R0) / R0, 4)}=${n(pk, 4)}$.`, `山では $I_{\\max}=1-1/R_0-\\ln R_0/R_0=1-${n(1 / R0, 4)}-${n(Math.log(R0) / R0, 4)}=${n(pk, 4)}$ です。`], ['This is what hospitals must absorb at once; flattening the curve means lowering it.', '病院が一度に受け止めなければならないのはこの量で、カーブを平らにするとはこれを下げることです。']],
          set: { R0, p: 0 },
        };
      }
      const R0 = r.step(2, 5, 0.5), p = r.step(0.1, 0.4, 0.05), Re = R0 * (1 - p), z = finalSize(R0, p);
      return {
        q: [`With $R_0=${n(R0, 1)}$ and $${Math.round(p * 100)}\\%$ vaccinated, what fraction of the whole population is infected? Three decimals.`, `$R_0=${n(R0, 1)}$ で $${Math.round(p * 100)}\\%$ がワクチン接種済みのとき、人口全体のどれだけが感染しますか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: z, tol: 0.0015 },
        hint: ['Solve $z=(1-p)(1-e^{-R_0z})$.', '$z=(1-p)(1-e^{-R_0z})$ を解きます。'],
        sol: [[`$R_0(1-p)=${n(Re, 3)}${Re > 1 ? '>' : '\\le'}1$, so ${Re > 1 ? 'an epidemic still occurs' : 'there is no epidemic'}.`, `$R_0(1-p)=${n(Re, 3)}${Re > 1 ? '>' : '\\le'}1$ なので、${Re > 1 ? '流行はまだ起こります' : '流行は起こりません'}。`], [`The positive root of $z=${n(1 - p, 2)}(1-e^{-${n(R0, 1)}z})$ is $z=${n(z, 4)}$, compared with $${n(finalSize(R0), 4)}$ with no vaccination: vaccination also protects many of the unvaccinated.`, `$z=${n(1 - p, 2)}(1-e^{-${n(R0, 1)}z})$ の正の根は $z=${n(z, 4)}$ で、ワクチンなしの $${n(finalSize(R0), 4)}$ と比べると、接種していない人の多くも守られています。`]],
        set: { R0, p },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const z = r.step(0.3, 0.9, 0.05), R0 = -Math.log(1 - z) / z;
        return {
          q: [`After an epidemic in a fully susceptible population, serology shows that $${Math.round(z * 100)}\\%$ were infected. Estimate $R_0$.`, `全員が感受性者だった集団での流行のあと、抗体検査で $${Math.round(z * 100)}\\%$ が感染していたとわかりました。$R_0$ を推定してください。`],
          a: { type: 'num', v: R0, rel: 0.003 },
          hint: ['Solve the final-size equation for $R_0$ instead of $z$.', '最終規模の方程式を $z$ ではなく $R_0$ について解きます。'],
          sol: [['From $1-z=e^{-R_0z}$, $R_0=-\\ln(1-z)/z$.', '$1-z=e^{-R_0z}$ から $R_0=-\\ln(1-z)/z$ です。'], [`$R_0=-\\ln(${n(1 - z, 2)})/${n(z, 2)}=${n(R0, 4)}$: the final size is the classic way to estimate $R_0$ after the fact.`, `$R_0=-\\ln(${n(1 - z, 2)})/${n(z, 2)}=${n(R0, 4)}$ です。最終規模は、事後に $R_0$ を推定する古典的な方法です。`]],
          ...(R0 <= 6 ? { set: { R0: Math.round(R0 * 20) / 20, p: 0 } } : {}),
        };
      }
      if (form === 1) {
        const R0 = r.step(2, 5, 0.5), e = r.pick([0.8, 0.85, 0.9, 0.95]), pc = 1 - 1 / R0, need = pc / e;
        return {
          q: [`For $R_0=${n(R0, 1)}$, a vaccine protects $${Math.round(e * 100)}\\%$ of those who receive it. What fraction must be vaccinated for herd immunity? In percent.`, `$R_0=${n(R0, 1)}$ で、ワクチンは接種した人の $${Math.round(e * 100)}\\%$ を守ります。集団免疫のためには何割に接種する必要がありますか。パーセントで答えてください。`],
          a: { type: 'num', v: 100 * need, tol: 0.1, unit: ['%', '%'] },
          hint: ['The immune fraction is efficacy times coverage.', '免疫をもつ割合は有効率と接種率の積です。'],
          sol: [[`Herd immunity needs $p_c=1-1/${n(R0, 1)}=${n(pc, 4)}$ immune.`, `集団免疫には $p_c=1-1/${n(R0, 1)}=${n(pc, 4)}$ の免疫保有者が必要です。`], [`Coverage $p_c/${n(e, 2)}=${n(100 * need, 3)}\\%$${need > 1 ? ', more than everyone: this vaccine alone cannot do it' : ''}.`, `接種率は $p_c/${n(e, 2)}=${n(100 * need, 3)}\\%$ です${need > 1 ? '。全員を超えるので、このワクチンだけでは達成できません' : ''}。`]],
        };
      }
      return {
        q: ['Solve the final-size equation for the reproduction number: write $R_0$ as a function of the final size $z$.', '最終規模の方程式を再生産数について解き、$R_0$ を最終規模 $z$ の関数として書いてください。'],
        a: { type: 'expr', v: '-ln(1-z)/z', vars: ['z'], dom: { z: [0.15, 0.9] }, lhs: ['$R_0(z)=$', '$R_0(z)=$'] },
        hint: ['Take logarithms of $1-z=e^{-R_0z}$.', '$1-z=e^{-R_0z}$ の対数をとります。'],
        sol: [['$\\ln(1-z)=-R_0z$.', '$\\ln(1-z)=-R_0z$ です。'], ['$R_0=-\\ln(1-z)/z$, which tends to $1$ as $z\\to0$: a small epidemic means $R_0$ just above $1$.', '$R_0=-\\ln(1-z)/z$ で、$z\\to0$ で $1$ に近づきます。小さな流行は $R_0$ が $1$ を少し上回ることを意味します。']],
      };
    },
  ];

  /* ---------------- mbio-turing ---------------- */
  // Schnakenberg linearization for f = a - u + u^2 v, g = b - u^2 v at u* = a + b, v* = b/(a + b)^2
  const schnak = (a, b) => { const u = a + b, v = b / (u * u); return { u, v, fu: -1 + 2 * u * v, fv: u * u, gu: -2 * u * v, gv: -u * u }; };
  const dcOf = (J) => { const det = J.fu * J.gv - J.fv * J.gu, s = (Math.sqrt(det) + Math.sqrt(det - J.fu * J.gv)) / J.fu; return s * s; };
  const growth = (k, d, g, J) => { const q = k * k, a11 = g * J.fu - q, a22 = g * J.gv - d * q, tr = a11 + a22, det = a11 * a22 - g * g * J.fv * J.gu, disc = tr * tr - 4 * det; return disc >= 0 ? (tr + Math.sqrt(disc)) / 2 : tr / 2; };
  const kmax = (d, g, J) => { let lo = 0.01, hi = Math.sqrt(g) * 3; for (let i = 0; i < 120; i++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (growth(m1, d, g, J) < growth(m2, d, g, J)) lo = m1; else hi = m2; } return (lo + hi) / 2; };
  const J0 = schnak(0.1, 0.9);
  Q['mbio-turing'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.step(0.05, 0.3, 0.05), b = r.step(0.5, 1.5, 0.1), S = schnak(a, b);
        return {
          q: [`For Schnakenberg kinetics $f=${n(a, 2)}-u+u^2v$, $g=${n(b, 1)}-u^2v$, find the uniform steady state $(u_*,v_*)$.`, `シュナッケンベルクの反応 $f=${n(a, 2)}-u+u^2v$、$g=${n(b, 1)}-u^2v$ の一様定常状態 $(u_*,v_*)$ を求めてください。`],
          a: { type: 'tuple', v: [S.u, S.v], labels: ['$u_*$', '$v_*$'], tol: 0.0005 },
          hint: ['Add the two equations to eliminate $u^2v$.', '2 つの式を足して $u^2v$ を消します。'],
          sol: [[`$f+g=${n(a + b, 2)}-u=0$ gives $u_*=${n(S.u, 3)}$.`, `$f+g=${n(a + b, 2)}-u=0$ から $u_*=${n(S.u, 3)}$ です。`], [`Then $g=0$ gives $v_*=${n(b, 1)}/${n(S.u, 3)}^2=${n(S.v, 4)}$.`, `すると $g=0$ から $v_*=${n(b, 1)}/${n(S.u, 3)}^2=${n(S.v, 4)}$ です。`]],
        };
      }
      if (form === 1) {
        const k = r.step(10, 60, 2), wl = (2 * Math.PI) / k;
        return {
          q: [`The fastest-growing mode has wavenumber $k_{\\max}=${k}$. What spacing do you expect between neighboring stripes?`, `最も速く成長するモードの波数は $k_{\\max}=${k}$ です。隣り合う縞の間隔はいくらと予想されますか。`],
          a: { type: 'num', v: wl, rel: 0.003 },
          hint: ['Wavelength is $2\\pi/k$.', '波長は $2\\pi/k$ です。'],
          sol: [[`$2\\pi/${k}=${n(wl, 4)}$.`, `$2\\pi/${k}=${n(wl, 4)}$ です。`], ['Spots in a hexagonal array have a center spacing a little larger, $4\\pi/(\\sqrt3k)$, because three plane waves at $120^\circ$ combine.', '六角形に並んだ斑点の中心間隔は、$120^\circ$ ずつ向きの違う 3 つの平面波が重なるため、少し大きく $4\\pi/(\\sqrt3k)$ になります。']],
        };
      }
      const m = r.pick([4, 9, 16]);
      return {
        q: [`The tissue grows so that $\\gamma$ becomes $${m}$ times larger with $d$ unchanged. By what factor does the pattern wavelength change, relative to the tissue?`, `組織が成長して、$d$ はそのままで $\\gamma$ が $${m}$ 倍になります。組織に対する模様の波長は何倍になりますか。`],
        a: { type: 'num', v: 1 / Math.sqrt(m), rel: 0.003 },
        hint: ['Every wavenumber in the band scales like $\\sqrt\\gamma$.', '帯域のすべての波数は $\\sqrt\\gamma$ に比例します。'],
        sol: [[`$k^2$ is proportional to $\\gamma$, so $k$ grows by $\\sqrt{${m}}=${Math.sqrt(m)}$.`, `$k^2$ は $\\gamma$ に比例するので、$k$ は $\\sqrt{${m}}=${Math.sqrt(m)}$ 倍になります。`], [`The wavelength in tissue units shrinks by $1/${Math.sqrt(m)}$: a growing animal fits more spots, as the patterns on growing fish show.`, `組織を単位とした波長は $1/${Math.sqrt(m)}$ 倍になります。成長する動物には斑点がより多く入り、成長する魚の模様がそれを示しています。`]],
        ...(m <= 8 ? { set: { d: 20, gam: 1000 * m } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([0.05, 0.1, 0.15]), b = r.pick([0.8, 0.9, 1.0, 1.2]), S = schnak(a, b), dc = dcOf(S);
        return {
          q: [`For Schnakenberg kinetics with $a=${n(a, 2)}$, $b=${n(b, 1)}$, what is the smallest diffusion ratio $d$ that allows a Turing instability?`, `$a=${n(a, 2)}$、$b=${n(b, 1)}$ のシュナッケンベルクの反応で、チューリング不安定性が起こりうる最小の拡散係数の比 $d$ はいくらですか。`],
          a: { type: 'num', v: dc, rel: 0.003 },
          hint: ['Solve $df_u+g_v=2\\sqrt{d\\det J}$ for $s=\\sqrt d$: a quadratic $f_us^2-2\\sqrt{\\det J}\\,s+g_v=0$.', '$s=\\sqrt d$ について $df_u+g_v=2\\sqrt{d\\det J}$ を解きます。2 次方程式 $f_us^2-2\\sqrt{\\det J}\\,s+g_v=0$ です。'],
          sol: [[`At $u_*=${n(S.u, 3)}$, $v_*=${n(S.v, 4)}$: $f_u=${n(S.fu, 4)}$, $g_v=${n(S.gv, 4)}$, $\\det J=${n(S.fu * S.gv - S.fv * S.gu, 4)}$.`, `$u_*=${n(S.u, 3)}$、$v_*=${n(S.v, 4)}$ で $f_u=${n(S.fu, 4)}$、$g_v=${n(S.gv, 4)}$、$\\det J=${n(S.fu * S.gv - S.fv * S.gu, 4)}$ です。`], [`The positive root is $\\sqrt{d_c}=${n(Math.sqrt(dc), 4)}$, so $d_c=${n(dc, 4)}$: the substrate must spread about $${Math.round(dc)}$ times faster than the activator.`, `正の根は $\\sqrt{d_c}=${n(Math.sqrt(dc), 4)}$ なので $d_c=${n(dc, 4)}$ です。基質は活性化因子より約 $${Math.round(dc)}$ 倍速く広がらなければなりません。`]],
          ...(a === 0.1 && b === 0.9 ? { set: { d: Math.ceil(dc * 2) / 2 } } : {}),
        };
      }
      if (form === 1) {
        const d = r.step(12, 40, 2), g = r.step(1000, 8000, 500), B = d * J0.fu + J0.gv, det = 1, disc = B * B - 4 * d * det;
        const k1 = Math.sqrt((g * (B - Math.sqrt(disc))) / (2 * d)), k2 = Math.sqrt((g * (B + Math.sqrt(disc))) / (2 * d));
        return {
          q: [`For the experiment's kinetics ($f_u=0.8$, $f_v=1$, $g_u=-1.8$, $g_v=-1$) with $d=${d}$ and $\\gamma=${g}$, find the edges $k_1<k_2$ of the unstable band.`, `この実験の反応（$f_u=0.8$、$f_v=1$、$g_u=-1.8$、$g_v=-1$）で $d=${d}$、$\\gamma=${g}$ のとき、不安定な帯域の端 $k_1<k_2$ を求めてください。`],
          a: { type: 'tuple', v: [k1, k2], labels: ['$k_1$', '$k_2$'], tol: Math.max(0.01, 0.002 * k1) },
          hint: ['Solve $dk^4-\\gamma(df_u+g_v)k^2+\\gamma^2\\det J=0$ for $k^2$.', '$dk^4-\\gamma(df_u+g_v)k^2+\\gamma^2\\det J=0$ を $k^2$ について解きます。'],
          sol: [[`$df_u+g_v=${n(B, 3)}$ and $\\det J=1$, so $k^2=\\gamma\\,(${n(B, 3)}\\mp\\sqrt{${n(disc, 4)}})/${2 * d}$.`, `$df_u+g_v=${n(B, 3)}$、$\\det J=1$ なので $k^2=\\gamma\\,(${n(B, 3)}\\mp\\sqrt{${n(disc, 4)}})/${2 * d}$ です。`], [`$k_1=${n(k1, 4)}$ and $k_2=${n(k2, 4)}$; only disturbances with wavelengths between $${n((2 * Math.PI) / k2, 3)}$ and $${n((2 * Math.PI) / k1, 3)}$ grow.`, `$k_1=${n(k1, 4)}$、$k_2=${n(k2, 4)}$ です。波長が $${n((2 * Math.PI) / k2, 3)}$ から $${n((2 * Math.PI) / k1, 3)}$ の間のゆらぎだけが成長します。`]],
          set: { d, gam: g },
        };
      }
      const d = r.pick([4, 6, 8, 9, 10, 15, 25]), unstable = d > dcOf(J0);
      return {
        q: [`With the experiment's kinetics ($d_c\\approx8.57$), does a Turing pattern form when $d=${d}$?`, `この実験の反応（$d_c\\approx8.57$）で $d=${d}$ のとき、チューリングパターンはできますか。`],
        a: { type: 'choice', opts: [['Yes: a band of wavenumbers grows', 'はい。ある帯域の波数が成長します'], ['No: every mode decays and the state stays uniform', 'いいえ。どのモードも減衰し、一様なままです']], v: unstable ? 0 : 1, fixed: true },
        hint: ['Compare $d$ with $d_c$.', '$d$ を $d_c$ と比べます。'],
        sol: [[`$df_u+g_v=${n(0.8 * d - 1, 3)}$ against $2\\sqrt{d\\det J}=${n(2 * Math.sqrt(d), 4)}$.`, `$df_u+g_v=${n(0.8 * d - 1, 3)}$ と $2\\sqrt{d\\det J}=${n(2 * Math.sqrt(d), 4)}$ を比べます。`], [unstable ? ['The first is larger, so a band of $k$ has $\\sigma>0$ and a pattern grows.', '前者のほうが大きいので、ある帯域の $k$ で $\\sigma>0$ となり、模様が成長します。'] : ['The first is smaller, so $\\sigma(k)<0$ for every $k$: diffusion only smooths.', '前者のほうが小さいので、すべての $k$ で $\\sigma(k)<0$ です。拡散はならすだけです。']][0]],
        set: { d, gam: 3000 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.step(12, 40, 2), g = r.step(1000, 8000, 500), B = d * J0.fu + J0.gv, kc = Math.sqrt((g * B) / (2 * d));
        return {
          q: [`For the experiment's kinetics with $d=${d}$, $\\gamma=${g}$, at which wavenumber is $\\det(\\gamma J-k^2D)$ most negative?`, `この実験の反応で $d=${d}$、$\\gamma=${g}$ のとき、$\\det(\\gamma J-k^2D)$ が最も負になる波数はいくらですか。`],
          a: { type: 'num', v: kc, rel: 0.003 },
          hint: ['It is a quadratic in $q=k^2$; find its vertex.', '$q=k^2$ の 2 次式なので、その頂点を求めます。'],
          sol: [[`$dq^2-\\gamma(df_u+g_v)q+\\gamma^2\\det J$ is smallest at $q=\\gamma(df_u+g_v)/2d=${n(kc * kc, 4)}$.`, `$dq^2-\\gamma(df_u+g_v)q+\\gamma^2\\det J$ は $q=\\gamma(df_u+g_v)/2d=${n(kc * kc, 4)}$ で最小です。`], [`So $k=${n(kc, 4)}$. At the threshold $d=d_c$ this is the first mode to go unstable; above it the fastest-growing mode $k_{\\max}=${n(kmax(d, g, J0), 4)}$ is close but not equal.`, `したがって $k=${n(kc, 4)}$ です。閾値 $d=d_c$ ではこれが最初に不安定になるモードで、それより上では最も速く成長するモード $k_{\\max}=${n(kmax(d, g, J0), 4)}$ が近いものの一致はしません。`]],
          set: { d, gam: g },
        };
      }
      if (form === 1) {
        const d = r.step(12, 40, 2), c = (d * J0.fu + J0.gv) / (2 * d);
        return {
          q: [`For the experiment's kinetics with $d=${d}$, write the critical wavenumber $k_c=\\sqrt{\\gamma(df_u+g_v)/2d}$ as a function of the scale $g=\\gamma$.`, `この実験の反応で $d=${d}$ のとき、臨界波数 $k_c=\\sqrt{\\gamma(df_u+g_v)/2d}$ をスケール $g=\\gamma$ の関数として書いてください。`],
          a: { type: 'expr', v: `sqrt(${c}*g)`, vars: ['g'], dom: { g: [500, 8000] }, lhs: ['$k_c(g)=$', '$k_c(g)=$'] },
          hint: ['$df_u+g_v=0.8d-1$.', '$df_u+g_v=0.8d-1$ です。'],
          sol: [[`$(0.8\\times${d}-1)/${2 * d}=${n(c, 5)}$.`, `$(0.8\\times${d}-1)/${2 * d}=${n(c, 5)}$ です。`], [`$k_c=\\sqrt{${n(c, 5)}\\,g}$: wavenumbers grow like $\\sqrt\\gamma$, so wavelengths shrink like $1/\\sqrt\\gamma$.`, `$k_c=\\sqrt{${n(c, 5)}\\,g}$ です。波数は $\\sqrt\\gamma$ に比例して増えるので、波長は $1/\\sqrt\\gamma$ に比例して縮みます。`]],
        };
      }
      const d = r.step(12, 40, 2), wl = r.pick([0.15, 0.2, 0.25, 0.3]), c = kmax(d, 1000, J0) ** 2 / 1000, gNeed = (2 * Math.PI / wl) ** 2 / c;
      return {
        q: [`With $d=${d}$, the fastest mode satisfies $k_{\\max}^2=${n(c, 4)}\\,\\gamma$. Which scale $\\gamma$ gives a pattern wavelength of $${wl}$?`, `$d=${d}$ のとき、最も速いモードは $k_{\\max}^2=${n(c, 4)}\\,\\gamma$ を満たします。模様の波長が $${wl}$ になるスケール $\\gamma$ はいくらですか。`],
        a: { type: 'num', v: gNeed, rel: 0.005 },
        hint: ['Set $2\\pi/k_{\\max}$ equal to the wavelength.', '$2\\pi/k_{\\max}$ を波長に等しくおきます。'],
        sol: [[`$k_{\\max}=2\\pi/${wl}=${n((2 * Math.PI) / wl, 4)}$.`, `$k_{\\max}=2\\pi/${wl}=${n((2 * Math.PI) / wl, 4)}$ です。`], [`$\\gamma=k_{\\max}^2/${n(c, 4)}=${n(gNeed, 4)}$; smaller spots need a proportionally larger tissue or faster reactions.`, `$\\gamma=k_{\\max}^2/${n(c, 4)}=${n(gNeed, 4)}$ です。斑点を小さくするには、それに見合って大きな組織か速い反応が必要です。`]],
        ...(gNeed >= 1000 && gNeed <= 8000 ? { set: { d, gam: Math.round(gNeed / 100) * 100 } } : {}),
      };
    },
  ];
})();
