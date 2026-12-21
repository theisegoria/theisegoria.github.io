'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const f4 = (x) => n(x, 4);
  const fact = (k) => { let s = 1; for (let i = 2; i <= k; i++) s *= i; return s; };
  const C = (a, b) => fact(a) / (fact(b) * fact(a - b));
  const B = (a, b) => (fact(a - 1) * fact(b - 1)) / fact(a + b - 1);
  const yes = ['Yes', 'はい'], no = ['No', 'いいえ'];

  /* ---------------- mg-exit: harmonic functions and optional stopping ---------------- */
  const inUi = (a, r) => a >= 0.2 && a <= 1.2 && r >= a + 0.05 && r <= 1.95;
  Q['mg-exit'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, R] = r.pick([[0.5, 2], [0.25, 2], [1, 4], [0.5, 4.5], [1, 8]]), x = r.pick([Math.sqrt(a * R), a * 2, R / 2, a * 1.5]), v = Math.log(x / a) / Math.log(R / a);
        return {
          q: [`Planar Brownian motion starts at distance $${n(x, 3)}$ from the origin, inside the annulus $${n(a)} < |x| < ${n(R)}$. What is the probability that it reaches the outer circle before the inner one?`, `平面のブラウン運動が、環状領域 $${n(a)} < |x| < ${n(R)}$ の中の原点から距離 $${n(x, 3)}$ の点から出発します。内側の円より先に外側の円に着く確率はいくつですか。`],
          a: { type: 'num', v },
          hint: ['Use the harmonic function $u = \\log(|x|/a)/\\log(R/a)$, which is 0 on the inner circle and 1 on the outer.', '内側の円で 0、外側の円で 1 となる調和関数 $u = \\log(|x|/a)/\\log(R/a)$ を使います。'],
          sol: [[`$u(B_t)$ is a bounded martingale up to the exit time, so optional stopping gives $P = u(x_0)$.`, `$u(B_t)$ は出るまで有界なマルチンゲールなので、任意停止定理から $P = u(x_0)$ です。`], [`$u(x_0) = \\log(${n(x, 3)}/${n(a)})/\\log(${n(R)}/${n(a)}) = ${f4(Math.log(x / a))}/${f4(Math.log(R / a))} = ${f4(v)}$.`, `$u(x_0) = \\log(${n(x, 3)}/${n(a)})/\\log(${n(R)}/${n(a)}) = ${f4(Math.log(x / a))}/${f4(Math.log(R / a))} = ${f4(v)}$ です。`]],
          ...(R === 2 && inUi(a, Math.round(x * 20) / 20) && Math.abs(x * 20 - Math.round(x * 20)) < 1e-9 ? { set: { mode: 0, ri: a, x0: x, y0: 0 } } : {}),
        };
      }
      if (form === 1) {
        const R = r.pick([1, 2, 3, 4]), x = r.pick([0, 0.5, 1, 1.5].filter((t) => t < R)), v = (R * R - x * x) / 2;
        return {
          q: [`A standard planar Brownian motion starts at distance $${n(x)}$ from the center of the disc of radius $${n(R)}$. What is the expected time until it leaves the disc?`, `標準的な平面のブラウン運動が、半径 $${n(R)}$ の円板の中心から距離 $${n(x)}$ の点から出発します。円板を出るまでの時間の期待値はいくつですか。`],
          a: { type: 'num', v },
          hint: ['$|B_t|^2 - 2t$ is a martingale.', '$|B_t|^2 - 2t$ はマルチンゲールです。'],
          sol: [[`Stopping $|B_t|^2 - 2t$ at the exit time gives $\\mathbb E|B_\\tau|^2 - 2\\,\\mathbb E\\tau = |x_0|^2$, and $|B_\\tau| = ${n(R)}$.`, `$|B_t|^2 - 2t$ を出る時刻で止めると $\\mathbb E|B_\\tau|^2 - 2\\,\\mathbb E\\tau = |x_0|^2$ で、$|B_\\tau| = ${n(R)}$ です。`], [`So $\\mathbb E\\tau = (${n(R * R)} - ${n(x * x)})/2 = ${n(v)}$.`, `したがって $\\mathbb E\\tau = (${n(R * R)} - ${n(x * x)})/2 = ${n(v)}$ です。`]],
          ...(R === 2 ? { set: { mode: 1, x0: x, y0: 0 } } : {}),
        };
      }
      const opts = [['$\\log|x|$', '$\\log|x|$'], ['$|x|^2$', '$|x|^2$'], ['$1/|x|$', '$1/|x|$'], ['$|x|$', '$|x|$']];
      return {
        q: ['For planar Brownian motion $B_t$ away from the origin, which function $f$ makes $f(B_t)$ a martingale?', '原点から離れたところの平面のブラウン運動 $B_t$ について、$f(B_t)$ をマルチンゲールにする関数 $f$ はどれですか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: ['By Itô, $f(B_t)$ is a martingale when $\\Delta f = 0$.', '伊藤の公式より、$\\Delta f = 0$ なら $f(B_t)$ はマルチンゲールです。'],
        sol: [['In the plane a radial function $f(\\rho)$ has $\\Delta f = f\'\' + f\'/\\rho$, which vanishes for $\\log\\rho$.', '平面で動径方向の関数 $f(\\rho)$ は $\\Delta f = f\'\' + f\'/\\rho$ で、これは $\\log\\rho$ で 0 になります。'], ['$1/|x|$ is harmonic in three dimensions, not two; $|x|^2$ has $\\Delta = 4$, so $|B_t|^2 - 2t$ is the martingale built from it.', '$1/|x|$ が調和なのは 3 次元で、2 次元ではありません。$|x|^2$ は $\\Delta = 4$ なので、それから作るマルチンゲールは $|B_t|^2 - 2t$ です。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.pick([1, 2, 3, 4, 10]), R = r.pick([1, 2, 3]), x = r.pick([0, 0.5, 1].filter((t) => t < R)), v = (R * R - x * x) / d;
        return {
          q: [`A standard Brownian motion in $\\mathbb R^{${d}}$ starts at distance $${n(x)}$ from the center of the ball of radius $${n(R)}$. Find the expected exit time.`, `$\\mathbb R^{${d}}$ の標準ブラウン運動が、半径 $${n(R)}$ の球の中心から距離 $${n(x)}$ の点から出発します。出るまでの時間の期待値を求めてください。`],
          a: { type: 'num', v },
          hint: ['Find $c$ so that $|B_t|^2 - ct$ is a martingale.', '$|B_t|^2 - ct$ がマルチンゲールになる $c$ を求めます。'],
          sol: [[`In $\\mathbb R^{${d}}$, $\\tfrac12\\Delta|x|^2 = ${d}$, so $|B_t|^2 - ${d}t$ is a martingale.`, `$\\mathbb R^{${d}}$ では $\\tfrac12\\Delta|x|^2 = ${d}$ なので、$|B_t|^2 - ${d}t$ がマルチンゲールです。`], [`Optional stopping gives $${n(R * R)} - ${d}\\,\\mathbb E\\tau = ${n(x * x)}$, so $\\mathbb E\\tau = ${f4(v)}$: in higher dimensions the path has more directions to leave by.`, `任意停止定理から $${n(R * R)} - ${d}\\,\\mathbb E\\tau = ${n(x * x)}$、したがって $\\mathbb E\\tau = ${f4(v)}$ です。次元が高いほど出ていく方向が多いのです。`]],
          ...(d === 2 && R === 2 ? { set: { mode: 1, x0: x, y0: 0 } } : {}),
        };
      }
      if (form === 1) {
        const A = r.int(1, 6), Bb = r.int(1, 6), which = r.int(0, 1), v = which === 0 ? A / (A + Bb) : A * Bb;
        return {
          q: [which === 0 ? `A one-dimensional Brownian motion starts at 0 and stops on hitting $-${A}$ or $${Bb}$. What is the probability that it hits $${Bb}$ first?` : `A one-dimensional Brownian motion starts at 0 and stops on hitting $-${A}$ or $${Bb}$. What is the expected stopping time?`, which === 0 ? `1 次元のブラウン運動が 0 から出発し、$-${A}$ か $${Bb}$ に当たったら止まります。先に $${Bb}$ に当たる確率はいくつですか。` : `1 次元のブラウン運動が 0 から出発し、$-${A}$ か $${Bb}$ に当たったら止まります。止まるまでの時間の期待値はいくつですか。`],
          a: which === 0 ? { type: 'num', v, show: `\\tfrac{${A}}{${A + Bb}}` } : { type: 'int', v },
          hint: [which === 0 ? '$B_t$ itself is a bounded martingale until the stop.' : '$B_t^2 - t$ is a martingale.', which === 0 ? '止まるまで $B_t$ 自身が有界なマルチンゲールです。' : '$B_t^2 - t$ はマルチンゲールです。'],
          sol: which === 0
            ? [[`Optional stopping for $B_t$: $0 = ${Bb}p - ${A}(1 - p)$.`, `$B_t$ に任意停止定理を使うと $0 = ${Bb}p - ${A}(1 - p)$ です。`], [`So $p = ${A}/${A + Bb} = ${f4(v)}$: the farther barrier is the less likely, in proportion to distance.`, `したがって $p = ${A}/${A + Bb} = ${f4(v)}$ です。遠い壁ほど、距離に比例して当たりにくくなります。`]]
            : [[`With $p = ${A}/${A + Bb}$ of ending at $${Bb}$, $\\mathbb E B_\\tau^2 = ${Bb * Bb}p + ${A * A}(1 - p) = ${A}\\cdot ${Bb}$.`, `$${Bb}$ で終わる確率は $p = ${A}/${A + Bb}$ なので、$\\mathbb E B_\\tau^2 = ${Bb * Bb}p + ${A * A}(1 - p) = ${A}\\cdot ${Bb}$ です。`], [`Since $B_t^2 - t$ is a martingale, $\\mathbb E\\tau = \\mathbb E B_\\tau^2 = ${v}$, the same answer as for the simple random walk's gambler's ruin.`, `$B_t^2 - t$ はマルチンゲールなので $\\mathbb E\\tau = \\mathbb E B_\\tau^2 = ${v}$ で、単純ランダムウォークのギャンブラーの破産と同じ答えです。`]],
        };
      }
      const a = r.pick([0.25, 0.5, 0.75, 1]), x = r.pick([1, 1.25, 1.5].filter((t) => t > a)), R = 2, v = 1 - Math.log(x / a) / Math.log(R / a);
      return {
        q: [`Planar Brownian motion starts at $|x_0| = ${n(x)}$ in the annulus $${n(a)} < |x| < 2$. What is the probability that it reaches the inner circle first?`, `平面のブラウン運動が環状領域 $${n(a)} < |x| < 2$ の $|x_0| = ${n(x)}$ から出発します。先に内側の円に着く確率はいくつですか。`],
        a: { type: 'num', v },
        hint: ['The inner circle first is the complement of the outer circle first.', '内側の円が先というのは、外側の円が先の余事象です。'],
        sol: [[`$P(\\text{outer first}) = \\log(${n(x)}/${n(a)})/\\log(2/${n(a)}) = ${f4(1 - v)}$.`, `$P(\\text{外側が先}) = \\log(${n(x)}/${n(a)})/\\log(2/${n(a)}) = ${f4(1 - v)}$ です。`], [`So $P(\\text{inner first}) = ${f4(v)}$; it is also $\\log(2/|x_0|)/\\log(2/a)$, the harmonic function that is 1 inside and 0 outside.`, `したがって $P(\\text{内側が先}) = ${f4(v)}$ です。これは内側で 1、外側で 0 となる調和関数 $\\log(2/|x_0|)/\\log(2/a)$ でもあります。`]],
        set: { mode: 0, ri: a, x0: x, y0: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, R] = r.pick([[0.5, 2], [1, 3], [0.25, 4], [1, 5]]);
        return {
          q: [`In the annulus $${n(a)} < |x| < ${n(R)}$, give the probability $u(\\rho)$ that planar Brownian motion started at radius $\\rho$ reaches the outer circle first.`, `環状領域 $${n(a)} < |x| < ${n(R)}$ で、半径 $\\rho$ から出発した平面のブラウン運動が先に外側の円に着く確率 $u(\\rho)$ を答えてください。`],
          a: { type: 'expr', v: `ln(rho/${a})/ln(${R}/${a})`, vars: ['rho'], dom: { rho: [a + 0.05, R] }, lhs: ['$u(\\rho) =$', '$u(\\rho) =$'] },
          hint: ['Radial harmonic functions in the plane are $\\alpha + \\beta\\log\\rho$.', '平面の動径方向の調和関数は $\\alpha + \\beta\\log\\rho$ です。'],
          sol: [[`$u$ must be harmonic with $u(${n(a)}) = 0$ and $u(${n(R)}) = 1$, so $u = \\alpha + \\beta\\log\\rho$ with $\\alpha + \\beta\\log ${n(a)} = 0$, $\\alpha + \\beta\\log ${n(R)} = 1$.`, `$u$ は $u(${n(a)}) = 0$、$u(${n(R)}) = 1$ を満たす調和関数なので、$u = \\alpha + \\beta\\log\\rho$ で $\\alpha + \\beta\\log ${n(a)} = 0$、$\\alpha + \\beta\\log ${n(R)} = 1$ です。`], [`Solving, $u(\\rho) = \\log(\\rho/${n(a)})/\\log(${n(R)}/${n(a)})$; optional stopping applies because $u(B_{t\\wedge\\tau})$ is bounded.`, `解くと $u(\\rho) = \\log(\\rho/${n(a)})/\\log(${n(R)}/${n(a)})$ です。$u(B_{t\\wedge\\tau})$ が有界なので任意停止定理が使えます。`]],
        };
      }
      if (form === 1) {
        const [a, R] = r.pick([[0.5, 2], [0.25, 4], [1, 4], [0.2, 1.8], [0.8, 2]]), v = Math.sqrt(a * R);
        return {
          q: [`In the annulus $${n(a)} < |x| < ${n(R)}$, at which radius is planar Brownian motion equally likely to reach either circle first?`, `環状領域 $${n(a)} < |x| < ${n(R)}$ で、どちらの円に先に着く確率も等しくなるのは半径いくつのところですか。`],
          a: { type: 'num', v },
          hint: ['Solve $\\log(\\rho/a) = \\tfrac12\\log(R/a)$.', '$\\log(\\rho/a) = \\tfrac12\\log(R/a)$ を解きます。'],
          sol: [[`$u(\\rho) = 1/2$ means $\\log(\\rho/a) = \\log(R/\\rho)$, so $\\rho^2 = aR$.`, `$u(\\rho) = 1/2$ は $\\log(\\rho/a) = \\log(R/\\rho)$ を意味するので $\\rho^2 = aR$ です。`], [`So $\\rho = \\sqrt{${n(a)}\\cdot ${n(R)}} = ${f4(v)}$, the geometric mean, well inside the arithmetic midpoint $${n((a + R) / 2)}$: the inner circle is a small target.`, `したがって $\\rho = \\sqrt{${n(a)}\\cdot ${n(R)}} = ${f4(v)}$ で、相乗平均です。算術的な中点 $${n((a + R) / 2)}$ よりずっと内側にあります。内側の円は小さな的なのです。`]],
          ...(R === 2 && inUi(a, Math.round(v * 20) / 20) ? { set: { mode: 0, ri: a, x0: Math.round(v * 20) / 20, y0: 0 } } : {}),
        };
      }
      const a = r.pick([0.5, 1, 2]), x = r.pick([2, 3, 4, 5].filter((t) => t > a)), v = a / x;
      return {
        q: [`A Brownian motion in $\\mathbb R^3$ starts at distance $${n(x)}$ from the origin. What is the probability that it ever enters the ball of radius $${n(a)}$ about the origin?`, `$\\mathbb R^3$ のブラウン運動が原点から距離 $${n(x)}$ の点から出発します。原点を中心とする半径 $${n(a)}$ の球にいつか入る確率はいくつですか。`],
        a: { type: 'num', v, show: `${n(a)}/${n(x)}` },
        hint: ['In three dimensions $1/|x|$ is harmonic; let the outer radius go to infinity.', '3 次元では $1/|x|$ が調和です。外側の半径を無限大にします。'],
        sol: [[`For $a < |x| < R$ the probability of hitting the inner sphere first is $(1/|x_0| - 1/R)/(1/a - 1/R)$, from the harmonic function $1/|x|$.`, `$a < |x| < R$ で内側の球面に先に当たる確率は、調和関数 $1/|x|$ から $(1/|x_0| - 1/R)/(1/a - 1/R)$ です。`], [`As $R\\to\\infty$ this tends to $a/|x_0| = ${f4(v)}$, less than 1: Brownian motion in three dimensions is transient, unlike the plane, where the same limit is 1.`, `$R\\to\\infty$ とすると $a/|x_0| = ${f4(v)}$ に近づき、1 より小さくなります。3 次元のブラウン運動は非再帰的で、同じ極限が 1 になる平面とは違います。`]],
      };
    },
  ];

  /* ---------------- mg-doubling ---------------- */
  const GAME = [[0.5, 0, ['a fair coin', '公平なコイン']], [18 / 37, 1, ['red at European roulette ($p = 18/37$)', 'ヨーロッパ式ルーレットの赤（$p = 18/37$）']], [18 / 38, 2, ['red at American roulette ($p = 18/38$)', 'アメリカ式ルーレットの赤（$p = 18/38$）']]];
  Q['mg-doubling'] = [
    (r) => {
      const form = r.int(0, 2), k = r.int(2, 12);
      if (form === 0) return {
        q: [`A gambler doubles the stake after every loss on a fair coin, starting with 1, and can afford at most $${k}$ rounds. What is the probability of losing all $${k}$?`, `公平なコインで 1 から始め、負けるたびに賭け金を倍にします。賭けられるのは最大 $${k}$ 回です。$${k}$ 回すべて負ける確率はいくつですか。`],
        a: { type: 'num', v: 2 ** -k, show: `2^{-${k}}` },
        hint: ['The rounds are independent fair tosses.', '各回は独立な公平なコイン投げです。'],
        sol: [[`Each round is lost with probability $\\tfrac12$, independently.`, `各回は独立に確率 $\\tfrac12$ で負けます。`], [`So all $${k}$ are lost with probability $2^{-${k}} = ${n(2 ** -k, 6)}$: rare, but this is where the expected gain goes.`, `したがって $${k}$ 回すべて負ける確率は $2^{-${k}} = ${n(2 ** -k, 6)}$ です。まれですが、期待利得はここで消えます。`]],
        set: { game: 0, n: k },
      };
      if (form === 1) return {
        q: [`Doubling from a stake of 1, how much has the gambler lost in total after $${k}$ straight losses?`, `賭け金 1 から倍にしていくと、$${k}$ 回続けて負けたとき損失は合計いくらですか。`],
        a: { type: 'int', v: 2 ** k - 1 },
        hint: ['Sum the stakes $1 + 2 + \\dots + 2^{k-1}$.', '賭け金 $1 + 2 + \\dots + 2^{k-1}$ を足します。'],
        sol: [[`The stakes are $1, 2, 4, \\dots, 2^{${k - 1}}$.`, `賭け金は $1, 2, 4, \\dots, 2^{${k - 1}}$ です。`], [`Their sum is $2^{${k}} - 1 = ${2 ** k - 1}$, which the next stake $2^{${k}}$ would just exceed by 1.`, `その和は $2^{${k}} - 1 = ${2 ** k - 1}$ で、次の賭け金 $2^{${k}}$ がちょうど 1 だけ上回ります。`]],
        set: { game: 0, n: Math.min(20, k) },
      };
      const p = r.pick([0.5, 0.4, 0.25]), v = 1 / p;
      return {
        q: [`A gambler with unlimited funds doubles after every loss and stops at the first win; each round is won with probability $${n(p)}$. What is the expected number of rounds?`, `資金に上限のない人が負けるたびに倍賭けし、初めて勝ったらやめます。各回に勝つ確率は $${n(p)}$ です。回数の期待値はいくつですか。`],
        a: { type: 'num', v },
        hint: ['The number of rounds is geometric.', '回数は幾何分布に従います。'],
        sol: [[`$\\tau$ is geometric with success probability $${n(p)}$, so $\\mathbb E\\tau = 1/p$.`, `$\\tau$ は成功確率 $${n(p)}$ の幾何分布なので $\\mathbb E\\tau = 1/p$ です。`], [`That is $${n(v)}$, finite: the failure of optional stopping does not come from $\\tau$ being too long on average, but from the unbounded stakes.`, `これは $${n(v)}$ で有限です。任意停止定理が破れるのは、$\\tau$ が平均として長すぎるからではなく、賭け金が有界でないからです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), [p, gi, name] = r.pick(GAME), q = 1 - p, k = r.int(3, 15);
      if (form === 0) {
        const v = 1 - (2 * q) ** k;
        return {
          q: [`A gambler bets on ${name[0]}, doubling from 1 after each loss, for at most $${k}$ rounds, stopping at the first win. What is the expected final gain?`, `${name[1]}に 1 から賭け、負けるたびに倍にし、最大 $${k}$ 回、初めて勝ったらやめます。最終的な利得の期待値はいくつですか。`],
          a: { type: 'num', v, tol: 5e-4 },
          hint: ['Gain $+1$ unless all rounds are lost, in which case $-(2^n - 1)$.', 'すべて負けない限り利得は $+1$、すべて負けると $-(2^n - 1)$ です。'],
          sol: [[`$\\mathbb E X = (1 - q^{${k}}) - q^{${k}}(2^{${k}} - 1) = 1 - (2q)^{${k}}$ with $q = ${n(q, 5)}$.`, `$q = ${n(q, 5)}$ として $\\mathbb E X = (1 - q^{${k}}) - q^{${k}}(2^{${k}} - 1) = 1 - (2q)^{${k}}$ です。`], [`So $\\mathbb E X = 1 - ${f4((2 * q) ** k)} = ${f4(v)}$${p === 0.5 ? ': exactly fair, as optional stopping at a bounded time demands.' : ': negative, and more negative the more rounds the bankroll allows.'}`, `したがって $\\mathbb E X = 1 - ${f4((2 * q) ** k)} = ${f4(v)}$ です。${p === 0.5 ? '有界な時刻での任意停止定理のとおり、ちょうど公平です。' : '負で、資金が許す回数が多いほど小さくなります。'}`]],
          set: { game: gi, n: k },
        };
      }
      if (form === 1) {
        const v = (1 - q ** k) / p;
        return {
          q: [`On ${name[0]}, a doubling gambler stops at the first win or after $${k}$ rounds. What is the expected number of rounds played?`, `${name[1]}で倍賭けをする人が、初めて勝つか $${k}$ 回賭けたらやめます。賭ける回数の期待値はいくつですか。`],
          a: { type: 'num', v },
          hint: ['$\\mathbb E[\\tau\\wedge n] = \\sum_{k=0}^{n-1}P(\\tau > k)$.', '$\\mathbb E[\\tau\\wedge n] = \\sum_{k=0}^{n-1}P(\\tau > k)$ です。'],
          sol: [[`$P(\\tau > j) = q^j$, so $\\mathbb E[\\tau\\wedge ${k}] = \\sum_{j=0}^{${k - 1}} q^j = (1 - q^{${k}})/p$.`, `$P(\\tau > j) = q^j$ なので $\\mathbb E[\\tau\\wedge ${k}] = \\sum_{j=0}^{${k - 1}} q^j = (1 - q^{${k}})/p$ です。`], [`With $p = ${n(p, 5)}$ this is $${f4(v)}$, close to the unlimited $1/p = ${f4(1 / p)}$.`, `$p = ${n(p, 5)}$ ではこれは $${f4(v)}$ で、上限のない場合の $1/p = ${f4(1 / p)}$ に近い値です。`]],
          set: { game: gi, n: k },
        };
      }
      const v = 1 - q ** k;
      return {
        q: [`On ${name[0]}, what is the probability that a doubling gambler with room for $${k}$ rounds ends 1 ahead?`, `${name[1]}で、$${k}$ 回まで賭けられる倍賭けの人が 1 勝って終わる確率はいくつですか。`],
        a: { type: 'num', v, tol: 5e-5 },
        hint: ['It ends ahead unless every round is lost.', 'すべて負けない限り勝って終わります。'],
        sol: [[`Every history with a win ends exactly 1 ahead, so $P = 1 - q^{${k}}$.`, `勝つ履歴はどれもちょうど 1 勝って終わるので $P = 1 - q^{${k}}$ です。`], [`That is $${n(v, 6)}$: almost certain, which is why the strategy feels safe.`, `これは $${n(v, 6)}$ で、ほとんど確実です。この戦略が安全に感じられるのはそのためです。`]],
        set: { game: gi, n: k },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(2, 14);
        return {
          q: [`For a doubling gambler with room for $${k}$ rounds, give the expected final gain as a function of the losing probability $q$ per round.`, `$${k}$ 回まで賭けられる倍賭けの人について、1 回あたりの負ける確率 $q$ の関数として最終的な利得の期待値を答えてください。`],
          a: { type: 'expr', v: `1-(2*q)^${k}`, vars: ['q'], dom: { q: [0.3, 0.6] }, lhs: ['$\\mathbb E X_{\\tau\\wedge n} =$', '$\\mathbb E X_{\\tau\\wedge n} =$'] },
          hint: ['Add the two outcomes: $+1$ and $-(2^n-1)$.', '2 つの結果 $+1$ と $-(2^n-1)$ を足し合わせます。'],
          sol: [[`$\\mathbb E X = (1 - q^{${k}})\\cdot 1 - q^{${k}}(2^{${k}} - 1) = 1 - 2^{${k}}q^{${k}}$.`, `$\\mathbb E X = (1 - q^{${k}})\\cdot 1 - q^{${k}}(2^{${k}} - 1) = 1 - 2^{${k}}q^{${k}}$ です。`], [`So $\\mathbb E X = 1 - (2q)^{${k}}$: zero exactly when $q = 1/2$, negative for every unfavorable game, and it gets worse as $n$ grows.`, `したがって $\\mathbb E X = 1 - (2q)^{${k}}$ です。$q = 1/2$ のときちょうど 0 で、不利な賭けではつねに負になり、$n$ が増えるほど悪くなります。`]],
        };
      }
      if (form === 1) {
        const e = r.int(3, 9), v = Math.ceil(e * Math.log2(10));
        return {
          q: [`On a fair coin, what is the smallest number $n$ of rounds the bankroll must allow for the ruin probability $2^{-n}$ to fall below $10^{-${e}}$?`, `公平なコインで、破産の確率 $2^{-n}$ を $10^{-${e}}$ より小さくするには、資金で賭けられる回数 $n$ を最小でいくつにする必要がありますか。`],
          a: { type: 'int', v },
          hint: ['Take base-2 logarithms: $n > ' + e + '\\log_2 10$.', '底 2 の対数をとります：$n > ' + e + '\\log_2 10$。'],
          sol: [[`$2^{-n} < 10^{-${e}}$ means $n > ${e}\\log_2 10 = ${f4(e * Math.log2(10))}$, so $n = ${v}$.`, `$2^{-n} < 10^{-${e}}$ は $n > ${e}\\log_2 10 = ${f4(e * Math.log2(10))}$ を意味するので $n = ${v}$ です。`], [`The bankroll this needs is $2^{${v}} - 1 \\approx ${n(2 ** v - 1, 0)}$ units to win a single unit, and the expected gain is still exactly 0.`, `そのための資金は 1 単位を勝つために $2^{${v}} - 1 \\approx ${n(2 ** v - 1, 0)}$ 単位で、それでも期待利得はちょうど 0 です。`]],
          ...(v <= 20 ? { set: { game: 0, n: v } } : {}),
        };
      }
      const opts = [['Capping the number of rounds at a fixed $n$', '回数を一定の $n$ で打ち切る'], ['Making $\\mathbb E\\tau$ finite', '$\\mathbb E\\tau$ を有限にする'], ['Using a fair coin', '公平なコインを使う'], ['Stopping at the first win', '初めて勝ったらやめる']];
      return {
        q: ['Unlimited doubling has $X_\\tau = 1$ although $X$ is a fair martingale from 0. Which change makes the optional stopping theorem apply, so that $\\mathbb E X_\\tau = 0$?', '上限のない倍賭けでは、$X$ は 0 から始まる公平なマルチンゲールなのに $X_\\tau = 1$ です。どう変えれば任意停止定理が使えて $\\mathbb E X_\\tau = 0$ となりますか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Check which hypotheses already hold.', 'どの仮定がすでに成り立っているかを確かめます。'],
        sol: [['$\\mathbb E\\tau = 2$ is already finite, the coin is already fair and the rule already stops at the first win, yet the stakes are unbounded.', '$\\mathbb E\\tau = 2$ はすでに有限で、コインはすでに公平で、規則はすでに初めての勝ちでやめていますが、賭け金が有界ではありません。'], ['A cap at $n$ rounds makes $\\tau\\wedge n$ a bounded stopping time, and then the theorem gives $\\mathbb E X_{\\tau\\wedge n} = 0$ exactly.', '$n$ 回で打ち切ると $\\tau\\wedge n$ は有界な停止時刻になり、定理からちょうど $\\mathbb E X_{\\tau\\wedge n} = 0$ となります。']],
      };
    },
  ];

  /* ---------------- mg-polya ---------------- */
  const PAIRS = [[1, 1], [1, 2], [2, 1], [2, 2], [2, 3], [3, 1], [1, 3], [3, 2], [3, 3], [4, 2], [2, 5]];
  Q['mg-polya'] = [
    (r) => {
      const form = r.int(0, 2), [a, b] = r.pick(PAIRS);
      if (form === 0) {
        const k = r.pick([10, 50, 100, 400]);
        return {
          q: [`A Pólya urn starts with $${a}$ red and $${b}$ blue balls. What is the expected red fraction after $${k}$ draws?`, `ポリアの壺が赤 $${a}$ 個、青 $${b}$ 個から始まります。$${k}$ 回取り出したあとの赤の割合の期待値はいくつですか。`],
          a: { type: 'num', v: a / (a + b), show: `\\tfrac{${a}}{${a + b}}` },
          hint: ['The red fraction is a martingale.', '赤の割合はマルチンゲールです。'],
          sol: [['A martingale has constant expectation: $\\mathbb E X_n = X_0$.', 'マルチンゲールの期待値は一定で、$\\mathbb E X_n = X_0$ です。'], [`So $\\mathbb E X_{${k}} = ${a}/${a + b} = ${f4(a / (a + b))}$, although individual urns end far from it.`, `したがって $\\mathbb E X_{${k}} = ${a}/${a + b} = ${f4(a / (a + b))}$ です。ただし個々の壺はここから遠く離れて終わります。`]],
          set: { r0: a, b0: b, n: k },
        };
      }
      if (form === 1) {
        const R = r.int(1, 8), Bl = r.int(1, 8), v = (R + 1) / (R + Bl + 1);
        return {
          q: [`A Pólya urn holds $${R}$ red and $${Bl}$ blue balls, and a red ball is drawn. What is the red fraction after the step?`, `ポリアの壺に赤 $${R}$ 個、青 $${Bl}$ 個が入っていて、赤い球が取り出されました。この 1 回のあとの赤の割合はいくつですか。`],
          a: { type: 'num', v, show: `\\tfrac{${R + 1}}{${R + Bl + 1}}` },
          hint: ['The red ball goes back with one more red.', '赤い球は、もう 1 個の赤と一緒に戻されます。'],
          sol: [[`There are now $${R + 1}$ red among $${R + Bl + 1}$ balls.`, `いまは $${R + Bl + 1}$ 個のうち赤が $${R + 1}$ 個です。`], [`So $X = ${R + 1}/${R + Bl + 1} = ${f4(v)}$, up from $${f4(R / (R + Bl))}$; a blue draw would have given $${f4(R / (R + Bl + 1))}$, and the two average back to $${f4(R / (R + Bl))}$.`, `したがって $X = ${R + 1}/${R + Bl + 1} = ${f4(v)}$ で、$${f4(R / (R + Bl))}$ から増えました。青なら $${f4(R / (R + Bl + 1))}$ で、2 つを平均すると $${f4(R / (R + Bl))}$ に戻ります。`]],
        };
      }
      const k = r.int(3, 12), j = r.int(0, k);
      return {
        q: [`A Pólya urn starts with one red and one blue ball. What is the probability that exactly $${j}$ of the first $${k}$ draws are red?`, `ポリアの壺が赤 1 個、青 1 個から始まります。最初の $${k}$ 回のうちちょうど $${j}$ 回が赤である確率はいくつですか。`],
        a: { type: 'num', v: 1 / (k + 1), show: `\\tfrac{1}{${k + 1}}` },
        hint: ['From one ball of each color, every count of red draws is equally likely.', '各色 1 個から始めると、赤の回数はどれも同じ確率です。'],
        sol: [[`Any particular sequence with $${j}$ reds has probability $${j}!\\,${k - j}!/(${k + 1})!$, and there are $\\binom{${k}}{${j}}$ of them.`, `赤が $${j}$ 回の特定の列の確率は $${j}!\\,${k - j}!/(${k + 1})!$ で、そのような列は $\\binom{${k}}{${j}}$ 通りあります。`], [`The product is $1/${k + 1} = ${f4(1 / (k + 1))}$ for every $j$: the uniform law, which in the limit becomes the uniform distribution of $X_\\infty$.`, `積はどの $j$ でも $1/${k + 1} = ${f4(1 / (k + 1))}$ です。一様分布で、極限では $X_\\infty$ の一様分布になります。`]],
        set: { r0: 1, b0: 1, n: k },
      };
    },
    (r) => {
      const form = r.int(0, 2), [a, b] = r.pick(PAIRS), s = a + b;
      if (form === 0) {
        const v = (a * b) / (s * s * (s + 1));
        return {
          q: [`A Pólya urn starts with $${a}$ red and $${b}$ blue balls. What is the variance of the limiting red fraction $X_\\infty$?`, `ポリアの壺が赤 $${a}$ 個、青 $${b}$ 個から始まります。赤の割合の極限 $X_\\infty$ の分散はいくつですか。`],
          a: { type: 'num', v },
          hint: ['$X_\\infty \\sim \\mathrm{Beta}(r, b)$.', '$X_\\infty \\sim \\mathrm{Beta}(r, b)$ です。'],
          sol: [[`$\\mathrm{Var}\\,\\mathrm{Beta}(r, b) = rb/((r+b)^2(r+b+1)) = ${a * b}/(${s * s}\\cdot ${s + 1})$.`, `$\\mathrm{Var}\\,\\mathrm{Beta}(r, b) = rb/((r+b)^2(r+b+1)) = ${a * b}/(${s * s}\\cdot ${s + 1})$ です。`], [`That is $${f4(v)}$, a standard deviation of $${f4(Math.sqrt(v))}$: fewer starting balls means a wider spread of limits.`, `これは $${f4(v)}$ で、標準偏差は $${f4(Math.sqrt(v))}$ です。はじめの球が少ないほど極限は広く散らばります。`]],
          set: { r0: a, b0: b, n: 400 },
        };
      }
      if (form === 1) {
        const v = (a / s) * ((a + 1) / (s + 1));
        return {
          q: [`A Pólya urn starts with $${a}$ red and $${b}$ blue balls. What is the probability that the first two draws are both red?`, `ポリアの壺が赤 $${a}$ 個、青 $${b}$ 個から始まります。最初の 2 回がどちらも赤である確率はいくつですか。`],
          a: { type: 'num', v, show: `\\tfrac{${a * (a + 1)}}{${s * (s + 1)}}` },
          hint: ['After a red draw there is one more red ball.', '赤を取り出したあとは赤が 1 個増えています。'],
          sol: [[`$P(\\text{red, red}) = \\dfrac{${a}}{${s}}\\cdot\\dfrac{${a + 1}}{${s + 1}}$.`, `$P(\\text{赤, 赤}) = \\dfrac{${a}}{${s}}\\cdot\\dfrac{${a + 1}}{${s + 1}}$ です。`], [`That is $${f4(v)}$, more than $(${a}/${s})^2 = ${f4((a / s) ** 2)}$ for independent draws: the draws are positively correlated, which is why the limit is random.`, `これは $${f4(v)}$ で、独立な場合の $(${a}/${s})^2 = ${f4((a / s) ** 2)}$ より大きくなります。取り出しには正の相関があり、そのため極限が確率的になるのです。`]],
          set: { r0: a, b0: b },
        };
      }
      const k = r.pick([5, 10, 20, 50, 100, 200]), vl = (a * b) / (s * s * (s + 1)), v = (vl * k) / (k + s);
      return {
        q: [`A Pólya urn starts with $${a}$ red and $${b}$ blue balls. What is the variance of the red fraction $X_{${k}}$ after $${k}$ draws?`, `ポリアの壺が赤 $${a}$ 個、青 $${b}$ 個から始まります。$${k}$ 回取り出したあとの赤の割合 $X_{${k}}$ の分散はいくつですか。`],
        a: { type: 'num', v },
        hint: ['$\\mathrm{Var}\\,X_n = \\mathrm{Var}\\,X_\\infty\\cdot n/(n + r + b)$.', '$\\mathrm{Var}\\,X_n = \\mathrm{Var}\\,X_\\infty\\cdot n/(n + r + b)$ です。'],
        sol: [[`$\\mathrm{Var}\\,X_\\infty = ${a * b}/(${s * s}\\cdot ${s + 1}) = ${f4(vl)}$.`, `$\\mathrm{Var}\\,X_\\infty = ${a * b}/(${s * s}\\cdot ${s + 1}) = ${f4(vl)}$ です。`], [`So $\\mathrm{Var}\\,X_{${k}} = ${f4(vl)}\\cdot ${k}/${k + s} = ${n(v, 5)}$, already $${n((100 * k) / (k + s), 1)}\\%$ of the limit.`, `したがって $\\mathrm{Var}\\,X_{${k}} = ${f4(vl)}\\cdot ${k}/${k + s} = ${n(v, 5)}$ で、すでに極限の $${n((100 * k) / (k + s), 1)}\\%$ です。`]],
        set: { r0: a, b0: b, n: k },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b] = r.pick([[2, 1], [1, 2], [2, 2], [3, 1], [1, 3], [2, 3], [3, 2]]), c = 1 / B(a, b);
        const e = `${c}*x^${a - 1}*(1-x)^${b - 1}`;
        return {
          q: [`A Pólya urn starts with $${a}$ red and $${b}$ blue balls. Give the density $f(x)$ of the limiting red fraction on $0 < x < 1$.`, `ポリアの壺が赤 $${a}$ 個、青 $${b}$ 個から始まります。赤の割合の極限の密度 $f(x)$（$0 < x < 1$）を答えてください。`],
          a: { type: 'expr', v: e, vars: ['x'], dom: { x: [0.1, 0.9] }, lhs: ['$f(x) =$', '$f(x) =$'] },
          hint: ['The limit is $\\mathrm{Beta}(r, b)$, with density $x^{r-1}(1-x)^{b-1}/B(r, b)$.', '極限は $\\mathrm{Beta}(r, b)$ で、密度は $x^{r-1}(1-x)^{b-1}/B(r, b)$ です。'],
          sol: [[`$B(${a}, ${b}) = ${a - 1}!\\,${b - 1}!/${a + b - 1}! = 1/${c}$.`, `$B(${a}, ${b}) = ${a - 1}!\\,${b - 1}!/${a + b - 1}! = 1/${c}$ です。`], [`So $f(x) = ${c}\\,x^{${a - 1}}(1-x)^{${b - 1}}$, which leans toward ${a > b ? 'red' : a < b ? 'blue' : 'neither color'}, with mean $${a}/${a + b}$.`, `したがって $f(x) = ${c}\\,x^{${a - 1}}(1-x)^{${b - 1}}$ で、${a > b ? '赤の側に' : a < b ? '青の側に' : 'どちらの色にも'}${a === b ? '偏らず' : '偏り'}、平均は $${a}/${a + b}$ です。`]],
          set: { r0: a, b0: b, n: 400 },
        };
      }
      if (form === 1) {
        const [a, b] = r.pick([[1, 1], [2, 1], [1, 2], [2, 2], [3, 1], [2, 3], [3, 3]]), t = r.pick([0.25, 0.5, 0.75]), m = a + b - 1;
        let v = 0; for (let j = 0; j <= a - 1; j++) v += C(m, j) * t ** j * (1 - t) ** (m - j);
        return {
          q: [`A Pólya urn starts with $${a}$ red and $${b}$ blue balls. What is the probability that the limiting red fraction exceeds $${n(t)}$?`, `ポリアの壺が赤 $${a}$ 個、青 $${b}$ 個から始まります。赤の割合の極限が $${n(t)}$ を超える確率はいくつですか。`],
          a: { type: 'num', v },
          hint: ['For whole-number parameters, $P(\\mathrm{Beta}(r, b) > t) = P(\\mathrm{Bin}(r+b-1, t) \\le r - 1)$.', '整数の母数では $P(\\mathrm{Beta}(r, b) > t) = P(\\mathrm{Bin}(r+b-1, t) \\le r - 1)$ です。'],
          sol: [[`The $${m}$-th order statistic picture: $X_\\infty > t$ exactly when at most $${a - 1}$ of $${m}$ uniform points fall below $t$.`, `順序統計量で考えると、$X_\\infty > t$ となるのは、$${m}$ 個の一様な点のうち $t$ より下にあるのが $${a - 1}$ 個以下のときちょうどです。`], [`So $P = \\sum_{j=0}^{${a - 1}}\\binom{${m}}{j}${n(t)}^j(1-${n(t)})^{${m}-j} = ${f4(v)}$.`, `したがって $P = \\sum_{j=0}^{${a - 1}}\\binom{${m}}{j}${n(t)}^j(1-${n(t)})^{${m}-j} = ${f4(v)}$ です。`]],
          set: { r0: a, b0: b, n: 400 },
        };
      }
      const [a, b] = r.pick([[1, 2], [2, 1], [2, 2], [2, 3], [3, 1], [1, 3]]), k = r.int(2, 5), j = r.int(0, k), v = (C(k, j) * B(a + j, b + k - j)) / B(a, b);
      return {
        q: [`A Pólya urn starts with $${a}$ red and $${b}$ blue balls. What is the probability that exactly $${j}$ of the first $${k}$ draws are red?`, `ポリアの壺が赤 $${a}$ 個、青 $${b}$ 個から始まります。最初の $${k}$ 回のうちちょうど $${j}$ 回が赤である確率はいくつですか。`],
        a: { type: 'num', v },
        hint: ['Every sequence with the same number of reds has the same probability $B(r+j, b+k-j)/B(r, b)$.', '赤の回数が同じ列はどれも同じ確率 $B(r+j, b+k-j)/B(r, b)$ をもちます。'],
        sol: [[`One sequence has probability $B(${a + j}, ${b + k - j})/B(${a}, ${b}) = ${n(B(a + j, b + k - j) / B(a, b), 5)}$, and there are $\\binom{${k}}{${j}}= ${C(k, j)}$ orders.`, `1 つの列の確率は $B(${a + j}, ${b + k - j})/B(${a}, ${b}) = ${n(B(a + j, b + k - j) / B(a, b), 5)}$ で、並べ方は $\\binom{${k}}{${j}}= ${C(k, j)}$ 通りです。`], [`So $P = ${f4(v)}$, the beta-binomial law: the urn behaves as if a coin bias were drawn from $\\mathrm{Beta}(${a}, ${b})$ first (de Finetti).`, `したがって $P = ${f4(v)}$ で、ベータ二項分布です。壺は、まず $\\mathrm{Beta}(${a}, ${b})$ からコインの偏りを選んだかのようにふるまいます（デ・フィネッティ）。`]],
        set: { r0: a, b0: b, n: k },
      };
    },
  ];
})();
