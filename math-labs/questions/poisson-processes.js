'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const f4 = (x) => n(x, 4);
  const fact = (k) => { let s = 1; for (let i = 2; i <= k; i++) s *= i; return s; };
  const yes = ['Yes', 'はい'], no = ['No', 'いいえ'];

  /* ---------------- pp-arrivals ---------------- */
  Q['pp-arrivals'] = [
    (r) => {
      const form = r.int(0, 2), la = r.int(2, 20) / 10, lb = r.int(0, 15) / 10, p = r.int(2, 20) / 20, Lam = p * (la + lb);
      if (form === 0) return {
        q: [`Streams of rates $\\lambda_A = ${n(la)}$ and $\\lambda_B = ${n(lb)}$ are merged, and each arrival is kept with probability $p = ${n(p)}$. What is the mean gap between kept arrivals?`, `率 $\\lambda_A = ${n(la)}$ と $\\lambda_B = ${n(lb)}$ の到着列を合わせ、各到着を確率 $p = ${n(p)}$ で残します。残した到着の間隔の平均はいくつですか。`],
        a: { type: 'num', v: 1 / Lam },
        hint: ['Superposition adds rates; thinning multiplies the rate by $p$.', '重ね合わせは率を足し、間引きは率に $p$ を掛けます。'],
        sol: [[`The kept stream is Poisson with rate $\\Lambda = ${n(p)}(${n(la)} + ${n(lb)}) = ${f4(Lam)}$.`, `残した到着列は率 $\\Lambda = ${n(p)}(${n(la)} + ${n(lb)}) = ${f4(Lam)}$ のポアソン過程です。`], [`Its gaps are exponential with mean $1/\\Lambda = ${f4(1 / Lam)}$.`, `間隔は平均 $1/\\Lambda = ${f4(1 / Lam)}$ の指数分布です。`]],
        set: { la, lb, p },
      };
      if (form === 1) { const lam = r.int(1, 30) / 10, s = r.pick([0.5, 1, 2, 3]), v = Math.exp(-lam * s); return {
        q: [`In a Poisson process of rate $${n(lam)}$, what is the probability of no arrival in an interval of length $${n(s)}$?`, `率 $${n(lam)}$ のポアソン過程で、長さ $${n(s)}$ の区間に到着が 1 回もない確率はいくつですか。`],
        a: { type: 'num', v },
        hint: ['The count in the interval is Poisson with mean $\\lambda s$.', '区間内の個数は平均 $\\lambda s$ のポアソン分布です。'],
        sol: [[`$P(N = 0) = e^{-\\lambda s} = e^{-${n(lam * s)}}$.`, `$P(N = 0) = e^{-\\lambda s} = e^{-${n(lam * s)}}$ です。`], [`That is $${f4(v)}$, also the probability that the first gap exceeds $${n(s)}$.`, `これは $${f4(v)}$ で、最初の間隔が $${n(s)}$ を超える確率でもあります。`]] }; }
      const lb2 = Math.max(0.1, lb), v = la / (la + lb2);
      return {
        q: [`Independent Poisson streams A and B have rates $${n(la)}$ and $${n(lb2)}$. What is the probability that a given arrival of the merged stream came from A?`, `独立なポアソン到着列 A と B の率は $${n(la)}$ と $${n(lb2)}$ です。合わせた到着列のある到着が A から来た確率はいくつですか。`],
        a: { type: 'num', v },
        hint: ['Race two exponential clocks.', '2 つの指数分布の時計を競争させます。'],
        sol: [[`The next arrival is A's when A's exponential clock rings first, which has probability $\\lambda_A/(\\lambda_A + \\lambda_B)$.`, `次の到着が A のものになるのは A の指数分布の時計が先に鳴るときで、その確率は $\\lambda_A/(\\lambda_A + \\lambda_B)$ です。`], [`So $P = ${n(la)}/${n(la + lb2)} = ${f4(v)}$, independently for every arrival.`, `したがって $P = ${n(la)}/${n(la + lb2)} = ${f4(v)}$ で、各到着について独立です。`]],
        set: { la, lb: lb2, p: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const la = r.int(2, 20) / 10, lb = r.int(0, 10) / 10, p = r.int(4, 20) / 20, Lam = p * (la + lb); return {
        q: [`For the kept stream with $\\lambda_A = ${n(la)}$, $\\lambda_B = ${n(lb)}$ and $p = ${n(p)}$, what is the mean length of the gap that contains a fixed inspection time?`, `$\\lambda_A = ${n(la)}$、$\\lambda_B = ${n(lb)}$、$p = ${n(p)}$ の残した到着列で、決まった観測時刻を含む間隔の長さの平均はいくつですか。`],
        a: { type: 'num', v: 2 / Lam },
        hint: ['The covering gap is length-biased: density $\\Lambda^2xe^{-\\Lambda x}$.', '観測時刻を含む間隔は長さで重みがつき、密度は $\\Lambda^2xe^{-\\Lambda x}$ です。'],
        sol: [[`$\\Lambda = ${f4(Lam)}$, and the covering gap is the sum of the age and the residual, each exponential with mean $1/\\Lambda$.`, `$\\Lambda = ${f4(Lam)}$ で、観測時刻を含む間隔は経過時間と残り時間の和で、どちらも平均 $1/\\Lambda$ の指数分布です。`], [`So its mean is $2/\\Lambda = ${f4(2 / Lam)}$, twice the typical gap.`, `したがって平均は $2/\\Lambda = ${f4(2 / Lam)}$ で、典型的な間隔の 2 倍です。`]],
        set: { la, lb, p } }; }
      if (form === 1) { const lam = r.int(5, 30) / 10, t = r.pick([1, 2, 3]), k = r.int(0, 5), m = lam * t, v = Math.exp(-m) * m ** k / fact(k); return {
        q: [`In a Poisson process of rate $${n(lam)}$, what is the probability of exactly $${k}$ arrivals in time $${t}$?`, `率 $${n(lam)}$ のポアソン過程で、時間 $${t}$ にちょうど $${k}$ 回到着する確率はいくつですか。`],
        a: { type: 'num', v },
        hint: ['$N(t) \\sim \\mathrm{Poisson}(\\lambda t)$.', '$N(t) \\sim \\mathrm{Poisson}(\\lambda t)$ です。'],
        sol: [[`The mean is $\\lambda t = ${n(m)}$, so $P = e^{-${n(m)}}\\,${n(m)}^{${k}}/${k}!$.`, `平均は $\\lambda t = ${n(m)}$ なので $P = e^{-${n(m)}}\\,${n(m)}^{${k}}/${k}!$ です。`], [`That is $${f4(v)}$.`, `これは $${f4(v)}$ です。`]] }; }
      const N = r.int(4, 20), T = r.pick([10, 20, 30]), s = r.int(1, T - 1), v = (N * s) / T;
      return {
        q: [`Exactly $${N}$ arrivals of a Poisson process fall in $[0, ${T}]$. What is the expected number in $[0, ${s}]$?`, `ポアソン過程の到着が $[0, ${T}]$ にちょうど $${N}$ 回あります。$[0, ${s}]$ に入る個数の期待値はいくつですか。`],
        a: { type: 'num', v },
        hint: ['Given the count, the arrival times are independent uniform points.', '個数が与えられると、到着時刻は独立な一様分布の点です。'],
        sol: [[`Each of the $${N}$ arrivals lies in $[0, ${s}]$ with probability $${s}/${T}$, whatever the rate.`, `$${N}$ 個の到着のそれぞれは、率によらず確率 $${s}/${T}$ で $[0, ${s}]$ にあります。`], [`So the expected count is $${N}\\cdot ${s}/${T} = ${f4(v)}$; the count is binomial.`, `したがって個数の期待値は $${N}\\cdot ${s}/${T} = ${f4(v)}$ で、個数は二項分布に従います。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const L = r.pick([0.5, 1, 1.5, 2, 3]); return {
        q: [`For a Poisson process of rate $${n(L)}$, give the density $f(x)$ of the length of the gap that contains a fixed time.`, `率 $${n(L)}$ のポアソン過程で、決まった時刻を含む間隔の長さの密度 $f(x)$ を答えてください。`],
        a: { type: 'expr', v: `${L * L}*x*exp(-${L}*x)`, vars: ['x'], dom: { x: [0.1, 3] }, lhs: ['$f(x) =$', '$f(x) =$'] },
        hint: ['Weight the gap density by its length and renormalize.', '間隔の密度に長さの重みをつけ、正規化し直します。'],
        sol: [[`$f(x) = x\\cdot ${n(L)}e^{-${n(L)}x}/\\mathbb E[\\text{gap}]$ with $\\mathbb E[\\text{gap}] = 1/${n(L)}$.`, `$\\mathbb E[\\text{間隔}] = 1/${n(L)}$ として $f(x) = x\\cdot ${n(L)}e^{-${n(L)}x}/\\mathbb E[\\text{間隔}]$ です。`], [`So $f(x) = ${n(L * L)}x e^{-${n(L)}x}$, a Gamma law of shape 2 with mean $${f4(2 / L)}$.`, `したがって $f(x) = ${n(L * L)}x e^{-${n(L)}x}$ で、平均 $${f4(2 / L)}$ の形状 2 のガンマ分布です。`]] }; }
      if (form === 1) { const la = r.int(10, 25) / 10, lb = r.int(5, 15) / 10, R = r.pick([0.3, 0.5, 0.8, 1, 1.2]), v = R / (la + lb); return {
        q: [`Streams of rates $${n(la)}$ and $${n(lb)}$ are merged. With what keep probability $p$ does the thinned stream have rate $${n(R)}$?`, `率 $${n(la)}$ と $${n(lb)}$ の到着列を合わせます。間引いた到着列の率を $${n(R)}$ にする残す確率 $p$ はいくつですか。`],
        a: { type: 'num', v },
        hint: ['Solve $p(\\lambda_A + \\lambda_B) = $ target.', '$p(\\lambda_A + \\lambda_B) = $ 目標 を解きます。'],
        sol: [[`$p = ${n(R)}/(${n(la)} + ${n(lb)}) = ${n(R)}/${n(la + lb)}$.`, `$p = ${n(R)}/(${n(la)} + ${n(lb)}) = ${n(R)}/${n(la + lb)}$ です。`], [`So $p = ${f4(v)}$, and the kept stream is again Poisson because the coins are independent of the arrivals.`, `したがって $p = ${f4(v)}$ で、コインが到着と独立なので、残した到着列はやはりポアソン過程です。`]],
        ...(Math.abs(v * 20 - Math.round(v * 20)) < 1e-9 && v >= 0.05 ? { set: { la, lb, p: v } } : {}) }; }
      return {
        q: ['Keep every second arrival of a Poisson process, deterministically. Is the result a Poisson process?', 'ポアソン過程の到着を、決まって 1 つおきに残します。結果はポアソン過程ですか。'],
        a: { type: 'choice', opts: [yes, no], v: 1, fixed: true },
        hint: ['Look at the distribution of the new gaps.', '新しい間隔の分布を見ます。'],
        sol: [['Each new gap is the sum of two independent exponential gaps, an Erlang(2) variable, not exponential.', '新しい間隔はどれも独立な 2 つの指数分布の間隔の和で、アーラン(2) 分布であり、指数分布ではありません。'], ['So it is not Poisson: its gaps are too regular. Thinning preserves the Poisson property only with coins independent of the process.', 'したがってポアソン過程ではありません。間隔が規則的すぎるのです。間引きでポアソン性が保たれるのは、過程と独立なコインを使うときだけです。']],
      };
    },
  ];

  /* ---------------- pp-queue ---------------- */
  const erlang = (lam, mu, c) => { const a = lam / mu, rho = a / c; let s = 0, t = 1; for (let k = 0; k < c; k++) { if (k) t *= a / k; s += t; } const top = (t * a) / c / (1 - rho), Pw = top / (s + top), Lq = (Pw * rho) / (1 - rho), W = Lq / lam + 1 / mu; return { a, rho, Pw, Lq, W, L: lam * W }; };
  Q['pp-queue'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const lam = r.int(5, 40) / 10, mu = r.int(5, 20) / 10, c = r.int(1, 4), v = lam / (c * mu); return {
        q: [`An M/M/$${c}$ queue has $\\lambda = ${n(lam)}$ and $\\mu = ${n(mu)}$ per server. What is the utilization $\\rho$?`, `M/M/$${c}$ 待ち行列で $\\lambda = ${n(lam)}$、窓口ごとに $\\mu = ${n(mu)}$ です。利用率 $\\rho$ はいくつですか。`],
        a: { type: 'num', v },
        hint: ['$\\rho = \\lambda/(c\\mu)$.', '$\\rho = \\lambda/(c\\mu)$ です。'],
        sol: [[`$\\rho = ${n(lam)}/(${c}\\cdot ${n(mu)}) = ${f4(v)}$.`, `$\\rho = ${n(lam)}/(${c}\\cdot ${n(mu)}) = ${f4(v)}$ です。`], [v < 1 ? 'It is below 1, so the queue is stable.' : 'It is at least 1, so the queue grows without bound.', v < 1 ? '1 より小さいので待ち行列は安定です。' : '1 以上なので待ち行列は際限なく伸びます。']],
        set: { lam, mu, c } }; }
      if (form === 1) { const rho = r.pick([0.5, 0.6, 0.75, 0.8, 0.9, 0.95]), v = rho / (1 - rho); return {
        q: [`An M/M/1 queue runs at utilization $\\rho = ${n(rho)}$. What is the mean number in the system?`, `M/M/1 待ち行列が利用率 $\\rho = ${n(rho)}$ で動いています。系内の平均客数はいくつですか。`],
        a: { type: 'num', v },
        hint: ['The stationary law is geometric, $(1-\\rho)\\rho^n$.', '定常分布は幾何分布 $(1-\\rho)\\rho^n$ です。'],
        sol: [['The mean of the geometric law is $\\rho/(1-\\rho)$.', '幾何分布の平均は $\\rho/(1-\\rho)$ です。'], [`So $L = ${n(rho)}/${n(1 - rho)} = ${f4(v)}$.`, `したがって $L = ${n(rho)}/${n(1 - rho)} = ${f4(v)}$ です。`]],
        set: { lam: Math.round(rho * 20) / 10, mu: 2, c: 1 } }; }
      const L = r.int(2, 30) / 2, lam = r.int(5, 40) / 10, v = L / lam;
      return {
        q: [`A stable system holds on average $${n(L)}$ customers, who arrive at rate $${n(lam)}$ per minute. How many minutes does a customer spend in it on average?`, `安定な系に平均 $${n(L)}$ 人の客がいて、客は毎分率 $${n(lam)}$ で到着します。客は平均何分系内にいますか。`],
        a: { type: 'num', v, unit: ['min', '分'] },
        hint: ["Little's law.", 'リトルの法則を使います。'],
        sol: [['$L = \\lambda W$, so $W = L/\\lambda$.', '$L = \\lambda W$ なので $W = L/\\lambda$ です。'], [`$W = ${n(L)}/${n(lam)} = ${f4(v)}$ minutes, whatever the arrival and service distributions.`, `$W = ${n(L)}/${n(lam)} = ${f4(v)}$ 分で、到着とサービスの分布によりません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const mu = r.int(10, 30) / 10, lam = r.int(2, Math.round(mu * 10) - 1) / 10, which = r.int(0, 1), v = which === 0 ? 1 / (mu - lam) : lam / mu / (mu - lam); return {
        q: [which === 0 ? `An M/M/1 queue has $\\lambda = ${n(lam)}$ and $\\mu = ${n(mu)}$. What is the mean time in the system $W$?` : `An M/M/1 queue has $\\lambda = ${n(lam)}$ and $\\mu = ${n(mu)}$. What is the mean wait in line $W_q$?`, which === 0 ? `M/M/1 待ち行列で $\\lambda = ${n(lam)}$、$\\mu = ${n(mu)}$ です。系内にいる平均時間 $W$ はいくつですか。` : `M/M/1 待ち行列で $\\lambda = ${n(lam)}$、$\\mu = ${n(mu)}$ です。列で待つ平均時間 $W_q$ はいくつですか。`],
        a: { type: 'num', v },
        hint: ['$W = 1/(\\mu - \\lambda)$ and $W_q = W - 1/\\mu$.', '$W = 1/(\\mu - \\lambda)$、$W_q = W - 1/\\mu$ です。'],
        sol: [[`$L = \\rho/(1-\\rho)$ with $\\rho = ${f4(lam / mu)}$, and Little gives $W = L/\\lambda = 1/(\\mu - \\lambda) = ${f4(1 / (mu - lam))}$.`, `$\\rho = ${f4(lam / mu)}$ として $L = \\rho/(1-\\rho)$、リトルの法則から $W = L/\\lambda = 1/(\\mu - \\lambda) = ${f4(1 / (mu - lam))}$ です。`], [which === 0 ? `So $W = ${f4(v)}$.` : `Subtracting the mean service $1/\\mu$ leaves $W_q = ${f4(v)}$.`, which === 0 ? `したがって $W = ${f4(v)}$ です。` : `平均サービス時間 $1/\\mu$ を引くと $W_q = ${f4(v)}$ です。`]],
        set: { lam, mu, c: 1 } }; }
      const c = form === 1 ? 2 : r.int(2, 4), mu = 1, lam = r.int(Math.max(2, c * 3), c * 9) / 10, E = erlang(lam, mu, c), which = form === 1 ? 0 : 1, v = which === 0 ? E.Pw : E.L;
      return {
        q: [which === 0 ? `An M/M/2 queue has $\\lambda = ${n(lam)}$ and $\\mu = 1$. What is the probability that an arriving customer has to wait?` : `An M/M/$${c}$ queue has $\\lambda = ${n(lam)}$ and $\\mu = 1$. What is the mean number in the system $L$?`, which === 0 ? `M/M/2 待ち行列で $\\lambda = ${n(lam)}$、$\\mu = 1$ です。到着した客が待たされる確率はいくつですか。` : `M/M/$${c}$ 待ち行列で $\\lambda = ${n(lam)}$、$\\mu = 1$ です。系内の平均客数 $L$ はいくつですか。`],
        a: { type: 'num', v },
        hint: ['Use the Erlang C formula with $a = \\lambda/\\mu$.', '$a = \\lambda/\\mu$ としてアーランの C 式を使います。'],
        sol: [[`$a = ${n(lam)}$, $\\rho = ${f4(E.rho)}$, and Erlang C gives $C = ${f4(E.Pw)}$.`, `$a = ${n(lam)}$、$\\rho = ${f4(E.rho)}$ で、アーランの C 式から $C = ${f4(E.Pw)}$ です。`], which === 0 ? ['That is the waiting probability, by PASTA: arrivals see the time-average state.', 'これが待つ確率です。PASTA により、到着した客は時間平均の状態を見ます。'] : [`Then $L_q = C\\rho/(1-\\rho) = ${f4(E.Lq)}$ and $L = L_q + a = ${f4(E.L)}$.`, `すると $L_q = C\\rho/(1-\\rho) = ${f4(E.Lq)}$、$L = L_q + a = ${f4(E.L)}$ です。`]],
        set: { lam, mu: 1, c },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const lam = r.int(5, 25) / 10, W = r.pick([1, 2, 4, 5, 10]), v = lam + 1 / W; return {
        q: [`Customers reach a single server at rate $${n(lam)}$. What service rate $\\mu$ makes the mean time in an M/M/1 system equal to $${W}$?`, `客が率 $${n(lam)}$ で 1 つの窓口に来ます。M/M/1 系で系内の平均時間を $${W}$ にするサービス率 $\\mu$ はいくつですか。`],
        a: { type: 'num', v },
        hint: ['Invert $W = 1/(\\mu - \\lambda)$.', '$W = 1/(\\mu - \\lambda)$ を逆に解きます。'],
        sol: [[`$\\mu - \\lambda = 1/W = ${f4(1 / W)}$.`, `$\\mu - \\lambda = 1/W = ${f4(1 / W)}$ です。`], [`So $\\mu = ${f4(v)}$: the server must exceed the arrival rate by exactly $1/W$, which is why small slack means long delays.`, `したがって $\\mu = ${f4(v)}$ です。窓口は到着率をちょうど $1/W$ だけ上回る必要があり、余裕が小さいと遅れが長くなるのはこのためです。`]] }; }
      if (form === 1) return {
        q: ['For an M/M/1 queue, give the mean number in the system as a function of the utilization $\\rho$.', 'M/M/1 待ち行列で、系内の平均客数を利用率 $\\rho$ の関数として答えてください。'],
        a: { type: 'expr', v: 'rho/(1-rho)', vars: ['rho'], dom: { rho: [0.1, 0.9] }, lhs: ['$L(\\rho) =$', '$L(\\rho) =$'] },
        hint: ['Sum $n(1-\\rho)\\rho^n$.', '$n(1-\\rho)\\rho^n$ を足し合わせます。'],
        sol: [['Detailed balance gives $\\pi_n = (1-\\rho)\\rho^n$, and $\\sum_n n(1-\\rho)\\rho^n = \\rho/(1-\\rho)$.', '詳細つり合いから $\\pi_n = (1-\\rho)\\rho^n$ で、$\\sum_n n(1-\\rho)\\rho^n = \\rho/(1-\\rho)$ です。'], ['So $L(\\rho) = \\rho/(1-\\rho)$, which blows up like $1/(1-\\rho)$ as the load approaches capacity.', 'したがって $L(\\rho) = \\rho/(1-\\rho)$ で、負荷が容量に近づくと $1/(1-\\rho)$ のように発散します。']],
      };
      const mu = r.int(5, 20) / 10, lam = r.int(10, 60) / 10, v = Math.floor(lam / mu + 1e-9) + 1;
      return {
        q: [`Arrivals come at rate $${n(lam)}$ and each server works at rate $${n(mu)}$. What is the smallest number of servers for which the M/M/c queue is stable?`, `到着率は $${n(lam)}$ で、各窓口は率 $${n(mu)}$ で働きます。M/M/c 待ち行列が安定になる最小の窓口数はいくつですか。`],
        a: { type: 'int', v },
        hint: ['Stability needs $c\\mu > \\lambda$.', '安定には $c\\mu > \\lambda$ が必要です。'],
        sol: [[`$c > \\lambda/\\mu = ${f4(lam / mu)}$.`, `$c > \\lambda/\\mu = ${f4(lam / mu)}$ です。`], [`So $c = ${v}$; with exactly $c = \\lambda/\\mu$ the queue is null recurrent and still grows without bound on average.`, `したがって $c = ${v}$ です。ちょうど $c = \\lambda/\\mu$ では待ち行列は零再帰的で、平均としてはやはり際限なく伸びます。`]],
        ...(v <= 4 && lam <= 4 && mu >= 0.2 ? { set: { lam, mu, c: v } } : {}),
      };
    },
  ];

  /* ---------------- pp-birthdeath ---------------- */
  const pois = (k, m) => Math.exp(-m) * m ** k / fact(k);
  Q['pp-birthdeath'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const lam = r.int(1, 40) / 5, mu = r.int(5, 30) / 10, v = lam / mu; return {
        q: [`An M/M/$\\infty$ queue has arrival rate $${n(lam)}$ and service rate $${n(mu)}$. What is the stationary mean number of customers?`, `M/M/$\\infty$ 待ち行列の到着率は $${n(lam)}$、サービス率は $${n(mu)}$ です。定常状態での平均客数はいくつですか。`],
        a: { type: 'num', v },
        hint: ['The stationary law is Poisson$(\\rho)$.', '定常分布はポアソン$(\\rho)$ です。'],
        sol: [['Detailed balance gives Poisson with mean $\\rho = \\lambda/\\mu$.', '詳細つり合いから平均 $\\rho = \\lambda/\\mu$ のポアソン分布が得られます。'], [`So the mean is $${n(lam)}/${n(mu)} = ${f4(v)}$.`, `したがって平均は $${n(lam)}/${n(mu)} = ${f4(v)}$ です。`]],
        set: { mode: 0, lam, mu, t: 10 } }; }
      if (form === 1) { const rho = r.int(1, 8), k = r.int(0, 8), v = pois(k, rho); return {
        q: [`An M/M/$\\infty$ queue has $\\rho = \\lambda/\\mu = ${rho}$. What is the stationary probability of exactly $${k}$ customers?`, `M/M/$\\infty$ 待ち行列で $\\rho = \\lambda/\\mu = ${rho}$ です。定常状態でちょうど $${k}$ 人いる確率はいくつですか。`],
        a: { type: 'num', v },
        hint: ['$\\pi_k = e^{-\\rho}\\rho^k/k!$.', '$\\pi_k = e^{-\\rho}\\rho^k/k!$ です。'],
        sol: [[`$\\pi_{${k}} = e^{-${rho}}\\,${rho}^{${k}}/${k}!$.`, `$\\pi_{${k}} = e^{-${rho}}\\,${rho}^{${k}}/${k}!$ です。`], [`That is $${f4(v)}$.`, `これは $${f4(v)}$ です。`]],
        set: { mode: 0, lam: rho, mu: 1, t: 10 } }; }
      const rho = r.pick([0.2, 0.4, 0.6, 0.8]);
      return {
        q: [`An M/M/1 queue has $\\rho = ${n(rho)}$. What is the stationary probability that it is empty?`, `M/M/1 待ち行列で $\\rho = ${n(rho)}$ です。定常状態で空である確率はいくつですか。`],
        a: { type: 'num', v: 1 - rho },
        hint: ['$\\pi_n = (1-\\rho)\\rho^n$.', '$\\pi_n = (1-\\rho)\\rho^n$ です。'],
        sol: [['$\\pi_0 = 1 - \\rho$.', '$\\pi_0 = 1 - \\rho$ です。'], [`So $\\pi_0 = ${n(1 - rho)}$: the server is busy a fraction $\\rho$ of the time.`, `したがって $\\pi_0 = ${n(1 - rho)}$ です。窓口が働いている時間の割合はちょうど $\\rho$ です。`]],
        set: { mode: 1, lam: rho, mu: 1, t: 10 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const lam = r.int(5, 30) / 5, mu = r.int(5, 20) / 10, n0 = r.int(0, 25), t = r.int(2, 60) / 20, rho = lam / mu, v = rho + (n0 - rho) * Math.exp(-mu * t); return {
        q: [`An M/M/$\\infty$ queue with $\\lambda = ${n(lam)}$, $\\mu = ${n(mu)}$ starts with $${n0}$ customers. What is the expected number at $t = ${n(t)}$?`, `$\\lambda = ${n(lam)}$、$\\mu = ${n(mu)}$ の M/M/$\\infty$ 待ち行列が $${n0}$ 人から始まります。$t = ${n(t)}$ での客数の期待値はいくつですか。`],
        a: { type: 'num', v },
        hint: ['Survivors plus newcomers: $N_0e^{-\\mu t} + \\rho(1 - e^{-\\mu t})$.', '残っている客と新しい客：$N_0e^{-\\mu t} + \\rho(1 - e^{-\\mu t})$ です。'],
        sol: [[`$\\rho = ${f4(rho)}$ and $e^{-\\mu t} = ${f4(Math.exp(-mu * t))}$.`, `$\\rho = ${f4(rho)}$、$e^{-\\mu t} = ${f4(Math.exp(-mu * t))}$ です。`], [`$\\mathbb E N_t = \\rho + (N_0 - \\rho)e^{-\\mu t} = ${f4(v)}$.`, `$\\mathbb E N_t = \\rho + (N_0 - \\rho)e^{-\\mu t} = ${f4(v)}$ です。`]],
        set: { mode: 0, lam, mu, n0, t } }; }
      if (form === 1) { const rho = r.int(1, 10), k = r.int(0, 9), v = rho / (k + 1); return {
        q: [`In an M/M/$\\infty$ queue with $\\rho = ${rho}$, what is the ratio $\\pi_{${k + 1}}/\\pi_{${k}}$ of stationary probabilities?`, `$\\rho = ${rho}$ の M/M/$\\infty$ 待ち行列で、定常確率の比 $\\pi_{${k + 1}}/\\pi_{${k}}$ はいくつですか。`],
        a: { type: 'num', v },
        hint: ['Detailed balance across the edge $k \\to k+1$.', '辺 $k \\to k+1$ での詳細つり合いを使います。'],
        sol: [[`$\\lambda\\pi_{${k}} = ${k + 1}\\mu\\,\\pi_{${k + 1}}$.`, `$\\lambda\\pi_{${k}} = ${k + 1}\\mu\\,\\pi_{${k + 1}}$ です。`], [`So the ratio is $\\rho/${k + 1} = ${f4(v)}$: it falls below 1 once $n$ passes $\\rho$, which is where the Poisson law peaks.`, `したがって比は $\\rho/${k + 1} = ${f4(v)}$ です。$n$ が $\\rho$ を超えると 1 を下回り、そこがポアソン分布の山です。`]] }; }
      const lam = r.int(1, 8), mu = r.int(1, 3), k = r.int(0, 6), mode = r.int(0, 1), v = -(lam + (mode === 0 ? k * mu : k > 0 ? mu : 0));
      return {
        q: [`What is the diagonal entry $q_{${k}${k}}$ of the generator of the ${mode === 0 ? 'M/M/$\\infty$' : 'M/M/1'} queue with $\\lambda = ${lam}$ and $\\mu = ${mu}$?`, `$\\lambda = ${lam}$、$\\mu = ${mu}$ の ${mode === 0 ? 'M/M/$\\infty$' : 'M/M/1'} 待ち行列の生成作用素の対角成分 $q_{${k}${k}}$ はいくつですか。`],
        a: { type: 'num', v },
        hint: ['Rows of a generator sum to zero.', '生成作用素の各行の和は 0 です。'],
        sol: [[`From state $${k}$ the chain moves up at rate $${lam}$ and down at rate $${-v - lam}$.`, `状態 $${k}$ から連鎖は率 $${lam}$ で上へ、率 $${-v - lam}$ で下へ動きます。`], [`So $q_{${k}${k}} = -(${lam} + ${-v - lam}) = ${v}$, minus the total rate of leaving.`, `したがって $q_{${k}${k}} = -(${lam} + ${-v - lam}) = ${v}$ で、出ていく率の合計にマイナスをつけたものです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const rho = r.int(1, 8), n0 = r.int(0, 20), mu = r.pick([0.5, 1, 2]); return {
        q: [`An M/M/$\\infty$ queue with $\\rho = ${rho}$ and $\\mu = ${n(mu)}$ starts with $${n0}$ customers. Give $\\mathbb E N_t$ as a function of $t$.`, `$\\rho = ${rho}$、$\\mu = ${n(mu)}$ の M/M/$\\infty$ 待ち行列が $${n0}$ 人から始まります。$\\mathbb E N_t$ を $t$ の関数として答えてください。`],
        a: { type: 'expr', v: `${rho}+(${n0}-${rho})*exp(-${mu}*t)`, vars: ['t'], dom: { t: [0.1, 4] }, lhs: ['$\\mathbb E N_t =$', '$\\mathbb E N_t =$'] },
        hint: ['$m(t) = \\mathbb E N_t$ solves $m\' = \\lambda - \\mu m$.', '$m(t) = \\mathbb E N_t$ は $m\' = \\lambda - \\mu m$ を満たします。'],
        sol: [['Births add $\\lambda$ per unit time and each customer leaves at rate $\\mu$, so $m\' = \\lambda - \\mu m$.', '出生は単位時間あたり $\\lambda$ を加え、各客は率 $\\mu$ で去るので $m\' = \\lambda - \\mu m$ です。'], [`With $m(0) = ${n0}$, $m(t) = ${rho} + (${n0} - ${rho})e^{-${n(mu)}t}$: exponential relaxation at rate $\\mu$.`, `$m(0) = ${n0}$ から $m(t) = ${rho} + (${n0} - ${rho})e^{-${n(mu)}t}$ で、率 $\\mu$ の指数的な緩和です。`]],
        ...(rho * mu <= 8 && Math.abs(rho * mu * 5 - Math.round(rho * mu * 5)) < 1e-9 ? { set: { mode: 0, lam: rho * mu, mu, n0 } } : {}) }; }
      if (form === 1) { const rho = r.int(1, 6), n0 = r.int(rho + 4, 25), mu = r.pick([0.5, 1, 2]), eps = r.pick([0.1, 0.01]), v = Math.log((n0 - rho) / eps) / mu; return {
        q: [`An M/M/$\\infty$ queue with $\\rho = ${rho}$ and $\\mu = ${n(mu)}$ starts with $${n0}$ customers. At what time is the mean within $${n(eps)}$ of $\\rho$?`, `$\\rho = ${rho}$、$\\mu = ${n(mu)}$ の M/M/$\\infty$ 待ち行列が $${n0}$ 人から始まります。平均が $\\rho$ との差 $${n(eps)}$ 以内になるのは時刻いくつですか。`],
        a: { type: 'num', v },
        hint: ['Solve $(N_0 - \\rho)e^{-\\mu t} = \\varepsilon$.', '$(N_0 - \\rho)e^{-\\mu t} = \\varepsilon$ を解きます。'],
        sol: [[`$e^{-${n(mu)}t} = ${n(eps)}/${n0 - rho}$.`, `$e^{-${n(mu)}t} = ${n(eps)}/${n0 - rho}$ です。`], [`So $t = \\ln(${n0 - rho}/${n(eps)})/${n(mu)} = ${f4(v)}$: the relaxation time scale is $1/\\mu$, the mean service time, whatever the load.`, `したがって $t = \\ln(${n0 - rho}/${n(eps)})/${n(mu)} = ${f4(v)}$ です。緩和の時間尺度は負荷によらず、平均サービス時間 $1/\\mu$ です。`]] }; }
      const rho = r.int(1, 5), n0 = r.int(0, 6), mu = 1, t = r.pick([0.5, 1, 2]), e = Math.exp(-mu * t), v = (1 - e) ** n0 * Math.exp(-rho * (1 - e));
      return {
        q: [`An M/M/$\\infty$ queue with $\\rho = ${rho}$ and $\\mu = 1$ starts with $${n0}$ customers. What is the probability that it is empty at $t = ${t}$?`, `$\\rho = ${rho}$、$\\mu = 1$ の M/M/$\\infty$ 待ち行列が $${n0}$ 人から始まります。$t = ${t}$ で空である確率はいくつですか。`],
        a: { type: 'num', v },
        hint: ['All original customers gone, and no newcomers still present.', '最初の客が全員去り、新しい客も残っていないことです。'],
        sol: [[`Each original customer has left with probability $1 - e^{-${t}} = ${f4(1 - e)}$, and the newcomers still present are Poisson with mean $${rho}(1 - e^{-${t}}) = ${f4(rho * (1 - e))}$.`, `最初の客はそれぞれ確率 $1 - e^{-${t}} = ${f4(1 - e)}$ で去っていて、残っている新しい客は平均 $${rho}(1 - e^{-${t}}) = ${f4(rho * (1 - e))}$ のポアソン分布です。`], [`By independence $P(N_t = 0) = ${f4(1 - e)}^{${n0}}e^{-${f4(rho * (1 - e))}} = ${f4(v)}$.`, `独立性から $P(N_t = 0) = ${f4(1 - e)}^{${n0}}e^{-${f4(rho * (1 - e))}} = ${f4(v)}$ です。`]],
        set: { mode: 0, lam: rho, mu: 1, n0, t },
      };
    },
  ];
})();
